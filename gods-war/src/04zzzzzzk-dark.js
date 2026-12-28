<script>
/* ================= v313 그래픽: 어둠 기술에 맞은 괴물 — 검보라로 물들고 몸에서 연기가 피어오름 =================
   하데스의 손·칼리의 분노·시바의 춤처럼 어둠(지하·파괴·저주) 기술에 맞은 괴물(m.dark>0)은 맞는 순간 보랏빛으로 번쩍한 뒤
   검보라로 물들고(04-game.js tickMobs), 몸 둘레에서 짙은 연기 뭉치가 빙글 돌며 피어올라 커지다 흩어짐 + 보랏빛 불티 몇 개.
   연기는 짙은 보라 몸 + 밝은 보라 테두리 → 밝은 눈밭에선 검게, 어두운 곳에선 보라 테두리로 보임(v300·v303·v305·v307·v309 짝).
   그리기: 모든 괴물 것을 Points 1개(점 최대 360개) — 어둠에 맞은 괴물이 없으면 안 그림. 모습만 — 데미지·멈춤 규칙 그대로. */
const DARKFX=(()=>{ if(typeof THREE==="undefined") return {};
  const N=360, _DB=new THREE.Box3(); let pts=null, pos, al, sz, kd;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N); kd=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1)); g.setAttribute("k",new THREE.BufferAttribute(kd,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute float a; attribute float s; attribute float k; uniform float uH; varying float vA; varying float vK; void main(){ vA=a; vK=k; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      /* k<1 연기 뭉치(k 값 = 피어오른 정도 0~1): 울퉁불퉁 둥근 덩어리, 가운데 짙은 보라·가장자리 밝은 보라 테두리 → 커지며 옅어짐
         k>=1 불티: 작은 보랏빛 반짝 */
      fragmentShader:"varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; if(vK<1.){ float an=atan(q.y,q.x); float r=length(q)*2./(.86+.05*sin(an*5.+vK*9.)+.05*sin(an*3.-vK*5.)); if(r>1.) discard; float body=smoothstep(1.,.45,r); float rim=smoothstep(.55,.82,r)*smoothstep(1.,.84,r)*.8; vec3 col=mix(vec3(.07,.02,.12),vec3(.2,.07,.3),vK); col=mix(col,vec3(.72,.42,1.),rim*(1.-vK*.5)); float hi=smoothstep(.3,.0,length(q-vec2(-.1,.12)))*.25*(1.-vK); col+=vec3(.35,.2,.5)*hi; gl_FragColor=vec4(col,vA*max(body*.85,rim)); } else { float d=length(q)*2.; if(d>1.) discard; float c=smoothstep(1.,.0,d); gl_FragColor=vec4(mix(vec3(.55,.2,.95),vec3(1.,.85,1.),c*c),vA*c); } }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=7; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    let k=0; const eco=typeof ECO==="function"&&ECO(), t=performance.now()/1000;
    for(const m of mobs){ if(!(m.dark>0)||!m.mesh||!m.mesh.visible) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>40) continue;
      if(!pts) init(); const s=(m.scale||1), y0=m.mesh.position.y, dk=m.dark;
      if(!m._dkH||dk>2.3){ try{ _DB.setFromObject(m.mesh); m._dkH=Math.max(.8,_DB.max.y-y0); m._dkR=Math.max(.45,Math.min(3.2,Math.max(_DB.max.x-_DB.min.x,_DB.max.z-_DB.min.z)*.5)); }catch(e){ m._dkH=1.6*s; m._dkR=.42*s; } }   // 몸 크기는 맞는 순간 한 번만 잼
      const H=m._dkH, R=m._dkR, str=Math.min(1,dk*.8)*(m.hp>0?1:.7);
      /* 연기: 발·허리 높이에서 생겨 빙글 돌며 머리 위까지 올라가며 커지고 옅어짐 */
      const ns=eco?10:16, sp=dk>2.1?1.6:1;
      for(let i=0;i<ns&&k<N;i++){ const sd=(i*.618+m.x*.29)%1, f=(t*(.42+sd*.25)*sp+sd*2.3+i*.17)%1, a=sd*31+i*2.1+f*2.6, rr=R*(.95+f*.5);
        pos[k*3]=m.x+Math.cos(a)*rr; pos[k*3+1]=y0+H*(.15+((i*.41)%1)*.3)+f*H*1.05; pos[k*3+2]=m.z+Math.sin(a)*rr;
        al[k]=Math.min(1,str*Math.min(1,f*6)*(1-f)*1.5); sz[k]=Math.min(1.9,Math.max(.6,R*.7))*(.55+f*.85); kd[k]=Math.min(.99,f); k++; }
      /* 보랏빛 불티: 연기 사이로 빠르게 솟는 작은 반짝 */
      const ne=eco?3:6;
      for(let i=0;i<ne&&k<N;i++){ const sd=(i*.733+m.z*.31)%1, f=(t*(1.1+sd*.6)+sd*4.7)%1, a=sd*43+i*1.7+t*1.5;
        pos[k*3]=m.x+Math.cos(a)*R*1.1; pos[k*3+1]=y0+H*(.3+f*1.1); pos[k*3+2]=m.z+Math.sin(a)*R*1.1;
        al[k]=str*(1-f)*Math.min(1,f*6); sz[k]=.2; kd[k]=1; k++; } }
    if(!pts) return;
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return;
    try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=pts.geometry; G.attributes.position.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; G.attributes.k.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {pts:()=>pts};
})();
</script>
