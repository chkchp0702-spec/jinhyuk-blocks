<script>
/* ================= v316 그래픽: 연잎 위 개구리가 폴짝폴짝 =================
   가까운(40m 안) 호수·연못 연잎(LILY) 위에 초록 개구리 두 마리(절약 모드 한 마리)가 앉아 숨쉬듯 배를 부풀리다가,
   몇 초마다 다른 연잎으로 뒷다리를 쭉 펴고 활처럼 폴짝 뛰어 건너감. 뛰는 곳·내려앉는 곳에 물결 고리가 퍼지고
   가끔 개구리 쪽으로 몸을 돌림. 가까우면 개굴(짧은 합성음). 아스가르드 얼음물엔 연잎이 없어 개구리도 없음.
   그리기: 개구리마다 몸 1 + 뒷다리 1(정점 색 한 덩어리) + 물결 고리 2 — 보일 때만. PointLight 없음. 모습만. */
const FROG=(()=>{ if(typeof THREE==="undefined") return {};
  let frogs=[], rings=[], scanT=0, lake=null, padsPos=[];
  function merge(list){ const pos=[], nor=[], col=[]; const c=new THREE.Color();
    list.forEach(([g,hex])=>{ g=g.index?g.toNonIndexed():g; g.computeVertexNormals(); c.setHex(hex); const p=g.attributes.position, n=g.attributes.normal;
      for(let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c.r,c.g,c.b); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); return g; }
  const S=(r,sx,sy,sz,x,y,z,w,h)=>{ const g=new THREE.SphereGeometry(r,w||10,h||7); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
  let BODY=null, LEGS=null, MAT=null;
  function geos(){ const G=0x5fd12e, D=0x2f8f22, B=0xfff2a6;
    BODY=merge([[S(.25,1.15,.72,1.25,0,.17,0),G],[S(.2,1,.5,1.1,0,.1,.05),B],[S(.24,1.05,.35,.9,0,.27,.06),D],
      [S(.11,1,1,1,.13,.34,.12),G],[S(.11,1,1,1,-.13,.34,.12),G],[S(.08,1,1,.7,.14,.37,.19),0xffffff],[S(.08,1,1,.7,-.14,.37,.19),0xffffff],
      [S(.045,1,1.2,.6,.145,.375,.245,6,5),0x111111],[S(.045,1,1.2,.6,-.145,.375,.245,6,5),0x111111],
      [S(.045,1.2,.6,1,.17,.25,.24,6,5),0xff9ab0],[S(.045,1.2,.6,1,-.17,.25,.24,6,5),0xff9ab0],
      [S(.05,1.3,.5,1.5,.13,.03,.22,6,5),D],[S(.05,1.3,.5,1.5,-.13,.03,.22,6,5),D]]);
    /* 뒷다리: 엉덩이(원점)에서 뒤로 — 뛸 때 z 로 늘이고 기울임 */
    LEGS=merge([[S(.13,.55,.5,1.1,.2,.0,-.04),G],[S(.13,.55,.5,1.1,-.2,.0,-.04),G],[S(.07,1.2,.35,1.8,.24,-.08,.1,6,5),D],[S(.07,1.2,.35,1.8,-.24,-.08,.1,6,5),D]]);
    MAT=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x1a2a08}); }
  function make(){ if(!BODY) geos(); const g=new THREE.Group(); const b=new THREE.Mesh(BODY,MAT), l=new THREE.Mesh(LEGS,MAT); l.position.set(0,.12,-.12); g.add(b); g.add(l);
    g.visible=false; g.scale.setScalar(1.8); scene.add(g); return {g,b,l,pad:-1,st:"sit",wait:1+Math.random()*3,t:0,ph:Math.random()*6}; }
  function ring(x,y,z,s){ if(!rings.length){ for(let i=0;i<3;i++){ const m=new THREE.Mesh(GEO.ring,new THREE.MeshBasicMaterial({color:0xeaf8ff,transparent:true,opacity:0,depthWrite:false})); m.rotation.x=-Math.PI/2; m.visible=false; m.userData.noOutline=true; m.renderOrder=3; scene.add(m); rings.push({m,t:9,d:1}); } }
    let r=rings[0]; for(const q of rings) if(q.t/q.d>r.t/r.d) r=q; r.t=0; r.d=.8; r.x=x; r.y=y+.02; r.z=z; r.s=s||1.6; }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  const _m=new THREE.Matrix4(), _v=new THREE.Vector3();
  function scan(){ lake=null; padsPos=[]; const pads=typeof LILY!=="undefined"?LILY.pads:null; if(!pads||indoor()) return;
    const L=typeof SHORE!=="undefined"&&SHORE.lakes?SHORE.lakes():[]; let bd=1e9;
    for(const p of L){ const d=Math.hypot(p[0]-P.x,p[2]-P.z)-p[3]; if(d<bd){ bd=d; lake=p; } } if(!lake||bd>40){ lake=null; return; }
    for(let i=0;i<pads.count;i++){ pads.getMatrixAt(i,_m); _v.setFromMatrixPosition(_m); if(Math.hypot(_v.x-lake[0],_v.z-lake[2])<=lake[3]*1.05) padsPos.push([_v.x,_v.y,_v.z]); }
    if(padsPos.length<3){ lake=null; padsPos=[]; } }
  function pickPad(f,near){ let best=-1, bs=-1; for(let i=0;i<padsPos.length;i++){ if(frogs.some(o=>o!==f&&(o.pad===i||o.to===i))) continue; if(i===f.pad) continue;
      const d=f.pad>=0?Math.hypot(padsPos[i][0]-padsPos[f.pad][0],padsPos[i][2]-padsPos[f.pad][2]):1; if(near&&(d<.9||d>4.6)) continue; const s=Math.random()*(near?1/(.5+Math.abs(d-2.2)):1); if(s>bs){ bs=s; best=i; } } return best; }
  function tick(dt){ if(typeof P==="undefined") return;
    scanT-=dt; if(scanT<=0){ scanT=lake?6:3; const old=lake?lake[0].toFixed(1)+","+lake[2].toFixed(1):"", n0=padsPos.length; scan(); const nw=lake?lake[0].toFixed(1)+","+lake[2].toFixed(1):""; if(old!==nw||n0!==padsPos.length||!lake){ frogs.forEach(f=>{ f.pad=-1; f.st="sit"; f.g.visible=false; }); } }
    const want=lake?((typeof ECO==="function"&&ECO())?1:Math.min(2,padsPos.length-1)):0;
    while(frogs.length<want) frogs.push(make());
    const t=performance.now()/1000;
    frogs.forEach((f,fi)=>{ if(fi>=want||!lake||P.dead){ f.g.visible=false; return; }
      if(f.pad<0||f.pad>=padsPos.length){ f.pad=pickPad(f,false); if(f.pad<0){ f.g.visible=false; return; } f.st="sit"; f.g.rotation.y=Math.random()*6.28; }
      f.g.visible=true; const p=padsPos[f.pad];
      if(f.st==="sit"){ f.t+=dt; f.wait-=dt; const br=Math.sin(t*5+f.ph);
        f.g.position.set(p[0],p[1]+.03,p[2]); f.b.scale.set(1+br*.03,1+br*.05,1); f.b.position.y=0; f.l.rotation.x=0; f.l.scale.set(1,1,1);
        if(f.wait<=0){ const j=pickPad(f,true); if(j<0){ f.wait=1.5; return; } const q=padsPos[j]; f.to=j; f.st="hop"; f.t=0; const d=Math.hypot(q[0]-p[0],q[2]-p[2]);
          f.T=.42+d*.07; f.H=.55+d*.16; f.yaw=Math.atan2(q[0]-p[0],q[2]-p[2]); f.g.rotation.y=f.yaw; ring(p[0],p[1],p[2],1.4);
          if(Math.hypot(p[0]-P.x,p[2]-P.z)<14){ try{ tone(330,.06,"square",0,.025); tone(250,.08,"square",.07,.025); }catch(e){} } } }
      else { f.t+=dt; const k=Math.min(1,f.t/f.T), q=padsPos[f.to];
        f.g.position.set(p[0]+(q[0]-p[0])*k,p[1]+.03+(q[1]-p[1])*k+Math.sin(k*Math.PI)*f.H,p[2]+(q[2]-p[2])*k);
        const st=Math.sin(Math.min(1,k*1.4)*Math.PI);   // 뒷다리 쭉 펴기 → 다시 접기
        f.l.scale.set(1,1,1+st*1.3); f.l.rotation.x=-st*.6; f.b.rotation.x=-Math.cos(k*Math.PI)*.45; f.b.scale.set(.95,1.08,1.05);
        if(k>=1){ f.pad=f.to; f.to=-1; f.st="sit"; f.t=0; f.b.rotation.x=0; f.wait=2.4+Math.random()*4.2; ring(q[0],q[1],q[2],1.9);
          if(Math.random()<.45){ f.g.rotation.y=Math.atan2(P.x-q[0],P.z-q[2]); } } } });
    rings.forEach(r=>{ if(r.t>=r.d){ r.m.visible=false; return; } r.t+=dt; const k=Math.min(1,r.t/r.d); r.m.visible=true;
      r.m.position.set(r.x,r.y,r.z); r.m.scale.setScalar(.3+k*r.s); r.m.material.opacity=(1-k)*(1-k)*.9; }); }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {get frogs(){ return frogs; }, get lake(){ return lake; }, get pads(){ return padsPos; }};
})();
</script>
