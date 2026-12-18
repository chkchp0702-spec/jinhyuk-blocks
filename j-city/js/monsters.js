// 블록 왕국 — 밤 몬스터, 경비탑 화살, 번개 기술, 터지는 효과
(function (G) {
  const W = G.W, DEFS = G.DEFS, C = G.City, P = G.P;
  const M = G.Mon = { list: [], arrows: [], puffs: [], left: 0, spawnT: 0, kills: 0, spawned: 0 };
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  // (눈·빛 재질은 아래 VFACE·VGLOW 로 합쳤어요)
  // 말랑한 젤리 슬라임: 살짝 비치고 윗부분에 반짝 빛 (재질 하나를 모두 같이 써요)
  const jc = document.createElement('canvas'); jc.width = jc.height = 32;
  { const x = jc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 32);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e4e4e4'); g.addColorStop(1, '#b8b8b8'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    x.fillStyle = 'rgba(255,255,255,0.95)'; x.fillRect(4, 4, 8, 4); x.fillRect(4, 8, 4, 4); x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillRect(14, 4, 3, 3); }
  const jT = new THREE.CanvasTexture(jc); jT.magFilter = THREE.NearestFilter;
  const JELLY = new THREE.MeshLambertMaterial({ color: 0x55d36b, map: jT, transparent: true, opacity: 0.84, emissive: 0x0d3a14 });
  const KJELLY = new THREE.MeshLambertMaterial({ color: 0x3fc25a, map: jT, transparent: true, opacity: 0.88, emissive: 0x0b3312 });
  // ---------- 몬스터 모양 (12/10 새로): 부위를 한 덩어리로 합쳐 그리기 호출을 줄이고, 모양은 그대로 한 번만 만들어 모두 같이 써요 ----------
  const _mm = new THREE.Matrix4(), _me = new THREE.Euler(), _mc = new THREE.Color(), GC = {};
  function mg(key, list) { // [가로, 높이, 깊이, 색, x, y, z, 기울기x, y, z]
    if (GC[key]) return GC[key];
    const pos = [], nor = [], col = [];
    for (const b of list) {
      const g = new THREE.BoxGeometry(b[0], b[1], b[2]).toNonIndexed();
      _mm.makeRotationFromEuler(_me.set(b[7] || 0, b[8] || 0, b[9] || 0)); _mm.setPosition(b[4], b[5], b[6]); g.applyMatrix4(_mm);
      _mc.setHex(b[3]);
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(_mc.r, _mc.g, _mc.b);
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    return (GC[key] = geo);
  }
  const VBODY = new THREE.MeshLambertMaterial({ vertexColors: true });
  const VFACE = new THREE.MeshBasicMaterial({ vertexColors: true });
  const VGLOW = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const mesh = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x || 0, y || 0, z || 0); return o; };
  const WH = 0xffffff, BK = 0x141414;
  // 슬라임: 말랑 젤리 속에 알맹이가 비치고, 반짝이는 큰 눈·볼·장난꾸러기 입
  function slimeMake() {
    const g = new THREE.Group();
    g.add(mesh(mg('slimeIn', [
      [0.42, 0.36, 0.42, 0x2f9a45, 0, 0.3, -0.04], [0.16, 0.14, 0.16, 0x9dffb0, 0.1, 0.36, 0.06], // 속 알맹이
      [0.22, 0.25, 0.04, WH, -0.2, 0.53, 0.455], [0.22, 0.25, 0.04, WH, 0.2, 0.53, 0.455], // 흰자
      [0.12, 0.16, 0.03, BK, -0.17, 0.51, 0.475], [0.12, 0.16, 0.03, BK, 0.17, 0.51, 0.475], // 눈동자
      [0.05, 0.05, 0.02, WH, -0.14, 0.56, 0.49], [0.05, 0.05, 0.02, WH, 0.2, 0.56, 0.49], // 눈 반짝
      [0.2, 0.05, 0.03, 0x1b4d22, 0, 0.29, 0.462], [0.05, 0.05, 0.02, WH, 0.05, 0.26, 0.47], // 입·뻐드렁니
      [0.1, 0.05, 0.02, 0xff8fa0, -0.33, 0.39, 0.458], [0.1, 0.05, 0.02, 0xff8fa0, 0.33, 0.39, 0.458] // 볼
    ]), VFACE));
    const body = mesh(SLIMEG, JELLY, 0, 0.4, 0); body.renderOrder = 2; g.add(body);
    return g;
  }
  const SLIMEG = new THREE.BoxGeometry(0.9, 0.8, 0.9);
  // 박쥐: 뾰족 귀(속은 분홍)·작은 송곳니·배·발, 뼈대가 있는 날개막, 빨간 눈동자가 빛나는 노란 눈
  const BATC = 0x5b4a7a, BATD = 0x3e3158, BATL = 0x8d7bb0;
  function wingList(s) { return [[0.26, 0.04, 0.36, BATC, -0.13 * s, 0, 0], [0.24, 0.035, 0.3, BATL, -0.37 * s, 0, -0.03], [0.18, 0.03, 0.2, BATC, -0.57 * s, 0, -0.06], [0.64, 0.06, 0.05, BATD, -0.32 * s, 0.02, 0.16], [0.05, 0.05, 0.3, BATD, -0.46 * s, 0.02, 0.02], [0.08, 0.06, 0.08, BATD, -0.66 * s, 0.02, 0.17]]; }
  function batMake() {
    const g = new THREE.Group();
    g.add(mesh(mg('batB', [
      [0.45, 0.4, 0.4, BATC, 0, 0, 0], [0.3, 0.24, 0.02, BATL, 0, -0.05, 0.205],
      [0.11, 0.2, 0.08, BATC, -0.14, 0.28, 0, 0, 0, 0.25], [0.11, 0.2, 0.08, BATC, 0.14, 0.28, 0, 0, 0, -0.25],
      [0.05, 0.11, 0.02, 0xff9ab0, -0.14, 0.27, 0.045, 0, 0, 0.25], [0.05, 0.11, 0.02, 0xff9ab0, 0.14, 0.27, 0.045, 0, 0, -0.25],
      [0.12, 0.07, 0.03, 0x2a2238, 0, -0.08, 0.205], [0.035, 0.07, 0.02, WH, -0.04, -0.13, 0.215], [0.035, 0.07, 0.02, WH, 0.04, -0.13, 0.215],
      [0.06, 0.09, 0.06, BATD, -0.1, -0.24, 0], [0.06, 0.09, 0.06, BATD, 0.1, -0.24, 0]
    ]), VBODY));
    g.add(mesh(mg('batE', [[0.12, 0.12, 0.03, 0xffe066, -0.1, 0.07, 0.205], [0.12, 0.12, 0.03, 0xffe066, 0.1, 0.07, 0.205], [0.05, 0.08, 0.02, 0xff3030, -0.1, 0.07, 0.222], [0.05, 0.08, 0.02, 0xff3030, 0.1, 0.07, 0.222]]), VGLOW));
    const a = mesh(mg('batWL', wingList(1)), VBODY, -0.22, 0.02, 0), b = mesh(mg('batWR', wingList(-1)), VBODY, 0.22, 0.02, 0);
    g.add(a, b); g.userData.wings = [a, b]; return g;
  }
  // 골렘: 이끼 낀 바위 몸·금 간 무늬·눈썹 바위, 가슴에 빛나는 수정 심장, 쿵쿵 팔다리 흔들며 걸어요
  const GR = 0x7f8c8d, GR2 = 0x8e9b9d, GRD = 0x5f6b6c, MOSS = 0x4f8f3a, MOSS2 = 0x6db34a, CRK = 0x4a5455;
  function golemMake() {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(mesh(mg('golB', [
      [1.1, 1.1, 0.7, GR, 0, 1.2, 0], [0.7, 0.6, 0.6, GR2, 0, 2.05, 0],
      [0.78, 0.13, 0.14, GRD, 0, 2.22, 0.29], [0.13, 0.24, 0.12, GRD, 0, 2.0, 0.33], [0.36, 0.06, 0.04, CRK, 0, 1.86, 0.31],
      [0.6, 0.09, 0.46, MOSS, 0.02, 2.38, -0.02], [0.2, 0.12, 0.2, MOSS2, -0.18, 2.43, 0.05], [0.12, 0.1, 0.12, 0xff7eb6, 0.2, 2.45, -0.05], // 머리 이끼와 작은 꽃
      [0.5, 0.1, 0.72, MOSS, -0.32, 1.79, 0], [0.34, 0.1, 0.5, MOSS2, 0.36, 1.79, -0.06], [0.16, 0.3, 0.04, MOSS, -0.42, 1.6, 0.36],
      [0.05, 0.42, 0.02, CRK, 0.32, 1.02, 0.355, 0, 0, 0.3], [0.05, 0.22, 0.02, CRK, 0.4, 0.82, 0.355, 0, 0, -0.5], [0.04, 0.3, 0.02, CRK, -0.3, 1.3, 0.355, 0, 0, -0.4],
      [0.24, 0.22, 0.12, GRD, -0.32, 0.86, 0.37], [0.2, 0.16, 0.1, GR2, 0.28, 1.5, 0.37], [1.14, 0.14, 0.74, 0x6b5a3a, 0, 0.72, 0], // 바위 혹·덩굴 허리띠
      [0.08, 0.4, 0.04, MOSS, 0.12, 0.62, 0.38], [0.08, 0.3, 0.04, MOSS2, -0.2, 0.6, 0.38]
    ]), VBODY));
    body.add(mesh(mg('golE', [[0.15, 0.1, 0.05, 0xffe066, -0.15, 2.1, 0.31], [0.15, 0.1, 0.05, 0xffe066, 0.15, 2.1, 0.31], [0.24, 0.3, 0.06, 0x4ff0ff, 0, 1.34, 0.37, 0, 0, 0.785], [0.12, 0.14, 0.07, 0xd8ffff, 0, 1.34, 0.39, 0, 0, 0.785], [0.08, 0.08, 0.05, 0x4ff0ff, 0.3, 1.12, 0.37], [0.06, 0.06, 0.05, 0x4ff0ff, -0.24, 1.56, 0.37]]), VGLOW));
    const armL = [[0.35, 1.0, 0.35, GR, 0, -0.45, 0], [0.44, 0.34, 0.44, GRD, 0, -1.02, 0], [0.38, 0.1, 0.38, MOSS, 0, 0.02, 0], [0.04, 0.3, 0.02, CRK, 0.06, -0.5, 0.18, 0, 0, 0.3]];
    const legL = [[0.4, 0.62, 0.4, GR, 0, -0.3, 0], [0.48, 0.14, 0.54, GRD, 0, -0.63, 0.04], [0.1, 0.1, 0.06, MOSS2, 0.1, -0.5, 0.21]];
    const arms = [mesh(mg('golA', armL), VBODY, -0.75, 1.6, 0), mesh(mg('golA', armL), VBODY, 0.75, 1.6, 0)];
    const legs = [mesh(mg('golL', legL), VBODY, -0.3, 0.7, 0), mesh(mg('golL', legL), VBODY, 0.3, 0.7, 0)];
    body.add(...arms); g.add(...legs);
    Object.assign(g.userData, { arms, legs, body }); return g;
  }
  const TYPES = {
    slime: { hp: 3, spd: 2.1, r: 0.5, coin: 2, make: slimeMake },
    bat: { hp: 2, spd: 3.3, r: 0.45, coin: 2, fly: true, make: batMake },
    golem: { hp: 8, spd: 1.35, r: 0.8, coin: 6, smash: true, make: golemMake }
  };
  // 왕 슬라임: 커다랗고 금 왕관을 썼어요. 때리면 작은 슬라임으로 쪼개져요 (최대 6마리)
  const GOLDC = 0xf2c230, GOLDD = 0xc99a1a;
  TYPES.king = { hp: 24, spd: 1.25, r: 1.3, coin: 40, king: true, make() {
    const g = new THREE.Group(), L = [
      [1.2, 1.0, 1.2, 0x2a8c40, 0, 0.9, -0.1], [0.4, 0.34, 0.4, 0xa8ffbc, 0.3, 1.1, 0.2], // 속 알맹이
      [1.9, 1.5, 0.1, 0x7be08c, 0, 1.25, 1.31],
      [0.5, 0.5, 0.06, WH, -0.55, 1.5, 1.37], [0.5, 0.5, 0.06, WH, 0.55, 1.5, 1.37], [0.28, 0.34, 0.06, BK, -0.5, 1.46, 1.41], [0.28, 0.34, 0.06, BK, 0.5, 1.46, 1.41],
      [0.1, 0.1, 0.04, WH, -0.44, 1.56, 1.45], [0.1, 0.1, 0.04, WH, 0.56, 1.56, 1.45],
      [0.56, 0.1, 0.06, 0x1b4d22, -0.55, 1.86, 1.38, 0, 0, -0.25], [0.56, 0.1, 0.06, 0x1b4d22, 0.55, 1.86, 1.38, 0, 0, 0.25], // 눈썹
      [0.8, 0.2, 0.06, 0x1b4d22, 0, 0.95, 1.37], [0.12, 0.12, 0.04, WH, -0.2, 0.88, 1.41], [0.12, 0.12, 0.04, WH, 0.2, 0.88, 1.41],
      [0.26, 0.12, 0.04, 0xff8fa0, -0.82, 1.15, 1.37], [0.26, 0.12, 0.04, 0xff8fa0, 0.82, 1.15, 1.37],
      [1.5, 0.3, 1.5, GOLDC, 0, 2.35, 0], [1.56, 0.08, 1.56, GOLDD, 0, 2.22, 0]
    ];
    for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6], [0, 0.66], [0, -0.66], [-0.66, 0], [0.66, 0]]) L.push([0.26, 0.36, 0.26, GOLDC, x, 2.66, z], [0.12, 0.12, 0.12, 0xfff3b0, x, 2.9, z]);
    L.push([0.24, 0.24, 0.06, 0xff4d6d, 0, 2.38, 0.77], [0.1, 0.1, 0.04, 0xffc2cf, -0.04, 2.42, 0.8], [0.18, 0.18, 0.06, 0x4da6ff, -0.45, 2.38, 0.77], [0.18, 0.18, 0.06, 0x4dff8a, 0.45, 2.38, 0.77]);
    g.add(mesh(mg('king', L), VBODY));
    const body = mesh(KINGG, KJELLY, 0, 1.1, 0); body.renderOrder = 2; g.add(body);
    return g; } };
  const KINGG = new THREE.BoxGeometry(2.6, 2.2, 2.6);
  TYPES.mini = { hp: 1, spd: 2.5, r: 0.32, coin: 1, make() { const g = TYPES.slime.make(); g.userData.sc = 0.55; return g; } };
  M.king = null; M.kingWait = 0; M.remote = {};
  M.startNight = function () {
    M.left = Math.min(30, 3 + C.day * 2 + C.stage * 2); M.spawned = 0; M.spawnT = 2;
    M.kingWait = C.day % 5 === 0 ? 4 : 0;
    if (M.kingWait) G.toast('오늘은 5일째 밤! 커다란 왕 슬라임이 와요');
  };
  function spawnAt(t, x, z, y) {
    const T = TYPES[t], g = T.make();
    if (y == null) y = W.topSolid(x | 0, z | 0) + 1 + (T.fly ? 3 : 0);
    g.position.set(x, y, z); G.scene.add(g);
    const m = { t, T, g, x, y, z, hp: T.hp, atk: 0, steals: 0, blockT: 0, side: Math.random() < 0.5 ? 1 : -1, flash: 0, ph: Math.random() * 6, sc: g.userData.sc || 1 };
    M.list.push(m); return m;
  }
  // 내 마을 둘레 멀리서 나타나요
  function edge() {
    const h = G.home, an = Math.random() * Math.PI * 2, rr = 42 + Math.random() * 14;
    return { x: Math.max(1.5, Math.min(W.SX - 1.5, h.x + Math.cos(an) * rr)), z: Math.max(1.5, Math.min(W.SZ - 1.5, h.z + Math.sin(an) * rr)) };
  }
  function spawn() {
    let t = 'slime';
    const r = Math.random();
    if ((C.stage >= 2 || C.day >= 4) && r < 0.22) t = 'golem'; else if ((C.stage >= 1 || C.day >= 3) && r < 0.5) t = 'bat';
    const e = edge(); spawnAt(t, e.x, e.z);
    M.spawned++;
  }
  // 형제가 들어와 있으면 체력 24, 혼자면 절반(12)
  function spawnKing() {
    const e = edge(), m = spawnAt('king', e.x, e.z);
    const duo = G.Net.peerOnline(G.Net.other(G.Net.me()));
    m.hp = m.max = duo ? 24 : 12; m.splits = 0; m.helpers = {}; m.helpers[G.Net.me()] = 1;
    M.king = m; bossT = 0;
    G.toast('👑 왕 슬라임이 나타났어요! 때리면 작은 슬라임으로 쪼개져요' + (duo ? ' · ' + G.Net.name(G.Net.other(G.Net.me())) + '와 같이 물리쳐요!' : ''));
  }
  let bossT = 0, bq = {};
  const bossSend = o => G.Net.pub('boss/' + G.Net.me(), o, false);
  const puffGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  function puff(x, y, z, color, n) {
    const m = new THREE.MeshLambertMaterial({ color });
    for (let i = 0; i < (n || 8); i++) {
      const o = new THREE.Mesh(puffGeo, m); o.position.set(x, y, z); G.scene.add(o);
      M.puffs.push({ o, m, vx: (Math.random() - .5) * 5, vy: 2 + Math.random() * 4, vz: (Math.random() - .5) * 5, t: 0.6 });
    }
  }
  M.puff = puff;
  // 부서진 조각 움직이기 — 어느 세계에서든 매 프레임 (예전엔 왕국에서만 움직여서 다른 세계에선 하얀 조각이 떠 있었어요)
  M.tickPuffs = function (dt) {
    for (let i = M.puffs.length - 1; i >= 0; i--) {
      const p = M.puffs[i]; p.t -= dt; p.vy -= 12 * dt;
      p.o.position.x += p.vx * dt; p.o.position.y += p.vy * dt; p.o.position.z += p.vz * dt;
      p.o.scale.setScalar(Math.max(0.01, p.t / 0.6));
      if (p.t <= 0) { G.scene.remove(p.o); M.puffs.splice(i, 1); if (!M.puffs.some(q => q.m === p.m)) p.m.dispose(); }
    }
  };
  function remove(m, reward) {
    G.scene.remove(m.g); M.list.splice(M.list.indexOf(m), 1);
    const green = m.t === 'slime' || m.t === 'mini' || m.t === 'king';
    puff(m.x, m.y + 0.6, m.z, green ? 0x55d36b : m.t === 'bat' ? 0x8a6fb5 : 0xb0b8bd, m.t === 'king' ? 24 : 8);
    if (G.FX) { G.FX.pop(m.x, m.y + 0.8, m.z, 0xffe066, m.t === 'king' ? 40 : 14, m.t === 'king' ? 7 : 4); G.FX.pop(m.x, m.y + 0.8, m.z, 0xffffff, 6, 3); } // 쓰러질 때 별이 팡!
    if (reward) { C.coins += m.T.coin; M.kills++; }
    if (m === M.king) {
      M.king = null;
      if (reward) {
        const helpers = Object.keys(m.helpers || {}), other = helpers.filter(w => w !== G.Net.me());
        G.FX.fireworks(m.x, m.y + 3, m.z, 10);
        G.Fun.giveCrown(other.length ? '👑 ' + G.Net.name(other[0]) + '와 같이 왕 슬라임을 물리쳤어요! 둘 다 금 왕관!' : '👑 왕 슬라임을 물리쳤어요! 금 왕관을 받았어요 (코인 +' + m.T.coin + ')');
        bossSend({ on: 0, win: 1, helpers });
      } else bossSend({ on: 0 });
    }
  }
  M.hit = function (m, dmg, by) {
    m.hp -= dmg; m.flash = 0.15;
    if (m === M.king && by) m.helpers[by] = 1;
    if (m.hp <= 0) { remove(m, true); if (m.t !== 'king') G.toast('몬스터를 물리쳤어요! 코인 +' + m.T.coin); return; }
    if (m === M.king && m.splits < 6) {
      m.splits++;
      const a = Math.random() * Math.PI * 2;
      spawnAt('mini', Math.max(1.5, Math.min(W.SX - 1.5, m.x + Math.cos(a) * 1.8)), Math.max(1.5, Math.min(W.SZ - 1.5, m.z + Math.sin(a) * 1.8)));
      G.toastOnce('split', '뿅! 작은 슬라임으로 쪼개졌어요 (왕 슬라임 체력 ' + Math.max(0, m.hp) + '/' + m.max + ')', 1.2);
    }
  };
  // 주인공 공격 (바라보는 방향 5칸 안)
  M.playerAttack = function (o, d) {
    let best = null, bt = 5;
    for (const m of M.list) {
      const cy = m.y + (m.t === 'golem' ? 1.2 : m.t === 'king' ? 1.1 : m.t === 'bat' ? 0 : 0.4);
      const ox = m.x - o.x, oy = cy - o.y, oz = m.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
      if (t < 0 || t > bt) continue;
      const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
      if (px * px + py * py + pz * pz < (m.T.r + 0.35) ** 2) { best = m; bt = t; }
    }
    if (!best) {
      // 친구 마을의 왕 슬라임 때리기 → 친구 기기에 알려줘요
      for (const w in M.remote) {
        const r = M.remote[w], ox = r.x - o.x, oy = r.y + 1.1 - o.y, oz = r.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
        if (t < 0 || t > 5) continue;
        const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
        if (px * px + py * py + pz * pz < 1.7 * 1.7) {
          G.Net.pub('bhit/' + w, { by: G.Net.me(), dmg: 1 + Math.floor(C.stage / 2) }, false);
          G.FX.pop(r.x, r.y + 1.2, r.z, 0x7be08c, 10);
          G.toastOnce('helpk', '좋아요! ' + G.Net.name(w) + ' 마을의 왕 슬라임을 때렸어요', 2);
          return true;
        }
      }
      return false;
    }
    const kx = best.x - P.x, kz = best.z - P.z, kl = Math.hypot(kx, kz) || 1;
    best.x += kx / kl * 0.8; best.z += kz / kl * 0.8;
    M.hit(best, 1 + Math.floor(C.stage / 2));
    return true;
  };
  M.lightning = function () {
    const n = M.list.length;
    for (const m of M.list.slice()) { if (m === M.king) M.hit(m, 6); else if (M.list.includes(m)) remove(m, true); }
    M.left = 0;
    return n;
  };
  M.endNight = function () {
    if (M.king) G.toast('아침이 되자 왕 슬라임이 도망갔어요. 5일 뒤에 또 와요!');
    while (M.list.length) remove(M.list[0], false); M.left = 0; M.kingWait = 0;
  };
  // 친구 마을 왕 슬라임 소식 (친구 기기가 계산하고 알려줘요)
  M.onBoss = function (d, rest) {
    const w = rest.split('/')[1]; if (!w || w === G.Net.me()) return;
    if ((d.q || 0) <= (bq['b' + w] || 0)) return; bq['b' + w] = d.q || 0;
    let r = M.remote[w];
    if (d.on) {
      if (!r) {
        const g = TYPES.king.make(); G.scene.add(g);
        r = M.remote[w] = { g, x: d.x, y: d.y, z: d.z, tx: d.x, ty: d.y, tz: d.z, ph: 0 };
        G.toastOnce('kb' + w, '👑 ' + G.Net.name(w) + ' 마을에 왕 슬라임이 왔어요! [메뉴 → 마을 구경 가기]로 도와줘요', 60);
      }
      r.tx = d.x; r.ty = d.y; r.tz = d.z; r.hp = d.hp; r.max = d.max; r.last = performance.now();
    } else {
      if (r) { G.scene.remove(r.g); delete M.remote[w]; }
      if (d.win && (d.helpers || []).includes(G.Net.me())) G.Fun.giveCrown('👑 ' + G.Net.name(w) + '와 같이 왕 슬라임을 물리쳤어요! 둘 다 금 왕관!');
    }
  };
  M.onBossHit = function (d, rest) {
    const owner = rest.split('/')[1]; if (owner !== G.Net.me() || !M.king || !d.by || d.by === owner) return;
    if ((d.q || 0) <= (bq['h' + d.by] || 0)) return; bq['h' + d.by] = d.q || 0;
    M.hit(M.king, Math.max(1, Math.min(3, d.dmg | 0)), d.by);
    G.toastOnce('helped', G.Net.name(d.by) + '가 왕 슬라임을 같이 때리고 있어요!', 4);
  };

  const arrowGeo = new THREE.BoxGeometry(0.08, 0.08, 0.7), arrowMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false });
  M.update = function (dt, cityView) {
    if (M.left > 0) { M.spawnT -= dt; if (M.spawnT <= 0) { spawn(); M.left--; M.spawnT = 1.4; } }
    for (const m of M.list.slice()) {
      // 목표: 가까운 주인공, 아니면 가까운 건물
      let tx = P.x, tz = P.z, tb = null;
      const pd = Math.hypot(P.x - m.x, P.z - m.z);
      if (pd > 10 || cityView) {
        let bd = 1e9;
        for (const b of C.blds) { const c = G.Bld.center(b), d = Math.hypot(c.x - m.x, c.z - m.z); if (d < bd) { bd = d; tb = b; tx = c.x; tz = c.z; } }
        if (!tb) { tx = P.x; tz = P.z; }
      }
      const dx = tx - m.x, dz = tz - m.z, dist = Math.hypot(dx, dz) || 1;
      const reach = tb ? Math.max(DEFS[tb.t].w, DEFS[tb.t].d) / 2 + 1.3 : 1.1;
      if (dist > reach) {
        let ux = dx / dist, uz = dz / dist;
        const step = m.T.spd * dt;
        if (m.T.fly) {
          m.x += ux * step; m.z += uz * step;
          const gy = W.topSolid(m.x | 0, m.z | 0) + (tb ? 3 : 2.6);
          m.y += ((pd < 3 && !tb ? P.y + 1.2 : gy) - m.y) * Math.min(1, dt * 2);
        } else {
          let moved = false;
          for (const [ax, az] of [[ux, uz], [-uz * m.side, ux * m.side], [uz * m.side, -ux * m.side]]) {
            const nx = m.x + ax * step, nz = m.z + az * step;
            const ng = W.topSolid(nx | 0, nz | 0) + 1;
            if (ng - m.y <= 1.05) { m.x = nx; m.z = nz; m.y = ng > m.y ? ng : Math.max(ng, m.y - 9 * dt); moved = true; break; }
          }
          if (!moved) {
            m.blockT += dt;
            if (m.blockT > 2) { m.side *= -1; m.blockT = 0; }
            if (m.T.smash && m.blockT > 1.2) {
              const bx = (m.x + ux) | 0, bz = (m.z + uz) | 0;
              for (let y = Math.floor(m.y); y < m.y + 3; y++) if (W.solid(bx, y, bz) && W.get(bx, y, bz) !== W.B.GOLD && !(G.isProtected && G.isProtected(bx, y, bz))) { W.setBlock(bx, y, bz, 0); puff(bx + .5, y + .5, bz + .5, G.tileColor ? G.tileColor(W.INFO[W.get(bx, y, bz) || 3].t[1]) : 0x999999, 4); break; }
              m.blockT = 0;
            }
          } else m.blockT = Math.max(0, m.blockT - dt);
        }
        m.g.rotation.y = Math.atan2(ux, uz);
      } else if (tb) {
        m.atk -= dt;
        if (m.atk <= 0) {
          m.atk = 2; const st = Math.min(3, Math.floor(C.coins));
          C.coins -= st; C.attackT = 20; m.steals++;
          G.toastOnce('atk', DEFS[tb.t].n + '이 공격받아요! 몬스터를 막아요', 6);
          if (m.steals >= 3 && m !== M.king) remove(m, false);
          continue;
        }
      }
      // 🔥 모닥불 둘레(6칸) 안으로는 못 들어와요 — 불가에 있는 주인공도 공격 못 해요
      if (G.Camp) G.Camp.repel(m);
      // 주인공 공격
      const d3 = Math.hypot(P.x - m.x, (P.y + 0.8) - (m.y + 0.5), P.z - m.z);
      if (!cityView && d3 < 1.2 + m.T.r * 0.5 && P.hurtT <= 0 && !(G.Piggy && G.Piggy.safe()) && !(G.Camp && G.Camp.safe(P.x, P.z))) { P.hurtT = 1; P.hp--; G.hurt(); }
      // 모양 움직임
      m.ph += dt * 8;
      if (m.t === 'slime' || m.t === 'mini' || m.t === 'king') { const s = Math.abs(Math.sin(m.t === 'king' ? m.ph * 0.5 : m.ph)), k = m.sc; m.g.scale.set((1 + (1 - s) * 0.15) * k, (0.8 + s * 0.3) * k, (1 + (1 - s) * 0.15) * k); }
      if (m.t === 'bat') { const a = Math.sin(m.ph * 2) * 0.7; m.g.userData.wings[0].rotation.z = a; m.g.userData.wings[1].rotation.z = -a; }
      if (m.t === 'golem') { // 쿵쿵 걷기: 움직일 때만 팔다리를 번갈아 흔들어요
        const u = m.g.userData, mv = Math.hypot(m.x - (m.lx ?? m.x), m.z - (m.lz ?? m.z)) > 0.004;
        m.wk = (m.wk || 0) + (mv ? dt * 5.5 : 0); m.wa = (m.wa || 0) + ((mv ? 1 : 0) - (m.wa || 0)) * Math.min(1, dt * 6);
        const s = Math.sin(m.wk) * 0.55 * m.wa;
        u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s; u.arms[0].rotation.x = -s * 0.8; u.arms[1].rotation.x = s * 0.8;
        u.body.rotation.z = Math.sin(m.wk) * 0.05 * m.wa; u.body.position.y = Math.abs(Math.cos(m.wk)) * 0.06 * m.wa;
        m.lx = m.x; m.lz = m.z;
      }
      if (m.flash > 0) { m.flash -= dt; m.g.visible = Math.floor(m.flash * 30) % 2 === 0; } else m.g.visible = true;
      m.g.position.set(m.x, m.y + (m.t === 'slime' || m.t === 'mini' ? Math.abs(Math.sin(m.ph)) * 0.3 * m.sc : 0), m.z);
    }
    // 왕 슬라임: 나타나기 · 친구에게 위치 알리기
    if (M.kingWait > 0) { M.kingWait -= dt; if (M.kingWait <= 0) spawnKing(); }
    if (M.king) { bossT -= dt; if (bossT <= 0) { bossT = 0.4; const k = M.king; bossSend({ on: 1, x: +k.x.toFixed(2), y: +k.y.toFixed(2), z: +k.z.toFixed(2), hp: k.hp, max: k.max }); } }
    for (const w in M.remote) {
      const r = M.remote[w];
      if (performance.now() - r.last > 6000) { G.scene.remove(r.g); delete M.remote[w]; continue; }
      const k = Math.min(1, dt * 5); r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.z += (r.tz - r.z) * k;
      r.ph += dt * 4; const s = Math.abs(Math.sin(r.ph)); r.g.scale.set(1 + (1 - s) * 0.15, 0.8 + s * 0.3, 1 + (1 - s) * 0.15);
      r.g.position.set(r.x, r.y, r.z);
    }
    // 경비탑과 성의 화살
    for (const b of C.blds) {
      const d = DEFS[b.t]; if (!d.def || !M.list.length) continue;
      b.cd = (b.cd || 0) - dt; if (b.cd > 0) continue;
      const c = G.Bld.center(b), oy = b.y + (b.t === 'castle' ? 11 : 9);
      let best = null, bd = 14 + d.def * 2;
      for (const m of M.list) { const dd = Math.hypot(m.x - c.x, m.z - c.z); if (dd < bd) { bd = dd; best = m; } }
      if (!best) continue;
      b.cd = 1.3 / d.def;
      const o = new THREE.Mesh(arrowGeo, arrowMat); o.position.set(c.x, oy, c.z); G.scene.add(o);
      M.arrows.push({ o, m: best });
    }
    for (let i = M.arrows.length - 1; i >= 0; i--) {
      const a = M.arrows[i], m = a.m, alive = M.list.includes(m);
      if (!alive) { G.scene.remove(a.o); M.arrows.splice(i, 1); continue; }
      const tx = m.x - a.o.position.x, ty = m.y + 0.5 - a.o.position.y, tz = m.z - a.o.position.z, l = Math.hypot(tx, ty, tz);
      if (l < 0.6) { G.scene.remove(a.o); M.arrows.splice(i, 1); M.hit(m, 1); continue; }
      const s = Math.min(l, 22 * dt);
      a.o.position.x += tx / l * s; a.o.position.y += ty / l * s; a.o.position.z += tz / l * s;
      a.o.lookAt(m.x, m.y + 0.5, m.z);
    }
  };
})(window.G);
