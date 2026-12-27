// J-City — 12/27 창조 세상 바깥 풍경 장식 + 전쟁 신호수
//   · 🦅 바위산 꼭대기 독수리 둥지(아기 독수리 둘이 입 벌려 짹짹, 엄마 독수리가 빙빙 돌다 둥지에 내려앉아 먹이 — 창조 세상 북쪽 숲과 바위산, 낮)
//   · 🌈 하늘섬 폭포 아래 물보라 무지개(물안개 몽글·물방울 톡톡·거품 고리) + 비눗방울을 탄 꼬마 물고기 엘리베이터가 폭포 옆을 오르내려요 (창조 세상 낮)
//   · 💎 수정 동굴 입구 반짝 수정 덩어리(골짜기 양쪽 벽·입구 위 왕관, 밤엔 더 환하게) + 빛 꼬리를 그리며 8자로 나는 수정 박쥐 (창조 세상)
//   · 🚩 전쟁 세상 성 모서리 위 꼬마 깃발 신호수(명령이 바뀌면 두 깃발을 휙휙 흔들고, 명령마다 깃발 색과 팔 모양이 달라요)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만 그려요, 땅·성 명령은 읽기만).
// 그리기 호출: 둥지 1 · 폭포 1 · 동굴 1 · 신호수 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const P = G.Peak = {};
  let K, eyrie, falls, cave, signal, key = '', eyT = 0, faT = 0, wallT = 0, fallList = null, caveSpot = null;
  const ey = { on: false, x: 0, y: 0, z: 0 }, fa = { on: false, x: 0, y: 0, z: 0, h: 10 }, cv = { on: false, x: 0, y: 0, z: 0 };
  const uH = { value: 10 }, uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uOrd = { value: new THREE.Vector2() }, uChg = { value: new THREE.Vector2(99, 99) };
  const SQ = [new THREE.Vector3(), new THREE.Vector3()], lastOrd = ['', ''], chgAt = [-99, -99];
  const ORD = { advance: 0, charge: 1, retreat: 2, hill: 3, flag: 4 };
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];

  P.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, YB = 0xffb52a;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const tri = (v, c, a) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return { g, c, a }; };

    // ---------- 🦅 독수리 둥지 (둥지 한가운데가 0, 엄마는 +x 쪽 둥지 가에 내려앉아요) ----------
    const e = [];
    for (const [x, y, z, sx, sy, sz, ry, c] of [[0, -0.8, 0, 2.4, 1.6, 2.2, 0.3, 0x8a8a90], [0.3, -1.9, 0.2, 3.2, 1.2, 3.0, 0.9, 0x7a7a80], [-0.9, -0.5, 0.6, 0.9, 1.4, 0.9, 0.5, 0x9a9aa0], [1.0, -0.9, -0.7, 1.0, 1.2, 1.1, 1.2, 0x6e6e74]]) e.push(bx(sx, sy, sz, x, y, z, c, null, 0, ry, 0)); // 뾰족 바위 받침
    for (let j = 0; j < 5; j++) e.push(sph(0.25, Math.cos(j * 1.3) * 1.2, -0.05, Math.sin(j * 1.3) * 1.1, 1.2, 0.5, 1, j % 2 ? 0x5aa83a : 0x7ac84a, null, 6, 4)); // 바위 위 이끼
    e.push({ g: new THREE.TorusGeometry(0.78, 0.3, 5, 14), m: mtx(0, 0.24, 0, Math.PI / 2, 0, 0), c: 0x8a5a2a }, cyl(0.75, 0.55, 0.22, 0, 0.12, 0, 0x5a3818, null, 12));
    for (let j = 0; j < 12; j++) { const a = j * 0.5236 + (j % 3) * 0.2, r0 = 0.55, r1 = 1.15 + (j % 4) * 0.08, y0 = 0.15 + (j % 2) * 0.15; e.push(beam([Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a + 0.5) * r1, y0 + 0.12 + (j % 3) * 0.06, Math.sin(a + 0.5) * r1], 0.045, j % 2 ? 0x9a6a3a : 0x7a4a22)); } // 삐죽 나뭇가지
    e.push(sph(0.08, -0.3, 0.32, 0.45, 1, 0.8, 1.3, 0xf4f0e0, null, 6, 4)); // 알 하나 (아직 안 깬 막내)
    for (let k = 1; k <= 2; k++) { const z = k === 1 ? -0.24 : 0.24, A = { aCk: k }, Hd = { aCk: k, aHd: 1 };
      e.push(sph(0.2, 0, 0.42, z, 1, 1.15, 1, 0xf2ece4, A, 9, 6), sph(0.1, -0.12, 0.6, z, 1, 1, 1, 0xfaf6f0, A, 5, 4)); // 솜털 몸
      for (const s of [-1, 1]) e.push(sph(0.07, -0.02, 0.45, z + s * 0.19, 1.4, 0.9, 0.5, 0xe0d4c4, { aCk: k, aFl: s }, 5, 4)); // 꼬마 날개 파닥
      e.push(sph(0.15, 0.04, 0.72, z, 1, 1, 1, 0xf8f4ee, Hd, 9, 6), sph(0.05, 0.0, 0.88, z, 1, 1.4, 1, WH, Hd, 4, 3)); // 머리 + 삐죽 솜털
      for (const s of [-1, 1]) e.push(sph(0.03, 0.15, 0.77, z + s * 0.065, 1, 1.2, 0.7, BK, Hd, 4, 3), sph(0.012, 0.175, 0.79, z + s * 0.06, 1, 1, 1, WH, Object.assign({ aGl: 1 }, Hd), 3, 2)); // 눈 + 반짝
      e.push(cone(0.055, 0.13, 0.21, 0.73, z, YB, Hd, 0, 0, -1.5708, 5), cone(0.045, 0.1, 0.2, 0.69, z, 0xff8a2a, { aCk: k, aHd: 1, aBk: 1 }, 0, 0, -1.5708, 5)); // 노란 부리 위·아래(쩍 벌려요)
      for (let j = 0; j < 2; j++) e.push(cone(0.05, 0.1, 0, 0, 0, j ? 0xffe05a : 0x9af0ff, { aNt: k + j * 2, aGl: 1.8 }, 0, 0, 0, 4)); } // 짹짹 반짝
    { const M = { aMm: 1 }, Hm = { aMm: 1, aHm: 1 }, BRN = 0x6a3e1e;
      e.push(sph(0.34, 0, 0.5, 0, 1.45, 0.82, 0.9, BRN, M, 10, 7), sph(0.2, 0.15, 0.46, 0, 1.2, 0.8, 0.85, 0x8a5a32, M, 8, 5)); // 몸
      e.push(sph(0.22, 0.46, 0.72, 0, 1.05, 0.95, 0.9, WH, Hm, 10, 7), cone(0.07, 0.2, 0.7, 0.68, 0, YB, Hm, 0, 0, -1.5708, 6), sph(0.04, 0.78, 0.64, 0, 1, 1, 1, YB, Hm, 4, 3)); // 하얀 머리 · 부리
      for (const s of [-1, 1]) e.push(sph(0.035, 0.6, 0.78, s * 0.11, 1, 1, 0.7, BK, Hm, 4, 3), bx(0.08, 0.02, 0.05, 0.6, 0.83, s * 0.11, 0x3a2a1a, Hm, 0, 0, -0.35)); // 눈 · 씩씩한 눈썹
      e.push(bx(0.42, 0.06, 0.34, -0.62, 0.48, 0, WH, M), bx(0.16, 0.05, 0.44, -0.86, 0.48, 0, WH, M)); // 하얀 꼬리
      for (const s of [-1, 1]) e.push(cyl(0.035, 0.035, 0.2, 0.05, 0.12, s * 0.13, YB, M, 5), bx(0.14, 0.03, 0.12, 0.1, 0.02, s * 0.13, YB, M)); // 다리 · 발
      for (const s of [-1, 1]) { const W = { aMm: 1, aWg: s };
        e.push(bx(0.6, 0.05, 1.0, -0.05, 0.56, s * 0.58, BRN, W), bx(0.48, 0.045, 0.55, -0.15, 0.56, s * 1.3, 0x4a2a12, W));
        for (let j = 0; j < 4; j++) e.push(bx(0.12, 0.04, 0.34, -0.32 - j * 0.1, 0.56, s * (1.55 + j * 0.03), 0x3a2010, W)); } // 날개 + 끝 깃털
      e.push(cyl(0.025, 0.025, 0.3, 0.82, 0.62, 0, 0xff9aa8, { aMm: 1, aHm: 1, aFd: 1 }, 5)); // 부리에 문 먹이(분홍 지렁이)
    }
    const em = animLambert('eyrie', `attribute float aGl, aCk, aHd, aFl, aBk, aNt, aMm, aHm, aWg, aFd; varying float vGl; ${ROT} ${HEAD}`, 'vGl = aGl;', `
        float H = 18.0, u = fract(uTime / H), RC = 6.5;
        float sit = step(0.74, u) * step(u, 0.94), fl;
        vec3 ps; vec2 d;
        if (u < 0.62) { float an = u / 0.62 * 12.566; ps = vec3(cos(an) * RC, 4.6 + sin(an * 1.5) * 0.6, sin(an) * RC); d = vec2(-sin(an), cos(an)); fl = 0.18 * sin(uTime * 2.4) + 0.35 * step(0.8, fract(uTime / 5.0)) * sin(uTime * 11.0); }
        else if (u < 0.74) { float t = smoothstep(0.62, 0.74, u); ps = mix(vec3(RC, 4.6, 0.0), vec3(1.05, 0.38, 0.0), t) + vec3(0.0, sin(t * 3.1416) * 1.2, sin(t * 3.1416) * 2.2); d = normalize(mix(vec2(0.0, 1.0), vec2(-1.0, 0.0), smoothstep(0.62, 0.69, u))); fl = 0.55 * sin(uTime * 12.0) + 0.3; }
        else if (u < 0.94) { ps = vec3(1.05, 0.38, 0.0); d = vec2(-1.0, 0.0); fl = 0.0; }
        else { float t = smoothstep(0.94, 1.0, u); ps = mix(vec3(1.05, 0.38, 0.0), vec3(RC, 4.6, 0.0), t) + vec3(0.0, sin(t * 3.1416) * 0.8, 0.0); float th = mix(3.1416, 1.5708, t); d = vec2(cos(th), sin(th)); fl = 0.6 * sin(uTime * 13.0) + 0.3; }
        if (aMm > 0.5) {
          if (aWg != 0.0) { transformed.z *= mix(1.0, 0.32, sit); transformed.y -= sit * 0.04; vec2 q = rot(vec2(transformed.z, transformed.y - 0.56), fl * aWg); transformed.z = q.x; transformed.y = q.y + 0.56; }
          if (aHm > 0.5 && sit > 0.5) { float pk = max(0.0, sin(uTime * 4.0)); transformed.x += pk * 0.12; transformed.y -= pk * 0.2; }
          if (aFd > 0.5) { transformed.x += sin(uTime * 9.0 + transformed.y * 20.0) * 0.02; transformed *= 1.0 - step(0.86, u) * step(u, 0.96); }
          transformed = head(transformed, d) + ps;
        }
        if (aCk > 0.5) { float ph = aCk * 1.7, beg = 0.4 + 0.6 * step(0.45, fract(uTime * 0.3 + aCk * 0.37)); beg = max(beg, sit);
          float bob = abs(sin(uTime * 7.0 + ph)) * 0.05 * beg;
          if (aHd > 0.5) { transformed.y += beg * 0.1 + bob; transformed.x += sit * 0.08;
            if (aBk > 0.5) { float op = step(0.0, sin(uTime * (10.0 + sit * 6.0) + ph)) * beg; transformed.y -= op * 0.06; transformed.x -= op * 0.015; } }
          else transformed.y += bob * 0.4;
          if (aFl != 0.0) { vec2 q = rot(vec2(transformed.z - (aCk < 1.5 ? -0.24 : 0.24), transformed.y - 0.5), aFl * beg * (0.3 + 0.5 * abs(sin(uTime * 14.0 + ph)))); transformed.z = q.x + (aCk < 1.5 ? -0.24 : 0.24); transformed.y = q.y + 0.5; } }
        if (aNt > 0.5) { float k = mod(aNt - 1.0, 2.0), z = k < 0.5 ? -0.24 : 0.24, ag = fract(uTime * 0.8 + aNt * 0.29);
          transformed.xy = rot(transformed.xy, uTime * 3.0); transformed *= (1.0 - ag) * 1.4 * step(0.5, fract(uTime * 0.3 + aNt * 0.41));
          transformed += vec3(0.3 + ag * 0.3, 0.9 + ag * 0.7, z + sin(ag * 6.0 + aNt) * 0.2); }`, GLOW, THREE.DoubleSide);
    eyrie = new THREE.Mesh(merge(e, ['aGl', 'aCk', 'aHd', 'aFl', 'aBk', 'aNt', 'aMm', 'aHm', 'aWg', 'aFd']), em); eyrie.frustumCulled = false; eyrie.visible = false; scene.add(eyrie);

    // ---------- 🌈 하늘섬 폭포 물보라 무지개 + 물고기 엘리베이터 (폭포 물기둥 아래가 0, +z 는 나를 보는 쪽) ----------
    const f = [];
    for (let i = 0; i < 7; i++) f.push({ g: new THREE.TorusGeometry(3.0 + i * 0.2, 0.1, 4, 28, Math.PI), m: mtx(0, -0.3, 1.6), c: RB[6 - i], a: { aRb: 1, aGl: 1.1 } }); // 바깥이 빨강
    for (let j = 0; j < 7; j++) f.push(cone(0.09, 0.22, 0, 0, 0, [0xffffff, 0xfff0a0, 0xbff4ff][j % 3], { aSp: j + 1, aGl: 2.2 }, 0, 0, 0, 4)); // 무지개 위 반짝
    for (let j = 0; j < 16; j++) f.push(sph(0.34, 0, 0, 0, 1, 0.8, 1, 0xf4fbff, { aMs: j + 1, aGl: 0.7 }, 7, 5)); // 물안개 몽글
    for (let j = 0; j < 12; j++) f.push(sph(0.07, 0, 0, 0, 1, 1.2, 1, 0xcff0ff, { aDp: j + 1, aGl: 1.2 }, 4, 3)); // 튀는 물방울
    for (let j = 0; j < 2; j++) f.push({ g: new THREE.TorusGeometry(0.9, 0.07, 3, 18), m: mtx(0, 0.08, 0, Math.PI / 2, 0, 0), c: 0xeaf8ff, a: { aRg: j + 1, aGl: 0.9 } }); // 거품 고리
    for (let k = 1; k <= 3; k++) { const A = { aFs: k }, c = [0xff8a3a, 0xff7ab8, 0xffd23a][k - 1];
      f.push({ g: new THREE.TorusGeometry(0.36, 0.035, 4, 16), m: mtx(0, 0, 0), c: 0xbfeaff, a: { aFs: k, aGl: 1.2 } }, sph(0.07, 0.2, 0.2, 0.02, 1, 1, 1, WH, { aFs: k, aGl: 1.6 }, 4, 3)); // 비눗방울 테 + 반짝
      f.push(sph(0.16, 0, 0, 0, 1.35, 0.95, 0.7, c, A, 8, 5), cone(0.11, 0.16, -0.25, 0, 0, c, { aFs: k, aTl: 1 }, 0, 0, 1.5708, 4), cone(0.05, 0.1, 0, 0.15, 0, c, A, 0, 0, 0, 4)); // 몸 · 꼬리 · 등지느러미
      f.push(sph(0.035, 0.12, 0.04, 0.09, 1, 1, 0.6, BK, A, 4, 3), sph(0.03, 0.15, -0.04, 0.1, 1.2, 0.5, 0.5, 0xd84a6a, A, 4, 3)); } // 눈 · 웃는 입
    const fm = withU(animLambert('skyfall', `uniform float uH; attribute float aGl, aRb, aSp, aMs, aDp, aRg, aFs, aTl; varying float vGl; ${ROT}`, 'vGl = aGl; if (aRb > 0.5) vGl += 0.25 * sin(uTime * 1.5 + position.x * 0.8);', `
        if (aRb > 0.5) { float br = 0.92 + 0.08 * sin(uTime * 0.9); transformed.xy *= br; }
        if (aSp > 0.5) { float an = 0.25 + aSp * 0.38, tw = max(0.0, sin(uTime * 2.6 + aSp * 1.9)); transformed.xy = rot(transformed.xy, uTime * 2.0); transformed *= tw * 1.4; transformed += vec3(cos(an) * 3.6, sin(an) * 3.6 - 0.3, 1.7); }
        if (aMs > 0.5) { float ph = fract(uTime * 0.32 + aMs * 0.0625), an = aMs * 2.4 + uTime * 0.25, r = 0.5 + ph * 1.8; transformed *= (0.6 + ph * 1.5) * sin(ph * 3.1416); transformed += vec3(cos(an) * r, 0.1 + ph * 2.4, sin(an) * r); }
        if (aDp > 0.5) { float ph = fract(uTime * 0.9 + aDp * 0.083), an = aDp * 0.52 + floor(uTime * 0.9 + aDp * 0.083) * 1.3, r = 0.35 + ph * 1.7; transformed *= 1.0 - ph * 0.6; transformed += vec3(cos(an) * r, 0.15 + ph * 2.0 - ph * ph * 2.4, sin(an) * r); }
        if (aRg > 0.5) { float ag = fract(uTime * 0.5 + (aRg - 1.0) * 0.5); transformed.xz *= 0.7 + ag * 1.6; vGl *= 1.0 - ag; }
        if (aFs > 0.5) { float ph = fract(uTime / 14.0 + aFs / 3.0), up = step(ph, 0.5), t = up > 0.5 ? ph * 2.0 : (ph - 0.5) * 2.0;
          float y = up > 0.5 ? mix(0.5, uH - 0.6, smoothstep(0.0, 1.0, t)) : mix(uH - 0.6, 0.5, smoothstep(0.0, 1.0, t));
          if (aTl > 0.5) transformed.z += sin(uTime * 12.0 + aFs) * 0.06 * (transformed.x + 0.17);
          if (up < 0.5) transformed.x = -transformed.x; // 내려갈 땐 반대쪽을 봐요
          float pop = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.94, 1.0, t));
          transformed *= pop * (1.0 + 0.06 * sin(uTime * 5.0 + aFs));
          transformed += vec3(up > 0.5 ? 0.95 : -0.95, y + sin(uTime * 2.0 + aFs) * 0.08, 0.55); }`, GLOW, THREE.DoubleSide), { uH });
    falls = new THREE.Mesh(merge(f, ['aGl', 'aRb', 'aSp', 'aMs', 'aDp', 'aRg', 'aFs', 'aTl']), fm); falls.frustumCulled = false; falls.visible = false; scene.add(falls);

    // ---------- 💎 수정 동굴 입구 (동굴 입구 앞 골짜기 바닥이 0, 골짜기는 +z 로 뻗어요) ----------
    const c = [], CC = [0x7af0ff, 0xff8ad8, 0xb88aff, 0x9affc8];
    const crys = (x, y, z, s, ph, tilt, n) => { for (let j = 0; j < n; j++) { const a = j * 2.1 + ph, h = s * (0.9 + (j % 3) * 0.35), col = CC[(j + Math.round(ph * 3)) % 4], A = { aCr: ph + j * 0.4, aGl: 1 }, rx = Math.cos(a) * 0.45 + tilt[0], rz = Math.sin(a) * 0.45 + tilt[1];
      c.push({ g: new THREE.CylinderGeometry(0, s * 0.22, h, 5), m: mtx(x + Math.sin(a) * s * 0.15, y + h * 0.45, z + Math.cos(a) * s * 0.15, rx, 0, rz), c: col, a: A }, { g: new THREE.CylinderGeometry(s * 0.22, s * 0.12, s * 0.2, 5), m: mtx(x + Math.sin(a) * s * 0.15, y + 0.02, z + Math.cos(a) * s * 0.15, rx, 0, rz), c: col, a: A }); } };
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) crys(s * 1.3, j % 2 ? 0.8 : -0.05, 0.9 + j * 2.6 + (s > 0 ? 1.1 : 0), 1.0 + (j % 2) * 0.3, j * 1.3 + (s > 0 ? 0.7 : 0), [0, -s * 0.5], 3);
    for (let j = 0; j < 5; j++) crys(-1.6 + j * 0.8, 2.25 + (j === 2 ? 0.2 : 0), 0.15, j === 2 ? 1.5 : 1.0, j * 0.9, [0.35, 0], 2); // 입구 위 수정 왕관
    for (let j = 0; j < 14; j++) c.push(cone(0.05, 0.12, 0, 0, 0, CC[j % 4], { aSk: j + 1, aGl: 2.4 }, 0, 0, 0, 4)); // 둥실 반짝 가루
    for (let b = 1; b <= 5; b++) { const A = { aBt: b }, body = [0x8a5ad8, 0x5a8ad8, 0xd85aa8, 0x6ab8c8, 0xa87ae8][b - 1];
      c.push(sph(0.15, 0, 0, 0, 1.15, 1, 1, body, Object.assign({ aGl: 0.5 }, A), 8, 6), sph(0.08, 0.06, -0.06, 0, 1, 0.9, 1.2, 0xe8d8ff, A, 6, 4)); // 몸 · 배
      for (const s of [-1, 1]) { c.push(cone(0.06, 0.16, -0.02, 0.17, s * 0.08, body, A, 0, 0, 0, 4), sph(0.035, 0.13, 0.04, s * 0.06, 0.6, 1, 1, 0xfff07a, { aBt: b, aGl: 2.6 }, 4, 3)); // 귀 · 빛나는 눈
        c.push(tri([0.08, 0.02, s * 0.08, -0.12, 0.02, s * 0.1, 0.02, 0.0, s * 0.5], body, { aBt: b, aWg: s }), tri([-0.12, 0.02, s * 0.1, -0.18, 0.0, s * 0.42, 0.02, 0.0, s * 0.5], 0x4a3a7a, { aBt: b, aWg: s })); } // 날개막
      c.push(sph(0.03, 0.15, -0.04, 0, 1, 0.6, 2, WH, A, 4, 3)); // 송곳니 웃음
      for (let t = 1; t <= 3; t++) c.push(cone(0.04, 0.1, 0, 0, 0, CC[(b + t) % 4], { aBt: b, aTr: t, aGl: 2.4 }, 0, 0, 0, 4)); } // 빛 꼬리
    const cm = animLambert('crystalcave', `attribute float aGl, aCr, aSk, aBt, aWg, aTr; varying float vGl; ${ROT} ${HEAD}
      vec3 batP(float b, float t){ float ph = t * 0.55 + b * 1.2566; return vec3(sin(ph) * (1.2 + b * 0.25), 3.2 + sin(ph * 1.7 + b) * 0.8 + b * 0.2, 4.0 + sin(ph * 2.0) * 2.6); }`,
      'vGl = aGl; if (aCr > 0.0) vGl = 0.7 + 0.45 * sin(uTime * 1.8 + aCr * 2.3) + uNight * 1.1;', `
        if (aSk > 0.5) { float ph = fract(uTime * 0.12 + aSk * 0.071), sx = sin(aSk * 7.3) * 1.2, sz = 0.6 + fract(aSk * 0.37) * 8.0; transformed.xy = rot(transformed.xy, uTime * 2.0 + aSk); transformed *= sin(ph * 3.1416) * (0.7 + 0.5 * sin(uTime * 4.0 + aSk)); transformed += vec3(sx + sin(uTime * 0.7 + aSk) * 0.3, ph * 3.2, sz); }
        if (aBt > 0.5) {
          if (aTr > 0.5) { transformed.xy = rot(transformed.xy, uTime * 3.0 + aTr); transformed *= 1.0 - aTr * 0.22; transformed += batP(aBt, uTime - aTr * 0.16); }
          else { vec3 p0 = batP(aBt, uTime), p1 = batP(aBt, uTime + 0.05); vec2 d = normalize(p1.xz - p0.xz + vec2(0.0001, 0.0));
            if (aWg != 0.0) { vec2 q = rot(vec2(transformed.z, transformed.y), sin(uTime * 16.0 + aBt) * 0.75 * aWg); transformed.z = q.x; transformed.y = q.y; }
            transformed = head(transformed * 1.5, d) + p0 + vec3(0.0, sin(uTime * 16.0 + aBt) * 0.04, 0.0); } }`, GLOW, THREE.DoubleSide);
    cave = new THREE.Mesh(merge(c, ['aGl', 'aCr', 'aSk', 'aBt', 'aWg', 'aTr']), cm); cave.frustumCulled = false; cave.visible = false; scene.add(cave);

    // ---------- 🚩 전쟁 깃발 신호수 (양쪽 성, 적 쪽이 +x · 2번 편은 셰이더가 반 바퀴 돌려요) ----------
    const g = [], SK = 0xffd8b0;
    for (let sd = 1; sd <= 2; sd++) { const A = { aSd: sd }, T = { aSd: sd, aTm: 1 };
      for (const s of [-1, 1]) g.push(bx(0.13, 0.36, 0.13, 0, 0.18, s * 0.1, 0x5a4a3a, A), bx(0.17, 0.07, 0.15, 0.03, 0.03, s * 0.1, 0x3a2a1a, A)); // 다리 · 신발
      g.push(bx(0.3, 0.42, 0.4, 0, 0.58, 0, 0x888888, T), bx(0.31, 0.08, 0.41, 0, 0.42, 0, 0x6a4a2a, A), bx(0.05, 0.05, 0.05, 0.16, 0.42, 0, GD, A)); // 편 색 옷 · 허리띠
      g.push(sph(0.2, 0, 0.98, 0, 1, 1, 1, SK, A, 10, 7), sph(0.205, 0, 1.03, 0, 1, 0.72, 1, 0x888888, T, 10, 7), cone(0.04, 0.16, -0.02, 1.27, 0, 0xffe05a, A, 0, 0, 0, 5)); // 얼굴 · 편 색 모자 · 꼭지
      for (const s of [-1, 1]) g.push(sph(0.03, 0.18, 1.0, s * 0.07, 0.6, 1.2, 1, BK, A, 4, 3), sph(0.04, 0.17, 0.93, s * 0.12, 0.5, 0.7, 1, 0xff9aa8, A, 4, 3)); // 눈 · 볼
      g.push(bx(0.02, 0.025, 0.08, 0.2, 0.9, 0, 0xc84a4a, { aSd: sd, aMo: 1 })); // 입 (깃발 흔들 땐 크게 "와!")
      for (const s of [-1, 1]) { const R = { aSd: sd, aAm: s };
        g.push(beam([0, 0.78, s * 0.24], [0.04, 0.42, s * 0.26], 0.09, 0x888888, { aSd: sd, aAm: s, aTm: 1 }), sph(0.055, 0.05, 0.4, s * 0.26, 1, 1, 1, SK, R, 5, 4)); // 팔 · 손
        g.push(beam([0.05, 0.62, s * 0.26], [0.05, -0.15, s * 0.26], 0.03, 0xd8c8a0, R), sph(0.035, 0.05, -0.17, s * 0.26, 1, 1, 1, GD, R, 4, 3)); // 깃대 (손 위로 길게, 아래로 짧게 → 위로 들면 깃발이 높이)
        g.push(bx(0.02, 0.4, 0.5, 0.05, 0.04, s * 0.26 + s * 0.25, 0xffffff, { aSd: sd, aAm: s, aFg: 1, aGl: 0.3 })); } // 깃발 (색은 명령 따라)
      for (let j = 0; j < 6; j++) g.push(cone(0.05, 0.13, 0, 0, 0, RB[j], { aSd: sd, aSt: j + 1, aGl: 2.2 }, 0, 0, 0, 4)); } // 명령 바뀔 때 반짝
    const sm = withU(animLambert('signalman', `uniform vec3 uQ0, uQ1; uniform vec2 uOrd, uChg; attribute float aGl, aSd, aTm, aMo, aAm, aFg, aSt; varying float vGl; ${ROT}
      vec3 ordC(float o){ return o < 0.5 ? vec3(0.23, 0.85, 0.42) : o < 1.5 ? vec3(1.0, 0.24, 0.24) : o < 2.5 ? vec3(1.0, 0.85, 0.2) : o < 3.5 ? vec3(1.0, 0.55, 0.15) : vec3(0.7, 0.36, 1.0); }
      float armA(float o, float s){ // 팔을 아래에서부터 들어 올린 각도 (s: -1 왼팔 1 오른팔)
        if (o < 0.5) return s > 0.0 ? 2.4 : 0.35;        // 전진: 오른팔 위로 비스듬히
        if (o < 1.5) return 2.75;                         // 돌격: 두 팔 번쩍 V
        if (o < 2.5) return 0.75;                         // 후퇴: 두 팔 아래로 벌려
        if (o < 3.5) return s > 0.0 ? 2.9 : 1.57;         // 언덕: 오른팔 위, 왼팔 옆
        return 1.57; }                                    // 깃발: 두 팔 옆으로 쭉`,
      `vGl = aGl; float odc = aSd < 1.5 ? uOrd.x : uOrd.y; if (aTm > 0.5) vColor = aSd < 1.5 ? vec3(0.25, 0.45, 1.0) : vec3(1.0, 0.3, 0.3); if (aFg > 0.5) vColor = ordC(odc); if (aSt > 0.5) vColor = mix(vColor, ordC(odc), 0.5);`, `
        float od = aSd < 1.5 ? uOrd.x : uOrd.y, ch = aSd < 1.5 ? uChg.x : uChg.y, wave = 1.0 - smoothstep(2.6, 3.2, ch);
        if (aAm != 0.0) { float a = mix(armA(od, aAm) + 0.06 * sin(uTime * 2.0 + aAm), 2.5 + 0.55 * sin(uTime * 11.0 + aAm * 1.6), wave);
          if (aFg > 0.5) { float k = transformed.z - (aAm * 0.26); transformed.x += sin(uTime * 9.0 + k * 9.0) * 0.06 * abs(k) * 2.0; }
          vec2 q = rot(vec2(transformed.z - aAm * 0.26, transformed.y - 0.76), a * aAm); transformed.z = q.x + aAm * 0.26; transformed.y = q.y + 0.76; }
        if (aMo > 0.5) transformed.y += (transformed.y - 0.9) * wave * 3.0;
        float hop = wave * abs(sin(uTime * 9.0)) * 0.12; transformed.y += hop;
        if (aSt > 0.5) { float ag = clamp(ch / 1.4, 0.0, 1.0), an = aSt * 1.047 + ag * 1.5; transformed.xy = rot(transformed.xy, uTime * 4.0); transformed *= (1.0 - ag) * 1.6 * step(ch, 1.4); transformed += vec3(0.1, 1.5 + ag * 0.5, 0.0) + vec3(0.0, sin(an), cos(an)) * (0.3 + ag * 0.9); }
        if (aSd > 1.5) { transformed.xz = -transformed.xz; transformed += uQ1; } else transformed += uQ0;`, GLOW, THREE.DoubleSide), { uQ0, uQ1, uOrd, uChg });
    signal = new THREE.Mesh(merge(g, ['aGl', 'aSd', 'aTm', 'aMo', 'aAm', 'aFg', 'aSt']), sm); signal.frustumCulled = false; signal.visible = false; scene.add(signal);
  };

  // 🦅 바위산 꼭대기 찾기: 둘레에서 가장 높은 돌 꼭대기 (둘레 네 칸도 거의 같은 높이)
  function findPeak(me) {
    const w = G.W, B = w.B; let best = null, bh = 16;
    for (let r = 8; r <= 40; r += 4) for (let k = 0; k < 24; k++) { const a = k * 0.2618 + r * 0.1, x = Math.floor(me.x + Math.cos(a) * r), z = Math.floor(me.z + Math.sin(a) * r);
      if (x < 3 || z < 3 || x >= w.SX - 3 || z >= w.SZ - 3) continue; const g = w.topSolid(x, z), b = w.get(x, g, z);
      if ((b !== B.STONE && b !== B.COBBLE) || w.get(x, g + 1, z) || g <= bh) continue;
      let ok = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = w.topSolid(x + dx, z + dz); if (h <= g && h >= g - 1) ok++; } if (ok < 3) continue;
      bh = g; best = [x + 0.5, g + 1, z + 0.5]; }
    ey.on = !!best; if (best) { [ey.x, ey.y, ey.z] = best; eyrie.position.set(ey.x, ey.y + 2.5, ey.z); }
  }
  // 🌈 하늘섬 폭포 물기둥 찾기 (땅 만들 때 섬 +x 가장자리에서 떨어뜨린 물)
  function findFalls() {
    const w = G.W, B = w.B; fallList = [];
    for (const s of (G.Lands && G.Lands.isles) || []) { const x0 = Math.floor(s.x), z0 = Math.floor(s.z), ty = s.y - 1;
      for (let x = x0 + s.r + 2; x > x0; x--) { if (w.get(x, ty - 2, z0) !== B.WATER || w.get(x, ty - 4, z0) !== B.WATER) continue;
        let y = ty - 2; while (y > 1 && w.get(x, y, z0) === B.WATER) y--; fallList.push({ x: x + 0.5, z: z0 + 0.5, y: y + 1.9, h: Math.max(4, ty - y - 1) }); break; } }
  }
  function nearFalls(me) { let b = null, bd = 90; for (const q of fallList) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < bd) { bd = d; b = q; } }
    fa.on = !!b; if (b) { fa.x = b.x; fa.y = b.y; fa.z = b.z; fa.h = b.h; falls.position.set(b.x, b.y, b.z); } }
  function findCave() { const s = G.Lands && G.Lands.sites && G.Lands.sites.find(q => q.k === 'cave'); caveSpot = s ? { x: s.x + 0.5, y: s.cy + 1, z: s.z + 17 } : null; }
  function walls(w) { // 성 앞쪽 모서리 — 보초 부엉이(drift.js)와 반대쪽 모서리
    const zc = w.SZ / 2 + 0.5, xs = [16.5, w.SX - 16.5];
    [0, 1].forEach(i => { const x = Math.floor(xs[i]), z = zc + (i ? -3.4 : 3.4); let h = 0; for (let dx = -1; dx <= 0; dx++) for (let dz = -1; dz <= 1; dz++) h = Math.max(h, w.topSolid(i ? x - dx : x + dx, Math.floor(z + dz))); SQ[i].set(xs[i], h + 1, z); });
  }

  P.update = function (dt, o) {
    if (!eyrie) return;
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain', cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (key !== w.mode) { key = w.mode; ey.on = fa.on = false; eyT = faT = wallT = 0; fallList = null; caveSpot = null; lastOrd[0] = lastOrd[1] = ''; chgAt[0] = chgAt[1] = -99; }
    // 🦅 독수리 둥지 (창조 세상 바위산, 낮·저녁)
    const eOn = cr && o.night < 0.6;
    if (eOn) { eyT -= dt; if (eyT <= 0) { eyT = 3; const far = !ey.on || Math.hypot(ey.x - me.x, ey.z - me.z) > 55; if (far && G.Lands.bioAt(me.x, me.z) === 1) findPeak(me); else if (far) ey.on = false; } }
    eyrie.visible = eOn && ey.on && K.inView(o, ey.x, ey.y + 5, ey.z, 14);
    if (eyrie.visible) { eyrie.scale.setScalar(1.6); eyrie.material.color.setScalar(Math.max(0.6, lit)); }
    // 🌈 폭포 무지개 (창조 세상 낮, 비 올 땐 쉬어요)
    const fOn = cr && o.night < 0.55 && !rain;
    if (fOn) { if (!fallList) findFalls(); faT -= dt; if (faT <= 0) { faT = 2; nearFalls(me); } }
    falls.visible = fOn && fa.on && K.inView(o, fa.x, fa.y + fa.h * 0.5, fa.z, Math.max(6, fa.h * 0.6));
    if (falls.visible) { const fs = Math.max(1, Math.min(2, fa.h / 8)); falls.scale.setScalar(fs); uH.value = fa.h / fs; const cp = o.cam.position; falls.rotation.y = Math.atan2(cp.x - fa.x, cp.z - fa.z); falls.material.color.setScalar(Math.max(0.75, lit)); }
    // 💎 수정 동굴 (창조 세상, 밤엔 더 환하게)
    if (cr && !caveSpot) findCave();
    cave.visible = !!(cr && caveSpot && Math.hypot(caveSpot.x - me.x, caveSpot.z - me.z) < 70 && K.inView(o, caveSpot.x, caveSpot.y + 2, caveSpot.z + 4, 8));
    if (cave.visible) { cave.position.set(caveSpot.x, caveSpot.y, caveSpot.z); cave.material.color.setScalar(Math.max(0.6, lit)); }
    // 🚩 깃발 신호수 (전쟁)
    const war = w.mode === 'war' && G.War && G.War.on;
    if (!war) { signal.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; walls(w); }
    const S = G.War.S(), t = o.time;
    for (let i = 0; i < 2; i++) { const od = S[i] && S[i].order; if (od && od !== lastOrd[i]) { if (lastOrd[i]) chgAt[i] = t; lastOrd[i] = od; } }
    uOrd.value.set(ORD[lastOrd[0]] || 0, ORD[lastOrd[1]] || 0); uChg.value.set(Math.min(99, t - chgAt[0]), Math.min(99, t - chgAt[1]));
    signal.visible = K.inView(o, SQ[0].x, SQ[0].y + 1, SQ[0].z, 4) || K.inView(o, SQ[1].x, SQ[1].y + 1, SQ[1].z, 4);
    if (signal.visible) { const cp = o.cam.position, n = SQ[0].distanceToSquared(cp) < SQ[1].distanceToSquared(cp) ? SQ[0] : SQ[1]; signal.position.copy(n); signal.scale.setScalar(1.3); uQ0.value.subVectors(SQ[0], n).divideScalar(1.3); uQ1.value.subVectors(SQ[1], n).divideScalar(1.3); signal.material.color.setScalar(Math.max(0.65, lit)); }
  };
  P._hideAll = () => { for (const m of [eyrie, falls, cave, signal]) if (m) m.visible = false; };
  P._m = () => ({ eyrie, falls, cave, signal, ey, fa, cv, SQ, uOrd, uChg, fallList, caveSpot });
})(window.G);
