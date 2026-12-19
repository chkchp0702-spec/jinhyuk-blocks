// J-City — 새 놀이 12/19 저녁: 🐥 아기 오리 줄줄이 (J12/19-8) · 왕국
// 사흘에 한 번 낮에 길 잃은 아기 오리들이 우리 마을 둘레에 흩어져 삐약삐약(형제가 들어와 있으면 10마리, 혼자면 5마리)
//   다가가면 내 뒤로 졸졸졸~ 내가 걸은 길을 그대로 따라와요(점프하면 폴짝!). 한 마리는 자꾸 한눈파는 막내라 조금 늦게 와요
//   연못의 엄마 오리 가까이 데려가면 퐁당퐁당. 모두 모이면 형제 둘 다 코인 20. 시간 제한 없음(밤이 되면 엄마가 데리러 와요)
// 함께하기: 오리 자리·누구 뒤인지는 마을 주인 기기가 정해요. "합쳐서 ○/10"만 보여 주고 누가 몇 마리인지는 안 보여 줘요. 신호 'dk/' st · get · home
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const Dk = G.Ducks = {};
  const COIN = 20, PICK = 2.6, HOME = 6.5, GAP = 0.85, KS = 1.45;
  const FREE = 0, JH = 1, JY = 2, IN = 3;
  let who = null, mode = null, time = 0, ev = {}, at0 = 50, at0Day = -1, sendT = 0, askT = 0, lastQ = 0, tagT = 0, tags = [], trail = {}, paid = {}, mine = false;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City, sOf = w => (w === 'jy' ? JY : JH);
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('dk/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  // ---------- 엄마 오리 자리 · 아기 오리 자리 ----------
  const wet = (x, z) => W.get(x, W.SEA, z) === W.B.WATER && !W.get(x, W.SEA + 1, z);
  function mamaSpot() {
    for (let t = 0; t < 1400; t++) {
      const r = 6 + t / 1400 * 44, a = t * 2.399, x = Math.floor(G.home.x + Math.cos(a) * r), z = Math.floor(G.home.z + Math.sin(a) * r);
      let ok = true; for (let i = -2; i <= 2 && ok; i++) for (let j = -2; j <= 2; j++) if (!wet(x + i, z + j)) { ok = false; break; }
      if (ok) return { x: x + 0.5, y: W.SEA + 0.88, z: z + 0.5, pond: 0 };
    }
    const p = Y.flat(G.home.x, G.home.z, 6, 34, 2); return p ? { x: p.x, y: p.y + 0.06, z: p.z, pond: 1 } : null;
  }
  function begin(num) {
    const m = mamaSpot(); if (!m) return false;
    const n = num || (online() ? 10 : 5), d = [];
    for (let t = 0; t < 900 && d.length < n; t++) {
      const a = Math.random() * 6.283, r = 8 + Math.random() * (t < 500 ? 17 : 24), x = Math.floor(m.x + Math.cos(a) * r), z = Math.floor(m.z + Math.sin(a) * r), y = Y.groundOk(x, z);
      if (!y || Math.abs(y - m.y) > 7 || Y.inBld(x, z, 1) || d.some(k => Math.hypot(k.x - x, k.z - z) < 3) || Math.hypot(P.x - x, P.z - z) < 4) continue;
      d.push({ x: x + 0.5, y, z: z + 0.5, s: FREE });
    }
    if (d.length < 3) return false;
    const e = ev[who] = { id: (Math.random() * 1e9 | 0).toString(36), m, d, last: time, born: 0 }; model(e);
    store.set('jc-ducks-' + who, String(C().day)); mine = false; sendT = 0; Y.snd('peep'); setTimeout(() => Y.snd('peep'), 350);
    G.toast('🐥 삐약삐약! 길 잃은 아기 오리 ' + d.length + '마리가 있어요. 다가가면 졸졸 따라와요 → 엄마 오리에게!');
    return true;
  }

  // ---------- 모형 ----------
  const DM = new THREE.MeshBasicMaterial({ vertexColors: true });
  function model(e) {
    const g = G.Pals.geo(); e.g = new THREE.Group(); G.scene.add(e.g);
    e.mo = new THREE.Mesh(g.mom, DM); e.mo.scale.setScalar(1.5); e.g.add(e.mo);
    if (e.m.pond) { const p = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.1, 28), new THREE.MeshBasicMaterial({ color: 0xe8d6a4 })), b = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.14, 28), new THREE.MeshBasicMaterial({ color: 0x56b8f0 })); p.add(a, b); p.position.set(e.m.x, e.m.y - 0.02, e.m.z); e.g.add(p); }
    e.tip = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 4), new THREE.MeshBasicMaterial({ color: 0xffe14d, fog: false })); e.tip.rotation.x = Math.PI; e.g.add(e.tip);
    e.d.forEach((k, i) => { k.o = new THREE.Mesh(g.kid, DM); k.o.position.set(k.x, k.y, k.z); e.g.add(k.o); k.ph = i * 1.7; k.a = i * 2.1; });
  }
  function drop(w) { const e = ev[w]; if (!e) return; G.scene.remove(e.g); delete ev[w]; }

  // ---------- 규칙 (마을 주인 기기) ----------
  function get(e, i, w) { const k = e.d[i]; if (!k || k.s !== FREE || e.over) return; k.s = sOf(w); k.n = ++e.cnt || (e.cnt = 1); sendT = 0; if (w !== who) e.help = true; else e.me = true; }
  function home(e, w) {
    let n = 0; for (const k of e.d) if (k.s === sOf(w)) { k.s = IN; n++; } if (!n) return; sendT = 0;
    if (e.d.every(k => k.s === IN)) { e.over = 0.001; e.win = true; }
  }
  function splash(e, n) { for (let i = 0; i < Math.min(4, n); i++) setTimeout(() => { Y.snd(i % 2 ? 'peep' : 'splash'); G.FX.pop(e.m.x + Math.cos(i * 2) * 1.2, e.m.y + 0.2, e.m.z + Math.sin(i * 2) * 1.2, 0x9fe4ff, 12, 2.2); }, i * 220); }
  function pay(e, help) {
    if (paid[e.id]) return; paid[e.id] = 1; C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    setTimeout(() => { Y.snd('yay'); G.FX.fireworks(e.m.x, e.m.y + 4, e.m.z, help ? 8 : 5); }, 500);
    G.toast('🎉 꽥꽥, 고마워! ' + (help ? Y.josa(name(other()), '이랑', '랑') + ' 합쳐서 ' : '') + '아기 오리 ' + e.d.length + '마리가 모두 엄마 품으로! ' + (help ? '둘 다 ' : '') + '코인 +' + COIN);
  }

  // ---------- 신호 ----------
  G.Net.on('dk/', 'dk/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st' && Array.isArray(d.d) && Array.isArray(d.m)) {
      const m = d.m.map(Number), l = d.d.slice(0, 12).map(a => (a || []).map(Number)); if (m.length !== 4 || !m.every(Number.isFinite) || !l.every(a => a.length === 5 && a.every(Number.isFinite))) return;
      let e = ev[d.from];
      if (!e || e.id !== d.id) {
        if (d.o) return; drop(d.from);
        e = ev[d.from] = { id: String(d.id), m: { x: m[0], y: m[1], z: m[2], pond: m[3] }, d: l.map(a => ({ x: a[0], y: a[1], z: a[2], s: a[3], n: a[4] })), last: time, born: 0 }; model(e); mine = false; Y.snd('peep');
        G.toast('🐥 ' + name(d.from) + ' 마을에 길 잃은 아기 오리들이 있어요! 같이 찾아 줄까요? [메뉴] → ' + name(d.from) + ' 마을 가기');
      }
      e.last = time; let inn = 0;
      l.forEach((a, i) => { const k = e.d[i]; if (!k) return; if (k.s !== a[3]) { if (a[3] === IN) inn++; else if (a[3] === FREE) { k.x = a[0]; k.y = a[1]; k.z = a[2]; } k.s = a[3]; } k.n = a[4]; });
      if (inn) splash(e, inn);
      if (d.o && !e.over) { e.over = 0.001; e.win = d.o === 2; if (e.win && mine) pay(e, true); }
    } else { const e = ev[who]; if (!e || e.id !== d.id || e.over) return; if (d.k === 'get') get(e, d.i | 0, d.from); else if (d.k === 'home') { const n = e.d.filter(k => k.s === sOf(d.from)).length; home(e, d.from); if (n) splash(e, n); } }
  });

  // ---------- 걸은 길 기억하기 → 오리가 그대로 따라와요 ----------
  function walk(w, x, y, z) {
    const t = trail[w] || (trail[w] = []), a = t[0];
    if (a && Math.hypot(a[0] - x, a[2] - z) > 5) t.length = 0; // 대포·짚라인·마을 가기: 길을 새로 시작
    if (!a || !t.length || Math.hypot(a[0] - x, a[2] - z) > 0.12) t.unshift([x, y, z]); else if (Math.abs(a[1] - y) > 0.05 && y > a[1]) a[1] = y;
    if (t.length > 160) t.length = 160;
  }
  function at(w, dist) { // 길 따라 dist 칸 뒤
    const t = trail[w]; if (!t || !t.length) return null; let left = dist;
    for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], l = Math.hypot(a[0] - b[0], a[2] - b[2]); if (l >= left) { const k = left / (l || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } left -= l; }
    return t[t.length - 1];
  }
  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], far = Math.hypot(e.m.x - P.x, e.m.z - P.z) > 120; e.g.visible = !far; e.born += dt; if (far) continue;
      const ma = time * 0.35, hap = e.over && e.win, r0 = 0.7;
      e.mo.position.set(e.m.x + Math.cos(ma) * r0, e.m.y + Math.sin(time * 2.2) * 0.04, e.m.z + Math.sin(ma) * r0); e.mo.rotation.set(0, -ma, hap ? Math.sin(time * 12) * 0.12 : 0);
      e.tip.visible = !e.over; e.tip.position.set(e.m.x, e.m.y + 3 + Math.abs(Math.sin(time * 3)) * 0.4, e.m.z); e.tip.rotation.y = time * 2;
      const rank = { [JH]: 0, [JY]: 0 }, li = e.d.map((k, i) => [k, i]).sort((p, q) => (p[0].n || 0) - (q[0].n || 0)); let hi = 0;
      for (const [k, i] of li) {
        const o = k.o, baby = i === 0, sc = KS * (baby ? 0.8 : 1), px = o.position.x, pz = o.position.z; let tx = k.x, ty = k.y, tz = k.z, sp = 7, hop = 0, face = null;
        if (k.s === FREE) { const q = Math.sin(time * 0.7 + k.ph); hop = Math.abs(Math.sin(time * 5 + k.ph)) * 0.16; face = k.a + q * 1.2; tx += Math.cos(time * 0.5 + k.ph) * 0.35; tz += Math.sin(time * 0.6 + k.ph) * 0.35; sp = 3; if (Math.hypot(P.x - k.x, P.z - k.z) < 9) face = Math.atan2(P.x - px, P.z - pz); }
        else if (k.s === IN) { const a = -time * 0.55 + (hi++) * 6.283 / Math.max(5, e.d.length), r = 1.75; tx = e.m.x + Math.cos(a) * r; tz = e.m.z + Math.sin(a) * r; ty = e.m.y - 0.02; sp = 4; face = Math.atan2(Math.sin(a), -Math.cos(a)); if (hap) hop = Math.abs(Math.sin(time * 7 + k.ph)) * 0.35; }
        else {
          const wk = k.s === JY ? 'jy' : 'jh', n = rank[k.s]++, lag = baby ? 1.4 + Math.max(0, Math.sin(time * 0.8)) * 1.6 : 0, p = at(wk, 1 + n * GAP + lag);
          if (p) { tx = p[0] + Math.sin(time * 4 + k.ph) * 0.07; ty = p[1]; tz = p[2]; } sp = 11;
          k.x = tx; k.y = ty; k.z = tz;
        }
        if (Math.hypot(tx - px, tz - pz) > 9) { o.position.set(tx, ty, tz); G.FX.pop(tx, ty + 0.4, tz, 0xffe866, 6, 1.4); } // 너무 멀어지면 폴짝 옆으로
        else { const q = Math.min(1, dt * sp); o.position.x += (tx - px) * q; o.position.z += (tz - pz) * q; k.fy = (k.fy ?? ty) + (ty - (k.fy ?? ty)) * Math.min(1, dt * 12); }
        if (k.fy === undefined || Math.abs(k.fy - ty) > 6) k.fy = ty;
        const mv = Math.hypot(o.position.x - px, o.position.z - pz) / Math.max(dt, 1e-3);
        if (face === null) face = mv > 0.4 ? Math.atan2(o.position.x - px, o.position.z - pz) : o.rotation.y;
        if (k.s === JH || k.s === JY) hop = mv > 0.4 ? Math.abs(Math.sin(time * 11 + k.ph)) * 0.12 : 0;
        o.position.y = k.fy + hop; let dr = face - o.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; o.rotation.y += dr * Math.min(1, dt * 9);
        o.rotation.z = mv > 0.4 ? Math.sin(time * 13 + k.ph) * 0.16 : 0; o.scale.setScalar(sc * Math.min(1, e.born / 0.4) * (e.over > 9 ? Math.max(0.01, 1 - (e.over - 9)) : 1));
      }
    }
  }
  // 삐약! 말풍선: 가까운 아기 오리 두 마리까지 번갈아
  function peeps(dt, city) {
    tagT -= dt; if (tagT <= 0) {
      tagT = 1.6; if (!tags.length) for (let i = 0; i < 2; i++) { const s = Y.tag(i ? '삐약!' : '삐약삐약', 1.5); s.visible = false; G.scene.add(s); tags.push({ s, k: null, t: 0 }); }
      const l = []; if (!city) for (const w in ev) if (!ev[w].over) for (const k of ev[w].d) if (k.s === FREE) { const d = Math.hypot(k.x - P.x, k.z - P.z); if (d < 38) l.push([d, k]); } l.sort((a, b) => a[0] - b[0]);
      tags.forEach((t, i) => { t.k = l[i] ? l[i][1] : null; t.t = 1.1; }); if (l[0] && l[0][0] < 16) Y.snd('peep', 1 - l[0][0] / 20);
    }
    for (const t of tags) { t.t -= dt; t.s.visible = !!t.k && t.t > 0 && t.k.s === FREE; if (t.s.visible) { t.s.position.set(t.k.o.position.x, t.k.o.position.y + 1.7, t.k.o.position.z); const d = Math.hypot(t.k.x - P.x, t.k.z - P.z), q = 1.5 + d * 0.05; t.s.scale.set(q, q * 0.375, 1); } }
  }
  function ui(city) {
    const h = $('dkHud'); if (!h) return; let b = null, bd = ['rscHud', 'bthHud'].some(k => $(k) && !$(k).hidden) ? 30 : 130; for (const w in ev) { const e = ev[w], d = Math.hypot(e.m.x - P.x, e.m.z - P.z); if (!e.over && d < bd) { bd = d; b = e; } }
    h.hidden = !b || city; if (h.hidden) return;
    const my = b.d.filter(k => k.s === sOf(who)).length, fr = b.d.filter(k => k.s === FREE).map(k => [Math.hypot(k.x - P.x, k.z - P.z), k]).sort((p, q) => p[0] - q[0]), inn = b.d.filter(k => k.s === IN).length, l = b.d.length;
    const t = '🐥 ' + (online() ? '합쳐서 ' : '') + inn + '/' + l + (fr.length ? ' · 아기 오리 ' + Y.arrow(fr[0][1].x, fr[0][1].z) + ' ' + Math.round(fr[0][0]) + '칸' : '') + (my ? ' · 엄마 🦆 ' + Y.arrow(b.m.x, b.m.z) + ' ' + Math.round(bd) + '칸' : '') + (!fr.length && !my ? ' · 거의 다 왔어요!' : '');
    if (h.textContent !== t) h.textContent = t;
  }

  // ================= 시작 · 매 프레임 =================
  Dk.init = function (w, m) { for (const k in ev) drop(k); who = w; mode = m; trail = {}; at0Day = -1; lastQ = 0; const h = $('dkHud'); if (h) h.hidden = true; };
  Dk.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 30; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'ducks' && !night && c.t > at0 && c.t < 170 && !o.cityView && store.get('jc-ducks-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    if (!Object.keys(ev).length) { if (tags.length) tags.forEach(t => { t.s.visible = false; }); const h = $('dkHud'); if (h && !h.hidden) h.hidden = true; return; }
    const op = G.Net.peers[other()];
    walk(who, P.x, P.y, P.z); if (op && op.mesh && op.mesh.visible) walk(other(), op.x, op.y, op.z);
    askT -= dt;
    for (const w in ev) {
      const e = ev[w], own = w === who; if (e.over || o.cityView) continue;
      // 다가가면 따라와요
      e.d.forEach((k, i) => { if (k.s !== FREE || Math.hypot(k.x - P.x, k.z - P.z) > PICK || Math.abs(k.y - P.y) > 4) return; if (own) got(e, k, i); else if (askT <= 0) { askT = 0.3; pub({ k: 'get', id: e.id, i }); } });
      const my = e.d.filter(k => k.s === sOf(who)).length;
      if (my > (e.my || 0)) { mine = true; if (!own) { Y.snd('peep', 1); Y.snd('pop'); } tell(my); } e.my = my;
      if (my && Math.hypot(e.m.x - P.x, e.m.z - P.z) < HOME) { if (own) { home(e, who); splash(e, my); } else if (askT <= 0) { askT = 0.3; pub({ k: 'home', id: e.id }); } }
    }
    const e = ev[who];
    if (e) {
      if (e.help && !online()) for (const k of e.d) if (k.s === sOf(other())) k.s = FREE; // 형제가 나가면 오리는 그 자리에서 기다려요
      if (e.over && e.win) pay(e, !!e.help);
      if (!e.over && night) { e.over = 0.001; e.win = false; sendT = 0; G.toast('🦆 밤이 돼서 엄마 오리가 아기 오리들을 데리러 왔어요. 다음에 또 놀아요!'); }
      sendT -= dt; if (sendT <= 0) { sendT = 0.4; if (online()) pub({ k: 'st', id: e.id, m: [e.m.x, e.m.y, e.m.z, e.m.pond], d: e.d.map(k => [+k.x.toFixed(1), +k.y.toFixed(1), +k.z.toFixed(1), k.s, k.n || 0]), o: e.over ? (e.win ? 2 : 1) : 0 }); }
    }
    for (const w in ev) { const v = ev[w]; if (v.over) { v.over += dt; if (v.over > (v.win ? 10 : 1.5)) drop(w); } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); peeps(dt, o.cityView); ui(!!o.cityView);
  };
  function got(e, k, i) { get(e, i, who); Y.snd('peep', 1); Y.snd('pop'); G.FX.pop(k.x, k.y + 0.6, k.z, 0xffe866, 8, 1.6); }
  function tell(n) { G.toastOnce('dkgot', n === 1 ? '🐥 삐약! 나를 엄마인 줄 알고 따라와요. 점프도 해 봐요!' : '🐥 삐약! 내 뒤로 ' + n + '마리 졸졸졸~', 0.5); }
  Dk._dbg = () => ({ ev, trail, mine }); Dk._begin = begin;
})(window.G);
