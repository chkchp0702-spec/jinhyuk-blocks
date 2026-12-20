// J-City — 새 놀이 12/19 저녁: 🫧 뽀득뽀득 골렘 목욕 (J12/19-5) · 왕국
// 나흘에 한 번 낮에 진흙투성이 순둥이 골렘이 우리 마을 빈터에 놀러 와 털썩 앉아요(밤 몬스터 골렘과 달라요 — 웃는 얼굴)
//   진흙 8군데를 찾아 바라보고 [🧼 비누칠]을 꾹 → 거품 몽글몽글 → [🚿 헹구기]를 꾹 → 깨끗! (PC는 E 꾹 — 알아서 맞는 걸로)
//   다 씻으면 숨어 있던 색이 짠!(6가지, 둘 다 같은 색) + 춤 + 코인 20(같이 씻은 둘 다). 안 씻겨도 밤이 되면 "다음에 또 올게"
// 함께하기: 골렘 자리·색은 마을 주인 기기가 정해요. 씻은 만큼(0 진흙 → 1 거품 → 2 깨끗)은 늘어나기만 해서 두 기기가 큰 값으로 모여요. 신호 'bth/' st · w
window.G = window.G || {};
(function (G) {
  const P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const Bt = G.Bath = {};
  const REACH = 7, RATE = 1.15, SC = 1.5, COIN = 20;
  const COLS = [
    { n: '🍓 딸기색', ST: 0xff8fa8, S2: 0xe8607f, MO: 0x7cc95a, EE: 0xffdce4 }, { n: '☁️ 하늘색', ST: 0x8fd0ff, S2: 0x5aa8e8, MO: 0xffffff, EE: 0xe4f4ff },
    { n: '🍋 레몬색', ST: 0xffe45a, S2: 0xf2bf2c, MO: 0x8ed36a, EE: 0xfff6c0 }, { n: '🍇 포도색', ST: 0xb58cf0, S2: 0x8a5fd0, MO: 0x7cc95a, EE: 0xe9dcff },
    { n: '🍫 민트초코색', ST: 0x8ee6c4, S2: 0x7a4a2e, MO: 0x7a4a2e, EE: 0xd8fff0 }, { n: '🌈 무지개색', ST: 0xff8fb5, S2: 0x5ab8ff, MO: 0xffe14d, EE: 0x8ef0a8 }];
  const MUDDY = { ST: 0xc9b48e, S2: 0xb09a74, MO: 0x93a868, EE: 0xd8c8a6 };
  // 진흙 자리: [x, y, z, 바라보는 쪽 x, z] (골렘 몸 기준, 앞이 +z)
  const SPOT = [[0.34, 0.62, 0.5, 0, 1], [-0.4, 1.08, 0.5, 0, 1], [0.56, 2.0, 0.05, 1, 0], [-0.56, 1.8, 0, -1, 0], [1.16, 0.75, 0.05, 1, 0], [-1.16, 0.85, 0.05, -1, 0], [0.1, 0.8, -0.5, 0, -1], [0, 1.95, -0.4, 0, -1]];
  let who = null, mode = null, time = 0, ev = {}, hold = '', tool = '', lock = null, at0 = 50, at0Day = -1, sendT = 0, wT = 0, popT = 0, lastQ = 0, touched = false, paid = {};
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('bth/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const found = () => new Set((store.get('jc-bathc-' + who) || '').split('').map(Number));

  // ---------- 모형 ----------
  let mudG = null, foamG = null, tagS = null;
  function build(e, pal) {
    if (e.m) { G.scene.remove(e.m.g); e.m.g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); }
    const m = e.m = G.Tug.golem(pal); m.g.scale.setScalar(SC); m.g.position.set(e.x, e.y, e.z); m.g.rotation.y = e.rot; G.scene.add(m.g);
    if (!mudG) {
      mudG = Y.merge([[0.5, 0.36, 0.08, 0x4a2c14, 0, 0, 0], [0.3, 0.56, 0.08, 0x4a2c14, 0.05, 0, 0.005], [0.2, 0.2, 0.14, 0x63401f, -0.12, 0.08, 0.01], [0.12, 0.3, 0.08, 0x4a2c14, -0.15, -0.28, 0], [0.12, 0.12, 0.12, 0x63401f, 0.18, -0.1, 0.02]]);
      foamG = Y.merge([[0.5, 0.42, 0.22, 0xffffff, 0, 0, 0.06], [0.34, 0.6, 0.2, 0xf2fbff, 0, 0.02, 0.07], [0.26, 0.26, 0.3, 0xffffff, 0.2, 0.18, 0.12], [0.22, 0.22, 0.32, 0xdff4ff, -0.22, -0.12, 0.12], [0.16, 0.16, 0.36, 0xffffff, 0.05, -0.2, 0.14], [0.12, 0.12, 0.3, 0xbfe9ff, -0.14, 0.24, 0.14], [0.3, 0.14, 0.2, 0xffffff, 0.1, 0.33, 0.06]]);
    }
    m.sp = SPOT.map(([x, y, z, nx, nz]) => {
      const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = Math.atan2(nx, nz); m.body.add(q);
      const a = new THREE.Mesh(mudG, Y.VC), b = new THREE.Mesh(foamG, Y.VC); a.userData.keep = b.userData.keep = true; q.add(a, b); return { q, a, b };
    });
  }
  function drop(w) { const e = ev[w]; if (!e) return; if (e.m) { G.scene.remove(e.m.g); e.m.g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); } delete ev[w]; }
  function reveal(e) { build(e, COLS[e.c]); for (let i = 0; i < 4; i++) G.FX.pop(e.x + Math.cos(i * 1.6), e.y + 1 + i * 0.8, e.z + Math.sin(i * 1.6), i % 2 ? 0xffffff : COLS[e.c].ST, 18, 3); }

  function begin() {
    const p = Y.flat(G.home.x, G.home.z, 5, 34, 2); if (!p) return false;
    const f = found(), no = COLS.map((_, i) => i).filter(i => !f.has(i)), pool = no.length ? no : COLS.map((_, i) => i);
    const e = ev[who] = { id: (Math.random() * 1e9 | 0).toString(36), x: p.x, y: p.y, z: p.z, c: pool[Math.random() * pool.length | 0], s: SPOT.map(() => 0), last: time, born: 0, gig: 0, rot: Math.atan2(G.home.x - p.x, G.home.z - p.z) };
    build(e, MUDDY); store.set('jc-bath-' + who, String(C().day)); touched = false; sendT = 0;
    Y.snd('thud'); G.FX.pop(p.x, p.y + 1, p.z, 0x8c7352, 20, 3);
    G.toast('🫧 쿵! 진흙투성이 순둥이 골렘이 놀러 왔어요! 화살표를 따라가서 뽀득뽀득 씻겨 줘요');
    return true;
  }
  function pay(e, w, help) {
    if (paid[e.id]) return; paid[e.id] = 1;
    C().coins += COIN; G.ui.updateHud && G.ui.updateHud();
    const f = found(), neu = !f.has(e.c); f.add(e.c); store.set('jc-bathc-' + who, [...f].filter(i => i < COLS.length).join('')); G.queueSave && G.queueSave();
    Y.snd('gem'); setTimeout(() => Y.snd('yay'), 400); G.FX.fireworks(e.x, e.y + 5, e.z, help ? 8 : 5);
    G.toast('✨ 짠! ' + COLS[e.c].n + ' 골렘이었어요! ' + (help ? Y.josa(name(other()), '이랑', '랑') + ' 같이 씻겼어요. 둘 다 ' : '') + '코인 +' + COIN + (neu ? ' · 찾은 색 ' + f.size + '/' + COLS.length : ''));
    if (w === who && C().say) C().say(['우와, 반짝반짝해요!', '골렘아, 시원하지?', '뽀득뽀득 최고!']);
  }

  // ---------- 신호 ----------
  G.Net.on('bth/', 'bth/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (!Array.isArray(d.s) || d.s.length !== SPOT.length) return; const s = d.s.map(v => Math.max(0, Math.min(2, +v || 0)));
    if (d.k === 'st') {
      let e = ev[d.from];
      if (!e || e.id !== d.id) {
        const p = (d.p || []).map(Number); if (d.o || p.length !== 4 || !p.every(Number.isFinite)) return;
        drop(d.from); e = ev[d.from] = { id: String(d.id), x: p[0], y: p[1], z: p[2], rot: p[3], c: Math.max(0, Math.min(COLS.length - 1, d.c | 0)), s: SPOT.map(() => 0), last: time, born: 0, gig: 0 }; build(e, MUDDY); touched = false;
        G.toast('🫧 ' + name(d.from) + ' 마을에 진흙투성이 골렘이 놀러 왔어요! 같이 씻겨 줄까요? [메뉴] → ' + name(d.from) + ' 마을 가기');
      }
      e.last = time; s.forEach((v, i) => { if (v > e.s[i]) e.s[i] = v; });
      if (d.o && !e.over) { e.over = 0.001; e.win = d.o === 2; if (e.win) { reveal(e); if (d.h && touched) pay(e, d.from, true); } }
    } else if (d.k === 'w') { const e = ev[who]; if (e && e.id === d.id && !e.over) s.forEach((v, i) => { if (v > e.s[i] + 0.01) { e.s[i] = v; e.help = true; } }); }
  });

  // ---------- 씻기 ----------
  const dir = new THREE.Vector3(), wp = new THREE.Vector3(), wn = new THREE.Vector3();
  function aim() {
    const o = P.eye(); G.cam.getWorldDirection(dir); let best = null, bs = 0.84;
    for (const w in ev) { const e = ev[w]; if (e.over || !e.m || Math.hypot(e.x - P.x, e.z - P.z) > REACH) continue;
      e.m.g.updateMatrixWorld(); e.m.sp.forEach((q, i) => {
        if (e.s[i] >= 2) return; q.q.getWorldPosition(wp); q.q.getWorldDirection(wn);
        const x = wp.x - o.x, y = wp.y - o.y, z = wp.z - o.z, l = Math.hypot(x, y, z); if (l > REACH || wn.x * x + wn.z * z > -0.15 * l) return;
        const c = (x * dir.x + y * dir.y + z * dir.z) / l; if (c > bs) { bs = c; best = { w, e, i, p: [wp.x, wp.y, wp.z], n: [wn.x, wn.z] }; }
      }); }
    return best;
  }
  const near = () => { let b = null, bd = 1e9; for (const w in ev) { const e = ev[w]; if (e.over) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = { e, d, w }; } } return b; };
  const free = () => !P.zipRide && !P.pig && !P.fly;

  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], m = e.m; if (!m) continue; e.born += dt; if (e.gig > 0) e.gig -= dt;
      const far = Math.hypot(e.x - P.x, e.z - P.z) > 110; m.g.visible = !far; if (far) continue;
      const pop = Math.min(1, e.born / 0.4), dance = e.over && e.win, bye = e.over && !e.win, t = e.over || 0;
      const hop = dance ? Math.abs(Math.sin(time * 6)) * 0.5 : 0, sh = e.gig > 0 ? Math.sin(time * 34) * 0.07 : 0;
      m.g.position.set(e.x, e.y + hop + (1 - pop) * 4, e.z); m.g.scale.setScalar(SC * Math.max(0.01, bye ? 1 - t / 2.5 : dance && t > 8 ? 1 - (t - 8) / 1.2 : 1));
      m.g.rotation.y = e.rot + (dance ? Math.sin(time * 2) * 0.7 : 0);
      const sit = dance ? 0 : 1;
      m.body.position.y = 0.45 - sit * 0.32 + Math.sin(time * 2) * 0.015; m.body.rotation.z = sh + (dance ? Math.sin(time * 6) * 0.15 : 0); m.body.rotation.x = -0.04 * sit;
      m.lL.rotation.x = m.lR.rotation.x = -1.45 * sit; m.aL.rotation.x = dance ? -2.6 + Math.sin(time * 12) * 0.4 : -0.35 + sh; m.aR.rotation.x = dance ? -2.6 - Math.sin(time * 12) * 0.4 : e.s.every(v => !v) ? -2.5 + Math.sin(time * 5) * 0.3 : -0.35 - sh;
      m.sp.forEach((q, i) => {
        const v = e.s[i], a = v <= 1 ? 1 : Math.max(0, 2 - v), f = v <= 1 ? v : 2 - v, on = lock && lock.e === e && lock.i === i ? 1 + Math.sin(time * 10) * 0.08 : 1;
        q.a.visible = a > 0.02; q.b.visible = f > 0.02; if (q.a.visible) q.a.scale.setScalar(a * on * 1.15); if (q.b.visible) q.b.scale.setScalar((0.35 + f * 0.85) * on);
      });
      if (e.gig > 0.1 && e === (near() || {}).e) { if (!tagS) { tagS = Y.tag('히히히!', 1.9); G.scene.add(tagS); } tagS.visible = true; tagS.position.set(e.x, e.y + 5, e.z); tagS.t = 0.1; }
      if (!e.over || t < 1) { const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz); if (d < 1.9 && P.y < e.y + 3.4 && P.y > e.y - 1.5 && !P.zipRide && d > 0.01) { const nx = e.x + dx / d * 1.9, nz = e.z + dz / d * 1.9; if (!P.hit(nx, P.y, nz)) { P.x = nx; P.z = nz; } } } // 골렘 몸속으로는 못 들어가요
    }
    if (tagS && tagS.visible) { tagS.t -= dt; if (tagS.t <= 0) tagS.visible = false; }
  }
  function ui(city) {
    const h = $('bthHud'), bar = $('bthBar'); if (!h) return; const n = near(), busy = ['rscHud', 'dkHud'].some(k => $(k) && !$(k).hidden), on = !!n && !city && n.d < (busy ? 30 : 130), cl = on && n.d < REACH && free();
    h.hidden = !on; bar.hidden = !cl; document.body.classList.toggle('bathing', cl); if (!cl) hold = '';
    if (!on) return;
    const left = n.e.s.filter(v => v < 2).length, v = lock ? lock.e.s[lock.i] : -1;
    const t = '🫧 골렘 목욕 ' + (SPOT.length - left) + '/' + SPOT.length + (cl ? (lock ? (v < 1 ? ' · 🧼 비누칠!' : ' · 🚿 헹구기!') : ' · 진흙을 찾아 빙 돌아봐요') : ' · ' + Y.arrow(n.e.x, n.e.z) + ' ' + Math.round(n.d) + '칸');
    if (h.textContent !== t) h.textContent = t;
    $('bthSoap').classList.toggle('lock', v >= 0 && v < 1); $('bthRinse').classList.toggle('lock', v >= 1);
  }
  for (const [id, k] of [['bthSoap', 's'], ['bthRinse', 'r']]) {
    const b = $(id); if (!b) continue;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) { } hold = k; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(v => b.addEventListener(v, () => { if (hold === k) hold = ''; }));
  }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && $('bthBar') && !$('bthBar').hidden && !(e.target && e.target.tagName === 'INPUT')) hold = 'e'; });
  addEventListener('keyup', e => { if (e.code === 'KeyE') hold = ''; });
  addEventListener('blur', () => { hold = ''; });

  // ================= 시작 · 매 프레임 =================
  Bt.init = function (w, m) {
    for (const k in ev) drop(k); who = w; mode = m; hold = ''; lock = null; at0Day = -1; lastQ = 0; document.body.classList.remove('bathing');
    for (const id of ['bthHud', 'bthBar']) { const el = $(id); if (el) el.hidden = true; }
  };
  Bt.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 25 + Math.random() * 40; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'bath' && !night && c.t > at0 && c.t < 190 && !o.cityView && store.get('jc-bath-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    lock = !o.cityView && free() && near() ? aim() : null;
    if (hold && lock && dt > 0) {
      const e = lock.e, i = lock.i, v = e.s[i], soap = v < 1, good = hold === 'e' || hold === (soap ? 's' : 'r');
      popT -= dt;
      if (good) {
        const was = v; e.s[i] = soap ? Math.min(1, v + dt * RATE) : Math.min(2, v + dt * RATE * 1.2); touched = true; if (lock.w === who) e.me = true;
        if (popT <= 0) { popT = 0.16; if (soap) { Y.snd('stroke'); G.FX.pop(lock.p[0] + lock.n[0] * 0.3, lock.p[1], lock.p[2] + lock.n[1] * 0.3, 0xffffff, 3, 1); } else { Y.snd('water'); G.FX.pop(lock.p[0] + lock.n[0] * 0.3, lock.p[1] + 0.3, lock.p[2] + lock.n[1] * 0.3, 0x8fdcff, 6, 1.8); } }
        if (was < 1 && e.s[i] >= 1) { Y.snd('pop'); G.toastOnce('bthrin', '🚿 거품이 몽글몽글! 이제 [🚿 헹구기]', 20); if (hold === 's') hold = ''; }
        if (e.s[i] >= 2) { e.gig = 0.9; Y.snd('gem'); G.FX.pop(lock.p[0], lock.p[1], lock.p[2], 0xbfe9ff, 18, 2.6); }
      } else if (popT <= 0) { popT = 0.5; G.toastOnce('bthswap', soap ? '🧼 여긴 아직 진흙이에요! 먼저 [🧼 비누칠]' : '🚿 거품은 [🚿 헹구기]로 씻어요', 2); }
    }
    const e = ev[who];
    if (e) {
      if (!e.over) {
        if (e.s.every(v => v >= 2)) { e.over = 0.001; e.win = true; sendT = 0; reveal(e); pay(e, who, !!e.help); }
        else if (night) { e.over = 0.001; e.win = false; sendT = 0; G.toast('🫧 골렘이 "하암~ 다음에 또 씻겨 줘" 하고 집에 갔어요'); }
      }
      sendT -= dt; if (sendT <= 0) { sendT = 0.4; if (online()) pub({ k: 'st', id: e.id, p: [e.x, e.y, e.z, +e.rot.toFixed(2)], c: e.c, s: e.s.map(v => +v.toFixed(2)), o: e.over ? (e.win ? 2 : 1) : 0, h: e.help ? 1 : 0 }); }
    }
    const f = ev[other()]; if (f && touched && !f.over) { wT -= dt; if (wT <= 0) { wT = 0.35; pub({ k: 'w', id: f.id, s: f.s.map(v => +v.toFixed(2)) }); } }
    for (const w in ev) { const v = ev[w]; if (v.over) { v.over += dt; if (v.over > (v.win ? 9 : 2.4)) { if (v.win) G.FX.pop(v.x, v.y + 1, v.z, 0xffffff, 18, 2.5); drop(w); } } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); ui(!!o.cityView);
  };
  Bt._dbg = () => ({ ev, lock, hold, touched }); Bt._begin = begin; Bt._hold = k => { hold = k; };
})(window.G);
