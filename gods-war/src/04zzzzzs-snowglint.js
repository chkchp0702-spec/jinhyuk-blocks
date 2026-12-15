<script>
/* ================= v262: 아스가르드 눈밭 반짝이 (후보 102 다시) =================
   아스가르드 눈 덮인 땅(들판·길·산비탈)에 작은 눈 결정들이 햇빛을 받아 반짝반짝 — 걸으면 보는 각도가 바뀌어
   반짝이는 자리가 바뀜(진짜 눈밭처럼). 흰 땅에 묻히지 않게 하늘빛·분홍·금빛이 살짝 도는 십자 별 모양 + 하얀 심.
   11/17 ❌ 배운 것 반영: 땅 셰이더 대신 점 묶음 1개(내 둘레 3~28m 에 땅 높이 hAt 로 놓고 멀어지면 앞쪽에 다시 뿌림).
   attribute 이름은 color 와 안 겹치게 aP. 밤엔 달빛에 은은하게, 미궁·집 안·다른 세계에선 없음. 모습만. */
const SNOWGLINT=(()=>{ const N=ECO()?220:HIGH()?440:320, ASG=1;
  const pos=new Float32Array(N*3), aP=new Float32Array(N*2);
  for(let i=0;i<N;i++){ aP[i*2]=Math.random()*6.283; aP[i*2+1]=Math.random(); pos[i*3+1]=-999; }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("aP",new THREE.BufferAttribute(aP,2));
  const U={uT:{value:0},uA:{value:0},uC:{value:new THREE.Vector3()},uS:{value:(innerHeight||390)*Math.min(2,devicePixelRatio||1)*.03},uDay:{value:1}};
  const mt=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,toneMapped:false,fog:false,
    vertexShader:`attribute vec2 aP; uniform float uT; uniform float uA; uniform vec3 uC; uniform float uS; varying float vI; varying vec3 vCol;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float d=-mv.z;
  /* 보는 자리(카메라)가 움직이면 반짝이는 결정이 바뀜 + 아주 느린 저절로 반짝 */
  float s=sin(aP.x+uT*(.7+aP.y*1.4)+dot(uC.xz,vec2(.55+aP.y*.4,.38-aP.y*.3)));
  float tw=pow(max(s,0.),3.);
  vI=min(1.,tw*1.5)*uA*smoothstep(32.,22.,d)*smoothstep(1.5,4.,d);
  float h=fract(aP.y*7.13); vCol=h<.4?vec3(.15,.6,1.):h<.65?vec3(1.,.3,.7):h<.85?vec3(1.,.7,.1):vec3(.2,.9,.8);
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
  const cap=REGIONS[ASG*3];
  function okSpot(x,z){ if(realmAt(x,z)!==ASG) return false; if(Math.hypot(x-cap.x,z-cap.z)<31) return false; /* 수도 돌바닥은 빼기 */ return true; }
  function seed(i,far){ const fx=camera.position.x-P.x, fz=camera.position.z-P.z, fl=Math.hypot(fx,fz)||1;
    for(let k=0;k<4;k++){ const a=(far?Math.atan2(-fx/fl,-fz/fl)+(Math.random()-.5)*2.4:Math.random()*6.283), r=far?12+Math.random()*12:3+Math.random()*21;
      const x=P.x+Math.sin(a)*r, z=P.z+Math.cos(a)*r; if(!okSpot(x,z)) continue; pos[i*3]=x; pos[i*3+1]=hAt(x,z)+.1; pos[i*3+2]=z; return; }
    pos[i*3+1]=-999; }
  let tt=0, fade=0, inited=0, chk=0, here=0;
  function tick(dt){ tt+=dt; chk-=dt;
    if(chk<=0){ chk=.5; here=(!indoor()&&realmAt(P.x,P.z)===ASG&&!(typeof WEATHER!=="undefined"&&WEATHER.type==="blizzard"))?1:0; }
    fade+=(here-fade)*Math.min(1,dt*1.2); const on=fade>.02; pts.visible=on; if(!on){ inited=0; return; }
    const day=WATER.uniforms.day?WATER.uniforms.day.value:1;
    U.uT.value=tt; U.uA.value=fade*(.4+.6*day); U.uC.value.copy(camera.position);
    if(!inited){ inited=1; for(let i=0;i<N;i++) seed(i,0); g.attributes.position.needsUpdate=true; return; }
    /* 한 장에 몇 개씩만 검사 — 멀어진 결정은 가는 쪽 앞에 다시 뿌림 */
    let ch=0; const S=Math.min(N,24), st=Math.floor(tt*60)%Math.ceil(N/S);
    for(let j=0;j<S;j++){ const i=st*S+j; if(i>=N) break; const dx=pos[i*3]-P.x, dz=pos[i*3+2]-P.z; if(pos[i*3+1]<-900||dx*dx+dz*dz>25*25){ seed(i,1); ch=1; } }
    if(ch) g.attributes.position.needsUpdate=true; }
  XTICK.push(tick);
  return {pts,U,get on(){ return fade; }};
})();
</script>
