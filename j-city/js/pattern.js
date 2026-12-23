// J-City — 새 놀이 12/23: 🚂 칙칙폭폭 무늬 기차 (J12/23-1) · 창조
// [도장] → 🚂 기차 승강장 → 시작 블록을 바라보고 [🚂 무늬 기차] → 기찻길에 기차 칸이 🔴★ 🔵● 🔴★ 🔵● ❓ 처럼 서 있어요
//   승강장에 후보 칸 3개 → 다음에 올 칸 앞 동그라미에 서서 [🔗 연결!] → 딱 맞으면 칙! 칸이 기차 끝에 붙어요(한 판에 3칸)
//   틀리면 그 후보 칸만 흔들흔들(벌 없음). 같은 칸에서 두 번 틀리면 "똑같은 무늬" 칸이 반짝반짝 힌트
//   5판: AB → ABC → AAB → ABB → AABB. 다 이으면 뿌웅~ 기차가 칙칙폭폭 마당을 지나가요
// 함께하기(yard.js 틀): 무늬·후보 자리는 놀이 번호(ss.id)로 두 기기가 똑같이 계산해요. 이은 칸 수(n)만 보내고 더 큰 쪽을 따라가요
//   차례 없이 아무나 연결해요. 누가 틀렸는지는 안 보여 줘요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const KIND = [{ c: 0xe2453c, s: 'star', e: '🔴★' }, { c: 0x3f7bff, s: 'dot', e: '🔵●' }, { c: 0xffc83a, s: 'tri', e: '🟡▲' }, { c: 0x2fb36a, s: 'sq', e: '🟢■' }];
  const RULES = ['AB', 'ABC', 'AAB', 'ABB', 'AABB'], SHOW = [4, 5, 5, 5, 5], FILL = 3, NR = RULES.length, TOTAL = NR * FILL;
  const RAIL = 9, CANF = 4.6, RINGF = 2.6, CANR = [-3.6, 0, 3.6], CEL = 2.6, GO = 4.5;
  const carR = i => -5.0 + i * 1.7, ENGR = -6.9;
  let n = 0, wrong = 0, wrongAt = -1, shake = [0, 0, 0], celT = 0, celK = -1, goT = 0, fin = 0, time = 0, hintT = 0, plans = {}, planId = '';
  // 판 k: 글자 → 종류 (놀이 번호로 섞기), 무늬 줄 seq, 칸마다 후보 3개
  function plan(id, k) {
    if (planId !== id) { planId = id; plans = {}; }
    if (plans[k]) return plans[k];
    const q = j => Y.rnd('pt' + id + ':' + k, j), perm = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(q('p' + i) * (i + 1)) % (i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const rule = RULES[k], L = SHOW[k] + FILL, seq = [];
    for (let i = 0; i < L; i++) seq.push(perm[rule.charCodeAt(i % rule.length) - 65]);
    const cands = [];
    for (let j = 0; j < FILL; j++) {
      const ok = seq[SHOW[k] + j], others = [0, 1, 2, 3].filter(v => v !== ok);
      const drop = Math.floor(q('d' + j) * 3) % 3; others.splice(drop, 1);
      const list = [ok, others[0], others[1]];
      for (let i = 2; i > 0; i--) { const m = Math.floor(q('s' + j + i) * (i + 1)) % (i + 1); [list[i], list[m]] = [list[m], list[i]]; }
      cands.push(list);
    }
    return (plans[k] = { k, rule, show: SHOW[k], seq, cands });
  }
  const roundOf = v => Math.min(NR - 1, Math.floor(v / FILL));
  // 지금 보여 줄 판: 축하하는 동안은 막 끝낸 판
  const shownK = () => (celT > 0 && celK >= 0 ? celK : roundOf(n));
  function standing(ss) { // 내가 선 후보 동그라미 (없으면 -1)
    const q = M.rel(ss.y, P.x, P.z); if (Math.abs(q.f - RINGF) > 1.3) return -1;
    for (let i = 0; i < 3; i++) if (Math.abs(q.r - CANR[i]) < 1.3) return i;
    return -1;
  }
  function advance(ss, to, mine) {
    const was = n; n = Math.min(TOTAL, to); wrong = 0; wrongAt = -1;
    if (n > was) {
      Y.snd('chug');
      if (Math.floor(n / FILL) > Math.floor(was / FILL)) { // 한 판 끝!
        celK = Math.floor((n - 1) / FILL); celT = CEL; setTimeout(() => Y.snd('toot'), 250);
        const c = M.at(ss.y, RAIL, 0); G.FX.fireworks(c.x, ss.y.y + 4, c.z, 3);
        if (n < TOTAL) G.toast('🚂 뿌웅~ 무늬 기차 완성! ' + (celK + 1) + '/' + NR + '판' + (mine ? '' : ' · ' + M.name() + '가 마지막 칸을 이었어요'));
      }
      if (mine) M.send();
    }
  }
  const M = G.Pattern = Y.make({
    pre: 'pat', base: B.PAT, f0: 0, r0: 6, icon: '🚂', title: '무늬 기차 놀이를 해요', play: '무늬 기차', slot: { jh: [1.2, -2], jy: [1.2, 2] },
    tip: '기차 칸 무늬를 보고 다음에 올 칸 앞 동그라미에 서서 [🔗 연결!]',
    extras: () => ({ n }),
    begin() { n = 0; wrong = 0; wrongAt = -1; shake = [0, 0, 0]; celT = 0; celK = -1; goT = 0; fin = 0; hintT = 0; planId = ''; },
    end() { },
    step(dt, ss) {
      if (M.duo() && ss.pd && (ss.pd.n | 0) > n && (ss.pd.n | 0) <= TOTAL) advance(ss, ss.pd.n | 0, false);
      for (let i = 0; i < 3; i++) shake[i] = Math.max(0, shake[i] - dt);
      hintT = Math.max(0, hintT - dt);
      if (celT > 0) { celT -= dt; if (celT <= 0) { celK = -1; if (n >= TOTAL && !goT) { goT = 0.001; Y.snd('toot'); G.toast('🚂 칙칙폭폭~ 다섯 기차를 다 이었어요! 기차가 출발해요'); } } }
      if (goT) {
        goT += dt;
        if (((goT * 4) | 0) !== (((goT - dt) * 4) | 0)) Y.snd('chug');
        if (goT > GO && !fin) { fin = 0.001; const c = M.at(ss.y, RAIL, 0); Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6); G.toast('🎉 무늬 박사! ' + (M.duo() ? '둘이 같이 ' : '') + '기차 다섯 대 완성 · 칙칙폭폭!'); M.finish(); }
      }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > RAIL - 2.2 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(RAIL - 2.6, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    press(ss) {
      if (celT > 0 || goT || n >= TOTAL) return;
      const i = standing(ss);
      if (i < 0) { G.toastOnce('patstand', '🚂 후보 칸 앞 흰 동그라미에 서서 눌러요', 2); return; }
      const k = roundOf(n), pl = plan(ss.id, k), j = n % FILL, pick = pl.cands[j][i], ok = pl.seq[pl.show + j];
      if (pick === ok) { advance(ss, n + 1, true); const c = M.at(ss.y, RAIL, carR(pl.show + j)); G.FX.pop(c.x, ss.y.y + 1.6, c.z, KIND[pick].c, 14, 2.2); }
      else {
        shake[i] = 0.6; Y.snd('oops');
        if (wrongAt !== n) { wrongAt = n; wrong = 0; } wrong++;
        if (wrong >= 2) { hintT = 4; G.toast('💡 반짝이는 칸을 봐요! 무늬가 똑같이 되풀이돼요'); }
        else G.toast('🚂 음… 이 칸은 아닌 것 같아요. 무늬를 다시 봐요!');
      }
    },
    hud(ss) {
      if (fin || ss.end) return { big: '🎉 칙칙폭폭! 무늬 박사', cls: 'go', small: (M.duo() ? '둘이 같이 ' : '') + '기차 다섯 대 완성' };
      if (goT) return { big: '🚂 칙칙폭폭~ 출발!', cls: 'go', small: '다섯 기차를 다 이었어요' };
      const k = shownK();
      if (celT > 0) return { big: '🚂 뿌웅~ 완성!', cls: 'go', small: (k + 1) + '/' + NR + '판 · 다음 기차가 와요' };
      const i = standing(ss), j = n % FILL;
      return { big: i >= 0 ? '이 칸이 다음일까?' : '❓ 다음에 올 칸은?', cls: '', small: (k + 1) + '/' + NR + '판 · ' + (j + 1) + '/' + FILL + '칸 · 무늬를 보고 동그라미에 서요', btn: i >= 0 ? '🔗 연결!' : '🔗 동그라미에 서요' };
    },
    draw
  });

  // ---------- 모형: 기관차 · 기차 칸 8 · 후보 칸 3 · 물음표 칸 · 동그라미 ----------
  let made = false, eng = null, cars = [], cand = [], ghost = null, qTag = null, rings = [];
  const SYMT = [];
  function symTex(k) {
    if (SYMT[k]) return SYMT[k];
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), K = KIND[k];
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 6; g.beginPath(); g.arc(48, 48, 42, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#' + K.c.toString(16).padStart(6, '0'); g.beginPath();
    if (K.s === 'dot') g.arc(48, 48, 24, 0, Math.PI * 2);
    else if (K.s === 'sq') g.rect(26, 26, 44, 44);
    else if (K.s === 'tri') { g.moveTo(48, 20); g.lineTo(76, 72); g.lineTo(20, 72); g.closePath(); }
    else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 28; g[i ? 'lineTo' : 'moveTo'](48 + Math.cos(a) * r, 50 + Math.sin(a) * r); }
    g.fill(); g.lineWidth = 4; g.stroke();
    return (SYMT[k] = new THREE.CanvasTexture(c));
  }
  const WHEELG = Y.merge([[0.22, 0.5, 0.5, 0x2a2a3a, -0.6, 0.25, 0.62], [0.22, 0.5, 0.5, 0x2a2a3a, 0.6, 0.25, 0.62], [0.22, 0.5, 0.5, 0x2a2a3a, -0.6, 0.25, -0.62], [0.22, 0.5, 0.5, 0x2a2a3a, 0.6, 0.25, -0.62], [1.5, 0.12, 1.1, 0x3b2414, 0, 0.5, 0]]);
  function carMesh() {
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.0), mat); body.position.y = 0.95;
    const wh = new THREE.Mesh(WHEELG, Y.VC), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex(0), fog: false, transparent: true }));
    sp.scale.set(0.95, 0.95, 1); sp.position.y = 1.95; g.add(body, wh, sp); g.visible = false; G.scene.add(g);
    return { g, mat, sp, k: -1 };
  }
  const setKind = (c, k) => { if (c.k === k) return; c.k = k; c.mat.color.setHex(KIND[k].c); c.sp.material.map = symTex(k); c.sp.material.needsUpdate = true; };
  const RG = new THREE.RingGeometry(0.8, 1.06, 28); RG.rotateX(-Math.PI / 2);
  const RM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), RMY = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false });
  function model() {
    made = true;
    eng = new THREE.Mesh(Y.merge([[1.6, 0.12, 1.1, 0x3b2414, 0, 0.5, 0], [0.22, 0.6, 0.6, 0x2a2a3a, -0.55, 0.3, 0.62], [0.22, 0.6, 0.6, 0x2a2a3a, 0.55, 0.3, 0.62], [0.22, 0.6, 0.6, 0x2a2a3a, -0.55, 0.3, -0.62], [0.22, 0.6, 0.6, 0x2a2a3a, 0.55, 0.3, -0.62],
      [1.0, 0.75, 0.9, 0x2a2a3a, -0.25, 0.95, 0], [0.7, 1.3, 1.0, 0xe2453c, 0.45, 1.2, 0], [0.8, 0.12, 1.1, 0x3b2414, 0.45, 1.9, 0], [0.4, 0.3, 0.06, 0xbfe6ff, 0.45, 1.4, 0.51], [0.4, 0.3, 0.06, 0xbfe6ff, 0.45, 1.4, -0.51],
      [0.24, 0.6, 0.24, 0x2a2a3a, -0.45, 1.6, 0], [0.36, 0.12, 0.36, 0xffd23f, -0.45, 1.95, 0], [0.12, 0.3, 0.3, 0xffe14d, -0.8, 1.0, 0]]), Y.VC);
    eng.visible = false; G.scene.add(eng);
    for (let i = 0; i < 8; i++) cars.push(carMesh());
    for (let i = 0; i < 3; i++) { cand.push(carMesh()); const r = new THREE.Mesh(RG, RM); r.visible = false; G.scene.add(r); rings.push(r); }
    ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.4, 0.9, 1.0)), new THREE.LineBasicMaterial({ color: 0xffffff })); ghost.visible = false; G.scene.add(ghost);
    qTag = Y.tag('❓', 1.4); qTag.visible = false; G.scene.add(qTag);
  }
  function hide() { if (!made) return; for (const o of [eng, ghost, qTag, ...rings]) o.visible = false; for (const c of cars.concat(cand)) c.g.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz); // 칸 긴 쪽이 r 방향, 기관차 앞(등불)은 왼쪽(-r)
    const k = on ? shownK() : 0, pl = plan(on ? ss.id : 'demo', k), filled = on ? (celT > 0 ? FILL : n - k * FILL) : 0;
    const go = goT ? Math.max(0, goT - 0.6) : 0, slide = -go * go * 1.4, bob = (celT > 0 || goT) ? 1 : 0;
    const put = (o, f, r, h, still) => { const p = M.at(y, f, r + (still ? 0 : slide)); o.position.set(p.x, y.y + h, p.z); o.rotation.set(0, yaw, 0); };
    put(eng, RAIL, ENGR, bob ? Math.abs(Math.sin(time * 9)) * 0.08 : 0); eng.visible = ENGR + slide > -9.5;
    if (bob && ((time * 5) | 0) !== (((time - dt) * 5) | 0)) { const c = M.at(y, RAIL, ENGR + slide - 0.45); G.FX.pop(c.x, y.y + 2.2, c.z, 0xffffff, 3, 0.8); }
    const len = pl.show + Math.min(FILL, filled);
    for (let i = 0; i < 8; i++) {
      const c = cars[i]; c.g.visible = i < len && carR(i) + slide > -9.5;
      if (!c.g.visible) continue;
      setKind(c, pl.seq[i]);
      const hint = hintT > 0 && on && i === pl.show + (n % FILL) - pl.rule.length;
      put(c.g, RAIL, carR(i), (bob ? Math.abs(Math.sin(time * 9 + i)) * 0.1 : 0) + (hint ? Math.abs(Math.sin(time * 6)) * 0.35 : 0));
      c.g.scale.setScalar(hint ? 1 + Math.sin(time * 8) * 0.06 : 1);
    }
    const play = on && celT <= 0 && !goT && n < TOTAL;
    ghost.visible = qTag.visible = play;
    if (play) { put(ghost, RAIL, carR(len), 0.95, 1); const p = M.at(y, RAIL, carR(len)); qTag.position.set(p.x, y.y + 2.3 + Math.sin(time * 3) * 0.12, p.z); }
    const me = play ? standing(ss) : -1;
    for (let i = 0; i < 3; i++) {
      const c = cand[i], r = rings[i]; c.g.visible = r.visible = play;
      if (!play) continue;
      setKind(c, pl.cands[n % FILL][i]);
      put(c.g, CANF, CANR[i] + Math.sin(shake[i] * 40) * shake[i] * 0.4, me === i ? Math.abs(Math.sin(time * 5)) * 0.15 : 0, 1);
      c.g.scale.setScalar(0.62); // 작게: 뒤쪽 기차가 가려지지 않게
      const rp = M.at(y, RINGF, CANR[i]); r.position.set(rp.x, y.y + 0.04, rp.z); r.material = me === i ? RMY : RM;
    }
  }
  M._t = { plan, st: () => ({ n, celT, goT, fin, wrong, hintT }), standing: () => standing(M._dbg().ss), KIND };
})(window.G);
