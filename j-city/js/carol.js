// J-City — 새 놀이 12/22 저녁: 🥁 둘이 캐럴 연주회 (J12/22-5) · 창조
// [도장] → 🥁 연주회 무대 → 시작 블록을 바라보고 [🥁 캐럴 연주회] → 3·2·1 뒤에 징글벨이 시작돼요
//   오른쪽 악보 판에 음표가 위에서 내려와요. 노란 선에 닿을 때 [톡!](단추나 악보 판을 톡, PC는 스페이스)
//   둘이면 줄이 두 개: 진혁이는 🥁 북 줄, 진율이는 🔔 방울(가락) 줄. 내 줄만 치고, 형제 줄은 흐리게 보이며 내 화면에서 살짝 저절로 울려요
//   혼자면 줄 하나(방울 가락), 북은 저절로 둥둥. 점수·순위 없음 — 놓친 음표는 그냥 지나가요. 끝나면 "멋진 연주!" + 주민들이 춤춰요
// 함께하기(yard.js 틀): 곡 시각(ss.t)만 맞추면 두 화면의 음표가 똑같이 내려와요. 맞힌 수만 보내서 끝날 때 합쳐 보여 줘요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard, $ = id => document.getElementById(id);
  const BEAT = 0.72, LEAD = 3, WIN = 0.3, SPEED = 82;
  // 징글벨 후렴(1857년 노래) — 음 번호: 0 도 · 1 레 · 2 미 · 3 파 · 4 솔. 모두 한 박 이상 떨어져 있어요(아이 손이 따라가게)
  const MT = [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30];
  const MP = [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 2, 1, 4];
  const NOTES = [];
  for (let rep = 0; rep < 2; rep++) {
    MT.forEach((b, i) => NOTES.push({ lane: 1, t: LEAD + (rep * 32 + b) * BEAT, p: MP[i] }));
    for (let b = 0; b < 32; b += 2) NOTES.push({ lane: 0, t: LEAD + (rep * 32 + b) * BEAT, p: -1 });
  }
  NOTES.push({ lane: 1, t: LEAD + 64 * BEAT, p: 0, last: 1 }, { lane: 0, t: LEAD + 64 * BEAT, p: -1, last: 1 });
  NOTES.sort((a, b) => a.t - b.t); NOTES.forEach((n, i) => { n.i = i; });
  const SONG_END = LEAD + 64 * BEAT + 1.6;
  let hit = {}, auto = {}, flash = 0, flashLane = 0, myN = 0, fin = 0, time = 0, pulse = [0, 0], lastPH = 0, miss = 0;
  const myLane = () => (M.duo() ? (M.who() === 'jh' ? 0 : 1) : 1);
  const mine = n => (M.duo() ? n.lane === myLane() : true);
  const total = ss => myN + (M.duo() && ss.pd ? Math.max(0, ss.pd.n | 0) : 0);
  function ring(n, soft) {
    const v = soft ? 0.35 : 1;
    if (n.lane === 0) { Y.snd('drum'); pulse[0] = 0.35; }
    else { const s = G.Snd || {}; s.note && s.note(n.p, v); s.ding && s.ding(n.p, v * 0.6); pulse[1] = 0.35; }
  }
  function tap(ss) {
    if (fin) return;
    const u = ss.t; let best = null, bd = WIN;
    for (const n of NOTES) { if (hit[n.i] || !mine(n)) continue; if (!M.duo() && n.lane === 0) continue; const d = Math.abs(n.t - u); if (d < bd) { bd = d; best = n; } }
    if (!best) { miss++; if (miss >= 3) G.toastOnce('crlhelp', '🎵 음표가 노란 선에 닿을 때 톡! 천천히 해도 돼요', 10); Y.snd('tink'); return; }
    miss = 0; hit[best.i] = 1; myN++; flash = 0.25; flashLane = best.lane; ring(best);
  }
  const M = G.Carol = Y.make({
    pre: 'crl', base: B.CAROL, f0: 0, r0: 6, icon: '🥁', title: '캐럴 연주회를 열어요', play: '캐럴 연주회', slot: { jh: [3, -1.6], jy: [3, 1.6] },
    tip: '음표가 노란 선에 닿을 때 [톡!] — 징글벨을 같이 연주해요',
    extras: () => ({ n: myN }),
    begin(ss) { hit = {}; auto = {}; myN = 0; fin = 0; miss = 0; flash = 0; pulse = [0, 0]; lastPH = 0; cv(true); },
    end() { cv(false); },
    step(dt, ss) {
      flash = Math.max(0, flash - dt); pulse[0] = Math.max(0, pulse[0] - dt); pulse[1] = Math.max(0, pulse[1] - dt);
      const u = ss.t;
      for (const n of NOTES) {
        if (n.t > u + 0.05) break;
        if (hit[n.i] || auto[n.i]) continue;
        if (!M.duo() && n.lane === 0 && u - n.t >= 0) { auto[n.i] = 1; ring(n, true); continue; } // 혼자면 북은 저절로
        if (M.duo() && !mine(n) && u - n.t >= 0) { auto[n.i] = 1; ring(n, true); continue; } // 형제 줄은 내 화면에서 살짝
        if (u - n.t > WIN) auto[n.i] = 1; // 놓친 음표는 그냥 지나가요
      }
      if (M.duo() && ss.pd && (ss.pd.n | 0) > lastPH) { lastPH = ss.pd.n | 0; pulse[myLane() ? 0 : 1] = 0.3; }
      if (!fin && u > SONG_END) {
        fin = 0.001; const c = M.at(ss.y, 8, 0); Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(c.x, ss.y.y + 6, c.z, M.duo() ? 8 : 5);
        G.toast('🎉 멋진 연주! ' + (M.duo() ? '둘이 합쳐 ' : '') + '음표 ' + total(ss) + '개를 울렸어요 — 모두 춤춰요!'); M.finish();
      }
      if (fin) fin += dt;
      // 마당 밖으로 못 나가요
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > 6.5 || q.r < -6.6 || q.r > 6.6) { const o = M.at(ss.y, Math.max(-1, Math.min(6, q.f)), Math.max(-6.2, Math.min(6.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
      paint(ss);
    },
    hud(ss) {
      const u = ss.t, lane = myLane();
      if (ss.end || fin) return { big: '🎉 멋진 연주!', cls: 'go', small: (M.duo() ? '둘이 합쳐 ' : '') + '음표 ' + total(ss) + '개 · 모두 춤춰요~' };
      if (u < LEAD) return { big: String(Math.ceil(LEAD - u)), cls: 'go', small: M.duo() ? (lane ? '🔔 나는 방울(가락) 줄!' : '🥁 나는 북 줄!') : '🔔 방울로 가락을 쳐요 · 북은 저절로 둥둥', btn: lane ? '🔔 딸랑!' : '🥁 둥!' };
      return { big: '🎄 징글벨', cls: '', small: (M.duo() ? (lane ? '🔔 방울 줄 · ' : '🥁 북 줄 · ') : '') + '노란 선에 닿을 때 톡!', btn: lane ? '🔔 딸랑!' : '🥁 둥!' };
    },
    press(ss) { tap(ss); },
    draw
  });

  // ---------- 악보 판 (오른쪽 2D 그림) ----------
  let cvs = null, ctx = null;
  function cv(on) {
    if (on && !cvs) {
      cvs = document.createElement('canvas'); cvs.id = 'carolCv'; cvs.width = 240; cvs.height = 300;
      cvs.style.cssText = 'position:fixed;right:calc(170px + env(safe-area-inset-right));top:50%;transform:translateY(-50%);width:min(150px,28vw);height:auto;aspect-ratio:240/300;z-index:4;border-radius:18px;box-shadow:0 4px 0 #9a6a3c;touch-action:none';
      cvs.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const ss = M._dbg().ss; if (ss && ss.in) tap(ss); });
      cvs.addEventListener('click', e => e.stopPropagation());
      document.body.appendChild(cvs); ctx = cvs.getContext('2d');
    }
    if (cvs) cvs.hidden = !on;
  }
  const NAMES = ['도', '레', '미', '파', '솔'], NC = ['#ff5a4a', '#ff9a3c', '#ffd23f', '#5cc46a', '#4aa8ff'];
  function paint(ss) {
    if (!ctx || cvs.hidden) return;
    const g = ctx, W = 240, H = 300, line = 250, u = ss.t, duo = M.duo(), lanes = duo ? 2 : 1, lw = W / lanes;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(30,60,40,0.82)'; g.fillRect(0, 0, W, H);
    for (let l = 0; l < lanes; l++) {
      const laneId = duo ? l : 1, me = !duo || laneId === myLane(), x0 = l * lw;
      g.fillStyle = me ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.18)'; g.fillRect(x0 + 4, 4, lw - 8, H - 8);
      g.font = '24px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = me ? 1 : 0.45;
      g.fillText(laneId ? '🔔' : '🥁', x0 + lw / 2, H - 22);
      g.globalAlpha = 1;
    }
    // 노란 선
    g.fillStyle = flash > 0 ? '#fff6a0' : '#ffd23f'; g.fillRect(6, line - 3, W - 12, 6);
    for (const n of NOTES) {
      const dy = (n.t - u) * SPEED; if (dy > line + 20) break; if (dy < -30) continue;
      if (hit[n.i]) continue;
      if (!duo && n.lane === 0) continue;
      const l = duo ? n.lane : 0, me = mine(n), x = l * lw + lw / 2, y = line - dy, r = n.last ? 22 : 17;
      g.globalAlpha = me ? (dy < -WIN * SPEED ? 0.3 : 1) : 0.4;
      g.beginPath(); g.arc(x, y, r, 0, 6.283);
      g.fillStyle = n.lane === 0 ? '#c8925a' : NC[n.p] || '#ffd23f'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      g.fillStyle = '#3b2414'; g.font = (n.lane === 0 ? '16px' : '15px') + ' Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n.lane === 0 ? '둥' : NAMES[n.p] || '', x, y + 1);
    }
    g.globalAlpha = 1;
    if (flash > 0) { const l = duo ? flashLane : 0; g.fillStyle = 'rgba(255,240,120,' + (flash * 2.4).toFixed(2) + ')'; g.beginPath(); g.arc(l * lw + lw / 2, line, 30 + (0.25 - flash) * 60, 0, 6.283); g.fill(); }
    if (u < LEAD) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '64px Jua, sans-serif'; g.textAlign = 'center'; g.fillText(String(Math.ceil(LEAD - u)), W / 2, H / 2 - 20); }
  }

  // ---------- 모형: 무대 · 큰 북 · 금 방울 · 구경하는 주민들 ----------
  let stage = null, drum = null, bell = null, crowd = [], tree = null, made = false;
  const SEATS = [[4, -5.4], [6, -5.6], [8, -5.2], [4, 5.4], [6, 5.6], [8, 5.2]];
  function model() {
    made = true;
    const L = [[5, 0.4, 9, 0xb07a44, 0, 0.2, 0]];
    for (let i = -4; i <= 4; i += 2) L.push([0.12, 0.42, 9, 0x8b5a2b, 0, 0.2, 0], [5.02, 0.42, 0.1, 0x8b5a2b, 0, 0.2, i]);
    L.push([0.3, 3.4, 0.3, 0xe2453c, 2.3, 1.9, -4.3], [0.3, 3.4, 0.3, 0xe2453c, 2.3, 1.9, 4.3], [0.4, 0.5, 9, 0xe2453c, 2.3, 3.6, 0]);
    for (let i = -4; i <= 4; i++) L.push([0.18, 0.22, 0.18, [0xff5a4a, 0xffd23f, 0x5cc46a, 0x4aa8ff][(i + 8) % 4], 2.1, 3.25, i]);
    stage = new THREE.Mesh(Y.merge(L), Y.VC); G.scene.add(stage);
    const dg = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.3, 20), new THREE.MeshLambertMaterial({ color: 0xe2453c }));
    body.position.y = 0.65; const top = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.08, 20), new THREE.MeshLambertMaterial({ color: 0xfff4dc })); top.position.y = 1.32;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 20), new THREE.MeshLambertMaterial({ color: 0xffd23f })); band.position.y = 0.1;
    const band2 = band.clone(); band2.position.y = 1.22;
    const sticks = new THREE.Mesh(Y.merge([[0.08, 0.08, 1.1, 0x8b5a2b, -0.3, 1.6, 0.3], [0.08, 0.08, 1.1, 0x8b5a2b, 0.3, 1.6, 0.3], [0.18, 0.18, 0.18, 0xfff4dc, -0.3, 1.6, -0.25], [0.18, 0.18, 0.18, 0xfff4dc, 0.3, 1.6, -0.25]]), Y.VC);
    dg.add(body, top, band, band2, sticks); drum = dg; G.scene.add(dg);
    const bg = new THREE.Group(), gold = new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x5a3a00 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.85, 1.1, 18, 1, true), gold); cup.material.side = THREE.DoubleSide; cup.position.y = 1.6;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10, 0, 6.283, 0, 1.6), gold); cap.position.y = 2.1;
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshLambertMaterial({ color: 0xb8860b })); clap.position.y = 1.05;
    const post = new THREE.Mesh(Y.merge([[0.16, 2.6, 0.16, 0x8b5a2b, 0, 1.3, 0.95], [0.16, 0.16, 1.0, 0x8b5a2b, 0, 2.55, 0.5], [0.9, 0.15, 0.9, 0x6a4424, 0, 0.07, 0.95], [0.5, 0.12, 0.12, 0xe2453c, 0, 2.3, 0]]), Y.VC);
    const swing = new THREE.Group(); swing.position.y = 2.5; for (const m of [cup, cap, clap]) { m.position.y -= 2.5; swing.add(m); }
    bg.add(post, swing); bg.userData.swing = swing; bell = bg; G.scene.add(bg);
    for (let i = 0; i < SEATS.length; i++) { const v = G.City.makeVillager(i * 7 + 3); G.scene.add(v.g); crowd.push(v); }
    // 무대 뒤 작은 트리
    const T = [[0.3, 0.8, 0.3, 0x6a4424, 0, 0.4, 0]];
    for (let k = 0; k < 4; k++) T.push([2.2 - k * 0.5, 0.7, 2.2 - k * 0.5, 0x2f8a3a, 0, 1.0 + k * 0.62, 0]);
    T.push([0.4, 0.4, 0.4, 0xffd23f, 0, 3.6, 0]);
    for (let k = 0; k < 10; k++) { const a = k * 2.2, h = 1.0 + (k % 4) * 0.6, rr = 1.05 - (k % 4) * 0.24; T.push([0.18, 0.18, 0.18, [0xff5a4a, 0x4aa8ff, 0xffd23f, 0xff8fc4][k % 4], Math.cos(a) * rr, h, Math.sin(a) * rr]); }
    tree = new THREE.Mesh(Y.merge(T), Y.VC); G.scene.add(tree);
  }
  function hide() { if (!made) return; for (const o of [stage, drum, bell, tree, ...crowd.map(v => v.g)]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); if (cvs && !(ss && ss.in)) cvs.hidden = true; return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz), dance = on && fin > 0;
    const sc = M.at(y, 8.5, 0); stage.visible = true; stage.position.set(sc.x, y.y, sc.z); stage.rotation.y = yaw + Math.PI / 2;
    const dc = M.at(y, 8, -2), bc = M.at(y, 8, 2), p0 = on ? pulse[0] : 0, p1 = on ? pulse[1] : 0;
    drum.visible = true; drum.position.set(dc.x, y.y + 0.4, dc.z); drum.rotation.y = yaw; drum.scale.set(1 + p0 * 0.4, 1 - p0 * 0.3, 1 + p0 * 0.4);
    bell.visible = true; bell.position.set(bc.x, y.y + 0.4, bc.z); bell.rotation.y = yaw + Math.PI / 2; bell.userData.swing.rotation.x = Math.sin(time * 18) * p1 * 1.2 + (dance ? Math.sin(time * 6) * 0.3 : 0);
    const tc = M.at(y, 10.6, 0); tree.visible = true; tree.position.set(tc.x, y.y + 0.4, tc.z); tree.rotation.y = time * (dance ? 2 : 0.2);
    crowd.forEach((v, i) => {
      const [f, r] = SEATS[i], c = M.at(y, f, r), beat = on && ss.t > LEAD ? Math.abs(Math.sin((ss.t - LEAD) / BEAT * Math.PI)) : 0;
      v.g.visible = true; const hop = dance ? Math.abs(Math.sin(time * 7 + i)) * 0.7 : beat * 0.12;
      v.g.position.set(c.x, y.y + hop, c.z);
      v.g.rotation.y = dance ? time * 4 + i : Math.atan2(-(c.x - M.at(y, 4, 0).x), -(c.z - M.at(y, 4, 0).z)) + Math.PI;
      v.mat.userData.sw && (v.mat.userData.sw.value = dance ? Math.sin(time * 12 + i) * 0.9 : Math.sin(time * 3 + i) * 0.2);
    });
  }
  addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !(e.target && e.target.tagName === 'INPUT')) { const ss = M._dbg().ss; if (ss && ss.in) { e.preventDefault(); tap(ss); } } }, true);
  M._t = { NOTES, tap: () => tap(M._dbg().ss), st: () => ({ hit, myN, fin }), SONG_END, LEAD };
})(window.G);
