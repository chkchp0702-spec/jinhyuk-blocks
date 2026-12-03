<script>
/* v214 그래픽: 물약 마시면 몸 둘레로 초록 거품이 소용돌이치며 보글보글 올라가다 톡 터짐 — 모습만(물약 규칙 그대로)
   HEALFX.play(v64 빛 나선·십자) 를 감싸 거품 점 묶음 1개(그리기 +1, 1.6초 뒤 사라짐)만 더함. PointLight 없음.
   거품은 유리알처럼: 진한 초록 테두리(흰 눈밭에서도 보임) + 옅은 초록 속 + 하얀 반짝 점. 꼭대기 가까이 가면 살짝 커지며 톡 터짐. */
(function(){
  if(typeof HEALFX==="undefined") return;
  function mat(){ return new THREE.ShaderMaterial({uniforms:{sz:{value:renderer.getPixelRatio()*250}},transparent:true,depthWrite:false,
    vertexShader:"attribute vec4 rgba; attribute float bs; varying vec4 vC; uniform float sz; void main(){ vC=rgba; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=sz*bs/-mv.z; gl_Position=projectionMatrix*mv; }",
    fragmentShader:"varying vec4 vC; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p)*2.; if(d>1.) discard;"
      +" float ring=smoothstep(.62,.8,d)*(1.-smoothstep(.9,1.,d));"            // 테두리
      +" vec3 inner=mix(vec3(.55,1.,.7),vec3(.85,1.,.9),d*.6);"
      +" vec3 c=mix(inner,vec3(.04,.45,.2),ring);"
      +" float hl=1.-smoothstep(.0,.16,length(p-vec2(-.17,.17)));"             // 반짝 점(왼쪽 위)
      +" c=mix(c,vec3(1.),hl);"
      +" float a=max(ring*.95,.38*(1.-smoothstep(.75,.95,d)))+hl*.9;"
      +" gl_FragColor=vec4(c,clamp(a,0.,1.)*vC.a); }"}); }
  const _play=HEALFX.play;
  HEALFX.play=function(amount){ _play(amount); try{ bubbles(); }catch(e){} };
  function bubbles(){ if(typeof player==="undefined"||!player) return; const eco=ECO(), N=eco?18:34, H=3.6;
    const geo=new THREE.BufferGeometry(), pos=new Float32Array(N*3), col=new Float32Array(N*4), bs=new Float32Array(N);
    geo.setAttribute("position",new THREE.BufferAttribute(pos,3)); geo.setAttribute("rgba",new THREE.BufferAttribute(col,4)); geo.setAttribute("bs",new THREE.BufferAttribute(bs,1));
    const B=[]; for(let i=0;i<N;i++) B.push({a:Math.random()*6.283,r:.55+Math.random()*.75,s:.35+Math.random()*.75,d:Math.random()*.45,sp:.75+Math.random()*.5,w:Math.random()*6.28});
    const m=new THREE.Points(geo,mat()); m.frustumCulled=false; m.renderOrder=6; m.userData.noOutline=true; scene.add(m);
    let popped=0;
    FX.push({m,t:0,d:1.9,own:true,tick:(f,k)=>{ const T=k*1.9, by=(P.y||0)+hAt(P.x,P.z);
      for(let i=0;i<N;i++){ const b=B[i]; let h=(T-b.d)*b.sp/1.05; let s=b.s, al=1;
        if(h<0||h>1){ col[i*4+3]=0; bs[i]=0; continue; }
        const swirl=b.a+h*5.2+T*1.4, rr=b.r*(1-h*.35)+Math.sin(T*6+b.w)*.08;   // 소용돌이치며 안쪽으로
        pos[i*3]=P.x+Math.cos(swirl)*rr; pos[i*3+1]=by+.25+h*H*(.7+b.s*.3); pos[i*3+2]=P.z+Math.sin(swirl)*rr;
        if(h<.12) s*=h/.12;                        // 뽀글 생겨남
        if(h>.86){ const q=(h-.86)/.14; s*=1+q*.7; al=1-q; }   // 톡 터짐
        bs[i]=s; col[i*4]=1; col[i*4+1]=1; col[i*4+2]=1; col[i*4+3]=al; }
      geo.attributes.position.needsUpdate=true; geo.attributes.rgba.needsUpdate=true; geo.attributes.bs.needsUpdate=true;
      if(k>.35&&popped<3&&Math.random()<.08){ popped++; try{ tone(900+Math.random()*500,.04,"sine",0,.025); }catch(e){} } }});
  }
})();
</script>
