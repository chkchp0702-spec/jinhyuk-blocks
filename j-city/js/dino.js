// J-City — 공룡 가족 산책(목 긴 엄마 공룡·알껍데기 모자 아기·리본 아기, 다가가면 고개 숙여 인사) · 넓은 물의 보물섬 해적선(앵무새 선장·망원경 토끼·보물 상자·색종이 대포)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 엄마 공룡 1 · 아기 공룡 1(두 마리 함께) · 해적선 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const D = G.Dino = {};
  const fwd = new THREE.Vector3(), tmp = new THREE.Object3D(), W = () => G.W;
  const uPh = { value: 0 }, uWk = { value: 0 }, uBow = { value: 0 };
  let K, mom, baby, bA, ship, key = '', tryT = 0, shKey = '', shT = 0, lx = 0, lz = 0;
  const m = { on: false, x: 0, y: 0, z: 0, r: 0, tr: 0, w: 0, t: 0, st: 0, chk: 0, hi: 0 }, bs = [], trail = [];
  const sh = { on: false, x: 0, z: 0, r: 0, tr: 0, turn: 0, v: 0, gun: 8, side: 1, s: 0 }, waters = [];

  D.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, tris, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x1c1a24, GD = 0xffcf3a;
    const cone = (r, h, n, x, y, z, c, a, rx, ry, rz) => ({ g: new THREE.CylinderGeometry(0, r, h, n, 1), m: mtx(x, y, z, rx, ry, rz), c, a });
    // 매끈한 통 (목·꼬리): pts [x?,y,z,반지름], ext(k) = 그 마디의 움직임 정도
    const tube = (pts, c, name, a) => {
      const n = 10, pos = [], idx = [], ex = [], L = pts.length;
      for (let i = 0; i < L; i++) { const p = pts[i], q = pts[Math.min(L - 1, i + 1)], o = pts[Math.max(0, i - 1)], ty = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(ty, tz) || 1, ny = -tz / l, nz = ty / l; for (let k = 0; k < n; k++) { const f = k / n * 6.28318, s = Math.sin(f), u = Math.cos(f); pos.push(s * p[2], p[0] + ny * -u * p[2], p[1] + nz * -u * p[2]); ex.push(i / (L - 1)); } }
      for (let i = 0; i + 1 < L; i++) for (let k = 0; k < n; k++) { const x = i * n + k, y = i * n + (k + 1) % n; idx.push(x, x + n, y, y, x + n, y + n); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const N = g.attributes.normal.array; let out = 0; for (let k = 0; k < n; k++) out += N[k * 3] * pos[k * 3]; if (out < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } for (let i = 0; i < N.length; i++) N[i] = -N[i]; }
      return { g, c, a: Object.assign({ [name]: 1 }, a), ex, name };
    };
    const mergeX = (parts, names) => { // 통 마디마다 다른 값을 넣어요
      const g = (() => { const cnt = parts.map(p => p.g.attributes.position.count), G2 = merge(parts, names); let o = 0; parts.forEach((p, i) => { if (p.ex) { const A = G2.attributes[p.name].array; for (let k = 0; k < cnt[i]; k++) A[o + k] = Math.max(0.001, p.ex[k]); } o += cnt[i]; }); return G2; })(); return g;
    };
    const HEAD = `
        #define ROTX(P, PY, PZ, A) { float c_ = cos(A), s_ = sin(A); vec2 q_ = vec2(P.y - (PY), P.z - (PZ)); P.y = (PY) + q_.x * c_ - q_.y * s_; P.z = (PZ) + q_.x * s_ + q_.y * c_; }`;
    // ---------- 🦕 엄마 공룡 (+z 앞, 머리 높이 6.4) ----------
    const C1 = 0x6ad49a, SP = 0xffe06a, S1 = { aBl: 1 }, p = [];
    p.push(sph(1.3, 0, 2.5, 0, 1, 0.95, 1.5, C1, S1, 16, 11));
    const NK = [[2.8, 1.2, 0.95], [3.35, 1.85, 0.72], [4.0, 2.3, 0.56], [4.7, 2.55, 0.47], [5.35, 2.7, 0.42], [5.9, 2.9, 0.42]]; p.push(tube(NK, C1, 'aNk', S1));
    p.push(tube([[2.6, -1.4, 0.95], [2.3, -2.2, 0.66], [1.95, -3.0, 0.45], [1.7, -3.8, 0.28], [1.65, -4.6, 0.14], [1.75, -5.2, 0.03]], C1, 'aTl', S1));
    const H = { aNk: 1 };
    p.push(sph(0.56, 0, 6.1, 3.1, 1, 0.9, 1.05, C1, Object.assign({}, S1, H), 12, 9), sph(0.43, 0, 5.92, 3.62, 1.05, 0.72, 1, C1, Object.assign({}, S1, H), 10, 7));
    for (const s of [-1, 1]) {
      p.push(sph(0.17, s * 0.42, 6.28, 3.3, 0.7, 1.15, 1, WH, H, 8, 7), sph(0.115, s * 0.49, 6.28, 3.37, 0.7, 1.2, 0.9, BK, H, 7, 6), sph(0.04, s * 0.555, 6.35, 3.42, 1, 1, 1, WH, H, 5, 4), sph(0.12, s * 0.43, 5.98, 3.55, 0.5, 0.7, 1, 0xff9ab8, H, 6, 5), sph(0.045, s * 0.15, 6.08, 4.03, 1, 1, 0.6, 0x3a8a5a, H, 5, 4));
      p.push(beam([0, 5.78, 4.04], [s * 0.2, 5.82, 4.01], 0.05, 0x2a7a4a, H), beam([s * 0.19, 5.815, 4.01], [s * 0.37, 5.95, 3.9], 0.05, 0x2a7a4a, H));
      for (const z of [-1.0, 1.0]) { const A = { aLg: (z > 0) === (s > 0) ? 1 : 2, aLz: z, aBl: 0 }; p.push(cyl(0.45, 0.4, 1.9, s * 0.72, 0.98, z, C1, A, 10), sph(0.46, s * 0.72, 1.9, z, 1, 1, 1, C1, A, 9, 6)); for (const d of [-1, 0, 1]) p.push(sph(0.13, s * 0.72 + d * 0.22, 0.13, z + 0.36 - Math.abs(d) * 0.05, 1, 0.9, 0.8, 0xfff4d8, A, 6, 4)); }
    }
    [[0.3, 3.68, 0.2, 0.3], [-0.45, 3.6, -0.6, 0.24], [0.5, 3.45, -1.0, 0.2], [-0.62, 3.45, 0.7, 0.22], [1.08, 2.95, 0.3, 0.26], [-1.1, 2.95, -0.2, 0.28], [1.02, 2.9, -0.8, 0.2], [-0.98, 2.85, 0.95, 0.18]].forEach(([x, y, z, r]) => p.push(sph(r, x, y, z, Math.abs(x) > 0.9 ? 0.35 : 1, Math.abs(x) > 0.9 ? 1 : 0.3, 1, SP, null, 8, 5))); // 노란 점무늬
    for (let k = 0; k < 7; k++) { const t = k / 6, y = [3.75, 3.7, 3.45, 3.0, 2.5, 2.1, 1.9][k], z = [0.9, 0.2, -0.8, -1.6, -2.3, -3.0, -3.7][k]; p.push(cone(0.2 - t * 0.07, 0.42 - t * 0.15, 5, 0, y + 0.08, z, 0xff9a5a, k > 2 ? { aTl: (k - 2) * 0.16 } : null)); } // 등 가시
    p.push(beam([0.42, 5.86, 3.75], [0.95, 5.7, 4.1], 0.06, 0x3a9a3a, H), sph(0.26, 1.15, 5.68, 4.2, 1.5, 0.3, 0.8, 0x6ae04a, { aNk: 1, aMu: 1 }, 7, 5), sph(0.2, 0.85, 5.88, 4.2, 1.2, 0.3, 0.8, 0x4ac83a, { aNk: 1, aMu: 1 }, 7, 5)); // 냠냠 나뭇잎
    { const B = { aNk: 1 }, q = [sph(0.19, 0, 0, 0, 1, 0.95, 1.2, 0x4ab8ff, B, 8, 6), sph(0.15, 0, 0.2, 0.1, 1, 1, 1, 0x4ab8ff, B, 7, 6), cone(0.06, 0.14, 5, 0, 0.2, 0.3, 0xffa02a, B, 1.57), bx(0.16, 0.05, 0.26, 0, 0.02, -0.28, 0x2a8ae0, B, 0.4)]; for (const s of [-1, 1]) q.push(sph(0.03, s * 0.08, 0.25, 0.21, 1, 1, 1, BK, B, 4, 3)); p.push(...place(q, mtx(0, 6.72, 3.0, 0, 0.4, 0))); } // 머리 위 파랑새
    p.push(...place(scaleM(K.buddy('bunny', { aRi: 1 }), 1.05), mtx(0, 3.66, 0.42)), bx(0.95, 0.12, 0.9, 0, 3.68, 0.4, 0xff6a8a), bx(0.99, 0.06, 0.94, 0, 3.64, 0.4, GD)); // 등에 탄 토끼
    const COL = 'if (aBl > 0.5) vColor.xyz = mix(vColor.xyz, vec3(1.0, 0.97, 0.78), smoothstep(0.25, 0.8, -normal.y));';
    const mm = animLambert('dinomom', 'attribute float aNk, aTl, aLg, aLz, aBl, aMu, aRi; uniform float uPh, uWk, uBow;', COL, HEAD + `
        if (aLg > 0.5) { float f = uPh + (aLg - 1.0) * 3.14159, a = sin(f) * 0.36 * uWk; ROTX(transformed, 2.0, aLz, a); transformed.y += max(0.0, cos(f)) * 0.28 * uWk; }
        else transformed.y += sin(uPh * 2.0) * 0.06 * uWk + sin(uTime * 1.6) * 0.03;
        if (aMu > 0.5) { float c = sin(uTime * 7.0) * 0.07; transformed.y += c; }
        if (aNk > 0.999) ROTX(transformed, 5.95, 3.0, -0.8 * uBow);
        if (aNk > 0.0) { float k = aNk * aNk * (3.0 - 2.0 * aNk) * 0.4 + aNk * 0.6; ROTX(transformed, 3.0, 1.4, k * (uBow * 1.0 + sin(uTime * 0.7) * 0.07 + sin(uPh * 2.0 + 1.0) * 0.04 * uWk)); transformed.x += k * k * sin(uTime * 0.55) * (0.55 - uBow * 0.4); }
        if (aTl > 0.0) { transformed.x += sin(uTime * 1.5 - aTl * 1.8) * aTl * aTl * 1.0; transformed.y += sin(uTime * 1.1) * aTl * aTl * 0.2; }
        if (aRi > 0.5) { transformed.y += abs(sin(uPh * 2.0)) * 0.12 * uWk; }`, ['', 'totalEmissiveRadiance += vColor * (0.07 + uNight * 0.2);']);
    const ob = mm.onBeforeCompile; mm.onBeforeCompile = s => { s.uniforms.uPh = uPh; s.uniforms.uWk = uWk; s.uniforms.uBow = uBow; ob(s); };
    mom = new THREE.Mesh(mergeX(p, ['aNk', 'aTl', 'aLg', 'aLz', 'aBl', 'aMu', 'aRi']), mm); mom.frustumCulled = false; mom.visible = false; scene.add(mom);

    // ---------- 🥚 아기 공룡 (+z 앞, 키 1.7, 색은 마리마다) ----------
    const b = [], CB = 0xffffff; // 하양 × 마리 색
    const BD = { aBd: 1, aBl: 1 }, BH = { aBd: 1, aBl: 1, aHd: 1 }, HH = { aHd: 1 };
    b.push(sph(0.42, 0, 0.62, 0, 1, 0.92, 1.25, CB, BD, 12, 8), tube([[0.75, 0.3, 0.3], [1.0, 0.45, 0.22], [1.2, 0.52, 0.2]], CB, 'aNn', BD), tube([[0.62, -0.4, 0.28], [0.58, -0.75, 0.16], [0.62, -1.05, 0.03]], CB, 'aTl', BD));
    b.push(sph(0.42, 0, 1.45, 0.58, 1.05, 0.92, 1, CB, BH, 12, 9), sph(0.28, 0, 1.33, 0.9, 1.1, 0.7, 0.9, CB, BH, 9, 6));
    for (const s of [-1, 1]) {
      b.push(sph(0.14, s * 0.25, 1.53, 0.87, 0.8, 1.25, 0.6, BK, HH, 8, 6), sph(0.05, s * 0.25 + 0.04, 1.61, 0.95, 1, 1, 0.5, WH, HH, 5, 4), sph(0.08, s * 0.33, 1.33, 0.9, 0.8, 0.6, 0.6, 0xff8ab0, HH, 6, 4), sph(0.025, s * 0.08, 1.38, 1.14, 1, 1, 0.6, BK, HH, 4, 3));
      for (const z of [-0.26, 0.28]) b.push(cyl(0.15, 0.14, 0.5, s * 0.23, 0.25, z, CB, { aBd: 1, aLg: (z > 0) === (s > 0) ? 1 : 2, aLz: z }, 8));
    }
    b.push(tri2([-0.12, 1.22, 1.13, 0.12, 1.22, 1.13, 0, 1.13, 1.1], 0xff5a7a, HH)); for (let k = 0; k < 4; k++) b.push(cone(0.09, 0.2, 5, 0, 1.06 - k * 0.1 - (k === 3 ? 0.12 : 0), 0.1 - k * 0.24, 0xffc84a));
    { const E = { aHd: 1, aHt: 1 }, v = [], R = 0.47; b.push({ g: new THREE.SphereGeometry(R, 12, 5, 0, 6.2832, 0, 1.25), m: mtx(0, 1.5, 0.52), c: 0xfffaf0, a: E }); for (let k = 0; k < 12; k++) { const a = k * 0.5236, q = a + 0.5236, e = (a + q) / 2, r = R * 0.955, y = 1.5 + R * 0.315; v.push(Math.sin(a) * r, y, 0.52 + Math.cos(a) * r, Math.sin(e) * r * 1.06, y - 0.17, 0.52 + Math.cos(e) * r * 1.06, Math.sin(q) * r, y, 0.52 + Math.cos(q) * r); } b.push(tris(v, 0xfffaf0, E)); for (const [x, y, z] of [[0.2, 1.86, 0.74], [-0.24, 1.8, 0.8], [0, 1.97, 0.45], [-0.3, 1.8, 0.3]]) b.push(sph(0.075, x, y, z, 1, 0.6, 1, 0x6ad0ff, E, 6, 4)); } // 알껍데기 모자
    { const E = { aHd: 1, aHt: 2 }; for (const s of [-1, 1]) b.push(sph(0.17, s * 0.2, 1.9, 0.5, 1.2, 0.85, 0.5, 0xff5a9a, E, 7, 5)); b.push(sph(0.1, 0, 1.9, 0.53, 1, 1, 0.8, 0xffe04a, E, 6, 5)); } // 리본
    const bg = mergeX(b, ['aNn', 'aTl', 'aLg', 'aLz', 'aBl', 'aBd', 'aHd', 'aHt']);
    { const n = bg.attributes.position.count, A = new Float32Array(n * 4), C = new Float32Array(n * 3), E = bg.attributes; for (let i = 0; i < n; i++) { A.set([E.aTl.array[i], E.aLg.array[i], E.aLz.array[i], E.aBl.array[i]], i * 4); C.set([E.aBd.array[i], E.aHd.array[i], E.aHt.array[i]], i * 3); } for (const k of ['aNn', 'aTl', 'aLg', 'aLz', 'aBl', 'aBd', 'aHd', 'aHt']) bg.deleteAttribute(k); bg.setAttribute('aA', new THREE.BufferAttribute(A, 4)); bg.setAttribute('aC', new THREE.BufferAttribute(C, 3)); } // 휴대폰 속성 한도(16칸): 묶기
    bA = new THREE.InstancedBufferAttribute(new Float32Array(8), 4); bg.setAttribute('iA', bA); // 걸음 · 걷는 정도 · 모자 · 신남
    const bm = animLambert('dinobaby', 'attribute vec4 aA, iA; attribute vec3 aC;', '#ifdef USE_INSTANCING_COLOR\nif (aC.x < 0.5) vColor.xyz = color.xyz;\n#endif\nif (aA.w > 0.5) vColor.xyz = mix(vColor.xyz, vec3(1.0, 0.98, 0.86), smoothstep(0.3, 0.85, -normal.y));', HEAD + `
        if (aC.z > 0.5 && abs(aC.z - iA.z) > 0.5) transformed = vec3(0.0, 1.4, 0.55);
        if (aA.y > 0.5) { float a = sin(iA.x + (aA.y - 1.0) * 3.14159) * 0.6 * iA.y; ROTX(transformed, 0.5, aA.z, a); }
        if (aC.y > 0.5) { float a = sin(uTime * 2.3 + iA.z * 2.0) * 0.14, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x, transformed.y - 1.1); transformed.x = q.x * c - q.y * s; transformed.y = 1.1 + q.x * s + q.y * c; }
        if (aA.x > 0.0) transformed.x += sin(uTime * 8.0 + iA.z) * aA.x * aA.x * 0.35;
        transformed.y += abs(sin(iA.x)) * 0.08 * iA.y;`, ['', 'totalEmissiveRadiance += vColor * (0.07 + uNight * 0.2);']);
    baby = new THREE.InstancedMesh(bg, bm, 2); const bc = new THREE.Color(); [0xff9ac8, 0x7ac4ff].forEach((c, i) => { K.hide(baby, i); baby.setColorAt(i, bc.setHex(c)); bs.push({ x: 0, y: 0, z: 0, r: 0, ph: i, w: 0 }); });
    baby.frustumCulled = false; baby.visible = false; scene.add(baby);
    // 🥚 똑똑 알(egg.js)에서 나오는 막내: 같은 모양을 따로 한 마리 (a: 걸음 · 걷는 정도 · 모자 1 · 신남)
    D.kid = hex => { const g2 = bg.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array([0, 0, 1, 0]), 4); g2.setAttribute('iA', a); const q = new THREE.InstancedMesh(g2, bm.clone(), 1); q.material.onBeforeCompile = bm.onBeforeCompile; q.material.customProgramCacheKey = bm.customProgramCacheKey; q.setColorAt(0, new THREE.Color(hex)); q.setMatrixAt(0, new THREE.Matrix4()); q.frustumCulled = false; return { o: q, a }; };

    // ---------- 🏴‍☠️ 해적선 (+z 앞, 물 높이 0) ----------
    const s = [], BR = 0x9a5a30, DB = 0x6e3e20, LT = 0xd8a060, RD = 0xe8404a;
    const ST = [[-3.5, 1.15, 2.1], [-2.6, 1.4, 1.95], [-1.3, 1.55, 1.25], [0.4, 1.55, 1.15], [1.9, 1.25, 1.35], [3.1, 0.65, 1.8], [3.9, 0.08, 2.2]]; // z, 반너비, 난간 높이
    for (let i = 0; i + 1 < ST.length; i++) { const A = ST[i], B = ST[i + 1], row = (f0, f1, c, two) => { for (const d of [-1, 1]) { const P = (S, f) => [d * S[1] * f[0], f[1] * S[2] + f[2], S[0] + (S[0] > 3 ? (f[1] - 1) * 0.7 : 0)], a = P(A, f0), b = P(B, f0), e = P(A, f1), g = P(B, f1), q = d > 0 ? [...a, ...e, ...g, ...a, ...g, ...b] : [...a, ...g, ...e, ...a, ...b, ...g]; s.push(two ? tri2(q, c) : tris(q, c)); } };
      row([1, 1, 0], [0.99, 0.82, 0], GD, 1); row([0.99, 0.82, 0], [0.94, 0.45, 0], BR, 1); row([0.94, 0.45, 0], [0.8, 0.12, 0], i % 2 ? DB : 0x7e4826); row([0.8, 0.12, 0], [0.35, 0, -0.7], DB);
      const y0 = A[2] * 0.5, y1 = B[2] * 0.5, a = A[1] * 0.95, b = B[1] * 0.95; s.push(tris([-a, y0, A[0], a, y0, A[0], b, y1, B[0], -a, y0, A[0], b, y1, B[0], -b, y1, B[0]].map((v, k) => v), LT)); s[s.length - 1].g.index.array.reverse(); s[s.length - 1].g.computeVertexNormals(); }
    s.push(bx(2.3, 2.5, 0.16, 0, 0.8, -3.5, BR), bx(2.4, 0.16, 0.22, 0, 2.08, -3.52, GD), bx(2.2, 0.16, 1.5, 0, 1.45, -2.8, LT)); for (const x of [-0.65, 0, 0.65]) s.push(bx(0.42, 0.46, 0.06, x, 1.35, -3.6, 0xffe27a, { aGl: 1.2 }), bx(0.5, 0.06, 0.08, x, 1.1, -3.61, GD)); // 뒤쪽 선장실 창문
    s.push(beam([0, 1.8, 3.6], [0, 2.6, 5.2], 0.16, LT), sph(0.26, 0, 2.2, 4.2, 1, 1, 1, GD, { aGl: 0.6 }, 8, 6));
    for (const d of [-1, 1]) for (const z of [-0.7, 0.8]) s.push({ g: new THREE.CylinderGeometry(0.16, 0.2, 0.7, 8, 1), m: mtx(d * 1.6, 0.78, z, 0, 0, Math.PI / 2), c: 0x3a3a48 }, { g: new THREE.TorusGeometry(0.17, 0.05, 4, 8), m: mtx(d * 1.94, 0.78, z, 0, Math.PI / 2, 0), c: GD }); // 색종이 대포
    const sail = (z, y0, y1, w0, w1, bul, star) => { // 부푼 줄무늬 돛
      const n = 6; for (let c = 0; c < n; c++) { const v = [], F = (u, t) => { const x = (u * 2 - 1) * (w0 + (w1 - w0) * t); return [x, y0 + (y1 - y0) * t, z + Math.sin(u * 3.1416) * Math.sin(0.35 + t * 2.4) * bul]; }; for (let i = 0; i < 5; i++) { const a = F(c / n, i / 5), b = F((c + 1) / n, i / 5), e = F(c / n, (i + 1) / 5), g = F((c + 1) / n, (i + 1) / 5); v.push(...a, ...b, ...g, ...a, ...g, ...e); } s.push(tri2(v, c % 2 ? RD : 0xfffaf0, { aSl: 1, aGl: 0.3 })); }
      for (const [y, w] of [[y0, w0], [y1, w1]]) s.push(bx(w * 2 + 0.3, 0.12, 0.12, 0, y, z, DB));
      if (star) { const v = []; for (const zz of [0.1, -0.1]) for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = a0 + 0.6283, r0 = k % 2 ? 0.34 : 0.8, r1 = k % 2 ? 0.8 : 0.34, y = (y0 + y1) / 2 + 0.1, Z = z + bul + zz; v.push(0, y, Z, Math.sin(a1) * r1, y + Math.cos(a1) * r1, Z, Math.sin(a0) * r0, y + Math.cos(a0) * r0, Z); } s.push(tri2(v, 0xffd83a, { aSl: 1, aGl: 0.8 })); } };
    s.push(cyl(0.12, 0.17, 6.2, 0, 3.6, 0.3, DB, null, 7), cyl(0.09, 0.13, 4.3, 0, 2.9, 2.3, DB, null, 7)); sail(0.42, 2.4, 5.2, 1.95, 1.5, 0.75, true); sail(2.4, 2.3, 4.3, 1.25, 0.95, 0.5, false);
    s.push(cyl(0.5, 0.38, 0.42, 0, 5.75, 0.3, BR, null, 10), cyl(0.53, 0.53, 0.07, 0, 5.98, 0.3, GD, null, 10), ...place(scaleM(K.buddy('bunny', { aCr: 2 }), 0.72), mtx(0, 5.65, 0.3)), beam([0.1, 6.2, 0.5], [0.35, 6.28, 0.95], 0.1, GD, { aCr: 2 })); // 망루 토끼
    { const v = []; for (let k = 0; k < 5; k++) { const a = k * 0.28, b = a + 0.28; v.push(0.06, 7.5, 0.3 - a, 0.06, 6.8, 0.3 - a, 0.06, 7.5, 0.3 - b, 0.06, 7.5, 0.3 - b, 0.06, 6.8, 0.3 - a, 0.06, 6.8, 0.3 - b); } s.push(tri2(v, 0x2a2a44, { aFl: 1 }), bx(0.06, 1.2, 0.06, 0, 7.0, 0.3, DB)); const h = []; for (const x of [0.12, 0.0]) for (let k = 0; k < 12; k++) { const t0 = k / 12 * 6.2832, t1 = (k + 1) / 12 * 6.2832, P = t => [0.0155 * 16 * Math.sin(t) ** 3, 0.0155 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))], a = P(t0), b = P(t1); h.push(x, 7.17, -0.4, x, 7.17 + a[1], -0.4 + a[0], x, 7.17 + b[1], -0.4 + b[0]); } s.push(tri2(h, 0xff6a9a, { aFl: 1, aGl: 0.6 })); } // 하트 깃발
    // 앵무새 선장 (뒤쪽 높은 갑판)
    { const A = { aCr: 1 }, q = [sph(0.42, 0, 0.5, 0, 0.95, 1.2, 0.9, 0xff4a4a, A, 10, 8), sph(0.3, 0, 0.45, 0.16, 0.9, 1.15, 0.85, 0xffe04a, A, 8, 6), sph(0.36, 0, 1.15, 0.03, 1, 0.95, 0.95, 0xff4a4a, A, 10, 7), sph(0.15, 0, 1.06, 0.4, 0.8, 1, 1.1, 0xffc02a, A, 7, 5), sph(0.09, 0, 0.94, 0.46, 0.8, 1, 0.8, 0xe0902a, A, 6, 4), bx(0.3, 0.07, 0.7, 0, 0.12, -0.45, 0x3a9aff, A, 0.5)];
      for (const d of [-1, 1]) q.push(sph(0.12, d * 0.17, 1.22, 0.27, 1, 1.1, 0.6, WH, A, 7, 5), sph(0.065, d * 0.17, 1.22, 0.34, 1, 1.1, 0.5, BK, A, 6, 4), sph(0.2, d * 0.42, 0.6, 0, 0.45, 1.5, 1, 0x3ad06a, { aCr: 1, aWn: d }, 7, 6), sph(0.16, d * 0.48, 0.4, -0.04, 0.4, 1.3, 0.9, 0x3a9aff, { aCr: 1, aWn: d }, 6, 5), bx(0.1, 0.14, 0.2, d * 0.15, 0.02, 0.1, 0xffa02a, A));
      q.push(bx(0.98, 0.1, 0.72, 0, 1.44, 0, 0x2a2a44, A), sph(0.34, 0, 1.5, 0, 1.15, 0.85, 0.8, 0x2a2a44, A, 8, 6), bx(0.98, 0.26, 0.08, 0, 1.56, 0.3, 0x2a2a44, A), bx(0.98, 0.05, 0.1, 0, 1.7, 0.3, GD, A), sph(0.1, 0, 1.57, 0.36, 1, 1, 0.4, GD, { aCr: 1, aGl: 1 }, 6, 5), sph(0.14, 0.4, 1.85, -0.1, 0.5, 1.6, 0.8, WH, A, 6, 5));
      s.push(...place(scaleM(q, 1.15), mtx(0, 1.53, -2.7))); }
    s.push({ g: new THREE.TorusGeometry(0.38, 0.06, 5, 12), m: mtx(0, 2.15, -1.95), c: DB, a: { aWh: 1 } }, bx(0.14, 1.5, 0.14, 0, 1.4, -2.05, DB)); for (let k = 0; k < 4; k++) s.push(bx(0.07, 1.02, 0.06, 0, 2.15, -1.95, LT, { aWh: 1 }, 0, 0, k * 0.7854)); // 키
    s.push(bx(0.95, 0.5, 0.62, 0, 0.9, -0.85, 0xb06a30), bx(1.0, 0.1, 0.1, 0, 1.12, -0.54, GD), bx(0.14, 0.24, 0.06, 0, 1.0, -0.5, GD), bx(0.95, 0.12, 0.66, 0, 1.48, -1.2, 0xb06a30, null, -0.9)); for (let k = 0; k < 9; k++) s.push(sph(0.14, -0.34 + (k % 5) * 0.17, 1.18 + (k % 2) * 0.07, -0.98 + (k % 3) * 0.14, 1, 0.8, 1, [GD, 0xffe66a, 0xff5a8a, 0x5ad0ff][k % 5 > 2 ? k % 4 : k % 2], { aGl: 1.4, aPh: k }, 6, 4)); // 보물 상자
    s.push(...place(scaleM(K.buddy('bear', { aCr: 3 }), 1.0), mtx(0.55, 0.75, 1.35)), bx(0.5, 0.12, 0.42, 0.55, 1.67, 1.37, RD, { aCr: 3 }));
    { const rg = []; for (let k = 0; k < 24; k++) { const a0 = k * 0.2618, a1 = a0 + 0.2618, P = (a, r) => [Math.sin(a) * r * 1.6, 0.03, Math.cos(a) * r * 3.6 + 0.1]; rg.push(...P(a0, 1), ...P(a0, 1.2), ...P(a1, 1), ...P(a1, 1), ...P(a0, 1.2), ...P(a1, 1.2)); } s.push(tris(rg, WH, { aRg: 1, aGl: 0.6 })); for (const d of [-1, 1]) s.push(tris(d > 0 ? [0.1, 0.04, 3.6, 2.6, 0.04, -1.2, 2.0, 0.04, -1.3] : [-0.1, 0.04, 3.6, -2.0, 0.04, -1.3, -2.6, 0.04, -1.2], WH, { aRg: 1, aGl: 0.6 })); s[s.length - 1].g.index.array.reverse(); s[s.length - 2].g.index.array.reverse(); s[s.length - 1].g.computeVertexNormals(); s[s.length - 2].g.computeVertexNormals(); }
    const sm = animLambert('pirate', 'attribute float aGl, aPh, aSl, aFl, aCr, aWn, aWh, aRg; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        if (aSl > 0.5) transformed.z += sin(uTime * 2.2 + transformed.x * 1.6 + transformed.y * 1.3) * 0.09;
        if (aFl > 0.5) { float d = 0.3 - transformed.z; transformed.x += sin(uTime * 6.0 - d * 4.5) * 0.17 * d; }
        if (aWn != 0.0) { float f = step(0.6, fract(uTime * 0.16)), a = aWn * f * (1.0 + 0.6 * sin(uTime * 16.0)); vec2 p = vec2(aWn * 0.36, 2.5), q = transformed.xy - p; transformed.xy = p + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
        if (aCr > 0.5) { transformed.y += abs(sin(uTime * 2.6 + aCr * 1.3)) * 0.1; if (aCr > 1.5 && aCr < 2.5) { float a = sin(uTime * 0.8) * 0.9, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x, transformed.z - 0.3); transformed.x = q.x * c + q.y * s; transformed.z = 0.3 - q.x * s + q.y * c; } }
        if (aWh > 0.5) { float a = sin(uTime * 0.7) * 1.4, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x, transformed.y - 2.15); transformed.x = q.x * c - q.y * s; transformed.y = 2.15 + q.x * s + q.y * c; }
        if (aRg > 0.5) transformed.xz *= 1.0 + 0.04 * sin(uTime * 2.4);`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.07 + uNight * (0.16 + min(vGl, 1.3) * 0.55) + (vGl > 1.3 ? 0.3 + 0.3 * sin(uTime * 4.0 + vPh * 2.0) : 0.0));']);
    ship = new THREE.Mesh(merge(s, ['aGl', 'aPh', 'aSl', 'aFl', 'aCr', 'aWn', 'aWh', 'aRg']), sm); ship.frustumCulled = false; ship.visible = false; scene.add(ship);
  };

  // ---------- 공룡 산책: 둘레가 트인 풀밭만 걸어요 (나무·건물·물을 만나면 돌아서요) ----------
  const RING = []; for (let k = 0; k < 8; k++) RING.push([Math.sin(k * 0.7854), Math.cos(k * 0.7854)]);
  function clear(x, z) { // 몸이 들어갈 만한 곳이면 바닥 높이, 아니면 -1
    const w = W(), gx = Math.floor(x), gz = Math.floor(z); if (gx < 5 || gz < 5 || gx > w.SX - 6 || gz > w.SZ - 6) return -1;
    const g = w.topSolid(gx, gz), ok = (h, X, Z) => { const t = w.get(X, h, Z); return (t === w.B.GRASS || t === w.B.DIRT || t === w.B.SAND) && !w.get(X, h + 1, Z); };
    if (g < w.SEA || !ok(g, gx, gz)) return -1;
    for (const r of [1.3, 2.4]) for (const [a, b] of RING) { const X = Math.floor(x + a * r), Z = Math.floor(z + b * r), h = w.topSolid(X, Z); if (Math.abs(h - g) > 1 || !ok(h, X, Z)) return -1; }
    return g + 1;
  }
  function blocked(x, z) { // 다른 커다란 장식과 겹치지 않게
    for (const f of [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near]) if (f && f(x, z, 3)) return true;
    if (G.Skyrail) for (const [, p] of G.Skyrail._m().reg) if (p && Math.abs(p.x - x) < (p.ax ? 11 : 6) && Math.abs(p.z - z) < (p.ax ? 6 : 11)) return true;
    if (G.Treetop) for (const s of G.Treetop._m().sets) if (s.spot && Math.hypot(s.spot.x - x, s.spot.z - z) < s.air + 3.5) return true;
    return false;
  }
  function start(me, first) {
    for (let k = 0; k < 26; k++) {
      const a = (me.yaw || 0) + (first ? (Math.random() - 0.5) * 1.3 : Math.random() * 6.28), r = 11 + Math.random() * 16, x = me.x - Math.sin(a) * r, z = me.z - Math.cos(a) * r, y = clear(x, z);
      if (y < 0 || blocked(x, z)) continue;
      let dir = -1; for (let q = 0; q < 8 && dir < 0; q++) { const f = a + 1.57 + q * 0.7854; if (clear(x + Math.sin(f) * 3, z + Math.cos(f) * 3) >= 0) dir = f; } if (dir < 0) continue;
      Object.assign(m, { on: true, x, y, z, r: dir, tr: dir, w: 0, t: 6, st: 1, chk: 0 }); trail.length = 0; for (let i = 0; i < 30; i++) trail.push([x - Math.sin(dir) * i * 0.3, z - Math.cos(dir) * i * 0.3]);
      bs.forEach((b, i) => { b.x = x + Math.cos(dir) * (i ? -2.2 : 2.2); b.z = z - Math.sin(dir) * (i ? -2.2 : 2.2); b.r = dir; b.y = W().topSolid(Math.floor(b.x), Math.floor(b.z)) + 1; }); return true;
    } return false;
  }
  const turn = (a, b) => { const d = b - a; return Math.atan2(Math.sin(d), Math.cos(d)); };
  function tickDino(dt, o) {
    const me = o.me, d = Math.hypot(me.x - m.x, me.z - m.z), near = d < 9; if (d > 48) { m.on = false; return; }
    m.t -= dt; if (m.t <= 0) { m.st = m.st ? 0 : 1; m.t = m.st ? 9 + Math.random() * 7 : 4 + Math.random() * 3; if (m.st) m.tr = m.r + (Math.random() - 0.5) * 1.6; }
    let go = m.st && !near;
    if (near) m.tr = Math.atan2(me.x - m.x, me.z - m.z); // 나를 봐요
    m.chk -= dt; if (m.chk <= 0) { m.chk = 0.3; m.ok = near || clear(m.x + Math.sin(m.tr) * 2.2, m.z + Math.cos(m.tr) * 2.2) >= 0 && !blocked(m.x + Math.sin(m.tr) * 2.2, m.z + Math.cos(m.tr) * 2.2);
      if (!m.ok) m.tr += 0.7; if (clear(m.x, m.z) < 0) { if (++m.bad > 8) { m.on = false; return; } } else m.bad = 0; }
    const dr = turn(m.r, m.tr); m.r += Math.sign(dr) * Math.min(Math.abs(dr), dt * 0.7); if (!m.ok || Math.abs(dr) > 0.9) go = false;
    m.w += ((go ? 1 : Math.abs(dr) > 0.15 ? 0.45 : 0) - m.w) * Math.min(1, dt * 3);
    const v = go ? 0.95 * m.w * dt : 0; m.x += Math.sin(m.r) * v; m.z += Math.cos(m.r) * v; uPh.value += dt * m.w * 2.1; uWk.value = m.w;
    const bow = near ? Math.max(0.1, Math.min(1, (d - 4.6) / 2.6)) * 1.2 : !m.st ? 0.35 + 0.35 * Math.sin(o.time * 0.8) : 0; uBow.value += (bow - uBow.value) * Math.min(1, dt * 1.6);
    const g = W().topSolid(Math.floor(m.x), Math.floor(m.z)) + 1; m.y += (g - m.y) * Math.min(1, dt * 2.5);
    if (near) { m.hi -= dt; if (m.hi <= 0 && G.FX) { m.hi = 1.4; G.FX.pop(m.x + Math.sin(m.r) * 3.6, m.y + 4.4, m.z + Math.cos(m.r) * 3.6, 0xff7ab0, 5, 1.6); } }
    if (Math.hypot(m.x - trail[0][0], m.z - trail[0][1]) > 0.3) { trail.unshift([m.x, m.z]); trail.length = 30; }
    mom.position.set(m.x, m.y, m.z); mom.rotation.y = m.r;
    // 아기들: 엄마 뒤를 졸졸, 엄마가 쉬면 둘레를 깡충깡충
    const A = bA.array;
    bs.forEach((b, i) => {
      const s = i ? -1 : 1; let tx, tz;
      if (go) { const q = trail[i ? 21 : 14]; tx = q[0] + Math.cos(m.r) * s * 0.7; tz = q[1] - Math.sin(m.r) * s * 0.7; } else { const a = o.time * 0.42 + i * 3.1416; tx = m.x + Math.sin(a) * 3.3; tz = m.z + Math.cos(a) * 3.3; }
      const dx = tx - b.x, dz = tz - b.z, l = Math.hypot(dx, dz), sp = Math.min(2.2, l * 1.6); let mv = 0;
      if (l > 0.25) { const nx = b.x + dx / l * sp * dt, nz = b.z + dz / l * sp * dt, h = W().topSolid(Math.floor(nx), Math.floor(nz)) + 1; if (Math.abs(h - b.y) < 1.8 && h > W().SEA) { b.x = nx; b.z = nz; mv = Math.min(1, sp / 1.2); } b.r += turn(b.r, Math.atan2(dx, dz)) * Math.min(1, dt * 5); }
      b.w += (mv - b.w) * Math.min(1, dt * 6); b.ph += dt * (3 + sp * 4) * b.w; const gy = W().topSolid(Math.floor(b.x), Math.floor(b.z)) + 1; b.y += (gy - b.y) * Math.min(1, dt * 8);
      tmp.position.set(b.x, b.y + (go ? 0 : Math.abs(Math.sin(o.time * 3.2 + i)) * 0.22), b.z); tmp.rotation.set(0, b.r, 0); tmp.scale.setScalar(i ? 0.92 : 1.08); tmp.updateMatrix(); baby.setMatrixAt(i, tmp.matrix);
      A[i * 4] = b.ph % 6.28318; A[i * 4 + 1] = b.w; A[i * 4 + 2] = i + 1;
    });
  }

  // ---------- 해적선: 사방 3칸이 모두 물인 넓은 곳만 다녀요 ----------
  const wide = (x, z) => { if (!K.isWaterTop(x, z)) return false; for (const r of [1.5, 3.0]) for (const [a, b] of RING) if (!K.isWaterTop(x + a * r, z + b * r)) return false; return true; };
  function scanSea(cx, cz) { waters.length = 0; const R = 44, x0 = Math.floor(cx / 4) * 4, z0 = Math.floor(cz / 4) * 4; for (let x = x0 - R; x <= x0 + R; x += 4) for (let z = z0 - R; z <= z0 + R; z += 4) if (wide(x + 0.5, z + 0.5)) waters.push(x + 0.5, z + 0.5); }
  function tickShip(dt, o) {
    const me = o.me; if (Math.hypot(sh.x - me.x, sh.z - me.z) > 62 || !K.isWaterTop(sh.x, sh.z)) { sh.on = false; return; }
    sh.s = Math.min(1, sh.s + dt * 1.2);
    sh.turn -= dt; if (sh.turn <= 0) { sh.turn = 5 + Math.random() * 5; sh.tr = sh.r + (Math.random() - 0.5) * 1.2; }
    const ok = wide(sh.x + Math.sin(sh.r) * 1.6, sh.z + Math.cos(sh.r) * 1.6); if (!ok) { sh.tr = sh.r + 1.2; sh.turn = 2; }
    sh.v += ((ok ? 1.1 : 0) - sh.v) * Math.min(1, dt * 1.5); if (ok) { sh.x += Math.sin(sh.r) * sh.v * dt; sh.z += Math.cos(sh.r) * sh.v * dt; }
    const dr = turn(sh.r, sh.tr); sh.r += Math.sign(dr) * Math.min(Math.abs(dr), dt * 0.3);
    const y = W().SEA + 0.88; ship.position.set(sh.x, y + Math.sin(o.time * 1.2) * 0.07, sh.z); ship.rotation.set(Math.sin(o.time * 0.9) * 0.03, sh.r, Math.sin(o.time * 0.75) * 0.05, 'YXZ'); ship.scale.setScalar(Math.max(0.01, sh.s * 0.82));
    sh.gun -= dt; if (sh.gun <= 0) { sh.gun = 7 + Math.random() * 6; sh.side = -sh.side; if (G.FX && ship.visible) for (const z of [-0.7, 0.8]) for (let k = 0; k < 4; k++) { const X = sh.side * (2.3 + k * 0.5), c = Math.cos(sh.r), s = Math.sin(sh.r); G.FX.pop(sh.x + X * c + z * s, y + 0.9 + k * 0.28, sh.z - X * s + z * c, K.RB[(k * 2 + (z > 0 ? 1 : 0)) % 7], 5, 3); } } // 펑! 색종이 대포
  }

  D.update = function (dt, o) {
    if (!mom) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, on = !o.cityView && w.mode !== 'war', lit = Math.min(1, o.L + 0.2), jump = Math.hypot(me.x - lx, me.z - lz) > 20; lx = me.x; lz = me.z;
    if (key !== w.mode || jump) { key = w.mode; m.on = sh.on = false; tryT = 0.4; m.first = true; shKey = ''; shT = 0; }
    if (!on) { mom.visible = baby.visible = ship.visible = false; return; }
    if (!m.on) { tryT -= dt; if (tryT <= 0) { tryT = 1; if (start(me, m.first)) m.first = false; } }
    if (m.on) tickDino(dt, o);
    mom.visible = m.on && K.inView(o, m.x, m.y + 3, m.z, 6); if (mom.visible) mom.material.color.setScalar(Math.max(0.45, lit));
    baby.visible = m.on && (mom.visible || bs.some(b => K.inView(o, b.x, b.y, b.z, 2))); if (baby.visible) { baby.instanceMatrix.needsUpdate = true; bA.needsUpdate = true; baby.material.color.setScalar(Math.max(0.45, lit)); }
    const k = Math.round(me.x / 10) + ',' + Math.round(me.z / 10); if (k !== shKey) { shKey = k; scanSea(me.x, me.z); }
    if (!sh.on) { shT -= dt; if (shT <= 0) { shT = 2; const n = waters.length / 2; if (n > 2) { let i = 0, bd = 1e9; for (let q = 0; q < n; q++) { const d = Math.abs(Math.hypot(waters[q * 2] - me.x, waters[q * 2 + 1] - me.z) - 17) + Math.random() * 6; if (d < bd) { bd = d; i = q; } } Object.assign(sh, { on: true, x: waters[i * 2], z: waters[i * 2 + 1], r: Math.random() * 6.28, turn: 4, v: 0, s: 0 }); sh.tr = sh.r; } } }
    if (sh.on) tickShip(dt, o);
    ship.visible = sh.on && K.inView(o, sh.x, w.SEA + 3, sh.z, 6); if (ship.visible) ship.material.color.setScalar(Math.max(0.45, lit));
  };
  D.shipNear = (x, z) => ship && ship.visible && Math.hypot(sh.x - x, sh.z - z) < 6; // 돛단배(voyage.js)가 겹치지 않으려고 물어봐요
  D._hideAll = () => { mom.visible = baby.visible = ship.visible = false; };
  D._m = () => ({ mom, baby, ship, m, sh, bs, waters });
})(window.G);
