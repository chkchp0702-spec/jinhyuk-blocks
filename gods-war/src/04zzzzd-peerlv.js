<script>
/* ================= v196 그래픽: 친구가 레벨업하면 친구 머리 위에도 작은 금빛 빛기둥 =================
   받는 쪽만: 05-net.js 가 이미 받는 친구 레벨(o.lv)이 오르면 그 친구 몸에서 금빛 빛기둥·떠오르는 고리·빛가루 + "Lv.N!" 글씨.
   메시지 형식·규칙 그대로. 가까운(60칸 안) 친구만, 한 번에 메시 3~4개, PointLight 없음. */
const PEERLV=(function(){
  const seen={};
  function follow(o,m,y){ const p=o.mesh&&o.mesh.position; if(!p) return; m.position.set(p.x,p.y+(y||0),p.z); }
  function pillar(o,col,r,h,dur,op,solid){ const mat=lvMat(col,op); if(solid) mat.blending=THREE.NormalBlending; const m=new THREE.Mesh((lvTex(),LVFX.geo),mat); m.userData.noOutline=true; m.renderOrder=5; follow(o,m); scene.add(m);
    FX.push({m,t:0,d:dur,tick:(f,k)=>{ follow(o,f.m); const up=Math.min(1,k*5); const rr=r*(k<.12?.3+k/.12*.9:1.2-(k-.12)*1.1); f.m.scale.set(Math.max(.05,rr),h*(.15+.85*Math.pow(up,.5)),Math.max(.05,rr)); f.m.material.opacity=op*(k<.7?1:(1-k)/.3); f.m.rotation.y+=.05; }}); }
  function ring(o,col,delay,size,dur){ const m=new THREE.Mesh(GEO.ring,glowMat(col,0)); m.rotation.x=-Math.PI/2; m.userData.noOutline=true; follow(o,m,.1); scene.add(m);
    FX.push({m,t:-delay,d:dur,tick:(f,k)=>{ if(k<0){ f.m.visible=false; return; } f.m.visible=true; follow(o,f.m,.1+k*4.5); const s=size*(1.2-k*.7); f.m.scale.set(s,s,s); f.m.material.opacity=.9*(k<.15?k/.15:1-(k-.15)/.85); }}); }
  function show(o){ const p=o.mesh.position, hi=HIGH();
    const bright=(DAY.d==null?1:DAY.d)>.7;   // 밝은 눈밭에선 더하기 빛이 묻힘 → 진한 금빛 겉껍질(보통 섞기)
    if(bright) pillar(o,0xc98a10,.85,hi?26:17,1.6,.5,true);
    pillar(o,0xffc94a,.7,hi?28:18,1.6,.42); if(hi) pillar(o,0xfff2c0,.22,30,1.2,.32);
    ring(o,0xffd76a,0,1.9,1); ring(o,0xffd76a,.2,1.9,1);
    try{ fxRing(p.x,p.z,0xffe08a,4.5,.55); }catch(e){}
    try{ fxSpark(p.x,1.2,p.z,0xffe9a8,hi?22:10); }catch(e){}
    try{ floatDmg(p.x,4.6,p.z,"Lv."+o.lv+"!","crit"); }catch(e){}
    try{ if(Math.hypot(p.x-P.x,p.z-P.z)<25){ tone(784,.08,"triangle",0,.05); tone(1175,.12,"triangle",.08,.05); } }catch(e){} }
  function tick(){ if(typeof PEERS==="undefined"||typeof started==="undefined"||!started) return;
    for(const id in seen){ if(!PEERS[id]) delete seen[id]; }
    for(const id in PEERS){ const o=PEERS[id]; if(!o||!o.mesh) continue; const lv=o.lv|0; const was=seen[id];
      seen[id]=lv; if(was==null||lv<=was||o.dead||!o.mesh.visible) continue;
      try{ if(Math.hypot(o.x-P.x,o.z-P.z)<60) show(o); }catch(e){} } }
  if(typeof XTICK!=="undefined") XTICK.push(tick);
  return {show,tick};
})();
</script>
