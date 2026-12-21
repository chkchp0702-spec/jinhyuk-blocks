// J-City — 새 놀이 12/21 저녁: 🕵 꼬마 탐정: 그 주민을 찾아라 (J12/21-5) · 왕국
// 엿새에 한 번 낮에 우리 마을 빈터에 주민 8명이 모여 어슬렁어슬렁. 단서 카드("👒 밀짚모자 · 👗 원피스")가 떠요
//   단서가 다 맞는 주민 앞에 가서 [🔍 찾았다!]. 틀리면 "머리는 맞는데 옷이 달라요" 하고 알려 줘요(벌 없음)
//   한 번 틀리면(또는 40초가 지나면) 차가워·뜨거워 힌트도 떠요. 1판은 단서 2장, 2판은 단서 3장. 2판 다 찾으면 둘 다 코인 20
// 단서는 city.js 주민 모양에 진짜 있는 것만 써요: 머리 5가지 · 옷 3가지 · 손에 든 것 4가지 · 옷 색 7가지
// 함께하기: 누가 모이는지·누가 정답인지·어디로 걷는지는 같은 번호(id·판·시각)로 두 기기가 똑같이 계산해요
//   정답 확인은 각자, 다음 판으로 넘기기는 마을 주인 기기가 해요. 신호 'det/' st · ok
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const D = G.Detective = {};
  const COIN = 20, ROUNDS = 2, CROWD = 8, PICK = 2.3, NV = 40;
  const SHIRT = ['빨간', '파란', '노란', '보라색', '청록색', '주황색', '분홍색'], SHIRT_E = ['🔴', '🔵', '🟡', '🟣', '🟢', '🟠', '🩷'];
  const HAIR = [['✂️', '짧은 머리'], ['💇', '긴 머리'], ['🎀', '말총머리'], ['👒', '밀짚모자'], ['🍡', '똥머리']];
  const OUT = [['👕', '셔츠'], ['👗', '원피스'], ['👖', '멜빵바지']];
  const ITEM = [['🙌', '빈손'], ['🧺', '과일 바구니'], ['⛏️', '괭이'], ['🌸', '꽃']];
  const CATS = ['hair', 'outfit', 'item', 'color'];
  const LABEL = { hair: '머리', outfit: '옷', item: '손에 든 것', color: '옷 색깔' };
  // 주민 번호 i 의 모양 (city.js villGeo 와 같은 계산)
  const trait = i => ({ hair: (i * 3 + 1) % 5, outfit: (i * 2 + (i >> 2)) % 3, item: (i * 5 + 2) % 4, color: i % 7 });
  const clueText = (c, v) => c === 'hair' ? HAIR[v][0] + ' ' + HAIR[v][1] : c === 'outfit' ? OUT[v][0] + ' ' + OUT[v][1] : c === 'item' ? ITEM[v][0] + ' ' + (v ? ITEM[v][1] + ' 든' : '빈손') : SHIRT_E[v] + ' ' + SHIRT[v] + ' 옷';
  // id·판 → 모인 주민 8명 · 정답 · 단서
  function crowd(id, r) {
    const rn = n => Y.rnd(id, r + ':' + n);
    const t = rn('t') * NV | 0, nc = r === 0 ? 2 : 3, cats = CATS.slice().sort((a, b) => rn('c' + a) - rn('c' + b)).slice(0, nc), tt = trait(t);
    const clues = cats.map(c => [c, tt[c]]);
    const cand = [];
    for (let j = 0; j < NV; j++) { if (j === t) continue; const m = clues.filter(([c, v]) => trait(j)[c] === v).length; if (m < nc) cand.push([j, m + rn('j' + j)]); }
    cand.sort((a, b) => b[1] - a[1]);
    const list = [t, ...cand.slice(0, CROWD - 1).map(a => a[0])].sort((a, b) => rn('s' + a) - rn('s' + b));
    return { t, clues, list };
  }
  // 어슬렁어슬렁 걷는 자리 (같은 시각이면 두 화면이 같아요)
  function spot(e, k, ct) {
    const q = n => Y.rnd(e.id, e.r + 'w' + k + n), R = 1.4 + q('R') * 2.3, a = 0.1 + q('a') * 0.12, b = 0.1 + q('b') * 0.12;
    return { x: e.x + Math.sin(ct * a + q('p') * 6.28) * R, z: e.z + Math.sin(ct * b + q('q') * 6.28) * R };
  }

  let who = null, mode = null, time = 0, ev = {}, at0 = 50, at0Day = -1, sendT = 0, lastQ = 0, paid = {}, aim = null, miss = 0, okT = 0, okR = -1;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('det/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  // ---------- 모형: 주민 8명 + 탐정 안내판 ----------
  let board = null, ring = null; const tags = {};
  function say(k, text, x, y, z, t) { let s = tags[k]; if (!s || s.text !== text) { if (s) { G.scene.remove(s.s); s.s.material.map.dispose(); s.s.material.dispose(); } s = tags[k] = { s: Y.tag(text, 2), t: 0, text }; G.scene.add(s.s); } s.t = t; s.s.visible = true; s.s.position.set(x, y, z); }
  function people(e) {
    gone(e); e.cr = crowd(e.id, e.r); e.vs = e.cr.list.map(i => { const v = C().makeVillager(i); G.scene.add(v.g); return { i, g: v.g, mat: v.mat, x: e.x, z: e.z, nod: 0, jump: 0 }; });
    e.born = 0; G.FX.pop(e.x, e.y + 1, e.z, 0xffe14d, 20, 3);
  }
  function gone(e) { if (!e.vs) return; for (const v of e.vs) { G.scene.remove(v.g); v.mat.dispose(); } e.vs = null; }
  function model() {
    board = new THREE.Mesh(Y.merge([[0.18, 2.0, 0.18, 0x8b5a2b, 0, 1.0, 0], [1.6, 1.0, 0.12, 0xfff3d6, 0, 2.2, 0], [1.7, 0.1, 0.16, 0x8b5a2b, 0, 2.72, 0], [1.7, 0.1, 0.16, 0x8b5a2b, 0, 1.68, 0], [0.5, 0.5, 0.06, 0x4aa8ff, -0.3, 2.25, 0.08], [0.32, 0.32, 0.07, 0xdff3ff, -0.3, 2.25, 0.09], [0.1, 0.4, 0.06, 0x3b2414, 0.0, 1.98, 0.08], [0.5, 0.12, 0.06, 0xe2453c, 0.35, 2.4, 0.08], [0.4, 0.12, 0.06, 0xe2453c, 0.35, 2.15, 0.08]]), Y.VC); G.scene.add(board);
    ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 24), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.visible = false; G.scene.add(ring);
  }
  function drop(w) { const e = ev[w]; if (!e) return; gone(e); if (aim && aim.e === e) aim = null; delete ev[w]; }

  // ---------- 규칙 (마을 주인 기기) ----------
  function begin() {
    const p = Y.flat(G.home.x, G.home.z, 6, 36, 4); if (!p) return false;
    const e = ev[who] = { id: (Math.random() * 1e9 | 0).toString(36), x: p.x, y: p.y, z: p.z, r: 0, ct: 0, found: 0, by: null, last: time, over: 0, help: false };
    people(e); store.set('jc-det-' + who, String(C().day)); sendT = 0; miss = 0; Y.snd('bell');
    G.toast('🕵 꼬마 탐정 출동! 마을 빈터에 주민들이 모였어요. 단서에 딱 맞는 주민을 찾아요!'); return true;
  }
  function found(e, w) { // 정답! (두 화면 모두)
    if (e.found) return; e.found = 0.001; e.by = w; if (w !== who) e.help = true; sendT = 0;
    const k = e.cr.list.indexOf(e.cr.t), v = e.vs && e.vs[k];
    if (v) { v.jump = 2.4; say('found', '들켰다!', v.x, e.y + 2.9, v.z, 2.4); G.FX.pop(v.x, e.y + 1.5, v.z, 0xffe14d, 26, 3); }
    if (Math.hypot(P.x - e.x, P.z - e.z) < 40) { Y.snd('quiz', true); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(e.x, e.y + 5, e.z, e.r + 1 >= ROUNDS ? 7 : 3); }
    G.toast(e.r + 1 >= ROUNDS ? '🎉 ' + (w === who ? '찾았다! ' : Y.josa(name(w), '이가', '가') + ' 찾았어요! ') + '꼬마 탐정 사건 해결!' : '🕵 ' + (w === who ? '찾았다! ' : Y.josa(name(w), '이가', '가') + ' 찾았어요! ') + '다음 사건은 단서가 3장이에요');
  }
  function pay(e) {
    if (paid[e.id]) return; paid[e.id] = 1; C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    G.toast('🏅 꼬마 탐정 최고! ' + (e.help ? Y.josa(name(other()), '이랑', '랑') + ' 같이 했어요. 둘 다 ' : '') + '코인 +' + COIN);
  }

  // ---------- 신호 ----------
  G.Net.on('det/', 'det/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st') {
      const p = (d.p || []).map(Number), r = Math.max(0, Math.min(ROUNDS, d.r | 0)); let e = ev[d.from];
      if (!e || e.id !== d.id) {
        if (d.o || r >= ROUNDS || p.length !== 3 || !p.every(Number.isFinite)) return; drop(d.from);
        e = ev[d.from] = { id: String(d.id).slice(0, 12), x: p[0], y: p[1], z: p[2], r, ct: +d.ct || 0, found: 0, by: null, last: time, over: 0, help: false };
        people(e); G.toast('🕵 ' + name(d.from) + ' 마을에서 꼬마 탐정 놀이를 해요! 같이 찾아 볼까요? [메뉴] → ' + name(d.from) + ' 마을 가기');
      }
      e.last = time; if (Math.abs((+d.ct || 0) - e.ct) > 0.6) e.ct = +d.ct || 0;
      if (r > e.r) { e.r = r; e.found = 0; okR = -1; miss = 0; if (r < ROUNDS) people(e); }
      if (d.f && !e.found && r < ROUNDS) found(e, d.by === who ? who : d.from);
      if (r >= ROUNDS && (e.mine || Math.hypot(P.x - e.x, P.z - e.z) < 40)) { e.help = true; pay(e); }
      if (d.o && !e.over) e.over = 0.001;
    } else if (d.k === 'ok') { const e = ev[who]; if (e && e.id === d.id && (d.r | 0) === e.r && !e.found) found(e, d.from); }
  });

  // ---------- 내 화면: 주민 고르기 → 찾았다! ----------
  const free = () => !P.zipRide && !P.pig && !P.fly;
  const near = () => { let b = null, bd = 1e9; for (const w in ev) { const e = ev[w]; if (e.over || e.r >= ROUNDS) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = { e, d, w }; } } return b; };
  function pickAim() {
    aim = null; const q = near(); if (!q || q.d > 12 || !free() || q.e.found || !q.e.vs) return;
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let bs = 1e9;
    q.e.vs.forEach((v, k) => { const dx = v.x - P.x, dz = v.z - P.z, d = Math.hypot(dx, dz); if (d > PICK) return; const s = d + (d > 0.3 ? (1 - (dx * fx + dz * fz) / d) * 1.5 : 0); if (s < bs) { bs = s; aim = { e: q.e, k, w: q.w }; } });
  }
  D.guess = function () {
    if (!aim) return; const e = aim.e, v = e.vs[aim.k], tv = trait(v.i), wrong = e.cr.clues.filter(([c, val]) => tv[c] !== val), good = e.cr.clues.filter(([c, val]) => tv[c] === val);
    if (!wrong.length) {
      e.mine = true;
      if (aim.w === who) found(e, who); else { okR = e.r; okT = 0; Y.snd('quiz', true); G.toast('🕵 찾았다! 바로 이 주민이에요!'); }
      return;
    }
    miss++; v.nod = 1.2; Y.snd('quiz', false); say('no', '아니에요~', v.x, e.y + 2.9, v.z, 1.4);
    const gl = good.map(([c]) => LABEL[c]), wl = wrong.map(([c]) => LABEL[c]);
    G.toast('🔍 ' + (gl.length ? Y.josa(gl.join('·'), '은', '는') + ' 맞는데 ' : '') + Y.josa(wl.join('·'), '이', '가') + ' 달라요! 다른 주민을 찾아봐요' + (miss === 1 ? ' (이제 차가워·뜨거워 힌트가 떠요)' : ''));
  };
  function hint(e) {
    if (!(miss || e.ct > 40) || !e.vs) return '';
    const k = e.cr.list.indexOf(e.cr.t), v = e.vs[k], d = Math.hypot(v.x - P.x, v.z - P.z);
    return d < 2 ? ' · 🔥 뜨거워!' : d < 4 ? ' · ♨️ 따뜻해' : ' · 🧊 차가워';
  }

  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], far = Math.hypot(e.x - P.x, e.z - P.z) > 110; e.born += dt;
      if (!e.vs) continue;
      const fade = e.over ? Math.max(0.01, 1 - e.over / 1.4) : Math.min(1, e.born / 0.5);
      e.vs.forEach((v, k) => {
        v.g.visible = !far; if (far) return;
        let p = spot(e, k, e.ct); if (e.found || e.r >= ROUNDS) p = { x: v.x, z: v.z };
        const dx = p.x - v.x, dz = p.z - v.z, mv = Math.hypot(dx, dz);
        v.x = p.x; v.z = p.z;
        if (mv > 0.002) v.g.rotation.y = Math.atan2(dx, dz);
        if (v.nod > 0) { v.nod -= dt; v.g.rotation.y = Math.atan2(P.x - v.x, P.z - v.z) + Math.sin(v.nod * 18) * 0.45; }
        if (v.jump > 0) { v.jump -= dt; v.g.rotation.y = Math.atan2(P.x - v.x, P.z - v.z); }
        const gy = W.ground(v.x, v.z) + 1, hop = v.jump > 0 ? Math.abs(Math.sin(v.jump * 7)) * 0.8 : e.over ? Math.abs(Math.sin(time * 8 + k)) * 0.4 : mv > 0.002 ? Math.abs(Math.sin(time * 9 + k)) * 0.06 : 0;
        v.g.position.set(v.x, gy + hop, v.z); v.g.scale.setScalar(0.92 * fade);
        v.mat.userData.sw.value = mv > 0.002 && !v.jump ? Math.sin(time * 9 + k) * 0.55 : v.jump > 0 || e.over ? Math.sin(time * 14 + k) * 0.9 : v.mat.userData.sw.value * 0.8;
      });
    }
    // 탐정 안내판 + 고른 주민 발밑 노란 동그라미
    const q = near(); if (!board && q) model();
    if (board) { board.visible = !!q && q.d < 110; if (q) { board.position.set(q.e.x + 4.6, W.ground(q.e.x + 4.6, q.e.z - 4.6) + 1, q.e.z - 4.6); board.rotation.y = Math.atan2(P.x - board.position.x, P.z - board.position.z); } }
    if (ring) { ring.visible = !!aim; if (aim) { const v = aim.e.vs[aim.k]; ring.position.set(v.x, v.g.position.y + 0.05, v.z); ring.material.opacity = 0.55 + Math.abs(Math.sin(time * 5)) * 0.4; } }
    for (const k in tags) { const s = tags[k]; if (s.t > 0) { s.t -= dt; s.s.position.y += dt * 0.4; if (s.t <= 0) s.s.visible = false; } }
  }
  function ui(city) {
    const h = $('detHud'), b = $('detGo'); if (!h) return; const q = near(), on = !!q && !city && q.d < 130;
    h.hidden = !on; b.hidden = !(on && aim && !q.e.found); document.body.classList.toggle('detecting', on && q.d < 12);
    if (!on) return;
    const e = q.e; let t = '🕵 ' + (e.r + 1) + '/' + ROUNDS + ' 찾아라: ' + e.cr.clues.map(([c, v]) => clueText(c, v)).join(' · ');
    if (e.found) t = '🕵 찾았다! ' + (e.r + 1 >= ROUNDS ? '사건 해결 🎉' : '다음 사건 준비 중…');
    else if (q.d >= 12) t += ' · ' + Y.arrow(e.x, e.z) + ' ' + Math.round(q.d) + '칸';
    else t += hint(e);
    if (h.textContent !== t) h.textContent = t;
  }
  if ($('detGo')) { $('detGo').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); D.guess(); }); $('detGo').addEventListener('click', e => e.stopPropagation()); }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && $('detGo') && !$('detGo').hidden && !(e.target && e.target.tagName === 'INPUT')) D.guess(); });

  // ================= 시작 · 매 프레임 =================
  D.init = function (w, m) {
    for (const k in ev) drop(k); who = w; mode = m; at0Day = -1; lastQ = 0; aim = null; miss = 0; document.body.classList.remove('detecting');
    for (const k in tags) tags[k].s.visible = false; if (board) board.visible = false; if (ring) ring.visible = false;
    for (const id of ['detHud', 'detGo']) { const el = $(id); if (el) el.hidden = true; }
  };
  D.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 25; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'detective' && !night && c.t > at0 && c.t < 160 && !o.cityView && store.get('jc-det-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    if (!Object.keys(ev).length) { if (board) board.visible = false; if (ring) ring.visible = false; if ($('detHud') && !$('detHud').hidden) ui(true); document.body.classList.remove('detecting'); return; }
    for (const w in ev) { const e = ev[w]; if (!e.found && e.r < ROUNDS) e.ct += dt; }
    if (dt > 0 && !o.cityView) pickAim(); else aim = null;
    if (okR >= 0) { const q = near(); if (q && q.w !== who && q.e.r === okR && !q.e.found) { okT -= dt; if (okT <= 0) { okT = 0.5; pub({ k: 'ok', id: q.e.id, r: okR }); } } else okR = -1; }
    const e = ev[who];
    if (e) {
      if (e.found && e.r < ROUNDS) { e.found += dt; if (e.found > 3) { e.r++; e.found = 0; miss = 0; sendT = 0; if (e.r < ROUNDS) { people(e); G.toast('🕵 새 사건! 단서 ' + e.cr.clues.length + '장: ' + e.cr.clues.map(([c, v]) => clueText(c, v)).join(' · ')); } else { pay(e); e.over = 0.001; e.overHold = 4; } } }
      if (!e.over && night) { e.over = 0.001; sendT = 0; G.toast('🕵 밤이 돼서 주민들이 집에 갔어요. 다음에 또 탐정 놀이 해요!'); }
      sendT -= dt; if (sendT <= 0) { sendT = 0.4; if (online()) pub({ k: 'st', id: e.id, p: [e.x, e.y, e.z], r: e.r, ct: +e.ct.toFixed(2), f: e.found ? 1 : 0, by: e.by, o: e.over ? 1 : 0 }); }
    }
    for (const w in ev) { const v = ev[w]; if (v.found && w !== who) v.found += dt; if (v.over) { if (v.overHold > 0) { v.overHold -= dt; continue; } v.over += dt; if (v.over > 1.5) { G.FX.pop(v.x, v.y + 1, v.z, 0xffffff, 16, 2.4); drop(w); } } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); ui(!!o.cityView);
  };
  D._dbg = () => ({ ev, aim, miss }); D._begin = begin; D._crowd = crowd; D._trait = trait;
})(window.G);
