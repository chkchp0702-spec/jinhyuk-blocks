<script>
/* ================= v220: 정예 괴물 발밑 금빛 룬 마법진 + 위로 피어오르는 불씨 =================
   정예(makeElite) 괴물 발밑의 밋밋한 금빛 고리를 → 룬 글자·눈금·뾰족 별이 새겨진 둥근 마법진 그림으로 바꾸고
   (원래처럼 천천히 돌며 숨 쉬듯 커졌다 작아짐), 몸 둘레에서 금빛→주황 불씨가 하늘하늘 피어오름.
   그리기: 마법진은 원래 고리 자리 그대로(+0), 불씨는 모든 정예 합쳐 점 묶음 1개(가까운 정예가 있을 때만). 모습만 — 능력 그대로. */
const ELITEFX=(()=>{ if(typeof THREE==="undefined") return {};
  let tex=null, geo=null, mt=null;
  function T(){ if(tex) return tex; const S=256, c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d"); const C=S/2;
    x.translate(C,C);
    // 안쪽 은은한 빛
    const g=x.createRadialGradient(0,0,C*.35,0,0,C*.98); g.addColorStop(0,"rgba(255,200,80,0)"); g.addColorStop(.62,"rgba(255,200,80,.16)"); g.addColorStop(.8,"rgba(255,215,120,.38)"); g.addColorStop(.9,"rgba(255,200,80,.12)"); g.addColorStop(1,"rgba(255,200,80,0)"); x.fillStyle=g; x.beginPath(); x.arc(0,0,C,0,6.283); x.fill();
    x.lineCap="round"; x.lineJoin="round";
    const strokes=(col,W,K)=>{ x.strokeStyle=col;
    // 바깥 굵은 고리 + 가는 고리 두 줄
    x.globalAlpha=Math.min(1,1*K); x.lineWidth=5+W; x.beginPath(); x.arc(0,0,C*.9,0,6.283); x.stroke();
    x.globalAlpha=Math.min(1,.85*K); x.lineWidth=2+W; x.beginPath(); x.arc(0,0,C*.8,0,6.283); x.stroke(); x.beginPath(); x.arc(0,0,C*.56,0,6.283); x.stroke();
    // 고리 사이 눈금
    x.globalAlpha=Math.min(1,.75*K); x.lineWidth=2+W; for(let i=0;i<48;i++){ const a=i/48*6.283, r0=C*.8, r1=C*(i%4===0?.9:.85); x.beginPath(); x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); x.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); x.stroke(); }
    // 룬 글자 12개(직선 획만 — 지어낸 무늬)
    const R=C*.68; x.lineWidth=2.6+W; x.globalAlpha=Math.min(1,.95*K); let sd=7; const rr=()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
    for(let i=0;i<12;i++){ const a=i/12*6.283+.26; x.save(); x.translate(Math.cos(a)*R,Math.sin(a)*R); x.rotate(a+Math.PI/2); const h=11, w=6; x.beginPath();
      x.moveTo(0,-h); x.lineTo(0,h);                                   // 줄기
      const k=(rr()*4)|0; if(k===0){ x.moveTo(0,-h*.4); x.lineTo(w,-h); x.moveTo(0,-h*.4); x.lineTo(-w,-h); }
      else if(k===1){ x.moveTo(0,-h*.2); x.lineTo(w,h*.3); x.moveTo(0,h*.3); x.lineTo(-w,h*.8); }
      else if(k===2){ x.moveTo(-w,-h*.5); x.lineTo(w,-h*.1); x.moveTo(-w,h*.2); x.lineTo(w,h*.6); }
      else { x.moveTo(0,-h); x.lineTo(w,-h*.3); x.lineTo(0,h*.3); }
      x.stroke(); x.restore(); }
    // 가운데 뾰족 별(8갈래)
    x.globalAlpha=Math.min(1,.5*K); x.lineWidth=2+W; x.beginPath(); for(let i=0;i<16;i++){ const a=i/16*6.283, r=i%2?C*.2:C*.5; const px=Math.cos(a)*r, py=Math.sin(a)*r; i?x.lineTo(px,py):x.moveTo(px,py); } x.closePath(); x.stroke();
    };
    strokes("rgba(70,30,0,.55)",3.5,.8);   // 어두운 밑선 — 밝은 눈밭·모래에서도 또렷
    strokes("#fff",0,1);
    tex=new THREE.CanvasTexture(c); return tex; }
  function look(){ if(!geo){ geo=new THREE.PlaneGeometry(3.7,3.7); }   // 원래 고리처럼 XY 판 — 괴물 쪽에서 rotation.x=-PI/2 로 눕혀 씀
    if(!mt) mt=new THREE.MeshBasicMaterial({map:T(),color:0xffa526,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide});   // 보통 섞기 — 더하기 섞기는 하얀 눈밭에서 안 보임
    return [geo,mt]; }
  function dress(m){ try{ if(!m||!m.elite||!m.aura||m._ea) return; const [g,mm]=look(); m.aura.geometry=g; m.aura.material=mm; m.aura.userData.noOutline=true; m.aura.renderOrder=2; m._ea=true; }catch(e){} }
  if(typeof makeElite==="function"){ const _me=makeElite; makeElite=function(m){ const r=_me.apply(this,arguments); dress(m); return r; }; }

  // ---- 불씨: 정예 몸 둘레에서 피어오르는 금빛 점들(모든 정예 합쳐 1묶음) ----
  const N=200, pos=new Float32Array(N*3), age=new Float32Array(N), life=new Float32Array(N), sd=new Float32Array(N), vel=new Float32Array(N*3);
  for(let i=0;i<N;i++){ age[i]=1; life[i]=1; pos[i*3+1]=-999; sd[i]=Math.random(); }
  const pg=new THREE.BufferGeometry(); pg.setAttribute("position",new THREE.BufferAttribute(pos,3)); const aT=new THREE.BufferAttribute(new Float32Array(N),1); pg.setAttribute("aT",aT); pg.setAttribute("aS",new THREE.BufferAttribute(sd,1));
  const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uPx:{value:Math.min(2,window.devicePixelRatio||1)}},
    vertexShader:"uniform float uPx; attribute float aT; attribute float aS; varying float vT; void main(){ vT=aT; vec4 mv=modelViewMatrix*vec4(position,1.); float sz=(1.-aT*.55)*(.55+aS*.5); gl_PointSize=uPx*sz*280./max(1.,-mv.z); gl_Position=projectionMatrix*mv; }",
    fragmentShader:"varying float vT; void main(){ vec2 c=gl_PointCoord*2.-1.; c.y*=.8; float r=length(c); if(r>1.) discard; float core=1.-smoothstep(0.,.35,r), g=pow(1.-r,2.);"+
      " float fade=smoothstep(0.,.12,vT)*(1.-smoothstep(.55,1.,vT)); vec3 col=mix(vec3(1.,.93,.6),vec3(1.,.42,.1),smoothstep(.15,.8,vT)); float a=(g*.9+core*.9)*fade; gl_FragColor=vec4(col*a*1.25,a); }"});
  const pts=new THREE.Points(pg,pm); pts.frustumCulled=false; pts.renderOrder=4; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts);
  let head=0, acc=0, scan=0; let near=[];
  function emit(m){ const i=head; head=(head+1)%N; const s=m.scale||1, a=Math.random()*6.283, r=(1.05+Math.random()*.6)*s; const y=hAt(m.x,m.z);
    pos[i*3]=m.x+Math.cos(a)*r; pos[i*3+1]=y+.15+Math.random()*.5*s; pos[i*3+2]=m.z+Math.sin(a)*r;
    vel[i*3]=-Math.sin(a)*.35; vel[i*3+1]=(1.2+Math.random()*1.1)*Math.sqrt(s); vel[i*3+2]=Math.cos(a)*.35; age[i]=0; life[i]=.9+Math.random()*.7; }
  XTICK.push(dt=>{ if(typeof P==="undefined"||typeof mobs==="undefined") return; dt=Math.min(dt,.1);
    scan-=dt; if(scan<=0){ scan=.4; near=[]; for(const m of mobs){ if(m&&m.elite&&!m.boss&&m.hp>0&&!m.dead&&m.mesh&&m.mesh.visible!==false&&Math.abs(m.x-P.x)<38&&Math.abs(m.z-P.z)<38){ dress(m); near.push(m); if(near.length>=6) break; } } }
    let alive=false;
    if(near.length){ const rate=(ECO()?11:20)*near.length; acc+=dt*rate; while(acc>=1){ acc-=1; const m=near[(Math.random()*near.length)|0]; if(m.hp>0) emit(m); } }
    for(let i=0;i<N;i++){ if(age[i]>=1) continue; age[i]=Math.min(1,age[i]+dt/life[i]); const t=age[i]; const sw=Math.sin((t*6+sd[i]*20))*.6;
      pos[i*3]+=(vel[i*3]+sw*.3)*dt; pos[i*3+1]+=vel[i*3+1]*dt*(1-t*.4); pos[i*3+2]+=(vel[i*3+2]+sw*.2)*dt; aT.array[i]=t; if(t>=1) pos[i*3+1]=-999; else alive=true; }
    pts.visible=alive; if(alive){ pg.attributes.position.needsUpdate=true; aT.needsUpdate=true; } });
  return {dress,pts,near:()=>near.length,dbg:()=>{ let n=0, s=null; for(let i=0;i<N;i++) if(age[i]<1){ n++; if(!s) s=[pos[i*3],pos[i*3+1],pos[i*3+2],age[i]]; } return {n,s,P:[P.x,P.z]}; }};
})();
</script>
