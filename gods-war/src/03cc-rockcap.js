<script>
/* ================= v228 들판 바위 위에 쌓인 눈·이끼 + 바위 밑동 그늘 =================
   KayKit 바위(rock_single_A~E)의 위를 보는 면에 — 아스가르드는 소복한 눈, 에덴·올림푸스는 초록 이끼 얼룩,
   인도는 바람에 쌓인 모래 먼지. 바위가 땅에 닿는 밑동은 살짝 어둡게(땅에 박힌 느낌).
   세계 방향 법선·높이로 계산하는 재질 복제만 → 그리기 호출·폴리곤 그대로(세계별로 묶음만 나눔). 모습만. */
const ROCKCAP=new Map();
const ROCKCAP_KIND=[{c:[.32,.5,.2],a:.78,lo:.18,hi:.55,n:1},{c:[.88,.92,.99],a:.95,lo:.2,hi:.46,n:0},{c:[.86,.7,.45],a:.55,lo:.35,hi:.75,n:1},{c:[.36,.54,.24],a:.75,lo:.2,hi:.56,n:1}];
function rockCapMat(m,realm){ if(!m||Array.isArray(m)) return m; const K=ROCKCAP_KIND[realm]||ROCKCAP_KIND[0]; const key=m.uuid+"|"+realm; let c=ROCKCAP.get(key); if(c) return c;
  c=m.clone(); const prev=m.onBeforeCompile, pk=m.customProgramCacheKey?m.customProgramCacheKey():"";
  const f=v=>v.toFixed(3);
  c.onBeforeCompile=(sh,r)=>{ if(prev) prev.call(c,sh,r);
    sh.vertexShader="varying vec3 vRcN;\nvarying vec3 vRcP;\nvarying float vRcH;\n"+sh.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
{ vec4 _n=vec4(objectNormal,0.); vec4 _p=vec4(position,1.); vec4 _o=vec4(0.,0.,0.,1.);
#ifdef USE_INSTANCING
_n=instanceMatrix*_n; _p=instanceMatrix*_p; _o=instanceMatrix*_o;
#endif
vRcN=normalize((modelMatrix*_n).xyz); vRcP=(modelMatrix*_p).xyz; vRcH=vRcP.y-(modelMatrix*_o).y; }`);
    sh.fragmentShader="varying vec3 vRcN;\nvarying vec3 vRcP;\nvarying float vRcH;\n"+sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{ float _j=sin(vRcP.x*1.9+vRcP.z*2.3)*.5+sin(vRcP.z*3.7-vRcP.y*2.9+vRcP.x*.7)*.5;
  float _s=smoothstep(${f(K.lo)}+.12*_j,${f(K.hi)}+.1*_j,vRcN.y);
  ${K.n?"_s*=smoothstep(-.35,.25,sin(vRcP.x*1.3+_j*2.)*sin(vRcP.z*1.1-_j*1.5)+.15);":""}
  vec3 _cc=vec3(${f(K.c[0])},${f(K.c[1])},${f(K.c[2])})*(.85+.15*vRcN.y)*(.92+.08*_j);
  diffuseColor.rgb=mix(diffuseColor.rgb,_cc,_s*${f(K.a)});
  diffuseColor.rgb*=mix(.6,1.,smoothstep(.05,.9,vRcH)); }`); };
  c.customProgramCacheKey=()=>pk+"|rockcap"+realm; ROCKCAP.set(key,c); return c; }
</script>
