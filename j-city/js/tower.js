// J-City — 새 놀이 12/20 저녁: 🦒 흔들흔들 동물 탑 (J12/20-5) · 창조
// [도장] → 🦒 동물 탑 마당 → 시작 블록을 바라보고 [🦒 동물 탑] → 풍선에 매달린 동물이 왔다 갔다~ [👇 톡!](점프도 돼요) 누르면 뚝 떨어져 탑 위에 척!
//   반 칸쯤 어긋나도 저절로 가운데로 착. 많이 어긋나면 위쪽 두 마리까지만 "우히히" 굴러 내려와요. 11마리를 쌓아 웃는 구름에 닿으면 폭죽!
// 함께하기(yard.js 틀): 탑은 하나! 탑 전체 목록에 번호(v)를 붙여 보내고 큰 번호가 이겨요(똑같으면 진혁이 것 — 동시에 누르면 하나만). 번갈아 하되 4초 지나면 아무나.
//   누가 떨어뜨렸는지는 안 보여 줘요. 무게 계산 없이 흔들림은 그림만이에요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const TF = 5, GOAL = 11, AMP = 2.3, OK = 1.0, SNAP = 0.35, TURN = 4, FALL = 0.42, MAXX = 1.1;
  // 동물: 이름 · 받침(이름 뒤 '이/가') · 키(다음 동물이 앉는 높이)
  const A = [['돼지', 1.0], ['기린', 1.75], ['펭귄', 1.2], ['코끼리', 1.25], ['토끼', 1.05], ['거북이', 0.8], ['곰', 1.2], ['개구리', 0.8], ['사자', 1.15], ['병아리', 0.85]];
  const H = k => A[k][1];
  let S = { v: 0, l: [], w: '', m: 0 }, drop = null, since = 0, phase = 0, miss = 0, falls = [], land = [], camH = 0, inView = false, jumpP = true, time = 0, doneT = 0, hang = 0, shown = 0;
  const idx = w => (w === 'jy' ? 1 : 0);
  const kindAt = (id, n, v) => { if (!n && !v) return 0; let k = Y.rnd(id, n * 31 + v * 7 + 3) * A.length | 0; return k; };
  function nextKind(id, s) { let k = kindAt(id, s.l.length, s.v); const t = s.l[s.l.length - 1]; if (t && t[0] === k) k = (k + 1) % A.length; return k; }
  const topX = l => (l.length ? l[l.length - 1][1] / 100 : 0);
  const height = l => l.reduce((a, q) => a + H(q[0]), 0);
  function clean(d) {
    if (!d || !Array.isArray(d.l)) return null; const v = d.v | 0; if (v < 0 || v > 9999) return null;
    const l = d.l.slice(0, GOAL).map(a => (Array.isArray(a) ? a.map(Number) : [])); if (!l.every(a => a.length === 2 && a.every(Number.isFinite) && a[0] >= 0 && a[0] < A.length)) return null;
    return { v, l: l.map(a => [a[0] | 0, Math.max(-MAXX * 100, Math.min(MAXX * 100, a[1] | 0))]), w: d.w === 'jh' || d.w === 'jy' ? d.w : '', m: Array.isArray(d.m) && d.m.length === 2 && d.m.every(Number.isFinite) && A[d.m[0]] ? [d.m[0] | 0, Math.max(-300, Math.min(300, d.m[1] | 0))] : 0 };
  }
  const myTurn = () => !M.duo() || S.w !== M.who() || since > TURN;
  const swing = () => Math.sin(phase) * AMP;
  function tumble(y0, list, from, extra) { // 굴러 내려오는 동물들 (그림만)
    let h = y0; list.forEach((q, i) => { falls.push({ k: q[0], x: q[1] / 100, y: h, d: Math.sign(from) || (i % 2 ? 1 : -1), t: -i * 0.12, vy: 3.2, x0: q[1] / 100, s: 0 }); h += H(q[0]); });
    if (extra) falls.push({ k: extra[0], x: extra[1] / 100, y: y0 + list.reduce((a, q) => a + H(q[0]), 0), d: Math.sign(extra[1]) || 1, t: 0, vy: 1.5, x0: 0, s: 0 });
  }
  // 새 탑을 받아요(내가 놓았거나 형제가 놓았거나)
  function take(n, mine, ss) {
    const o = S, up = n.l.length > o.l.length; S = n; since = 0; phase = Y.rnd(ss.id, n.v) < 0.5 ? -1.35 : Math.PI + 1.35; hang = 0;
    if (!mine && drop) drop = null;
    const c = M.at(ss.y, TF, 0);
    if (up) {
      const i = n.l.length - 1; if (!mine) land = []; land[i] = mine ? 0.0001 : -FALL; // 형제 것은 위에서 떨어지는 것부터
      setTimeout(() => { if (S !== n) return; Y.snd('thud'); Y.snd('note', Math.min(6, i % 7)); const p = M.at(ss.y, TF, n.l[i][1] / 100); G.FX.pop(p.x, ss.y.y + height(n.l.slice(0, i)) + 0.2, p.z, 0xffe14d, 10, 2.2); }, mine ? 0 : FALL * 1000);
    } else if (n.m) {
      const keep = n.l.length; tumble(height(n.l), o.l.slice(keep), n.m[1], n.m); Y.snd('boing'); setTimeout(() => Y.snd('peep', 1), 220); setTimeout(() => Y.snd('peep', 0.7), 420);
      G.toastOnce('twfall', ['🤸 우히히~ 데구르르! 다시 쌓으면 돼요', '🤸 우르르~ "재밌다! 또 태워 줘!"', '🤸 데굴데굴~ "아이 간지러워!"'][n.v % 3], 1.5);
    }
    if (n.l.length >= GOAL && !doneT) { doneT = 0.001; setTimeout(() => { Y.snd('gem'); G.FX.pop(c.x, ss.y.y + height(n.l) + 1, c.z, 0xffffff, 30, 3); }, 500); }
  }
  function go(ss) {
    if (drop || ss.end || doneT || hang < 0.35 || S.l.length >= GOAL) return;
    if (!myTurn()) { G.toastOnce('twturn', '🦒 이번엔 ' + M.name() + ' 차례! 조금만 기다리면 나도 할 수 있어요', 2); return; }
    drop = { k: nextKind(ss.id, S), x: swing(), t: 0, v: S.v }; Y.snd('whoosh');
  }
  function settle(ss) {
    const d = drop, t = topX(S.l), off = d.x - t, l = S.l.map(q => q.slice()); drop = null;
    let n;
    if (!l.length || Math.abs(off) < OK) {
      const x = Math.abs(off) < SNAP || !l.length ? (l.length ? t : 0) : t + off * 0.38; l.push([d.k, Math.round(Math.max(-MAXX, Math.min(MAXX, x)) * 100)]); n = { v: S.v + 1, l, w: M.who(), m: 0 }; miss = 0;
      if (Math.abs(off) < SNAP && l.length > 1) G.toastOnce('twperf', '✨ 딱! 가운데에 척!', 1);
    } else { miss++; l.splice(Math.max(1, l.length - 2)); n = { v: S.v + 1, l, w: M.who(), m: [d.k, Math.round(off * 100)] }; }
    take(n, true, ss); M.send();
  }
  function ride(dt, inp) { const j = !!inp.jump; if (j && !jumpP) { const s = M._dbg().ss; if (s && s.in) go(s); } jumpP = j; P.vy = 0; P.ground = true; }
  ride.yard = 1;

  const M = G.Tower = Y.make({
    pre: 'twr', base: B.TWR, f0: 0, r0: 4, icon: '🦒', title: '동물 탑을 쌓아요', play: '동물 탑', slot: { jh: [1, -2.2], jy: [1, 2.2] },
    tip: '동물이 탑 위에 왔을 때 [👇 톡!]',
    extras: () => S,
    begin() { S = { v: 0, l: [], w: '', m: 0 }; drop = null; since = 0; phase = -1.35; miss = 0; falls = []; land = []; doneT = 0; hang = 0; jumpP = true; P.zipRide = ride; document.body.classList.add('staging'); },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } inView = false; drop = null; document.body.classList.remove('staging'); },
    step(dt, ss) {
      const [fx, fz] = Y.DIRS[ss.y.d]; P.yaw = Math.atan2(-fx, -fz); P.pitch = 0;
      if (M.duo()) { const d = clean(ss.pd); if (d && (d.v > S.v || (d.v === S.v && M.who() === 'jy' && JSON.stringify(d.l) !== JSON.stringify(S.l)))) take(d, false, ss); }
      since += dt; hang += dt; const e = miss > 1 ? 0.72 : 1; phase += dt * (1.75 + S.l.length * 0.035) * e; // 두 번 어긋나면 조금 천천히
      if (drop) { drop.t += dt; if (drop.t >= FALL) settle(ss); }
      if (doneT && !ss.end) { doneT += dt; if (doneT > 1.3) { const c = M.at(ss.y, TF, 0); Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 9, c.z, M.duo() ? 8 : 5); G.toast(M.duo() ? '🎉 둘이 쌓은 동물 탑이 구름에 닿았어요! 최고!' : '🎉 동물 탑이 구름에 닿았어요! 멋져요!'); M.finish(); } }
    },
    hud(ss) {
      const n = S.l.length; if (ss.end || doneT) return { big: '☁️ 구름에 닿았다!', cls: 'go', small: '동물 ' + n + '마리 탑' };
      const t = myTurn(), k = nextKind(ss.id, S), any = M.duo() && since > TURN;
      return { big: '', small: '🦒 ' + n + '/' + GOAL + '마리 · ' + (any ? '아무나 톡!' : t ? (M.duo() ? '내 차례! ' : '') + '다음은 ' + A[k][0] : '다음은 ' + M.name() + '!'), btn: t ? '👇 톡!' : '' };
    },
    press(ss) { go(ss); },
    draw
  });

  // ---------- 모형: 동물 10마리 (앞이 +z) · 풍선 · 웃는 구름 ----------
  const K = 0x2b2030, WH = 0xffffff, PK = 0xff9aa6;
  const face = (y, z, o) => { const s = (o && o.s) || 0.2, m = (o && o.m) || K; return [[0.1, 0.14, 0.04, K, -s, y, z], [0.1, 0.14, 0.04, K, s, y, z], [0.04, 0.05, 0.03, WH, -s + 0.02, y + 0.03, z + 0.02], [0.04, 0.05, 0.03, WH, s + 0.02, y + 0.03, z + 0.02], [0.1, 0.06, 0.03, PK, -s - 0.12, y - 0.12, z], [0.1, 0.06, 0.03, PK, s + 0.12, y - 0.12, z], ...(o && o.no ? [] : [[0.14, 0.04, 0.04, m, 0, y - 0.17, z], [0.04, 0.05, 0.04, m, -0.08, y - 0.145, z], [0.04, 0.05, 0.04, m, 0.08, y - 0.145, z]])]; };
  const legs = (c, w, d, h) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [0.26, h, 0.26, c, a * w, h / 2, b * d]);
  function beast(k) {
    if (k === 0) { const C = 0xffa8bc, D = 0xff8aa6; return [...legs(D, 0.4, 0.28, 0.24), [1.3, 0.76, 0.95, C, 0, 0.6, 0], [0.8, 0.56, 0.2, C, 0, 0.66, 0.52], ...face(0.78, 0.63, { no: 1, s: 0.26 }), [0.34, 0.22, 0.12, D, 0, 0.6, 0.66], [0.07, 0.1, 0.03, K, -0.08, 0.6, 0.73], [0.07, 0.1, 0.03, K, 0.08, 0.6, 0.73], [0.22, 0.16, 0.12, D, -0.42, 0.98, 0.36], [0.22, 0.16, 0.12, D, 0.42, 0.98, 0.36], [0.12, 0.12, 0.2, D, 0, 0.8, -0.55]]; }
    if (k === 1) { const C = 0xffd35a, D = 0xb9762e; return [...legs(C, 0.3, 0.26, 0.42), ...legs(D, 0.3, 0.26, 0.1), [0.95, 0.55, 0.85, C, 0, 0.66, 0], [0.42, 0.75, 0.42, C, 0, 1.15, 0.12], [0.66, 0.42, 0.62, C, 0, 1.53, 0.2], ...face(1.6, 0.53, { no: 1, s: 0.18 }), [0.46, 0.18, 0.14, 0xffe9b0, 0, 1.42, 0.55], [0.2, 0.04, 0.04, D, 0, 1.38, 0.63], [0.2, 0.22, 0.04, D, -0.2, 0.72, 0.43], [0.2, 0.18, 0.04, D, 0.24, 0.6, 0.43], [0.16, 0.16, 0.04, D, 0.06, 1.08, 0.34], [0.04, 0.2, 0.2, D, 0.48, 0.72, 0.1], [0.04, 0.2, 0.2, D, -0.48, 0.66, -0.1], [0.16, 0.12, 0.1, D, -0.4, 1.62, 0.1], [0.16, 0.12, 0.1, D, 0.4, 1.62, 0.1]]; }
    if (k === 2) { const C = 0x34435e, O = 0xffa42e; return [[0.34, 0.12, 0.46, O, -0.22, 0.06, 0.1], [0.34, 0.12, 0.46, O, 0.22, 0.06, 0.1], [0.95, 1.06, 0.8, C, 0, 0.64, 0], [0.7, 0.8, 0.06, WH, 0, 0.56, 0.41], [0.74, 0.3, 0.06, WH, 0, 0.92, 0.41], ...face(0.95, 0.45, { no: 1 }), [0.22, 0.12, 0.2, O, 0, 0.82, 0.5], [0.16, 0.6, 0.36, C, -0.55, 0.62, 0], [0.16, 0.6, 0.36, C, 0.55, 0.62, 0], [0.98, 0.12, 0.84, 0xff5a6e, 0, 0.7, 0]]; }
    if (k === 3) { const C = 0x9db4cc, D = 0x7f98b4; return [...legs(D, 0.42, 0.3, 0.3), [1.35, 0.95, 1.0, C, 0, 0.76, 0], ...face(0.92, 0.52, { no: 1, s: 0.24 }), [0.24, 0.5, 0.2, D, 0, 0.62, 0.58], [0.24, 0.18, 0.3, D, 0, 0.42, 0.7], [0.14, 0.6, 0.5, 0xb9cce0, -0.76, 0.88, 0.12], [0.14, 0.6, 0.5, 0xb9cce0, 0.76, 0.88, 0.12], [0.04, 0.4, 0.32, PK, -0.7, 0.86, 0.38], [0.04, 0.4, 0.32, PK, 0.7, 0.86, 0.38]]; }
    if (k === 4) { const C = 0xfff4f0; return [[0.36, 0.14, 0.44, C, -0.22, 0.07, 0.16], [0.36, 0.14, 0.44, C, 0.22, 0.07, 0.16], [0.95, 0.92, 0.82, C, 0, 0.58, 0], ...face(0.76, 0.43, { no: 1 }), [0.1, 0.07, 0.05, 0xff6f91, 0, 0.66, 0.44], [0.14, 0.12, 0.04, WH, 0, 0.56, 0.44], [0.2, 0.16, 0.5, C, -0.28, 1.06, -0.2], [0.2, 0.16, 0.5, C, 0.28, 1.06, -0.2], [0.1, 0.04, 0.4, PK, -0.28, 1.15, -0.2], [0.1, 0.04, 0.4, PK, 0.28, 1.15, -0.2], [0.3, 0.26, 0.2, WH, 0, 0.35, -0.48]]; } // 귀는 뒤로 젖혀서 다음 동물이 앉아요
    if (k === 5) { const C = 0x7ccf5f, D = 0x3f9a56; return [...legs(C, 0.48, 0.3, 0.2), [1.35, 0.46, 1.0, D, 0, 0.42, -0.08], [1.1, 0.18, 0.8, 0x56b56c, 0, 0.7, -0.08], [0.3, 0.04, 0.26, 0x8fe08a, -0.28, 0.79, -0.08], [0.3, 0.04, 0.26, 0x8fe08a, 0.28, 0.79, -0.08], [0.62, 0.48, 0.4, C, 0, 0.46, 0.6], ...face(0.54, 0.81, { s: 0.16 })]; }
    if (k === 6) { const C = 0xa9703f, D = 0xe8c79a; return [[0.36, 0.24, 0.5, C, -0.28, 0.12, 0.12], [0.36, 0.24, 0.5, C, 0.28, 0.12, 0.12], [1.15, 1.0, 0.92, C, 0, 0.68, 0], [0.62, 0.42, 0.05, D, 0, 0.4, 0.46], ...face(0.92, 0.47, { no: 1, s: 0.24 }), [0.36, 0.24, 0.12, D, 0, 0.78, 0.5], [0.14, 0.09, 0.05, K, 0, 0.85, 0.57], [0.12, 0.04, 0.04, K, 0, 0.74, 0.57], [0.28, 0.26, 0.16, C, -0.5, 1.12, 0.1], [0.28, 0.26, 0.16, C, 0.5, 1.12, 0.1]]; }
    if (k === 7) { const C = 0x66d05a; return [[0.44, 0.14, 0.5, 0x4fb548, -0.46, 0.07, 0.2], [0.44, 0.14, 0.5, 0x4fb548, 0.46, 0.07, 0.2], [1.2, 0.6, 0.95, C, 0, 0.42, 0], [0.9, 0.3, 0.05, 0xd9f5b8, 0, 0.3, 0.48], [0.34, 0.26, 0.34, C, -0.34, 0.74, 0.3], [0.34, 0.26, 0.34, C, 0.34, 0.74, 0.3], [0.2, 0.2, 0.04, WH, -0.34, 0.76, 0.48], [0.2, 0.2, 0.04, WH, 0.34, 0.76, 0.48], [0.1, 0.13, 0.03, K, -0.32, 0.75, 0.51], [0.1, 0.13, 0.03, K, 0.32, 0.75, 0.51], [0.5, 0.05, 0.04, K, 0, 0.46, 0.5], [0.05, 0.06, 0.04, K, -0.26, 0.5, 0.5], [0.05, 0.06, 0.04, K, 0.26, 0.5, 0.5]]; }
    if (k === 8) { const C = 0xffc457, D = 0xd9762e; return [...legs(C, 0.36, 0.26, 0.24), [1.0, 0.62, 0.85, C, 0, 0.52, -0.06], [1.26, 1.0, 0.34, D, 0, 0.66, 0.22], [0.82, 0.68, 0.28, C, 0, 0.68, 0.42], ...face(0.78, 0.58, { no: 1 }), [0.32, 0.2, 0.08, 0xffe9b0, 0, 0.58, 0.58], [0.12, 0.08, 0.05, K, 0, 0.66, 0.63], [0.12, 0.04, 0.04, K, 0, 0.55, 0.63], [0.2, 0.2, 0.14, C, -0.44, 1.05, 0.3], [0.2, 0.2, 0.14, C, 0.44, 1.05, 0.3]]; }
    const C = 0xffe14d, O = 0xff9a2e; return [[0.2, 0.1, 0.3, O, -0.2, 0.05, 0.1], [0.2, 0.1, 0.3, O, 0.2, 0.05, 0.1], [0.95, 0.76, 0.85, C, 0, 0.47, 0], ...face(0.6, 0.44, { no: 1 }), [0.2, 0.12, 0.16, O, 0, 0.48, 0.48], [0.14, 0.34, 0.44, 0xffcf2e, -0.53, 0.44, 0], [0.14, 0.34, 0.44, 0xffcf2e, 0.53, 0.44, 0]];
  }
  let g = null, geos = null, pool = [], balloon = null, cloud = null, shade = null;
  function model() {
    g = new THREE.Group(); G.scene.add(g); geos = A.map((_, k) => Y.merge(beast(k)));
    for (let i = 0; i < GOAL + 8; i++) { const m = new THREE.Mesh(geos[0], Y.VC); m.visible = false; g.add(m); pool.push(m); }
    balloon = new THREE.Group(); [[0, 0.62, 0, 0xff5a6e], [-0.5, 0.35, 0.1, 0x4aa8ff], [0.5, 0.35, 0.1, 0x5fd06a]].forEach(([x, y, z, c]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.18 })); s.scale.y = 1.15; s.position.set(x, y + 0.75, z); balloon.add(s); const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.position.set(x * 0.5, 0.2 + y * 0.3, z * 0.5); l.rotation.z = -x * 0.7; balloon.add(l); }); g.add(balloon);
    cloud = new THREE.Group(); const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xbfd4ea, emissiveIntensity: 0.35 }); [[0, 0.1, 0, 1.25], [-1.25, -0.1, 0, 0.9], [1.25, -0.1, 0, 0.9], [-0.6, 0.6, -0.2, 0.85], [0.7, 0.55, -0.2, 0.8], [-2.0, -0.25, 0, 0.55], [2.0, -0.25, 0, 0.55]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), cm); s.scale.z = 0.75; s.position.set(x, y, z); cloud.add(s); });
    cloud.add(new THREE.Mesh(Y.merge([[0.16, 0.26, 0.05, K, -0.4, 0.2, 0.95], [0.16, 0.26, 0.05, K, 0.4, 0.2, 0.95], [0.4, 0.07, 0.05, K, 0, -0.12, 0.96], [0.08, 0.1, 0.05, K, -0.22, -0.06, 0.96], [0.08, 0.1, 0.05, K, 0.22, -0.06, 0.96], [0.24, 0.12, 0.05, PK, -0.72, -0.05, 0.86], [0.24, 0.12, 0.05, PK, 0.72, -0.05, 0.86]]), Y.VC)); g.add(cloud);
    shade = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.5, depthWrite: false })); shade.rotation.x = -Math.PI / 2; g.add(shade);
  }
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (g) g.visible = false; return; }
    if (!g) model(); g.visible = true; const on = ss && ss.in, s = on ? S : ss ? clean(ss.pd) || { l: [], v: 0 } : { l: [[0, 0], [1, 0], [2, 0]], v: 0 }, l = s.l, n = l.length, id = ss ? ss.id : 'x';
    // 무리 전체를 마당 방향으로: 안쪽 좌표 x = 오른쪽(r), z = 시작 블록 쪽(카메라 쪽)
    const c = M.at(y, TF, 0), [fx, fz] = Y.DIRS[y.d]; g.position.set(c.x, y.y, c.z); g.rotation.y = Math.atan2(fx, fz) + Math.PI;
    let u = 0, h = 0; const sway = i => Math.sin(time * 1.5 - i * 0.12) * Math.pow(i, 1.45) * 0.014, party = (on && ss.end) || doneT > 0.6 && on;
    const put = (k, x, yy, rz, ry, sq) => { const m = pool[u++]; if (!m) return null; m.visible = true; m.geometry = geos[k]; m.position.set(x, yy, 0); m.rotation.set(0, ry || 0, rz || 0); m.scale.set(1 + (sq || 0) * 0.5, 1 - (sq || 0), 1 + (sq || 0) * 0.5); return m; };
    l.forEach((q, i) => {
      if (on && land[i] !== undefined && land[i] < 3) land[i] += dt; const a = on ? land[i] : undefined; let yy = h, sq = 0;
      if (a < 0) { const k = 1 + a / FALL; yy = h + 2.6 * (1 - k * k); } else if (a < 0.5) sq = Math.sin(a / 0.5 * Math.PI * 3) * 0.2 * (1 - a / 0.5); // 척! 하고 말랑
      put(q[0], q[1] / 100 + sway(i), yy + (party ? Math.abs(Math.sin(time * 8 - i * 0.5)) * 0.14 : 0), -sway(i) * 0.35 + (party ? Math.sin(time * 8 + i) * 0.05 : 0), Math.sin(i * 2.3) * 0.16, sq); h += H(q[0]);
    });
    // 매달린 동물 → 떨어지는 동물
    const play = on && !ss.end && !doneT && n < GOAL, k = play ? nextKind(id, s) : 0, base = h + 2.6; balloon.visible = play; shade.visible = false;
    if (play) {
      const tx = topX(l) + (n ? sway(n - 1) : 0);
      if (drop) { const q = Math.min(1, drop.t / FALL); put(drop.k, drop.x, h + 2.6 * (1 - q * q), 0); balloon.position.set(drop.x, base + H(drop.k) - 0.1 + drop.t * 6, 0); }
      else { const q = Math.min(1, hang / 0.35), x = swing(); put(k, x, base + (1 - q) * 3, Math.cos(phase) * 0.14); balloon.position.set(x, base + H(k) - 0.1 + (1 - q) * 3, 0); balloon.rotation.z = Math.cos(phase) * 0.1; shade.visible = myTurn(); shade.position.set(x, h + 0.05, 0); shade.material.color.setHex(!n || Math.abs(x - tx) < OK ? 0x5dff8a : 0xffe14d); shade.material.opacity = !n || Math.abs(x - tx) < OK ? 0.75 : 0.35; }
    }
    for (let i = falls.length - 1; i >= 0; i--) { // 데구르르
      const f = falls[i]; f.t += dt; if (f.t > 2.6) { falls.splice(i, 1); continue; } if (f.t < 0) { put(f.k, f.x, f.y, 0); continue; }
      f.vy -= 16 * dt; f.y += f.vy * dt; f.x += f.d * 2.4 * dt; f.s -= f.d * 6 * dt; if (f.y < 0) { f.y = 0; f.vy = f.vy < -2 ? -f.vy * 0.42 : 0; if (f.vy) Y.snd('boing'); }
      const m = put(f.k, f.x, f.y + 0.45, f.s); if (m) { const q = f.t > 2.1 ? Math.max(0.01, 1 - (f.t - 2.1) / 0.5) : 1; m.scale.setScalar(q); }
    }
    for (; u < pool.length; u++) pool[u].visible = false;
    const cy = play || (on && (doneT || ss.end)) ? (n >= GOAL ? h + 0.9 : h + (GOAL - n) * 1.1 + 1.4) : 8; shown += (cy - shown) * Math.min(1, dt * 3); cloud.position.set(0, shown + Math.sin(time) * 0.1 + (play ? 1.6 : 0) * (n < GOAL ? 1 : 0), -0.6); cloud.scale.setScalar(party ? 1.1 + Math.sin(time * 8) * 0.06 : 1);
  }
  // 탑이 높아질수록 뒤로 물러나는 화면
  M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss, was = inView; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity()); if (!inView) return false;
    const h = height(S.l) + 3.6, tall = cam.aspect < 1 ? 1.5 : 1; camH = was ? camH + (h - camH) * 0.06 : h;
    const D = (6.4 + camH * 0.66) * tall, a = M.at(ss.y, TF - D, 0), b = M.at(ss.y, TF, 0); cam.position.set(a.x, ss.y.y + 1.4 + camH * 0.5, a.z); cam.up.set(0, 1, 0); cam.lookAt(b.x, ss.y.y + camH * 0.6, b.z); return true;
  };
  Y.views.push(M);
  M._t = { go: () => go(M._dbg().ss), st: () => ({ S, drop, since, x: swing(), tx: topX(S.l), falls: falls.length, doneT, myTurn: myTurn() }), AMP };
})(window.G);
