<script>
/* ================= v318 그래픽: 들판 쉼터 모닥불 =================
   네 세계 들판(생명의 들판·요툰하임 길목·연꽃 호수·올리브 언덕) 가운데 근처 빈자리에 모닥불 쉼터 하나씩.
   돌 둘레 + 엇갈린 장작 + 앉는 통나무 2개, 너울너울 춤추는 불꽃(카메라를 보는 판 2장 셰이더),
   위로 솟는 불티와 회색 연기(Points 1개), 바닥 주황 빛 원(밤일수록 밝게) — PointLight 없음.
   가까우면(9m) 가끔 타닥 소리. 그리기: 내가 60m 안일 때만 +4(돌·장작 묶음 1, 불꽃 1, 빛 원 1, 불티 1). 모습만. */
const CAMPFIRE=(()=>{ if(typeof THREE==="undefined"||typeof REGIONS==="undefined") return {};
  const list=[];
  function merge(items){ const pos=[], nor=[], col=[]; const c=new THREE.Color();
    items.forEach(([g,hex])=>{ g=g.index?g.toNonIndexed():g; g.computeVertexNormals(); c.setHex(hex); const p=g.attributes.position, n=g.attributes.normal;
      for(let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c.r,c.g,c.b); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); return g; }
  function base(realm){ const items=[]; const stoneC=realm===1?0x8d93a3:realm===2?0x9a7d5c:0x7d7a72, logC=0x6b4426, logD=0x3e2614, ash=0x2c2420;
    items.push([(()=>{ const g=new THREE.CylinderGeometry(.95,1.05,.06,16); g.translate(0,.03,0); return g; })(),ash]);
    for(let k=0;k<11;k++){ const a=k/11*Math.PI*2; const g=new THREE.DodecahedronGeometry(.27+((k*37)%5)*.03,0); g.scale(1.1,.75,1); g.rotateY(k*1.7); g.translate(Math.cos(a)*1.12,.17,Math.sin(a)*1.12); items.push([g,k%3?stoneC:0x5e5b55]); }
    for(let k=0;k<5;k++){ const a=k/5*Math.PI*2+.3; const g=new THREE.CylinderGeometry(.11,.13,1.35,7); g.rotateZ(1.05); g.rotateY(a); g.translate(Math.cos(a)*.32,.38,Math.sin(a)*.32); items.push([g,k%2?logC:logD]); }
    /* 앉는 통나무 두 개(불 양옆) */
    [[2.7,.35],[-2.5,-.5]].forEach(([x,r])=>{ const g=new THREE.CylinderGeometry(.32,.34,2.3,10); g.rotateZ(Math.PI/2); g.rotateY(r); g.translate(x,.3,x>0?.4:-.3); items.push([g,0x7a5232]);
      [-1,1].forEach(s=>{ const e=new THREE.CircleGeometry(.31,10); e.rotateY(Math.PI/2*s); e.translate(1.16*s,0,0); e.rotateY(r); e.translate(x,.3,x>0?.4:-.3); items.push([e,0xc9a26a]); }); });
    return merge(items); }
  const N=typeof ECO==="function"&&ECO()?36:(typeof HIGH==="function"&&HIGH()?80:56);
  const flameMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{uTime:TIME},
    vertexShader:"varying vec2 vUv; void main(){ vUv=uv; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); vec3 p=position; c.xy+=p.xy; gl_Position=projectionMatrix*c; }",
    fragmentShader:"uniform float uTime; varying vec2 vUv;"+
      " float flame(vec2 uv,float t,float sd){ float y=uv.y; float w=pow(1.-y,.8)*(.62+.6*y)*.72;"+
      "  float sway=sin(y*5.+t*7.+sd)*.07*y+sin(y*11.-t*13.+sd*2.)*.035*y; float x=uv.x-.5-sway;"+
      "  float tongue=.11*sin(t*9.+sd+y*6.)*y; w+=tongue*smoothstep(.3,1.,y);"+
      "  return smoothstep(w,w*.35,abs(x))*smoothstep(1.,.62+.08*sin(t*6.+sd),y)*smoothstep(0.,.08,y); }"+
      " void main(){ float t=uTime; float o=flame(vUv,t,0.); float m=flame(vec2((vUv.x-.5)*1.45+.5,vUv.y*1.35),t*1.2,1.7); float i=flame(vec2((vUv.x-.5)*2.3+.5,vUv.y*1.8),t*1.4,3.1);"+
      "  if(o<.02) discard; vec3 col=mix(vec3(.85,.12,.03),vec3(1.,.52,.08),m); col=mix(col,vec3(1.,.93,.55),i);"+
      "  gl_FragColor=vec4(col*1.15,o*.96); }"});
  const glowMatC=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:TIME,uN:{value:0}},
    vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:"uniform float uTime; uniform float uN; varying vec2 vUv; void main(){ float r=length(vUv-.5)*2.; float fl=.85+.15*sin(uTime*11.)*sin(uTime*7.3+1.);"+
      " float a=(1.-smoothstep(.0,1.,r)); a*=a; a*=(.22+uN*.6)*fl; gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.75,.3),1.-r),a); }"});
  const sparkMatC=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{uTime:TIME,uPx:{value:Math.min(2,window.devicePixelRatio||1)},uN:{value:0}},
    vertexShader:"uniform float uTime; uniform float uPx; attribute vec3 aSeed; varying float vA; varying float vK; varying float vT;"+
      " void main(){ float s=aSeed.x, s2=aSeed.y; vK=aSeed.z; vec3 p; float sz;"+
      " if(vK<.5){ float t=fract(uTime*.6+s); float a=s*80.; p=vec3(cos(a)*.25*(1.-t)+sin(t*9.+s*20.)*.25*t, .35+t*3.6, sin(a)*.25*(1.-t)+cos(t*7.+s*30.)*.25*t);"+
      "   vA=smoothstep(0.,.05,t)*(1.-t); sz=.9+s2; vT=t; }"+
      " else { float t=fract(uTime*.17+s); float a=s*50.; p=vec3(cos(a)*.2+t*t*1.4+sin(t*4.+s*9.)*.4, 1.6+t*5.5, sin(a)*.2-t*.5);"+
      "   vA=smoothstep(0.,.15,t)*(1.-t)*.5; sz=3.+t*7.; vT=t; }"+
      " vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=uPx*sz*42./max(1.,-mv.z); gl_Position=projectionMatrix*mv; }",
    fragmentShader:"uniform float uN; varying float vA; varying float vK; varying float vT; void main(){ vec2 c=gl_PointCoord*2.-1.; float r=dot(c,c); if(r>1.) discard;"+
      " vec3 col; float a; if(vK<.5){ col=mix(vec3(1.,.95,.5),vec3(1.,.35,.05),vT); a=vA*(1.-r*.6); } else { col=mix(vec3(.42,.4,.4),vec3(.62,.6,.6),vT); a=vA*(1.-r)*(1.-uN*.4); }"+
      " gl_FragColor=vec4(col,a); }"});
  function spotFor(rg){ let best=null, bs=-1; const pts=[]; (typeof PLACED!=="undefined"?PLACED:[]).forEach(p=>pts.push([p.x,p.z])); (typeof TREEPOS!=="undefined"?TREEPOS:[]).forEach(p=>pts.push([p[0],p[1]]));
    for(let k=0;k<12;k++){ const a=k/12*Math.PI*2+.4, r=13.5; const x=rg.x+Math.cos(a)*r, z=rg.z+Math.sin(a)*r; let md=1e9; for(const q of pts) md=Math.min(md,Math.hypot(q[0]-x,q[1]-z));
      const slope=Math.abs(hAt(x+1.5,z)-hAt(x-1.5,z))+Math.abs(hAt(x,z+1.5)-hAt(x,z-1.5)); let wet=0; try{ (typeof SHORE!=="undefined"&&SHORE.lakes?SHORE.lakes():[]).forEach(L=>{ if(Math.hypot(L[0]-x,L[2]-z)<L[3]+4) wet=1; }); }catch(e){} const s=Math.min(md,14)-slope*4-wet*30+(Math.sin(a)>0?1.5:0); if(s>bs){ bs=s; best=[x,z]; } }
    return best; }
  function build(i){ const rg=REGIONS[i*3+1]; if(!rg) return null; const sp=spotFor(rg); if(!sp) return null; const [x,z]=sp; const y=hAt(x,z)-.03;
      const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=(i*1.3)%6.28; g.scale.setScalar(1.35);
      const b=new THREE.Mesh(base(i),new THREE.MeshLambertMaterial({vertexColors:true})); g.add(b); if(typeof shadowify==="function") shadowify(b);
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(7,7),glowMatC()); glow.rotation.x=-Math.PI/2; glow.position.y=.09; glow.userData.noOutline=true; glow.renderOrder=2; g.add(glow);
      const fl=new THREE.Group(); fl.position.y=.25;
      const f1=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.9),flameMat); f1.geometry.translate(0,1.4,0); f1.userData.noOutline=true; f1.renderOrder=4; f1.frustumCulled=false; fl.add(f1); g.add(fl);
      const geo=new THREE.BufferGeometry(); const seed=new Float32Array(N*3); for(let k=0;k<N;k++){ seed[k*3]=Math.random(); seed[k*3+1]=Math.random(); seed[k*3+2]=k<N*.62?0:1; }
      geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(N*3),3)); geo.setAttribute("aSeed",new THREE.BufferAttribute(seed,3)); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,3,0),6);
      const sp2=new THREE.Points(geo,sparkMatC()); sp2.userData.noOutline=true; sp2.userData.noLod=true; sp2.renderOrder=5; g.add(sp2);
      g.visible=false; scene.add(g);
      try{ if(typeof PLACED!=="undefined") PLACED.push({kind:"campfire",realm:i,x,z,rot:0,obj:null}); }catch(e){}
      return {g,glow,sp:sp2,f1,x,z,cr:0}; }
  const slots=REALMS.map((R,i)=>({i,rg:REGIONS[i*3+1],c:null,wait:1.2}));
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  let t=0;
  XTICK.push(dt=>{ if(typeof P==="undefined") return; t-=dt; const ind=indoor(); const night=typeof DAY!=="undefined"&&DAY.d!=null?Math.max(0,Math.min(1,(1-DAY.d)/.68)):0;
    for(const sl of slots){ if(sl.c||!sl.rg||ind) continue; if(Math.hypot(P.x-sl.rg.x,P.z-sl.rg.z)<75){ sl.wait-=dt; if(sl.wait<=0){ try{ sl.c=build(sl.i); }catch(e){ console.warn(e); } if(sl.c) list[sl.i]=sl.c; else sl.rg=null; } } }
    for(const c of list){ if(!c) continue; const d=Math.hypot(P.x-c.x,P.z-c.z); const near=!ind&&d<60; c.g.visible=near; if(!near) continue;
      c.glow.material.uniforms.uN.value=night; c.sp.material.uniforms.uN.value=night;
      if(d<9){ c.cr-=dt; if(c.cr<=0){ c.cr=.25+Math.random()*1.4; try{ tone(1400+Math.random()*1600,.018,"square",0,.008); if(Math.random()<.4) tone(900+Math.random()*700,.02,"square",.05,.006); }catch(e){} } } } });
  return {list};
})();
</script>
