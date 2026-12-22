// J-City — 새 놀이 12/22: 🍎 흔들흔들 사과나무 (J12/22-2) · 창조
// [도장] → 🍎 사과나무 마당 → 시작 블록을 바라보고 [🍎 사과나무] → 커다란 사과나무 두 그루!
//   나무 가까이에서 [🌳 흔들기] → 사과가 우수수~ 떨어질 자리에 동그라미 그림자가 보여요. 그 밑에 서 있으면 바구니에 쏙!
//   놓친 사과는 데굴데굴 굴러가서 바닥에 있어요 → 걸어가면 주워요(벌 없음). 사과 5개 = 파이 하나(5씩 묶어 세기)
//   금 사과는 2개로 세요(한 사람이 흔든 3번째·7번째 첫 사과 — 뽑기 아님). 가끔 벌레 사과는 "킥킥" 하고 바구니에서 탈출해요
//   둘이면 파이 4개, 혼자면 파이 3개를 구우면 사과 파이 잔치! 혼자면 사과가 더 천천히 떨어져요
// 정해진 역할 없이 둘 다 흔들고 둘 다 받아요(나무가 두 그루라 기다림 없음). 누가 몇 개 받았는지는 안 보여 주고 합친 수만
// 함께하기(yard.js 틀): 흔든 기록(번호·나무·시각)을 보내면 사과가 어디로 떨어지는지는 번호로 두 기기가 똑같이 계산해요
//   받은 사과 번호만 보내서 합쳐요(같은 사과를 둘이 받아도 한 번만 세요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const TREES = [[8, -3.8], [8, 3.8]], REACH = 3.4, PER = 3, CD = 1.8, LIFE = 14;
  const WI = { jh: 0, jy: 1 };
  const aid = (w, n, j) => WI[w] * 10000 + n * 4 + j;
  const kind = id => { const n = ((id % 10000) / 4) | 0, j = id % 4; if ((n === 2 || n === 6) && j === 0) return 1; return Y.rnd('apl' + id, 'w') < 0.12 ? 2 : 0; }; // 0 빨강 · 1 금 · 2 벌레
  const worth = id => { const k = kind(id); return k === 1 ? 2 : k === 2 ? 0 : 1; };
  let shakes = [], their = {}, caught = {}, theirC = {}, wob = [0, 0], cool = [0, 0], clk = 0, time = 0, pies = 0, fin = 0, myN = 0, worms = [], basketHop = 0;
  const goal = () => (M.duo() ? 4 : 3);
  const total = () => { let n = 0; for (const k in caught) n += worth(+k); for (const k in theirC) if (!caught[k]) n += worth(+k); return n; };
  // 사과 하나의 자리: 시각 c 에서 { x, y(땅 위 높이), z, air, gone }
  function apple(ss, sh, j, c) {
    const id = aid(sh.w, sh.n, j), q = k => Y.rnd('apl' + id, k), tr = TREES[sh.tr];
    const a = q('a') * 6.283, rr = 0.8 + q('r') * 2.2, h0 = 4.2 + q('h') * 1.8, t0 = sh.t + 0.25 + j * 0.22, g = M.duo() ? 7.5 : 5.2, tf = Math.sqrt(2 * h0 / g);
    const f = tr[0] + Math.cos(a) * rr, r = tr[1] + Math.sin(a) * rr;
    if (c < t0) return { id, f, r, h: h0, air: true, hang: true };
    if (c < t0 + tf) { const u = c - t0; return { id, f, r, h: h0 - 0.5 * g * u * u, air: true, p: u / tf }; }
    const u = c - t0 - tf, ra = q('ra') * 6.283, roll = Math.min(1, u / 0.6) * (0.4 + q('rl') * 0.6);
    return { id, f: Math.max(0.5, Math.min(13.5, f + Math.cos(ra) * roll)), r: Math.max(-6.5, Math.min(6.5, r + Math.sin(ra) * roll)), h: Math.abs(Math.sin(Math.min(u, 0.6) * 10)) * 0.25 * (1 - Math.min(1, u / 0.6)), air: false, gone: u > LIFE, fade: Math.max(0, Math.min(1, (LIFE - u) / 1.5)) };
  }
  const allShakes = () => shakes.concat(Object.values(their));
  function shake(ss) {
    if (fin) return;
    const p = M.rel(ss.y, P.x, P.z); let tr = -1, bd = 1e9;
    TREES.forEach((t, i) => { const d = Math.hypot(t[0] - p.f, t[1] - p.r); if (d < bd) { bd = d; tr = i; } });
    if (bd > REACH) { G.toastOnce('aplfar', '🌳 사과나무 밑동 가까이 가서 흔들어요', 4); Y.snd('whoosh'); return; }
    if (cool[tr] > 0) { G.toastOnce('aplcool', '🌳 사과가 떨어지는 중이에요~ 잠깐만!', 3); return; }
    cool[tr] = CD; wob[tr] = 0.8; shakes.push({ w: M.who(), n: myN++, tr, t: clk }); if (shakes.length > 40) shakes.shift();
    Y.snd('fling'); M.send();
    if (myN === 1) G.toastOnce('aplhow', '🍎 동그라미 그림자 밑에 서 있으면 바구니에 쏙!', 8);
  }
  function got(ss, a, air) {
    caught[a.id] = 1; const c = M.at(ss.y, a.f, a.r), k = kind(a.id);
    if (k === 2) { worms.push({ f: a.f, r: a.r, t: 0 }); Y.snd('peep', 1.3); G.toastOnce('aplworm', '🐛 킥킥! 벌레 사과가 바구니에서 탈출했어요~', 5); return; }
    basketHop = 0.3; Y.snd(k === 1 ? 'gem' : 'pop'); G.FX.pop(c.x, ss.y.y + 1.2, c.z, k === 1 ? 0xffe14d : 0xff5a4a, k === 1 ? 14 : 6, 1.6);
    if (k === 1) G.toastOnce('aplgold', '✨ 금 사과! 2개로 세요', 4);
    else if (!air) G.toastOnce('aplroll', '🍎 데굴데굴 굴러간 사과도 주웠어요', 8);
  }
  const M = G.Apple = Y.make({
    pre: 'apl', base: B.APL, f0: 0, r0: 6, icon: '🍎', title: '사과나무를 흔들어 사과를 받아요', play: '사과나무', slot: { jh: [1.6, -2], jy: [1.6, 2] },
    tip: '나무 밑에서 [🌳 흔들기] → 떨어지는 사과를 바구니로 쏙!',
    extras: () => ({ s: shakes.slice(-14).map(s => [s.n, s.tr, +s.t.toFixed(2)]), c: Object.keys(caught).map(Number).slice(-120) }),
    begin(ss) { shakes = []; their = {}; caught = {}; theirC = {}; wob = [0, 0]; cool = [0, 0]; pies = 0; fin = 0; myN = 0; worms = []; clk = ss.t; },
    end() { },
    step(dt, ss) {
      clk = ss.t; basketHop = Math.max(0, basketHop - dt);
      for (let i = 0; i < 2; i++) { cool[i] = Math.max(0, cool[i] - dt); wob[i] = Math.max(0, wob[i] - dt); }
      if (M.duo() && ss.pd) {
        const ow = M.who() === 'jh' ? 'jy' : 'jh';
        if (Array.isArray(ss.pd.s)) for (const a of ss.pd.s) { if (!Array.isArray(a)) continue; const n = a[0] | 0, tr = a[1] ? 1 : 0, t = +a[2]; if (n < 0 || n > 5000 || !Number.isFinite(t) || their[n]) continue; their[n] = { w: ow, n, tr, t }; if (Math.abs(t - clk) < 2) wob[tr] = 0.8; }
        if (Array.isArray(ss.pd.c)) for (const v of ss.pd.c) { const id = v | 0; if (id >= 0 && id < 20000) theirC[id] = 1; }
      }
      // 내 바구니: 떨어지는 사과 · 바닥 사과 받기
      if (!fin) {
        const p = M.rel(ss.y, P.x, P.z);
        for (const sh of allShakes()) {
          if (clk - sh.t > LIFE + 4) continue;
          for (let j = 0; j < PER; j++) {
            const id = aid(sh.w, sh.n, j); if (caught[id] || theirC[id]) continue;
            const a = apple(ss, sh, j, clk); if (a.hang || a.gone) continue;
            const d = Math.hypot(a.f - p.f, a.r - p.r);
            if (a.air ? a.h < 2.2 && d < 1.1 : d < 0.9) got(ss, a, a.air);
          }
        }
      }
      // 파이 세기
      const n = total(), pp = Math.floor(n / 5);
      if (pp > pies) { pies = pp; if (!fin) { Y.snd('cook'); G.toast('🥧 사과 5개 = 파이 하나 완성! (파이 ' + Math.min(pies, goal()) + '/' + goal() + ')'); const c = M.at(ss.y, 3.2, -5.4); G.FX.pop(c.x, ss.y.y + 1.4, c.z, 0xffd27a, 12, 2); } }
      if (!fin && pies >= goal()) {
        fin = 0.001; const c = M.at(ss.y, 4, 0); Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(c.x, ss.y.y + 6, c.z, M.duo() ? 8 : 5);
        G.toast('🎉 사과 파이 잔치! ' + (M.duo() ? '둘이 합쳐 ' : '') + '사과 ' + n + '개로 파이 ' + pies + '개! 냠냠~'); M.finish();
      }
      for (const w of worms) w.t += dt; worms = worms.filter(w => w.t < 1.6);
      // 마당 밖으로 못 나가요
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > 14.5 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(14, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    hud(ss) {
      const n = total(), k = n % 5, gl = goal();
      if (ss.end || fin) return { big: '🥧 파이 ' + pies + '개!', cls: 'go', small: '사과 파이 잔치! 냠냠~' };
      const p = M.rel(ss.y, P.x, P.z), near = TREES.some(t => Math.hypot(t[0] - p.f, t[1] - p.r) <= REACH);
      return { big: '🧺 ' + '🍎'.repeat(k) + '⚪'.repeat(5 - k), cls: '', small: '🥧 파이 ' + pies + ' / ' + gl + (M.duo() ? ' · 둘이 합쳐서' : '') + (near ? '' : ' · 나무 밑으로 가서 흔들어요'), btn: '🌳 흔들기' };
    },
    press(ss) { shake(ss); },
    draw
  });

  // ---------- 모형: 사과나무 2 · 사과 · 그림자 · 바구니 · 파이 상 · 벌레 ----------
  let trees = [], apples = [], shads = [], basket = null, bApples = [], table = null, piesM = [], wormM = [], wormTag = null, made = false;
  const AG = new THREE.SphereGeometry(0.26, 10, 8), RED = new THREE.MeshLambertMaterial({ color: 0xe8322a }), GOLD = new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x6a4a00 });
  const SG = new THREE.CircleGeometry(0.5, 18); SG.rotateX(-Math.PI / 2);
  const SM = new THREE.MeshBasicMaterial({ color: 0x1a1008, transparent: true, opacity: 0.35, depthWrite: false });
  function model() {
    made = true;
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group(), trunk = new THREE.Mesh(Y.merge([[0.9, 3.6, 0.9, 0x7a4a24, 0, 1.8, 0], [0.5, 1.4, 0.4, 0x7a4a24, 0.7, 3.2, 0], [1.6, 0.3, 1.6, 0x6a4424, 0, 0.15, 0]]), Y.VC);
      const crown = new THREE.Group(), L = [];
      for (let k = 0; k < 9; k++) { const a = k * 0.7, rr = k ? 1.6 : 0; L.push([2.2, 1.8, 2.2, k % 2 ? 0x4ab03a : 0x5fc44a, Math.cos(a) * rr, 4.6 + (k % 3) * 0.6, Math.sin(a) * rr]); }
      for (let k = 0; k < 16; k++) { const a = k * 2.4, rr = 1.5 + (k % 3) * 0.5; L.push([0.36, 0.36, 0.36, 0xe8322a, Math.cos(a) * rr, 4.3 + (k % 4) * 0.55, Math.sin(a) * rr]); }
      crown.add(new THREE.Mesh(Y.merge(L), Y.VC)); g.add(trunk, crown); g.userData.crown = crown; G.scene.add(g); trees.push(g);
    }
    for (let i = 0; i < 70; i++) { const a = new THREE.Mesh(AG, RED); a.visible = false; G.scene.add(a); apples.push(a); const s = new THREE.Mesh(SG, SM); s.visible = false; G.scene.add(s); shads.push(s); }
    const stem = Y.merge([[0.06, 0.2, 0.06, 0x6a4424, 0, 0.3, 0], [0.18, 0.06, 0.1, 0x4ab03a, 0.1, 0.33, 0]]);
    for (const a of apples) a.add(new THREE.Mesh(stem, Y.VC));
    basket = new THREE.Mesh(Y.merge([[0.9, 0.08, 0.7, 0x9a6a3c, 0, 0, 0], [0.9, 0.45, 0.08, 0xc8925a, 0, 0.22, -0.35], [0.9, 0.45, 0.08, 0xc8925a, 0, 0.22, 0.35], [0.08, 0.45, 0.7, 0xc8925a, -0.45, 0.22, 0], [0.08, 0.45, 0.7, 0xc8925a, 0.45, 0.22, 0], [0.08, 0.6, 0.08, 0x9a6a3c, -0.42, 0.7, 0], [0.08, 0.6, 0.08, 0x9a6a3c, 0.42, 0.7, 0], [0.9, 0.08, 0.08, 0x9a6a3c, 0, 1.0, 0]]), Y.VC); basket.visible = false; G.scene.add(basket);
    for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(AG, RED); a.scale.setScalar(0.7); a.position.set(-0.24 + (i % 2) * 0.48, 0.32 + (i >> 1) * 0.12, (i >> 1 ? 0.12 : -0.12)); basket.add(a); bApples.push(a); }
    table = new THREE.Mesh(Y.merge([[3.6, 0.15, 1.3, 0xc8925a, 0, 0.9, 0], [0.15, 0.9, 0.15, 0x8b5a2b, -1.6, 0.45, -0.5], [0.15, 0.9, 0.15, 0x8b5a2b, 1.6, 0.45, -0.5], [0.15, 0.9, 0.15, 0x8b5a2b, -1.6, 0.45, 0.5], [0.15, 0.9, 0.15, 0x8b5a2b, 1.6, 0.45, 0.5], [3.7, 0.04, 1.4, 0xff8fc4, 0, 0.99, 0]]), Y.VC); G.scene.add(table);
    const pie = Y.merge([[0.72, 0.16, 0.72, 0xd9a35a, 0, 0.08, 0], [0.6, 0.05, 0.08, 0xf2c27a, 0, 0.18, -0.18], [0.6, 0.05, 0.08, 0xf2c27a, 0, 0.18, 0.18], [0.08, 0.05, 0.6, 0xf2c27a, -0.18, 0.18, 0], [0.08, 0.05, 0.6, 0xf2c27a, 0.18, 0.18, 0], [0.12, 0.06, 0.12, 0xe8322a, 0, 0.19, 0]]);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(pie, Y.VC); m.visible = false; G.scene.add(m); piesM.push(m); }
    const wg = Y.merge([[0.18, 0.18, 0.5, 0x7ad35a, 0, 0.1, 0], [0.2, 0.2, 0.2, 0x8ae36a, 0, 0.15, -0.3], [0.05, 0.05, 0.03, 0x1a1008, -0.05, 0.2, -0.41], [0.05, 0.05, 0.03, 0x1a1008, 0.05, 0.2, -0.41]]);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(wg, Y.VC); m.visible = false; G.scene.add(m); wormM.push(m); }
    wormTag = Y.tag('킥킥', 1.5); wormTag.visible = false; G.scene.add(wormTag);
  }
  function hide() { if (!made) return; for (const o of [...trees, ...apples, ...shads, basket, table, ...piesM, ...wormM, wormTag]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz);
    TREES.forEach((t, i) => { const c = M.at(y, t[0], t[1]), g = trees[i]; g.visible = true; g.position.set(c.x, y.y, c.z); g.rotation.y = yaw + i * 1.3; const w = on ? wob[i] : 0; g.userData.crown.rotation.set(Math.sin(time * 28) * 0.07 * w, 0, Math.sin(time * 23) * 0.09 * w); });
    const tc = M.at(y, 3.2, -5.4); table.visible = true; table.position.set(tc.x, y.y, tc.z); table.rotation.y = yaw + Math.PI / 2; // 파이 상은 옆쪽(가운데 길을 막지 않게)
    for (let i = 0; i < 4; i++) { const m = piesM[i]; m.visible = !!on && i < pies; if (m.visible) { const c = M.at(y, 3.2 - 1.25 + i * 0.83, -5.4); m.position.set(c.x, y.y + 1.0 + (fin ? Math.abs(Math.sin(time * 6 + i)) * 0.15 : 0), c.z); m.rotation.y = yaw; } }
    let ai = 0;
    if (on) for (const sh of allShakes()) {
      if (clk - sh.t > LIFE + 4 || sh.t > clk + 0.5) continue;
      for (let j = 0; j < PER && ai < apples.length; j++) {
        const id = aid(sh.w, sh.n, j); if (caught[id] || theirC[id]) continue;
        const a = apple(ss, sh, j, clk); if (a.gone) continue;
        const c = M.at(y, a.f, a.r), m = apples[ai], s = shads[ai]; ai++;
        m.visible = true; m.material = kind(id) === 1 ? GOLD : RED; m.position.set(c.x, y.y + 0.26 + a.h, c.z); m.rotation.set(a.air ? time * 3 : 0, a.air ? 0 : (a.f + a.r) * 3, 0);
        m.scale.setScalar(a.fade !== undefined ? Math.max(0.05, a.fade) : 1);
        s.visible = !!a.air && !a.hang; if (s.visible) { const k = 0.4 + (a.p || 0) * 0.9; s.scale.set(k, 1, k); s.position.set(c.x, y.y + 0.03, c.z); }
      }
    }
    for (let i = ai; i < apples.length; i++) { apples[i].visible = false; shads[i].visible = false; }
    // 내 바구니: 내 앞 아래쪽에 들고 있어요
    basket.visible = !!on && !fin;
    if (basket.visible) { const fw = -Math.sin(P.yaw), fz2 = -Math.cos(P.yaw), k = total() % 5; basket.position.set(P.x + fw * 1.4 - fz2 * 0.55, P.y + 0.8 + basketHop * 0.5, P.z + fz2 * 1.4 + fw * 0.55); basket.rotation.set(0, P.yaw, 0); basket.scale.setScalar(0.5); /* 오른쪽 아래에 작게 (앞을 가리지 않게) */ bApples.forEach((a, i) => { a.visible = i < k; }); }
    // 탈출하는 벌레
    wormM.forEach(m => { m.visible = false; }); wormTag.visible = false;
    worms.slice(-3).forEach((w, i) => { const c = M.at(y, w.f + w.t * 1.6, w.r + Math.sin(w.t * 3) * 0.6), m = wormM[i]; m.visible = !!on; m.position.set(c.x, y.y + Math.abs(Math.sin(w.t * 9)) * 0.6 + 0.05, c.z); m.rotation.y = yaw + Math.PI; if (i === 0) { wormTag.visible = !!on; wormTag.position.set(c.x, y.y + 1.4, c.z); } });
  }
  M._t = { apple, kind, total: () => total(), st: () => ({ shakes, their, caught, theirC, pies, fin }), shake: () => shake(M._dbg().ss) };
})(window.G);
