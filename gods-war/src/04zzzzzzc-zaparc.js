<script>
/* ================= v305 그래픽: 번개 기술에 맞은 괴물 몸에 찌릿찌릿 번개 줄기 =================
   천둥의 망치·번개 낙하·인드라·제우스의 심판처럼 번개 기술에 맞은 괴물(m.shock>0)은 몸이 노랑·하늘빛으로 파박 깜박이고(04-game.js tickMobs),
   몸 둘레에 꺾인 번개 줄기 2~3가닥이 매 순간 새로 생겼다 사라짐(빛 점을 촘촘히 이은 줄기).
   그리기: 모든 괴물 것을 Points 1개(점 최대 600개)로 — 번개 맞은 괴물이 없으면 안 그림. 모습만 — 데미지·멈춤 규칙 그대로. */
const ZAPARC=(()=>{ if(typeof THREE==="undefined") return {};
  const N=600; let pts=null, pos, col, al, sz, flip=0;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*3); col=new Float32Array(N*3); al=new Float32Array(N); sz=new Float32Array(N);
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.setAttribute("a",new THREE.BufferAttribute(al,1)); g.setAttribute("s",new THREE.BufferAttribute(sz,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},
      vertexShader:"attribute vec3 color; attribute float a; attribute float s; uniform float uH; varying vec3 vC; varying float vA; void main(){ vC=color; vA=a; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=a>0.001? s*projectionMatrix[1][1]*uH*.5/max(.5,-mv.z) : 0.; }",
      /* 가운데 흰 심 + 노랑/하늘 빛무리 + 짙은 남색 테두리(밝은 눈밭에서도 보이게) */
      fragmentShader:"varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float core=smoothstep(.45,.0,d); float halo=smoothstep(1.,.5,d); float rim=smoothstep(1.,.8,d)*(1.-smoothstep(.8,.6,d)); vec3 c=mix(vec3(.12,.12,.35),vC,smoothstep(.95,.7,d)); c=mix(c,vec3(1.),core); gl_FragColor=vec4(c,vA*max(halo,rim*.8)); }"});
    pts=new THREE.Points(g,m); pts.frustumCulled=false; pts.renderOrder=6; pts.userData.noOutline=true; pts.userData.noLod=true; pts.visible=false; scene.add(pts); }
  let acc=0;
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    acc+=dt; if(acc<.05&&pts) { if(pts.visible) fade(dt); return; } acc=0;   // 1초에 20번만 새 줄기(번쩍이는 느낌 + 배터리)
    let k=0; const eco=typeof ECO==="function"&&ECO();
    for(const m of mobs){ if(!(m.shock>0)||m.hp<=0||!m.mesh||!m.mesh.visible) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>40) continue;
      if(!pts) init(); const s=(m.scale||1), H=(m.boss?2.6:1.5)*s, R=(m.boss?1.1:.55)*s, y0=m.mesh.position.y;
      const bolts=eco?2:3, str=Math.min(1,m.shock*1.4);
      for(let b=0;b<bolts&&k<N-26;b++){ if(Math.random()<.25) continue;
        let a=Math.random()*6.283, h=Math.random()*H*.5+H*.1, x=m.x+Math.cos(a)*R, z=m.z+Math.sin(a)*R, y=y0+h;
        const steps=18+(Math.random()*8|0), yel=Math.random()<.6;
        for(let i=0;i<steps&&k<N;i++){ const f=i/steps;
          pos[k*3]=x; pos[k*3+1]=y; pos[k*3+2]=z;
          if(yel){ col[k*3]=1; col[k*3+1]=.93; col[k*3+2]=.35; } else { col[k*3]=.45; col[k*3+1]=.85; col[k*3+2]=1; }
          al[k]=str*(1-f*.35); sz[k]=(m.boss?.34:.26)*(1-f*.4)*(i%6===0?1.4:1); k++;
          if(i%3===0) a+=(Math.random()-.5)*1.3; else a+=.06; const rr=R*(.85+Math.random()*.3); x+=(m.x+Math.cos(a)*rr-x)*.5+(Math.random()-.5)*.05*s; z+=(m.z+Math.sin(a)*rr-z)*.5+(Math.random()-.5)*.05*s; y+=(i%3===0?(Math.random()-.4)*.3:(Math.random()-.4)*.06)*s; y=Math.max(y0+.1,Math.min(y0+H,y)); } } }
    if(!pts) return;
    for(let i=k;i<N;i++) al[i]=0;
    pts.visible=k>0; if(!k) return;
    try{ pts.material.uniforms.uH.value=renderer.domElement.height; }catch(e){}
    const G=pts.geometry; G.attributes.position.needsUpdate=true; G.attributes.color.needsUpdate=true; G.attributes.a.needsUpdate=true; G.attributes.s.needsUpdate=true; }
  function fade(dt){ for(let i=0;i<N;i++) if(al[i]>0) al[i]*=.6; pts.geometry.attributes.a.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {pts:()=>pts};
})();
</script>
