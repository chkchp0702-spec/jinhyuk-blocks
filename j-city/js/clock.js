// J-City — 새 놀이 12/22 저녁: ⏰ 시계탑 약속 시간 (J12/22-7) · 왕국
// 우리 마을 가운데 가까운 빈터 바닥에 커다란 시계판(지름 9칸) + 작은 시계탑이 있어요(블록이 아닌 장식)
//   옆에 선 주민이 "3시 반에 놀자!" → 시계판 위에서 바늘 단추로 바늘을 밀어 맞춰요
//   [짧은 바늘 ↻] 한 칸 = 1시간 · [긴 바늘 ↻] 한 칸 = 5분 (↺ 는 거꾸로). 짧은 바늘은 진짜 시계처럼 긴 바늘 따라 살짝 움직여 보여요
//   딱 맞으면 시계탑 종이 땡땡~ 주민이 폴짝폴짝! 하루(게임 속 하루)에 세 번까지 부탁해요. "N시" → "N시 반" → "N시" 차례로
// 🤝 형제가 같이 시계판 가까이 있으면: 진율이는 짧은 바늘, 진혁이는 긴 바늘만 맡아요(서로 탓할 일이 없게). 혼자면 두 바늘 다
//   형제 마을 시계도 같이 돌릴 수 있어요(바늘은 그 마을 주인 기기가 정해요)
// 신호 'clk/' : st(내 마을 시계 상태 — 바뀔 때와 3초마다) · push(형제 마을 시계 바늘 밀기)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const K = G.Clock = {};
  const RAD = 4.5, NEAR = 7, DUO = 14, MAXN = 3;
  let who = null, mode = null, time = 0, S = null, R = null, lastQ = 0, sendT = 0, stuck = 0, party = {}, nextT = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('clk/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const say = (h, m) => h + '시' + (m === 30 ? ' 반' : m ? ' ' + m + '분' : '');
  const town = w => (w === who ? S : R);
  K.spot = () => (S ? S.spot : null);

  // ---------- 자리 ----------
  // 회전목마·축제 깃발·풍차 같은 큰 꾸밈과 나무 잎 밑은 피해요
  const deco = (x, z, r) => [G.Carnival, G.Festival, G.Hillside].some(m => m && m.near && m.near(x + 0.5, z + 0.5, r));
  // 바닥이 한 칸쯤 울퉁불퉁해도 괜찮아요: 시계판은 돌 받침 위에 올라가 있어요(제일 높은 곳에 맞춰요)
  function free(x, z, h) {
    if (deco(x, z, h + 3)) return 0;
    let lo = 99, hi = 0;
    for (let i = -h; i <= h; i++) for (let j = -h; j <= h; j++) { const g = Y.groundOk(x + i, z + j); if (!g || Y.inBld(x + i, z + j, 0)) return 0; lo = Math.min(lo, g); hi = Math.max(hi, g); }
    return hi - lo <= 1 ? hi : 0;
  }
  function findSpot() {
    const c = G.home, xs = G.Xmas && G.Xmas._dbg && G.Xmas._dbg().S, avoid = xs ? [{ x: xs.spot.x, z: xs.spot.z }] : [];
    for (let t = 0; t < 900; t++) {
      const r = 6 + 44 * t / 900, a = t * 2.399 + 2.1, x = Math.floor(c.x + Math.cos(a) * r), z = Math.floor(c.z + Math.sin(a) * r);
      if (avoid.some(p => Math.hypot(p.x - x, p.z - z) < 10)) continue;
      const y = free(x, z, 4); if (y) return { x: x + 0.5, y, z: z + 0.5 };
    }
    return null;
  }
  function stillOk(sp) { const x = Math.floor(sp.x), z = Math.floor(sp.z), g = Y.groundOk(x, z); return !!g && sp.y - g >= 0 && sp.y - g <= 1 && !Y.inBld(x, z, 0); }
  function load() {
    let o = null; try { o = JSON.parse(store.get('jc-clock-' + who) || 'null'); } catch (e) { }
    if (o && o.spot && Number.isFinite(o.spot.x) && stillOk(o.spot)) return { spot: o.spot, h: (o.h | 0) || 12, m: (o.m | 0) % 60, req: o.req && o.req.h ? { h: o.req.h | 0, m: o.req.m | 0 } : null, n: o.n | 0, day: o.day | 0, ok: 0 };
    const spot = findSpot(); return spot ? { spot, h: 12, m: 0, req: null, n: 0, day: G.City.day, ok: 0 } : null;
  }
  function save() { if (S) store.set('jc-clock-' + who, JSON.stringify({ spot: S.spot, h: S.h, m: S.m, req: S.req, n: S.n, day: S.day })); sendT = 0; }
  const pack = s => ({ c: [s.spot.x, s.spot.y, s.spot.z], h: s.h, m: s.m, r: s.req ? [s.req.h, s.req.m] : 0, n: s.n, ok: s.ok ? 1 : 0 });
  function unpack(d) {
    if (!d || !Array.isArray(d.c)) return null; const n = v => (Number.isFinite(+v) ? +v : 0);
    return { spot: { x: n(d.c[0]), y: n(d.c[1]), z: n(d.c[2]) }, h: Math.max(1, Math.min(12, d.h | 0)), m: Math.max(0, Math.min(55, d.m | 0)), req: Array.isArray(d.r) ? { h: d.r[0] | 0, m: d.r[1] | 0 } : null, n: d.n | 0, ok: d.ok ? 1 : 0 };
  }

  // ---------- 부탁 · 바늘 ----------
  function newReq() {
    if (!S || S.n >= MAXN) return;
    const h = 1 + ((Math.random() * 12) | 0), half = S.n % 2 === 1; let m = half ? 30 : 0;
    if (h === S.h && m === S.m) m = half ? 0 : 30;
    S.req = { h, m }; stuck = 0; save();
    if (Math.hypot(P.x - S.spot.x, P.z - S.spot.z) < 30) { Y.snd('peep'); G.toast('⏰ 주민: "' + say(h, m) + '에 놀자!" — 시계 바늘을 ' + say(h, m) + '로 맞춰요'); }
  }
  function apply(s, hand, dir) {
    if (hand === 'h') s.h = ((s.h - 1 + dir + 12) % 12) + 1; else s.m = (s.m + dir * 5 + 60) % 60;
  }
  function check() {
    if (!S || !S.req || S.req.h !== S.h || S.req.m !== S.m) return;
    const r = S.req; S.req = null; S.n++; S.ok = 1; party.me = 3.2; nextT = 5; save();
    Y.snd('chime', Math.min(4, r.h > 4 ? 3 : r.h)); setTimeout(() => Y.snd('yay'), 900);
    G.FX.fireworks(S.spot.x, S.spot.y + 6, S.spot.z, 4);
    G.toast('🔔 땡땡~ ' + say(r.h, r.m) + ' 딱 맞았어요! 주민이 신나서 폴짝폴짝' + (S.n >= MAXN ? ' · 오늘 약속은 다 지켰어요!' : ''));
    pub({ k: 'st', s: pack(S) }); setTimeout(() => { if (S) S.ok = 0; }, 3000);
  }
  K.push = function (hand, dir) {
    const tw = nearClock(); if (!tw) return; const s = town(tw); if (!s) return;
    if (!allowed(tw).includes(hand)) { G.toastOnce('clkrole', hand === 'h' ? '🕐 짧은 바늘은 진율이가 맡았어요!' : '🕐 긴 바늘은 진혁이가 맡았어요!', 3); return; }
    Y.snd('tink'); apply(s, hand, dir);
    if (tw === who) { save(); check(); } else pub({ k: 'push', hand, dir });
  };
  function allowed(tw) {
    const s = town(tw); if (!s) return [];
    const pp = G.Net.peers[other()], duo = online() && pp && pp.mesh && Math.hypot(pp.mesh.position.x - s.spot.x, pp.mesh.position.z - s.spot.z) < DUO;
    return duo ? (who === 'jy' ? ['h'] : ['m']) : ['h', 'm'];
  }

  // ---------- 신호 ----------
  G.Net.on('clk/', 'clk/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st') { const s = unpack(d.s); if (!s) return; if (s.ok && !(R && R.ok)) { party.peer = 3.2; if (Math.hypot(P.x - s.spot.x, P.z - s.spot.z) < 40) { Y.snd('chime', 3); G.FX.fireworks(s.spot.x, s.spot.y + 6, s.spot.z, 4); G.toast('🔔 땡땡~ ' + name(d.from) + ' 마을 시계 약속 딱 맞았어요!'); } } R = s; }
    else if (d.k === 'push' && S && (d.hand === 'h' || d.hand === 'm')) { apply(S, d.hand, d.dir < 0 ? -1 : 1); save(); check(); }
  });

  // ---------- 모형: 시계판 · 숫자 · 바늘 · 시계탑 · 주민 ----------
  const clocks = {};
  function model() {
    const g = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, 0.16, 48), new THREE.MeshLambertMaterial({ color: 0xfff4dc })); face.position.y = 0.08; g.add(face);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.3, RAD + 0.5, 1.3, 48), new THREE.MeshLambertMaterial({ color: 0x9a9aa0 })); base.position.y = -0.64; g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(RAD, 0.18, 8, 48), new THREE.MeshLambertMaterial({ color: 0x8b5a2b })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.16; g.add(rim);
    const T = [];
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, big = i % 5 === 0, rr = RAD - (big ? 0.42 : 0.3); T.push([big ? 0.18 : 0.08, 0.06, big ? 0.5 : 0.22, 0x3b2414, Math.sin(a) * rr, 0.19, -Math.cos(a) * rr]); }
    g.add(new THREE.Mesh(Y.merge(T), Y.VC));
    const hg = Y.merge([[0.5, 0.14, 2.4, 0x3f7bff, 0, 0, -1.0], [0.8, 0.14, 0.5, 0x3f7bff, 0, 0, -2.25]]), mg = Y.merge([[0.28, 0.12, 3.7, 0xe2453c, 0, 0, -1.65], [0.55, 0.12, 0.45, 0xe2453c, 0, 0, -3.5]]);
    const hh = new THREE.Mesh(hg, Y.VC), mh = new THREE.Mesh(mg, Y.VC); hh.position.y = 0.28; mh.position.y = 0.4; g.add(hh, mh);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16), new THREE.MeshLambertMaterial({ color: 0xffd23f })); cap.position.y = 0.45; g.add(cap);
    const nums = [];
    for (let n = 1; n <= 12; n++) { const s = Y.tag(String(n), 1.9), a = n / 12 * 6.283, rr = RAD - 1.35; s.position.set(Math.sin(a) * rr, 0.75, -Math.cos(a) * rr); g.add(s); nums.push(s); }
    // 시계탑(시계판 12시 쪽 바깥)
    const tw = new THREE.Group(), TL = [[1.8, 4.6, 1.8, 0xd9b38c, 0, 2.3, 0], [2.1, 0.3, 2.1, 0x8b5a2b, 0, 4.7, 0], [0.2, 1.2, 0.2, 0x8b5a2b, -0.75, 5.4, -0.75], [0.2, 1.2, 0.2, 0x8b5a2b, 0.75, 5.4, -0.75], [0.2, 1.2, 0.2, 0x8b5a2b, -0.75, 5.4, 0.75], [0.2, 1.2, 0.2, 0x8b5a2b, 0.75, 5.4, 0.75], [2.0, 0.35, 2.0, 0xe2453c, 0, 6.15, 0], [1.3, 0.6, 1.3, 0xe2453c, 0, 6.6, 0], [0.3, 0.6, 0.3, 0xffd23f, 0, 7.2, 0], [1.2, 1.2, 0.08, 0xfff4dc, 0, 3.4, 0.92], [0.08, 0.5, 0.04, 0x3b2414, 0, 3.55, 0.97], [0.4, 0.08, 0.04, 0x3b2414, 0.15, 3.4, 0.97], [0.8, 1.2, 0.08, 0x6a4424, 0, 0.6, 0.92]];
    tw.add(new THREE.Mesh(Y.merge(TL), Y.VC));
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 0.55, 14), new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x4a3000 })); const bp = new THREE.Group(); bp.position.y = 5.9; bell.position.y = -0.4; bp.add(bell); tw.add(bp);
    tw.position.set(0, 0, -(RAD + 1.6)); g.add(tw);
    const v = G.City.makeVillager(11); g.add(v.g); v.g.position.set(RAD + 1.3, 0, 0.8);
    g.visible = false; G.scene.add(g);
    return { g, hh, mh, bp, v, tag: null, text: '' };
  }
  function setTag(c, text) {
    if (c.text === text) return; if (c.tag) { c.g.remove(c.tag); c.tag.material.map.dispose(); c.tag.material.dispose(); c.tag = null; } c.text = text;
    if (text) { c.tag = Y.tag(text, 3.4); c.tag.scale.set(3.4, 3.4 * 0.375, 1); c.tag.position.set(RAD + 1.3, 2.9, 0.8); c.g.add(c.tag); }
  }
  function draw(dt) {
    for (const w of ['jh', 'jy']) {
      const s = mode === 'kingdom' ? town(w) : null; let c = clocks[w];
      if (!s) { if (c) c.g.visible = false; continue; }
      if (!c) c = clocks[w] = model();
      c.g.visible = Math.hypot(s.spot.x - P.x, s.spot.z - P.z) < 100; if (!c.g.visible) continue;
      c.g.position.set(s.spot.x, s.spot.y, s.spot.z);
      const ha = ((s.h % 12) + s.m / 60) / 12 * 6.283, ma = s.m / 60 * 6.283;
      c.hh.rotation.y += (-ha - c.hh.rotation.y) * Math.min(1, dt * 12); c.mh.rotation.y += (-ma - c.mh.rotation.y) * Math.min(1, dt * 12);
      if (Math.abs(c.hh.rotation.y + ha) > 3) c.hh.rotation.y = -ha; if (Math.abs(c.mh.rotation.y + ma) > 3) c.mh.rotation.y = -ma;
      const pt = w === who ? party.me || 0 : party.peer || 0;
      c.bp.rotation.z = pt > 0 ? Math.sin(time * 14) * 0.5 : 0;
      const hop = pt > 0 ? Math.abs(Math.sin(time * 8)) * 0.8 : 0; c.v.g.position.y = hop; c.v.g.rotation.y = pt > 0 ? time * 5 : -Math.PI / 2 + Math.sin(time * 0.8) * 0.3;
      c.v.mat.userData.sw && (c.v.mat.userData.sw.value = pt > 0 ? Math.sin(time * 14) * 0.9 : Math.sin(time * 2) * 0.15);
      setTag(c, pt > 0 ? '고마워! 놀자~' : s.req ? say(s.req.h, s.req.m) + '에 놀자!' : s.n >= MAXN ? '내일 또 놀자!' : '');
    }
    party.me = Math.max(0, (party.me || 0) - dt); party.peer = Math.max(0, (party.peer || 0) - dt);
  }

  // ---------- 화면 ----------
  function nearClock() {
    for (const w of [who, other()]) { const s = town(w); if (s && Math.hypot(s.spot.x - P.x, s.spot.z - P.z) < NEAR && Math.abs(s.spot.y - P.y) < 3) return w; }
    return null;
  }
  function ui(city) {
    const h = $('clkHud'), bar = $('clkBar'); if (!h) return;
    const tw = !city && mode === 'kingdom' && !P.zipRide && !P.pig && !P.fly ? nearClock() : null, s = tw ? town(tw) : null;
    bar.hidden = !s; h.hidden = !s;
    if (!s) return;
    const al = allowed(tw), duo = al.length === 1;
    for (const b of bar.querySelectorAll('button')) b.hidden = !al.includes(b.dataset.hand);
    let t = '⏰ ' + (tw === who ? '' : name(tw) + ' 마을 · ');
    if (s.req) {
      t += '주민: "' + say(s.req.h, s.req.m) + '에 놀자!"';
      if (duo) t += ' · ' + (al[0] === 'h' ? '🔵 나는 짧은 바늘(시)' : '🔴 나는 긴 바늘(분)');
      if (stuck > 35 && tw === who) t += ' · 💡 ' + (s.req.m === 30 ? '긴 바늘은 6, 짧은 바늘은 ' + s.req.h + '과 ' + (s.req.h % 12 + 1) + ' 사이' : '긴 바늘은 12, 짧은 바늘은 ' + s.req.h);
    } else t += s.n >= MAXN ? '오늘 약속은 다 지켰어요! 내일 또 놀자~' : '주민이 생각 중… 곧 약속 시간을 말해요';
    if (h.textContent !== t) h.textContent = t;
  }

  // ================= 시작 · 매 프레임 =================
  K.init = function (w, m) {
    who = w; mode = m; S = null; R = null; lastQ = 0; sendT = 0; stuck = 0; party = {}; nextT = 2;
    for (const k in clocks) clocks[k].g.visible = false;
    for (const id of ['clkHud', 'clkBar']) { const el = $(id); if (el) el.hidden = true; }
  };
  let chkT = 0;
  K.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt;
    chkT -= dt;
    if (!S && time > 1.2 && chkT <= 0) { chkT = 5; S = load(); if (S) save(); }
    if (S && chkT <= 0) { chkT = 10; if (!stillOk(S.spot)) { const sp = findSpot(); if (sp) { S.spot = sp; save(); } } }
    if (S) {
      if (S.day !== G.City.day) { S.day = G.City.day; S.n = 0; save(); }
      if (!S.req && S.n < MAXN && !G.isNight()) { nextT -= dt; if (nextT <= 0) { nextT = 4; newReq(); } }
      if (S.req) stuck += dt;
      sendT -= dt; if (sendT <= 0 && online()) { sendT = 3; pub({ k: 'st', s: pack(S) }); }
    }
    draw(dt); ui(!!o.cityView);
  };
  if ($('clkBar')) for (const b of $('clkBar').querySelectorAll('button')) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); K.push(b.dataset.hand, +b.dataset.dir); });
    b.addEventListener('click', e => e.stopPropagation());
  }
  K._dbg = () => ({ S, R }); K._req = newReq;
})(window.G);
