<script>
/* ================= v288 풀숲 둥근 덤불(올림푸스 초록 공)에 잎 무늬 — 잎 덩어리 얼룩·햇볕 가장자리·밑 그늘 =================
   민무늬 초록 공이던 덤불(M.laurel)을 — 덤불마다 조금 다른 초록, 잎 덩어리마다 밝고 어두운 얼룩,
   위쪽은 햇볕 받은 연두, 아래·땅 닿는 쪽은 짙은 그늘로. 같은 재질을 쓰는 월계관·비석 고리도 잎 결이 생김.
   재질 셰이더만 손질 → 그리기 호출·폴리곤·빛 개수 그대로. 모습만. */
(function(){ const m=M&&M.laurel; if(!m) return;
  const prev=m.onBeforeCompile, pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>"";
  m.onBeforeCompile=function(sh,r){ if(prev) prev.call(this,sh,r);
    sh.vertexShader="varying vec3 vBsP;\nvarying vec3 vBsN;\nvarying vec3 vBsO;\n"+sh.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
{ vec4 _p=vec4(position,1.); vec4 _n=vec4(objectNormal,0.); vec4 _o=vec4(0.,0.,0.,1.);
#ifdef USE_INSTANCING
_p=instanceMatrix*_p; _n=instanceMatrix*_n; _o=instanceMatrix*_o;
#endif
vBsP=(modelMatrix*_p).xyz; vBsN=normalize((modelMatrix*_n).xyz); vBsO=(modelMatrix*_o).xyz; }`);
    sh.fragmentShader="varying vec3 vBsP;\nvarying vec3 vBsN;\nvarying vec3 vBsO;\n"+sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{ vec3 _q=vBsP*3.4; vec3 _i=floor(_q), _f=fract(_q); float _d=1.;            /* 잎 덩어리: 세포 무늬 */
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 _g=vec3(float(x),float(y),float(z)); vec3 _h=fract(sin(vec3(dot(_i+_g,vec3(127.1,311.7,74.7)),dot(_i+_g,vec3(269.5,183.3,246.1)),dot(_i+_g,vec3(113.5,271.9,124.6))))*43758.55); _d=min(_d,length(_g+_h-_f)); }
  float _leaf=smoothstep(.1,.95,_d);                                           /* 0 = 잎 한가운데, 1 = 잎 사이 틈 */
  float _sd=fract(sin(dot(floor(vBsO.xz*.5),vec2(12.99,78.23)))*43758.5);       /* 덤불마다 다른 초록 */
  vec3 _base=mix(vec3(.24,.56,.22),vec3(.40,.66,.18),_sd); _base=mix(_base,vec3(.18,.50,.32),step(.78,_sd));
  float _up=vBsN.y*.5+.5;
  vec3 _c=_base*mix(1.15,.6,_leaf);                                              /* 잎 틈은 어둡게 */
  _c+=vec3(.16,.2,.02)*smoothstep(.55,1.,_up)*(1.-_leaf);                        /* 위쪽 잎은 햇볕 연두 */
  _c*=mix(.5,1.,smoothstep(.0,.7,_up))*mix(.62,1.,smoothstep(.05,.6,vBsP.y-vBsO.y+.4));   /* 아래·땅 쪽 그늘 */
  diffuseColor.rgb=mix(diffuseColor.rgb,_c*(diffuseColor.g/.56),.9); }`); };
  m.customProgramCacheKey=function(){ return pk()+"|bush1"; };
  m.needsUpdate=true; })();
</script>
