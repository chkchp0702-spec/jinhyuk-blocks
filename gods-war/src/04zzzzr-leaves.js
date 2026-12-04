<script>
/* ================= v219: 들판 나무 아래 떨어진 잎·솔방울 =================
   들판 나무(TREEPOS) 둘레 땅에 세계 색 낙엽(에덴 금빛·인도 붉은 주황·올림푸스 올리브)이 흩어지고,
   군데군데 솔방울·도토리가 굴러 있음. 아스가르드는 눈 위에 솔방울·갈색 솔잎만.
   그리기: 낙엽 깔개 1(땅 따라 굽힌 한 덩어리) + 잎 묶음 1 + 솔방울 묶음 1(내 앞 가까운 것만 골라 그림, 0.25초마다). 모습만 — 충돌·능력 그대로. */
const LEAFLIT=(()=>{
  const LIST=[]; const ME={tex:null}; const S={x:1e9,z:1e9,t:0,zoom:0};
  function seeded(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  function pack(geo,material,items,vis){ if(!items.length) return null; const im=new THREE.InstancedMesh(geo,material,items.length); const d=new THREE.Object3D(); const col=new THREE.Color();
    items.forEach((it,i)=>{ d.position.set(it.x,it.y,it.z); d.rotation.set(it.rx||0,it.ry||0,it.rz||0,"YXZ"); d.scale.set(it.sx,it.sy,it.sz); d.updateMatrix(); im.setMatrixAt(i,d.matrix); col.setHex(it.c); if(it.k) col.multiplyScalar(it.k); im.setColorAt(i,col); });
    im.instanceColor.needsUpdate=true;
    const n=items.length, all=im.instanceMatrix.array.slice(0,n*16), xz=new Float32Array(n*2); for(let i=0;i<n;i++){ xz[i*2]=all[i*16+12]; xz[i*2+1]=all[i*16+14]; }
    const allC=im.instanceColor.array.slice(0,n*3);
    im.userData.rs={all,allC,xz,n,vis}; im.count=0; im.visible=false; im.frustumCulled=false; im.castShadow=false; im.receiveShadow=HIGH()&&!ECO(); im.userData.noOutline=true; im.userData.cullR=-1; scene.add(im); LIST.push(im); return im; }
  const LEAFC=[[0xe8c040,0xd8a830,0xa8b440,0xf0d878,0xc89a38],   // 에덴: 금빛·연두
               [0x7a5a3a,0x6a4a2c,0x8a6a44],                      // 아스가르드: 갈색 솔잎
               [0xd8562a,0xe8862a,0xb83a22,0xe8a83a,0xc8602a],   // 인도: 붉은 주황
               [0x8a9a3a,0xb08a3a,0x6f7f30,0xc0a050,0x9a7a34]];  // 올림푸스: 올리브·갈색
  function build(){ if(typeof TREEPOS==="undefined") return;
    const rnd=seeded(20261204); const leaves=[], cones=[], mats=[];
    const MATC=[0xffe8a0,0xa89070,0xffc8a0,0xe8e0b0];
    TREEPOS.forEach(t=>{ const tx=t[0], tz=t[1], isTree=t[2], ri=t[3]|0; if(!isTree) return; const pal=LEAFC[ri]||LEAFC[0]; const snow=ri===1;
      mats.push({x:tx,z:tz,ry:rnd()*6.28,sx:(snow?5.5:8.5)+rnd()*2.5,sy:1,sz:(snow?5.5:8.5)+rnd()*2.5,c:MATC[ri]||0xffffff,k:snow?.75:1});
      const nL=snow?7:20+((rnd()*8)|0);
      for(let j=0;j<nL;j++){ const a=rnd()*6.283, r=2.2+Math.pow(rnd(),.8)*4.6; const x=tx+Math.cos(a)*r, z=tz+Math.sin(a)*r; const s=(snow?.5:.62)+rnd()*.34;
        leaves.push({x,y:hAt(x,z)+.17+rnd()*.03,z,ry:rnd()*6.28,rx:(rnd()-.5)*.35,rz:(rnd()-.5)*.35,sx:s*(snow?.35:1),sy:1,sz:s*(snow?1.6:1),c:pal[(rnd()*pal.length)|0],k:.62+rnd()*.28}); }
      const nC=snow?3+((rnd()*3)|0):(rnd()<.6?1+((rnd()*2)|0):0);
      for(let j=0;j<nC;j++){ const a=rnd()*6.283, r=2+rnd()*4; const x=tx+Math.cos(a)*r, z=tz+Math.sin(a)*r; const s=1.3+rnd()*.6;
        cones.push({x,y:hAt(x,z)+.1+.09*s,z,ry:rnd()*6.28,rx:0,rz:Math.PI/2+(rnd()-.5)*.3,sx:s,sy:s,sz:s,c:snow?0x6a4a2a:(ri===0?0x8a6a30:0x7a5530),k:.85+rnd()*.3}); } });
    // 낙엽 깔개: 나무 밑동 둘레 땅에 잎이 소복이 그려진 둥근 판(가장자리로 갈수록 듬성듬성)
    if(!ME.tex){ const cv=document.createElement("canvas"); cv.width=cv.height=256; const x=cv.getContext("2d"); const r2=seeded(77);
      const g=x.createRadialGradient(128,128,10,128,128,128); g.addColorStop(0,"rgba(120,90,50,.38)"); g.addColorStop(.55,"rgba(120,90,50,.2)"); g.addColorStop(1,"rgba(120,90,50,0)"); x.fillStyle=g; x.fillRect(0,0,256,256);
      const HUE=["#f2c84a","#e8963a","#d8643a","#c8b048","#f0dc80","#b8783a","#e0b050"];
      for(let i=0;i<520;i++){ const a=r2()*6.283, rr=Math.pow(r2(),.85)*118; if(r2()>1.15-rr/118) continue; const px=128+Math.cos(a)*rr, py=128+Math.sin(a)*rr, L=5+r2()*7;
        x.save(); x.translate(px,py); x.rotate(r2()*6.283); x.globalAlpha=.75+r2()*.25; x.fillStyle=HUE[(r2()*HUE.length)|0];
        x.beginPath(); x.moveTo(0,-L); x.quadraticCurveTo(L*.55,0,0,L); x.quadraticCurveTo(-L*.55,0,0,-L); x.fill();
        x.globalAlpha=.35; x.strokeStyle="#5a3a1a"; x.lineWidth=.8; x.beginPath(); x.moveTo(0,-L*.9); x.lineTo(0,L*.9); x.stroke(); x.restore(); }
      ME.tex=new THREE.CanvasTexture(cv); }
    // 지형이 울퉁불퉁해 평평한 판은 땅에 묻힘 → 깔개마다 5×5 칸으로 땅 높이를 따라 굽혀 한 덩어리로 합침(그리기 1)
    const N=6, cp=[], cu=[], cc=[], ci=[]; const tc=new THREE.Color();
    mats.forEach(m=>{ const b=cp.length/3, ca=Math.cos(m.ry), sa=Math.sin(m.ry); tc.setHex(m.c).multiplyScalar(m.k);
      for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){ const u=i/N, v=j/N, lx=(u-.5)*m.sx, lz=(v-.5)*m.sz; const x=m.x+lx*ca-lz*sa, z=m.z+lx*sa+lz*ca;
        cp.push(x,hAt(x,z)+.15,z); cu.push(u,v); cc.push(tc.r,tc.g,tc.b); }
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=b+j*(N+1)+i, c=a+N+1; ci.push(a,c,a+1, a+1,c,c+1); } });
    if(cp.length){ const cg2=new THREE.BufferGeometry(); cg2.setAttribute("position",new THREE.Float32BufferAttribute(cp,3)); cg2.setAttribute("uv",new THREE.Float32BufferAttribute(cu,2)); cg2.setAttribute("color",new THREE.Float32BufferAttribute(cc,3)); cg2.setIndex(ci); cg2.computeVertexNormals();
      const mm=mat({color:0xffffff,roughness:1,map:ME.tex,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const pm=new THREE.Mesh(cg2,mm); pm.renderOrder=6; pm.frustumCulled=false; pm.userData.noOutline=true; pm.userData.cullR=-1; pm.userData.noLod=true; scene.add(pm); ME.carpet=pm; }
    // 잎: 끝이 뾰족한 잎 모양(가운데 잎맥 접힘) — 위를 보는 납작한 판
    const lp=[0,.02,-.5,  .2,0,-.15,  0,.035,0,  -.2,0,-.15,  .17,0,.2,  -.17,0,.2,  0,.01,.45];
    const li=[0,2,1, 0,3,2, 1,2,4, 2,3,5, 2,4,6, 2,6,5];
    const lg=new THREE.BufferGeometry(); lg.setAttribute("position",new THREE.Float32BufferAttribute(lp,3)); lg.setIndex(li); lg.computeVertexNormals();
    pack(lg,mat({color:0xffffff,roughness:.85,side:THREE.DoubleSide,transparent:true,opacity:1}),leaves,52);   // transparent: 림라이트가 납작한 잎을 하얗게 칠하지 않게
    // 솔방울: 비늘 진 짧은 원뿔 두 개
    const c1=new THREE.ConeGeometry(.11,.2,6,1).toNonIndexed(); c1.translate(0,.1,0); const c2=new THREE.ConeGeometry(.11,.12,6,1).toNonIndexed(); c2.rotateX(Math.PI); c2.translate(0,-.06,0);
    const cg=new THREE.BufferGeometry(); const ap=[...c1.attributes.position.array,...c2.attributes.position.array]; cg.setAttribute("position",new THREE.Float32BufferAttribute(ap,3)); cg.computeVertexNormals();
    pack(cg,mat({color:0xffffff,roughness:.9}),cones,40);
  }
  function cull(){ const zm=(typeof ZOOM!=="undefined"?ZOOM:1), zf=Math.max(1,zm*.85), far=(ECO()?.85:1.2)*zf, back=10+14*zm;
    for(const im of LIST){ const V=im.userData.rs, R=V.vis*far, R2=R*R; let k=0; const A=im.instanceMatrix.array, C=im.instanceColor.array;
      for(let i=0;i<V.n;i++){ const dx=V.xz[i*2]-P.x, dz=V.xz[i*2+1]-P.z; if(dz>back||dx*dx+dz*dz>R2||Math.abs(dx)>14+(back-dz)*1.2) continue; A.set(V.all.subarray(i*16,i*16+16),k*16); C.set(V.allC.subarray(i*3,i*3+3),k*3); k++; }
      im.count=k; im.visible=k>0; im.instanceMatrix.needsUpdate=true; im.instanceColor.needsUpdate=true; }
    S.x=P.x; S.z=P.z; S.zoom=zm; }
  let built=false;
  function tick(dt){ if(typeof P==="undefined") return; if(!built){ built=true; try{ build(); }catch(e){ console.warn(e); return; } cull(); }
    S.t-=dt; if(S.t>0) return; S.t=.25; const zm=(typeof ZOOM!=="undefined"?ZOOM:1); if(Math.hypot(P.x-S.x,P.z-S.z)>5||Math.abs(zm-S.zoom)>.15) cull(); }
  XTICK.push(tick);
  return {LIST,ME,cull,count(){ return LIST.map(im=>[im.count,im.userData.rs.n]); }};
})();
</script>
