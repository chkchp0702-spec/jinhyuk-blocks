<script>
/* ================= v309 그래픽: 물 기술에 맞은 괴물 — 흠뻑 젖어 짙은 물빛 + 물방울 뚝뚝 + 발밑 물웅덩이 =================
   포세이돈의 해일처럼 물 기술에 맞은 괴물(m.wet>0)은 맞는 순간 하늘빛 물보라로 번쩍한 뒤 짙은 물빛으로 젖고(04-game.js tickMobs),
   몸 둘레에서 굵은 물방울(눈물 모양)이 뚝뚝 떨어지며 발밑에 반짝이는 물웅덩이 고리가 퍼짐(v300 서리·v303 불·v305 번개·v307 빛 짝).
   진짜 크기 물방울은 게임 카메라 거리에선 안 보여서(v290 배운 것) 물방울을 .3m 쯤으로 크게, 짙은 남색 테두리로 눈밭에서도 보이게.
   그리기: 모든 괴물 것을 Points 1개(점 최대 400개) — 젖은 괴물이 없으면 안 그림. 모습만 — 데미지·멈춤 규칙 그대로. */
const WETFX=(()=>{ if(typeof THREE==="undefined") return {};
  const N=400, _WB=new THREE.Box3(); let pts=null, pos, al, sz, kd;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N); kd=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1)); g.setAttribute("k",new THREE.BufferAttribute(kd,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute float a; attribute float s; attribute float k; uniform float uH; varying float vA; varying float vK; void main(){ vA=a; vK=k; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      /* k=0 물방울: 위가 뾰족한 눈물 모양(흰 반짝 + 하늘빛 + 짙은 남색 테두리)  k=1 물웅덩이 고리 점(납작한 하늘빛) */
      fragmentShader:"varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; if(vK<.5){ q.y=-q.y; float c=length(q-vec2(0.,-.15))/.32; float hw=.32*(.45-q.y)/.6; float tri=(q.y>-.15&&q.y<.45)? abs(q.x)/max(.001,hw) : 9.; float r=min(c,tri); if(r>1.) discard; float body=smoothstep(1.,.72,r); vec3 col=mix(vec3(.04,.14,.32),vec3(.32,.7,1.),body); float hi=smoothstep(.13,.0,length(q-vec2(-.09,-.2))); col=mix(col,vec3(.95,1.,1.),hi); gl_FragColor=vec4(col,vA*max(body,.85)); } else { float d=length(q)*2.; if(d>1.) discard; float body=smoothstep(1.,.55,d); vec3 c=mix(vec3(.1,.28,.5),vec3(.7,.92,1.),smoothstep(.7,.1,d)); gl_FragColor=vec4(c,vA*body*.9); } }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=6; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    let k=0; const eco=typeof ECO==="function"&&ECO(), t=performance.now()/1000;
    for(const m of mobs){ if(!(m.wet>0)||!m.mesh||!m.mesh.visible) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>40) continue;
      if(!pts) init(); const s=(m.scale||1), y0=m.mesh.position.y, we=m.wet;
      if(!m._weH||we>2.5){ try{ _WB.setFromObject(m.mesh); m._weH=Math.max(.8,_WB.max.y-y0); m._weR=Math.max(.3,Math.min(_WB.max.x-_WB.min.x,_WB.max.z-_WB.min.z)*.34); }catch(e){ m._weH=1.6*s; m._weR=.42*s; } }   // 몸 크기는 맞는 순간 한 번만 잼
      const H=m._weH, R=m._weR, str=Math.min(1,we*.9)*(m.hp>0?1:.6);
      /* 물방울: 몸 둘레(어깨·팔 높이)에서 떨어져 땅에 닿으면 다시 위에서 — 빨리 떨어지는 느낌(가속) */
      const nd=eco?6:10, sp=we>2.2?1.8:1;   // 맞는 순간엔 물보라처럼 많이·빠르게
      for(let i=0;i<nd&&k<N;i++){ const sd=(i*.618+m.x*.37)%1, f=(t*(1.05+sd*.5)*sp+sd*3.1+i*.29)%1, a=sd*37+i*2.4, rr=R*(1.0+((i*.37)%1)*.35);
        const yTop=y0+H*(.45+((i*.53)%1)*.4);
        pos[k*3]=m.x+Math.cos(a)*rr; pos[k*3+1]=yTop-(yTop-y0-.05)*f*f; pos[k*3+2]=m.z+Math.sin(a)*rr;
        al[k]=str*Math.min(1,(1-f)*5)*Math.min(1,f*8+.3); sz[k]=Math.min(.42,Math.max(.32,R*.5))*(.85+.3*((i*.71)%1)); kd[k]=0; k++; }
      /* 발밑 물웅덩이: 짙어졌다 마르는 둥근 고리 두 겹이 천천히 퍼짐 */
      const rp=eco?22:34;
      for(let j=0;j<2;j++){ const ph=(t*.8+j*.5+m.z*.1)%1, rad=R*(.9+ph*1.1);
        for(let i=0;i<rp&&k<N;i++){ const a=i/rp*6.283+j; pos[k*3]=m.x+Math.cos(a)*rad; pos[k*3+1]=y0+.06; pos[k*3+2]=m.z+Math.sin(a)*rad;
          al[k]=str*(1-ph)*.85; sz[k]=Math.max(.24,R*.42); kd[k]=1; k++; } } }
    if(!pts) return;
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return;
    try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=pts.geometry; G.attributes.position.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; G.attributes.k.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {pts:()=>pts};
})();
</script>
