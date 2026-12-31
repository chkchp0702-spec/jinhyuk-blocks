<script>
/* ================= v333: 아침 해 뜰 무렵 들판에 낮게 깔리는 금빛 안개 =================
   - 8분 밤낮 주기에서 해가 막 뜨는 때(밤 끝 ~ 아침)만, 발목~무릎 높이로 납작한 옅은 안개가 들판에 깔려 천천히 흐르다
     해가 높아지면 서서히 걷힘. 해 뜨기 전엔 푸르스름한 새벽빛, 해가 뜨면 금빛으로 물듦.
   - 네 세계 모두(세계의 중심·수도 안쪽은 그대로 보임, 미궁·집·죽었을 때는 숨음). 비·폭풍 땐 회색빛으로 옅게.
   - 그래픽 「높음」일 때만. Points 1묶음(그리기 1번), 움직임·모양은 셰이더. 카메라 바로 앞은 흐려져 가리지 않음.
   - 보기만(게임 규칙·저장과 상관 없음). DMIST.force=1 이면 시험용으로 늘 켬. */
const DMIST=(function(){
  const N=24, R=18;
  const uT={value:0}, uA={value:0}, uC={value:new THREE.Vector3()}, uH={value:800}, uCol={value:new THREE.Color(1,.85,.6)};
  const g=new THREE.BufferGeometry(); const p=new Float32Array(N*3), sd=new Float32Array(N*4);
  for(let i=0;i<N;i++){ p[i*3]=rnd(-R,R); p[i*3+1]=rnd(.15,.75); p[i*3+2]=rnd(-R,R); sd[i*4]=rnd(0,6.28); sd[i*4+1]=rnd(.7,1.3); sd[i*4+2]=rnd(.9,1.4); sd[i*4+3]=rnd(0,1); }
  g.setAttribute("position",new THREE.BufferAttribute(p,3)); g.setAttribute("sd",new THREE.BufferAttribute(sd,4));
  const m=new THREE.ShaderMaterial({uniforms:{t:uT,a:uA,c:uC,uH,col:uCol},transparent:true,depthWrite:false,
    vertexShader:`uniform float t,uH; uniform vec3 c; attribute vec4 sd; varying float vB,vS,vN; void main(){
      vec2 dir=normalize(vec2(.8,-.4)); vec2 l=mod(position.xz+dir*t*.32*sd.y-c.xz+${R}.,${2*R}.)-${R}.;
      vec3 q=vec3(c.x+l.x, c.y+position.y+sin(t*.25*sd.y+sd.x)*.08, c.z+l.y);
      vB=smoothstep(${R}.,${R-7}.,length(l)); vS=sd.w; vec4 mv=modelViewMatrix*vec4(q,1.);
      vN=smoothstep(4.,11.,-mv.z);
      gl_Position=projectionMatrix*mv; gl_PointSize=min(uH*.5, 7.5*sd.z*projectionMatrix[1][1]*uH*.5/max(1.,-mv.z)); }`,
    fragmentShader:`uniform float a,t; uniform vec3 col; varying float vB,vS,vN;
      void main(){ vec2 q=gl_PointCoord-.5; q.y*=2.4; float s=vS*6.28;
        float r=length(q+vec2(.05*sin(s+t*.15),0.));
        float d=smoothstep(.5,.12,r); d*=.75+.25*sin(q.x*9.+s+t*.3)*sin(q.y*5.-t*.2+s);
        float o=a*vB*vN*d*.72; if(o<.008) discard;
        gl_FragColor=vec4(col*mix(.92,1.08,smoothstep(.2,-.2,q.y)),o); }`});
  const pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=2; pts.userData.noOutline=true; pts.userData.cullR=-1; pts.userData.noLod=true; pts.visible=false; scene.add(pts);
  function smoothstep(a,b,x){ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); }
  const PRE=new THREE.Color(.72,.8,1), GOLD=new THREE.Color(1,.6,.26), GREY=new THREE.Color(.75,.77,.8), T=new THREE.Color();
  function dawn(){ const t=((Date.now()/1000)%DAY.len)/DAY.len;
    if(t>.5) return smoothstep(.92,.985,t); return 1-smoothstep(.05,.14,t); }
  function sunUp(){ const t=((Date.now()/1000)%DAY.len)/DAY.len; return t>.5?0:smoothstep(0,.04,t); }
  function tick(dt,realmIdx,center,hidden){ uT.value+=dt;
    const wt=WEATHER.type, on=HIGH()&&!hidden&&!P.dead, k=DMIST.force?1:dawn();
    uA.value+=((on?k*((wt==="storm"||wt==="rain")?.55:1):0)-uA.value)*Math.min(1,dt*.5);
    pts.visible=uA.value>.02; if(!pts.visible) return;
    if(wt==="storm"||wt==="rain") T.copy(GREY); else T.copy(PRE).lerp(GOLD,DMIST.force?1:sunUp());
    uCol.value.lerp(T,Math.min(1,dt*.8));
    uC.value.set(P.x,P.gy||hAt(P.x,P.z),P.z); try{ uH.value=renderer.domElement.height; }catch(e){} }
  const _o=ATMO.tick; ATMO.tick=function(dt,realmIdx,center,hidden){ const r=_o.apply(this,arguments); try{ tick(dt,realmIdx,center,hidden); }catch(e){} return r; };
  return {tick,pts,force:0,dawn};
})();
</script>
