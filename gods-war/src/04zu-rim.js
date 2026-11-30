<script>
/* ================= v101 그래픽: 내 캐릭터 림라이트(가장자리 빛) — 배경 속에서 또렷이 · 그래픽 높음만(절약 모드도 내 캐릭터 한 명뿐이라 가벼움) =================
   내 캐릭터 재질만 한 번 복사해(다른 사람·괴물은 그대로) 화면 바깥쪽을 향한 가장자리에 은은한 빛을 더함. 빛·그림자·그리기 호출 늘지 않음.
   v195: 해 질 녘(노을 시간)에는 해가 있는 쪽 가장자리가 진한 금빛으로 타오름 — 내 캐릭터 + 가까운 괴물·친구(그래픽 높음만).
   괴물·친구는 노을 때만 붙이고, 노을이 아니면 세기 0(셰이더만 남고 빛 없음). 그리기 호출·빛 개수 그대로. */
const RIM=(function(){
  const SUNV={value:new THREE.Vector3(0,0,1)}, WETV={value:0}, WSKY={value:new THREE.Color(.7,.8,.95)};   // v200: 비 오면 몸이 젖어 반짝
  const U={rimCol:{value:new THREE.Color(0xfff0c8)},rimStr:{value:.5},rimSun:SUNV,rimSunK:{value:0},rimWet:WETV,rimSky:WSKY};
  const U2={rimCol:{value:new THREE.Color(0xffa040)},rimStr:{value:0},rimSun:SUNV,rimSunK:{value:1},rimWet:WETV,rimSky:WSKY};   // 괴물·친구용(노을만)
  const CACHE=new Map(); let lastP=null, n=0, ss=0;
  function ok(m){ return !!m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial)&&!m.transparent; }
  function on(){ try{ return HIGH(); }catch(e){ return false; } }
  function build(m,UU,tag){ const c=m.clone(); c._rim=tag; c.userData.rim=true; const prev=m.onBeforeCompile;
    c.onBeforeCompile=function(sh,r){ if(prev) try{ prev.call(this,sh,r); }catch(e){}
      sh.uniforms.rimCol=UU.rimCol; sh.uniforms.rimStr=UU.rimStr; sh.uniforms.rimSun=UU.rimSun; sh.uniforms.rimSunK=UU.rimSunK; sh.uniforms.rimWet=UU.rimWet; sh.uniforms.rimSky=UU.rimSky;
      sh.vertexShader="varying vec3 vRimN;\nvarying vec3 vRimV;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\nvRimN=normalize(transformedNormal); vRimV=-mvPosition.xyz;");
      sh.fragmentShader="varying vec3 vRimN;\nvarying vec3 vRimV;\nuniform vec3 rimCol;\nuniform float rimStr;\nuniform vec3 rimSun;\nuniform float rimSunK;\nuniform float rimWet;\nuniform vec3 rimSky;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n{ vec3 rn=normalize(vRimN); float rf=1.0-clamp(abs(dot(rn,normalize(vRimV))),0.0,1.0); float sd=mix(1.0,.45+1.3*max(0.0,dot(rn,rimSun)),rimSunK); totalEmissiveRadiance+=rimCol*(smoothstep(.38,1.0,rf)*rimStr*sd); }\nif(rimWet>.001){ vec3 wn=normalize(vRimN), wv=normalize(vRimV); float wf=pow(1.0-clamp(abs(dot(wn,wv)),0.0,1.0),3.0); float wt=smoothstep(.15,.85,wn.y); float wsp=pow(max(dot(wn,normalize(rimSun+wv)),0.0),48.0); float wd=fract(sin(dot(floor(vRimV*30.0),vec3(12.9898,78.233,37.719)))*43758.5453); float wdr=step(.955,wd)*wt; diffuseColor.rgb*=1.0-.2*rimWet;\n#ifdef STANDARD\nroughnessFactor=mix(roughnessFactor,.28,rimWet*.75);\n#endif\n totalEmissiveRadiance+=rimSky*rimWet*(wf*.42+wt*.07)+vec3(1.0)*rimWet*(wsp*wt*.55+wdr*.45); }"); };
    c.customProgramCacheKey=function(){ return "rim3"+(m.customProgramCacheKey?m.customProgramCacheKey():""); };
    return c; }
  function rimMat(m){ if(!m||!ok(m)||m._rim) return m; let c=CACHE.get(m); if(c) return c; c=build(m,U,1); CACHE.set(m,c); return c; }
  function apply(){ if(typeof player==="undefined"||!player) return; player.traverse(o=>{ if(!o.isMesh||!o.material) return;
      if(Array.isArray(o.material)){ if(o.material.some(x=>x&&ok(x)&&!x._rim)) o.material=o.material.map(rimMat); }
      else if(ok(o.material)&&!o.material._rim) o.material=rimMat(o.material); }); }
  /* 괴물·친구: 메시마다 따로 복사(맞을 때 하얗게 번쩍 hitTint 가 메시별 재질을 씀) */
  function applyOther(root){ if(!root||root._hfk>0) return; let ch=false;
    root.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)||o.userData.outline) return; const m=o.material; if(!ok(m)||m._rim) return;
      o.material=build(m,U2,2); o._hfOwn=1; ch=true; });
    if(ch) root._hf=null; }
  function others(){ try{ for(const m of mobs){ if(m.dead||!m.mesh||!m.mesh.visible) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>45) continue; applyOther(m.mesh); }
      for(const id in PEERS){ const o=PEERS[id]; if(o&&o.mesh&&!o.dead&&Math.hypot(o.x-P.x,o.z-P.z)<45) applyOther(o.mesh); } }catch(e){} }
  /* 노을 세기: 03b-visual.js dayNight 와 같은 시계(8분) */
  function sunset(){ if(RIM.force!=null) return RIM.force; const t=((Date.now()/1000)%DAY.len)/DAY.len; const e=Math.sin(t*Math.PI*2); return Math.max(0,Math.min(1,1-Math.abs(e)*3.2))*(e>-.25?1:0); }
  const TINT=new THREE.Color(), WARM=new THREE.Color(0xffe6b0), MOON=new THREE.Color(0xa8c8ff), GOLD=new THREE.Color(0xff9a3a);
  function tick(){ if(!on()) return; try{
      if(player!==lastP||(++n%3===0)){ lastP=player; apply(); }
      ss=(typeof started!=="undefined"&&started)?sunset():0;
      const inside=(typeof DUN!=="undefined"&&DUN&&DUN.on)||(typeof CV!=="undefined"&&CV&&CV.on);
      if(inside) ss=0;
      const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1;            // 밤(어두움)일수록 달빛 파랑·조금 더 진하게
      const k=Math.max(0,Math.min(1,(1-d)/.6));
      TINT.copy(WARM).lerp(MOON,k); try{ const R=RM(); if(R&&R.c1) TINT.lerp(new THREE.Color(R.c1),.3); }catch(e){}
      TINT.lerp(GOLD,ss*.85);
      const dy=document.body.classList.contains("dying")?.3:1;
      U.rimCol.value.copy(TINT); U.rimStr.value=(.75+.35*k+1.1*ss)*dy; U.rimSunK.value=ss;
      U2.rimCol.value.copy(GOLD); U2.rimStr.value=2.1*ss*dy;
      let wt=0; try{ wt=(typeof WETG!=="undefined"&&WETG.on)?WETG.wet:0; }catch(e){} if(inside) wt=0; if(RIM.forceWet!=null) wt=RIM.forceWet; WETV.value=wt;
      if(wt>.01){ try{ WSKY.value.copy(SKY.bot).lerp(SKY.top,.35).lerp(new THREE.Color(1,1,1),.25); if(WEATHER.type==="gold") WSKY.value.lerp(new THREE.Color(1,.8,.35),.6); }catch(e){} }
      if(ss>.04||wt>.04) others();
    }catch(e){} }
  /* 해 방향은 카메라가 돌 때마다 바뀌므로 매 장(아주 가벼움) */
  const _v=new THREE.Vector3();
  function frame(){ if(!ss&&!WETV.value) return; try{ _v.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse); SUNV.value.copy(_v); }catch(e){} }
  if(typeof XTICK!=="undefined") XTICK.push(frame);
  setInterval(tick,400);
  return {U,U2,apply,tick,force:null,forceWet:null,get ss(){ return ss; }};
})();
</script>
