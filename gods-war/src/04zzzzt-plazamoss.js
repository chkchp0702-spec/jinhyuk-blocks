<script>
/* ================= v222: 수도 광장 돌바닥 틈새에 이끼·작은 풀 =================
   광장 바닥 그림(03-core.js plazaTex)의 돌 틈에 세계 색 이끼 점을 그려 넣고(그리기 0),
   바깥 돌 줄 틈새에는 짧은 풀포기를 군데군데 세움(풀 묶음 1, 수도 가까이 있을 때만 그림).
   아스가르드는 서리 낀 청록 풀, 인도는 올리브, 에덴·올림푸스는 초록. 모습만 — 길·충돌 그대로. */
const PLAZAMOSS=(()=>{
  let im=null, built=false;
  function seeded(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  function tuftGeo(){ const P=[], B=7; // 가는 풀잎 7장이 둘레로 벌어진 한 포기
    for(let b=0;b<B;b++){ const a=b/B*Math.PI*2+(b%2)*.3, h=.2+((b*37)%10)/10*.16, w=.035, lean=.09+((b*13)%7)/70;
      const cx=Math.cos(a), cz=Math.sin(a), px=-cz*w, pz=cx*w;
      P.push(-px+cx*.02,0,-pz+cz*.02,  px+cx*.02,0,pz+cz*.02,  cx*lean,h,cz*lean); }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
    const C=[]; for(let k=0;k<P.length/9;k++){ C.push(.55,.55,.55, .55,.55,.55, 1.15,1.15,1.05); } g.setAttribute("color",new THREE.Float32BufferAttribute(C,3)); // 뿌리 어둡게·끝 밝게
    g.computeVertexNormals(); return g; }
  function build(){ built=true; try{
    const R=[]; let r0=5.6,row=0; while(r0<30){ const w=(row%3===2?1.1:1.7); r0=Math.min(30,r0+w); row++; if(r0>13&&r0<29.4) R.push(r0); }
    const COL=[[0x5f9a36,0x7cb84a],[0x7aa89a,0x9cc4b8],[0x86963a,0xa2b04c],[0x5a9a3e,0x7ab84e]];
    const items=[]; const rnd=seeded(20261204);
    for(let i=0;i<4;i++){ const cap=REGIONS[i*3]; if(!cap) continue; const n=HIGH()&&!ECO()?70:40;
      for(let k=0;k<n;k++){ const r=R[(rnd()*R.length)|0]+(rnd()-.5)*.12, a=rnd()*Math.PI*2;
        // 사방 큰 길(45°·135°…) 위는 피함
        let da=((a-Math.PI/4)%(Math.PI/2)+Math.PI/2)%(Math.PI/2); da=Math.min(da,Math.PI/2-da); if(da*r<1.8) continue;
        const m=1+((rnd()*3)|0); for(let q=0;q<m;q++){ const aa=a+(q-(m-1)/2)*.22/r*(1+rnd()*.5), rr=r+(rnd()-.5)*.1; const s=.75+rnd()*.7;
          items.push({x:cap.x+Math.cos(aa)*rr,z:cap.z+Math.sin(aa)*rr,ry:rnd()*6.28,s,c:COL[i][rnd()<.6?0:1],k:.85+rnd()*.3}); } } }
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    im=new THREE.InstancedMesh(tuftGeo(),mat,items.length); const d=new THREE.Object3D(), col=new THREE.Color();
    items.forEach((it,j)=>{ d.position.set(it.x,.06,it.z); d.rotation.set(0,it.ry,0); d.scale.set(it.s,it.s*(.8+((j*7)%5)/10),it.s); d.updateMatrix(); im.setMatrixAt(j,d.matrix); col.setHex(it.c).multiplyScalar(it.k); im.setColorAt(j,col); });
    if(im.instanceColor) im.instanceColor.needsUpdate=true;
    im.frustumCulled=false; im.userData.noLod=true; im.userData.noOutline=true; im.castShadow=false; im.receiveShadow=false; im.visible=false; scene.add(im);
  }catch(e){ im=null; } }
  let tAcc=0;
  function tick(dt){ tAcc+=dt; if(tAcc<.5) return; tAcc=0; if(typeof scene==="undefined"||typeof P==="undefined") return; if(!built) build(); if(!im) return;
    let near=false; for(let i=0;i<4;i++){ const c=REGIONS[i*3]; if(c&&Math.hypot(P.x-c.x,P.z-c.z)<70){ near=true; break; } } im.visible=near; }
  XTICK.push(tick);
  return {get mesh(){ return im; }};
})();
</script>
