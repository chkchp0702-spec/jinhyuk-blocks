<script>
/* ================= v202: 미궁 횃불 불꽃 일렁임 + 바닥 빛 웅덩이 (가짜 빛 — PointLight 없음) =================
   미궁 벽 기둥 횃불(DG.torches)마다
   ① 물방울 모양 불꽃이 위로 날름거리며 춤추고(겉은 세계 색, 속은 하얀 노랑), 작은 불티가 톡톡 튀어 오르고,
   ② 횃불 아래 바닥에 따뜻한 빛 원이 번지며 불꽃처럼 일렁임(어두운 테마일수록 또렷).
   그리기: 바닥 판 묶음 Mesh 1개 + 불꽃 Points 1개 = +2 (미궁 안에서만). 모습만 — 미궁 규칙·저장 그대로. */
const TORCHFX=(()=>{ let src=null, pool=null, fl=null; const U={uTime:TIME};
  function clear(){ [pool,fl].forEach(o=>{ if(o){ scene.remove(o); o.geometry.dispose(); o.material.dispose(); } }); pool=fl=null; src=null; }
  function build(list){ clear(); src=list; const n=list.length; if(!n) return; const wp=new THREE.Vector3(), warm=new THREE.Color(1,.58,.22), C=new THREE.Color();
    // 바닥 빛 웅덩이: 횃불마다 사각 판 하나(묶음)
    const pos=new Float32Array(n*12), uv=new Float32Array(n*8), col=new Float32Array(n*12), sd=new Float32Array(n*4), idx=[];
    // 불꽃: 횃불마다 불꽃 1 + 불티 4
    const SP=5, fp=new Float32Array(n*SP*3), fc=new Float32Array(n*SP*3), fs=new Float32Array(n*SP*4);
    list.forEach((t,i)=>{ t.getWorldPosition(wp); C.copy(t.material.color||warm).lerp(warm,.7);
      const toC=(typeof DGX!=="undefined"&&wp.x>DGX)?-1:1, x=wp.x+toC*1.6, z=wp.z, R=4.6;
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach((q,k)=>{ const o=i*4+k; pos.set([x+q[0]*R,.045,z+q[1]*R],o*3); uv.set(q,o*2); col.set([C.r,C.g,C.b],o*3); sd[o]=i*1.7; });
      const b=i*4; idx.push(b,b+2,b+1,b,b+3,b+2);
      for(let k=0;k<SP;k++){ const o=i*SP+k; fp.set([wp.x+toC*.05,wp.y+.38,wp.z],o*3); fc.set([C.r,C.g,C.b],o*3); fs.set([i*1.7,k,Math.random(),Math.random()],o*4); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("q",new THREE.BufferAttribute(uv,2)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.setAttribute("sd",new THREE.BufferAttribute(sd,1)); g.setIndex(idx);
    pool=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:"attribute vec2 q; attribute vec3 color; attribute float sd; uniform float uTime; varying vec2 vQ; varying vec3 vC; varying float vF; void main(){ vQ=q; vC=color; vF=1.+sin(uTime*11.1+sd)*.12+sin(uTime*27.+sd*.6)*.07; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:"varying vec2 vQ; varying vec3 vC; varying float vF; void main(){ float r=length(vQ)/clamp(vF,.8,1.2); float a=pow(clamp(1.-r,0.,1.),2.2); a+=smoothstep(.35,0.,r)*.25; gl_FragColor=vec4(vC*vec3(1.,.62,.3)*a*1.25*vF,1.); }"}));
    pool.frustumCulled=false; pool.renderOrder=1; pool.userData.noLod=true; scene.add(pool);
    const fg=new THREE.BufferGeometry(); fg.setAttribute("position",new THREE.BufferAttribute(fp,3)); fg.setAttribute("color",new THREE.BufferAttribute(fc,3)); fg.setAttribute("s",new THREE.BufferAttribute(fs,4));
    fl=new THREE.Points(fg,new THREE.ShaderMaterial({uniforms:Object.assign({uH:{value:800}},U),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:[
        "attribute vec3 color; attribute vec4 s; uniform float uTime; uniform float uH; varying vec3 vC; varying float vK; varying float vA; varying float vW;",
        "void main(){ vC=color; vec3 p=position; float sz; vK=s.y;",
        " if(s.y<.5){ float f=sin(uTime*13.+s.x)*.5+sin(uTime*31.+s.x*2.)*.3; vW=f; p.y+=.32; sz=1.25+f*.12; vA=1.; }",           // 큰 불꽃
        " else { float ph=fract(uTime*(.55+s.z*.4)+s.w); p.x+=sin(ph*9.+s.w*20.)*.18; p.z+=cos(ph*7.+s.z*20.)*.18; p.y+=.2+ph*1.9; sz=.16*(1.-ph)+.04; vA=(1.-ph)*smoothstep(0.,.12,ph); vW=0.; }", // 불티
        " vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=sz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }"].join("\n"),
      fragmentShader:[
        "varying vec3 vC; varying float vK; varying float vA; varying float vW;",
        "void main(){ vec2 q=gl_PointCoord-.5; q.y=-q.y;",
        " if(vK>.5){ float d=length(q); float a=smoothstep(.5,.0,d); gl_FragColor=vec4(mix(vC,vec3(1.,.95,.7),a)*a*vA*1.4,1.); return; }",
        " q.x+=vW*.07*(q.y+.5); float t=clamp((q.y+.44)/.9,0.,1.); float w=.25*sin(3.1416*pow(t,.6))*(1.-t*.25); float y=q.y;", // 물방울(아래 둥글고 위로 뾰족)
        " float e=w-abs(q.x); float body=smoothstep(0.,.07,e)*step(-.44,q.y); float core=smoothstep(.05,.15,e)*smoothstep(.6,.05,t);",
        " vec3 c=mix(vC*vec3(1.05,.6,.22),vec3(1.,.9,.55),core*.85)*(.75+.25*t); float glow=smoothstep(.5,0.,length(q*vec2(1.,.8)))*.35;",
        " gl_FragColor=vec4(c*(body*.95+glow),1.); }"].join("\n")}));
    fl.frustumCulled=false; fl.renderOrder=7; fl.userData.noLod=true; scene.add(fl); }
  XTICK.push(()=>{ const on=typeof DG!=="undefined"&&DG.on&&DG.torches&&DG.torches.length&&DG.grp;
    if(!on){ if(src) clear(); return; }
    if(src!==DG.torches||src._n!==DG.torches.length){ build(DG.torches); src._n=DG.torches.length; }
    try{ fl.material.uniforms.uH.value=renderer.domElement.height; }catch(e){} });
  return {clear};
})();
</script>
