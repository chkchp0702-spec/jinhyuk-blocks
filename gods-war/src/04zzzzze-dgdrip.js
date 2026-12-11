<script>
/* ================= v236: 미궁 천장 물방울·먼지 + 바닥 물웅덩이 반짝 (모습만) =================
   미궁 층마다
   ① 바닥 여기저기 모양이 제각각인 작은 물웅덩이 — 짙게 젖은 색, 물빛 반짝이가 천천히 흐름,
   ② 천장에서 물방울이 똑 떨어져 웅덩이에 닿으면 동그란 물결 고리가 퍼지고 하얀 물보라가 번쩍(가까우면 「똑」 작은 소리),
   ③ 횃불 빛 속에 먼지 알갱이가 천천히 반짝이며 내려옴.
   얼음 방은 웅덩이 대신 먼지만. 그리기: 웅덩이 Mesh 1 + 물방울 Points 1 + 먼지 Points 1 = +3 (미궁 안에서만).
   PointLight 없음. 미궁 규칙·함정·저장 그대로. */
const DGDRIP=(()=>{ let grp=null, pud=null, drp=null, dust=null, fall=null, mist=null, drops=[], sndT=0, falls=[], gurT=0, hisT=0, nbuf=null; const U={uTime:TIME};
  const PER=k=>2.4+(k*0.37)%1.4;          /* 웅덩이마다 물방울 주기(초) — 셰이더와 같은 식 */
  function clear(){ [pud,drp,dust,fall,mist].forEach(o=>{ if(o){ scene.remove(o); o.geometry.dispose(); o.material.dispose(); } }); pud=drp=dust=fall=mist=null; grp=null; drops=[]; falls=[]; }
  function build(){ clear(); grp=DG.grp; const F=DG.plan.floors[DG.f]; const ice=F.k==="ice"; const cx=DGX, cz=dgZ(DG.f);
    let sd=(DG.plan.day|0)*31+DG.f*977+7; const r=()=>{ sd=(sd*16807)%2147483647; return (sd&0xffff)/65536; };
    const glow=new THREE.Color(DG_THEME[F.realm]?DG_THEME[F.realm].glow:0xffaa55);
    /* ① 웅덩이 */
    const n=ice?0:(HIGH()?9:7);
    if(n){ const pos=new Float32Array(n*12), pc=new Float32Array(n*12), q=new Float32Array(n*8), s=new Float32Array(n*4*2), idx=[];
      const TL=(DG.torches||[]).filter(t=>t.position&&Math.abs(t.position.z-cz)<DG_D/2-6);
      for(let i=0;i<n;i++){ let x=cx+(r()*2-1)*(DG_W/2-4.5), z=cz+(r()*2-1)*(DG_D/2-7); const R=1.7+r()*1.2, ex=.75+r()*.5, ang=r()*3.14;
        if(i<2&&TL.length){ const t=TL[(i*3+(DG.f|0))%TL.length]; const side=t.position.x>cx?-1:1; x=t.position.x+side*(3.6+r()*1.); z=t.position.z+(r()*2-1)*2.2; }   /* v238: 횃불 가까이 웅덩이 둘 — 불꽃이 비치게 */
        const ca=Math.cos(ang), sa=Math.sin(ang);
        [[-1,-1],[1,-1],[1,1],[-1,1]].forEach((c,k)=>{ const o=i*4+k, lx=c[0]*R*ex, lz=c[1]*R; pos.set([x+lx*ca-lz*sa,.05,z+lx*sa+lz*ca],o*3); pc.set([x,z,R*Math.min(ex,1)],o*3); q.set(c,o*2); s.set([i*1.913,i],o*2); });
        const b=i*4; idx.push(b,b+2,b+1,b,b+3,b+2); drops.push({x,z,k:i,ph:(i*1.913)%1}); }
      const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("q",new THREE.BufferAttribute(q,2)); g.setAttribute("pc",new THREE.BufferAttribute(pc,3)); g.setAttribute("sd",new THREE.BufferAttribute(s,2)); g.setIndex(idx);
      pud=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uG:{value:glow},uCam:{value:new THREE.Vector3()},uT:{value:Array.from({length:8},()=>new THREE.Vector3())},uTn:{value:0}},U),transparent:true,depthWrite:false,
        vertexShader:"attribute vec2 q; attribute vec2 sd; attribute vec3 pc; uniform float uTime; varying vec2 vQ; varying vec2 vS; varying float vR; varying vec3 vW; varying vec3 vPc; void main(){ vQ=q; vS=sd; vPc=pc; vW=(modelMatrix*vec4(position,1.)).xyz; float P=2.4+mod(sd.y*.37,1.4); vR=fract(uTime/P+fract(sd.x)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:[
          "uniform float uTime; uniform vec3 uG; uniform vec3 uCam; uniform vec3 uT[8]; uniform float uTn; varying vec2 vQ; varying vec2 vS; varying float vR; varying vec3 vW; varying vec3 vPc;",
          "void main(){ float L=length(vQ); float an=atan(vQ.y,vQ.x); float r0=.8+.08*sin(an*2.+vS.x*5.)+.05*sin(an*3.+vS.x*9.)+.02*sin(an*7.+vS.x);",
          " float inside=smoothstep(r0,r0-.16,L); if(inside<=.001) discard; float rim=smoothstep(r0-.22,r0-.04,L)*inside;",
          " vec3 c=vec3(.07,.09,.14)+vec3(.22,.3,.42)*smoothstep(-1.,1.,vQ.y*.8+vQ.x*.4)*.6; float a=.6*inside;",                 // 젖은 짙은 색 + 위쪽 하늘빛 비침
          " float sh=pow(max(0.,sin(vQ.x*1.6+vQ.y*1.1-uTime*.6+vS.x*3.)),6.)*.45+pow(max(0.,sin(vQ.x*-1.2+vQ.y*2.+uTime*.4+vS.x)),9.)*.3;",
          " c+=mix(vec3(.7,.85,1.),uG,.3)*sh*1.2*inside; a+=sh*.35*inside;",                        // 물빛 반짝이(흐름)
          " c+=uG*rim*.22; a+=rim*.12;",
          /* v238: 횃불 불꽃이 물에 거꾸로 비침 — 카메라→거울에 비친 불꽃 선이 물을 지나는 자리에 일렁이는 세로 빛 줄기 + 가까운 횃불의 따뜻한 물빛 */
          " vec3 tw=mix(vec3(1.,.52,.16),uG,.12); float rf=0., wm=0.;",
          " for(int i=0;i<8;i++){ if(float(i)>=uTn) break; vec3 T=uT[i]; vec3 Mr=vec3(T.x,.1-T.y*.25,T.z); float tt=(uCam.y-.05)/max(.01,uCam.y-Mr.y); vec2 R=uCam.xz+(Mr.xz-uCam.xz)*tt;",
          "  vec2 off=R-vPc.xy; float ol=length(off); R=vPc.xy+off*min(1.,vPc.z*.3/max(ol,1e-3));",   // 물 밖으로 나가면 물가 안쪽에 붙임(늘 물 안에 비침)
"  vec2 dir=normalize(R-uCam.xz+vec2(1e-4)); vec2 D=vW.xz-R; float al=dot(D,dir); float pe=dot(D,vec2(-dir.y,dir.x));",
          "  pe+=sin(al*5.5-uTime*3.1+T.z)*.12+sin(al*11.-uTime*5.3)*.05;",
          "  float fk=.85+.15*sin(uTime*11.+T.z*1.7)+.08*sin(uTime*27.+T.x);",
          "  vec2 tp=T.xz-vPc.xy; float near=exp(-dot(tp,tp)/30.);",
          "  rf+=(exp(-pe*pe/.16-al*al/2.2)+exp(-pe*pe/.03-al*al/.5)*.9)*fk*min(1.,near*1.6);",
          "  vec2 dd=vW.xz-T.xz; wm+=exp(-dot(dd,dd)/40.)*fk; }",
          " rf=min(rf,2.)*inside*(1.-rim*.5); wm=min(wm,1.)*inside;",
          " c+=tw*wm*.5; a+=wm*.1;",
          " vec3 fc=mix(vec3(1.,.42,.08),vec3(1.,.8,.35),smoothstep(.5,1.3,rf)); fc=mix(fc,vec3(1.,.96,.8),smoothstep(1.3,1.9,rf)); c=mix(c,fc*1.15,clamp(rf*.9,0.,.95)); a+=rf*.45;",                                                          // 가장자리 횃불빛
          " float rr=(vR-.3)/.7; if(rr>0.){ float ring=smoothstep(.1,0.,abs(L-rr*r0*.92))*(1.-rr); float ring2=smoothstep(.08,0.,abs(L-rr*r0*.55))*(1.-rr)*.7;",
          "  c+=vec3(.85,.95,1.)*(ring+ring2)*1.1; a+=(ring+ring2)*.45; float sp=smoothstep(.22,0.,L)*smoothstep(.12,0.,rr); c+=vec3(1.)*sp*1.3; a+=sp*.5; }", // 물결 고리·물보라
          " gl_FragColor=vec4(c,clamp(a,0.,.95)); }"].join("\n")}));
      pud.frustumCulled=false; pud.renderOrder=1; pud.userData.noLod=true; pud.userData.noOutline=true; scene.add(pud);
      /* ② 물방울(웅덩이마다 하나 + 물보라 튐 3개) */
      const SP=4, dp=new Float32Array(n*SP*3), ds=new Float32Array(n*SP*4);
      drops.forEach((d,i)=>{ for(let k=0;k<SP;k++){ const o=i*SP+k; dp.set([d.x,0,d.z],o*3); ds.set([i*1.913,i,k,k*2.1+i],o*4); } });
      const dg=new THREE.BufferGeometry(); dg.setAttribute("position",new THREE.BufferAttribute(dp,3)); dg.setAttribute("s",new THREE.BufferAttribute(ds,4));
      drp=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:Object.assign({uH:{value:800}},U),transparent:true,depthWrite:false,
        vertexShader:[
          "attribute vec4 s; uniform float uTime; uniform float uH; varying float vA; varying float vK;",
          "void main(){ vec3 p=position; float P=2.4+mod(s.y*.37,1.4); float ph=fract(uTime/P+fract(s.x)); float sz; vK=s.z;",
          " if(s.z<.5){ float f=clamp(ph/.3,0.,1.); p.y=9.5-f*f*9.4; vA=step(ph,.3)*smoothstep(0.,.04,ph); sz=.95; }",            // 떨어지는 물방울
          " else { float t=(ph-.3)/.22; float a=s.w; p.x+=cos(a)*t*.7; p.z+=sin(a)*t*.7; p.y=.08+t*(1.-t)*1.6; vA=step(.3,ph)*step(t,1.)*(1.-t); sz=.28; }", // 물보라 튐
          " vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=sz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }"].join("\n"),
        fragmentShader:[
          "varying float vA; varying float vK;",
          "void main(){ if(vA<=.01) discard; vec2 q=gl_PointCoord-.5;",
          " if(vK<.5){ q.x*=2.6; q.y=q.y*1.15+.08*q.y*q.y; } float d=length(q); float a=smoothstep(.5,.25,d);",           // 세로로 긴 물방울
          " vec3 c=mix(vec3(.6,.82,1.),vec3(1.),smoothstep(.3,0.,length(q+vec2(.08,.1))));",
          " gl_FragColor=vec4(c,a*vA*.95); }"].join("\n")}));
      drp.frustumCulled=false; drp.renderOrder=6; drp.userData.noLod=true; scene.add(drp); }
    /* ④ v239: 벽 틈 물줄기 — 옆벽 기둥 사이 틈에서 물이 졸졸 흘러내려 젖은 짙은 띠를 만들고, 바닥에 닿는 자리엔 작은 물거품·물결. Mesh 1개(+1). */
    if(!ice){ const zs=[]; for(let z=cz-DG_D/2+12;z<cz+DG_D/2-8;z+=12) zs.push(z);
      const L=[]; const ns=Math.min(HIGH()?4:3,zs.length); for(let i=0;i<ns;i++){ const zi=zs.splice(Math.floor(r()*zs.length),1)[0]; L.push({s:(i%2)?1:-1,z:zi+(r()*2-1)*2.2}); }
      L.push({n:1,x:cx-13-r()*3},{n:1,x:cx+13+r()*3});                       /* 북쪽 벽(정면으로 보이는 벽) 둘 — 문(포털) 양옆 */
      const NF=L.length, fp=new Float32Array(NF*8*3), fq=new Float32Array(NF*8*2), fk=new Float32Array(NF*8*2), fi=[];
      L.forEach((o,i)=>{ const top=6.4+r()*1.8, hw=1.3+r()*.4, sd=r()*10, b=i*8;
        /* 옆벽은 비스듬히 보여 폭이 줄어 보임 → 더 넓게 */
        const W2=o.n?hw*1.05:hw*1.5; const P3=(a,y)=>o.n?[o.x+a*W2,y,cz-DG_D/2+.06]:[cx+o.s*(DG_W/2-.05),y,o.z+a*W2];
        [[-1,0],[1,0],[1,1],[-1,1]].forEach((c,k)=>{ fp.set(P3(c[0],c[1]*top),(b+k)*3); fq.set([c[0],c[1]],(b+k)*2); fk.set([0,sd],(b+k)*2); });
        const fx=o.n?o.x:cx+o.s*(DG_W/2-.9), fz=o.n?cz-DG_D/2+.9:o.z; [[-1,-1],[1,-1],[1,1],[-1,1]].forEach((c,k)=>{ fp.set([fx+c[0]*1.25,.07,fz+c[1]*1.25],(b+4+k)*3); fq.set(c,(b+4+k)*2); fk.set([1,sd],(b+4+k)*2); });
        fi.push(b,b+1,b+2,b,b+2,b+3, b+4,b+6,b+5,b+4,b+7,b+6); falls.push({x:fx,z:fz,k:i}); });
      const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(fp,3)); g.setAttribute("q",new THREE.BufferAttribute(fq,2)); g.setAttribute("fk",new THREE.BufferAttribute(fk,2)); g.setIndex(fi);
      fall=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign({uG:{value:glow}},U),transparent:true,depthWrite:false,side:THREE.DoubleSide,
        vertexShader:"attribute vec2 q; attribute vec2 fk; varying vec2 vQ; varying vec2 vK; void main(){ vQ=q; vK=fk; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:[
          "uniform float uTime; uniform vec3 uG; varying vec2 vQ; varying vec2 vK;",
          "float h(float n){ return fract(sin(n)*43758.5453); }",
          "void main(){ vec3 c; float a; float sd=vK.y;",
          " if(vK.x<.5){ float v=vQ.y; float u=vQ.x;",
          "  float wig=sin(v*7.+sd)*.12+sin(v*15.+sd*2.)*.05;",                               // 물줄기가 벽 따라 살짝 구불
          "  float ww=mix(1.,.45,v); float wet=smoothstep(ww,ww*.35,abs(u-wig*.6))*smoothstep(1.,.93,v);",   // 젖은 띠(아래로 갈수록 넓게)
          "  float cw=mix(.34,.18,v); float du=abs(u-wig); float core=smoothstep(cw,cw*.25,du)*smoothstep(1.,.95,v);",
          "  float fl=fract(v*3.2+uTime*1.9+sd)*.6+fract(v*7.1+uTime*3.3+sd*1.7)*.4; float st=smoothstep(.45,.95,fl);",  // 흘러내리는 물빛 줄무늬
          "  float gl=pow(max(0.,sin(v*26.+uTime*9.+u*4.+sd)),8.);",
          "  float crack=smoothstep(.12,0.,abs(u-wig))*smoothstep(.9,.99,v)*smoothstep(1.,.985,v);",
          "  c=vec3(.05,.06,.09); a=wet*.38;",
          "  vec3 wc=mix(vec3(.62,.82,1.),uG,.2); float rim2=smoothstep(cw*.25,cw,du)*core; c=mix(c,wc*(.75+st*.8)+vec3(1.)*gl*.8+vec3(.9,.97,1.)*rim2*.5,core); a=max(a,core*(.72+st*.25+gl*.3));",
          "  c=mix(c,vec3(.02),crack); a=max(a,crack*.85);",
          "  a*=smoothstep(0.,.03,v);",
          " } else { float L=length(vQ); if(L>1.) discard;",
          "  float r1=fract(uTime*.9+sd), r2=fract(uTime*.9+sd+.5);",
          "  float ring=smoothstep(.07,0.,abs(L-r1*.95))*(1.-r1)+smoothstep(.07,0.,abs(L-r2*.95))*(1.-r2);",   // 퍼지는 물결
          "  float an=atan(vQ.y,vQ.x); float fo=smoothstep(.38,.1,L+.06*sin(an*5.+uTime*6.+sd))*(.6+.4*sin(an*9.-uTime*8.));",   // 떨어지는 자리 물거품
          "  float pool=smoothstep(1.,.6,L);",
          "  c=vec3(.05,.07,.11)+vec3(.8,.92,1.)*(ring*.9+fo*.9); a=pool*.4+ring*.45+fo*.55;",
          " }",
          " gl_FragColor=vec4(c,clamp(a,0.,.92)); }"].join("\n")}));
      fall.frustumCulled=false; fall.renderOrder=2; fall.userData.noLod=true; fall.userData.noOutline=true; scene.add(fall); 
      /* v248: 물줄기 바닥에 하얀 물안개가 낮게 피어오름 — 물이 떨어지는 자리에서 뭉게뭉게 부풀며 바닥을 따라 퍼지다 사라짐. Points 1개(+1). */
      const MP=ECO()?7:(HIGH()?14:10), NM=falls.length*MP, mp=new Float32Array(NM*3), ms=new Float32Array(NM*4);
      falls.forEach((f,i)=>{ const L0=L[i]; let ox=0, oz=0; if(L0.n) oz=1; else ox=-L0.s;              /* 벽에서 방 안쪽 방향 */
        for(let k=0;k<MP;k++){ const o=i*MP+k; mp.set([f.x,0,f.z],o*3); ms.set([k/MP+r()*.08,r()*6.283,ox,oz],o*4); } });
      const mg=new THREE.BufferGeometry(); mg.setAttribute("position",new THREE.BufferAttribute(mp,3)); mg.setAttribute("s",new THREE.BufferAttribute(ms,4));
      mist=new THREE.Points(mg,new THREE.ShaderMaterial({uniforms:Object.assign({uH:{value:800},uG:{value:glow}},U),transparent:true,depthWrite:false,
        vertexShader:[
          "attribute vec4 s; uniform float uTime; uniform float uH; varying float vA; varying float vR;",
          "void main(){ vec3 p=position; float ph=fract(uTime*.16+s.x);",
          " float an=s.y+sin(uTime*.3+s.y)*.4; vec2 rd=vec2(cos(an),sin(an))*.6+s.zw*.75;",
          " float spread=.3+ph*2.6; p.x+=rd.x*spread*.7; p.z+=rd.y*spread*.7;",              // 둘레로 퍼짐
          " p.y=.2+ph*1.35+sin(uTime*.7+s.y*3.)*.08;",                                         // 낮게 피어오름
          " vA=smoothstep(0.,.18,ph)*smoothstep(1.,.55,ph); vR=s.y;",
          " vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(1.4+ph*3.)*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }"].join("\n"),
        fragmentShader:[
          "uniform vec3 uG; uniform float uTime; varying float vA; varying float vR;",
          "void main(){ vec2 q=gl_PointCoord-.5; float d=length(q); float an=atan(q.y,q.x);",
          " float edge=.5-.07*(.5+.5*sin(an*3.+vR*5.+uTime*.6))-.04*sin(an*5.-vR);",           // 뭉게구름 가장자리
          " float a=smoothstep(edge,edge*.15,d); a=a*(.55+.45*a)*vA*.62; if(a<.01) discard;",
          " vec3 c=mix(vec3(.93,.97,1.),uG,.1)*(1.05-q.y*.2);",
          " gl_FragColor=vec4(c,a); }"].join("\n")}));
      mist.frustumCulled=false; mist.renderOrder=3; mist.userData.noLod=true; mist.userData.noOutline=true; scene.add(mist); }
    /* ③ 먼지 알갱이 */
    const m=ECO()?36:(HIGH()?80:54), fp=new Float32Array(m*3), fs=new Float32Array(m*4);
    for(let i=0;i<m;i++){ fp.set([cx+(r()*2-1)*(DG_W/2-1.5),0,cz+(r()*2-1)*(DG_D/2-2)],i*3); fs.set([r(),r(),r(),r()],i*4); }
    const fg=new THREE.BufferGeometry(); fg.setAttribute("position",new THREE.BufferAttribute(fp,3)); fg.setAttribute("s",new THREE.BufferAttribute(fs,4));
    const dc=glow.clone().lerp(new THREE.Color(1,.92,.75),.6);
    dust=new THREE.Points(fg,new THREE.ShaderMaterial({uniforms:Object.assign({uH:{value:800},uC:{value:dc}},U),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:[
        "attribute vec4 s; uniform float uTime; uniform float uH; varying float vA;",
        "void main(){ vec3 p=position; float sp=.18+s.w*.22; float y=mod(s.z*9.-uTime*sp,9.); p.y=.3+y; p.x+=sin(uTime*.37+s.x*40.)*.8; p.z+=cos(uTime*.29+s.y*40.)*.8;",
        " vA=smoothstep(0.,1.,y)*smoothstep(9.,7.,y)*(.45+.55*pow(.5+.5*sin(uTime*(1.5+s.x*2.)+s.y*30.),3.));",
        " vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(.13+s.x*.1)*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z); }"].join("\n"),
      fragmentShader:"uniform vec3 uC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); a*=a; gl_FragColor=vec4(uC*a*vA*1.2,1.); }"}));
    dust.frustumCulled=false; dust.renderOrder=7; dust.userData.noLod=true; scene.add(dust); }
  XTICK.push(dt=>{ const on=typeof DG!=="undefined"&&DG.on&&DG.grp&&DG.plan;
    if(!on){ if(grp) clear(); return; }
    if(grp!==DG.grp) build();
    if(pud){ const pu=pud.material.uniforms; pu.uCam.value.copy(camera.position); const T=DG.torches||[]; const L=[]; for(const t of T){ if(!t.position) continue; const d=Math.abs(t.position.z-P.z)+Math.abs(t.position.x-P.x)*.3; L.push([d,t]); } L.sort((a,b)=>a[0]-b[0]); const k=Math.min(8,L.length); for(let i=0;i<k;i++){ L[i][1].getWorldPosition(pu.uT.value[i]); pu.uT.value[i].y+=.62; } pu.uTn.value=k; }
    const H=renderer.domElement.height; if(drp) drp.material.uniforms.uH.value=H; if(mist) mist.material.uniforms.uH.value=H; if(dust) dust.material.uniforms.uH.value=H;
    /* 가까운 물방울이 웅덩이에 닿는 순간 「똑」(작게, 1.2초에 한 번까지) */
    sndT-=dt||0; if(sndT<=0&&drops.length){ const tt=TIME.value; for(const d of drops){ const P=PER(d.k), ph=(tt/P+d.ph)%1; if(ph>.3&&ph<.36&&Math.hypot(d.x-P_x(),d.z-P_z())<9){ try{ tone(1700+d.k*90,.05,"sine",0,.025); setTimeout(()=>tone(2300+d.k*60,.03,"sine",0,.015),45); }catch(e){} sndT=1.2; break; } } } });
  /* v246: 물줄기 가까이 가면 「졸졸」 — 짧은 물방울 소리(음이 휙 올라가는 사인파)가 불규칙하게 + 가끔 작게 「쏴」(걸러진 바람 소리). 10m 안에서만, 가까울수록 크게. 코드 합성음. */
  function bubble(f,v){ if(!soundOn||!actx) return; audioWake(); const t=actx.currentTime, o=actx.createOscillator(), g=actx.createGain(); o.type="sine";
    o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*(1.7+Math.random()*.6),t+.045); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+.06);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t+.08); }
  function hiss(v){ if(!soundOn||!actx) return; audioWake(); if(!nbuf){ const n=Math.floor(actx.sampleRate*.5); nbuf=actx.createBuffer(1,n,actx.sampleRate); const d=nbuf.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; }
    const t=actx.currentTime, src=actx.createBufferSource(), bp=actx.createBiquadFilter(), g=actx.createGain(); src.buffer=nbuf; bp.type="bandpass"; bp.frequency.value=1400+Math.random()*900; bp.Q.value=1.4;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.12); g.gain.exponentialRampToValueAtTime(.0001,t+.48); src.connect(bp).connect(g).connect(actx.destination); src.start(t,Math.random()*.1); src.stop(t+.5); }
  XTICK.push(dt=>{ if(!falls.length||!soundOn||!actx||typeof DG==="undefined"||!DG.on) return; let dn=1e9; for(const f of falls){ const d=Math.hypot(f.x-P.x,f.z-P.z); if(d<dn) dn=d; }
    if(dn>10) return; const c=1-dn/10, k=c*c; gurT-=dt||0; hisT-=dt||0;
    if(gurT<=0){ gurT=.07+Math.random()*.16; try{ bubble(380+Math.random()*520,.004+.03*k); if(Math.random()<.35) setTimeout(()=>bubble(600+Math.random()*500,.003+.02*k),25+Math.random()*40); }catch(e){} }
    if(hisT<=0){ hisT=.42+Math.random()*.3; try{ hiss(.003+.016*k); }catch(e){} } });
  function P_x(){ return P.x; } function P_z(){ return P.z; }
  return {clear,get n(){ return drops.length; },get drops(){ return drops; },get falls(){ return falls; }};
})();
</script>
