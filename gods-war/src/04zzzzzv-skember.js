<script>
/* ================= v266: 기술에 맞은 괴물 몸에 속성 색 잔불 1초 =================
   - 기술(useSkill)로 맞은 괴물은 약 1초 동안 몸 둘레에 기술 색에 맞는 조각이 남음 →
     불(주황·빨강) = 불씨가 톡톡 위로 날아오르며 깜박 / 얼음(하늘·파랑) = 서리 조각이 반짝이며 흩어져 떨어짐 /
     빛·번개(하양·연노랑) = 금빛 별 불꽃이 지직지직 튐.
   - 그리기: 점 묶음 Points 1개(잔불 있을 때만). 조각마다 짙은 테두리 → 밝은 눈밭에서도 또렷.
   - 모습만 — 피해·시간·규칙 그대로(damageMob 은 원래대로 부르고 "누가 기술에 맞았나"만 기록). PointLight 없음. */
const SKEMB=(()=>{ const N=110; let pts=null, U=null, col=null, dashCol=null, dashUntil=0, orbCol=null;
  const pos=new Float32Array(N*3), al=new Float32Array(N), sz=new Float32Array(N), kd=new Float32Array(N), cl=new Float32Array(N*3);
  const D=[]; for(let i=0;i<N;i++) D.push({t:9,dur:.7,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.3,k:0,ph:0});
  const tc=new THREE.Color(), ICE=new THREE.Color(0x4fb8ff), hsl={h:0,s:0,l:0};
  function kindOf(c){ tc.setHex(c); tc.getHSL(hsl); if(hsl.s>.45&&(hsl.h<.12||hsl.h>.95)) return 0; if(hsl.h>.47&&hsl.h<.72&&hsl.s>.3) return 1; return 2; }
  function build(){ const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("tal",new THREE.BufferAttribute(al,1)); g.setAttribute("tsz",new THREE.BufferAttribute(sz,1));
    g.setAttribute("tkd",new THREE.BufferAttribute(kd,1)); g.setAttribute("tcl",new THREE.BufferAttribute(cl,3));
    U={uH:{value:800}};
    pts=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,toneMapped:false,
      vertexShader:"uniform float uH; attribute float tal, tsz, tkd; attribute vec3 tcl; varying float vA, vK; varying vec3 vC; void main(){ vA=tal; vK=tkd; vC=tcl; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=tal<.01?0.:clamp(tsz*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z),14.,84.); }",
      fragmentShader:[ "varying float vA, vK; varying vec3 vC;",
        "void main(){ vec2 q=gl_PointCoord-.5; float d, din; vec3 c;",
        " if(vK<.5){ d=length(q)-.3; din=length(q)-.17;",                                   /* 불씨: 노란 심 → 기술 색 → 짙은 빨강 테두리 */
        "   c=mix(vec3(1.,.97,.75),vC,smoothstep(.04,.2,length(q))); c=mix(c,vec3(.45,.06,.02),smoothstep(-.06,0.,d)*.8); }",
        " else if(vK<1.5){ d=(abs(q.x)*1.6+abs(q.y))-.4; din=(abs(q.x)*1.6+abs(q.y))-.24;",  /* 서리 조각: 마름모 */
        "   c=mix(vec3(.95,1.,1.),vC,smoothstep(0.,.3,abs(q.x)*1.6+abs(q.y))); c=mix(c,vec3(.05,.2,.5),smoothstep(-.07,0.,d)*.85); }",
        " else { float a=abs(q.x), b=abs(q.y); d=min(a*4.+b,b*4.+a)*.62-.32; din=length(q)-.1;",  /* 빛 별: 십자 반짝 */
        "   c=mix(vec3(1.),mix(vC,vec3(1.,.82,.3),.55),smoothstep(.03,.18,length(q))); c=mix(c,vec3(.5,.3,.02),smoothstep(-.05,0.,d)*.7); }",
        " float o=smoothstep(.02,-.02,d)*vA; if(o<.03) discard; gl_FragColor=vec4(c,o); }"].join("\n")}));
    pts.renderOrder=7; pts.frustumCulled=false; pts.userData.noOutline=true; pts.userData.noLod=true; pts.userData.cullR=-1; pts.visible=false; scene.add(pts); }
  function top(m){ if(m._tTop) return m._tTop; let h=2.2; try{ const bb=new THREE.Box3().setFromObject(m.mesh); if(isFinite(bb.max.y)) h=Math.max(.9,Math.min(9,bb.max.y-m.mesh.position.y)); }catch(e){} m._tTop=h; return h; }
  const live=[];
  function mark(m,c){ if(!m||!m.mesh) return; m._emb={t:1.05,c,k:kindOf(c),sw:0}; if(live.indexOf(m)<0){ if(live.length>=6) live.shift(); live.push(m); } }
  /* 기술 쓰는 동안 맞은 괴물만 기록 */
  if(typeof useSkill==="function"){ const _us=useSkill; useSkill=function(i){ let S=null; try{ S=RM().skills[typeof skSlot==="function"?skSlot(i||0):(i||0)]; }catch(e){}
    col=S?S.color:null; if(S&&S.type==="orbit") orbCol=S.color; if(S&&S.type==="dash"){ dashCol=S.color; dashUntil=performance.now()+650; }
    try{ return _us.apply(this,arguments); } finally { col=null; } }; }
  if(typeof damageMob==="function"){ const _dm=damageMob; damageMob=function(m){ const c=col!=null?col:(dashCol!=null&&performance.now()<dashUntil?dashCol:(orbCol!=null&&P.orbitT>0?orbCol:null));
    if(c!=null) try{ mark(m,c); }catch(e){} return _dm.apply(this,arguments); }; }
  let di=0;
  XTICK.push(dt=>{ dt=dt||.016;
    if(!pts) build();
    const hi=(typeof HIGH==="function"&&HIGH()), eco=(typeof ECO==="function"&&ECO()), gap=hi&&!eco?.04:.065;
    for(let j=live.length-1;j>=0;j--){ const m=live[j], e=m._emb;
      if(!e||e.t<=0||!m.mesh||!m.mesh.parent){ live.splice(j,1); continue; } e.t-=dt;
      if((m.x-P.x)*(m.x-P.x)+(m.z-P.z)*(m.z-P.z)>45*45) continue;
      e.sw-=dt; while(e.sw<=0){ e.sw+=gap*(e.k===2?.8:1);
        const s=m.scale||1, h=top(m)*(m.mesh.scale.y/(m.scale||1)||1), a=Math.random()*6.283, r=(.25+Math.random()*.4)*Math.min(2.5,s);
        const q=D[di]; di=(di+1)%N; q.t=0; q.k=e.k; q.ph=Math.random()*6.283;
        q.x=m.x+Math.cos(a)*r; q.z=m.z+Math.sin(a)*r; q.y=m.mesh.position.y+h*(.2+Math.random()*.75);
        const sc=1.7*Math.max(.8,Math.min(1.6,.6+s*.2));
        if(e.k===0){ q.dur=.55+Math.random()*.35; q.s=(.5+Math.random()*.3)*sc; q.vx=Math.cos(a)*.5; q.vz=Math.sin(a)*.5; q.vy=1.6+Math.random()*1.4; }
        else if(e.k===1){ q.dur=.6+Math.random()*.3; q.s=(.52+Math.random()*.26)*sc; q.vx=Math.cos(a)*1.4; q.vz=Math.sin(a)*1.4; q.vy=1.2+Math.random()*1.2; }
        else { q.dur=.28+Math.random()*.2; q.s=(.62+Math.random()*.3)*sc; q.vx=Math.cos(a)*2; q.vz=Math.sin(a)*2; q.vy=(Math.random()-.3)*2.5; }
        tc.setHex(e.c); if(e.k===1){ tc.getHSL(hsl); if(hsl.l>.75) tc.lerp(ICE,.4); } const ii=(di+N-1)%N; cl[ii*3]=tc.r; cl[ii*3+1]=tc.g; cl[ii*3+2]=tc.b; kd[ii]=e.k; } }
    let any=false;
    for(let i=0;i<N;i++){ const q=D[i]; if(q.t>=q.dur){ al[i]=0; continue; } q.t+=dt; any=true; const k=q.t/q.dur;
      if(q.k===0){ q.vy+=1.5*dt; q.vx*=1-dt*2; q.vz*=1-dt*2; }
      else if(q.k===1){ q.vy-=5.5*dt; q.vx*=1-dt*3; q.vz*=1-dt*3; }
      else { q.vx*=1-dt*6; q.vz*=1-dt*6; q.vy*=1-dt*6; }
      q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt;
      pos[i*3]=q.x; pos[i*3+1]=q.y; pos[i*3+2]=q.z;
      let a=Math.min(1,k*8)*(1-Math.max(0,(k-.6)/.4));
      if(q.k===0) a*=.75+.25*Math.sin(q.t*38+q.ph);                 /* 불씨 깜박 */
      else if(q.k===1) a*=.8+.2*Math.sin(q.t*22+q.ph);               /* 서리 반짝 */
      else a*=Math.sin(q.t*55+q.ph)>-.3?1:.25;                        /* 번개 지직 */
      al[i]=Math.max(0,a); sz[i]=q.s*(q.k===0?1-k*.55:q.k===1?1-k*.2:1+.3*Math.sin(q.t*40+q.ph)); }
    pts.visible=any; if(!any) return;
    U.uH.value=renderer.domElement.height;
    const A=pts.geometry.attributes; A.position.needsUpdate=true; A.tal.needsUpdate=true; A.tsz.needsUpdate=true; A.tkd.needsUpdate=true; A.tcl.needsUpdate=true; });
  return {get pts(){ return pts; }, mark};
})();
</script>
