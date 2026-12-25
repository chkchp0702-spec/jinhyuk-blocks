<script>
/* ================= v306 그래픽: 겨울 축제 꼬마전구 줄 =================
   12월 1일 ~ 1월 15일에는 아스가르드 수도 집·성 처마(v299 고드름 자리)를 따라 빨강·초록·금·파랑·분홍 꼬마전구가 줄줄이 달리고,
   불빛이 처마를 따라 차례로 반짝반짝 흐름. 낮엔 은은하게, 저녁·밤엔 환하게.
   그리기: Points 1개(고드름이 보일 때만 — 수도 근처). 모습만 — 충돌·규칙 그대로. */
const XLIGHT=(()=>{ if(typeof THREE==="undefined") return {};
  let pts=null, tries=0, mat=null;
  function season(){ const d=new Date(), m=d.getMonth()+1; return m===12||(m===1&&d.getDate()<=15); }
  const PAL=[[1,.22,.18],[.25,1,.35],[1,.82,.2],[.3,.6,1],[1,.4,.85]];
  function make(L){ const n=[]; for(let i=0;i<L.length;i+=2) n.push(L[i]); const N=n.length; if(!N) return;
    const pos=new Float32Array(N*3), col=new Float32Array(N*3), ph=new Float32Array(N);
    n.forEach((q,i)=>{ pos[i*3]=q.x; pos[i*3+1]=q.y-.08; pos[i*3+2]=q.z; const c=PAL[i%5]; col[i*3]=c[0]; col[i*3+1]=c[1]; col[i*3+2]=c[2]; ph[i]=i*.55+(q.x+q.z)*.02; });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.setAttribute("ph",new THREE.BufferAttribute(ph,1));
    mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uH:{value:800},uN:{value:1}},
      vertexShader:"attribute vec3 color; attribute float ph; uniform float uT; uniform float uH; uniform float uN; varying vec3 vC; varying float vB; void main(){ vC=color; float w=.5+.5*sin(uT*2.2-ph); vB=mix(.55,1.,w*w); vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(.44+.2*uN)*(.85+.3*vB)*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }",
      /* 짙은 테두리(낮 눈밭에서도 보이게) + 색 전구 + 흰 심 + 밤엔 빛무리 */
      fragmentShader:"uniform float uN; varying vec3 vC; varying float vB; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float bulb=smoothstep(.6,.48,d); float rim=smoothstep(.72,.6,d); float core=smoothstep(.26,.0,d)*vB; float halo=smoothstep(1.,.5,d)*uN*vB*.5; vec3 c=mix(mix(vC*.6,vec3(.08,.07,.12),1.-uN),vC*(.7+.5*vB),bulb); c=mix(c,vec3(1.,1.,.92),core*.8); gl_FragColor=vec4(c,max(rim*(bulb+(1.-bulb)*(1.-uN)),halo)); }"});
    pts=new THREE.Points(g,mat); pts.frustumCulled=false; pts.renderOrder=3; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  XTICK.push(dt=>{ if(typeof ICICLE==="undefined"||!ICICLE.list) return;
    if(!pts){ tries-=dt; if(tries>0) return; tries=3; if(!season()) { tries=600; return; } const L=ICICLE.list(); if(!L) return; make(L); if(!pts) return; }
    const im=ICICLE.im&&ICICLE.im(); const on=!!(im&&im.visible)&&season(); pts.visible=on; if(!on) return;
    const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; mat.uniforms.uN.value=1-clamp((d-.3)/.5,0,1);
    mat.uniforms.uT.value=performance.now()/1000; try{ mat.uniforms.uH.value=renderer.domElement.height; }catch(e){} });
  return {pts:()=>pts,season};
})();
</script>
