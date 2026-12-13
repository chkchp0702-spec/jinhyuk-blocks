<script>
/* ================= v251: 🎣 「쏙! 걸렸다!」 손맛 — 창이 흔들리고 당기기 버튼이 두근두근 (모습만) =================
   - 물고기가 무는 순간: 낚시 창이 좌우로 짧게 덜컹 + 창 테두리 초록 번쩍 + 카메라 살짝 흔들림.
   - 당기기를 기다리는 동안: 「당기기!」 버튼이 심장처럼 두 번씩 두근(쿵-쿵… 쉬고), 초록 빛 번짐. 남은 시간이 1초 아래면 더 빠르게·붉게.
   - 막대 칸 테두리도 초록으로 숨 쉬듯 빛남. 초록 칸에 맞추면 버튼이 톡 튀어 오름.
   - 낚시 규칙·시간·판정 그대로. CSS 무한 애니메이션 없음(낚시 놀이의 기존 rAF 에서 값만 바꿈), 3D 그리기 없음. */
(()=>{ if(typeof fishLoop!=="function") return;
  const _loop=fishLoop, _pull=fishPull;
  function deco(){ const g=FS.game, b=$("fsPull"), tr=$("fsTrack"); if(!g||!b||!tr) return; const now=performance.now();
    if(g.phase==="bite"&&!g._bt){ g._bt=now; try{ P.shake=Math.max(P.shake||0,.35); }catch(e){}
      const cd=tr.closest(".card"); if(cd){ cd.classList.remove("fsjolt"); void cd.offsetWidth; cd.classList.add("fsjolt"); setTimeout(()=>cd.classList.remove("fsjolt"),520); } }
    if(g.phase==="bite"){ const hurry=g.biteT<1, per=hurry?520:820, u=((now-g._bt)%per)/per;
      const beat=Math.exp(-Math.pow((u-.1)/.075,2))+.75*Math.exp(-Math.pow((u-.34)/.075,2)); const gl=Math.max(.3,beat);      // 쿵-쿵 … 쉼
      const pop=g._pop?Math.max(0,1-(now-g._pop)/220):0;
      b.style.transform=`scale(${(1+beat*.09+pop*.14).toFixed(3)}) translateY(${(-pop*4).toFixed(1)}px)`;
      const col=hurry?"255,90,70":"80,255,140";
      b.style.boxShadow=`inset 0 -5px 0 rgba(0,0,0,.2),inset 0 2px 0 rgba(255,255,255,.6),0 6px 0 #7a4a00,0 0 ${(14+gl*30).toFixed(0)}px ${(4+gl*10).toFixed(0)}px rgba(${col},${Math.min(1,.5+gl*.5).toFixed(2)})`;
      b.style.outline=`3px solid rgba(${col},${(.25+beat*.6).toFixed(2)})`; b.style.outlineOffset=`${(3+beat*7).toFixed(1)}px`;
      b.style.filter=`brightness(${(1+beat*.18).toFixed(2)})`;
      const br=.5+.5*Math.sin(now/170); tr.style.borderColor=`rgba(${hurry?"255,140,120":"140,255,180"},${(.55+br*.45).toFixed(2)})`; tr.style.boxShadow=`0 0 ${(6+br*10).toFixed(0)}px rgba(${col},.55)`; }
    else if(g._bt&&!g._clr){ g._clr=1; b.style.transform=b.style.boxShadow=b.style.filter=b.style.outline=b.style.outlineOffset=""; tr.style.borderColor=tr.style.boxShadow=""; } }
  fishLoop=function(){ _loop(); try{ deco(); }catch(e){} };
  fishPull=function(){ const g=FS.game, h=g?g.hits:0; _pull(); try{ if(g&&g.hits>h){ g._pop=performance.now(); } deco(); }catch(e){} };
})();
</script>
