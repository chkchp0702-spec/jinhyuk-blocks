<script>
/* ================= v209: 영웅·신화 무기로 괴물을 쓰러뜨리면 땅에 등급 색 충격 고리가 번짐 =================
   영웅(보라)·신화(금빛) 무기를 들고 괴물을 처치한 순간, 괴물 발밑에서
   ① 등급 색 빛 고리가 밖으로 쫙 퍼지고 ② 고리 안쪽에 햇살처럼 갈라진 빛줄기(신화는 더 많고 금빛+흰 2차 고리)
   ③ 가운데가 잠깐 하얗게 달아올랐다 식음. 보스는 더 크게.
   그리기: 바닥 판 1장(최대 3장 돌려 씀, 쓰지 않으면 숨김). 모습만 — 처치·보상·저장 그대로. */
const KRING=(()=>{
  const pool=[]; let geo=null;
  const VS="varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
  const FS="uniform float uT; uniform vec3 uC; uniform float uM; uniform float uSeed; varying vec2 vQ;"+
    " void main(){ float r=length(vQ); if(r>1.) discard; float t=uT;"+
    " float e=1.-pow(1.-t,3.);"+                                                     // 빠르게 퍼졌다 느려짐
    " float fade=1.-smoothstep(.45,1.,t);"+
    " float band=exp(-pow((r-e*.92)/(.05+.05*t),2.));"+                               // 앞쪽 고리
    " float band2=uM*exp(-pow((r-e*.62)/(.035+.03*t),2.))*(1.-smoothstep(.3,.8,t));"+   // 신화: 안쪽 흰 2차 고리
    " float a=atan(vQ.y,vQ.x);"+
    " float N=uM>.5?14.:9.;"+
    " float ray=pow(abs(sin(a*N*.5+uSeed)),18.)+pow(abs(sin(a*N*.5*1.37+uSeed*2.1)),30.)*.6;"+
    " ray*=smoothstep(.06,.2,r)*(1.-smoothstep(e*.55,e*.95,r))*(1.-smoothstep(.15,.7,t));"+  // 고리 안쪽 햇살 줄기
    " float core=(1.-smoothstep(0.,.32,r))*(1.-smoothstep(0.,.35,t));"+                 // 가운데 달아오름
    " float ins=(1.-smoothstep(0.,e*.9,r))*.18*(1.-t);"+                                // 고리 안 은은한 빛
    " float g=(band*1.15+ray*.8+core*.9+ins)*fade;"+
    " vec3 col=uC*g+vec3(1.)*(band2*.95+core*.6+band*band*.25)*fade;"+
    " float al=clamp(g+band2*fade,0.,1.);"+
    " gl_FragColor=vec4(col, al*.6); }";
  function mk(){ if(!geo) geo=new THREE.PlaneGeometry(2,2);
    const U={uT:{value:0},uC:{value:new THREE.Color(1,1,1)},uM:{value:0},uSeed:{value:0}};
    const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:U,vertexShader:VS,fragmentShader:FS}));
    m.rotation.x=-Math.PI/2; m.renderOrder=3; m.frustumCulled=false; m.userData.noOutline=true; m.userData.noLod=true; m.userData.cullR=-1; m.visible=false; scene.add(m);
    const o={m,U,t:0,d:1,on:false}; pool.push(o); return o; }
  function go(x,z,tier,big){ if(tier<2) return; let o=pool.find(p=>!p.on); if(!o){ if(pool.length<3) o=mk(); else o=pool.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b); }
    const myth=tier>=3; const c=new THREE.Color(RAR_HEX[tier]); if(myth) c.setRGB(1,.7,.18); else c.setRGB(.72,.38,1);
    o.U.uC.value.copy(c); o.U.uM.value=myth?1:0; o.U.uSeed.value=Math.random()*6.28; o.U.uT.value=0;
    const R=(myth?5.2:3.8)*(big?1.7:1); o.m.scale.set(R,R,1); o.m.rotation.z=Math.random()*6.28;
    o.m.position.set(x,hAt(x,z)+.15,z); o.t=0; o.d=(myth?.85:.7)*(big?1.25:1); o.on=true; o.m.visible=true;
    if(myth&&typeof fxSpark==="function"){ try{ fxSpark(x,1.2,z,0xffe08a,big?16:9); }catch(e){} } }
  function tick(dt){ for(const o of pool){ if(!o.on) continue; o.t+=dt; const k=o.t/o.d; if(k>=1){ o.on=false; o.m.visible=false; continue; } o.U.uT.value=k; } }
  XTICK.push(tick);
  const _km=killMob; killMob=function(m){ let x=0,z=0,ok=false,big=false;
    try{ ok=!!m&&!m.arena&&typeof G!=="undefined"&&G.eq&&(G.eq.w|0)>=2&&!(typeof P!=="undefined"&&P.dead); if(ok){ x=m.x; z=m.z; big=!!(m.boss||m.titan||(m.scale||1)>1.6); } }catch(e){ ok=false; }
    const r=_km.apply(this,arguments); if(ok){ try{ go(x,z,G.eq.w|0,big); }catch(e){} } return r; };
  return {go,tick,pool};
})();
</script>
