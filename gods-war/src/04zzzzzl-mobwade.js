<script>
/* ================= v252: 🌊 괴물이 얕은 물·호숫가를 지나가면 발밑 물결 고리·물보라 (모습만) =================
   - 내 둘레 32걸음 안 괴물(최대 10마리)이 물(호수·연못·분수 물판 — STEP.waterAt)을 걸으면 걸음마다 퍼지는 물결 고리 + 튀는 물방울, 가끔 「찰방」.
   - 물속에 가만히 서 있으면 천천히 잔물결. 큰 괴물(보스)은 고리·물보라도 크게. 날아다니는 괴물(물 위로 떠 있음)은 안 생김.
   - 내 발걸음 물결(v60 STEP)과 자리를 다투지 않게 따로 작은 묶음(고리 5·물방울 10, 절약 3·5) — 물결이 있을 때만 그림. PointLight 없음. 괴물 움직임·규칙 그대로. */
const MOBWADE=(()=>{ let rings=null, drops=null, ri=0, di=0, snd=0; const st=new WeakMap();
  function init(){ rings=[]; drops=[]; const RG=new THREE.PlaneGeometry(2,2);
    const rc=document.createElement("canvas"); rc.width=rc.height=128; { const g=rc.getContext("2d"), gr=g.createRadialGradient(64,64,0,64,64,64);   // 물결 고리: 안쪽 짙은 물빛 골 + 바깥 하얀 물마루(밝은 물·어두운 물 모두에서 보이게)
      gr.addColorStop(0,"rgba(255,255,255,0)"); gr.addColorStop(.5,"rgba(20,60,110,0)"); gr.addColorStop(.66,"rgba(20,60,110,.55)"); gr.addColorStop(.78,"rgba(255,255,255,1)"); gr.addColorStop(.86,"rgba(235,248,255,.85)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(0,0,128,128); }
    const rt=new THREE.CanvasTexture(rc);
    for(let i=0,n=ECO()?3:5;i<n;i++){ const m=new THREE.Mesh(RG,new THREE.MeshBasicMaterial({map:rt,transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide})); m.rotation.x=-Math.PI/2; m.renderOrder=3; m.visible=false; m.userData.noOutline=true; scene.add(m); rings.push({m,t:1,d:1,sz:1,op:0}); }
    const c=document.createElement("canvas"); c.width=c.height=32; const g=c.getContext("2d"), gr=g.createRadialGradient(16,16,0,16,16,16); gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.45,"rgba(225,245,255,.8)"); gr.addColorStop(1,"rgba(200,235,255,0)"); g.fillStyle=gr; g.fillRect(0,0,32,32); const tx=new THREE.CanvasTexture(c);
    for(let i=0,n=ECO()?5:10;i<n;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,opacity:0})); m.renderOrder=4; m.visible=false; scene.add(m); drops.push({m,t:1,d:1}); } }
  function ring(x,y,z,sz,d,op){ const r=rings[ri=(ri+1)%rings.length]; r.t=0; r.d=d; r.sz=sz; r.op=op; r.m.position.set(x,y+.05,z); r.m.scale.setScalar(.2); r.m.material.opacity=op; r.m.visible=true; }
  function splash(x,y,z,n,big){ for(let i=0;i<n;i++){ const p=drops[di=(di+1)%drops.length], a=Math.random()*6.283; p.x=x; p.y=y+.12; p.z=z; p.vx=Math.cos(a)*rnd(.7,1.8)*big; p.vz=Math.sin(a)*rnd(.7,1.8)*big; p.vy=rnd(2,3.4)*big; p.t=0; p.d=rnd(.38,.55); p.s=rnd(.4,.62)*big; p.m.position.set(x,p.y,z); p.m.visible=true; } }
  function tick(dt){ if(typeof STEP==="undefined"||!STEP.waterAt||typeof mobs==="undefined") return; if(!rings){ if(typeof scene==="undefined") return; init(); }
    snd=Math.max(0,snd-dt); let n=0;
    for(const m of mobs){ if(n>=10) break; if(!m||!m.mesh||m.hp<=0||m.titan||!m.mesh.visible) continue; const dx=m.x-P.x, dz=m.z-P.z; if(dx*dx+dz*dz>1024) continue; n++;
      const s=st.get(m)||{x:m.x,z:m.z,acc:0,idle:rnd(0,1.5)}; const mv=Math.hypot(m.x-s.x,m.z-s.z); s.x=m.x; s.z=m.z; st.set(m,s); if(mv>3) continue;   // 순간이동은 무시
      const w=STEP.waterAt(m.x,m.z,m.mesh.position.y); if(!w){ s.acc=0; continue; }
      const big=m.boss?1.7:Math.max(.8,Math.min(1.4,m.scale||1)), stride=1.05*big;
      if(mv>.001){ s.acc+=mv; s.idle=1.2; if(s.acc>=stride){ s.acc=0; const sx=(Math.random()-.5)*.5*big, sz=(Math.random()-.5)*.5*big;
          ring(m.x+sx,w.y,m.z+sz,1.6*big,.9,1); splash(m.x+sx,w.y,m.z+sz,ECO()?1:(HIGH()?3:2),big*(m.state==="chase"?1.15:1));
          if(!snd&&dx*dx+dz*dz<196){ snd=.28; try{ tone(700+Math.random()*300,.05,"sine",0,.025); }catch(e){} } } }
      else { s.idle-=dt; if(s.idle<=0){ s.idle=1.6; ring(m.x,w.y,m.z,1.2*big,1.4,.6); } } }
    for(const r of rings){ if(!r.m.visible) continue; r.t+=dt; const k=r.t/r.d; if(k>=1){ r.m.visible=false; continue; } r.m.scale.setScalar(.25+r.sz*(1-Math.pow(1-k,2.2))); r.m.material.opacity=r.op*(1-k)*(1-k*.3); }
    for(const p of drops){ if(!p.m.visible) continue; p.t+=dt; const k=p.t/p.d; if(k>=1){ p.m.visible=false; continue; } const t=p.t; p.m.position.set(p.x+p.vx*t,p.y+p.vy*t-6*t*t,p.z+p.vz*t); p.m.scale.setScalar(p.s*(1-k*.4)); p.m.material.opacity=.95*(1-k*k); } }
  XTICK.push(dt=>{ try{ tick(dt); }catch(err){ console.warn(err); } });
  return {tick,ring:(a,b,c,d,e,f)=>{ if(rings) ring(a,b,c,d,e,f); },splash:(a,b,c,n,g)=>{ if(drops) splash(a,b,c,n,g); },_n:()=>rings?rings.filter(r=>r.m.visible).length+drops.filter(d=>d.m.visible).length:-1};
})();
</script>
