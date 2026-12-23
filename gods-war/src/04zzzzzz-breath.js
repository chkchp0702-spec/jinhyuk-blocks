<script>
/* ================= v297 그래픽: 추운 곳에서 하얀 입김 =================
   아스가르드(눈 나라) 땅이나 눈·눈보라 날씨면(미궁·집 안 제외) 내 캐릭터가 2초 남짓마다 입에서 하얀 입김을 "후—" 내뿜음.
   가까운 괴물(10m 안, 최대 5마리)도 가끔씩. 달리면 더 자주·짧게, 밤엔 더 또렷. 입김은 앞으로 퍼지며 커지고 옅어져 사라짐.
   몽글몽글 덩어리 InstancedMesh 1개(그리기 +1, 추운 곳에서만 보임) — 덩어리마다 투명도를 셰이더에서 따로 줌. PointLight 없음.
   머리 높이·얼굴 앞은 v295 RAINHEAD 가 잰 값(head 뼈)을 같이 씀. 절약 모드·「낮음」은 덩어리 수를 줄임. 모습만(규칙 그대로). */
const BREATH=(()=>{ let im=null, N=0, i0=0, accP=0, accM=0, wasOn=false, chk=0, cold=false, aOp=null; const D=[];
  const M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), V=new THREE.Vector3(), S=new THREE.Vector3();
  const FACE_UP=.58, FACE_FWD=.9;   // head 뼈 기준 얼굴(입) 높이·앞으로 — 큰 머리 캐릭터
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on)||(typeof xzOn==="function"&&!!xzOn()); }
  function realmAt(x,z){ let best=-1,bd=1e9; try{ for(const rg of REGIONS){ if(rg.realm==null||rg.realm<0) continue; const d=Math.hypot(rg.x-x,rg.z-z); if(d<bd){ bd=d; best=rg.realm; } } }catch(e){} return best; }
  function init(){ N=HIGH()&&!ECO()?90:48; const geo=new THREE.IcosahedronGeometry(1,1);
    aOp=new THREE.InstancedBufferAttribute(new Float32Array(N),1); geo.setAttribute("aOp",aOp);
    const mat=new THREE.MeshBasicMaterial({color:0xf4f8ff,transparent:true,opacity:1,depthWrite:false,fog:true});
    mat.onBeforeCompile=sh=>{ sh.vertexShader="attribute float aOp; varying float vOp; varying vec3 vNw;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvOp=aOp; vNw=normalize(normalMatrix*normal);");
      /* 가장자리일수록 옅게(몽글몽글 둥근 김), 덩어리마다 투명도 */
      sh.fragmentShader="varying float vOp; varying vec3 vNw;\n"+sh.fragmentShader.replace("#include <dithering_fragment>","#include <dithering_fragment>\n gl_FragColor.a*=vOp*pow(clamp(abs(vNw.z),0.,1.),.9);"); };
    mat.customProgramCacheKey=()=>"breath1";
    im=new THREE.InstancedMesh(geo,mat,N); im.frustumCulled=false; im.userData.noLod=true; im.userData.noOutline=true; im.renderOrder=3; im.castShadow=false; im.receiveShadow=false;
    for(let k=0;k<N;k++){ D.push({t:1,d:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.1,g:1,op:0,on:0}); M4.makeScale(0,0,0); im.setMatrixAt(k,M4); }
    im.visible=false; scene.add(im); }
  /* 입 자리: head 뼈가 있으면 그 앞, 없으면 몸 꼭대기 조금 아래 앞 */
  function mouth(o){ let u=o.userData; if(typeof RAINHEAD!=="undefined"&&u._rh==null){ try{ RAINHEAD.top&&RAINHEAD.top(o); }catch(e){} }
    if(u._rh==null){ u._rh=1.6; u._rw=.35; } const sc=o.scale.y, ro=o.rotation.y, fx=Math.sin(ro), fz=Math.cos(ro);
    if(u._hb){ return [o.position.x+fx*FACE_FWD*sc, o.position.y+(u._hy+FACE_UP)*sc, o.position.z+fz*FACE_FWD*sc, fx, fz, sc]; }
    const h=u._rh*.82, f=u._rw*1.1; return [o.position.x+fx*f, o.position.y+h, o.position.z+fz*f, fx, fz, Math.max(.6,u._rh/1.6)]; }
  function puff(o,big,run){ const m=mouth(o); const [x,y,z,fx,fz,sc]=m; const n=big?7:5, sp=(run?1.5:1.05)*(big?1.2:1);
    for(let j=0;j<n;j++){ const d=D[i0=(i0+1)%N]; const sd=(Math.random()-.5)*.9, dl=j*.045;
      d.t=-dl; d.d=(run?.9:1.35)+Math.random()*.35; d.x=x; d.y=y-.04*sc; d.z=z;
      d.vx=(fx+(-fz)*sd)*sp*(.75+Math.random()*.5); d.vz=(fz+fx*sd)*sp*(.75+Math.random()*.5); d.vy=.35+Math.random()*.3;
      d.s=(.07+Math.random()*.05)*sc*(big?1.25:1); d.g=(.5+Math.random()*.22)*sc*(big?1.3:1); d.op=.92+Math.random()*.08; d.on=1; } }
  function tick(dt){ if(typeof started==="undefined"||!started) return; if(!im){ if(typeof scene==="undefined") return; init(); }
    chk-=dt; if(chk<=0){ chk=.5; const w=(typeof WEATHER!=="undefined")?WEATHER.type:"clear";
      cold=!indoor()&&(w==="snow"||w==="blizzard"||realmAt(P.x,P.z)===1); }
    const on=cold&&!P.dead;
    if(on){ const hi=HIGH(), eco=ECO(); const run=!!P.moving;
      accP+=dt*(run?.62:.42); if(accP>=1){ accP=0; if(typeof player!=="undefined"&&player&&player.visible) puff(player,true,run); }
      accM+=dt*(hi&&!eco?.5:.3); if(accM>=1){ accM=0; const L=[]; try{ for(const mb of mobs){ if(mb.hp<=0||mb.dead||!mb.mesh||!mb.mesh.visible) continue; if(Math.abs(mb.x-P.x)>10||Math.abs(mb.z-P.z)>10) continue; L.push(mb); if(L.length>=5) break; } }catch(e){}
        for(const mb of L) if(Math.random()<.6) puff(mb.mesh,!!mb.boss,false); } }
    else { accP=.7; accM=0; }
    const night=(typeof DAY!=="undefined"&&DAY.d!=null)?1-Math.max(0,Math.min(1,DAY.d)):0; let live=false;
    for(let k=0;k<N;k++){ const d=D[k]; if(!d.on) continue; d.t+=dt; if(d.t<0){ live=true; continue; }
      if(d.t>=d.d){ d.on=0; aOp.array[k]=0; M4.makeScale(0,0,0); im.setMatrixAt(k,M4); continue; }
      live=true; const q=d.t/d.d, drag=Math.exp(-dt*2.2); d.vx*=drag; d.vz*=drag; d.vy=d.vy*drag+dt*.25;
      d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt;
      const s=d.s+d.g*Math.pow(q,.6); S.set(s,s*.8,s); V.set(d.x,d.y,d.z); Q.identity(); M4.compose(V,Q,S); im.setMatrixAt(k,M4);
      aOp.array[k]=d.op*Math.min(1,q*6)*(1-q)*(1-.35*q)*(.9+.3*night); }
    im.visible=live; if(live||wasOn){ im.instanceMatrix.needsUpdate=true; aOp.needsUpdate=true; } wasOn=live; }
  XTICK.push(tick);
  return {tick,puff,get im(){ return im; },get cold(){ return cold; }};
})();
</script>
