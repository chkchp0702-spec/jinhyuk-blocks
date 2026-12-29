<script>
/* ================= v319 그래픽: 치명타 집중선 =================
   내가(내 둘레 30m 안에서) 치명타를 넣으면, 화면 가장자리에서 맞은 괴물 쪽으로 하얀·금빛 만화식 집중선이
   «쫙» 몰려들었다가 0.3초 만에 사라짐. 선마다 가운데 하얗고 테두리 살짝 어두워 눈밭에서도 보임.
   floatDmg(…,"crit") 를 감싸서 모습만 더함(데미지·확률 그대로). 0.7초에 한 번까지.
   그리기: 치명타 뒤 0.3초 동안만 화면 판 1장(+1). PointLight 없음. 절약 모드는 선 수를 줄임. */
const CRITLINES=(()=>{ if(typeof THREE==="undefined"||typeof floatDmg!=="function") return {};
  const mat=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
    uniforms:{uT:{value:0},uC:{value:new THREE.Vector2(0,0)},uRes:{value:new THREE.Vector2(844,390)},uSeed:{value:0},uN:{value:72}},
    vertexShader:"void main(){ gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader:"uniform float uT; uniform vec2 uC; uniform vec2 uRes; uniform float uSeed; uniform float uN;"+
      " float h(float n){ return fract(sin(n*91.7+uSeed*13.1)*43758.5); }"+
      " void main(){ vec2 p=gl_FragCoord.xy/uRes*2.-1.; vec2 d=(p-uC); d.x*=uRes.x/uRes.y; float r=length(d); float a=atan(d.y,d.x)/6.2831853+.5;"+
      "  float f=a*uN; float id=floor(f); float on=step(.45,h(id)); if(on<.5) discard;"+
      "  float w=.10+.30*h(id+7.); float x=abs(fract(f)-.5);"+                                  // 선 굵기(가운데에서 바깥으로 넓어지는 쐐기)
      "  float inner=mix(1.9,.42+.35*h(id+3.),smoothstep(0.,.35,uT));"+                         // 선 안쪽 끝이 가운데로 몰려듦
      "  float ww=w*smoothstep(inner,inner+.9,r);"+
      "  float core=1.-smoothstep(ww*.55,ww*.55+.02,x); float edge=1.-smoothstep(ww,ww+.03,x);"+
      "  float fade=1.-smoothstep(.55,1.,uT); float al=edge*fade; if(al<.01) discard;"+
      "  vec3 col=mix(vec3(.18,.12,.05),mix(vec3(1.,.86,.4),vec3(1.),.6+.4*h(id+11.)),core);"+
      "  gl_FragColor=vec4(col,al*mix(.45,.95,core)); }"});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat); mesh.frustumCulled=false; mesh.renderOrder=999; mesh.visible=false;
  mesh.userData.noOutline=true; mesh.userData.noLod=true; scene.add(mesh);
  let t=9, last=-9; const D=.34, _v=new THREE.Vector3(), _s=new THREE.Vector2();
  function fire(x,y,z){ const now=performance.now()/1000; if(now-last<.7) return; if(typeof P!=="undefined"&&Math.hypot(x-P.x,z-P.z)>30) return;
    _v.set(x,y,z).project(camera); if(_v.z>1) return; last=now; t=0;
    mat.uniforms.uC.value.set(Math.max(-.8,Math.min(.8,_v.x)),Math.max(-.8,Math.min(.8,_v.y)));
    try{ renderer.getDrawingBufferSize(_s); mat.uniforms.uRes.value.copy(_s); }catch(e){}
    mat.uniforms.uSeed.value=Math.random()*100; mat.uniforms.uN.value=(typeof ECO==="function"&&ECO())?48:72; mesh.visible=true; }
  const _fd=floatDmg;
  floatDmg=function(x,y,z,txt,cls){ const r=_fd.apply(this,arguments); try{ if(cls==="crit"&&String(txt)[0]==="-") fire(x,y,z); }catch(e){} return r; };
  XTICK.push(dt=>{ if(t>=D){ if(mesh.visible) mesh.visible=false; return; } t+=dt; mat.uniforms.uT.value=Math.min(1,t/D); if(t>=D) mesh.visible=false; });
  return {fire, mesh};
})();
</script>
