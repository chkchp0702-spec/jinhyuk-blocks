<script>
/* ================= v281 안내 차례 세우기 =================
   안내 글씨·전투 배너·축하 큰 글씨·지역 이름이 한꺼번에 떠서 서로 덮고 캐릭터를 가리던 것 →
   ① 자리: 화면 위에 떠 있는 막대(보스·이벤트·전쟁·점령…)의 바로 아래로 저절로 비켜 섬(--sayY)
   ② 차례: 설명이 붙은 안내는 앞 안내를 1.5초쯤 읽은 뒤 하나씩. 내가 방금 누른 버튼의 대답과 짧은 한 줄 알림은 기다리지 않고 바로.
   줄은 최대 5개, 12초 넘게 밀린 것은 버림(늦은 소식). 글 내용·규칙은 그대로, 보이는 차례만. 자리 재기는 뜰 때와 0.5초마다 한 번(매 장 안 잼). */
const SAYQ=(()=>{
  const Q=[]; let cur=null, shown=99, warT=0, tapAt=-9999, my=0, y=84, last="";
  const BARS=["bossbar","warbar","evbar","ekBar","giBar","lgband","lvbar","mtBar","mtbar","okBar","shBar","twBar","capbar","arHud","pgHud","wtac","csHud"];
  const _toast=toast, root=document.documentElement;
  const lvOn=()=>LVFX.bt!=null, victOn=()=>{ const v=document.getElementById("vict"); return !!(v&&v.classList.contains("on")); };
  const toastOn=()=>toastT>0;
  function place(){ let b=0; const lim=innerHeight*.45;
    for(const id of BARS){ const e=document.getElementById(id); if(!e||e.hidden) continue; const r=e.getBoundingClientRect(); if(r.height<4||r.bottom>lim) continue; const c=getComputedStyle(e); if(c.visibility==="hidden"||+c.opacity<.1) continue; b=Math.max(b,r.bottom); }
    const base=innerWidth>innerHeight?12:Math.round(innerHeight*.365); y=Math.round(Math.max(base,b+10)); const s=y+"px"; if(s!==last){ last=s; root.style.setProperty("--sayY",s); } }
  /* 버튼을 눌러서 나온 대답인지(공격·기술·조이스틱 손짓은 빼고) */
  addEventListener("pointerdown",e=>{ const t=e.target; if(t&&t.closest&&t.closest("button,.mbtn,.row,#layers")&&!t.closest(".acts,#joy")) tapAt=performance.now(); },true);
  const now=()=>performance.now();
  function push(o,front){ if(Q.some(q=>q.a===o.a&&q.b===o.b&&q.k===o.k)) return; o.at=o.at||now(); front?Q.unshift(o):Q.push(o); while(Q.length>5){ const i=Q.findIndex(q=>q.k==="t"); Q.splice(i<0?0:i,1); } }
  function say(o){ cur=o; shown=0; place(); my=1; try{ _toast(o.a,o.b,o.d); }finally{ my=0; } }
  toast=function(a,b,d){ const o={k:"t",a,b,d};
    if(cur&&toastOn()&&cur.a===a){ cur.b=b; return _toast(a,b,d); }                              // 같은 제목(숫자만 바뀜)은 그 자리에서
    const now_=!b||now()-tapAt<700||layerOpen||/처치!$/.test(a);   // 「○○ 처치!」는 06f 토벌 배너가 바로 받음
    if(!now_&&(lvOn()||victOn()||warT>0||Q.length||(toastOn()&&shown<1.5))){ push(o); return; }
    if(now_&&toastOn()&&cur&&cur.b&&shown<.9&&now()-(cur.at||now())<12000) push(cur,true);        // 읽기도 전에 밀려난 안내는 다시 차례로
    say(o); };
  /* 전투 배너: 축하 글씨·다른 배너가 끝난 뒤 */
  function war(a,b){ if(my) return false; if(lvOn()||victOn()||warT>0||(toastOn()&&shown<1)){ push({k:"w",a,b}); return true; } warGo(a,b); return true; }
  function warGo(a,b){ if(toastOn()){ toastT=0; $("toast").style.opacity=0; } place(); warT=2.6; WARFX.bannerNow(a,b); }
  /* 축하 큰 글씨: 토벌 배너가 떠 있으면 그 뒤에 */
  const _lb=lvBanner; let lvA=null;
  function lvGo(A){ const rb=$("rgban"); if(rb) rb.classList.remove("on"); place(); if(toastOn()&&cur&&cur.b){ if(shown<1.2) push(cur,true); toastT=0; $("toast").style.opacity=0; } if(warT>0){ warT=0; WARFX.ban.classList.remove("on"); } lvA=A; return _lb.apply(null,A); }
  const lvQ=(A,front)=>{ for(let i=Q.length;i--;) if(Q[i].k==="l"&&Q[i].a===A[0]) Q.splice(i,1); push({k:"l",a:A[0],b:A[1],A},front); };
  lvBanner=function(){ const A=[...arguments]; if(victOn()){ lvQ(A); return; } return lvGo(A); };
  /* 토벌 배너가 뜰 때 부름(06f) — 떠 있던 축하 글씨는 뒤로 미루고 자리를 비움 */
  function clearFor(){ if(lvOn()){ if(LVFX.bt<2.2&&lvA) lvQ(lvA,true); LVFX.bt=99; tickLvBanner(0); } const rb=$("rgban"); if(rb) rb.classList.remove("on"); if(warT>0){ warT=0; WARFX.ban.classList.remove("on"); } }
  let pt=0; function tick(dt){ shown+=dt; if(warT>0) warT-=dt; pt-=dt; if(pt<=0&&(toastOn()||lvOn()||warT>0||Q.length)){ pt=.5; place(); }
    if(!Q.length||lvOn()||victOn()||warT>0) return; if(toastOn()&&shown<1.5) return; const rb=$("rgban"); if(rb&&rb.classList.contains("on")) return;
    let o; while((o=Q.shift())&&now()-o.at>12000); if(!o) return; if(o.k==="w"){ if(WAR.cur) warGo(o.a,o.b); } else if(o.k==="l") lvGo(o.A); else say({...o,d:Math.min(o.d||1.8,Q.length?2:3)}); }
  XTICK.push(tick); addEventListener("resize",()=>{ pt=0; }); place();
  return {war,place,clearFor,warOn:()=>warT>0,busy:()=>warT>0||victOn(),get y(){ return y; },Q};
})();
</script>
