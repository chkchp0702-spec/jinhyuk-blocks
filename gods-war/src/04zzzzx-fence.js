<script>
/* ================= v226 그래픽: 수도 가는 흙길 양옆 나무 울타리 + 길 끝 화살표 이정표 =================
   세계의 중심 → 네 수도로 뻗은 흙길(v210 디딤돌) 양옆에 낡은 나무 울타리(기둥 + 가로대 2줄)가 띄엄띄엄 이어지고
   (군데군데 끊기고 기울어진 오래된 시골길 느낌), 아스가르드 길은 기둥 머리에 눈이 소복.
   길 시작(중심 쪽)과 끝(수도 쪽)에는 수도 쪽을 가리키는 화살표 판 이정표(세계 색 띠).
   그리기: 상자 묶음 1개(기둥·가로대·판·눈 모두 한 묶음, 내 앞 가까운 것만 0.25초마다 골라 그림).
   모습만 — 길·충돌·이동·규칙 그대로. PointLight 없음. */
const FENCE=(()=>{
  const S={x:1e9,z:1e9,t:0,zoom:0}; let im=null, V=null;
  function seeded(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  const WOOD=[0x8a5a33,0x7a4e2c,0x94663d,0x6f4728];
  const RCOL=[0xd9a441,0x7fc8ff,0xff9a3c,0xffffff]; /* 세계 색 띠(에덴 금·아스가르드 하늘·인도 주황·올림푸스 흰) */
  function inField(x,z){ for(const rg of REGIONS){ if(rg.cap||rg.center) continue; if(Math.hypot(x-rg.x,z-rg.z)<(rg.r||40)-3) return true; } return false; }
  function build(){ const rnd=seeded(20261207); const items=[]; const R0=(REGIONS[12].r||62)+3;
    const box=(x,y,z,sx,sy,sz,ry,rx,rz,c,k)=>items.push({x,y,z,sx,sy,sz,ry,rx:rx||0,rz:rz||0,c,k:k||1});
    REGIONS.forEach(rg=>{ if(!rg.cap) return; const L=Math.hypot(rg.x,rg.z), ux=rg.x/L, uz=rg.z/L, px=-uz, pz=ux; const end=L-38;
      const ry=Math.atan2(-uz,ux), snow=rg.realm===1, dk=snow?.78:1;
      [-1,1].forEach(side=>{ let t=R0+5+rnd()*4;
        while(t<end-14){ const nseg=2+((rnd()*4)|0), SEG=2.3; let prev=null;
          for(let s=0;s<=nseg;s++){ const tt=t+s*SEG; if(tt>end-12) break; const off=side*(3.05+(rnd()-.5)*.25);
            const x=ux*tt+px*off, z=uz*tt+pz*off; if(inField(x,z)){ prev=null; continue; } const h=hAt(x,z);
            const tilt=(rnd()-.5)*.14, ph=.95+rnd()*.25, c=WOOD[(rnd()*WOOD.length)|0];
            box(x,h+ph*.5-.05,z,.17,ph,.17,ry+rnd()*.5,tilt,(rnd()-.5)*.12,c,dk*(.9+rnd()*.2));
            if(snow) box(x,h+ph-.02,z,.24,.09,.24,ry,0,0,0xf4f8ff,1);
            if(prev&&rnd()>.06){ const mx=(prev.x+x)/2, mz=(prev.z+z)/2, mh=(prev.h+h)/2, len=Math.hypot(x-prev.x,z-prev.z)+.12, sl=Math.atan2(h-prev.h,len);
              const sag=(rnd()-.5)*.08; const rc=WOOD[(rnd()*WOOD.length)|0];
              box(mx,mh+.4,mz,len,.1,.07,ry,0,sl,rc,dk*(.95+rnd()*.15));
              if(rnd()>.12) box(mx,mh+.74+sag,mz,len,.1,.07,ry,0,sl+sag*.3,rc,dk*(1+rnd()*.12));
              if(snow) box(mx,mh+.81+sag,mz,len*.9,.04,.1,ry,0,sl,0xf4f8ff,1); }
            prev={x,z,h}; }
          t+=nseg*SEG+5+rnd()*9; }
      });
      /* 이정표: 길 시작(중심 쪽)·끝(수도 쪽) — 오른쪽 길가에 키 큰 기둥 + 수도 쪽 화살표 판 */
      [R0+2.5,end-9].forEach(tt=>{ const off=4.4, x=ux*tt+px*off, z=uz*tt+pz*off; const h=hAt(x,z);
        box(x,h+1.15,z,.22,2.3,.22,ry,0,0,0x6f4728,dk);
        if(snow) box(x,h+2.33,z,.3,.1,.3,ry,0,0,0xf4f8ff,1);
        const bx=x+ux*.55, bz=z+uz*.55;
        box(bx,h+1.85,bz,1.25,.42,.09,ry,0,0,0xc79a62,1);                      /* 판 */
        box(x+ux*1.22,h+1.85,z+uz*1.22,.32,.32,.09,ry,0,Math.PI/4,0xc79a62,1);   /* 화살 끝(45° 돌린 네모) */
        box(bx,h+1.85,bz,1.1,.1,.1,ry,0,0,RCOL[rg.realm]||0xd9a441,1);         /* 세계 색 띠 */
        box(bx-ux*.05,h+1.5,bz-uz*.05,.95,.3,.08,ry,0,(rnd()-.5)*.1,0xb08452,.92); /* 아래 작은 판 */
      });
    });
    const g=new THREE.BoxGeometry(1,1,1);
    im=new THREE.InstancedMesh(g,mat({color:0xffffff,roughness:.92}),items.length); const d=new THREE.Object3D(), col=new THREE.Color();
    items.forEach((it,i)=>{ d.position.set(it.x,it.y,it.z); d.rotation.set(it.rx,it.ry,it.rz,"YXZ"); d.scale.set(it.sx,it.sy,it.sz); d.updateMatrix(); im.setMatrixAt(i,d.matrix); col.setHex(it.c).multiplyScalar(it.k); im.setColorAt(i,col); });
    const n=items.length, xz=new Float32Array(n*2); for(let i=0;i<n;i++){ xz[i*2]=items[i].x; xz[i*2+1]=items[i].z; }
    V={all:im.instanceMatrix.array.slice(0,n*16),allC:im.instanceColor.array.slice(0,n*3),xz,n,vis:70};
    im.count=0; im.visible=false; im.frustumCulled=false; im.castShadow=HIGH()&&!ECO(); im.receiveShadow=false; im.userData.cullR=-1; scene.add(im); }
  function cull(){ if(!im) return; const zm=(typeof ZOOM!=="undefined"?ZOOM:1), far=(ECO()?1:1.3)*Math.max(1,zm*.85), back=10+14*zm, R=V.vis*far, R2=R*R;
    let k=0; const A=im.instanceMatrix.array, C=im.instanceColor.array;
    for(let i=0;i<V.n;i++){ const dx=V.xz[i*2]-P.x, dz=V.xz[i*2+1]-P.z; if(dz>back||dx*dx+dz*dz>R2||Math.abs(dx)>14+(back-dz)*1.2) continue; A.set(V.all.subarray(i*16,i*16+16),k*16); C.set(V.allC.subarray(i*3,i*3+3),k*3); k++; }
    im.count=k; im.visible=k>0; im.instanceMatrix.needsUpdate=true; im.instanceColor.needsUpdate=true; S.x=P.x; S.z=P.z; S.zoom=zm; }
  let built=false;
  function tick(dt){ if(typeof P==="undefined") return; if(!built){ built=true; try{ build(); }catch(e){ console.warn(e); return; } cull(); }
    S.t-=dt; if(S.t>0) return; S.t=.25; const zm=(typeof ZOOM!=="undefined"?ZOOM:1); if(Math.hypot(P.x-S.x,P.z-S.z)>5||Math.abs(zm-S.zoom)>.15) cull(); }
  XTICK.push(tick);
  return {cull,get mesh(){ return im; },count(){ return im?[im.count,V.n]:null; }};
})();
</script>
