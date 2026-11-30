<script>
/* ================= v198: 수도 광장 신들(NPC)이 가만히 있을 때 손짓·몸 돌림 =================
   지금은 멈추면 그냥 서 있기만 함 → 멈춰 있는 동안 가끔 손 흔들기·환호·마법 부리기·방패 자세 같은
   짧은 몸짓을 하고, 내가 가까이(6~14칸) 오면 몸을 스르르 내 쪽으로 돌려 바라봄(6칸 안은 원래처럼 바로 봄).
   손 흔들 땐 머리 위에 작은 👋 말풍선이 잠깐 톡.
   그리기 호출 0(말풍선은 이미 있는 이름표 글자 앞에 붙임), PointLight 없음. 25칸 안 신들만, 절약 모드는 몸짓 간격 2배.
   모습만 — 신들이 걷는 길·말·위치 규칙 그대로. */
const NPCIDLE=(()=>{
  const WANT=["Interact","Cheer","Ranged_Magic_Spellcasting","Ranged_Magic_Summon","Melee_Block"];
  const WAVE={Interact:1,Cheer:1};
  function avail(g){ const A=g.userData.gl&&g.userData.gl.actions; if(!A) return []; const al=g.userData.gl.alias||{}; return WANT.filter(n=>A[n]||(al[n]&&A[al[n]])); }
  // 이름표 앞에 👋 붙이기: placeLabel 을 감싸서 NPC 이름표일 때만(글자 바뀔 때만 DOM 은 원래 placeLabel 이 처리)
  if(typeof placeLabel==="function"){ const _pl=placeLabel; placeLabel=function(el,x,y,z,html){ if(el&&el._wave&&performance.now()<el._wave&&typeof html==="string") html='<span class="bub">👋</span>'+html; return _pl(el,x,y,z,html); }; }
  function tick(dt){ if(typeof NPCS==="undefined"||!NPCS.length||typeof started==="undefined"||!started) return;
    const eco=typeof ECO==="function"&&ECO(), now=performance.now();
    for(const o of NPCS){ if(!o.mesh||!o.mesh.parent) continue; const d=Math.hypot(o.x-P.x,o.z-P.z); if(d>25) continue;
      const moving=o.tx!=null&&Math.hypot(o.tx-o.x,o.tz-o.z)>.6;
      if(o._gT==null) o._gT=2+Math.random()*4;
      if(moving){ o._gT=Math.max(o._gT,1.2); continue; }
      // 몸 돌림: 6~14칸이면 부드럽게 나를 봄
      if(d>=6&&d<14){ const want=Math.atan2(P.x-o.x,P.z-o.z); let dr=want-o.mesh.rotation.y; while(dr>Math.PI) dr-=Math.PI*2; while(dr<-Math.PI) dr+=Math.PI*2; o.mesh.rotation.y+=dr*Math.min(1,dt*3); }
      o._gT-=dt; if(o._gT>0) continue;
      o._gT=(eco?2:1)*(4+Math.random()*5);
      if(o.say>0||(o.t!=null&&o.t<2.2)) continue;      // 곧 걸어갈 참이면 몸짓 안 함(미끄러짐 방지)
      const g=o.mesh, L=avail(g); if(!L.length) continue;
      const near=d<14; let nm;
      if(near&&L.some(n=>WAVE[n])&&Math.random()<.6){ const w=L.filter(n=>WAVE[n]); nm=w[(Math.random()*w.length)|0]; if(o.lbl) o.lbl._wave=now+1600; }
      else nm=L[(Math.random()*L.length)|0];
      try{ playAnim(g,nm,true,.2); }catch(e){} } }
  if(typeof XTICK!=="undefined") XTICK.push(tick);
  return {tick,avail};
})();
</script>
