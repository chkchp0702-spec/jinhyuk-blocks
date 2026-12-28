// J-City — 12/28 창조 세상 유적 장식 네 가지
//   · 🌀 미로 정원 한가운데 금빛 분수(물줄기 퐁퐁·꼬마 무지개) + 길 잃은 꼬마 양(미로 길을 따라 왔다 갔다, "?" 풍선 — 내가 가까이 오면 하트를 띄우고 나를 졸졸 따라와요)
//   · 🔺 모래 피라미드 꼭대기 금빛 별 왕관과 빙글 빛줄기 · 계단마다 반짝반짝 금가루 · 입구 금 기둥 위 횃불 · 붕대 감은 꼬마 고양이가 한쪽 눈으로 빼꼼 손 흔들기
//   · 🌳 거인 나무 마루 위 다람쥐 마을(도토리 집 셋·둥근 창문, 빙글 달리는 다람쥐, 잎 둘레에 매달린 도토리 등불 — 밤엔 반짝) + 땅에서 마루까지 오르내리는 도토리 바구니 엘리베이터
//   · 🌈 무지개 다리 위를 건너는 꼬마 동물 행렬(곰 대장 무지개 깃발, 토끼·개구리·판다·고양이(풍선), 끝에서 돌아서 반대편 줄로 다시 건너요)
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 유적 블록은 읽기만 — 블록을 캐 버리면 그 장식은 안 나와요).
// 그리기 호출: 유적마다 1 (가까울 때만, 서로 멀리 떨어져 있어 실제론 한 번에 1개) · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const WN = G.Wander = {};
  let K, maze, pyr, tree, arch, key = '', mzT = 0, pyT = 0, trT = 0, arT = 0;
  const mz = { on: false, x: 0, y: 0, z: 0, path: null, s: 0, dir: 1, wait: 0, ly: 0 }, py = { on: false, x: 0, y: 0, z: 0 }, tr = { on: false, x: 0, y: 0, z: 0 }, ar = { on: false, x: 0, z: 0, ca: 1, sa: 0 };
  const uLb = { value: new THREE.Vector4() }, uLm = { value: new THREE.Vector2() }, uBy = { value: 0 }, uPy = { value: new THREE.Vector3(1, 1, 1) }, uNear = { value: 0 };
  const AN = 5, uAn = { value: [] }; for (let i = 0; i < AN; i++) uAn.value.push(new THREE.Vector4(0, -99, 0, 0));
  const an = []; for (let i = 0; i < AN; i++) an.push({ y: -99, w: 0, ang: 0 });
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; }; // 몸이 셰이더로 멀리 움직여서 '멀면 간단히'는 쓰지 않아요

  WN.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, buddy, place, scaleM } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });

    // ---------- 🌀 미로 분수 + 길 잃은 꼬마 양 (가운데 금 바닥 윗면이 0) ----------
    const m = [], WT = 0x7ad8ff;
    m.push(cyl(0.78, 0.84, 0.32, 0, 0.16, 0, 0xeae4f4, null, 16), cyl(0.8, 0.8, 0.06, 0, 0.33, 0, GD, null, 16, true)); // 아래 물그릇 · 금 테
    m.push(cyl(0.7, 0.7, 0.04, 0, 0.3, 0, WT, { aWt: 1, aGl: 0.9 }, 16)); // 물
    m.push(cyl(0.12, 0.17, 0.72, 0, 0.66, 0, 0xeae4f4, null, 8), cyl(0.38, 0.2, 0.16, 0, 1.06, 0, 0xeae4f4, null, 12), cyl(0.33, 0.33, 0.03, 0, 1.13, 0, WT, { aWt: 2, aGl: 0.9 }, 12)); // 기둥 · 위 물그릇 · 물
    m.push(sph(0.1, 0, 1.25, 0, 1, 1, 1, GD, { aGl: 0.6 }, 8, 6), cone(0.06, 0.3, 0, 1.4, 0, 0xbff0ff, { aSp: 1, aGl: 1.6 }, 0, 0, 0, 6)); // 금 꼭지 · 솟는 물
    for (let j = 1; j <= 12; j++) m.push(sph(0.05, 0, 0, 0, 1, 1.4, 1, j % 3 ? 0xbff0ff : WH, { aDr: j, aGl: 1.4 }, 5, 4)); // 떨어지는 물방울
    for (let j = 0; j < 5; j++) m.push({ g: new THREE.TorusGeometry(0.95 + j * 0.06, 0.032, 3, 20, Math.PI), m: mtx(0, 0.35, 0), c: RB[j + (j > 1 ? 1 : 0)], a: { aRb: 1, aGl: 1.5 } }); // 꼬마 무지개
    for (let j = 1; j <= 6; j++) m.push(cone(0.05, 0.14, 0, 0, 0, [WH, 0xfff07a, 0xbff4ff][j % 3], { aSk: j, aGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    { const L = { aLb: 1 }, WO = 0xfffaf2; // 꼬마 양 (+x 앞)
      for (const [x, y, z, r] of [[0, 0.44, 0, 0.24], [0.16, 0.46, 0.1, 0.17], [0.16, 0.46, -0.1, 0.17], [-0.16, 0.45, 0.1, 0.17], [-0.16, 0.45, -0.1, 0.17], [0, 0.6, 0, 0.17], [-0.24, 0.48, 0, 0.13]]) m.push(sph(r, x, y, z, 1, 0.9, 1, WO, L, 8, 6)); // 몽실 털
      m.push(sph(0.07, -0.33, 0.52, 0, 1, 1, 1, WO, L, 6, 4)); // 꼬리
      for (const [x, z, q] of [[0.14, 0.1, 1], [0.14, -0.1, -1], [-0.14, 0.1, -1], [-0.14, -0.1, 1]]) m.push(bx(0.06, 0.28, 0.06, x, 0.14, z, 0x4a4048, { aLb: 1, aLg: q })); // 다리
      const H = { aLb: 1, aHd: 1 };
      m.push(sph(0.14, 0.3, 0.6, 0, 1.1, 0.95, 0.9, 0xffe4d4, H, 8, 6), sph(0.12, 0.26, 0.72, 0, 1, 0.6, 1, WO, H, 7, 5)); // 얼굴 · 앞머리 털
      for (const q of [-1, 1]) m.push(sph(0.03, 0.42, 0.63, q * 0.06, 1, 1.3, 1, BK, H, 5, 4), sph(0.012, 0.445, 0.645, q * 0.05, 1, 1, 1, WH, H, 4, 3), sph(0.08, 0.27, 0.62, q * 0.16, 0.5, 0.35, 1.2, 0xffb0c0, H, 6, 4), sph(0.03, 0.4, 0.55, q * 0.1, 1, 0.6, 1, 0xff9ab0, H, 4, 3)); // 눈 · 반짝 · 귀 · 볼
      m.push(bx(0.04, 0.02, 0.06, 0.43, 0.54, 0, 0xd8607a, H)); // 입
      m.push(cyl(0.13, 0.13, 0.05, 0.22, 0.43, 0, 0xe8403a, L, 10), sph(0.045, 0.32, 0.37, 0, 1, 1, 1, GD, { aLb: 1, aGl: 0.8 }, 6, 4)); } // 빨간 목걸이 · 금 방울
    m.push(sph(0.24, 0, 0, 0, 1.15, 1, 0.35, WH, { aBu: 1, aGl: 1.2 }, 12, 8), sph(0.05, -0.12, -0.25, 0, 1, 1, 0.6, WH, { aBu: 1, aGl: 1.2 }, 5, 4)); // 말풍선
    m.push({ g: new THREE.TorusGeometry(0.075, 0.025, 4, 12, Math.PI * 1.4), m: mtx(0, 0.06, 0.08, 0, 0, -0.75), c: 0x3a5aff, a: { aBu: 2, aGl: 0.8 } }, bx(0.045, 0.06, 0.04, 0, -0.04, 0.08, 0x3a5aff, { aBu: 2, aGl: 0.8 }), sph(0.028, 0, -0.12, 0.08, 1, 1, 1, 0x3a5aff, { aBu: 2, aGl: 0.8 }, 5, 4)); // "?"
    for (const q of [-1, 1]) m.push(sph(0.065, q * 0.055, 0.03, 0.08, 1, 1, 0.6, 0xff4a8a, { aBu: 3, aGl: 1.6 }, 7, 5)); m.push(cone(0.1, 0.13, 0, -0.06, 0.08, 0xff4a8a, { aBu: 3, aGl: 1.6 }, Math.PI, 0, 0, 8)); // 하트
    const mm = withU(animLambert('mazelamb', `uniform vec4 uLb; uniform vec2 uLm; uniform float uBy; attribute float aGl, aWt, aSp, aDr, aRb, aSk, aLb, aLg, aHd, aBu; varying float vGl; ${ROT} ${HEAD}`, 'vGl = aGl;', `
        if (aWt > 0.5) transformed.y += sin(uTime * 3.0 + transformed.x * 6.0 + transformed.z * 5.0) * 0.012;
        if (aSp > 0.5) { transformed.y = 1.25 + (transformed.y - 1.25) * (0.8 + 0.35 * sin(uTime * 7.0)); }
        if (aDr > 0.5) { float ph = fract(uTime * 0.75 + aDr / 12.0), a = aDr * 0.5236 + floor(uTime * 0.75 + aDr / 12.0) * 0.3, r = 0.12 + ph * 0.55;
          transformed *= step(ph, 0.96); transformed += vec3(cos(a) * r, 1.4 + ph * 0.45 - ph * ph * 1.5, sin(a) * r); }
        if (aRb > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.25); transformed.y = 0.35 + (transformed.y - 0.35) * (0.95 + 0.05 * sin(uTime * 1.5)); }
        if (aSk > 0.5) { float ph = fract(uTime * 0.3 + aSk / 6.0), a = aSk * 1.047 + uTime * 0.5; transformed.xy = rot(transformed.xy, uTime * 3.0 + aSk); transformed *= sin(ph * 3.1416) * 1.2; transformed += vec3(cos(a) * 0.9, 0.5 + ph * 1.6, sin(a) * 0.9); }
        if (aLb > 0.5) { float wk = uLm.x, st = uTime * 11.0;
          if (aLg != 0.0) transformed.x += sin(st) * aLg * wk * (0.28 - transformed.y) * 0.9;
          if (aHd > 0.5) { vec2 q = rot(vec2(transformed.x - 0.22, transformed.y - 0.5), (1.0 - wk) * (0.12 * sin(uTime * 1.7) + 0.2 * max(0.0, sin(uTime * 0.9)))); transformed.x = q.x + 0.22; transformed.y = q.y + 0.5; }
          transformed.y += abs(sin(st)) * 0.035 * wk;
          transformed = head(transformed, vec2(cos(uLb.w), sin(uLb.w))) + uLb.xyz; }
        if (aBu > 0.5) { float show = aBu < 1.5 ? 1.0 : aBu < 2.5 ? 1.0 - uLm.y : uLm.y;
          if (aBu > 1.5) transformed.xy = rot(transformed.xy, sin(uTime * 2.5) * 0.15);
          transformed.xz = rot(transformed.xz, uBy); transformed *= show * (1.0 + 0.06 * sin(uTime * 3.0)); transformed += uLb.xyz + vec3(0.0, 1.12 + 0.05 * sin(uTime * 2.0), 0.0); }`, GLOW, THREE.DoubleSide), { uLb, uLm, uBy });
    maze = noSlim(new THREE.Mesh(merge(m, ['aGl', 'aWt', 'aSp', 'aDr', 'aRb', 'aSk', 'aLb', 'aLg', 'aHd', 'aBu']), mm)); scene.add(maze);

    // ---------- 🔺 피라미드 별 왕관·빛줄기·금가루·횃불·붕대 고양이 (피라미드 가운데 바닥 위가 0, 꼭대기 윗면 y 13, 입구는 +z 13) ----------
    const p = [];
    p.push(cone(1.0, 1.3, 0, 0.65, 0, GD, { aCr: 1, aGl: 1.8 }, 0, 0, 0, 5), cone(1.0, 1.3, 0, -0.65, 0, GD, { aCr: 1, aGl: 1.8 }, Math.PI, 0, 0, 5), sph(0.32, 0, 0, 0, 1, 1, 1, 0xfff4a0, { aCr: 1, aGl: 2.4 }, 8, 6)); // 빙글 별
    for (let j = 0; j < 8; j++) { const a = j * 0.785; p.push(beam([Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 2.6, 4.4, Math.sin(a) * 2.6], 0.15, j % 2 ? 0xfff07a : 0xffd84a, { aRy: 1, aGl: 2.2 })); } // 빛줄기
    for (let j = 0; j < 4; j++) { const a = j * 1.5708 + 0.785; p.push(cone(0.18, 0.5, Math.cos(a) * 0.55, 0.25, Math.sin(a) * 0.55, j % 2 ? 0xff4a8a : 0x4ad0ff, { aCw: 1, aGl: 1.6 }, 0, 0, 0, 4)); } // 꼭대기 보석 왕관
    for (let j = 1; j <= 26; j++) { p.push(cone(0.16, 0.55, 0, 0, 0, [WH, 0xfff07a, GD][j % 3], { aGt: j, aGl: 2.4 }, 0, 0, 0, 4), cone(0.16, 0.55, 0, 0, 0, [WH, 0xfff07a, GD][j % 3], { aGt: j, aGl: 2.4 }, 0, 0, 1.5708, 4)); } // 반짝 금가루 (십자)
    for (const s of [-1, 1]) for (let j = 1; j <= 3; j++) p.push(cone(j === 1 ? 0.2 : 0.12, j === 1 ? 0.55 : 0.36, s * 2 + (j - 2) * 0.1 * (j > 1 ? 1 : 0), 2.0, 13 + (j === 3 ? 0.08 : 0), [0xffa83a, 0xffe05a, 0xff6a3a][j - 1], { aFm: j + (s > 0 ? 3 : 0), aGl: 2.6 }, 0, 0, 0, 5)); // 횃불
    { const C = { aCt: 1 }, BD = 0xf6eedc, BD2 = 0xe2d6bc, z = 0; // 붕대 고양이 (+z 를 봐요)
      p.push(sph(0.26, 0, 0.36, z, 1, 1.25, 0.9, BD, C, 10, 7)); // 몸
      for (let j = 0; j < 4; j++) p.push(cyl(0.255 - Math.abs(j - 1.5) * 0.03, 0.26 - Math.abs(j - 1.5) * 0.03, 0.05, 0, 0.18 + j * 0.13, z, j % 2 ? BD2 : 0xfaf4e6, C, 12, false)); // 몸 붕대 줄
      for (const q of [-1, 1]) p.push(cyl(0.08, 0.09, 0.16, q * 0.12, 0.06, z + 0.05, BD, C, 8)); // 발
      const Hh = { aCt: 2 };
      p.push(sph(0.25, 0, 0.82, z, 1.1, 0.95, 0.95, BD, Hh, 10, 7)); // 머리
      p.push(beam([-0.26, 0.9, z + 0.08], [0.26, 0.7, z + 0.14], 0.06, BD2, Hh), beam([-0.24, 0.72, z + 0.16], [0.25, 0.98, z + 0.08], 0.055, BD2, Hh)); // 머리 붕대 (엇갈려)
      for (const q of [-1, 1]) p.push(cone(0.1, 0.22, q * 0.15, 1.08, z, BD, Hh, 0, 0, -q * 0.25, 4), cone(0.05, 0.12, q * 0.15, 1.07, z + 0.04, 0xffb0c0, Hh, 0, 0, -q * 0.25, 4)); // 귀
      p.push(sph(0.075, 0.1, 0.85, z + 0.2, 1, 1, 0.6, 0x5aff8a, { aCt: 2, aGl: 1.8 }, 7, 5), sph(0.035, 0.1, 0.85, z + 0.245, 0.6, 1.3, 0.6, BK, Hh, 5, 4), sph(0.016, 0.12, 0.88, z + 0.27, 1, 1, 1, WH, Hh, 4, 3)); // 빼꼼 한쪽 눈
      p.push(bx(0.12, 0.025, 0.03, -0.1, 0.84, z + 0.22, 0x9a8a70, Hh), sph(0.03, 0, 0.77, z + 0.23, 1.3, 0.8, 1, 0xff8aa0, Hh, 5, 4), bx(0.07, 0.02, 0.02, 0, 0.72, z + 0.22, 0xb06a6a, Hh)); // 감긴 눈 · 코 · 입
      for (const q of [-1, 1]) for (let j = 0; j < 3; j++) p.push(bx(0.12, 0.012, 0.012, q * 0.2, 0.75 + (j - 1) * 0.035, z + 0.18, 0xc8bca0, Hh, 0, 0, q * (j - 1) * 0.2)); // 수염
      p.push(beam([0.22, 0.5, z], [0.42, 0.85, z + 0.05], 0.09, BD, { aCt: 3 }), sph(0.07, 0.43, 0.88, z + 0.05, 1, 1, 1, BD, { aCt: 3 }, 7, 5)); // 손 흔드는 팔
      p.push(beam([-0.22, 0.5, z], [-0.3, 0.25, z + 0.08], 0.09, BD, C)); // 다른 팔
      for (let j = 0; j < 4; j++) p.push(bx(0.07, 0.03, 0.12, -0.2, 0.42 - j * 0.0, z - 0.25 - j * 0.12, j % 2 ? BD2 : BD, { aCt: 4, aBd: j + 1 })); // 펄럭이는 붕대 끝
      p.push(beam([0, 0.2, z - 0.22], [0.08, 0.55, z - 0.42], 0.07, BD, { aCt: 5 })); } // 꼬리
    const pm = withU(animLambert('pyramid', `uniform vec3 uPy; uniform float uNear; attribute float aGl, aCr, aRy, aCw, aGt, aFm, aCt, aBd; varying float vGl; ${ROT}`, 'vGl = aGl; if (aRy > 0.5) vGl *= 0.7 + 0.3 * sin(uTime * 2.0);', `
        if (aCr > 0.5) { transformed.xz = rot(transformed.xz, uTime * 1.2); transformed *= (1.0 + 0.1 * sin(uTime * 3.0)) * uPy.x; transformed += vec3(0.0, 15.3 + sin(uTime * 1.3) * 0.25, 0.0); }
        if (aRy > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.35); transformed.y *= 0.85 + 0.25 * sin(uTime * 2.0); transformed *= uPy.x; transformed += vec3(0.0, 13.05, 0.0); }
        if (aCw > 0.5) { transformed *= uPy.x; transformed += vec3(0.0, 13.0, 0.0); }
        if (aGt > 0.5) { float cy = uTime / 2.6 + aGt * 0.377, ph = fract(cy), kk = aGt + floor(cy) * 13.0;
          float k = mod(floor(kk * 5.3), 12.0), sd = mod(floor(kk * 1.7), 4.0), of = (fract(kk * 0.618) * 2.0 - 1.0) * (11.6 - k), e = 12.25 - k;
          vec3 c = sd < 0.5 ? vec3(of, k + 1.12, e) : sd < 1.5 ? vec3(e, k + 1.12, of) : sd < 2.5 ? vec3(of, k + 1.12, -e) : vec3(-e, k + 1.12, of);
          transformed.xy = rot(transformed.xy, ph * 3.0); transformed *= pow(sin(ph * 3.1416), 2.0) * 1.5; transformed += c; }
        if (aFm > 0.5) { float f = 0.75 + 0.3 * sin(uTime * 10.0 + aFm * 1.9) + 0.12 * sin(uTime * 23.0 + aFm); transformed.y = 2.0 + (transformed.y - 2.0 + 0.2) * f; transformed.x += sin(uTime * 6.0 + aFm) * 0.04 * (transformed.y - 2.0); transformed *= uPy.y; if (uPy.y < 0.5) transformed.y -= 50.0; }
        if (aCt > 0.5) {
          if (aCt > 1.5 && aCt < 2.5) { vec2 q = rot(vec2(transformed.x, transformed.y - 0.6), sin(uTime * 1.3) * 0.15); transformed.x = q.x; transformed.y = q.y + 0.6; }
          if (aCt > 2.5 && aCt < 3.5) { vec2 q = rot(vec2(transformed.x - 0.22, transformed.y - 0.5), sin(uTime * (6.0 + uNear * 4.0)) * 0.45 + 0.1); transformed.x = q.x + 0.22; transformed.y = q.y + 0.5; }
          if (aBd > 0.5) { float k = aBd; transformed.y += sin(uTime * 5.0 - k * 1.1) * 0.05 * k; transformed.x += sin(uTime * 3.0 - k) * 0.04 * k; }
          if (aCt > 4.5) transformed.x += sin(uTime * 2.4) * 0.12 * (transformed.y - 0.2);
          transformed.y += abs(sin(uTime * 2.0)) * 0.03 * (1.0 + uNear);
          transformed = transformed * 1.6 * step(0.5, uPy.z) + vec3(0.0, 0.0, 13.45); if (uPy.z < 0.5) transformed.y -= 50.0; }`, GLOW, THREE.DoubleSide), { uPy, uNear });
    pyr = noSlim(new THREE.Mesh(merge(p, ['aGl', 'aCr', 'aRy', 'aCw', 'aGt', 'aFm', 'aCt', 'aBd']), pm)); scene.add(pyr);

    // ---------- 🌳 다람쥐 마을 (거인 나무 마루 윗면 가운데가 0, 줄기는 ±1.5, 마루 끝 ±4.5, 땅은 y -9) ----------
    const t = [], AC = 0xb8803e, CP = 0x6a4220;
    const acornHut = (x, z, ry) => { const q = [];
      q.push(sph(0.42, 0, 0.42, 0, 1, 1.05, 1, AC, null, 12, 8), sph(0.46, 0, 0.66, 0, 1, 0.55, 1, CP, null, 12, 6), cyl(0.04, 0.05, 0.16, 0, 0.98, 0, 0x5a3418, null, 6)); // 도토리 몸 · 모자 · 꼭지
      q.push(bx(0.2, 0.32, 0.04, 0, 0.16, 0.41, 0x5a3418), sph(0.03, 0.06, 0.17, 0.44, 1, 1, 1, GD, null, 4, 3)); // 문 · 손잡이
      q.push(cyl(0.1, 0.1, 0.03, 0.22, 0.46, 0.36, 0xffd86a, { aWn: 1 }, 10), cyl(0.12, 0.12, 0.02, 0.22, 0.46, 0.355, 0x5a3418, null, 10)); q[q.length - 2].m = mtx(0.22, 0.48, 0.37, Math.PI / 2, 0, 0); q[q.length - 1].m = mtx(0.22, 0.48, 0.355, Math.PI / 2, 0, 0); // 둥근 창문
      q.push(sph(0.05, -0.2, 0.86, 0.2, 1, 1, 1, 0x7ac84a, null, 5, 4)); // 꼭지 잎
      return place(q, mtx(x, 0, z, 0, ry, 0)); };
    t.push(...acornHut(3.0, -2.7, -0.8), ...acornHut(2.9, 2.9, 0.75), ...acornHut(-2.7, 3.0, -0.75 + Math.PI));
    for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.3, r = 6.7, x = Math.cos(a) * r, z = Math.sin(a) * r, A = { aLn: j + 1 }; // 매달린 도토리 등불
      t.push(beam([x, 3.4, z], [x, 1.75, z], 0.025, 0x6a5a3a, A), sph(0.22, x, 1.48, z, 1, 1.1, 1, 0xffd06a, { aLn: j + 1, aGl: 1.0, aLt: 1 }, 9, 6), sph(0.24, x, 1.68, z, 1, 0.5, 1, CP, A, 9, 5)); }
    const squirrel = (A, acorn) => { const q = [], c = 0xc8743a; // (+x 앞)
      q.push(sph(0.13, 0, 0.16, 0, 1.3, 0.95, 0.9, c, A, 8, 6), sph(0.08, 0.04, 0.14, 0, 1, 1, 0.8, 0xf4dcc0, A, 6, 4), sph(0.1, 0.17, 0.27, 0, 1, 0.95, 0.9, c, A, 8, 6)); // 몸 · 배 · 머리
      for (const s of [-1, 1]) q.push(sph(0.022, 0.255, 0.3, s * 0.05, 1, 1.2, 1, BK, A, 4, 3), cone(0.035, 0.09, 0.15, 0.38, s * 0.05, c, A, 0, 0, 0, 4)); // 눈 · 귀
      q.push(sph(0.018, 0.27, 0.25, 0, 1, 1, 1, 0x5a2a1a, A, 4, 3));
      q.push(sph(0.1, -0.2, 0.26, 0, 0.9, 1.6, 0.9, c, { aSt: 1, ...A }, 7, 5), sph(0.09, -0.15, 0.46, 0, 1.2, 0.9, 0.9, 0xd8884a, { aSt: 1, ...A }, 7, 5)); // 복슬 꼬리
      if (acorn) q.push(sph(0.06, 0.27, 0.2, 0, 1, 1.1, 1, AC, A, 6, 4), sph(0.065, 0.27, 0.25, 0, 1, 0.5, 1, CP, A, 6, 4));
      return q; };
    for (let k = 1; k <= 4; k++) t.push(...squirrel({ aSq: k }, k % 2 === 0));
    { const E = { aEl: 1 }; // 도토리 바구니 엘리베이터 (마루 +x 끝)
      t.push(beam([4.2, 0, -0.3], [4.2, 1.0, -0.3], 0.1, 0x7a4a22), beam([4.1, 0.95, -0.3], [5.45, 0.95, -0.3], 0.09, 0x7a4a22), cyl(0.12, 0.12, 0.08, 5.35, 0.85, -0.3, 0x9a9aa8, null, 10)); // 기둥 · 팔 · 도르래
      t.push(bx(0.025, 1, 0.025, 5.35, 0.5, -0.3, 0xd8c8a0, { aRp: 1 }), bx(0.025, 1, 0.025, 5.35, 0.5, -0.3, 0xd8c8a0, { aRp: 2 })); // 밧줄(바구니까지)
      t.push(sph(0.34, 5.35, 0.2, -0.3, 1, 0.75, 1, AC, E, 12, 6), cyl(0.36, 0.36, 0.08, 5.35, 0.42, -0.3, CP, E, 12, true), beam([5.05, 0.42, -0.3], [5.35, 0.85, -0.3], 0.025, 0xd8c8a0, E), beam([5.65, 0.42, -0.3], [5.35, 0.85, -0.3], 0.025, 0xd8c8a0, E)); // 도토리 바구니 · 테 · 끈
      t.push(...place(squirrel({ aEl: 1, aEw: 1 }, false), mtx(5.35, 0.28, -0.3, 0, -Math.PI / 2 - 0.5, 0))); // 바구니 탄 다람쥐
      t.push(beam([5.42, 0.55, -0.2], [5.55, 0.78, -0.05], 0.035, 0xc8743a, { aEl: 1, aEw: 2 })); } // 손 흔들기
    const tm = withU(animLambert('squirrelvillage', `attribute float aGl, aWn, aLn, aLt, aSq, aSt, aEl, aEw, aRp; varying float vGl; ${ROT} ${HEAD}
      float elY(float t){ float c = mod(t, 16.0); return c < 4.0 ? -8.7 + 8.7 * smoothstep(0.0, 4.0, c) : c < 8.0 ? 0.0 : c < 12.0 ? -8.7 * smoothstep(8.0, 12.0, c) : -8.7; }`, 'vGl = aGl; if (aWn > 0.5) vGl = 0.4 + uNight * 2.0; if (aLt > 0.5) vGl += uNight * 1.6 + 0.2 * sin(uTime * 3.0 + aLn);', `
        if (aLn > 0.5) { float sw = sin(uTime * 1.3 + aLn) * 0.08 * (3.4 - transformed.y); transformed.x += sw; transformed.z += sw * 0.6; }
        if (aSq > 0.5) { float k = aSq, R = 2.25 + mod(k, 2.0) * 0.12;
          float a = k * 1.57 + (uTime * 0.6 + sin(uTime * 0.3 + k) * 2.0) * (k < 2.5 ? 1.0 : -1.0);
          if (aSt > 0.5) { transformed.y = 0.2 + (transformed.y - 0.2) * (1.0 + 0.08 * sin(uTime * 8.0 + k)); }
          transformed.y += abs(sin(uTime * 9.0 + k)) * 0.09;
          vec2 d = k < 2.5 ? vec2(-sin(a), cos(a)) : vec2(sin(a), -cos(a));
          transformed = head(transformed, d) + vec3(cos(a) * R, 0.0, sin(a) * R); }
        float ey = elY(uTime);
        if (aEl > 0.5) { if (aEw > 1.5) { vec2 q = rot(vec2(transformed.y - 0.55, transformed.z + 0.2), sin(uTime * 8.0) * 0.4); transformed.y = q.x + 0.55; transformed.z = q.y - 0.2; }
          transformed.x += sin(uTime * 1.7) * 0.03 * (0.95 - transformed.y); transformed.y += ey; }
        if (aRp > 0.5) { transformed.y = mix(ey + 0.85, 0.85, clamp(transformed.y, 0.0, 1.0)); transformed.x += (aRp - 1.5) * 0.06; }`, NGLOW, THREE.DoubleSide), {});
    tree = noSlim(new THREE.Mesh(merge(t, ['aGl', 'aWn', 'aLn', 'aLt', 'aSq', 'aSt', 'aEl', 'aEw', 'aRp']), tm)); scene.add(tree);

    // ---------- 🌈 무지개 다리 동물 행렬 (uAn[i] = 자리 x,y,z + 보는 방향) ----------
    const a = [], KINDS = ['bear', 'bunny', 'frog', 'panda', 'cat'];
    KINDS.forEach((k, i) => { const A = { aAn: i + 1 }; a.push(...place(scaleM(buddy(k, A), 0.85), mtx(0, 0, 0, 0, Math.PI / 2, 0))); });
    a.push(beam([0.12, 0.3, -0.22], [0.12, 1.35, -0.22], 0.035, 0x9a6a3a, { aAn: 1 })); for (let j = 0; j < 7; j++) a.push(bx(0.02, 0.06, 0.42, 0.12, 1.3 - j * 0.06, -0.44, RB[j], { aAn: 1, aFl: 1, aGl: 0.5 })); // 곰 대장 무지개 깃발
    a.push(beam([0.05, 0.4, 0.2], [0.0, 1.5, 0.15], 0.012, 0xeeeeee, { aAn: 5 }), sph(0.2, 0, 1.68, 0.15, 1, 1.15, 1, 0xff5a8a, { aAn: 5, aBl: 1, aGl: 0.7 }, 10, 7), sph(0.05, 0.07, 1.78, 0.22, 1, 1, 1, WH, { aAn: 5, aBl: 1, aGl: 1.6 }, 4, 3)); // 고양이 풍선
    a.push(cyl(0.22, 0.22, 0.05, 0, 0.72, 0, 0xffe05a, { aAn: 2 }, 10, true)); // 토끼 꽃 화관(노랑 테)
    for (let j = 0; j < 5; j++) { const q = j * 1.2566; a.push(sph(0.05, Math.cos(q) * 0.2, 0.74, Math.sin(q) * 0.2, 1, 0.7, 1, [0xff7ab8, 0xffffff, 0x9ad0ff][j % 3], { aAn: 2 }, 5, 3)); }
    for (let j = 1; j <= 4; j++) a.push(sph(0.07, 0, 0, 0, 1.2, 1, 0.4, [0xff6aa8, 0x6ad0ff, 0xffd23a, 0x8aff7a][j - 1], { aNt: j, aGl: 1.6 }, 6, 4), bx(0.025, 0.2, 0.025, 0.065, 0.1, 0, [0xff6aa8, 0x6ad0ff, 0xffd23a, 0x8aff7a][j - 1], { aNt: j, aGl: 1.6 })); // 음표
    const am = withU(animLambert('archparade', `uniform vec4 uAn[${AN}]; attribute float aGl, aAn, aFl, aBl, aNt; varying float vGl; ${ROT} ${HEAD}`, 'vGl = aGl;', `
        if (aAn > 0.5) { int i = int(aAn - 0.5); vec4 P = uAn[0]; if (i == 1) P = uAn[1]; else if (i == 2) P = uAn[2]; else if (i == 3) P = uAn[3]; else if (i == 4) P = uAn[4];
          float st = uTime * 7.0 + aAn * 1.3;
          if (aFl > 0.5) { float k = -transformed.z - 0.22; transformed.x += sin(uTime * 6.0 - k * 7.0) * 0.07 * k; }
          if (aBl > 0.5) { transformed.x += sin(uTime * 1.6) * 0.06; transformed.z += cos(uTime * 1.3) * 0.05; }
          transformed.y += abs(sin(st)) * 0.12; transformed.xy = rot(transformed.xy, sin(st) * 0.08);
          transformed = head(transformed, vec2(cos(P.w), sin(P.w))) + P.xyz; }
        if (aNt > 0.5) { vec4 P = uAn[0]; float ph = fract(uTime * 0.4 + aNt * 0.25), a = aNt * 1.57 + uTime;
          transformed.xy = rot(transformed.xy, sin(uTime * 3.0 + aNt) * 0.3); transformed *= sin(ph * 3.1416) * 1.4; transformed += P.xyz + vec3(cos(a) * 0.4, 1.0 + ph * 1.4, sin(a) * 0.4); }`, GLOW, THREE.DoubleSide), { uAn });
    arch = noSlim(new THREE.Mesh(merge(a, ['aGl', 'aAn', 'aFl', 'aBl', 'aNt']), am)); scene.add(arch);
  };

  const site = k => G.Lands.sites && G.Lands.sites.find(q => q.k === k);
  // 🌀 미로: 가운데 금 바닥이 있으면 분수, 입구에서 가운데까지 길을 찾으면 꼬마 양
  function findMaze() {
    const w = G.W, B = w.B, s = site('maze'); mz.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 1;
    if (w.get(x0, g, z0) !== B.GOLD || w.get(x0, g + 1, z0) || w.get(x0, g + 2, z0)) return;
    mz.on = true; mz.x = x0 + 0.5; mz.y = g + 1; mz.z = z0 + 0.5; maze.position.set(mz.x, mz.y, mz.z);
    // 길 찾기 (입구 바깥 → 가운데), 걸을 수 있는 칸 = 발과 머리 칸이 비어 있고 바닥이 있는 곳
    const N = 23, o = 11, ok = (a, b) => !w.get(x0 + a, g + 1, z0 + b) && !w.get(x0 + a, g + 2, z0 + b) && !!w.get(x0 + a, g, z0 + b);
    const prev = new Int16Array(N * N).fill(-1), q = [], st = (0 + o) + (10 + o) * N; if (!ok(0, 10)) { mz.path = null; return; }
    prev[st] = st; q.push(st); let found = false;
    for (let h = 0; h < q.length && !found; h++) { const c = q[h], a = c % N - o, b = (c / N | 0) - o;
      for (const [da, db] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const na = a + da, nb = b + db; if (na < -o || nb < -o || na > o || nb > o) continue; const ni = (na + o) + (nb + o) * N; if (prev[ni] >= 0 || !ok(na, nb)) continue; prev[ni] = c; if (na === 0 && nb === 0) { found = true; break; } q.push(ni); } }
    if (!found) { mz.path = null; return; }
    const path = []; for (let c = (0 + o) + (0 + o) * N; c !== st; c = prev[c]) path.push([c % N - o, (c / N | 0) - o]); path.push([0, 10]); path.reverse(); // 입구 → 가운데
    path.pop(); const e = path[path.length - 1], L = Math.hypot(e[0], e[1]) || 1; path[path.length - 1] = [e[0] / L * 1.3, e[1] / L * 1.3]; // 분수 옆에 서요
    if (!mz.path || mz.path.length !== path.length) { mz.path = path; mz.s = path.length - 1; mz.dir = -1; mz.wait = 3; }
  }
  const pathAt = (P, s) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(s))), f = Math.max(0, Math.min(1, s - i)); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; };
  function updLamb(dt, o) {
    const P = mz.path; if (!P) { uLb.value.set(0, -60, 0, 0); return; }
    const me = o.me, rx = me.x - mz.x, rz = me.z - mz.z, end = P.length - 1;
    let best = -1, bd = 1e9; for (let i = 0; i <= end; i++) { const d = Math.hypot(P[i][0] - rx, P[i][1] - rz); if (d < bd) { bd = d; best = i; } }
    const cur = pathAt(P, mz.s), dMe = Math.hypot(cur[0] - rx, cur[1] - rz), follow = Math.abs(me.y - mz.y) < 3.5 && bd < 1.6 && dMe < 7;
    let tgt, sp;
    if (follow) { tgt = best + (best > mz.s ? -1.3 : 1.3); tgt = Math.max(0, Math.min(end, tgt)); sp = 2.4; }
    else { if (mz.wait > 0) { mz.wait -= dt; tgt = mz.s; } else { tgt = mz.dir > 0 ? end : 0; if (Math.abs(mz.s - tgt) < 0.05) { mz.dir = -mz.dir; mz.wait = 3 + Math.random() * 2; } } sp = 1.1; }
    const ds = tgt - mz.s, mv = Math.sign(ds) * Math.min(Math.abs(ds), sp * dt); mz.s += mv;
    const p = pathAt(P, mz.s); let ang = p[2] + (mv < 0 ? Math.PI : 0); if (Math.abs(mv) < 1e-4) ang = follow ? Math.atan2(rz - p[1], rx - p[0]) : uLb.value.w;
    let da = ang - uLb.value.w; da = Math.atan2(Math.sin(da), Math.cos(da)); const w0 = uLb.value.w + da * Math.min(1, dt * 8);
    uLb.value.set(p[0], 0, p[1], w0); uLm.value.set(Math.min(1, Math.abs(mv) / Math.max(1e-4, dt) / 0.8), follow ? 1 : 0);
    const cp = o.cam.position; uBy.value = Math.atan2(-(cp.x - mz.x - p[0]), cp.z - mz.z - p[1]);
  }
  function findPyr() {
    const w = G.W, B = w.B, s = site('pyramid'); py.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 1, crown = w.get(x0, g + 13, z0) === B.GOLD && !w.get(x0, g + 14, z0) ? 1 : 0, torch = w.get(x0 - 2, g + 2, z0 + 13) === B.GOLD && w.get(x0 + 2, g + 2, z0 + 13) === B.GOLD ? 1 : 0, cat = !w.get(x0, g + 1, z0 + 13) && !!w.get(x0, g, z0 + 13) ? 1 : 0;
    if (!crown && !torch && !cat) return;
    py.on = true; py.x = x0 + 0.5; py.y = g + 1; py.z = z0 + 0.5; pyr.position.set(py.x, py.y, py.z); uPy.value.set(crown, torch, cat);
  }
  function findTree() {
    const w = G.W, B = w.B, s = site('tree'); tr.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 10; let n = 0;
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (w.get(x0 + a, g + 9, z0 + b) === B.PLANK) n++;
    if (n < 55 || w.get(x0, g + 10, z0) !== B.LOG) return;
    tr.on = true; tr.x = x0 + 0.5; tr.y = g + 10; tr.z = z0 + 0.5; tree.position.set(tr.x, tr.y, tr.z);
  }
  function findArch() {
    const w = G.W, s = site('arch'); ar.on = false; if (!s) return;
    if (!w.get(s.x, 16, s.z)) return;
    const a = Math.atan2(s.z - 384, s.x - 384); ar.on = true; ar.x = s.x + 0.5; ar.z = s.z + 0.5; ar.ca = Math.cos(a); ar.sa = Math.sin(a); arch.position.set(ar.x, 0, ar.z);
  }
  const topY = (x, z) => { const w = G.W, B = w.B, xi = Math.floor(x), zi = Math.floor(z); for (let y = 21; y > 4; y--) { const v = w.get(xi, y, zi); if (v && v !== B.WATER && v !== B.LEAF) return y + 1; } return -99; };
  function updParade(dt, t) {
    const T = 13, gap = 2.1, span = 2 * T;
    for (let i = 0; i < AN; i++) { const q = an[i], u = t * 0.75 - i * gap, c = ((u % (2 * span)) + 2 * span) % (2 * span), fwd = c < span, s = fwd ? -T + c : T - (c - span);
      const lane = fwd ? -0.9 : 0.9; q.w += (lane - q.w) * Math.min(1, dt * 2.5);
      const dx = ar.ca * s - ar.sa * q.w, dz = ar.sa * s + ar.ca * q.w, y = topY(ar.x + dx, ar.z + dz);
      if (y > -50) q.y = q.y < -50 ? y : q.y + (y - q.y) * Math.min(1, dt * 7);
      const vx = fwd ? ar.ca : -ar.ca, vz = fwd ? ar.sa : -ar.sa, ang = Math.atan2(vz, vx); let da = ang - q.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); q.ang += da * Math.min(1, dt * 5);
      uAn.value[i].set(dx, q.y, dz, q.ang); }
  }

  WN.update = function (dt, o) {
    if (!maze) return;
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO, t = o.time;
    if (key !== w.mode) { key = w.mode; mz.on = py.on = tr.on = ar.on = false; mz.path = null; mzT = pyT = trT = arT = 0; for (const q of an) q.y = -99; }
    if (!cr) { WN._hideAll(); return; }
    const near = (c, R) => Math.hypot(c.x - me.x, c.z - me.z) < R;
    mzT -= dt; if (mzT <= 0) { mzT = near(mz.on ? mz : { x: 1e9, z: 0 }, 40) ? 2 : 4; const s = site('maze'); if (s && Math.hypot(s.x - me.x, s.z - me.z) < 90) findMaze(); else mz.on = false; }
    maze.visible = mz.on && near(mz, 70) && K.inView(o, mz.x, mz.y + 1, mz.z, 12);
    if (maze.visible) { updLamb(dt, o); maze.material.color.setScalar(Math.max(0.6, lit)); }
    pyT -= dt; if (pyT <= 0) { pyT = 3; const s = site('pyramid'); if (s && Math.hypot(s.x - me.x, s.z - me.z) < 160) findPyr(); else py.on = false; }
    pyr.visible = py.on && near(py, 150) && K.inView(o, py.x, py.y + 7, py.z + 4, 18);
    if (pyr.visible) { uNear.value = near({ x: py.x, z: py.z + 13.5 }, 9) ? 1 : 0; pyr.material.color.setScalar(Math.max(0.65, lit)); }
    trT -= dt; if (trT <= 0) { trT = 3; const s = site('tree'); if (s && Math.hypot(s.x - me.x, s.z - me.z) < 100) findTree(); else tr.on = false; }
    tree.visible = tr.on && near(tr, 90) && K.inView(o, tr.x, tr.y - 3, tr.z, 11);
    if (tree.visible) tree.material.color.setScalar(Math.max(0.6, lit));
    arT -= dt; if (arT <= 0) { arT = 3; const s = site('arch'); if (s && Math.hypot(s.x - me.x, s.z - me.z) < 100) findArch(); else ar.on = false; }
    arch.visible = ar.on && near(ar, 90) && K.inView(o, ar.x, 15, ar.z, 16);
    if (arch.visible) { updParade(dt, t); arch.material.color.setScalar(Math.max(0.6, lit)); }
  };
  WN._hideAll = () => { for (const m of [maze, pyr, tree, arch]) if (m) m.visible = false; };
  WN._m = () => ({ maze, pyr, tree, arch, mz, py, tr, ar, uLb, uAn });
})(window.G);
