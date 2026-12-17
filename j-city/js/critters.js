// J-City — 꽃 사이 붕붕 꿀벌 · 바다 돌고래 점프(첨벙) · 오리 뒤 V자 물결 · 아침 물안개 · 눈 온 뒤 하얀 눈 덮개
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 꿀벌 1 · 돌고래 1 · 물보라 1 · 물결 자국 1 · 물안개 1 · 눈 덮개 1 (안 보일 땐 숨김)
window.G = window.G || {};
(function (G) {
  const Cr = G.Critters = {};
  const NBEE = 9, NDOL = 2, NSPL = 90, NWAKE = 2 + 2 * 4, NMIST = 24, NSNOW = 1400, SR = 20;
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  const uTime = { value: 0 }, uAmt = { value: 0 }, uWake = { value: 1 }, uC = { value: new THREE.Vector2() };
  let bee, dol, spl, splGeo, splPos, splA, wake, mist, snow;
  const bees = [], dols = [], sps = [], mists = [], flowers = [];
  let snowAmt = 0, snowKey = '', flKey = '', flT = 0, dolT = 4, dolOn = false;
  Cr._dbg = () => ({ bees: bees.filter(b => b.on).length, b0: bees.filter(b => b.on).map(b => [b.x, b.y, b.z])[0], flowers: flowers.length, dol: dols.map(d => d.t), snowAmt, snowN: snow ? snow.count : 0, mist: mist ? [mist.visible, mist.material.opacity] : 0, wake: wake ? [wake.visible, wake.count] : 0 });
  Cr._snow = v => { snowAmt = v; };
  Cr._jump = () => { dolT = 0; };
  Cr.snowAmt = () => snowAmt; // 눈사람(blossom.js)이 읽어요

  const W = () => G.W;
  // nature.js 와 같은 해시(꽃 자리를 똑같이 찾으려고)
  function hash(x, z, k) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    return new THREE.CanvasTexture(c);
  }
  // 여러 조각을 한 몸으로 (색에 해 쪽 밝기를 구워요, 'flap' = 날개·꼬리 흔들 무게)
  function merge(list) {
    const P = [], C = [], T = [], Ld = new THREE.Vector3(0.5, 0.8, 0.4).normalize(), n = new THREE.Vector3();
    for (const it of list) {
      const g = it.g.index ? it.g.toNonIndexed() : it.g; g.computeVertexNormals();
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      col.setHex(it.c);
      for (let i = 0; i < p.length / 3; i++) {
        P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
        n.set(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]);
        const s = 0.66 + 0.42 * Math.max(0, n.dot(Ld)) + (n.y < -0.5 ? -0.12 : 0);
        C.push(col.r * s, col.g * s, col.b * s);
        T.push(it.f || 0);
      }
      g.dispose(); if (it.g !== g) it.g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('flap', new THREE.Float32BufferAttribute(T, 1));
    return g;
  }
  const ball = (r, sx, sy, sz, x, y, z) => { const g = new THREE.SphereGeometry(r, 10, 7); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
  const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  const cyl = (r, h, x, y, z) => { const g = new THREE.CylinderGeometry(r, r, h, 10); g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };
  const cone = (r, h, x, y, z, rx) => { const g = new THREE.ConeGeometry(r, h, 6); if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  function flapMat(code) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true });
    m.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.vertexShader = 'attribute float flap; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + code); };
    return m;
  }

  Cr.init = function (scene) {
    // ---------- 🐝 꿀벌 (앞이 +z): 노랑·검정 줄무늬 · 반짝 날개 · 침 · 더듬이 ----------
    const BE = [
      { g: ball(0.5, 0.26, 0.24, 0.36, 0, 0, 0), c: 0xffcc1a },
      { g: cyl(0.128, 0.06, 0, 0, 0.03), c: 0x2a2018 }, { g: cyl(0.122, 0.06, 0, 0, -0.08), c: 0x2a2018 },
      { g: cone(0.04, 0.1, 0, 0, -0.22, -Math.PI / 2), c: 0x2a2018 },
      { g: ball(0.1, 1, 1, 1, 0, 0.02, 0.2), c: 0x2a2018 },
      { g: ball(0.03, 1, 1, 1, 0.055, 0.05, 0.27), c: 0xffffff }, { g: ball(0.03, 1, 1, 1, -0.055, 0.05, 0.27), c: 0xffffff },
      { g: box(0.015, 0.12, 0.015, 0.04, 0.13, 0.25), c: 0x2a2018 }, { g: box(0.015, 0.12, 0.015, -0.04, 0.13, 0.25), c: 0x2a2018 },
      { g: ball(0.5, 0.26, 0.02, 0.16, 0.16, 0.13, 0.02), c: 0xe8f6ff, f: 1 }, { g: ball(0.5, 0.26, 0.02, 0.16, -0.16, 0.13, 0.02), c: 0xe8f6ff, f: -1 }
    ];
    bee = new THREE.InstancedMesh(merge(BE), flapMat(`
      float fl = sin(uTime * 55.0 + instanceMatrix[3].x * 3.0) * 0.55;
      if (flap != 0.0) { float ax = abs(transformed.x); transformed.y += ax * fl; transformed.x -= sign(transformed.x) * ax * abs(fl) * 0.3; }`), NBEE);
    bee.count = 0; bee.frustumCulled = false; bee.visible = false; scene.add(bee);
    for (let i = 0; i < NBEE; i++) bees.push({ on: false, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, st: 0, t: 0, a: 0, ph: Math.random() * 9 });

    // ---------- 🐬 돌고래 (앞이 +z): 매끈한 회청색 몸 · 흰 배 · 등지느러미 · 꼬리 · 웃는 입 ----------
    const DO = [
      { g: ball(0.5, 0.62, 0.6, 2.1, 0, 0, 0), c: 0x5f86b8 },
      { g: ball(0.5, 0.5, 0.36, 1.7, 0, -0.14, 0.08), c: 0xeef3fa },
      { g: ball(0.5, 0.2, 0.18, 0.5, 0, -0.06, 1.12), c: 0x6d93c4 },
      { g: box(0.18, 0.02, 0.2, 0, -0.1, 1.2), c: 0x3b5578 },
      { g: (() => { const g = new THREE.ConeGeometry(0.22, 0.55, 4); g.scale(0.25, 1, 1); g.rotateX(-0.6); g.translate(0, 0.42, -0.15); return g; })(), c: 0x4c72a3 },
      { g: ball(0.5, 0.5, 0.06, 0.24, 0.32, -0.15, 0.35), c: 0x4c72a3 }, { g: ball(0.5, 0.5, 0.06, 0.24, -0.32, -0.15, 0.35), c: 0x4c72a3 },
      { g: ball(0.5, 0.26, 0.24, 0.6, 0, 0, -1.15), c: 0x5f86b8, f: 0.5 },
      { g: ball(0.5, 0.9, 0.06, 0.34, 0, 0, -1.48), c: 0x4c72a3, f: 1 },
      { g: ball(0.06, 1, 1, 1, 0.24, 0.08, 0.72), c: 0x111111 }, { g: ball(0.06, 1, 1, 1, -0.24, 0.08, 0.72), c: 0x111111 },
      { g: ball(0.025, 1, 1, 1, 0.27, 0.11, 0.76), c: 0xffffff }, { g: ball(0.025, 1, 1, 1, -0.21, 0.11, 0.76), c: 0xffffff }
    ];
    dol = new THREE.InstancedMesh(merge(DO), flapMat(`transformed.y += flap * sin(uTime * 9.0 + instanceMatrix[3].x) * 0.12;`), NDOL);
    dol.count = NDOL; dol.frustumCulled = false; dol.visible = false; scene.add(dol);
    for (let i = 0; i < NDOL; i++) dols.push({ t: -1, x: 0, z: 0, dx: 0, dz: 1, sx: 0, sz: 0 });
    // 💦 물보라 알갱이 (첨벙!)
    splGeo = new THREE.BufferGeometry(); splPos = new Float32Array(NSPL * 3); splA = new Float32Array(NSPL);
    splGeo.setAttribute('position', new THREE.BufferAttribute(splPos, 3)); splGeo.setAttribute('aA', new THREE.BufferAttribute(splA, 1));
    spl = new THREE.Points(splGeo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(22.0, 120.0 / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vA; void main(){ vec2 p = gl_PointCoord - 0.5; float d = dot(p,p); if (d > 0.25 || vA < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0), vec3(0.7,0.88,1.0), d * 4.0), vA * (1.0 - d * 3.0)); }'
    }));
    spl.frustumCulled = false; spl.visible = false; spl.renderOrder = 6; scene.add(spl);
    for (let i = 0; i < NSPL; i++) sps.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });

    // ---------- 〰 오리 뒤 V자 물결 자국 ----------
    const wg = new THREE.PlaneGeometry(1, 1); wg.rotateX(-Math.PI / 2); wg.translate(0, 0, -0.5); // 꼭짓점(오리)이 z=0, 뒤로 펼쳐져요
    wake = new THREE.InstancedMesh(wg, new THREE.ShaderMaterial({
      uniforms: { uTime, uWake }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uTime; uniform float uWake; varying vec2 vU;
        void main(){
          float x = abs(vU.x - 0.5) * 2.0, y = 1.0 - vU.y;              // y: 0 = 오리, 1 = 뒤 끝
          float e = exp(-pow((x - y * 0.95) / 0.1, 2.0));              // V 두 줄
          float c = pow(0.5 + 0.5 * sin((y - x * 0.7) * 26.0 - uTime * 5.0), 6.0) * step(x, y * 0.95); // 안쪽 잔물결
          float a = (e * 1.1 + c * 0.5) * pow(1.0 - y, 1.2) * smoothstep(0.0, 0.08, y);
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0) * uWake, min(1.0, a));
        }`
    }), NWAKE);
    wake.count = 0; wake.frustumCulled = false; wake.visible = false; wake.renderOrder = 4; scene.add(wake);

    // ---------- 🌫 아침 물안개: 물 위에 낮게 깔린 하얀 안개 ----------
    const mT = canvasTex(128, 128, (x, w, h) => {
      for (let i = 0; i < 14; i++) {
        const cx = 30 + Math.random() * 68, cy = 30 + Math.random() * 68, r = 18 + Math.random() * 26;
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      }
    });
    const mg = new THREE.PlaneGeometry(1, 1); mg.rotateX(-Math.PI / 2);
    mist = new THREE.InstancedMesh(mg, new THREE.MeshBasicMaterial({ map: mT, transparent: true, depthWrite: false, opacity: 0, fog: false }), NMIST);
    mist.count = 0; mist.frustumCulled = false; mist.visible = false; mist.renderOrder = 7; scene.add(mist);
    for (let i = 0; i < NMIST; i++) mists.push({ on: false, x: 0, z: 0, s: 6, r: 0, y: 0, k: Math.random() });

    // ---------- ❄ 눈 덮개: 눈이 오면 땅·지붕·나뭇잎 위에 하얀 눈이 조금씩 쌓여요 ----------
    // 알파 = 이어지는 구름 무늬 → 눈이 쌓일수록 하얀 부분이 넓어져요 (세상 좌표로 무늬를 이어 붙여 이음매 없음)
    const N = 8, grid = []; for (let i = 0; i < N * N; i++) grid.push(Math.random());
    const g2 = []; for (let i = 0; i < 16 * 16; i++) g2.push(Math.random());
    const sm = t => t * t * (3 - 2 * t);
    const vn = (gr, n, u, v) => { const x0 = Math.floor(u), y0 = Math.floor(v), fx = sm(u - x0), fy = sm(v - y0), g = (a, b) => gr[((b % n + n) % n) * n + ((a % n + n) % n)]; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; };
    const sT = canvasTex(128, 128, (x, w, h) => {
      const im = x.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const n = vn(grid, N, i / w * N, j / h * N) * 0.65 + vn(g2, 16, i / w * 16, j / h * 16) * 0.35;
        const sp = Math.random() < 0.04 ? -18 : 0, k = (j * w + i) * 4;
        im.data[k] = 242 + sp * 0.6; im.data[k + 1] = 247 + sp * 0.3; im.data[k + 2] = 255; im.data[k + 3] = Math.max(1, Math.min(255, n * 255));
      }
      x.putImageData(im, 0, 0);
    });
    sT.wrapS = sT.wrapT = THREE.RepeatWrapping;
    const sg = new THREE.PlaneGeometry(1.04, 1.04); sg.rotateX(-Math.PI / 2);
    const snm = new THREE.MeshBasicMaterial({ map: sT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    snm.onBeforeCompile = sh => {
      sh.uniforms.uAmt = uAmt; sh.uniforms.uC = uC;
      sh.vertexShader = 'varying vec2 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform float uAmt; uniform vec2 uC; varying vec2 vWP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec4 sn = texture2D(map, vWP * 0.16);
        if (sn.a < 1.02 - uAmt * 1.1 + smoothstep(13.0, 19.5, distance(vWP, uC)) * 1.2) discard; // 가장자리는 옅게
        diffuseColor.rgb *= sn.rgb * mix(0.9, 1.0, smoothstep(1.02 - uAmt * 1.1, 1.1 - uAmt * 1.1, sn.a));`);
    };
    snow = new THREE.InstancedMesh(sg, snm, NSNOW);
    snow.count = 0; snow.frustumCulled = false; snow.visible = false; snow.renderOrder = 2; scene.add(snow);
  };

  // ---------- 꿀벌 ----------
  function scanFlowers(cx, cz) {
    const w = W(), B = w.B, R = 13; flowers.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= w.SX - 1 || z >= w.SZ - 1) continue;
      const h = hash(x, z, 7);
      if (h > 0.16 || h < 0.115) continue;
      const y = w.topSolid(x, z);
      if (w.get(x, y, z) !== B.GRASS || w.get(x, y + 1, z) !== B.AIR) continue;
      const s = 0.75 + hash(x, z, 9) * 0.5;
      flowers.push([x + hash(x, z, 3) * 0.6 + 0.2, y + 1 + 0.72 * s, z + hash(x, z, 5) * 0.6 + 0.2]);
    }
  }
  function pickFlower(b, near) {
    if (!flowers.length) return false;
    let f = flowers[(Math.random() * flowers.length) | 0];
    if (!near && G.P) for (let k = 0; k < 8; k++) { const g = flowers[(Math.random() * flowers.length) | 0]; const dd = Math.hypot(g[0] - G.P.x, g[2] - G.P.z); if (dd > 3.5 && dd < 9) { f = g; break; } } // 내 가까이에 자주(코앞은 말고)
    if (near) for (let k = 0; k < 6; k++) { const g = flowers[(Math.random() * flowers.length) | 0]; if (Math.hypot(g[0] - b.x, g[2] - b.z) < 6) { f = g; break; } }
    b.tx = f[0]; b.ty = f[1] + 0.12; b.tz = f[2]; return true;
  }
  function tickBees(dt, o) {
    let n = 0;
    for (let i = 0; i < NBEE; i++) {
      const b = bees[i];
      if (!b.on || Math.hypot(b.x - o.me.x, b.z - o.me.z) > 18) {
        if (!pickFlower(b, false)) { b.on = false; continue; }
        b.on = true; b.x = b.tx + (Math.random() - 0.5) * 3; b.y = b.ty + 1 + Math.random(); b.z = b.tz + (Math.random() - 0.5) * 3; b.st = 0;
      }
      b.ph += dt;
      if (b.st === 0) { // 꽃으로 날아가기 (붕붕 흔들흔들)
        const dx = b.tx - b.x, dy = b.ty + 0.35 - b.y, dz = b.tz - b.z, d = Math.hypot(dx, dy, dz);
        if (d < 0.25) { b.st = 1; b.t = 1.5 + Math.random() * 2.5; }
        else { const sp = Math.min(d, 2.4 * dt) / d; b.x += dx * sp; b.y += dy * sp; b.z += dz * sp; b.a = Math.atan2(dx, dz); }
      } else { // 꽃 위에서 맴돌며 꿀 먹기
        b.t -= dt;
        b.x += (b.tx + Math.cos(b.ph * 3) * 0.18 - b.x) * Math.min(1, dt * 4);
        b.z += (b.tz + Math.sin(b.ph * 3) * 0.18 - b.z) * Math.min(1, dt * 4);
        b.y += (b.ty + 0.05 + Math.abs(Math.sin(b.ph * 2.2)) * 0.25 - b.y) * Math.min(1, dt * 4);
        b.a += dt * 1.5;
        if (b.t <= 0) { pickFlower(b, true); b.st = 0; }
      }
      // 카메라 코앞이면 다른 꽃으로 비켜 가고, 아주 가까우면 작게 (화면을 가리지 않게)
      const cp = o.cam.position, dc = Math.hypot(b.x - cp.x, b.y - cp.y, b.z - cp.z);
      if (dc < 2.6 && (b.st === 1 || Math.hypot(b.tx - cp.x, b.tz - cp.z) < 2.6)) { for (let k = 0; k < 6; k++) { pickFlower(b, false); if (Math.hypot(b.tx - cp.x, b.tz - cp.z) > 4) break; } b.st = 0; }
      tmp.position.set(b.x + Math.sin(b.ph * 7) * 0.05, b.y + Math.sin(b.ph * 9) * 0.06, b.z);
      tmp.rotation.set(Math.sin(b.ph * 5) * 0.15, b.a, 0); tmp.scale.setScalar(1.8 * Math.max(0, Math.min(1, (dc - 1.0) / 1.6))); tmp.updateMatrix();
      bee.setMatrixAt(n++, tmp.matrix);
    }
    bee.count = n; bee.instanceMatrix.needsUpdate = true;
    return n;
  }

  // ---------- 돌고래 ----------
  function sea(x, z) { const w = W(); const xi = Math.floor(x), zi = Math.floor(z); return w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi) && !w.get(xi, w.SEA + 2, zi); }
  function findJump(o) {
    const fx = -Math.sin(o.cam.rotation.y || 0), fz = -Math.cos(o.cam.rotation.y || 0);
    for (let k = 0; k < 40; k++) {
      const ang = Math.atan2(fx, fz) + (Math.random() - 0.5) * (k < 20 ? 1.4 : 6.28), dist = 9 + Math.random() * 45;
      const x = o.me.x + Math.sin(ang) * dist, z = o.me.z + Math.cos(ang) * dist;
      const ja = Math.random() * 6.28, dx = Math.sin(ja), dz = Math.cos(ja);
      let ok = true;
      for (let s = -1; s <= 8 && ok; s++) for (const side of [-1, 0, 1]) if (!sea(x + dx * s - dz * side, z + dz * s + dx * side)) { ok = false; break; }
      if (ok) return [x, z, dx, dz];
    }
    return null;
  }
  function splash(x, y, z, n) {
    if (Cr.onSplash) Cr.onSplash(x, y, z, n); // 물보라 무지개(blossom.js)
    for (let i = 0, made = 0; i < NSPL && made < n; i++) {
      const s = sps[i]; if (s.life > 0) continue;
      const a = Math.random() * 6.28, r = 0.6 + Math.random() * 1.6;
      s.x = x + Math.cos(a) * 0.3; s.y = y; s.z = z + Math.sin(a) * 0.3; s.vx = Math.cos(a) * r; s.vz = Math.sin(a) * r; s.vy = 2.5 + Math.random() * 3; s.life = 0.9 + Math.random() * 0.5; made++;
    }
  }
  const JT = 1.7, JL = 7, JH = 2.8;
  function tickDolphins(dt, o) {
    const w = W(), wy = w.SEA + 0.88;
    if (dols[0].t < 0 && dols[1].t < 0) {
      dolT -= dt;
      if (dolT <= 0) {
        dolT = 4 + Math.random() * 5;
        const j = findJump(o);
        if (j) dols.forEach((d, i) => { d.t = -i * 0.35 + 0.0001; d.dx = j[2]; d.dz = j[3]; d.x = j[0] - j[3] * (i ? 1.4 : 0) - j[2] * i * 0.8; d.z = j[1] + j[2] * (i ? 1.4 : 0) - j[3] * i * 0.8; d.sp = 0; });
      }
    }
    let any = false;
    for (let i = 0; i < NDOL; i++) {
      const d = dols[i];
      if (d.t === -1) { tmp.position.set(0, -60, 0); tmp.scale.setScalar(0); tmp.updateMatrix(); dol.setMatrixAt(i, tmp.matrix); continue; }
      d.t += dt;
      if (d.t < 0) { tmp.position.set(0, -60, 0); tmp.scale.setScalar(0); tmp.updateMatrix(); dol.setMatrixAt(i, tmp.matrix); any = true; continue; }
      const u = d.t / JT;
      if (u >= 1) { d.t = -1; splash(d.x + d.dx * JL, wy, d.z + d.dz * JL, 22); continue; }
      if (!d.sp && u > 0.08) { d.sp = 1; splash(d.x + d.dx * JL * 0.08, wy, d.z + d.dz * JL * 0.08, 16); }
      any = true;
      const y = wy - 0.9 + (JH + 0.9) * 4 * u * (1 - u), dy = (JH + 0.9) * 4 * (1 - 2 * u) / JL;
      tmp.position.set(d.x + d.dx * JL * u, y, d.z + d.dz * JL * u);
      tmp.rotation.set(-Math.atan(dy), Math.atan2(d.dx, d.dz), 0, 'YXZ'); tmp.scale.setScalar(1.1); tmp.updateMatrix();
      tmp.rotation.order = 'XYZ';
      dol.setMatrixAt(i, tmp.matrix);
    }
    dol.instanceMatrix.needsUpdate = true;
    return any;
  }
  function tickSplash(dt) {
    let n = 0, live = false;
    for (let i = 0; i < NSPL; i++) {
      const s = sps[i];
      if (s.life > 0) { s.life -= dt; s.vy -= 9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; live = true; }
      splPos[n * 3] = s.x; splPos[n * 3 + 1] = s.life > 0 ? s.y : -99; splPos[n * 3 + 2] = s.z; splA[n] = Math.max(0, Math.min(1, s.life * 1.5)); n++;
    }
    splGeo.attributes.position.needsUpdate = true; splGeo.attributes.aA.needsUpdate = true;
    return live;
  }

  // ---------- 오리 V자 물결 ----------
  function tickWake(o) {
    const fams = G.Pals && G.Pals._fams; if (!fams) return 0;
    const wy = W().SEA + 0.9; let n = 0;
    for (const f of fams) {
      if (!f.on) continue;
      tmp.position.set(f.x, wy, f.z); tmp.rotation.set(0, f.a, 0); tmp.scale.set(2.4, 1, 3); tmp.updateMatrix(); wake.setMatrixAt(n++, tmp.matrix);
      for (let k = 0; k < 4 && n < NWAKE; k++) {
        const t = f.trail[Math.min(39, 6 + k * 6)];
        tmp.position.set(t[0], wy + 0.002 * (k + 1), t[1]); tmp.rotation.set(0, t[2], 0); tmp.scale.set(1.1, 1, 1.4); tmp.updateMatrix(); wake.setMatrixAt(n++, tmp.matrix);
      }
    }
    wake.count = n; wake.instanceMatrix.needsUpdate = true;
    return n;
  }

  // ---------- 아침 물안개 ----------
  function spawnMist(m, cx, cz) {
    const w = W();
    for (let k = 0; k < 8; k++) {
      const x = cx + (Math.random() - 0.5) * 60, z = cz + (Math.random() - 0.5) * 60;
      const xi = Math.floor(x), zi = Math.floor(z);
      if (w.get(xi, w.SEA, zi) !== w.B.WATER || w.get(xi, w.SEA + 1, zi)) continue;
      m.on = true; m.x = x; m.z = z; m.s = 7 + Math.random() * 8; m.r = Math.random() * 6.28; m.y = w.SEA + 1.0 + Math.random() * 1.3; return;
    }
    m.on = false;
  }
  function morning() {
    const C = G.City; if (!C || W().mode !== 'kingdom') return 0;
    const t = C.t, DAY = 240, NIGHT = 75;
    if (t > DAY + NIGHT - 15) return (t - (DAY + NIGHT - 15)) / 15;
    if (t < 45) return 1;
    return Math.max(0, 1 - (t - 45) / 40);
  }

  // ---------- 눈 덮개 ----------
  function buildSnow(cx, cz) {
    const w = W(), B = w.B; let n = 0;
    for (let z = cz - SR; z <= cz + SR; z++) for (let x = cx - SR; x <= cx + SR; x++) {
      if (n >= NSNOW || x < 0 || z < 0 || x >= w.SX || z >= w.SZ || (x - cx) ** 2 + (z - cz) ** 2 > SR * SR) continue;
      let y = w.SY - 1; while (y > 0 && !w.get(x, y, z)) y--;
      const v = w.get(x, y, z);
      if (!v || v === B.WATER || v === B.GLASS || v === B.ICE || (w.isDoor && w.isDoor(v))) continue;
      tmp.position.set(x + 0.5, y + 1.005, z + 0.5); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix();
      snow.setMatrixAt(n++, tmp.matrix);
    }
    snow.count = n; snow.instanceMatrix.needsUpdate = true;
  }

  Cr.update = function (dt, o) {
    if (!bee) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, rain = G.Weather && G.Weather.kind, lit = Math.min(1, o.L + 0.15);
    // 🐝 꿀벌: 밝은 낮, 비·눈 안 올 때
    flT -= dt;
    const fk = Math.round(o.me.x / 5) + ',' + Math.round(o.me.z / 5) + w.mode;
    if (walk && (flT <= 0 || fk !== flKey)) { flT = 3; flKey = fk; scanFlowers(Math.floor(o.me.x), Math.floor(o.me.z)); }
    const beesOn = walk && o.L > 0.8 && !rain && flowers.length > 0;
    bee.visible = beesOn && tickBees(dt, o) > 0;
    if (!beesOn) for (const b of bees) b.on = false;
    if (bee.visible) bee.material.color.setScalar(lit);
    // 🐬 돌고래: 왕국·창조의 바다, 밝을 때
    dolOn = w.mode !== 'war' && o.L > 0.5;
    if (dolOn) { dol.visible = tickDolphins(dt, o); dol.material.color.setScalar(lit); }
    else { dol.visible = false; for (const d of dols) d.t = -1; }
    spl.visible = tickSplash(dt);
    // 〰 오리 물결
    wake.visible = walk && G.Pals && G.Pals._fams && w.mode !== 'war' && o.L > 0.22 && tickWake(o) > 0;
    if (wake.visible) uWake.value = Math.min(1, o.L + 0.2);
    // 🌫 아침 물안개
    const mo = morning() * (rain ? 0.4 : 1);
    mist.visible = mo > 0.02;
    if (mist.visible) {
      const cx = o.cam.position.x, cz = o.cam.position.z;
      for (let i = 0; i < NMIST; i++) {
        const m = mists[i];
        m.x += dt * 0.35; m.z += dt * 0.12; m.r += dt * 0.02 * (m.k - 0.5);
        if (!m.on || Math.abs(m.x - cx) > 40 || Math.abs(m.z - cz) > 40) spawnMist(m, cx, cz);
        if (m.on) { tmp.position.set(m.x, m.y + Math.sin(o.time * 0.3 + m.k * 9) * 0.08, m.z); tmp.rotation.set(0, m.r, 0); tmp.scale.set(m.s * (1 + 0.08 * Math.sin(o.time * 0.4 + m.k * 5)), 1, m.s); }
        else { tmp.position.set(0, -60, 0); tmp.scale.setScalar(0); tmp.rotation.set(0, 0, 0); }
        tmp.updateMatrix(); mist.setMatrixAt(i, tmp.matrix);
      }
      mist.count = NMIST; mist.instanceMatrix.needsUpdate = true;
      mist.material.opacity = mo * 0.95;
      mist.material.color.setRGB(Math.min(1, o.L + 0.1), Math.min(1, o.L + 0.12), Math.min(1, o.L + 0.18));
    } else for (const m of mists) m.on = false;
    // ❄ 눈 덮개: 눈이 오면 쌓이고, 그치면 천천히 녹아요
    if (false && rain === 'snow') snowAmt = Math.min(1, snowAmt + dt / 22); // 눈은 없애요(사용자 12/13): 눈 덮개·눈사람도 안 생겨요
    else snowAmt = Math.max(0, snowAmt - dt / (rain === 'rain' ? 25 : 160));
    if (w.mode === 'war') snowAmt = 0;
    snow.visible = walk && snowAmt > 0.02;
    if (snow.visible) {
      const sx = Math.floor(o.me.x), sz = Math.floor(o.me.z), key = Math.round(sx / 3) + ',' + Math.round(sz / 3) + w.mode + (w.dirty ? w.dirty.size : 0);
      if (key !== snowKey) { snowKey = key; buildSnow(sx, sz); }
      uAmt.value = snowAmt; uC.value.set(o.me.x, o.me.z);
      snow.material.color.setRGB(Math.min(1, o.L * 1.02 + 0.05), Math.min(1, o.L * 1.02 + 0.06), Math.min(1, o.L + 0.12));
    } else snowKey = '';
  };
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Cr.spots = () => { const a = []; if (dol && dol.visible) for (const d of dols) if (d.t >= 0) a.push(['dolphin', d.x, d.z]); return a; };
})(window.G);
