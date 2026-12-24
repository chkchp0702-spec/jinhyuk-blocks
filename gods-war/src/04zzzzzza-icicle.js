<script>
/* v301: 아스가르드 성(롱하우스)·교회·탑 지붕 처마에도 같은 높이 지도 방식으로 고드름(풍차는 날개 때문에 뺌). 성은 크니 고드름도 조금 굵고 길게. */
/* ================= v299 그래픽: 아스가르드 수도 집 지붕 끝 고드름(반짝임) =================
   아스가르드(눈 세계) 수도 둘레 집(KayKit 집 A·B·주막·대장간) 지붕 처마 끝에 길고 짧은 고드름이 줄줄이 매달리고,
   햇빛(밤엔 달빛)에 하나씩 반짝 빛남. 처마 자리는 모델 꼭짓점에서 "기울어진 지붕 면의 가장 바깥·아래 가장자리"를 찾아 정함.
   그리기: 고드름 전부 InstancedMesh 1개(내가 아스가르드 수도 근처에 있을 때만 보임). 모습만 — 충돌·규칙 그대로. */
const ICICLE=(()=>{ if(typeof THREE==="undefined") return {};
  const EAVE={};   // 모델 이름 → 처마 점 [[x,y,z],…] (모델 좌표, 크기 1)
  function eaves(name){ if(EAVE[name]) return EAVE[name]; const big=/castle|church|tower/.test(name), TOPK=big?.2:.4, DROP=big?.07:.12, GAP=big?.032:.045;   /* v301: 성·교회는 뾰족 지붕이 작아 조건을 조금 느슨하게 */ const m=MODELS&&MODELS.hex&&MODELS.hex[name]; if(!m) return null;
    /* 위에서 내려다본 높이 지도(칸 .02)를 만들고 → 기울어진 지붕 면이 바깥으로 툭 끝나는(아래로 크게 떨어지는) 칸 = 처마 */
    m.updateMatrixWorld(true); const C=.02, H=new Map(); const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), n=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3(), q=new THREE.Vector3();
    m.traverse(o=>{ if(!o.isMesh) return; const P=o.geometry.attributes.position, I=o.geometry.index; const cnt=I?I.count:P.count;
      for(let t=0;t<cnt;t+=3){ const i0=I?I.getX(t):t, i1=I?I.getX(t+1):t+1, i2=I?I.getX(t+2):t+2;
        a.fromBufferAttribute(P,i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P,i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P,i2).applyMatrix4(o.matrixWorld);
        n.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a)); const L=n.length(); if(L<1e-7) continue; n.multiplyScalar(1/L); if(n.y<.05) continue;   // 아래·옆을 보는 면은 위에서 안 보임
        const ext=Math.max(Math.abs(b.x-a.x),Math.abs(c.x-a.x),Math.abs(b.z-a.z),Math.abs(c.z-a.z)); const st=Math.min(40,Math.ceil(ext/C*1.5)+1);
        for(let u=0;u<=st;u++) for(let v=0;v<=st-u;v++){ q.copy(a).addScaledVector(e1,u/st).addScaledVector(e2,v/st); const key=Math.round(q.x/C)+","+Math.round(q.z/C); const h=H.get(key);
          if(!h||q.y>h[0]) H.set(key,[q.y,n.x,n.y,n.z]); } } });
    let top=0; H.forEach(h=>{ if(h[2]>.3&&h[2]<.97) top=Math.max(top,h[0]); });
    const out=[], D=[[1,0],[-1,0],[0,1],[0,-1]];
    H.forEach((h,key)=>{ const flat=big&&h[2]>.97;   /* v301: 성·탑은 성벽 꼭대기 턱(평평한 면 가장자리)에서도 */
      if(h[2]<.3||(h[2]>.97&&!flat)||h[0]<.3||h[0]<top*TOPK) return; const [gx,gz]=key.split(",").map(Number);
      for(const d of D){ if(!flat&&h[1]*d[0]+h[3]*d[1]<.12) continue;   // 지붕이 이쪽(바깥)으로 기울어 내려감
        let lo=true; for(let k=1;k<=3;k++){ const g=H.get((gx+d[0]*k)+","+(gz+d[1]*k)); if(g&&g[0]>h[0]-(flat?.25:DROP)){ lo=false; break; } }
        if(lo){ out.push([gx*C+d[0]*C*.5,h[0]-.006,gz*C+d[1]*C*.5]); break; } } });
    // 너무 촘촘하지 않게 고르기(.045 간격)
    const pick=[]; out.sort((p,r)=>p[1]-r[1]); for(const p of out){ if(pick.every(r=>Math.hypot(r[0]-p[0],r[2]-p[2])>GAP)) pick.push(p); }
    return (EAVE[name]=pick); }
  let list=null, tries=0, im=null, capC=null;
  function build(){ if(typeof PLACED==="undefined"||typeof MODELS==="undefined") return null; const out=[];
    for(const p of PLACED){ if(!(p.kind==="house"||p.kind==="castle"||p.kind==="church")||p.realm!==1||!p.hx||!p.hx.name||/windmill/.test(p.hx.name)) continue;   /* v301: 성·교회·탑도 */ const E=eaves(p.hx.name); if(!E||!E.length) continue;
      const s=p.hx.scale||5.5, r=p.rot||0, c=Math.cos(r), sn=Math.sin(r), y0=hAt(p.x,p.z)-.05;
      let seed=Math.abs(Math.sin(p.x*12.9+p.z*78.2))*1e4;
      const rnd1=()=>{ seed=(seed*9301+49297)%233280; return seed/233280; };
      for(const t of E){ if(rnd1()<.18) continue; const lx=t[0]*s, lz=t[2]*s;
        const big=p.kind==="house"?1:1.3; out.push({x:p.x+lx*c+lz*sn, y:y0+t[1]*s, z:p.z-lx*sn+lz*c, len:(.25+Math.pow(rnd1(),1.6)*.85)*big, w:(.07+rnd1()*.05)*big, ph:rnd1()*6.283}); } }
    return out.length?out:null; }
  function make(){ const g=new THREE.ConeGeometry(1,1,6,1,false); g.rotateX(Math.PI); g.translate(0,-.5,0);   // 밑동 y=0, 끝 y=-1
    const mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uDay:{value:1},fogColor:{value:new THREE.Color()},fogNear:{value:1},fogFar:{value:2000}},fog:true,
      vertexShader:"uniform float uT; varying float vY; varying float vS; varying vec3 vN; varying vec3 vV;\n#include <fog_pars_vertex>\nvoid main(){ vY=-position.y; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);"+
        " float ph=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5)*6.283; vS=pow(max(0.,sin(uT*1.3+ph*3.)),24.);"+
        " vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vV=normalize(cameraPosition-wp.xyz); vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
      fragmentShader:"uniform float uDay; varying float vY; varying float vS; varying vec3 vN; varying vec3 vV;\n#include <fog_pars_fragment>\nvoid main(){"+
        " float fr=pow(1.-abs(dot(normalize(vN),vV)),2.);"+
        " vec3 dayC=mix(vec3(.80,.93,1.),vec3(.55,.80,.98),vY); vec3 ngtC=mix(vec3(.50,.62,.85),vec3(.32,.45,.75),vY); vec3 col=mix(ngtC,dayC,uDay);"+
        " col+=vec3(1.)*fr*.45 + vec3(1.,1.,.95)*vS*(1.-vY*.6)*1.4;"+
        " float a=mix(.95,.55,vY)+fr*.2+vS*.4; gl_FragColor=vec4(col,clamp(a,0.,1.));\n#include <fog_fragment>\n}"});
    const N=list.length; im=new THREE.InstancedMesh(g,mt,N); const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), T=new THREE.Vector3(), E=new THREE.Euler();
    let mx=0,mz=0; list.forEach((q,i)=>{ E.set((Math.sin(q.ph)*.06),0,(Math.cos(q.ph*1.7)*.06)); Q.setFromEuler(E); M.compose(T.set(q.x,q.y,q.z),Q,S.set(q.w,q.len,q.w)); im.setMatrixAt(i,M); mx+=q.x; mz+=q.z; });
    capC={x:mx/N,z:mz/N}; im.instanceMatrix.needsUpdate=true; im.frustumCulled=false; im.renderOrder=2; im.userData.noOutline=true; im.userData.noLod=true; im.visible=false; scene.add(im); }
  XTICK.push(dt=>{ if(typeof P==="undefined") return;
    if(!list){ tries-=dt; if(tries>0) return; tries=2; list=build(); if(!list) return; make(); }
    const inside=(typeof DG!=="undefined"&&DG&&DG.on)||(typeof HOME!=="undefined"&&HOME&&HOME.on);
    const on=!inside&&Math.hypot(P.x-capC.x,P.z-capC.z)<130; im.visible=on; if(!on) return;
    const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; im.material.uniforms.uDay.value=clamp((d-.32)/.6,0,1);
    im.material.uniforms.uT.value=performance.now()/1000; });
  return {im:()=>im,list:()=>list,eaves:n=>eaves(n)};
})();
</script>
