<script>
/* ================= v199: 밤이면 내 무기 등급 빛이 땅에 은은하게 비침 (가짜 빛 — PointLight 없음) =================
   무기가 영웅(보라)·신화(금빛)이고 해가 졌거나(밤) 미궁·동굴처럼 어두운 곳이면
   ① 무기 손 아래 땅에 등급 색 빛 웅덩이가 번지고(손을 따라 움직이고, 휘두르면 더 넓고 밝게 번쩍),
   ② 무기 둘레에 부드러운 빛무리가 감돔. 낮에는 스르르 꺼짐.
   그리기: 바닥 판 1개 + 빛무리 점 1개(최대 +2) — 밤·영웅 이상일 때만 보임. 모습만 — 능력·저장 그대로. */
const WPNIGHT=(()=>{
  let pool=null, halo=null, hand=null, handOf=null, cur=-1, op=0, t=0, sw=0; const lp=new THREE.Vector3(), wp=new THREE.Vector3();
  const U={uTime:TIME,uA:{value:0},uC:{value:new THREE.Color(1,1,1)},uS:{value:0}};
  function init(){
    pool=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:U,
      vertexShader:"varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:"uniform float uTime; uniform float uA; uniform float uS; uniform vec3 uC; varying vec2 vQ; void main(){ float r=length(vQ); if(r>1.) discard;"+
        " float fl=1.+sin(uTime*4.1)*.05+sin(uTime*9.7)*.03;"+
        " float g=pow(1.-r,2.)*.9+(1.-smoothstep(0.,.35,r))*.3+uS*(1.-smoothstep(.55,.75,r))*smoothstep(.35,.6,r)*.35;"+   // 휘두를 때 빛 고리
        " float a=clamp(g*uA*fl,0.,1.); gl_FragColor=vec4(uC*a*1.05+vec3(1.)*a*a*.18, a*.55); }"}));
    pool.rotation.x=-Math.PI/2; pool.renderOrder=2; pool.frustumCulled=false; pool.userData.noOutline=true; pool.userData.noLod=true; pool.visible=false; scene.add(pool);
    const hg=new THREE.BufferGeometry(); hg.setAttribute("position",new THREE.BufferAttribute(new Float32Array(3),3));
    halo=new THREE.Points(hg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uTime:TIME,uA:U.uA,uC:U.uC,uS:U.uS,uPx:{value:Math.min(2,window.devicePixelRatio||1)}},
      vertexShader:"uniform float uTime; uniform float uPx; uniform float uS; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float dz=max(1.,-mv.z); gl_PointSize=min(uPx*150.,uPx*(1.+uS*.4+sin(uTime*3.3)*.06)*300./dz); gl_Position=projectionMatrix*mv; }",
      fragmentShader:"uniform float uA; uniform vec3 uC; void main(){ vec2 c=gl_PointCoord*2.-1.; float r=length(c); if(r>1.) discard; float g=pow(1.-r,2.6)*.8+(1.-smoothstep(0.,.18,r))*.35; float a=clamp(g*uA,0.,1.); gl_FragColor=vec4((uC*.85+vec3(.15))*a, a*.35); }"}));
    halo.frustumCulled=false; halo.renderOrder=5; halo.userData.noOutline=true; halo.userData.noLod=true; halo.visible=false; scene.add(halo); }
  function dark(){ const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; let n=Math.max(0,Math.min(1,(.7-d)/.28));
    if((typeof DG!=="undefined"&&DG.on)||(typeof DS!=="undefined"&&DS.on)) n=1; return n; }
  function tick(dt){ if(typeof P==="undefined"||typeof G==="undefined"||!G||!G.eq||typeof player==="undefined"||!player) return;
    const b=G.eq.w|0, n=dark(); if((b<2||n<=0)&&!pool) return; if(!pool){ try{ init(); }catch(e){ return; } }
    t+=dt; const hide=b<2||P.dead||!player.visible||(typeof PG!=="undefined"&&PG.fall)||(typeof INTRO!=="undefined"&&INTRO.on);
    op+=((hide?0:n)-op)*Math.min(1,dt*2); const on=op>.01; pool.visible=on; halo.visible=on; if(!on) return;
    if(b!==cur){ cur=b; const c=new THREE.Color(RAR_HEX[b]); if(b===3) c.setRGB(1,.62,.12); U.uC.value.copy(c); }
    if(handOf!==player){ handOf=player; hand=player.getObjectByName("handslotr")||player.getObjectByName("handslot.r")||null; }
    if(hand){ hand.getWorldPosition(wp); } else wp.set(P.x,(P.y||0)+1.2,P.z);
    const v=lp.distanceTo(wp)/Math.max(dt,.001); lp.copy(wp); if(v>6&&v<80&&!P.moving) sw=Math.min(1,sw+dt*8); sw=Math.max(0,sw-dt*2.2);
    U.uS.value=sw; U.uA.value=op*(b===3?1:.85)*(1+sw*.45);
    const gy=(P.gy!=null?P.gy:hAt(P.x,P.z)), R=(b===3?3.6:3)*(1+sw*.35);
    const gx=P.x+(wp.x-P.x)*.8, gz=P.z+(wp.z-P.z)*.8, k=Math.max(.35,1-Math.max(0,wp.y-gy-1.2)*.12);
    pool.position.set(gx,gy+.13,gz); pool.scale.set(R*k,R*k,1);
    const hp=halo.geometry.attributes.position.array; hp[0]=wp.x; hp[1]=wp.y+.25; hp[2]=wp.z; halo.geometry.attributes.position.needsUpdate=true; }
  XTICK.push(tick);
  return {tick,U,get on(){ return !!(pool&&pool.visible); }};
})();
</script>
