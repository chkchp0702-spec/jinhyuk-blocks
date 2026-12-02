<script>
/* ================= v210: 수도 가는 흙길에 납작한 디딤돌이 깔리고, 길가·풀밭에 빨간 버섯이 옹기종기 =================
   세계의 중심 → 네 수도로 뻗은 흙길(03-core.js 지형 색 road) 위에 크고 작은 납작한 돌을 2~3줄로 깔아
   "길"이 한눈에 보이게 하고, 길 가장자리와 들판 군데군데에 흰 점 박힌 빨간 버섯 무리를 놓음.
   그리기: 돌 묶음 1 + 버섯 묶음 1(내 앞 가까운 것만 골라 그림, 0.25초마다). 모습만 — 길·충돌·능력 그대로. */
const ROADST=(()=>{
  const LIST=[]; const S={x:1e9,z:1e9,t:0,zoom:0};
  const R0=(REGIONS[12].r||62)+3;
  function seeded(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  function pack(geo,material,items,vis){ const im=new THREE.InstancedMesh(geo,material,items.length); const d=new THREE.Object3D(); const col=new THREE.Color();
    items.forEach((it,i)=>{ d.position.set(it.x,it.y,it.z); d.rotation.set(it.rx||0,it.ry||0,it.rz||0); d.scale.set(it.sx,it.sy,it.sz); d.updateMatrix(); im.setMatrixAt(i,d.matrix); if(it.c!=null){ col.setHex(it.c); if(it.k) col.multiplyScalar(it.k); im.setColorAt(i,col); } });
    if(im.instanceColor) im.instanceColor.needsUpdate=true;
    const n=items.length, all=im.instanceMatrix.array.slice(0,n*16), xz=new Float32Array(n*2); for(let i=0;i<n;i++){ xz[i*2]=all[i*16+12]; xz[i*2+1]=all[i*16+14]; }
    const allC=im.instanceColor?im.instanceColor.array.slice(0,n*3):null;
    im.userData.rs={all,allC,xz,n,vis}; im.count=0; im.visible=false; im.frustumCulled=false; im.castShadow=false; im.receiveShadow=HIGH()&&!ECO(); im.userData.noOutline=true; im.userData.cullR=-1; scene.add(im); LIST.push(im); return im; }
  function build(){
    const rnd2=seeded(20261202); const stones=[], shrooms=[];
    const SC=[0x7a7268,0x6b655d,0x857c6e,0x625e58,0x8e8676];
    REGIONS.forEach((rg,ri)=>{ if(!rg.cap) return; const L=Math.hypot(rg.x,rg.z), ux=rg.x/L, uz=rg.z/L, px=-uz, pz=ux; const end=L-36;
      for(let t=R0;t<end;t+=1.05+rnd2()*.35){
        const lanes=rnd2()<.35?3:2;
        for(let k=0;k<lanes;k++){ if(rnd2()<.12) continue;   // 군데군데 빠진 돌 → 오래된 길 느낌
          const off=(lanes===3?(k-1)*1.15:(k-.5)*1.3)+(rnd2()-.5)*.45, tt=t+(rnd2()-.5)*.4;
          const x=ux*tt+px*off, z=uz*tt+pz*off; const s=.42+rnd2()*.3;
          stones.push({x,y:hAt(x,z)+.03,z,ry:rnd2()*6.28,rx:(rnd2()-.5)*.08,rz:(rnd2()-.5)*.08,sx:s*(1+rnd2()*.35),sy:.6+rnd2()*.5,sz:s,c:SC[(rnd2()*SC.length)|0],k:(.92+rnd2()*.16)*(rg.realm===1?.68:1)}); }
        // 길 가장자리 버섯 무리(가끔)
        if(rnd2()<.07){ const side=rnd2()<.5?-1:1, off=side*(3.6+rnd2()*1.8); const cx=ux*t+px*off, cz=uz*t+pz*off; const m=2+((rnd2()*4)|0);
          for(let j=0;j<m;j++){ const a=rnd2()*6.28, r=rnd2()*.9; const x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; const s=.75+rnd2()*.7; shrooms.push({x,y:hAt(x,z),z,ry:rnd2()*6.28,rx:(rnd2()-.5)*.25,rz:(rnd2()-.5)*.25,sx:s,sy:s*(.85+rnd2()*.35),sz:s,c:rnd2()<.8?0xffffff:0xe0b080}); } }
      } });
    // 들판(일반 지역) 군데군데 버섯 무리
    REGIONS.forEach(rg=>{ if(rg.cap||rg.center) return; for(let g=0;g<14;g++){ const a0=rnd2()*6.28, r0=8+rnd2()*(rg.r-10); const cx=rg.x+Math.cos(a0)*r0, cz=rg.z+Math.sin(a0)*r0; const m=2+((rnd2()*4)|0);
      for(let j=0;j<m;j++){ const a=rnd2()*6.28, r=rnd2()*1.1; const x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; const s=.7+rnd2()*.65; shrooms.push({x,y:hAt(x,z),z,ry:rnd2()*6.28,rx:(rnd2()-.5)*.25,rz:(rnd2()-.5)*.25,sx:s,sy:s*(.85+rnd2()*.35),sz:s,c:rnd2()<.8?0xffffff:0xe0b080}); } } });
    // 돌: 납작한 6각 기둥(윗면 살짝 볼록)
    const sg=new THREE.CylinderGeometry(.92,1,.22,7,1); sg.translate(0,.11,0); { const p=sg.attributes.position; for(let i=0;i<p.count;i++){ if(p.getY(i)>.2){ p.setX(i,p.getX(i)*.9); p.setZ(i,p.getZ(i)*.9); } } sg.computeVertexNormals(); }
    pack(sg,mat({color:0xffffff,roughness:.95}),stones,70);
    // 버섯: 줄기(크림색) + 갓(빨강, 흰 점) — 정점 색 한 묶음
    const stem=new THREE.CylinderGeometry(.09,.12,.34,6,1).toNonIndexed(); stem.translate(0,.17,0);
    const cap=new THREE.SphereGeometry(.26,8,4,0,Math.PI*2,0,Math.PI*.5).toNonIndexed(); cap.scale(1,.75,1); cap.translate(0,.3,0);
    const pc=[], nc=[], cc=[]; const cream=new THREE.Color(0xf3e6cc), red=new THREE.Color(0xd8352a), dot=new THREE.Color(0xfff6ea);
    [[stem,0],[cap,1]].forEach(([g,isCap])=>{ const p=g.attributes.position, n=g.attributes.normal; for(let i=0;i<p.count;i++){ pc.push(p.getX(i),p.getY(i),p.getZ(i)); nc.push(n.getX(i),n.getY(i),n.getZ(i));
      let c=cream; if(isCap){ const tri=(i/3)|0; c=(tri%5===2&&p.getY(i)>.36)?dot:red; } cc.push(c.r,c.g,c.b); } });
    const mg=new THREE.BufferGeometry(); mg.setAttribute("position",new THREE.Float32BufferAttribute(pc,3)); mg.setAttribute("normal",new THREE.Float32BufferAttribute(nc,3)); mg.setAttribute("color",new THREE.Float32BufferAttribute(cc,3));
    pack(mg,mat({vertexColors:true,color:0xffffff,roughness:.7}),shrooms,55);
  }
  function cull(){ const zf=Math.max(1,(typeof ZOOM!=="undefined"?ZOOM:1)*.85), far=(ECO()?1:1.3)*zf, back=10+14*(typeof ZOOM!=="undefined"?ZOOM:1);
    for(const im of LIST){ const V=im.userData.rs, R=V.vis*far, R2=R*R; let k=0; const A=im.instanceMatrix.array, C=im.instanceColor?im.instanceColor.array:null;
      for(let i=0;i<V.n;i++){ const dx=V.xz[i*2]-P.x, dz=V.xz[i*2+1]-P.z; if(dz>back||dx*dx+dz*dz>R2||Math.abs(dx)>14+(back-dz)*1.2) continue; A.set(V.all.subarray(i*16,i*16+16),k*16); if(C) C.set(V.allC.subarray(i*3,i*3+3),k*3); k++; }
      im.count=k; im.visible=k>0; im.instanceMatrix.needsUpdate=true; if(C) im.instanceColor.needsUpdate=true; }
    S.x=P.x; S.z=P.z; S.zoom=(typeof ZOOM!=="undefined"?ZOOM:1); }
  let built=false;
  function tick(dt){ if(typeof P==="undefined") return; if(!built){ built=true; try{ build(); }catch(e){ console.warn(e); return; } cull(); }
    S.t-=dt; if(S.t>0) return; S.t=.25; const zm=(typeof ZOOM!=="undefined"?ZOOM:1); if(Math.hypot(P.x-S.x,P.z-S.z)>5||Math.abs(zm-S.zoom)>.15) cull(); }
  XTICK.push(tick);
  return {LIST,cull,count(){ return LIST.map(im=>[im.count,im.userData.rs.n]); }};
})();
</script>
