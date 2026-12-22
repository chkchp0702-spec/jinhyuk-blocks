// J-City — 새 놀이 12/22: 🦕 조각조각 왕바닥 그림 맞추기 (J12/22-1) · 창조
// [도장] → 🦕 그림 맞추기 → 시작 블록을 바라보고 [🦕 그림 맞추기] → 바닥에 흩어진 커다란 그림 조각 위로 가서 [✋ 들기]
//   나무 마루 틀 안 맞는 자리로 가서 [⬇ 놓기] → 한 칸 안이면 저절로 착! 맞는 자리면 딸깍 반짝(이제 안 움직여요)
//   틀린 자리면 그냥 놓이고 살짝 흔들흔들(벌 없음). 틀 안에는 전체 그림이 흐릿하게 보여서 어디인지 찾을 수 있어요
//   다 맞추면 그림 속 친구가 살아나요(공룡은 쿵쿵 · 로켓은 슝 · 고래는 첨벙 · 집은 굴뚝 연기 퐁퐁). 1판 3×3 → 2판 4×3
// 둘이면: 형제가 든 조각은 못 집어요. 내가 든 조각은 내 색(진혁이 파랑 · 진율이 분홍)으로 빛나요
//   마지막 두 조각을 둘이 4초 안에 하나씩 놓으면 "둘이 착!" 폭죽이 한 번 더
// 함께하기(yard.js 틀): 그림·흩어진 자리는 같은 번호(id)로 똑같이 계산하고, 조각 상태(자리·든 사람·맞음·바뀐 번호)를 0.4초마다 보내요
//   같은 조각을 동시에 들면 진혁이 쪽으로 모아요(바뀐 번호가 같을 때)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const S = 2.4, PICK = 1.9, SNAP = S * 0.62, ROWS = 3, COLS = [3, 4], ROUNDS = 2;
  const PICS = [
    { k: 'dino', n: '공룡', say: '쿵쿵!' },
    { k: 'rocket', n: '로켓', say: '슝~!' },
    { k: 'whale', n: '고래', say: '첨벙!' },
    { k: 'house', n: '우리 집', say: '어서 와~' }];
  const cellAt = (row, col, C) => ({ f: 14.0 - row * S, r: (col - (C - 1) / 2) * S });
  // 판 rd → 그림 · 칸 수 · 조각마다 흩어진 자리
  function layout(id, rd) {
    const C = COLS[rd], n = ROWS * C, pic = (((Y.rnd(id, 'pic') * PICS.length) | 0) + rd) % PICS.length;
    const spots = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) spots.push([2.7 + i * 2.6, -6 + j * 2.4]);
    const key = spots.map((_, i) => Y.rnd(id, rd + 's' + i)), ord = spots.map((_, i) => i).sort((a, b) => key[a] - key[b] || a - b);
    const tiles = [];
    for (let k = 0; k < n; k++) tiles.push({ k, row: (k / C) | 0, col: k % C, f: spots[ord[k]][0], r: spots[ord[k]][1], h: 0, lk: 0, v: 0, c: -1 });
    return { C, n, pic, tiles };
  }

  let L = null, rd = 0, clk = 0, time = 0, done = 0, wig = {}, lockBy = {}, lockT = {}, flash = {}, bonusShown = false, alive = 0;
  const HN = { jh: 1, jy: 2 }, HW = { 1: 'jh', 2: 'jy' };
  const held = () => L ? L.tiles.find(t => t.h === M.who()) : null;
  const nLock = () => L ? L.tiles.filter(t => t.lk).length : 0;
  function setup(ss, r) {
    rd = r; L = layout(ss.id, rd); done = 0; wig = {}; lockBy = {}; lockT = {}; flash = {}; bonusShown = false; alive = 0;
    if (mesh.pic !== L.pic + ':' + L.C) build();
  }
  // 내 앞 1칸 자리 (마당 좌표)
  function front(ss) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); return M.rel(ss.y, P.x + fx * 1.0, P.z + fz * 1.0); }
  function pick(ss) {
    const p = M.rel(ss.y, P.x, P.z), q = front(ss);
    let best = null, bd = 1e9;
    for (const t of L.tiles) {
      if (t.lk || t.h) continue;
      const d = Math.min(Math.hypot(t.f - p.f, t.r - p.r), Math.hypot(t.f - q.f, t.r - q.r)); if (d < PICK && d < bd) { bd = d; best = t; }
    }
    if (!best) {
      const theirs = L.tiles.some(t => t.h && t.h !== M.who() && Math.hypot(t.f - p.f, t.r - p.r) < PICK);
      G.toastOnce('jigfar', theirs ? '✋ 그 조각은 ' + Y.josa(M.name(), '이가', '가') + ' 들고 있어요. 다른 조각을 찾아요' : '✋ 그림 조각 위로 가까이 가서 들어요', 4); Y.snd('whoosh'); return;
    }
    best.h = M.who(); best.c = -1; best.v++; Y.snd('pop'); M.send();
  }
  function drop(ss) {
    const t = held(); if (!t) return;
    const q = front(ss); let ci = -1, cd = 1e9;
    for (let k = 0; k < L.n; k++) { const c = cellAt((k / L.C) | 0, k % L.C, L.C), d = Math.hypot(c.f - q.f, c.r - q.r); if (d < cd) { cd = d; ci = k; } }
    t.h = 0; t.v++;
    if (ci >= 0 && cd < SNAP && !L.tiles.some(o => o !== t && o.c === ci)) {
      const c = cellAt((ci / L.C) | 0, ci % L.C, L.C); t.f = c.f; t.r = c.r; t.c = ci;
      if (ci === t.k) { t.lk = 1; lock(ss, t, M.who()); }
      else { wig[t.k] = 0.7; Y.snd('boing'); G.toastOnce('jigwrong', '🤔 여기가 아닌가 봐요~ 흐릿한 그림을 잘 보고 다른 자리에 놓아 봐요', 6); }
    } else {
      t.f = Math.max(0.6, Math.min(15.4, q.f)); t.r = Math.max(-7.4, Math.min(7.4, q.r)); t.c = -1; Y.snd('thud');
      if (cd < SNAP * 1.6) G.toastOnce('jigtaken', ci >= 0 && L.tiles.some(o => o !== t && o.c === ci) ? '🧩 그 자리에는 벌써 조각이 있어요' : '🧩 틀 칸 가운데 쪽으로 가서 놓아요', 4);
    }
    M.send();
  }
  function lock(ss, t, w) {
    lockBy[t.k] = w; lockT[t.k] = clk; flash[t.k] = 0.8;
    const c = M.at(ss.y, t.f, t.r); G.FX.pop(c.x, ss.y.y + 0.5, c.z, 0xffe14d, 14, 2.2); Y.snd('note', nLock() % 7);
    if (w === M.who()) G.toastOnce('jigok', '✨ 딸깍! 딱 맞았어요', 3);
  }
  function complete(ss) {
    done = 0.001; alive = 0; const c = M.at(ss.y, 11.6, 0), pic = PICS[L.pic];
    Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 4);
    let two = false;
    if (M.duo()) { const ks = Object.keys(lockT).map(Number).sort((a, b) => lockT[b] - lockT[a]); if (ks.length >= 2 && lockBy[ks[0]] !== lockBy[ks[1]] && lockT[ks[0]] - lockT[ks[1]] < 4) two = true; }
    if (two && !bonusShown) { bonusShown = true; setTimeout(() => { if (M.busy()) { G.FX.fireworks(c.x, ss.y.y + 7, c.z, 6); Y.snd('clap'); } }, 600); }
    G.toast((two ? '🤝 둘이 착! ' : '🎉 ') + pic.n + ' 그림 완성! 그림 속 ' + Y.josa(pic.n, '이', '가') + ' 살아나요! ' + pic.say);
  }

  const M = G.Jigsaw = Y.make({
    pre: 'jig', base: B.JIG, f0: 0, r0: 7, icon: '🦕', title: '커다란 바닥 그림 맞추기를 해요', play: '그림 맞추기', slot: { jh: [0.9, -2], jy: [0.9, 2] },
    tip: '조각 위로 가서 [✋ 들기] → 틀 안 맞는 자리에 [⬇ 놓기]',
    extras: () => (L ? { rd, t: L.tiles.map(t => [+t.f.toFixed(2), +t.r.toFixed(2), HN[t.h] || 0, t.lk, t.v, t.c]) } : {}),
    begin(ss) { clk = ss.t; setup(ss, 0); if (M.duo()) setTimeout(() => { if (M.busy() && M.duo()) G.toast('🦕 내가 든 조각은 ' + (M.who() === 'jh' ? '파란빛' : '분홍빛') + '이에요! 마지막 두 조각은 하나씩 같이 놓아요'); }, 900); },
    end() { },
    step(dt, ss) {
      clk = ss.t;
      for (const o of [wig, flash]) for (const k in o) { o[k] -= dt; if (o[k] <= 0) delete o[k]; }
      // 형제 상태 맞추기
      if (M.duo() && ss.pd && Array.isArray(ss.pd.t)) {
        const prd = ss.pd.rd | 0;
        if (prd > rd && prd < ROUNDS) { setup(ss, prd); G.toast('🦕 다음 그림이에요! ' + L.C + '×3 조각'); }
        if (prd === rd && ss.pd.t.length === L.n) ss.pd.t.forEach((a, k) => {
          const t = L.tiles[k]; if (!Array.isArray(a)) return;
          const v = a[4] | 0, h = HW[a[2]] || 0, lk = a[3] ? 1 : 0, c = a[5] | 0;
          const differ = h !== t.h || lk !== t.lk || c !== t.c;
          if (!(v > t.v || (v === t.v && differ && (h === 'jh' || (lk && !t.lk))))) return;
          const wasMine = t.h === M.who();
          if (Number.isFinite(+a[0]) && Number.isFinite(+a[1])) { t.f = Math.max(-1, Math.min(16, +a[0])); t.r = Math.max(-8, Math.min(8, +a[1])); }
          t.v = v; t.h = h; t.c = c >= 0 && c < L.n ? c : -1;
          if (lk && !t.lk) { t.lk = 1; lock(ss, t, M.who() === 'jh' ? 'jy' : 'jh'); }
          if (wasMine && t.h !== M.who()) G.toast('✋ ' + Y.josa(M.name(), '이가', '가') + ' 먼저 들었어요! 다른 조각을 들어요');
        });
      }
      // 형제가 나갔으면 들고 있던 조각을 내려놓아요
      if (!M.duo()) for (const t of L.tiles) if (t.h && t.h !== M.who()) { t.h = 0; t.v++; }
      // 내가 든 조각은 나를 따라와요
      const t = held(); if (t) { const p = M.rel(ss.y, P.x, P.z); t.f = p.f; t.r = p.r; }
      // 마당 밖으로 못 나가요
      const p = M.rel(ss.y, P.x, P.z);
      if (p.f < -1.5 || p.f > 16.5 || p.r < -8.6 || p.r > 8.6) { const q = M.at(ss.y, Math.max(-1, Math.min(16, p.f)), Math.max(-8.2, Math.min(8.2, p.r))); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } }
      if (!done && nLock() === L.n) complete(ss);
      if (done) {
        done += dt; alive += dt;
        if (done > 5.5) {
          if (rd + 1 < ROUNDS) { setup(ss, rd + 1); Y.snd('click'); G.toast('🦕 다음 그림! 이번엔 ' + L.C + '×3, 조각이 ' + L.n + '개예요'); }
          else if (!ss.end) { const c = M.at(ss.y, 11.6, 0); G.FX.fireworks(c.x, ss.y.y + 7, c.z, M.duo() ? 8 : 5); G.toast('🏆 그림 ' + ROUNDS + '장 다 맞췄어요! 최고의 퍼즐 박사!'); M.finish(); }
        }
      }
    },
    hud(ss) {
      if (!L) return { big: '', small: '' };
      const pic = PICS[L.pic], t = held();
      if (ss.end) return { big: '🏆 다 맞췄어요!', cls: 'go', small: '그림 ' + ROUNDS + '장 완성' };
      if (done) return { big: '🎉 ' + pic.n + ' 완성!', cls: 'go', small: pic.say };
      return {
        big: t ? '⬇ 틀 칸에 놓아요' : '🧩 ' + nLock() + ' / ' + L.n, cls: t ? 'stop' : '',
        small: (rd + 1) + '판 · ' + pic.n + ' 그림 · ' + (t ? '흐릿한 그림을 보고 맞는 칸을 찾아요' : M.duo() ? '내 조각은 ' + (M.who() === 'jh' ? '파란빛' : '분홍빛') : '조각 위로 가서 들어요'),
        btn: t ? '⬇ 놓기' : '✋ 들기'
      };
    },
    press(ss) { if (!L || done || ss.end) return; if (held()) drop(ss); else pick(ss); },
    draw
  });

  // ---------- 그림 그리기 (캔버스) ----------
  function paint(k, C) {
    const cv = document.createElement('canvas'), Wd = C * 128, H = ROWS * 128; cv.width = Wd; cv.height = H; const g = cv.getContext('2d');
    const X = u => Wd / 2 + (u - 0.5) * H, Yp = v => v * H, R = s => s * H; // 가로는 가운데 기준(4×3 그림도 모양이 안 늘어나요)
    const band = (v, h, c) => { g.fillStyle = c; g.fillRect(0, Yp(v), Wd, R(h)); };
    const circ = (u, v, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(u), Yp(v), R(r), 0, 6.283); g.fill(); };
    const ell = (u, v, rx, ry, c, rot) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(u), Yp(v), R(rx), R(ry), rot || 0, 0, 6.283); g.fill(); };
    const rect = (u, v, w, h, c) => { g.fillStyle = c; g.fillRect(X(u), Yp(v), R(w), R(h)); };
    const sky = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, Wd, H); };
    const cu = 0.5, U = i => -0.4 + i * 0.1; // 가운데 · 띠 무늬 자리(-0.4 ~ 1.4)
    if (k === 'dino') {
      sky('#8fd3ff', '#dff4ff'); circ(0.86, 0.16, 0.09, '#ffd23f');
      band(0.78, 0.3, '#6cc24a'); for (let i = 0; i < 19; i++) circ(U(i), 0.79, 0.04, '#5fb83f');
      ell(0.14, 0.5, 0.05, 0.2, '#8b5a2b', 0); circ(0.11, 0.3, 0.09, '#3f9b3a'); circ(0.18, 0.28, 0.08, '#4ab03a');
      ell(cu - 0.02, 0.6, 0.25, 0.15, '#5cc46a'); // 몸
      g.strokeStyle = '#5cc46a'; g.lineCap = 'round'; g.lineWidth = R(0.09); g.beginPath(); g.moveTo(X(cu + 0.12), Yp(0.55)); g.quadraticCurveTo(X(cu + 0.2), Yp(0.3), X(cu + 0.22), Yp(0.2)); g.stroke(); // 목
      g.beginPath(); g.moveTo(X(cu - 0.2), Yp(0.62)); g.quadraticCurveTo(X(cu - 0.34), Yp(0.6), X(cu - 0.4), Yp(0.72)); g.stroke(); // 꼬리
      ell(cu + 0.25, 0.18, 0.08, 0.05, '#5cc46a'); circ(cu + 0.27, 0.16, 0.015, '#1a1008'); g.strokeStyle = '#2a6a32'; g.lineWidth = R(0.012); g.beginPath(); g.arc(X(cu + 0.28), Yp(0.19), R(0.03), 0.2, 1.4); g.stroke();
      for (const u of [-0.12, -0.02, 0.08, 0.15]) rect(cu + u, 0.68, 0.05, 0.12, '#4aa85a');
      for (const [u, v] of [[-0.1, 0.52], [0, 0.49], [0.08, 0.54], [-0.04, 0.6]]) circ(cu + u, v, 0.025, '#ffd23f');
    } else if (k === 'rocket') {
      sky('#1b2a5e', '#4a3a8a'); for (let i = 0; i < 60; i++) circ(-0.4 + ((i * 37) % 180) / 100, ((i * 53) % 100) / 100, 0.006 + (i % 3) * 0.003, '#fff6c0');
      circ(0.84, 0.18, 0.08, '#fff3b0'); circ(0.86, 0.16, 0.02, '#e8dc90'); circ(0.12, 0.84, 0.12, '#6a7ad8');
      g.fillStyle = '#ff9f1a'; g.beginPath(); g.moveTo(X(cu - 0.06), Yp(0.74)); g.lineTo(X(cu), Yp(0.95)); g.lineTo(X(cu + 0.06), Yp(0.74)); g.fill();
      g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(X(cu - 0.03), Yp(0.74)); g.lineTo(X(cu), Yp(0.86)); g.lineTo(X(cu + 0.03), Yp(0.74)); g.fill();
      ell(cu, 0.48, 0.1, 0.27, '#f4f4f8'); g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(X(cu - 0.085), Yp(0.3)); g.quadraticCurveTo(X(cu), Yp(0.08), X(cu + 0.085), Yp(0.3)); g.fill();
      circ(cu, 0.42, 0.05, '#3b5fbf'); circ(cu, 0.42, 0.035, '#8fd3ff');
      for (const s of [-1, 1]) { g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(X(cu + s * 0.08), Yp(0.58)); g.lineTo(X(cu + s * 0.19), Yp(0.76)); g.lineTo(X(cu + s * 0.07), Yp(0.72)); g.fill(); }
    } else if (k === 'whale') {
      sky('#9fe0ff', '#e8f8ff'); circ(0.15, 0.17, 0.08, '#ffd23f');
      band(0.6, 0.5, '#3a8fd8'); for (let i = 0; i < 19; i++) ell(U(i), 0.6, 0.06, 0.025, '#e8f8ff');
      ell(cu, 0.6, 0.3, 0.17, '#3d6bd1'); ell(cu + 0.02, 0.66, 0.22, 0.09, '#cfe3ff');
      g.fillStyle = '#3d6bd1'; g.beginPath(); g.moveTo(X(cu - 0.26), Yp(0.6)); g.lineTo(X(cu - 0.42), Yp(0.44)); g.lineTo(X(cu - 0.36), Yp(0.6)); g.lineTo(X(cu - 0.44), Yp(0.72)); g.fill();
      circ(cu + 0.17, 0.54, 0.02, '#1a1008'); g.strokeStyle = '#1a1008'; g.lineWidth = R(0.012); g.beginPath(); g.arc(X(cu + 0.18), Yp(0.6), R(0.04), 0.3, 1.6); g.stroke();
      for (const [u, v, r] of [[0.05, 0.3, 0.03], [0, 0.24, 0.035], [0.1, 0.22, 0.03], [0.05, 0.17, 0.03]]) circ(cu + u, v, r, '#bfe8ff');
      circ(cu + 0.16, 0.6, 0.02, '#ff9ab0');
    } else {
      sky('#a6dcff', '#eef8ff'); circ(0.85, 0.15, 0.08, '#ffd23f'); ell(0.25, 0.14, 0.1, 0.04, '#ffffff'); ell(0.32, 0.12, 0.08, 0.04, '#ffffff');
      band(0.8, 0.3, '#6cc24a');
      rect(cu - 0.2, 0.45, 0.4, 0.36, '#fff1d6'); g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(X(cu - 0.25), Yp(0.47)); g.lineTo(X(cu), Yp(0.2)); g.lineTo(X(cu + 0.25), Yp(0.47)); g.fill();
      rect(cu + 0.1, 0.24, 0.06, 0.14, '#b5462f'); circ(cu + 0.13, 0.18, 0.03, '#ddd'); circ(cu + 0.17, 0.12, 0.035, '#eee');
      rect(cu - 0.05, 0.6, 0.1, 0.21, '#8b5a2b'); circ(cu + 0.03, 0.71, 0.01, '#ffd23f');
      for (const s of [-1, 1]) { rect(cu + s * 0.13 - 0.045, 0.53, 0.09, 0.09, '#8fd3ff'); rect(cu + s * 0.13 - 0.004, 0.53, 0.008, 0.09, '#fff'); }
      ell(0.88, 0.68, 0.025, 0.12, '#8b5a2b'); circ(0.88, 0.52, 0.1, '#4ab03a');
      for (let i = 0; i < 6; i++) circ(0.08 + i * 0.05, 0.86, 0.018, ['#ff5a6e', '#ffd23f', '#ff8fc4'][i % 3]);
    }
    g.strokeStyle = 'rgba(59,36,20,.25)'; g.lineWidth = 3;
    for (let c = 1; c < C; c++) { g.beginPath(); g.moveTo(c * 128, 0); g.lineTo(c * 128, H); g.stroke(); }
    for (let r = 1; r < ROWS; r++) { g.beginPath(); g.moveTo(0, r * 128); g.lineTo(Wd, r * 128); g.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; return tx;
  }

  // ---------- 모형: 틀 · 흐릿한 그림 · 조각 12개 · 살아나는 친구 ----------
  const mesh = { pic: null, tex: null, ghost: null, frame: null, tiles: [], figs: {}, tag: null };
  let g = null, curY = null;
  const WOOD = new THREE.MeshLambertMaterial({ color: 0xc8925a }), BLUE = new THREE.MeshLambertMaterial({ color: 0x4aa8ff, emissive: 0x1a4a7a }), PINK = new THREE.MeshLambertMaterial({ color: 0xff8fc4, emissive: 0x7a2a4a }), GOLDM = new THREE.MeshLambertMaterial({ color: 0xffe14d, emissive: 0x7a5a00 });
  function tileGeo(row, col, C) {
    const pg = new THREE.PlaneGeometry(S - 0.16, S - 0.16); pg.rotateX(-Math.PI / 2); pg.translate(0, 0.145, 0);
    const uv = pg.attributes.uv, u0 = col / C, u1 = (col + 1) / C, v0 = 1 - (row + 1) / ROWS, v1 = 1 - row / ROWS;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    return pg;
  }
  const BASE = new THREE.BoxGeometry(S - 0.1, 0.14, S - 0.1); BASE.translate(0, 0.07, 0);
  function build() {
    if (!g) { g = new THREE.Group(); G.scene.add(g); }
    for (const t of mesh.tiles) { g.remove(t.grp); t.top.geometry.dispose(); }
    mesh.tiles = [];
    if (mesh.tex) mesh.tex.dispose(); if (mesh.ghost) { g.remove(mesh.ghost); mesh.ghost.geometry.dispose(); mesh.ghost.material.dispose(); }
    if (mesh.frame) { g.remove(mesh.frame); mesh.frame.geometry.dispose(); }
    const C = L ? L.C : 3, pic = L ? L.pic : 0; mesh.pic = L ? pic + ':' + C : null;
    mesh.tex = paint(PICS[pic].k, C);
    const topM = new THREE.MeshLambertMaterial({ map: mesh.tex });
    mesh.ghost = new THREE.Mesh(new THREE.PlaneGeometry(S * C, S * ROWS), new THREE.MeshBasicMaterial({ map: mesh.tex, transparent: true, opacity: 0.3, depthWrite: false }));
    mesh.ghost.geometry.rotateX(-Math.PI / 2); g.add(mesh.ghost);
    // 틀: 바깥 나무 테두리 + 칸 줄
    const fr = [], wdt = S * C, hgt = S * ROWS, cf = 14.0 - S, B1 = 0x8b5a2b, B2 = 0xffd23f;
    fr.push([wdt + 0.5, 0.3, 0.25, B1, 0, 0.15, -(hgt / 2 + 0.12)], [wdt + 0.5, 0.3, 0.25, B1, 0, 0.15, hgt / 2 + 0.12], [0.25, 0.3, hgt, B1, -(wdt / 2 + 0.12), 0.15, 0], [0.25, 0.3, hgt, B1, wdt / 2 + 0.12, 0.15, 0]);
    for (let c = 1; c < C; c++) fr.push([0.05, 0.04, hgt, B2, -wdt / 2 + c * S, 0.03, 0]);
    for (let r = 1; r < ROWS; r++) fr.push([wdt, 0.04, 0.05, B2, 0, 0.03, -hgt / 2 + r * S]);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fr.push([0.4, 0.45, 0.4, 0xff8fc4, x * (wdt / 2 + 0.12), 0.22, z * (hgt / 2 + 0.12)]);
    mesh.frame = new THREE.Mesh(Y.merge(fr), Y.VC); g.add(mesh.frame); mesh.frame.userData.cf = cf;
    const n = C * ROWS;
    for (let k = 0; k < n; k++) {
      const grp = new THREE.Group(), base = new THREE.Mesh(BASE, WOOD), top = new THREE.Mesh(tileGeo((k / C) | 0, k % C, C), topM);
      grp.add(base, top); g.add(grp); mesh.tiles.push({ grp, base, top });
    }
  }
  function figures() {
    const f = mesh.figs;
    f.dino = new THREE.Mesh(Y.merge([[1.6, 1.1, 2.4, 0x5cc46a, 0, 1.3, 0], [0.7, 1.6, 0.7, 0x5cc46a, 0, 2.3, -1.1], [0.8, 0.6, 1.1, 0x5cc46a, 0, 3.2, -1.5], [0.12, 0.12, 0.05, 0x1a1008, -0.25, 3.35, -2.05], [0.12, 0.12, 0.05, 0x1a1008, 0.25, 3.35, -2.05], [0.5, 0.5, 1.6, 0x5cc46a, 0, 1.2, 1.8], [0.3, 0.3, 0.8, 0x5cc46a, 0, 1.0, 2.8], [0.45, 0.8, 0.45, 0x4aa85a, -0.5, 0.4, -0.7], [0.45, 0.8, 0.45, 0x4aa85a, 0.5, 0.4, -0.7], [0.45, 0.8, 0.45, 0x4aa85a, -0.5, 0.4, 0.7], [0.45, 0.8, 0.45, 0x4aa85a, 0.5, 0.4, 0.7], [0.3, 0.3, 0.3, 0xffd23f, 0, 1.95, -0.4], [0.3, 0.3, 0.3, 0xffd23f, 0, 1.95, 0.3], [0.3, 0.3, 0.3, 0xffd23f, 0, 1.75, 1.0]]), Y.VC);
    f.rocket = new THREE.Mesh(Y.merge([[1.0, 2.6, 1.0, 0xf4f4f8, 0, 1.6, 0], [0.7, 0.6, 0.7, 0xe2453c, 0, 3.2, 0], [0.35, 0.35, 0.35, 0xe2453c, 0, 3.6, 0], [0.5, 0.5, 0.1, 0x8fd3ff, 0, 2.2, -0.52], [0.2, 1.0, 0.8, 0xe2453c, -0.6, 0.6, 0], [0.2, 1.0, 0.8, 0xe2453c, 0.6, 0.6, 0], [0.6, 0.4, 0.6, 0xff9f1a, 0, 0.1, 0]]), Y.VC);
    f.whale = new THREE.Mesh(Y.merge([[1.8, 1.4, 3.0, 0x3d6bd1, 0, 0.8, 0], [1.4, 0.5, 2.4, 0xcfe3ff, 0, 0.25, -0.1], [0.12, 0.12, 0.05, 0x1a1008, -0.6, 1.0, -1.52], [0.12, 0.12, 0.05, 0x1a1008, 0.6, 1.0, -1.52], [0.4, 0.4, 0.8, 0x3d6bd1, 0, 0.9, 1.8], [1.6, 0.2, 0.6, 0x3d6bd1, 0, 1.0, 2.3]]), Y.VC);
    f.house = new THREE.Mesh(Y.merge([[2.4, 1.8, 2.2, 0xfff1d6, 0, 0.9, 0], [2.8, 0.5, 2.6, 0xe2453c, 0, 2.05, 0], [2.0, 0.5, 2.0, 0xe2453c, 0, 2.5, 0], [1.0, 0.4, 1.2, 0xe2453c, 0, 2.9, 0], [0.4, 0.9, 0.4, 0xb5462f, 0.6, 2.8, 0.3], [0.6, 1.1, 0.08, 0x8b5a2b, 0, 0.55, -1.11], [0.5, 0.5, 0.08, 0x8fd3ff, -0.75, 1.1, -1.11], [0.5, 0.5, 0.08, 0x8fd3ff, 0.75, 1.1, -1.11]]), Y.VC);
    for (const k in f) { f[k].visible = false; G.scene.add(f[k]); }
    mesh.tag = Y.tag('짠!', 2); mesh.tag.visible = false; G.scene.add(mesh.tag);
  }
  function hide() { if (g) g.visible = false; for (const k in mesh.figs) mesh.figs[k].visible = false; if (mesh.tag) mesh.tag.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!g || !mesh.tex) build(); if (!mesh.figs.dino) figures();
    g.visible = true; curY = y;
    const on = ss && ss.in && L, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz), C = on ? L.C : 3, cfc = 14.0 - S;
    // 틀 · 흐릿한 그림 (틀 가운데: f = 14 - S, r = 0)
    const fc = M.at(y, cfc, 0);
    mesh.frame.position.set(fc.x, y.y, fc.z); mesh.frame.rotation.y = yaw;
    mesh.ghost.position.set(fc.x, y.y + 0.02, fc.z); mesh.ghost.rotation.y = yaw; mesh.ghost.material.opacity = on ? 0.3 : 0.18;
    for (let k = 0; k < mesh.tiles.length; k++) {
      const m = mesh.tiles[k]; m.grp.visible = !!on && k < L.n; if (!m.grp.visible) continue;
      const t = L.tiles[k]; let x, z, yy = y.y + 0.02, tilt = 0;
      if (t.h === M.who()) { const fw = -Math.sin(P.yaw), fz2 = -Math.cos(P.yaw); x = P.x + fw * 1.5 - fz2 * 0.6; z = P.z + fz2 * 1.5 + fw * 0.6; yy = P.y + 0.85 + Math.sin(time * 4) * 0.04; tilt = 1.0; } // 오른쪽 아래에 작게
      else if (t.h) { const pp = G.Net.peers[t.h]; if (pp && pp.mesh) { x = pp.mesh.position.x; z = pp.mesh.position.z; yy = pp.mesh.position.y + 2.2 + Math.sin(time * 4) * 0.05; } else { const c = M.at(y, t.f, t.r); x = c.x; z = c.z; } }
      else { const c = M.at(y, t.f, t.r); x = c.x; z = c.z; if (t.c >= 0) yy = y.y + 0.05; }
      m.grp.position.set(x, yy, z); m.grp.rotation.set(0, 0, 0);
      if (t.h === M.who()) { m.grp.rotation.y = P.yaw; m.grp.rotateX(tilt); }
      else m.grp.rotation.y = yaw;
      if (wig[k]) m.grp.rotateZ(Math.sin(time * 30) * 0.12 * wig[k]);
      const s = (flash[k] ? 1 + Math.sin((0.8 - flash[k]) * 8) * 0.06 : 1) * (t.h === M.who() ? 0.27 : 1); m.grp.scale.setScalar(s); // 내가 든 조각은 작게(화면을 가리지 않게)
      m.base.material = flash[k] ? GOLDM : t.h === 'jh' ? BLUE : t.h === 'jy' ? PINK : WOOD;
    }
    // 그림이 살아나요
    for (const k in mesh.figs) mesh.figs[k].visible = false; mesh.tag.visible = false;
    if (on && done) {
      const pic = PICS[L.pic], fg = mesh.figs[pic.k], a = alive, base = M.at(y, cfc, 0);
      if (mesh.tag.userData.k !== pic.k) { G.scene.remove(mesh.tag); mesh.tag.material.map.dispose(); mesh.tag.material.dispose(); mesh.tag = Y.tag(pic.say, 2); mesh.tag.userData.k = pic.k; G.scene.add(mesh.tag); }
      fg.visible = a > 0.3 && a < 5.4; mesh.tag.visible = fg.visible && a < 3.2;
      const grow = Math.min(1, (a - 0.3) / 0.5); fg.scale.setScalar(Math.max(0.01, grow) * 1.1); fg.rotation.set(0, yaw + Math.PI, 0);
      let px = base.x, pz = base.z, py = y.y + 0.1;
      if (pic.k === 'dino') { const w = Math.sin(a * 1.6) * 2.4; const q = M.at(y, cfc, w); px = q.x; pz = q.z; fg.rotation.y = yaw + (Math.cos(a * 1.6) > 0 ? -Math.PI / 2 : Math.PI / 2); py += Math.abs(Math.sin(a * 6)) * 0.25; if (Math.sin(a * 6) * Math.sin((a - dt) * 6) < 0 && a > 0.8) { Y.snd('stomp'); G.FX.pop(px, y.y + 0.2, pz, 0xc8a165, 6, 1.6); } }
      else if (pic.k === 'rocket') { const up = Math.max(0, a - 1.2); py += up * up * 2.2; if (a > 1.2 && Math.random() < 0.5) G.FX.pop(px, py, pz, 0xff9f1a, 2, 1.2); if (a > 1.2 && a - dt <= 1.2) Y.snd('boom'); fg.visible = fg.visible && py < y.y + 40; }
      else if (pic.k === 'whale') { const ph = (a % 2.2) / 2.2; py += Math.sin(ph * Math.PI) * 3.2; fg.rotation.x = (ph - 0.5) * 1.2; if (ph < 0.05 && a > 0.5) { Y.snd('splash'); G.FX.pop(px, y.y + 0.3, pz, 0x6ac7ff, 14, 2.6); } }
      else { py += Math.abs(Math.sin(a * 5)) * 0.2; if (Math.random() < dt * 4) G.FX.pop(px + 0.6, py + 3.6, pz, 0xeeeeee, 2, 0.8); if (a > 1 && a - dt <= 1) Y.snd('dingdong'); }
      fg.position.set(px, py, pz); mesh.tag.position.set(px, py + 4.6, pz);
    }
  }
  M._t = { layout, st: () => ({ L, rd, done }), pick: () => pick(M._dbg().ss), drop: () => drop(M._dbg().ss), cellAt };
})(window.G);
