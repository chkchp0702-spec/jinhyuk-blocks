<script>
/* ================= v146 그래픽: 신수가 공격할 때 작은 마법진 · 4번째마다 「신수 일격」 이름 띠 =================
   내 신수가 괴물을 공격하는 순간(tickPets 안에서 공격 시계가 새로 걸린 때) 신수 발밑에 신수 색 작은 마법진이 빙글 돌고,
   맞은 괴물 자리에 신수 색 빛이 톡. 네 번째 공격마다 마법진이 크게 + 충격파 고리 + 신수 머리 위에 「✦ 신수 이름 ✦」 금빛 띠가 떠올랐다 사라짐.
   피해·공격 간격·규칙 그대로(모습만). 이름 띠는 DOM 1개를 다시 씀(일격 때 한 번만 화면 위치 계산, CSS 애니메이션 한 번). 배터리 절약 모드는 큰 일격 때만 마법진. */
const PETFX2=(()=>{ let n=0, el=null; const V=new THREE.Vector3();
  function band(me,nm,col){ try{ if(document.hidden||typeof camera==="undefined") return; const s=me.mesh.scale.x; V.set(me.mesh.position.x,me.mesh.position.y+1.6*s+.4,me.mesh.position.z).project(camera); if(V.z>1) return;
      const sx=Math.max(110,Math.min(innerWidth-110,(V.x+1)/2*innerWidth)), sy=Math.max(70,Math.min(innerHeight-90,(1-V.y)/2*innerHeight));
      if(!el){ el=document.createElement("div"); el.id="petstrike"; el.innerHTML='<span class="sh"></span><b></b>'; document.body.appendChild(el); }
      el.querySelector("b").textContent="✦ "+nm+" 일격 ✦"; el.style.left=sx+"px"; el.style.top=sy+"px"; el.style.setProperty("--pc","#"+(col>>>0&0xffffff).toString(16).padStart(6,"0"));
      el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }catch(e){} }
  function fire(me){ try{ if(!me||!me.mesh||!me.mesh.visible||Math.hypot(me.x-P.x,me.z-P.z)>45) return; const D=PETS[G.pet]; if(!D) return;
      n++; const big=n%4===0, eco=typeof ECO==="function"&&ECO(); const col=D.c===0xffffff?D.c2:D.c;
      if(big||!eco) SFX.runeAt(me.x,me.z,col,big?3.6:2.2,big?.9:.6);
      if(me.tx!=null){ const tx=me.tx, tz=me.tz; setTimeout(()=>{ try{ SFX.glow(tx,1.1+hAt(tx,tz),tz,col,big?1.5:.8,.3); if(big) SFX.shock(tx,tz,col,2.6,.5); }catch(e){} },120); }
      if(big){ band(me,D.n,col); try{ tone(1318,.07,"triangle",0,.04); setTimeout(()=>{ try{ tone(1760,.09,"triangle",0,.035); }catch(e){} },70); }catch(e){} }
    }catch(e){} }
  /* v271 신수가 공격할 때마다 머리 위에 속성 아이콘 배지가 톡 튀어 오름(그리핀=빛·슬레이프니르=얼음·가루다=불·페가수스=바람) — 스프라이트 1개 다시 씀 */
  const EL={griffin:["#ffd24a","#a86a00","sun"],horse8:["#8fd8ff","#2a5f9a","ice"],bird:["#ff8a3a","#a8300c","fire"],pegasus:["#bfe8ff","#3d7fb8","wind"]};
  const TX={}; let spr=null, ic={t:9,big:0};
  function icoTex(kind){ if(TX[kind]) return TX[kind]; const e=EL[kind]||EL.griffin; const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); g.translate(64,64);
    g.beginPath(); g.arc(0,0,56,0,6.283); g.fillStyle="#1b1030"; g.fill();
    const rg=g.createRadialGradient(-14,-18,6,0,0,50); rg.addColorStop(0,"#fff6d8"); rg.addColorStop(.18,e[0]); rg.addColorStop(1,e[1]); g.beginPath(); g.arc(0,0,48,0,6.283); g.fillStyle=rg; g.fill();
    g.lineWidth=4; g.strokeStyle="#ffe9a0"; g.beginPath(); g.arc(0,0,50,0,6.283); g.stroke();
    g.fillStyle="#fff"; g.strokeStyle="#1b1030"; g.lineWidth=5; g.lineJoin="round"; g.lineCap="round"; const ic=e[2];
    if(ic==="sun"){ g.beginPath(); for(let i=0;i<16;i++){ const a=i/16*6.283, r=i%2?16:32; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.arc(0,0,11,0,6.283); g.fillStyle="#ffcf3a"; g.fill(); g.stroke(); }
    else if(ic==="ice"){ for(const w of [9,4]){ g.lineWidth=w; g.strokeStyle=w>5?"#1b1030":"#fff"; for(let i=0;i<3;i++){ g.save(); g.rotate(i*Math.PI/3); g.beginPath(); g.moveTo(0,-32); g.lineTo(0,32); for(const y of [-20,20]){ const sy=Math.sign(y); g.moveTo(0,y); g.lineTo(-9,y-9*sy); g.moveTo(0,y); g.lineTo(9,y-9*sy); } g.stroke(); g.restore(); } } }
    else if(ic==="fire"){ g.beginPath(); g.moveTo(0,-34); g.bezierCurveTo(14,-14,28,-2,22,14); g.bezierCurveTo(18,28,6,32,0,32); g.bezierCurveTo(-6,32,-18,28,-22,14); g.bezierCurveTo(-26,0,-12,-6,-10,-18); g.bezierCurveTo(-4,-10,-2,-16,0,-34); g.closePath(); g.stroke(); g.fill();
      g.beginPath(); g.moveTo(0,-4); g.bezierCurveTo(8,6,12,14,8,22); g.bezierCurveTo(4,28,-4,28,-8,22); g.bezierCurveTo(-12,14,-4,8,0,-4); g.fillStyle="#ffb020"; g.fill(); }
    else { for(const w of [10,5]){ g.lineWidth=w; g.strokeStyle=w>6?"#1b1030":"#fff"; g.beginPath(); g.moveTo(-30,-12); g.lineTo(10,-12); g.arc(10,-20,8,Math.PI/2,-Math.PI*.9,true); g.moveTo(-30,4); g.lineTo(18,4); g.arc(18,-6,10,Math.PI/2,-Math.PI*.8,true); g.moveTo(-24,18); g.lineTo(6,18); g.arc(6,25,7,-Math.PI/2,Math.PI*.8,false); g.stroke(); } }
    const t=new THREE.CanvasTexture(c); TX[kind]=t; return t; }
  function pop(me,big){ try{ const D=PETS[G.pet]; if(!D) return; if(!spr){ spr=new THREE.Sprite(new THREE.SpriteMaterial({map:icoTex(D.kind),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false})); spr.renderOrder=20; spr.userData.noOutline=true; spr.userData.noLod=true; spr.visible=false; scene.add(spr); }
      spr.material.map=icoTex(D.kind); ic={t:0,big:big?1:0,me}; spr.visible=true; }catch(e){} }
  function tickIco(dt){ if(!spr||!spr.visible) return; ic.t+=dt; const k=ic.t/(ic.big?1.0:.75), me=ic.me; if(k>=1||!me||!me.mesh||!me.mesh.visible){ spr.visible=false; return; }
    const s=me.mesh.scale.x, B=ic.big?1.35:1; const pop=k<.18?(k/.18)*1.35:k<.3?1.35-(k-.18)/.12*.35:1; const sz=1.7*B*pop;
    spr.scale.set(sz,sz,1); spr.position.set(me.mesh.position.x,me.mesh.position.y+1.6*s+.55+k*.5,me.mesh.position.z); spr.material.opacity=k>.7?(1-k)/.3:1; spr.material.rotation=k<.3?Math.sin(k*30)*.15*(1-k/.3):0; }
  if(typeof tickPets==="function"){ const _tp=tickPets; tickPets=function(dt){ const me=PETMESH.me, before=me?me.atk:0; const r=_tp.apply(this,arguments);
      try{ const m2=PETMESH.me; if(m2&&m2===me&&m2.atk>before+.5){ fire(m2); if(m2.mesh&&m2.mesh.visible&&Math.hypot(m2.x-P.x,m2.z-P.z)<45) pop(m2,n%4===0); } tickIco(dt||0); }catch(e){} return r; }; }
  return {fire,pop,get n(){ return n; }};
})();
</script>
