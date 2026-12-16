<script>
/* ================= v265: 화난 보스·정예 — 머리에서 김이 뿜뿜 + 빨간 💢 (후보 250) =================
   - 보스·정예·거대 보스 체력이 30% 아래로 떨어지면: 머리 양옆에서 하얀 김이 뭉게뭉게 솟아오르고(씩씩),
     머리 위엔 빨간 💢 화남 표시가 두근두근 커졌다 작아짐 → "화났다! 거의 다 됐다!" 가 한눈에(상업 액션 RPG 연출).
   - 그리기: 점 묶음 Points 1개(김 + 💢 함께, 화난 괴물 있을 때만). 흰 눈밭에서도 보이게 김은 하늘빛 회색 테두리.
   - 모습만 — 괴물 체력·속도·공격·규칙 그대로. PointLight 없음. */
const ANGRY=(()=>{ const MX=4, PS=10, N=MX*PS+MX; let pts=null, U=null;
  const pos=new Float32Array(N*3), al=new Float32Array(N), sz=new Float32Array(N), kd=new Float32Array(N);
  const D=[]; for(let i=0;i<MX*PS;i++) D.push({t:9,dur:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1});
  function build(){ const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("aal",new THREE.BufferAttribute(al,1)); g.setAttribute("asz",new THREE.BufferAttribute(sz,1)); g.setAttribute("akd",new THREE.BufferAttribute(kd,1));
    U={uH:{value:800}};
    pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
      vertexShader:"uniform float uH; attribute float aal, asz, akd; varying float vA, vK; void main(){ vA=aal; vK=akd; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aal<.01?0.:clamp(asz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),12.,96.); }",
      fragmentShader:[ "varying float vA, vK;",
        "void main(){ vec2 q=gl_PointCoord-.5; q.y=-q.y; float o; vec3 c;",
        " if(vK<.5){",                                   /* 김: 뭉게 덩어리 3개 겹친 구름 */
        "  float d=min(min(length(q-vec2(-.1,-.06))-.22,length(q-vec2(.12,-.04))-.2),length(q-vec2(0.,.11))-.21);",
        "  float body=smoothstep(.03,-.03,d), core=smoothstep(.02,-.08,d);",
        "  c=mix(vec3(.36,.42,.58),vec3(.97,.98,1.),core);",       /* 가장자리 하늘빛 회색 → 눈밭에서도 또렷 */
        "  c=mix(c,vec3(1.),smoothstep(.14,0.,length(q-vec2(-.08,.08)))*.6);",
        "  o=body*vA*.92;",
        " } else {",                                     /* 💢: 네 귀퉁이에서 안쪽으로 굽은 빨간 활 4개 */
        "  vec2 a=abs(q); vec2 cn=vec2(.5); float r=length(a-cn);",
        "  float ring=abs(r-.31); float m=step(.05,a.x)*step(.05,a.y)*step(r,.42);",
        "  float line=smoothstep(.075,.045,ring)*m, edge=smoothstep(.11,.075,ring)*m;",
        "  c=mix(vec3(.45,0.,.05),vec3(1.,.13,.13),line); c=mix(c,vec3(1.,.6,.55),smoothstep(.03,0.,abs(r-.3))*m*.5);",
        "  o=max(line,edge)*vA;",
        " }",
        " if(o<.03) discard; gl_FragColor=vec4(c,o); }"].join("\n")}));
    pts.renderOrder=8; pts.frustumCulled=false; pts.userData.noOutline=true; pts.userData.noLod=true; pts.userData.cullR=-1; pts.visible=false; scene.add(pts);
    for(let i=0;i<MX*PS;i++) kd[i]=0; for(let i=MX*PS;i<N;i++) kd[i]=1; g.attributes.akd.needsUpdate=true; }
  /* 머리 높이 — 이름표가 붙는 높이(userData.h)보다 조금 아래(이름표·체력바에 가리지 않게) */
  function top(m){ return (m.mesh.userData.h||4)*(m.scale||1)*.8; }
  let tt=0, di=0; const cam=new THREE.Vector3();
  XTICK.push(dt=>{ dt=dt||.016; tt+=dt;
    if(typeof mobs==="undefined") return; if(!pts) build();
    let slot=0;
    for(const m of mobs){ if(slot>=MX) break; if(!m||m.hp<=0||!m.mesh||!m.mesh.visible||!m.mhp) continue; if(!(m.boss||m.elite||m.titan)) continue;
      const f=m.hp/m.mhp; if(f>=.3){ m._aw=0; continue; }
      const d2=(m.x-P.x)*(m.x-P.x)+(m.z-P.z)*(m.z-P.z); if(d2>45*45) continue;
      const g=m.mesh, s=m.scale||1, h=top(m); m._aw=Math.min(1,(m._aw||0)+dt*2);
      camera.getWorldPosition(cam); const cx=cam.x-m.x, cz=cam.z-m.z, cl=Math.hypot(cx,cz)||1, rx=cz/cl, rz=-cx/cl;
      /* 💢: 머리 위 살짝 옆에서 두근두근 */
      const k=MX*PS+slot, beat=Math.pow(Math.max(0,Math.sin(tt*7.5+slot)),6);
      pos[k*3]=m.x+rx*.75*s+cx/cl*.4; pos[k*3+1]=g.position.y+h*.95; pos[k*3+2]=m.z+rz*.45*s+cz/cl*.3;
      al[k]=m._aw; sz[k]=Math.max(.9,Math.min(2.4,.55+s*.35))*(1+beat*.28);
      /* 김: 머리 양옆에서 위로 뿜 (한 번에 두 줄기) */
      m._asw=(m._asw||0)-dt; if(m._asw<=0){ m._asw=(f<.15?.22:.34)*(.8+Math.random()*.4);
        for(const side of [-1,1]){ const q=D[di]; di=(di+1)%(MX*PS); q.t=0; q.dur=.9+Math.random()*.3; q.s=Math.max(1.,Math.min(2.6,.7+s*.35))*(.8+Math.random()*.4);
          q.x=m.x+rx*side*.38*s; q.y=g.position.y+h*.85; q.z=m.z+rz*side*.38*s;
          const sp=.9+Math.random()*.6; q.vx=rx*side*sp; q.vz=rz*side*sp; q.vy=2.2+Math.random()*.9; } }
      slot++; }
    for(let k=MX*PS+slot;k<N;k++) al[k]=0;
    let live=slot>0;
    for(let i=0;i<MX*PS;i++){ const q=D[i]; if(q.t>=q.dur){ al[i]=0; continue; } q.t+=dt; live=true;
      q.vx*=1-dt*1.6; q.vz*=1-dt*1.6; q.vy*=1-dt*.9; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; const kk=q.t/q.dur;
      pos[i*3]=q.x; pos[i*3+1]=q.y; pos[i*3+2]=q.z; al[i]=Math.min(1,kk*7)*(1-kk)*(1-kk*.3); sz[i]=q.s*(.6+kk*1.1); }
    pts.visible=live; if(!live) return;
    U.uH.value=renderer.domElement.height;
    const ga=pts.geometry.attributes; ga.position.needsUpdate=true; ga.aal.needsUpdate=true; ga.asz.needsUpdate=true; });
  return {get pts(){ return pts; }};
})();
</script>
