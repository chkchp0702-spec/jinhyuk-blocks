// J-City — 새 놀이 12/20: 🎳 내가 볼링공! (J12/20-3) · 창조
// [도장] → 🎳 볼링 언덕 → 시작 블록을 바라보고 [🎳 볼링 놀이] → 언덕 꼭대기에서 왼쪽·오른쪽으로 자리를 잡고 [🎳 데굴데굴!](점프도 돼요)
//   몸을 동그랗게 말고 데굴데굴~ 구르는 동안에도 왼쪽·오른쪽으로 조금 움직여요. 세 번 굴려서 웃는 핀을 와르르!
//   혼자면 10개, 둘이면 20개. 합친 수만 보여 줘요. 안 맞은 핀도 마지막엔 간지러워서 폴짝 넘어져요. 판마다 핀 모양이 바뀌어요(펭귄·당근·도넛·우유병)
// 함께하기(yard.js 틀): 넘어진 핀 번호를 합쳐요(형제가 나가도 그대로). 화면은 뒤에서 따라가고 빙글빙글 돌지 않아요(어지러우니까)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard, $ = id => document.getElementById(id);
  const TOP = 5, START = 1.6, END = 18.9, ROLLS = 3, BR = 0.82, SIDE = 2.3;
  const PINS = [[14, 0], [15, -0.65], [15, 0.65], [16, -1.3], [16, 0], [16, 1.3], [17, -1.95], [17, -0.65], [17, 0.65], [17, 1.95],
    [13, -1.5], [13, 1.5], [14.2, -2], [14.2, 2], [15.2, -2.1], [15.2, 2.1], [18, -1.5], [18, 0], [18, 1.5], [12.4, 0]];
  const NAMES = ['펭귄', '당근', '도넛', '우유병'];
  const hill = f => (f < 3.5 ? TOP : Math.max(0, TOP - (f - 3.5)));
  let down = 0, rolls = 0, st = 'aim', f = START, r = 0, v = 0, spin = 0, wait = 0, two = false, tick = -1, hitN = 0, sndT = 0, lastD = 0, seen = 0, inp0 = { r: 0, jump: false }, jumpP = true, inView = false, time = 0, side = 1;
  const fall = []; // 핀마다 넘어진 때와 방향
  const bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };
  const total = () => (two ? 20 : 10), full = () => (1 << total()) - 1;

  function ride(dt, inp) { inp0 = inp; P.vy = 0; P.ground = false; }
  ride.yard = 1;
  function knock(i, dir) {
    if (down >> i & 1 || i >= total()) return; down |= 1 << i; hitN++;
    const [a, b] = PINS[i]; // 도미노처럼 뒤쪽 핀도 같이
    for (let j = 0; j < total(); j++) if (!(down >> j & 1)) { const x = PINS[j][0] - a, z = PINS[j][1] - b, d = Math.hypot(x, z); if (x > 0.4 && d < 1.35 && z * dir >= -0.2) setTimeout(() => { if (ssNow && Y.rnd(ssNow.id, rolls * 40 + j) < 0.6) knock(j, Math.sign(z) || dir); }, 90); }
  }
  let ssNow = null;
  function roll() {
    if (st !== 'aim' || !ssNow || ssNow.end) return; st = 'roll'; v = 2.2; hitN = 0; Y.snd('boing'); M.send();
  }
  const M = G.Bowl = Y.make({
    pre: 'bwl', base: B.BOWL, f0: 0, r0: 4, icon: '🎳', title: '볼링 놀이를 해요', play: '볼링 놀이', slot: { jh: [11, -1], jy: [11, 1] },
    tip: '왼쪽·오른쪽으로 자리를 잡고 [🎳 데굴데굴!]',
    extras: () => ({ p: down, n: rolls, s: st === 'roll' ? 1 : 0, f: +f.toFixed(1), r: +r.toFixed(1) }),
    begin(ss) { ssNow = ss; down = 0; rolls = 0; st = 'aim'; f = START; side = M.who() === 'jy' ? 1 : -1; r = side * 0.9; v = 0; two = M.duo(); tick = -1; jumpP = true; lastD = 0; seen = 0; wait = 0; P.zipRide = ride; document.body.classList.add('bowling'); place(ss); },
    end(ss) { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } document.body.classList.remove('bowling'); ssNow = null; inView = false; if (!M.put(11, side)) M.put(9.5, side); const o = G.Net.peers[G.Net.other(M.who())]; if (o && o.mesh && o.online) o.mesh.visible = true; },
    step(dt, ss) {
      ssNow = ss; const y = ss.y, [fx, fz] = Y.DIRS[y.d]; P.yaw = Math.atan2(-fx, -fz); P.pitch = 0;
      if (M.duo()) { if (!two) { two = true; G.toast('🤝 둘이 하니까 핀이 20개!'); } down |= (ss.pd.p | 0) & full(); }
      const jump = !!inp0.jump, go = jump && !jumpP; jumpP = jump; if (go) roll();
      const mv = Math.max(-1, Math.min(1, inp0.r || 0));
      if (st === 'aim') { f += (START - f) * Math.min(1, dt * 8); r = Math.max(-1.9, Math.min(1.9, r + mv * dt * 2.6)); }
      else if (st === 'roll') {
        const sl = f > 3.2 && f < 8.6; v = Math.min(8.2, v + (sl ? 7.5 : f < 3.5 ? 2.5 : -0.35) * dt); f += v * dt; const lim = f < 9 ? 1.9 : SIDE; r = Math.max(-lim, Math.min(lim, r + mv * dt * 3)); spin += v * dt / BR;
        sndT -= dt; if (sndT <= 0) { sndT = 0.09; Y.snd('roll', v / 8); }
        for (let i = 0; i < total(); i++) if (!(down >> i & 1) && Math.hypot(PINS[i][0] - f, PINS[i][1] - r) < 1.12) knock(i, Math.sign(PINS[i][1] - r) || 1);
        if (f >= END) { // 푹신한 건초에 뽀잉
          rolls++; st = 'back'; wait = 0; const p = M.at(y, END, r); Y.snd('boing'); G.FX.pop(p.x, y.y + 1, p.z, 0xf2d06a, 20, 3); setTimeout(() => { if (ssNow === ss) G.toast(hitN ? '🎳 와르르~! 핀 ' + hitN + '개가 으히히!' : '🎳 데굴데굴~ 슝! 옆으로 조금 옮겨서 다시 굴러 봐요'); }, 250); M.send();
        }
      } else if (st === 'back') { wait += dt; if (wait > 1.3) { f = START; r = side * 0.9; if (rolls >= ROLLS) st = 'rest'; else st = 'aim'; } }
      place(ss);
      const nw = down & ~seen; if (nw) { for (let i = 0; i < 20; i++) if (nw >> i & 1) { fall[i] = { t: 0, d: Math.sign(PINS[i][1] - r) || 1, go: 1 }; const p = M.at(y, PINS[i][0], PINS[i][1]); G.FX.pop(p.x, y.y + 1, p.z, 0xffe14d, 6, 2.6); } Y.snd('pins', bits(nw)); seen = down; }
      if (ss.end) return;
      const all = (down & full()) === full(), done = rolls >= ROLLS && st === 'rest' && (!M.duo() || (ss.pd.n | 0) >= ROLLS);
      if (tick < 0 && (done || (all && st !== 'roll'))) { tick = 0; lastD = bits(down & full()); if (!all) G.toast('🎳 남은 핀들이 간질간질… 으히히히!'); }
      if (tick >= 0) {
        tick += dt; const left = []; for (let i = 0; i < total(); i++) if (!(down >> i & 1)) left.push(i);
        if (left.length && tick > 0.9) { tick = 0.72; down |= 1 << left[0]; }
        else if (!left.length && tick > 0.8) { const c = M.at(y, 15, 0); Y.snd('yay'); G.FX.fireworks(c.x, y.y + 4, c.z, M.duo() ? 8 : 5); G.toast(M.duo() ? '🎉 둘이 합쳐서 핀 20개 와르르! 최고!' : '🎉 핀 ' + total() + '개 모두 와르르! 멋져요!'); M.finish(); }
      }
    },
    hud(ss) {
      const n = bits(down & full()), s = (two ? '합쳐서 ' : '') + '핀 ' + n + '/' + total();
      if (ss.end) return { big: '🎉 와르르 성공!', cls: 'go', small: s };
      return { big: st === 'roll' ? '데굴데굴~' : st === 'back' && hitN ? hitN + '개!' : '', cls: 'go', small: s + (tick >= 0 ? ' · 간질간질~' : st === 'rest' ? ' · ' + M.name() + ' 차례를 응원해요!' : ' · ' + Math.min(ROLLS, rolls + 1) + '/' + ROLLS + '번째'), btn: st === 'aim' && tick < 0 ? '🎳 데굴데굴!' : '' };
    },
    press() { roll(); },
    draw
  });
  function place(ss) { const p = M.at(ss.y, f, r); P.x = p.x; P.z = p.z; P.y = ss.y.y + hill(f) + 0.02; P.vy = 0; }

  // ---------- 모형: 핀(앞이 -z = 언덕 쪽) · 공이 된 나 ----------
  let g = null, pins = [], geos = null, balls = [], arrow = null;
  function pinGeo(k) {
    const K = 0x2b2030, PK = 0xff9aa6, W = 0xffffff, face = (y, z, c) => [[0.11, 0.15, 0.04, K, -0.15, y, z], [0.11, 0.15, 0.04, K, 0.15, y, z], [0.04, 0.05, 0.03, W, -0.13, y + 0.03, z - 0.02], [0.04, 0.05, 0.03, W, 0.17, y + 0.03, z - 0.02], [0.2, 0.05, 0.04, c || K, 0, y - 0.17, z], [0.05, 0.06, 0.04, c || K, -0.11, y - 0.14, z], [0.05, 0.06, 0.04, c || K, 0.11, y - 0.14, z], [0.1, 0.06, 0.03, PK, -0.26, y - 0.11, z], [0.1, 0.06, 0.03, PK, 0.26, y - 0.11, z]];
    if (k === 0) { const D = 0x34435e, Y1 = 0xffa42e; return Y.merge([[0.72, 0.85, 0.6, D, 0, 0.55, 0], [0.5, 0.65, 0.06, W, 0, 0.5, -0.3], [0.68, 0.55, 0.58, D, 0, 1.2, 0], [0.54, 0.4, 0.06, W, 0, 1.17, -0.28], ...face(1.27, -0.32).slice(0, 4), [0.16, 0.1, 0.16, Y1, 0, 1.1, -0.36], [0.1, 0.06, 0.03, PK, -0.22, 1.08, -0.32], [0.1, 0.06, 0.03, PK, 0.22, 1.08, -0.32], [0.14, 0.5, 0.3, D, -0.42, 0.62, 0], [0.14, 0.5, 0.3, D, 0.42, 0.62, 0], [0.24, 0.12, 0.36, Y1, -0.18, 0.07, -0.08], [0.24, 0.12, 0.36, Y1, 0.18, 0.07, -0.08], [0.72, 0.13, 0.62, 0xff5a6e, 0, 0.92, 0], [0.16, 0.36, 0.08, 0xff5a6e, 0.2, 0.75, -0.33]]); }
    if (k === 1) { const O = 0xff8a2e, O2 = 0xe8701a, GR = 0x46b84a; return Y.merge([[0.36, 0.3, 0.36, O, 0, 0.15, 0], [0.52, 0.4, 0.5, O, 0, 0.45, 0], [0.7, 0.75, 0.62, O, 0, 0.98, 0], [0.5, 0.05, 0.64, O2, 0.08, 0.66, 0], [0.4, 0.05, 0.64, O2, -0.12, 1.28, 0], ...face(1.1, -0.33), [0.12, 0.5, 0.12, GR, 0, 1.58, 0], [0.12, 0.42, 0.12, 0x5fd05a, -0.16, 1.52, 0], [0.12, 0.42, 0.12, 0x5fd05a, 0.16, 1.52, 0]]); }
    if (k === 2) { const D = 0xe0a45a, F = 0xff8fc0, L = [[0.5, 0.34, 0.42, D, 0, 0.17, 0], [0.34, 0.5, 0.42, D, -0.5, 0.78, 0], [0.34, 0.5, 0.42, D, 0.5, 0.78, 0], [0.5, 0.34, 0.42, D, 0, 1.4, 0], [0.34, 0.34, 0.42, D, -0.36, 0.37, 0], [0.34, 0.34, 0.42, D, 0.36, 0.37, 0], [0.34, 0.34, 0.42, D, -0.36, 1.2, 0], [0.34, 0.34, 0.42, D, 0.36, 1.2, 0], [0.54, 0.26, 0.1, F, 0, 1.42, -0.2], [0.26, 0.6, 0.1, F, -0.5, 0.82, -0.2], [0.26, 0.6, 0.1, F, 0.5, 0.82, -0.2], [0.28, 0.28, 0.1, F, -0.36, 1.22, -0.2], [0.28, 0.28, 0.1, F, 0.36, 1.22, -0.2], [0.8, 0.28, 0.1, F, 0, 0.36, -0.2]]; [[-0.5, 1.0, 0x5ad0ff], [0.5, 0.65, 0xffe14d], [0.1, 1.45, 0x7be06a], [-0.3, 1.25, 0xffe14d], [0.38, 1.15, 0x5ad0ff], [-0.48, 0.62, 0x7be06a]].forEach(([x, y, c]) => L.push([0.14, 0.06, 0.05, c, x, y, -0.26])); return Y.merge([...L, ...face(0.42, -0.27)]); }
    return Y.merge([[0.7, 0.95, 0.6, W, 0, 0.48, 0], [0.72, 0.34, 0.62, 0x5ab8ff, 0, 0.3, 0], [0.54, 0.2, 0.48, W, 0, 1.05, 0], [0.38, 0.3, 0.36, W, 0, 1.25, 0], [0.44, 0.16, 0.42, 0xff5a6e, 0, 1.45, 0], ...face(0.76, -0.32)]);
  }
  function model() {
    g = new THREE.Group(); G.scene.add(g); geos = [0, 1, 2, 3].map(pinGeo);
    for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(geos[0], Y.VC); g.add(m); pins.push(m); }
    for (const c of [['jh', 0x3f7fe0, 0x2a5fb8], ['jy', 0xff7fb0, 0xd95a8c]]) { // 동그랗게 만 나: 옷 색 공 + 얼굴 + 운동화 + 별
      const o = new THREE.Group(), q = new THREE.Mesh(new THREE.SphereGeometry(BR, 18, 13), new THREE.MeshLambertMaterial({ color: c[1] })); o.add(q);
      const K = 0x2b2030, S = 0xffd9b0; o.add(new THREE.Mesh(Y.merge([[0.8, 0.62, 0.18, S, 0, 0.16, BR - 0.08], [0.84, 0.2, 0.2, 0x5a3a22, 0, 0.46, BR - 0.14], [0.12, 0.16, 0.04, K, -0.18, 0.2, BR + 0.03], [0.12, 0.16, 0.04, K, 0.18, 0.2, BR + 0.03], [0.24, 0.07, 0.04, 0xc0392b, 0, 0, BR + 0.03], [0.12, 0.07, 0.03, 0xff9aa6, -0.3, 0.06, BR + 0.025], [0.12, 0.07, 0.03, 0xff9aa6, 0.3, 0.06, BR + 0.025],
        [0.28, 0.2, 0.34, 0xffffff, -0.24, -0.5, BR - 0.2], [0.28, 0.2, 0.34, 0xffffff, 0.24, -0.5, BR - 0.2], [0.3, 0.07, 0.36, 0xff5a5a, -0.24, -0.62, BR - 0.22], [0.3, 0.07, 0.36, 0xff5a5a, 0.24, -0.62, BR - 0.22], [0.5, 0.14, 0.1, 0xffe14d, 0, 0.1, -BR], [0.14, 0.5, 0.1, 0xffe14d, 0, 0.1, -BR], [0.1, 0.14, 0.5, 0xffe14d, BR, 0, 0], [0.1, 0.5, 0.14, 0xffe14d, BR, 0, 0], [0.1, 0.14, 0.5, 0xffe14d, -BR, 0, 0], [0.1, 0.5, 0.14, 0xffe14d, -BR, 0, 0]]), Y.VC));
      o.visible = false; G.scene.add(o); balls.push(o);
    }
    const L = []; for (let i = 0; i < 5; i++) L.push([0.34, 0.03, 0.5, i % 2 ? 0xffffff : 0xffe14d, 0, 0, i * 0.8]); L.push([0.9, 0.03, 0.25, 0xffe14d, 0, 0, 4.0], [0.55, 0.03, 0.25, 0xffe14d, 0, 0, 4.25], [0.2, 0.03, 0.25, 0xffe14d, 0, 0, 4.5]);
    arrow = new THREE.Mesh(Y.merge(L), new THREE.MeshBasicMaterial({ vertexColors: true })); G.scene.add(arrow);
  }
  let rot = new THREE.Quaternion(), qa = new THREE.Quaternion(), ax = new THREE.Vector3(1, 0, 0), up = new THREE.Vector3(0, 1, 0), pf = { f: 0, r: 0, s: 0 };
  function setBall(o, y, bf, br, sp, yaw, hop) { const p = M.at(y, bf, br); o.visible = true; o.position.set(p.x, y.y + hill(bf) + BR + (hop || 0), p.z); rot.setFromAxisAngle(up, yaw); qa.setFromAxisAngle(ax, sp); o.quaternion.copy(rot).multiply(qa); }
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (g) { g.visible = false; balls.forEach(b => { b.visible = false; }); arrow.visible = false; } return; }
    if (!g) model(); g.visible = true; const [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(fx, fz), mineIn = ss && ss.in, kind = ss ? Y.rnd(ss.id, 7) * 4 | 0 : 0, d = mineIn ? down : ss ? ss.pd.p | 0 : 0, n = mineIn ? total() : ss ? Math.max(10, (d >> 10 ? 20 : 10)) : 10;
    pins.forEach((m, i) => {
      m.visible = i < n; if (!m.visible) return; m.geometry = geos[kind]; const p = M.at(y, PINS[i][0], PINS[i][1]), dn = d >> i & 1; let q = fall[i]; if (!dn) { fall[i] = null; q = null; } else if (!q) q = fall[i] = { t: 0, d: i % 2 ? 1 : -1, go: 1 };
      if (q) q.t += dt; const k = q ? Math.min(1, q.t / 0.45) : 0, e = k * k, hop = q ? Math.sin(Math.min(1, q.t / 0.5) * Math.PI) * 0.8 : Math.max(0, Math.sin(time * 3 + i)) * 0.05, gig = q && q.t < 2.2 ? Math.sin(q.t * 30) * 0.12 * (1 - q.t / 2.2) : 0, tk = mineIn && tick >= 0 && !dn ? Math.sin(time * 40 + i) * 0.12 : 0;
      m.position.set(p.x + fx * e * 0.5, y.y + hop + e * 0.28, p.z + fz * e * 0.5); m.rotation.set(0, yaw, 0, 'YXZ'); m.rotation.x = e * 1.45; m.rotation.z = (q ? q.d : 0) * e * 0.7 + gig + tk + (q ? 0 : Math.sin(time * 2 + i) * 0.04); // 얼굴(-z)이 언덕을 봐요 → 뒤로 벌러덩
    });
    const who = M.who(), my = balls[who === 'jy' ? 1 : 0], ot = balls[who === 'jy' ? 0 : 1]; my.visible = ot.visible = false; arrow.visible = false;
    if (mineIn && !ss.end) {
      if (st === 'roll') setBall(my, y, f, r, spin, yaw);
      else if (st === 'back') setBall(my, y, END - Math.min(1, wait) * 0.6, r, spin * 0.0 + Math.sin(wait * 9) * 0.3 * (1.3 - wait), yaw, Math.abs(Math.sin(wait * 5)) * 0.7 * (1.3 - wait));
      if (st === 'aim' && tick < 0) { const p = M.at(y, f + 0.9, r); arrow.visible = true; arrow.position.set(p.x, y.y + TOP + 0.06 + Math.sin(time * 6) * 0.02, p.z); arrow.rotation.y = yaw; arrow.scale.set(1, 1, 0.5 + Math.sin(time * 5) * 0.03); }
    }
    if (ss && ss.pT > M.time() - 3.5) { // 형제가 구르는 모습: 0.4초마다 오는 자리를 부드럽게
      const q = ss.pd, o = G.Net.peers[G.Net.other(who)]; if (q.s) { const F = Math.max(0, Math.min(END, +q.f || 0)), Q = Math.max(-SIDE, Math.min(SIDE, +q.r || 0)); if (!pf.on) { pf.on = 1; pf.f = F; pf.r = Q; } pf.f = Math.min(END, Math.max(pf.f + dt * (pf.f < 3.5 ? 3 : 6.5), pf.f + (F - pf.f) * Math.min(1, dt * 4))); if (pf.f > F + 4) pf.f = F + 4; pf.r += (Q - pf.r) * Math.min(1, dt * 6); pf.s += dt * 7; setBall(ot, y, pf.f, pf.r, pf.s, yaw); if (o && o.mesh) o.mesh.visible = false; } else if (pf.on) { pf.on = 0; if (o && o.mesh && o.online) o.mesh.visible = true; }
    } else pf.on = 0;
  }

  // ---------- 뒤에서 따라가는 화면 (game.js 카메라가 물어봐요) ----------
  const cp = new THREE.Vector3(), cl = new THREE.Vector3(), tp = new THREE.Vector3(), tl = new THREE.Vector3(); let fresh = true, camT = 0;
  M.viewing = () => inView; M.rolling = () => st !== 'aim' && st !== 'rest';
  M.cam = function (cam) {
    const ss = M._dbg().ss, was = inView; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity()); if (!inView) { fresh = true; return false; } if (!was) fresh = true;
    const tall = cam.aspect < 1 ? 1.35 : 1, ro = st === 'roll' || st === 'back', bf = Math.min(f, 14.5);
    const a = M.at(ss.y, ro ? bf - 4.4 * tall : -2.3 * tall, ro ? r * 0.5 : r * 0.4), b = M.at(ss.y, ro ? Math.min(17, bf + (bf < 9 ? 2.5 : 5)) : 11.5, ro ? r * 0.4 : 0);
    tp.set(a.x, ss.y.y + (ro ? Math.max(hill(bf) + 3.6 * tall, hill(bf - 4.4 * tall) + 3 * tall) : TOP + 4.5 * tall), a.z); tl.set(b.x, ss.y.y + (ro ? hill(bf) * 0.45 + 0.4 : 1), b.z);
    const now = performance.now(), k = fresh ? 1 : 1 - Math.exp(-Math.min(0.1, (now - camT) / 1000) * 8); camT = now; fresh = false; cp.lerp(tp, k); cl.lerp(tl, k); cam.position.copy(cp); cam.up.set(0, 1, 0); cam.lookAt(cl); return true;
  };
  M._t = { roll, st: () => ({ st, f, r, down, rolls, two, tick, hitN }), set: o => { if ('r' in o) r = o.r; } };
})(window.G);
