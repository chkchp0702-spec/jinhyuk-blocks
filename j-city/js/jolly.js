// J-City — 12/30 장식 네 가지
//   · 🦝 출렁다리 너구리 가족 (창조 세상 큰 나무 숲): 나무 위 오두막 두 채 사이 밧줄 출렁다리를 너구리 아빠·아기·엄마가 줄지어 건너요 — 밟는 곳이 쑥 처지고 다리가 살랑, 밤엔 등불
//   · 🏆 전쟁 이긴 편 성 위 커다란 금 트로피 + 빙글 도는 보석 왕관 + 빛살 + 꽃가루 팔랑
//   · 🐧 펭귄 물미끄럼틀 (창조 세상 모래 물가): 무지개 물미끄럼틀 — 펭귄 넷이 돌계단을 콩콩 올라가 날개 파닥, 배로 쭉 미끄러져 첨벙! 헤엄쳐 돌아와요
//   · 🐐 산양 가족 (창조 세상 바위산): 높낮이가 다른 바위 기둥 다섯을 산양 아빠(꼬불 뿔)·엄마·아기가 폴짝폴짝 돌아가며 뛰어요, 방울 반짝
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 (가까울 때·화면 안일 때만) · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const J = G.Jolly = {};
  let K, brg, tro, pen, goat, key = '', bT = 0, pT = 0, gT = 0, yT = 0;
  const bd = { on: false, x: 0, y: 0, z: 0 }, pe = { on: false, x: 0, y: 0, z: 0 }, go = { on: false, x: 0, y: 0, z: 0 }, top = [0, 0];
  const uSide = { value: 0 }, uWl = { value: 0 };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const PY = 4.2; // 출렁다리 높이

  J.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, place } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 4, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const sc = (q, s) => q.map(p => { p.m.premultiply(new THREE.Matrix4().makeScale(s, s, s)); return p; });
    const A_ = (A, o) => Object.assign({}, A, o);

    // ---------- 🦝 출렁다리 (다리는 x 방향, 가운데가 0, 땅이 0) ----------
    const b = [], TR = 0x8a5a36, TD = 0x6a4226, PL = 0xc8955a, LF = [0x4ab04a, 0x3a9a44, 0x6ac85a], RP = 0xd8b880;
    for (const s of [-1, 1]) { const X = s * 5;
      b.push(cyl(0.55, 0.75, PY + 3, X, (PY + 3) / 2 - 2.2, 0, TR, null, 10)); // 나무 줄기
      for (let j = 0; j < 4; j++) b.push(bx(0.06, PY + 2, 0.12, X + Math.cos(j * 1.57) * 0.62, PY / 2 - 0.6, Math.sin(j * 1.57) * 0.62, TD, null, 0, j * 1.57, 0)); // 줄기 무늬
      b.push(cyl(1.5, 1.5, 0.22, X, PY - 0.11, 0, PL, null, 16), torus(1.5, 0.05, X, PY + 0.62, 0, RP, null, Math.PI / 2, 0, 0, Math.PI * 2, 18)); // 마루 · 난간 밧줄
      for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.39; if (Math.abs(Math.cos(a) * s + 1) < 0.5) continue; b.push(cyl(0.05, 0.05, 0.65, X + Math.cos(a) * 1.5, PY + 0.32, Math.sin(a) * 1.5, TD, null, 5)); } // 난간 기둥
      b.push(beam([X - s * 0.9, PY - 0.2, 0], [X - s * 0.2, PY - 1.4, 0], 0.14, TD, null)); // 받침 나무
      // 오두막
      const cx = X + s * 0.35, cz = -0.65;
      b.push(bx(1.3, 1.05, 1.0, cx, PY + 0.52, cz, 0xe8c890), bx(0.36, 0.6, 0.04, cx, PY + 0.3, cz + 0.52, 0x8a4a2a));
      b.push({ g: new THREE.ConeGeometry(1.05, 0.75, 4), m: mtx(cx, PY + 1.42, cz, 0, Math.PI / 4, 0), c: s < 0 ? 0xe85a5a : 0x4a8ae8, a: null });
      for (const wx of [-0.38, 0.38]) b.push(bx(0.24, 0.24, 0.04, cx + wx, PY + 0.7, cz + 0.52, 0xffe08a, { bGl: 0.4, bNw: 1 })); // 창문 (밤엔 환하게)
      b.push(bx(0.35, 0.12, 0.2, cx + 0.45, PY + 0.4, cz + 0.62, 0x8a5a36), sph(0.09, cx + 0.38, PY + 0.53, cz + 0.62, 1, 1, 1, 0xff6a9a), sph(0.09, cx + 0.55, PY + 0.53, cz + 0.62, 1, 1, 1, 0xffe05a)); // 꽃 상자
      // 잎 덩어리
      b.push(sph(1.9, X, PY + 3.4, 0, 1.1, 0.85, 1.1, LF[0], null, 12, 8), sph(1.3, X + 1.0, PY + 2.9, 0.7, 1, 0.8, 1, LF[1], null, 9, 6), sph(1.3, X - 0.9, PY + 3.0, -0.8, 1, 0.8, 1, LF[2], null, 9, 6), sph(1.1, X - 0.2, PY + 4.3, 0.4, 1, 0.8, 1, LF[2], null, 9, 6));
      for (let j = 0; j < 5; j++) b.push(sph(0.13, X + Math.cos(j * 1.3) * 1.7, PY + 3.0 + Math.sin(j * 2.1) * 0.6, Math.sin(j * 1.3) * 1.7, 1, 1, 1, 0xff5a5a)); // 사과
      // 밧줄 사다리 (바깥쪽)
      const LX = X + s * 1.55;
      for (const z of [-0.28, 0.28]) b.push(beam([LX, PY, z], [LX, -0.2, z], 0.05, RP, null));
      for (let y = 0.4; y < PY; y += 0.5) b.push(bx(0.08, 0.06, 0.6, LX, y, 0, PL));
      // 다리 끝 기둥 + 등불
      for (const z of [-0.62, 0.62]) { b.push(cyl(0.08, 0.1, 1.1, s * 4.2, PY + 0.45, z, TD, null, 6)); }
      b.push(beam([s * 4.2, PY + 1.0, 0.62], [s * 4.2, PY + 1.55, 0.62], 0.05, TD, null), sph(0.13, s * 4.2, PY + 1.38, 0.62, 1, 1.25, 1, 0xffb84a, { bGl: 0.8, bNw: 1 }, 7, 5), cyl(0.1, 0.1, 0.04, s * 4.2, PY + 1.56, 0.62, TD, null, 6));
    }
    // 다리 판자 · 밧줄 (bB=1: 처짐·흔들림)
    const BB = { bB: 1 };
    for (let j = 0; j < 14; j++) { const x = -3.9 + j * 0.6; b.push(bx(0.46, 0.07, 1.05, x, PY - 0.04, 0, j % 2 ? PL : 0xb8854a, BB, 0, (j % 3 - 1) * 0.04, 0)); }
    for (const z of [-0.6, 0.6]) { for (let j = 0; j < 14; j++) { const x = -4.2 + j * 0.6 + 0.3; b.push(bx(0.62, 0.045, 0.045, x, PY + 0.85, z, RP, BB), bx(0.62, 0.035, 0.035, x, PY + 0.0, z, RP, BB)); }
      for (let j = 0; j <= 14; j++) b.push(bx(0.03, 0.85, 0.03, -4.2 + j * 0.6, PY + 0.42, z, RP, BB)); }
    for (let j = 0; j < 6; j++) b.push(sph(0.07, -3.0 + j * 1.2, PY + 0.85, j % 2 ? 0.6 : -0.6, 1, 1, 1, [0xff6a9a, 0xffe05a, 0x8ad8ff][j % 3], A_(BB, { bGl: 0.6, bNw: 1 }))); // 밧줄 꼬마 전구
    // 너구리 (+x 앞, 발이 0)
    const GR = 0x8a8a98, LG = 0xe2e0e8, DK = 0x3a3642;
    const raccoon = (k, acc) => { const A = { bK: k }, q = [];
      q.push(sph(0.25, 0, 0.34, 0, 1.4, 1, 1, GR, A, 10, 7), sph(0.18, 0.1, 0.29, 0, 1.2, 0.85, 0.95, LG, A, 8, 6)); // 몸 · 배
      q.push(sph(0.2, 0.36, 0.55, 0, 1, 0.95, 1.08, GR, A, 10, 7), sph(0.13, 0.47, 0.57, 0, 0.62, 0.5, 1.55, DK, A, 8, 5)); // 머리 · 눈 가면
      q.push(sph(0.085, 0.53, 0.5, 0, 1.25, 0.8, 1, LG, A, 7, 5), sph(0.03, 0.63, 0.51, 0, 1, 0.8, 1, BK, A, 5, 4)); // 주둥이 · 코
      for (const t of [-1, 1]) { q.push(sph(0.034, 0.535, 0.59, t * 0.075, 0.7, 1, 0.8, WH, A, 5, 4), sph(0.02, 0.56, 0.59, t * 0.075, 0.7, 1, 0.8, BK, A, 4, 3), sph(0.028, 0.5, 0.49, t * 0.12, 0.5, 0.6, 1, PK, A, 4, 3)); // 눈 · 볼
        q.push(cone(0.07, 0.13, 0.3, 0.75, t * 0.12, GR, A, 0, 0, 0, 5), cone(0.04, 0.08, 0.31, 0.75, t * 0.12, LG, A, 0, 0, 0, 4)); // 귀
        q.push(cyl(0.05, 0.045, 0.22, 0.17, 0.1, t * 0.12, DK, A_(A, { bLg: t > 0 ? 1 : 3 }), 5), cyl(0.05, 0.045, 0.22, -0.17, 0.1, t * 0.12, DK, A_(A, { bLg: t > 0 ? 2 : 4 }), 5)); } // 다리
      for (let j = 0; j < 5; j++) q.push(sph(0.09 - j * 0.006, -0.36 - j * 0.11, 0.38 + j * 0.07, 0, 1, 1, 1, j % 2 ? DK : GR, A_(A, { bTl: 1 }), 6, 5)); // 줄무늬 꼬리
      if (acc === 'hat') q.push(cyl(0.13, 0.15, 0.14, 0.33, 0.78, 0, 0x3aa04a, A, 10), cyl(0.22, 0.22, 0.03, 0.33, 0.71, 0, 0x3aa04a, A, 12), sph(0.05, 0.27, 0.86, 0.08, 1, 1, 1, 0xffe05a, A, 5, 4));
      if (acc === 'bow') { for (const t of [-1, 1]) q.push(sph(0.07, 0.3, 0.76, t * 0.08, 0.7, 1, 1.4, 0xff6a9a, A, 6, 4)); q.push(sph(0.04, 0.3, 0.76, 0, 1, 1, 1, 0xff3a7a, A, 5, 4)); }
      if (acc === 'bag') q.push(bx(0.16, 0.14, 0.2, -0.05, 0.55, 0.0, 0xffb84a, A), bx(0.18, 0.03, 0.22, -0.05, 0.62, 0, 0xe8963a, A));
      return q; };
    b.push(...sc(raccoon(1, 'hat'), 1.3), ...sc(raccoon(2, 'bag'), 0.9), ...sc(raccoon(3, 'bow'), 1.25));
    for (let j = 1; j <= 12; j++) b.push(sph(0.06, 0, 0, 0, 1, 1, 1, [0xfff07a, 0xbfffa0, 0xffffff][j % 3], { bFf: j, bGl: 2.2 }, 4, 3)); // 반딧불·반짝
    const bm = animLambert('jollybridge', `attribute float bGl, bNw, bB, bK, bLg, bTl, bFf; varying float vGl; ${ROT} ${HEAD}
      float gx(){ float c = mod(uTime, 18.0); if (c < 8.0) return mix(-3.6, 3.6, smoothstep(0.0, 8.0, c) * 0.3 + c / 8.0 * 0.7); if (c < 9.0) return 3.6; if (c < 17.0) return mix(3.6, -3.6, smoothstep(9.0, 17.0, c) * 0.3 + (c - 9.0) / 8.0 * 0.7); return -3.6; }
      float gd(){ float c = mod(uTime, 18.0); return (c < 8.5 || c >= 17.5) ? 1.0 : -1.0; }
      float wxk(float k){ return gx() + (2.0 - k) * 1.15; }
      float sag(float x){ float u = clamp(x / 4.2, -1.0, 1.0), d = 0.0; for (float k = 1.0; k < 3.5; k += 1.0) { float e = x - wxk(k); d += (k == 2.0 ? 0.6 : 1.0) * exp(-e * e * 0.7); } return max(0.0, 1.0 - u * u) * (0.38 + 0.22 * d); }
      vec3 boff(float x){ float u = clamp(x / 4.2, -1.0, 1.0), m = max(0.0, 1.0 - u * u); return vec3(0.0, -sag(x) + 0.03 * sin(uTime * 2.3 + x) * m, sin(uTime * 1.2) * 0.14 * m); }`,
      'vGl = bGl * (bNw > 0.5 ? (0.25 + uNight * 1.1) : 1.0);', `
        if (bB > 0.5) transformed += boff(transformed.x);
        if (bK > 0.5) { vec3 p = transformed; float d = gd(), x = wxk(bK), wk = (abs(mod(uTime, 18.0) - 8.5) < 0.5 || abs(mod(uTime, 18.0) - 17.5) < 0.5) ? 0.0 : 1.0;
          if (bLg > 0.5) p.x += sin(uTime * 11.0 + bLg * 1.57 + bK) * 0.07 * wk * clamp((0.21 - p.y) / 0.21, 0.0, 1.0);
          if (bTl > 0.5) p.z += sin(uTime * 4.0 + bK) * 0.12 * max(0.0, -p.x - 0.3);
          p.y += abs(sin(uTime * 5.5 + bK)) * 0.06 * wk;
          transformed = head(p, vec2(d, 0.0)) + vec3(x, PY_, 0.0) + boff(x); }
        if (bFf > 0.5) { float a = bFf * 0.52 + uTime * 0.25; vec3 c = vec3(cos(a) * (2.0 + mod(bFf, 3.0)), PY_ + 1.2 + sin(uTime * 0.9 + bFf * 1.7) * 0.8 + mod(bFf, 4.0) * 0.4, sin(a * 1.3) * 1.8);
          transformed *= 0.35 + uNight * 0.9 * (0.6 + 0.4 * sin(uTime * 3.0 + bFf)); transformed += c; }`.replace(/PY_/g, PY.toFixed(2)), NGLOW, THREE.DoubleSide);
    brg = noSlim(new THREE.Mesh(merge(b, ['bGl', 'bNw', 'bB', 'bK', 'bLg', 'bTl', 'bFf']), bm)); scene.add(brg);

    // ---------- 🏆 트로피 + 왕관 (받침 바닥이 0) ----------
    const t = [], GO = 0xffc83a, GO2 = 0xe8a020, TA = { tT: 1 };
    t.push(bx(1.5, 0.35, 1.5, 0, 0.18, 0, 0x7a4a2a, TA), bx(1.56, 0.06, 1.56, 0, 0.37, 0, GO, TA), cyl(0.55, 0.72, 0.45, 0, 0.62, 0, GO2, TA, 14), cyl(0.15, 0.26, 0.7, 0, 1.18, 0, GO, TA, 10), sph(0.26, 0, 1.5, 0, 1, 0.8, 1, GO2, TA, 10, 6));
    t.push(sph(0.5, 0, 1.78, 0, 1, 0.55, 1, GO, TA, 14, 8), cyl(1.05, 0.5, 1.4, 0, 2.45, 0, GO, A_(TA, { tGl: 0.35 }), 18, true), cyl(0.98, 0.45, 1.32, 0, 2.47, 0, 0xffe07a, A_(TA, { tGl: 0.5 }), 18, true));
    t.push(torus(1.05, 0.07, 0, 3.15, 0, 0xfff0a0, A_(TA, { tGl: 0.8 }), Math.PI / 2, 0, 0, Math.PI * 2, 22));
    for (const s of [-1, 1]) t.push(torus(0.42, 0.09, s * 1.0, 2.45, 0, GO2, TA, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 10)); // 손잡이
    for (let sd = 0; sd < 2; sd++) { const C = sd ? 0xff4a5a : 0x3a8aff, A = A_(TA, { tSd: sd + 1 });
      t.push(cyl(0.83, 0.71, 0.3, 0, 2.05, 0, C, A, 18, true), bx(0.2, 0.7, 0.04, -0.15, 1.62, 0.78, C, A, 0, 0, 0.25), bx(0.2, 0.7, 0.04, 0.15, 1.62, 0.78, C, A, 0, 0, -0.25)); } // 편 색 리본
    t.push(sph(0.22, 0, 2.05, 0.84, 1, 1, 0.5, 0xfff0a0, A_(TA, { tGl: 1.2 }), 8, 5));
    for (let j = 0; j < 5; j++) { const a = j * 1.2566; t.push(cone(0.2, 0.55, Math.sin(a) * 0.3, 4.0 + Math.cos(a) * 0.3, 0, 0xfff07a, { tSt: 1, tGl: 1.4 }, 0, 0, -a, 4)); } // 별
    t.push(sph(0.26, 0, 4.0, 0, 1, 1, 0.55, 0xfff07a, { tSt: 1, tGl: 1.4 }, 8, 5), sph(0.035, -0.08, 4.04, 0.14, 1, 1, 1, BK, { tSt: 1 }, 4, 3), sph(0.035, 0.08, 4.04, 0.14, 1, 1, 1, BK, { tSt: 1 }, 4, 3));
    t.push(torus(0.07, 0.015, 0, 3.95, 0.14, BK, { tSt: 1 }, 0, 0, Math.PI, Math.PI, 6));
    // 왕관 (가운데 y=5.5)
    const CW = { tCr: 1 };
    t.push(cyl(0.78, 0.7, 0.5, 0, 5.5, 0, GO, A_(CW, { tGl: 0.4 }), 18, true), sph(0.62, 0, 5.55, 0, 1, 0.55, 1, 0xc83a5a, CW, 12, 6), torus(0.75, 0.06, 0, 5.27, 0, 0xfff0a0, CW, Math.PI / 2, 0, 0, Math.PI * 2, 18));
    for (let j = 0; j < 7; j++) { const a = j * 0.8976; t.push(cone(0.17, 0.5, Math.cos(a) * 0.76, 5.98, Math.sin(a) * 0.76, GO, CW, 0, 0, 0, 5), sph(0.09, Math.cos(a) * 0.76, 6.26, Math.sin(a) * 0.76, 1, 1, 1, 0xfff0a0, A_(CW, { tGl: 1.3 }), 6, 4), sph(0.1, Math.cos(a + 0.45) * 0.79, 5.5, Math.sin(a + 0.45) * 0.79, 1, 1, 0.6, RB[j], A_(CW, { tGl: 1.1 }), 6, 4)); }
    for (let j = 0; j < 12; j++) { const a = j * 0.5236; t.push(beam([Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], [Math.cos(a) * 4.2, 1.2 + (j % 2) * 0.8, Math.sin(a) * 4.2], 0.07, j % 2 ? 0xfff6c0 : 0xffe07a, { tRy: 1, tGl: 2.4 })); } // 빛살
    for (let j = 1; j <= 10; j++) t.push(cone(0.08, 0.3, 0, 0, 0, [WH, 0xfff07a, 0xbff4ff, 0xffc0e0][j % 4], { tSk: j, tGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    for (let j = 1; j <= 60; j++) t.push(bx(0.2, 0.02, 0.13, 0, 0, 0, [RB[j % 7], 0xffffff, 0xffb0d0][j % 3 === 0 ? 0 : j % 3], { tCf: j, tGl: 0.6 })); // 꽃가루
    const tm = withU(animLambert('jollytrophy', `uniform float uSide; attribute float tGl, tT, tSd, tSt, tCr, tRy, tSk, tCf; varying float vGl; ${ROT}
      float hs(float n){ return fract(sin(n * 12.9898) * 43758.5453); }`, 'vGl = tGl;', `
        float bob = 0.18 * sin(uTime * 1.4);
        if (tSd > 0.5) transformed *= 1.0 - step(0.5, abs(tSd - 1.0 - uSide));
        if (tT > 0.5 || tSd > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.4); transformed.y += bob; }
        if (tSt > 0.5) { vec3 p = transformed - vec3(0.0, 4.0, 0.0); p.xz = rot(p.xz, uTime * 1.6); p *= 1.0 + 0.12 * sin(uTime * 4.0); transformed = p + vec3(0.0, 4.0 + bob * 1.2, 0.0); }
        if (tCr > 0.5) { vec3 p = transformed - vec3(0.0, 5.5, 0.0); p.xz = rot(p.xz, -uTime * 0.9); p.xy = rot(p.xy, 0.12 * sin(uTime * 1.1)); transformed = p + vec3(0.0, 5.7 + 0.3 * sin(uTime * 1.9), 0.0); }
        if (tRy > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.25); transformed *= 0.85 + 0.15 * sin(uTime * 2.0); transformed.y += 2.4 + bob; }
        if (tSk > 0.5) { float ph = fract(uTime * 0.45 + tSk * 0.13), a = tSk * 0.63 + uTime * 0.3; transformed.xy = rot(transformed.xy, uTime * 3.0 + tSk); transformed *= sin(ph * 3.1416) * 1.6; transformed += vec3(cos(a) * 1.9, 0.6 + ph * 5.5, sin(a) * 1.9); }
        if (tCf > 0.5) { float ph = fract(uTime * 0.11 + hs(tCf)), a = hs(tCf + 3.0) * 6.2832 + uTime * 0.2, r = 1.2 + hs(tCf + 7.0) * 5.0;
          transformed.xy = rot(transformed.xy, uTime * (2.0 + hs(tCf) * 3.0) + tCf); transformed.yz = rot(transformed.yz, uTime * 2.5 + tCf);
          transformed += vec3(cos(a) * r + sin(uTime * 2.0 + tCf) * 0.4, 7.5 - ph * 13.0, sin(a) * r); }`, GLOW, THREE.DoubleSide), { uSide });
    tro = noSlim(new THREE.Mesh(merge(t, ['tGl', 'tT', 'tSd', 'tSt', 'tCr', 'tRy', 'tSk', 'tCf']), tm)); scene.add(tro);

    // ---------- 🐧 펭귄 물미끄럼틀 (모래가 0, +z 가 물 쪽) ----------
    const p = [], RK = 0xd8c8a8, RK2 = 0xc0ae8a;
    p.push(cyl(0.95, 1.25, 3.5, 0, 1.35, -1.8, RK, null, 12), cyl(1.05, 1.05, 0.18, 0, 3.12, -1.8, 0xe8a85a, null, 14), torus(1.05, 0.05, 0, 3.6, -1.8, 0xffffff, null, Math.PI / 2, 0, 0, Math.PI * 2, 16));
    for (let j = 0; j < 6; j++) { const a = j * 1.047; p.push(cyl(0.04, 0.04, 0.5, Math.cos(a) * 1.05, 3.37, -1.8 + Math.sin(a) * 1.05, 0xffffff, null, 5)); }
    for (let j = 0; j < 7; j++) p.push(sph(0.35, Math.cos(j * 0.9) * 1.05, 0.4 + (j % 3) * 0.9, -1.8 + Math.sin(j * 0.9) * 1.05, 1, 0.6, 1, j % 2 ? RK2 : 0xe8dcc0, null, 7, 5)); // 울퉁 바위
    for (let i = 0; i < 6; i++) p.push(bx(0.34, (i + 1) * 0.52, 0.85, -1.6 + i * 0.3, (i + 1) * 0.26 - 0.1, -2.2, i % 2 ? RK2 : RK)); // 돌계단
    // 무지개 미끄럼 (반원 통)
    const SP = s => new THREE.Vector3(0.9 * Math.sin(s * Math.PI), 3.15 * Math.pow(1 - s, 1.5), -1.25 + 6.0 * s);
    for (let j = 0; j < 14; j++) { const a = SP(j / 14), c = SP((j + 1) / 14), d = c.clone().sub(a), L = d.length() + 0.04;
      const g = new THREE.CylinderGeometry(0.48, 0.48, L, 9, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
      p.push({ g, m, c: RB[j % 7], a: { pGl: 0.25 } });
      p.push({ g: new THREE.BoxGeometry(0.3, 0.03, L * 0.9), m: m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.44, 0)), c: 0x8ad8ff, a: { pLn: j + 1, pGl: 0.6 } }); // 흐르는 물
      if (j % 3 === 1) { const h = a.y; p.push(cyl(0.07, 0.07, h + 0.3, a.x, h / 2 - 0.4, a.z, 0xffffff, null, 6)); } } // 받침 기둥
    // 파라솔 · 양동이
    p.push(cyl(0.04, 0.04, 2.2, 1.9, 1.0, -0.5, WH, null, 6));
    for (let j = 0; j < 8; j++) p.push(cyl(0.02, 1.0, 0.45, 1.9, 2.2, -0.5, j % 2 ? 0xff6a8a : WH, null, 1, true, j * 0.785, 0.785));
    p.push(cyl(0.25, 0.2, 0.35, 1.5, 0.17, 0.6, 0x3aa0ff, null, 10), sph(0.08, 1.45, 0.38, 0.6, 1.8, 0.6, 0.8, 0xffa84a, null, 5, 4), sph(0.08, 1.58, 0.4, 0.62, 1.8, 0.6, 0.8, 0x8ad8ff, null, 5, 4));
    // 펭귄 (+z 앞, 발이 0)
    const penguin = k => { const A = { pK: k }, q = [], NV = 0x2a3448;
      q.push(sph(0.22, 0, 0.32, 0, 1, 1.25, 0.9, NV, A, 10, 7), sph(0.17, 0, 0.3, 0.07, 1, 1.15, 0.8, WH, A, 9, 6)); // 몸 · 하얀 배
      q.push(sph(0.15, 0, 0.66, 0, 1, 0.95, 1, NV, A, 9, 6), sph(0.11, 0, 0.64, 0.06, 1.05, 0.85, 0.8, WH, A, 8, 5)); // 머리 · 얼굴
      q.push(cone(0.05, 0.12, 0, 0.62, 0.19, 0xffa82a, A, Math.PI / 2, 0, 0, 5)); // 부리
      for (const s of [-1, 1]) { q.push(sph(0.025, s * 0.055, 0.69, 0.14, 0.8, 1, 0.6, BK, A, 4, 3), sph(0.022, s * 0.09, 0.62, 0.13, 0.6, 0.5, 0.5, PK, A, 4, 3));
        q.push(sph(0.1, s * 0.22, 0.36, 0, 0.35, 1.2, 0.7, NV, A_(A, { pWg: s }), 6, 4), bx(0.09, 0.04, 0.13, s * 0.08, 0.02, 0.06, 0xffa82a, A_(A, { pFt: s }))); } // 날개 · 발
      const acc = [[0xff4a5a, 'scarf'], [0x3aa0ff, 'hat'], [0xffe05a, 'ring'], [0x6ad06a, 'scarf']][k - 1];
      if (acc[1] === 'scarf') q.push(torus(0.15, 0.04, 0, 0.52, 0, acc[0], A, Math.PI / 2, 0, 0, Math.PI * 2, 10));
      if (acc[1] === 'hat') q.push(cyl(0.11, 0.13, 0.08, 0, 0.8, 0, acc[0], A, 10), sph(0.05, 0, 0.88, 0, 1, 1, 1, WH, A, 5, 4));
      if (acc[1] === 'ring') q.push(torus(0.28, 0.07, 0, 0.3, 0, acc[0], A_(A, { pRg2: 1 }), Math.PI / 2, 0, 0, Math.PI * 2, 12)); // 튜브
      return q; };
    for (let k = 1; k <= 4; k++) p.push(...sc(penguin(k), k === 3 ? 1.05 : 1.4));
    for (let k = 1; k <= 4; k++) for (let j = 1; j <= 7; j++) p.push(sph(0.08, 0, 0, 0, 1, 1.4, 1, j % 2 ? 0xdff4ff : WH, { pK2: k, pSp: j, pGl: 1.0 }, 4, 3)); // 첨벙
    for (let k = 1; k <= 4; k++) p.push(torus(0.5, 0.03, 0, 0, 0, 0xeef8ff, { pK2: k, pRg: 1, pGl: 0.8 }, Math.PI / 2, 0, 0, Math.PI * 2, 16)); // 물결
    const pm = withU(animLambert('jollypeng', `uniform float uWl; attribute float pGl, pLn, pK, pWg, pFt, pRg2, pK2, pSp, pRg; varying float vGl; ${ROT}
      vec3 SP(float s){ return vec3(0.9 * sin(s * 3.1416), 3.15 * pow(1.0 - s, 1.5), -1.25 + 6.0 * s); }
      const vec3 PA = vec3(-1.6, 0.0, 1.6), PB = vec3(-1.6, 0.0, -1.5), PC = vec3(-0.1, 3.15, -2.2), PD = vec3(0.0, 3.15, -1.4);
      // 0~2 걷기 A→B, 2~4 계단 B→C, 4~5 꼭대기 파닥, 5~6.4 미끄럼, 6.4~9.6 헤엄 E→F, 9.6~11 걸어 나오기 F→A
      float cy(float k){ return mod(uTime + (k - 1.0) * 2.75, 11.0); }
      vec3 ppos(float c){ vec3 E = SP(1.0) + vec3(0.0, -0.2, 0.4), F = vec3(-1.6, uWl - 0.1, 3.2);
        if (c < 2.0) return mix(PA, PB, c / 2.0) + vec3(0.0, abs(sin(c * 7.0)) * 0.05, 0.0);
        if (c < 4.0) { float f = (c - 2.0) / 2.0, st = floor(f * 6.0) / 6.0, ff = fract(f * 6.0); vec3 a = mix(PB, PC, st), b = mix(PB, PC, st + 1.0 / 6.0); return mix(a, b, ff) + vec3(0.0, sin(ff * 3.1416) * 0.28, 0.0); }
        if (c < 5.0) return mix(PC, PD, smoothstep(4.0, 4.6, c));
        if (c < 6.4) { float s = (c - 5.0) / 1.4; s = s * s; return SP(s) + vec3(0.0, 0.05, 0.0); }
        if (c < 9.6) { float f = (c - 6.4) / 3.2; vec3 E2 = vec3(E.x, uWl - 0.1, E.z); return mix(E2, F, f) + vec3(sin(f * 6.0) * 0.3, 0.04 * sin(uTime * 4.0), 0.0); }
        float f = (c - 9.6) / 1.4; return mix(F, PA, f) + vec3(0.0, max(0.0, sin(f * 3.1416)) * 0.15 + (1.0 - f) * 0.0, 0.0); }`,
      'vGl = pGl;', `
        if (pLn > 0.5) vGl = 0.4 + 0.9 * pow(0.5 + 0.5 * sin(uTime * 7.0 - pLn * 0.9), 4.0);
        if (pK > 0.5) { vec3 q = transformed; float c = cy(pK); vec3 P = ppos(c), N = ppos(mod(c + 0.08, 11.0)); vec2 d = N.xz - P.xz; d = length(d) > 0.001 ? normalize(d) : vec2(0.0, 1.0);
          bool lie = c > 5.0 && c < 9.6, top = c > 4.0 && c < 5.0, walk = !lie && !top;
          if (pWg != 0.0) { float fl = top ? 1.1 * abs(sin(uTime * 16.0)) : lie ? 1.3 : 0.25 * sin(uTime * 8.0); vec2 r = rot(vec2(q.x - pWg * 0.2, q.y - 0.45), pWg * fl); q.x = r.x + pWg * 0.2; q.y = r.y + 0.45; }
          if (pFt != 0.0 && walk) q.z += sin(uTime * 12.0 + pFt * 1.57) * 0.05;
          if (walk) q.xy = rot(q.xy, 0.12 * sin(uTime * 12.0));
          if (lie) { q.y -= 0.3; q.yz = rot(q.yz, 1.5708); q.y += 0.18; }
          q = vec3(q.x * d.y + q.z * d.x, q.y, -q.x * d.x + q.z * d.y);
          if (pRg2 > 0.5 && lie) transformed = q * 0.0; else transformed = q + P; }
        if (pSp > 0.5) { float c = cy(pK2), s = (c - 6.3) / 0.7, on = step(0.0, s) * step(s, 1.0), a = pSp * 0.9 + pK2; vec3 E = SP(1.0) + vec3(0.0, 0.0, 0.4); E.y = uWl;
          transformed *= on * (1.0 - s * 0.6); transformed += E + vec3(cos(a) * s * 0.8, sin(s * 3.1416) * 1.0, sin(a) * s * 0.8); }
        if (pRg > 0.5) { float c = cy(pK2), s = clamp((c - 6.3) / 1.6, 0.0, 1.0), on = step(6.3, c) * step(c, 7.9); vec3 E = SP(1.0) + vec3(0.0, 0.0, 0.4); E.y = uWl + 0.03;
          transformed.xz *= 0.6 + s * 2.0; transformed *= on * (1.0 - s); transformed += E; vGl = 0.8 * (1.0 - s); }`, GLOW, THREE.DoubleSide), { uWl });
    pen = noSlim(new THREE.Mesh(merge(p, ['pGl', 'pLn', 'pK', 'pWg', 'pFt', 'pRg2', 'pK2', 'pSp', 'pRg']), pm)); scene.add(pen);

    // ---------- 🐐 산양 가족 (가운데가 0, 땅이 0) ----------
    const g = [], PH = [1.0, 2.0, 3.0, 2.2, 1.4], ST = 0x9a9aa4, ST2 = 0x7e7e8a;
    PH.forEach((h, i) => { const a = i * 1.2566, x = Math.cos(a) * 2.7, z = Math.sin(a) * 2.7;
      g.push(cyl(0.62, 0.9, h + 2, x, h / 2 - 1, z, i % 2 ? ST : ST2, null, 8), sph(0.66, x, h, z, 1, 0.28, 1, 0x6ab04a, null, 9, 5)); // 바위 기둥 · 이끼
      for (let j = 0; j < 3; j++) g.push(sph(0.25, x + Math.cos(j * 2.1 + i) * 0.7, h * (0.3 + j * 0.2), z + Math.sin(j * 2.1 + i) * 0.7, 1, 0.7, 1, j % 2 ? ST : 0xb4b4bc, null, 6, 4));
      for (let j = 0; j < 2; j++) { const fx = x + Math.cos(j * 3 + i) * 0.45, fz = z + Math.sin(j * 3 + i) * 0.45; for (let l = 0; l < 5; l++) g.push(sph(0.05, fx + Math.cos(l * 1.257) * 0.06, h + 0.2, fz + Math.sin(l * 1.257) * 0.06, 1, 0.4, 1, WH)); g.push(sph(0.035, fx, h + 0.22, fz, 1, 1, 1, 0xffd23a)); } }); // 에델바이스
    const goatP = (k, kind) => { const A = { gK: k }, q = [], WO = kind === 'dad' ? 0xf4ece0 : 0xfffaf2, HN = 0xb0885a;
      q.push(sph(0.28, 0, 0.55, 0, 1.45, 0.92, 0.95, WO, A, 10, 7)); // 몸
      for (const [x, s] of [[0.24, 1], [0.24, -1], [-0.24, 1], [-0.24, -1]]) q.push(cyl(0.05, 0.045, 0.42, x, 0.22, s * 0.12, 0xe0d4c0, A_(A, { gLg: x > 0 ? 1 : -1 }), 5), cyl(0.055, 0.055, 0.06, x, 0.03, s * 0.12, 0x4a3a2a, A_(A, { gLg: x > 0 ? 1 : -1 }), 5));
      q.push(sph(0.1, 0.33, 0.72, 0, 1, 1.2, 0.9, WO, A, 7, 5), sph(0.15, 0.45, 0.86, 0, 1.25, 0.95, 0.85, WO, A, 9, 6), sph(0.07, 0.6, 0.8, 0, 1.1, 0.9, 1, 0xffd8d0, A, 6, 4)); // 목 · 머리 · 주둥이
      for (const s of [-1, 1]) { q.push(sph(0.025, 0.55, 0.9, s * 0.08, 0.7, 1, 0.8, BK, A, 4, 3), sph(0.024, 0.53, 0.82, s * 0.1, 0.5, 0.6, 1, PK, A, 4, 3), sph(0.06, 0.4, 0.92, s * 0.16, 0.6, 0.35, 1.5, WO, A, 5, 4)); // 눈 · 볼 · 귀
        if (kind === 'dad') q.push(torus(0.12, 0.035, 0.36, 1.03, s * 0.1, HN, A, 0, s * 0.2, 0, Math.PI * 1.4, 10));
        else if (kind === 'mom') q.push(cone(0.03, 0.14, 0.42, 1.04, s * 0.06, HN, A, 0, 0, 0.4, 5)); }
      if (kind !== 'baby') q.push(cone(0.04, 0.12, 0.58, 0.68, 0, 0xe8dccc, A, Math.PI, 0, 0, 5)); // 수염
      q.push(torus(0.12, 0.025, 0.34, 0.66, 0, 0xff4a5a, A, 0, Math.PI / 2, 0.6, Math.PI * 2, 10), sph(0.055, 0.42, 0.56, 0, 1, 1, 1, GD, A_(A, { gBl: 1, gGl: 0.8 }), 6, 4)); // 목걸이 · 방울
      q.push(sph(0.05, -0.42, 0.66, 0, 1, 1.4, 1, WO, A_(A, { gTl: 1 }), 5, 4)); // 꼬리
      return q; };
    g.push(...sc(goatP(1, 'dad'), 1.3), ...sc(goatP(2, 'baby'), 0.85), ...sc(goatP(3, 'mom'), 1.15));
    for (let k = 1; k <= 3; k++) for (let j = 1; j <= 5; j++) g.push(sph(0.09, 0, 0, 0, 1, 0.8, 1, 0xd8d0c0, { gK2: k, gDs: j, gGl: 0.3 }, 4, 3)); // 착지 먼지
    const gm = animLambert('jollygoat', `attribute float gGl, gK, gLg, gBl, gTl, gK2, gDs; varying float vGl; ${ROT}
      vec3 pil(float i){ i = mod(i, 5.0); float h = i < 0.5 ? 1.0 : i < 1.5 ? 2.0 : i < 2.5 ? 3.0 : i < 3.5 ? 2.2 : 1.4; float a = i * 1.2566; return vec3(cos(a) * 2.7, h + 0.06, sin(a) * 2.7); }
      float gt(float k){ return uTime / 1.9 + (k - 1.0) * 2.0 + (k - 1.0) * 0.07; }`,
      'vGl = gGl;', `
        if (gK > 0.5) { vec3 q = transformed; float T = gt(gK), n = floor(T), f = fract(T); vec3 A = pil(n), B = pil(n + 1.0); float j = smoothstep(0.62, 1.0, f);
          vec3 P = mix(A, B, j) + vec3(0.0, sin(j * 3.1416) * (0.7 + abs(B.y - A.y) * 0.5), 0.0); vec2 d = normalize(B.xz - A.xz);
          bool air = f > 0.62;
          if (gLg != 0.0) { if (air) q.x += gLg * 0.08 * clamp((0.42 - q.y) / 0.42, 0.0, 1.0); }
          if (!air && q.x > 0.25) { float gr = smoothstep(0.1, 0.25, f) * (1.0 - smoothstep(0.45, 0.6, f)); vec2 r = rot(vec2(q.x - 0.3, q.y - 0.7), -0.7 * gr * (gK == 2.0 ? 0.0 : 1.0)); q.x = r.x + 0.3; q.y = r.y + 0.7; }
          if (gTl > 0.5) q.z += 0.05 * sin(uTime * 12.0);
          if (air) q.xy = rot(q.xy, (B.y - A.y) * 0.25 * cos(j * 3.1416));
          if (gBl > 0.5) vGl = 0.6 + 1.6 * max(0.0, sin(uTime * 9.0 + gK));
          float sq = air ? 1.0 : 1.0 - 0.08 * exp(-f * 18.0); q.y *= sq;
          transformed = vec3(q.x * d.x - q.z * d.y, q.y, q.x * d.y + q.z * d.x) + P; }
        if (gDs > 0.5) { float T = gt(gK2), f = fract(T); vec3 P = pil(floor(T)); float s = clamp(f / 0.35, 0.0, 1.0), a = gDs * 1.2566 + gK2;
          transformed *= (1.0 - s) * step(f, 0.35); transformed += P + vec3(cos(a) * (0.2 + s * 0.5), 0.05 + s * 0.2, sin(a) * (0.2 + s * 0.5)); }`, GLOW, THREE.DoubleSide);
    goat = noSlim(new THREE.Mesh(merge(g, ['gGl', 'gK', 'gLg', 'gBl', 'gTl', 'gK2', 'gDs']), gm)); scene.add(goat);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const blockAt = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi >= w.SX - 2 || zi >= w.SZ - 2) return [-1, 0, 0]; const g = w.topSolid(xi, zi); return [g, w.get(xi, g, zi), w.get(xi, g + 1, zi)]; };
  const ground = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g < 0 || up || !b || b === w.B.WATER || b === w.B.LEAF ? -1 : g + 1; };
  const airCol = (x, y, z, h) => { const w = W(); for (let dy = 0; dy < h; dy++) if (w.get(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; };
  const bio = (x, z) => G.Lands && G.Lands.bioAt ? G.Lands.bioAt(x, z) : -1;
  function bridgeOk(x, y, z, ux, uz) { const vx = -uz, vz = ux;
    for (const s of [-1, 1]) { for (const [a, c] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const px = x + ux * (s * 5 + a) + vx * c, pz = z + uz * (s * 5 + a) + vz * c, h = ground(px, pz); if (h < 0 || h > y + 0.5 || h < y - 2) return false; if (!airCol(px, h, pz, Math.ceil(y + 7 - h))) return false; } }
    for (let t = -4; t <= 4; t++) for (const c of [-0.7, 0, 0.7]) { const px = x + ux * t + vx * c, pz = z + uz * t + vz * c, [g] = blockAt(px, pz); if (g < 0 || g + 1 > y + 2.6) return false; if (!airCol(px, y + 2.6, pz, 4)) return false; }
    return true; }
  function findBridge(me) {
    bd.on = false; const DIRS = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
    for (let r = 9; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.17, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 4) continue; const y = ground(x, z); if (y < 0) continue;
      for (const th of DIRS) { const ux = Math.cos(th), uz = Math.sin(th);
        const ys = [ground(x + ux * 5, z + uz * 5), ground(x - ux * 5, z - uz * 5)]; if (ys[0] < 0 || ys[1] < 0) continue; const yy = Math.max(ys[0], ys[1]);
        if (!bridgeOk(x, yy, z, ux, uz)) continue;
        bd.on = true; bd.x = x; bd.y = yy; bd.z = z; brg.position.set(x, yy, z); brg.rotation.y = -th; return; } }
  }
  function findPeng(me) {
    const w = W(); pe.on = false; let best = null, dd = 1e9; const se = G.Welcome && G.Welcome._m().se;
    const sandY = (x, z) => { const [g, b, up] = blockAt(x, z); return g >= 0 && b === w.B.SAND && !up ? g + 1 : -1; };
    const wet = (x, z) => K.isWaterTop(x, z);
    for (let r = 6; r <= 46; r += 3) { for (let k = 0; k < 24; k++) { const an = k * 0.2618 + r * 0.21, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5, y = sandY(x, z); if (y < 0 || y > w.SEA + 2) continue;
      const d = Math.hypot(x - me.x, z - me.z); if (d >= dd) continue; if (se && se.on && Math.hypot(se.x - x, se.z - z) < 9) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!wet(x + dx * 4, z + dz * 4) || !wet(x + dx * 5, z + dz * 5) || !wet(x + dx * 4 - dz * 1.6, z + dz * 4 + dx * 1.6)) continue; let ok = true;
        for (const [a, c] of [[-1.7, -2.4], [0.2, -2.6], [1.0, -1.6], [-1.0, -1.2], [-1.7, 1.6], [1.9, -0.5], [0, 0.6], [0.8, 1.6]]) { const wx = x + a * dz + c * dx, wz = z - a * dx + c * dz, h = sandY(wx, wz); if (h < 0 || Math.abs(h - y) > 1) { ok = false; break; } if (!airCol(wx, h, wz, 4)) { ok = false; break; } }
        if (ok) { dd = d; best = [x, y, z, Math.atan2(dx, dz)]; break; } } } if (best) break; }
    if (!best) return; pe.on = true; [pe.x, pe.y, pe.z] = best; pen.position.set(pe.x, pe.y, pe.z); pen.rotation.y = best[3]; uWl.value = (w.SEA + 1) - pe.y;
  }
  const rocky = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g >= 0 && !up && (b === w.B.STONE || b === w.B.COBBLE) ? g + 1 : -1; };
  function findGoat(me) {
    go.on = false;
    for (let r = 8; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.23, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 1) continue; const y = rocky(x, z); if (y < 0) continue; let ok = airCol(x, y, z, 4);
      for (let i = 0; i < 5 && ok; i++) { const a = i * 1.2566; for (const rr of [2.0, 2.7, 3.4]) { const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr, h = ground(px, pz); if (h < 0 || h > y + 0.5 || h < y - 2 || !airCol(px, h, pz, Math.ceil(y + 5 - h))) { ok = false; break; } } }
      if (!ok) continue; go.on = true; go.x = x; go.y = y; go.z = z; goat.position.set(x, y, z); goat.rotation.y = an; return; }
  }
  function castleTop(w) { for (let i = 0; i < 2; i++) { const cx = (i ? w.SX - 17 : 6) + 5, cz = w.SZ / 2; let h = 0; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) h = Math.max(h, w.topSolid(cx + a, cz + b)); top[i] = h + 1; } }

  J.update = function (dt, o) {
    if (!brg) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; bd.on = pe.on = go.on = false; bT = pT = gT = yT = 0; }
    // 🏆 트로피 (전쟁 이긴 편)
    tro.visible = false;
    if (w.mode === 'war' && G.War && G.War.on) { const S = G.War.S(); let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i;
      if (ws >= 0) { yT -= dt; if (yT <= 0) { yT = 3; castleTop(w); }
        const x = (ws ? w.SX - 17 : 6) + 5.5, z = w.SZ / 2 + 0.5, y = top[ws] + 6.5;
        tro.visible = K.inView(o, x, y + 6, z, 16);
        if (tro.visible) { uSide.value = ws; tro.position.set(x, y, z); tro.rotation.y = 0; tro.scale.setScalar(2.2); tro.material.color.setScalar(Math.max(0.7, lit)); } }
      else yT = 0; }
    const cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (!cr) { brg.visible = pen.visible = goat.visible = false; return; }
    // 🦝 출렁다리 (큰 나무 숲)
    bT -= dt; if (bT <= 0) { bT = 3; if (!bd.on || Math.hypot(bd.x - me.x, bd.z - me.z) > 60) findBridge(me); }
    brg.visible = bd.on && Math.hypot(bd.x - me.x, bd.z - me.z) < 75 && K.inView(o, bd.x, bd.y + 4, bd.z, 9);
    if (brg.visible) brg.material.color.setScalar(Math.max(0.6, lit));
    // 🐧 펭귄 물미끄럼틀 (모래 물가)
    pT -= dt; if (pT <= 0) { pT = 3; if (!pe.on || Math.hypot(pe.x - me.x, pe.z - me.z) > 55) findPeng(me); }
    pen.visible = pe.on && Math.hypot(pe.x - me.x, pe.z - me.z) < 65 && K.inView(o, pe.x, pe.y + 1.5, pe.z, 6);
    if (pen.visible) { pen.material.color.setScalar(Math.max(0.6, lit)); pen.scale.setScalar(1.1); }
    // 🐐 산양 (바위산)
    gT -= dt; if (gT <= 0) { gT = 3; if (!go.on || Math.hypot(go.x - me.x, go.z - me.z) > 60) findGoat(me); }
    goat.visible = go.on && Math.hypot(go.x - me.x, go.z - me.z) < 70 && K.inView(o, go.x, go.y + 2, go.z, 5);
    if (goat.visible) { goat.material.color.setScalar(Math.max(0.6, lit)); goat.scale.setScalar(1.15); }
  };
  J._hideAll = () => { for (const m of [brg, tro, pen, goat]) if (m) m.visible = false; };
  J._m = () => ({ brg, tro, pen, goat, bd, pe, go, top });
})(window.G);
