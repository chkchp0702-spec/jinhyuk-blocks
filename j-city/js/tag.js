// J-City — 새 놀이 12/24 저녁: 🧊 얼음땡! 골렘 술래잡기 (J12/24-5) · 창조
// [도장] → 🧊 얼음땡 마당 → 시작 블록을 바라보고 [🧊 얼음땡]
//   느릿느릿 하늘색 순둥이 골렘이 술래예요. 골렘한테 닿으면 "얼음!" 얼음 기둥에 갇혀요
//   형제가 달려와서 톡 닿으면 "땡!" 풀려나요(풀린 뒤 2초는 안 잡혀요). 둘 다 얼면 골렘이 간질간질 → 3초 뒤 저절로 땡
//   혼자면 5초 뒤 저절로 땡. 한 판 60초 버티기 × 3판, 판마다 골렘이 하나씩 늘어요(최대 3). 탈락 없음
// 함께하기(yard.js 틀): 골렘은 한 기기만 움직여요(둘이면 진혁이 기기, 혼자면 내 기기) → 골렘 자리를 0.4초마다 보내요
//   얼었는지는 각자 내 기기에서(내 화면의 골렘에 닿았나), 땡은 얼어 있는 사람 기기에서(형제가 가까이 왔나) 정해요
//   화면엔 '우리 남은 시간'만 — 누가 몇 번 얼었는지는 안 세요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const READY = 3, ROUND = 60, GAP = 4, NR = 3, TOUCH = 1.05, RESCUE = 1.4, SAFE = 2, BOTH = 3, SOLO = 5;
  const ZF = [1.4, 13.4], ZR = 7.2, SPD = [1.5, 1.8, 2.1];
  const rStart = k => READY + k * (ROUND + GAP), rEnd = k => rStart(k) + ROUND;
  let gol = [], frz = 0, frzAt = null, safe = 0, both = 0, curR = -1, fin = 0, time = 0, wobble = 0, pFrz = 0;
  const auth = () => !M.duo() || M.who() === 'jh';
  function roundOf(t) { for (let k = 0; k < NR; k++) { if (t < rStart(k)) return { k, st: 'wait' }; if (t < rEnd(k)) return { k, st: 'run' }; } return { k: NR - 1, st: 'done' }; }
  function spawn(k) { gol = []; for (let i = 0; i <= k; i++) { const r = k === 0 ? 0 : -4 + i * 8 / k; gol.push({ f: 12.6, r, tf: 12.6, tr: r, run: 0 }); } }
  const peer = () => { const o = G.Net.peers && G.Net.peers[G.Net.other(M.who())]; return o && o.online && o.mesh ? o : null; };
  function step(dt, ss) {
    const ro = roundOf(ss.t);
    if (ro.k !== curR) { curR = ro.k; spawn(ro.k); unfreeze(true); }
    if (ro.st === 'done') { if (!fin) { fin = 1; const c = M.at(ss.y, 7, 0); Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 500); G.FX.fireworks(c.x, ss.y.y + 5, c.z, 7); G.toast('🧊 3판 다 버텼어요! 골렘들이 털썩 "졌다~"'); M.send(); setTimeout(() => M.finish(), 2600); } return; }
    if (ro.st === 'run' && ss.t - dt < rStart(ro.k)) { Y.snd('whoosh'); G.toast(ro.k ? '🧊 ' + (ro.k + 1) + '판! 이번엔 골렘이 ' + (ro.k + 1) + '마리예요' : '🧊 시작! 골렘을 피해 도망가요~'); }
    if (ro.st === 'wait' && ro.k > 0 && ss.t - dt < rEnd(ro.k - 1) + 0.05 && ss.t >= rEnd(ro.k - 1)) { Y.snd('yay'); G.toast('🎉 ' + ro.k + '판 버텼어요! 골렘이 하나 더 와요'); }
    const q = M.rel(ss.y, P.x, P.z), pd = ss.pd || {}, po = peer(), pq = po && M.duo() ? M.rel(ss.y, po.x, po.z) : null;
    pFrz = M.duo() && pd.fz ? 1 : 0;
    // 골렘 움직이기 (한 기기만) — 안 얼은 사람 중 가까운 쪽으로, 다 얼었으면 가운데서 간질간질 춤
    if (ro.st === 'run' && auth()) {
      const sp = SPD[ro.k];
      for (const g of gol) {
        const tg = []; if (!frz && safe <= 0) tg.push(q); if (pq && !pFrz && !(pd.sf > 0)) tg.push(pq);
        let t = null, bd = 1e9; for (const p of tg) { const d = Math.hypot(p.f - g.f, p.r - g.r); if (d < bd) { bd = d; t = p; } }
        const goal = t || { f: 7.4 + Math.cos(time * 0.6 + g.r) * 3, r: g.r * 0.6 + Math.sin(time * 0.5) * 3 };
        const dx = goal.f - g.f, dr = goal.r - g.r, L = Math.hypot(dx, dr);
        if (L > 0.3) { const m = Math.min(L, sp * (t ? 1 : 0.5) * dt); g.f += dx / L * m; g.r += dr / L * m; g.run += dt * 8; }
        g.f = Math.max(ZF[0], Math.min(ZF[1], g.f)); g.r = Math.max(-ZR, Math.min(ZR, g.r));
      }
      for (let i = 0; i < gol.length; i++) for (let j = i + 1; j < gol.length; j++) { const a = gol[i], b = gol[j], d = Math.hypot(a.f - b.f, a.r - b.r); if (d < 1.4 && d > 0.01) { const k = (1.4 - d) / 2 / d; a.f -= (b.f - a.f) * k; a.r -= (b.r - a.r) * k; b.f += (b.f - a.f) * k; b.r += (b.r - a.r) * k; } }
    } else if (!auth() && Array.isArray(pd.g)) {
      pd.g.forEach((v, i) => { if (!Array.isArray(v) || !Number.isFinite(+v[0]) || !Number.isFinite(+v[1])) return; if (!gol[i]) gol[i] = { f: +v[0], r: +v[1], run: 0 }; const g = gol[i]; const k = Math.min(1, dt * 6), of = g.f, or = g.r; g.f += (+v[0] - g.f) * k; g.r += (+v[1] - g.r) * k; g.run += Math.hypot(g.f - of, g.r - or) * 5; });
      gol.length = Math.min(gol.length, pd.g.length || gol.length);
    }
    // 내가 얼었나 (내 화면의 골렘에 닿았나)
    safe = Math.max(0, safe - dt);
    if (ro.st === 'run' && !frz && safe <= 0) for (const g of gol) if (Math.hypot(q.f - g.f, q.r - g.r) < TOUCH) { freeze(ss); break; }
    if (frz) {
      frz += dt; if (frzAt) { P.x = frzAt.x; P.z = frzAt.z; }
      both = pFrz ? both + dt : 0;
      if (pq && !pFrz && Math.hypot(pq.f - q.f, pq.r - q.r) < RESCUE) { unfreeze(); Y.snd('ding'); G.toast('🖐 땡! ' + M.name() + '가 구해 줬어요'); }
      else if (!M.duo() && frz > SOLO) { unfreeze(); Y.snd('ding'); G.toast('🖐 땡! 다시 도망가요'); }
      else if (both > BOTH) { unfreeze(); Y.snd('ding'); G.toast('🤭 골렘이 간질간질~ 땡! 둘 다 풀렸어요'); }
      if (ro.st !== 'run') unfreeze(true);
    }
    if (M.duo() && pFrz && !frz) G.toastOnce('tagsave', '🧊 ' + M.name() + ' 구해 줘! 달려가서 닿아요', 4);
    // 마당 밖으로 못 나가요
    if (!frz && (q.f < ZF[0] - 0.4 || q.f > ZF[1] + 0.2 || Math.abs(q.r) > ZR + 0.2)) { const o = M.at(ss.y, Math.max(ZF[0] - 0.4, Math.min(ZF[1], q.f)), Math.max(-ZR, Math.min(ZR, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
  }
  function freeze(ss) { frz = 0.001; frzAt = { x: P.x, z: P.z }; both = 0; Y.snd('tink'); G.toast(M.duo() ? '🧊 얼음! ' + M.name() + '가 닿으면 풀려요' : '🧊 얼음! 5초 뒤에 풀려요'); wobble = 0.5; M.send(); }
  function unfreeze(quiet) { if (!frz) return; frz = 0; frzAt = null; both = 0; safe = quiet ? 0 : SAFE; if (!quiet) M.send(); }
  const M = G.Tag = Y.make({
    pre: 'tag', base: B.TAG, f0: 0, r0: 6, icon: '🧊', title: '얼음땡 술래잡기를 해요', play: '얼음땡', slot: { jh: [1.6, -1.6], jy: [1.6, 1.6] },
    tip: '골렘한테 닿으면 얼음! 형제가 와서 닿으면 땡!',
    extras: () => ({ fz: frz ? 1 : 0, sf: +safe.toFixed(1), g: auth() ? gol.map(g => [+g.f.toFixed(2), +g.r.toFixed(2)]) : 0 }),
    begin(ss) { curR = -1; frz = 0; frzAt = null; safe = 0; both = 0; fin = 0; gol = []; P.pitch = -0.15; },
    end() { frz = 0; frzAt = null; },
    step,
    hud(ss) {
      const ro = roundOf(ss.t), head = (ro.k + 1) + '/' + NR + '판 · 골렘 ' + (ro.k + 1) + '마리';
      if (ss.end || fin) return { big: '🎉 다 버텼어요!', cls: 'go', small: '골렘들이 털썩 "졌다~"' };
      if (ro.st === 'wait') return { big: ro.k ? '🎉 ' + ro.k + '판 성공! ' + Math.ceil(rStart(ro.k) - ss.t) : Math.ceil(rStart(0) - ss.t) + '', cls: ro.k ? 'go' : '', small: '다음: ' + head };
      const left = Math.ceil(rEnd(ro.k) - ss.t);
      if (frz) return { big: '🧊 얼음!', cls: '', small: M.duo() ? (pFrz ? '둘 다 얼었어요 · 골렘이 곧 간질간질' : M.name() + '가 와서 닿으면 땡!') : Math.max(0, Math.ceil(SOLO - frz)) + '초 뒤에 땡!' };
      if (M.duo() && pFrz) { const po = peer(); const d = po ? Math.round(Math.hypot(po.x - P.x, po.z - P.z)) : 0; return { big: '🆘 ' + M.name() + ' 구해 줘! ' + (po ? Y.arrow(po.x, po.z) + ' ' + d + '칸' : ''), cls: '', small: '⏱ 우리 ' + left + '초 · ' + head }; }
      return { big: '🏃 도망가요! ⏱ ' + left, cls: left <= 10 ? 'go' : '', small: (M.duo() ? '우리 ' : '') + head + (safe > 0 ? ' · 🛡 잠깐 안 잡혀요' : '') };
    },
    draw
  });

  // ---------- 모형: 하늘색 골렘들 · 얼음 기둥(나·형제) ----------
  let made = false, gm = [], ice = [], ring = null;
  const IM = new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.55, depthWrite: false });
  function iceMesh() {
    const g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 1.0), IM); a.position.y = 1.05; g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), IM); b.position.set(0.25, 2.2, 0.1); b.rotation.y = 0.5; g.add(b);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), IM); c.position.set(-0.45, 0.4, -0.3); c.rotation.y = 0.8; g.add(c);
    g.visible = false; G.scene.add(g); return g;
  }
  function model() {
    made = true;
    for (let i = 0; i < 3; i++) { const q = G.Tug.golem({ ST: 0xcfeaff, S2: 0x9fcdf0, MO: 0x7fd6ff, EE: 0xf2fbff }); q.g.scale.setScalar(0.62); q.g.visible = false; G.scene.add(q.g); gm.push(q); }
    ice = [iceMesh(), iceMesh()];
    const RL = []; for (let f = ZF[0] - 0.6; f <= ZF[1] + 0.61; f += 0.8) for (const r of [-ZR - 0.4, ZR + 0.4]) RL.push([0.3, 0.12, 0.3, 0x9fdcff, f, 0.06, r]);
    for (let r = -ZR - 0.4; r <= ZR + 0.41; r += 0.8) RL.push([0.3, 0.12, 0.3, 0x9fdcff, ZF[1] + 0.6, 0.06, r]);
    ring = new THREE.Mesh(Y.merge(RL), Y.VC); ring.visible = false; G.scene.add(ring);
  }
  function hide() { if (!made) return; for (const q of gm) q.g.visible = false; for (const o of ice) o.visible = false; ring.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], rot = -Math.atan2(fz, fx), o = M.at(y, 0, 0);
    ring.visible = true; ring.position.set(o.x, y.y, o.z); ring.rotation.y = rot;
    const ro = on ? roundOf(ss.t) : null, flop = on && (fin || ss.end);
    gm.forEach((q, i) => {
      const g = on ? gol[i] : (i === 0 ? { f: 10 + Math.sin(time * 0.4) * 2, r: Math.cos(time * 0.3) * 3, run: time * 4 } : null);
      q.g.visible = !!g; if (!g) return;
      const p = M.at(y, g.f, g.r); q.g.position.set(p.x, y.y, p.z);
      const pq = on ? M.rel(y, P.x, P.z) : { f: 1, r: 0 }, look = Math.atan2(pq.r - g.r, pq.f - g.f);
      // 골렘 앞쪽은 +z → 모형을 바라보는 방향으로 돌려요
      const dirF = Math.cos(look), dirR = Math.sin(look), wx = dirF * fx - dirR * fz, wz = dirF * fz + dirR * fx;
      q.g.rotation.set(flop ? -1.2 : 0, Math.atan2(wx, wz), 0);
      const tickle = on && ro && ro.st === 'run' && frz && pFrz, run = on && ro && ro.st === 'run' && !tickle;
      const k = g.run || 0;
      q.lL.rotation.x = run ? Math.sin(k) * 0.7 : 0; q.lR.rotation.x = run ? -Math.sin(k) * 0.7 : 0;
      q.aL.rotation.x = tickle ? -2.4 + Math.sin(time * 14) * 0.5 : run ? -1.3 + Math.sin(k) * 0.3 : -0.2;
      q.aR.rotation.x = tickle ? -2.4 - Math.sin(time * 14) * 0.5 : run ? -1.3 - Math.sin(k) * 0.3 : -0.2;
      q.body.position.y = 0.45 + (run ? Math.abs(Math.sin(k)) * 0.1 : tickle ? Math.abs(Math.sin(time * 10)) * 0.12 : 0);
    });
    // 얼음 기둥: 나 · 형제
    ice[0].visible = !!(on && frz); if (ice[0].visible) { wobble = Math.max(0, wobble - dt); ice[0].position.set(P.x, P.y - 0.05, P.z); ice[0].scale.setScalar(1 + Math.sin(wobble * 30) * wobble * 0.2); }
    const po = peer(); ice[1].visible = !!(on && pFrz && po); if (ice[1].visible) ice[1].position.set(po.x, po.y - 0.05, po.z);
  }
  M._t = { st: () => ({ gol, frz, safe, curR, fin }), roundOf, rStart, rEnd };
})(window.G);
