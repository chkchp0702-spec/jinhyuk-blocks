<script>
/* ================= v245: 🎣 낚시할 때 물 위에 진짜 찌·낚싯대 + 물고기 그림자가 찌 둘레로 모여듦 (모습만) =================
   - 「🎣 낚시」를 누르면 내 손에 낚싯대가 생기고, 낚싯줄이 늘어져 물 위 빨간·흰 찌까지 이어짐. 찌는 물결 따라 살랑 흔들리고 가끔 톡 건드림(작은 물결).
   - 쏙! 걸리면 찌가 물속으로 쑥 들어가 떨리며 물보라·큰 물결 고리. 낚시가 끝나면 줄을 감아 찌가 사라짐.
   - 낮 호수의 물고기 그림자(v244 FISHSH)가 찌 둘레를 빙글빙글 돌며 모여들고, 걸릴 땐 한 마리가 찌로 돌진.
   - 낚시 창은 화면 옆(찌 반대쪽)으로 비켜 찌·물이 보이게. 그리기: 낚시하는 동안만 +4(찌·물결·줄·낚싯대). PointLight 없음. 낚시 규칙 그대로. */
const FISHBOB=(()=>{ const grp=new THREE.Group(); grp.visible=false; scene.add(grp);
  const U={t:{value:0},rp:{value:9},rb:{value:0},nt:{value:0}};
  const bob=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),new THREE.ShaderMaterial({uniforms:U,vertexShader:"varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:"uniform float t,nt; varying vec3 vP; varying vec3 vN; void main(){ float y=vP.y/.15; vec3 c=y>.12?vec3(.95,.12,.1):vec3(.97,.96,.92); c=mix(c,vec3(.1,.08,.1),smoothstep(.04,0.,abs(y-.12))); if(y>.82) c=vec3(1.,.85,.2);"+
      " float l=.55+.5*max(0.,dot(vN,normalize(vec3(.3,.9,.4)))); float rim=pow(1.-abs(vN.z),2.)*.35; vec3 o=c*l+rim;"+
      " float g=smoothstep(.45,.75,y)*nt; float pu=.85+.15*sin(t*2.6); o=mix(o*(1.-nt*.45),vec3(.72,1.,.38)*1.5*pu+vec3(.25)*pow(1.-abs(vN.z),2.),g);"+   // v249: 밤엔 꼭대기 야광
      " gl_FragColor=vec4(o,1.); }"}));
  bob.scale.set(1.45,1.9,1.45); grp.add(bob);
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:"varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:["uniform float t,rp,rb,nt; varying vec2 vU; void main(){ float d=length(vU-.5)*8.;",
      " float a=smoothstep(.07,0.,abs(d-.22-.03*sin(t*3.)))*.55;",                                                    // 찌 둘레 물 테
      " float w=fract(t*.45); a+=smoothstep(.06,0.,abs(d-.25-w*1.1))*(1.-w)*.35;",                                   // 잔잔히 퍼지는 물결
      " float r1=rp*(1.1+rb*2.); a+=smoothstep(.09+rb*.1,0.,abs(d-.2-r1))*max(0.,1.-rp*.9)*(.8+rb*.7);",           // 톡/쏙 물결
      " float r2=rp*.65*(1.1+rb*2.); a+=smoothstep(.07+rb*.05,0.,abs(d-.15-r2))*max(0.,1.-rp*.9)*.6;",
      " float r3=rp*1.45*(1.1+rb*2.); a+=smoothstep(.06,0.,abs(d-.3-r3))*max(0.,1.-rp*.95)*.45*min(rb,1.);",               // v289: 입질 땐 바깥 셋째 물결
      " vec3 c=mix(vec3(.92,.98,1.),vec3(.75,1.,.45),nt*.85); a*=1.+nt*.4;",                                         // v249: 밤 물결은 야광 빛
      " float gl=exp(-d*d*2.4)*nt*(.55+.08*sin(t*2.6)); float gw=smoothstep(.12,0.,abs(d-.55-.05*sin(t*1.7)))*nt*.18;",   // 찌 둘레 물에 번진 빛·빛 고리
      " a=a+gl+gw; c=mix(c,vec3(.6,1.,.35),clamp((gl+gw)/max(a,.001),0.,1.));",
      " if(a<.01) discard; gl_FragColor=vec4(c,min(a,.95)); }"].join("\n")}));
  ring.rotation.x=-Math.PI/2; ring.renderOrder=3; grp.add(ring);
  const NL=14, lp=new Float32Array(NL*3), lg=new THREE.BufferGeometry(); lg.setAttribute("position",new THREE.BufferAttribute(lp,3));
  const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf4f8ff,transparent:true,opacity:.9})); line.frustumCulled=false; scene.add(line); line.visible=false;
  const rodG=new THREE.CylinderGeometry(.012,.03,1.7,6); rodG.translate(0,.85,0);
  const rod=new THREE.Mesh(rodG,new THREE.MeshLambertMaterial({color:0x7a4a22})); rod.visible=false; scene.add(rod);
  [grp,line,rod,bob,ring].forEach(o=>{ o.userData.noLod=true; o.userData.noOutline=true; });
  let spot=null, on=0, ph="", nib=1.2, lure=null, out=0;
  const hand=new THREE.Vector3(), tip=new THREE.Vector3(), up=new THREE.Vector3(0,1,0), dv=new THREE.Vector3(), qq=new THREE.Quaternion();
  function begin(){ const s=nearWater(); if(!s) return; const dx=P.x-s.x, dz=P.z-s.z, D=Math.hypot(dx,dz)||1, k=Math.max(0,Math.min(s.r*.55,D-3.2))/D;
    let y=(s.y!==undefined?s.y:hAt(s.x,s.z)); const bx0=s.x+dx*k, bz0=s.z+dz*k;
    try{ (typeof SHORE!=="undefined"?SHORE.lakes():[]).forEach(L=>{ if(Math.hypot(L[0]-bx0,L[2]-bz0)<L[3]+.5) y=L[1]; }); }catch(e){} y+=.03; spot={x:s.x+dx*k,z:s.z+dz*k,y}; on=1; ph=""; out=0; U.rp.value=0; U.rb.value=0; lure={x:spot.x,z:spot.z,bite:0};
    grp.position.set(spot.x,y,spot.z); [grp,line,rod].forEach(o=>o.visible=true); dock(); }
  function dock(){ try{ const L=layers.querySelector(".layer:not(.out)"); if(!L||!spot) return; dv.set(spot.x,spot.y,spot.z).project(camera); L.classList.add("fishdock",dv.x>0?"fdL":"fdR"); }catch(e){} }
  function tick(dt){ U.t.value+=dt; { const dd=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1, nn=Math.max(0,Math.min(1,(.66-dd)/.28)); U.nt.value+=(nn-U.nt.value)*Math.min(1,dt*2); } const g=(typeof FS!=="undefined")?FS.game:null;
    if(on&&!g){ out+=dt; lure=null; if(out>.45){ on=0; spot=null; [grp,line,rod].forEach(o=>o.visible=false); } }
    if(!spot) return; U.rp.value+=dt;
    const p=g?g.phase:"done"; if(g&&p!==ph){ if(p==="bite"){ U.rp.value=0; U.rb.value=1; fxSpark(spot.x,spot.y-hAt(spot.x,spot.z)+.1,spot.z,0xdff4ff,16); } ph=p; }
    let by=Math.sin(U.t.value*2.2)*.03, bx=0, bz=0;
    if(g&&p==="wait"){ nib-=dt; if(nib<0){ nib=.9+Math.random()*1.8; U.rp.value=0; U.rb.value=0; } by-=Math.max(0,.4-U.rp.value)*.25; }
    if(g&&p==="bite"){ by=-.2+Math.sin(U.t.value*31)*.04; bx=Math.sin(U.t.value*23)*.05; bz=Math.cos(U.t.value*19)*.05; U.rp.value+=dt*.9; /* v289: 입질 땐 물결이 두 배 빨리 */ if(U.rp.value>1.1){ U.rp.value=0; try{ fxSpark(spot.x,spot.y-hAt(spot.x,spot.z)+.08,spot.z,0xe8f8ff,ECO()?4:7); }catch(e){} } }
    if(out>0){ by+=out*2.2; }                                                     // 줄 감기 — 찌가 휙 들려 사라짐
    if(lure) lure.bite=(g&&p==="bite")?1:0;
    bob.position.set(bx,by,bz); bob.rotation.z=bx*3; ring.visible=out===0;
    /* 낚싯대: 손 → 앞·위로 */
    const hb=player&&(player.getObjectByName("handslotr")||player.getObjectByName("handslot.r"));
    if(hb) hb.getWorldPosition(hand); else hand.set(P.x,P.y+1.1+hAt(P.x,P.z),P.z);
    const fx=Math.sin(P.rot), fz=Math.cos(P.rot); dv.set(fx*.72,.7+(p==="bite"?-.25+Math.sin(U.t.value*27)*.06:0),fz*.72).normalize();
    rod.position.copy(hand); qq.setFromUnitVectors(up,dv); rod.quaternion.copy(qq); tip.copy(hand).addScaledVector(dv,1.7);
    /* 낚싯줄: 끝 → 찌 (처짐) */
    const ex=spot.x+bx, ey=spot.y+by+.2, ez=spot.z+bz, sag=p==="bite"?.05:.8;
    for(let i=0;i<NL;i++){ const u=i/(NL-1); lp[i*3]=tip.x+(ex-tip.x)*u; lp[i*3+1]=tip.y+(ey-tip.y)*u-Math.sin(u*Math.PI)*sag*(1-u*.3); lp[i*3+2]=tip.z+(ez-tip.z)*u; }
    lg.attributes.position.needsUpdate=true; }
  /* v247: 잡은 물고기가 찌 자리에서 물 밖으로 휙 튀어 올라 내 쪽으로 날아옴(별 등급 색) + 물보라. 날아가는 1초 동안만 그리기 +2. */
  const fsh=new THREE.Group(); fsh.visible=false; scene.add(fsh);
  const bG=new THREE.SphereGeometry(.5,14,10); bG.scale(.42,.62,1.1); { const pa=bG.attributes.position, col=new Float32Array(pa.count*3);
    for(let i=0;i<pa.count;i++){ const x=pa.getX(i), y=pa.getY(i), z=pa.getZ(i); let k=y<-.05?1.:.62+.25*(y<.12?1:0); if(z>.33&&y>.02&&y<.2&&Math.abs(x)>.12) k=.08; col.set([k,k,k],i*3); }   // 등 짙게·배 밝게·눈
    bG.setAttribute("color",new THREE.BufferAttribute(col,3)); }
  const fMat=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,emissive:0x000000});
  const fBody=new THREE.Mesh(bG,fMat); fsh.add(fBody);
  const tG=new THREE.ConeGeometry(.3,.42,4); tG.rotateX(-Math.PI/2); tG.scale(.18,1.25,1); tG.translate(0,0,-.68);
  const fTail=new THREE.Mesh(tG,fMat); fsh.add(fTail);
  [fsh,fBody,fTail].forEach(o=>{ o.userData.noLod=true; o.userData.noOutline=true; });
  let fly=null; const fa=new THREE.Vector3(), fb=new THREE.Vector3(), fp=new THREE.Vector3(), fq2=new THREE.Vector3();
  function leap(g){ if(!spot) return; const st=(g&&g.f)?g.f[1]:1, c=new THREE.Color(STARC[st]||"#9fb0c8");
    fMat.color.copy(c); fMat.emissive.copy(c).multiplyScalar(st>=4?.3:.16);
    fa.set(spot.x,spot.y,spot.z); fly={t:0,d:1.2,s:.85+st*.13,st}; fsh.scale.setScalar(fly.s); fsh.visible=true; fsh.position.copy(fa);
    try{ const yy=spot.y-hAt(spot.x,spot.z); fxSpark(spot.x,yy+.15,spot.z,0xe8f8ff,22+st*4); fxSpark(spot.x,yy+.1,spot.z,c.getHex(),6+st*2); }catch(e){}
    U.rp.value=0; U.rb.value=1.4; try{ tone(420,.06,"sine",0,.05); setTimeout(()=>tone(1250,.05,"triangle",0,.04),70); }catch(e){} }
  XTICK.push(dt=>{ if(!fly) return; try{ fly.t+=dt; const u=Math.min(1,fly.t/fly.d);
    fb.set(P.x+Math.sin(P.rot)*.35,P.y+hAt(P.x,P.z)+1.25,P.z+Math.cos(P.rot)*.35);
    const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, H=2.6+fly.st*.25;
    fp.lerpVectors(fa,fb,e); fp.y+=Math.sin(u*Math.PI)*H;
    fq2.copy(fp).sub(fsh.position); if(fq2.lengthSq()>1e-6){ fsh.lookAt(fsh.position.x+fq2.x,fsh.position.y+fq2.y,fsh.position.z+fq2.z); }
    fsh.position.copy(fp); fsh.rotateZ(Math.sin(fly.t*9)*.35);                                     // 몸 비틀기
    fTail.rotation.y=Math.sin(fly.t*34)*.55; fBody.rotation.y=-Math.sin(fly.t*34)*.08;            // 꼬리 파닥파닥
    const sq=1+Math.sin(fly.t*34)*.06; fsh.scale.set(fly.s/sq,fly.s*sq,fly.s*(u>.85?1-(u-.85)/.15*.8:1));
    if(u>.85) fsh.scale.multiplyScalar(1-(u-.85)/.15*.75);
    if(u>.12&&u<.5&&Math.random()<dt*14){ try{ fxSpark(fp.x,fp.y-hAt(fp.x,fp.z),fp.z,0xdff4ff,2); }catch(e){} }   // 물방울 흩날림
    if(u>=1){ fsh.visible=false; fly=null; try{ fxSpark(fb.x,fb.y-hAt(fb.x,fb.z),fb.z,fMat.color.getHex(),14); }catch(e){} } }catch(err){ console.warn(err); fly=null; fsh.visible=false; } });
  const _fcB=fishCaught; fishCaught=function(g){ try{ leap(g); }catch(e){ console.warn(e); } _fcB.apply(this,arguments); try{ dock(); }catch(e){} };
  const _sf=startFish; startFish=function(){ _sf.apply(this,arguments); try{ if(FS.game) begin(); }catch(e){ console.warn(e); } };
  XTICK.push(dt=>{ try{ tick(dt); }catch(err){ console.warn(err); } });
  return {get lure(){ return lure; }, get spot(){ return spot; }, begin, leap, get fly(){ return fly; }};
})();
</script>
