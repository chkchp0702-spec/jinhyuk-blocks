<script>
/* ================= v324 그래픽: 호수의 엄마 오리와 아기 오리 셋 =================
   가까운(45m 안) 호수·연못(SHORE.lakes)에 하얀 엄마 오리가 앞장서고 노란 아기 오리 셋(절약 모드 둘)이 줄지어
   천천히 둥글게 헤엄침. 몸이 물결 따라 살랑 흔들리고, 뒤로 하얀 V자 물결이 퍼짐. 엄마는 가끔 머리를 물에 박고
   꼬리를 쏙 들었다가(먹이 찾기) 다시 올라옴 — 그동안 아기들은 기다리듯 느려짐. 가까우면 꽥꽥(짧은 합성음).
   그리기: 오리 몸 InstancedMesh 1 + V자 물결 InstancedMesh 1 = 보일 때만 2. PointLight 없음. 모습만 — 낚시·규칙 그대로. */
const DUCK=(()=>{ if(typeof THREE==="undefined") return {};
  let body=null, wake=null, lake=null, scanT=0, RK=.5, ang=0, dive=0, diveWait=5, quackT=4;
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
    scanT-=dt; if(scanT<=0){ scanT=4; const old=lake; scan(); if(lake!==old&&lake){ ang=Math.random()*6.28; RK=bestR(lake); } }
    if(!body){ if(!lake) return; build(); }
    if(!lake||P.dead){ body.visible=wake.visible=false; return; }
    const n=(typeof ECO==="function"&&ECO())?3:N; body.count=wake.count=n; body.visible=wake.visible=true;
    const t=performance.now()/1000, R=lake[3]*RK, y0=lake[1]+.03;
    /* 엄마 잠수: 머리 박고 꼬리 들기(1.4초) */
    diveWait-=dt; if(dive<=0&&diveWait<=0){ dive=1.4; diveWait=6+Math.random()*7; } const dk=dive>0?Math.sin((1-dive/1.4)*Math.PI):0; if(dive>0) dive-=dt;
    ang+=dt*(.32-dk*.24)/Math.max(1,R*.35);
    for(let i=0;i<n;i++){ const sc=i?SC*.58:SC, a=ang-i*(i?.95+.55*(i-1):1)*1.25/R, ph=t*2.2+i*1.7;
      const x=lake[0]+Math.cos(a)*R, z=lake[2]+Math.sin(a)*R, yaw=Math.atan2(-Math.sin(a),Math.cos(a));   // 접선 방향(반시계)
      const tip=i===0?dk*1.25:0;
      _o.position.set(x,y0+Math.sin(ph)*.025*sc-tip*.12*sc,z); _o.rotation.set(tip+Math.sin(ph*.8)*.05,yaw,Math.sin(ph)*.06,"YXZ"); _o.scale.setScalar(sc); _o.updateMatrix(); body.setMatrixAt(i,_o.matrix);
      const ws=sc*(1+.06*Math.sin(t*3+i)); _o.position.set(x,y0+.005,z); _o.rotation.set(0,yaw,0); _o.scale.set(ws,1,ws*(i===0&&dk>.3?.6:1)); _o.updateMatrix(); wake.setMatrixAt(i,_o.matrix); }
    body.instanceMatrix.needsUpdate=true; wake.instanceMatrix.needsUpdate=true;
    quackT-=dt; if(quackT<=0){ quackT=5+Math.random()*6; const d=Math.hypot(lake[0]-P.x,lake[2]-P.z)-lake[3]; if(d<10){ try{ tone(520,.07,"sawtooth",0,.02); tone(470,.09,"sawtooth",.1,.02); }catch(e){} } } }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return {get lake(){ return lake; }, get body(){ return body; }, dive(){ dive=1.4; }, set ang(v){ ang=v; }};
})();
</script>
