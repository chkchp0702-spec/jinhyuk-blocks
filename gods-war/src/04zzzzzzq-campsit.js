<script>
/* ================= v321 그래픽: 모닥불 둘레에 앉아 불 쬐는 쉬는 친구 =================
   들판 모닥불(v318 CAMPFIRE) 가까이에 그 들판에서 혼자 수련하는 쉬는 친구(💤)가 있으면,
   두 명까지 불 양옆 땅바닥에 다리를 쭉 뻗고 앉아 불을 바라봄(발이 불 쪽). 몸이 숨 쉬듯 살짝 들썩·고개 끄덕.
   쉬는 친구 몸·꿈빛·이름표는 그대로, 자리·자세만 바꿈(수련 계산·명부·함께하기 그대로).
   그리기 호출 0 추가(뼈만 돌림), PointLight 없음. 내가 60m 안일 때만 자세 계산. */
const CAMPSIT=(()=>{ if(typeof tickGhosts!=="function"||typeof CAMPFIRE==="undefined"||!CAMPFIRE.list) return {};
  const SEATS=[[0,2.35],[0,-2.35],[-1.75,1.6]];       // 모닥불 안쪽 좌표(불 둘레 돌 밖, 통나무 피함)
  const _v=new THREE.Vector3(), _q=new THREE.Quaternion(), _qp=new THREE.Quaternion(), _ax=new THREE.Vector3();
  function seatOf(c,k){ c.g.updateMatrixWorld(true); _v.set(SEATS[k][0],0,SEATS[k][1]); c.g.localToWorld(_v); return [_v.x,_v.z]; }
  function campFor(g){ for(let i=0;i<CAMPFIRE.list.length;i++){ const c=CAMPFIRE.list[i]; if(!c) continue; const rg=REGIONS[i*3+1]; if(rg&&g.rg===rg.id) return c; } return null; }
  const _tg=tickGhosts;
  tickGhosts=function(dt){
    try{ const used=new Map(); for(const id in GHOSTS){ const g=GHOSTS[id]; if(g.seat&&CAMPFIRE.list.indexOf(g.seat.c)<0) g.seat=null; if(g.seat){ const n=used.get(g.seat.c)||0; used.set(g.seat.c,n|(1<<g.seat.k)); } }
      for(const id in GHOSTS){ const g=GHOSTS[id]; if(g.seat) continue; const c=campFor(g); if(!c) continue; const u=used.get(c)||0; let k=-1; for(let j=0;j<2;j++) if(!(u&(1<<j))){ k=j; break; } if(k<0) continue;
        g.seat={c,k}; used.set(c,u|(1<<k)); }
      for(const id in GHOSTS){ const g=GHOSTS[id]; if(!g.seat) continue; const [sx,sz]=seatOf(g.seat.c,g.seat.k);
        // 앉으러 걸어가는 동안은 원래 걸음, 다 오면 자리 고정
        g.tx=sx; g.tz=sz; g.t=99; g.fight=null; if(Math.hypot(g.x-sx,g.z-sz)<1.05){ g.x=sx; g.z=sz; } }
    }catch(e){ console.warn(e); }
    const r=_tg.apply(this,arguments);
    try{ for(const id in GHOSTS){ const g=GHOSTS[id]; if(!g.seat||!g.mesh) continue; const c=g.seat.c; g.sit=(g.x===seatOf(c,g.seat.k)[0])&&Math.hypot(g.x-P.x,g.z-P.z)<60;
        if(g.sit){ g.mesh.rotation.y=Math.atan2(c.x-g.x,c.z-g.z); g.sitY=g.mesh.position.y; } } }catch(e){ console.warn(e); }
    return r; };
  function bones(m){ if(m.userData.sitB!==undefined) return m.userData.sitB; const b={}; m.traverse(o=>{ if(o.isBone&&/^(hips|spine|head|upperlegl|upperlegr|lowerlegl|lowerlegr|upperarml|upperarmr)$/.test(o.name)) b[o.name]=o; });
    m.userData.sitB=(b.hips&&b.upperlegl&&b.upperlegr)?b:null; return m.userData.sitB; }
  // 몸(아바타)의 축 기준으로 뼈를 돌림: 부모 세계 회전을 거쳐 뼈 자기 좌표로 바꿔 곱함
  function turn(b,axis,ang){ const U=b.userData; if(U.sitPost&&b.quaternion.equals(U.sitPost)) b.quaternion.copy(U.sitPre); else if(!U.sitPre){ U.sitPre=new THREE.Quaternion(); U.sitPost=new THREE.Quaternion(); } U.sitPre.copy(b.quaternion); b.parent.getWorldQuaternion(_qp); _ax.copy(axis); _q.setFromAxisAngle(_ax,ang); const inv=_qp.clone().invert(); b.quaternion.premultiply(inv.multiply(_q).multiply(_qp)); U.sitPost.copy(b.quaternion); b.updateMatrixWorld(true); }
  const _tm=tickMixers; const R=new THREE.Vector3(), F=new THREE.Vector3(), _h=new THREE.Vector3();
  tickMixers=function(dt){ const r=_tm.apply(this,arguments);
    try{ const tn=performance.now()/1000; for(const id in GHOSTS){ const g=GHOSTS[id]; if(!g.sit||!g.mesh) continue; const m=g.mesh; const B=bones(m); if(!B) continue;
        m.updateMatrixWorld(true); R.set(1,0,0).applyQuaternion(m.quaternion); F.set(0,0,1).applyQuaternion(m.quaternion);
        if(m.userData.sitH0==null){ B.hips.getWorldPosition(_h); m.userData.sitH0=(_h.y-m.position.y)/Math.max(.01,m.scale.y); }
        const br=Math.sin(tn*1.6+g.x)*.5+.5;
        turn(B.upperlegl,R,-1.45); turn(B.upperlegr,R,-1.52);            // 허벅지를 앞으로(다리 쭉 뻗기)
        if(B.lowerlegl) turn(B.lowerlegl,R,.22); if(B.lowerlegr) turn(B.lowerlegr,R,.12);   // 무릎 살짝 굽힘
        if(B.spine) turn(B.spine,R,.18+br*.05);                            // 상체 살짝 뒤로 기대고 숨 쉼
        if(B.upperarml) turn(B.upperarml,F,-.35); if(B.upperarmr) turn(B.upperarmr,F,.35);   // 팔은 몸 옆으로 내려 땅 짚기
        if(B.head) turn(B.head,R,-.12+Math.sin(tn*.7+g.z)*.08);           // 불 바라보며 꾸벅
        if(g.sitY!=null) m.position.y=g.sitY-m.userData.sitH0*m.scale.y*.74; } }catch(e){ console.warn(e); }
    return r; };
  return {SEATS};
})();
</script>
