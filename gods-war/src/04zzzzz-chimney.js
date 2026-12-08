<script>
/* ================= v230: 수도 집 굴뚝에서 피어오르는 연기 =================
   수도 둘레 집(KayKit 집 A·B·주막·대장간) 굴뚝 꼭대기에서 동글동글한 연기 뭉치가 천천히 솟아
   바람 쪽으로 기울며 커지고 옅어짐. 낮엔 하얀 회색, 밤엔 푸르스름한 짙은 회색(눈밭에서도 보이게 보통 섞기).
   그리기: 모든 굴뚝 합쳐 점 묶음 1개(내 둘레 85m 안 굴뚝이 있을 때만). 모습만 — 충돌·규칙 그대로. */
const CHIMNEY=(()=>{ if(typeof THREE==="undefined") return {};
  // 모델 안 굴뚝 꼭대기 자리(모델 좌표, 크기 1 기준) — gltf 꼭짓점에서 가장 높은 좁은 덩어리를 찾아 적음
  const TOP={home_A:[[0,.95,-.35]],home_B:[[.13,1.3,-.42]],tavern:[[-.15,1.42,-.28]],blacksmith:[[.22,1.0,-.13]]};
  let spots=null;   // [{x,y,z,ph}]
  function build(){ if(typeof PLACED==="undefined") return null; const out=[];
    for(const p of PLACED){ if(p.kind!=="house"||!p.hx||!p.hx.name) continue; const k=Object.keys(TOP).find(k=>p.hx.name.indexOf(k)>=0); if(!k) continue;
      const s=p.hx.scale||5.5, r=p.rot||0, c=Math.cos(r), sn=Math.sin(r), y0=hAt(p.x,p.z)-.05;
      for(const t of TOP[k]){ const lx=t[0]*s, lz=t[2]*s; out.push({x:p.x+lx*c+lz*sn, y:y0+t[1]*s, z:p.z-lx*sn+lz*c, ph:Math.random()*6.283, k}); } }
    return out.length?out:null; }
  const N=180, pos=new Float32Array(N*3), age=new Float32Array(N), life=new Float32Array(N), sd=new Float32Array(N), vel=new Float32Array(N*3);
  for(let i=0;i<N;i++){ age[i]=1; life[i]=1; pos[i*3+1]=-999; sd[i]=Math.random(); }
  const pg=new THREE.BufferGeometry(); pg.setAttribute("position",new THREE.BufferAttribute(pos,3)); const aT=new THREE.BufferAttribute(new Float32Array(N),1); pg.setAttribute("aT",aT); pg.setAttribute("aS",new THREE.BufferAttribute(sd,1));
  const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uPx:{value:Math.min(2,window.devicePixelRatio||1)},uDay:{value:1},uK:{value:1}},
    vertexShader:"uniform float uPx; attribute float aT; attribute float aS; varying float vT; varying float vS; void main(){ vT=aT; vS=aS; vec4 mv=modelViewMatrix*vec4(position,1.); float sz=(.8+aT*1.9)*(.8+aS*.45); gl_PointSize=uPx*sz*300./max(1.,-mv.z); gl_Position=projectionMatrix*mv; }",
    fragmentShader:"uniform float uDay; uniform float uK; varying float vT; varying float vS; void main(){ vec2 c=gl_PointCoord*2.-1.;"+
      " float r=length(c+vec2(sin(vS*40.)*.12,cos(vS*31.)*.1)); if(r>1.) discard; float body=1.-smoothstep(.35,1.,r);"+
      " float lit=clamp(.62-c.y*.35+c.x*.12,0.,1.);"+                                   // 위쪽이 밝은 뭉게 덩어리
      " vec3 dayC=mix(vec3(.40,.41,.45),vec3(.86,.86,.88),lit); vec3 ngtC=mix(vec3(.16,.17,.24),vec3(.42,.44,.55),lit);"+
      " vec3 col=mix(ngtC,dayC,uDay); col=mix(col,vec3(.28,.26,.25),(1.-smoothstep(0.,.25,vT))*.5);"+   // 막 나올 땐 검댕 섞인 짙은 색
      " float fade=smoothstep(0.,.03,vT)*(1.-smoothstep(.45,1.,vT)); float a=body*fade*.9*uK; gl_FragColor=vec4(col,a); }"});
  const pts=new THREE.Points(pg,pm); pts.frustumCulled=false; pts.renderOrder=3; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts);
  let head=0, scan=0, near=[], tries=0;
  function emit(s){ const i=head; head=(head+1)%N; pos[i*3]=s.x+(Math.random()-.5)*.25; pos[i*3+1]=s.y+.25; pos[i*3+2]=s.z+(Math.random()-.5)*.25;
    vel[i*3]=(Math.random()-.5)*.25; vel[i*3+1]=1.0+Math.random()*.6; vel[i*3+2]=(Math.random()-.5)*.25; age[i]=0; life[i]=3.6+Math.random()*1.6; }
  XTICK.push(dt=>{ if(typeof P==="undefined") return; dt=Math.min(dt,.1);
    if(!spots){ tries-=dt; if(tries>0) return; tries=2; spots=build(); if(!spots) return; }
    scan-=dt; if(scan<=0){ scan=.5; near=[]; const inside=(typeof DG!=="undefined"&&DG&&DG.on)||(typeof HOME!=="undefined"&&HOME&&HOME.on);
      if(!inside) for(const s of spots){ const dx=s.x-P.x, dz=s.z-P.z; if(dx*dx+dz*dz<85*85) near.push(s); } }
    const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; pm.uniforms.uDay.value=clamp((d-.32)/.6,0,1);
    const t0=performance.now()/1000; const rate=ECO()?1.4:2.2;   // 굴뚝 하나당 1초에 뭉치 수
    for(const s of near){ s.acc=(s.acc||0)+dt*rate*(.75+.25*Math.sin(t0*.7+s.ph)); while(s.acc>=1){ s.acc-=1; emit(s); } }
    // 바람: 천천히 방향이 바뀌는 산들바람(모두 같은 쪽으로 기움)
    const wa=.6+Math.sin(t0*.05)*.5, wx=Math.cos(wa)*1.1, wz=Math.sin(wa)*.6;
    let alive=false;
    for(let i=0;i<N;i++){ if(age[i]>=1) continue; age[i]=Math.min(1,age[i]+dt/life[i]); const t=age[i]; const sw=Math.sin(t*5+sd[i]*20)*.25;
      pos[i*3]+=(vel[i*3]+wx*t+sw)*dt; pos[i*3+1]+=vel[i*3+1]*dt*(1-t*.55); pos[i*3+2]+=(vel[i*3+2]+wz*t)*dt; aT.array[i]=t; if(t>=1) pos[i*3+1]=-999; else alive=true; }
    pts.visible=alive; if(alive){ pg.attributes.position.needsUpdate=true; aT.needsUpdate=true; } });
  return {pts,spots:()=>spots,near:()=>near.length};
})();
</script>
