// J-City — 밤하늘 등불 퍼레이드(빛나는 종이 용이 여의주를 쫓고, 물고기·별·해파리 등불이 줄지어 헤엄) · 비 오는 날 개구리 우산 행렬(깡충깡충 첨벙)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 퍼레이드 1(밤에만) · 개구리 1(비 올 때와 그친 뒤 잠깐만) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const A = G.Parade = {};
  const PR = 31, NF = 6, GAP = 1.35, TN = 240, TS = 0.1; // 퍼레이드 길 반지름 · 개구리 수·간격 · 발자취 칸
  const tmp = new THREE.Object3D(), col = new THREE.Color(), fwd = new THREE.Vector3();
  let K, par, uHead, uIn, frog, fA;
  const pr = { on: false, cx: 0, cz: 0, y: 0, u: 0, sp: 0 };
  const fg = { on: false, x: 0, z: 0, r: 0, y: 0, wet: 0, stay: 0, turn: 0, t: 0, dist: 0 };
  const trail = new Float32Array(TN * 3); let th = 0; const frogs = [];
  let key = '', findT = 0;
  const W = () => G.W;
  const beam = (a, b, t, c, at) => {
    const P = new THREE.Vector3(...a), Q = new THREE.Vector3(...b), d = Q.clone().sub(P), L = d.length();
    return { g: new THREE.BoxGeometry(t, L, t), m: new THREE.Matrix4().compose(P.add(Q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, a: at };
  };
  A.beam = beam;
  // 얇은 세모는 앞뒤 두 장으로 → 재질은 앞면만 그려서 빨라요
  A.tri2 = (v, c, a) => { const r = v.slice(); for (let i = 0; i < v.length; i += 9) r.push(v[i], v[i + 1], v[i + 2], v[i + 6], v[i + 7], v[i + 8], v[i + 3], v[i + 4], v[i + 5]); return K.tris(r, c, a); };
  const both = (q) => { const g = q.g.clone(), I = g.index.array, N = g.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } for (let i = 0; i < N.length; i++) N[i] = -N[i]; return [q, { g, m: q.m.clone(), c: q.c, a: q.a }]; };

  A.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, tris = A.tri2;
    // ---------- 🐉 등불 퍼레이드: z 축이 길(+z 앞). aU = 이 조각이 매달린 길 위치, aSw = 꼬리 흔들기 ----------
    const p = [], RED = 0xff3a3a, OR = 0xff7a1a, GD = 0xffd23a, WH = 0xfff4d8;
    const cone = (r, h, n, m, c, a) => ({ g: new THREE.CylinderGeometry(0, r, h, n, 1), m, c, a });
    // 여의주 (용 앞에서 둥실)
    p.push(sph(0.85, 0, 0.4, 5.4, 1, 1, 1, 0xbff6ff, { aU: 5.4, aGl: 1.3 }, 12, 8));
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; p.push(cone(0.24, 0.8, 4, mtx(Math.sin(a) * 1.15, 0.4 + Math.cos(a) * 1.15, 5.4, 0, 0, -a), GD, { aU: 5.4, aGl: 1.2 })); }
    // 머리 (z 0 ~ 3)
    const H = { aU: 0.9, aGl: 0.55 }, HG = { aU: 0.9, aGl: 1 };
    p.push(sph(1.35, 0, 0.35, 0.6, 1.05, 0.95, 1.05, RED, H, 12, 9), sph(0.95, 0, 0.0, 1.9, 1.1, 0.68, 1.1, OR, H, 11, 8), sph(0.82, 0, -0.42, 1.75, 1.05, 0.45, 1.05, WH, H, 10, 6));
    for (const s of [-1, 1]) {
      p.push(sph(0.5, s * 0.68, 0.98, 1.25, 1, 1.1, 0.8, 0xffffff, HG, 9, 7), sph(0.25, s * 0.68, 1.02, 1.62, 1, 1.25, 0.6, 0x141420, { aU: 0.9, aGl: -1 }, 8, 6), sph(0.1, s * 0.68 + 0.08, 1.16, 1.76, 1, 1, 0.6, 0xffffff, HG, 5, 4));
      p.push(bx(0.85, 0.16, 0.2, s * 0.7, 1.62, 1.35, GD, HG, 0, 0, s * 0.28), sph(0.17, s * 0.38, 0.42, 2.75, 1, 0.8, 0.6, GD, HG, 6, 4), sph(0.3, s * 0.95, -0.05, 2.05, 0.6, 0.7, 0.8, 0xff8ab0, HG, 7, 5));
      p.push(beam([s * 0.6, 1.5, 0.3], [s * 1.15, 2.6, -0.6], 0.2, GD, HG), beam([s * 0.95, 2.2, -0.28], [s * 1.6, 2.65, -0.15], 0.15, GD, HG), beam([s * 1.15, 2.6, -0.6], [s * 1.2, 3.15, -1.2], 0.14, GD, HG));
      for (let k = 0; k < 4; k++) p.push(beam([s * (0.8 + k * 0.5), 0.05 - k * k * 0.07, 2.6 - k * 0.42], [s * (1.3 + k * 0.5), 0.05 - (k + 1) ** 2 * 0.07, 2.18 - k * 0.42], 0.1 - k * 0.012, GD, { aU: 0.9, aGl: 1, aSw: k * 0.12 })); // 수염
      for (let k = 0; k < 4; k++) p.push(cone(0.34, 1.3, 4, mtx(s * (1.15 - k * 0.12), 0.1 + k * 0.5, -0.65 - k * 0.1, -1.1, 0, -s * (1.1 - k * 0.22)), [GD, 0xff9a2a][k % 2], HG)); // 갈기
      for (let k = 0; k < 3; k++) p.push(cone(0.09, 0.3, 4, mtx(s * (0.3 + k * 0.24), -0.22, 2.72 - k * 0.24, Math.PI, 0, 0), 0xffffff, HG)); // 작은 이
    }
    // 몸 (주름 등불 17칸 → 꼬리)
    const NB = 17;
    for (let i = 0; i < NB; i++) {
      const z = -1.2 - i * 1.28, r = i < 10 ? 1.12 - Math.abs(i - 4) * 0.025 : 1.0 - (i - 9) * 0.095, a = { aU: z, aGl: 0.6, aPh: i * 0.7 }, g = { aU: z, aGl: 1, aPh: i * 0.7 };
      p.push({ g: new THREE.CylinderGeometry(r * 0.8, r, 0.66, 9, 1, true), m: mtx(0, 0, z + 0.3, Math.PI / 2, 0, 0), c: i % 2 ? OR : RED, a }, { g: new THREE.CylinderGeometry(r, r * 0.8, 0.66, 9, 1, true), m: mtx(0, 0, z - 0.3, Math.PI / 2, 0, 0), c: i % 2 ? OR : RED, a });
      p.push({ g: new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.12, 9, 1, true), m: mtx(0, 0, z, Math.PI / 2, 0, 0), c: GD, a: g }, cone(0.2 + r * 0.14, 0.4 + r * 0.45, 4, mtx(0, r + 0.22 * r, z, -0.35, 0, 0), i % 2 ? 0x5affd0 : GD, g));
      p.push(bx(r * 0.9, 0.1, 0.7, 0, -r * 0.93, z, WH, g));
      if (i % 2 === 0) for (const s of [-1, 1]) p.push(sph(0.17, s * r * 0.95, 0.25, z, 0.5, 1, 1, 0xfff0a0, { aU: z, aGl: 1.3, aPh: i * 0.7 + 2 }, 6, 4)); // 비늘 불빛
      if (i === 2 || i === 11) for (const s of [-1, 1]) { p.push(beam([s * 0.7, -0.6, z], [s * 1.35, -1.25, z + 0.35], 0.32, OR, a), sph(0.3, s * 1.4, -1.35, z + 0.5, 1, 0.7, 1.3, GD, g, 6, 5)); } // 발
    }
    { const z = -1.2 - NB * 1.28; for (let k = 0; k < 5; k++) p.push(cone(0.3, 1.9, 4, mtx(0, (k - 2) * 0.42, z - 0.35, -Math.PI / 2 + (k - 2) * 0.35, 0, 0), [GD, OR, RED][k % 3], { aU: z, aGl: 1, aSw: 0.4 })); } // 불꽃 꼬리
    [['bunny', 1], ['panda', 4], ['bear', 7]].forEach(([k, i]) => { // 용 등에 탄 친구들 (꼬마 등불을 들고)
      const z = -1.2 - i * 1.28 - 0.64, a = { aU: z, aGl: 0.35 }; p.push(...place(scaleM(K.buddy(k, a).filter((_, j) => ![1, 4, 7, 8, 9, 10].includes(j)), 1.35), mtx(0, 1.0, z)));
      p.push(beam([0.55, 1.6, z], [0.95, 2.9, z + 0.25], 0.07, 0xc08040, a), sph(0.33, 0.98, 2.62, z + 0.25, 1, 1.15, 1, [0xff9ad0, 0x8af0ff, 0xfff07a][(i / 3) | 0], { aU: z, aGl: 1.3 }, 8, 6));
    });
    // 물고기 등불 (머리 +z)
    const fish = (z0, x0, y0, s, c1, c2, seed) => {
      const a = { aU: z0, aGl: 0.6, aPh: seed, aBb: seed }, g = { aU: z0, aGl: 1, aPh: seed, aBb: seed }, t = { aU: z0, aGl: 0.9, aSw: 0.55, aPh: seed, aBb: seed }, q = [];
      q.push(sph(0.95, 0, 0, 0, 0.72, 1, 1.35, c1, a, 8, 6), sph(0.7, 0, -0.2, 0.42, 0.78, 0.8, 1.02, c2, a, 7, 5));
      for (const k of [-0.35, 0.1]) q.push({ g: new THREE.TorusGeometry(0.93 - Math.abs(k) * 0.22, 0.06, 3, 10), m: mtx(0, 0, k), c: GD, a: g }); // 등불 테
      q.push(tris([0, 0, -1.0, 0, 1.05, -2.2, 0, 0.1, -1.75, 0, 0, -1.0, 0, 0.1, -1.75, 0, -0.95, -2.2], c2, t), tris([0, 0.75, 0.35, 0, 1.55, -0.45, 0, 0.7, -0.75], c2, g));
      for (const d of [-1, 1]) q.push(tris([d * 0.6, -0.15, 0.2, d * 1.5, -0.55, -0.55, d * 0.6, -0.4, -0.5], c2, { aU: z0, aGl: 1, aSw: 0.12, aPh: seed, aBb: seed }), sph(0.27, d * 0.5, 0.25, 0.92, 0.7, 1, 0.8, 0xffffff, g, 7, 6), sph(0.14, d * 0.6, 0.27, 1.06, 0.6, 1.1, 0.7, 0x141420, { aU: z0, aGl: -1, aBb: seed }, 6, 5));
      p.push(...place(scaleM(q, s), mtx(x0, y0, z0)));
    };
    fish(-28.5, -1.3, 0.8, 1.3, 0x3ab8ff, 0x9af4ff, 1.1); fish(-31, 1.7, -0.7, 1.0, 0xff6ab8, 0xffc0e8, 2.4); fish(-34, -1.1, -0.8, 1.05, 0xffb82a, 0xfff09a, 3.9); fish(-36.8, 1.4, 1.0, 1.35, 0x9a6aff, 0xd8c0ff, 5.2); fish(-40, -1.4, 0.4, 1.1, 0x4ae08a, 0xc8ffd0, 6.6);
    // 해파리 등불 셋 · 별 등불 다섯
    [[-43.5, 0.9, 0.6, 0xff8ae0], [-46, -1.3, -0.3, 0x7ae8ff], [-48.5, 0.9, 0.9, 0xc8a0ff]].forEach(([z, x, y, c], i) => {
      const a = { aU: z, aGl: 0.9, aPh: i * 2, aBb: i + 8 }; p.push(...both({ g: new THREE.SphereGeometry(1.0, 9, 4, 0, 6.2832, 0, 1.7), m: mtx(x, y, z), c, a }));
      for (let k = 0; k < 6; k++) { const f = k * 1.047; p.push(sph(0.17, x + Math.sin(f) * 0.95, y - 0.1, z + Math.cos(f) * 0.95, 1, 1, 1, 0xffffff, a, 4, 3)); for (let j = 0; j < 3; j++) p.push(bx(0.09, 0.5, 0.09, x + Math.sin(f) * 0.6, y - 0.4 - j * 0.48, z + Math.cos(f) * 0.6, j % 2 ? 0xffffff : c, { aU: z, aGl: 1, aSw: 0.1 + j * 0.12, aPh: i * 2 + k, aBb: i + 8 })); }
    });
    for (let i = 0; i < 6; i++) { const z = -27 - i * 4.1, x = i % 2 ? 3.1 : -3.2, y = 1.4 + (i % 3) * 0.8, v = []; for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = a0 + 0.6283, r0 = k % 2 ? 0.34 : 0.8, r1 = k % 2 ? 0.8 : 0.34, P0 = [Math.sin(a0) * r0, Math.cos(a0) * r0, 0], P1 = [Math.sin(a1) * r1, Math.cos(a1) * r1, 0]; v.push(s * 0.0, 0, s * 0.3, ...(s > 0 ? P1 : P0), ...(s > 0 ? P0 : P1)); }
      p.push(place([tris(v, RB[(i + 1) % 7], { aU: z, aGl: 1.3, aPh: i, aBb: i + 12 })], mtx(x, y, z, 0, Math.PI / 2, 0))[0]); }
    uHead = { value: 0 }; uIn = { value: 0 };
    const m = animLambert('parade', 'attribute float aU, aSw, aGl, aPh, aBb; uniform float uHead, uIn; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        { float lz = transformed.z - aU;
          transformed.x += sin(uTime * 5.0 + lz * 1.1 + aPh) * aSw; transformed.y += aSw * 0.35 * sin(uTime * 3.7 + aPh * 2.0);
          if (aBb > 0.5) transformed.y += sin(uTime * 1.1 + aBb * 1.9) * 0.55;
          transformed.xy *= uIn; lz *= uIn;
          float u = uHead + aU, a = (u + lz) / ${PR.toFixed(1)};
          float wx = sin(aU * 0.36 + uTime * 1.5) * 1.25, wy = sin(aU * 0.27 + uTime * 1.15 + 1.0) * 1.35;
          float r = ${PR.toFixed(1)} + transformed.x + wx, y = transformed.y + wy;
          transformed = vec3(cos(a) * r, y, sin(a) * r); }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vGl < 0.0 ? vec3(0.0) : vColor * (0.28 + vGl * 0.36 + 0.14 * sin(uTime * 3.2 + vPh));']);
    const ob = m.onBeforeCompile; m.onBeforeCompile = (sh) => { sh.uniforms.uHead = uHead; sh.uniforms.uIn = uIn; ob(sh); }; m.fog = false;
    par = new THREE.Mesh(merge(p, ['aU', 'aSw', 'aGl', 'aPh', 'aBb']), m); par.frustumCulled = false; par.visible = false; scene.add(par);

    // ---------- 🐸 우산 개구리 (+z 앞, 키 1쯤) ----------
    const f = [], GN = 0x58c84a, LG = 0xdcf8b4, YL = 0xffd02a;
    f.push(sph(0.34, 0, 0.42, 0, 1, 0.95, 0.9, GN, null, 10, 7), sph(0.27, 0, 0.38, 0.1, 0.95, 0.95, 0.85, LG, null, 8, 6), sph(0.36, 0, 0.78, 0.04, 1.1, 0.78, 0.95, GN, null, 11, 8), sph(0.3, 0, 0.7, 0.13, 1.08, 0.55, 0.85, LG, null, 9, 6));
    f.push(bx(0.3, 0.03, 0.04, 0, 0.73, 0.395, 0x3a5a2a)); // 싱긋 입
    for (const s of [-1, 1]) {
      f.push(bx(0.05, 0.07, 0.04, s * 0.17, 0.755, 0.38, 0x3a5a2a), sph(0.15, s * 0.2, 1.06, 0.08, 1, 1, 1, GN, null, 7, 6), sph(0.11, s * 0.2, 1.08, 0.16, 1, 1, 0.8, 0xffffff, null, 7, 5), sph(0.055, s * 0.2, 1.09, 0.245, 1, 1.2, 0.6, 0x151520, null, 6, 5), sph(0.055, s * 0.29, 0.76, 0.3, 1, 0.65, 0.6, 0xff8aa8, null, 5, 4));
      f.push(cyl(0.12, 0.13, 0.26, s * 0.18, 0.13, 0.02, YL, { aLg: s }, 7), sph(0.14, s * 0.18, 0.06, 0.13, 0.95, 0.6, 1.2, YL, { aLg: s }, 7, 5)); // 노란 장화
    }
    f.push(cyl(0.3, 0.36, 0.1, 0, 0.6, 0.02, 0xffffff, { aTi: 1 }, 10)); // 목도리
    f.push(beam([-0.3, 0.5, 0.05], [-0.42, 0.32, 0.18], 0.1, GN), beam([0.28, 0.52, 0.08], [0.36, 0.72, 0.3], 0.1, GN), sph(0.07, 0.36, 0.74, 0.31, 1, 1, 1, GN, null, 5, 4));
    f.push(cyl(0.022, 0.022, 1.2, 0.36, 1.2, 0.31, 0xfff0d0, { aUm: 1 }, 5), sph(0.05, 0.1, 1.98, 0.12, 1, 1.3, 1, YL, { aUm: 1 }, 5, 4));
    for (let k = 0; k < 8; k++) { // 우산: 색·하얀 줄무늬
      const t0 = k * Math.PI / 4, e = k % 2 ? { aUm: 1 } : { aUm: 1, aTi: 1 };
      f.push(...place([...both(cyl(0.42, 0.82, 0.26, 0, 0, 0, 0xffffff, e, 2, true, t0, Math.PI / 4)), ...both(cyl(0.0, 0.42, 0.14, 0, 0.2, 0, 0xffffff, e, 1, true, t0, Math.PI / 4))], mtx(0.1, 1.68, 0.12, 0.08, 0, 0.06)));
    }
    const fgG = merge(f, ['aLg', 'aTi', 'aUm']);
    fA = new THREE.InstancedBufferAttribute(new Float32Array(NF * 2), 2); fgG.setAttribute('iA', fA); // 뛴 높이(0~1) · 씨앗
    const fm = animLambert('frogum', 'attribute float aLg, aTi, aUm; attribute vec2 iA;', '#ifdef USE_INSTANCING_COLOR\nif (aTi < 0.5) vColor.xyz = color.xyz;\n#endif', `
        float hp = iA.x;
        if (aLg != 0.0) { transformed.y -= hp * 0.1; transformed.z -= hp * 0.16; }
        if (aUm > 0.5) { float sw = sin(uTime * 2.6 + iA.y) * 0.09; transformed.x += (transformed.y - 0.7) * sw; transformed.y += hp * 0.14; }
        { float sq = hp < 0.06 ? (0.06 - hp) * 2.6 : -hp * 0.07; transformed.y *= 1.0 - sq; transformed.xz *= 1.0 + sq * 0.6; }`,
      ['', 'totalEmissiveRadiance += vColor * (0.14 + uNight * 0.2);']);
    frog = new THREE.InstancedMesh(fgG, fm, NF);
    for (let i = 0; i < NF; i++) { K.hide(frog, i); frog.setColorAt(i, col.setHex([0xff4a5a, 0x3a9aff, 0xff8ac8, 0xffa02a, 0x9a6aff, 0x2ac8a8][i])); frogs.push({ air: false, y: 0, s: i === 0 ? 1.25 : 0.92 - i * 0.045 }); fA.array[i * 2 + 1] = i * 1.9; }
    frog.frustumCulled = false; frog.visible = false; scene.add(frog);
  };

  // ---------- 🐸 길 찾기: 내 둘레를 크게 돌며 풀밭만 밟아요 ----------
  const ok = (x, z, y) => { const g = K.grassAt(x, z); return g >= 0 && (y < 0 || Math.abs(g - y) <= 1) ? g : -1; };
  function startFrogs(me) {
    const f0 = (me.yaw || 0);
    for (let t = 0; t < 50; t++) {
      const a = f0 + (Math.random() - 0.5) * (t < 25 ? 1 : 5), d = 5 + Math.random() * 6, x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d, g = ok(x, z, -1);
      if (g < 0 || Math.abs(g - me.y) > 4) continue;
      const r = Math.atan2(Math.cos(a), -Math.sin(a)); // 내 앞을 옆으로 가로질러요
      let y = g, good = true; for (let k = 1; k <= 5 && good; k++) { const h = ok(x + Math.sin(r) * k, z + Math.cos(r) * k, y); if (h < 0) good = false; else y = h; } if (!good) continue;
      Object.assign(fg, { on: true, x, z, y: g, r, turn: 0, t: 0, dist: 0 }); th = 0;
      for (let i = 0; i < TN; i++) { trail[i * 3] = x; trail[i * 3 + 1] = z; trail[i * 3 + 2] = r; } for (const q of frogs) { q.y = g; q.air = false; } return;
    }
  }
  function tickFrogs(dt, o) {
    const me = o.me, v = 1.5 * dt; fg.t += dt;
    const dx = fg.x - me.x, dz = fg.z - me.z, d = Math.hypot(dx, dz) || 1, c = Math.sin(fg.r) * -dz + Math.cos(fg.r) * dx > 0 ? 1 : -1; // 도는 방향
    const pull = Math.max(-1, Math.min(1, (d - 7) / 4)), tx = -dz / d * c - dx / d * pull, tz = dx / d * c - dz / d * pull; // 7칸쯤 떨어져서 빙 돌기
    let want = Math.atan2(tx, tz) + Math.sin(fg.t * 0.5) * 0.35; fg.turn -= dt;
    let dr = want - fg.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); if (fg.turn <= 0) fg.r += dr * Math.min(1, dt * 1.6);
    let moved = false;
    for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const r = fg.r + k, g = ok(fg.x + Math.sin(r) * 0.7, fg.z + Math.cos(r) * 0.7, fg.y); if (g < 0) continue; if (k) { fg.r += Math.sign(k) * Math.min(Math.abs(k), dt * 6); fg.turn = 0.8; if (Math.abs(k) > 1.2) { moved = true; break; } } const nx = fg.x + Math.sin(fg.r) * v, nz = fg.z + Math.cos(fg.r) * v, ng = ok(nx, nz, fg.y); if (ng >= 0) { fg.x = nx; fg.z = nz; fg.y = ng; fg.dist += v; } moved = true; break; }
    if (!moved && (fg.stay += dt) > 3) { fg.on = false; fg.stay = 0; return; } if (moved) fg.stay = 0;
    while (fg.dist >= TS) { fg.dist -= TS; th = (th + 1) % TN; trail[th * 3] = fg.x; trail[th * 3 + 1] = fg.z; trail[th * 3 + 2] = fg.r; }
    for (let i = 0; i < NF; i++) {
      const q = frogs[i], j = ((th - Math.round(i * GAP / TS)) % TN + TN) % TN * 3, x = i ? trail[j] : fg.x, z = i ? trail[j + 1] : fg.z, r = i ? trail[j + 2] : fg.r;
      const ph = (fg.t * 1.55 + i * 0.37) % 1, h = ph < 0.7 ? Math.sin(ph / 0.7 * Math.PI) : 0, air = h > 0.02, g = K.grassAt(x, z);
      if (g >= 0) q.y += (g - q.y) * Math.min(1, dt * 12);
      if (q.air && !air && G.FX && frog.visible && (i < 3 || ph > 0.72)) G.FX.pop(x, q.y + 0.12, z, 0xbfe8ff, 5, 2); q.air = air; // 첨벙!
      if (q.r === undefined) q.r = r; let e = r - q.r; q.r += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 7);
      tmp.position.set(x, q.y + h * 0.42 * q.s, z); tmp.rotation.set(-0.12 * h, q.r, 0); tmp.scale.setScalar(q.s * Math.min(1, Math.max(0.001, (fg.t * 1.4 - i * 0.25)))); tmp.updateMatrix(); frog.setMatrixAt(i, tmp.matrix); fA.array[i * 2] = h;
    }
    if (d > 26) fg.on = false;
  }

  A.update = function (dt, o) {
    if (!par) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; pr.on = fg.on = false; fg.wet = 0; uIn.value = 0; }

    // 🐉 밤하늘 퍼레이드 (왕국의 밤, 비 올 땐 쉬어요)
    const go = walk && o.night > 0.45 && !rain;
    uIn.value += ((go ? 1 : 0) - uIn.value) * Math.min(1, dt * 1.8);
    par.visible = walk && uIn.value > 0.03;
    if (par.visible) {
      if (!pr.on || Math.hypot(pr.cx - me.x, pr.cz - me.z) > 60) { pr.on = true; pr.cx = me.x; pr.cz = me.z; pr.y = Math.max(me.y + 12, 24); const f = me.yaw || 0; pr.u = (Math.atan2(-Math.cos(f), -Math.sin(f)) + 0.1) * PR; } // 바라보는 하늘을 가로질러 시작
      pr.cx += (me.x - pr.cx) * Math.min(1, dt * 0.12); pr.cz += (me.z - pr.cz) * Math.min(1, dt * 0.12); pr.y += (Math.max(me.y + 10.5, 23) - pr.y) * Math.min(1, dt * 0.2);
      pr.u += dt * 3.4; uHead.value = pr.u % (Math.PI * 2 * PR); par.position.set(pr.cx, pr.y, pr.cz);
      pr.sp -= dt; if (pr.sp <= 0 && G.FX && uIn.value > 0.8) { pr.sp = 0.13; const a = (pr.u - 4 - Math.random() * 46) / PR, r = PR + (Math.random() - 0.5) * 3; G.FX.pop(pr.cx + Math.cos(a) * r, pr.y - 1.6, pr.cz + Math.sin(a) * r, [0xffd86a, 0xff9ad0, 0x9af0ff][(Math.random() * 3) | 0], 1, 0.8); } // 떨어지는 금빛 가루
      let see = false; for (let k = 5; k > -52 && !see; k -= 7) { const a = (pr.u + k) / PR; see = K.inView(o, pr.cx + Math.cos(a) * PR, pr.y, pr.cz + Math.sin(a) * PR, 5); } par.visible = see; // 안 보이는 쪽에 있으면 안 그려요
    } else if (!go) pr.on = false;

    // 🐸 우산 행렬 (왕국·창조, 비 올 때 + 그친 뒤 25초)
    if (rain) fg.wet = 25; else fg.wet -= dt;
    const fOn = walk && w.mode !== 'war' && fg.wet > 0;
    if (!fOn) fg.on = false;
    else { if (!fg.on) { findT -= dt; if (findT <= 0) { findT = 1; startFrogs(me); } } if (fg.on) tickFrogs(dt, o); }
    frog.visible = fOn && fg.on && K.inView(o, fg.x, fg.y, fg.z, 8);
    if (frog.visible) { frog.instanceMatrix.needsUpdate = true; fA.needsUpdate = true; frog.material.color.setScalar(Math.max(0.5, Math.min(1, o.L + 0.2))); }
  };
  A._hideAll = () => { par.visible = frog.visible = false; };
  A._m = () => ({ par, frog, pr, fg });
})(window.G);
