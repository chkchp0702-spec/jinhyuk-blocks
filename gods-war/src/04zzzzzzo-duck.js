<script>
/* ================= v324 그래픽: 호수의 엄마 오리와 아기 오리 셋 =================
   가까운(45m 안) 호수·연못(SHORE.lakes)에 하얀 엄마 오리가 앞장서고 노란 아기 오리 셋(절약 모드 둘)이 줄지어
   천천히 둥글게 헤엄침. 몸이 물결 따라 살랑 흔들리고, 뒤로 하얀 V자 물결이 퍼짐. 엄마는 가끔 머리를 물에 박고
   꼬리를 쏙 들었다가(먹이 찾기) 다시 올라옴 — 그동안 아기들은 기다리듯 느려짐. 가까우면 꽥꽥(짧은 합성음).
   그리기: 오리 몸 InstancedMesh 1 + V자 물결 InstancedMesh 1 = 보일 때만 2. PointLight 없음. 모습만 — 낚시·규칙 그대로. */
const DUCK=(()=>{ if(typeof THREE==="undefined") return {};
  let body=null, wake=null, wings=null, lake=null, scare=0, flap=0, flapCD=0, rkC=.5, offX=0, offZ=0, splT=0, scanT=0, RK=.5, ang=0, dive=0, diveWait=5, quackT=4;
  const N=4, SC=2.8;
  function merge(list){ const pos=[], nor=[], col=[]; const c=new THREE.Color();
    list.forEach(([g,hex])=>{ g=g.index?g.toNonIndexed():g; g.computeVertexNormals(); c.setHex(hex); const p=g.attributes.position, n=g.attributes.normal;
      for(let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c.r,c.g,c.b); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); return g; }
  const S=(r,sx,sy,sz,x,y,z,w,h)=>{ const g=new THREE.SphereGeometry(r,w||12,h||8); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
  function build(){ const W=0xffffff, O=0xff9a1f, K=0x161616;
    const tail=new THREE.ConeGeometry(.09,.2,6); tail.rotateX(-2.2); tail.translate(0,.2,-.25);
    const g=merge([[S(.2,1.05,.72,1.45,0,.1,0),W],[S(.16,1.1,.6,1,0,.16,-.04),W],[tail,W],
      [S(.12,1,1,1,0,.34,.2),W],[S(.07,1.2,.42,1.5,0,.31,.33,8,6),O],
      [S(.026,1,1,1,.085,.37,.26,6,5),K],[S(.026,1,1,1,-.085,.37,.26,6,5),K],
      [S(.1,.4,.5,1.2,.16,.16,-.02,8,6),0xf3f3f3],[S(.1,.4,.5,1.2,-.16,.16,-.02,8,6),0xf3f3f3]]);
    body=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x2a2a20}),N);
    const mom=new THREE.Color(1,1,1), baby=new THREE.Color(1,.8,.08);
    for(let i=0;i<N;i++) body.setColorAt(i,i?baby:mom);
    body.frustumCulled=false; body.visible=false; body.userData.noLod=true; scene.add(body);
    /* V자 물결: 꼭짓점(오리 가슴)에서 뒤로 두 갈래 — 끝으로 갈수록 넓고 흐림(정점 알파) */
    const pos=[], al=[]; const arm=(sx)=>{ const L=1.25, x1=sx*.62; const ax=0, az=.12;
      const p=[[ax-.03*sx,az],[ax+.05*sx,az],[x1+.12*sx,az-L],[x1-.1*sx,az-L]];
      [[0,1,2],[0,2,3]].forEach(t=>t.forEach(k=>{ pos.push(p[k][0],0,p[k][1]); al.push(k<2?.9:0); })); };
    arm(1); arm(-1);
    const wg=new THREE.BufferGeometry(); wg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); wg.setAttribute("al",new THREE.Float32BufferAttribute(al,1));
    const wm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:TIME},
      vertexShader:`attribute float al; varying float vA; varying float vZ; void main(){ vA=al; vZ=position.z; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
      fragmentShader:`uniform float time; varying float vA; varying float vZ; void main(){ float w=.55+.45*sin(vZ*14.+time*6.); gl_FragColor=vec4(vec3(.97,1.,1.),vA*w); }`});
    /* v327: 놀랐을 때만 보이는 파닥 날개(오리마다 둘 — 인스턴스 2N, 그리기 +1 놀란 동안만) */
    const wgm=new THREE.SphereGeometry(.12,8,6); wgm.scale(.3,1.25,.8); wgm.translate(0,.14,0);
    wings=new THREE.InstancedMesh(wgm,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x2a2a20}),N*2); wings.frustumCulled=false; wings.visible=false; wings.userData.noLod=true; scene.add(wings);
    wake=new THREE.InstancedMesh(wg,wm,N); wake.frustumCulled=false; wake.visible=false; wake.renderOrder=3; wake.userData.noOutline=true; wake.userData.noLod=true; scene.add(wake); }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  function scan(){ lake=null; if(indoor()||typeof SHORE==="undefined"||!SHORE.lakes) return; let bd=1e9;
    for(const p of SHORE.lakes()){ const d=Math.hypot(p[0]-P.x,p[2]-P.z)-p[3]; if(d<bd&&d<=45&&shown(p)){ bd=d; lake=p; } } }
  /* 보이는 물만(다른 곳의 숨겨진 물 위를 헤엄치면 땅 위 오리가 됨) */
  const _w=new THREE.Vector3();
  function shown(p){ let ok=false; try{ scene.traverse(o=>{ if(ok||!o.isMesh||o.geometry.type!=="CircleGeometry"||(o.material!==WATER&&o.material!==M.water)) return; o.getWorldPosition(_w);
      if(Math.abs(_w.x-p[0])>.3||Math.abs(_w.z-p[2])>.3) return; let v=o; while(v){ if(!v.visible&&!v.userData._cullHid) return; v=v.parent; } ok=true; }); }catch(e){} return ok; }
  /* 연잎이 가장 적은 둥근 길(반지름 비율) 고르기 — 오리가 연잎에 묻히지 않게 */
  const _m4=new THREE.Matrix4(), _p=new THREE.Vector3();
  function bestR(p){ const pads=typeof LILY!=="undefined"?LILY.pads:null; if(!pads) return .5; const C=[.42,.55,.68,.8], n=[0,0,0,0];
    for(let i=0;i<pads.count;i++){ pads.getMatrixAt(i,_m4); _p.setFromMatrixPosition(_m4); const d=Math.hypot(_p.x-p[0],_p.z-p[2]); if(d>p[3]*1.05) continue; C.forEach((c,k)=>{ if(Math.abs(d-c*p[3])<1.1) n[k]++; }); }
    let b=1; for(let k=0;k<4;k++) if(n[k]<n[b]||(n[k]===n[b]&&Math.abs(C[k]-.55)<Math.abs(C[b]-.55))) b=k; return C[b]; }
  const _o=new THREE.Object3D();
  function tick(dt){ if(typeof P==="undefined") return;
    scanT-=dt; if(scanT<=0){ scanT=4; const old=lake; scan(); if(lake!==old&&lake){ ang=Math.random()*6.28; RK=bestR(lake); rkC=RK; offX=offZ=0; scare=flap=0; } }
    if(!body){ if(!lake) return; build(); }
    if(!lake||P.dead){ body.visible=wake.visible=wings.visible=false; return; }
    const n=(typeof ECO==="function"&&ECO())?3:N; body.count=wake.count=n; body.visible=wake.visible=true;
    const t=performance.now()/1000, y0=lake[1]+.03; let R=lake[3]*rkC;
    /* 엄마 잠수: 머리 박고 꼬리 들기(1.4초) */
    diveWait-=dt; if(dive<=0&&diveWait<=0){ dive=1.4; diveWait=6+Math.random()*7; } const dk=dive>0?Math.sin((1-dive/1.4)*Math.PI):0; if(dive>0) dive-=dt;
    /* v327: 내가 물가로 다가가면(엄마 오리 7m 안) 깜짝 — 날개 파닥·물보라·꽥꽥, 둥근 길을 나와 반대쪽·안쪽으로 바꿔 멀어짐 */
    { const mx=lake[0]+offX+Math.cos(ang)*lake[3]*rkC, mz=lake[2]+offZ+Math.sin(ang)*lake[3]*rkC, dp=Math.hypot(P.x-mx,P.z-mz), dl=Math.hypot(P.x-lake[0],P.z-lake[2]);
      flapCD-=dt; if(DUCK.force||dp<7||(dl<lake[3]+4&&dp<10)){ if(scare<=.3&&flapCD<=0){ flap=1; flapCD=4.5; splT=0; try{ tone(640,.06,"sawtooth",0,.035); tone(560,.07,"sawtooth",.08,.035); tone(600,.06,"sawtooth",.17,.03); STEP.ring&&STEP.ring(mx,y0,mz,2.4*SC*.6,.8,.85); }catch(e){} } scare=Math.max(scare,2.5); DUCK.force=0; }
      const away=Math.hypot(lake[0]-P.x,lake[2]-P.z)||1, room=lake[3]*.16, tx=scare>0?(lake[0]-P.x)/away*room:0, tz=scare>0?(lake[2]-P.z)/away*room:0, k=Math.min(1,dt*1.6);
      offX+=(tx-offX)*k; offZ+=(tz-offZ)*k; rkC+=((scare>0?Math.max(.3,RK-.22):RK)-rkC)*k; if(scare>0) scare-=dt; }
    if(flap>0) flap-=dt*.85; const fk=Math.max(0,flap);
    ang+=dt*(.32-dk*.24+(scare>0?.55:0)+fk*.6)/Math.max(1,R*.35);
    for(let i=0;i<n;i++){ const sc=i?SC*.58:SC, a=ang-i*(i?.95+.55*(i-1):1)*1.25/R, ph=t*2.2+i*1.7;
      const x=lake[0]+offX+Math.cos(a)*R, z=lake[2]+offZ+Math.sin(a)*R, yaw=Math.atan2(-Math.sin(a),Math.cos(a));   // 접선 방향(반시계)
      const tip=i===0?dk*(1-fk)*1.25:0, fl=fk>0?Math.max(0,Math.min(1,fk*1.6-i*.12)):0, lift=fl*(.05+.03*Math.sin(t*26+i*2))*sc;
      _o.position.set(x,y0+Math.sin(ph)*.025*sc-tip*.12*sc+lift,z);
      if(wings){ const fa=Math.sin(t*(i?34:26)+i*1.3); for(let sd=0;sd<2;sd++){ const sg=sd?-1:1, cy=Math.cos(yaw), sy=Math.sin(yaw); _o.position.set(x+cy*sg*.14*sc,y0+lift+.13*sc,z-sy*sg*.14*sc); _o.rotation.set(-.2,yaw,-sg*(fl>0?(.5+1.0*(fa*.5+.5)):0),"YXZ"); _o.scale.setScalar(fl>0?sc*(.85+.15*fl):0); _o.updateMatrix(); wings.setMatrixAt(i*2+sd,_o.matrix); } }
      _o.position.set(x,y0+Math.sin(ph)*.025*sc-tip*.12*sc+lift,z); _o.rotation.set(tip+Math.sin(ph*.8)*.05-fl*.35,yaw,Math.sin(ph)*.06+fl*Math.sin(t*20+i)*.12,"YXZ"); _o.scale.setScalar(sc); _o.updateMatrix(); body.setMatrixAt(i,_o.matrix);
      const ws=sc*(1+.06*Math.sin(t*3+i)); _o.position.set(x,y0+.005,z); _o.rotation.set(0,yaw,0); _o.scale.set(ws*(1+fl*.5),1,ws*(i===0&&dk>.3?.6:1)*(1+fl*.9+(scare>0?.35:0))); _o.updateMatrix(); wake.setMatrixAt(i,_o.matrix); }
    body.instanceMatrix.needsUpdate=true; wake.instanceMatrix.needsUpdate=true;
    if(wings){ wings.count=n*2; wings.visible=fk>0; if(fk>0) wings.instanceMatrix.needsUpdate=true; }
    /* 파닥이는 동안 오리 옆에 작은 물보라 고리가 톡톡 */
    if(fk>.15&&typeof STEP!=="undefined"&&STEP.ring){ splT-=dt; if(splT<=0){ splT=(typeof ECO==="function"&&ECO())?.22:.11; const i=(Math.random()*n)|0, sc=i?SC*.58:SC, a=ang-i*(i?.95+.55*(i-1):1)*1.25/R;
      STEP.ring(lake[0]+offX+Math.cos(a)*R+(Math.random()-.5)*.6,y0,lake[2]+offZ+Math.sin(a)*R+(Math.random()-.5)*.6,(.9+Math.random()*.6)*sc*.6,.6,.75); } }
    quackT-=dt; if(quackT<=0){ quackT=5+Math.random()*6; const d=Math.hypot(lake[0]-P.x,lake[2]-P.z)-lake[3]; if(d<10){ try{ tone(520,.07,"sawtooth",0,.02); tone(470,.09,"sawtooth",.1,.02); }catch(e){} } } }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {force:0,get scare(){ return scare; },get flap(){ return flap; },get lake(){ return lake; }, get body(){ return body; }, dive(){ dive=1.4; }, set ang(v){ ang=v; }};
})();
</script>
