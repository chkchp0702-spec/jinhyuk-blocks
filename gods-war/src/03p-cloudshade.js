<script>
/* v63: 구름 그림자 — 큰 구름 그늘이 땅 위를 천천히 흘러감(그래픽 높음만 · 절약 모드는 단순 무늬, 땅 셰이더 안에서 계산 → 그리기 호출·폴리곤 그대로).
   해가 비추는 빛(직사광)만 가리므로 하늘빛은 남아 자연스럽고, 밤·던전·집 안에선 꺼짐. 흐린 날씨면 구름이 더 많아짐. */
const CLOUDSHADE=(function(){
  const U={uCS:{value:0},uCov:{value:.5},uWind:{value:new THREE.Vector2(0,0)},uGW:{value:0},uRich:GRASSP.r,uGT:TIME};
  const on=HIGH(), lite=ECO();   // 배터리 절약 모드는 구름 무늬를 더 단순하게(소음 2겹)
  const GL=`uniform float uCS; uniform float uCov; uniform vec2 uWind; varying vec2 vCW;
float csH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float csN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(csH(i),csH(i+vec2(1,0)),f.x),mix(csH(i+vec2(0,1)),csH(i+vec2(1,1)),f.x),f.y); }
float cloudShade(vec2 w){ vec2 p=(w+uWind)*.022; float n=csN(p)*.68+csN(p*2.3+5.2)*.32;
#ifndef CS_LITE
 n=n*.9+csN(p*5.1+9.7)*.1;
#endif
 float c=smoothstep(uCov,uCov+.16,n); return 1.-c*uCS; }
/* 땅 위 바람 물결: 풀(03b sway gust)과 똑같은 자리·빠르기의 띠가 맨땅에도 지나감. 띠 속엔 바람 방향으로 길게 늘어진 결 + 세계마다 다른 색
   (에덴 연둣빛 햇살 · 아스가르드 날리는 눈가루 · 인도 금빛 모래 · 올림푸스 은빛) */
uniform float uGW; uniform float uGT; uniform float uRich;
/* v276 땅 색 진하게: 한낮에 허옇게 바래던 땅을 진한 제 색으로(낮에만, 밤은 그대로) + 넓은 얼룩(햇볕 든 풀·그늘진 풀)으로 밋밋함 없애기 */
vec3 richGround(vec3 c,vec2 w){ if(uRich<.004) return c;
 float m=csN(w*.045+31.7)*.65+csN(w*.13+8.3)*.35; m=smoothstep(.28,.72,m);
 float mx=max(c.r,max(c.g,c.b)), sat=smoothstep(.08,.25,(mx-min(c.r,min(c.g,c.b)))/max(.001,mx));   /* 눈밭·돌(색이 옅은 땅)은 조금만 */
 vec3 d=pow(max(c,vec3(0.)),vec3(mix(1.15,1.75,sat))); float l=dot(d,vec3(.3,.59,.11));
 d=mix(vec3(l),d,1.12);
 vec3 lo=d*mix(vec3(.8,.88,1.02),vec3(.72,.84,.74),sat), hi=d*mix(vec3(1.04),vec3(1.16,1.1,.92),sat);
 return mix(c,mix(lo,hi,m),uRich); }
vec3 windBand(vec3 col,vec2 w){ if(uGW<.004) return col; vec2 wd=vec2(.8,.6); float al=dot(w,wd), ac=dot(w,vec2(-.6,.8));
 float b=pow(.5+.5*sin((al*.045-uGT*.32)*6.2832),4.)*(.65+.35*sin(ac*.03+uGT*.2));
 if(b<.02) return col;
 float st=csN(vec2(al*.32-uGT*2.6,ac*1.9)); float wisp=smoothstep(.45,.72,st);
 float ex=smoothstep(-6.,6.,w.x), ez=smoothstep(-6.,6.,w.y);
 vec3 tA=mix(vec3(.95,.98,1.12),vec3(.62,.78,.22),ex), tB=mix(vec3(.7,.83,.8),vec3(1.05,.74,.3),ex); vec3 tint=mix(tA,tB,ez);
 float sn=(1.-ex)*(1.-ez);                                  /* 눈밭: 밝은 땅이라 결 사이를 푸르게 눌러 눈가루 줄이 보이게 */
 col=mix(col,col*vec3(.74,.86,1.),b*uGW*sn*(1.-wisp)*.75);
 return mix(col,max(col*1.12,tint),b*uGW*(.18+.44*wisp)); }
`;
  function patch(m){ if(!m||m.userData.cs||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)) return; m.userData.cs=1; const prev=m.onBeforeCompile, plz=!!(m.map&&!m.vertexColors);   /* 돌 광장 그림은 이미 제 색이라 진하게 안 함 */
    m.onBeforeCompile=function(sh,r){ if(prev) prev.call(this,sh,r); Object.assign(sh.uniforms,U);
      sh.vertexShader="varying vec2 vCW;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvCW=(modelMatrix*vec4(transformed,1.)).xz;");
      sh.fragmentShader=(lite?"#define CS_LITE\n":"")+GL+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb=windBand("+(plz?"diffuseColor.rgb*mix(vec3(1.),vec3(.8,.775,.74),uRich*smoothstep(.35,.8,diffuseColor.b))":"richGround(diffuseColor.rgb,vCW)")+",vCW);").replace("#include <aomap_fragment>","{ float cs=cloudShade(vCW); reflectedLight.directDiffuse*=cs; reflectedLight.directSpecular*=cs; }\n#include <aomap_fragment>"); };
    m.customProgramCacheKey=function(){ return "cs4"+(plz?"p":"")+(lite?"l":""); }; m.needsUpdate=true; }
  if(on){ try{ TERRAIN.traverse(o=>{ if(o.isMesh) patch(o.material); });
      /* 수도 광장·마을 땅 원반도 같이(땅에 붙은 납작한 동그라미·고리만) */
      scene.children.forEach(o=>{ if(!o.isMesh||!o.geometry) return; const t=o.geometry.type; if((t==="CircleGeometry"||t==="RingGeometry")&&Math.abs(o.rotation.x+Math.PI/2)<.01&&o.position.y<.2) patch(o.material); }); }catch(e){} }
  let cs=0, cov=.5, gw=0;
  function tick(dt,indoor){ if(!on) return; U.uWind.value.x-=dt*2.6; U.uWind.value.y-=dt*1.1; if(U.uWind.value.x<-9000) U.uWind.value.set(0,0);
    const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; const w=(typeof WEATHER!=="undefined")?WEATHER.type:"clear";
    const tc=w==="clear"?.5:w==="gold"?.6:w==="wind"?.46:.36;            // 흐린 날은 구름이 더 많이 덮음
    const ts=indoor?0:clamp((d-.5)/.35,0,1)*(w==="storm"||w==="blizzard"?.3:w==="rain"||w==="snow"?.38:.46);
    const k=Math.min(1,dt*.8); cs+=(ts-cs)*k; cov+=(tc-cov)*k; U.uCS.value=cs; U.uCov.value=cov;
    U.uRich.value=indoor?0:clamp((d-.36)/.4,0,1);   // 밤엔 원래 색(너무 어두워지지 않게)
    const gt=indoor||!HIGH()?0:(w==="rain"||w==="storm"?.55:w==="wind"||w==="blizzard"?1:.85); gw+=(gt-gw)*k; U.uGW.value=gw; }
  return {tick,U,on,patch};
})();
</script>
