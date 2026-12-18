<script>
/* ================= v279 점령 제단 새 모습 =================
   민무늬 회색 원통 7개 + 새하얀 띠 → 돌판을 짜 맞춘 계단, 배흘림 기둥(받침·머리), 하늘이 뚫린 돌고리, 둥실 도는 보석.
   세계마다 다른 돌(에덴 크림 대리석·아스가르드 푸른 화강암·인도 붉은 사암·올림푸스 흰 대리석·중심 보랏빛 흑요석)에 이끼·눈·모래가 쌓이고,
   금 간 틈과 문양이 땅 주인 세계 색으로 숨 쉬듯 빛남. 바닥 띠는 룬 문자 고리 — 점령하는 동안 고리가 내 세계 색으로 차오름(모습만, 점령 규칙 그대로).
   원통 7개를 한 덩어리로 합쳐 제단 하나당 그리기 호출 10 → 4. PointLight 없음. */
const ALTARFX=(function(){
  const uT={value:0}, ring=[], cores=[];
  const ST=[{a:[.80,.73,.58],b:[.60,.53,.40],m:[.30,.46,.16],k:.55},{a:[.44,.50,.60],b:[.28,.33,.42],m:[.88,.92,.98],k:.95},{a:[.72,.42,.24],b:[.50,.26,.14],m:[.84,.66,.38],k:.5},{a:[.74,.75,.76],b:[.52,.54,.58],m:[.32,.48,.20],k:.45},{a:[.30,.24,.44],b:[.17,.13,.27],m:[.42,.30,.66],k:.35}];
  /* ---- 한 덩어리 돌 모양 ---- */
  const GEOM=(function(){ const P_=[],N_=[],K_=[]; const m4=new THREE.Matrix4();
    function put(g,x,y,z,k,ry){ g=g.index?g.toNonIndexed():g; m4.makeRotationY(ry||0); m4.setPosition(x,y,z); g.applyMatrix4(m4); const p=g.attributes.position.array, n=g.attributes.normal.array; for(let i=0;i<p.length;i++){ P_.push(p[i]); N_.push(n[i]); } for(let i=0;i<p.length/3;i++) K_.push(k); }
    const L=(a,s)=>new THREE.LatheGeometry(a.map(q=>new THREE.Vector2(q[0],q[1])),s);
    put(L([[4.3,-.4],[4.2,.18],[4.02,.24],[3.95,.62],[3.8,.7],[3.05,.7]],28),0,0,0,0);
    put(L([[3.05,.68],[2.98,1.08],[2.86,1.18],[0.001,1.18]],28),0,0,0,0);
    for(let j=0;j<4;j++){ const a=j*Math.PI/2+Math.PI/4, x=Math.cos(a)*2.2, z=Math.sin(a)*2.2; put(new THREE.BoxGeometry(.98,.26,.98),x,1.3,z,1,-a);
      put(L([[.44,1.42],[.46,1.52],[.36,1.6],[.35,2.4],[.29,3.5],[.36,3.58],[.46,3.74],[.46,3.82]],12),x,0,z,1); put(new THREE.BoxGeometry(1,.2,1),x,3.92,z,1,-a); }
    put(L([[1.62,4.0],[2.82,4.0],[2.9,4.12],[2.86,4.34],[2.98,4.46],[2.9,4.56],[1.7,4.56],[1.6,4.46],[1.62,4.0]],32),0,0,0,2);
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P_,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(N_,3)); g.setAttribute("aPart",new THREE.Float32BufferAttribute(K_,1)); return g; })();
  function stoneMat(S,col,seed){ const m=mat({color:0xffffff,roughness:.9}); const prev=m.onBeforeCompile; const U={uT,uOwn:{value:col},uSa:{value:new THREE.Vector3(...S.a)},uSb:{value:new THREE.Vector3(...S.b)},uSm:{value:new THREE.Vector4(S.m[0],S.m[1],S.m[2],S.k)},uSd:{value:seed}};
    m.onBeforeCompile=function(sh,r){ if(prev) prev.call(this,sh,r); Object.assign(sh.uniforms,U);
      sh.vertexShader="attribute float aPart; varying vec3 vAp; varying vec3 vAn; varying float vAk;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvAp=position; vAn=normal; vAk=aPart;");
      sh.fragmentShader=`varying vec3 vAp; varying vec3 vAn; varying float vAk; uniform float uT,uSd; uniform vec3 uOwn,uSa,uSb; uniform vec4 uSm; float aGlow=0.;
float alH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uSd)*43758.5453); }
float alN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(alH(i),alH(i+vec2(1,0)),f.x),mix(alH(i+vec2(0,1)),alH(i+vec2(1,1)),f.x),f.y); }
`+sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{ float r=length(vAp.xz), an=atan(vAp.z,vAp.x)/6.28318+.5, up=smoothstep(.55,.85,vAn.y); vec2 w=vAp.xz;
  float grain=alN(w*5.+vAp.y*3.)*.6+alN(vec2(an*90.,vAp.y*7.))*.4; float big=alN(w*1.1+3.);
  float row, cnt; vec2 id; float seam=0.;
  if(vAk<.5){ if(up>.5){ row=floor(r/.72); cnt=max(4.,floor(row*5.+3.)); float q=an*cnt+row*.37; id=vec2(floor(q),row); float ex=min(fract(q),1.-fract(q))*6.283*r/cnt, ey=min(fract(r/.72),1.-fract(r/.72))*.72; seam=1.-smoothstep(.015,.06,min(ex,ey)); }
    else { float y=vAp.y<.7?vAp.y/.7:(vAp.y-.7)/.48; float o=vAp.y<.7?0.:.5; float q=an*18.+o; id=vec2(floor(q),o*7.); seam=1.-smoothstep(.01,.05,min(fract(q),1.-fract(q))); } }
  else if(vAk<1.5){ vec2 pc=vec2(sign(vAp.x),sign(vAp.z))*1.5556; vec2 d=vAp.xz-pc; float pa=atan(d.y,d.x); id=pc; if(vAp.y>1.6&&vAp.y<3.5) seam=.55*smoothstep(.35,-.7,cos(pa*8.)); }
  else { float q=an*16.; id=vec2(floor(q),9.); seam=1.-smoothstep(.015,.05,min(fract(q),1.-fract(q))); }
  float tone=alH(id+.5); vec3 c=mix(uSb,uSa,clamp(tone*.55+grain*.35+big*.2,0.,1.)); c*=mix(1.,.5,seam);
  /* 금 간 틈 */ float cr=abs(alN(w*1.3+vAp.y*1.1+7.)-.5); float ck=(1.-smoothstep(.0,.022,cr))*step(.5,alN(w*.6+19.)); c*=1.-.6*ck; aGlow+=ck*.8;
  /* 금빛 테두리 */ float gd=0.; if(vAk>1.5) gd=smoothstep(.1,.06,abs(vAp.y-4.23))*step(up,.5); if(vAk>.5&&vAk<1.5) gd=step(3.5,vAp.y)*step(vAp.y,3.6)+step(1.5,vAp.y)*step(vAp.y,1.6);
  if(vAk<.5) gd=max(gd,up*smoothstep(.05,.03,abs(r-3.62)));
  c=mix(c,vec3(.95,.62,.16)*(.75+.4*grain),clamp(gd,0.,1.));
  /* 빛나는 문양: 윗단 바닥 별 + 돌고리 위 룬 점 */ float gl=0.; if(vAk<.5&&up>.5&&r<2.7){ float st=cos(an*6.28318*8.)*.5+.5; gl=smoothstep(.07,.02,abs(r-1.75-.42*st)); gl=max(gl,smoothstep(.06,.02,abs(r-1.15))); }
  if(vAk>1.5&&up>.5){ vec2 q=vec2(fract(an*16.)-.5,(r-2.28)*.8); gl=smoothstep(.2,.14,abs(q.x)*.9+abs(q.y)*1.3)*(1.-smoothstep(.1,.04,abs(q.x)*.9+abs(q.y)*1.3)*.8); }
  aGlow+=gl; c=mix(c,uOwn*.7,gl*.75);
  /* 쌓인 눈·이끼·모래 */ float ms=smoothstep(.75-uSm.w*.5,.95-uSm.w*.4,alN(w*1.7+11.)*.65+alN(w*5.3)*.35)*up*(1.-gl*.8); if(vAk<.5) ms=max(ms,(1.-smoothstep(-.1,.55+.4*alN(vec2(an*40.,1.)),vAp.y))*uSm.w); c=mix(c,uSm.rgb*(.8+.3*grain),ms*.9);
  c*=vAk<.5?mix(.72,1.,smoothstep(0.,.5,vAp.y)):1.; if(vAk<.5&&up>.5&&r<3.4&&r>3.02) c*=.72;
  diffuseColor.rgb=c; aGlow*=1.-ms*.85; }`).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uOwn*aGlow*(.42+.2*sin(uT*1.6+vAp.y+uSd));"); };
    return m; }
  /* ---- 바닥 룬 고리 ---- */
  const RG=new THREE.RingGeometry(5.1,8.05,72,1);
  function ringMat(){ const U=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uC:{value:new THREE.Color(0xaaaaaa)},uP:{value:0},uPC:{value:new THREE.Color(1,1,1)}}]); U.uT=uT;
    const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
      vertexShader:"varying vec2 vP;\n#include <fog_pars_vertex>\nvoid main(){ vP=position.xy; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
      fragmentShader:`varying vec2 vP; uniform float uT,uP; uniform vec3 uC,uPC;
#include <fog_pars_fragment>
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
void main(){ float r=length(vP), a=atan(vP.y,vP.x);
  float l1=smoothstep(.11,.05,abs(r-7.86)), l2=smoothstep(.06,.02,abs(r-6.72)), l3=smoothstep(.05,.02,abs(r-5.5));
  float q=(a+uT*.05)/6.28318*28.; float id=floor(q); vec2 g=vec2((fract(q)-.5)*6.28318*7.28/28.,r-7.28); float A=floor(h(vec2(id,3.))*4.);
  float ru=seg(g,vec2(0.,-.34),vec2(0.,.34)); if(A<1.) ru=min(ru,min(seg(g,vec2(0.,.34),vec2(.3,.1)),seg(g,vec2(0.,0.),vec2(.3,-.22)))); else if(A<2.) ru=min(seg(g,vec2(-.22,-.34),vec2(.0,.34)),min(seg(g,vec2(.22,-.34),vec2(0.,.34)),seg(g,vec2(-.2,-.05),vec2(.2,-.05)))); else if(A<3.) ru=min(ru,min(seg(g,vec2(-.26,.1),vec2(0.,.34)),seg(g,vec2(.26,.1),vec2(0.,.34)))); else ru=min(seg(g,vec2(-.22,.3),vec2(.22,-.3)),seg(g,vec2(.22,.3),vec2(-.22,-.3)));
  float rn=smoothstep(.085,.04,ru);
  float tk=smoothstep(.5,.4,abs(fract((a-uT*.08)/6.28318*48.)-.5)*2.)*smoothstep(.16,.1,abs(r-5.95));
  float lit=max(max(l1,l2),max(l3*.7,max(rn,tk*.8)));
  float band=smoothstep(6.72,6.8,r)*smoothstep(7.86,7.8,r);
  float pa=fract(.25-a/6.28318), on=step(pa,uP)*step(.002,uP); float head=on*smoothstep(uP-.035,uP,pa);
  vec3 C=pow(uC,vec3(1.9)), PC=pow(uPC,vec3(1.9)); vec3 c=mix(C*1.1,vec3(1.),.06+.06*sin(uT*1.5+a*3.)); c=mix(c,PC*1.3,on); c=mix(c,vec3(1.,.97,.85),head*.8);
  vec3 dark=mix(C,PC,on)*.2; float al=max(lit*.92,band*(.34+.32*on)); vec3 o=mix(dark,c,clamp(lit+on*band*.45,0.,1.));
  gl_FragColor=vec4(o,al);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
}`}); m.color=U.uC.value; return m; }
  const CRY=new THREE.OctahedronGeometry(1,0); CRY.scale(.62,1.15,.62);
  try{ REGIONS.forEach(rg=>{ const g=TERR_RINGS[rg.id]; if(!g) return; const D=g.userData; g.children.slice().forEach(c=>{ if(c!==D.orb&&c!==D.core&&c!==D.ring&&c.isMesh) g.remove(c); });
      const R=rg.realm>=0?rg.realm:4; const own=D.core.material.emissive; const s=new THREE.Mesh(GEOM,stoneMat(ST[R],own,rg.id*1.7)); if(!ECO()){ s.castShadow=HIGH(); s.receiveShadow=HIGH(); } g.add(s); D.stone=s;
      D.ring.geometry.dispose(); D.ring.geometry=RG; D.ring.material=ringMat(); D.ring.position.y=.1; D.ring.castShadow=D.ring.receiveShadow=false;
      D.core.geometry=CRY; D.core.scale.setScalar(1); D.core.material.emissiveIntensity=.4; D.core.position.y=4.3; D.orb.position.y=4.3; D.orb.material.opacity=.16; D.orb.castShadow=false;
      ring.push({id:rg.id,U:D.ring.material.uniforms}); cores.push(D.core); });
    /* 보석도 땅 주인 세계 색으로 */ const _pt=paintTerritory; paintTerritory=function(){ const r=_pt.apply(this,arguments); for(const c of cores){ const m=c.material, e=m.emissive; m.color.setRGB(Math.pow(e.r,2)*.5,Math.pow(e.g,2)*.5,Math.pow(e.b,2)*.5); } return r; }; paintTerritory(); }catch(e){ console.warn("altar",e); }
  function tick(dt){ const t=uT.value=(uT.value+(dt||.016))%6283; for(let i=0;i<cores.length;i++){ const c=cores[i]; c.rotation.y=t*.9+i; c.position.y=4.3+Math.sin(t*1.4+i)*.14; }
    try{ for(const q of ring){ const on=P.capRg===q.id&&P.capProg>0; const want=on?Math.min(1,P.capProg):0; q.U.uP.value=on?want:Math.max(0,q.U.uP.value-(dt||.016)*1.5); if(on) q.U.uPC.value.set(REALMS[G.realm].c1); } }catch(e){} }
  XTICK.push(tick);
  return {tick,GEOM};
})();
</script>
