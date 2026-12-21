// J-City — 새 놀이 12/21: ✨ 밤하늘 별 잇기 (J12/21-1) · 창조
// [도장] → ✨ 별 천문대 → 시작 블록을 바라보고 [✨ 별 잇기] → 하늘이 깜깜한 밤으로! 숫자 별을 순서대로 톡톡
//   1·2·3… 다 이으면 별자리 동물이 반짝 살아나서 하늘을 달려요. 다음은 2·4·6 뛰어 세기, 마지막은 3씩 또는 5씩!
//   틀린 별은 살짝 흔들리기만 해요(벌 없음). 두 번 틀리거나 잠깐 쉬면 다음 별이 반짝반짝 알려 줘요
// 함께하기(yard.js 틀): 형제는 각자 다른 별자리를 맡아요(뺏기 없음). 둘 다 세 별자리를 다 이으면 동물들이 같이 달리고 폭죽!
//   별자리 모양·숫자는 같은 번호(id)로 계산해서 두 화면이 같아요. 신호로는 몇 번째 별자리(r)·몇 개 이었는지(k)만 보내요
// 하늘은 내 화면에서만 밤이에요(카메라 둘레에 커다란 밤하늘 공을 씌워요). 블록·저장과는 상관없어요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard, $ = id => document.getElementById(id);
  const CF = 4.5, DIST = 15, SKY = 26, ROUNDS = 3, WAIT = 40;
  // 별자리: [이름, 그림, 점들(순서대로 이어요)]
  const CONS = [
    ['강아지', '🐶', [[-4, 1], [-3, 3], [-1, 2], [2, 2], [4, 3], [4, 0], [2, -2], [-2, -2], [-3, -0.5]]],
    ['물고기', '🐟', [[-5.5, 2.2], [-3.5, 0.3], [-1, 2.6], [2.2, 2.2], [4.4, 0], [2.2, -2.2], [-1, -2.6], [-3.5, -0.3], [-5.5, -2.2]]],
    ['고래', '🐳', [[-5, 2.5], [-4, 0.5], [-2, 1.8], [1, 2.4], [4, 1.2], [4.6, -1], [2, -2.2], [-2, -1.6], [-3.6, -0.6]]],
    ['토끼', '🐰', [[-1.5, 4.6], [-1, 1.8], [-3, 0.5], [-2.5, -2.5], [1, -3], [3, -1], [2.5, 1.5], [1, 1.9], [1.5, 4.6]]],
    ['새', '🐦', [[-5, -1], [-2, 0], [0, 3], [1, 0.5], [3, 1.5], [5, 0.5], [2, -1.5], [-1, -1.8]]],
    ['고양이', '🐱', [[-3, 4], [-2.5, 1.5], [-4, -1], [-1.5, -3], [1.5, -3], [4, -1], [2.5, 1.5], [3, 4]]]
  ];
  const STEPS = (id, r) => (r === 0 ? 1 : r === 1 ? 2 : Y.rnd(id, 77) < 0.5 ? 3 : 5);
  const animal = (id, r, w) => ((Y.rnd(id, 10 + r) * 6 | 0) + (w === 'jy' ? 3 : 0)) % 6;
  let r = 0, k = 0, miss = 0, idle = 0, runs = [], waitT = 0, fin = 0, inView = false, time = 0, wob = {}, pad = null, them = { r: 0, k: 0 }, prevThem = { r: 0, k: 0 };
  const other = () => G.Net.other(M.who());
  function ride() { P.vy = 0; P.ground = true; } ride.yard = 1;
  const M = G.Stars = Y.make({
    pre: 'str', base: B.STAR, f0: 0, r0: 4, icon: '✨', title: '밤하늘 별 잇기를 해요', play: '별 잇기', slot: { jh: [0.3, -1.6], jy: [0.3, 1.6] },
    tip: '숫자 순서대로 별을 톡톡!',
    extras: () => ({ r, k }),
    begin(ss) { r = 0; k = 0; miss = 0; idle = 0; runs = []; waitT = 0; fin = 0; wob = {}; them = { r: 0, k: 0 }; prevThem = { r: 0, k: 0 }; P.zipRide = ride; document.body.classList.add('facing'); padOn(true); },
    end() { if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } inView = false; document.body.classList.remove('facing'); padOn(false); },
    step(dt, ss) {
      const duo = M.duo();
      if (duo) { them = { r: Math.max(0, Math.min(ROUNDS, ss.pd.r | 0)), k: Math.max(0, Math.min(9, ss.pd.k | 0)) }; if (them.r > prevThem.r) { const w = other(); runs.push({ w, a: animal(ss.id, prevThem.r, w), t: 0, side: side(w) }); Y.snd('magic', 1); G.toast('🌟 ' + Y.josa(M.name(), '이가', '가') + ' ' + CONS[animal(ss.id, prevThem.r, w)][0] + ' 별자리를 다 이었어요!'); } prevThem = them; }
      for (const q of runs) q.t += dt; runs = runs.filter(q => q.t < 4.2);
      for (const i in wob) { wob[i] -= dt; if (wob[i] <= 0) delete wob[i]; }
      idle += dt;
      if (fin) {
        const was = fin; fin += dt;
        if (was < 0.6 && fin >= 0.6) { const c = M.at(ss.y, CF + 6, 0); Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 10, c.z, duo ? 9 : 6); G.toast(duo ? '🎉 둘이 별자리 ' + ROUNDS * 2 + '개를 다 이었어요! 밤하늘 동물원!' : '🎉 별자리 ' + ROUNDS + '개를 다 이었어요!'); }
        if (was < 3 && fin >= 3) M.finish();
        return;
      }
      if (r >= ROUNDS) { // 나는 다 했어요 → 형제를 기다려요(응원)
        if (!duo || them.r >= ROUNDS) { fin = 0.001; if (duo) { runs.push({ w: M.who(), a: animal(ss.id, ROUNDS - 1, M.who()), t: 0, side: side(M.who()) }); runs.push({ w: other(), a: animal(ss.id, ROUNDS - 1, other()), t: 0, side: side(other()) }); } return; }
        waitT += dt; if (waitT > WAIT) { fin = 0.001; return; }
      }
    },
    hud(ss) {
      if (ss.end || fin) return { big: '🌟 반짝반짝!', cls: 'go', small: '' };
      if (r >= ROUNDS) return { big: '📣 응원해요!', cls: '', small: Y.josa(M.name(), '이가', '가') + ' 다 이으면 같이 달려요 (' + Math.min(them.r + 1, ROUNDS) + '/' + ROUNDS + ')', btn: '📣 힘내라!' };
      const st = STEPS(ss.id, r), want = st * (k + 1);
      return { big: '⭐ ' + want + ' 찾기!', cls: '', small: (st > 1 ? st + '씩 뛰어 세기! ' : '') + '별자리 ' + (r + 1) + '/' + ROUNDS, btn: '💡 어디?' };
    },
    press(ss) { if (r >= ROUNDS) { M.send({ cheer: 1 }); Y.snd('clap'); G.toast('📣 ' + M.name() + ', 힘내라!'); return; } idle = 99; miss = 2; Y.snd('peep', 1); },
    draw
  });
  const side = w => (M.duo() ? (w === 'jh' ? -1 : 1) : 0);
  const pts = (id, rr, w) => CONS[animal(id, rr, w)][2];

  // ---------- 하늘 자리: 카메라는 마당 가운데에서 앞쪽 하늘을 올려다봐요 ----------
  const E = { pos: new THREE.Vector3(), fwd: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() };
  function eye(y) {
    const c = M.at(y, CF - 3, 0), [fx, fz] = Y.DIRS[y.d], pit = 0.42;
    E.pos.set(c.x, y.y + 1.0, c.z); E.fwd.set(fx * Math.cos(pit), Math.sin(pit), fz * Math.cos(pit)).normalize();
    E.right.set(-fz, 0, fx); E.up.crossVectors(E.right, E.fwd).normalize(); return E;
  }
  function spot(y, w, i, rr, id, out) { // w의 rr번째 별자리 i번 별 → 하늘 위 자리
    const e = eye(y), a = (G.cam && G.cam.aspect) || 2, p = pts(id, rr, w)[i], sd = side(w), tall = a < 1;
    const sc = sd ? (tall ? 0.6 : a < 1.6 ? 0.8 : 1.12) : (tall ? 0.72 : a < 1.6 ? 1.2 : 1.6), cx = tall ? 0 : sd * (a < 1.6 ? 6 : 9.4), cy = tall ? -sd * 3.6 : 0;
    return out.copy(e.pos).addScaledVector(e.fwd, DIST).addScaledVector(e.right, cx + p[0] * sc).addScaledVector(e.up, (tall ? 0.8 : -0.5) + cy + p[1] * sc);
  }

  // ---------- 톡! 누르기 ----------
  const v3 = new THREE.Vector3();
  function tap(e) {
    const ss = M._dbg().ss; if (!ss || !ss.in || fin || r >= ROUNDS || !G.cam) return;
    const W = innerWidth, H = innerHeight, x = e.clientX, yy = e.clientY, pl = pts(ss.id, r, M.who()), lim = Math.max(38, Math.min(W, H) * 0.085);
    let best = -1, bd = lim;
    for (let i = k; i < pl.length; i++) { spot(ss.y, M.who(), i, r, ss.id, v3); v3.project(G.cam); const sx = (v3.x + 1) / 2 * W, sy = (1 - v3.y) / 2 * H, d = Math.hypot(sx - x, sy - yy) - (i === k ? 8 : 0); if (d < bd) { bd = d; best = i; } }
    for (let i = 0; i < k && best < 0; i++) { spot(ss.y, M.who(), i, r, ss.id, v3); v3.project(G.cam); if (Math.hypot((v3.x + 1) / 2 * W - x, (1 - v3.y) / 2 * H - yy) < lim) return; } // 이미 이은 별은 그냥 둬요
    if (best < 0) return;
    idle = 0;
    if (best === k) {
      k++; miss = 0; Y.snd('note', (k - 1) % 7); spot(ss.y, M.who(), best, r, ss.id, v3); G.FX.pop(v3.x, v3.y, v3.z, 0xfff3a0, 8, 2.2);
      if (k >= pl.length) { // 별자리 완성!
        runs.push({ w: M.who(), a: animal(ss.id, r, M.who()), t: 0, side: side(M.who()) }); Y.snd('magic', 2); Y.snd('gem');
        G.toast('🌟 ' + CONS[animal(ss.id, r, M.who())][0] + ' 별자리 완성! 반짝 살아났어요!');
        r++; k = 0; if (r < ROUNDS) setTimeout(() => { const s2 = M._dbg().ss; if (s2 && s2.in && r < ROUNDS) G.toast(STEPS(s2.id, r) > 1 ? '✨ 이번엔 ' + STEPS(s2.id, r) + '씩 뛰어 세기! ' + [STEPS(s2.id, r), STEPS(s2.id, r) * 2, STEPS(s2.id, r) * 3].join(', ') + '…' : '✨ 다음 별자리!'); }, 1600);
        else if (M.duo()) setTimeout(() => { if (M.busy() && !fin) G.toast('📣 다 했어요! ' + M.name() + ' 응원하면서 기다려요'); }, 1400);
      }
      M.send();
    } else { wob[best] = 0.5; miss++; Y.snd('boing'); if (miss >= 2) G.toastOnce('stmiss', '💡 다음은 ' + STEPS(ss.id, r) * (k + 1) + '! 반짝이는 별을 찾아요', 3); }
  }
  function padOn(on) {
    if (!pad) { pad = document.createElement('div'); pad.id = 'starPad'; pad.style.cssText = 'position:fixed;inset:0;z-index:4;touch-action:none;cursor:pointer'; pad.hidden = true; document.body.appendChild(pad); pad.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tap(e); }); for (const n of ['pointermove', 'pointerup', 'click']) pad.addEventListener(n, e => e.stopPropagation()); }
    pad.hidden = !on;
  }

  // ---------- 모형: 밤하늘 공 · 별 · 선 · 동물 ----------
  let sky = null, spr = [], lines = null, emo = {}, runSpr = [], tex = {}, demo = null;
  const NS = 18, NL = 18, o3 = new THREE.Object3D(), qa = new THREE.Vector3(), qb = new THREE.Vector3();
  function starTex(n) {
    if (tex[n]) return tex[n]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(255,250,210,.95)'); gr.addColorStop(0.45, 'rgba(255,230,120,.45)'); gr.addColorStop(1, 'rgba(255,220,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 20 : 44; x.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } x.closePath(); x.fillStyle = '#ffe14d'; x.strokeStyle = '#b8860b'; x.lineWidth = 4; x.fill(); x.stroke();
    if (n) { x.font = 'bold ' + (n > 9 ? 34 : 40) + 'px Jua, sans-serif'; x.fillStyle = '#3b2414'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 68); }
    return (tex[n] = new THREE.CanvasTexture(c));
  }
  function emoTex(e) { if (emo[e]) return emo[e]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 10, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,220,.8)'); gr.addColorStop(1, 'rgba(255,255,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); x.font = '84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); return (emo[e] = new THREE.CanvasTexture(c)); }
  function model() {
    // 밤하늘 공: 위는 짙은 남색, 아래(지평선)는 보랏빛 + 작은 별 점들
    const geo = new THREE.SphereGeometry(SKY, 24, 16), col = [], pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const h = Math.max(0, pa.getY(i) / SKY), c = new THREE.Color(0x3a2a6a).lerp(new THREE.Color(0x070b26), Math.min(1, h * 1.6)); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sky = new THREE.Group(); sky.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    const dp = []; for (let i = 0; i < 380; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, h = Math.abs(u) * 0.95 + 0.03, rr = Math.sqrt(1 - h * h); dp.push(Math.cos(a) * rr * (SKY - 1), h * (SKY - 1), Math.sin(a) * rr * (SKY - 1)); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); sky.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, fog: false, transparent: true, opacity: 0.85 })));
    sky.visible = false; G.scene.add(sky);
    for (let i = 0; i < NS; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(1), fog: false, transparent: true, depthWrite: false })); s.renderOrder = 11; s.visible = false; G.scene.add(s); spr.push(s); }
    lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.9, depthWrite: false }), NL); lines.frustumCulled = false; lines.renderOrder = 10; lines.count = 0; G.scene.add(lines);
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex('🐶'), fog: false, transparent: true, depthWrite: false })); s.renderOrder = 12; s.visible = false; G.scene.add(s); runSpr.push(s); }
    demo = new THREE.Mesh(Y.merge([[0.3, 1.2, 0.3, 0x5a3a22, 0, 0.6, 0], [0.5, 0.5, 1.6, 0x4a6ad8, 0, 1.4, 0.2], [0.55, 0.55, 0.3, 0xffd23f, 0, 1.75, 1.0], [1.0, 0.12, 0.12, 0x5a3a22, 0, 0.1, 0], [0.12, 0.12, 1.0, 0x5a3a22, 0, 0.1, 0]]), Y.VC); G.scene.add(demo);
  }
  const cLine = new THREE.Color();
  function line(i, a, b, c) { o3.position.copy(a).add(b).multiplyScalar(0.5); o3.scale.set(0.14, 0.14, a.distanceTo(b)); o3.lookAt(b); o3.updateMatrix(); lines.setMatrixAt(i, o3.matrix); lines.setColorAt(i, cLine.setHex(c)); }
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (sky) { sky.visible = false; for (const s of spr) s.visible = false; lines.count = 0; for (const s of runSpr) s.visible = false; demo.visible = false; } return; }
    if (!sky) model();
    const on = !!(ss && ss.in), e = eye(y), [fx, fz] = Y.DIRS[y.d];
    // 망원경 (마당 앞쪽): 놀지 않을 때도 보여요
    const tp = M.at(y, 7.2, 3.3); demo.visible = true; demo.position.set(tp.x, y.y + 0.02, tp.z); demo.rotation.y = Math.atan2(fx, fz) + Math.PI; demo.rotation.x = 0;
    sky.visible = on && inView; for (const s of spr) s.visible = false; lines.count = 0; for (const s of runSpr) s.visible = false;
    if (!sky.visible) return;
    sky.position.copy(G.cam.position);
    let si = 0, li = 0;
    const list = [[M.who(), r, k, true]]; if (M.duo()) list.push([other(), them.r, them.k, false]);
    for (const [w, rr, kk, me] of list) {
      if (rr >= ROUNDS) continue;
      const pl = pts(ss.id, rr, w), st = STEPS(ss.id, rr), hint = me && (idle > 6 || miss >= 2);
      for (let i = 0; i < pl.length && si < NS; i++) {
        const s = spr[si++], p = spot(y, w, i, rr, ss.id, qa), done = i < kk, nxt = i === kk, wb = me && wob[i] ? Math.sin(time * 40) * 0.25 * wob[i] / 0.5 : 0;
        s.visible = true; s.material.map = starTex(st * (i + 1)); s.position.copy(p).addScaledVector(e.right, wb);
        const sc = (me ? 2.2 : 1.5) * (done ? 0.85 : 1) * (nxt && hint ? 1 + Math.abs(Math.sin(time * 6)) * 0.45 : 1) + Math.sin(time * 3 + i) * 0.05; s.scale.set(sc, sc, 1);
        s.material.color.setHex(done ? 0xfff8d0 : me ? 0xffffff : 0xffd0e8); s.material.opacity = me ? 1 : 0.8;
        if (done && i > 0 && li < NL) { spot(y, w, i - 1, rr, ss.id, qb); line(li++, qb, p, me ? 0xfff3a0 : 0xffb0d8); }
      }
    }
    lines.count = li; lines.instanceMatrix.needsUpdate = true; if (lines.instanceColor) lines.instanceColor.needsUpdate = true;
    // 살아난 동물: 별자리 자리에서 커지며 짠 → 하늘을 한 바퀴 달려요
    runs.slice(-4).forEach((q, i) => {
      const s = runSpr[i], u = q.t / 4.2, grow = Math.min(1, q.t / 0.5), cx = q.side * (((G.cam && G.cam.aspect) || 2) < 1 ? 0 : 6), ang = u * Math.PI * 2;
      s.visible = true; s.material.map = emoTex(CONS[q.a][1]);
      s.position.copy(e.pos).addScaledVector(e.fwd, DIST - 2).addScaledVector(e.right, cx * (1 - u) + Math.sin(ang) * 6 * Math.min(1, u * 3)).addScaledVector(e.up, 0.8 + Math.abs(Math.sin(q.t * 7)) * 0.5 + (1 - Math.cos(ang)) * 1.3 * Math.min(1, u * 3));
      const sc = 3.4 * grow * (u > 0.9 ? (1 - u) * 10 : 1); s.scale.set(sc * (Math.cos(ang) < 0 ? -1 : 1), sc, 1);
      if (((q.t * 10) | 0) % 2 === 0) G.FX.pop(s.position.x, s.position.y - 1, s.position.z, 0xfff3a0, 1, 0.8);
    });
  }
  M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity()); if (!inView) return false;
    const e = eye(ss.y), a = cam.aspect < 1 ? 1 : 0; cam.position.copy(e.pos).addScaledVector(e.fwd, -a * 2); cam.up.set(0, 1, 0); cam.lookAt(e.pos.x + e.fwd.x * DIST, e.pos.y + e.fwd.y * DIST + 1.2, e.pos.z + e.fwd.z * DIST); cam.updateMatrixWorld();
    if (sky) sky.position.copy(cam.position);
    return true;
  };
  Y.views.push(M);
  M._t = { CONS, STEPS, animal, spot, st: () => ({ r, k, miss, them, fin, runs: runs.length }), hit: i => { const ss = M._dbg().ss; spot(ss.y, M.who(), i, r, ss.id, v3); v3.project(G.cam); tap({ clientX: (v3.x + 1) / 2 * innerWidth, clientY: (1 - v3.y) / 2 * innerHeight }); } };
})(window.G);
