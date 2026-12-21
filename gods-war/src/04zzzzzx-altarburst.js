<script>
/* ================= v284 점령 성공 순간 제단 빛기둥 + 룬 충격파 =================
   땅 주인이 바뀌는 순간(내가 점령해도, 친구·상대가 점령해도) 제단 보석에서 새 주인 세계 색 빛기둥이 하늘로 솟고,
   룬 문자 고리가 땅 위로 바깥으로 퍼져 나감. 보석은 톡 커졌다 돌아옴. 모습만(점령 규칙·저장·함께하기 그대로).
   눈밭에서도 보이게 더하기 빛 대신 보통 섞기 + 진한 테두리. 모양은 한 번만 만들어 다시 씀, 한 번에 최대 2개, 2.6초 뒤 치움. PointLight 없음. */
const ALTARBURST=(function(){
  const live=[]; let prev=null;
  const BG=new THREE.CylinderGeometry(1,1,1,24,1,true); BG.translate(0,.5,0);
  const RGp=new THREE.PlaneGeometry(2,2); RGp.rotateX(-Math.PI/2);
  function beamMat(col){ return new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(col)},uK:{value:0},uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
    vertexShader:"varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
    fragmentShader:`varying vec2 vU; varying vec3 vN; varying vec3 vV; uniform vec3 uC; uniform float uK,uT;
void main(){ float f=abs(dot(normalize(vN),vV)); float core=pow(f,2.2); float edge=pow(1.-f,3.);
  float y=vU.y; float fade=smoothstep(0.,.06,y)*(1.-smoothstep(.55,1.,y));
  float st=.6+.4*sin(vU.x*6.28318*6.+y*14.-uT*9.); float bands=.5+.5*smoothstep(.75,1.,fract(y*5.-uT*1.6));
  vec3 C=pow(uC,vec3(1.6)); vec3 c=mix(C*.42,C*1.05,core*.7+.3*st); c=mix(c,vec3(1.,.99,.94),smoothstep(.9,.99,f)*.85); c=mix(c,C*.22,edge*.8);
  float a=(.5+core*.4+bands*.18)*fade*uK; gl_FragColor=vec4(c,clamp(a,0.,.95)); }`}); }
  function waveMat(col){ return new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(col)},uR:{value:.1},uK:{value:1},uT:{value:0}},transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:"varying vec2 vP; void main(){ vP=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:`varying vec2 vP; uniform vec3 uC; uniform float uR,uK,uT;
float h(float n){ return fract(sin(n*41.3)*45758.5); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
void main(){ float r=length(vP); if(r>1.) discard; float a=atan(vP.y,vP.x);
  float w=.085; float d=r-(1.-w*1.2); float band=smoothstep(w,w*.6,abs(d));
  float q=(a/6.28318+.5)*24.; float id=floor(q); vec2 g=vec2((fract(q)-.5)*1.6,d/w); float A=floor(h(id)*4.);
  float ru=seg(g,vec2(0.,-.55),vec2(0.,.55)); if(A<1.) ru=min(ru,seg(g,vec2(0.,.55),vec2(.4,.15))); else if(A<2.) ru=min(ru,seg(g,vec2(-.35,0.),vec2(.35,0.))); else if(A<3.) ru=min(ru,min(seg(g,vec2(-.35,.25),vec2(0.,.55)),seg(g,vec2(.35,.25),vec2(0.,.55)))); else ru=min(seg(g,vec2(-.35,.5),vec2(.35,-.5)),seg(g,vec2(.35,.5),vec2(-.35,-.5)));
  float rn=smoothstep(.16,.07,ru)*band;
  float inner=smoothstep(.022,.008,abs(r-(1.-w*2.5)))*.8; float outer=smoothstep(.02,.006,abs(r-1.+.004));
  float trail=smoothstep(1.-w*2.4,1.-w*.4,r)*(1.-smoothstep(1.-w*.4,1.,r))*.0+smoothstep(.55,1.-w*2.,r)*(1.-step(1.-w*2.,r))*.18;
  vec3 C=pow(uC,vec3(1.6));
  vec3 c=mix(C*.22,C*1.3,max(rn,max(inner,outer))); c=mix(c,vec3(1.,.97,.86),rn*.45);
  float al=max(band*.42,max(rn,max(inner,outer)))+trail; gl_FragColor=vec4(c,clamp(al*uK,0.,1.)); }`}); }
  function burst(id){ const g=TERR_RINGS[id]; if(!g) return; const o=W.o[id]; if(o==null||o<0) return;
    try{ const dx=g.position.x-P.x, dz=g.position.z-P.z; if(dx*dx+dz*dz>140*140) return; }catch(e){}
    while(live.length>=2){ kill(live.shift()); }
    const col=REALMS[o].c1; const by=g.position.y;
    const beam=new THREE.Mesh(BG,beamMat(col)); beam.position.set(g.position.x,by+4.3,g.position.z); beam.scale.set(.1,.1,.1); beam.renderOrder=3; beam.userData.noLod=true; beam.userData.noOutline=true; beam.frustumCulled=false;
    const wave=new THREE.Mesh(RGp,waveMat(col)); wave.position.set(g.position.x,by+.18,g.position.z); wave.scale.setScalar(.1); wave.renderOrder=2; wave.userData.noLod=true; wave.userData.noOutline=true; wave.frustumCulled=false;
    scene.add(beam); scene.add(wave); live.push({beam,wave,t:0,core:g.userData.core});
    try{ fxSpark(g.position.x,4.3,g.position.z,col,22); }catch(e){} }
  function kill(b){ scene.remove(b.beam); scene.remove(b.wave); b.beam.material.dispose(); b.wave.material.dispose(); if(b.core) b.core.scale.setScalar(1); }
  const _pt=paintTerritory; paintTerritory=function(){ const r=_pt.apply(this,arguments);
    try{ if(prev){ let n=0; for(let i=0;i<W.o.length;i++){ if(W.o[i]!==prev[i]&&W.o[i]>=0&&n<2){ burst(i); n++; } } } prev=W.o.slice(); }catch(e){} return r; };
  try{ prev=W.o.slice(); }catch(e){}
  function tick(dt){ dt=dt||.016; for(let i=live.length-1;i>=0;i--){ const b=live[i]; b.t+=dt; const t=b.t;
      if(t>2.6){ kill(b); live.splice(i,1); continue; }
      const up=Math.min(1,t/.35), e=1-Math.pow(1-up,3); const wd=(t<.35?2.4:2.4-Math.min(1.5,(t-.35)*.8));
      b.beam.scale.set(wd,2+46*e,wd); const U=b.beam.material.uniforms; U.uT.value=t; U.uK.value=t<.2?t/.2:(t>1.7?Math.max(0,1-(t-1.7)/.9):1);
      const wk=Math.min(1,t/1.6), we=1-Math.pow(1-wk,2.2); b.wave.scale.setScalar(2+20*we); const V=b.wave.material.uniforms; V.uK.value=t<.1?t/.1:Math.max(0,1-Math.pow(wk,2.5)); V.uT.value=t;
      if(b.core){ const p=t<.5?1+Math.sin(t/.5*Math.PI)*.9:1; b.core.scale.setScalar(p); } } }
  XTICK.push(tick);
  return {burst};
})();
</script>
