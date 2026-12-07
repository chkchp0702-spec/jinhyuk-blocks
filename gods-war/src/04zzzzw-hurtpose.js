<script>
/* ================= v225 그래픽: 내 캐릭터가 맞으면 몸이 뒤로 휘청(피격 반응 자세) =================
   v121 STAG(몸 전체 기울기) 위에 겹쳐, 맞는 순간 ①때린 괴물 반대쪽으로 상체가 확 젖혀지고(앞에서 맞으면 뒤로, 옆에서 맞으면 옆으로)
   ②고개가 한 박자 늦게 더 크게 꺾였다가 ③용수철처럼 출렁 되돌아옴(약 0.45초). 큰 피해일수록 크게.
   LEAN 과 같은 방식 — 애니메이션 믹서가 뼈를 움직인 "뒤"에 hips·spine·head 뼈에 살짝 더함.
   위치·피해·무적 시간·규칙 그대로, 모습만. 뼈 3개 회전만이라 그리기 호출 0. */
const HURTPOSE=(()=>{ let bones=null, owner=null, px=0, pv=0, rz=0, rv=0, hx=0, hv=0, lastHp=null;
  function findBones(){ const u=player&&player.userData; if(!u||!u.gl) return null; if(owner===player&&bones) return bones; owner=player; bones={};
    player.traverse(o=>{ if(!o.isBone) return; const n=o.name.toLowerCase(); if(n==="hips") bones.hips=o; else if(n==="spine") bones.spine=o; else if(n==="chest") bones.chest=o; else if(n==="head") bones.head=o; }); return bones; }
  function near(){ let best=null, bd=16; try{ for(const m of mobs){ if(m.hp<=0) continue; const d=Math.hypot(m.x-P.x,m.z-P.z); if(d<bd){ bd=d; best=m; } } }catch(e){} return best; }
  function kick(){ try{ if(!player||!player.userData.gl||P.dead||P.ride) return;
      let pow=.75; try{ const mhp=stat().mhp; if(lastHp!=null&&lastHp>P.hp) pow=Math.min(1.25,.6+(lastHp-P.hp)/mhp*6); }catch(e){}
      let fr=1, sd=0; const m=near();
      if(m){ const dx=m.x-P.x, dz=m.z-P.z, L=Math.hypot(dx,dz)||1, ry=player.rotation.y, s=Math.sin(ry), c=Math.cos(ry);
        fr=(dx*s+dz*c)/L; sd=(dx*c-dz*s)/L; }
      /* 앞에서 맞으면 뒤로 젖힘(음수), 뒤에서 맞으면 앞으로 꺾임 */
      pv+=-(fr>=-.2?1:-.7)*Math.max(.45,Math.abs(fr))*5.5*pow;
      rv+=-sd*4.5*pow;
      hv+=-(fr>=-.2?1:-.6)*8*pow;
    }catch(e){} }
  function post(dt){ try{ if(!started||!player||dt<=0) return; if(typeof P!=="undefined") lastHp=P.hp;
      const B=findBones(); if(!B||!B.hips) return;
      if(P.dead||P.ride||!player.visible){ px=pv=rz=rv=hx=hv=0; return; }
      const d=Math.min(dt,.05);
      /* 용수철: 빨리 젖혀졌다가 살짝 넘치며 되돌아옴 */
      pv+=(-px*160-pv*13)*d; px+=pv*d; rv+=(-rz*160-rv*13)*d; rz+=rv*d; hv+=(-hx*120-hv*10)*d; hx+=hv*d;
      px=Math.max(-.55,Math.min(.4,px)); rz=Math.max(-.4,Math.min(.4,rz)); hx=Math.max(-.7,Math.min(.5,hx));
      if(Math.abs(px)+Math.abs(rz)+Math.abs(hx)+Math.abs(pv)+Math.abs(rv)+Math.abs(hv)<.003){ px=pv=rz=rv=hx=hv=0; return; }
      B.hips.rotation.x+=px*.35; B.hips.rotation.z+=rz*.4;
      const sp=B.spine||B.chest; if(sp){ sp.rotation.x+=px*.65; sp.rotation.z+=rz*.6; }
      if(B.head) B.head.rotation.x+=hx*.5;
    }catch(e){} }
  return {kick,post,get pose(){ return [px,rz,hx]; }};
})();
{ const _h=HURTFX.hit; HURTFX.hit=function(){ try{ _h.apply(this,arguments); }finally{ HURTPOSE.kick(); } }; }
{ const _tm=tickMixers; tickMixers=function(dt){ _tm(dt); HURTPOSE.post(dt); }; }
</script>
