<script>
/* ================= v262: 아스가르드 눈밭 반짝이 (후보 102 다시) =================
   아스가르드 눈 덮인 땅(들판·길·산비탈)에 작은 눈 결정들이 햇빛을 받아 반짝반짝 — 걸으면 보는 각도가 바뀌어
   반짝이는 자리가 바뀜(진짜 눈밭처럼). 흰 땅에 묻히지 않게 하늘빛·분홍·금빛이 살짝 도는 십자 별 모양 + 하얀 심.
   11/17 ❌ 배운 것 반영: 땅 셰이더 대신 점 묶음 1개(내 둘레 3~28m 에 땅 높이 hAt 로 놓고 멀어지면 앞쪽에 다시 뿌림).
   attribute 이름은 color 와 안 겹치게 aP. 밤엔 달빛에 은은하게, 미궁·집 안·다른 세계에선 없음. 모습만.
   v264(후보 249): 같은 방식을 다른 세계에도 — 인도 사막 모래는 금빛·주황·하양 반짝(모래밭 어디든),
   올림푸스는 수도로 가는 대리석 길 위에만 은빛·하늘빛 반짝. 에덴(풀밭)엔 없음. 점 묶음 1개 그대로(그리기 호출 그대로). */
const SNOWGLINT=(()=>{ let tt=0, fade=0, inited=0, chk=0, here=0; const N=ECO()?220:HIGH()?440:320, ASG=1;
  const pos=new Float32Array(N*3), aP=new Float32Array(N*2);
  for(let i=0;i<N;i++){ aP[i*2]=Math.random()*6.283; aP[i*2+1]=Math.random(); pos[i*3+1]=-999; }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("aP",new THREE.BufferAttribute(aP,2));
  const U={uT:{value:0},uA:{value:0},uC:{value:new THREE.Vector3()},uS:{value:(innerHeight||390)*Math.min(2,devicePixelRatio||1)*.03},uDay:{value:1},uK0:{value:new THREE.Vector3(.15,.6,1)},uK1:{value:new THREE.Vector3(1,.3,.7)},uK2:{value:new THREE.Vector3(1,.7,.1)},uK3:{value:new THREE.Vector3(.2,.9,.8)}};
  const mt=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,toneMapped:false,fog:false,
    vertexShader:`attribute vec2 aP; uniform float uT; uniform float uA; uniform vec3 uC; uniform float uS; uniform vec3 uK0,uK1,uK2,uK3; varying float vI; varying vec3 vCol;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float d=-mv.z;
  /* 보는 자리(카메라)가 움직이면 반짝이는 결정이 바뀜 + 아주 느린 저절로 반짝 */
  float s=sin(aP.x+uT*(.7+aP.y*1.4)+dot(uC.xz,vec2(.55+aP.y*.4,.38-aP.y*.3)));
  float tw=pow(max(s,0.),3.);
  vI=min(1.,tw*1.5)*uA*smoothstep(32.,22.,d)*smoothstep(1.5,4.,d);
  float h=fract(aP.y*7.13); vCol=h<.4?uK0:h<.65?uK1:h<.85?uK2:uK3;
  gl_PointSize=vI>.01?uS*(.8+tw*1.7)*(22./max(d,5.)):0.;
  gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`varying float vI; varying vec3 vCol;
void main(){ vec2 p=gl_PointCoord*2.-1.; float ax=abs(p.x), ay=abs(p.y);
  float cr=max(exp(-ay*14.)*(1.-ax),exp(-ax*14.)*(1.-ay));          /* 십자 별 */
  float dg=exp(-abs(ax-ay)*12.)*max(0.,1.-length(p)*1.5)*.55;        /* 작은 대각선 빛 */
  float core=exp(-dot(p,p)*30.);
  float a=clamp(cr+dg+core,0.,1.)*vI; if(a<.02) discard;
  vec3 c=mix(vCol,vec3(1.),core*.7);
  gl_FragColor=vec4(c,a); }`});
  const pts=new THREE.Points(g,mt); pts.frustumCulled=false; pts.userData.noLod=true; pts.renderOrder=3; pts.visible=false; scene.add(pts);
  function realmAt(x,z){ let best=-1,bd=1e9; try{ for(const rg of REGIONS){ if(rg.realm==null||rg.realm<0) continue; const d=Math.hypot(rg.x-x,rg.z-z); if(d<bd){ bd=d; best=rg.realm; } } }catch(e){} return best; }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on)||(typeof xzOn==="function"&&!!xzOn())||(typeof TW!=="undefined"&&TW.on); }
  /* 세계별 반짝이 색(4가지) — 1 아스가르드 눈 · 2 인도 모래 · 3 올림푸스 대리석 길 */
  const PAL={1:[[.15,.6,1],[1,.3,.7],[1,.7,.1],[.2,.9,.8]], 2:[[1,.62,.05],[1,.36,.08],[1,.86,.35],[.95,.95,.85]], 3:[[.72,.82,1],[.35,.7,1],[1,1,1],[.85,.75,1]]};
  let W=-1;
  function setW(w){ if(w===W) return; W=w; const c=PAL[w]; if(!c) return; [U.uK0,U.uK1,U.uK2,U.uK3].forEach((u,i)=>u.value.set(c[i][0],c[i][1],c[i][2])); inited=0; }
  /* 올림푸스: 세계의 중심 → 올림푸스 수도 대리석 길에서 얼마나 떨어졌나 */
  function road(w,x,z){ const rg=REGIONS[w*3]; const L=Math.hypot(rg.x,rg.z), ux=rg.x/L, uz=rg.z/L, t=Math.max(0,Math.min(L,x*ux+z*uz)); return {d:Math.hypot(x-ux*t,z-uz*t),t,ux,uz,L}; }
  function okSpot(x,z){ if(realmAt(x,z)!==W) return false; const cap=REGIONS[W*3]; if(Math.hypot(x-cap.x,z-cap.z)<31) return false; /* 수도 돌바닥은 빼기 */
    if(W===3&&road(3,x,z).d>3.4) return false; return true; }
  function seed(i,far){ const fx=camera.position.x-P.x, fz=camera.position.z-P.z, fl=Math.hypot(fx,fz)||1;
    if(W===3){ const rp=road(3,P.x,P.z); for(let k=0;k<6;k++){ const t=rp.t+(Math.random()-.5)*48, sd=(Math.random()-.5)*6.4;
        const x=rp.ux*t-rp.uz*sd, z=rp.uz*t+rp.ux*sd, dd=Math.hypot(x-P.x,z-P.z); if(dd<2.5||dd>24||!okSpot(x,z)) continue; pos[i*3]=x; pos[i*3+1]=hAt(x,z)+.1; pos[i*3+2]=z; return; }
      pos[i*3+1]=-999; return; }
    for(let k=0;k<4;k++){ const a=(far?Math.atan2(-fx/fl,-fz/fl)+(Math.random()-.5)*2.4:Math.random()*6.283), r=far?12+Math.random()*12:3+Math.random()*21;
      const x=P.x+Math.sin(a)*r, z=P.z+Math.cos(a)*r; if(!okSpot(x,z)) continue; pos[i*3]=x; pos[i*3+1]=hAt(x,z)+.1; pos[i*3+2]=z; return; }
    pos[i*3+1]=-999; }
  function tick(dt){ tt+=dt; chk-=dt;
    if(chk<=0){ chk=.5; const w=indoor()?-1:realmAt(P.x,P.z), ok=PAL[w]&&!(typeof WEATHER!=="undefined"&&(WEATHER.type==="blizzard"||WEATHER.type==="wind"));
      if(w===3&&ok&&road(3,P.x,P.z).d>28) here=0; else here=ok?1:0;
      if(here&&w!==W){ if(fade>.05) here=0; else setW(w); } }   /* 세계가 바뀌면 다 사라진 뒤 색 바꿈 */
    fade+=(here-fade)*Math.min(1,dt*1.2); const on=fade>.02; pts.visible=on; if(!on){ inited=0; return; }
    const day=WATER.uniforms.day?WATER.uniforms.day.value:1;
    U.uT.value=tt; U.uA.value=fade*(.4+.6*day); U.uC.value.copy(camera.position);
    if(!inited){ inited=1; for(let i=0;i<N;i++) seed(i,0); g.attributes.position.needsUpdate=true; return; }
    /* 한 장에 몇 개씩만 검사 — 멀어진 결정은 가는 쪽 앞에 다시 뿌림 */
    let ch=0; const S=Math.min(N,24), st=Math.floor(tt*60)%Math.ceil(N/S);
    for(let j=0;j<S;j++){ const i=st*S+j; if(i>=N) break; const dx=pos[i*3]-P.x, dz=pos[i*3+2]-P.z; if(pos[i*3+1]<-900||dx*dx+dz*dz>25*25){ seed(i,1); ch=1; } }
    if(ch) g.attributes.position.needsUpdate=true; }
  XTICK.push(tick);
  return {pts,U,get on(){ return fade; },get w(){ return W; }};
})();
</script>
