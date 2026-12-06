<script>
/* ================= v223: 해 뜰 때·질 때 산 능선 금빛 테두리 + 긴 노을 띠 구름 =================
   - 먼 산(HORIZON) 꼭대기 능선을 따라 가느다란 금빛 테두리가 빛남 — 해 쪽 산은 진하게, 반대쪽은 은은한 분홍빛.
   - 지평선 바로 위 하늘에 옆으로 길게 늘어진 노을 띠 구름(여러 겹) — 해 쪽은 금빛·주황, 반대쪽은 보랏빛 분홍.
     아래 가장자리가 햇빛을 받아 더 밝음. 천천히 옆으로 흘러감.
   - 셰이더 몇 줄만 → 그리기 호출·폴리곤 그대로. PointLight 없음. 노을 시간(하루 8분 중 약 1분)에만 보임.
   - 미궁·집 안(구름 꺼짐)에선 끔, 비·폭풍 날엔 약하게. 모습만(시간·날씨·규칙 그대로). SUNBAND.force=0~1 시험용. */
const SUNBAND=(()=>{ const U=skyMat.uniforms; U.sbS={value:0}; U.sbG={value:0};
  const fs=skyMat.fragmentShader, END="gl_FragColor=vec4(c,1.); }"; const at=fs.lastIndexOf(END);
  if(at>0&&fs.indexOf("float vn(")>0){
    const f2=fs.slice(0,at).replace("uniform float cOn,","uniform float sbS,sbG; uniform float cOn,");
    skyMat.fragmentShader=f2+`
  if(sbS>.001 && vP.y>-.03 && vP.y<.34){ vec3 vd=normalize(vP);
    vec2 hd=normalize(vd.xz+vec2(.00001)); vec2 sh=normalize(sunDir.xz+vec2(.00001)); float fs=dot(hd,sh)*.5+.5;
    float y=vd.y; float u=hd.x*2.6+hd.y*1.7; float v=hd.y*2.2-hd.x*.9; float b1=vn(vec2(u*1.6+time*.006,y*34.0+v*3.0)); float b2=vn(vec2(u*4.2-time*.009,y*64.0+3.1+v*5.0)); float b3=vn(vec2(u*.8+1.7,y*9.0+v*2.0));
    float st=smoothstep(.50,.78,b1*.62+b2*.38)*smoothstep(.25,.6,b3);
    st*=smoothstep(.012,.05,y)*(1.-smoothstep(.13+.08*b3,.30,y));
    float lo=smoothstep(.62,.40,b1*.62+b2*.38+(y-.06)*1.5)*.5+.5;   // 띠 아래쪽 가장자리가 해를 받아 밝음
    vec3 far=vec3(.62,.38,.58), near=vec3(1.0,.62,.34), hot=vec3(1.0,.86,.55);
    vec3 bc=mix(far,near,smoothstep(.2,.95,fs)); bc=mix(bc,hot,pow(fs,6.)*lo*.8);
    bc*=mix(.75,1.15,lo);
    c=mix(c,bc,clamp(st*sbS*(.55+.35*fs),0.,1.)); }
  `+END+fs.slice(at+END.length);
    skyMat.needsUpdate=true; }
  /* 먼 산 능선 금빛 테두리 — 꼭대기 표시(tp) 속성을 더하고 셰이더 끝에 몇 줄 */
  try{ const hm=HORIZON.mesh, g=hm.geometry, n=g.attributes.position.count, ht=g.attributes.ht.array, tp=new Float32Array(n);
    for(let i=0;i<n;i++) tp[i]=ht[i]>0?1:0; g.setAttribute("tp",new THREE.BufferAttribute(tp,1));
    const m=hm.material; m.uniforms.sbG=U.sbG;
    m.vertexShader=m.vertexShader.replace("attribute float ht;","attribute float ht; attribute float tp; varying float vT;").replace("vL=lay;","vL=lay; vT=tp;");
    m.fragmentShader=m.fragmentShader.replace("uniform float dense;","uniform float dense; uniform float sbG; varying float vT;")
      .replace("gl_FragColor=vec4(c,1.0); }",`if(sbG>.001){ float rr=smoothstep(.955,.995,vT); float ww=smoothstep(.86,.995,vT); vec3 gc=mix(vec3(1.0,.55,.62),vec3(1.0,.80,.42),smoothstep(.35,.9,face));
        float k=sbG*(.25+.75*pow(face,1.5))*(1.0-vL*.35); c=mix(c,gc*(.9+.4*face),clamp(rr*k*1.05,0.0,1.0)); c+=gc*ww*k*.16; }
      gl_FragColor=vec4(c,1.0); }`);
    m.needsUpdate=true; }catch(e){ console.warn(e); }
  let cur=0;
  function tick(dt){ if(!started) return; let tgt=0; const on=U.cOn&&U.cOn.value>.3;
    if(on){ const L=typeof DAY!=="undefined"?DAY.len:480, el=Math.sin(((Date.now()/1000)%L)/L*Math.PI*2);
      tgt=Math.max(0,1-Math.abs(el+.02)*3.4)*(el>-.24?1:0);
      const w=typeof WEATHER!=="undefined"?WEATHER.type:"clear"; tgt*=w==="storm"||w==="blizzard"?.2:w==="rain"||w==="snow"?.5:1; }
    if(SUNBAND.force!=null&&on) tgt=SUNBAND.force;
    cur+=(tgt-cur)*Math.min(1,dt*1.2); if(cur<.002&&tgt===0) cur=0; U.sbS.value=cur; U.sbG.value=HORIZON.mesh.visible?cur:0; }
  XTICK.push(tick);
  return {tick,force:null,U};
})();
</script>
