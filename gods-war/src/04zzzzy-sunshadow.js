<script>
/* ================= v227 그래픽: 해 따라 길어지는 발밑 그림자 =================
   배터리 절약(기본)·보통 그래픽에선 진짜 그림자 대신 발밑 동그란 그림자만 있어, 하루 내내 똑같이 동그랬음.
   이제 해 위치(밤낮 8분 주기, dayNight 와 같은 식)를 따라 ①해 반대쪽으로 그림자가 늘어나고
   ②한낮엔 짧고 동그랗게, 해 뜰 때·질 때는 길게(최대 약 2.8배) ③밤엔 다시 동그랗고 흐리게.
   내 캐릭터·친구·괴물의 원래 그림자 판(원 1장)을 돌리고 늘리기만 — 그리기 호출·폴리곤 0.
   진짜 그림자가 켜진 모드(높음 + 절약 끔)·미궁·집 안에선 손대지 않음(원래 동그라미). 모습만.
   SUNSHADOW.force=0~1(하루 중 시각) 시험용. */
const SUNSHADOW=(()=>{ const S={dx:0,dz:0,k:1,op:1,on:false,force:null};
  const tmp=new THREE.Vector3();
  function sun(){ /* 03b-visual.js dayNight 의 해 위치와 같게 */
    const t=S.force!=null?S.force:((Date.now()/1000)%DAY.len)/DAY.len; const ang=t*Math.PI*2, elev=Math.sin(ang);
    const sx=Math.cos(ang)*90, sz=40, sy=20+Math.max(0,elev)*80+10; const hz=Math.hypot(sx,sz);
    S.dx=-sx/hz; S.dz=-sz/hz;                                     // 해 반대쪽
    const day=clamp((elev+.18)/.3,0,1);                           // 해가 지평선 아래로 가면 동그랗게
    S.k=1+clamp(hz/sy-.35,0,3)*.62*day;                           // 한낮 ≈1.0 · 노을 ≈2.8
    S.op=.72+.28*day;                                            // 밤엔 조금 흐리게
    S.on=!(HIGH()&&!ECO())&&!(typeof DG!=="undefined"&&DG.on)&&!(typeof HM!=="undefined"&&HM.on); }
  function base(sh){ const u=sh.userData; if(u.ssR==null){ u.ssR=(sh.geometry&&sh.geometry.parameters&&sh.geometry.parameters.radius)||1; u.ssY=sh.position.y; u.ssO=sh.material.opacity; } return u; }
  /* sh: 그룹 g 바로 아래 바닥 원(rotation.x=-PI/2). 그룹 회전(y)·크기를 풀어 해 반대쪽으로 늘림 */
  function shape(g,sh,keepScale){ if(!g||!sh) return; const u=base(sh);
    const a=g.rotation.y||0, c=Math.cos(a), s=Math.sin(a), gs=(g.scale.x+g.scale.z)/2||1;
    if(!S.on){ if(u.ssOn){ u.ssOn=0; sh.rotation.z=0; sh.position.x=sh.position.z=0; if(!keepScale){ sh.scale.set(u.ssS||1,u.ssS||1,1); sh.material.opacity=u.ssO; } } return; }
    const lx=S.dx*c-S.dz*s, lz=S.dx*s+S.dz*c;                     // 그룹 안 방향
    sh.rotation.z=Math.atan2(-lz,lx);                             // 원의 x축 → 그림자 방향
    if(!keepScale){ if(!u.ssOn) u.ssS=sh.scale.x; sh.scale.set(u.ssS,u.ssS,1); sh.material.opacity=u.ssO*S.op; }
    else sh.material.opacity*=S.op;
    const bx=sh.scale.x; sh.scale.x=bx*S.k; sh.scale.y=sh.scale.y*(1-(S.k-1)*.06);   // 길게 늘이며 폭은 살짝 좁게
    const off=u.ssR*bx*(S.k-1)*.82; sh.position.x=lx*off; sh.position.z=lz*off;        // 발이 그림자 시작에 오게 밀기
    if(!keepScale) sh.material.opacity*=(.8+.2/S.k);
    u.ssOn=1; }
  function findSh(g){ if(!g) return null; if(g.userData.sh) return g.userData.sh; if(g.userData.ssSh!==undefined) return g.userData.ssSh; let f=null;
    for(const o of g.children){ if(o.isMesh&&o.geometry&&o.geometry.type==="CircleGeometry"&&o.material&&o.material.isMeshBasicMaterial&&o.material.transparent&&Math.abs(o.rotation.x+Math.PI/2)<.01&&o.position.y<.1){ f=o; break; } }
    g.userData.ssSh=f; return f; }
  let acc=1;
  function tick(dt){ try{ if(typeof started==="undefined"||!started) return; acc+=dt; if(acc>.5){ acc=0; sun(); }
      if(typeof player!=="undefined"&&player) shape(player,findSh(player),false);
      if(typeof PEERS!=="undefined") for(const id in PEERS){ const o=PEERS[id]; if(o&&o.mesh&&o.mesh.visible){ const dx=o.mesh.position.x-P.x, dz=o.mesh.position.z-P.z; if(dx*dx+dz*dz<70*70) shape(o.mesh,findSh(o.mesh),false); } }
    }catch(e){} }
  return {tick,shape,S,set force(v){ S.force=v; acc=1; },get force(){ return S.force; }};
})();
/* 괴물: MOBSHADE.apply(높이 따라 작게·흐리게) 뒤에 방향·길이만 더함 */
{ const _a=MOBSHADE.apply; MOBSHADE.apply=function(m,d){ _a(m,d); try{ if(m&&m.mesh&&m.hp>0&&d<=70) SUNSHADOW.shape(m.mesh,m.mesh.userData.sh,true); }catch(e){} }; }
{ const _tm=tickMixers; tickMixers=function(dt){ _tm(dt); SUNSHADOW.tick(dt); }; }
</script>
