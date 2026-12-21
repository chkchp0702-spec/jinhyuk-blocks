// J-City — 풀밭 과자집(젤리 지붕·막대사탕 기둥·지팡이 사탕 울타리, 문에서 생강쿠키 친구가 빼꼼 손 흔들기, 밤엔 창문이 노랗게)
//          · 물풍선 놀이 너구리 셋(물풍선을 휙 던지면 팡! 물방울이 튀고 작은 무지개, 맞은 친구는 부르르)
//          · 하늘을 나는 마법 양탄자(고양이 왕자 + 요술 램프 요정, 뒤로 별가루 길)
//          · 밤 넓은 물에 빛나는 왕고래(별무늬 등이 반짝, 별 물줄기를 뿜고 물 위로 솟구쳐 별 물보라)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 풀밭 장식은 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 과자집 1 · 너구리 1 · 양탄자 1 · 왕고래 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const S = G.Sweets = {};
  const fwd = new THREE.Vector3(), W = () => G.W;
  const CR = 20, CSP = 6.5, CSC = 1.5; // 양탄자 원 반지름·빠르기·크기
  let K, house, coon, carpet, whale, sH, sC, key = '', wk = '', wT = 0;
  const c = { on: false, cx: 0, cz: 0, y: 0, a: 0, k: 0, clk: 20 }, wh = { on: false, x: 0, z: 0 };

  S.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x2a1c1c, GD = 0xffcf3a;
    const star = (r, col, a) => { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.62832, a1 = a0 + 0.62832, r0 = k % 2 ? r * 0.45 : r, r1 = k % 2 ? r : r * 0.45; v.push(0, 0, 0, Math.sin(a0) * r0, Math.cos(a0) * r0, 0, Math.sin(a1) * r1, Math.cos(a1) * r1, 0); } return tri2(v, col, a); };
    const cane = (x, z, h, ry, a) => { // 빨강·하양 줄무늬 지팡이 사탕 (꼭대기 고리)
      const q = []; for (let i = 0; i < 6; i++) q.push(beam([x, h * i / 6, z], [x, h * (i + 1) / 6 + 0.01, z], 0.13, i % 2 ? WH : 0xff3a4a, a));
      for (let i = 0; i < 4; i++) { const a0 = i / 4 * Math.PI, a1 = (i + 1) / 4 * Math.PI, P = (t) => [x + (0.25 - Math.cos(t) * 0.25) * Math.cos(ry), h + Math.sin(t) * 0.25, z - (0.25 - Math.cos(t) * 0.25) * Math.sin(ry)]; q.push(beam(P(a0), P(a1), 0.13, i % 2 ? 0xff3a4a : WH, a)); }
      return q;
    };

    // ---------- 🍭 과자집 (바닥 0, 앞은 +z) ----------
    const p = [], CH = 0x8a5230, CHD = 0x6a3a1c, IC = 0xfffaf4, PK = 0xff7ab8;
    p.push(bx(3.2, 2.3, 2.8, 0, 1.15, 0, CH), bx(3.3, 0.3, 2.9, 0, 0.15, 0, CHD)); // 초콜릿 벽 · 바닥 띠
    for (let i = 0; i < 4; i++) p.push(bx(3.24, 0.06, 2.84, 0, 0.55 + i * 0.5, 0, i % 2 ? 0xa86a40 : 0x7a4626)); // 웨하스 줄무늬
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push(bx(0.14, 2.3, 0.14, sx * 1.6, 1.15, sz * 1.4, IC)); // 모서리 크림
    // 박공(앞·뒤 세모 벽)
    for (const sz of [-1, 1]) p.push(tri2([-1.6, 2.3, sz * 1.4, 1.6, 2.3, sz * 1.4, 0, 3.7, sz * 1.4], CH));
    // 젤리 지붕 + 크림 처마 방울
    for (const s of [-1, 1]) {
      p.push(bx(2.3, 0.24, 3.4, s * 0.86, 3.03, 0, PK, { aGl: 0.35 }, 0, 0, -s * 0.72));
      for (let k = 0; k < 9; k++) p.push(sph(0.17, s * 1.74, 2.28 - (k % 2) * 0.06, -1.6 + k * 0.4, 1, 1.4 - (k % 3) * 0.25, 1, IC, null, 6, 4));
      for (let k = 0; k < 6; k++) { const u = 0.25 + (k % 3) * 0.3, z = -1.2 + Math.floor(k / 3) * 1.5 + (k % 2) * 0.4; p.push(sph(0.19, s * (0.2 + u * 1.45), 3.75 - u * 1.3 + 0.12, z, 1, 0.8, 1, RB[(k * 3 + (s > 0 ? 1 : 4)) % 7], { aGl: 0.8 }, 7, 5)); } // 젤리 사탕
    }
    p.push({ g: new THREE.CylinderGeometry(0.16, 0.16, 3.5, 8), m: mtx(0, 3.72, 0, Math.PI / 2, 0, 0), c: IC }); // 용마루 크림
    for (let i = 0; i < 5; i++) p.push(cyl(0.3, 0.3, 0.26, 0.9, 3.55 + i * 0.26, -0.6, i % 2 ? WH : 0xff4a5a, null, 10)); // 사탕 굴뚝
    p.push(sph(0.34, 0.9, 4.95, -0.6, 1, 0.8, 1, 0xff8ad0, { aGl: 1 }, 8, 6));
    // 문 · 창문
    p.push(bx(1.0, 1.55, 0.08, 0, 0.82, 1.43, IC), bx(0.82, 1.4, 0.1, 0, 0.78, 1.45, 0xff6a9a), sph(0.08, 0.28, 0.8, 1.52, 1, 1, 1, GD, { aGl: 1 }, 5, 4));
    for (let k = 0; k < 3; k++) p.push(bx(0.82, 0.05, 0.03, 0, 0.35 + k * 0.4, 1.51, IC)); // 문 크림 줄
    for (const s of [-1, 1]) { p.push(bx(0.78, 0.78, 0.06, s * 1.05, 1.45, 1.43, IC), bx(0.62, 0.62, 0.08, s * 1.05, 1.45, 1.44, 0xffe07a, { aWn: 1 }), bx(0.62, 0.06, 0.04, s * 1.05, 1.45, 1.49, IC), bx(0.06, 0.62, 0.04, s * 1.05, 1.45, 1.49, IC));
      p.push(bx(0.07, 0.62, 0.5, s * 1.63, 1.45, 0, IC), bx(0.05, 0.5, 0.38, s * 1.64, 1.45, 0, 0xffe07a, { aWn: 1 })); } // 옆 창문
    p.push(sph(0.5, 0, 3.0, 1.45, 1, 1, 0.3, 0xff4a6a, { aGl: 0.6 }, 10, 6), sph(0.3, 0, 3.0, 1.55, 1, 1, 0.3, WH, null, 8, 5), sph(0.14, 0, 3.0, 1.62, 1, 1, 0.3, 0x5ac8ff, { aGl: 0.8 }, 6, 4)); // 박공 사탕 장식
    // 막대사탕 기둥 (빙글빙글 도는 소용돌이 판)
    for (const s of [-1, 1]) { const x = s * 2.05, z = 1.75, y = 2.25, L = { aLp: s > 0 ? 2 : 1, aGl: 0.6 };
      p.push(beam([x, 0, z], [x, y - 0.3, z], 0.16, WH));
      for (let k = 0; k < 10; k++) p.push({ g: new THREE.CylinderGeometry(0.62, 0.62, 0.16, 3, 1, false, k * 0.62832, 0.62832), m: mtx(x, y, z, Math.PI / 2, 0, 0), c: k % 2 ? WH : (s > 0 ? 0x4ab8ff : 0xff4a7a), a: L });
      p.push({ g: new THREE.TorusGeometry(0.64, 0.06, 4, 16), m: mtx(x, y, z), c: GD, a: L });
    }
    // 앞마당: 지팡이 사탕 울타리 · 젤리 디딤돌 · 알사탕
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) p.push(...cane(s * (1.0 + k * 0.55), 2.9 - k * 0.05, 0.8 + (k % 2) * 0.15, s > 0 ? 0 : Math.PI));
    for (let k = 0; k < 4; k++) p.push(cyl(0.3, 0.34, 0.1, (k % 2 - 0.5) * 0.25, 0.05, 1.9 + k * 0.55, RB[(k * 2 + 1) % 7], { aGl: 0.5 }, 10));
    for (let k = 0; k < 10; k++) { const a = k * 0.62832 + 0.3, r = 2.3 + (k % 3) * 0.35; if (Math.cos(a) > 0.55) continue; p.push(sph(0.2 + (k % 2) * 0.06, Math.sin(a) * r * 1.1, 0.15, Math.cos(a) * r, 1, 0.75, 1, RB[k % 7], { aGl: 0.7 }, 7, 5)); }
    // 생강쿠키 친구 (문에서 빼꼼 → 나와서 손 흔들기)
    { const GB = 0xc8783a, A = { aGm: 1 }, q = [sph(0.3, 0, 1.25, 0, 1, 1, 0.45, GB, A, 10, 7), bx(0.46, 0.55, 0.2, 0, 0.75, 0, GB, A), beam([-0.13, 0.5, 0], [-0.22, 0.05, 0], 0.17, GB, A), beam([0.13, 0.5, 0], [0.22, 0.05, 0], 0.17, GB, A), beam([-0.2, 0.92, 0], [-0.52, 0.72, 0], 0.15, GB, A), beam([0.2, 0.92, 0], [0.55, 1.18, 0], 0.15, GB, { aGm: 1, aWv: 1 })];
      for (const s of [-1, 1]) q.push(sph(0.045, s * 0.1, 1.3, 0.13, 1, 1.3, 0.5, BK, A, 5, 4), sph(0.05, s * 0.18, 1.18, 0.12, 1, 0.6, 0.4, 0xff8a9a, A, 5, 3));
      q.push(bx(0.16, 0.035, 0.03, 0, 1.13, 0.14, IC, A)); for (let k = 0; k < 3; k++) q.push(sph(0.045, 0, 0.92 - k * 0.15, 0.11, 1, 1, 0.5, [0xff4a5a, 0x4ad06a, 0x4ab8ff][k], A, 5, 4));
      for (const s of [-1, 1]) q.push(bx(0.2, 0.035, 0.03, s * 0.36, 0.82 + s * 0.13, 0.08, IC, A, 0, 0, s * 0.6)); // 팔 크림 줄
      p.push(...place(q, mtx(0, 0, 1.05))); }
    p.push(...place(scaleM(K.buddy('bunny', { aBn: 1 }), 0.8), mtx(2.6, 0, 2.3, 0, -0.6, 0))); // 막대사탕 핥는 토끼 손님
    for (let k = 0; k < 10; k++) p.push(place([star(0.09, [0xffffff, 0xfff0a0, 0xffb0e0][k % 3], { aSg: 1 + k / 10, aGl: 1.6 })], mtx(0, 0, 0))[0]); // 설탕 반짝이
    const hm = animLambert('candyhouse', 'attribute float aGl, aWn, aLp, aGm, aWv, aBn, aSg; varying float vGl, vWn;', 'vGl = aGl; vWn = aWn;', `
        if (aLp > 0.5) { vec2 cc = vec2(aLp > 1.5 ? 2.05 : -2.05, 2.25); float a = uTime * (aLp > 1.5 ? -1.3 : 1.3), c = cos(a), s = sin(a); vec2 q = transformed.xy - cc; transformed.xy = cc + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aGm > 0.5) { float t = fract(uTime * 0.09), o = smoothstep(0.08, 0.22, t) * (1.0 - smoothstep(0.82, 0.95, t)), pk = smoothstep(0.02, 0.08, t) * (1.0 - smoothstep(0.08, 0.14, t));
          if (aWv > 0.5) { float a = sin(uTime * 6.0) * 0.5 * o, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(0.2, 0.92); transformed.xy = vec2(0.2, 0.92) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
          transformed.y += abs(sin(uTime * 5.0)) * 0.08 * o; transformed.x += sin(uTime * 1.3) * 0.25 * o; transformed.z += o * 0.85 + pk * 0.55 - 0.05; }
        if (aBn > 0.5) transformed.y += abs(sin(uTime * 3.0)) * 0.06;
        if (aSg > 0.5) { float sd = fract(aSg * 13.7), t = fract(uTime * 0.25 + aSg * 3.0); transformed *= sin(t * 3.1416) * (0.7 + 0.5 * sin(uTime * 8.0 + sd * 20.0)); transformed += vec3((sd - 0.5) * 4.2, 1.0 + fract(aSg * 7.3) * 3.2 + t * 0.6, 0.4 + fract(aSg * 3.1) * 2.6); }`,
      ['varying float vGl, vWn;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 1.6) * 0.14 + uNight * (0.18 + min(vGl, 1.6) * 0.45 + vWn * 1.1)) + vec3(0.25, 0.18, 0.0) * vWn * uNight;']);
    house = new THREE.Mesh(merge(p, ['aGl', 'aWn', 'aLp', 'aGm', 'aWv', 'aBn', 'aSg']), hm); house.frustumCulled = false; house.visible = false; scene.add(house);

    // ---------- 🦝 물풍선 너구리 셋 (가운데 0, 반지름 2.2에 서서 가운데를 봐요) ----------
    const r = [], RR = 2.2, GR = 0x8a8a96, GL = 0xd8d8e0, DK = 0x3a3440;
    const raccoon = (j) => { const A = { aRc: j + 1 }, q = [];
      q.push(sph(0.42, 0, 0.55, 0, 1, 1.15, 0.9, GR, A, 10, 7), sph(0.3, 0, 0.5, 0.2, 0.9, 1.05, 0.5, GL, A, 8, 6), sph(0.36, 0, 1.18, 0.05, 1.1, 0.95, 0.95, GR, A, 10, 8));
      q.push(sph(0.26, 0, 1.12, 0.22, 1.35, 0.55, 0.7, DK, A, 9, 6), sph(0.16, 0, 1.03, 0.34, 1.1, 0.8, 0.9, GL, A, 7, 5), sph(0.06, 0, 1.08, 0.48, 1.2, 1, 1, BK, A, 5, 4));
      for (const s of [-1, 1]) { q.push(sph(0.09, s * 0.14, 1.17, 0.36, 1, 1, 0.5, WH, A, 6, 5), sph(0.05, s * 0.14, 1.17, 0.4, 1, 1.1, 0.5, BK, A, 5, 4), sph(0.12, s * 0.2, 1.38, 0.18, 1, 0.5, 0.6, GL, A, 6, 4));
        q.push({ g: new THREE.CylinderGeometry(0, 0.13, 0.22, 5, 1), m: mtx(s * 0.24, 1.5, 0, 0, 0, -s * 0.3), c: GR, a: A }, sph(0.07, s * 0.26, 1.0, 0.3, 1, 0.6, 0.4, 0xff9ab0, A, 5, 3), beam([s * 0.16, 0.3, 0.05], [s * 0.18, 0, 0.12], 0.16, DK, A)); }
      q.push(bx(0.12, 0.03, 0.03, 0, 0.92, 0.4, 0xb04a4a, A));
      q.push(beam([-0.32, 0.78, 0.05], [-0.42, 0.42, 0.22], 0.12, DK, A), beam([0.32, 0.78, 0.05], [0.42, 1.25, 0.18], 0.12, DK, { aRc: j + 1, aTh: 1 }));
      for (let k = 0; k < 6; k++) q.push(sph(0.17 - k * 0.012, 0.05 + Math.sin(k * 0.5) * 0.12, 0.3 + k * 0.12, -0.42 - k * 0.12, 1, 1, 1.1, k % 2 ? DK : GR, { aRc: j + 1, aTl: k + 1 }, 7, 5)); // 줄무늬 꼬리
      return q; };
    for (let j = 0; j < 3; j++) { const a = j * 2.0944; r.push(...place(raccoon(j), mtx(Math.sin(a) * RR, 0, Math.cos(a) * RR, 0, a + Math.PI, 0))); }
    r.push(cyl(0.42, 0.34, 0.55, 0, 0.28, 0, 0x3a8ae8, null, 12), cyl(0.44, 0.44, 0.06, 0, 0.56, 0, 0x2a6ac8, null, 12, true)); // 물풍선 양동이
    for (let k = 0; k < 6; k++) { const a = k * 1.047; r.push(sph(0.15, Math.sin(a) * 0.2, 0.62 + (k % 2) * 0.08, Math.cos(a) * 0.2, 1, 1.15, 1, RB[k], { aGl: 0.4 }, 7, 5)); }
    { const v = []; for (let k = 0; k < 22; k++) { const a0 = k * 0.2856, a1 = a0 + 0.2856, R0 = 3.4 + Math.sin(k * 1.7) * 0.3, R1 = 3.4 + Math.sin((k + 1) * 1.7) * 0.3; v.push(0, 0.03, 0, Math.sin(a0) * R0, 0.03, Math.cos(a0) * R0, Math.sin(a1) * R1, 0.03, Math.cos(a1) * R1); } r.push(K.tris(v, 0x8ad8ff, { aPd: 1, aGl: 0.3 })); } // 물웅덩이
    for (let k = 0; k < 3; k++) { // 던지는 물풍선 · 터질 때 물방울 · 작은 무지개
      r.push(sph(0.19, 0, 0, 0, 1, 1.15, 1, [0xff5a8a, 0x5ac8ff, 0xffd83a][k], { aBl: k + 1, aGl: 0.6 }, 8, 6), sph(0.05, 0, 0.21, 0, 1, 1, 1, [0xff5a8a, 0x5ac8ff, 0xffd83a][k], { aBl: k + 1 }, 4, 3));
      for (let d = 0; d < 9; d++) r.push(sph(0.07 + (d % 3) * 0.025, 0, 0, 0, 1, 1, 1, d % 3 ? 0xc8f0ff : 0x8ad8ff, { aDr: k + 1 + d / 9, aGl: 0.8 }, 5, 4));
      for (let b = 0; b < 5; b++) r.push({ g: new THREE.TorusGeometry(0.62 - b * 0.07, 0.04, 3, 12, Math.PI), m: null, c: RB[b + (b > 2 ? 1 : 0)], a: { aRw: k + 1, aGl: 1.4 } });
    }
    const rm = animLambert('raccoons', `attribute float aGl, aRc, aTh, aTl, aBl, aDr, aRw, aPd; varying float vGl;
      vec3 hand(float j){ float a = j * 2.0944; return vec3(sin(a) * 1.85, 1.3, cos(a) * 1.85); }
      float ph(float k){ return fract(uTime / 3.0 + k / 3.0); }`, 'vGl = aGl;', `
        if (aRc > 0.5) { float j = aRc - 1.0, th = ph(j), hit = ph(mod(j + 2.0, 3.0)), sh = smoothstep(0.55, 0.6, hit) * (1.0 - smoothstep(0.75, 0.85, hit));
          if (aTh > 0.5) { float a = (smoothstep(0.85, 1.0, th) - smoothstep(0.0, 0.08, th)) * 1.3 + 0.3, c = cos(a), s = sin(a); vec2 q = transformed.yz - vec2(0.78, 0.05); transformed.yz = vec2(0.78, 0.05) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
          if (aTl > 0.5) transformed.x += sin(uTime * 4.0 + aTl * 0.8 + j) * 0.03 * aTl;
          transformed.x += sin(uTime * 40.0) * 0.06 * sh * transformed.y; transformed.y += abs(sin(uTime * 3.0 + j * 2.0)) * 0.05 + sh * 0.12; }
        if (aBl > 0.5) { float k = aBl - 1.0, t = ph(k), u = clamp(t / 0.55, 0.0, 1.0); vec3 A = hand(k), B = hand(mod(k + 1.0, 3.0)); B.y = 1.0;
          transformed *= smoothstep(0.0, 0.05, t) * (1.0 - step(0.55, t)) * (1.0 + 0.12 * sin(uTime * 14.0)); transformed += mix(A, B, u) + vec3(0.0, 4.0 * u * (1.0 - u) * 1.8, 0.0); }
        if (aDr > 0.5) { float k = floor(aDr - 0.5), d = fract(aDr) * 9.0, t = ph(k), u = clamp((t - 0.55) / 0.3, 0.0, 1.0), a = d * 0.698 + k; vec3 B = hand(mod(k + 1.0, 3.0)); B.y = 1.0;
          transformed *= step(0.55, t) * (1.0 - step(0.85, t)) * (1.0 - u * 0.6); transformed += B + vec3(cos(a) * u * (0.7 + fract(d * 0.37) * 0.5), u * 1.4 - u * u * 1.9 + 0.1, sin(a) * u * (0.7 + fract(d * 0.53) * 0.5)); }
        if (aRw > 0.5) { float k = aRw - 1.0, t = ph(k), g = smoothstep(0.55, 0.65, t) * (1.0 - smoothstep(0.88, 1.0, t)), b = mod(k + 1.0, 3.0) * 2.0944, c = cos(b), s = sin(b); vec3 B = hand(mod(k + 1.0, 3.0));
          transformed *= g * 1.1; transformed = vec3(transformed.x * c, transformed.y, -transformed.x * s); transformed += vec3(B.x * 0.72, 1.25 + g * 0.35, B.z * 0.72); }
        if (aPd > 0.5) transformed.y += sin(uTime * 2.0 + length(transformed.xz) * 3.0) * 0.006;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 1.6) * 0.14 + uNight * (0.16 + min(vGl, 1.6) * 0.4));'], THREE.DoubleSide);
    coon = new THREE.Mesh(merge(r, ['aGl', 'aRc', 'aTh', 'aTl', 'aBl', 'aDr', 'aRw', 'aPd']), rm); coon.frustumCulled = false; coon.visible = false; scene.add(coon);
    sH = G.Treetop.add(46, 371, 2, 3, 9, house); sH.away = 11; sC = G.Treetop.add(42, 389, 2, 3, 8, coon); sC.away = 9;

    // ---------- 🧞 마법 양탄자 (+z 앞, 가운데 0) ----------
    const t = [], NX = 8, NZ = 12, CW = 2.4, CL = 3.4;
    for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { // 무늬 칸: 가장자리 금빛, 안쪽 빨강·보라 다이아몬드
      const x0 = -CW / 2 + CW * i / NX, x1 = x0 + CW / NX, z0 = -CL / 2 + CL * k / NZ, z1 = z0 + CL / NZ, edge = i === 0 || k === 0 || i === NX - 1 || k === NZ - 1, dm = Math.abs(i - 3.5) / 3.5 + Math.abs(k - 5.5) / 5.5;
      const col = edge ? GD : dm < 0.35 ? 0x3ad0c0 : dm < 0.7 ? 0x8a3ad0 : (i + k) % 2 ? 0xd02a4a : 0xb81a3a;
      t.push(tri2([x0, 0, z0, x0, 0, z1, x1, 0, z0, x1, 0, z0, x0, 0, z1, x1, 0, z1], col, { aCp: 1, aGl: edge ? 0.8 : dm < 0.35 ? 0.9 : 0.2 }));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) t.push(beam([sx * (CW / 2 - k * 0.12), 0, sz * CL / 2], [sx * (CW / 2 - k * 0.12 + 0.05), -0.05, sz * (CL / 2 + 0.38)], 0.07, GD, { aCp: 1, aGl: 1 })); // 술
    t.push(...place(scaleM(K.buddy('cat', { aCp: 1, aRd: 1 }), 1.05), mtx(0, 0.05, -0.55))); // 고양이 왕자
    t.push(sph(0.34, 0, 1.12, -0.53, 1, 0.75, 1, WH, { aCp: 1, aRd: 1 }, 9, 6), sph(0.1, 0, 1.15, -0.2, 1, 1.2, 0.6, 0x3ad0ff, { aCp: 1, aRd: 1, aGl: 1.5 }, 6, 4), sph(0.06, 0, 1.38, -0.4, 1, 1, 1, 0xff4a6a, { aCp: 1, aRd: 1 }, 5, 4)); // 터번·보석
    t.push(tri2([-0.32, 0.85, -0.75, 0.32, 0.85, -0.75, 0, 0.05, -1.35], 0x5a3ad0, { aCp: 1, aRd: 1, aCa: 1 })); // 망토
    // 요술 램프 + 요정 구름
    { const L = { aCp: 1 }, lz = 0.95; t.push(sph(0.3, 0, 0.2, lz, 1.3, 0.6, 1, GD, Object.assign({ aGl: 0.9 }, L), 10, 6), cyl(0.12, 0.2, 0.15, 0, 0.42, lz, GD, L, 8), sph(0.08, 0, 0.53, lz, 1, 1, 1, 0xff4a6a, Object.assign({ aGl: 1.2 }, L), 5, 4), beam([0, 0.22, lz + 0.35], [0, 0.4, lz + 0.72], 0.08, GD, L), { g: new THREE.TorusGeometry(0.14, 0.035, 4, 10), m: mtx(0, 0.25, lz - 0.38, 0, Math.PI / 2, 0), c: GD, a: L }); }
    for (let k = 0; k < 7; k++) t.push(sph(0.16 + k * 0.05, 0, 0, 0, 1, 1, 1, k < 6 ? 0x6ab8ff : 0x7ac8ff, { aCp: 1, aGn: k + 1, aGl: 1 }, 7, 5));
    { const G0 = { aCp: 1, aGn: 9, aGl: 0.6 }; t.push(sph(0.42, 0, 0, 0, 1, 0.95, 0.9, 0x7ac8ff, G0, 10, 7)); for (const s of [-1, 1]) t.push(sph(0.06, s * 0.14, 0.08, 0.35, 1, 1.3, 0.6, BK, G0, 5, 4), sph(0.07, s * 0.24, -0.04, 0.32, 1, 0.6, 0.5, 0xff9ac0, G0, 5, 3), beam([s * 0.38, -0.05, 0], [s * 0.68, 0.3, 0.1], 0.12, 0x6ab8ff, G0)); t.push(bx(0.14, 0.04, 0.04, 0, -0.1, 0.38, 0x2a5aa8, G0), sph(0.07, 0, 0.47, 0, 1, 1, 1, GD, G0, 5, 4)); }
    for (let k = 0; k < 16; k++) t.push(star(0.18 + (k % 3) * 0.06, [0xffe86a, 0xffffff, 0x9af0ff, 0xffa8e0][k % 4], { aSt: 1 + k / 16, aGl: 1.8 })); // 별가루 길
    const cm = animLambert('magiccarpet', 'attribute float aCp, aRd, aCa, aGn, aSt, aGl; varying float vGl;', 'vGl = aGl;', `
        if (aCp > 0.5) { float w = sin(transformed.z * 1.7 - uTime * 4.5) * 0.16 + sin(transformed.x * 2.2 + uTime * 3.0) * 0.04; transformed.y += aRd > 0.5 ? sin(-0.55 * 1.7 - uTime * 4.5) * 0.16 : w;
          if (aCa > 0.5) transformed.x += sin(uTime * 7.0 + transformed.z * 4.0) * 0.12 * (0.85 - transformed.y); }
        if (aGn > 0.5 && aGn < 8.5) { float k = aGn - 1.0; transformed += vec3(sin(uTime * 3.0 + k) * 0.08 * k / 6.0, 0.55 + k * 0.22, 1.65 - k * 0.05 + sin(uTime * 2.0 + k) * 0.05); }
        if (aGn > 8.5) { transformed.x += sin(uTime * 2.0) * 0.1; transformed.y += 2.2 + sin(uTime * 2.5) * 0.12; transformed.z += 1.35; }
        if (aSt > 0.5) { float t = fract(uTime * 0.3 + aSt), k = fract(aSt * 7.0 * 1.37), a = uTime * 1.8 + aSt * 30.0; float x = transformed.x; transformed.x = x * cos(a); transformed.z = x * sin(a);
          transformed *= smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.65, 1.0, t)) * (0.8 + 0.3 * sin(uTime * 9.0 + aSt * 40.0)); transformed += vec3((k - 0.5) * 2.2, -0.1 - t * 1.4 + sin(t * 9.0 + k * 6.0) * 0.2, -1.6 - t * 12.0); }
        { float R = ${(CR / CSC).toFixed(3)}, th = transformed.z / R, rr = R + transformed.x; transformed.x = rr * cos(th) - R; transformed.z = rr * sin(th); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + min(vGl, 1.0) * 0.14 + uNight * (0.28 + min(vGl, 1.8) * 0.45));'], THREE.DoubleSide);
    cm.fog = false; carpet = new THREE.Mesh(merge(t, ['aCp', 'aRd', 'aCa', 'aGn', 'aSt', 'aGl']), cm); carpet.frustumCulled = false; carpet.visible = false; scene.add(carpet);

    // ---------- 🐋 밤 왕고래 (물 위 0, +z 앞으로 헤엄, 길이 약 7) ----------
    const q = [], WB = 0x2a5ac8, WL = 0x9ae8ff, A = { aWh: 1 };
    q.push(sph(1.2, 0, 0, 0.3, 1.05, 0.95, 2.4, WB, Object.assign({ aGl: 0.5 }, A), 16, 10), sph(1.0, 0, -0.38, 0.5, 0.95, 0.65, 2.15, WL, Object.assign({ aGl: 0.9, aBy: 1 }, A), 14, 8));
    for (let k = 0; k < 5; k++) q.push(bx(0.06, 0.04, 2.6 - k * 0.2, (k - 2) * 0.26, -0.98, 0.9, 0x5ab8ff, Object.assign({ aGl: 1.6 }, A))); // 배 주름 빛줄
    q.push(sph(0.75, 0, -0.1, -2.1, 0.85, 0.75, 1.3, WB, Object.assign({ aGl: 0.5, aTf: 0.3 }, A), 12, 8), beam([0, 0, -2.9], [0, 0.05, -3.7], 0.5, WB, { aWh: 1, aTf: 1, aGl: 0.5 }));
    for (const s of [-1, 1]) {
      q.push(tri2([0, 0.05, -3.5, s * 1.6, 0.25, -4.3, s * 0.2, 0.05, -3.9, s * 1.6, 0.25, -4.3, s * 1.1, 0.2, -4.0, s * 0.2, 0.05, -3.9], WB, { aWh: 1, aTf: 1.5, aGl: 0.7 })); // 꼬리지느러미
      q.push(tri2([s * 1.0, -0.45, 1.3, s * 2.2, -0.9, 0.3, s * 1.0, -0.5, 0.4], WB, { aWh: 1, aFp: s, aGl: 0.7 })); // 옆지느러미
      q.push(sph(0.2, s * 0.92, 0.2, 2.15, 0.6, 1.1, 1, WH, A, 8, 6), sph(0.12, s * 0.98, 0.22, 2.2, 0.6, 1.1, 1, BK, A, 7, 5), sph(0.045, s * 1.02, 0.3, 2.24, 1, 1, 1, WH, Object.assign({ aGl: 2 }, A), 4, 3), sph(0.2, s * 0.92, -0.18, 2.3, 0.5, 0.6, 1, 0xff8ac0, Object.assign({ aGl: 0.8 }, A), 6, 4));
    }
    q.push(bx(0.9, 0.05, 0.06, 0, -0.22, 2.95, 0x1a2a6a, A));
    for (let k = 0; k < 14; k++) { const a = (k * 2.3) % 6.283, zz = 1.8 - k * 0.3; q.push(place([star(0.17 + (k % 3) * 0.05, [0xfff07a, 0xffffff, 0x9af0ff][k % 3], Object.assign({ aGl: 2.2, aTw: 1 + k }, A))], new THREE.Matrix4().makeRotationX(-Math.PI / 2 + 0.3).premultiply(mtx(Math.sin(a) * 0.55, 1.06 - Math.abs(Math.sin(a)) * 0.15 - Math.max(0, -zz - 0.5) * 0.12, zz)))[0]); } // 등의 별무늬
    for (let k = 0; k < 18; k++) q.push(star(0.22 + (k % 3) * 0.08, [0xfff07a, 0xffffff, 0x9af0ff, 0xffa8e0][k % 4], { aSp: 1 + k / 18, aGl: 2.2 })); // 별 물줄기
    for (let k = 0; k < 22; k++) q.push(star(0.26 + (k % 3) * 0.1, [0xfff07a, 0xffffff, 0x9af0ff, 0xffa8e0, 0xa8ffb0][k % 5], { aSy: 1 + k / 22, aGl: 2.2 })); // 별 물보라
    for (let k = 0; k < 2; k++) { const v = []; for (let i = 0; i < 24; i++) { const a0 = i * 0.2618, a1 = a0 + 0.2618, P = (a, rr) => [Math.sin(a) * rr, 0.05, Math.cos(a) * rr]; v.push(...P(a0, 1), ...P(a0, 1.25), ...P(a1, 1), ...P(a1, 1), ...P(a0, 1.25), ...P(a1, 1.25)); } q.push(K.tris(v, k ? WL : WH, { aRg: 1 + k, aGl: 1.2 })); } // 동그란 물결
    const wm = animLambert('kingwhale', `attribute float aWh, aBy, aTf, aFp, aTw, aSp, aSy, aRg, aGl; varying float vGl, vTw;
      // 한 바퀴 15초: 물 위 헤엄(별 물줄기) → 잠수 → 솟구치기 → 첨벙 → 물속
      vec4 wp(float T){ float t = fract(T / 15.0), y = -0.55, p = 0.0;
        if (t > 0.34 && t < 0.5) { float u = (t - 0.34) / 0.16; y = -0.55 - u * 4.0; p = sin(u * 3.1416) * 0.5; }
        else if (t >= 0.5 && t < 0.58) y = -4.6;
        else if (t >= 0.58 && t < 0.8) { float u = (t - 0.58) / 0.22; y = -4.6 + u * 4.0 + 4.0 * u * (1.0 - u) * 6.5; p = mix(-1.15, 1.0, u); }
        else if (t >= 0.8) y = -4.6;
        float b = T * 0.32; return vec4(cos(b) * 0.7, y, sin(b) * 0.7, p); }`, 'vGl = aGl; vTw = aTw;', `
        float cyc = fract(uTime / 15.0);
        if (aWh > 0.5) { if (aTf > 0.2) { float a = sin(uTime * 2.6) * 0.32 * aTf; transformed.y += a * max(0.0, -transformed.z - 1.6) * 0.5; }
          if (aFp != 0.0) transformed.y += sin(uTime * 2.6) * 0.25 * (abs(transformed.x) - 1.0);
          transformed *= 1.0 - step(0.8, cyc) - step(0.5, cyc) * (1.0 - step(0.58, cyc)); transformed.y -= (step(0.8, cyc) + step(0.5, cyc) * (1.0 - step(0.58, cyc))) * 6.0;
          vec4 w = wp(uTime); float c = cos(w.w), s = sin(w.w); transformed.yz = vec2(transformed.y * c + transformed.z * s, -transformed.y * s + transformed.z * c);
          float b = uTime * 0.32, h = -b, ch = cos(h), sh = sin(h); transformed.xz = vec2(transformed.x * ch + transformed.z * sh, -transformed.x * sh + transformed.z * ch); transformed += w.xyz; }
        if (aSp > 0.5) { float sd = fract(aSp * 17.3), t = fract(uTime * 0.7 + aSp), on = step(0.05, cyc) * (1.0 - step(0.3, cyc)); vec4 w = wp(uTime); float b = uTime * 0.32;
          transformed *= on * sin(t * 3.1416) * 1.1; transformed += w.xyz + vec3(-sin(b) * 1.3 + cos(sd * 6.283) * t * 1.2, 1.2 + t * 4.2 - t * t * 2.6, cos(b) * 1.3 + sin(sd * 6.283) * t * 1.2); }
        if (aSy > 0.5) { float sd = fract(aSy * 13.1), u = clamp((cyc - 0.7) / 0.14, 0.0, 1.0), on = step(0.7, cyc) * (1.0 - step(0.84, cyc)), a = sd * 6.283 + aSy * 9.0; vec4 w = wp(15.0 * (floor(uTime / 15.0) + 0.705));
          transformed *= on * (1.0 - u * 0.5); transformed += vec3(w.x + cos(a) * u * (2.0 + sd * 2.0), 0.3 + u * (4.0 + fract(aSy * 5.0) * 2.5) - u * u * 5.5, w.z + sin(a) * u * (2.0 + sd * 2.0)); }
        if (aRg > 0.5) { float u = clamp((cyc - 0.7 - (aRg - 1.0) * 0.04) / 0.2, 0.0, 1.0), on = step(0.7, cyc) * (1.0 - step(0.94, cyc)); vec4 w = wp(15.0 * (floor(uTime / 15.0) + 0.705));
          float s0 = 0.5 + u * 4.0; float sw = step(0.0, cyc) * step(cyc, 0.34) * (1.0 - on); s0 = on > 0.5 ? s0 : 2.0 + fract(uTime * 0.5 + aRg * 0.5) * 2.0; transformed.xz *= s0; transformed *= (on > 0.5 ? (1.0 - u) : sw * (1.0 - fract(uTime * 0.5 + aRg * 0.5))); vec4 v = wp(uTime); transformed += on > 0.5 ? vec3(w.x, 0.0, w.z) : vec3(v.x, 0.0, v.z); }`,
      ['varying float vGl, vTw;', 'float tw = vTw > 0.5 ? 0.6 + 0.6 * sin(uTime * 3.0 + vTw * 1.7) : 1.0; totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.2) * 0.3 * tw + uNight * min(vGl, 2.2) * 0.35 * tw);'], THREE.DoubleSide);
    whale = new THREE.Mesh(merge(q, ['aWh', 'aBy', 'aTf', 'aFp', 'aTw', 'aSp', 'aSy', 'aRg', 'aGl']), wm); whale.frustumCulled = false; whale.visible = false; scene.add(whale);
  };

  // 넓은 물 찾기 (지름 약 8칸이 다 물이어야 고래가 놀 수 있어요 — 왕국 호수가 크지 않아 고래는 제자리에서 빙글 돌며 솟구쳐요)
  const RING = []; for (let k = 0; k < 16; k++) RING.push([Math.cos(k * 0.3927) * 4, Math.sin(k * 0.3927) * 4]); for (let k = 0; k < 8; k++) RING.push([Math.cos(k * 0.785) * 2, Math.sin(k * 0.785) * 2]); RING.push([0, 0]);
  const wide = (x, z) => { for (const [a, b] of RING) if (!K.isWaterTop(x + a, z + b)) return false; return true; };
  const crowd = (x, z) => { // 해적선·바다 친구들·잠수함과 겹치지 않게
    for (const q of [G.Dino && G.Dino._m().sh, G.Unicorn && G.Unicorn._m().s, G.Skyrail && G.Skyrail._m().sb]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 11) return true;
    return false;
  };
  function findSea(me) { // 가까운 넓은 물 (해적선·바다 친구들과 떨어진 곳이 먼저, 없으면 아무 데나)
    let b = null, bd = 1e9, b2 = null, bd2 = 1e9; const x0 = Math.floor(me.x / 4) * 4, z0 = Math.floor(me.z / 4) * 4;
    for (let x = x0 - 48; x <= x0 + 48; x += 2) for (let z = z0 - 48; z <= z0 + 48; z += 2) { const d = Math.hypot(x - me.x, z - me.z); if (d < 12 || d >= bd2 && d >= bd) continue; if (!wide(x + 0.5, z + 0.5)) continue; if (crowd(x + 0.5, z + 0.5)) { if (d < bd2) { bd2 = d; b2 = [x + 0.5, z + 0.5]; } } else if (d < bd) { bd = d; b = [x + 0.5, z + 0.5]; } }
    b = b || b2; wh.on = !!b; if (b) { wh.x = b[0]; wh.z = b[1]; whale.position.set(wh.x, W().SEA + 0.95, wh.z); whale.scale.setScalar(0.75); }
  }

  S.update = function (dt, o) {
    if (!house) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; c.on = wh.on = false; c.k = 0; c.clk = 20; wk = ''; }
    // 🍭🦝 풀밭 장식 (왕국·창조)
    for (const [m, s, y, r, far] of [[house, sH, 2.5, 4.5, 56], [coon, sC, 1.5, 4, 46]]) { const p = peace && walk && s.spot; m.visible = !!p && Math.hypot(p.x - me.x, p.z - me.z) < far && K.inView(o, p.x, p.y + y, p.z, r); if (m.visible) m.material.color.setScalar(Math.max(0.45, lit)); }
    // 🧞 양탄자: 40초 날고 50초 쉬어요 (세 세계 모두, 비 올 땐 쉼)
    c.clk -= dt; if (c.clk < -40) c.clk = 50;
    const go = walk && !rain && c.clk < 0;
    if (go && !c.on) { c.on = true; c.cx = me.x; c.cz = me.z; c.y = Math.max(me.y + 8, 21); const f = (me.yaw || 0) + 0.3; c.a = Math.atan2(-Math.cos(f), -Math.sin(f)) - 0.6; }
    c.k += ((go ? 1 : 0) - c.k) * Math.min(1, dt * 1.8); if (!go && c.k < 0.03) c.on = false;
    let see = false;
    if (c.on) {
      if (Math.hypot(c.cx - me.x, c.cz - me.z) > 60) { c.cx = me.x; c.cz = me.z; }
      c.cx += (me.x - c.cx) * Math.min(1, dt * 0.15); c.cz += (me.z - c.cz) * Math.min(1, dt * 0.15); c.y += (Math.max(me.y + 8, 21) - c.y) * Math.min(1, dt * 0.2); c.a += dt * CSP / CR;
      for (let k = 0; k < 3 && !see; k++) { const a = c.a - k * 0.3; see = K.inView(o, c.cx + Math.cos(a) * CR, c.y, c.cz + Math.sin(a) * CR, 5); }
      if (see) { carpet.position.set(c.cx + Math.cos(c.a) * CR, c.y + Math.sin(c.a * 2.5) * 1.2, c.cz + Math.sin(c.a) * CR); carpet.rotation.set(0, Math.atan2(-Math.sin(c.a), Math.cos(c.a)), 0); carpet.rotateZ(-0.12); carpet.scale.setScalar(Math.max(0.01, c.k) * CSC); carpet.material.color.setScalar(Math.max(0.65, lit)); }
    }
    carpet.visible = see;
    // 🐋 밤 왕고래 (넓은 물, 왕국·창조)
    const night = peace && walk && o.night > 0.45;
    if (night) { const k = Math.round(me.x / 12) + ',' + Math.round(me.z / 12); wT -= dt; if (wT <= 0) { wT = 2.5; if (wh.on && Math.hypot(wh.x - me.x, wh.z - me.z) > 56) { wh.on = false; wk = ''; } if (!wh.on && k !== wk) { wk = k; findSea(me); } } }
    whale.visible = night && wh.on && K.inView(o, wh.x, w.SEA + 2, wh.z, 11);
  };
  S._hideAll = () => { house.visible = coon.visible = carpet.visible = whale.visible = false; };
  S._m = () => ({ house, coon, carpet, whale, sH, sC, c, wh, wide });
})(window.G);
