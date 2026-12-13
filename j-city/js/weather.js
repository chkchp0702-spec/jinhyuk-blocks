// J-City — 날씨: 가끔 비(가끔은 천둥)·눈이 오고, 낮에 비가 그치면 무지개가 떠요
// 보기만 바뀌어요 (게임 규칙·저장·함께하기와 상관없어요). 그리기 호출: 비 1 · 눈 1 · 무지개 1 (그때만)
window.G = window.G || {};
(function (G) {
  const WX = G.Weather = { dark: 0, kind: '', rainbow: 0 };
  const NR = 900, NS = 700, BX = 18, BY = 30;
  let rain, rGeo, rPos, rd, snow, sGeo, sPos, sd, bow, bowU;
  let wait = 100 + Math.random() * 120, left = 0, storm = false, thunderT = 0, bowT = 0, lastKind = '';

  WX.init = function (scene) {
    // ---------- 빗줄기 (짧은 선 700개를 한 번에) ----------
    rGeo = new THREE.BufferGeometry(); rPos = new Float32Array(NR * 6);
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    rain = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: 0xc4dcff, transparent: true, opacity: 0.7, depthWrite: false, fog: false }));
    rain.frustumCulled = false; rain.visible = false; rain.renderOrder = 9; scene.add(rain);
    rd = Array.from({ length: NR }, () => ({ x: (Math.random() - .5) * 2 * BX, y: Math.random() * BY, z: (Math.random() - .5) * 2 * BX, v: 22 + Math.random() * 8 }));

    // ---------- 눈송이 (점 600개, 동그란 눈 무늬) ----------
    sGeo = new THREE.BufferGeometry(); sPos = new Float32Array(NS * 3);
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    snow = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.36, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
    snow.frustumCulled = false; snow.visible = false; snow.renderOrder = 9; scene.add(snow);
    sd = Array.from({ length: NS }, () => ({ x: (Math.random() - .5) * 2 * BX, y: Math.random() * BY, z: (Math.random() - .5) * 2 * BX, v: 1.6 + Math.random() * 1.4, ph: Math.random() * 7 }));

    // ---------- 무지개 (반원 띠 하나, 일곱 빛깔은 셰이더로) ----------
    bowU = { uA: { value: 0 } };
    bow = new THREE.Mesh(new THREE.RingGeometry(92, 106, 72, 1, 0, Math.PI), new THREE.ShaderMaterial({
      uniforms: bowU, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uA; varying vec2 vP;
        void main(){
          float t = clamp((length(vP) - 92.0) / 14.0, 0.0, 1.0);
          float h = (1.0 - t) * 0.8;
          vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
          float a = pow(sin(t * 3.14159), 0.6) * uA * 0.62 * smoothstep(0.0, 30.0, vP.y + 12.0);
          gl_FragColor = vec4(mix(c, vec3(1.0), 0.12), a);
        }`
    }));
    bow.frustumCulled = false; bow.visible = false; bow.renderOrder = 51; scene.add(bow);
  };

  // 시험·놀이용: G.Weather.force('rain' | 'snow' | 'rainbow' | '')
  WX.force = function (k) {
    if (k === 'rainbow') { WX.kind = ''; left = 0; bowT = 40; WX.rainbow = 1; return; }
    if (k === 'snow') k = 'rain'; // 눈은 없애요(사용자 12/13)
    WX.kind = k || ''; left = k ? 50 : 0; storm = false; if (k) { lastKind = k; WX.dark = 1; }
  };

  function wrap(v, c, r) { const d = v - c; return d > r ? v - 2 * r : d < -r ? v + 2 * r : v; }

  WX.update = function (dt, o) {
    const cam = o.cam, cp = cam.position;
    // 날씨 정하기: 맑음 2~5분 → 비(가끔 천둥) 35~55초 (눈은 없음)
    if (o.on) {
      if (WX.kind) { left -= dt; if (left <= 0) { if (WX.kind === 'rain' && o.L > 0.8) bowT = 45; WX.kind = ''; wait = 120 + Math.random() * 180; } }
      else { wait -= dt; if (wait <= 0) { WX.kind = 'rain'; /* 눈은 없애요(사용자 12/13) */ lastKind = WX.kind; storm = WX.kind === 'rain' && Math.random() < 0.35; left = 35 + Math.random() * 20; thunderT = 4 + Math.random() * 6; } }
    } else if (WX.kind && !o.on) { WX.kind = ''; }
    const target = WX.kind ? (WX.kind === 'snow' ? 0.55 : storm ? 1 : 0.8) : 0;
    WX.dark += (target - WX.dark) * Math.min(1, dt * 0.6);
    if (WX.dark < 0.003) WX.dark = 0;
    // 천둥: 하늘이 번쩍 (먹구름 비일 때만, 가끔)
    if (storm && WX.kind === 'rain' && G.Nature) { thunderT -= dt; if (thunderT <= 0) { thunderT = 9 + Math.random() * 12; G.Nature.flash = Math.max(G.Nature.flash, 0.55); } }

    // 비
    const ra = WX.kind === 'rain' ? Math.min(1, WX.dark / 0.6) : lastKind === 'rain' ? Math.min(1, WX.dark) : 0;
    rain.visible = ra > 0.02;
    if (rain.visible) {
      rain.material.opacity = 0.75 * ra * (o.cityView ? 0.6 : 1);
      rain.material.color.setScalar(0.55 + 0.45 * Math.min(1, o.L)).multiply(RC);
      const n = Math.floor(NR * ra), wx = 1.2, top = cp.y + 16;
      for (let i = 0; i < NR; i++) {
        const d = rd[i], k = i * 6;
        if (i >= n) { rPos[k + 1] = rPos[k + 4] = -999; continue; }
        d.y -= d.v * dt; d.x += wx * dt;
        if (d.y < cp.y - 14) { d.y = top - Math.random() * 3; d.x = cp.x + (Math.random() - .5) * 2 * BX; d.z = cp.z + (Math.random() - .5) * 2 * BX; }
        d.x = wrap(d.x, cp.x, BX); d.z = wrap(d.z, cp.z, BX);
        rPos[k] = d.x; rPos[k + 1] = d.y; rPos[k + 2] = d.z;
        rPos[k + 3] = d.x - wx * 0.05; rPos[k + 4] = d.y + 1.3; rPos[k + 5] = d.z;
      }
      rGeo.attributes.position.needsUpdate = true;
    }
    // 눈
    const sa = WX.kind === 'snow' ? Math.min(1, WX.dark / 0.4) : lastKind === 'snow' ? Math.min(1, WX.dark / 0.4) : 0;
    snow.visible = sa > 0.02;
    if (snow.visible) {
      snow.material.opacity = 0.95 * sa;
      snow.material.size = o.cityView ? 0.7 : 0.36;
      snow.material.color.setScalar(0.6 + 0.4 * Math.min(1, o.L));
      const n = Math.floor(NS * sa);
      for (let i = 0; i < NS; i++) {
        const d = sd[i], k = i * 3;
        if (i >= n) { sPos[k + 1] = -999; continue; }
        d.ph += dt; d.y -= d.v * dt; d.x += Math.sin(d.ph * 1.3) * dt * 0.8; d.z += Math.cos(d.ph) * dt * 0.6;
        if (d.y < cp.y - 12) { d.y = cp.y + 16 - Math.random() * 3; d.x = cp.x + (Math.random() - .5) * 2 * BX; d.z = cp.z + (Math.random() - .5) * 2 * BX; }
        d.x = wrap(d.x, cp.x, BX); d.z = wrap(d.z, cp.z, BX);
        sPos[k] = d.x; sPos[k + 1] = d.y; sPos[k + 2] = d.z;
      }
      sGeo.attributes.position.needsUpdate = true;
    }
    // 무지개: 낮에 비가 그치면 해 반대쪽 하늘에 천천히 떠올랐다가 사라져요
    if (bowT > 0) { bowT -= dt; if (o.L < 0.7 || WX.kind) bowT = Math.min(bowT, 3); }
    const want = bowT > 0 ? Math.min(1, bowT / 4) : 0;
    WX.rainbow += (want - WX.rainbow) * Math.min(1, dt * 0.5);
    if (WX.rainbow < 0.005 && bowT <= 0) WX.rainbow = 0;
    bow.visible = WX.rainbow > 0;
    if (bow.visible) {
      bowU.uA.value = WX.rainbow * (1 - WX.dark * 0.6);
      bow.position.set(cp.x - 30, cp.y - 16, cp.z + 175);
      bow.lookAt(cp.x, cp.y - 16, cp.z);
    }
  };
  const RC = new THREE.Color(0xc4dcff);
})(window.G);
