// J-City — 무지개 열기구 경주(토끼·곰·개구리가 탄 열기구 셋이 하늘에서 앞서거니 뒤서거니, 1등 머리 위엔 금빛 왕관 별 — 세 세계 낮)
//          · 언덕 위 꼬마 천문대(별무늬 돔이 밤이면 쩍 열리고 망원경이 쑥 올라와 별빛 줄기 — 끝에서 가끔 별똥별이 퐁, 옆에서 부엉이가 꼬마 망원경으로 하늘 구경 — 왕국·창조)
//          · 전쟁 세상: 기사 말이 달리면 발굽 먼지 뭉게뭉게 · 기사 창에 편 색 깃발(war.js) · 성이 무너지면 풍선과 별이 우르르
//            · 이긴 편 성 위 꼬마 대포 둘이 번갈아 펑! 사탕과 색종이를 뿜어요
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 체력과 기사 위치를 보고 그리기만 해요).
// 그리기 호출: 열기구 1 · 천문대 1 + 별빛 줄기 1(밤) · 먼지 1(기사가 달릴 때) · 풍선 1(성이 무너진 뒤 14초) · 대포 1(이긴 뒤) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const A = G.Gala = {};
  const ND = 40, tmp = new THREE.Object3D(), uE = { value: 99 };
  let K, race, obs, ray, dust, pop, can, sOb, key = '', topT = 0, rest = 6;
  const rc = { on: false, x: 0, y: 0, z: 0, a: 0, go: 0 };
  const puffs = []; for (let i = 0; i < ND; i++) puffs.push({ t: 9, L: 1, x: 0, y: 0, z: 0, s: 1 });
  let dI = 0, dT = 0; const dCd = new WeakMap();
  const top = [0, 0], hp0 = [1, 1]; let popSide = -1, popT = 99;
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };

  A.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a;
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };

    // ---------- 🎈🏁 무지개 열기구 경주 (가로 +x 로 날아가요, 나를 보는 쪽 +z) ----------
    const r = [], PAT = [RB.concat([0xff8ac0]), [0xff8ac0, WH, 0xff8ac0, WH, 0xff8ac0, WH, 0xff8ac0, WH], [0x3aa0ff, 0xffe03a, 0x3aa0ff, 0xffe03a, 0x3aa0ff, 0xffe03a, 0x3aa0ff, 0xffe03a]];
    const RIDE = ['bunny', 'bear', 'frog'], FLAG = [0xff4a4a, 0x3aa0ff, 0x4ad04a], BZ = [0, -6, -12], BY = [0, 3, -2];
    for (let i = 0; i < 3; i++) { const A1 = { aBl: i + 1 }, y0 = BY[i], z0 = BZ[i];
      for (let g = 0; g < 8; g++) { const sg = new THREE.SphereGeometry(2.3, 2, 10, g / 8 * 6.2832, 6.2832 / 8, 0, Math.PI * 0.78); sg.scale(1, 1.18, 1); sg.computeVertexNormals(); r.push({ g: sg, m: mtx(0, y0 + 4.2, z0), c: PAT[i][g], a: Object.assign({ aGl: 0.35 }, A1) }); }
      if (i === 1) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832 + 0.4, yy = (k % 2) * 0.9 - 0.3; r.push(sph(0.42, Math.sin(a) * 2.25, y0 + 4.2 + yy * 1.2, z0 + Math.cos(a) * 2.25, 1, 1, 0.4, WH, Object.assign({ aGl: 0.4 }, A1), 6, 4)); r[r.length - 1].m = mtx(Math.sin(a) * 2.28, y0 + 4.2 + yy * 1.2, z0 + Math.cos(a) * 2.28, 0, a, 0); } // 분홍 열기구 물방울 무늬
      if (i === 2) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832; r.push(place([star(0, 0, 0, 0.55, 0xffffff, Object.assign({ aGl: 0.7 }, A1))], mtx(Math.sin(a) * 2.42, y0 + 4.6, z0 + Math.cos(a) * 2.42, 0, a, 0))[0]); } // 파랑 열기구 별 무늬
      r.push(cyl(0.95, 0.55, 0.9, 0, y0 + 1.95, z0, PAT[i][0], A1, 10, true), cyl(0.58, 0.58, 0.1, 0, y0 + 1.5, z0, GD, A1, 10)); // 치마·금 테
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) r.push(beam([sx * 0.5, y0 + 1.5, z0 + sz * 0.5], [sx * 0.5, y0 + 0.15, z0 + sz * 0.5], 0.05, 0x8a6a4a, A1)); // 밧줄
      r.push(bx(1.2, 0.75, 1.2, 0, y0 - 0.2, z0, 0xb07a3a, A1), bx(1.28, 0.12, 1.28, 0, y0 + 0.18, z0, 0x8a5a2a, A1), bx(1.22, 0.08, 1.22, 0, y0 - 0.25, z0, 0xd8a050, A1)); // 바구니
      r.push({ g: new THREE.ConeGeometry(0.18, 0.55, 6), m: mtx(0, y0 + 1.15, z0), c: 0xffa02a, a: { aBl: i + 1, aFl: 1, aGl: 1.6 } }); // 버너 불꽃
      r.push(...place(scaleM(buddy(RIDE[i], A1), 0.85), mtx(0, y0 - 0.45, z0 + 0.1)));
      r.push(beam([0.62, y0 + 0.1, z0 + 0.62], [0.62, y0 - 1.2, z0 + 0.62], 0.04, 0xdddddd, A1), tri2([0.62, y0 + 0.05, z0 + 0.62, 0.62, y0 - 0.55, z0 + 0.62, 1.5, y0 - 0.25, z0 + 0.62], FLAG[i], Object.assign({ aFg: 1 }, A1))); // 번호 깃발
      for (let k = 0; k <= i; k++) r.push(sph(0.12, (k - i / 2) * 0.32, y0 - 0.25, z0 + 0.62, 1, 1, 0.5, WH, A1, 5, 4)); // 바구니 앞 번호 점 (1·2·3)
      r.push(star(0, y0 + 7.6, z0, 0.75, GD, { aBl: i + 1, aCr: 1, aGl: 1.4 }), star(-0.9, y0 + 7.2, z0, 0.35, 0xfff6c0, { aBl: i + 1, aCr: 1, aGl: 1.4 }), star(0.9, y0 + 7.2, z0, 0.35, 0xfff6c0, { aBl: i + 1, aCr: 1, aGl: 1.4 })); // 1등 왕관 별
    }
    const rm = animLambert('balloonrace', `attribute float aGl, aBl, aFl, aCr, aFg; varying float vGl;
      float xo(float i){ return sin(uTime * 0.23 + i * 2.09) * 5.0 + sin(uTime * 0.11 + i * 4.0) * 2.5; }`, 'vGl = aGl * (aFl > 0.5 ? 0.6 + abs(sin(uTime * 13.0)) : 1.0);', `
        if (aFl > 0.5) { transformed.y *= 0.8 + abs(sin(uTime * 11.0 + aBl)) * 0.5; transformed.x *= 1.0 + sin(uTime * 17.0) * 0.15; }
        if (aFg > 0.5) { transformed.z += sin(uTime * 6.0 + transformed.x * 3.0) * 0.12 * (transformed.x - 0.6); }
        if (aBl > 0.5) { float i = aBl - 1.0, me = xo(i), lead = step(xo(mod(i + 1.0, 3.0)), me) * step(xo(mod(i + 2.0, 3.0)), me);
          if (aCr > 0.5) { transformed.y += sin(uTime * 3.0) * 0.2; transformed *= max(0.001, lead); }
          transformed.x += me; transformed.y += sin(uTime * 0.9 + i * 1.7) * 0.6; transformed.x += sin(uTime * 1.2 + i) * 0.1 * transformed.y; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.15 + min(vGl, 2.0) * 0.3);']);
    rm.fog = false; race = new THREE.Mesh(merge(r, ['aGl', 'aBl', 'aFl', 'aCr', 'aFg']), rm); race.frustumCulled = false; race.visible = false; scene.add(race);

    // ---------- 🔭🦉 꼬마 천문대 (발치 가운데 0, 나를 보는 쪽 +z) ----------
    const flip = q => { const g = q.g, I = g.index.array, N = g.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } for (let i = 0; i < N.length; i++) N[i] = -N[i]; return q; };
    const o = [], HB = 2.45, DR = 1.58, DOME = 0x3a4ab8, STONE = 0xeef0ff;
    o.push(cyl(1.9, 2.0, 0.3, 0, 0.15, 0, 0xb0a89a, null, 16), cyl(1.5, 1.6, 2.2, 0, 1.3, 0, STONE, { aGl: 0.1 }, 16), cyl(1.64, 1.64, 0.16, 0, HB - 0.06, 0, 0x6a8aff, null, 16));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832 + 0.39; o.push(bx(0.14, 2.2, 0.06, Math.sin(a) * 1.56, 1.3, Math.cos(a) * 1.56, 0xc8d0ff, null, 0, a, 0)); } // 세로 줄무늬
    o.push(bx(0.72, 1.25, 0.1, 0, 0.92, 1.58, 0x8a5a2a), bx(0.8, 0.1, 0.12, 0, 1.58, 1.58, GD), sph(0.06, 0.22, 0.9, 1.65, 1, 1, 1, GD, null, 5, 4)); // 문
    for (const s of [-1, 1]) { const a = s * 0.95; o.push(cyl(0.3, 0.3, 0.1, Math.sin(a) * 1.55, 1.65, Math.cos(a) * 1.55, 0xffd86a, { aWn: 1, aGl: 0.6 }, 10)); o[o.length - 1].m = mtx(Math.sin(a) * 1.55, 1.65, Math.cos(a) * 1.55, Math.PI / 2, 0, -a); o.push({ g: new THREE.TorusGeometry(0.32, 0.05, 4, 12), m: mtx(Math.sin(a) * 1.57, 1.65, Math.cos(a) * 1.57, 0, a, 0), c: GD }); } // 동그란 창
    for (const [s, p0] of [[1, -Math.PI / 2], [2, Math.PI / 2]]) { const A1 = { aDm: s }, g = new THREE.SphereGeometry(DR, 10, 7, p0, Math.PI, 0, Math.PI / 2); o.push({ g, m: mtx(0, HB, 0), c: DOME, a: Object.assign({ aGl: 0.15 }, A1) }, flip({ g: g.clone(), m: mtx(0, HB, 0), c: 0x2a2a6a, a: A1 })); // 돔 안쪽(열리면 보여요)
      o.push({ g: new THREE.TorusGeometry(DR, 0.07, 4, 14, Math.PI), m: mtx(0, HB + 0.02, 0, Math.PI / 2, 0, s === 1 ? Math.PI / 2 : -Math.PI / 2), c: GD, a: A1 });
      for (let k = 0; k < 7; k++) { const ph = p0 + 0.35 + (k % 4) * 0.8, th = 0.35 + Math.floor(k / 4) * 0.55 + (k % 2) * 0.15, n = new THREE.Vector3(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)), p = n.clone().multiplyScalar(DR + 0.02).add(new THREE.Vector3(0, HB, 0));
        const m4 = new THREE.Matrix4().lookAt(p.clone().add(n), p, new THREE.Vector3(0, 1, 0)); m4.setPosition(p); o.push(place([star(0, 0, 0, 0.17 + (k % 3) * 0.06, [GD, 0xfff6c0, 0xa8f0ff][k % 3], Object.assign({ aGl: 1.2, aTw: k + s * 7 }, A1))], m4)[0]); } } // 돔 별무늬
    o.push(cyl(0.3, 0.36, 2.3, 0, 1.15, 0, 0xff8ac0, { aTs: 1 }, 10), cyl(0.38, 0.38, 0.16, 0, 2.25, 0, GD, { aTs: 1 }, 10), cyl(0.4, 0.4, 0.12, 0, 0.9, 0, WH, { aTs: 1 }, 10), sph(0.3, 0, 2.33, 0, 1, 0.3, 1, 0xa8e8ff, { aTs: 1, aGl: 1.5 }, 8, 4)); // 망원경 (밤에 쑥)
    // 부엉이 (+x 쪽 그루터기 위, 꼬마 망원경으로 하늘 보기)
    const OX = 2.6, OZ = 0.9, OY = 0.55, OW = { aOw: 1 }, OH = { aOw: 1, aOh: 1 };
    o.push(cyl(0.5, 0.58, 0.55, OX, 0.27, OZ, 0x8a5a2a, null, 10), cyl(0.46, 0.46, 0.04, OX, 0.56, OZ, 0xd8b078, null, 10));
    o.push(sph(0.42, OX, OY + 0.42, OZ, 1, 1.15, 0.95, 0x8a6a4a, OW, 9, 7), sph(0.28, OX, OY + 0.36, OZ + 0.2, 1, 1.25, 0.6, 0xf0dcb0, OW, 8, 6)); // 몸·배
    for (const s of [-1, 1]) o.push(sph(0.22, OX + s * 0.38, OY + 0.42, OZ - 0.02, 0.45, 1.2, 0.9, 0x6a4a2a, OW, 6, 5), sph(0.08, OX + s * 0.12, OY + 0.02, OZ + 0.18, 1.4, 0.6, 1, 0xffa02a, OW, 5, 3)); // 날개·발
    o.push(sph(0.36, OX, OY + 1.02, OZ, 1.1, 0.95, 1, 0x8a6a4a, OH, 9, 7));
    for (const s of [-1, 1]) { o.push({ g: new THREE.ConeGeometry(0.1, 0.28, 4), m: mtx(OX + s * 0.24, OY + 1.36, OZ, 0, 0, -s * 0.35), c: 0x6a4a2a, a: OH }, cyl(0.15, 0.15, 0.04, OX + s * 0.15, OY + 1.06, OZ + 0.33, 0xfff6e0, OH, 10), cyl(0.07, 0.07, 0.05, OX + s * 0.15, OY + 1.06, OZ + 0.35, BK, OH, 8), { g: new THREE.TorusGeometry(0.15, 0.03, 4, 10), m: mtx(OX + s * 0.15, OY + 1.06, OZ + 0.35), c: 0xffd23a, a: { aOw: 1, aOh: 1, aGl: 1.3 } });
      o[o.length - 3].m = mtx(OX + s * 0.15, OY + 1.06, OZ + 0.33, Math.PI / 2, 0, 0); o[o.length - 2].m = mtx(OX + s * 0.15, OY + 1.06, OZ + 0.355, Math.PI / 2, 0, 0); } // 귀깃·큰 눈
    o.push({ g: new THREE.ConeGeometry(0.06, 0.16, 4), m: mtx(OX, OY + 0.94, OZ + 0.36, Math.PI / 2 + 0.3, 0, 0), c: 0xffa02a, a: OH });
    // 삼발이 꼬마 망원경 (부엉이 왼눈 쪽에서 하늘 쪽으로)
    for (const [dx, dz] of [[-0.35, 0.65], [0.3, 0.75], [0, 0.3]]) o.push(beam([OX - 0.45, 0.95, OZ + 0.55], [OX - 0.45 + dx, 0, OZ + 0.55 + dz - 0.4], 0.04, 0x8a6a4a));
    o.push(beam([OX - 0.25, 1.02, OZ + 0.5], [OX - 0.75, 1.8, OZ + 0.75], 0.14, 0x6a8aff, OH), beam([OX - 0.7, 1.72, OZ + 0.72], [OX - 0.8, 1.88, OZ + 0.78], 0.18, GD, OH));
    // 둘레 별 등불·꽃
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832 + 0.3, x = Math.cos(a) * 2.6, z = Math.sin(a) * 2.6; if (Math.hypot(x - OX, z - OZ) < 1.1) continue;
      if (k % 2) o.push(beam([x, 0, z], [x, 0.7, z], 0.05, 0x5a4a3a), star(x, 0.85, z, 0.16, 0xfff07a, { aGl: 1.4, aTw: k + 1 }));
      else o.push(sph(0.13, x, 0.12, z, 1, 0.8, 1, [0xff9ad0, 0xd0a0ff, 0xfff07a][k % 3], { aGl: 0.5 }, 6, 4), beam([x, 0, z], [x, 0.08, z], 0.03, 0x4ab04a)); }
    const om = animLambert('observatory', `attribute float aGl, aDm, aTs, aWn, aOw, aOh, aTw; varying float vGl;`, `float op = smoothstep(0.3, 0.6, uNight); vGl = aGl * (aTw > 0.5 ? 0.5 + max(0.0, sin(uTime * 2.4 + aTw * 1.7)) : 1.0) + aWn * op * 1.6;`, `
        float oq = smoothstep(0.3, 0.6, uNight);
        if (aDm > 0.5) { float s = aDm < 1.5 ? 1.0 : -1.0, a = oq * 0.6 * s, c = cos(a), n = sin(a); vec2 pv = vec2(-s * ${DR.toFixed(2)}, ${HB.toFixed(2)}); vec2 q = transformed.xy - pv; transformed.xy = pv + vec2(q.x * c - q.y * n, q.x * n + q.y * c); }
        if (aTs > 0.5) { vec3 q = transformed; q.y *= mix(0.45, 1.0, oq); float t = oq * 0.45, c = cos(t), n = sin(t); float sw = sin(uTime * 0.25) * 0.35 * oq, cw = cos(sw), nw = sin(sw);
          q = vec3(q.x, q.y * c - q.z * n, q.y * n + q.z * c); q = vec3(q.x * cw + q.z * nw, q.y, -q.x * nw + q.z * cw); transformed = q + vec3(0.0, ${(HB - 0.75).toFixed(2)}, 0.0); }
        if (aOh > 0.5) { float a = sin(uTime * 0.7) * 0.35 + (1.0 - oq) * sin(uTime * 0.31) * 0.6; vec2 q = transformed.xz - vec2(${OX.toFixed(2)}, ${OZ.toFixed(2)}); float c = cos(a), n = sin(a); transformed.xz = vec2(${OX.toFixed(2)}, ${OZ.toFixed(2)}) + vec2(q.x * c + q.y * n, -q.x * n + q.y * c); }
        if (aOw > 0.5) { transformed.y += abs(sin(uTime * 1.3)) * 0.04; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.0) * 0.16 + uNight * (0.1 + min(vGl, 2.0) * 0.38));']);
    obs = new THREE.Mesh(merge(o, ['aGl', 'aDm', 'aTs', 'aWn', 'aOw', 'aOh', 'aTw']), om); cull(obs, 1.4); obs.visible = false; scene.add(obs);
    obs.scale.setScalar(1.3); sOb = G.Treetop.add(46, 521, 2, 4, 9, obs); sOb.away = 8;
    // 별빛 줄기 (더하기 빛, 위로 갈수록 옅게) + 줄기 따라 올라가는 별 알갱이
    { const pos = [], col = [], at = [], idx = []; const cg = new THREE.CylinderGeometry(2.6, 0.32, 30, 12, 1, true); cg.translate(0, 17, 0);
      const P = cg.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const t = (P[i + 1] - 2) / 30; pos.push(P[i], P[i + 1], P[i + 2]); const b = (1 - t) * (1 - t); col.push(0.55 * b, 0.6 * b, 0.4 * b); at.push(0); }
      for (let i = 0; i < cg.index.count; i++) idx.push(cg.index.array[i]); cg.dispose();
      for (let k = 0; k < 16; k++) { const og = new THREE.OctahedronGeometry(0.22), Q = og.attributes.position.array, b0 = pos.length / 3; for (let i = 0; i < Q.length; i += 3) { pos.push(Q[i], Q[i + 1], Q[i + 2]); col.push(1, 0.95, 0.6); at.push(k + 1); } for (let i = 0; i < Q.length / 3; i++) idx.push(b0 + i); og.dispose(); }
      // 🌠 별빛 줄기 끝에서 가끔 별똥별이 퐁 (12/23 (2)): 머리 별 + 꼬리 알갱이 12개, 셋이 번갈아
      const SC = [[1, 0.95, 0.6], [0.7, 0.95, 1], [1, 0.7, 0.9]];
      for (let s = 0; s < 3; s++) for (let j = 0; j <= 12; j++) { const og = new THREE.OctahedronGeometry(j ? 0.5 * (1 - j / 16) : 1.0), Q = og.attributes.position.array, b0 = pos.length / 3, c = SC[s], f = j ? 0.85 - j * 0.05 : 1.3;
        for (let i = 0; i < Q.length; i += 3) { pos.push(Q[i], j ? Q[i + 1] : Q[i + 1] * 1.25, Q[i + 2]); col.push(c[0] * f, c[1] * f, c[2] * f); at.push(100 + s * 20 + j); } for (let i = 0; i < Q.length / 3; i++) idx.push(b0 + i); og.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(at, 1)); g.setIndex(idx);
      const mt = new THREE.ShaderMaterial({ uniforms: { uTime: K.uTime, uOp: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: `attribute vec3 color; attribute float aS; uniform float uTime; varying vec3 vC; void main(){ vec3 p = position; vC = color;
          if (aS > 0.5) { float t = fract(uTime * 0.12 + aS * 0.137); p *= (0.6 + fract(aS * 0.618)) * (1.0 - t * 0.6); p += vec3(sin(aS * 2.4 + t * 5.0) * (0.3 + t * 2.0), 2.5 + t * 26.0, cos(aS * 2.4 + t * 5.0) * (0.3 + t * 2.0)); vC *= 1.0 - t; }
          if (aS > 99.5) { float q = aS - 100.0, id = floor(q / 20.0), j = q - id * 20.0, cy = uTime * 0.16 + id * 0.333, t = fract(cy) * 6.25 - j * 0.045, on = step(0.0, t) * step(t, 1.7);
            float a = id * 2.1 + floor(cy) * 1.9; if (j < 0.5) { float r = uTime * 6.0, c = cos(r), s = sin(r); p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c); }
            p *= on * (1.0 + 0.3 * sin(uTime * 20.0)); p += vec3(cos(a) * t * 11.0, 16.0 + t * 8.0 - t * t * 4.0, sin(a) * t * 11.0); vC *= 1.0 - smoothstep(1.1, 1.7, t); }
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
        fragmentShader: `uniform float uOp; varying vec3 vC; void main(){ gl_FragColor = vec4(vC * uOp, 1.0); }` });
      ray = new THREE.Mesh(g, mt); ray.frustumCulled = false; ray.visible = false; ray.renderOrder = 3; scene.add(ray); }

    // ---------- 🐎💨 기사 말 발굽 먼지 (한 몸, 40개 돌려 써요) ----------
    const dm = new THREE.MeshLambertMaterial({ color: 0xe6d4a8, transparent: true, opacity: 0.62, depthWrite: false });
    dust = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.32), dm, ND); dust.frustumCulled = false; dust.count = 0; dust.visible = false; scene.add(dust);
    for (let i = 0; i < ND; i++) K.hide(dust, i);

    // ---------- 🎈⭐ 무너진 성의 풍선·별 (성 꼭대기 가운데 0) ----------
    const p = [];
    for (let k = 0; k < 26; k++) { const A1 = { aBb: k + 1 }, c = RB[k % 7]; p.push(sph(0.55, 0, 0, 0, 1, 1.2, 1, c, Object.assign({ aGl: 0.35 }, A1), 8, 6), sph(0.13, -0.18, 0.25, 0.42, 1, 1.3, 0.5, WH, Object.assign({ aGl: 1 }, A1), 4, 3), { g: new THREE.ConeGeometry(0.11, 0.18, 5), m: mtx(0, -0.7, 0, Math.PI, 0, 0), c, a: A1 }, beam([0, -0.78, 0], [0.12, -2.1, 0], 0.03, 0xeeeeee, A1)); }
    for (let k = 0; k < 30; k++) p.push(star(0, 0, 0, 0.32 + (k % 3) * 0.1, [GD, 0xfff6c0, 0xff9ad0, 0xa8f0ff][k % 4], { aSt: k + 1, aGl: 1.5 }));
    const pm = animLambert('castlepop', `uniform float uE; attribute float aGl, aBb, aSt; varying float vGl;`, 'vGl = aGl;', `
        float en = 1.0 - smoothstep(12.5, 14.0, uE);
        if (aBb > 0.5) { float k = aBb, tt = max(0.0, uE - fract(k * 0.618) * 1.4), a = k * 2.399, r0 = 0.8 + fract(k * 0.71) * 3.8;
          transformed *= smoothstep(0.0, 0.45, tt) * en * (0.85 + fract(k * 0.33) * 0.4); transformed.x += sin(uTime * 1.6 + k) * 0.08 * transformed.y;
          transformed += vec3(cos(a) * (r0 + tt * 0.3) + sin(uTime * 1.1 + k) * 0.4, 0.8 + tt * (1.9 + fract(k * 0.37) * 1.4), sin(a) * (r0 + tt * 0.3)); }
        if (aSt > 0.5) { float k = aSt, tt = mod(uE + fract(k * 0.29) * 0.4, 4.0), sp = step(uE, 12.0), a = k * 2.399, s = 3.0 + fract(k * 0.53) * 4.5;
          float an = tt * 7.0 + k, c = cos(an), n = sin(an); transformed.xy = vec2(transformed.x * c - transformed.y * n, transformed.x * n + transformed.y * c);
          transformed *= sp * (1.0 - smoothstep(2.3, 3.2, tt)) * smoothstep(0.0, 0.1, tt);
          transformed += vec3(cos(a) * s * tt, 1.0 + (7.0 + fract(k * 0.77) * 5.0) * tt - 4.0 * tt * tt, sin(a) * s * tt); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.0) * 0.3);']);
    { const ob = pm.onBeforeCompile; pm.onBeforeCompile = sh => { sh.uniforms.uE = uE; ob(sh); }; }
    pop = new THREE.Mesh(merge(p, ['aGl', 'aBb', 'aSt']), pm); pop.frustumCulled = false; pop.visible = false; scene.add(pop);

    // ---------- 🎉🍬 이긴 편 성 위 꼬마 대포 (성 꼭대기 가운데 0, 적 쪽 +x) ----------
    const q = [], EL = 0.6, CX = 4.2, CZ = [-4.5, 4.5], CC = [0xff8ac0, 0x8ad8ff];
    CZ.forEach((z, c) => { const A1 = { aCn: c + 1 };
      q.push(bx(1.3, 0.45, 0.9, CX, 0.35, z, 0x8a5a2a), bx(1.36, 0.08, 0.96, CX, 0.6, z, GD));
      for (const s of [-1, 1]) q.push(cyl(0.42, 0.42, 0.12, 1.8, 0.42, z + s * 0.52, 0xb07a3a, null, 12), cyl(0.12, 0.12, 0.16, 1.8, 0.42, z + s * 0.52, GD, null, 8)), q[q.length - 2].m = mtx(CX, 0.42, z + s * 0.52, Math.PI / 2, 0, 0), q[q.length - 1].m = mtx(CX, 0.42, z + s * 0.52, Math.PI / 2, 0, 0);
      const bm = (r1, r2, L, off, col, a) => ({ g: new THREE.CylinderGeometry(r1, r2, L, 12), m: new THREE.Matrix4().compose(new THREE.Vector3(CX + Math.cos(EL) * off, 0.9 + Math.sin(EL) * off, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, EL - Math.PI / 2)), new THREE.Vector3(1, 1, 1)), c: col, a });
      q.push(bm(0.36, 0.48, 1.7, 0.4, CC[c], A1), bm(0.44, 0.44, 0.16, 1.15, GD, A1), bm(0.5, 0.5, 0.14, -0.4, GD, A1), bm(0.38, 0.38, 0.12, 0.3, WH, A1), sph(0.4, CX - Math.cos(EL) * 0.45, 0.9 - Math.sin(EL) * 0.45, z, 1, 1, 1, CC[c], A1, 8, 6));
      for (let k = 0; k < 3; k++) { const off = -0.2 + k * 0.4; q.push(place([star(0, 0, 0, 0.14, GD, Object.assign({ aGl: 1 }, A1))], mtx(CX + Math.cos(EL) * off - Math.sin(EL) * 0.02, 0.9 + Math.sin(EL) * off, z + 0.47))[0]); } // 별 무늬
      q.push(sph(0.55, CX + Math.cos(EL) * 1.4, 0.9 + Math.sin(EL) * 1.4, z, 1, 1, 1, 0xfff07a, { aFs: c + 1, aGl: 2 }, 8, 6)); }); // 펑 불꽃
    const CAN = [0xff4a4a, 0xffe03a, 0x4ad04a, 0x3aa0ff, 0xd070ff, 0xff9a2a, 0xff8ac0];
    for (let k = 0; k < 24; k++) { const A1 = { aPj: k + 1, aGl: 0.7 }, c = CAN[k % 7]; q.push(sph(0.24, 0, 0, 0, 1.35, 1, 1, c, A1, 8, 5), { g: new THREE.ConeGeometry(0.16, 0.24, 5), m: mtx(0.42, 0, 0, 0, 0, Math.PI / 2), c, a: A1 }, { g: new THREE.ConeGeometry(0.16, 0.24, 5), m: mtx(-0.42, 0, 0, 0, 0, -Math.PI / 2), c, a: A1 }, bx(0.08, 0.5, 0.5, 0, 0, 0, WH, A1)); }
    for (let k = 0; k < 40; k++) q.push(bx(0.28, 0.03, 0.18, 0, 0, 0, CAN[k % 7], { aCf: k + 1, aGl: 0.8 }));
    const qm = animLambert('wincannon', `attribute float aGl, aCn, aFs, aPj, aCf; varying float vGl;
      vec3 mz(float c){ return vec3(${(CX + Math.cos(EL) * 1.3).toFixed(2)}, ${(0.9 + Math.sin(EL) * 1.3).toFixed(2)}, c < 0.5 ? -4.5 : 4.5); }
      float ph(float c){ return fract(uTime / 2.4 - c * 0.5); }`, 'vGl = aGl;', `
        if (aCn > 0.5) { float c = aCn - 1.0, f = ph(c), kick = exp(-f * 14.0) * 0.35; transformed.x -= kick * ${Math.cos(EL).toFixed(3)}; transformed.y -= kick * ${Math.sin(EL).toFixed(3)}; }
        if (aFs > 0.5) { float f = ph(aFs - 1.0); transformed -= mz(aFs - 1.0) - vec3(${(Math.cos(EL) * 0.1).toFixed(2)}, 0.0, 0.0); transformed *= max(0.001, (1.0 - smoothstep(0.0, 0.08, f)) * 1.6); transformed += mz(aFs - 1.0); }
        if (aPj > 0.5 || aCf > 0.5) { float k = aPj > 0.5 ? aPj : aCf + 50.0, c = mod(k, 2.0), sh = mod(floor(k / 2.0), 2.0), tt = mod(uTime - c * 1.2 - sh * 2.4, 4.8);
          float an = tt * (aCf > 0.5 ? 9.0 : 4.0) + k, co = cos(an), si = sin(an); transformed.xz = vec2(transformed.x * co - transformed.z * si, transformed.x * si + transformed.z * co);
          if (aCf > 0.5) transformed.xy = vec2(transformed.x * co - transformed.y * si, transformed.x * si + transformed.y * co);
          transformed *= smoothstep(0.0, 0.06, tt) * (1.0 - smoothstep(3.6, 4.4, tt));
          vec3 v = vec3(5.0 + fract(k * 0.37) * 5.0, 7.0 + fract(k * 0.61) * 5.0, (fract(k * 0.83) - 0.5) * 7.0);
          float g = aCf > 0.5 ? 2.6 : 5.0, tf = aCf > 0.5 ? min(tt, 1.6) : tt; vec3 p = mz(c) + v * tf * (aCf > 0.5 ? 0.8 : 1.0); p.y -= g * tf * tf;
          if (aCf > 0.5) { float d = max(0.0, tt - 1.6); p.y -= d * 1.4; p.x += sin(tt * 4.0 + k) * 0.5 * d; p.z += cos(tt * 3.0 + k) * 0.5 * d; }
          transformed += p; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 2.0) * 0.3 + uNight * 0.2);']);
    can = new THREE.Mesh(merge(q, ['aGl', 'aCn', 'aFs', 'aPj', 'aCf']), qm); can.frustumCulled = false; can.visible = false; scene.add(can);
  };

  function castleTop(w) { for (let i = 0; i < 2; i++) { const cx = (i ? w.SX - 17 : 6) + 5, cz = w.SZ / 2; let h = 0; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) h = Math.max(h, w.topSolid(cx + a, cz + b)); top[i] = h + 1; } }

  A.update = function (dt, o) {
    if (!race) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; rc.on = false; rest = 6; popT = 99; popSide = -1; hp0[0] = hp0[1] = 1; topT = 0; for (const p of puffs) p.t = 9; }
    // 🎈 열기구 경주 (세 세계 낮, 비 올 땐 쉬어요): 내 앞쪽 왼편에서 나타나 오른쪽으로 날아가요 → 잠깐 쉬고 다시
    const rOn = walk && !rain && o.night < 0.45;
    if (!rOn) rc.on = false;
    else if (!rc.on) { rest -= dt; if (rest <= 0) { const a = me.yaw || 0, fx = -Math.sin(a), fz = -Math.cos(a), qx = Math.cos(a), qz = -Math.sin(a); rc.x = me.x + fx * 70 - qx * 48; rc.z = me.z + fz * 70 - qz * 48; rc.y = Math.max(36, me.y + 20); rc.a = a; rc.go = 0; rc.on = true; } }
    if (rc.on) { const sp = 3.6 * dt; rc.x += Math.cos(rc.a) * sp; rc.z -= Math.sin(rc.a) * sp; rc.go += sp; if (rc.go > 100 || Math.hypot(rc.x - me.x, rc.z - me.z) > 170) { rc.on = false; rest = 14; } }
    race.visible = rc.on && K.inView(o, rc.x, rc.y + 4, rc.z, 22);
    if (race.visible) { race.position.set(rc.x, rc.y, rc.z); race.rotation.y = rc.a; race.scale.setScalar(2.2 * Math.min(1, rc.go / 6, (100 - rc.go) / 6)); race.material.color.setScalar(Math.max(0.7, lit)); }
    // 🔭 꼬마 천문대 (왕국·창조 풀밭)
    const sp = sOb.spot; obs.visible = peace && walk && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 52 && K.inView(o, sp.x, sp.y + 2.5, sp.z, 6);
    const op = Math.max(0, Math.min(1, (o.night - 0.3) / 0.3));
    ray.visible = peace && walk && !!sp && op > 0.02 && Math.hypot(sp.x - me.x, sp.z - me.z) < 70;
    if (obs.visible) obs.material.color.setScalar(Math.max(0.45, lit));
    if (ray.visible) { const t = op * 0.45, r = obs.rotation.y, sw = Math.sin(o.time * 0.25) * 0.35 * op; ray.position.set(sp.x, sp.y + 1.7 * 1.3, sp.z); ray.scale.setScalar(1.3); ray.rotation.set(t, r + sw, 0, 'YXZ'); ray.material.uniforms.uOp.value = op * op * 0.85; }
    // ⚔️ 전쟁 세상
    const war = !peace && G.War && G.War.on;
    if (!war) { dust.visible = pop.visible = can.visible = false; return; }
    // 🐎 발굽 먼지
    dT -= dt; const cam = o.cam.position;
    if (dT <= 0) { dT = 0.08; for (const u of G.War.units()) { if (!u.T || !u.T.horse || !(u.wa > 0.6) || Math.hypot(u.x - cam.x, u.z - cam.z) > 45) continue; const n = (dCd.get(u) || 0) - 1; dCd.set(u, n); if (n > 0) continue; dCd.set(u, 2);
      const a = u.fa !== undefined ? u.fa : u.face || 0, p = puffs[dI]; dI = (dI + 1) % ND; p.t = 0; p.L = 0.7 + Math.random() * 0.3; p.s = 0.8 + Math.random() * 0.6; p.x = u.x - Math.sin(a) * 0.9 + (Math.random() - 0.5) * 0.6; p.z = u.z - Math.cos(a) * 0.9 + (Math.random() - 0.5) * 0.6; p.y = u.y + 0.15; } }
    let n = 0; for (let i = 0; i < ND; i++) { const p = puffs[i]; if (p.t >= p.L) { K.hide(dust, i); continue; } p.t += dt; const k = Math.min(1, p.t / p.L); n = i + 1;
      tmp.position.set(p.x, p.y + k * 0.7, p.z); tmp.rotation.set(k * 2, i, 0); tmp.scale.setScalar(Math.max(0.0001, p.s * (0.5 + k * 1.3) * (1 - k * k))); tmp.updateMatrix(); dust.setMatrixAt(i, tmp.matrix); }
    dust.count = n; dust.visible = n > 0; if (n) { dust.instanceMatrix.needsUpdate = true; dust.material.color.setScalar(Math.max(0.55, lit)); }
    // 🏰 성이 무너지면 풍선·별 / 이긴 편 대포
    const S = G.War.S(); topT -= dt; if (topT <= 0) { topT = 3; castleTop(w); }
    for (let i = 0; i < 2; i++) { const h = S[i] ? S[i].hp : 1; if (hp0[i] > 0 && h <= 0) { popSide = i; popT = 0; castleTop(w); } hp0[i] = h; }
    popT += dt; uE.value = popT;
    const cx = i => (i ? w.SX - 17 : 6) + 5.5, cz = w.SZ / 2 + 0.5;
    pop.visible = popSide >= 0 && popT < 14 && K.inView(o, cx(popSide), top[popSide] + 8, cz, 20);
    if (pop.visible) pop.position.set(cx(popSide), top[popSide], cz);
    let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i;
    can.visible = ws >= 0 && K.inView(o, cx(ws), top[ws] + 4, cz, 16);
    if (can.visible) { can.position.set(cx(ws), top[ws], cz); can.rotation.y = ws ? Math.PI : 0; can.material.color.setScalar(Math.max(0.6, lit)); }
  };
  A._hideAll = () => { race.visible = obs.visible = ray.visible = dust.visible = pop.visible = can.visible = false; };
  A._m = () => ({ top, popSide, race, obs, ray, dust, pop, can, sOb, rc, puffs });
})(window.G);
