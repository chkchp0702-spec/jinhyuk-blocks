// J-City — 숲속 커다란 나무집(밧줄 사다리·그네 타는 토끼·창문에서 빼꼼 너구리·사과 바구니, 밤엔 창문과 등불) · 손 흔드는 로봇 친구와 로봇 강아지
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 나무집 1 · 로봇 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const T = G.Treetop = {};
  const fwd = new THREE.Vector3(), W = () => G.W;
  let K, tree, bot, uWv, uHd; const bt = { wv: 0, hd: 0, r: 0 };
  let key = '', lx = 0, lz = 0;

  T.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tris = G.Parade.tri2;
    const cone = (r, h, n, x, y, z, c, a, ry) => ({ g: new THREE.CylinderGeometry(0, r, h, n, 1), m: mtx(x, y, z, 0, ry || 0, 0), c, a });
    // ---------- 🌳 나무집 (바닥 0, 앞은 +z) ----------
    const p = [], BR = 0x8a5a34, DB = 0x6a4226, PL = 0xd8a060, GD = 0xffcf3a, WH = 0xfff6e4, GR = [0x4ab84a, 0x62cc52, 0x7ada5c, 0x3aa44a];
    p.push(cyl(0.85, 1.2, 8.4, 0, 2.4, -0.4, BR, null, 9));
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.3; p.push(beam([Math.sin(a) * 0.8, 0.9, -0.4 + Math.cos(a) * 0.8], [Math.sin(a) * 2.0, -0.9, -0.4 + Math.cos(a) * 2.0], 0.5, k % 2 ? BR : DB)); } // 뿌리
    p.push(bx(0.85, 1.25, 0.2, 0, 0.62, 0.68, 0x3a2416), { g: new THREE.CylinderGeometry(0.425, 0.425, 0.2, 10, 1), m: mtx(0, 1.25, 0.68, Math.PI / 2, 0, 0), c: 0x3a2416 }, bx(0.66, 1.2, 0.1, 0, 0.6, 0.78, 0xff7a6a), sph(0.07, 0.2, 0.65, 0.86, 1, 1, 1, GD, null, 5, 4), sph(0.14, 0, 1.0, 0.82, 1, 1, 0.4, 0xfff2a0, { aGl: 1 }, 7, 5)); // 밑동 꼬마 문
    for (const [x, z] of [[2.3, 1.9], [-2.3, 1.9], [2.3, -2.2], [-2.3, -2.2]]) p.push(beam([x * 0.3, 2.9, -0.4 + z * 0.25], [x, 4.5, z - 0.2], 0.28, DB)); // 받침 가지
    p.push(cyl(3.2, 3.1, 0.26, 0, 4.6, 0, PL, null, 14), cyl(3.28, 3.28, 0.1, 0, 4.75, 0, 0xb87c44, null, 14));
    for (let k = 0; k < 14; k++) { // 난간 (앞쪽 사다리 자리는 비워요)
      const a = (k + 0.5) * 0.4488, b = a + 0.4488, r = 3.05; p.push(bx(0.13, 0.95, 0.13, Math.sin(a) * r, 5.2, Math.cos(a) * r, WH), sph(0.1, Math.sin(a) * r, 5.72, Math.cos(a) * r, 1, 1, 1, RB[k % 7], { aGl: 1, aPh: k * 1.7 }, 5, 4));
      if (k !== 13) { p.push(beam([Math.sin(a) * r, 5.55, Math.cos(a) * r], [Math.sin(b) * r, 5.55, Math.cos(b) * r], 0.1, GD), beam([Math.sin(a) * r, 5.15, Math.cos(a) * r], [Math.sin(b) * r, 5.15, Math.cos(b) * r], 0.07, WH)); }
    }
    // 집
    p.push(bx(3.5, 2.2, 2.6, 0, 5.85, 0, 0xffe2b0)); for (const y of [5.15, 5.75, 6.35]) p.push(bx(3.56, 0.06, 2.66, 0, y, 0, 0xe8bc80));
    for (const x of [-1.75, 1.75]) for (const z of [-1.3, 1.3]) p.push(bx(0.24, 2.3, 0.24, x, 5.88, z, BR));
    p.push(tris([-1.75, 6.9, 1.28, 1.75, 6.9, 1.28, 0, 8.25, 1.28, 1.75, 6.9, -1.28, -1.75, 6.9, -1.28, 0, 8.25, -1.28], 0xffe2b0));
    for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) p.push(bx(0.72, 0.16, 3.5, s * (0.28 + k * 0.6), 8.36 - k * 0.46, 0, k % 2 ? 0xff8a5a : 0xf0583a, null, 0, 0, -s * 0.655)); p.push(beam([s * 2.3, 6.72, 1.76], [0, 8.5, 1.76], 0.13, WH), beam([s * 2.3, 6.72, -1.76], [0, 8.5, -1.76], 0.13, WH)); }
    p.push({ g: new THREE.CylinderGeometry(0.34, 0.34, 0.08, 12, 1), m: mtx(0, 7.4, 1.32, Math.PI / 2, 0, 0), c: WH }, { g: new THREE.CylinderGeometry(0.26, 0.26, 0.1, 12, 1), m: mtx(0, 7.4, 1.33, Math.PI / 2, 0, 0), c: 0xffe88a, a: { aGl: 1 } }); // 동그란 다락 창
    p.push(bx(0.8, 1.5, 0.1, -0.85, 5.5, 1.33, 0x4a9ad8), bx(0.94, 0.1, 0.14, -0.85, 6.3, 1.34, WH), sph(0.06, -0.6, 5.45, 1.42, 1, 1, 1, GD, null, 5, 4)); // 문
    p.push(bx(1.2, 1.05, 0.06, 0.75, 5.95, 1.32, 0xffe88a, { aGl: 1 }), bx(1.4, 0.12, 0.34, 0.75, 5.36, 1.44, WH), bx(1.36, 0.12, 0.14, 0.75, 6.52, 1.36, WH), bx(0.11, 1.15, 0.12, 0.09, 5.95, 1.36, WH), bx(0.11, 1.15, 0.12, 1.41, 5.95, 1.36, WH));
    for (let k = 0; k < 5; k++) p.push(sph(0.13, 0.22 + k * 0.27, 5.5, 1.52, 1, 1, 1, [0xff6a8a, 0xffd83a, 0xff9ad0, 0xffffff, 0xff8a3a][k], null, 5, 4)); // 창가 꽃
    for (const s of [-1, 1]) p.push(bx(0.06, 0.95, 1.05, s * 1.77, 5.95, 0, 0xffe88a, { aGl: 1 }), bx(0.1, 0.08, 1.2, s * 1.78, 5.95, 0, WH), bx(0.1, 1.1, 0.08, s * 1.78, 5.95, 0, WH));
    { // 너구리: 창문에서 빼꼼
      const R = { aPk: 1, aGl: 0.2 }, GY = 0x9a94a4, DK = 0x3a3444, q = [sph(0.36, 0, 0, 0, 1.12, 0.9, 0.7, GY, R, 10, 7), sph(0.2, 0, -0.1, 0.2, 1.1, 0.75, 0.8, 0xffffff, R, 8, 6), sph(0.065, 0, -0.05, 0.37, 1.2, 0.8, 0.8, DK, R, 5, 4)];
      for (const s of [-1, 1]) q.push(sph(0.15, s * 0.17, 0.06, 0.19, 1.25, 0.85, 0.5, DK, R, 7, 5), sph(0.065, s * 0.15, 0.08, 0.265, 1, 1.1, 0.6, 0xffffff, R, 6, 5), sph(0.038, s * 0.14, 0.08, 0.3, 1, 1.2, 0.5, 0x101018, R, 5, 4), sph(0.13, s * 0.27, 0.3, 0, 1, 1, 0.5, DK, R, 6, 5), sph(0.1, s * 0.34, -0.34, 0.2, 1, 0.8, 1, DK, R, 5, 4));
      p.push(...place(q, mtx(0.75, 5.86, 1.5)));
    }
    // 풍성한 잎 (살랑)
    [[0, 10.5, -1.0, 2.5, 1], [-2.6, 9.0, -1.3, 2.0, 0], [2.6, 9.1, -1.2, 2.0, 3], [-1.3, 9.9, 0.7, 1.6, 2], [1.5, 10.0, 0.6, 1.7, 1], [0, 8.8, -2.8, 2.1, 3], [-3.6, 7.6, -1.7, 1.35, 1], [3.6, 7.7, -1.8, 1.35, 2], [0.2, 12.2, -0.8, 1.6, 2], [2.9, 4.1, -2.4, 1.0, 1], [-2.9, 4.0, -2.4, 0.95, 2]].forEach(([x, y, z, r, c], i) => p.push(sph(r, x, y, z, 1.1, 0.82, 1.05, GR[c], { aSw: 1 + i * 0.6 }, 9, 7)));
    p.push(beam([0.4, 6.4, -1], [3.2, 7.6, -1.6], 0.4, BR), beam([-0.4, 6.2, -1], [-3.9, 7.4, 0.3], 0.42, BR), beam([0, 6, -0.6], [0, 9.5, -0.9], 1.0, BR));
    for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 8.3 + (k % 5) * 0.75, r = 3.1 - (k % 5) * 0.35; p.push(sph(0.2, Math.sin(a) * r, y, -0.7 + Math.cos(a) * (r * 0.85), 1, 0.95, 1, k % 3 ? 0xff4a4a : 0xff9ad0, { aSw: 1 + k, aGl: 0.3 }, 6, 5)); } // 사과·꽃
    // 밧줄 사다리 (앞)
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.push(beam([s * 0.36, 4.6 - k * 1.15, 3.25 + k * 0.1], [s * 0.36, 3.45 - k * 1.15, 3.35 + k * 0.1], 0.08, 0xf0dca8, { aLd: 1 }));
    for (let k = 0; k < 9; k++) p.push(bx(0.86, 0.1, 0.14, 0, 4.3 - k * 0.5, 3.28 + k * 0.045, k % 2 ? 0xd8a060 : 0xe8b878, { aLd: 1 }));
    // 그네 (왼쪽 가지, 축 y 7.2) · 토끼
    { const S = { aSg: 1 }; for (const z of [-0.12, 0.72]) p.push(beam([-3.75, 7.2, z], [-3.75, 2.0, z], 0.06, 0xf0dca8, S)); p.push(bx(0.5, 0.1, 1.05, -3.75, 1.98, 0.3, 0xff6a8a, S), ...place(scaleM(K.buddy('bunny', { aSg: 1 }), 1.05), mtx(-3.75, 2.03, 0.3, 0, -Math.PI / 2, 0))); p.push(beam([-3.75, 7.3, -0.4], [-3.75, 7.3, 1.0], 0.3, BR)); }
    // 도르래 바구니 (오른쪽)
    { const B = { aBk: 1 }; p.push(beam([2.9, 5.6, 1.2], [4.0, 6.5, 1.5], 0.16, DB), sph(0.16, 4.0, 6.45, 1.5, 1, 1, 0.5, GD, null, 8, 6), bx(0.05, 1, 0.05, 4.0, 5.9, 1.5, 0xf0dca8, { aRp: 1 }), cyl(0.42, 0.3, 0.46, 4.0, 0, 1.5, 0xc88a4a, B, 9), { g: new THREE.TorusGeometry(0.4, 0.035, 4, 10, Math.PI), m: mtx(4.0, 0.2, 1.5), c: DB, a: B }); for (let k = 0; k < 5; k++) p.push(sph(0.16, 4.0 + Math.sin(k * 1.257) * 0.2, 0.26, 1.5 + Math.cos(k * 1.257) * 0.2, 1, 1, 1, k % 2 ? 0xffc83a : 0xff4a4a, B, 6, 5)); }
    // 매달린 등불
    for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.52, x = Math.sin(a) * 2.75, z = Math.cos(a) * 2.75, c = [0xffe07a, 0xff9ad0, 0x9af0ff][k % 3]; p.push(bx(0.04, 0.6, 0.04, x, 4.2, z, DB, { aLn: 1 + k }), sph(0.24, x, 3.78, z, 1, 1.15, 1, c, { aLn: 1 + k, aGl: 1.4, aPh: k * 2 }, 8, 6), cyl(0.13, 0.13, 0.07, x, 4.06, z, DB, { aLn: 1 + k }, 6)); }
    p.push(bx(0.07, 1.5, 0.07, 1.2, 8.5, 0.9, WH), tris([1.22, 9.2, 0.9, 1.22, 8.6, 0.9, 2.2, 8.92, 0.9], 0x3a9aff, { aFg: 1 }));
    p.push(beam([-2.2, 5.2, 1.5], [-2.75, 5.75, 2.1], 0.22, 0x4a6ad8), beam([-2.0, 4.75, 1.35], [-2.35, 5.35, 1.65], 0.08, DB), sph(0.15, -2.8, 5.8, 2.15, 1, 1, 1, 0xbff0ff, { aGl: 1 }, 6, 5)); // 망원경
    const tm = animLambert('treehouse', 'attribute float aGl, aPh, aSw, aLd, aSg, aBk, aRp, aLn, aPk, aFg; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        if (aSw > 0.5) { transformed.x += sin(uTime * 1.1 + aSw) * 0.09; transformed.y += sin(uTime * 1.5 + aSw * 2.0) * 0.05; }
        if (aLd > 0.5) transformed.x += (4.6 - transformed.y) * sin(uTime * 1.3) * 0.03;
        if (aSg > 0.5) { float a = sin(uTime * 1.7) * 0.42, c = cos(a), s = sin(a); vec2 r = vec2(transformed.x + 3.75, transformed.y - 7.2); transformed.x = -3.75 + r.x * c - r.y * s; transformed.y = 7.2 + r.x * s + r.y * c; }
        { float by = 2.9 + sin(uTime * 0.5) * 2.1; if (aBk > 0.5) transformed.y += by; if (aRp > 0.5) transformed.y = transformed.y > 5.9 ? 6.4 : by + 0.55; }
        if (aLn > 0.5) { float h = 4.5 - transformed.y; transformed.x += h * sin(uTime * 1.6 + aLn * 1.3) * 0.14; transformed.z += h * cos(uTime * 1.2 + aLn) * 0.1; }
        if (aPk > 0.5) { float t = fract(uTime * 0.09), h = smoothstep(0.05, 0.1, t) * (1.0 - smoothstep(0.8, 0.86, t)); transformed.x += sin(uTime * 1.4) * 0.14 * h; transformed.y -= (1.0 - h) * 0.75; transformed.z -= (1.0 - h) * 0.55; }
        if (aFg > 0.5) transformed.z += sin(uTime * 6.0 - transformed.x * 3.5) * 0.14 * (transformed.x - 1.22);`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 1.0) * 0.16 + uNight * (0.2 + vGl * (0.75 + 0.15 * sin(uTime * 2.6 + vPh))));']);
    // 휴대폰 속성 한도(16칸): 위치·법선·색 3 + 10 = 13 → 괜찮아요
    tree = new THREE.Mesh(merge(p, ['aGl', 'aPh', 'aSw', 'aLd', 'aSg', 'aBk', 'aRp', 'aLn', 'aPk', 'aFg']), tm); tree.frustumCulled = false; tree.visible = false; scene.add(tree);

    // ---------- 🤖 로봇 친구 (+z 앞, 키 2.6) ----------
    const r = [], BL = 0x4ab4f4, SV = 0xe4ecf4, DG = 0x4a5468, CY = 0x6affea, H = { aHd: 1 };
    r.push(cyl(1.15, 1.25, 0.16, 0, 0.04, 0, 0xffd23a, null, 8), cyl(1.0, 1.0, 0.06, 0, 0.14, 0, DG, null, 8)); for (let k = 0; k < 8; k++) r.push(sph(0.07, Math.sin(k * 0.785) * 1.08, 0.14, Math.cos(k * 0.785) * 1.08, 1, 0.6, 1, RB[k % 7], { aGl: 1.4, aPh: k * 0.8 }, 5, 4)); // 충전판
    for (const s of [-1, 1]) r.push(cyl(0.13, 0.13, 0.34, s * 0.26, 0.5, 0, DG, null, 8), sph(0.26, s * 0.27, 0.28, 0.08, 1, 0.65, 1.35, 0xff8a3a, null, 9, 6)); // 다리·발
    const B = { aBd: 1 }; r.push(sph(0.62, 0, 1.08, 0, 1, 0.92, 0.85, BL, B, 12, 9), cyl(0.6, 0.6, 0.1, 0, 1.06, 0, SV, B, 14), bx(0.5, 0.42, 0.1, 0, 1.2, 0.5, SV, B));
    { const v = [], P = []; for (let k = 0; k <= 12; k++) { const t = k / 12 * 6.2832; P.push([0.0105 * 16 * Math.sin(t) ** 3, 0.0105 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } for (let k = 0; k < 12; k++) v.push(0, 0, 0.05, P[k + 1][0], P[k + 1][1], 0.02, P[k][0], P[k][1], 0.02);
      r.push(place([tris(v, 0xff4a7a, { aBd: 1, aGl: 1.4, aPh: 1 })], mtx(0, 1.21, 0.545))[0]);
      for (let k = 0; k < 4; k++) r.push(tris(v.map(q => q * 1.3), [0xff5a8a, 0xff9ac0][k % 2], { aHt: 1 + k / 4, aGl: 1 })); } // 가슴 하트 · 날아가는 하트
    // 머리 (축 0,1.6,0)
    r.push(cyl(0.16, 0.16, 0.2, 0, 1.64, 0, DG, B, 8), bx(1.14, 0.8, 0.8, 0, 2.1, 0, SV, H), bx(1.02, 0.92, 0.7, 0, 2.1, 0, SV, H), bx(0.94, 0.6, 0.06, 0, 2.08, 0.4, 0x1c2a44, H)); // 화면 얼굴
    for (const s of [-1, 1]) {
      r.push(bx(0.15, 0.24, 0.04, s * 0.22, 2.13, 0.45, CY, { aHd: 1, aEy: 1, aGl: 2 }), bx(0.15, 0.06, 0.04, s * 0.22 - 0.05, 2.15, 0.45, CY, { aHd: 1, aEy: 2, aGl: 2 }, 0, 0, 0.7), bx(0.15, 0.06, 0.04, s * 0.22 + 0.05, 2.15, 0.45, CY, { aHd: 1, aEy: 2, aGl: 2 }, 0, 0, -0.7)); // 눈: 보통 / ^^
      r.push(sph(0.07, s * 0.36, 1.95, 0.43, 1, 0.65, 0.4, 0xff7aa8, { aHd: 1, aGl: 1.5 }, 6, 4), { g: new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10, 1), m: mtx(s * 0.62, 2.1, 0, 0, 0, Math.PI / 2), c: 0xff8a3a, a: H }, sph(0.09, s * 0.7, 2.1, 0, 0.6, 1, 1, 0xffd23a, H, 6, 5));
    }
    for (let k = -2; k <= 2; k++) r.push(bx(0.075, 0.045, 0.04, k * 0.065, 1.91 + k * k * 0.014, 0.45, CY, { aHd: 1, aGl: 2 })); // 웃는 입
    r.push(cyl(0.035, 0.035, 0.4, 0, 2.72, 0, DG, H, 5), sph(0.15, 0, 2.98, 0, 1, 1, 1, 0xffe04a, { aHd: 1, aGl: 1.6, aPh: 0.5 }, 8, 6));
    // 팔 (어깨 ±0.68, 1.3) : 오른팔(+x)은 손 흔들기
    for (const s of [-1, 1]) { const M = { aAr: s }; r.push(sph(0.17, s * 0.68, 1.3, 0, 1, 1, 1, 0xffd23a, M, 7, 5), cyl(0.085, 0.085, 0.5, s * 0.74, 1.0, 0, DG, M, 7), sph(0.17, s * 0.74, 0.72, 0, 1, 1, 1, 0xff8a3a, M, 8, 6)); for (const d of [-1, 0, 1]) r.push(bx(0.07, 0.17, 0.09, s * 0.74 + d * 0.1, 0.56, 0, 0xff8a3a, M, 0, 0, d * 0.35)); }
    // 로봇 강아지
    { const D = { aDg: 1 }, q = [bx(0.42, 0.34, 0.66, 0, 0.42, 0, 0xffa8d0, D), bx(0.46, 0.4, 0.38, 0, 0.78, 0.38, SV, D), bx(0.34, 0.22, 0.04, 0, 0.8, 0.58, 0x1c2a44, D), bx(0.16, 0.12, 0.12, 0, 0.66, 0.62, 0xffa8d0, D), sph(0.04, 0, 0.69, 0.7, 1, 1, 1, DG, D, 5, 4), cyl(0.025, 0.025, 0.28, 0, 0.62, -0.38, DG, { aDg: 1, aTl: 1 }, 5), sph(0.08, 0, 0.78, -0.38, 1, 1, 1, 0xffe04a, { aDg: 1, aTl: 1, aGl: 1.5 }, 6, 5)];
      for (const s of [-1, 1]) { q.push(bx(0.06, 0.1, 0.03, s * 0.08, 0.81, 0.605, CY, { aDg: 1, aGl: 2 }), bx(0.1, 0.24, 0.08, s * 0.25, 0.92, 0.34, 0xff6aa8, D, 0, 0, -s * 0.3)); for (const z of [-0.24, 0.24]) q.push(bx(0.11, 0.26, 0.11, s * 0.14, 0.13, z, DG, D)); }
      r.push(...place(q, mtx(1.75, 0, 0.5, 0, -0.35, 0))); }
    uWv = { value: 0 }; uHd = { value: 0 };
    const rm = animLambert('robot', 'attribute float aGl, aPh, aHd, aEy, aAr, aBd, aHt, aDg, aTl; uniform float uWv, uHd; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        float bb = sin(uTime * 2.2) * 0.03 + uWv * abs(sin(uTime * 5.0)) * 0.1;
        if (aEy > 0.5) { float sh = aEy < 1.5 ? 1.0 - step(0.5, uWv) : step(0.5, uWv); float bl = aEy < 1.5 ? 1.0 - 0.9 * step(0.95, fract(uTime * 0.27)) : 1.0; transformed.y = 2.13 + (transformed.y - 2.13) * bl; transformed = mix(vec3(0.0, 2.1, 0.2), transformed, sh); }
        if (aAr != 0.0) { float a = aAr > 0.0 ? uWv * (2.55 + sin(uTime * 9.0) * 0.38) + 0.12 : -0.12 - uWv * 0.5; float ax = sin(uTime * 2.2 + aAr) * 0.12 * (1.0 - uWv); float c = cos(a), s = sin(a); vec2 q = vec2(transformed.x - aAr * 0.68, transformed.y - 1.3); transformed.x = aAr * 0.68 + q.x * c - q.y * s; transformed.y = 1.3 + q.x * s + q.y * c; transformed.z += (1.3 - transformed.y) * ax; }
        if (aHd > 0.5) { float tl = sin(uTime * 1.1) * 0.07 + uWv * sin(uTime * 4.5) * 0.1, c = cos(uHd), s = sin(uHd); vec2 q = transformed.xz; transformed.x = q.x * c + q.y * s; transformed.z = -q.x * s + q.y * c; float ct = cos(tl), st = sin(tl); vec2 k = vec2(transformed.x, transformed.y - 1.6); transformed.x = k.x * ct - k.y * st; transformed.y = 1.6 + k.x * st + k.y * ct; }
        if (aHd > 0.5 || aAr != 0.0 || aBd > 0.5) transformed.y += bb;
        if (aHt > 0.5) { float t = fract(uTime * 0.45 + aHt); transformed *= (0.6 + t) * uWv * (1.0 - smoothstep(0.7, 1.0, t)) * smoothstep(0.0, 0.1, t); transformed += vec3(sin(t * 7.0 + aHt * 9.0) * 0.45 + (fract(aHt * 2.0) - 0.4) * 0.9, 2.2 + t * 2.2, 0.7); }
        if (aDg > 0.5) { transformed.y += abs(sin(uTime * (3.0 + step(0.5, uWv) * 4.0))) * (0.05 + uWv * 0.2); if (aTl > 0.5) transformed.x += sin(uTime * 14.0) * 0.5 * (transformed.y - 0.45); }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.06 + (vGl > 1.9 ? 0.75 : min(vGl, 1.0) * (0.3 + 0.25 * sin(uTime * 4.0 - vPh))) + uNight * (0.34 + min(vGl, 1.5) * 0.4));']);
    const ob = rm.onBeforeCompile; rm.onBeforeCompile = (sh) => { sh.uniforms.uWv = uWv; sh.uniforms.uHd = uHd; ob(sh); };
    bot = new THREE.Mesh(merge(r, ['aGl', 'aPh', 'aHd', 'aEy', 'aAr', 'aBd', 'aHt', 'aDg', 'aTl']), rm); bot.frustumCulled = false; bot.visible = false; scene.add(bot);
    sets = [mk(64, 311, 3, 4, 0, tree), mk(48, 317, 1, 2, 8, bot)];
  };

  // ---------- 자리: 구역마다 하나 (늘 같은 자리), 짓거나 파면 비켜요 ----------
  let sets = [];
  const mk = (RG, seed, flat, air, gap, mesh) => ({ RG, seed, flat, air, gap, mesh, reg: new Map(), spot: null, k: '', t: 0 });
  T.add = (...a) => { const s = mk(...a); sets.push(s); return s; }; // 다른 파일의 풀밭 장식(솜사탕 수레 coaster.js)도 같은 방법으로 자리를 찾아요
  function spotOk(s, x, z) { // flat 안쪽은 1칸 차이까지 풀밭, air 둘레엔 나무·건물이 없어야 해요
    const w = W(), R = s.air; if (x < R + 2 || z < R + 2 || x >= w.SX - R - 2 || z >= w.SZ - R - 2) return -1;
    const g = w.topSolid(x, z); if (g < w.SEA || w.get(x, g, z) !== w.B.GRASS || w.get(x, g + 1, z)) return -1;
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
      const d2 = dx * dx + dz * dz; if (d2 > R * R + 1) continue; const h = w.topSolid(x + dx, z + dz);
      if (d2 <= s.flat * s.flat + 1) { const t = w.get(x + dx, h, z + dz); if (Math.abs(h - g) > (s.flat > 1 ? 1 : 0) || t !== w.B.GRASS && t !== w.B.DIRT) return -1; }
      else if (h > g + 2) return -1;
    }
    return g + 1;
  }
  function busy(s, x, z) {
    const r = s.air + 0.6; for (const f of [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near]) if (f && f(x, z, r)) return true;
    for (const [, p] of G.Skyrail._m().reg) if (p && Math.abs(p.x - x) < (p.ax ? 9.5 : 4) + r && Math.abs(p.z - z) < (p.ax ? 4 : 9.5) + r) return true;
    if (s.gap) for (const q of sets) { if (q === s) break; for (const [, p] of q.reg) if (p && Math.hypot(p.x - x, p.z - z) < s.gap) return true; }
    return false;
  }
  function findIn(s, rx, rz, me) {
    const c = [], w = W(), twn = w.mode === 'kingdom' ? w.TOWNS : [], { RG } = s;
    for (let x = rx * RG + 2; x < rx * RG + RG - 2; x++) for (let z = rz * RG + 2; z < rz * RG + RG - 2; z++) { if (twn.some(t => Math.hypot(x - t.x - 48, z - t.z - 48) < (s.gap ? 10 : 18))) continue; if (s.away && Math.hypot(x - me.x, z - me.z) < s.away) continue; /* 내가 선 자리에 겹쳐 생기지 않게 */ const h = K.hash(x, z, s.seed); if (h < 0.5) c.push([h, x, z]); }
    c.sort((a, b) => a[0] - b[0]);
    for (const [, x, z] of c) { const y = spotOk(s, x, z); if (y >= 0 && !busy(s, x + 0.5, z + 0.5)) return { x: x + 0.5, y, z: z + 0.5, r: 0 }; }
    return null;
  }
  function scan(s, me) {
    if (s.spot && Math.hypot(s.spot.x - me.x, s.spot.z - me.z) < 44) return;
    const R = 62, RG = s.RG; let b = null, bd = R;
    for (let rx = Math.floor((me.x - R) / RG); rx <= Math.floor((me.x + R) / RG); rx++) for (let rz = Math.floor((me.z - R) / RG); rz <= Math.floor((me.z + R) / RG); rz++) {
      if (rx < 0 || rz < 0 || rx * RG >= W().SX || rz * RG >= W().SZ) continue;
      const k = rx + ',' + rz; if (!s.reg.has(k)) s.reg.set(k, findIn(s, rx, rz, me)); const p = s.reg.get(k); if (!p) continue;
      const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; p.k = k; }
    }
    if (b && b !== s.spot) { b.r = Math.round(Math.atan2(me.x - b.x, me.z - b.z) / 0.3927) * 0.3927; s.mesh.position.set(b.x, b.y, b.z); s.mesh.rotation.y = b.r; } // 앞모습이 내 쪽을 보게
    s.spot = b;
  }

  T.update = function (dt, o) {
    if (!tree) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2);
    const jump = Math.hypot(me.x - lx, me.z - lz) > 20; lx = me.x; lz = me.z;
    if (key !== w.mode || jump) { key = w.mode; for (const s of sets) { s.reg.clear(); s.spot = null; s.k = ''; } }
    if (!peace) { tree.visible = bot.visible = false; return; }
    for (const s of sets) {
      const k = Math.round(me.x / 12) + ',' + Math.round(me.z / 12); if (k !== s.k) { s.k = k; scan(s, me); }
      s.t -= dt; if (s.t <= 0) { s.t = 1.5; if (s.spot && spotOk(s, Math.floor(s.spot.x), Math.floor(s.spot.z)) !== s.spot.y) { s.reg.delete(s.spot.k); s.spot = null; s.k = ''; } }
    }
    const a = sets[0].spot, b = sets[1].spot;
    tree.visible = !!a && K.inView(o, a.x, a.y + 6, a.z, 7); if (tree.visible) tree.material.color.setScalar(Math.max(0.42, lit));
    if (b) { // 다가가면 나를 보며 손 흔들기
      const dx = me.x - b.x, dz = me.z - b.z, d = Math.hypot(dx, dz), near = !o.cityView && d < 9;
      uWv.value += ((near ? 1 : 0) - uWv.value) * Math.min(1, dt * 5);
      let h = near ? Math.atan2(dx, dz) - bot.rotation.y : Math.sin(o.time * 0.5) * 0.6; h = Math.atan2(Math.sin(h), Math.cos(h));
      if (near && Math.abs(h) > 0.5) bot.rotation.y += Math.sign(h) * dt * 2.2; // 몸도 천천히 돌려요
      uHd.value += (Math.max(-0.9, Math.min(0.9, h)) - uHd.value) * Math.min(1, dt * 5);
    }
    bot.visible = !!b && !o.cityView && K.inView(o, b.x, b.y + 1.5, b.z, 3); if (bot.visible) bot.material.color.setScalar(Math.max(0.45, lit));
  };
  T._hideAll = () => { tree.visible = bot.visible = false; };
  T._m = () => ({ tree, bot, sets });
})(window.G);
