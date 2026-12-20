// J-City — 풀밭 무지개 화산 온천(분화구에서 무지개 거품이 퐁퐁 솟고, 수건 쓴 원숭이 가족이 따끈따끈 목욕, 밤엔 물과 용암이 반짝)
//          · 퐁퐁 트램펄린(동물 친구 셋이 공중제비를 돌며 통통, 판다가 만세)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 온천 1 · 트램펄린 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const H = G.Hotspring = {}, fwd = new THREE.Vector3();
  let K, spa, tramp, sA, sB;

  H.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    // ---------- 🌋 무지개 화산 온천 (바닥 0, 앞은 +z) ----------
    const p = [], VZ = -1.5, ROCK = [0x8a6a8e, 0x9a7a9c, 0x7a5c80], WH = 0xffffff, BK = 0x2a1c1c;
    const PR = [[2.35, 0], [2.0, 1.1], [1.5, 2.4], [1.02, 3.7], [0.82, 4.3]]; // 산 옆모습
    for (let i = 0; i < 4; i++) { const [r0, y0] = PR[i], [r1, y1] = PR[i + 1]; p.push(cyl(r1, r0, y1 - y0 + 0.02, 0, (y0 + y1) / 2, VZ, ROCK[i % 3], null, 11)); }
    p.push({ g: new THREE.TorusGeometry(0.84, 0.17, 6, 14), m: mtx(0, 4.32, VZ, Math.PI / 2, 0, 0), c: 0xffb0d8, a: { aGl: 1 } }, cyl(0.76, 0.76, 0.1, 0, 4.28, VZ, 0xff7ac0, { aGl: 1.6 }, 12)); // 분화구
    for (let k = 0; k < 7; k++) { // 흘러내리는 무지개 용암
      const a = (k - 3) * 0.42, w = 0.17, L = 2 + (k * 5 % 3), v = [], q = (i, e) => { const [r, y] = PR[4 - i], aa = a + e * w / Math.max(0.8, r) * (1 + i * 0.1), rr = r + 0.07; return [Math.sin(aa) * rr, y + 0.02, VZ + Math.cos(aa) * rr]; };
      const n = Math.min(4, L); for (let i = 0; i < n; i++) v.push(...q(i, -1), ...q(i + 1, -1), ...q(i, 1), ...q(i, 1), ...q(i + 1, -1), ...q(i + 1, 1));
      p.push(K.tris(v, RB[k], { aGl: 1.3, aLv: 1 + k })); const e = q(n, 0); p.push(sph(0.24, e[0], e[1] + 0.04, e[2], 1, 0.9, 0.7, RB[k], { aGl: 1.3 }, 7, 5));
    }
    for (const s of [-1, 1]) p.push(sph(0.2, s * 0.5, 2.6, VZ + 1.42, 1, 1.25, 0.5, WH, null, 8, 6), sph(0.11, s * 0.48, 2.6, VZ + 1.52, 1, 1.3, 0.5, BK, null, 7, 5), sph(0.04, s * 0.45, 2.68, VZ + 1.58, 1, 1, 1, WH, { aGl: 1 }, 4, 3), sph(0.14, s * 0.82, 2.22, VZ + 1.35, 1, 0.6, 0.5, 0xff9ac0, { aGl: 0.5 }, 6, 4)); // 산 얼굴
    p.push(sph(0.2, 0, 2.2, VZ + 1.62, 1.2, 0.8, 0.4, 0xff5a7a, null, 8, 5));
    // 온천 물 (앞쪽 둥근 못) + 돌 둘레
    const CZ = 1.15, WR = 1.95;
    p.push(cyl(WR, WR, 0.3, 0, 0.16, CZ, 0x3ad8d0, { aWt: 1, aGl: 0.7 }, 26));
    for (let k = 0; k < 15; k++) { const a = k * 0.41888; if (Math.cos(a) < -0.75) continue; p.push(sph(0.36 + (k % 3) * 0.06, Math.sin(a) * (WR + 0.12), 0.18, CZ + Math.cos(a) * (WR + 0.12), 1.1, 0.8, 1, [0xb8b4c4, 0xa4a0b4, 0xccc8d4][k % 3], null, 7, 5)); if (k % 4 === 1) p.push(sph(0.1, Math.sin(a) * (WR + 0.1), 0.52, CZ + Math.cos(a) * (WR + 0.1), 1, 1, 1, [0xffe04a, 0xff8ac0, 0x8af0ff][k % 3], { aGl: 1.5 }, 6, 4)); }
    // 원숭이 (가슴까지 물속, 머리엔 수건)
    const monkey = (cc, tw, ph, wave) => { const A = { aMk: ph }, F = 0xffdcb4, q = [sph(0.36, 0, 0.18, 0, 1, 1, 0.8, cc, A, 9, 6), sph(0.24, 0, 0.2, 0.16, 1, 0.9, 0.7, F, A, 8, 5), sph(0.4, 0, 0.78, 0, 1.05, 0.95, 0.92, cc, A, 11, 8), sph(0.27, 0, 0.68, 0.2, 1.15, 0.8, 0.75, F, A, 9, 6), bx(0.5, 0.13, 0.42, 0, 1.17, 0, tw, A, 0, 0, 0.05), bx(0.5, 0.05, 0.1, 0, 1.24, 0.08, WH, A)];
      for (const s of [-1, 1]) { q.push(sph(0.17, s * 0.43, 0.8, 0, 0.6, 1, 1, cc, A, 7, 5), sph(0.11, s * 0.47, 0.8, 0.05, 0.5, 1, 1, F, A, 6, 4), sph(0.17, s * 0.14, 0.86, 0.24, 0.9, 0.9, 0.6, F, A, 7, 5), sph(0.07, s * 0.25, 0.66, 0.36, 1, 0.6, 0.5, 0xff8a9a, A, 5, 3));
        q.push(bx(0.1, 0.035, 0.03, s * 0.14 - 0.035, 0.87, 0.35, BK, A, 0, 0, 0.6), bx(0.1, 0.035, 0.03, s * 0.14 + 0.035, 0.87, 0.35, BK, A, 0, 0, -0.6)); } // ^^ 눈
      q.push(bx(0.14, 0.035, 0.03, 0, 0.6, 0.42, 0xb04a4a, A), sph(0.035, 0, 0.73, 0.42, 1.4, 1, 1, BK, A, 4, 3));
      q.push(beam([0.28, 0.35, 0.05], wave ? [0.62, 0.85, 0.12] : [0.42, 0.1, 0.35], 0.13, cc, { aMk: ph, aWv: wave ? 1 : 0 }), beam([-0.28, 0.35, 0.05], [-0.42, 0.1, 0.35], 0.13, cc, A)); if (wave) q.push(sph(0.1, 0.65, 0.92, 0.13, 1, 1, 1, F, { aMk: ph, aWv: 1 }, 6, 4)); return q; };
    p.push(...place(monkey(0x9a6238, 0xff6a8a, 1, true), mtx(0.05, 0.22, CZ - 0.45)), ...place(monkey(0xb07848, 0x5ab8ff, 2), mtx(-1.05, 0.2, CZ + 0.2, 0, 0.5, 0)), ...place(scaleM(monkey(0xc89058, 0xffd83a, 3), 0.72), mtx(1.0, 0.2, CZ + 0.35, 0, -0.45, 0)));
    { const D = { aDk: 1 }, q = [sph(0.2, 0, 0.1, 0, 1, 0.75, 1.25, 0xffe03a, D, 8, 6), sph(0.14, 0, 0.32, 0.14, 1, 1, 1, 0xffe03a, D, 7, 5), bx(0.1, 0.04, 0.1, 0, 0.3, 0.3, 0xff8a2a, D), sph(0.025, 0.07, 0.36, 0.25, 1, 1, 1, BK, D, 4, 3), sph(0.025, -0.07, 0.36, 0.25, 1, 1, 1, BK, D, 4, 3)]; p.push(...place(q, mtx(0.1, 0.3, CZ + 1.1))); } // 노란 오리
    p.push(beam([2.35, 0, 2.1], [2.35, 1.5, 2.1], 0.14, 0x8a5a34), bx(1.1, 0.62, 0.1, 2.35, 1.45, 2.16, 0xffe2b0)); // 온천 표지판 ♨
    for (let k = -1; k <= 1; k++) p.push(beam([2.35 + k * 0.2, 1.4, 2.23], [2.4 + k * 0.2, 1.56, 2.23], 0.05, 0xff5a6a), beam([2.4 + k * 0.2, 1.56, 2.23], [2.35 + k * 0.2, 1.7, 2.23], 0.05, 0xff5a6a)); p.push(bx(0.62, 0.06, 0.04, 2.35, 1.28, 2.23, 0xff5a6a));
    for (let k = 0; k < 22; k++) p.push(sph(0.2 + (k % 4) * 0.07, 0, 0, 0, 1, 1, 1, RB[k % 7], { aBb: 1 + k / 22, aGl: 1.2 }, 7, 5)); // 무지개 거품
    for (let k = 0; k < 8; k++) p.push(sph(0.3, 0, 0, 0, 1, 0.8, 1, 0xf4fbff, { aSt: 1 + k / 8, aGl: 1 }, 7, 5)); // 김 모락모락
    const sm = animLambert('hotspring', 'attribute float aGl, aLv, aWt, aMk, aWv, aDk, aBb, aSt; varying float vGl, vLv, vWt; varying vec3 vQ;\n// 눈앞을 가리지 않게: 카메라에 가까운 거품·김은 작아져요\nfloat seen(vec3 c){ return smoothstep(1.3, 3.8, distance(cameraPosition, (modelMatrix * vec4(c, 1.0)).xyz)); }', 'vGl = aGl; vLv = aLv; vWt = aWt * step(0.5, normal.y); vQ = position;', `
        if (aMk > 0.5) { float bb = sin(uTime * 1.5 + aMk * 2.1); if (aWv > 0.5) { float a = sin(uTime * 5.0) * 0.4, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x - 0.33, transformed.y - 0.57); transformed.x = 0.33 + q.x * c - q.y * s; transformed.y = 0.57 + q.x * s + q.y * c; } transformed.x += sin(uTime * 1.1 + aMk * 2.0) * 0.06 * transformed.y; transformed.y += bb * 0.05; }
        if (aDk > 0.5) { float a = uTime * 0.35; transformed.y += sin(uTime * 2.3) * 0.035; transformed.x += sin(a) * 0.55; transformed.z += cos(a * 1.7) * 0.2; }
        if (aBb > 0.5) { float sd = fract(aBb * 17.3), t = fract(uTime * 0.16 + aBb), a = sd * 6.283 + aBb * 30.0, pu = 1.0 - exp(-t * 5.0);
          transformed *= smoothstep(0.0, 0.1, t) * (1.0 + 0.1 * sin(uTime * 5.0 + sd * 30.0)) * (0.7 + t * 1.1) * (1.0 - step(0.965, t)); vec3 ce = vec3(cos(a) * (0.35 + pu * (1.0 + sd * 1.7)) + sin(t * 12.0 + sd * 9.0) * 0.25, 4.2 + pu * 2.2 + t * (4.0 + sd * 3.5), ${VZ.toFixed(2)} + sin(a) * (0.35 + pu * (1.0 + sd * 1.7))); transformed = transformed * seen(ce) + ce; }
        if (aSt > 0.5) { float sd = fract(aSt * 5.7), t = fract(uTime * 0.2 + aSt); transformed *= sin(t * 3.1416) * (0.5 + t * 0.7); vec3 ce = vec3((sd - 0.5) * 3.2 + sin(uTime + sd * 9.0) * 0.15, 0.45 + t * 1.9, ${CZ.toFixed(2)} + (fract(aSt * 11.0) - 0.5) * 2.2); transformed = transformed * seen(ce) + ce; }`,
      ['varying float vGl, vLv, vWt; varying vec3 vQ;', `if (vWt > 0.5) { vec2 q = vQ.xz - vec2(0.0, ${CZ.toFixed(2)}); float d = length(q), r = sin(d * 11.0 - uTime * 3.0) * 0.5 + 0.5, s = sin(q.x * 5.0 + uTime * 1.3) * sin(q.y * 6.0 - uTime * 1.1); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 1.0, 0.95), smoothstep(0.75, 1.0, r) * 0.45 + smoothstep(0.55, 0.9, s) * 0.5); }
        if (vLv > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 1.0, 0.9), 0.5 * smoothstep(0.6, 1.0, sin(vQ.y * 5.0 + uTime * 3.5 + vLv)));
        totalEmissiveRadiance += diffuseColor.rgb * (0.04 + min(vGl, 1.6) * 0.14 + uNight * (0.16 + min(vGl, 1.6) * 0.5));`]);
    spa = new THREE.Mesh(merge(p, ['aGl', 'aLv', 'aWt', 'aMk', 'aWv', 'aDk', 'aBb', 'aSt']), sm); spa.frustumCulled = false; spa.visible = false; scene.add(spa);

    // ---------- 🤸 퐁퐁 트램펄린 (반지름 2.1, 매트 높이 0.95) ----------
    const t = [], MY = 0.95, MR = 1.65, SV = 0xc8d4e4;
    for (let k = 0; k < 8; k++) { const a = k * 0.7854 + 0.39, x = Math.sin(a) * 1.95, z = Math.cos(a) * 1.95; t.push(beam([x, 0, z], [x, MY, z], 0.13, SV), sph(0.1, x, 0.06, z, 1.2, 0.7, 1.2, 0xff8a3a, null, 5, 4)); }
    for (let i = 0; i < 4; i++) { const r0 = MR * i / 4, r1 = MR * (i + 1) / 4, v = []; for (let k = 0; k < 20; k++) { const a0 = k * 0.31416, a1 = a0 + 0.31416, P = (a, r) => [Math.sin(a) * r, MY, Math.cos(a) * r]; if (i) v.push(...P(a0, r0), ...P(a0, r1), ...P(a1, r0)); v.push(...P(a1, r0), ...P(a0, r1), ...P(a1, r1)); } t.push(K.tris(v, [0x2a5ac8, 0x3a78e8, 0x2a5ac8, 0x3a78e8][i], { aMt: 1 })); }
    { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.62832, a1 = a0 + 0.62832, r0 = k % 2 ? 0.42 : 0.95, r1 = k % 2 ? 0.95 : 0.42; v.push(0, MY + 0.03, 0, Math.sin(a0) * r0, MY + 0.03, Math.cos(a0) * r0, Math.sin(a1) * r1, MY + 0.03, Math.cos(a1) * r1); } t.push(K.tris(v, 0xffd83a, { aMt: 1, aGl: 1 })); }
    for (let k = 0; k < 14; k++) { const a = k * 0.4488; t.push({ g: new THREE.CylinderGeometry(0.2, 0.2, 0.84, 7, 1), m: new THREE.Matrix4().makeRotationY(a).multiply(mtx(0, MY + 0.02, 1.9, 0, 0, Math.PI / 2)), c: RB[k % 7], a: { aGl: 0.5 } }); } // 무지개 둘레
    for (let k = 0; k < 3; k++) t.push(bx(0.7, 0.08, 0.2, 0, 0.25 + k * 0.27, 2.6 - k * 0.2, [0xff6a8a, 0xffd83a, 0x5ac8ff][k])); for (const s of [-1, 1]) t.push(beam([s * 0.38, 0, 2.75], [s * 0.38, 0.98, 2.05], 0.08, WH)); // 사다리
    // 별 고리 문: 친구들이 뛰어서 별을 톡
    for (const s of [-1, 1]) t.push(beam([s * 2.25, 0, 0], [s * 2.25, 4.6, 0], 0.15, s > 0 ? 0xff8ac0 : 0x7ac8ff), sph(0.2, s * 2.25, 4.7, 0, 1, 1, 1, 0xffe04a, { aGl: 1.4 }, 8, 6));
    for (let k = 0; k < 8; k++) { const f = (u) => [-2.25 + 4.5 * u, 4.6 + Math.sin(u * 3.1416) * 1.0, 0], A = f(k / 8), B = f((k + 1) / 8), m = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2; t.push(beam(A, B, 0.08, WH), tri2([m - 0.2, y, 0, m + 0.2, y, 0, m, y - 0.5, 0], RB[k % 7], { aFg: 1 + k, aGl: 0.5 })); }
    const jump = (kind, k, s) => place(scaleM(K.buddy(kind, { aJp: k }), s), mtx(0, 0, 0)); // 뛰기는 셰이더가
    t.push(...jump('bunny', 1, 1.0), ...jump('frog', 2, 0.95), ...jump('cat', 3, 1.0), ...place(scaleM(K.buddy('panda', { aPd: 1 }), 1.15), mtx(2.9, 0, 1.6, 0, 0.35, 0)));
    const tm = animLambert('trampoline', 'attribute float aGl, aMt, aJp, aPd, aFg; varying float vGl;\nfloat hop(float k){ return fract(uTime * (0.5 + k * 0.035) + k * 0.37); }', 'vGl = aGl;', `
        if (aMt > 0.5) { float s = 0.0; for (int i = 1; i < 4; i++) { float k = float(i), t = hop(k), q = max(0.0, 1.0 - min(t, 1.0 - t) * 11.0); vec2 c = vec2(sin(k * 2.094), cos(k * 2.094)) * 0.72; s += q * 0.42 * max(0.0, 1.0 - length(transformed.xz - c) / 1.3); } transformed.y -= s * smoothstep(${MR.toFixed(2)}, 1.0, length(transformed.xz)); }
        if (aJp > 0.5) { float t = hop(aJp), n = floor(uTime * (0.5 + aJp * 0.035) + aJp * 0.37), h = 4.0 * t * (1.0 - t), q = max(0.0, 1.0 - min(t, 1.0 - t) * 11.0);
          transformed.y *= 1.0 - q * 0.28; transformed.xz *= 1.0 + q * 0.16; float fl = step(0.5, fract(n * 0.5 + aJp * 0.25)) * 6.2832 * smoothstep(0.12, 0.88, t), sg = aJp > 2.5 ? -1.0 : 1.0, c = cos(fl), s = sin(fl) * sg;
          vec2 v = vec2(transformed.y - 0.55, transformed.z); transformed.y = 0.55 + v.x * c - v.y * s; transformed.z = v.x * s + v.y * c;
          transformed += vec3(sin(aJp * 2.094) * 0.72, ${MY.toFixed(2)} - q * 0.34 + h * (2.0 + aJp * 0.35), cos(aJp * 2.094) * 0.72); }
        if (aPd > 0.5) transformed.y += abs(sin(uTime * 4.2)) * 0.22;
        if (aFg > 0.5) transformed.z += sin(uTime * 4.0 + aFg) * 0.35 * max(0.0, 4.6 + 1.0 - transformed.y) * 0.5;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 1.4) * 0.12 + uNight * (0.2 + min(vGl, 1.4) * 0.4));']);
    tramp = new THREE.Mesh(merge(t, ['aGl', 'aMt', 'aJp', 'aPd', 'aFg']), tm); tramp.frustumCulled = false; tramp.visible = false; scene.add(tramp);
    sA = G.Treetop.add(44, 347, 3, 3, 9, spa); sA.away = 13; sB = G.Treetop.add(40, 359, 2, 3, 8, tramp); sB.away = 10;
  };

  H.update = function (dt, o) {
    if (!spa) return;
    o.cam.getWorldDirection(fwd);
    const me = o.me, on = G.W.mode !== 'war' && !o.cityView, lit = Math.min(1, o.L + 0.2);
    for (const [m, s, y, r, far] of [[spa, sA, 5, 6, 58], [tramp, sB, 2.5, 4, 50]]) { const p = on && s.spot; m.visible = !!p && Math.hypot(p.x - me.x, p.z - me.z) < far && K.inView(o, p.x, p.y + y, p.z, r); if (m.visible) m.material.color.setScalar(Math.max(0.45, lit)); }
  };
  H._hideAll = () => { spa.visible = tramp.visible = false; };
  H._m = () => ({ spa, tramp, sA, sB });
})(window.G);
