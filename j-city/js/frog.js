// J-City — 새 놀이 12/21: 🐸 10 만들기 개구리 연못 (J12/21-2) · 창조
// [도장] → 🐸 개구리 연못 → 시작 블록을 바라보고 [🐸 개구리 연못] → 개구리가 "10!" 하고 외쳐요
//   숫자 연잎 두 개를 밟아서 합이 10이 되면(3이랑 7!) 물길에 돌다리가 한 칸 뿅, 개구리가 폴짝 건너와요
//   밟은 연잎은 잠깐 빛난 채로 남아서 혼자 둘 다 밟아도 되고, 형제랑 하나씩 나눠 밟아도 돼요("둘이 10!" 폭죽은 덤)
//   틀리면 연잎만 출렁~ 누가 밟았는지는 안 보여 줘요. 다리 8칸이면 개구리 가족 합창! 목표 수는 10 → 8 → 12 로 바뀌어요
// 함께하기(yard.js 틀): 연잎 숫자는 같은 번호(id·다리 수)로 계산해서 두 화면이 같아요. 내가 밟아 빛나는 연잎과 다리 수만 보내요(큰 수가 이겨요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const GOAL = 8, TG = [10, 10, 10, 8, 8, 12, 12, 10], LIT = 6, BR = 5, FROG0 = 11;
  const padC = k => [3.5 + 3 * Math.floor(k / 3), -4.5 + 3 * (k % 3)]; // 연잎 가운데 (f, r)
  const tileF = i => 10 - i; // 다리는 개구리 쪽(f=10)부터 우리 쪽(f=3)으로 놓여요
  let n = 0, lits = [], cur = -1, miss = 0, pairT = 0, hop = 0, hopFrom = FROG0, hopTo = FROG0, fin = 0, wob = {}, time = 0, said = -1, hintK = -1;
  const target = () => TG[Math.min(GOAL - 1, n)];
  const ga = v => ([2, 4, 5, 9].includes(v % 10) && v % 10 ? '가' : '이'); // 10(십)이 · 8(팔)이 · 12(십이)가
  function nums(id, k) { // 1~9 를 연잎 9장에 섞어 놓기 (다리 수마다 새로)
    const a = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = 8; i > 0; i--) { const j = Y.rnd(id, 100 + k * 13 + i) * (i + 1) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function theirs(ss) { // 형제가 밟아서 빛나는 연잎 (지금 다리 수 것만)
    if (!M.duo() || !Array.isArray(ss.pd.l)) return [];
    return ss.pd.l.slice(0, 2).map(a => (Array.isArray(a) ? a.map(Number) : [])).filter(a => a.length === 2 && a[0] >= 0 && a[0] < 9 && a[1] === n).map(a => a[0] | 0);
  }
  function padAt(ss) {
    if (!P.ground || Math.abs(P.y - ss.y.y) > 0.35) return -1;
    const p = M.rel(ss.y, P.x, P.z);
    for (let k = 0; k < 9; k++) { const [f, r] = padC(k); if (Math.abs(p.f - f) < 1.05 && Math.abs(p.r - r) < 1.05) return k; }
    return -1;
  }
  function success(ss, a, b, duo) {
    const c = M.at(ss.y, tileF(n), BR);
    hopFrom = n ? tileF(n - 1) : FROG0; n++; hopTo = tileF(n - 1); hop = 0.001; lits = []; miss = 0; hintK = -1; pairT = time;
    Y.snd('quiz', true); setTimeout(() => Y.snd('splash'), 250); setTimeout(() => Y.snd('note', Math.min(6, n - 1)), 420);
    G.FX.pop(c.x, ss.y.y, c.z, 0xcfd6dc, 16, 2.6);
    const ns = nums(ss.id, n - 1);
    G.toast((duo ? '🤝 둘이 ' : '🐸 ') + ns[a] + ' + ' + ns[b] + ' = ' + (ns[a] + ns[b]) + '! 돌다리 ' + n + '/' + GOAL + (duo ? ' 🎉' : ''));
    if (duo) { const m = M.at(ss.y, 6.5, -1.5); G.FX.fireworks(m.x, ss.y.y + 5, m.z, 4); }
    if (n >= GOAL) { fin = 0.001; }
    else if (TG[n] !== TG[n - 1]) setTimeout(() => { if (M.busy()) G.toast('🐸 개구리: "이번엔 ' + TG[n] + '!"'); }, 900);
    M.send();
  }
  function step(ss, k) { // 새 연잎을 밟았어요
    const ns = nums(ss.id, n), T = target(), now = time;
    lits = lits.filter(l => now - l.t < LIT && l.k !== k);
    const mine = lits.length ? lits[lits.length - 1].k : -1, th = theirs(ss);
    for (const o of th) if (o !== k && ns[o] + ns[k] === T) { success(ss, o, k, true); return; }
    if (mine >= 0 && ns[mine] + ns[k] === T) { success(ss, mine, k, false); return; }
    Y.snd('note', ns[k] - 1);
    if (mine >= 0) { // 두 개를 밟았는데 안 맞아요 → 출렁~ (벌 없음)
      wob[mine] = 0.6; wob[k] = 0.6; miss++; Y.snd('boing');
      if (miss >= 2) { G.toast('🐸 ' + ns[k] + '의 짝꿍은 ' + (T - ns[k] >= 1 && T - ns[k] <= 9 && T - ns[k] !== ns[k] ? (T - ns[k]) + '! 반짝이는 연잎이에요' : '없어요. 다른 연잎부터 밟아 봐요')); hintK = T - ns[k] >= 1 && T - ns[k] <= 9 ? ns.indexOf(T - ns[k]) : -1; if (hintK === k) hintK = -1; miss = 0; }
      else G.toastOnce('frmiss', '🐸 출렁~ ' + ns[mine] + ' + ' + ns[k] + ' = ' + (ns[mine] + ns[k]) + '. ' + T + ga(T) + ' 되는 짝꿍을 찾아요', 4);
      lits = [{ k, t: now }];
    } else lits = [{ k, t: now }];
    if (hintK === k) hintK = -1;
    M.send();
  }
  function ride(dt) { P.vy = 0; P.ground = true; } ride.yard = 1;
  const M = G.Frog = Y.make({
    pre: 'frg', base: B.FROG, f0: 0, r0: 4, icon: '🐸', title: '개구리 연못에서 10 만들기를 해요', play: '개구리 연못', slot: { jh: [1.5, -1], jy: [1.5, 1] },
    tip: '연잎 두 개를 밟아서 합이 10!',
    extras: () => ({ l: lits.filter(l => time - l.t < LIT).map(l => [l.k, n]), n }),
    begin() { n = 0; lits = []; cur = -1; miss = 0; hop = 0; hopFrom = hopTo = FROG0; fin = 0; wob = {}; said = -1; hintK = -1; },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } },
    step(dt, ss) {
      if (M.duo()) { const pn = Math.max(0, Math.min(GOAL, ss.pd.n | 0)); if (pn > n) { while (n < pn) { hopFrom = n ? tileF(n - 1) : FROG0; n++; hopTo = tileF(n - 1); } hop = 0.001; lits = []; hintK = -1; Y.snd('quiz', true); Y.snd('splash'); const c = M.at(ss.y, tileF(n - 1), BR); G.FX.pop(c.x, ss.y.y, c.z, 0xcfd6dc, 16, 2.6); G.toast('🐸 ' + Y.josa(M.name(), '이가', '가') + ' 짝꿍을 찾았어요! 돌다리 ' + n + '/' + GOAL); if (n >= GOAL && !fin) fin = 0.001; } }
      for (const k in wob) { wob[k] -= dt; if (wob[k] <= 0) delete wob[k]; }
      if (hop) { hop += dt; if (hop > 0.7) hop = 0; }
      if (fin) {
        const was = fin; fin += dt; const at = t => was < t && fin >= t, c = M.at(ss.y, 2, 0);
        if (at(0.05)) { P.zipRide = ride; Y.snd('gem'); G.toast('🐸 개구리: "다리 완성! 폴짝폴짝 건너간다~"'); }
        if (fin > 0.05 && fin < 3.2 && ((fin * 2.6) | 0) !== ((was * 2.6) | 0)) Y.snd('boing');
        if (at(3.3)) { Y.snd('yay'); G.toast('🎶 개구리 가족: "개굴개굴~ 고마워!"'); }
        if (fin > 3.3 && fin < 5.8 && ((fin * 3) | 0) !== ((was * 3) | 0)) Y.snd('note', [0, 2, 4, 2, 0, 4, 6][(fin * 3 | 0) % 7]);
        if (at(5.8)) { G.FX.fireworks(c.x, ss.y.y + 6, c.z, M.duo() ? 8 : 5); G.toast(M.duo() ? '🎉 둘이 돌다리 ' + GOAL + '칸 완성!' : '🎉 돌다리 ' + GOAL + '칸 완성!'); if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } M.finish(); }
        return;
      }
      if (said !== n) { said = n; if (!n) setTimeout(() => { if (M.busy() && !n) G.toast('🐸 개구리: "' + target() + '!" 연잎 두 개를 밟아서 합이 ' + target() + ga(target()) + ' 되게 해 줘!'); }, 600); }
      const p = M.rel(ss.y, P.x, P.z);
      if (p.f < -2.5 || p.f > 14 || p.r < -8 || p.r > 9.5) { const q = M.at(ss.y, Math.max(-2, Math.min(13, p.f)), Math.max(-7.5, Math.min(9, p.r))); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } } // 너무 멀리는 안 가게
      const k = padAt(ss);
      if (k !== cur) { cur = k; if (k >= 0) step(ss, k); }
    },
    hud(ss) {
      if (ss.end || fin) return { big: '🐸 개굴개굴!', cls: 'go', small: '돌다리 ' + GOAL + '칸 완성!' };
      const ns = nums(ss.id, n), l = lits.filter(x => time - x.t < LIT), th = theirs(ss), sh = l.length ? ns[l[l.length - 1].k] : th.length ? ns[th[0]] : 0;
      return { big: '🐸 ' + target() + ' 만들기!', cls: '', small: (sh ? sh + ' + ? = ' + target() + ' · ' : '연잎 두 개를 밟아요 · ') + '돌다리 ' + n + '/' + GOAL };
    },
    draw
  });

  // ---------- 모형: 숫자 · 빛 · 개구리 · 돌다리 ----------
  let g = null, signs = [], rings = [], frog = null, kids = [], tiles = [], bub = null, bubT = -1;
  const tex = {};
  function numTex(v) {
    if (tex[v]) return tex[v]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.strokeStyle = '#2f7a2a'; x.lineWidth = 10; x.beginPath(); x.arc(64, 64, 52, 0, 6.2832); x.fill(); x.stroke();
    x.font = 'bold 80px Jua, sans-serif'; x.fillStyle = '#245a20'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(v), 64, 70);
    return (tex[v] = new THREE.CanvasTexture(c));
  }
  function bubTex(t) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff8ec'; x.strokeStyle = '#2f7a2a'; x.lineWidth = 8; x.beginPath(); x.roundRect ? x.roundRect(10, 10, 236, 92, 40) : x.rect(10, 10, 236, 92); x.fill(); x.stroke(); x.beginPath(); x.moveTo(110, 100); x.lineTo(128, 124); x.lineTo(146, 100); x.fill(); x.font = 'bold 66px Jua, sans-serif'; x.fillStyle = '#245a20'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 60); return new THREE.CanvasTexture(c); }
  function frogGeo(s) { // 앞쪽이 +z
    const G1 = 0x5fc04a, G2 = 0x3f9a34, W = 0xffffff, K = 0x1a2a10, R = 0xe2453c, Y2 = 0xf2f7a0;
    return Y.merge([[1.3, 0.7, 1.2, G1, 0, 0.4, 0], [1.1, 0.25, 1.0, Y2, 0, 0.2, 0.08], [1.0, 0.45, 0.9, G1, 0, 0.85, 0.2], [0.42, 0.42, 0.42, W, -0.32, 1.15, 0.35], [0.42, 0.42, 0.42, W, 0.32, 1.15, 0.35], [0.2, 0.22, 0.1, K, -0.32, 1.15, 0.57], [0.2, 0.22, 0.1, K, 0.32, 1.15, 0.57], [0.6, 0.08, 0.06, R, 0, 0.75, 0.66], [0.35, 0.18, 0.5, G2, -0.7, 0.2, 0.35], [0.35, 0.18, 0.5, G2, 0.7, 0.2, 0.35], [0.4, 0.3, 0.7, G2, -0.7, 0.25, -0.35], [0.4, 0.3, 0.7, G2, 0.7, 0.25, -0.35], [0.16, 0.08, 0.04, 0xff9aa6, -0.4, 0.86, 0.66], [0.16, 0.08, 0.04, 0xff9aa6, 0.4, 0.86, 0.66]].map(b => [b[0] * s, b[1] * s, b[2] * s, b[3], b[4] * s, b[5] * s, b[6] * s]));
  }
  function model() {
    g = new THREE.Group(); G.scene.add(g);
    for (let k = 0; k < 9; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: numTex(1), fog: false, transparent: true, depthWrite: false })); s.scale.set(1.15, 1.15, 1); s.renderOrder = 8; G.scene.add(s); signs.push(s);
      const r = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.98, 24), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.visible = false; G.scene.add(r); rings.push(r);
    }
    frog = new THREE.Mesh(frogGeo(1), Y.VC); G.scene.add(frog);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(frogGeo(0.5), Y.VC); m.visible = false; G.scene.add(m); kids.push(m); }
    const tg = Y.merge([[0.95, 0.22, 0.95, 0xb8c0c8, 0, 0, 0], [0.75, 0.12, 0.75, 0xd0d6dc, 0, 0.14, 0], [0.2, 0.06, 0.2, 0x9aa3ad, 0.2, 0.21, -0.15]]);
    for (let i = 0; i < GOAL; i++) { const m = new THREE.Mesh(tg, Y.VC); m.visible = false; G.scene.add(m); tiles.push(m); }
    bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubTex('10!'), fog: false, transparent: true, depthWrite: false })); bub.scale.set(2.2, 1.1, 1); bub.renderOrder = 9; G.scene.add(bub);
  }
  function hide() { if (!g) return; for (const s of signs) s.visible = false; for (const r of rings) r.visible = false; for (const t of tiles) t.visible = false; for (const k of kids) k.visible = false; frog.visible = false; bub.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!g) model();
    const on = ss && ss.in, nn = on ? n : ss ? Math.max(0, Math.min(GOAL, ss.pd.n | 0)) : 0, id = ss ? ss.id : 'demo', ns = nums(id, Math.min(nn, GOAL - 1)), [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(fx, fz), F = on ? fin : 0;
    const lm = on ? lits.filter(l => time - l.t < LIT).map(l => l.k) : [], lt = on ? theirs(ss) : [];
    for (let k = 0; k < 9; k++) {
      const [f, r] = padC(k), p = M.at(y, f, r), s = signs[k], w = on && wob[k] ? Math.sin(time * 30) * 0.12 * wob[k] / 0.6 : 0, lit = lm.includes(k) || lt.includes(k), hint = on && hintK === k && !lit, show = nn < GOAL && !(on && cur === k);
      s.visible = show; s.material.map = numTex(ns[k]); s.position.set(p.x, y.y + 0.75 + w + (lit ? 0.12 : 0) + Math.sin(time * 2 + k) * 0.04, p.z); const sc = lit ? 1.1 : hint ? 0.95 + Math.abs(Math.sin(time * 5)) * 0.3 : 0.95; s.scale.set(sc, sc, 1);
      s.material.color.setHex(lit ? (lm.includes(k) ? 0xfff2a0 : 0xffc0dc) : 0xffffff);
      const rg = rings[k]; rg.visible = show && (lit || hint); if (rg.visible) { rg.position.set(p.x, y.y + 0.04 + w * 0.3, p.z); rg.material.color.setHex(lm.includes(k) ? 0xffe14d : lt.includes(k) ? 0xff8fc4 : 0xffffff); rg.material.opacity = hint ? 0.4 + Math.abs(Math.sin(time * 5)) * 0.5 : 0.85; }
    }
    for (let i = 0; i < GOAL; i++) { const t = tiles[i]; t.visible = i < nn; if (!t.visible) continue; const p = M.at(y, tileF(i), BR), up = on && hop && i === nn - 1 ? Math.min(1, hop / 0.3) : 1; t.position.set(p.x, y.y - 0.2 - (1 - up) * 0.6, p.z); t.rotation.y = i * 0.7; }
    // 개구리: 지금 다리 끝에 앉아 있다가 새 돌이 놓이면 폴짝 · 다 되면 우리 쪽으로 폴짝폴짝
    let ff = nn ? tileF(nn - 1) : FROG0, fy = 0.05, face = yaw + Math.PI;
    if (on && hop && !F) { const q = Math.min(1, hop / 0.6); ff = hopFrom + (hopTo - hopFrom) * q; fy = Math.sin(q * Math.PI) * 1.1; }
    if (F) { const q = Math.min(1, F / 3.2), fr = (q * 3) % 1; ff = tileF(GOAL - 1) - q * 1.8; fy = q < 1 ? Math.sin(fr * Math.PI) * 0.9 : Math.abs(Math.sin(time * 6)) * 0.4; }
    const fp = M.at(y, ff, BR), base = ff > 10.5 ? 0.05 : -0.05; frog.visible = true; frog.position.set(fp.x, y.y + base + fy + (F ? 0 : Math.abs(Math.sin(time * 1.3)) * 0.04), fp.z); frog.rotation.y = face; frog.scale.setScalar(1 + (nn ? 0 : Math.sin(time * 4) * 0.02));
    kids.forEach((m, i) => { m.visible = F > 3.0; if (!m.visible) return; const p = M.at(y, i === 1 ? 2.3 : 1.2, BR + (i - 1) * 1.4); m.position.set(p.x, y.y + Math.abs(Math.sin(time * 7 + i * 1.3)) * 0.5, p.z); m.rotation.y = yaw + Math.PI + Math.sin(time * 3 + i) * 0.3; });
    const T = TG[Math.min(GOAL - 1, nn)], bt = F ? 99 : T; if (bt !== bubT) { bubT = bt; bub.material.map.dispose(); bub.material.map = bubTex(F ? '개굴~♪' : T + '!'); }
    bub.visible = true; bub.position.set(fp.x, y.y + fy + 2.3 + Math.sin(time * 3) * 0.06, fp.z);
  }
  M._t = { nums, padC, step: k => step(M._dbg().ss, k), st: () => ({ n, lits, cur, fin, hintK, target: target() }) };
})(window.G);
