<script>
/* ================= v254: 🏅 친구 머리 위 이름표에도 레벨 등급 배지 (모습만) =================
   함께하는 친구(PEERS)·쉬는 친구(💤) 이름표의 「Lv.N」 을 v250 명부와 같은 등급 색 알약 배지로 바꿈
   (청동 · 은빛 · 황금 · 보라 영웅 · 무지개 전설, 새싹 계급은 초록). 황금 이상은 빛 번짐.
   placeLabel 을 감싸 글자(html)만 바꿈 — 05-net.js 메시지 형식·규칙 그대로, 그리기 호출 0, 애니메이션 없음. */
(function(){
  if(typeof placeLabel!=="function"||typeof ROSTERTIER==="undefined") return;
  const RE=/Lv\.(\d+)<\/b>/;
  const _pl=placeLabel;
  placeLabel=function(el,x,y,z,html){
    if(html!==undefined&&el&&(el.__pb||el.__gt)){ const m=RE.exec(html);
      if(m){ const lv=+m[1], t=ROSTERTIER.tier(lv), o=el.__pb, sprout=o?o.rank===0:/💤 🌱/.test(html);
        html=html.slice(0,m.index)+`</b><i class="plv t${sprout?0:t[3]}" style="--rc:${sprout?"#5fd07a":t[2]}">Lv.${lv}</i>`+html.slice(m.index+m[0].length).replace(/^\s*<b>\s*<\/b>/,""); } }
    return _pl.call(this,el,x,y,z,html); };
  XTICK.push(function(){ if(typeof GHOSTS!=="undefined") for(const id in GHOSTS){ const g=GHOSTS[id]; if(g&&g.lbl&&!g.lbl.__gt) g.lbl.__gt=1; } });
})();
</script>
