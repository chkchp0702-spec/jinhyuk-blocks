// J-City — 새 놀이 12/25: 🕹 둘이 조종 인형뽑기 크레인 (J12/25-1) · 창조
// [도장] → 🕹 인형뽑기 마당 → 시작 블록을 바라보고 [🕹 인형뽑기]
//   커다란 유리 상자 안에 동물 인형 6마리! 앞쪽 나무 발판 위를 걸으면 집게가 따라 움직여요
//   둘이면 한 사람은 ↕(앞뒤), 한 사람은 ←→(왼쪽·오른쪽)만 맡아요(파랑·분홍 줄). 인형을 뽑을 때마다 맡는 줄을 바꿔요
//   [⬇ 집기]를 둘이 2초 안에 누르면 집게가 쭈욱~ (혼자면 혼자 눌러요)
//   집게 가운데 반 칸쯤 안에 인형이 있으면 꼭 잡혀요(확률·돈 없음). 놓치면 "조금 왼쪽!" 처럼 알려 줘요(누구 탓 표시 없음)
//   뽑은 인형은 옆 선반에 줄 서고, 6마리 다 모으면 인형들이 폴짝폴짝 춤춰요
// 함께하기(yard.js 틀): 인형 자리는 놀이 번호로 똑같이. 각자 내 발판 자리(a)와 누른 때(g)를 보내고,
//   둘이면 진혁이 기기가 '집게 내려가기(dr)'를 정해서 보내요. 뽑은 인형(c)은 둘이 합쳐요. 신호 clw
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const BF = 10, HALF = 2.5, BOXH = 4.6, GRAB = 0.62, BOTH = 2, SPEED = 2.6, N = 6;
  const PAD0 = 2, PAD1 = 6, PADR = 3;
  const KIND = [ // 이름, 몸 색, 배 색, 귀 모양
    { n: '곰', c: 0xa8703f, b: 0xe6c49a, e: 'round' }, { n: '토끼', c: 0xf7f2ea, b: 0xffc7d9, e: 'long' }, { n: '강아지', c: 0xe8c48a, b: 0xfff1dc, e: 'flop' },
    { n: '펭귄', c: 0x2d3346, b: 0xffffff, e: 'none' }, { n: '공룡', c: 0x6fcf6a, b: 0xd8f5b8, e: 'spike' }, { n: '고래', c: 0x5aa9e6, b: 0xd7efff, e: 'fin' }];
  let caught = [], drop = null, dropN = 0, myG = -99, lastDrop = -99, party = 0, fin = 0, cf = BF, cr = 0, hint = '', hintT = 0, time = 0, setId = '', spots = null, swapT = 0;
  // 인형 자리: 3×3 바둑판 중 6칸 + 조금씩 흔들기 (두 기기가 똑같이)
  function SPOTS(ss) {
    if (setId === ss.id) return spots; setId = ss.id;
    const cells = []; for (let i = 0; i < 9; i++) cells.push(i);
    cells.sort((a, b) => Y.rnd('cw' + ss.id, a) - Y.rnd('cw' + ss.id, b));
    const kinds = [0, 1, 2, 3, 4, 5].sort((a, b) => Y.rnd('ck' + ss.id, a) - Y.rnd('ck' + ss.id, b));
    spots = cells.slice(0, N).map((c, i) => ({ k: kinds[i], f: BF + ((c / 3 | 0) - 1) * 1.65 + (Y.rnd('cj' + ss.id, i) - 0.5) * 0.4, r: ((c % 3) - 1) * 1.65 + (Y.rnd('cq' + ss.id, i) - 0.5) * 0.4, a: Y.rnd('ca' + ss.id, i) * 6.28 }));
    return spots;
  }
  // 누가 어느 줄을 맡나: 뽑은 수가 짝수면 진혁이 ↕ · 진율이 ←→, 홀수면 바꿔요
  const fOwner = () => (caught.length % 2 ? 'jy' : 'jh');
  const myAxis = () => (!M.duo() ? 'both' : fOwner() === M.who() ? 'f' : 'r');
  const clampPad = (f, r) => [Math.max(PAD0, Math.min(PAD1, f)), Math.max(-PADR, Math.min(PADR, r))];
  const toClaw = (pf, pr) => [BF + (pf - (PAD0 + PAD1) / 2) / ((PAD1 - PAD0) / 2) * (HALF - 0.35), pr / PADR * (HALF - 0.35)];
  function myPad(ss) { const q = M.rel(ss.y, P.x, P.z); return clampPad(q.f, q.r); }
  function target(ss) {
    const me = myPad(ss);
    if (!M.duo()) return toClaw(me[0], me[1]);
    const pa = Array.isArray(ss.pd.a) && ss.pd.a.length === 2 ? clampPad(+ss.pd.a[0] || 4, +ss.pd.a[1] || 0) : [(PAD0 + PAD1) / 2, 0];
    const mine = fOwner() === M.who(); const tf = toClaw(mine ? me[0] : pa[0], 0)[0], tr = toClaw(0, mine ? pa[1] : me[1])[1];
    return [tf, tr];
  }
  function hitAt(ss, f, r) { let best = -1, bd = GRAB; SPOTS(ss).forEach((s, i) => { if (caught.includes(i)) return; const d = Math.hypot(s.f - f, s.r - r); if (d < bd) { bd = d; best = i; } }); return best; }
  function hintFor(ss, f, r) {
    let best = null, bd = 1e9; SPOTS(ss).forEach((s, i) => { if (caught.includes(i)) return; const d = Math.hypot(s.f - f, s.r - r); if (d < bd) { bd = d; best = s; } });
    if (!best) return '';
    const df = best.f - f, dr = best.r - r, w = [];
    if (Math.abs(df) > 0.3) w.push(df > 0 ? '앞쪽(멀리)' : '뒤쪽(가까이)'); if (Math.abs(dr) > 0.3) w.push(dr > 0 ? '오른쪽' : '왼쪽');
    return '조금 ' + (w.join(' · ') || '옆') + '! ' + KIND[best.k].n + '가 기다려요';
  }
  function startDrop(ss) { dropN++; drop = { n: dropN, f: cf, r: cr, i: hitAt(ss, cf, cr), t0: ss.t }; lastDrop = ss.t; Y.snd('whoosh'); M.send(); }
  function mergePartner(ss) {
    if (!M.duo() || !ss.pd) return;
    if (Array.isArray(ss.pd.c)) for (const i of ss.pd.c) if (Number.isInteger(i) && i >= 0 && i < N && !caught.includes(i) && !(drop && drop.i === i)) caught.push(i);
    const d = ss.pd.dr;
    if (M.who() === 'jy' && d && Number.isInteger(d.n) && d.n > dropN) { dropN = d.n; drop = { n: d.n, f: +d.f || BF, r: +d.r || 0, i: Number.isInteger(d.i) ? d.i : -1, t0: Number.isFinite(+d.t) ? +d.t : ss.t }; cf = drop.f; cr = drop.r; lastDrop = ss.t; myG = -99; Y.snd('whoosh'); }
  }
  const M = G.Claw = Y.make({
    pre: 'clw', base: B.CLAW, f0: 0, r0: 6, icon: '🕹', title: '인형뽑기를 해요', play: '인형뽑기', slot: { jh: [3.2, -1.2], jy: [3.2, 1.2] },
    tip: '나무 발판 위를 걸으면 집게가 따라와요! 인형 위에서 [⬇ 집기]',
    extras: ss => ({ a: myPad(ss).map(v => +v.toFixed(2)), g: +myG.toFixed(2), c: caught.slice(), dr: drop ? { n: drop.n, f: +drop.f.toFixed(2), r: +drop.r.toFixed(2), i: drop.i, t: +drop.t0.toFixed(2) } : (dropN ? { n: dropN } : null) }),
    begin(ss) { caught = []; drop = null; dropN = 0; myG = -99; lastDrop = -99; party = 0; fin = 0; cf = BF; cr = 0; hint = ''; hintT = 0; swapT = 0; setId = ''; SPOTS(ss); P.pitch = -0.08; },
    end() { drop = null; },
    step(dt, ss) {
      mergePartner(ss);
      if (hintT > 0) hintT -= dt; if (swapT > 0) swapT -= dt;
      // 발판 밖으로 너무 멀리 못 가요 (상자 안은 못 들어가요)
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -0.8 || q.f > 6.6 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-0.6, Math.min(6.4, q.f)), Math.max(-7.4, Math.min(7.4, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
      if (party) { party += dt; if (party > 4.2 && !fin) { fin = 1; M.finish(); } return; }
      if (drop) {
        const e = ss.t - drop.t0;
        if (e > 4.4) {
          const i = drop.i; drop = null;
          if (i >= 0 && !caught.includes(i)) {
            caught.push(i); Y.snd('yay'); const s = shelfAt(ss.y, caught.length - 1); G.FX.pop(s.x, ss.y.y + 1.6, s.z, 0xffd23f, 18, 2);
            const k = KIND[SPOTS(ss)[i].k].n;
            if (caught.length >= N) { party = 0.001; Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 500); const c = M.at(ss.y, BF, 0); G.FX.fireworks(c.x, ss.y.y + 7, c.z, 7); G.toast('🎉 6마리 다 뽑았어요! 인형들이 폴짝폴짝 춤춰요'); }
            else { G.toast('🧸 ' + k + ' 인형 뽑았다! ' + caught.length + '/' + N + (M.duo() ? ' · 이번엔 맡는 줄을 바꿔요!' : '')); if (M.duo()) swapT = 3; }
          } else if (i < 0) { hint = hintFor(ss, cf, cr); hintT = 6; Y.snd('oops'); G.toast('😅 아깝다! ' + hint); }
          M.send();
        }
        return;
      }
      const [tf, tr] = target(ss), k = Math.min(1, SPEED * dt / Math.max(0.001, Math.hypot(tf - cf, tr - cr)));
      cf += (tf - cf) * k; cr += (tr - cr) * k;
      // 둘이 2초 안에 누르면 집게가 내려가요 (진혁이 기기가 정해요)
      if (M.duo() && M.who() === 'jh') { const pg = +ss.pd.g; if (Number.isFinite(pg) && myG > lastDrop && pg > lastDrop && Math.abs(myG - pg) <= BOTH && ss.t - Math.max(myG, pg) < 1) startDrop(ss); }
    },
    press(ss) {
      if (party || fin || drop) return;
      if (ss.t - lastDrop < 1) return;
      myG = ss.t; Y.snd('click');
      if (!M.duo()) { startDrop(ss); return; }
      M.send();
      const pg = +ss.pd.g;
      if (M.who() === 'jh' && Number.isFinite(pg) && pg > lastDrop && Math.abs(myG - pg) <= BOTH) startDrop(ss);
      else G.toastOnce('clwwait', '⏳ ' + M.name() + '도 2초 안에 [⬇ 집기]를 누르면 쭈욱~', 1.5);
    },
    hud(ss) {
      const head = '🧸 ' + caught.length + '/' + N + (M.duo() ? ' (둘이 함께)' : '');
      if (ss.end || fin || party) return { big: '🎉 6마리 다 뽑았어요!', cls: 'go', small: '인형들이 폴짝폴짝 춤춰요' };
      if (drop) return { big: drop.i >= 0 && ss.t - drop.t0 > 1.4 ? '🧸 잡았다!' : '⬇ 쭈욱~', cls: 'go', small: head };
      const ax = myAxis(), axT = ax === 'f' ? '나는 ↕ 앞뒤 (파란 줄)' : ax === 'r' ? '나는 ←→ 왼쪽·오른쪽 (분홍 줄)' : '발판 위를 걸으면 집게가 따라와요';
      if (swapT > 0) return { big: '🔄 맡는 줄을 바꿔요!', cls: 'go', small: axT, btn: '⬇ 집기' };
      if (M.duo()) {
        const pg = +ss.pd.g, pOn = Number.isFinite(pg) && pg > lastDrop && ss.t - pg < BOTH, mOn = myG > lastDrop && ss.t - myG < BOTH;
        if (pOn && !mOn) return { big: '👉 ' + M.name() + '가 눌렀어요! 지금 [⬇ 집기]!', cls: 'go', small: axT, btn: '⬇ 집기' };
        if (mOn) return { big: '⏳ ' + M.name() + '도 [⬇ 집기]!', cls: '', small: axT, btn: '⬇ 집기' };
      }
      if (hintT > 0) return { big: '💡 ' + hint, cls: '', small: head + ' · ' + axT, btn: '⬇ 집기' };
      return { big: '🕹 인형 위로 집게를 옮겨요', cls: '', small: head + ' · ' + axT, btn: '⬇ 집기' };
    },
    draw
  });

  // ---------- 모형: 유리 상자 · 집게 · 인형 6 · 선반 · 발판 줄 ----------
  let made = false, box = null, carriage = null, cable = null, head = null, prongs = [], dolls = [], padF = null, padR = null, sign = null, chute = null;
  const shelfAt = (y, i) => M.at(y, BF - 2.5 + i * 1.0, -5.3);
  function doll(k) {
    const d = KIND[k], c = d.c, L = [[0.7, 0.62, 0.55, c, 0, 0.36, 0], [0.32, 0.36, 0.06, d.b, -0.29, 0.34, 0], [0.62, 0.56, 0.56, c, 0, 0.94, 0], [0.06, 0.1, 0.1, 0x222222, -0.31, 1.0, -0.13], [0.06, 0.1, 0.1, 0x222222, -0.31, 1.0, 0.13], [0.06, 0.08, 0.16, 0xff8fb5, -0.31, 0.86, 0],
      [0.18, 0.18, 0.18, c, 0, 0.08, -0.2], [0.18, 0.18, 0.18, c, 0, 0.08, 0.2], [0.16, 0.3, 0.16, c, -0.05, 0.42, -0.4], [0.16, 0.3, 0.16, c, -0.05, 0.42, 0.4]];
    if (d.e === 'round') L.push([0.16, 0.18, 0.18, c, 0, 1.28, -0.22], [0.16, 0.18, 0.18, c, 0, 1.28, 0.22]);
    if (d.e === 'long') L.push([0.1, 0.5, 0.14, c, 0, 1.45, -0.14], [0.1, 0.5, 0.14, c, 0, 1.45, 0.14], [0.11, 0.36, 0.08, 0xffc7d9, -0.02, 1.45, -0.14], [0.11, 0.36, 0.08, 0xffc7d9, -0.02, 1.45, 0.14]);
    if (d.e === 'flop') L.push([0.3, 0.36, 0.1, 0xb98a55, 0, 0.98, -0.33], [0.3, 0.36, 0.1, 0xb98a55, 0, 0.98, 0.33]);
    if (d.e === 'spike') L.push([0.16, 0.16, 0.1, 0xffd23f, 0.2, 1.25, 0], [0.16, 0.16, 0.1, 0xffd23f, 0.34, 0.9, 0], [0.16, 0.16, 0.1, 0xffd23f, 0.38, 0.55, 0], [0.4, 0.2, 0.2, c, 0.42, 0.2, 0]);
    if (d.e === 'fin') L.push([0.08, 0.3, 0.5, c, 0.4, 0.5, 0], [0.12, 0.12, 0.12, 0x9fd8ff, 0, 1.32, 0]);
    if (d.e === 'none') L.push([0.14, 0.08, 0.2, 0xffa53b, -0.34, 0.92, 0]);
    const m = new THREE.Mesh(Y.merge(L), Y.VC); m.visible = false; G.scene.add(m); return m;
  }
  function stripe(len, wid, col) { const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, wid), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75 })); m.visible = false; G.scene.add(m); return m; }
  function model() {
    made = true;
    box = new THREE.Group();
    const frame = [], F = 0xe2453c, H2 = HALF + 0.1;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) frame.push([0.2, BOXH + 1.2, 0.2, F, a * H2, (BOXH + 1.2) / 2, b * H2]);
    frame.push([2 * H2 + 0.4, 0.5, 2 * H2 + 0.4, 0xffd23f, 0, 0.25, 0], [2 * H2 + 0.4, 0.4, 2 * H2 + 0.4, F, 0, BOXH + 1.2, 0], [2 * H2 + 0.2, 0.08, 2 * H2 + 0.2, 0xffe9a8, 0, 0.53, 0]);
    frame.push([0.12, 0.12, 2 * H2, 0x8a8a8f, -0.9, BOXH + 0.95, 0], [0.12, 0.12, 2 * H2, 0x8a8a8f, 0.9, BOXH + 0.95, 0]);
    frame.push([1.1, 0.9, 1.1, 0xffd23f, -H2 - 0.45, 0.45, -H2 + 0.55], [0.9, 0.12, 0.9, 0x3b2414, -H2 - 0.45, 0.92, -H2 + 0.55]);
    box.add(new THREE.Mesh(Y.merge(frame), Y.VC));
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2 * H2, BOXH + 0.6, 2 * H2), new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.18, depthWrite: false }));
    glass.position.y = 0.55 + (BOXH + 0.6) / 2; glass.renderOrder = 2; box.add(glass);
    box.visible = false; G.scene.add(box);
    carriage = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.7), new THREE.MeshLambertMaterial({ color: 0x3f7bd6 })); carriage.visible = false; G.scene.add(carriage);
    cable = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), new THREE.MeshLambertMaterial({ color: 0x555555 })); cable.visible = false; G.scene.add(cable);
    head = new THREE.Group();
    head.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.3, 10), new THREE.MeshLambertMaterial({ color: 0xc0c4cc })));
    const pm = new THREE.MeshLambertMaterial({ color: 0xffd23f });
    for (let i = 0; i < 3; i++) { const piv = new THREE.Group(); piv.rotation.y = i * 2.094; const arm = new THREE.Group(); arm.position.set(0.22, -0.12, 0); const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), pm); a1.position.y = -0.25; const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08), pm); a2.position.set(-0.08, -0.5, 0); arm.add(a1, a2); piv.add(arm); head.add(piv); prongs.push(arm); }
    head.visible = false; G.scene.add(head);
    for (let i = 0; i < N; i++) dolls.push(doll(0));
    dolls.kinds = new Array(N).fill(0);
    padF = stripe(PAD1 - PAD0 + 0.6, 0.4, 0x4a90e2); padR = stripe(0.4, PADR * 2 + 0.6, 0xff6fae);
    sign = Y.tag('🕹 인형뽑기', 3.2); sign.visible = false; G.scene.add(sign);
  }
  function hide() { if (!made) return; for (const o of [box, carriage, cable, head, padF, padR, sign, ...dolls]) o.visible = false; }
  function place(o, y, f, r, h, rot) { const p = M.at(y, f, r); o.position.set(p.x, y.y + h, p.z); if (rot !== undefined) o.rotation.set(0, rot, 0); o.visible = true; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], rot = -Math.atan2(fz, fx), sp = on ? SPOTS(ss) : null;
    place(box, y, BF, 0, 0, rot); place(sign, y, BF - HALF - 0.2, 0, BOXH + 2.2);
    // 집게: 위치 · 내려간 깊이 · 벌림
    let f = on ? cf : BF, r = on ? cr : 0, depth = 0, open = 0.55, hold = -1;
    if (on && drop) {
      const e = ss.t - drop.t0, CH = M.at(y, BF - HALF + 0.55, -HALF + 0.55), ch = M.rel(y, CH.x, CH.z);
      f = drop.f; r = drop.r;
      if (e < 1.2) { depth = e / 1.2; open = 0.75; }
      else if (e < 1.6) { depth = 1; open = 0.75 - (e - 1.2) / 0.4 * 0.75; }
      else if (e < 2.6) { depth = 1 - (e - 1.6); open = 0; }
      else if (e < 3.8) { const k = (e - 2.6) / 1.2; f = drop.f + (ch.f - drop.f) * k; r = drop.r + (ch.r - drop.r) * k; open = 0; }
      else { f = ch.f; r = ch.r; open = Math.min(0.75, (e - 3.8) * 3); }
      if (drop.i >= 0 && e > 1.5 && e < 3.95) hold = drop.i;
      if (e >= 3.8) { cf = f; cr = r; }
    }
    const topY = BOXH + 0.75, low = 1.55, hy = topY - 0.45 - depth * (topY - 0.45 - low);
    place(carriage, y, f, r, topY + 0.15, rot); place(head, y, f, r, hy, rot);
    prongs.forEach(a => { a.rotation.z = -open * 0.9 + 0.15; });
    const cl = topY - hy; place(cable, y, f, r, hy + cl / 2, rot); cable.scale.y = Math.max(0.05, cl);
    // 인형: 상자 안 · 집게에 매달림 · 선반
    for (let i = 0; i < N; i++) {
      const m = dolls[i];
      if (!sp) { m.visible = false; continue; }
      const s = sp[i]; if (dolls.kinds[i] !== s.k || !m.userData.ok) { G.scene.remove(m); m.geometry.dispose(); const n = doll(s.k); n.userData.ok = 1; dolls[i] = n; dolls.kinds[i] = s.k; }
      const d = dolls[i], ci = caught.indexOf(i);
      if (i === hold) place(d, y, f, r, hy - 1.35, rot + s.a + Math.sin(time * 6) * 0.15);
      else if (ci >= 0) { const p = shelfAt(y, ci); d.position.set(p.x, y.y + 1.02 + (party ? Math.abs(Math.sin(time * 7 + i)) * 0.6 : Math.abs(Math.sin(time * 2 + i)) * 0.04), p.z); d.rotation.set(0, rot + (party ? time * 4 + i : 0), 0); d.visible = true; }
      else place(d, y, s.f, s.r, 0.58, rot + s.a);
    }
    // 발판 줄: 파랑 = ↕ 앞뒤 · 분홍 = ←→ (둘일 때 누가 맡는지 보여 줘요)
    padF.visible = padR.visible = !!on;
    if (on) {
      const q = M.rel(y, P.x, P.z), me = clampPad(q.f, q.r), pa = Array.isArray(ss.pd.a) ? clampPad(+ss.pd.a[0] || 4, +ss.pd.a[1] || 0) : me, duo = M.duo();
      const fo = !duo || fOwner() === M.who() ? me : pa, ro = !duo || fOwner() !== M.who() ? me : pa;
      place(padF, y, (PAD0 + PAD1) / 2, ro[1], 0.06, rot); place(padR, y, fo[0], 0, 0.07, rot);
      const k = 0.6 + Math.abs(Math.sin(time * 3)) * 0.3; padF.material.opacity = padR.material.opacity = k;
    }
  }
  M._t = { spots: () => SPOTS(M._dbg().ss), st: () => ({ caught: caught.slice(), drop, cf, cr, party, fin, hint }), setClaw: (f, r) => { cf = f; cr = r; }, hitAt: (f, r) => hitAt(M._dbg().ss, f, r) };
})(window.G);
