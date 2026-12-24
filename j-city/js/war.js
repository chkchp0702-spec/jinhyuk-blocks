// J-City — 전쟁 세상: 돈으로 병사를 만들고, 무기·갑옷·금광·시대를 발전시키고, 돌격·전진·후퇴를 명령해요
// 컴퓨터랑 싸우기(양쪽 모두 이 기기에서 계산) / 형제 대결(내 병사는 내 기기, 상대 병사는 상대 기기가 계산하고 서로 알려줌)
// 형제 연합군: 둘이 같은 편(왼쪽 성) vs 더 센 컴퓨터. 먼저 들어온 기기(방장)가 모두 계산하고, 다른 기기는 명령만 보내고 화면을 받아요
//   돈 지갑: 0 = 진혁이, 2 = 진율이, 1 = 컴퓨터. 성은 하나를 같이 지켜요
(function (G) {
  const W = G.W, P = G.P;
  // 같은 시대(등급) 병사는 가격·체력·공격력·공격 속도·이동 속도가 똑같아요. 다른 건 싸우는 방법(가까이/멀리, 특기)뿐
  const TIER = {
    1: { cost: 20, hp: 30, atk: 5, cd: 0.9, spd: 3.0 },
    2: { cost: 40, hp: 38, atk: 6, cd: 1.1, spd: 2.8 },
    3: { cost: 90, hp: 95, atk: 12, cd: 0.9, spd: 4.0 },
    4: { cost: 155, hp: 140, atk: 18, cd: 1.5, spd: 2.2 }};
  const UT = [
    { k: 'sword', n: '검병', age: 1, rng: 1.4, hat: 0x95a5a6 },
    { k: 'archer', n: '궁수', age: 2, rng: 9, hat: 0x27ae60, shot: 1 },
    { k: 'spear', n: '창병', age: 2, rng: 2.1, hat: 0x8e6b3e },
    { k: 'knight', n: '기사', age: 3, rng: 1.7, hat: 0xd0d6dc, horse: 1 },
    { k: 'mage', n: '마법사', age: 4, rng: 10, hat: 0x8e44ad, shot: 2, splash: 2.4 },
    { k: 'golem', n: '골렘', age: 4, rng: 2.0, hat: 0x7f8c8d, siege: 3, big: 1 }].map(u => Object.assign(u, TIER[u.age]));
  const UP = {
    mine: { n: '금광', max: 5, cost: l => 60 + l * 60, desc: '돈이 더 빨리 모여요' },
    weapon: { n: '무기', max: 5, cost: l => 80 + l * 80, desc: '병사 공격력 +25%' },
    armor: { n: '갑옷', max: 5, cost: l => 80 + l * 80, desc: '새 병사 체력 +25%' },
    age: { n: '시대', max: 4, cost: l => [0, 150, 350, 700][l] || 0, desc: '새로운 병사가 열려요' }};
  const AGES = ['', '나무 시대', '철 시대', '기사 시대', '마법 시대'];
  const ORD = { charge: '돌격', advance: '전진', retreat: '후퇴', hill: '언덕 차지', flag: '깃발로 모여' }; // flag: 🚩 "여기 모여!" 작전 깃발 (12/16)
  const SIDE_COL = [0x2f6fd6, 0xd64a4a, 0x2fb36a], CASTLE_HP = 1500, COOP_HP = 2250, CAP = 40;
  const Wr = G.War = { UT, UP, AGES, ORD, on: false };
  let pvp = false, coop = false, host = true, myW = 0, hostSeen = 0, coopT0 = 0, mid = '', coopSeen = {}, stQ = {}, me = 0, foe = 1, S = [], units = [], shots = [], nid = 1, ended = false, aiT = 0, sendT = 0, hitQ = { h: [], c: 0 }, foeSeen = 0;

  const twCells = new Set(); // 🏹 궁수탑 블록 칸: 병사는 탑을 그냥 지나가요
  // 병사가 밟는 땅 높이 (나무는 지나가요)
  function groundAt(x, z) {
    x = Math.max(0, Math.min(W.SX - 1, x | 0)); z = Math.max(0, Math.min(W.SZ - 1, z | 0));
    for (let y = W.SY - 1; y >= 0; y--) { const v = W.get(x, y, z); if (v && v !== W.B.LOG && v !== W.B.LEAF && v !== W.B.WATER && !(twCells.size && twCells.has(x + ',' + y + ',' + z))) return y + 1; }
    return 1;
  }
  const castleX = s => (s === 0 ? 6 : W.SX - 17);
  const castleC = s => ({ x: castleX(s) + 5.5, z: W.SZ / 2 - 5 + 5.5 });
  const dirOf = s => (s === 0 ? 1 : -1);
  function newSide() { return { coins: 100, lv: { mine: 0, weapon: 0, armor: 0, age: 1 }, order: 'advance', hp: CASTLE_HP, br: 0 }; }
  Wr.mySide = () => me; Wr.myWallet = () => myW; Wr.S = () => S; Wr.units = () => units; Wr.shots = () => shots; /* 마법 꼬리 그림용 (battle.js) */ Wr.melons = () => mlFly; /* 수박 꼬리 그림용 (runes.js) */ Wr.pvp = () => pvp; Wr.coop = () => coop; Wr.host = () => host;
  Wr.maxHp = side => (coop && side === 1 ? COOP_HP : CASTLE_HP);
  const sideOfW = w => (w === 2 ? 0 : w);
  const wOf = who => (who === 'jy' ? 2 : 0);

  // ---------- 병사 모양 ----------
  // 부위(몸통·팔·다리·말)마다 상자 여러 개를 한 몸으로 합쳐요 → 자세하게 꾸며도 그리기 호출은 오히려 줄어요
  const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
  // 시대가 오르거나 갑옷을 강화하면 새로 만드는 병사 갑옷이 바뀌어요 (그림만: 0 보통 → 1 은빛 강철 → 2 황금). 밝은 쇠·금빛 위로 반짝 빛줄기가 지나가요
  const VCS = new THREE.MeshLambertMaterial({ vertexColors: true });
  VCS.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = G.Carnival.kit.uTime;
    sh.vertexShader = 'varying vec3 vSh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSh = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float uTime;\nvarying vec3 vSh;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float mt = smoothstep(0.62, 0.8, max(vColor.r, vColor.g)) * step(0.45, vColor.g); float b = fract((vSh.y * 0.9 + (vSh.x + vSh.z) * 0.35) * 0.32 - uTime * 0.4); totalEmissiveRadiance += vColor * mt * (0.14 + 0.75 * smoothstep(0.86, 0.95, b) * (1.0 - smoothstep(0.95, 1.0, b))); }`);
  };
  VCS.customProgramCacheKey = () => 'war-shiny';
  const rankOf = w => { const s = S[w]; if (!s || !s.lv) return 0; return s.lv.age >= 4 || s.lv.armor >= 4 ? 2 : s.lv.age >= 3 || s.lv.armor >= 2 ? 1 : 0; };
  const GLOWM = new THREE.MeshBasicMaterial({ color: 0xe3c6ff, fog: false });
  const ORBG = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const PC = {}, _m = new THREE.Matrix4(), _e = new THREE.Euler(), _c = new THREE.Color();
  function merge(list) { // [가로, 높이,깊이, 색, x, y, z, 기울기x, y, z]
    const pos = [], nor = [], col = [];
    for (const b of list) {
      const g = new THREE.BoxGeometry(b[0], b[1], b[2]).toNonIndexed();
      _m.makeRotationFromEuler(_e.set(b[7] || 0, b[8] || 0, b[9] || 0)); _m.setPosition(b[4], b[5], b[6]); g.applyMatrix4(_m);
      _c.setHex(b[3]);
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(_c.r, _c.g, _c.b);
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    return geo;
  }
  const dark = (c, k) => (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k);
  const SKIN = 0xf6d2b0, EYE = 0x222222, STEEL = 0xc9d1d9, STEEL2 = 0x8f99a3, WOOD = 0x8b5a2b, WOOD2 = 0x5e3b1b, BOOT = 0x3b2a1a, GOLDC = 0xf2c230;
  // 사람 병사 한 명의 부위 목록 (모두 앞쪽이 +z)
  function dress(k, rk, sc, sd, core, leg, armL, armR) { // 새 갑옷: rk 1 은빛 강철, 2 황금 테두리·망토·깃털
    const ML = rk > 1 ? 0xffcf45 : 0xe2eaf2, M2 = rk > 1 ? 0xe8edf2 : 0xb4bfca, TR = rk > 1 ? 0xfff6d8 : ML, GEM = 0x6affea;
    if (k !== 'mage') {
      core.push([0.46, 0.34, 0.06, ML, 0, 1.04, 0.17], [0.48, 0.06, 0.07, TR, 0, 1.2, 0.175], [0.48, 0.05, 0.07, TR, 0, 0.87, 0.175], [0.12, 0.12, 0.04, rk > 1 ? GEM : sc, 0, 1.04, 0.205, 0, 0, 0.785]); // 가슴판 + 보석
      for (const a of [armL, armR]) a.push([0.26, 0.17, 0.3, ML, 0, 0.02, 0], [0.28, 0.05, 0.32, TR, 0, -0.07, 0], [0.2, 0.16, 0.22, M2, 0, -0.36, 0]); // 어깨·팔 보호대
      leg.push([0.24, 0.24, 0.27, M2, 0, -0.36, 0.01], [0.25, 0.05, 0.28, TR, 0, -0.25, 0.01]);
    } else {
      for (const a of [armL, armR]) a.push([0.28, 0.1, 0.32, 0xffce3a, 0, 0.04, 0], [0.22, 0.08, 0.24, 0xffce3a, 0, -0.4, 0]);
      core.push([0.64, 0.05, 0.44, 0xffce3a, 0, 0.16, 0], [0.14, 0.14, 0.05, GEM, 0, 1.02, 0.2, 0, 0, 0.785]);
    }
    if (rk > 1 && k !== 'knight') core.push([0.5, 0.72, 0.05, sc, 0, 0.86, -0.22, 0.14], [0.52, 0.06, 0.06, TR, 0, 0.5, -0.275, 0.14], [0.54, 0.1, 0.1, TR, 0, 1.22, -0.17]); // 망토
    if (k === 'sword') { core.push([0.48, 0.06, 0.48, TR, 0, 1.6, 0], [0.09, 0.14 + rk * 0.08, 0.4, sc, 0, 1.86 + rk * 0.03, -0.05]); if (rk > 1) { armR.push([0.1, 0.05, 0.66, 0xfff0a0, 0, -0.52, 0.6]); armL.push([0.06, 0.06, 0.52, TR, 0.13, -0.03, 0.06], [0.06, 0.06, 0.52, TR, 0.13, -0.57, 0.06]); } }
    if (k === 'archer') { // 깃털 모자 · 커다란 활 · 빛나는 촉
      core.push([0.5, 0.06, 0.52, TR, 0, 1.56, 0.02], [0.05, 0.36, 0.12, 0xff5a5a, 0.22, 1.86, -0.08, -0.45], [0.05, 0.26, 0.1, 0xffffff, 0.24, 1.78, 0.0, -0.45]);
      armL.push([0.08, 0.09, 0.3, TR, 0, -0.61, 0], [0.07, 0.07, 0.22, TR, 0, -0.4, 0.5, -0.95], [0.07, 0.07, 0.22, TR, 0, -0.4, -0.5, 0.95]); armR.push([0.1, 0.12, 0.1, rk > 1 ? GEM : 0xffffff, 0, -1.02, 0]);
    }
    if (k === 'spear') { core.push([0.46, 0.2, 0.46, ML, 0, 1.68, 0], [0.5, 0.05, 0.5, TR, 0, 1.61, 0], [0.1, 0.22, 0.1, sc, 0, 1.88, 0]); armR.push([0.16, 0.06, 0.3, TR, 0, -0.5, 1.5], [0.05, 0.22, 0.1, TR, 0, -0.5, 1.36]); armL.push([0.06, 0.06, 0.4, TR, 0.13, 0.0, 0.05], [0.06, 0.06, 0.4, TR, 0.13, -0.6, 0.05]); }
    if (k === 'knight') { // 투구 날개 · 큰 깃털 · 황금 창
      core.push([0.48, 0.07, 0.48, TR, 0, 1.62, 0], [0.1, 0.3 + rk * 0.08, 0.14, sc, 0, 1.94, 0.08], [0.1, 0.24 + rk * 0.08, 0.14, sc, 0, 1.88, -0.1], [0.1, 0.2, 0.14, sc, 0, 1.78, -0.26], [0.54, 0.06, 0.06, TR, 0, 0.5, -0.24, 0.12]);
      for (const d of [-1, 1]) core.push([0.05, 0.14, 0.3, rk > 1 ? 0xfff6d8 : ML, d * 0.27, 1.66, -0.1, 0.5], [0.05, 0.12, 0.22, rk > 1 ? 0xfff6d8 : ML, d * 0.28, 1.78, -0.16, 0.7]);
      armR.push([0.13, 0.13, 0.12, TR, 0, -0.5, 1.2], [0.13, 0.13, 0.12, TR, 0, -0.5, 1.75], [0.3, 0.3, 0.06, TR, 0, -0.5, 0.15]); armL.push([0.06, 0.06, 0.38, TR, 0.13, -0.07, 0.05], [0.06, 0.06, 0.38, TR, 0.13, -0.53, 0.05]);
    }
  }
  function barding(rk, sc) { // 말 갑옷
    const ML = rk > 1 ? 0xffcf45 : 0xe2eaf2, TR = rk > 1 ? 0xfff6d8 : 0xb4bfca, p = [[0.4, 0.16, 0.5, ML, 0, 1.79, 1.02], [0.42, 0.05, 0.52, TR, 0, 1.71, 1.02], [0.7, 0.4, 0.14, ML, 0, 1.0, 0.72], [0.72, 0.06, 0.16, TR, 0, 1.2, 0.72], [0.72, 0.36, 0.34, ML, 0, 1.06, -0.58], [0.74, 0.06, 0.36, TR, 0, 0.89, -0.58], [0.42, 0.14, 0.12, ML, 0, 1.5, 0.82, 0.5], [0.42, 0.14, 0.12, ML, 0, 1.3, 0.94, 0.5]];
    p.push([0.08, 0.3, 0.08, sc, 0, 2.02, 0.9, -0.2]); if (rk > 1) p.push([0.1, 0.16, 0.1, 0xffce3a, 0, 1.95, 1.2, 0.5], [0.06, 0.2, 0.06, 0xfff0a0, 0, 2.08, 1.27, 0.5]); // 깃털 · 황금 뿔
    return p;
  }
  function humanParts(T, sc, rk) {
    const k = T.k, sd = dark(sc, 0.7);
    const shirt = { sword: 0xa4adb5, archer: 0x2e8b57, spear: 0x9c7a4a, knight: 0xd0d6dc, mage: 0x5b2c83 }[k];
    const pants = k === 'mage' ? 0x4a2470 : k === 'knight' ? 0x9aa3ad : 0x34495e;
    const core = [
      [0.52, 0.62, 0.3, shirt, 0, 0.93, 0], // 몸통
      [0.545, 0.44, 0.33, sc, 0, 0.9, 0], // 편 색깔 겉옷
      [0.56, 0.08, 0.345, WOOD2, 0, 0.68, 0], [0.1, 0.08, 0.02, GOLDC, 0, 0.68, 0.18], // 허리띠·버클
      [0.4, 0.4, 0.4, SKIN, 0, 1.45, 0], // 머리
      [0.07, 0.08, 0.02, EYE, -0.09, 1.47, 0.205], [0.07, 0.08, 0.02, EYE, 0.09, 1.47, 0.205], // 눈
      [0.06, 0.06, 0.03, 0xe8a88a, 0, 1.39, 0.21] // 코
    ];
    const leg = [[0.21, 0.5, 0.24, pants, 0, -0.25, 0], [0.23, 0.14, 0.29, BOOT, 0, -0.55, 0.02]];
    const arm = c => [[0.17, 0.46, 0.19, c, 0, -0.2, 0], [0.16, 0.13, 0.17, SKIN, 0, -0.5, 0]];
    let armL = arm(shirt), armR = arm(shirt), glow = null;
    if (k === 'sword') {
      core.push([0.46, 0.17, 0.46, STEEL, 0, 1.66, 0], [0.05, 0.24, 0.42, STEEL2, -0.225, 1.52, -0.01], [0.05, 0.24, 0.42, STEEL2, 0.225, 1.52, -0.01],
        [0.06, 0.18, 0.04, STEEL2, 0, 1.5, 0.225], [0.08, 0.2, 0.34, sc, 0, 1.82, -0.03]);
      armR.push([0.06, 0.06, 0.18, WOOD2, 0, -0.52, 0.1], [0.3, 0.06, 0.07, GOLDC, 0, -0.52, 0.2], [0.08, 0.04, 0.72, STEEL, 0, -0.52, 0.58], [0.05, 0.03, 0.1, 0xffffff, 0, -0.52, 0.96]);
      armL.push([0.05, 0.54, 0.48, sc, 0.12, -0.3, 0.06], [0.055, 0.1, 0.48, 0xffffff, 0.125, -0.3, 0.06], [0.07, 0.14, 0.14, GOLDC, 0.15, -0.3, 0.06], [0.04, 0.58, 0.04, STEEL2, 0.12, -0.3, 0.3], [0.04, 0.58, 0.04, STEEL2, 0.12, -0.3, -0.18]);
    } else if (k === 'archer') {
      core.push([0.46, 0.2, 0.46, 0x27ae60, 0, 1.64, -0.01], [0.46, 0.32, 0.08, 0x27ae60, 0, 1.47, -0.2], [0.2, 0.18, 0.16, 0x1e8449, 0, 1.5, -0.3],
        [0.16, 0.52, 0.16, WOOD, 0.1, 1.0, -0.23, 0, 0, 0.3], [0.14, 0.12, 0.14, 0xffffff, 0.18, 1.3, -0.23, 0, 0, 0.3], [0.04, 0.12, 0.04, 0xe74c3c, 0.14, 1.33, -0.2]);
      // 활은 손에서 팔 방향과 직각으로 → 겨눌 때 세로로 서요
      armL.push([0.06, 0.07, 0.4, WOOD, 0, -0.6, 0], [0.06, 0.06, 0.32, WOOD, 0, -0.52, 0.32, -0.55], [0.06, 0.06, 0.32, WOOD, 0, -0.52, -0.32, 0.55], [0.02, 0.02, 0.92, 0xf5f5f5, 0, -0.4, 0]);
      armR.push([0.03, 0.5, 0.03, 0xd8c090, 0, -0.72, 0], [0.07, 0.08, 0.07, STEEL, 0, -0.98, 0], [0.06, 0.08, 0.02, 0xffffff, 0, -0.5, 0]);
    } else if (k === 'spear') {
      core.push([0.44, 0.13, 0.44, WOOD, 0, 1.68, 0], [0.48, 0.05, 0.48, WOOD2, 0, 1.62, 0], [0.06, 0.12, 0.06, sc, 0, 1.8, 0]);
      armR.push([0.06, 0.06, 2.0, 0xc8a165, 0, -0.5, 0.35], [0.1, 0.1, 0.26, STEEL, 0, -0.5, 1.47], [0.12, 0.05, 0.05, sc, 0, -0.5, 1.28]);
      armL.push([0.05, 0.62, 0.36, sc, 0.12, -0.3, 0.05], [0.055, 0.62, 0.08, 0xffffff, 0.125, -0.3, 0.05]);
    } else if (k === 'knight') {
      core.push([0.46, 0.46, 0.46, STEEL, 0, 1.47, 0], [0.32, 0.05, 0.02, EYE, 0, 1.5, 0.235], [0.04, 0.2, 0.02, STEEL2, 0, 1.38, 0.235],
        [0.08, 0.26, 0.36, sc, 0, 1.82, -0.04], [0.5, 0.78, 0.05, sd, 0, 0.86, -0.19, 0.12], [0.62, 0.14, 0.38, STEEL2, 0, 1.22, 0]);
      armR.push([0.09, 0.09, 2.2, 0xffffff, 0, -0.5, 0.75], [0.1, 0.1, 0.5, sc, 0, -0.5, 0.6], [0.24, 0.24, 0.14, STEEL, 0, -0.5, 0.08], [0.06, 0.06, 0.3, STEEL, 0, -0.5, 1.95], [0.03, 0.3, 0.42, sc, 0, -0.27, 1.5], [0.035, 0.07, 0.44, 0xffffff, 0, -0.27, 1.5], [0.03, 0.16, 0.22, sc, 0, -0.3, 1.2]); // 창 깃발 (편 색)
      armL.push([0.05, 0.46, 0.34, sc, 0.12, -0.3, 0.05], [0.06, 0.12, 0.12, GOLDC, 0.15, -0.3, 0.05]);
    } else if (k === 'mage') {
      core.push([0.58, 0.58, 0.38, shirt, 0, 0.35, 0], [0.62, 0.1, 0.42, sc, 0, 0.1, 0], // 긴 옷자락
        [0.3, 0.24, 0.06, 0xf4f4f4, 0, 1.32, 0.22], [0.2, 0.1, 0.06, 0xf4f4f4, 0, 1.16, 0.22], // 흰 수염
        [0.62, 0.06, 0.62, 0x8e44ad, 0, 1.66, 0], [0.38, 0.2, 0.38, 0x8e44ad, 0, 1.79, 0], [0.26, 0.18, 0.26, 0x8e44ad, 0.03, 1.96, -0.02, 0, 0, -0.15], [0.14, 0.16, 0.14, 0x8e44ad, 0.08, 2.1, -0.04, 0, 0, -0.35],
        [0.39, 0.06, 0.39, GOLDC, 0, 1.72, 0], [0.08, 0.08, 0.02, GOLDC, 0, 1.82, 0.2]);
      armR.push([0.07, 1.4, 0.07, WOOD, 0, -0.32, 0.14], [0.14, 0.06, 0.14, GOLDC, 0, 0.32, 0.14]);
      glow = [0, 0.46, 0.14];
    }
    if (rk) dress(k, rk, sc, sd, core, leg, armL, armR);
    return { core, leg, armL, armR, glow };
  }
  function geoOf(t, side, name, fn, rk) { const key = t + ':' + side + ':' + name + ':' + (rk || 0); return PC[key] || (PC[key] = merge(fn())); }
  function pivot(parent, geo, x, y, z, mat) { const p = new THREE.Group(); p.position.set(x, y, z); p.add(new THREE.Mesh(geo, mat || VC)); parent.add(p); return p; }
  function makeMesh(t, side, col) {
    const T = UT[t], g = new THREE.Group(), body = new THREE.Group(); body.rotation.order = 'YXZ'; g.add(body);
    const hpSide = side; side = col ?? side;
    const sc = SIDE_COL[side], R = { body }, rk = rankOf(side), MT = rk ? VCS : VC;
    let top = 2.25;
    if (T.big) {
      const ST = 0x8e979c, ST2 = 0x6f787d, MOSS = 0x58a83a;
      R.core = new THREE.Mesh(geoOf(t, side, 'core', () => [
        [1.5, 1.2, 0.9, ST, 0, 1.5, 0], [1.56, 0.24, 0.96, sc, 0, 1.25, 0], [0.5, 0.5, 0.1, ST2, 0.3, 1.65, 0.46], [0.1, 0.4, 0.04, 0x444444, -0.4, 1.6, 0.47],
        [0.8, 0.7, 0.72, ST, 0, 2.45, 0], [0.16, 0.12, 0.04, 0xffe066, -0.18, 2.5, 0.37], [0.16, 0.12, 0.04, 0xffe066, 0.18, 2.5, 0.37], [0.6, 0.1, 0.05, 0x444444, 0, 2.27, 0.37],
        [0.82, 0.14, 0.74, MOSS, 0, 2.82, 0], [0.5, 0.14, 0.6, MOSS, -0.5, 2.15, 0], [0.4, 0.14, 0.5, MOSS, 0.55, 2.15, 0.1],
        ...(rk > 1 ? [[0.9, 0.12, 0.82, 0xffce3a, 0, 2.72, 0], [0.16, 0.3, 0.16, 0xffce3a, 0, 2.92, 0.36], [0.16, 0.24, 0.16, 0xffce3a, -0.34, 2.9, 0.3], [0.16, 0.24, 0.16, 0xffce3a, 0.34, 2.9, 0.3], [0.44, 0.44, 0.08, 0xffce3a, 0, 1.7, 0.47, 0, 0, 0.785], [0.28, 0.28, 0.1, 0x6affea, 0, 1.7, 0.49, 0, 0, 0.785]] : [])], rk), MT);
      body.add(R.core);
      const lg = geoOf(t, side, 'leg', () => [[0.6, 0.9, 0.6, ST2, 0, -0.45, 0], [0.66, 0.12, 0.7, 0x555d62, 0, -0.86, 0.04]]);
      R.legL = pivot(body, lg, 0.38, 0.9, 0); R.legR = pivot(body, lg, -0.38, 0.9, 0);
      const ag = geoOf(t, side, 'arm', () => [[0.45, 1.2, 0.45, ST, 0, -0.55, 0], [0.6, 0.5, 0.6, ST2, 0, -1.3, 0], [0.47, 0.18, 0.47, MOSS, 0, -0.05, 0], ...(rk > 1 ? [[0.64, 0.12, 0.64, 0xffce3a, 0, -1.08, 0], [0.5, 0.1, 0.5, 0xffce3a, 0, -0.5, 0]] : [])], rk);
      R.armL = pivot(body, ag, 0.98, 2.0, 0, MT); R.armR = pivot(body, ag, -0.98, 2.0, 0, MT);
      top = 3.3; R.big = true;
    } else {
      const H = humanParts(T, sc, rk);
      let rider = body;
      if (T.horse) {
        const HC = 0x8b5a2b, HD = 0x5e3b1b;
        R.horse = new THREE.Mesh(geoOf(t, side, 'horse', () => [
          [0.62, 0.62, 1.4, HC, 0, 0.95, 0], [0.68, 0.3, 0.7, sc, 0, 1.2, -0.05], [0.7, 0.06, 0.74, GOLDC, 0, 1.06, -0.05],
          [0.36, 0.62, 0.38, HC, 0, 1.35, 0.72, 0.5], [0.34, 0.32, 0.6, HC, 0, 1.62, 0.98], [0.3, 0.2, 0.2, 0x3b2414, 0, 1.56, 1.25],
          [0.08, 0.14, 0.08, HC, -0.1, 1.84, 0.82], [0.08, 0.14, 0.08, HC, 0.1, 1.84, 0.82], [0.12, 0.56, 0.2, HD, 0, 1.55, 0.6, 0.5],
          [0.06, 0.06, 0.02, EYE, -0.175, 1.68, 1.08], [0.06, 0.06, 0.02, EYE, 0.175, 1.68, 1.08], [0.14, 0.55, 0.14, HD, 0, 0.88, -0.78, 0.55],
          [0.38, 0.3, 0.06, STEEL, 0, 1.68, 1.29], ...(rk ? barding(rk, sc) : [])], rk), MT);
        body.add(R.horse);
        const hl = geoOf(t, side, 'hleg', () => [[0.17, 0.62, 0.17, HC, 0, -0.31, 0], [0.2, 0.12, 0.2, 0x2b1d10, 0, -0.62, 0]]);
        R.hlegs = [pivot(body, hl, -0.2, 0.68, 0.55), pivot(body, hl, 0.2, 0.68, 0.55), pivot(body, hl, -0.2, 0.68, -0.55), pivot(body, hl, 0.2, 0.68, -0.55)];
        rider = new THREE.Group(); rider.position.set(0, 0.62, -0.05); body.add(rider); R.rider = rider; top = 3.0;
      }
      R.core = new THREE.Mesh(geoOf(t, side, 'core', () => H.core, rk), MT); rider.add(R.core);
      const lg = geoOf(t, side, 'leg', () => H.leg, rk);
      R.legL = pivot(rider, lg, 0.12, 0.62, 0, MT); R.legR = pivot(rider, lg, -0.12, 0.62, 0, MT);
      if (T.horse) { R.legL.position.x = 0.3; R.legR.position.x = -0.3; R.legL.rotation.set(-0.75, 0, 0.3); R.legR.rotation.set(-0.75, 0, -0.3); }
      R.armL = pivot(rider, geoOf(t, side, 'armL', () => H.armL, rk), 0.35, 1.18, 0, MT);
      R.armR = pivot(rider, geoOf(t, side, 'armR', () => H.armR, rk), -0.35, 1.18, 0, MT);
      if (H.glow) { R.orb = new THREE.Mesh(ORBG, GLOWM); R.orb.position.set(H.glow[0], H.glow[1], H.glow[2]); R.armR.add(R.orb); }
    }
    const bg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x222222, depthTest: false, fog: false }));
    const fg = new THREE.Sprite(new THREE.SpriteMaterial({ color: hpSide === me ? 0x4cd964 : 0xff5a4a, depthTest: false, fog: false }));
    bg.scale.set(1.0, 0.12, 1); fg.scale.set(1.0, 0.12, 1); fg.center.set(0, 0.5); bg.position.y = fg.position.y = top; fg.position.x = -0.5;
    bg.renderOrder = 8; fg.renderOrder = 9; g.add(bg, fg);
    g.scale.setScalar(0.01);
    G.scene.add(g);
    return { g, body, rig: R, bg, fg, wa: 0, wp: Math.random() * 6, born: 0 };
  }

  // 화살: 나무 몸통 + 쇠 촉 + 흰 깃털 (모두 같은 모양을 돌려 써요)
  const ARROWG = merge([[0.05, 0.05, 0.7, 0xd8c090, 0, 0, 0], [0.1, 0.1, 0.14, STEEL, 0, 0, 0.38], [0.14, 0.02, 0.16, 0xffffff, 0, 0, -0.3], [0.02, 0.14, 0.16, 0xffffff, 0, 0, -0.3]]);
  // ---------- 움직임 (걷기·숨쉬기·공격·맞기) ----------
  const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  function animate(u, dt, time) {
    const R = u.rig, k0 = u.T.k;
    // 나타날 때 뿅
    if (u.born < 0.35) { u.born += dt; const x = Math.min(1, u.born / 0.35), s = 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; u.g.scale.setScalar(Math.max(0.01, s) * (u.king ? KING.sc : u.mini ? RD.sc : 1)); }
    // 실제로 움직인 거리만큼 다리가 움직여요 (미끄러지지 않게)
    const mv = u.lx === undefined ? 0 : Math.hypot(u.x - u.lx, u.z - u.lz); u.lx = u.x; u.lz = u.z;
    u.wa += ((u.walk && mv > 0.0004 ? 1 : 0) - u.wa) * Math.min(1, dt * 7);
    u.wp += Math.min(mv, 0.5) * (R.horse ? 2.4 : R.big ? 2.2 : 3.4);
    const wa = u.wa, s = Math.sin(u.wp), c = Math.cos(u.wp);
    // 방향은 부드럽게 돌아요
    if (u.fa === undefined) u.fa = u.face || 0;
    if (u.face !== undefined) u.fa += wrap(u.face - u.fa) * Math.min(1, dt * 9);
    R.body.rotation.y = u.fa;
    const breathe = Math.sin(time * 2.4 + u.ph) * (1 - wa);
    let lean = (R.horse ? 0.03 : 0.1) * wa, bob = Math.abs(c) * (R.big ? 0.1 : 0.07) * wa + breathe * 0.012;
    // 다리·팔 흔들기
    let aL = -s * 0.6 * wa + breathe * 0.04, aR = s * 0.6 * wa - breathe * 0.04, aRz = 0, aRp = 0, aLz = 0;
    if (!R.horse) { R.legL.rotation.x = s * 0.8 * wa; R.legR.rotation.x = -s * 0.8 * wa; }
    else {
      const off = [0, 0.7, Math.PI, Math.PI + 0.7];
      R.hlegs.forEach((l, i) => { l.rotation.x = Math.sin(u.wp + off[i]) * 0.85 * wa; });
      R.horse.rotation.x = Math.sin(u.wp * 2) * 0.05 * wa; bob = Math.abs(Math.sin(u.wp)) * 0.12 * wa + breathe * 0.01;
      R.rider.rotation.x = -Math.sin(u.wp * 2) * 0.05 * wa;
      aL = -0.5; aR = -0.25 + s * 0.05 * wa;
    }
    // 싸우는 자세 (서서 적을 노릴 때)
    const fight = u.fight && wa < 0.5;
    if (fight) {
      if (k0 === 'archer') { aL = -1.5; aR = -1.45; aLz = -0.3; aRz = 0.3; }
      else if (k0 === 'spear') { aR = -0.35; aL = -0.5; }
      else if (k0 === 'sword') { aL = -0.7; aR = -0.4; }
      else if (k0 === 'mage') { aR = -0.6; aL = -0.3; }
      else if (R.big) { aL = aR = -0.4; }
    }
    if (u.tt > 0 && k0 === 'sword') { aL = -2.75; aLz = 0.75; aR = -0.5; bob -= 0.1; } // 🐢 방패를 머리 위로 번쩍
    // 공격 (swing: 0.25초 → 0)
    if (u.swing > 0) {
      const k = 1 - u.swing / 0.25, sn = Math.sin(k * Math.PI);
      if (k0 === 'sword') { aR = k < 0.35 ? -0.4 - 2.2 * (k / 0.35) : -2.6 + 2.4 * ((k - 0.35) / 0.65); R.core.rotation.y = -sn * 0.35; lean += sn * 0.12; }
      else if (k0 === 'spear' || k0 === 'knight') { aRp = sn * 0.5; aR = (k0 === 'spear' ? -0.35 : -0.25) - sn * 0.15; lean += sn * 0.15; }
      else if (k0 === 'archer') { aL = -1.5; aR = -1.45; aLz = -0.3; aRz = 0.3; aRp = -0.3 * (1 - k); }
      else if (k0 === 'mage') { aR = -0.6 - sn * 1.6; }
      else if (R.big) { aL = aR = -2.6 * sn; lean += sn * 0.25; }
    } else if (R.core.rotation.y) R.core.rotation.y *= 0.8;
    if (u.flash > 0) lean -= 0.3; // 맞으면 몸이 뒤로 휘청
    // 싸움이 끝나면: 이긴 편은 만세 춤, 진 편은 시무룩 (그림만)
    if (ended && S.length > 1 && (S[0].hp <= 0 || S[1].hp <= 0)) {
      if (S[u.side].hp > 0) { const h = Math.abs(Math.sin(time * 5.5 + u.ph)); aL = -2.75 + Math.sin(time * 11 + u.ph) * 0.35; aR = -2.75 - Math.sin(time * 11 + u.ph) * 0.35; aLz = -0.25; aRz = 0.25; aRp = 0; lean = -0.05; bob = h * (R.horse ? 0.22 : 0.45); R.body.rotation.y = u.fa + Math.sin(time * 2.75 + u.ph) * 0.8; }
      else { aL = aR = -0.15; lean = 0.28 + Math.sin(time * 1.6 + u.ph) * 0.03; }
    }
    R.armL.rotation.x = aL; R.armL.rotation.z = aLz; R.armR.rotation.x = aR; R.armR.rotation.z = aRz;
    R.armR.position.z = aRp;
    if (R.orb) { const p = 1 + Math.sin(time * 6 + u.ph) * 0.15 + (u.swing > 0 ? 0.8 : 0); R.orb.scale.setScalar(p); R.orb.rotation.y = time * 2; }
    if (u.rd && u.smT > 0) { aR = aL = -2.4 * Math.sin(u.smT / 0.45 * Math.PI); R.armL.rotation.x = aL; R.armR.rotation.x = aR; }
    if (u.smT > 0) u.smT -= dt;
    // 👣 쿵에 튕긴 적: 뒤로 통~ 엉덩방아
    const fall = u.kb || u.fall; u.fk = (u.fk || 0) + ((fall ? 1 : 0) - (u.fk || 0)) * Math.min(1, dt * 12); if (u.fk > 0.02) { lean -= 1.15 * u.fk; bob -= 0.25 * u.fk; }
    R.body.rotation.x = lean;
    R.body.position.y = bob;
  }
  // 쓰러지는 병사 (잠깐 뒤로 넘어졌다가 땅으로 사라져요)
  let corpses = [];
  function disposeUnit(u) { G.scene.remove(u.g); u.bg.material.dispose(); u.fg.material.dispose(); }
  function tickCorpses(dt) {
    for (let i = corpses.length - 1; i >= 0; i--) {
      const c = corpses[i]; c.t += dt;
      const k = Math.min(1, c.t / 0.35);
      c.u.body.rotation.x = -k * k * 1.5; c.u.body.position.y = 0.15 * Math.sin(k * Math.PI);
      if (c.t > 0.7) c.u.g.position.y -= dt * 2;
      if (c.t > 1.2) { disposeUnit(c.u); corpses.splice(i, 1); }
    }
  }
  function addUnit(side, t, id, x, z, w) {
    w = w ?? side;
    const T = UT[t], m = makeMesh(t, side, w), s = S[w];
    const maxhp = Math.round(T.hp * (1 + 0.25 * (s ? s.lv.armor : 0)));
    const u = Object.assign({ id, side, w, t, T, x, z, y: groundAt(x, z), side2: Math.random() < 0.5 ? 1 : -1, jump: 0, hp: maxhp, maxhp, cd: 0, swing: 0, remote: (pvp && side === foe) || (coop && !host), tx: x, tz: z, ph: Math.random() * 6 }, m);
    units.push(u); return u;
  }
  function removeUnit(u, puff) {
    units.splice(units.indexOf(u), 1);
    if (puff) { u.bg.visible = u.fg.visible = false; u.body.visible = true; corpses.push({ u, t: 0 }); if (corpses.length > 30) disposeUnit(corpses.shift().u); }
    else disposeUnit(u);
    if (puff && G.Mon) G.Mon.puff(u.x, u.y + 1, u.z, SIDE_COL[u.side], 8);
  }

  // ---------- 시작 / 다시 하기 ----------
  Wr.init = function (opts) {
    pvp = !!opts.pvp && !opts.coop; coop = !!opts.coop; Wr.on = true;
    me = coop ? 0 : opts.who === 'jy' ? 1 : 0; foe = 1 - me; myW = coop ? wOf(opts.who) : me;
    host = !coop || !!G.Net.off; hostSeen = 0; coopT0 = performance.now();
    riv = false; rivSnap.clear(); hillSnap.clear(); // 새 땅이에요 (🏞 강은 아래에서 깎아요)
    for (const s of [0, 1]) { const r = G.Bld.plan('castle', castleX(s), W.SZ / 2 - 5); r.ops.forEach(o => W.setBlock(o[0], o[1], o[2], o[3])); }
    // 성 앞 깃발
    for (const s of [0, 1]) { const c = castleC(s), x = Math.round(c.x + dirOf(s) * 3), z = Math.round(c.z) + 9, y = W.topSolid(x, z) + 1; for (let k = 0; k < 4; k++) W.setBlock(x, y + k, z, W.B.LOG); W.setBlock(x, y + 4, z, s === 0 ? W.B.GLASS : W.B.BRICK); }
    buildHill();
    let want = false; try { want = localStorage.getItem('jc-warmap') === 'river'; } catch (e) { }
    if (want) setMap(true); // 🏞 강과 다리 전쟁터 (형제 대결·연합군은 진혁이·방장 쪽으로 다시 맞춰요)
    if (!pvp) buildMelon();
    reset(false);
    if (pvp) {
      G.Net.on('war/', 'war/+', (d, rest) => { if (rest.split('/')[1] !== G.Net.other(opts.who)) return; foeState(d); });
      G.Net.on('warhit/', 'warhit/' + opts.who, d => { for (const [id, dmg] of d.h || []) { const u = units.find(v => v.id === id && v.side === me); if (u) hurt(u, dmg); } if (d.c) hurtCastle(me, d.c); });
      G.Net.on('warctl', 'warctl', d => { if (d.w !== opts.who && d.t === 'reset') { reset(false); G.toast('새 전쟁이 시작됐어요!'); } });
    }
    if (coop) {
      G.Net.on('melon/', 'melon/+', melonMsg);
      G.Net.on('coop/', 'coop/+/+', (d, rest) => {
        const [, kind, from] = rest.split('/');
        if (from === opts.who || (from !== 'jh' && from !== 'jy')) return;
        if (kind === 'st') coopState(d, from);
        else if (kind === 'cmd') coopCmd(d, from);
      });
    }
  };
  function reset(send) {
    while (units.length) removeUnit(units[0], false);
    shots.forEach(s => G.scene.remove(s.o)); shots = [];
    corpses.forEach(c => disposeUnit(c.u)); corpses = [];
    S = coop ? [newSide(), newSide(), newSide()] : [newSide(), newSide()]; ended = false; nid = 1 + Math.floor(Math.random() * 1000) * 1000;
    fixN = 0; fixCd = 0; hitAt = [0, 0]; hillOwner = -1; hillN = [0, 0]; hillT = 0;
    fences.slice().forEach(f => dropFence(f, false)); fenN = 0; fenCd = 0;
    towers.slice().forEach(t => dropTower(t, false)); towN = 0; towCd = 0;
    for (const k in flags) delete flags[k]; flagArm = false;
    merging = []; gone = []; melonReset(); rideReset(); ttReset(); gateReset();
    dropCrate(false); crT = CR.first; crLast = null; crShown = 0;
    if (coop) { S[1].hp = COOP_HP; mid = Math.random().toString(36).slice(2, 8); S[2].br = 1; } // 🏞 연합군: 진혁이는 노란 다리, 진율이는 보라 다리부터
    G.warEnd && G.warEnd(null);
    if (send && pvp) G.Net.pub('warctl', { t: 'reset', w: G.Net.me() });
  }
  Wr.restart = () => { if (coop && !host) { coopSend({ c: 'reset' }); return; } reset(true); };
  Wr.spawnPoint = () => { const c = castleC(me); return { x: c.x + dirOf(me) * 10, z: c.z }; };

  // ---------- 명령 / 만들기 / 강화 ----------
  // 연합군: 방장을 찾는 동안(처음 3초)은 잠깐 기다려요
  function notReady(w) { if (coop && !host && !hostSeen && w === myW) { G.toast('연합군 준비 중… 잠깐만요'); return true; } return false; }
  // w: 돈 지갑 (보통은 편과 같아요. 연합군이면 진율이 지갑은 2)
  Wr.canMake = (w, t) => UT[t].age <= S[w].lv.age && S[w].coins >= UT[t].cost && units.filter(u => u.w === w).length < CAP;
  Wr.make = function (w, t) {
    if (ended || !S[w]) return false;
    if (notReady(w)) return false;
    const T = UT[t], s = S[w], side = sideOfW(w), mine = w === myW;
    if (T.age > s.lv.age) { mine && G.toast(T.n + '은 ' + AGES[T.age] + '가 되면 만들 수 있어요'); return false; }
    if (units.filter(u => u.w === w).length >= CAP) { mine && G.toast('병사가 너무 많아요 (최대 ' + CAP + '명)'); return false; }
    if (s.coins < T.cost) { mine && G.toast('돈이 ' + Math.ceil(T.cost - s.coins) + ' 모자라요'); return false; }
    s.coins -= T.cost;
    if (coop && !host) { coopSend({ c: 'make', t }); return true; }
    const c = castleC(side);
    addUnit(side, t, nid++, c.x + dirOf(side) * 7, c.z + (Math.random() - 0.5) * 14, w);
    return true;
  };
  Wr.upgrade = function (w, k) {
    if (notReady(w)) return false;
    const s = S[w], U = UP[k], l = s.lv[k], cost = U.cost(l), mine = w === myW;
    if (l >= U.max) { mine && G.toast(U.n + '은 최고 단계예요'); return false; }
    if (s.coins < cost) { mine && G.toast('돈이 ' + Math.ceil(cost - s.coins) + ' 모자라요'); return false; }
    s.coins -= cost; s.lv[k]++;
    if (k === 'age' && (host || !coop)) giveMini(w);
    if (mine) G.toast(k === 'age' ? AGES[s.lv.age] + '가 되었어요! 새 병사가 열렸어요' : U.n + ' ' + s.lv[k] + '단계!');
    if (coop && !host && mine) coopSend({ c: 'up', k });
    return true;
  };
  Wr.order = function (w, o) {
    if (notReady(w)) return;
    if (o === 'flag' && !S[w].flag) return;
    S[w].order = o;
    if (o !== 'flag' && flags[w]) { delete flags[w]; if (w === myW) flagSend(null); }
    if (w === myW && o !== 'flag') G.toast((coop ? '내 병사 모두 ' : '모두 ') + ORD[o] + '!');
    if (coop && !host && w === myW) coopSend({ c: 'ord', o });
  };

  // ---------- 🔨 성 고치기 망치 (컴퓨터랑·연합군) ----------
  // 내 성 가까이에서 [고치기] → 성 체력 +40. 5초 쉬기 · 한 판 10번 · 처음 체력을 넘지 않아요 · 맞은 지 3초 안엔 못 고쳐요
  const FIX = { hp: 40, cd: 5, max: 10, near: 12, calm: 3000 };
  let fixN = 0, fixCd = 0, hitAt = [0, 0];
  Wr.fixInfo = () => ({ on: !pvp, left: FIX.max - fixN, cd: fixCd, near: Math.hypot(G.P.x - castleC(me).x, G.P.z - castleC(me).z) <= FIX.near });
  function fixFx() {
    const c = castleC(me), y = W.topSolid(Math.floor(c.x), Math.floor(c.z));
    if (G.FX && G.FX.pop) { G.FX.pop(c.x, y + 1.5, c.z, 0xffd23f, 16, 3); G.FX.pop(G.P.x, G.P.y + 1.2, G.P.z, 0xfff3b0, 6, 1.5); }
    if (G.FX && G.FX.sparkle) G.FX.sparkle(castleX(me), y - 9, W.SZ / 2 - 5, 11, 11);
    G.Snd && G.Snd.hammer && G.Snd.hammer();
  }
  // 방장(또는 혼자)이 실제로 성 체력을 올려요
  function applyFix(side) {
    if (ended || performance.now() - hitAt[side] < FIX.calm) return false;
    const mx = Wr.maxHp(side); if (S[side].hp >= mx) return false;
    S[side].hp = Math.min(mx, S[side].hp + FIX.hp); return true;
  }
  Wr.repair = function () {
    if (pvp || ended) return;
    const f = Wr.fixInfo();
    if (fixN >= FIX.max) { G.toastOnce('fixmax', '🔨 이번 판에는 망치를 다 썼어요 (한 판 ' + FIX.max + '번)', 2); return; }
    if (fixCd > 0) { G.toastOnce('fixcd', '🔨 망치 쉬는 중… ' + Math.ceil(fixCd) + '초', 1); return; }
    if (!f.near) { G.toastOnce('fixfar', '🔨 ' + (coop ? '우리' : '내') + ' 성 가까이 가야 고칠 수 있어요', 2); return; }
    if (S[me].hp >= Wr.maxHp(me)) { G.toastOnce('fixfull', '🔨 성이 튼튼해요! 다치면 고쳐 줘요', 2); return; }
    if (performance.now() - hitAt[me] < FIX.calm) { G.toastOnce('fixhit', '🔨 성이 지금 공격받고 있어요! 적을 먼저 물리쳐요', 2); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'fix' }); S[me].hp = Math.min(Wr.maxHp(me), S[me].hp + FIX.hp); }
    else if (!applyFix(me)) return;
    fixN++; fixCd = FIX.cd; fixFx();
    G.toast('🔨 뚝딱뚝딱! ' + (coop ? '우리' : '내') + ' 성 +' + FIX.hp + ' (남은 망치 ' + (FIX.max - fixN) + '번)');
  };

  // ---------- 🪵 나무 울타리 (컴퓨터랑·연합군) ----------
  // [🪵 울타리] → 내 앞 2칸에 나무 울타리(가로 5칸)를 뚝딱! 적 병사는 울타리를 부수느라 멈추고, 우리 병사는 그냥 지나가요
  // 우리 성 쪽 반에만 · 15원 · 한 판 5번 · 30초 뒤 저절로 사라져요 · 형제 대결엔 없어요(서로 막기 싸움 방지)
  const FEN = { cost: 15, max: 5, hp: 220, life: 30, half: 2.5, cd: 1.5 };
  let fences = [], fenN = 0, fenCd = 0, fid = 1 + Math.floor(Math.random() * 1e6);
  const FWOOD = new THREE.MeshLambertMaterial({ color: 0xa8703a }), FDARK = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  const FPOST = new THREE.BoxGeometry(0.2, 1.15, 0.2), FTIP = new THREE.BoxGeometry(0.14, 0.14, 0.14), FRAIL = new THREE.BoxGeometry(0.12, 0.16, FEN.half * 2 + 0.3);
  function fenceSpot() {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const x = Math.round((P.x + fx * 2.2) * 2) / 2, z = Math.max(4, Math.min(W.SZ - 5, Math.round(P.z + fz * 2.2)));
    const c = castleC(me), d = (x - c.x) * dirOf(me);
    return { x, z, ok: d > 6 && Math.abs(x - W.SX / 2) > 9 && (x < W.SX / 2) === (me === 0) };
  }
  function makeFence(id, x, z, side) {
    const g = new THREE.Group(), base = groundAt(x, z);
    let sum = 0;
    for (let k = 0; k < 5; k++) {
      const dz = -FEN.half + k * FEN.half / 2, gy = groundAt(x, z + dz); sum += gy;
      const po = new THREE.Mesh(FPOST, FDARK); po.position.set(0, gy - base + 0.57, dz); g.add(po);
      const tp = new THREE.Mesh(FTIP, FDARK); tp.position.set(0, gy - base + 1.18, dz); tp.rotation.set(0.6, 0, 0.6); g.add(tp);
    }
    const avg = sum / 5 - base;
    for (const h of [0.42, 0.85]) { const r = new THREE.Mesh(FRAIL, FWOOD); r.position.set(0, avg + h, 0); g.add(r); }
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.32), new THREE.MeshBasicMaterial({ color: SIDE_COL[side] })); flag.position.set(0, avg + 1.25, FEN.half); g.add(flag);
    g.position.set(x, base, z); G.scene.add(g);
    return { id, x, z, side, hp: FEN.hp, t: FEN.life, g, shake: 0, base };
  }
  function addFence(x, z, side, id) {
    const f = makeFence(id ?? fid++, x, z, side); fences.push(f);
    G.Snd && G.Snd.fence && G.Snd.fence(false);
    if (G.FX && G.FX.pop) G.FX.pop(x, f.base + 0.8, z, 0xd9a35a, 14, 2.2);
    return f;
  }
  function dropFence(f, broke) {
    const i = fences.indexOf(f); if (i < 0) return;
    fences.splice(i, 1); G.scene.remove(f.g);
    if (G.Mon) G.Mon.puff(f.x, f.base + 0.6, f.z, broke ? 0x8a5a2e : 0xc9a27a, broke ? 10 : 6);
    if (broke && Math.hypot(G.P.x - f.x, G.P.z - f.z) < 30) G.Snd && G.Snd.fence && G.Snd.fence(true);
  }
  // 적 병사가 울타리를 건너려 하면 막혀요
  function fenceBlock(u, nx, nz) {
    for (const f of fences) {
      if (f.side === u.side || Math.abs(nz - f.z) > FEN.half + 0.35) continue;
      if ((u.x - f.x) * (nx - f.x) <= 0 || Math.abs(nx - f.x) < 0.45) return f;
    }
    return null;
  }
  function hitFence(u, f) {
    u.cd = u.T.cd; u.swing = 0.25; u.face = Math.atan2(f.x - u.x, 0);
    if (u.T.shot) shoot(u, f.x, f.base + 0.8, u.z, u.T.shot);
    f.hp -= dmgOf(u) * (u.T.siege || 1); f.shake = 0.15;
    if (f.hp <= 0) dropFence(f, true);
  }
  Wr.fenceInfo = () => { const sp = Wr.on && !pvp ? fenceSpot() : { ok: false }; return { on: !pvp, left: FEN.max - fenN, cd: fenCd, cost: FEN.cost, ok: sp.ok }; };
  Wr.fence = function () {
    if (pvp || ended || !S.length) return;
    if (fenN >= FEN.max) { G.toastOnce('fenmax', '🪵 이번 판에는 울타리를 다 썼어요 (한 판 ' + FEN.max + '번)', 2); return; }
    if (fenCd > 0) { G.toastOnce('fencd', '🪵 뚝딱 준비 중… ' + Math.ceil(fenCd) + '초', 1); return; }
    const sp = fenceSpot();
    if (!sp.ok) { G.toastOnce('fenfar', '🪵 울타리는 ' + (coop ? '우리' : '내') + ' 성 쪽 들판에만 세울 수 있어요 (언덕·성 바로 앞은 안 돼요)', 2); return; }
    const s = S[myW];
    if (s.coins < FEN.cost) { G.toastOnce('fenpoor', '🪵 돈이 ' + Math.ceil(FEN.cost - s.coins) + ' 모자라요', 1.5); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'fence', x: sp.x, z: sp.z }); s.coins -= FEN.cost; if (G.Snd && G.Snd.fence) G.Snd.fence(false); }
    else { s.coins -= FEN.cost; addFence(sp.x, sp.z, me); }
    fenN++; fenCd = FEN.cd;
    G.toast('🪵 뚝딱! 나무 울타리를 세웠어요. 적이 부수느라 멈춰요 (남은 울타리 ' + (FEN.max - fenN) + '번 · 30초 뒤 사라져요)');
  };
  function fenceTick(dt) {
    if (fenCd > 0) fenCd = Math.max(0, fenCd - dt);
    for (const f of fences.slice()) {
      if (host || !coop) { f.t -= dt; if (f.t <= 0) { dropFence(f, false); continue; } }
      if (f.shake > 0) f.shake -= dt;
      const k = Math.max(0, f.hp / FEN.hp);
      f.g.rotation.z = f.shake > 0 ? Math.sin(f.shake * 80) * 0.06 : (1 - k) * 0.12; // 다칠수록 살짝 기울어요
      f.g.position.y = f.base - (f.t < 1 && (host || !coop) ? (1 - f.t) * 1.2 : 0); // 시간이 다 되면 땅으로 쏙
    }
  }

  // ---------- 🏹 내가 올라가는 궁수탑 (J12/17-6 · 컴퓨터랑·연합군) ----------
  // [🏹 탑] → 내 앞 3칸에 나무 탑이 뚝딱(40원, 한 판 2개 — 연합군은 각자 2개). 꼭대기 궁수가 8칸 안 적을 쏙쏙 쏴요.
  // 울타리 4.5칸 안에 세우면 궁수가 2칸 더 멀리 쏴요. 적 병사가 탑을 때려 부술 수 있어요(와르르).
  // 탑 옆에서 [🏹 올라가기] → 꼭대기 마루로 쑥! 거기서 [🏹 쏘기] → 바라보는 쪽 적에게 화살 휙(1초 쉬기).
  // 탑은 진짜 블록(기둥·마루)이라 올라설 수 있어요. 병사들은 탑 기둥을 그냥 지나가요(groundAt 이 탑 칸을 빼고 봐요).
  // 형제 대결엔 없어요(서로 막기 싸움 방지). 연합군은 방장이 계산하고 형제 화면에도 같은 탑이 생겨요.
  const TOW = { cost: 40, max: 2, hp: 450, rng: 8, bonus: 2, cd: 1.3, h: 5, shootCd: 1 };
  let towers = [], towN = 0, towCd = 0, shootCd = 0, tid = 1 + Math.floor(Math.random() * 1e6);
  const TSKIN = new THREE.MeshLambertMaterial({ color: 0xf2c9a0 }), TBOW = new THREE.MeshLambertMaterial({ color: 0x7a4a22 });
  function towerCells(x0, z0, base) {
    const c = [];
    for (let k = 0; k < TOW.h; k++) c.push([x0, base + k, z0, W.B.LOG]);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) c.push([x0 + dx, base + TOW.h, z0 + dz, W.B.PLANK]);
    const bk = -dirOf(me); for (const dz of [-1, 1]) c.push([x0 + bk, base + TOW.h + 1, z0 + dz, W.B.LOG]); // 뒤쪽 기둥 둘만 (앞은 활 쏘는 쪽이라 비워요)
    return c;
  }
  function towerSpot() {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const x0 = Math.floor(P.x + fx * 3), z0 = Math.max(4, Math.min(W.SZ - 5, Math.floor(P.z + fz * 3)));
    const c = castleC(me), d = (x0 + 0.5 - c.x) * dirOf(me);
    let ok = d > 7 && Math.abs(x0 + 0.5 - W.SX / 2) > 10 && (x0 + 0.5 < W.SX / 2) === (me === 0);
    const base = W.topSolid(x0, z0) + 1;
    if (ok) for (const [x, y, z] of towerCells(x0, z0, base)) if (y >= W.SY || W.get(x, y, z)) { ok = false; break; }
    if (ok && towers.some(t => Math.hypot(t.x0 - x0, t.z0 - z0) < 4)) ok = false;
    return { x0, z0, base, ok };
  }
  function makeTower(id, x0, z0, side, w) {
    const base = W.topSolid(x0, z0) + 1, cells = towerCells(x0, z0, base).filter(([x, y, z]) => y < W.SY && !W.get(x, y, z));
    for (const [x, y, z, v] of cells) { W.setBlock(x, y, z, v); twCells.add(x + ',' + y + ',' + z); }
    // 꼭대기 궁수 (장식) + 우리 색 깃발
    const g = new THREE.Group(); g.position.set(x0 + 0.5, base + TOW.h + 1, z0 + 0.5);
    const ar = new THREE.Group(); ar.position.set(dirOf(side) * 0.6, 0, 0.95); g.add(ar);
    const bm = new THREE.MeshLambertMaterial({ color: SIDE_COL[w] ?? SIDE_COL[side] });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.3), bm); body.position.y = 0.55; ar.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), TSKIN); head.position.y = 1.05; ar.add(head);
    const hat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), bm); hat.position.y = 1.26; ar.add(hat);
    for (const sx of [-0.12, 0.12]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.14), TBOW); l.position.set(sx, 0.13, 0); ar.add(l); }
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), TBOW); bow.position.set(0, 0.62, 0.26); ar.add(bow);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), TBOW); pole.position.set(-dirOf(side) * 1, 0.55 + 1, -1); g.add(pole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.5), new THREE.MeshBasicMaterial({ color: SIDE_COL[w] ?? SIDE_COL[side] })); flag.position.set(-dirOf(side) * 1, 1.92, -0.72); g.add(flag);
    G.scene.add(g);
    if (G.FX && G.FX.pop) G.FX.pop(x0 + 0.5, base + 3, z0 + 0.5, 0xd9a35a, 22, 3);
    G.Snd && G.Snd.hammer && G.Snd.hammer();
    const t = { id, x0, z0, x: x0 + 0.5, z: z0 + 0.5, base, side, w, hp: TOW.hp, cd: 0.6, g, ar, cells, shake: 0 };
    towers.push(t); return t;
  }
  function dropTower(t, broke) {
    const i = towers.indexOf(t); if (i < 0) return;
    towers.splice(i, 1); G.scene.remove(t.g);
    const onTop = onTower(t);
    for (const [x, y, z, v] of t.cells) { twCells.delete(x + ',' + y + ',' + z); if (W.get(x, y, z) === v) W.setBlock(x, y, z, 0); }
    if (onTop) { P.y = W.topSolid(Math.floor(P.x), Math.floor(P.z)) + 1; P.vy = 0; }
    if (G.Mon) G.Mon.puff(t.x, t.base + 2.5, t.z, broke ? 0x8a5a2e : 0xc9a27a, broke ? 16 : 8);
    if (broke && Math.hypot(P.x - t.x, P.z - t.z) < 30) { G.Snd && G.Snd.fence && G.Snd.fence(true); if (t.side === me) G.toastOnce('towbrk', '🏹 우리 궁수탑이 와르르 무너졌어요!', 2); }
  }
  const onTower = t => Math.abs(P.x - t.x) < 1.7 && Math.abs(P.z - t.z) < 1.7 && P.y >= t.base + TOW.h + 0.6 && P.y < t.base + TOW.h + 3;
  const myTowerOn = () => towers.find(t => t.side === me && onTower(t)) || null;
  const myTowerNear = () => towers.find(t => t.side === me && !onTower(t) && Math.hypot(P.x - t.x, P.z - t.z) < 4) || null;
  function hitTower(u, t) {
    u.cd = u.T.cd; u.swing = 0.25; u.face = Math.atan2(t.x - u.x, t.z - u.z);
    if (u.T.shot) shoot(u, t.x, t.base + 2, t.z, u.T.shot);
    t.hp -= dmgOf(u) * (u.T.siege || 1); t.shake = 0.15;
    if (t.hp <= 0) dropTower(t, true);
  }
  function towerRange(t) { return TOW.rng + (fences.some(f => f.side === t.side && Math.hypot(f.x - t.x, f.z - t.z) < 4.5) ? TOW.bonus : 0); }
  Wr.towerInfo = () => {
    if (pvp || !Wr.on) return { on: false };
    const sp = towerSpot();
    return { on: true, left: TOW.max - towN, cd: towCd, cost: TOW.cost, ok: sp.ok, near: !ridG && !!myTowerNear(), top: !ridG && !!myTowerOn(), shootCd };
  };
  Wr.tower = function () {
    if (pvp || ended || !S.length) return;
    if (towN >= TOW.max) { G.toastOnce('towmax', '🏹 이번 판에는 탑을 다 세웠어요 (한 판 ' + TOW.max + '개)', 2); return; }
    if (towCd > 0) return;
    const sp = towerSpot();
    if (!sp.ok) { G.toastOnce('towfar', '🏹 탑은 ' + (coop ? '우리' : '내') + ' 성 쪽 들판, 빈 땅에만 세워요 (언덕·성 바로 앞·다른 탑 옆은 안 돼요)', 2); return; }
    const s = S[myW];
    if (s.coins < TOW.cost) { G.toastOnce('towpoor', '🏹 돈이 ' + Math.ceil(TOW.cost - s.coins) + ' 모자라요', 1.5); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'tower', x: sp.x0, z: sp.z0 }); s.coins -= TOW.cost; G.Snd && G.Snd.hammer && G.Snd.hammer(); }
    else { s.coins -= TOW.cost; makeTower(tid++, sp.x0, sp.z0, me, myW); }
    towN++; towCd = TOW.cd;
    G.toast('🏹 뚝딱! 궁수탑을 세웠어요. 궁수가 적을 쏙쏙 쏴요 · 탑 옆에서 [🏹 올라가기] 하면 내가 꼭대기에서 쏠 수 있어요 (남은 탑 ' + (TOW.max - towN) + '개)');
  };
  Wr.climb = function () {
    if (ridG) return false;
    const t = myTowerNear(); if (!t) return false;
    P.x = t.x - dirOf(me) * 0.2; P.z = t.z - 0.35; P.y = t.base + TOW.h + 1.02; P.vy = 0;
    P.yaw = dirOf(me) > 0 ? -Math.PI / 2 : Math.PI / 2; P.pitch = -0.25;
    if (G.FX && G.FX.pop) G.FX.pop(P.x, P.y + 0.5, P.z, 0xffe14d, 10, 2);
    G.toastOnce('towup', '🏹 꼭대기에 올라왔어요! 적을 바라보고 [🏹 쏘기] (내려갈 땐 그냥 뛰어내려요)', 4);
    return true;
  };
  // 꼭대기에서 바라보는 쪽 적 병사에게 화살 (멀리 16칸까지, 조금 빗나가도 맞아요)
  Wr.towerShoot = function () {
    if (!myTowerOn() || shootCd > 0 || ended) return false;
    shootCd = TOW.shootCd;
    const o = P.eye(), d = new THREE.Vector3(); G.cam.getWorldDirection(d);
    let best = null, bt = 16;
    for (const u of units) {
      if (u.side === me) continue;
      const cy = u.y + (u.T.big || u.king ? 1.5 : 1), ox = u.x - o.x, oy = cy - o.y, oz = u.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
      if (t < 0 || t > bt) continue;
      const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
      if (px * px + py * py + pz * pz < (1.2 + t * 0.06) ** 2) { best = u; bt = t; }
    }
    const from = { x: o.x, y: o.y - 1.6, z: o.z };
    if (best) { shoot(from, best.x, best.y + 1, best.z, 1); hurt(best, 10 + 3 * S[myW].lv.weapon, myW); G.Snd && G.Snd.pop && G.Snd.pop(); }
    else { shoot(from, o.x + d.x * 12, o.y + d.y * 12, o.z + d.z * 12, 1); G.toastOnce('towmiss', '🏹 휙~ 빗나갔어요! 적 병사를 가운데에 두고 쏴요', 3); }
    return !!best;
  };
  function towerTick(dt, run) {
    if (towCd > 0) towCd = Math.max(0, towCd - dt);
    if (shootCd > 0) shootCd = Math.max(0, shootCd - dt);
    for (const t of towers.slice()) {
      if (t.shake > 0) { t.shake -= dt; t.g.position.x = t.x + Math.sin(t.shake * 90) * 0.06; } else t.g.position.x = t.x;
      if (!run) continue;
      t.cd -= dt; if (t.cd > 0) continue;
      const r = towerRange(t); let best = null, bd = r;
      for (const u of units) if (u.side !== t.side) { const d = Math.hypot(u.x - t.x, u.z - t.z); if (d < bd) { bd = d; best = u; } }
      if (!best) { t.cd = 0.3; continue; }
      t.cd = TOW.cd; t.ar.rotation.y = Math.atan2(best.x - (t.x + t.ar.position.x), best.z - (t.z + t.ar.position.z));
      shoot({ x: t.x + t.ar.position.x, y: t.base + TOW.h - 0.2, z: t.z + t.ar.position.z }, best.x, best.y + 1, best.z, 1);
      if (!ttBlock(best)) hurt(best, 7 + 2 * S[t.w].lv.weapon, t.w);
    }
  }

  // ---------- 🌀 우리 편 순간이동 문 (J12/23-3 · 컴퓨터랑·연합군) ----------
  // [🌀 문] → 처음엔 우리 성 쪽에 🔵 파란 문(50원, 한 판 한 쌍), 한 번 더 누르면 바라보는 들판에 🟠 주황 문.
  //   [돌격] 중인 우리 병사가 파란 문 가까이(6칸) 지나가면 문으로 쏙 들어가서 주황 문에서 뿅! 튀어나와요([후퇴] 땐 주황 → 파랑).
  //   적 병사는 문에 부딪히면 통 튕겨요. 주황 문은 적 성 12칸 안·언덕 위엔 못 놓아요.
  //   둘 다 놓은 뒤엔 [🌀 문 옮기기] — 내가 놓은 문만, 놓고 10초 뒤부터 (형제 문은 못 옮겨서 다툼이 없어요)
  // 연합군: 형이 파란 문, 동생이 주황 문을 놓아 둘이 같이 쓰는 문! 방장이 계산하고 문 자리는 방장 신호(gt)로 맞춰요. 형제 대결엔 없어요
  const GT = { cost: 50, near: 6, in: 1.3, lock: 10, ucd: 8, min: 10 };
  let gates = [], gatePaid = {}, gid = 1 + Math.floor(Math.random() * 1e6);
  const GCOL = [0x3f7bff, 0xff8a2a];
  const gateOf = k => gates.find(g => g.k === k) || null;
  function gateSpot(k) {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const x = Math.round((P.x + fx * 3) * 2) / 2, z = Math.max(4, Math.min(W.SZ - 5, Math.round((P.z + fz * 3) * 2) / 2));
    const mc = castleC(me), ec = castleC(foe), dm = (x - mc.x) * dirOf(me), h = hillC();
    let ok = dm > 6 && Math.hypot(x - ec.x, z - ec.z) > 12 && Math.hypot(x - h.x, z - h.z) > 5 && x > 2 && x < W.SX - 3;
    if (k === 0) ok = ok && (x < W.SX / 2) === (me === 0); // 파란 문은 우리 쪽 들판
    const other = gateOf(1 - k); if (ok && other && Math.hypot(other.x - x, other.z - z) < GT.min) ok = false;
    return { x, z, ok };
  }
  function makeGate(id, k, x, z, w) {
    const old = gateOf(k); if (old) dropGate(old, true);
    const y = groundAt(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI / 2; // 고리가 들판 쪽(±x)을 봐요
    const col = GCOL[k], ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.2, 10, 28), new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.45 }));
    ring.position.y = 1.45; g.add(ring);
    const swirl = new THREE.Mesh(new THREE.CircleGeometry(1.0, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    swirl.position.y = 1.45; g.add(swirl);
    const dots = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 5, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
    dots.position.set(0, 1.45, 0.01); g.add(dots);
    g.add(new THREE.Mesh(Y3.merge([[0.5, 0.3, 0.5, 0x6b6b70, -1.15, 0.15, 0], [0.5, 0.3, 0.5, 0x6b6b70, 1.15, 0.15, 0], [0.3, 0.3, 0.3, SIDE_COL[w] ?? col, 0, 2.85, 0]]), Y3.VC));
    G.scene.add(g);
    if (G.FX && G.FX.pop) G.FX.pop(x, y + 1.5, z, col, 22, 3);
    G.Snd && G.Snd.warp && G.Snd.warp();
    const o = { id, k, x, z, y, w, g, swirl, dots, ring, at: performance.now(), cd: 0, pulse: 0 };
    gates.push(o); return o;
  }
  function dropGate(o, quiet) {
    const i = gates.indexOf(o); if (i < 0) return;
    gates.splice(i, 1); G.scene.remove(o.g);
    o.g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
    if (!quiet && G.Mon) G.Mon.puff(o.x, o.y + 1.4, o.z, GCOL[o.k], 10);
  }
  function gateReset() { gates.slice().forEach(o => dropGate(o, true)); gatePaid = {}; }
  // 지금 누르면 무엇을 하나: 'blue' · 'orange' · 'move' · null(못 해요)
  function gateNext(w) {
    const b = gateOf(0), o = gateOf(1);
    if (!b) return { k: 0, act: 'blue' };
    if (!o) return { k: 1, act: 'orange' };
    const mine = [o, b].find(g => g.w === w); if (!mine) return null;
    return { k: mine.k, act: 'move', wait: Math.max(0, GT.lock - (performance.now() - mine.at) / 1000) };
  }
  Wr.gateInfo = () => {
    if (pvp || !Wr.on || !S.length) return { on: false };
    const n = gateNext(myW), paid = gatePaid[myW] || (coop && Object.keys(gatePaid).length);
    if (!n) return { on: true, label: '🌀 형제 문', wait: true };
    const sp = gateSpot(n.k), cost = paid ? 0 : GT.cost;
    const label = n.act === 'blue' ? '🌀 파란 문' : n.act === 'orange' ? '🌀 주황 문' : n.wait > 0 ? '🌀 ' + Math.ceil(n.wait) + '초' : '🌀 문 옮기기';
    return { on: true, label, wait: !sp.ok || (n.wait > 0) || S[myW].coins < cost };
  };
  // 연합군 방장: 문 놓기·옮기기 (w 지갑의 사람이 눌렀어요)
  function gatePlace(w, k, x, z, act, from) {
    if (ended) return false;
    if (act === 'move') { const g = gateOf(k); if (!g || g.w !== w || performance.now() - g.at < GT.lock * 1000 - 300) return false; }
    else if (gateOf(k)) return false;
    const payer = coop ? 'all' : w;
    if (!gatePaid[payer]) { if (S[w].coins < GT.cost) return false; S[w].coins -= GT.cost; gatePaid[payer] = 1; if (coop) gatePaid[w] = 1; }
    makeGate(gid++, k, x, z, w);
    if (from) G.toastOnce('gateby' + k, '🌀 ' + G.Net.name(from) + '가 ' + (k ? '🟠 주황' : '🔵 파란') + ' 문을 ' + (act === 'move' ? '옮겼어요!' : '놓았어요!'), 2);
    return true;
  }
  Wr.gate = function () {
    if (pvp || ended || !S.length) return;
    const n = gateNext(myW);
    if (!n) { G.toastOnce('gatefam', '🌀 두 문 다 ' + G.Net.name(G.Net.other(G.Net.me())) + '가 놓은 문이에요. 형제 문은 옮길 수 없어요', 2); return; }
    if (n.wait > 0) { G.toastOnce('gatelock', '🌀 문을 놓은 지 얼마 안 됐어요. ' + Math.ceil(n.wait) + '초 뒤에 옮겨요', 1.5); return; }
    const sp = gateSpot(n.k);
    if (!sp.ok) { G.toastOnce('gatefar', n.k === 0 ? '🌀 파란 문은 우리 성 쪽 들판에 놓아요 (성 바로 앞·언덕은 안 돼요)' : '🌀 주황 문은 들판에 놓아요 (적 성 가까이·언덕 위·파란 문 바로 옆은 안 돼요)', 2); return; }
    const paid = gatePaid[myW] || (coop && gatePaid.all);
    if (!paid && S[myW].coins < GT.cost) { G.toastOnce('gatepoor', '🌀 돈이 ' + Math.ceil(GT.cost - S[myW].coins) + ' 모자라요', 1.5); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'gate', k: n.k, x: sp.x, z: sp.z, a: n.act }); if (!paid) { S[myW].coins -= GT.cost; gatePaid[myW] = 1; } G.Snd && G.Snd.warp && G.Snd.warp(); }
    else if (!gatePlace(myW, n.k, sp.x, sp.z, n.act)) return;
    G.toast(n.act === 'blue' ? '🌀 뿅! 🔵 파란 문! 이제 들판 앞쪽을 보고 한 번 더 누르면 🟠 주황 문' + (coop ? ' (' + G.Net.name(G.Net.other(G.Net.me())) + '가 놓아도 돼요)' : '')
      : n.act === 'orange' ? '🌀 뿅! 🟠 주황 문! 우리 병사가 파란 문에 쏙 들어가면 여기서 뿅 나와요' : '🌀 슝~ 문을 옮겼어요!');
  };
  // 병사(우리 편)가 문 가까이면 문 쪽으로 가고, 문에 닿으면 순간이동 — stepUnit 이 물어봐요
  function gateSteer(u) {
    if (gates.length < 2 || u.side !== me || u.gcd > 0 || u.T.big || u.king) return null;
    const s = S[u.w], back = s.order === 'retreat', a = gateOf(back ? 1 : 0), b = gateOf(back ? 0 : 1);
    if (s.order !== 'charge' && !back) return null; // 돌격할 땐 앞으로, 후퇴할 땐 뒤로만 (전진·언덕·깃발은 그 자리를 지켜요)
    const gain = (b.x - a.x) * dirOf(me) * (back ? -1 : 1);
    if (gain < 4) return null; // 문으로 가면 오히려 멀어지면 그냥 걸어요
    const d = Math.hypot(a.x - u.x, a.z - u.z), ahead = (a.x - u.x) * dirOf(me) * (back ? -1 : 1);
    if (d > GT.near || ahead < -1.5) return null;
    if (d < GT.in) { gateJump(u, a, b); return 'jump'; }
    return a;
  }
  function gateJump(u, a, b) {
    const dx = dirOf(me) * (a.k === 0 ? 1 : -1);
    u.x = b.x + dx * 1.4 + (Math.random() - 0.5) * 0.8; u.z = b.z + (Math.random() - 0.5) * 1.2; u.y = groundAt(u.x, u.z); u.gcd = GT.ucd; u.hop = 0;
    a.pulse = b.pulse = 0.5;
    if (G.FX && G.FX.pop) { G.FX.pop(a.x, a.y + 1.4, a.z, GCOL[a.k], 8, 1.5); G.FX.pop(u.x, u.y + 1.2, u.z, GCOL[b.k], 10, 1.8); }
    if (Math.hypot(P.x - u.x, P.z - u.z) < 40 && (!a.snd || performance.now() - a.snd > 600)) { a.snd = performance.now(); G.Snd && G.Snd.warp && G.Snd.warp(); }
  }
  // 적 병사는 문에 부딪히면 통!
  function gateBump(u) {
    if (!gates.length || u.side === me || u.kb || u.stun > 0) return false;
    for (const g of gates) {
      const dx = u.x - g.x, dz = u.z - g.z, d = Math.hypot(dx, dz);
      if (d < 1.2) { const k = d || 1, p = 2.4 / 0.5; u.kb = { x: dx / k * p, z: dz / k * p, t: 0.5, T: 0.5, sit: 0.15 }; g.pulse = 0.4; if (G.FX && G.FX.pop) G.FX.pop(g.x, g.y + 1.2, g.z, 0xffffff, 6, 1.2); return true; }
    }
    return false;
  }
  function gateTick(dt, time) {
    for (const u of units) if (u.gcd > 0) u.gcd -= dt;
    for (const g of gates) {
      g.swirl.rotation.z = time * 2.5; g.dots.rotation.z = -time * 4;
      g.pulse = Math.max(0, g.pulse - dt);
      const s = 1 + g.pulse * 0.4 + Math.sin(time * 3 + g.k) * 0.03; g.ring.scale.set(s, s, 1); g.swirl.material.opacity = 0.45 + g.pulse;
    }
  }
  Wr.gates = () => gates.map(g => ({ k: g.k, x: g.x, z: g.z, w: g.w }));
  const Y3 = { VC: new THREE.MeshLambertMaterial({ vertexColors: true }), merge: list => (G.Yard ? G.Yard.merge(list) : new THREE.BoxGeometry(0.1, 0.1, 0.1)) };

  // ---------- ✨ 병사 합체! 왕검병 (J12/18-3 · 컴퓨터랑·연합군) ----------
  // 내 검병이 5명 모이면 [✨ 합체]가 나타나요 → 가장 가까이 모인 5명이 뱅글뱅글 돌다 펑! 커다란 왕검병 1명
  // 힘은 5명을 합친 만큼(체력은 남은 체력까지 그대로 더해요). 연합군은 각자 자기 검병만 합쳐요(자기 색·자기 명령). 형제 대결엔 없어요
  // 병사 종류 줄(UT)에는 안 넣어서 만들기 단추·컴퓨터 뽑기엔 안 나와요. 연합군 신호: 병사 줄 끝에 왕 표시 1, 합쳐진 병사 번호는 mg
  const KING = { n: 5, sc: 1.8, t: 0.8 };
  const KT = Object.assign({}, UT[0], { n: '왕검병', atk: UT[0].atk * KING.n, rng: 2.1, cost: UT[0].cost * KING.n });
  const CROWN = merge([[0.5, 0.12, 0.5, GOLDC, 0, 0, 0], [0.1, 0.18, 0.1, GOLDC, -0.2, 0.13, 0.2], [0.1, 0.18, 0.1, GOLDC, 0.2, 0.13, 0.2], [0.1, 0.18, 0.1, GOLDC, -0.2, 0.13, -0.2], [0.1, 0.18, 0.1, GOLDC, 0.2, 0.13, -0.2], [0.12, 0.1, 0.04, 0xe74c3c, 0, 0.02, 0.26]]);
  let gone = []; // 방금 합쳐진 병사 번호 [번호, 때]
  const swords = w => units.filter(u => u.w === w && u.t === 0 && !u.king && !u.mg && !(u.tt > 0));
  function makeKing(u) {
    u.king = 1; u.T = KT;
    const c = new THREE.Mesh(CROWN, VC); c.position.y = 2.02; u.rig.core.add(c); u.born = 0;
    G.FX.pop(u.x, u.y + 1.6, u.z, 0xffe14d, 26, 3.5); G.FX.pop(u.x, u.y + 1.2, u.z, SIDE_COL[u.w], 14, 2.5);
    if (G.Snd) { G.Snd.boom(); setTimeout(() => G.Snd.yay(), 250); }
    if (u.side === me) G.toast('✨ 합체! ' + (coop && u.w !== myW ? G.Net.name(G.Net.other(G.Net.me())) + '의 ' : '') + '왕검병이 쿵쿵 나왔어요!');
    return u;
  }
  Wr.mergeInfo = () => ({ ok: Wr.on && !pvp && !ended && !!S.length && swords(myW).length >= KING.n && !units.some(u => u.w === myW && u.mg) });
  function mergeStart(w) {
    const sw = swords(w); if (ended || sw.length < KING.n || units.some(u => u.w === w && u.mg)) return false;
    let best = null, bd = 1e9; // 서로 가장 가까이 있는 다섯
    for (const a of sw) {
      const l = sw.map(b => [Math.hypot(a.x - b.x, a.z - b.z), b]).sort((p, q) => p[0] - q[0]).slice(0, KING.n), d = l.reduce((s, p) => s + p[0], 0);
      if (d < bd) { bd = d; best = l.map(p => p[1]); }
    }
    const c = best[0], g = { t: 0, x: c.x, z: c.z, w, us: best };
    best.forEach((u, i) => { u.mg = g; u.mr = Math.hypot(u.x - g.x, u.z - g.z); u.ma = u.mr < 0.2 ? i * 1.26 : Math.atan2(u.z - g.z, u.x - g.x); u.walk = true; u.hop = 0; });
    merging.push(g);
    if (G.Snd) G.Snd.magic(0);
    return true;
  }
  let merging = [];
  function mergeTick(dt) {
    for (let i = merging.length - 1; i >= 0; i--) {
      const g = merging[i]; g.t += dt;
      const k = Math.min(1, g.t / KING.t);
      for (const u of g.us) { const a = u.ma + k * k * 9, r = Math.max(0.9, u.mr) * (1 - k); u.x = g.x + Math.cos(a) * r; u.z = g.z + Math.sin(a) * r; u.y = groundAt(u.x, u.z); u.jump = Math.sin(k * Math.PI) * 0.8; u.face = -a; }
      if (k < 1) continue;
      merging.splice(i, 1);
      let hp = 0; const now = performance.now();
      for (const u of g.us) { hp += u.hp; gone.push([u.id, now]); if (units.includes(u)) removeUnit(u, false); }
      const u = addUnit(sideOfW(g.w), 0, nid++, g.x, g.z, g.w);
      u.maxhp *= KING.n; u.hp = Math.min(u.maxhp, hp); makeKing(u);
    }
    if (gone.length) { const now = performance.now(); gone = gone.filter(a => now - a[1] < 3000); }
  }
  Wr.merge = function () {
    if (!Wr.mergeInfo().ok) { if (!pvp && Wr.on && !ended) G.toastOnce('mgfew', '✨ 검병이 ' + KING.n + '명 모이면 왕검병으로 합체할 수 있어요', 2); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'merge' }); if (G.Snd) G.Snd.magic(0); return; }
    mergeStart(myW);
  };

  // ---------- 🐢 방패 거북이! (J12/20-1 · 컴퓨터랑·연합군) ----------
  // 내 검병 3명 이상이 5칸 안에 모여 있으면 [🐢 거북이!] → 방패를 머리 위로 번쩍! 6초 동안 화살(궁수·성·탑)이 통통 튕겨요
  // 엉금엉금 적 성 쪽으로 같이 걸어가요([후퇴]면 그 자리). 칼·마법은 그대로 다쳐요. 끝나고 12초 쉬기. 왕검병·합체 중인 병사는 빼요
  // 연합군: 각자 자기 검병만. 방장이 계산하고, 병사 줄 끝에 거북이 표시(tt)와 튕긴 수(bn)를 보내요. 형제 대결엔 없어요
  const TT = { n: 3, max: 9, r: 5, on: 6, cd: 12, mul: 0.6 };
  let ttAt = {}, ttCd = 0, ttM = {}, ttBon = [];
  function ttGroup(w) {
    const sw = swords(w).filter(u => !(u.stun > 0) && !u.kb); let best = null;
    for (const a of sw) { const l = sw.filter(b => Math.hypot(a.x - b.x, a.z - b.z) <= TT.r); if (l.length >= TT.n && (!best || l.length > best.l.length)) best = { c: a, l }; }
    if (best) best.l = best.l.sort((a, b) => Math.hypot(a.x - best.c.x, a.z - best.c.z) - Math.hypot(b.x - best.c.x, b.z - best.c.z)).slice(0, TT.max);
    return best;
  }
  Wr.turtleInfo = function () {
    if (!Wr.on || pvp || ended || !S.length || ridG) return { ok: false };
    const on = units.some(u => u.w === myW && u.tt > 0), g = on ? null : ttGroup(myW); if (!on && !g) return { ok: false };
    let now = false; // 화살이 날아올 만하면 "지금이야!"
    if (g && ttCd <= 0) { const c = castleC(1 - me); now = Math.hypot(g.c.x - c.x, g.c.z - c.z) < 17 || units.some(v => v.side !== me && v.T.shot === 1 && Math.hypot(v.x - g.c.x, v.z - g.c.z) < 13); }
    return { ok: true, on, cd: ttCd, now };
  };
  function ttStart(w) {
    const t = performance.now(), g = ttGroup(w); if (ended || pvp || !g || t - (ttAt[w] || -1e9) < (TT.on + TT.cd - 1) * 1000) return false;
    ttAt[w] = t; const tg = { x: g.c.x, z: g.c.z, w, t: TT.on, at: 0 };
    g.l.forEach((u, i) => { u.tt = TT.on; u.tg = tg; u.ti = i; u.tn = g.l.length; });
    return true;
  }
  Wr.turtle = function () {
    const i = Wr.turtleInfo(); if (pvp || ended || i.on) return;
    if (!i.ok) { G.toastOnce('ttfew', '🐢 검병 ' + TT.n + '명이 가까이 모이면 방패 거북이가 될 수 있어요', 2); return; }
    if (ttCd > 0) { G.toastOnce('ttcd', '🐢 방패 팔이 쉬는 중… ' + Math.ceil(ttCd) + '초', 1); return; }
    if (coop && !host) { if (notReady(myW)) return; coopSend({ c: 'turtle' }); } else if (!ttStart(myW)) return;
    ttCd = TT.on + TT.cd; G.Snd && G.Snd.shield && G.Snd.shield();
    G.toast('🐢 방패 거북이! 엉금엉금~ ' + TT.on + '초 동안 화살이 통통 튕겨 나가요');
  };
  // 거북이 안 자리: 가운데 한 명 + 둘레 동그랗게
  function ttStep(u, dt) {
    const g = u.tg, s = S[u.w], ec = castleC(1 - u.side), gd = Math.hypot(ec.x - g.x, ec.z - g.z);
    if (g.at !== ttFrame) { // 한 프레임에 한 번만 거북이 전체가 움직여요
      g.at = ttFrame; const dx = (ec.x - g.x) / (gd || 1), dz = (ec.z - g.z) / (gd || 1), sp = u.T.spd * TT.mul * dt;
      if (s.order !== 'retreat' && gd > 7.6) { const nx = g.x + dx * sp, nz = g.z + dz * sp; if (groundAt(nx, nz) - groundAt(g.x, g.z) <= 4.2) { g.x = nx; g.z = nz; } else g.z += (g.side || (g.side = Math.random() < 0.5 ? 1 : -1)) * sp; }
    }
    const n = Math.max(1, u.tn - 1), a = u.ti ? (u.ti - 1) / n * 6.283 : 0, r = u.ti ? (n > 5 ? 1.35 : 1.1) : 0, tx = g.x + Math.cos(a) * r, tz = g.z + Math.sin(a) * r;
    let tgt = null, td = u.T.rng + 0.5; for (const v of units) if (v.side !== u.side) { const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < td) { td = d; tgt = v; } }
    u.fight = false;
    if (u.cd <= 0) { if (tgt) attack(u, tgt); else if (Math.hypot(ec.x - u.x, ec.z - u.z) <= u.T.rng + 7.5) { u.cd = u.T.cd; u.swing = 0.25; hurtCastle(1 - u.side, dmgOf(u)); } }
    const dx = tx - u.x, dz = tz - u.z, l = Math.hypot(dx, dz), sp = Math.min(l, u.T.spd * 1.6 * dt); u.walk = l > 0.03;
    if (l > 0.001) { u.x = Math.max(1, Math.min(W.SX - 2, u.x + dx / l * sp)); u.z = Math.max(2, Math.min(W.SZ - 3, u.z + dz / l * sp)); }
    u.face = tgt ? Math.atan2(tgt.x - u.x, tgt.z - u.z) : Math.atan2(ec.x - g.x, ec.z - g.z);
    u.hop = 0; u.jump = 0; const gy = groundAt(u.x, u.z); u.y += (gy - u.y) * Math.min(1, dt * 10);
  }
  // 화살을 막았나요? 막았으면 방금 쏜 화살이 닿을 때 통! 튕겨요
  function ttBlock(v) { if (!(v.tt > 0)) return false; v.bn = (v.bn | 0) + 1; const s = shots[shots.length - 1]; if (s && s.kind === 1) s.bo = v; return true; }
  function ttBounce(u, s) {
    const o = new THREE.Mesh(ARROWG, VC), y = u.y + 2.3, d = s ? Math.atan2(s.sx - s.tx, s.sz - s.tz) : Math.random() * 6.28, a = d + (Math.random() - 0.5) * 1.6;
    o.position.set(u.x, y, u.z); G.scene.add(o); ttBon.push({ o, vx: Math.sin(a) * 4, vy: 6.5, vz: Math.cos(a) * 4, t: 0 }); if (ttBon.length > 24) G.scene.remove(ttBon.shift().o);
    G.FX.pop(u.x, y, u.z, 0xffe14d, 5, 2.2); if (Math.hypot(P.x - u.x, P.z - u.z) < 45 && G.Snd && G.Snd.tink) G.Snd.tink();
  }
  function ttModel(w) { // 등딱지 + 웃는 머리 + 짧은 꼬리 (앞이 +z)
    const GR = 0x58b84e, G2 = 0x3f9440, G3 = 0x8ede6a, SK = 0xa6e07a, K = 0x2b3a20, c = SIDE_COL[w], g = new THREE.Group(), L = [];
    L.push([3.5, 0.26, 2.9, c, 0, 0, 0], [2.9, 0.26, 3.5, c, 0, 0, 0], [3.1, 0.34, 2.6, GR, 0, 0.26, 0], [2.6, 0.34, 3.1, GR, 0, 0.26, 0], [2.4, 0.32, 1.9, GR, 0, 0.56, 0], [1.9, 0.32, 2.4, GR, 0, 0.56, 0], [1.4, 0.2, 1.4, GR, 0, 0.78, 0]);
    for (const [x, z, y, q] of [[0, 0, 0.87, 0.95], [0.95, 0.5, 0.72, 0.55], [-0.95, 0.5, 0.72, 0.55], [0.95, -0.5, 0.72, 0.55], [-0.95, -0.5, 0.72, 0.55], [0, 1.0, 0.72, 0.6], [0, -1.0, 0.72, 0.6]]) L.push([q, 0.06, q, G2, x, y, z], [q * 0.66, 0.08, q * 0.66, G3, x, y + 0.01, z]);
    g.add(new THREE.Mesh(merge(L), VC));
    const h = new THREE.Group(); h.position.set(0, 0.05, 1.75); g.add(h);
    h.add(new THREE.Mesh(merge([[0.6, 0.5, 0.5, SK, 0, -0.05, 0.1], [0.95, 0.85, 0.85, SK, 0, 0.2, 0.65], [0.16, 0.24, 0.05, K, -0.24, 0.32, 1.09], [0.16, 0.24, 0.05, K, 0.24, 0.32, 1.09], [0.06, 0.08, 0.04, 0xffffff, -0.21, 0.38, 1.12], [0.06, 0.08, 0.04, 0xffffff, 0.27, 0.38, 1.12],
      [0.36, 0.06, 0.05, K, 0, 0.02, 1.09], [0.07, 0.08, 0.05, K, -0.2, 0.07, 1.09], [0.07, 0.08, 0.05, K, 0.2, 0.07, 1.09], [0.16, 0.1, 0.04, 0xff9aa6, -0.38, 0.12, 1.08], [0.16, 0.1, 0.04, 0xff9aa6, 0.38, 0.12, 1.08]]), VC));
    const t = new THREE.Mesh(merge([[0.3, 0.22, 0.6, SK, 0, 0, -0.2], [0.16, 0.14, 0.3, SK, 0, 0.04, -0.6]]), VC); t.position.set(0, 0, -1.7); g.add(t);
    G.scene.add(g); g.visible = false; return { g, h, t, k: 0 };
  }
  let ttFrame = 0;
  function ttTick(dt, time) {
    ttFrame++; if (ttCd > 0) ttCd = Math.max(0, ttCd - dt);
    for (const u of units) if (u.tt > 0 && !u.remote) { u.tt -= dt; if (u.tt <= 0 || !u.tg || ended) { u.tt = 0; u.tg = null; } }
    for (const w of [0, 1, 2]) {
      const l = units.filter(u => u.w === w && u.tt > 0); let m = ttM[w]; if (!l.length && !m) continue; if (!m) m = ttM[w] = ttModel(w);
      if (!l.length) m.on = 0; m.k += ((l.length ? 1 : 0) - m.k) * Math.min(1, dt * 9); m.g.visible = m.k > 0.03; if (!m.g.visible) continue;
      if (l.length) {
        let x = 0, y = 0, z = 0; for (const u of l) { x += u.x; y += u.y; z += u.z; } x /= l.length; y /= l.length; z /= l.length;
        if (!m.on) { m.on = 1; m.x = x; m.y = y; m.z = z; } const q = Math.min(1, dt * 10); m.x += (x - m.x) * q; m.y += (y - m.y) * q; m.z += (z - m.z) * q;
        const c = castleC(1 - sideOfW(w)); m.g.rotation.y = Math.atan2(c.x - m.x, c.z - m.z); m.n = l.length;
      }
      const q = (m.n > 6 ? 1.22 : m.n > 3 ? 1.05 : 0.92) * m.k;
      m.g.position.set(m.x, m.y + 2.15 + Math.abs(Math.sin(time * 5)) * 0.07, m.z); m.g.scale.setScalar(Math.max(0.01, q)); m.g.rotation.z = Math.sin(time * 5) * 0.05;
      m.h.position.z = 1.75 + Math.sin(time * 5) * 0.12; m.h.rotation.y = Math.sin(time * 2.3) * 0.2; m.t.rotation.y = Math.sin(time * 9) * 0.5;
    }
    for (let i = ttBon.length - 1; i >= 0; i--) { const b = ttBon[i]; b.t += dt; b.vy -= 14 * dt; const p = b.o.position; p.x += b.vx * dt; p.y += b.vy * dt; p.z += b.vz * dt; b.o.rotation.x += dt * 16; b.o.rotation.y += dt * 7; if (b.t > 1.1) { G.scene.remove(b.o); ttBon.splice(i, 1); } }
  }
  function ttReset() { ttAt = {}; ttCd = 0; ttBon.forEach(b => G.scene.remove(b.o)); ttBon = []; for (const w in ttM) { ttM[w].k = 0; ttM[w].g.visible = false; } }

  // ---------- 🍉 수박 투석기 (J12/18-7 · 컴퓨터랑·연합군) ----------
  // 우리 성 앞 투석기 한 대. 5칸 안에 가면 [🍉 싣기] → 바라보는 쪽에 동그라미 → [🍉 발사!] (위를 보면 멀리, 아래를 보면 가까이)
  // 수박을 뒤집어쓴 적은 3초 얼떨떨(골렘·왕검병은 1초), 조금만 다쳐요. 깨어난 뒤 5초는 다시 안 멈춰요. 쏜 사람만 12초 쉬어요
  // 연합군: 한 사람이 싣고 5초 안에 다른 사람이 쏘면 왕수박(동그라미 2배)! 신호 'melon/'(load·fire), 맞는 계산은 방장이 해요. 형제 대결엔 없어요
  const ML = { cd: 12, r: 2.5, kr: 5, stun: 3, big: 1, calm: 5, kingT: 5, fly: 1.2, near: 5 };
  let mlCd = 0, mlLoad = null, mlFly = [], mlG = null, mlArm = 0, mlQ = 0;
  const mlAt = () => { const c = castleC(me); return { x: c.x + dirOf(me) * 9.5, z: c.z - 9 }; };
  const mlGeo = k => merge([[1.1 * k, 1.1 * k, 1.1 * k, 0x3fae49, 0, 0, 0], [1.24 * k, 0.7 * k, 0.7 * k, 0x3fae49, 0, 0, 0], [0.7 * k, 1.24 * k, 0.7 * k, 0x3fae49, 0, 0, 0], [0.7 * k, 0.7 * k, 1.24 * k, 0x3fae49, 0, 0, 0],
    ...[-0.36, 0, 0.36].flatMap(x => [[0.12 * k, 1.13 * k, 1.13 * k, 0x1f7a30, x * k, 0, 0]]), [0.08 * k, 0.26 * k, 0.08 * k, 0x7a5a2a, 0, 0.72 * k, 0]]);
  const MELHAT = merge([[0.62, 0.34, 0.62, 0x3fae49, 0, 0.1, 0], [0.14, 0.35, 0.63, 0x1f7a30, -0.16, 0.1, 0], [0.14, 0.35, 0.63, 0x1f7a30, 0.16, 0.1, 0], [0.66, 0.07, 0.66, 0xf4f7df, 0, -0.08, 0], [0.58, 0.06, 0.58, 0xff5a6e, 0, -0.13, 0],
    [0.16, 0.05, 0.16, 0xffe14d, 0.5, 0.42, 0], [0.16, 0.05, 0.16, 0xffe14d, -0.42, 0.5, 0.28], [0.16, 0.05, 0.16, 0xffe14d, -0.1, 0.46, -0.5]]);
  function buildMelon() {
    const p = mlAt(), cx = Math.floor(p.x), cz = Math.floor(p.z);
    for (let x = cx - 3; x <= cx + 3; x++) for (let z = cz - 3; z <= cz + 3; z++) for (let y = 8; y < W.SY; y++) { const v = W.get(x, y, z); if (v === W.B.LOG || v === W.B.LEAF) W.setBlock(x, y, z, 0); }
    const g = new THREE.Group(), w1 = 0xa8713a, w2 = 0x7a4a22;
    g.add(new THREE.Mesh(merge([[0.3, 0.3, 3, w1, -0.9, 0.5, 0], [0.3, 0.3, 3, w1, 0.9, 0.5, 0], [2.1, 0.25, 0.3, w2, 0, 0.5, 1.2], [2.1, 0.25, 0.3, w2, 0, 0.5, -1.2], [0.28, 1.9, 0.28, w1, -0.9, 1.5, 0.2], [0.28, 1.9, 0.28, w1, 0.9, 1.5, 0.2], [2.1, 0.22, 0.22, w2, 0, 2.3, 0.2],
      ...[-1.15, 1.15].flatMap(x => [-1.1, 1.1].flatMap(z => [[0.2, 0.9, 0.5, w2, x, 0.45, z], [0.2, 0.5, 0.9, w2, x, 0.45, z], [0.24, 0.2, 0.2, 0xf2c230, x, 0.45, z]]))]), VC));
    const arm = new THREE.Group(); arm.position.set(0, 2.1, 0.2); g.add(arm);
    arm.add(new THREE.Mesh(merge([[0.22, 0.22, 3.2, w1, 0, 0, -0.9], [1.1, 0.16, 1.1, w2, 0, 0, -2.5], [1.1, 0.3, 0.12, w2, 0, 0.15, -3.0], [0.12, 0.3, 1.1, w2, -0.5, 0.15, -2.5], [0.12, 0.3, 1.1, w2, 0.5, 0.15, -2.5], [0.7, 0.6, 0.5, 0x8f99a3, 0, -0.25, 0.75]]), VC));
    const mel = new THREE.Mesh(mlGeo(0.85), VC); mel.position.set(0, 0.6, -2.5); mel.visible = false; arm.add(mel);
    const pile = new THREE.Group(); for (const [x, y, z] of [[2.1, 0.45, -0.6], [2.1, 0.45, 0.5], [2.1, 1.2, 0]]) { const m = new THREE.Mesh(mel.geometry, VC); m.position.set(x, y, z); m.rotation.y = x + z; pile.add(m); } g.add(pile);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 36), new THREE.MeshBasicMaterial({ color: 0xff5a6e, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 7; G.scene.add(ring);
    // 멀리서도 보이게: 동그라미 둘레 빛 울타리 + 위에서 콩콩 뛰는 화살표
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.5, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5a6e, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 4), new THREE.MeshBasicMaterial({ color: 0xff5a6e })); tip.rotation.x = Math.PI; wall.visible = tip.visible = false; G.scene.add(wall); G.scene.add(tip);
    g.position.set(p.x, groundAt(p.x, p.z), p.z); g.rotation.y = Math.atan2(dirOf(me), 0); g.scale.setScalar(0.8); G.scene.add(g);
    mlG = { g, arm, mel, ring, wall, tip, big: mlGeo(1.7), small: mlGeo(0.95) };
  }
  // 떨어질 자리: 투석기에서 바라보는 쪽으로, 고개를 들수록 멀리 (9~46칸)
  function mlSpot() {
    const p = mlAt(), d = Math.max(9, Math.min(46, 28 + P.pitch * 60));
    return { x: Math.max(3, Math.min(W.SX - 4, p.x - Math.sin(P.yaw) * d)), z: Math.max(3, Math.min(W.SZ - 4, p.z - Math.cos(P.yaw) * d)) };
  }
  const mlKing = () => !!mlLoad && mlLoad.w !== myW && performance.now() - mlLoad.at < ML.kingT * 1000;
  const mlNear = () => { const p = mlAt(); return Math.hypot(P.x - p.x, P.z - p.z) < ML.near; };
  const mlPub = o => { if (coop && !G.Net.off) G.Net.pub('melon/' + G.Net.me(), Object.assign({ from: G.Net.me() }, o), false); };
  Wr.melonInfo = () => ({ near: Wr.on && !pvp && !ended && !!S.length && !ridG && mlNear(), load: !!mlLoad, king: mlKing(), cd: mlCd });
  Wr.melon = function () {
    if (pvp || ended || !S.length || !mlNear() || notReady(myW)) return false;
    if (!mlLoad) {
      mlLoad = { w: myW, at: performance.now() }; mlPub({ k: 'load' }); G.Snd && G.Snd.thud();
      const duo = coop && G.Net.peerOnline(G.Net.other(G.Net.me()));
      G.toastOnce('mlload', duo ? '🍉 영차, 실었어요! 5초 안에 ' + G.Net.name(G.Net.other(G.Net.me())) + '가 쏘면 왕수박!' : '🍉 영차, 실었어요! 분홍 화살표를 적에게 맞추고 [발사!]', 4);
      return true;
    }
    if (mlCd > 0) { G.toastOnce('mlcd', '🍉 투석기 쉬는 중… ' + Math.ceil(mlCd) + '초', 1); return false; }
    const s = mlSpot(), king = mlKing();
    mlPub({ k: 'fire', x: +s.x.toFixed(1), z: +s.z.toFixed(1), g: king ? 1 : 0 });
    mlCd = ML.cd; mlFire(s.x, s.z, king, myW); return true;
  };
  function mlFire(x, z, king, w) {
    mlLoad = null; mlArm = 0.5;
    const p = mlAt(), o = new THREE.Mesh(king ? mlG.big : mlG.small, VC); G.scene.add(o);
    mlFly.push({ o, sx: p.x, sy: groundAt(p.x, p.z) + 4, sz: p.z, x, z, y: groundAt(x, z), t: 0, king, w });
    G.Snd && G.Snd.fling();
    if (king) G.toast('🍉 둘이 힘을 합쳐 왕수박 발사~!');
  }
  function mlLand(m) {
    const r = m.king ? ML.kr : ML.r; let n = 0;
    G.scene.remove(m.o);
    for (let i = 0; i < (m.king ? 5 : 2); i++) { const a = i * 1.26, d = i ? r * 0.5 : 0; G.FX.pop(m.x + Math.cos(a) * d, m.y + 0.8, m.z + Math.sin(a) * d, i % 2 ? 0x3fae49 : 0xff5a6e, 16, 3.4); }
    G.FX.pop(m.x, m.y + 1, m.z, 0x3b2414, 8, 3);
    if (Math.hypot(P.x - m.x, P.z - m.z) < 55 && G.Snd) { G.Snd.splat(); G.Snd.thud(); }
    for (const u of units.slice()) {
      if (u.side === me || u.mg || Math.hypot(u.x - m.x, u.z - m.z) > r) continue;
      n++;
      if (coop && !host) continue; // 방장이 계산해요
      if (!(u.stun > 0) && !(u.calm > 0)) u.stun = u.T.big || u.king ? ML.big : ML.stun;
      hurt(u, 6 + 2 * S[m.w].lv.weapon, m.w);
    }
    if (m.w === myW) G.toastOnce('mlhit', n ? '🍉 철퍼덕! 적 ' + n + '명이 수박을 뒤집어쓰고 얼떨떨~' : '🍉 철퍼덕! 아무도 없었어요. 고개를 들면 멀리, 숙이면 가까이 가요', 1);
  }
  function melonTick(dt, time) {
    if (pvp || !mlG) return;
    if (mlCd > 0) mlCd = Math.max(0, mlCd - dt);
    if (mlArm > 0) mlArm = Math.max(0, mlArm - dt);
    const near = mlNear() && !ended, aim = near && mlLoad && !(G.ui && G.ui.isCity && G.ui.isCity());
    mlG.arm.rotation.x = mlArm > 0.3 ? -0.55 + (0.5 - mlArm) / 0.2 * 2.1 : mlArm > 0 ? 1.55 - (0.3 - mlArm) / 0.3 * 2.1 : -0.55;
    mlG.mel.visible = !!mlLoad;
    const want = near ? P.yaw + Math.PI : Math.atan2(dirOf(me), 0); mlG.g.rotation.y += wrap(want - mlG.g.rotation.y) * Math.min(1, dt * 6);
    mlG.ring.visible = mlG.wall.visible = mlG.tip.visible = !!aim;
    if (aim) { const s = mlSpot(), r = (mlKing() ? ML.kr : ML.r) * (1 + Math.sin(time * 6) * 0.04); mlG.ring.position.set(s.x, groundAt(s.x, s.z) + 0.15, s.z); mlG.ring.scale.set(r, r, 1); const gy = groundAt(s.x, s.z), c = mlCd > 0 ? 0xffffff : 0xff5a6e; mlG.wall.position.set(s.x, gy + 0.75, s.z); mlG.wall.scale.set(r, 1, r); mlG.tip.position.set(s.x, gy + 4.6 + Math.abs(Math.sin(time * 5)) * 0.8, s.z); for (const m of [mlG.ring, mlG.wall, mlG.tip]) m.material.color.setHex(c); }
    for (let i = mlFly.length - 1; i >= 0; i--) {
      const m = mlFly[i]; m.t += dt / ML.fly; const t = Math.min(1, m.t);
      m.o.position.set(m.sx + (m.x - m.sx) * t, m.sy + (m.y + 0.5 - m.sy) * t + Math.sin(t * Math.PI) * 9, m.sz + (m.z - m.sz) * t); m.o.rotation.set(t * 9, t * 4, 0);
      if (m.t >= 1) { mlFly.splice(i, 1); mlLand(m); }
    }
    for (const u of units) { // 수박 모자 + 빙글빙글 별
      const on = u.stun > 0;
      if (on && !u.mh) { u.mh = new THREE.Mesh(MELHAT, VC); u.mh.position.y = u.T.big ? 3.0 : u.king ? 1.75 : u.T.horse ? 2.35 : 1.75; if (u.T.big) u.mh.scale.setScalar(1.5); u.g.add(u.mh); }
      if (u.mh) { u.mh.visible = on; if (on) u.mh.rotation.y = time * 5; u.body.rotation.z = on ? Math.sin(time * 9 + u.ph) * 0.16 : 0; }
    }
  }
  function melonReset() { mlCd = 0; mlLoad = null; mlArm = 0; mlFly.forEach(m => G.scene.remove(m.o)); mlFly = []; }
  function melonMsg(d) {
    if (!coop || !mlG || !d || d.from === G.Net.me() || (d.from !== 'jh' && d.from !== 'jy') || !(d.q > mlQ)) return; mlQ = d.q;
    const w = wOf(d.from);
    if (d.k === 'load') { if (!mlLoad) mlLoad = { w, at: performance.now() }; if (mlNear()) G.toast('🍉 ' + G.Net.name(d.from) + '가 수박을 실었어요! 5초 안에 내가 쏘면 왕수박!'); }
    else if (d.k === 'fire' && Number.isFinite(+d.x) && Number.isFinite(+d.z) && !ended) mlFire(Math.max(3, Math.min(W.SX - 4, +d.x)), Math.max(3, Math.min(W.SZ - 4, +d.z)), !!d.g, w);
  }

  // ---------- 🗿 골렘 어깨에 올라타! (J12/19-7 · 컴퓨터랑·연합군) ----------
  // 내 골렘 옆에서 [🗿 올라타기] → 어깨에 척! 걷기(조이스틱)로 내가 보는 쪽으로 1.5배 빠르게 쿵쿵. 멈춰 서면 가까운 적·적 성을 알아서 때려요
  // [👣 쿵!](10초 쉬기) → 둘레 3칸 적이 3칸 뒤로 통~ 엉덩방아(골렘·왕검병은 1칸, 조금만 다쳐요). 수박 맞은 적·막 일어난 적(5초)은 빼요
  // 골렘은 마법 시대에 나와서 못 보고 끝날 수 있으니, 철 시대가 되면 '꼬마 골렘' 1마리 선물(한 판에 한 번, 사람만)
  // 연합군: 각자 자기 골렘만. 방장이 아닌 기기는 방향(rd)·쿵(stomp)만 보내고 방장이 계산해요. 병사 줄 끝에 쿵 센 수(sn)
  const RD = { sc: 0.72, near: 4.2, mul: 1.5, cd: 10, r: 3.4, push: 3, calm: 5, T: 1.3 };
  const MT = Object.assign({}, UT[5], { n: '꼬마 골렘', hp: 120, atk: 9, spd: 2.6, siege: 2, cost: 60 });
  let gift = {}, ridG = null, ridCd = 0, ridT = 0, ridIn = { x: 0, z: 0 }, ridY = 0, ridSt = 0;
  function makeMini(u) {
    u.mini = 1; u.T = MT; u.born = 0;
    G.FX.pop(u.x, u.y + 1.2, u.z, 0xffe14d, 22, 3); G.Snd && G.Snd.yay();
    if (u.w === myW) setTimeout(() => { if (units.includes(u)) G.toast('🗿 꼬마 골렘이 선물로 왔어요! 옆에 가서 [🗿 올라타기]'); }, 2300);
    return u;
  }
  function giveMini(w) {
    if (pvp || ended || gift[w] || (w === foe && w !== myW) || S[w].lv.age < 2) return; gift[w] = 1;
    const sd = sideOfW(w), c = castleC(sd), u = addUnit(sd, 5, nid++, c.x + dirOf(sd) * 8, c.z + (w === 2 ? 3 : -2), w);
    u.maxhp = u.hp = Math.round(MT.hp * (1 + 0.25 * S[w].lv.armor)); makeMini(u);
  }
  const scOf = u => (u.mini ? RD.sc : 1);
  const myGolem = () => { let b = null, bd = RD.near; for (const u of units) if (u.w === myW && u.side === me && u.T.big && !u.mg) { const d = Math.hypot(u.x - P.x, u.z - P.z); if (d < bd && Math.abs(u.y - P.y) < 5) { bd = d; b = u; } } return b; };
  Wr.rideInfo = () => ({ on: !!ridG, near: Wr.on && !pvp && !ended && !!S.length && !ridG && !P.zipRide && !P.fly && !!myGolem(), cd: ridCd });
  Wr.riding = () => !!ridG;
  function seat(dt, inp) { // player.js 가 걷기 대신 불러요
    const u = ridG; if (!u || !units.includes(u) || ended) { rideOff(ended ? '' : '🗿 골렘이 지쳐서 쓰러졌어요. 사뿐히 내렸어요'); return; }
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw); let x = -s * inp.f + c * inp.r, z = -c * inp.f - s * inp.r; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    ridIn = { x, z }; if (!u.remote) u.rd = { x, z, yaw: P.yaw, at: performance.now() };
    hold(u, dt);
  }
  function hold(u, dt) { // 오른쪽 어깨 위
    const k = scOf(u), a = u.fa ?? 0, y = u.y + (u.jump || 0) + 2.25 * k + (u.body ? u.body.position.y : 0) * k;
    P.x = u.x - Math.cos(a) * 0.62 * k; P.z = u.z + Math.sin(a) * 0.62 * k; ridY += (y - ridY) * Math.min(1, dt * 14);
    const go = u.walk && Math.hypot(ridIn.x, ridIn.z) > 0.15, was = ridSt; ridSt = go ? ridSt + dt * 2.3 : 0; if (go && Math.floor(was) !== Math.floor(ridSt)) G.Snd && G.Snd.thud(); // 쿵쿵 걸음: 화면이 살짝 출렁
    P.y = ridY + (go ? Math.abs(Math.sin(ridSt * Math.PI)) * 0.14 : 0) - (u.smT > 0 ? Math.sin(u.smT * 50) * 0.08 : 0); P.vy = 0; P.ground = false;
  }
  Wr.ride = function () {
    if (ridG) { Wr.stomp(); return; } if (!Wr.rideInfo().near || notReady(myW)) return;
    if (P.crouch) { P.setCrouch(false); G.ui && G.ui.syncMove && G.ui.syncMove(); }
    ridG = myGolem(); ridT = 0; ridY = P.y; P.zipRide = seat; P.sit = 1; G.Snd && G.Snd.boing(); G.FX.pop(P.x, P.y + 1, P.z, 0xffe14d, 14, 2.2);
    G.toast('🗿 어깨에 척! 걸으면 내가 보는 쪽으로 쿵쿵 가요 · [👣 쿵!]으로 적을 통~');
  };
  function rideOff(msg) {
    const u = ridG; if (!u) return; ridG = null; if (P.zipRide === seat) P.zipRide = null; P.sit = 0; P.vy = 0;
    if (!u.remote) u.rd = null; else coopSend({ c: 'rd', id: u.id, off: 1 });
    const a = P.yaw, y0 = groundAt(u.x, u.z); let done = false; // 옆 빈 땅에 사뿐
    for (const [r, t] of [[1.7, 1.57], [1.7, -1.57], [1.7, 3.14], [1.7, 0], [0, 0]]) { const x = u.x - Math.sin(a + t) * r, z = u.z - Math.cos(a + t) * r, y = W.topSolid(Math.floor(x), Math.floor(z)) + 1; if (Math.abs(y - y0) < 4 && !P.hit(x, y + 0.02, z, 1.7)) { P.x = x; P.z = z; P.y = y + 0.02; done = true; break; } }
    if (!done) { P.x = u.x; P.z = u.z; P.y = y0 + 0.02; let k = 0; while (P.hit(P.x, P.y, P.z, 1.7) && k++ < 12) P.y = Math.floor(P.y) + 1; }
    if (msg) G.toast(msg);
  }
  Wr.rideOff = () => rideOff('🙋 사뿐! 골렘에서 내렸어요');
  // 탄 골렘 움직이기 (방장·혼자)
  function driveGolem(u, dt) {
    const r = u.rd, l = Math.hypot(r.x, r.z), moving = l > 0.15; u.fight = false;
    let tgt = null, td = u.T.rng + 0.7; for (const v of units) if (v.side !== u.side && !v.kb) { const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < td) { td = d; tgt = v; } }
    const ec = castleC(1 - u.side), cd = Math.hypot(ec.x - u.x, ec.z - u.z);
    if (u.cd <= 0) { if (tgt) attack(u, tgt); else if (cd <= u.T.rng + 6.5) { u.cd = u.T.cd; u.swing = 0.25; hurtCastle(1 - u.side, dmgOf(u) * (u.T.siege || 1)); } }
    if (moving) {
      const sp = u.T.spd * RD.mul * dt, go = (dx, dz) => {
        const nx = Math.max(1, Math.min(W.SX - 2, u.x + dx * sp)), nz = Math.max(2, Math.min(W.SZ - 3, u.z + dz * sp)), ng = groundAt(nx, nz);
        if (ng - u.y > 4.2 && !(u.hop > 0)) return false; if (Math.hypot(ec.x - nx, ec.z - nz) < 6.2 && Math.hypot(ec.x - nx, ec.z - nz) < cd) return false;
        if (ng > u.y + 0.4 && !(u.hop > 0)) { u.hop = 0.4; u.hopA = u.y; u.hopB = ng; } u.x = nx; u.z = nz; return true; };
      u.walk = go(r.x, r.z) || go(r.x, 0) || go(0, r.z); u.face = Math.atan2(r.x, r.z);
    } else { u.walk = false; u.face = tgt ? Math.atan2(tgt.x - u.x, tgt.z - u.z) : r.yaw + Math.PI; }
    if (u.hop > 0) { u.hop -= dt; const k = 1 - Math.max(0, u.hop) / 0.4; u.y = u.hopA + (u.hopB - u.hopA) * k; u.jump = Math.sin(k * Math.PI) * 0.6; }
    else { u.jump = 0; const gy = groundAt(u.x, u.z); u.y = gy > u.y ? gy : Math.max(gy, u.y - 12 * dt); }
  }
  // 👣 쿵!
  function stompFx(u) {
    u.smT = 0.45; const y = groundAt(u.x, u.z); if (Math.hypot(P.x - u.x, P.z - u.z) < 50 && G.Snd) G.Snd.stomp();
    for (let i = 0; i < 8; i++) { const a = i * 0.785; G.FX.pop(u.x + Math.cos(a) * 2, y + 0.3, u.z + Math.sin(a) * 2, i % 2 ? 0xd9c08a : 0xffe14d, 7, 2.6); }
    ringGo(u.x, y + 0.12, u.z);
  }
  function stomp(u, byNet) { // 방장·혼자가 계산
    const now = performance.now(); if (u.smAt && now - u.smAt < (RD.cd - 1) * 1000) return; u.smAt = now; u.sn = (u.sn || 0) + 1; if (byNet !== 2) stompFx(u); let n = 0;
    for (const v of units.slice()) {
      const dx = v.x - u.x, dz = v.z - u.z, d = Math.hypot(dx, dz); if (v.side === u.side || v.mg || v.kb || d > RD.r + (v.T.big ? 0.6 : 0)) continue;
      if (!(v.stun > 0) && !(v.calm > 0)) { const p = (v.T.big || v.king ? 1 : RD.push) / 0.5, k = d || 1; v.kb = { x: dx / k * p, z: dz / k * p, t: RD.T, T: RD.T, sit: RD.T - 0.5 }; v.face = Math.atan2(-dx, -dz); n++; }
      hurt(v, 5 + 2 * S[u.w].lv.weapon, u.w);
    }
    return n;
  }
  Wr.stomp = function () {
    const u = ridG; if (!u || ended) return; if (ridCd > 0) { G.toastOnce('stcd', '👣 발이 쉬는 중… ' + Math.ceil(ridCd) + '초', 1); return; }
    ridCd = RD.cd; if (u.remote) { u.sn = (u.sn || 0) + 1; stompFx(u); coopSend({ c: 'stomp', id: u.id }); return; }
    const n = stomp(u); G.toastOnce('stn', n ? '👣 쿵!!! 적 ' + n + '명이 통~ 엉덩방아!' : '👣 쿵!!! 적 가까이에서 하면 통~ 튕겨요', 1);
  };
  let ringM = null, ringT = 9;
  function ringGo(x, y, z) { if (!ringM) { ringM = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, side: THREE.DoubleSide, depthWrite: false })); ringM.rotation.x = -Math.PI / 2; G.scene.add(ringM); } ringM.position.set(x, y, z); ringT = 0; }
  function rideTick(dt) {
    if (ridCd > 0) ridCd = Math.max(0, ridCd - dt);
    if (ringM) { ringT += dt; ringM.visible = ringT < 0.6; if (ringM.visible) { ringM.scale.setScalar(0.5 + ringT * 7); ringM.material.opacity = 0.9 * (1 - ringT / 0.6); } }
    const u = ridG; if (!u) return;
    if (P.zipRide !== seat) { ridG = null; P.sit = 0; return; }
    if (ended || !units.includes(u)) { seat(dt, { f: 0, r: 0 }); return; }
    if (u.remote) { ridT -= dt; if (ridT <= 0) { ridT = 0.15; coopSend({ c: 'rd', id: u.id, x: +ridIn.x.toFixed(2), z: +ridIn.z.toFixed(2), y: +P.yaw.toFixed(2) }); } }
    else if (!u.rd) u.rd = { x: 0, z: 0, yaw: P.yaw, at: performance.now() };
  }
  function rideReset() { if (ridG) rideOff(''); gift = {}; ridCd = 0; }

  // ---------- ⛰ 깃발 언덕 (가운데) ----------
  // 언덕 둘레 6칸 안에 병사가 더 많은 편이 깃발을 차지하고 1초에 돈 +2 (연합군이면 진혁이·진율이 지갑 둘 다)
  // 병사는 [언덕] 명령을 받으면 언덕 위로 가서 지켜요. 같으면 아무도 못 가져요(하얀 깃발)
  const HILL = { r: 6, coin: 2, top: 5.4 };
  const hillC = () => ({ x: W.SX / 2, z: W.SZ / 2 });
  let hillOwner = -1, hillN = [0, 0], hillT = 0, hillY = 13, hillG = null, hillFlag = null, hillRing = null, hillFlagM = null, hillRingM = null;
  // 둘레보다 조금 높은 둥근 언덕 + 금 테두리 (모두 블록이라 형제 화면에도 똑같이 생겨요)
  function buildHill() {
    const h = hillC(), R2 = HILL.top + 0.6;
    let top = 0;
    for (let dx = -7; dx <= 7; dx++) for (let dz = -7; dz <= 7; dz++) if (Math.hypot(dx, dz) <= R2) top = Math.max(top, groundAt(h.x + dx, h.z + dz));
    hillY = top + 1; // 언덕 위 서는 높이
    // 바깥 한 칸 낮은 계단 (주인공이 폴짝 올라갈 수 있게)
    for (let dx = -9; dx <= 9; dx++) for (let dz = -9; dz <= 9; dz++) {
      const d = Math.hypot(dx + 0.5, dz + 0.5); if (d <= R2 || d > R2 + 1.8) continue;
      const x = Math.floor(h.x + dx), z = Math.floor(h.z + dz);
      for (let y = 1; y <= hillY - 2; y++) if (!W.get(x, y, z) || W.get(x, y, z) === W.B.LEAF || W.get(x, y, z) === W.B.LOG) hput(x, y, z, y === hillY - 2 ? W.B.GRASS : W.B.DIRT);
    }
    for (let dx = -7; dx <= 7; dx++) for (let dz = -7; dz <= 7; dz++) {
      const d = Math.hypot(dx + 0.5, dz + 0.5); if (d > R2) continue;
      const x = Math.floor(h.x + dx), z = Math.floor(h.z + dz);
      for (let y = 1; y <= hillY - 1; y++) if (!W.get(x, y, z) || W.get(x, y, z) === W.B.LEAF || W.get(x, y, z) === W.B.LOG) hput(x, y, z, y === hillY - 1 ? (d > HILL.top - 0.9 ? W.B.GOLD : W.B.GRASS) : W.B.DIRT);
      if (d > HILL.top - 0.9) hput(x, hillY - 1, z, W.B.GOLD);
      for (let y = hillY; y < W.SY; y++) if (W.get(x, y, z)) hput(x, y, z, 0);
    }
    // 깃대·깃발·바닥 빛 고리 (블록이 아닌 장식)
    if (hillG) G.scene.remove(hillG);
    hillG = new THREE.Group(); hillG.position.set(h.x, hillY, h.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 8), new THREE.MeshLambertMaterial({ color: 0xf4f0e6 }));
    pole.position.y = 2.3; hillG.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf2c230 }));
    knob.position.y = 4.68; hillG.add(knob);
    hillFlagM = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const fg = new THREE.PlaneGeometry(1.6, 1.0, 6, 1); fg.translate(0.8, 0, 0);
    hillFlag = new THREE.Mesh(fg, hillFlagM); hillFlag.position.y = 4.0; hillG.add(hillFlag);
    hillRingM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
    hillRing = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.2, 40), hillRingM); hillRing.rotation.x = -Math.PI / 2; hillRing.position.y = 0.04; hillG.add(hillRing);
    G.scene.add(hillG);
  }
  function hillTick(dt, time) {
    if (riv) { hillOwner = -1; hillN = [0, 0]; return; } // 🏞 강 전쟁터엔 언덕이 없어요
    if (hillG) {
      // 깃발 펄럭펄럭 (끝으로 갈수록 크게)
      const p = hillFlag.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(time * 5 - x * 3) * 0.12 * x); }
      p.needsUpdate = true;
      hillRingM.opacity = 0.32 + Math.sin(time * 3) * 0.12;
    }
    hillT -= dt; if (hillT > 0) return; hillT = 0.5;
    const h = hillC(); hillN = [0, 0];
    for (const u of units) if (Math.hypot(u.x - h.x, u.z - h.z) <= HILL.r) hillN[u.side]++;
    const o = hillN[0] === hillN[1] ? -1 : hillN[0] > hillN[1] ? 0 : 1;
    if (o === hillOwner) return;
    const was = hillOwner; hillOwner = o;
    const col = o < 0 ? 0xffffff : SIDE_COL[o];
    if (hillFlagM) { hillFlagM.color.setHex(col); hillRingM.color.setHex(col); }
    if (ended) return;
    if (o === me) { G.toastOnce('hill', '⛰ 언덕을 차지했어요! 깃발이 ' + (coop ? '우리' : '내') + ' 색 · 돈 +' + HILL.coin + '/초', 3); G.Snd && G.Snd.hill && G.Snd.hill(true); if (G.FX && G.FX.pop) G.FX.pop(h.x, hillY + 4.2, h.z, col, 16, 2.5); }
    else if (o >= 0 && was === me) { G.toastOnce('hill', '⛰ 언덕을 빼앗겼어요! [언덕]을 눌러 되찾아요', 3); G.Snd && G.Snd.hill && G.Snd.hill(false); }
    else if (o >= 0 && was < 0) G.toastOnce('hill', '⛰ ' + (pvp ? G.Net.name(G.Net.other(G.Net.me())) : '컴퓨터') + '가 언덕을 차지했어요! [언덕]으로 병사를 보내요', 3);
  }
  // 언덕 돈: 이 기기가 맡은 지갑만 (컴퓨터랑: 양쪽 / 형제 대결: 내 편 / 연합군 방장: 모두)
  function hillPay(dt, duo) {
    if (ended || hillOwner < 0) return;
    const add = HILL.coin * dt;
    if (coop) { if (!host) return; if (hillOwner === 1) S[1].coins += add; else for (const w of [0, 2]) if (w === myW || duo) S[w].coins += add; }
    else if (pvp) { if (hillOwner === me) S[me].coins += add; }
    else S[hillOwner].coins += add;
  }
  Wr.hillInfo = () => ({ owner: hillOwner, n: hillN.slice(), coin: HILL.coin, me });
  Wr._hill = () => ({ c: hillC(), y: hillY });

  // ---------- 🏞 강과 다리 전쟁터 (J12/24-2) ----------
  // 들어가기 전 전쟁 카드에서 [🌿 풀밭 / 🏞 강과 다리]를 골라요(jc-warmap). 강 전쟁터는 가운데에 폭 6칸 강이 흐르고
  //   🟡 노란 다리(북쪽)·🟣 보라 다리(남쪽) 두 개로만 건너요. 가운데 언덕은 없어요(강이 지나가는 자리라서)
  // [🌉 노란 다리] 단추를 누를 때마다 내 병사가 건널 다리가 바뀌어요. 컴퓨터 병사는 두 다리로 나눠 와요
  // 칼·창 병사는 강 건너 적을 못 때리고(같은 다리 위면 싸워요), 궁수·마법사는 강 너머로도 쏴요
  // 형제 대결은 진혁이가 고른 전쟁터로, 연합군은 방장이 고른 전쟁터로 맞춰요. 땅은 기기마다 똑같이 깎아요(블록 신호 없음)
  //   바꿀 때 되돌릴 수 있게 깎기 전 블록을 적어 둬요(rivSnap · 언덕은 hillSnap)
  const hillSnap = new Map(), rivSnap = new Map(), RV = { half: 2.4 };
  let riv = false, rvDY = 12;
  function snapPut(m, x, y, z, v) { if (x < 0 || z < 0 || x >= W.SX || z >= W.SZ || y < 0 || y >= W.SY) return; const k = x + ',' + y + ',' + z; if (!m.has(k)) m.set(k, W.get(x, y, z)); W.setBlock(x, y, z, v); }
  const hput = (x, y, z, v) => snapPut(hillSnap, x, y, z, v), rput = (x, y, z, v) => snapPut(rivSnap, x, y, z, v);
  function unsnap(m) { for (const [k, v] of m) { const [x, y, z] = k.split(',').map(Number); W.setBlock(x, y, z, v); } m.clear(); }
  const rvX0 = () => W.SX / 2 - 3, rvX1 = () => W.SX / 2 + 2, rvMid = () => W.SX / 2 + 0.5; // 물 칸 x: rvX0 ~ rvX1 (6칸)
  const BRZ = () => [Math.round(W.SZ * 0.25), Math.round(W.SZ * 0.75)];
  const BRN = ['🟡 노란 다리', '🟣 보라 다리'], BRC = [3, 7]; // 난간 색 블록: 노랑 · 보라
  const inRiv = x => x > rvX0() - 0.45 && x < rvX1() + 1.45;
  const brAt = z => { const b = BRZ(); for (let i = 0; i < 2; i++) if (Math.abs(z - b[i] - 0.5) < RV.half) return i; return -1; };
  const across = (a, b) => Math.sign(a.x - rvMid()) !== Math.sign(b.x - rvMid()) && !(brAt(a.z) >= 0 && brAt(a.z) === brAt(b.z));
  function carve() {
    const B = W.B, x0 = rvX0(), x1 = rvX1(), bz = BRZ();
    // 강가 나무는 치워요
    for (let x = x0 - 3; x <= x1 + 3; x++) for (let z = 0; z < W.SZ; z++) for (let y = 9; y < W.SY; y++) { const v = W.get(x, y, z); if (v === B.LOG || v === B.LEAF) rput(x, y, z, 0); }
    const hs = []; for (const z of bz) for (const x of [x0 - 3, x1 + 3]) hs.push(W.topSolid(x, z));
    rvDY = Math.max(11, Math.min(13, Math.round(hs.reduce((a, b) => a + b, 0) / hs.length))); // 다리 바닥 높이
    // 강물: 바닥 모래(7~8) · 물(9~11) · 위는 비워요
    for (let x = x0; x <= x1; x++) for (let z = 0; z < W.SZ; z++) for (let y = 7; y < W.SY; y++) { const v = y <= 8 ? B.SAND : y <= 11 ? B.WATER : 0; if (W.get(x, y, z) !== v) rput(x, y, z, v); }
    // 강둑은 모래
    for (const x of [x0 - 1, x1 + 1]) for (let z = 0; z < W.SZ; z++) { const t = W.topSolid(x, z); if (t > 0 && W.get(x, t, z) === B.GRASS) rput(x, t, z, B.SAND); }
    bz.forEach((b, i) => {
      // 다리 앞 비탈: 낮은 땅은 한 칸씩 높여서 주인공도 걸어 올라가요
      for (let k = 1; k <= 3; k++) for (const x of [x0 - 1 - k, x1 + 1 + k]) for (let dz = -2; dz <= 2; dz++) {
        const z = b + dz, t = W.topSolid(x, z), want = rvDY - k;
        if (t < want) { for (let y = t + 1; y <= want; y++) rput(x, y, z, y === want ? B.GRASS : B.DIRT); if (W.get(x, t, z) === B.GRASS) rput(x, t, z, B.DIRT); }
      }
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        for (let dz = -2; dz <= 2; dz++) { rput(x, rvDY, b + dz, B.PLANK); for (let y = rvDY + 1; y <= rvDY + 4; y++) if (W.get(x, y, b + dz)) rput(x, y, b + dz, 0); }
        for (const dz of [-3, 3]) { rput(x, rvDY, b + dz, B.PLANK); rput(x, rvDY + 1, b + dz, (x - x0) % 2 === 0 || x === x1 + 1 ? B.COLOR + BRC[i] : 0); for (let y = rvDY + 2; y <= rvDY + 4; y++) if (W.get(x, y, b + dz)) rput(x, y, b + dz, 0); }
      }
    });
  }
  function unbuildHill() { unsnap(hillSnap); if (hillG) { G.scene.remove(hillG); hillG = null; } hillOwner = -1; hillN = [0, 0]; }
  // 전쟁터 바꾸기 (why: 형제 화면에 알릴 글)
  function setMap(on, why) {
    on = !!on; if (on === riv) return;
    if (on) { unbuildHill(); carve(); } else { unsnap(rivSnap); buildHill(); }
    riv = on;
    for (const s of S) if (s && s.order === 'hill') s.order = 'advance';
    if (why) G.toast(why);
  }
  // 강 건너편으로 가야 하면 다리 쪽 목표를 돌려줘요 (chase: 적을 쫓는 중이면 가까운 다리)
  function riverRoute(u, gx, gz, chase) {
    const m = rvMid(), us = Math.sign(u.x - m) || 1, gs = Math.sign(gx - m) || 1;
    if (us === gs) return null;
    const b = BRZ(); let bi = brAt(u.z);
    if (bi < 0 || !inRiv(u.x)) bi = chase ? (Math.abs(u.z - b[0]) < Math.abs(u.z - b[1]) ? 0 : 1) : (u.w === 1 ? u.id % 2 : (S[u.w] && S[u.w].br) | 0);
    const bz = b[bi] + 0.5 + Math.max(-1.2, Math.min(1.2, (u.ph % 1 - 0.5) * 2.4)); // 다리 위에서 살짝 흩어져서 걸어요
    if (Math.abs(u.z - bz) < 1.1 || (inRiv(u.x) && brAt(u.z) === bi)) return { x: m - us * 6.5, z: bz }; // 다리 위로 쭉 건너요
    return { x: m + us * 6.5, z: bz }; // 먼저 다리 앞으로
  }
  Wr.river = () => riv;
  Wr.bridgeInfo = () => ({ on: riv, b: (S[myW] && S[myW].br) | 0, name: BRN[(S[myW] && S[myW].br) | 0] });
  Wr.bridge = function () {
    if (!riv || !S[myW] || notReady(myW)) return;
    const b = S[myW].br = 1 - (S[myW].br | 0);
    if (coop && !host) coopSend({ c: 'br', b });
    G.toast('🌉 ' + (coop ? '내 병사는 ' : '우리 병사는 ') + BRN[b] + '로 건너요!');
    G.Snd && G.Snd.click && G.Snd.click();
  };
  Wr._river = () => ({ riv, x0: rvX0(), x1: rvX1(), bz: BRZ(), dy: rvDY, snap: rivSnap.size, setMap });

  // ---------- 🪂 하늘 보급 상자 (J12/15-3) ----------
  // 가끔(처음 35초 뒤, 그다음 60초마다) 가운데 들판에 낙하산 상자가 8초 동안 흔들흔들 내려와요.
  // 땅에 닿은 뒤 병사(어느 편이든)나 내가 먼저 닿으면 그 편 돈 +60. 연합군이면 진혁이·진율이 지갑 둘 다 +60.
  // 컴퓨터랑·연합군에서만 나와요 — 형제 대결엔 없어요(먼저 잡기 다툼 방지). 25초 동안 아무도 안 오면 사라져요
  const CR = { first: 35, every: 60, fall: 8, h: 22, coin: 60, r: 1.6, pr: 1.9, life: 25 };
  let crate = null, crT = CR.first, crId = 1 + Math.floor(Math.random() * 1e6), crLast = null, crShown = 0, crAsk = 0;
  const CRW = new THREE.MeshLambertMaterial({ color: 0xc08a48 }), CRD = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  const CRR = new THREE.MeshLambertMaterial({ color: 0xe8423a, side: THREE.DoubleSide }), CRH = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const CRY = new THREE.MeshBasicMaterial({ color: 0xffd23f, fog: false }), CRS = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  function crateMesh() {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), CRW); box.position.y = 0.45; g.add(box);
    for (const y of [0.12, 0.78]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 0.96), CRD); b.position.y = y; g.add(b); }
    for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 0.12), CRY); b.position.y = 0.91; b.rotation.y = r; g.add(b); } // 노란 리본
    const ch = new THREE.Group();
    for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(1.5, 4, 5, i * Math.PI / 3, Math.PI / 3, 0, Math.PI / 2), i % 2 ? CRH : CRR); w.scale.y = 0.6; w.position.y = 3.1; ch.add(w); }
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.3, 0.03), CRS); l.position.set(x * 0.6, 2.0, z * 0.6); l.rotation.set(z * 0.38, 0, -x * 0.38); ch.add(l); }
    g.add(ch);
    const mk = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), CRY); mk.rotation.x = Math.PI; mk.position.y = 4.9; g.add(mk); // ▼ 여기예요!
    g.userData = { ch, mk };
    return g;
  }
  function crateSpot() {
    const sd = Math.random() < 0.5 ? -1 : 1;
    return { x: W.SX / 2 + sd * (9 + Math.random() * 9), z: castleC(0).z + (Math.random() - 0.5) * 6 };
  }
  function addCrate(id, x, z, fall) {
    if (crate) dropCrate(false);
    const g = crateMesh(), gy = groundAt(x, z);
    crate = { id, x, z, gy, fall, life: CR.life, g };
    g.position.set(x, gy + CR.h * Math.max(0, fall) / CR.fall, z); G.scene.add(g);
    G.toast('🪂 하늘에서 보급 상자가 내려와요! 우리 병사나 내가 먼저 닿으면 돈 +' + CR.coin);
    G.Snd && G.Snd.pop && G.Snd.pop();
  }
  function dropCrate(taken) {
    if (!crate) return;
    G.scene.remove(crate.g);
    if (G.Mon) G.Mon.puff(crate.x, crate.gy + 0.5, crate.z, taken ? 0xffd23f : 0xc08a48, taken ? 14 : 6);
    crate = null;
  }
  // 이 기기가 계산할 때(컴퓨터랑 · 연합군 방장): 상자를 가져간 편에 돈
  function pickCrate(side, w, by) { // by: 주운 사람('jh'·'jy') — 병사가 주웠으면 ''
    if (!crate) return;
    const id = crate.id, x = crate.x, z = crate.z, gy = crate.gy;
    if (coop) { if (side === 1) S[1].coins += CR.coin; else { const duo = G.Net.peerOnline(G.Net.other(G.Net.me())); for (const k of [0, 2]) if (k === myW || duo) S[k].coins += CR.coin; } }
    else S[side].coins += CR.coin;
    crLast = { id, side, by: by || '' };
    dropCrate(true);
    crateNews(crLast, x, gy, z);
  }
  function crateNews(l, x, y, z) {
    crShown = l.id;
    const ours = l.side === me;
    if (ours) {
      const duo = coop && G.Net.peerOnline(G.Net.other(G.Net.me()));
      const who = l.by ? (l.by === G.Net.me() ? '내가' : G.Net.name(l.by) + '가') : '우리 병사가';
      G.toast('🪂 보급 도착! ' + who + ' 상자를 주웠어요 · 돈 +' + CR.coin + (duo ? ' (둘 다!)' : ''));
      G.Snd && G.Snd.gem && G.Snd.gem();
      if (G.FX && G.FX.pop) { G.FX.pop(x, y + 1.2, z, 0xffd23f, 26, 3.2); G.FX.pop(x, y + 1.2, z, 0xffffff, 10, 2); }
    } else G.toastOnce('crfoe', '🪂 컴퓨터가 보급 상자를 가져갔어요. 다음 상자는 우리가 먼저!', 3);
  }
  function crateTick(dt, time) {
    if (pvp) return;
    const sim = !coop || host;
    if (sim && !ended && !crate) { crT -= dt; if (crT <= 0) { crT = CR.every; const p = crateSpot(); addCrate(crId++, p.x, p.z, CR.fall); } }
    if (!crate) return;
    const c = crate, u = c.g.userData;
    if (c.fall > 0) c.fall -= dt;
    const air = c.fall > 0;
    c.g.position.set(c.x, c.gy + CR.h * Math.max(0, c.fall) / CR.fall, c.z);
    c.g.rotation.z = air ? Math.sin(time * 2) * 0.12 : 0; c.g.rotation.y = air ? time * 0.3 : c.g.rotation.y;
    u.ch.visible = c.fall > -0.6; if (!air) u.ch.scale.setScalar(Math.max(0.05, 1 + c.fall / 0.6)); // 땅에 닿으면 낙하산이 스르륵 접혀요
    u.mk.position.y = (air ? 4.9 : 1.9) + Math.sin(time * 4) * 0.15; u.mk.rotation.y = time * 2;
    if (air) return;
    if (sim) { c.life -= dt; if (c.life <= 0) { dropCrate(false); return; } }
    if (ended) return;
    // 내가 닿았어요
    const mine = Math.hypot(P.x - c.x, P.z - c.z) < CR.pr && Math.abs(P.y - c.gy) < 2.5;
    if (mine) {
      if (sim) { pickCrate(me, myW, G.Net.me()); return; }
      if (crAsk !== c.id) { crAsk = c.id; coopSend({ c: 'crate', id: c.id }); }
    }
    if (!sim) return;
    for (const v of units) if (Math.hypot(v.x - c.x, v.z - c.z) < CR.r) { pickCrate(v.side, v.w, ''); return; }
  }

  Wr._crate = t => { if (t != null) crT = t; return crate && { id: crate.id, x: crate.x, z: crate.z, gy: crate.gy, fall: crate.fall }; };

  // ---------- 싸우기 ----------
  const dmgOf = u => u.T.atk * (1 + 0.25 * S[u.w].lv.weapon);
  function hurt(u, d, by) {
    if (!units.includes(u) || u.mg) return; // 합체하는 동안엔 안 다쳐요
    if (u.remote) { hitQ.h.push([u.id, Math.round(d)]); return; }
    u.hp -= d; u.flash = 0.12;
    if (u.hp <= 0) {
      removeUnit(u, true);
      const r = Math.round(u.T.cost * 0.3);
      if (coop) { if (u.side === 1) { if (by === 0 || by === 2) S[by].coins += r; else { S[0].coins += r / 2; S[2].coins += r / 2; } } }
      else if (u.side !== me) S[me].coins += r;
    }
  }
  function hurtCastle(side, d) {
    if (ended) return;
    if (pvp && side === foe) { hitQ.c += Math.round(d); return; }
    hitAt[side] = performance.now();
    S[side].hp = Math.max(0, S[side].hp - d);
    if (S[side].hp <= 0) finish(side === me ? 'lose' : 'win');
  }
  function finish(r) { if (ended) return; ended = true; G.warEnd && G.warEnd(r); }
  function shoot(u, tx, ty, tz, kind) {
    const o = kind === 2 ? new THREE.Mesh(ORBG, GLOWM) : new THREE.Mesh(ARROWG, VC);
    if (kind === 2) o.scale.setScalar(1.7);
    o.position.set(u.x, u.y + 1.4, u.z); o.lookAt(tx, ty, tz); G.scene.add(o);
    shots.push({ o, sx: u.x, sy: u.y + 1.4, sz: u.z, tx, ty, tz, t: 0, kind });
  }
  // 주인공 공격 (바라보는 방향의 적 병사)
  Wr.playerAttack = function (o, d) {
    let best = null, bt = 5;
    for (const u of units) {
      if (u.side === me) continue;
      const cy = u.y + (u.T.big || u.king ? 1.5 : 1), ox = u.x - o.x, oy = cy - o.y, oz = u.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
      if (t < 0 || t > bt) continue;
      const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
      if (px * px + py * py + pz * pz < (u.T.big || u.king ? 1.3 : 0.8) ** 2) { best = u; bt = t; }
    }
    if (!best) return false;
    hurt(best, 6 * (1 + 0.25 * S[myW].lv.weapon), myW); best.swing = 0.2;
    return true;
  };

  function stepUnit(u, dt) {
    if (u.mg) return; // 합체 중 (mergeTick 이 움직여요)
    if (u.calm > 0) u.calm -= dt;
    if (u.kb) { // 👣 쿵! 뒤로 통~
      const b = u.kb, d = Math.min(dt, b.t); b.t -= dt; u.walk = u.fight = false; u.hop = 0;
      const nx = Math.max(1, Math.min(W.SX - 2, u.x + b.x * d)), nz = Math.max(2, Math.min(W.SZ - 3, u.z + b.z * d)), gy = groundAt(nx, nz);
      if (gy - u.y < 3) { u.x = nx; u.z = nz; } u.y = groundAt(u.x, u.z); u.jump = b.t > b.sit ? Math.sin((b.T - b.t) / (b.T - b.sit) * Math.PI) * 1.4 : 0; if (b.t <= b.sit) b.x = b.z = 0;
      if (b.t <= 0) { u.kb = null; u.jump = 0; u.calm = Math.max(u.calm || 0, RD.calm); } return;
    }
    if (u.stun > 0) { // 🍉 얼떨떨~ 잠깐 멈춰요
      u.stun -= dt; if (u.stun <= 0) u.calm = ML.calm;
      u.walk = u.fight = false; u.hop = 0; u.jump = 0; u.y = groundAt(u.x, u.z); return;
    }
    const s = S[u.w], dir = dirOf(u.side);
    u.cd -= dt;
    if (u.tt > 0 && u.tg) { ttStep(u, dt); return; } // 🐢 방패 거북이 안에서는 같이 엉금엉금
    if (u.rd && performance.now() - u.rd.at > 1500) u.rd = null;
    if (u.rd) { driveGolem(u, dt); return; }
    if (gates.length && gateBump(u)) return; // 🌀 적은 문에 통!
    // 가장 가까운 적
    let tgt = null, td = Math.max(u.T.rng + 6, 9);
    const melee = riv && !u.T.shot; // 🏞 칼·창은 강 건너 적을 못 때려요
    for (const v of units) { if (v.side === u.side || (melee && across(u, v))) continue; const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < td) { td = d; tgt = v; } }
    const ec = castleC(1 - u.side), cd = Math.hypot(ec.x - u.x, ec.z - u.z);
    let gx = u.x, gz = u.z, stop = false;
    let tw = null; // 🏹 가까운 적 궁수탑도 때려요
    if (towers.length) for (const t of towers) { if (t.side === u.side || (melee && across(u, t))) continue; const d = Math.hypot(t.x - u.x, t.z - u.z) - 0.6; if (d < td) { td = d; tw = t; tgt = null; } }
    u.fight = (!!tgt || !!tw) && td <= u.T.rng + 1;
    if (tw) {
      if (td <= u.T.rng + 0.4) { stop = true; if (u.cd <= 0) hitTower(u, tw); }
      else { gx = tw.x; gz = tw.z; }
    } else if (tgt) {
      if (td <= u.T.rng) { stop = true; if (u.cd <= 0) attack(u, tgt); }
      else { gx = tgt.x; gz = tgt.z; }
    } else if (s.order === 'charge') {
      if (cd <= u.T.rng + 6.5) { stop = true; if (u.cd <= 0) { u.cd = u.T.cd; u.swing = 0.25; if (u.T.shot) shoot(u, ec.x, W.topSolid(ec.x | 0, ec.z | 0) + 3, ec.z, u.T.shot); hurtCastle(1 - u.side, dmgOf(u) * (u.T.siege || 1)); } }
      else { gx = ec.x; gz = ec.z; }
    } else if (s.order === 'flag' && s.flag) {
      // 🚩 깃발 둘레에 둥글게 모여요
      const a = u.ph * 1.05, rr = 0.9 + (u.ph % 1) * 2.6, fx = s.flag.x + Math.cos(a) * rr, fz = s.flag.z + Math.sin(a) * rr;
      if (Math.hypot(fx - u.x, fz - u.z) < 0.7) stop = true; else { gx = fx; gz = fz; }
    } else if (s.order === 'hill' && !riv) {
      // 언덕 위 둥글게 퍼져서 지켜요
      const h = hillC(), a = u.ph * 1.05, rr = 1.2 + (u.ph % 1) * 2.4, hx = h.x + Math.cos(a) * rr, hz = h.z + Math.sin(a) * rr;
      if (Math.hypot(hx - u.x, hz - u.z) < 0.7) stop = true; else { gx = hx; gz = hz; }
    } else {
      const lineX = s.order === 'advance' ? W.SX / 2 - dir * 14 : castleC(u.side).x + dir * 10;
      if (Math.abs(lineX - u.x) < 1.2) stop = true; else { gx = lineX; gz = u.z; }
    }
    if (!stop) { const gs = gates.length > 1 && !tgt && !tw ? gateSteer(u) : null; if (gs === 'jump') return; if (gs) { gx = gs.x; gz = gs.z; stop = false; } } // 🌀 우리 편 순간이동 문
    if (!stop && riv) { const rr = riverRoute(u, gx, gz, !!tgt || !!tw); if (rr) { gx = rr.x; gz = rr.z; } } // 🏞 다리로 돌아가요
    if (!stop) {
      let dx = gx - u.x, dz = gz - u.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      // 같은 편끼리 겹치지 않게
      for (const v of units) { if (v === u || v.side !== u.side) continue; const ex = u.x - v.x, ez = u.z - v.z, e = ex * ex + ez * ez; if (e < 0.8 && e > 0.0001) { dx += ex / e * 0.25; dz += ez / e * 0.25; } }
      const l2 = Math.hypot(dx, dz) || 1, sp = u.T.spd * dt;
      let nx = Math.max(1, Math.min(W.SX - 2, u.x + dx / l2 * sp)), nz = Math.max(2, Math.min(W.SZ - 3, u.z + dz / l2 * sp));
      if (riv && inRiv(nx) && !inRiv(u.x) && brAt(nz) < 0) nx = u.x; // 🏞 다리가 아닌 곳으로는 강에 안 들어가요
      // 앞이 높으면 폴짝 뛰어넘어요 (4칸까지). 더 높으면 옆으로 돌아가요
      let ng = groundAt(nx, nz);
      if (ng - u.y > 4.2 && !(u.hop > 0)) {
        const sx = -dz / l2 * u.side2 * sp, sz = dx / l2 * u.side2 * sp;
        if (groundAt(u.x + sx, u.z + sz) - u.y <= 4.2) { nx = u.x + sx; nz = u.z + sz; ng = groundAt(nx, nz); } else { u.side2 = -u.side2; nx = u.x; nz = u.z; ng = u.y; }
      }
      const fb = fences.length ? fenceBlock(u, nx, nz) : null;
      if (fb) { u.walk = false; u.fight = true; if (u.cd <= 0) hitFence(u, fb); }
      else {
        if (ng > u.y + 0.4 && !(u.hop > 0)) { u.hop = 0.4; u.hopA = u.y; u.hopB = ng; }
        u.x = nx; u.z = nz;
        u.face = Math.atan2(dx, dz); u.walk = true;
      }
    } else { u.walk = false; if (tw) u.face = Math.atan2(tw.x - u.x, tw.z - u.z); else if (tgt) u.face = Math.atan2(tgt.x - u.x, tgt.z - u.z); else u.face = Math.atan2(dir, 0); }
    if (u.hop > 0) { u.hop -= dt; const k = 1 - Math.max(0, u.hop) / 0.4; u.y = u.hopA + (u.hopB - u.hopA) * k; u.jump = Math.sin(k * Math.PI) * (0.6 + (u.hopB - u.hopA) * 0.25); }
    else { u.jump = 0; const gy = groundAt(u.x, u.z); u.y = gy > u.y ? gy : Math.max(gy, u.y - 12 * dt); }
  }
  function attack(u, v) {
    u.cd = u.T.cd; u.swing = 0.25;
    const d = dmgOf(u);
    if (u.T.shot) shoot(u, v.x, v.y + 1, v.z, u.T.shot);
    if (u.T.shot === 1 && ttBlock(v)) return; // 🐢 통!
    if (u.T.splash) { for (const w of units.slice()) if (w.side !== u.side && Math.hypot(w.x - v.x, w.z - v.z) < u.T.splash) hurt(w, w === v ? d : d * 0.5, u.w); }
    else hurt(v, d, u.w);
  }
  // 성 화살탑: 가까운 적을 쏴요
  const castleCd = [0, 0];
  function castleDefense(side, dt) {
    castleCd[side] -= dt; if (castleCd[side] > 0) return;
    const c = castleC(side); let best = null, bd = 15;
    for (const u of units) if (u.side !== side) { const d = Math.hypot(u.x - c.x, u.z - c.z); if (d < bd) { bd = d; best = u; } }
    if (!best) return;
    castleCd[side] = 1.1;
    shoot({ x: c.x, y: W.topSolid(c.x | 0, c.z | 0) - 1, z: c.z }, best.x, best.y + 1, best.z, 1);
    if (!ttBlock(best)) hurt(best, 6 + 2 * S[side].lv.weapon);
  }
  // 컴퓨터 장군
  function ai(dt) {
    aiT -= dt; if (aiT > 0) return; aiT = 1.5;
    const s = S[foe], mine = units.filter(u => u.side === foe).length, them = units.filter(u => u.side === me).length;
    if (s.lv.age < 4 && mine >= 3 + s.lv.age && s.coins >= UP.age.cost(s.lv.age) && Math.random() < 0.5) Wr.upgrade(foe, 'age');
    else if (s.coins > 220 && Math.random() < 0.35) { const k = ['mine', 'weapon', 'armor'][Math.random() * 3 | 0]; if (s.lv[k] < UP[k].max) Wr.upgrade(foe, k); }
    const open = UT.map((T, i) => i).filter(i => UT[i].age <= s.lv.age);
    const pick = open[Math.floor(Math.pow(Math.random(), 0.7) * open.length)];
    if (s.coins >= UT[pick].cost) Wr.make(foe, pick);
    s.order = mine >= 6 + s.lv.age * 2 ? 'charge' : (mine < them * 0.6 && them > 3) ? 'retreat' : mine >= 4 && !riv ? 'hill' : 'advance';
  }
  // 형제 대결: 상대 기기가 보낸 병사 상태
  function foeState(d) {
    foeSeen = performance.now();
    if (!S.length) return;
    S[foe].hp = d.c; S[foe].order = d.o; S[foe].lv.age = d.a || 1;
    if (G.Net.me() === 'jy' && d.rv !== undefined && !!d.rv !== riv) setMap(!!d.rv, (d.rv ? '🏞 ' : '🌿 ') + G.Net.name('jh') + '가 고른 ' + (d.rv ? '강과 다리' : '풀밭') + ' 전쟁터로 맞췄어요');
    if (d.c <= 0) finish('win');
    const seen = new Set();
    for (const [id, t, x, z, hp, mx, sw] of d.u || []) {
      seen.add(id);
      let u = units.find(v => v.id === id && v.side === foe);
      if (!u) u = addUnit(foe, t, id, x, z);
      u.tx = x; u.tz = z; u.hp = hp; u.maxhp = mx; if (sw) u.swing = 0.25;
    }
    for (const u of units.slice()) if (u.side === foe && !seen.has(u.id)) removeUnit(u, true);
  }
  Wr.waiting = () => pvp && performance.now() - foeSeen > 4000;

  // ---------- 형제 연합군 ----------
  function coopSend(o) { if (!G.Net.off) G.Net.pub('coop/cmd/' + G.Net.me(), o, false); }
  const seenQ = q => { if (!q || coopSeen[q]) return true; coopSeen[q] = 1; return false; };
  // 방장이 아닌 기기: 방장이 보낸 전쟁 모습을 그대로 받아요
  function coopState(d, from) {
    if ((d.q || 0) <= (stQ[from] || 0)) return; stQ[from] = d.q;
    hostSeen = performance.now();
    if (host) {
      // 둘 다 방장이면 진율이 기기가 양보해요
      if (G.Net.me() !== 'jy') return;
      host = false; while (units.length) removeUnit(units[0], false); G.toast(G.Net.name(from) + '의 연합군에 합류했어요!');
    }
    if (d.rv !== undefined && !!d.rv !== riv) setMap(!!d.rv, (d.rv ? '🏞 ' : '🌿 ') + G.Net.name(from) + '가 고른 ' + (d.rv ? '강과 다리' : '풀밭') + ' 전쟁터로 맞췄어요');
    if (d.m !== mid) { mid = d.m; crShown = -1; dropCrate(false); while (units.length) removeUnit(units[0], false); ended = false; G.warEnd && G.warEnd(null); fixN = 0; fixCd = 0; hitAt = [0, 0]; fences.slice().forEach(f => dropFence(f, false)); fenN = 0; towers.slice().forEach(t => dropTower(t, false)); towN = 0; melonReset(); gateReset(); }
    (d.s || []).forEach((a, i) => { const s = S[i]; if (!s || !a) return; s.coins = a[0]; s.lv.mine = a[1]; s.lv.weapon = a[2]; s.lv.armor = a[3]; s.lv.age = a[4] || 1; s.order = ORD[a[5]] ? a[5] : s.order; });
    if (d.h) { if (d.h[0] < S[0].hp - (fixCd > FIX.cd - 1 ? FIX.hp : 0)) hitAt[0] = performance.now(); S[0].hp = d.h[0]; S[1].hp = d.h[1]; }
    const seen = new Set();
    for (const [id, t, x, z, hp, mx, sw, w, kg, st, sn, tt, bn] of d.u || []) {
      if (!UT[t] || !S[w]) continue;
      seen.add(id);
      let u = units.find(v => v.id === id);
      if (!u) u = addUnit(sideOfW(w), t, id, x, z, w);
      if (kg === 1 && !u.king) makeKing(u);
      if (kg === 2 && !u.mini) makeMini(u);
      u.stun = st === 1 ? 1 : 0; u.fall = st === 2; u.tt = tt ? 1 : 0;
      if (u.bn !== undefined && (bn | 0) > u.bn) ttBounce(u); u.bn = bn | 0;
      if ((sn | 0) > (u.sn || 0)) { if (u.sn !== undefined) stompFx(u); } u.sn = Math.max(u.sn || 0, sn | 0);
      if (gates.length > 1 && Math.hypot(x - u.x, z - u.z) > 6) { if (G.FX && G.FX.pop) { G.FX.pop(u.x, u.y + 1.2, u.z, GCOL[0], 6, 1.2); G.FX.pop(x, groundAt(x, z) + 1.2, z, GCOL[1], 8, 1.5); } u.x = x; u.z = z; u.y = groundAt(x, z); } // 🌀 문으로 뿅 → 미끄러지지 않고 바로
      u.remote = true; u.tx = x; u.tz = z; u.hp = hp; u.maxhp = mx; if (sw) u.swing = 0.25;
    }
    const mgd = new Set(Array.isArray(d.mg) ? d.mg : []); // 합쳐진 병사는 쓰러지지 않고 쏙 사라져요
    for (const u of units.slice()) if (!seen.has(u.id)) removeUnit(u, !mgd.has(u.id));
    // 🪵 울타리: 방장이 보낸 그대로
    if (Array.isArray(d.f)) {
      const fs = new Set();
      for (const [id, x, z, hp, t] of d.f) {
        fs.add(id);
        let f = fences.find(v => v.id === id);
        if (!f) { f = addFence(+x, +z, 0, id); }
        if (hp < f.hp) f.shake = 0.15;
        f.hp = hp; f.t = t;
      }
      for (const f of fences.slice()) if (!fs.has(f.id)) dropFence(f, f.hp < FEN.hp * 0.25);
    }
    // 🏹 궁수탑: 방장이 보낸 그대로
    if (Array.isArray(d.tw)) {
      const ts = new Set();
      for (const [id, x0, z0, hp, w] of d.tw) {
        if (!Number.isFinite(+x0) || !Number.isFinite(+z0)) continue;
        ts.add(id);
        let t = towers.find(v => v.id === id);
        if (!t) t = makeTower(id, x0 | 0, z0 | 0, 0, S[w] ? w : 0);
        if (hp < t.hp) t.shake = 0.15;
        t.hp = hp;
      }
      for (const t of towers.slice()) if (!ts.has(t.id)) dropTower(t, t.hp < TOW.hp * 0.3);
    }
    // 🌀 순간이동 문: 방장이 보낸 그대로
    if (Array.isArray(d.gt)) {
      const gs = new Set();
      for (const [id, k, x, z, w] of d.gt) {
        if (!Number.isFinite(+x) || !Number.isFinite(+z) || (k !== 0 && k !== 1)) continue;
        gs.add(id); const g = gates.find(v => v.id === id);
        if (!g) { makeGate(id, k, +x, +z, S[w] ? w : 0); if (w !== myW) G.toastOnce('gateby' + k, '🌀 ' + G.Net.name(G.Net.other(G.Net.me())) + '가 ' + (k ? '🟠 주황' : '🔵 파란') + ' 문을 놓았어요!', 2); }
      }
      for (const g of gates.slice()) if (!gs.has(g.id)) dropGate(g, true);
      gatePaid = {}; for (const g of gates) { gatePaid.all = 1; gatePaid[g.w] = 1; }
    }
    // 🪂 보급 상자: 방장이 보낸 그대로
    if ('k' in d) {
      const k = d.k, at = crate ? [crate.x, crate.gy, crate.z] : [W.SX / 2, 12, W.SZ / 2];
      if (Array.isArray(k)) { if (!crate || crate.id !== k[0]) addCrate(k[0], +k[1], +k[2], +k[3]); else if (Math.abs(crate.fall - k[3]) > 0.6) crate.fall = +k[3]; }
      else if (crate) { const c = crate; const took = Array.isArray(d.kl) && d.kl[0] === c.id; dropCrate(took); }
      if (Array.isArray(d.kl) && d.kl[0] !== crShown) { if (crShown === -1) crShown = d.kl[0]; else crateNews({ id: d.kl[0], side: d.kl[1], by: d.kl[2] || '' }, at[0], at[1], at[2]); }
      if (crShown === -1) crShown = 0;
    }
    if (S[1].hp <= 0) finish('win'); else if (S[0].hp <= 0) finish('lose');
  }
  // 방장 기기: 형제가 보낸 명령을 대신 해 줘요
  function coopCmd(d, from) {
    if (!host || seenQ(from + d.q)) return;
    const w = wOf(from);
    if (d.c === 'make' && UT[d.t | 0]) Wr.make(w, d.t | 0);
    else if (d.c === 'up' && UP[d.k]) Wr.upgrade(w, d.k);
    else if (d.c === 'merge') mergeStart(w);
    else if (d.c === 'br' && S[w]) S[w].br = d.b ? 1 : 0; // 🏞 건널 다리
    else if (d.c === 'turtle') ttStart(w);
    else if (d.c === 'rd' || d.c === 'stomp') {
      const u = units.find(v => v.id === d.id && v.w === w && v.T.big); if (!u || ended) return;
      if (d.c === 'stomp') stomp(u, 1);
      else if (d.off) u.rd = null;
      else { let x = +d.x || 0, z = +d.z || 0; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } u.rd = { x, z, yaw: +d.y || 0, at: performance.now() }; }
    }
    else if (d.c === 'ord' && ORD[d.o]) {
      if (d.o === 'flag') { const x = +d.x, z = +d.z; if (!Number.isFinite(x) || !Number.isFinite(z)) return; S[w].flag = { x: Math.max(3, Math.min(W.SX - 4, x)), z: Math.max(3, Math.min(W.SZ - 4, z)) }; flags[w] = S[w].flag; }
      Wr.order(w, d.o);
    }
    else if (d.c === 'hit') { for (const [id, dmg] of d.h || []) { const u = units.find(v => v.id === id && v.side === 1); if (u) hurt(u, Math.min(40, +dmg || 0), w); } }
    else if (d.c === 'reset') { reset(true); G.toast(G.Net.name(from) + '가 새 전쟁을 시작했어요!'); }
    else if (d.c === 'fence') {
      const x = Math.round((+d.x || 0) * 2) / 2, z = Math.round(+d.z || 0), c = castleC(0), s = S[w];
      if (x - c.x > 6 && x < W.SX / 2 - 9 && z >= 4 && z <= W.SZ - 5 && s.coins >= FEN.cost && fences.length < FEN.max * 2) { s.coins -= FEN.cost; addFence(x, z, 0); G.toastOnce('fenby', '🪵 ' + G.Net.name(from) + '가 울타리를 세웠어요!', 2); }
    }
    else if (d.c === 'tower') {
      const x0 = d.x | 0, z0 = d.z | 0, c = castleC(0), s = S[w], base = W.topSolid(x0, z0) + 1;
      const free = towerCells(x0, z0, base).every(([x, y, z]) => y < W.SY && !W.get(x, y, z));
      if (free && x0 + 0.5 - c.x > 7 && x0 + 0.5 < W.SX / 2 - 10 && z0 >= 4 && z0 <= W.SZ - 5 && s.coins >= TOW.cost && towers.filter(t => t.w === w).length < TOW.max) { s.coins -= TOW.cost; makeTower(tid++, x0, z0, 0, w); G.toastOnce('towby', '🏹 ' + G.Net.name(from) + '가 궁수탑을 세웠어요!', 2); }
    }
    else if (d.c === 'gate') {
      const k = d.k === 1 ? 1 : 0, x = +d.x, z = +d.z, c = castleC(0), ec = castleC(1), h = hillC();
      if (!Number.isFinite(x) || !Number.isFinite(z) || z < 4 || z > W.SZ - 5 || x - c.x < 6 || Math.hypot(x - ec.x, z - ec.z) <= 12 || Math.hypot(x - h.x, z - h.z) <= 5 || (k === 0 && x >= W.SX / 2)) return;
      gatePlace(w, k, x, z, d.a === 'move' ? 'move' : 'new', from);
    }
    else if (d.c === 'crate') { if (crate && crate.id === d.id && crate.fall <= 0 && !ended) pickCrate(0, w, from); }
    else if (d.c === 'fix') { if (applyFix(0)) { const c = castleC(0); if (G.FX && G.FX.pop) G.FX.pop(c.x, W.topSolid(Math.floor(c.x), Math.floor(c.z)) + 1.5, c.z, 0xffd23f, 16, 3); G.toastOnce('fixby', '🔨 ' + G.Net.name(from) + '가 우리 성을 고쳤어요! +' + FIX.hp, 2); } }
  }
  function coopTick(dt) {
    const now = performance.now();
    if (!host && (G.Net.off || (now - hostSeen > 3500 && now - coopT0 > 3000))) {
      host = true;
      const took = units.length > 0;
      for (const u of units) { u.remote = false; u.x = u.tx; u.z = u.tz; }
      if (took) G.toast(G.Net.name(G.Net.other(G.Net.me())) + '가 나가서 내가 이어서 해요');
    }
    sendT -= dt; if (sendT > 0) return; sendT = 0.2;
    if (host) {
      if (G.Net.off) return;
      G.Net.pub('coop/st/' + G.Net.me(), {
        m: mid, rv: riv ? 1 : 0, h: [Math.round(S[0].hp), Math.round(S[1].hp)],
        s: S.map(s => [Math.floor(s.coins), s.lv.mine, s.lv.weapon, s.lv.armor, s.lv.age, s.order]),
        u: units.map(u => [u.id, u.t, +u.x.toFixed(1), +u.z.toFixed(1), Math.round(u.hp), u.maxhp, u.swing > 0.2 ? 1 : 0, u.w, u.king ? 1 : u.mini ? 2 : 0, u.stun > 0 ? 1 : u.kb ? 2 : 0, u.sn | 0, u.tt > 0 ? 1 : 0, u.bn | 0]),
        mg: gone.map(a => a[0]),
        f: fences.map(f => [f.id, f.x, f.z, Math.round(f.hp), +f.t.toFixed(1)]),
        tw: towers.map(t => [t.id, t.x0, t.z0, Math.round(t.hp), t.w]),
        gt: gates.map(g => [g.id, g.k, g.x, g.z, g.w]),
        k: crate ? [crate.id, +crate.x.toFixed(1), +crate.z.toFixed(1), +crate.fall.toFixed(1)] : 0,
        kl: crLast ? [crLast.id, crLast.side, crLast.by || ''] : 0
      }, false);
    } else if (hitQ.h.length) { coopSend({ c: 'hit', h: hitQ.h }); hitQ = { h: [], c: 0 }; }
  }
  Wr.coopInfo = () => {
    if (!coop) return '';
    const o = G.Net.name(G.Net.other(G.Net.me())), duo = G.Net.peerOnline(G.Net.other(G.Net.me()));
    if (G.Net.off) return '혼자 연합군 (함께하기는 GitHub 주소에서만 돼요)';
    if (!host) return o + '와 연합군! · 내 병사는 ' + (myW === 2 ? '초록' : '파랑');
    return duo ? o + '와 연합군! · 내 병사는 ' + (myW === 2 ? '초록' : '파랑') + ' · 컴퓨터가 1.5배 세요' : o + '가 전쟁 세상 → 형제 연합군으로 들어오길 기다리는 중 (혼자서도 할 수 있어요)';
  };

  // ---------- 매 프레임 ----------
  Wr.update = function (dt, time) {
    if (!Wr.on || !S.length) return;
    flagTick(dt, time);
    if (fixCd > 0) fixCd = Math.max(0, fixCd - dt);
    if (coop) coopTick(dt);
    fenceTick(dt);
    towerTick(dt, !ended && (host || !coop));
    gateTick(dt, time);
    if (merging.length || gone.length) mergeTick(dt);
    rideTick(dt);
    hillTick(dt, time);
    melonTick(dt, time);
    ttTick(dt, time);
    crateTick(dt, time);
    if (coop && !host) { /* 방장이 계산해요 */ }
    else if (coop && !ended) {
      const duo = G.Net.peerOnline(G.Net.other(G.Net.me()));
      hillPay(dt, duo);
      for (const w of [0, 1, 2]) if (w === 1 || w === myW || duo) S[w].coins += (4 + 3 * S[w].lv.mine) * dt * (w === 1 ? 0.9 * (duo ? 1.5 : 1) : 1);
      ai(dt);
      for (const u of units.slice()) if (!u.remote && units.includes(u)) stepUnit(u, dt);
      castleDefense(0, dt); castleDefense(1, dt);
    } else if (!ended) {
      hillPay(dt, false);
      for (const side of pvp ? [me] : [0, 1]) S[side].coins += (4 + 3 * S[side].lv.mine) * dt * (side === foe ? 0.9 : 1);
      if (!pvp) ai(dt);
      for (const u of units.slice()) if (!u.remote && units.includes(u)) stepUnit(u, dt);
      castleDefense(me, dt); if (!pvp) castleDefense(foe, dt);
    }
    for (const u of units) {
      if (u.remote) { const k = Math.min(1, dt * 6), dx = u.tx - u.x, dz = u.tz - u.z; u.walk = Math.hypot(dx, dz) > 0.05; if (u.walk) u.face = Math.atan2(dx, dz); u.x += dx * k; u.z += dz * k; const gy = groundAt(u.x, u.z); if (gy > u.y + 0.4) u.jump = 0.6; else u.jump *= 0.8; u.y += (gy - u.y) * k; }
      u.g.position.set(u.x, u.y + (u.jump || 0), u.z);
      animate(u, dt, time);
      if (u.swing > 0) u.swing -= dt;
      u.fg.scale.x = Math.max(0.01, u.hp / u.maxhp);
      if (u.flash > 0) { u.flash -= dt; u.body.visible = Math.floor(u.flash * 40) % 2 === 0; } else u.body.visible = true;
    }
    tickCorpses(dt);
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt / 0.35;
      if (s.t >= 1 && s.bo) ttBounce(s.bo, s);
      if (s.t >= 1) { G.scene.remove(s.o); shots.splice(i, 1); if (s.kind === 2 && G.FX && G.FX.pop) G.FX.pop(s.tx, s.ty, s.tz, 0xc39bff, 14); continue; }
      const at = t => [s.sx + (s.tx - s.sx) * t, s.sy + (s.ty - s.sy) * t + Math.sin(t * Math.PI) * 1.2, s.sz + (s.tz - s.sz) * t];
      const p = at(s.t), q = at(Math.min(1, s.t + 0.05));
      s.o.position.set(p[0], p[1], p[2]); s.o.lookAt(q[0], q[1], q[2]);
      if (s.kind === 2) { s.o.rotation.z = s.t * 12; if (G.FX && G.FX.pop) G.FX.pop(p[0], p[1], p[2], 0xd9b8ff, 1, 0.4); }
    }
    if (pvp) {
      sendT -= dt;
      if (sendT <= 0) {
        sendT = 0.2;
        G.Net.pub('war/' + G.Net.me(), { c: S[me].hp, o: S[me].order, a: S[me].lv.age, rv: riv ? 1 : 0, u: units.filter(u => u.side === me).map(u => [u.id, u.t, +u.x.toFixed(1), +u.z.toFixed(1), Math.round(u.hp), u.maxhp, u.swing > 0.2 ? 1 : 0]) }, false);
        if (hitQ.h.length || hitQ.c) { G.Net.pub('warhit/' + G.Net.other(G.Net.me()), { h: hitQ.h, c: hitQ.c }, false); hitQ = { h: [], c: 0 }; }
      }
    }
  };
  // ---------- 🚩 "여기 모여!" 작전 깃발 (J12/16-3) ----------
  // [🚩 깃발] → 걸어 다닐 땐 바라보는 땅에, [도시 보기]에선 다음에 톡 누른 땅에 내 깃발이 꽂혀요. 내 병사들이 깃발 둘레로 모여요.
  // 한 사람 깃발 하나 — 다시 꽂으면 옮겨지고, 다른 명령(돌격·전진·후퇴·언덕)을 누르면 깃발이 사라져요.
  // 연합군: 형제 화면에도 내 색 깃발이 보여요(신호 'wflag'). 깃발 색은 내 병사 색(파랑·초록), 컴퓨터랑·형제 대결은 내 편 색.
  const flags = {}; let flagArm = false;
  Wr.flagArm = () => flagArm;
  Wr.armFlag = on => { flagArm = !!on; };
  Wr.flagOf = w => flags[w ?? myW] || null;
  function flagSend(f) { if (coop && !G.Net.off) G.Net.pub('wflag/' + G.Net.me(), { from: G.Net.me(), w: myW, on: f ? 1 : 0, x: f ? +f.x.toFixed(1) : 0, z: f ? +f.z.toFixed(1) : 0 }, false); }
  Wr.setFlag = function (x, z) {
    flagArm = false;
    if (ended || notReady(myW)) return false;
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    const f = { x: Math.max(3, Math.min(W.SX - 4, x)), z: Math.max(3, Math.min(W.SZ - 4, z)) };
    const moved = !!flags[myW];
    S[myW].flag = f; flags[myW] = f; S[myW].order = 'flag';
    if (coop && !host) coopSend({ c: 'ord', o: 'flag', x: f.x, z: f.z });
    flagSend(f);
    flagPop = { w: myW, t: 0 };
    G.Snd && G.Snd.hill && G.Snd.hill();
    if (G.FX && G.FX.pop) G.FX.pop(f.x, groundAt(f.x, f.z) + 1.5, f.z, SIDE_COL[myW], 14, 2.2);
    G.toast(moved ? '🚩 깃발을 옮겼어요! 내 병사들이 새 깃발로 가요' : '🚩 여기 모여! 내 병사들이 깃발로 우르르' + (coop ? ' · ' + G.Net.name(G.Net.other(G.Net.me())) + ' 화면에도 내 깃발이 보여요' : ''));
    return true;
  };
  G.Net.on('wflag/', 'wflag/+', d => {
    if (!coop || !d || d.from === G.Net.me() || (d.from !== 'jh' && d.from !== 'jy')) return;
    const w = d.w === 2 ? 2 : 0; if (w === myW) return;
    if (d.on && Number.isFinite(+d.x) && Number.isFinite(+d.z)) { const had = flags[w]; flags[w] = { x: +d.x, z: +d.z }; if (!had) G.toastOnce('wflag', '🚩 ' + G.Net.name(d.from) + '가 깃발을 꽂았어요! 나는 다른 곳을 맡아 볼까요?', 6); }
    else delete flags[w];
  });
  // 깃발 그림: 나무 기둥 + 펄럭이는 천 + 땅 위 빛 고리 + 이름표
  const flagG = []; let flagPop = null;
  function flagMesh(w) {
    const g = new THREE.Group(), col = SIDE_COL[w];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 6), new THREE.MeshLambertMaterial({ color: 0x6b4423 })); pole.position.y = 2.1; g.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffd23f })); knob.position.y = 4.25; g.add(knob);
    const cg = new THREE.PlaneGeometry(1.5, 0.95, 6, 1); cg.translate(0.75, 0, 0);
    const cloth = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })); cloth.position.y = 3.65; g.add(cloth);
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.2, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); star.position.set(0.7, 3.65, 0.01); g.add(star);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.9, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    g.userData = { cloth, star, ring, base: cg.attributes.position.array.slice(), label: null, lc: c };
    G.scene.add(g); return g;
  }
  function flagLabel(g, w, text) {
    const u = g.userData; if (u.text === text) return; u.text = text;
    const x = u.lc.getContext('2d'); x.clearRect(0, 0, 256, 64);
    x.fillStyle = '#' + SIDE_COL[w].toString(16).padStart(6, '0'); x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 48, 20) : x.rect(8, 8, 240, 48); x.fill();
    x.font = '30px Jua, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
    if (!u.label) { u.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(u.lc), depthTest: false, fog: false })); u.label.scale.set(3.4, 0.85, 1); u.label.position.y = 5.1; u.label.renderOrder = 11; g.add(u.label); }
    else u.label.material.map.needsUpdate = true;
  }
  function flagTick(dt, time) {
    if (flagPop) flagPop.t += dt;
    for (const w of [0, 1, 2]) {
      const f = flags[w], show = !!f && (w === myW || coop) && !(w === myW && S[myW] && S[myW].order !== 'flag');
      if (!show) { if (flagG[w]) flagG[w].visible = false; continue; }
      const g = flagG[w] || (flagG[w] = flagMesh(w)), u = g.userData;
      g.visible = true; g.position.set(f.x, groundAt(f.x, f.z), f.z);
      flagLabel(g, w, w === myW ? (coop ? '🚩 내 깃발' : '🚩 여기 모여!') : '🚩 ' + G.Net.name(w === 2 ? 'jy' : 'jh'));
      // 천 펄럭펄럭
      const p = u.cloth.geometry.attributes.position, b = u.base;
      for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.array[i * 3 + 2] = Math.sin(x * 3 - time * 6 + w) * 0.12 * x; }
      p.needsUpdate = true;
      u.star.position.z = Math.sin(0.7 * 3 - time * 6 + w) * 0.12 * 0.7 + 0.01;
      const pop = flagPop && flagPop.w === w && flagPop.t < 0.5 ? 1 + Math.sin(flagPop.t / 0.5 * Math.PI) * 0.35 : 1;
      g.scale.setScalar(pop);
      u.ring.material.opacity = 0.35 + Math.abs(Math.sin(time * 2.5)) * 0.3; u.ring.rotation.z = time * 0.4;
    }
  }
  Wr.counts = () => [units.filter(u => u.side === 0).length, units.filter(u => u.side === 1).length];
  Wr.myCount = () => units.filter(u => u.w === myW).length;
})(window.G);
