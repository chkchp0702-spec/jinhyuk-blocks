<script>
/* ================= v310 그래픽: 메두사의 눈에 맞은 괴물 — 회색 돌빛으로 굳음 + 풀릴 때 돌 부스러기 =================
   메두사의 눈(눈빛으로 돌처럼 굳힘)에 맞은 괴물(m.stone>0)은 몸이 회색 돌빛으로 굳고(04-game.js tickMobs),
   굳어 있는 동안 몸에서 돌가루가 조금씩 부슬부슬 떨어지다가, 풀리는 순간(또는 굳은 채 쓰러지면) 몸 둘레로 돌 조각이 와르르 튀어 떨어짐.
   그리기: 모든 괴물 것을 Points 1개(점 최대 300개) — 굳은 괴물·조각이 없으면 안 그림. 모습만 — 멈춤 시간·데미지 규칙 그대로. */
const STONEFX=(()=>{ if(typeof THREE==="undefined") return {};
  const N=300, _SB=new THREE.Box3(); let pts=null, pos, al, sz, kd; const bits=[];   // 튀는 돌 조각 {x,y,z,vx,vy,vz,t,s,g}
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N); kd=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1)); g.setAttribute("k",new THREE.BufferAttribute(kd,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute float a; attribute float s; attribute float k; uniform float uH; varying float vA; varying float vK; void main(){ vA=a; vK=k; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      /* 각진 돌 조각(k 로 모양·밝기 다르게): 밝은 윗면 + 회색 몸 + 짙은 테두리 — 밝은 눈밭에서도 보이게 */
      fragmentShader:"varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float an=vK*6.283; q=mat2(cos(an),-sin(an),sin(an),cos(an))*q; float d=max(abs(q.x)*1.15+abs(q.y)*.55, abs(q.y)*1.2+abs(q.x)*.35)*2.; if(d>1.) discard; float body=smoothstep(1.,.8,d); vec3 c=mix(vec3(.16,.15,.13),vec3(.6,.58,.53)+.12*fract(vK*7.),body); c=mix(c,vec3(.86,.84,.78),smoothstep(.0,-.3,q.y+q.x*.3)*body); gl_FragColor=vec4(c,vA*max(body,.9)); }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=6; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  function burst(m){ const s=(m.scale||1), H=m._stH||1.4*s, R=m._stR||.45*s, y0=m.mesh?m.mesh.position.y:0, n=(typeof ECO==="function"&&ECO())?12:20;
    for(let i=0;i<n&&bits.length<120;i++){ const a=Math.random()*6.283, up=Math.random();
      bits.push({x:m.x+Math.cos(a)*R*.6, y:y0+H*(.2+up*.7), z:m.z+Math.sin(a)*R*.6, vx:Math.cos(a)*(1.2+Math.random()*2.2), vy:1.5+Math.random()*3, vz:Math.sin(a)*(1.2+Math.random()*2.2), t:0, s:Math.min(.5,Math.max(.2,R*(.35+Math.random()*.45))), g:y0+.08, k:Math.random()}); }
    try{ tone(180,.12,"square",0,.05); tone(120,.18,"triangle",.04,.06); }catch(e){} }
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    let k=0; const eco=typeof ECO==="function"&&ECO(), t=performance.now()/1000;
    for(const m of mobs){ if(!m.mesh) continue; const on=m.stone>0&&m.hp>0;
      if(m._stW&&!on){ m._stW=false; if(m.mesh.visible&&Math.hypot(m.x-P.x,m.z-P.z)<40){ if(!pts) init(); burst(m); } continue; }
      if(!on) continue;
      if(!m._stW){ m._stW=true; try{ _SB.setFromObject(m.mesh); const y0=m.mesh.position.y; m._stH=Math.max(.8,_SB.max.y-y0); m._stR=Math.max(.3,Math.min(_SB.max.x-_SB.min.x,_SB.max.z-_SB.min.z)*.34); }catch(e){} }
      if(!m.mesh.visible||Math.hypot(m.x-P.x,m.z-P.z)>40) continue; if(!pts) init();
      /* 굳은 동안: 몸 둘레에서 작은 돌가루가 부슬부슬 떨어짐 */
      const H=m._stH||1.4, R=m._stR||.45, y0=m.mesh.position.y, nd=eco?4:7;
      for(let i=0;i<nd&&k<N;i++){ const sd=(i*.618+m.x*.29)%1, f=(t*.9+sd*2.3+i*.31)%1, a=sd*41+i*2.7, yT=y0+H*(.35+((i*.47)%1)*.55);
        pos[k*3]=m.x+Math.cos(a)*R*1.02; pos[k*3+1]=yT-(yT-y0)*f*f; pos[k*3+2]=m.z+Math.sin(a)*R*1.02;
        al[k]=Math.min(1,(1-f)*4)*Math.min(1,m.stone*3); sz[k]=Math.min(.26,Math.max(.14,R*.3)); kd[k]=sd; k++; } }
    /* 튀는 돌 조각: 포물선으로 날아 땅에 톡 떨어져 잠깐 있다 사라짐 */
    for(let i=bits.length-1;i>=0;i--){ const b=bits[i]; b.t+=dt; if(b.y>b.g){ b.vy-=14*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt; if(b.y<=b.g){ b.y=b.g; b.vx*=.25; b.vz*=.25; b.vy=0; } }
      if(b.t>1.6){ bits.splice(i,1); continue; } if(k>=N) continue;
      pos[k*3]=b.x; pos[k*3+1]=b.y; pos[k*3+2]=b.z; al[k]=Math.min(1,(1.6-b.t)*2.5); sz[k]=b.s; kd[k]=b.k+b.t*(b.y>b.g?1.5:0); k++; }
    if(!pts) return;
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return;
    try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=pts.geometry; G.attributes.position.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; G.attributes.k.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {pts:()=>pts,bits:()=>bits.length};
})();
</script>
