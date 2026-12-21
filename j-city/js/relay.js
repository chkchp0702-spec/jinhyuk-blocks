// J-City — 새 놀이 12/21: 🏃 이어달리기 바통 (J12/21-3) · 창조
// [도장] → 🏃 달리기 트랙 → 시작 블록을 바라보고 [🏃 이어달리기] → 3·2·1 출발!
//   첫째 주자가 바통을 들고 반 바퀴(허들은 저절로 폴짝) → 노란 바통 자리에서 [🤝 바통!] 짝! → 둘째 주자가 통통 허들·얼음길을 지나 결승 줄까지
//   둘째 주자 구간엔 뒤에서 바람이 살살 밀어 줘요. 기록은 '우리 팀 기록'만 보여 주고, 누가 몇 초 뛰었는지는 안 보여 줘요
//   지난 최고 기록은 반짝 유령 별이 되어 같이 달려요. 유령을 이기면 폭죽! 지면 아무 표시 없이 "한 번 더!"
//   혼자면 순둥이 골렘이 첫째 주자를 해 줘요
// 함께하기(yard.js 틀): 누가 첫째인지는 놀이 번호로 정해요. 각자 내 진행(s)·바통 넘김(b)·도착 기록(fin)만 보내요. 시계는 같은 시각(ss.t)으로 재요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const T0 = 3.2, ZONE_F = 11, GOLEM_V = 4.3, WIND = 1.12, KEY = 'jc-relay-best';
  // 트랙 가운데 줄 (f, r): 출발 줄(왼쪽 곧은길) → 먼 쪽 굽은길 → 오른쪽 곧은길(바통 자리) → 가까운 쪽 굽은길 → 다시 출발 줄(도착)
  const PATH = [[6, -3.5], [16, -3.5], [18.6, -2.4], [19.3, 0], [18.6, 2.4], [16, 3.5], [ZONE_F, 3.5], [4, 3.5], [1.4, 2.4], [0.7, 0], [1.4, -2.4], [4, -3.5], [6, -3.5]];
  const SEG = [], CUM = [0];
  for (let i = 0; i < PATH.length - 1; i++) { const a = PATH[i], b = PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); SEG.push(l); CUM.push(CUM[i] + l); }
  const L = CUM[CUM.length - 1], SZ = CUM[6]; // 한 바퀴 · 바통 자리까지
  const at = s => { s = Math.max(0, Math.min(L, s)); let i = 0; while (i < SEG.length - 1 && CUM[i + 1] < s) i++; const q = (s - CUM[i]) / SEG[i], a = PATH[i], b = PATH[i + 1]; return { f: a[0] + (b[0] - a[0]) * q, r: a[1] + (b[1] - a[1]) * q, dir: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  function proj(f, r, s0, s1) { // 가운데 줄에서 가장 가까운 곳 (s0~s1 사이만)
    let best = s0, bd = 1e9;
    for (let s = Math.max(0, s0); s <= Math.min(L, s1); s += 0.25) { const p = at(s), d = Math.hypot(p.f - f, p.r - r); if (d < bd) { bd = d; best = s; } }
    return { s: best, d: bd };
  }
  const load = () => { try { const v = +localStorage.getItem(KEY); return v > 3 && v < 300 ? v : 0; } catch (e) { return 0; } };
  const save = v => { try { localStorage.setItem(KEY, v.toFixed(2)); } catch (e) { } };
  let role = 1, s = 0, hasB = false, passed = false, passT = 0, nearT = 0, done = 0, rec = 0, best0 = 0, golemS = 0, golemWait = false, wind = false, spd0 = 1, time = 0, lastGo = -1, cheer = 0, theirB = false;
  const first = (id) => (Y.rnd(id, 1) < 0.5 ? 'jh' : 'jy');
  const clock = ss => Math.max(0, (ss.t || 0) - T0);
  function setWind(on) { if (on === wind) return; wind = on; if (on) { spd0 = P.speedMul || 1; if (spd0 === 1) P.speedMul = WIND; } else if (P.speedMul === WIND) P.speedMul = spd0 === WIND ? 1 : spd0; }
  function place(ss, f, r) { const p = M.at(ss.y, f, r), [fx, fz] = Y.DIRS[ss.y.d]; if (!P.hit(p.x, ss.y.y + 0.02, p.z)) { P.x = p.x; P.z = p.z; P.y = ss.y.y + 0.02; P.vy = 0; } P.yaw = Math.atan2(-fx, -fz); P.pitch = 0; }
  function setRole(ss) {
    const duo = M.duo(); role = duo ? (first(ss.id) === M.who() ? 1 : 2) : 2;
    if (role === 1) { s = 0; hasB = true; place(ss, 5, -3.5 + (M.who() === 'jy' ? 0.8 : -0.8)); }
    else { s = SZ; hasB = false; place(ss, ZONE_F - 0.5, 3.5); } // 바통 자리에서 주자가 오는 쪽(먼 쪽)을 봐요
  }
  function finish(ss, t, mine) {
    if (done) return; done = 0.001; rec = t; setWind(false);
    const c = M.at(ss.y, 10, 0), won = best0 && t < best0 - 0.05;
    if (!best0 || t < best0) save(t);
    Y.snd('yay');
    if (!best0) { G.toast('🏁 도착! 우리 팀 첫 기록 ' + t.toFixed(1) + '초! 다음엔 반짝 유령 별이랑 달려요'); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 5); }
    else if (won) { G.toast('🎉 유령 별을 이겼어요! 우리 팀 새 기록 ' + t.toFixed(1) + '초!'); G.FX.fireworks(c.x, ss.y.y + 6, c.z, M.duo() ? 9 : 6); Y.snd('gem'); }
    else G.toast('🏁 도착! 우리 팀 ' + t.toFixed(1) + '초. 한 번 더 달려 볼까요?');
    if (mine) M.send();
    M.finish();
  }
  function pass(ss) {
    if (role !== 1 || passed || s < SZ - 2.2) return;
    passed = true; hasB = false; passT = time; Y.snd('clap'); Y.snd('pop');
    const p = M.at(ss.y, ZONE_F, 3.5); G.FX.pop(p.x, ss.y.y + 0.6, p.z, 0xffd23f, 18, 3);
    G.toast('🤝 바통 짝! ' + M.name() + ', 달려라~!'); M.send();
  }
  function ride() { P.vy = 0; P.ground = true; } ride.yard = 1;
  const M = G.Relay = Y.make({
    pre: 'rly', base: B.RELAY, f0: 0, r0: 5, icon: '🏃', title: '이어달리기를 해요', play: '이어달리기', slot: { jh: [ZONE_F - 0.5, 2.8], jy: [ZONE_F - 0.5, 4.2] },
    tip: '바통을 들고 트랙을 달려요!',
    extras: () => ({ s: +s.toFixed(1), b: passed ? 1 : 0, fin: done ? +rec.toFixed(2) : 0, r: role }),
    begin(ss) {
      s = SZ; hasB = false; passed = false; done = 0; rec = 0; golemS = 0; golemWait = false; nearT = 0; lastGo = -1; theirB = false; cheer = 0; best0 = load();
      setRole(ss); if (role === 2 && !M.duo()) G.toastOnce('rlsolo', '🗿 혼자면 순둥이 골렘이 첫째 주자! 노란 바통 자리에서 기다려요', 6);
    },
    end() { setWind(false); if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } },
    step(dt, ss) {
      const duo = M.duo(), t = clock(ss), go = ss.t >= T0;
      // 둘이 하게 되면(형제가 나중에 들어오면) 맡은 일을 다시 정해요 — 출발 전에만
      const want = duo ? (first(ss.id) === M.who() ? 1 : 2) : 2;
      if (want !== role && !go && !done) setRole(ss);
      if (duo && ss.pd.fin > 3 && !done) finish(ss, +ss.pd.fin, false);
      if (done) { setWind(false); return; }
      if (!go) { const n = Math.ceil(T0 - ss.t); if (n !== lastGo) { lastGo = n; if (n > 0 && n <= 3) Y.snd('drum'); } P.vy = Math.min(P.vy, 0); const p = M.rel(ss.y, P.x, P.z); if (role === 1 && p.f > 5.8) place(ss, 5, p.r < -3.5 ? -4.3 : -2.7); return; }
      if (lastGo !== 0) { lastGo = 0; Y.snd('bell'); G.toast(role === 1 ? '🏃 출발! 바통을 들고 노란 바통 자리까지!' : duo ? '🙌 ' + Y.josa(M.name(), '이가', '가') + ' 바통을 가져와요. 노란 자리에서 기다려요!' : '🗿 골렘 출발! 노란 자리에서 기다려요'); }
      const p = M.rel(ss.y, P.x, P.z);
      // 내 진행: 바통을 들고 있을 때만 앞으로 (지름길 막기: 앞쪽 6칸 안에서만 찾아요)
      if (hasB) { const q = proj(p.f, p.r, s - 2, s + 6); if (q.d < 3.6 && q.s > s) s = q.s; }
      if (role === 1) {
        if (!passed && s >= SZ - 2.2) { nearT += dt; if (nearT > 1.4) pass(ss); } // 바통 자리에 오면 저절로도 짝!
        if (passed) setWind(false);
      } else {
        // 바통 받기: 형제가 넘겼거나(신호 b) 골렘이 도착했을 때
        if (!hasB) {
          if (duo && ss.pd.b && !theirB) { theirB = true; hasB = true; s = SZ; Y.snd('clap'); G.toast('🤝 바통 받았다! 결승 줄까지 달려요!'); }
          if (!duo) { golemS = Math.min(SZ, t * GOLEM_V); if (golemS >= SZ - 0.5) { golemWait = true; const gp = M.at(ss.y, ZONE_F, 3.5); if (Math.hypot(P.x - gp.x, P.z - gp.z) < 3.4) { hasB = true; s = SZ; golemWait = false; Y.snd('clap'); G.FX.pop(gp.x, ss.y.y + 0.6, gp.z, 0xffd23f, 18, 3); G.toast('🗿 골렘: "바통 짝! 달려라~"'); } } }
          if (!duo && !hasB && golemWait) G.toastOnce('rlwait', '🗿 골렘이 바통 자리에서 기다려요! 노란 줄로 와요', 4);
        }
        setWind(hasB);
        if (hasB && s >= L - 0.35) finish(ss, t, true);
      }
    },
    hud(ss) {
      if (ss.end || done) return { big: '🏁 ' + rec.toFixed(1) + '초', cls: 'go', small: best0 && rec < best0 - 0.05 ? '유령 별을 이겼어요!' : '우리 팀 기록' };
      if (ss.t < T0) { const n = Math.ceil(T0 - ss.t); return { big: n > 3 ? '준비~' : String(n), cls: 'stop', small: role === 1 ? '나는 첫째 주자! 바통을 들고 출발 줄에 서요' : (M.duo() ? '나는 둘째 주자! 노란 바통 자리에서 기다려요' : '나는 둘째 주자! 골렘이 바통을 가져와요') }; }
      const t = clock(ss), tgt = !hasB ? (role === 1 ? null : at(SZ)) : role === 1 ? at(Math.min(SZ, s + 4)) : at(Math.min(L, s + 4)), pp = tgt && M.at(ss.y, tgt.f, tgt.r);
      const ar = pp ? Y.arrow(pp.x, pp.z) + ' ' : '';
      const small = role === 1 ? (passed ? '📣 ' + M.name() + ' 힘내라!' : ar + (s >= SZ - 6 ? '노란 바통 자리까지!' : '바통 들고 달려요')) : !hasB ? '🙌 바통을 기다려요' : ar + (s > L - 8 ? '결승 줄까지 쭈욱~!' : '달려요! 바람이 밀어 줘요 🍃');
      const btn = role === 1 && !passed && s >= SZ - 2.2 ? '🤝 바통!' : '';
      return { big: '⏱ ' + t.toFixed(1) + '초', cls: '', small, btn };
    },
    press(ss) { pass(ss); },
    draw
  });

  // ---------- 모형: 바통 · 골렘 · 유령 별 · 결승 테이프 · 바람 ----------
  let g = null, baton = null, golem = null, ghost = null, tape = null, leaves = [], gTag = null;
  function model() {
    g = new THREE.Group(); G.scene.add(g);
    baton = new THREE.Mesh(Y.merge([[0.16, 0.16, 0.7, 0xffd23f, 0, 0, 0], [0.18, 0.18, 0.14, 0xff5a6e, 0, 0, 0.3], [0.18, 0.18, 0.14, 0xff5a6e, 0, 0, -0.3]]), Y.VC); G.scene.add(baton);
    golem = G.Tug && G.Tug.golem ? G.Tug.golem({ ST: 0xcfe6ff, S2: 0xa8c8ec, MO: 0xffb35a, EE: 0xf2f8ff }) : null; if (golem) { golem.g.scale.setScalar(0.75); G.scene.add(golem.g); }
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.35, 'rgba(255,236,120,.85)'); gr.addColorStop(1, 'rgba(255,220,90,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    x.font = '64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⭐', 64, 66);
    ghost = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false, transparent: true, depthWrite: false, opacity: 0.85 })); ghost.scale.set(1.6, 1.6, 1); ghost.renderOrder = 9; G.scene.add(ghost);
    gTag = Y.tag('지난 기록', 1.8); G.scene.add(gTag);
    tape = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 4.2), new THREE.MeshBasicMaterial({ color: 0xff4d6d })); G.scene.add(tape);
    const lg = new THREE.PlaneGeometry(0.22, 0.12); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8fe07a : 0xc8f0a0, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })); m.visible = false; G.scene.add(m); leaves.push(m); }
  }
  function hide() { if (!g) return; baton.visible = ghost.visible = gTag.visible = tape.visible = false; if (golem) golem.g.visible = false; for (const l of leaves) l.visible = false; }
  function poseGolem(q, run, k) { q.lL.rotation.x = run ? Math.sin(k) * 0.8 : 0; q.lR.rotation.x = run ? -Math.sin(k) * 0.8 : 0; q.aL.rotation.x = run ? -Math.sin(k) * 0.9 : -0.2; q.aR.rotation.x = run ? Math.sin(k) * 0.9 : (golemWait ? -2.6 + Math.sin(time * 6) * 0.3 : -0.2); q.body.position.y = 0.45 + (run ? Math.abs(Math.sin(k)) * 0.12 : 0); }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!g) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], base = Math.atan2(fx, fz), floor = y.y + 0.02, t = ss ? clock(ss) : 0, go = ss && ss.t >= T0 && !(on && done);
    const toW = (f, r) => M.at(y, f, r);
    // 결승 테이프: 출발 줄 바로 앞(f=6.4)에 가로로 — 둘째 주자가 바통을 받으면 보여요
    const ft = toW(6.4, -3.5); tape.visible = !!(on && role === 2 && hasB && !done) || !!(on && role === 1 && passed && !done); tape.position.set(ft.x, floor + 1.05, ft.z); tape.rotation.y = base + Math.PI / 2;
    // 바통: 내가 들고 있으면 내 손에, 골렘이 들고 있으면 골렘 손에
    let bp = null;
    if (on && hasB) { const s1 = Math.sin(P.yaw), c1 = Math.cos(P.yaw); bp = { x: P.x - s1 * 0.5 + c1 * 0.35, y: P.y + 1.0 + Math.sin(time * 12) * 0.05, z: P.z - c1 * 0.5 - s1 * 0.35 }; }
    // 골렘 (혼자일 때 첫째 주자)
    const showG = !!(golem && on && role === 2 && !M.duo() && !done && !(hasB && s > SZ + 6));
    if (golem) golem.g.visible = showG;
    if (showG) {
      const gs = hasB ? SZ : go ? Math.min(SZ, t * GOLEM_V) : 0, a = at(gs), p = toW(a.f + (hasB ? 0.6 : 0), a.r + (hasB || golemWait ? 1.2 : 0)), run = go && gs < SZ - 0.5 && !hasB;
      golem.g.position.set(p.x, floor, p.z);
      const fdir = [fx, fz], rdir = [-fz, fx], dw = [Math.cos(a.dir) * fdir[0] + Math.sin(a.dir) * rdir[0], Math.cos(a.dir) * fdir[1] + Math.sin(a.dir) * rdir[1]];
      golem.g.rotation.y = hasB ? Math.atan2(P.x - p.x, P.z - p.z) : Math.atan2(dw[0], dw[1]);
      poseGolem(golem, run, time * 11);
      if (!hasB) bp = { x: p.x + Math.cos(golem.g.rotation.y) * 0.75 * 0.75, y: floor + 1.15 + (golemWait ? 0.9 : 0), z: p.z - Math.sin(golem.g.rotation.y) * 0.75 * 0.75 };
    }
    baton.visible = !!bp; if (bp) { baton.position.set(bp.x, bp.y, bp.z); baton.rotation.set(0.4, time * (hasB ? 0 : 0), 0.3); baton.rotation.y = on && hasB ? P.yaw : base; }
    // 유령 별: 지난 최고 기록 빠르기로 가운데 줄을 달려요
    const b0 = on ? best0 : 0; ghost.visible = gTag.visible = !!(b0 && go && t < b0 + 0.5);
    if (ghost.visible) { const a = at(Math.min(L, t / b0 * L)), p = toW(a.f, a.r + 0.9); ghost.position.set(p.x, floor + 1.1 + Math.abs(Math.sin(time * 8)) * 0.25, p.z); gTag.position.set(p.x, floor + 2.2, p.z); if (((time * 8) | 0) % 3 === 0) G.FX.pop(p.x, floor + 1, p.z, 0xfff0a0, 1, 0.6); }
    // 바람 잎사귀 (둘째 주자 구간)
    const wv = on && wind && hasB;
    leaves.forEach((m, i) => { m.visible = wv; if (!wv) return; const k = (time * 1.6 + i / leaves.length) % 1, s1 = Math.sin(P.yaw), c1 = Math.cos(P.yaw), side = ((i * 37) % 10 - 5) * 0.28; m.position.set(P.x + s1 * (2.2 - k * 4.4) + c1 * side, P.y + 0.4 + ((i * 13) % 7) * 0.22 + Math.sin(time * 5 + i) * 0.1, P.z + c1 * (2.2 - k * 4.4) - s1 * side); m.rotation.set(time * 4 + i, time * 3, i); });
  }
  M._t = { PATH, L, SZ, at, proj, st: () => ({ role, s, hasB, passed, done, rec, best0, golemS, wind }), pass: () => pass(M._dbg().ss) };
})(window.G);
