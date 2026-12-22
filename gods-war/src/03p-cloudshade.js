<script>
/* v63: 구름 그림자 — 큰 구름 그늘이 땅 위를 천천히 흘러감(그래픽 높음만 · 절약 모드는 단순 무늬, 땅 셰이더 안에서 계산 → 그리기 호출·폴리곤 그대로).
   해가 비추는 빛(직사광)만 가리므로 하늘빛은 남아 자연스럽고, 밤·던전·집 안에선 꺼짐. 흐린 날씨면 구름이 더 많아짐. */
const CLOUDSHADE=(function(){
  const U={uRd:{value:(()=>{ const a=[]; try{ for(const rg of REGIONS){ if(!rg.cap||a.length>=4) continue; const L=Math.hypot(rg.x,rg.z); a.push(new THREE.Vector4(rg.x/L,rg.z/L,L,(REGIONS[12].r||62)-4)); } }catch(e){} while(a.length<4) a.push(new THREE.Vector4(1,0,0,0)); return a; })()},uCS:{value:0},uCov:{value:.5},uWind:{value:new THREE.Vector2(0,0)},uGW:{value:0},uGD:{value:1},uRdWet:{value:0},uRich:GRASSP.r,uGT:TIME};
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
/* v280 가까운 땅 세밀한 결: 풀밭=짧은 풀잎 자국·토끼풀, 눈밭=바람이 깎은 눈결·푸른 패임, 흙·모래=잔물결·자갈. 종류는 땅 색으로 저절로 고름(길·모래·눈이 섞인 곳도 자연스럽게).
   먼 곳(한 점이 넓은 땅을 덮는 곳)은 계산을 건너뜀 → 깜박임 없음·휴대폰 부담 적음 */
float gdS(vec2 f,float a,float L,float w){ vec2 d=vec2(sin(a),-cos(a)); float t=clamp(dot(f,d),0.,L), k=t/L; float e=length(f-d*t)+k*k*.012; return (1.-smoothstep(w*(1.-k)*.55,w*(1.-k)+.016,e))*(.35+.65*k); }
/* 풀포기 하나 = 밑에서 부채꼴로 벌어진 잎 3장(밑은 어둡고 끝은 밝게) */
vec2 gdTuft(vec2 p,float s){ p*=s; float ro=floor(p.y); p.x+=csH(vec2(ro,5.))*7.; vec2 i=floor(p), f=fract(p)-.5; float h=csH(i), h2=fract(h*57.31); f-=vec2(h2-.5,fract(h*91.7)-.5)*.34; f.y-=.16; float a=(h-.5)*.5;
 float v=max(max(gdS(f,a,.4,.05),gdS(f,a-.62-.2*h2,.31,.045)),gdS(f,a+.58+.2*h,.33,.045)); float sh=1.-smoothstep(.02,.17,length(f*vec2(.8,1.7))); float o=step(.3,h2); return vec2(v,sh)*o; }
float gdPeb(vec2 w,float s,float dens,out float sh){ vec2 p=w*s, i=floor(p), f=fract(p)-.5; float h=csH(i+3.7), h2=fract(h*71.3); sh=0.; if(h>dens) return 0.; vec2 o=vec2(h2-.5,fract(h*131.9)-.5)*.4; float r=.13+.16*h2; vec2 q=(f-o)*vec2(1.,1.25+.3*h2);
 float b=1.-smoothstep(r*.86,r,length(q)); sh=(1.-smoothstep(r*.7,r*1.35,length(q-vec2(-.05,.07))))*(1.-b); return b*(.72+.5*clamp(dot(q/r,vec2(.5,-.7))+.35,0.,1.)); }
/* v291 큰길(세계 중심 → 네 수도 흙길) 가까이 볼 때: 마차 바퀴 자국 두 줄(눌린 홈 + 밝은 둑) + 군데군데 오가는 발자국. 길 자리는 03-core.js colAt 의 road 와 같은 식 */
uniform vec4 uRd[4]; uniform float uRdWet;
vec3 roadMarks(vec3 o,vec2 w){ for(int i=0;i<4;i++){ vec4 R=uRd[i]; if(R.z<1.) continue; vec2 u=R.xy; float t=dot(w,u); if(t<R.w||t>R.z) continue;
  float s=dot(w,vec2(-u.y,u.x)); if(abs(s)>3.8) continue; float fi=float(i);
  float k=smoothstep(R.w,R.w+8.,t)*smoothstep(R.z,R.z-12.,t)*(1.-smoothstep(2.9,3.7,abs(s)));
  float sw=s+(csN(vec2(t*.07,fi*3.1))-.5)*.6;
  float rk=smoothstep(.22,.42,csN(vec2(t*.11,fi*7.3+2.)));
  float e=abs(abs(sw)-2.15); float groove=(1.-smoothstep(.12,.3,e))*rk, bank=smoothstep(.22,.31,e)*(1.-smoothstep(.33,.5,e))*rk;
  float tr=fract(t*2.6+csN(vec2(t*.4,fi))*1.5); float tread=.85+.15*step(.5,tr);
  o*=1.-groove*.6*k*tread; o=mix(o,o*1.22+vec3(.06),bank*.75*k);   /* v292: 홈·둑 더 진하게 */
  if(uRdWet>.01){ float pd=groove*k*uRdWet*smoothstep(.3,.52,csN(vec2(t*.21,fi*4.7+9.)));   /* v292 비 온 날 홈에 고인 빗물: 하늘빛 윤기 + 반짝 */
   vec3 sky=mix(vec3(.2,.25,.33),vec3(.86,.91,1.),smoothstep(.35,.75,csN(vec2(t*.9,s*2.)+vec2(uGT*.05,0.)))); o=mix(o,sky*(.8+.2*csN(w*2.3+uGT*.15)),min(1.,pd*1.15));
   float gl=smoothstep(.78,.95,csN(w*3.1+vec2(uGT*.35,-uGT*.21))); o+=vec3(.95,.97,1.)*gl*pd*.9;
   float rr=fract(csH(floor(w*1.3))+uGT*.9); o+=vec3(.5)*pd*(1.-smoothstep(0.,.08,abs(length(fract(w*1.3)-.5)-rr*.45)))*(1.-rr)*.6; }
  float fk=floor(t/.62), sd=mod(fk,2.)*2.-1.; float walk=step(.5,csN(vec2(t*.05,fi*5.+fk*.0))); float lane=sign(s+.001)*1.62; vec2 fp=vec2((fract(t/.62)-.5)*.62,s-lane-sd*.17-(csN(vec2(fk*.3,fi))-.5)*.25);
  float fe=length(fp*vec2(1./.15,1./.075)); float foot=(1.-smoothstep(.7,1.,fe))*walk;
  float heel=1.-smoothstep(.0,.6,length((fp-vec2(-.08,0.))*vec2(1./.07,1./.06)));
  o*=1.-(foot*.45+heel*.16*walk)*k; }
 return o; }
uniform float uGD;
vec3 groundDetail(vec3 c,vec2 w,float px){ float fd=uGD*(1.-smoothstep(.04,.11,px)); if(fd<.01) return c;
 float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)); float gk=smoothstep(-.06,.1,(c.g-c.r)/max(.001,mx)), sat=smoothstep(.12,.3,(mx-mn)/max(.001,mx)); gk*=sat;
 float sand=sat*(1.-gk), snow=1.-sat; vec3 o=c; float n1=csN(w*1.7), n2=csN(w*5.3+4.1);
 o*=.9+.2*n2;
 if(gk>.02){ float pt=smoothstep(.46,.54,n1*.7+n2*.3); vec3 g=c*mix(vec3(.7,.78,.66),vec3(1.02,1.02,.92),pt); float th=.4+.6*smoothstep(.3,.6,csN(w*.5+13.));
  vec2 b2=gdTuft(w+vec2(.37,.21),1.05), b1=gdTuft(w,.62);
  g*=1.-.34*b2.y*th; g=mix(g,c*mix(vec3(.62,.76,.5),vec3(1.12,1.22,.66),b2.x),smoothstep(0.,.35,b2.x)*th*.85);
  g*=1.-.42*b1.y*th; g=mix(g,c*mix(vec3(.6,.75,.45),vec3(1.5,1.5,.8),b1.x),smoothstep(0.,.35,b1.x)*th*.95);
  vec2 cp=w*.75, ci=floor(cp), cf=fract(cp)-.5; float ch=csH(ci+11.3); if(ch<.2*smoothstep(.35,.6,csN(w*.2+2.))){ cf-=vec2(fract(ch*317.)-.5,fract(ch*711.)-.5)*.5; float an=atan(cf.y,cf.x), l=length(cf), pr=.13*(.72+.28*cos(an*5.)); g*=1.-.35*(1.-smoothstep(.1,.17,length(cf-vec2(-.02,.03)))); float pe=1.-smoothstep(pr-.015,pr+.012,l); g=mix(g,mix(vec3(.9,.9,.86),vec3(.95,.5,.6),step(.1,ch)),pe); g=mix(g,vec3(.9,.55,.06),1.-smoothstep(.03,.045,l)); }
  o=mix(o,g,gk); }
 if(sand>.02){ float wv=sin((w.x*.5+w.y*.86)*5.2+csN(w*.45)*8.); float rp=smoothstep(-.4,1.,wv)*smoothstep(.3,.62,csN(w*.31+6.)); vec3 g=c*(.84+.2*n2+.1*n1); g=mix(g,c*vec3(1.32,1.24,1.06),rp*.75); g*=1.-.38*smoothstep(.1,-.8,wv)*smoothstep(.3,.62,csN(w*.31+6.));
  float s1,s2; float p1=gdPeb(w,.75,.42*smoothstep(.35,.65,csN(w*.4+9.)),s1), p2=gdPeb(w+5.1,1.7,.26,s2); float tn=csH(floor(w*.75)); vec3 pc=mix(vec3(.34,.29,.25),vec3(.5,.43,.35),tn);
  g*=1.-.42*max(s1,s2*.7); g=mix(g,pc*p1,step(.01,p1)*.95); g=mix(g,pc*1.1*p2,step(.01,p2)*.8); o=mix(o,g,sand); }
 if(snow>.02){ float e=.2; vec2 q=vec2(w.x*.4+w.y*.15,w.y*1.1-w.x*.28); float h0=csN(q*1.5)+.12*n2, h1=csN((q+vec2(e*.4,-e*1.2))*1.5)+.12*csN((w+vec2(e*.5,-e))*5.3+4.1); float sl=clamp((h0-h1)*3.6,-1.,1.);
  vec3 g=c*(sl>0.?mix(vec3(1.),vec3(1.12,1.1,1.06),sl):mix(vec3(1.),vec3(.5,.66,.92),-sl)); g*=mix(vec3(.9,.95,1.02),vec3(1.),smoothstep(.2,.55,n1)); o=mix(o,g,snow); }
 o=roadMarks(o,w);
 return mix(c,o,fd); }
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
      sh.fragmentShader=(lite?"#define CS_LITE\n":"")+GL+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb=windBand("+(plz?"diffuseColor.rgb*mix(vec3(1.),vec3(.8,.775,.74),uRich*smoothstep(.35,.8,diffuseColor.b))":"groundDetail(richGround(diffuseColor.rgb,vCW),vCW,max(length(dFdx(vCW)),length(dFdy(vCW))*.6))")+",vCW);").replace("#include <aomap_fragment>","{ float cs=cloudShade(vCW); reflectedLight.directDiffuse*=cs; reflectedLight.directSpecular*=cs; }\n#include <aomap_fragment>"); };
    m.customProgramCacheKey=function(){ return "cs6"+(plz?"p":"")+(lite?"l":""); }; m.needsUpdate=true; }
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
    const gt=indoor||!HIGH()?0:(w==="rain"||w==="storm"?.55:w==="wind"||w==="blizzard"?1:.85); gw+=(gt-gw)*k; U.uGW.value=gw;
    U.uRdWet.value+=(((w==="rain"||w==="storm")&&!indoor?1:0)-U.uRdWet.value)*Math.min(1,dt*.25); }
  return {tick,U,on,patch};
})();
</script>
