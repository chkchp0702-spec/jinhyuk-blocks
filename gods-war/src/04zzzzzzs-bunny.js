<script>
/* ================= v329 그래픽: 들판 토끼가 깡총깡총 (후보 325) =================
   네 세계 들판(수도·세계의 중심 빼고)에서 내 둘레 15~38m 에 토끼 여섯(절약 모드 넷)이 앉아 코를 씰룩·귀를 쫑긋하다가
   가끔 깡총 두세 번 옮겨 다님. 내가 8m 안으로 오거나 근처에서 싸우면 하얀 꼬리를 보이며 나와 반대쪽으로
   깡총깡총 빠르게 도망(뛸 때 몸이 쭉 펴지고 앉을 때 움츠림, 착지마다 작은 먼지 고리). 멀어지면 내 둘레 다른 곳에 다시.
   털색: 에덴 밤갈색 · 아스가르드 눈토끼(하양, 귀 끝만 까망) · 인도 황갈색 · 올림푸스 회갈색 — 바뀔 때만 정점 색 고침.
   그리기: InstancedMesh 1개(들판에서만). PointLight 없음. 모습만 — 게임 규칙·저장 그대로. */
const BUNNY=(()=>{ if(typeof THREE==="undefined") return {};
  const N=6, SC=2.4; let mesh=null, furIdx=null, tipIdx=null, curRealm=-9, rg=null, scanT=0;
  const B=[]; for(let i=0;i<N;i++) B.push({x:0,z:0,yaw:0,st:"sit",t:Math.random()*3,hop:0,hx:0,hz:0,ph:0,flee:0,on:0,y:0});
  const FUR=[[.55,.36,.22],[.8,.78,.76],[.82,.6,.32],[.62,.56,.5]];
  function geo(){ const pos=[], nor=[], col=[], fur=[], tip=[]; const c3=new THREE.Color();
    const add=(g,hex,kind)=>{ g=g.index?g.toNonIndexed():g; g.computeVertexNormals(); c3.setHex(hex); const p=g.attributes.position, n=g.attributes.normal;
      for(let i=0;i<p.count;i++){ const k=pos.length/3; pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c3.r,c3.g,c3.b); if(kind===1) fur.push(k); if(kind===2) tip.push(k); } };
    const S=(r,sx,sy,sz,x,y,z,w,h)=>{ const g=new THREE.SphereGeometry(r,w||10,h||7); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
    add(S(.3,.95,.85,1.15,0,.3,-.05),0xffffff,1);              // 몸(엉덩이 둥글게)
    add(S(.2,1,.95,1.05,0,.52,.27),0xffffff,1);                 // 머리
    add(S(.11,1,.75,1,0,.15,.22,8,6),0xffffff,1);               // 앞발 쪽 가슴
    [-1,1].forEach(s=>{ const e=S(.07,.75,2.7,.42,s*.075,.84,.2,8,6); add(e,0xffffff,1);   // 귀
      add(S(.045,.6,2.2,.2,s*.075,.84,.235,6,5),0xffb6c1,0);    // 귀 안쪽 분홍
      add(S(.03,1,1,1,s*.12,.57,.43,6,5),0x111111,0);           // 눈
      add(S(.04,.8,1.6,.5,s*.075,1.03,.2,6,5),0xffffff,2);      // 귀 끝(눈토끼는 까망)
      add(S(.09,.7,.5,1.4,s*.17,.08,-.02,7,5),0xffffff,1); });  // 뒷발
    add(S(.035,1,.8,.8,0,.5,.47,6,5),0xff8fa8,0);               // 코
    add(S(.1,1,1,1,0,.36,-.4,8,6),0xffffff,0);                  // 하얀 꼬리 솜
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
    g.scale(SC,SC,SC); furIdx=fur; tipIdx=tip; return g; }
  function build(){ mesh=new THREE.InstancedMesh(geo(),new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x120e0a}),N);
    mesh.frustumCulled=false; mesh.visible=false; mesh.userData.noLod=true; scene.add(mesh); }
  function tint(r){ if(r===curRealm) return; curRealm=r; const c=FUR[r]||FUR[0], a=mesh.geometry.attributes.color;
    furIdx.forEach(i=>{ const sh=.92+.08*Math.sin(i*.7); a.setXYZ(i,c[0]*sh,c[1]*sh,c[2]*sh); });
    const tc=r===1?[.12,.11,.12]:c; tipIdx.forEach(i=>a.setXYZ(i,tc[0],tc[1],tc[2])); a.needsUpdate=true; }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  function wet(x,z){ try{ if(typeof SHORE!=="undefined"&&SHORE.lakes) for(const p of SHORE.lakes()) if(Math.hypot(x-p[0],z-p[2])<p[3]+1.5) return true; }catch(e){} return false; }
  function inField(x,z){ return rg&&Math.hypot(x-rg.x,z-rg.z)<rg.r-3; }
  /* 내 둘레, 카메라 반대쪽(뒤)은 피해서 앞쪽 부채꼴에 앉힘 → 보이는 곳에 */
  function place(b){ for(let k=0;k<14;k++){ const cy=Math.atan2(P.x-camera.position.x,P.z-camera.position.z), a=cy+(Math.random()-.5)*2.6, d=15+Math.random()*23, x=P.x+Math.sin(a)*d, z=P.z+Math.cos(a)*d;
      if(!inField(x,z)||wet(x,z)) continue; b.x=x; b.z=z; b.yaw=Math.random()*6.28; b.st="sit"; b.t=1+Math.random()*3; b.flee=0; b.on=1; return; } b.on=0; }
  function hopTo(b,ang,dist,fast){ b.hx=b.x+Math.sin(ang)*dist; b.hz=b.z+Math.cos(ang)*dist; b.yaw=ang; b.st="hop"; b.hop=0; b.sx=b.x; b.sz=b.z; b.dur=fast?.34:.46; }
  /* v330: 도망칠 때 눈밭·모래에 토끼 발자국(긴 뒷발 둘 + 작은 앞발 둘) — InstancedMesh 1개, 자국마다 투명도 따로(aA) */
  const NP=18; let pm=null, pa=null, pIdx=0; const PR=[]; const _p=new THREE.Object3D();
  function buildPrints(){ const c=document.createElement("canvas"); c.width=64; c.height=128; const g=c.getContext("2d"); g.fillStyle="#fff"; g.filter="blur(1.5px)";
    const el=(x,y,rx,ry)=>{ g.beginPath(); g.ellipse(x,y,rx,ry,0,0,7); g.fill(); };
    el(18,30,9,20); el(46,30,9,20); el(26,88,7,9); el(38,108,7,9);                 // 위: 긴 뒷발(앞서 찍힘) · 아래: 앞발 둘(어긋나게)
    const geo=new THREE.PlaneGeometry(1.5,2.7); geo.rotateX(-Math.PI/2);
    pa=new THREE.InstancedBufferAttribute(new Float32Array(NP),1); geo.setAttribute("aA",pa);
    const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,color:0x34405c,polygonOffset:true,polygonOffsetFactor:-2});
    mat.onBeforeCompile=sh=>{ sh.vertexShader="attribute float aA;\nvarying float vA;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvA=aA;");
      sh.fragmentShader="varying float vA;\n"+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.a*=vA;"); };
    mat.customProgramCacheKey=()=>"bnPrint";
    pm=new THREE.InstancedMesh(geo,mat,NP); pm.frustumCulled=false; pm.userData.noLod=true; pm.userData.noOutline=true; pm.renderOrder=2; pm.count=0; scene.add(pm);
    for(let i=0;i<NP;i++) PR.push({t:9,d:1,op:0}); }
  function footprint(b){ if(typeof STEP==="undefined"||!STEP.ground) return; const g=STEP.ground(b.x,b.z); if(g!==1&&g!==2) return; if(!pm) buildPrints();
    const i=pIdx=(pIdx+1)%NP, r=PR[i]; r.t=0; r.d=g===1?7:5; r.op=g===1?.82:.62; if(g===2) pm.material.color.setHex(0x6e4c22); else pm.material.color.setHex(0x40506e);
    _p.position.set(b.x,hAt(b.x,b.z)+.18,b.z); _p.rotation.set(0,b.yaw,0); _p.scale.setScalar(1); _p.updateMatrix(); pm.setMatrixAt(i,_p.matrix); pm.instanceMatrix.needsUpdate=true; pm.count=NP; }
  function tickPrints(dt){ if(!pm) return; let any=0; for(let i=0;i<NP;i++){ const r=PR[i]; if(r.t>=r.d){ pa.array[i]=0; continue; } r.t+=dt; const k=r.t/r.d; pa.array[i]=r.op*(k<.65?Math.min(1,r.t*8):Math.max(0,(1-k)/.35)); any=1; }
    pa.needsUpdate=true; pm.visible=!!any&&!indoor(); }
  const _o=new THREE.Object3D();
  function tick(dt){ tickPrints(dt); if(typeof P==="undefined") return;
    scanT-=dt; if(scanT<=0){ scanT=1.5; const r=indoor()?null:regionAt(P.x,P.z); const nr=(r&&!r.cap&&!r.center&&r.realm>=0)?r:null;
      if(nr!==rg){ rg=nr; if(rg){ if(!mesh) build(); tint(rg.realm); B.forEach(place); } } }
    if(!mesh) return; if(!rg||P.dead||(typeof DAY!=="undefined"&&DAY.d<.5)){ mesh.visible=false; return; }   // v331: 밤엔 토끼는 숨고 풀숲 눈빛(EYES)만
    const n=(typeof ECO==="function"&&ECO())?4:N; mesh.count=n; mesh.visible=true;
    const t=performance.now()/1000, fight=(P.combat>0||P.atkAnim>0);
    for(let i=0;i<n;i++){ const b=B[i]; if(!b.on){ place(b); }
      const dp=Math.hypot(b.x-P.x,b.z-P.z);
      if(dp>52||(b.on&&!inField(b.x,b.z)&&b.st!=="hop")) place(b);
      if(!b.on){ _o.scale.setScalar(0); _o.updateMatrix(); mesh.setMatrixAt(i,_o.matrix); continue; }
      if((dp<8||(fight&&dp<14))&&b.flee<=0){ b.flee=3+Math.random()*1.5; if(b.st!=="hop") b.t=0; }
      if(b.flee>0) b.flee-=dt;
      let sq=0, lift=0, pitch=0;
      if(b.st==="hop"){ b.hop+=dt/b.dur; const k=Math.min(1,b.hop), e=k*k*(3-2*k); b.x=b.sx+(b.hx-b.sx)*e; b.z=b.sz+(b.hz-b.sz)*e;
        lift=Math.sin(k*Math.PI)*(b.flee>0?.95:.6); pitch=Math.cos(k*Math.PI)*-.35; sq=-Math.sin(k*Math.PI)*.18;   // 뛸 때 쭉 펴짐
        if(k>=1){ b.st="land"; b.t=b.flee>0?.06:.14; if(b.flee>0&&dp<40) footprint(b); try{ if(typeof STEP!=="undefined"&&STEP.ring&&dp<34&&Math.random()<.6) STEP.ring(b.x,hAt(b.x,b.z),b.z,.9,.45,.5); }catch(e){} } }
      else { b.t-=dt; if(b.st==="land") sq=.16*Math.max(0,b.t/.14);                                                  // 착지 움츠림
        if(b.t<=0){ if(b.flee>0){ const a=Math.atan2(b.x-P.x,b.z-P.z)+(Math.random()-.5)*.7; let ok=false; for(let k=0;k<5&&!ok;k++){ const aa=a+(k?(k%2?1:-1)*k*.4:0), d=2.6; if(inField(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)&&!wet(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)){ hopTo(b,aa,d,1); ok=true; } } if(!ok){ b.st="sit"; b.t=.5; } }
          else if(b.st==="land"&&b.combo>0){ b.combo--; const d=1.1+Math.random()*.6, aa=b.yaw+(Math.random()-.5)*.6; if(inField(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)&&!wet(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)) hopTo(b,aa,d,0); else { b.st="sit"; b.t=1; } }
          else if(b.st==="land"){ b.st="sit"; b.t=1.5+Math.random()*3.5; }
          else { b.combo=1+(Math.random()*2|0); const aa=b.yaw+(Math.random()-.5)*2.2, d=1.2; if(inField(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)&&!wet(b.x+Math.sin(aa)*d,b.z+Math.cos(aa)*d)) hopTo(b,aa,d,0); else { b.yaw+=2; b.t=1; } } } }
      /* 앉아 있을 땐 코 씰룩(머리 까딱)·가끔 귀 세우듯 몸을 쭉 */
      const sit=b.st==="sit", alert=sit&&Math.sin(t*.7+i*2.3)>.82;
      const nib=sit?Math.sin(t*14+i)*.012:0;
      const y=hAt(b.x,b.z);
      _o.position.set(b.x,y+lift*SC+nib*SC,b.z);
      _o.rotation.set(pitch+(alert?-.22:0)+(sit?Math.sin(t*1.3+i)*.03:0),b.yaw,0,"YXZ");
      const s=1+sq; _o.scale.set(1/Math.sqrt(s)*(1-sq*.2),s*(alert?1.08:1),1/Math.sqrt(s)*(1-sq*.6)); _o.updateMatrix(); mesh.setMatrixAt(i,_o.matrix); }
    mesh.instanceMatrix.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return { get list(){ return B; }, get mesh(){ return mesh; }, get prints(){ return pm; }, foot:footprint, get rg(){ return rg; }, scatter(){ if(mesh) B.forEach(place); } };
})();
</script>
