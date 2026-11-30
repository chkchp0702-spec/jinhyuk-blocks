<script>
/* ================= v197: 괴물이 나를 처음 알아챌 때 머리 위 「!」 톡 + 몸 움찔 =================
   괴물이 쫓기 시작하는 바로 그 순간(state 가 chase 로 바뀔 때) 머리 위에 빨강·금빛 「!」 표시가
   톡 튀어나와 통통 흔들리다 사라지고, 몸이 움찔(살짝 튀어 오르며 늘어났다 줄어듦).
   표시는 판(스프라이트) 최대 4장 돌려씀 — 그리기 호출 최대 +4, PointLight 없음.
   모습만 — 괴물이 알아채는 거리·공격·속도 그대로(tickMobs 가 정한 state 만 봄). */
const NOTICE=(()=>{
  let tex=null; const pool=[]; const act=[]; let lastTone=0;
  function mkTex(){ if(tex) return tex; const c=document.createElement("canvas"); c.width=96; c.height=128; const g=c.getContext("2d");
    // 둥근 말풍선 방패: 진한 테두리 → 금빛 → 빨강 속
    const sh=(r,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(48,124-(46-r)*.2); g.quadraticCurveTo(48-r*.35,108,48-r,64); g.arc(48,48,r,Math.PI*.83,Math.PI*.17); g.quadraticCurveTo(48+r*.35,108,48,124-(46-r)*.2); g.fill(); };
    sh(46,"rgba(40,10,10,.9)"); sh(41,"#ffd34a"); sh(35,"#e8302a");
    const lg=g.createLinearGradient(0,10,0,90); lg.addColorStop(0,"rgba(255,255,255,.45)"); lg.addColorStop(.5,"rgba(255,255,255,0)"); g.fillStyle=lg; g.beginPath(); g.arc(48,48,33,Math.PI,0); g.fill();
    g.font="900 64px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.lineWidth=8; g.strokeStyle="#5a0a08"; g.strokeText("!",48,54); g.fillStyle="#fff7d6"; g.fillText("!",48,54);
    tex=new THREE.CanvasTexture(c); return tex; }
  function get(){ let s=pool.find(o=>!o.used); if(s){ s.used=true; return s; } if(pool.length>=4) return null;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:mkTex(),transparent:true,depthWrite:false,depthTest:false,fog:false}));
    sp.renderOrder=9; sp.userData.noOutline=true; sp.userData.noLod=true; sp.visible=false; scene.add(sp); s={sp,used:true}; pool.push(s); return s; }
  function pop(m){ const s=get(); m._ntcT=0; act.push({m,s,t:0});
    const now=performance.now(); if(now-lastTone>700){ lastTone=now; try{ tone(880,.05,"square",0,.035); tone(1320,.07,"square",.05,.03); }catch(e){} } }
  function tick(dt){ if(typeof mobs==="undefined"||typeof started==="undefined"||!started) return;
    for(const m of mobs){ if(!m.mesh||m.titan) continue; const ch=m.state==="chase"&&m.hp>0;
      if(ch&&!m._ntc){ const d=Math.hypot(m.x-P.x,m.z-P.z); if(d<45&&m.mesh.visible!==false) pop(m); }
      m._ntc=ch; }
    for(let i=act.length-1;i>=0;i--){ const a=act[i], m=a.m; a.t+=dt; const t=a.t;
      const gone=t>1.15||m.hp<=0||!m.mesh.parent;
      if(gone){ if(a.s){ a.s.used=false; a.s.sp.visible=false; } act.splice(i,1); continue; }
      // 몸 움찔: 0.32초 동안 살짝 튀어 오르며 세로로 늘어났다 줄어듦 (tickMobs 가 매 장 크기·위치를 새로 잡으니 덧붙이기만)
      if(t<.32){ const k=t/.32, hop=Math.sin(k*Math.PI); m.mesh.position.y+=hop*.55*Math.min(1.6,m.scale||1);
        const sy=1+Math.sin(k*Math.PI*2)*.16*(1-k), sx=1-Math.sin(k*Math.PI*2)*.08*(1-k); m.mesh.scale.x*=sx; m.mesh.scale.y*=sy; m.mesh.scale.z*=sx; }
      if(a.s){ const sp=a.s.sp; sp.visible=true; const h=(m.mesh.userData.h||4)*(m.scale||1);
        let sc= t<.12? 1.5*t/.12 : t<.24? 1.5-(t-.12)/.12*.5 : 1; sc*=1.7*Math.min(1.4,.75+(m.scale||1)*.25);
        const bob=t>.24?Math.sin((t-.24)*14)*.12*(1-t/1.15):0;
        sp.position.set(m.x,m.mesh.position.y+h+3.4+bob+(t<.24?t*1.2:.29),m.z); sp.scale.set(sc*.75,sc,1);
        sp.material.rotation=t<.3?Math.sin(t*40)*.25*(1-t/.3):0;
        sp.material.opacity=t>.9?1-(t-.9)/.25:1; } } }
  if(typeof XTICK!=="undefined") XTICK.push(tick);
  return {pop,tick};
})();
</script>
