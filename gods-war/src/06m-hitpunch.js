<script>
/* ================= v205: 근접 무기로 괴물을 맞힌 순간 무기 쪽 빛 번쩍 + 줌 펀치 =================
   검·도끼·망치·창으로 괴물을 때리면(쓰러뜨리지 않은 보통 타격) 손에 든 무기 끝에서 네 갈래 별빛이 "팟" 번쩍이고
   카메라가 맞은 괴물 쪽으로 아주 살짝 콕 다가갔다 0.15초에 제자리(줌 펀치). 치명타는 금빛·더 크게·조금 더 깊게.
   쓰러뜨린 순간은 v189 HSTOP·보스는 v142 KILLCAM 몫이라 겹치지 않음. 모습만(피해·규칙 그대로),
   화면 위 작은 그림 1개(그리기 호출 0, 번쩍일 때만 위치 계산), PointLight 없음. 배터리 절약 모드는 줌 펀치를 더 얕게. */
const HPUNCH=(()=>{
  if(typeof attack!=="function"||typeof damageMob!=="function") return {};
  const O={p:0,pt:.15,amp:0,x:0,y:0,z:0,base:null,f:0,ft:.16,crit:false,big:1};
  let inAtk=false, hits=[];
  // 빛 번쩍은 화면 위 작은 그림 1개(DOM) — 3D 몸에 가려지지 않고 그리기 호출 0
  let el=null;
  function ensure(){ if(el) return el; el=document.createElement("i"); el.className="hpf"; el.innerHTML="<b></b><b></b>"; document.body.appendChild(el); return el; }
  const pv=new THREE.Vector3();
  function place(sc,rot,op){ const p=flashPos(); pv.copy(p).project(camera); if(pv.z>1){ el.style.opacity="0"; return; }
    const x=(pv.x+1)/2*innerWidth, y=(1-pv.y)/2*innerHeight;
    // 세계 크기(O.big) → 화면 픽셀: 거리로 나눔
    const d=Math.max(2,camera.position.distanceTo(p)); const px=O.big*sc*innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*d);
    el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${rot.toFixed(1)}deg)`; el.style.width=el.style.height=Math.round(Math.min(240,px))+"px"; el.style.opacity=op.toFixed(2); }
  const _dm=damageMob; damageMob=function(m,d,c){ if(inAtk&&m&&m.hp>0) hits.push({m,c:!!c}); return _dm.apply(this,arguments); };
  const _a=attack;
  attack=function(){ inAtk=true; hits=[]; let r; try{ r=_a.apply(this,arguments); } finally{ inAtk=false; }
    try{ if(hits.length) go(hits); }catch(e){} hits=[]; return r; };
  const tmp=new THREE.Vector3();
  function tipPos(){ // 손에 든 무기 끝(없으면 캐릭터 앞 가슴 높이)
    const gy=P.gy||0; let ok=false;
    try{ const h=player.getObjectByName("handslotr")||player.getObjectByName("handslot.r"); if(h){ h.getWorldPosition(tmp); ok=true; } }catch(e){}
    const fx=Math.sin(P.rot||0), fz=Math.cos(P.rot||0);
    if(!ok) tmp.set(P.x+fx*.9,gy+1.3,P.z+fz*.9); else { tmp.x+=fx*.75; tmp.z+=fz*.75; tmp.y+=.25; }
    return tmp; }
  const tm=new THREE.Vector3(), tc=new THREE.Vector3();
  function flashPos(){ const p=tipPos(); const m=O.m; if(!m) return p; // 무기 끝과 맞은 괴물 몸 사이(가운데쯤, 캐릭터 몸에 안 가리게 살짝 위)
    tm.set(m.x,(m.mesh&&m.mesh.position?m.mesh.position.y:0)+1.1*Math.min(1.6,m.scale||1),m.z); p.lerp(tm,.6); p.y+=.7; return p; }
  function go(list){ if(P.dead) return;
    let wk="sword"; try{ wk=myWeaponKind(); }catch(e){} if(wk==="bow"||wk==="magic") return;
    const crit=list.some(h=>h.c), alive=list.filter(h=>h.m.hp>0&&!h.m.titan);
    // 무기 쪽 빛 번쩍
    const e=ensure(); O.m=list[0].m;
    let col="#ffb43a"; try{ if(crit) col="#ff9a1f"; else if(G.eq.w>=0){ const c=new THREE.Color(RAR_HEX[G.eq.w]), h={}; c.getHSL(h); if(h.s>.3) col="#"+c.getHexString(); } }catch(e){}   // 회색(보통) 무기는 따뜻한 금빛
    e.style.setProperty("--hc",col); e.classList.toggle("crit",crit);
    O.rot=Math.random()*40-20; O.f=O.ft=crit?.2:.16; O.big=(crit?3.4:2.5)*(wk==="hammer"?1.2:1); O.on=true; place(.6,O.rot,1);
    // 줌 펀치(쓰러지지 않은 괴물만 — 쓰러뜨린 건 HSTOP 몫)
    if(!alive.length) return;
    if(typeof KILLCAM!=="undefined"&&KILLCAM.d>0&&KILLCAM.t<KILLCAM.d) return;
    if(typeof HSTOP!=="undefined"&&HSTOP.p>0) return;
    const m=alive[0].m; if(Math.hypot(m.x-P.x,m.z-P.z)>14) return;
    O.x=m.x; O.z=m.z; O.y=(m.mesh&&m.mesh.position?m.mesh.position.y:0)+.9*(m.scale||1);
    O.amp=(crit?.05:.032)*(ECO()?.6:1)*(wk==="hammer"?1.25:1); O.p=O.pt=crit?.18:.14; }
  const _up=update;
  update=function(dt){
    if(O.base){ camera.fov=O.base.fov; camera.position.copy(O.base.pos); camera.updateProjectionMatrix(); O.base=null; }
    _up(dt);
    if(O.on){ O.f-=dt; if(O.f<=0||P.dead){ O.on=false; el.style.opacity="0"; } else { const t=1-O.f/O.ft;
        const k=t<.25?t/.25:1-(t-.25)/.75; O.rot+=dt*160; place(.55+.6*Math.sin(Math.min(1,t*1.6)*Math.PI*.5),O.rot,Math.min(1,k*2)); } }
    if(O.p>0&&!P.dead){ O.p-=dt; const t=1-Math.max(0,O.p)/O.pt;
      const k=t<.22?t/.22:Math.pow(1-(t-.22)/.78,2); const z=O.amp*k;
      if(z>.0008){ O.base={fov:camera.fov,pos:camera.position.clone()};
        const v=new THREE.Vector3(O.x-camera.position.x,O.y-camera.position.y,O.z-camera.position.z); if(v.length()>.01) camera.position.addScaledVector(v,z);
        camera.fov=O.base.fov*(1-z*.4); camera.updateProjectionMatrix(); } } };
  return O;
})();
</script>
