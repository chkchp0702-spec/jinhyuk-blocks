// J-City — 12/31 (2) 장식 네 가지
//   · ⛵ 창조 세상 무지개 등대 섬 둘레를 도는 꼬마 무지개 돛 요트: 토끼 선장이 키를 잡고 손 흔들기, 뒤로 하얀 물결 자국, 밤엔 뱃머리 등불
//   · 🍯 창조 세상 곰 동굴 옆 반짝 꿀 폭포: 벌집에서 금빛 꿀이 주르륵(반짝 줄무늬가 흘러내려요), 꿀 방울이 똑똑, 꿀 웅덩이 물결 고리, 밤엔 동굴 입구와 꿀단지가 은은한 꿀빛
//   · 🔭 창조 세상 밤 사막 별 보는 도마뱀 형제: 모래 언덕 위 망원경을 들여다보는 형, 하늘을 가리키는 동생 — 별똥별이 휙 지나가면 동생이 폴짝폴짝 만세
//   · 🕰️ 왕국 광장 꼬마 시계탑: 바늘이 빙글빙글, 아래 시계추 흔들흔들, 가끔 작은 문이 열리고 뻐꾸기가 쏙 나와 꾸벅꾸벅 "뻐꾹"(음표 둥실), 밤엔 시계판이 환해요
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 — 가까울 때·화면 안일 때만 · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const T = G.Twinkle = {};
  let K, yac, hon, sta, clk, key = '', gT = 0, cT = 0;
  const gz = { on: false, x: 0, y: 0, z: 0 }, ck = { on: false, x: 0, y: 0, z: 0 };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };
  const YR = 8.6; // 요트가 도는 반지름

  T.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, tris, place } = K;
    const WH = 0xffffff, BK = 0x221a1a, PK = 0xff9ab0, GD = 0xffcf3a;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 5, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const rod = (a, b, r, c, A, n) => { const P = new THREE.Vector3(...a), Q = new THREE.Vector3(...b), d = Q.clone().sub(P), L = d.length();
      return { g: new THREE.CylinderGeometry(r, r, L, n || 6), m: new THREE.Matrix4().compose(P.add(Q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, a: A }; };
    const A_ = (A, o) => Object.assign({}, A, o);
    const quad = (p, c, A) => tris([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]], c, A);
    const note = (A, c) => [sph(0.09, 0, 0, 0, 1.25, 0.95, 0.6, c, A, 7, 5), bx(0.035, 0.34, 0.035, 0.09, 0.16, 0, c, A), bx(0.14, 0.04, 0.035, 0.15, 0.32, 0, c, A, 0, 0, -0.4)];

    // ---------- ⛵ 무지개 돛 요트 (배 앞이 +x, 물 위가 0 — 등대 섬 가운데 기준으로 빙글) ----------
    const y = [], B = { yB: 1 };
    y.push(sph(1, 0, 0.05, 0, 1.15, 0.42, 0.5, 0xff5a5a, B, 14, 8), sph(1, 0, 0.12, 0, 1.12, 0.3, 0.48, WH, B, 14, 6)); // 배 몸통 (빨강 + 흰 띠)
    y.push(bx(1.75, 0.06, 0.62, -0.05, 0.3, 0, 0xe8b878, B)); // 갑판
    y.push(bx(0.55, 0.3, 0.44, -0.3, 0.47, 0, WH, B), bx(0.6, 0.05, 0.5, -0.3, 0.63, 0, 0x3aa0ff, B));
    for (const s of [-1, 1]) y.push(sph(0.06, -0.3, 0.49, s * 0.225, 1, 1, 0.4, 0x6ad0ff, A_(B, { yGl: 0.6, yNw: 1 }), 6, 4)); // 동그란 창문
    for (const s of [-1, 1]) y.push(torus(0.12, 0.035, -0.75, 0.25, s * 0.44, 0xff8a3a, B, 0, 0, 0, Math.PI * 2, 10)); // 구명 튜브
    y.push(cyl(0.035, 0.035, 2.4, 0.15, 1.5, 0, 0xc89a5a, B, 6)); // 돛대
    y.push(rod([0.15, 0.62, 0], [-0.95, 0.62, 0], 0.025, 0xc89a5a, B, 5)); // 돛 아래 막대
    { const xr = v => 0.13 - 1.05 * (2.62 - v) / 2.0; // 무지개 큰 돛 (일곱 띠)
      for (let j = 0; j < 7; j++) { const y0 = 0.62 + j * 2.0 / 7, y1 = 0.62 + (j + 1) * 2.0 / 7; y.push(quad([[0.13, y0, 0], [xr(y0), y0, 0], [xr(y1), y1, 0], [0.13, y1, 0]], RB[j], A_(B, { yS: 1 }))); } }
    y.push(tris([0.18, 0.6, 0, 1.08, 0.42, 0, 0.18, 2.3, 0], 0xffd8ea, A_(B, { yS: 1 }))); // 앞 돛 (분홍)
    { const fg = new THREE.PlaneGeometry(0.42, 0.22, 4, 1); fg.translate(-0.06, 2.6, 0); y.push({ g: fg, m: new THREE.Matrix4(), c: 0x6ad84a, a: A_(B, { yFl: 1 }) }); } // 꼭대기 깃발
    y.push(sph(0.09, 1.08, 0.4, 0, 1, 1, 1, 0xfff0a0, A_(B, { yGl: 0.8, yNw: 1 }), 6, 4)); // 뱃머리 등불
    y.push(torus(0.16, 0.025, -0.62, 0.62, 0, 0x8a5a36, B, 0, Math.PI / 2, 0, Math.PI * 2, 10)); // 키(손잡이 바퀴)
    for (let j = 0; j < 4; j++) y.push(rod([-0.62, 0.62 + Math.cos(j * 0.785) * 0.2, Math.sin(j * 0.785) * 0.2], [-0.62, 0.62 - Math.cos(j * 0.785) * 0.2, -Math.sin(j * 0.785) * 0.2], 0.012, 0x8a5a36, B, 4));
    { const R = A_(B, { yR: 1 }); // 토끼 선장 (키 뒤에서 +x 를 봐요)
      y.push(sph(0.17, -0.9, 0.5, 0, 1, 1.05, 1, WH, R, 10, 7), sph(0.18, -0.9, 0.46, 0, 1, 0.75, 1.02, 0xff8a3a, R, 10, 6)); // 몸 · 구명조끼
      y.push(sph(0.15, -0.88, 0.8, 0, 1, 0.95, 1, WH, R, 10, 7));
      for (const s of [-1, 1]) { y.push(sph(0.05, -0.9, 1.05, s * 0.07, 0.7, 3.2, 1, WH, R, 6, 5), sph(0.03, -0.875, 1.05, s * 0.07, 0.4, 2.6, 0.7, PK, R, 5, 4)); // 귀
        y.push(sph(0.026, -0.75, 0.83, s * 0.06, 0.6, 1.2, 1, BK, R, 5, 4), sph(0.03, -0.77, 0.76, s * 0.09, 0.4, 0.6, 1, PK, R, 4, 3)); } // 눈 · 볼
      y.push(sph(0.025, -0.735, 0.78, 0, 1, 0.8, 1, 0xff6a8a, R, 4, 3));
      y.push(cyl(0.12, 0.13, 0.07, -0.88, 0.94, 0, 0x2a3a7a, R, 10), cyl(0.1, 0.11, 0.06, -0.88, 0.99, 0, WH, R, 10), sph(0.025, -0.77, 0.95, 0, 1, 1, 0.5, GD, R, 4, 3)); // 선장 모자 · 금 배지
      y.push(rod([-0.9, 0.58, -0.17], [-0.68, 0.62, -0.12], 0.04, WH, R, 5)); // 키 잡은 팔
      y.push(rod([-0.9, 0.6, 0.17], [-0.9, 0.86, 0.28], 0.04, WH, A_(R, { yA: 1 }), 5), sph(0.05, -0.9, 0.88, 0.29, 1, 1, 1, WH, A_(R, { yA: 1 }), 5, 4)); } // 흔드는 팔
    for (let j = 1; j <= 16; j++) y.push(sph(0.24, 0, 0, 0, 1, 0.12, 1, j % 3 ? 0xf4fbff : 0xd8f0ff, { yW: j }, 7, 3)); // 물결 자국
    const ym = animLambert('twyacht', `attribute float yB, yS, yFl, yGl, yNw, yA, yR, yW; varying float vGl; ${ROT}`,
      'vGl = yGl * (yNw > 0.5 ? (0.3 + uNight * 2.0) : 1.0) + yS * 0.12;', `
        float a = uTime * 0.11;
        if (yB > 0.5) { vec3 q = transformed;
          if (yS > 0.5) q.z += sin(uTime * 2.2 + q.y * 2.0) * 0.06 * max(0.0, 0.18 - q.x) + 0.1 * max(0.0, 0.18 - q.x) * (1.0 - abs(q.y - 1.5) * 0.5);
          if (yFl > 0.5) { float d = max(0.0, 0.15 - q.x); q.z += sin(uTime * 7.0 + d * 9.0) * 0.06 * d * 3.0; }
          if (yA > 0.5) { vec2 r = rot(vec2(q.z - 0.17, q.y - 0.6), 0.25 + 0.45 * sin(uTime * 5.0)); q.z = r.x + 0.17; q.y = r.y + 0.6; }
          if (yR > 0.5) q.y += 0.015 * abs(sin(uTime * 3.0));
          q.zy = rot(q.zy, 0.07 * sin(uTime * 1.3));
          q.xy = rot(q.xy, 0.04 * sin(uTime * 0.9));
          q.y += 0.06 * sin(uTime * 1.6);
          vec2 tg = vec2(-sin(a), cos(a)); q.xz = rot(q.xz, atan(tg.y, tg.x));
          transformed = q * 1.5 + vec3(cos(a) * ${YR.toFixed(1)}, 0.0, sin(a) * ${YR.toFixed(1)}); }
        if (yW > 0.5) { float b = a - 0.19 - yW * 0.048, sd = mod(yW, 2.0) < 0.5 ? 1.0 : -1.0, rr = ${YR.toFixed(1)} + sd * yW * 0.065, f = 1.0 - yW / 17.0;
          transformed *= f * (0.85 + 0.25 * sin(uTime * 3.0 + yW)); transformed += vec3(cos(b) * rr, 0.03, sin(b) * rr); vGl = 0.45 * f; }`, NGLOW, THREE.DoubleSide);
    yac = noSlim(new THREE.Mesh(merge(y, ['yB', 'yS', 'yFl', 'yGl', 'yNw', 'yA', 'yR', 'yW']), ym)); scene.add(yac);

    // ---------- 🍯 꿀 폭포 (곰 낮잠 자리와 같은 좌표: 동굴 -z, 곰들 +z, 땅 0) ----------
    const h = [], HN = 0xffb020, HD = 0xe08a10;
    const P0 = [-2.05, 1.72, -0.95], P1 = [-2.2, 1.78, -0.3], P2 = [-2.4, 0.08, 0.1];
    for (let j = 0; j < 7; j++) { const a = j * 1.047, r = j ? 0.24 : 0, x = P0[0] + Math.cos(a) * r, yy = P0[1] + 0.08 + Math.sin(a) * r; // 벌집
      h.push(cyl(0.13, 0.13, 0.1, x, yy, -1.0, 0xffc040, null, 6), cyl(0.08, 0.08, 0.11, x, yy, -0.99, 0xe8901a, { hGl: 0.5, hNw: 1 }, 6)); h[h.length - 1].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); h[h.length - 2].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); }
    { const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...P0), new THREE.Vector3(...P1), new THREE.Vector3(...P2));
      h.push({ g: new THREE.TubeGeometry(cv, 18, 0.14, 7, false), c: HN, a: { hT: 1, hGl: 0.6 } }, { g: new THREE.TubeGeometry(cv, 18, 0.07, 5, false), m: mtx(0, 0, 0.08), c: 0xffe070, a: { hT: 1, hGl: 1.0 } }); }
    for (let j = 1; j <= 6; j++) h.push(sph(0.06, 0, 0, 0, 1, 1.3, 1, j % 2 ? HN : 0xffd050, { hD: j, hGl: 0.8 }, 6, 4)); // 꿀 방울
    h.push(sph(0.62, P2[0], 0.03, P2[2] + 0.05, 1, 0.12, 0.85, HD, { hGl: 0.45 }, 14, 5), sph(0.5, P2[0], 0.06, P2[2] + 0.05, 1, 0.1, 0.8, HN, { hGl: 0.7, hNw: 1 }, 12, 4)); // 꿀 웅덩이
    for (let j = 0; j < 8; j++) { const a = j * 0.785; h.push(sph(0.13, P2[0] + Math.cos(a) * 0.68, 0.06, P2[2] + 0.05 + Math.sin(a) * 0.58, 1, 0.7, 1, j % 2 ? 0x8c8a94 : 0xa09ea8, null, 6, 4)); }
    for (let j = 1; j <= 2; j++) h.push(torus(0.25, 0.025, P2[0], 0.1, P2[2] + 0.05, 0xfff0a0, { hR: j, hGl: 0.8 }, Math.PI / 2, 0, 0, Math.PI * 2, 16));
    for (let j = 1; j <= 6; j++) { const a = j * 1.3; h.push(sph(0.05, P1[0] + Math.cos(a) * 0.5, 0.5 + j * 0.22, P1[2] + 0.3 + Math.sin(a) * 0.25, 1, 1, 1, 0xfff6c0, { hS: j, hGl: 1.4 }, 4, 3)); } // 반짝
    h.push(sph(0.95, 0, 0.5, 0.12, 1.1, 1.05, 0.06, 0x5a3a14, { hGl: 0.0, hCv: 1 }, 14, 8)); // 동굴 입구 꿀빛 (밤에 환해요)
    for (const [x, c] of [[-0.55, 0xd88a2a], [0.5, 0xc87a2a]]) h.push(cyl(0.13, 0.11, 0.2, x, 0.1, 0.25, c, null, 10), sph(0.11, x, 0.21, 0.25, 1, 0.4, 1, 0xffc83a, { hGl: 0.5, hNw: 1 }, 8, 4)); // 입구 꿀단지
    const hm = animLambert('twhoney', `attribute float hT, hD, hR, hS, hGl, hNw, hCv; varying float vGl; ${ROT}
      vec3 bz(float t){ vec3 a = vec3(${P0.map(v => v.toFixed(2)).join(',')}), b = vec3(${P1.map(v => v.toFixed(2)).join(',')}), c = vec3(${P2.map(v => v.toFixed(2)).join(',')}); return (1.0 - t) * (1.0 - t) * a + 2.0 * (1.0 - t) * t * b + t * t * c; }`,
      `vGl = hGl * (hNw > 0.5 ? (0.35 + uNight * 1.5) : 1.0);
       if (hT > 0.5) vGl = hGl * (0.45 + 0.9 * pow(max(0.0, sin(position.y * 10.0 + uTime * 7.0)), 6.0) + uNight * 0.6);
       if (hCv > 0.5) { vGl = uNight * 1.3 * (0.85 + 0.15 * sin(uTime * 1.7)); vColor.rgb = mix(vColor.rgb, vec3(1.0, 0.6, 0.18), uNight * 0.85); }`, `
        if (hD > 0.5) { float f = fract(uTime * 0.55 + hD / 6.0); transformed *= 0.6 + 0.6 * sin(f * 3.1416); transformed += bz(f) + vec3(0.0, 0.0, 0.08 * sin(hD * 2.0)); }
        if (hR > 0.5) { float s = fract(uTime * 0.6 + hR * 0.5); transformed.xz = (transformed.xz - vec2(${P2[0].toFixed(2)}, ${(P2[2] + 0.05).toFixed(2)})) * (0.6 + s * 1.5) + vec2(${P2[0].toFixed(2)}, ${(P2[2] + 0.05).toFixed(2)}); vGl = 0.9 * (1.0 - s); }
        if (hS > 0.5) { float f = fract(uTime * 0.4 + hS * 0.37); vec3 c = vec3(${P1[0].toFixed(2)} + cos(hS * 1.3) * 0.5, 0.5 + hS * 0.22, ${(P1[2] + 0.3).toFixed(2)} + sin(hS * 1.3) * 0.25); transformed = (transformed - c) * (sin(f * 3.1416) * 1.6) + c + vec3(0.0, f * 0.3, 0.0); }`, NGLOW, THREE.DoubleSide);
    hon = noSlim(new THREE.Mesh(merge(h, ['hT', 'hD', 'hR', 'hS', 'hGl', 'hNw', 'hCv']), hm)); scene.add(hon);

    // ---------- 🔭 밤 사막 별 보는 도마뱀 형제 (언덕 가운데 0, 땅 0, 망원경은 +x 하늘) ----------
    const s = [], SD = 0xd9bd7e, DT = 1.09;
    s.push(sph(2.6, 0, 0, 0, 1, 0.42, 1, SD, null, 20, 10));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s.push(bx(0.4, 0.03, 0.4, -0.75 + i * 0.4, DT - 0.04, -0.1 + j * 0.4, (i + j) % 2 ? 0x4a3a9a : 0x6a5ac8)); // 별 돗자리
    for (let j = 0; j < 5; j++) s.push(sph(0.04, -0.7 + j * 0.3, DT, 0.05 + (j % 3) * 0.3, 1, 0.3, 1, GD, { sGl: 1.0 }, 4, 3));
    s.push(bx(0.5, 0.02, 0.36, -0.45, DT + 0.01, -0.55, 0x1a2a5a, null, 0, 0.3, 0)); // 별자리 책
    for (let j = 0; j < 5; j++) s.push(sph(0.025, -0.6 + j * 0.08, DT + 0.03, -0.62 + (j % 2) * 0.1, 1, 0.4, 1, 0xfff0a0, { sGl: 1.4 }, 4, 3));
    // 망원경 + 세발 받침
    const EP = [0.66, 1.88, 0.0], DIR = [0.55, 0.835, 0], TL = 1.35, TC = [EP[0] + DIR[0] * (TL / 2 + 0.14), EP[1] + DIR[1] * (TL / 2 + 0.14), 0];
    for (const [x, yy, z] of [[0.72, 1.03, 0], [1.6, 0.85, 0.42], [1.6, 0.85, -0.42]]) s.push(rod([TC[0] - 0.05, TC[1] - 0.12, 0], [x, yy, z], 0.03, 0x8a5a36, null, 5));
    { const tm = new THREE.Matrix4().compose(new THREE.Vector3(...TC), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...DIR).normalize()), new THREE.Vector3(1, 1, 1));
      const tp = [cyl(0.16, 0.1, TL, 0, 0, 0, 0x3a5ac8), cyl(0.18, 0.18, 0.08, 0, TL / 2 - 0.04, 0, GD), cyl(0.12, 0.12, 0.08, 0, -TL / 2 + 0.06, 0, GD), cyl(0.06, 0.06, 0.16, 0, -TL / 2 - 0.06, 0, 0x2a2a3a), cyl(0.15, 0.15, 0.02, 0, TL / 2 + 0.01, 0, 0x9ad8ff, { sGl: 1.2, sNw: 1 }), cyl(0.165, 0.165, 0.06, 0, 0.05, 0, GD)];
      for (let j = 0; j < 4; j++) { const a = j * 1.57 + 0.5; tp.push(sph(0.035, Math.cos(a) * 0.14, -0.3 + j * 0.2, Math.sin(a) * 0.14, 1, 1, 1, 0xffe05a, { sGl: 0.9 }, 4, 3)); } // 별 그림
      s.push(...place(tp, tm)); }
    // 별 등불
    s.push(cyl(0.035, 0.035, 1.0, -1.15, 1.25, -0.55, 0x8a5a36, null, 5), sph(0.16, -1.15, 1.8, -0.55, 1, 1, 0.45, 0xfff080, { sGl: 1.4, sNw: 1, sTw: 1 }, 5, 3), sph(0.1, -1.15, 1.8, -0.55, 0.45, 1.3, 1.3, 0xfff080, { sGl: 1.4, sNw: 1, sTw: 1 }, 5, 3));
    // 도마뱀 (머리 +x, 땅 0, 키 0.45 쯤) — k: 1 형(초록, 별 고깔모자), 2 동생(주황, 빨간 모자)
    const LC = [[0x6ad84a, 0xc8f0a0], [0xffa03a, 0xffe0a0]];
    const lizard = (k) => { const A = { sK: k }, c = LC[k - 1][0], d = LC[k - 1][1], q = [];
      q.push(sph(0.2, 0, 0.19, 0, 1.7, 0.75, 1.0, c, A, 10, 6), sph(0.16, 0.02, 0.14, 0, 1.6, 0.5, 0.85, d, A, 8, 5), sph(0.16, 0.4, 0.26, 0, 1.25, 0.85, 1.05, c, A, 10, 7));
      for (const e of [-1, 1]) { q.push(sph(0.07, 0.44, 0.37, e * 0.08, 1, 1, 1, WH, A, 7, 5), sph(0.035, 0.49, 0.38, e * 0.09, 1, 1, 1, BK, A, 5, 4), sph(0.03, 0.52, 0.25, e * 0.12, 0.6, 0.6, 0.5, PK, A, 4, 3)); }
      q.push(torus(0.05, 0.014, 0.58, 0.22, 0, 0x8a2a2a, A, 0, Math.PI / 2, Math.PI, Math.PI, 6));
      for (let j = 0; j < 3; j++) q.push(sph(0.045, -0.12 + j * 0.13, 0.33, (j - 1) * 0.06, 1, 0.5, 1, j % 2 ? d : WH, A, 5, 3));
      if (k === 1) q.push(cone(0.12, 0.3, 0.36, 0.52, 0, 0x3a4ab8, A, 0, 0, 0.3, 8), sph(0.05, 0.32, 0.68, 0, 1, 1, 1, 0xffe05a, A_(A, { sGl: 1.0 }), 5, 4));
      else q.push(cyl(0.12, 0.13, 0.08, 0.38, 0.42, 0, 0xff4a4a, A, 10), bx(0.14, 0.02, 0.18, 0.52, 0.39, 0, 0xff4a4a, A));
      for (let L = 1; L <= 4; L++) { const lx = L < 3 ? 0.2 : -0.2, e = L % 2 ? 1 : -1, Bq = A_(A, { sL: L }); q.push(sph(0.055, lx, 0.09, e * 0.17, 1, 1.5, 1, c, Bq, 5, 4), sph(0.045, lx + 0.03, 0.025, e * 0.21, 1.3, 0.5, 1, c, Bq, 5, 3)); }
      for (let j = 0; j < 5; j++) q.push(sph(0.1 - j * 0.014, -0.33 - j * 0.11, 0.16 - j * 0.01 + (j > 3 ? 0.04 : 0), 0, 1.2, 1, 1, c, A_(A, { sT: j + 1 }), 6, 4));
      return q; };
    // 형: 망원경 쪽으로 몸을 세워 들여다보기
    s.push(...lizard(1));
    // 동생: 옆에 앉아 하늘 보기 (얼굴이 +z 쪽 나를 향해 조금)
    s.push(...lizard(2));
    // 별똥별 둘 (머리 + 꼬리, 미리 날아가는 쪽으로 눕혀 둬요)
    const SS = [[[6, 6.2, -6], [-0.6, -0.14, 0.8]], [[1, 6.8, -7], [0.65, -0.12, 0.75]]];
    SS.forEach(([, d], i) => { const D = new THREE.Vector3(...d).normalize(), qm = new THREE.Matrix4().compose(new THREE.Vector3(), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().negate()), new THREE.Vector3(1, 1, 1)), A = { sS: i + 1, sGl: 2.6 };
      s.push(...place([sph(0.34, 0, 0, 0, 1, 1, 1, 0xfffbe0, A, 8, 6), cyl(0.0, 0.2, 4.2, 0, 2.15, 0, 0xffe8a0, A, 7), cyl(0.0, 0.08, 2.6, 0, 1.35, 0, WH, A, 5)], qm));
      for (let j = 1; j <= 3; j++) s.push(sph(0.08, 0, 0, 0, 1, 1, 1, 0xfff4b0, A_(A, { sSp: j }), 4, 3)); });
    for (let j = 1; j <= 3; j++) s.push(...note({ sN: j, sGl: 1.0 }, [0xff6aa8, 0x6ad8ff, 0xffe05a][j - 1]).map(p => (p.g.scale(0.8, 0.8, 0.8), p)));
    const SSd = SS.map(([p, d]) => { const D = new THREE.Vector3(...d).normalize(); return `vec3(${p.map(v => v.toFixed(2)).join(',')}), vec3(${[D.x, D.y, D.z].map(v => v.toFixed(3)).join(',')})`; });
    const sm = animLambert('twstar', `attribute float sGl, sNw, sTw, sK, sL, sT, sS, sSp, sN; varying float vGl; ${ROT}
      float sCy(float i){ return mod(uTime + i * 3.3, 7.0); } // 7초마다 별똥별 하나씩 (둘이 번갈아)
      void sPD(float i, out vec3 P, out vec3 D){ if (i < 1.5) { P = ${SSd[0].replace(', vec3', '; D = vec3')}; } else { P = ${SSd[1].replace(', vec3', '; D = vec3')}; } }
      float joy(){ float a = sCy(1.0), b = sCy(2.0); return max(step(0.2, a) * step(a, 2.0), step(0.2, b) * step(b, 2.0)); }`,
      'vGl = sGl * (sNw > 0.5 ? (0.4 + uNight * 1.6) : 1.0);', `
        if (sTw > 0.5) { transformed = (transformed - vec3(-1.15, 1.8, -0.55)) * (0.9 + 0.15 * sin(uTime * 3.0)) + vec3(-1.15, 1.8, -0.55); }
        if (sK > 1.5) { vec3 q = transformed; float jy = joy();
          if (sL > 0.5 && sL < 1.5) { vec2 r = rot(vec2(q.x - 0.2, q.y - 0.12), 2.2 + 0.3 * sin(uTime * (jy > 0.5 ? 14.0 : 2.5))); q.x = r.x + 0.2; q.y = r.y + 0.12; } // 하늘 가리키기
          if (sL > 1.5 && sL < 2.5) { vec2 r = rot(vec2(q.x - 0.2, q.y - 0.12), jy * (2.0 + 0.4 * sin(uTime * 14.0))); q.x = r.x + 0.2; q.y = r.y + 0.12; } // 만세
          if (sT > 0.5) q.z += sin(uTime * (jy > 0.5 ? 12.0 : 4.0) - sT) * 0.04 * sT;
          q.xy = rot(q.xy, 0.3); q.xz = rot(q.xz, 0.6);
          transformed = q * 1.6 + vec3(-0.4, ${(DT - 0.03).toFixed(2)} + jy * abs(sin(uTime * 9.0)) * 0.35, 0.8); }
        if (sK > 0.5 && sK < 1.5) { vec3 q = transformed; if (sT > 0.5) q.z += sin(uTime * 3.0 - sT) * 0.035 * sT;
          q.xy = rot(q.xy, 0.2 + 0.03 * sin(uTime * 1.2)); transformed = q * 1.75 + vec3(-0.15, ${(DT - 0.02).toFixed(2)}, 0.0); }
        if (sS > 0.5) { vec3 P, D; sPD(sS, P, D); float c = sCy(sS), f = c / 1.3, on = step(c, 1.3);
          if (sSp > 0.5) { float g = fract(f * 2.0 + sSp / 3.0); transformed = transformed * on * (1.0 - g) + P + D * 13.0 * (f - 0.12 * sSp) + vec3(0.0, -g * 0.6, 0.0); }
          else transformed = transformed * on * sin(min(f, 1.0) * 3.1416) * 1.3 + P + D * 13.0 * f; }
        if (sN > 0.5) { float jy = joy(), f = fract(uTime * 0.7 + sN / 3.0); transformed = transformed * jy * sin(f * 3.1416) + vec3(-0.15 + 0.25 * sin(f * 6.0 + sN), 2.1 + f * 1.3, 0.9 + (sN - 2.0) * 0.3); }`, NGLOW, THREE.DoubleSide);
    sta = noSlim(new THREE.Mesh(merge(s, ['sGl', 'sNw', 'sTw', 'sK', 'sL', 'sT', 'sS', 'sSp', 'sN']), sm)); scene.add(sta);

    // ---------- 🕰️ 꼬마 시계탑 (땅 0, 시계판은 +z) ----------
    const c = [], ST = 0xb8b0a0, CR = 0xf6ead0, BR = 0xd0784a, SB = 0x8ac8ff;
    c.push(bx(2.1, 0.3, 2.1, 0, 0.15, 0, ST), bx(1.8, 0.16, 0.4, 0, 0.08, 1.2, 0xa8a090)); // 받침 · 계단
    c.push(bx(1.5, 3.4, 1.5, 0, 1.95, 0, CR));
    for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) c.push(bx(0.22, 3.4, 0.22, a, 1.95, b, BR));
    for (let j = 0; j < 3; j++) c.push(bx(1.56, 0.08, 1.56, 0, 0.6 + j * 1.25, 0, BR));
    c.push(bx(1.9, 1.7, 1.9, 0, 4.5, 0, SB), bx(2.0, 0.12, 2.0, 0, 3.66, 0, WH), bx(2.0, 0.12, 2.0, 0, 5.36, 0, WH));
    // 시계판: 앞(+z)·뒤(-z)
    const CY = 4.5;
    for (const sd of [1, -1]) { const zf = sd * 0.96, ry = sd > 0 ? 0 : Math.PI, Q = [];
      Q.push(cyl(0.66, 0.66, 0.06, 0, CY, 0, 0xfffbf0, { cGl: 0.4, cNw: 1 }, 20), torus(0.67, 0.06, 0, CY, 0.03, GD, null, 0, 0, 0, Math.PI * 2, 20));
      Q[0].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; Q.push(sph(j % 3 ? 0.035 : 0.06, Math.sin(a) * 0.52, CY + Math.cos(a) * 0.52, 0.05, 1, 1, 0.5, RB[j % 7], null, 5, 3)); }
      Q.push(bx(0.08, 0.34, 0.025, 0, CY + 0.13, 0.07, 0x2a2a4a, { cH: 1 }), bx(0.05, 0.5, 0.025, 0, CY + 0.21, 0.09, 0x2a2a4a, { cH: 2 }), sph(0.05, 0, CY, 0.1, 1, 1, 0.6, GD, null, 6, 4));
      c.push(...place(Q, new THREE.Matrix4().compose(new THREE.Vector3(0, 0, zf), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)))); }
    for (const sd of [1, -1]) c.push(sph(0.32, sd * 0.96, CY, 0, 0.3, 1, 1, 0xfff0a0, { cGl: 0.4, cNw: 1 }, 10, 8), torus(0.33, 0.04, sd * 0.97, CY, 0, WH, null, 0, Math.PI / 2, 0, Math.PI * 2, 14)); // 옆 동그란 창
    // 지붕
    c.push(cone(1.5, 1.5, 0, 6.17, 0, 0xff5a6a, null, 0, Math.PI / 4, 0, 4), sph(0.13, 0, 6.98, 0, 1, 1, 1, GD, null, 8, 6), cyl(0.02, 0.02, 0.6, 0, 7.3, 0, 0x5a5a6a, null, 4));
    c.push(bx(0.5, 0.03, 0.03, 0, 7.45, 0, 0x5a5a6a, { cV: 1 }), cone(0.06, 0.14, 0.27, 7.45, 0, 0x5a5a6a, { cV: 1 }, 0, 0, -Math.PI / 2, 4), bx(0.12, 0.12, 0.01, -0.22, 7.45, 0, 0x5a5a6a, { cV: 1 })); // 바람개비 화살
    c.push(...place([sph(0.07, 0, 0, 0, 1.3, 1, 1, GD, { cV: 1 }, 6, 4), cone(0.03, 0.08, 0.1, 0.02, 0, 0xff8a3a, { cV: 1 }, 0, 0, -Math.PI / 2, 4), sph(0.04, 0.06, 0.06, 0, 1, 1, 1, GD, { cV: 1 }, 5, 3)], mtx(0, 7.58, 0)));
    // 뻐꾸기 집 (시계판 아래)
    const DY = 3.05, DZ = 0.77;
    c.push(bx(0.62, 0.62, 0.06, 0, DY, DZ - 0.02, 0x7a4a2a), bx(0.46, 0.5, 0.04, 0, DY, DZ + 0.005, 0x2a1a14), cone(0.45, 0.25, 0, DY + 0.42, DZ + 0.02, 0x9a5a2a, null, 0, Math.PI / 4, 0, 4));
    c[c.length - 1].m.multiply(new THREE.Matrix4().makeScale(1, 1, 0.25));
    for (const sd of [-1, 1]) c.push(bx(0.23, 0.48, 0.03, sd * 0.115, DY, DZ + 0.03, sd < 0 ? 0xff9a3a : 0x6ad84a, { cD: sd }), sph(0.02, sd * 0.03, DY, DZ + 0.055, 1, 1, 1, GD, { cD: sd }, 4, 3));
    { const Bd = { cB: 1 }; // 뻐꾸기 (+z 를 봐요)
      c.push(cyl(0.015, 0.015, 0.4, 0, DY - 0.18, DZ - 0.05, 0xc89a5a, Bd, 4)); c[c.length - 1].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      c.push(sph(0.12, 0, DY - 0.05, DZ - 0.05, 0.9, 1, 1.1, 0x6ab0ff, Bd, 8, 6), sph(0.09, 0, DY - 0.08, DZ + 0.02, 0.8, 0.9, 0.8, 0xfff4d0, Bd, 6, 4), sph(0.09, 0, DY + 0.1, DZ + 0.02, 1, 1, 1, 0x6ab0ff, Bd, 8, 6));
      c.push(cone(0.035, 0.12, 0, DY + 0.08, DZ + 0.15, 0xffa83a, Bd, Math.PI / 2, 0, 0, 4), sph(0.02, 0.045, DY + 0.13, DZ + 0.09, 1, 1, 1, BK, Bd, 4, 3), sph(0.02, -0.045, DY + 0.13, DZ + 0.09, 1, 1, 1, BK, Bd, 4, 3), sph(0.03, 0, DY + 0.2, DZ, 1, 1.5, 1, 0xff6aa8, Bd, 5, 3));
      for (const sd of [-1, 1]) c.push(sph(0.06, sd * 0.1, DY - 0.04, DZ - 0.07, 0.4, 0.8, 1.2, 0x3a80e0, A_(Bd, { cW: sd }), 5, 4)); }
    for (let j = 1; j <= 3; j++) c.push(...note({ cN: j, cGl: 0.9 }, [0xff6aa8, 0xffe05a, 0x6ad8ff][j - 1]));
    // 시계추 창
    c.push(bx(0.6, 1.35, 0.04, 0, 1.55, 0.76, 0x2a3a6a, { cGl: 0.25, cNw: 1 }), bx(0.68, 0.06, 0.06, 0, 2.25, 0.77, WH), bx(0.68, 0.06, 0.06, 0, 0.86, 0.77, WH));
    c.push(bx(0.03, 0.95, 0.02, 0, 1.7, 0.8, GD, { cP: 1 }), cyl(0.15, 0.15, 0.03, 0, 1.2, 0.8, GD, { cP: 1, cGl: 0.4 }, 14)); c[c.length - 1].m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    // 꽃 화분 넷
    for (const [x, z] of [[-0.85, 0.85], [0.85, 0.85], [-0.85, -0.85], [0.85, -0.85]]) { c.push(cyl(0.2, 0.15, 0.25, x * 1.15, 0.42, z * 1.15, 0xc87a4a, null, 8));
      for (let j = 0; j < 4; j++) c.push(sph(0.08, x * 1.15 + Math.cos(j * 1.57) * 0.09, 0.62, z * 1.15 + Math.sin(j * 1.57) * 0.09, 1, 0.7, 1, RB[(j + (x > 0 ? 2 : 0)) % 7], { cGl: 0.3 }, 5, 3)); }
    const cm = animLambert('twclock', `attribute float cGl, cNw, cH, cV, cD, cB, cW, cN, cP; varying float vGl; ${ROT}
      // 10초: 0~0.5 문 열기 · 0.5~1.0 뻐꾸기 쏙 · 1.0~2.8 뻐꾹 꾸벅 ×2 · 2.8~3.3 들어가기 · 3.3~3.8 문 닫기
      float cyc(){ return mod(uTime, 10.0); }
      float dOpen(){ float c = cyc(); return smoothstep(0.0, 0.5, c) * (1.0 - smoothstep(3.3, 3.8, c)); }
      float bOut(){ float c = cyc(); return smoothstep(0.5, 1.0, c) * (1.0 - smoothstep(2.8, 3.3, c)); }
      float bow(){ float c = cyc(); return c > 1.0 && c < 2.8 ? max(0.0, sin((c - 1.0) * 3.1416 / 0.9)) : 0.0; }`,
      'vGl = cGl * (cNw > 0.5 ? (0.35 + uNight * 2.0) : 1.0);', `
        if (cH > 0.5) { float a = -uTime * (cH > 1.5 ? 6.2832 / 60.0 : 6.2832 / 720.0) - (cH > 1.5 ? 0.0 : 1.2); transformed.xy = rot(transformed.xy - vec2(0.0, ${CY.toFixed(2)}), a) + vec2(0.0, ${CY.toFixed(2)}); }
        if (cV > 0.5) { transformed.xz = rot(transformed.xz, sin(uTime * 0.35) * 1.4); }
        if (cD != 0.0) { float hx = cD * 0.23; vec2 r = rot(vec2(transformed.x - hx, transformed.z - ${DZ.toFixed(2)}), -cD * dOpen() * 1.9); transformed.x = r.x + hx; transformed.z = r.y + ${DZ.toFixed(2)}; }
        if (cB > 0.5) { vec3 q = transformed; q.z -= ${DZ.toFixed(2)};
          if (cW != 0.0) { vec2 r = rot(vec2(q.x, q.y - ${DY.toFixed(2)}), cW * 0.5 * bow()); q.x = r.x; q.y = r.y + ${DY.toFixed(2)}; }
          vec2 r = rot(vec2(q.z, q.y - ${(DY - 0.12).toFixed(2)}), -0.5 * bow()); q.z = r.x; q.y = r.y + ${(DY - 0.12).toFixed(2)};
          float o = bOut(); q *= step(0.01, o); q.z += ${DZ.toFixed(2)} + mix(-0.35, 0.3, o); transformed = q; }
        if (cN > 0.5) { float c = cyc(), f = clamp((c - 1.0 - cN * 0.35) / 1.6, 0.0, 1.0), on = step(0.001, f) * step(f, 0.999);
          transformed = transformed * on * (0.6 + 0.6 * sin(f * 3.1416)) + vec3(0.25 * sin(f * 5.0 + cN * 2.0) + (cN - 2.0) * 0.2, ${(DY + 0.25).toFixed(2)} + f * 1.5, ${(DZ + 0.45).toFixed(2)}); }
        if (cP > 0.5) { transformed.xy = rot(transformed.xy - vec2(0.0, 2.17), 0.35 * sin(uTime * 3.1416 / 1.2)) + vec2(0.0, 2.17); }`, NGLOW, THREE.DoubleSide);
    clk = noSlim(new THREE.Mesh(merge(c, ['cGl', 'cNw', 'cH', 'cV', 'cD', 'cB', 'cW', 'cN', 'cP']), cm)); scene.add(clk);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const blockAt = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi >= w.SX - 2 || zi >= w.SZ - 2) return [-1, 0, 0]; const g = w.topSolid(xi, zi); return [g, w.get(xi, g, zi), w.get(xi, g + 1, zi)]; };
  const ground = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g < 0 || up || !b || b === w.B.WATER || b === w.B.LEAF ? -1 : g + 1; };
  const airCol = (x, y, z, h) => { const w = W(); for (let dy = 0; dy < h; dy++) if (w.get(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; };
  const bio = (x, z) => G.Lands && G.Lands.bioAt ? G.Lands.bioAt(x, z) : -1;
  const sandY = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g >= 0 && !up && b === w.B.SAND ? g + 1 : -1; };
  const near = (q, x, z, r) => q && q.on && Math.hypot(q.x - x, q.z - z) < r;
  function flatOK(x, y, z, pts, get, h, tol) { for (const [a, c] of pts) { const px = x + a, pz = z + c, g = get(px, pz); if (g < 0 || Math.abs(g - y) > tol) return false; if (!airCol(px, Math.max(g, y), pz, h)) return false; } return true; }
  const RING = (r, n) => { const p = []; for (let j = 0; j < n; j++) p.push([Math.cos(j * 6.2832 / n) * r, Math.sin(j * 6.2832 / n) * r]); return p; };
  const GAZE_P = [[0, 0], ...RING(1.4, 8), ...RING(2.6, 12)], CLK_P = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.6], [-1.4, 0], [1.4, 0], [0, -1.4]];
  function findGaze(me) {
    gz.on = false; const Z = G.Snooze && G.Snooze._m(), J = G.Jolly && G.Jolly._m();
    for (let r = 8; r <= 40; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.21, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 3 || near(Z && Z.lz, x, z, 15) || near(J && J.pe, x, z, 12)) continue; const y = sandY(x, z); if (y < 0) continue;
      if (!flatOK(x, y, z, GAZE_P, sandY, 4, 1)) continue;
      const th = Math.atan2(me.x - x, me.z - z) - 0.5; // 동생 얼굴(+z 쪽)이 나를 보게, 망원경은 옆으로
      gz.on = true; gz.x = x; gz.y = y; gz.z = z; sta.position.set(x, y - 0.05, z); sta.rotation.y = th; return; }
  }
  function findClock(me) {
    ck.on = false; const h = G.home || me, Wc = G.Welcome && G.Welcome._m();
    for (const d of [11, 13, 15, 17, 19, 22, 9]) for (const da of [0.75, -0.75, 1.05, -1.05, 0.5, -0.5, 1.4, -1.4, 2.0, -2.0]) {
      const yaw = (me.yaw || 0) + da, x = Math.floor(me.x - Math.sin(yaw) * d) + 0.5, z = Math.floor(me.z - Math.cos(yaw) * d) + 0.5;
      if (Math.hypot(x - h.x, z - h.z) > 34 || near(Wc && Wc.ac, x, z, 6.5)) continue; const y = ground(x, z); if (y < 0) continue;
      if (!flatOK(x, y, z, CLK_P, ground, 8, 0.5)) continue;
      ck.on = true; ck.x = x; ck.y = y; ck.z = z; clk.position.set(x, y, z); clk.rotation.y = Math.atan2(me.x - x, me.z - z); return; }
  }

  T.update = function (dt, o) {
    if (!yac) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; gz.on = ck.on = false; gT = 0; cT = 0.8; }
    // 🕰️ 시계탑 (왕국)
    if (w.mode === 'kingdom' && walk) {
      cT -= dt; if (cT <= 0) { cT = ck.on ? 4 : 1; const h = G.home || me;
        if (ck.on && !flatOK(ck.x, ck.y, ck.z, CLK_P, ground, 8, 0.5)) ck.on = false;
        if (!ck.on && Math.hypot(me.x - h.x, me.z - h.z) < 40) findClock(me); }
      clk.visible = ck.on && Math.hypot(ck.x - me.x, ck.z - me.z) < 90 && K.inView(o, ck.x, ck.y + 3.5, ck.z, 6);
      if (clk.visible) clk.material.color.setScalar(Math.max(0.62, lit));
    } else clk.visible = false;
    const cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO, Z = G.Snooze && G.Snooze._m();
    if (!cr || !Z) { yac.visible = hon.visible = sta.visible = false; return; }
    // ⛵ 요트 (등대 섬 둘레)
    yac.visible = !!(Z.li.on && Z.lig && Math.hypot(Z.li.x - me.x, Z.li.z - me.z) < 175 && K.inView(o, Z.li.x, w.SEA + 2, Z.li.z, YR * 1.3 + 4));
    if (yac.visible) { yac.position.copy(Z.lig.position); yac.material.color.setScalar(Math.max(0.65, lit)); }
    // 🍯 꿀 폭포 (곰 가족 옆 — 곰이 보일 때 같이)
    hon.visible = !!(Z.bea && Z.bea.visible);
    if (hon.visible) { hon.position.copy(Z.bea.position); hon.rotation.y = Z.bea.rotation.y; hon.material.color.setScalar(Math.max(0.62, lit)); }
    // 🔭 별 보는 도마뱀 (사막, 밤에만)
    const nOn = o.night > 0.45;
    if (nOn) { gT -= dt; if (gT <= 0) { gT = 3; if (!gz.on || Math.hypot(gz.x - me.x, gz.z - me.z) > 55 || sandY(gz.x, gz.z) < 0 || near(Z.lz, gz.x, gz.z, 14)) findGaze(me); } } else { gz.on = false; gT = 0; }
    sta.visible = nOn && gz.on && Math.hypot(gz.x - me.x, gz.z - me.z) < 70 && K.inView(o, gz.x, gz.y + 3, gz.z, 14);
    if (sta.visible) sta.material.color.setScalar(Math.max(0.68, lit));
  };
  T._hideAll = () => { for (const m of [yac, hon, sta, clk]) if (m) m.visible = false; };
  T._m = () => ({ yac, hon, sta, clk, gz, ck });
})(window.G);
