<script>
/* ================= v325 그래픽: 화면 밖 보스·정예 방향 표시(가장자리 화살표) — 상업 모바일 MMO 처럼 =================
   70m 안에 보스·정예·거대 보스가 있는데 화면 밖(또는 뒤쪽)이면 화면 가장자리에 그쪽을 가리키는 표시가 붙음:
   색 동그라미 안 아이콘(보스 💀 빨강 · 정예 ⭐ 금빛 · 거대 보스 👹 보라) + 바깥을 가리키는 뾰족 화살 + 거리(m).
   가까울수록 크고 진해지며 살짝 숨 쉬듯 커졌다 작아짐(3D 프레임에서 transform 만 — CSS 무한 애니메이션 없음).
   화면에 들어오면 쓱 사라짐. HUD(왼쪽 위 초상·오른쪽 아래 버튼)를 피해 붙음. 최대 3개, 그리기 호출 0(겹 div 작게).
   모습만 — 괴물·전투 규칙 그대로. */
const OFFIND=(()=>{ if(typeof THREE==="undefined") return {};
  let box=null, W=innerWidth, H=innerHeight, fr=0; const items=[]; const v=new THREE.Vector3();
  addEventListener("resize",()=>{ W=innerWidth; H=innerHeight; });
  const KIND={boss:{c:"#ff4a3a",g:"rgba(255,70,50,.55)",i:"💀"},elite:{c:"#ffc93a",g:"rgba(255,200,60,.5)",i:"⭐"},titan:{c:"#b77bff",g:"rgba(170,110,255,.6)",i:"👹"}};
  function build(){ box=document.createElement("div"); box.id="offind"; box.style.cssText="position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:6";
    const st=document.createElement("style"); st.textContent=
      "#offind .oi{position:absolute;left:0;top:0;width:40px;height:40px;margin:-20px 0 0 -20px;display:none;will-change:transform;pointer-events:auto;cursor:pointer;touch-action:none}"+
      "#offind .oi::before{content:'';position:absolute;inset:-10px;border-radius:50%}"+   /* v326: 손가락으로 누르기 쉽게 둘레 넓힘 */
      "#offind .oi.tap .oc{background:radial-gradient(circle at 35% 30%,#fff,var(--c) 70%)}"+
      "#offind .oa{position:absolute;left:50%;top:50%;width:0;height:0;margin:-9px 0 0 17px;border-left:15px solid var(--c);border-top:9px solid transparent;border-bottom:9px solid transparent;filter:drop-shadow(0 0 3px rgba(0,0,0,.7));transform-origin:-17px 9px}"+
      "#offind .oc{position:absolute;inset:3px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.35),rgba(20,14,30,.88) 60%);border:2.5px solid var(--c);box-shadow:0 0 10px var(--g),inset 0 0 6px var(--g);display:flex;align-items:center;justify-content:center;font-size:17px;line-height:1}"+
      "#offind .od{position:absolute;left:50%;top:41px;transform:translateX(-50%);font:800 11px/1 sans-serif;color:#fff;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 3px #000;padding:2px 5px;border-radius:7px;background:rgba(0,0,0,.45);border:1px solid var(--c)}";
    document.head.appendChild(st);
    for(let i=0;i<3;i++){ const d=document.createElement("div"); d.className="oi"; d.innerHTML='<div class="oa"></div><div class="oc"></div><div class="od"></div>';
      const it={d,a:d.firstChild,c:d.children[1],t:d.children[2],k:"",dist:-1,on:false,fade:0,m:null}; items.push(it);
      d.addEventListener("pointerdown",e=>{ e.stopPropagation(); e.preventDefault(); if(it.m) glance(it.m,it); });
      box.appendChild(d); }
    document.body.appendChild(box); }
  /* v326: 표시를 누르면 카메라가 그쪽으로 휙 돌아봤다(내 뒤 위쪽에서 나와 괴물이 함께 보이게) 1.7초 뒤 제자리로 — 모습만 */
  const GL={m:null,t:0,dur:1.7,own:false};
  function glance(m,it){ if(!m||m.corpse||m.hp<=0||P.dead||(typeof layerOpen!=="undefined"&&layerOpen)) return; if(typeof CAMX==="undefined"||(CAMX.on&&!GL.own)) return;
    GL.m=m; GL.t=0; GL.own=true; it.d.classList.add("tap"); setTimeout(()=>it.d.classList.remove("tap"),180);
    try{ tone(520,.06,"triangle",0,.05); tone(780,.09,"sine",.05,.04); }catch(e){} }
  function glTick(dt){ if(!GL.own) return; const m=GL.m; GL.t+=dt;
    if(GL.t>GL.dur||!m||m.corpse||m.hp<=0||P.dead||(typeof layerOpen!=="undefined"&&layerOpen)){ GL.own=false; GL.m=null; CAMX.on=false; return; }
    const gy=P.gy||0, dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz)||1, ux=dx/d, uz=dz/d, back=6+Math.min(6,d*.1), w=Math.min(.8,.5+d/160);
    CAMX.on=true; CAMX.pos.set(P.x-ux*back,gy+5+Math.min(6,d*.09),P.z-uz*back); CAMX.look.set(P.x+dx*w,gy+1.5+(m.scale||1)*.6,P.z+dz*w);
    if(GL.t<1.2) camera.position.lerp(CAMX.pos,Math.min(1,dt*5)); }   /* 휙 — 기본 따라가기(dt*2)보다 빠르게 */
  XTICK.push(dt=>{ try{ glTick(dt); }catch(e){ console.warn(e); } });
  function kindOf(m){ return m.titan?"titan":m.boss?"boss":m.elite?"elite":""; }
  function hideAll(){ items.forEach(it=>{ if(it.on){ it.d.style.display="none"; it.on=false; } }); }
  function tick(dt){ if(typeof P==="undefined"||typeof camera==="undefined"||typeof mobs==="undefined") return;
    if(!box) build();
    if((typeof started!=="undefined"&&!started)||(typeof layerOpen!=="undefined"&&layerOpen)||P.dead){ hideAll(); return; }
    if((++fr&1)&&typeof ECO==="function"&&ECO()) return;   // 절약 모드: 두 장에 한 번
    const list=[];
    for(const m of mobs){ if(!m||m.corpse||m.hp<=0||!m.mesh) continue; const k=kindOf(m); if(!k) continue;
      const d=Math.hypot(m.x-P.x,m.z-P.z); if(d>70||d<3) continue; list.push([d,m,k]); }
    list.sort((a,b)=>a[0]-b[0]);
    const t=performance.now()/1000; let n=0;
    const land=W>H, cx=land?W/2-45:W/2, cy=land?H/2+5:H/2, rx=land?Math.min(235,W*.28):W*.36, ry=land?Math.min(105,H*.27):H*.3;   // HUD(초상·미니맵·기술 버튼·아래 메뉴) 피한 타원
    for(const [d,m,k] of list){ if(n>=3) break;
      v.set(m.x,(m.mesh.position.y||0)+1.4*(m.scale||1),m.z).project(camera);
      let x=v.x, y=v.y; const behind=v.z>1; if(behind){ x=-x; y=-y; }
      if(!behind&&Math.abs(x)<.94&&Math.abs(y)<.9) continue;   // 화면 안 — 표시 안 함
      /* 화면 가운데에서 그쪽으로 뻗어 타원에 닿는 점 */
      let dx=x*W/2, dy=-y*H/2; if(Math.abs(dx)<1e-3&&Math.abs(dy)<1e-3) dy=1;
      const s=1/Math.sqrt((dx/rx)*(dx/rx)+(dy/ry)*(dy/ry)), px=cx+dx*s, py=cy+dy*s;
      const it=items[n++]; it.m=m; if(it.k!==k){ const K=KIND[k]; it.k=k; it.d.style.setProperty("--c",K.c); it.d.style.setProperty("--g",K.g); it.c.textContent=K.i; }
      const dm=Math.round(d/5)*5; if(dm!==it.dist){ it.dist=dm; it.t.textContent=dm+"m"; }
      if(!it.on){ it.d.style.display="block"; it.on=true; it.fade=0; }
      it.fade=Math.min(1,it.fade+dt*5);
      const near=1-Math.min(1,(d-3)/67), pul=1+Math.sin(t*(4+near*4))*.06*(.5+near);
      const sc=(.9+near*.25)*pul*(.6+.4*it.fade), ang=Math.atan2(dy,dx);
      it.d.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      it.d.style.opacity=((.8+near*.2)*it.fade).toFixed(2);
      it.a.style.transform=`rotate(${ang.toFixed(3)}rad)`; }
    for(let i=n;i<3;i++){ const it=items[i]; if(it.on){ it.d.style.display="none"; it.on=false; } } }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {get items(){ return items; },glance:m=>glance(m,items[0]||{d:document.createElement('i')}),GL};
})();
</script>
