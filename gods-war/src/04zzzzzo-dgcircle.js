<script>
/* ================= v255: 🌀 미궁 입구 둘레 바닥에 푸른·보라 마법진이 천천히 돎 (모습만) =================
   수도마다 있는 「신들의 미궁」 보라 문 앞 바닥에 둥근 마법진(바깥 룬 글자 띠 + 안쪽 육각별)이 깔림.
   바깥 띠와 안쪽 별이 서로 반대로 천천히 돌고, 숨 쉬듯 밝아졌다 어두워짐. 오늘 정복했으면 금빛으로.
   선마다 짙은 보라 그늘을 먼저 그려서 흰 눈밭에서도 또렷. 캔버스 그림 2장(한 번만), 판 2장이 같은 그림을 나눠 씀.
   문에서 70걸음 안일 때만 그림(그리기 +2, 한 번에 문 하나만 가까움), 미궁 안에선 숨김. PointLight 없음, 규칙 그대로. */
const DGCIRCLE=(()=>{
  let list=null, texO=null, texI=null;
  function draw(inner){ const S=HIGH()&&!ECO()?512:256, c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d"), m=S/2, k=S/512;
    function ring(r,w){ x.lineWidth=(w+8)*k; x.strokeStyle="rgba(36,8,90,.85)"; x.beginPath(); x.arc(m,m,r*k,0,Math.PI*2); x.stroke(); x.lineWidth=w*k; x.strokeStyle="#e6d6ff"; x.beginPath(); x.arc(m,m,r*k,0,Math.PI*2); x.stroke(); }
    function path(pts,w){ for(const p of [[w+8,"rgba(36,8,90,.85)"],[w,"#e6d6ff"]]){ x.lineWidth=p[0]*k; x.strokeStyle=p[1]; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(m+q[0]*k,m+q[1]*k):x.moveTo(m+q[0]*k,m+q[1]*k)); x.closePath(); x.stroke(); } }
    x.lineJoin="round"; x.lineCap="round";
    if(!inner){ // 바깥 띠: 두 겹 고리 + 룬 글자 + 작은 점 고리
      const g=x.createRadialGradient(m,m,170*k,m,m,250*k); g.addColorStop(0,"rgba(120,80,255,0)"); g.addColorStop(.55,"rgba(80,40,200,.55)"); g.addColorStop(1,"rgba(120,80,255,0)"); x.fillStyle=g; x.fillRect(0,0,S,S);
      ring(244,5); ring(226,3); ring(178,4);
      const R="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"; x.textAlign="center"; x.textBaseline="middle"; x.font=`900 ${Math.round(30*k)}px serif`;
      for(let i=0;i<24;i++){ const a=i/24*Math.PI*2; x.save(); x.translate(m+Math.cos(a)*202*k,m+Math.sin(a)*202*k); x.rotate(a+Math.PI/2);
        x.lineWidth=8*k; x.strokeStyle="rgba(36,8,90,.9)"; x.strokeText(R[i],0,0); x.fillStyle="#f0e6ff"; x.fillText(R[i],0,0); x.restore(); }
      for(let i=0;i<48;i++){ const a=(i+.5)/48*Math.PI*2; x.fillStyle=i%4?"rgba(230,214,255,.75)":"#fff"; x.beginPath(); x.arc(m+Math.cos(a)*235*k,m+Math.sin(a)*235*k,(i%4?2.2:4)*k,0,Math.PI*2); x.fill(); }
    } else { // 안쪽: 육각별 + 작은 고리 + 가운데 눈
      const g=x.createRadialGradient(m,m,0,m,m,170*k); g.addColorStop(0,"rgba(110,70,240,.6)"); g.addColorStop(.6,"rgba(90,50,220,.3)"); g.addColorStop(1,"rgba(120,90,255,0)"); x.fillStyle=g; x.fillRect(0,0,S,S);
      const tri=o=>[0,1,2].map(i=>{ const a=o+i/3*Math.PI*2; return [Math.cos(a)*160,Math.sin(a)*160]; });
      path(tri(-Math.PI/2),4); path(tri(Math.PI/2),4); ring(160,3); ring(82,4); ring(40,3);
      for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+Math.PI/6; x.fillStyle="#fff"; x.beginPath(); x.arc(m+Math.cos(a)*120*k,m+Math.sin(a)*120*k,6*k,0,Math.PI*2); x.fill(); }
      x.fillStyle="#fff"; x.beginPath(); x.arc(m,m,14*k,0,Math.PI*2); x.fill(); }
    const t=new THREE.CanvasTexture(c); try{ t.anisotropy=4; }catch(e){} return t; }
  function mk(tex,r){ const geo=new THREE.PlaneGeometry(r*2,r*2); geo.rotateX(-Math.PI/2);
    const ma=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.9,color:0xb89aff,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const me=new THREE.Mesh(geo,ma); me.renderOrder=2; me.userData.noOutline=true; me.userData.noLod=true; me.visible=false; scene.add(me); return me; }
  function init(){ if(typeof DG==="undefined"||!DG.doors||!DG.doors.length) return false; texO=draw(false); texI=draw(true); list=[];
    DG.doors.forEach(d=>{ const y=hAt(d.x,d.z)+.07; const o=mk(texO,3.6), i=mk(texI,2.5); o.position.set(d.x,y,d.z); i.position.set(d.x,y+.01,d.z); list.push({d,o,i}); }); return true; }
  const GOLD=new THREE.Color(0xffd77a), VIO=new THREE.Color(0xb89aff);
  function tick(dt){ if(typeof started==="undefined"||!started) return; if(!list&&!init()) return; const tn=performance.now()/1000, inDg=DG.on;
    let done=false; try{ done=G.dgDay===dgDay(); }catch(e){}
    for(const L of list){ const near=!inDg&&Math.hypot(P.x-L.d.x,P.z-L.d.z)<70; L.o.visible=L.i.visible=near; if(!near) continue;
      L.o.rotation.y+=dt*.25; L.i.rotation.y-=dt*.45; const b=.78+Math.sin(tn*2.2)*.16, c=done?GOLD:VIO;
      L.o.material.opacity=b; L.i.material.opacity=Math.min(1,b+.08); L.o.material.color.copy(c); L.i.material.color.copy(c);
      const s=1+Math.sin(tn*2.2)*.02; L.i.scale.set(s,1,s); } }
  XTICK.push(tick); return {tick,get list(){ return list; }};
})();
</script>
