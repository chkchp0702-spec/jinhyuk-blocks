// J-City — 새 놀이 12/22 저녁: 🎄 우리 마을 크리스마스 트리 (J12/22-4) · 왕국
// 12월 20일~31일에만: 우리 마을 가운데 가까운 빈터에 커다란 트리가 뿅! (블록이 아닌 장식이라 저장·건물과 안 꼬여요)
//   마을 둘레에 반짝이는 장식 8개(빨강 공·파랑 공·사탕 지팡이·금 종)가 놓여 있어요 → 걸어가면 저절로 주워요
//   트리 가까이에서 [🎀 달기] → 손에 든 장식이 트리에 척! 8개를 다 달면 [⭐ 별 꾹!]
//   형제가 들어와서 트리 가까이(25칸) 있으면 둘이 4초 안에 같이 꾹 → 전구가 반짝반짝 켜지고 눈이 펑펑, 딸랑딸랑 징글벨!
//   형제가 없거나 멀리 있으면 혼자 꾹 해도 켜져요. 형제 마을 트리 장식도 같이 주워서 달아 줄 수 있어요
//   날마다(진짜 날짜) 새 장식이 놓여요. 다 꾸민 트리는 그날 밤새 반짝여요
// 신호 'xm/' : st(내 마을 트리·장식 상태, 바뀔 때와 3초마다) · pick · hang · star(형제 트리에 한 일) · wait · lit
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const X = G.Xmas = {};
  const NORN = 8, NEAR = 4.6, PICK = 1.7, DUO_WIN = 4, DUO_NEAR = 25;
  const KIND = ['🔴 빨강 공', '🔵 파랑 공', '🍭 사탕 지팡이', '🔔 금 종'];
  let who = null, mode = null, time = 0, S = null, R = null, carry = [], press = { me: -99, peer: -99 }, lastQ = 0, sendT = 0, snowT = 0, waitT = 0, done = {};
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('xm/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  X._force = false;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  X.season = () => { const d = new Date(); return X._force || (d.getMonth() === 11 && d.getDate() >= 20); };

  // ---------- 자리 찾기 (우리 마을 가운데 둘레 빈터) ----------
  // 회전목마·축제 깃발·풍차 같은 큰 꾸밈과 나무 잎 밑은 피해요
  const deco = (x, z, r) => [G.Carnival, G.Festival, G.Hillside].some(m => m && m.near && m.near(x + 0.5, z + 0.5, r));
  function free(x, z, h) {
    const y = Y.groundOk(x, z); if (!y || deco(x, z, h + 3)) return 0;
    for (let i = -h; i <= h; i++) for (let j = -h; j <= h; j++) {
      if (Y.groundOk(x + i, z + j) !== y || Y.inBld(x + i, z + j, 1)) return 0;
      if (h > 0) for (let k = 3; k < 9; k++) if (W.get(x + i, y + k, z + j)) return 0;
    }
    return y;
  }
  function find(cx, cz, r0, r1, h, avoid, seed) {
    for (let t = 0; t < 500; t++) {
      const r = r0 + (r1 - r0) * t / 500, a = t * 2.399 + seed, x = Math.floor(cx + Math.cos(a) * r), z = Math.floor(cz + Math.sin(a) * r);
      if (avoid.some(p => Math.hypot(p.x - x, p.z - z) < p.r)) continue;
      const y = free(x, z, h); if (y) return { x: x + 0.5, y, z: z + 0.5 };
    }
    return null;
  }
  function fresh() {
    const c = G.home, clk = G.Clock && G.Clock.spot && G.Clock.spot();
    const avoid = clk ? [{ x: clk.x, z: clk.z, r: 9 }] : [];
    const spot = find(c.x, c.z, 4, 30, 2, avoid, 0.7); if (!spot) return null;
    const orn = [], av = avoid.concat([{ x: spot.x, z: spot.z, r: 6 }]);
    for (let i = 0; i < NORN; i++) { const p = find(c.x, c.z, 8 + i * 2.2, 40, 0, av, i * 1.7 + Math.random() * 6); if (!p) break; orn.push({ x: p.x, y: p.y, z: p.z, k: i % 4, st: 0 }); av.push({ x: p.x, z: p.z, r: 5 }); }
    return { d: today(), spot, orn, lit: 0 };
  }
  const hungN = s => (s ? s.orn.filter(o => o.st === 2).length : 0);
  const pack = s => ({ d: s.d, c: [s.spot.x, s.spot.y, s.spot.z], o: s.orn.map(o => [+o.x.toFixed(1), o.y, +o.z.toFixed(1), o.k, o.st]), l: s.lit });
  function unpack(d) {
    if (!d || !Array.isArray(d.c) || !Array.isArray(d.o)) return null;
    const n = v => (Number.isFinite(+v) ? +v : 0);
    return { d: String(d.d || ''), spot: { x: n(d.c[0]), y: n(d.c[1]), z: n(d.c[2]) }, orn: d.o.slice(0, NORN).map(a => ({ x: n(a[0]), y: n(a[1]), z: n(a[2]), k: (a[3] | 0) % 4, st: Math.max(0, Math.min(2, a[4] | 0)) })), lit: d.l ? 1 : 0 };
  }
  function save() { if (S) store.set('jc-xmas-' + who, JSON.stringify(pack(S))); sendT = 0; }
  function load() {
    let s = null; try { s = unpack(JSON.parse(store.get('jc-xmas-' + who) || 'null')); } catch (e) { }
    if (s && s.d === today()) { s.orn.forEach(o => { if (o.st === 1) o.st = 0; }); return s; } // 손에 들고 있던 건 다시 바닥으로
    return null;
  }
  const town = w => (w === who ? S : R);

  // ---------- 줍기 · 달기 · 별 ----------
  function pickUp(w, i) {
    const s = town(w); if (!s || !s.orn[i] || s.orn[i].st !== 0) return;
    s.orn[i].st = 1; carry.push({ w, i, k: s.orn[i].k }); Y.snd('gem'); G.FX.pop(s.orn[i].x, s.orn[i].y + 0.8, s.orn[i].z, 0xffe14d, 10, 1.6);
    if (w === who) save(); else pub({ k: 'pick', i });
    G.toastOnce('xmpick', '🎄 ' + KIND[s.orn[i].k] + ' 주웠어요! 트리로 가서 [🎀 달기]', 6);
  }
  X.hang = function () {
    const tw = nearTree(); if (!tw) return;
    const s = town(tw), mine = carry.filter(c => c.w === tw); if (!mine.length) return;
    carry = carry.filter(c => c.w !== tw);
    for (const c of mine) if (s.orn[c.i]) s.orn[c.i].st = 2;
    Y.snd('bell'); G.FX.pop(s.spot.x, s.spot.y + 3, s.spot.z, 0xff8fc4, 18, 2.2);
    if (tw === who) save(); else pub({ k: 'hang', n: mine.map(c => c.i) });
    const h = hungN(s);
    G.toast(h >= NORN ? '🎄 장식을 다 달았어요! 이제 꼭대기 별을 [⭐ 별 꾹!]' + (online() ? ' — ' + name(other()) + '랑 같이 꾹 하면 더 멋져요' : '') : '🎀 척! 트리 장식 ' + h + '/' + NORN);
  };
  const peerNear = sp => { const pp = G.Net.peers[other()]; return online() && pp && pp.mesh && Math.hypot(pp.mesh.position.x - sp.x, pp.mesh.position.z - sp.z) < DUO_NEAR; };
  function ownerPress(by) { // 내 트리에서 별을 누름(내가 · 형제가)
    if (!S || S.lit || hungN(S) < NORN) return;
    press[by] = time;
    const meNear = Math.hypot(P.x - S.spot.x, P.z - S.spot.z) < DUO_NEAR, both = by === 'me' ? peerNear(S.spot) : meNear;
    if (!both || Math.abs(press.me - press.peer) <= DUO_WIN) { light(press.me > 0 && press.peer > 0 && Math.abs(press.me - press.peer) <= DUO_WIN); return; }
    if (by === 'me') { G.toast('⭐ 꾹! ' + name(other()) + '도 4초 안에 같이 꾹!'); pub({ k: 'wait', w: who }); }
    else { waitT = DUO_WIN; G.toast('⭐ ' + Y.josa(name(other()), '이가', '가') + ' 별을 꾹 눌렀어요! 4초 안에 같이 [⭐ 별 꾹!]'); Y.snd('bell'); }
  }
  X.star = function () {
    const tw = nearTree(); if (!tw) return; const s = town(tw); if (!s || s.lit || hungN(s) < NORN) return;
    Y.snd('click'); G.FX.pop(s.spot.x, s.spot.y + 7.4, s.spot.z, 0xffe14d, 12, 1.5);
    if (tw === who) ownerPress('me'); else { pub({ k: 'star' }); G.toastOnce('xmstar', '⭐ 꾹! ' + name(other()) + '도 같이 꾹 하면 불이 켜져요', 3); }
  };
  function light(duo) {
    S.lit = 1; save(); pub({ k: 'lit', duo: duo ? 1 : 0 }); celebrate(S, duo);
  }
  function celebrate(s, duo) {
    if (done[s.d + s.spot.x]) return; done[s.d + s.spot.x] = 1;
    if (Math.hypot(P.x - s.spot.x, P.z - s.spot.z) > 60) { G.toast('🎄 트리에 불이 켜졌어요!'); return; }
    snowT = 9; Y.snd('jingle'); setTimeout(() => Y.snd('yay'), 3200);
    G.FX.fireworks(s.spot.x, s.spot.y + 10, s.spot.z, duo ? 9 : 6); G.Harbor && G.Harbor.confetti && G.Harbor.confetti(s.spot.x, s.spot.y + 2, s.spot.z, 8);
    G.toast(duo ? '🎄✨ 둘이 같이 꾹! 트리에 불이 반짝반짝 — 메리 크리스마스!' : '🎄✨ 트리에 불이 반짝반짝 — 메리 크리스마스!');
  }

  // ---------- 신호 ----------
  G.Net.on('xm/', 'xm/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st') { const s = unpack(d.s); if (!s) return; for (const c of carry) if (c.w === other() && s.orn[c.i] && s.orn[c.i].st === 0) s.orn[c.i].st = 1; const was = R; R = s; if (was && !was.lit && s.lit) celebrate(s, false); }
    else if (!S || !X.season()) return;
    else if (d.k === 'pick') { const o = S.orn[d.i | 0]; if (o && o.st === 0) { o.st = 1; save(); } }
    else if (d.k === 'hang') { if (Array.isArray(d.n)) { for (const i of d.n.slice(0, NORN)) { const o = S.orn[i | 0]; if (o) o.st = 2; } save(); const h = hungN(S); G.toast('🎀 ' + Y.josa(name(d.from), '이가', '가') + ' 우리 트리에 장식을 달아 줬어요! (' + h + '/' + NORN + ')'); } }
    else if (d.k === 'star') ownerPress('peer');
    else if (d.k === 'wait') { waitT = DUO_WIN; G.toast('⭐ ' + Y.josa(name(d.from), '이가', '가') + ' 별을 꾹 눌렀어요! 4초 안에 같이 [⭐ 별 꾹!]'); Y.snd('bell'); }
    else if (d.k === 'lit') { if (R) { R.lit = 1; celebrate(R, !!d.duo); } }
  });

  // ---------- 모형: 트리 · 전구 · 별 · 단 장식 · 바닥 장식 · 선물 상자 ----------
  const trees = {}; let OG = null;
  const ORNM = [0xe8322a, 0x3f7bff, 0xffffff, 0xffd23f].map(c => new THREE.MeshLambertMaterial({ color: c, emissive: c === 0xffd23f ? 0x5a3a00 : 0x000000 }));
  const LC = [0xff5a4a, 0xffd23f, 0x5cd0ff, 0x7aff7a, 0xff8fc4];
  const SLOTS = [[1.9, 1.8, 0], [-1.6, 2.2, 1], [0.4, 2.4, -1.9], [-0.6, 2.0, 1.9], [1.3, 3.6, 1], [-1.3, 3.8, -0.6], [0.2, 4.6, 1.2], [0.8, 5.2, -0.6]];
  function ornGeo(k) {
    OG = OG || [new THREE.SphereGeometry(0.32, 14, 10), new THREE.SphereGeometry(0.32, 14, 10), Y.merge([[0.14, 0.8, 0.14, 0xffffff, 0, 0, 0], [0.15, 0.12, 0.15, 0xe8322a, 0, 0.15, 0], [0.15, 0.12, 0.15, 0xe8322a, 0, -0.15, 0], [0.4, 0.14, 0.14, 0xffffff, 0.13, 0.4, 0], [0.14, 0.14, 0.14, 0xe8322a, 0.33, 0.33, 0]]), new THREE.CylinderGeometry(0.12, 0.34, 0.45, 12)];
    return OG[k];
  }
  function ornMesh(k) { return new THREE.Mesh(ornGeo(k), k === 2 ? Y.VC : ORNM[k]); }
  function treeModel() {
    const g = new THREE.Group(), L = [[0.9, 1.4, 0.9, 0x6a4424, 0, 0.7, 0], [1.6, 0.25, 1.6, 0x8b5a2b, 0, 0.12, 0]];
    const lay = [[4.6, 1.3, 1.2], [3.8, 1.3, 2.3], [3.0, 1.2, 3.4], [2.2, 1.1, 4.4], [1.4, 1.0, 5.3], [0.7, 0.9, 6.1]];
    for (const [w, h, y] of lay) { L.push([w, h, w, 0x2f8a3a, 0, y, 0], [w * 0.7, h * 0.95, w * 1.08, 0x2a7d34, 0, y, 0], [w * 1.08, h * 0.95, w * 0.7, 0x2a7d34, 0, y, 0], [w * 0.8, 0.12, w * 0.8, 0xf4fbff, 0, y + h / 2, 0]); }
    // 선물 상자
    L.push([0.9, 0.7, 0.9, 0xe2453c, 2.2, 0.35, 1.2], [0.95, 0.12, 0.2, 0xffd23f, 2.2, 0.72, 1.2], [0.7, 0.55, 0.7, 0x3f7bff, -2.0, 0.28, 1.6], [0.75, 0.1, 0.16, 0xffffff, -2.0, 0.57, 1.6], [0.8, 0.8, 0.8, 0x5cc46a, 1.6, 0.4, -2.0], [0.2, 0.84, 0.84, 0xff8fc4, 1.6, 0.42, -2.0]);
    g.add(new THREE.Mesh(Y.merge(L), Y.VC));
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.6), new THREE.MeshLambertMaterial({ color: 0xbfb79a })); star.position.y = 7.2; star.scale.set(1, 1.2, 0.5); g.add(star);
    const lights = [], LG = new THREE.SphereGeometry(0.13, 8, 6);
    for (let i = 0; i < 30; i++) { const a = i * 2.39, h = 1.0 + (i / 30) * 5.2, rr = 2.4 * (1 - (h - 0.6) / 6.4) + 0.25, m = new THREE.Mesh(LG, new THREE.MeshBasicMaterial({ color: 0x556655 })); m.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); m.userData.c = LC[i % 5]; g.add(m); lights.push(m); }
    const hung = SLOTS.map(([x, y, z], i) => { const m = ornMesh(i % 4); m.position.set(x, y, z); m.visible = false; g.add(m); return m; });
    const glow = new THREE.PointLight(0xffe9a0, 0, 16); glow.position.y = 5; g.add(glow);
    g.visible = false; G.scene.add(g);
    return { g, star, lights, hung, glow, ground: [] };
  }
  function draw(dt) {
    const show = X.season() && mode === 'kingdom';
    for (const w of ['jh', 'jy']) {
      const s = show ? town(w) : null; let t = trees[w];
      if (!s) { if (t) { t.g.visible = false; t.ground.forEach(m => { m.visible = false; }); } continue; }
      if (!t) t = trees[w] = treeModel();
      const far = Math.hypot(s.spot.x - P.x, s.spot.z - P.z) > 110; t.g.visible = !far;
      t.g.position.set(s.spot.x, s.spot.y, s.spot.z);
      const night = G.isNight && G.isNight();
      t.star.rotation.y = time * (s.lit ? 1.5 : 0.3);
      t.star.material.color.setHex(s.lit ? 0xffe14d : 0xbfb79a); t.star.material.emissive && t.star.material.emissive.setHex(s.lit ? 0x8a6a00 : 0); t.star.scale.setScalar(s.lit ? 1 + Math.sin(time * 4) * 0.08 : 1); t.star.scale.y *= 1.2; t.star.scale.z *= 0.5;
      t.lights.forEach((m, i) => { const on = s.lit && (Math.sin(time * 3 + i * 1.7) > -0.4); m.material.color.setHex(on ? m.userData.c : 0x556655); m.scale.setScalar(on ? 1.25 : 1); });
      t.glow.intensity = s.lit ? (night ? 1.6 : 0.4) : 0;
      // 단 장식: 달린 수만큼 트리 자리에 보여요
      const hungIdx = s.orn.map((o, i) => (o.st === 2 ? i : -1)).filter(i => i >= 0);
      t.hung.forEach((m, j) => { m.visible = j < hungIdx.length; m.rotation.y = time * 0.5 + j; });
      // 바닥 장식(반짝반짝 둥실)
      while (t.ground.length < s.orn.length) { const k = t.ground.length, m = ornMesh(s.orn[k].k); const hg = new THREE.RingGeometry(0.45, 0.7, 20); hg.rotateX(-Math.PI / 2); const halo = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0xfff6a0, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })); halo.position.y = -0.62; m.add(halo); m.userData.halo = halo; G.scene.add(m); t.ground.push(m); }
      t.ground.forEach((m, i) => {
        const o = s.orn[i]; m.visible = !!o && o.st === 0 && Math.hypot(o.x - P.x, o.z - P.z) < 90; if (!m.visible) return;
        if (m.geometry !== ornGeo(o.k)) m.geometry = ornGeo(o.k);
        m.material = o.k === 2 ? Y.VC : ORNM[o.k];
        m.position.set(o.x, o.y + 0.7 + Math.sin(time * 2.5 + i) * 0.15, o.z); m.rotation.y = time * 1.4 + i;
        m.userData.halo.position.y = -0.62 - Math.sin(time * 2.5 + i) * 0.15; m.userData.halo.scale.setScalar(1 + Math.sin(time * 5 + i) * 0.15);
      });
    }
    if (snowT > 0) { snowT -= dt; const s = S && S.lit ? S : R; if (s && ((time * 10) | 0) % 2 === 0) for (let k = 0; k < 2; k++) G.FX.pop(s.spot.x + (Math.random() - 0.5) * 12, s.spot.y + 8 + Math.random() * 3, s.spot.z + (Math.random() - 0.5) * 12, 0xffffff, 3, 0.6); }
  }

  // ---------- 화면 ----------
  function nearTree() {
    for (const w of [who, other()]) { const s = town(w); if (s && Math.hypot(s.spot.x - P.x, s.spot.z - P.z) < NEAR && Math.abs(s.spot.y - P.y) < 4) return w; }
    return null;
  }
  const busy = () => P.zipRide || P.pig || P.fly;
  function ui(city) {
    const h = $('xmHud'), go = $('xmGo'); if (!h) return;
    const s = S, show = X.season() && mode === 'kingdom' && !city && !!s && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70;
    const tw = !city && X.season() && mode === 'kingdom' ? nearTree() : null, ts = tw ? town(tw) : null;
    let btn = '';
    if (ts && !busy()) { const mineC = carry.filter(c => c.w === tw).length; if (mineC) btn = '🎀 달기 (' + mineC + ')'; else if (hungN(ts) >= NORN && !ts.lit) btn = '⭐ 별 꾹!'; }
    go.hidden = !btn; if (btn && go.textContent !== btn) go.textContent = btn;
    let t = '';
    if (ts && tw !== who) t = '🎄 ' + name(tw) + ' 마을 트리 ' + hungN(ts) + '/' + NORN + (ts.lit ? ' · 반짝반짝!' : carry.some(c => c.w === tw) ? ' · 🎀 달아 줘요' : '');
    else if (show && !s.lit) {
      const g = s.orn.filter(o => o.st === 0), hn = hungN(s);
      t = '🎄 트리 장식 ' + hn + '/' + NORN + (carry.length ? ' · 손에 ' + carry.length + '개' : '');
      if (hn >= NORN) t += ' · ⭐ 별을 달아요!' + (waitT > 0 ? ' (' + Math.ceil(waitT) + ')' : '');
      else if (carry.length && !ts) t += ' · ' + Y.arrow(s.spot.x, s.spot.z) + ' 트리로 ' + Math.round(Math.hypot(s.spot.x - P.x, s.spot.z - P.z)) + '칸';
      else if (g.length) { let b = null, bd = 1e9; for (const o of g) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < bd) { bd = d; b = o; } } t += ' · ✨ ' + Y.arrow(b.x, b.z) + ' 장식 ' + Math.round(bd) + '칸'; }
    } else if (show && s.lit && Math.hypot(P.x - s.spot.x, P.z - s.spot.z) < 14) t = '🎄 메리 크리스마스! 트리가 반짝반짝';
    h.hidden = !t; if (t && h.textContent !== t) h.textContent = t;
  }

  // ================= 시작 · 매 프레임 =================
  X.init = function (w, m) {
    who = w; mode = m; S = null; R = null; carry = []; press = { me: -99, peer: -99 }; lastQ = 0; waitT = 0; snowT = 0;
    for (const k in trees) { trees[k].g.visible = false; trees[k].ground.forEach(o => { o.visible = false; }); }
    for (const id of ['xmHud', 'xmGo']) { const el = $(id); if (el) el.hidden = true; }
  };
  X.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; waitT = Math.max(0, waitT - dt);
    if (X.season()) {
      if (!S || S.d !== today()) { S = load() || (time > 1.5 ? fresh() : null); if (S) { carry = carry.filter(c => c.w !== who); save(); } }
      if (R && R.d !== today() && R.d) R = null;
      if (S && dt > 0 && !o.cityView && !busy()) for (const w of [who, other()]) { const s = town(w); if (!s) continue; s.orn.forEach((q, i) => { if (q.st === 0 && Math.hypot(q.x - P.x, q.z - P.z) < PICK && Math.abs(q.y - P.y) < 2.5) pickUp(w, i); }); }
      sendT -= dt; if (S && sendT <= 0 && online()) { sendT = 3; pub({ k: 'st', s: pack(S) }); }
    } else { S = null; R = null; carry = []; }
    draw(dt); ui(!!o.cityView);
  };
  if ($('xmGo')) { $('xmGo').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const t = $('xmGo').textContent; if (t.startsWith('⭐')) X.star(); else X.hang(); }); $('xmGo').addEventListener('click', e => e.stopPropagation()); }
  X._dbg = () => ({ S, R, carry, press, mode, time }); X._fresh = () => { S = fresh(); save(); return S; };
})(window.G);
