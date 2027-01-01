<script>
/* ================= v317 그래픽: 하누만의 도약 착지 — 땅이 쩍 갈라짐 =================
   도약(dash) 기술로 내려앉는 순간(규칙의 착지 0.3초 그대로) 발밑에 방사형으로 깊게 갈라진 금(밝은 가장자리 + 어두운 틈)이
   쩍 퍼져 5초쯤 남았다 서서히 사라지고, 가장자리에서 돌판 6장이 비스듬히 솟았다 가라앉으며, 돌덩이들이 튀어 올라
   통통 떨어지고, 흙먼지 고리가 낮게 퍼짐. 틈 안의 금빛 불씨는 그래픽 높음일 때만.
   그리기: 금 판 2 + 돌판 Instanced 1 + 돌덩이 Instanced 1 + 먼지 Points 1 — 착지 뒤 몇 초 동안만. PointLight 없음. 모습만. */
const QUAKE=(()=>{ if(typeof THREE==="undefined"||typeof scene==="undefined") return null;
  const R=(a,b)=>a+Math.random()*(b-a);
  let crack=null, glow=null, slabs=null, rocks=null, dust=null, T=99, X=0, Z=0, Y=0, S=9, BIG=false;
  const NS=7, NR=16, ND=36, sl=[], rk=[], du=[];
  const GROUND=[[150,120,70],[205,215,228],[150,98,58],[150,140,120]];  // 세계별 흙빛(눈밭은 푸른 회색)
  function tex(realm){ const s=512, c=document.createElement("canvas"); c.width=c.height=s; const g=c.getContext("2d"), m=s/2;
    // 가운데 움푹 꺼진 자리
    let gr=g.createRadialGradient(m,m,0,m,m,s*.26); gr.addColorStop(0,"rgba(25,14,6,.9)"); gr.addColorStop(.6,"rgba(50,32,16,.55)"); gr.addColorStop(1,"rgba(50,32,16,0)"); g.fillStyle=gr; g.fillRect(0,0,s,s);
    const lines=[]; const n=11;
    for(let i=0;i<n;i++){ let a=i/n*Math.PI*2+R(-.2,.2), x=m+Math.cos(a)*s*.06, y=m+Math.sin(a)*s*.06, w=R(28,36); const L=s*R(.36,.47), seg=8;
      for(let k=0;k<seg;k++){ const nx=x+Math.cos(a)*L/seg, ny=y+Math.sin(a)*L/seg; lines.push([x,y,nx,ny,w]);
        if(k>1&&k<seg-1&&Math.random()<.45){ const b=a+R(.5,1)*(Math.random()<.5?-1:1); let bx=nx, by=ny, bw=w*.55; for(let j=0;j<3;j++){ const ex=bx+Math.cos(b)*L*.08, ey=by+Math.sin(b)*L*.08; lines.push([bx,by,ex,ey,bw]); bx=ex; by=ey; bw*=.7; } }
        x=nx; y=ny; a+=R(-.4,.4); w=Math.max(5,w*.84); } }
    // 동심 금(땅이 둥글게 꺼진 테)
    for(const rr of [.17,.29]){ let a0=R(0,6); for(let k=0;k<14;k++){ if(Math.random()<.35) continue; const a=a0+k/14*Math.PI*2, b=a+Math.PI*2/14; const r1=s*rr*R(.92,1.08), r2=s*rr*R(.92,1.08); lines.push([m+Math.cos(a)*r1,m+Math.sin(a)*r1,m+Math.cos(b)*r2,m+Math.sin(b)*r2,rr<.2?6:4]); } }
    g.lineCap="round"; g.lineJoin="round";
    const [cr,cg,cb]=GROUND[realm]||GROUND[2]; const lit=`rgba(${Math.min(255,cr+70)},${Math.min(255,cg+60)},${Math.min(255,cb+50)},.85)`;
    // 밝은 가장자리(들린 흙) → 그림자 → 깊은 틈 순서로 겹쳐 그려 깊이감
    g.filter="blur(5px)"; for(const L of lines){ g.strokeStyle="rgba(40,22,8,.45)"; g.lineWidth=L[4]*2.2+10; g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.stroke(); } g.filter="none";
    for(const L of lines){ g.strokeStyle=lit; g.globalAlpha=.55; g.lineWidth=L[4]*.6+3; g.beginPath(); g.moveTo(L[0]-3,L[1]-4); g.lineTo(L[2]-3,L[3]-4); g.stroke(); } g.globalAlpha=1;
    for(const L of lines){ g.strokeStyle="rgba(45,28,14,.85)"; g.lineWidth=L[4]*1.1+4; g.beginPath(); g.moveTo(L[0]+2,L[1]+3); g.lineTo(L[2]+2,L[3]+3); g.stroke(); }
    for(const L of lines){ g.strokeStyle="rgba(8,4,2,1)"; g.lineWidth=L[4]*.8; g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.stroke(); }
    // 흩어진 흙 조각
    for(let i=0;i<70;i++){ const a=R(0,6.28), d=s*R(.08,.44), x=m+Math.cos(a)*d, y=m+Math.sin(a)*d, r=R(2,6); g.fillStyle=Math.random()<.5?lit:"rgba(40,24,12,.8)"; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.userData={lines}; return t; }
  function glowTex(lines,hex){ const s=512, c=document.createElement("canvas"); c.width=c.height=s; const g=c.getContext("2d"); g.lineCap="round";
    // v336: hex 가 있으면 세계 색 빛(보스 쓰러진 자리) — 바깥 번짐(굵고 엷게) + 안쪽 심(가늘고 하얗게)
    const cc=hex?new THREE.Color(hex).offsetHSL(0,.5,-.08):null, rgb=(a,w)=>cc?`rgba(${Math.round((cc.r+(1-cc.r)*w)*255)},${Math.round((cc.g+(1-cc.g)*w)*255)},${Math.round((cc.b+(1-cc.b)*w)*255)},${a})`:null;
    if(cc){ g.filter="blur(6px)"; for(const L of lines){ g.strokeStyle=rgb(.55,0); g.lineWidth=Math.max(6,L[4]*1.6); g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.stroke(); } g.filter="none"; }
    for(const L of lines){ g.strokeStyle=cc?rgb(1,.15):"rgba(255,190,80,1)"; g.lineWidth=Math.max(2,L[4]*.55); g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.stroke(); }
    if(cc) for(const L of lines){ g.strokeStyle=rgb(1,.85); g.lineWidth=Math.max(1,L[4]*.2); g.beginPath(); g.moveTo(L[0],L[1]); g.lineTo(L[2],L[3]); g.stroke(); }
    const m=s/2, gr=g.createRadialGradient(m,m,0,m,m,s*.16); gr.addColorStop(0,cc?rgb(.95,.6):"rgba(255,210,120,.9)"); gr.addColorStop(1,cc?rgb(0,0):"rgba(255,140,40,0)"); g.fillStyle=gr; g.fillRect(0,0,s,s);
    return new THREE.CanvasTexture(c); }
  const TX={};
  function dustTex(){ const c=document.createElement("canvas"); c.width=c.height=64; const g=c.getContext("2d"), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,"rgba(255,255,255,.9)"); gr.addColorStop(.5,"rgba(255,255,255,.4)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); }
  function init(){ const pl=new THREE.PlaneGeometry(1,1);
    const mk=(add)=>{ const m=new THREE.Mesh(pl,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
      m.rotation.order="YXZ"; m.rotation.x=-Math.PI/2; m.userData.noOutline=true; m.userData.noLod=true; m.renderOrder=3; m.visible=false; scene.add(m); return m; };
    crack=mk(false); glow=mk(true); glow.renderOrder=4;  // v336: 금 위에 빛이 그려지게
    const sg=new THREE.BoxGeometry(1.5,.32,1.1); slabs=new THREE.InstancedMesh(sg,new THREE.MeshLambertMaterial({color:0xffffff}),NS);
    const rg=new THREE.DodecahedronGeometry(.28,0); rocks=new THREE.InstancedMesh(rg,new THREE.MeshLambertMaterial({color:0xffffff}),NR);
    for(const im of [slabs,rocks]){ im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled=false; im.userData.noOutline=true; im.userData.noLod=true; im.visible=false; scene.add(im); }
    for(let i=0;i<NS;i++) sl.push({}); for(let i=0;i<NR;i++) rk.push({});
    const dg=new THREE.BufferGeometry(); dg.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(ND*3),3));
    dust=new THREE.Points(dg,new THREE.PointsMaterial({size:2.6,map:dustTex(),transparent:true,opacity:0,depthWrite:false,color:0xd9c7a8}));
    dust.frustumCulled=false; dust.userData.noOutline=true; dust.userData.noLod=true; dust.visible=false; scene.add(dust); for(let i=0;i<ND;i++) du.push({}); }
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3(1,1,1), _c=new THREE.Color();
  function slam(x,z,big){ if(typeof hAt!=="function") return; if(!crack) init(); const realm=G.realm in GROUND?G.realm:2;
    if(!TX[realm]){ const t=tex(realm); TX[realm]={c:t,g:glowTex(t.userData.lines)}; }
    if(big&&!TX[realm].w&&HIGH()){ let hx=null; try{ hx=REALMS[G.realm].c1; }catch(e){} TX[realm].w=glowTex(TX[realm].c.userData.lines,hx||"#ffd95e"); }
    crack.material.map=TX[realm].c; crack.material.needsUpdate=true; glow.material.map=(big&&TX[realm].w)||TX[realm].g; glow.material.blending=(big&&TX[realm].w&&realm===1)?THREE.NormalBlending:THREE.AdditiveBlending; glow.material.needsUpdate=true;  // 눈밭(밝은 땅)에선 더하기 빛이 묻혀서 보통 섞기
    X=x; Z=z; Y=hAt(x,z); T=0; S=big?15:11; BIG=!!big; const rot=R(0,6.28);
    for(const m of [crack,glow]){ m.position.set(x,Y+.12+(m===glow?.02:0),z); m.rotation.y=rot; m.visible=true; } glow.visible=HIGH();
    const [cr,cg,cb]=GROUND[realm]; const eco=ECO();
    // 돌판: 금 테두리에서 비스듬히 솟음
    const ns=eco?5:NS; sl.forEach((o,i)=>{ o.on=i<ns; if(!o.on) return; const a=i/ns*Math.PI*2+R(-.25,.25), d=R(2.6,3.6); o.x=x+Math.sin(a)*d; o.z=z+Math.cos(a)*d; o.y=hAt(o.x,o.z); o.a=a; o.tilt=R(.5,.85); o.sc=R(.8,1.25); o.del=R(0,.06); });
    slabs.count=ns; _c.setRGB(cr/255*.8,cg/255*.8,cb/255*.8); for(let i=0;i<ns;i++) slabs.setColorAt(i,_c.clone().offsetHSL(0,0,R(-.06,.04))); if(slabs.instanceColor) slabs.instanceColor.needsUpdate=true;
    const nr=eco?9:NR; rk.forEach((o,i)=>{ o.on=i<nr; if(!o.on) return; const a=R(0,6.28), sp=R(3,7.5); o.x=x+Math.sin(a)*R(.3,1.5); o.z=z+Math.cos(a)*R(.3,1.5); o.y=Y+.2; o.vx=Math.sin(a)*sp; o.vz=Math.cos(a)*sp; o.vy=R(6,11); o.r=R(0,6); o.vr=R(-9,9); o.sc=R(.6,1.5); o.b=0; });
    rocks.count=nr; for(let i=0;i<nr;i++){ _c.setRGB(cr/255,cg/255,cb/255).offsetHSL(0,0,R(-.18,-.02)); rocks.setColorAt(i,_c); } if(rocks.instanceColor) rocks.instanceColor.needsUpdate=true;
    slabs.visible=rocks.visible=true;
    du.forEach((o,i)=>{ const a=i/ND*Math.PI*2+R(-.1,.1); o.a=a; o.sp=R(5,9); o.h=R(.2,.9); });
    dust.material.color.setRGB(Math.min(1,cr/255+.25),Math.min(1,cg/255+.22),Math.min(1,cb/255+.2)); dust.visible=true;
    try{ tone(55,.35,"sawtooth",0,.12); tone(90,.25,"square",.03,.07); }catch(e){} }
  function tick(dt){ if(T>=6.5||!crack) return; T+=dt;
    const k=T;   // 금: 0.15초에 쩍 퍼지고 4초 뒤부터 서서히 사라짐
    const sc=S*(k<.15?.4+k/.15*.6:1); crack.scale.set(sc,sc,1); glow.scale.set(sc,sc,1);
    crack.material.opacity=k<.15?1:k>4?Math.max(0,1-(k-4)/2.2):1;
    if(glow.visible){ if(BIG){ // v336: 보스 자리 — 금 사이로 세계 색 빛이 차오르며 두근두근 숨 쉬다(3.2초) 서서히 꺼짐
        const rise=Math.min(1,k/.35), fade=k<2?1:Math.max(0,1-(k-2)/1.6), g=rise*fade; glow.material.opacity=Math.min(1,g*(.86+.14*Math.sin(k*7.5))*(k<.3?1.15:1)); if(fade<=0) glow.visible=false; }
      else { const g=Math.max(0,1-k/1.3); glow.material.opacity=g*g*(.8+.2*Math.sin(k*40)); if(g<=0) glow.visible=false; } }
    // 돌판
    let any=false; sl.forEach((o,i)=>{ if(!o.on) return; const t=Math.max(0,k-o.del); const up=t<.12?t/.12:t<2.4?1:Math.max(0,1-(t-2.4)/.8);
      const ov=t<.12?1+(.12-t)*2:t<.3?1+Math.sin((t-.12)/.18*Math.PI)*.12:1;
      _e.set(-o.tilt*up*ov,o.a,0,"YXZ"); _q.setFromEuler(_e); _p.set(o.x,o.y-.35+up*.38,o.z); _s.set(o.sc,o.sc*(.4+up*.6),o.sc); _m.compose(_p,_q,_s); slabs.setMatrixAt(i,_m); });
    slabs.instanceMatrix.needsUpdate=true; slabs.visible=k<3.4;
    // 돌덩이: 튀었다 한 번 통 튀고 멈춘 뒤 가라앉음
    rk.forEach((o,i)=>{ if(!o.on) return; if(o.b<2){ o.vy-=24*dt; o.x+=o.vx*dt; o.z+=o.vz*dt; o.y+=o.vy*dt; o.r+=o.vr*dt; const gy=hAt(o.x,o.z)+.12*o.sc; if(o.y<gy&&o.vy<0){ o.y=gy; o.b++; o.vy=o.b<2?-o.vy*.35:0; o.vx*=o.b<2?.45:0; o.vz*=o.b<2?.45:0; o.vr*=.4; } }
      const sink=k>3?Math.min(1,(k-3)/1.2):0; _e.set(o.r,o.r*.7,o.r*.4); _q.setFromEuler(_e); _p.set(o.x,o.y-sink*.4*o.sc,o.z); const ss=o.sc*(1-sink); _s.set(ss,ss,ss); _m.compose(_p,_q,_s); rocks.setMatrixAt(i,_m); });
    rocks.instanceMatrix.needsUpdate=true; rocks.visible=k<4.3;
    // 먼지 고리: 낮게 퍼지며 엷어짐
    const pa=dust.geometry.attributes.position, dk=Math.min(1,k/1.6), dd=1-Math.pow(1-dk,2.4);
    du.forEach((o,i)=>{ const d=1+dd*o.sp; pa.setXYZ(i,X+Math.sin(o.a)*d,Y+.4+o.h*dd*1.6,Z+Math.cos(o.a)*d); }); pa.needsUpdate=true;
    dust.material.opacity=k<.1?k/.1*.85:Math.max(0,.85*(1-dk)); dust.material.size=2.2+dd*3; dust.visible=dk<1;
    if(T>=6.5){ crack.visible=glow.visible=slabs.visible=rocks.visible=dust.visible=false; } }
  if(typeof useSkill==="function"){ const _us=useSkill; useSkill=function(i){ const before=(typeof P!=="undefined"&&P.sklCd)?P.sklCd[i||0]:1; const out=_us.apply(this,arguments);
    try{ const Sk=RM().skills[i||0]; if(Sk&&Sk.type==="dash"&&before<=0&&P.sklCd[i||0]>0) setTimeout(()=>{ try{ slam(P.x,P.z); }catch(e){ console.warn(e); } },300); }catch(e){} return out; }; }
  /* v335: 보스·거대 보스가 쓰러지면 쓰러진 자리 땅이 크게 쩍 갈라져 몇 초 남음(같은 금·돌판·먼지, 크기 1.4배). 모습만 */
  if(typeof killMob==="function"){ const _km=killMob; killMob=function(m){ let ok=false,x=0,z=0;
    try{ ok=!!m&&!!(m.boss||m.titan)&&!m.arena&&!(typeof inDungeon==="function"&&inDungeon()); if(ok){ x=m.x; z=m.z; } }catch(e){ ok=false; }
    const r=_km.apply(this,arguments); if(ok) setTimeout(()=>{ try{ slam(x,z,true); }catch(e){ console.warn(e); } },220); return r; }; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {slam, get t(){ return T; }, get glow(){ return glow; }};
})();
</script>
