// J-City — 하늘에 둥둥 떠 있는 섬(하얀 성·폭포·무지개 다리를 건너는 토끼와 곰·별 낚시 고양이·빛나는 수정) · 꼬마 외계인 우주선(빛기둥 속 양이 둥둥, 손 흔들기)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 블록을 쌓을 수 있는 높이보다 위에 떠 있어요.
// 그리기 호출: 하늘 섬 1 · 우주선 1 · 빛기둥+유리 뚜껑 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const I = G.Skyisle = {};
  const fwd = new THREE.Vector3(), W = () => G.W;
  const uLen = { value: 10 }, uOn = { value: 0 };
  let K, isle, ufo, ray, key = '';
  const is = { on: false, x: 0, y: 0, z: 0, s: 0, far: 0 };
  const uf = { on: false, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, g: 0, t: 0, st: 0, vx: 0, vz: 0, clk: 20, out: 0 };

  I.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, tris, hash, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const cone = (r, h, n, x, y, z, c, a) => ({ g: new THREE.CylinderGeometry(0, r, h, n, 1), m: mtx(x, y, z), c, a });
    const WH = 0xffffff, GD = 0xffcf3a;
    // ---------- 🏝️ 섬 (풀밭 바닥 0, 앞(+z)으로 폭포) ----------
    const p = [];
    const rock = (cx, cy, cz, rings, n, seed) => { // 울퉁불퉁한 땅덩이: 위에서 아래로 [반지름, 높이, 색, 색]
      const P = rings.map(([r, y], i) => Array.from({ length: n }, (_, k) => { const a = k / n * 6.28318, q = r * (0.88 + hash(k, i < 2 ? 1 : i, seed) * 0.24); return [cx + Math.sin(a) * q, cy + y + (i > 1 ? (hash(k, i, seed + 1) - 0.5) * 0.8 : 0), cz + Math.cos(a) * q]; }));
      for (let i = 0; i + 1 < rings.length; i++) { const v = [[], []]; for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = P[i][k], b = P[i][j], c = P[i + 1][k], d = P[i + 1][j], o = v[(k * 7 + i) % 3 ? 0 : 1]; o.push(...a, ...c, ...d, ...a, ...d, ...b); } v.forEach((q, e) => q.length && p.push(tris(q, rings[i][2 + e]))); }
      const top = []; for (let k = 0; k < n; k++) top.push(cx, cy + rings[0][1], cz, ...P[0][k], ...P[0][(k + 1) % n]); p.push(tris(top, rings[0][4]));
    };
    rock(0, 0, 0, [[9, 0, 0x5cc840, 0x74da50, 0x86e45c], [9.3, -0.9, 0xa8703e, 0x946034], [8.2, -2.3, 0x9a90a8, 0x867c98], [5.8, -4.8, 0x8a80a0, 0x766c90], [3.2, -7.4, 0x7a7096, 0x685e86], [0.5, -10.4, 0x685e86, 0x685e86]], 18, 401);
    rock(16, 2, 1.5, [[3.4, 0, 0x5cc840, 0x74da50, 0x86e45c], [3.5, -0.6, 0xa8703e, 0x946034], [2.6, -1.8, 0x9a90a8, 0x867c98], [1.2, -3.6, 0x7a7096, 0x685e86], [0.2, -5, 0x685e86, 0x685e86]], 11, 407);
    rock(-13.5, -2.5, 2, [[2.2, 0, 0x5cc840, 0x74da50, 0x86e45c], [2.2, -0.5, 0xa8703e, 0x946034], [1.4, -1.6, 0x9a90a8, 0x867c98], [0.2, -3.2, 0x7a7096, 0x685e86]], 9, 411);
    // 섬 밑에 자란 수정 (밤에 반짝)
    [[-4.6, -4.2, 3.4, 0x6ae8ff, 1.5], [4.4, -4.6, 3.2, 0xff8ae0, 1.7], [-1.8, -7.0, 2.2, 0xb08aff, 1.6], [2.0, -7.6, 1.2, 0x6affc0, 1.3], [0.4, -9.6, 0.6, 0x6ae8ff, 1.9], [16.2, -1.6, 2.4, 0xffd86a, 1.0]].forEach(([x, y, z, c, s], i) => { for (const d of [-1, 0, 1]) p.push({ g: new THREE.CylinderGeometry(0.34 * s, 0, 1.9 * s, 5, 1), m: mtx(x + d * 0.5 * s, y - 0.4 * s + Math.abs(d) * 0.35, z, 0.25, 0, d * 0.4), c, a: { aGl: 1.5, aPh: i * 1.3 + d } }); });
    // 하얀 성
    const tower = (x, z, r, h, c, i) => { p.push(cyl(r, r * 1.08, h, x, h / 2, z, 0xfff6fa, null, 10), cyl(r * 1.22, r * 1.1, 0.3, x, h, z, 0xffd0e4, null, 10), cone(r * 1.35, r * 2.6, 10, x, h + 0.15 + r * 1.3, z, c), sph(0.16, x, h + 0.2 + r * 2.6, z, 1, 1, 1, GD, { aGl: 0.6 }, 6, 5)); const t = h + 0.3 + r * 2.6; p.push(tri2([x, t + 0.85, z, x, t + 0.25, z, x + 0.95, t + 0.55, z], RB[i % 7], { aFg: x + 10 }), bx(0.06, 0.9, 0.06, x, t + 0.4, z, WH)); for (let k = 0; k < 2; k++) p.push(bx(0.34, 0.55, 0.12, x, h * (0.45 + k * 0.32), z + r * 1.0, 0xffe27a, { aGl: 1.3, aPh: i + k })); };
    tower(0, -3.2, 1.35, 6.4, 0x8a6aff, 5); tower(-2.9, -2.4, 0.95, 4.4, 0xff7ab8, 0); tower(2.9, -2.4, 0.95, 4.4, 0x4ab8ff, 2); tower(-1.5, -1.2, 0.6, 3.3, 0x4ad0b0, 3); tower(1.5, -1.2, 0.6, 3.3, 0xffa23a, 1);
    p.push(bx(5.6, 2.3, 2, 0, 1.15, -2.5, 0xfff0f6), bx(3, 1.8, 0.5, 0, 0.9, -1.15, 0xffe4ee), bx(1.0, 1.35, 0.14, 0, 0.67, -0.86, 0xb06a3a), { g: new THREE.CylinderGeometry(0.5, 0.5, 0.14, 10, 1), m: mtx(0, 1.35, -0.86, Math.PI / 2, 0, 0), c: 0xb06a3a }); for (let k = 0; k < 7; k++) p.push(bx(0.4, 0.4, 0.4, -2.4 + k * 0.8, 2.45, -1.55, 0xffd0e4));
    // 솜사탕 나무·꽃
    [[-6, -0.8, 0xff9ad0, 1.25], [-5.0, 2.8, 0xffc0e4, 1.0], [5.8, -1.2, 0xffb0dc, 1.2], [5.2, 3.0, 0xff9ad0, 0.95], [-6.6, -3.8, 0x7ae0b0, 1.1], [6.2, -4.2, 0x8ae8c0, 1.1], [17.4, 0.2, 0xffd06a, 0.9, 2], [-13.6, 1.6, 0xff9ad0, 0.9, -2.5]].forEach(([x, z, c, s, y0], i) => { const y = y0 || 0, S = { aSw: 1 + i }; p.push(cyl(0.18 * s, 0.26 * s, 1.5 * s, x, y + 0.7 * s, z, 0x9a6a44, null, 6), sph(1.1 * s, x, y + 2.2 * s, z, 1, 0.85, 1, c, S, 8, 6), sph(0.75 * s, x + 0.7 * s, y + 1.8 * s, z + 0.3, 1, 0.85, 1, c, S, 7, 5), sph(0.7 * s, x - 0.7 * s, y + 1.75 * s, z + 0.2, 1, 0.85, 1, c, S, 7, 5)); });
    for (let k = 0; k < 20; k++) { const a = k * 2.4, r = 4.6 + (k % 4) * 0.9; if (Math.abs(Math.sin(a) * r) < 2 && Math.cos(a) > 0) continue; p.push(sph(0.2, Math.sin(a) * r, 0.18, Math.cos(a) * r, 1, 1, 1, [0xffe04a, 0xff6a9a, WH, 0xb08aff][k % 4], null, 5, 4)); }
    // 연못 → 폭포 (aWf: 0 물 위 → 1 끝)
    { const A = { aWf: 0.01 }, v = []; p.push(cyl(2.3, 2.3, 0.1, 0, 0.06, 3.6, 0xcbb894, null, 16)); for (let k = 0; k < 16; k++) { const a = k * 0.3927, b = a + 0.3927; v.push(0, 0.13, 3.6, Math.sin(a) * 2.05, 0.13, 3.6 + Math.cos(a) * 2.05, Math.sin(b) * 2.05, 0.13, 3.6 + Math.cos(b) * 2.05); } p.push(tris(v, 0x4ab8f4, A));
      p.push(tris([-1.1, 0.14, 5.2, -1.2, 0.14, 9.3, 1.2, 0.14, 9.3, -1.1, 0.14, 5.2, 1.2, 0.14, 9.3, 1.1, 0.14, 5.2], 0x4ab8f4, A));
      const N = 14, at = k => [1.2 + k * k * 0.9, 0.14 - k * k * 13.5 - k * 0.6, 9.3 + Math.sin(Math.min(1, k * 2.2) * 1.5708) * 1.5]; // 폭포 물줄기
      for (const side of [1, -1]) for (let i = 0; i < N; i++) { const a = at(i / N), b = at((i + 1) / N), q = side > 0 ? [-a[0], a[1], a[2], -b[0], b[1], b[2], b[0], b[1], b[2], -a[0], a[1], a[2], b[0], b[1], b[2], a[0], a[1], a[2]] : [-a[0], a[1], a[2], b[0], b[1], b[2], -b[0], b[1], b[2], -a[0], a[1], a[2], a[0], a[1], a[2], b[0], b[1], b[2]]; const t = tris(q, 0x5ac4ff); t.a = { aWf: 1 }; p.push(t); }
      for (let k = 0; k < 9; k++) p.push(sph(0.95, (hash(k, 3, 5) - 0.5) * 4, -12.6 - hash(k, 1, 5) * 1.6, 10.6 + (hash(k, 2, 5) - 0.5) * 2, 1.2, 0.75, 1, WH, { aMs: 1 + k, aGl: 0.5 }, 7, 5)); } // 물안개
    // 무지개 다리 (큰 섬 → 작은 섬)
    const X0 = 8.2, X1 = 13.3, ARC = (t, r) => { const a = Math.PI * (1 - t); return [(X0 + X1) / 2 + Math.cos(a) * ((X1 - X0) / 2 + r), 0.2 + t * 2 + Math.sin(a) * (2.4 + r), 0.8 + t * 0.6]; };
    for (let c = 0; c < 7; c++) { const r0 = 0.9 - c * 0.2, v = []; for (let i = 0; i < 16; i++) for (const s of [0.55, -0.55]) { const a = ARC(i / 16, r0), b = ARC((i + 1) / 16, r0), d = ARC(i / 16, r0 - 0.2), e = ARC((i + 1) / 16, r0 - 0.2), z = q => [q[0], q[1], q[2] + s]; s > 0 ? v.push(...z(a), ...z(d), ...z(e), ...z(a), ...z(e), ...z(b)) : v.push(...z(a), ...z(e), ...z(d), ...z(a), ...z(b), ...z(e)); if (!c && s > 0) { const A = [a[0], a[1], a[2] + 0.55], B = [a[0], a[1], a[2] - 0.55], C = [b[0], b[1], b[2] + 0.55], D = [b[0], b[1], b[2] - 0.55]; v.push(...A, ...C, ...D, ...A, ...D, ...B); } } p.push(tris(v, RB[c], { aGl: 0.8 })); }
    p.push(...place(scaleM(K.buddy('bunny', { aWk: 1, aGl: 0.3 }), 1.25), mtx(0, 0, 0, 0, 0.9, 0)), ...place(scaleM(K.buddy('bear', { aWk: 2, aGl: 0.3 }), 1.25), mtx(0, 0, 0, 0, -0.5, 0)));
    // 별 낚시 고양이 (작은 섬 앞)
    p.push(...place(scaleM(K.buddy('cat', { aGl: 0.3 }), 1.5), mtx(15.4, 2, 4.2)), beam([15.8, 2.9, 4.5], [17.2, 4.4, 6.6], 0.09, 0x9a6a44), beam([17.2, 4.4, 6.6], [17.2, -2.2, 6.6], 0.04, WH, { aLn: 1 }));
    { const st = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = a0 + 0.6283, r0 = k % 2 ? 0.34 : 0.8, r1 = k % 2 ? 0.8 : 0.34; st.push(17.2, -2.7, 6.85, 17.2 + Math.sin(a1) * r1, -2.7 + Math.cos(a1) * r1, 6.6, 17.2 + Math.sin(a0) * r0, -2.7 + Math.cos(a0) * r0, 6.6); } p.push(tri2(st, 0xffe03a, { aLn: 1, aGl: 2 })); }
    // 구름 방석
    [[-8, -1.6, 4, 1.9], [-9.8, -2.2, 1.5, 1.6], [8.4, -2.0, 4.4, 1.8], [10.2, -2.4, 2.4, 1.4], [-6.4, -2.4, 6.2, 1.3], [6.0, -2.6, 6.6, 1.4], [13.6, 0.4, 3.6, 1.1], [18.8, 0.3, 2.6, 1.2], [-15.2, -3.6, 3, 1.1], [-12.2, -3.9, 3.6, 0.9]].forEach(([x, y, z, r], i) => p.push(sph(r, x, y, z, 1.5, 0.6, 1, WH, { aMs: 20 + i * 2, aGl: 0.35 }, 8, 6)));
    const im = animLambert('skyisle', `attribute float aGl, aPh, aSw, aFg, aWf, aMs, aWk, aLn; varying float vGl, vPh, vWf; varying vec3 vQ;`, 'vGl = aGl; vPh = aPh; vWf = aWf; vQ = position;', `
        if (aSw > 0.5) { transformed.x += sin(uTime * 1.1 + aSw) * 0.12; transformed.y += sin(uTime * 1.5 + aSw * 2.0) * 0.06; }
        if (aFg > 0.1) transformed.z += sin(uTime * 5.0 - (transformed.x + 10.0 - aFg) * 4.0) * 0.22 * (transformed.x + 10.0 - aFg);
        if (aMs > 0.5) { float s = sin(uTime * 0.9 + aMs * 2.1); transformed.y += s * 0.25; transformed.x += cos(uTime * 0.6 + aMs) * 0.4; }
        if (aLn > 0.5) { float a = sin(uTime * 1.2) * 0.16, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x - 17.2, transformed.y - 4.4); transformed.x = 17.2 + q.x * c - q.y * s; transformed.y = 4.4 + q.x * s + q.y * c; }
        if (aWk > 0.5) { float u = uTime * 0.11 + aWk * 0.47, t = abs(fract(u) * 2.0 - 1.0); t = clamp(t * 1.16 - 0.08, 0.0, 1.0); float a = 3.14159 * (1.0 - t);
          transformed += vec3(${((X0 + X1) / 2).toFixed(2)} + cos(a) * ${((X1 - X0) / 2 + 0.9).toFixed(2)}, 0.2 + t * 2.0 + sin(a) * 3.3 + abs(sin(uTime * 5.0 + aWk)) * 0.22, 0.8 + t * 0.6 + (aWk - 1.5) * 0.5); }`,
      ['varying float vGl, vPh, vWf; varying vec3 vQ;', `
        if (vWf > 0.005) { float fall = vWf > 0.5 ? 1.0 : 0.0, d = fall > 0.5 ? -vQ.y : vQ.z;
          float s = sin(vQ.x * 9.0 + sin(d * 0.8 + vQ.x * 3.0) * 1.2) * sin(d * 2.2 - uTime * (fall > 0.5 ? 9.0 : 3.0) + sin(vQ.x * 5.0) * 2.0);
          float w = smoothstep(0.15, 0.7, s) * 0.75 + fall * smoothstep(6.0, 13.0, d) * 0.6;
          if (fall > 0.5 && d > 8.0 && sin(vQ.x * 11.0 + sin(d * 1.7 + uTime * 2.0) * 1.6) * sin(d * 2.3 - uTime * 11.0 + sin(vQ.x * 6.0) * 2.5) * 0.5 + 0.5 < (d - 8.0) / 6.5) discard;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 1.0, 1.0), clamp(w, 0.0, 1.0)); totalEmissiveRadiance += diffuseColor.rgb * (0.25 + uNight * 0.35); }
        totalEmissiveRadiance += vColor * (0.12 + min(vGl, 1.0) * 0.16 + uNight * (0.16 + vGl * (0.5 + 0.18 * sin(uTime * 2.4 + vPh))));`]);
    im.fog = false;
    isle = new THREE.Mesh(merge(p, ['aGl', 'aPh', 'aSw', 'aFg', 'aWf', 'aMs', 'aWk', 'aLn']), im); isle.frustumCulled = false; isle.visible = false; scene.add(isle);

    // ---------- 🛸 우주선 (접시 가운데 0) ----------
    const u = [], SV = 0xc8d4f4, PP = 0x8a6aff, AL = 0x7af07a, BK = 0x14142a;
    u.push(sph(2.4, 0, 0, 0, 1, 0.26, 1, SV, null, 18, 8), cyl(1.35, 1.75, 0.42, 0, 0.5, 0, PP, null, 16), cyl(1.15, 0.8, 0.36, 0, -0.62, 0, PP, null, 14), cyl(0.78, 0.78, 0.08, 0, -0.82, 0, 0xfff6a0, { aGl: 2 }, 14), cyl(1.42, 1.42, 0.1, 0, 0.72, 0, GD, null, 16));
    for (let k = 0; k < 12; k++) { const a = k * 0.5236; u.push(sph(0.19, Math.sin(a) * 2.2, 0.05, Math.cos(a) * 2.2, 1, 1, 1, RB[k % 6], { aGl: 2, aPh: 1 + k * 0.5236 }, 7, 5)); }
    const alien = (x, z, s, c, w) => { const A = { aBb: w }, q = [sph(0.28, 0, 0.2, 0, 1, 1.1, 0.9, c, A, 8, 6), sph(0.42, 0, 0.78, 0, 1.15, 0.95, 0.95, c, A, 11, 8), bx(0.2, 0.045, 0.04, 0, 0.6, 0.4, 0x2a7a3a, A)];
      for (const d of [-1, 1]) q.push(sph(0.15, d * 0.18, 0.82, 0.31, 0.85, 1.25, 0.6, BK, A, 8, 6), sph(0.05, d * 0.18 + 0.04, 0.9, 0.4, 1, 1, 0.6, WH, { aBb: w, aGl: 1 }, 5, 4), sph(0.06, d * 0.34, 0.65, 0.3, 1, 0.7, 0.6, 0xff9ac0, A, 5, 4), beam([d * 0.12, 1.12, 0], [d * 0.24, 1.42, 0], 0.045, c, A), sph(0.09, d * 0.24, 1.47, 0, 1, 1, 1, 0xff6ad0, { aBb: w, aGl: 2, aPh: 0.1 }, 6, 5), beam([d * 0.24, 0.36, 0.05], [d * 0.56, 0.72, 0.1], 0.1, c, { aBb: w, aAr: d }), sph(0.1, d * 0.58, 0.76, 0.1, 1, 1, 1, c, { aBb: w, aAr: d }, 6, 5));
      return place(scaleM(q, s), mtx(x, 0.68, z)); };
    u.push(...alien(-0.5, 0.25, 0.95, AL, 1), ...alien(0.55, 0.1, 0.8, 0x7ad8ff, 2));
    // 빛기둥 속: 양 + 별사탕
    { const A = { aLm: 1 }, q = [sph(0.55, 0, 0.1, 0, 1, 0.85, 1.2, WH, A, 9, 7), sph(0.3, 0, 0.28, 0.72, 0.9, 1, 0.9, 0x4a4250, A, 8, 6), sph(0.26, 0, 0.5, 0.62, 1.1, 0.7, 0.9, WH, A, 7, 5)]; for (let k = 0; k < 7; k++) { const a = k * 0.8976; q.push(sph(0.27, Math.sin(a) * 0.42, 0.22 + (k % 2) * 0.12, Math.cos(a) * 0.55 - 0.05, 1, 1, 1, 0xfffaf0, A, 6, 5)); } for (const d of [-1, 1]) { q.push(sph(0.07, d * 0.13, 0.34, 0.97, 1, 1.2, 0.5, WH, A, 6, 5), sph(0.04, d * 0.13, 0.34, 1.01, 1, 1.2, 0.5, BK, A, 5, 4), sph(0.12, d * 0.32, 0.34, 0.66, 1.4, 0.5, 0.8, 0x4a4250, A, 6, 4)); for (const z of [-0.35, 0.35]) q.push(bx(0.13, 0.4, 0.13, d * 0.26, -0.45, z, 0x4a4250, A, z > 0 ? -0.5 : 0.5)); } u.push(...q); }
    for (let k = 0; k < 10; k++) { const s = []; for (let i = 0; i < 10; i++) { const a0 = i * 0.6283, a1 = a0 + 0.6283, r0 = i % 2 ? 0.1 : 0.24, r1 = i % 2 ? 0.24 : 0.1; s.push(0, 0, 0.07, Math.sin(a1) * r1, Math.cos(a1) * r1, 0, Math.sin(a0) * r0, Math.cos(a0) * r0, 0); } u.push(tri2(s, RB[(k * 3) % 7], { aSt: 1 + k / 10, aGl: 1.6 })); }
    const um = animLambert('ufo', 'attribute float aGl, aPh, aBb, aAr, aLm, aSt; uniform float uLen, uOn; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        if (aAr != 0.0) { float b = aBb > 1.5 ? -0.5 : 0.5; float a = aAr * (0.35 + 0.55 * sin(uTime * 7.0 + aBb * 2.0)), c = cos(a), s = sin(a); vec2 pv = vec2(b * -1.0 + aAr * 0.23, 1.02), q = transformed.xy - pv; transformed.xy = pv + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aBb > 0.5) { transformed.y += abs(sin(uTime * 3.2 + aBb * 1.4)) * 0.1; transformed.x += (transformed.y - 0.7) * sin(uTime * 2.1 + aBb) * 0.1; }
        if (aLm > 0.5) { float a = uTime * 0.9, c = cos(a), s = sin(a), r = sin(uTime * 1.4) * 0.25; transformed.xy = vec2(transformed.x * cos(r) - transformed.y * sin(r), transformed.x * sin(r) + transformed.y * cos(r)); transformed.xz = vec2(transformed.x * c + transformed.z * s, transformed.z * c - transformed.x * s); transformed *= smoothstep(0.2, 0.9, uOn) * 1.25; transformed.y += -uLen + 1.0 + uLen * 0.42 * (0.5 - 0.5 * cos(uTime * 0.55)) * uOn; }
        if (aSt > 0.5) { float t = fract(uTime * 0.16 + aSt), g = aSt * 37.0, a = uTime * 2.0 + g; transformed.xz = vec2(transformed.x * cos(a), -transformed.x * sin(a)); float r = mix(2.6, 0.5, t); transformed *= uOn * smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.88, 1.0, t)); transformed += vec3(sin(g + uTime * 0.7) * r * 0.8, -uLen + 0.3 + t * (uLen - 1.3), cos(g * 1.7 + uTime * 0.7) * r * 0.8); }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.12 + uNight * 0.3 + (vGl > 1.9 ? (vPh > 0.9 ? 0.15 + 0.85 * pow(0.5 + 0.5 * sin(uTime * 4.0 - vPh * 2.0), 3.0) : 0.7) : vGl * 0.4));']);
    const ob = um.onBeforeCompile; um.onBeforeCompile = sh => { sh.uniforms.uLen = uLen; sh.uniforms.uOn = uOn; ob(sh); }; um.fog = false;
    ufo = new THREE.Mesh(merge(u, ['aGl', 'aPh', 'aBb', 'aAr', 'aLm', 'aSt']), um); ufo.frustumCulled = false; ufo.visible = false; scene.add(ufo);
    // 빛기둥(위 0 → 아래 1) + 유리 뚜껑
    { const pos = [], at = [], idx = [], N = 20, V = (x, y, z, k, e) => { pos.push(x, y, z); at.push(k, e); return pos.length / 3 - 1; };
      for (const [r0, r1, e] of [[0.72, 2.9, 0.5], [0.42, 1.7, 1]]) { const b = pos.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * 6.28318, s = Math.sin(a), c = Math.cos(a); V(s * r0, 0, c * r0, 0, e); V(s * r1, 1, c * r1, 1, e); if (i < N) { const j = b + i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } }
      const c0 = V(0, 1, 0, 2, 1); for (let i = 0; i <= N; i++) { const a = i / N * 6.28318; V(Math.sin(a) * 3.3, 1, Math.cos(a) * 3.3, 2, 0); if (i < N) idx.push(c0, c0 + 1 + i, c0 + 2 + i); } // 땅의 동그란 빛
      const d = new THREE.SphereGeometry(1.36, 16, 7, 0, 6.28319, 0, 1.5708), D = d.attributes.position.array, o = pos.length / 3; for (let i = 0; i < D.length; i += 3) V(D[i], D[i + 1] * 1.28 + 0.75, D[i + 2], 3, 0); for (const i of d.index.array) idx.push(o + i); d.dispose();
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(idx);
      ray = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: K.uTime, uLen, uOn, uNight: K.uNight },
        vertexShader: 'attribute vec2 aT; uniform float uLen, uOn; varying vec2 vT; varying vec3 vN; varying float vY; void main(){ vT = aT; vec3 q = position; vY = q.y; vN = vec3(0.0); if (aT.x < 2.5) { q.xz *= uOn; q.y = aT.x > 1.5 ? -uLen + 0.12 : -0.85 - q.y * (uLen - 0.85); } else { vec3 n = normalize(normalMatrix * vec3(q.x, (q.y - 0.75) / 1.28, q.z)); vN = n; } gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }',
        fragmentShader: 'uniform float uTime, uOn, uNight; varying vec2 vT; varying vec3 vN; varying float vY; void main(){ vec3 c; float a; if (vT.x > 2.5) { float f = 1.0 - abs(vN.z); a = 0.1 + f * f * 0.55 + smoothstep(0.9, 0.97, dot(vN, normalize(vec3(-0.45, 0.6, 0.66)))) * 0.8; c = vec3(0.65, 0.9, 1.0); } else if (vT.x > 1.5) { a = vT.y * vT.y * 0.55 * uOn; c = vec3(0.75, 1.0, 0.6); } else { a = (0.34 - vY * 0.2) * vT.y * uOn * (0.78 + 0.22 * sin(vY * 42.0 + uTime * 7.0)); c = mix(vec3(1.0, 1.0, 0.6), vec3(0.45, 1.0, 0.75), vY); } if (vT.x < 2.5) a *= 0.65 + uNight * 0.5; gl_FragColor = vec4(c, a); }' }));
      ray.frustumCulled = false; ray.visible = false; ray.renderOrder = 8; scene.add(ray); }
  };

  // ---------- 우주선: 둘레를 슝 날아다니다 멈춰서 빛기둥을 비춰요 ----------
  function aim(me, first) {
    const w = W(); for (let k = 0; k < 8; k++) {
      const a = (first ? (me.yaw || 0) + (Math.random() - 0.5) * 0.9 : Math.random() * 6.28), r = 11 + Math.random() * 8, x = me.x - Math.sin(a) * r, z = me.z - Math.cos(a) * r;
      if (x < 4 || z < 4 || x > w.SX - 4 || z > w.SZ - 4) continue;
      uf.tx = x; uf.tz = z; uf.g = Math.max(w.SEA, w.topSolid(Math.floor(x), Math.floor(z))) + 1; uf.ty = uf.g + 9.5; return true;
    } return false;
  }
  function tickUfo(dt, o, go) {
    const me = o.me;
    if (!uf.on) { if (!go || !aim(me, true)) return; Object.assign(uf, { on: true, st: 0, t: 0, out: 0, x: uf.tx + 30, z: uf.tz - 20, y: uf.ty + 30, vx: 0, vz: 0 }); uOn.value = 0; }
    if (!go && !uf.out) { uf.out = 1; uf.st = 0; uf.tx = uf.x + 50; uf.ty = uf.y + 55; uf.tz = uf.z - 30; }
    const dx = uf.tx - uf.x, dy = uf.ty - uf.y, dz = uf.tz - uf.z, d = Math.hypot(dx, dy, dz), v = Math.min(uf.out ? 26 : 13, d * 1.3);
    if (d > 0.01) { uf.x += dx / d * v * dt; uf.y += dy / d * v * dt; uf.z += dz / d * v * dt; }
    uf.vx += ((d > 0.01 ? dx / d * v : 0) - uf.vx) * Math.min(1, dt * 4); uf.vz += ((d > 0.01 ? dz / d * v : 0) - uf.vz) * Math.min(1, dt * 4);
    uf.t += dt; if (uf.out && d < 4) { uf.on = false; return; }
    if (!uf.out) { if (uf.st === 0 && d < 0.6) { uf.st = 1; uf.t = 0; } if (uf.st === 1 && (uf.t > 11 || Math.hypot(uf.x - me.x, uf.z - me.z) > 34)) { uf.st = 0; uf.t = 0; aim(me, Math.random() < 0.5); } }
    uOn.value += ((uf.st === 1 && uf.t < 10 ? 1 : 0) - uOn.value) * Math.min(1, dt * 3); if (uOn.value < 0.004) uOn.value = 0;
    const y = uf.y + Math.sin(o.time * 1.7) * 0.18; uLen.value = Math.max(3, y - uf.g);
    let f = Math.atan2(me.x - uf.x, me.z - uf.z) - ufo.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); // 외계인은 늘 나를 봐요
    const ry = ufo.rotation.y + f * Math.min(1, dt * 3), tf = (uf.vx * Math.sin(ry) + uf.vz * Math.cos(ry)) * 0.025, ts = (uf.vx * Math.cos(ry) - uf.vz * Math.sin(ry)) * 0.025, st = 1 - uOn.value;
    ufo.position.set(uf.x, y, uf.z); ufo.rotation.set(tf * st, ry, -ts * st, 'YXZ'); ray.position.copy(ufo.position); ray.rotation.copy(ufo.rotation);
  }

  I.update = function (dt, o) {
    if (!isle) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; is.on = uf.on = false; uf.clk = 12; }
    // 🏝️ 하늘 섬 (세 세계 모두): 한자리에 떠 있어요. 아주 멀어지면 새 자리에서 뿅
    if (is.on && Math.hypot(is.x - me.x, is.z - me.z) > 105) is.far += dt * 2; // 작아지며 사라짐
    if (!is.on || is.far >= 1) { const a = (me.yaw || 0) + (w.mode === 'war' ? 0.42 : -0.16), R = 62; is.x = me.x - Math.sin(a) * R; is.z = me.z - Math.cos(a) * R; is.y = 38; is.r = Math.atan2(me.x - is.x, me.z - is.z); is.s = is.on ? 0.01 : 1; is.on = true; is.far = 0; }
    is.s = is.far ? Math.max(0.01, 1 - is.far) : Math.min(1, is.s + dt * 0.8);
    isle.visible = walk && K.inView(o, is.x, is.y, is.z, 20);
    if (isle.visible) { isle.position.set(is.x, is.y + Math.sin(o.time * 0.45) * 0.7, is.z); isle.rotation.y = is.r + Math.sin(o.time * 0.12) * 0.12; isle.scale.setScalar(is.s * 0.95); isle.material.color.setScalar(Math.max(0.55, lit)); }
    // 🛸 우주선: 왕국은 밤마다, 창조 세상은 이따금 놀러 와요 (비 올 땐 안 와요)
    uf.clk -= dt; if (uf.clk < -45) uf.clk = 55;
    const go = walk && !rain && (w.mode === 'kingdom' ? o.night > 0.4 : w.mode === 'creative' && uf.clk < 0);
    if (go || uf.on) tickUfo(dt, o, go);
    ufo.visible = ray.visible = walk && uf.on && K.inView(o, uf.x, uf.y - 4, uf.z, 8);
    if (ufo.visible) ufo.material.color.setScalar(Math.max(0.6, lit));
  };
  I._hideAll = () => { isle.visible = ufo.visible = ray.visible = false; };
  I._m = () => ({ isle, ufo, ray, is, uf });
})(window.G);
