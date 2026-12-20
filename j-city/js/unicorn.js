// J-City — 하늘을 달리는 유니콘 엄마와 아기(무지개 갈기·무지개 길·별 발자국, 낮엔 이따금·밤엔 내내)
//          · 넓은 물 위 바다 친구들(공 던지기 문어·손 흔드는 인어·진주 조개·폴짝 뛰는 아기 상어)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 유니콘 1 · 바다 친구들 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const U = G.Unicorn = {};
  const R = 36, SP = 7.5, SC = 2.1, fwd = new THREE.Vector3(), W = () => G.W;
  let K, uni, sea, key = '', sk = '', sT = 0;
  const u = { on: false, cx: 0, cz: 0, y: 0, a: 0, k: 0, clk: 8 }, s = { on: false, x: 0, z: 0, fx: 0 };

  U.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, GD = 0xffcf3a, BK = 0x1c1a24;
    const star = (r, c, a) => { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.62832, a1 = a0 + 0.62832, r0 = k % 2 ? r * 0.45 : r, r1 = k % 2 ? r : r * 0.45; v.push(0, 0, 0, Math.sin(a0) * r0, Math.cos(a0) * r0, 0, Math.sin(a1) * r1, Math.cos(a1) * r1, 0); } return tri2(v, c, a); };
    // ---------- 🦄 유니콘 (+z 앞, 발바닥 0, 키 2.6) ----------
    const t = [];
    const pony = (body, mane, hoof, ph, det) => {
      const p = [], A = { aBd: ph }, H = { aBd: ph, aHd: 1 };
      p.push(sph(0.5, 0, 1.35, 0.35, 0.88, 1, 1.1, body, A, 10, 7), sph(0.5, 0, 1.36, -0.45, 0.9, 1, 1.05, body, A, 10, 7), sph(0.47, 0, 1.33, -0.05, 0.86, 0.96, 1.2, body, A, 9, 6));
      p.push(beam([0, 1.45, 0.6], [0, 2.25, 1.05], 0.42, body, H), sph(0.36, 0, 2.35, 1.15, 0.85, 0.95, 1.05, body, H, 9, 7), sph(0.25, 0, 2.2, 1.5, 0.9, 0.8, 1.1, 0xffe4ee, H, 8, 5));
      p.push({ g: new THREE.CylinderGeometry(0, 0.1, 0.75, 6, 1), m: mtx(0, 2.95, 1.4, 0.45, 0, 0), c: GD, a: { aBd: ph, aHd: 1, aGl: 1.6 } });
      for (const d of [-1, 1]) {
        p.push({ g: new THREE.CylinderGeometry(0, 0.1, 0.32, 4, 1), m: mtx(d * 0.2, 2.75, 1.02, -0.1, 0, -d * 0.2), c: body, a: H }, sph(0.085, d * 0.28, 2.42, 1.36, 0.5, 1.3, 0.9, BK, H, 6, 5), sph(0.03, d * 0.315, 2.47, 1.4, 1, 1, 1, WH, H, 4, 3), sph(0.08, d * 0.24, 2.24, 1.46, 0.5, 0.7, 1, 0xff9ac0, H, 5, 4));
        for (const z of [0.55, -0.6]) { const L = { aBd: ph, aLg: (z > 0 ? 1 : 3) + (d > 0 ? 0.35 : 0) }; p.push(beam([d * 0.24, 1.2, z], [d * 0.24, 0.28, z], 0.2, body, L), bx(0.25, 0.22, 0.27, d * 0.24, 0.14, z, hoof, Object.assign({ aGl: 1 }, L))); }
        if (det) for (let k = 0; k < 4; k++) p.push(tri2([d * 0.35, 1.65, 0.3 - k * 0.12, d * (1.5 - k * 0.22), 2.55 - k * 0.32, -0.35 - k * 0.28, d * 0.35, 1.6, 0.0 - k * 0.14], [WH, 0xffe0f4, 0xd8ecff, 0xe8dcff][k], { aBd: ph, aWg: d, aGl: 0.8 })); // 날개
      }
      const nm = det ? 8 : 5; for (let k = 0; k < nm; k++) { const f = k / (nm - 1); p.push(sph(0.2 + 0.06 * Math.sin(f * 3.1), 0, 2.78 - f * 1.15, 0.98 - f * 0.65, 0.6, 1.1, 1.15, mane[k % mane.length], { aBd: ph, aHd: 1, aMn: 1 + f, aGl: 0.8 }, 7, 5)); }
      for (let k = 0; k < (det ? 7 : 4); k++) p.push(sph(0.17 + 0.05 * Math.sin(k * 0.6), (k % 2 - 0.5) * 0.1, 1.6 - k * 0.08, -1.0 - k * 0.2, 0.8, 1, 1.3, mane[k % mane.length], { aBd: ph, aTl: 1 + k, aGl: 0.8 }, 6, 5));
      return p;
    };
    t.push(...pony(0xfffaff, RB, GD, 1, true), ...place(K.scaleM(pony(0xffd8ec, [0x9ae4ff, 0xffa8d8, 0xfff0a0, 0xc8a8ff], 0xff8ac0, 2, false), 0.58), mtx(2.3, 0.15, 0.2)));
    // 무지개 길 (일곱 줄, 뒤로 갈수록 가늘게)
    for (let k = 0; k < 7; k++) { const v = [], SG = 22; for (let i = 0; i < SG; i++) { const z0 = 0.6 - i * 1.05, z1 = z0 - 1.05, w0 = 0.26 * Math.min(1, (SG - i) / 9), w1 = 0.26 * Math.min(1, (SG - i - 1) / 9), x = (k - 3); v.push((x - 0.5) * w0, 0, z0, (x + 0.5) * w0, 0, z0, (x - 0.5) * w1, 0, z1, (x + 0.5) * w0, 0, z0, (x + 0.5) * w1, 0, z1, (x - 0.5) * w1, 0, z1); } t.push(tri2(v, RB[k], { aGl: 1.5, aTr: 1 })); }
    for (let k = 0; k < 14; k++) t.push(star(0.34 + (k % 3) * 0.1, [0xffe86a, 0xffffff, 0xffa8e0, 0x9af0ff][k % 4], { aGl: 1.8, aSt: 1 + k / 14 })); // 별 발자국
    const um = animLambert('unicorn', 'attribute float aBd, aHd, aLg, aMn, aTl, aWg, aTr, aSt, aGl; varying float vGl;', 'vGl = aGl;', `
        float gp = uTime * 8.5 + aBd * 1.7;
        if (aLg > 0.5) { float a = sin(gp + (aLg > 2.5 ? 2.2 : 0.0) + fract(aLg) * 2.0) * 0.85, hy = aBd > 1.5 ? 0.85 : 1.2, hz = (aLg > 2.5 ? -0.6 : 0.55) * (aBd > 1.5 ? 0.58 : 1.0) + (aBd > 1.5 ? 0.2 : 0.0); float c = cos(a), s = sin(a); vec2 q = vec2(transformed.y - hy, transformed.z - hz); transformed.y = hy + q.x * c - q.y * s; transformed.z = hz + q.x * s + q.y * c; }
        if (aMn > 0.5) { transformed.z -= abs(sin(gp * 0.5 + aMn * 2.0)) * 0.16; transformed.x += sin(gp * 0.5 + aMn * 4.0) * 0.08; }
        if (aTl > 0.5) { transformed.y += sin(gp * 0.6 - aTl * 0.7) * 0.05 * aTl; transformed.x += sin(gp * 0.4 - aTl * 0.6) * 0.04 * aTl; }
        if (aWg != 0.0) { float o = abs(transformed.x) - 0.35; transformed.y += sin(gp * 0.5) * 0.75 * o; transformed.x -= aWg * abs(sin(gp * 0.5)) * 0.2 * o; }
        if (aHd > 0.5) transformed.y += sin(gp + 1.0) * 0.06;
        if (aBd > 0.5) { transformed.y += abs(sin(gp * 0.5)) * 0.32 - (transformed.z) * cos(gp) * 0.05; }
        if (aTr > 0.5) transformed.y += sin(transformed.z * 0.55 + uTime * 3.0) * 0.22 * smoothstep(0.0, 6.0, -transformed.z) - 0.05;
        if (aSt > 0.5) { float t = fract(uTime * 0.22 + aSt), k = fract(aSt * 7.0 * 1.37); float a = uTime * 1.5 + aSt * 30.0; float x = transformed.x; transformed.x = x * cos(a); transformed.z = x * sin(a);
          transformed *= smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.7, 1.0, t)) * (0.8 + 0.3 * sin(uTime * 9.0 + aSt * 40.0)); transformed += vec3((k - 0.5) * 3.4 + 0.4, 0.1 - t * 1.2 + k * 0.5, -t * 20.0); }
        { float th = transformed.z / ${(R / SC).toFixed(3)}, r = ${(R / SC).toFixed(3)} + transformed.x; transformed.x = r * cos(th) - ${(R / SC).toFixed(3)}; transformed.z = r * sin(th); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 1.0) * 0.14 + uNight * (0.3 + min(vGl, 1.6) * 0.45));']);
    um.fog = false; uni = new THREE.Mesh(merge(t, ['aBd', 'aHd', 'aLg', 'aMn', 'aTl', 'aWg', 'aTr', 'aSt', 'aGl']), um); uni.frustumCulled = false; uni.visible = false; scene.add(uni);

    // ---------- 🐙 바다 친구들 (물 위 0) ----------
    const q = [], PU = 0xb07aff, PL = 0xd8b8ff, O = { aOc: 1 }, ox = 1.0;
    q.push(sph(0.85, ox, 0.85, 0, 1, 1.12, 0.95, PU, O, 14, 10), sph(0.62, ox, 0.1, 0, 1.5, 0.4, 1.4, PU, O, 12, 5));
    for (const [x, y, z, r] of [[-0.5, 1.45, 0.3, 0.12], [0.45, 1.6, 0.15, 0.15], [0.1, 1.7, -0.4, 0.14], [0.7, 1.1, -0.3, 0.13]]) q.push(sph(r, ox + x * 0.95, y * 0.97, z, 1, 1, 1, PL, O, 6, 4));
    for (const d of [-1, 1]) { q.push(sph(0.24, ox + d * 0.3, 0.95, 0.68, 1, 1.1, 0.55, WH, O, 9, 7), sph(0.13, ox + d * 0.28, 0.97, 0.81, 1, 1.15, 0.4, BK, O, 7, 5), sph(0.045, ox + d * 0.28 + 0.05, 1.04, 0.865, 1, 1, 0.6, WH, O, 4, 3), sph(0.11, ox + d * 0.56, 0.68, 0.6, 1, 0.6, 0.5, 0xff8ac0, O, 6, 4)); }
    q.push(sph(0.12, ox, 0.66, 0.78, 1.3, 0.8, 0.5, 0xff5a7a, O, 7, 5), cyl(0.42, 0.36, 0.2, ox, 1.86, 0, WH, O, 12), cyl(0.5, 0.5, 0.06, ox, 1.78, 0, 0x3a78e8, O, 12), sph(0.1, ox, 2.02, 0, 1, 1, 1, 0xff5a5a, O, 6, 4)); // 입 · 선원 모자
    for (let a = 0; a < 6; a++) { const an = 0.9 + a * 0.87; for (let k = 0; k < 4; k++) { const r = 0.75 + k * 0.28; q.push(sph(0.23 - k * 0.035, ox + Math.cos(an) * r, 0.06 + k * k * 0.05, Math.sin(an) * r * (an > 3.14 ? 1 : 0.95), 1.15, 0.9, 1.15, k % 2 ? PL : PU, { aOc: 1, aTn: 1 + k + a * 10 }, 6, 4)); } }
    for (const d of [-1, 1]) for (let k = 0; k < 4; k++) q.push(sph(0.19 - k * 0.018, ox + d * (0.85 + k * 0.14), 0.55 + k * 0.24, 0.35, 1, 1.3, 1, k % 2 ? PL : PU, { aOc: 1, aJg: d * (k + 1) }, 6, 4)); // 공 던지는 두 팔
    for (let k = 0; k < 5; k++) q.push(sph(0.2, 0, 0, 0, 1, 1, 1, [0xff5a5a, 0xffd83a, 0x5ad06a, 0x4ab8ff, 0xff8ad0][k], { aBa: 1 + k / 5, aGl: 1 }, 8, 6));
    // 진주 조개
    { const cx = -1.5, cz = 1.2; q.push(sph(0.7, cx, 0.05, cz, 1.15, 0.32, 0.9, 0xff9ab8, null, 12, 6), sph(0.56, cx, 0.2, cz, 1.12, 0.18, 0.85, 0xffe4ee, { aGl: 0.5 }, 10, 5), sph(0.25, cx, 0.42, cz + 0.05, 1, 1, 1, 0xfffaf0, { aGl: 1.8 }, 10, 8)); for (let k = -3; k <= 3; k++) q.push(beam([cx, 0.2, cz - 0.5], [cx + k * 0.24, 1.2 - k * k * 0.05, cz - 0.95], 0.2, k % 2 ? 0xff9ab8 : 0xffb8d0, { aGl: 0.3 })); }
    // 인어: 바위 위에 앉아 손 흔들기
    { const x = -1.5, z = -1.1, HR = 0xff7a4a, SK = 0xffe0c4, TL = 0x2ac8b0; q.push(sph(0.8, x, 0.0, z, 1.15, 0.6, 0.9, 0x9aa4b8, null, 9, 6), sph(0.3, x - 0.7, 0.15, z + 0.4, 1.2, 0.6, 1, 0x7ac86a, null, 6, 4));
      q.push(sph(0.26, x, 0.85, z, 1, 1.35, 0.8, SK, null, 8, 6), bx(0.5, 0.16, 0.36, x, 0.95, z + 0.03, 0xb07aff), sph(0.34, x, 1.5, z, 1, 1, 0.95, SK, null, 10, 8), sph(0.38, x, 1.58, z - 0.07, 1.02, 0.95, 0.95, HR, null, 10, 7)); for (const d of [-1, 1]) for (let k = 0; k < 4; k++) q.push(sph(0.17 - k * 0.015, x + d * (0.33 + k * 0.03), 1.4 - k * 0.22, z - 0.05, 1, 1.2, 1, HR, { aHr: k + 1 }, 6, 4));
      for (const d of [-1, 1]) q.push(sph(0.05, x + d * 0.13, 1.5, z + 0.31, 1, 1.4, 0.5, BK, null, 6, 4), sph(0.06, x + d * 0.21, 1.4, z + 0.27, 1, 0.6, 0.5, 0xff9ab0, null, 5, 3)); q.push(bx(0.12, 0.03, 0.03, x, 1.36, z + 0.32, 0xe85a6a), place([star(0.16, 0xffe04a, { aGl: 1.4 })], mtx(x + 0.28, 1.82, z + 0.16, 0, 0.4, 0))[0]);
      q.push(beam([x - 0.2, 1.05, z], [x - 0.42, 0.6, z + 0.1], 0.1, SK), beam([x + 0.2, 1.05, z], [x + 0.55, 1.45, z + 0.05], 0.1, SK, { aWv: 1 }), sph(0.08, x + 0.58, 1.5, z + 0.05, 1, 1, 1, SK, { aWv: 1 }, 5, 4));
      for (let k = 0; k < 6; k++) q.push(sph(0.3 - k * 0.035, x + 0.02 + k * 0.1, 0.55 - Math.sin(k * 0.5) * 0.12, z + 0.15 + k * 0.2, 1, 0.9, 1.1, k % 2 ? 0x5ae0c8 : TL, { aMt: k + 1 }, 7, 5)); for (const d of [-1, 1]) q.push(tri2([x + 0.6, 0.5, z + 1.25, x + 0.6 + d * 0.45, 0.75, z + 1.75, x + 0.6 + d * 0.05, 0.6, z + 1.5], 0x8af0e0, { aMt: 8, aGl: 0.6 })); }
    // 아기 상어 (+z 앞으로 헤엄, 둘레를 빙글)
    { const S = { aSh: 1 }, SB = 0x6aa8d8; q.push(sph(0.42, 0, 0, 0, 0.9, 0.9, 1.75, SB, S, 11, 8), sph(0.38, 0, -0.1, 0.06, 0.88, 0.85, 1.7, WH, S, 10, 7), tri2([0, 0.3, 0.2, 0, 0.8, -0.25, 0, 0.28, -0.35], 0x4a88c0, S), tri2([0, 0, -0.65, 0, 0.5, -1.1, 0, 0.05, -0.85], 0x4a88c0, { aSh: 2 }), tri2([0, 0, -0.65, 0, -0.35, -1.05, 0, 0.05, -0.85], 0x4a88c0, { aSh: 2 }), bx(0.42, 0.05, 0.06, 0, -0.1, 0.66, 0xff6a7a, S));
      for (const d of [-1, 1]) q.push(sph(0.08, d * 0.3, 0.12, 0.48, 0.5, 1.2, 1, BK, S, 6, 5), sph(0.028, d * 0.34, 0.16, 0.52, 1, 1, 1, WH, S, 4, 3), sph(0.07, d * 0.32, -0.03, 0.5, 0.4, 0.6, 1, 0xff9ab8, S, 5, 3), tri2([d * 0.3, -0.1, 0.2, d * 0.8, -0.2, -0.15, d * 0.3, -0.1, -0.2], 0x4a88c0, S)); }
    for (const [x, z, r] of [[ox, 0, 1.75], [-1.5, 1.2, 1.0]]) { const v = []; for (let k = 0; k < 18; k++) { const a0 = k * 0.34907, a1 = a0 + 0.34907, P = (a, r) => [x + Math.sin(a) * r, 0.03, z + Math.cos(a) * r]; v.push(...P(a0, r), ...P(a0, r + 0.14), ...P(a1, r), ...P(a1, r), ...P(a0, r + 0.14), ...P(a1, r + 0.14)); } q.push(K.tris(v, WH, { aRg: 1 })); }
    const sm = animLambert('seapals', 'attribute float aOc, aTn, aJg, aBa, aHr, aWv, aMt, aSh, aGl, aRg; varying float vGl;', 'vGl = aGl;', `
        if (aTn > 0.5) { float k = mod(aTn - 1.0, 10.0); transformed.y += sin(uTime * 2.4 + aTn) * 0.07 * k; transformed.x += cos(uTime * 1.7 + aTn * 0.6) * 0.05 * k; }
        if (aJg != 0.0) transformed.y += sin(uTime * 7.5 + (aJg > 0.0 ? 0.0 : 3.14)) * 0.06 * abs(aJg);
        if (aOc > 0.5) { transformed.y *= 1.0 + sin(uTime * 3.2) * 0.04; transformed.y += sin(uTime * 1.6) * 0.1; transformed.x += max(0.0, transformed.y) * sin(uTime * 1.6) * 0.06; }
        if (aBa > 0.5) { float t = fract(uTime * 0.55 + aBa); float h = t < 0.65 ? t / 0.65 : (t - 0.65) / 0.35; bool top = t < 0.65; float x = top ? 1.3 - 2.6 * h : -1.3 + 2.6 * h; transformed += vec3(1.0 + x, 1.55 + 4.0 * h * (1.0 - h) * (top ? 2.2 : 0.35), 0.5); }
        if (aHr > 0.5) transformed.x += sin(uTime * 2.0 + aHr) * 0.03 * aHr;
        if (aWv > 0.5) { float a = sin(uTime * 5.0) * 0.35, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x + 1.3, transformed.y - 1.05); transformed.x = -1.3 + q.x * c - q.y * s; transformed.y = 1.05 + q.x * s + q.y * c; }
        if (aMt > 0.5) transformed.y += (0.5 + 0.5 * sin(uTime * 2.2)) * 0.012 * aMt * aMt;
        if (aRg > 0.5) transformed.y += sin(uTime * 2.6) * 0.02;
        if (aSh > 0.5) { transformed.x += sin(uTime * 7.0 + transformed.z * 2.5) * 0.12 * max(0.0, 0.2 - transformed.z); float t = fract(uTime * 0.16), j = smoothstep(0.7, 1.0, t) * 0.0 + (t > 0.72 ? (t - 0.72) / 0.28 : 0.0); float up = j > 0.0 ? sin(j * 3.1416) * 1.55 : 0.0, p = j > 0.0 ? -cos(j * 3.1416) * 0.9 : 0.0; float c = cos(p), s = sin(p); vec2 q = transformed.yz; transformed.y = q.x * c - q.y * s; transformed.z = q.x * s + q.y * c;
          transformed.y += up - 0.12; float a = uTime * 0.62; float r = 3.0 + transformed.x, b = a + transformed.z / 3.0; transformed.x = r * cos(b); transformed.z = r * sin(b); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 2.0) * 0.1 + uNight * (0.18 + min(vGl, 2.0) * 0.45));']);
    sea = new THREE.Mesh(merge(q, ['aOc', 'aTn', 'aJg', 'aBa', 'aHr', 'aWv', 'aMt', 'aSh', 'aGl', 'aRg']), sm); sea.frustumCulled = false; sea.visible = false; scene.add(sea);
  };

  const RING = []; for (let k = 0; k < 12; k++) RING.push([Math.cos(k * 0.5236) * 3.7, Math.sin(k * 0.5236) * 3.7]); RING.push([0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]);
  const wide = (x, z) => { for (const [a, b] of RING) if (!K.isWaterTop(x + a, z + b)) return false; return true; };
  function findSea(me) { // 가까운 넓은 물 (너무 코앞은 빼고)
    let b = null, bd = 1e9; const x0 = Math.floor(me.x / 4) * 4, z0 = Math.floor(me.z / 4) * 4;
    for (let x = x0 - 40; x <= x0 + 40; x += 4) for (let z = z0 - 40; z <= z0 + 40; z += 4) { const d = Math.hypot(x - me.x, z - me.z); if (d < 6 || d >= bd) continue; if (wide(x + 0.5, z + 0.5)) { bd = d; b = [x + 0.5, z + 0.5]; } }
    s.on = !!b; if (b) { s.x = b[0]; s.z = b[1]; sea.position.set(s.x, W().SEA + 0.9, s.z); sea.rotation.y = Math.atan2(me.x - s.x, me.z - s.z); }
  }
  U.update = function (dt, o) {
    if (!uni) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; u.on = s.on = false; u.k = 0; u.clk = 2; sk = ''; }
    // 🦄 낮엔 32초 달리고 45초 쉬어요, 밤엔 내내 (비 올 땐 쉼)
    u.clk -= dt; if (u.clk < -32) u.clk = 45;
    const go = walk && !rain && (o.night > 0.45 || u.clk < 0);
    if (go && !u.on) { u.on = true; u.cx = me.x; u.cz = me.z; u.y = Math.max(me.y + 12, 24); const f = (me.yaw || 0) - 0.5; u.a = Math.atan2(-Math.cos(f), -Math.sin(f)); }
    u.k += ((go ? 1 : 0) - u.k) * Math.min(1, dt * 2); if (!go && u.k < 0.03) u.on = false;
    if (u.on) {
      if (Math.hypot(u.cx - me.x, u.cz - me.z) > 60) { u.cx = me.x; u.cz = me.z; }
      u.cx += (me.x - u.cx) * Math.min(1, dt * 0.12); u.cz += (me.z - u.cz) * Math.min(1, dt * 0.12); u.y += (Math.max(me.y + 12, 24) - u.y) * Math.min(1, dt * 0.2); u.a += dt * SP / R;
      uni.position.set(u.cx + Math.cos(u.a) * R, u.y + Math.sin(u.a * 3) * 1.5, u.cz + Math.sin(u.a) * R); uni.rotation.y = Math.atan2(-Math.sin(u.a), Math.cos(u.a)); uni.scale.setScalar(Math.max(0.01, u.k) * SC); uni.material.color.setScalar(Math.max(0.65, lit));
    }
    let see = false; if (u.on && walk) for (let k = 0; k < 4 && !see; k++) { const a = u.a - k * 0.28; see = K.inView(o, u.cx + Math.cos(a) * R, u.y, u.cz + Math.sin(a) * R, 6); } uni.visible = see;

    // 🐙 바다 친구들 (왕국·창조의 넓은 물)
    const on = walk && w.mode !== 'war';
    if (on) { const k = Math.round(me.x / 10) + ',' + Math.round(me.z / 10); sT -= dt; if (sT <= 0) { sT = 2; if (s.on && (Math.hypot(s.x - me.x, s.z - me.z) > 48 || !wide(s.x, s.z))) { s.on = false; sk = ''; } if (!s.on && k !== sk) { sk = k; findSea(me); } } }
    sea.visible = on && s.on && K.inView(o, s.x, w.SEA + 1.5, s.z, 5);
    if (sea.visible) sea.material.color.setScalar(Math.max(0.48, lit));
  };
  U._hideAll = () => { uni.visible = sea.visible = false; };
  U._m = () => ({ uni, sea, u, s });
})(window.G);
