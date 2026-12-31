// J-City — 12/31 장식 네 가지 (모두 창조 세상)
//   · 🐻 바위산 동굴 앞 곰 가족 낮잠: 아빠·엄마 곰은 꾸벅꾸벅(배가 오르락내리락, 아빠 코에 콧방울이 볼록볼록, Zzz), 아기 곰은 꿀단지를 안고 흔들흔들 + 꿀벌 셋이 8자로 붕붕
//   · 🌈 맨 끝 바다 무지개 등대 섬: 일곱 색 줄무늬 등대, 꼭대기에서 무지개 빛줄기가 빙글빙글(밤엔 더 환하게), 갈매기 셋이 빙빙, 야자나무·파도 고리
//   · 🦎 사막 모래 언덕 모래썰매 도마뱀 형제: 썰매를 머리에 이고 언덕을 올라가 만세 → 썰매 타고 쭉 미끄러져 모래가 팍팍 → 빙 돌아 다시 올라가기
//   · 🦥 큰 나무 숲 나무늘보 가족: 두 나무 사이 가지에 아빠는 두 팔로 대롱대롱 낮잠(Zzz), 엄마는 느릿느릿 가지를 따라 기어가고 아기는 엄마 등에 매달려 쿨쿨
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 (등대 빛줄기 +1) — 가까울 때·화면 안일 때만 · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const S = G.Snooze = {};
  let K, bea, lig, lbm, liz, slo, key = '', bT = 0, lT = 0, zT = 0, sT = 0;
  const be = { on: false, x: 0, y: 0, z: 0 }, li = { on: false, x: 0, z: 0 }, lz = { on: false, x: 0, y: 0, z: 0 }, sl = { on: false, x: 0, y: 0, z: 0 };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  // Z 글자가 머리 위로 둥실 (j = 1..3, H = 머리 위 자리)
  const ZZ = `vec3 zz(vec3 q, float j, vec3 H){ float f = fract(uTime * 0.3 + j / 3.0); q *= sin(f * 3.1416) * (0.55 + 0.6 * f); return q + H + vec3(0.18 * f + 0.07 * sin(f * 7.0 + j), 0.15 + f * 1.25, 0.05 * f); }`;
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };
  const LH = 4.6; // 나무늘보 가지 높이

  S.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB } = K;
    const WH = 0xffffff, BK = 0x221a1a, PK = 0xff9ab0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 5, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const rod = (a, b, r, c, A, n) => { const P = new THREE.Vector3(...a), Q = new THREE.Vector3(...b), d = Q.clone().sub(P), L = d.length();
      return { g: new THREE.CylinderGeometry(r, r, L, n || 6), m: new THREE.Matrix4().compose(P.add(Q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, a: A }; };
    const A_ = (A, o) => Object.assign({}, A, o);
    const zed = (A, c) => [bx(0.3, 0.06, 0.04, 0, 0.15, 0, c, A), bx(0.3, 0.06, 0.04, 0, -0.15, 0, c, A), bx(0.42, 0.06, 0.04, 0, 0, 0, c, A, 0, 0, 0.785)];
    const sleepEye = (x, y, z, A, ry) => torus(0.05, 0.016, x, y, z, BK, A, 0, ry || 0, Math.PI, Math.PI, 6);

    // ---------- 🐻 곰 가족 낮잠 (동굴은 -z, 곰들은 +z 를 봐요, 땅이 0) ----------
    const b = [], BR = [0x9a6438, 0xb07a4a, 0xc08a58], TN = 0xf0d0a8, ROCK = 0x8c8a94;
    b.push(sph(2.4, 0, 0.3, -1.9, 1.35, 1.05, 0.75, ROCK, null, 14, 9), sph(1.3, -1.9, 0.1, -1.2, 1, 0.8, 0.9, 0x9a98a2, null, 9, 6), sph(1.1, 2.0, 0.05, -1.3, 1, 0.75, 0.9, 0x82808a, null, 9, 6));
    b.push(sph(1.0, 0, 0.35, -0.2, 1.15, 1.2, 0.3, 0x2e2630, null, 12, 8)); // 동굴 입구
    for (let j = 0; j < 5; j++) b.push(sph(0.45, -1.6 + j * 0.8, 2.55 - Math.abs(j - 2) * 0.35, -1.6, 1.2, 0.35, 1, [0x5aa84a, 0x6ab84a, 0x4a9a44][j % 3], null, 7, 4)); // 이끼
    for (let j = 0; j < 5; j++) { const x = -1.1 + j * 0.55; b.push(cone(0.08, 0.3, x, 1.45 + Math.sin(j) * 0.1, 0.05, 0xd8d0c0, null, Math.PI, 0, 0, 5)); } // 고드름 바위 (입구 위 뾰족)
    // 체크무늬 돗자리
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.push(bx(0.6, 0.04, 0.6, -1.5 + i * 0.6, 0.02, 0.3 + j * 0.6, (i + j) % 2 ? 0xff5a5a : 0xfff4f0));
    // 꽃
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + 0.3, x = Math.cos(a) * 2.9, z = 1.1 + Math.sin(a) * 1.9; b.push(cyl(0.02, 0.02, 0.3, x, 0.15, z, 0x4a9a3a, null, 4), sph(0.09, x, 0.32, z, 1, 0.6, 1, RB[j % 7], null, 6, 4)); }
    const bear = (k, awake) => { const A = { bK: k }, c = BR[k - 1], q = [];
      q.push(sph(0.5, 0, 0.5, 0, 1, 1.1, 0.95, c, A, 12, 8));
      q.push(sph(0.34, 0, 0.48, 0.22, 1, 1.15, 0.65, TN, A_(A, { bB: 1 }), 10, 7)); // 배 (숨쉬기)
      for (const s of [-1, 1]) { q.push(sph(0.18, s * 0.26, 0.15, 0.38, 1, 0.8, 1.5, c, A, 8, 5), sph(0.11, s * 0.26, 0.17, 0.64, 1, 1, 0.4, TN, A, 6, 4)); // 다리 · 발바닥
        q.push(sph(0.14, s * 0.4, 0.48, 0.24, 1, 1.5, 1, c, A, 7, 5)); } // 팔
      const H = A_(A, { bH: 1 });
      q.push(sph(0.36, 0, 1.18, 0.02, 1, 0.95, 0.95, c, H, 12, 8), sph(0.16, 0, 1.08, 0.31, 1, 0.8, 0.8, TN, H, 8, 6), sph(0.06, 0, 1.14, 0.44, 1.2, 0.9, 1, BK, H, 6, 4));
      for (const s of [-1, 1]) { q.push(sph(0.12, s * 0.27, 1.44, 0, 1, 1, 0.6, c, H, 8, 5), sph(0.07, s * 0.27, 1.44, 0.04, 1, 1, 0.5, PK, H, 6, 4));
        q.push(sph(0.05, s * 0.2, 1.08, 0.3, 1, 0.6, 0.5, PK, H, 5, 3));
        if (awake) q.push(sph(0.045, s * 0.13, 1.25, 0.32, 1, 1.2, 0.7, BK, H, 5, 4), sph(0.016, s * 0.13 + 0.015, 1.27, 0.35, 1, 1, 1, WH, H, 4, 3));
        else q.push(sleepEye(s * 0.13, 1.26, 0.33, H)); }
      q.push(torus(0.05, 0.014, 0, 1.03, 0.42, 0x8a2a2a, H, 0, 0, Math.PI, Math.PI, 6)); // 입
      if (k === 2) q.push(sph(0.08, 0.2, 1.5, 0.05, 1.3, 0.8, 0.6, 0xff6aa8, H, 6, 4), sph(0.08, 0.36, 1.48, 0.05, 1.3, 0.8, 0.6, 0xff6aa8, H, 6, 4), sph(0.04, 0.28, 1.49, 0.07, 1, 1, 1, 0xffd0e0, H, 4, 3)); // 리본
      if (k === 1) q.push(sph(0.09, 0.07, 1.1, 0.5, 1, 1, 1, 0xdff4ff, A_(H, { bBu: 1, bGl: 0.6 }), 8, 6)); // 콧방울
      if (k === 3) { // 꿀단지
        q.push(cyl(0.17, 0.14, 0.26, 0, 0.42, 0.5, 0xd88a2a, A, 12), torus(0.15, 0.03, 0, 0.56, 0.5, 0xb86a1a, A, Math.PI / 2, 0, 0, Math.PI * 2, 12), sph(0.14, 0, 0.56, 0.5, 1, 0.35, 1, 0xffc83a, A_(A, { bGl: 0.5 }), 10, 5));
        q.push(sph(0.04, 0.12, 0.5, 0.62, 1, 1.6, 1, 0xffc83a, A_(A, { bGl: 0.5 }), 5, 4), sph(0.03, -0.1, 0.47, 0.63, 1, 1.6, 1, 0xffc83a, A_(A, { bGl: 0.5 }), 4, 3)); }
      return q; };
    for (let k = 1; k <= 3; k++) b.push(...bear(k, k === 3));
    for (let k = 1; k <= 2; k++) for (let j = 1; j <= 3; j++) b.push(...zed({ bZ: j, bZk: k, bGl: 0.5 }, 0x8ab8ff));
    for (let j = 1; j <= 3; j++) { const A = { bE: j }; // 꿀벌
      b.push(sph(0.09, 0, 0, 0, 1.4, 1, 1, 0xffd23a, A, 8, 5), cyl(0.087, 0.087, 0.03, 0.02, 0, 0, BK, A, 8), cyl(0.07, 0.07, 0.03, -0.07, 0, 0, BK, A, 8), sph(0.055, 0.12, 0.01, 0, 1, 1, 1, BK, A, 6, 4));
      for (const s of [-1, 1]) b.push({ g: new THREE.PlaneGeometry(0.1, 0.16), m: mtx(-0.01, 0.07, s * 0.08, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { bE: j, bW: s, bGl: 0.5 } }); }
    const bm = animLambert('snzbear', `attribute float bGl, bK, bB, bH, bBu, bZ, bZk, bE, bW; varying float vGl; ${ROT} ${ZZ}
      vec3 bP(float k){ return k < 1.5 ? vec3(-1.15, 0.05, 0.75) : k < 2.5 ? vec3(1.15, 0.05, 0.75) : vec3(0.0, 0.05, 1.8); }
      float bS(float k){ return k < 1.5 ? 1.25 : k < 2.5 ? 1.05 : 0.6; }
      float bY(float k){ return k < 1.5 ? -0.3 : k < 2.5 ? 0.3 : 0.0; }
      vec3 bT(vec3 q, float k){ q.xz = rot(q.xz, bY(k)); return q * bS(k) + bP(k); }`, 'vGl = bGl;', `
        if (bK > 0.5) { vec3 q = transformed; float br = sin(uTime * 1.5 + bK * 2.0);
          if (bB > 0.5) { q -= vec3(0.0, 0.48, 0.12); q *= 1.0 + 0.07 * br; q += vec3(0.0, 0.48, 0.12); }
          if (bBu > 0.5) { q -= vec3(0.07, 1.1, 0.5); q *= 0.6 + 0.9 * max(0.0, sin(uTime * 1.5 + 2.0)); q += vec3(0.07, 1.1, 0.5) + vec3(0.0, 0.0, 0.04); }
          if (bH > 0.5) { float nod = bK > 2.5 ? 0.0 : 0.22 + 0.12 * sin(uTime * 0.75 + bK) + 0.25 * smoothstep(0.92, 1.0, sin(uTime * 0.31 + bK * 1.7));
            vec2 r = rot(vec2(q.z, q.y - 0.92), -nod); q.z = r.x; q.y = r.y + 0.92;
            if (bK < 2.5) q.xy = rot(q.xy - vec2(0.0, 0.92), (bK < 1.5 ? 0.18 : -0.18)) + vec2(0.0, 0.92); }
          if (bK > 2.5) { q.xy = rot(q.xy, 0.12 * sin(uTime * 2.2)); q.y += 0.03 * abs(sin(uTime * 2.2)); }
          transformed = bT(q, bK); }
        if (bZ > 0.5) transformed = zz(transformed, bZ, bT(vec3(0.2, 1.55, 0.15), bZk));
        if (bE > 0.5) { vec3 q = transformed; float a = uTime * 1.5 + bE * 2.094;
          if (bW != 0.0) { vec2 r = rot(vec2(q.z - bW * 0.0, q.y - 0.07), bW * 0.9 * sin(uTime * 50.0 + bE)); q.z = r.x; q.y = r.y + 0.07; }
          vec2 d = vec2(0.8 * cos(a), 0.9 * cos(2.0 * a)); q.xz = rot(q.xz, atan(d.y, d.x));
          transformed = q + vec3(0.8 * sin(a), 0.95 + 0.15 * sin(a * 3.0), 1.95 + 0.45 * sin(2.0 * a)); }`, NGLOW, THREE.DoubleSide);
    bea = noSlim(new THREE.Mesh(merge(b, ['bGl', 'bK', 'bB', 'bH', 'bBu', 'bZ', 'bZk', 'bE', 'bW']), bm)); scene.add(bea);

    // ---------- 🌈 무지개 등대 섬 (물 위가 0) ----------
    const l = [];
    l.push(cyl(3.0, 3.6, 1.6, 0, -0.55, 0, 0xf2dc9a, null, 20), cyl(1.9, 2.15, 0.14, 0.2, 0.3, 0.1, 0x6ac85a, null, 16));
    for (let j = 0; j < 9; j++) { const a = j * 0.698 + 0.2, r = 2.9 + (j % 3) * 0.25; l.push(sph(0.35 + (j % 3) * 0.12, Math.cos(a) * r, 0.1, Math.sin(a) * r, 1.2, 0.7, 1, j % 2 ? 0x8a8a92 : 0x9a98a2, null, 7, 5)); }
    for (let j = 0; j < 7; j++) { const y0 = 0.3 + j * 0.62, r0 = 0.82 - j * 0.045; l.push(cyl(r0 - 0.045, r0, 0.62, 0, y0 + 0.31, 0, RB[j], null, 14)); } // 무지개 줄무늬
    l.push(bx(0.4, 0.62, 0.1, 0, 0.62, 0.8, 0x6a4226), sph(0.03, 0.12, 0.62, 0.86, 1, 1, 1, 0xffe05a, null, 4, 3)); // 문
    for (let j = 0; j < 4; j++) { const a = j * 1.5708 + 0.5, y = 1.5 + j * 0.85, r = 0.78 - j * 0.04 * 2.2; l.push(bx(0.18, 0.26, 0.06, Math.sin(a) * r, y, Math.cos(a) * r, 0x2a4a8a, { lGl: 1.0, lNw: 1 }, 0, a, 0)); } // 창문
    l.push(cyl(0.8, 0.66, 0.14, 0, 4.67, 0, WH, null, 16), torus(0.74, 0.03, 0, 5.0, 0, WH, null, Math.PI / 2, 0, 0, Math.PI * 2, 18));
    for (let j = 0; j < 10; j++) { const a = j * 0.628; l.push(cyl(0.025, 0.025, 0.3, Math.cos(a) * 0.74, 4.86, Math.sin(a) * 0.74, WH, null, 4)); }
    l.push(cyl(0.42, 0.42, 0.62, 0, 5.05, 0, 0xfff4a0, { lGl: 1.3, lNw: 1 }, 12), cyl(0.2, 0.2, 0.3, 0, 5.05, 0, WH, { lGl: 2.0, lNw: 1 }, 8)); // 등불 방
    l.push(cone(0.62, 0.6, 0, 5.66, 0, 0xff4a4a, null, 0, 0, 0, 12), sph(0.1, 0, 6.0, 0, 1, 1, 1, 0xffd23a, null, 6, 4), cyl(0.018, 0.018, 0.6, 0, 6.3, 0, 0x6a6a74, null, 4));
    { const fg = new THREE.PlaneGeometry(0.55, 0.28, 5, 1); fg.translate(0.29, 6.45, 0); l.push({ g: fg, m: new THREE.Matrix4(), c: 0xff6aa8, a: { lF: 1 } }); }
    // 야자나무
    const PX = 1.55, PZ = -1.1;
    for (let j = 0; j < 6; j++) l.push(cyl(0.12 - j * 0.008, 0.13 - j * 0.008, 0.48, PX + j * 0.06, 0.55 + j * 0.45, PZ - j * 0.03, j % 2 ? 0x9a6a3a : 0x8a5a2e, null, 7));
    for (let j = 0; j < 7; j++) { const a = j * 0.898; l.push(sph(0.7, PX + 0.36 + Math.cos(a) * 0.62, 3.15 - 0.15, PZ - 0.18 + Math.sin(a) * 0.62, 1.3, 0.12, 0.42, j % 2 ? 0x3ab04a : 0x5ac84a, { lPl: 1 }, 8, 4)); l[l.length - 1].m.multiply(new THREE.Matrix4().makeRotationY(-a)).multiply(new THREE.Matrix4().makeRotationZ(-0.35)); }
    for (let j = 0; j < 3; j++) l.push(sph(0.1, PX + 0.3 + Math.cos(j * 2.1) * 0.14, 2.98, PZ - 0.15 + Math.sin(j * 2.1) * 0.14, 1, 1, 1, 0x6a4a2a, null, 6, 4));
    // 조개·불가사리·꼬마 보트
    l.push(cone(0.16, 0.05, -1.4, 0.36, 1.0, 0xff8a5a, null, 0, 0, 0, 5), sph(0.12, -0.9, 0.36, 1.5, 1, 0.4, 1, 0xffc0d0, null, 6, 4));
    l.push(sph(0.5, -2.2, 0.2, -2.6, 1.6, 0.45, 0.75, 0xff9a3a, { lBo: 1 }, 10, 6), bx(1.1, 0.06, 0.5, -2.2, 0.36, -2.6, 0xd8a868, { lBo: 1 }), cyl(0.02, 0.02, 1.2, -2.2, 0.9, -2.6, 0x8a5a36, { lBo: 1 }, 4));
    // 파도 고리
    for (let j = 0; j < 2; j++) l.push(torus(3.7 + j * 0.45, 0.07, 0, 0.03, 0, 0xf4fbff, { lR: j + 1, lGl: 0.4 }, Math.PI / 2, 0, 0, Math.PI * 2, 36));
    // 갈매기 셋
    for (let k = 1; k <= 3; k++) { const A = { lG: k };
      l.push(sph(0.14, 0, 0, 0, 1.8, 0.9, 0.9, WH, A, 8, 5), sph(0.1, 0.24, 0.06, 0, 1, 1, 1, WH, A, 7, 5), cone(0.04, 0.14, 0.38, 0.05, 0, 0xffa83a, A, 0, 0, -Math.PI / 2, 4), sph(0.022, 0.29, 0.1, 0.06, 1, 1, 1, BK, A, 4, 3), sph(0.022, 0.29, 0.1, -0.06, 1, 1, 1, BK, A, 4, 3), cone(0.07, 0.2, -0.3, 0.02, 0, 0xd8dce4, A, 0, 0, Math.PI / 2, 4));
      for (const s of [-1, 1]) { const wg = new THREE.PlaneGeometry(0.28, 0.5); wg.translate(0, s * 0.25, 0); l.push({ g: wg, m: mtx(0, 0.04, s * 0.06, Math.PI / 2, 0, 0), c: 0xe8ecf4, a: A_(A, { lWg: s }) }); } }
    const lm = animLambert('snzlight', `attribute float lGl, lNw, lF, lPl, lBo, lR, lG, lWg; varying float vGl; ${ROT}`,
      'vGl = lGl * (lNw > 0.5 ? (0.35 + uNight * 1.6) : 1.0);', `
        if (lF > 0.5) { float d = max(0.0, transformed.x); transformed.z += sin(uTime * 6.0 - d * 9.0) * 0.08 * d * 2.0; }
        if (lPl > 0.5) { transformed.y += sin(uTime * 1.8 + transformed.x * 3.0 + transformed.z * 2.0) * 0.06 * max(0.0, length(transformed.xz - vec2(1.9, -1.3)) - 0.2); }
        if (lBo > 0.5) { transformed.y += 0.06 * sin(uTime * 1.4); transformed.xz = rot(transformed.xz - vec2(-2.2, -2.6), 0.06 * sin(uTime * 0.9)) + vec2(-2.2, -2.6); }
        if (lR > 0.5) { float s = fract(uTime * 0.25 + lR * 0.5); transformed.xz *= 0.96 + s * 0.12; transformed.y += 0.04 * sin(uTime * 1.5 + lR); vGl = 0.6 * (1.0 - s); }
        if (lG > 0.5) { vec3 q = transformed; float dir = lG == 2.0 ? -1.0 : 1.0, a = uTime * 0.45 * dir + lG * 2.1, r = 2.6 + lG * 0.45;
          if (lWg != 0.0) { vec2 w = rot(vec2(q.z, q.y - 0.04), lWg * (0.25 + 0.55 * sin(uTime * 6.0 + lG * 2.0))); q.z = w.x; q.y = w.y + 0.04; }
          q.xy = rot(q.xy, 0.06 * sin(uTime * 1.3 + lG));
          q.zy = rot(q.zy, -dir * 0.3);
          vec2 tg = vec2(-sin(a), cos(a)) * dir; q.xz = rot(q.xz, atan(tg.y, tg.x));
          transformed = q + vec3(cos(a) * r, 5.4 + lG * 0.45 + 0.3 * sin(uTime * 0.9 + lG), sin(a) * r); }`, NGLOW, THREE.DoubleSide);
    lig = noSlim(new THREE.Mesh(merge(l, ['lGl', 'lNw', 'lF', 'lPl', 'lBo', 'lR', 'lG', 'lWg']), lm)); scene.add(lig);
    // 무지개 빛줄기 (꼭짓점이 등불, +x / -x 두 갈래)
    { const parts = []; for (const yaw of [0, Math.PI]) { const g = new THREE.ConeGeometry(2.0, 15, 21, 1, true), P = g.attributes.position, cl = new Float32Array(P.count * 3), cc = new THREE.Color();
        for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), an = (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1, f = (7.5 - y) / 15; // f: 0 꼭짓점 → 1 끝
          cc.setHex(RB[Math.floor(an * 7) % 7]).multiplyScalar(0.95 * (1 - f) + 0.08); cl[i * 3] = cc.r; cl[i * 3 + 1] = cc.g; cl[i * 3 + 2] = cc.b; }
        g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.translate(0, -7.5, 0); g.rotateZ(Math.PI / 2); g.rotateY(yaw); parts.push(g); }
      const tot = parts.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(tot * 3), col = new Float32Array(tot * 3), idx = []; let o = 0;
      for (const g of parts) { pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3); for (const v of g.index.array) idx.push(v + o); o += g.attributes.position.count; g.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
      lbm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      lbm.frustumCulled = false; lbm.visible = false; scene.add(lbm); }

    // ---------- 🦎 모래썰매 도마뱀 (언덕 가운데 0, 땅 0, 미끄러지는 쪽 +x) ----------
    const z = [], SD = 0xd9bd7e;
    z.push(sph(4.4, 0, 0, 0, 1, 0.6, 1, SD, null, 26, 12));
    for (let j = 0; j < 5; j++) { const r = 1.2 + j * 0.65; z.push(torus(r, 0.045, 0, 2.64 * Math.sqrt(1 - r * r / 19.36) + 0.02, 0, 0xe0c888, { zRp: j + 1 }, Math.PI / 2, 0, 2.2, 1.6, 16)); } // 모래 물결 (뒤쪽)
    z.push(cyl(0.03, 0.03, 1.1, 0, 2.95, -1.4, 0x8a5a36, null, 4)); // 출발 깃발
    { const fg = new THREE.PlaneGeometry(0.6, 0.36, 5, 1); fg.translate(0.3, 3.3, -1.4); z.push({ g: fg, m: new THREE.Matrix4(), c: 0x3aa0ff, a: { zFl: 1 } }); }
    for (const s of [-1, 1]) z.push(cyl(0.07, 0.08, 2.0, 5.6, 1.0, s * 1.5, 0xffffff, null, 6), sph(0.12, 5.6, 2.05, s * 1.5, 1, 1, 1, 0xffd23a, null, 6, 4)); // 도착 문
    for (let j = 0; j < 7; j++) z.push(bx(0.16, 0.12, 3.0, 5.6, 1.92 - j * 0.12, 0, RB[j]));
    for (let j = 0; j < 4; j++) { const a = j * 1.57 + 0.8, x = Math.cos(a) * 5.4, zz = Math.sin(a) * 5.4; if (x > 4) continue; z.push(cyl(0.16, 0.18, 0.9, x, 0.45, zz, 0x4aa84a, null, 7), sph(0.17, x, 0.9, zz, 1, 1, 1, 0x4aa84a, null, 7, 4), sph(0.08, x, 1.08, zz, 1, 0.6, 1, 0xff6aa8, null, 5, 3)); } // 꼬마 선인장
    const LC = [[0x6ad84a, 0xc8f0a0], [0xffa03a, 0xffe0a0]], SC = [0xff4a4a, 0x3aa0ff];
    for (let k = 1; k <= 2; k++) { const A = { zK: k }, c = LC[k - 1][0], d = LC[k - 1][1];
      z.push(sph(0.2, 0, 0.19, 0, 1.7, 0.75, 1.0, c, A, 10, 6), sph(0.16, 0.02, 0.14, 0, 1.6, 0.5, 0.85, d, A, 8, 5));
      z.push(sph(0.16, 0.4, 0.26, 0, 1.25, 0.85, 1.05, c, A, 10, 7));
      for (const s of [-1, 1]) { z.push(sph(0.07, 0.44, 0.37, s * 0.08, 1, 1, 1, WH, A, 7, 5), sph(0.035, 0.49, 0.38, s * 0.09, 1, 1, 1, BK, A, 5, 4), sph(0.03, 0.52, 0.25, s * 0.12, 0.6, 0.6, 0.5, PK, A, 4, 3)); }
      z.push(torus(0.05, 0.014, 0.58, 0.22, 0, 0x8a2a2a, A, 0, Math.PI / 2, Math.PI, Math.PI, 6));
      for (let j = 0; j < 3; j++) z.push(sph(0.045, -0.12 + j * 0.13, 0.33, (j - 1) * 0.06, 1, 0.5, 1, j % 2 ? d : 0xffffff, A, 5, 3)); // 등 점무늬
      if (k === 1) for (const s of [-1, 1]) z.push(sph(0.06, 0.51, 0.38, s * 0.085, 0.5, 1, 1.1, 0xff4a8a, A, 6, 4)); // 하트 선글라스
      if (k === 2) z.push(cyl(0.12, 0.13, 0.08, 0.38, 0.42, 0, 0xff4a4a, A, 10), bx(0.14, 0.02, 0.18, 0.52, 0.39, 0, 0xff4a4a, A)); // 빨간 모자
      for (let L = 1; L <= 4; L++) { const lx = L < 3 ? 0.2 : -0.2, s = L % 2 ? 1 : -1, B = A_(A, { zL: L }); z.push(sph(0.055, lx, 0.09, s * 0.17, 1, 1.5, 1, c, B, 5, 4), sph(0.045, lx + 0.03, 0.025, s * 0.21, 1.3, 0.5, 1, c, B, 5, 3)); }
      for (let j = 0; j < 5; j++) z.push(sph(0.1 - j * 0.014, -0.33 - j * 0.11, 0.16 - j * 0.01 + (j > 3 ? 0.04 : 0), 0, 1.2, 1, 1, c, A_(A, { zT: j + 1 }), 6, 4));
      const SA = A_(A, { zS: 1 });
      z.push(bx(0.8, 0.05, 0.44, 0, 0.025, 0, SC[k - 1], SA), bx(0.8, 0.052, 0.08, 0, 0.026, 0, 0xffe05a, SA), cyl(0.06, 0.06, 0.44, 0.42, 0.08, 0, SC[k - 1], SA, 8));
      z[z.length - 1].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      for (let j = 1; j <= 6; j++) z.push(sph(0.09, 0, 0, 0, 1, 0.8, 1, j % 2 ? 0xf0dca0 : 0xe8cc88, { zP: j, zPk: k }, 5, 3)); } // 모래 팍팍
    const zm = animLambert('snzliz', `attribute float zRp, zFl, zK, zL, zT, zS, zP, zPk; varying float vGl; ${ROT}
      float dh(float r){ return 2.64 * sqrt(max(0.0, 1.0 - r * r / 19.36)); }
      float hz(float x, float zz){ return dh(length(vec2(x, zz))); }
      // 10초: 0~3.4 올라가기 · 3.4~4.4 꼭대기 만세 · 4.4~6.2 쭉 미끄럼 · 6.2~10 빙 돌아 걷기
      vec3 lp(float k, out float md, out float yaw, out float pit){
        float c = mod(uTime + (k - 1.0) * 5.0, 10.0), zo = (k - 1.5) * 0.9, sd = k < 1.5 ? 1.0 : -1.0; yaw = 0.0; pit = 0.0;
        if (c < 3.4) { md = 0.0; float x = mix(-6.2, -0.25, c / 3.4); pit = atan((hz(x + 0.05, zo) - hz(x - 0.05, zo)) * 10.0); return vec3(x, hz(x, zo) + abs(sin(c * 10.0)) * 0.03, zo); }
        if (c < 4.4) { md = 1.0; float x = mix(-0.25, 0.25, c - 3.4); return vec3(x, hz(x, zo), zo); }
        if (c < 6.2) { md = 2.0; float f = (c - 4.4) / 1.8, e = 1.0 - (1.0 - f) * (1.0 - f), x = mix(0.25, 6.2, e); pit = atan((hz(x + 0.05, zo) - hz(x - 0.05, zo)) * 10.0); return vec3(x, hz(x, zo), zo); }
        md = 3.0; float f = (c - 6.2) / 3.8, a = f * 3.1416; vec2 d = vec2(-sin(a), sd * cos(a)); yaw = atan(d.y, d.x);
        return vec3(6.2 * cos(a), abs(sin(c * 10.0)) * 0.03, zo + sd * 5.6 * sin(a)); }`, 'vGl = 0.0;', `
        if (zFl > 0.5) { float d = max(0.0, transformed.x); transformed.z += sin(uTime * 6.0 - d * 9.0) * 0.08 * d * 2.0; }
        if (zK > 0.5) { vec3 q = transformed; float md, yaw, pit; vec3 P = lp(zK, md, yaw, pit);
          if (zS > 0.5) { if (md < 0.5) { q.xz = rot(q.xz, 1.5708); q.y += 0.55; } else if (md > 2.5) { q.x -= 0.75; } }
          else {
            if (md > 0.5 && md < 2.5) q.y += 0.06;
            if (zL > 0.5) { float fr = zL < 2.5 ? 1.0 : 0.0, ph = (zL == 1.0 || zL == 4.0) ? 0.0 : 3.1416, a;
              a = (md < 0.5 || md > 2.5) ? 0.7 * sin(uTime * 12.0 + ph) : 0.0;
              if (fr > 0.5 && md < 0.5) a = 2.4; // 썰매 받쳐 들기
              if (fr > 0.5 && md > 0.5 && md < 2.5) a = 2.2 + 0.5 * sin(uTime * 14.0 + ph); // 만세
              float hx = fr > 0.5 ? 0.2 : -0.2; vec2 r = rot(vec2(q.x - hx, q.y - 0.15), a); q.x = r.x + hx; q.y = r.y + 0.15; }
            if (zT > 0.5) { q.z += sin(uTime * 6.0 - zT) * 0.035 * zT; if (md > 1.5 && md < 2.5) q.y += zT * 0.03; }
            if (md > 0.5 && md < 1.5) q.y += abs(sin(uTime * 8.0)) * 0.08; }
          q.xy = rot(q.xy, pit); q.xz = rot(q.xz, yaw);
          transformed = q * 1.8 + P; }
        if (zP > 0.5) { float md, yaw, pit; vec3 P = lp(zPk, md, yaw, pit); float s = fract(uTime * 2.4 + zP * 0.167), on = md > 1.5 && md < 2.5 ? 1.0 : 0.0;
          transformed *= on * (1.0 - s) * 1.4; transformed += P + vec3(-0.6 - s * 0.9, 0.12 + sin(s * 3.1416) * 0.6, (zP - 3.5) * 0.2 * s); }`, NGLOW, THREE.DoubleSide);
    liz = noSlim(new THREE.Mesh(merge(z, ['zRp', 'zFl', 'zK', 'zL', 'zT', 'zS', 'zP', 'zPk']), zm)); scene.add(liz);

    // ---------- 🦥 나무늘보 가족 (가운데 0, 땅 0, 가지는 x 방향, 높이 LH) ----------
    const s = [], TR = 0x7a5232, FU = 0xa88660, FC = 0xf0dcb8, DP = 0x5a3a22, CL = 0xe8e0d0;
    for (const X of [-3.3, 3.3]) { s.push(cyl(0.42, 0.6, LH + 2.4, X, (LH + 2.4) / 2 - 0.3, 0, TR, null, 10));
      for (let j = 0; j < 4; j++) s.push(bx(0.07, LH + 1.6, 0.12, X + Math.cos(j * 1.57 + 0.4) * 0.5, (LH + 1.6) / 2, Math.sin(j * 1.57 + 0.4) * 0.5, 0x6a4226, null, 0, j * 1.57 + 0.4, 0));
      s.push(sph(1.7, X, LH + 2.6, 0, 1.15, 0.8, 1.1, 0x4ab04a, null, 12, 8), sph(1.2, X + (X < 0 ? 0.9 : -0.9), LH + 2.1, 0.6, 1, 0.8, 1, 0x3a9a44, null, 9, 6), sph(1.1, X - (X < 0 ? 0.7 : -0.7), LH + 2.3, -0.8, 1, 0.8, 1, 0x6ac85a, null, 9, 6)); }
    s.push(rod([-3.3, LH, 0], [3.3, LH, 0], 0.19, 0x8a5a36, null, 8));
    for (let j = 0; j < 7; j++) { const x = -2.6 + j * 0.85; s.push(sph(0.28, x, LH + 0.22, (j % 2 ? 0.12 : -0.12), 1.3, 0.55, 1, j % 2 ? 0x5ac84a : 0x3aa84a, null, 7, 4)); } // 가지 위 잎
    // 덩굴 (흔들흔들) + 꽃
    [[-2.6, 2.2, 0.2], [-0.2, 1.4, -0.15], [2.3, 2.6, 0.18], [2.85, 1.7, -0.2]].forEach(([x, L, zz], i) => { const A = { sV: i + 1, sTop: LH };
      s.push(cyl(0.03, 0.03, L, x, LH - L / 2, zz, 0x4a8a3a, A, 4));
      for (let j = 0; j < 4; j++) s.push(sph(0.1, x + (j % 2 ? 0.08 : -0.08), LH - 0.3 - j * L / 4.2, zz, 1.3, 0.4, 0.8, 0x5ac84a, A, 5, 3));
      s.push(sph(0.12, x, LH - L, zz + 0.05, 1, 0.7, 1, [0xff6aa8, 0xffd23a, 0xd07aff, 0x6ad8ff][i], A_(A, { sGl: 0.7, sNw: 1 }), 7, 4), sph(0.05, x, LH - L + 0.04, zz + 0.13, 1, 1, 1, 0xfff4a0, A_(A, { sGl: 1, sNw: 1 }), 4, 3)); });
    // 누운 나무늘보 (엄마·아기): 가지에 매달려 배가 위, 얼굴은 +z
    const lying = (k, awake) => { const A = { sK: k }, q = [];
      q.push(sph(0.42, 0, -0.62, 0, 1.45, 0.72, 0.95, FU, A, 12, 8), sph(0.3, -0.1, -0.86, 0, 1.3, 0.4, 0.8, 0x8a6a48, A, 8, 5));
      q.push(sph(0.27, 0.62, -0.6, 0.1, 1, 0.95, 1, FU, A, 10, 7), sph(0.21, 0.66, -0.6, 0.27, 1, 0.92, 0.55, FC, A, 10, 7));
      for (const e of [-1, 1]) { q.push(sph(0.065, 0.66 + e * 0.09, -0.57, 0.36, 1.3, 0.75, 0.5, DP, A, 6, 4)); q[q.length - 1].m.multiply(new THREE.Matrix4().makeRotationZ(e * 0.5));
        if (awake) q.push(sph(0.03, 0.66 + e * 0.09, -0.56, 0.39, 1, 1, 0.6, BK, A_(A, { sBl: 1 }), 4, 3)); else q.push(torus(0.035, 0.012, 0.66 + e * 0.09, -0.55, 0.39, 0xf0dcb8, A, 0, 0, Math.PI, Math.PI, 5));
        q.push(sph(0.035, 0.66 + e * 0.15, -0.67, 0.37, 1, 0.6, 0.5, PK, A, 4, 3)); }
      q.push(sph(0.045, 0.66, -0.64, 0.41, 1.2, 0.8, 0.8, BK, A, 5, 3), torus(0.05, 0.013, 0.66, -0.69, 0.39, 0x6a2a2a, A, 0, 0, Math.PI, Math.PI, 6));
      for (const lx of [-0.36, 0.34]) for (const e of [-1, 1]) { const B = A_(A, { sLm: (lx > 0 ? 1 : 2) * e });
        q.push(rod([lx, -0.5, e * 0.2], [lx * 0.9, 0.08, e * 0.1], 0.075, FU, B, 6));
        for (let c = -1; c <= 1; c++) q.push(cone(0.025, 0.12, lx * 0.9 + c * 0.04, 0.2, e * 0.06, CL, B, 0.5 * -e, 0, 0, 4)); }
      return q; };
    s.push(...lying(2, true), ...lying(3, false));
    // 매달린 아빠: 두 팔로 대롱대롱 (얼굴 +z)
    { const A = { sK: 1 }, q = [];
      for (const e of [-1, 1]) { q.push(rod([e * 0.2, -0.55, 0], [e * 0.14, 0.06, 0], 0.08, FU, A, 6)); for (let c = -1; c <= 1; c++) q.push(cone(0.025, 0.12, e * 0.14 + c * 0.04, 0.2, -0.04, CL, A, -0.6, 0, 0, 4)); }
      q.push(sph(0.29, 0, -0.62, 0.04, 1, 0.95, 1, FU, A, 10, 7), sph(0.22, 0, -0.63, 0.2, 0.95, 0.9, 0.55, FC, A, 10, 7));
      for (const e of [-1, 1]) { q.push(sph(0.07, e * 0.09, -0.6, 0.3, 1.3, 0.75, 0.5, DP, A, 6, 4)); q[q.length - 1].m.multiply(new THREE.Matrix4().makeRotationZ(e * 0.5)); q.push(torus(0.035, 0.012, e * 0.09, -0.58, 0.33, 0xf0dcb8, A, 0, 0, Math.PI, Math.PI, 5), sph(0.035, e * 0.15, -0.7, 0.31, 1, 0.6, 0.5, PK, A, 4, 3)); }
      q.push(sph(0.045, 0, -0.67, 0.35, 1.2, 0.8, 0.8, BK, A, 5, 3), torus(0.055, 0.013, 0, -0.73, 0.33, 0x6a2a2a, A, 0, 0, Math.PI, Math.PI, 6));
      q.push(sph(0.38, 0, -1.18, 0, 0.95, 1.3, 0.82, FU, A, 12, 8), sph(0.26, 0, -1.15, 0.14, 0.9, 1.2, 0.5, 0xc8a880, A, 8, 6));
      for (const e of [-1, 1]) { q.push(rod([e * 0.16, -1.55, 0.02], [e * 0.2, -2.0, 0.08], 0.08, FU, A, 6)); for (let c = -1; c <= 1; c++) q.push(cone(0.025, 0.1, e * 0.2 + c * 0.04, -2.08, 0.1, CL, A, Math.PI, 0, 0, 4)); }
      s.push(...q); }
    for (const k of [1, 3]) for (let j = 1; j <= 3; j++) s.push(...zed({ sZ: j, sZk: k, sGl: 0.5 }, 0x8ab8ff));
    const sm = animLambert('snzsloth', `attribute float sGl, sNw, sV, sTop, sK, sLm, sBl, sZ, sZk; varying float vGl; ${ROT} ${ZZ}
      float momX(){ return 1.05 + 0.65 * sin(uTime * 0.16); }
      vec3 sT(vec3 q, float k){
        if (k > 2.5) { q = q * 0.48 + vec3(-0.05, -0.86, 0.04); k = 2.0; }
        if (k > 1.5) { q *= 1.35; q.zy = rot(q.zy, 0.07 * sin(uTime * 0.8)); q.y += 0.03 * sin(uTime * 0.32 * 6.2832); return q + vec3(momX(), ${LH.toFixed(2)}, 0.0); }
        q *= 1.35; q.zy = rot(q.zy, 0.13 * sin(uTime * 0.7)); q.xy = rot(q.xy, 0.07 * sin(uTime * 0.45)); return q + vec3(-1.4, ${LH.toFixed(2)}, 0.0); }`,
      'vGl = sGl * (sNw > 0.5 ? (0.3 + uNight * 2.0) : 1.0);', `
        if (sV > 0.5) { float d = sTop - transformed.y; transformed.z += sin(uTime * 1.1 + sV * 1.7) * 0.12 * d; transformed.x += sin(uTime * 0.8 + sV) * 0.05 * d; }
        if (sK > 0.5) { vec3 q = transformed;
          if (sLm != 0.0 && sK > 1.5 && sK < 2.5) { float ph = abs(sLm) > 1.5 ? 3.1416 : 0.0; ph += sLm > 0.0 ? 0.0 : 1.5708; float lift = max(0.0, sin(uTime * 0.16 * 6.0 + ph)); q.y -= lift * 0.06 * step(q.y, 0.3) * step(-0.55, q.y); }
          if (sBl > 0.5) q.y = mix(q.y, -0.56, step(0.94, fract(uTime * 0.23)));
          transformed = sT(q, sK); }
        if (sZ > 0.5) transformed = zz(transformed, sZ, sZk < 1.5 ? sT(vec3(0.15, -0.35, 0.2), 1.0) : sT(vec3(0.7, -0.4, 0.3), 3.0));`, NGLOW, THREE.DoubleSide);
    slo = noSlim(new THREE.Mesh(merge(s, ['sGl', 'sNw', 'sV', 'sTop', 'sK', 'sLm', 'sBl', 'sZ', 'sZk']), sm)); scene.add(slo);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const blockAt = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi >= w.SX - 2 || zi >= w.SZ - 2) return [-1, 0, 0]; const g = w.topSolid(xi, zi); return [g, w.get(xi, g, zi), w.get(xi, g + 1, zi)]; };
  const ground = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g < 0 || up || !b || b === w.B.WATER || b === w.B.LEAF ? -1 : g + 1; };
  const airCol = (x, y, z, h) => { const w = W(); for (let dy = 0; dy < h; dy++) if (w.get(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; };
  const bio = (x, z) => G.Lands && G.Lands.bioAt ? G.Lands.bioAt(x, z) : -1;
  const rocky = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g >= 0 && !up && (b === w.B.STONE || b === w.B.COBBLE) ? g + 1 : -1; };
  const sandY = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g >= 0 && !up && b === w.B.SAND ? g + 1 : -1; };
  const near = (q, x, z, r) => q && q.on && Math.hypot(q.x - x, q.z - z) < r;
  const others = () => { const J = G.Jolly && G.Jolly._m(), Rm = G.Romp && G.Romp._m(); return { go: J && J.go, bd: J && J.bd, pe: J && J.pe, zp: Rm && Rm.zp }; };
  function flatOK(x, y, z, pts, get, h, tol) { for (const [a, c] of pts) { const px = x + a, pz = z + c, g = get(px, pz); if (g < 0 || Math.abs(g - y) > tol) return false; if (!airCol(px, Math.max(g, y), pz, h)) return false; } return true; }
  const RING = (r, n) => { const p = []; for (let j = 0; j < n; j++) p.push([Math.cos(j * 6.2832 / n) * r, Math.sin(j * 6.2832 / n) * r]); return p; };
  const BEAR_P = [[0, 0], ...RING(1.6, 8), ...RING(2.9, 10), [0, -1.6], [0, -2.8]], LIZ_P = [[0, 0], ...RING(2.5, 8), ...RING(4.6, 12), ...RING(6.4, 14)];
  function findBear(me) {
    be.on = false; const O = others();
    for (let r = 8; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.29, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 1 || near(O.go, x, z, 14)) continue; const y = rocky(x, z); if (y < 0) continue;
      // 곰들이 나를 보게 (동굴은 반대쪽)
      const th = Math.atan2(me.x - x, me.z - z), c = Math.cos(th), s = Math.sin(th), P = BEAR_P.map(([a, b]) => [a * c + b * s, -a * s + b * c]);
      if (!flatOK(x, y, z, P, ground, 4, 1)) continue;
      be.on = true; be.x = x; be.y = y; be.z = z; bea.position.set(x, y, z); bea.rotation.y = th; return; }
  }
  const deep = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return K.isWaterTop(x, z) && w.topSolid(xi, zi) <= w.SEA - 3; };
  function findLight(me) {
    const w = W(), SX = w.SX, SZ = w.SZ; li.on = false;
    const E = [[me.x, 1, 0], [SX - me.x, -1, 0], [me.z, 0, 1], [SZ - me.z, 0, -1]].sort((p, q) => p[0] - q[0])[0]; if (E[0] > 125) return;
    const nx = E[1], nz = E[2], ux = nz !== 0 ? 1 : 0, uz = nx !== 0 ? 1 : 0, len = ux ? SX : SZ, an = Math.max(60, Math.min(len - 60, ux ? me.x : me.z)), al = an + 45 < len - 40 ? an + 45 : an - 45;
    for (const e0 of [27, 24, 30, 22, 33]) { const bx = nx > 0 ? e0 : nx < 0 ? SX - e0 : 0, bz = nz > 0 ? e0 : nz < 0 ? SZ - e0 : 0, x = (ux ? al : bx) + 0.5, z = (uz ? al : bz) + 0.5;
      let ok = deep(x, z); for (const [a, c] of RING(5.4, 12)) if (ok && !deep(x + a, z + c)) ok = false;
      if (ok) { li.on = true; li.x = x; li.z = z; lig.position.set(x, w.SEA + 0.9, z); lig.scale.setScalar(1.4); lbm.scale.setScalar(1.4); lbm.position.set(x, w.SEA + 0.9 + 5.05 * 1.4, z); lig.rotation.y = Math.atan2(-nx, -nz); return; } }
  }
  function findLiz(me) {
    lz.on = false; const O = others();
    for (let r = 9; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.17, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 3) continue; const y = sandY(x, z); if (y < 0 || near(O.pe, x, z, 14)) continue;
      if (!flatOK(x, y, z, LIZ_P, sandY, 4, 1)) continue;
      const th = Math.atan2(me.z - z, me.x - x) + Math.PI / 2; // 미끄러지는 쪽이 옆으로 보이게
      lz.on = true; lz.x = x; lz.y = y; lz.z = z; liz.position.set(x, y - 0.05, z); liz.rotation.y = -th; return; }
  }
  const SLO_P = []; for (let t = -3.6; t <= 3.61; t += 0.9) for (const c of [-1.2, 0, 1.2, 2.6, 4.0]) SLO_P.push([t, c]);
  function findSloth(me) {
    sl.on = false; const O = others(), DIRS = [0, 0.4, -0.4, 0.8, -0.8];
    for (let r = 9; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.23, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 4 || near(O.bd, x, z, 24) || near(O.zp, x, z, 22)) continue; const y = ground(x, z); if (y < 0) continue;
      const f0 = Math.atan2(me.x - x, me.z - z); // 얼굴(+z)이 나를 보게
      for (const df of DIRS) { const ph = f0 + df, c = Math.cos(ph), s = Math.sin(ph), P = SLO_P.map(([a, b]) => [a * c + b * s, -a * s + b * c]);
        if (!flatOK(x, y, z, P, ground, 9, 1.2)) continue;
        sl.on = true; sl.x = x; sl.y = y; sl.z = z; slo.position.set(x, y, z); slo.rotation.y = ph; return; } }
  }

  S.update = function (dt, o) {
    if (!bea) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; be.on = li.on = lz.on = sl.on = false; bT = lT = zT = sT = 0; }
    const cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (!cr) { S._hideAll(); return; }
    // 🐻 곰 가족 (바위산)
    bT -= dt; if (bT <= 0) { bT = 3; if (!be.on || Math.hypot(be.x - me.x, be.z - me.z) > 60 || rocky(be.x, be.z) < 0) findBear(me); }
    bea.visible = be.on && Math.hypot(be.x - me.x, be.z - me.z) < 70 && K.inView(o, be.x, be.y + 1.5, be.z, 6);
    if (bea.visible) bea.material.color.setScalar(Math.max(0.62, lit));
    // 🌈 무지개 등대 섬 (맨 끝 바다)
    lT -= dt; if (lT <= 0) { lT = 3; if (!li.on || Math.hypot(li.x - me.x, li.z - me.z) > 130 || !deep(li.x, li.z)) findLight(me); }
    lig.visible = li.on && Math.hypot(li.x - me.x, li.z - me.z) < 170 && K.inView(o, li.x, w.SEA + 4, li.z, 18);
    lbm.visible = lig.visible;
    if (lig.visible) { lig.material.color.setScalar(Math.max(0.65, lit)); lbm.rotation.y += dt * 0.8; lbm.material.opacity = 0.18 + o.night * 0.55; }
    // 🦎 모래썰매 도마뱀 (사막)
    zT -= dt; if (zT <= 0) { zT = 3; if (!lz.on || Math.hypot(lz.x - me.x, lz.z - me.z) > 60 || sandY(lz.x, lz.z) < 0 || near(others().pe, lz.x, lz.z, 12)) findLiz(me); }
    liz.visible = lz.on && Math.hypot(lz.x - me.x, lz.z - me.z) < 70 && K.inView(o, lz.x, lz.y + 1.5, lz.z, 9);
    if (liz.visible) liz.material.color.setScalar(Math.max(0.65, lit));
    // 🦥 나무늘보 가족 (큰 나무 숲)
    sT -= dt; if (sT <= 0) { sT = 3; const O = others(); if (!sl.on || Math.hypot(sl.x - me.x, sl.z - me.z) > 60 || near(O.bd, sl.x, sl.z, 22) || near(O.zp, sl.x, sl.z, 20)) findSloth(me); }
    slo.visible = sl.on && Math.hypot(sl.x - me.x, sl.z - me.z) < 75 && K.inView(o, sl.x, sl.y + 4, sl.z, 8);
    if (slo.visible) slo.material.color.setScalar(Math.max(0.6, lit));
  };
  S._hideAll = () => { for (const m of [bea, lig, lbm, liz, slo]) if (m) m.visible = false; };
  S._m = () => ({ bea, lig, lbm, liz, slo, be, li, lz, sl });
})(window.G);
