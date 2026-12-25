<script>
/* ================= v307 그래픽: 빛 기술에 맞은 괴물 — 금빛 물듦 + 머리 위 빛 고리 + 떠오르는 빛 알갱이 =================
   심판의 빛·미카엘의 창·빛의 화살비·세라핌의 날개·최후의 나팔처럼 빛 기술에 맞은 괴물(m.holy>0)은 몸이 금빛으로 환하게 물들고(04-game.js tickMobs),
   머리 위에 천천히 도는 금빛 고리가 떴다가, 몸에서 작은 빛 알갱이가 위로 솔솔 떠올라 사라짐(v300 서리·v303 불·v305 번개 짝).
   그리기: 모든 괴물 것을 Points 1개(점 최대 500개) — 빛 맞은 괴물이 없으면 안 그림. 모습만 — 데미지·멈춤 규칙 그대로. */
const HOLYFX=(()=>{ if(typeof THREE==="undefined") return {};
  const N=500, _HB=new THREE.Box3(); let pts=null, pos, al, sz, kd;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N); kd=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1)); g.setAttribute("k",new THREE.BufferAttribute(kd,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute float a; attribute float s; attribute float k; uniform float uH; varying float vA; varying float vK; void main(){ vA=a; vK=k; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      /* 흰 심 + 금빛 + 짙은 갈색 테두리(밝은 눈밭에서도 보이게). 알갱이(k=1)는 별 모양으로 반짝 */
      fragmentShader:"varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard; float star=vK>.5? max(smoothstep(.16,.0,abs(q.x))*smoothstep(1.,.2,d), smoothstep(.16,.0,abs(q.y))*smoothstep(1.,.2,d)) : 0.; float core=max(smoothstep(.45,.0,d),star); float body=smoothstep(.95,.7,d); vec3 c=mix(vec3(.35,.2,.05),vec3(1.,.8,.28),body); c=mix(c,vec3(1.,1.,.9),core); float A=vK>.5? max(core,body*.55) : max(body,smoothstep(1.,.8,d)*.8); gl_FragColor=vec4(c,vA*A); }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=6; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    let k=0; const eco=typeof ECO==="function"&&ECO(), t=performance.now()/1000;
    for(const m of mobs){ if(!(m.holy>0)||!m.mesh||!m.mesh.visible) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>40) continue;
      if(!pts) init(); const s=(m.scale||1), y0=m.mesh.position.y, ho=m.holy;
      if(!m._hoH||ho>1.45){ try{ _HB.setFromObject(m.mesh); m._hoH=Math.max(.8,_HB.max.y-y0); m._hoR=Math.max(.3,Math.min(_HB.max.x-_HB.min.x,_HB.max.z-_HB.min.z)*.32); }catch(e){ m._hoH=1.75*s; m._hoR=.42*s; } }   // 몸 크기는 맞는 순간 한 번만 잼(트롤처럼 큰 괴물도 고리가 머리 위에)
      const H=m._hoH, R=m._hoR;
      const life=1-ho/1.5, str=Math.min(1,ho*1.6)*Math.min(1,life*6+.2);
      /* 머리 위 고리: 맞는 순간 크게 떴다가 제자리로 줄어들며 돎 */
      const rr=R*(1+.6*Math.max(0,1-life*4)), ring=Math.round((eco?24:38)*Math.min(2,Math.max(1,R/.55)));
      for(let i=0;i<ring&&k<N;i++){ const a=i/ring*6.283+t*2.2+m.x; pos[k*3]=m.x+Math.cos(a)*rr; pos[k*3+1]=y0+H+.18+Math.sin(t*3+m.z)*.05; pos[k*3+2]=m.z+Math.sin(a)*rr; al[k]=str*(m.hp>0?1:.6); sz[k]=Math.min(.24,Math.max(.13,R*.13))*(i%6===0?1.5:1); kd[k]=0; k++; }
      /* 떠오르는 빛 알갱이: 몸 둘레에서 위로 솔솔 */
      const mo=eco?6:10;
      for(let i=0;i<mo&&k<N;i++){ const sd=(i*7.31+m.x*3.7)%1, f=(t*.7+sd*1.3+i*.137)%1, a=sd*40+i*2.1;
        pos[k*3]=m.x+Math.cos(a)*R*(1.1-f*.4); pos[k*3+1]=y0+H*(.15+f*1.05); pos[k*3+2]=m.z+Math.sin(a)*R*(1.1-f*.4);
        al[k]=str*Math.sin(f*3.14); sz[k]=Math.max(.26,R*.5)*(1-f*.4); kd[k]=1; k++; } }
    if(!pts) return;
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return;
    try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=pts.geometry; G.attributes.position.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; G.attributes.k.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {pts:()=>pts};
})();
</script>
