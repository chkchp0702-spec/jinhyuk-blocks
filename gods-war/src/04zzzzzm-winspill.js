<script>
/* ================= v253: 밤 수도 — 집 창문 불빛이 바닥에 노란 네모 빛으로 비침 (모습만, PointLight 없음) =================
   해가 지면 수도 둘레 집(KayKit 집·주막·대장간·교회 등) 앞·옆 바닥에 창문 모양 네모 빛(십자 창살 그림자 4칸)이
   집에서 멀어질수록 넓어지고 옅어지며 은은히 켜짐. 가끔 촛불처럼 살짝 일렁이고, 한두 집은 불이 늦게 켜짐.
   그리기: 모든 집 합쳐 바닥 판 묶음 Mesh 1개 — 밤이고 내가 수도 가까이(110m)일 때만 보임 → 그리기 +1. */
const WINSPILL=(()=>{ if(typeof THREE==="undefined") return {};
  let mesh=null, tries=0; const U={uTime:typeof TIME!=="undefined"?TIME:{value:0},uN:{value:0}};
  function build(){ if(typeof PLACED==="undefined") return null; const Q=[];
    for(const p of PLACED){ if(p.kind!=="house"&&p.kind!=="church") continue; const s=(p.hx&&p.hx.scale)||5.5, r=p.rot||0, c=Math.cos(r), sn=Math.sin(r);
      const ph=Math.random(); const add=(lx,lz,dx,dz,w,l)=>{ // 바닥 네모: 창 자리(lx,lz) 에서 바깥쪽(dx,dz) 으로 l 만큼
        const wx=p.x+lx*c+lz*sn, wz=p.z-lx*sn+lz*c, ox=dx*c+dz*sn, oz=-dx*sn+dz*c; Q.push({x:wx,z:wz,ox,oz,w,l,ph}); };
      const f=p.kind==="church"?.62:.55;
      add(-.26*s,f*s,0,1,1.5,3.2); add(.26*s,f*s,0,1,1.5,3.2);            // 앞쪽 창 두 개
      const sd=Math.random()<.5?-1:1; add(sd*f*s,.05*s,sd,0,1.4,2.9);     // 옆 창 하나
    }
    if(!Q.length) return null;
    const n=Q.length, pos=new Float32Array(n*12), uv=new Float32Array(n*8), sd=new Float32Array(n*4), idx=[];
    Q.forEach((q,i)=>{ const px=-q.oz, pz=q.ox; // 옆 방향
      const pts=[[0,-1],[0,1],[1,1],[1,-1]]; pts.forEach((t,v)=>{ const spread=1+t[0]*.55; const x=q.x+q.ox*(t[0]*q.l+.15)+px*t[1]*q.w*.5*spread, z=q.z+q.oz*(t[0]*q.l+.15)+pz*t[1]*q.w*.5*spread;
        const o=i*4+v; pos.set([x,(typeof hAt==="function"?hAt(x,z):0)+.09,z],o*3); uv.set([t[1],t[0]],o*2); sd[o]=q.ph; });
      const b=i*4; idx.push(b,b+1,b+2,b,b+2,b+3); });
    const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(pos,3)); geo.setAttribute("aQ",new THREE.BufferAttribute(uv,2)); geo.setAttribute("aS",new THREE.BufferAttribute(sd,1)); geo.setIndex(idx);
    const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:U,
      vertexShader:"attribute vec2 aQ; attribute float aS; varying vec2 vQ; varying float vS; void main(){ vQ=aQ; vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:"uniform float uTime; uniform float uN; varying vec2 vQ; varying float vS; void main(){"+
        " float x=abs(vQ.x), y=vQ.y;"+                                                    // x: 옆(-1~1), y: 집에서 멀어짐(0~1)
        " float edge=(1.-smoothstep(.72,1.,x))*smoothstep(0.,.08,y)*(1.-smoothstep(.78,1.,y));"+
        " float bar=1.-(1.-smoothstep(.03,.09,x))*.72; bar*=1.-(1.-smoothstep(.025,.075,abs(y-.47)))*.72;"+   // 십자 창살 그림자
        " float fall=mix(1.,.45,y);"+                                                     // 멀어질수록 옅게
        " float on=smoothstep(vS*.35,vS*.35+.25,uN);"+                                    // 집마다 켜지는 때가 조금씩 다름
        " float fl=1.+sin(uTime*5.1+vS*40.)*.05+sin(uTime*11.3+vS*17.)*.03;"+
        " float a=clamp(edge*bar*fall*on*fl*uN,0.,1.);"+
        " vec3 col=mix(vec3(1.,.62,.2),vec3(1.,.84,.46),1.-y);"+
        " gl_FragColor=vec4(col*a*.95+vec3(1.,.85,.5)*a*a*.3, a*.8); }"});
    const m=new THREE.Mesh(geo,mat); m.frustumCulled=false; m.renderOrder=2; m.userData.noOutline=true; m.userData.noLod=true; m.visible=false; scene.add(m); return m; }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  let chk=0, near=false, cur=0;
  XTICK.push(dt=>{ if(typeof P==="undefined"||typeof started!=="undefined"&&!started) return; chk-=dt;
    if(chk<=0){ chk=.3; near=false; if(!indoor()&&typeof REGIONS!=="undefined") for(let i=0;i<REALMS.length;i++){ const c=REGIONS[i*3]; if(c&&Math.hypot(P.x-c.x,P.z-c.z)<110){ near=true; break; } }
      if(near&&!mesh&&tries<20){ tries++; try{ mesh=build(); }catch(e){ console.warn(e); tries=99; } } }
    const d=(typeof DAY!=="undefined"&&DAY.d!=null)?DAY.d:1; const tgt=near?Math.max(0,Math.min(1,(.72-d)/.3)):0;
    cur+=(tgt-cur)*Math.min(1,dt*1.2); U.uN.value=cur; if(mesh) mesh.visible=cur>.015; });
  return {U,get mesh(){ return mesh; },rebuild(){ if(mesh){ scene.remove(mesh); mesh=null; } tries=0; }};
})();
</script>
