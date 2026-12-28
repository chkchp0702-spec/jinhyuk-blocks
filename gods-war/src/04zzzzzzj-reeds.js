<script>
/* ================= v312 그래픽: 호숫가·연못가 갈대·부들 덤불이 바람에 살랑 =================
   SHORE 와 같은 둥근 물(호수·연못)의 물가를 따라 갈대 덤불(가늘고 뾰족한 초록 잎 여러 장) + 부들(가는 줄기 끝에 갈색 소시지 모양 이삭)이
   몇 무리로 모여 자라고, 바람에 위쪽일수록 크게 살랑살랑 흔들림(정점 셰이더, 매 장 CPU 일 0).
   세계마다 색: 에덴 싱그러운 초록 · 인도 노란 초록 · 올림푸스 올리브 — 아스가르드(얼음 물)는 마른 갈대에 눈 얹은 끝.
   그리기: 모든 물가 덤불을 InstancedMesh 1개(그리기 호출 +1, 덤불 하나 약 60삼각형). 충돌 없음 — 낚시·물 규칙 그대로. */
/* v314: 내가 덤불 사이를 지나가면 갈대가 옆으로 눕는 모습 — 풀(GRASSP)과 같은 내 위치 uniform 2개를 같이 씀, CPU 일·그리기 그대로 */
const REEDS=(()=>{ let im=null, sig="", t=99;
  function clumpGeo(){ const pos=[], col=[]; const tri=(a,b,c,ca,cb,cc)=>{ pos.push(...a,...b,...c); col.push(...ca,...cb,...cc); };
    let sd=7; const R=()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
    // 잎: 밑동 너비 .09, 위로 갈수록 뾰족 + 바깥으로 휘어짐(마디 3개). 밑은 짙고 끝은 밝게 → 셰이더가 색 곱함(vColor.r 에 높이 비율 넣지 않음)
    for(let i=0;i<9;i++){ const a=i/9*6.283+R()*.5, h=1.1+R()*.9, lean=.18+R()*.35, w=.07+R()*.04, ox=Math.cos(a)*.16*R(), oz=Math.sin(a)*.16*R();
      const dx=Math.cos(a), dz=Math.sin(a), px=-dz, pz=dx; let prev=null;
      for(let k=0;k<=3;k++){ const f=k/3, y=h*f, out=lean*f*f*h, ww=w*(1-f*.92); const cx=ox+dx*out, cz=oz+dz*out;
        const L=[cx-px*ww,y,cz-pz*ww], Rr=[cx+px*ww,y,cz+pz*ww], c=[.42+.58*f,.42+.58*f,.42+.58*f];
        if(prev){ tri(prev.L,prev.R,Rr,prev.c,prev.c,c); tri(prev.L,Rr,L,prev.c,c,c); } prev={L,R:Rr,c}; } }
    // 부들: 가는 줄기(네모 기둥) + 갈색 이삭(6각 기둥) 2~3개 — 색은 흰색(1)보다 큰 값 표시로 셰이더가 갈색으로
    for(let j=0;j<3;j++){ const a=R()*6.283, ox=Math.cos(a)*.12, oz=Math.sin(a)*.12, h=1.7+R()*.6, s=.025;
      const S=[[s,0],[0,s],[-s,0],[0,-s]];
      for(let k=0;k<4;k++){ const p=S[k], q=S[(k+1)%4]; const A=[ox+p[0],0,oz+p[1]], B=[ox+q[0],0,oz+q[1]], C=[ox+q[0],h,oz+q[1]], D=[ox+p[0],h,oz+p[1]]; const c0=[.4,.4,.4], c1=[.9,.9,.9]; tri(A,B,C,c0,c0,c1); tri(A,C,D,c0,c1,c1); }
      const r=.1, y0=h-.5, y1=h-.04; const brown=[2,2,2], dark=[2.4,2.4,2.4];   // ≥2 = 이삭 표시
      for(let k=0;k<6;k++){ const a0=k/6*6.283, a1=(k+1)/6*6.283; const A=[ox+Math.cos(a0)*r,y0,oz+Math.sin(a0)*r], B=[ox+Math.cos(a1)*r,y0,oz+Math.sin(a1)*r], C=[ox+Math.cos(a1)*r,y1,oz+Math.sin(a1)*r], D=[ox+Math.cos(a0)*r,y1,oz+Math.sin(a0)*r];
        tri(A,B,C,brown,brown,dark); tri(A,C,D,brown,dark,dark); const T=[ox,y1+.06,oz]; tri(D,C,T,dark,dark,dark); } }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); return g; }
  const TINT=[0x3f9a2a,0xb8a77a,0x5c9a2a,0x6a8a34];   // 에덴·아스가르드(마른 갈대)·인도·올림푸스
  function realmAt(x,z){ let best=-1, bd=1e9; try{ for(const rg of REGIONS){ if(rg.realm==null||rg.realm<0) continue; const d=Math.hypot(rg.x-x,rg.z-z); if(d<bd){ bd=d; best=rg.realm; } } }catch(e){} return best; }
  function mat(){ const m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide}); m.userData.cs=1;
    m.onBeforeCompile=sh=>{ sh.uniforms.time=TIME; if(typeof GRASSP!=="undefined"){ sh.uniforms.uPA=GRASSP.a; sh.uniforms.uPB=GRASSP.b; } else { sh.uniforms.uPA={value:new THREE.Vector4(0,-999,0,0)}; sh.uniforms.uPB={value:new THREE.Vector4(0,-999,0,0)}; }
      sh.vertexShader="uniform float time; uniform vec4 uPA; uniform vec4 uPB;\nvarying float vH; varying float vSnow; varying vec3 vTint;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]); float ph=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453)*6.2832;
        float hy=max(transformed.y,0.); float bend=hy*hy*.055;
        transformed.x+=bend*(sin(time*1.6+ph+ip.x*.15)*.9+sin(time*3.7+ph*2.)*.25); transformed.z+=bend*(cos(time*1.2+ph*1.3+ip.z*.15)*.6);
        /* v314: 내가 덤불 사이로 지나가면 내 반대쪽으로 갈대가 눕고(위쪽일수록 많이 휨), 지나간 자리는 천천히 일어남 */
        { vec2 dA=ip.xz-uPA.xz; float lA=length(dA); float kA=uPA.w*smoothstep(2.6,.6,lA)*step(abs(ip.y-uPA.y),3.);
          vec2 dB=ip.xz-uPB.xz; float lB=length(dB); float kB=uPB.w*smoothstep(2.,.5,lB)*.75*step(abs(ip.y-uPB.y),3.);
          float kk=max(kA,kB); if(kk>.001){ vec2 dw=kA>=kB? dA/max(lA,.05) : dB/max(lB,.05); if(max(lA,lB)<.05) dw=vec2(1.,0.);
            mat3 m3=mat3(instanceMatrix); float sc2=max(.01,dot(m3[0],m3[0])); vec3 w3=vec3(dw.x,0.,dw.y); vec3 lv=vec3(dot(m3[0],w3),dot(m3[1],w3),dot(m3[2],w3))/sc2;
            float ang=kk*1.15*clamp(hy/1.3,0.,1.); transformed.xz+=lv.xz*hy*sin(ang)*sqrt(sc2); transformed.y-=hy*(1.-cos(ang)); } }
        vH=hy; vTint=vec3(1.);
#ifdef USE_INSTANCING_COLOR
 vTint=instanceColor; vSnow=instanceColor.r>instanceColor.g?1.:0.;
#else
 vSnow=0.;
#endif
`)
        .replace("#include <color_vertex>","#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.xyz=color.xyz;\n#endif");
      sh.fragmentShader="varying float vH; varying float vSnow; varying vec3 vTint;\n"+sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        { float k=vColor.r;
          if(k>1.9){ diffuseColor.rgb=mix(vec3(.36,.2,.09),vec3(.24,.13,.06),clamp(k-2.,0.,1.)*2.); }
          else { vec3 leaf=vTint*mix(.55,1.18,k); diffuseColor.rgb=leaf; if(vSnow>.5&&vH>1.15) diffuseColor.rgb=mix(leaf,vec3(.95,.97,1.),smoothstep(1.15,1.4,vH)); } }`)

    }; m.customProgramCacheKey=()=>"reeds2"; return m; }
  function build(L){ if(im){ scene.remove(im); im.geometry.dispose(); im=null; }
    const M=[]; const o=new THREE.Object3D();
    L.forEach(p=>{ const rlm=realmAt(p[0],p[2]); if(rlm<0) return; let sd=Math.abs(Math.sin(p[0]*7.13+p[2]*3.71))*1e4; const R=()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
      const groups=2+Math.floor(R()*2), g0=R()*6.28;
      for(let gi=0;gi<groups;gi++){ const ga=g0+gi*(6.283/groups)+(R()-.5)*.8, n=3+Math.floor(R()*3);
        for(let i=0;i<n;i++){ const a=ga+(R()-.5)*.55, d=p[3]*(.93+R()*.16), x=p[0]+Math.cos(a)*d, z=p[2]+Math.sin(a)*d;
          const gy=typeof hAt==="function"?Math.min(hAt(x,z),p[1]+.4):p[1]; o.position.set(x,Math.max(p[1]-.15,gy-.08),z); o.rotation.set((R()-.5)*.12,R()*6.28,(R()-.5)*.12); o.scale.setScalar(1.05+R()*.6); o.updateMatrix(); M.push([o.matrix.clone(),rlm]); } } });
    if(!M.length) return;
    im=new THREE.InstancedMesh(clumpGeo(),mat(),M.length); const c=new THREE.Color();
    M.forEach((m,i)=>{ im.setMatrixAt(i,m[0]); c.set(TINT[m[1]]||TINT[0]); im.setColorAt(i,c); });
    im.frustumCulled=false; im.userData.noOutline=true; im.castShadow=false; im.receiveShadow=false; im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true; scene.add(im); }
  XTICK.push(dt=>{ t+=dt; if(t<4) return; t=0;
    const L=(typeof DG!=="undefined"&&DG.on)?[]:(typeof SHORE!=="undefined"&&SHORE.lakes?SHORE.lakes():[]); const k=L.length+":"+L.map(p=>p[0].toFixed(0)+","+p[2].toFixed(0)).join(";");
    if(k!==sig){ sig=k; build(L); } });
  return {get im(){ return im; }, rebuild(){ t=99; sig=""; }};
})();
</script>
