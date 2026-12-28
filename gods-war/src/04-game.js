<script>
/* ================= 플레이어 ================= */
const P={x:0,z:0,y:0,vy:0,rot:0,hp:1,walk:0,moving:false,atkCd:0,sklCd:[0,0,0],rage:0,haste:0,combat:0,dashT:0,atkAnim:0,slow:0,weak:0,shadow:0,dizzy:0,heat:0,dead:false,deadT:0,orbitT:0,orbitTick:0,capProg:0,capRg:-1,bag:null,trial:null,invul:0,hitFlash:0};
let player=null, weaponMesh=null, orbitMesh=null;
function buildPlayer(){ if(player){ scene.remove(player); } player=(typeof avatarGL==="function"&&avatarGL(G.realm,G.rank,G.look||{},undefined,G.eq))||makeAvatar(G.realm,G.rank,false,G.look||{}); scene.add(player); applyWeapon(); }
function applyWeapon(){ if(!player||player.userData.glAvatar) return; if(weaponMesh){ weaponMesh.parent.remove(weaponMesh); weaponMesh=null; } if(G.eq.w>=0){ weaponMesh=makeWeapon(G.realm,G.eq.w); weaponMesh.position.set(0,-1.2,.3); weaponMesh.rotation.x=-.3; player.userData.armR.add(weaponMesh); } }
function homeShrine(){ const a=ALTARS[G.realm*3]; return a?a.shrine:new THREE.Vector3(0,0,0); }
function spawnAtHome(){ const s=homeShrine(); const rg=REGIONS[G.realm*3]; const dir=rg.z>0?-1:1; P.x=s.x+rnd(-2,2); P.z=s.z+dir*16; P.y=0; P.vy=0; P.rot=0; }
function setRealmTheme(){ const R=RM(); document.documentElement.style.setProperty("--c1",R.c1); document.documentElement.style.setProperty("--c2",R.c2); R.skills.forEach((S,i)=>{ $("sklNm"+i).textContent=S.n; }); }

/* ================= 괴물 ================= */
const mobs=[]; const REG_STATE=REGIONS.map(()=>({bossT:rnd(20,60),boss:null}));
function mobStats(lv,boss){ const m=boss?10:1; return {mhp:Math.round((66+lv*37)*m),atk:(8.5+lv*4.5)*(boss?1.6:1),xp:Math.round((10+lv*7)*(boss?12:1)),gold:Math.round((4+lv*2)*(boss?15:1))}; }
function spawnMob(rg,boss,world){
  const R=rg.realm>=0?REALMS[rg.realm]:REALMS[Math.floor(Date.now()/60000)%4];
  const def=boss?(world?R.worldBoss:R.boss):pick(R.mobs);
  const lv=boss?(world?rint(34,40):rg.lv[1]+2):rint(rg.lv[0],rg.lv[1]);
  const st=mobStats(lv,boss); const scale=boss?(world?2.6:1.9):rnd(.85,1.15);
  let x,z; for(let k=0;k<12;k++){ const a=rnd(0,6.3), d=rg.cap?rnd(28,rg.r-6):rnd(8,rg.r-8); x=rg.x+Math.cos(a)*d; z=rg.z+Math.sin(a)*d; if(Math.hypot(x-P.x,z-P.z)>14) break; }
  const m={n:def.n,shape:def.shape,mesh:(typeof mobGL==="function"&&mobGL(def.n,scale))||makeMob(def.shape,def.c,scale),x,z,hx:x,hz:z,lv,boss:!!boss,world:!!world,hp:st.mhp,mhp:st.mhp,atk:st.atk,xp:st.xp,gold:st.gold,rg:rg.id,cd:0,state:"idle",t:rnd(0,3),lbl:makeLabel(boss?"boss":""),rot:rnd(0,6.3),hit:0,scale,power:boss?def.p:0};
  m.mesh.position.set(x,0,z); scene.add(m.mesh); mobs.push(m); if(boss){ const aura=new THREE.Mesh(new THREE.RingGeometry(1.6,2.4,40),glowMat(world?0xb08cff:0xff6a3d,.7)); aura.rotation.x=-Math.PI/2; aura.position.y=.1; m.mesh.add(aura); m.aura=aura; REG_STATE[rg.id].boss=m; toast(world?`세계 보스 ${def.n} 출현!`:`${def.n}이(가) 나타났다!`,world?`파워 ${def.p} · 세계의 중심`:rg.n,2.6); tone(90,.4,"sawtooth",0,.2); buzz([60,40,60]); }
  return m; }
function removeMob(m){ if(!m.corpse) scene.remove(m.mesh); m.lbl.remove(); const i=mobs.indexOf(m); if(i>=0) mobs.splice(i,1); if(m.boss){ const s=REG_STATE[m.rg]; if(s.boss===m) s.boss=null; } }
function tickMobs(dt){
  // 지역별 스폰: 내가 근처에 있는 지역만
  REGIONS.forEach(rg=>{ const d=Math.hypot(P.x-rg.x,P.z-rg.z); const s=REG_STATE[rg.id]; if(d>rg.r+50) return; if(typeof warActive==="function"&&warActive()&&WAR.cur.rg===rg.id) return; const cnt=mobs.filter(m=>m.rg===rg.id&&!m.boss).length; const want=rg.cap?3:rg.center?7:5; if(cnt<want&&Math.random()<dt*.8) spawnMob(rg,false,false);
    if(!rg.cap&&!P.trial){ s.bossT-=dt; if(s.bossT<=0&&!s.boss&&d<rg.r+10){ spawnMob(rg,true,!!rg.center); s.bossT=rg.center?300:240; } } });
  const st=stat(); WARN.begin();
  for(let i=mobs.length-1;i>=0;i--){ const m=mobs[i]; if(m.war||m.titan||m.dg||m.ds||m.ev) continue; const dx=P.x-m.x, dz=P.z-m.z, d=Math.hypot(dx,dz);
    if(d>150){ removeMob(m); continue; }
    m.hit=Math.max(0,m.hit-dt); m.cd-=dt; m.t-=dt;
    const spd=(m.boss?3.8:m.shape==="wolf"?5.8:4.2)*(m.scale>1.5?1.1:1);
    const safe=inCapital(P.x,P.z); const shrineD=safe?Math.hypot(P.x-ALTARS[safe.id].shrine.x,P.z-ALTARS[safe.id].shrine.z):99;
    const aggro=!P.dead&&d<(m.boss?28:(m.evId>=0?40:(m.elite?18:15)))&&shrineD>18&&!(m.trial===false);
    if(m.trialOf&&!P.trial){ removeMob(m); continue; }
    if(aggro){ m.state="chase"; if(d>(m.boss?3.4:2.3)){ m.x+=dx/d*spd*dt; m.z+=dz/d*spd*dt; m.rot=Math.atan2(dx,dz); } else if(m.cd<=0){ m.cd=m.boss?1.4:(m.elite?1.05:1.15); hurtPlayer(m.atk*(1-dmgReduce(st.def)),m.n); m.mesh.userData.lunge=.25; if(m.mesh.userData.gl) animState(m.mesh,"attack"); } }
    else { if(m.t<=0){ m.t=rnd(1.5,4); m.state=Math.random()<.5?"idle":"wander"; m.wx=m.hx+rnd(-8,8); m.wz=m.hz+rnd(-8,8); } if(m.state==="wander"){ const wx=m.wx-m.x, wz=m.wz-m.z, wd=Math.hypot(wx,wz); if(wd>.5){ m.x+=wx/wd*1.6*dt; m.z+=wz/wd*1.6*dt; m.rot=Math.atan2(wx,wz); } } }
    const rg=REGIONS[m.rg]; const rd=Math.hypot(m.x-rg.x,m.z-rg.z); if(rd>rg.r+6){ m.x+= (rg.x-m.x)/rd*spd*dt; m.z+=(rg.z-m.z)/rd*spd*dt; }
    m.x=clamp(m.x,-WORLD_HALF+3,WORLD_HALF-3); m.z=clamp(m.z,-WORLD_HALF+3,WORLD_HALF-3);
    const tnow=performance.now(); m.mesh.position.set(m.x,hAt(m.x,m.z)+(m.mesh.userData.float?Math.sin(tnow/400+m.x)*.3+.2:0)+(m.mesh.userData.lunge>0?.4:0)+(m.state==="chase"?Math.abs(Math.sin(tnow/90+m.x))*.25:0),m.z); if(m.mesh.userData.lunge>0) m.mesh.userData.lunge-=dt; m.mesh.rotation.x=m.state==="chase"&&!m.mesh.userData.float?Math.sin(tnow/90+m.x)*.08:0; if(m.aura){ m.aura.rotation.z+=dt*2; m.aura.scale.setScalar(1+Math.sin(tnow/250)*.12); }
    if(m._lk){ m.mesh.rotation.y-=m._lk; m._ryp-=m._lk; m._lk=0; } let dr=m.rot-m.mesh.rotation.y; while(dr>Math.PI) dr-=Math.PI*2; while(dr<-Math.PI) dr+=Math.PI*2; m.mesh.rotation.y+=dr*Math.min(1,dt*8);
    if(m.mesh.userData.gl){ animState(m.mesh,m.hit>0&&m.hp>0?"hit":m.state==="chase"?(d>(m.boss?3.4:2.3)?"run":"idle"):m.state==="wander"?"walk":"idle"); if(m.mesh.userData.lunge>.2) animState(m.mesh,"attack"); m.mesh.rotation.x=0; }
    if(m.frost>0){ m.frost-=dt; } if(m.burn>0){ m.burn-=dt; } if(m.shock>0){ m.shock-=dt; } if(m.holy>0){ m.holy-=dt; } if(m.wet>0){ m.wet-=dt; } if(m.stone>0){ m.stone-=dt; } if(m.dark>0){ m.dark-=dt; } /* v313 그래픽: 어둠 기술에 맞으면 검보라로 물들고 연기가 피어오름(04zzzzzzk-dark.js) — 모습만 */ /* v310 그래픽: 메두사의 눈에 맞으면 회색 돌빛으로 굳었다 풀릴 때 돌 부스러기 — 모습만 */ /* v309 그래픽: 물 기술에 맞으면 흠뻑 젖어 짙은 물빛 + 물방울 뚝뚝(04zzzzzzg-wetdrip.js) — 모습만 */ /* v307 그래픽: 빛 기술에 맞으면 몸이 금빛으로 환하게 물들었다 은은히 식음 + 머리 위 금빛 고리(04zzzzzze-holy.js) — 모습만 */ /* v305 그래픽: 번개 기술에 맞으면 몸이 노랑·하늘빛으로 파박 깜박이며 부르르 떨림 — 모습만 */ /* v303 그래픽: 불 기술에 맞으면 몸이 주황으로 달아올라 지글지글 깜박이다 검게 그을렸다 원래 색으로 — 모습만 */ /* v300 그래픽: 얼음 기술에 맞으면 몸에 하얀 서리(옅은 얼음빛)가 끼었다 천천히 녹음 — 모습만 */ if(m.hit<=0&&m.stone>0){ const so=m.stone; hitTint(m.mesh,so>.3?.8:so*2.65,0x8e8c84); } else if(m.hit<=0&&m.shock>0){ const fl=Math.floor(tnow/55+m.x*7)%5; hitTint(m.mesh,fl===0?.15:fl===2?.5:.78*Math.min(1,m.shock*1.6),fl%2?0xfff27a:0x7fe0ff); } else if(m.hit<=0&&m.holy>0&&!(m.frost>0)&&!(m.burn>0)){ const ho=m.holy; hitTint(m.mesh,Math.min(.85,ho*.62)*(.82+.18*Math.sin(tnow/120+m.x*2)),ho>1.1?0xfffbe0:0xffc94a); } else if(m.hit<=0&&m.burn>0&&!(m.frost>0)){ const bu=m.burn; if(bu>1.35) hitTint(m.mesh,.5+.2*Math.sin(tnow/45+m.x*3)+.1*Math.sin(tnow/23),0xff5a14); else hitTint(m.mesh,Math.min(.55,bu*.42),0x24160e); } else if(m.hit<=0&&m.wet>0&&!(m.frost>0)){ const we=m.wet; hitTint(m.mesh,Math.min(.5,we*.34)*(.9+.1*Math.sin(tnow/160+m.x)),we>2.2?0x7fd0ff:0x163a5e); } else if(m.hit<=0&&m.dark>0&&!(m.frost>0)){ const dk=m.dark; hitTint(m.mesh,Math.min(.5,dk*.32)*(.8+.2*Math.sin(tnow/140+m.x*2)),dk>2.1?0xc07aff:0x5e2a96); } else if(m.hit>0||!(m.frost>0)) hitTint(m.mesh,m.hit/.15); else hitTint(m.mesh,Math.min(.62,m.frost*.42)*(.9+Math.sin(tnow/90+m.x)*.1),0xcfeeff); const sc=m.scale*(m.hit>0&&!m.sq?1.12:1)*(m.shock>0?1+Math.sin(tnow/17+m.z*5)*.035*Math.min(1,m.shock*1.5):1); m.mesh.scale.set(sc*(1+Math.sin(tnow/600+m.x)*.02),sc*(1+Math.sin(tnow/600+m.x+1)*.03),sc); try{ MOBANIM.apply(m,dt,tnow,d); }catch(e){} HITF.apply(m,dt); try{ MOBSHADE.apply(m,d); }catch(e){} WARN.tick(m,aggro&&d<=(m.boss?3.4:2.3),dt);
    if(d<48){ const h=m.mesh.userData.h||4; placeLabel(m.lbl,m.x,h*m.scale,m.z,mobTag(m)); hpBar(m.lbl,m.hp/m.mhp); } else m.lbl.style.display="none";
  }
  WARN.end();
  const near=mobs.find(m=>m.boss&&m.hp>0&&Math.hypot(m.x-P.x,m.z-P.z)<40); BOSSBAR.update(near||null);
}
function damageMob(m,dmg,crit){ if(m.titan){ titanHit(m,dmg,crit); return; } if(m.hp<=0) return; dmg=Math.round(dmg); m.hp-=dmg; m.hit=.15; P.combat=4; try{ HITF.knock(m,dmg,crit); }catch(e){} floatDmg(m.x,3.5*m.scale,m.z,"-"+fmt(dmg),crit?"crit":""); fxSpark(m.x,1.8*m.scale,m.z,crit?0xffe08a:0xffffff,crit?16:8); tone(crit?660:440,.06,"square",0,.08);
  if(m.hp<=0){ killMob(m); } }
function killMob(m){ if(m.war&&typeof warOnKill==="function") warOnKill(m); const st=stat(); G.kills++; G.mk=G.mk||{}; G.mk[m.n]=(G.mk[m.n]||0)+1; const gap=lvGap(m.lv||G.lv); gainXp(Math.round(m.xp*gap)); G.gold+=Math.round(m.gold*(gap<1?.5+gap*.5:1)*((typeof ssWinner==="function"&&ssWinner()===G.realm)?1.1:1)); try{ petOnKill(m); }catch(e){ console.warn(e); } try{ hmOnKill(m); }catch(e){} fxFlash(m.x,2,m.z,0xffe08a,m.boss?6:2.2,.45); fxRing(m.x,m.z,0xffffff,m.boss?10:3);
  floatDmg(m.x,4,m.z,`+${m.gold} 금화`,""); if(typeof COINFLY!=="undefined") COINFLY.burst(m.x,1.6*m.scale,m.z,m.boss?8:m.elite?5:3); try{ XPFLY.burst(m.x,1.8*m.scale,m.z,m.boss?9:m.elite?5:3); }catch(e){}
  // 드랍
  const rg=REGIONS[m.rg]; const roll=Math.random(); let tier=-1; if(m.boss){ tier=m.world?3:Math.min(3,Math.floor(rg.lv[1]/10)+1); if(Math.random()<.35) tier=Math.min(3,tier+1); } else if(roll<.06){ tier=Math.min(3,Math.floor(rg.lv[0]/8)); if(Math.random()<.15) tier=Math.min(3,tier+1); }
  if(tier>=0){ const s=pick(["w","a","r"]); G.bag.push({s,t:tier}); try{ LOOT.drop(m.x,m.z,tier); }catch(e){} toast(`${RAR[tier].n} 아이템!`,itemName(s,tier),2.2); jingle([659,784,1046]); }
  if(Math.random()<(m.boss?1:.08)){ G.pots++; }
  if(m.boss){ G.bossKills++; toast(`${m.n} 처치!`,`경험치 +${m.xp} · 금화 +${m.gold}`,2.6); jingle([523,659,784,1046,1318]); buzz([40,30,80]); if(m.trialOf){ finishTrial(true); } }
  questEvent("kill",m); try{ HITF.die(m); }catch(e){ m.corpse=false; } removeMob(m); saveGame(); }

/* ================= NPC 신들 ================= */
const NPC_SAY={"예수":["평화가 함께하길.","두려워 말라.","사랑으로 싸워라."],"가브리엘":["소식을 전하러 왔다.","하늘이 지켜보고 있다."],"라파엘":["상처는 내가 치유하마.","쉬어 가게."],"토르":["묠니르 맛을 보여주마!","스콜!","거인들이 또 왔군."],"프레이야":["용감한 자는 발할라로.","전쟁도 사랑도 내 것."],"헤임달":["다리를 지키는 중이다.","라그나로크는 아직 멀었다."],"하누만":["산도 들어 옮기지!","라마 만세!"],"가네샤":["장애물은 내가 치워주지.","달콤한 걸 좋아하나?"],"아그니":["불꽃이 길을 밝힌다.","제물을 바쳐라."],"아테나":["전략 없이 이길 수 없다.","지혜가 힘을 이긴다."],"아폴론":["태양이 떠오른다.","예언을 들어보겠나?"],"헤르메스":["빠른 게 최고지!","편지 배달 왔습니다~"]};
function tickNPCs(dt){ NPCS.forEach(o=>{ if(!o.lbl) o.lbl=makeLabel("boss"); const d=Math.hypot(o.x-P.x,o.z-P.z); if(d>55){ o.lbl.style.display="none"; return; } o.t-=dt; o.sayT-=dt;
    if(o.t<=0){ o.t=rnd(3,7); const a=rnd(0,6.283), r=rnd(6,24); o.tx=o.cap.x+Math.cos(a)*r; o.tz=o.cap.z+Math.sin(a)*r; }
    if(o.sayT<=0&&d<30){ o.sayT=rnd(14,34); o.say=5; o.msg=pick(NPC_SAY[o.n]||["..."]); } o.say=Math.max(0,o.say-dt);
    const dx=o.tx-o.x, dz=o.tz-o.z, L=Math.hypot(dx,dz); const moving=L>.6; if(moving){ o.x+=dx/L*2.2*dt; o.z+=dz/L*2.2*dt; o.walk+=dt*8; o.mesh.rotation.y=Math.atan2(dx,dz); } else if(d<6){ o.mesh.rotation.y=Math.atan2(P.x-o.x,P.z-o.z); }
    o.mesh.position.set(o.x,hAt(o.x,o.z),o.z); const u=o.mesh.userData, sw=moving?Math.sin(o.walk)*.6:0; if(u.gl){ animState(o.mesh,o.say>4.5?"cheer":moving?"walk":"idle"); if(u.crown) u.crown.rotation.y+=dt*2; } else { u.legL.rotation.x=sw; u.legR.rotation.x=-sw; u.armL.rotation.x=-sw; u.armR.rotation.x=sw; u.body.position.y=moving?Math.abs(Math.sin(o.walk))*.1:Math.sin(performance.now()/600)*.03; if(u.wings) u.wings.forEach(w=>{ w.rotation.y=w.userData.s*Math.sin(performance.now()/500)*.15; }); if(u.cape) u.cape.rotation.x=.15+(moving?.4:0); if(u.crown){ u.crown.rotation.y+=dt*2; } }
    placeLabel(o.lbl,o.x,5.6,o.z,`${o.say>0?`<span class="bub">${o.msg}</span>`:""}${o.n}${d<22?` <b>${REALMS[REGIONS.find(r=>r===o.cap).realm].n}의 신 · 파워 ${o.p}</b>`:""}`); }); }

/* ================= 전투 ================= */
function facingHit(x,z,r,ang){ const dx=x-P.x, dz=z-P.z, d=Math.hypot(dx,dz); if(d>r) return false; if(d<1.2) return true; let a=Math.atan2(dx,dz)-P.rot; while(a>Math.PI)a-=Math.PI*2; while(a<-Math.PI)a+=Math.PI*2; return Math.abs(a)<ang; }
/* 붙어 있는 적을 향해 자동으로 몸을 돌림 (v12) — 공격·기술 누를 때 */
function autoFace(range){ range=range||6; let best=null,bd=1e9; mobs.forEach(m=>{ if(m.hp<=0) return; const d=Math.hypot(m.x-P.x,m.z-P.z)-(m.scale>1.5?1.5:0); if(d<range&&d<bd){ bd=d; best=m; } });
  for(const id in PEERS){ const o=PEERS[id]; if(o.realm===G.realm||o.dead||inCapital(o.x,o.z)||inCapital(P.x,P.z)) continue; const d=Math.hypot(o.x-P.x,o.z-P.z); if(d<range&&d<bd){ bd=d; best=o; } }
  if(!best) return false; P.rot=Math.atan2(best.x-P.x,best.z-P.z); if(player) player.rotation.y=P.rot; return true; }
function attack(){ if(P.dead||P.atkCd>0||layerOpen) return; const wk=(typeof myWeaponKind==="function")?myWeaponKind():"sword"; if(wk==="bow"||wk==="magic"){ rangedAttack(wk); return; } const reach=wk==="spear"?4.8:wk==="hammer"?3.8:3.4; autoFace(wk==="spear"?7:6); P.atkCd=.28; P.atkAnim=.25; P.combat=4; if(player.userData.gl) animState(player,"attack"); const st=stat(); let any=false; try{ SLASH.swing(P.x,P.z,P.rot,G.eq.w>=0?RAR_HEX[G.eq.w]:RM().c1,wk); }catch(e){ fxArc(P.x,P.z,P.rot,RM().c1); }
  mobs.forEach(m=>{ if(facingHit(m.x,m.z,reach+(m.titan?6.5:m.scale>1.5?1.5:0),wk==="spear"?.7:1.0)){ const crit=Math.random()<st.crit; damageMob(m,st.atk*rnd(.9,1.1)*(crit?1.8:1),crit); any=true; } });
  for(const id in PEERS){ const o=PEERS[id]; if(o.realm===G.realm||o.dead) continue; if(inCapital(o.x,o.z)||inCapital(P.x,P.z)) continue; if(facingHit(o.x,o.z,reach,1.0)){ const crit=Math.random()<st.crit; const dmg=Math.round(st.atk*rnd(.9,1.1)*(crit?1.8:1)*.55); net.send({t:"hit",to:id,d:dmg}); floatDmg(o.x,4,o.z,"-"+fmt(dmg),crit?"crit":""); any=true; } }
  if(any){ tone(220,.05,"square",0,.1); buzz(15); P.shake=Math.max(P.shake||0,.25); } else tone(180,.04,"triangle",0,.05);
  net.send({t:"a",k:"atk"}); }
function drama(color,amt,dur){ P.tintC=new THREE.Color(color); P.tintA=amt; P.tintD=dur||1.2; }
function useSkill(i){ i=i||0; if(P.dead||layerOpen) return; const S=RM().skills[i]; if(!S) return; if(G.rank<S.rank){ toast(`${RM().ranks[S.rank]}부터 쓸 수 있어요`,S.n,1.4); return; } if(P.sklCd[i]>0) return; autoFace(S.type==="line"||S.type==="dash"?Math.max(8,S.r||8):6); const st=stat(); P.sklCd[i]=S.cd; P.atkAnim=.4; P.combat=4; if(player.userData.gl) animState(player,"skill"); net.send({t:"a",k:"skl"}); try{ comboOnSkill(i); }catch(e){} drama(S.color,i===2?.7:i===1?.4:.45,i===2?2:1); try{ SFX.runeAt(P.x,P.z,S.color,i===2?10:6.5,i===2?1.2:.85); }catch(e){} P.shake=Math.max(P.shake||0,i===2?1:.5); if(i===2){ try{ SFX.shock(P.x,P.z,S.color,17,1.1); }catch(e){ fxRing(P.x,P.z,S.color,30,1.6); } for(let k=0;k<6;k++) setTimeout(()=>fxBolt(P.x+rnd(-14,14),P.z+rnd(-14,14),S.color),k*120); }
  const hitMob=(m,mult)=>{ const crit=Math.random()<st.crit; if(/서리|얼음|눈보라|냉기|빙/.test(S.n||"")) m.frost=1.8; else if(skIsZap(S)) m.shock=1.3; else if(skIsFire(S)) m.burn=2.3; else if(skIsHoly(S)) m.holy=1.5; else if(skIsWater(S)) m.wet=2.6; else if(skIsDark(S)) m.dark=2.4; damageMob(m,st.atk*mult*rnd(.9,1.1)*(crit?1.8:1),crit); };
  const hitPl=(o,id,mult)=>{ if(o.realm===G.realm||o.dead||inCapital(o.x,o.z)||inCapital(P.x,P.z)) return; const dmg=Math.round(st.atk*mult*.55); net.send({t:"hit",to:id,d:dmg}); floatDmg(o.x,4,o.z,"-"+fmt(dmg)); };
  const aoe=(r,mult)=>{ try{ SFX.shock(P.x,P.z,S.color,r,.55); }catch(e){ fxRing(P.x,P.z,S.color,r*1.6,.5); } fxFlash(P.x,2,P.z,S.color,r*.8,.4); fxSpark(P.x,2,P.z,S.color,40); mobs.forEach(m=>{ if(Math.hypot(m.x-P.x,m.z-P.z)<r) hitMob(m,mult); }); for(const id in PEERS){ const o=PEERS[id]; if(Math.hypot(o.x-P.x,o.z-P.z)<r) hitPl(o,id,mult); } };
  if(S.type==="aoe"){ aoe(S.r,S.mult); if(S.heal){ P.hp=Math.min(st.mhp,P.hp+st.mhp*S.heal); } jingle([784,1046,1318]); buzz(30); }
  else if(S.type==="line"){ try{ SFX.beamLine(P.x,P.z,P.rot,S.r,S.w||2.6,S.color); }catch(e){ fxLine(P.x,P.z,P.rot,S.r,S.color); } const inLine=(x,z)=>{ const dx=x-P.x,dz=z-P.z; const f=dx*Math.sin(P.rot)+dz*Math.cos(P.rot); const side=Math.abs(dx*Math.cos(P.rot)-dz*Math.sin(P.rot)); return f>0&&f<S.r&&side<(S.w||2.6); }; mobs.forEach(m=>{ if(inLine(m.x,m.z)){ hitMob(m,S.mult); fxSpark(m.x,2,m.z,S.color,12); } }); for(const id in PEERS){ const o=PEERS[id]; if(inLine(o.x,o.z)) hitPl(o,id,S.mult); } tone(120,.3,"sawtooth",0,.15); buzz(25); }
  else if(S.type==="orbit"){ P.orbitT=S.dur; if(!orbitMesh){ orbitMesh=new THREE.Mesh(new THREE.TorusGeometry(1,.16,10,32),glowMat(S.color,.95)); scene.add(orbitMesh); } tone(880,.2,"triangle"); }
  else if(S.type==="bolt"){ const list=mobs.map(m=>({m,d:Math.hypot(m.x-P.x,m.z-P.z)})).filter(o=>o.d<S.r).sort((a,b)=>a.d-b.d).slice(0,S.cnt); list.forEach(o=>{ fxBolt(o.m.x,o.m.z,S.color); try{ SFX.shock(o.m.x,o.m.z,S.color,2.6,.4); }catch(e){ fxRing(o.m.x,o.m.z,S.color,3); } hitMob(o.m,S.mult); }); let n=0; for(const id in PEERS){ const o=PEERS[id]; if(n<S.cnt&&Math.hypot(o.x-P.x,o.z-P.z)<S.r){ fxBolt(o.x,o.z,S.color); hitPl(o,id,S.mult); n++; } } if(!list.length&&!n) fxBolt(P.x+Math.sin(P.rot)*4,P.z+Math.cos(P.rot)*4,S.color); tone(1200,.15,"square",0,.12); tone(200,.3,"sawtooth",.05,.12); buzz(25); }
  else if(S.type==="heal"){ if(S.heal) P.hp=Math.min(st.mhp,P.hp+Math.round(st.mhp*S.heal)); if(S.haste) P.haste=S.haste; if(S.invul) P.invul=Math.max(P.invul,S.invul); fxRing(P.x,P.z,S.color,6,.7); fxSpark(P.x,2,P.z,S.color,30); jingle([523,659,784,1046]); }
  else if(S.type==="rage"){ P.rage=S.dur; fxRing(P.x,P.z,S.color,7,.8); fxSpark(P.x,2,P.z,S.color,30); tone(90,.5,"sawtooth",0,.2); buzz([40,30,40]); }
  else if(S.type==="dash"){ try{ SFX.speed(P.x,P.z,P.rot,S.color); setTimeout(()=>{ try{ SFX.speed(P.x,P.z,P.rot,S.color); }catch(e){} },120); }catch(e){} P.dashT=.25; P.dashX=Math.sin(P.rot)*S.dist/.25; P.dashZ=Math.cos(P.rot)*S.dist/.25; P.vy=7; P.invul=Math.max(P.invul,.5); setTimeout(()=>{ aoe(S.r,S.mult); thud(); },300); tone(500,.2,"triangle"); }
  $("hurt").style.opacity=0; }
function usePotion(){ if(P.dead||G.pots<=0||layerOpen) return; const st=stat(); if(P.hp>=st.mhp){ toast("체력이 가득해요"); return; } G.pots--; const h0=P.hp; P.hp=Math.min(st.mhp,P.hp+Math.round(st.mhp*.5)); fxRing(P.x,P.z,0x9dffb8,4); jingle([523,659,784,1047]); if(typeof HEALFX!=="undefined") try{ HEALFX.play(P.hp-h0); }catch(e){} saveGame(); }
function hurtPlayer(dmg,from){ if(P.dead||P.invul>0) return; if(P.y>0.8&&!(typeof from==="object"&&from&&from.sure)){ if(!P.dodgeT||performance.now()-P.dodgeT>350){ P.dodgeT=performance.now(); G.dodges=(G.dodges||0)+1; floatDmg(P.x,4.2,P.z,"피함!","gain"); tone(1200,.05,"sine",0,.06); } return; } dmg=Math.max(1,Math.round(dmg)); P.hp-=dmg; P.combat=5; P.shake=Math.max(P.shake||0,.6); if(player.userData.gl&&P.atkAnim<=0) animState(player,"hit"); P.hitFlash=.25; floatDmg(P.x,4.2,P.z,"-"+fmt(dmg),"me"); $("hurt").style.opacity=Math.min(1,.4+ (1-P.hp/stat().mhp)); setTimeout(()=>{ $("hurt").style.opacity=0; },250); try{ HURTFX.hit(); }catch(e){} thud(); buzz(25);
  if(P.hp<=0){ P.hp=0; die(from); } }

/* ================= 죽음과 부활 ================= */
function die(by){ if(by&&typeof by==="object") by=by.n||String(by); const R=RM(); P.dead=true; P.deadT=6; if(player.userData.gl) animState(player,"dead"); net.send({t:"dead",by:typeof by==="string"?by:(by||"")});
  const lost=Math.round(G.gold*R.respawn.gold); G.gold-=lost; G.deaths++;
  if(R.respawn.xp){ G.xp=Math.max(0,G.xp-Math.round(xpNeed(G.lv)*R.respawn.xp)); }
  if(lost>0){ if(P.bag){ scene.remove(P.bag.mesh); } const bm=new THREE.Group(); bm.add(box(1,.9,.8,toon({color:0x8a5a2a}),0,.45,0)); bm.add(new THREE.Mesh(GEO.sph,toon({color:0xffd05a}))); bm.children[1].position.y=1.1; bm.children[1].scale.set(.6,.6,.6); bm.position.set(P.x,hAt(P.x,P.z),P.z); scene.add(bm); P.bag={mesh:bm,x:P.x,z:P.z,gold:Math.round(lost*.5),t:120}; }
  if(P.trial) finishTrial(false);
  mobs.forEach(m=>{ if(m.state==="chase") m.state="idle"; });
  showDeath(by,lost); saveGame(); }
function respawn(){ const R=RM(); P.dead=false; closeLayer(); spawnAtHome(); P.hp=Math.round(stat().mhp*.6); P.invul=3;
  if(R.respawn.slow) P.slow=R.respawn.slow; if(R.respawn.weak){ P.weak=R.respawn.weak; P.heat=20; } if(R.respawn.shadow) P.shadow=R.respawn.shadow; if(R.respawn.xp) P.dizzy=30;
  fxRing(P.x,P.z,R.c1,8,.8); try{ DEATHFX.stop(true); }catch(e){} jingle([392,523,659]); toast(`${R.respawn.n}에서 부활`,R.respawn.pen,3.2); }

/* ================= 승급 시험 ================= */
function canTrial(){ return G.rank<6&&G.lv>=RANK_LV[G.rank+1]&&G.gold>=RANK_GOLD[G.rank+1]; }
function startTrial(){ const R=RM(); if(!canTrial()||P.trial) return; const next=G.rank+1; G.gold-=RANK_GOLD[next]; closeLayer();
  const rg=REGIONS[G.realm*3]; const lv=RANK_LV[next]+5; const st=mobStats(lv,true); const god=R.trials[G.rank];
  const m={n:god,shape:["angel","giant","demon","giant"][G.realm],mesh:(typeof avatarGL==="function"&&avatarGL(G.realm,next,{hair:2,cloth:2}))||makeAvatar(G.realm,next,false),x:rg.x,z:rg.z-6,hx:rg.x,hz:rg.z,lv,boss:true,world:false,hp:Math.round(st.mhp*.8),mhp:Math.round(st.mhp*.8),atk:st.atk*.85,xp:st.xp,gold:Math.round(RANK_GOLD[next]*.4),rg:rg.id,cd:1,state:"chase",t:0,lbl:makeLabel("boss"),rot:0,hit:0,scale:1.6,power:R.gods.find(g=>g.n.indexOf(god.split(" ").pop())>=0)?.p||40+next*9,trialOf:next};
  m.mesh.scale.set(1.6,1.6,1.6); m.mesh.position.set(m.x,0,m.z); scene.add(m.mesh); mobs.push(m); P.trial={m,t:90,next};
  toast(`승급 시험: ${god}`,"90초 안에 이기면 "+R.ranks[next]+"(으)로 승급!",3); tone(80,.6,"sawtooth",0,.2); buzz([80,40,80]); }
function finishTrial(win){ const T=P.trial; if(!T) return; P.trial=null; const R=RM();
  if(win){ G.rank=T.next; buildPlayer(); P.hp=stat().mhp; jingle([523,659,784,1046,1318,1568]); try{ celebrateRank(R,G.rank); }catch(e){ console.warn(e); toast(`승급! ${R.ranks[G.rank]}`,"",3.5); fxRing(P.x,P.z,R.c1,14,1.2); } net.send({t:"say",m:`${R.ranks[G.rank]}(으)로 승급했다!`}); questEvent("rank"); }
  else { if(T.m&&mobs.indexOf(T.m)>=0) removeMob(T.m); toast("시험 실패…","비용의 절반을 돌려받았어요",2.5); G.gold+=Math.round(RANK_GOLD[T.next]*.5); }
  saveGame(); }

/* ================= 영토 점령 ================= */
function tickTerritory(dt){ const rg=regionAt(P.x,P.z); $("region").innerHTML=rg?`${rg.n} <b>${W.o[rg.id]>=0?REALMS[W.o[rg.id]].n+" 영토":"중립"}</b>`:(typeof HM!=="undefined"&&HM.on?`🏡 ${HM.data.n}의 신전 섬 <b>하늘</b>`:"황야");
  if(!rg||rg.cap||P.dead){ P.capProg=0; P.capRg=-1; return; }
  if(typeof warActive==="function"&&warActive()&&WAR.cur.rg===rg.id){ P.capProg=0; P.capRg=-1; return; }
  const g=TERR_RINGS[rg.id]; const d=Math.hypot(P.x-g.position.x,P.z-g.position.z);
  if(d<8&&W.o[rg.id]!==G.realm){ let blocked=false; for(const id in PEERS){ const o=PEERS[id]; if(o.realm===W.o[rg.id]&&!o.dead&&Math.hypot(o.x-g.position.x,o.z-g.position.z)<16) blocked=true; }
    /* v101 요청: 지키고 있어도 점령 가능(대신 절반 속도) */
    if(P.capRg!==rg.id){ P.capRg=rg.id; P.capProg=0; } P.capProg+=dt/(blocked?24:12); g.userData.orb.scale.setScalar(1.3+Math.sin(performance.now()/120)*.3);
    if(typeof capBar==="function") capBar(rg,P.capProg,blocked); else toast(`${rg.n} 점령 중… ${Math.round(P.capProg*100)}%`,blocked?"상대가 지키고 있어서 느려요 — 쫓아내면 빨라져요":null,.3);
    if(P.capProg>=1){ W.o[rg.id]=G.realm; W.ts[rg.id]=Date.now(); G.capt++; saveWorld(); paintTerritory(); net.send({t:"cap",o:W.o,ts:W.ts}); net.pushWorld(); toast(`${rg.n}을(를) ${RM().n} 영토로!`,`영토 ${terrBonus()}곳 · 공격 +${terrBonus()*3}%`,3); jingle([523,659,784,1046]); fxRing(g.position.x,g.position.z,RM().c1,16,1.2); G.gold+=60; gainXp(80+G.lv*10); questEvent("cap",rg); P.capProg=0; P.capRg=-1; saveGame(); } }
  else { P.capProg=0; P.capRg=-1; g.userData.orb.scale.setScalar(1.3); } }

/* ================= 임무(롤) ================= */
function newQuest(){ const rg=REGIONS.filter(r=>!r.cap&&Math.abs(r.lv[0]-G.lv)<14); const R=RM(); const kinds=["kill","kill","visit","cap","boss"]; if(G.rank<6&&G.lv>=RANK_LV[G.rank+1]) kinds.push("rank"); const k=pick(kinds);
  if(k==="kill"){ const mob=pick(R.mobs); const n=rint(5,10); return {k,mob:mob.n,n,c:0,txt:`${mob.n} ${n}마리 처치`,gold:30+G.lv*6,xp:40+G.lv*12}; }
  if(k==="visit"){ const r=pick(REGIONS.filter(r=>r.id!==G.realm*3)); return {k,rg:r.id,txt:`${r.n} 순례하기`,gold:25+G.lv*4,xp:30+G.lv*10}; }
  if(k==="cap"){ const r=pick(rg.filter(r=>W.o[r.id]!==G.realm)||rg); if(!r) return newQuest(); return {k,rg:r.id,txt:`${r.n} 제단 점령`,gold:80+G.lv*10,xp:90+G.lv*18}; }
  if(k==="boss"){ return {k,txt:"보스 1마리 처치",gold:120+G.lv*12,xp:120+G.lv*20}; }
  return {k,txt:`승급 시험 통과 (${R.ranks[G.rank+1]})`,gold:200+G.lv*15,xp:150+G.lv*25}; }
function ensureQuests(){ let guard=0; while(G.quests.length<3&&guard++<30){ const q=newQuest(); if(!G.quests.some(x=>x.txt===q.txt)) G.quests.push(q); } renderQuests(); }
function questEvent(type,obj){ let ch=false; G.quests.forEach(q=>{ if(q.done) return;
  if(type==="kill"&&q.k==="kill"&&obj.n===q.mob){ q.c++; if(q.c>=q.n) q.done=true; ch=true; }
  if(type==="kill"&&q.k==="boss"&&obj.boss){ q.done=true; ch=true; }
  if(type==="visit"&&q.k==="visit"&&obj.id===q.rg){ q.done=true; ch=true; }
  if(type==="cap"&&q.k==="cap"&&obj.id===q.rg){ q.done=true; ch=true; }
  if(type==="rank"&&q.k==="rank"){ q.done=true; ch=true; } });
  if(ch){ renderQuests(); const d=G.quests.find(q=>q.done); if(d) toast("임무 완료!","임무 창에서 보상을 받아요",1.6); } }
function claimQuest(i){ const q=G.quests[i]; if(!q||!q.done) return; G.gold+=q.gold; gainXp(q.xp); G.qdone++; G.quests.splice(i,1); jingle([659,784,1046]); toast(`보상: 금화 ${q.gold} · 경험치 ${q.xp}`); ensureQuests(); saveGame(); }
function questTarget(q){ if(q.k==="visit"||q.k==="cap"){ const g=TERR_RINGS[q.rg]; return {x:g.position.x,z:g.position.z,label:REGIONS[q.rg].n}; }
  if(q.k==="kill"){ const ri=REALMS.findIndex(R=>R.mobs.some(m=>m.n===q.mob)); const cands=REGIONS.filter(r=>r.realm===ri); let best=null,bd=1e9; cands.forEach(r=>{ const d=Math.hypot(r.x-P.x,r.z-P.z); if(d<bd){ bd=d; best=r; } }); return best?{x:best.x,z:best.z,label:best.n+" ("+q.mob+")"}:null; }
  if(q.k==="boss"){ let best=null,bd=1e9; REGIONS.forEach(r=>{ if(r.cap) return; const d=Math.hypot(r.x-P.x,r.z-P.z); if(d<bd){ bd=d; best=r; } }); return {x:best.x,z:best.z,label:best.n+" 보스"}; }
  if(q.k==="rank"){ const a=ALTARS[G.realm*3].trial; return {x:a.x,z:a.z,label:RM().capital+" 승급 제단"}; } return null; }
function setGuide(t){ if(!t||(P.guide&&P.guide.label===t.label)){ P.guide=null; $("guide").hidden=true; toast("길 안내 끔",null,1); return; } P.guide=t; $("guide").hidden=false; toast("길 안내: "+t.label,"화살표를 따라가요",1.6); tone(880,.08); }
function nearestCapturable(){ let best=null,bd=1e9; REGIONS.forEach(r=>{ if(r.cap||W.o[r.id]===G.realm) return; const g=TERR_RINGS[r.id]; const d=Math.hypot(g.position.x-P.x,g.position.z-P.z); if(d<bd){ bd=d; best={x:g.position.x,z:g.position.z,label:r.n+" 제단 점령"}; } }); return best; }
let _qSeen=null; // v82: 막 완료된 임무만 반짝(처음 그릴 땐 반짝 안 함)
function renderQuests(){ const prev=_qSeen; _qSeen=new Set(G.quests.filter(q=>q.done).map(q=>q.txt)); let jd=false; $("quest").innerHTML=G.quests.map((q,i)=>{ const nj=q.done&&prev&&!prev.has(q.txt); if(nj) jd=true; return `<div class="q${q.done?" done":""}${nj?" jd":""}" data-i="${i}">${q.done?'<i class="qck">✔</i>':""}${q.txt}${q.k==="kill"&&!q.done?` <small>${q.c}/${q.n}</small>`:""}${q.done?'<b class="qget">받기</b>':""}</div>`; }).join(""); if(jd) try{ tone(988,.08,"triangle"); tone(1319,.14,"triangle",.07); }catch(e){} $("quest").querySelectorAll(".q").forEach(el=>el.onclick=()=>{ const i=+el.dataset.i; if(G.quests[i].done) claimQuest(i); else setGuide(questTarget(G.quests[i])); }); }

/* ================= 미니맵 (v10: 선명하게) ================= */
const mm=$("minimap"), mctx=mm.getContext("2d");
// 폰 화면 밀도(DPR)에 맞춰 캔버스 실제 픽셀을 키워서 흐릿하지 않게
function fitCanvas(c){ const dpr=Math.min(3,window.devicePixelRatio||1); const w=Math.round((c.clientWidth||150)*dpr); if(w>0&&c.width!==w){ c.width=w; c.height=w; } return c.width; }
function mmLabel(ctx,t,x,y,px,col){ ctx.font=`900 ${px}px sans-serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.lineJoin="round"; ctx.lineWidth=Math.max(2,px*.28); ctx.strokeStyle="rgba(10,6,24,.95)"; ctx.strokeText(t,x,y); ctx.fillStyle=col||"#fff"; ctx.fillText(t,x,y); }
function dot(ctx,x,y,r,fill,line,lw){ ctx.beginPath(); ctx.arc(x,y,r,0,6.2832); ctx.fillStyle=fill; ctx.fill(); if(line){ ctx.lineWidth=lw; ctx.strokeStyle=line; ctx.stroke(); } }
/* drawMinimap 은 v15부터 04f-map.js (구글 지도 느낌) */
let mmT=0;
</script>
