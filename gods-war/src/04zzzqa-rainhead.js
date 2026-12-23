<script>
/* ================= v295 그래픽: 비 오는 날 머리·어깨에 빗방울이 톡톡 튐 =================
   비·폭풍·황금비가 오면(미궁·집 안 제외) 내 캐릭터와 가까운 괴물(12m 안, 최대 6마리) 머리·어깨 위에 빗방울이 떨어져
   작은 물방울 서너 개가 왕관처럼 톡 튀어 올랐다 떨어짐(폭풍은 더 자주, 황금비는 금빛).
   물방울 묶음 InstancedMesh 1개(그리기 +1, 비 올 때만 보임), PointLight 없음. 머리 높이는 몸마다 처음 한 번만 잼.
   절약 모드·「낮음」은 물방울 수를 줄임. 모습만(규칙 그대로). */
const RAINHEAD=(()=>{ let HEADUP=2.36, im=null, N=0, i0=0, accP=0, accM=0, wasOn=false; const D=[];
  const M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), V=new THREE.Vector3(), S=new THREE.Vector3(), C=new THREE.Color(), B=new THREE.Box3();
  const BLUE=new THREE.Color(.62,.84,1), GOLD=new THREE.Color(1,.86,.45);
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on)||(typeof xzOn==="function"&&!!xzOn()); }
  function init(){ N=HIGH()?84:42; const geo=new THREE.IcosahedronGeometry(1,0);
    const mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,depthWrite:false});
    im=new THREE.InstancedMesh(geo,mat,N); im.frustumCulled=false; im.userData.noLod=true; im.renderOrder=3;
    for(let k=0;k<N;k++){ D.push({t:1,d:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.04,op:0}); M4.makeScale(0,0,0); im.setMatrixAt(k,M4); im.setColorAt(k,C.setRGB(0,0,0)); }
    im.visible=false; scene.add(im); }
  /* 몸 꼭대기 높이(발 기준)와 어깨 너비 — 몸(Object3D)마다 한 번만 잼 */
  function top(o){ const u=o.userData; if(u._rh==null){ u._rh=1.6; u._rw=.35; u._hb=null;
      try{ o.updateMatrixWorld(true); o.traverse(c=>{ if(c.isBone&&!u._hb&&c.name.toLowerCase()==="head") u._hb=c; }); if(u._hb){ u._hb.getWorldPosition(V); u._hy=V.y-o.getWorldPosition(S).y; if(!(u._hy>.3&&u._hy<6)) u._hb=null; }
        B.makeEmpty(); o.traverse(c=>{ if(!c.isMesh||c.isSprite||!c.visible) return; const m=c.material; if(!m||m.transparent||m.depthWrite===false) return; if(!c.geometry.boundingBox) c.geometry.computeBoundingBox(); const b=c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld); B.union(b); });
        if(!B.isEmpty()){ u._rh=Math.max(.6,B.max.y-o.position.y); u._rw=Math.max(.22,Math.min(1.2,(B.max.x-B.min.x+B.max.z-B.min.z)*.16)); }
        if(u.h&&!u._hb) u._rh=Math.min(u._rh,u.h*o.scale.y*1.05);
      }catch(e){} } return u; }
  function burst(o,big){ const u=top(o); const a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random())*u._rw;
    /* 가운데(머리)는 맨 위, 바깥(어깨)은 조금 아래 */
    let x, y, z; const sc=o.scale.y;
    if(u._hb){ /* 큰 머리 캐릭터: 정수리 둘레 또는 어깨(몸 옆) */
      if(Math.random()<.3){ const sd=Math.random()<.5?-1:1, ro=o.rotation.y; x=o.position.x+Math.cos(ro)*sd*.7*sc; z=o.position.z-Math.sin(ro)*sd*.7*sc; y=o.position.y+(u._hy+.05)*sc; }
      else { const hr=Math.sqrt(Math.random())*.6*sc; x=o.position.x+Math.cos(a)*hr; z=o.position.z+Math.sin(a)*hr; y=o.position.y+(u._hy+HEADUP)*sc-(hr/sc)*(hr/sc)*.5; } }
    else { x=o.position.x+Math.cos(a)*r; z=o.position.z+Math.sin(a)*r; y=o.position.y+u._rh*(1-.16*(r/u._rw))-.04; }
    { const d=D[i0=(i0+1)%N]; d.t=0; d.d=.16; d.x=x; d.y=y+.03; d.z=z; d.vx=0; d.vz=0; d.vy=0; d.s=(big?.3:.24); d.op=1; d.flat=1; } /* 톡 닿는 자리 납작한 물 퍼짐 */
    const n=big?4:3, ph=Math.random()*6.28;
    for(let j=0;j<n;j++){ const d=D[i0=(i0+1)%N]; const b=ph+j/n*6.28+Math.random()*.5, sp=rnd(.7,1.25);
      d.t=0; d.d=rnd(.26,.36); d.x=x; d.y=y; d.z=z; d.vx=Math.cos(b)*sp; d.vz=Math.sin(b)*sp; d.vy=rnd(.9,1.5); d.s=rnd(.09,.13)*(big?1.15:1); d.op=rnd(.8,1); d.flat=0; } }
  function tick(dt){ if(typeof started==="undefined"||!started) return; if(!im){ if(typeof scene==="undefined") return; init(); }
    const w=(typeof WEATHER!=="undefined")?WEATHER.type:"clear"; const on=(w==="rain"||w==="storm"||w==="gold")&&!indoor()&&!P.dead;
    if(on){ const eco=ECO(), hi=HIGH(), st=w==="storm"?1.6:1, k=(hi?(eco?.6:1):.45)*st;
      accP+=dt*7*k; while(accP>=1){ accP-=1; if(typeof player!=="undefined"&&player&&player.visible) burst(player,true); }
      accM+=dt*2.6*k; if(accM>=1){ const L=[]; try{ for(const m of mobs){ if(m.hp<=0||m.dead||!m.mesh||!m.mesh.visible) continue; if(Math.abs(m.x-P.x)>12||Math.abs(m.z-P.z)>12) continue; L.push(m); if(L.length>=6) break; } }catch(e){}
        while(accM>=1){ accM-=1; for(const m of L) burst(m.mesh,!!m.boss); } } }
    else { accP=0; accM=0; }
    const col=w==="gold"?GOLD:BLUE; let live=false;
    for(let k=0;k<N;k++){ const d=D[k]; if(d.t>=d.d){ if(d.op>0){ d.op=0; M4.makeScale(0,0,0); im.setMatrixAt(k,M4); } continue; }
      d.t+=dt; live=true; if(d.d<50){ d.vy-=9.5*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; }
      const q=Math.min(1,d.t/d.d); if(d.flat){ const f=d.s*(.45+q*.9); S.set(f,f*.18,f); } else { const s=d.s*(1-.55*q); S.set(s,s*(1.2+Math.min(.8,Math.abs(d.vy)*.35)),s); } V.set(d.x,d.y,d.z); Q.identity(); M4.compose(V,Q,S); im.setMatrixAt(k,M4);
      im.setColorAt(k,C.copy(col).multiplyScalar(.6+.4*d.op*(1-q*q))); }
    im.material.opacity=.92; im.visible=live; if(live||wasOn){ im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true; } wasOn=live; }
  XTICK.push(tick);
  return {tick,burst,top,get n(){ return N; },get im(){ return im; },get D(){ return D; },set up(v){ HEADUP=v; }};
})();
</script>
