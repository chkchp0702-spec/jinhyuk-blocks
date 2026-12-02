<script>
/* ================= v211: 거대 보스 쓰러질 때 — 땅 먼지 구름이 뭉게뭉게 + 부서진 돌덩이가 튀어 굴러감 =================
   04zzzp-titanfall.js(v171)는 금빛 고리·빛 조각만 있어서 "무거운 몸이 땅에 쿵" 느낌이 약했음.
   이제 ① 몸이 땅에 닿는 순간(쓰러진 쪽) 흙먼지가 낮게 퍼지고 ② 마지막 큰 폭발 때 둘레로 먼지 구름이 고리처럼 부풀며
   천천히 옅어지고 ③ 회색·갈색 돌덩이가 사방으로 튀었다가 땅에 통통 튀며 굴러가 작아짐.
   그리기: 먼지 묶음 1 + 돌 묶음 1 (연출 3초 동안만, 끝나면 지움). PointLight 없음. 보상·저장·함께하기 그대로. */
const TDUST=(()=>{
  const S={puffs:[],rocks:[],dIm:null,rIm:null,st:0,hit:0,boom:0};
  const NP=()=>(HIGH()?(ECO()?22:34):14), NR=()=>(HIGH()?(ECO()?12:18):8);
  function dustMat(){ return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,
    uniforms:{},
    vertexShader:`attribute float aA; attribute vec3 aC; varying vec2 vUv; varying float vA; varying vec3 vC;
      void main(){ vUv=uv; vA=aA; vC=aC; vec4 c=instanceMatrix*vec4(0.,0.,0.,1.); float s=length(instanceMatrix[0].xyz);
        vec4 mv=modelViewMatrix*c; mv.xy+=position.xy*s; gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`varying vec2 vUv; varying float vA; varying vec3 vC;
      void main(){ vec2 p=vUv-.5; float r=length(p)*2.; float n=sin(atan(p.y,p.x)*5.+vA*9.)*.08; float a=smoothstep(1.,.25,r+n)*vA; if(a<.01) discard;
        vec3 col=vC*(.82+.25*(1.-r)+.12*vUv.y); gl_FragColor=vec4(col,a); }`}); }
  function ensure(){ if(S.dIm) return; const np=34, nr=18;
    const pg=new THREE.PlaneGeometry(1,1); pg.setAttribute("aA",new THREE.InstancedBufferAttribute(new Float32Array(np),1)); pg.setAttribute("aC",new THREE.InstancedBufferAttribute(new Float32Array(np*3),3));
    S.dIm=new THREE.InstancedMesh(pg,dustMat(),np); S.dIm.frustumCulled=false; S.dIm.renderOrder=3; S.dIm.userData.noOutline=true; S.dIm.userData.noLod=true; S.dIm.userData.cullR=-1; S.dIm.count=0;
    const rg=new THREE.DodecahedronGeometry(.6,0); { const n=rg.attributes.position.count, cc=new Float32Array(n*3), pal=[[.48,.45,.41],[.42,.38,.34],[.54,.48,.39],[.37,.35,.33]]; for(let i=0;i<n;i+=3){ const c=pal[((i/3)|0)%4]; for(let v=0;v<3;v++){ cc[(i+v)*3]=c[0]; cc[(i+v)*3+1]=c[1]; cc[(i+v)*3+2]=c[2]; } } rg.setAttribute("color",new THREE.BufferAttribute(cc,3)); }
    S.rIm=new THREE.InstancedMesh(rg,mat({color:0xffffff,vertexColors:true,roughness:.95}),nr); S.rIm.frustumCulled=false; S.rIm.userData.noOutline=true; S.rIm.userData.noLod=true; S.rIm.userData.cullR=-1; S.rIm.castShadow=false; S.rIm.count=0;
    scene.add(S.dIm); scene.add(S.rIm); }
  function dustCol(){ const rl=(typeof G!=="undefined"&&G.realm!=null)?G.realm:0; try{ const D=titanDef(TB.w); }catch(e){} const sn=(rl===1); return sn?[0.66,0.66,0.72]:[0.62,0.52,0.40]; }
  function puff(x,z,n,r0,sp,up,big){ ensure(); const c=dustCol();
    for(let k=0;k<n&&S.puffs.length<34;k++){ const a=Math.random()*6.283, r=r0*(.4+Math.random()*.7); const v=sp*(.6+Math.random()*.6);
      S.puffs.push({x:x+Math.cos(a)*r,y:hAt(x+Math.cos(a)*r,z+Math.sin(a)*r)+.6+Math.random()*1.2,z:z+Math.sin(a)*r,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:up*(.5+Math.random()),
        s:(big?3.2:2)*(.7+Math.random()*.6),g:(big?7:4.5)*(.7+Math.random()*.6),t:0,life:(big?2.6:1.8)*(.8+Math.random()*.4),c:[c[0]*(.9+Math.random()*.15),c[1]*(.9+Math.random()*.15),c[2]*(.9+Math.random()*.15)],ph:Math.random()}); } }
  function rocks(x,z,n){ ensure(); for(let k=0;k<n&&S.rocks.length<18;k++){ const a=Math.random()*6.283, sp=5+Math.random()*9;
    S.rocks.push({x:x+Math.cos(a)*2,y:hAt(x,z)+2+Math.random()*3,z:z+Math.sin(a)*2,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:7+Math.random()*9,rx:Math.random()*6,ry:Math.random()*6,wx:(Math.random()-.5)*14,wy:(Math.random()-.5)*14,s:.6+Math.random()*1.1,t:0,life:2.6+Math.random()*.6}); } }
  const M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), SC=new THREE.Vector3(), Q0=new THREE.Quaternion();
  function tick(dt){
    if(typeof TFALL==="undefined") return;
    if(TFALL.on){ const t=TFALL.t, X=TITAN_POS.x, Z=TITAN_POS.z;
      if(!S.hit&&t>=1.15){ S.hit=1; const m=TFALL.m, H=m?((m.mesh&&m.mesh.userData.h)||4)*m.scale:12; const yaw=TFALL.rot0||0;
        // 쓰러진 쪽(옆) 땅에 먼지
        const sx=Math.cos(yaw)*TFALL.side*-H*.45, sz=-Math.sin(yaw)*TFALL.side*-H*.45; puff(X+sx,Z+sz,Math.round(NP()*.4),4,5,1.2,false); puff(X,Z,4,3,4,1,false); try{ P.shake=Math.max(P.shake||0,.7); }catch(e){} }
      if(!S.boom&&TFALL.boom){ S.boom=1; puff(X,Z,NP()-Math.round(NP()*.4)-4,7,9,1.6,true); rocks(X,Z,NR()); } }
    else { S.hit=0; S.boom=0; }
    if(!S.dIm||(!S.puffs.length&&!S.rocks.length)){ if(S.dIm&&S.dIm.count){ S.dIm.count=0; S.rIm.count=0; } return; }
    // 먼지
    const A=S.dIm.geometry.attributes.aA, C=S.dIm.geometry.attributes.aC; let k=0;
    for(let i=S.puffs.length-1;i>=0;i--){ const p=S.puffs[i]; p.t+=dt; if(p.t>=p.life){ S.puffs.splice(i,1); continue; } }
    for(const p of S.puffs){ const q=p.t/p.life; const drag=Math.exp(-2.2*dt); p.vx*=drag; p.vz*=drag; p.vy*=drag; p.x+=p.vx*dt; p.z+=p.vz*dt; p.y+=p.vy*dt;
      const sc=p.s+p.g*(1-Math.pow(1-q,2)); V.set(p.x,p.y+q*1.2,p.z); SC.setScalar(sc); M4.compose(V,Q0,SC); S.dIm.setMatrixAt(k,M4);
      A.array[k]=(q<.1?q/.1:1)*(1-q*q)*.8+0.0001*p.ph; C.array[k*3]=p.c[0]; C.array[k*3+1]=p.c[1]; C.array[k*3+2]=p.c[2]; k++; }
    S.dIm.count=k; S.dIm.instanceMatrix.needsUpdate=true; A.needsUpdate=true; C.needsUpdate=true;
    // 돌덩이
    let j=0;
    for(let i=S.rocks.length-1;i>=0;i--){ if((S.rocks[i].t+=dt)>=S.rocks[i].life) S.rocks.splice(i,1); }
    for(const r of S.rocks){ r.vy-=24*dt; r.x+=r.vx*dt; r.y+=r.vy*dt; r.z+=r.vz*dt; const gy=hAt(r.x,r.z)+.3*r.s;
      if(r.y<gy){ r.y=gy; if(Math.abs(r.vy)>3){ r.vy=Math.abs(r.vy)*.38; } else r.vy=0; r.vx*=.7; r.vz*=.7; r.wx*=.7; r.wy*=.7; }
      r.rx+=r.wx*dt; r.ry+=r.wy*dt; const q=r.t/r.life; E.set(r.rx,r.ry,0); Q.setFromEuler(E); V.set(r.x,r.y,r.z); SC.setScalar(r.s*(q<.75?1:1-(q-.75)/.25)); M4.compose(V,Q,SC); S.rIm.setMatrixAt(j++,M4); }
    S.rIm.count=j; S.rIm.instanceMatrix.needsUpdate=true;
  }
  XTICK.push(tick);
  return {S,puff,rocks};
})();
</script>
