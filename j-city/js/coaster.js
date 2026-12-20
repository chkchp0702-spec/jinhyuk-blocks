// J-City — 구름 위 무지개 청룡열차(파란 용이 앞장서고 동물 친구들이 만세, 동그란 고리 한 바퀴, 밤엔 무지개 불빛이 달려요)
//          · 풀밭 솜사탕·풍선 수레(곰 아저씨가 솜사탕을 돌돌, 풍선이 하나씩 둥실 날아가요)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 선로 1 · 열차 1 · 수레 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const C = G.Coaster = {};
  const N = 220, NC = 4, SC = 1.75, GAP = 2.05;
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), M = new THREE.Matrix4(), col = new THREE.Color(), bs = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let K, track, cars, cart, set, pts, ups, tans, LEN = 1, key = '', sp = 0;
  const c = { on: false, x: 0, y: 0, z: 0, r: 0, u: 0, v: 5, s: 1, far: 0 };

  function path() { // 한 바퀴 길: 앞쪽 곧은길 → 동그란 고리 → 오르막 → 뒤쪽 내리막·언덕 → 다시 앞으로
    const V = (x, y, z) => new THREE.Vector3(x, y, z), p = [V(-12, 1.5, 6.4), V(-8, 1.4, 6.7), V(-4, 1.4, 6.7)];
    for (let k = 0; k <= 8; k++) { const a = k * Math.PI / 4; p.push(V(Math.sin(a) * 4.2 + (k - 4) * 0.12, 1.4 + 4.2 * (1 - Math.cos(a)), 6.7 - k * 0.3)); }
    p.push(V(4.6, 1.4, 4.2), V(9, 2, 3.8), V(13, 4.2, 1.6), V(13.8, 7, -2), V(11, 10, -5), V(7, 11.8, -6), V(3.5, 10.2, -6.2), V(0.5, 4.6, -6.2), V(-2.4, 3.2, -6.2), V(-6, 6.6, -6.2), V(-9.2, 7, -5.8), V(-13.4, 5, -3), V(-15, 3, 1), V(-14.4, 1.8, 4.6));
    const cv = new THREE.CatmullRomCurve3(p, true, 'centripetal'); cv.arcLengthDivisions = 900; LEN = cv.getLength();
    pts = cv.getSpacedPoints(N).slice(0, N); tans = pts.map((q, i) => pts[(i + 1) % N].clone().sub(pts[(i + N - 1) % N]).normalize());
    let i0 = 0, i1 = 0, d0 = 1e9, d1 = 1e9; pts.forEach((q, i) => { const a = q.distanceTo(p[3]), b = q.distanceTo(p[11]); if (a < d0) { d0 = a; i0 = i; } if (b < d1) { d1 = b; i1 = i; } });
    const raw = pts.map((q, i) => { if (i >= i0 && i <= i1) return V(-q.x, 5.6 - q.y, 0).normalize(); const t = tans[(i + 2) % N].clone().sub(tans[(i + N - 2) % N]); return V(t.x * 1.1, 1, t.z * 1.1).normalize(); }); // 고리 안에선 가운데를 향해, 굽은 길에선 안쪽으로 기울어요
    ups = raw.map((_, i) => { const s = V(0, 0, 0); for (let k = -3; k <= 3; k++) s.add(raw[(i + k + N) % N]); s.addScaledVector(tans[i], -s.dot(tans[i])); return s.normalize(); });
    return [i0, i1];
  }
  C.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, GD = 0xffcf3a, [i0, i1] = path(), t = [];
    const side = pts.map((_, i) => ups[i].clone().cross(tans[i]).normalize());
    const at = (i, a, b) => pts[i % N].clone().addScaledVector(side[i % N], a).addScaledVector(ups[i % N], b);
    const rail = (a, b, r, s, e, cc, ph) => { // 네모난 관 (선로를 따라)
      const v = [], I = [], st = 2; let n = 0;
      for (let i = s; i <= e; i += st) { for (const [p, q] of [[r, 0], [0, r], [-r, 0], [0, -r]]) { const w = at(i, a + p, b + q); v.push(w.x, w.y, w.z); } if (i > s) for (let k = 0; k < 4; k++) { const x = (n - 1) * 4 + k, y = (n - 1) * 4 + (k + 1) % 4; I.push(x, x + 4, y, y, x + 4, y + 4); } n++; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(I); g.computeVertexNormals();
      t.push({ g, c: cc, a: { aGl: 1.3, aPh: ph } });
    };
    for (let k = 0; k < 22; k++) { const s = k * 10, e = s + 10, cc = RB[k % 7]; rail(0.55, 0, 0.11, s, e, cc, k); rail(-0.55, 0, 0.11, s, e, cc, k); rail(0, -0.42, 0.2, s, e, WH, k); }
    for (let i = 0; i < N; i += 4) { const a = at(i, 0.55, -0.06), b = at(i, -0.55, -0.06); t.push(beam([a.x, a.y, a.z], [b.x, b.y, b.z], 0.14, 0xffe9a8, { aGl: 0.6 })); }
    for (let i = 4; i < N; i += 11) { if (i > i0 - 4 && i < i1 + 4) continue; const p = at(i, 0, -0.5); if (p.y < 1.8) continue; t.push(beam([p.x, p.y, p.z], [p.x, -1.5, p.z], 0.26, [0x8ad8ff, 0xffb0d8, 0xfff0a0][i % 3], { aGl: 0.3 }), sph(0.3, p.x, -0.2, p.z, 1, 0.6, 1, GD, null, 6, 4)); }
    for (const s of [-1, 1]) t.push(beam([s * 4.9, 5.6, 5.5], [s * 6.4, -1.5, 5.5 + s * 0.6], 0.3, 0x8ad8ff, { aGl: 0.3 }), beam([s * 4.9, 5.6, 5.5], [s * 4.9 * 0.9, 5.6, 5.5], 0.3, GD));
    const star = (R, x, y, z, cc, a) => { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.62832, a1 = a0 + 0.62832, r0 = k % 2 ? R * 0.46 : R, r1 = k % 2 ? R : R * 0.46; for (const s of [1, -1]) { const A = [x + Math.sin(a0) * r0, y + Math.cos(a0) * r0, z], B = [x + Math.sin(a1) * r1, y + Math.cos(a1) * r1, z]; v.push(x, y, z + s * R * 0.25, ...(s > 0 ? B : A), ...(s > 0 ? A : B)); } } return K.tris(v, cc, a); };
    t.push(star(1.5, 0, 11.7, 5.5, 0xffe03a, { aGl: 1.2 }), star(0.7, -1.9, 11.2, 5.5, 0xff8ac0, { aGl: 1.2 }), star(0.7, 1.9, 11.2, 5.5, 0x8ae0ff, { aGl: 1.2 }));
    // 타는 곳: 줄무늬 지붕 + 깃발
    for (const x of [-12.4, -8]) for (const z of [5.0, 8.4]) t.push(bx(0.2, 5.4, 0.2, x, 1.4, z, WH));
    for (let k = 0; k < 6; k++) { const x0 = -13 + k * 0.94, x1 = x0 + 0.94, cc = k % 2 ? WH : 0xff5a7a; for (const s of [-1, 1]) { const z = 6.7 + s * 2.2; t.push(tri2([x0, 5.5, 6.7, x1, 5.5, 6.7, x0, 4.1, z, x1, 5.5, 6.7, x1, 4.1, z, x0, 4.1, z], cc, { aGl: 0.5 }), tri2([x0, 4.1, z, x1, 4.1, z, (x0 + x1) / 2, 3.6, z], cc, { aGl: 0.5 })); } }
    t.push(bx(5, 0.3, 1.3, -10.2, 1.0, 8.6, 0xffe0f0), bx(0.08, 1.4, 0.08, -10.2, 6.1, 6.7, GD), tri2([-10.2, 6.8, 6.7, -10.2, 6.1, 6.7, -9.0, 6.45, 6.7], 0x5ad06a));
    // 폭신한 구름 바닥 + 웃는 얼굴
    for (const [x, z, r] of [[-13, 3, 3.4], [-10, 6.5, 3.2], [-5.5, 6.5, 3.2], [0, 6.2, 3.8], [5.5, 5, 3.4], [10.5, 3, 3.5], [13.5, -0.5, 3], [10, -4.5, 3.4], [5, -6, 3.3], [0, -6, 3.2], [-5, -6, 3.4], [-10, -5, 3.3], [-14, -1, 3], [-4, 0, 4], [4.5, 0, 4]]) t.push(sph(r, x, -2.3, z, 1.15, 0.52, 1, 0xf0f6ff, { aGl: 0.3, aPh: -1 }, 10, 7));
    for (const s of [-1, 1]) t.push(sph(0.3, s * 0.95, -1.9, 9.8, 1, 1.3, 0.5, 0x3a3048, null, 7, 5), sph(0.34, s * 1.7, -2.4, 9.55, 1.1, 0.6, 0.5, 0xff9ac0, null, 7, 5));
    for (let k = -2; k <= 2; k++) t.push(bx(0.24, 0.13, 0.1, k * 0.2, -2.5 + k * k * 0.06, 9.92, 0x3a3048, null, 0, 0, k * 0.3));
    const tm = animLambert('coaster', 'attribute float aGl, aPh; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', '', ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (0.08 + step(vPh, -0.5) * 0.08 * (1.0 - uNight) + uNight * ((vPh < -0.5 ? -0.1 : 0.26) + min(vGl, 0.6) * 0.5 + step(1.25, vGl) * 0.9 * pow(0.5 + 0.5 * sin(uTime * 4.0 - vPh * 0.8), 3.0)));']);
    tm.fog = false; track = new THREE.Mesh(merge(t, ['aGl', 'aPh']), tm); track.geometry.computeBoundingSphere(); track.visible = false; scene.add(track);

    // ---------- 열차 (+z 앞, 선로 위 0) : aK 0 모두 · 1 용머리 · 2·3 손님 · 4 꼬리 ----------
    const q = [], B = { aTm: 1 }, BLU = 0x3a9af4, H = { aK: 1 };
    q.push(bx(1.5, 0.3, 1.8, 0, 0.42, 0, B && WH, B), bx(0.16, 0.5, 1.8, 0.7, 0.75, 0, WH, B), bx(0.16, 0.5, 1.8, -0.7, 0.75, 0, WH, B), bx(1.5, 0.95, 0.18, 0, 0.95, -0.85, WH, B), bx(1.5, 0.5, 0.18, 0, 0.75, 0.85, WH, B), bx(1.6, 0.1, 1.95, 0, 0.6, 0, GD), bx(1.3, 0.1, 0.1, 0, 1.12, 0.5, GD), bx(0.18, 0.14, 0.5, 0, 0.35, -1.1, 0x4a3a6a));
    for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) q.push({ g: new THREE.CylinderGeometry(0.2, 0.2, 0.16, 8, 1), m: mtx(x, 0.16, z, 0, 0, Math.PI / 2), c: 0x4a3a6a });
    const guest = (kind, x, k) => { const A = { aK: k }, bd = { bunny: 0xfff4f4, bear: 0xb0764a, cat: 0xffb04a, panda: 0x2a2a30 }[kind], g = K.buddy(kind, A).filter((_, i) => ![1, 4, 9, 10, 11, 12].includes(i)); for (const s of [-1, 1]) g.push(bx(0.14, 0.55, 0.14, s * 0.36, 0.72, 0, bd, { aK: k, aAm: s }, 0, 0, -s * 0.28), bx(0.16, 0.14, 0.16, s * 0.44, 1.02, 0, kind === 'panda' ? bd : 0xfff0d8, { aK: k, aAm: s })); return place(g, mtx(x, 0.5, -0.1)); }; // 두 팔 번쩍
    q.push(...guest('bunny', -0.34, 2), ...guest('bear', 0.34, 2), ...guest('cat', -0.34, 3), ...guest('panda', 0.34, 3));
    q.push(sph(0.62, 0, 0.95, 1.35, 1.05, 0.95, 1.1, BLU, H, 8, 6), sph(0.42, 0, 0.78, 1.95, 1.15, 0.75, 1, 0x7ac8ff, H, 7, 4), bx(0.7, 0.08, 0.3, 0, 0.62, 2.12, 0xff5a6a, H), sph(0.5, 0, 0.55, 1.4, 1, 0.6, 1.2, 0xfff0c0, H, 6, 4));
    for (const s of [-1, 1]) {
      q.push(sph(0.2, s * 0.3, 1.42, 1.65, 1, 1.15, 0.8, WH, H, 6, 4), sph(0.1, s * 0.3, 1.44, 1.8, 1, 1.2, 0.6, 0x1c1a24, H, 5, 3), sph(0.035, s * 0.3 + 0.04, 1.5, 1.86, 1, 1, 1, WH, H, 3, 2), sph(0.07, s * 0.16, 0.95, 2.33, 1, 1, 0.6, 0x2a5aa8, H, 4, 2), sph(0.1, s * 0.52, 0.95, 1.85, 0.5, 0.8, 1, 0xff9ac0, H, 4, 3));
      q.push(beam([s * 0.28, 1.5, 1.2], [s * 0.48, 2.1, 0.95], 0.13, GD, H), beam([s * 0.48, 2.1, 0.95], [s * 0.36, 2.4, 0.7], 0.09, GD, H), beam([s * 0.46, 1.9, 1.0], [s * 0.8, 2.05, 0.95], 0.08, GD, H));
      q.push(beam([s * 0.3, 0.85, 2.2], [s * 0.95, 1.05, 2.0], 0.06, GD, H), beam([s * 0.95, 1.05, 2.0], [s * 1.3, 0.85, 1.4], 0.05, GD, H)); // 수염
      for (let k = 0; k < 3; k++) q.push(sph(0.24 - k * 0.03, s * (0.55 + k * 0.06), 1.3 - k * 0.28, 0.95, 0.7, 1, 1, 0xffd23a, H, 5, 3)); // 갈기
    }
    for (let k = 0; k < 4; k++) q.push(sph(0.34 - k * 0.07, 0, 0.75 + k * k * 0.1, -1.15 - k * 0.42, 1, 1, 1.2, k === 3 ? GD : BLU, { aK: 4 }, 5, 4)); // 꼬리
    const g = merge(q, ['aK', 'aTm', 'aAm']), iA = new THREE.InstancedBufferAttribute(new Float32Array(NC * 3), 3);
    for (let i = 0; i < NC; i++) iA.array.set([i === 0 ? 1 : i === NC - 1 ? 4 : 0, i % 2 ? 3 : 2, i * 1.3], i * 3);
    g.setAttribute('iA', iA);
    const cm = animLambert('coastercar', 'attribute float aK, aTm, aAm; attribute vec3 iA;', '#ifdef USE_INSTANCING_COLOR\nif (aTm < 0.5) vColor.xyz = color.xyz;\n#endif', `
        if (aAm != 0.0) { float h = transformed.y - 0.95; transformed.x += sin(uTime * 11.0 + iA.z + aAm) * 0.16 * h; transformed.z -= h * 0.25; }
        if (aK > 0.5 && abs(aK - iA.x) > 0.5 && abs(aK - iA.y) > 0.5) transformed = vec3(0.0, 0.4, 0.0);`, ['', 'totalEmissiveRadiance += vColor * (0.1 + uNight * 0.5);']);
    cm.fog = false; cars = new THREE.InstancedMesh(g, cm, NC); for (let i = 0; i < NC; i++) cars.setColorAt(i, col.setHex([BLU, 0x5ad07a, 0xffb03a, 0xff6aa8, 0xa87aff][i]));
    cars.frustumCulled = false; cars.visible = false; scene.add(cars);

    // ---------- 🍭 솜사탕·풍선 수레 (+z 앞) ----------
    const k = [], PK = 0xff9ac8, wood = 0xc98a4a;
    k.push(bx(2.5, 0.9, 1.2, 0, 1.0, 0, 0xfff4e0), bx(2.6, 0.12, 1.3, 0, 0.6, 0, PK), bx(2.8, 0.12, 1.5, 0, 1.5, 0, 0xff6aa8));
    for (let i = 0; i < 6; i++) k.push(bx(0.21, 0.78, 0.04, -1.05 + i * 0.42, 1.04, 0.61, i % 2 ? PK : 0x8ae0ff));
    for (const s of [-1, 1]) { for (const z of [0.5, -0.5]) k.push(bx(0.09, 1.9, 0.09, s * 1.18, 2.4, z, GD));
      k.push({ g: new THREE.TorusGeometry(0.5, 0.07, 5, 16), m: mtx(s * 0.8, 0.52, 0.72), c: wood }); for (let i = 0; i < 3; i++) k.push(bx(0.06, 0.95, 0.05, s * 0.8, 0.52, 0.72, GD, null, 0, 0, i * 1.047)); k.push(sph(0.11, s * 0.8, 0.52, 0.76, 1, 1, 0.7, 0xff5a7a, null, 7, 5)); }
    for (let i = 0; i < 8; i++) { const x0 = -1.5 + i * 0.375, x1 = x0 + 0.375, cc = i % 2 ? WH : 0xff6aa8; for (const s of [-1, 1]) k.push(tri2([x0, 3.95, 0, x1, 3.95, 0, x0, 3.3, s * 0.95, x1, 3.95, 0, x1, 3.3, s * 0.95, x0, 3.3, s * 0.95], cc, { aGl: 0.5 })); k.push({ g: new THREE.CylinderGeometry(0.1875, 0.1875, 0.05, 8, 1), m: mtx((x0 + x1) / 2, 3.28, 0.95, Math.PI / 2, 0, 0), c: cc, a: { aGl: 0.5 } }); }
    const candy = (x, y, z, cc, s, a) => { k.push(beam([x, y, z], [x, y + 0.5 * s, z], 0.05, 0xfff0d0, a)); for (const [dx, dy, dz, r] of [[0, 0.72, 0, 0.3], [-0.17, 0.62, 0.05, 0.2], [0.18, 0.64, -0.02, 0.2], [0.03, 0.96, 0, 0.2], [0, 0.6, 0.15, 0.18]]) k.push(sph(r * s, x + dx * s, y + dy * s, z + dz * s, 1, 1, 1, cc, Object.assign({ aGl: 0.5 }, a), 7, 5)); };
    candy(-0.95, 1.55, 0.35, 0xffa8d8, 1); candy(-0.45, 1.55, 0.45, 0x9adcff, 0.9); candy(0.95, 1.55, 0.35, 0xfff0a0, 1);
    k.push(cyl(0.42, 0.32, 0.3, 0.3, 1.7, 0.2, 0xc8d4e0, null, 12), cyl(0.36, 0.36, 0.05, 0.3, 1.84, 0.2, 0xffd0ea, null, 12)); candy(0.3, 1.75, 0.2, 0xd8b0ff, 0.95, { aSp: 1 }); // 돌돌 도는 기계
    k.push(...place(scaleM(K.buddy('bear').filter((_, i) => i !== 9 && i !== 10), 1.3), mtx(-0.1, 1.5, -0.35)), bx(0.5, 0.1, 0.5, -0.1, 2.75, -0.33, WH), cyl(0.3, 0.26, 0.34, -0.1, 2.95, -0.33, WH, null, 10)); // 곰 아저씨 + 요리사 모자
    const bal = (i, x, y, z, cc, a) => { const A = Object.assign({ aGl: 0.9, aBl: i + 1 }, a), by = a ? 0 : 1.4; k.push(sph(0.42, x, y, z, 1, 1.18, 1, cc, A, 10, 7), { g: new THREE.CylinderGeometry(0, 0.09, 0.1, 4, 1), m: mtx(x, y - 0.52, z), c: cc, a: A }, sph(0.09, x - 0.16, y + 0.22, z + 0.33, 1, 1.3, 0.5, WH, A, 5, 4), a ? beam([x, y - 1.4, z], [x, y - 0.5, z], 0.025, WH, A) : beam([1.45, by, -0.2], [x, y - 0.5, z], 0.025, WH, A)); };
    [[1.0, 4.6, -0.5], [1.75, 4.5, -0.1], [2.5, 4.35, -0.4], [1.4, 5.4, -0.2], [2.2, 5.3, -0.5], [1.8, 6.1, -0.3], [2.75, 5.1, 0.2]].forEach((p, i) => bal(i, ...p, RB[i]));
    for (let i = 0; i < 3; i++) bal(i, 1.5, 4.4, 0.1, [0xff5a8a, 0x5ac8ff, 0xffd83a][i], { aFl: 1 + i / 3 }); // 둥실 날아가는 풍선
    const km = animLambert('candycart', 'attribute float aGl, aSp, aBl, aFl; varying float vGl;', 'vGl = aGl;', `
        if (aSp > 0.5) { float a = uTime * 3.2, c = cos(a), s = sin(a), x = transformed.x - 0.3, z = transformed.z - 0.2, g = 0.55 + 0.45 * fract(uTime * 0.12); float y = transformed.y - 1.75; transformed = vec3(0.3 + (x * c + z * s) * g, 1.75 + y * g, 0.2 + (-x * s + z * c) * g); }
        if (aBl > 0.5 && aFl < 0.5) { float h = max(0.0, transformed.y - 1.4) * 0.22; transformed.x += sin(uTime * 1.3 + aBl * 0.5) * 0.28 * h; transformed.z += cos(uTime * 1.1 + aBl * 0.7) * 0.24 * h; }
        if (aFl > 0.5) { float t = fract(uTime * 0.045 + aFl); vec3 o = vec3(1.5, 4.4, 0.1); transformed = o + (transformed - o) * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.93, 1.0, t)); transformed += vec3(sin(t * 14.0 + aFl * 9.0) * 1.2 * t + t * 3.0, t * 19.0, cos(t * 11.0) * 0.9 * t); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + vGl * 0.1 + uNight * (0.2 + vGl * 0.45));']);
    cart = new THREE.Mesh(merge(k, ['aGl', 'aSp', 'aBl', 'aFl']), km); cart.frustumCulled = false; cart.visible = false; scene.add(cart);
    set = G.Treetop.add(40, 331, 2, 2, 7, cart);
  };

  const at2 = (arr, f, out) => { const i = Math.floor(f), k = f - i; return out.copy(arr[i % N]).lerp(arr[(i + 1) % N], k); };
  C.update = function (dt, o) {
    if (!track) return;
    o.cam.getWorldDirection(fwd);
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; c.on = false; }
    // 🎢 청룡열차 (세 세계 모두): 처음 바라본 쪽의 오른쪽 하늘에 떠 있어요. 아주 멀어지면 새 자리에서 뿅
    if (c.on && Math.hypot(c.x - me.x, c.z - me.z) > 125) c.far += dt * 2;
    if (!c.on || c.far >= 1) { const a = (me.yaw || 0) - 1.35, R = 74; c.x = me.x - Math.sin(a) * R; c.z = me.z - Math.cos(a) * R; c.y = Math.max(me.y + 17, 28); c.r = Math.atan2(me.x - c.x, me.z - c.z) + 0.3; c.s = c.on ? 0.01 : 1; c.on = true; c.far = 0; }
    c.s = c.far ? Math.max(0.01, 1 - c.far) : Math.min(1, c.s + dt * 0.8);
    const i = Math.floor(c.u / LEN * N) % N, y = pts[i].y, up = tans[i].y > 0.2 && i > N * 0.42; // 오르막은 영차영차 천천히, 내리막은 슝~
    const go = up && y < 11.6 && pts[i].x > 5 ? 4.2 : y < 2 && pts[i].x < -6 && pts[i].z > 4 ? 6 : Math.sqrt(Math.max(16, 15 * (13 - y)));
    c.v += (go - c.v) * Math.min(1, dt * 2.2); c.u = (c.u + c.v * Math.max(0, dt)) % LEN;
    track.visible = cars.visible = walk && K.inView(o, c.x, c.y + 5, c.z, 30);
    if (track.visible) {
      track.position.set(c.x, c.y + Math.sin(o.time * 0.4) * 0.5, c.z); track.rotation.y = c.r; track.scale.setScalar(SC * c.s); track.updateMatrixWorld();
      for (let k = 0; k < NC; k++) {
        const f = ((c.u - k * GAP + LEN) % LEN) / LEN * N; at2(ups, f, bs[1]).normalize(); at2(tans, f, bs[2]).normalize(); bs[0].crossVectors(bs[1], bs[2]).normalize(); bs[1].crossVectors(bs[2], bs[0]); at2(pts, f, tmp);
        M.makeBasis(bs[0], bs[1], bs[2]).setPosition(tmp).premultiply(track.matrixWorld); cars.setMatrixAt(k, M);
      }
      cars.instanceMatrix.needsUpdate = true; const q = Math.max(0.55, lit); track.material.color.setScalar(q); cars.material.color.setScalar(q);
      sp -= dt; if (sp <= 0 && c.v > 11 && G.FX) { sp = 0.16; at2(pts, ((c.u - NC * GAP + LEN) % LEN) / LEN * N, tmp).applyMatrix4(track.matrixWorld); G.FX.pop(tmp.x, tmp.y, tmp.z, K.RB[(Math.random() * 7) | 0], 1, 1.5); } // 빠를 때 반짝이
    }
    // 🍭 솜사탕 수레 (왕국·창조)
    const p = w.mode !== 'war' && set.spot; cart.visible = !!p && walk && Math.hypot(p.x - me.x, p.z - me.z) < 48 && K.inView(o, p.x, p.y + 3, p.z, 4.5);
    if (cart.visible) cart.material.color.setScalar(Math.max(0.45, lit));
  };
  C._hideAll = () => { track.visible = cars.visible = cart.visible = false; };
  C._m = () => ({ track, cars, cart, c, set });
})(window.G);
