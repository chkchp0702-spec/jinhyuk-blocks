<script>
/* ================= v203: 호숫가·연못가 파도가 밀려왔다 빠지는 젖은 모래 띠 =================
   땅 위 둥근 물(호수·연못·신전 못)마다 물가 바깥에
   ① 물에 젖어 살짝 어두운 띠(모래·눈이 촉촉해 보임),
   ② 몇 초마다 얇은 물막이 땅 위로 쓱 밀려 올라왔다가 천천히 빠지고(하늘빛 윤기),
   ③ 밀려온 물 끝에 하얀 거품 줄이 구불구불 따라감.
   모든 물가를 묶어 그리기 호출 1개(PointLight 없음). 분수·우물·높은 받침 위 물·네모 강은 건너뜀. 모습만 — 낚시·물 규칙 그대로. */
const SHORE=(()=>{ let mesh=null, sig="", t=99, last=[];
  const U=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]); U.time=TIME; U.day=WATER.uniforms.day; U.shallow=WATER.uniforms.shallow;
  const MAT=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:THREE.DoubleSide,
    vertexShader:`attribute float s; attribute float sd; varying float vS; varying float vSd; varying vec2 vP;
#include <fog_pars_vertex>
      void main(){ vS=s; vSd=sd; vP=position.xz; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
      }`,
    fragmentShader:`uniform float time,day; uniform vec3 shallow; varying float vS; varying float vSd; varying vec2 vP;
#include <fog_pars_fragment>
      float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      void main(){ float s=vS, n=vn(vP*.9+vSd*3.1), n2=vn(vP*3.3-vec2(time*.35,time*.2));
        float ph=fract(time*.085+vSd); float up=smoothstep(0.,.28,ph)*(1.-smoothstep(.28,.97,ph));   // 쓱 밀려왔다 천천히 빠짐
        float reach=.16+up*(.36+.26*n);
        float damp=1.-smoothstep(.22,.62+.14*n,s);                         // 늘 젖어 있는 띠
        float sheet=(1.-smoothstep(reach-.05,reach,s))*step(.12,s);          // 밀려온 얇은 물막
        float foam=exp(-pow((s-reach)/.028,2.))*smoothstep(.03,.18,up)*(.55+.45*smoothstep(.25,.65,n2));
        float trail=exp(-pow((s-reach-.05)/.05,2.))*smoothstep(.5,.3,ph)*smoothstep(.0,.2,ph)*.35; // 빠질 때 남는 거품 자국
        vec3 c=vec3(.04,.05,.07); float a=.21*damp;
        vec3 sh=shallow*(.35+.65*day)+vec3(.25,.3,.35)*day*(.5+.5*n2);
        c=mix(c,sh,clamp(sheet*.75,0.,1.)); a=max(a,sheet*(.32+.1*n2));
        float fw=clamp(foam+trail,0.,1.); c=mix(c,vec3(.95,.98,1.)*(.45+.55*day),fw); a=max(a,fw*.8);
        a*=1.-smoothstep(.86,1.,s);
        gl_FragColor=vec4(c,a);
#include <fog_fragment>
      }`});
  function scan(){ const L=[]; const v=new THREE.Vector3(), sc=new THREE.Vector3();
    try{ scene.updateMatrixWorld(); scene.traverse(o=>{ if(!o.isMesh||(o.material!==WATER&&o.material!==M.water)||o.geometry.type!=="CircleGeometry") return;
      if(o.geometry.attributes.sq) return; o.getWorldPosition(v); o.getWorldScale(sc); const r=o.geometry.parameters.radius*Math.max(sc.x,sc.z);
      if(r<4||r>10.5) return;                                  // 분수(3.6)·우물·큰 받침 연못(12)은 건너뜀
      if(o.parent&&o.parent.children.some(c=>c!==o&&c.isMesh&&c.geometry&&c.geometry.type==="CylinderGeometry"&&c.geometry.parameters.radiusTop>=r*.95)) return; // 테두리 있는 못
      L.push([v.x,v.y,v.z,r]); }); }catch(e){ console.warn(e); }
    return L; }
  function build(L){ if(mesh){ scene.remove(mesh); mesh.geometry.dispose(); mesh=null; } if(!L.length) return;
    const SEG=48, R0=.94, R1=1.3; const pos=[], s=[], sd=[], idx=[];
    L.forEach((p,k)=>{ const base=pos.length/3, seed=((p[0]*12.9898+p[2]*78.233)%1+1)%1;
      for(let i=0;i<=SEG;i++){ const a=i/SEG*Math.PI*2, cx=Math.cos(a), cz=Math.sin(a);
        for(let j=0;j<3;j++){ const f=j/2, rr=p[3]*(R0+(R1-R0)*f); pos.push(p[0]+cx*rr,p[1]-.012,p[2]+cz*rr); s.push(f); sd.push(seed); } }
      for(let i=0;i<SEG;i++) for(let j=0;j<2;j++){ const a=base+i*3+j, b=a+3; idx.push(a,b,a+1,b,b+1,a+1); } });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("s",new THREE.Float32BufferAttribute(s,1)); g.setAttribute("sd",new THREE.Float32BufferAttribute(sd,1)); g.setIndex(idx); g.computeBoundingSphere();
    mesh=new THREE.Mesh(g,MAT); mesh.renderOrder=-1; scene.add(mesh); }
  XTICK.push(dt=>{ t+=dt; if(t<4) return; t=0;
    const L=(typeof DG!=="undefined"&&DG.on)?[]:scan(); last=L; const k=L.length+":"+L.map(p=>p[0].toFixed(0)+","+p[2].toFixed(0)).join(";");
    if(k!==sig){ sig=k; build(L); } });
  return {get mesh(){ return mesh; }, lakes(){ return last; }, rebuild(){ t=99; sig=""; }};
})();
</script>
