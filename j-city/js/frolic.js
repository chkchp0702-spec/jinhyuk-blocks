// J-City — 풀밭 토끼 가족(깡충깡충·귀 쫑긋·당근 오물오물, 다가가면 도망) · 연못가 바위 위 거북이 일광욕(다가가면 쏙 물속으로)
//          · 먼 바다 고래가 떠올라 푸우~ 물 뿜고 꼬리를 들며 잠수 · 꽃밭 알록달록 바람개비가 바람 따라 빙글빙글
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 토끼 1 · 거북이(+바위) 1 · 고래 1 · 물줄기 1 · 바람개비 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Fr = G.Frolic = {};
  const NF = 3, NR = NF * 3, NT = 2, NP = 12, NSP = 90;
  const uTime = { value: 0 }, uAng = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color(), v3 = new THREE.Vector3();
  let rab, rabG, tur, turG, whale, whG, spout, spPos, spA, pin, pinG;
  const fams = [], rabs = [], turs = [], sps = [];
  const wh = { st: 0, t: 0, wait: 3, x: 0, z: 0, dx: 0, dz: 1, sp1: 0, sp2: 0 };
  let famT = 0, turKey = '', pinKey = '', pins = [], nTur = 0;
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  function merge(parts, extras) {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni), ex = {};
    for (const e of extras || []) ex[e] = new Float32Array(nv);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c); for (let i = 0; i < n; i++) { clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b; for (const e in ex) ex[e][ov + i] = (p.a && p.a[e]) || 0; }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    for (const e in ex) g.setAttribute(e, new THREE.BufferAttribute(ex[e], 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  }
  const mtx = (x, y, z, rx, ry, rz, ord) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, ord || 'XYZ')), new THREE.Vector3(1, 1, 1));
  const bx = (w, h, d, x, y, z, c, a, rx, ry, rz, ord) => ({ g: new THREE.BoxGeometry(w, h, d), m: mtx(x, y, z, rx, ry, rz, ord), c, a });
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  function ground(x, z) {
    const w = W(), B = w.B, xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
    const g = w.topSolid(xi, zi), t = w.get(xi, g, zi);
    if (t !== B.GRASS && t !== B.DIRT && t !== B.SAND) return -1;
    if (w.get(xi, g + 1, zi) || w.get(xi, g + 2, zi)) return -1;
    return g + 1;
  }
  const under = (x, z, g) => W().get(Math.floor(x), g - 1, Math.floor(z));
  const grassAt = (x, z) => { const g = ground(x, z); return g >= 0 && under(x, z, g) === W().B.GRASS ? g : -1; };
  function isWaterTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return xi > 0 && zi > 0 && xi < w.SX && zi < w.SZ && w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  function deep(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return isWaterTop(x, z) && !w.get(xi, w.SEA + 2, zi); }
  // 움직이는 부분이 있는 빛 받는 재질 (재질마다 다른 셰이더가 되게 key)
  function animLambert(name, head, color, begin) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uAng = uAng;
      sh.vertexShader = 'uniform float uTime, uAng;\n' + head + '\n' + sh.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + (color || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (begin || ''));
    };
    m.customProgramCacheKey = () => 'frolic-' + name;
    return m;
  }

  Fr.init = function (scene) {
    // ---------- 🐰 토끼 (+z 앞) ----------
    const F = { aFur: 1 }, FH = { aFur: 1, aHead: 1 }, WH = 0xfff4ea;
    const rp = [
      bx(0.3, 0.26, 0.4, 0, 0.2, 0, 0xffffff, F), bx(0.34, 0.22, 0.22, 0, 0.16, -0.12, 0xffffff, F),
      bx(0.2, 0.16, 0.04, 0, 0.2, 0.2, WH),
      bx(0.06, 0.09, 0.08, -0.08, 0.045, 0.15, 0xffffff, F), bx(0.06, 0.09, 0.08, 0.08, 0.045, 0.15, 0xffffff, F),
      bx(0.09, 0.05, 0.2, -0.12, 0.025, -0.1, 0xffffff, F), bx(0.09, 0.05, 0.2, 0.12, 0.025, -0.1, 0xffffff, F),
      bx(0.13, 0.13, 0.1, 0, 0.25, -0.25, 0xffffff), // 솜뭉치 꼬리
      bx(0.25, 0.22, 0.22, 0, 0.36, 0.2, 0xffffff, FH),
      bx(0.13, 0.08, 0.06, 0, 0.31, 0.32, WH, { aHead: 1 }), bx(0.045, 0.035, 0.02, 0, 0.345, 0.355, 0xff8aa8, { aHead: 1 }),
      bx(0.02, 0.04, 0.01, 0, 0.29, 0.352, 0xd08080, { aHead: 1 }),
      bx(0.04, 0.055, 0.05, -0.115, 0.39, 0.25, 0x111111, { aHead: 1 }), bx(0.04, 0.055, 0.05, 0.115, 0.39, 0.25, 0x111111, { aHead: 1 }),
      bx(0.015, 0.018, 0.02, -0.128, 0.405, 0.26, 0xffffff, { aHead: 1 }), bx(0.015, 0.018, 0.02, 0.128, 0.405, 0.26, 0xffffff, { aHead: 1 }),
      bx(0.03, 0.03, 0.01, -0.07, 0.33, 0.33, 0xffb0c0, { aHead: 1 }), bx(0.03, 0.03, 0.01, 0.07, 0.33, 0.33, 0xffb0c0, { aHead: 1 }), // 볼
      bx(0.075, 0.28, 0.045, -0.065, 0.6, 0.17, 0xffffff, { aFur: 1, aHead: 1, aEar: -1 }), bx(0.075, 0.28, 0.045, 0.065, 0.6, 0.17, 0xffffff, { aFur: 1, aHead: 1, aEar: 1 }),
      bx(0.04, 0.21, 0.012, -0.065, 0.61, 0.195, 0xffa8bc, { aHead: 1, aEar: -1 }), bx(0.04, 0.21, 0.012, 0.065, 0.61, 0.195, 0xffa8bc, { aHead: 1, aEar: 1 }),
      // 당근 (오물오물할 때만 보여요)
      bx(0.055, 0.055, 0.2, 0.03, 0.29, 0.43, 0xff8a20, { aHead: 1, aCar: 1 }, 0, 0.25, 0), bx(0.035, 0.035, 0.05, 0.06, 0.29, 0.545, 0xff8a20, { aHead: 1, aCar: 1 }, 0, 0.25, 0),
      bx(0.03, 0.09, 0.03, 0.0, 0.31, 0.32, 0x3ab030, { aHead: 1, aCar: 1 }, 0.8, 0.25, 0.4), bx(0.03, 0.08, 0.03, 0.01, 0.3, 0.32, 0x4ac840, { aHead: 1, aCar: 1 }, -0.6, 0.25, -0.5)
    ];
    rabG = merge(rp, ['aFur', 'aHead', 'aEar', 'aCar']);
    const rA = new THREE.InstancedBufferAttribute(new Float32Array(NR * 4), 4); rabG.setAttribute('iA', rA); rabG.userData.a = rA.array; // 귀 왼·오른 · 오물 · 당근
    const rm = animLambert('rab', 'attribute float aFur, aHead, aEar, aCar; attribute vec4 iA;', `
        #ifdef USE_INSTANCING_COLOR
          if (aFur < 0.5) vColor.xyz = color.xyz;
        #endif`, `
        if (aEar != 0.0) { float a = -(aEar < 0.0 ? iA.x : iA.y); vec2 q = vec2(transformed.y - 0.46, transformed.z - 0.17); float c = cos(a), s = sin(a); transformed.y = 0.46 + q.x * c - q.y * s; transformed.z = 0.17 + q.x * s + q.y * c; transformed.x += aEar * max(0.0, transformed.y - 0.46) * 0.25; }
        if (aCar > 0.5) { vec3 cc = vec3(0.03, 0.3, 0.36); transformed = cc + (transformed - cc) * iA.w; }
        if (aHead > 0.5) { float nb = sin(uTime * 18.0 + instanceMatrix[3].x * 3.0) * iA.z; transformed.y += nb * 0.012; transformed.z += nb * 0.006; }`);
    rab = new THREE.InstancedMesh(rabG, rm, NR);
    const RC = [0xc89a6a, 0xffffff, 0xa8a0a0, 0xe0b890, 0x8a6a50, 0xf4ece4];
    for (let f = 0; f < NF; f++) fams.push({ on: false, x: 0, z: 0 });
    for (let i = 0; i < NR; i++) {
      const f = Math.floor(i / 3), mom = i % 3 === 0;
      rab.setColorAt(i, col.setHex(RC[(f * 2 + (mom ? 0 : (i % 3))) % RC.length]));
      rabs.push({ f, mom, on: false, x: 0, y: 0, z: 0, r: 0, hop: -1, n: 0, t: 1, fx: 0, fz: 0, fy: 0, tx: 0, tz: 0, ty: 0, run: 0, eL: 0, eR: 0, eT: 1, munch: 0, car: 0, s: mom ? 1.45 : 0.95 });
      hide(rab, i);
    }
    rab.frustumCulled = false; rab.visible = false; scene.add(rab);

    // ---------- 🐢 거북이 + 바위 (+z 앞, 물 쪽) ----------
    const R1 = 0x8a8a84, R2 = 0x76766e, R3 = 0x9a9a92, SH = 0x3a8a3a, SL = 0x5aae4a, SK = 0x8ac060, T = { aT: 1 };
    const tp = [
      bx(1.3, 0.8, 1.15, 0, -0.1, 0, R2), bx(1.05, 0.25, 0.95, 0, 0.42, 0.02, R1), bx(0.6, 0.12, 0.55, 0.15, 0.58, -0.1, R3),
      bx(0.5, 0.35, 0.45, -0.55, 0.05, 0.4, R1, null, 0, 0.5, 0), bx(0.12, 0.04, 0.12, 0.35, 0.56, 0.3, 0x6a9a4a), bx(0.2, 0.03, 0.1, -0.35, 0.555, -0.3, 0x5a8a3a), // 바위 + 이끼
      // 거북이
      bx(0.62, 0.05, 0.72, 0, 0.62, 0, 0xc8b060, T), bx(0.56, 0.14, 0.66, 0, 0.71, 0, SH, T), bx(0.42, 0.1, 0.5, 0, 0.83, 0, SL, T), bx(0.24, 0.06, 0.3, 0, 0.9, 0, SH, T),
      bx(0.12, 0.02, 0.12, 0, 0.935, 0, 0x8ad070, T), bx(0.1, 0.02, 0.12, -0.15, 0.885, 0.12, 0x8ad070, T), bx(0.1, 0.02, 0.12, 0.15, 0.885, 0.12, 0x8ad070, T), bx(0.1, 0.02, 0.12, -0.15, 0.885, -0.13, 0x8ad070, T), bx(0.1, 0.02, 0.12, 0.15, 0.885, -0.13, 0x8ad070, T),
      bx(0.18, 0.15, 0.22, 0, 0.7, 0.43, SK, { aT: 1, aNeck: 1 }), bx(0.045, 0.05, 0.03, -0.07, 0.74, 0.5, 0x111111, { aT: 1, aNeck: 1 }), bx(0.045, 0.05, 0.03, 0.07, 0.74, 0.5, 0x111111, { aT: 1, aNeck: 1 }),
      bx(0.1, 0.015, 0.02, 0, 0.67, 0.545, 0x3a5a2a, { aT: 1, aNeck: 1 }),
      bx(0.06, 0.05, 0.1, 0, 0.66, -0.4, SK, T)
    ];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tp.push(bx(0.2, 0.06, 0.13, sx * 0.31, 0.64, sz * 0.24, SK, { aT: 1, aLeg: sx * sz }, 0, sx * sz * 0.4, 0));
    turG = merge(tp, ['aT', 'aNeck', 'aLeg']);
    const tA = new THREE.InstancedBufferAttribute(new Float32Array(NT * 2), 2); turG.setAttribute('iD', tA); turG.userData.d = tA.array; // 잠수 · 고개
    const tm = animLambert('tur', 'attribute float aT, aNeck, aLeg; attribute vec2 iD;', '', `
        if (aT > 0.5) {
          float d = iD.x;
          if (aNeck > 0.5) { float st = (1.0 - d) * (0.05 + 0.04 * sin(uTime * 0.5 + instanceMatrix[3].x)); transformed.z += st; transformed.y += st * 0.6;
            float c = cos(iD.y), s = sin(iD.y), qx = transformed.x, qz = transformed.z - 0.3; transformed.x = qx * c + qz * s; transformed.z = 0.3 - qx * s + qz * c; }
          if (aLeg != 0.0) transformed.z += sin(uTime * (d > 0.01 ? 12.0 : 0.0) + aLeg) * 0.05;
          transformed.z += d * 1.1; transformed.y -= d * d * 1.6;
          transformed *= 1.0 - step(0.97, d);
        }`);
    tur = new THREE.InstancedMesh(turG, tm, NT);
    for (let i = 0; i < NT; i++) { turs.push({ on: false, x: 0, z: 0, r: 0, d: 0, gone: 0, hd: 0, hT: 0, hw: 0 }); hide(tur, i); }
    tur.frustumCulled = false; tur.visible = false; scene.add(tur);

    // ---------- 🐋 고래 (+z 앞) ----------
    const WB = 0x3a5a8a, WD = 0x2e4a74, WL = 0xdfe8f0, TL = { aTail: 1 };
    const wp = [
      bx(1.7, 1.35, 3.0, 0, 0, 0.4, WB), bx(1.55, 1.2, 1.5, 0, -0.03, 2.55, WB), bx(1.3, 1.05, 0.5, 0, -0.08, 3.45, WD),
      bx(1.25, 1.0, 1.4, 0, 0.05, -1.75, WB), bx(0.8, 0.7, 1.0, 0, 0.1, -2.85, WB, TL),
      bx(0.5, 0.4, 0.8, 0, 0.15, -3.6, WD, TL), bx(2.4, 0.12, 0.75, 0, 0.15, -4.15, WD, TL), bx(0.7, 0.13, 0.4, -0.75, 0.15, -4.55, WD, TL, 0, 0.3, 0), bx(0.7, 0.13, 0.4, 0.75, 0.15, -4.55, WD, TL, 0, -0.3, 0),
      bx(1.4, 0.2, 4.6, 0, -0.68, 1.3, WL), bx(1.1, 0.2, 0.6, 0, -0.62, -1.5, WL),
      bx(0.3, 0.3, 0.06, 0, 0.7, -0.6, WD), // 등지느러미
      bx(0.22, 0.06, 0.22, 0, 0.6, 2.2, 0x1a2a44), bx(0.08, 0.07, 0.08, -0.08, 0.62, 2.1, 0x1a2a44), bx(0.08, 0.07, 0.08, 0.08, 0.62, 2.1, 0x1a2a44), // 숨구멍
      bx(0.06, 0.04, 1.6, -0.79, -0.3, 2.5, 0x1a2a44), bx(0.06, 0.04, 1.6, 0.79, -0.3, 2.5, 0x1a2a44), // 입 선
      bx(0.06, 0.22, 0.22, -0.8, 0.05, 2.35, 0xffffff), bx(0.06, 0.22, 0.22, 0.8, 0.05, 2.35, 0xffffff),
      bx(0.07, 0.13, 0.13, -0.82, 0.04, 2.38, 0x111111), bx(0.07, 0.13, 0.13, 0.82, 0.04, 2.38, 0x111111),
      bx(0.06, 0.1, 0.1, -0.8, -0.15, 2.2, 0xff9ab0), bx(0.06, 0.1, 0.1, 0.8, -0.15, 2.2, 0xff9ab0), // 볼
      bx(1.0, 0.09, 0.55, -1.15, -0.45, 1.5, WD, { aFin: -1 }, 0, 0.3, 0.45), bx(1.0, 0.09, 0.55, 1.15, -0.45, 1.5, WD, { aFin: 1 }, 0, -0.3, -0.45)
    ];
    for (let k = 0; k < 5; k++) wp.push(bx(1.2, 0.04, 0.05, 0, -0.79, 2.6 - k * 0.45, 0xb8c8d6)); // 배 주름
    for (const [x, y, z] of [[0.4, 0.68, 1.2], [-0.5, 0.6, 0.4], [0.2, 0.62, -0.9], [-0.3, 0.5, 2.9]]) wp.push(bx(0.16, 0.05, 0.16, x, y, z, 0x6a8ab0));
    whG = merge(wp, ['aTail', 'aFin']);
    const wm = animLambert('whale', 'attribute float aTail, aFin; uniform float uLift;', '', `
        if (aTail > 0.5) { float a = sin(uTime * 1.4) * 0.18 - uLift; float py = transformed.y - 0.1, pz = transformed.z + 2.3; float c = cos(a), s = sin(a); transformed.y = 0.1 + py * c - pz * s; transformed.z = -2.3 + py * s + pz * c; }
        if (aFin != 0.0) transformed.y += sin(uTime * 1.8) * 0.12 * abs(transformed.x) * 0.6;`);
    const uLift = { value: 0 }; wm.userData.lift = uLift;
    const ob = wm.onBeforeCompile; wm.onBeforeCompile = (sh) => { ob(sh); sh.uniforms.uLift = uLift; };
    whale = new THREE.Mesh(whG, wm);
    whale.frustumCulled = false; whale.visible = false; scene.add(whale);

    // ---------- 💨 고래 물줄기 (부드러운 물보라 점) ----------
    const mT = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(235,248,255,0.8)'); g.addColorStop(1, 'rgba(220,240,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    const PR = Math.min(window.devicePixelRatio || 1, 1.5);
    const sg = new THREE.BufferGeometry(); spPos = new Float32Array(NSP * 3); spA = new Float32Array(NSP);
    for (let i = 0; i < NSP; i++) { spPos[i * 3 + 1] = -200; sps.push({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, max: 1 }); }
    sg.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(spA, 1));
    spout = new THREE.Points(sg, new THREE.ShaderMaterial({
      uniforms: { uOp: { value: 1 }, uPR: { value: PR }, uMap: { value: mT } }, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute float aS; uniform float uPR; varying float vA;
        void main(){ vA = aS; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(260.0 * (0.4 + aS) / -mv.z, 1.0, 48.0) * uPR * step(0.01, aS); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uOp; uniform sampler2D uMap; varying float vA;
        void main(){ vec4 t = texture2D(uMap, gl_PointCoord); float a = t.a * uOp * min(1.0, vA * 1.6) * 0.85; if (a < 0.02) discard; gl_FragColor = vec4(t.rgb, a); }`
    }));
    spout.frustumCulled = false; spout.visible = false; spout.renderOrder = 7; scene.add(spout);

    // ---------- 🎡 바람개비 (+z 앞, 날개는 z축으로 빙글) ----------
    const BC = [[0xff4a5a, 0xffa0a8], [0xffd23a, 0xfff0a0], [0x3a9aff, 0xa8d4ff], [0x4ad86a, 0xb0f0c0]], HY = 0.98, BL = { aBl: 1 };
    const pp = [bx(0.045, 1.0, 0.045, 0, 0.5, 0, 0xf4e6c8), bx(0.06, 0.03, 0.06, 0, 0.02, 0, 0x9a7a52), bx(0.03, 0.03, 0.08, 0, HY, 0.03, 0xd0d0d0)];
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      // 날개 = 큰 조각 + 끝에 꺾인 작은 조각 (바람개비처럼)
      pp.push(bx(0.15, 0.3, 0.012, -sa * 0.17 + ca * 0.04, HY + ca * 0.17 + sa * 0.04, 0.08, BC[k][0], BL, 0, 0.45, a, 'ZYX'));
      pp.push(bx(0.11, 0.14, 0.012, -sa * 0.27 - ca * 0.06, HY + ca * 0.27 - sa * 0.06, 0.07, BC[k][1], BL, 0, -0.35, a + 0.5, 'ZYX'));
    }
    pp.push(bx(0.07, 0.07, 0.04, 0, HY, 0.1, 0xffe040, BL), bx(0.03, 0.03, 0.02, 0, HY, 0.125, 0xff6a3a, BL));
    pinG = merge(pp, ['aBl']);
    const pS = new THREE.InstancedBufferAttribute(new Float32Array(NP), 1); pinG.setAttribute('iS', pS); pinG.userData.s = pS.array;
    for (let i = 0; i < NP; i++) pS.array[i] = 0.75 + Math.random() * 0.6;
    const pm = animLambert('pin', 'attribute float aBl, iS;', '', `
        if (aBl > 0.5) { float a = uAng * iS + instanceMatrix[3].x * 1.7; float c = cos(a), s = sin(a), qx = transformed.x, qy = transformed.y - ${HY.toFixed(2)}; transformed.x = qx * c - qy * s; transformed.y = ${HY.toFixed(2)} + qx * s + qy * c; }
        transformed.x += sin(uTime * 1.3 + instanceMatrix[3].z) * max(0.0, position.y - 0.3) * 0.025;`);
    pin = new THREE.InstancedMesh(pinG, pm, NP);
    for (let i = 0; i < NP; i++) hide(pin, i);
    pin.frustumCulled = false; pin.visible = false; scene.add(pin);
  };

  // ---------- 🐰 토끼 가족 자리 (나와 7~20칸, 넓은 풀밭) ----------
  function placeFam(f, me) {
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * 6.28, d = 7 + Math.random() * 13, x = Math.floor(me.x + Math.cos(a) * d) + 0.5, z = Math.floor(me.z + Math.sin(a) * d) + 0.5, g = grassAt(x, z);
      if (g < 0) continue;
      let ok = 0; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1]]) if (Math.abs(grassAt(x + dx, z + dz) - g) <= 1 && grassAt(x + dx, z + dz) >= 0) ok++;
      if (ok < 5) continue;
      if (fams.some(o => o !== f && o.on && Math.hypot(o.x - x, o.z - z) < 7)) continue;
      f.on = true; f.x = x; f.z = z; f.y = g;
      for (const r of rabs) if (fams[r.f] === f) { r.on = true; const ra = Math.random() * 6.28, rr = r.mom ? 0 : 0.6 + Math.random() * 0.6; r.x = x + Math.cos(ra) * rr; r.z = z + Math.sin(ra) * rr; const gg = grassAt(r.x, r.z); r.y = gg >= 0 ? gg : g; if (gg < 0) { r.x = x; r.z = z; } r.r = Math.random() * 6.28; r.hop = -1; r.t = 0.5 + Math.random() * 2; r.run = 0; r.pop = 0; }
      return true;
    }
    return false;
  }
  function tickRab(r, i, dt, o) {
    const f = fams[r.f];
    if (!f.on || !r.on) return hide(rab, i);
    const A = rabG.userData.a, me = o.me, dme = Math.hypot(r.x - me.x, r.z - me.z);
    r.pop = Math.min(1, (r.pop || 0) + dt * 2);
    if (dme < 3.2 && r.run <= 0) { r.run = 2.5; r.hop = -1; r.n = 0; r.t = 0; } // 깜짝! 도망
    if (r.run > 0) r.run -= dt;
    // 귀 쫑긋
    r.eT -= dt; if (r.eT <= 0) { r.eT = 0.6 + Math.random() * 2.5; r.eW = Math.random() < 0.5 ? 1 : 0; }
    const earBase = r.hop >= 0 ? 0.55 : dme < 7 ? -0.08 : 0.12;
    const twL = r.eW && r.eT > 0.4 ? Math.sin(o.time * 30) * 0.15 : 0, twR = !r.eW && r.eT > 0.4 ? Math.sin(o.time * 30) * 0.15 : 0;
    r.eL += (earBase + twL - r.eL) * Math.min(1, dt * 10); r.eR += (earBase + 0.1 + twR - r.eR) * Math.min(1, dt * 10);
    let y = r.y, pitch = 0, sq = 1;
    if (r.hop >= 0) {
      const dur = r.run > 0 ? 0.26 : 0.36;
      r.hop += dt / dur;
      const p = Math.min(1, r.hop);
      r.x = r.fx + (r.tx - r.fx) * p; r.z = r.fz + (r.tz - r.fz) * p; y = r.fy + (r.ty - r.fy) * p + Math.sin(p * Math.PI) * (r.run > 0 ? 0.42 : 0.3);
      pitch = -Math.cos(p * Math.PI) * 0.35; sq = 1 + Math.sin(p * Math.PI) * 0.18;
      if (p >= 1) { r.y = r.ty; y = r.y; r.hop = -1; r.t = r.n > 0 ? 0.04 : 0.8 + Math.random() * 2.6; if (r.n <= 0 && r.run <= 0) { r.car = Math.random() < 0.5 ? 1 : 0; } }
    } else {
      r.t -= dt;
      if (r.t <= 0) {
        if (r.n <= 0) { r.n = r.run > 0 ? 4 : 1 + Math.floor(Math.random() * 4); r.car = 0; }
        let dir;
        if (r.run > 0) dir = Math.atan2(r.x - me.x, r.z - me.z) + (Math.random() - 0.5) * 0.8;
        else if (!r.mom) { const m = rabs[r.f * 3]; const dm = Math.hypot(m.x - r.x, m.z - r.z); dir = dm > 1.6 ? Math.atan2(m.x - r.x, m.z - r.z) + (Math.random() - 0.5) * 0.6 : r.r + (Math.random() - 0.5) * 2.2; }
        else { const dh = Math.hypot(f.x - r.x, f.z - r.z); dir = dh > 4 ? Math.atan2(f.x - r.x, f.z - r.z) + (Math.random() - 0.5) * 0.6 : r.r + (Math.random() - 0.5) * 1.8; }
        const L = (r.run > 0 ? 0.95 : 0.55) * (r.mom ? 1 : 0.8), nx = r.x + Math.sin(dir) * L, nz = r.z + Math.cos(dir) * L, g = grassAt(nx, nz);
        r.r = dir; r.n--;
        if (g >= 0 && Math.abs(g - r.y) <= 1) { r.fx = r.x; r.fz = r.z; r.fy = r.y; r.tx = nx; r.tz = nz; r.ty = g; r.hop = 0; }
        else { r.t = 0.3; r.n = 0; }
      }
    }
    if (r.run <= 0 && dme > 30) r.on = false;
    const munch = r.hop < 0 && r.car ? 1 : 0;
    r.munch += (munch - r.munch) * Math.min(1, dt * 6);
    A[i * 4] = r.eL; A[i * 4 + 1] = r.eR; A[i * 4 + 2] = r.munch; A[i * 4 + 3] = r.munch > 0.3 ? Math.min(1, r.munch * 1.4) : 0;
    tmp.position.set(r.x, y, r.z); tmp.rotation.set(pitch, r.r, 0, 'YXZ'); const s = r.s * r.pop; tmp.scale.set(s, s / sq * (r.hop < 0 ? 1 + Math.sin(o.time * 3 + i) * 0.015 : 1), s * sq); tmp.updateMatrix(); tmp.rotation.order = 'XYZ';
    rab.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 🐢 거북이 바위 자리 (물가 바로 옆 물칸) ----------
  function scanTur(cx, cz) {
    const w = W(), R = 22, c = [];
    for (let z = Math.floor(cz) - R; z <= Math.floor(cz) + R; z++) for (let x = Math.floor(cx) - R; x <= Math.floor(cx) + R; x++) {
      if (x < 3 || z < 3 || x >= w.SX - 3 || z >= w.SZ - 3 || !isWaterTop(x, z)) continue;
      if (hash(x, z, 51) > 0.3) continue;
      let land = null, water = 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (isWaterTop(x + dx, z + dz)) water++; else if (w.get(x + dx, w.SEA, z + dz) && !w.get(x + dx, w.SEA + 2, z + dz)) land = [dx, dz]; }
      if (!land || water < 2) continue;
      const d = (x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2; if (d < 25) continue;
      c.push({ x: x + 0.5 + land[0] * 0.15, z: z + 0.5 + land[1] * 0.15, r: Math.atan2(-land[0], -land[1]) + (hash(x, z, 52) - 0.5) * 0.8, d: d + hash(x, z, 53) * 60 });
    }
    c.sort((a, b) => a.d - b.d);
    // 아직 가까이 있는 거북이는 그 자리 그대로 (바위가 갑자기 옮겨 가지 않게)
    const keep = turs.filter(t => t.on && Math.hypot(t.x - cx, t.z - cz) < R + 4).map(t => ({ ...t }));
    nTur = 0;
    for (const p of keep.concat(c)) {
      if (nTur >= NT) break;
      if (turs.slice(0, nTur).some(t => Math.hypot(t.x - p.x, t.z - p.z) < 9)) continue;
      const t = turs[nTur], same = p.on !== undefined || (t.on && Math.abs(t.x - p.x) < 0.01 && Math.abs(t.z - p.z) < 0.01);
      t.x = p.x; t.z = p.z; t.r = p.r; if (!same) { t.d = 0; t.gone = 0; } else if (p.on !== undefined) { t.d = p.d; t.gone = p.gone; t.hd = p.hd; }
      t.on = true; nTur++;
    }
    for (let i = nTur; i < NT; i++) { turs[i].on = false; hide(tur, i); }
  }
  function tickTur(t, i, dt, o) {
    if (!t.on) return hide(tur, i);
    const D = turG.userData.d, dme = Math.hypot(t.x - o.me.x, t.z - o.me.z);
    if (dme < 4.2) t.gone = 6 + Math.random() * 4; // 쏙!
    if (t.gone > 0) { t.gone -= dt; t.d = Math.min(1, t.d + dt * 2.2); }
    else if (dme > 6) t.d = Math.max(0, t.d - dt * 0.35); // 다시 엉금엉금 올라와요
    t.hT -= dt; if (t.hT <= 0) { t.hT = 2 + Math.random() * 3; t.hw = (Math.random() - 0.5) * 1.2; }
    t.hd += (t.hw - t.hd) * Math.min(1, dt * 1.5);
    D[i * 2] = t.d; D[i * 2 + 1] = t.hd;
    tmp.position.set(t.x, W().SEA + 0.5, t.z); tmp.rotation.set(0, t.r, 0); tmp.scale.setScalar(1.1); tmp.updateMatrix(); tur.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 🐋 고래 자리 (멀리 깊은 바다, 앞쪽 먼저) ----------
  function findWhale(o) {
    const fx = -Math.sin(o.cam.rotation.y || 0), fz = -Math.cos(o.cam.rotation.y || 0);
    for (let k = 0; k < 80; k++) {
      const ang = Math.atan2(fx, fz) + (Math.random() - 0.5) * (k < 25 ? 1.3 : 6.28), dist = 14 + Math.random() * 40;
      const x = o.me.x + Math.sin(ang) * dist, z = o.me.z + Math.cos(ang) * dist;
      const ja = Math.random() * 6.28, dx = Math.sin(ja), dz = Math.cos(ja);
      let ok = true;
      for (let s = -4; s <= 14 && ok; s += 1.5) for (const side of [-1.5, 0, 1.5]) if (!deep(x + dx * s - dz * side, z + dz * s + dx * side)) { ok = false; break; }
      if (ok) return [x, z, dx, dz];
    }
    return null;
  }
  function puff(x, y, z, n, big) {
    for (let i = 0, m = 0; i < NSP && m < n; i++) {
      const s = sps[i]; if (s.life > 0) continue;
      const a = Math.random() * 6.28, r = Math.random() * (big ? 1.0 : 0.6);
      s.x = x + Math.cos(a) * 0.1; s.y = y; s.z = z + Math.sin(a) * 0.1; s.vx = Math.cos(a) * r; s.vz = Math.sin(a) * r; s.vy = (big ? 6 : 4.5) + Math.random() * 2.5; s.max = s.life = 1.3 + Math.random() * 0.8; s.s = 0.5 + Math.random() * 0.6; m++;
    }
  }
  const WT = 13;
  function tickWhale(dt, o) {
    const wy = W().SEA + 0.88;
    if (wh.st === 0) {
      wh.wait -= dt;
      if (wh.wait <= 0) { const j = findWhale(o); if (j) { wh.st = 1; wh.t = 0; wh.x = j[0]; wh.z = j[1]; wh.dx = j[2]; wh.dz = j[3]; wh.sp1 = wh.sp2 = 0; } else wh.wait = 5; }
      return false;
    }
    wh.t += dt; const u = wh.t / WT;
    if (u >= 1) { wh.st = 0; wh.wait = 6 + Math.random() * 10; return false; }
    let y, pitch, lift = 0;
    if (u < 0.22) { const k = u / 0.22, e = 1 - (1 - k) * (1 - k); y = wy - 2.4 + 2.85 * e; pitch = -0.18 * (1 - k); }
    else if (u < 0.68) { y = wy + 0.45 + Math.sin(wh.t * 1.2) * 0.08; pitch = Math.sin(wh.t * 0.9) * 0.03; }
    else { const k = (u - 0.68) / 0.32; y = wy + 0.45 - 3.8 * k * k; pitch = Math.min(0.75, k * 1.4); lift = Math.sin(Math.min(1, k * 1.3) * Math.PI) * 0.9; }
    const fw = wh.t * 0.85;
    const x = wh.x + wh.dx * fw, z = wh.z + wh.dz * fw;
    whale.position.set(x, y, z); whale.rotation.set(pitch, Math.atan2(wh.dx, wh.dz), 0, 'YXZ'); whale.scale.setScalar(0.85);
    whale.material.userData.lift.value = lift;
    whale.updateMatrix();
    // 푸우~ 물줄기 두 번
    const blow = () => { v3.set(0, 0.65, 2.15).applyMatrix4(whale.matrix); puff(v3.x, v3.y, v3.z, 40, true); };
    if (!wh.sp1 && u > 0.3) { wh.sp1 = 1; blow(); }
    if (!wh.sp2 && u > 0.52) { wh.sp2 = 1; blow(); }
    return true;
  }
  function tickSpout(dt, o) {
    let live = false;
    const wx = Math.cos(o.time * 0.05) * 0.6, wz = Math.sin(o.time * 0.05) * 0.6;
    for (let i = 0; i < NSP; i++) {
      const s = sps[i];
      if (s.life <= 0) { spA[i] = 0; spPos[i * 3 + 1] = -200; continue; }
      s.life -= dt; live = true;
      s.vy -= 6.5 * dt; s.vx *= 1 - dt * 0.6; s.vz *= 1 - dt * 0.6;
      s.x += (s.vx + wx) * dt; s.y += s.vy * dt; s.z += (s.vz + wz) * dt;
      const k = 1 - s.life / s.max;
      spPos[i * 3] = s.x; spPos[i * 3 + 1] = s.y; spPos[i * 3 + 2] = s.z; spA[i] = Math.max(0, s.s * (0.5 + k * 1.2) * Math.min(1, s.life * 1.5));
    }
    spout.geometry.attributes.position.needsUpdate = true; spout.geometry.attributes.aS.needsUpdate = true;
    return live;
  }

  // ---------- 🎡 바람개비 자리 (꽃밭 무리마다 hash 로 늘 같은 자리) ----------
  function scanPin(cx, cz, wa) {
    const w = W(), R = 16; pins = [];
    const x0 = Math.max(1, Math.floor(cx) - R), x1 = Math.min(w.SX - 2, Math.floor(cx) + R), z0 = Math.max(1, Math.floor(cz) - R), z1 = Math.min(w.SZ - 2, Math.floor(cz) + R);
    const c = [];
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      if (hash(Math.floor(x / 7), Math.floor(z / 7), 61) > 0.4 || hash(x, z, 62) > 0.07) continue;
      const px = x + 0.5, pz = z + 0.5, g = grassAt(px, pz);
      if (g < 0) continue;
      c.push({ x: px, y: g, z: pz, d: (px - cx) ** 2 + (pz - cz) ** 2 });
    }
    c.sort((a, b) => a.d - b.d); pins = c.slice(0, NP);
    for (let i = 0; i < NP; i++) {
      const p = pins[i]; if (!p) { hide(pin, i); continue; }
      tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, wa + (hash(p.x, p.z, 63) - 0.5) * 0.5, 0); tmp.scale.setScalar(1.15 + hash(p.x, p.z, 64) * 0.35); tmp.updateMatrix(); pin.setMatrixAt(i, tmp.matrix);
    }
    pin.instanceMatrix.needsUpdate = true;
  }

  Fr.update = function (dt, o) {
    if (!rab) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, peace = w.mode !== 'war', rain = G.Weather && G.Weather.kind ? 1 : 0, lit = Math.min(1, o.L + 0.2);
    const me = o.me, on = walk && peace;

    // 🐰 토끼 가족 (낮, 비 안 올 때)
    const rOn = on && o.night < 0.5 && !rain;
    if (rOn) {
      famT -= dt;
      if (famT <= 0) { famT = 3; for (const f of fams) { if (!f.on || Math.hypot(f.x - me.x, f.z - me.z) > 30 || !rabs.some(r => fams[r.f] === f && r.on)) { f.on = false; placeFam(f, me); } } }
    } else { for (const f of fams) f.on = false; famT = 0; }
    rab.visible = rOn && fams.some(f => f.on);
    if (rab.visible) {
      for (let i = 0; i < NR; i++) tickRab(rabs[i], i, dt, o);
      rab.instanceMatrix.needsUpdate = true; rabG.attributes.iA.needsUpdate = true; rab.material.color.setScalar(Math.max(0.4, lit));
    }

    // 🐢 거북이 (왕국·창조 연못가, 낮)
    const tOn = on && o.night < 0.55;
    if (tOn) { const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8); if (k !== turKey) { turKey = k; scanTur(me.x, me.z); } } else turKey = '';
    tur.visible = tOn && nTur > 0;
    if (tur.visible) {
      for (let i = 0; i < NT; i++) tickTur(turs[i], i, dt, o);
      tur.instanceMatrix.needsUpdate = true; turG.attributes.iD.needsUpdate = true; tur.material.color.setScalar(Math.max(0.4, lit));
    }

    // 🐋 고래 + 물줄기 (세 세계 바다 어디든)
    whale.visible = walk ? tickWhale(dt, o) : false;
    if (!walk) wh.st = 0;
    if (whale.visible) whale.material.color.setScalar(Math.max(0.35, lit));
    spout.visible = sps.some(s => s.life > 0);
    if (spout.visible) { tickSpout(dt, o); spout.material.uniforms.uOp.value = Math.max(0.45, lit); }

    // 🎡 바람개비 (왕국·창조, 바람 세면 더 빨리)
    const wa = o.time * 0.05, spd = 2.6 + Math.sin(o.time * 0.37) * 1.2 + rain * 3.5;
    uAng.value += dt * spd;
    if (on) { const k = Math.round(me.x / 5) + ',' + Math.round(me.z / 5); if (k !== pinKey) { pinKey = k; scanPin(me.x, me.z, Math.atan2(Math.cos(wa), Math.sin(wa)) + Math.PI); } } else pinKey = '';
    pin.visible = on && pins.length > 0;
    if (pin.visible) pin.material.color.setScalar(Math.max(0.35, lit));
  };
  Fr._hideAll = () => { for (const m of [rab, tur, whale, spout, pin]) m.visible = false; };
  Fr._dbg = () => ({ fams: fams.map(f => f.on ? [f.x, f.y, f.z] : 0), rabs: rabs.filter(r => r.on).length, turs: turs.filter(t => t.on).map(t => [+t.x.toFixed(1), +t.z.toFixed(1), +t.d.toFixed(2)]), whale: [wh.st, +wh.t.toFixed(1), +wh.x.toFixed(1), +wh.z.toFixed(1)], spout: sps.filter(s => s.life > 0).length, pins: pins.map(p => [p.x, p.y, p.z]) });
  Fr._wh = wh; Fr._m = () => ({ whale, spout, rab, tur, pin });
  Fr._whaleNow = (o) => { wh.wait = 0; wh.st = 0; return tickWhale(0, o); };
  // 🔍 동물 탐험 수첩(explore.js)이 '지금 보이는 동물'을 물어봐요: [종류, x, z]
  Fr.spots = () => { const a = []; if (rab && rab.visible) for (const r of rabs) if (r.on) a.push(['rabbit', r.x, r.z]); if (tur && tur.visible) for (const t of turs) if (t.on && !(t.gone > 0)) a.push(['turtle', t.x, t.z]); if (whale && whale.visible) a.push(['whale', wh.x, wh.z]); return a; };
})(window.G);
