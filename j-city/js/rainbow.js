// J-City — 하늘 높이 거대 무지개 고래 연(꼬리 리본 일곱 색이 물결, 머리 위 물줄기 퐁퐁 — 세 세계 모두)
//          · 구름 사이 무지개 다리 위 꼬마 마차 행진(토끼 둘이 끌고 왕관 고양이 공주가 타요, 북 치는 곰·깃발 판다·풍선 개구리가 졸졸 — 세 세계 모두, 밤엔 무지개가 은은히 빛나요)
//          · 비 오는 날 물웅덩이에서 장화 신고 첨벙 뛰는 오리 엄마와 병아리 셋(비 올 때 + 그친 뒤 30초, 왕국·창조)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 풀밭 장식은 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 고래 연 1 · 무지개 다리 1 · 장화 물웅덩이 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const R = G.Rainbow = {};
  let K, whale, bridge, pud, sPd, key = '';
  const wk = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0 }, rb = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0, r: 0 }, wt = { v: 0 };
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };

  R.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a;
    const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];

    // ---------- 🐋🌈 무지개 고래 연 (몸 가운데 0, 앞(얼굴)은 +x, 나를 보는 쪽 +z) ----------
    const w = [], BL = 0x4aa8ff;
    w.push(sph(3, 0, 0, 0, 1.55, 0.95, 0.42, BL, { aGl: 0.2, aRw: 1 }, 16, 10), sph(2.6, 0.6, -0.75, 0.32, 1.45, 0.6, 0.3, 0xe8f4ff, { aGl: 0.3 }, 14, 8)); // 몸 · 하얀 배
    for (let k = 0; k < 7; k++) w.push(sph(0.42, -1.6 + k * 0.85, -1.2 + Math.abs(k - 3) * 0.12, 1.12, 1.1, 0.55, 0.2, RB[k], { aGl: 0.5 }, 8, 4)); // 배 무지개 무늬
    w.push(sph(0.5, 2.7, 0.75, 1.0, 1, 1.15, 0.35, WH, null, 10, 6), sph(0.3, 2.85, 0.72, 1.12, 1, 1.15, 0.35, BK, null, 8, 6), sph(0.11, 2.95, 0.9, 1.22, 1, 1, 0.4, WH, { aGl: 1 }, 5, 4)); // 눈
    w.push(sph(0.42, 3.15, -0.15, 0.95, 1.2, 0.7, 0.35, 0xff8aa8, { aGl: 0.4 }, 8, 5), { g: new THREE.TorusGeometry(0.55, 0.08, 4, 12, Math.PI), m: mtx(3.7, -0.15, 0.6, 0, 0.9, Math.PI), c: 0x2a3a6a }); // 볼 · 웃는 입
    w.push(tri2([-4.2, 0, 0, -6.2, 1.9, 0, -5.4, 0, 0, -4.2, 0, 0, -5.4, 0, 0, -6.2, -1.9, 0], BL, { aTl: 1, aRw: 1 }), sph(0.55, -4.5, 0, 0, 1.6, 0.6, 0.35, BL, { aTl: 1, aRw: 1 }, 8, 5)); // 꼬리지느러미
    w.push(tri2([0.8, -1.5, 0.6, -0.6, -2.7, 0.9, -0.2, -1.4, 0.7], 0x3a8ae8, { aFp: 1, aRw: 1 })); // 가슴지느러미
    for (let k = 0; k < 6; k++) w.push(sph(0.18 + (k % 2) * 0.06, 0, 0, 0, 1, 1, 1, k % 2 ? 0xc8ecff : WH, { aSp: k + 1, aGl: 0.7 }, 6, 4)); // 물줄기 방울
    for (let k = 0; k < 9; k++) { const a = k * 2.1; w.push(sph(0.12, -2.4 + (k % 5) * 0.9, 1.4 - (k % 3) * 0.3, 0.85 + Math.sin(a) * 0.1, 1, 1, 0.4, [0xffffff, 0xfff07a, 0x9af0ff][k % 3], { aGl: 1.4, aTw: k + 1 }, 5, 3)); } // 반짝 별무늬
    // 꼬리 리본 일곱 색 (꼬리 끝에서 아래 뒤로 물결)
    for (let k = 0; k < 7; k++) { const v = [], N = 14, L = 11, z0 = -0.6 + k * 0.2, y0 = 0.9 - k * 0.3;
      for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, x0 = -6 - u0 * L, x1 = -6 - u1 * L, yy0 = y0 - u0 * 3.5, yy1 = y0 - u1 * 3.5;
        v.push(...quad([x0, yy0 + 0.17, z0], [x0, yy0 - 0.17, z0], [x1, yy1 - 0.17, z0], [x1, yy1 + 0.17, z0])); }
      const parts = tri2(v, RB[k], { aRb: k + 1, aGl: 0.45 }); w.push(parts); }
    w.push(beam([0.2, -1.6, 0.3], [-14, -60, 18], 0.07, 0xf4f4f4)); // 연줄
    const wm = animLambert('whalekite', `attribute float aGl, aTl, aFp, aSp, aTw, aRb, aRw; varying float vGl;`, 'if (aRw > 0.5) { float h = clamp((4.4 - position.x) / 11.0, 0.0, 1.0) * 0.78; vColor.rgb = mix(vColor.rgb, clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0) * 0.7 + 0.3, 0.85); } vGl = aGl + (aTw > 0.5 ? max(0.0, sin(uTime * 3.0 + aTw * 1.7)) * 1.5 : 0.0);', `
        if (aTl > 0.5) { float a = sin(uTime * 2.2) * 0.35, c = cos(a), s = sin(a); vec2 q = transformed.xz - vec2(-4.2, 0.0); transformed.xz = vec2(-4.2, 0.0) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aFp > 0.5) transformed.y += sin(uTime * 2.6) * 0.35 * smoothstep(-1.4, -2.7, transformed.y);
        if (aSp > 0.5) { float t = fract(uTime * 0.55 + aSp / 6.0), k = aSp; transformed *= (0.6 + t * 1.2) * (1.0 - smoothstep(0.7, 1.0, t)); transformed += vec3(1.2 + sin(k * 2.1) * t * 1.2, 2.7 + t * 3.0 - t * t * 1.8, cos(k * 1.3) * t * 0.6); }
        if (aRb > 0.5) { float u = clamp((-6.0 - transformed.x) / 11.0, 0.0, 1.0), ph = uTime * 3.2 - u * 7.0 + aRb * 0.6; transformed.y += sin(ph) * u * 1.3; transformed.z += cos(ph * 0.8) * u * 0.9; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 2.0) * 0.18 + uNight * (0.2 + min(vGl, 2.0) * 0.35));']);
    wm.fog = false; whale = new THREE.Mesh(merge(w, ['aGl', 'aTl', 'aFp', 'aSp', 'aTw', 'aRb', 'aRw']), wm); cull(whale, 1.2); whale.visible = false; scene.add(whale);

    // ---------- 🌈🐰 무지개 다리 + 꼬마 마차 행진 (다리 가운데 발치 0, 반지름 14, 나를 보는 쪽 +z) ----------
    const b = [], RR = 14, NS = 40;
    for (let k = 0; k < 7; k++) { const r1 = RR - k * 0.55, r0 = r1 - 0.55, v = [];
      for (let i = 0; i < NS; i++) { const a0 = i / NS * Math.PI, a1 = (i + 1) / NS * Math.PI, P = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
        for (const z of [0.9, -0.9]) v.push(...(z > 0 ? quad(P(a0, r0, z), P(a1, r0, z), P(a1, r1, z), P(a0, r1, z)) : quad(P(a0, r1, z), P(a1, r1, z), P(a1, r0, z), P(a0, r0, z)))); }
      b.push(K.tris(v, RB[k], { aGl: 0.55, aBand: k + 1 })); }
    b.push({ g: new THREE.CylinderGeometry(RR, RR, 1.8, 48, 1, true, Math.PI / 2, Math.PI), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xff6a6a, a: { aGl: 0.4 } }); // 다리 윗길
    b.push({ g: new THREE.CylinderGeometry(RR - 3.85, RR - 3.85, 1.8, 40, 1, true, -Math.PI / 2, Math.PI), m: mtx(0, 0, 0, -Math.PI / 2, 0, 0), c: 0x9a6aff, a: { aGl: 0.4 } }); // 다리 아랫면
    for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI; for (const z of [0.95, -0.95]) b.push(sph(0.16, Math.cos(a) * (RR + 0.12), Math.sin(a) * (RR + 0.12), z, 1, 1, 1, [0xfff07a, 0xff9ad0, 0x9af0ff][i % 3], { aGl: 1.4, aBl: i }, 5, 4)); } // 난간 꼬마 전구
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = k * 2.4; b.push(sph(1.6 + (k % 3) * 0.5, s * (RR - 2) + Math.sin(a) * 2.6, -0.6 + (k % 2) * 0.7, Math.cos(a) * 1.4, 1, 0.7, 0.85, k % 3 ? WH : 0xf2f6ff, { aGl: 0.6, aCl: k + 1 }, 9, 6)); } // 발치 구름
    // 행렬: +x 앞으로, 길(반지름 RR) 위 바닥 0
    const M = (gap, parts) => parts.map(p => { p.a = Object.assign({}, p.a, { aGp: gap }); return p; });
    for (const s of [-1, 1]) b.push(...M(0.001, place(scaleM(buddy('bunny', { aHp: s > 0 ? 1 : 1.5 }), 0.8), mtx(0, 0, s * 0.4, 0, Math.PI / 2, 0)))); // 마차 끄는 토끼 둘
    { const q = [], A = { aHp: 0 }; // 꼬마 마차 (분홍 호박 마차)
      q.push(beam([0.2, 0.35, -0.4], [-1.2, 0.5, -0.3], 0.05, GD, A), beam([0.2, 0.35, 0.4], [-1.2, 0.5, 0.3], 0.05, GD, A));
      q.push(sph(0.85, -2.1, 1.0, 0, 1.25, 0.85, 1, 0xff8ac0, { aGl: 0.25 }, 12, 8), { g: new THREE.TorusGeometry(0.95, 0.07, 5, 16), m: mtx(-2.1, 1.05, 0, Math.PI / 2, 0, 0), c: GD, a: { aGl: 0.6 } });
      for (const z of [-0.6, 0.6]) q.push(sph(0.28, -2.1, 1.0, z * 1.2, 1, 1, 0.3, 0xbfe8ff, { aWn: 1 }, 8, 5));
      q.push(sph(0.2, -0.95, 1.0, 0, 0.4, 1, 1, 0xff4a8a, { aGl: 0.8 }, 6, 5)); // 앞 하트 장식
      for (const x of [-2.8, -1.4]) for (const z of [-0.75, 0.75]) q.push({ g: new THREE.TorusGeometry(0.32, 0.07, 5, 12), m: mtx(x, 0.34, z), c: GD, a: { aGl: 0.6 } }, beam([x, 0.04, z], [x, 0.64, z], 0.04, GD), beam([x - 0.3, 0.34, z], [x + 0.3, 0.34, z], 0.04, GD));
      q.push(...place(scaleM(buddy('cat', {}), 0.62), mtx(-2.1, 1.5, 0, 0, Math.PI / 2, 0)));
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.2832; q.push({ g: new THREE.CylinderGeometry(0, 0.06, 0.16, 4), m: mtx(-2.1 + Math.sin(a) * 0.16, 2.24, Math.cos(a) * 0.16), c: GD, a: { aGl: 1 } }); }
      q.push(cyl(0.18, 0.18, 0.08, -2.1, 2.14, 0, GD, { aGl: 1 }, 10));
      b.push(...M(0.001, q)); }
    [['bear', 3.4], ['panda', 4.7], ['frog', 6.0]].forEach(([n, g], i) => { const q = place(scaleM(buddy(n, { aHp: 2 + i }), 0.66), mtx(0, 0, 0, 0, Math.PI / 2, 0));
      if (n === 'bear') q.push({ g: new THREE.CylinderGeometry(0.22, 0.22, 0.24, 10), m: mtx(0.3, 0.42, 0, 0, 0, Math.PI / 2), c: 0xff4a4a, a: { aHp: 2 } }, cyl(0.23, 0.23, 0.04, 0.3, 0.42, 0, WH, { aHp: 2 }, 10));
      if (n === 'panda') q.push(beam([0.1, 0.4, 0.25], [0.1, 1.5, 0.25], 0.04, 0x8a5a2a, { aHp: 3 }), tri2([0.12, 1.5, 0.25, 0.12, 1.15, 0.25, 0.75, 1.32, 0.25], 0xffd23a, { aHp: 3, aFl: 1 }));
      if (n === 'frog') q.push(beam([0.1, 0.6, -0.2], [0.1, 1.9, -0.2], 0.02, WH, { aHp: 4 }), sph(0.3, 0.1, 2.15, -0.2, 1, 1.15, 1, 0xff6ab8, { aHp: 4, aGl: 0.5 }, 8, 6));
      b.push(...M(-g / RR, q)); });
    const bm = animLambert('rbbridge', `attribute float aGl, aBand, aBl, aCl, aGp, aHp, aWn, aFl; varying float vGl, vWn;`, 'vGl = aGl + (aBl > 0.5 ? max(0.0, sin(uTime * 4.0 - aBl * 0.8)) * 1.6 : 0.0) + (aBand > 0.5 ? max(0.0, sin(uTime * 1.5 - aBand * 0.7)) * 0.5 : 0.0); vWn = aWn;', `
        if (aCl > 0.5) transformed *= 1.0 + sin(uTime * 0.7 + aCl) * 0.05;
        if (aGp != 0.0) {
          float a = 3.3 - fract(uTime / 34.0) * 3.6 - aGp, vis = smoothstep(0.02, 0.2, a) * smoothstep(3.12, 2.94, a);
          if (aHp > 0.5) transformed.y += abs(sin(uTime * 6.0 + aHp * 1.3)) * 0.28;
          if (aFl > 0.5) transformed.z += sin(uTime * 7.0) * (transformed.x - 0.12) * 0.25;
          transformed *= max(0.001, vis);
          float th = clamp(a - 1.5708, -0.55, 0.55), c = cos(th), s = sin(th); transformed.xy = vec2(transformed.x * c - transformed.y * s, transformed.x * s + transformed.y * c);
          transformed += vec3(cos(a) * ${RR.toFixed(1)}, sin(a) * ${RR.toFixed(1)}, 0.0); }`,
      ['varying float vGl, vWn;', 'totalEmissiveRadiance += vColor * (0.15 + min(vGl, 2.0) * 0.2 + uNight * (0.3 + min(vGl, 2.0) * 0.45 + vWn)) ;'], THREE.DoubleSide);
    bm.fog = false; bridge = new THREE.Mesh(merge(b, ['aGl', 'aBand', 'aBl', 'aCl', 'aGp', 'aHp', 'aWn', 'aFl']), bm); cull(bridge, 1.15); bridge.visible = false; scene.add(bridge);

    // ---------- 🦆👢 장화 신고 첨벙! 물웅덩이 (웅덩이 가운데 바닥 0) ----------
    const p = [], PR = 1.35;
    p.push(cyl(PR, PR, 0.04, 0, 0.03, 0, 0x5aa8e8, { aGl: 0.35 }, 20), cyl(PR + 0.18, PR + 0.22, 0.03, 0, 0.02, 0, 0x6a5a3a, null, 20));
    for (let k = 0; k < 3; k++) { const v = [], n = 20; for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, Q = (a, r) => [Math.sin(a) * r, 0.065, Math.cos(a) * r]; v.push(...Q(a0, 0.9), ...Q(a0, 1), ...Q(a1, 0.9), ...Q(a1, 0.9), ...Q(a0, 1), ...Q(a1, 1)); } p.push(K.tris(v, 0xe8f6ff, { aRp: k + 1, aGl: 0.6 })); } // 물결 고리
    const duck = (kid, boot, k) => { const A = { aDk: k }, s = kid ? 0.55 : 1, q = [];
      const body = kid ? 0xffe04a : WH;
      q.push(sph(0.32, 0, 0.5, 0, 1, 0.85, 1.25, body, A, 10, 7), sph(0.2, 0, 0.9, 0.24, 1, 1, 1, body, A, 9, 7), bx(0.16, 0.06, 0.16, 0, 0.86, 0.46, 0xffa02a, A));
      for (const x of [-1, 1]) q.push(sph(0.04, x * 0.09, 0.96, 0.4, 1, 1.2, 0.6, BK, A, 5, 4), sph(0.17, x * 0.3, 0.52, -0.02, 0.4, 0.7, 1.1, kid ? 0xffd02a : 0xf0f0f0, A, 6, 5), cyl(0.085, 0.1, 0.26, x * 0.13, 0.13, 0.02, boot, A, 8), bx(0.2, 0.08, 0.28, x * 0.13, 0.04, 0.07, boot, A)); // 눈·날개·장화
      if (!kid) q.push(cyl(0.38, 0.38, 0.04, 0, 1.06, 0.18, 0xffd23a, A, 14), sph(0.2, 0, 1.08, 0.2, 1, 0.75, 1, 0xffd23a, A, 9, 5)); // 노란 비옷 모자
      else q.push(sph(0.05, 0, 1.1, 0.2, 1, 1.4, 1, 0xffb02a, A, 4, 3));
      return scaleM(q, s); };
    p.push(...duck(false, 0xe83a3a, 1)); [0x3a8aff, 0x4ad04a, 0xff6ab8].forEach((c, i) => p.push(...duck(true, c, i + 2)));
    for (let k = 1; k <= 4; k++) for (let j = 0; j < 6; j++) p.push(sph(0.06, 0, 0, 0, 1, 1.3, 1, j % 2 ? 0xbfe8ff : WH, { aSd: k + j / 6, aGl: 0.8 }, 5, 3)); // 첨벙 물방울
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; p.push(sph(0.12, Math.sin(a) * 2.0, 0.08, Math.cos(a) * 2.0, 1, 0.7, 1, 0x9a9a8a, null, 5, 3)); } // 둘레 조약돌
    const pm = animLambert('bootpud', `attribute float aGl, aRp, aDk, aSd; varying float vGl;
      vec3 dp(float k, float t){ float a = t * 0.36 + k * 1.5708, r = k < 1.5 ? 1.05 : 0.95; return vec3(sin(a) * r, 0.0, cos(a) * r); }
      float hp(float k, float t){ return fract(t * (k < 1.5 ? 1.6 : 2.2) + k * 0.37); }`, 'vGl = aGl;', `
        if (aRp > 0.5) { float t = fract(uTime * 0.6 + aRp / 3.0); transformed.xz *= 0.2 + t * 1.25; transformed.y *= 1.0 - t; transformed *= step(t, 0.98); }
        if (aDk > 0.5) { float k = aDk, a = uTime * 0.36 + k * 1.5708 + 1.5708, c = cos(a), s = sin(a), h = hp(k, uTime);
          transformed.y *= 1.0 - (1.0 - smoothstep(0.0, 0.12, h)) * 0.2; transformed.y += sin(h * 3.1416) * (k < 1.5 ? 0.35 : 0.5);
          transformed.xz = vec2(transformed.x * c + transformed.z * s, -transformed.x * s + transformed.z * c); transformed += dp(k, uTime); }
        if (aSd > 0.5) { float k = floor(aSd), j = fract(aSd) * 6.0, h = hp(k, uTime), u = h / 0.45, an = j * 1.047 + k; vec3 o = dp(k, uTime - h / (k < 1.5 ? 1.6 : 2.2));
          transformed *= step(u, 1.0) * (1.0 - u * 0.6); transformed += o + vec3(sin(an) * u * 0.55, 0.05 + 4.0 * u * (1.0 - u) * 0.45, cos(an) * u * 0.55); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 1.6) * 0.15 + uNight * (0.14 + min(vGl, 1.6) * 0.3));']);
    pud = new THREE.Mesh(merge(p, ['aGl', 'aRp', 'aDk', 'aSd']), pm); cull(pud, 1.6); pud.visible = false; scene.add(pud);
    sPd = G.Treetop.add(36, 487, 2, 3, 8, pud); sPd.away = 5;
  };

  R.update = function (dt, o) {
    if (!whale) return;
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; wk.on = rb.on = false; }
    // 🐋 무지개 고래 연 (세 세계 모두, 비 올 땐 쉬어요)
    const place = (s, off, R0, h, k) => { if (s.on && Math.hypot(s.x - me.x, s.z - me.z) > 150) s.far += dt * 2;
      if (!s.on || s.far >= 1) { const a = (me.yaw || 0) + off; s.x = me.x - Math.sin(a) * R0; s.z = me.z - Math.cos(a) * R0; s.y = Math.max(h, me.y + h - 14); s.r = Math.atan2(me.x - s.x, me.z - s.z); s.s = s.on ? 0.01 : 1; s.on = true; s.far = 0; }
      s.s = s.far ? Math.max(0.01, 1 - s.far) : Math.min(1, s.s + dt * 0.8); };
    const wOn = walk && !rain;
    if (wOn) { place(wk, w.mode === 'war' ? 0.35 : -0.42, 92, 46); wk.x += Math.sin(o.time * 0.05) * dt * 0.6; }
    whale.visible = wOn && K.inView(o, wk.x, wk.y, wk.z, 40);
    if (whale.visible) { whale.position.set(wk.x, wk.y + Math.sin(o.time * 0.6) * 1.6, wk.z); whale.rotation.set(Math.sin(o.time * 0.45) * 0.08, Math.atan2(me.x - wk.x, me.z - wk.z), Math.sin(o.time * 0.8) * 0.1, 'YXZ'); whale.scale.setScalar(wk.s * 3.6); whale.material.color.setScalar(Math.max(0.6, lit)); }
    // 🌈 무지개 다리 꼬마 마차 행진 (세 세계 모두)
    if (walk) place(rb, w.mode === 'war' ? -2.6 : 2.5, 120, 34);
    bridge.visible = walk && K.inView(o, rb.x, rb.y + 30, rb.z, 50);
    if (bridge.visible) { bridge.position.set(rb.x, rb.y + Math.sin(o.time * 0.3) * 0.6, rb.z); bridge.rotation.y = rb.r; bridge.scale.setScalar(rb.s * 2.8); bridge.material.color.setScalar(Math.max(0.6, lit)); }
    // 👢 장화 물웅덩이 (왕국·창조, 비 올 때 + 그친 뒤 30초)
    if (rain) wt.v = 30; else wt.v -= dt;
    const sp = sPd.spot; pud.visible = walk && w.mode !== 'war' && wt.v > 0 && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 45 && K.inView(o, sp.x, sp.y + 0.5, sp.z, 3);
    if (pud.visible) pud.material.color.setScalar(Math.max(0.5, lit));
  };
  R._wet = v => { wt.v = v; };
  R._hideAll = () => { whale.visible = bridge.visible = pud.visible = false; };
  R._m = () => ({ whale, bridge, pud, sPd, wk, rb });
})(window.G);
