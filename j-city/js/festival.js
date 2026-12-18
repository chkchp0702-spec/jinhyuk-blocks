// J-City — 밤 연못 물방울 요정(빛 알갱이가 물 위를 통통 튀어 다니며 동그란 물결) · 축제 깃발 줄(무지개 삼각 깃발 펄럭 + 밤엔 꼬마 전구 반짝)
//          · 하늘을 둥실 지나가는 고래 비행선(꼬리·지느러미 파닥, 프로펠러 빙글, 밤엔 곤돌라 창문·꼬마 전구 불빛)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 요정(+꼬리 빛·물결) 1 · 깃발 줄 1 · 고래 비행선 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const F = G.Festival = {};
  const NFA = 12, NTR = 3, NGL = 4, NFLAG = 11, SPAN = 8;
  const uTime = { value: 0 }, uNight = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let fairy, fGeo, glMesh, whale;
  const fairies = [], waters = [];
  let waterKey = '', glKey = '', glSpots = [];
  const wh = { a: Math.random() * 6.28, cx: 0, cz: 0, init: false };
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  const uH = () => (window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.5)) / 2;
  function merge(parts, extras) {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni), ex = {};
    for (const e of extras || []) ex[e] = new Float32Array(nv);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c);
      for (let i = 0; i < n; i++) {
        clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b;
        for (const e in ex) { const v = p.a && p.a[e]; ex[e][ov + i] = typeof v === 'function' ? v(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : (v || 0); }
      }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    for (const e in ex) g.setAttribute(e, new THREE.BufferAttribute(ex[e], 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  }
  const mtx = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const bx = (w, h, d, x, y, z, c, a, rx, ry, rz) => ({ g: new THREE.BoxGeometry(w, h, d), m: mtx(x, y, z, rx, ry, rz), c, a });
  const sph = (r, x, y, z, sx, sy, sz, c, a) => { const g = new THREE.SphereGeometry(r, 10, 7); g.scale(sx, sy, sz); return { g, m: mtx(x, y, z), c, a }; };
  function tri(ax, ay, bx2, by, cx, cy, z, c, a) { // 앞뒤 두 장 (깃발)
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([ax, ay, z, bx2, by, z, cx, cy, z, ax, ay, z - 0.005, cx, cy, z - 0.005, bx2, by, z - 0.005], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
    g.setIndex([0, 1, 2, 3, 4, 5]); return { g, c, a };
  }
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  function animLambert(name, head, begin, frag) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uNight = uNight;
      sh.vertexShader = 'uniform float uTime, uNight;\n' + head + '\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (begin || ''));
      if (frag) sh.fragmentShader = 'uniform float uTime, uNight;\n' + frag[0] + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + frag[1]);
    };
    m.customProgramCacheKey = () => 'festival-' + name;
    return m;
  }
  function isWaterTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return xi > 0 && zi > 0 && xi < w.SX && zi < w.SZ && w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }

  F.init = function (scene) {
    // ---------- 🧚 물방울 요정: 점 하나 = 요정 / 꼬리 빛 / 물결 고리 ----------
    const N = NFA * (2 + NTR);
    fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    fGeo.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(N), 1));   // 0 요정 · 1 꼬리 · 2 물결
    fGeo.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(N), 1));   // 크기·진하기 (물결은 진행 0→1)
    fGeo.setAttribute('aHue', new THREE.BufferAttribute(new Float32Array(N), 1));
    fGeo.setDrawRange(0, 0);
    fairy = new THREE.Points(fGeo, new THREE.ShaderMaterial({
      uniforms: { uH: { value: 300 }, uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aK, aV, aHue; uniform float uH; varying float vK, vV, vHue;
        void main(){ vK = aK; vV = aV; vHue = aHue; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          float s = aK < 0.5 ? 0.55 * aV : aK < 1.5 ? 0.3 * aV : 0.25 + aV * 1.1;
          gl_PointSize = min(120.0, s * projectionMatrix[1][1] * uH / max(0.4, -mv.z)); }`,
      fragmentShader: `uniform float uTime; varying float vK, vV, vHue;
        void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
          vec3 c = 0.6 + 0.4 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + vHue));
          float a;
          if (vK < 0.5) { float core = exp(-r * r * 9.0), halo = exp(-r * r * 2.6) * 0.45;
            float st = max(0.0, 1.0 - abs(p.x) * 9.0) * max(0.0, 1.0 - abs(p.y) * 1.3) + max(0.0, 1.0 - abs(p.y) * 9.0) * max(0.0, 1.0 - abs(p.x) * 1.3);
            st *= 0.6 + 0.4 * sin(uTime * 9.0 + vHue * 40.0);
            a = core + halo + st * 0.7; c = mix(c, vec3(1.0), core * 0.7); }
          else if (vK < 1.5) { a = exp(-r * r * 5.0) * 0.6 * vV; }
          else { float ring = smoothstep(0.72, 0.88, r) * (1.0 - smoothstep(0.88, 1.0, r)); a = ring * (1.0 - vV) * 0.8; c = mix(c, vec3(0.85, 1.0, 1.0), 0.5); }
          gl_FragColor = vec4(c * a, a); }`
    }));
    fairy.frustumCulled = false; fairy.visible = false; fairy.renderOrder = 7; scene.add(fairy);
    for (let i = 0; i < NFA; i++) fairies.push({ on: false, x: 0, y: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, p: 1, dur: 1, hgt: 1, wait: 0, hue: Math.random(), rip: 1, rx: 0, rz: 0, tr: [], pop: 0 });

    // ---------- 🎏 축제 깃발 줄: 기둥 둘(0,·)·(SPAN,·) 사이에 처진 줄 + 무지개 삼각 깃발 + 꼬마 전구 ----------
    const PT = 3.9, SAG = 0.85, yAt = (t) => PT - SAG * 4 * t * (1 - t);
    const gp = [];
    for (const x of [0, SPAN]) {
      gp.push(bx(0.18, 4.2, 0.18, x, 2.1, 0, 0xb07a48), bx(0.26, 0.12, 0.26, x, 0.06, 0, 0x8a5a32),
        bx(0.24, 0.08, 0.24, x, 4.22, 0, 0x8a5a32), sph(0.15, x, 4.38, 0, 1, 1, 1, 0xffd23a, { aGl: 0.6 }));
      for (const y of [1.2, 2.4]) gp.push(bx(0.2, 0.14, 0.2, x, y, 0, x ? 0x3a8ae8 : 0xe84a5a)); // 기둥 띠 무늬
    }
    const SEGN = 14;
    for (let s = 0; s < SEGN; s++) {
      const t0 = s / SEGN, t1 = (s + 1) / SEGN, x0 = t0 * SPAN, x1 = t1 * SPAN, y0 = yAt(t0), y1 = yAt(t1), L = Math.hypot(x1 - x0, y1 - y0);
      gp.push(bx(L + 0.02, 0.035, 0.035, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0xf4ecd8, { aSw: (s + 0.5) / SEGN }, 0, 0, Math.atan2(y1 - y0, x1 - x0)));
    }
    const RB = [0xff4a4a, 0xff9a2a, 0xffe03a, 0x4ad04a, 0x3aa0ff, 0x7a5aff, 0xff6ac8];
    for (let k = 0; k < NFLAG; k++) {
      const t = (k + 0.75) / (NFLAG + 0.5), xc = t * SPAN, w = 0.3, ya = yAt(Math.max(0, t - w / SPAN)), yb = yAt(Math.min(1, t + w / SPAN)), yc = yAt(t);
      const swk = t, ph = k * 1.3;
      gp.push(tri(xc - w, ya, xc + w, yb, xc, yc - 0.7, 0, RB[k % RB.length], { aSw: swk, aPh: ph, aFl: (x, y) => Math.max(0, (yc - y) / 0.7) }));
      gp.push(tri(xc - w * 0.5, ya - 0.05, xc + w * 0.5, yb - 0.05, xc, yc - 0.42, 0.006, 0xffffff, { aSw: swk, aPh: ph, aFl: (x, y) => Math.max(0, (yc - y) / 0.7) * 0.6 })); // 흰 속 무늬
      if (k < NFLAG - 1) { // 깃발 사이 꼬마 전구
        const tb = (k + 1.25) / (NFLAG + 0.5);
        gp.push(sph(0.1, tb * SPAN, yAt(tb) - 0.12, 0, 1, 1.25, 1, [0xffe08a, 0xff9ac8, 0x9ae8ff, 0xb8ff8a][k % 4], { aSw: tb, aGl: 1, aPh: k * 2.1 }));
      }
    }
    const gg = merge(gp, ['aSw', 'aFl', 'aPh', 'aGl']);
    const gm = animLambert('garland', 'attribute float aSw, aFl, aPh, aGl; varying float vGl, vPh;', `
        vGl = aGl; vPh = aPh;
        float sw = sin(uTime * 1.3 + instanceMatrix[3].x * 0.7) * 0.14 * sin(aSw * 3.1416);
        transformed.z += sw + aFl * (sin(uTime * 6.0 + aPh + instanceMatrix[3].z) * 0.16 + 0.05);
        transformed.x += aFl * sin(uTime * 4.3 + aPh) * 0.04;`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vGl * vColor * (uNight * (1.1 + 0.6 * sin(uTime * 3.0 + vPh)) + 0.08);']);
    gm.side = THREE.DoubleSide;
    glMesh = new THREE.InstancedMesh(gg, gm, NGL);
    for (let i = 0; i < NGL; i++) hide(glMesh, i);
    glMesh.frustumCulled = false; glMesh.visible = false; scene.add(glMesh);

    // ---------- 🐋 고래 비행선 (+z 앞: 머리, 꼬리는 -z) ----------
    const BL = 0x4a8ae8, BD = 0x3a6ac8, BE = 0xeaf4ff, WD = 0x9a6a3a, YW = 0xffd23a;
    const wp = [
      sph(1, 0, 0, 0, 2.2, 2.0, 4.6, BL), sph(1, 0, -0.55, 0.3, 1.95, 1.5, 4.0, BE), // 몸통 · 하얀 배
      sph(1, 0, 0.15, -3.9, 1.3, 1.25, 2.2, BL), sph(1, 0, 0.3, -5.4, 0.7, 0.7, 1.4, BL, { aTl: 0.5 }),
      bx(3.4, 0.16, 1.2, 0, 0.45, -6.6, BD, { aTl: 1 }), bx(1.3, 0.14, 0.9, -1.4, 0.45, -7.1, BD, { aTl: 1 }, 0, 0.5, 0), bx(1.3, 0.14, 0.9, 1.4, 0.45, -7.1, BD, { aTl: 1 }, 0, -0.5, 0),
      bx(0.14, 0.9, 1.4, -2.15, -0.5, 1.0, BD, { aFn: -1 }, 0, 0, 0.5), bx(0.14, 0.9, 1.4, 2.15, -0.5, 1.0, BD, { aFn: 1 }, 0, 0, -0.5),
      bx(0.12, 0.9, 1.4, 0, 2.15, -1.2, BD, null, 0.3, 0, 0), // 등 지느러미
      sph(0.36, -1.5, 0.55, 3.55, 1, 1, 0.5, 0xffffff), sph(0.36, 1.5, 0.55, 3.55, 1, 1, 0.5, 0xffffff),
      sph(0.2, -1.56, 0.55, 3.7, 1, 1, 0.5, 0x15202a), sph(0.2, 1.56, 0.55, 3.7, 1, 1, 0.5, 0x15202a),
      sph(0.07, -1.5, 0.66, 3.82, 1, 1, 0.5, 0xffffff), sph(0.07, 1.62, 0.66, 3.82, 1, 1, 0.5, 0xffffff),
      sph(0.28, -1.55, -0.05, 3.6, 1, 0.6, 0.4, 0xff9ab8), sph(0.28, 1.55, -0.05, 3.6, 1, 0.6, 0.4, 0xff9ab8),
      bx(1.4, 0.08, 0.1, 0, -0.35, 4.42, 0x2a3a5a, null, 0, 0, 0), // 웃는 입
      bx(0.1, 0.45, 0.1, 0, 2.15, 2.3, 0x8ac8ff), sph(0.18, 0, 2.45, 2.3, 1, 1, 1, 0xbfe6ff) // 숨구멍 + 물방울 장식
    ];
    for (let k = 0; k < 5; k++) wp.push(bx(2.6, 0.05, 0.12, 0, -1.55 + k * 0.08, 2.3 - k * 0.7, 0xc8d8ea)); // 배 주름
    // 곤돌라 (줄 넷 + 나무 상자 + 창문)
    for (const sx of [-0.7, 0.7]) for (const sz of [-0.7, 1.1]) wp.push(bx(0.04, 1.0, 0.04, sx, -2.15, sz, 0x6a4a2a));
    wp.push(bx(1.9, 0.75, 2.6, 0, -2.95, 0.2, WD), bx(2.0, 0.1, 2.7, 0, -2.55, 0.2, 0xc8443a), bx(2.0, 0.1, 2.7, 0, -3.33, 0.2, 0x7a4a24));
    for (const s of [-1, 1]) for (const z of [-0.6, 0.2, 1.0]) wp.push(bx(0.04, 0.34, 0.4, s * 0.96, -2.92, z, 0xffe6a0, { aGl: 1 }));
    wp.push(bx(0.9, 0.34, 0.04, 0, -2.92, 1.51, 0xffe6a0, { aGl: 1 }));
    // 프로펠러 (곤돌라 뒤, 중심 0,-2.95,-1.3)
    wp.push(bx(0.16, 0.16, 0.3, 0, -2.95, -1.2, 0x555555));
    for (let k = 0; k < 3; k++) { const a = k * 2.094; wp.push(bx(0.16, 0.9, 0.04, Math.sin(a) * 0.45, -2.95 + Math.cos(a) * 0.45, -1.38, 0xe8e8e8, { aPr: 1 }, 0, 0, -a)); }
    // 꼬마 전구 줄 (등 위 머리→꼬리) + 작은 깃발 줄
    for (let k = 0; k < 9; k++) {
      const z = 3.6 - k * 1.05, yy = 2.0 * Math.sqrt(Math.max(0.05, 1 - (z / 4.8) ** 2)) + 0.12;
      wp.push(sph(0.11, 0, yy, z, 1, 1, 1, [0xffe08a, 0xff9ac8, 0x9ae8ff][k % 3], { aGl: 1, aPh: k * 1.7 }));
    }
    for (let k = 0; k < 6; k++) { const z = 3.0 - k * 1.25, yy = 2.0 * Math.sqrt(Math.max(0.05, 1 - (z / 4.8) ** 2)) - 0.2; for (const s of [-1, 1]) wp.push(bx(0.06, 0.32, 0.32, s * 1.95 * Math.sqrt(Math.max(0.1, 1 - (z / 4.8) ** 2)), yy - 0.9, z, RB[(k + (s > 0 ? 3 : 0)) % RB.length], null, 0.785, 0, 0)); }
    for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) { const z = 3.2 - k * 1.1, rr = Math.sqrt(Math.max(0.05, 1 - (z / 4.6) ** 2)); wp.push(sph(0.1, sd * 2.2 * rr + sd * 0.05, -0.2, z, 1, 1, 1, [0xffe08a, 0x9ae8ff, 0xff9ac8][k % 3], { aGl: 1, aPh: k * 1.3 + sd })); } // 옆구리 꼬마 전구
    const wg = merge(wp, ['aTl', 'aFn', 'aPr', 'aGl', 'aPh']);
    const wm = animLambert('whale', 'attribute float aTl, aFn, aPr, aGl, aPh; varying float vGl, vPh;', `
        vGl = aGl; vPh = aPh;
        if (aTl > 0.0) { float a = sin(uTime * 1.6) * 0.28 * aTl; float py = transformed.y - 0.3, pz = transformed.z + 4.6; float c = cos(a), s = sin(a); transformed.y = 0.3 + py * c - pz * s; transformed.z = -4.6 + py * s + pz * c; }
        if (aFn != 0.0) transformed.y += sin(uTime * 2.2) * 0.25 * abs(transformed.x) * 0.5 * aFn * sign(transformed.x);
        if (aPr > 0.5) { float a = uTime * 18.0; float qx = transformed.x, qy = transformed.y + 2.95; float c = cos(a), s = sin(a); transformed.x = qx * c - qy * s; transformed.y = -2.95 + qx * s + qy * c; }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * uNight * (vGl * (1.0 + 0.5 * sin(uTime * 2.5 + vPh)) + 0.16);']);
    whale = new THREE.Mesh(wg, wm);
    whale.frustumCulled = false; whale.visible = false; scene.add(whale);
  };

  // ---------- 🧚 요정 ----------
  function scanWater(cx, cz) {
    waters.length = 0;
    const R = 16;
    for (let x = Math.floor(cx) - R; x <= Math.floor(cx) + R; x++) for (let z = Math.floor(cz) - R; z <= Math.floor(cz) + R; z++) {
      const d = (x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2; if (d > R * R || d < 4) continue;
      if (isWaterTop(x + 0.5, z + 0.5)) waters.push(x + 0.5, z + 0.5);
    }
  }
  function placeFairy(f, me) {
    const n = waters.length / 2; if (!n) return false;
    let k = Math.floor(Math.random() * n);
    for (let t = 0; t < 12; t++) { const j = Math.floor(Math.random() * n); if (Math.hypot(waters[j * 2] - me.x, waters[j * 2 + 1] - me.z) < 10) { k = j; break; } } // 가까운 물 먼저
    const x = waters[k * 2], z = waters[k * 2 + 1];
    Object.assign(f, { on: true, x, z, y: W().SEA + 0.95, fx: x, fz: z, tx: x, tz: z, p: 1, wait: Math.random() * 1.5, pop: 0, hx: x, hz: z, rip: 1 });
    f.tr.length = 0; return true;
  }
  function tickFairy(f, dt, o) {
    const wy = W().SEA + 0.95;
    f.pop = Math.min(1, f.pop + dt * 0.8);
    if (f.rip < 1) f.rip = Math.min(1, f.rip + dt * 1.1);
    if (f.p < 1) {
      f.p = Math.min(1, f.p + dt / f.dur);
      const p = f.p; f.x = f.fx + (f.tx - f.fx) * p; f.z = f.fz + (f.tz - f.fz) * p; f.y = wy + 0.08 + Math.sin(p * Math.PI) * f.hgt;
      if (f.p >= 1) { f.y = wy + 0.08; f.rip = 0; f.rx = f.x; f.rz = f.z; f.wait = 0.15 + Math.random() * 0.7; }
    } else {
      f.wait -= dt; f.y = wy + 0.08 + Math.sin(o.time * 6 + f.hue * 20) * 0.03;
      if (f.wait <= 0) {
        for (let k = 0; k < 8; k++) {
          const a = Math.random() * 6.28, L = 0.8 + Math.random() * 1.8;
          let nx = f.x + Math.cos(a) * L, nz = f.z + Math.sin(a) * L;
          if (Math.hypot(nx - f.hx, nz - f.hz) > 5) { nx = f.x + (f.hx - f.x) * 0.4; nz = f.z + (f.hz - f.z) * 0.4; }
          if (!isWaterTop(nx, nz)) continue;
          f.fx = f.x; f.fz = f.z; f.tx = nx; f.tz = nz; f.p = 0; f.dur = 0.55 + L * 0.18; f.hgt = 0.35 + L * 0.35; break;
        }
        if (f.p >= 1) f.wait = 0.4;
      }
    }
    f.tr.unshift(f.x, f.y, f.z); if (f.tr.length > NTR * 3 * 2) f.tr.length = NTR * 3 * 2; // 두 프레임 간격으로 꼬리
  }
  function writeFairies(o) {
    const P = fGeo.attributes.position.array, K = fGeo.attributes.aK.array, V = fGeo.attributes.aV.array, Hh = fGeo.attributes.aHue.array;
    let n = 0;
    const put = (x, y, z, k, v, h) => { P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; K[n] = k; V[n] = v; Hh[n] = h; n++; };
    for (const f of fairies) {
      if (!f.on) continue;
      const tw = 0.85 + Math.sin(o.time * 7 + f.hue * 30) * 0.15;
      put(f.x, f.y, f.z, 0, f.pop * tw, f.hue);
      for (let t = 0; t < NTR; t++) { const j = (t * 2 + 1) * 3; if (f.tr.length > j + 2) put(f.tr[j], f.tr[j + 1], f.tr[j + 2], 1, f.pop * (1 - t / NTR), f.hue); }
      if (f.rip < 1) put(f.rx, W().SEA + 0.9, f.rz, 2, f.rip, f.hue);
    }
    fGeo.setDrawRange(0, n);
    for (const k of ['position', 'aK', 'aV', 'aHue']) fGeo.attributes[k].needsUpdate = true;
    fairy.material.uniforms.uH.value = uH();
  }

  // ---------- 🎏 깃발 줄 자리 (16칸 구역마다 많아야 하나, hash 로 늘 같은 자리) ----------
  const glReg = new Map(), GR = 16;
  function clearCol(x, z, g) { const w = W(); for (let y = g; y <= g + 4; y++) if (w.get(x, y, z)) return false; return true; }
  function glIn(rx, rz) {
    const w = W(); let best = null;
    for (let x = rx * GR + 1; x < rx * GR + GR - 1; x++) for (let z = rz * GR + 1; z < rz * GR + GR - 1; z++) {
      if (x < 2 || z < 2 || x >= w.SX - SPAN - 3 || z >= w.SZ - SPAN - 3) continue;
      const h = hash(x, z, 131); if (h > 0.2 || (best && h >= best.h)) continue;
      const g = w.topSolid(x, z), t = w.get(x, g, z); if (t !== w.B.GRASS && t !== w.B.DIRT && t !== w.B.SAND) continue;
      const dirX = hash(x, z, 132) < 0.5;
      const ex = dirX ? x + SPAN : x, ez = dirX ? z : z + SPAN;
      if (w.topSolid(ex, ez) !== g) continue;
      const te = w.get(ex, g, ez); if (te === w.B.WATER || te === w.B.LEAF || te === w.B.LOG) continue;
      let ok = clearCol(x, z, g + 1) && clearCol(ex, ez, g + 1);
      for (let k = 1; k < SPAN && ok; k++) { const xi = dirX ? x + k : x, zi = dirX ? z : z + k, gy = w.topSolid(xi, zi); if (gy > g + 1) ok = false; for (let y = g + 2; y <= g + 5 && ok; y++) if (w.get(xi, y, zi)) ok = false; }
      if (ok) best = { x: x + 0.5, y: g + 1, z: z + 0.5, r: dirX ? 0 : -Math.PI / 2, h };
    }
    return best;
  }
  F.near = (x, z, r) => { // 이 자리 가까이에 깃발 줄이 있나요 (회전목마 carnival.js 가 겹치지 않으려고 물어봐요)
    const q = r + SPAN;
    for (let rx = Math.floor((x - q) / GR); rx <= Math.floor((x + q) / GR); rx++) for (let rz = Math.floor((z - q) / GR); rz <= Math.floor((z + q) / GR); rz++) {
      if (hash(rx, rz, 133) > 0.5) continue;
      const k = rx + ',' + rz; if (!glReg.has(k)) glReg.set(k, glIn(rx, rz));
      const p = glReg.get(k); if (!p) continue;
      const ux = p.r ? 0 : 1, uz = 1 - ux, t = Math.max(0, Math.min(SPAN, (x - p.x) * ux + (z - p.z) * uz));
      if (Math.hypot(p.x + ux * t - x, p.z + uz * t - z) < r) return true;
    }
    return false;
  };
  F.forget = () => { glReg.clear(); glKey = ''; }; // 놀이 도장을 찍으면 깃발 줄 자리를 다시 찾아요(마당 한가운데 기둥이 안 서게)
  function scanGarland(cx, cz) {
    const R = 34, c = [];
    for (let rx = Math.floor((cx - R) / GR); rx <= Math.floor((cx + R) / GR); rx++) for (let rz = Math.floor((cz - R) / GR); rz <= Math.floor((cz + R) / GR); rz++) {
      if (hash(rx, rz, 133) > 0.5) continue;
      const k = rx + ',' + rz; if (!glReg.has(k)) glReg.set(k, glIn(rx, rz));
      const p = glReg.get(k); if (!p) continue;
      const d = (p.x - cx) ** 2 + (p.z - cz) ** 2; if (d > R * R) continue;
      c.push({ ...p, d });
    }
    c.sort((a, b) => a.d - b.d); glSpots = c.slice(0, NGL);
    for (let i = 0; i < NGL; i++) {
      const p = glSpots[i]; if (!p) { hide(glMesh, i); continue; }
      tmp.position.set(p.x, p.y - 0.02, p.z); tmp.rotation.set(0, p.r, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); glMesh.setMatrixAt(i, tmp.matrix);
    }
    glMesh.instanceMatrix.needsUpdate = true;
  }

  F.update = function (dt, o) {
    if (!fairy) return;
    uTime.value = o.time; uNight.value = o.night;
    const w = W(), walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), me = o.me;

    // 🧚 밤 물방울 요정 (왕국·창조, 걸어 다닐 때)
    const fOn = walk && peace && o.night > 0.5;
    if (fOn) {
      const k = Math.round(me.x / 5) + ',' + Math.round(me.z / 5);
      if (k !== waterKey) { waterKey = k; scanWater(me.x, me.z); for (const f of fairies) if (f.on && Math.hypot(f.hx - me.x, f.hz - me.z) > 20) f.on = false; }
      for (const f of fairies) { if (!f.on) placeFairy(f, me); if (f.on) tickFairy(f, dt, o); }
      writeFairies(o);
    } else if (waterKey) { waterKey = ''; for (const f of fairies) f.on = false; }
    fairy.visible = fOn && fairies.some(f => f.on);

    // 🎏 축제 깃발 줄 (왕국·창조, 낮엔 깃발, 밤엔 전구)
    const gOn = walk && peace;
    if (gOn) { const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8); if (k !== glKey) { glKey = k; scanGarland(me.x, me.z); } } else glKey = '';
    glMesh.visible = gOn && glSpots.length > 0;
    if (glMesh.visible) glMesh.material.color.setScalar(Math.max(0.35, lit));

    // 🐋 고래 비행선 (세 세계 모두, 비 올 땐 쉬어요)
    const rain = G.Weather && G.Weather.kind ? 1 : 0;
    whale.visible = !rain;
    if (whale.visible) {
      if (!wh.init || Math.hypot(wh.cx - me.x, wh.cz - me.z) > 70) { wh.cx = me.x; wh.cz = me.z; wh.init = true; }
      wh.cx += (me.x - wh.cx) * Math.min(1, dt * 0.05); wh.cz += (me.z - wh.cz) * Math.min(1, dt * 0.05);
      wh.a += dt * 0.022;
      const R = 46, x = wh.cx + Math.cos(wh.a) * R, z = wh.cz + Math.sin(wh.a) * R;
      const cp = o.cam.position, baseY = 36 + Math.sin(o.time * 0.3) * 1.5, y = o.cityView ? Math.min(baseY, cp.y - 20) : baseY;
      whale.position.set(x, y, z);
      whale.rotation.set(Math.sin(o.time * 0.5) * 0.04, Math.atan2(-Math.sin(wh.a), Math.cos(wh.a)), Math.sin(o.time * 0.4) * 0.05, 'YXZ');
      whale.scale.setScalar(o.cityView ? 1.8 : 1.9);
      whale.material.color.setScalar(Math.max(0.4, lit));
    }
  };
  F._hideAll = () => { for (const m of [fairy, glMesh, whale]) if (m) m.visible = false; };
  F._dbg = () => ({ fairies: fairies.filter(f => f.on).length, waters: waters.length / 2, garlands: glSpots.map(p => [p.x, p.y, p.z, p.r]), whale: whale ? [+whale.position.x.toFixed(1), +whale.position.y.toFixed(1), +whale.position.z.toFixed(1)] : 0 });
  F._wh = wh;
})(window.G);
