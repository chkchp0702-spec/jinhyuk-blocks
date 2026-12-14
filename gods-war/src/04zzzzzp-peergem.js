<script>
/* ================= v256: 💎 친구 이름표 레벨 배지 옆에 낀 무기 등급 보석 (모습만) =================
   함께하는 친구(PEERS) 이름표의 레벨 배지 바로 옆에 작은 마름모 보석이 붙음 — 친구가 낀 무기 등급 색
   (일반 회색 · 희귀 파랑 · 영웅 보라 · 신화 금빛). 영웅·신화는 은은한 빛 번짐. 무기 없으면 안 붙음.
   친구가 이미 보내는 st 메시지의 w(무기 등급)만 읽음 — 05-net.js 메시지 형식·규칙 그대로, 글자(html)만 바꿔 그리기 호출 0. */
(function(){
  if(typeof placeLabel!=="function"||typeof RAR==="undefined") return;
  const _pl=placeLabel;
  placeLabel=function(el,x,y,z,html){
    if(html!==undefined&&el&&el.__pb){ const o=el.__pb, w=o.w|0;
      if(o.w>=0&&w<RAR.length){ const gem=`<i class="pwg g${w}" style="--wc:${RAR[w].c}" title="${RAR[w].n} 무기"></i>`;
        const m=/Lv\.\d+<\/b>/.exec(html); // 이 감싸기가 바깥 → 04zzzzzn 레벨 배지로 바뀌기 전 글자에 끼워 넣음(배지 바로 뒤에 붙게 됨)
        if(m){ const e=m.index+m[0].length; html=html.slice(0,e)+gem+html.slice(e); } } }
    return _pl.call(this,el,x,y,z,html); };
})();
</script>
