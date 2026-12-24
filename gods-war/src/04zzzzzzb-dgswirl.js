<script>
/* ================= v302 그래픽: 🌀 미궁 입구 문 안쪽에 천천히 도는 소용돌이 빛 (모습만) =================
   수도마다 있는 「신들의 미궁」 보라 문 고리 안쪽 판(지금은 그냥 옅은 보라 원)을 셰이더 소용돌이로 바꿈:
   짙은 보라 바탕 위로 밝은 연보라 나선 팔 3개가 가운데로 빨려 들어가며 돌고, 가운데는 하얗게 빛나고, 별 알갱이가 반짝.
   오늘 정복했으면 금빛 소용돌이. 판·그리기 호출은 그대로(재질만 바꿈, 재질 1개를 문 4개가 나눠 씀). 미궁 안·멀리선 시계만 멈춤. */
const DGSWIRL=(()=>{ if(typeof THREE==="undefined") return {};
  let mt=null, done=false;
  function make(){ mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
      uniforms:{uT:{value:0},uA:{value:new THREE.Color(0x2a0c66)},uB:{value:new THREE.Color(0xc9b0ff)},uC:{value:new THREE.Color(0xffffff)}},
      vertexShader:"varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:"uniform float uT; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; varying vec2 vU;\n"+
        "float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }\n"+
        "void main(){ vec2 p=vU-.5; float r=length(p)*2.; float a=atan(p.y,p.x);"+
        " float sp=sin(a*3.+log(r+.04)*-5.5+uT*2.6);"+                       // 로그 나선: 가운데로 빨려 듦
        " float arm=smoothstep(.15,.95,sp)*(1.-smoothstep(.75,1.,r));"+
        " float sp2=sin(a*5.-log(r+.04)*-3.+uT*-1.4); float arm2=smoothstep(.6,1.,sp2)*.35*(1.-r);"+
        " vec3 col=mix(uA,uB,clamp(arm+arm2,0.,1.));"+
        " col+=uC*exp(-r*5.)*1.1;"+                                          // 가운데 흰 빛
        " vec2 g=floor(vec2(a*6.,r*9.-uT*1.5)); float st=step(.93,h(g))*smoothstep(.5,0.,abs(fract(r*9.-uT*1.5)-.5))*(.5+.5*sin(uT*6.+h(g)*30.));"+
        " col+=uC*st*.9*(1.-r);"+                                            // 빨려 드는 별 알갱이
        " col+=uB*smoothstep(.7,.98,r)*(1.-smoothstep(.98,1.,r))*.8;"+       // 테두리 빛
        " float al=(1.-smoothstep(.94,1.,r))*.96; gl_FragColor=vec4(col,al); }"});
    return mt; }
  let hooked=false;
  function hook(){ if(typeof DG==="undefined"||!DG.doors||!DG.doors.length) return false; if(!mt) make();
    DG.doors.forEach(d=>{ if(!d.g) return; d.g.children.forEach(o=>{ if(o.isMesh&&o.geometry&&o.geometry.type==="CircleGeometry"){ o.material=mt; o.renderOrder=3; o.userData.noOutline=true; o.userData.noLod=true; d.swirl=o; } }); });
    return true; }
  const VA=new THREE.Color(0x2a0c66), VB=new THREE.Color(0xc9b0ff), GA=new THREE.Color(0x5a3200), GB=new THREE.Color(0xffe08a);
  XTICK.push(dt=>{ if(typeof started==="undefined"||!started) return; if(!hooked){ hooked=hook(); if(!hooked) return; }
    if(DG.on) return; let near=false; for(const d of DG.doors){ if(Math.hypot(P.x-d.x,P.z-d.z)<80){ near=true; break; } } if(!near) return;
    mt.uniforms.uT.value+=dt*(ECO()?.8:1);
    let dn=false; try{ dn=G.dgDay===dgDay(); }catch(e){} if(dn!==done){ done=dn; mt.uniforms.uA.value.copy(dn?GA:VA); mt.uniforms.uB.value.copy(dn?GB:VB); } });
  return {mat:()=>mt};
})();
</script>
