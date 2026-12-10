<script>
/* ================= v244: 낮 호수 속 물고기 그림자가 천천히 헤엄 =================
   - 내 가까이 있는 호수·연못(SHORE.lakes) 물속에 물고기 그림자가 3~5마리씩 느릿느릿 헤엄침 — 꼬리를 살랑살랑 흔들며 방향을 틀고,
     가끔 멈춰 쉬다가 다시 출발. 내가 물가에 바짝 다가오면(4.5m 안) 깜짝 놀라 꼬리를 세차게 치며 휙 달아남.
   - 모양: 납작한 판 하나에 셰이더로 몸통(타원)·지느러미·갈라진 꼬리를 그림, 꼬리는 정점 셰이더로 휘어짐. 가장자리는 부드럽게 흐릿.
   - 묶음(InstancedMesh) 1개 — 절약 모드 호수당 3마리·높음 5마리, 가까운 호수 2~3곳. 밤·미궁엔 없음. PointLight 없음. 모습만. */
const FISHSH=(()=>{ const PER=ECO()?3:HIGH()?5:4, LK=ECO()?2:3, N=PER*LK;
  const geo=new THREE.PlaneGeometry(1,1,10,1); geo.rotateX(-Math.PI/2);       // x: 꼬리(-.5) → 머리(+.5), z: 몸 폭
  const ph=new Float32Array(N), al=new Float32Array(N), sw=new Float32Array(N);
  geo.setAttribute("fph",new THREE.InstancedBufferAttribute(ph,1)); geo.setAttribute("fal",new THREE.InstancedBufferAttribute(al,1)); geo.setAttribute("fsw",new THREE.InstancedBufferAttribute(sw,1));
  const U={t:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:["uniform float t; attribute float fph, fal, fsw; varying vec2 vU; varying float vA;",
      "void main(){ vU=uv; vA=fal; vec3 p=position; float k=.5-p.x;",                               // k: 머리 0 → 꼬리 1
      " p.z+=sin(t*(5.+fsw*9.)+fph-k*3.2)*k*k*(.12+fsw*.1);",                                         // 꼬리 살랑(놀라면 세차게)
      " gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.); }"].join("\n"),
    fragmentShader:["varying vec2 vU; varying float vA;",
      "void main(){ float x=vU.x, y=vU.y-.5;",
      " float bx=(x-.6)/.4, body=1.-smoothstep(.75,1.,length(vec2(bx,y/(.2*(1.-bx*bx*.35)+.001))));",  // 통통한 몸통
      " float tx=clamp((.3-x)/.3,0.,1.), fork=abs(y)-tx*.42, tail=step(x,.32)*smoothstep(.02,-.04,fork)*smoothstep(.0,.08,abs(y)+.1-tx*.32)*smoothstep(0.,.05,x);", // 갈라진 꼬리
      " float fin=smoothstep(.1,.0,abs(x-.62))*smoothstep(.36,.2,abs(y))*.8;",                       // 옆 지느러미
      " float a=max(max(body,tail*.85),fin*step(.18,abs(y)))*vA; if(a<.01) discard;",
      " gl_FragColor=vec4(vec3(.02,.06,.12),a*.62); }"].join("\n")});
  const mesh=new THREE.InstancedMesh(geo,mat,N); mesh.frustumCulled=false; mesh.visible=false; mesh.renderOrder=2;
  mesh.userData.noLod=true; mesh.userData.noOutline=true; scene.add(mesh);
  const F=[]; for(let i=0;i<N;i++){ ph[i]=Math.random()*9; F.push({lk:-1,x:0,z:0,yaw:Math.random()*6.3,tx:0,tz:0,sp:0,rest:Math.random()*3,len:1.1+Math.random()*.7,scare:0}); }
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), v=new THREE.Vector3(), s=new THREE.Vector3(), up=new THREE.Vector3(0,1,0);
  let lakes=[], scanT=99, fade=0;
  function pick(f,L){ const a=Math.random()*6.283, r=L[3]*(.3+Math.random()*.42); f.tx=L[0]+Math.cos(a)*r; f.tz=L[2]+Math.sin(a)*r; }
  function tick(dt){ scanT+=dt; U.t.value+=dt;
    const dg=(typeof DG!=="undefined"&&DG.on), day=WATER.uniforms.day?WATER.uniforms.day.value:1;
    if(scanT>3){ scanT=0; let L=[]; try{ L=(typeof SHORE!=="undefined"&&!dg)?SHORE.lakes().slice():[]; }catch(err){}
      L=L.filter(p=>p[3]>=4).map(p=>[p[0],p[1],p[2],p[3],(p[0]-P.x)*(p[0]-P.x)+(p[2]-P.z)*(p[2]-P.z)]).filter(p=>p[4]<75*75).sort((a,b)=>a[4]-b[4]).slice(0,LK);
      const ch=L.length!==lakes.length||L.some((p,k)=>Math.abs(p[0]-lakes[k][0])>.5||Math.abs(p[2]-lakes[k][2])>.5); lakes=L;
      if(ch) F.forEach((f,i)=>{ const k=Math.floor(i/PER); f.lk=k<lakes.length?k:-1; if(f.lk>=0){ const Lk=lakes[f.lk]; pick(f,Lk); f.x=f.tx; f.z=f.tz; pick(f,Lk); f.len=Math.min(f.len,Lk[3]*.3); } }); }
    const want=(!dg&&lakes.length&&day>.35)?1:0; fade+=(want-fade)*Math.min(1,dt*1.2);
    if(fade<.02){ mesh.visible=false; return; } mesh.visible=true;
    for(let i=0;i<N;i++){ const f=F[i]; if(f.lk<0){ al[i]=0; m4.makeScale(0,0,0); mesh.setMatrixAt(i,m4); continue; } const L=lakes[f.lk];
      const pdx=f.x-P.x, pdz=f.z-P.z, pd=Math.hypot(pdx,pdz);
      const lu=(typeof FISHBOB!=="undefined")?FISHBOB.lure:null, lured=lu&&Math.hypot(lu.x-L[0],lu.z-L[2])<L[3];   /* v245: 낚시 찌가 이 호수에 있으면 찌 둘레로 모여듦 */
      if(lured){ const j=i%PER, biter=lu.bite&&j===0; const a=ph[i]*1.7+U.t.value*(.35+j*.06)*(j%2?1:-1), rr=biter?0:(lu.bite?1.6:.9)+j*.42+.15*Math.sin(U.t.value*.8+ph[i]);
        f.tx=lu.x+Math.sin(a)*rr; f.tz=lu.z+Math.cos(a)*rr; f.rest=0; f.scare=biter?1:0; }
      else if(pd<4.5&&f.scare<=0){ f.scare=1.6; const a=Math.atan2(pdx,pdz)+(Math.random()-.5)*.8, r=Math.min(L[3]*.7,Math.hypot(f.x-L[0],f.z-L[2])+5);   // 놀라서 내 반대쪽으로 휙
        f.tx=f.x+Math.sin(a)*6; f.tz=f.z+Math.cos(a)*6; const ox=f.tx-L[0], oz=f.tz-L[2], od=Math.hypot(ox,oz)||1; if(od>L[3]*.72){ f.tx=L[0]+ox/od*L[3]*.72; f.tz=L[2]+oz/od*L[3]*.72; } f.rest=0; }
      f.scare=Math.max(0,f.scare-dt);
      const dx=f.tx-f.x, dz=f.tz-f.z, d=Math.hypot(dx,dz);
      let tgt=0; if(lured){ tgt=d>.25?Math.min(f.scare>0?5:2.4,.5+d*.7):.15; } else if(f.rest>0){ f.rest-=dt; } else if(d>.4){ tgt=f.scare>0?6.5:(.7+.25*Math.sin(U.t.value*.7+ph[i])); } else { f.rest=Math.random()<.45?1+Math.random()*2.5:0; pick(f,L); }
      f.sp+=(tgt-f.sp)*Math.min(1,dt*(f.scare>0?6:1.5));
      if(d>.05){ const ty=Math.atan2(dx,dz); let dy=ty-f.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); f.yaw+=dy*Math.min(1,dt*(f.scare>0?9:1.4)); }
      f.x+=Math.sin(f.yaw)*f.sp*dt; f.z+=Math.cos(f.yaw)*f.sp*dt;
      sw[i]=Math.min(1,f.sp/4); al[i]=fade;
      q.setFromAxisAngle(up,f.yaw-Math.PI/2); v.set(f.x,L[1]+.025,f.z); s.set(f.len*1.35,1,f.len*.78); m4.compose(v,q,s); mesh.setMatrixAt(i,m4); }
    mesh.instanceMatrix.needsUpdate=true; geo.attributes.fal.needsUpdate=true; geo.attributes.fsw.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(err){ console.warn(err); } });
  return {get lakes(){ return lakes; }, F, mesh};
})();
</script>
