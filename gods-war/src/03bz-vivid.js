<script>
/* ================= v278 한낮에도 또렷한 색 — 캐릭터·괴물·무기·건물·나무 =================
   낮 햇빛이 세서 살결·하얀 옷·건물 벽이 허옇게 날아가던 것 → 재질 색을 낮에만 조금 진하게(밤·실내는 그대로).
   모델을 받을 때 원본 재질에 한 번만 붙이고, 재질을 복사해 쓰는 곳(장비 색·번쩍·꿈결 등)에도 따라가게 함.
   나무는 여기에 더해 그루마다 다른 초록 + 밑은 그늘지고 꼭대기는 햇볕. 그리기 호출·폴리곤·빛 개수 그대로. */
const VIVID_GL=`
{ vec3 _v=max(diffuseColor.rgb,vec3(0.)); float _vk=smoothstep(.1,.6,dot(_v,vec3(.3,.59,.11)));   /* 밝은 색만 — 어두운 살결·머리카락은 그대로 */
  _v=pow(_v,vec3(1.+.4*_vk))*(1.-.06*_vk); float _vl=dot(_v,vec3(.3,.59,.11)); _v=max(mix(vec3(_vl),_v,1.+.15*_vk),vec3(0.));
  float _vw=smoothstep(.45,.9,min(_v.r,min(_v.g,_v.b))); _v*=mix(vec3(1.),vec3(.8,.775,.74),_vw);   /* 새하얀 돌·옷: 빛에 안 날아가게 한 단계 낮춤 */
  diffuseColor.rgb=mix(diffuseColor.rgb,_v,uVivid); }`;
function vividMat(m){ if(!m||m._viv||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)) return m; m._viv=1;
  const own=Object.prototype.hasOwnProperty.call(m,"onBeforeCompile"), prev=own?m.onBeforeCompile:null, pk=Object.prototype.hasOwnProperty.call(m,"customProgramCacheKey")?m.customProgramCacheKey:null;
  const hook=function(sh,r){ if(prev) prev.call(this,sh,r); if(m.userData.rich) return; sh.uniforms.uVivid=GRASSP.r;
    sh.fragmentShader="uniform float uVivid;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>"+VIVID_GL); };
  m.onBeforeCompile=hook;
  m.customProgramCacheKey=function(){ if(m.onBeforeCompile!==hook) return m.onBeforeCompile.toString(); return (pk?pk.call(m):prev?prev.toString():"")+(m.userData.rich?"|viv0":"|viv1"); }; return m; }
function vividize(root){ if(root) root.traverse(o=>{ if(!o.isMesh||!o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(vividMat); }); return root; }
/* 재질을 복사하면 three.js 가 셰이더 손질을 잃어버리므로 다시 붙여 줌 */
(function(){ [THREE.MeshLambertMaterial,THREE.MeshStandardMaterial].forEach(K=>{ const c=K.prototype.copy; K.prototype.copy=function(s){ const r=c.call(this,s); if(s&&s._viv) vividMat(this); return r; }; }); })();
{ const _lz=lambertize; lambertize=function(root){ const r=_lz(root); try{ vividize(root); }catch(e){} return r; }; }
/* 코드로 만든 소품(제단·기둥·석상·신전…)도 같은 색 손질: 이미 만든 것 + 앞으로 만들 것. 땅·풀은 자기 색 손질이 따로 있어 뺌 */
try{ const T=new Set(); TERRAIN.traverse(o=>T.add(o)); scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||T.has(o)||!o.material||Array.isArray(o.material)||o.material.vertexColors||o.material.userData.cs) return;
  const t=o.geometry&&o.geometry.type; if((t==="CircleGeometry"||t==="RingGeometry")&&o.position.y<.2) return; vividMat(o.material); }); }catch(e){ console.warn(e); }
{ const _m=mat; mat=function(o){ return vividMat(_m(o)); }; }
</script>
