// J-City — 새 놀이 12/25: 🍂 낙엽 산더미 풍덩! (J12/25-2) · 왕국
// 여드레에 한 번 낮에 바람이 휘잉~ 우리 마을 길에 낙엽 무더기가 수북 (혼자 12개 · 형제가 들어와 있으면 16개)
//   무더기 옆에서 [🧹 쓸기]를 꾹 누르고 있으면 낙엽이 광장 큰 더미로 휙휙 날아가요. 가끔 낙엽 속에서 고슴도치·개구리·무당벌레가 "깜짝이야!"
//   다 모으면 큰 더미 위로 가서 [🍂 풍덩!] → 폴짝 뛰어올라 낙엽 속으로 풍덩, 낙엽이 펑! 둘이 3초 안에 같이 뛰면 두 배로 펑
//   그러면 다람쥐가 도토리를 선물해요 → 같이 한 둘 다 코인 20 (하루 한 번). 화면엔 합친 수만 보여요
//   안 쓸어도 밤이 되면 바람이 다 데려가요
// 함께하기: 무더기 자리·쓴 무더기는 마을 주인 기기가 정해요. 형제는 'sw'(쓴 무더기)·'jp'(풍덩)를 보내요. 신호 'lf/' st · sw · jp
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const L = G.Leaves = {};
  const COIN = 20, NEAR = 2.7, SWEEP = 1.0, PILE = 4.2, BOTH = 3;
  const LEAFC = [0xe8792b, 0xd9452b, 0xf2b632, 0xb5652a, 0xf08c3a];
  const CRIT = [{ n: '고슴도치', c: 0x8b6a4a }, { n: '개구리', c: 0x6fcf6a }, { n: '무당벌레', c: 0xe2453c }];
  let who = null, mode = null, time = 0, ev = {}, at0 = 50, at0Day = -1, sendT = 0, lastQ = 0, paid = {}, hold = false, prog = 0, progI = -1, myJ = 0, fly = [], pops = [], tagS = {}, jumpR = null;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('lf/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const cnt = m => { let n = 0; while (m) { n += m & 1; m >>>= 1; } return n; };
  const allDone = e => cnt(e.done) >= e.hp.length;

  // ---------- 모형: 큰 더미 · 작은 무더기 · 날아가는 잎 · 깜짝 손님 · 다람쥐 ----------
  const VC = Y.VC;
  function heapGeo(seed, big) {
    const L0 = [], n = big ? 46 : 14, R = big ? 2.2 : 0.75;
    for (let i = 0; i < n; i++) { const a = Y.rnd(seed, i) * 6.283, r = Math.sqrt(Y.rnd(seed + 'r', i)) * R, h = (1 - r / R) * (big ? 1.6 : 0.45); L0.push([0.42, 0.12, 0.34, LEAFC[i % 5], Math.cos(a) * r, 0.08 + h * Y.rnd(seed + 'h', i), Math.sin(a) * r]); }
    return Y.merge(L0);
  }
  function critter(k) {
    const c = CRIT[k].c, Lb = k === 0 ? [[0.6, 0.4, 0.45, c, 0, 0.22, 0], [0.24, 0.2, 0.22, 0xe8d2b0, -0.36, 0.2, 0], [0.06, 0.06, 0.06, 0x222222, -0.48, 0.24, 0], [0.5, 0.12, 0.5, 0x5a4330, 0.04, 0.46, 0]]
      : k === 1 ? [[0.55, 0.32, 0.5, c, 0, 0.18, 0], [0.16, 0.16, 0.16, c, -0.18, 0.38, -0.14], [0.16, 0.16, 0.16, c, -0.18, 0.38, 0.14], [0.06, 0.08, 0.08, 0x222222, -0.26, 0.42, -0.14], [0.06, 0.08, 0.08, 0x222222, -0.26, 0.42, 0.14]]
        : [[0.4, 0.26, 0.4, c, 0, 0.15, 0], [0.18, 0.16, 0.22, 0x222222, -0.24, 0.14, 0], [0.1, 0.05, 0.1, 0x222222, 0.05, 0.29, -0.08], [0.1, 0.05, 0.1, 0x222222, 0.05, 0.29, 0.1]];
    const m = new THREE.Mesh(Y.merge(Lb), VC); G.scene.add(m); return m;
  }
  function squirrel() { const m = new THREE.Mesh(Y.merge([[0.5, 0.55, 0.4, 0xc0703a, 0, 0.3, 0], [0.4, 0.4, 0.38, 0xc0703a, -0.08, 0.78, 0], [0.1, 0.16, 0.1, 0xc0703a, -0.08, 1.04, -0.12], [0.1, 0.16, 0.1, 0xc0703a, -0.08, 1.04, 0.12], [0.06, 0.08, 0.08, 0x222222, -0.29, 0.82, -0.1], [0.06, 0.08, 0.08, 0x222222, -0.29, 0.82, 0.1], [0.3, 0.8, 0.36, 0xd98a4a, 0.36, 0.6, 0], [0.24, 0.26, 0.24, 0x8b5a2b, -0.36, 0.5, 0], [0.26, 0.08, 0.26, 0x5a3a22, -0.36, 0.65, 0]]), VC); m.visible = false; G.scene.add(m); return m; }
  function build(e) {
    e.g = new THREE.Group(); G.scene.add(e.g);
    e.pile = new THREE.Mesh(heapGeo(e.id + 'P', true), VC); e.pile.position.set(e.x, e.y, e.z); e.g.add(e.pile);
    e.ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.75, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); e.ring.rotation.x = -Math.PI / 2; e.ring.position.set(e.x, e.y + 0.05, e.z); e.g.add(e.ring);
    e.hm = e.hp.map((h, i) => { const m = new THREE.Mesh(heapGeo(e.id + 'h' + i, false), VC); m.position.set(h[0], h[1], h[2]); e.g.add(m); return m; });
    e.sq = squirrel(); e.g.add(e.sq);
    e.sign = Y.tag('🍂 낙엽 더미', 2.6); e.sign.position.set(e.x, e.y + 3.6, e.z); e.g.add(e.sign);
  }
  function drop(w) { const e = ev[w]; if (!e) return; G.scene.remove(e.g); e.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); delete ev[w]; }
  function say(k, x, y, z, t, w) { let s = tagS[k]; if (!s) { s = tagS[k] = { s: Y.tag(k, 2), t: 0 }; G.scene.add(s.s); } s.t = t; s.s.visible = true; s.s.position.set(x, y, z); s.s.scale.set(w || 2, (w || 2) * 0.375, 1); }
  // 낙엽이 휙휙 큰 더미로
  const leafGeo = new THREE.BoxGeometry(0.3, 0.06, 0.24), leafMat = LEAFC.map(c => new THREE.MeshLambertMaterial({ color: c }));
  function whoosh(e, h) { for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(leafGeo, leafMat[i % 5]); G.scene.add(m); fly.push({ m, a: [h[0] + (Math.random() - 0.5), h[1] + 0.3, h[2] + (Math.random() - 0.5)], b: [e.x + (Math.random() - 0.5) * 2.4, e.y + 0.6 + Math.random(), e.z + (Math.random() - 0.5) * 2.4], t: -i * 0.06, d: 0.9 + Math.random() * 0.3, s: Math.random() * 6 }); } }
  function burst(e, big) { const n = big ? 40 : 22; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(leafGeo, leafMat[i % 5]); G.scene.add(m); const a = Math.random() * 6.283, r = 2 + Math.random() * (big ? 6 : 3.5); fly.push({ m, a: [e.x, e.y + 1, e.z], b: [e.x + Math.cos(a) * r, e.y + 0.1, e.z + Math.sin(a) * r], t: 0, d: 1.4 + Math.random() * 0.8, s: Math.random() * 6, up: 4 + Math.random() * (big ? 5 : 3) }); } G.FX.pop(e.x, e.y + 2, e.z, 0xf2b632, big ? 30 : 16, 3); }
  function surprise(h, k) { const m = critter(k); m.position.set(h[0], h[1], h[2]); pops.push({ m, t: 0, x: h[0], y: h[1], z: h[2], r: Math.random() * 6.28 }); say('깜짝이야!', h[0], h[1] + 1.6, h[2], 1.6, 2); Y.snd('peep', 0.8); G.toast('😲 낙엽 속에 ' + Y.josa(CRIT[k].n, '이', '가') + ' 숨어 있었어요! "깜짝이야!"'); }

  // ---------- 규칙 (마을 주인 기기) ----------
  function heaps(cx, cz, id, n) {
    const out = [];
    for (let t = 0; t < 900 && out.length < n; t++) {
      const a = Y.rnd(id + 'a', t) * 6.283, r = 7 + Y.rnd(id + 'r', t) * 24, x = Math.floor(cx + Math.cos(a) * r) + 0.5, z = Math.floor(cz + Math.sin(a) * r) + 0.5, y = Y.groundOk(Math.floor(x), Math.floor(z));
      if (!y || Y.inBld(Math.floor(x), Math.floor(z), 1) || out.some(h => Math.hypot(h[0] - x, h[2] - z) < 4)) continue;
      out.push([x, y, z]);
    }
    return out;
  }
  function begin() {
    const p = Y.flat(G.home.x, G.home.z, 9, 30, 2) || Y.flat(G.home.x, G.home.z, 4, 34, 2); if (!p) return false;
    const id = (Math.random() * 1e9 | 0).toString(36), n = online() ? 16 : 12, hp = heaps(p.x, p.z, id, n);
    if (hp.length < 6) return false;
    const crit = hp.map((h, i) => (i % 4 === 2 ? (i >> 2) % 3 : -1));
    const e = ev[who] = { id, x: p.x, y: p.y, z: p.z, hp, crit, done: 0, last: time, jp: {}, fin: 0, duo: 0, over: 0, helped: false };
    build(e); store.set('jc-leaves-' + who, String(C().day)); sendT = 0; Y.snd('whoosh');
    G.toast('🍂 바람이 휘잉~ 마을에 낙엽이 수북수북! 무더기 옆에서 [🧹 쓸기]를 꾹 눌러 큰 더미로 모아요'); return true;
  }
  function sweptBy(e, i, w) { // 무더기 하나 끝 (주인 기기 · 또는 형제 화면에서 먼저 보여 주기)
    if (i < 0 || i >= e.hp.length || e.done >> i & 1) return;
    e.done |= 1 << i; e.hm[i].visible = false; whoosh(e, e.hp[i]); Y.snd('whoosh');
    if (e.crit[i] >= 0) surprise(e.hp[i], e.crit[i]);
    if (w && w !== who) e.helped = true;
    if (allDone(e)) { Y.snd('fanfare'); G.toast('🍂 낙엽을 다 모았어요! 큰 더미 위로 가서 [🍂 풍덩!]'); }
  }
  function pay(e, help) {
    if (paid[e.id]) return; paid[e.id] = 1;
    const k = 'jc-leafpay-' + who; if (store.get(k) === String(C().day)) { G.toast('🐿 다람쥐가 도토리를 줬어요! (코인은 오늘 이미 받았어요)'); return; }
    store.set(k, String(C().day)); C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    G.toast('🐿 다람쥐가 "고마워!" 도토리 선물! ' + (help ? '둘 다 ' : '') + '코인 +' + COIN);
  }
  function finish(e, duo) {
    if (e.fin) return; e.fin = 0.001; e.duo = duo ? 1 : 0; burst(e, duo); if (duo) { setTimeout(() => burst(e, true), 250); G.toast('🤝 둘이 풍덩! 낙엽이 두 배로 펑펑!'); Y.snd('clap'); }
    Y.snd('boom'); setTimeout(() => Y.snd('yay'), 300); sendT = 0;
  }

  // ---------- 신호 ----------
  G.Net.on('lf/', 'lf/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st') {
      const p = (d.p || []).map(Number); let e = ev[d.from];
      if (!e || e.id !== d.id) {
        if (d.o || p.length !== 3 || !p.every(Number.isFinite) || !Array.isArray(d.hp)) return; drop(d.from);
        const hp = d.hp.slice(0, 20).map(h => (Array.isArray(h) ? h.map(Number) : [0, 0, 0])).filter(h => h.length === 3 && h.every(Number.isFinite));
        e = ev[d.from] = { id: String(d.id).slice(0, 12), x: p[0], y: p[1], z: p[2], hp, crit: (d.cr || []).slice(0, hp.length).map(v => v | 0), done: 0, last: time, jp: {}, fin: 0, duo: 0, over: 0, helped: false }; build(e);
        G.toast('🍂 ' + name(d.from) + ' 마을에 낙엽이 수북수북! 같이 쓸어 볼까요? [메뉴] → ' + name(d.from) + ' 마을 가기');
      }
      e.last = time; const m = d.d | 0; for (let i = 0; i < e.hp.length; i++) if (m >> i & 1 && !(e.done >> i & 1)) sweptBy(e, i, d.from);
      if (d.f && !e.fin) { finish(e, !!d.u); if (e.mine) pay(e, true); }
      if (d.o && !e.over) e.over = 0.001;
    } else if (d.k === 'sw') { const e = ev[who]; if (e && e.id === d.id) { sweptBy(e, d.i | 0, d.from); e.helped = true; sendT = 0; } }
    else if (d.k === 'jp') { const e = ev[who]; if (e && e.id === d.id && allDone(e) && !e.fin) { e.jp[d.from] = time; e.helped = true; check(e); } }
  });
  function check(e) { // 주인 기기: 풍덩한 사람이 있으면 끝 (둘이 3초 안이면 두 배)
    if (e.fin || !e.jp[who] && !e.jp[other()]) return;
    const a = e.jp[who], b = e.jp[other()], duo = a && b && Math.abs(a - b) <= BOTH;
    const wait = online() && e.helped && !(a && b) && time - (a || b) < BOTH; // 형제를 3초 기다려요
    if (wait) return;
    finish(e, duo); if (e.mine) pay(e, e.helped);
  }

  // ---------- 내 화면 ----------
  const free = () => !P.zipRide && !P.pig && !P.fly;
  function near() {
    let best = null, bd = 1e9;
    for (const w in ev) { const e = ev[w]; if (e.over || e.fin) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = { e, w, d }; } }
    if (!best) return null;
    const e = best.e; let hi = -1, hd = 1e9; e.hp.forEach((h, i) => { if (e.done >> i & 1) return; const d = Math.hypot(h[0] - P.x, h[2] - P.z); if (d < hd) { hd = d; hi = i; } });
    best.hi = hi; best.hd = hd; return best;
  }
  function jumpRide(dt) { // 폴짝 뛰어올라 더미 속으로 풍덩
    const j = jumpR; j.t += dt; const k = Math.min(1, j.t / 1.1);
    P.x = j.x0 + (j.e.x - j.x0) * k; P.z = j.z0 + (j.e.z - j.z0) * k; P.y = j.y0 + (j.e.y + 0.3 - j.y0) * k + Math.sin(k * Math.PI) * 4.5; P.vy = 0; P.ground = false;
    if (k >= 1) { P.zipRide = null; jumpR = null; P.y = j.e.y + 0.3; burst(j.e, false); Y.snd('splash'); }
  }
  L.jump = function () {
    const q = near(); if (!q || !allDone(q.e) || q.d > PILE || !free() || q.e.fin) return;
    jumpR = { e: q.e, t: 0, x0: P.x, y0: P.y, z0: P.z }; P.zipRide = jumpRide; Y.snd('boing'); q.e.mine = true; myJ = time;
    if (q.w === who) { q.e.jp[who] = time; check(q.e); } else pub({ k: 'jp', id: q.e.id });
  };
  function sweep(dt) {
    const q = near(); if (!q || q.hi < 0 || q.hd > NEAR || !free() || !hold) { if (progI >= 0 && (!q || q.hi !== progI)) { prog = 0; progI = -1; } return; }
    if (progI !== q.hi) { progI = q.hi; prog = 0; }
    prog += dt / SWEEP; if (Math.random() < dt * 6) { const h = q.e.hp[q.hi]; G.FX.pop(h[0], h[1] + 0.3, h[2], LEAFC[Math.random() * 5 | 0], 2, 1.2); }
    if (prog >= 1) {
      prog = 0; progI = -1; q.e.mine = true;
      if (q.w === who) { sweptBy(q.e, q.hi, who); sendT = 0; } else { sweptBy(q.e, q.hi, who); pub({ k: 'sw', id: q.e.id, i: q.hi }); }
    }
  }
  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], far = Math.hypot(e.x - P.x, e.z - P.z) > 120; e.g.visible = !far; if (far) continue;
      const k = cnt(e.done) / Math.max(1, e.hp.length), s = 0.35 + k * 0.85; e.pile.scale.set(s, 0.25 + k * 1.1 + (e.fin ? 0 : 0), s);
      e.ring.visible = allDone(e) && !e.fin; if (e.ring.visible) e.ring.material.opacity = 0.4 + Math.abs(Math.sin(time * 3)) * 0.4;
      e.hm.forEach((m, i) => { if (!(e.done >> i & 1)) { m.visible = true; m.rotation.y = Math.sin(time * 1.5 + i) * 0.05; } });
      if (e.fin) { e.pile.scale.y = Math.max(0.15, e.pile.scale.y * (1 - Math.min(0.9, e.fin * 0.8))); e.sq.visible = e.fin > 0.8; if (e.sq.visible) { const q = Math.min(1, (e.fin - 0.8) / 0.6); e.sq.position.set(e.x + 3.2 - q * 0.5, e.y + Math.abs(Math.sin(time * 6)) * 0.3, e.z); e.sq.rotation.y = Math.atan2(P.x - e.x, P.z - e.z) + Math.PI / 2; if (e.fin > 1 && !e.sqSaid) { e.sqSaid = 1; say('도토리 선물!', e.x + 2.7, e.y + 2, e.z, 3, 2.4); } } }
    }
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt; const k = Math.max(0, Math.min(1, f.t / f.d)); f.m.position.set(f.a[0] + (f.b[0] - f.a[0]) * k, f.a[1] + (f.b[1] - f.a[1]) * k + Math.sin(k * Math.PI) * (f.up || 2.5), f.a[2] + (f.b[2] - f.a[2]) * k); f.m.rotation.set(time * 4 + f.s, time * 3, f.s); if (f.t > f.d + (f.up ? 1.2 : 0)) { G.scene.remove(f.m); fly.splice(i, 1); } }
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const k = p.t; p.m.position.set(p.x + Math.cos(p.r) * k * 1.4, p.y + Math.abs(Math.sin(k * 6)) * 0.5 * Math.max(0, 1 - k / 3), p.z + Math.sin(p.r) * k * 1.4); p.m.rotation.y = -p.r + Math.PI; if (k > 3.2) { p.m.scale.setScalar(Math.max(0.01, 1 - (k - 3.2) * 2)); } if (k > 3.7) { G.scene.remove(p.m); p.m.geometry.dispose(); pops.splice(i, 1); } }
    for (const k in tagS) { const s = tagS[k]; if (s.t > 0) { s.t -= dt; s.s.position.y += dt * 0.5; if (s.t <= 0) s.s.visible = false; } }
  }
  function ui(city) {
    const h = $('leafHud'), b = $('leafGo'); if (!h) return; const q = near(), on = !!q && !city && q.d < 130;
    const full = on && allDone(q.e), canJump = full && q.d < PILE && free(), canSweep = on && !full && q.hi >= 0 && q.hd < NEAR && free();
    h.hidden = !on; b.hidden = !(canJump || canSweep); document.body.classList.toggle('leafing', canJump || canSweep); if (!on) return;
    const n = cnt(q.e.done), N = q.e.hp.length;
    let t = '🍂 낙엽 ' + n + '/' + N + (online() ? ' (둘이 함께)' : '');
    if (full) t += canJump ? ' · 다 모았어요! [🍂 풍덩!]' : ' · 큰 더미로 ' + Y.arrow(q.e.x, q.e.z) + ' ' + Math.round(q.d) + '칸';
    else if (canSweep) t += ' · 꾹 누르고 있어요 ' + '▮'.repeat(Math.round(prog * 5)) + '▯'.repeat(5 - Math.round(prog * 5));
    else if (q.hi >= 0) t += ' · 가까운 무더기 ' + Y.arrow(q.e.hp[q.hi][0], q.e.hp[q.hi][2]) + ' ' + Math.round(q.hd) + '칸';
    if (h.textContent !== t) h.textContent = t;
    const bt = canJump ? '🍂 풍덩!' : '🧹 쓸기'; if (b.textContent !== bt) b.textContent = bt;
  }
  if ($('leafGo')) {
    const g = $('leafGo');
    g.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const q = near(); if (q && allDone(q.e)) L.jump(); else hold = true; });
    for (const ev2 of ['pointerup', 'pointercancel', 'pointerleave']) g.addEventListener(ev2, () => { hold = false; });
    g.addEventListener('click', e => e.stopPropagation());
  }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && $('leafGo') && !$('leafGo').hidden && !(e.target && e.target.tagName === 'INPUT')) { if (e.repeat) return; const q = near(); if (q && allDone(q.e)) L.jump(); else hold = true; } });
  addEventListener('keyup', e => { if (e.code === 'KeyE') hold = false; });

  // ================= 시작 · 매 프레임 =================
  L.init = function (w, m) {
    for (const k in ev) drop(k); who = w; mode = m; at0Day = -1; lastQ = 0; hold = false; prog = 0; progI = -1;
    if (P.zipRide === jumpRide) P.zipRide = null; jumpR = null;
    for (const f of fly) G.scene.remove(f.m); fly = []; for (const p of pops) G.scene.remove(p.m); pops = [];
    document.body.classList.remove('leafing'); for (const k in tagS) { tagS[k].t = 0; tagS[k].s.visible = false; }
    for (const id of ['leafHud', 'leafGo']) { const el = $(id); if (el) el.hidden = true; }
  };
  L.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 25; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'leaves' && !night && c.t > at0 && c.t < 165 && !o.cityView && store.get('jc-leaves-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    if (!Object.keys(ev).length && !fly.length && !pops.length) { if ($('leafHud') && !$('leafHud').hidden) ui(true); document.body.classList.remove('leafing'); return; }
    if (dt > 0 && !o.cityView) sweep(dt);
    const e = ev[who];
    if (e) {
      if (!e.fin) check(e);
      if (!e.over && night) { e.over = 0.001; sendT = 0; G.toast(e.fin ? '🍂 밤이 됐어요. 다람쥐도 집에 갔어요!' : '🍂 밤바람이 남은 낙엽을 휘잉~ 다 데려갔어요. 다음에 또 쓸어요!'); }
      if (e.fin > 14 && !e.over) { e.over = 0.001; sendT = 0; }
      sendT -= dt; if (sendT <= 0) { sendT = 0.5; if (online()) pub({ k: 'st', id: e.id, p: [e.x, e.y, e.z], hp: e.hp.map(h => h.map(v => +v.toFixed(2))), cr: e.crit, d: e.done, f: e.fin ? 1 : 0, u: e.duo, o: e.over ? 1 : 0 }); }
    }
    for (const w in ev) { const v = ev[w]; if (v.fin) v.fin += dt; if (v.over) { v.over += dt; if (v.over > 1.2) { G.FX.pop(v.x, v.y + 1, v.z, 0xf2b632, 12, 2.4); drop(w); } } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); ui(!!o.cityView);
  };
  L._dbg = () => ({ ev, prog, progI, hold }); L._begin = begin; L._hold = v => { hold = v; };
})(window.G);
