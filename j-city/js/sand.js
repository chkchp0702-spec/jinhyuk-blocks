// J-City — 새 놀이 12/24: 🏰 파도가 오기 전에! 둘이 쌓는 모래성 (J12/24-1) · 창조
// [도장] → 🏖 모래성 바닷가 → 시작 블록을 바라보고 [🏰 모래성 쌓기] → 3·2·1
//   60초 동안 조개 테두리 안에 [놓기]로 모래 블록을 쌓아요(어떤 블록을 골라도 모래가 나와요). 캐기는 쉬어요(서로 부수기 없음)
//   그다음 파도가 쏴아~ 세 번 와요. 파도마다 바다 쪽 맨 앞 모래 기둥 몇 개의 꼭대기 한 칸씩을 쓸어 가요
//   (파도 사이에도 고칠 수 있어요!) 끝나면 가장 높은 곳에 깃발이 쑥 올라가고, 게 친구들이 짝짝짝
// 함께하기(yard.js 틀): 모래 블록은 지금 블록 신호 그대로(형제 화면에도 생겨요). 파도 때는 놀이 번호로 두 기기가 같고,
//   쓸어 가는 일은 한 기기만 해요(둘이면 진혁이 기기, 혼자면 내 기기) → 블록 신호로 형제 화면에서도 없어져요
//   누가 몇 개 쌓았는지는 안 세요. 혼자면 파도가 조금 약해요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B, Y = G.Yard;
  const Z = { f0: 2, f1: 8, r: 5, top: 14 }, SEA0 = 10, SEA1 = 13;
  const READY = 3, BUILD = 60, WAVE = 6, NW = 3, HIT = 2.6, TALLY = 2.4;
  const T0 = READY + BUILD, TEND = T0 + WAVE * NW;
  const EAT = { duo: [3, 3, 4], solo: [2, 2, 3] };
  let washed = {}, res = null, fin = 0, time = 0, warnT = 0;
  const cellOf = (y, f, r) => { const p = M.at(y, f, r); return [Math.floor(p.x), Math.floor(p.z)]; };
  // 조개 테두리 안 모래 기둥들: [{f, r, x, z, top(가장 높은 모래 y, 없으면 -1)}]
  function columns(y) {
    const out = [];
    for (let f = Z.f0; f <= Z.f1; f++) for (let r = -Z.r; r <= Z.r; r++) {
      const [x, z] = cellOf(y, f, r); let top = -1;
      for (let yy = y.y; yy <= y.y + Z.top; yy++) if (W.get(x, yy, z) === B.SAND) top = yy;
      out.push({ f, r, x, z, top });
    }
    return out;
  }
  // 이 칸에 모래를 놓아도 돼요? (조개 테두리 안 · 바닥 위)
  function inZone(y, x, yy, z) {
    if (yy < y.y || yy > y.y + Z.top) return false;
    const q = M.rel(y, x + 0.5, z + 0.5);
    return Math.round(q.f) >= Z.f0 && Math.round(q.f) <= Z.f1 && Math.abs(Math.round(q.r)) <= Z.r;
  }
  function wash(ss, k) {
    const cols = columns(ss.y).filter(c => c.top >= 0), n = (M.duo() ? EAT.duo : EAT.solo)[k];
    // 바다 쪽(f 큰 쪽)부터, 같은 줄이면 놀이 번호로 정한 순서
    cols.sort((a, b) => (b.f - a.f) || (Y.rnd(ss.id + ':w' + k, a.r) - Y.rnd(ss.id + ':w' + k, b.r)));
    for (const c of cols.slice(0, n)) { W.setBlock(c.x, c.top, c.z, 0); G.Net.edit(c.x, c.top, c.z, 0); G.Mon && G.Mon.puff && G.Mon.puff(c.x + 0.5, c.top + 0.5, c.z + 0.5, 0xf2dc9b, 6); }
    G.ui && G.ui.queueSave && G.ui.queueSave();
  }
  function clearZone(y) { for (const c of columns(y)) for (let yy = y.y; yy <= c.top; yy++) if (W.get(c.x, yy, c.z) === B.SAND) { W.setBlock(c.x, yy, c.z, 0); G.Net.edit(c.x, yy, c.z, 0); } }
  const M = G.Sand = Y.make({
    pre: 'snd', base: B.SNDC, f0: 0, r0: 6, icon: '🏰', title: '모래성 쌓기를 해요', play: '모래성 쌓기', slot: { jh: [1, -1.6], jy: [1, 1.6] },
    tip: '조개 테두리 안에 [놓기]로 모래를 높이높이! 파도가 오기 전에',
    extras: () => ({ h: res ? res.h : 0 }),
    begin(ss) {
      washed = {}; res = null; fin = 0; warnT = 0; P.pitch = -0.2;
      if (ss.t < 2 && !M.duo()) clearZone(ss.y); // 새 판: 지난 모래성은 치우고 시작
    },
    end() { },
    step(dt, ss) {
      const t = ss.t;
      if (t >= READY && t - dt < READY) { Y.snd('whoosh'); G.toast('🏰 시작! 60초 동안 모래를 쌓아요'); }
      if (t >= T0 - 10 && t - dt < T0 - 10) G.toast('🌊 10초 뒤에 파도가 와요! 앞쪽을 튼튼하게');
      for (let k = 0; k < NW; k++) {
        const th = T0 + k * WAVE + HIT;
        if (t >= th && !washed[k]) {
          washed[k] = 1; Y.snd('splash');
          if (!M.duo() || M.who() === 'jh') wash(ss, k);
          G.toast('🌊 쏴아~ ' + (k + 1) + '번째 파도!' + (k < NW - 1 ? ' 부서진 데를 고쳐요' : ''));
        }
      }
      if (t >= TEND && !res) {
        const cols = columns(ss.y), best = cols.reduce((m, c) => (c.top > m.top ? c : m), { top: -1 });
        const h = best.top >= 0 ? best.top - ss.y.y + 1 : 0, n = cols.reduce((s, c) => { let k = 0; for (let yy = ss.y.y; yy <= c.top; yy++) if (W.get(c.x, yy, c.z) === B.SAND) k++; return s + k; }, 0);
        res = { h, n, best, t };
        const c = M.at(ss.y, 5, 0);
        if (h > 0) { Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 600); setTimeout(() => G.FX.fireworks(c.x, ss.y.y + h + 4, c.z, Math.min(8, 3 + h)), TALLY * 600); G.toast('🏰 모래성 높이 ' + h + '칸! 모래 ' + n + '개가 남았어요 · 게 친구들이 짝짝짝'); }
        else { Y.snd('oops'); G.toast('🌊 파도가 다 가져갔어요~ 한 번 더 해 봐요!'); }
        M.send();
      }
      if (res && !fin && t > res.t + TALLY + 2) { fin = 1; M.finish(); }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > 9.4 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(9, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    hud(ss) {
      const t = ss.t;
      if (ss.end || fin || res) return res && res.h ? { big: '🏰 높이 ' + res.h + '칸!', cls: 'go', small: '모래 ' + res.n + '개 · 게 친구들이 짝짝짝' } : { big: '🌊 다 쓸려 갔어요~', cls: '', small: '[한 번 더!]' };
      if (t < READY) return { big: Math.ceil(READY - t) + '', cls: '', small: '조개 테두리 안에 쌓아요 · 놓기 = 모래' };
      if (t < T0) return { big: '🏖 쌓아요! ' + Math.ceil(T0 - t), cls: t > T0 - 10 ? '' : 'go', small: (M.duo() ? '둘이 함께 ' : '') + '높이높이 · 바다 쪽은 파도가 먼저 와요' };
      const k = Math.min(NW - 1, Math.floor((t - T0) / WAVE));
      return { big: '🌊 파도 ' + (k + 1) + '/' + NW, cls: '', small: '부서진 데를 얼른 고쳐요!' };
    },
    draw
  });
  M.busyBuild = () => M.busy() && !!M._dbg().ss && M._dbg().ss.t >= READY;
  // game.js place() 가 불러요: 놀이 중엔 어떤 블록을 골라도 모래, 조개 테두리 안에만
  M.place = function (t) {
    const ss = M._dbg().ss; if (!ss || !t) return;
    if (ss.t < READY) { G.toastOnce('sndwait', '🏰 3·2·1 하고 시작해요!', 1); return; }
    const x = t.x + t.n[0], y = t.y + t.n[1], z = t.z + t.n[2];
    if (!W.inB(x, y, z) || (W.get(x, y, z) && W.get(x, y, z) !== B.WATER) || P.overlaps(x, y, z)) return;
    if (!inZone(ss.y, x, y, z)) { G.toastOnce('sndzone', '🐚 조개 테두리 안에 쌓아요', 1.5); return; }
    W.setBlock(x, y, z, B.SAND); G.Net.edit(x, y, z, B.SAND); Y.snd('stamp');
    G.ui && G.ui.queueSave && G.ui.queueSave();
  };

  // ---------- 모형: 조개 테두리 · 파도 · 깃발 · 게 친구 3 ----------
  let made = false, shells = null, wave = null, flag = null, crabs = [];
  const WM = new THREE.MeshLambertMaterial({ color: 0x4fb3ff, transparent: true, opacity: 0.7, depthWrite: false }), FM = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  function crabMesh() {
    const L = [[0.9, 0.35, 0.6, 0xe2453c, 0, 0.3, 0], [0.12, 0.25, 0.12, 0xe2453c, 0.2, 0.55, 0.15], [0.12, 0.25, 0.12, 0xe2453c, 0.2, 0.55, -0.15], [0.1, 0.1, 0.1, 0x1a1008, 0.22, 0.72, 0.15], [0.1, 0.1, 0.1, 0x1a1008, 0.22, 0.72, -0.15]];
    for (const z of [-0.3, -0.1, 0.1, 0.3]) for (const s of [-1, 1]) L.push([0.08, 0.08, 0.3, 0xc0392b, z, 0.12, s * 0.38]);
    const g = new THREE.Group(); g.add(new THREE.Mesh(Y.merge(L), Y.VC));
    const cl = []; for (const s of [-1, 1]) { const c = new THREE.Mesh(Y.merge([[0.28, 0.22, 0.2, 0xff5a4a, 0, 0, 0], [0.14, 0.1, 0.2, 0xff5a4a, 0.14, 0.1, 0]]), Y.VC); c.position.set(0.5, 0.45, s * 0.38); g.add(c); cl.push(c); }
    g.userData.cl = cl; g.visible = false; G.scene.add(g); return g;
  }
  function model() {
    made = true;
    // 조개 테두리 (조개 + 불가사리가 번갈아)
    const L = [], F0 = Z.f0 - 0.5, F1 = Z.f1 + 0.5, R = Z.r + 0.5;
    const add = (f, r, i) => L.push(i % 3 === 0 ? [0.32, 0.1, 0.32, 0xffa24a, f, 0.05, r] : [0.26, 0.12, 0.22, i % 2 ? 0xfff4e6 : 0xffc6d9, f, 0.06, r]);
    let i = 0; for (let f = F0; f <= F1 + 0.01; f += 0.7) { add(f, -R, i++); add(f, R, i++); }
    for (let r = -R; r <= R + 0.01; r += 0.7) { add(F0, r, i++); add(F1, r, i++); }
    shells = new THREE.Mesh(Y.merge(L), Y.VC); shells.visible = false; G.scene.add(shells);
    // 파도: 파란 물 벽 + 하얀 거품
    wave = new THREE.Group();
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 16), WM); w.position.y = 0.7; wave.add(w);
    const fo = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 16.2), FM); fo.position.set(-0.6, 1.45, 0); wave.add(fo);
    for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 5), FM); b.position.set(-0.85, 1.35 + (k % 2) * 0.15, -7.5 + k * 1.9); wave.add(b); }
    wave.visible = false; G.scene.add(wave);
    // 깃발
    flag = new THREE.Group();
    flag.add(new THREE.Mesh(Y.merge([[0.08, 2.0, 0.08, 0xf4f0e6, 0, 1.0, 0], [0.18, 0.18, 0.18, 0xffd23f, 0, 2.05, 0]]), Y.VC));
    const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshLambertMaterial({ color: 0xff5a7a, side: THREE.DoubleSide })); fg.position.set(0.45, 1.7, 0); flag.add(fg); flag.userData.fg = fg;
    flag.visible = false; G.scene.add(flag);
    for (let k = 0; k < 3; k++) crabs.push(crabMesh());
  }
  function hide() { if (!made) return; for (const o of [shells, wave, flag, ...crabs]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz), face = Math.atan2(fz, -fx), t = on ? ss.t : 0;
    const o = M.at(y, 0, 0); shells.visible = true; shells.position.set(o.x, y.y, o.z);
    // 테두리 모형은 f·r 좌표로 만들었어요: f 방향 = 모형 +x, r 방향 = 모형 +z (DIRS 회전)
    shells.rotation.y = -Math.atan2(fz, fx);
    // 파도
    wave.visible = false;
    if (on && t >= T0 && t < TEND) {
      const k = Math.floor((t - T0) / WAVE), u = t - T0 - k * WAVE;
      if (u < WAVE - 0.6) {
        const reach = Z.f1 - 0.2 - (k === NW - 1 ? 1.2 : 0.4 * k), fPos = u < HIT ? SEA1 + 1 - (SEA1 + 1 - reach) * (u / HIT) : reach + (SEA1 + 1 - reach) * Math.min(1, (u - HIT) / 2.4);
        const p = M.at(y, fPos, 0), sc = u < HIT ? 0.6 + 0.5 * (u / HIT) : Math.max(0.2, 1.1 - (u - HIT) / 2.4);
        wave.visible = true; wave.position.set(p.x, y.y - 0.6, p.z); wave.rotation.y = -Math.atan2(fz, fx); wave.scale.set(1, sc, 1);
      }
    }
    // 깃발: 가장 높은 곳에서 쑥
    flag.visible = false;
    if (on && res && res.h > 0) {
      const b = res.best, k = Math.min(1, (t - res.t) / TALLY);
      flag.visible = true; flag.position.set(b.x + 0.5, b.top + 1 - (1 - k) * 2, b.z + 0.5); flag.rotation.y = yaw + Math.PI / 2;
      flag.userData.fg.rotation.y = Math.sin(time * 5) * 0.25;
    }
    // 게 친구 3: 바닷가에서 옆으로 종종, 끝나면 집게 짝짝
    for (let k = 0; k < 3; k++) {
      const g = crabs[k], clap = on && res, rr = -4 + k * 4 + (clap ? 0 : Math.sin(time * 0.7 + k * 2) * 1.6), p = M.at(y, 9.3, rr);
      g.visible = true; g.position.set(p.x, y.y - 0.05 + (clap ? Math.abs(Math.sin(time * 7 + k)) * 0.25 : 0), p.z); g.rotation.set(0, face, 0);
      for (const c of g.userData.cl) c.position.y = clap ? 0.55 + Math.abs(Math.sin(time * 9 + k)) * 0.3 : 0.45;
      g.userData.cl[0].rotation.x = clap ? Math.sin(time * 9 + k) * 0.5 : 0; g.userData.cl[1].rotation.x = -g.userData.cl[0].rotation.x;
    }
  }
  M._t = { columns: () => columns(M._dbg().ss.y), inZone: (x, y, z) => inZone(M._dbg().ss.y, x, y, z), st: () => ({ washed, res, fin }), T0, TEND };
})(window.G);
