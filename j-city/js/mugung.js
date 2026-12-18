// J-City — 새 놀이 12/18 저녁: 🐻 무궁화 꽃이 피었습니다 (J12/18-6) · 창조
// [도장] → 🐻 무궁화 마당 → 시작 블록을 바라보고 [🐻 무궁화 놀이] → 곰이 뒤돌아 있는 동안 살금살금 앞으로!
//   글자가 다 나오면 곰이 휙 돌아봐요 → 얼음! 움직이면 3칸 뒤로 뿅(탈락 없음). 곰 등을 톡 치면 성공, 둘 다 성공하면 곰이 춤춰요
// 봐주기: 곰이 돌고 0.5초 동안 · 공중에 떠 있다가 내려올 때까지. 글자 빠르기는 매번 달라요(번호로 계산해서 두 화면이 같아요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const TEXT = '무궁화 꽃이 피었습니다', COUNT = 3, END = 16, GRACE = 0.5, BACK = 3, SLOW = 0.42;
  let done = false, lx = 0, lz = 0, air = false, safe = -1, shown = 0, lastK = -1, lastPh = '', cheerCd = 0, won = false;

  // 지금 몇 번째 판의 어느 때인지: { ph:'count'|'go'|'look', n, k(0~1), e(지난 초), L }
  const round = (id, n) => ({ T: 2.5 + Y.rnd(id, n * 3) * 2.3, L: 1.7 + Y.rnd(id, n * 3 + 1) * 1, p: 0.65 + Y.rnd(id, n * 3 + 2) * 0.9 });
  const memo = { id: '', n: 0, t0: 0 };
  function phase(ss) {
    const t = ss.t - COUNT;
    if (t < 0) return { ph: 'count', n: -1, k: 0, e: ss.t };
    if (memo.id !== ss.id || t < memo.t0) { memo.id = ss.id; memo.n = 0; memo.t0 = 0; }
    for (let i = 0; i < 2000; i++) {
      const r = round(ss.id, memo.n), e = t - memo.t0;
      if (e < r.T) return { ph: 'go', n: memo.n, k: Math.pow(e / r.T, r.p), e };
      if (e < r.T + r.L) return { ph: 'look', n: memo.n, k: 1, e: e - r.T, L: r.L };
      memo.t0 += r.T + r.L; memo.n++;
    }
    return { ph: 'go', n: memo.n, k: 0, e: 0 };
  }
  const M = G.Mugung = Y.make({
    pre: 'mgh', base: B.MUG, f0: 1, r0: 3, icon: '🐻', title: '무궁화 놀이를 해요', play: '무궁화 놀이', slot: { jh: [1.5, -1], jy: [1.5, 1] },
    tip: '글자가 나오는 동안 살금살금! 곰이 돌아보면 얼음!',
    extras: () => ({ d: done ? 1 : 0, w: won ? 1 : 0 }),
    begin(ss) { done = false; won = false; lx = P.x; lz = P.z; air = false; safe = -1; lastK = -1; lastPh = ''; P.slow = SLOW; },
    end() { P.slow = 1; },
    step(dt, ss) {
      const h = phase(ss), y = ss.y; let p = M.rel(y, P.x, P.z);
      cheerCd = Math.max(0, cheerCd - dt);
      if (ss.end) { P.slow = 1; return; }
      // 마당 안에서만 (가장자리에서 살짝 밀어 줘요)
      const cf = Math.max(0, Math.min(END + 0.35, p.f)), cr = Math.max(-3.2, Math.min(3.2, p.r));
      if (cf !== p.f || cr !== p.r) { const q = M.at(y, cf, cr); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } p = M.rel(y, P.x, P.z); }
      if (h.ph !== lastPh) {
        if (h.ph === 'look') { Y.snd('drum'); air = !P.ground; }
        lastPh = h.ph; lastK = -1; if (!done) P.slow = SLOW;
      }
      if (h.ph === 'count') {
        const k = Math.floor(h.e); if (k !== lastK) { lastK = k; Y.snd('note', k, 0.7); }
        if (p.f > 2.4) { const q = M.at(y, 2.4, p.r); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } } // 출발선
      } else if (h.ph === 'go') {
        const k = Math.floor(h.k * TEXT.length); if (k !== lastK) { lastK = k; if (TEXT[k] !== ' ') Y.snd('note', [4, 4, 2, 4, 4, 2, 4, 4, 5, 4, 2, 0][k] || 0, 0.45); }
      }
      if (P.ground) { if (h.ph === 'look' && air) { air = false; lx = P.x; lz = P.z; } }
      const mv = Math.hypot(P.x - lx, P.z - lz) / Math.max(dt, 1e-3); lx = P.x; lz = P.z;
      if (!done && h.ph === 'look' && h.e > GRACE && !air && safe !== h.n && mv > 0.35) {
        safe = h.n; P.slow = 0.001; // 곰이 돌아설 때까지 얼음
        M.put(Math.max(1.5, p.f - BACK), p.r); lx = P.x; lz = P.z;
        Y.snd('boing'); G.FX.pop(P.x, P.y + 1, P.z, 0xffe14d, 14, 2.2);
        G.toast('🐻 앗, 봤다! 3칸 뒤로 뿅~ 곰이 돌아서면 다시 살금살금');
      } else if (!done && h.ph === 'go' && p.f >= END) {
        done = true; P.slow = 1; Y.snd('clap'); M.send();
        const q = M.at(y, 17, p.r); G.FX.pop(q.x, y.y + 1.6, q.z, 0xff8fb5, 16, 2.4);
        if (M.duo() && !ss.pd.d) G.toast('🐻 톡! 곰 등을 쳤어요! 이제 ' + Y.josa(M.name(), '을', '를') + ' 응원해 줘요 📣');
      }
      if (done && !won && (!M.duo() || ss.pd.d)) {
        won = true; const duo = M.duo(), c = M.at(y, 18, 0);
        Y.snd('yay'); G.FX.fireworks(c.x, y.y + 4, c.z, duo ? 9 : 6);
        G.toast(duo ? '🎉 둘 다 톡! 곰이 신나서 덩실덩실 춤춰요!' : '🎉 톡! 곰이 신나서 덩실덩실 춤춰요!');
        M.put(12.6, Math.max(-2, Math.min(2, p.r))); { const [fx, fz] = Y.DIRS[y.d]; P.yaw = Math.atan2(-fx, -fz); P.pitch = 0; } // 춤이 잘 보이게 조금 뒤에서
        M.send(); M.finish();
      }
    },
    hud(ss) {
      if (ss.end) return { big: '🎉 성공!', cls: 'go', small: '곰이 덩실덩실' };
      const h = phase(ss), duo = M.duo();
      if (done) return { big: h.ph === 'look' ? '🐻 …' : TEXT.slice(0, Math.max(1, Math.ceil(h.k * TEXT.length))), cls: 'go', small: Y.josa(M.name(), '을', '를') + ' 응원해요!', btn: '📣 힘내라!' };
      if (h.ph === 'count') return { big: String(Math.max(1, Math.ceil(COUNT - h.e))), cls: 'go', small: '초록 출발선에서 준비!' };
      if (h.ph === 'look') return { big: '얼음! 🧊', cls: 'stop', small: '움직이면 안 돼요' };
      const p = M.rel(ss.y, P.x, P.z);
      return { big: TEXT.slice(0, Math.max(1, Math.ceil(h.k * TEXT.length))), cls: 'go', small: '살금살금~ 곰까지 ' + Math.max(1, Math.ceil(END - p.f)) + '칸' + (duo && ss.pd.d ? ' · ' + M.name() + '는 벌써 톡!' : '') };
    },
    press() { if (!done || cheerCd > 0) return; cheerCd = 2; M.send({ cheer: 1 }); Y.snd('clap'); G.FX.pop(P.x, P.y + 2, P.z, 0xffe14d, 10, 2); },
    draw
  });

  // ---------- 🐻 곰 인형 (앞쪽이 +z, 둥글둥글 웃는 얼굴) ----------
  let g = null, body, aL, aR, lL, lR, head;
  function model() {
    const BR = 0xb9793f, B2 = 0x9a5f2c, CR = 0xf6dcb0, K = 0x3b2414, PK = 0xff9aa6, RD = 0xe74c3c;
    g = new THREE.Group(); body = new THREE.Group(); g.add(body);
    body.add(new THREE.Mesh(Y.merge([
      [1.7, 1.7, 1.2, BR, 0, 1.35, 0], [1.2, 1.2, 0.1, CR, 0, 1.25, 0.6], [0.35, 0.35, 0.3, CR, 0, 0.75, -0.7],
      [0.5, 0.28, 0.12, RD, -0.3, 2.22, 0.62], [0.5, 0.28, 0.12, RD, 0.3, 2.22, 0.62], [0.2, 0.2, 0.16, 0xffd23f, 0, 2.22, 0.64]]), Y.VC));
    head = new THREE.Group(); head.position.y = 2.2; body.add(head);
    head.add(new THREE.Mesh(Y.merge([
      [1.5, 1.2, 1.15, BR, 0, 0.62, 0], [0.5, 0.5, 0.3, BR, -0.62, 1.3, 0], [0.5, 0.5, 0.3, BR, 0.62, 1.3, 0], [0.28, 0.28, 0.06, PK, -0.62, 1.3, 0.16], [0.28, 0.28, 0.06, PK, 0.62, 1.3, 0.16],
      [0.75, 0.48, 0.16, CR, 0, 0.42, 0.62], [0.26, 0.16, 0.08, K, 0, 0.56, 0.72], [0.34, 0.06, 0.05, K, 0, 0.3, 0.71], [0.07, 0.08, 0.05, K, -0.19, 0.35, 0.71], [0.07, 0.08, 0.05, K, 0.19, 0.35, 0.71],
      [0.18, 0.24, 0.05, K, -0.4, 0.82, 0.59], [0.18, 0.24, 0.05, K, 0.4, 0.82, 0.59], [0.07, 0.08, 0.03, 0xffffff, -0.36, 0.88, 0.62], [0.07, 0.08, 0.03, 0xffffff, 0.44, 0.88, 0.62],
      [0.2, 0.12, 0.04, PK, -0.58, 0.55, 0.59], [0.2, 0.12, 0.04, PK, 0.58, 0.55, 0.59]]), Y.VC));
    const lim = (geo, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(new THREE.Mesh(geo, Y.VC)); body.add(p); return p; };
    const ag = Y.merge([[0.5, 1.15, 0.5, BR, 0, -0.5, 0], [0.54, 0.3, 0.54, B2, 0, -1.02, 0]]), lg = Y.merge([[0.62, 0.6, 0.62, BR, 0, -0.25, 0], [0.66, 0.2, 0.85, B2, 0, -0.5, 0.1]]);
    aL = lim(ag, 1.08, 2.05); aR = lim(ag, -1.08, 2.05); lL = lim(lg, 0.48, 0.6); lR = lim(lg, -0.48, 0.6);
    G.scene.add(g);
  }
  function draw(dt, y, ss) {
    if (!y) { if (g) g.visible = false; return; }
    if (!g) model();
    const [fx, fz] = Y.DIRS[y.d], time = M.time ? M.time() : 0, p = M.at(y, 18, 0);
    g.visible = true; g.position.set(p.x, y.y, p.z);
    const face = Math.atan2(-fx, -fz); // 아이들 쪽
    let back = 0, al = -0.15, ar = -0.15, az = 0.15, hop = 0, tilt = 0, hx = 0;
    const h = ss ? phase(ss) : null, dance = ss && (ss.end || (!ss.in && ss.pd.w));
    if (dance) { hop = Math.abs(Math.sin(time * 6)) * 0.35; al = -2.6 + Math.sin(time * 12) * 0.4; ar = -2.6 - Math.sin(time * 12) * 0.4; tilt = Math.sin(time * 6) * 0.16; back = Math.sin(time * 3) * 0.5; }
    else if (!h) { ar = -2.5 + Math.sin(time * 5) * 0.3; hx = Math.sin(time * 1.6) * 0.05; } // 안녕~ 손 흔들기
    else if (h.ph === 'look') { back = 0; al = ar = -0.3; az = 0.5; hx = 0.12; }
    else { back = Math.PI; al = ar = -2.2; az = -0.5; hx = 0.25; tilt = Math.sin(time * 3) * 0.04; } // 눈 가리고 뒤돌아
    shown += (back - shown) * Math.min(1, dt * (h && h.ph === 'look' ? 14 : 7));
    g.rotation.y = face + shown;
    body.position.y = hop; body.rotation.z = tilt; head.rotation.x = hx;
    aL.rotation.x = al; aR.rotation.x = ar; aL.rotation.z = az; aR.rotation.z = -az;
    lL.rotation.x = dance ? Math.sin(time * 12) * 0.4 : 0; lR.rotation.x = dance ? -Math.sin(time * 12) * 0.4 : 0;
  }
  M._phase = phase;
})(window.G);
