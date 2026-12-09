<script>
/* ================= v233: 가방 창 맨 위 「내 캐릭터」 3D 미리보기 =================
   - 가방(장비 탭)을 열면 무기 받침대 왼쪽에 지금 모습 그대로의 내 캐릭터(옷·모자·망토·무기·유물)가
     세계 색으로 빛나는 둥근 받침 위에서 숨 쉬며(가만히 서기 동작) 천천히 빙글 돔.
   - 캐릭터를 톡 누르면 손 흔들기(환호) 동작 + 한 바퀴 빠르게 돌기 + 반짝 소리.
   - 작은 그림판 하나(처음 열 때 한 번만 만들고 다시 씀). 창이 닫히면 바로 멈춤. 절약 모드는 초당 20장.
   - PointLight 없음. 캐릭터는 가방을 열 때 한 번 조립(장비가 바뀌었을 때만 다시). 게임 규칙·저장 그대로. 모습만.
   - v235: 손가락으로 좌우로 끌면 캐릭터가 따라 돌고, 놓으면 미끄러지듯 천천히 멈춘 뒤 2초 뒤 다시 스스로 돎.
     위아래로 끌면 살짝 올려다보기·내려다보기. 짧게 톡 누르면 예전처럼 손 흔들기. 처음엔 「↔ 끌어서 돌려 보기」 안내가 깜빡. */
const HEROVIEW=(()=>{ let R=null, scene, cam, cv, holder, disc, ring, rays, hero=null, key="", raf=0, last=0, t=0, spin=0, yaw=-.5, drag=null, vel=0, idleT=9, tilt=0, tiltT=0, hinted=false;
  const st=document.createElement("style");
  st.textContent=`.wpv .hbox{position:relative;flex:0 0 92px;height:112px;border-radius:12px;overflow:hidden;cursor:pointer;
  background:radial-gradient(ellipse at 50% 78%,var(--hc,#8fd0ff) 0%,rgba(28,22,58,.92) 60%,#0b0718 100%);
  box-shadow:inset 0 0 0 2px rgba(255,207,74,.55),inset 0 0 18px rgba(0,0,0,.7),0 3px 0 rgba(0,0,0,.45)}
.wpv .hbox canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.wpv .hbox::after{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.2),rgba(255,255,255,0) 40%);pointer-events:none}
.wpv .hbox .hn{position:absolute;left:0;right:0;bottom:3px;text-align:center;font-size:10.5px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000,0 0 6px var(--hc,#8fd0ff);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px}
.wpv .hbox{touch-action:none;user-select:none;-webkit-user-select:none}
.wpv .hbox.drag{cursor:grabbing;box-shadow:inset 0 0 0 2px #ffe9a0,inset 0 0 18px rgba(0,0,0,.7),0 0 10px var(--hc,#8fd0ff)}
.wpv .hbox .hh{position:absolute;left:0;right:0;top:4px;text-align:center;font-size:9.5px;font-weight:700;color:#ffe9a0;text-shadow:0 1px 2px #000;pointer-events:none;transition:opacity .5s;white-space:nowrap}
.wpv .hbox .hh b{display:inline-block;padding:1px 6px;border-radius:8px;background:rgba(10,6,24,.62);box-shadow:0 0 0 1px rgba(255,207,74,.5)}
.wpv .hbox .ha{position:absolute;top:44%;font-size:15px;color:#ffe9a0;text-shadow:0 0 6px var(--hc,#8fd0ff),0 1px 2px #000;pointer-events:none;transition:opacity .5s}
.wpv .hbox .ha.l{left:3px}.wpv .hbox .ha.r{right:3px}
.wpv .hbox.used .hh,.wpv .hbox.used .ha{opacity:0}
@media (orientation:landscape) and (max-height:540px){ .wpv .hbox{flex-basis:80px;height:96px} }`;
  document.head.appendChild(st);
  function init(){ if(R) return true; try{
    cv=document.createElement("canvas");
    R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:"low-power"}); R.setClearColor(0x000000,0); R.outputEncoding=THREE.sRGBEncoding; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=.95;
    R.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); R.setSize(92,112,false);
    scene=new THREE.Scene(); cam=new THREE.PerspectiveCamera(30,92/112,.1,60); cam.position.set(0,3.3,12.4); cam.lookAt(0,2.15,0);
    scene.add(new THREE.HemisphereLight(0xfff4e0,0x3a2a60,.85)); const d1=new THREE.DirectionalLight(0xffffff,1.05); d1.position.set(3,6,5); scene.add(d1);
    const d2=new THREE.DirectionalLight(0x9fc4ff,.85); d2.position.set(-4,3,-4); scene.add(d2);   /* 뒤쪽 파란 테두리 빛 */
    disc=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.7,.22,32),new THREE.MeshLambertMaterial({color:0x463f5a})); disc.position.y=-.11; scene.add(disc);
    ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.05,6,48),new THREE.MeshBasicMaterial({color:0xffcf4a})); ring.rotation.x=Math.PI/2; ring.position.y=.01; scene.add(ring);
    { const n=18, pos=new Float32Array(n*3); for(let i=0;i<n;i++){ const a=Math.random()*6.28, r=.9+Math.random()*.6; pos[i*3]=Math.cos(a)*r; pos[i*3+1]=Math.random()*3.8; pos[i*3+2]=Math.sin(a)*r; }
      const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3));
      rays=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})); scene.add(rays); }
    holder=new THREE.Group(); scene.add(holder); return true; }catch(e){ R=null; return false; } }
  function build(){ const k=JSON.stringify([G.realm,G.rank,G.look||{},G.eq||{}]); if(hero&&k===key) return true;
    let g=null; try{ g=typeof avatarGL==="function"?avatarGL(G.realm,G.rank,G.look||{},undefined,G.eq):null; }catch(e){ g=null; } if(!g) return false;
    const i=MIXERS.indexOf(g); if(i>=0) MIXERS.splice(i,1);             /* 게임 쪽 움직임 계산과 따로 — 여기서 직접 돌림 */
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=false; o.receiveShadow=false; o.frustumCulled=false; } });
    if(hero) holder.remove(hero); hero=g; holder.add(g); key=k; return true; }
  function color(){ const c=new THREE.Color(REALMS[G.realm]?REALMS[G.realm].c1:"#8fd0ff"); ring.material.color.copy(c); rays.material.color.copy(c).lerp(new THREE.Color(0xffffff),.5); return "#"+c.getHexString(); }
  function loop(now){ raf=0; if(!cv||!cv.isConnected||document.hidden) return; raf=requestAnimationFrame(loop);
    const dt=Math.min(.05,(now-(last||now))/1000); if(ECO()&&now-last<48) return; last=now; t+=dt;
    if(!hero&&!build()) return;
    spin=Math.max(0,spin-dt*1.6); idleT+=dt;
    if(drag){ /* 손가락이 돌리는 중 — 저절로 돌기 멈춤 */ }
    else { vel*=Math.pow(.04,dt); if(Math.abs(vel)<.02) vel=0; const auto=Math.min(1,Math.max(0,(idleT-2)/1.2)); yaw+=dt*(.45*auto+spin*7+vel); }
    holder.rotation.y=yaw; holder.position.y=0;
    if(!drag){ tiltT+=dt; if(tiltT>1.5) tilt*=Math.pow(.15,dt); }
    cam.position.set(0,3.3+tilt*2.6,12.4-Math.abs(tilt)*.8); cam.lookAt(0,2.15+tilt*.3,0);
    if(!hinted&&cv.parentNode){ const hb=cv.parentNode; const k=(Math.sin(t*4)+1)/2; hb.querySelectorAll(".ha").forEach((e,i)=>{ e.style.transform=`translateX(${(i?1:-1)*k*3}px)`; }); }
    try{ const gl=hero.userData.gl; if(gl.cur!=="Idle_A"&&performance.now()>gl.onceUntil) playAnim(hero,"Idle"); gl.mixer.update(dt); }catch(e){}
    const U=hero.userData; if(U.relic){ U.relic.rotation.y+=dt*1.6; U.relic.position.y=3.3+Math.sin(t*2)*.12; } if(U.gearRing) U.gearRing.rotation.z+=dt*.8; if(U.spin) U.spin.forEach(c=>{ c.rotation.z+=dt*9; });
    if(U.wings) U.wings.forEach(w=>{ w.rotation.y=w.userData.s*(.2+Math.sin(t*3)*.15); });
    const a=rays.geometry.attributes.position; for(let i=0;i<a.count;i++){ let y=a.getY(i)+dt*.6; if(y>3.8) y=0; a.setY(i,y); } a.needsUpdate=true; rays.rotation.y-=dt*.3;
    ring.scale.setScalar(1+Math.sin(t*2.5)*.03);
    try{ R.render(scene,cam); }catch(e){} }
  function mount(card){ if(!card) return; const wrap=card.querySelector(".wpv:not(.shopv)"); if(!wrap||wrap.querySelector(".hbox")||!init()) return;
    const box=document.createElement("div"); box.className="hbox"+(hinted?" used":""); box.innerHTML=`<div class="hh"><b>↔ 돌려 보기</b></div><span class="ha l">‹</span><span class="ha r">›</span><div class="hn"></div>`; wrap.insertBefore(box,wrap.firstChild); box.insertBefore(cv,box.firstChild);
    box.style.setProperty("--hc",color()); box.lastChild.textContent=(G.name||"나")+" · Lv"+(G.lv||1);
    const W=box.clientWidth||92, H=box.clientHeight||112; R.setSize(W,H,false); cam.aspect=W/H; cam.updateProjectionMatrix();
    build();
    const cheer=()=>{ if(!hero) return; spin=1; try{ playAnim(hero,"Cheer",true,.1); }catch(e){} try{ tone(1180,.05,"triangle"); setTimeout(()=>tone(1560,.06,"triangle"),70); }catch(e){} };
    box.addEventListener("pointerdown",e=>{ drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,tm:performance.now(),moved:0}; vel=0; spin=0; try{ box.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
    box.addEventListener("pointermove",e=>{ if(!drag||e.pointerId!==drag.id) return; const now=performance.now(), dx=e.clientX-drag.x, dy=e.clientY-drag.y, dtm=Math.max(8,now-drag.tm);
      drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));
      if(drag.moved>6){ box.classList.add("drag"); if(!hinted){ hinted=true; box.classList.add("used"); } }
      const d=dx*.035; yaw+=d; vel=vel*.5+(d/(dtm/1000))*.5; tilt=Math.max(-.35,Math.min(.45,tilt+dy*.008)); tiltT=0;
      drag.x=e.clientX; drag.y=e.clientY; drag.tm=now; idleT=0; e.preventDefault(); e.stopPropagation(); });
    const up=e=>{ if(!drag||e.pointerId!==drag.id) return; const tap=drag.moved<=6; if(performance.now()-drag.tm>90) vel=0; vel=Math.max(-14,Math.min(14,vel));
      drag=null; box.classList.remove("drag"); idleT=0; tiltT=0; try{ box.releasePointerCapture(e.pointerId); }catch(_){} if(tap){ vel=0; cheer(); } else { try{ tone(520,.03,"sine"); }catch(_){} } };
    box.addEventListener("pointerup",up); box.addEventListener("pointercancel",up);
    last=0; if(!raf) raf=requestAnimationFrame(loop); }
  if(typeof showBag==="function"){ const base=showBag; showBag=function(tab){ base.apply(this,arguments); try{ if(BAG_TAB==="eq") mount(layers.querySelector(".layer:not(.out) .card")); }catch(e){ console.warn(e); } }; }
  return {mount,get hero(){ return hero; },get yaw(){ return yaw; },get vel(){ return vel; },get tilt(){ return tilt; }};
})();
</script>
