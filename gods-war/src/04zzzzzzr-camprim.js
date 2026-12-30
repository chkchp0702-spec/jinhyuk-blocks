<script>
/* ================= v322 그래픽: 모닥불에 앉은 쉬는 친구 몸이 불 쪽만 주황으로 물듦 =================
   v321 CAMPSIT 로 불가에 앉은 쉬는 친구(💤 꿈빛 몸)의 불을 향한 면에 따뜻한 주황 빛이 일렁이며 비침(림라이트).
   꿈빛 재질(이 친구 것만 복사된 것)에 셰이더 몇 줄만 더함 — 빛(PointLight)·그리기 호출 늘지 않음.
   일어나거나 멀어지면 천천히 꺼짐. 수련 계산·명부·함께하기 그대로. */
const CAMPRIM=(()=>{ if(typeof CAMPSIT==="undefined"||!CAMPSIT.SEATS||typeof tickGhosts!=="function") return {};
  const _v=new THREE.Vector3();
  function ok(m){ return !!m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial); }
  function patch(g){ if(g.mesh.userData.campRim) return g.mesh.userData.campRim; const U={uCF:{value:new THREE.Vector3()},uCA:{value:0},uCC:{value:new THREE.Color(1,.42,.1)}};
    g.mesh.traverse(o=>{ if(!o.isMesh||!o.material||o.userData.outline) return;
      const one=m=>{ if(!ok(m)||m._camp) return m; const prev=m.onBeforeCompile, pk=m.customProgramCacheKey; m._camp=1;
        m.onBeforeCompile=function(sh,r){ if(prev) try{ prev.call(this,sh,r); }catch(e){}
          sh.uniforms.uCF=U.uCF; sh.uniforms.uCA=U.uCA; sh.uniforms.uCC=U.uCC;
          sh.vertexShader="varying vec3 vCpN;\nvarying vec3 vCpP;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\nvCpN=normalize(transformedNormal); vCpP=mvPosition.xyz;");
          sh.fragmentShader="varying vec3 vCpN;\nvarying vec3 vCpP;\nuniform vec3 uCF;\nuniform float uCA;\nuniform vec3 uCC;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",
            "#include <emissivemap_fragment>\nif(uCA>.002){ vec3 cn=normalize(vCpN); vec3 cl=uCF-vCpP; float cd=length(cl); cl/=max(cd,.001); float ck=clamp(dot(cn,cl)*.75+.25,0.0,1.0); float cr=1.0-clamp(abs(dot(cn,normalize(-vCpP))),0.0,1.0); float fall=1.0/(1.0+cd*cd*.06); float cw=uCA*fall*ck; float cm=clamp(cw*1.2,0.0,.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.35,.6,.25),cm); totalEmissiveRadiance*=1.0-cm*.7; totalEmissiveRadiance+=uCC*uCA*fall*(ck*ck*.8+ck*smoothstep(.3,1.0,cr)*1.7); }"); };
        m.customProgramCacheKey=function(){ return "camprim1"+(pk?pk.call(this):""); }; m.needsUpdate=true; return m; };
      o.material=Array.isArray(o.material)?o.material.map(one):one(o.material); });
    g.mesh.userData.campRim=U; return U; }
  const _tg=tickGhosts;
  tickGhosts=function(dt){ const r=_tg.apply(this,arguments);
    try{ const tn=performance.now()/1000; for(const id in GHOSTS){ const g=GHOSTS[id]; if(!g.mesh) continue; let U=g.mesh.userData.campRim;
        if(g.sit&&g.seat&&!U) U=patch(g); if(!U) continue;
        const want=(g.sit&&g.seat)?1:0; g.campK=(g.campK||0)+(want-(g.campK||0))*Math.min(1,(dt||.016)*2.2);
        if(g.seat&&g.seat.c){ const c=g.seat.c; _v.set(c.x!=null?c.x:c.g.position.x,(c.g?c.g.position.y:0)+.55,c.z!=null?c.z:c.g.position.z); _v.applyMatrix4(camera.matrixWorldInverse); U.uCF.value.copy(_v); }
        const fl=.78+.14*Math.sin(tn*9.3+g.x)+.08*Math.sin(tn*17.1+g.z);
        U.uCA.value=g.campK*fl*(ECO()?.85:1); } }catch(e){ console.warn(e); }
    return r; };
  return {patch};
})();
</script>
