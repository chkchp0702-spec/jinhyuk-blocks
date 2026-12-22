<script>
/* ================= v290 그래픽: 나무가 내 캐릭터 앞을 가리면 나뭇잎이 점점이 비쳐 보임 =================
   상업용 모바일 RPG 처럼 — 카메라와 내 캐릭터 사이에 있는 나무(잎·줄기)는 캐릭터 둘레 동그란 자리만
   촘촘한 점 무늬로 구멍이 나서 뒤의 내 캐릭터가 그대로 보임(가운데일수록 많이, 가장자리는 조금 → 부드럽게).
   방법: 나무 재질 셰이더에 몇 줄(화면 좌표·깊이 비교 + 4×4 점 무늬로 discard). 반투명·새 그리기 호출 없음, 그림자는 그대로.
   내 캐릭터보다 뒤에 있는 나무는 그대로. 규칙·저장 그대로 — 모습만. (v152 엑스레이 실루엣은 건물·바위 때 그대로) */
const TSEE={u:{uSeeS:{value:new THREE.Vector4(-9999,-9999,0,0)}},mats:new Map(),a:0};
function treeSee(sh){ sh.uniforms.uSeeS=TSEE.u.uSeeS;
  sh.vertexShader="varying float vSeeZ;\n"+sh.vertexShader.replace("#include <fog_vertex>","#include <fog_vertex>\n vSeeZ=-mvPosition.z;");
  sh.fragmentShader="uniform vec4 uSeeS; varying float vSeeZ;\n"+sh.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
{ if(uSeeS.w>.01&&vSeeZ<uSeeS.z){ float _d=length(gl_FragCoord.xy-uSeeS.xy)/uSeeS.w;
    float _a=smoothstep(1.,.45,_d)*smoothstep(0.,1.6,uSeeS.z-vSeeZ)*.82;
    vec2 _q=mod(floor(gl_FragCoord.xy),4.); vec2 _l=mod(_q,2.), _u=floor(_q*.5); float _b=(4.*mod(2.*_l.x+3.*_l.y,4.)+mod(2.*_u.x+3.*_u.y,4.))/16.+.03;
    if(_a>_b) discard; } }`); }
/* 높음(흔들리는 나무) 재질엔 treeSwayMat 안에서 함께, 보통·절약은 이 복제 재질로 */
function treeSeeMat(m){ if(!m||Array.isArray(m)) return m; let c=TSEE.mats.get(m); if(c) return c; c=m.clone(); const prev=m.onBeforeCompile, pk=m.customProgramCacheKey?m.customProgramCacheKey():"";
  c.onBeforeCompile=(sh,r)=>{ if(prev) prev.call(c,sh,r); treeSee(sh); }; c.customProgramCacheKey=()=>pk+"|tsee"; TSEE.mats.set(m,c); return c; }
(function(){ const v=new THREE.Vector3(), h=new THREE.Vector3();
  XTICK.push(dt=>{ const S=TSEE.u.uSeeS.value; if(typeof P==="undefined"||!player||P.dead||!player.visible){ S.w=0; return; }
    const W=renderer.domElement.width, H=renderer.domElement.height; const by=player.position.y;
    v.set(P.x,by+.9,P.z).project(camera); h.set(P.x,by+2.,P.z).project(camera);
    if(v.z>1||Math.abs(v.x)>1.3||Math.abs(v.y)>1.3){ S.w=0; return; }
    const px=(v.x*.5+.5)*W, py=(v.y*.5+.5)*H, ph=Math.abs(h.y-v.y)*.5*H;
    const dz=h.set(P.x,by+.9,P.z).applyMatrix4(camera.matrixWorldInverse).z;
    TSEE.a=Math.min(1,TSEE.a+(dt||.016)*3);
    S.set(px,py,-dz-.6,Math.max(40,Math.min(H*.42,ph*1.9))*TSEE.a); });
})();
</script>
