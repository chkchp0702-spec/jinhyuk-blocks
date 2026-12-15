<script>
/* ================= v263: 체력이 얼마 안 남은 괴물은 지쳐 헐떡 + 땀방울 =================
   - 괴물 체력이 30% 아래로 떨어지면: 몸이 빠르게 들썩(헐떡 숨)·좌우로 살짝 비틀비틀 → "조금만 더!" 가 눈에 보임(상업 액션 RPG 손맛).
   - 머리 위 양옆으로 파란 땀방울이 톡톡 튀어 포물선으로 떨어짐(15% 아래면 더 자주).
   - 그리기: 땀방울 점 묶음 Points 1개(지친 괴물 있을 때만). 몸짓은 크기·기울기만 살짝(tickMobs 가 매 장 새로 정하는 값 위에 더함).
   - 모습만 — 괴물 체력·속도·공격·규칙 그대로. PointLight 없음. */
const TIRED=(()=>{ const MX=8, PD=4, N=MX*PD; let pts=null, U=null;
  const pos=new Float32Array(N*3), al=new Float32Array(N), sz=new Float32Array(N);
  const D=[]; for(let i=0;i<N;i++) D.push({t:9,dur:.7,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.3});
  function build(){ const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("tal",new THREE.BufferAttribute(al,1)); g.setAttribute("tsz",new THREE.BufferAttribute(sz,1));
    U={uH:{value:800}};
    pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,toneMapped:false,
      vertexShader:"uniform float uH; attribute float tal, tsz; varying float vA; void main(){ vA=tal; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=tal<.01?0.:clamp(tsz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),10.,60.); }",
      fragmentShader:[ "varying float vA;",
        "float shp(vec2 q,float r){ float c=length(q-vec2(0.,-.1))-r; float tw=r*(.44-q.y)/.54; float t=(q.y>-.1&&q.y<.44)?abs(q.x)-tw:1.; return min(c,t); }",   /* 물방울: 아래 동그랗고 위 뾰족(<0 안쪽) */
        "void main(){ vec2 q=gl_PointCoord-.5; q.y=-q.y;",
        " float body=smoothstep(.025,-.025,shp(q,.27)), inner=smoothstep(.025,-.025,shp(q,.19));",
        " vec3 c=mix(vec3(.4,.8,1.),vec3(.1,.4,.92),clamp(.4-q.y*1.6,0.,1.));",
        " c=mix(c,vec3(1.),smoothstep(.08,.03,length(q-vec2(-.08,-.05))));",   /* 하얀 반짝 점 */
        " c=mix(c,vec3(.04,.16,.5),clamp(body-inner,0.,1.)*.75);",             /* 짙은 테두리 — 밝은 눈밭에서도 또렷 */
        " float o=body*vA; if(o<.03) discard; gl_FragColor=vec4(c,o); }"].join("\n")}));
    pts.renderOrder=7; pts.frustumCulled=false; pts.userData.noOutline=true; pts.userData.noLod=true; pts.userData.cullR=-1; pts.visible=false; scene.add(pts); }
  function top(m){ if(m._tTop) return m._tTop; let h=2.2; try{ const bb=new THREE.Box3().setFromObject(m.mesh); if(isFinite(bb.max.y)) h=Math.max(.9,Math.min(9,bb.max.y-m.mesh.position.y)); }catch(e){} m._tTop=h; return h; }
  let tt=0, di=0; const cam=new THREE.Vector3();
  XTICK.push(dt=>{ dt=dt||.016; tt+=dt;
    if(!pts) build();
    let any=false, slot=0;
    if(typeof mobs!=="undefined") for(const m of mobs){ if(slot>=MX) break; if(!m||m.hp<=0||!m.mesh||!m.mesh.visible||!m.mhp) continue;
      const f=m.hp/m.mhp; if(f>=.3) { m._tw=0; continue; }
      const d2=(m.x-P.x)*(m.x-P.x)+(m.z-P.z)*(m.z-P.z); if(d2>40*40) continue;
      slot++; any=true; const g=m.mesh, lowk=f<.15?1:0;
      if(m._tph==null) m._tph=Math.random()*6.283; m._tw=Math.min(1,(m._tw||0)+dt*2.5); const w=m._tw;
      /* 헐떡: 빠른 들썩(위아래 늘었다 줄었다) + 비틀비틀 */
      if(m.hit<=0&&!(g.userData&&g.userData.float)){ const pant=Math.sin(tt*(lowk?11:8.5)+m._tph);
        g.scale.y*=1+pant*.05*w; g.scale.x*=1-pant*.02*w; g.scale.z*=1-pant*.02*w;
        g.rotation.z+=Math.sin(tt*1.9+m._tph)*(lowk?.1:.065)*w; }
      /* 땀방울 뿌리기 */
      m._tsw=(m._tsw||0)-dt; if(m._tsw<=0&&d2<34*34){ m._tsw=(lowk?.32:.6)*(.7+Math.random()*.6);
        const h=top(m)*(g.scale.y/(m.scale||1)), s=m.scale||1;
        camera.getWorldPosition(cam); const cx=cam.x-m.x, cz=cam.z-m.z, cl=Math.hypot(cx,cz)||1, rx=cz/cl, rz=-cx/cl;   /* 화면에서 좌우로 튀게 */
        for(const side of (Math.random()<.6?[-1,1]:[Math.random()<.5?-1:1])){
          const q=D[di]; di=(di+1)%N; q.t=0; q.dur=.6+Math.random()*.25; q.s=Math.max(.6,Math.min(1.4,.5+s*.22))*(.85+Math.random()*.3);
          q.x=m.x+rx*side*.4*s; q.y=g.position.y+h*.9; q.z=m.z+rz*side*.4*s;
          const sp=1.6+Math.random()*1.2; q.vx=rx*side*sp+cx/cl*.4; q.vz=rz*side*sp+cz/cl*.4; q.vy=2.8+Math.random()*1.4; } } }
    let live=false;
    for(let i=0;i<N;i++){ const q=D[i]; if(q.t>=q.dur){ al[i]=0; continue; } q.t+=dt; live=true;
      q.vy-=11*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; const k=q.t/q.dur;
      pos[i*3]=q.x; pos[i*3+1]=q.y; pos[i*3+2]=q.z; al[i]=Math.max(0,Math.min(1,k*6))*(1-Math.max(0,(k-.65)/.35)); sz[i]=q.s*(1-k*.25); }
    pts.visible=live||any; if(!live) return;
    U.uH.value=renderer.domElement.height;
    pts.geometry.attributes.position.needsUpdate=true; pts.geometry.attributes.tal.needsUpdate=true; pts.geometry.attributes.tsz.needsUpdate=true; });
  return {get pts(){ return pts; }};
})();
</script>
