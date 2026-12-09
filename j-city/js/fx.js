// J-City — 꾸밈 효과: 그라데이션 하늘·노을, 두툼한 구름, 발밑 그림자, 반짝이·폭죽 (모두 그리기 호출 1번씩)
window.G = window.G || {};
(function (G) {
  const FX = G.FX = {};
  let scene, dome, domeU, cloudMesh, cloudMat, shadow, pts, pGeo, pPos, pCol, P = [];
  const CT = 160; // 구름 무늬 한 판 크기 (3×3판을 이어 붙여 카메라를 따라가요)
  const tmp = new THREE.Object3D();

  FX.init = function (sc) {
    scene = sc;
    // ---------- 하늘 돔: 위는 진하고 아래는 옅게, 해 쪽은 환하게, 해질녘엔 붉은 띠 ----------
    domeU = {
      top: { value: new THREE.Color(0x3f8fe8) }, hor: { value: new THREE.Color(0xbfe6ff) },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: new THREE.Color(0xfff3c0) },
      dusk: { value: 0 }, night: { value: 0 }
    };
    dome = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 12), new THREE.ShaderMaterial({
      uniforms: domeU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 glow; uniform float dusk; uniform float night; varying vec3 vP;
        void main(){
          vec3 d = normalize(vP); float h = d.y;
          vec3 c = h > 0.0 ? mix(hor, top, pow(min(1.0, h * 1.6), 0.7)) : hor * (1.0 + h * 0.4);
          float s = max(0.0, dot(d, normalize(sunDir)));
          c += glow * (pow(s, 24.0) * 0.55 + pow(s, 5.0) * 0.18) * (1.0 - night);
          float band = exp(-abs(h - 0.03) * 9.0);
          c = mix(c, vec3(1.0, 0.42, 0.26), dusk * band * (0.55 + 0.45 * pow(s, 2.0)));
          c = mix(c, vec3(1.0, 0.72, 0.45), dusk * exp(-abs(h - 0.18) * 5.0) * 0.35);
          gl_FragColor = vec4(c, 1.0);
        }`
    }));
    // 땅·건물 다음에 그려서 하늘이 보이는 곳만 칠해요(휴대폰 부담 줄이기)
    dome.renderOrder = 50; dome.frustumCulled = false; scene.add(dome);

    // ---------- 두툼한 3D 구름: 여러 덩어리를 한 몸(메시 1개)으로 ----------
    const pos = [], col = [];
    let s = 777; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    function box(x, y, z, w, h, d) {
      const X = [x, x + w], Y = [y, y + h], Z = [z, z + d];
      const F = [[[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], 0.86], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0], 0.86],
        [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], 1], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], 0.72],
        [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1], 0.92], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0], 0.92]];
      for (const f of F) for (const k of [0, 1, 2, 0, 2, 3]) { const v = f[k]; pos.push(X[v[0]], Y[v[1]], Z[v[2]]); col.push(f[4], f[4], f[4] + 0.02); }
    }
    const base = [];
    for (let i = 0; i < 13; i++) {
      const cx = rnd() * CT, cz = rnd() * CT, cy = 36 + rnd() * 6, L = 6 + rnd() * 8, D = 4 + rnd() * 6;
      base.push([cx, cy, cz, L, 1.4, D]);
      base.push([cx + L * 0.2, cy + 1.4, cz + D * 0.2, L * 0.55, 1.3, D * 0.6]);
      if (rnd() > 0.4) base.push([cx - 2 - rnd() * 2, cy + 0.3, cz + 1, 3 + rnd() * 2, 1, D * 0.7]);
      if (rnd() > 0.5) base.push([cx + L * 0.35, cy + 2.7, cz + D * 0.3, L * 0.25, 1, D * 0.35]);
    }
    for (let tx = 0; tx < 3; tx++) for (let tz = 0; tz < 3; tz++) for (const b of base) box(b[0] + tx * CT, b[1], b[2] + tz * CT, b[3], b[4], b[5]);
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    cg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    cloudMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.93 });
    cloudMesh = new THREE.Mesh(cg, cloudMat); cloudMesh.frustumCulled = false; scene.add(cloudMesh);

    // ---------- 발밑 동그란 그림자 (여러 개를 한 번에: InstancedMesh) ----------
    const sc2 = document.createElement('canvas'); sc2.width = sc2.height = 64;
    const sg = sc2.getContext('2d'), gr = sg.createRadialGradient(32, 32, 4, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.7)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
    const shG = new THREE.PlaneGeometry(1, 1); shG.rotateX(-Math.PI / 2);
    shadow = new THREE.InstancedMesh(shG, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc2), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 160);
    shadow.count = 0; shadow.frustumCulled = false; shadow.renderOrder = 1; scene.add(shadow);

    // ---------- 반짝이·폭죽 (점 300개를 돌려 써요) ----------
    const N = 300;
    pGeo = new THREE.BufferGeometry(); pPos = new Float32Array(N * 3); pCol = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pPos[i * 3 + 1] = -9999; P.push({ t: 0 }); }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const st = document.createElement('canvas'); st.width = st.height = 32;
    const sx = st.getContext('2d'), g2 = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = g2; sx.fillRect(0, 0, 32, 32);
    pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.8, map: new THREE.CanvasTexture(st), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  };

  // ---------- 점 효과 ----------
  let pi = 0;
  function emit(x, y, z, vx, vy, vz, c, life, grav) {
    const p = P[pi]; pi = (pi + 1) % P.length;
    Object.assign(p, { x, y, z, vx, vy, vz, r: ((c >> 16) & 255) / 255, g: ((c >> 8) & 255) / 255, b: (c & 255) / 255, t: life, L: life, gr: grav });
  }
  const COLS = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ff72, 0xc77dff, 0xff9f1c, 0xffffff];
  // 건물 지을 때: 터 둘레에서 금빛 반짝이가 솟아올라요
  FX.sparkle = function (x0, y, z0, w, d) {
    for (let i = 0; i < 70; i++) {
      const x = x0 + Math.random() * w, z = z0 + Math.random() * d;
      emit(x, y + Math.random() * 2, z, (Math.random() - .5) * 0.6, 1.5 + Math.random() * 3, (Math.random() - .5) * 0.6, Math.random() < 0.7 ? 0xffe27a : 0xffffff, 1 + Math.random() * 0.8, -0.6);
    }
  };
  // 작은 빛 터짐 (마법 구슬 꼬리·맞은 자리)
  FX.pop = function (x, y, z, c, n, sp) {
    sp = sp || 2.5;
    for (let i = 0; i < n; i++) emit(x, y, z, (Math.random() - .5) * sp, (Math.random() - .3) * sp, (Math.random() - .5) * sp, c, 0.35 + Math.random() * 0.35, 1);
  };
  // 폭죽: 하늘로 올라가 동그랗게 펑!
  const rockets = [];
  FX.fireworks = function (cx, cy, cz, n) {
    for (let i = 0; i < (n || 6); i++) rockets.push({ x: cx + (Math.random() - .5) * 18, z: cz + (Math.random() - .5) * 18, y: cy, top: cy + 12 + Math.random() * 8, wait: i * 0.45 + Math.random() * 0.2, c: COLS[(Math.random() * COLS.length) | 0] });
  };
  function boom(x, y, z, c) {
    const c2 = COLS[(Math.random() * COLS.length) | 0];
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1), sp = 6 + Math.random() * 1.5;
      emit(x, y, z, Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp, i % 3 ? c : c2, 1.3 + Math.random() * 0.5, 4);
    }
  }

  // ---------- 매 프레임 ----------
  const SKY_TOP_D = new THREE.Color(0x2f86ea), SKY_TOP_N = new THREE.Color(0x050a1e), tc = new THREE.Color(), CL_N = new THREE.Color(0x46507a), CL_E = new THREE.Color(0xffc1a6);
  FX.update = function (dt, o) {
    const cam = o.cam;
    // 하늘
    dome.position.copy(cam.position);
    domeU.hor.value.copy(o.sky);
    tc.copy(SKY_TOP_N).lerp(SKY_TOP_D, Math.max(0, Math.min(1, (o.L - 0.38) / 0.62)));
    if (G.Weather && G.Weather.dark > 0) tc.lerp(o.sky, G.Weather.dark * 0.6);
    domeU.top.value.copy(tc);
    domeU.dusk.value = Math.min(1, o.dusk);
    domeU.night.value = Math.max(0, Math.min(1, (0.8 - o.L) / 0.42));
    if (o.sunPos) domeU.sunDir.value.copy(o.sunPos).sub(cam.position);
    // 구름 (3×3판을 카메라 근처로 옮겨서 끝없이 이어져 보여요)
    cloudMesh.visible = !o.cityView;
    if (cloudMesh.visible) {
      const off = (o.time * 0.6) % CT;
      cloudMesh.position.set(Math.floor((cam.position.x - off) / CT) * CT + off - CT, 0, Math.floor(cam.position.z / CT) * CT - CT);
      tc.setRGB(1, 1, 1).lerp(CL_N, domeU.night.value * 0.85);
      if (o.dusk > 0) tc.lerp(CL_E, Math.min(0.6, o.dusk * 0.6));
      if (G.Weather && G.Weather.dark > 0) tc.multiplyScalar(1 - G.Weather.dark * 0.4); // 비구름은 회색으로
      cloudMat.color.copy(tc);
    }
    // 그림자
    let n = 0;
    const add = (x, y, z, r) => { if (n >= 160) return; tmp.position.set(x, y + 0.03, z); tmp.scale.set(r, 1, r); tmp.updateMatrix(); shadow.setMatrixAt(n++, tmp.matrix); };
    const W = G.W, onG = y => Math.floor(y + 0.2);
    const near = (x, z) => Math.abs(x - cam.position.x) < 70 && Math.abs(z - cam.position.z) < 70;
    for (const w of (G.City && G.City.walkers) || []) if (w.g.visible && near(w.x, w.z)) add(w.x, onG(w.g.position.y), w.z, 0.85);
    if (G.Mon && o.kingdom) for (const m of G.Mon.list) if (near(m.x, m.z)) { const gy = m.T.fly ? W.topSolid(m.x | 0, m.z | 0) + 1 : onG(m.y); add(m.x, gy, m.z, m.t === 'king' ? 2.6 : m.t === 'golem' ? 1.6 : m.T.fly ? 0.7 : 1.1 * (m.sc || 1)); }
    if (o.war && G.War) for (const u of G.War.units()) if (near(u.x, u.z)) add(u.x, onG(u.y), u.z, u.T.big ? 1.6 : u.T.horse ? 1.3 : 0.85);
    if (G.Net) for (const w in G.Net.peers) { const p = G.Net.peers[w]; if (p.mesh && p.mesh.visible) add(p.mesh.position.x, W.topSolid(p.mesh.position.x | 0, p.mesh.position.z | 0) + 1, p.mesh.position.z, 0.85); }
    if (o.me) add(o.me.x, onG(o.me.y), o.me.z, 0.85);
    shadow.count = n; shadow.instanceMatrix.needsUpdate = true;
    // 폭죽 로켓
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.wait > 0) { r.wait -= dt; continue; }
      r.y += 16 * dt;
      emit(r.x + (Math.random() - .5) * 0.2, r.y, r.z + (Math.random() - .5) * 0.2, 0, -1, 0, 0xffe0a0, 0.35, 0);
      if (r.y >= r.top) { boom(r.x, r.y, r.z, r.c); rockets.splice(i, 1); }
    }
    // 점 움직이기
    for (let i = 0; i < P.length; i++) {
      const p = P[i], k = i * 3;
      if (p.t <= 0) { if (pPos[k + 1] > -9000) pPos[k + 1] = -9999; continue; }
      p.t -= dt; p.vy -= p.gr * dt; p.vx *= 1 - 1.2 * dt; p.vz *= 1 - 1.2 * dt; if (p.gr > 1) p.vy *= 1 - 1.2 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const f = Math.max(0, p.t / p.L) * (0.75 + 0.25 * Math.sin(p.t * 30 + i));
      pPos[k] = p.x; pPos[k + 1] = p.y; pPos[k + 2] = p.z; pCol[k] = p.r * f; pCol[k + 1] = p.g * f; pCol[k + 2] = p.b * f;
    }
    pts.material.size = o.cityView ? 2.4 : 0.8;
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  };
})(window.G);
