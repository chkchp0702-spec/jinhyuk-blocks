<script>
/* ================= v331 그래픽: 밤 들판 풀숲 속 반짝 눈빛 (후보 327) =================
   밤(DAY.d<.5)엔 토끼가 숨고, 대신 들판 앞쪽 14~34m 풀숲·나무 밑에 동물 눈 두 개가 연두·호박색으로 반짝.
   스르륵 나타나 가끔 깜박(눈꺼풀처럼 위아래로 감김)·고개를 살짝 갸웃하다 사라지고, 다른 곳에서 또.
   내가 9m 안으로 다가가면 휙 감고 사라짐(달아난 것처럼). 수도·세계의 중심·실내 빼고.
   밝은 눈밭에서도 보이게 눈 둘레에 옅은 그늘 + 아몬드 눈 + 세로 눈동자(더하기 빛은 눈밭에 묻혀서 안 씀).
   그리기: InstancedMesh 1개(밤 들판에서만 보임, 안개 무시, 눈마다 투명도 aA). PointLight 없음. 모습만. */
const EYES=(()=>{ if(typeof THREE==="undefined") return {};
  const N=4; let mesh=null, rg=null, scanT=0, col=null, aA=null;
  const E=[]; for(let i=0;i<N;i++) E.push({x:0,y:0,z:0,st:0,t:Math.random()*3+i,a:0,blink:9,bt:0,tilt:0,sz:1,on:0});
  const HUE=[[.75,1,.35],[1,.78,.3],[.6,.95,1],[1,.95,.45]];
  function build(){ const c=document.createElement("canvas"); c.width=128; c.height=48; const g=c.getContext("2d");
    /* 밝은 눈밭에서도 보이게: 눈 둘레에 옅은 어둠(풀숲 그늘) + 아몬드 모양 밝은 눈 + 가운데 하얀 반짝 */
    [34,94].forEach(x=>{ const r=g.createRadialGradient(x,24,4,x,24,24); r.addColorStop(0,"rgba(0,0,0,.55)"); r.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=r; g.fillRect(x-24,0,48,48); });
    g.filter="blur(1.2px)"; [34,94].forEach((x,j)=>{ g.fillStyle="rgba(235,235,235,1)"; g.beginPath(); g.ellipse(x,24,13,8,j?-.18:.18,0,7); g.fill();
      g.fillStyle="#fff"; g.beginPath(); g.ellipse(x-2,22,5,3.4,j?-.18:.18,0,7); g.fill(); g.fillStyle="rgba(20,20,20,.9)"; g.beginPath(); g.ellipse(x,24,2.2,5.5,0,0,7); g.fill(); });
    const geo=new THREE.PlaneGeometry(2.8,1.05);
    const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false,toneMapped:false});
    aA=new THREE.InstancedBufferAttribute(new Float32Array(N),1); geo.setAttribute("aA",aA);
    mat.onBeforeCompile=sh=>{ sh.vertexShader="attribute float aA;\nvarying float vA;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvA=aA;");
      sh.fragmentShader="varying float vA;\n"+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.a*=vA;"); };
    mat.customProgramCacheKey=()=>"eyeGlint";
    mesh=new THREE.InstancedMesh(geo,mat,N); mesh.frustumCulled=false; mesh.userData.noLod=true; mesh.userData.noOutline=true; mesh.renderOrder=5; mesh.visible=false;
    col=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3); mesh.instanceColor=col; scene.add(mesh); }
  function indoor(){ return (typeof DG!=="undefined"&&DG.on)||(typeof HM!=="undefined"&&HM.on)||(typeof DS!=="undefined"&&DS.on)||(typeof PG!=="undefined"&&PG.on); }
  function wet(x,z){ try{ if(typeof SHORE!=="undefined"&&SHORE.lakes) for(const p of SHORE.lakes()) if(Math.hypot(x-p[0],z-p[2])<p[3]+1.5) return true; }catch(e){} return false; }
  function place(e){ for(let k=0;k<30;k++){ const cy=Math.atan2(P.x-camera.position.x,P.z-camera.position.z), a=cy+(Math.random()-.5)*(k<12?2.2:3.6), d=11+Math.random()*(k<12?23:14),   /* 앞쪽 부채꼴 먼저, 안 되면(들판 가장자리) 더 넓게·가깝게 */ x=P.x+Math.sin(a)*d, z=P.z+Math.cos(a)*d;
      if(!rg||Math.hypot(x-rg.x,z-rg.z)>rg.r-3||wet(x,z)) continue; const yy=hAt(x,z)+.9+Math.random()*.9; _v.set(x,yy,z).project(camera); if(k<20&&(Math.abs(_v.x)>.55||_v.y<-.35||_v.y>.5||_v.z>1)) continue;   /* 화면 가운데 쪽(HUD·버튼에 안 가리게) */
      e.x=x; e.z=z; e.y=yy; e.st=1; e.t=3.5+Math.random()*4; e.a=0; e.blink=1+Math.random()*2; e.bt=0; e.tilt=(Math.random()-.5)*.25; e.sz=.85+Math.random()*.4; e.on=1; e.h=HUE[Math.random()*HUE.length|0]; return; } e.on=0; }
  const _o=new THREE.Object3D(), _v=new THREE.Vector3();
  function tick(dt){ if(typeof P==="undefined"||typeof DAY==="undefined") return;
    scanT-=dt; if(scanT<=0){ scanT=1.5; const r=indoor()?null:regionAt(P.x,P.z); const nr=(r&&!r.cap&&!r.center&&r.realm>=0)?r:null; if(nr!==rg){ rg=nr; E.forEach(e=>{ e.st=0; e.t=Math.random()*2; e.a=0; }); } }
    const night=DAY.d<.5; if(!rg||!night||P.dead){ if(mesh) mesh.visible=false; return; }
    if(!mesh) build(); const n=(typeof ECO==="function"&&ECO())?2:N; mesh.count=n; mesh.visible=true;
    const dark=Math.min(1,(.5-DAY.d)/.1), t=performance.now()/1000;
    for(let i=0;i<n;i++){ const e=E[i]; e.t-=dt;
      if(e.st===0){ if(e.t<=0){ place(e); if(!e.on) e.t=1; } }
      else { const dp=Math.hypot(e.x-P.x,e.z-P.z); if(dp<9&&e.t>.25) e.t=.25; if(dp>48) e.t=Math.min(e.t,.25);
        e.a=Math.min(1,e.a+dt*1.8); if(e.t<.6) e.a=Math.max(0,e.t/.6);
        e.blink-=dt; if(e.blink<=0){ e.bt=.16; e.blink=1.4+Math.random()*2.4; } if(e.bt>0) e.bt-=dt;
        if(e.t<=0){ e.st=0; e.on=0; e.a=0; e.t=1.5+Math.random()*3.5; } }
      const shown=e.st===1&&e.on;
      const lid=e.bt>0?Math.max(.08,Math.abs(e.bt-.08)/.08):1;             // 깜박: 위아래로 감겼다 뜸
      const pulse=.85+.15*Math.sin(t*2.3+i*1.7);
      const k=shown?e.a*dark*pulse:0; const h=e.h||HUE[0];
      col.setXYZ(i,h[0],h[1],h[2]);
      _o.position.set(e.x+Math.sin(t*.6+i)*.06,e.y,e.z); _o.quaternion.copy(camera.quaternion); _o.rotateZ(e.tilt+Math.sin(t*.45+i*2)*.12);
      _o.scale.set(shown?e.sz:0,shown?e.sz*lid:0,1); aA.array[i]=Math.min(1,k*1.1); _o.updateMatrix(); mesh.setMatrixAt(i,_o.matrix); }
    mesh.instanceMatrix.needsUpdate=true; col.needsUpdate=true; aA.needsUpdate=true; }
  XTICK.push(dt=>{ try{ tick(dt); }catch(e){ console.warn(e); } });
  return { get list(){ return E; }, get mesh(){ return mesh; }, state(){ return {rg:!!rg,vis:!!(mesh&&mesh.visible),on:E.filter(e=>e.on).length}; } };
})();
</script>
