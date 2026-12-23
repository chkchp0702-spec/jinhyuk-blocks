<script>
/* ================= v296 그래픽: 잠긴 기술 버튼에 쇠사슬·자물쇠 + 풀리는 순간 자물쇠가 툭 열리며 금빛 =================
   지금까지 잠긴 기술은 그냥 회색으로 어둡기만 해서 "고장 난 버튼"처럼 보였음 → 상업용 모바일 RPG처럼
   버튼을 대각선으로 감은 쇠사슬 + 가운데 아래 금속 자물쇠(열쇠 구멍)로 "아직 못 쓰는 기술"이 한눈에.
   승급해서 풀리면: 자물쇠 고리가 툭 열리고 → 위로 튀어 올라 사라지고 → 버튼에서 금빛 고리·빛살이 퍼지며 딸랑 소리.
   DOM(CSS) 만 — 그리기 호출 0, 기술 규칙·계급 그대로(모습만). */
function skLockFx(b,lock,wasLock,i){ if(!b) return;
  let k=b.querySelector(".sklk");
  if(lock){ if(!k){ k=document.createElement("i"); k.className="sklk"; k.innerHTML="<em></em><b></b>"; b.appendChild(k); } b.classList.remove("unlk"); k.classList.remove("open"); return; }
  if(!wasLock){ if(k) k.remove(); return; }
  /* 방금 풀림: 자물쇠는 잠깐 남겨 열리는 모습을 보여 주고 지움 */
  if(!k){ k=document.createElement("i"); k.className="sklk"; k.innerHTML="<em></em><b></b>"; b.appendChild(k); }
  b.classList.remove("unlk"); void b.offsetWidth; b.classList.add("unlk"); k.classList.add("open");
  const f=document.createElement("i"); f.className="skunl"; b.appendChild(f);
  clearTimeout(b._ulT); b._ulT=setTimeout(()=>{ b.classList.remove("unlk"); const kk=b.querySelector(".sklk"); if(kk&&!b.classList.contains("lock")) kk.remove(); f.remove(); },1500);
  try{ tone(660,.05,"square",0,.04); tone(990,.09,"triangle",.08,.06); tone(1320,.12,"sine",.16,.06); tone(1760,.25,"sine",.26,.05); }catch(e){}
}
</script>
