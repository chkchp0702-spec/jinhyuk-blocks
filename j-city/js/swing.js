// J-City — 밤하늘 별 그네(잠꾸러기 초승달에 매달린 그네를 타는 토끼·곰, 별 모빌이 흔들흔들 — 왕국 밤)
//          · 아기 구름 가족(웃는 엄마 구름과 아기 구름 둘이 둥실, 아기 구름이 번갈아 톡톡 작은 비를 뿌리면 아래에 꼬마 무지개 — 세 세계 낮)
//          · 풀밭 비눗방울 기계 곰돌이(곰이 손잡이를 돌리면 바퀴가 돌며 무지갯빛 비눗방울이 둥실둥실, 고양이가 폴짝 잡으려 해요 — 왕국·창조)
//          · 연못 개구리 합창단(큰 연잎 무대에서 나비넥타이 지휘자가 지휘봉을 흔들면 개구리 다섯이 차례로 볼록 개굴, 음표가 둥실 — 왕국·창조)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 풀밭 장식은 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 별 그네 1 · 구름 가족 1 · 비눗방울 기계 1 + 비눗방울 1 · 합창단 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const S = G.Swing = {};
  let K, moon, clouds, mach, bub, choir, sMc, key = '', pondT = 0;
  const mn = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0, r: 0 }, cf = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0, r: 0 }, pd = { on: false, x: 0, z: 0 };
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const HUE = 'clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0)';

  S.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8;
    const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };

    // ---------- 🌙🐰🐻 별 그네 (달 가운데 0, 나를 보는 쪽 +z, 뿔은 오른쪽) ----------
    const m = [], R = 5, D = 3.2, YI = Math.sqrt(R * R - D * D / 4), MC = 0xffe27a;
    { const v = [], N = 30, X = y => { const o = Math.sqrt(Math.max(0, R * R - y * y)); return [-o, Math.abs(y) < YI ? D - o : o]; };
      for (let i = 0; i < N; i++) { const y0 = -R + i / N * 2 * R, y1 = -R + (i + 1) / N * 2 * R, [l0, r0] = X(y0), [l1, r1] = X(y1);
        for (const z of [0.45, -0.45]) v.push(...(z > 0 ? quad([l0, y0, z], [r0, y0, z], [r1, y1, z], [l1, y1, z]) : quad([l0, y0, z], [l1, y1, z], [r1, y1, z], [r0, y0, z])));
        v.push(...quad([l0, y0, 0.45], [l1, y1, 0.45], [l1, y1, -0.45], [l0, y0, -0.45])); } // 바깥 테두리
      m.push(K.tris(v, MC, { aGl: 1.1 })); }
    for (let k = 0; k < 5; k++) m.push(sph(0.32 + (k % 2) * 0.12, -4.1 + (k % 3) * 0.5, -2.2 + k * 1.1, 0.42, 1, 1, 0.25, 0xf0c050, { aGl: 0.8 }, 7, 4)); // 달 무늬
    m.push({ g: new THREE.TorusGeometry(0.42, 0.08, 4, 10, Math.PI), m: mtx(-2.75, 1.0, 0.5, 0, 0, Math.PI), c: 0x6a4a2a }); // 감은 눈
    m.push(sph(0.38, -3.0, -0.2, 0.48, 1.2, 0.75, 0.3, 0xff8aa8, { aGl: 0.6 }, 8, 5)); // 볼
    m.push({ g: new THREE.TorusGeometry(0.3, 0.07, 4, 10, Math.PI), m: mtx(-2.3, -1.1, 0.5, 0, 0, Math.PI), c: 0x8a4a3a }); // 웃는 입
    m.push({ g: new THREE.CylinderGeometry(0, 1.1, 2.6, 10), m: mtx(0.9, 5.4, 0, 0, 0, -0.75), c: 0x5a7aff, a: { aGl: 0.4 } }, cyl(1.15, 1.15, 0.4, 0.2, 4.75, 0, WH, { aGl: 0.6 }, 12), sph(0.42, 1.9, 6.3, 0, 1, 1, 1, WH, { aGl: 1 }, 8, 6)); // 잠꾸러기 모자
    for (let k = 0; k < 3; k++) m.push(star(1.8 + k * 0.9, 6.4 + k * 1.1, 0.3, 0.28 + k * 0.08, 0xd8e8ff, { aZz: k + 1, aGl: 1.2 })); // 쿨쿨 별 Zzz
    // 그네 (줄 위 끝 (-0.95, -4.3) 이 흔들리는 가운데)
    const SW = { aSw: 1 };
    for (const x of [-2.2, 0.3]) m.push(beam([x, -4.3, 0], [x, -10.3, 0], 0.08, 0xfff2c0, SW), { g: new THREE.TorusGeometry(0.18, 0.05, 4, 8), m: mtx(x, -4.25, 0), c: GD, a: SW });
    for (let k = 0; k < 6; k++) m.push(sph(0.13, k % 2 ? 0.3 : -2.2, -5.2 - Math.floor(k / 2) * 1.8, 0, 1, 1, 1, [0xff9ad0, 0x9af0ff, 0xfff07a][k % 3], { aSw: 1, aGl: 1.5, aTw: k + 2 }, 6, 4)); // 줄의 꼬마 전구
    m.push(bx(3.1, 0.2, 0.9, -0.95, -10.35, 0, 0xff8ac0, { aSw: 1, aGl: 0.4 }), bx(3.2, 0.06, 1.0, -0.95, -10.23, 0, GD, { aSw: 1, aGl: 0.6 }));
    m.push(...place(scaleM(buddy('bunny', SW), 0.95), mtx(-1.65, -10.25, 0.05)), ...place(scaleM(buddy('bear', SW), 0.95), mtx(-0.25, -10.25, 0.05)));
    // 별 모빌 (줄 끝 별이 흔들흔들)
    [[-4.3, -2.6, 2.2, 0xfff07a], [-3.6, -3.5, 3.4, 0xffb0e0], [0.8, 4.55, 2.2, 0xa8f0ff]].forEach(([x, y, L, c], i) => { const A = { aHs: i + 1 };
      m.push(beam([x, y, 0], [x, y - L, 0], 0.04, 0xfff2c0, A), star(x, y - L - 0.55, 0.1, 0.6, c, Object.assign({ aGl: 1.4 }, A)), star(x, y - L - 0.55, -0.1, 0.6, c, Object.assign({ aGl: 1.4 }, A))); });
    for (let k = 0; k < 12; k++) { const a = k * 2.39, r = 7.5 + (k % 4) * 1.6; m.push(star(Math.cos(a) * r, Math.sin(a) * r * 0.8 - 1.5, -0.5, 0.22 + (k % 3) * 0.1, [0xffffff, 0xfff07a, 0x9af0ff, 0xffb0e0][k % 4], { aGl: 1.5, aTw: k + 1 })); } // 둘레 반짝 별
    const mm = animLambert('starswing', `attribute float aGl, aSw, aHs, aTw, aZz; varying float vGl;
      vec2 hp(float k){ return k < 1.5 ? vec2(-4.3, -2.6) : k < 2.5 ? vec2(-3.6, -3.5) : vec2(0.8, 4.55); }`, 'vGl = aGl * (aTw > 0.5 ? 0.4 + max(0.0, sin(uTime * 2.6 + aTw * 1.9)) : 1.0);', `
        if (aSw > 0.5) { float a = sin(uTime * 1.35) * 0.55, c = cos(a), s = sin(a); vec2 q = transformed.yz - vec2(-4.3, 0.0); transformed.yz = vec2(-4.3, 0.0) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aHs > 0.5) { vec2 p = hp(aHs); float a = sin(uTime * 1.1 + aHs * 2.0) * 0.18, c = cos(a), s = sin(a); vec2 q = transformed.xy - p; transformed.xy = p + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aZz > 0.5) { float t = fract(uTime * 0.3 + aZz / 3.0); transformed.y += t * 1.6; transformed.x += sin(t * 6.0 + aZz) * 0.3; transformed *= 1.0 - smoothstep(0.75, 1.0, t); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.25 + min(vGl, 2.0) * 0.38);'], THREE.DoubleSide);
    mm.fog = false; moon = new THREE.Mesh(merge(m, ['aGl', 'aSw', 'aHs', 'aTw', 'aZz']), mm); cull(moon, 1.1); moon.visible = false; scene.add(moon);

    // ---------- ☁️👶 아기 구름 가족 (엄마 가운데 0, 아기는 양옆 ±9, 나를 보는 쪽 +z) ----------
    const c = [], BX = [0, -9, 8.5], BS = [1, 0.58, 0.52];
    BX.forEach((x0, i) => { const s = BS[i], A = { aCk: i + 1 }, y0 = i ? -1.6 : 0;
      for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI, r = (k % 2 ? 1.7 : 2.1) * s; c.push(sph(r, x0 + Math.cos(a) * 2.6 * s, y0 + Math.sin(a) * 1.2 * s - 0.2 * s, (k % 3 - 1) * 0.6 * s, 1, 0.92, 0.9, WH, Object.assign({ aGl: 0.5 }, A), 10, 7)); }
      c.push(sph(2.6 * s, x0, y0 - 0.5 * s, 0, 1.55, 0.75, 1, 0xf4f8ff, Object.assign({ aGl: 0.45 }, A), 12, 7));
      for (const e of [-1, 1]) c.push(sph(0.34 * s, x0 + e * 0.95 * s, y0 + 0.35 * s, 2.62 * s, 0.8, 1.1, 0.4, BK, A, 6, 5), sph(0.12 * s, x0 + e * 0.95 * s + 0.08 * s, y0 + 0.52 * s, 2.78 * s, 1, 1, 0.5, WH, Object.assign({ aGl: 1 }, A), 4, 3), sph(0.42 * s, x0 + e * 1.6 * s, y0 - 0.3 * s, 2.45 * s, 1.2, 0.7, 0.3, PK, Object.assign({ aGl: 0.6 }, A), 7, 4)); // 눈·볼
      c.push({ g: new THREE.TorusGeometry(0.45 * s, 0.11 * s, 4, 10, Math.PI), m: mtx(x0, y0 - 0.2 * s, 2.62 * s, 0, 0, Math.PI), c: 0xe85a7a, a: A }); // 웃는 입
      if (i) { for (let k = 0; k < 20; k++) c.push(sph(0.15, 0, 0, 0, 0.7, 2.2, 0.7, 0x7ac8ff, { aRn: i + k / 20, aGl: 0.8 }, 5, 3)); // 톡톡 빗방울
        for (let b = 0; b < 7; b++) c.push({ g: new THREE.TorusGeometry(2.6 - b * 0.22, 0.12, 4, 18, Math.PI), m: mtx(0, 0, 0), c: RB[b], a: { aRw: i, aGl: 0.9 } }); // 꼬마 무지개
      } });
    c.push(sph(0.6, 3.7, -1.1, 1.3, 1, 0.8, 0.8, WH, { aCk: 1, aHd: 1, aGl: 0.5 }, 8, 5), sph(0.6, -3.7, -1.1, 1.3, 1, 0.8, 0.8, WH, { aCk: 1, aHd: 2, aGl: 0.5 }, 8, 5)); // 엄마 손(흔들흔들)
    const cm = animLambert('cloudfam', `attribute float aGl, aCk, aRn, aRw, aHd; varying float vGl;
      float onR(float i, float cyc){ float a = i < 1.5 ? 0.0 : 0.5; return smoothstep(a, a + 0.03, cyc) * (1.0 - smoothstep(a + 0.22, a + 0.26, cyc)); }
      float onB(float i, float cyc){ float a = i < 1.5 ? 0.22 : 0.72; return smoothstep(a, a + 0.05, cyc) * (1.0 - smoothstep(a + 0.2, a + 0.25, cyc)); }
      vec2 bp(float i){ return i < 1.5 ? vec2(-9.0, -1.6) : vec2(8.5, -1.6); }`, `vGl = aGl; float cyc = fract(uTime / 26.0); if (aCk > 1.5) vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(0.78, 0.86, 1.0), onR(aCk - 1.0, cyc));`, `
        if (aCk > 0.5) { float k = aCk; transformed.y += sin(uTime * (k < 1.5 ? 0.9 : 1.7) + k * 2.0) * (k < 1.5 ? 0.35 : 0.55); if (k > 1.5) transformed.y += onR(k - 1.0, cyc) * sin(uTime * 14.0) * 0.08; }
        if (aHd > 0.5) { transformed.y += sin(uTime * 3.0 + aHd * 3.1) * 0.5; }
        if (aRn > 0.5) { float i = floor(aRn), j = fract(aRn), t = fract(uTime * 1.1 + j * 7.3); vec2 b = bp(i); float o = onR(i, cyc);
          transformed *= o * step(0.02, t); transformed += vec3(b.x + (fract(j * 13.7) - 0.5) * 3.2, b.y - 1.3 - t * 7.5, (fract(j * 5.3) - 0.5) * 1.6 + 0.6); }
        if (aRw > 0.5) { vec2 b = bp(aRw); float o = onB(aRw, cyc); transformed *= max(0.001, o); transformed += vec3(b.x + 1.2, b.y - 9.0, 0.5); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.0) * 0.22);']);
    cm.fog = false; clouds = new THREE.Mesh(merge(c, ['aGl', 'aCk', 'aRn', 'aRw', 'aHd']), cm); cull(clouds, 1.2); clouds.visible = false; scene.add(clouds);

    // ---------- 🐻🫧 비눗방울 기계 곰돌이 (기계 발치 가운데 0, 나를 보는 쪽 +z) ----------
    const q = [], WX = 0.7, WY = 1.55, WZ = 0.55;
    q.push(bx(1.2, 0.95, 0.9, WX, 0.48, 0, 0x8ad8ff, { aGl: 0.2 }));
    for (let k = 0; k < 6; k++) q.push(bx(1.22, 0.1, 0.92, WX, 0.12 + k * 0.15, 0, RB[k], { aGl: 0.35 }));
    q.push(bx(1.3, 0.12, 1.0, WX, 1.0, 0, WH), bx(1.0, 0.18, 0.5, WX, 1.12, 0.2, 0x9af0ff, { aGl: 0.6 })); // 뚜껑·비눗물 통
    q.push(bx(0.08, 0.9, 0.08, WX - 0.45, 1.45, WZ - 0.1, 0xdddddd), bx(0.08, 0.9, 0.08, WX + 0.45, 1.45, WZ - 0.1, 0xdddddd), cyl(0.09, 0.09, 1.0, WX, WY, WZ - 0.1, GD, null, 8)); // 바퀴 기둥·굴대
    { const A = { aWh: 1 }; q.push(cyl(0.14, 0.14, 0.12, 0, 0, 0, 0xff6ab8, A, 10));
      q[q.length - 1].m = mtx(WX, WY, WZ, Math.PI / 2, 0, 0);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832, x = Math.cos(a) * 0.55, y = Math.sin(a) * 0.55;
        q.push(beam([WX, WY, WZ], [WX + x, WY + y, WZ], 0.05, 0xffd23a, A), { g: new THREE.TorusGeometry(0.2, 0.045, 5, 12), m: mtx(WX + x * 1.35, WY + y * 1.35, WZ), c: RB[k], a: { aWh: 1, aGl: 0.6 } }); } }
    q.push(cyl(0.05, 0.05, 0.4, WX - 0.75, WY, WZ - 0.1, 0xaaaaaa, null, 6), bx(0.06, 0.35, 0.06, WX - 0.95, WY - 0.15, WZ - 0.1, 0xff4a4a, { aCr: 1 }), sph(0.09, WX - 0.95, WY - 0.33, WZ - 0.1, 1, 1, 1, 0xff4a4a, { aCr: 1 }, 6, 4)); // 손잡이
    q.push(...place(scaleM(buddy('bear', { aBr: 1 }), 0.95), mtx(-0.45, 0, 0.15, 0, 0.5, 0)), cyl(0.36, 0.4, 0.22, -0.45, -0.02, 0.15, 0x8a5a2a, null, 10)); // 곰돌이 · 그루터기
    q.push(cyl(0.3, 0.3, 0.06, -0.45, 1.18, 0.17, 0xff4a4a, { aBr: 1 }, 12), sph(0.22, -0.45, 1.24, 0.17, 1, 0.8, 1, 0xff4a4a, { aBr: 1 }, 8, 5), sph(0.08, -0.45, 1.42, 0.17, 1, 1, 1, WH, { aBr: 1 }, 5, 4)); // 빨간 모자
    q.push(...place(scaleM(buddy('cat', { aCt: 1 }), 0.7), mtx(2.3, 0, 0.9, 0, -0.5, 0)));
    for (let k = 0; k < 8; k++) { const a = k * 0.8 + 0.2; q.push(sph(0.13, Math.cos(a) * 2.1 + 0.6, 0.1, Math.sin(a) * 1.6, 1, 0.8, 1, [0xff9ad0, 0xfff07a, 0xffffff, 0xd0a0ff][k % 4], { aGl: 0.6 }, 6, 4), beam([Math.cos(a) * 2.1 + 0.6, 0, Math.sin(a) * 1.6], [Math.cos(a) * 2.1 + 0.6, 0.12, Math.sin(a) * 1.6], 0.03, 0x4ab04a)); } // 둘레 꽃
    const qm = animLambert('bubmach', `attribute float aGl, aWh, aCr, aBr, aCt; varying float vGl;`, 'vGl = aGl;', `
        if (aWh > 0.5) { float a = uTime * 1.6, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(${WX.toFixed(2)}, ${WY.toFixed(2)}); transformed.xy = vec2(${WX.toFixed(2)}, ${WY.toFixed(2)}) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aCr > 0.5) { float a = uTime * 1.6, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(${(WX - 0.95).toFixed(2)}, ${WY.toFixed(2)}); transformed.xy = vec2(${(WX - 0.95).toFixed(2)}, ${WY.toFixed(2)}) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aBr > 0.5) { transformed.x += sin(uTime * 1.6) * 0.06 * transformed.y; transformed.y += abs(sin(uTime * 1.6)) * 0.04; }
        if (aCt > 0.5) { float t = fract(uTime * 0.45); transformed.y += max(0.0, sin(t * 6.2832)) * 0.9; transformed.x -= sin(t * 6.2832) * 0.25; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 1.6) * 0.15 + uNight * (0.12 + min(vGl, 1.6) * 0.3));']);
    mach = new THREE.Mesh(merge(q, ['aGl', 'aWh', 'aCr', 'aBr', 'aCt']), qm); cull(mach, 1.5); mach.visible = false; scene.add(mach);
    // 비눗방울 (반투명 한 몸: 하나씩 바퀴에서 나와 바람 타고 둥실 → 톡)
    const bb = [], NB = 18;
    for (let k = 0; k < NB; k++) { bb.push(sph(1, 0, 0, 0, 1, 1, 1, 0xdff4ff, { aBb: k + 1 }, 12, 8), sph(0.2, -0.45, 0.5, 0.7, 1, 1, 0.5, WH, { aBb: k + 1, aHi: 1 }, 5, 4)); }
    const bm = animLambert('bubbles', `attribute float aBb, aHi; varying float vHi;`, `vHi = aHi; { float h = fract(dot(normal, vec3(0.35, 0.6, 0.25)) * 0.9 + uTime * 0.12 + aBb * 0.37); vColor.rgb = mix(vec3(1.0), ${HUE}, aHi > 0.5 ? 0.0 : 0.6); }`, `
        { float k = aBb, t = fract(uTime * 0.16 + k / ${NB}.0), sz = (0.22 + fract(k * 0.618) * 0.32) * smoothstep(0.0, 0.06, t) * (1.0 + smoothstep(0.9, 0.97, t) * 0.5) * step(t, 0.97);
          transformed *= sz; float sd = fract(k * 0.371);
          transformed += vec3(${WX.toFixed(2)} + (sd - 0.3) * t * 7.0 + sin(uTime * 0.9 + k) * t * 0.9, ${WY.toFixed(2)} + 0.7 + t * 5.5 + sin(uTime * 1.7 + k * 2.0) * 0.25, ${WZ.toFixed(2)} + t * 3.5 + cos(uTime * 0.8 + k) * t * 0.8); }`,
      ['varying float vHi;', 'totalEmissiveRadiance += vColor * (0.35 + vHi * 0.8 + uNight * 0.3);']);
    bm.transparent = true; bm.opacity = 0.42; bm.depthWrite = false;
    bub = new THREE.Mesh(merge(bb, ['aBb', 'aHi']), bm); bub.frustumCulled = false; bub.visible = false; bub.renderOrder = 2; scene.add(bub);
    sMc = G.Treetop.add(38, 503, 2, 3, 8, mach); sMc.away = 6;

    // ---------- 🐸🎼 연못 개구리 합창단 (가운데 물 위 0, 나를 보는 쪽 +z) ----------
    const f = [], FC = [0x5ac84a, 0x8ad83a, 0x3ab89a, 0x6ad06a, 0x4aa8d8], TIE = [0xff4a4a, 0xffd23a, 0xff8ac0, 0x6a8aff, 0xb070ff];
    const pad = (x, z, r, a) => { const g = cyl(r, r, 0.08, x, 0.04, z, 0x3aa04a, a, 16, false, 3.49, 6.2832 - 0.7); return [g, cyl(r * 0.92, r * 0.92, 0.02, x, 0.09, z, 0x5ac85a, a, 16, false, 3.49, 6.2832 - 0.7)]; };
    const cx = k => -0.4 + k * 0.95, cz = k => -0.5 - Math.sin(k / 4 * Math.PI) * 0.7;
    f.push(...pad(0.3, -0.7, 3.0, null)); // 큰 연잎 무대
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; f.push(sph(0.1, 0.3 + Math.cos(a) * 2.75, 0.14, -0.7 + Math.sin(a) * 2.75, 1, 1, 1, [0xfff07a, 0xff9ad0, 0x9af0ff][k % 3], { aGl: 1.4, aTw: k + 1 }, 5, 4)); } // 무대 꼬마 전구
    for (let k = 0; k < 5; k++) { const A = { aSg: k + 1 }, p = buddy('frog', A); for (const e of p) if (e.c === 0x5ac84a) e.c = FC[k];
      f.push(...place(scaleM(p, 0.62), mtx(cx(k), 0.1, cz(k), 0, -0.25 + k * 0.12, 0)));
      f.push(tri2([cx(k) - 0.17, 0.42, cz(k) + 0.2, cx(k) - 0.02, 0.36, cz(k) + 0.2, cx(k) - 0.17, 0.3, cz(k) + 0.2, cx(k) + 0.17, 0.42, cz(k) + 0.2, cx(k) + 0.17, 0.3, cz(k) + 0.2, cx(k) + 0.02, 0.36, cz(k) + 0.2], TIE[k], A)); // 나비넥타이
      f.push(sph(1, 0, 0, 0, 1, 0.75, 0.8, 0xffd8e8, { aSc: k + 1, aGl: 0.3 }, 8, 5)); } // 볼록 울음주머니
    // 지휘자 (+x 쪽 합창단을 봐요): 까만 나비넥타이·작은 모자·지휘봉
    { const A = { aCd: 1 }; f.push(...place(scaleM(buddy('frog', A), 0.78), mtx(-2.3, 0.1, 0.5, 0, 1.4, 0)));
      f.push(cyl(0.2, 0.2, 0.3, -2.3, 0.95, 0.5, BK, A, 10), cyl(0.3, 0.3, 0.04, -2.3, 0.8, 0.5, BK, A, 10), cyl(0.205, 0.205, 0.06, -2.3, 0.86, 0.5, 0xff4a4a, A, 10)); // 모자
      f.push(sph(0.08, -2.12, 0.42, 0.55, 1, 1, 1, BK, A, 5, 4), sph(0.09, -2.12, 0.42, 0.67, 0.6, 1, 1, BK, A, 5, 4), sph(0.09, -2.12, 0.42, 0.43, 0.6, 1, 1, BK, A, 5, 4)); // 나비넥타이
      f.push(beam([-2.15, 0.48, 0.75], [-1.75, 0.7, 0.8], 0.09, 0x5ac84a, { aBt: 1 }), beam([-1.75, 0.7, 0.8], [-1.2, 1.15, 0.8], 0.035, WH, { aBt: 1 }), sph(0.06, -1.2, 1.15, 0.8, 1, 1, 1, 0xfff07a, { aBt: 1, aGl: 1.5 }, 5, 4)); }
    f.push(...pad(-2.3, 0.5, 0.75, null), ...pad(2.6, 1.0, 0.5, null), ...pad(-1.2, 1.6, 0.45, null));
    f.push(sph(0.3, 2.6, 0.3, 1.0, 1, 0.8, 1, 0xff9ad0, { aGl: 0.4 }, 8, 6), sph(0.16, 2.6, 0.5, 1.0, 1, 1, 1, 0xfff07a, { aGl: 0.8 }, 6, 4)); // 연꽃
    for (let k = 0; k < 10; k++) { const A = { aNt: k + 1, aGl: 1.2 }, nc = RB[k % 7]; // 음표
      f.push(sph(0.13, 0, 0, 0, 1.3, 1, 0.6, nc, A, 6, 4), beam([0.15, 0, 0], [0.15, 0.48, 0], 0.04, nc, A)); if (k % 2) f.push(tri2([0.15, 0.48, 0, 0.15, 0.3, 0, 0.38, 0.32, 0], nc, A)); }
    const fm = animLambert('frogchoir', `attribute float aGl, aTw, aSg, aSc, aCd, aBt, aNt; varying float vGl;
      vec3 fp(float k){ float x = -0.4 + k * 0.95, z = -0.5 - sin(k / 4.0 * 3.1416) * 0.7; return vec3(x, 0.1, z); }
      float sing(float k){ return max(0.0, sin(uTime * 2.4 - k * 1.1)); }`, 'vGl = aGl * (aTw > 0.5 ? 0.5 + max(0.0, sin(uTime * 3.0 + aTw * 1.3)) : 1.0);', `
        if (aSg > 0.5) { float s = sing(aSg - 1.0); transformed.y += s * 0.08; transformed.y *= 1.0 + s * 0.06; }
        if (aSc > 0.5) { float k = aSc - 1.0, s = sing(k); transformed *= 0.05 + s * 0.17; vec3 p = fp(k); transformed += p + vec3(0.0, 0.33 + s * 0.08, 0.2); }
        if (aCd > 0.5) { transformed.y += abs(sin(uTime * 2.4)) * 0.06; }
        if (aBt > 0.5) { float a = sin(uTime * 4.8) * 0.5, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(-2.15, 0.48); transformed.xy = vec2(-2.15, 0.48) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); transformed.y += abs(sin(uTime * 2.4)) * 0.06; }
        if (aNt > 0.5) { float k = aNt, t = fract(uTime * 0.3 + k * 0.137), j = mod(k, 5.0); vec3 p = fp(j);
          transformed *= smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.75, 1.0, t)) * 1.3; transformed.x += sin(t * 9.0 + k) * 0.1;
          transformed += p + vec3(sin(t * 5.0 + k) * 0.5, 0.9 + t * 3.2, 0.3 + t * 0.6); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 1.6) * 0.18 + uNight * (0.12 + min(vGl, 1.6) * 0.4));'], THREE.DoubleSide);
    choir = new THREE.Mesh(merge(f, ['aGl', 'aTw', 'aSg', 'aSc', 'aCd', 'aBt', 'aNt']), fm); cull(choir, 1.6); choir.visible = false; scene.add(choir);
  };

  // 개구리 합창단 자리: 지름 약 6칸이 다 물인 곳 (고래·해적선 근처는 피해요)
  const RING = [[0, 0]]; for (let k = 0; k < 12; k++) RING.push([Math.cos(k * 0.5236) * 2.5, Math.sin(k * 0.5236) * 2.5]); for (let k = 0; k < 6; k++) RING.push([Math.cos(k * 1.047) * 1.6, Math.sin(k * 1.047) * 1.6]);
  const wide = (x, z) => { for (const [a, b] of RING) if (!K.isWaterTop(x + a, z + b)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Sweets && G.Sweets._m().wh, G.Dino && G.Dino._m().sh, G.Skyrail && G.Skyrail._m().sb]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 9) return true; return false; };
  function findPond(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x / 2) * 2, z0 = Math.floor(me.z / 2) * 2;
    for (let x = x0 - 40; x <= x0 + 40; x += 2) for (let z = z0 - 40; z <= z0 + 40; z += 2) { const d = Math.hypot(x - me.x, z - me.z); if (d < 7 || d >= bd) continue; if (!wide(x + 0.5, z + 0.5) || crowd(x + 0.5, z + 0.5)) continue; bd = d; b = [x + 0.5, z + 0.5]; }
    pd.on = !!b; if (b) { pd.x = b[0]; pd.z = b[1]; choir.position.set(pd.x, G.W.SEA + 0.92, pd.z); choir.scale.setScalar(0.85); choir.rotation.y = Math.round(Math.atan2(me.x - pd.x, me.z - pd.z) / 0.3927) * 0.3927; }
  }

  S.update = function (dt, o) {
    if (!moon) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; mn.on = cf.on = pd.on = false; pondT = 0; }
    const place = (s, off, R0, h) => { if (s.on && Math.hypot(s.x - me.x, s.z - me.z) > 150) s.far += dt * 2;
      if (!s.on || s.far >= 1) { const a = (me.yaw || 0) + off; s.x = me.x - Math.sin(a) * R0; s.z = me.z - Math.cos(a) * R0; s.y = Math.max(h, me.y + h - 14); s.s = s.on ? 0.01 : 1; s.on = true; s.far = 0; }
      s.s = s.far ? Math.max(0.01, 1 - s.far) : Math.min(1, s.s + dt * 0.8); };
    // 🌙 별 그네 (밤에만 — 밤이 있는 왕국)
    const nOn = walk && o.night > 0.35;
    if (nOn) place(mn, 0.25, 105, 44); else mn.on = false;
    moon.visible = nOn && K.inView(o, mn.x, mn.y, mn.z, 40);
    if (moon.visible) { moon.position.set(mn.x, mn.y + Math.sin(o.time * 0.4) * 1.0, mn.z); moon.rotation.set(0, Math.atan2(me.x - mn.x, me.z - mn.z), Math.sin(o.time * 0.3) * 0.06, 'YXZ'); moon.scale.setScalar(mn.s * 2.3 * Math.min(1, (o.night - 0.35) * 4)); }
    // ☁️ 아기 구름 가족 (세 세계 낮, 비 올 땐 쉬어요)
    const cOn = walk && !rain && o.night < 0.5;
    if (cOn) { place(cf, peace ? 0.95 : -0.9, 98, 36); cf.x += Math.sin(o.time * 0.04) * dt * 0.8; } else cf.on = false;
    clouds.visible = cOn && K.inView(o, cf.x, cf.y - 4, cf.z, 36);
    if (clouds.visible) { clouds.position.set(cf.x, cf.y, cf.z); clouds.rotation.y = Math.atan2(me.x - cf.x, me.z - cf.z); clouds.scale.setScalar(cf.s * 2.4); clouds.material.color.setScalar(Math.max(0.75, lit)); }
    // 🫧 비눗방울 기계 (왕국·창조 풀밭)
    const sp = sMc.spot; mach.visible = peace && walk && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 46 && K.inView(o, sp.x, sp.y + 2.5, sp.z, 6);
    bub.visible = mach.visible && !rain;
    if (mach.visible) { mach.material.color.setScalar(Math.max(0.45, lit)); bub.position.copy(mach.position); bub.rotation.y = mach.rotation.y; }
    // 🐸 개구리 합창단 (왕국·창조 연못)
    if (peace && walk) { pondT -= dt; if (pondT <= 0) { pondT = 3; if (!pd.on || Math.hypot(pd.x - me.x, pd.z - me.z) > 46 || !wide(pd.x, pd.z)) findPond(me); } }
    choir.visible = peace && walk && pd.on && Math.hypot(pd.x - me.x, pd.z - me.z) < 46 && K.inView(o, pd.x, w.SEA + 1.5, pd.z, 4);
    if (choir.visible) choir.material.color.setScalar(Math.max(0.5, lit));
  };
  S._hideAll = () => { moon.visible = clouds.visible = mach.visible = bub.visible = choir.visible = false; };
  S._m = () => ({ moon, clouds, mach, bub, choir, sMc, mn, cf, pd });
})(window.G);
