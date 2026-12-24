// J-City — 새 놀이 12/24 저녁: 🔮 데굴데굴 구슬 길 (J12/24-6) · 창조
// [도장] → 🔮 구슬 길 마당 → 시작 블록을 바라보고 [🔮 구슬 길]
//   탑 꼭대기에 커다란 구슬, 저쪽에 골인 컵! 블록으로 길·계단·벽을 놓고 [🔮 굴려!] → "굴린다~ 3·2·1" → 데굴데굴
//   구슬 규칙(늘 같아요): 앞이 비면 앞으로 · 밑이 비면 뚝 떨어져요 · 앞이 막히면 컵 쪽으로 꺾여요 · 다 막히면 멈춰요
//   통통 블록에 닿으면 퐁 뛰어 두 칸을 건너고, 얼음 위는 슝 빨라요. 굴리기 전에 갈 길을 점선으로 미리 보여 줘요
//   1판: 벽 하나로 꺾기 → 2판: 별을 지나서 컵으로 → 3판: 계단을 쌓아 공중의 별 지나기. 실패 표시 없이 멈춘 자리만 반짝
// 함께하기(yard.js 틀): 둘이면 탑 쪽(가운데 줄까지)은 진혁이, 컵 쪽은 진율이가 놓아요(혼자면 다 혼자)
//   마당 안 블록은 놓은 사람만 캐요. 블록은 지금 블록 신호 그대로, 굴리기만 새 신호(두 화면이 같은 블록으로 같이 굴려요)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B, Y = G.Yard;
  const TF = 2, TH = 5, ZF = [3, 14], ZR = 7, ZH = 7, MID = 7.5, COUNT = 1.5, NEXT = 3.2;
  const RD = [
    { cup: [9, 3], stars: [], tip: '앞에 블록 하나를 놓으면 구슬이 컵 쪽으로 꺾여요!' },
    { cup: [12, -5], stars: [[7, -3, 0]], tip: '⭐ 별을 지나서 컵으로! 벽 두 개면 돼요' },
    { cup: [13, 4], stars: [[6, 0, 2]], tip: '⭐ 공중에 뜬 별! 탑에서 계단을 쌓아 내려와요' }];
  const OK = new Set([B.GRASS, B.DIRT, B.STONE, B.SAND, B.LOG, B.PLANK, B.BRICK, B.GLASS, B.WALL, B.COBBLE, B.HAY, B.METAL, B.GOLD, B.CRYSTAL, B.BOUNCE, B.ICE, B.HEDGE, B.LEAF]);
  const DUR = { roll: 0.17, ice: 0.085, fall: 0.08, hop: 0.13 };
  let rd = 0, mine = new Set(), rolls = 0, seenRoll = 0, roll = null, prev = null, prevT = 0, done = 0, glow = 0, fin = 0, time = 0, lastStop = null;
  const cellOf = (y, f, r) => { const p = M.at(y, f, r); return { x: Math.floor(p.x), z: Math.floor(p.z) }; };
  const K = (x, y, z) => x + ',' + y + ',' + z;
  function inZone(y, x, yy, z) { if (yy < y.y || yy > y.y + ZH) return false; const q = M.rel(y, x + 0.5, z + 0.5), f = Math.round(q.f), r = Math.round(q.r); return f >= ZF[0] && f <= ZF[1] && Math.abs(r) <= ZR; }
  const myHalf = (y, x, z) => { if (!M.duo()) return true; const q = M.rel(y, x + 0.5, z + 0.5); return M.who() === 'jh' ? q.f < MID : q.f > MID; };
  function special(y, x, yy, z) { // 탑·컵·별 자리에는 못 놓아요
    const c = cellOf(y, RD[rd].cup[0], RD[rd].cup[1]); if (x === c.x && z === c.z && yy === y.y) return true;
    for (const s of RD[rd].stars) { const q = cellOf(y, s[0], s[1]); if (x === q.x && z === q.z && yy === y.y + s[2]) return true; }
    return false;
  }
  // 🔮 구슬이 가는 길 (블록만 보고 계산해서 두 화면이 같아요)
  function sim(y, k) {
    const R = RD[k], [fx, fz] = Y.DIRS[y.d], st = cellOf(y, TF, 0), cup = cellOf(y, R.cup[0], R.cup[1]);
    const stars = R.stars.map(s => { const q = cellOf(y, s[0], s[1]); return K(q.x, y.y + s[2], q.z); });
    let c = { x: st.x, y: y.y + TH, z: st.z }, d = [fx, fz]; const path = [{ x: c.x, y: c.y, z: c.z, k: 'roll' }], seen = new Set(), hit = new Set(); let win = false, why = 'stop', noHop = '';
    const free = (x, yy, z) => !W.solid(x, yy, z) && yy < y.y + ZH + 4;
    const push = (k2) => { path.push({ x: c.x, y: c.y, z: c.z, k: k2 }); const kk = K(c.x, c.y, c.z); if (stars.includes(kk)) hit.add(kk); };
    for (let n = 0; n < 420; n++) {
      if (c.x === cup.x && c.z === cup.z && c.y === y.y) { win = true; break; }
      if (c.y < y.y - 1) break;
      { const q = M.rel(y, c.x + 0.5, c.z + 0.5); if (Math.abs(q.r) > ZR + 0.6 || q.f > ZF[1] + 0.6 || q.f < TF - 0.6) { why = 'out'; break; } }
      const key = K(c.x, c.y, c.z) + d.join(); if (seen.has(key)) { why = 'loop'; break; } seen.add(key);
      if (free(c.x, c.y - 1, c.z)) { c.y--; push('fall'); continue; }
      const sup = W.get(c.x, c.y - 1, c.z);
      if (sup === B.BOUNCE && noHop !== K(c.x, c.y, c.z)) { // 퐁! 한 칸 위로, 비스듬히 앞으로, 한 칸 더 앞으로
        const here = K(c.x, c.y, c.z); let moved = 0;
        if (free(c.x, c.y + 1, c.z)) { c.y++; push('hop'); if (free(c.x + d[0], c.y + 1, c.z + d[1])) { c.x += d[0]; c.z += d[1]; c.y++; push('hop'); moved++; if (free(c.x + d[0], c.y, c.z + d[1])) { c.x += d[0]; c.z += d[1]; push('hop'); moved++; } } }
        if (!moved) noHop = here; continue;
      }
      if (free(c.x + d[0], c.y, c.z + d[1])) { c.x += d[0]; c.z += d[1]; push(sup === B.ICE ? 'ice' : 'roll'); continue; }
      const p1 = [-d[1], d[0]], p2 = [d[1], -d[0]], o1 = free(c.x + p1[0], c.y, c.z + p1[1]), o2 = free(c.x + p2[0], c.y, c.z + p2[1]);
      if (!o1 && !o2) { why = 'stop'; break; }
      const dot = p => (cup.x - c.x) * p[0] + (cup.z - c.z) * p[1];
      d = o1 && o2 ? (dot(p2) > dot(p1) ? p2 : p1) : o1 ? p1 : p2;
    }
    return { path, win, why, hit: hit.size, need: stars.length };
  }
  function clearMine() { for (const k of mine) { const [x, yy, z] = k.split(',').map(Number); if (W.get(x, yy, z) && W.get(x, yy, z) !== B.WATER) { W.setBlock(x, yy, z, 0); G.Net.edit(x, yy, z, 0); } } mine = new Set(); G.ui && G.ui.queueSave && G.ui.queueSave(); }
  function clearZone(y) { const st = cellOf(y, TF, 0); for (let f = ZF[0]; f <= ZF[1]; f++) for (let r = -ZR; r <= ZR; r++) { const c = cellOf(y, f, r); for (let yy = y.y; yy <= y.y + ZH; yy++) if (!(c.x === st.x && c.z === st.z) && W.get(c.x, yy, c.z)) { W.setBlock(c.x, yy, c.z, 0); G.Net.edit(c.x, yy, c.z, 0); } } }
  function startRoll(ss, n) { if (roll || done) return; seenRoll = Math.max(seenRoll, n); roll = { at: time + COUNT, s: sim(ss.y, rd), i: 0, u: 0 }; Y.snd('click'); }
  function rollEnd(ss) {
    const s = roll.s, ok = s.win && s.hit >= s.need, last = s.path[s.path.length - 1]; lastStop = last;
    if (ok) {
      done = time; const c = M.at(ss.y, RD[rd].cup[0], RD[rd].cup[1]); Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 500); G.FX.fireworks(c.x, ss.y.y + 4, c.z, 6);
      G.toast(rd === RD.length - 1 ? '🏆 쏙! 구슬 길 3판 다 성공!' : '🎉 쏙! 컵에 들어갔어요 · 다음 판으로');
    } else {
      glow = 3; Y.snd('tink');
      G.toast(s.win ? '⭐ 컵엔 들어갔는데 별을 안 지났어요! 별 쪽으로 길을 바꿔 봐요' : s.why === 'loop' ? '🌀 구슬이 빙글빙글 돌기만 해요. 반짝이는 데쯤에 벽을 놓아 봐요' : s.why === 'out' ? '🌿 구슬이 울타리 밖으로 나가려고 해요! 가장자리에 벽을 놓아요' : '✨ 반짝이는 데서 멈췄어요. 길을 고치고 또 굴려요!');
    }
    roll = null;
  }
  const M = G.Marble = Y.make({
    pre: 'mrb', base: B.MRB, f0: 0, r0: 6, icon: '🔮', title: '구슬 길 놀이를 해요', play: '구슬 길', slot: { jh: [4, -1.8], jy: [10, 1.8] },
    tip: '블록으로 길을 놓고 [🔮 굴려!] — 점선이 미리 보여 줘요',
    extras: () => ({ r: rd, roll: rolls, m: [...mine].slice(-160) }),
    begin(ss) { rd = 0; rolls = 0; seenRoll = 0; roll = null; prev = null; done = 0; glow = 0; fin = 0; lastStop = null; mine = new Set(); if (ss.t < 2 && !M.duo()) clearZone(ss.y); P.pitch = -0.35; G.toastOnce('mrbrule', '🔮 구슬은 앞으로 데굴 · 밑이 비면 뚝 · 막히면 컵 쪽으로 꺾여요', 30); },
    end() { roll = null; },
    step(dt, ss) {
      const pd = ss.pd || {};
      if (M.duo() && Number.isInteger(pd.r) && pd.r > rd && pd.r < RD.length) { rd = pd.r; done = 0; roll = null; mine.size && clearMine(); G.toast('🔮 ' + (rd + 1) + '판! ' + RD[rd].tip); }
      if (M.duo() && Number.isInteger(pd.roll) && pd.roll > seenRoll) { seenRoll = pd.roll; if (!roll && !done) { startRoll(ss, pd.roll); G.toast('🔮 ' + M.name() + '가 굴려요! 굴린다~'); } }
      glow = Math.max(0, glow - dt);
      if (done && time - done > NEXT) {
        if (rd < RD.length - 1) { rd++; done = 0; clearMine(); G.toast('🔮 ' + (rd + 1) + '판! ' + RD[rd].tip); Y.snd('click'); M.send(); }
        else if (!fin) { fin = 1; M.finish(); }
      }
      if (roll && time >= roll.at) {
        const p = roll.s.path; roll.u += dt;
        while (roll.i < p.length - 1 && roll.u >= DUR[p[roll.i + 1].k]) { roll.u -= DUR[p[roll.i + 1].k]; roll.i++; const k = p[roll.i].k; if (k === 'hop' && p[roll.i - 1].k !== 'hop') Y.snd('boing'); }
        if (roll.i >= p.length - 1) rollEnd(ss);
      }
      if (!roll && time - prevT > 0.25) { prevT = time; prev = sim(ss.y, rd); }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < 2.6 || q.f > 14.6 || Math.abs(q.r) > 7.6) { const o = M.at(ss.y, Math.max(2.8, Math.min(14.4, q.f)), Math.max(-7.4, Math.min(7.4, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    press(ss) { if (roll || done || fin) return; rolls = Math.max(rolls, seenRoll) + 1; startRoll(ss, rolls); M.send(); },
    hud(ss) {
      const R = RD[rd], head = (rd + 1) + '/' + RD.length + '판' + (R.stars.length ? ' · ⭐ 별 ' + R.stars.length + '개 지나기' : '') + (M.duo() ? ' · ' + (M.who() === 'jh' ? '나는 탑 쪽' : '나는 컵 쪽') + ' 길' : '');
      if (ss.end || fin) return { big: '🏆 구슬 길 다 성공!', cls: 'go', small: '멋진 길을 만들었어요' };
      if (done) return { big: '🎉 쏙! 성공!', cls: 'go', small: rd < RD.length - 1 ? '다음 판 준비~' : '' };
      if (roll && time < roll.at) return { big: '굴린다~ ' + Math.ceil(roll.at - time), cls: 'go', small: head };
      if (roll) return { big: '🔮 데굴데굴~', cls: 'go', small: head };
      const s = prev, ok = s && s.win && s.hit >= s.need;
      return { big: ok ? '✨ 점선이 컵에 닿았어요!' : '🔮 길을 만들고 굴려요', cls: ok ? 'go' : '', small: head + ' · ' + (ok ? '[🔮 굴려!]' : R.tip), btn: '🔮 굴려!' };
    },
    draw
  });
  // game.js 가 불러요: 놀이 중 놓기 · 캐기
  M.place = function (t) {
    const ss = M._dbg().ss; if (!ss || !t) return;
    const x = t.x + t.n[0], yy = t.y + t.n[1], z = t.z + t.n[2];
    if (!W.inB(x, yy, z) || (W.get(x, yy, z) && W.get(x, yy, z) !== B.WATER) || P.overlaps(x, yy, z)) return;
    if (!inZone(ss.y, x, yy, z)) { G.toastOnce('mrbzone', '🔮 마당 안에 놓아요 (높이 ' + (ZH + 1) + '칸까지)', 1.5); return; }
    if (!myHalf(ss.y, x, z)) { G.toastOnce('mrbhalf', '🤝 거긴 ' + M.name() + ' 길이에요! ' + (M.who() === 'jh' ? '나는 탑 쪽(가운데 줄까지)' : '나는 컵 쪽(가운데 줄부터)'), 2); return; }
    if (special(ss.y, x, yy, z)) { G.toastOnce('mrbsp', '⭐ 별·컵 자리는 비워 둬요', 1.5); return; }
    if (roll) { G.toastOnce('mrbroll', '🔮 구슬이 구르는 중이에요', 1); return; }
    const s = G.ui && G.ui.sel ? G.ui.sel() : B.PLANK, b = OK.has(s) || W.isColor(s) ? s : B.PLANK;
    W.setBlock(x, yy, z, b); G.Net.edit(x, yy, z, b); mine.add(K(x, yy, z)); Y.snd('stamp'); prevT = 0;
    G.ui && G.ui.queueSave && G.ui.queueSave();
  };
  M.dig = function (t) {
    const ss = M._dbg().ss; if (!ss || !t) return;
    const k = K(t.x, t.y, t.z);
    if (!mine.has(k)) { const pm = ss.pd && Array.isArray(ss.pd.m) ? ss.pd.m : []; G.toastOnce('mrbdig', pm.includes(k) ? '🤝 ' + M.name() + '가 놓은 블록이에요' : '🔮 내가 놓은 블록만 캘 수 있어요', 1.5); return; }
    if (roll) return;
    W.setBlock(t.x, t.y, t.z, 0); G.Net.edit(t.x, t.y, t.z, 0); mine.delete(k); Y.snd('pop'); prevT = 0;
    G.ui && G.ui.queueSave && G.ui.queueSave();
  };

  // ---------- 모형: 구슬 · 탑 깃발 · 컵 · 별 · 점선 · 가운데 줄 ----------
  let made = false, ball = null, cup = null, stars = [], dots = null, endDot = null, mid = null, tags = [], spark = null;
  const DOTN = 200, dm = new THREE.Matrix4();
  function model() {
    made = true;
    ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), new THREE.MeshPhongMaterial({ color: 0x9b59d6, shininess: 90, emissive: 0x2a0f40 }));
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 6, 20), new THREE.MeshLambertMaterial({ color: 0xffd23f })); ball.add(sw);
    ball.visible = false; G.scene.add(ball);
    cup = new THREE.Group();
    cup.add(new THREE.Mesh(Y.merge([[1.0, 0.12, 1.0, 0x3b2414, 0, 0.06, 0], [1.0, 0.5, 0.12, 0xffd23f, 0, 0.3, 0.45], [1.0, 0.5, 0.12, 0xffd23f, 0, 0.3, -0.45], [0.12, 0.5, 1.0, 0xffd23f, 0.45, 0.3, 0], [0.12, 0.5, 1.0, 0xffd23f, -0.45, 0.3, 0], [0.06, 1.6, 0.06, 0xf4f0e6, 0.45, 1.1, 0.45]]), Y.VC));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshLambertMaterial({ color: 0xff5a7a, side: THREE.DoubleSide })); fl.position.set(0.75, 1.7, 0.45); cup.add(fl); cup.userData.fl = fl;
    cup.visible = false; G.scene.add(cup);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', 32, 35);
    const st = new THREE.CanvasTexture(c);
    for (let i = 0; i < 2; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, fog: false })); s.scale.set(0.9, 0.9, 1); s.visible = false; G.scene.add(s); stars.push(s); }
    const c2 = document.createElement('canvas'); c2.width = c2.height = 64; const g2 = c2.getContext('2d'); g2.font = '50px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('✨', 32, 35);
    spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c2), transparent: true, depthTest: false, fog: false })); spark.renderOrder = 12; spark.visible = false; G.scene.add(spark);
    dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), DOTN); dots.count = 0; dots.frustumCulled = false; G.scene.add(dots);
    endDot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff6fae })); endDot.visible = false; G.scene.add(endDot);
    const ML = []; for (let r = -ZR - 0.4; r <= ZR + 0.41; r += 0.5) ML.push([0.12, 0.04, 0.3, 0xffffff, 0, 0.02, r]);
    mid = new THREE.Mesh(Y.merge(ML), Y.VC); mid.visible = false; G.scene.add(mid);
    for (const t of ['진혁이 길', '진율이 길']) { const s = Y.tag(t, 2.0); s.visible = false; G.scene.add(s); tags.push(s); }
  }
  function hide() { if (!made) return; for (const o of [ball, cup, mid, spark, endDot, ...stars, ...tags]) o.visible = false; dots.count = 0; }
  const ctr = c => ({ x: c.x + 0.5, y: c.y + 0.42, z: c.z + 0.5 });
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, R = RD[on ? rd : 0], [fx, fz] = Y.DIRS[y.d], rot = -Math.atan2(fz, fx);
    // 컵 · 별
    const cp = M.at(y, R.cup[0], R.cup[1]); cup.visible = true; cup.position.set(cp.x, y.y, cp.z); cup.rotation.y = rot; cup.userData.fl.rotation.y = Math.sin(time * 4) * 0.3;
    stars.forEach((s, i) => { const v = R.stars[i]; s.visible = !!v; if (v) { const p = M.at(y, v[0], v[1]); s.position.set(p.x, y.y + v[2] + 0.5 + Math.sin(time * 3 + i) * 0.08, p.z); s.material.rotation = Math.sin(time * 2) * 0.2; } });
    // 구슬: 굴리는 중이면 길 따라, 아니면 탑 꼭대기에서 살랑
    const st = cellOf(y, TF, 0); let bp = ctr({ x: st.x, y: y.y + TH, z: st.z });
    if (on && roll && time >= roll.at) { const p = roll.s.path, a = ctr(p[roll.i]), b = ctr(p[Math.min(p.length - 1, roll.i + 1)]), k = Math.min(1, roll.u / DUR[p[Math.min(p.length - 1, roll.i + 1)].k]); bp = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + (p[roll.i + 1] && p[roll.i + 1].k === 'hop' ? Math.sin(k * Math.PI) * 0.3 : 0), z: a.z + (b.z - a.z) * k }; ball.rotation.x += dt * 9; ball.rotation.z += dt * 4; }
    else if (on && done) { bp = { x: cp.x, y: y.y + 0.3, z: cp.z }; }
    else bp.y += Math.abs(Math.sin(time * 2)) * 0.06;
    ball.visible = true; ball.position.set(bp.x, bp.y, bp.z);
    // 점선: 굴리기 전에 갈 길 (별 지나는 칸은 금색, 끝은 컵이면 초록·아니면 분홍)
    let n = 0; endDot.visible = false;
    if (on && prev && !roll && !done) {
      const p = prev.path, ok = prev.win && prev.hit >= prev.need;
      for (let i = 1; i < p.length && n < DOTN; i++) {
        const a = ctr(p[i - 1]), b = ctr(p[i]);
        for (const k of [0.33, 0.66, 1]) { if (n >= DOTN) break; dm.makeTranslation(a.x + (b.x - a.x) * k, a.y - 0.25 + (b.y - a.y) * k, a.z + (b.z - a.z) * k); dots.setMatrixAt(n, dm); n++; }
      }
    }
    dots.count = n; dots.instanceMatrix.needsUpdate = true;
    if (on && prev && !roll && !done) { const e = ctr(prev.path[prev.path.length - 1]); endDot.visible = true; endDot.position.set(e.x, e.y - 0.15, e.z); endDot.material.color.setHex(prev.win && prev.hit >= prev.need ? 0x3cd070 : 0xff6fae); const k = 1 + Math.sin(time * 6) * 0.2; endDot.scale.setScalar(k); }
    // 멈춘 자리 반짝
    spark.visible = !!(on && glow > 0 && lastStop); if (spark.visible) { const c = ctr(lastStop); spark.position.set(c.x, c.y + 0.6 + Math.sin(time * 6) * 0.15, c.z); }
    // 둘이면 가운데 줄 + 누구 길
    const duo = on && M.duo(); mid.visible = duo; tags[0].visible = tags[1].visible = duo;
    if (duo) { const m = M.at(y, MID, 0); mid.position.set(m.x, y.y, m.z); mid.rotation.y = rot; const a = M.at(y, 5, -ZR + 1), b = M.at(y, 11, -ZR + 1); tags[0].position.set(a.x, y.y + 2.4, a.z); tags[1].position.set(b.x, y.y + 2.4, b.z); }
  }
  M._t = { sim: k => sim(M._dbg().ss.y, k === undefined ? rd : k), st: () => ({ rd, mine: [...mine], roll: !!roll, done, fin }), cellOf: (f, r) => cellOf(M._dbg().ss.y, f, r), RD, setRd: k => { rd = k; } };
})(window.G);
