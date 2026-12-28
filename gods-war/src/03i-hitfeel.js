<script>
/* v303: 불 기술인지(이름·설명에 불·화염·태양…) — 맞은 괴물 몸이 달아올랐다 그을리는 모습용 */
function skIsZap(S){ return !!S&&/번개|천둥|벼락|전격|뇌전|바즈라|제우스의 심판|묠니르|인드라/.test((S.n||"")+(S.desc||"")); } /* v305 그래픽: 번개 기술 */
function skIsHoly(S){ return !!S&&/(^|[^눈])빛|미카엘|세라핌|최후의 나팔|천사/.test((S.n||"")+(S.desc||"")); } /* v307 그래픽: 빛(성스러운) 기술 */
function skIsWater(S){ return !!S&&/해일|파도|물결|홍수|포세이돈|물줄기|소용돌이|바다/.test((S.n||"")+(S.desc||"")); } /* v309 그래픽: 물 기술 */
function skIsDark(S){ return !!S&&/어둠|지하|하데스|칼리|파괴|타락|그림자|저주|루시퍼|사마엘/.test((S.n||"")+(S.desc||"")); } /* v313 그래픽: 어둠 기술 */
function skIsFire(S){ return !!S&&/불|화염|용암|태양|아그니|불꽃|화산|작열/.test((S.n||"")+(S.desc||"")); }
/* ================= 타격 손맛 (v34) =================
   - 맞은 괴물: 맞은 반대쪽으로 휙 밀렸다 돌아옴 + 뒤로 젖혀짐 + 살짝 들썩 (모습만 — 실제 자리·규칙은 그대로)
   - 짧은 멈춤(히트스톱): 맞는 순간 0.05초(치명타 0.09초) 동작이 딱 멈춤 → "콱" 박히는 느낌
   - 쓰러짐: 죽으면 바로 사라지지 않고 뒤로 털썩 넘어짐(3D 모델은 쓰러지는 동작) → 잠깐 누워 있다 땅속으로 스르르 + 흙먼지
   PointLight 없음, 새 그리기 없음(괴물 몸 그대로 씀). 쓰러진 몸은 최대 8개(배터리 절약 4개). */

/* v61: 사라질 때 빛 조각으로 흩어짐 — 반짝이는 마름모 조각 하나의 Points(그리기 1번)로 최대 120개 돌려씀 */
const SHARD=(()=>{ const N=120; let pts=null, pos, col, al, sz, P_=[]; let head=0;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); col=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute vec3 color; attribute float a; attribute float s; uniform float uH; varying vec3 vC; varying float vA; void main(){ vC=color; vA=a; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      fragmentShader:"varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float d=abs(q.x)*1.6+abs(q.y); if(d>.5) discard; float core=smoothstep(.2,0.,d); vec3 c=mix(vC*.72,vec3(1.),core*.9); float edge=smoothstep(.5,.42,d); gl_FragColor=vec4(c,vA*edge); }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=6; scene.add(pts); for(let i=0;i<N;i++) P_.push({t:1,d:1}); }
  const C1=new THREE.Color();
  function burst(x,y,z,n,r,hex,up){ if(!pts) init(); if(pts.parent!==scene) scene.add(pts); for(let k=0;k<n;k++){ const i=head; head=(head+1)%N; const p=P_[i]; const a=Math.random()*6.283, rr=r*Math.sqrt(Math.random());
      p.x=x+Math.cos(a)*rr*.5; p.y=y+Math.random()*r*.9; p.z=z+Math.sin(a)*rr*.5; const sp=1.2+Math.random()*1.8; p.vx=Math.cos(a)*sp; p.vz=Math.sin(a)*sp; p.vy=(up||2.2)*(.6+Math.random()*.8); p.sp=(Math.random()<.5?-1:1)*(1.5+Math.random()*2);
      p.t=0; p.d=.85+Math.random()*.6; p.s=(.55+Math.random()*.5)*Math.max(.8,Math.min(2.2,r*.6)); C1.set(Math.random()<.3?0xfff0b0:hex); col[i*3]=C1.r; col[i*3+1]=C1.g; col[i*3+2]=C1.b; }
    pts.geometry.attributes.color.needsUpdate=true; }
  function tick(dt){ if(!pts) return; let any=false; try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    for(let i=0;i<N;i++){ const p=P_[i]; if(p.t>=p.d){ al[i]=0; continue; } any=true; p.t+=dt; const k=Math.min(1,p.t/p.d);
      const dr=Math.exp(-dt*2.6); p.vx*=dr; p.vz*=dr; p.vy=p.vy*Math.exp(-dt*.8)+dt*.9; const c=Math.cos(p.sp*dt), s=Math.sin(p.sp*dt), vx=p.vx*c-p.vz*s; p.vz=p.vx*s+p.vz*c; p.vx=vx;
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; pos[i*3]=p.x; pos[i*3+1]=p.y; pos[i*3+2]=p.z;
      al[i]=(k<.12?k/.12:1-Math.pow((k-.12)/.88,1.6))*(.75+.25*Math.sin(p.t*24+i)); sz[i]=p.s*(1-k*.55); }
    const g=pts.geometry; g.attributes.position.needsUpdate=true; g.attributes.a.needsUpdate=true; g.attributes.s.needsUpdate=true; pts.visible=any; }
  return {burst,tick};
})();
/* v287: 쓰러져 「쿵」 할 때 땅 조각(흙덩이·돌멩이·눈덩이)이 사방으로 톡톡 튀었다 한 번 통 튀고 작아지며 사라짐 — 하나의 InstancedMesh(그리기 1번), 최대 28개 돌려씀 */
const PEBBLE=(()=>{ const N=28; let im=null, head=0; const P_=[]; const M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), S=new THREE.Vector3(), C=new THREE.Color();
  const COLS=[[0x5a3c20,0x7a5630,0x4a7a30],[0x5a3e2a,0x3a3e4a,0x7a5a40],[0xc89858,0x9a7040,0xe0c080],[0x77706a,0x5a5450,0x9a948c]];
  function init(){ const g=new THREE.IcosahedronGeometry(.2,0); const m=new THREE.MeshLambertMaterial({color:0xffffff}); im=new THREE.InstancedMesh(g,m,N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled=false; im.userData.noOutline=true; im.userData.noLod=true;
    for(let i=0;i<N;i++){ P_.push({t:1,d:0}); im.setColorAt(i,C.set(0xffffff)); M4.makeScale(0,0,0); im.setMatrixAt(i,M4); } im.visible=false; scene.add(im); }
  function burst(x,y,z,gr,n,big){ if(!im) init(); if(im.parent!==scene) scene.add(im); const cs=COLS[gr|0]||COLS[0];
    for(let k=0;k<n;k++){ const i=head; head=(head+1)%N; const p=P_[i]; const a=k/n*6.283+Math.random()*.8, sp=(2.2+Math.random()*2.6)*Math.sqrt(big);
      p.x=x+Math.cos(a)*.4*big; p.z=z+Math.sin(a)*.4*big; p.gy=y; p.y=y+.15; p.vx=Math.cos(a)*sp; p.vz=Math.sin(a)*sp; p.vy=4.5+Math.random()*3.5*Math.sqrt(big); p.b=0;
      p.rx=Math.random()*6; p.ry=Math.random()*6; p.wx=(Math.random()-.5)*20; p.wy=(Math.random()-.5)*20; p.s=(.6+Math.random()*.9)*Math.min(1.6,.8+big*.3); p.sx=.8+Math.random()*.5; p.t=0; p.d=1+Math.random()*.4;
      im.setColorAt(i,C.set(cs[Math.random()<.55?0:Math.random()<.6?1:2])); } im.instanceColor.needsUpdate=true; im.visible=true; }
  function tick(dt){ if(!im||!im.visible) return; let any=false;
    for(let i=0;i<N;i++){ const p=P_[i]; if(p.t>=p.d) continue; p.t+=dt; any=true;
      if(p.t>=p.d){ M4.makeScale(0,0,0); im.setMatrixAt(i,M4); continue; }
      p.vy-=20*dt; p.x+=p.vx*dt; p.z+=p.vz*dt; p.y+=p.vy*dt; p.rx+=p.wx*dt; p.ry+=p.wy*dt;
      if(p.y<=p.gy+.06){ p.y=p.gy+.06; if(p.b<1&&p.vy<-1.5){ p.vy=-p.vy*.38; p.b++; } else p.vy=0; p.vx*=.55; p.vz*=.55; p.wx*=.5; p.wy*=.5; }
      const k=p.t/p.d, sc=p.s*(k<.7?1:1-(k-.7)/.3); E.set(p.rx,p.ry,0); Q.setFromEuler(E); S.set(sc*p.sx,sc*.75,sc); V.set(p.x,p.y,p.z); M4.compose(V,Q,S); im.setMatrixAt(i,M4); }
    im.instanceMatrix.needsUpdate=true; if(!any) im.visible=false; }
  return {burst,tick};
})();
const HITF=(()=>{ const C=[]; const ease=k=>1-Math.pow(1-k,3);
  function knock(m,dmg,crit){ if(!m||!m.mesh||m.titan) return; const dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz)||1;
    let s=clamp(.45+(dmg/(m.mhp||1))*2.2,.45,1.25)*(crit?1.3:1); if(m.boss) s*=.35; s/=Math.max(1,(m.scale||1)*.75);
    m.kb={x:dx/d,z:dz/d,s,t:0}; m.hs=crit?.09:.05; let A=clamp(.2+(dmg/(m.mhp||1))*.6,.2,.36)*(crit?1.3:1); if(m.boss) A*=.5; m.sq={t:0,a:A,c:crit?0xffe7a0:0xffffff,dx:dx/d,dz:dz/d}; m.mesh.rotation.order="YXZ"; m.mesh.userData.hsU=performance.now()+m.hs*1000; }
  // tickMobs 에서 위치를 정한 다음 부름
  /* v109: 맞으면 몸이 하얗게 확 부풀었다(옆으로 퍼지고 납작) 용수철처럼 쭉 늘었다 돌아옴 — 모습만 */
  function squash(m,dt){ const q=m.sq; if(!q||!m.mesh) return; if(!(m.hs>0)) q.t+=dt; const T=.42; if(q.t>=T){ m.sq=null; return; }
    const t=q.t, e=Math.exp(-t*9)*Math.cos(t*24)*q.a*(1-t/T); const g=m.mesh.scale;
    /* v140: 맞은 방향으로 찌그러짐 — 때린 쪽 축은 납작하게 눌리고 옆으로는 퍼짐(용수철처럼 반대로 늘었다 돌아옴) */
    if(q.dx!==undefined){ const ry=m.mesh.rotation.y||0, c=Math.cos(ry), s=Math.sin(ry); const lx=q.dx*c-q.dz*s, lz=q.dx*s+q.dz*c, X=lx*lx, Z=lz*lz;
      const a=1-e*1.05, b=1+e*.7, y=1-e*.4; g.set(g.x*(a*X+b*Z),g.y*y,g.z*(a*Z+b*X)); }
    else { const y=1-e*.75, xz=1+e*.6; g.set(g.x*xz,g.y*y,g.z*xz); } const f=t<.06?1:Math.max(0,1-(t-.06)/.2); try{ hitTint(m.mesh,f*.95,q.c); }catch(err){} }
  function apply(m,dt){ squash(m,dt); const k=m.kb; if(!k) return; if(m.hs>0) m.hs-=dt; else k.t+=dt; const D=.34; if(k.t>=D){ m.kb=null; return; }
    const u=k.t/D; const off=k.s*(u<.18?ease(u/.18):Math.pow(1-(u-.18)/.82,2)); const p=m.mesh.position;
    p.x+=k.x*off; p.z+=k.z*off; p.y+=off*.22; if(!m.mesh.userData.float) m.mesh.rotation.x+=-off*.38; }
  function die(m){ if(!m||!m.mesh||m.titan||m.corpse) return false; const lim=ECO()?4:8; while(C.length>=lim) end(C[0]);
    const g=m.mesh; const dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz)||1; g.rotation.order="YXZ"; g.userData.hsU=0;
    const c={g,t:0,x:g.position.x,y:g.position.y,z:g.position.z,dx:dx/d,dz:dz/d,sc:g.scale.x,gl:!!g.userData.gl,fl:!!g.userData.float,dust:false,rx:g.rotation.x,boss:!!m.boss,hex:m.boss?0xc69bff:(m.elite?0xff7a2a:0xffb020),h:(m.boss?2.6:1.6)*(m.scale||1)};
    try{ hitTint(g,0); }catch(e){} if(c.gl) animState(g,"dead"); m.corpse=true; C.push(c); return true; }
  /* v215: 쓰러져 땅에 닿는 순간 「쿵」 — 땅 색 먼지 고리 + 옆으로 튀는 흙먼지 + 낮은 소리(보스는 화면도 살짝 흔들) */
  function thud(c){ const g=c.g, x=g.position.x, z=g.position.z, gy=hAt(x,z), big=Math.max(.8,Math.min(2.4,c.h/1.6)), lo=ECO();
    try{ if(typeof STEP!=="undefined"&&STEP.ring){ const gr=STEP.ground(x,z); STEP.ring(x,gy,z,1.6+1.5*big,.55,.75,gr); if(!lo) STEP.ring(x,gy,z,1+big,.38,.6,gr);
      const n=lo?4:8; for(let k=0;k<n;k++){ const a=k/n*6.283+Math.random()*.5; STEP.puff(x+Math.cos(a)*.5*big,z+Math.sin(a)*.5*big,gr,-Math.cos(a)*.9,-Math.sin(a)*.9,1+big*.35); } } }catch(e){}
    try{ if(typeof STEP!=="undefined"&&STEP.ground) PEBBLE.burst(x,gy,z,STEP.ground(x,z),(lo?6:10)+(c.boss?6:0),big); }catch(e){}
    try{ tone(c.boss?70:110,.16,"sine",0,c.boss?.12:.08); tone(c.boss?52:80,.22,"triangle",.02,.05); }catch(e){}
    if(c.boss) try{ P.shake=Math.max(P.shake||0,.5); }catch(e){} }
  function end(c){ scene.remove(c.g); const i=C.indexOf(c); if(i>=0) C.splice(i,1); }
  function tick(dt){ for(let i=C.length-1;i>=0;i--){ const c=C[i], g=c.g; c.t+=dt; const t=c.t;
      if(c.gl){ // 3D 모델: 쓰러지는 동작 + 맞은 쪽으로 조금 밀림
        const s=ease(Math.min(1,t/.4)); g.position.set(c.x+c.dx*s*.7,c.y,c.z+c.dz*s*.7); }
      else if(c.fl){ // 떠다니는 괴물: 빙글 돌며 떨어짐
        const s=Math.min(1,t/.5); g.rotation.y+=dt*9*(1-s); g.rotation.x=c.rx-ease(s)*1.2; g.position.set(c.x+c.dx*s*.8,Math.max(hAt(c.x,c.z),c.y-ease(s)*1.4)+Math.sin(s*Math.PI)*.5,c.z+c.dz*s*.8); }
      else { // 뒤로 털썩 + 한 번 통 튐
        /* v215: 털썩 — 땅에 닿는 순간 몸이 납작 눌렸다 두 번 통통 튀며 가라앉음 */
        const s=Math.min(1,t/.38); const fall=s*s*(3-2*s)*(.6+.4*s); const u=t-.38; const bounce=u>0&&u<.62?Math.abs(Math.sin(u/.62*Math.PI*2))*Math.exp(-u*5.5)*.16:0;
        g.rotation.x=c.rx-(Math.min(1,fall)-bounce)*Math.PI*.5; g.position.set(c.x+c.dx*fall*.8,c.y+Math.sin(s*Math.PI)*.35*c.sc+bounce*.5*c.sc,c.z+c.dz*fall*.8);
        if(u>0&&u<.3&&t<=(c.gl?1.25:.95)){ const q=Math.sin(u/.3*Math.PI)*Math.exp(-u*4)*.28; g.scale.set(c.sc*(1+q*.6),c.sc*(1-q),c.sc*(1+q*.6)); } }
      const TL=c.gl?.5:c.fl?.5:.38; if(!c.thud&&t>=TL){ c.thud=true; thud(c); }
      const S0=c.gl?1.25:.95, S1=S0+.65;
      if(t>S0){ const lo=ECO()||!HIGH(); if(!c.dust){ c.dust=true; try{ SFX.dust(g.position.x,g.position.z,lo?2:4,1.3*c.sc); }catch(e){}
          try{ SHARD.burst(g.position.x,g.position.y+.2,g.position.z,(c.boss?26:14)>>(ECO()?1:0),c.h*.8,c.hex,c.boss?3:2.2); tone(1320,.09,"sine",0,.04); tone(1760,.12,"sine",.06,.03); }catch(e){} }
        const k=Math.min(1,(t-S0)/(S1-S0)); try{ hitTint(g,Math.min(1,k*1.8),0xfff6d8); }catch(e){} // 몸이 하얗게 빛나며
        if(!c.e2&&k>.45){ c.e2=true; try{ SHARD.burst(g.position.x,g.position.y+.1,g.position.z,(c.boss?16:8)>>(ECO()?1:0),c.h*.6,c.hex,3.2); }catch(e){} }
        g.position.y=c.y-k*k*.5*c.sc+k*.25; const sq=1-k*k; g.scale.set(c.sc*(sq*.9+.1)*(1+k*.15),c.sc*(sq*1.0+.02)*(1+k*.35*(1-k)),c.sc*(sq*.9+.1)*(1+k*.15)); }
      if(t>=S1) end(c); } SHARD.tick(dt); PEBBLE.tick(dt); }
  function clear(){ while(C.length) end(C[0]); }
  return {knock,apply,die,tick,clear,C};
})();
</script>
