// J-City — 새 놀이 12/20 저녁: 😜 살아나는 커다란 얼굴 (J12/20-8) · 창조
// [도장] → 😜 얼굴 벽 → 시작 블록을 바라보고 [😜 얼굴 꾸미기] → 아래에서 조각을 고르고 얼굴을 톡! 누른 채 끌면 옮겨지고, 얼굴 밖에 놓으면 떼어져요
//   눈·코·입·머리 5가지씩 20개. 틀린 자리는 없어요(이마에 입도 OK!). 네 가지를 다 붙이면 [✨ 살아나라!] → 입은 소리, 코는 재채기, 눈은 표정, 머리는 춤!
// 함께하기(yard.js 틀): 왼쪽·오른쪽 반쪽씩 맡아요(판마다 바뀌어요). 각자 붙인 조각 목록을 보내고, 형제가 붙인 건 뗄 수 없어요. 조각은 블록이 아니라 그림이에요(저장 안 꼬여요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard, $ = id => document.getElementById(id);
  const FF = 8, CY = 4.7, HW = 4.2, HH = 3.7, ZF = 0.75, MAX = 14, K = 0x2b2030, WH = 0xffffff;
  const CAT = [['👀', '눈'], ['👃', '코'], ['👄', '입'], ['💇', '머리']];
  const NM = [['동글눈', '별눈', '졸린 눈', '안경', '왕눈'], ['딸기코', '돼지코', '당근코', '코끼리코', '단추코'], ['활짝 입', '메롱 입', '이빨 입', '뽀뽀 입', '콧수염'], ['뽀글머리', '새싹', '왕관', '리본', '번개머리']];
  const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, i)); // 동그랗게 늘어놓기
  const disc = (r, d, c, z) => [[r * 2, r * 1.0, d, c, 0, 0, z], [r * 1.7, r * 1.45, d, c, 0, 0, z], [r * 1.35, r * 1.75, d, c, 0, 0, z], [r * 0.9, r * 2, d, c, 0, 0, z]];
  // 조각: [가로, 높이, 깊이, 색, x, y, z] — 앞이 +z. 작은 그림(단추)도 이걸로 그려요
  const PC = [[
    () => [...disc(0.72, 0.2, WH, 0.1), ...disc(0.36, 0.1, K, 0.24).map(b => { b[4] += 0.1; b[5] -= 0.06; return b; }), [0.18, 0.18, 0.05, WH, 0.24, 0.12, 0.32]],
    () => [...disc(0.78, 0.16, 0x4a3fb0, 0.08), [0.3, 1.1, 0.12, 0xffe14d, 0, 0, 0.22], [1.1, 0.3, 0.12, 0xffe14d, 0, 0, 0.22], [0.62, 0.62, 0.12, 0xffe14d, 0, 0, 0.22], [0.14, 0.14, 0.05, WH, 0.14, 0.16, 0.3]],
    () => [...disc(0.72, 0.2, WH, 0.1), [0.5, 0.34, 0.1, K, 0, -0.28, 0.24], [1.5, 0.74, 0.16, 0xc99bd8, 0, 0.36, 0.2], [1.5, 0.1, 0.1, 0x8a5aa0, 0, 0, 0.3], [0.1, 0.2, 0.08, K, -0.4, -0.74, 0.2], [0.1, 0.2, 0.08, K, 0, -0.82, 0.2], [0.1, 0.2, 0.08, K, 0.4, -0.74, 0.2]],
    () => [...disc(0.58, 0.14, 0xd8f2ff, 0.08), ...disc(0.24, 0.1, K, 0.2), ...ring(18, 0.76, (x, y) => [0.26, 0.26, 0.2, 0xff5a6e, x, y, 0.16]), [0.6, 0.16, 0.16, 0xff5a6e, 1.02, 0.1, 0.12], [0.6, 0.16, 0.16, 0xff5a6e, -1.02, 0.1, 0.12], [0.1, 0.1, 0.05, WH, 0.1, 0.1, 0.28]],
    () => [...disc(1.15, 0.3, WH, 0.15), ...disc(0.66, 0.12, 0x46b4e8, 0.34), ...disc(0.36, 0.1, K, 0.44), [0.28, 0.28, 0.06, WH, 0.26, 0.28, 0.52], [1.7, 0.2, 0.2, 0x7a4a22, 0, 1.36, 0.2]]
  ], [
    () => [...disc(0.6, 0.5, 0xff4d5e, 0.25), [0.5, 0.5, 0.2, 0xff4d5e, 0, -0.1, 0.5], ...[[-0.3, 0.2], [0.3, 0.2], [0, -0.1], [-0.26, -0.3], [0.26, -0.3], [0, 0.36]].map(([x, y]) => [0.09, 0.12, 0.05, 0xffe9a0, x, y, 0.61]), [0.8, 0.16, 0.4, 0x46b84a, 0, 0.6, 0.3], [0.16, 0.26, 0.2, 0x46b84a, 0, 0.74, 0.3]],
    () => [[1.4, 0.8, 0.5, 0xff8aa6, 0, 0, 0.25], [1.1, 1.05, 0.5, 0xff8aa6, 0, 0, 0.25], [0.22, 0.46, 0.06, 0x9c3a58, -0.28, 0, 0.51], [0.22, 0.46, 0.06, 0x9c3a58, 0.28, 0, 0.51]],
    () => [[0.8, 0.8, 0.4, 0xff8a2e, 0, 0, 0.2], [0.6, 0.6, 0.5, 0xff8a2e, 0, -0.04, 0.6], [0.4, 0.4, 0.5, 0xff9a44, 0, -0.08, 1.0], [0.2, 0.2, 0.4, 0xffa85a, 0, -0.1, 1.35], [0.62, 0.07, 0.3, 0xe0701a, 0, 0.12, 0.7], [0.12, 0.5, 0.12, 0x46b84a, -0.2, 0.6, 0.1], [0.12, 0.6, 0.12, 0x5fd05a, 0.02, 0.66, 0.1], [0.12, 0.5, 0.12, 0x46b84a, 0.24, 0.6, 0.1]],
    () => [[0.9, 0.7, 0.4, 0x9db4cc, 0, 0.2, 0.2], [0.72, 0.6, 0.5, 0x9db4cc, 0, -0.25, 0.35], [0.6, 0.6, 0.45, 0x8da6c0, 0, -0.7, 0.45], [0.56, 0.4, 0.5, 0x9db4cc, 0.14, -1.1, 0.6], [0.56, 0.36, 0.5, 0x8da6c0, 0.4, -1.3, 0.75], [0.36, 0.3, 0.45, 0xffb0c0, 0.7, -1.24, 0.8], [0.74, 0.07, 0.1, 0x7088a4, 0, -0.06, 0.6], [0.62, 0.07, 0.1, 0x7088a4, 0, -0.5, 0.68]],
    () => [...disc(0.62, 0.3, 0x5a8dee, 0.15), ...ring(14, 0.52, (x, y) => [0.18, 0.18, 0.12, 0x3f6fd0, x, y, 0.32]), ...[[-0.16, 0.16], [0.16, 0.16], [-0.16, -0.16], [0.16, -0.16]].map(([x, y]) => [0.14, 0.14, 0.06, 0x1f3a7a, x, y, 0.32])]
  ], [
    () => [[2.1, 0.5, 0.16, 0x8c2038, 0, 0.1, 0.08], [1.8, 0.85, 0.16, 0x8c2038, 0, -0.05, 0.08], [1.3, 1.1, 0.16, 0x8c2038, 0, -0.15, 0.08], [1.8, 0.24, 0.08, WH, 0, 0.22, 0.18], [0.9, 0.36, 0.08, 0xff7a90, 0, -0.46, 0.18], [0.24, 0.24, 0.2, 0xff9aa6, -1.12, 0.34, 0.1], [0.24, 0.24, 0.2, 0xff9aa6, 1.12, 0.34, 0.1]],
    () => [[1.9, 0.22, 0.16, K, 0, 0.2, 0.08], [0.22, 0.3, 0.16, K, -0.95, 0.34, 0.08], [0.22, 0.3, 0.16, K, 0.95, 0.34, 0.08], [0.8, 0.9, 0.2, 0xff5a7a, 0.15, -0.28, 0.2], [0.6, 0.24, 0.2, 0xff5a7a, 0.15, -0.8, 0.2], [0.08, 0.7, 0.05, 0xc92a50, 0.15, -0.24, 0.32]],
    () => [[2.1, 0.95, 0.16, K, 0, 0, 0.08], [1.8, 1.15, 0.16, K, 0, 0, 0.08], ...[-0.75, -0.25, 0.25, 0.75].flatMap(x => [[0.42, 0.38, 0.12, x === 0.25 ? 0xffd23f : WH, x, 0.26, 0.18], [0.42, 0.38, 0.12, WH, x, -0.26, 0.18]])],
    () => [[0.5, 0.4, 0.4, 0xff3d6a, -0.24, 0.24, 0.2], [0.5, 0.4, 0.4, 0xff3d6a, 0.24, 0.24, 0.2], [1.1, 0.34, 0.45, 0xff3d6a, 0, 0, 0.22], [0.8, 0.36, 0.45, 0xff5a82, 0, -0.26, 0.22], [0.36, 0.1, 0.1, 0x9c1a40, 0, 0.0, 0.46]],
    () => [[0.9, 0.36, 0.3, 0x5a3a22, -0.45, 0.16, 0.18], [0.9, 0.36, 0.3, 0x5a3a22, 0.45, 0.16, 0.18], [0.5, 0.3, 0.28, 0x5a3a22, -1.0, 0.02, 0.18], [0.5, 0.3, 0.28, 0x5a3a22, 1.0, 0.02, 0.18], [0.24, 0.34, 0.26, 0x6d4a2c, -1.3, 0.26, 0.18], [0.24, 0.34, 0.26, 0x6d4a2c, 1.3, 0.26, 0.18], [0.8, 0.18, 0.12, 0xc0392b, 0, -0.26, 0.1]]
  ], [
    () => [...ring(9, 0.95, (x, y, i) => [0.85, 0.75, 0.7, i % 2 ? 0x7a4a2a : 0x8f5a36, x * 1.25, y * 0.55, 0.3]), [1.7, 0.9, 0.75, 0x84522f, 0, 0, 0.34]],
    () => [[0.2, 1.1, 0.2, 0x4fa83a, 0, 0.1, 0.2], [0.8, 0.34, 0.26, 0x7be06a, -0.45, 0.75, 0.2], [0.8, 0.34, 0.26, 0x66cf55, 0.45, 0.75, 0.2], [0.5, 0.26, 0.26, 0x7be06a, -0.8, 0.98, 0.2], [0.5, 0.26, 0.26, 0x66cf55, 0.8, 0.98, 0.2], [0.9, 0.24, 0.4, 0x9a6a3c, 0, -0.5, 0.2]],
    () => [[2.1, 0.55, 0.4, 0xffcf2e, 0, -0.3, 0.25], ...[-0.85, 0, 0.85].flatMap((x, i) => [[0.44, 0.5, 0.36, 0xffcf2e, x, 0.15, 0.25], [0.24, 0.36, 0.36, 0xffcf2e, x, 0.5, 0.25], [0.24, 0.24, 0.1, [0x4aa8ff, 0xff4d5e, 0x5fd06a][i], x, -0.28, 0.48]])],
    () => [[0.8, 1.0, 0.36, 0xff5fa0, -0.7, 0, 0.22], [0.8, 1.0, 0.36, 0xff5fa0, 0.7, 0, 0.22], [0.4, 1.3, 0.3, 0xff7fb8, -1.1, 0, 0.22], [0.4, 1.3, 0.3, 0xff7fb8, 1.1, 0, 0.22], [0.5, 0.5, 0.5, 0xffe14d, 0, 0, 0.3], ...[[-0.8, 0.25], [0.8, 0.25], [-0.75, -0.25], [0.75, -0.25]].map(([x, y]) => [0.18, 0.18, 0.06, WH, x, y, 0.42])],
    () => [[2.3, 0.45, 0.5, 0xffe14d, 0, -0.4, 0.25], ...[-0.95, -0.48, 0, 0.48, 0.95].flatMap((x, i) => { const h = 1 + (i % 2 ? 0.5 : 0.15) + (i === 2 ? 0.4 : 0); return [[0.42, h * 0.6, 0.42, 0xffe14d, x, -0.1 + h * 0.2, 0.25], [0.24, h * 0.5, 0.34, 0xffb52e, x + (i - 2) * 0.06, 0.05 + h * 0.55, 0.25]]; })]
  ]];
  let mine = [], their = [], sel = [0, 0], cat = 0, drag = null, alive = 0, hist = '', inView = false, time = 0, pv = 0, geos = null, g = null, head = null, ims = {}, holder = [], half = null, talk = '', talkAt = 0, VM = null, side = 0, inBar = false;
  const clean = l => (Array.isArray(l) ? l.slice(0, MAX).map(a => (Array.isArray(a) ? a.map(Number) : [])).filter(a => a.length === 4 && a.every(Number.isFinite) && a[0] >= 0 && a[0] < 4 && a[1] >= 0 && a[1] < 5).map(a => [a[0] | 0, a[1] | 0, Math.max(-HW * 10, Math.min(HW * 10, a[2] | 0)), Math.max(-HH * 10, Math.min(HH * 10 + 6, a[3] | 0))]) : []);
  const all = () => mine.concat(their);
  const need = () => { const a = all(); return CAT.map((_, i) => i).filter(i => !a.some(p => p[0] === i)); };
  const mySide = id => { const s = Y.rnd(id, 5) < 0.5 ? 1 : -1; return M.who() === 'jy' ? -s : s; }; // -1 왼쪽 · 1 오른쪽
  function ride() { P.vy = 0; P.ground = true; } ride.yard = 1;
  const M = G.Face = Y.make({
    pre: 'fac', base: B.FACE, f0: 0, r0: 4, icon: '😜', title: '커다란 얼굴을 꾸며요', play: '얼굴 꾸미기', slot: { jh: [6.2, -5.6], jy: [6.2, 5.6] },
    tip: '조각을 고르고 얼굴을 톡!',
    extras: () => ({ l: mine, a: alive ? 1 : 0 }),
    begin(ss) { mine = []; their = []; cat = 0; sel = [0, 0]; drag = null; alive = 0; talk = ''; side = 0; P.zipRide = ride; document.body.classList.add('facing'); bar(); if ($('faceBox')) $('faceBox').hidden = false; },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } inView = false; drag = null; document.body.classList.remove('facing', 'facealive'); if ($('faceBox')) $('faceBox').hidden = true; },
    step(dt, ss) {
      const duo = M.duo(); if (duo) { const l = clean(ss.pd.l), s = JSON.stringify(l); if (s !== hist) { if (l.length > their.length) Y.snd('pop'); hist = s; their = l; } if (ss.pd.a && !alive) wake(ss); }
      const ns = duo ? mySide(ss.id) : 0; if (ns !== side) { side = ns; if (side) G.toast('🤝 나는 ' + (side < 0 ? '왼쪽' : '오른쪽') + ' 반쪽! ' + Y.josa(M.name(), '은', '는') + ' ' + (side < 0 ? '오른쪽' : '왼쪽')); }
      const [fx, fz] = Y.DIRS[ss.y.d]; P.yaw = Math.atan2(-fx, -fz); P.pitch = 0;
      if (!alive || ss.end) return;
      const was = alive; alive += dt; const at = t => was < t && alive >= t, c = M.at(ss.y, FF - 1, 0), a = all(), pick = k => { const q = a.filter(p => p[0] === k); return q.length ? q[q.length - 1][1] : 0; };
      const mo = pick(2), no = pick(1), ey = pick(0), ha = pick(3);
      if (at(0.9)) { say(['으하하하!', '메롱~ 뿌에엥!', '이히히힝!', '쪽! 쪽!', '에헴, 에헴!'][mo]); Y.snd(['yay', 'boing', 'dingdong', 'stk', 'woof'][mo]); } if (at(1.7)) Y.snd(['peep', 'boing', 'woof', 'stk', 'woof'][mo]);
      if (at(3.0)) { say(['눈이 데굴데굴~', '눈이 반짝반짝!', '꾸벅… 앗, 안 졸았어!', '안경이 들썩들썩', '눈이 왕~ 커졌다!'][ey]); Y.snd(['roll', 'gem', 'quiz', 'click', 'magic'][ey], ey ? false : 0.6); }
      if (at(4.7)) { say('에… 에에…'); Y.snd('heave'); } if (at(5.7)) { say(['에취! 딸기향~', '꿀꿀 에취!', '에취! 당근 슝~', '뿌우우~ 에취!', '에취! 단추 빙글'][no]); Y.snd('boom'); Y.snd('splash'); for (let i = 0; i < 5; i++) G.FX.pop(c.x, ss.y.y + CY - 0.5 + i * 0.3, c.z, [0xff8aa6, 0xffb0c0, 0xff8a2e, 0x9fe4ff, 0xbfd4ff][no], 12, 5); }
      if (at(7.2)) { say(['뽀글뽀글 춤!', '새싹이 쑥쑥!', '왕관이 빙글빙글!', '리본이 팔랑팔랑!', '머리가 찌릿찌릿!'][ha]); Y.snd(['boing', 'lift', 'hill', 'peep', 'magic'][ha], 1); } if (alive > 7.2 && alive < 9.4 && ((alive * 3 | 0) !== (was * 3 | 0))) Y.snd('note', [0, 2, 4, 2, 4, 6, 4][(alive * 3 | 0) % 7]);
      if (at(9.6)) { Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 8, c.z, M.duo() ? 8 : 5); G.toast(M.duo() ? '🎉 둘이 만든 얼굴: "나를 만들어 줘서 고마워!"' : '🎉 얼굴: "나를 만들어 줘서 고마워!"'); M.finish(); }
    },
    hud(ss) {
      if (ss.end) return { big: '😜 고마워!', cls: 'go', small: '' }; if (alive) return { big: talk && alive - talkAt < 1.9 ? talk : '', cls: 'go', small: '' };
      const n = need(); return { big: '', small: n.length ? (side ? (side < 0 ? '⬅ 왼쪽 ' : '➡ 오른쪽 ') : '') + CAT[n[0]][0] + ' ' + CAT[n[0]][1] + ' 붙여 볼까요?' : '더 꾸며도 되고, 깨워도 돼요!', btn: n.length ? '' : '✨ 살아나라!' };
    },
    press(ss) { if (!alive && !need().length) wake(ss); },
    draw
  });
  function wake(ss) { alive = 0.001; drag = null; Y.snd('magic', 2); const c = M.at(ss.y, FF - 1, 0); for (let i = 0; i < 6; i++) G.FX.pop(c.x, ss.y.y + 2 + i, c.z, i % 2 ? 0xffe14d : 0xff8fb5, 10, 4); M.send(); }
  const say = t => { talk = t; talkAt = alive; }; // 얼굴이 하는 말은 위쪽 큰 글자로

  // ---------- 아래 단추: 큰 그림 (조각을 앞에서 본 모습 그대로 그려요) ----------
  const thumbs = {};
  function thumb(c, k) {
    const id = c + '-' + k; if (thumbs[id]) return thumbs[id]; const b = PC[c][k]().slice().sort((p, q) => (p[6] + p[2] / 2) - (q[6] + q[2] / 2)), x0 = Math.min(...b.map(q => q[4] - q[0] / 2)), x1 = Math.max(...b.map(q => q[4] + q[0] / 2)), y0 = Math.min(...b.map(q => q[5] - q[1] / 2)), y1 = Math.max(...b.map(q => q[5] + q[1] / 2));
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'), s = 84 / Math.max(x1 - x0, y1 - y0);
    for (const q of b) { x.fillStyle = '#' + q[3].toString(16).padStart(6, '0'); x.fillRect(48 + (q[4] - q[0] / 2 - (x0 + x1) / 2) * s, 48 - (q[5] + q[1] / 2 - (y0 + y1) / 2) * s, q[0] * s + 0.6, q[1] * s + 0.6); }
    return (thumbs[id] = cv.toDataURL());
  }
  function bar() {
    const t = $('faceTabs'), k = $('faceKinds'); if (!t) return; inBar = true;
    t.innerHTML = CAT.map((c, i) => `<button data-c="${i}" class="${i === cat ? 'on' : ''}" aria-label="${c[1]}">${c[0]}</button>`).join('');
    k.innerHTML = NM[cat].map((n, i) => `<button data-k="${i}" class="${sel[0] === cat && sel[1] === i ? 'on' : ''}" aria-label="${n}"><img alt="" src="${thumb(cat, i)}"></button>`).join('');
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), inv = new THREE.Vector3(), dir = new THREE.Vector3();
  function hitAt(e) { // 화면에서 누른 자리 → 얼굴 위 자리 (u 오른쪽, v 위)
    if (!head || !G.cam) return null; const r = $('faceBox').getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, G.cam); head.updateWorldMatrix(true, false); const o = inv.copy(ray.ray.origin); head.worldToLocal(o); dir.copy(ray.ray.origin).add(ray.ray.direction); head.worldToLocal(dir); dir.sub(o); if (Math.abs(dir.z) < 1e-4) return null; const q = (ZF - o.z) / dir.z; return q > 0 ? { u: o.x + dir.x * q, v: o.y + dir.y * q } : null;
  }
  const onFace = h => Math.abs(h.u) < HW + 0.5 && h.v > -HH - 0.4 && h.v < HH + 1.4;
  const fit = h => { let u = Math.max(-HW + 0.2, Math.min(HW - 0.2, h.u)); if (side < 0) u = Math.min(-0.15, u); if (side > 0) u = Math.max(0.15, u); return [Math.round(u * 10), Math.round(Math.max(-HH + 0.3, Math.min(HH + 0.5, h.v)) * 10)]; };
  function down(e) {
    const ss = M._dbg().ss; if (!ss || !ss.in || alive || ss.end) return; const h = hitAt(e); if (!h || !onFace(h)) return;
    let b = -1, bd = 0.85; mine.forEach((p, i) => { const d = Math.hypot(p[2] / 10 - h.u, p[3] / 10 - h.v); if (d < bd) { bd = d; b = i; } });
    if (b >= 0) { const p = mine.splice(b, 1)[0]; mine.push(p); drag = { p, out: false }; Y.snd('click'); return; } // 내 조각 집기
    if (side && h.u * side < -0.6) { G.toastOnce('fcside', '🤝 거기는 ' + M.name() + ' 반쪽이에요! 나는 ' + (side < 0 ? '왼쪽' : '오른쪽'), 2); return; }
    if (mine.length >= MAX) { G.toastOnce('fcfull', '😜 조각이 가득! 얼굴 밖으로 끌면 떼어져요', 3); return; }
    const p = [sel[0], sel[1], ...fit(h)]; mine.push(p); drag = { p, out: false, nu: 1 }; pv = 1; Y.snd('splat');
  }
  function move(e) { if (!drag) return; const h = hitAt(e); if (!h) return; drag.out = !onFace(h); const f = fit(h); drag.p[2] = f[0]; drag.p[3] = f[1]; }
  function up() {
    if (!drag) return; if (drag.out) { const i = mine.indexOf(drag.p); if (i >= 0) mine.splice(i, 1); Y.snd('whoosh'); } else Y.snd('stk'); const nu = drag.nu && !drag.out, c = drag.p[0]; drag = null; M.send();
    const n = need(); if (nu && n.length && c === cat && (c || mine.filter(p => !p[0]).length >= (side ? 1 : 2))) { cat = n[0]; sel = [cat, 0]; bar(); } else if (nu && !n.length) G.toastOnce('fcok', '✨ 다 있어요! [✨ 살아나라!]를 누르면 얼굴이 깨어나요', 30);
  }
  if ($('faceBox')) {
    const bx = $('faceBox'), pad = $('facePad'); let id = null;
    pad.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; try { pad.setPointerCapture(id); } catch (x) { } down(e); });
    pad.addEventListener('pointermove', e => { e.stopPropagation(); if (e.pointerId === id) move(e); });
    for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { e.stopPropagation(); if (e.pointerId === id) { id = null; up(); } });
    $('faceBar').addEventListener('pointerdown', e => e.stopPropagation());
    $('faceBar').addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { cat = +b.dataset.c; if (sel[0] !== cat) sel = [cat, 0]; } else sel = [cat, +b.dataset.k]; Y.snd('click'); bar(); });
  }

  // ---------- 모형: 커다란 얼굴 ----------
  let pool = [], lids = [];
  function model() {
    g = new THREE.Group(); G.scene.add(g); head = new THREE.Group(); g.add(head); geos = PC.map(c => c.map(f => Y.merge(f()))); VM = Y.VC.clone(); VM.color.setScalar(1.32); // 얼굴이 환하게
    const C = 0xffd9a8, D = 0xf2bd84, q = []; // 네 귀가 둥근 네모 얼굴 + 귀 + 볼
    [[HW * 2, HH * 1.5], [HW * 1.88, HH * 1.72], [HW * 1.7, HH * 1.88], [HW * 1.45, HH * 2]].forEach(([w, h], i) => { q.push([w, h, 1.3 + i * 0.01, C, 0, 0, 0]); q.push([w - 0.2, h - 0.2, 1.1, D, 0, -0.12, -0.25]); });
    q.push([0.8, 1.5, 0.7, D, -HW - 0.25, 0, -0.05], [0.8, 1.5, 0.7, D, HW + 0.25, 0, -0.05], [0.4, 0.9, 0.2, 0xe89a78, -HW - 0.3, 0, 0.28], [0.4, 0.9, 0.2, 0xe89a78, HW + 0.3, 0, 0.28], [1.2, 0.7, 0.06, 0xffb3a0, -2.75, -1.2, 0.69], [1.2, 0.7, 0.06, 0xffb3a0, 2.75, -1.2, 0.69], [2.6, 0.9, 1.0, D, 0, -HH - 0.3, -0.1]);
    head.add(new THREE.Mesh(Y.merge(q), VM));
    for (let i = 0; i < MAX * 2; i++) { const m = new THREE.Mesh(geos[0][0], VM); m.visible = false; head.add(m); pool.push(m); }
    half = new THREE.Mesh(Y.merge(Array.from({ length: 9 }, (_, i) => [0.07, 0.42, 0.03, 0xffffff, 0, -3.2 + i * 0.8, 0.7])), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); head.add(half);
  }
  const SMP = [[0, 0, -15, 8], [0, 0, 15, 8], [1, 0, 0, -4], [2, 0, 0, -20], [3, 1, 0, 38]];
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (g) g.visible = false; return; }
    if (!g) model(); g.visible = true; const on = ss && ss.in, c = M.at(y, FF, 0), [fx, fz] = Y.DIRS[y.d]; g.position.set(c.x, y.y, c.z); g.rotation.y = Math.atan2(fx, fz) + Math.PI;
    const l = on ? all() : ss ? clean(ss.pd.l) : SMP, E = on ? alive : ss && ss.pd.a ? 1 + time % 8 : 0, party = on && ss.end, dance = (E > 7.2 && !party) || party, sn = E > 4.7 && E < 5.7 ? (E - 4.7) : 0, blow = E >= 5.7 && E < 6.5 ? 1 - (E - 5.7) / 0.8 : 0, laugh = E > 0.9 && E < 2.9;
    head.position.set(dance ? Math.sin(time * 6) * 0.35 : 0, CY + (dance ? Math.abs(Math.sin(time * 6)) * 0.45 : laugh ? Math.abs(Math.sin(time * 14)) * 0.12 : Math.sin(time * 1.6) * 0.03), -sn * 0.8 + blow * 1.3);
    head.rotation.set(-sn * 0.22 + blow * 0.35, dance ? Math.sin(time * 3) * 0.16 : 0, dance ? Math.sin(time * 6) * 0.08 : laugh ? Math.sin(time * 12) * 0.03 : 0); const pop = E > 0 && E < 0.6 ? Math.sin(E / 0.6 * Math.PI) * 0.12 : 0; head.scale.set(1 + pop + sn * 0.05, 1 + pop - blow * 0.08, 1);
    half.visible = !!(on && side && !alive);
    pool.forEach((m, i) => {
      const p = l[i]; m.visible = !!p; if (!p) return; const [k, n] = p; m.geometry = geos[k][n]; let x = p[2] / 10, yy = p[3] / 10, z = ZF - 0.1 + i * 0.012, s = 1, sx = 1, sy = 1, rz = 0; const dg = drag && drag.p === p; // 겹쳐도 깜빡이지 않게 조금씩 앞으로
      if (dg) { s = 1.15; z += 0.4; if (drag.out) { s = 0.7; rz = Math.sin(time * 20) * 0.2; } }
      if (E) {
        const t = time + i * 0.4;
        if (k === 0) { if (n === 0) rz = E > 3 && E < 4.6 ? t * 9 : Math.sin(t * 2) * 0.4; else if (n === 1) { rz = t * 2; s = 1 + Math.sin(t * 8) * 0.12; } else if (n === 2) sy = 0.75 + Math.sin(t * 2.4) * 0.25; else if (n === 3) yy += Math.abs(Math.sin(t * 5)) * 0.2; else s = E > 3 && E < 4.6 ? 1 + Math.sin((E - 3) / 1.6 * Math.PI) * 0.4 : 1 + Math.sin(t * 3) * 0.05; if (sn || blow) sy *= 0.25; }
        else if (k === 1) { s = 1 + sn * 0.6 + blow * 0.35; rz = sn ? Math.sin(time * 36) * 0.08 : n === 3 ? Math.sin(t * 4) * 0.18 : n === 4 && blow ? time * 20 : 0; z += blow * (n === 2 ? 2.4 : 0.5); }
        else if (k === 2) { const q = laugh ? Math.abs(Math.sin(time * 12)) : blow ? 1 : Math.abs(Math.sin(t * 3)) * 0.3; sy = 0.75 + q * 0.6; if (n === 3) s = 0.85 + q * 0.4; if (n === 4) rz = Math.sin(t * 8) * 0.14; }
        else { const w = dance ? 1 : 0.25; if (n === 0) s = 1 + Math.sin(t * 9) * 0.12 * w; else if (n === 1) { sy = 1 + Math.abs(Math.sin(t * 4)) * 0.6 * w; } else if (n === 2) { yy += Math.abs(Math.sin(t * 6)) * 0.7 * w; sx = dance ? Math.cos(t * 5) : 1; if (Math.abs(sx) < 0.1) sx = 0.1; } else if (n === 3) { sx = 1 + Math.sin(t * 10) * 0.28 * w; rz = Math.sin(t * 5) * 0.2 * w; } else { x += Math.sin(t * 50) * 0.06 * w; sy = 1 + Math.sin(t * 12) * 0.18 * w; } }
      }
      m.position.set(x, yy, z); m.rotation.z = rz; m.scale.set(s * sx, s * sy, s);
    });
    if ($('faceBox') && on) document.body.classList.toggle('facealive', !!alive);
  }
  M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity()); if (!inView) return false;
    const t = cam.aspect < 1 ? 1.5 : 1, a = M.at(ss.y, FF - 9.6 * t, 0), b = M.at(ss.y, FF, 0), dn = alive ? 0 : 1; cam.position.set(a.x, ss.y.y + CY, a.z); cam.up.set(0, 1, 0); cam.lookAt(b.x, ss.y.y + CY - dn * (cam.aspect < 1 ? 1.2 : 0.95), b.z); cam.updateMatrixWorld(); return true;
  };
  Y.views.push(M);
  M._t = { PC, NM, st: () => ({ mine, their, side, alive, need: need(), cat, sel }), add: (c, k, u, v) => { mine.push([c, k, u, v]); M.send(); }, wake: () => wake(M._dbg().ss) };
})(window.G);
