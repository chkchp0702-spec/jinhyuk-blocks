// J-City — 밤 연못 달빛 피아노 건반 징검다리(개구리가 건반을 폴짝폴짝 밟으면 건반이 반짝 + 무지개 음표 — 왕국·창조 밤)
//          · 하늘 높이 비눗방울 열기구를 탄 햄스터 형제(무지갯빛 큰 비눗방울 아래 바구니, 손 흔들고 비눗방울 막대로 작은 방울 후~ — 세 세계 낮)
//          · 비 오는 날 버섯 버스 정류장(빨간 버섯 지붕 아래 고양이·강아지가 비를 피하다 무당벌레 버스가 오면 차례로 폴짝 타요 — 왕국·창조 비)
//          · 전쟁 세상 성벽 위 꼬마 요리사 병사(큰 냄비에 수프를 휘휘, 김 모락모락·당근 둥실, 이기면 국자 들고 만세 + 하트)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 위치·체력을 보고 그리기만 해요).
// 그리기 호출: 피아노 1(밤) · 햄스터 1(낮) · 버스 정류장 1(비) · 요리사 1(전쟁) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const M = G.Melody = {};
  let K, piano, hams, stop, chef, key = '', pondT = 0, wallT = 0, stopT = 0;
  const pk = { on: false, x: 0, z: 0, r: 0 }, bs = { on: false, x: 0, y: 0, z: 0 }, hb = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0 };
  const uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uW = { value: -1 };
  const CQ = [new THREE.Vector3(), new THREE.Vector3()]; // 요리사 자리(세상 좌표) — 몸은 가까운 요리사 자리에 두고 셰이더엔 떨어진 만큼만 (C.slim 이 바르게 재요)
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const YAW = 'vec3 yaw(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }';
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const KW = 0.62, NK = 8; // 건반 간격·흰 건반 수

  M.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, animLambert, RB } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8, OR = 0xff9a2a;
    const note = (A, c) => [sph(0.11, 0, 0, 0, 1.25, 0.9, 0.6, c, A, 8, 5), beam([0.11, 0.02, 0], [0.11, 0.42, 0], 0.035, c, A), bx(0.2, 0.06, 0.05, 0.19, 0.38, 0, c, A, 0, 0, -0.5)];

    // ---------- 🎹🐸 밤 연못 달빛 피아노 건반 (건반은 x 로 늘어서요, 가운데 0) ----------
    const p = [];
    for (let i = 0; i < NK; i++) { const x = (i - 3.5) * KW, A = { aK: i + 1 };
      p.push(bx(0.56, 0.14, 1.5, x, 0, 0, i % 2 ? 0xf4f6ff : 0xfffdf4, A), bx(0.56, 0.05, 0.12, x, 0.09, 0.66, RB[i % 7], Object.assign({ aGl: 0.6 }, A))); // 흰 건반 + 앞 무지개 띠
      p.push(cyl(0.38, 0.38, 0.01, x, -0.06, 0.2, RB[i % 7], { aK: i + 1, aRf: 1, aGl: 0.4 }, 10)); } // 물에 비친 빛
    for (const j of [0, 1, 3, 4, 5]) p.push(bx(0.32, 0.14, 0.86, (j - 3) * KW, 0.1, -0.3, 0x2a2440, { aBk: j + 1, aGl: 0.2 }), bx(0.2, 0.02, 0.6, (j - 3) * KW, 0.18, -0.3, 0x6a5aa8, { aBk: j + 1, aGl: 0.8 })); // 검은 건반 (위에 보랏빛 반짝)
    { const F = { aFr: 1 }; // 꼬마 개구리 (+x 를 보고 만들어요)
      p.push(sph(0.22, 0, 0.18, 0, 1.15, 0.8, 1, 0x5ad04a, F, 10, 6), sph(0.16, 0.06, 0.1, 0, 1, 0.6, 0.9, 0xc8f07a, F, 8, 5)); // 몸·배
      for (const s of [-1, 1]) { p.push(sph(0.08, 0.1, 0.36, s * 0.1, 1, 1, 1, 0x5ad04a, F, 7, 5), sph(0.055, 0.15, 0.38, s * 0.1, 1, 1, 1, WH, F, 6, 4), sph(0.03, 0.19, 0.39, s * 0.1, 1, 1, 1, BK, F, 4, 3), sph(0.04, 0.2, 0.18, s * 0.13, 0.4, 0.6, 1, PK, F, 4, 3));
        p.push(sph(0.07, -0.12, 0.04, s * 0.16, 1.6, 0.5, 1, 0x4ab83a, { aFr: 1, aLg: s }, 6, 4)); } // 눈·볼·뒷다리
      p.push(bx(0.06, 0.02, 0.14, 0.24, 0.18, 0, 0xd84a6a, F)); // 웃는 입
      p.push(sph(0.06, 0.16, 0.06, -0.07, 1, 0.7, 1.4, GD, F, 5, 4), sph(0.06, 0.16, 0.06, 0.07, 1, 0.7, 1.4, GD, F, 5, 4), sph(0.03, 0.17, 0.06, 0, 1, 1, 1, 0xff8a2a, F, 4, 3)); // 노란 나비넥타이
      p.push({ g: new THREE.ConeGeometry(0.09, 0.2, 8), m: mtx(-0.02, 0.48, 0, 0, 0, 0.2), c: 0x6a5aff, a: F }, sph(0.035, -0.04, 0.59, 0, 1, 1, 1, GD, Object.assign({ aGl: 1.6 }, F), 4, 3)); } // 별 고깔
    for (let j = 0; j < 3; j++) p.push(...note({ aNt: j + 1, aGl: 1.4 }, [0xff6aa8, 0x6ae8c8, 0xffd23a][j])); // 무지개 음표
    for (let j = 0; j < 2; j++) p.push({ g: new THREE.TorusGeometry(0.4, 0.02, 3, 16), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xdfeaff, a: { aRg: j + 1, aGl: 0.9 } }); // 착지 물결
    for (let j = 0; j < 8; j++) p.push(sph(0.04, (j - 3.5) * 0.7, 0.5 + (j % 3) * 0.25, (j % 2 ? 0.9 : -0.9), 1, 1, 1, 0xeaf0ff, { aTw: j + 1, aGl: 2.2 }, 4, 3)); // 달빛 반짝이
    const pm = animLambert('moonpiano', `attribute float aGl, aK, aBk, aRf, aFr, aLg, aNt, aRg, aTw; varying float vGl; ${YAW} ${ROT}
      float kx(float i){ return (i - 3.5) * ${KW}; }
      float idx(float n){ return 7.0 - abs(mod(n, 14.0) - 7.0); }`,
      `float pH = 0.55, pf = fract(uTime / pH), pc = idx(floor(uTime / pH));
       vGl = aGl; if (aK > 0.5) { float g = step(abs(pc - (aK - 1.0)), 0.1) * (1.0 - pf); vGl += g * 2.6 + (aRf > 0.5 ? g * 1.2 : 0.0); }
       if (aBk > 0.5) vGl *= 0.6 + 0.6 * max(0.0, sin(uTime * 2.0 + aBk * 1.7));
       if (aTw > 0.5) vGl *= 0.3 + 0.7 * max(0.0, sin(uTime * 3.0 + aTw * 2.1));`, `
        float H = 0.55, n = floor(uTime / H), f = fract(uTime / H), cur = idx(n), nx = idx(n + 1.0);
        if (aK > 0.5 && aRf < 0.5) { float g = step(abs(cur - (aK - 1.0)), 0.1) * (1.0 - f); transformed.y -= g * 0.07; }
        if (aFr > 0.5) { float hop = sin(f * 3.1416); if (aLg != 0.0) { transformed.x -= hop * 0.12; transformed.y -= hop * 0.04; }
          transformed.y *= 1.0 - 0.15 * (1.0 - hop) * step(f, 0.2); if (nx < cur) transformed = yaw(transformed, 3.1416);
          transformed += vec3(mix(kx(cur), kx(nx), f), 0.07 + hop * 0.55, 0.15); }
        if (aNt > 0.5) { float j = aNt - 1.0, nj = n - mod(n - j, 3.0), ag = (n - nj + f) / 3.0, k = idx(nj);
          transformed *= (0.7 + ag * 0.6) * (1.0 - smoothstep(0.75, 1.0, ag)) * smoothstep(0.0, 0.06, ag);
          transformed.xy = rot(transformed.xy, sin(uTime * 4.0 + j) * 0.3); transformed += vec3(kx(k) + sin(ag * 6.0 + j) * 0.25, 0.55 + ag * 1.7, 0.1); }
        if (aRg > 0.5) { float ag = fract(f + (aRg - 1.0) * 0.5), k = aRg < 1.5 ? cur : idx(n - 1.0); transformed *= 0.3 + ag * 1.4; vGl *= 1.0 - ag; transformed += vec3(kx(k), -0.05, 0.4); }
        if (aTw > 0.5) transformed.y += sin(uTime * 1.3 + aTw) * 0.12;
        if (aFr < 0.5 && aNt < 0.5 && aTw < 0.5) transformed.y += sin(uTime * 1.6 + transformed.x * 0.8) * 0.03;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + uNight * 0.16 + min(vGl, 3.0) * (0.12 + uNight * 0.36));'], THREE.DoubleSide);
    piano = new THREE.Mesh(merge(p, ['aGl', 'aK', 'aBk', 'aRf', 'aFr', 'aLg', 'aNt', 'aRg', 'aTw']), pm); piano.frustumCulled = false; piano.visible = false; scene.add(piano);

    // ---------- 🐹🫧 비눗방울 열기구 햄스터 형제 (나를 보는 쪽 +z) ----------
    const h = [], HO = 0xf0a860, HC = 0xfff0d8;
    h.push(cyl(0.52, 0.42, 0.5, 0, 0.1, 0, 0xb07a3a, null, 14), cyl(0.53, 0.53, 0.08, 0, 0.36, 0, 0x8a5a2a, null, 14), cyl(0.5, 0.48, 0.07, 0, 0.12, 0, 0xffd23a, null, 14)); // 바구니(금빛 띠)
    for (let j = 0; j < 4; j++) { const a = j * 1.5708 + 0.785; h.push(beam([Math.cos(a) * 0.48, 0.38, Math.sin(a) * 0.48], [Math.cos(a) * 0.75, 1.15, Math.sin(a) * 0.75], 0.02, 0xfff4e0)); } // 줄
    h.push(sph(0.08, 0.38, 0.5, 0.42, 1, 1, 1, 0xff6a8a), sph(0.08, -0.38, 0.5, 0.42, 1, 1, 1, 0x6ab0ff)); // 바구니 꽃 장식
    for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, A = { aHm: k + 1 }, x = s * 0.21;
      h.push(sph(0.2, x, 0.6, 0.05, 1.05, 0.95, 0.95, HO, A, 10, 7), sph(0.13, x, 0.55, 0.17, 1.2, 0.8, 0.7, HC, A, 8, 5)); // 머리·하얀 주둥이
      for (const e of [-1, 1]) { h.push(sph(0.07, x + e * 0.13, 0.78, 0.02, 1, 1, 0.5, HO, A, 6, 4), sph(0.04, x + e * 0.13, 0.78, 0.04, 1, 1, 0.4, PK, A, 4, 3)); // 귀
        h.push(sph(0.032, x + e * 0.075, 0.64, 0.21, 1, 1.1, 0.6, BK, A, 4, 3), sph(0.045, x + e * 0.13, 0.55, 0.19, 1, 0.7, 0.6, 0xff8aa0, A, 4, 3)); } // 눈·볼
      h.push(sph(0.025, x, 0.58, 0.25, 1, 0.8, 1, 0xff6a8a, A, 4, 3)); // 코
      if (!k) h.push(sph(0.15, x, 0.78, 0.02, 1.1, 0.5, 1.1, 0xe83a3a, A, 8, 4), bx(0.16, 0.03, 0.14, x, 0.74, 0.14, 0xe83a3a, A)); // 빨간 모자
      else h.push(sph(0.05, x + 0.1, 0.8, 0.0, 1.4, 0.8, 0.6, 0x5ab0ff, A, 5, 4), sph(0.05, x + 0.18, 0.8, 0.0, 1.4, 0.8, 0.6, 0x5ab0ff, A, 5, 4)); // 파란 리본
      const W = { aHm: k + 1, aWv: k ? 2 : 1 }; h.push(beam([x + s * 0.17, 0.42, 0.1], [x + s * 0.27, 0.62, 0.12], 0.045, HO, W), sph(0.05, x + s * 0.28, 0.64, 0.12, 1, 1, 1, HC, W, 5, 4)); // 흔드는 팔
      if (k) h.push(beam([x + s * 0.28, 0.64, 0.12], [x + s * 0.5, 0.86, 0.2], 0.018, 0xff8ad0, W), { g: new THREE.TorusGeometry(0.07, 0.015, 4, 10), m: mtx(x + s * 0.53, 0.9, 0.2, 0, 0.6, 0), c: 0xffd23a, a: W }); } // 비눗방울 막대
    h.push(sph(0.16, -0.55, 3.0, 1.15, 1.2, 0.7, 0.4, WH, { aGl: 2.4 }, 8, 5), sph(0.06, -0.3, 3.3, 1.3, 1, 1, 0.5, WH, { aGl: 2.4 }, 5, 4)); // 큰 방울 반짝 하이라이트
    h.push(sph(1.45, 0, 2.35, 0, 1, 0.95, 1, 0xffffff, { aBb: 1 }, 18, 12)); // 큰 비눗방울
    for (let j = 0; j < 7; j++) h.push(sph(0.11 + (j % 3) * 0.05, 0, 0, 0, 1, 1, 1, 0xffffff, { aBb: 1, aSb: j + 1 }, 7, 5)); // 작은 방울
    const hm = animLambert('hamsterbubble', `attribute float aGl, aHm, aWv, aBb, aSb; varying float vGl, vAl; ${YAW}
      vec3 rbw(float t){ return 0.62 + 0.38 * cos(6.2832 * (vec3(t) + vec3(0.0, 0.33, 0.67))); }`, 'vGl = aGl; vAl = 1.0;', `
        float bob = sin(uTime * 0.9) * 0.18;
        if (aSb > 0.5) { float j = aSb, s2 = fract(uTime * 0.28 + j * 0.143); transformed *= smoothstep(0.0, 0.1, s2) * (1.0 - smoothstep(0.8, 1.0, s2)) * (0.6 + s2 * 0.6);
          transformed += vec3(0.75 + s2 * 2.6 + sin(s2 * 9.0 + j) * 0.3, 0.92 + s2 * 1.4 + sin(uTime * 2.0 + j) * 0.1, 0.2 + sin(j * 2.3) * 0.5 * s2); }
        else if (aBb > 0.5) { transformed.y = 2.35 + (transformed.y - 2.35) * (1.0 + 0.035 * sin(uTime * 2.3)); transformed.x *= 1.0 - 0.025 * sin(uTime * 2.3); }
        if (aWv > 0.5) { float s = aWv < 1.5 ? -1.0 : 1.0, a = (aWv < 1.5 ? sin(uTime * 7.0) * 0.5 : sin(uTime * 2.2) * 0.25) * s; vec2 q = transformed.xy - vec2(s * 0.38, 0.42); transformed.xy = vec2(s * 0.38, 0.42) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
        if (aHm > 0.5) transformed.y += abs(sin(uTime * 3.0 + aHm * 1.6)) * 0.05;
        transformed.y += bob; transformed.x += sin(uTime * 0.6) * 0.12;
        if (aBb > 0.5) { vec4 mv = modelViewMatrix * vec4(transformed, 1.0); float fr = 1.0 - abs(dot(normalize(transformedNormal), normalize(-mv.xyz)));
          vAl = 0.16 + fr * fr * 0.7; vColor = rbw(fr * 1.2 + uTime * 0.12 + transformed.y * 0.15) * (0.75 + fr * 0.4); vGl = 0.5 + fr * 0.8; }`,
      ['varying float vGl, vAl;', 'totalEmissiveRadiance += vColor * (0.24 + min(vGl, 2.4) * 0.3); diffuseColor.a *= vAl;'], THREE.DoubleSide);
    hm.transparent = true; hm.fog = false;
    hams = new THREE.Mesh(merge(h, ['aGl', 'aHm', 'aWv', 'aBb', 'aSb']), hm); hams.frustumCulled = false; hams.visible = false; hams.renderOrder = 2; scene.add(hams);

    // ---------- 🍄🚌 비 오는 날 버섯 버스 정류장 (나를 보는 쪽 +z, 버스는 앞(+z 1.7)을 -x → +x 로 지나가요) ----------
    const b = [], CAP = 0xe8403a, CRM = 0xfff0d0;
    b.push(sph(1.55, 0, 2.55, -0.2, 1, 0.45, 1, CAP, null, 16, 8), cyl(1.42, 1.42, 0.06, 0, 2.42, -0.2, CRM, null, 16)); // 버섯 지붕·크림 안쪽
    for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.3, r = j % 2 ? 1.05 : 0.6; b.push(sph(0.17, Math.cos(a) * r, 2.55 + Math.sqrt(Math.max(0, 1 - (r / 1.55) * (r / 1.55))) * 0.68, -0.2 + Math.sin(a) * r, 1, 0.35, 1, WH, null, 7, 4)); } // 하얀 점
    b.push(sph(0.22, 0, 3.27, -0.2, 1, 0.5, 1, WH, null, 8, 4));
    b.push(cyl(0.2, 0.26, 2.45, 0, 1.22, -0.75, CRM, null, 10)); // 버섯 기둥
    b.push(bx(2.0, 0.1, 0.5, 0, 0.5, -0.35, 0xb07a4a), bx(2.0, 0.42, 0.08, 0, 0.78, -0.58, 0xc88a5a)); // 의자·등받이
    for (const x of [-0.85, 0.85]) b.push(bx(0.08, 0.45, 0.4, x, 0.23, -0.35, 0x8a5a3a));
    b.push(beam([1.75, 0, -0.1], [1.75, 2.0, -0.1], 0.05, 0xc8c8d0), cyl(0.3, 0.3, 0.05, 1.75, 2.1, -0.06, GD, null, 14), bx(0.3, 0.16, 0.02, 1.75, 2.1, -0.03, 0x4ab84a), sph(0.03, 1.66, 2.0, -0.03, 1, 1, 1, BK), sph(0.03, 1.84, 2.0, -0.03, 1, 1, 1, BK)); // 정류장 표지판 (노란 동그라미에 초록 버스)
    for (let j = 0; j < 6; j++) { b.push(sph(0.045, 0, 0, 0, 1, 1.5, 1, 0xbfe8ff, { aDp: j + 1, aGl: 1.2 }, 4, 3)); } // 처마 물방울
    b.push(cyl(0.7, 0.7, 0.02, -1.2, 0.03, 0.9, 0x6ab8e8, { aGl: 0.5 }, 14)); // 물웅덩이
    for (let j = 0; j < 2; j++) b.push({ g: new THREE.TorusGeometry(0.3, 0.018, 3, 14), m: mtx(-1.2, 0.05, 0.9, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { aRp: j + 1, aGl: 0.8 } });
    for (let k = 1; k <= 3; k++) { const A = { aLb: k }; // 12/29 지붕 물방울 미끄럼 무당벌레 (+x 로 미끄러져요)
      b.push(sph(0.09, 0, 0.0, 0, 1.6, 0.55, 1.25, 0xbfe8ff, { aLb: k, aLw: 2, aGl: 1.3 }, 8, 5), sph(0.03, 0.05, 0.04, 0.05, 1, 1, 1, WH, { aLb: k, aLw: 2, aGl: 2 }, 4, 3)); // 물방울 썰매 · 반짝
      b.push(sph(0.07, 0, 0.07, 0, 1.15, 0.55, 1, BK, A, 7, 4), sph(0.042, 0.085, 0.07, 0, 1, 0.9, 1, BK, A, 6, 4)); // 몸 · 머리
      for (const t of [-1, 1]) { b.push(sph(0.012, 0.115, 0.085, t * 0.022, 1, 1, 1, WH, A, 4, 3), beam([0.1, 0.1, t * 0.015], [0.14, 0.15, t * 0.04], 0.008, BK, A));
        b.push(sph(0.066, 0, 0.09, t * 0.032, 1.15, 0.5, 0.55, 0xff3a2a, { aLb: k, aLw: t }, 7, 4), sph(0.016, 0.01, 0.12, t * 0.04, 1, 0.5, 1, BK, { aLb: k, aLw: t }, 4, 3), sph(0.012, -0.04, 0.11, t * 0.035, 1, 0.5, 1, BK, { aLb: k, aLw: t }, 4, 3)); } } // 눈 · 더듬이 · 빨간 날개 · 점
    // 고양이(1)·강아지(2) — 의자에 앉아 +z 를 봐요
    const pet = (k, A) => { const q = [], c0 = k ? 0xffffff : 0xffa64a, c1 = k ? 0x9a6a3a : 0xffd8a8;
      q.push(sph(0.2, 0, 0.2, 0, 1, 1.1, 0.9, c0, A, 9, 6), sph(0.13, 0, 0.16, 0.12, 1, 1.1, 0.7, c1, A, 7, 5)); // 몸·배
      q.push(sph(0.18, 0, 0.5, 0.04, 1.1, 1, 1, c0, A, 10, 7), sph(0.09, 0, 0.45, 0.18, 1.2, 0.8, 0.8, c1, A, 6, 4), sph(0.03, 0, 0.48, 0.24, 1, 0.8, 1, k ? BK : 0xff7a9a, A, 4, 3)); // 머리·주둥이·코
      for (const s of [-1, 1]) { q.push(sph(0.03, s * 0.07, 0.55, 0.19, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.035, s * 0.12, 0.46, 0.17, 1, 0.6, 0.6, PK, A, 4, 3));
        if (k) q.push(sph(0.08, s * 0.17, 0.52, 0.0, 0.6, 1.4, 0.8, s > 0 ? c1 : c0 === 0xffffff ? 0xc89a6a : c0, A, 6, 4)); // 축 처진 귀
        else q.push({ g: new THREE.ConeGeometry(0.07, 0.16, 4), m: mtx(s * 0.1, 0.68, 0.02, 0, 0, -s * 0.25), c: c0, a: A }); // 뾰족 귀
        q.push(sph(0.05, s * 0.09, 0.05, 0.16, 1, 0.7, 1.3, k ? WH : c1, A, 5, 4)); } // 앞발
      if (!k) for (let j = 0; j < 3; j++) q.push(bx(0.2, 0.025, 0.03, 0, 0.62 - j * 0.04, 0.0, 0xd8782a, A)); // 고양이 줄무늬
      else q.push(bx(0.26, 0.05, 0.22, 0, 0.36, 0.02, 0x3a8aff, A), sph(0.035, 0, 0.33, 0.13, 1, 1, 1, GD, A, 4, 3)); // 강아지 파란 목줄·방울
      q.push(beam([0, 0.08, -0.16], [0, 0.32, -0.32], 0.04, k ? c0 : 0xffa64a, Object.assign({ aTl: 1 }, A))); // 꼬리 살랑
      return q; };
    b.push(...pet(0, { aPt: 1 }), ...pet(1, { aPt: 2 }));
    { const A = { aBs: 1 }, RD = 0xe8302a; // 무당벌레 버스 (+x 로 달려요, 문은 정류장 쪽 -z)
      b.push(bx(1.9, 0.75, 0.95, 0, 0.62, 0, RD, A), sph(0.62, 0, 1.0, 0, 1.55, 0.65, 0.78, RD, A, 12, 6), bx(1.92, 0.08, 0.97, 0, 0.27, 0, 0x2a2a2a, A)); // 몸·둥근 지붕·아래 띠
      b.push(bx(0.08, 0.5, 0.97, 0, 0.95, 0, BK, A)); // 가운데 날개 선
      for (const [x, z] of [[-0.55, 0.49], [0.5, 0.49], [-0.55, -0.49], [0.5, -0.49], [-0.1, 0.49], [0.15, -0.49]]) b.push(sph(0.11, x, 0.55, z, 1, 1, 0.25, BK, A, 6, 4)); // 까만 점
      for (const x of [-0.6, 0.0, 0.55]) for (const z of [0.48, -0.48]) b.push(bx(0.38, 0.26, 0.02, x, 0.98, z, 0xbfe8ff, { aBs: 1, aGl: 0.8 }));
      b.push(bx(0.02, 0.32, 0.6, 0.96, 0.92, 0, 0xbfe8ff, { aBs: 1, aGl: 0.8 })); // 앞 유리
      for (const z of [-0.3, 0.3]) b.push(sph(0.1, 0.96, 0.5, z, 0.4, 1, 1, 0xfff4a0, { aBs: 1, aGl: 2.4 }, 6, 4), beam([0.55, 1.35, z * 0.6], [0.8, 1.7, z * 1.2], 0.025, BK, A), sph(0.06, 0.8, 1.72, z * 1.2, 1, 1, 1, BK, A, 5, 4)); // 전조등·더듬이
      for (const x of [-0.6, 0.6]) for (const z of [-0.5, 0.5]) b.push({ g: new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), m: mtx(x, 0.2, z, Math.PI / 2, 0, 0), c: 0x2a2a2a, a: { aBs: 1, aWh: 1, aWx: x } }, { g: new THREE.CylinderGeometry(0.08, 0.08, 0.13, 6), m: mtx(x, 0.2, z, Math.PI / 2, 0, 0), c: GD, a: { aBs: 1, aWh: 1, aWx: x } });
      b.push(sph(0.15, 0.7, 1.0, 0.0, 1, 1, 1, 0x5ad04a, A, 7, 5), sph(0.045, 0.82, 1.1, -0.06, 1, 1, 1, WH, A, 4, 3), sph(0.045, 0.82, 1.1, 0.06, 1, 1, 1, WH, A, 4, 3)); // 개구리 기사님
      b.push(sph(0.09, -0.6, 0.98, -0.47, 1, 1, 0.6, 0xffa64a, { aBs: 1, aIn: 1 }, 6, 4), sph(0.09, 0.0, 0.98, -0.47, 1, 1, 0.6, WH, { aBs: 1, aIn: 2 }, 6, 4)); // 창문의 고양이·강아지 얼굴
      for (let j = 0; j < 4; j++) b.push(sph(0.12, -1.05, 0.3, 0, 1, 1, 1, 0xe8eef4, { aBs: 1, aPf: j + 1 }, 5, 4)); } // 뒤 뽀얀 김
    const bm = animLambert('busstop', `attribute float aGl, aDp, aRp, aPt, aTl, aBs, aWh, aWx, aIn, aPf, aLb, aLw; varying float vGl; ${YAW} ${ROT}
      float busX(float u){ if (u < 0.28) return -7.5; if (u < 0.45) { float m = (u - 0.28) / 0.17; return -7.5 + 7.5 * (1.0 - (1.0 - m) * (1.0 - m)); } if (u < 0.64) return 0.0; float m = clamp((u - 0.64) / 0.18, 0.0, 1.0); return 7.5 * m * m; }`, 'vGl = aGl;', `
        float u = fract(uTime / 20.0), bxp = busX(u);
        if (aLb > 0.5) { float cy = uTime / 4.0 + aLb / 3.0, ph = fract(cy), an = aLb * 2.094 + floor(cy) * 0.9, r, fl = 0.0; vec3 p = transformed;
          if (ph < 0.12) r = 0.22; else if (ph < 0.72) { float m = (ph - 0.12) / 0.6; r = 0.22 + 1.26 * m * m; } else { fl = (ph - 0.72) / 0.28; r = mix(1.48, 0.22, fl); }
          if (aLw > 1.5) p *= step(0.1, ph) * step(ph, 0.72);
          if (aLw != 0.0 && aLw < 1.5) { float op = sin(fl * 3.1416); vec2 q = rot(vec2(p.z, p.y - 0.07), aLw * op * (1.0 + 0.3 * sin(uTime * 40.0))); p.z = q.x; p.y = q.y + 0.07; }
          float rr = min(r / 1.55, 0.97), sl = -0.6975 * rr / 1.55 / sqrt(1.0 - rr * rr);
          p.xy = rot(p.xy, atan(sl) * (1.0 - fl)); p *= 2.1 * smoothstep(0.0, 0.05, ph);
          float yy = 2.55 + 0.6975 * sqrt(1.0 - rr * rr) + 0.04 + sin(fl * 3.1416) * 0.9;
          transformed = yaw(p, -an) + vec3(cos(an) * r, yy, -0.2 + sin(an) * r); }
        if (aDp > 0.5) { float s2 = fract(uTime * 0.9 + aDp * 0.37); transformed *= 1.0 - smoothstep(0.85, 1.0, s2); float da = aDp * 1.047 - 0.547; transformed += vec3(cos(da) * 1.5, 2.38 - s2 * 2.3, -0.2 + sin(da) * 1.5); }
        if (aRp > 0.5) { float ag = fract(uTime * 0.7 + (aRp - 1.0) * 0.5); transformed.xz = (transformed.xz - vec2(-1.2, 0.9)) * (0.3 + ag * 1.6) + vec2(-1.2, 0.9); vGl *= 1.0 - ag; }
        if (aPt > 0.5) { float k = aPt - 1.0, sx = k < 0.5 ? -0.45 : 0.45, t0 = 0.47 + k * 0.07, tb = 0.84 + k * 0.04;
          if (aTl > 0.5) transformed.x += sin(uTime * (k < 0.5 ? 3.0 : 9.0)) * 0.6 * (transformed.y - 0.08);
          transformed.xz = rot(transformed.xz, sin(uTime * 0.7 + k * 2.0) * 0.3 * step(u, 0.45)); transformed.y += abs(sin(uTime * 2.0 + k)) * 0.015;
          vec3 seat = vec3(sx, 0.55, -0.3), door = vec3(sx * 0.4, 0.55, 1.15), pp = seat; float vis = 1.0;
          if (u >= t0 && u < t0 + 0.06) { float m = (u - t0) / 0.06; pp = mix(seat, door, m) + vec3(0.0, sin(m * 3.1416) * 0.7, 0.0); transformed = yaw(transformed, atan(door.x - seat.x, door.z - seat.z)); vis = 1.0 - smoothstep(0.8, 1.0, m); }
          else if (u >= t0 + 0.06 && u < tb) vis = 0.0;
          else if (u >= tb) { float wk = min((u - tb) / 0.1, 1.0); vec3 st = vec3(2.8 + k * 0.5, 0.02, 0.5), fr = vec3(sx, 0.02, 0.45);
            if (wk < 0.7) { float m = wk / 0.7; pp = mix(st, fr, m) + vec3(0.0, abs(sin(m * 12.0)) * 0.08, 0.0); transformed = yaw(transformed, -1.5708); vis = smoothstep(0.0, 0.1, m); }
            else { float m = (wk - 0.7) / 0.3; pp = mix(fr, seat, m) + vec3(0.0, sin(m * 3.1416) * 0.5, 0.0); } }
          transformed *= vis; transformed += pp; }
        if (aBs > 0.5) { float sc = smoothstep(-7.5, -5.8, bxp) * (1.0 - smoothstep(5.8, 7.5, bxp));
          if (aWh > 0.5) { vec2 q = transformed.xy - vec2(aWx, 0.2); transformed.xy = vec2(aWx, 0.2) + rot(q, -bxp / 0.2); }
          if (aIn > 0.5) transformed *= step(0.47 + (aIn - 1.0) * 0.07 + 0.06, u);
          if (aPf > 0.5) { float s2 = fract(uTime * 1.5 + aPf * 0.25), mv = step(0.28, u) * (1.0 - step(0.45, u) + step(0.64, u)); transformed *= (1.0 - s2) * mv; transformed += vec3(-s2 * 0.9, s2 * 0.3, (aPf - 2.5) * 0.08); }
          float idle = (u > 0.45 && u < 0.64) ? 0.02 * sin(uTime * 30.0) : 0.0;
          transformed.y += idle + (u > 0.28 && u < 0.82 ? abs(sin(uTime * 9.0)) * 0.02 : 0.0);
          transformed *= sc; transformed += vec3(bxp, 0.0, 1.75); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.08 + min(vGl, 2.4) * 0.3);'], THREE.DoubleSide);
    stop = new THREE.Mesh(merge(b, ['aGl', 'aDp', 'aRp', 'aPt', 'aTl', 'aBs', 'aWh', 'aWx', 'aIn', 'aPf', 'aLb', 'aLw']), bm); stop.frustumCulled = false; stop.visible = false; scene.add(stop);

    // ---------- 👨‍🍳🍲 전쟁 세상 성벽 위 꼬마 요리사 (편마다 하나, 밖(+z)을 보고 만들어요) ----------
    const SC = [[0x2f6fd6, 0x9ad0ff], [0xd64a4a, 0xffb0a0]], c = [], SK = 0xffd8b0;
    for (let sd = 0; sd < 2; sd++) { const A = { aSd: sd + 1 }, X = f => Object.assign({ aSd: sd + 1 }, f), [c0, c1] = SC[sd];
      c.push(bx(1.5, 0.1, 1.5, 0, -0.05, 0.45, 0xb07a4a, A), bx(1.5, 0.03, 0.05, 0, 0.01, 1.18, 0x8a5a3a, A), beam([-0.6, -0.1, 1.1], [-0.6, -0.7, 0.4], 0.05, 0x8a5a3a, A), beam([0.6, -0.1, 1.1], [0.6, -0.7, 0.4], 0.05, 0x8a5a3a, A)); // 나무 받침
      // 냄비 + 불
      for (const a of [0, 2.1, 4.2]) c.push(beam([Math.cos(a) * 0.3, 0.0, 0.6 + Math.sin(a) * 0.3], [Math.cos(a) * 0.22, 0.25, 0.6 + Math.sin(a) * 0.22], 0.03, 0x444450, A));
      c.push(beam([-0.25, 0.04, 0.5], [0.25, 0.04, 0.7], 0.05, 0x8a5a3a, A), beam([-0.25, 0.04, 0.7], [0.25, 0.04, 0.5], 0.05, 0x8a5a3a, A)); // 장작
      for (let j = 0; j < 3; j++) c.push({ g: new THREE.ConeGeometry(0.09 - j * 0.015, 0.26 - j * 0.04, 6), m: mtx((j - 1) * 0.1, 0.17, 0.6 + (j % 2) * 0.04), c: [0xff6a2a, 0xffb02a, 0xffe05a][j], a: X({ aFl: j + 1, aGl: 2.2 }) }); // 불꽃
      c.push(cyl(0.44, 0.34, 0.46, 0, 0.5, 0.6, 0x3a3a44, A, 14, true), cyl(0.34, 0.34, 0.02, 0, 0.28, 0.6, 0x3a3a44, A, 14), { g: new THREE.TorusGeometry(0.44, 0.04, 5, 16), m: mtx(0, 0.73, 0.6, Math.PI / 2, 0, 0), c: GD, a: A }); // 냄비·금 테
      for (const s of [-1, 1]) c.push({ g: new THREE.TorusGeometry(0.08, 0.025, 4, 8, Math.PI), m: mtx(s * 0.47, 0.62, 0.6, 0, 0, s * -1.5708), c: GD, a: A });
      c.push(cyl(0.41, 0.41, 0.02, 0, 0.66, 0.6, 0xff9a3a, X({ aGl: 0.5, aSp: 1 }), 14)); // 수프
      for (let j = 0; j < 4; j++) c.push(sph(0.05, Math.cos(j * 1.6) * 0.22, 0.67, 0.6 + Math.sin(j * 1.6) * 0.22, 1, 0.7, 1, 0xffc07a, X({ aBu: j + 1 }), 5, 3)); // 보글 방울
      c.push({ g: new THREE.ConeGeometry(0.05, 0.16, 5), m: mtx(0.15, 0.68, 0.48, 1.4, 0, 0.3), c: 0xff7a1a, a: X({ aCr: 1 }) }, { g: new THREE.ConeGeometry(0.05, 0.16, 5), m: mtx(-0.18, 0.68, 0.7, 1.5, 0, -0.6), c: 0xff7a1a, a: X({ aCr: 2 }) }, sph(0.06, 0.05, 0.68, 0.78, 1.3, 0.3, 0.8, 0x5ad04a, X({ aCr: 3 }), 5, 3)); // 당근·잎
      for (let j = 0; j < 5; j++) c.push(sph(0.11, 0, 0, 0, 1, 0.9, 1, 0xf4f4f8, X({ aSt: j + 1 }), 6, 4)); // 김
      // 요리사 (뒤 z -0.15, 냄비 왼쪽 옆으로 비켜 서서 얼굴이 보여요)
      const B = X({ aBd: 1 }), c0n = c.length;
      c.push(cyl(0.24, 0.3, 0.55, 0, 0.32, -0.15, c0, B, 10), cyl(0.25, 0.31, 0.46, 0, 0.3, -0.11, WH, B, 10, false, -1.1, 2.2), bx(0.16, 0.12, 0.02, 0, 0.34, 0.17, 0xff8aa0, B)); // 편 색 옷·하얀 앞치마·주머니
      c.push(cyl(0.2, 0.2, 0.08, 0, 0.62, -0.15, c1, B, 10), sph(0.06, 0.12, 0.6, 0.03, 1, 1, 1, c1, B, 5, 4)); // 목수건
      c.push(sph(0.24, 0, 0.84, -0.15, 1, 0.95, 1, SK, B, 10, 7)); // 얼굴
      for (const s of [-1, 1]) c.push(sph(0.035, s * 0.08, 0.88, 0.06, 1, 1.2, 0.6, BK, X({ aEy: 1 }), 4, 3), sph(0.05, s * 0.14, 0.8, 0.04, 1, 0.6, 0.5, 0xff8aa0, B, 4, 3), sph(0.05, s * 0.06, 0.77, 0.07, 1.4, 0.6, 0.7, 0x5a3a2a, B, 5, 3)); // 눈·볼·콧수염
      c.push(sph(0.045, 0, 0.82, 0.09, 1, 1, 1, 0xffa88a, B, 4, 3), bx(0.1, 0.025, 0.02, 0, 0.72, 0.07, 0xc84a5a, B)); // 코·입
      c.push(cyl(0.2, 0.2, 0.3, 0, 1.14, -0.15, WH, B, 12), sph(0.17, -0.1, 1.33, -0.15, 1, 0.8, 1, WH, B, 7, 5), sph(0.17, 0.1, 1.33, -0.15, 1, 0.8, 1, WH, B, 7, 5), sph(0.18, 0, 1.38, -0.12, 1, 0.8, 1, WH, B, 7, 5), sph(0.17, 0, 1.36, -0.28, 1, 0.8, 1, WH, B, 7, 5)); // 높은 요리사 모자
      c.push(bx(0.4, 0.05, 0.04, 0, 1.0, 0.04, c0, B)); // 모자 띠 (편 색)
      c.push(beam([-0.28, 0.5, -0.12], [-0.38, 0.28, 0.02], 0.06, c0, B), sph(0.06, -0.38, 0.27, 0.04, 1, 1, 1, SK, B, 5, 4)); // 왼팔 (허리에 손)
      { const L = X({ aLd: 1 }); c.push(beam([0.28, 0.5, -0.1], [0.45, 0.62, 0.25], 0.06, c0, L), sph(0.065, 0.45, 0.63, 0.27, 1, 1, 1, SK, L, 5, 4), beam([0.47, 0.88, 0.33], [0.42, 0.47, 0.58], 0.025, 0xc8a060, L), sph(0.08, 0.42, 0.47, 0.6, 1, 0.6, 1, 0xc0c0c8, L, 6, 4)); } // 오른팔 + 국자
      c.push(bx(0.42, 0.16, 0.42, 0, -0.12, -0.15, 0xc88a5a, A), bx(0.46, 0.04, 0.46, 0, -0.03, -0.15, 0xe8a86a, A)); // 꼬마 받침대
      place(c.slice(c0n), mtx(-0.42, 0.18, 0.05)).forEach((q, i) => { c[c0n + i] = q; });
      for (let j = 0; j < 4; j++) { const H = X({ aHt: j + 1, aGl: 1.6 }); c.push(sph(0.07, -0.045, 0, 0, 1, 1, 0.6, 0xff4a7a, H, 5, 4), sph(0.07, 0.045, 0, 0, 1, 1, 0.6, 0xff4a7a, H, 5, 4), { g: new THREE.ConeGeometry(0.1, 0.12, 4), m: mtx(0, -0.07, 0, Math.PI, 0.785, 0), c: 0xff4a7a, a: H }); } // 만세 하트
    }
    const cm = withU(animLambert('chefsoup', `uniform vec3 uQ0, uQ1; uniform float uW; attribute float aGl, aSd, aFl, aSp, aBu, aCr, aSt, aEy, aLd, aHt, aBd; varying float vGl; ${ROT}`, 'vGl = aGl * (aFl > 0.5 ? 0.7 + 0.3 * sin(uTime * 17.0 + aFl * 2.0) : 1.0);', `
        if (aSd > 0.5) { float sd = aSd - 1.0, win = step(abs(uW - sd), 0.1), a = uTime * 2.4 + sd;
          if (aFl > 0.5) { float fl = 1.0 + 0.25 * sin(uTime * 15.0 + aFl * 1.7); transformed.y = 0.04 + (transformed.y - 0.04) * fl; transformed.x += sin(uTime * 9.0 + aFl) * 0.02 * (transformed.y - 0.04) * 4.0; }
          if (aBu > 0.5) { float s2 = fract(uTime * 0.9 + aBu * 0.27); transformed.y += s2 * 0.06; transformed = vec3(0.0, 0.67, 0.6) + (transformed - vec3(0.0, 0.67, 0.6)) * (0.3 + s2 * 1.1) * (1.0 - smoothstep(0.85, 1.0, s2)); }
          if (aCr > 0.5) { vec2 q = transformed.xz - vec2(0.0, 0.6); float r = a * 0.5 + aCr; transformed.xz = vec2(0.0, 0.6) + vec2(q.x * cos(r) - q.y * sin(r), q.x * sin(r) + q.y * cos(r)); transformed.y += sin(uTime * 3.0 + aCr * 2.0) * 0.02; }
          if (aSt > 0.5) { float s2 = fract(uTime * 0.35 + aSt * 0.2); transformed *= (0.5 + s2 * 1.6) * smoothstep(0.0, 0.1, s2) * (1.0 - smoothstep(0.7, 1.0, s2)); transformed += vec3(sin(s2 * 7.0 + aSt) * 0.15 + 0.1 + s2 * 0.45, 0.8 + s2 * 1.3, 0.6 + cos(s2 * 5.0 + aSt) * 0.12); }
          if (aEy > 0.5) { float bl = step(0.94, fract(uTime / 3.3 + sd * 0.4)); transformed.y = mix(transformed.y, 1.06, bl * 0.85 + win * 0.6); }
          if (aLd > 0.5) { vec3 stir = vec3(cos(a) * 0.14, sin(a * 2.0) * 0.02, sin(a) * 0.12); vec3 st2 = transformed + stir * smoothstep(0.1, 0.6, transformed.z + 0.1);
            vec2 q = rot(vec2(transformed.z + 0.05, transformed.y - 0.68), 1.3 + sin(uTime * 8.0) * 0.18); vec3 up = vec3(transformed.x, q.y + 0.68, q.x - 0.05);
            transformed = mix(st2, up, win); }
          if (aHt > 0.5) { float s2 = fract(uTime * 0.45 + aHt * 0.25); transformed *= win * (0.6 + s2 * 0.8) * (1.0 - smoothstep(0.75, 1.0, s2)); transformed += vec3(sin(s2 * 6.0 + aHt * 1.7) * 0.4, 1.5 + s2 * 1.4, 0.2); }
          if (aBd > 0.5 || aLd > 0.5 || aEy > 0.5) transformed.y += win * abs(sin(uTime * 6.0)) * 0.22;
          transformed *= 1.25; transformed += sd < 0.5 ? uQ0 : uQ1; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + uNight * 0.1 + min(vGl, 2.4) * (0.3 + uNight * 0.3));'], THREE.DoubleSide), { uQ0, uQ1, uW });
    chef = new THREE.Mesh(merge(c, ['aGl', 'aSd', 'aFl', 'aSp', 'aBu', 'aCr', 'aSt', 'aEy', 'aLd', 'aHt', 'aBd']), cm); chef.frustumCulled = false; chef.visible = false; scene.add(chef);
  };

  // 피아노 자리: 건반 여덟 개 둘레가 다 물 (다른 연못 장식과 겹치지 않게)
  const PTS = []; for (let a = -2.8; a <= 2.81; a += 0.7) for (const c of [-0.9, 0, 0.9]) PTS.push([a, c]);
  const okAt = (x, z, r) => { const c = Math.cos(r), s = Math.sin(r); for (const [a, b] of PTS) if (!K.isWaterTop(x + a * c + b * s, z - a * s + b * c)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh, G.Eve && G.Eve._m().ps, G.Drift && G.Drift._m().bp]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 8) return true; return false; };
  function findPond(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z);
    for (let x = x0 - 30; x <= x0 + 30; x++) for (let z = z0 - 30; z <= z0 + 30; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 5 || d >= bd) continue; if (!K.isWaterTop(x + 0.5, z + 0.5)) continue;
      for (const r of [0, 1.5708, 0.785, -0.785]) if (okAt(x + 0.5, z + 0.5, r) && !crowd(x + 0.5, z + 0.5)) { bd = d; b = [x + 0.5, z + 0.5, r]; break; } }
    pk.on = !!b; if (b) { pk.x = b[0]; pk.z = b[1]; pk.r = b[2]; piano.position.set(pk.x, G.W.SEA + 0.95, pk.z); piano.rotation.y = pk.r; }
  }
  // 버스 정류장 자리: 내 앞쪽 풀밭(반지름 3 평평), 우산 행렬·우체부·풀밭 장식과 떨어진 곳 — 비 올 때 2초에 한 번
  function findStop(me) {
    const a0 = me.yaw || 0, rp = G.Merry && G.Merry._m().rp, fg = G.Parade && G.Parade._m().fg;
    for (const strict of [true, false]) for (const d of [12, 10, 14, 9, 16, 18]) for (const da of [0.35, -0.35, 0.8, -0.8, 1.3, -1.3, 0, 2.0, -2.0, 2.8]) {
      const a = a0 + da, x = Math.floor(me.x - Math.sin(a) * d) + 0.5, z = Math.floor(me.z - Math.cos(a) * d) + 0.5, y = K.grassAt(x, z); if (y < 0) continue;
      if ([rp, fg].some(q => q && q.on && Math.hypot(q.x - x, q.z - z) < (strict ? 8 : 5))) continue;
      if (strict && G.Treetop._m().sets.some(q => q.spot && Math.hypot(q.spot.x - x, q.spot.z - z) < 5.5)) continue;
      if (strict && [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near].some(f => f && f(x, z, 4))) continue;
      let ok = true; for (let k = 0; k < 8 && ok; k++) { const t = k / 8 * 6.2832; for (const rr of [1.2, 2.2, 3.0]) { const yy = K.grassAt(x + Math.cos(t) * rr, z + Math.sin(t) * rr); if (yy < 0 || Math.abs(yy - y) > 0) { ok = false; break; } } }
      if (ok) { bs.on = true; bs.x = x; bs.y = y; bs.z = z; stop.position.set(x, y, z); stop.rotation.y = Math.round(Math.atan2(me.x - x, me.z - z) / 0.3927) * 0.3927; return; }
    }
    bs.on = false;
  }
  function walls(w) { // 성 옆벽(+z 쪽) 가운데 꼭대기 — 성벽 이 사이(톱니 4·6 사이 5번 칸)
    const z = w.SZ / 2 - 5 + 10, xs = [6 + 5, w.SX - 17 + 5];
    CQ.forEach((u, i) => { u.set(xs[i] + 0.5, w.topSolid(xs[i], z) + 1, z + 0.5); });
  }

  M.update = function (dt, o) {
    if (!piano) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; pk.on = hb.on = bs.on = false; pondT = 0; wallT = 0; stopT = 0; }
    // 🎹 달빛 피아노 (왕국·창조 밤)
    const nOn = peace && walk && o.night > 0.4;
    if (nOn) { pondT -= dt; if (pondT <= 0) { pondT = 3; if (!pk.on || Math.hypot(pk.x - me.x, pk.z - me.z) > 46 || !okAt(pk.x, pk.z, pk.r)) findPond(me); } }
    piano.visible = nOn && pk.on && Math.hypot(pk.x - me.x, pk.z - me.z) < 50 && K.inView(o, pk.x, G.W.SEA + 1.5, pk.z, 5);
    if (piano.visible) piano.material.color.setScalar(Math.max(0.55, lit));
    // 🐹 비눗방울 열기구 (세 세계 낮, 비 올 땐 쉬어요)
    const hOn = walk && !rain && o.night < 0.45;
    if (hOn) { if (hb.on && Math.hypot(hb.x - me.x, hb.z - me.z) > 140) hb.far += dt * 2;
      if (!hb.on || hb.far >= 1) { const a = (me.yaw || 0) - 1.1; hb.x = me.x - Math.sin(a) * 48; hb.z = me.z - Math.cos(a) * 48; hb.y = Math.max(27, me.y + 13); hb.s = hb.on ? 0.01 : 1; hb.on = true; hb.far = 0; }
      hb.s = hb.far ? Math.max(0.01, 1 - hb.far) : Math.min(1, hb.s + dt * 0.8); }
    else hb.on = false;
    hams.visible = hOn && K.inView(o, hb.x, hb.y + 4, hb.z, 12);
    if (hams.visible) { hams.position.set(hb.x, hb.y, hb.z); hams.rotation.y = Math.atan2(me.x - hb.x, me.z - hb.z); hams.scale.setScalar(2.6 * hb.s); hams.material.color.setScalar(Math.max(0.85, lit)); }
    // 🍄 버섯 버스 정류장 (왕국·창조 비)
    const sOn = peace && walk && rain;
    if (sOn) { stopT -= dt; if (stopT <= 0) { stopT = 2; if (!bs.on || Math.hypot(bs.x - me.x, bs.z - me.z) > 40 || K.grassAt(bs.x, bs.z) !== bs.y) findStop(me); } } else bs.on = false;
    stop.visible = sOn && bs.on && K.inView(o, bs.x, bs.y + 1.5, bs.z, 9);
    if (stop.visible) stop.material.color.setScalar(Math.max(0.55, lit));
    // 👨‍🍳 요리사 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { chef.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; walls(w); }
    const S = G.War.S(); let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i; uW.value = ws;
    chef.visible = K.inView(o, CQ[0].x, CQ[0].y + 1, CQ[0].z, 4) || K.inView(o, CQ[1].x, CQ[1].y + 1, CQ[1].z, 4);
    if (chef.visible) { const cp = o.cam.position, n = CQ[0].distanceToSquared(cp) < CQ[1].distanceToSquared(cp) ? CQ[0] : CQ[1]; chef.position.copy(n); uQ0.value.subVectors(CQ[0], n); uQ1.value.subVectors(CQ[1], n); chef.material.color.setScalar(Math.max(0.65, lit)); }
  };
  M._hideAll = () => { piano.visible = hams.visible = stop.visible = chef.visible = false; };
  M._m = () => ({ piano, hams, stop, chef, bs, pk, hb, uW, CQ, uQ0, uQ1 });
})(window.G);
