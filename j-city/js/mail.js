// J-City — 새 놀이 12/22: 📮 꼬마 우체부 (J12/22-3) · 왕국
// 이레에 한 번 낮에(낮 손님 일곱째) 우체부 가방이 뿅! 편지 5통에 "🏠 7번" 처럼 건물 번호가 적혀 있어요
//   우리 마을 건물 앞마다 빨간 우편함 + 번호판이 생겨요(건물을 지은 차례대로 1~20번)
//   번호판을 보고 맞는 우편함 앞에서 [📮 쏙!] → 주민이 나와서 "고마워요~" 하고 폴짝. 틀린 집이면 "여기는 5번 집이에요~"만(벌 없음)
//   30초 동안 못 찾거나 한 번 틀리면 가장 가까운 편지 집 쪽 화살표가 떠요. 우리 마을 편지를 다 배달하면 코인 20(하루 한 번)
// 🤝 형제가 들어와 있으면 가방에 형제 마을 편지가 2통 섞여 있어요 → 형제 4칸 안에서 [🤝 건네주기]
//   받은 형제는 자기 마을 우편함에 배달해요(받은 편지 번호는 받은 사람 기기가 자기 마을 건물에서 골라요)
//   다 배달하면 건네준 사람에게 "다 배달했어요 💌". 못 건네준 편지는 밤에 우체부 아저씨가 가져다줘요
// 신호 'mail/' : give(편지 n통) · thx(다 배달했어요)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const Ml = G.Mail = {};
  const COIN = 20, MAXB = 20, LET = 5, BRO = 2, NEAR = 2.8, GIVE = 4;
  const EMO = { house: '🏠', apart: '🏢', shop: '🏪', school: '🏫', hospital: '🏥', farm: '🌾', well: '🪣', lumber: '🪓', park: '🌳', quarry: '⛏️', tower: '🗼', power: '⚡', factory: '🏭', fire: '🚒', market: '🛒', castle: '🏰', station: '🚉', fountain: '⛲', fun: '🎡', magic: '🔮', statue: '🗿' };
  let who = null, mode = null, time = 0, ev = null, at0 = 50, at0Day = -1, lastQ = 0, boxes = [], boxT = 0, aim = -1, thanks = [], giftFrom = null;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('mail/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const label = i => { const b = boxes[i]; return b ? b.emo + ' ' + b.num + '번' : '📮'; };

  // ---------- 우편함 자리: 우리 마을 건물 앞(지은 차례대로 1~20번) ----------
  function scanBoxes() {
    const L = C().blds.slice(0, MAXB);
    boxes = L.map((b, i) => {
      const d = G.DEFS[b.t] || { w: 5, d: 5 }, x = b.x + d.w / 2 + 1.6, z = b.z - 1.0, y = W.topSolid(Math.floor(x), Math.floor(z)) + 1;
      return { i, num: i + 1, emo: EMO[b.t] || '🏠', n: (G.DEFS[b.t] || {}).n || '집', x, y, z };
    });
  }

  // ---------- 모형: 우편함 + 번호판 · 고마워요 주민 ----------
  let BOXG = null; const pool = [];
  function boxMesh(k) {
    if (!BOXG) BOXG = Y.merge([[0.14, 1.1, 0.14, 0x8b5a2b, 0, 0.55, 0], [0.6, 0.45, 0.4, 0xe2453c, 0, 1.25, 0], [0.62, 0.12, 0.42, 0xc0392b, 0, 1.5, 0], [0.32, 0.05, 0.02, 0x3b2414, 0, 1.3, -0.21], [0.04, 0.3, 0.04, 0xffd23f, 0.33, 1.5, 0], [0.16, 0.1, 0.03, 0xffd23f, 0.4, 1.6, 0]]);
    while (pool.length <= k) { const m = new THREE.Mesh(BOXG, Y.VC); m.visible = false; G.scene.add(m); pool.push({ m, tag: null, text: '' }); }
    return pool[k];
  }
  function plate(p, text) { if (p.text === text) return; if (p.tag) { G.scene.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } p.tag = Y.tag(text, 1.5); p.text = text; G.scene.add(p.tag); }
  function hideBoxes() { for (const p of pool) { p.m.visible = false; if (p.tag) p.tag.visible = false; } }
  function thank(bx) {
    const v = C().makeVillager((Math.random() * 40) | 0); G.scene.add(v.g); const tag = Y.tag('고마워요~', 1.4); G.scene.add(tag);
    thanks.push({ v, tag, x: bx.x - 1.3, y: bx.y, z: bx.z + 0.7, t: 0 }); // 건물 문 쪽에서 나와요
  }

  // ---------- 가방 ----------
  function pickTargets(n, avoid) {
    const free = boxes.map(b => b.i).filter(i => !avoid.includes(i)), out = [];
    while (out.length < n && free.length) out.push(free.splice((Math.random() * free.length) | 0, 1)[0]);
    return out;
  }
  function begin() {
    scanBoxes(); store.set('jc-mail-' + who, String(C().day));
    if (boxes.length < 3) return true; // 건물이 3개는 있어야 우편함 놀이를 해요
    const own = pickTargets(Math.min(LET, boxes.length), []);
    ev = { bag: own.map(b => ({ b, done: 0, g: 0 })), bro: online() ? BRO : 0, since: 0, miss: 0, paid: false, gotGift: false };
    Y.snd('bell'); G.FX.pop(P.x, P.y + 2, P.z, 0xe2453c, 16, 2);
    G.toast('📮 꼬마 우체부 출동! 편지 ' + own.length + '통: ' + own.map(label).join(' · ') + ' — 건물 앞 우편함 번호를 찾아요' + (ev.bro ? ' (+ ' + name(other()) + ' 마을 편지 ' + ev.bro + '통)' : ''));
    return true;
  }
  const left = (g) => ev ? ev.bag.filter(l => !l.done && (g === undefined || l.g === g)) : [];
  function deliver() {
    if (!ev || aim < 0) return; const bx = boxes[aim]; if (!bx) return;
    const l = ev.bag.find(q => !q.done && q.b === aim);
    if (!l) {
      ev.miss++; Y.snd('quiz', false);
      const want = left().map(q => label(q.b));
      G.toast('📮 여기는 ' + label(aim) + ' ' + Y.josa(bx.n, '이에요', '예요') + '~ 편지 번호: ' + (want.length ? want.join(' · ') : '없어요') + (ev.miss === 1 ? ' (이제 화살표가 길을 알려 줘요)' : ''));
      return;
    }
    l.done = 1; ev.since = 0; Y.snd('dingdong'); G.FX.pop(bx.x, bx.y + 1.6, bx.z, 0xffe14d, 18, 2.2); thank(bx);
    const own = left(0), gift = left(1);
    if (l.g && !gift.length && giftFrom) { pub({ k: 'thx' }); G.toast('💌 ' + Y.josa(name(giftFrom), '이가', '가') + ' 건네준 편지까지 다 배달했어요!'); giftFrom = null; }
    else if (!l.g && !own.length) finishOwn();
    else G.toast('📮 쏙! 배달 완료' + (own.length + gift.length ? ' · 남은 편지 ' + (own.length + gift.length) + '통' : ''));
  }
  function finishOwn() {
    G.FX.fireworks(P.x, P.y + 5, P.z, 5); Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300);
    const day = String(C().day);
    if (store.get('jc-mailpay-' + who) !== day && !ev.paid) { ev.paid = true; store.set('jc-mailpay-' + who, day); C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave(); G.toast('🏅 우리 마을 편지를 다 배달했어요! 최고의 꼬마 우체부 · 코인 +' + COIN + (ev.bro ? ' · ' + name(other()) + ' 편지 ' + ev.bro + '통은 건네줘요' : '')); }
    else G.toast('🏅 우리 마을 편지를 다 배달했어요!' + (ev.bro ? ' ' + name(other()) + ' 편지 ' + ev.bro + '통은 건네줘요' : ''));
  }
  Ml.give = function () {
    if (!ev || !ev.bro || !online() || mode !== 'kingdom') return;
    const n = ev.bro; ev.bro = 0; pub({ k: 'give', n }); Y.snd('pop');
    G.toast('🤝 ' + name(other()) + '에게 편지 ' + n + '통을 건네줬어요!');
  };

  // ---------- 신호 ----------
  G.Net.on('mail/', 'mail/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'give') {
      const n = Math.max(1, Math.min(BRO, d.n | 0)); scanBoxes();
      if (!boxes.length) { G.toast('📮 ' + Y.josa(name(d.from), '이가', '가') + ' 편지를 줬는데 우리 마을에 건물이 없어서 우체부 아저씨가 가져갔어요'); pub({ k: 'thx' }); return; }
      if (!ev) ev = { bag: [], bro: 0, since: 0, miss: 0, paid: true, gotGift: true };
      const t = pickTargets(n, ev.bag.filter(l => !l.done).map(l => l.b)); const use = t.length ? t : pickTargets(n, []);
      for (const b of use) ev.bag.push({ b, done: 0, g: 1 });
      giftFrom = d.from; ev.since = 0; Y.snd('bell');
      G.toast('💌 ' + Y.josa(name(d.from), '이가', '가') + ' 편지 ' + use.length + '통을 건네줬어요! ' + use.map(label).join(' · ') + ' 우편함에 배달해요');
    } else if (d.k === 'thx') { Y.snd('clap'); G.toast('💌 ' + Y.josa(name(d.from), '이가', '가') + ' 내가 건네준 편지를 다 배달했어요!'); }
  });

  // ---------- 화면 ----------
  const free = () => !P.zipRide && !P.pig && !P.fly;
  function nearest(list) { let best = null, bd = 1e9; for (const l of list) { const b = boxes[l.b]; if (!b) continue; const d = Math.hypot(b.x - P.x, b.z - P.z); if (d < bd) { bd = d; best = b; } } return best ? { b: best, d: bd } : null; }
  function ui(city) {
    const h = $('mailHud'), go = $('mailGo'), gv = $('mailGive'); if (!h) return;
    const on = !!ev && !city && (left().length > 0 || ev.bro > 0);
    h.hidden = !on; go.hidden = !(on && aim >= 0); document.body.classList.toggle('mailing', on && aim >= 0);
    let giveOk = false;
    if (on && ev.bro && online()) { const pp = G.Net.peers[other()]; giveOk = !!(pp && pp.mesh && Math.hypot(pp.mesh.position.x - P.x, pp.mesh.position.z - P.z) < GIVE); }
    gv.hidden = !(on && giveOk); if (gv.hidden === false) { const t = '🤝 ' + name(other()) + '에게 건네주기'; if (gv.textContent !== t) gv.textContent = t; }
    if (!on) return;
    const L = left(), done = ev.bag.length - L.length;
    let t = '📮 편지 ' + done + '/' + ev.bag.length + (L.length ? ' · ' + L.map(l => label(l.b)).join(' · ') : ' · 다 배달했어요!');
    if (ev.bro) t += ' · 🤝 ' + name(other()) + ' 편지 ' + ev.bro + '통';
    if (L.length && (ev.since > 30 || ev.miss)) { const q = nearest(L); if (q && q.d > 3) t += ' · ' + Y.arrow(q.b.x, q.b.z) + ' ' + Math.round(q.d) + '칸'; }
    if (h.textContent !== t) h.textContent = t;
    if (aim >= 0) { const tt = '📮 쏙! (' + label(aim) + ')'; if (go.textContent !== tt) go.textContent = tt; }
  }
  function draw(dt) {
    const show = !!ev && (left().length > 0 || ev.bro > 0);
    if (!show) hideBoxes();
    else boxes.forEach((b, k) => {
      const p = boxMesh(k), far = Math.hypot(b.x - P.x, b.z - P.z) > 70;
      p.m.visible = !far; plate(p, b.emo + ' ' + b.num); p.tag.visible = !far;
      if (far) return;
      const want = ev.bag.some(l => !l.done && l.b === k);
      p.m.position.set(b.x, b.y, b.z); p.m.rotation.y = 0;
      p.tag.position.set(b.x, b.y + 2.25 + (want ? Math.sin(time * 3 + k) * 0.08 : 0), b.z);
      p.tag.scale.set(1.5 * (k === aim ? 1.15 : 1), 1.5 * 0.375 * (k === aim ? 1.15 : 1), 1);
    });
    for (let i = boxes.length; i < pool.length; i++) { pool[i].m.visible = false; if (pool[i].tag) pool[i].tag.visible = false; }
    for (const th of thanks) {
      th.t += dt; const hop = Math.abs(Math.sin(th.t * 7)) * 0.5, gy = W.ground(th.x, th.z) + 1;
      th.v.g.position.set(th.x, gy + hop, th.z); th.v.g.rotation.y = Math.atan2(P.x - th.x, P.z - th.z); th.v.g.scale.setScalar(0.92 * Math.min(1, th.t / 0.3, Math.max(0.01, (2.8 - th.t) / 0.4)));
      th.v.mat.userData.sw && (th.v.mat.userData.sw.value = Math.sin(th.t * 14) * 0.9);
      th.tag.position.set(th.x, gy + 2.9 + th.t * 0.2, th.z);
      if (th.t > 2.8) { G.scene.remove(th.v.g); th.v.mat.dispose(); G.scene.remove(th.tag); th.tag.material.map.dispose(); th.tag.material.dispose(); }
    }
    thanks = thanks.filter(th => th.t <= 2.8);
  }

  // ================= 시작 · 매 프레임 =================
  Ml.init = function (w, m) {
    who = w; mode = m; ev = null; at0Day = -1; lastQ = 0; aim = -1; giftFrom = null; boxes = []; hideBoxes();
    for (const th of thanks) { G.scene.remove(th.v.g); th.v.mat.dispose(); G.scene.remove(th.tag); } thanks = [];
    for (const id of ['mailHud', 'mailGo', 'mailGive']) { const el = $(id); if (el) el.hidden = true; }
    document.body.classList.remove('mailing');
  };
  Ml.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 25; }
    if (dt > 0 && !ev && Y.today(c.day) === 'mail' && !night && c.t > at0 && c.t < 160 && !o.cityView && store.get('jc-mail-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) begin();
    if (ev && night) {
      const own = left(0).length, bro = ev.bro, gift = left(1).length;
      if (own || bro || gift) G.toast('🌙 밤이 됐어요. ' + (bro ? name(other()) + ' 편지는 ' : '') + '남은 편지는 우체부 아저씨가 가져다줬어요. 다음에 또 배달해요!');
      ev = null;
    }
    if (ev && !left().length && !ev.bro) { ev.over = (ev.over || 0) + dt; if (ev.over > 3) ev = null; }
    if (ev) {
      ev.since += dt; boxT -= dt; if (boxT <= 0) { boxT = 3; const n = boxes.length; scanBoxes(); if (boxes.length !== n) ev.bag = ev.bag.filter(l => boxes[l.b]); }
      aim = -1;
      if (dt > 0 && !o.cityView && free() && left().length) { let bd = NEAR; boxes.forEach((b, k) => { const d = Math.hypot(b.x - P.x, b.z - P.z); if (d < bd && Math.abs(b.y - P.y) < 3) { bd = d; aim = k; } }); }
    } else aim = -1;
    draw(dt); ui(!!o.cityView);
  };
  if ($('mailGo')) { $('mailGo').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); deliver(); }); $('mailGo').addEventListener('click', e => e.stopPropagation()); }
  if ($('mailGive')) { $('mailGive').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Ml.give(); }); $('mailGive').addEventListener('click', e => e.stopPropagation()); }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && $('mailGo') && !$('mailGo').hidden && !(e.target && e.target.tagName === 'INPUT')) deliver(); });
  Ml._dbg = () => ({ ev, boxes, aim }); Ml._begin = begin; Ml._deliver = deliver;
})(window.G);
