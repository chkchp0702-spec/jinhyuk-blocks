<script>
/* ================= v320 그래픽: 보스·현상수배 마무리 치명타 — 큰 집중선 + 흑백 번쩍 =================
   보스(현상수배 포함, 거대 보스·전쟁 제외)를 쓰러뜨린 마지막 한 방이 치명타면:
   ① v319 집중선이 더 길고(0.55초) 촘촘하고 진한 금빛으로 쓰러진 보스 쪽에 몰려듦
   ② 3D 화면이 0.12초 흑백(대비 높게) → 다시 색이 «확» 돌아옴 (만화 컷 느낌), 쿵 울림.
   치명타가 아니어도 보스 마무리엔 큰 집중선만(흑백 없음). 모습만(데미지·확률·보상 그대로).
   그리기: 집중선 화면 판 1장을 0.55초만. 흑백은 캔버스 CSS filter 0.12초(겹 div 없음). PointLight 없음. */
(function(){ if(typeof CRITLINES==="undefined"||!CRITLINES.mesh||typeof damageMob!=="function") return;
  const mat=CRITLINES.mesh.material, U=mat.uniforms;
  // 큰 집중선: 길이·굵기·색을 uBig 으로 키움
  U.uBig={value:0};
  mat.fragmentShader=mat.fragmentShader.replace("uniform float uN;","uniform float uN; uniform float uBig;")
    .replace("float on=step(.45,h(id));","float on=step(mix(.45,.22,uBig),h(id));")
    .replace("float w=.10+.30*h(id+7.);","float w=(.10+.30*h(id+7.))*(1.+.45*uBig);")
    .replace("mix(1.9,.42+.35*h(id+3.)","mix(1.9,mix(.42,.24,uBig)+.35*h(id+3.)")
    .replace("mix(vec3(1.,.86,.4),vec3(1.),.6+.4*h(id+11.))","mix(vec3(1.,.78,.25),vec3(1.),mix(.6,.25,uBig)+.4*h(id+11.))");
  mat.needsUpdate=true;
  const cv=renderer.domElement; let gT=0, bigT=0; const _v=new THREE.Vector3(), _s=new THREE.Vector2();
  const _dm=damageMob;
  damageMob=function(m,dmg,crit){ const alive=m&&m.hp>0; const r=_dm.apply(this,arguments);
    try{ if(alive&&m.boss&&!m.titan&&!m.war&&m.hp<=0&&!P.dead&&Math.hypot(m.x-P.x,m.z-P.z)<30) big(m,!!crit); }catch(e){} return r; };
  function big(m,crit){ const y=(m.mesh&&m.mesh.position?m.mesh.position.y:0)+1.6*(m.scale||1);
    // v319 fire 의 0.7초 쿨을 피해서 직접 터뜨림
    _v.set(m.x,y,m.z).project(camera); if(_v.z>1) return;
    U.uC.value.set(Math.max(-.8,Math.min(.8,_v.x)),Math.max(-.8,Math.min(.8,_v.y)));
    try{ renderer.getDrawingBufferSize(_s); U.uRes.value.copy(_s); }catch(e){}
    U.uSeed.value=Math.random()*100; U.uT.value=0; CRITLINES.mesh.visible=true;
    U.uBig.value=1; U.uN.value=(typeof ECO==="function"&&ECO())?64:96; bigT=.55;
    if(crit){ gT=.12; cv.style.filter="grayscale(1) contrast(1.55) brightness(1.12)"; try{ tone(110,.22,"sawtooth",0,.16); tone(880,.08,"square",.02,.07); }catch(e){} try{ buzz(40); }catch(e){} } }
  // 큰 집중선은 시간을 늘려서 그림(v319 tick 은 0.34초에 끄므로 그 뒤를 이어서)
  XTICK.push(dt=>{
    if(gT>0){ gT-=dt; if(gT<=0) cv.style.filter=""; }
    if(bigT>0){ bigT-=dt; const k=1-bigT/.55; U.uT.value=Math.min(1,k); CRITLINES.mesh.visible=bigT>0; if(bigT<=0){ U.uBig.value=0; } }
  });
})();
</script>
