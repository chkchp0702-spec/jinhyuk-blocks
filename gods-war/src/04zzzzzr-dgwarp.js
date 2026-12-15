<script>
/* ================= v259: 미궁 층 바꿀 때 포털에 빨려드는 연출 (모습만 — 미궁 규칙·층 이동 그대로) =================
   신들의 미궁에 들어가거나 포털을 밟아 다음 층으로 갈 때 — 화면 가장자리에서 보라·세계 색 소용돌이가
   빙글 돌며 가운데로 조여들고, 빛줄기가 안쪽으로 빨려든 뒤 짧은 흰 번쩍 → 새 층이 열림.
   0.9초 동안만 있는 DOM 한 겹(끝나면 숨김), CSS 한 번만 도는 애니메이션(무한 없음), 그리기 호출 0. 휘익 소리. */
const DGWARP=(()=>{
  if(typeof dgFloor!=="function") return {};
  const css=document.createElement("style"); css.textContent=`
  #dgw{position:fixed;inset:0;z-index:7;pointer-events:none;display:none;overflow:hidden}
  #dgw.on{display:block}
  #dgw .sw{position:absolute;left:50%;top:50%;width:130vmax;height:130vmax;margin:-65vmax 0 0 -65vmax;will-change:transform;border-radius:50%;
    background:conic-gradient(from 0deg,var(--c1) 0deg,transparent 28deg,var(--c2) 60deg,transparent 95deg,var(--c1) 130deg,transparent 160deg,var(--c2) 190deg,transparent 225deg,var(--c1) 255deg,transparent 290deg,var(--c2) 320deg,transparent 350deg);
    -webkit-mask:radial-gradient(circle,transparent 0,transparent 14%,#000 30%,#000 56%,transparent 70%);mask:radial-gradient(circle,transparent 0,transparent 14%,#000 30%,#000 56%,transparent 70%);opacity:0}
  #dgw .sw.b{background:conic-gradient(from 45deg,transparent 0deg,var(--c3) 20deg,transparent 50deg,transparent 90deg,var(--c3) 110deg,transparent 140deg,transparent 180deg,var(--c3) 200deg,transparent 230deg,transparent 270deg,var(--c3) 290deg,transparent 320deg)}
  #dgw .rim{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 38%,var(--c4) 78%,#0a0418 100%);opacity:0}
  #dgw .fl{position:absolute;inset:0;background:radial-gradient(circle at center,#fff 0,rgba(255,255,255,.95) 30%,rgba(235,220,255,.7) 60%,rgba(200,170,255,0) 100%);opacity:0}
  #dgw.on .sw{animation:dgwSpin .9s cubic-bezier(.5,0,.75,.4) 1 forwards}
  #dgw.on .sw.b{animation:dgwSpin2 .9s cubic-bezier(.5,0,.75,.4) 1 forwards}
  #dgw.on .rim{animation:dgwRim .9s ease-in 1 forwards}
  #dgw.on .fl{animation:dgwFl .9s linear 1 forwards}
  @keyframes dgwSpin{0%{transform:rotate(0) scale(1.15);opacity:0}15%{opacity:.85}62%{opacity:.95}78%{transform:rotate(300deg) scale(.32);opacity:.9}100%{transform:rotate(380deg) scale(.15);opacity:0}}
  @keyframes dgwSpin2{0%{transform:rotate(0) scale(1.2);opacity:0}20%{opacity:.75}78%{transform:rotate(-260deg) scale(.4);opacity:.8}100%{transform:rotate(-330deg) scale(.2);opacity:0}}
  @keyframes dgwRim{0%{opacity:0}25%{opacity:.85}70%{opacity:1}100%{opacity:0}}
  @keyframes dgwFl{0%,62%{opacity:0}74%{opacity:1}100%{opacity:0}}
  body.eco #dgw .sw.b{display:none}`; document.head.appendChild(css);
  const el=document.createElement("div"); el.id="dgw"; el.innerHTML='<div class="rim"></div><div class="sw"></div><div class="sw b"></div><div class="fl"></div>'; document.body.appendChild(el);
  let hideT=0;
  function hex(n){ return "#"+("000000"+(n>>>0).toString(16)).slice(-6); }
  function play(glow){
    const g=hex(glow||0xb48cff);
    el.style.setProperty("--c1","rgba(150,80,255,.95)"); el.style.setProperty("--c2",g); el.style.setProperty("--c3","rgba(255,255,255,.55)"); el.style.setProperty("--c4","rgba(60,20,120,.85)");
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(hideT); hideT=setTimeout(()=>el.classList.remove("on"),950);
    try{ // 휘익 — 내려가는 소리 + 번쩍 '팅'
      tone(620,.32,"sawtooth",0,.025); tone(460,.3,"sine",.08,.04); tone(300,.3,"sine",.18,.04); tone(1320,.18,"triangle",.62,.04); tone(1760,.22,"sine",.68,.03);
    }catch(e){}
  }
  const _f=dgFloor;
  dgFloor=function(f){ try{ const F=DG.plan&&DG.plan.floors[f]; play(F?DG_THEME[F.realm].glow:0); }catch(e){} return _f.apply(this,arguments); };
  return {play};
})();
</script>
