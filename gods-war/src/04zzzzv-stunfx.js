<script>
/* ================= v224: 얼어붙은·기절한 괴물 — 머리 위 빙글 도는 별 + 발밑 얼음 결정 =================
   기술(얼음 숨결·방패 기절·궁극기)에 맞아 멈춘 괴물(m.frz>0)이
   ① 머리 위에서 금빛·흰 별 3개가 빙글빙글 돌고(어지러움),
   ② 발밑 둘레에 하늘빛 얼음 결정 6개가 바닥에서 쑥 솟아 몸을 가둠 — 멈춤이 끝나면 결정이 깨지며 얼음 가루 + 「쨍」.
   별 묶음 1·결정 묶음 1(InstancedMesh) → 멈춘 괴물이 있을 때만 그리기 +2. PointLight 없음.
   모습만 — 멈추는 시간·피해·규칙 그대로(skStun·skTick 이 정한 m.frz 만 봄). */
const STUNFX=(()=>{ const MAXM=10, NS=3, NC=6;
  const shp=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+Math.PI/2, r=i%2?.2:.5; const x=Math.cos(a)*r, y=Math.sin(a)*r; i?shp.lineTo(x,y):shp.moveTo(x,y); } shp.closePath();
  const sGeo=new THREE.ShapeGeometry(shp);
  const stars=new THREE.InstancedMesh(sGeo,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,fog:false,toneMapped:false}),MAXM*NS);
  const cGeo=new THREE.ConeGeometry(.42,1.9,5,1); cGeo.translate(0,.95,0);
  const crys=new THREE.InstancedMesh(cGeo,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x0e3a70,emissiveIntensity:.6,transparent:true,opacity:.86,depthWrite:false,flatShading:true}),MAXM*NC);
  [stars,crys].forEach(o=>{ o.frustumCulled=false; o.userData.noOutline=true; o.userData.noLod=true; o.castShadow=o.receiveShadow=false; o.renderOrder=3; scene.add(o); });
  const SC=[new THREE.Color(0xffe066),new THREE.Color(0xffffff),new THREE.Color(0xffb84a)], CC=[new THREE.Color(0x3fa8f0),new THREE.Color(0x2a86e0),new THREE.Color(0x8fdcff)];
  for(let i=0;i<MAXM*NS;i++) stars.setColorAt(i,SC[i%3]); for(let i=0;i<MAXM*NC;i++) crys.setColorAt(i,CC[i%3]); stars.count=crys.count=0;   // 색은 count 를 줄이기 전에 채워야 함
  const M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), Q2=new THREE.Quaternion(), V=new THREE.Vector3(), S=new THREE.Vector3(), E=new THREE.Euler(), Z=new THREE.Vector3(0,0,1);
  let lastT=0;
  function tick(dt){ if(typeof mobs==="undefined"||!started){ stars.count=crys.count=0; return; }
    const now=performance.now()/1000; let ns=0, nc=0;
    for(const m of mobs){ if(!m.mesh) continue; const on=m.frz>0&&m.hp>0&&m.mesh.parent;
      const a0=m._stA||0; m._stA=on?Math.min(1,a0+dt*7):Math.max(0,a0-dt*5);
      if(a0>.4&&!on&&m._stOn){ m._stOn=false; const h=(m.mesh.userData.h||4)*(m.scale||1);   // 얼음이 깨짐
        try{ fxSpark(m.x,(m.mesh.position.y||0)+1,m.z,0xcff4ff,HIGH()?18:9); }catch(e){}
        if(now-lastT>.25){ lastT=now; try{ tone(2400,.05,"triangle",0,.03); tone(3100,.06,"triangle",.03,.02); }catch(e){} } }
      if(on) m._stOn=true;
      const a=m._stA; if(a<=0||Math.hypot(m.x-P.x,m.z-P.z)>70) continue; if(ns+NS>MAXM*NS) break;
      const sc=Math.min(2.2,m.scale||1)*(m.boss?1.3:1), h=(m.mesh.userData.h||4)*(m.scale||1), by=m.mesh.position.y, seed=(m.id||m.x*7.3)%6.28;
      // ① 머리 위 별 3개: 고리 따라 빙글, 살짝 오르내림, 화면 쪽을 봄
      for(let k=0;k<NS;k++){ const ang=now*4.2+k/NS*Math.PI*2+seed, rr=.9*sc;
        V.set(m.x+Math.cos(ang)*rr,by+h+1.1+Math.sin(ang*2+k)*.18,m.z+Math.sin(ang)*rr*.9);
        Q.copy(camera.quaternion); Q2.setFromAxisAngle(Z,now*5+k*2); Q.multiply(Q2);
        const s=.8*Math.min(1.5,.7+sc*.35)*a*(1+.12*Math.sin(now*9+k*2)); S.set(s,s,s); M4.compose(V,Q,S); stars.setMatrixAt(ns++,M4); }
      // ② 발밑 얼음 결정 6개: 바깥으로 기울어 솟음
      const grow=a<1?a*a*(3-2*a):1, R=1.05*sc+.25;
      for(let k=0;k<NC;k++){ const ang=k/NC*Math.PI*2+seed*1.7, tilt=.32+.12*((k*37)%5)/5, hk=(.75+.45*((k*53)%7)/7)*Math.min(1.8,.6+sc*.5);
        V.set(m.x+Math.cos(ang)*R*.82,by-.05,m.z+Math.sin(ang)*R*.82);
        E.set(Math.sin(ang)*tilt,0,-Math.cos(ang)*tilt,"XYZ"); Q.setFromEuler(E);
        S.set(sc*.8,hk*grow,sc*.8); M4.compose(V,Q,S); crys.setMatrixAt(nc++,M4); } }
    stars.count=ns; crys.count=nc;
    if(ns){ stars.instanceMatrix.needsUpdate=true; crys.instanceMatrix.needsUpdate=true; }
    crys.material.opacity=.78+.1*Math.sin(now*3); }
  if(typeof XTICK!=="undefined") XTICK.push(tick);
  return {tick,stars,crys};
})();
</script>
