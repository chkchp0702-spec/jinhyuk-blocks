<script>
/* ================= v311 그래픽: 끌어당기는 기술에 맞은 괴물 — 발밑에서 손이 움켜쥠 =================
   하데스의 손·나가의 올가미처럼 끌어당기는(pull) 기술에 맞은 괴물(m.grasp>0) 발밑 땅에서
   검은 손가락 다섯 개가 바깥에서 안쪽으로 오므라들며 움켜쥠 — 짙은 몸 + 기술 색 빛 테두리(밝은 눈밭·어두운 곳 모두 보이게).
   그리기: 모든 괴물 것을 땅에 붙은 네모 판 묶음 Mesh 1개(최대 24개) — 움켜쥔 괴물이 없으면 안 그림. 모습만 — 끌어당김·데미지 규칙 그대로. */
const GRASP=(()=>{ if(typeof THREE==="undefined") return {};
  const N=24, T=1.25, _B=new THREE.Box3(); let mesh=null, pos, uv, gg, cc;
  function init(){ const g=new THREE.BufferGeometry(); pos=new Float32Array(N*4*3); uv=new Float32Array(N*4*2); gg=new Float32Array(N*4*2); cc=new Float32Array(N*4*3); const idx=[];
    for(let i=0;i<N;i++){ const b=i*4; uv.set([-1,-1, 1,-1, 1,1, -1,1],i*8); idx.push(b,b+1,b+2,b,b+2,b+3); }
    g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("uv",new THREE.BufferAttribute(uv,2)); g.setAttribute("gq",new THREE.BufferAttribute(gg,2)); g.setAttribute("cl",new THREE.BufferAttribute(cc,3)); g.setIndex(idx);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
      vertexShader:"attribute vec2 gq; attribute vec3 cl; varying vec2 vU; varying vec2 vG; varying vec3 vC; void main(){ vU=uv; vG=gq; vC=cl; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      /* 손가락 하나 = 마디 2개(바깥 → 마디 → 손끝), g(쥐는 정도)가 커질수록 손끝이 가운데로 오므라듦. 바닥엔 짙은 그림자 원 */
      fragmentShader:"varying vec2 vU; varying vec2 vG; varying vec3 vC; float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }"+
        "void main(){ vec2 p=vU; float g=vG.x, al=vG.y; float r=length(p); float d=9.;"+
        "for(int i=0;i<5;i++){ float a=float(i)*1.2566+vG.x*.0+.3; float b0=a, b1=a+.18*g, b2=a+.42*g; vec2 A=vec2(cos(b0),sin(b0))*.96; vec2 B=vec2(cos(b1),sin(b1))*mix(.78,.6,g); vec2 C=vec2(cos(b2),sin(b2))*mix(.66,.22,g);"+
        " float w1=seg(p,A,B)-.15, w2=seg(p,B,C)-mix(.12,.075,smoothstep(.0,1.,dot(p-B,C-B)/max(.001,dot(C-B,C-B)))); d=min(d,min(w1,w2)); }"+
        "float sh=smoothstep(1.,.35,r)*.42; float body=smoothstep(.02,-.02,d); float rim=smoothstep(.07,.0,abs(d+.005))*(1.-body*.6);"+
        "vec3 dark=mix(vec3(.05,.02,.08),vC*.25,.5); vec3 col=mix(vec3(.02,.0,.04),dark,body); col=mix(col,vC*1.35+.15,rim*.9);"+
        "float a=max(sh*(1.-body),max(body*.95,rim)); if(a<.01) discard; gl_FragColor=vec4(col,a*al); }"});
    mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=3; mesh.userData.noOutline=true; mesh.userData.noLod=true; mesh.visible=false; scene.add(mesh); }
  function tick(dt){ if(typeof mobs==="undefined"||typeof P==="undefined") return;
    let k=0;
    for(const m of mobs){ if(!(m.grasp>0)) continue; m.grasp-=dt; if(m.grasp<=0||!m.mesh||!m.mesh.visible||k>=N) continue; if(Math.hypot(m.x-P.x,m.z-P.z)>40) continue; if(!mesh) init();
      const age=T-m.grasp, g=Math.min(1,age/.38), close=1-Math.pow(1-g,3), al=Math.min(1,age*7)*Math.min(1,m.grasp*3.2);
      if(!(m._gsR>0)||age<.06){ try{ _B.setFromObject(m.mesh); m._gsR=Math.max(1.3,Math.min(4.2,Math.max(_B.max.x-_B.min.x,_B.max.z-_B.min.z)*.5*1.5+.45)); }catch(e){ m._gsR=1.6; } }   // 몸 둘레보다 넓게 — 위에서 봐도 손가락이 몸 밖으로 보이게
      const R=m._gsR, y=(typeof hAt==="function"?hAt(m.x,m.z):m.mesh.position.y)+.14, c=new THREE.Color(m.graspC||0x9a6aff);
      const sp=.55*close, cs=Math.cos(sp+m.x), sn=Math.sin(sp+m.x);   // 쥐면서 살짝 비틀림
      const C4=[[-1,-1],[1,-1],[1,1],[-1,1]];
      for(let j=0;j<4;j++){ const u=C4[j][0]*R, v=C4[j][1]*R, o=(k*4+j);
        pos[o*3]=m.x+u*cs-v*sn; pos[o*3+1]=y; pos[o*3+2]=m.z+u*sn+v*cs; gg[o*2]=close; gg[o*2+1]=al; cc[o*3]=c.r; cc[o*3+1]=c.g; cc[o*3+2]=c.b; }
      k++; }
    if(!mesh) return;
    for(let o=k*4;o<N*4;o++) gg[o*2+1]=0;
    mesh.visible=k>0; if(!k) return; mesh.geometry.setDrawRange(0,k*6);
    const G=mesh.geometry; G.attributes.position.needsUpdate=true; G.attributes.gq.needsUpdate=true; G.attributes.cl.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){} });
  return {mesh:()=>mesh, T};
})();
</script>
