<script>
/* ================= v201: 점령 중 진행 띠 (모습만) =================
   예전엔 「○○ 점령 중… 42%」가 화면 가운데 큰 글씨로 1%마다 다시 튀어나와 캐릭터를 가렸음.
   이제 화면 위 가운데 작은 금테 띠: 지역 이름 · 퍼센트 · 내 세계 색으로 차오르는 막대(끝에 하얀 반짝).
   점령 속도·규칙은 그대로(04-game.js tickTerritory 가 부르기만 함). 그리기 호출 0, 글씨는 바뀔 때만 고침. */
let capBar=null;
(function(){ let el=null, nm, pc, sm, f, last=-1, lastTxt="", lastSm=null, seen=0, on=false, lastRealm=-1;
  function make(){ el=document.createElement("div"); el.id="capbar"; el.innerHTML='<div class="t"><span class="n"></span><b class="p"></b></div><div class="tr"><i class="f"></i></div><small></small>';
    document.body.appendChild(el); nm=el.querySelector(".n"); pc=el.querySelector(".p"); sm=el.querySelector("small"); f=el.querySelector(".f"); }
  capBar=function(rg,prog,blocked){ if(!el) make(); seen=.25;
    if(!on){ on=true; el.classList.remove("done"); el.classList.toggle("war",!!($("warbar")&&!$("warbar").hidden)); el.classList.add("on"); }
    if(lastRealm!==G.realm){ lastRealm=G.realm; const R=REALMS[G.realm]||{}; el.style.setProperty("--cc",R.c1||"#ffb020"); el.style.setProperty("--cc2",R.c2||"#fff3b0"); el.style.setProperty("--cc3",R.a||"#b56a10"); }
    const t="⚑ "+rg.n+" 점령 중"; if(t!==lastTxt){ lastTxt=t; nm.textContent=t; }
    const p=Math.min(100,Math.round(prog*100)); if(p!==last){ last=p; pc.textContent=p+"%"; }
    f.style.transform="scaleX("+Math.min(1,Math.max(0,prog)).toFixed(3)+")";
    const s=blocked?"상대가 지키고 있어서 느려요 — 쫓아내면 빨라져요":""; if(s!==lastSm){ lastSm=s; sm.textContent=s; } };
  XTICK.push(dt=>{ if(!on) return; seen-=dt; if(seen>0) return; on=false; // 점령이 끝났거나 멈춤 → 띠 사라짐
    if(last>=99){ el.classList.add("done"); f.style.transform="scaleX(1)"; setTimeout(()=>{ if(!on) el.classList.remove("on"); },500); } else el.classList.remove("on"); last=-1; });
})();
</script>
