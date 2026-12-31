<script>
/* ================= v332: 괴물을 쓰러뜨린 순간 「마무리 일격」 빛 갈래 =================
   처치한 괴물 가슴 높이에서 무기 등급 색(일반 흰빛·희귀 파랑·영웅 보라·신화 금빛)의 가는 빛줄 4갈래가
   사방으로 쫙 뻗었다 0.28초 만에 끝이 떨어져 나가며 사라짐. 가운데는 잠깐 하얗게 번쩍. 보스는 더 크고 6갈래.
   그리기: 카메라를 보는 판 1장(최대 3장 돌려 씀, 안 쓰면 숨김). PointLight 없음. 모습만 — 처치·보상·저장 그대로. */
const FINRAY=(()=>{
  const pool=[]; let geo=null;
  const VS="varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
  const FS="uniform float uT,uN; uniform vec3 uC; uniform vec4 uA,uB; varying vec2 vQ;"+
    " float ray(vec2 q,float a,float len){ vec2 d=vec2(cos(a),sin(a)); float l=dot(q,d); float p=abs(q.x*d.y-q.y*d.x);"+
    "  float e=1.-pow(1.-uT,3.); float head=len*mix(.25,1.,e); float tail=len*smoothstep(.35,1.,uT)*.9;"+
    "  float w=(.06*(1.-l/max(head,.01))+.008)*(1.-uT*.5);"+
    "  float on=step(tail,l)*step(l,head)*smoothstep(tail,tail+.08,l);"+
    "  return on*exp(-pow(p/max(w,.002),2.)); }"+
    " void main(){ vec2 q=vQ; float r=length(q); if(r>1.) discard;"+
    "  float g=ray(q,uA.x,uB.x)+ray(q,uA.y,uB.y)+ray(q,uA.z,uB.z)+ray(q,uA.w,uB.w);"+
    "  if(uN>4.5){ g+=ray(q,uA.x+1.05,uB.y*.8)+ray(q,uA.z+1.05,uB.w*.8); }"+
    "  float core=(1.-smoothstep(0.,.18,r))*(1.-smoothstep(0.,.45,uT));"+
    "  float halo=(1.-smoothstep(0.,.42,r))*.25*(1.-smoothstep(0.,.6,uT));"+
    "  float f=1.-smoothstep(.7,1.,uT);"+
    "  float gs=clamp(g,0.,1.); float wc=clamp(gs*gs*gs+core,0.,1.);"+
    "  vec3 col=mix(uC*.95,vec3(1.),wc);"+
    "  float a=clamp(gs*.95+halo*.6+core,0.,1.)*f;"+
    "  gl_FragColor=vec4(col*a,a); }";
  function mk(){ if(!geo) geo=new THREE.PlaneGeometry(2,2);
    const U={uT:{value:0},uN:{value:4},uC:{value:new THREE.Color()},uA:{value:new THREE.Vector4()},uB:{value:new THREE.Vector4()}};
    const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:U,vertexShader:VS,fragmentShader:FS}));
    m.renderOrder=9; m.frustumCulled=false; m.userData.noOutline=true; m.userData.noLod=true; m.userData.cullR=-1; m.visible=false; scene.add(m);
    const o={m,U,t:0,d:.28,on:false}; pool.push(o); return o; }
  const COL=[[.86,.9,1],[.18,.5,1],[.62,.25,1],[1,.62,.08]];
  function go(x,y,z,tier,big){ let o=pool.find(p=>!p.on); if(!o){ if(pool.length<3) o=mk(); else o=pool.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b); }
    tier=Math.max(0,Math.min(3,tier|0)); const c=COL[tier]; o.U.uC.value.setRGB(c[0],c[1],c[2]);
    const a0=Math.random()*6.28, j=()=>rnd(-.35,.35);
    o.U.uA.value.set(a0, a0+1.571+j(), a0+3.142+j(), a0+4.712+j());
    o.U.uB.value.set(rnd(.8,1), rnd(.6,.85), rnd(.75,.95), rnd(.55,.8));
    o.U.uN.value=big?6:4; o.U.uT.value=0;
    const S=(1.6+tier*.25)*(big?1.8:1); o.m.scale.set(S,S,1); o.m.position.set(x,y,z);
    o.t=0; o.d=big?.36:.28; o.on=true; o.m.visible=true; }
  function tick(dt){ for(const o of pool){ if(!o.on) continue; o.t+=dt; const k=o.t/o.d; if(k>=1){ o.on=false; o.m.visible=false; continue; } o.U.uT.value=k; o.m.quaternion.copy(camera.quaternion); } }
  XTICK.push(tick);
  const _km=killMob; killMob=function(m){ let x=0,y=0,z=0,ok=false,big=false,tier=0;
    try{ ok=!!m&&!m.arena&&!(typeof P!=="undefined"&&P.dead);
      if(ok){ x=m.x; z=m.z; const sc=m.scale||1; big=!!(m.boss||m.titan||sc>1.6); y=hAt(x,z)+Math.min(4,1.05*sc); tier=(typeof G!=="undefined"&&G.eq)?(G.eq.w|0):0; } }catch(e){ ok=false; }
    const r=_km.apply(this,arguments); if(ok){ try{ go(x,y,z,tier,big); }catch(e){} } return r; };
  return {go,tick,pool};
})();
</script>
