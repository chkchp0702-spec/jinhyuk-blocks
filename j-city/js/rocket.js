// J-City — 새 놀이 12/25: 🚀 우리가 만든 로켓 타고 달나라 (J12/25-3) · 창조
// [도장] → 🚀 로켓 발사대 → 시작 블록을 바라보고 [🚀 로켓 만들기]
//   마당 여기저기 로켓 조각 4개(🔥 불꽃통 · 🪽 날개 · 🛢 몸통 · 🔺 유리 꼭대기)! 걸어가면 저절로 들어요(한 번에 하나)
//   발사대 가까이 가면 착! 아무 순서로 붙여도 제자리에 붙어요(흐릿한 로켓 그림이 자리를 알려 줘요)
//   다 붙이면 [⬆ 발사 레버!] — 둘이면 3초 안에 둘 다 당겨요 → 유리 꼭대기에 쏙 타고 "10, 9, … 1, 발사!"
//   슝~ 하늘 위 달나라에 내리면 몸이 둥실둥실! 달토끼 절구에서 [🔨 쿵!] 다섯 번(둘이면 번갈아) → 떡 + 두 이름 깃발
//   달에서 40초가 지나거나 깃발을 꽂고 조금 지나면 낙하산으로 사뿐 내려와요
// 함께하기(yard.js 틀): 조각 자리는 놀이 번호로 똑같이. 붙인 조각(a)·든 조각(c)·레버 때(lv)·떡방아 수(h)를 보내 합쳐요
//   발사 시각(ln)은 둘의 레버 때 중 늦은 쪽이라 두 기기가 같아요. 신호 rkt
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const PF = 10, PR = 0, MOON = 46, MR = 6.5, COUNT = 4.5, FLY = 4.5, STAY = 40, DOWN = 6, HITS = 5, BOTH = 3, PICK = 1.3, ATT = 2.8;
  const PARTS = [{ n: '🔥 불꽃통' }, { n: '🪽 날개' }, { n: '🛢 몸통' }, { n: '🔺 유리 꼭대기' }];
  const SPOT = [[3.5, -5.5], [3.5, 5.5], [14, -6], [14, 6], [7, -6.5], [7, 6.5]];
  let att = 0, carry = -1, myLv = -99, ln = 0, hits = 0, flagT = 0, mochi = 0, party = 0, fin = 0, time = 0, setId = '', pos = null, ride = null, mv = { vy: 0, ground: true }, landed = 0, lastPh = '', cheerT = 0;
  function POS(ss) { if (setId === ss.id) return pos; setId = ss.id; const s = SPOT.map((p, i) => i).sort((a, b) => Y.rnd('rk' + ss.id, a) - Y.rnd('rk' + ss.id, b)); pos = PARTS.map((p, i) => SPOT[s[i]]); return pos; }
  const full = () => att === 15;
  const pHits = ss => (M.duo() && ss.pd ? Math.max(0, ss.pd.h | 0) : 0);
  const totalHits = ss => hits + pHits(ss);
  const taken = (ss, i) => (att >> i & 1) || carry === i || (M.duo() && ss.pd && ss.pd.c === i);
  function phase(ss) {
    if (!ln) return full() ? 'ready' : 'build';
    const e = ss.t - ln; if (e < 0) return 'ready';
    if (e < COUNT) return 'count'; if (e < COUNT + FLY) return 'fly';
    const downAt = Math.min(COUNT + FLY + STAY, flagT ? flagT - ln + 7 : 1e9);
    if (e < downAt) return 'moon'; if (e < downAt + DOWN) return 'down'; return 'home';
  }
  const downStart = () => ln + Math.min(COUNT + FLY + STAY, flagT ? flagT - ln + 7 : 1e9);
  const seat = () => (M.who() === 'jy' ? 0.38 : -0.38);
  const moonC = y => { const c = M.at(y, PF, PR); return { x: c.x, y: y.y + MOON, z: c.z }; };
  function rideFn(dt, inp) { ride && ride(dt, inp); }
  rideFn.yard = 1;
  let ssNow = null;
  function moonWalk(dt, inp) { // 달 위: 걷기 + 둥실 점프 (중력이 작아요)
    const c = moonC(ssNow.y), s = Math.sin(P.yaw), co = Math.cos(P.yaw);
    let fx = -s * inp.f + co * inp.r, fz = -co * inp.f - s * inp.r; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    P.x += fx * 3.6 * dt; P.z += fz * 3.6 * dt;
    const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz); if (d > MR - 0.5) { P.x = c.x + dx / d * (MR - 0.5); P.z = c.z + dz / d * (MR - 0.5); }
    if (inp.jump && mv.ground) { mv.vy = 7.2; mv.ground = false; if (Math.random() < 0.5) G.toastOnce('rkjump', '🌙 우와, 둥실~ 달에서는 높이높이 뛰어요!', 20); Y.snd('boing'); }
    mv.vy -= 4.2 * dt; P.y += mv.vy * dt; if (P.y <= c.y) { P.y = c.y; mv.vy = 0; mv.ground = true; }
    P.vy = 0; P.ground = mv.ground;
  }
  function seatRide() { const r = rocketBase(ssNow), p = M.at(ssNow.y, PF, PR + seat()); P.x = p.x; P.z = p.z; P.y = r + 3.45; P.vy = 0; P.ground = true; }
  function chuteRide() { const y = ssNow.y, k = Math.min(1, (ssNow.t - downStart()) / DOWN), c = moonC(y), [sf, sr] = M.who() === 'jy' ? [4, 1.2] : [4, -1.2], g = M.at(y, sf, sr); const e = k * k * (3 - 2 * k); P.x = c.x + (g.x - c.x) * e; P.z = c.z + (g.z - c.z) * e; P.y = c.y + (y.y + 0.02 - c.y) * e; P.vy = 0; P.ground = false; }
  function rocketBase(ss) { const y = ss.y; if (!ln) return y.y + 0.6; const e = ss.t - ln - COUNT; if (e <= 0) return y.y + 0.6 + (e > -0.6 ? Math.sin(time * 60) * 0.02 : 0); if (e < FLY) { const k = e / FLY; return y.y + 0.6 + (MOON - 0.6) * k * k * (3 - 2 * k); } return y.y + MOON; }
  function setRide(ph, fresh) {
    if (ph === 'count' || ph === 'fly') ride = seatRide;
    else if (ph === 'moon') { if (fresh) { const c = moonC(ssNow.y), p = M.at(ssNow.y, PF - 2.2, PR + seat() * 3); P.x = p.x; P.z = p.z; P.y = c.y; mv.vy = 0; mv.ground = true; } ride = moonWalk; }
    else if (ph === 'down') ride = chuteRide;
    else ride = null;
    if (ride && P.zipRide !== rideFn) P.zipRide = rideFn;
    if (!ride && P.zipRide === rideFn) { P.zipRide = null; P.vy = 0; }
  }
  function mergePartner(ss) {
    if (!M.duo() || !ss.pd) return;
    const pa = ss.pd.a | 0; if (pa & ~att & 15) { att |= pa & 15; if (carry >= 0 && att >> carry & 1) carry = -1; Y.snd('ding'); }
    if (M.who() === 'jy' && carry >= 0 && ss.pd.c === carry) { carry = -1; G.toastOnce('rkboth', '🤝 ' + M.name() + '가 먼저 들었어요! 다른 조각을 찾아봐요', 2); }
    const pl = +ss.pd.lv; if (!ln && full() && Number.isFinite(pl) && myLv > 0 && pl > 0 && Math.abs(myLv - pl) <= BOTH) ln = Math.max(myLv, pl) + 0.3;
    const pln = +ss.pd.ln; if (Number.isFinite(pln) && pln > 0 && (!ln || pln < ln)) ln = pln;
    const pf = +ss.pd.fl; if (Number.isFinite(pf) && pf > 0 && (!flagT || pf < flagT)) flagT = pf;
  }
  const M = G.Rocket = Y.make({
    pre: 'rkt', base: B.RKT, f0: 0, r0: 6, icon: '🚀', title: '로켓을 만들어요', play: '로켓 만들기', slot: { jh: [2, -1.5], jy: [2, 1.5] },
    tip: '로켓 조각 4개를 발사대로 가져가요! 걸어가면 저절로 들어요',
    extras: () => ({ a: att, c: carry, lv: +myLv.toFixed(2), ln: +ln.toFixed(2), h: hits, fl: +flagT.toFixed(2) }),
    begin(ss) { ssNow = ss; att = 0; carry = -1; myLv = -99; ln = 0; hits = 0; flagT = 0; mochi = 0; party = 0; fin = 0; setId = ''; POS(ss); landed = 0; lastPh = 'build'; ride = null; cheerT = 0; },
    end(ss) { if (P.zipRide === rideFn) { P.zipRide = null; P.vy = 0; } ride = null; ssNow = null; if (P.y > ss.y.y + 6) { if (!M.put(4, seat() * 3)) M.put(2, 0); } },
    step(dt, ss) {
      ssNow = ss; mergePartner(ss);
      const ph = phase(ss), fresh = ph !== lastPh;
      if (fresh) {
        if (ph === 'count') { Y.snd('click'); G.toast('🚀 유리 꼭대기에 쏙! 10, 9, 8…'); }
        if (ph === 'fly') { Y.snd('boom'); Y.snd('whoosh'); G.toast('🚀 발사! 슝~ 달나라로!'); }
        if (ph === 'moon') { Y.snd('chime'); G.toast('🌙 달나라 도착! 둥실둥실 뛰어 봐요 · 달토끼 절구에서 [🔨 쿵!]'); }
        if (ph === 'down') { Y.snd('pop'); G.toast('🪂 펑! 낙하산을 펴고 사뿐사뿐 집으로~'); }
        if (ph === 'home' && !fin) { fin = 1; Y.snd('fanfare'); const c = M.at(ss.y, 4, 0); G.FX.fireworks(c.x, ss.y.y + 5, c.z, 6); G.toast(flagT ? '🎉 달나라 여행 끝! 달에 우리 깃발이 펄럭여요' : '🎉 달나라 여행 끝! 다음엔 떡방아도 쿵쿵 해 봐요'); M.finish(); }
        lastPh = ph;
      }
      setRide(ph, fresh);
      if (ph === 'count' || ph === 'fly') { const b = rocketBase(ss), c = M.at(ss.y, PF, PR); cheerT -= dt; if (cheerT <= 0) { cheerT = ph === 'fly' ? 0.08 : 0.5; G.FX.pop(c.x + (Math.random() - 0.5) * 0.6, b - 0.2, c.z + (Math.random() - 0.5) * 0.6, Math.random() < 0.5 ? 0xffa53b : 0xffe14d, ph === 'fly' ? 6 : 2, 1.6); } }
      if (ph === 'count') { const n = 10 - Math.floor((ss.t - ln) / (COUNT / 10)); if (n !== landed && n >= 1) { landed = n; Y.snd('tink'); } }
      if (ph === 'moon' && totalHits(ss) >= HITS && !flagT) { flagT = ss.t; mochi = 0.001; Y.snd('yay'); setTimeout(() => Y.snd('clap'), 400); const c = moonC(ss.y); G.FX.fireworks(c.x, c.y + 4, c.z, 5); G.toast('🍡 떡이 다 됐어요! 달에 ' + (M.duo() ? '진혁 ♥ 진율' : G.Net.name(M.who())) + ' 깃발을 꽂았어요'); M.send(); }
      if (mochi) mochi += dt;
      if (ph !== 'build') return;
      // 조각 줍기 · 붙이기
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1 || q.f > 16.5 || q.r < -8.5 || q.r > 8.5) { const o = M.at(ss.y, Math.max(-0.8, Math.min(16.2, q.f)), Math.max(-8.2, Math.min(8.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
      if (carry < 0) { POS(ss).forEach((p, i) => { if (carry < 0 && !taken(ss, i) && Math.hypot(q.f - p[0], q.r - p[1]) < PICK) { carry = i; Y.snd('pop'); G.toast('✋ ' + PARTS[i].n + ' 들었다! 발사대로 가져가요'); M.send(); } }); }
      else if (Math.hypot(q.f - PF, q.r - PR) < ATT) {
        att |= 1 << carry; const i = carry; carry = -1; Y.snd('stamp'); const c = M.at(ss.y, PF, PR); G.FX.pop(c.x, ss.y.y + 1 + i, c.z, 0xffd23f, 14, 2);
        G.toast(full() ? '🚀 로켓 완성! [⬆ 발사 레버!]를 당겨요' + (M.duo() ? ' (둘이 3초 안에)' : '') : '🔧 착! ' + PARTS[i].n + ' 붙였어요 · ' + bits(att) + '/4'); M.send();
      }
    },
    press(ss) {
      const ph = phase(ss);
      if (ph === 'ready' && !ln) {
        const q = M.rel(ss.y, P.x, P.z); if (Math.hypot(q.f - PF, q.r - PR) > 6) { G.toastOnce('rkfar', '🚀 발사대 가까이 가서 레버를 당겨요', 2); return; }
        myLv = ss.t; Y.snd('click');
        if (!M.duo()) { ln = ss.t + 0.3; M.send(); return; }
        const pl = +ss.pd.lv; if (Number.isFinite(pl) && pl > 0 && Math.abs(myLv - pl) <= BOTH) ln = Math.max(myLv, pl) + 0.3;
        else G.toastOnce('rkwait', '⏳ ' + M.name() + '도 3초 안에 레버를 당겨요!', 1.5);
        M.send(); return;
      }
      if (ph === 'moon' && !flagT) {
        const c = moonC(ss.y), m = M.at(ss.y, PF + 2.6, PR), d = Math.hypot(P.x - m.x, P.z - m.z); if (d > 2.8) { G.toastOnce('rkmor', '🐰 달토끼 절구 옆으로 가요', 2); return; }
        if (M.duo() && hits > pHits(ss)) { G.toastOnce('rkturn', '🐰 이번엔 ' + M.name() + ' 차례! 번갈아 쿵쿵', 1.5); return; }
        hits++; pound = 0.35; Y.snd('thud'); G.FX.pop(m.x, c.y + 1, m.z, 0xffffff, 8, 1.6); M.send();
      }
    },
    hud(ss) {
      const ph = phase(ss), duo = M.duo();
      if (ss.end || fin || ph === 'home') return { big: '🎉 달나라 여행 끝!', cls: 'go', small: flagT ? '달에 우리 깃발이 펄럭여요' : '또 놀러 가요' };
      if (ph === 'build') return { big: carry >= 0 ? '✋ ' + PARTS[carry].n + ' → 발사대로!' : '🔧 로켓 조각을 찾아요', cls: '', small: '붙인 조각 ' + bits(att) + '/4' + (duo ? ' (둘이 함께)' : '') + ' · 걸어가면 저절로 들어요' };
      if (ph === 'ready') {
        if (ln) return { big: '🚀 준비~', cls: 'go', small: '' };
        if (duo) { const pl = +ss.pd.lv, pOn = Number.isFinite(pl) && pl > 0 && ss.t - pl < BOTH, mOn = myLv > 0 && ss.t - myLv < BOTH; if (pOn && !mOn) return { big: '👉 ' + M.name() + '가 당겼어요! 지금!', cls: 'go', small: '로켓 완성!', btn: '⬆ 발사 레버!' }; if (mOn) return { big: '⏳ ' + M.name() + '도 레버를!', cls: '', small: '3초 안에 둘 다 당겨요', btn: '⬆ 발사 레버!' }; }
        return { big: '🚀 로켓 완성!', cls: 'go', small: duo ? '둘이 3초 안에 레버를 당겨요' : '레버를 당기면 발사!', btn: '⬆ 발사 레버!' };
      }
      if (ph === 'count') { const n = Math.max(1, 10 - Math.floor((ss.t - ln) / (COUNT / 10))); return { big: n + '…', cls: 'go', small: '두근두근 발사 준비!' }; }
      if (ph === 'fly') return { big: '🚀 발사! 슝~', cls: 'go', small: '달나라로 가요' };
      if (ph === 'moon') {
        const left = Math.max(0, Math.ceil(downStart() - ss.t)), th = totalHits(ss);
        if (flagT) return { big: '🍡 떡 완성! 깃발 펄럭~', cls: 'go', small: left + '초 뒤 낙하산으로 집에 가요' };
        const turn = duo && hits > pHits(ss);
        return { big: turn ? '🐰 ' + M.name() + ' 차례!' : '🐰 떡방아 쿵! ' + th + '/' + HITS, cls: '', small: '둥실 점프는 [점프] · ' + left + '초 남았어요', btn: '🔨 쿵!' };
      }
      return { big: '🪂 사뿐사뿐~', cls: 'go', small: '집으로 내려가요' };
    },
    draw
  });
  const bits = a => (a & 1) + (a >> 1 & 1) + (a >> 2 & 1) + (a >> 3 & 1);
  let pound = 0;

  // ---------- 모형: 발사대 · 로켓 4조각(+흐릿한 자리) · 들고 있는 조각 · 달 · 달토끼 절구 · 깃발 · 낙하산 ----------
  let made = false, pad = null, parts = [], ghosts = [], held = null, peerHeld = null, moon = null, rabbit = null, pestle = null, cake = null, flag = null, flagTag = null, chute = null, stars = [], beacon = null;
  const MAT = c => new THREE.MeshLambertMaterial({ color: c });
  function partGeo(i) {
    if (i === 0) return Y.merge([[1.3, 0.9, 1.3, 0x8a8a8f, 0, 0.45, 0], [0.9, 0.3, 0.9, 0x555555, 0, -0.1, 0], [1.4, 0.12, 1.4, 0xe2453c, 0, 0.9, 0]]);
    if (i === 1) return Y.merge([[1.2, 1.2, 0.12, 0xe2453c, 0.95, 0.7, 0], [1.2, 1.2, 0.12, 0xe2453c, -0.95, 0.7, 0], [0.12, 1.2, 1.2, 0xe2453c, 0, 0.7, 0.95], [0.12, 1.2, 1.2, 0xe2453c, 0, 0.7, -0.95]]);
    if (i === 2) return Y.merge([[1.6, 2.4, 1.6, 0xf4f0e6, 0, 1.2, 0], [1.66, 0.25, 1.66, 0x3f7bd6, 0, 0.4, 0], [1.66, 0.25, 1.66, 0x3f7bd6, 0, 2.0, 0], [0.08, 0.6, 0.6, 0x8fd3ff, -0.82, 1.25, 0]]);
    return null;
  }
  function dome() { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.95, 2.2, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 1.1; gl.renderOrder = 3; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.6, 12), MAT(0xe2453c)); tip.position.y = 2.5; const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.14, 14), MAT(0xffd23f)); ring.position.y = 0.05; g.add(gl, tip, ring); return g; }
  function partObj(i) { if (i === 3) return dome(); const g = new THREE.Group(); g.add(new THREE.Mesh(partGeo(i), Y.VC)); return g; }
  const BASEY = [0, 0.4, 0.95, 3.35]; // 로켓 바닥에서 조각 높이
  function model() {
    made = true;
    pad = new THREE.Mesh(Y.merge([[3.6, 0.3, 3.6, 0x8a8a8f, 0, 0.15, 0], [0.3, 4.4, 0.3, 0xe2453c, 0, 2.2, 2.1], [0.9, 0.14, 0.14, 0xffd23f, 0, 3.6, 1.6], [0.3, 0.7, 0.3, 0x3b2414, 0.9, 0.35, -2.0], [0.14, 0.7, 0.14, 0xe2453c, 0.9, 0.95, -2.0], [0.26, 0.26, 0.26, 0xffd23f, 0.9, 1.35, -2.0]]), Y.VC); pad.visible = false; G.scene.add(pad);
    const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const o = partObj(i); o.visible = false; G.scene.add(o); parts.push(o);
      const g = partObj(i); g.traverse(m => { if (m.isMesh) m.material = gm; }); g.visible = false; G.scene.add(g); ghosts.push(g);
      const s = Y.tag(PARTS[i].n, 2.2); s.visible = false; G.scene.add(s); o.userData.tag = s;
    }
    held = new THREE.Group(); peerHeld = new THREE.Group(); G.scene.add(held, peerHeld);
    moon = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(MR, MR - 0.8, 1.6, 28), MAT(0xb9b5ad)); top.position.y = -0.8; moon.add(top);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(MR - 0.8, 20, 10, 0, 6.29, Math.PI / 2, Math.PI / 2), MAT(0xbdb9b0)); bot.position.y = -1.6; moon.add(bot);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 1.6 + (i % 3) * 1.4, cr = new THREE.Mesh(new THREE.CylinderGeometry(0.5 + (i % 2) * 0.3, 0.5 + (i % 2) * 0.3, 0.05, 14), MAT(0xb3aea5)); cr.position.set(Math.cos(a) * r, 0.01, Math.sin(a) * r); moon.add(cr); }
    moon.visible = false; G.scene.add(moon);
    rabbit = new THREE.Mesh(Y.merge([[0.7, 0.8, 0.6, 0xffffff, 0, 0.4, 0], [0.6, 0.55, 0.55, 0xffffff, 0, 1.05, 0], [0.12, 0.55, 0.16, 0xffffff, 0, 1.55, -0.14], [0.12, 0.55, 0.16, 0xffffff, 0, 1.55, 0.14], [0.13, 0.4, 0.1, 0xffc7d9, -0.02, 1.55, -0.14], [0.13, 0.4, 0.1, 0xffc7d9, -0.02, 1.55, 0.14], [0.06, 0.1, 0.1, 0x222222, -0.29, 1.12, -0.12], [0.06, 0.1, 0.1, 0x222222, -0.29, 1.12, 0.12], [0.06, 0.08, 0.12, 0xff8fb5, -0.29, 0.98, 0]]), Y.VC); rabbit.visible = false; G.scene.add(rabbit);
    pestle = new THREE.Mesh(Y.merge([[0.12, 1.3, 0.12, 0xc8a165, 0, 0.65, 0], [0.42, 0.42, 0.42, 0xa8703f, 0, 1.3, 0]]), Y.VC); pestle.visible = false; G.scene.add(pestle);
    cake = new THREE.Mesh(Y.merge([[0.4, 0.3, 0.4, 0xffffff, -0.3, 0.15, 0], [0.4, 0.3, 0.4, 0xffc7d9, 0.15, 0.15, 0.1], [0.4, 0.3, 0.4, 0xb8e8a0, 0, 0.15, -0.3], [0.9, 0.06, 0.9, 0x6b4423, 0, -0.03, 0]]), Y.VC); cake.visible = false; G.scene.add(cake);
    flag = new THREE.Mesh(Y.merge([[0.1, 3, 0.1, 0xf4f0e6, 0, 1.5, 0], [0.06, 0.9, 1.4, 0xffd23f, 0, 2.5, 0.72]]), Y.VC); flag.visible = false; G.scene.add(flag);
    chute = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.3, 4, 5, i * Math.PI / 3, Math.PI / 3, 0, Math.PI / 2), MAT(i % 2 ? 0xffffff : 0x3f7bd6)); s.scale.y = 0.6; s.position.y = 3.3; chute.add(s); } chute.visible = false; G.scene.add(chute);
    const stTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.font = '26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', 16, 17); return new THREE.CanvasTexture(c); })();
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stTex, transparent: true, fog: false })); s.visible = false; G.scene.add(s); stars.push(s); }
    beacon = Y.tag('🌙 달나라', 3); beacon.visible = false; G.scene.add(beacon);
  }
  function setHeld(g, i) { if (g.userData.i === i) return; while (g.children.length) g.remove(g.children[0]); g.userData.i = i; if (i >= 0) { const o = partObj(i); o.scale.setScalar(0.55); g.add(o); } }
  function hide() { if (!made) return; for (const o of [pad, moon, rabbit, pestle, cake, flag, chute, beacon, held, peerHeld, ...parts, ...ghosts, ...stars]) o.visible = false; for (const o of parts) o.userData.tag.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], rot = -Math.atan2(fz, fx), c = M.at(y, PF, PR), ph = on ? phase(ss) : 'build', base = on ? rocketBase(ss) : y.y + 0.6;
    pad.position.set(c.x, y.y, c.z); pad.rotation.y = rot; pad.visible = true;
    const sp = on ? POS(ss) : null, pd = on && M.duo() ? ss.pd : null;
    for (let i = 0; i < 4; i++) {
      const o = parts[i], g = ghosts[i], tg = o.userData.tag, on4 = on && (att >> i & 1), inHand = on && (carry === i || (pd && pd.c === i));
      g.visible = !!on && !on4 && ph === 'build'; g.position.set(c.x, y.y + 0.6 + BASEY[i], c.z); g.rotation.y = rot;
      if (on4 || !on) { o.visible = !on ? false : true; o.position.set(c.x, base + BASEY[i], c.z); o.rotation.y = rot; tg.visible = false; }
      else if (inHand) { o.visible = false; tg.visible = false; }
      else { const p = M.at(y, sp[i][0], sp[i][1]); o.visible = true; o.position.set(p.x, y.y + 0.15 + Math.abs(Math.sin(time * 2 + i)) * 0.25, p.z); o.rotation.y = rot + time * 0.8; tg.visible = true; tg.position.set(p.x, y.y + 3.8 + i * 0.05, p.z); }
    }
    // 들고 있는 조각: 머리 위에
    setHeld(held, on && ph === 'build' ? carry : -1); held.visible = held.userData.i >= 0; if (held.visible) { held.position.set(P.x, P.y + 2.05, P.z); held.rotation.y = time * 2; }
    const op = G.Net.peers[G.Net.other(M.who())]; setHeld(peerHeld, pd && ph === 'build' && Number.isInteger(pd.c) && pd.c >= 0 && pd.c < 4 ? pd.c : -1); peerHeld.visible = peerHeld.userData.i >= 0 && !!op; if (peerHeld.visible) { peerHeld.position.set(op.x, op.y + 2.05, op.z); peerHeld.rotation.y = time * 2; }
    // 달 · 달토끼 · 깃발 (발사하면 보여요)
    const showMoon = on && ln && ph !== 'ready' && ph !== 'home', mc = moonC(y);
    moon.visible = rabbit.visible = pestle.visible = beacon.visible = !!showMoon;
    if (showMoon) {
      moon.position.set(mc.x, mc.y, mc.z); moon.rotation.y = rot;
      const rp = M.at(y, PF + 2.6, PR + 0.9); rabbit.position.set(rp.x, mc.y, rp.z); rabbit.rotation.y = rot + Math.PI / 2;
      const mp = M.at(y, PF + 2.6, PR); pestle.position.set(mp.x, mc.y + 0.4 + (pound > 0 ? 0 : 0.5 + Math.sin(time * 3) * 0.1), mp.z); pestle.rotation.set(0, rot, pound > 0 ? 0 : 0.35);
      if (!pestle.userData.m) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.8, 14), MAT(0x8b5a2b)); m.visible = true; G.scene.add(m); pestle.userData.m = m; }
      pestle.userData.m.visible = true; pestle.userData.m.position.set(mp.x, mc.y + 0.4, mp.z);
      beacon.position.set(mc.x, mc.y - 3.2, mc.z);
      cake.visible = !!mochi; if (mochi) { cake.position.set(mp.x, mc.y + 0.85 + Math.abs(Math.sin(time * 4)) * 0.15, mp.z); cake.rotation.y = time; }
      flag.visible = !!flagT; if (flagT) { const fp = M.at(y, PF - 2.4, PR + 2.4); flag.position.set(fp.x, mc.y, fp.z); flag.rotation.set(0, rot + Math.sin(time * 2) * 0.1, 0); if (!flagTag) { flagTag = Y.tag(M.duo() || (ss.pd && ss.pd.h) ? '진혁 ♥ 진율' : G.Net.name(M.who()), 2.6); G.scene.add(flagTag); } flagTag.visible = true; flagTag.position.set(fp.x, mc.y + 3.6, fp.z); } else if (flagTag) flagTag.visible = false;
      stars.forEach((s, i) => { s.visible = true; const a = i * 0.45 + time * 0.05; s.position.set(mc.x + Math.cos(a) * 11, mc.y + 2 + (i % 5) * 2.2, mc.z + Math.sin(a) * 11); const k = 0.7 + Math.abs(Math.sin(time * 3 + i)) * 0.4; s.scale.set(k, k, 1); });
    } else { cake.visible = flag.visible = false; if (flagTag) flagTag.visible = false; if (pestle.userData.m) pestle.userData.m.visible = false; stars.forEach(s => { s.visible = false; }); }
    if (pound > 0) pound -= dt;
    parts[3].children[2].visible = !(on && (ph === 'count' || ph === 'fly')); // 탄 동안엔 발밑 노란 테를 숨겨 바깥이 잘 보이게
    // 낙하산: 내려갈 때 머리 위에
    chute.visible = !!(on && ph === 'down'); if (chute.visible) { chute.position.set(P.x, P.y, P.z); chute.rotation.y = time * 0.5; }
    if (on && ph === 'home') { for (const o of parts) o.visible = false; }
  }
  M._t = { moon: () => moon && { v: moon.visible, p: moon.position.toArray(), c: moon.children.length, inScene: !!moon.parent }, st: () => ({ att, carry, ln, hits, flagT, ph: M._dbg().ss ? phase(M._dbg().ss) : '' }), pos: () => POS(M._dbg().ss), set: o => { if ('att' in o) att = o.att; if ('ln' in o) ln = o.ln; if ('hits' in o) hits = o.hits; } };
})(window.G);
