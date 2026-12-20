// J-City — 새 놀이 12/20: 🥚 똑똑똑! 커다란 알 (J12/20-2) · 왕국
// 닷새에 한 번 낮에 나보다 큰 점박이 알이 우리 마을 빈터 둥지에 있어요
//   알이 "똑똑!" 두드리면 나도 [✊ 똑똑]을 같은 수만큼! 마지막 톡 뒤 1.2초 조용하면 대답 끝. 맞으면 금이 쩌억, 틀리면 알이 갸웃(벌 없음, 다음부터는 수를 점으로 보여 줘요)
//   네 번이 다 달라요: 똑똑 → 똑…똑똑 → 쿵쿵 크게 → 이번엔 알이 나를 따라 해요. 다 맞히면 알껍데기 모자 아기 공룡이 짠! 밤까지 졸졸(형제가 있으면 번갈아)
//   둘 다 코인 20. 안 깨워도 밤에 엄마 공룡이 데려가고 다음에 또 와요
// 함께하기: 각자 자기 화면에서 듣고 대답해요. 아무나 맞히면 둘 다 성공, 몇 번째인지(n)는 마을 주인 기기가 정해요. 신호 'egg/' st · ok
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const E = G.Egg = {};
  const COIN = 20, N = 4, NEAR = 6.5, QUIET = 1.2, R = 1.3, MID = 1.75;
  let who = null, mode = null, time = 0, ev = {}, at0 = 50, at0Day = -1, sendT = 0, okT = 0, lastQ = 0, paid = {}, trail = {}, tagS = {}, mine = false;
  let L = null; // 내 화면의 듣기·대답하기: { id, n, ph: 'hear'|'say'|'echo'|'wait', t, i, c, miss }
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('egg/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  // n번째 두드림: 두드리는 때(초) 목록 — 알 번호로 정해서 두 화면이 같아요
  function beats(id, n) {
    const r = Y.rnd(id, n);
    if (n === 0) return r < 0.5 ? [0, 0.45] : [0, 0.45, 0.9];
    if (n === 1) return r < 0.34 ? [0, 0.95, 1.35] : r < 0.67 ? [0, 0.4, 1.35] : [0, 0.4, 1.35, 1.75];
    if (n === 2) return Array.from({ length: 3 + (r * 3 | 0) }, (_, i) => i * 0.55);
    return [];
  }

  // ---------- 모형: 둥지 + 점박이 알(위·아래 두 쪽) ----------
  function paint(e) { // 알 무늬 + 금 (n 만큼)
    const c = e.cv, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#fff6df'; g.fillRect(0, 0, w, h);
    const col = ['#8fd8ff', '#ffb3d1', '#a8e6a1', '#ffd777'];
    for (let i = 0; i < 34; i++) { const x = Y.rnd(e.id + 's', i) * w, y = h * (0.12 + Y.rnd(e.id + 'y', i) * 0.76), q = 10 + Y.rnd(e.id + 'r', i) * 15; g.fillStyle = col[i % 4]; for (const o of [-w, 0, w]) { g.beginPath(); g.ellipse(x + o, y, q * 1.1, q, 0, 0, 6.3); g.fill(); } }
    const line = (pts, lw) => { for (const [s, t] of [['#4a3524', lw], ['#1f140b', lw * 0.45]]) { g.strokeStyle = s; g.lineWidth = t; g.lineJoin = 'miter'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } };
    const span = [0, 0.3, 0.62, 1, 1][Math.min(4, e.n)]; if (!span) return;
    // 가운데 높이를 지그재그로 도는 금: 맞힐수록 길어지고 위아래로 갈라져요. 앞쪽(u=0.25)부터 양옆으로
    const K = Math.round(28 * span), a = []; for (let i = -K / 2; i <= K / 2; i++) a.push([(0.25 + i / 28) * w, h * 0.47 + (i & 1 ? 13 : -13)]);
    for (const o of [-w, 0, w]) { line(a.map(p => [p[0] + o, p[1]]), 7); for (let i = 1; i < a.length - 1; i += 3) { const p = a[i], s = i % 2 ? 1 : -1, l = 18 + e.n * 8; line([[p[0] + o, p[1]], [p[0] + o + 9, p[1] + s * l * 0.5], [p[0] + o - 4, p[1] + s * l]], 5); } }
  }
  function model(e) {
    const g = e.g = new THREE.Group(); g.position.set(e.x, e.y, e.z); G.scene.add(g);
    const nest = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 1.35 + (i % 3) * 0.13; nest.push([0.95, 0.2, 0.2, [0xd9a94a, 0xc08a35, 0xeac26a][i % 3], Math.cos(a) * r, 0.12 + (i % 4) * 0.13, Math.sin(a) * r]); }
    const nm = new THREE.Group(); nest.forEach((b, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[1], b[2]), hay[i % 3]); m.position.set(b[4], b[5], b[6]); m.rotation.set(0, -i / 26 * 6.283 + Math.PI / 2 + (i % 2 ? 0.35 : -0.3), (i % 3 - 1) * 0.2); nm.add(m); }); g.add(nm);
    e.cv = document.createElement('canvas'); e.cv.width = 512; e.cv.height = 256; paint(e); e.tx = new THREE.CanvasTexture(e.cv); e.mt = new THREE.MeshLambertMaterial({ map: e.tx, side: THREE.DoubleSide });
    e.egg = new THREE.Group(); e.egg.position.y = 0.15; g.add(e.egg);
    const half = (a, b) => { const q = new THREE.SphereGeometry(R, 32, 16, 0, 6.2832, a, b), uv = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (a + (1 - uv.getY(i)) * b) / Math.PI); for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * (y > 0 ? 1.5 : 1.18)); } q.computeVertexNormals(); return q; };
    const CUT = Math.PI * 0.47; e.top = new THREE.Mesh(half(0, CUT), e.mt); e.bot = new THREE.Mesh(half(CUT, Math.PI - CUT), e.mt); e.top.position.y = e.bot.position.y = R * 1.18; e.egg.add(e.bot, e.top);
  }
  const hay = [0xd9a94a, 0xc08a35, 0xeac26a].map(c => new THREE.MeshLambertMaterial({ color: c }));
  function drop(w) {
    const e = ev[w]; if (!e) return; G.scene.remove(e.g); e.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); e.tx.dispose(); e.mt.dispose();
    if (e.kid) { G.scene.remove(e.kid.o); e.kid.o.geometry.dispose(); e.kid.o.material.dispose(); } if (L && L.id === e.id) L = null; delete ev[w];
  }
  function say(k, x, y, z, t, w) { let s = tagS[k]; if (!s) { s = tagS[k] = { s: Y.tag(k, 2), t: 0 }; G.scene.add(s.s); } s.t = t; s.s.visible = true; s.s.position.set(x, y, z); s.s.scale.set(w || 2, (w || 2) * 0.375, 1); }

  // ---------- 규칙 (마을 주인 기기) ----------
  function begin() {
    const p = Y.flat(G.home.x, G.home.z, 5, 34, 2); if (!p) return false;
    const e = ev[who] = { id: (Math.random() * 1e9 | 0).toString(36), x: p.x, y: p.y, z: p.z, n: 0, duo: 0, last: time, born: 0, tilt: 0, kn: 0 };
    model(e); store.set('jc-egg-' + who, String(C().day)); mine = false; sendT = 0; Y.snd('knock'); setTimeout(() => Y.snd('knock'), 400);
    G.toast('🥚 똑똑! 어디서 나는 소리지? 마을에 커다란 알이 있어요! 화살표를 따라가 봐요'); return true;
  }
  function good(e, w) { // 이번 문제를 맞힌 사람 — 1초 뒤 다음으로(그 사이 둘 다 맞히면 "둘이 똑똑!")
    if (e.over || e.hatch) return; e.ok = e.ok || { t: 0 }; if (e.ok[w]) return; e.ok[w] = 1; if (w !== who) e.help = true; if (e.ok.jh && e.ok.jy) { e.duo++; sendT = 0; }
  }
  function next(e, n, duo) { // 금이 쩌억 (두 화면 모두)
    if (n <= e.n) return; e.n = n; e.tilt = 0.5; paint(e); e.tx.needsUpdate = true;
    Y.snd('crack'); for (let i = 0; i < 4; i++) G.FX.pop(e.x + Math.cos(i * 1.57) * 1.4, e.y + 2, e.z + Math.sin(i * 1.57) * 1.4, i % 2 ? 0xfff6df : 0xffe14d, 10, 2.6);
    if (n >= N) hatch(e);
  }
  function hatch(e) {
    e.hatch = 0.001; e.kid = G.Dino.kid(0x8ee06a); e.kid.x = e.x; e.kid.y = e.y + 0.6; e.kid.z = e.z; e.kid.r = Math.atan2(P.x - e.x, P.z - e.z); G.scene.add(e.kid.o);
    setTimeout(() => { if (!e.g.parent) return; Y.snd('boom'); Y.snd('yay'); G.FX.fireworks(e.x, e.y + 4, e.z, e.help ? 8 : 5); }, 250); trail = {};
  }
  function pay(e, help) {
    if (paid[e.id]) return; paid[e.id] = 1; C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    G.toast('🦕 짠! 아기 공룡이 태어났어요! ' + (help ? Y.josa(name(other()), '이랑', '랑') + ' 같이 깨웠어요. 둘 다 ' : '') + '코인 +' + COIN + ' · 밤까지 졸졸 따라다녀요');
  }

  // ---------- 신호 ----------
  G.Net.on('egg/', 'egg/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st') {
      const p = (d.p || []).map(Number), n = Math.max(0, Math.min(N, d.n | 0)); let e = ev[d.from];
      if (!e || e.id !== d.id) {
        if (d.o || p.length !== 3 || !p.every(Number.isFinite)) return; drop(d.from);
        e = ev[d.from] = { id: String(d.id).slice(0, 12), x: p[0], y: p[1], z: p[2], n: 0, duo: 0, last: time, born: 0, tilt: 0, kn: 0 }; model(e); mine = false;
        if (n) { e.n = Math.min(n, N - 1); paint(e); e.tx.needsUpdate = true; } if (n < N) G.toast('🥚 ' + name(d.from) + ' 마을에서 커다란 알이 똑똑 해요! 같이 깨워 볼까요? [메뉴] → ' + name(d.from) + ' 마을 가기');
      }
      e.last = time; if ((d.u | 0) > e.duo) { e.duo = d.u | 0; both(e); } e.help = !!d.h; next(e, n);
      if (n >= N && mine) pay(e, true); if (d.o && !e.over) e.over = 0.001;
    } else if (d.k === 'ok') { const e = ev[who]; if (e && e.id === d.id && (d.n | 0) === e.n) good(e, d.from); }
  });
  const both = e => { if (Math.hypot(e.x - P.x, e.z - P.z) < 40) { G.toast('🤝 둘이 똑똑! 같이 맞혔어요!'); Y.snd('clap'); G.FX.pop(e.x, e.y + 4, e.z, 0xff8fb5, 22, 3); } };

  // ---------- 내 화면: 듣고 → 두드리기 ----------
  const near = () => { let b = null, bd = 1e9; for (const w in ev) { const e = ev[w]; if (e.over || e.hatch) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = { e, d, w }; } } return b; };
  const free = () => !P.zipRide && !P.pig && !P.fly;
  function eggKnock(e, big) { e.kn = big ? 1.6 : 1; e.ky = 0; Y.snd('knock', big); say(big ? '쿵!' : '똑!', e.x + (Math.random() - 0.5) * 1.6, e.y + 4.1, e.z + (Math.random() - 0.5) * 0.6, 0.32, big ? 2.6 : 2); G.FX.pop(e.x, e.y + 2.2, e.z, 0xffe14d, big ? 8 : 4, 2); }
  E.knock = function () {
    const q = near(); if (!q || q.d > NEAR || !free() || !L) return;
    if (L.ph === 'hear') { G.toastOnce('egghear', '👂 쉿! 알이 두드리는 소리를 먼저 들어 봐요', 2); return; }
    if (L.ph !== 'say' || L.c >= 6) return;
    L.c++; L.t = 0; const a = Math.atan2(P.x - q.e.x, P.z - q.e.z); Y.snd('knock'); q.e.kn = 0.7; q.e.ky = a; G.FX.pop(q.e.x + Math.sin(a) * 1.35, q.e.y + 1.7, q.e.z + Math.cos(a) * 1.35, 0xffffff, 5, 1.6); ui(false);
  };
  function listen(dt) {
    const q = near(); if (!q || q.d > NEAR || !free()) { if (L && L.ph !== 'wait') { L.ph = 'hear'; L.t = -0.5; L.i = 0; L.c = 0; } return; }
    const e = q.e; if (!L || L.id !== e.id || L.n !== e.n) { const first = !L || L.id !== e.id; L = { id: e.id, n: e.n, ph: 'hear', t: -1.3, i: 0, c: 0, miss: 0 }; if (first) G.toastOnce('egghelp', '🥚 알이 똑똑 두드리면, 나도 똑같은 수만큼 [✊ 똑똑]!', 60); else if (e.n === N - 1) G.toastOnce('eggecho', '🥚 이번엔 알이 나를 따라 할 거예요. 마음대로 똑똑 해 봐요!', 5); else if (e.n === 2) G.toastOnce('eggbig', '🥚 우와, 이번엔 쿵쿵 크게 두드려요!', 5); }
    const b = beats(e.id, e.n), last = e.n === N - 1; L.t += dt;
    if (L.ph === 'hear') {
      if (last) { if (L.t > 0) { L.ph = 'say'; L.t = 0; L.c = 0; } return; }
      while (L.i < b.length && L.t >= b[L.i]) { eggKnock(e, e.n === 2); L.i++; }
      if (L.i >= b.length && L.t > b[b.length - 1] + 0.55) { L.ph = 'say'; L.t = 0; L.c = 0; }
    } else if (L.ph === 'say') {
      if (!L.c) { if (L.t > 7) { L.ph = 'hear'; L.t = -0.2; L.i = 0; } return; }
      if (L.t < QUIET) return;
      if (last) { L.ph = 'echo'; L.t = 0; L.i = 0; }
      else if (L.c === b.length) right(e, q.w);
      else { L.miss++; L.ph = 'hear'; L.t = -1.7; L.i = 0; e.tilt = 1.4; Y.snd('quiz', false); say('응?', e.x, e.y + 4.1, e.z, 1.2, 2.2); G.toastOnce('eggmiss', '🥚 알이 갸웃~ "응? 한 번 더!" 이번엔 동그라미도 보여 줄게요', 1); }
    } else if (L.ph === 'echo') { while (L.i < L.c && L.t >= 0.2 + L.i * 0.42) { eggKnock(e, false); L.i++; } if (L.i >= L.c && L.t > 0.2 + L.c * 0.42 + 0.4) right(e, q.w); }
    else if (L.ph === 'wait' && q.w !== who) { okT -= dt; if (okT <= 0) { okT = 0.5; pub({ k: 'ok', id: e.id, n: L.n }); } }
  }
  function right(e, w) { mine = true; L.ph = 'wait'; L.t = 0; Y.snd('quiz', true); G.toastOnce('eggok' + e.n, ['딩동댕! 알에 금이 쩍!', '맞았어요! 조금만 더!', '쿵쿵 대답 성공!', '알이 나를 따라 했어요!'][e.n], 1); if (w === who) good(e, who); else okT = 0; }

  // ---------- 아기 공룡 졸졸 ----------
  function walk(w, x, y, z) { const t = trail[w] || (trail[w] = []), a = t[0]; if (a && Math.hypot(a[0] - x, a[2] - z) > 5) t.length = 0; if (!t.length || Math.hypot(t[0][0] - x, t[0][2] - z) > 0.12) t.unshift([x, y, z]); if (t.length > 60) t.length = 60; }
  function behind(w, left) { const t = trail[w]; if (!t || !t.length) return null; for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], l = Math.hypot(a[0] - b[0], a[2] - b[2]); if (l >= left) return b; left -= l; } return t[t.length - 1]; }
  function kid(e, w, dt) {
    const k = e.kid, a = k.a.array; if (e.hatch < 2.4) { // 껍데기 위로 폴짝 나와 만세
      const q = Math.min(1, e.hatch / 0.6); k.o.position.set(e.x, e.y + 0.3 + Math.sin(q * Math.PI) * 2.4 + q * 0.75 + (q >= 1 ? Math.abs(Math.sin(time * 8)) * 0.35 : 0), e.z); k.y = e.y; k.r = Math.atan2(P.x - e.x, P.z - e.z);
    } else {
      const op = G.Net.peers[other()], ok = { [who]: Math.hypot(P.x - k.x, P.z - k.z) < 60, [other()]: online() && !!(op && op.mesh && op.mesh.visible) && Math.hypot(op.x - k.x, op.z - k.z) < 60 };
      if (e.help === false || !e.help) ok[w === who ? other() : who] = false; // 같이 깨운 사람만 번갈아
      let f = Math.floor(e.hatch / 14) % 2 ? other() : who; if (w !== who) f = Math.floor(e.hatch / 14) % 2 ? who : w; if (!ok[f]) f = f === who ? other() : who; // 14초마다 번갈아
      if (e.fo && e.fo !== f && f === who && ok[who]) G.toastOnce('eggfo', '🦕 아기 공룡이 이번엔 나를 따라와요!', 10); e.fo = f;
      const p = ok[f] ? behind(f, 2.3) : null; let mv = 0;
      if (p) {
        const me = f === who ? P : op, dx = p[0] - k.x, dz = p[2] - k.z, l = Math.hypot(dx, dz), far = l > 10;
        if (far) { const q = Math.hypot(p[0] - me.x, p[2] - me.z) < 1.2 ? 1.7 : 0; k.x = p[0] - Math.sin(me.yaw) * q; k.z = p[2] - Math.cos(me.yaw) * q; k.y = p[1]; G.FX.pop(k.x, k.y + 0.8, k.z, 0x8ee06a, 10, 2); }
        else if (l > 0.15 && Math.hypot(me.x - k.x, me.z - k.z) > 1.7) { const s = Math.min(l, Math.min(7, 1.5 + l * 3) * dt); k.x += dx / l * s; k.z += dz / l * s; mv = Math.min(1, s / dt / 3); }
        const g = W.topSolid(Math.floor(k.x), Math.floor(k.z)) + 1, ty = p[1] - g > 1.5 ? Math.max(g, W.SEA + 0.3) : p[1]; k.y += (ty - k.y) * Math.min(1, dt * 10);
        const want = mv > 0.15 ? Math.atan2(dx, dz) : Math.atan2(me.x - k.x, me.z - k.z); let dr = want - k.r; while (dr > Math.PI) dr -= 6.2832; while (dr < -Math.PI) dr += 6.2832; k.r += dr * Math.min(1, dt * 8);
        k.idle = mv > 0.1 ? 0 : (k.idle || 0) + dt; if (k.idle > 2.5 && Math.hypot(P.x - k.x, P.z - k.z) < 8) { k.idle = -3; say(['까꿍!', '헤헤~', '놀자!'][Math.random() * 3 | 0], k.x, k.y + 2.7, k.z, 1.3, 1.7); G.FX.pop(k.x, k.y + 2, k.z, 0xff7ab0, 5, 1.5); Y.snd('peep', 0.6); }
      }
      k.w = (k.w || 0) + (mv - (k.w || 0)) * Math.min(1, dt * 8); k.ph = (k.ph || 0) + dt * (4 + 9 * mv) * k.w; a[0] = k.ph % 6.28318; a[1] = k.w;
      k.o.position.set(k.x, k.y + (k.idle < 0 ? Math.abs(Math.sin(time * 8)) * 0.3 : 0), k.z);
    }
    k.o.rotation.y = k.r; k.o.scale.setScalar(0.95 * (e.over ? Math.max(0.01, 1 - e.over / 1.4) : 1)); k.a.needsUpdate = true;
  }
  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], far = Math.hypot(e.x - P.x, e.z - P.z) > 110; e.born += dt; e.g.visible = !far; if (e.hatch) e.hatch += dt;
      if (e.kid) kid(e, w, dt); if (far) continue;
      e.kn = Math.max(0, e.kn - dt * 3.2); if (e.tilt > 0) e.tilt -= dt;
      const sh = Math.sin(time * 42) * e.kn * 0.06, ti = e.tilt > 0 ? Math.sin(Math.min(1, e.tilt) * Math.PI) * 0.26 : 0, s = Math.min(1, e.born / 0.5) * (e.over && !e.kid ? Math.max(0.01, 1 - e.over / 1.4) : 1);
      e.egg.rotation.set(sh, 0, sh + ti + Math.sin(time * 1.3) * 0.015); e.egg.scale.set(s * (1 + e.kn * 0.03), s * (1 - e.kn * 0.04), s * (1 + e.kn * 0.03));
      if (e.hatch) { const t = e.hatch; e.top.position.y = R * 1.18 + t * 5 - t * t * 1.2; e.top.position.x = t * 1.6; e.top.rotation.z = -t * 3; e.top.visible = t < 2; const q = t > 7 ? Math.max(0.01, 1 - (t - 7) / 1.5) : 1; e.g.scale.setScalar(q); if (t > 8.6) e.g.visible = false; }
      if (!e.hatch) { const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz); if (d < 1.95 && P.y < e.y + 3 && P.y > e.y - 1.5 && !P.zipRide && d > 0.01) { const nx = e.x + dx / d * 1.95, nz = e.z + dz / d * 1.95; if (!P.hit(nx, P.y, nz)) { P.x = nx; P.z = nz; } } }
    }
    for (const k in tagS) { const s = tagS[k]; if (s.t > 0) { s.t -= dt; s.s.position.y += dt * 0.6; if (s.t <= 0) s.s.visible = false; } }
  }
  function ui(city) {
    const h = $('eggHud'), b = $('eggGo'); if (!h) return; const q = near(), on = !!q && !city && q.d < 130, cl = on && q.d < NEAR && free() && !!L && L.id === q.e.id;
    h.hidden = !on; b.hidden = !cl; document.body.classList.toggle('egging', cl); if (!on) return;
    let t = '🥚 커다란 알 ' + q.e.n + '/' + N;
    if (!cl) t += ' · ' + Y.arrow(q.e.x, q.e.z) + ' ' + Math.round(q.d) + '칸';
    else if (L.ph === 'hear') t += ' · 👂 잘 들어 봐요' + (L.miss && L.i ? ' ' + '●'.repeat(L.i) : '');
    else if (L.ph === 'say') t += ' · ' + (q.e.n === N - 1 ? '마음대로 똑똑!' : '나도 똑같이!') + ' ' + ('●'.repeat(L.c) || '…');
    else if (L.ph === 'echo') t += ' · 알이 따라 해요 ' + '●'.repeat(L.i); else t += ' · 딩동댕!';
    if (h.textContent !== t) h.textContent = t; b.classList.toggle('wait', cl && L.ph !== 'say');
  }
  if ($('eggGo')) { $('eggGo').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); E.knock(); }); $('eggGo').addEventListener('click', e => e.stopPropagation()); }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && $('eggGo') && !$('eggGo').hidden && !(e.target && e.target.tagName === 'INPUT')) E.knock(); });

  // ================= 시작 · 매 프레임 =================
  E.init = function (w, m) { for (const k in ev) drop(k); who = w; mode = m; trail = {}; at0Day = -1; lastQ = 0; L = null; document.body.classList.remove('egging'); for (const k in tagS) { tagS[k].t = 0; tagS[k].s.visible = false; } for (const id of ['eggHud', 'eggGo']) { const el = $(id); if (el) el.hidden = true; } };
  E.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 25; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'egg' && !night && c.t > at0 && c.t < 170 && !o.cityView && store.get('jc-egg-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    if (!Object.keys(ev).length) { for (const k in tagS) tagS[k].s.visible = false; if ($('eggHud') && !$('eggHud').hidden) ui(true); return; }
    walk(who, P.x, P.y, P.z); const op = G.Net.peers[other()]; if (op && op.mesh && op.mesh.visible) walk(other(), op.x, op.y, op.z);
    if (dt > 0 && !o.cityView) listen(dt);
    const e = ev[who];
    if (e) {
      if (e.ok && !e.hatch) { e.ok.t += dt; if (e.duo > (e.duoS || 0)) { e.duoS = e.duo; both(e); } if (e.ok.t > 1) { e.ok = null; next(e, e.n + 1); sendT = 0; if (e.n >= N) pay(e, !!e.help); } }
      if (!e.over && night) { e.over = 0.001; sendT = 0; G.toast(e.kid ? '🦕 밤이 돼서 엄마 공룡이 데리러 왔어요. "오늘 재밌었어! 또 놀자~"' : '🥚 밤이 돼서 엄마 공룡이 알을 포근히 안고 갔어요. 다음에 또 만나요!'); }
      sendT -= dt; if (sendT <= 0) { sendT = 0.4; if (online()) pub({ k: 'st', id: e.id, p: [e.x, e.y, e.z], n: e.n, u: e.duo, h: e.help ? 1 : 0, o: e.over ? 1 : 0 }); }
    }
    for (const w in ev) { const v = ev[w]; if (v.over) { v.over += dt; if (v.over > 1.5) { const p = v.kid || v; G.FX.pop(p.x, p.y + 1, p.z, 0xffffff, 16, 2.4); drop(w); } } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); ui(!!o.cityView);
  };
  E._dbg = () => ({ ev, L, mine }); E._begin = begin; E._beats = beats;
})(window.G);
