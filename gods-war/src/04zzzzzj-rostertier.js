<script>
/* ================= v250: 🏅 모험가 명부 — 레벨 등급 색 테두리·배지·반짝 띠 (모습만) =================
   명부의 줄마다 레벨을 읽어 등급 색(새싹 초록 · 1~19 청동 · 20~39 은빛 · 40~59 금빛 · 60~79 보라 영웅 · 80+ 무지개 전설)으로
   왼쪽 띠·테두리·아이콘 칸을 칠하고 오른쪽에 「Lv.N 등급」 배지. 금빛 이상은 빛 번짐, 영웅·전설은 반짝 띠가 한 번 쓱 지나감(v43 rr3).
   내 줄은 금테. 명부 규칙·순서·내용 그대로 — 그리기 호출 없음(창 열 때만). */
const ROSTERTIER=(()=>{ const T=[[80,"전설","#ff7ad9",5],[60,"영웅","#b061ff",4],[40,"황금","#ffbf3a",3],[20,"은빛","#b8c8dc",2],[1,"청동","#cd8a52",1]];
  function tier(lv){ for(const t of T) if(lv>=t[0]) return t; return T[T.length-1]; }
  function paint(){ const L=layers.querySelector(".layer:not(.out)"); if(!L) return 0; let n=0;
    L.querySelectorAll(".row").forEach((r,i)=>{ if(r.classList.contains("lvr")) return; const sp=r.querySelector(".t span"); if(!sp) return; const m=/Lv\.?\s*(\d+)/.exec(sp.textContent||""); if(!m) return;
      const lv=+m[1], t=tier(lv), tx=r.querySelector(".t div"), sprout=tx&&/🌱/.test(tx.textContent||"");
      r.classList.add("lvr","rr","lv"+t[3]); if(t[3]>=3) r.classList.add("rr2"); if(t[3]>=4) r.classList.add("rr3"); if(i===0&&/\(나\)/.test(tx?tx.textContent:"")) r.classList.add("me");
      r.style.setProperty("--rc",sprout?"#5fd07a":t[2]); r.style.animationDelay=(i*.06)+"s";
      const b=document.createElement("i"); b.className="lvt"; b.textContent="Lv."+lv+" "+(sprout?"새싹":t[1]); r.appendChild(b); n++; });
    return n; }
  const _sr=showRoster; showRoster=function(){ _sr.apply(this,arguments); try{ paint(); }catch(e){ console.warn(e); } };
  return {tier,paint};
})();
</script>
