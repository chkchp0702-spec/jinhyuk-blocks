// J-City — 새 놀이 12/20 저녁: 🪢 폴짝폴짝 긴 줄넘기 (J12/20-7) · 창조
// [도장] → 🪢 줄넘기 마당 → 시작 블록을 바라보고 [🪢 줄넘기] → 순둥이 골렘 둘이 긴 줄을 휙휙~ "폴짝!" 할 때 [🪢 폴짝!](점프도 돼요)
//   처음 3번은 천천히 연습. 합쳐서 20번 넘으면 골렘들도 신나서 폴짝 뛰다 엉덩방아! 걸려도 간질간질할 뿐 횟수는 그대로예요
// 함께하기(yard.js 틀): 줄은 같은 시각(ss.t)으로 두 기기가 각자 계산해요(어긋나면 천천히 맞춰요). 넘었는지는 내 기기에서만 보고 넘은 수만 보내요. 누가 걸렸는지는 안 보여 줘요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const CF = 5, GR = 4.6, HY = 1.72, GOAL = 20, T0 = 3.2, SLOW = 2.5, FAST = 1.95, PR = 3, EARLY = 0.62, LATE = 0.16, VY = 7.6, GRAV = 22;
  let clk = 0, mine = 0, their = 0, lastK = 0, pk = 0, sk = 0, jt = -9, jv = 0, jh = 0, jumpP = true, tick = 0, oof = 0, fin = 0, inView = false, time = 0, swK = 0, duoK = 0, hit0 = 0, tag = null;
  // 줄이 발밑을 지나는 때: k번째(1부터). 처음 3번은 천천히
  const when = k => T0 + (k <= PR ? k * SLOW : PR * SLOW + (k - PR) * FAST);
  const phase = t => { const a = t - T0; return a <= 0 ? 0 : a < PR * SLOW ? a / SLOW : PR + (a - PR * SLOW) / FAST; };
  const total = () => Math.min(GOAL, mine + their);
  function jump() { if (jh > 0 || jv > 0 || fin) return; jt = clk; jv = VY; Y.snd('pop'); }
  function ride(dt, inp) { const j = !!inp.jump; if (j && !jumpP) jump(); jumpP = j; P.vy = 0; P.ground = jh <= 0; }
  ride.yard = 1;
  const M = G.Rope = Y.make({
    pre: 'rop', base: B.ROPE, f0: 0, r0: 4, icon: '🪢', title: '긴 줄넘기를 해요', play: '줄넘기', slot: { jh: [CF, -1.1], jy: [CF, 1.1] },
    tip: '줄이 올 때 [🪢 폴짝!] 처음 3번은 연습이에요',
    extras: () => ({ n: mine, k: lastK }),
    begin(ss) { clk = ss.t; mine = 0; their = 0; lastK = 0; pk = 0; duoK = 0; sk = Math.max(1, Math.ceil(phase(ss.t + 1.2))); if (sk < 1) sk = 1; jt = -9; jv = 0; jh = 0; jumpP = true; oof = 0; fin = 0; tick = 0; hit0 = 0; P.zipRide = ride; document.body.classList.add('staging'); },
    end(ss) { document.body.classList.remove('staging'); if (P.zipRide === ride) { P.zipRide = null; P.vy = 0; } P.y = ss.y.y + 0.02; inView = false; const [fx, fz] = Y.DIRS[ss.y.d]; P.yaw = Math.atan2(-fx, -fz); if (tag) tag.visible = false; },
    step(dt, ss) {
      const [fx, fz] = Y.DIRS[ss.y.d]; P.yaw = Math.atan2(fx, fz); P.pitch = 0; // 화면 쪽을 봐요
      const e = ss.t - clk; clk = Math.abs(e) > 3 ? ss.t : clk + dt * (1 + Math.max(-0.35, Math.min(0.35, (e - dt) * 1.2)));
      if (jv || jh > 0) { jv -= GRAV * dt; jh += jv * dt; if (jh <= 0) { jh = 0; jv = 0; Y.snd('thud'); } }
      oof = Math.max(0, oof - dt); P.y = ss.y.y + 0.02 + Math.max(jh, fin ? Math.abs(Math.sin(time * 7)) * 0.5 : 0);
      if (M.duo()) { their = Math.max(their, Math.max(0, Math.min(GOAL, ss.pd.n | 0))); pk = ss.pd.k | 0; if (pk && pk === lastK && duoK !== pk) { duoK = pk; const c = M.at(ss.y, CF, 0); G.FX.pop(c.x, ss.y.y + 2.6, c.z, 0xff8fb5, 14, 2.4); } }
      if (!fin) {
        const k = Math.floor(phase(clk) + 0.32); if (k > swK || k < swK - 2) { swK = k; if (k > 0) Y.snd('whoosh'); }
        if (clk > when(sk) + LATE) { // sk번째 줄이 지나갔어요
          const t = when(sk), good = jt >= t - EARLY && jt <= t + LATE, pr = sk <= PR;
          if (good) { Y.snd('note', (pr ? sk : mine) % 7); if (!pr) { mine++; lastK = sk; M.send(); } else G.toastOnce('ropr' + sk, ['', '👍 좋아요! 그렇게 폴짝!', '👍 한 번 더 연습!', '🪢 이제 진짜! ' + (M.duo() ? '둘이 합쳐서 ' : '') + GOAL + '번 넘어요'][sk], 2); G.FX.pop(P.x, ss.y.y + 0.3, P.z, 0xffe14d, 7, 1.8); }
          else { oof = 0.9; hit0++; Y.snd('stroke'); Y.snd('boing'); G.toastOnce('ropoof', '🪢 간질간질~ 히히! "폴짝!" 글자가 보일 때 눌러요. 횟수는 그대로예요', 6); }
          sk++;
        }
        if (total() >= GOAL) { fin = 0.001; Y.snd('gem'); G.toast('🗿 골렘: "우와, 우리도 폴짝!"'); M.send(); }
      } else {
        const was = fin; fin += dt; if (was < 1.5 && fin >= 1.5) { Y.snd('stomp'); for (const r of [-GR, GR]) { const p = M.at(ss.y, CF, r); G.FX.pop(p.x, ss.y.y + 0.3, p.z, 0xe8d8b0, 22, 3); } }
        if (was < 2.1 && fin >= 2.1) { const c = M.at(ss.y, CF, 0); Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 5, c.z, M.duo() ? 8 : 5); G.toast(M.duo() || their ? '🎉 둘이 합쳐서 ' + GOAL + '번! 골렘들이 엉덩방아 쿵!' : '🎉 ' + GOAL + '번 성공! 골렘들이 엉덩방아 쿵!'); M.finish(); }
      }
    },
    hud(ss) {
      if (ss.end || fin) return { big: fin < 1.5 ? '골렘도 폴짝!' : '🎉 엉덩방아 쿵!', cls: 'go', small: GOAL + '번 성공!' };
      const d = when(Math.max(1, sk)) - clk, big = clk < T0 ? '준비~' : d < 0.45 && d > -0.16 ? '폴짝!' : d < 1.1 && d > 0 ? '하나, 둘…' : '';
      return { big, cls: big === '폴짝!' ? 'stop' : '', small: sk <= PR ? '연습 ' + sk + '/' + PR : (M.duo() || their ? '합쳐서 ' : '') + total() + '/' + GOAL + '번', btn: '🪢 폴짝!' };
    },
    press() { jump(); },
    draw
  });

  let g = null, go = [], rope = null, shade = null; const SEG = 30, o3 = new THREE.Object3D(), qa = new THREE.Vector3(), qb = new THREE.Vector3();
  function model() {
    g = new THREE.Group(); G.scene.add(g);
    [{ ST: 0xbfe3c4, S2: 0x93c49c, MO: 0xff9ec4, EE: 0xf2fff0 }, { ST: 0xf7cdb0, S2: 0xe0a680, MO: 0x6fc0ff, EE: 0xfff3e6 }].forEach((c, i) => { const q = G.Tug.golem(c); q.g.position.set(i ? -GR - 0.55 : GR + 0.55, 0, 0); g.add(q.g); go.push(q); });
    rope = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), SEG); rope.frustumCulled = false; const c = new THREE.Color(); for (let i = 0; i < SEG; i++) rope.setColorAt(i, c.setHex([0xff5a6e, 0xffe14d, 0x4aa8ff, 0xffffff][(i >> 1) % 4])); g.add(rope);
    shade = new THREE.Mesh(new THREE.PlaneGeometry(GR * 2 - 1.6, 0.26), new THREE.MeshBasicMaterial({ color: 0x1b1420, transparent: true, opacity: 0.35, depthWrite: false })); shade.rotation.x = -Math.PI / 2; g.add(shade);
    tag = Y.tag('간질간질~', 2.2); tag.visible = false; G.scene.add(tag);
  }
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (g) { g.visible = false; tag.visible = false; } return; }
    if (!g) model(); g.visible = true; const on = ss && ss.in, c = M.at(y, CF, 0), [fx, fz] = Y.DIRS[y.d]; g.position.set(c.x, y.y, c.z); g.rotation.y = Math.atan2(fx, fz) + Math.PI; // 안쪽 z = 시작 블록(카메라) 쪽
    const t = on ? clk : ss ? ss.t : 0, ph = ss && !(on && fin) ? phase(t) : 0, a = ph * 2 * Math.PI, R = HY - 0.06, F = on ? fin : 0, hop = F && F < 1.5 ? Math.abs(Math.sin(F * Math.PI * 2)) * 0.9 : 0, sit = F >= 1.5;
    go.forEach((q, i) => { // 팔을 크게 빙글 · 마지막엔 폴짝폴짝 → 엉덩방아
      q.g.position.y = hop; q.g.rotation.set(sit ? -0.25 : 0, (i ? 1 : -1) * (sit ? 0.5 : 1.15), 0); q.body.position.y = 0.45 - (sit ? 0.42 : 0) + Math.sin(time * 2 + i) * 0.02; q.body.rotation.z = ss && !F ? Math.sin(a) * 0.05 : 0; q.lL.rotation.x = q.lR.rotation.x = sit ? -1.35 : 0;
      const up = F ? -2.8 + Math.sin(time * 10) * 0.3 : -1.45 + (ss ? Math.cos(a) * 0.4 : 0.2); q.aL.rotation.x = q.aR.rotation.x = up; q.aL.rotation.z = q.aR.rotation.z = ss && !F ? Math.sin(a) * 0.3 : 0;
    });
    const at = (s, v) => { const x = (s - 0.5) * 2 * (GR - 0.15), b = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, s))), 0.55) * (F ? 0.95 : 1), w = Math.sin(s * 20 + time * 3) * 0.015; return v.set(x, (F ? 1.45 : HY) - Math.cos(a) * R * b + w + (F ? 0.05 : 0), Math.sin(a) * R * b); };
    for (let i = 0; i < SEG; i++) { at(i / SEG, qa); at((i + 1) / SEG, qb); o3.position.copy(qa).add(qb).multiplyScalar(0.5); o3.scale.set(0.11, 0.11, qa.distanceTo(qb) + 0.03); o3.lookAt(qb); o3.updateMatrix(); rope.setMatrixAt(i, o3.matrix); }
    rope.instanceMatrix.needsUpdate = true; shade.visible = !F; shade.position.set(0, 0.03, Math.sin(a) * R * 0.95); shade.material.opacity = 0.16 + 0.26 * (0.5 + 0.5 * Math.cos(a));
    tag.visible = !!(on && oof > 0 && !F); if (tag.visible) tag.position.set(P.x + Math.sin(time * 30) * 0.06, P.y + 2.7, P.z);
  }
  M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss; inView = !!(ss && ss.in) && !(G.ui && G.ui.isCity()); if (!inView) return false;
    const t = cam.aspect < 1 ? 2.35 : 1, a = M.at(ss.y, CF - 6.6 * t, 0.9), b = M.at(ss.y, CF, 0); cam.position.set(a.x, ss.y.y + 2.9 + (t - 1) * 2, a.z); cam.up.set(0, 1, 0); cam.lookAt(b.x, ss.y.y + 1.75, b.z); return true;
  };
  M.wob = () => (oof > 0 ? Math.sin(time * 34) * 0.14 * oof : 0);
  Y.views.push(M);
  M._t = { jump, when, st: () => ({ clk, mine, their, sk, jh, fin, hit0, total: total() }) };
})(window.G);
