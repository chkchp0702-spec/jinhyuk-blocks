<script>
/* ================= v237: 지금 공격할 괴물 표시(표적 고정 표시) — 상업 모바일 MMO 처럼 =================
   공격 버튼을 누르면 자동으로 몸을 돌리는 그 괴물(autoFace 와 같은 고르기: 6m 안 가장 가까운 산 괴물) 발밑에
   ① 빨간 고리 + 안쪽을 가리키는 세 개의 화살촉이 천천히 돌고(정예·보스는 금빛, 거대 보스는 보라),
   ② 머리 위에 아래를 가리키는 작은 빨간 꺾쇠(▼)가 통통 떠 있음.
   표적이 바뀌면 표시가 새 괴물로 쓱 미끄러져 가며 톡 커졌다 자리잡고, 내가 공격하면 고리가 번쩍 조여듦.
   그리기: 바닥 판 Mesh 1 + 꺾쇠 Points 1 = +2 (표적 있을 때만). PointLight 없음. 모습만 — 공격·자동 방향 규칙 그대로. */
const TGTMARK=(()=>{ let ring=null, head=null, cur=null, a=0, pop=0, hit=0, lastAtk=0; const pos=new THREE.Vector3(), tgt=new THREE.Vector3();
  const U={t:{value:0},a:{value:0},pop:{value:0},hit:{value:0},col:{value:new THREE.Color(1,.25,.2)}};
  const HU={t:U.t,a:U.a,col:U.col,uH:{value:800}};
  function build(){ const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2);
    ring=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-4,
      vertexShader:"varying vec2 vP; void main(){ vP=vec2(position.x,-position.z)*2.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:[
        "uniform float t,a,pop,hit; uniform vec3 col; varying vec2 vP;",
        "void main(){ vec2 p=vP*(1.+pop*.35-hit*.12); float d=length(p); float an=atan(p.y,p.x);",
        " float rg=smoothstep(.05,.015,abs(d-.62)); float rgO=smoothstep(.1,.05,abs(d-.62))*(1.-rg);",          // 고리 + 검은 테
        " float seg=step(.12,fract(an/6.2832*12.+t*.25));  rg*=mix(.55,1.,seg);",                              // 눈금 끊김
        " float k=fract(an/6.2832*3.-t*.18); float ka=(k-.5)*6.2832/3.; float rr=d-.86;",                       // 세 화살촉(안쪽을 가리킴)
        " float tri=step(abs(ka)*d*3.2,.04+rr*1.4)*step(rr,.14); float triO=step(abs(ka)*d*3.2,.11+rr*1.4)*step(rr,.2)*(1.-tri);",
        " float fl=smoothstep(.62,.1,d)*.22*(.7+.3*sin(t*5.));",                                               // 안쪽 은은한 빛
        " vec3 c=col*.45; float o=fl;",
        " c=mix(c,vec3(.06,.02,.03),max(rgO,triO)); o=max(o,max(rgO,triO)*.7);",
        " c=mix(c,mix(col,vec3(1.),.25+hit*.5),rg); o=max(o,rg);",
        " c=mix(c,mix(col,vec3(1.,.95,.8),.35+.2*sin(t*7.)+hit*.4),tri); o=max(o,tri);",
        " o*=a; if(o<.02) discard; gl_FragColor=vec4(c,min(1.,o)); }"].join("\n")}));
    ring.renderOrder=3; ring.frustumCulled=false; ring.userData.noOutline=true; ring.userData.noLod=true; ring.userData.cullR=-1; ring.visible=false; scene.add(ring);
    const hg=new THREE.BufferGeometry(); hg.setAttribute("position",new THREE.BufferAttribute(new Float32Array(3),3));
    head=new THREE.Points(hg,new THREE.ShaderMaterial({uniforms:HU,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:"uniform float uH; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(1.1*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),26.,72.); }",
      fragmentShader:[
        "uniform float t,a; uniform vec3 col;",
        "void main(){ vec2 q=gl_PointCoord-.5; q.y=-q.y;",                                                   // 위가 +
        " float tri=step(abs(q.x)*1.5,q.y+.34)*step(q.y,.3);",                                               // ▼ 꽉 찬 세모(아래 뾰족)
        " float edge=step(abs(q.x)*1.5,q.y+.46)*step(q.y,.4)*(1.-tri);",                                       // 검은 테
        " float band=tri; float sh=smoothstep(.3,-.34,q.y);",
        " vec3 c=mix(vec3(.08,.02,.03),mix(col,vec3(1.,.95,.85),.15+.3*sh*(.6+.4*sin(t*6.))),band);",
        " float o=max(band,edge*.8)*a; if(o<.02) discard; gl_FragColor=vec4(c,o); }"].join("\n")}));
    head.renderOrder=9; head.frustumCulled=false; head.userData.noOutline=true; head.userData.noLod=true; head.userData.cullR=-1; head.visible=false; scene.add(head); }
  function pick(){ if(P.dead) return null; if(typeof DG!=="undefined"&&DG.on&&!mobs.length) return null;
    let best=null, bd=1e9; for(const m of mobs){ if(m.hp<=0||!m.mesh||!m.mesh.visible&&!m.titan) continue; const d=Math.hypot(m.x-P.x,m.z-P.z)-(m.scale>1.5?1.5:0); if(d<6&&d<bd){ bd=d; best=m; } }
    return best; }
  XTICK.push(dt=>{ dt=dt||.016; if(!ring){ try{ build(); }catch(e){ console.warn(e); return; } }
    const m=pick();
    if(m&&m!==cur){ const fresh=!cur||a<.05; cur=m; pop=1; const C=m.titan?[.72,.45,1]:(m.boss||m.elite)?[1,.78,.22]:[1,.24,.18]; U.col.value.setRGB(C[0],C[1],C[2]);
      tgt.set(m.x,m.mesh.position.y,m.z); if(fresh) pos.copy(tgt); }
    if(!m&&cur&&(cur.hp<=0||Math.hypot(cur.x-P.x,cur.z-P.z)>7.5||P.dead)) cur=null;
    a+=((m?1:0)-a)*Math.min(1,dt*(m?10:5)); pop=Math.max(0,pop-dt*4.5);
    if(P.atkAnim>.2&&performance.now()-lastAtk>200&&m){ hit=1; lastAtk=performance.now(); } hit=Math.max(0,hit-dt*5);
    U.t.value+=dt; U.a.value=a; U.pop.value=pop*pop; U.hit.value=hit;
    const vis=a>.02&&cur; ring.visible=head.visible=!!vis; if(!vis) return;
    tgt.set(cur.x,cur.mesh.position.y,cur.z); pos.lerp(tgt,Math.min(1,dt*16));
    const s=(cur.titan?13:(cur.scale||1)*(cur.boss?3.6:3.1))*(1+.04*Math.sin(U.t.value*4));
    ring.position.set(pos.x,pos.y+.09,pos.z); ring.scale.set(s,1,s);
    if(cur._tgH==null){ try{ const bb=new THREE.Box3().setFromObject(cur.mesh); cur._tgH=isFinite(bb.max.y)?Math.min((cur.scale||1)*(cur.boss?4.6:3.4),Math.max(1.6,bb.max.y-cur.mesh.position.y)):0; }catch(e){ cur._tgH=0; } }
    const top=cur.titan?9:(cur._tgH||(cur.boss?3.2:2.5)*(cur.scale||1))+.6;
    head.position.set(pos.x,pos.y+top+.25+Math.abs(Math.sin(U.t.value*3.2))*.35,pos.z);
    HU.uH.value=renderer.domElement.height; });
  return {get cur(){ return cur; }};
})();
</script>
