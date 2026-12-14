<script>
/* ================= v258: 괴물 연속 처치(킬 스트릭) 금빛 글씨 (모습만 — 경험치·금화·규칙 그대로) =================
   괴물을 쓰러뜨리고 4초 안에 또 쓰러뜨리면 연속이 이어짐. 3마리부터 오른쪽 위(미궁 버튼 아래, 기술 버튼 위 한 줄)에
   「3연속!」 큰 글씨가 톡 튀어나옴 — 3~4 금빛 · 5~9 주황 불꽃 · 10 이상 보라·무지개. 숫자 오를 때마다 다시 튐,
   1.8초 뒤 스르르 사라짐. 단계 오를 때 짧은 '딩' 소리. DOM 한 개, CSS 한 번만 도는 애니메이션(무한 없음). */
const KSTREAK=(()=>{
  if(typeof killMob!=="function") return {};
  const css=document.createElement("style"); css.textContent=`
  #kstr{position:fixed;z-index:6;right:calc(max(10px,env(safe-area-inset-right)) + 146px);top:calc(max(6px,env(safe-area-inset-top)) + 150px);pointer-events:none;display:flex;align-items:baseline;gap:5px;flex-direction:row;opacity:0;transition:opacity .35s;font-family:inherit;white-space:nowrap}
  #kstr.on{opacity:1}
  #kstr b{display:block;order:2;font-size:30px;font-weight:900;letter-spacing:1px;line-height:1;color:#ffe27a;background:linear-gradient(180deg,#fff7c8 0%,#ffd84a 45%,#e8932a 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #5a2e08) drop-shadow(0 0 6px rgba(255,190,60,.55));transform-origin:100% 60%}
  #kstr i{display:block;order:1;font-style:normal;font-size:11px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000,0 0 4px rgba(0,0,0,.6);letter-spacing:2px}
  #kstr.t2 b{background-image:linear-gradient(180deg,#fff2c0 0%,#ff9a3a 45%,#d8321c 100%);filter:drop-shadow(0 2px 0 #4a1006) drop-shadow(0 0 8px rgba(255,110,40,.7))}
  #kstr.t3 b{background-image:linear-gradient(90deg,#ff8af0,#b48cff,#7fd8ff,#9dffb8,#ffe27a);filter:drop-shadow(0 2px 0 #2a0b48) drop-shadow(0 0 9px rgba(200,120,255,.8))}
  #kstr.pop b{animation:kstrPop .42s cubic-bezier(.2,1.6,.4,1)}
  #kstr.up i{animation:kstrUp .6s ease-out}
  @keyframes kstrPop{0%{transform:scale(1.9) rotate(-6deg);opacity:.2}55%{transform:scale(.92) rotate(2deg);opacity:1}100%{transform:scale(1) rotate(0)}}
  @keyframes kstrUp{0%{transform:translateY(6px);opacity:0}100%{transform:none;opacity:1}}
  @media (orientation:portrait){#kstr{right:14px;top:42%;flex-direction:column;align-items:flex-end}#kstr i{order:3}}
  @media (max-height:340px){#kstr b{font-size:24px}}`; document.head.appendChild(css);
  const el=document.createElement("div"); el.id="kstr"; el.innerHTML="<b></b><i></i>"; document.body.appendChild(el);
  const nb=el.querySelector("b"), ni=el.querySelector("i");
  const NAMES=["","","","연속 처치","연속 처치","불타는 연속!","불타는 연속!","불타는 연속!","불타는 연속!","불타는 연속!"];
  let n=0, last=-99, hideT=0, tier=0;
  function now(){ return performance.now()/1000; }
  function tierOf(k){ return k>=10?3:k>=5?2:k>=3?1:0; }
  function show(){ const t=tierOf(n); nb.textContent=n+"연속!"; ni.textContent=n>=10?"전설의 사냥꾼!":(NAMES[n]||"연속 처치");
    el.classList.remove("t2","t3","pop","up"); if(t>=2) el.classList.add("t"+t); void el.offsetWidth; el.classList.add("on","pop"); if(t!==tier) el.classList.add("up");
    if(t>tier){ try{ const f=[0,784,988,1175][t]; tone(f,.09,"triangle",0,.05); tone(f*1.26,.12,"triangle",.07,.05); if(t===3) tone(f*1.5,.16,"sine",.14,.05); }catch(e){} }
    tier=t; hideT=1.8; }
  const _km=killMob; killMob=function(m){ const r=_km.apply(this,arguments);
    try{ if(!m||m.titan||(typeof P!=="undefined"&&P.dead)) return r; const t=now(); if(t-last<=4) n++; else n=1; last=t; if(n>=3) show(); }catch(e){}
    return r; };
  XTICK.push(dt=>{ if(hideT>0){ hideT-=dt; if(hideT<=0){ el.classList.remove("on"); tier=0; } } if(n&&now()-last>4){ n=0; } });
  return {get n(){ return n; }, show};
})();
</script>
