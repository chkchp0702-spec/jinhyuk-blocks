<script>
/* ================= v48 전쟁 연출 =================
   - 전장에 진영 깃발: 수비대 큰 깃발 2개(제단 양옆) + 공격대 깃발 3개(세 갈래 진지). 천은 셰이더로 펄럭임.
   - 병사 발밑에 진영 색 빛 고리(한 번에 그리는 InstancedMesh).
   - 전투가 시작되는 순간 "⚔ 전투 개시!" 큰 배너 + 뿔나팔·함성 소리 + 화면 흔들림.
   그리기 호출: 깃대 1 + 꼭지 1 + 천 5 + 고리 1 + 깃발 빛 웅덩이 1(v272) + 떠오르는 빛 알갱이 1(v275) + 전투 개시 빛기둥·파동 1(v277, 1.9초만). PointLight 없음. 게임 규칙·점수는 그대로(모습만). */
const WARFX=(function(){
  const root=new THREE.Group(); root.userData.noOutline=true; root.userData.cullR=-1; root.visible=false; scene.add(root);
  const uT={value:0};
  /* 깃대(+금빛 꼭지) 4개를 한 번에 */
  const poleG=new THREE.CylinderGeometry(.09,.12,7,6); poleG.translate(0,3.5,0);
  const poles=new THREE.InstancedMesh(poleG,new THREE.MeshLambertMaterial({color:0x5a3a22}),5); poles.userData.noOutline=true; root.add(poles);
  const tipG=new THREE.OctahedronGeometry(.32,0); tipG.translate(0,7.25,0);
  const tips=new THREE.InstancedMesh(tipG,new THREE.MeshLambertMaterial({color:0xffd24a,emissive:0x7a5a10}),5); tips.userData.noOutline=true; root.add(tips);
  /* 천: 깃대 쪽(x=0)은 묶여 있고 끝으로 갈수록 크게 펄럭 */
  const clothG=new THREE.PlaneGeometry(3.2,2,14,6); clothG.translate(1.6,5.6,0);
  function clothMat(){ return new THREE.ShaderMaterial({uniforms:{t:uT,c:{value:new THREE.Color(0xffffff)},ph:{value:0}},side:THREE.DoubleSide,
    vertexShader:`uniform float t,ph; varying vec2 vUv; varying float vSh; void main(){ vUv=uv; vec3 p=position; float a=uv.x;
      float w=sin(a*5.5-t*7.+ph)*.32*a+sin(a*9.-t*11.+uv.y*2.+ph)*.08*a; p.z+=w; p.y-=a*a*.25; vSh=cos(a*5.5-t*7.+ph)*a;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader:`uniform vec3 c; varying vec2 vUv; varying float vSh; void main(){ vec3 col=c;
      float edge=step(vUv.y,.12)+step(.88,vUv.y)+step(vUv.x,.08); col=mix(col,vec3(1.,.84,.35),clamp(edge,0.,1.)*.85);
      vec2 q=abs(vUv-vec2(.5,.5))*vec2(1.6,1.); float dia=step(q.x+q.y,.26)-step(q.x+q.y,.17); col=mix(col,vec3(1.,.95,.75),dia*.9);
      float tail=step(.86,vUv.x)*step(abs(vUv.y-.5),(vUv.x-.86)*3.2); if(tail>.5) discard;
      col*=.72+.38*(.5+.5*vSh); gl_FragColor=vec4(col,1.); }`}); }
  const mA=clothMat(), mD=clothMat(); mA.uniforms.ph.value=0; mD.uniforms.ph.value=1.7;
  const cloths=[0,1,2,3,4].map(i=>{ const m=new THREE.Mesh(clothG,i<2?mD:mA); m.userData.noOutline=true; root.add(m); return m; });
  /* 병사 발밑 진영 빛 고리 */
  const RN=56; const ringG=new THREE.RingGeometry(.2,1.55,28); ringG.rotateX(-Math.PI/2);
  const ringM=new THREE.ShaderMaterial({uniforms:{t:uT},transparent:true,depthWrite:false,fog:false,
    vertexShader:`varying vec2 vP; varying vec3 vC; void main(){ vP=position.xz; vC=vec3(1.);
      #ifdef USE_INSTANCING_COLOR
      vC=instanceColor;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform float t; varying vec2 vP; varying vec3 vC; void main(){ float r=length(vP); float k=clamp(1.-abs(r-1.28)/.26,0.,1.); k=k*(2.-k); float fill=smoothstep(1.3,.4,r)*.3; float a=atan(vP.y,vP.x);
      float sp=.65+.35*sin(a*3.+t*3.); gl_FragColor=vec4(mix(vC,vec3(1.),k*.2)*1.1,clamp(k*sp*1.1+fill,0.,.92)); }`});
  const rings=new THREE.InstancedMesh(ringG,ringM,RN); rings.userData.noOutline=true; rings.frustumCulled=false; root.add(rings);
  for(let i=0;i<RN;i++) rings.setColorAt(i,new THREE.Color()); rings.count=0; /* 색 버퍼는 count 0 전에 만들어야 크기가 맞음 */
  const dm=new THREE.Object3D(), _c=new THREE.Color();
  /* v272 깃발 아래 진영 색 빛 웅덩이: 5개를 한 덩어리 그물(그리기 1). 땅 높낮이를 따라 붙음. 부드러운 빛 + 천천히 도는 룬 고리 + 숨쉬듯 밝아짐 */
  const PS=40, PR=7, PV=1+PS*PR; /* 한 웅덩이 꼭짓점: 가운데 1 + 고리 7겹 × 40 */
  const pPos=new Float32Array(5*PV*3), pLoc=new Float32Array(5*PV*3), pCol=new Float32Array(5*PV*3), pIdx=[];
  for(let f=0;f<5;f++){ const b=f*PV; for(let r=0;r<PR;r++) for(let k=0;k<PS;k++){ const a=b+1+r*PS+k, a2=b+1+r*PS+(k+1)%PS;
      if(r===0) pIdx.push(b,a2,a); else { const c=a-PS, c2=a2-PS; pIdx.push(c,c2,a,c2,a2,a); } }
    for(let v=0;v<PV;v++){ let lx=0,lz=0; if(v){ const r=((v-1)/PS|0)+1, k=(v-1)%PS, rr=r/PR, an=k/PS*6.2832; lx=Math.cos(an)*rr; lz=Math.sin(an)*rr; } pLoc.set([lx,lz,f],(b+v)*3); } }
  const poolG=new THREE.BufferGeometry(); poolG.setAttribute("position",new THREE.BufferAttribute(pPos,3)); poolG.setAttribute("loc",new THREE.BufferAttribute(pLoc,3)); poolG.setAttribute("color",new THREE.BufferAttribute(pCol,3)); poolG.setIndex(pIdx);
  const poolM=new THREE.ShaderMaterial({uniforms:{t:uT},transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    vertexShader:`attribute vec3 loc; varying vec2 vP; varying vec3 vC; varying float vI; void main(){ vP=loc.xy; vI=loc.z; vC=color; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    vertexColors:true,
    fragmentShader:`uniform float t; varying vec2 vP; varying vec3 vC; varying float vI; void main(){ float r=length(vP); float a=atan(vP.y,vP.x);
      float br=.82+.18*sin(t*2.2+vI*1.3);
      vec3 sat=clamp(mix(vec3(dot(vC,vec3(.3,.59,.11))),vC,1.7),0.,1.);
      float fill=(.25+.5*pow(clamp(1.-r,0.,1.),1.2))*smoothstep(1.,.9,r);
      float rim=clamp(1.-abs(r-.86)/.05,0.,1.); float rim2=clamp(1.-abs(r-.62)/.035,0.,1.); float dark=clamp(1.-abs(r-.93)/.025,0.,1.)+clamp(1.-abs(r-.79)/.02,0.,1.)*.6;
      float runes=step(.5,fract((a+t*.35)*12./6.2832))*rim2;
      float spoke=pow(.5+.5*cos(a*8.-t*.6),14.)*smoothstep(.85,.2,r)*.45;
      vec3 col=sat*(.9+.3*br); col=mix(col,vec3(1.,.97,.85),clamp(rim*.45+runes*.5+spoke*.6,0.,1.)); col=mix(col,sat*.25,dark*.9);
      float k=fill*br+rim*.9+runes*.8+spoke+dark*.75;
      gl_FragColor=vec4(col,clamp(k,0.,.9)); }`});
  const pools=new THREE.Mesh(poolG,poolM); pools.userData.noOutline=true; pools.frustumCulled=false; root.add(pools);
  function poolAt(f,x,z,R,hexc){ _c.set(hexc); const b=f*PV; for(let v=0;v<PV;v++){ const lx=pLoc[(b+v)*3]*R, lz=pLoc[(b+v)*3+1]*R; pPos[(b+v)*3]=x+lx; pPos[(b+v)*3+1]=hAt(x+lx,z+lz)+.14; pPos[(b+v)*3+2]=z+lz; pCol[(b+v)*3]=_c.r; pCol[(b+v)*3+1]=_c.g; pCol[(b+v)*3+2]=_c.b; } }
  /* v275 웅덩이 가장자리에서 진영 색 빛 알갱이가 천천히 떠올라 흔들리며 사라짐 — 점 묶음 1(그리기 +1), 오르내림은 셰이더(CPU 0). 절약 모드는 절반만 */
  const MN=26, mPos=new Float32Array(5*MN*3), mSd=new Float32Array(5*MN*4), mCl=new Float32Array(5*MN*3);
  for(let f=0;f<5;f++) for(let k=0;k<MN;k++){ const i=f*MN+k; mSd.set([Math.random(),.35+Math.random()*.55,Math.random()*6.2832,k<MN/2?0:1],i*4); }
  const moteG=new THREE.BufferGeometry(); moteG.setAttribute("position",new THREE.BufferAttribute(mPos,3)); moteG.setAttribute("msd",new THREE.BufferAttribute(mSd,4)); moteG.setAttribute("mcl",new THREE.BufferAttribute(mCl,3));
  const mU={t:uT,uH:{value:800},uE:{value:0},uB:{value:-1}}; /* v277 uB: 전투 개시 뒤 지난 시간(초), -1 이면 없음 */
  const motes=new THREE.Points(moteG,new THREE.ShaderMaterial({uniforms:mU,transparent:true,depthWrite:false,fog:false,
    vertexShader:`uniform float t,uH,uE,uB; attribute vec4 msd; attribute vec3 mcl; varying vec3 vC; varying float vA; void main(){
      float u=fract(t*.16*msd.y+msd.x); vec3 p=position; p.y+=u*u*.6*7.+u*1.2; p.x+=sin(t*1.3+msd.z)*.35*u; p.z+=cos(t*1.1+msd.z*1.7)*.35*u;
      vA=smoothstep(0.,.12,u)*(1.-smoothstep(.6,1.,u))*(1.-msd.w*uE); vC=mcl;
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float sz=1.35*(1.-u*.4);
      if(uB>=0.){ /* v277 분수처럼 솟구쳤다 포물선으로 흩어짐: 깃발마다 3번 나눠 쏨 */
        float b=uB-fract(msd.x*7.3)*.5; float L=1.15+msd.y*.5; float k=clamp(b/L,0.,1.); vec2 od=vec2(cos(msd.z),sin(msd.z));
        vec3 q=position; q.xz+=od*(1.+msd.x*4.5)*b; q.y+=(9.+msd.y*9.)*b-5.2*b*b;
        float on=step(0.,b)*step(b,L); p=q; vA=on*(1.-smoothstep(.65,1.,k)); sz=1.9*(1.-k*.45);
        mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; }
      gl_PointSize=vA<.01?0.:clamp(sz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),5.,72.); }`,
    fragmentShader:`varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q); if(d>.5) discard;
      vec3 sat=clamp(mix(vec3(dot(vC,vec3(.3,.59,.11))),vC,1.6),0.,1.);
      float core=1.-smoothstep(.0,.16,d); float ball=1.-smoothstep(.22,.3,d); float halo=(1.-smoothstep(.26,.5,d))*.5; float edge=smoothstep(.25,.29,d)*(1.-smoothstep(.29,.35,d));
      vec3 c=mix(sat,vec3(1.,.98,.9),core*.85); c=mix(c,sat*.3,edge*.8); gl_FragColor=vec4(c,vA*clamp(ball+edge+halo,0.,1.)); }`}));
  motes.userData.noOutline=true; motes.userData.noLod=true; motes.frustumCulled=false; root.add(motes);
  function motesAt(f,x,z,R,hexc){ _c.set(hexc); for(let k=0;k<MN;k++){ const i=f*MN+k, a=mSd[i*4+2]+k*.21, rr=R*(.72+.22*((k*37%11)/10)); const px=x+Math.cos(a)*rr, pz=z+Math.sin(a)*rr;
      mPos.set([px,hAt(px,pz)+.2,pz],i*3); mCl.set([_c.r,_c.g,_c.b],i*3); } }
  /* v277 전투 개시 순간: 깃발 5곳에서 진영 색 빛기둥이 하늘로 확 솟고, 땅에 진영 색 파동 고리가 퍼짐 — 한 덩어리(그리기 +1, 1.9초 동안만) */
  const BD=1.9, CS=48, cP=[], cA=[], cI=[]; /* cA: 깃발 번호, 종류(0 기둥·1 파동), u, v */
  for(let f=0;f<5;f++) for(let kind=0;kind<2;kind++){ const b=cP.length/3, H=kind?1:4; for(let j=0;j<=H;j++) for(let k=0;k<=CS;k++){ const a=k/CS*6.2832; cP.push(Math.cos(a),j/H,Math.sin(a)); cA.push(f,kind,k/CS,j/H); }
    for(let j=0;j<H;j++) for(let k=0;k<CS;k++){ const i=b+j*(CS+1)+k; cI.push(i,i+1,i+CS+1,i+1,i+CS+2,i+CS+1); } }
  const colG=new THREE.BufferGeometry(); colG.setAttribute("position",new THREE.Float32BufferAttribute(cP,3)); colG.setAttribute("bi",new THREE.Float32BufferAttribute(cA,4)); colG.setIndex(cI);
  const colU={uB:mU.uB,fp:{value:[0,1,2,3,4].map(()=>new THREE.Vector4())},fc:{value:[0,1,2,3,4].map(()=>new THREE.Color())}};
  const beams=new THREE.Mesh(colG,new THREE.ShaderMaterial({uniforms:colU,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
    vertexShader:`uniform float uB; uniform vec4 fp[5]; uniform vec3 fc[5]; attribute vec4 bi; varying vec4 vB; varying vec3 vC; varying float vF; void main(){ int f=int(bi.x+.5); vec4 c=fp[0]; vec3 cc=fc[0]; if(f==1){c=fp[1];cc=fc[1];} if(f==2){c=fp[2];cc=fc[2];} if(f==3){c=fp[3];cc=fc[3];} if(f==4){c=fp[4];cc=fc[4];}
      float k=clamp(uB/1.9,0.,1.); vec3 p=c.xyz; vB=bi; vC=cc;
      if(bi.y<.5){ float r=c.w*.3*(1.-k*.75)*(.55+.45*smoothstep(0.,.12,k)); p.xz+=position.xz*r; p.y+=position.y*24.*smoothstep(0.,.16,k)-.2; }
      else { float e=1.-pow(1.-clamp(k*1.5,0.,1.),2.5); float r=c.w*(.4+e*1.9); p.xz+=position.xz*(r-(1.-position.y)*(2.2*(1.-k)+.3)); p.y+=.55; }
      vec4 mv=modelViewMatrix*vec4(p,1.); vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z)); vF=abs(n.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform float uB; varying vec4 vB; varying vec3 vC; varying float vF; void main(){ float k=clamp(uB/1.9,0.,1.);
      vec3 sat=clamp(mix(vec3(dot(vC,vec3(.3,.59,.11))),vC,1.6),0.,1.); float a; vec3 c;
      if(vB.y<.5){ float st=.65+.35*sin(vB.z*6.2832*6.+vB.w*5.-uB*16.); float core=smoothstep(.45,1.,vF); a=(.5+.45*core)*st*pow(1.-vB.w,.9)*(1.-smoothstep(.45,1.,k)); c=mix(sat*.8,vec3(1.,.98,.9),core*core*.6*(1.-vB.w)); }
      else { float e=vB.w; a=pow(e,1.6)*(1.-smoothstep(.35,.68,k))*.9; c=mix(sat*.85,vec3(1.,.97,.85),smoothstep(.78,.96,e)*.7); }
      if(a<.01) discard; gl_FragColor=vec4(c,a); }`}));
  beams.userData.noOutline=true; beams.userData.noLod=true; beams.frustumCulled=false; beams.visible=false; beams.renderOrder=4; root.add(beams);
  /* v304: 전투 개시 때 하늘(화면 위쪽)에 공격 진영 색 띠는 왼쪽에서, 수비 진영 색 띠는 오른쪽에서 물결치며 흘러와 엇갈렸다 사라짐 — 화면 좌표 판 2장(3D 그림 안, 겹 div 아님) */
  const SBD=3.4, sbU={sT:{value:-1}};
  const sbG=new THREE.PlaneGeometry(2,1,48,1);
  function sbMat(dir,y0,ph){ return new THREE.ShaderMaterial({uniforms:{sT:sbU.sT,c:{value:new THREE.Color(0xffffff)}},transparent:true,depthTest:false,depthWrite:false,fog:false,
    vertexShader:`uniform float sT; varying vec2 vU; varying float vX; void main(){ float X=position.x*1.15; float t=max(sT,0.); float yc=${y0}+.09*sin(X*3.1+t*2.6+${ph})+.04*sin(X*7.3-t*4.+${ph}*2.); float th=.17*(.8+.2*sin(X*5.+t*3.)); vU=vec2(position.x*.5+.5,position.y+.5); vX=X*${dir}.; gl_Position=vec4(X,yc+position.y*th,0.,1.); }`,
    fragmentShader:`uniform float sT; uniform vec3 c; varying vec2 vU; varying float vX; void main(){ float t=sT; float fr=-1.25+t*2.1; float rev=smoothstep(fr+.02,fr-.25,vX); float tail=smoothstep(fr-2.9,fr-1.5,vX); float fade=smoothstep(0.,.2,t)*(1.-smoothstep(SBD-1.1,SBD,t)); float v=abs(vU.y-.5)*2.; float body=1.-smoothstep(.62,1.,v); float core=1.-smoothstep(0.,.22,v); float edge=smoothstep(.45,.75,v)*body; float st=.8+.2*sin(vX*26.-t*14.); float a=body*rev*tail*fade*(.82+.18*st); if(a<.01) discard; vec3 col=mix(c*1.05,c*.45,edge); col=mix(col,vec3(1.,.98,.9),core*.6*st+smoothstep(fr-.12,fr,vX)*.55); gl_FragColor=vec4(col,a); }`.replace(/SBD/g,SBD.toFixed(1))}); }
  const sbA=new THREE.Mesh(sbG,sbMat(1,".5","0.")), sbD=new THREE.Mesh(sbG,sbMat(-1,".3","2.1"));
  [sbA,sbD].forEach(m=>{ m.frustumCulled=false; m.renderOrder=999; m.visible=false; m.userData.noOutline=true; m.userData.noLod=true; scene.add(m); });
  function skyBand(ac,dc){ sbA.material.uniforms.c.value.set(ac||"#ff6a3d"); sbD.material.uniforms.c.value.set(dc||"#4aa8ff"); sbU.sT.value=0; sbA.visible=sbD.visible=true; }
  function sbTick(dt){ if(sbU.sT.value<0) return; sbU.sT.value+=dt; if(sbU.sT.value>SBD){ sbU.sT.value=-1; sbA.visible=sbD.visible=false; } }
  function burst(){ mU.uB.value=0; beams.visible=true; }
  /* 배너 */
  const st=document.createElement("style"); st.textContent=`
#warban{position:fixed;left:0;right:0;top:30%;z-index:9;pointer-events:none;text-align:center;opacity:0;font-family:var(--font)}
#warban .bg{position:absolute;left:0;right:0;top:-10px;bottom:-12px;background:linear-gradient(90deg,transparent,rgba(30,4,10,.82) 18%,rgba(30,4,10,.82) 82%,transparent);border-top:2px solid rgba(255,200,90,.85);border-bottom:2px solid rgba(255,200,90,.85);box-shadow:0 0 24px rgba(255,80,40,.45)}
#warban .t{position:relative;font-size:clamp(34px,8vw,56px);color:#fff3c8;letter-spacing:4px;text-shadow:-2px -2px 0 #3a0a10,2px -2px 0 #3a0a10,-2px 2px 0 #3a0a10,2px 2px 0 #3a0a10,0 0 18px #ff6a2a}
#warban .s{position:relative;font-size:clamp(14px,3vw,19px);margin-top:2px;text-shadow:0 2px 0 #1b1030}
#warban .s b{font-weight:400} #warban .sw{position:absolute;left:0;right:0;top:-10px;bottom:-12px;overflow:hidden}
#warban .sw i{position:absolute;top:0;bottom:0;width:30%;left:-35%;background:linear-gradient(100deg,transparent,rgba(255,240,200,.55),transparent);transform:skewX(-20deg)}
#warban.on{animation:wbIn 2.6s ease-out forwards} #warban.on .t{animation:wbT 2.6s cubic-bezier(.2,1.4,.4,1) forwards} #warban.on .sw i{animation:wbSw .9s .25s ease-out}
@keyframes wbIn{0%{opacity:0}8%{opacity:1}80%{opacity:1}100%{opacity:0}}
@keyframes wbT{0%{transform:scale(2.4);opacity:0}12%{transform:scale(.94);opacity:1}20%{transform:scale(1)}100%{transform:scale(1.04)}}
@keyframes wbSw{to{left:110%}}
@media (orientation:landscape) and (max-height:540px){ #warban{top:calc(var(--sayY,84px) + 8px);left:26%;right:26%} #warban .t{font-size:25px;letter-spacing:2px;line-height:1.15} #warban .s{font-size:12.5px;margin-top:0;line-height:1.3} #warban .bg,#warban .sw{top:-5px;bottom:-7px} }`;
  document.head.appendChild(st);
  const ban=document.createElement("div"); ban.id="warban"; ban.innerHTML=`<div class="bg"></div><div class="sw"><i></i></div><div class="t"></div><div class="s"></div>`; document.body.appendChild(ban);
  function banner(t,s){ if(typeof SAYQ!=="undefined"&&SAYQ.war(t,s)) return; bannerNow(t,s); }
  function bannerNow(t,s){ ban.querySelector(".t").textContent=t; ban.querySelector(".s").innerHTML=s; ban.classList.remove("on"); void ban.offsetWidth; ban.classList.add("on"); }
  function horn(){ if(!soundOn||!actx) return; try{ audioWake(); const t=actx.currentTime;
      [[147,0,1.1],[196,.45,1.3]].forEach(([f,d,l])=>{ const o=actx.createOscillator(), o2=actx.createOscillator(), g=actx.createGain(), lp=actx.createBiquadFilter(); o.type="sawtooth"; o2.type="sawtooth"; o.frequency.setValueAtTime(f*.94,t+d); o.frequency.linearRampToValueAtTime(f,t+d+.12); o2.frequency.value=f*1.005; lp.type="lowpass"; lp.frequency.value=900;
        g.gain.setValueAtTime(0,t+d); g.gain.linearRampToValueAtTime(.09,t+d+.1); g.gain.setValueAtTime(.09,t+d+l-.25); g.gain.linearRampToValueAtTime(0,t+d+l); o.connect(lp); o2.connect(lp); lp.connect(g).connect(actx.destination); o.start(t+d); o2.start(t+d); o.stop(t+d+l+.05); o2.stop(t+d+l+.05); });
      /* 함성: 걸러진 잡음이 점점 커졌다 줄어듦 */
      const L=1.6, b=actx.createBuffer(1,actx.sampleRate*L|0,actx.sampleRate), dd=b.getChannelData(0); for(let i=0;i<dd.length;i++) dd[i]=Math.random()*2-1;
      const src=actx.createBufferSource(); src.buffer=b; const bp=actx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=520; bp.Q.value=.8; const g=actx.createGain();
      g.gain.setValueAtTime(0,t+.9); g.gain.linearRampToValueAtTime(.07,t+1.5); g.gain.linearRampToValueAtTime(0,t+.9+L); src.connect(bp).connect(g).connect(actx.destination); src.start(t+.9); }catch(e){} }
  const F={ev:null,fought:false};
  const hex=(s)=>_c.set(s||"#cfcfcf").getHex();
  function place(i,x,z,face){ const y=hAt(x,z); dm.position.set(x,y,z); dm.rotation.set(0,face,0); dm.scale.setScalar(i<2?1.35:1.2); dm.updateMatrix(); poles.setMatrixAt(i,dm.matrix); tips.setMatrixAt(i,dm.matrix); cloths[i].position.set(x,y,z); cloths[i].rotation.y=face; cloths[i].scale.setScalar(i<2?1.35:1.2); }
  function setup(ev){ const s=warSides(ev); mA.uniforms.c.value.set(s.ac); mD.uniforms.c.value.set(s.dc); const A=warAxis();
    /* 깃발은 바람 방향(공격대 → 제단) 반대로 날리게 */
    [-1,1].forEach((sd,k)=>place(k,A.g.x-A.ux*2+A.uz*sd*6.5,A.g.z-A.uz*2-A.ux*sd*6.5,Math.atan2(A.ux,A.uz)+Math.PI/2));
    for(let l=0;l<3;l++){ const d=laneDir(l); place(l+2,A.g.x+d.x*36,A.g.z+d.z*36,Math.atan2(-d.x,-d.z)+Math.PI/2); }
    for(let i=0;i<5;i++) poolAt(i,cloths[i].position.x,cloths[i].position.z,i<2?6.5:5.5,i<2?s.dc:s.ac); for(let i=0;i<5;i++) motesAt(i,cloths[i].position.x,cloths[i].position.z,i<2?6.5:5.5,i<2?s.dc:s.ac); for(let i=0;i<5;i++){ colU.fp.value[i].set(cloths[i].position.x,cloths[i].position.y,cloths[i].position.z,i<2?6.5:5.5); colU.fc.value[i].set(i<2?s.dc:s.ac); } poolG.attributes.position.needsUpdate=true; poolG.attributes.color.needsUpdate=true; moteG.attributes.position.needsUpdate=true; moteG.attributes.mcl.needsUpdate=true;
    poles.instanceMatrix.needsUpdate=true; tips.instanceMatrix.needsUpdate=true; }
  function tick(dt){ sbTick(dt); const ev=WAR.cur; const on=!!(ev&&!ev.none&&!ev.resolved&&warActive());
    if(!on){ if(root.visible) root.visible=false; F.ev=ev; return; }
    const g=TERR_RINGS[ev.rg].position; const near=WAR.joined||Math.hypot(g.x-P.x,g.z-P.z)<90;
    if(F.ev!==ev){ F.ev=ev; F.fought=Date.now()>=ev.start+4000; setup(ev); }
    root.visible=near; if(!near) return; uT.value+=dt; mU.uH.value=renderer.domElement.height; mU.uE.value=ECO()?1:0;
    if(mU.uB.value>=0){ mU.uB.value+=dt; if(mU.uB.value>BD){ mU.uB.value=-1; beams.visible=false; } }
    if(!F.fought&&Date.now()>=ev.start){ F.fought=true; const s=warSides(ev);
      banner("⚔ 전투 개시!",`<b style="color:${s.ac}">${s.an}</b> <span style="color:#fff">⚔</span> <b style="color:${s.dc}">${s.dn}</b>`); horn(); burst(); skyBand(s.ac,s.dc); P.shake=Math.max(P.shake||0,.7); buzz([120,60,120]);
      fxFlash(g.x,2,g.z,0xffb050,6,.5); }
    /* 고리: 가까운 병사만 */
    let n=0; const ca=hex(warSides(ev).ac), cd=hex(warSides(ev).dc);
    for(const u of WAR.units){ if(n>=RN) break; if(u.dead) continue; const d=Math.abs(u.x-P.x)+Math.abs(u.z-P.z); if(d>70) continue;
      const sc=(u.captain?1.7:1)*(1+.08*Math.sin(uT.value*4+n)); const da=Math.hypot(u.x-g.x,u.z-g.z); dm.position.set(u.x,hAt(u.x,u.z)+(da<4.3?.78:.2),u.z); /* 제단 받침돌 위에 선 병사 */ dm.rotation.set(0,uT.value*(u.side==="att"?.8:-.8),0); dm.scale.set(sc,1,sc); dm.updateMatrix(); rings.setMatrixAt(n,dm.matrix);
      _c.setHex(u.side==="att"?ca:cd); if(u.hit>0) _c.lerp(new THREE.Color(1,1,1),.6); rings.setColorAt(n,_c); n++; }
    rings.count=n; if(n){ rings.instanceMatrix.needsUpdate=true; if(rings.instanceColor) rings.instanceColor.needsUpdate=true; } }
  return {tick,banner,bannerNow,ban,root,burst,uB:mU.uB,skyBand};
})();
</script>
