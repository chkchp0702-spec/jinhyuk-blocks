<script>
/* ================= v296 그래픽: 잠긴 기술 버튼에 쇠사슬·자물쇠 + 풀리는 순간 자물쇠가 툭 열리며 금빛 =================
   지금까지 잠긴 기술은 그냥 회색으로 어둡기만 해서 "고장 난 버튼"처럼 보였음 → 상업용 모바일 RPG처럼
   버튼을 대각선으로 감은 쇠사슬 + 가운데 아래 금속 자물쇠(열쇠 구멍)로 "아직 못 쓰는 기술"이 한눈에.
   승급해서 풀리면: 자물쇠 고리가 툭 열리고 → 위로 튀어 올라 사라지고 → 버튼에서 금빛 고리·빛살이 퍼지며 딸랑 소리.
   DOM(CSS) 만 — 그리기 호출 0, 기술 규칙·계급 그대로(모습만). */
function skLockFx(b,lock,wasLock,i,hit){ if(!b) return;
  let k=b.querySelector(".sklk");
  if(lock){ if(!k){ k=document.createElement("i"); k.className="sklk"; k.innerHTML="<em></em><b></b>"; b.appendChild(k); } b.classList.remove("unlk"); k.classList.remove("open"); return; }
  if(!wasLock){ if(k) k.remove(); return; }
  /* 방금 풀림: 자물쇠는 잠깐 남겨 열리는 모습을 보여 주고 지움 */
  if(!k){ k=document.createElement("i"); k.className="sklk"; k.innerHTML="<em></em><b></b>"; b.appendChild(k); }
  /* v298: 내 캐릭터(화면 가운데)에서 금빛 빛줄기가 날아와 자물쇠를 깨뜨린 뒤 열림 */
  if(!hit){ if(b._beamGo) return; const d=skBeam(b,i||0); if(d>0){ b._beamGo=1; setTimeout(()=>{ b._beamGo=0; if(!b.classList.contains("lock")) skLockFx(b,false,true,i,1); },d); return; } }
  skShatter(b);
  b.classList.remove("unlk"); void b.offsetWidth; b.classList.add("unlk"); k.classList.add("open");
  const f=document.createElement("i"); f.className="skunl"; b.appendChild(f);
  clearTimeout(b._ulT); b._ulT=setTimeout(()=>{ b.classList.remove("unlk"); const kk=b.querySelector(".sklk"); if(kk&&!b.classList.contains("lock")) kk.remove(); f.remove(); },1500);
  try{ tone(660,.05,"square",0,.04); tone(990,.09,"triangle",.08,.06); tone(1320,.12,"sine",.16,.06); tone(1760,.25,"sine",.26,.05); }catch(e){}
}
/* ================= v298 그래픽: 승급하면 새 기술 칸까지 금빛 빛줄기가 날아가 자물쇠를 깸 =================
   승급 순간 화면 가운데(내 캐릭터)에서 금빛 구슬이 꼬리를 끌며 새로 풀린 기술 버튼으로 휙 날아가고,
   닿는 순간 하얀 번쩍 + 쇳조각 4개가 튀며 v296 의 자물쇠 열림이 이어짐. 일어날 때 한 번만 위치를 잼(DOM 만, 그리기 호출 0). */
function skBeam(b,i){ try{
  const r=b.getBoundingClientRect(); if(!r.width) return 0;
  const W=innerWidth,H=innerHeight, sx=W*.5, sy=H*.56, tx=r.left+r.width/2, ty=r.top+r.height/2;
  const dx=tx-sx, dy=ty-sy, len=Math.hypot(dx,dy); if(len<20) return 0;
  const delay=(i%3)*120, fly=Math.min(620,280+len*.55);
  const ln=document.createElement("i"); ln.className="skbm";
  ln.style.cssText=`left:${sx}px;top:${sy}px;width:${len}px;transform:rotate(${Math.atan2(dy,dx)}rad);--fl:${fly}ms;animation-delay:${delay}ms`;
  const o=document.createElement("i"); o.className="skbo";
  o.style.cssText=`left:${sx}px;top:${sy}px;--dx:${dx}px;--dy:${dy}px;--fl:${fly}ms;animation-delay:${delay}ms`;
  document.body.appendChild(ln); document.body.appendChild(o);
  setTimeout(()=>ln.remove(),delay+fly+90); setTimeout(()=>o.remove(),delay+fly+260);
  try{ tone(440,.12,"sine",delay/1000,.04); tone(880,fly/1000,"sine",delay/1000+.04,.035); }catch(e){}
  return delay+fly;
 }catch(e){ return 0; } }
function skShatter(b){
  const f=document.createElement("i"); f.className="skbk"; let h="";
  for(let j=0;j<5;j++){ const a=-2.6+j*1.05+Math.random()*.3, d=26+Math.random()*16; h+=`<em style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${(Math.random()*500-250)|0}deg"></em>`; }
  f.innerHTML=h; b.appendChild(f); setTimeout(()=>f.remove(),900);
  try{ tone(1900,.06,"square",0,.03); tone(2600,.08,"triangle",.02,.03); }catch(e){} }
</script>
