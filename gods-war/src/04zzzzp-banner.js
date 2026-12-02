<script>
/* ================= v212: 수도 들어가는 길 양옆에 세계 색 긴 깃발이 줄지어 펄럭 =================
   네 수도로 들어가는 흙길 양옆에 높은 깃대 3쌍(가로대·금빛 꼭지)을 세우고, 세계 색 긴 천 깃발(금빛 테·가운데 밝은 줄·
   아래 제비꼬리 모양)을 달아 바람에 아래로 갈수록 크게 물결치게 함(정점 셰이더 — 화면이 멈춰 있어도 계속 펄럭).
   "수도에 왔다!" 느낌의 입구 길. 그리기: 깃대 묶음 1 + 깃발 묶음 1 (네 수도 전부 한 덩어리). 모습만 — 충돌·길·능력 그대로. */
const BANNER=(()=>{
  const out={poles:null,flags:null};
  function hex(c){ return new THREE.Color(c); }
  function build(){
    const fp=[], fc=[], fw=[], fn=[], fph=[];   // 깃발
    const pp=[], pn=[], pc=[];                  // 깃대
    const gold=hex(0xffd86a), wood=hex(0x5a4030), dark=hex(0x3a3a44);
    const V=new THREE.Vector3(), N=new THREE.Vector3(), M=new THREE.Matrix4(), NM=new THREE.Matrix3();
    function addGeo(g,mtx,col){ const q=g.index?g.toNonIndexed():g; const p=q.attributes.position, n=q.attributes.normal; NM.getNormalMatrix(mtx);
      for(let i=0;i<p.count;i++){ V.fromBufferAttribute(p,i).applyMatrix4(mtx); N.fromBufferAttribute(n,i).applyMatrix3(NM).normalize(); pp.push(V.x,V.y,V.z); pn.push(N.x,N.y,N.z); pc.push(col.r,col.g,col.b); } }
    const cylG=new THREE.CylinderGeometry(.11,.15,1,7,1), barG=new THREE.CylinderGeometry(.06,.06,1,5,1), ballG=new THREE.SphereGeometry(.24,8,6), coneG=new THREE.ConeGeometry(.13,.42,6);
    const W=1.5, L=4.8, COLS=4, ROWS=12, NOTCH=.85, H=7.4;
    REGIONS.forEach(rg=>{ if(!rg.cap) return; const R=REALMS[rg.realm!=null?rg.realm:0]||REALMS[0];
      const ri=(rg.realm!=null?rg.realm:0), main=ri===0?hex(0xc23a32):hex(R.a||R.c1).multiplyScalar(.82), light=hex(R.c2||0xffffff), deep=main.clone().multiplyScalar(.62); if(ri===0) light.setHex(0xffe6a0);
      const Lc=Math.hypot(rg.x,rg.z), ux=-rg.x/Lc, uz=-rg.z/Lc;   // 수도 → 세계의 중심 방향(길 방향)
      const px=-uz, pz=ux;                                        // 길 옆 방향
      [38,45,52].forEach((dist,pi)=>{ [-1,1].forEach(side=>{
        const x=rg.x+ux*dist+px*side*3.7, z=rg.z+uz*dist+pz*side*3.7, y0=hAt(x,z)-.05;
        // 깃대
        M.makeScale(1,H,1).setPosition(x,y0+H/2,z); addGeo(cylG,M,dark);
        M.compose(new THREE.Vector3(x,y0+H-.05,z),new THREE.Quaternion(),new THREE.Vector3(1,1,1)); addGeo(ballG,M,gold);
        M.compose(new THREE.Vector3(x,y0+H+.3,z),new THREE.Quaternion(),new THREE.Vector3(1,1,1)); addGeo(coneG,M,gold);
        // 가로대(길 안쪽으로 뻗음)
        const bx=x-px*side*W*.5, bz=z-pz*side*W*.5, by=y0+H-.55; const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(px,0,pz));
        M.compose(new THREE.Vector3(bx,by,bz),q,new THREE.Vector3(1,W+.35,1)); addGeo(barG,M,wood);
        // 깃발 천: 가로대 아래로 길게
        const ph=pi*1.7+side*.9+rg.x*.05;
        const cell=(i,j)=>{ const u=(i+.5)/COLS, v=(j+.5)/ROWS; const c=Math.abs(u-.5);
          if(v<.07||c>.4) return gold;                              // 금빛 테
          if(v>.42&&v<.58&&Math.abs(u-.5)+Math.abs(v-.5)*1.4<.2) return light;   // 가운데 마름모 문양
          if(c<.09) return light.clone().lerp(main,.35);            // 가운데 밝은 줄
          return (j%2)?main:main.clone().lerp(deep,.25); };
        const vert=(i,j)=>{ const u=i/COLS, f=j/ROWS; const lx=(u-.5)*W; const yy=-f*(L-NOTCH*(1-Math.abs(u-.5)*2)); return [lx,yy,f]; };
        for(let j=0;j<ROWS;j++) for(let i=0;i<COLS;i++){ const a=vert(i,j), b=vert(i+1,j), c=vert(i+1,j+1), d=vert(i,j+1); const col=cell(i,j);
          [a,b,c,a,c,d].forEach(t=>{ const X=bx+px*t[0], Z=bz+pz*t[0], Y=by-.08+t[1];
            fp.push(X,Y,Z); fc.push(col.r,col.g,col.b); fw.push(t[2]); fn.push(ux,0,uz); fph.push(ph); }); }
      }); }); });
    // 깃대 묶음
    const pg=new THREE.BufferGeometry(); pg.setAttribute("position",new THREE.Float32BufferAttribute(pp,3)); pg.setAttribute("normal",new THREE.Float32BufferAttribute(pn,3)); pg.setAttribute("color",new THREE.Float32BufferAttribute(pc,3));
    const pm=new THREE.Mesh(pg,mat({vertexColors:true,color:0xffffff,roughness:.6,metalness:.2})); pm.castShadow=HIGH(); pm.receiveShadow=false; pm.userData.noOutline=true; pm.frustumCulled=false; scene.add(pm); out.poles=pm;
    // 깃발 묶음(물결 셰이더)
    const fg=new THREE.BufferGeometry(); fg.setAttribute("position",new THREE.Float32BufferAttribute(fp,3)); fg.setAttribute("color",new THREE.Float32BufferAttribute(fc,3)); fg.setAttribute("aW",new THREE.Float32BufferAttribute(fw,1)); fg.setAttribute("aN",new THREE.Float32BufferAttribute(fn,3)); fg.setAttribute("aPh",new THREE.Float32BufferAttribute(fph,1)); fg.computeVertexNormals();
    { const nn=fg.attributes.normal; for(let i=0;i<nn.count;i++) nn.setXYZ(i,fn[i*3],0,fn[i*3+2]); }
    const m=mat({vertexColors:true,color:0xffffff,roughness:.85,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.vertexShader="uniform float uTime; attribute float aW; attribute vec3 aN; attribute float aPh;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      { float g=.75+.25*sin(uTime*.5+aPh); float w=sin(uTime*2.4+aW*5.5+aPh)*.55+sin(uTime*3.7+aW*9.+aPh*1.3)*.2; transformed+=aN*(w*aW*aW*.55*g+aW*.35*g); transformed.y+=abs(w)*aW*.06; }`); };
    m.customProgramCacheKey=()=>"gwBannerWave";
    const fm=new THREE.Mesh(fg,m); fm.castShadow=false; fm.receiveShadow=false; fm.userData.noOutline=true; fm.frustumCulled=false; scene.add(fm); out.flags=fm;
  }
  let built=false;
  XTICK.push(()=>{ if(built) return; built=true; try{ build(); }catch(e){ console.warn(e); } });
  return out;
})();
</script>
