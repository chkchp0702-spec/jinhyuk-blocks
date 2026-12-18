// J-City — 새 놀이 12/18 저녁: 🧽 스펀지 벽이 온다! (J12/18-8) · 창조
// [도장] → 🧽 스펀지 벽 마당 → 시작 블록을 바라보고 [🧽 스펀지 벽] → 커다란 스펀지 벽 8장이 차례로 다가와요
//   초록 테 구멍 = 서서 쏙, 파란 테 낮은 구멍 = [숙이기]로 쏙. 처음 3장은 초록 구멍만. 벽이 지나가면 저절로 일어나요
//   부딪히면 뽀잉~ 물웅덩이에 퐁당 → 다음 벽 전에 저절로 돌아와요(탈락 없음). 둘이 하면 구멍이 2개, 같은 벽을 둘 다 지나면 "둘이 쏙!"
// 벽은 블록이 아닌 모형이고, 구멍 자리는 놀이 번호로 계산해서 두 화면이 같아요. 지나갔는지는 각자 기기에서 봐요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const N = 8, COUNT = 3, GAP = 5.8, FROM = 17, TO = 3.6, LANE = 7 / 3, ZF0 = 4.4, ZF1 = 9.5, POOL = 2;
  let passed = 0, done = -1, inHole = null, fall = null, duoSeen = 0, lastK = -1;
  const speed = k => 2.9 + k * 0.1;
  // k번째 벽: 구멍 두 개 { l: 줄(0 왼쪽·1 가운데·2 오른쪽), low: 숙이기 } — 혼자면 첫 구멍만
  function holes(id, k) {
    const prev = k > 0 ? holes1(id, k - 1) : -1; let a = holes1(id, k); if (a === prev) a = (a + 1 + (Y.rnd(id, k * 5 + 1) * 2 | 0)) % 3;
    const b = (a + 1 + (Y.rnd(id, k * 5 + 2) * 2 | 0)) % 3;
    const low = n => k >= 3 && Y.rnd(id, k * 5 + n) < 0.5;
    return [{ l: a, low: k === 3 || low(3) }, { l: b, low: low(4) }];
  }
  const holes1 = (id, k) => Y.rnd(id, k * 5) * 3 | 0;
  function wall(ss) { // 지금 벽: { k, f } 또는 null
    const t = ss.t - COUNT; if (t < 0) return null;
    const k = Math.floor(t / GAP); if (k >= N) return null;
    return { k, f: FROM - (t - k * GAP) * speed(k) };
  }
  const bits = n => { let c = 0; for (let i = 0; i < N; i++) if (n >> i & 1) c++; return c; };
  const standUp = () => { if (P.crouch) P.setCrouch(false); G.ui && G.ui.syncMove && G.ui.syncMove(); };

  // 뽀잉! 밀려나서 퐁당 → 잠깐 첨벙 → 폴짝 돌아오기
  function ride(dt) {
    const ss = fall && fall.ss; if (!ss) { P.zipRide = null; return; }
    fall.t += dt; P.vy = 0; P.ground = false;
    const y = ss.y, r = fall.r;
    let f, h;
    if (fall.ph === 0) { f = fall.f = Math.max(POOL, fall.f - dt * 8); h = f > 3.6 ? Math.sin(Math.min(1, fall.t * 4) * Math.PI) * 0.4 : -0.5; if (f <= POOL) { fall.ph = 1; fall.t = 0; Y.snd('splash'); const p = M.at(y, f, r); G.FX.pop(p.x, y.y + 0.3, p.z, 0x7fd0ff, 26, 3.2); } }
    else if (fall.ph === 1) { f = POOL; h = -0.75 + Math.sin(fall.t * 7) * 0.06; if (fall.t > 0.9) { fall.ph = 2; fall.t = 0; Y.snd('boing'); } }
    else { const k = Math.min(1, fall.t / 0.55); f = POOL + (6 - POOL) * k; h = -0.75 * (1 - k) + Math.sin(k * Math.PI) * 1.4; if (k >= 1) { fall = null; P.zipRide = null; M.put(6, r); return; } }
    const p = M.at(y, f, r); P.x = p.x; P.z = p.z; P.y = y.y + h;
  }
  ride.yard = 1;

  const M = G.Sponge = Y.make({
    pre: 'spg', base: B.SPG, f0: 5, r0: 4, icon: '🧽', title: '스펀지 벽 놀이를 해요', play: '스펀지 벽', slot: { jh: [6.5, -1.2], jy: [6.5, 1.2] },
    tip: '벽이 오면 구멍을 찾아 쏙! 낮은 구멍은 [숙이기]',
    extras: () => ({ p: passed, n: done }),
    begin(ss) { passed = 0; const w = wall(ss); done = w ? (w.f < ZF1 + 2 ? w.k : w.k - 1) : -1; inHole = null; fall = null; duoSeen = 0; lastK = -1; },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; const p = M._dbg().ss; if (p) M.put(6, 0); } fall = null; inHole = null; P.slow = 1; },
    step(dt, ss) {
      if (ss.end) return;
      const y = ss.y, w = wall(ss);
      let p = M.rel(y, P.x, P.z);
      if (!fall) {
        let lo = -3.15, hi = 3.15;
        if (inHole) { const c = (inHole.l - 1) * LANE; lo = c - 0.75; hi = c + 0.75; }
        const f = Math.max(ZF0, Math.min(ZF1, p.f)), r = Math.max(lo, Math.min(hi, p.r));
        if (f !== p.f || r !== p.r) { const q = M.at(y, f, r); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } p = M.rel(y, P.x, P.z); }
      }
      if (ss.t < COUNT) { const k = Math.floor(ss.t); if (k !== lastK) { lastK = k; Y.snd('note', k, 0.7); } }
      if (w && w.k !== lastK - 10) { lastK = w.k + 10; Y.snd('whoosh'); ss.two = M.duo(); }
      if (w && !fall && done < w.k && w.f <= p.f + 0.65) { // 벽이 닿았어요
        done = w.k;
        const hs = holes(ss.id, w.k).slice(0, M.duo() || ss.two ? 2 : 1);
        const ok = hs.find(h => Math.abs(p.r - (h.l - 1) * LANE) < 1.0 && (!h.low || P.crouch || P.small));
        if (ok) { inHole = Object.assign({ k: w.k }, ok); passed |= 1 << w.k; Y.snd('pop'); M.send(); }
        else {
          if (P.crouch) standUp();
          fall = { ss, t: 0, ph: 0, f: p.f, r: Math.max(-2.6, Math.min(2.6, p.r)) }; P.zipRide = ride;
          const near = hs.some(h => h.low && Math.abs(p.r - (h.l - 1) * LANE) < 1.0);
          Y.snd('boing'); G.toastOnce('spgf' + w.k, near ? '🧽 뽀잉~! 파란 구멍은 [숙이기]를 켜고 쏙!' : '🧽 뽀잉~ 퐁당! 다음 벽은 구멍 앞에 서 봐요', 1);
        }
      }
      if (inHole && (!w || w.k !== inHole.k || w.f < p.f - 0.8)) { // 다 지나갔어요
        const low = inHole.low, k = inHole.k; inHole = null;
        if (low && P.crouch) standUp();
        Y.snd('quiz', true); G.FX.pop(P.x, P.y + 1.4, P.z, 0xffe14d, 12, 2.2);
        if (!(M.duo() && ss.pd.p >> k & 1)) G.toastOnce('spgok' + k, ['쏙! 잘했어요!', '쏙~ 통과!', '와, 딱 맞았어요!'][k % 3], 1);
      }
      if (M.duo()) { const both = passed & (ss.pd.p | 0) & ~duoSeen; if (both) { duoSeen |= both; const c = M.at(y, 9, 0); G.FX.fireworks(c.x, y.y + 3, c.z, 3); Y.snd('clap'); G.toast('🎉 둘이 쏙! 같은 벽을 둘 다 통과했어요!'); } }
      if (ss.t > COUNT + N * GAP - 0.4 && !fall) {
        const mine = bits(passed), duo = M.duo(), sum = mine + (duo ? bits(ss.pd.p | 0) : 0), c = M.at(y, 9, 0);
        Y.snd('yay'); G.FX.fireworks(c.x, y.y + 4, c.z, duo ? 8 : 5);
        G.toast(duo ? '🧽 끝! 둘이 합쳐서 ' + sum + '번 쏙 지나갔어요! 최고!' : sum ? '🧽 끝! 벽 8장 중 ' + sum + '번 쏙! 잘했어요!' : '🧽 끝! 물놀이 실컷 했어요 😆 한 번 더 해 볼까요?');
        M.finish();
      }
    },
    hud(ss) {
      const sum = bits(passed) + (M.duo() ? bits(ss.pd.p | 0) : 0), cnt = (M.duo() ? '둘이 쏙 ' : '쏙 ') + sum + '번';
      if (ss.end) return { big: '🎉 ' + cnt + '!', cls: 'go', small: '벽 8장 끝!' };
      if (ss.t < COUNT) return { big: String(Math.max(1, Math.ceil(COUNT - ss.t))), cls: 'go', small: '초록 구멍은 서서, 파란 구멍은 [숙이기]' };
      const w = wall(ss); if (!w) return { big: '', small: cnt };
      const hs = holes(ss.id, w.k).slice(0, M.duo() || ss.two ? 2 : 1), L = ['⬅ 왼쪽', '⬆ 가운데', '➡ 오른쪽'];
      return { big: fall ? '퐁당! 💦' : done >= w.k ? (passed >> w.k & 1 ? '쏙!' : '') : w.k < 3 ? hs.map(h => L[h.l]).join(' · ') : hs.map(h => L[h.l] + (h.low ? ' 숙이기' : '')).join(' · '), cls: 'go', small: '벽 ' + (w.k + 1) + '/' + N + ' · ' + cnt };
    },
    draw
  });

  // ---------- 🧽 벽 모형: 줄 3개(막힘 · 서서 구멍 · 낮은 구멍) ----------
  let g = null, lanes = [], geos = null;
  function model() {
    const YL = 0xffd84a, Y2 = 0xf0bd2c, GR = 0x46c466, BL = 0x3f9be8, K = 0x3b2414, H = 3.1, D = 0.7, w = LANE;
    const pores = (x0, x1, y0, y1, n) => { const a = []; for (let i = 0; i < n; i++) { const x = x0 + 0.15 + Y.rnd('p' + y0, i) * (x1 - x0 - 0.3), y = y0 + 0.15 + Y.rnd('q' + y1, i) * (y1 - y0 - 0.3), s = 0.1 + Y.rnd('s', i) * 0.14; a.push([s, s, 0.03, Y2, x, y, D / 2], [s, s, 0.03, Y2, x, y, -D / 2]); } return a; };
    const face = y => [[0.16, 0.22, 0.05, K, -0.32, y, -D / 2 - 0.02], [0.16, 0.22, 0.05, K, 0.32, y, -D / 2 - 0.02], [0.4, 0.07, 0.05, K, 0, y - 0.28, -D / 2 - 0.02], [0.08, 0.08, 0.05, K, -0.22, y - 0.22, -D / 2 - 0.02], [0.08, 0.08, 0.05, K, 0.22, y - 0.22, -D / 2 - 0.02], [0.18, 0.1, 0.05, 0xff9aa6, -0.55, y - 0.15, -D / 2 - 0.02], [0.18, 0.1, 0.05, 0xff9aa6, 0.55, y - 0.15, -D / 2 - 0.02]];
    const hole = (h, c) => { const s = (w - 1.9) / 2; return [[w, H - h, D, YL, 0, (H + h) / 2, 0], [s, h, D, YL, -(w - s) / 2, h / 2, 0], [s, h, D, YL, (w - s) / 2, h / 2, 0], [1.9, 0.12, D + 0.06, c, 0, h - 0.02, 0], [0.12, h, D + 0.06, c, -0.95, h / 2, 0], [0.12, h, D + 0.06, c, 0.95, h / 2, 0]]; };
    geos = [Y.merge([[w, H, D, YL, 0, H / 2, 0], ...pores(-w / 2, w / 2, 0, H, 16), ...face(1.9)]), Y.merge([...hole(2.35, GR), ...pores(-w / 2, w / 2, 2.4, H, 4)]), Y.merge([...hole(1.25, BL), ...pores(-w / 2, w / 2, 1.3, H, 9)])];
    g = new THREE.Group();
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(geos[0], Y.VC); g.add(m); lanes.push(m); }
    G.scene.add(g);
  }
  function draw(dt, y, ss) {
    if (!y) { if (g) g.visible = false; return; }
    if (!g) model();
    const time = M.time ? M.time() : 0, w = ss && !ss.end ? wall(ss) : null;
    let f = 16.2, sy = 1 + Math.sin(time * 2) * 0.015, hs = [];
    if (w) { f = w.f; hs = holes(ss.id, w.k).slice(0, M.duo() || ss.two ? 2 : 1); if (f < TO) sy = Math.max(0, 1 - (TO - f) / 1.2); else sy = 1 + Math.sin(time * 9) * 0.02; }
    else if (ss && !ss.end && ss.t > COUNT) sy = 0;
    g.visible = sy > 0.02; if (!g.visible) return;
    const [fx, fz] = Y.DIRS[y.d], p = M.at(y, Math.max(f, 3.4), 0);
    g.position.set(p.x, y.y, p.z); g.scale.set(1, sy, 1); g.rotation.y = Math.atan2(fx, fz) ; // 모형 -z 가 아이들 쪽
    for (let i = 0; i < 3; i++) { const h = hs.find(a => a.l === i), m = lanes[i]; m.position.x = -(i - 1) * LANE; m.geometry = geos[h ? (h.low ? 2 : 1) : 0]; }
  }
  M._holes = holes; M._wall = wall; M._st = () => ({ passed, done, fall, inHole });
})(window.G);
