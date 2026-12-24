// J-City — 연못가 물레방아 오두막(물레가 빙글빙글, 물받이에서 물이 쏟아지고 물보라 반짝, 곰 방앗간 아저씨 — 왕국·창조)
//          · 하늘을 나는 종이비행기 편대(알록달록 다섯 대가 차례로 빙글 재주넘기, 무지개 점 꼬리 — 세 세계 낮)
//          · 밤 풀밭 오소리 가족 등불 산책(엄마·아기 둘이 등불을 들고 동그랗게 걸어요, 둘레에 반딧불 — 왕국·창조 밤)
//          · 전쟁 세상 응원 열기구(파랑·빨강 편 열기구가 성 뒤에 둥실, 이긴 편 열기구에서 꽃잎이 팔랑팔랑)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 체력을 보고 그리기만 해요).
// 그리기 호출: 물레방아 1 · 종이비행기 1 · 오소리 1(밤) · 응원 열기구 1(전쟁) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const M = G.Mill = {};
  let K, mill, planes, fam, chr, sFam, key = '', findT = 0, rest = 9;
  const ml = { on: false, x: 0, y: 0, z: 0 }, pl = { on: false, x: 0, y: 0, z: 0, a: 0, go: 0 };
  const uP0 = { value: new THREE.Vector3() }, uP1 = { value: new THREE.Vector3() }, uW = { value: -1 };
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const oct = r => new THREE.SphereGeometry(r, 4, 2); // 다이아몬드 알갱이 (인덱스 있는 모양이라 merge 에 넣을 수 있어요)
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };

  M.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, WD = 0x9a6a3a, WD2 = 0x7a4a22, PKM = 0xffa0b8;

    // ---------- 🌊⚙️ 물레방아 오두막 (오두막 가운데 0, 물 쪽 +x, 물레 가운데 높이 WY) ----------
    const o = [], WX = 2.05, WY = 0.95, WR = 1.25, WL = { aWh: 1 };
    o.push(bx(2.7, 0.35, 2.5, 0, 0.17, 0, 0x9a948a), bx(2.4, 1.7, 2.2, 0, 1.2, 0, 0xfff0d6, { aGl: 0.05 }));
    for (const [x, z] of [[-1.2, -1.1], [1.2, -1.1], [-1.2, 1.1], [1.2, 1.1]]) o.push(bx(0.2, 1.75, 0.2, x, 1.2, z, WD2)); // 나무 기둥
    o.push(bx(2.45, 0.16, 2.25, 0, 2.08, 0, WD2));
    o.push({ g: new THREE.ConeGeometry(2.25, 1.45, 4), m: mtx(0, 2.85, 0, 0, Math.PI / 4, 0), c: 0xd8503a }, { g: new THREE.ConeGeometry(0.5, 0.42, 4), m: mtx(0, 3.4, 0, 0, Math.PI / 4, 0), c: 0xffd23a }); // 지붕
    o.push(bx(0.42, 1.0, 0.42, -0.6, 3.0, -0.5, 0xb05a3a), bx(0.5, 0.12, 0.5, -0.6, 3.5, -0.5, 0x8a3a2a)); // 굴뚝
    o.push(bx(0.75, 1.15, 0.08, -0.35, 0.92, 1.12, 0x8a5a2a), bx(0.85, 0.1, 0.1, -0.35, 1.54, 1.13, GD), sph(0.05, -0.1, 0.92, 1.18, 1, 1, 1, GD, null, 5, 4)); // 문 (+z)
    for (const [x, z, ry] of [[0.55, 1.12, 0], [0, -1.12, 0], [-1.22, 0, Math.PI / 2]]) {
      o.push(bx(0.55, 0.5, 0.06, x, 1.35, z, 0xffd86a, { aWn: 1, aGl: 0.5 }, 0, ry, 0), bx(0.65, 0.07, 0.08, x, 1.62, z, 0xffffff, null, 0, ry, 0), bx(0.07, 0.5, 0.08, x, 1.35, z, 0xffffff, null, 0, ry, 0)); // 창문 (밤엔 노란 불빛)
      const dz = ry ? 0 : Math.sign(z) * 0.18, dx = ry ? -0.18 : 0; o.push(bx(ry ? 0.2 : 0.62, 0.16, ry ? 0.62 : 0.2, x + dx, 1.02, z + dz, 0xb07a3a));
      for (let k = 0; k < 3; k++) o.push(sph(0.08, x + dx + (ry ? 0 : (k - 1) * 0.2), 1.16, z + dz + (ry ? (k - 1) * 0.2 : 0), 1, 1, 1, [0xff6a9a, 0xffe03a, 0xb08aff][k], { aGl: 0.4 }, 5, 4)); } // 꽃 상자
    // 물레 (x 축으로 빙글)
    for (const x of [WX - 0.3, WX + 0.3]) o.push({ g: new THREE.TorusGeometry(WR, 0.07, 4, 18), m: mtx(x, WY, 0, 0, Math.PI / 2, 0), c: WD, a: WL }, { g: new THREE.TorusGeometry(WR * 0.45, 0.05, 4, 10), m: mtx(x, WY, 0, 0, Math.PI / 2, 0), c: WD, a: WL });
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832, c = Math.cos(a), s = Math.sin(a);
      o.push(bx(0.72, 0.08, 0.42, WX, WY + s * (WR - 0.05), c * (WR - 0.05), k % 2 ? 0x5aa0e0 : WD, WL, a, 0, 0)); // 물 받는 날개
      if (k % 2 === 0) for (const x of [WX - 0.3, WX + 0.3]) o.push(beam([x, WY, 0], [x, WY + s * WR, c * WR], 0.06, WD2, WL)); }
    o.push(cyl(0.16, 0.16, 0.8, 0, 0, 0, 0xffd23a, WL, 8)); o[o.length - 1].m = mtx(WX, WY, 0, 0, 0, Math.PI / 2);
    o.push(beam([1.15, WY, 0], [WX + 0.45, WY, 0], 0.12, 0x6a6a70)); // 굴대
    // 물받이 홈통 (위에서 물이 쏟아져요)
    o.push(bx(0.5, 0.12, 1.2, WX, WY + WR + 0.55, -0.95, WD2), bx(0.5, 0.25, 0.06, WX, WY + WR + 0.65, -0.37, WD2), bx(0.06, 0.25, 1.2, WX - 0.25, WY + WR + 0.65, -0.95, WD2), bx(0.06, 0.25, 1.2, WX + 0.25, WY + WR + 0.65, -0.95, WD2));
    o.push(beam([WX, 0, -1.4], [WX, WY + WR + 0.5, -1.4], 0.12, WD2));
    o.push(bx(0.36, 0.06, 1.1, WX, WY + WR + 0.62, -0.9, 0x6ac8ff, { aGl: 0.6, aFw: 1 })); // 홈통 물
    o.push(bx(0.34, 0.7, 0.08, WX, WY + WR + 0.22, -0.32, 0x8ad8ff, { aGl: 0.8, aFw: 2 })); // 쏟아지는 물
    // 물보라 (물레 아래 양쪽에서 퐁퐁)
    for (let k = 0; k < 14; k++) o.push({ g: oct(0.11 + (k % 3) * 0.03), m: mtx(0, 0, 0), c: k % 3 ? 0xd8f4ff : 0xffffff, a: { aSp: k + 1, aGl: 1.4 } });
    // 곰 방앗간 아저씨 (문 옆 의자에 앉아 손 흔들기) + 밀가루 자루
    o.push(bx(0.8, 0.3, 0.4, 0.75, 0.5, 1.45, WD), bx(0.08, 0.35, 0.08, 0.42, 0.17, 1.45, WD2), bx(0.08, 0.35, 0.08, 1.08, 0.17, 1.45, WD2));
    o.push(...place(scaleM(buddy('bear', { aBr: 1 }), 0.95), mtx(0.75, 0.65, 1.5)));
    o.push(bx(0.5, 0.08, 0.5, 0.75, 1.68, 1.52, 0xffffff, { aBr: 1 }), cyl(0.2, 0.24, 0.24, 0.75, 1.82, 1.52, 0xffffff, { aBr: 1 }, 8)); // 하얀 방앗간 모자
    for (const [x, z] of [[-1.0, 1.55], [-0.72, 1.7]]) o.push(sph(0.26, x, 0.32, z, 1, 1.2, 1, 0xf4ecd8, null, 7, 5), cyl(0.06, 0.1, 0.14, x, 0.68, z, 0xd8c8a0, null, 6));
    // 🐭 꼬마 생쥐가 밀가루 자루를 영차영차 (왼쪽 자루 더미 → 문 옆 자루 더미, 갈 땐 자루를 지고 올 땐 빈손)
    for (const [x, z, k] of [[-2.75, 1.8, 0], [-2.6, 2.15, 1], [-2.7, 2.0, 2]]) o.push(sph(0.2, x, k === 2 ? 0.5 : 0.22, z, 1, 1.15, 1, 0xf4ecd8, null, 7, 5), cyl(0.05, 0.08, 0.1, x, k === 2 ? 0.76 : 0.48, z, 0xd8c8a0, null, 6));
    { const A = { aMs: 1 }, GY = 0xb8b8c4;
      o.push(sph(0.2, 0, 0.2, 0, 1.3, 1, 1, GY, A, 8, 6), sph(0.15, 0.25, 0.3, 0, 1.1, 1, 1, GY, A, 8, 6), sph(0.04, 0.42, 0.29, 0, 1, 1, 1, PKM, A, 5, 4));
      for (const s of [-1, 1]) o.push(sph(0.1, 0.2, 0.46, s * 0.12, 0.5, 1, 1, GY, A, 7, 5), sph(0.065, 0.225, 0.46, s * 0.12, 0.3, 1, 1, PKM, A, 5, 4), sph(0.028, 0.36, 0.35, s * 0.07, 1, 1.2, 1, BK, A, 4, 3), bx(0.08, 0.1, 0.07, 0.05, 0.05, s * 0.12, PKM, A));
      o.push(beam([-0.24, 0.18, 0], [-0.45, 0.32, 0], 0.025, PKM, A), beam([-0.45, 0.32, 0], [-0.55, 0.5, 0], 0.02, PKM, A));
      o.push(bx(0.06, 0.24, 0.06, 0.12, 0.45, 0.12, GY, A), bx(0.06, 0.24, 0.06, 0.12, 0.45, -0.12, GY, A)); // 자루를 받친 두 팔
      o.push(bx(0.18, 0.05, 0.3, 0.24, 0.42, 0, 0xff4a4a, A)); // 빨간 머리띠
      o.push(sph(0.2, 0.03, 0.66, 0, 1.15, 0.8, 1, 0xf4ecd8, { aMs: 1, aSk: 1 }, 7, 5), cyl(0.04, 0.07, 0.08, 0.03, 0.83, 0, 0xd8c8a0, { aMs: 1, aSk: 1 }, 6)); }
    const mm = animLambert('watermill', `attribute float aGl, aWh, aWn, aFw, aSp, aBr, aMs, aSk; varying float vGl;`, `vGl = aGl + aWn * smoothstep(0.3, 0.6, uNight) * 1.7;`, `
        if (aWh > 0.5) { float a = -uTime * 1.1, c = cos(a), s = sin(a); vec2 q = transformed.yz - vec2(${WY.toFixed(2)}, 0.0); transformed.yz = vec2(${WY.toFixed(2)}, 0.0) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aFw > 1.5) { transformed.z += sin(uTime * 9.0 + transformed.y * 6.0) * 0.03; transformed.x *= 1.0 + sin(uTime * 13.0 + transformed.y * 9.0) * 0.06; }
        if (aSp > 0.5) { float k = aSp, side = mod(k, 2.0) * 2.0 - 1.0, t = fract(uTime * 0.9 + k * 0.173);
          transformed *= (1.0 - t) * smoothstep(0.0, 0.08, t);
          transformed += vec3(${WX.toFixed(2)} + (fract(k * 0.37) - 0.5) * 0.7, -0.05 + t * (1.6 + fract(k * 0.61)) - t * t * 2.0, side * (0.9 + t * (0.6 + fract(k * 0.29) * 0.8))); }
        if (aMs > 0.5) { float t = fract(uTime * 0.11), go = step(t, 0.5), p = t < 0.5 ? t * 2.0 : 2.0 - t * 2.0, e = smoothstep(0.0, 0.1, p) * (1.0 - smoothstep(0.9, 1.0, p));
          if (aSk > 0.5) transformed *= max(0.001, go * smoothstep(0.0, 0.12, p) * (1.0 - smoothstep(0.92, 1.0, p)) + 0.0);
          transformed.y += abs(sin(uTime * 13.0)) * 0.04 * e; if (aSk > 0.5) transformed.y += abs(sin(uTime * 13.0)) * 0.03;
          if (go < 0.5) transformed.xz = -transformed.xz;
          transformed += vec3(mix(-2.0, -1.3, smoothstep(0.08, 0.92, p)), 0.0, 1.98); }
        if (aBr > 0.5 && transformed.x > 1.0 && transformed.y > 0.85 && transformed.y < 1.5) { float a = sin(uTime * 3.0) * 0.5 * step(0.0, sin(uTime * 0.6)); transformed.y += a * (transformed.x - 1.0) * 0.8; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.04 + min(vGl, 2.0) * 0.18 + uNight * min(vGl, 2.0) * 0.4);']);
    mill = new THREE.Mesh(merge(o, ['aGl', 'aWh', 'aWn', 'aFw', 'aSp', 'aBr', 'aMs', 'aSk']), mm); cull(mill, 1.3); mill.visible = false; scene.add(mill);

    // ---------- ✈️ 종이비행기 편대 (앞이 +x, 다섯 대가 V자) ----------
    const PC = [0xff8ac0, 0xffe03a, 0x6ac8ff, 0x7ae0a0, 0xc89aff], q = [];
    for (let i = 0; i < 5; i++) { const A1 = { aPl: i + 1 }, c = PC[i];
      q.push(tri2([0.95, 0, 0, -0.75, 0.02, 0, -0.85, 0.14, -0.75], c, A1), tri2([0.95, 0, 0, -0.85, 0.14, 0.75, -0.75, 0.02, 0], c, A1)); // 날개
      q.push(tri2([0.95, 0, 0, -0.75, 0.02, 0, -0.6, -0.28, 0], 0xffffff, A1)); // 접힌 배
      q.push(tri2([0.2, 0.045, -0.12, -0.5, 0.09, -0.48, -0.5, 0.08, -0.22], WH, A1), tri2([0.2, 0.045, 0.12, -0.5, 0.08, 0.22, -0.5, 0.09, 0.48], WH, A1)); // 날개 줄무늬
      for (let k = 1; k <= 9; k++) q.push({ g: oct(0.16 * (1 - k * 0.06)), m: mtx(0, 0, 0), c: RB[(k + i) % 7], a: { aPl: i + 1, aTk: k, aGl: 1.2 } }); } // 무지개 점 꼬리
    const pm = animLambert('paperplanes', `attribute float aGl, aPl, aTk; varying float vGl;
      vec3 bs(float i){ float r = abs(i - 2.0); return vec3(-r * 1.9, -r * 0.35, (i - 2.0) * 1.7); }
      float lp(float i, float t){ float L = fract(t * 0.09) * 1.6 - abs(i - 2.0) * 0.06 - i * 0.02; return clamp(L / 0.2, 0.0, 1.0) * 6.2832; }
      vec3 pp(float i, float t){ float ph = lp(i, t); return bs(i) + vec3(2.4 * sin(ph), 2.4 * (1.0 - cos(ph)) + sin(t * 1.3 + i * 1.7) * 0.4, sin(t * 0.8 + i) * 0.3); }`, 'vGl = aGl;', `
        if (aPl > 0.5) { float i = aPl - 1.0;
          if (aTk > 0.5) { float t = uTime - aTk * 0.13; transformed += pp(i, t) - vec3(2.6 * aTk * 0.13, 0.0, 0.0); }
          else { float ph = lp(i, uTime), rl = sin(uTime * 1.5 + i) * 0.25, c = cos(rl), s = sin(rl); transformed.yz = vec2(transformed.y * c - transformed.z * s, transformed.y * s + transformed.z * c);
            c = cos(ph); s = sin(ph); transformed.xy = vec2(transformed.x * c - transformed.y * s, transformed.x * s + transformed.y * c); transformed += pp(i, uTime); } }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.22 + min(vGl, 2.0) * 0.3);']);
    pm.fog = false; planes = new THREE.Mesh(merge(q, ['aGl', 'aPl', 'aTk']), pm); planes.frustumCulled = false; planes.visible = false; scene.add(planes);

    // ---------- 🦡🏮 오소리 가족 등불 산책 (가운데 0, 반지름 2.6 동그라미) ----------
    const f = [], GR = 0x8a8a92, DK = 0x2a2a30;
    const LC = [0xffa040, 0xff7ab0, 0x7ae8c0];
    for (let b = 0; b < 3; b++) { const A1 = { aBd: b + 1 }, L1 = { aBd: b + 1, aLg: 1 }, L2 = { aBd: b + 1, aLg: -1 }, LN = { aBd: b + 1, aLn: 1 };
      f.push(sph(0.36, 0, 0.36, 0, 0.85, 0.66, 1.25, GR, A1, 9, 6), sph(0.3, 0, 0.3, 0.02, 0.8, 0.5, 1.15, 0x5a5a60, A1, 8, 5)); // 몸
      f.push(sph(0.22, 0, 0.45, 0.48, 1, 0.9, 1.2, 0xffffff, A1, 9, 7)); // 하얀 얼굴
      for (const s of [-1, 1]) f.push(sph(0.07, s * 0.1, 0.5, 0.52, 0.8, 0.75, 2.6, DK, A1, 6, 4), sph(0.03, s * 0.1, 0.52, 0.66, 1, 1, 1, 0xffffff, A1, 4, 3), sph(0.065, s * 0.15, 0.62, 0.34, 1, 1, 0.6, DK, A1, 5, 4)); // 까만 줄무늬·눈 반짝·귀
      f.push(sph(0.05, 0, 0.43, 0.74, 1, 0.8, 1, 0x1a1a1a, A1, 5, 4), sph(0.05, -0.15, 0.4, 0.62, 1, 0.6, 0.6, 0xff9ab8, A1, 4, 3), sph(0.05, 0.15, 0.4, 0.62, 1, 0.6, 0.6, 0xff9ab8, A1, 4, 3)); // 코·볼
      for (const [x, z, a] of [[-0.18, 0.26, L1], [0.18, 0.26, L2], [-0.18, -0.26, L2], [0.18, -0.26, L1]]) f.push(bx(0.12, 0.24, 0.13, x, 0.12, z, DK, a));
      f.push(sph(0.1, 0, 0.42, -0.5, 1, 0.8, 1.2, 0x6a6a70, A1, 5, 4)); // 꼬리
      if (b === 1) f.push(cyl(0.02, 0.22, 0.2, 0, 0.64, 0.42, 0xff4a4a, A1, 8), sph(0.06, 0, 0.75, 0.42, 1, 1, 1, WH, A1, 5, 4)); // 빨간 털모자
      if (b === 2) for (const s of [-1, 1]) f.push(sph(0.07, s * 0.08, 0.66, 0.36, 1.3, 0.8, 0.6, 0xff7ab0, A1, 5, 4)); // 분홍 리본
      if (b === 0) f.push({ g: new THREE.TorusGeometry(0.2, 0.06, 5, 12), m: mtx(0, 0.47, 0.3, -0.25, 0, 0), c: 0xff4a4a, a: A1 }, bx(0.1, 0.22, 0.04, 0.12, 0.36, 0.42, 0xff4a4a, A1, 0.2, 0, 0.3)); // 엄마 빨간 목도리
      // 등불 (막대 끝에 대롱대롱)
      f.push(beam([0.16, 0.32, 0.5], [0.16, 1.15, 0.95], 0.04, WD2, A1), beam([0.16, 1.15, 0.95], [0.16, 0.98, 1.0], 0.015, 0xdddddd, LN));
      f.push(sph(0.2, 0.16, 0.78, 1.0, 1, 1.2, 1, LC[b], Object.assign({ aGl: 2.2 }, LN), 8, 6), cyl(0.1, 0.13, 0.06, 0.16, 1.02, 1.0, GD, LN, 8), cyl(0.13, 0.1, 0.06, 0.16, 0.54, 1.0, GD, LN, 8)); }
    // 가운데 이끼 그루터기 + 빛나는 꼬마 버섯 · 반딧불
    f.push(cyl(0.42, 0.5, 0.45, 0, 0.22, 0, 0x8a5a2a, null, 10), cyl(0.43, 0.43, 0.04, 0, 0.46, 0, 0x6ac04a, null, 10));
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; f.push(cyl(0.03, 0.04, 0.14, Math.cos(a) * 0.62, 0.07, Math.sin(a) * 0.62, 0xfff4e0, null, 5), sph(0.09, Math.cos(a) * 0.62, 0.16, Math.sin(a) * 0.62, 1, 0.55, 1, [0x7ad8ff, 0xc89aff, 0x7af0c0][k], { aGl: 1.6 }, 6, 4)); }
    for (let k = 0; k < 16; k++) f.push({ g: oct(0.06), m: mtx(0, 0, 0), c: 0xe8ff7a, a: { aFf: k + 1, aGl: 2.5 } });
    const fm = animLambert('badgers', `attribute float aGl, aBd, aLg, aLn, aFf; varying float vGl;`, `vGl = aGl * (aFf > 0.5 ? 0.3 + max(0.0, sin(uTime * 3.0 + aFf * 2.3)) : 1.0) * (aLn > 0.5 ? 0.85 + 0.15 * sin(uTime * 9.0 + aBd * 3.0) : 1.0);`, `
        if (aBd > 0.5) { float b = aBd - 1.0, sc = b < 0.5 ? 1.0 : 0.66, th = uTime * 0.32 - b * 0.62, wk = uTime * 7.0 + b * 1.3;
          if (aLg != 0.0) transformed.z += sin(wk) * aLg * 0.45 * (0.24 - transformed.y);
          if (aLn > 0.5) { float sw = sin(uTime * 2.6 + b) * 0.35, hy = 1.15; transformed.z += sw * (hy - transformed.y) * 0.4; }
          transformed.y += abs(sin(wk)) * 0.035; transformed *= sc;
          float be = th + 1.5708, c = cos(be), s = sin(be); transformed.xz = vec2(transformed.x * c + transformed.z * s, -transformed.x * s + transformed.z * c);
          transformed += vec3(sin(th) * 2.6, 0.0, cos(th) * 2.6); }
        if (aFf > 0.5) { float k = aFf, a = uTime * (0.25 + fract(k * 0.37) * 0.3) + k * 2.4, r = 1.4 + fract(k * 0.61) * 2.4;
          transformed += vec3(cos(a) * r + sin(uTime * 1.3 + k) * 0.3, 0.7 + fract(k * 0.43) * 1.4 + sin(uTime * 1.7 + k * 1.9) * 0.3, sin(a) * r); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.03 + min(vGl, 2.5) * (0.12 + uNight * 0.36));']);
    fam = new THREE.Mesh(merge(f, ['aGl', 'aBd', 'aLg', 'aLn', 'aFf']), fm); cull(fam, 1.2); fam.visible = false; scene.add(fam);
    sFam = G.Treetop.add(40, 523, 2, 4, 8, fam); sFam.away = 6;

    // ---------- 🎈📣 전쟁 세상 응원 열기구 (편 0 = 파랑, 편 1 = 빨강, 자리는 uP0·uP1) ----------
    const SC = [0x2f6fd6, 0xd64a4a], h = [];
    for (let s = 0; s < 2; s++) { const A1 = { aSd: s + 1 };
      for (let g = 0; g < 10; g++) { const sg = new THREE.SphereGeometry(2.0, 2, 9, g / 10 * 6.2832, 6.2832 / 10, 0, Math.PI * 0.8); sg.scale(1, 1.15, 1); sg.computeVertexNormals(); h.push({ g: sg, m: mtx(0, 3.8, 0), c: g % 2 ? WH : SC[s], a: Object.assign({ aGl: 0.3 }, A1) }); }
      h.push(cyl(2.05, 2.05, 0.18, 0, 3.6, 0, GD, A1, 16, true), cyl(0.85, 0.5, 0.8, 0, 1.75, 0, SC[s], A1, 10, true));
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) h.push(beam([sx * 0.45, 1.35, sz * 0.45], [sx * 0.5, 0.15, sz * 0.5], 0.05, 0x8a6a4a, A1));
      h.push(bx(1.15, 0.7, 1.15, 0, -0.2, 0, 0xb07a3a, A1), bx(1.22, 0.1, 1.22, 0, 0.15, 0, GD, A1));
      h.push({ g: new THREE.ConeGeometry(0.16, 0.5, 6), m: mtx(0, 1.05, 0), c: 0xffa02a, a: { aSd: s + 1, aFl: 1, aGl: 1.6 } });
      h.push(...place(scaleM(buddy(s ? 'bunny' : 'bear', A1), 0.85), mtx(0, -0.5, 0.05)));
      for (const sd of [-1, 1]) h.push(beam([sd * 0.5, 0.1, 0.5], [sd * 0.75, 1.0, 0.7], 0.035, 0xdddddd, A1), tri2([sd * 0.75, 1.0, 0.7, sd * 0.75, 0.6, 0.7, sd * 1.4, 0.82, 0.7], SC[s], Object.assign({ aFg: sd }, A1))); // 응원 깃발 둘
      const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };
      for (const z of [2.12, -2.12]) h.push(star(0, 4.2, z, 0.7, GD, Object.assign({ aGl: 1 }, A1))); }
    scaleM(h, 1.35); // 멀리서도 잘 보이게 조금 크게
    const PT = [0xff9ad0, 0xffffff, 0xffe03a, 0xffb0e0, 0xff6a9a];
    for (let k = 0; k < 44; k++) h.push(tri2([0, 0, 0, 0.5, 0.16, 0, 0.2, 0.48, 0, 0, 0, 0, 0.2, 0.48, 0, -0.28, 0.36, 0], PT[k % 5], { aPt: k + 1, aGl: 0.7 })); // 꽃잎
    const hm = withU(animLambert('cheerballoon', `uniform vec3 uP0, uP1; uniform float uW; attribute float aGl, aSd, aFl, aFg, aPt; varying float vGl;`, 'vGl = aGl;', `
        if (aFl > 0.5) { transformed.y *= 0.8 + abs(sin(uTime * 11.0 + aSd)) * 0.5; }
        if (aFg != 0.0) { transformed.z += sin(uTime * 7.0 + transformed.x * 4.0) * 0.12 * (abs(transformed.x) - 0.75); }
        if (aSd > 0.5) { float s = aSd - 1.0, win = step(-0.5, uW) * (1.0 - abs(uW - s)); transformed.y += sin(uTime * 0.8 + s * 2.0) * 0.5 + win * abs(sin(uTime * 3.0)) * 0.6; transformed.x += sin(uTime * 0.5 + s) * 0.4; transformed += s < 0.5 ? uP0 : uP1; }
        if (aPt > 0.5) { float k = aPt, t = fract(uTime * 0.16 + k * 0.0277), a = k * 2.399 + t * 3.0, r = 0.6 + t * (2.0 + fract(k * 0.41) * 3.0);
          float an = uTime * (2.0 + fract(k * 0.3) * 3.0) + k, c = cos(an), si = sin(an); transformed.xy = vec2(transformed.x * c - transformed.y * si, transformed.x * si + transformed.y * c);
          transformed.xz = vec2(transformed.x * cos(k) - transformed.z * sin(k), transformed.x * sin(k) + transformed.z * cos(k));
          transformed *= step(-0.5, uW) * smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.85, 1.0, t)) * 1.3;
          transformed += (uW < 0.5 ? uP0 : uP1) + vec3(cos(a) * r, -1.2 - t * 14.0, sin(a) * r); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.14 + min(vGl, 2.0) * 0.3);']), { uP0, uP1, uW });
    chr = new THREE.Mesh(merge(h, ['aGl', 'aSd', 'aFl', 'aFg', 'aPt']), hm); chr.frustumCulled = false; chr.visible = false; scene.add(chr);
  };

  // 물레방아 자리: 물 높이와 같은 3×3 모래밭·풀밭 + 한쪽 2~3칸 앞이 물 (물가는 대부분 모래예요 — 창조 세상 처음 땅엔 물이 없어 안 나와요)
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function millOk(x, z) {
    const w = G.W, s = w.SEA + 1; if (x < 5 || z < 5 || x >= w.SX - 5 || z >= w.SZ - 5) return -1;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const t = w.get(x + a, w.SEA, z + b); if (t !== w.B.SAND && t !== w.B.GRASS && t !== w.B.DIRT) return -1; for (let hh = 0; hh <= 4; hh++) if (w.get(x + a, s + hh, z + b)) return -1; }
    for (let d = 0; d < 4; d++) { const [dx, dz] = DIRS[d], lx = -dz, lz = dx; let ok = K.isWaterTop(x + dx * 3, z + dz * 3);
      for (let l = -1; l <= 1 && ok; l++) ok = K.isWaterTop(x + dx * 2 + lx * l, z + dz * 2 + lz * l);
      if (ok) return d; }
    return -1;
  }
  function findMill(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z);
    for (let x = x0 - 38; x <= x0 + 38; x++) for (let z = z0 - 38; z <= z0 + 38; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 5 || d >= bd) continue; const r = millOk(x, z); if (r < 0) continue; bd = d; b = [x, z, r]; }
    ml.on = !!b; if (!b) return; const [dx, dz] = DIRS[b[2]];
    ml.x = b[0] + 0.5; ml.z = b[1] + 0.5; ml.y = G.W.SEA + 1; mill.position.set(ml.x, ml.y, ml.z); mill.rotation.y = Math.atan2(-dz, dx); mill.scale.setScalar(1);
  }

  M.update = function (dt, o) {
    if (!mill) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; ml.on = pl.on = false; findT = 0; rest = 9; }
    // 🌊 물레방아 오두막 (왕국·창조 물가)
    if (peace && walk) { findT -= dt; if (findT <= 0) { findT = 3; if (!ml.on || Math.hypot(ml.x - me.x, ml.z - me.z) > 48 || millOk(Math.floor(ml.x), Math.floor(ml.z)) < 0) findMill(me); } }
    mill.visible = peace && walk && ml.on && Math.hypot(ml.x - me.x, ml.z - me.z) < 52 && K.inView(o, ml.x, ml.y + 2, ml.z, 5);
    if (mill.visible) mill.material.color.setScalar(Math.max(0.45, lit));
    // ✈️ 종이비행기 편대 (세 세계 낮, 비 올 땐 쉬어요): 내 앞 오른쪽에서 나타나 왼쪽으로
    const pOn = walk && !rain && o.night < 0.45;
    if (!pOn) pl.on = false;
    else if (!pl.on) { rest -= dt; if (rest <= 0) { const a = me.yaw || 0, fx = -Math.sin(a), fz = -Math.cos(a), qx = Math.cos(a), qz = -Math.sin(a); pl.x = me.x + fx * 42 + qx * 40; pl.z = me.z + fz * 42 + qz * 40; pl.y = Math.max(30, me.y + 15); pl.a = a + Math.PI; pl.go = 0; pl.on = true; } }
    if (pl.on) { const sp = 5.2 * dt; pl.x += Math.cos(pl.a) * sp; pl.z -= Math.sin(pl.a) * sp; pl.go += sp; if (pl.go > 85 || Math.hypot(pl.x - me.x, pl.z - me.z) > 160) { pl.on = false; rest = 22; } }
    planes.visible = pl.on && K.inView(o, pl.x, pl.y + 3, pl.z, 16);
    if (planes.visible) { planes.position.set(pl.x, pl.y, pl.z); planes.rotation.y = pl.a; planes.scale.setScalar(2.5 * Math.min(1, pl.go / 5, (85 - pl.go) / 5)); planes.material.color.setScalar(Math.max(0.75, lit)); }
    // 🦡 오소리 가족 (왕국·창조 밤 풀밭)
    const sp = sFam.spot; fam.visible = peace && walk && !!sp && o.night > 0.4 && Math.hypot(sp.x - me.x, sp.z - me.z) < 46 && K.inView(o, sp.x, sp.y + 1, sp.z, 5);
    if (fam.visible) { fam.material.color.setScalar(Math.max(0.5, lit)); fam.scale.setScalar(1.4); }
    // 🎈 응원 열기구 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { chr.visible = false; return; }
    const top = G.Gala._m().top, S = G.War.S(), cz = w.SZ / 2 + 0.5;
    uP0.value.set(6 + 5.5 - 4, top[0] + 13, cz - 7); uP1.value.set(w.SX - 17 + 5.5 + 4, top[1] + 13, cz - 7);
    let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i; uW.value = ws;
    chr.visible = K.inView(o, uP0.value.x, uP0.value.y, uP0.value.z, 10) || K.inView(o, uP1.value.x, uP1.value.y, uP1.value.z, 10);
    if (chr.visible) chr.material.color.setScalar(Math.max(0.65, lit));
  };
  M._hideAll = () => { mill.visible = planes.visible = fam.visible = chr.visible = false; };
  M._m = () => ({ mill, planes, fam, chr, sFam, ml, pl, uW, millOk });
})(window.G);
