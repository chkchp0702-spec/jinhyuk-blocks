// J-City — 언덕·풀밭 위 커다란 대관람차(무지개 관람칸에 동물 친구들, 밤엔 무지개 전구) · 하늘 길을 달리는 구름 기차(칙칙폭폭 하트 연기, 밤엔 창문 불빛)
//          · 물에서 쏘옥 떠오르는 꼬마 잠수함(잠망경·동그란 창문·토끼 선장) · 바닷가를 뒤뚱뒤뚱 걷다 물에 퐁당 펭귄 친구들
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 관람차 1 · 기차 1 · 잠수함 1 · 펭귄 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const S = G.Skyrail = {};
  const NPG = 6, WR = 7.4, WH = 9.7; // 관람차 반지름·가운데 높이
  const tmp = new THREE.Object3D(), col = new THREE.Color(), fwd = new THREE.Vector3();
  let K, wheel, train, sub, subA, peng, pA;
  let lx = 0, lz = 0, modeKey = '', whKey = '', whT = 0, spot = null, subKey = '', subT = 0, pgT = 0;
  const tr = { on: false, cx: 0, cz: 0, a: 0 };
  const sb = { on: false, x: 0, z: 0, r: 0, tr: 0, turn: 0, up: 0, st: 0, t: 0, pop: 0 };
  const pg = { on: false, x: 0, z: 0, dx: 0, dz: 0, t: 0, n: 0, ys: [] };
  const waters = [], pen = [];
  const W = () => G.W;

  S.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, tris, mtx, merge, place, scaleM, animLambert, RB } = K;
    const buddy = (k, a) => K.buddy(k, a).filter((_, i) => ![1, 4, 7, 8, 9, 10].includes(i)); // 멀리서 보는 손님은 간단한 모양으로 (칸에 가려지는 다리 등은 빼요)
    const beam = (a, b, t, c, at) => { // 두 점을 잇는 막대
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
      return { g: new THREE.BoxGeometry(t, L, t), m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, a: at };
    };
    const heart = (s, c, at) => { // 납작 하트
      const v = [], P = []; for (let k = 0; k <= 12; k++) { const t = k / 12 * 6.2832; P.push([0.0625 * 16 * Math.sin(t) ** 3 * s, 0.0625 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s]); }
      for (const z of [0.18 * s, -0.18 * s]) for (let k = 0; k < 12; k++) { const p = P[k], q = P[k + 1]; v.push(0, 0, z, ...(z > 0 ? [q[0], q[1], 0, p[0], p[1], 0] : [p[0], p[1], 0, q[0], q[1], 0])); }
      return tris(v, c, at);
    };

    // ---------- 🎡 대관람차 (바닥 0,0,0 / 바퀴는 x·y 면, 앞은 +z) ----------
    const w = [], R1 = { aR: 1 }, WHT = 0xffffff, GOLD = 0xffcf3a, NG = 8;
    w.push(cyl(3.3, 3.5, 4, 0, -2.03, 0, 0xd8a8e8, null, 18), bx(1.5, 4, 1.4, 3.0, -1.8, 2.5, 0xd8a8e8), cyl(3.4, 3.6, 0.3, 0, 0.12, 0, 0xff9ac8, null, 18), cyl(3.1, 3.1, 0.1, 0, 0.31, 0, 0xfff4e0, null, 18));
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) w.push(beam([d * 4.4, -4, s * 1.75], [d * 0.1, WH, s * 1.45], 0.34, d > 0 ? 0x5ac8f0 : 0xff7aa8));
      w.push(beam([-2.55, 4.0, s * 1.63], [2.55, 4.0, s * 1.63], 0.2, WHT), sph(0.62, 0, WH, s * 1.5, 1, 1, 0.5, GOLD, { aGl: 0.5 }, 10, 7));
      for (let k = 0; k < 24; k++) { // 바깥 테 + 안쪽 테 (일곱 색)
        const a0 = k * Math.PI / 12, a1 = (k + 1) * Math.PI / 12, z = s * 0.95;
        w.push(beam([Math.sin(a0) * WR, WH + Math.cos(a0) * WR, z], [Math.sin(a1) * WR, WH + Math.cos(a1) * WR, z], 0.2, RB[Math.floor(k * 7 / 24)], { aR: 1, aGl: 0.4 }));
        w.push(sph(0.21, Math.sin(a0) * (WR + 0.12), WH + Math.cos(a0) * (WR + 0.12), z + s * 0.14, 1, 1, 1, RB[k % 7], { aR: 1, aGl: 1.4, aPh: k * 0.785 }, 4, 2)); // 무지개 전구
        if (k % 2 === 0) { const b1 = (k + 2) * Math.PI / 12, q = WR * 0.52; w.push(beam([Math.sin(a0) * q, WH + Math.cos(a0) * q, z], [Math.sin(b1) * q, WH + Math.cos(b1) * q, z], 0.12, WHT, { aR: 1, aGl: 0.2 })); }
      }
      for (let k = 0; k < NG; k++) { const a = k * Math.PI / 4; w.push(beam([0, WH, s * 1.0], [Math.sin(a) * WR, WH + Math.cos(a) * WR, s * 0.95], 0.13, WHT, { aR: 1, aGl: 0.2 }));
        for (const f of [0.3, 0.72]) w.push(sph(0.11, Math.sin(a) * WR * f, WH + Math.cos(a) * WR * f, s * 1.08, 1, 1, 1, RB[(k + (f > 0.5 ? 3 : 0)) % 7], { aR: 1, aGl: 1.4, aPh: f * 9 }, 4, 2)); }
      const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = (k + 1) * 0.6283, r0 = k % 2 ? 0.62 : 1.35, r1 = k % 2 ? 1.35 : 0.62; v.push(0, WH, s * 1.95, -Math.sin(a0) * r0 * s, WH + Math.cos(a0) * r0, s * 1.75, -Math.sin(a1) * r1 * s, WH + Math.cos(a1) * r1, s * 1.75); } w.push(tris(v, 0xffe03a, { aR: 1, aGl: 1 })); // 가운데 큰 별
    }
    const kinds = ['bunny', 'bear', 'frog', 'panda', 'cat'];
    for (let k = 0; k < NG; k++) { // 관람칸: 매달린 채 늘 똑바로 (aG = 번호+1)
      const c = [0xff5a6a, 0xff9a3a, 0xffd83a, 0x5ad06a, 0x4ac8f0, 0x5a8aff, 0xa86aff, 0xff7ac0][k], A = { aG: k + 1 }, GA = { aG: k + 1, aGl: 0.6 };
      w.push(bx(0.1, 0.1, 2.1, 0, 0, 0, GOLD, A), beam([0, 0, 0], [0, -0.5, 0], 0.1, GOLD, A));
      w.push({ g: new THREE.CylinderGeometry(0.16, 1.05, 0.62, 8, 1), m: mtx(0, -0.72, 0), c, a: GA }, cyl(1.0, 0.72, 0.85, 0, -2.0, 0, c, GA, 8), cyl(1.06, 1.06, 0.12, 0, -1.56, 0, WHT, GA, 8), sph(0.14, 0, -0.36, 0, 1, 1, 1, 0xfff0a0, { aG: k + 1, aGl: 1.4 }, 5, 4));
      for (const [x, z] of [[0.82, 0], [-0.82, 0], [0, -0.82]]) w.push(bx(0.07, 0.72, 0.07, x, -1.25, z, WHT, A));
      for (const s of [-1, 1]) w.push(place([heart(0.3, 0xffffff, { aG: k + 1, aGl: 0.8 })], mtx(0, -2.02, s * 0.9))[0]);
      w.push(...place(scaleM(buddy(kinds[k % 5], GA), 0.92), mtx(0, -2.05, 0.12)));
    }
    w.push(bx(1.3, 1.7, 1.1, 3.0, 1.1, 2.5, 0xfff0c0), bx(1.5, 0.2, 1.3, 3.0, 2.05, 2.5, 0xff5a7a), { g: new THREE.CylinderGeometry(0, 1.05, 0.7, 4, 1), m: mtx(3.0, 2.5, 2.5, 0, 0.785, 0), c: 0xff5a7a }, bx(0.8, 0.55, 0.06, 3.0, 1.45, 3.06, 0x6ad0f0, { aGl: 1 }), bx(0.95, 0.08, 0.2, 3.0, 1.12, 3.1, WHT)); // 표 파는 집
    w.push(place([heart(0.32, 0xff4a7a, { aGl: 0.8 })], mtx(3.0, 3.1, 2.5))[0]);
    const wm = animLambert('wheel', 'attribute float aR, aG, aGl, aPh; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        { float an = uTime * 0.22; float c = cos(an), s = sin(an);
        if (aR > 0.5) { float qx = transformed.x, qy = transformed.y - ${WH.toFixed(2)}; transformed.x = qx * c + qy * s; transformed.y = ${WH.toFixed(2)} - qx * s + qy * c; }
        if (aG > 0.5) { float f = an + (aG - 1.0) * 0.785398; float sw = sin(uTime * 1.3 + aG * 2.0) * 0.07; transformed.x -= transformed.y * sw; transformed += vec3(sin(f) * ${WR.toFixed(2)}, ${WH.toFixed(2)} + cos(f) * ${WR.toFixed(2)}, 0.0); } }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 1.0) * 0.1 + uNight * (0.34 + vGl * (vGl > 1.2 ? 1.0 + 0.6 * sin(uTime * 5.0 - vPh) : 0.6)));']);
    wheel = new THREE.Mesh(merge(w, ['aR', 'aG', 'aGl', 'aPh']), wm); wheel.frustumCulled = false; wheel.visible = false; scene.add(wheel);

    // ---------- 🚂 구름 기차 (+z 앞, 선로 높이 0) ----------
    const t = [], TR = 34, RED = 0xff4a6a; // TR: 둥글게 도는 길의 반지름(기차 크기 기준)
    const wheelAt = (x, y, z, r) => [{ g: new THREE.CylinderGeometry(r, r, 0.16, 8, 1), m: mtx(x, y, z, 0, 0, Math.PI / 2), c: 0x4a3a6a }, bx(0.06, r * 1.5, 0.09, x + Math.sign(x) * 0.1, y, z, GOLD, { aWy: y, aWz: z })];
    // 기관차 z 0~4.6
    const L = { aC: 1 };
    t.push(bx(1.5, 0.3, 4.6, 0, 0.75, 2.3, 0x3a4ac0, L), { g: new THREE.CylinderGeometry(0.78, 0.78, 2.7, 14, 1), m: mtx(0, 1.65, 3.0, Math.PI / 2, 0, 0), c: RED, a: L });
    for (const z of [2.1, 3.1, 4.1]) t.push({ g: new THREE.CylinderGeometry(0.82, 0.82, 0.12, 14, 1), m: mtx(0, 1.65, z, Math.PI / 2, 0, 0), c: GOLD, a: L });
    t.push({ g: new THREE.CylinderGeometry(0.66, 0.66, 0.1, 14, 1), m: mtx(0, 1.65, 4.38, Math.PI / 2, 0, 0), c: 0xfff0d8, a: L }, sph(0.24, 0, 1.95, 4.5, 1, 1, 0.6, 0xfff6b0, { aC: 1, aGl: 1.5 }, 8, 6)); // 앞 등불
    t.push(place([heart(0.34, 0xff8ab8, { aC: 1, aGl: 0.5 })], mtx(0, 1.36, 4.46))[0]);
    t.push(cyl(0.22, 0.18, 0.6, 0, 2.6, 3.7, 0x3a4ac0, L, 8), cyl(0.36, 0.22, 0.28, 0, 2.98, 3.7, GOLD, L, 8), sph(0.26, 0, 2.45, 2.7, 1, 1.1, 1, GOLD, L, 8, 6)); // 굴뚝·종
    t.push(bx(1.7, 1.1, 1.5, 0, 1.4, 0.75, RED, L), bx(1.9, 0.2, 1.9, 0, 3.05, 0.75, 0x3a4ac0, L), bx(1.6, 0.14, 1.6, 0, 3.2, 0.75, GOLD, L)); // 기관실
    for (const x of [-0.78, 0.78]) for (const z of [0.08, 1.42]) t.push(bx(0.12, 1.1, 0.12, x, 2.45, z, WHT, L));
    t.push(...place(scaleM(buddy('bunny', { aC: 1, aGl: 0.4 }), 1.15), mtx(0, 1.75, 0.75)), bx(0.5, 0.14, 0.5, 0, 2.86, 0.76, 0x3a78e8, L)); // 토끼 기관사
    t.push({ g: new THREE.CylinderGeometry(0, 0.95, 0.9, 4, 1), m: mtx(0, 0.62, 4.75, 1.9, 0.785, 0), c: GOLD, a: L });
    for (const x of [-0.82, 0.82]) { for (const z of [0.7, 1.75]) t.push(...wheelAt(x, 0.56, z, 0.54)); for (const z of [2.95, 3.85]) t.push(...wheelAt(x, 0.4, z, 0.38)); }
    // 객차 4칸
    const CC = [[0xffb03a, 'bear', 'cat'], [0x5ad07a, 'frog', 'panda'], [0x4ab8ff, 'cat', 'bunny'], [0xb07aff, 'panda', 'bear']];
    CC.forEach(([c, k1, k2], i) => {
      const z0 = -2.35 - i * 3.6, A = { aC: 2 + i }, A2 = { aC: 2 + i, aGl: 0.4 };
      t.push(bx(0.2, 0.16, 0.9, 0, 0.8, z0 + 1.85, 0x4a3a6a, A), bx(1.5, 0.2, 2.9, 0, 0.72, z0, 0x4a3a6a, A), bx(1.75, 0.95, 2.9, 0, 1.25, z0, c, A), bx(1.85, 0.14, 3.0, 0, 1.75, z0, WHT, A));
      for (const s of [-1, 1]) { for (const z of [-0.75, 0.75]) { t.push({ g: new THREE.CylinderGeometry(0.3, 0.3, 0.06, 10, 1), m: mtx(s * 0.9, 1.25, z0 + z, 0, 0, Math.PI / 2), c: 0xfff2a8, a: { aC: 2 + i, aGl: 1.3 } }); t.push(...wheelAt(s * 0.82, 0.38, z0 + z * 1.15, 0.36)); } t.push(place([heart(0.2, WHT, A2)], mtx(s * 0.92, 1.25, z0, 0, s * Math.PI / 2, 0))[0]); }
      t.push(...place(scaleM(buddy(k1, A2), 1.05), mtx(0, 1.5, z0 + 0.6)), ...place(scaleM(buddy(k2, A2), 1.05), mtx(0, 1.5, z0 - 0.75)));
      if (i % 2) { for (const x of [-0.8, 0.8]) for (const z of [-1.35, 1.35]) t.push(bx(0.09, 1.5, 0.09, x, 2.5, z0 + z, WHT, A)); t.push(bx(1.95, 0.16, 3.1, 0, 3.3, z0, c, A), bx(1.5, 0.14, 2.6, 0, 3.44, z0, WHT, A)); } // 지붕칸
      else t.push(beam([0.75, 1.75, z0 - 1.35], [0.75, 3.5, z0 - 1.35], 0.07, WHT, A), tris([0.75, 3.5, z0 - 1.35, 0.75, 2.95, z0 - 1.35, 0.75, 3.22, z0 - 2.2, 0.75, 2.95, z0 - 1.35, 0.75, 3.5, z0 - 1.35, 0.75, 3.22, z0 - 2.2], RB[i], A)); // 깃발
    });
    // 무지개 구름 선로 (양 끝은 구름으로 사라져요)
    for (let i = 0; i < 20; i++) { const z = -19.5 + i * 1.45; t.push(bx(2.1, 0.09, 0.42, 0, 0, z, RB[i % 7], { aGl: 0.6 })); }
    for (const x of [-0.8, 0.8]) for (let i = 0; i < 8; i++) t.push(bx(0.12, 0.12, 3.62, x, 0.08, -18.3 + i * 3.6, GOLD, { aGl: 0.5 }));
    for (let i = 0; i < 10; i++) { const z = -20.5 + i * 3.25, e = i === 0 || i === 9 ? 1.5 : 1; for (const s of [-1, 1]) t.push(sph(1.0 * e * (0.8 + K.hash(i, s, 3) * 0.45), s * 0.95, -0.75, z + s * 0.5, 1.1, 0.62, 1.75, WHT, { aGl: 0.25 }, 6, 4)); if (e > 1) t.push(sph(1.7, 0, -0.1, z, 1, 0.8, 0.9, WHT, { aGl: 0.25 }, 7, 5)); }
    for (let k = 0; k < 6; k++) t.push(heart(0.5, [0xff8ac0, WHT, 0xffb8d8][k % 3], { aHt: 1 + k / 6, aGl: 0.9 })); // 하트 연기
    const bend = `transformed.x -= transformed.z * transformed.z * ${(1 / (2 * TR)).toFixed(5)};`;
    const tm = animLambert('train', 'attribute float aC, aWy, aWz, aGl, aHt; varying float vGl;', 'vGl = aGl;', `
        if (aWy > 0.0) { float a = -uTime * 4.0, c = cos(a), s = sin(a); vec2 r = vec2(transformed.y - aWy, transformed.z - aWz); transformed.y = aWy + r.x * c - r.y * s; transformed.z = aWz + r.x * s + r.y * c; }
        if (aHt > 0.5) { float t = fract(uTime * 0.28 + aHt); float s = 0.5 + t * 1.5; float tw = sin(uTime * 2.0 + aHt * 20.0) * 0.5; float qx = transformed.x; transformed.x = qx * cos(1.2 + tw) - transformed.z * sin(1.2 + tw); transformed.z = qx * sin(1.2 + tw) + transformed.z * cos(1.2 + tw);
          transformed *= s * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.75, 1.0, t)); transformed += vec3(sin(t * 8.0 + aHt * 9.0) * 0.5, 3.3 + t * 3.6, 3.7 - t * 8.5); }
        if (aC > 0.5) { transformed.y += abs(sin(uTime * 6.0 - aC * 0.9)) * 0.09; transformed.x += (transformed.y - 0.5) * sin(uTime * 3.0 - aC * 0.9) * 0.025; }
        ${bend}
        transformed.y += sin(uTime * 0.7 + transformed.z * 0.16) * 0.45;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.08 + min(vGl, 1.0) * 0.2 + uNight * (0.24 + vGl * 0.6));']);
    tm.fog = false; // 멀어도 색이 또렷하게
    train = new THREE.Mesh(merge(t, ['aC', 'aWy', 'aWz', 'aGl', 'aHt']), tm); train.geometry.computeBoundingSphere(); train.geometry.boundingSphere.radius += 5; train.visible = false; scene.add(train);

    // ---------- 🛟 꼬마 잠수함 (+z 앞, 물 위로 떠오르면 몸통 가운데가 수면) ----------
    const s = [], OR = 0xff8a3a, TL = 0x2ac0b8, SC = { aCp: 1 };
    s.push(sph(0.85, 0, 0, 0, 1, 0.95, 1.95, OR, null, 14, 9), bx(0.28, 0.24, 3.1, 0, -0.02, 0, WHT), bx(1.74, 0.14, 2.0, 0, 0.02, 0, WHT));
    s.push(cyl(0.46, 0.54, 0.66, 0, 1.0, 0.1, TL, null, 12), cyl(0.54, 0.54, 0.12, 0, 1.34, 0.1, GOLD, null, 12), bx(0.07, 0.95, 0.07, 0, 1.75, -0.32, GOLD), bx(0.2, 0.2, 0.34, 0, 2.25, -0.24, TL), sph(0.09, 0, 2.25, -0.05, 1, 1, 0.5, 0xbff4ff, { aGl: 1.2 }, 6, 4)); // 탑·잠망경
    for (const d of [-1, 1]) { for (const z of [-0.75, 0, 0.75]) { const x = d * 0.85 * Math.sqrt(1 - (z / 1.66) ** 2); s.push(sph(0.22, x * 0.97, 0.3, z, 0.4, 1, 1, GOLD, null, 8, 6), sph(0.16, x * 1.02, 0.3, z, 0.5, 1, 1, 0xc8f6ff, { aGl: 1.2 }, 8, 6)); } s.push(bx(0.7, 0.08, 0.4, d * 0.95, -0.15, -1.0, TL), bx(0.6, 0.07, 0.3, d * 0.75, -0.2, 1.1, TL)); }
    s.push(sph(0.3, -0.34, 0.35, 1.38, 1, 1, 0.6, WHT, null, 8, 6), sph(0.3, 0.34, 0.35, 1.38, 1, 1, 0.6, WHT, null, 8, 6), sph(0.14, -0.3, 0.36, 1.55, 1, 1.2, 0.5, 0x222233, null, 6, 5), sph(0.14, 0.3, 0.36, 1.55, 1, 1.2, 0.5, 0x222233, null, 6, 5)); // 물고기 같은 동그란 눈 등불
    s.push(bx(0.08, 1.2, 0.5, 0, 0.1, -1.6, TL), bx(0.14, 0.95, 0.05, 0, 0, -1.92, GOLD, { aPr: 1 }), bx(0.95, 0.14, 0.05, 0, 0, -1.92, GOLD, { aPr: 1 }));
    s.push(...place(scaleM(buddy('bunny', SC), 0.82), mtx(0, 0.95, 0.12)), bx(0.42, 0.1, 0.42, 0, 1.74, 0.14, WHT, SC), bx(0.3, 0.12, 0.3, 0, 1.84, 0.14, 0x3a78e8, SC)); // 토끼 선장
    for (let k = 0; k < 8; k++) s.push(sph(0.13, 0, 0, 0, 1, 1, 1, 0xe8fbff, { aBb: 1 + k / 8, aGl: 0.6 }, 5, 4)); // 보글보글
    const rg = []; for (let k = 0; k < 20; k++) { const a0 = k * 0.31416, a1 = (k + 1) * 0.31416, r0 = 1, r1 = 1.22, P = (a, r) => [Math.sin(a) * r, 0, Math.cos(a) * r * 1.7]; rg.push(...P(a0, r0), ...P(a0, r1), ...P(a1, r0), ...P(a1, r0), ...P(a0, r1), ...P(a1, r1)); }
    s.push(tris(rg, WHT, { aRg: 1, aGl: 0.5 })); // 물거품 고리
    subA = { value: 0 }; // 떠오른 정도
    const sm = animLambert('sub', 'attribute float aCp, aGl, aPr, aBb, aRg; uniform float uUp; varying float vGl;', 'vGl = aGl;', `
        if (aPr > 0.5) { float a = uTime * 9.0, c = cos(a), s = sin(a), qx = transformed.x; transformed.x = qx * c - transformed.y * s; transformed.y = qx * s + transformed.y * c; }
        if (aCp > 0.5) { float h = smoothstep(0.8, 1.0, uUp); transformed.y -= (1.0 - h) * 0.95; if (h < 0.02) transformed = vec3(0.0); transformed.y += abs(sin(uTime * 4.0)) * 0.05 * h; transformed.x += max(0.0, transformed.y - 1.0) * sin(uTime * 4.0) * 0.12 * h; }
        if (aBb > 0.5) { float t = fract(uTime * 0.7 + aBb), sd = aBb * 43.0; transformed *= (0.5 + t) * (1.0 - smoothstep(0.8, 1.0, t)); transformed += vec3(sin(sd) * 0.8, 0.0, -1.4 - fract(sd * 0.37) * 1.2 + t * 0.5); transformed.y = transformed.y * 1.0 + 0.15 - (uUp - 1.0) * 2.05 * 1.0 + t * 0.25; }
        if (aRg > 0.5) { transformed.xz *= 1.0 + 0.08 * sin(uTime * 2.6); transformed *= smoothstep(0.35, 0.8, uUp); transformed.y = 0.02 - (uUp - 1.0) * 2.05; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + uNight * (0.16 + vGl * 0.85));']);
    const obc = sm.onBeforeCompile; sm.onBeforeCompile = (sh) => { sh.uniforms.uUp = subA; obc(sh); };
    sub = new THREE.Mesh(merge(s, ['aCp', 'aGl', 'aPr', 'aBb', 'aRg']), sm); sub.frustumCulled = false; sub.visible = false; scene.add(sub);

    // ---------- 🐧 펭귄 (+z 앞, 키 1) ----------
    const q = [], NV = 0x2a3a5a, OG = 0xffa02a;
    q.push(sph(0.34, 0, 0.42, 0, 1, 1.18, 0.95, NV, null, 10, 8), sph(0.29, 0, 0.4, 0.1, 0.95, 1.1, 0.88, WHT, null, 9, 7), sph(0.29, 0, 0.88, 0.02, 1, 0.92, 0.95, NV, null, 10, 7));
    for (const d of [-1, 1]) {
      q.push(sph(0.15, d * 0.11, 0.86, 0.16, 1, 1.15, 0.8, WHT, null, 7, 6), sph(0.048, d * 0.11, 0.92, 0.285, 1, 1.2, 0.6, 0x1a1a22, null, 6, 5), sph(0.016, d * 0.11 + 0.014, 0.94, 0.312, 1, 1, 1, WHT, null, 4, 3), sph(0.05, d * 0.19, 0.82, 0.24, 1, 0.65, 0.5, 0xff9ab8, null, 5, 4));
      q.push(sph(0.1, d * 0.14, 0.05, 0.1, 1, 0.5, 1.6, OG, { aFt: d }, 6, 4), sph(0.1, d * 0.36, 0.46, 0, 0.5, 2.1, 1.1, NV, { aFl: d }, 6, 6));
    }
    q.push({ g: new THREE.CylinderGeometry(0, 0.07, 0.16, 5, 1), m: mtx(0, 0.84, 0.35, Math.PI / 2, 0, 0), c: OG });
    q.push(cyl(0.27, 0.29, 0.11, 0, 0.7, 0.02, WHT, { aSc: 1 }, 10), bx(0.11, 0.28, 0.06, 0.12, 0.56, 0.28, WHT, { aSc: 1 }, 0.1, 0, 0.15)); // 목도리 (펭귄마다 다른 색)
    const pgG = merge(q, ['aFt', 'aFl', 'aSc']);
    pA = new THREE.InstancedBufferAttribute(new Float32Array(NPG * 4), 4); pgG.setAttribute('iA', pA); // 걷기 · 눕기(헤엄) · 박자 · 파닥
    const pm = animLambert('penguin', 'attribute float aFt, aFl, aSc; attribute vec4 iA;', '#ifdef USE_INSTANCING_COLOR\nif (aSc < 0.5) vColor.xyz = color.xyz;\n#endif', `
        float st = sin(uTime * 9.0 + iA.z);
        if (aFt != 0.0) { transformed.y += max(0.0, st * aFt) * 0.14 * iA.x; transformed.z += cos(uTime * 9.0 + iA.z) * aFt * 0.08 * iA.x; transformed.z -= iA.y * 0.12; }
        if (aFl != 0.0) { float a = aFl * (0.18 + iA.x * 0.35 + iA.w * (0.7 + 0.6 * sin(uTime * 22.0))); vec2 r = vec2(transformed.x - aFl * 0.3, transformed.y - 0.64); float c = cos(a), s = sin(a); transformed.x = aFl * 0.3 + r.x * c - r.y * s; transformed.y = 0.64 + r.x * s + r.y * c; }
        { float a = st * 0.16 * iA.x * (1.0 - iA.y), c = cos(a), s = sin(a), qx = transformed.x; transformed.x = qx * c - transformed.y * s; transformed.y = qx * s + transformed.y * c; }
        { float a = iA.y * 1.35, c = cos(a), s = sin(a), qy = transformed.y - 0.4, qz = transformed.z; transformed.y = 0.4 + qy * c - qz * s; transformed.z = qy * s + qz * c; }`);
    peng = new THREE.InstancedMesh(pgG, pm, NPG);
    for (let i = 0; i < NPG; i++) { K.hide(peng, i); peng.setColorAt(i, col.setHex([0xff4a5a, 0xffc83a, 0x4ad07a, 0x4ab8ff, 0xb07aff, 0xff8ac8][i])); pen.push({ y: 0, wet: false, lie: 0, s: i === 0 ? 1.15 : i === NPG - 1 ? 0.68 : 0.95 - i * 0.03 }); }
    peng.frustumCulled = false; peng.visible = false; scene.add(peng);
  };

  // ---------- 🎡 자리: 64칸 구역마다 하나 (늘 같은 자리), 짓거나 파면 비켜요 ----------
  const reg = new Map(), RG = 64, AS = [0, -4, 4, -2, 2, -5, 5, -3, 3, -1, 1, -9, 9, -6, 6, -8, 8, -7, 7];
  function wheelOk(x, z, ax) { // 가장 높은 땅에 맞춰 세우고, 낮은 쪽은 받침대·다리가 채워요 (4칸까지)
    const w = W(), g0 = w.topSolid(x, z); if (g0 < w.SEA || w.get(x, g0, z) !== w.B.GRASS) return -1;
    let hi = g0, lo = g0, side = 0;
    for (const a of AS) for (let b = -2; b <= 2; b++) {
      const A = Math.abs(a); if (Math.abs(b) > 1 && (A > 5 || A < 3)) continue;
      const xi = ax ? x + a : x + b, zi = ax ? z + b : z + a; if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
      const h = w.topSolid(xi, zi);
      if (A >= 6) { side = Math.max(side, h - (A >= 8 ? 5 : 1)); continue; } // 바깥쪽은 관람칸이 높이 있어서 낮은 언덕·나무는 괜찮아요
      const t = w.get(xi, h, zi); if (t !== w.B.GRASS && t !== w.B.DIRT && t !== w.B.SAND || w.get(xi, h + 1, zi)) return -1; // 나무·건물·물 위엔 안 돼요
      hi = Math.max(hi, h); lo = Math.min(lo, h); if (hi - lo > 3) return -1;
    }
    return side > hi ? -1 : hi + 1;
  }
  function near(x, z, ax) {
    for (const a of [-7, 0, 7]) { const px = x + (ax ? a : 0), pz = z + (ax ? 0 : a); for (const f of [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival.near]) if (f && f(px, pz, 4.5)) return true; }
    return false;
  }
  function wheelIn(rx, rz) {
    const c = [], h0 = K.hash, twn = W().mode === 'kingdom' ? W().TOWNS : []; // 마을 한가운데는 집 지을 자리라 비켜 줘요
    for (let x = rx * RG + 2; x < rx * RG + RG - 2; x++) for (let z = rz * RG + 2; z < rz * RG + RG - 2; z++) { if (twn.some(t => Math.hypot(x - t.x - 48, z - t.z - 48) < 26)) continue; const h = h0(x, z, 211); c.push([h, x, z]); }
    c.sort((a, b) => a[0] - b[0]);
    for (const [, x, z] of c) for (const ax of [true, false]) { const y = wheelOk(x, z, ax); if (y >= 0 && !near(x + 0.5, z + 0.5, ax)) return { x: x + 0.5, y, z: z + 0.5, ax }; }
    return null;
  }
  function scanWheel(cx, cz) {
    if (spot && reg.get(spot.k) === spot && Math.hypot(spot.x - cx, spot.z - cz) < 62) return; // 보고 있던 관람차가 갑자기 다른 데로 가지 않게
    const R = 85; let b = null, bd = R * R, bk = '';
    for (let rx = Math.floor((cx - R) / RG); rx <= Math.floor((cx + R) / RG); rx++) for (let rz = Math.floor((cz - R) / RG); rz <= Math.floor((cz + R) / RG); rz++) {
      if (rx < 0 || rz < 0 || rx * RG >= W().SX || rz * RG >= W().SZ) continue;
      const k = rx + ',' + rz; if (!reg.has(k)) { reg.set(k, wheelIn(rx, rz)); }
      const p = reg.get(k); if (!p) continue;
      const d = (Math.hypot(p.x - cx, p.z - cz) + (p.ax ? 0 : 25)) ** 2; if (d < bd) { bd = d; b = p; bk = k; }
    }
    spot = b; if (b) { b.k = bk; wheel.position.set(b.x, b.y, b.z); wheel.rotation.y = b.ax ? 0 : Math.PI / 2; wheel.updateMatrix(); }
  }

  // ---------- 🛟 잠수함 ----------
  const WD = [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7], [1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]]; // 잠수함 둘레가 모두 물인 곳
  const wide = (x, z) => { for (const [a, b] of WD) if (!K.isWaterTop(x + a, z + b)) return false; return true; };
  function scanWater(cx, cz) { waters.length = 0; const R = 30, x0 = Math.floor(cx / 3) * 3, z0 = Math.floor(cz / 3) * 3; for (let x = x0 - R; x <= x0 + R; x += 3) for (let z = z0 - R; z <= z0 + R; z += 3) if (wide(x + 0.5, z + 0.5)) waters.push(x + 0.5, z + 0.5); }
  function tickSub(dt, o) {
    const me = o.me;
    sb.t -= dt; if (sb.t <= 0) { sb.st = sb.st ? 0 : 1; sb.t = sb.st ? 13 : 7; if (G.FX && K.inView(o, sb.x, W().SEA + 1, sb.z, 3)) G.FX.pop(sb.x, W().SEA + 1.1, sb.z, 0xd8f6ff, 18, 4); }
    sb.up += Math.sign(sb.st - sb.up) * Math.min(Math.abs(sb.st - sb.up), dt * 0.55);
    sb.turn -= dt; if (sb.turn < 0) { sb.turn = 4 + Math.random() * 5; sb.tr += (Math.random() - 0.5) * 1.8; }
    const sx = Math.sin(sb.r), sz = Math.cos(sb.r);
    if (wide(sb.x + sx * 1.3, sb.z + sz * 1.3)) { const v = 0.7 * dt; sb.x += sx * v; sb.z += sz * v; } else { sb.tr = sb.r + 1.4; sb.turn = 2.2; }
    sb.r += (sb.tr - sb.r) * Math.min(1, dt * 0.8);
    if (!K.isWaterTop(sb.x, sb.z) || Math.hypot(sb.x - me.x, sb.z - me.z) > 42) { sb.on = false; return; }
    const e = sb.up * sb.up * (3 - 2 * sb.up); subA.value = e;
    sub.position.set(sb.x, W().SEA + 0.95 - (1 - e) * 2.05 + Math.sin(o.time * 1.6) * 0.05, sb.z);
    sub.rotation.set((sb.st - sb.up) * -0.3 + Math.sin(o.time * 1.1) * 0.04, sb.r, Math.sin(o.time * 1.3) * 0.05, 'YXZ');
  }

  // ---------- 🐧 펭귄 행진: 물가 한 줄을 오가며 걷다가 폴짝 → 헤엄 → 다시 나와요 ----------
  const LAND = 6, SWIM = 4.2, GAP = 0.95;
  function findShore(me) {
    const w = W(); let best = null, bs = -1;
    for (let t = 0; t < 160; t++) {
      const a = Math.random() * 6.28, R = 4 + Math.random() * 20, x = Math.floor(me.x + Math.cos(a) * R) + 0.5, z = Math.floor(me.z + Math.sin(a) * R) + 0.5;
      if (!K.isWaterTop(x, z)) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // (dx,dz) = 물 쪽
        if (K.isWaterTop(x - dx, z - dz)) continue;
        let ok = true, sand = 0, py = -1; const ys = [];
        for (let k = 1; k <= LAND && ok; k++) { const xi = Math.floor(x - dx * k), zi = Math.floor(z - dz * k); if (xi < 2 || zi < 2 || xi > w.SX - 3 || zi > w.SZ - 3) { ok = false; break; } const g = w.topSolid(xi, zi), b = w.get(xi, g, zi); if ((b !== w.B.SAND && b !== w.B.GRASS) || w.get(xi, g + 1, zi) || (py >= 0 && Math.abs(g - py) > 1) || g < w.SEA) { ok = false; break; } if (b === w.B.SAND) sand++; py = g; ys.push(g + 1); }
        for (let k = 0; k <= SWIM && ok; k++) if (!K.isWaterTop(x + dx * k, z + dz * k)) ok = false;
        if (ok && sand > bs) { bs = sand; best = { x, z, dx, dz, ys }; }
      }
    }
    if (!best) return false;
    Object.assign(pg, best, { on: true, t: 3 }); for (const p of pen) { p.y = 0; p.wet = false; p.lie = 0; } return true;
  }
  function tickPeng(dt, o) {
    pg.t += dt; const v = 0.85, A = pA.array, T = LAND - 0.6 + SWIM, w = W(), sea = w.SEA + 0.82;
    const lead = 2.2 + (NPG - 1) * GAP / v; // 줄 맨 끝까지 다 들어갈 때까지 쉬었다 돌아와요
    const half = T / v + lead, per = half * 2;
    for (let i = 0; i < NPG; i++) {
      const p = pen[i]; let tt = (pg.t - i * GAP / v) % per; if (tt < 0) tt += per;
      let s, dir = 1, mv = 1; // s: -LAND(모래 위) → 0(물가) → SWIM
      if (tt < T / v) s = tt * v; else if (tt < half) { s = T; mv = 0; } else if (tt < half + T / v) { s = T - (tt - half) * v; dir = -1; } else { s = 0; mv = 0; dir = 1; }
      s -= LAND - 0.6;
      const side = Math.sin(i * 2.4) * 0.18 + (s > 1 ? Math.sin(pg.t * 0.8 + i * 1.9) * Math.min(1, (s - 1) * 0.4) * 1.3 : 0);
      const x = pg.x + pg.dx * (s - 0.5) + pg.dz * side, z = pg.z + pg.dz * (s - 0.5) - pg.dx * side;
      // 높이: 땅 위 → 폴짝 → 물
      const k = Math.max(0, Math.min(LAND - 1, Math.floor(-s))), ly = pg.ys[k];
      let y, lie = 0, flap = 0;
      if (s < -0.05) { y = ly; } else if (s < 1.1) { const q = (s + 0.05) / 1.15; y = pg.ys[0] * (1 - q) + (sea - 0.3) * q + Math.sin(q * Math.PI) * 0.85; lie = dir > 0 ? q : q * 0.5; flap = 1; } else { y = sea - 0.32 + Math.sin(o.time * 2.2 + i) * 0.05; lie = 1; }
      const wet = s > 0.95; if (wet !== p.wet) { p.wet = wet; if (G.FX && peng.visible) G.FX.pop(x, sea + 0.15, z, 0xd8f4ff, 12, 3); } // 퐁당!
      if (!p.y) p.y = y; p.y += (y - p.y) * Math.min(1, dt * (s > -0.05 && s < 1.1 ? 30 : 9)); p.lie += (lie - p.lie) * Math.min(1, dt * 9);
      let r = Math.atan2(pg.dx * dir, pg.dz * dir); if (s > 1 && mv) r += Math.cos(pg.t * 0.8 + i * 1.9) * 0.5 * dir;
      if (!mv) r += Math.sin(o.time * 0.9 + i) * 0.5 + (s < 0 ? 0 : 1.6); // 쉬면서 두리번
      if (p.r === undefined) p.r = r; let d = r - p.r; d = Math.atan2(Math.sin(d), Math.cos(d)); p.r += d * Math.min(1, dt * 5);
      tmp.position.set(x, p.y, z); tmp.rotation.set(0, p.r, 0); tmp.scale.setScalar(p.s); tmp.updateMatrix(); peng.setMatrixAt(i, tmp.matrix);
      const j = i * 4; A[j] = mv && s < 0 ? 1 : 0; A[j + 1] = p.lie; A[j + 2] = i * 1.7; A[j + 3] = flap || (!mv && s < 0 && Math.sin(o.time * 0.7 + i * 2) > 0.7 ? 0.6 : 0);
    }
  }
  function shoreOk() { const w = W(); if (!K.isWaterTop(pg.x, pg.z)) return false; for (let k = 1; k <= LAND; k++) if (w.topSolid(Math.floor(pg.x - pg.dx * k), Math.floor(pg.z - pg.dz * k)) + 1 !== pg.ys[k - 1]) return false; return true; }

  S.update = function (dt, o) {
    if (!wheel) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind ? 1 : 0;
    if (modeKey !== w.mode) { modeKey = w.mode; reg.clear(); whKey = subKey = ''; spot = null; tr.on = sb.on = pg.on = false; }

    // 🎡 대관람차 (왕국·창조, 도시 보기에서도 보여요)
    if (peace) {
      const k = Math.round(me.x / 16) + ',' + Math.round(me.z / 16); if (k !== whKey) { whKey = k; scanWheel(me.x, me.z); }
      whT -= dt; if (whT <= 0) { whT = 1.5; if (spot && wheelOk(Math.floor(spot.x), Math.floor(spot.z), spot.ax) !== spot.y) { reg.delete(spot.k); spot = null; whKey = ''; }
        for (const [q, p] of reg) if (!p) { reg.delete(q); if (!spot) whKey = ''; break; } } // 자리가 없던 구역은 한 번씩 다시 찾아요
      if (Math.hypot(me.x - lx, me.z - lz) > 20) { reg.clear(); spot = null; whKey = ''; } lx = me.x; lz = me.z; // 막 들어왔거나 순간 이동
    }
    wheel.visible = peace && !!spot && K.inView(o, spot.x, spot.y + WH, spot.z, 11);
    if (wheel.visible) wheel.material.color.setScalar(Math.max(0.42, lit));

    // 🚂 구름 기차 (세 세계 모두, 비 올 땐 쉬어요)
    train.visible = walk && !rain;
    if (train.visible) {
      if (!tr.on || Math.hypot(tr.cx - me.x, tr.cz - me.z) > 80) { tr.on = true; tr.cx = me.x; tr.cz = me.z; const f = (me.yaw || 0) + 0.62; tr.a = Math.atan2(-Math.cos(f), -Math.sin(f)); } // 켜면 왼쪽 앞 하늘에서 칙칙폭폭
      tr.cx += (me.x - tr.cx) * Math.min(1, dt * 0.05); tr.cz += (me.z - tr.cz) * Math.min(1, dt * 0.05); tr.a += dt * 0.055;
      const R = 48; train.position.set(tr.cx + Math.cos(tr.a) * R, 25.5 + Math.sin(tr.a * 2) * 1.2, tr.cz + Math.sin(tr.a) * R);
      train.rotation.y = Math.atan2(-Math.sin(tr.a), Math.cos(tr.a)); train.scale.setScalar(1.4);
      train.material.color.setScalar(Math.max(0.5, lit));
    }

    // 🛟 잠수함 (왕국·창조, 넓은 물)
    const sOn = walk && peace;
    if (sOn) {
      const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8); if (k !== subKey) { subKey = k; scanWater(me.x, me.z); }
      subT -= dt; if (!sb.on && subT <= 0) { subT = 2; const n = waters.length / 2; if (n > 3) { const i = Math.floor(Math.random() * n); Object.assign(sb, { on: true, x: waters[i * 2], z: waters[i * 2 + 1], r: Math.random() * 6.28, turn: 3, up: 0, st: 0, t: 2 }); sb.tr = sb.r; } }
      if (sb.on) tickSub(dt, o);
    }
    sub.visible = sOn && sb.on && K.inView(o, sb.x, w.SEA + 1, sb.z, 3);
    if (sub.visible) sub.material.color.setScalar(Math.max(0.45, lit));

    // 🐧 펭귄 행진 (왕국·창조, 물가)
    if (sOn) {
      pgT -= dt; if (pgT <= 0) { pgT = 2.5; if (pg.on && (Math.hypot(pg.x - me.x, pg.z - me.z) > 36 || !shoreOk())) pg.on = false; if (!pg.on) findShore(me); }
      if (pg.on) tickPeng(dt, o);
    }
    peng.visible = sOn && pg.on && K.inView(o, pg.x, w.SEA + 1, pg.z, 9);
    if (peng.visible) { peng.instanceMatrix.needsUpdate = true; pA.needsUpdate = true; peng.material.color.setScalar(Math.max(0.45, lit)); }
  };
  S._hideAll = () => { for (const m of [wheel, train, sub, peng]) m.visible = false; };
  S._m = () => ({ wheel, train, sub, peng, spot, tr, sb, pg, reg });
})(window.G);
