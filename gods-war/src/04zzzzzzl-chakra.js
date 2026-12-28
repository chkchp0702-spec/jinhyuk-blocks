<script>
/* ================= v315 그래픽: 수다르샤나 차크라 — 진짜 회전 원반 3개 + 불꽃 잔상 고리 =================
   지금까지는 몸 둘레에 빛나는 도넛 고리 하나만 돌았음 → 톱니 금빛 날·바퀴살·가운데 보석이 있는 원반 3개가
   내 둘레를 빙글빙글 돌며(원반 자체도 팽이처럼 회전) 지나간 길에 주황·빨강 불꽃 잔상과 금빛 불티를 남김.
   원래 고리는 옅은 범위 표시로만 남김. 그리기: 원반 묶음 Mesh 1개 + 잔상 Points 1개 — 차크라를 쓰는 동안만.
   모습만 — 데미지(06-ui.js orbitTick)·범위·시간 규칙 그대로. */
const CHAKRA=(()=>{ if(typeof THREE==="undefined") return {};
  const ND=3, NT=ND*26; let disc=null, trail=null, dp, tp, ta, ts, tk, t0=0;
  function init(){
    /* 원반: 땅과 나란한 네모 판 3장(정점 위치는 매 장 CPU 로 — 정점 12개뿐) */
    const g=new THREE.BufferGeometry(); dp=new Float32Array(ND*4*3); const uv=new Float32Array(ND*4*2), ph=new Float32Array(ND*4), ix=[];
    for(let i=0;i<ND;i++){ uv.set([0,0,1,0,1,1,0,1],i*8); for(let j=0;j<4;j++) ph[i*4+j]=i*2.1; ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3); }
    g.setAttribute("position",new THREE.BufferAttribute(dp,3)); g.setAttribute("uv",new THREE.BufferAttribute(uv,2)); g.setAttribute("ph",new THREE.BufferAttribute(ph,1)); g.setIndex(ix);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uF:{value:1}},
      vertexShader:"attribute float ph; varying vec2 vU; varying float vP; void main(){ vU=uv; vP=ph; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      /* 톱니 바깥 날(금빛, 바깥 끝은 하얗게 달아오름) · 진한 갈색 테두리선 · 바퀴살 8개 · 가운데 붉은 보석 · 살 사이는 주황 불빛 */
      fragmentShader:"uniform float uT; uniform float uF; varying vec2 vU; varying float vP; void main(){ vec2 q=vU-.5; float r=length(q)*2.; float an=atan(q.y,q.x)+uT*16.+vP; float saw=fract(an*12./6.2832); float rr=.8+.19*saw; if(r>rr) discard; vec3 gold=vec3(1.,.78,.25); vec3 col; float a=1.; float edge=smoothstep(rr-.07,rr-.02,r); if(r>.6){ col=mix(vec3(.85,.5,.12),gold,smoothstep(.6,.7,r)); col=mix(col,vec3(1.,.97,.8),smoothstep(rr-.1,rr-.04,r)*.9); col=mix(col,vec3(.25,.1,.02),edge*.85); float band=smoothstep(.6,.63,r)*smoothstep(.68,.65,r); col=mix(col,vec3(.3,.12,.02),band); } else { float sp=abs(sin((an-uT*4.)*4.)); float spoke=smoothstep(.22,.1,sp*r*2.2); if(r<.2){ col=mix(vec3(1.,.25,.15),vec3(1.,.8,.6),smoothstep(.2,.0,length(q-vec2(-.03,.04))*2.)); col=mix(col,vec3(.9,.65,.2),smoothstep(.15,.19,r)); } else if(spoke>.01){ col=mix(vec3(1.,.55,.15),gold,spoke); a=max(.45,spoke); } else { col=vec3(1.,.5,.1); a=.62+.15*sin(an*3.); } } gl_FragColor=vec4(col,a*uF); }"});
    disc=new THREE.Mesh(g,m); disc.frustumCulled=false; disc.renderOrder=8; disc.userData.noOutline=true; disc.userData.noLod=true; disc.visible=false; scene.add(disc);
    /* 잔상: 원반 뒤 불꽃 덩이(k<1)와 금빛 불티(k=1) */
    const g2=new THREE.BufferGeometry(); tp=new Float32Array(NT*3); ta=new Float32Array(NT); ts=new Float32Array(NT); tk=new Float32Array(NT);
    g2.setAttribute("position",new THREE.BufferAttribute(tp,3)); g2.setAttribute("a",new THREE.BufferAttribute(ta,1)); g2.setAttribute("s",new THREE.BufferAttribute(ts,1)); g2.setAttribute("k",new THREE.BufferAttribute(tk,1));
    const m2=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.NormalBlending,uniforms:{uH:{value:800}},
      vertexShader:"attribute float a; attribute float s; attribute float k; uniform float uH; varying float vA; varying float vK; void main(){ vA=a; vK=k; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      fragmentShader:"varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard; if(vK<1.){ float c=smoothstep(1.,.15,d); vec3 col=mix(vec3(.85,.12,.04),vec3(1.,.62,.12),vK); col=mix(col,vec3(1.,.95,.6),smoothstep(.5,.0,d)*vK); gl_FragColor=vec4(col,vA*c*.9); } else { float c=smoothstep(1.,0.,d); gl_FragColor=vec4(mix(vec3(1.,.6,.1),vec3(1.,1.,.85),c*c),vA*c); } }"});
    trail=new THREE.Points(g2,m2); trail.frustumCulled=false; trail.renderOrder=7; trail.userData.noOutline=true; trail.userData.noLod=true; trail.visible=false; scene.add(trail); }
  function tick(dt){ if(typeof P==="undefined") return;
    const on=P.orbitT>0&&!P.dead;
    if(!on){ if(disc){ disc.visible=false; trail.visible=false; } t0=0; return; }
    if(!disc) init();
    let S=null; try{ S=RM().skills[0]; }catch(e){} const R=(S&&S.r?S.r:5.5)*.6;
    t0+=dt; const t=performance.now()/1000, eco=typeof ECO==="function"&&ECO();
    const gy=(P.gy||0)+(P.y||0)+(P.ride&&typeof RIDE_H!=="undefined"?RIDE_H:0), y=gy+1.05;
    const fin=Math.min(1,t0/.25)*Math.min(1,P.orbitT/.3), rad=R*(.55+.45*Math.min(1,t0/.3)), half=.98*(.6+.4*fin), w=7.5;
    if(orbitMesh&&orbitMesh.material){ orbitMesh.material.opacity=.22; }   // 옛 도넛 고리는 옅은 범위 표시로
    let k=0;
    for(let i=0;i<ND;i++){ const a=t*w*.5+i*Math.PI*2/ND, cx=P.x+Math.cos(a)*rad, cz=P.z+Math.sin(a)*rad, cy=y+Math.sin(t*3+i*2)*.12;
      const tl=.12*Math.sin(a*1+t);   // 살짝 기울어 앞쪽이 보이게
      const o=i*12; dp[o]=cx-half; dp[o+1]=cy-tl; dp[o+2]=cz+half; dp[o+3]=cx+half; dp[o+4]=cy-tl; dp[o+5]=cz+half; dp[o+6]=cx+half; dp[o+7]=cy+tl; dp[o+8]=cz-half; dp[o+9]=cx-half; dp[o+10]=cy+tl; dp[o+11]=cz-half;
      /* 지나간 길(뒤쪽 각도)에 불꽃 덩이 */
      const nf=eco?12:20;
      for(let j=0;j<nf&&k<NT;j++){ const f=(j+1)/nf, b=a-f*1.25, jit=Math.sin(j*7.3+t*9+i)*.12;
        tp[k*3]=P.x+Math.cos(b)*(rad+jit); tp[k*3+1]=cy+Math.sin(j*3.1+t*6)*.1+f*.25; tp[k*3+2]=P.z+Math.sin(b)*(rad+jit);
        ta[k]=fin*(1-f)*(1-f*.3); ts[k]=1.5*(1-f*.55); tk[k]=Math.max(0,1-f*1.5); k++; }
      /* 금빛 불티: 원반 날에서 튀어 바깥으로 */
      const ne=eco?3:6;
      for(let j=0;j<ne&&k<NT;j++){ const sd=(j*.618+i*.31)%1, f=(t*2.2+sd)%1, b=a-f*.6-sd*.2, rr=rad+half*.9+f*1.1;
        tp[k*3]=P.x+Math.cos(b)*rr; tp[k*3+1]=cy+f*(.4+sd*.5); tp[k*3+2]=P.z+Math.sin(b)*rr; ta[k]=fin*(1-f); ts[k]=.24; tk[k]=1; k++; } }
    for(let i=k;i<NT;i++) ta[i]=0;
    disc.material.uniforms.uT.value=t; disc.material.uniforms.uF.value=fin; disc.geometry.attributes.position.needsUpdate=true; disc.visible=true;
    try{ trail.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=trail.geometry; G.attributes.position.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; G.attributes.k.needsUpdate=true; trail.visible=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {disc:()=>disc};
})();
</script>
