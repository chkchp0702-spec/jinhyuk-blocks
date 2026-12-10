<script>
/* ================= v242: 밤·미궁에서 괴물 눈이 빨갛게 빛남 =================
   - 밤(하늘이 어두울 때)이나 미궁 안에서는 가까운 괴물(30m 안, 최대 12마리) 얼굴에 두 눈이 빨갛게(정예·보스 금빛, 거대 보스 보라) 반짝임.
   - 눈은 가끔 깜빡이고, 나를 쫓을 때(chase)는 더 밝고 크게 이글거림. 괴물이 등을 돌리면 눈이 스르르 사라짐.
   - 눈 위치: 3D 모델 괴물은 뼈 head 기준(머리 높이·앞쪽), 도형 괴물은 몸 높이의 78%. 깊이 검사 끔(머리 속에 묻히지 않게) + 등 돌리면 숨김.
   - 그리기: 점 묶음 Points 1개(눈 있을 때만). PointLight 없음. 모습만 — 괴물 규칙 그대로. (12/8 ❌ 시도에서 배운 것 반영) */
const MOBEYES=(()=>{ const MX=12, N=MX*2; let pts=null, U=null, fade=0;
  const pos=new Float32Array(N*3), col=new Float32Array(N*3), al=new Float32Array(N), sz=new Float32Array(N);
  const bv=new THREE.Vector3(), cam=new THREE.Vector3();
  function build(){ const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("ecol",new THREE.BufferAttribute(col,3));
    g.setAttribute("eal",new THREE.BufferAttribute(al,1)); g.setAttribute("esz",new THREE.BufferAttribute(sz,1));
    U={uH:{value:800},t:{value:0}};
    pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,fog:false,
      vertexShader:["uniform float uH; attribute vec3 ecol; attribute float eal, esz; varying vec3 vC; varying float vA;",
        "void main(){ vC=ecol; vA=eal; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;",
        " gl_PointSize=eal<.01?0.:clamp(esz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),7.,30.); }"].join("\n"),
      fragmentShader:["varying vec3 vC; varying float vA;",
        "void main(){ vec2 q=gl_PointCoord-.5; float d=length(q*vec2(1.,1.35));",                    // 살짝 가로로 긴 눈
        " float core=smoothstep(.2,.08,d), halo=smoothstep(.5,.12,d);",
        " vec3 c=mix(vC*.55,mix(vC,vec3(1.,.95,.8),.55),core);",                                       // 가운데 하얗게 뜨거운 점
        " float o=max(core,halo*.55)*vA; if(o<.02) discard; gl_FragColor=vec4(c,o); }"].join("\n")}));
    pts.renderOrder=8; pts.frustumCulled=false; pts.userData.noOutline=true; pts.userData.noLod=true; pts.userData.cullR=-1; pts.visible=false; scene.add(pts); }
  function info(m){ if(m._eye) return m._eye; const e={b:null,top:2.5,by:1.6};
    try{ m.mesh.updateMatrixWorld(true); m.mesh.traverse(o=>{ if(!e.b&&o.isBone&&o.name.toLowerCase()==="head") e.b=o; });
      const bb=new THREE.Box3().setFromObject(m.mesh); const y0=m.mesh.position.y; if(isFinite(bb.max.y)) e.top=Math.max(.8,bb.max.y-y0);
      if(e.b){ e.b.getWorldPosition(bv); e.by=Math.min(e.top*.9,Math.max(e.top*.3,bv.y-y0)); } else e.by=e.top*.6; }catch(err){}
    e.hd=Math.max(.3,e.top-e.by); m._eye=e; return e; }
  XTICK.push(dt=>{ dt=dt||.016; try{
    if(!pts) build();
    const dg=typeof DG!=="undefined"&&DG.on, dark=dg?1:(typeof DAY!=="undefined"&&DAY.d!=null?Math.max(0,Math.min(1,(.62-DAY.d)/.2)):0);
    fade+=(dark-fade)*Math.min(1,dt*1.5); if(fade<.02||!mobs.length){ pts.visible=false; return; }
    U.t.value+=dt; const tt=U.t.value; U.uH.value=renderer.domElement.height; camera.getWorldPosition(cam);
    const L=[]; for(const m of mobs){ if(m.hp<=0||!m.mesh||!m.mesh.visible) continue; const d=(m.x-P.x)*(m.x-P.x)+(m.z-P.z)*(m.z-P.z); if(d<900) L.push([d,m]); }
    L.sort((a,b)=>a[0]-b[0]); let k=0;
    for(let j=0;j<L.length&&j<MX;j++){ const m=L[j][1], e=info(m), mp=m.mesh.position, ry=m.mesh.rotation.y;
      const fx=Math.sin(ry), fz=Math.cos(ry), rx=fz, rz=-fx;
      const tcx=cam.x-mp.x, tcz=cam.z-mp.z, tl=Math.hypot(tcx,tcz)||1, face=(fx*tcx+fz*tcz)/tl;   // 1 = 카메라를 봄
      const fa=Math.max(0,Math.min(1,(face+.15)/.4)); if(fa<=0) continue;
      let hy=mp.y+e.by, hx=mp.x, hz=mp.z; if(e.b){ e.b.getWorldPosition(bv); hx=bv.x; hy=bv.y; hz=bv.z; }
      const ey=hy+e.hd*.42, fw=e.hd*.5, sd=e.hd*.2;
      const ch=m.state==="chase"?1:0, blink=(Math.sin(tt*.9+(m.id||j)*2.3)>.985)?.1:1;
      const C=m.titan?[.8,.4,1]:(m.boss||m.elite)?[1,.75,.15]:[1,.12,.06];
      const a=fade*fa*blink*(.8+.2*ch+.1*Math.sin(tt*(ch?9:3)+j)), s=e.hd*(.17+.05*ch);
      for(const sg of [-1,1]){ const i=k++; pos[i*3]=hx+fx*fw+rx*sd*sg; pos[i*3+1]=ey; pos[i*3+2]=hz+fz*fw+rz*sd*sg;
        col[i*3]=C[0]; col[i*3+1]=C[1]; col[i*3+2]=C[2]; al[i]=a; sz[i]=s; } }
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return; const g=pts.geometry;
    g.attributes.position.needsUpdate=true; g.attributes.ecol.needsUpdate=true; g.attributes.eal.needsUpdate=true; g.attributes.esz.needsUpdate=true; g.setDrawRange(0,k);
  }catch(err){ console.warn(err); } });
  return {get pts(){ return pts; }};
})();
</script>
