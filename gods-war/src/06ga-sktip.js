<script>
/* ================= v294 그래픽: 기술 버튼 꾹 누르면 게임다운 기술 설명 창 =================
   기술 버튼을 0.28초 넘게 누르고 있으면(바닥 범위 v164 와 같은 때) 버튼들 왼쪽에 설명 창이 스르르 나타남:
   기술 색 아이콘 칸 + 이름 + 등급(배울 수 있는 계급 순서) 색 테두리·딱지 + 종류 + 설명 + 쿨타임·위력·범위 작은 칸 +
   「✅ 준비됨 / ⏳ n초 / 🔒 ○○부터」. 손 떼면 사라짐. 기술은 누르는 순간 그대로 나감(sklPress 그대로).
   DOM 하나를 다시 쓰고, 위치는 나타날 때 한 번만 잼. 무한 애니메이션·그리기 호출 0. 모습만. */
const SKTIP=(()=>{ let el=null, hold=-1, holdT=0, shown=-1, acc=0, lastSt="";
  const TIER=[["#d9dde6","보통"],["#5fe08a","고급"],["#4fb0ff","희귀"],["#c07bff","영웅"],["#ff9d3c","전설"],["#ffd34a","신화"],["#ff6fae","신성"]];
  const TYPE={aoe:"둘레 공격",bolt:"번개 공격",dash:"돌진",heal:"회복",line:"앞으로 베기",orbit:"몸 둘레 회전",rage:"힘 올리기",freeze:"얼리기",meteor:"하늘에서 떨어짐",multi:"여러 개 던지기",pull:"끌어당기기",shield:"보호막",summon:"소환",team:"친구와 함께",ult:"궁극기"};
  function hex(c){ return "#"+(c>>>0&0xffffff).toString(16).padStart(6,"0"); }
  function mk(){ el=document.createElement("div"); el.id="sktip"; el.innerHTML='<div class="hd"><i class="ic"></i><div class="nm"><b></b><span class="tg"><em class="tr"></em><em class="ty"></em></span></div></div><p class="ds"></p><div class="st"></div><div class="rd"></div>'; document.body.appendChild(el); }
  function skillOf(i){ try{ const si=skSlot(i); return {si,S:RM().skills[si]}; }catch(e){ return null; } }
  function state(k){ const S=k.S; if(G.rank<S.rank){ let r=""; try{ r=RM().ranks[S.rank]; }catch(e){} return ["lk","🔒 "+r+"부터 배울 수 있어요"]; }
    const left=P.sklCd[k.si]||0; return left>0?["cd","⏳ "+Math.ceil(left)+"초 뒤에 다시"]:["ok","✅ 지금 쓸 수 있어요"]; }
  function show(i){ const k=skillOf(i); if(!k||!k.S) return; if(!el) mk(); const S=k.S;
    let col=S.color!=null?hex(S.color):"#ffd34a"; if(/^#f{5,6}/i.test(col)){ try{ col=RM().c1||col; }catch(e){} }
    const t=TIER[Math.max(0,Math.min(TIER.length-1,S.rank|0))];
    el.style.setProperty("--sc",col); el.style.setProperty("--tc",t[0]);
    el.classList.toggle("ult",S.type==="ult");
    el.querySelector(".ic").textContent=(typeof SKICON!=="undefined"&&SKICON.icon)?SKICON.icon(S):(typeof skIcon==="function"?skIcon(S):"✨");
    el.querySelector("b").textContent=S.n;
    el.querySelector(".tr").textContent=t[1]; el.querySelector(".ty").textContent=TYPE[S.type]||"기술";
    el.querySelector(".ds").textContent=S.desc||"";
    const st=['<span>⏱ '+S.cd+'초</span>']; if(S.mult) st.push('<span>💥 ×'+(+S.mult).toFixed(1)+'</span>'); if(S.r) st.push('<span>📏 '+S.r+'m</span>'); if(S.cnt) st.push('<span>🎯 '+S.cnt+'개</span>');
    el.querySelector(".st").innerHTML=st.join("");
    lastSt=""; upd(k);
    try{ const b=$("bSkill"+i), a=document.querySelector(".acts"); const br=b.getBoundingClientRect(), ar=a.getBoundingClientRect(); const W=innerWidth, H=innerHeight;
      const right=Math.max(8,W-ar.left+10); el.style.right=right+"px";
      const maxW=Math.max(160,Math.min(250,W-right-12)); el.style.maxWidth=maxW+"px";
      el.style.top="0px"; el.style.visibility="hidden"; el.classList.add("on"); const h=el.offsetHeight; el.style.visibility="";
      el.style.top=Math.max(6,Math.min(H-h-6,br.top+br.height/2-h/2))+"px"; el.style.setProperty("--ay",Math.max(14,Math.min(h-14,br.top+br.height/2-parseFloat(el.style.top)))+"px");
    }catch(e){ el.classList.add("on"); }
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); shown=i; }
  function upd(k){ const s=state(k); if(s[1]===lastSt) return; lastSt=s[1]; const r=el.querySelector(".rd"); r.className="rd "+s[0]; r.textContent=s[1]; }
  function hide(){ if(el) el.classList.remove("on","pop"); shown=-1; }
  [0,1,2,3,4,5].forEach(i=>{ const b=$("bSkill"+i); if(!b) return; b.addEventListener("pointerdown",()=>{ hold=i; holdT=0; }); ["pointerup","pointercancel","pointerleave"].forEach(ev=>b.addEventListener(ev,()=>{ if(hold===i) hold=-1; })); });
  function tick(dt){ if(typeof P==="undefined") return; if(hold>=0) holdT+=dt;
    const want=hold>=0&&holdT>.28&&!P.dead&&!layerOpen;
    if(want&&shown!==hold) show(hold); else if(!want&&shown>=0) hide();
    if(shown>=0){ acc+=dt; if(acc>.1){ acc=0; const k=skillOf(shown); if(k&&k.S) upd(k); } } }
  XTICK.push(tick);
  return {tick,show,hide,press(i){ hold=i; holdT=1; },release(){ hold=-1; }};
})();
</script>
