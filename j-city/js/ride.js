// J-City — 🚗 탈것 (창조 세상): 자동차 · 🛶 배 · 🪂 글라이더 · 🏎 번개 경주차 · 🐉 아기 용
// [🚗] 단추 → 고르면 바로 타요. 타는 동안은 뒤에서 따라가는 화면(3인칭), 조이스틱 방향으로 달리고 화면을 끌면 둘러봐요.
// 움직임은 player.js 를 그대로 써요(P.rideMul 달리기 배수 · P.flyMul 날기 배수 · P.boat 물 위 걷기) — 블록·저장은 건드리지 않아요.
// 형제에게 보이기: 내 움직임 신호('m')에 탈것 번호 v(0~5)만 더해요. 옛 버전 기기는 v 를 그냥 무시해요.
// 그리기 호출: 탈것 하나에 1 (내 것 + 형제 것). 바퀴·노·날개·먼지는 셰이더가 움직여요. 매 프레임 새로 만드는 물체 없음.
window.G = window.G || {};
(function (G) {
  const R = G.Ride = {};
  const P = G.P, $ = id => document.getElementById(id);
  const W = () => G.W;
  // k: 열쇠(G.Quest.unlocked) · lv: 열리는 레벨 · mul: 달리기 배수 · fly: 날기 배수 · camD: 카메라 거리 · seat: 앉는 높이 · yo: 몸 높이 보정
  const V = [null,
    { k: 'car', i: '🚗', n: '자동차', lv: 1, mul: 3, camD: 4.8, seat: 0.3, yo: 0, sc: 1, d: '걷기보다 3배 빨라요' },
    { k: 'boat', i: '🛶', n: '배', lv: 2, mul: 3.2, camD: 5.6, seat: 0.06, yo: -0.14, sc: 1.25, d: '물 위를 씽씽' },
    { k: 'glider', i: '🪂', n: '글라이더', lv: 3, mul: 2.5, camD: 6.6, seat: 0.25, yo: 0.25, sc: 1, d: '하늘을 미끄러지듯' },
    { k: 'racer', i: '🏎', n: '번개 경주차', lv: 5, mul: 4.4, camD: 5.4, seat: 0.18, yo: 0, sc: 1, d: '무지개 불꽃 슝!' },
    { k: 'dragon', i: '🐉', n: '아기 용', lv: 8, mul: 1, fly: 1.9, camD: 7, seat: 0.26, yo: 0, sc: 1.3, d: '어디든 훨훨' }];
  let scene, K, cur = 0, head = 0, spd = 0, ph = 0, airT = 0, landT = 0, dist = 0, qT = 0, sndT = 0, lx = 0, lz = 0, bank = 0, cd = 5, prevFly = false, lit = 1;
  const geo = {}, meshes = {}, peerSt = {};
  const unlocked = k => (G.Quest && G.Quest.unlocked ? !!G.Quest.unlocked(k) : true);
  const mode = () => (G.ui && G.ui.mode ? G.ui.mode() : W().mode);
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';

  // ---------- 모양 (앞은 +z, 발밑이 0) ----------
  function build(t) {
    const { bx, sph, cyl, mtx, place, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, o = [];
    const wheel = (x, z, r, hub) => { const A = { aWh: r, aWz: z }; o.push({ g: new THREE.CylinderGeometry(r, r, 0.24, 12), m: mtx(x, r, z, 0, 0, Math.PI / 2), c: 0x2a2a30, a: A }, { g: new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.26, 8), m: mtx(x, r, z, 0, 0, Math.PI / 2), c: hub, a: A }, bx(0.27, r * 1.5, 0.07, x, r, z, 0xe8e8f0, A), bx(0.27, 0.07, r * 1.5, x, r, z, 0xe8e8f0, A)); };
    const cone = (r, h, x, y, z, rx, rz, c, a, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, 0, rz), c, a });
    if (t === 1) { // 🚗 빨간 꼬마 자동차 (전조등이 눈)
      const RD = 0xe8402a, DR = 0xc02a1a;
      o.push(bx(1.3, 0.44, 2.3, 0, 0.52, 0, RD), sph(0.62, 0, 0.66, 0.72, 1.02, 0.52, 0.78, RD, null, 12, 7), sph(0.6, 0, 0.64, -0.82, 1.04, 0.5, 0.6, RD, null, 12, 7)); // 몸·보닛·트렁크
      o.push(sph(0.625, 0, 0.665, 0.72, 0.24, 0.53, 0.79, WH, null, 8, 7)); // 보닛 흰 줄
      for (const s of [-1, 1]) o.push(bx(0.13, 0.3, 1.1, s * 0.585, 0.86, -0.12, DR), sph(0.14, s * 0.42, 0.62, 1.15, 1, 1, 0.5, 0xfff4a0, { aGl: 2 }, 8, 6), sph(0.065, s * 0.42, 0.62, 1.22, 1, 1, 0.5, BK, null, 5, 4), sph(0.09, s * 0.45, 0.6, -1.14, 1, 0.7, 0.5, 0xff3a2a, { aGl: 1.6 }, 6, 4), sph(0.07, s * 0.3, 0.48, 1.17, 1, 0.6, 0.4, 0xff9aa8, null, 5, 3));
      o.push(bx(1.3, 0.36, 0.14, 0, 0.86, -0.66, DR), bx(0.9, 0.5, 0.12, 0, 0.9, -0.55, 0xfff0d0), bx(1.04, 0.08, 0.9, 0, 0.68, -0.1, 0xfff0d0)); // 뒷벽·등받이·자리
      o.push(bx(1.12, 0.44, 0.05, 0, 1.0, 0.42, 0xbfe8ff, { aGl: 0.5 }, -0.38), bx(1.2, 0.05, 0.07, 0, 1.2, 0.34, 0xd8d8e0, null, -0.38)); // 앞 유리
      o.push(bx(1.38, 0.13, 0.14, 0, 0.36, 1.14, 0xd8d8e0), bx(1.38, 0.13, 0.14, 0, 0.36, -1.14, 0xd8d8e0), bx(0.42, 0.05, 0.04, 0, 0.47, 1.18, BK)); // 범퍼·웃는 입
      o.push(sph(0.2, 0, 0.72, 0.36, 1, 0.3, 1, BK, null, 8, 4), beam([0, 0.72, 0.36], [0, 0.92, 0.2], 0.05, 0x555560)); // 운전대
      for (const s of [-1, 1]) for (const z of [0.74, -0.74]) wheel(s * 0.68, z, 0.32, GD);
      o.push(beam([-0.5, 0.95, -0.95], [-0.5, 1.75, -1.0], 0.03, 0xd8d8e0), bx(0.02, 0.22, 0.36, -0.5, 1.64, -1.2, GD, { aFg: 1 }));
      for (let j = 0; j < 5; j++) o.push(sph(0.2, 0, 0, 0, 1, 0.8, 1, 0xe8dcc8, { aPf: j + 1 }, 6, 4)); // 먼지
    } else if (t === 2) { // 🛶 꼬마 돛단배 (노 두 개)
      const WD = 0xb07a3a, WL = 0xe0b070;
      o.push(sph(0.8, 0, 0.1, 0, 0.85, 0.5, 1.7, WD, null, 14, 8), ...place([{ g: new THREE.TorusGeometry(0.62, 0.075, 6, 18), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0x8a5a2a }], new THREE.Matrix4().makeScale(1, 1, 2.1).setPosition(0, 0.42, 0)));
      o.push(sph(0.6, 0, 0.36, 0, 1, 0.08, 2.05, WL, null, 12, 4), bx(1.0, 0.07, 0.3, 0, 0.48, -0.25, WD), bx(1.0, 0.07, 0.24, 0, 0.48, 0.55, WD)); // 바닥·앉는 판
      o.push(sph(0.16, 0, 0.5, 1.42, 1, 1, 1, 0xff6a5a, { aGl: 0.4 }, 8, 6), cone(0.1, 0.22, 0, 0.72, 1.42, 0, 0, GD)); // 뱃머리 빨간 공
      o.push(beam([0, 0.4, 0.75], [0, 2.3, 0.75], 0.06, 0x8a5a2a), tri2([0, 2.2, 0.72, 0, 0.75, 0.72, 0.95, 0.75, -0.2], 0xffffff, { aSl: 1 }), tri2([0.01, 1.72, 0.7, 0.01, 1.3, 0.7, 0.6, 1.3, 0.14], 0xff6a5a, { aSl: 1 })); // 돛대·돛(빨간 줄)
      o.push(tri2([0, 2.3, 0.75, 0, 2.1, 0.75, 0, 2.2, 0.35], 0x4ab0ff, { aFg: 1 })); // 깃발
      for (const s of [-1, 1]) { const A = { aOr: s }; o.push(beam([s * 0.3, 0.62, -0.1], [s * 1.35, 0.1, -0.25], 0.05, WL, A), bx(0.07, 0.36, 0.2, s * 1.38, 0.06, -0.26, 0xe84a3a, A, 0, 0, s * -1.1)); }
      for (let j = 0; j < 3; j++) o.push({ g: new THREE.TorusGeometry(0.6, 0.03, 3, 16), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xeaf6ff, a: { aRg: j + 1, aGl: 0.8 } }); // 뒤 물결
      for (let j = 0; j < 4; j++) o.push(sph(0.1, 0, 0, 0, 1, 1, 1, WH, { aPf: j + 1, aGl: 0.8 }, 5, 3)); // 물방울
    } else if (t === 3) { // 🪂 무지개 글라이더
      const nose = [0, 2.5, 1.2], N = 8, edge = [];
      for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1; edge.push([u * 2.4, 2.32 - Math.abs(u) * 0.12, -0.55 - Math.abs(u) * 0.5]); }
      for (let i = 0; i < N; i++) o.push(tri2([...nose, ...edge[i], ...edge[i + 1]], RB[(i < N / 2 ? i : N - 1 - i) % 7 * 2 % 7], { aWn: 1 }));
      o.push(beam(nose, [0, 2.36, -0.6], 0.05, 0xd8d8e0), beam(nose, edge[0], 0.045, 0xd8d8e0), beam(nose, edge[N], 0.045, 0xd8d8e0), beam([-1.6, 2.36, -0.55], [1.6, 2.36, -0.55], 0.04, 0xd8d8e0));
      for (const s of [-1, 1]) o.push(beam([0, 2.4, 0.25], [s * 0.5, 1.15, 0.32], 0.04, 0xd8d8e0), beam([s * 0.9, 2.36, -0.4], [s * 0.5, 1.15, 0.32], 0.02, 0xfff4e0));
      o.push(beam([-0.55, 1.15, 0.32], [0.55, 1.15, 0.32], 0.05, 0xff6a5a), beam([0, 2.36, -0.3], [0, 1.45, -0.18], 0.03, 0xfff4e0)); // 손잡이·매단 줄
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) o.push(tri2([s * 2.4, 2.2, -1.05, s * 2.4, 2.1, -1.05, s * (2.3 + j * 0.1), 2.15 - j * 0.1, -1.9], RB[j ? 0 : 2], { aFg: 1 })); // 날개 끝 리본
      for (let j = 0; j < 5; j++) o.push(bx(0.03, 0.03, 0.9, 0, 0, 0, WH, { aPf: j + 1, aGl: 1 })); // 바람 줄
    } else if (t === 4) { // 🏎 번개 경주차
      const YL = 0xffd020, BL = 0x2a6ae8;
      o.push(bx(0.72, 0.3, 2.5, 0, 0.44, -0.05, YL), cone(0.34, 1.0, 0, 0.42, 1.68, Math.PI / 2, 0, YL, null, 8), bx(1.6, 0.06, 0.34, 0, 0.2, 1.9, 0xe8302a), bx(0.1, 0.2, 0.3, 0, 0.3, 1.8, 0xe8302a)); // 몸·코·앞날개
      for (const s of [-1, 1]) { o.push(bx(0.36, 0.3, 1.1, s * 0.52, 0.42, -0.25, 0xf0b010), bx(0.06, 0.5, 0.3, s * 0.6, 0.86, -1.3, 0xe8302a), sph(0.1, s * 0.22, 0.44, 2.05, 1, 1, 0.5, 0xfff4a0, { aGl: 2 }, 6, 4));
        o.push(bx(0.02, 0.1, 0.36, s * 0.705, 0.52, 0.0, BL, null, 0.5), bx(0.02, 0.1, 0.36, s * 0.705, 0.42, -0.24, BL, null, -0.4), bx(0.02, 0.1, 0.36, s * 0.705, 0.34, -0.46, BL, null, 0.5)); // 옆구리 번개
        o.push(cyl(0.07, 0.09, 0.3, s * 0.2, 0.44, -1.4, 0x888890, null, 8), sph(0.08, s * 0.2, 0.44, -1.56, 1, 1, 1, 0xff8a2a, { aGl: 2.4, aFl: 1 }, 6, 4)); }
      o.push(bx(1.5, 0.08, 0.4, 0, 1.12, -1.3, 0xe8302a), bx(0.5, 0.3, 0.12, 0, 0.72, -0.62, 0x2a2a30), bx(0.6, 0.12, 0.7, 0, 0.62, -0.1, 0x2a2a30), sph(0.2, 0, 0.66, 0.6, 1.2, 0.5, 1.6, 0xbfe8ff, { aGl: 0.5 }, 8, 5)); // 뒷날개·머리받침·자리 테·작은 유리
      o.push(bx(0.2, 0.02, 0.5, 0, 0.6, 1.0, WH), bx(0.06, 0.021, 0.3, 0, 0.6, 1.0, 0xe8302a));
      for (const s of [-1, 1]) { wheel(s * 0.78, 1.05, 0.3, 0xe8302a); wheel(s * 0.8, -0.95, 0.38, 0xe8302a); }
      for (let j = 0; j < 8; j++) o.push(sph(0.17, 0, 0, 0, 1, 1, 1, RB[j % 7], { aPf: j + 1, aGl: 2 }, 6, 4)); // 무지개 불꽃
    } else { // 🐉 아기 용
      const GR = 0x4ac86a, DG = 0x2fa052, CR = 0xfff0b0, OR = 0xff9a2a;
      o.push(sph(0.58, 0, 0.12, -0.05, 0.85, 0.72, 1.55, GR, null, 14, 9), sph(0.5, 0, -0.02, 0.0, 0.8, 0.6, 1.4, CR, null, 12, 7)); // 몸·배
      o.push(sph(0.3, 0, 0.5, 0.92, 1, 1.25, 1, GR, null, 10, 7), sph(0.44, 0, 0.98, 1.3, 1, 0.9, 1.05, GR, null, 12, 9), sph(0.27, 0, 0.88, 1.7, 1.1, 0.7, 1, 0x6ad88a, null, 10, 6)); // 목·머리·주둥이
      for (const s of [-1, 1]) { o.push(sph(0.14, s * 0.2, 1.14, 1.58, 1, 1.1, 0.7, WH, null, 8, 6), sph(0.075, s * 0.21, 1.15, 1.68, 1, 1.1, 0.6, BK, null, 6, 4), sph(0.03, s * 0.19, 1.19, 1.73, 1, 1, 1, WH, null, 4, 3), sph(0.09, s * 0.3, 0.88, 1.56, 0.6, 0.6, 1, 0xff9aa8, null, 5, 3), sph(0.03, s * 0.1, 0.94, 1.95, 1, 1, 1, DG, null, 4, 3));
        o.push(cone(0.08, 0.3, s * 0.2, 1.42, 1.12, -0.3, s * -0.25, GD), sph(0.16, s * 0.34, -0.22, 0.5, 0.8, 1, 1.1, DG, null, 7, 5), sph(0.18, s * 0.36, -0.22, -0.55, 0.8, 1, 1.2, DG, null, 7, 5)); // 뿔·발
        const A = { aWg: s }; // 날개 (어깨에서 펄럭)
        o.push(tri2([s * 0.38, 0.5, 0.3, s * 2.1, 0.95, 0.25, s * 1.5, 0.6, -0.5, s * 0.38, 0.5, 0.3, s * 1.5, 0.6, -0.5, s * 0.42, 0.42, -0.55, s * 1.5, 0.6, -0.5, s * 2.1, 0.95, 0.25, s * 2.0, 0.6, -0.85], 0xffb04a, A), beam([s * 0.38, 0.5, 0.3], [s * 2.1, 0.95, 0.25], 0.07, DG, A), beam([s * 0.38, 0.5, 0.3], [s * 1.5, 0.6, -0.5], 0.04, DG, A)); }
      o.push(bx(0.26, 0.03, 0.05, 0, 0.8, 1.93, 0xa8323a)); // 웃는 입
      for (let j = 0; j < 5; j++) o.push(cone(0.09, 0.22, 0, 0.6 - j * 0.04 + (j > 2 ? -0.06 * (j - 2) : 0), 0.55 - j * 0.42, -0.25, 0, OR, j > 3 ? { aTl: 1 } : null));
      for (let j = 1; j <= 4; j++) o.push(sph(0.34 - j * 0.06, 0, 0.14 - j * 0.02, -0.75 - j * 0.38, 1, 0.9, 1.3, GR, { aTl: j }, 8, 6)); // 꼬리
      o.push(cone(0.16, 0.34, 0, 0.08, -2.5, -Math.PI / 2, 0, OR, { aTl: 5 }));
      for (let j = 0; j < 3; j++) o.push(sph(0.1, 0, 0, 0, 1, 1, 1, j ? 0xffd23a : 0xff7a2a, { aFl: j + 1, aGl: 2.4 }, 5, 4)); // 가끔 작은 불꽃 후~
    }
    return K.merge(o, ['aGl', 'aWh', 'aWz', 'aPf', 'aFg', 'aOr', 'aRg', 'aSl', 'aWn', 'aWg', 'aTl', 'aFl']);
  }
  const BEGIN = [null,
    // 자동차
    `if (aWh > 0.01) { transformed.yz = vec2(aWh, aWz) + rot(transformed.yz - vec2(aWh, aWz), uPh / aWh); }
     else if (aPf > 0.5) { float s2 = fract(uTime * 1.7 + aPf * 0.2), sd = mod(aPf, 2.0) < 0.5 ? -1.0 : 1.0; transformed *= uSp * (0.5 + s2 * 1.2) * (1.0 - s2); transformed += vec3(sd * 0.55, 0.16 + s2 * 0.6, -1.25 - s2 * 1.9); }
     else { if (aFg > 0.5) transformed.x += sin(uTime * 9.0 + transformed.z * 6.0) * 0.07 * (0.3 + uSp); transformed.y += abs(sin(uPh * 1.6)) * 0.035 * uSp; }`,
    // 배
    `if (aOr != 0.0) { float a = sin(uPh * 1.3) * 0.75 * uSp; vec3 c0 = vec3(aOr * 0.3, 0.62, -0.1); vec3 q = transformed - c0; q.yz = rot(q.yz, -a); q.xy = rot(q.xy, aOr * cos(uPh * 1.3) * 0.22 * uSp); transformed = c0 + q; }
     else if (aRg > 0.5) { float s2 = fract(uTime * 0.7 + aRg / 3.0); transformed.xz *= (0.5 + s2 * 1.6) * uSp; vGl *= 1.0 - s2; transformed += vec3(0.0, 0.14, -1.2 - s2 * 2.6); }
     else if (aPf > 0.5) { float s2 = fract(uTime * 1.6 + aPf * 0.25), sd = mod(aPf, 2.0) < 0.5 ? -1.0 : 1.0; transformed *= uSp * (1.0 - s2); transformed += vec3(sd * (0.45 + s2 * 0.7), 0.2 + sin(s2 * 3.1416) * 0.45, 1.25 - s2 * 0.9); }
     else { if (aSl > 0.5) transformed.z += sin((transformed.y - 0.75) * 1.6) * (0.2 + 0.08 * sin(uTime * 2.0)) * clamp(transformed.x, 0.0, 1.0); if (aFg > 0.5) transformed.x += sin(uTime * 9.0 + transformed.z * 8.0) * 0.06;
       transformed.y += sin(uTime * 2.0) * 0.035; transformed.xy = rot(transformed.xy, sin(uTime * 1.6) * 0.045); }`,
    // 글라이더
    `if (aPf > 0.5) { float s2 = fract(uTime * 1.3 + aPf * 0.2); transformed.z *= uSp; transformed.xy *= uSp * (1.0 - s2); transformed += vec3((aPf - 3.0) * 0.85, 1.3 + sin(aPf * 2.1) * 0.7, 0.6 - s2 * 3.6); }
     else { if (aFg > 0.5) transformed.y += sin(uTime * 10.0 + transformed.z * 5.0) * 0.1 * (-1.05 - transformed.z);
       if (aWn > 0.5) transformed.y += sin(uTime * 3.0 + abs(transformed.x) * 1.5) * 0.03 * abs(transformed.x); }`,
    // 경주차
    `if (aWh > 0.01) { transformed.yz = vec2(aWh, aWz) + rot(transformed.yz - vec2(aWh, aWz), uPh / aWh); }
     else if (aPf > 0.5) { float s2 = fract(uTime * 2.4 + aPf * 0.125), sd = mod(aPf, 2.0) < 0.5 ? -1.0 : 1.0; transformed *= uSp * (0.5 + s2) * (1.0 - s2); transformed += vec3(sd * 0.2 + sin(s2 * 9.0 + aPf) * 0.15 * s2, 0.44 + s2 * 0.5, -1.6 - s2 * 3.2); }
     else { if (aFl > 0.5) transformed.z -= (0.5 + 0.5 * sin(uTime * 30.0)) * 0.12 * uSp; transformed.y += abs(sin(uPh * 2.2)) * 0.02 * uSp; }`,
    // 아기 용
    `float fl = sin(uTime * 7.0);
     if (aWg != 0.0) { vec2 c0 = vec2(aWg * 0.38, 0.5); transformed.xy = c0 + rot(transformed.xy - c0, aWg * (fl * 0.55 + 0.1)); }
     if (aTl > 0.5) { transformed.x += sin(uTime * 3.0 - aTl * 0.8) * 0.09 * aTl; transformed.y += cos(uTime * 3.0 - aTl * 0.8) * 0.03 * aTl; }
     if (aFl > 0.5) { float s2 = fract(uTime * 1.4 + aFl * 0.2), on = step(0.75, fract(uTime * 0.17)); transformed *= on * (0.5 + s2 * 1.4) * (1.0 - s2); transformed += vec3(0.0, 0.84 - s2 * 0.1, 2.0 + s2 * 1.3); }
     else transformed.y += -fl * 0.07;`];
  function mat(t) {
    const u = { uPh: { value: 0 }, uSp: { value: 0 } };
    const m = K.animLambert('ride' + t, `uniform float uPh, uSp; attribute float aGl, aWh, aWz, aPf, aFg, aOr, aRg, aSl, aWn, aWg, aTl, aFl; varying float vGl; ${ROT}`, 'vGl = aGl;', BEGIN[t],
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + min(vGl, 2.4) * (0.26 + uNight * 0.36));'], THREE.DoubleSide);
    const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); };
    m.userData.u = u; return m;
  }
  // 누구(own: 'me' 또는 형제 이름)의 t번 탈것 몸 — 처음 쓸 때 한 번만 만들어요
  function body(own, t) {
    const k = own + t; if (meshes[k]) return meshes[k];
    if (!geo[t]) geo[t] = build(t);
    const m = new THREE.Mesh(geo[t], mat(t)); m.frustumCulled = false; m.visible = false; m.rotation.order = 'YXZ'; scene.add(m);
    return (meshes[k] = m);
  }
  const hideOthers = (own, t) => { for (let i = 1; i <= 5; i++) if (i !== t && meshes[own + i]) meshes[own + i].visible = false; };
  const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  // ---------- 타기·내리기 ----------
  function busy() {
    if (P.zipRide || P.cn || P.sit || P.pig) return true;
    for (const n of ['Yard', 'Marble', 'Sand', 'Cannon']) if (G[n] && G[n].busy && G[n].busy()) return true;
    return false;
  }
  function waterNear() { // 가장 가까운 물 윗칸 (반지름 5칸)
    const w = W(), x0 = Math.floor(P.x), z0 = Math.floor(P.z); let b = null, bd = 1e9;
    for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) for (let y = Math.min(w.SY - 2, Math.floor(P.y) + 2); y >= Math.max(1, Math.floor(P.y) - 4); y--) {
      const x = x0 + dx, z = z0 + dz; if (w.get(x, y, z) !== w.B.WATER || w.get(x, y + 1, z) || w.get(x, y + 2, z)) continue;
      const d = dx * dx + dz * dz + Math.abs(y + 1 - P.y) * 0.5; if (d < bd) { bd = d; b = [x, y, z]; } break;
    }
    return b;
  }
  const onWater = () => { const w = W(), y = Math.floor(P.y + 0.01) - 1; for (const [a, c] of [[0, 0], [0.28, 0.28], [-0.28, 0.28], [0.28, -0.28], [-0.28, -0.28]]) if (w.get(Math.floor(P.x + a), y, Math.floor(P.z + c)) === w.B.WATER) return true; return false; };
  function mount(t) {
    const v = V[t]; if (!v || mode() !== 'creative') return false;
    if (!unlocked(v.k)) { G.toast('🔒 ' + v.n + '은(는) 레벨 ' + v.lv + '에 열려요! 임무를 깨서 레벨을 올려요'); return false; }
    if (G.ui && G.ui.isCity && G.ui.isCity()) { G.toast('걸어 다닐 때 탈 수 있어요'); return false; }
    if (G.Balloon && G.Balloon.on()) G.Balloon.off(); // 🎈 열기구에서 갈아타기
    if (busy()) { G.toast('🚗 지금 하는 놀이를 끝내고 타요'); return false; }
    if (cur) off('', true);
    let wt = null; if (t === 2) { wt = waterNear(); if (!wt) { G.toast('🛶 배는 물가에서 탈 수 있어요! 호수나 강 옆으로 가요'); return false; } }
    if (P.crouch && !P.setCrouch(false)) { G.toast('위가 막혀서 탈 수 없어요'); return false; }
    prevFly = P.fly; P.fly = t === 5; P.vy = 0;
    if (wt) { P.x = wt[0] + 0.5; P.z = wt[2] + 0.5; P.y = wt[1] + 1.001; P.ground = true; }
    if (t === 3) { P.vy = 15; P.ground = false; }
    cur = t; P.veh = t; P.rideMul = v.mul; P.flyMul = v.fly || 1; P.boat = t === 2;
    head = P.yaw + Math.PI; spd = 0; airT = landT = 0; lx = P.x; lz = P.z; bank = 0; cd = v.camD * 0.5;
    document.body.classList.add('vriding'); $('bRide').classList.add('on'); G.ui && G.ui.syncMove && G.ui.syncMove();
    G.Snd && G.Snd.rideOn && G.Snd.rideOn(); G.FX && G.FX.pop && G.FX.pop(P.x, P.y + 1, P.z, 0xffe066, 14, 5);
    G.toast([, '🚗 부릉부릉! 조이스틱으로 달려요', '🛶 영차영차! 물 위를 달려요 (땅에 닿으면 내려요)', '🪂 두둥실~ 가고 싶은 쪽으로 날아요. [점프]를 누르고 있으면 올라가요', '🏎 번개 경주차 출발! 슈웅~', '🐉 아기 용 타고 훨훨! [위로]·[아래로]로 오르내려요'][t]);
    return true;
  }
  function off(msg, quiet) {
    if (!cur) return;
    const t = cur; cur = 0; P.veh = 0; P.rideMul = 1; P.flyMul = 1; P.boat = false;
    if (t === 5) { const w = W(); let near = false; for (let k = 0; k <= 3; k++) if (w.solid(Math.floor(P.x), Math.floor(P.y) - k, Math.floor(P.z))) near = true; P.fly = near ? false : true; }
    else P.fly = false;
    P.vy = Math.min(P.vy, 0);
    hideOthers('me', 0); document.body.classList.remove('vriding'); $('bRide').classList.remove('on'); G.ui && G.ui.syncMove && G.ui.syncMove();
    if (G.meModel) G.meModel.rotation.z = 0;
    if (dist >= 1 && G.Quest && G.Quest.ev) { G.Quest.ev('ride', Math.round(dist), V[t].k); } dist = 0;
    if (!quiet) { G.Snd && G.Snd.rideOff && G.Snd.rideOff(); G.toast(msg || V[t].i + ' ' + V[t].n + '에서 내렸어요' + (t === 5 && P.fly ? ' (날기는 켜 뒀어요)' : '')); }
  }
  R.riding = () => cur || (G.Balloon && G.Balloon.on() ? 6 : 0); // 🎈 열기구(balloon.js)를 탄 동안에도 블록을 안 건드려요
  R.off = () => off('', true);
  R.mount = mount;
  R.list = () => V.slice(1).map((v, i) => ({ id: i + 1, k: v.k, n: v.n, lv: v.lv, open: unlocked(v.k) }));
  R.noBuild = () => G.toastOnce && G.toastOnce('ridenb', '🚗 타는 동안엔 블록을 못 놓아요. [🚗]를 눌러 내려요', 3);

  // ---------- 움직임: player.js 를 감싸서 탈것마다 조금씩만 바꿔요 ----------
  const base = P.update;
  P.update = function (dt, inp) {
    if (!cur || P.zipRide) return base.call(P, dt, inp);
    let i2 = inp;
    if (cur === 3) { // 글라이더: 가만히 있어도 앞으로, 천천히 내려오고 [점프]로 조금씩 올라가요
      const l = Math.hypot(inp.f, inp.r);
      i2 = { f: l < 0.2 ? 1 : inp.f / l, r: l < 0.2 ? 0 : inp.r / l, jump: false, down: false };
    } else if (cur !== 5 && P.crouch) P.crouch = false;
    const v = 4.8 * (cur === 5 ? 1.6 * V[5].fly : V[cur].mul), n = Math.max(1, Math.ceil(v * dt / 0.45)); // 빠를 땐 여러 걸음으로 나눠서 벽을 뚫지 않게
    const sd = dt / n, gl = cur === 3 && airT > 0.5;
    for (let k = 0; k < n; k++) {
      if (gl) { if (inp.jump && P.y < W().SY + 8) P.vy = Math.min(2.6 + 24 * sd, P.vy + 40 * sd); else if (P.vy < -0.9 + 24 * sd) P.vy = -0.9 + 24 * sd; } // 중력만큼 미리 더해 줘서 화면이 느려도 똑같이 천천히 내려와요
      base.call(P, sd, i2);
    }
  };

  // ---------- 화면 ----------
  R.cam = function (cam) {
    if (!cur) return !!(G.Balloon && G.Balloon.cam(cam)); // 🎈 열기구 화면
    const v = V[cur], w = W(), ep = Math.max(-1.25, Math.min(0.45, P.pitch - 0.3)), cp = Math.cos(ep);
    const fx = -Math.sin(P.yaw) * cp, fy = Math.sin(ep), fz = -Math.cos(P.yaw) * cp, tx = P.x, ty = P.y + 1.55, tz = P.z;
    let d = v.camD;
    for (let s = 0.4; s <= v.camD + 0.3; s += 0.2) if (w.solid(Math.floor(tx - fx * s), Math.floor(ty - fy * s), Math.floor(tz - fz * s))) { d = Math.max(0.5, s - 0.45); break; }
    cd = d < cd ? d : cd + (d - cd) * 0.1;
    cam.position.set(tx - fx * cd, ty - fy * cd, tz - fz * cd); cam.rotation.set(ep, P.yaw, 0);
    return true;
  };

  R.init = function (sc) {
    scene = sc; K = G.Carnival.kit;
    const br = $('bRide'), box = $('rideBox'), list = $('rideList'); if (!br) return;
    const draw = () => { list.innerHTML = V.slice(1).map((v, i) => { const op = unlocked(v.k); return `<button data-v="${i + 1}" class="${op ? (cur === i + 1 ? 'on' : '') : 'lock'}"><i>${op ? v.i : '🔒'}</i><span>${v.n}<small>${op ? v.d : '레벨 ' + v.lv + '에 열려요'}</small></span></button>`; }).join(''); };
    br.addEventListener('click', e => { e.stopPropagation(); if (cur) { off(); box.hidden = true; return; } if (G.Balloon && G.Balloon.on()) { G.Balloon.off(true); box.hidden = true; return; } box.hidden = !box.hidden; if (!box.hidden) { draw(); if (document.exitPointerLock) document.exitPointerLock(); } });
    $('rideClose').addEventListener('click', e => { e.stopPropagation(); box.hidden = true; });
    box.addEventListener('pointerdown', e => e.stopPropagation());
    list.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (mount(+b.dataset.v)) box.hidden = true; });
  };

  R.update = function (dt, o) {
    if (!scene) return;
    const w = W(), creative = w.mode === 'creative'; lit = Math.min(1, (o.L || 1) + 0.2);
    if (cur && (!creative || busy())) off('', !creative);
    if (cur && cur !== 5 && P.fly) off('날기를 켜서 탈것에서 내렸어요');
    if (cur === 5 && !P.fly) off();
    if (cur) {
      const v = V[cur], dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz); lx = P.x; lz = P.z;
      if (dt > 0) {
        if (d < 4) { dist += d; ph += d; }
        const sp = d / dt; spd += (Math.min(1, sp / (4.8 * (v.fly ? 1.6 * v.fly : v.mul) * 0.8)) - spd) * Math.min(1, dt * 6);
        const h0 = head; if (d > 0.012) head = turnTo(head, Math.atan2(dx, dz), Math.min(1, dt * 9));
        bank += (Math.max(-0.5, Math.min(0.5, Math.atan2(Math.sin(head - h0), Math.cos(head - h0)) / dt * 0.12)) - bank) * Math.min(1, dt * 5);
        airT += dt;
        if (cur === 3 && P.ground && airT > 0.7) off('🪂 사뿐! 땅에 내렸어요');
        else if (cur === 2) { if (P.ground && !onWater()) { landT += dt; if (landT > 0.35) off('🛶 땅에 닿아서 배에서 내렸어요'); } else landT = 0; }
        qT += dt; if (qT >= 1) { qT = 0; if (dist >= 1 && G.Quest && G.Quest.ev) { const n = Math.floor(dist); dist -= n; G.Quest.ev('ride', n, v.k); } }
        sndT -= dt; if (sndT <= 0 && G.Snd && spd > 0.15) {
          if (cur === 1 || cur === 4) { sndT = cur === 4 ? 0.13 : 0.19; G.Snd.vroom && G.Snd.vroom(cur === 4); }
          else if (cur === 2) { sndT = 0.75; G.Snd.paddle && G.Snd.paddle(); }
          else if (cur === 3) { sndT = 1.3; G.Snd.whoosh && G.Snd.whoosh(); }
          else { sndT = 0.9; G.Snd.flap && G.Snd.flap(); }
        }
      }
    }
    if (cur) {
      const v = V[cur], m = body('me', cur), u = m.material.userData.u; hideOthers('me', cur);
      m.visible = true; m.scale.setScalar(v.sc); m.position.set(P.x, P.y + v.yo, P.z); m.rotation.set(cur === 3 ? -0.08 - spd * 0.06 : cur === 5 ? -P.vy * 0.03 : 0, head, cur === 3 || cur === 5 ? -bank : cur === 2 ? -bank * 0.4 : 0);
      u.uPh.value = ph; u.uSp.value = spd; m.material.color.setScalar(Math.max(0.5, lit));
      const me = G.meModel; if (me) { me.visible = true; me.position.set(P.x, P.y + v.seat, P.z); me.rotation.y = head; me.rotation.z = cur === 3 || cur === 5 ? -bank : 0; }
    }
    // 형제 탈것
    const peers = G.Net && G.Net.peers || {};
    for (const who in peers) {
      const p = peers[who], t = creative && p.online && p.mesh && p.mesh.visible ? ((p.veh | 0) > 5 ? 0 : Math.max(0, p.veh | 0)) : 0 /* 6 = 🎈 열기구(balloon.js 가 그려요) */, own = 'p' + who;
      hideOthers(own, t); if (!t) { if (peerSt[who]) peerSt[who].t = 0; continue; }
      const s = peerSt[who] || (peerSt[who] = { h: p.yaw + Math.PI, x: p.x, z: p.z, sp: 0, ph: 0, t: 0 });
      if (s.t !== t) { s.t = t; s.x = p.x; s.z = p.z; s.h = p.yaw + Math.PI; }
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); s.x = p.x; s.z = p.z;
      if (dt > 0) { if (d < 4) s.ph += d; if (d > 0.012) s.h = turnTo(s.h, Math.atan2(dx, dz), Math.min(1, dt * 9)); s.sp += (Math.min(1, d / dt / 9) - s.sp) * Math.min(1, dt * 6); }
      const v = V[t], m = body(own, t), u = m.material.userData.u;
      m.visible = true; m.scale.setScalar(v.sc); m.position.set(p.x, p.y + v.yo, p.z); m.rotation.set(0, s.h, 0); u.uPh.value = s.ph; u.uSp.value = s.sp; m.material.color.setScalar(Math.max(0.5, lit));
      p.mesh.position.y = p.y + v.seat; p.mesh.rotation.y = s.h;
    }
  };
  R._m = () => ({ cur, meshes, head, spd, V });
})(window.G);
