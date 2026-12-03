<script>
/* ================= v218 아스가르드 침엽수 가지 위 쌓인 눈 =================
   trees_B(아스가르드 뾰족 나무)의 위를 보는 면만 하얗게 — 세계 방향 법선으로 계산, 가장자리는 들쭉날쭉.
   재질 복제만(바람 흔들림 셰이더와 이어 붙임) → 그리기 호출·폴리곤 그대로. */
const SNOWCAP=new Map();
function snowCapMat(m){ if(!m||Array.isArray(m)) return m; let c=SNOWCAP.get(m); if(c) return c; c=m.clone(); const prev=m.onBeforeCompile, pk=m.customProgramCacheKey?m.customProgramCacheKey():"";
  c.onBeforeCompile=(sh,r)=>{ if(prev) prev.call(c,sh,r);
    sh.vertexShader="varying vec3 vSnN;\nvarying vec3 vSnP;\n"+sh.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
{ vec4 _n=vec4(objectNormal,0.); vec4 _p=vec4(position,1.);
#ifdef USE_INSTANCING
_n=instanceMatrix*_n; _p=instanceMatrix*_p;
#endif
vSnN=normalize((modelMatrix*_n).xyz); vSnP=(modelMatrix*_p).xyz; }`);
    sh.fragmentShader="varying vec3 vSnN;\nvarying vec3 vSnP;\n"+sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{ float _j=sin(vSnP.x*2.3+vSnP.z*1.7)*.5+sin(vSnP.y*3.1-vSnP.x*1.3)*.5;
  float _s=smoothstep(.33+.14*_j,.57+.1*_j,vSnN.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.98)*(.9+.1*vSnN.y),_s*.92); }`); };
  c.customProgramCacheKey=()=>pk+"|snowcap"; SNOWCAP.set(m,c); return c; }
</script>
