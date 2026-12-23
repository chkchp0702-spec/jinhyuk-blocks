// J-City — 새 놀이 12/23: 🎉 우리 집 집들이 (J12/23-4) · 왕국
// 새 건물을 다 지으면 2분 동안 [🎉 집들이 초대] 단추가 떠요 → 누르면 그 자리에서 주민들이 바로 덩실덩실(혼자여도 돼요)
//   형제 화면에는 💌 초대장이 떠요: [🚀 가기] 누르면 슝~ 우리 집 앞으로 (안 들어와 있으면 들어올 때 받아요, 하루 동안)
//   형제가 우리 집 앞 8칸 안에 오면 진짜 잔치! 색종이 펑펑 · 주민 6명이 케이크 상 둘레에서 춤 · 빰빠밤 · 둘 다 케이크 냠냠 코인 +10(하루 한 번)
//   진혁이 → 진율이, 진율이 → 진혁이 둘 다 서로 초대할 수 있어요. 다른 날 초대장은 저절로 없어져요
// 신호 'hw/' : inv(초대장, 남겨 두는 신호) · arr(왔어요 → 잔치)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const HW = G.Housewarm = {};
  const OFFER = 120, NEAR = 8, PARTY = 12, MINI = 6, COIN = 10, DAY = 864e5, NV = 6;
  const EMO = { house: '🏠', apart: '🏢', shop: '🏪', school: '🏫', hospital: '🏥', farm: '🌾', well: '🪣', lumber: '🪓', park: '🌳', quarry: '⛏️', tower: '🗼', power: '⚡', factory: '🏭', fire: '🚒', market: '🛒', castle: '🏰', station: '🚉', fountain: '⛲', fun: '🎡', magic: '🔮', statue: '🗿' };
  let who = null, mode = null, time = 0, lastN = -1, offer = null, out = null, card = null, party = null, seen = {}, done = {}, lastQ = 0, pubT = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const pub = (o, keep) => { if (!G.Net.off && G.Net.started) G.Net.pub('hw/' + who, Object.assign({ from: who, to: other() }, o), !!keep); };
  const bname = t => (EMO[t] || '🏠') + ' ' + ((G.DEFS[t] || {}).n || '집');
  // 건물 앞 잔치 자리 (문 쪽 = -z)
  function spotOf(r) { const d = G.DEFS[r.t] || { w: 5, d: 5 }, x = r.x + d.w / 2, z = r.z - 3.2; return { x, z, y: W.topSolid(Math.floor(x), Math.floor(z)) + 1 }; }
  const fresh = v => v && typeof v === 'object' && Date.now() - (+v.ts || 0) < DAY && Number.isFinite(+v.x) && Number.isFinite(+v.z);

  // ---------- 초대하기 ----------
  HW.invite = function () {
    if (!offer || mode !== 'kingdom') return;
    const r = offer.r, s = spotOf(r);
    out = { id: who + Date.now().toString(36), x: +s.x.toFixed(1), z: +s.z.toFixed(1), t: r.t, ts: Date.now() };
    store.set('jc-hw-out-' + who, out); offer = null;
    pub({ k: 'inv', inv: out }, true);
    startParty(out, false);
    G.toast('🎉 ' + bname(r.t) + ' 집들이! 주민들이 춤춰요 · ' + (online() ? name(other()) + '에게 초대장을 보냈어요 💌' : name(other()) + '가 들어오면 초대장이 가요 💌'));
  };
  // ---------- 초대장 받기 ----------
  function onMsg(d) {
    if (mode !== 'kingdom' || !d || d.from !== other() || d.to !== who) return;
    if ((d.q || 0) <= lastQ && d.k !== 'inv') return; lastQ = Math.max(lastQ, d.q || 0);
    if (d.k === 'inv' && fresh(d.inv)) {
      const v = d.inv, id = String(v.id).slice(0, 24); if (seen[id]) return;
      seen[id] = 1; store.set('jc-hw-seen-' + who, seen);
      card = { id, x: +v.x, z: +v.z, t: String(v.t), from: d.from, until: time + 90 };
      G.Snd && G.Snd.fanfare && G.Snd.fanfare();
      G.toast('💌 ' + Y.josa(name(d.from), '이', '') + '의 ' + bname(card.t) + ' 집들이 초대장이 왔어요!');
    } else if (d.k === 'arr') {
      const id = String(d.id).slice(0, 24);
      if (out && out.id === id && !done[id]) startParty(out, true);
      else if (card && card.id === id && !done[id]) startParty(card, true);
    }
  }
  HW.go = function () {
    if (!card) return;
    const tw = W.TOWNS[card.from === 'jy' ? 1 : 0];
    let at = null;
    for (let r = 5; r <= 11 && !at; r++) for (let a = 0; a < 16 && !at; a++) {
      const x = Math.floor(card.x + Math.cos(a * 0.39) * r), z = Math.floor(card.z - 1 + Math.sin(a * 0.39) * r), y = Y.groundOk(x, z);
      if (y && !G.Net.allBlds().some(b => { const e = G.DEFS[b.t]; return e && x >= b.x - 1 && x < b.x + e.w + 1 && z >= b.z - 1 && z < b.z + e.d + 1; })) at = { x: x + 0.5, y, z: z + 0.5 };
    }
    if (!at && tw) { const c = { x: tw.x + W.TOWN / 2, z: tw.z + W.TOWN / 2 }; at = { x: c.x, y: W.topSolid(Math.floor(c.x), Math.floor(c.z)) + 1, z: c.z }; }
    if (!at) { G.toast('🚀 갈 자리가 없어요. 걸어서 가요!'); return; }
    if (G.FX) G.FX.pop(P.x, P.y + 1, P.z, 0xff8fb0, 18, 2.5);
    if (P.crouch) P.setCrouch(false);
    P.fly = false; P.x = at.x; P.y = at.y + 0.02; P.z = at.z; P.vy = 0; P.yaw = Math.atan2(-(card.x - P.x), -(card.z - P.z));
    G.ui && G.ui.syncMove && G.ui.syncMove();
    G.Snd && G.Snd.warp && G.Snd.warp();
    if (G.FX) G.FX.pop(P.x, P.y + 1, P.z, 0xffd23f, 22, 3);
    G.toast('🚀 슝~ ' + Y.josa(name(card.from), '이', '') + '네 ' + bname(card.t) + ' 앞이에요!');
  };
  HW.close = () => { card = null; };

  // ---------- 잔치: 주민 6명 · 케이크 상 · 색종이 ----------
  let cake = null; const vs = [];
  function model() {
    cake = new THREE.Mesh(Y.merge([[2.2, 0.12, 1.4, 0xff8fb0, 0, 0.9, 0], [0.12, 0.9, 0.12, 0x8b5a2b, -0.95, 0.45, -0.55], [0.12, 0.9, 0.12, 0x8b5a2b, 0.95, 0.45, -0.55], [0.12, 0.9, 0.12, 0x8b5a2b, -0.95, 0.45, 0.55], [0.12, 0.9, 0.12, 0x8b5a2b, 0.95, 0.45, 0.55],
      [0.9, 0.35, 0.9, 0xfff4dc, 0, 1.13, 0], [0.92, 0.08, 0.92, 0xff5a8a, 0, 1.3, 0], [0.6, 0.3, 0.6, 0xfff4dc, 0, 1.45, 0], [0.62, 0.06, 0.62, 0xff5a8a, 0, 1.6, 0], [0.06, 0.22, 0.06, 0x7fd0ff, -0.15, 1.75, 0], [0.06, 0.22, 0.06, 0xffe14d, 0.15, 1.75, 0], [0.08, 0.1, 0.08, 0xffb030, -0.15, 1.9, 0], [0.08, 0.1, 0.08, 0xffb030, 0.15, 1.9, 0],
      [0.3, 0.25, 0.3, 0xe2453c, 0.75, 1.08, 0.3], [0.3, 0.25, 0.3, 0x3f7bff, -0.75, 1.08, -0.3]]), Y.VC);
    cake.visible = false; G.scene.add(cake);
  }
  function startParty(v, real) {
    if (real) { if (done[v.id]) return; done[v.id] = 1; store.set('jc-hw-done-' + who, done); }
    if (!cake) model();
    for (const o of vs) { G.scene.remove(o.g); o.mat.dispose(); } vs.length = 0;
    const y = W.topSolid(Math.floor(v.x), Math.floor(v.z)) + 1;
    party = { x: +v.x, z: +v.z, y, t: 0, dur: real ? PARTY : MINI, real, fw: 0 };
    for (let i = 0; i < NV; i++) { const m = C().makeVillager(i * 5 + 3); G.scene.add(m.g); vs.push({ g: m.g, mat: m.mat, a: i / NV * Math.PI * 2, ph: i * 0.9 }); }
    if (G.FX) G.FX.fireworks(party.x, y + 4, party.z, real ? 6 : 3);
    G.Snd && G.Snd.fanfare && G.Snd.fanfare();
    if (real) {
      setTimeout(() => G.Snd && G.Snd.clap && G.Snd.clap(), 700);
      const k = 'jc-hw-coin-' + who;
      if (store.get(k) !== today()) { store.set(k, today()); C().coins += COIN; setTimeout(() => G.toast('🎂 케이크 냠냠! 둘 다 코인 +' + COIN), 1500); }
      else setTimeout(() => G.toast('🎂 케이크 냠냠! (코인 선물은 하루 한 번)'), 1500);
      G.toast('🎉 ' + Y.josa(name(other()), '이랑', '랑') + ' 집들이 잔치! 주민들이 덩실덩실');
    }
  }
  function drawParty(dt) {
    if (!party) { if (cake) cake.visible = false; return; }
    party.t += dt;
    const p = party, fade = Math.min(1, (p.dur - p.t) / 0.8);
    cake.visible = true; cake.position.set(p.x, p.y, p.z);
    vs.forEach((o, i) => {
      const a = o.a + p.t * 0.6, r = 2.4, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      o.g.position.set(x, p.y + Math.abs(Math.sin(p.t * 5 + o.ph)) * 0.45 * fade, z);
      o.g.rotation.y = Math.atan2(p.x - x, p.z - z) + Math.sin(p.t * 3 + o.ph) * 0.6;
      if (o.mat.userData && o.mat.userData.sw) o.mat.userData.sw.value = Math.sin(p.t * 9 + o.ph) * 0.9; else o.mat.userData.swv = 0;
    });
    p.fw -= dt;
    if (p.real && p.fw <= 0 && p.t < p.dur - 1) { p.fw = 1.4; if (G.FX) { G.FX.fireworks(p.x + (Math.random() - 0.5) * 6, p.y + 4 + Math.random() * 2, p.z + (Math.random() - 0.5) * 6, 3); G.FX.pop(p.x, p.y + 2, p.z, [0xff8fb0, 0xffd23f, 0x7fd0ff][(p.t | 0) % 3], 14, 2.5); } }
    if (p.t >= p.dur) { party = null; for (const o of vs) { G.scene.remove(o.g); o.mat.dispose(); } vs.length = 0; cake.visible = false; }
  }

  // ---------- 화면 ----------
  function ui(city) {
    const h = $('hwHud'), bar = $('hwBar'); if (!h) return;
    let t = '', go = '', x = false;
    if (mode === 'kingdom' && !city) {
      if (card && time < card.until) { t = '💌 ' + Y.josa(name(card.from), '이', '') + '의 ' + bname(card.t) + ' 집들이 초대장!' + (Math.hypot(card.x - P.x, card.z - P.z) > 20 ? ' · ' + Y.arrow(card.x, card.z) + ' ' + Math.round(Math.hypot(card.x - P.x, card.z - P.z)) + '칸' : ''); go = '🚀 가기'; x = true; }
      else if (offer && time < offer.until) { t = '🏡 새 ' + bname(offer.r.t) + ' 완성! ' + name(other()) + '를 집들이에 불러요'; go = '🎉 집들이 초대'; x = true; }
    }
    if (card && time >= card.until) card = null;
    if (offer && time >= offer.until) offer = null;
    h.hidden = !t; if (t && h.textContent !== t) h.textContent = t;
    bar.hidden = !go; const g = $('hwGo'); if (go && g.textContent !== go) g.textContent = go; $('hwX').hidden = !x;
  }

  // ---------- 시작 · 매 프레임 ----------
  HW.init = function (w, m) {
    who = w; mode = m; time = 0; lastN = -1; offer = null; card = null; lastQ = 0; pubT = 0;
    if (party) { party.t = party.dur; drawParty(0); }
    seen = store.get('jc-hw-seen-' + w) || {}; done = store.get('jc-hw-done-' + w) || {};
    out = store.get('jc-hw-out-' + w); if (!fresh(out)) out = null;
    for (const id of ['hwHud', 'hwBar']) { const el = $(id); if (el) el.hidden = true; }
  };
  HW.update = function (dt, o) {
    if (mode !== 'kingdom') return;
    time += dt;
    const n = C().blds.length;
    if (lastN < 0) { if (time > 2) lastN = n; }
    else if (n > lastN) { const r = C().blds[n - 1]; lastN = n; if (r && G.DEFS[r.t]) { offer = { r, until: time + OFFER }; G.toastOnce('hwnew', '🏡 새 건물 완성! [🎉 집들이 초대]로 ' + name(other()) + '를 불러요', 20); } }
    else if (n < lastN) lastN = n;
    // 받는 쪽: 초대장 자리에 왔어요 → 잔치 / 보낸 쪽: 형제가 우리 집 앞에 왔어요 → 잔치
    const near = (v, x, z) => v && Math.hypot(v.x - x, v.z - z) < NEAR;
    if (card && !done[card.id] && near(card, P.x, P.z)) { pub({ k: 'arr', id: card.id }); startParty(card, true); card = null; }
    if (out && !done[out.id] && online()) { const p = G.Net.peers[other()]; if (p && p.mesh && p.mesh.visible && near(out, p.x, p.z)) { pub({ k: 'arr', id: out.id }); startParty(out, true); } }
    if (out && !fresh(out)) { out = null; pub({ k: 'none' }, true); }
    pubT -= dt; if (out && !done[out.id] && pubT <= 0 && online()) { pubT = 20; pub({ k: 'inv', inv: out }, true); }
    drawParty(dt); ui(!!o.cityView);
  };
  G.Net.on('hw/', 'hw/+', onMsg);
  if ($('hwGo')) $('hwGo').addEventListener('click', e => { e.stopPropagation(); if (card) HW.go(); else HW.invite(); });
  if ($('hwX')) $('hwX').addEventListener('click', e => { e.stopPropagation(); if (card) card = null; else offer = null; });
  for (const id of ['hwGo', 'hwX']) if ($(id)) $(id).addEventListener('pointerdown', e => e.stopPropagation());
  HW._dbg = () => ({ offer, out, card, party, lastN, seen, done, time });
  HW._recv = onMsg;
})(window.G);
