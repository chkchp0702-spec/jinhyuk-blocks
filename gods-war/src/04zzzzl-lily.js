<script>
/* ================= v208: 호수·연못 위 연잎·연꽃이 천천히 떠다님 =================
   SHORE 와 같은 둥근 물(호수·연못)마다 연잎 몇 장(한쪽이 갈라진 둥근 잎)이 둥둥 떠서 아주 느리게 맴돌고 흔들리며,
   몇 장 위에는 연꽃 봉오리(에덴 흰빛·올림푸스 연보라 — 인도 연못엔 원래 분홍 연꽃이 있어 잎만)가 핌. 아스가르드(얼음 세계) 물은 건너뜀.
   덤: 인도 사원 연못 물이 땅 면 아래 묻혀 반쯤 안 보이던 것 → 03-core.js deco temple 물 높이 .06→.2.
   잎 묶음 1개 + 꽃 묶음 1개 = 그리기 호출 2개(InstancedMesh), 떠다니는 움직임은 정점 셰이더(매 장 CPU 일 0). 모습만 — 낚시·물 규칙 그대로. */
const LILY=(()=>{ let pads=null, flw=null, sig="", t=99;
  const ROT=`vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]); float ph=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453)*6.2832;
    float ang=sin(time*.11+ph)*.9+time*.03*(fract(ph*3.7)-.5); float ca=cos(ang), sa=sin(ang);
    transformed.xz=mat2(ca,-sa,sa,ca)*transformed.xz; transformed.x+=sin(time*.17+ph)*.35; transformed.z+=cos(time*.13+ph*1.3)*.35;
    transformed.y+=sin(time*1.3+ph*2.)*.025+(transformed.x*sin(time*.9+ph)+transformed.z*cos(time*.8+ph))*.025;`;
  // v269: 꽃은 바람에 줄기째 살짝 갸웃갸웃(높이 비례로 기울기) — 잎은 그대로
  const SWAY=`transformed.x+=max(transformed.y,0.)*sin(time*1.7+ph*3.)*.32; transformed.z+=max(transformed.y,0.)*cos(time*1.3+ph*2.)*.22;`;
  function mat(color,emi,vc,sway){ const m=new THREE.MeshLambertMaterial({color,emissive:emi||0x000000,side:THREE.DoubleSide,vertexColors:!!vc,transparent:true,opacity:1}); m.userData.cs=1; m.userData.wetg=1;   // 투명 표시 → 림라이트(04zu)가 납작한 잎을 하얗게 칠하지 않게
    m.onBeforeCompile=sh=>{ sh.uniforms.time=TIME; sh.vertexShader="uniform float time;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n"+ROT+(sway?SWAY:"")); }; m.customProgramCacheKey=()=>sway?"lilyS":"lily0"; return m; }
  // 연잎: 한쪽이 V 로 갈라진 둥근 잎 + 가운데가 살짝 진한 정점 색
  function padGeo(){ const g=new THREE.CircleGeometry(1,16,.42,Math.PI*2-.42); g.rotateX(-Math.PI/2); const c=[], p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const r=Math.hypot(p.getX(i),p.getZ(i)); const k=r<.01?.6:r>.9?1.25:1; c.push(.2*k,.5*k,.16*k); p.setY(i,r<.01?.03:0); }
    g.setAttribute("color",new THREE.Float32BufferAttribute(c,3)); g.computeVertexNormals(); return g; }
  // 연꽃: 꽃잎 두 겹(뾰족한 컵 모양) + 노란 속
  function flowerGeo(){ const parts=[]; const a=new THREE.ConeGeometry(.3,.34,7,1,true); a.rotateX(Math.PI); a.translate(0,.2,0);
    const b=new THREE.ConeGeometry(.2,.3,6,1,true); b.rotateX(Math.PI); b.rotateY(.45); b.translate(0,.24,0); const ctr=new THREE.SphereGeometry(.08,6,4); ctr.translate(0,.2,0);
    const col=(g,r,gg,bb,tip)=>{ const n=g.attributes.position.count, c=[]; for(let i=0;i<n;i++){ const y=g.attributes.position.getY(i); const q=clamp((y-.03)/.35,0,1), k=.75+.25*q; let rr=r*k, g2=gg*k, b2=bb*k;
      if(tip){ const w=clamp((q-.55)/.45,0,1); rr+= (1.25-rr)*w; g2+=(.42-g2)*w; b2+=(.72-b2)*w; }   // v269: 꽃잎 끝으로 갈수록 분홍 빛
      c.push(rr,g2,b2); } g.setAttribute("color",new THREE.Float32BufferAttribute(c,3)); return g.toNonIndexed? g.toNonIndexed():g; };
    parts.push(col(a,1,1,1,1),col(b,1,.92,.95,1),col(ctr,1.6,1.3,.2));
    const pos=[], nor=[], cc=[]; parts.forEach(g=>{ g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); cc.push(...g.attributes.color.array); });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(cc,3)); return g; }
  const FCOL=[0xfff4fa,null,0xffc4dc,0xd6b8ff];   // 에덴·(아스가르드 없음)·인도(v269: 분홍 연꽃도)·올림푸스
  function realmAt(x,z){ let best=-1, bd=1e9; try{ for(const rg of REGIONS){ if(rg.realm==null||rg.realm<0) continue; const d=Math.hypot(rg.x-x,rg.z-z); if(d<bd){ bd=d; best=rg.realm; } } }catch(e){} return best; }
  function build(L){ [pads,flw].forEach(m=>{ if(m){ scene.remove(m); m.geometry.dispose(); m.dispose&&m.dispose(); } }); pads=flw=null;
    const P1=[], F1=[]; const o=new THREE.Object3D();
    L.forEach(p=>{ const rlm=realmAt(p[0],p[2]); if(rlm===1||rlm<0) return; let sd=Math.abs(Math.sin(p[0]*12.9898+p[2]*78.233))*1e4; const R=()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
      const n=Math.round(clamp(p[3]*.9,4,9)), gx=R()*6.28;
      for(let i=0;i<n;i++){ // 한쪽 물가에 모여 떠 있게(무리), 일부는 흩어짐
        const cl=i<n*.7, a=cl?gx+(R()-.5)*1.4:R()*6.28, d=p[3]*(cl?.45+R()*.3:.2+R()*.5), x=p[0]+Math.cos(a)*d, z=p[2]+Math.sin(a)*d, s=.45+R()*.4;
        o.position.set(x,p[1]+.035+i*.002,z); o.rotation.set(0,R()*6.28,0); o.scale.setScalar(s); o.updateMatrix(); P1.push(o.matrix.clone());
        if(i<3&&R()<.75&&FCOL[rlm]!=null){ o.scale.setScalar(s*(.9+R()*.4)); o.updateMatrix(); F1.push([o.matrix.clone(),FCOL[rlm]]); } } });
    if(!P1.length) return;
    pads=new THREE.InstancedMesh(padGeo(),mat(0xffffff,0x0a1a06,true),P1.length); P1.forEach((m,i)=>pads.setMatrixAt(i,m));
    if(F1.length){ flw=new THREE.InstancedMesh(flowerGeo(),mat(0xffffff,0x3a1428,true,1),F1.length); const c=new THREE.Color(); F1.forEach((f,i)=>{ flw.setMatrixAt(i,f[0]); flw.setColorAt(i,c.set(f[1])); }); }
    [pads,flw].forEach(m=>{ if(!m) return; m.frustumCulled=false; m.userData.noOutline=true; m.userData.noLod=true; m.userData.cullR=-1; m.castShadow=false; m.receiveShadow=false; m.renderOrder=1; m.instanceMatrix.needsUpdate=true; scene.add(m); }); }
  XTICK.push(dt=>{ t+=dt; if(t<4) return; t=0;
    const L=(typeof DG!=="undefined"&&DG.on)?[]:(typeof SHORE!=="undefined"&&SHORE.lakes?SHORE.lakes():[]); const k=L.length+":"+L.map(p=>p[0].toFixed(0)+","+p[2].toFixed(0)).join(";");
    if(k!==sig){ sig=k; build(L); } });
  return {get pads(){ return pads; }, get flw(){ return flw; }, rebuild(){ t=99; sig=""; }};
})();
</script>
