// J-City — 장난감 놀이 마당(동그란 무대 위: 동물 친구가 탄 꼬마 기차가 칙칙폭폭 · 바깥 길을 소방차·경찰차가 부릉, 강아지 운전사, 경광등 반짝, 신호등)
//          · 밤에 빛나는 요정 버섯 집(점박이 버섯 지붕, 창문 불빛, 날개 반짝이는 요정 넷이 별가루를 남기며 빙글빙글)
//          · 구름 위 거인 친구(구름에 앉아 쿨쿨 낮잠 Zzz → 깨면 하품하고 손 흔들기, 모자 위 파랑새 — 세 세계 모두)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만). 풀밭 장식은 그 자리에 무언가 지으면 비켜요.
// 그리기 호출: 놀이 마당 1 · 요정 집 1 · 거인 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const T = G.Toytown = {};
  const fwd = new THREE.Vector3(), W = () => G.W;
  let K, play, fairy, giant, sP, sF, hl, key = '';
  const uWet = { value: 0 }; let wet = 0;
  const gi = { on: false, x: 0, y: 0, z: 0, r: 0, s: 0, far: 0 };

  // 화면 밖이면 그리지 않기: 움직이는 조각까지 들어가게 둘레 공을 넉넉히
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  T.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a;
    const ring = (r0, r1, y, n, c, a) => { const v = []; for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, P = (t, r) => [Math.sin(t) * r, y, Math.cos(t) * r]; v.push(...P(a0, r0), ...P(a0, r1), ...P(a1, r0), ...P(a1, r0), ...P(a0, r1), ...P(a1, r1)); } return K.tris(v, c, a); };
    const star = (r, col, a) => { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.62832, a1 = a0 + 0.62832, r0 = k % 2 ? r * 0.45 : r, r1 = k % 2 ? r : r * 0.45; v.push(0, 0, 0, Math.sin(a0) * r0, Math.cos(a0) * r0, 0, Math.sin(a1) * r1, Math.cos(a1) * r1, 0); } return tri2(v, col, a); };
    const puppy = (a) => { const PB = 0xc8884a, q = [sph(0.2, 0, 0, 0, 1, 0.95, 0.95, PB, a, 8, 6), sph(0.1, 0, -0.05, 0.16, 1.1, 0.8, 1, 0xf4dcb8, a, 6, 4), sph(0.045, 0, -0.01, 0.26, 1, 0.8, 0.8, BK, a, 5, 3)];
      for (const s of [-1, 1]) q.push(sph(0.035, s * 0.08, 0.06, 0.17, 1, 1.2, 0.6, BK, a, 4, 3), sph(0.08, s * 0.19, -0.04, 0, 0.5, 1.3, 0.8, 0x7a4a2a, a, 5, 4));
      q.push(bx(0.06, 0.03, 0.05, 0, -0.13, 0.2, 0xff6a8a, a)); return q; };

    // ---------- 🚂🚒 장난감 놀이 마당 (가운데 0, 무대 위 0.27) ----------
    const p = [], RT = 2.3, RR = 4.1, Y0 = 0.27;
    p.push(cyl(5.3, 5.4, 1.4, 0, -0.43, 0, 0xc8945a, null, 20), cyl(5.38, 5.38, 0.12, 0, 0.22, 0, 0xffd27a, null, 20, true), cyl(5.15, 5.15, 0.06, 0, 0.24, 0, 0x8ad85a, null, 20)); // 나무 무대 · 금빛 테 · 잔디 매트
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832; p.push(bx(0.5, 1.2, 0.06, Math.sin(a) * 5.36, -0.45, Math.cos(a) * 5.36, k % 2 ? 0xb07a44 : 0xd8a868, null, 0, a, 0)); } // 무대 옆 줄무늬 판
    p.push(ring(RR - 0.55, RR + 0.55, Y0 + 0.02, 28, 0x4a4a58)); // 바깥 자동차 길
    p.push(ring(RR + 0.55, RR + 0.66, Y0 + 0.03, 28, WH), ring(RR - 0.66, RR - 0.55, Y0 + 0.03, 28, WH));
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.2832; p.push(bx(0.08, 0.02, 0.32, Math.sin(a) * RR, Y0 + 0.04, Math.cos(a) * RR, 0xffe24a, null, 0, a + 1.5708, 0)); } // 가운데 노란 점선
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832; p.push(bx(0.62, 0.05, 0.12, Math.sin(a) * RT, Y0 + 0.03, Math.cos(a) * RT, 0x8a5a2a, null, 0, a, 0)); } // 기찻길 침목
    p.push(ring(RT - 0.2, RT - 0.14, Y0 + 0.08, 28, 0xc8ccd8, { aGl: 0.3 }), ring(RT + 0.14, RT + 0.2, Y0 + 0.08, 28, 0xc8ccd8, { aGl: 0.3 })); // 은빛 레일
    for (let k = 0; k < 22; k++) { const a = k / 22 * 6.2832 + 0.14; p.push(sph(0.13, Math.sin(a) * 4.95, Y0 + 0.1, Math.cos(a) * 4.95, 1, 0.8, 1, RB[k % 7], { aGl: 0.5 }, 5, 3), sph(0.09, Math.sin(a) * 4.95, Y0 + 0.02, Math.cos(a) * 4.95, 1.6, 0.4, 1.6, 0x4ab84a, null, 5, 3)); } // 꽃 테두리
    // 가운데: 꼬마 기차역(빨간 지붕·시계) · 동글 나무 둘 · 터널 언덕
    p.push(bx(1.2, 0.8, 0.8, 0, Y0 + 0.4, 0, 0xfff0d8), bx(1.3, 0.1, 0.9, 0, Y0 + 0.05, 0, 0xd8c8a8));
    for (const s of [-1, 1]) p.push(bx(0.86, 0.08, 1.1, s * 0.38, Y0 + 0.98, 0, 0xe84a4a, null, 0, 0, -s * 0.55));
    for (const s of [-1, 1]) p.push(tri2([-0.6, Y0 + 0.8, s * 0.4, 0.6, Y0 + 0.8, s * 0.4, 0, Y0 + 1.2, s * 0.4], 0xfff0d8));
    p.push(cyl(0.18, 0.18, 0.04, 0, Y0 + 0.95, 0.42, WH, null, 12), bx(0.02, 0.12, 0.02, 0, Y0 + 0.99, 0.45, BK), bx(0.09, 0.02, 0.02, 0.04, Y0 + 0.95, 0.45, BK));
    for (const s of [-1, 1]) p.push(bx(0.28, 0.42, 0.04, s * 0.3, Y0 + 0.4, 0.41, 0x7ad0ff, { aWn: 1 }), bx(0.28, 0.42, 0.04, s * 0.3, Y0 + 0.4, -0.41, 0x7ad0ff, { aWn: 1 }));
    p.push(bx(0.3, 0.55, 0.04, 0, Y0 + 0.3, 0.41, 0x8a4a2a));
    for (const s of [-1, 1]) { const x = s * 1.25, z = s * 0.7; p.push(cyl(0.07, 0.09, 0.6, x, Y0 + 0.3, z, 0x8a5a2a, null, 6), sph(0.42, x, Y0 + 0.85, z, 1, 1.05, 1, s > 0 ? 0x5ad85a : 0xff9ac8, { aGl: 0.2 }, 10, 7)); for (let k = 0; k < 4; k++) p.push(sph(0.07, x + Math.sin(k * 1.6) * 0.36, Y0 + 0.9 + (k % 2) * 0.2, z + Math.cos(k * 1.6) * 0.36, 1, 1, 1, s > 0 ? 0xff4a4a : WH, { aGl: 0.6 }, 5, 4)); }
    // 역 지붕 종탑: 금빛 종이 흔들흔들, 가끔 크게 땡그랑
    for (const x of [-0.13, 0.13]) for (const z of [-0.13, 0.13]) p.push(bx(0.04, 0.34, 0.04, x, Y0 + 1.36, z, 0xfff0d8));
    p.push(cyl(0.01, 0.26, 0.22, 0, Y0 + 1.64, 0, 0x3a7ae8, null, 4), sph(0.04, 0, Y0 + 1.77, 0, 1, 1, 1, GD, { aGl: 1 }, 5, 4));
    p.push(cyl(0.035, 0.1, 0.13, 0, Y0 + 1.4, 0, GD, { aBel: 1, aGl: 0.7 }, 8), sph(0.03, 0, Y0 + 1.32, 0, 1, 1, 1, 0xb07a2a, { aBel: 1 }, 4, 3));
    // 신호등 (빨강·노랑·초록이 차례로)
    { const x = 3.3, z = 0.9; p.push(cyl(0.05, 0.05, 1.3, x, Y0 + 0.65, z, 0x5a5a68, null, 6), bx(0.24, 0.62, 0.2, x, Y0 + 1.45, z, 0x2a2a34)); for (let k = 0; k < 3; k++) p.push(sph(0.07, x, Y0 + 1.65 - k * 0.2, z + 0.11, 1, 1, 0.5, 0x3a3a3a, { aTl: k + 1 }, 7, 5)); }
    // 꼬마 기차: 기관차 + 객차 셋 (동물 친구들)
    const TG = 0.42, tr = (parts, a) => place(parts, mtx(Math.sin(a) * RT, Y0 + 0.1, Math.cos(a) * RT, 0, a + 1.5708, 0));
    { const A = { aTr: 1 }, q = []; // 기관차 (+z 앞)
      q.push({ g: new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12), m: mtx(0, 0.36, 0.12, Math.PI / 2, 0, 0), c: 0xe83a3a, a: A }, cyl(0.23, 0.23, 0.04, 0, 0.36, 0.43, GD, A, 12), bx(0.5, 0.48, 0.42, 0, 0.42, -0.32, 0x3a7ae8, A), bx(0.56, 0.06, 0.5, 0, 0.69, -0.32, 0xffd23a, A), bx(0.52, 0.1, 1.05, 0, 0.1, 0, 0x2a2a34, A));
      q.push(cyl(0.06, 0.09, 0.22, 0, 0.66, 0.3, 0x2a2a34, A, 8), cyl(0.1, 0.06, 0.06, 0, 0.79, 0.3, 0x2a2a34, A, 8), sph(0.06, 0, 0.6, 0.05, 1, 1, 1, GD, Object.assign({ aGl: 0.8 }, A), 6, 4), sph(0.07, 0, 0.36, 0.47, 1, 1, 0.5, 0xfff4a0, Object.assign({ aGl: 1, aWn: 1 }, A), 6, 4));
      for (const s of [-1, 1]) { q.push(bx(0.04, 0.2, 0.2, s * 0.26, 0.48, -0.32, 0xbfe8ff, Object.assign({ aWn: 1 }, A))); for (const z of [-0.32, 0.02, 0.3]) q.push({ g: new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8), m: mtx(s * 0.25, 0.1, z, 0, 0, Math.PI / 2), c: z > 0.2 ? 0xe83a3a : 0x2a2a34, a: A }); }
      q.push(tri2([-0.24, 0.02, 0.52, 0.24, 0.02, 0.52, 0, 0.2, 0.52, -0.24, 0.02, 0.52, 0, 0.2, 0.52, 0, 0.02, 0.68], 0xffd23a, A)); // 앞 배장기
      q.push(...place(scaleM(K.buddy('bunny', A), 0.38), mtx(0, 0.5, -0.36))); // 토끼 기관사
      p.push(...tr(q, 0)); }
    const CHIM = new THREE.Vector3(0, 0.8, 0.3).applyMatrix4(mtx(Math.sin(0) * RT, Y0 + 0.1, Math.cos(0) * RT, 0, 1.5708, 0));
    ['bear', 'panda', 'frog'].forEach((b, i) => { const A = { aTr: 1 }, c = [0xffd23a, 0x5ad86a, 0xff7ab8][i], q = [bx(0.5, 0.3, 0.6, 0, 0.3, 0, c, A), bx(0.54, 0.05, 0.64, 0, 0.47, 0, WH, A), bx(0.52, 0.1, 0.7, 0, 0.1, 0, 0x2a2a34, A), bx(0.04, 0.04, 0.2, 0, 0.12, 0.42, 0x5a5a68, A)];
      for (const s of [-1, 1]) for (const z of [-0.2, 0.2]) q.push({ g: new THREE.CylinderGeometry(0.1, 0.1, 0.05, 8), m: mtx(s * 0.25, 0.1, z, 0, 0, Math.PI / 2), c: 0x2a2a34, a: A });
      q.push(...place(scaleM(K.buddy(b, { aTr: 1, aBd: i + 1 }), 0.42), mtx(0, 0.3, 0)));
      p.push(...tr(q, -(i + 1) * 0.33)); });
    for (let k = 0; k < 6; k++) p.push(sph(0.1, 0, 0, 0, 1, 1, 1, k % 2 ? WH : 0xffe0f0, { aTr: 1, aSm: k + 1, aGl: 0.5 }, 6, 4)); // 칙칙폭폭 연기
    // 🚒 소방차 · 🚓 경찰차 (시계 방향으로 부릉)
    const cr = (parts, a) => place(parts, mtx(Math.sin(a) * RR, Y0 + 0.05, Math.cos(a) * RR, 0, a - 1.5708, 0));
    { const A = { aCr: 1 }, R0 = 0xe8302a, q = [bx(0.62, 0.42, 1.3, 0, 0.36, -0.1, R0, A), bx(0.6, 0.36, 0.45, 0, 0.42, 0.52, R0, A), bx(0.62, 0.06, 1.75, 0, 0.17, 0.1, 0xd8d8e0, A)];
      for (const s of [-1, 1]) q.push(bx(0.04, 0.2, 0.3, s * 0.31, 0.5, 0.55, 0xbfe8ff, Object.assign({ aWn: 1 }, A)), bx(0.03, 0.06, 1.2, s * 0.315, 0.3, -0.12, WH, A));
      q.push(bx(0.5, 0.2, 0.04, 0, 0.5, 0.75, 0xbfe8ff, Object.assign({ aWn: 1 }, A)), bx(0.5, 0.08, 0.04, 0, 0.22, 0.76, 0xd8d8e0, A));
      for (const s of [-1, 1]) q.push(sph(0.06, s * 0.2, 0.3, 0.76, 1, 1, 0.5, 0xfff4a0, Object.assign({ aGl: 1, aWn: 1 }, A), 5, 4));
      for (const s of [-1, 1]) q.push(beam([s * 0.16, 0.6, -0.65], [s * 0.16, 0.72, 0.35], 0.05, WH, A)); for (let k = 0; k < 6; k++) q.push(bx(0.32, 0.04, 0.04, 0, 0.6 + k * 0.024, -0.6 + k * 0.18, WH, A)); // 사다리
      q.push(bx(0.4, 0.08, 0.12, 0, 0.64, 0.55, 0x2a2a34, A), bx(0.16, 0.1, 0.12, -0.12, 0.7, 0.55, 0xff2a2a, { aCr: 1, aSi: 1 }), bx(0.16, 0.1, 0.12, 0.12, 0.7, 0.55, 0x3a6aff, { aCr: 1, aSi: 2 }));
      q.push({ g: new THREE.TorusGeometry(0.13, 0.04, 5, 10), m: mtx(0.32, 0.36, -0.4, 0, Math.PI / 2, 0), c: GD, a: A }); // 감긴 호스
      for (const s of [-1, 1]) for (const z of [-0.45, 0.45]) q.push({ g: new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8), m: mtx(s * 0.3, 0.15, z, 0, 0, Math.PI / 2), c: 0x2a2a34, a: A }, { g: new THREE.CylinderGeometry(0.07, 0.07, 0.11, 8), m: mtx(s * 0.31, 0.15, z, 0, 0, Math.PI / 2), c: 0xd8d8e0, a: A });
      q.push(...place(puppy({ aCr: 1, aPp: 1 }), mtx(0, 0.62, 0.42)), cyl(0.2, 0.22, 0.08, 0, 0.78, 0.42, R0, A, 10), cyl(0.12, 0.14, 0.12, 0, 0.86, 0.42, R0, A, 10), sph(0.04, 0, 0.84, 0.56, 1, 1, 0.5, GD, A, 4, 3)); // 소방 모자 강아지
      p.push(...cr(q, 0)); }
    { const A = { aCr: 1 }, q = [bx(0.6, 0.3, 1.25, 0, 0.3, 0, WH, A), bx(0.54, 0.26, 0.62, 0, 0.58, -0.08, WH, A), bx(0.62, 0.06, 1.3, 0, 0.17, 0, 0x2a2a34, A)];
      for (const s of [-1, 1]) q.push(bx(0.03, 0.2, 0.5, s * 0.305, 0.32, 0.05, 0x2a5ae8, A), bx(0.03, 0.18, 0.5, s * 0.275, 0.6, -0.08, 0xbfe8ff, Object.assign({ aWn: 1 }, A)));
      q.push(bx(0.48, 0.18, 0.04, 0, 0.6, 0.24, 0xbfe8ff, Object.assign({ aWn: 1 }, A)), bx(0.36, 0.06, 0.03, 0, 0.32, 0.63, GD, A), bx(0.12, 0.12, 0.03, 0, 0.42, 0.63, GD, A));
      for (const s of [-1, 1]) q.push(sph(0.06, s * 0.2, 0.3, 0.63, 1, 1, 0.5, 0xfff4a0, Object.assign({ aGl: 1, aWn: 1 }, A), 5, 4));
      q.push(bx(0.4, 0.06, 0.12, 0, 0.73, -0.08, 0x2a2a34, A), bx(0.16, 0.1, 0.12, -0.11, 0.78, -0.08, 0x3a6aff, { aCr: 1, aSi: 2 }), bx(0.16, 0.1, 0.12, 0.11, 0.78, -0.08, 0xff2a2a, { aCr: 1, aSi: 1 }));
      for (const s of [-1, 1]) for (const z of [-0.38, 0.38]) q.push({ g: new THREE.CylinderGeometry(0.14, 0.14, 0.1, 8), m: mtx(s * 0.29, 0.14, z, 0, 0, Math.PI / 2), c: 0x2a2a34, a: A }, { g: new THREE.CylinderGeometry(0.06, 0.06, 0.11, 8), m: mtx(s * 0.3, 0.14, z, 0, 0, Math.PI / 2), c: 0xd8d8e0, a: A });
      q.push(...place(puppy({ aCr: 1, aPp: 2 }), mtx(0, 0.72, -0.05)), cyl(0.18, 0.2, 0.1, 0, 0.88, -0.05, 0x1a3a9a, A, 10), bx(0.34, 0.03, 0.2, 0, 0.83, 0.05, 0x1a2a6a, A), sph(0.04, 0, 0.9, 0.13, 1, 1, 0.5, GD, A, 4, 3)); // 경찰 모자 강아지
      p.push(...cr(q, -0.62)); }
    const pm = animLambert('toytown', `attribute float aGl, aWn, aTl, aTr, aBd, aSm, aCr, aSi, aPp, aBel; varying float vGl, vWn, vTl, vSi;
      vec3 rY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }`, 'vGl = aGl; vWn = aWn; vTl = aTl; vSi = aSi;', `
        if (aBel > 0.5) { float st = fract(uTime / 8.0), a = sin(uTime * 9.0) * (0.12 + 0.5 * (1.0 - smoothstep(0.0, 0.35, st))), c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(0.0, ${(0.27 + 1.5).toFixed(2)}); transformed.xy = vec2(0.0, ${(0.27 + 1.5).toFixed(2)}) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aTr > 0.5) { float th = uTime * 0.5;
          if (aBd > 0.5) transformed.y += abs(sin(uTime * 5.0 + aBd * 1.7)) * 0.03;
          if (aSm > 0.5) { float t = fract(uTime * 0.7 + aSm / 6.0); transformed *= (0.5 + t * 1.6) * (1.0 - smoothstep(0.75, 1.0, t)); transformed += vec3(${CHIM.x.toFixed(3)}, ${CHIM.y.toFixed(3)}, ${CHIM.z.toFixed(3)}) + vec3(sin(aSm * 2.3) * 0.08, t * 1.1, 0.0); transformed = rY(transformed, -t * 0.25); }
          transformed = rY(transformed, th); }
        if (aCr > 0.5) { if (aPp > 0.5) transformed.y += abs(sin(uTime * 7.0 + aPp)) * 0.02; transformed.y += abs(sin(uTime * 9.0)) * 0.008; transformed = rY(transformed, -uTime * 0.42); }`,
      ['varying float vGl, vWn, vTl, vSi;', `float fl = vSi > 0.5 ? step(0.5, fract(uTime * 2.4 + (vSi > 1.5 ? 0.5 : 0.0))) : 0.0;
        float tl = vTl > 0.5 ? (abs(mod(floor(uTime / 2.2), 3.0) - (vTl - 1.0)) < 0.5 ? 1.0 : 0.0) : 0.0; vec3 tc = vTl > 2.5 ? vec3(0.2, 1.0, 0.3) : vTl > 1.5 ? vec3(1.0, 0.85, 0.1) : vec3(1.0, 0.15, 0.1);
        totalEmissiveRadiance += vColor * (0.06 + min(vGl, 1.6) * 0.14 + fl * 1.4 + uNight * (0.16 + min(vGl, 1.6) * 0.4 + vWn * 0.9)) + tc * tl * 0.9;`]);
    play = new THREE.Mesh(merge(p, ['aGl', 'aWn', 'aTl', 'aTr', 'aBd', 'aSm', 'aCr', 'aSi', 'aPp', 'aBel']), pm); cull(play, 1.15); play.visible = false; scene.add(play);
    { // 🔦 밤 기차 전조등 빛줄기 (더하기 빛, 기차와 같이 빙글 — 밤에만)
      const cg = new THREE.CylinderGeometry(0.75, 0.05, 2.6, 12, 1, true), n = cg.attributes.position.count, cc = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const y = cg.attributes.position.getY(i), f = 0.55 * (0.5 - y / 2.6); cc[i * 3] = f; cc[i * 3 + 1] = f * 0.9; cc[i * 3 + 2] = f * 0.5; }
      cg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); cg.applyMatrix4(mtx(0.47 + 1.3, Y0 + 0.1 + 0.33, RT, 0, 0, -Math.PI / 2));
      hl = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      hl.visible = false; play.add(hl); }

    // ---------- 🍄 요정 버섯 집 (바닥 0, 앞은 +z) ----------
    const f = [], CR = 0xfff0dc, CAP = 0xe8304a;
    f.push(cyl(0.58, 0.7, 1.5, 0, 0.75, 0, CR, null, 16), cyl(0.72, 0.75, 0.12, 0, 0.06, 0, 0xd8c8a8, null, 16));
    f.push(sph(1.35, 0, 1.6, 0, 1, 0.62, 1, CAP, { aGl: 0.15 }, 18, 10), cyl(1.18, 0.6, 0.2, 0, 1.38, 0, 0xfff4e0, null, 18)); // 빨간 점박이 갓 · 하얀 갓 밑
    for (let k = 0; k < 11; k++) { const a = k * 2.4, u = k < 1 ? 0 : 0.35 + (k % 3) * 0.22, x = Math.sin(a) * u * 1.3, z = Math.cos(a) * u * 1.3, y = 1.6 + 0.84 * Math.sqrt(Math.max(0, 1 - u * u)); f.push(sph(0.14 + (k % 2) * 0.05, x, y, z, 1, 0.45, 1, WH, { aGl: 0.6 }, 7, 4)); }
    f.push(bx(0.42, 0.7, 0.06, 0, 0.42, 0.66, 0x8a4a2a), sph(0.21, 0, 0.77, 0.66, 1, 1, 0.3, 0x8a4a2a, null, 8, 5), sph(0.04, 0.12, 0.42, 0.7, 1, 1, 1, GD, { aGl: 1 }, 4, 3)); // 둥근 문
    for (const s of [-1, 1]) { const a = s * 0.85; f.push(...place([sph(0.2, 0, 0, 0, 1, 1, 0.35, 0xffd86a, { aWn: 1, aGl: 0.4 }, 8, 5), { g: new THREE.TorusGeometry(0.2, 0.04, 4, 12), m: null, c: 0x8a5a2a }, bx(0.4, 0.03, 0.04, 0, 0, 0.06, 0x8a5a2a), bx(0.03, 0.4, 0.04, 0, 0, 0.06, 0x8a5a2a)], mtx(Math.sin(a) * 0.7, 0.95, Math.cos(a) * 0.7, 0, a, 0))); } // 동그란 창문
    f.push(sph(0.15, 0.55, 2.0, 0.75, 1, 1, 0.3, 0xffd86a, { aWn: 1 }, 8, 5)); // 지붕 다락 창
    f.push(cyl(0.12, 0.12, 0.5, -0.5, 2.25, -0.3, 0xa86a3a, null, 8), cyl(0.15, 0.15, 0.08, -0.5, 2.5, -0.3, 0x8a4a2a, null, 8)); // 굴뚝
    f.push(cyl(0.03, 0.03, 0.9, 0.85, 0.45, 0.75, 0x5a3a20, null, 5), beam([0.85, 0.88, 0.75], [0.62, 0.95, 0.75], 0.03, 0x5a3a20), sph(0.09, 0.62, 0.82, 0.75, 1, 1.2, 1, 0xffd86a, { aWn: 1, aGl: 0.6 }, 6, 5)); // 문 옆 등불
    for (let k = 0; k < 5; k++) f.push(cyl(0.16, 0.18, 0.05, Math.sin(k * 0.3) * 0.2, 0.03, 0.95 + k * 0.38, 0xb8b0a0, null, 8)); // 디딤돌
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.5, r = 1.6 + (k % 3) * 0.3, x = Math.sin(a) * r, z = Math.cos(a) * r, h = 0.25 + (k % 3) * 0.12, c = [0x5ab8ff, 0xb46aff, 0x5ae8c8, 0xff8ad0][k % 4];
      if (Math.cos(a) > 0.8) continue; f.push(cyl(0.05, 0.06, h, x, h / 2, z, CR, null, 6), sph(0.16 + (k % 2) * 0.05, x, h, z, 1, 0.55, 1, c, { aGl: 1.2 }, 8, 5)); } // 빛나는 꼬마 버섯
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.2; f.push(sph(0.08, Math.sin(a) * 0.95, 0.08, Math.cos(a) * 0.95, 1, 0.8, 1, RB[k % 7], { aGl: 0.5 }, 5, 4)); } // 꽃
    // 💧 비 그친 뒤: 갓 끝 물방울이 반짝 맺혔다 똑 · 🐌 달팽이 손님이 집 둘레를 느릿느릿
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832 + 0.2; f.push(sph(0.07, Math.sin(a) * 1.3, 1.52, Math.cos(a) * 1.3, 1, 1.35, 1, 0xcff4ff, { aDp: k + 1, aGl: 1.2 }, 6, 4)); }
    { const A = { aSn: 1 }; f.push(sph(0.16, 0, 0.07, 0, 0.75, 0.45, 2.2, 0xd8e87a, A, 8, 5), sph(0.09, 0, 0.12, 0.3, 1, 1, 1, 0xd8e87a, A, 6, 4));
      for (const x of [-0.04, 0.04]) f.push(beam([x, 0.16, 0.32], [x * 2.5, 0.34, 0.38], 0.02, 0xc8d86a, A), sph(0.03, x * 2.5, 0.35, 0.38, 1, 1, 1, BK, A, 4, 3));
      f.push(sph(0.2, 0, 0.3, -0.06, 0.8, 1, 1, 0xff7ab8, Object.assign({ aGl: 0.3 }, A), 9, 7), { g: new THREE.TorusGeometry(0.11, 0.035, 5, 12), m: mtx(0.165, 0.3, -0.06, 0, Math.PI / 2, 0), c: 0xffd2ea, a: A }, sph(0.05, 0.17, 0.3, -0.06, 0.6, 1, 1, 0xb04a8a, A, 5, 4), sph(0.05, 0, 0.53, -0.06, 1, 1, 1, 0xffe04a, Object.assign({ aGl: 1.2 }, A), 5, 4)); }
    // 요정 넷 (몸을 0에 만들고 셰이더로 날려요)
    for (let k = 0; k < 4; k++) { const c = [0xff8ad0, 0x7ad8ff, 0xa8f07a, 0xffd86a][k], A = { aFy: k + 1 };
      f.push(sph(0.09, 0, -0.02, 0, 1, 1.3, 1, c, Object.assign({ aGl: 0.8 }, A), 7, 5), sph(0.065, 0, 0.14, 0, 1, 1, 1, 0xffe4cc, A, 7, 5), sph(0.07, 0, 0.17, -0.02, 1.05, 0.8, 1, [0xffd23a, 0x8a4a2a, 0xff8a3a, 0x3a2a2a][k], A, 6, 4), sph(0.025, 0, 0.27, 0, 1, 1, 1, 0xffffaa, Object.assign({ aGl: 2 }, A), 4, 3));
      for (const s of [-1, 1]) f.push(tri2([0, 0.02, -0.02, s * 0.26, 0.2, -0.05, s * 0.22, -0.02, -0.04, 0, -0.02, -0.02, s * 0.18, -0.14, -0.04, s * 0.06, -0.12, -0.03], 0xd8f8ff, { aFy: k + 1, aWg: s, aGl: 1.6 }));
      for (let j = 0; j < 6; j++) f.push(star(0.05 + (j % 2) * 0.02, [0xffffff, 0xfff07a, 0x9af0ff][j % 3], { aFs: k + 1 + j / 6, aGl: 2 })); }
    const fm = animLambert('fairyhouse', `uniform float uWet; attribute float aGl, aWn, aFy, aWg, aFs, aDp, aSn; varying float vGl, vWn;
      vec3 rY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
      vec3 fp(float k, float t){ float a = t * (0.6 + k * 0.08) + k * 1.57, r = 1.7 + 0.35 * sin(t * 0.9 + k); return vec3(sin(a) * r, 1.4 + 0.55 * sin(t * 1.3 + k * 2.0) + k * 0.12, cos(a) * r); }`, 'vGl = aGl; vWn = aWn;', `
        if (aFy > 0.5) { float k = aFy - 1.0;
          if (aWg != 0.0) { float a = sin(uTime * 22.0 + k) * 0.7 * aWg, c = cos(a), s = sin(a); transformed.xz = vec2(transformed.x * c - transformed.z * s, transformed.x * s + transformed.z * c); }
          float a = uTime * (0.6 + k * 0.08) + k * 1.57; transformed = rY(transformed, a + 1.5708); transformed += fp(k, uTime); }
        if (aDp > 0.5) { float t = fract(uTime * 0.35 + aDp * 0.37), g = smoothstep(0.0, 0.55, t), fl = max(0.0, t - 0.6); transformed *= max(0.001, uWet * (0.3 + g * 0.9) * step(t, 0.97)); transformed.y -= fl * fl * 9.0; }
        if (aSn > 0.5) { float a = uTime * 0.09, c = cos(a + 1.5708), s = sin(a + 1.5708); transformed.z *= 1.0 + sin(uTime * 2.0) * 0.08 * step(transformed.y, 0.2); transformed *= max(0.001, smoothstep(0.05, 0.4, uWet));
          transformed.xz = vec2(transformed.x * c + transformed.z * s, -transformed.x * s + transformed.z * c); transformed += vec3(sin(a) * 1.05, 0.0, cos(a) * 1.05); }
        if (aFs > 0.5) { float k = floor(aFs - 0.5), j = fract(aFs) * 6.0, t = uTime - j * 0.16; transformed *= (1.0 - j / 7.0) * (0.7 + 0.5 * sin(uTime * 9.0 + j * 2.0 + k)); transformed += fp(k, t) + vec3(0.0, -0.05 - j * 0.04, 0.0); }`,
      ['varying float vGl, vWn;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.0) * 0.12 + uNight * (0.12 + min(vGl, 2.0) * 0.5 + vWn * 1.1)) + vec3(0.25, 0.15, 0.0) * vWn * uNight;'], THREE.DoubleSide);
    { const ob = fm.onBeforeCompile; fm.onBeforeCompile = sh => { ob(sh); sh.uniforms.uWet = uWet; }; }
    fairy = new THREE.Mesh(merge(f, ['aGl', 'aWn', 'aFy', 'aWg', 'aFs', 'aDp', 'aSn']), fm); cull(fairy, 1.6); fairy.visible = false; scene.add(fairy);
    sP = G.Treetop.add(52, 433, 5, 6, 10, play); sP.away = 10; sF = G.Treetop.add(40, 457, 1, 3, 8, fairy); sF.away = 6;

    // ---------- ☁️ 구름 위 거인 친구 (구름 가운데 0, 앞은 +z) ----------
    const g = [], SK = 0xffd2b0, HD = { aHd: 1 };
    for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 1.2 + (k % 4) * 0.9, y = -0.4 + Math.sin(k * 1.3) * 0.35; g.push(sph(1.1 + (k % 3) * 0.35, Math.sin(a) * r * 1.4, y, Math.cos(a) * r * 0.45 - 0.3, 1, 0.7, 1, k % 4 ? WH : 0xf0f4ff, { aCl: 1 + k, aGl: 0.5 }, 8, 5)); }
    g.push(sph(2.6, 0, -0.6, -0.2, 2.2, 0.45, 0.75, 0xf4f8ff, { aGl: 0.5 }, 12, 5));
    // 몸 (초록 옷 · 갈색 멜빵 · 금 단추)
    g.push(sph(1.35, 0, 1.6, 0, 1.05, 1.05, 0.85, 0x4ab86a, { aBr: 1 }, 12, 8), sph(1.1, 0, 1.0, 0.25, 1.1, 0.6, 0.9, 0x3a6ab8, { aBr: 1 }, 10, 6));
    for (const s of [-1, 1]) g.push(beam([s * 0.55, 2.55, 0.75], [s * 0.5, 0.9, 1.05], 0.16, 0x3a6ab8, { aBr: 1 }), sph(0.1, s * 0.5, 2.35, 1.05, 1, 1, 0.5, GD, { aBr: 1, aGl: 0.6 }, 6, 4));
    // 다리 (구름 앞에 대롱대롱) · 큰 장화
    for (const s of [-1, 1]) g.push(beam([s * 0.6, 0.5, 0.6], [s * 0.75, -1.1, 2.5], 0.55, 0x3a6ab8, { aLg: s }), sph(0.42, s * 0.77, -1.35, 2.65, 1, 0.75, 1.4, 0x8a4a2a, { aLg: s }, 10, 7));
    // 머리 (aHd: 졸면 갸웃)
    g.push(sph(1.0, 0, 3.55, 0.1, 1, 0.95, 0.95, SK, HD, 14, 10), sph(0.2, 0, 3.45, 1.05, 1, 0.9, 0.9, 0xffb090, HD, 8, 6));
    for (const s of [-1, 1]) g.push(sph(0.2, s * 0.98, 3.55, 0.05, 0.5, 1, 0.8, SK, HD, 7, 5), sph(0.22, s * 0.55, 3.3, 0.8, 1, 0.65, 0.4, 0xff8aa0, Object.assign({ aGl: 0.3 }, HD), 7, 4));
    for (const s of [-1, 1]) { g.push(sph(0.15, s * 0.35, 3.72, 0.9, 1, 1.15, 0.5, WH, { aHd: 1, aEo: 1 }, 8, 6), sph(0.09, s * 0.35, 3.72, 0.98, 1, 1.15, 0.5, BK, { aHd: 1, aEo: 1 }, 6, 5), sph(0.035, s * 0.33, 3.78, 1.04, 1, 1, 0.5, WH, { aHd: 1, aEo: 1 }, 4, 3));
      g.push({ g: new THREE.TorusGeometry(0.12, 0.03, 4, 10, Math.PI), m: mtx(s * 0.35, 3.74, 0.95, 0, 0, Math.PI), c: BK, a: { aHd: 1, aEc: 1 } }, beam([s * 0.22, 4.0, 0.88], [s * 0.5, 4.04, 0.82], 0.07, 0x8a5a3a, HD)); }
    g.push({ g: new THREE.TorusGeometry(0.28, 0.05, 4, 12, Math.PI), m: mtx(0, 3.12, 0.92, 0, 0, Math.PI), c: 0xb04a4a, a: HD }, sph(0.16, 0, 3.0, 0.92, 1, 0.7, 0.4, 0x8a2a3a, { aHd: 1, aYn: 1 }, 7, 5)); // 웃는 입 · 하품 입
    for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.42; g.push(sph(0.3, Math.sin(a) * 0.85, 2.85 - Math.abs(k - 3) * 0.02 + (k % 2) * 0.05, Math.cos(a) * 0.6 + 0.1, 1, 0.9, 0.8, 0xa86a3a, HD, 7, 5)); } // 수염
    // 빨간 털모자 + 방울 + 파랑새
    g.push(sph(1.02, 0, 3.95, 0.05, 1.02, 0.7, 1.02, 0xe83a4a, HD, 12, 7), cyl(1.05, 1.05, 0.28, 0, 3.98, 0.05, WH, HD, 16), cyl(0.5, 0.82, 0.8, 0, 4.7, -0.05, 0xe83a4a, HD, 12), sph(0.32, 0, 5.15, -0.05, 1, 1, 1, WH, HD, 9, 6));
    { const BB = { aHd: 1, aBb: 1 }; g.push(sph(0.2, 0.2, 5.5, 0, 1, 0.9, 1.2, 0x3a8aff, BB, 7, 5), sph(0.14, 0.2, 5.68, 0.18, 1, 1, 1, 0x3a8aff, BB, 6, 5), bx(0.08, 0.06, 0.12, 0.2, 5.66, 0.33, 0xffb03a, BB), sph(0.12, 0.2, 5.48, 0.1, 1, 0.8, 0.6, 0xffe0c0, BB, 5, 4), sph(0.03, 0.27, 5.72, 0.27, 1, 1, 1, BK, BB, 4, 3), sph(0.03, 0.13, 5.72, 0.27, 1, 1, 1, BK, BB, 4, 3)); }
    // 팔: 왼팔은 배 위, 오른팔은 흔들기(aWv)
    g.push(beam([-1.1, 2.4, 0.2], [-0.8, 1.4, 1.0], 0.42, 0x4ab86a, { aBr: 1 }), sph(0.3, -0.6, 1.4, 1.05, 1, 1, 1, SK, { aBr: 1 }, 9, 6));
    g.push(beam([1.1, 2.4, 0.2], [1.85, 3.5, 0.5], 0.42, 0x4ab86a, { aWv: 1 }), sph(0.32, 1.95, 3.75, 0.55, 1, 1, 1, SK, { aWv: 1 }, 9, 6));
    const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];
    for (let k = 0; k < 3; k++) { const z = 0.28 + k * 0.08, t = z * 0.28; // Z 글자: 윗줄 · 빗금 · 아랫줄
      g.push(tri2([...quad([-z, z, 0], [-z, z - t, 0], [z, z - t, 0], [z, z, 0]), ...quad([z - t * 1.2, z - t, 0], [-z, -z + t, 0], [-z + t * 1.2, -z + t, 0], [z, z - t, 0]), ...quad([-z, -z + t, 0], [-z, -z, 0], [z, -z, 0], [z, -z + t, 0])], [0x9ac8ff, 0xffffff, 0xc8a8ff][k], { aZz: k + 1, aGl: 1.6 })); }
    const gm = animLambert('cloudgiant', `attribute float aGl, aCl, aBr, aLg, aHd, aEo, aEc, aYn, aBb, aWv, aZz; varying float vGl;
      float slp(){ float t = fract(uTime / 26.0); return 1.0 - smoothstep(0.6, 0.66, t) + smoothstep(0.94, 1.0, t); }`, 'vGl = aGl;', `
        float s = slp(), aw = 1.0 - s, t = fract(uTime / 26.0), yn = smoothstep(0.64, 0.68, t) * (1.0 - smoothstep(0.72, 0.76, t));
        if (aCl > 0.5) transformed *= 1.0 + sin(uTime * 0.8 + aCl) * 0.04;
        if (aBr > 0.5) { float b = 1.0 + sin(uTime * (s > 0.5 ? 1.2 : 2.0)) * 0.025; transformed.xz *= b; }
        if (aLg != 0.0) { float a = sin(uTime * 1.4 + aLg * 1.6) * 0.18 * (0.4 + aw), c = cos(a), sn = sin(a); vec2 q = transformed.yz - vec2(0.5, 0.6); transformed.yz = vec2(0.5, 0.6) + vec2(q.x * c - q.y * sn, q.x * sn + q.y * c); }
        if (aEo > 0.5) { transformed.y = 3.72 + (transformed.y - 3.72) * max(0.05, aw); }
        if (aEc > 0.5) transformed *= max(0.001, s);
        if (aYn > 0.5) transformed *= max(0.001, yn * 1.6);
        if (aHd > 0.5) { float a = s * (0.28 + sin(uTime * 1.2) * 0.04) - yn * 0.15, c = cos(a), sn = sin(a); vec2 q = transformed.xy - vec2(0.0, 2.6); transformed.xy = vec2(0.0, 2.6) + vec2(q.x * c - q.y * sn, q.x * sn + q.y * c);
          float n = s * 0.18 + yn * 0.2, cn = cos(n), sn2 = sin(n); vec2 r = transformed.yz - vec2(2.6, 0.0); transformed.yz = vec2(2.6, 0.0) + vec2(r.x * cn - r.y * sn2, r.x * sn2 + r.y * cn); }
        if (aBb > 0.5) { transformed.y += abs(sin(uTime * 4.0)) * 0.12 * aw + step(0.5, s) * abs(sin(uTime * 9.0)) * 0.05; }
        if (aWv > 0.5) { float a = aw * (sin(uTime * 5.0) * 0.45 + 0.2) - s * 1.25, c = cos(a), sn = sin(a); vec2 q = transformed.xy - vec2(1.1, 2.4); transformed.xy = vec2(1.1, 2.4) + vec2(q.x * c - q.y * sn, q.x * sn + q.y * c); }
        if (aZz > 0.5) { float k = aZz - 1.0, u = fract(uTime * 0.33 + k / 3.0); transformed *= step(0.5, s) * sin(u * 3.1416) * 1.2; transformed = vec3(transformed.x + sin(u * 6.0 + k) * 0.3, transformed.y, transformed.z) + vec3(1.2 + u * 1.6, 4.4 + u * 2.6, 0.6); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.14 + min(vGl, 1.6) * 0.18 + uNight * (0.22 + min(vGl, 1.6) * 0.3));']);
    gm.fog = false; giant = new THREE.Mesh(merge(g, ['aGl', 'aCl', 'aBr', 'aLg', 'aHd', 'aEo', 'aEc', 'aYn', 'aBb', 'aWv', 'aZz']), gm); cull(giant, 1.5); giant.visible = false; scene.add(giant);
  };

  T.update = function (dt, o) {
    if (!play) return;
    o.cam.getWorldDirection(fwd);
    const w = W(), me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2);
    if (key !== w.mode) { key = w.mode; gi.on = false; }
    // 🚂🍄 풀밭 장식 (왕국·창조)
    for (const [m, s, y, r, far] of [[play, sP, 1, 6, 60], [fairy, sF, 1.5, 3, 46]]) { const p = peace && walk && s.spot; m.visible = !!p && Math.hypot(p.x - me.x, p.z - me.z) < far && K.inView(o, p.x, p.y + y, p.z, r); if (m.visible) m.material.color.setScalar(Math.max(0.45, lit)); }
    hl.visible = play.visible && o.night > 0.3; if (hl.visible) { hl.rotation.y = o.time * 0.5; hl.material.opacity = Math.min(1, (o.night - 0.3) * 3); }
    if (G.Weather && G.Weather.kind === 'rain') wet = Math.min(1, wet + dt / 4); else wet = Math.max(0, wet - dt / 70); uWet.value = wet;
    // ☁️ 구름 위 거인 (세 세계 모두): 한자리 하늘에 앉아 있다가, 아주 멀어지면 새 자리에서 뿅
    if (gi.on && Math.hypot(gi.x - me.x, gi.z - me.z) > 110) gi.far += dt * 2;
    if (!gi.on || gi.far >= 1) { const a = (me.yaw || 0) + (w.mode === 'war' ? -0.55 : 0.62), R = 95; gi.x = me.x - Math.sin(a) * R; gi.z = me.z - Math.cos(a) * R; gi.y = Math.max(36, me.y + 20); gi.r = Math.atan2(me.x - gi.x, me.z - gi.z); gi.s = gi.on ? 0.01 : 1; gi.on = true; gi.far = 0; }
    gi.s = gi.far ? Math.max(0.01, 1 - gi.far) : Math.min(1, gi.s + dt * 0.8);
    giant.visible = walk && K.inView(o, gi.x, gi.y + 16, gi.z, 50);
    if (giant.visible) { giant.position.set(gi.x, gi.y + Math.sin(o.time * 0.35) * 0.8, gi.z); giant.rotation.y = gi.r + Math.sin(o.time * 0.1) * 0.08; giant.scale.setScalar(gi.s * 6.5); giant.material.color.setScalar(Math.max(0.6, lit)); }
  };
  T._hideAll = () => { play.visible = fairy.visible = giant.visible = false; };
  T._m = () => ({ play, fairy, giant, sP, sF, gi, hl });
  T._wet = v => { wet = v; };
})(window.G);
