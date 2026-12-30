// J-City — 12/30 (2) 장식 네 가지
//   · 🛟 호수 나라 튜브 놀이터 (창조 세상, 낮): 오리 튜브를 탄 곰·토끼·고양이·개구리가 빙글빙글 둥둥, 가운데 뗏목 물 대포가 퐁퐁 물을 쏘고 비치볼이 튜브 사이를 통통
//   · 🏳 전쟁 진 편 성 위 꼬마 병사 셋: 하얀 깃발을 흔들며 훌쩍 → 깃발을 내리고 활짝 웃으며 손 흔들기(하트 둥실)
//   · 🌵 사막 선인장 꽃 (창조 세상): 가까운 선인장 꼭대기마다 분홍·노랑 꽃이 피었다 오므렸다, 밤엔 꽃이 반짝 + 벌새가 꽃 사이를 붕붕
//   · 🐒 짚라인 원숭이 형제 (창조 세상 큰 나무 숲): 높은 나무 마루에서 줄을 타고 쭉 내려와 폭신 방석에 착지 → 뛰어 돌아가 밧줄 사다리를 타고 다시 위로
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 (가까울 때·화면 안일 때만) · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const R = G.Romp = {};
  let K, tub, flg, cac, zip, key = '', tT = 0, fT = 0, cT = 0, zT = 0;
  const tu = { on: false, x: 0, z: 0 }, zp = { on: false, x: 0, y: 0, z: 0 }, ca = { on: false, x: -999, z: -999, n: 0 }, top = [0, 0];
  const NC = 10, uC = { value: [] }, uN = { value: 1 }, uSide = { value: 0 };
  for (let i = 0; i < NC; i++) uC.value.push(new THREE.Vector4(0, -200, 0, 0));
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const PA = 6.0, ZL = 6.0; // 짚라인: 높은 마루 높이 · 반 길이

  R.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, PK = 0xff9ab0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 5, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const sc = (q, s, x, y, z) => q.map(p => { p.m.premultiply(new THREE.Matrix4().makeScale(s, s, s)); if (x !== undefined) p.m.premultiply(new THREE.Matrix4().makeTranslation(x, y, z)); return p; });
    const A_ = (A, o) => Object.assign({}, A, o);

    // ---------- 🛟 튜브 놀이터 (물 위가 0) ----------
    const u = [];
    // 가운데 뗏목 + 물 대포
    u.push(cyl(1.25, 1.3, 0.32, 0, 0.02, 0, 0xc8955a, { uBo: 1 }, 14), cyl(1.28, 1.28, 0.06, 0, 0.2, 0, 0xffe05a, { uBo: 1 }, 14, true));
    for (let j = 0; j < 7; j++) u.push(bx(0.16, 0.05, 2.3, -1.0 + j * 0.33, 0.2, 0, j % 2 ? 0xb8854a : 0xd8a868, { uBo: 1 }));
    for (let j = 0; j < 8; j++) { const a = j * 0.785; u.push(sph(0.16, Math.cos(a) * 1.3, 0.1, Math.sin(a) * 1.3, 1, 0.8, 1, j % 2 ? 0xff5a5a : WH, { uBo: 1 }, 6, 4)); }
    const CN = { uCn: 1 };
    u.push(cyl(0.32, 0.4, 0.4, 0, 0.42, 0, 0x3aa0ff, A_(CN, { uBo: 1 }), 10)); // 받침
    u.push(sph(0.3, 0, 0.78, 0, 1, 0.9, 1, 0x5ac84a, CN, 10, 7), sph(0.09, -0.13, 1.02, 0.12, 1, 1, 1, WH, CN, 6, 4), sph(0.09, 0.13, 1.02, 0.12, 1, 1, 1, WH, CN, 6, 4), sph(0.045, -0.13, 1.03, 0.19, 1, 1, 1, BK, CN, 4, 3), sph(0.045, 0.13, 1.03, 0.19, 1, 1, 1, BK, CN, 4, 3)); // 개구리 대포 머리
    u.push({ g: new THREE.CylinderGeometry(0.12, 0.17, 0.6, 10), m: mtx(0, 0.86, 0.36, Math.PI / 2 - 0.5, 0, 0), c: 0xffb84a, a: CN }, torus(0.13, 0.035, 0, 1.0, 0.62, 0xff5a5a, CN, -0.5, 0, 0, Math.PI * 2, 10)); // 대포 입
    for (let j = 1; j <= 14; j++) u.push(sph(0.1, 0, 0, 0, 1, 1, 1, j % 3 ? 0x9ae0ff : WH, { uDr: j, uGl: 0.9 }, 5, 4)); // 물줄기
    for (let j = 1; j <= 6; j++) u.push(sph(0.08, 0, 0, 0, 1, 1.4, 1, 0xdff4ff, { uSp: j, uGl: 1.0 }, 4, 3)); // 퐁! 물방울
    // 오리 튜브 + 친구
    const KD = ['bear', 'bunny', 'cat', 'frog'], TC = [0xffe03a, 0xff7aa8, 0x6ad8ff, 0xffa84a];
    KD.forEach((kd, i) => { const k = i + 1, A = { uK: k };
      u.push(torus(0.62, 0.24, 0, 0.08, 0, TC[i], A, Math.PI / 2, 0, 0, Math.PI * 2, 16));
      for (let j = 0; j < 4; j++) u.push(torus(0.62, 0.245, 0, 0.08, 0, WH, A, Math.PI / 2, 0, j * 1.5708 + 0.3, 0.35, 4)); // 줄무늬
      u.push(sph(0.24, 0, 0.42, 0.72, 1, 1, 1, TC[i], A, 8, 6), sph(0.12, 0, 0.36, 0.98, 1.3, 0.55, 1.1, 0xff8a2a, A, 6, 4)); // 오리 머리 · 부리
      for (const s of [-1, 1]) u.push(sph(0.05, s * 0.11, 0.5, 0.92, 1, 1, 0.7, BK, A, 4, 3));
      u.push(cone(0.14, 0.3, 0, 0.3, -0.78, TC[i], A, -1.2, 0, 0, 4)); // 꼬리
      const bp = K.buddy(kd, A); bp[11].a = A_(A, { uAr: -1 }); bp[12].a = A_(A, { uAr: 1 });
      u.push(...sc(bp, 0.72, 0, -0.08, 0));
      u.push(torus(0.85, 0.035, 0, 0, 0, 0xeef8ff, { uRk: k, uGl: 0.7 }, Math.PI / 2, 0, 0, Math.PI * 2, 18)); }); // 물결 고리
    // 비치볼
    for (let j = 0; j < 6; j++) u.push({ g: new THREE.SphereGeometry(0.3, 4, 8, j * 1.0472, 1.0472), m: mtx(0, 0, 0), c: [0xff4a4a, WH, 0x3aa0ff, WH, 0xffe03a, WH][j], a: { uBl: 1 } });
    // 둘레 부표
    for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.39, x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4, A = { uBy: j + 1 };
      u.push(sph(0.24, x, 0.06, z, 1, 0.9, 1, j % 2 ? 0xff5a5a : 0xffe05a, A, 8, 5), cyl(0.03, 0.03, 0.5, x, 0.4, z, WH, A, 5), bx(0.24, 0.16, 0.02, x + 0.12, 0.56, z, RB[j % 7], A)); }
    const um = animLambert('romptube', `attribute float uGl, uBo, uCn, uDr, uSp, uK, uAr, uRk, uBl, uBy; varying float vGl; ${ROT}
      vec3 tp(float k, float t){ float a = t * 0.32 + k * 1.5708, r = 3.3 + 0.35 * sin(t * 0.7 + k * 2.0); return vec3(cos(a) * r, 0.0, sin(a) * r); }
      float tgt(){ return mod(floor(uTime / 2.6), 4.0); }
      vec3 aimP(){ return tp(tgt(), uTime) + vec3(0.0, 0.8, 0.0); }`,
      'vGl = uGl;', `
        float bob = 0.06 * sin(uTime * 1.7);
        if (uBo > 0.5) transformed.y += bob;
        if (uCn > 0.5) { vec3 d = aimP(); float an = atan(d.x, d.z); transformed.xz = rot(transformed.xz, -an); transformed.y += bob; }
        if (uDr > 0.5) { vec3 d = aimP(); vec3 S0 = vec3(normalize(d.xz).x * 0.75, 1.15, normalize(d.xz).y * 0.75);
          float f = fract(uTime * 1.1 + uDr / 14.0), hold = step(0.25, fract(uTime / 2.6));
          vec3 P = mix(S0, d, f) + vec3(0.0, sin(f * 3.1416) * 1.6, 0.0); transformed *= hold * (0.7 + 0.5 * sin(f * 3.1416)); transformed += P; }
        if (uSp > 0.5) { vec3 d = aimP(); float s = fract(uTime * 1.1 + uSp * 0.17), a = uSp * 1.047 + uTime;
          transformed *= step(0.25, fract(uTime / 2.6)) * (1.0 - s); transformed += d + vec3(cos(a) * s * 0.7, 0.2 + sin(s * 3.1416) * 0.7, sin(a) * s * 0.7); }
        if (uK > 0.5) { vec3 q = transformed, P = tp(uK - 1.0, uTime); float hit = (abs(uK - 1.0 - tgt()) < 0.5 && fract(uTime / 2.6) > 0.3) ? 1.0 : 0.0;
          if (uAr != 0.0) { vec2 r = rot(vec2(q.x - uAr * 0.2, q.y - 0.28), uAr * (0.9 + 0.6 * sin(uTime * 6.0 + uK) + hit * 0.6)); q.x = r.x + uAr * 0.2; q.y = r.y + 0.28; }
          q.xz = rot(q.xz, uTime * 0.5 + uK * 1.3); q.xy = rot(q.xy, 0.06 * sin(uTime * 2.0 + uK)); q.zy = rot(q.zy, 0.06 * cos(uTime * 1.6 + uK));
          q.y += 0.07 * sin(uTime * 2.3 + uK * 1.7) + hit * abs(sin(uTime * 9.0)) * 0.12;
          transformed = q + P; }
        if (uRk > 0.5) { float s = fract(uTime * 0.6 + uRk * 0.25); transformed.xz *= 0.8 + s * 1.2; transformed *= 1.0; transformed += tp(uRk - 1.0, uTime) + vec3(0.0, 0.02, 0.0); vGl = 0.7 * (1.0 - s); transformed.y *= 1.0 - s * 0.0; }
        if (uBl > 0.5) { float T = uTime / 1.5, n = mod(floor(T), 4.0), f = fract(T); vec3 A = tp(n, uTime) + vec3(0.0, 1.1, 0.0), B = tp(mod(n + 1.0, 4.0), uTime) + vec3(0.0, 1.1, 0.0);
          transformed.xz = rot(transformed.xz, uTime * 4.0); transformed.xy = rot(transformed.xy, uTime * 3.0); transformed += mix(A, B, f) + vec3(0.0, sin(f * 3.1416) * 2.4, 0.0); }
        if (uBy > 0.5) { transformed.y += 0.08 * sin(uTime * 1.9 + uBy * 1.3); }`, GLOW, THREE.DoubleSide);
    tub = noSlim(new THREE.Mesh(merge(u, ['uGl', 'uBo', 'uCn', 'uDr', 'uSp', 'uK', 'uAr', 'uRk', 'uBl', 'uBy']), um)); scene.add(tub);

    // ---------- 🏳 진 편 꼬마 병사 셋 (+z 앞, 발이 0) ----------
    const f = [], SK = 0xffd8b8;
    f.push(bx(5.2, 0.22, 1.3, 0, 0.11, 0, 0x8a5a36), bx(5.3, 0.06, 1.4, 0, 0.24, 0, 0xc8955a)); // 나무 마루
    for (let i = 0; i < 3; i++) { const k = i + 1, X = (i - 1) * 1.7, A = { fK: k };
      const q = [];
      q.push(cyl(0.2, 0.24, 0.42, 0, 0.5, 0, 0xe8e0d0, A, 10), bx(0.42, 0.06, 0.44, 0, 0.32, 0, 0x6a4a2a, A)); // 몸 · 허리띠
      for (const s of [-1, 1]) q.push(cyl(0.07, 0.07, 0.3, s * 0.1, 0.15, 0, 0x4a4a5a, A, 6), bx(0.12, 0.07, 0.18, s * 0.1, 0.03, 0.03, 0x3a2a1a, A)); // 다리 · 신발
      q.push(sph(0.24, 0, 0.94, 0, 1, 0.95, 1, SK, A, 10, 7)); // 머리
      for (let sd = 0; sd < 2; sd++) { const C = sd ? 0xd64a4a : 0x2f6fd6, B = A_(A, { fSd: sd + 1 });
        q.push(sph(0.26, 0, 1.02, -0.01, 1, 0.75, 1, C, B, 10, 5), cyl(0.3, 0.3, 0.04, 0, 0.98, 0, C, B, 12), cone(0.05, 0.16, 0, 1.28, -0.02, 0xffe05a, A, 0, 0, 0, 5)); // 투구
        q.push(cyl(0.21, 0.25, 0.2, 0, 0.6, 0.01, C, B, 10)); } // 웃옷
      for (const s of [-1, 1]) { q.push(sph(0.03, s * 0.08, 0.96, 0.21, 0.8, 1, 0.6, BK, A, 4, 3), sph(0.035, s * 0.14, 0.88, 0.19, 1, 0.6, 0.5, PK, A, 4, 3)); }
      q.push(torus(0.06, 0.016, 0, 0.88, 0.22, 0x8a2a2a, A_(A, { fSm: 1 }), 0, 0, Math.PI, Math.PI, 6)); // 웃는 입
      q.push(torus(0.05, 0.016, 0, 0.84, 0.22, 0x8a2a2a, A_(A, { fSm: -1 }), 0, 0, 0, Math.PI, 6)); // 시무룩 입
      for (const s of [-1, 1]) q.push(sph(0.03, s * 0.08, 0.9, 0.22, 0.7, 1.3, 0.7, 0x7ad0ff, A_(A, { fTe: s, fGl: 1 }), 4, 3)); // 눈물
      // 팔: 오른팔(깃발) · 왼팔(손 흔들기)
      q.push(cyl(0.055, 0.055, 0.32, 0.26, 0.62, 0, 0xe8e0d0, A_(A, { fAr: 1 }), 6), sph(0.06, 0.26, 0.46, 0, 1, 1, 1, SK, A_(A, { fAr: 1 }), 5, 4));
      q.push(cyl(0.055, 0.055, 0.32, -0.26, 0.62, 0, 0xe8e0d0, A_(A, { fAr: -1 }), 6), sph(0.06, -0.26, 0.46, 0, 1, 1, 1, SK, A_(A, { fAr: -1 }), 5, 4));
      // 깃대 + 하얀 깃발 (오른손)
      q.push(cyl(0.025, 0.025, 1.4, 0.26, -0.24, 0.05, 0x8a5a36, A_(A, { fAr: 1, fPo: 1 }), 5), sph(0.045, 0.26, -0.95, 0.05, 1, 1, 1, 0xffe05a, A_(A, { fAr: 1 }), 5, 4));
      const fg = new THREE.PlaneGeometry(1.0, 0.62, 6, 2); fg.translate(0.26 - 0.5, -0.62, 0.05);
      q.push({ g: fg, m: new THREE.Matrix4(), c: 0xffffff, a: A_(A, { fAr: 1, fPo: 1, fCl: 1, fGl: 0.25 }) });
      for (let j = 1; j <= 3; j++) q.push(sph(0.07, 0, 0, 0, 1, 1, 0.5, 0xff5a8a, A_(A, { fHt: j, fGl: 1.4 }), 5, 4), sph(0.07, 0.08, 0.03, 0, 1, 1, 0.5, 0xff5a8a, A_(A, { fHt: j, fGl: 1.4 }), 5, 4), cone(0.1, 0.14, 0.04, -0.07, 0, 0xff5a8a, A_(A, { fHt: j, fGl: 1.4 }), Math.PI, 0, 0, 5)); // 하트
      f.push(...sc(q, 1, X, 0.27, 0));
    }
    const fm = withU(animLambert('rompflag', `uniform float uSide; attribute float fGl, fK, fSd, fSm, fTe, fAr, fPo, fCl, fHt; varying float vGl; ${ROT}
      float fx(float k){ return (k - 2.0) * 1.7; }`, 'vGl = fGl;', `
        if (fK > 0.5) { vec3 q = transformed; q.x -= fx(fK); q.y -= 0.27; float c = mod(uTime + fK * 0.9, 9.0), sad = c < 4.5 ? 1.0 : 0.0, ch = smoothstep(4.3, 5.0, c) * (1.0 - smoothstep(8.6, 9.0, c));
          if (fSd > 0.5) q *= 1.0 - step(0.5, abs(fSd - 1.0 - uSide));
          if (fSm > 0.5) q *= ch; if (fSm < -0.5) q *= 1.0 - ch;
          if (fTe != 0.0) { float tf = fract(uTime * 1.3 + fTe * 0.4); q.y -= tf * 0.35; q *= (1.0 - ch) * (1.0 - tf * 0.5); q.x += fTe * tf * 0.03; }
          if (fCl > 0.5) { float d = max(0.0, 0.26 - q.x); q.z += sin(uTime * 7.0 - d * 7.0) * 0.12 * d; q.y += sin(uTime * 5.0 - d * 5.0) * 0.03 * d; }
          if (fAr > 0.5) { float sw = mix(0.28 * sin(uTime * 4.5 + fK), 0.4 * sin(uTime * 11.0 + fK), ch); float lift = mix(2.4, 2.85, ch); vec2 r = rot(vec2(q.x - 0.26, q.y - 0.76), lift + sw); q.x = r.x + 0.26; q.y = r.y + 0.76; }
          if (fAr < -0.5) { float lift = mix(0.15, 2.7 + 0.45 * sin(uTime * 10.0 + fK), ch); vec2 r = rot(vec2(q.x + 0.26, q.y - 0.76), -lift); q.x = r.x - 0.26; q.y = r.y + 0.76; }
          if (fHt > 0.5) { float hf = fract(uTime * 0.6 + fHt * 0.33); q *= ch * (1.0 - hf * 0.4) * 1.2; q += vec3(sin(hf * 9.0 + fHt) * 0.2, 1.4 + hf * 1.4, 0.15); vGl = 1.4; }
          else { q.y += ch * abs(sin(uTime * 7.0 + fK)) * 0.12; if (sad > 0.5) { vec2 r = rot(q.zy - vec2(0.0, 0.1), 0.12); q.z = r.x; q.y = r.y + 0.1; } }
          transformed = q + vec3(fx(fK), 0.27, 0.0); }`, GLOW, THREE.DoubleSide), { uSide });
    flg = noSlim(new THREE.Mesh(merge(f, ['fGl', 'fK', 'fSd', 'fSm', 'fTe', 'fAr', 'fPo', 'fCl', 'fHt']), fm)); scene.add(flg);

    // ---------- 🌵 선인장 꽃 (꽃 자리 = uC[k], 꽃 가운데가 0) ----------
    const c = [], PE = [[0xff6aa8, 0xffb0d0], [0xffd23a, 0xfff08a], [0xff7a4a, 0xffc08a], [0xd07aff, 0xf0c0ff]];
    const flower = (k, x, y, z, s, col, tilt, ry) => { const A = { cK: k, cBl: 1 }, q = [];
      for (let j = 0; j < 6; j++) { const a = j * 1.0472; q.push(sph(0.15, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, 1.5, 0.35, 0.8, j % 2 ? col[0] : col[1], A_(A, { cGl: 0.6, cNw: 1 }), 6, 4)); q[q.length - 1].m.multiply(new THREE.Matrix4().makeRotationY(-a)); }
      q.push(sph(0.08, 0, 0.1, 0, 1, 0.7, 1, 0xfff4a0, A_(A, { cGl: 0.9, cNw: 1 }), 6, 4));
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, ry, 0, 'YXZ')), new THREE.Vector3(s, s, s));
      return q.map(p => { p.m.premultiply(m); return p; }); };
    for (let k = 1; k <= NC; k++) { const col = PE[k % 4];
      c.push(...flower(k, 0, 0.02, 0, 2.2, col, 0, k));
      for (let j = 0; j < 3; j++) { const a = j * 2.094 + k; c.push(...flower(k, Math.cos(a) * 0.56, -0.3 - (j % 2) * 0.3, Math.sin(a) * 0.56, 1.05, PE[(k + j + 1) % 4], 1.25, -a + Math.PI / 2)); }
      for (let j = 0; j < 2; j++) { const a = j * 3.14 + k * 0.7; c.push(sph(0.07, Math.cos(a) * 0.62, 0.05, Math.sin(a) * 0.62, 1, 1.4, 1, 0x7ad04a, { cK: k }, 5, 4), sph(0.05, Math.cos(a) * 0.62, 0.14, Math.sin(a) * 0.62, 1, 1, 1, col[0], { cK: k }, 4, 3)); } // 꽃봉오리
      for (let j = 1; j <= 3; j++) c.push(cone(0.06, 0.16, 0, 0, 0, [0xfff07a, WH, col[1]][j - 1], { cK: k, cSk: j, cGl: 2.2 }, 0, 0, 0, 4)); } // 밤 반짝
    // 벌새
    const HB = { cHb: 1 };
    c.push(sph(0.1, 0, 0, 0, 1.6, 0.9, 0.9, 0x3ac87a, HB, 8, 5), sph(0.07, 0.04, -0.03, 0, 1.4, 0.8, 1, 0xff4a6a, HB, 6, 4), sph(0.075, 0.17, 0.05, 0, 1, 1, 1, 0x2aa86a, HB, 7, 5));
    c.push(cone(0.015, 0.24, 0.33, 0.04, 0, 0x3a2a2a, HB, 0, 0, -Math.PI / 2, 4), sph(0.02, 0.2, 0.08, 0.05, 1, 1, 1, BK, HB, 4, 3), sph(0.02, 0.2, 0.08, -0.05, 1, 1, 1, BK, HB, 4, 3));
    c.push(cone(0.06, 0.2, -0.2, 0, 0, 0x2a8a5a, HB, 0, 0, Math.PI / 2, 4));
    for (const s of [-1, 1]) c.push({ g: new THREE.PlaneGeometry(0.12, 0.3), m: mtx(0, 0.06, s * 0.17, Math.PI / 2, 0, 0), c: 0xbff0ff, a: { cHb: 1, cWg: s, cGl: 0.5 } });
    const cm = withU(animLambert('rompcac', `uniform vec4 uC[${NC}]; uniform float uN; attribute float cGl, cNw, cK, cBl, cSk, cHb, cWg; varying float vGl; ${ROT}
      vec4 slot(float k){ vec4 r = vec4(0.0); for (int i = 0; i < ${NC}; i++) if (float(i) == k) r = uC[i]; return r; }`,
      'vGl = cGl * (cNw > 0.5 ? (0.3 + uNight * 2.0) : 1.0);', `
        if (cK > 0.5) { vec4 S = slot(cK - 1.0); vec3 q = transformed;
          if (cBl > 0.5) { float o = 0.82 + 0.18 * sin(uTime * 1.3 + cK * 1.7); q.xz *= o; q.y *= 0.8 + 0.2 * o; q.xz = rot(q.xz, 0.15 * sin(uTime * 0.6 + cK)); }
          if (cSk > 0.5) { float ph = fract(uTime * 0.4 + cSk * 0.33 + cK * 0.21), a = cSk * 2.1 + cK + uTime * 0.6;
            q.xy = rot(q.xy, uTime * 3.0 + cSk); q *= sin(ph * 3.1416) * (0.4 + uNight * 1.4); q += vec3(cos(a) * 0.6, 0.3 + ph * 2.0, sin(a) * 0.6); }
          transformed = q * S.w + S.xyz; }
        if (cHb > 0.5) { vec3 q = transformed; float T = uTime / 3.2, n = floor(T), fr = fract(T), N = max(uN, 1.0);
          vec4 A = slot(mod(n, N)), B = slot(mod(n + 1.0, N)); float m = smoothstep(0.55, 1.0, fr);
          vec3 P = mix(A.xyz, B.xyz, m) + vec3(0.0, 0.5 + sin(m * 3.1416) * 1.6 + 0.06 * sin(uTime * 7.0), 0.0) + vec3(0.55, 0.0, 0.0) * (1.0 - m);
          vec2 d = B.xz - A.xz; float an = m > 0.01 && m < 0.99 && length(d) > 0.01 ? atan(d.y, d.x) : 3.1416;
          if (cWg != 0.0) { vec2 r = rot(vec2(q.z - cWg * 0.04, q.y - 0.06), cWg * 1.1 * sin(uTime * 55.0)); q.z = r.x + cWg * 0.04; q.y = r.y + 0.06; }
          q.xz = rot(q.xz, an); q *= 2.0 * A.w;
          transformed = q + P; }`, NGLOW, THREE.DoubleSide), { uC, uN });
    cac = noSlim(new THREE.Mesh(merge(c, ['cGl', 'cNw', 'cK', 'cBl', 'cSk', 'cHb', 'cWg']), cm)); scene.add(cac);

    // ---------- 🐒 짚라인 (가운데 0, 땅 0, 줄은 x 방향 — -x 가 높은 나무) ----------
    const z = [], TR = 0x8a5a36, TD = 0x6a4226, PL = 0xc8955a, RP = 0xd8b880, LF = [0x4ab04a, 0x3a9a44, 0x6ac85a];
    const AX = -ZL, BX = ZL, CA = PA + 1.7, CB = 2.0;
    z.push(cyl(0.55, 0.75, PA + 4, AX, (PA + 4) / 2 - 0.6, 0, TR, null, 10));
    for (let j = 0; j < 4; j++) z.push(bx(0.06, PA + 3, 0.12, AX + Math.cos(j * 1.57) * 0.62, (PA + 3) / 2 - 0.3, Math.sin(j * 1.57) * 0.62, TD, null, 0, j * 1.57, 0));
    z.push(cyl(1.5, 1.5, 0.22, AX, PA - 0.11, 0, PL, null, 16), torus(1.5, 0.05, AX, PA + 0.62, 0, RP, null, Math.PI / 2, 0, 0, Math.PI * 2, 18));
    for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.39; if (Math.cos(a) > 0.6) continue; z.push(cyl(0.05, 0.05, 0.65, AX + Math.cos(a) * 1.5, PA + 0.32, Math.sin(a) * 1.5, TD, null, 5)); }
    z.push(sph(2.1, AX, PA + 4.0, 0, 1.1, 0.8, 1.1, LF[0], null, 12, 8), sph(1.4, AX + 1.1, PA + 3.4, 0.7, 1, 0.8, 1, LF[1], null, 9, 6), sph(1.4, AX - 1.0, PA + 3.5, -0.8, 1, 0.8, 1, LF[2], null, 9, 6));
    for (let j = 0; j < 3; j++) { const a = j * 2.1 + 0.5, bx0 = AX + Math.cos(a) * 1.7, bz0 = Math.sin(a) * 1.7; for (let l = 0; l < 4; l++) z.push(sph(0.09, bx0 + (l - 1.5) * 0.08, PA + 3.0, bz0, 0.7, 2.0, 0.7, 0xffe03a, null, 5, 4)); z.push(cyl(0.03, 0.03, 0.2, bx0, PA + 3.3, bz0, 0x6a8a2a, null, 4)); } // 바나나
    // 밧줄 사다리 (-x 바깥)
    const LX = AX - 1.55;
    for (const zz of [-0.28, 0.28]) z.push(beam([LX, PA, zz], [LX, -0.2, zz], 0.05, RP, null));
    for (let y = 0.4; y < PA; y += 0.5) z.push(bx(0.08, 0.06, 0.6, LX, y, 0, PL));
    // 출발대 기둥 · 깃발
    z.push(cyl(0.08, 0.1, 2.3, AX + 1.25, PA + 1.0, 0, TD, null, 6), bx(0.5, 0.32, 0.03, AX + 1.25 + 0.27, PA + 1.95, 0, 0xff5a5a, { zFl: 1 }));
    // 도착 기둥 + 폭신 방석
    z.push(cyl(0.14, 0.18, CB + 0.6, BX + 0.9, (CB + 0.6) / 2, 0, TD, null, 8), cyl(0.18, 0.18, 0.08, BX + 0.9, CB + 0.6, 0, 0xffe05a, null, 8));
    for (let j = 0; j < 3; j++) z.push(bx(1.4, 0.22, 1.4, BX + 0.1, 0.11 + j * 0.2, 0, [0xff7aa8, 0xffe05a, 0x6ad8ff][j], null, 0, j * 0.25, 0));
    // 줄
    z.push(beam([AX + 1.25, CA, 0], [BX + 0.9, CB + 0.5, 0], 0.06, 0x6a6a74, null));
    // 원숭이 (+x 앞, 발이 0)
    const BR = 0x9a6a3a, TN = 0xf0c898, CAP = [0xff4a4a, 0x3aa0ff, 0x5ac84a];
    const monkey = k => { const A = { zK: k }, q = [];
      q.push(sph(0.22, 0, 0.42, 0, 1, 1.15, 0.9, BR, A, 10, 7), sph(0.14, 0.08, 0.4, 0, 0.9, 1.1, 0.9, TN, A, 8, 5)); // 몸 · 배
      q.push(sph(0.2, 0.03, 0.8, 0, 1, 0.95, 1, BR, A, 10, 7), sph(0.15, 0.13, 0.78, 0, 0.8, 0.85, 1.05, TN, A, 8, 6)); // 머리 · 얼굴
      for (const s of [-1, 1]) { q.push(sph(0.08, 0.0, 0.84, s * 0.21, 0.5, 1, 1, BR, A, 6, 4), sph(0.05, 0.02, 0.84, s * 0.22, 0.5, 1, 1, TN, A, 5, 4)); // 귀
        q.push(sph(0.03, 0.25, 0.84, s * 0.065, 0.6, 1.1, 0.8, BK, A, 4, 3), sph(0.025, 0.24, 0.75, s * 0.11, 0.5, 0.6, 1, PK, A, 4, 3)); // 눈 · 볼
        q.push(cyl(0.045, 0.04, 0.36, 0, 0.62, s * 0.24, BR, A_(A, { zAr: s }), 5), sph(0.05, 0, 0.44, s * 0.24, 1, 1, 1, TN, A_(A, { zAr: s }), 5, 4)); // 팔
        q.push(cyl(0.05, 0.045, 0.24, 0, 0.12, s * 0.1, BR, A_(A, { zLg: s }), 5), sph(0.05, 0.04, 0.01, s * 0.1, 1.3, 0.6, 1, TN, A_(A, { zLg: s }), 5, 4)); } // 다리
      q.push(torus(0.06, 0.016, 0.26, 0.72, 0, 0x8a2a2a, A, 0, Math.PI / 2, Math.PI, Math.PI, 6)); // 입
      q.push(cyl(0.16, 0.19, 0.12, 0, 0.98, 0, CAP[k - 1], A, 10), bx(0.18, 0.03, 0.22, 0.15, 0.93, 0, CAP[k - 1], A)); // 모자
      for (let j = 0; j < 6; j++) q.push(sph(0.045, -0.2 - j * 0.07, 0.3 + Math.sin(j * 0.8) * 0.18 + j * 0.04, 0, 1, 1, 1, BR, A_(A, { zTl: j + 1 }), 5, 4)); // 꼬불 꼬리
      return q; };
    for (let k = 1; k <= 3; k++) z.push(...monkey(k));
    for (let k = 1; k <= 3; k++) { const A = { zH: k }; z.push(cyl(0.09, 0.09, 0.08, 0, 0, 0, 0xffe05a, A, 8), bx(0.03, 0.42, 0.03, 0, -0.25, 0, 0x5a5a62, A), bx(0.36, 0.05, 0.05, 0, -0.46, 0, CAP[k - 1], A)); } // 도르래 손잡이
    for (let k = 1; k <= 3; k++) for (let j = 1; j <= 5; j++) z.push(sph(0.09, 0, 0, 0, 1, 1, 1, [0xfff07a, WH, 0xffc0e0][j % 3], { zK2: k, zSk: j, zGl: 1.6 }, 4, 3)); // 착지 반짝
    const zm = animLambert('rompzip', `attribute float zGl, zK, zAr, zLg, zTl, zH, zK2, zSk, zFl; varying float vGl; ${ROT}
      const vec3 CA_ = vec3(${(AX + 1.25).toFixed(2)}, ${CA.toFixed(2)}, 0.0), CB_ = vec3(${(BX + 0.9).toFixed(2)}, ${(CB + 0.5).toFixed(2)}, 0.0);
      float cy(float k){ return mod(uTime + (k - 1.0) * 4.67, 14.0); }
      // 0~3.2 쭉 내려가기 · 3.2~3.8 방석 착지 · 3.8~7.6 뛰어 돌아가기 · 7.6~11 사다리 오르기 · 11~14 마루에서 기다리기
      vec3 ln(float s){ return mix(CA_, CB_, s) - vec3(0.0, sin(s * 3.1416) * 0.35, 0.0); }
      float MS = 1.2;
      vec3 mpos(float c, out float mode){
        if (c < 3.2) { mode = 0.0; float s = c / 3.2; s = s * s * 0.6 + s * 0.4; return ln(s) - vec3(0.0, 0.51 + 1.24 * MS, 0.0); }
        if (c < 3.8) { mode = 1.0; float f = (c - 3.2) / 0.6; vec3 a = ln(1.0) - vec3(0.0, 0.51 + 1.24 * MS, 0.0), b = vec3(${(BX + 0.1).toFixed(2)}, 0.62, 0.0); return mix(a, b, f) + vec3(0.0, sin(f * 3.1416) * 0.5, 0.0); }
        if (c < 7.6) { mode = 2.0; float f = (c - 3.8) / 3.8; return mix(vec3(${(BX + 0.1).toFixed(2)}, 0.62, 0.0), vec3(${(AX - 1.85).toFixed(2)}, 0.0, 0.0), f) * vec3(1.0, 1.0 - min(1.0, f * 4.0), 1.0) + vec3(0.0, abs(sin(c * 9.0)) * 0.14, 0.0); }
        if (c < 11.0) { mode = 3.0; float f = (c - 7.6) / 3.4; return vec3(${(AX - 1.85).toFixed(2)}, f * ${PA.toFixed(2)} + abs(sin(c * 6.0)) * 0.08, 0.0); }
        mode = 4.0; float f = smoothstep(11.0, 12.5, c); return mix(vec3(${(AX - 1.85).toFixed(2)}, ${PA.toFixed(2)}, 0.0), vec3(${(AX + 1.0).toFixed(2)}, ${PA.toFixed(2)}, 0.0), f); }`,
      'vGl = zGl;', `
        if (zFl > 0.5) transformed.z += sin(uTime * 6.0 + transformed.x * 6.0) * 0.06 * max(0.0, transformed.x - ${(AX + 1.25).toFixed(2)});
        if (zK > 0.5) { vec3 q = transformed; MS = zK == 2.0 ? 1.25 : 1.5; float c = cy(zK), md; vec3 P = mpos(c, md); float dir = 1.0;
          if (zAr != 0.0) { float a = md < 0.5 ? 2.9 : md > 2.5 && md < 3.5 ? 2.5 + 0.6 * sin(c * 12.0 + zAr) : md > 3.5 ? (zAr > 0.0 ? 2.6 + 0.4 * sin(uTime * 9.0) : 0.3) : 0.6 * sin(c * 12.0 + zAr * 1.57);
            vec2 r = rot(vec2(q.x, q.y - 0.76), a * (md > 1.5 && md < 2.5 ? 1.0 : 1.0)); q.x = r.x; q.y = r.y + 0.76; if (md < 0.5) q.y += 0.12; }
          if (zLg != 0.0) { float a = md < 0.5 ? 0.7 + 0.5 * sin(uTime * 5.0 + zLg) : md > 1.5 && md < 2.5 ? 0.8 * sin(c * 18.0 + zLg * 1.57) : md > 2.5 && md < 3.5 ? 0.6 * sin(c * 12.0 - zLg) : 0.0;
            vec2 r = rot(vec2(q.x, q.y - 0.24), a); q.x = r.x; q.y = r.y + 0.24; }
          if (zTl > 0.5) { q.z += sin(uTime * 5.0 + zTl * 0.7) * 0.06 * zTl * 0.3; q.y += md < 0.5 ? zTl * 0.03 : 0.0; }
          if (md > 1.5 && md < 2.5) dir = -1.0;
          if (dir < 0.0) q.xz = rot(q.xz, 3.1416);
          if (md < 0.5) q.xy = rot(q.xy, -0.25 + 0.15 * sin(uTime * 4.0));
          transformed = q * MS + P; }
        if (zH > 0.5) { float c = cy(zH), s = c < 3.2 ? (c / 3.2) * (c / 3.2) * 0.6 + (c / 3.2) * 0.4 : c < 4.0 ? 1.0 : c < 10.5 ? 1.0 - smoothstep(4.0, 10.5, c) : 0.0;
          transformed += ln(s) + vec3(0.0, -0.05, 0.0); }
        if (zSk > 0.5) { float c = cy(zK2), s = clamp((c - 3.75) / 0.8, 0.0, 1.0), a = zSk * 1.2566 + zK2;
          transformed *= step(3.75, c) * step(c, 4.55) * (1.0 - s) * 1.3; transformed += vec3(${(BX + 0.1).toFixed(2)} + cos(a) * s * 0.9, 0.8 + sin(s * 3.1416) * 0.9, sin(a) * s * 0.9); }`, GLOW, THREE.DoubleSide);
    zip = noSlim(new THREE.Mesh(merge(z, ['zGl', 'zK', 'zAr', 'zLg', 'zTl', 'zH', 'zK2', 'zSk', 'zFl']), zm)); scene.add(zip);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const blockAt = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi >= w.SX - 2 || zi >= w.SZ - 2) return [-1, 0, 0]; const g = w.topSolid(xi, zi); return [g, w.get(xi, g, zi), w.get(xi, g + 1, zi)]; };
  const ground = (x, z) => { const w = W(), [g, b, up] = blockAt(x, z); return g < 0 || up || !b || b === w.B.WATER || b === w.B.LEAF ? -1 : g + 1; };
  const airCol = (x, y, z, h) => { const w = W(); for (let dy = 0; dy < h; dy++) if (w.get(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; };
  const bio = (x, z) => G.Lands && G.Lands.bioAt ? G.Lands.bioAt(x, z) : -1;
  const wet = (x, z) => K.isWaterTop(x, z);
  const TRING = []; for (let j = 0; j < 16; j++) TRING.push([Math.cos(j * 0.3927) * 7.4, Math.sin(j * 0.3927) * 7.4]); for (let j = 0; j < 8; j++) TRING.push([Math.cos(j * 0.785) * 4.2, Math.sin(j * 0.785) * 4.2]); TRING.push([0, 0]);
  const tWide = (x, z) => { for (const [a, c] of TRING) if (!wet(x + a, z + c)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Eve && G.Eve._m().ps, G.Melody && G.Melody._m().pk, G.Drift && G.Drift._m().bp, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh, G.Relic && G.Relic._m().lb, G.Welcome && G.Welcome._m().fe]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 12) return true; return false; };
  function findTube(me) {
    let b = null, bd = 1e9;
    for (let r = 6; r <= 40; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.27, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5, d = Math.hypot(x - me.x, z - me.z);
      if (d >= bd || bio(x, z) !== 2 || !tWide(x, z) || crowd(x, z)) continue; bd = d; b = [x, z]; }
    tu.on = !!b; if (b) { tu.x = b[0]; tu.z = b[1]; tub.position.set(tu.x, W().SEA + 0.9, tu.z); tub.scale.setScalar(1.3); }
  }
  function findCactus(me) {
    const w = W(), CB = w.B.COLOR + 4, got = [];
    ca.x = me.x; ca.z = me.z;
    for (let dx = -34; dx <= 34; dx++) for (let dz = -34; dz <= 34; dz++) { const x = Math.floor(me.x) + dx, z = Math.floor(me.z) + dz; if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2) continue;
      const g = w.topSolid(x, z); if (g < 1 || w.get(x, g, z) !== CB || w.get(x, g - 1, z) !== CB || w.get(x, g + 1, z)) continue;
      got.push([dx * dx + dz * dz, x + 0.5, g + 1, z + 0.5]); }
    got.sort((a, b) => a[0] - b[0]); ca.n = Math.min(NC, got.length); uN.value = Math.max(1, ca.n);
    for (let i = 0; i < NC; i++) { const v = uC.value[i]; if (i < ca.n) v.set(got[i][1], got[i][2], got[i][3], 1); else v.set(0, -200, 0, 0); }
    ca.on = ca.n > 0;
  }
  function zipOk(x, y, z, ux, uz) { const vx = -uz, vz = ux;
    for (let t = -ZL - 2; t <= ZL + 2; t += 1) for (const cc of [-1.2, 0, 1.2]) { const px = x + ux * t + vx * cc, pz = z + uz * t + vz * cc, h = ground(px, pz);
      if (h < 0 || h > y + 1 || h < y - 1.5) return false;
      const s = Math.max(0, Math.min(1, (t + ZL) / (2 * ZL))), ch = Math.abs(t + ZL) < 2.2 ? PA + 7 : (PA + 2.2) * (1 - s) + 2.8 * s + 0.6;
      if (!airCol(px, Math.max(h, y), pz, Math.ceil(y + ch - Math.max(h, y)))) return false; }
    return true; }
  function findZip(me) {
    zp.on = false; const jb = G.Jolly && G.Jolly._m().bd, DIRS = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4, Math.PI, -Math.PI / 2];
    for (let r = 9; r <= 46; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.19, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5;
      if (bio(x, z) !== 4) continue; const y = ground(x, z); if (y < 0) continue; if (jb && jb.on && Math.hypot(jb.x - x, jb.z - z) < 18) continue;
      for (const th of DIRS) { const ux = Math.cos(th), uz = Math.sin(th); if (!zipOk(x, y, z, ux, uz)) continue;
        zp.on = true; zp.x = x; zp.y = y; zp.z = z; zip.position.set(x, y, z); zip.rotation.y = -th; return; } }
  }
  function castleTop(w) { for (let i = 0; i < 2; i++) { const cx = (i ? w.SX - 17 : 6) + 5, cz = w.SZ / 2; let h = 0; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) h = Math.max(h, w.topSolid(cx + a, cz + b)); top[i] = h + 1; } }

  R.update = function (dt, o) {
    if (!tub) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; tu.on = zp.on = ca.on = false; ca.x = ca.z = -999; tT = fT = cT = zT = 0; }
    // 🏳 진 편 꼬마 병사 (전쟁)
    flg.visible = false;
    if (w.mode === 'war' && G.War && G.War.on) { const S = G.War.S(); let ls = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp <= 0 && S[1 - i] && S[1 - i].hp > 0) ls = i;
      if (ls >= 0) { fT -= dt; if (fT <= 0) { fT = 3; castleTop(w); }
        const x = (ls ? w.SX - 17 : 6) + 5.5, z = w.SZ / 2 + 0.5, y = top[ls];
        flg.visible = K.inView(o, x, y + 2, z, 9);
        if (flg.visible) { uSide.value = ls; flg.position.set(x, y, z); flg.rotation.y = ls ? -Math.PI / 2 : Math.PI / 2; flg.scale.setScalar(2.1); flg.material.color.setScalar(Math.max(0.7, lit)); } }
      else fT = 0; }
    const cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (!cr) { tub.visible = cac.visible = zip.visible = false; return; }
    // 🛟 튜브 놀이터 (호수 나라, 낮)
    const day = o.night < 0.45;
    tT -= dt; if (tT <= 0) { tT = 3; const far = !tu.on || Math.hypot(tu.x - me.x, tu.z - me.z) > 46 || !tWide(tu.x, tu.z); if (far && day && bio(me.x, me.z) === 2) findTube(me); else if (far || !day) tu.on = false; }
    tub.visible = tu.on && Math.hypot(tu.x - me.x, tu.z - me.z) < 60 && K.inView(o, tu.x, W().SEA + 1.5, tu.z, 7);
    if (tub.visible) tub.material.color.setScalar(Math.max(0.65, lit));
    // 🌵 선인장 꽃 (사막)
    cT -= dt; if (cT <= 0) { cT = 3; if (bio(me.x, me.z) === 3) { if (Math.hypot(ca.x - me.x, ca.z - me.z) > 10) findCactus(me); } else if (Math.hypot(ca.x - me.x, ca.z - me.z) > 50) ca.on = false; }
    cac.visible = ca.on;
    if (cac.visible) cac.material.color.setScalar(Math.max(0.65, lit));
    // 🐒 짚라인 (큰 나무 숲)
    zT -= dt; if (zT <= 0) { zT = 3; if (!zp.on || Math.hypot(zp.x - me.x, zp.z - me.z) > 60) findZip(me); }
    zip.visible = zp.on && Math.hypot(zp.x - me.x, zp.z - me.z) < 75 && K.inView(o, zp.x, zp.y + 4, zp.z, 10);
    if (zip.visible) zip.material.color.setScalar(Math.max(0.6, lit));
  };
  R._hideAll = () => { for (const m of [tub, flg, cac, zip]) if (m) m.visible = false; };
  R._m = () => ({ tub, flg, cac, zip, tu, zp, ca, top, uC });
})(window.G);
