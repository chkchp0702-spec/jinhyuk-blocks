<script>
/* v207: 보스 단계(페이즈) 바뀌는 순간 연출 — 보스 머리 위에서 「크아아앙!」 포효 글씨가 흔들리며 터지고,
   화면 가장자리가 붉게 두 번 쿵쿵, 보스 발밑에 붉은 충격파 + 카메라 흔들림 + 낮은 울음 소리.
   BOSSBAR.update 를 감싸 단계가 올라갈 때만 한 번(모습만 — 보스 능력·체력 그대로). 3D 는 기존 SFX 몇 장, 글씨는 DOM 1개(애니메이션 1회). */
const BPHASE=(()=>{ let el=null; const _v=new THREE.Vector3();
  const TXT=[null,["크아아앙!!","화가 났다!"],["크오오오오!!!","마지막 힘!"]];
  function roar(m,ph){ const T=TXT[ph]; if(!T) return;
    if(!el){ el=document.createElement("div"); el.id="bossRoar"; document.body.appendChild(el); }
    let x=innerWidth/2, y=innerHeight*.42;
    try{ const hy=(m.mesh?m.mesh.position.y:hAt(m.x,m.z))+((m.mesh&&m.mesh.userData.h)||4)*(m.scale||1)+.8; _v.set(m.x,hy,m.z).project(camera);
      if(_v.z<1){ x=(_v.x*.5+.5)*innerWidth; y=(-_v.y*.5+.5)*innerHeight; } }catch(e){}
    x=clamp(x,150,innerWidth-150); y=clamp(y,innerHeight*.3,innerHeight*.62);
    el.innerHTML="<b>"+[...T[0]].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join("")+"</b>";
    el.className="p"+ph; el.style.left=x+"px"; el.style.top=y+"px"; void el.offsetWidth; el.classList.add("on"); }
  function edge(ph){ const h=document.getElementById("hurtdir"); if(!h) return;
    h.style.background=`radial-gradient(ellipse at 50% 50%,rgba(255,0,0,0) ${ph===2?40:50}%,rgba(220,20,10,.55) 78%,rgba(120,0,0,.9) 100%)`;
    h.classList.remove("on","bph"); void h.offsetWidth; h.classList.add("bph"); clearTimeout(edge._t); edge._t=setTimeout(()=>h.classList.remove("bph"),1350); }
  function fire(m,ph){ roar(m,ph); edge(ph);
    try{ P.shake=Math.max(P.shake||0,ECO()?.6:1.1); }catch(e){}
    try{ const r=m.titan?14:Math.max(6,(m.scale||1)*4); const c=ph===2?0xff2a10:0xff6a20; SFX.shock(m.x,m.z,c,r,.8); SFX.glow(m.x,(m.mesh?m.mesh.position.y:hAt(m.x,m.z))+2.5,m.z,c,r*.5,.5); if(!ECO()) setTimeout(()=>{ try{ SFX.shock(m.x,m.z,0xffd060,r*.7,.6); }catch(e){} },160); }catch(e){}
    try{ tone(ph===2?62:78,.7,"sawtooth",.05,.16); tone(ph===2?93:117,.55,"square",.1,.06); }catch(e){} }
  const u=BOSSBAR.update.bind(BOSSBAR);
  BOSSBAR.update=function(near){ const prev=this.cur===near?this.ph:null; u(near); if(near&&prev!=null&&this.ph>prev){ try{ fire(near,this.ph); }catch(e){} } };
  return {fire};
})();
</script>
