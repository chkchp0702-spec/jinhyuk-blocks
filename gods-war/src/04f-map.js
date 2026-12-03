<script>
/* ================= v15: 지도 — 구글 지도 느낌 =================
   - 바탕(한 번만 그림, 1024px): 진짜 지형 높이로 음영(언덕 그림자), 세계별 땅색, 바다, 숲(나무 자리), 물, 광장, 건물 지붕, 큰길(노란 도로)·수도 순환로(흰 길).
   - 매번 그리는 것: 영토(옅은 색 + 점선 경계), 제단, 지명(흰 테두리 글씨), 수도 빨간 핀, 전쟁·거대 보스 핀, 친구, 길 안내 파란 경로, 내 위치(파란 점 + 바라보는 방향 빛), 나침반·축척. */
const MAPB=WORLD_HALF+12, MAPN=1024;
let MAPBASE=null;
const MAP_X=[];   // v85: 다른 기능이 지도에 표시를 더함 (ctx,tx,tz,big,u)=>{}
const MAPCOL={ land:[[0xe8,0xf1,0xdc],[0xee,0xf2,0xf6],[0xf4,0xea,0xd6],[0xe4,0xef,0xdc]], center:[0xec,0xe8,0xf2], rock:[0xd9,0xd5,0xca], snow:[0xfb,0xfc,0xfd], sea:[0xaa,0xda,0xff] };
function buildMapBase(){ const N=MAPN, c=document.createElement("canvas"); c.width=c.height=N; const ctx=c.getContext("2d"); const img=ctx.createImageData(N,N), D=img.data;
  const GN=257, hg=new Float32Array(GN*GN); const w2g=v=>(v+MAPB)/(2*MAPB)*(GN-1);
  for(let j=0;j<GN;j++) for(let i=0;i<GN;i++){ const x=-MAPB+i/(GN-1)*2*MAPB, z=-MAPB+j/(GN-1)*2*MAPB; hg[j*GN+i]=hAt(x,z); }
  const H=(gx,gz)=>{ gx=Math.max(0,Math.min(GN-1.001,gx)); gz=Math.max(0,Math.min(GN-1.001,gz)); const i=gx|0, j=gz|0, fx=gx-i, fz=gz-j; const a=hg[j*GN+i], b=hg[j*GN+i+1], c2=hg[(j+1)*GN+i], d=hg[(j+1)*GN+i+1]; return (a*(1-fx)+b*fx)*(1-fz)+(c2*(1-fx)+d*fx)*fz; };
  const sm=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); }; const L=MAPCOL.land;
  for(let py=0;py<N;py++){ const z=-MAPB+(py+.5)/N*2*MAPB, gz=w2g(z); for(let px=0;px<N;px++){ const x=-MAPB+(px+.5)/N*2*MAPB, gx=w2g(x); const o=(py*N+px)*4;
      const e=Math.max(Math.abs(x),Math.abs(z)); if(e>WORLD_HALF+5){ D[o]=MAPCOL.sea[0]; D[o+1]=MAPCOL.sea[1]; D[o+2]=MAPCOL.sea[2]; D[o+3]=255; continue; }
      const bx=sm(-18,18,x), bz=sm(-18,18,z); let r=[0,1,2].map(k=>{ const top=L[1][k]+(L[0][k]-L[1][k])*bx, bot=L[3][k]+(L[2][k]-L[3][k])*bx; return top+(bot-top)*bz; });
      const dc=Math.hypot(x,z), cm=1-sm(REGIONS[12].r-6,REGIONS[12].r+8,dc); r=r.map((v,k)=>v+(MAPCOL.center[k]-v)*cm);
      const h=H(gx,gz); const rk=sm(9,18,h), sn=sm(28,40,h); r=r.map((v,k)=>{ v=v+(MAPCOL.rock[k]-v)*rk; return v+(MAPCOL.snow[k]-v)*sn; });
      // 언덕 그림자(북서쪽에서 빛)
      const sl=(H(gx-1.2,gz-1.2)-H(gx+1.2,gz+1.2)); const sh=Math.max(-.14,Math.min(.1,sl*.025)); const k2=1+sh;
      D[o]=Math.min(255,r[0]*k2); D[o+1]=Math.min(255,r[1]*k2); D[o+2]=Math.min(255,r[2]*k2); D[o+3]=255; } }
  ctx.putImageData(img,0,0);
  const s=N/(2*MAPB), X=v=>(v+MAPB)*s;
  // 해안선
  ctx.strokeStyle="rgba(120,170,210,.9)"; ctx.lineWidth=2; ctx.strokeRect(X(-WORLD_HALF-5),X(-WORLD_HALF-5),(WORLD_HALF+5)*2*s,(WORLD_HALF+5)*2*s);
  // 숲(나무 자리) — 공원처럼 연두색
  TREEPOS.forEach(t=>{ const snow=t[3]===1; const r=(t[2]?11:7)*s; const g=ctx.createRadialGradient(X(t[0]),X(t[1]),0,X(t[0]),X(t[1]),r); const c=snow?"170,205,190":"150,205,135"; g.addColorStop(0,`rgba(${c},${t[2]?.55:.3})`); g.addColorStop(.6,`rgba(${c},${t[2]?.35:.18})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(X(t[0]),X(t[1]),r,0,6.2832); ctx.fill(); });
  // 물(장면의 물 그림)
  try{ scene.updateMatrixWorld(true); const v=new THREE.Vector3(); scene.traverse(o=>{ if(!o.isMesh||(o.material!==WATER&&o.material!==M.water)) return; if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.getWorldPosition(v); const sc=new THREE.Vector3(); o.getWorldScale(sc); const r=o.geometry.boundingSphere.radius*Math.max(sc.x,sc.z);
      ctx.fillStyle="#aadaff"; ctx.strokeStyle="#8cc4f0"; ctx.lineWidth=1; ctx.beginPath(); if(o.geometry.type==="PlaneGeometry"){ const p=o.geometry.parameters; ctx.save(); ctx.translate(X(v.x),X(v.z)); ctx.fillRect(-p.width/2*sc.x*s,-p.height/2*sc.z*s,p.width*sc.x*s,p.height*sc.z*s); ctx.restore(); } else { ctx.arc(X(v.x),X(v.z),r*s,0,6.2832); ctx.fill(); ctx.stroke(); } }); }catch(e){}
  // 큰길: 수도 → 세계의 중심 (노란 도로)
  const road=(w,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=w*s; ctx.lineCap="round"; REGIONS.forEach(rg=>{ if(!rg.cap) return; ctx.beginPath(); ctx.moveTo(X(rg.x),X(rg.z)); ctx.lineTo(X(0),X(0)); ctx.stroke(); }); };
  road(7.5,"#e9b44c"); road(5.2,"#fde293");
  // 광장·수도 순환로
  REGIONS.forEach(rg=>{ if(!rg.cap) return; ctx.fillStyle="#f3f1ec"; ctx.beginPath(); ctx.arc(X(rg.x),X(rg.z),30*s,0,6.2832); ctx.fill(); ctx.strokeStyle="#dadce0"; ctx.lineWidth=3.6*s; ctx.beginPath(); ctx.arc(X(rg.x),X(rg.z),31*s,0,6.2832); ctx.stroke(); ctx.strokeStyle="#ffffff"; ctx.lineWidth=2.2*s; ctx.stroke(); });
  ctx.fillStyle="#efedf3"; ctx.beginPath(); ctx.arc(X(0),X(0),23*s,0,6.2832); ctx.fill(); ctx.strokeStyle="#d7d2e4"; ctx.lineWidth=1.5; ctx.stroke();
  // 건물 지붕
  const SZ={castle:[13,11],church:[7,10],house:[5,5],market:[7,6],flag:[0,0],prop:[0,0]};
  PLACED.forEach(p=>{ const z=SZ[p.kind]||[4,4]; if(!z[0]) return; ctx.save(); ctx.translate(X(p.x),X(p.z)); ctx.rotate(-(p.rot||0)); ctx.fillStyle="rgba(0,0,0,.08)"; ctx.fillRect(-z[0]/2*s+1.5,-z[1]/2*s+1.5,z[0]*s,z[1]*s); ctx.fillStyle=p.kind==="castle"||p.kind==="church"?"#e2dccf":"#ece6da"; ctx.strokeStyle="#cfc6b6"; ctx.lineWidth=1; ctx.fillRect(-z[0]/2*s,-z[1]/2*s,z[0]*s,z[1]*s); ctx.strokeRect(-z[0]/2*s,-z[1]/2*s,z[0]*s,z[1]*s); ctx.restore(); });
  MAPBASE=c; return c; }

const MAPFONT='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
function mapText(ctx,t,x,y,px,col,wt,halo){ ctx.font=`${wt||600} ${px}px ${MAPFONT}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.lineJoin="round"; ctx.lineWidth=Math.max(2.5,px*.32); ctx.strokeStyle=halo||"rgba(255,255,255,.95)"; ctx.strokeText(t,x,y); ctx.fillStyle=col||"#3c4043"; ctx.fillText(t,x,y); }
function mapPin(ctx,x,y,s,col,glyph){ ctx.save(); ctx.translate(x,y); ctx.fillStyle="rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0,0,s*.45,s*.18,0,0,6.2832); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,0); ctx.bezierCurveTo(-s*.25,-s*.7,-s*.9,-s*1.1,-s*.9,-s*1.75); ctx.arc(0,-s*1.75,s*.9,Math.PI,0); ctx.bezierCurveTo(s*.9,-s*1.1,s*.25,-s*.7,0,0); ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.lineWidth=Math.max(1,s*.12); ctx.strokeStyle="rgba(0,0,0,.25)"; ctx.stroke();
  if(glyph){ ctx.font=`700 ${s*1.05}px ${MAPFONT}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillStyle="#fff"; ctx.fillText(glyph,0,-s*1.72); } else { ctx.fillStyle="#7b1010"; ctx.beginPath(); ctx.arc(0,-s*1.75,s*.32,0,6.2832); ctx.fill(); } ctx.restore(); }
function hexA(h,a){ const c=new THREE.Color(h); return `rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},${a})`; }
// v148: 미니맵 괴물 해골 아이콘(한 번 그려 두고 돌려씀)
const MMIC={}; function mmIcon(k){ if(MMIC[k]) return MMIC[k]; const c=document.createElement("canvas"); c.width=c.height=56; const g=c.getContext("2d"); const C=28;
  const col={n:["#ff6b5e","#c8261b"],c:["#ff8a7a","#e0140a"],e:["#ffe08a","#d98a10"]}[k];
  if(k==="e"){ g.fillStyle="#fff4c8"; g.strokeStyle="#5a3000"; g.lineWidth=2.4; for(const s of [-1,1]){ g.beginPath(); g.moveTo(C+s*7,C-11); g.lineTo(C+s*16,C-24); g.lineTo(C+s*13,C-8); g.closePath(); g.fill(); g.stroke(); } }
  g.lineJoin="round"; g.beginPath(); g.arc(C,C-3,15,Math.PI*.82,Math.PI*2.18); g.lineTo(C+9,C+14); g.lineTo(C-9,C+14); g.closePath();
  const gr=g.createLinearGradient(0,C-18,0,C+14); gr.addColorStop(0,col[0]); gr.addColorStop(1,col[1]); g.fillStyle=gr; g.fill();
  g.lineWidth=k==="e"?4.5:3.6; g.strokeStyle=k==="e"?"#fff6c8":"#fff"; g.stroke(); g.lineWidth=1.4; g.strokeStyle="rgba(60,0,0,.6)"; g.stroke();
  g.fillStyle="#2a0606"; for(const s of [-1,1]){ g.beginPath(); g.ellipse(C+s*5.8,C-2,4.3,5,s*.25,0,6.2832); g.fill(); }
  g.beginPath(); g.moveTo(C,C+3); g.lineTo(C-2.2,C+7); g.lineTo(C+2.2,C+7); g.closePath(); g.fill();
  g.strokeStyle="#2a0606"; g.lineWidth=1.6; for(const x of [-4,0,4]){ g.beginPath(); g.moveTo(C+x,C+10); g.lineTo(C+x,C+14); g.stroke(); }
  return MMIC[k]=c; }
function drawMinimap(ctxIn,size){ const big=!!ctxIn; const ctx=ctxIn||mctx; const S=big?size:fitCanvas(mm); const u=S/150; if(!MAPBASE) buildMapBase();
  ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,S,S);
  const half=big?MAPB:85, cx=big?0:P.x, cz=big?0:P.z; const k=S/(half*2); const tx=x=>(x-cx+half)*k, tz=z=>(z-cz+half)*k;
  ctx.save(); if(!big){ ctx.beginPath(); ctx.arc(S/2,S/2,S/2,0,6.2832); ctx.clip(); }
  ctx.fillStyle="#aadaff"; ctx.fillRect(0,0,S,S); ctx.imageSmoothingEnabled=true; try{ ctx.imageSmoothingQuality="high"; }catch(e){}
  const bs=MAPN/(2*MAPB); ctx.drawImage(MAPBASE,(cx-half+MAPB)*bs,(cz-half+MAPB)*bs,half*2*bs,half*2*bs,0,0,S,S);
  // 영토: 옅은 색 + 점선 경계
  REGIONS.forEach(rg=>{ if(rg.cap) return; const o=W.o[rg.id]; const X=tx(rg.x), Z=tz(rg.z), r=rg.r*k; const col=o>=0?REALMS[o].c1:"#9aa0a6";
    ctx.beginPath(); ctx.arc(X,Z,r,0,6.2832); ctx.fillStyle=o>=0?hexA(col,.13):"rgba(154,160,166,.08)"; ctx.fill(); ctx.setLineDash([4*u,3*u]); ctx.lineWidth=(big?1:1.4)*u; ctx.strokeStyle=o>=0?hexA(col,.9):"rgba(120,124,130,.7)"; ctx.stroke(); ctx.setLineDash([]);
    const al=TERR_RINGS[rg.id]&&TERR_RINGS[rg.id].position; if(al){ const ax=tx(al.x), az=tz(al.z), rr=(big?3.2:4.2)*u; ctx.beginPath(); ctx.arc(ax,az,rr,0,6.2832); ctx.fillStyle="#fff"; ctx.fill(); ctx.lineWidth=2*u; ctx.strokeStyle=o>=0?col:"#80868b"; ctx.stroke(); ctx.beginPath(); ctx.arc(ax,az,rr*.45,0,6.2832); ctx.fillStyle=o>=0?col:"#80868b"; ctx.fill(); } });
  // 길 안내: 파란 경로
  if(P.guide&&P.guide.x!=null){ const gx=tx(P.guide.x), gz=tz(P.guide.z); ctx.lineCap="round"; ctx.lineWidth=6*u; ctx.strokeStyle="#1557b0"; ctx.beginPath(); ctx.moveTo(tx(P.x),tz(P.z)); ctx.lineTo(gx,gz); ctx.stroke(); ctx.lineWidth=4*u; ctx.strokeStyle="#4285f4"; ctx.stroke(); }
  // 몬스터(가까운 것만 작게) · 보스
  // v148: 괴물은 작은 해골 아이콘(정예는 금테·뿔), 나를 쫓는 괴물은 붉게 깜빡, 보스 왕관 핀 뒤엔 맥박 빛
  { const pul=.5+.5*Math.sin(performance.now()/160);
  mobs.forEach(m=>{ if(m.war||m.titan||(m.bty!=null&&!m.mesh.visible)) return; if(!big&&Math.hypot(m.x-P.x,m.z-P.z)>70) return; const X=tx(m.x), Z=tz(m.z);
    if(m.boss){ ctx.beginPath(); ctx.arc(X,Z-(big?7:8.8)*u,(big?6:8)*u*(1+.25*pul),0,6.2832); ctx.fillStyle=`rgba(255,170,30,${.18+.17*pul})`; ctx.fill(); mapPin(ctx,X,Z,(big?4.2:5.2)*u,"#f29900","👑"); }
    else { const ch=!big&&m.state==="chase"; const r=(m.elite?(big?3.4:5.4):(big?2.6:4.3))*u*(ch?1+.12*pul:1);
      if(ch){ ctx.beginPath(); ctx.arc(X,Z,r*1.45,0,6.2832); ctx.fillStyle=`rgba(255,40,30,${.12+.22*pul})`; ctx.fill(); }
      ctx.drawImage(mmIcon(m.elite?"e":ch?"c":"n"),X-r,Z-r,r*2,r*2); } }); }
  if(typeof warActive==="function"&&warActive()){ WAR.units.forEach(un=>{ if(un.dead||(un.hidden&&!(WAR.joined&&un.side===WAR.side))) return; dot(ctx,tx(un.x),tz(un.z),1.5*u,WAR.joined?(un.side===WAR.side?"#1e8e3e":"#d93025"):(un.side==="att"?"#f29900":"#4285f4"),"#fff",.5*u); });
    const g=TERR_RINGS[WAR.cur.rg].position; const pul=1+.3*Math.sin(performance.now()/180); ctx.beginPath(); ctx.arc(tx(g.x),tz(g.z),9*u*pul,0,6.2832); ctx.fillStyle="rgba(217,48,37,.18)"; ctx.fill(); mapPin(ctx,tx(g.x),tz(g.z),(big?5:6.5)*u,"#d93025","⚔"); }
  if(typeof DG!=="undefined"&&DG.doors) DG.doors.forEach(d=>mapPin(ctx,tx(d.x),tz(d.z),(big?4.5:5)*u,"#7a4ae8","🌀"));
  if(typeof OR!=="undefined") OR.spots.forEach(s=>mapPin(ctx,tx(s.x),tz(s.z),(big?4.2:4.8)*u,"#3a8fc8","🗿"));
  if(typeof GT_POS!=="undefined") mapPin(ctx,tx(GT_POS.x),tz(GT_POS.z),(big?5:6)*u,"#d49a20","☀");
  if(typeof TITAN_POS!=="undefined"&&typeof TB!=="undefined"&&!TB.claimed&&titanLeft()>0) mapPin(ctx,tx(TITAN_POS.x),tz(TITAN_POS.z),(big?5:6)*u,"#e8710a","🌋");
  // 지명
  REGIONS.forEach(rg=>{ const X=tx(rg.x), Z=tz(rg.z); if(!big&&Math.hypot(X-S/2,Z-S/2)>S*.47) return; if(rg.cap){ const R=REALMS[rg.realm]; mapPin(ctx,X,Z,(big?5.2:6.4)*u,"#ea4335",R.icon); mapText(ctx,rg.n,X,Z+(big?6:7.5)*u,(big?6.6:10)*u,"#202124",700); }
    else mapText(ctx,rg.n,X,Z+(rg.center?(big?-4:-6)*u:0),(big?5.8:9)*u,rg.center?"#5f3dc4":"#3c4043",600); });
  if(big){ REALMS.forEach((R,i)=>{ const sx=(i===0||i===2)?1:-1, sz=(i>=2)?1:-1; mapText(ctx,R.n,tx(sx*100),tz(sz*100),8*u,"rgba(95,99,104,.42)",800,"rgba(255,255,255,.35)"); }); }
  try{ MAP_X.forEach(f=>{ try{ f(ctx,tx,tz,big,u); }catch(e){} }); }catch(e){}
  // 친구
  for(const id in PEERS){ const o=PEERS[id]; const X=tx(o.x), Z=tz(o.z); const mate=typeof gdMate==="function"&&gdMate(o); if(mate) dot(ctx,X,Z,5.6*u,"rgba(255,207,74,.35)","#f4b400",1.6*u); dot(ctx,X,Z,3.4*u,o.realm===G.realm?"#1e8e3e":"#d93025","#fff",1.6*u); if(big||Math.hypot(o.x-P.x,o.z-P.z)<70) mapText(ctx,(mate?"🛡️":"")+o.name,X,Z-6*u,(big?5.5:8)*u,"#202124",700); }
  // 내 위치: 파란 점 + 바라보는 방향 빛
  if(player){ const X=tx(P.x), Z=tz(P.z); ctx.save(); ctx.translate(X,Z); ctx.rotate(-P.rot+Math.PI); const CR=(big?20:34)*u; const gr=ctx.createRadialGradient(0,0,0,0,0,CR); gr.addColorStop(0,"rgba(120,190,255,.75)"); gr.addColorStop(.55,"rgba(66,133,244,.35)"); gr.addColorStop(1,"rgba(66,133,244,0)"); ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,CR,-Math.PI/2-.5,-Math.PI/2+.5); ctx.closePath(); ctx.fill(); if(!big){ const eg=ctx.createLinearGradient(0,0,0,-CR); eg.addColorStop(0,"rgba(255,255,255,.85)"); eg.addColorStop(1,"rgba(255,255,255,0)"); ctx.strokeStyle=eg; ctx.lineWidth=1.1*u; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.sin(-.5)*CR*.9,-Math.cos(-.5)*CR*.9); ctx.moveTo(0,0); ctx.lineTo(Math.sin(.5)*CR*.9,-Math.cos(.5)*CR*.9); ctx.stroke(); } ctx.restore();
    dot(ctx,X,Z,9*u,"rgba(66,133,244,.16)"); ctx.shadowColor="rgba(0,0,0,.35)"; ctx.shadowBlur=3*u; dot(ctx,X,Z,4.6*u,"#4285f4","#fff",2*u); ctx.shadowBlur=0;
    if(!big){ ctx.save(); ctx.translate(X,Z); ctx.rotate(-P.rot+Math.PI); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.moveTo(0,-3.2*u); ctx.lineTo(2.1*u,1.6*u); ctx.lineTo(0,.7*u); ctx.lineTo(-2.1*u,1.6*u); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  ctx.restore();
  // 나침반 · 축척 · 테두리
  if(!big){ const C=S/2, R=C; // v62: 금빛 나침반 테두리 — 안쪽 그늘 · 눈금 16개 · 동서남북 · 북쪽 빨간 보석
    const vg=ctx.createRadialGradient(C,C,R*.62,C,C,R-8*u); vg.addColorStop(0,"rgba(20,12,40,0)"); vg.addColorStop(1,"rgba(20,12,40,.32)"); ctx.fillStyle=vg; ctx.beginPath(); ctx.arc(C,C,R-8*u,0,6.2832); ctx.fill();
    const bw=9*u, br=R-bw/2-.5*u; const bg=ctx.createLinearGradient(0,0,0,S); bg.addColorStop(0,"#fff2b8"); bg.addColorStop(.35,"#e8b84a"); bg.addColorStop(.7,"#a8701e"); bg.addColorStop(1,"#6b4310");
    ctx.lineWidth=bw; ctx.strokeStyle=bg; ctx.beginPath(); ctx.arc(C,C,br,0,6.2832); ctx.stroke();
    ctx.lineWidth=1.2*u; ctx.strokeStyle="rgba(60,34,6,.85)"; ctx.beginPath(); ctx.arc(C,C,R-bw-.5*u,0,6.2832); ctx.stroke(); ctx.beginPath(); ctx.arc(C,C,R-.8*u,0,6.2832); ctx.stroke();
    ctx.lineWidth=.8*u; ctx.strokeStyle="rgba(255,250,220,.7)"; ctx.beginPath(); ctx.arc(C,C,R-bw+.6*u,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
    for(let k=0;k<16;k++){ if(k%4===0) continue; const a=k/16*6.2832-Math.PI/2, L=(k%2?2:3.4)*u; const c=Math.cos(a), sn=Math.sin(a); ctx.lineWidth=(k%2?.9:1.4)*u; ctx.strokeStyle="rgba(70,40,8,.8)"; ctx.beginPath(); ctx.moveTo(C+c*(br-L/2),C+sn*(br-L/2)); ctx.lineTo(C+c*(br+L/2),C+sn*(br+L/2)); ctx.stroke(); }
    ctx.font=`900 ${7.2*u}px ${MAPFONT}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.lineJoin="round";
    /* v216: 방위 글자 새김(금속에 판 듯 — 위 그늘·아래 빛) + 대각선 4곳에 세계 색 깎은 보석(면·반짝 별) */
    [["동",0],["남",1],["서",2]].forEach(([t,q])=>{ const a=q*Math.PI/2; const x=C+Math.cos(a)*br, y=C+Math.sin(a)*br+.3*u; ctx.save(); ctx.translate(x,y);
      const pg=ctx.createRadialGradient(0,-1*u,0,0,0,6*u); pg.addColorStop(0,"#fff6cf"); pg.addColorStop(.6,"#d9a640"); pg.addColorStop(1,"#7a4e12"); ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(0,0,5.6*u,0,6.2832); ctx.fill(); ctx.lineWidth=.9*u; ctx.strokeStyle="rgba(70,40,8,.9)"; ctx.stroke();
      ctx.fillStyle="rgba(255,250,225,.95)"; ctx.fillText(t,0,.8*u); ctx.fillStyle="rgba(40,20,0,.55)"; ctx.fillText(t,0,-.5*u); const tg=ctx.createLinearGradient(0,-4*u,0,4*u); tg.addColorStop(0,"#2a1602"); tg.addColorStop(1,"#6b420c"); ctx.fillStyle=tg; ctx.fillText(t,0,0); ctx.restore(); });
    { const hx=(RM().c1||"#ffd95e"), rgb=[1,3,5].map(i=>parseInt(hx.slice(i,i+2),16)), mix=(k,w)=>"rgb("+rgb.map(v=>Math.round(k>=0?v+(w-v)*k:v*(1+k))).join(",")+")";
      const tw=(performance.now()/900)|0;
      for(let q=0;q<4;q++){ const a=Math.PI/4+q*Math.PI/2, x=C+Math.cos(a)*br, y=C+Math.sin(a)*br, r=5*u; ctx.save(); ctx.translate(x,y);
        ctx.fillStyle="#5a3608"; ctx.beginPath(); for(let k=0;k<8;k++){ const b=k/8*6.2832+Math.PI/8; ctx.lineTo(Math.cos(b)*(r+1.3*u),Math.sin(b)*(r+1.3*u)); } ctx.closePath(); ctx.fill(); ctx.lineWidth=.7*u; ctx.strokeStyle="#ffe7a0"; ctx.stroke();
        const gg=ctx.createRadialGradient(-r*.35,-r*.4,0,0,0,r*1.1); gg.addColorStop(0,mix(.75,255)); gg.addColorStop(.45,mix(0,0)); gg.addColorStop(1,mix(-.55,0)); ctx.fillStyle=gg; ctx.beginPath(); for(let k=0;k<8;k++){ const b=k/8*6.2832+Math.PI/8; ctx.lineTo(Math.cos(b)*r,Math.sin(b)*r); } ctx.closePath(); ctx.fill();
        ctx.lineWidth=.55*u; ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.beginPath(); const ir=r*.45; for(let k=0;k<8;k++){ const b=k/8*6.2832+Math.PI/8; ctx.moveTo(Math.cos(b)*ir,Math.sin(b)*ir); ctx.lineTo(Math.cos(b)*r,Math.sin(b)*r); } ctx.stroke();
        ctx.fillStyle="rgba(255,255,255,.35)"; ctx.beginPath(); for(let k=0;k<8;k++){ const b=k/8*6.2832+Math.PI/8; ctx.lineTo(Math.cos(b)*ir,Math.sin(b)*ir); } ctx.closePath(); ctx.fill();
        if(tw%4===q){ ctx.fillStyle="#fff"; ctx.beginPath(); const sx=-r*.35, sy=-r*.4, L=r*.95, w=r*.16; ctx.moveTo(sx,sy-L); ctx.lineTo(sx+w,sy-w); ctx.lineTo(sx+L,sy); ctx.lineTo(sx+w,sy+w); ctx.lineTo(sx,sy+L); ctx.lineTo(sx-w,sy+w); ctx.lineTo(sx-L,sy); ctx.lineTo(sx-w,sy-w); ctx.closePath(); ctx.fill(); }
        else { ctx.fillStyle="rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(-r*.35,-r*.4,r*.2,0,6.2832); ctx.fill(); }
        ctx.restore(); } }
    const nx=C, ny=C-br; ctx.save(); ctx.translate(nx,ny); ctx.shadowColor="rgba(0,0,0,.4)"; ctx.shadowBlur=2*u; const jg=ctx.createRadialGradient(-1.5*u,-2*u,0,0,0,7*u); jg.addColorStop(0,"#ff9a8a"); jg.addColorStop(.5,"#e53935"); jg.addColorStop(1,"#8e1414"); ctx.fillStyle=jg; ctx.beginPath(); ctx.moveTo(0,-7.2*u); ctx.lineTo(6.2*u,0); ctx.lineTo(0,6.2*u); ctx.lineTo(-6.2*u,0); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=1*u; ctx.strokeStyle="#ffe29a"; ctx.stroke();
    ctx.font=`900 ${6.4*u}px ${MAPFONT}`; ctx.fillStyle="#fff"; ctx.fillText("북",0,.2*u); ctx.restore(); }
  else {
    const nx=S-14*u, ny=14*u; dot(ctx,nx,ny,8*u,"#fff","rgba(0,0,0,.2)",1*u); ctx.fillStyle="#ea4335"; ctx.beginPath(); ctx.moveTo(nx,ny-6*u); ctx.lineTo(nx+3*u,ny); ctx.lineTo(nx-3*u,ny); ctx.fill(); ctx.fillStyle="#9aa0a6"; ctx.beginPath(); ctx.moveTo(nx,ny+6*u); ctx.lineTo(nx+3*u,ny); ctx.lineTo(nx-3*u,ny); ctx.fill(); } }
</script>
