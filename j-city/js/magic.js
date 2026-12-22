// J-City — 새 놀이 12/22 저녁: 🎩 토끼 마술사 컵 속 구슬 (J12/22-6) · 창조
// [도장] → 🎩 마술 무대 → 시작 블록을 바라보고 [🎩 컵 속 구슬] → 토끼 마술사가 별 구슬을 컵 하나에 쏙 숨기고 빙글빙글 섞어요
//   섞기가 끝나면 "어디 있게?" 5초 — 구슬이 있을 것 같은 컵 앞 동그라미에 서요(단추 없이 서 있기만). 컵이 번쩍 들리면 짠!
//   맞으면 ⭐ + 폭죽, 틀리면 "아깝다~ 여기 있었지!"만(벌 없음). 둘 다 맞히면 폭죽 두 번
//   모두 8판: 1~5판은 컵 3개(섞기 3·4·5·6·7번), 6~8판은 컵 4개. 처음엔 아주 천천히 섞어요
// 함께하기(yard.js 틀): 섞는 순서는 놀이 번호(ss.id)로 두 기기가 똑같이 계산해요. 맞힌 판·별 수만 보내요
//   누가 틀렸는지는 따로 안 보여 주고, 별은 둘이 합친 수만 보여 줘요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const SW = [3, 4, 5, 6, 7, 4, 5, 6], SD = [1.25, 1.15, 1.05, 1.0, 0.95, 1.15, 1.05, 1.0], CUPS = k => (k < 5 ? 3 : 4);
  const SHOW = 2.6, CHOOSE = 5, REVEAL = 3.2, START = 1.2, CF = 7;
  const slotR = (n, s) => (s - (n - 1) / 2) * 3;
  let plan = null, planId = '', res = {}, stars = 0, fin = 0, time = 0, partner = {}, cheer = {};
  // 판마다: 시작 시각 · 컵 수 · 구슬 컵 · 섞기 목록 → 단계 시각
  function makePlan(id) {
    const out = []; let t = START;
    for (let k = 0; k < SW.length; k++) {
      const n = CUPS(k), q = j => Y.rnd('mg' + id + ':' + k, j), ball = Math.floor(q('b') * n) % n, sw = [];
      for (let j = 0; j < SW[k]; j++) { const a = Math.floor(q('a' + j) * n) % n; let b = Math.floor(q('c' + j) * (n - 1)) % (n - 1); if (b >= a) b++; sw.push([a, b]); }
      const r = { k, n, ball, sw, dur: SD[k], t0: t }; r.t1 = t + SHOW; r.t2 = r.t1 + SW[k] * SD[k]; r.t3 = r.t2 + CHOOSE; r.t4 = r.t3 + REVEAL;
      out.push(r); t = r.t4 + 0.6;
    }
    return out;
  }
  const PL = ss => { if (planId !== ss.id) { planId = ss.id; plan = makePlan(ss.id); } return plan; };
  function roundAt(ss) { const pl = PL(ss); for (const r of pl) if (ss.t < r.t4 + 0.6) return r; return null; }
  // 시각 u 의 컵 자리: slotOf[컵] (+ 섞는 중이면 움직이는 비율)
  function cupState(r, u) {
    const slot = []; for (let i = 0; i < r.n; i++) slot.push(i);
    let mv = null;
    if (u >= r.t1) for (let j = 0; j < r.sw.length; j++) {
      const s0 = r.t1 + j * r.dur, s1 = s0 + r.dur;
      const [a, b] = r.sw[j], ca = slot.indexOf(a), cb = slot.indexOf(b);
      if (u >= s1) { slot[ca] = b; slot[cb] = a; continue; }
      if (u >= s0) mv = { ca, cb, a, b, p: (u - s0) / r.dur };
      break;
    }
    return { slot, mv };
  }
  const ballSlot = r => cupState(r, r.t2 + 0.01).slot[r.ball];
  function pick(ss, r) { // 내가 선 컵 자리(없으면 -1)
    const q = M.rel(ss.y, P.x, P.z); if (q.f < CF - 4.2 || q.f > CF - 0.6) return -1;
    let best = -1, bd = 1.45; for (let s = 0; s < r.n; s++) { const d = Math.abs(q.r - slotR(r.n, s)); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  const M = G.Magic = Y.make({
    pre: 'mgc', base: B.MAGIC, f0: 0, r0: 6, icon: '🎩', title: '토끼 마술사 컵 놀이를 해요', play: '컵 속 구슬', slot: { jh: [2.4, -1.6], jy: [2.4, 1.6] },
    tip: '구슬이 든 컵을 눈으로 따라가요! 섞기가 끝나면 그 컵 앞 동그라미에 서요',
    extras: () => ({ r: res, s: stars }),
    begin(ss) { res = {}; stars = 0; fin = 0; partner = {}; cheer = {}; planId = ''; PL(ss); },
    end() { },
    step(dt, ss) {
      const r = roundAt(ss);
      if (M.duo() && ss.pd && ss.pd.r && typeof ss.pd.r === 'object') for (const k in ss.pd.r) { const kk = k | 0; if (kk >= 0 && kk < 8) partner[kk] = ss.pd.r[k] ? 1 : 0; }
      if (r && ss.t >= r.t3 && res[r.k] === undefined) {
        const mine = pick(ss, r), ok = mine >= 0 && mine === ballSlot(r); res[r.k] = ok ? 1 : 0;
        const c = M.at(ss.y, CF, slotR(r.n, ballSlot(r)));
        if (ok) { stars++; Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 4, c.z, 3); G.toast('✨ 짠! 맞았어요! ⭐ 별 하나'); }
        else if (mine < 0) { Y.snd('oops'); G.toast('🎩 컵 앞 동그라미에 서야 해요~ 구슬은 여기 있었지!'); }
        else { Y.snd('oops'); G.toast('🐰 아깝다~ 구슬은 여기 있었지! 다음 판에 또!'); }
        M.send();
      }
      if (r && M.duo() && res[r.k] === 1 && partner[r.k] === 1 && !cheer[r.k] && ss.t < r.t4) {
        cheer[r.k] = 1; const c = M.at(ss.y, CF + 2, 0); setTimeout(() => G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6), 400); Y.snd('clap'); G.toast('🎉 둘 다 맞혔어요! 폭죽 두 번 펑펑!');
      }
      const pl = PL(ss), last = pl[pl.length - 1];
      if (!fin && ss.t > last.t4 + 0.3) {
        fin = 0.001; const c = M.at(ss.y, CF + 2, 0), all = stars + (M.duo() ? Math.max(0, ss.pd && ss.pd.s | 0) : 0);
        Y.snd('yay'); setTimeout(() => Y.snd('clap'), 300); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6);
        G.toast('🎩 마술 쇼 끝! ' + (M.duo() ? '둘이 합쳐 ' : '') + '⭐ ' + all + '개 · 토끼 마술사가 인사해요'); M.finish();
      }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > CF - 0.4 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(CF - 0.6, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    hud(ss) {
      const r = roundAt(ss), all = stars + (M.duo() && ss.pd ? Math.max(0, ss.pd.s | 0) : 0), st = '⭐ ' + all + (M.duo() ? ' (둘이 합쳐)' : '');
      if (ss.end || fin || !r) return { big: '🎩 마술 쇼 끝!', cls: 'go', small: st };
      const head = (r.k + 1) + '/8판 · 컵 ' + r.n + '개 · ';
      if (ss.t < r.t0 + 0.2) return { big: '🐰 다음 판!', cls: '', small: head + st };
      if (ss.t < r.t1) return { big: '👀 구슬을 잘 봐요!', cls: '', small: head + st };
      if (ss.t < r.t2) return { big: '🌀 빙글빙글~', cls: '', small: head + '눈으로 컵을 따라가요 · ' + st };
      if (ss.t < r.t3) { const p = pick(ss, r); return { big: '어디 있게? ' + Math.ceil(r.t3 - ss.t), cls: 'go', small: p < 0 ? '컵 앞 동그라미에 서요!' : '이 컵이야? 그대로 서 있어요 · ' + st }; }
      return { big: res[r.k] ? '✨ 짠! 맞았어요' : '🐰 아깝다~', cls: res[r.k] ? 'go' : '', small: head + st };
    },
    draw
  });

  // ---------- 모형: 토끼 마술사 · 큰 컵 · 별 구슬 · 서는 동그라미 ----------
  let rabbit = null, cups = [], ball = null, rings = [], table = null, made = false;
  const CUPM = new THREE.MeshLambertMaterial({ color: 0xe2453c }), BAND = new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x4a3000 });
  const RG = new THREE.RingGeometry(0.75, 1.0, 28); RG.rotateX(-Math.PI / 2);
  const RM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), RMY = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false });
  function model() {
    made = true;
    const g = new THREE.Group(), R = [];
    R.push([1.0, 1.2, 0.8, 0xffffff, 0, 0.9, 0], [0.8, 0.8, 0.7, 0xffffff, 0, 1.9, 0], [0.22, 0.9, 0.12, 0xffffff, -0.22, 2.7, 0], [0.22, 0.9, 0.12, 0xffffff, 0.22, 2.7, 0], [0.12, 0.6, 0.06, 0xffb0c8, -0.22, 2.7, -0.05], [0.12, 0.6, 0.06, 0xffb0c8, 0.22, 2.7, -0.05]);
    R.push([0.12, 0.12, 0.05, 0x1a1008, -0.18, 2.0, -0.36], [0.12, 0.12, 0.05, 0x1a1008, 0.18, 2.0, -0.36], [0.12, 0.08, 0.05, 0xff8fc4, 0, 1.85, -0.37], [1.02, 0.5, 0.82, 0x6a2a8a, 0, 1.05, 0], [0.3, 0.3, 0.05, 0xffd23f, 0, 1.3, -0.42]);
    R.push([0.3, 0.5, 0.3, 0xffffff, -0.3, 0.25, 0], [0.3, 0.5, 0.3, 0xffffff, 0.3, 0.25, 0], [0.35, 0.35, 0.35, 0xffffff, 0, 0.6, 0.45]);
    const body = new THREE.Mesh(Y.merge(R), Y.VC);
    const hat = new THREE.Mesh(Y.merge([[1.0, 0.08, 1.0, 0x1a1a2a, 0, 0, 0], [0.62, 0.7, 0.62, 0x1a1a2a, 0, 0.38, 0], [0.64, 0.14, 0.64, 0xe2453c, 0, 0.12, 0]]), Y.VC); hat.position.set(0, 2.35, 0.08); hat.rotation.z = 0.15;
    const arm = new THREE.Group(), wand = new THREE.Mesh(Y.merge([[0.2, 0.55, 0.2, 0xffffff, 0, -0.25, 0], [0.07, 0.07, 0.8, 0x1a1a2a, 0, -0.5, -0.4], [0.1, 0.1, 0.12, 0xffffff, 0, -0.5, -0.82]]), Y.VC);
    arm.add(wand); arm.position.set(0.6, 1.4, 0); g.add(body, hat, arm); g.userData = { arm, hat };
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xfff6a0 })); star.position.set(0.6, 0.9, -0.82); arm.add(star); g.userData.star = star;
    rabbit = g; G.scene.add(g);
    table = new THREE.Mesh(Y.merge([[1.6, 0.15, 1.2, 0x6a2a8a, 0, 1.0, 0], [0.15, 1.0, 0.15, 0x3b2414, 0, 0.5, 0], [1.0, 0.1, 1.0, 0x3b2414, 0, 0.05, 0], [1.64, 0.4, 0.04, 0xffd23f, 0, 0.82, -0.6]]), Y.VC); G.scene.add(table);
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group(), body2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.9, 1.5, 20), CUPM); body2.position.y = 0.75;
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.14, 20), BAND); b1.position.y = 0.2;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), BAND); knob.position.y = 1.58;
      c.add(body2, b1, knob); c.visible = false; G.scene.add(c); cups.push(c);
      const rg = new THREE.Mesh(RG, RM); rg.visible = false; G.scene.add(rg); rings.push(rg);
    }
    ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x9a7000 })); ball.visible = false; G.scene.add(ball);
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: 0xffffff })); sp.position.y = 0.5; ball.add(sp);
  }
  function hide() { if (!made) return; for (const o of [rabbit, table, ball, ...cups, ...rings]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz);
    const rc = M.at(y, CF + 2.6, 0); rabbit.visible = true; rabbit.position.set(rc.x, y.y, rc.z); rabbit.rotation.y = yaw + Math.PI;
    const tc = M.at(y, CF + 2.6, 1.6); table.visible = true; table.position.set(tc.x, y.y, tc.z); table.rotation.y = yaw;
    const r = on ? roundAt(ss) : null, u = on ? ss.t : 0, ud = rabbit.userData;
    ud.arm.rotation.x = r && u >= r.t1 && u < r.t2 ? Math.sin(time * 9) * 0.6 - 0.4 : r && u >= r.t3 ? -1.2 : Math.sin(time * 1.5) * 0.1;
    ud.hat.position.y = 2.35 + (fin ? Math.abs(Math.sin(time * 4)) * 0.3 : 0);
    rabbit.position.y = y.y + (fin || (r && u >= r.t3 && res[r.k]) ? Math.abs(Math.sin(time * 7)) * 0.35 : 0);
    if (fin) rabbit.rotation.x = Math.sin(time * 3) * 0.25; else rabbit.rotation.x = 0;
    const n = r ? r.n : 3;
    if (!r) { // 쉬는 동안: 컵 3개가 나란히
      for (let i = 0; i < 4; i++) { const c = cups[i]; c.visible = i < 3; if (c.visible) { const p = M.at(y, CF, slotR(3, i)); c.position.set(p.x, y.y, p.z); c.rotation.set(0, 0, 0); } rings[i].visible = false; }
      ball.visible = false; return;
    }
    const cs = cupState(r, u), lift = u < r.t0 + 0.4 ? 0 : u < r.t1 - 0.8 ? Math.min(1, (u - r.t0 - 0.4) / 0.4) : u < r.t1 ? Math.max(0, (r.t1 - u) / 0.8) : u >= r.t3 ? Math.min(1, (u - r.t3) / 0.35) : 0;
    for (let i = 0; i < 4; i++) {
      const c = cups[i]; c.visible = i < n; if (!c.visible) { rings[i].visible = false; continue; }
      let f = CF, rr = slotR(n, cs.slot[i]);
      if (cs.mv && (i === cs.mv.a || i === cs.mv.b)) {
        const from = i === cs.mv.a ? cs.mv.ca : cs.mv.cb, to = i === cs.mv.a ? cs.mv.cb : cs.mv.ca, e = cs.mv.p < 0.5 ? 2 * cs.mv.p * cs.mv.p : 1 - Math.pow(-2 * cs.mv.p + 2, 2) / 2;
        rr = slotR(n, from) + (slotR(n, to) - slotR(n, from)) * e; f = CF + Math.sin(cs.mv.p * Math.PI) * (i === cs.mv.a ? 1.3 : -1.3);
      }
      const p = M.at(y, f, rr), up = (i === r.ball || u >= r.t3) ? lift : (u < r.t1 ? lift * 0.0 : 0);
      c.position.set(p.x, y.y + up * 1.7, p.z); c.rotation.set(0, time * 0.3 * (cs.mv ? 3 : 0), up * 0.25);
      if (i === r.ball) { ball.visible = up > 0.2; ball.position.set(p.x, y.y + 0.38 + (up > 0.5 && u >= r.t3 && res[r.k] ? Math.abs(Math.sin(time * 6)) * 0.4 : 0), p.z); ball.rotation.y = time * 2; }
      // 서는 동그라미(컵 앞)
      const rg = rings[i], s = cs.slot[i], rp = M.at(y, CF - 2.3, slotR(n, s));
      rg.visible = u >= r.t2 - 0.2 && u < r.t4; rg.position.set(rp.x, y.y + 0.04, rp.z);
      const me = u < r.t3 + 0.01 ? pick(ss, r) === s : false; rg.material = me ? RMY : RM; rg.scale.setScalar(me ? 1 + Math.sin(time * 8) * 0.06 : 1);
    }
    if (lift <= 0.2) ball.visible = false;
  }
  M._t = { makePlan, cupState, ballSlot, roundAt: () => roundAt(M._dbg().ss), st: () => ({ res, stars, fin, partner }) };
})(window.G);
