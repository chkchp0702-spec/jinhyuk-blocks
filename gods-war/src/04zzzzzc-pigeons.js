<script>
/* ================= v232: 수도 광장 비둘기·까마귀 =================
   내 세계 수도 광장 돌바닥에 비둘기(회색·하양)와 까마귀(검정) 10마리가 종종걸음으로 다니며 고개를 콕콕 쪼고,
   내가 가까이 가거나 근처에서 공격하면 푸드득 날갯짓하며 나와 반대쪽으로 날아올랐다가, 한참 뒤 빙 돌아 다른 자리에 내려앉음.
   그리기: 몸 1개 + 날개 1개(InstancedMesh 2개) — 수도 둘레 70m 안에서만 보임. 절약 모드는 6마리. 모습만 — 게임 규칙·저장 그대로. */
const PIGEONS=(()=>{
  let body=null, wing=null, birds=[], capI=-1, built=false, t=0;
  const d=new THREE.Object3D(), m4=new THREE.Matrix4(), mw=new THREE.Matrix4(), fm=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), one=new THREE.Vector3(1,1,1), v=new THREE.Vector3();
  function merge(parts){ const P=[],N=[],C=[]; parts.forEach(([g,c])=>{ const n=g.index?g.toNonIndexed():g; n.computeVertexNormals(); const p=n.attributes.position, nn=n.attributes.normal; const col=new THREE.Color(c);
      for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(nn.getX(i),nn.getY(i),nn.getZ(i)); C.push(col.r,col.g,col.b); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3)); return g; }
  function bodyGeo(){ const b=new THREE.SphereGeometry(.13,7,5); b.scale(1,.85,1.55); b.translate(0,.16,0);
    const h=new THREE.SphereGeometry(.085,6,4); h.translate(0,.3,.17);
    const k=new THREE.ConeGeometry(.026,.09,4); k.rotateX(Math.PI/2); k.translate(0,.29,.27);
    const tl=new THREE.ConeGeometry(.07,.2,4); tl.rotateX(-Math.PI/2-.35); tl.scale(1,.35,1); tl.translate(0,.2,-.25);
    const l1=new THREE.CylinderGeometry(.012,.012,.1,3); l1.translate(.045,.05,0); const l2=l1.clone(); l2.translate(-.09,0,0);
    const ey=new THREE.SphereGeometry(.018,4,3); ey.translate(.06,.32,.21); const ey2=ey.clone(); ey2.translate(-.12,0,0);
    return merge([[b,0xffffff],[h,0xffffff],[k,0xf0a040],[tl,0xd8d8d8],[l1,0xe07050],[l2,0xe07050],[ey,0x111111],[ey2,0x111111]]); }
  function wingGeo(){ const g=new THREE.BufferGeometry(); const P=[0,0,.1, .34,.02,-.02, 0,0,-.12,  .34,.02,-.02, .3,.0,-.14, 0,0,-.12];
    g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.computeVertexNormals(); g.translate(.08,.2,0); return g; }
  const COLS=[0x7d8796,0x6b7584,0xa9b0ba,0x8a7f78,0x5c6470,0x2a2a33,0x1f1f28];
  function build(){ built=true; try{
    const mat=new THREE.MeshLambertMaterial({vertexColors:true});
    const N=ECO()?6:10; body=new THREE.InstancedMesh(bodyGeo(),mat,N); wing=new THREE.InstancedMesh(wingGeo(),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),N*2);
    [body,wing].forEach(o=>{ o.frustumCulled=false; o.userData.noLod=true; o.userData.noOutline=true; o.castShadow=false; o.receiveShadow=false; o.visible=false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); });
    const c=new THREE.Color();
    for(let i=0;i<N;i++){ const crow=i%4===3; const col=crow?COLS[5+(i%2)]:COLS[i%5]; c.setHex(col); body.setColorAt(i,c); const w=c.clone().multiplyScalar(crow?.9:.72); wing.setColorAt(i*2,w); wing.setColorAt(i*2+1,w);
      birds.push({i,s:(crow?2.9:2.5)*(.9+Math.random()*.2),x:0,z:0,y:0,rot:Math.random()*6.28,st:"walk",tt:Math.random()*2,peck:0,flap:0,vx:0,vz:0,vy:0,hx:0,hz:0,back:0}); }
    if(body.instanceColor) body.instanceColor.needsUpdate=true; if(wing.instanceColor) wing.instanceColor.needsUpdate=true;
  }catch(err){ body=null; } }
  function spot(b,cap){ const a=Math.random()*Math.PI*2, r=8+Math.random()*16; b.x=cap.x+Math.cos(a)*r; b.z=cap.z+Math.sin(a)*r; b.hx=b.x; b.hz=b.z; }
  function place(cap){ birds.forEach((b,k)=>{ if(k%3&&k>0){ const o=birds[k-1]; b.x=o.x+(Math.random()-.5)*2.2; b.z=o.z+(Math.random()-.5)*2.2; b.hx=b.x; b.hz=b.z; } else spot(b,cap); b.y=0; b.st="walk"; }); }
  function flee(b,fx,fz){ if(b.st==="fly") return; b.st="fly"; let dx=b.x-fx, dz=b.z-fz; const L=Math.hypot(dx,dz)||1; dx/=L; dz/=L; const a=Math.atan2(dx,dz)+(Math.random()-.5)*1.1;
    const sp=7+Math.random()*3; b.vx=Math.sin(a)*sp; b.vz=Math.cos(a)*sp; b.vy=3.5+Math.random()*1.5; b.back=4+Math.random()*4; b.tt=0;
    if(b.i===0||Math.random()<.35){ try{ tone(1500+Math.random()*400,.03,"triangle"); setTimeout(()=>{ try{ tone(1200,.025,"triangle"); }catch(e){} },45); }catch(e){} } }
  function tick(dt){ if(typeof scene==="undefined"||typeof P==="undefined"||typeof G==="undefined"||!G||typeof REGIONS==="undefined") return;
    const ri=Math.max(0,Math.min(3,G.realm|0)), cap=REGIONS[ri*3]; if(!cap) return;
    const near=Math.hypot(P.x-cap.x,P.z-cap.z)<70&&!(typeof DG!=="undefined"&&DG.on)&&!(typeof DS!=="undefined"&&DS.on);
    if(!near){ if(body&&body.visible){ body.visible=false; wing.visible=false; } return; }
    if(!built) build(); if(!body) return; if(capI!==ri){ capI=ri; place(cap); }
    body.visible=true; wing.visible=true; t+=dt;
    const atk=P.atkAnim>0||P.moving&&P.run;
    for(const b of birds){ const dpx=b.x-P.x, dpz=b.z-P.z, dp=Math.hypot(dpx,dpz);
      if(b.st!=="fly"&&(dp<3.6||atk&&dp<7)){ flee(b,P.x,P.z); for(const o of birds){ if(o!==b&&o.st!=="fly"&&Math.hypot(o.x-b.x,o.z-b.z)<3.2) flee(o,P.x,P.z); } }
      const gy=(typeof hAt==="function"?hAt(b.x,b.z):0);
      if(b.st==="walk"){ b.tt-=dt; if(b.tt<=0){ b.tt=.6+Math.random()*1.8; if(Math.random()<.45){ b.peck=.5; b.vx=b.vz=0; } else { const a=b.rot+(Math.random()-.5)*1.8; const dh=Math.hypot(b.x-b.hx,b.z-b.hz); const aa=dh>3?Math.atan2(b.hx-b.x,b.hz-b.z):a; b.rot=aa; const sp=.45+Math.random()*.35; b.vx=Math.sin(aa)*sp; b.vz=Math.cos(aa)*sp; } }
        b.x+=b.vx*dt; b.z+=b.vz*dt; b.peck=Math.max(0,b.peck-dt); b.y=gy; b.flap=Math.max(0,b.flap-dt*3); }
      else if(b.st==="fly"){ b.tt+=dt; b.x+=b.vx*dt; b.z+=b.vz*dt; b.vy=Math.max(.2,b.vy-dt*1.6); b.y=Math.min(gy+13,b.y+b.vy*dt); b.rot=Math.atan2(b.vx,b.vz); b.flap+=dt*(b.tt<1.2?22:13);
        if(b.tt>b.back){ b.st="land"; spot(b,cap); if(Math.hypot(b.hx-P.x,b.hz-P.z)<8){ b.hx=cap.x+(cap.x-P.x)*.5+(Math.random()-.5)*6; b.hz=cap.z+(cap.z-P.z)*.5+(Math.random()-.5)*6; } } }
      else if(b.st==="land"){ const dx=b.hx-b.x, dz=b.hz-b.z, L=Math.hypot(dx,dz); const sp=Math.min(8,1.5+L*.6); b.rot=Math.atan2(dx,dz); b.x+=dx/(L||1)*sp*dt; b.z+=dz/(L||1)*sp*dt; const ty=(typeof hAt==="function"?hAt(b.hx,b.hz):0)+Math.min(10,L*.45); b.y+=(ty-b.y)*Math.min(1,dt*2.2); b.flap+=dt*(L<3?20:10);
        if(L<.25&&b.y-ty<.15){ b.st="walk"; b.x=b.hx; b.z=b.hz; b.tt=.5; b.vx=b.vz=0; } if(Math.hypot(b.x-P.x,b.z-P.z)<3.6&&L<4){ b.hx=cap.x+(Math.random()-.5)*30; b.hz=cap.z+(Math.random()-.5)*30; } }
      // 몸 자세
      const air=b.st!=="walk"; const hop=!air&&(b.vx||b.vz)?Math.abs(Math.sin(t*14+b.i))*.04:0; const pitch=air?-.15:(b.peck>0?Math.sin((.5-b.peck)/.5*Math.PI*2)*.5+.25:Math.sin(t*9+b.i)*.05);
      e.set(pitch,b.rot,0,"YXZ"); q.setFromEuler(e); v.set(b.x,b.y+hop,b.z); m4.compose(v,q,d.scale.set(b.s,b.s,b.s)); body.setMatrixAt(b.i,m4);
      const fl=air?Math.sin(b.flap)*.95+.15:.05+Math.sin(t*2+b.i)*.02; // 앉으면 접음
      for(let s=0;s<2;s++){ const sg=s?-1:1; e.set(0,0,sg*fl); q.setFromEuler(e); mw.compose(v.set(0,0,0),q,d.scale.set(sg*(air?1:.55),1,1)); fm.multiplyMatrices(m4,mw); wing.setMatrixAt(b.i*2+s,fm); } }
    body.instanceMatrix.needsUpdate=true; wing.instanceMatrix.needsUpdate=true; }
  XTICK.push(tick);
  return {get birds(){ return birds; },flee};
})();
</script>
