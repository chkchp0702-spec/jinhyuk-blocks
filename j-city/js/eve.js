// J-City — 밤하늘 별 기차(은하수 선로를 칙칙폭폭, 창문마다 동물 친구 — 세 세계 밤)
//          · 풀밭 꼬마 캠핑장(줄무늬 텐트, 모닥불 대신 별 랜턴, 곰 가족이 마시멜로를 노릇노릇 — 왕국·창조)
//          · 연못 무지개 징검돌(다가가면 돌이 반짝 쏙, 꼬마 개구리가 돌을 폴짝폴짝 — 왕국·창조)
//          · 선물 배달 황새(산타 모자 황새가 보따리를 물고 날다 낙하산 선물 상자를 툭 — 세 세계 낮)
//          · 전쟁 세상 성 앞 꼬마 고수 행진(편마다 셋, 둥둥 북 치며 왔다 갔다 — [돌격] 땐 빨라지고 북소리 고리가 퐁퐁)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 위치·명령을 보고 그리기만 해요).
// 그리기 호출: 별 기차 1(밤) · 캠핑장 1 · 징검돌 1 · 황새 1(낮) · 고수 1(전쟁) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const E = G.Eve = {};
  let K, train, camp, stones, stork, drum, sCamp, key = '', pondT = 0, wallT = 0, stCyc = -1;
  const tr = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0 }, ps = { on: false, x: 0, z: 0, r: 0 };
  const EQ = [new THREE.Vector3(), new THREE.Vector3()], EP = [new THREE.Vector3(), new THREE.Vector3()], uMe = { value: new THREE.Vector3(0, -99, 0) }, uT = { value: 0 }, uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uC = { value: new THREE.Vector2() };
  const tmpV = new THREE.Vector3();
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const oct = r => new THREE.SphereGeometry(r, 4, 2);
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  // 징검돌 자리 (돌 7개, 가운데 0 — 셰이더의 stP 와 똑같아요)
  const STN = []; for (let k = 0; k < 7; k++) STN.push([(k - 3) * 1.1, Math.sin((k - 3) * 0.55) * 0.6]);

  E.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8;
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };
    const head = (kind, x, y, z, a) => { // 창문 밖으로 빼꼼 내민 동물 머리 (+z 를 봐요)
      const C = { bear: [0xb0764a, 0xf0d0a8], bunny: [0xfff4f4, 0xffc0d4], cat: [0xffb04a, 0xfff0d8], frog: [0x5ac84a, 0xd8f4b0], panda: [0xffffff, 0x2a2a30], pig: [0xffb0c0, 0xff8aa0] }[kind], c = C[0], d = C[1], p = [];
      p.push(sph(0.22, x, y, z, 1, 0.95, 0.9, c, a, 8, 6), sph(0.09, x, y - 0.05, z + 0.18, 1.2, 0.8, 0.6, kind === 'panda' ? WH : d, a, 6, 4));
      for (const s of [-1, 1]) { p.push(sph(0.03, x + s * 0.08, y + 0.04, z + 0.19, 1, 1.2, 0.6, BK, a, 4, 3), sph(0.035, x + s * 0.14, y - 0.06, z + 0.17, 1, 0.6, 0.5, PK, a, 4, 3));
        if (kind === 'bunny') p.push(sph(0.06, x + s * 0.08, y + 0.33, z, 0.8, 2.6, 0.6, c, a, 5, 4));
        else if (kind === 'cat') p.push({ g: new THREE.ConeGeometry(0.08, 0.16, 4), m: mtx(x + s * 0.12, y + 0.22, z, 0, 0.785, 0), c, a });
        else if (kind === 'frog') p.push(sph(0.08, x + s * 0.1, y + 0.18, z + 0.06, 1, 1, 1, c, a, 6, 4), sph(0.045, x + s * 0.1, y + 0.2, z + 0.12, 1, 1, 0.6, BK, a, 4, 3));
        else p.push(sph(0.07, x + s * 0.15, y + 0.18, z, 1, 1, 0.6, kind === 'panda' ? 0x2a2a30 : c, a, 5, 4)); }
      if (kind === 'panda') for (const s of [-1, 1]) p.push(sph(0.05, x + s * 0.08, y + 0.04, z + 0.17, 1, 1.2, 0.5, 0x2a2a30, a, 4, 3));
      return p;
    };

    // ---------- 🚂✨ 밤하늘 별 기차 (선로는 x 축, 나를 보는 쪽 +z, 칙칙폭폭 +x 로 달려요) ----------
    const t = [], TY = x => Math.sin(x * 0.12) * 2.5;
    for (let i = 0; i < 64; i++) { const x = -32 + i + 0.5, y = TY(x) - 0.12; // 은하수 선로: 별 두 줄 + 침목
      for (const zz of [-0.5, 0.5]) t.push({ g: oct(0.07), m: mtx(x, y, zz), c: i % 3 ? 0xbfe8ff : 0xfff4a0, a: { aTk: 1, aGl: 1.6 } });
      t.push(bx(0.12, 0.04, 1.2, x, y - 0.03, 0, i % 2 ? 0x9ad8ff : 0xd8b0ff, { aTk: 1, aGl: 1.0 })); }
    for (let i = 0; i < 70; i++) { const x = -33 + (i * 37 % 66) + (i % 7) * 0.13, y = TY(x) + ((i * 53) % 9 - 4) * 0.35, z = ((i * 29) % 7 - 3) * 0.5; // 은하수 별가루
      t.push({ g: oct(0.08 + (i % 3) * 0.04), m: mtx(x, y, z), c: [0xffffff, 0xfff07a, 0xc8b0ff, 0x9af0ff][i % 4], a: { aTk: 1, aTw: i + 1, aGl: 2 } }); }
    { const A = { aU: 0.01 }; // 기관차
      t.push(cyl(0.46, 0.46, 1.8, 0.35, 0.82, 0, 0x2a3a9a, A, 14)); t[t.length - 1].m = mtx(0.35, 0.82, 0, 0, 0, Math.PI / 2);
      for (let k = 0; k < 3; k++) { t.push(cyl(0.48, 0.48, 0.07, -0.25 + k * 0.6, 0.82, 0, GD, A, 14)); t[t.length - 1].m = mtx(-0.25 + k * 0.6, 0.82, 0, 0, 0, Math.PI / 2); }
      t.push(bx(1.0, 1.25, 1.05, -0.95, 0.95, 0, 0xe84a5a, A), bx(1.2, 0.12, 1.25, -0.95, 1.62, 0, 0x2a3a9a, A), bx(0.5, 0.45, 0.04, -0.95, 1.1, 0.54, 0xfff0a0, { aU: 0.01, aGl: 1.8 }));
      t.push(...head('bear', -0.95, 1.05, 0.48, A), cyl(0.18, 0.2, 0.12, -0.95, 1.3, 0.48, 0x3a5ac8, A, 10)); // 곰 기관사 + 모자
      t.push(cyl(0.16, 0.12, 0.55, 0.85, 1.45, 0, 0x222a5a, A, 10), cyl(0.26, 0.16, 0.18, 0.85, 1.78, 0, GD, A, 10));
      t.push(star(1.27, 0.82, 0, 0.32, GD, { aU: 0.01, aGl: 1.2 })); t[t.length - 1].m = mtx(1.27, 0.82, 0, 0, Math.PI / 2, 0);
      t.push(sph(0.14, 1.3, 0.82, 0, 1, 1, 1, 0xfff6c0, { aU: 0.01, aGl: 2.6 }, 6, 4), { g: new THREE.ConeGeometry(0.5, 0.5, 4, 1), m: mtx(1.3, 0.28, 0, 0, 0, -Math.PI / 2), c: GD, a: A });
      for (let k = 0; k < 8; k++) t.push(star(0, 0, 0, 0.16 + (k % 3) * 0.05, [0xffffff, 0xfff07a, 0xffb0e0][k % 3], { aU: 0.01, aSm: k + 1, aGl: 1.8 })); } // 별 연기
    const CC = [0xff9ad0, 0x7ae8c8, 0xffe07a], AN = [['bunny', 'panda'], ['cat', 'frog'], ['pig', 'bear']];
    for (let k = 0; k < 3; k++) { const A = { aU: -2.55 * (k + 1) }, x0 = 0;
      t.push(bx(2.0, 0.95, 1.05, x0, 0.92, 0, CC[k], A), bx(2.1, 0.1, 1.15, x0, 0.42, 0, 0x3a3a5a, A));
      t.push(cyl(0.6, 0.6, 2.15, x0, 1.36, 0, WH, A, 12, false, 0, Math.PI)); t[t.length - 1].m = mtx(x0, 1.36, 0, Math.PI / 2, 0, Math.PI / 2);
      t[t.length - 1].g.scale(1, 1, 0.42);
      for (let j = 0; j < 2; j++) { const wx = x0 - 0.5 + j * 1.0, AG = { aU: A.aU, aGl: 1.8 };
        t.push(bx(0.62, 0.5, 0.04, wx, 1.02, 0.53, 0xfff0a0, AG), bx(0.7, 0.06, 0.06, wx, 0.74, 0.55, GD, A));
        t.push(...head(AN[k][j], wx, 1.08, 0.5, { aU: A.aU, aBb: k * 2 + j + 1 })); }
      for (const wx of [-0.6, 0.6]) for (const zz of [-0.5, 0.5]) { t.push(cyl(0.22, 0.22, 0.08, x0 + wx, 0.3, zz, GD, A, 10)); t[t.length - 1].m = mtx(x0 + wx, 0.3, zz, Math.PI / 2, 0, 0); }
      t.push(bx(0.6, 0.08, 0.08, x0 + 1.25, 0.5, 0, 0x3a3a5a, A));
      for (let j = 0; j < 5; j++) t.push(sph(0.07, x0 - 0.9 + j * 0.45, 1.62, 0, 1, 1, 1, RB[(j + k * 2) % 7], { aU: A.aU, aGl: 2, aBl: j + k * 5 + 1 }, 5, 3)); } // 지붕 꼬마 전구
    const tm = animLambert('startrain', `attribute float aGl, aTk, aTw, aU, aSm, aBb, aBl; varying float vGl;
      float ty(float x){ return sin(x * 0.12) * 2.5; }`, 'vGl = aGl * (aTw > 0.5 ? 0.4 + max(0.0, sin(uTime * 3.0 + aTw * 1.7)) : 1.0) * (aBl > 0.5 ? 0.6 + 0.6 * max(0.0, sin(uTime * 5.0 + aBl * 1.3)) : 1.0);', `
        if (aU != 0.0) { float u = mod(uTime * 3.6 + aU + 40.0, 64.0) - 32.0;
          if (aBb > 0.5) transformed.y += abs(sin(uTime * 3.0 + aBb * 1.7)) * 0.08;
          if (aSm > 0.5) { float k = aSm, s = fract(uTime * 0.9 + k / 8.0); transformed *= (0.4 + s * 1.4) * (1.0 - smoothstep(0.7, 1.0, s));
            transformed += vec3(0.85 - s * 3.2, 1.95 + s * 1.6, sin(k * 2.1 + s * 4.0) * 0.35); vGl *= 1.0 - s * 0.6; }
          transformed.y += abs(sin(uTime * 9.0)) * 0.03;
          float a = atan(0.3 * cos(u * 0.12)), c = cos(a), s = sin(a); transformed.xy = vec2(transformed.x * c - transformed.y * s, transformed.x * s + transformed.y * c);
          transformed *= 1.0 - smoothstep(28.0, 32.0, abs(u)); transformed += vec3(u, ty(u), 0.0); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 2.6) * 0.34);'], THREE.DoubleSide);
    tm.fog = false; train = new THREE.Mesh(merge(t, ['aGl', 'aTk', 'aTw', 'aU', 'aSm', 'aBb', 'aBl']), tm); cull(train, 1.1); train.visible = false; scene.add(train);

    // ---------- ⛺🐻 꼬마 캠핑장 (가운데 별 랜턴 0, 나를 보는 쪽 +z) ----------
    const c = [], TC = [0xff8a3a, 0xfff0d0];
    for (let j = 0; j < 4; j++) for (const sd of [-1, 1]) c.push(bx(0.06, 1.55, 0.5, -1.9 + sd * 0.45, 0.64, -1.4 + j * 0.5, TC[(j + (sd > 0 ? 1 : 0)) % 2], null, 0, 0, sd * 0.6)); // 줄무늬 텐트
    c.push(tri2([-2.85, 0.02, -2.15, -0.95, 0.02, -2.15, -1.9, 1.28, -2.15], 0xff8a3a), tri2([-2.75, 0.02, 0.35, -2.1, 0.02, 0.35, -1.9, 1.28, 0.35], 0xfff0d0), tri2([-1.7, 0.02, 0.35, -1.05, 0.02, 0.35, -1.9, 1.28, 0.35], 0xfff0d0));
    c.push(tri2([-2.12, 0.02, 0.3, -1.68, 0.02, 0.3, -1.9, 0.95, 0.3], 0x5a3a2a)); // 텐트 입구 안쪽
    c.push(beam([-1.9, 1.2, 0.4], [-1.9, 1.9, 0.4], 0.05, 0x8a5a3a), tri2([-1.9, 1.9, 0.4, -1.9, 1.62, 0.4, -1.4, 1.76, 0.4], 0xff4a6a, { aFg: 1 }));
    for (let k = 0; k < 6; k++) c.push(tri2([-2.75 + k * 0.17, 0.95 - k * 0.0, 0.4, -2.6 + k * 0.17, 0.95, 0.4, -2.67 + k * 0.17, 0.78, 0.4], RB[k], { aFg: 1 })); // 꼬마 깃발 줄
    c.push(cyl(0.9, 0.95, 0.04, -1.9, 0.02, -0.9, 0x6a8a4a, null, 4)); c[c.length - 1].m = mtx(-1.9, 0.02, -0.9, 0, 0.785, 0); // 텐트 바닥
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; c.push(sph(0.14, Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42, 1.2, 0.8, 1, k % 2 ? 0x9a9aa8 : 0x7a7a88, null, 6, 4)); } // 돌 둘레
    { const A = { aLn: 1, aGl: 2.4 }; c.push(star(0, 0.55, 0, 0.32, 0xffd23a, A), star(0, 0.55, 0, 0.32, 0xffd23a, A)); c[c.length - 1].m = mtx(0, 0, 0, 0, Math.PI / 2, 0);
      c.push(sph(0.18, 0, 0.55, 0, 1, 1, 1, 0xfff6c0, A, 8, 6)); for (let k = 0; k < 8; k++) c.push(star(0, 0, 0, 0.06 + (k % 3) * 0.02, [0xfff07a, 0xffb0e0, 0x9af0ff][k % 3], { aSp: k + 1, aGl: 2.2 })); } // 별 랜턴 + 반짝 알갱이
    const BR = [['bear', 1.0, 1.25, -0.2, 0], ['bear', 0.85, 0.15, -1.25, 1], ['bear', 0.62, -0.75, 0.95, 2]];
    BR.forEach(([kind, s, x, z, i]) => { const A = { aBr: i + 1 }, MA = { aBr: i + 1, aMm: 1 }, ry = Math.atan2(-x, -z), pr = scaleM(buddy(kind, A), s);
      pr.push(beam([0.28, 0.5, 0.15], [0.32, 0.78, Math.hypot(x, z) - 0.5], 0.03, 0x9a6a3a, A), bx(0.13, 0.13, 0.16, 0.32, 0.8, Math.hypot(x, z) - 0.45, 0xffffff, MA)); // 막대·마시멜로
      if (i === 1) pr.push(sph(0.09, -0.16 * s, 1.0 * s, 0, 1.4, 0.8, 0.7, 0xff6a9a, A, 6, 4), sph(0.09, 0.16 * s, 1.0 * s, 0, 1.4, 0.8, 0.7, 0xff6a9a, A, 6, 4)); // 엄마 곰 리본
      if (i === 0) pr.push(cyl(0.2, 0.24, 0.22, 0, 1.05, 0.02, 0x3a8a4a, A, 10), cyl(0.3, 0.3, 0.04, 0, 0.95, 0.02, 0x2a6a3a, A, 12)); // 아빠 곰 캠핑 모자
      if (i === 2) pr.push(cyl(0.0, 0.2, 0.32, 0, 0.88, 0.02, 0xff5a5a, A, 10), sph(0.07, 0, 1.06, 0.02, 1, 1, 1, WH, A, 5, 4)); // 아기 곰 고깔
      c.push(cyl(0.17, 0.17, 0.5 * s + 0.2, x, 0.1, z, 0x8a5a3a, null, 8)); c[c.length - 1].m = mtx(x, 0.12, z, 0, ry, Math.PI / 2); // 통나무 의자
      c.push(...place(pr, mtx(x, 0.18, z, 0, ry, 0))); });
    c.push(beam([1.6, 0, -1.2], [1.6, 2.0, -1.2], 0.07, 0x8a5a3a), beam([1.6, 1.95, -1.2], [1.1, 1.95, -1.2], 0.05, 0x8a5a3a)); // 랜턴 기둥
    { const A = { aHl: 1, aGl: 2.2 }; c.push(beam([1.15, 1.95, -1.2], [1.15, 1.6, -1.2], 0.02, 0xdddddd, { aHl: 1 }), sph(0.17, 1.15, 1.45, -1.2, 1, 1.2, 1, 0xffb04a, A, 8, 6), cyl(0.12, 0.17, 0.06, 1.15, 1.65, -1.2, GD, { aHl: 1 }, 8), star(1.15, 1.45, -1.02, 0.12, 0xfff6c0, A)); }
    for (let k = 0; k < 10; k++) c.push({ g: oct(0.05), m: mtx(0, 0, 0), c: 0xd8ff7a, a: { aFf: k + 1, aGl: 2.4 } }); // 반딧불(밤)
    c.push(bx(0.5, 0.32, 0.36, 0.9, 0.16, -1.4, 0x5a8ad8), bx(0.52, 0.06, 0.38, 0.9, 0.34, -1.4, 0xffd23a), bx(0.1, 0.36, 0.38, 0.9, 0.17, -1.4, 0xffe066)); // 아이스박스
    const cpm = animLambert('campsite', `attribute float aGl, aFg, aLn, aSp, aBr, aMm, aHl, aFf; varying float vGl, vMm;`, 'vGl = aGl * (aLn > 0.5 ? 0.85 + 0.15 * sin(uTime * 6.0) + 0.1 * sin(uTime * 13.0) : 1.0) * (aFf > 0.5 ? uNight * (0.5 + 0.5 * sin(uTime * 4.0 + aFf)) : 1.0); vMm = aMm * smoothstep(0.0, 1.0, fract(uTime / 9.0 + aBr * 0.31) * 1.6);', `
        if (aFg > 0.5) transformed.z += sin(uTime * 4.0 + transformed.x * 5.0) * 0.04;
        if (aLn > 0.5) { float a = uTime * 0.8, c = cos(a), s = sin(a); vec2 q = transformed.xz; transformed.xz = vec2(q.x * c - q.y * s, q.x * s + q.y * c); transformed.y += sin(uTime * 2.0) * 0.04; }
        if (aSp > 0.5) { float k = aSp, s = fract(uTime * 0.5 + k / 8.0), an = k * 2.4; transformed *= (1.0 - s) * 1.2; transformed += vec3(cos(an + s * 3.0) * 0.3 * (1.0 + s), 0.6 + s * 1.6, sin(an + s * 3.0) * 0.3 * (1.0 + s)); }
        if (aBr > 0.5) { float k = aBr; if (transformed.y > 0.45) transformed.z += sin(uTime * 1.6 + k * 2.0) * 0.04 * (transformed.y - 0.45); transformed.y += abs(sin(uTime * 1.2 + k)) * 0.015; }
        if (aHl > 0.5) { float a = sin(uTime * 1.4) * 0.18; vec2 q = transformed.xy - vec2(1.15, 1.95); transformed.xy = vec2(1.15, 1.95) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
        if (aFf > 0.5) { float k = aFf, an = uTime * (0.4 + fract(k * 0.37) * 0.4) + k * 1.9; transformed *= uNight; transformed += vec3(cos(an) * (1.2 + fract(k * 0.53) * 1.6), 0.5 + fract(k * 0.71) * 1.4 + sin(uTime * 1.7 + k) * 0.3, sin(an) * (1.2 + fract(k * 0.53) * 1.6)); }`,
      ['varying float vGl, vMm;', 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 0.68, 0.35), min(vMm, 1.0)); totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.4) * (0.12 + uNight * 0.3));'], THREE.DoubleSide);
    camp = new THREE.Mesh(merge(c, ['aGl', 'aFg', 'aLn', 'aSp', 'aBr', 'aMm', 'aHl', 'aFf']), cpm); cull(camp, 1.3); camp.visible = false; scene.add(camp);
    camp.scale.setScalar(1.15); sCamp = G.Treetop.add(40, 641, 2, 3, 8, camp); sCamp.away = 6;

    // ---------- 🌈🪨 연못 무지개 징검돌 (돌 7개, 물 위 0) ----------
    const s = [], SC = [0xff8a8a, 0xffb870, 0xfff07a, 0x8ae88a, 0x8ac8ff, 0xa89aff, 0xe0a0ff];
    STN.forEach(([x, z], k) => { const A = { aSt: k + 1 };
      s.push(cyl(0.44, 0.48, 0.18, x, 0.0, z, SC[k], A, 12), cyl(0.3, 0.3, 0.02, x - 0.05, 0.1, z - 0.04, 0xffffff, Object.assign({ aGl: 0.4 }, A), 10));
      s.push(sph(0.06, x + 0.18, 0.11, z + 0.15, 1, 0.5, 1, WH, Object.assign({ aGl: 1.2 }, A), 4, 3));
      for (let j = 0; j < 3; j++) s.push(star(x, 0, z, 0.09, j % 2 ? 0xffffff : 0xfff07a, { aSt: k + 1, aSs: j + 1, aGl: 2.2 })); });
    { const A = { aFr: 1 }; s.push(...place(scaleM(buddy('frog', A), 0.42), mtx(0, 0, 0))); s.push(cyl(0.12, 0.12, 0.12, 0, 0.5, 0.02, 0xff5a8a, A, 8), cyl(0.16, 0.16, 0.02, 0, 0.45, 0.02, 0xff5a8a, A, 10)); } // 꼬마 개구리 + 모자
    for (let k = 0; k < 2; k++) s.push({ g: new THREE.TorusGeometry(0.5, 0.03, 3, 18), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xbff0ff, a: { aRg: k + 1, aGl: 1.4 } }); // 개구리 착지 물결
    const STP = 'vec2 stP(float k){ float i = k - 3.0; return vec2(i * 1.1, sin(i * 0.55) * 0.6); }';
    const sm = withU(animLambert('stepstones', `uniform vec3 uMe; attribute float aGl, aSt, aSs, aFr, aRg; varying float vGl; ${STP}
      float hopI(){ float h = floor(uTime / 1.3); float m = mod(h, 12.0); return m < 6.0 ? m : 12.0 - m; }
      float hopD(){ float h = floor(uTime / 1.3); return mod(h, 12.0) < 6.0 ? 1.0 : -1.0; }
      float lit(float k){ vec2 c = stP(k); float d = length(uMe.xz - c); float me = (1.0 - smoothstep(0.7, 1.4, d)) * step(abs(uMe.y), 3.0);
        float hp = fract(uTime / 1.3), fi = hopI() + hopD() * step(0.55, hp); float fr = (1.0 - step(0.5, abs(fi - k))) * (1.0 - smoothstep(0.0, 0.8, abs(hp - 0.62)));
        return max(me, fr * 0.7); }`, 'vGl = aGl;', `
        if (aSt > 0.5) { float k = aSt - 1.0, on = lit(k); vGl = aGl + on * 1.6 + 0.15;
          if (aSs > 0.5) { vec2 c = stP(k); float j = aSs, s2 = fract(uTime * 0.9 + j / 3.0), an = j * 2.1 + uTime; transformed *= on * (1.0 - s2) * 1.3; transformed += vec3(c.x + cos(an) * 0.35, 0.2 + s2 * 1.1, c.y + sin(an) * 0.35); }
          else transformed.y += sin(uTime * 1.5 + k) * 0.025 + on * 0.09; }
        if (aFr > 0.5) { float hp = fract(uTime / 1.3), i0 = hopI(), d = hopD(); vec2 a = stP(i0), b = stP(i0 + d); float m = smoothstep(0.3, 0.8, hp);
          vec2 p = mix(a, b, m); float y = 0.1 + sin(m * 3.1416) * 0.7; float yw = atan(b.x - a.x, b.y - a.y), c = cos(yw), s = sin(yw);
          transformed.y *= 1.0 - 0.25 * (1.0 - smoothstep(0.0, 0.3, hp)) * (1.0 - m);
          transformed.xz = vec2(transformed.x * c + transformed.z * s, -transformed.x * s + transformed.z * c); transformed += vec3(p.x, y, p.y); }
        if (aRg > 0.5) { float hp = fract(uTime / 1.3), i0 = hopI(), d = hopD(); float ls = hp >= 0.8 ? i0 + d : i0, ag = fract((hp >= 0.8 ? hp - 0.8 : hp + 0.2) + (aRg - 1.0) * 0.15); vec2 p = stP(ls); transformed *= 0.4 + ag * 1.4; vGl *= 1.0 - ag; transformed *= 1.0 - step(0.95, ag); transformed += vec3(p.x, 0.03, p.y); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.08 + min(vGl, 2.6) * (0.2 + uNight * 0.22));'], THREE.DoubleSide), { uMe });
    stones = new THREE.Mesh(merge(s, ['aGl', 'aSt', 'aSs', 'aFr', 'aRg']), sm); cull(stones, 1.3); stones.visible = false; scene.add(stones);

    // ---------- 🦢🎁 선물 배달 황새 (x 축으로 날아가요, 나를 보는 쪽 +z) ----------
    const k2 = [], SA = { aSk: 1 };
    k2.push(sph(0.6, 0, 0, 0, 1.6, 0.75, 0.78, WH, SA, 12, 8), sph(0.3, -1.05, 0.05, 0, 1.4, 0.4, 1, WH, SA, 8, 5)); // 몸·꼬리
    for (const zz of [-0.12, 0.12]) k2.push(tri2([-1.2, 0.08, zz, -1.75, 0.18, zz * 2.2, -1.55, -0.05, zz], BK, SA));
    k2.push(beam([0.7, 0.15, 0], [1.15, 0.75, 0], 0.22, WH, SA), sph(0.26, 1.25, 0.82, 0, 1.1, 0.95, 0.9, WH, SA, 10, 8));
    k2.push({ g: new THREE.ConeGeometry(0.09, 0.9, 6), m: mtx(1.85, 0.72, 0, 0, 0, -Math.PI / 2 - 0.12), c: 0xff8a2a, a: SA });
    for (const s2 of [-1, 1]) k2.push(sph(0.05, 1.38, 0.9, s2 * 0.2, 1, 1.2, 0.6, BK, SA, 4, 3), sph(0.05, 1.32, 0.78, s2 * 0.22, 1, 0.6, 0.5, PK, SA, 4, 3));
    k2.push({ g: new THREE.ConeGeometry(0.24, 0.55, 10), m: mtx(1.12, 1.2, 0, 0, 0, 0.55), c: 0xe83a3a, a: SA }, cyl(0.27, 0.27, 0.1, 1.2, 1.02, 0, WH, SA, 12), sph(0.09, 0.9, 1.4, 0, 1, 1, 1, WH, SA, 6, 4)); // 산타 모자
    for (const zz of [-0.12, 0.12]) k2.push(beam([-0.4, -0.3, zz], [-1.6, -0.5, zz], 0.06, 0xff8a2a, SA)); // 다리 (뒤로 쭉)
    for (const s2 of [-1, 1]) { const A = { aSk: 1, aWg: s2 }; // 날개
      k2.push(tri2([0.45, 0.2, s2 * 0.3, -0.55, 0.2, s2 * 0.3, -0.2, 0.2, s2 * 2.0], WH, A), tri2([-0.55, 0.2, s2 * 0.3, -0.2, 0.2, s2 * 2.0, -0.75, 0.2, s2 * 1.9], BK, A), tri2([0.45, 0.2, s2 * 0.3, -0.2, 0.2, s2 * 2.0, 0.1, 0.2, s2 * 2.1], 0xf0f0f0, A)); }
    k2.push(beam([2.15, 0.62, 0], [2.15, -0.1, 0], 0.03, 0xf0e0c0, SA), sph(0.42, 2.15, -0.45, 0, 1, 0.95, 1, 0x9ad8ff, SA, 10, 8)); // 보따리
    for (let j = 0; j < 6; j++) { const a = j * 1.05; k2.push(sph(0.07, 2.15 + Math.cos(a) * 0.4, -0.45 + Math.sin(j * 2.3) * 0.2, Math.sin(a) * 0.4, 1, 1, 0.5, WH, SA, 4, 3)); }
    k2.push(sph(0.14, 2.15, -0.05, 0, 1.6, 0.6, 1.6, 0x9ad8ff, SA, 8, 4), bx(0.34, 0.24, 0.34, 2.15, 0.02, 0, 0xff4a6a, SA), bx(0.36, 0.06, 0.08, 2.15, 0.06, 0, GD, SA)); // 선물 빼꼼
    for (let j = 0; j < 6; j++) k2.push(star(0, 0, 0, 0.14 + (j % 2) * 0.06, j % 2 ? 0xfff07a : 0xffb0e0, { aSk: 1, aHt: j + 1, aGl: 2 })); // 반짝 꼬리
    // 낙하산 선물 상자
    { const A = { aGf: 1 }; const PC = [0xff5a8a, 0xffffff, 0x5ab8ff, 0xffffff, 0xffe03a, 0xffffff, 0x7ae07a, 0xffffff];
      for (let j = 0; j < 8; j++) k2.push(cyl(0.05, 1.15, 0.6, 0, 1.75, 0, PC[j], Object.assign({ aGl: 0.5 }, A), 2, true, j * 0.785, 0.785));
      for (let j = 0; j < 4; j++) { const a = j * 1.5708 + 0.785; k2.push(beam([Math.cos(a) * 1.05, 1.45, Math.sin(a) * 1.05], [Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2], 0.02, 0xdddddd, A)); }
      k2.push(bx(0.62, 0.55, 0.62, 0, 0, 0, 0xe83a5a, A), bx(0.64, 0.57, 0.12, 0, 0, 0, GD, A), bx(0.12, 0.57, 0.64, 0, 0, 0, GD, A));
      for (const s2 of [-1, 1]) k2.push(sph(0.13, s2 * 0.13, 0.33, 0, 1.2, 0.7, 0.5, GD, A, 6, 4));
      for (let j = 0; j < 5; j++) k2.push(star(0, 0, 0, 0.1, RB[j], { aGf: 1, aGs: j + 1, aGl: 2 })); }
    const km = withU(animLambert('stork', `uniform float uT; attribute float aGl, aSk, aWg, aHt, aGf, aGs; varying float vGl;
      vec3 skP(float t){ return vec3(-46.0 + t * 92.0, sin(t * 12.0) * 1.2, 0.0); }`, 'vGl = aGl;', `
        if (aSk > 0.5) { if (aWg != 0.0) { float f = sin(uTime * 5.0) * 0.75, an = f * aWg, c = cos(an), s = sin(an); vec3 q = transformed - vec3(0.0, 0.2, 0.0); transformed = vec3(0.0, 0.2, 0.0) + vec3(q.x, q.y * c + q.z * s, -q.y * s + q.z * c); }
          if (aHt > 0.5) { float k = aHt, s2 = fract(uTime * 0.8 + k / 6.0); transformed *= 1.0 - s2; transformed += vec3(-1.8 - s2 * 4.0, sin(s2 * 9.0 + k) * 0.5, (fract(k * 0.37) - 0.5) * 1.2); }
          transformed.y += sin(uTime * 5.0) * -0.12; transformed += skP(uT); }
        if (aGf > 0.5) { float d = clamp((uT - 0.42) / 0.5, 0.0, 1.0); vec3 o = skP(0.42) + vec3(2.15, -0.6, 0.0);
          float sw = sin(uTime * 1.8) * 0.25; if (aGs > 0.5) { float k = aGs, s2 = fract(uTime * 0.7 + k / 5.0); transformed *= (1.0 - s2); transformed += vec3(cos(k * 1.3) * 0.8, -0.2 - s2 * 1.0, sin(k * 1.3) * 0.8); }
          transformed.xy = vec2(transformed.x * cos(sw) - transformed.y * sin(sw), transformed.x * sin(sw) + transformed.y * cos(sw));
          transformed *= step(0.42, uT) * min(1.0, d * 8.0) * (1.0 - smoothstep(0.92, 1.0, d)) * 1.6; transformed += o + vec3(d * 6.0 + sin(d * 9.0) * 1.0, -d * 16.0, 0.0); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.0) * 0.26);'], THREE.DoubleSide), { uT });
    km.fog = false; stork = new THREE.Mesh(merge(k2, ['aGl', 'aSk', 'aWg', 'aHt', 'aGf', 'aGs']), km); stork.frustumCulled = false; stork.visible = false; scene.add(stork);

    // ---------- 🥁 전쟁 세상 꼬마 고수 행진 (편마다 셋, 성 앞 땅 0, 적 쪽 +x, 왔다 갔다는 z 로 / 빨강 편은 반 바퀴 돌려요) ----------
    const DC = [0x2f6fd6, 0xd64a4a], d = [], SKIN = 0xffd8b0;
    for (let sd = 0; sd < 2; sd++) for (let k = 0; k < 3; k++) { const A = { aSd: sd + 1, aX: k * 0.95 }, L = (f) => Object.assign({ aSd: sd + 1, aX: k * 0.95 }, f);
      for (const lz of [-1, 1]) d.push(bx(0.15, 0.4, 0.16, lz * 0.11, 0.2, 0, 0x2a2a3a, L({ aLg: lz }))); // 다리 (+z 를 봐요)
      d.push(bx(0.42, 0.48, 0.32, 0, 0.64, 0, DC[sd], A), bx(0.44, 0.06, 0.34, 0, 0.44, 0, WH, A), beam([-0.2, 0.86, 0.17], [0.18, 0.46, 0.17], 0.05, WH, A));
      d.push(sph(0.21, 0, 1.07, 0, 1, 1, 1, SKIN, A, 10, 8));
      for (const e of [-1, 1]) d.push(sph(0.035, e * 0.075, 1.1, 0.19, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.04, e * 0.13, 1.02, 0.17, 1, 0.6, 0.5, PK, A, 4, 3));
      d.push(cyl(0.2, 0.22, 0.42, 0, 1.38, 0, DC[sd] === DC[0] ? 0x1a3a8a : 0x8a1a1a, A, 12), cyl(0.23, 0.23, 0.05, 0, 1.18, 0.02, GD, A, 12), sph(0.08, 0, 1.64, 0.05, 1, 1.3, 1, WH, A, 6, 4), bx(0.08, 0.06, 0.03, 0, 1.36, 0.21, GD, A)); // 높은 모자·깃털·배지
      d.push(cyl(0.27, 0.27, 0.26, 0, 0.62, 0.3, WH, A, 14), cyl(0.28, 0.28, 0.05, 0, 0.74, 0.3, GD, A, 14), cyl(0.28, 0.28, 0.05, 0, 0.5, 0.3, GD, A, 14));
      for (let j = 0; j < 6; j++) d.push(bx(0.03, 0.2, 0.03, Math.cos(j * 1.047) * 0.27, 0.62, 0.3 + Math.sin(j * 1.047) * 0.27, DC[sd], A, 0, 0, j % 2 ? 0.5 : -0.5));
      for (const e of [-1, 1]) { const SA2 = L({ aSt: e }); d.push(bx(0.13, 0.36, 0.13, e * 0.27, 0.72, 0.12, DC[sd], SA2, 0.9, 0, 0), beam([e * 0.14, 0.78, 0.3], [e * 0.1, 0.98, 0.42], 0.035, 0xc89050, SA2), sph(0.05, e * 0.1, 0.98, 0.42, 1, 1, 1, 0xff5a5a, SA2, 5, 4)); }
      for (let j = 0; j < 2; j++) d.push({ g: new THREE.TorusGeometry(0.4, 0.04, 3, 16), m: mtx(0, 0.62, 0.3, Math.PI / 2, 0, 0), c: j ? 0xfff07a : 0xffffff, a: L({ aBt: j + 1, aGl: 1.6 }) }); } // 둥! 고리
    const dm = withU(animLambert('drummers', `uniform vec3 uQ0, uQ1; uniform vec2 uC; attribute float aGl, aSd, aX, aLg, aSt, aBt; varying float vGl;`, 'vGl = aGl;', `
        if (aSd > 0.5) { float sd = aSd - 1.0, ch = sd < 0.5 ? uC.x : uC.y, sp = 1.0 + ch * 0.9, T = uTime * sp;
          float ph = T * 0.16 + sd * 0.5, pz = 6.5 + asin(sin(ph * 6.2832)) / 1.5708 * 2.2, dir = cos(ph * 6.2832) >= 0.0 ? 1.0 : -1.0;
          float st = sin(T * 6.0 + aX * 1.3), beat = fract(T * 2.0 / 2.0 + aX * 0.1);
          if (aLg != 0.0) { float a = st * 0.5 * aLg; vec2 q = transformed.yz - vec2(0.4, 0.0); transformed.yz = vec2(0.4, 0.0) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          if (aSt != 0.0) { float a = max(0.0, sin(T * 6.2832 + (aSt > 0.0 ? 0.0 : 3.1416))) * 0.9; vec2 q = transformed.yz - vec2(0.85, 0.12); transformed.yz = vec2(0.85, 0.12) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          if (aBt > 0.5) { float b = fract(T + (aBt - 1.0) * 0.5); transformed *= (0.5 + b * (0.8 + ch * 0.5)) * (1.0 - step(0.85, b)); vGl *= (1.0 - b) * (0.7 + ch * 0.4); }
          transformed.y += abs(st) * 0.05;
          if (dir < 0.0) transformed.xz = -transformed.xz;
          transformed += vec3(aX, 0.0, pz);
          if (sd > 0.5) transformed.xz = -transformed.xz;
          transformed += sd < 0.5 ? uQ0 : uQ1; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 2.0) * 0.32);'], THREE.DoubleSide), { uQ0, uQ1, uC });
    drum = new THREE.Mesh(merge(d, ['aGl', 'aSd', 'aX', 'aLg', 'aSt', 'aBt']), dm); drum.frustumCulled = false; drum.visible = false; scene.add(drum);
  };

  // 징검돌 자리: 돌 7개와 그 둘레가 다 물 (등불 뗏목·개구리 합창단·과자집 연못과 겹치지 않게)
  const okAt = (x, z, r) => { const c = Math.cos(r), s = Math.sin(r); for (const [a, b] of STN) { const px = x + a * c + b * s, pz = z - a * s + b * c; if (!K.isWaterTop(px, pz) || !K.isWaterTop(px + 0.6, pz) || !K.isWaterTop(px - 0.6, pz) || !K.isWaterTop(px, pz + 0.6) || !K.isWaterTop(px, pz - 0.6)) return false; } return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 7.5) return true; return false; };
  function findPond(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z);
    for (let x = x0 - 28; x <= x0 + 28; x++) for (let z = z0 - 28; z <= z0 + 28; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 4 || d >= bd) continue; if (!K.isWaterTop(x + 0.5, z + 0.5)) continue;
      for (const r of [0, 1.5708, 0.785, -0.785]) if (okAt(x + 0.5, z + 0.5, r) && !crowd(x + 0.5, z + 0.5)) { bd = d; b = [x + 0.5, z + 0.5, r]; break; } }
    ps.on = !!b; if (b) { ps.x = b[0]; ps.z = b[1]; ps.r = b[2]; stones.position.set(ps.x, G.W.SEA + 1.0, ps.z); stones.rotation.y = ps.r; stones.updateMatrixWorld(); }
  }
  function ground(w) { // 성 앞 땅 (성벽 앞쪽 4칸)
    const zc = w.SZ / 2 + 0.5, xs = [21, w.SX - 21]; // 내가 태어나는 성 앞 가운데는 비켜서 옆쪽(z 4~9칸)에서 행진해요
    EQ.forEach((u, i) => { const x0 = Math.floor(xs[i]); let h = 0; for (let dx = -1; dx <= 3; dx++) for (const dz of [4, 5.5, 7, 8.5]) h = Math.max(h, w.topSolid(i ? x0 - dx : x0 + dx, Math.floor(zc + (i ? -dz : dz)))); u.set(xs[i], h + 1, zc); });
  }

  E.update = function (dt, o) {
    if (!train) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; tr.on = ps.on = false; pondT = 0; wallT = 0; stCyc = -1; }
    // 🚂 별 기차 (세 세계 밤)
    const nOn = walk && o.night > 0.4;
    if (nOn) { if (tr.on && Math.hypot(tr.x - me.x, tr.z - me.z) > 140) tr.far += dt * 2;
      if (!tr.on || tr.far >= 1) { const a = (me.yaw || 0) + 0.35; tr.x = me.x - Math.sin(a) * 58; tr.z = me.z - Math.cos(a) * 58; tr.y = Math.max(30, me.y + 20); tr.s = tr.on ? 0.01 : 1; tr.on = true; tr.far = 0; }
      tr.s = tr.far ? Math.max(0.01, 1 - tr.far) : Math.min(1, tr.s + dt * 0.8); }
    else tr.on = false;
    train.visible = nOn && K.inView(o, tr.x, tr.y, tr.z, 40);
    if (train.visible) { train.position.set(tr.x, tr.y, tr.z); train.rotation.y = Math.atan2(me.x - tr.x, me.z - tr.z); train.scale.setScalar(1.5 * tr.s); train.material.color.setScalar(Math.max(0.7, lit)); }
    // ⛺ 캠핑장 (왕국·창조)
    const sp = sCamp.spot;
    camp.visible = peace && walk && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 46 && K.inView(o, sp.x, sp.y + 1.5, sp.z, 5);
    if (camp.visible) camp.material.color.setScalar(Math.max(0.5, lit));
    // 🌈 징검돌 (왕국·창조 연못)
    if (peace && walk) { pondT -= dt; if (pondT <= 0) { pondT = 3; if (!ps.on || Math.hypot(ps.x - me.x, ps.z - me.z) > 44 || !okAt(ps.x, ps.z, ps.r) || crowd(ps.x, ps.z)) findPond(me); } }
    stones.visible = peace && walk && ps.on && Math.hypot(ps.x - me.x, ps.z - me.z) < 46 && K.inView(o, ps.x, G.W.SEA + 1, ps.z, 6);
    if (stones.visible) { uMe.value.copy(stones.worldToLocal(tmpV.set(me.x, me.y - 0.6, me.z))); stones.material.color.setScalar(Math.max(0.55, lit)); }
    // 🦢 선물 황새 (세 세계 낮, 비 올 땐 쉬어요) — 34초마다 한 번 내 앞쪽 하늘을 지나가요
    const kOn = walk && !rain && o.night < 0.45, ct = o.time / 34, cyc = Math.floor(ct);
    uT.value = ct - cyc;
    if (kOn && (cyc !== stCyc || Math.hypot(stork.position.x - me.x, stork.position.z - me.z) > 100)) { stCyc = cyc; const a = (me.yaw || 0) + 0.2; stork.position.set(me.x - Math.sin(a) * 52, Math.max(26, me.y + 15), me.z - Math.cos(a) * 52); stork.rotation.y = Math.atan2(me.x - stork.position.x, me.z - stork.position.z); stork.scale.setScalar(1.7); }
    if (!kOn) stCyc = -1;
    stork.visible = kOn && stCyc >= 0 && Math.hypot(stork.position.x - me.x, stork.position.z - me.z) < 120;
    if (stork.visible) stork.material.color.setScalar(Math.max(0.8, lit));
    // 🥁 고수 행진 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { drum.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; ground(w); }
    const S = G.War.S(); uC.value.set(S[0] && S[0].order === 'charge' ? 1 : 0, S[1] && S[1].order === 'charge' ? 1 : 0);
    drum.visible = walk && (K.inView(o, EQ[0].x, EQ[0].y + 1, EQ[0].z + 6.5, 6) || K.inView(o, EQ[1].x, EQ[1].y + 1, EQ[1].z - 6.5, 6));
    if (drum.visible) { const c = o.cam.position; EP[0].set(EQ[0].x, EQ[0].y, EQ[0].z + 6.5); EP[1].set(EQ[1].x, EQ[1].y, EQ[1].z - 6.5); const n = EP[0].distanceToSquared(c) < EP[1].distanceToSquared(c) ? EP[0] : EP[1]; drum.position.copy(n); uQ0.value.subVectors(EQ[0], n); uQ1.value.subVectors(EQ[1], n); drum.material.color.setScalar(Math.max(0.65, lit)); } // 몸은 가까운 고수 자리에 (C.slim 이 바르게 재요)
  };
  E._m = () => ({ train, camp, stones, stork, drum, sCamp, tr, ps, uT, uC, uQ0, uQ1, uMe });
})(window.G);
