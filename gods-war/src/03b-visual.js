<script>
/* ================= 고급 그래픽: 외곽선 · 풀밭 · 밤낮 · 별 · 블룸 후처리 ================= */
/* ---- 만화풍 외곽선(뒤집힌 껍질) ---- */
const OUTLINE_MAT=new THREE.MeshBasicMaterial({color:0x1b1430,side:THREE.BackSide,toneMapped:false});
function outlined(g,thick){ if(ECO()) return g; const list=[]; g.traverse(m=>{ if(m.isMesh&&m.material&&!m.material.transparent&&m.material.type!=="MeshBasicMaterial"&&!m.userData.noOutline) list.push(m); });
  list.forEach(m=>{ const o=new THREE.Mesh(m.geometry,OUTLINE_MAT); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale).multiplyScalar(thick||1.07); o.castShadow=false; o.receiveShadow=false; o.userData.outline=true; m.parent.add(o); }); return g; }

/* ---- 맞으면 번쩍(히트 플래시): 그 캐릭터만 재질을 한 번 복사해 빛깔을 잠깐 바꿈 ---- */
const _HFC=new THREE.Color();
function hitTint(obj,k,col){ if(!obj) return; k=Math.max(0,Math.min(1,k||0)); const prev=obj._hfk||0; if(k===0&&prev===0) return;
  if(prev===0){ let n=0; obj.traverse(o=>{ if(o.isMesh) n++; }); if(!obj._hf||obj._hfn!==n){ const L=[]; obj.traverse(o=>{ if(!o.isMesh||o.userData.outline||!o.material||Array.isArray(o.material)||!o.material.emissive) return; if(!o._hfOwn){ o.material=o.material.clone(); o._hfOwn=1; } L.push({m:o.material,c:o.material.emissive.clone(),i:o.material.emissiveIntensity}); }); obj._hf=L; obj._hfn=n; } }
  obj._hfk=k; _HFC.set(col||0xffffff); for(const e of obj._hf){ e.m.emissive.copy(e.c).lerp(_HFC,k); e.m.emissiveIntensity=e.i+(1-e.i)*k*.9; } }

/* ---- 풀·꽃·눈덩이: 인스턴스 한 번에 그리기 ---- */
/* v144 풀숲을 걸으면 내 몸 쪽 풀이 옆으로 눕고, 지나간 자리는 천천히 일어남(풀 셰이더에 내 위치 2개만 넘김, 그리기 그대로) */
const GRASSP={a:{value:new THREE.Vector4(0,-999,0,0)},b:{value:new THREE.Vector4(0,-999,0,0)},g:{value:0},r:{value:0},w:{value:0}}; /* v276 r: 한낮 진한 색(땅 03p richGround 와 같은 값) · v273 g: 에덴 바람 물결 세기(높음만) */
/* v276 한낮에 허옇게 바래던 풀·꽃·돌무더기를 제 색으로 진하게(셰이더 한 줄, 낮에만) */
function richMat(m){ if(!m||m.userData.rich||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)) return m; m.userData.rich=1; const prev=m.onBeforeCompile, key=m.customProgramCacheKey, own=Object.prototype.hasOwnProperty.call(m,"customProgramCacheKey");
  m.onBeforeCompile=function(sh,r){ if(prev) prev.call(this,sh,r); sh.uniforms.uRichV=GRASSP.r; sh.fragmentShader="uniform float uRichV;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,pow(max(diffuseColor.rgb,vec3(0.)),vec3(1.6))*1.08,uRichV);"); };
  m.customProgramCacheKey=function(){ return (own?key.call(this):"")+"rv1"; }; return m; }
function grassPush(dt){ { const gt=(typeof HIGH==="function"&&HIGH())?1:0; GRASSP.g.value+=(gt-GRASSP.g.value)*Math.min(1,dt*2);  { const wt=(typeof WEATHER!=="undefined"&&(WEATHER.type==="rain"||WEATHER.type==="storm"))?1:0; GRASSP.w.value+=(wt-GRASSP.w.value)*Math.min(1,dt*.3); } } const a=GRASSP.a.value, b=GRASSP.b.value; if(typeof started==="undefined"||!started||!player){ a.w=0; b.w=0; return; }
  const air=(P.y||0)>1.6||P.ride; const gy=P.gy||0; const w=air?0:1; a.w+=(w-a.w)*Math.min(1,dt*10); a.set(P.x,gy,P.z,a.w);
  const k=Math.min(1,dt*2.2); b.x+=(P.x-b.x)*k; b.z+=(P.z-b.z)*k; b.y=gy; if(Math.hypot(P.x-b.x,P.z-b.z)>8){ b.x=P.x; b.z=P.z; } b.w=a.w*Math.min(1,Math.hypot(P.x-b.x,P.z-b.z)/.6); }
(function vegetation(){
  const dummy=new THREE.Object3D();
  function sway(material,gust){ material.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.vertexShader="uniform float uTime;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n#ifdef USE_INSTANCING\n float _ph=instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.27; transformed.x+=sin(uTime*1.8+_ph)*.22*max(position.y,0.); transformed.z+=cos(uTime*1.3+_ph)*.12*max(position.y,0.);\n#endif").replace("#include <project_vertex>","vec4 mvPosition=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n mvPosition=instanceMatrix*mvPosition;\n /* v144 풀 눕기: 내 몸(그리고 조금 전 지나온 자리) 쪽에서 바깥으로 눕힘 */ float _bh=max(mvPosition.y-instanceMatrix[3][1],0.);\n vec2 _d1=mvPosition.xz-uPlr.xz; float _l1=length(_d1); float _k1=uPlr.w*smoothstep(2.3,.25,_l1)*step(abs(instanceMatrix[3][1]-uPlr.y),2.5);\n vec2 _d2=mvPosition.xz-uPlr2.xz; float _l2=length(_d2); float _k2=uPlr2.w*smoothstep(1.9,.2,_l2)*step(abs(instanceMatrix[3][1]-uPlr2.y),2.5);\n mvPosition.xz+=(_d1/max(_l1,.05))*_k1*_bh*.85+(_d2/max(_l2,.05))*_k2*_bh*.6; mvPosition.y-=(_k1*.45+_k2*.3)*_bh;\n#endif\nmvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;"); sh.uniforms.uPlr=GRASSP.a; sh.uniforms.uPlr2=GRASSP.b; sh.vertexShader="uniform vec4 uPlr; uniform vec4 uPlr2;\n"+sh.vertexShader;
    if(gust){ /* v273 에덴 바람 물결: 넓은 밝은 띠가 들판을 비스듬히 쓸고 지나감 — 띠 안의 풀은 바람 쪽으로 더 눕고 끝이 햇빛에 환해짐(셰이더만, 그리기 그대로) */
      sh.uniforms.uGust=GRASSP.g; sh.uniforms.uGWet=GRASSP.w; sh.vertexShader="uniform float uGust; varying float vGust; varying float vRtw;\n"+sh.vertexShader.replace("mvPosition=modelViewMatrix*mvPosition; gl_Position","{ float _gh=max(mvPosition.y-instanceMatrix[3][1],0.); float _gs=dot(instanceMatrix[3].xz,vec2(.8,.6))*.045-uTime*.32; float _gb=pow(.5+.5*sin(_gs*6.2832),4.)*(.65+.35*sin(dot(instanceMatrix[3].xz,vec2(-.6,.8))*.03+uTime*.2)); _gb*=uGust; mvPosition.xz+=vec2(.8,.6)*_gb*_gh*.7; mvPosition.y-=_gb*_gh*.22; vGust=_gb*clamp(.35+_gh*1.4,0.,1.); "+(gust==3?"vRtw=smoothstep(.35,.95,_gh/max(.4,_gh+.25))*(.55+.45*pow(.5+.5*sin(uTime*2.6+fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5)*40.),6.)); ":"")+"}\nmvPosition=modelViewMatrix*mvPosition; gl_Position");
      sh.fragmentShader="varying float vGust; varying float vRtw; uniform float uGWet;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+(gust==3?" diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.52,.58,.68),min(1.,uGWet*vRtw*(.6+.8*vGust))); diffuseColor.rgb+=vec3(.25,.28,.32)*uGWet*smoothstep(.85,1.,vRtw); /* v293 올림푸스 비: 풀 끝 빗물 반짝(띠 안은 더) */\n":"")+" diffuseColor.rgb=mix(diffuseColor.rgb,"+(gust==2?"diffuseColor.rgb*vec3(1.12,.8,.3)+vec3(.12,.05,0.)":gust==3?"mix(diffuseColor.rgb,vec3(.8,.88,1.),.75)*1.12":"diffuseColor.rgb*1.5+vec3(.26,.27,.1)")+",vGust);"); } }; /* v274: 인도 황금 풀=금빛 물결 · 올림푸스 풀=은빛 물결 */ material.customProgramCacheKey=()=>gust?"sway2g"+gust:"sway2"; return material; }
  function field(geo,material,count,realmIdx,yBase,sMin,sMax,visR,clump){ const sx=(realmIdx===0||realmIdx===2)?1:-1, sz=(realmIdx>=2)?1:-1; richMat(material); const im=new THREE.InstancedMesh(geo,material,count); let n=0; let cx=0,cz=0,cl=0;
    for(let k=0;k<count*3&&n<count;k++){ let x=sx*rnd(4,WORLD_HALF-6), z=sz*rnd(4,WORLD_HALF-6);
      if(clump){ if(cl<=0){ cx=x; cz=z; cl=clump; } cl--; const a=rnd(0,6.283), r=Math.sqrt(Math.random())*3.2; x=cx+Math.cos(a)*r; z=cz+Math.sin(a)*r*.8; } /* v144 풀숲: 한 군데에 모여 난 키 큰 풀 덤불 */ if(Math.hypot(x,z)<REGIONS[12].r+4) continue; const cap=REGIONS[realmIdx*3]; if(Math.hypot(x-cap.x,z-cap.z)<33) continue; let bad=false; for(const rg of REGIONS){ if(!rg.cap&&Math.hypot(x-rg.x,z-rg.z)<9) bad=true; } if(bad) continue;
      const s=rnd(sMin,sMax); dummy.position.set(x,yBase*s+hAt(x,z),z); dummy.rotation.set(0,rnd(0,6.3),rnd(-.15,.15)); dummy.scale.set(s,s,s); dummy.updateMatrix(); im.setMatrixAt(n++,dummy.matrix); }
    im.count=n; im.receiveShadow=HIGH()&&!ECO(); im.castShadow=false; im.frustumCulled=false; scene.add(im);
    /* v34 배터리: 모든 풀·꽃을 늘 다 그리던 것(세계 전체 약 23만 삼각형)을 → 내 앞 가까운 것만 골라 그림 */
    const all=im.instanceMatrix.array.slice(0,n*16); const xz=new Float32Array(n*2); for(let i=0;i<n;i++){ xz[i*2]=all[i*16+12]; xz[i*2+1]=all[i*16+14]; }
    im.userData.veg={all,xz,n,vis:visR||80}; VEG.push(im); im.count=0; im.visible=false; im.userData.cullR=-1; /* v204: 절약 모드 먼 곳 숨기기(cullFar)가 풀 묶음을 세상 한가운데 작은 물체로 잘못 보고 통째로 숨기던 것 → 풀은 vegCull 이 알아서 고름 */ }
  const VEG=[]; const VEGS={x:1e9,z:1e9,zoom:0,t:0};
  function vegCull(force){ const zf=Math.max(1,ZOOM*.85); const far=(ECO()?1:1.35)*zf; const back=10+14*ZOOM;
    for(const im of VEG){ const V=im.userData.veg; const R=V.vis*far, R2=R*R; let k=0; const A=im.instanceMatrix.array;
      for(let i=0;i<V.n;i++){ const dx=V.xz[i*2]-P.x, dz=V.xz[i*2+1]-P.z; if(dz>back) continue; if(dx*dx+dz*dz>R2) continue; if(Math.abs(dx)>14+(back-dz)*1.2) continue; A.set(V.all.subarray(i*16,i*16+16),k*16); k++; }
      im.count=k; im.visible=k>0; im.instanceMatrix.needsUpdate=true; } VEGS.x=P.x; VEGS.z=P.z; VEGS.zoom=ZOOM; }
  window.vegTick=function(dt){ grassPush(dt); VEGS.t-=dt; if(VEGS.t>0) return; VEGS.t=.25; if(Math.hypot(P.x-VEGS.x,P.z-VEGS.z)>5||Math.abs(ZOOM-VEGS.zoom)>.15) vegCull(); };
  window.vegCount=function(){ let a=0,b=0; for(const im of VEG){ a+=im.count; b+=im.userData.veg.n; } return [a,b]; };
  const blade=new THREE.ConeGeometry(.14,1.1,4); blade.translate(0,.55,0);
  const N=HIGH()?2600:900;
  field(blade,sway(mat({color:0x6fb04a,roughness:1}),1),N,0,0,.8,1.6,85);          // 에덴 풀
  /* v144 키 큰 풀 덤불(잎 5장을 바깥으로 벌려 한 덩어리) — 덤불 안을 걸으면 풀이 몸 쪽에서 옆으로 눕는 게 잘 보임 */
  const tuft=(()=>{ const P=[],Nn=[]; const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler();
    for(let i=0;i<5;i++){ const c=new THREE.ConeGeometry(.12,1.25+((i*37)%5)*.12,3,1,true).toNonIndexed(); c.translate(0,(1.25+((i*37)%5)*.12)/2,0); const a=i/5*6.283+.4; e.set(Math.sin(a)*.32,0,Math.cos(a)*.32); q.setFromEuler(e); m4.compose(new THREE.Vector3(Math.sin(a)*.12,0,Math.cos(a)*.12),q,new THREE.Vector3(1,1,1)); c.applyMatrix4(m4); P.push(...c.attributes.position.array); Nn.push(...c.attributes.normal.array); }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3)); return g; })();
  const NT=HIGH()?1500:(ECO()?360:600);
  field(tuft,sway(mat({color:0x5c9e3e,roughness:1,side:THREE.DoubleSide}),1),NT,0,0,.95,1.5,70,18);   // 에덴 풀 덤불
  field(tuft,sway(mat({color:0xc9a03c,roughness:1,side:THREE.DoubleSide}),2),NT,2,0,1.1,1.8,70,18);   // 인도 황금 풀 덤불
  field(tuft,sway(mat({color:0x6e9c4e,roughness:1,side:THREE.DoubleSide}),3),NT,3,0,.95,1.45,70,18);  // 올림푸스 풀 덤불
  field(new THREE.SphereGeometry(.3,6,5),mat({color:0xffd36a,emissive:0xffb020,emissiveIntensity:.5,roughness:.7}),Math.round(N*.18),0,.3,.5,1.1,70); // 에덴 황금 꽃
  field(new THREE.SphereGeometry(.5,6,5),mat({color:0xffffff,roughness:1}),Math.round(N*.5),1,.2,.6,1.8,75);   // 아스가르드 눈덩이
  field(new THREE.ConeGeometry(.2,1.3,5),mat({color:0xbfe6ff,roughness:.2,metalness:.1,transparent:true,opacity:.85}),Math.round(N*.25),1,.65,.6,1.6,90); // 얼음 결정
  field(blade,sway(mat({color:0xd9b24a,roughness:1}),2),N,2,0,1,2.2,90);          // 인도 황금 풀
  field(new THREE.SphereGeometry(.3,6,5),mat({color:0xff6fa0,emissive:0xff3080,emissiveIntensity:.35,roughness:.7}),Math.round(N*.18),2,.3,.5,1.1,70); // 인도 꽃
  field(blade,sway(mat({color:0x7fa85a,roughness:1}),3),N,3,0,.8,1.5,85);          // 올림푸스 풀
  field(new THREE.SphereGeometry(.28,6,5),mat({color:0xffffff,emissive:0xcfe8ff,emissiveIntensity:.3,roughness:.7}),Math.round(N*.18),3,.3,.5,1.1,70); // 흰 꽃
  /* v204 들판 작은 돌무더기·꽃 덤불: 조각을 한 덩어리(정점 색)로 합쳐 세계마다 InstancedMesh 하나씩 — 땅이 덜 휑해 보이게 */
  const lump=(parts)=>{ const P=[],Nn=[],C=[]; const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), cc=new THREE.Color();
    parts.forEach(p=>{ const g=p.g.index?p.g.toNonIndexed():p.g.clone(); e.set(p.r[0],p.r[1],p.r[2]); q.setFromEuler(e); m4.compose(new THREE.Vector3(p.p[0],p.p[1],p.p[2]),q,new THREE.Vector3(p.s[0],p.s[1],p.s[2])); g.applyMatrix4(m4); g.computeVertexNormals();
      const a=g.attributes.position.array; P.push(...a); Nn.push(...g.attributes.normal.array); cc.set(p.c); for(let i=0;i<a.length/3;i++){ const k=.9+((i*7919)%13)/13*.18; C.push(cc.r*k,cc.g*k,cc.b*k); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3)); return g; };
  const IC=new THREE.IcosahedronGeometry(1,0), DO=new THREE.DodecahedronGeometry(1,0), OC=new THREE.OctahedronGeometry(1,0);
  const pebbles=lump([{g:DO,p:[0,.12,0],r:[.3,.5,.2],s:[.42,.3,.36],c:0xffffff},{g:IC,p:[.5,.06,.22],r:[.2,1.2,.4],s:[.24,.17,.22],c:0xdedede},{g:IC,p:[-.36,.05,.34],r:[.6,.3,.1],s:[.18,.13,.2],c:0xeeeeee},{g:DO,p:[.18,.04,-.44],r:[.1,2.,.3],s:[.15,.1,.14],c:0xd0d0d0},{g:IC,p:[-.5,.03,-.16],r:[0,.8,.5],s:[.1,.08,.1],c:0xe4e4e4}]);
  const bush=(f1,f2,lf)=>lump([{g:IC,p:[0,.32,0],r:[0,.4,0],s:[.62,.46,.58],c:lf},{g:IC,p:[.44,.2,.18],r:[0,1.,0],s:[.36,.28,.34],c:lf},{g:IC,p:[-.38,.18,-.2],r:[0,2.,0],s:[.34,.26,.3],c:lf},
    {g:OC,p:[.18,.78,.2],r:[0,.3,0],s:[.18,.15,.18],c:f1},{g:OC,p:[-.26,.72,.1],r:[0,.9,0],s:[.17,.14,.17],c:f2},{g:OC,p:[.02,.74,-.3],r:[0,.2,0],s:[.18,.15,.18],c:f1},{g:OC,p:[.56,.42,.2],r:[0,.5,0],s:[.16,.13,.16],c:f2},{g:OC,p:[-.46,.4,-.26],r:[0,.6,0],s:[.16,.13,.16],c:f1},{g:OC,p:[.3,.56,-.12],r:[0,.6,0],s:[.15,.12,.15],c:f2}]);
  const NP=HIGH()?1000:(ECO()?460:640), NB=HIGH()?760:(ECO()?320:460);
  [[0,0x9a8f7c],[1,0x7f8ea6],[2,0xa0705a],[3,0xd8d4cc]].forEach(([ri,c])=>field(pebbles,mat({color:c,vertexColors:true,roughness:1}),NP,ri,-.02,.7,1.6,60,6));   // 돌무더기(세계 색)
  field(bush(0xff8fc0,0xfff07a,0x4f9a3a),mat({vertexColors:true,roughness:.9}),NB,0,0,.8,1.3,65,4);   // 에덴 분홍·노랑 꽃 덤불
  field(bush(0xff9a3c,0xff4fa0,0x6a8a2e),mat({vertexColors:true,roughness:.9}),NB,2,0,.8,1.3,65,4);   // 인도 주황·자홍 꽃 덤불
  field(bush(0xffffff,0xb48cff,0x5a8a4a),mat({vertexColors:true,roughness:.9}),NB,3,0,.8,1.3,65,4);   // 올림푸스 흰·보라 꽃 덤불
  field(bush(0xbfe6ff,0xffffff,0x3f6a5a),mat({vertexColors:true,roughness:.9}),Math.round(NB*.6),1,0,.7,1.1,65,4); // 아스가르드 서리 덤불
})();

/* ---- v37 배터리: 절약 모드 발밑 동그란 그림자(진짜 그림자 맵 대신) ---- */
const BLOB=(function(){ if(!ECO()) return {tick(){}}; const geo=new THREE.CircleGeometry(1,14); geo.rotateX(-Math.PI/2); const mat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); mat.fog=false; const pool=[]; let used=0;
  function get(){ let m=pool[used]; if(!m){ m=new THREE.Mesh(geo,mat); m.userData.noOutline=true; m.renderOrder=-1; m.frustumCulled=true; scene.add(m); pool.push(m); } used++; m.visible=true; return m; }
  function put(x,z,r,lift){ if(Math.hypot(x-P.x,z-P.z)>70) return; const m=get(); const h=lift||0; const k=Math.max(.35,1-h*.12); m.position.set(x,hAt(x,z)+.08,z); m.scale.setScalar(r*k); m.material.opacity=.26*k; }
  function tick(){ used=0; if(!started) return; put(P.x,P.z,P.ride?1.6:1.05,P.y); for(const m of mobs){ if(m.dead&&!m.mesh.visible) continue; put(m.x,m.z,.9*(m.scale||1)*(m.boss?1.3:1),0); } for(const id in PEERS){ const o=PEERS[id]; if(o.dead) continue; put(o.x,o.z,1.05,0); } for(const o of NPCS){ put(o.x,o.z,1.1,0); } for(let i=used;i<pool.length;i++) pool[i].visible=false; }
  return {tick}; })();
/* ---- 별 ---- */
const STARS=(function(){ const N=1400; const g=new THREE.BufferGeometry(); const p=new Float32Array(N*3); for(let i=0;i<N;i++){ const a=rnd(0,6.283), e=rnd(.05,1.5); p[i*3]=Math.cos(a)*Math.cos(e)*400; p[i*3+1]=Math.sin(e)*400; p[i*3+2]=Math.sin(a)*Math.cos(e)*400; } g.setAttribute("position",new THREE.BufferAttribute(p,3)); const m=new THREE.PointsMaterial({color:0xffffff,size:2.2,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true,fog:false}); const pts=new THREE.Points(g,m); scene.add(pts); return pts; })();
/* 달 */
const MOON=sph(9,new THREE.MeshBasicMaterial({color:0xfff6d8,fog:false}),0,0,0); MOON.userData.noOutline=true; scene.add(MOON);

/* v183 노을 금빛 길 시험용: SUNPATH.force=1 이면 늘 켬 */
const SUNPATH={force:null};
/* ---- 밤낮: 8분 주기, 모든 폰이 같은 시각 ---- */
const DAY={len:480,d:1};
function dayNight(dt,center,theme){
  const t=((Date.now()/1000)%DAY.len)/DAY.len; const ang=t*Math.PI*2; const elev=Math.sin(ang);        // -1 ~ 1
  const d=clamp(elev*1.4+.62,.32,1); DAY.d=d; WATER.uniforms.day.value=d; WATER.uniforms.sunDir.value.copy(skyMat.uniforms.sunDir.value); if(d<.5) WATER.uniforms.sunDir.value.set(-Math.cos(ang),.5,-.6).normalize(); WATER.uniforms.hq.value=(typeof HIGH==='function'&&HIGH())?1:0; const night=1-d;
  sun.position.set(P.x+Math.cos(ang)*90,20+Math.max(0,elev)*80+10,P.z+40); sun.target.position.set(P.x,0,P.z);
  sun.intensity=.15+1.15*d; sun.color.setHSL(.09,.6,.5+.45*d); hemi.intensity=.18+.4*d; fill.intensity=.1+.25*d;
  skyMat.uniforms.sunDir.value.copy(sun.position).sub(camera.position).normalize();
  const dayTop=new THREE.Color(center?0x3a2a5a:(theme.skyTop||theme.sky)), dayBot=new THREE.Color(center?0x8a7aa0:theme.fog);
  const sunset=clamp(1-Math.abs(elev)*4,0,1)*.8; dayTop.lerp(new THREE.Color(0xff8a50),sunset*.5); dayBot.lerp(new THREE.Color(0xffb070),sunset*.7);
  SKY.tTop.copy(dayTop).lerp(new THREE.Color(0x070818),night); SKY.tBot.copy(dayBot).lerp(new THREE.Color(0x1a1c3a),night);
  SKY.top.lerp(SKY.tTop,dt*.9); SKY.bot.lerp(SKY.tBot,dt*.9); scene.fog.color.copy(SKY.bot); sky.position.copy(camera.position); STARS.position.copy(camera.position); STARS.material.opacity=night*.95; STARS.rotation.y+=dt*.004;
  MOON.position.set(camera.position.x-Math.cos(ang)*300,Math.max(-40,-elev*220+30),camera.position.z-120); MOON.visible=night>.1; MOON.material.opacity=night; MOON.material.transparent=true; WATER.uniforms.moonDir.value.copy(MOON.position).sub(camera.position); WATER.uniforms.mn.value=clamp((night-.15)*1.6,0,1); { const _ss=clamp(1-Math.abs(elev)*3.2,0,1)*(elev>-.25?1:0); WATER.uniforms.ss.value=(typeof SUNPATH!=='undefined'&&SUNPATH.force!=null)?SUNPATH.force:((typeof HIGH==='function'&&HIGH())?_ss:0); WATER.uniforms.ssDir.value.set(Math.cos(ang)*.22,-1); }
  renderer.toneMappingExposure=.95-night*.25; }

/* ---- 날씨: 세계마다 다른 날씨가 3분마다 바뀜(모든 폰 동일) ---- */
const WEATHER={type:"clear",fogN:55,fogF:165,flash:0,nextBolt:5};
const WTYPES=[["clear","clear","gold","rain"],["snow","snow","blizzard","clear"],["clear","clear","rain","wind"],["clear","rain","storm","clear"]];
function weatherNow(realmIdx){ const slot=Math.floor(Date.now()/180000); const h=((slot*2654435761)>>>0)%4; return WTYPES[realmIdx][(h+slot+realmIdx)%4]; }
function tickWeather(dt,realmIdx,center){ const w=center?"clear":weatherNow(realmIdx); if(w!==WEATHER.type){ WEATHER.type=w; if(typeof toast==="function"&&started) toast({clear:"하늘이 맑아졌어요",gold:"황금빛 비가 내려요",rain:"비가 내려요",snow:"눈이 내려요",blizzard:"눈보라가 몰아쳐요!",wind:"모래바람이 불어요",storm:"폭풍이 몰려와요! 번개 조심"}[w],null,2); }
  const heavy=w==="blizzard"||w==="storm"; const tn=w==="blizzard"?34:heavy?28:w==="rain"||w==="snow"||w==="wind"?40:55, tf=w==="blizzard"?115:heavy?95:w==="rain"||w==="snow"||w==="wind"?130:165; WEATHER.fogN+=(tn-WEATHER.fogN)*dt; WEATHER.fogF+=(tf-WEATHER.fogF)*dt; scene.fog.near=WEATHER.fogN; scene.fog.far=WEATHER.fogF;
  WEATHER.flash=Math.max(0,WEATHER.flash-dt*6); if(w==="storm"){ WEATHER.nextBolt-=dt; if(WEATHER.nextBolt<=0){ WEATHER.nextBolt=rnd(4,11); WEATHER.flash=1; if(soundOn&&actx){ const t=actx.currentTime; const b=actx.createBuffer(1,actx.sampleRate*.6,actx.sampleRate); const d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.5); const src=actx.createBufferSource(); src.buffer=b; const g=actx.createGain(); g.gain.value=.25; src.connect(g).connect(actx.destination); src.start(t+.12); } if(typeof P!=="undefined") P.shake=Math.max(P.shake||0,.5); if(typeof fxBolt==="function"&&typeof P!=="undefined") fxBolt(P.x+rnd(-30,30),P.z+rnd(-30,30),0xffffff); } }
  if(WEATHER.flash>0){ hemi.intensity+=WEATHER.flash*1.5; sun.intensity+=WEATHER.flash*1.2; SKY.top.lerp(new THREE.Color(0xffffff),WEATHER.flash*.5); SKY.bot.lerp(new THREE.Color(0xffffff),WEATHER.flash*.5); } }

/* ---- 블룸 후처리(직접 구현): 밝은 부분만 뽑아 흐리게 더함 + 비네트 ---- */
const POST=(function(){
  if(!HIGH()||ECO()) return null;   // 절약 모드는 빛 번짐(블룸) 끔 — 화면 전체를 여러 번 다시 그리는 무거운 효과
  const Q=new THREE.PlaneGeometry(2,2); const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1); const sc=new THREE.Scene(); const quad=new THREE.Mesh(Q,null); sc.add(quad);
  const vs=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const bright=new THREE.ShaderMaterial({uniforms:{t:{value:null},th:{value:.82}},vertexShader:vs,fragmentShader:`uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec4 c=texture2D(t,vUv); float l=dot(c.rgb,vec3(.299,.587,.114)); float k=smoothstep(th,th+.18,l); gl_FragColor=vec4(c.rgb*k,1.); }`,depthTest:false,depthWrite:false});
  const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},dir:{value:new THREE.Vector2(1,0)},res:{value:new THREE.Vector2(1,1)}},vertexShader:vs,fragmentShader:`uniform sampler2D t; uniform vec2 dir,res; varying vec2 vUv; void main(){ vec2 o=dir/res; vec4 s=texture2D(t,vUv)*.227; s+=(texture2D(t,vUv+o*1.38)+texture2D(t,vUv-o*1.38))*.316; s+=(texture2D(t,vUv+o*3.23)+texture2D(t,vUv-o*3.23))*.07; s+=(texture2D(t,vUv+o*5.1)+texture2D(t,vUv-o*5.1))*.02; gl_FragColor=s; }`,depthTest:false,depthWrite:false});
  const comp=new THREE.ShaderMaterial({uniforms:{t:{value:null},b:{value:null},str:{value:.75},hurt:{value:0},tint:{value:new THREE.Color(0xffffff)},tintA:{value:0},lift:{value:new THREE.Vector3()},gain:{value:new THREE.Vector3(1,1,1)},con:{value:0},sat:{value:1.12},vig:{value:.9},frost:{value:0},ftime:{value:0}},vertexShader:vs,fragmentShader:`uniform sampler2D t,b; uniform float str,hurt,tintA,con,sat,vig,frost,ftime; uniform vec3 tint,lift,gain; varying vec2 vUv; float fh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float fn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+vec2(1.,1.)),f.x),f.y); } void main(){ vec3 c=texture2D(t,vUv).rgb; vec3 g=texture2D(b,vUv).rgb; c+=g*str; c=clamp(c*gain+lift*(1.-c),0.,1.); c=mix(c,c*c*(3.-2.*c),con); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat); vec2 d=vUv-.5; float v=1.-dot(d,d)*vig; c*=v; c=mix(c,vec3(.8,.05,.1),hurt*(1.-v)*2.); c=mix(c,tint*(.6+l),tintA*(.35+(1.-v)*.8)); if(frost>.001){ /* v179 눈보라 성에 */ vec2 q=vUv*vec2(2.1,1.)*7.; float n1=fn(q)*.5+fn(q*2.3+3.1)*.3+fn(q*5.7+7.)*.2; vec2 ad=abs(d)*2.; float ed=max(ad.x*.96,ad.y)*.55+length(ad)*.32; float th=1.08-frost*.3; float m=smoothstep(th-.08,th+.05,ed+(n1-.5)*.3); float fern=1.-smoothstep(.0,.09,abs(fract(n1*7.+fn(q*.6)*2.)-.5)); vec2 cq=floor(q*5.); float sp=step(.986,fh(cq))*(.5+.5*sin(ftime*3.+fh(cq+1.)*30.)); vec3 fc=vec3(.80,.9,1.)*(.78+.3*n1)+fern*.16+sp*.7; c=mix(c,fc,clamp(m*(.55+fern*.25)+sp*m,0.,.82)); } gl_FragColor=vec4(c,1.); }`,depthTest:false,depthWrite:false});
  const mk=(w,h)=>{ const r=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false}); r.texture.encoding=THREE.sRGBEncoding; return r; };
  const S={rt:null,a:null,b:null,w:0,h:0};
  function size(w,h){ if(S.w===w&&S.h===h) return; S.w=w;S.h=h; [S.rt,S.a,S.b].forEach(r=>r&&r.dispose()); S.rt=mk(w,h); const bw=Math.max(64,Math.round(w/4)), bh=Math.max(64,Math.round(h/4)); S.a=mk(bw,bh); S.b=mk(bw,bh); S.a.depthBuffer=S.b.depthBuffer=false; blur.uniforms.res.value.set(bw,bh); }
  function pass(m,target){ quad.material=m; renderer.setRenderTarget(target); renderer.render(sc,cam); }
  function render(){ const w=renderer.domElement.width, h=renderer.domElement.height; size(w,h); renderer.setRenderTarget(S.rt); renderer.render(scene,camera);
    bright.uniforms.t.value=S.rt.texture; pass(bright,S.a); blur.uniforms.t.value=S.a.texture; blur.uniforms.dir.value.set(1,0); pass(blur,S.b); blur.uniforms.t.value=S.b.texture; blur.uniforms.dir.value.set(0,1); pass(blur,S.a); blur.uniforms.t.value=S.a.texture; blur.uniforms.dir.value.set(1.6,0); pass(blur,S.b); blur.uniforms.t.value=S.b.texture; blur.uniforms.dir.value.set(0,1.6); pass(blur,S.a);
    comp.uniforms.t.value=S.rt.texture; comp.uniforms.b.value=S.a.texture; comp.uniforms.str.value=.45+(1-DAY.d)*.5; pass(comp,null); }
  return {render,comp};
})();
/* v45: 색감 톤 보정(영화처럼) — 세계마다 그림자·밝은 곳 색을 살짝 다르게(에덴 금빛·아스가르드 차가운 푸름·인도 노을 자줏빛·올림푸스 맑은 청록+금빛), 밤엔 푸른 그림자, 미궁은 보랏빛+짙은 가장자리, 사막은 뜨거운 주황. 높음 그래픽(POST 있을 때)만 — 이미 그리는 마지막 한 장에 계산 몇 줄만 더함 */
const GRADE=(function(){
  const LK={ //  lift(그림자 색)          gain(밝은 곳 색)       con   sat   vig
    0:[[.022,.012,-.004],[1.0,.98,.91],.1,1.14,.95],
    1:[[-.008,.006,.03],[.96,.98,1.03],.09,1.08,.92],
    2:[[.026,-.004,.03],[1.02,.96,.91],.12,1.2,.98],
    3:[[-.01,.016,.024],[1.0,.99,.95],.1,1.14,.92],
    dg:[[.03,-.006,.05],[.96,.93,1.04],.18,1.1,1.35],
    ds:[[.03,.01,-.012],[1.03,.97,.86],.12,1.12,1.0],
    night:[[-.015,0,.05],[.94,.97,1.06],.08,.98,1.12]};
  const cur={l:new THREE.Vector3(0,0,0),g:new THREE.Vector3(1,1,1),c:0,s:1.12,v:.9}, tl=new THREE.Vector3(), tg=new THREE.Vector3(), NL=new THREE.Vector3(...LK.night[0]), NG=new THREE.Vector3(...LK.night[1]); let chk=0, key=1;
  /* 절약 모드(빛 번짐 없음)에선 화면 가장자리만 세계 색으로 은은히 물드는 고정 그림 한 장(움직이지 않음, 바뀔 때만 다시 씀) */
  const VC={0:"40,22,0",1:"6,22,52",2:"52,8,40",3:"0,30,40",dg:"30,0,50",ds:"60,24,0"}; let vEl=null, vKey=null, vN=-1;
  function lite(n){ if(!vEl){ vEl=document.createElement("div"); vEl.id="gradeV"; vEl.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:0"; const lb=document.getElementById("labels"); (lb&&lb.parentNode||document.body).insertBefore(vEl,lb||null); } const nn=Math.round(n*4); if(vKey===key&&vN===nn) return; vKey=key; vN=nn; const c=n>.5?"4,10,40":(VC[key]||VC[1]), a=(key==="dg"?.55:.3)+nn*.04; vEl.style.background=`radial-gradient(ellipse 75% 70% at 50% 46%,rgba(${c},0) 55%,rgba(${c},${a.toFixed(2)}) 100%)`; }
  function tick(dt){
    if((chk-=dt)<=0){ chk=.5; if(typeof DG!=="undefined"&&DG.on) key="dg"; else if(typeof DS!=="undefined"&&DS.on) key="ds"; else { const r=regionAt(P.x,P.z); key=r&&r.realm>=0?r.realm:G.realm; } }
    if(!POST){ if(chk===.5) lite(key==="dg"?0:clamp((.62-((typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1))/.3,0,1)); return; } const U=POST.comp.uniforms;
    const L=LK[key]||LK[1], N=LK.night, n=key==="dg"?0:clamp((.62-((typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1))/.3,0,1);
    tl.set(L[0][0],L[0][1],L[0][2]).lerp(NL,n); tg.set(L[1][0],L[1][1],L[1][2]).lerp(NG,n);
    const k=Math.min(1,dt*1.5); cur.l.lerp(tl,k); cur.g.lerp(tg,k); cur.c+=(L[2]+(N[2]-L[2])*n-cur.c)*k; cur.s+=(L[3]+(N[3]-L[3])*n-cur.s)*k; cur.v+=(L[4]+(N[4]-L[4])*n-cur.v)*k;
    { const fw=(key===1&&typeof WEATHER!=="undefined"&&WEATHER.type==="blizzard"&&!(typeof DG!=="undefined"&&DG.on))?1:0; cur.f=(cur.f||0)+(fw-(cur.f||0))*Math.min(1,dt*(fw?.28:.45)); U.frost.value=cur.f<.002?0:cur.f*(.92+Math.sin(performance.now()/1900)*.08); U.ftime.value=performance.now()/1000; } /* v179: 아스가르드 눈보라 땐 화면 가장자리에 성에가 천천히 끼고, 그치면 녹음 */
    U.lift.value.copy(cur.l); U.gain.value.copy(cur.g); U.con.value=cur.c; U.sat.value=cur.s; U.vig.value=cur.v; }
  return {tick,LK,cur};
})();
</script>
