<script>
/* ================= v234: 호숫가 잠자리 + 물 위 콕 찍는 물결 =================
   - 낮에 내 가까이 있는 호수·연못(SHORE.lakes) 위를 잠자리가 휙휙 날아다님: 쏜살같이 날아가 멈춰 떠 있다가(날개 파르르)
     다시 휙 — 가끔 물 위에 꼬리를 콕 찍으면 작은 물결 고리가 퍼짐.
   - 몸 색은 파랑·빨강·초록 세 가지(정점 색), 날개는 반투명 하늘빛 + 반짝.
   - 묶음 3개(몸·날개·물결) — 절약 모드 호수당 3마리·높음 5마리, 가까운 호수 2~3곳만. 밤·미궁에선 없음. PointLight 없음. 모습만. */
const DFLY=(()=>{ const PER=ECO()?3:HIGH()?5:4, LK=ECO()?2:3, N=PER*LK, RN=6;
  const SC=2.7; /* 게임 캐릭터 키 ≈4 → 잠자리 몸 길이 ≈1.7(작으면 안 보임) */
  /* 몸: 머리 공 + 가슴 + 긴 꼬리(정점 색) */
  function bodyGeo(){ const parts=[]; const add=(g,c)=>{ const n=g.attributes.position.count, col=new Float32Array(n*3); for(let i=0;i<n;i++){ col[i*3]=c[0]; col[i*3+1]=c[1]; col[i*3+2]=c[2]; } g.setAttribute("color",new THREE.BufferAttribute(col,3)); parts.push(g.toNonIndexed?g.toNonIndexed():g); };
    const h=new THREE.SphereGeometry(.075,8,6); h.translate(0,0,.27); add(h,[.15,.12,.1]);
    const th=new THREE.SphereGeometry(.07,8,6); th.scale(1,1,1.5); th.translate(0,0,.16); add(th,[1,1,1]);
    const tl=new THREE.CylinderGeometry(.042,.026,.5,6); tl.rotateX(Math.PI/2); tl.translate(0,0,-.12); add(tl,[1,1,1]);
    const tip=new THREE.SphereGeometry(.028,6,4); tip.translate(0,0,-.37); add(tip,[.15,.12,.1]);
    const ns=parts.map(p=>p.index?p.toNonIndexed():p); let tot=0; ns.forEach(p=>tot+=p.attributes.position.count);
    const pos=new Float32Array(tot*3), nor=new Float32Array(tot*3), col=new Float32Array(tot*3); let o=0;
    ns.forEach(p=>{ pos.set(p.attributes.position.array,o*3); nor.set(p.attributes.normal.array,o*3); col.set(p.attributes.color.array,o*3); o+=p.attributes.position.count; });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.BufferAttribute(nor,3)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.scale(SC,SC,SC); return g; }
  /* 날개: 앞·뒤 두 쌍(가로로 긴 잎 모양 4장) */
  function wingGeo(){ const pos=[]; const leaf=(z,len,w)=>{ [-1,1].forEach(s=>{ const x0=s*.04, x1=s*len; pos.push(x0,0,z+.02, x1,0,z+w*.4, x1*.55,0,z+w, x0,0,z+.02, x1*.55,0,z-w*.35, x1,0,z+w*.4); }); };
    leaf(.19,.4,.11); leaf(.1,.37,.1); const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    const col=[]; for(let i=0;i<pos.length;i+=3){ const k=Math.min(1,Math.abs(pos[i])/.4); col.push(.32+.6*k,.42+.54*k,.58+.42*k); } g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); /* 뿌리 쪽 짙은 날개맥 → 끝은 하얀 빛 */ g.scale(SC,SC,SC); return g; }
  const bm=new THREE.MeshLambertMaterial({vertexColors:true});
  const body=new THREE.InstancedMesh(bodyGeo(),bm,N); body.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);
  const wm=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false});
  const wing=new THREE.InstancedMesh(wingGeo(),wm,N);
  const rg=new THREE.RingGeometry(.32,.42,24); rg.rotateX(-Math.PI/2);
  const rings=new THREE.InstancedMesh(rg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}),RN);
  rings.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(RN*3),3);
  [body,wing,rings].forEach(m=>{ m.frustumCulled=false; m.visible=false; m.userData.noLod=true; scene.add(m); });
  const COLS=[[.2,.55,1],[1,.28,.18],[.3,.85,.35],[.2,.75,.95]];
  const F=[]; for(let i=0;i<N;i++){ const c=COLS[i%COLS.length]; body.instanceColor.setXYZ(i,c[0],c[1],c[2]); F.push({lk:-1,x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:Math.random()*6,hold:Math.random()*2,dip:0,ph:Math.random()*9}); }
  body.instanceColor.needsUpdate=true;
  const R=[]; for(let i=0;i<RN;i++) R.push({age:9,x:0,y:0,z:0});
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(0,0,0,"YXZ"), v=new THREE.Vector3(), s1=new THREE.Vector3(1,1,1), s2=new THREE.Vector3();
  let lakes=[], scanT=99, ri=0, tt=0, fade=0, perchT=6+Math.random()*6, headH=0;
  /* v241: 가끔 한 마리가 내 머리 위에 살포시 앉았다가(날개 접고 쉼) 움직이면 휙 날아감 */
  const hv=new THREE.Vector3();
  let headR=1, cyaw=0;
  function head(){ if(!headH){ try{ const b=new THREE.Box3().setFromObject(player); headH=Math.max(2.6,Math.min(5,b.max.y-player.position.y)); headR=Math.max(.5,Math.min(1.4,Math.min(b.max.x-b.min.x,b.max.z-b.min.z)*.5)); }catch(err){ headH=3.6; } }
    /* 이름표가 머리 위를 가리므로 머리 꼭대기에서 카메라 쪽·오른쪽으로 비켜 앉음(옆으로 누운 몸이 잘 보이게) */
    const cx=camera.position.x-player.position.x, cz=camera.position.z-player.position.z, cl=Math.hypot(cx,cz)||1; cyaw=Math.atan2(cx,cz);
    const fx=cx/cl, fz=cz/cl, rx=fz, rz=-fx;
    hv.set(player.position.x+fx*headR*.42+rx*headR*.5,player.position.y+headH*.9,player.position.z+fz*headR*.42+rz*headR*.5); return hv; }
  function pick(f,L){ const a=Math.random()*6.283, r=L[3]*(.15+Math.random()*.85); f.tx=L[0]+Math.cos(a)*r; f.tz=L[2]+Math.sin(a)*r; f.ty=L[1]+.7+Math.random()*1.3; f.hold=.5+Math.random()*1.8; f.dip=Math.random()<.3?1:0; }
  function ring(x,y,z){ const r=R[ri]; ri=(ri+1)%RN; r.age=0; r.x=x; r.y=y+.03; r.z=z; }
  function tick(dt){ tt+=dt; scanT+=dt;
    const dg=(typeof DG!=="undefined"&&DG.on), day=WATER.uniforms.day?WATER.uniforms.day.value:1;
    if(scanT>3){ scanT=0; let L=[]; try{ L=(typeof SHORE!=="undefined"&&!dg)?SHORE.lakes().slice():[]; }catch(err){}
      L=L.map(p=>[p[0],p[1],p[2],p[3],(p[0]-P.x)*(p[0]-P.x)+(p[2]-P.z)*(p[2]-P.z)]).filter(p=>p[4]<70*70).sort((a,b)=>a[4]-b[4]).slice(0,LK);
      const ch=L.length!==lakes.length||L.some((p,k)=>Math.abs(p[0]-lakes[k][0])>.5||Math.abs(p[2]-lakes[k][2])>.5); lakes=L;
      if(ch) F.forEach((f,i)=>{ const k=Math.floor(i/PER); f.lk=k<lakes.length?k:-1; if(f.lk>=0){ const Lk=lakes[f.lk]; pick(f,Lk); f.x=f.tx; f.y=f.ty; f.z=f.tz; } }); }
    const want=(!dg&&lakes.length&&day>.35)?1:0; fade+=(want-fade)*Math.min(1,dt*1.5);
    const on=fade>.02; body.visible=wing.visible=on; if(!on){ rings.visible=false; return; }
    wm.opacity=.85*fade;
    /* 앉을 친구 고르기: 가까운 호숫가(물가에서 16m 안)·가만히 있을 때·밤·싸움 중 아님 */
    perchT-=dt; const busy=P.moving||P.atkAnim>0||P.dead||P.ride||Math.abs(P.y)>.3||P.combat>0;
    if(perchT<=0){ perchT=14+Math.random()*12; const L0=lakes[0]; if(L0&&!busy&&Math.hypot(L0[0]-P.x,L0[2]-P.z)-L0[3]<16&&!F.some(f=>f.perch)){ const c=F.filter(f=>f.lk===0); if(c.length){ const f=c[Math.floor(Math.random()*c.length)]; f.perch=1; f.sit=2.5+Math.random()*2.5; f.pyaw=Math.random()<.5?1.35:-1.35; } } }
    for(let i=0;i<N;i++){ const f=F[i]; if(f.lk<0){ m4.makeScale(0,0,0); body.setMatrixAt(i,m4); wing.setMatrixAt(i,m4); continue; } const L=lakes[f.lk];
      if(f.perch){ const h=head(); if(busy&&f.perch<3){ f.perch=3; pick(f,L); f.ty=Math.max(f.ty,h.y+1.2); } }
      if(f.perch===1){ const h=head(); f.tx=h.x; f.ty=h.y; f.tz=h.z; f.hold=9; if(Math.hypot(f.x-h.x,f.y-h.y,f.z-h.z)<.12){ f.perch=2; } }
      if(f.perch===2){ const h=head(); f.x=f.tx=h.x; f.y=f.ty=h.y; f.z=f.tz=h.z; f.sit-=dt; { let dy=cyaw+f.pyaw-f.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); f.yaw+=dy*Math.min(1,dt*4); }
        if(f.sit<=0){ f.perch=3; pick(f,L); f.ty=Math.max(f.ty,h.y+1); }
        const br=Math.sin(tt*1.6+f.ph); e.set(-.04,f.yaw,0); q.setFromEuler(e); v.set(f.x,f.y+br*.008,f.z); s2.set(fade,fade,fade); m4.compose(v,q,s2); body.setMatrixAt(i,m4);
        const fl=.92+.08*br; /* 날개 접고 숨 쉬듯 천천히 */ s2.set(fade*fl,fade,fade*.9); e.set(.12,f.yaw,0); q.setFromEuler(e); m4.compose(v,q,s2); wing.setMatrixAt(i,m4); continue; }
      if(f.perch===3&&Math.hypot(f.tx-f.x,f.ty-f.y,f.tz-f.z)<.5) f.perch=0;
      const dx=f.tx-f.x, dy=f.ty-f.y, dz=f.tz-f.z, d=Math.hypot(dx,dy,dz);
      if(d>.08){ const sp=Math.min(d,dt*(5+d*1.6)); f.x+=dx/d*sp; f.y+=dy/d*sp; f.z+=dz/d*sp; const ty=Math.atan2(dx,dz); let dyaw=ty-f.yaw; dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw)); f.yaw+=dyaw*Math.min(1,dt*14); }
      else { f.hold-=dt; if(f.dip===1&&f.hold<.6){ f.dip=2; f.ty=L[1]+.12; } else if(f.dip===2&&Math.abs(f.y-f.ty)<.1){ ring(f.x,L[1],f.z); f.dip=0; f.ty=L[1]+.8+Math.random(); } if(f.hold<=0) pick(f,L); }
      const bob=Math.sin(tt*5+f.ph)*.05;
      e.set(d>.08?-.15:Math.sin(tt*2+f.ph)*.06,f.yaw,0); q.setFromEuler(e); v.set(f.x,f.y+bob,f.z); s2.set(fade,fade,fade);
      m4.compose(v,q,s2); body.setMatrixAt(i,m4);
      const fl=.6+.4*Math.abs(Math.sin(tt*55+f.ph*7)); s2.set(fade*fl,fade,fade); /* 파르르: 날개 폭이 빠르게 줄었다 늘었다 */
      e.set(0,f.yaw,Math.sin(tt*60+f.ph)*.25); q.setFromEuler(e); m4.compose(v,q,s2); wing.setMatrixAt(i,m4); }
    body.instanceMatrix.needsUpdate=true; wing.instanceMatrix.needsUpdate=true;
    let any=false; for(let i=0;i<RN;i++){ const r=R[i]; r.age+=dt; const k=r.age/1.3; if(k>=1){ m4.makeScale(0,0,0); rings.setMatrixAt(i,m4); continue; } any=true;
      const sc=.4+k*2.4; v.set(r.x,r.y,r.z); q.identity(); s2.set(sc,1,sc); m4.compose(v,q,s2); rings.setMatrixAt(i,m4); const a=(1-k)*(1-k)*.9; rings.instanceColor.setXYZ(i,a,a,a); }
    rings.visible=any; if(any){ rings.instanceMatrix.needsUpdate=true; rings.instanceColor.needsUpdate=true; } }
  XTICK.push(dt=>{ try{ tick(dt); }catch(err){ console.warn(err); } });
  return {get lakes(){ return lakes; }, F, body};
})();
</script>
