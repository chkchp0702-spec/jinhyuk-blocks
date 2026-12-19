// J-City — 새 놀이 12/19 저녁: 🤖 로봇아, 이리 가! (J12/19-6) · 창조
// [도장] → 🤖 로봇 마당 → 시작 블록을 바라보고 [🤖 로봇 놀이] → 위에서 내려다보며 화살표 카드(⬆⬇⬅➡ = 그쪽으로 한 칸)를 줄줄이 놓고 [출발!]
//   로봇이 카드대로 뚜벅뚜벅. 별을 다 먹으면 다음 판(모두 10판). 부딪히면 콩! 그 카드만 흔들려요 → 화살표를 누르면 그 카드만 바뀌어요
//   놓은 카드를 톡 누르면 고를 수 있고, [한 장 빼기] · [💡 한 칸 알려 줘]도 있어요. 시간·점수·벌 없음
// 함께하기(yard.js 틀): 카드 줄 전체에 번호(v)를 붙여 보내요. 번호가 큰 쪽이 맞는 것, 같으면 진혁이 것 → 두 화면이 늘 같아요. 누가 놓은 카드인지는 안 보여 줘요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const $ = id => document.getElementById(id);
  const N = 6, MAX = 8, STEP = 0.62, WIN = 2.6;
  // 판 그림: R 로봇 · * 별 · # 나무 상자 (맨 윗줄이 먼 쪽). 모두 카드 8장 안에 풀려요
  const LV = [
    ['......', '......', '..*...', '......', '..R...', '......'],
    ['......', '......', '...*..', '......', '.R....', '......'],
    ['......', '..*...', '..#...', '..R...', '......', '......'],
    ['......', '.*..*.', '......', '......', '.R....', '......'],
    ['......', '.###..', '.#*...', '.###..', '..R...', '......'],
    ['......', '......', '..#...', '*.#*..', '..R...', '......'],
    ['...*..', '.####.', '......', '...*..', '...R..', '......'],
    ['......', '.#*#..', '.#.#*.', '.#.#..', '..R...', '......'],
    ['..*...', '.##.#.', '...*#.', '.#.##.', '.R....', '......'],
    ['..*...', '.#.##.', '*..#..', '.#.##.', '..R...', '......']];
  const DIR = { U: [1, 0], D: [-1, 0], L: [0, -1], R: [0, 1] }, ARW = { U: '⬆', D: '⬇', L: '⬅', R: '➡' }, HEX = { U: 0x46c466, D: 0xff9f3d, L: 0x4aa8ff, R: 0xff6fa8 };
  const key = (f, r) => f * 10 + r;
  const MAPS = LV.map(rows => { const m = { box: new Set(), stars: [], s: null }; rows.forEach((s, i) => [...s].forEach((c, r) => { const f = 5 - i; if (c === '#') m.box.add(key(f, r)); else if (c === '*') m.stars.push([f, r]); else if (c === 'R') m.s = [f, r]; })); return m; });
  const open = (m, f, r) => f >= 0 && f < N && r >= 0 && r < N && !m.box.has(key(f, r));
  // 카드대로 걸어 보기: 칸 목록 · 부딪힌 카드 번호 · 별을 다 먹은 때
  function walk(lv, c) {
    const m = MAPS[lv], path = [m.s], got = new Set(); let bad = -1, win = -1, [f, r] = m.s;
    for (let i = 0; i < c.length; i++) {
      const d = DIR[c[i]], a = f + d[0], b = r + d[1];
      if (!open(m, a, b)) { bad = i; break; }
      f = a; r = b; path.push([f, r]);
      m.stars.forEach((s, k) => { if (s[0] === f && s[1] === r) got.add(k); });
      if (got.size === m.stars.length) { win = i; break; }
    }
    return { path, bad, win, got };
  }
  // 지금 자리에서 남은 별을 다 먹는 가장 짧은 길
  function solve(lv, from, got) {
    const m = MAPS[lv], full = (1 << m.stars.length) - 1; let g0 = 0; got.forEach(k => { g0 |= 1 << k; });
    const q = [[from[0], from[1], g0, '']], seen = new Set([key(from[0], from[1]) * 8 + g0]);
    for (let i = 0; i < q.length; i++) {
      const [f, r, g, c] = q[i]; if (g === full) return c;
      for (const k in DIR) { const a = f + DIR[k][0], b = r + DIR[k][1]; if (!open(m, a, b)) continue; let h = g; m.stars.forEach((s, j) => { if (s[0] === a && s[1] === b) h |= 1 << j; }); const id = key(a, b) * 8 + h; if (!seen.has(id)) { seen.add(id); q.push([a, b, h, c + k]); } }
    }
    return null;
  }

  const fresh = (lv, v) => ({ lv, c: '', v, run: 0, t: 0, bad: -1 }); // run: 0 놓는 중 · 1 걷는 중 · 2 성공
  let st = fresh(0, 0), sel = -1, shownKey = '', lastStep = -1, time = 0, inView = false, hintN = 0;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const saved = () => Math.max(0, Math.min(LV.length - 1, store.get('jc-robot') | 0));
  function clean(d) { // 형제가 보낸 모습
    if (!d || !Number.isFinite(+d.v) || d.v < 1) return null;
    return { lv: Math.max(0, Math.min(LV.length - 1, d.lv | 0)), c: String(d.c || '').replace(/[^UDLR]/g, '').slice(0, MAX), v: +d.v, run: Math.max(0, Math.min(2, d.r | 0)), t: Math.max(0, Math.min(20, +d.t || 0)), bad: Math.max(-1, Math.min(MAX - 1, Number.isInteger(d.b) ? d.b : -1)) };
  }
  const ride = () => { P.vy = 0; }; ride.yard = true;
  const touch = () => { st.v++; M.send(); };

  function put(k) {
    if (st.run) return;
    if (sel >= 0 && sel < st.c.length) { st.c = st.c.slice(0, sel) + k + st.c.slice(sel + 1); sel = -1; st.bad = -1; }
    else if (st.c.length >= MAX) { G.toastOnce('robfull', '🤖 카드는 ' + MAX + '장까지! 카드를 톡 눌러 바꿔 봐요', 2); return; }
    else { st.c += k; st.bad = -1; }
    Y.snd('note', 'UDLR'.indexOf(k) + 1, 0.6); touch();
  }
  function back() {
    if (st.run || !st.c) return;
    const i = sel >= 0 && sel < st.c.length ? sel : st.c.length - 1;
    st.c = st.c.slice(0, i) + st.c.slice(i + 1); sel = -1; st.bad = -1; Y.snd('click'); touch();
  }
  function go() {
    if (st.run) return;
    if (!st.c) { G.toastOnce('robno', '🤖 먼저 화살표 카드를 놓아요!', 2); return; }
    sel = -1; st.bad = -1; st.run = 1; st.t = 0; Y.snd('boing'); touch();
  }
  function hint() {
    if (st.run) return;
    const w = walk(st.lv, st.c); let i = w.bad >= 0 ? w.bad : st.c.length; // 첫 번째로 잘못된 곳
    if (w.win >= 0) { G.toast('💡 지금 카드면 별을 다 먹어요. [출발!]'); return; }
    // 앞에서부터: 여기까지는 8장 안에 풀리는지
    const ok = n => { const a = walk(st.lv, st.c.slice(0, n)); if (a.bad >= 0) return null; const s = solve(st.lv, a.path[a.path.length - 1], a.got); return s && n + s.length <= MAX ? s : null; };
    while (i > 0 && !ok(i)) i--;
    const s = ok(i); if (!s) return;
    st.c = st.c.slice(0, i) + s[0] + st.c.slice(i + 1); sel = -1; st.bad = -1; hintN++; Y.snd('gem');
    G.toast('💡 ' + (i + 1) + '번째 카드는 ' + ARW[s[0]] + ' !'); touch();
  }

  const M = G.Robot = Y.make({
    pre: 'rbt', base: B.ROB, f0: 0, r0: 2, icon: '🤖', title: '로봇 놀이를 해요', play: '로봇 놀이', slot: { jh: [0, 0], jy: [0, -2] },
    tip: '화살표 카드를 놓고 [출발!] 로봇을 별까지 보내요',
    extras: () => ({ lv: st.lv, c: st.c, v: st.v, r: st.run, t: +st.t.toFixed(2), b: st.bad }),
    begin(ss) { const d = clean(ss.pd); st = d || fresh(saved(), 1); sel = -1; shownKey = ''; lastStep = -1; P.zipRide = ride; P.vy = 0; document.body.classList.add('robotting'); },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } document.body.classList.remove('robotting'); $('robBar').hidden = true; },
    step(dt, ss) {
      const d = M.duo() ? clean(ss.pd) : null;
      if (d && (d.v > st.v || (d.v === st.v && M.who() === 'jy' && (d.c !== st.c || d.lv !== st.lv || d.run !== st.run)))) { if (d.c !== st.c) sel = -1; st = d; if (st.bad >= 0 && !st.run) sel = st.bad; }
      if (ss.end) return;
      const k = st.lv + ':' + st.run; if (k !== shownKey) { const was = shownKey; shownKey = k; lastStep = -1; if (st.run === 2 && was) win(ss); }
      if (!st.run) return;
      st.t += dt;
      const w = walk(st.lv, st.c);
      if (st.run === 1) {
        const n = Math.floor(st.t / STEP);
        if (n !== lastStep) { lastStep = n; if (n < st.c.length) Y.snd(n === w.bad ? 'thud' : 'pop'); if (n === w.bad) G.toastOnce('robbump', '🤖 콩! ' + (n + 1) + '번째 카드를 바꿔 볼까요? 화살표를 눌러요', 1); }
        if (w.bad >= 0 && st.t > (w.bad + 1.8) * STEP) { st.run = 0; st.bad = w.bad; sel = w.bad; st.t = 0; touch(); }
        else if (w.win >= 0 && st.t > (w.win + 1) * STEP) { st.run = 2; st.t = 0; touch(); }
        else if (w.bad < 0 && w.win < 0 && st.t > (st.c.length + 0.9) * STEP) { st.run = 0; st.t = 0; G.toast(w.got.size ? '🤖 별이 아직 남았어요! 카드를 더 놓아 봐요' : '🤖 별까지 조금 더! 카드를 더 놓아 봐요'); touch(); }
      } else if (st.t > WIN) {
        if (st.lv >= LV.length - 1) { store.set('jc-robot', '0'); M.finish(); }
        else { st = fresh(st.lv + 1, st.v); store.set('jc-robot', String(st.lv)); touch(); }
      }
    },
    hud(ss) {
      if (ss.end) return { big: '🎉 10판 모두 성공!', small: '최고의 로봇 대장!' };
      return { big: st.run === 2 ? '⭐ 냠! 성공!' : '', small: (st.lv + 1) + ' / ' + LV.length + '판 · ' + (st.run ? '뚜벅뚜벅~' : '카드를 놓아 로봇을 별까지!') };
    },
    draw
  });
  function win(ss) {
    const s = MAPS[st.lv].stars[0], p = M.at(ss.y, s[0] + 2, s[1] - 3), last = st.lv >= LV.length - 1;
    Y.snd('yay'); G.FX.pop(p.x, ss.y.y + 1.2, p.z, 0xffe14d, 26, 3); if (last || M.duo()) G.FX.fireworks(p.x, ss.y.y + 4, p.z, last ? 9 : 4);
    G.toast(M.duo() ? '⭐ 둘이 같이 만든 길로 별을 냠!' : '⭐ 별을 냠! 카드 명령 성공!');
  }

  // ---------- 🤖 모형 (앞이 +z) ----------
  let g = null, rob, head, aL, aR, lL, lR, stars = [], boxes = [], tiles = [], pos = null, tm = {};
  const arrowGeo = () => { const s = new THREE.Shape(); [[-0.12, -0.32], [0.12, -0.32], [0.12, 0.02], [0.3, 0.02], [0, 0.36], [-0.3, 0.02], [-0.12, 0.02]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const q = new THREE.ShapeGeometry(s); q.rotateX(-Math.PI / 2); q.rotateY(Math.PI); return q; };
  function model() {
    const W = 0xf4f7fb, BL = 0x4aa8ff, DK = 0x2b3a4a, YE = 0xffd23f, RD = 0xff6b5a;
    g = new THREE.Group(); G.scene.add(g); rob = new THREE.Group(); g.add(rob);
    rob.add(new THREE.Mesh(Y.merge([[0.56, 0.46, 0.42, W, 0, 0.52, 0], [0.3, 0.2, 0.04, BL, 0, 0.55, 0.22], [0.08, 0.08, 0.04, YE, -0.07, 0.55, 0.245], [0.08, 0.08, 0.04, RD, 0.07, 0.55, 0.245], [0.58, 0.08, 0.44, BL, 0, 0.34, 0]]), Y.VC));
    head = new THREE.Group(); head.position.y = 0.76; rob.add(head);
    head.add(new THREE.Mesh(Y.merge([[0.68, 0.48, 0.52, W, 0, 0.26, 0], [0.54, 0.32, 0.04, DK, 0, 0.26, 0.26], [0.1, 0.14, 0.03, 0x7df0ff, -0.13, 0.3, 0.285], [0.1, 0.14, 0.03, 0x7df0ff, 0.13, 0.3, 0.285], [0.16, 0.04, 0.03, 0x7df0ff, 0, 0.17, 0.285], [0.1, 0.2, 0.2, BL, -0.38, 0.26, 0], [0.1, 0.2, 0.2, BL, 0.38, 0.26, 0], [0.05, 0.2, 0.05, DK, 0, 0.58, 0], [0.16, 0.16, 0.16, RD, 0, 0.72, 0]]), Y.VC));
    const lim = (geo, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(new THREE.Mesh(geo, Y.VC)); rob.add(p); return p; };
    const ag = Y.merge([[0.13, 0.34, 0.16, BL, 0, -0.14, 0], [0.17, 0.13, 0.2, DK, 0, -0.34, 0]]), lg = Y.merge([[0.17, 0.24, 0.2, DK, 0, -0.12, 0], [0.2, 0.1, 0.3, BL, 0, -0.25, 0.04]]);
    aL = lim(ag, 0.36, 0.7); aR = lim(ag, -0.36, 0.7); lL = lim(lg, 0.15, 0.3); lR = lim(lg, -0.15, 0.3);
    rob.scale.setScalar(1.05);
    const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? 0.17 : 0.38; i ? ss.lineTo(Math.sin(a) * q, Math.cos(a) * q) : ss.moveTo(0, q); }
    const sg = new THREE.ExtrudeGeometry(ss, { depth: 0.12, bevelEnabled: false }); sg.translate(0, 0, -0.06);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffd21f })); g.add(m); stars.push(m); }
    const bg = Y.merge([[0.86, 0.7, 0.86, 0xb9793f, 0, 0.35, 0], [0.92, 0.12, 0.92, 0x7a4a22, 0, 0.08, 0], [0.92, 0.12, 0.92, 0x7a4a22, 0, 0.66, 0], [0.12, 0.66, 0.92, 0x8f5c2c, 0, 0.36, 0], [0.5, 0.03, 0.5, 0xd9a35a, 0, 0.73, 0]]);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(bg, Y.VC); g.add(m); boxes.push(m); }
    const ar = arrowGeo(); for (const k in HEX) tm[k] = new THREE.MeshBasicMaterial({ color: HEX[k], side: THREE.DoubleSide });
    for (let i = 0; i < MAX; i++) { const m = new THREE.Mesh(ar, tm.U); g.add(m); tiles.push(m); }
  }
  function draw(dt, y, ss) {
    time += dt;
    if (!y) { if (g) g.visible = false; return; }
    if (!g) model(); g.visible = true;
    const mine = ss && ss.in; let s = mine ? st : ss ? clean(ss.pd) : null;
    if (s && !mine && s.run) s = Object.assign({}, s, { t: s.t + Math.min(0.6, M.time() - ss.pT) });
    if (!s) s = fresh(0, 0);
    const [fx, fz] = Y.DIRS[y.d], rot = Math.atan2(fx, fz), m = MAPS[s.lv], at = (f, r) => M.at(y, f + 2, r - 3);
    const w = walk(s.lv, s.c), bob = Math.sin(time * 3);
    // 상자
    let n = 0; for (const k of m.box) { const b = boxes[n++]; if (!b) break; const p = at(Math.floor(k / 10), k % 10); b.visible = true; b.position.set(p.x, y.y, p.z); } for (; n < boxes.length; n++) boxes[n].visible = false;
    // 로봇 자리
    let i = 0, k = 0, bump = 0, jump = 0, dance = s.run === 2 || (ss && ss.end);
    if (s.run === 1) { const a = s.t / STEP; i = Math.min(Math.floor(a), w.path.length - 1); k = Math.min(1, (a - i) * 1.25); if (i >= w.path.length - 1) { if (w.bad >= 0) { const q = a - w.bad; bump = q < 0.5 ? q * 0.7 : Math.max(0, 0.35 - (q - 0.5) * 0.6); } k = 0; } }
    else if (dance) i = w.path.length - 1;
    const A = w.path[i], Z = w.path[Math.min(i + 1, w.path.length - 1)], cd = s.run === 1 ? s.c[Math.min(i, s.c.length - 1)] : null, D = cd ? DIR[cd] : [-1, 0];
    const rf = A[0] + (Z[0] - A[0]) * k + D[0] * bump, rr = A[1] + (Z[1] - A[1]) * k + D[1] * bump, p = at(rf, rr);
    if (k > 0 && k < 1) jump = Math.sin(k * Math.PI) * 0.22;
    const move = k > 0 && k < 1 ? Math.sin(k * Math.PI * 2) : 0;
    rob.position.set(p.x, y.y + jump + (dance ? Math.abs(Math.sin(time * 7)) * 0.3 : 0), p.z);
    const want = rot + (dance ? time * 5 : Math.atan2(-D[1], D[0])); // 앞(+f)=rot, 오른쪽(+r)=rot-90°
    let dr = want - rob.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; rob.rotation.y += dr * Math.min(1, dt * 14);
    lL.rotation.x = move * 0.8; lR.rotation.x = -move * 0.8; aL.rotation.x = dance ? -2.8 : -move * 0.7; aR.rotation.x = dance ? -2.8 : !ss ? -2.5 + bob * 0.4 : move * 0.7;
    head.rotation.z = bump > 0.05 ? Math.sin(time * 30) * 0.14 : bob * 0.04;
    // 별 (먹은 건 사라져요)
    const eaten = new Set(); if (s.run) for (let j = 0; j <= (s.run === 1 ? i + (k > 0.7 ? 1 : 0) : 99) && j < w.path.length; j++) m.stars.forEach((q, x) => { if (q[0] === w.path[j][0] && q[1] === w.path[j][1]) eaten.add(x); });
    stars.forEach((q, x) => { const c = m.stars[x]; q.visible = !!c && !eaten.has(x); if (q.visible) { const a = at(c[0], c[1]); q.position.set(a.x, y.y + 0.6 + Math.sin(time * 3 + x) * 0.08, a.z); q.rotation.set(-0.5, rot + Math.PI + Math.sin(time * 2 + x) * 0.5, 0, 'YXZ'); } });
    // 지나온 길 화살표: 걷는 동안 하나씩 켜져요
    const upto = s.run === 1 ? Math.min(i + 1, w.path.length - 1 + (w.bad >= 0 ? 1 : 0)) : s.run === 2 ? w.path.length - 1 : s.bad >= 0 ? s.bad + 1 : 0;
    tiles.forEach((q, j) => { q.visible = j < upto && j < s.c.length && !!w.path[j]; if (q.visible) { const c = s.c[j], a = at(w.path[j][0], w.path[j][1]); q.material = tm[c]; q.position.set(a.x, y.y + 0.04 + j * 0.004, a.z); q.rotation.y = rot + Math.atan2(-DIR[c][1], DIR[c][0]); } });
    pos = y;
  }

  // ---------- 위에서 내려다보는 화면 (game.js 카메라가 물어봐요) ----------
  M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity());
    if (!inView) return false;
    const tall = cam.aspect < 1, h = tall ? 13.5 : 9.4, a = M.at(ss.y, tall ? -0.6 : 0.6, -0.5), b = M.at(ss.y, tall ? 3.4 : 3.9, -0.5);
    cam.position.set(a.x, ss.y.y + h, a.z); cam.up.set(0, 1, 0); cam.lookAt(b.x, ss.y.y, b.z); return true;
  };

  // ---------- 카드 줄 · 단추 ----------
  let html = '';
  M.ui = function () {
    const bar = $('robBar'); if (!bar) return; const ss = M._dbg().ss, on = inView && ss && !ss.end; bar.hidden = !on; if (!on) return;
    const w = st.run === 1 ? Math.min(st.c.length - 1, Math.floor(st.t / STEP)) : -1; let h = '';
    for (let i = 0; i < MAX; i++) { const c = st.c[i]; h += c ? `<button data-i="${i}" class="k${c}${i === sel ? ' sel' : ''}${i === st.bad ? ' bad' : ''}${i === w ? ' now' : ''}" aria-label="${i + 1}번째 카드">${ARW[c]}</button>` : `<i>${i + 1}</i>`; }
    if (h !== html) { html = h; $('robCards').innerHTML = h; }
    bar.classList.toggle('run', !!st.run);
  };
  if ($('robBar')) {
    $('robBar').addEventListener('pointerdown', e => e.stopPropagation());
    $('robBar').addEventListener('click', e => {
      e.stopPropagation(); const b = e.target.closest('button'); if (!b || !inView) return;
      if (b.dataset.k) put(b.dataset.k); else if (b.dataset.i) { if (!st.run) { const i = +b.dataset.i; sel = sel === i ? -1 : i; Y.snd('click'); if (sel >= 0) G.toastOnce('robsel', '🤖 화살표를 누르면 이 카드가 바뀌어요', 8); } }
      else if (b.id === 'robGo') go(); else if (b.id === 'robBack') back(); else if (b.id === 'robHint') hint();
      M.ui();
    });
  }
  addEventListener('keydown', e => {
    if (!inView || (e.target && e.target.tagName === 'INPUT')) return;
    const k = { ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D', ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R' }[e.code];
    if (k) put(k); else if (e.code === 'Enter' || e.code === 'Space') go(); else if (e.code === 'Backspace') back(); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  M._t = { LV, MAPS, walk, solve, put, go, back, hint, st: () => st, sel: () => sel, set: lv => { st = fresh(lv, st.v + 1); shownKey = ''; } };
})(window.G);
