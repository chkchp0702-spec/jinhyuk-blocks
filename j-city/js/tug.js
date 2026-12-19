// J-City — 새 놀이 12/18: 💪 영차영차 골렘 줄다리기 (J12/18-1) · 창조
// [도장] → 💪 줄다리기 마당 → 시작 블록을 바라보고 [💪 줄다리기] → 줄을 잡고 3·2·1 → 북이 "둥!" 할 때 [영차!](점프·스페이스도 돼요)
//   박자에 맞으면 쭉~, 박자가 틀려도 조금은 당겨져요. 빨간 리본이 초록 줄까지 오면 골렘이 엉덩방아 쿵! 져도 벌 없이 "한 번 더!"
//   형제가 시작 블록을 누르면 같은 편으로 같이 당겨요(골렘이 조금 더 세져요). 30초쯤 지나면 골렘이 지쳐요. 누가 더 당겼는지는 안 보여 줘요
// 함께하기: 북소리·박자는 각자 기기에서 맞추고 신호 'tug/'로는 "당겼어요"만 보내요. 줄 자리(ps)는 먼저 시작한 기기(방장)가 계산해요
// 줄·골렘은 블록이 아닌 모형이고, 시작 블록 값(93~96)에 마당 방향이 들어 있어서 저장·함께하기가 그대로 돼요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Tg = G.Tug = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const seen = {};
  const dup = d => { const k = d.from + ':' + d.q; if (seen[k]) return true; seen[k] = 1; return false; };
  const DIRS = Tg.DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const is = v => v >= B.TUG && v <= B.TUG + 3;
  const BEAT = 1, WIN = 10, LOSE = -8, SHIFT = 2, GOOD = 1, WEAK = 0.35, OKT = 0.27;
  const PULL1 = 0.3, PULL2 = 0.95, TIRED = 28;
  // 마당 자리: f 앞으로, r 오른쪽 (시작 블록은 f=1, r=2)
  function at(y0, f, r) { const [fx, fz] = DIRS[y0.d]; return { x: y0.x + 0.5 + (f - 1) * fx - (r - 2) * fz, z: y0.z + 0.5 + (f - 1) * fz + (r - 2) * fx }; }
  const SLOT = { jh: [3.2, -0.95], jy: [3.8, 0.95] };

  // ss: { id, y(마당), host, ps, ph: 'count'|'play'|'win'|'lose', t, join: {누구: 마지막으로 본 때}, last }
  let ss = null, mine = false, stT = 0, hbT = 0, beatN = 0, lastBeat = -1, push = 0, again = null, stq = 0, gPull = 0, shown = 0;
  const yardOf = (x, y, z) => { const v = W.get(x, y, z); return is(v) ? { x, y, z, d: v - B.TUG } : null; };
  const same = (a, b) => a && b && a.x === b.x && a.y === b.y && a.z === b.z;
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('tug/' + who, Object.assign({ from: who }, o), false); };

  // ---------- 줄 잡기 · 놓기 ----------
  function grab() {
    const [f, r] = SLOT[who] || SLOT.jh, p = at(ss.y, f, r);
    if (P.hit(p.x, ss.y.y, p.z, 1.7)) { G.toast('💪 줄 잡을 자리가 막혀 있어요. 마당 위를 비워 줘요'); return false; }
    if (P.crouch) P.setCrouch(false);
    const [fx, fz] = DIRS[ss.y.d];
    mine = true; P.zipRide = hold; P.yaw = Math.atan2(-fx, -fz); P.pitch = -0.08; P.vy = 0;
    again = null; jumpPrev = true;
    return true;
  }
  function letGo() {
    if (!mine) return;
    mine = false; if (P.zipRide === hold) P.zipRide = null; P.vy = 0;
    const b = $('tugBar'), h = $('tugHud'); if (b) b.hidden = true; if (h) h.hidden = true;
  }
  let jumpPrev = false;
  function hold(dt, inp) {
    if (!ss || P.fly) { quit(); return; }
    if (P.crouch) { P.setCrouch(false); const b = $('bCrouch'); if (b) b.classList.remove('on'); quit('💪 줄을 놓았어요'); return; }
    const [f, r] = SLOT[who] || SLOT.jh, p = at(ss.y, f - shown * SHIFT, r);
    if (!P.hit(p.x, ss.y.y, p.z, 1.7)) { P.x = p.x; P.z = p.z; }
    P.y = ss.y.y; P.vy = 0; P.ground = true;
    if (inp.jump && !jumpPrev) pull();
    jumpPrev = !!inp.jump;
  }
  function quit(msg) {
    if (ss && mine) pub({ k: 'quit', id: ss.id });
    const solo = ss && !(ss.join[other()] > time - 4);
    letGo();
    if (solo || (ss && ss.host === who)) ss = null; // 형제가 남아 있으면 형제 기기가 이어서 해요
    if (msg) G.toast(msg);
  }

  // ---------- 시작 · 같이 하기 ----------
  function start(y) {
    ss = { id: (Math.random() * 1e9 | 0).toString(36), y, host: who, ps: 0, ph: 'count', t: 0, join: {}, last: time };
    ss.join[who] = time; beatN = -1; lastBeat = -1; shown = 0; stT = 0;
    if (!grab()) { ss = null; return; }
    snd('click');
    G.toast('💪 줄을 꽉 잡았어요! 북이 "둥!" 할 때 [영차!]를 눌러요' + (online() ? ' · ' + name(other()) + '도 시작 블록을 누르면 같이 당겨요' : ''));
  }
  function join() {
    ss.join[who] = time; beatN = Math.floor(ss.t / BEAT); lastBeat = -1;
    if (!grab()) return;
    pub({ k: 'join', id: ss.id }); snd('yay');
    G.toast('🤝 ' + josa(name(other()), '이랑', '랑') + ' 같은 편! 둥! 할 때 같이 영차!');
  }
  Tg.owns = v => is(v) && mode === 'creative';
  Tg.cls = 'tug';
  Tg.label = t => ss && same(ss.y, t) && (ss.ph === 'count' || ss.ph === 'play') ? '🤝 같이 당기기' : '💪 줄다리기';
  Tg.busy = () => mine;
  Tg.useBlock = function (t) {
    if (mode !== 'creative') return false;
    const y = yardOf(t.x, t.y, t.z); if (!y || mine) return true;
    if (P.zipRide) return true;
    if (P.fly) { G.toast('💪 날기를 끄고 당겨요'); return true; }
    if (ss && same(ss.y, y) && (ss.ph === 'count' || ss.ph === 'play')) { join(); return true; }
    start(y); return true;
  };

  // ---------- 영차! ----------
  function pull() {
    if (!ss || !mine || ss.ph !== 'play') return;
    const n = Math.round(ss.t / BEAT), off = Math.abs(ss.t - n * BEAT);
    if (n === lastBeat) return; // 북 한 번에 한 번만
    lastBeat = n;
    const good = off <= OKT, b = $('tugGo');
    if (b) { b.classList.remove('good', 'weak'); void b.offsetWidth; b.classList.add(good ? 'good' : 'weak'); }
    push = good ? 1 : 0.45;
    snd(good ? 'heave' : 'thud');
    if (good) { const p = at(ss.y, 5.4, 0); G.FX.pop(p.x, ss.y.y + 1.2, p.z, 0xffe14d, 6, 1.6); }
    if (ss.host === who) ss.ps += good ? GOOD : WEAK; else pub({ k: 'pull', id: ss.id, g: good ? 1 : 0 });
  }
  function setPh(ph) {
    if (ss.ph === ph) return;
    ss.ph = ph; if (ph !== 'win' && ph !== 'lose') return;
    ss.endT = 0;
    const g = at(ss.y, 11, 0), near = Math.hypot(P.x - g.x, P.z - g.z) < 40, duo = ss.join[who] > time - 5 && ss.join[other()] > time - 5;
    if (ph === 'win' && near) {
      snd('boom'); setTimeout(() => snd('yay'), 300);
      G.FX.fireworks(g.x, ss.y.y + 4, g.z, duo ? 9 : 6); G.FX.pop(g.x, ss.y.y + 0.3, g.z, 0xd9c9a0, 20, 3);
      if (mine) G.toast(duo ? '🎉 ' + josa(name(other()), '이랑', '랑') + ' 둘이 힘을 합쳐 이겼어요! 골렘이 엉덩방아 쿵!' : '🎉 이겼어요! 골렘이 엉덩방아 쿵!');
    } else if (ph === 'lose' && mine) { snd('oops'); G.toast('😆 골렘이 이번엔 더 셌어요! 북소리 "둥!"에 맞춰 한 번 더!'); }
  }

  // ---------- 신호 ----------
  function onMsg(d) {
    if (mode !== 'creative' || !d || d.from !== other() || dup(d)) return;
    if (d.k === 'st') {
      if (!Array.isArray(d.at)) return;
      const y = yardOf(d.at[0] | 0, d.at[1] | 0, d.at[2] | 0); if (!y) return;
      if (ss && ss.id !== d.id) {
        const live = ss.ph === 'count' || ss.ph === 'play';
        if (mine && live) { // 둘이 동시에 시작했어요 → 진혁이 것으로 모아요
          if (!same(ss.y, y) || who === 'jh') return;
          ss.id = d.id; ss.host = d.from; pub({ k: 'join', id: d.id });
        } else { if (mine) letGo(); ss = null; }
      }
      if (ss && ss.host === who && who === 'jh') return; // 같은 놀이에 방장이 둘이면 진혁이 기기가 계산해요
      if (!ss) {
        ss = { id: String(d.id), y, host: d.from, ps: 0, ph: 'count', t: +d.t || 0, join: {}, last: time }; stq = 0; shown = 0;
        if (Math.hypot(P.x - y.x, P.z - y.z) < 60) G.toast('💪 ' + josa(name(d.from), '이가', '가') + ' 골렘이랑 줄다리기를 해요! 시작 블록을 누르면 같은 편으로 당겨요');
      }
      if (d.q <= stq) return; stq = d.q;
      ss.host = d.from; ss.last = time; ss.join[d.from] = d.h ? time : -99;
      ss.ps = Math.max(LOSE, Math.min(WIN, +d.ps || 0));
      if (ss.ph === 'count' && d.ph === 'play') { ss.t = 0; beatN = -1; lastBeat = -1; }
      if (['count', 'play', 'win', 'lose'].includes(d.ph)) setPh(d.ph);
      if (Math.abs(ss.t - d.t) > 4) { ss.t = +d.t || 0; beatN = Math.floor(ss.t / BEAT); }
    } else if (ss && d.id === ss.id) {
      if (d.k === 'join') { if (!(ss.join[d.from] > time - 5) && mine) { G.toast('🤝 ' + josa(name(d.from), '이가', '가') + ' 줄을 같이 잡았어요! 영차영차!'); snd('clap'); } ss.join[d.from] = time; }
      else if (d.k === 'pull') { ss.join[d.from] = time; if (ss.host === who && ss.ph === 'play') ss.ps += d.g ? GOOD : WEAK; }
      else if (d.k === 'quit') { ss.join[d.from] = -99; if (ss.host === d.from) { if (mine) { ss.host = who; stT = 0; } else ss = null; } }
    }
  }

  // ---------- 골렘 · 줄 모형 ----------
  const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
  function merge(list) { // [가로, 높이, 깊이, 색, x, y, z]
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const b of list) {
      const g = new THREE.BoxGeometry(b[0], b[1], b[2]).toNonIndexed(); g.translate(b[4], b[5], b[6]); c.setHex(b[3]);
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeBoundingSphere(); return geo;
  }
  let M = null;
  // 순둥이 골렘: 크림색 돌 + 웃는 얼굴 + 발그레 볼 + 머리 위 새싹 꽃 (앞쪽이 +z). 목욕 놀이(bath.js)도 색만 바꿔 같이 써요
  Tg.golem = function (C) {
    const { ST, S2, MO, EE } = Object.assign({ ST: 0xd9ccb0, S2: 0xbfae8c, MO: 0x7cc95a, EE: 0xeee4cc }, C), K = 0x3b2c20, PK = 0xff9aa6;
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(new THREE.Mesh(merge([
      [1.5, 1.15, 0.95, ST, 0, 0.75, 0], [0.8, 0.5, 0.06, EE, 0, 0.65, 0.48], [1.1, 0.14, 0.9, MO, -0.15, 1.36, -0.03],
      [1.05, 0.85, 0.85, ST, 0, 1.85, 0.05], [1.08, 0.16, 0.88, MO, 0, 2.3, 0.04],
      [0.15, 0.2, 0.04, K, -0.24, 1.95, 0.48], [0.15, 0.2, 0.04, K, 0.24, 1.95, 0.48], [0.05, 0.06, 0.03, 0xffffff, -0.21, 2.0, 0.5], [0.05, 0.06, 0.03, 0xffffff, 0.27, 2.0, 0.5],
      [0.16, 0.1, 0.03, PK, -0.4, 1.78, 0.48], [0.16, 0.1, 0.03, PK, 0.4, 1.78, 0.48],
      [0.3, 0.06, 0.04, K, 0, 1.66, 0.48], [0.07, 0.07, 0.04, K, -0.17, 1.71, 0.48], [0.07, 0.07, 0.04, K, 0.17, 1.71, 0.48],
      [0.05, 0.28, 0.05, 0x4f9a3a, 0.2, 2.5, 0], [0.28, 0.07, 0.28, 0xffe14d, 0.2, 2.66, 0], [0.12, 0.09, 0.12, 0xff8a3d, 0.2, 2.69, 0]]), VC));
    const lim = (geo, x, y, z, par) => { const p = new THREE.Group(); p.position.set(x, y, z); p.add(new THREE.Mesh(geo, VC)); par.add(p); return p; };
    const ag = merge([[0.42, 1.0, 0.42, ST, 0, -0.45, 0], [0.5, 0.4, 0.5, S2, 0, -1.0, 0], [0.44, 0.14, 0.44, MO, 0, 0.02, 0]]);
    const lg = merge([[0.55, 0.65, 0.55, S2, 0, -0.3, 0], [0.6, 0.16, 0.72, ST, 0, -0.58, 0.07]]);
    const aL = lim(ag, 0.92, 1.15, 0.05, body), aR = lim(ag, -0.92, 1.15, 0.05, body), lL = lim(lg, 0.38, 0.22, 0, body), lR = lim(lg, -0.38, 0.22, 0, body);
    body.position.y = 0.45;
    return { g, body, aL, aR, lL, lR };
  };
  function model() {
    const { g, body, aL, aR, lL, lR } = Tg.golem();
    const rope = new THREE.Group();
    const L = 10.2, rm = []; for (let i = 0; i < 34; i++) rm.push([0.11, 0.11, L / 34 + 0.01, i % 2 ? 0xc99a5a : 0xe2bd7c, 0, 0, (i + 0.5) * L / 34]);
    rope.add(new THREE.Mesh(merge(rm), VC));
    const rib = new THREE.Mesh(merge([[0.24, 0.24, 0.26, 0xe74c3c, 0, 0, 0], [0.07, 0.62, 0.22, 0xe74c3c, 0.02, -0.34, 0]]), VC); rib.position.z = 6.4; rope.add(rib); // 줄 시작이 f=0.6 → 리본은 f=7
    G.scene.add(g); G.scene.add(rope); g.visible = rope.visible = false;
    M = { g, body, aL, aR, lL, lR, rope };
  }
  let scanT = 0, yard = null;
  function scan() { // 가장 가까운 마당 하나에만 골렘이 서 있어요
    let best = null, bd = 60; const e = W.edits;
    for (const k in e) { if (!is(e[k])) continue; const c = k.split(',').map(Number), d = Math.hypot(P.x - c[0], P.z - c[2]); if (d < bd && is(W.get(c[0], c[1], c[2]))) { bd = d; best = c; } }
    yard = best ? yardOf(best[0], best[1], best[2]) : null;
  }
  function draw(dt) {
    const y = ss ? ss.y : yard;
    if (!y) { if (M) M.g.visible = M.rope.visible = false; return; }
    if (!M) model();
    const [fx, fz] = DIRS[y.d], ph = ss ? ss.ph : 'idle', sf = shown * SHIFT;
    const rot = Math.atan2(fx, fz), gp = at(y, 11.9 - sf - (ph === 'win' ? 0.5 : 0), 0), rp = at(y, 0.6 - sf, 0);
    M.g.visible = true; M.g.position.set(gp.x, y.y, gp.z); M.g.rotation.y = rot + Math.PI;
    M.rope.visible = true; M.rope.position.set(rp.x, y.y + (ph === 'win' ? 0.35 : 0.98) + (ph === 'play' ? Math.sin(time * 22) * 0.012 : 0), rp.z); M.rope.rotation.y = rot;
    let lean = 0, by = 0.45 + 0, arm = -1.25, leg = 0, hop = 0;
    const beat = ss ? (ss.t % BEAT) / BEAT : 0;
    if (ph === 'idle') { by += Math.sin(time * 2) * 0.02; arm = -1.1; }
    else if (ph === 'count') { lean = -0.05; by += Math.sin(time * 4) * 0.02; }
    else if (ph === 'play') { gPull += ((beat < 0.3 ? 1 : 0) - gPull) * Math.min(1, dt * 10); lean = -0.14 - gPull * 0.14 + Math.max(0, shown) * 0.2; leg = -0.3; }
    else if (ph === 'win') { const k = Math.min(1, ss.endT / 0.35); by = 0.45 - k * 0.32 + (ss.endT < 0.7 ? Math.sin(Math.min(1, ss.endT / 0.7) * Math.PI) * 0.35 : 0); leg = -1.45 * k; lean = -0.2 * k + Math.sin(time * 5) * 0.05; arm = -0.3 - k * 0.4; }
    else if (ph === 'lose') { hop = Math.abs(Math.sin(time * 7)) * 0.28; arm = -2.7 + Math.sin(time * 14) * 0.2; }
    M.body.position.y = by + hop; M.body.rotation.x = lean;
    M.aL.rotation.x = M.aR.rotation.x = arm; M.aL.rotation.z = -(M.aR.rotation.z = ph === 'lose' || ph === 'win' ? 0 : 0.5);
    M.lL.rotation.x = leg; M.lR.rotation.x = ph === 'play' ? -leg * 0.6 : leg;
  }

  // ---------- 화면 단추 ----------
  function ui() {
    const bar = $('tugBar'), hud = $('tugHud'); if (!bar) return;
    const city = G.ui && G.ui.isCity && G.ui.isCity();
    if (again && (mine || time > again.until || Math.hypot(P.x - again.y.x, P.z - again.y.z) > 12 || !yardOf(again.y.x, again.y.y, again.y.z))) again = null;
    const show = !city && (mine || !!again);
    bar.hidden = !show; document.body.classList.toggle('tugging', show); hud.hidden = city || !mine;
    if (!show) return;
    const go = $('tugGo'), t = !mine ? '💪 한 번 더!' : ss.ph === 'count' ? '준비… ' + Math.max(1, Math.ceil(3 - ss.t)) : ss.ph === 'play' ? '영차!' : ss.ph === 'win' ? '🎉 이겼다!' : '😆 아이쿠';
    if (go.dataset.t !== t) { go.textContent = t; go.dataset.t = t; }
    if (!mine) return;
    const tip = ss.ph === 'play' ? (ss.t > TIRED ? '골렘이 지쳤어요! 지금이에요!' : '둥! 할 때 영차!') : ss.ph === 'count' ? '리본을 초록 줄까지 당겨요' : '';
    if ($('tugTip').textContent !== tip) $('tugTip').textContent = tip;
    // 왼쪽이 우리 쪽(초록), 오른쪽이 골렘 쪽
    $('tugMark').style.left = (50 - Math.max(-1, Math.min(1, shown)) * 42) + '%';
  }
  function press() { if (mine) pull(); else if (again && !P.zipRide && !P.fly) { const y = again.y; if (ss && same(ss.y, y) && (ss.ph === 'count' || ss.ph === 'play')) join(); else { ss = null; start(y); } } }
  if ($('tugGo')) $('tugGo').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); press(); });
  if ($('tugX')) $('tugX').addEventListener('click', e => { e.stopPropagation(); if (mine) quit('💪 줄을 놓았어요'); again = null; });

  // ================= 시작 · 매 프레임 =================
  Tg.init = function (w, m) {
    letGo(); who = w; mode = m; ss = null; again = null; yard = null; scanT = 0; shown = 0; stq = 0;
    document.body.classList.remove('tugging');
    if (M) M.g.visible = M.rope.visible = false;
    for (const id of ['tugBar', 'tugHud']) { const el = $(id); if (el) el.hidden = true; }
  };
  Tg.update = function (dt, o) {
    if (mode !== 'creative') return;
    time += dt;
    scanT -= dt; if (scanT <= 0) { scanT = 1; scan(); }
    if (ss && !yardOf(ss.y.x, ss.y.y, ss.y.z)) { if (mine) { letGo(); G.toast('💪 시작 블록이 없어져서 끝났어요'); } ss = null; }
    if (ss && mine && o && o.cityView) quit('💪 줄을 놓았어요');
    if (ss) {
      ss.t += dt; if (ss.endT !== undefined) ss.endT += dt;
      if (mine) ss.join[who] = time;
      const iHost = ss.host === who;
      if (ss.ph === 'count' && mine && Math.floor(ss.t) !== beatN && ss.t < 3) { beatN = Math.floor(ss.t); snd('note', beatN, 0.7); }
      if (iHost && ss.ph === 'count' && ss.t >= 3) { ss.ph = 'play'; ss.t = 0; beatN = -1; lastBeat = -1; }
      if (ss.ph === 'play') {
        const n = Math.floor(ss.t / BEAT);
        if (n !== beatN) {
          beatN = n;
          if (mine) { snd('drum'); const b = $('tugGo'); if (b) { b.classList.remove('beat'); void b.offsetWidth; b.classList.add('beat'); } }
          if (iHost && n > 0) { const duo = ss.join[other()] > time - 4; ss.ps -= (duo ? PULL2 : PULL1) * (ss.t > TIRED ? 0.35 : 1); }
        }
        if (iHost) { if (ss.ps >= WIN) { ss.ps = WIN; setPh('win'); stT = 0; } else if (ss.ps <= LOSE) { ss.ps = LOSE; setPh('lose'); stT = 0; } }
      }
      if (iHost) { stT -= dt; if (stT <= 0) { stT = 0.2; if (online()) pub({ k: 'st', id: ss.id, at: [ss.y.x, ss.y.y, ss.y.z], ps: +ss.ps.toFixed(2), ph: ss.ph, t: +ss.t.toFixed(2), h: mine ? 1 : 0 }); } }
      else {
        if (mine) { hbT -= dt; if (hbT <= 0) { hbT = 1; pub({ k: 'join', id: ss.id }); } }
        if (time - ss.last > 3) { if (mine && (ss.ph === 'count' || ss.ph === 'play')) { ss.host = who; ss.join[other()] = -99; } else { letGo(); ss = null; } }
      }
    }
    if (ss && ss.endT > 3) { // 끝: 줄을 놓고 [한 번 더!]
      const y = ss.y, was = mine; letGo(); ss = null; if (was) again = { y, until: time + 12 };
    }
    const want = ss ? (ss.ps >= 0 ? ss.ps / WIN : ss.ps / -LOSE) : 0;
    push = Math.max(0, push - dt * 4);
    shown += (want - shown) * Math.min(1, dt * 7);
    draw(dt); ui();
  };
  G.Net.on('tug/', 'tug/+', onMsg);
  Tg._dbg = () => ({ ss, mine, shown, yard, again });
  Tg._test = { pull, start, yardOf };
})(window.G);
