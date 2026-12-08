<script>
/* ================= v231: 공격할 때 내 무기 칼날을 따라 스치는 빛 =================
   공격 버튼을 누르면 손에 쥔 무기의 손잡이 쪽에서 끝(칼끝·도끼날·지팡이 머리)까지 등급 색 빛이 "번쩍" 쓸고 지나감.
   맨 앞은 하얀 십자 별, 뒤로 꼬리 빛 5개가 줄어들며 따라옴. 끝에 닿으면 별이 한 번 반짝 커졌다 사라짐.
   그리기: 점 묶음 1개(점 6개) — 공격하는 0.3초 동안만 보임. 모습만 — 피해·속도·저장 그대로. */
const BGLINT=(()=>{
  const N=6; let pts=null, hand=null, handOf=null, wObj=null, ax=null, t=-1, col=new THREE.Color(1,1,1);
  const a0=new THREE.Vector3(), a1=new THREE.Vector3(), tmp=new THREE.Vector3();
  const D=.3;
  function init(){ const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(N*3),3)); g.setAttribute("aK",new THREE.BufferAttribute(new Float32Array(N),1));
    pts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      uniforms:{uC:{value:col},uA:{value:0},uPop:{value:0},uPx:{value:Math.min(2,window.devicePixelRatio||1)}},
      vertexShader:"attribute float aK; uniform float uPx; uniform float uPop; varying float vK; void main(){ vK=aK; vec4 mv=modelViewMatrix*vec4(position,1.); float dz=max(1.,-mv.z);"+
        " float s=(aK>.99?(1.+uPop*1.8):(.3+aK*.6)); gl_PointSize=min(uPx*150.,uPx*s*290./dz); gl_Position=projectionMatrix*mv; }",
      fragmentShader:"uniform vec3 uC; uniform float uA; varying float vK; void main(){ vec2 c=gl_PointCoord*2.-1.; float r=length(c); if(r>1.) discard;"+
        " float core=1.-smoothstep(0.,.32,r); float glow=pow(1.-r,2.2);"+
        " float star=0.; if(vK>.99){ float x=abs(c.x), y=abs(c.y); star=max((1.-smoothstep(0.,.09,y))*(1.-x), (1.-smoothstep(0.,.09,x))*(1.-y))*1.1; }"+
        " float a=clamp((glow*1.1+core*.7+star)*uA*(.45+.55*vK),0.,1.); vec3 cc=mix(uC,vec3(1.),clamp(core*.7+star*.8,0.,1.));"+
        " gl_FragColor=vec4(cc*a, a); }"}));
    pts.frustumCulled=false; pts.renderOrder=9; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  /* 무기 모양에서 손잡이→끝 방향 찾기(손 뼈 기준, 무기마다 한 번만) */
  function axisOf(o){ if(o.userData._bg) return o.userData._bg; const b=new THREE.Box3(); o.updateMatrixWorld(true);
    const inv=new THREE.Matrix4().copy(o.matrixWorld).invert(); const v=new THREE.Vector3();
    o.traverse(m=>{ if(!m.isMesh||!m.geometry) return; const p=m.geometry.attributes.position; if(!p) return; const M=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld); const st=Math.max(1,Math.floor(p.count/300));
      for(let i=0;i<p.count;i+=st){ v.fromBufferAttribute(p,i).applyMatrix4(M); b.expandByPoint(v); } });
    if(b.isEmpty()) return null; const sz=new THREE.Vector3(); b.getSize(sz); const k=sz.x>sz.y&&sz.x>sz.z?"x":sz.y>sz.z?"y":"z";
    const lo=b.min[k], hi=b.max[k], tipHi=Math.abs(hi)>=Math.abs(lo); const c=new THREE.Vector3(); b.getCenter(c);
    const s=new THREE.Vector3().copy(c), e=new THREE.Vector3().copy(c); const tip=tipHi?hi:lo, base=tipHi?Math.max(lo,0):Math.min(hi,0);
    s[k]=base+(tip-base)*.22; e[k]=tip-(tip-base)*.03; const r={s,e}; o.userData._bg=r; return r; }
  function start(){ if(typeof player==="undefined"||!player) return; if(!pts){ try{ init(); }catch(e){ return; } }
    if(handOf!==player){ handOf=player; hand=player.getObjectByName("handslotr")||player.getObjectByName("handslot.r")||null; }
    wObj=hand&&hand.children.find(c=>c.type!=="Bone"&&!c.isBone)||null; if(!wObj){ return; } ax=axisOf(wObj); if(!ax) return;
    const b=(G&&G.eq&&G.eq.w>=0)?G.eq.w:-1; col.set(b>=0?RAR_HEX[b]:(RM().c1||0xffffff)); if(b===3) col.setRGB(1,.58,.08); if(b<=0) col.lerp(new THREE.Color(1,1,1),.35);
    pts.material.uniforms.uC.value=col; t=0; }
  function tick(dt){ if(t<0||!pts) return; t+=dt; const k=t/D;
    if(k>=1||!wObj||!wObj.parent||P.dead){ t=-1; pts.visible=false; return; }
    pts.visible=true; wObj.updateWorldMatrix(true,false);
    a0.copy(ax.s).applyMatrix4(wObj.matrixWorld); a1.copy(ax.e).applyMatrix4(wObj.matrixWorld);
    const head=Math.min(1,Math.max(0,(k-.12)/.6)), e=1-Math.pow(1-head,2); const P2=pts.geometry.attributes.position.array, K=pts.geometry.attributes.aK.array;
    for(let i=0;i<N;i++){ const f=Math.max(0,e-i*.075); tmp.lerpVectors(a0,a1,f); P2[i*3]=tmp.x; P2[i*3+1]=tmp.y; P2[i*3+2]=tmp.z; K[i]=i===0?1:(1-i/N)*.9; }
    pts.geometry.attributes.position.needsUpdate=true; pts.geometry.attributes.aK.needsUpdate=true;
    const U=pts.material.uniforms; U.uPop.value=head>=1?Math.sin(Math.min(1,(k-.72)/.28)*Math.PI):0;
    U.uA.value=(k<.12?k/.12:1)*(k>.8?1-(k-.8)/.2:1); }
  if(typeof attack==="function"){ const base=attack; attack=function(){ const before=P.atkAnim; const r=base.apply(this,arguments); try{ if(P.atkAnim>before) start(); }catch(e){} return r; }; }
  XTICK.push(tick);
  return {start,tick,get on(){ return t>=0; }};
})();
</script>
