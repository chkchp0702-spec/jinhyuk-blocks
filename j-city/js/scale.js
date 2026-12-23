// J-City — 새 놀이 12/23: ⚖ 어느 쪽이 무거울까? 흔들 저울 (J12/23-2) · 창조
// [도장] → ⚖ 저울 마당 → 시작 블록을 바라보고 [⚖ 흔들 저울] → 커다란 저울 양쪽 위에 동물 친구가 둥실 떠 있어요
//   "어느 쪽이 내려갈까?" — 내려갈 것 같은 쪽 앞 발판(흰 동그라미)에 서요(단추 없이 서 있기만). 쿵! 동물이 내려앉고 저울이 기울어요
//   맞으면 ⭐, 틀리면 "앗, 반대였네!"만(벌 없음). 가끔 "작은데 무거운" 돌 거북이가 나와요(크기 ≠ 무게)
//   1~4판: 둘 중 무거운 쪽 맞히기 · 5~6판: 저울이 두 번 재 보는 걸 잘 보고, 세 마리 중 가장 무거운 동물 앞 발판에 서기
// 함께하기(yard.js 틀): 판·동물·시각은 놀이 번호(ss.id)로 두 기기가 똑같이 계산해요. 맞힌 판·별 수만 보내요
//   둘이 같은 판을 맞히면 "둘이 딱!" 폭죽. 누가 틀렸는지는 따로 안 보여 주고, 별은 둘이 합친 수만
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const AN = [
    { n: '병아리', e: '🐥', w: 1, s: 0.55, c: 0xffd23f },
    { n: '고양이', e: '🐱', w: 4, s: 0.7, c: 0xf0a040 },
    { n: '강아지', e: '🐶', w: 6, s: 0.8, c: 0xb07a4a },
    { n: '돼지', e: '🐷', w: 10, s: 0.95, c: 0xffa6c0 },
    { n: '곰', e: '🐻', w: 15, s: 1.0, c: 0x7a4a2a },
    { n: '코끼리', e: '🐘', w: 25, s: 1.15, c: 0x9aa3ad },
    { n: '돌 거북이', e: '🐢', w: 12, s: 0.6, c: 0x6b8f5a }];
  const TURTLE = 6, SF = 8.6, H = 2.2, ARM = 3.2, HANG = 1.0, PADF = 3.9, PEDF = 6.6, PADR2 = [-3.2, 3.2], PADR3 = [-5.2, 0, 5.2]; // 받침은 저울 접시 바깥쪽에 — 접시를 가리지 않게
  const CHOOSE = 6.5, DROP = 1.2, SHOW = 2.8, WEIGH = 2.6, CH3 = 7, START = 1.2, NR = 6;
  let plan = null, planId = '', res = {}, stars = 0, fin = 0, time = 0, partner = {}, cheer = {};
  function makePlan(id) {
    const out = []; let t = START;
    const q = (k, j) => Y.rnd('sc' + id + ':' + k, j), pick = (k, j, list) => list[Math.floor(q(k, j) * list.length) % list.length];
    for (let k = 0; k < NR; k++) {
      let a;
      if (k === 0) a = [pick(k, 'a', [0, 1]), pick(k, 'b', [4, 5])]; // 쉬운 판: 아주 가볍고 아주 무거운
      else if (k === 1) a = [pick(k, 'a', [1, 2]), pick(k, 'b', [3, 4])];
      else if (k === 2) a = [TURTLE, pick(k, 'b', [1, 2, 3])]; // 작은데 무거운 돌 거북이!
      else if (k === 3) { const x = Math.floor(q(k, 'a') * 6) % 6; let y = Math.floor(q(k, 'b') * 5) % 5; if (y >= x) y++; a = [x, y]; }
      else { const pool = k === 4 ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, TURTLE]; a = []; for (let j = 0; a.length < 3 && j < 30; j++) { const v = pick(k, 'p' + j, pool); if (!a.includes(v)) a.push(v); } }
      if (a.length === 2 && q(k, 'sw') < 0.5) a.reverse();
      const r = { k, a, t0: t };
      if (a.length === 2) { r.tc = t + CHOOSE; r.td = r.tc + DROP; r.tend = r.td + SHOW; }
      else {
        const [x, y, z] = a, big = AN[x].w > AN[y].w ? x : y, small = big === x ? y : x;
        r.w1 = [x, y]; r.w2 = big === x ? [x, z] : [z, y]; r.small = small; // 두 번째엔 가벼운 쪽 자리에 셋째가 올라가요
        r.t1 = t + 1.6; r.t2 = r.t1 + WEIGH; r.t3 = r.t2 + WEIGH; r.tc = r.t3 + CH3; r.td = r.tc; r.tend = r.tc + SHOW;
        r.ans = a.reduce((m, v) => (AN[v].w > AN[m].w ? v : m), a[0]);
      }
      out.push(r); t = r.tend + 0.6;
    }
    return out;
  }
  const PL = ss => { if (planId !== ss.id) { planId = ss.id; plan = makePlan(ss.id); } return plan; };
  function roundAt(ss) { for (const r of PL(ss)) if (ss.t < r.tend + 0.6) return r; return null; }
  const heavy = (l, r) => (AN[l].w > AN[r].w ? 0 : 1); // 0: 왼쪽이 내려가요
  const tiltFor = (l, r) => { const d = AN[r].w - AN[l].w; return Math.sign(d) * Math.min(0.34, 0.16 + Math.abs(d) * 0.012); };
  function pad(ss, n) {
    const q = M.rel(ss.y, P.x, P.z); if (Math.abs(q.f - PADF) > 1.35) return -1;
    const R = n === 2 ? PADR2 : PADR3; for (let i = 0; i < R.length; i++) if (Math.abs(q.r - R[i]) < 1.35) return i;
    return -1;
  }
  const M = G.Scale = Y.make({
    pre: 'scl', base: B.SCL, f0: 0, r0: 6, icon: '⚖', title: '흔들 저울 놀이를 해요', play: '흔들 저울', slot: { jh: [0.6, -1.5], jy: [0.6, 1.5] },
    tip: '어느 쪽이 내려갈까? 그쪽 앞 흰 동그라미에 서요',
    extras: () => ({ r: res, s: stars }),
    begin(ss) { res = {}; stars = 0; fin = 0; partner = {}; cheer = {}; planId = ''; PL(ss); P.pitch = -0.08; },
    end() { },
    step(dt, ss) {
      const r = roundAt(ss);
      if (M.duo() && ss.pd && ss.pd.r && typeof ss.pd.r === 'object') for (const k in ss.pd.r) { const kk = k | 0; if (kk >= 0 && kk < NR) partner[kk] = ss.pd.r[k] ? 1 : 0; }
      if (r && r.a.length === 3 && ss.t >= r.t1 && !r.s1) { r.s1 = 1; Y.snd('thud'); }
      if (r && r.a.length === 3 && ss.t >= r.t2 && !r.s2) { r.s2 = 1; Y.snd('thud'); }
      if (r && ss.t >= r.td && res[r.k] === undefined) {
        const mine = pad(ss, r.a.length);
        let ok;
        if (r.a.length === 2) ok = mine >= 0 && mine === heavy(r.a[0], r.a[1]);
        else ok = mine >= 0 && r.a[mine] === r.ans;
        res[r.k] = ok ? 1 : 0;
        if (r.a.length === 2) Y.snd('thud');
        const c = M.at(ss.y, SF, 0);
        const hv = r.a.length === 2 ? AN[r.a[heavy(r.a[0], r.a[1])]] : AN[r.ans];
        if (ok) { stars++; setTimeout(() => Y.snd('yay'), 250); G.FX.fireworks(c.x, ss.y.y + 5, c.z, 3); G.toast('⚖ 맞았어요! ' + hv.e + ' ' + Y.josa(hv.n, '이', '가') + ' 더 무거워요 ⭐'); }
        else if (mine < 0) { setTimeout(() => Y.snd('oops'), 250); G.toast('⚖ 발판에 서야 해요~ ' + hv.e + ' ' + Y.josa(hv.n, '이', '가') + ' 더 무거웠어요'); }
        else { setTimeout(() => Y.snd('oops'), 250); G.toast('⚖ 앗, 반대였네! ' + hv.e + ' ' + Y.josa(hv.n, '이', '가') + ' 더 무거워요' + (r.a.includes(TURTLE) ? ' · 돌 거북이는 작아도 무거워요!' : '')); }
        M.send();
      }
      if (r && M.duo() && res[r.k] === 1 && partner[r.k] === 1 && !cheer[r.k] && ss.t < r.tend) {
        cheer[r.k] = 1; const c = M.at(ss.y, SF + 2, 0); setTimeout(() => G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6), 400); Y.snd('clap'); G.toast('🎉 둘이 딱! 둘 다 맞혔어요');
      }
      const pl = PL(ss), last = pl[pl.length - 1];
      if (!fin && ss.t > last.tend + 0.3) {
        fin = 0.001; const c = M.at(ss.y, SF, 0), all = stars + (M.duo() ? Math.max(0, ss.pd && ss.pd.s | 0) : 0);
        Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6);
        G.toast('⚖ 저울 놀이 끝! ' + (M.duo() ? '둘이 합쳐 ' : '') + '⭐ ' + all + '개 · 동물 친구들이 인사해요'); M.finish();
      }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > PEDF - 1.2 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(PEDF - 1.6, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    hud(ss) {
      const r = roundAt(ss), all = stars + (M.duo() && ss.pd ? Math.max(0, ss.pd.s | 0) : 0), st = '⭐ ' + all + (M.duo() ? ' (둘이 합쳐)' : '');
      if (ss.end || fin || !r) return { big: '⚖ 저울 놀이 끝!', cls: 'go', small: st };
      const head = (r.k + 1) + '/' + NR + '판 · ';
      if (ss.t < r.t0 + 0.2) return { big: '🐾 다음 동물 친구들!', cls: '', small: head + st };
      if (r.a.length === 2) {
        const [l, rr] = r.a;
        if (ss.t < r.tc) { const p = pad(ss, 2); return { big: '어느 쪽이 내려갈까? ' + Math.ceil(r.tc - ss.t), cls: 'go', small: head + AN[l].e + ' ' + AN[l].n + ' vs ' + AN[rr].e + ' ' + AN[rr].n + ' · ' + (p < 0 ? '발판에 서요!' : (p ? '오른쪽' : '왼쪽') + '이 내려간다!') }; }
        if (ss.t < r.td) return { big: '쿵!', cls: '', small: head + st };
        return { big: res[r.k] ? '⚖ 맞았어요!' : '⚖ 앗, 반대였네!', cls: res[r.k] ? 'go' : '', small: head + st };
      }
      const seen = [];
      if (ss.t >= r.t1 + 1) { const [x, y] = r.w1, h = heavy(x, y) ? y : x; seen.push(AN[h].e + '>' + AN[h === x ? y : x].e); }
      if (ss.t >= r.t2 + 1) { const [x, y] = r.w2, h = heavy(x, y) ? y : x; seen.push(AN[h].e + '>' + AN[h === x ? y : x].e); }
      const memo = seen.length ? '본 것: ' + seen.join(' · ') : '저울이 두 번 재 봐요. 잘 봐요!';
      if (ss.t < r.t3) return { big: '👀 누가 더 무거울까?', cls: '', small: head + memo };
      if (ss.t < r.tc) { const p = pad(ss, 3); return { big: '가장 무거운 친구는? ' + Math.ceil(r.tc - ss.t), cls: 'go', small: head + memo + (p < 0 ? ' · 발판에 서요!' : '') }; }
      return { big: res[r.k] ? '👑 맞았어요!' : '⚖ 아깝다~', cls: res[r.k] ? 'go' : '', small: head + AN[r.ans].e + ' ' + AN[r.ans].n + '가 가장 무거워요 · ' + st };
    },
    draw
  });

  // ---------- 모형: 큰 저울(기둥·저울대·접시) · 동물 7 · 받침 · 발판 동그라미 ----------
  let made = false, root = null, beam = null, pans = [], anim = [], peds = [], rings = [], crown = null;
  const V = new THREE.Vector3();
  function animalMesh(i) {
    const a = AN[i], s = a.s, c = a.c, L = [];
    if (i === TURTLE) {
      L.push([1.1, 0.5, 0.9, 0x8a8a8f, 0, 0.45, 0], [0.8, 0.25, 0.6, 0x9a9aa0, 0, 0.8, 0], [0.35, 0.3, 0.3, c, 0.7, 0.4, 0], [0.06, 0.06, 0.05, 0x1a1008, 0.86, 0.48, 0.1], [0.06, 0.06, 0.05, 0x1a1008, 0.86, 0.48, -0.1]);
      for (const [x, z] of [[-0.4, 0.4], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4]]) L.push([0.22, 0.25, 0.22, c, x, 0.13, z]);
      L.push([0.12, 0.12, 0.12, 0x6a6a70, -0.2, 0.95, 0.1], [0.14, 0.1, 0.14, 0x6a6a70, 0.2, 0.93, -0.15]);
    } else {
      const bw = s * 1.2, bh = s * 0.75, bd = s * 0.8, ly = s * 0.35, by = ly + bh / 2;
      L.push([bw, bh, bd, c, 0, by, 0]);
      for (const [x, z] of [[-bw / 3, bd / 3], [bw / 3, bd / 3], [-bw / 3, -bd / 3], [bw / 3, -bd / 3]]) L.push([s * 0.22, ly, s * 0.22, c, x, ly / 2, z]);
      const hs = s * 0.6, hx = bw / 2 + hs * 0.3, hy = by + bh * 0.45;
      L.push([hs, hs, hs, c, hx, hy, 0], [0.07, 0.07, 0.04, 0x1a1008, hx + hs / 2, hy + hs * 0.12, hs * 0.22], [0.07, 0.07, 0.04, 0x1a1008, hx + hs / 2, hy + hs * 0.12, -hs * 0.22]);
      if (i === 0) L.push([0.12, 0.08, 0.14, 0xff9a2a, hx + hs / 2 + 0.06, hy - 0.05, 0], [0.12, 0.2, 0.3, 0xffe680, 0, by + 0.05, bd / 2]);
      if (i === 1) L.push([0.12, 0.18, 0.12, c, hx, hy + hs / 2 + 0.08, 0.15], [0.12, 0.18, 0.12, c, hx, hy + hs / 2 + 0.08, -0.15], [0.08, 0.08, 0.5, c, -bw / 2 - 0.05, by + 0.2, 0]);
      if (i === 2) L.push([0.2, 0.28, 0.08, 0x5a3a22, hx - 0.05, hy + 0.05, hs / 2 + 0.03], [0.2, 0.28, 0.08, 0x5a3a22, hx - 0.05, hy + 0.05, -hs / 2 - 0.03], [0.1, 0.06, 0.1, 0x1a1008, hx + hs / 2 + 0.02, hy - 0.08, 0]);
      if (i === 3) L.push([0.12, 0.2, 0.25, 0xff7fa0, hx + hs / 2 + 0.05, hy - 0.08, 0], [0.15, 0.15, 0.08, c, hx - 0.1, hy + hs / 2, 0.2], [0.15, 0.15, 0.08, c, hx - 0.1, hy + hs / 2, -0.2]);
      if (i === 4) L.push([0.2, 0.2, 0.1, c, hx - 0.1, hy + hs / 2 + 0.05, 0.25], [0.2, 0.2, 0.1, c, hx - 0.1, hy + hs / 2 + 0.05, -0.25], [0.2, 0.18, 0.3, 0xc8a07a, hx + hs / 2 + 0.05, hy - 0.1, 0]);
      if (i === 5) L.push([0.25, 0.9, 0.25, c, hx + hs / 2 + 0.1, hy - 0.35, 0], [0.1, 0.7, 0.6, 0x8a939d, hx - 0.15, hy, hs / 2 + 0.05], [0.1, 0.7, 0.6, 0x8a939d, hx - 0.15, hy, -hs / 2 - 0.05], [0.08, 0.35, 0.08, 0xfff4dc, hx + hs / 2, hy - 0.25, 0.25], [0.08, 0.35, 0.08, 0xfff4dc, hx + hs / 2, hy - 0.25, -0.25]);
    }
    const g = new THREE.Group(); g.add(new THREE.Mesh(Y.merge(L), Y.VC));
    const tag = Y.tag(a.e + ' ' + a.n, 1.9); tag.position.y = (i === TURTLE ? 1.0 : s * 1.75) + 0.6; g.add(tag);
    g.visible = false; G.scene.add(g); return g;
  }
  const RG = new THREE.RingGeometry(0.85, 1.12, 28); RG.rotateX(-Math.PI / 2);
  const RM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), RMY = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false });
  function model() {
    made = true;
    root = new THREE.Group(); G.scene.add(root);
    root.add(new THREE.Mesh(Y.merge([[2.4, 0.3, 1.6, 0x6b4423, 0, 0.15, 0], [0.4, H, 0.4, 0x8b5a2b, 0, H / 2 + 0.3, 0], [0.7, 0.5, 0.7, 0xffd23f, 0, H + 0.4, 0]]), Y.VC));
    beam = new THREE.Mesh(Y.merge([[ARM * 2 + 0.6, 0.22, 0.3, 0x8b5a2b, 0, 0, 0], [0.3, 0.3, 0.36, 0xffd23f, ARM, 0, 0], [0.3, 0.3, 0.36, 0xffd23f, -ARM, 0, 0], [0.12, 0.6, 0.12, 0xe2453c, 0, 0.35, 0]]), Y.VC); beam.position.y = H + 0.4; root.add(beam);
    for (let i = 0; i < 2; i++) {
      const p = new THREE.Group();
      p.add(new THREE.Mesh(Y.merge([[2.0, 0.12, 1.6, 0xffd23f, 0, 0, 0], [2.0, 0.14, 0.08, 0xc8a000, 0, 0.1, 0.8], [2.0, 0.14, 0.08, 0xc8a000, 0, 0.1, -0.8], [0.04, HANG, 0.04, 0x3b2414, 0.9, HANG / 2, 0.7], [0.04, HANG, 0.04, 0x3b2414, -0.9, HANG / 2, 0.7], [0.04, HANG, 0.04, 0x3b2414, 0.9, HANG / 2, -0.7], [0.04, HANG, 0.04, 0x3b2414, -0.9, HANG / 2, -0.7]]), Y.VC));
      root.add(p); pans.push(p);
    }
    for (let i = 0; i < AN.length; i++) anim.push(null);
    const PG = Y.merge([[1.6, 0.5, 1.4, 0xfff3d6, 0, 0.25, 0], [1.7, 0.1, 1.5, 0x8b5a2b, 0, 0.55, 0]]);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(PG, Y.VC); m.visible = false; G.scene.add(m); peds.push(m); const r = new THREE.Mesh(RG, RM); r.visible = false; G.scene.add(r); rings.push(r); }
    crown = new THREE.Mesh(Y.merge([[0.6, 0.18, 0.6, 0xffd23f, 0, 0, 0], [0.14, 0.25, 0.14, 0xffd23f, 0.22, 0.2, 0.22], [0.14, 0.25, 0.14, 0xffd23f, -0.22, 0.2, 0.22], [0.14, 0.25, 0.14, 0xffd23f, 0.22, 0.2, -0.22], [0.14, 0.25, 0.14, 0xffd23f, -0.22, 0.2, -0.22], [0.12, 0.12, 0.12, 0xe2453c, 0, 0.1, 0.31]]), Y.VC); crown.visible = false; G.scene.add(crown);
  }
  const A = i => anim[i] || (anim[i] = animalMesh(i));
  function hide() { if (!made) return; for (const o of [root, crown, ...peds, ...rings]) o.visible = false; for (const g of anim) if (g) g.visible = false; }
  // 저울 접시 위 자리 (기울기 th: +면 오른쪽이 내려가요)
  function panLocal(side, th) { const sx = side ? 1 : -1; return { x: sx * ARM * Math.cos(th), y: H + 0.4 - sx * ARM * Math.sin(th) - HANG }; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    for (const g of anim) if (g) g.visible = false;
    crown.visible = false;
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz), face = Math.atan2(fz, -fx); // 동물 얼굴(+x)은 나(-f 쪽)를 봐요
    const c = M.at(y, SF, 0); root.visible = true; root.position.set(c.x, y.y, c.z); root.rotation.set(0, yaw, 0); root.updateMatrixWorld();
    const r = on ? roundAt(ss) : null, u = on ? ss.t : 0;
    // 저울 기울기 · 접시 위 동물 [왼쪽, 오른쪽] (떠 있는 높이)
    let th = 0, onPan = [-1, -1], lift = 0, three = null;
    if (r && r.a.length === 2) {
      onPan = r.a;
      if (u < r.tc) lift = 0.55 + Math.sin(time * 2) * 0.1;
      else { const k = Math.min(1, (u - r.tc) / DROP); lift = Math.max(0, 0.55 * (1 - k * 2.2)); const e = Math.min(1, Math.max(0, (u - r.tc - DROP * 0.45) / (DROP * 0.55))); th = tiltFor(r.a[0], r.a[1]) * (e < 1 ? e + Math.sin(e * Math.PI) * 0.25 : 1); }
    } else if (r) {
      three = r;
      const ph = u < r.t1 ? 0 : u < r.t2 ? 1 : u < r.t3 ? 2 : 3, w = ph === 1 ? r.w1 : ph === 2 ? r.w2 : null;
      if (w) { onPan = w; const st = ph === 1 ? r.t1 : r.t2, k = (u - st) / WEIGH; lift = Math.max(0, 1 - k * 4) * 0.9; const e = Math.min(1, Math.max(0, (k - 0.15) / 0.3)); th = k > 0.85 ? tiltFor(w[0], w[1]) * Math.max(0, 1 - (k - 0.85) / 0.15) : tiltFor(w[0], w[1]) * e; }
    } else if (!on) { onPan = [3, 1]; th = tiltFor(3, 1) * 0.6; } // 쉬는 동안: 돼지·고양이가 앉아 있어요
    beam.rotation.z = -th;
    for (let s = 0; s < 2; s++) {
      const p = panLocal(s, th); pans[s].position.set(p.x, p.y, 0);
      const i = onPan[s]; if (i < 0) continue;
      const g = A(i); V.set(p.x, p.y + 0.06 + lift, 0); root.localToWorld(V); g.position.copy(V); g.rotation.set(0, face, 0); g.visible = true;
      g.scale.setScalar(1);
    }
    // 받침 · 발판
    const n = r ? r.a.length : 2, R = n === 2 ? PADR2 : PADR3;
    for (let i = 0; i < 3; i++) {
      const showPed = !!three && i < 3;
      peds[i].visible = showPed;
      if (showPed) {
        const pp = M.at(y, PEDF, PADR3[i]); peds[i].position.set(pp.x, y.y, pp.z); peds[i].rotation.set(0, yaw, 0);
        const ai = three.a[i];
        if (!onPan.includes(ai) || (u >= three.t3)) { const g = A(ai); g.position.set(pp.x, y.y + 0.6 + (u >= three.td && ai === three.ans ? Math.abs(Math.sin(time * 6)) * 0.4 : 0), pp.z); g.rotation.set(0, face, 0); g.visible = true; if (u >= three.td && ai === three.ans) { crown.visible = true; crown.position.set(pp.x, y.y + 0.6 + (ai === TURTLE ? 1.15 : AN[ai].s * 1.55) + Math.abs(Math.sin(time * 6)) * 0.4, pp.z); crown.rotation.y = time; } }
      }
      const showR = on && r && i < n && u < r.tend;
      rings[i].visible = showR;
      if (showR) { const rp = M.at(y, PADF, R[i]); rings[i].position.set(rp.x, y.y + 0.04, rp.z); const me = u < r.td + 0.01 && pad(ss, n) === i; rings[i].material = me ? RMY : RM; rings[i].scale.setScalar(me ? 1 + Math.sin(time * 8) * 0.06 : 1); }
    }
    if (r && r.a.length === 2 && u >= r.td) { const h = heavy(r.a[0], r.a[1]), g = A(r.a[h]); g.position.y += Math.abs(Math.sin(time * 6)) * 0.25; }
  }
  M._t = { makePlan, AN, st: () => ({ res, stars, fin, partner }), roundAt: () => roundAt(M._dbg().ss), pad: n => pad(M._dbg().ss, n) };
})(window.G);
