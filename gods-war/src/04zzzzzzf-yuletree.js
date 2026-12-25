<script>
/* ================= v308 그래픽: 겨울 축제 수도 광장 큰 율 트리 =================
   12월 1일 ~ 1월 15일에는 네 세계 수도 광장(건물·미궁 문·광장 시설과 겹치지 않는 빈자리, xCapSpot)에 9m 높이 율 트리가 섬.
   짙은 초록 층층 가지(가장자리는 눈이 앉은 듯 밝게) + 색색 장식 공 + 금빛 꼬마전구 줄이 나선으로 감기고 + 꼭대기에 반짝이는 금별.
   전구는 아래에서 위로 차례로 반짝이며 흐르고, 저녁·밤엔 빛무리로 환하게.
   그리기: 가까운 수도 하나만(85m 안) 나무 Mesh 1개 + Points 1개 = +2. 충돌 없음(모습만), 규칙 그대로. */
const YULE=(()=>{ if(typeof THREE==="undefined"||typeof REGIONS==="undefined") return {};
  const trees={}; let mat=null, near=null, tchk=0;
  function season(){ const d=new Date(), m=d.getMonth()+1; return m===12||(m===1&&d.getDate()<=15); }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  /* 원뿔 여러 개를 한 덩어리로 합침(정점 색) */
  function treeGeo(i){ const parts=[]; const C=new THREE.Color();
    const add=(geo,y,col,edge)=>{ const g=geo.toNonIndexed(); g.translate(0,y,0); const p=g.attributes.position, n=p.count, c=new Float32Array(n*3);
      for(let k=0;k<n;k++){ const yy=p.getY(k)-y; C.set(col); if(edge!=null&&yy<-geo.parameters.height*.32) C.lerp(new THREE.Color(edge),.6); c[k*3]=C.r; c[k*3+1]=C.g; c[k*3+2]=C.b; }
      g.setAttribute("color",new THREE.BufferAttribute(c,3)); parts.push(g); };
    add(new THREE.CylinderGeometry(.35,.5,1.6,8),.8,0x5a3a22,null);
    add(new THREE.CylinderGeometry(1.3,1.5,.7,8),.35,0x8a2a2a,null);   // 아래 화분(빨간 통)
    const snowy=i===1, tip=snowy?0xf4f8ff:[0x6fbf6a,0,0xb5d86a,0x8fd08a][i]||0x6fbf6a;
    [[3.6,3.2,2.6],[3.0,2.9,4.3],[2.35,2.6,5.85],[1.7,2.3,7.2],[1.0,1.9,8.35]].forEach(a=>add(new THREE.ConeGeometry(a[0],a[1],12,4),a[2],0x237a45,tip));
    let N=0; parts.forEach(g=>N+=g.attributes.position.count); const pos=new Float32Array(N*3), nor=new Float32Array(N*3), col=new Float32Array(N*3); let o=0;
    parts.forEach(g=>{ pos.set(g.attributes.position.array,o*3); nor.set(g.attributes.normal.array,o*3); col.set(g.attributes.color.array,o*3); o+=g.attributes.position.count; g.dispose(); });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(pos,3)); G.setAttribute("normal",new THREE.BufferAttribute(nor,3)); G.setAttribute("color",new THREE.BufferAttribute(col,3)); G.computeBoundingSphere(); return G; }
  const PAL=[[1,.2,.2],[1,.8,.15],[.25,.55,1],[.95,.35,.85],[.9,.9,.95]];
  function lightGeo(){ const P=[], C=[], K=[], H=[]; const tiers=[[3.6,3.2,2.6],[3.0,2.9,4.3],[2.35,2.6,5.85],[1.7,2.3,7.2],[1.0,1.9,8.35]];
    const rAt=y=>{ for(const t of tiers){ const b=t[2]-t[1]/2, top=t[2]+t[1]/2; if(y>=b&&y<=top&&y<b+t[1]*.62) return t[0]*(1-(y-b)/t[1]); } let best=0; for(const t of tiers){ const b=t[2]-t[1]/2; if(y>=b&&y<=t[2]+t[1]/2) best=Math.max(best,t[0]*(1-(y-b)/t[1])); } return best; };
    /* 금빛 전구 나선 2줄 */
    for(let s=0;s<2;s++) for(let k=0;k<70;k++){ const f=k/70, y=1.3+f*7.6, a=f*6.283*4.2+s*3.14, r=rAt(y)*.98+.06; P.push(Math.cos(a)*r,y,Math.sin(a)*r); C.push(1,.86,.45); K.push(1); H.push(f*9+s*.5); }
    /* 장식 공: 층마다 가장자리 둘레 */
    tiers.forEach((t,ti)=>{ const n=Math.round(t[0]*3.2), y=t[2]-t[1]/2+.35; for(let k=0;k<n;k++){ const a=k/n*6.283+ti*.7, r=t[0]*.86; P.push(Math.cos(a)*r,y,Math.sin(a)*r); const c=PAL[(k+ti)%5]; C.push(c[0],c[1],c[2]); K.push(0); H.push(k*1.3+ti); } });
    /* 꼭대기 별 */
    P.push(0,9.55,0); C.push(1,.85,.25); K.push(2); H.push(0);
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3)); g.setAttribute("kd",new THREE.Float32BufferAttribute(K,1)); g.setAttribute("ph",new THREE.Float32BufferAttribute(H,1)); return g; }
  function lightMat(){ return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uH:{value:800},uN:{value:0}},
    vertexShader:"attribute vec3 color; attribute float kd; attribute float ph; uniform float uT; uniform float uH; uniform float uN; varying vec3 vC; varying float vB; varying float vK; void main(){ vC=color; vK=kd; float w=.5+.5*sin(uT*2.6-ph); vB=kd>1.5? .8+.2*sin(uT*3.) : kd>.5? mix(.35,1.,w*w) : .8+.2*sin(uT*1.3+ph); vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float s=kd>1.5? 2.1+.25*sin(uT*3.) : kd>.5? (.26+.12*uN)*(.8+.4*vB) : .5; gl_PointSize=s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }",
    fragmentShader:"uniform float uN; uniform float uT; varying vec3 vC; varying float vB; varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard;"+
      " if(vK>1.5){ float a=atan(q.y,q.x)+uT*.6; float st=.42+.3*pow(abs(cos(a*2.5)),3.); float body=smoothstep(st+.04,st-.04,d); float rim=smoothstep(st+.12,st+.04,d)*(1.-body); float glow=smoothstep(1.,.3,d)*(.35+.5*uN); vec3 c=mix(vec3(1.,.75,.15),vec3(1.,1.,.85),smoothstep(.35,0.,d)); c=mix(vec3(.45,.25,.02),c,body); gl_FragColor=vec4(c,max(max(body,rim*.9),glow*.6)); return; }"+
      " if(vK<.5){ float body=smoothstep(.9,.78,d); vec3 c=vC*(.55+.45*smoothstep(.9,.2,length(q+vec2(.12,.14))*2.)); c=mix(c,vec3(1.),smoothstep(.22,.05,length(q+vec2(.16,.18))*2.)*.9); c=mix(vC*.35,c,body); gl_FragColor=vec4(c,smoothstep(1.,.9,d)); return; }"+
      " float bulb=smoothstep(.6,.45,d); float core=smoothstep(.25,0.,d)*vB; float halo=smoothstep(1.,.45,d)*vB*(.25+.6*uN); vec3 c=mix(vec3(.35,.22,.05),vC*(.7+.5*vB),bulb); c=mix(c,vec3(1.,1.,.9),core); gl_FragColor=vec4(c,max(smoothstep(.72,.6,d)*mix(1.,bulb,uN),halo)); }"}); }
  function build(i){ const cap=REGIONS[i*3]; if(!cap) return null; const inward=Math.atan2(-cap.z,-cap.x); let x=cap.x+Math.cos(inward-Math.PI/2)*13, z=cap.z+Math.sin(inward-Math.PI/2)*13; try{ const sp=xCapSpot(i,18); x=sp.x; z=sp.z; XSPOT_USED.push({r:i,x,z,rad:5}); }catch(e){} const y=Math.max(.05,hAt(x,z));
    const g=new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(1.15);
    const tm=new THREE.Mesh(treeGeo(i),mat||(mat=new THREE.MeshLambertMaterial({vertexColors:true}))); tm.castShadow=false; g.add(tm);
    if(!trees._lm) trees._lm=lightMat(); const pts=new THREE.Points(lightGeo(),trees._lm); pts.frustumCulled=false; pts.renderOrder=3; pts.userData.noOutline=true; pts.userData.noLod=true; g.add(pts);
    g.userData.noLod=true; g.visible=false; scene.add(g); return {g,x,z}; }
  XTICK.push(dt=>{ if(typeof P==="undefined") return;
    tchk-=dt; if(tchk<=0){ tchk=.5; let nx=null; if(season()&&!indoor()) for(let i=0;i<4;i++){ const cap=REGIONS[i*3]; if(cap&&Math.hypot(P.x-cap.x,P.z-cap.z)<85){ nx=i; break; } }
      if(near!=null&&trees[near]&&near!==nx) trees[near].g.visible=false; near=nx; if(near!=null){ if(!trees[near]) trees[near]=build(near); if(trees[near]) trees[near].g.visible=true; } }
    if(near==null||!trees._lm) return; const u=trees._lm.uniforms; u.uT.value=performance.now()/1000; const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; u.uN.value=1-clamp((d-.3)/.5,0,1); try{ u.uH.value=renderer.domElement.height; }catch(e){} });
  return {trees,season};
})();
</script>
