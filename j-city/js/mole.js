// J-City — 새 놀이 12/21 저녁: 🔨 뿅망치 두더지 밭 (J12/21-4) · 창조
// [도장] → 🔨 두더지 밭 → 시작 블록을 바라보고 [🔨 두더지 밭] → 구멍에서 두더지가 쏙! 가까이 가서 [🔨 뿅!]
//   두더지는 "아야~" 하고 쏙 들어가요. 가운데 금색 두더지는 둘이 같이 뿅 해야 별이 팡(혼자면 혼자 쳐도 돼요)
//   모자 쓴 토끼는 치면 안 돼요 — 그래도 쳐 버리면 킥킥 웃기만 해요(벌 없음). 두더지 30번 나오면 끝, 합친 수만 보여 줘요
// 둘이면 구멍을 나눠요: 진혁이는 파란 테 4개 · 진율이는 분홍 테 4개 · 가운데 금색 1개는 같이. 혼자면 구멍 9개가 다 내 것
// 함께하기(yard.js 틀): 언제 어느 구멍에서 나오는지는 같은 번호(id)로 두 기기가 똑같이 계산해요. 내가 맞힌 번호만 보내요
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const N = 30, T0 = 3, REACH = 3.2;
  // 구멍 자리 (f, r): 0~3 진혁이 쪽 · 4~7 진율이 쪽 · 8 가운데 금색
  const HOLES = [[4, -4], [7, -4], [4, -2], [7, -2], [4, 2], [7, 2], [4, 4], [7, 4], [5.5, 0]];
  const side = h => (h < 4 ? 'jh' : h < 8 ? 'jy' : 'both');
  // 나오는 차례: k번째 → { t 나오는 때, h 구멍, kind 0 두더지 · 1 금색 · 2 토끼, up 머무는 초 }
  function plan(id) {
    const L = []; let t = T0;
    for (let k = 0; k < N; k++) {
      const gold = k % 7 === 5, rab = !gold && k > 2 && Y.rnd(id, 'r' + k) < 0.16, sd = k % 2;
      const h = gold ? 8 : sd * 4 + (Y.rnd(id, 'h' + k) * 4 | 0);
      L.push({ t, h, kind: gold ? 1 : rab ? 2 : 0, up: gold ? 2.6 : rab ? 1.5 : Math.max(1.35, 2.0 - k * 0.02) });
      t += Math.max(0.55, 1.05 - k * 0.015);
    }
    return L;
  }
  let pl = [], mine = {}, gold = {}, hitAt = {}, their = {}, theirG = {}, stars = {}, fin = 0, time = 0, clk = 0, swing = 0, giggle = {}, ouch = {};
  const isUp = (k, t) => { const e = pl[k]; return e && t >= e.t && t < e.t + e.up; };
  const hitBy = k => mine[k] || their[k];
  const mayHit = h => { if (h === 8) return true; if (!M.duo()) return true; return side(h) === M.who(); };
  const count = () => { let n = 0; for (let k = 0; k < N; k++) if (pl[k] && pl[k].kind === 0 && hitBy(k)) n++; return n; };
  const nStar = () => Object.keys(stars).length;
  function target(ss) {
    let best = -1, bs = 1e9; const fwdX = -Math.sin(P.yaw), fwdZ = -Math.cos(P.yaw);
    for (let k = 0; k < N; k++) {
      const e = pl[k]; if (!isUp(k, clk) || !mayHit(e.h)) continue;
      if (e.kind === 1 ? gold[k] !== undefined : (mine[k] || their[k])) continue;
      const c = M.at(ss.y, HOLES[e.h][0], HOLES[e.h][1]), dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz); if (d > REACH) continue;
      const s = d + (d > 0.3 ? (1 - (dx * fwdX + dz * fwdZ) / d) * 1.2 : 0); if (s < bs) { bs = s; best = k; }
    }
    return best;
  }
  function bonk(ss) {
    if (fin || clk < T0 - 0.5) return;
    swing = 0.25; const k = target(ss);
    if (k < 0) { Y.snd('whoosh'); G.toastOnce('molair', '🔨 휙! 두더지 가까이(3칸) 가서 뿅!' + (M.duo() ? ' 내 구멍은 ' + (M.who() === 'jh' ? '파란 테' : '분홍 테') + '예요' : ''), 5); return; }
    const e = pl[k], c = M.at(ss.y, HOLES[e.h][0], HOLES[e.h][1]);
    Y.snd('hammer');
    if (e.kind === 2) { mine[k] = 1; hitAt[k] = clk; giggle[k] = 1.2; Y.snd('peep', 1.4); G.toastOnce('molrab', '🐰 킥킥! 모자 쓴 토끼는 참아요~ (괜찮아요, 벌 없어요)', 6); M.send(); return; }
    if (e.kind === 1) {
      gold[k] = clk; G.FX.pop(c.x, ss.y.y + 1, c.z, 0xffe14d, 10, 2);
      if (!M.duo() || theirG[k] !== undefined) star(ss, k); else G.toast('✨ 금색 두더지! ' + Y.josa(M.name(), '이도', '도') + ' 같이 뿅!');
      M.send(); return;
    }
    mine[k] = 1; hitAt[k] = clk; ouch[k] = 0.8; Y.snd('note', count() % 7); G.FX.pop(c.x, ss.y.y + 0.9, c.z, 0xc98a52, 9, 2);
    M.send();
  }
  function star(ss, k) {
    if (stars[k]) return; stars[k] = 1; hitAt[k] = clk; const e = pl[k], c = M.at(ss.y, HOLES[e.h][0], HOLES[e.h][1]);
    Y.snd('gem'); setTimeout(() => Y.snd('clap'), 200); G.FX.fireworks(c.x, ss.y.y + 4, c.z, 3); G.FX.pop(c.x, ss.y.y + 1.5, c.z, 0xffe14d, 24, 3);
    G.toast(M.duo() ? '⭐ 둘이 같이 뿅! 별이 팡! (별 ' + nStar() + '개)' : '⭐ 금색 두더지 뿅! 별이 팡! (별 ' + nStar() + '개)');
  }
  const M = G.Mole = Y.make({
    pre: 'mol', base: B.MOLE, f0: 0, r0: 5, icon: '🔨', title: '두더지 밭에서 뿅망치 놀이를 해요', play: '두더지 밭', slot: { jh: [2, -3], jy: [2, 3] },
    tip: '두더지가 쏙! 가까이 가서 [🔨 뿅!]',
    extras: () => ({ h: Object.keys(mine).map(Number).slice(0, 40), g: Object.keys(gold).map(Number).slice(0, 10) }),
    begin(ss) { pl = plan(ss.id); mine = {}; gold = {}; hitAt = {}; their = {}; theirG = {}; stars = {}; fin = 0; swing = 0; giggle = {}; ouch = {}; clk = ss.t; if (M.duo()) setTimeout(() => { if (M.busy() && M.duo()) G.toast('🔨 ' + (M.who() === 'jh' ? '파란 테' : '분홍 테') + ' 구멍이 내 거예요! 가운데 금색은 같이 뿅'); }, 800); },
    end() { },
    step(dt, ss) {
      clk = ss.t; swing = Math.max(0, swing - dt);
      for (const o of [giggle, ouch]) for (const k in o) { o[k] -= dt; if (o[k] <= 0) delete o[k]; }
      if (M.duo()) {
        const h = Array.isArray(ss.pd.h) ? ss.pd.h : [], g = Array.isArray(ss.pd.g) ? ss.pd.g : [];
        for (const v of h) { const k = v | 0; if (k >= 0 && k < N && !their[k]) { their[k] = 1; if (hitAt[k] === undefined) hitAt[k] = clk; } }
        for (const v of g) { const k = v | 0; if (k >= 0 && k < N && theirG[k] === undefined) { theirG[k] = clk; if (gold[k] !== undefined) star(ss, k); else if (isUp(k, clk)) G.toast('✨ ' + Y.josa(M.name(), '이가', '가') + ' 금색 두더지를 뿅! 나도 얼른 뿅!'); } }
      }
      const p = M.rel(ss.y, P.x, P.z);
      if (p.f < -1.5 || p.f > 11 || p.r < -7 || p.r > 7) { const q = M.at(ss.y, Math.max(-1, Math.min(10.5, p.f)), Math.max(-6.5, Math.min(6.5, p.r))); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } }
      const last = pl[N - 1];
      if (!fin && last && clk > last.t + last.up + 0.6) {
        fin = 0.001; const n = count(), c = M.at(ss.y, 5.5, 0);
        Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 6, c.z, M.duo() ? 8 : 5);
        G.toast('🎉 ' + (M.duo() ? '둘이 합쳐서 ' : '') + '두더지 ' + n + '마리 뿅! ' + (nStar() ? '별 ⭐ ' + nStar() + '개!' : '') + ' 두더지들: "다음에 또 놀자~"');
        M.finish();
      }
    },
    hud(ss) {
      if (ss.end || fin) return { big: '🎉 두더지 ' + count() + '마리!', cls: 'go', small: '별 ⭐ ' + nStar() + '개' };
      if (clk < T0) return { big: '준비~', cls: '', small: M.duo() ? (M.who() === 'jh' ? '파란 테' : '분홍 테') + ' 구멍이 내 거예요' : '구멍 9개가 다 내 거예요', btn: '🔨 뿅!' };
      let left = 0; for (let k = 0; k < N; k++) if (pl[k].t > clk) left++;
      const k = target(ss), e = k >= 0 ? pl[k] : null;
      return { big: e ? (e.kind === 1 ? '✨ 금색! 뿅!' : e.kind === 2 ? '🐰 참아요~' : '🔨 지금 뿅!') : '🔨 ' + (M.duo() ? '합쳐서 ' : '') + count() + '마리', cls: e && e.kind !== 2 ? 'stop' : '', small: (M.duo() ? '합쳐서 ' : '') + count() + '마리 · ⭐ ' + nStar() + ' · 남은 두더지 ' + left, btn: '🔨 뿅!' };
    },
    press(ss) { bonk(ss); },
    draw
  });

  // ---------- 모형: 구멍 9개 · 두더지 · 금색 두더지 · 모자 토끼 · 뿅망치 ----------
  let g = null; const holes = [], moles = [], rabs = []; let goldM = null, hammer = null, tagA = null, tagB = null;
  function moleGeo(c, crown) { // 앞쪽이 +z
    const D = 0x2a1a10, Pk = 0xff9aa6, W = 0xffffff, list = [[0.9, 1.0, 0.8, c, 0, 0.5, 0], [0.7, 0.5, 0.25, c === 0xffd23f ? 0xfff0a0 : 0xd9a06a, 0, 0.55, 0.36], [0.22, 0.16, 0.12, Pk, 0, 0.72, 0.5], [0.14, 0.14, 0.06, D, -0.2, 0.9, 0.41], [0.14, 0.14, 0.06, D, 0.2, 0.9, 0.41], [0.05, 0.05, 0.03, W, -0.17, 0.93, 0.45], [0.05, 0.05, 0.03, W, 0.23, 0.93, 0.45], [0.18, 0.08, 0.05, W, 0, 0.6, 0.48], [0.3, 0.14, 0.2, Pk, -0.42, 0.42, 0.3], [0.3, 0.14, 0.2, Pk, 0.42, 0.42, 0.3]];
    if (crown) list.push([0.5, 0.14, 0.5, 0xff9f1a, 0, 1.06, 0], [0.12, 0.16, 0.12, 0xff9f1a, -0.18, 1.18, 0.18], [0.12, 0.16, 0.12, 0xff9f1a, 0.18, 1.18, 0.18], [0.12, 0.16, 0.12, 0xff9f1a, 0, 1.18, -0.18], [0.09, 0.09, 0.04, 0xff4d6d, 0, 1.08, 0.26]);
    return Y.merge(list);
  }
  function rabGeo() {
    const Wh = 0xfafafa, Pk = 0xffb3c6, D = 0x2a1a10, R = 0xe2453c;
    return Y.merge([[0.85, 0.95, 0.75, Wh, 0, 0.48, 0], [0.18, 0.7, 0.1, Wh, -0.2, 1.25, 0], [0.18, 0.7, 0.1, Wh, 0.2, 1.25, 0], [0.09, 0.5, 0.04, Pk, -0.2, 1.25, 0.05], [0.09, 0.5, 0.04, Pk, 0.2, 1.25, 0.05], [0.12, 0.12, 0.06, D, -0.18, 0.75, 0.39], [0.12, 0.12, 0.06, D, 0.18, 0.75, 0.39], [0.12, 0.08, 0.06, Pk, 0, 0.6, 0.4], [0.62, 0.1, 0.62, R, 0, 1.0, 0], [0.4, 0.3, 0.4, R, 0, 1.15, 0], [0.42, 0.06, 0.42, 0xffffff, 0, 1.05, 0], [0.16, 0.08, 0.04, Pk, -0.3, 0.6, 0.39], [0.16, 0.08, 0.04, Pk, 0.3, 0.6, 0.39]]);
  }
  function holeGeo(rim) {
    const L = [[1.5, 0.06, 1.5, 0x1e140c, 0, 0.03, 0]];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; L.push([0.42, 0.22, 0.42, i % 2 ? rim : 0x8b5a2b, Math.cos(a) * 0.86, 0.11, Math.sin(a) * 0.86]); }
    return Y.merge(L);
  }
  function model() {
    g = new THREE.Group(); G.scene.add(g);
    const gm = moleGeo(0x9a6a44), rb = rabGeo();
    for (let h = 0; h < 9; h++) {
      const ho = new THREE.Mesh(holeGeo(h < 4 ? 0x4aa8ff : h < 8 ? 0xff8fc4 : 0xffd23f), Y.VC); G.scene.add(ho); holes.push(ho);
      if (h < 8) { const m = new THREE.Mesh(gm, Y.VC); m.visible = false; G.scene.add(m); moles.push(m); const r = new THREE.Mesh(rb, Y.VC); r.visible = false; G.scene.add(r); rabs.push(r); }
    }
    goldM = new THREE.Mesh(moleGeo(0xffd23f, true), Y.VC); goldM.visible = false; G.scene.add(goldM);
    hammer = new THREE.Mesh(Y.merge([[0.1, 1.0, 0.1, 0xb07a44, 0, 0.5, 0], [0.62, 0.36, 0.36, 0xff5a6e, 0, 1.05, 0], [0.08, 0.38, 0.38, 0xffe14d, -0.33, 1.05, 0], [0.08, 0.38, 0.38, 0xffe14d, 0.33, 1.05, 0]]), Y.VC); hammer.visible = false; G.scene.add(hammer);
    tagA = Y.tag('아야~', 1.6); tagA.visible = false; G.scene.add(tagA); tagB = Y.tag('킥킥', 1.6); tagB.visible = false; G.scene.add(tagB);
  }
  function hide() { if (!g) return; for (const o of [...holes, ...moles, ...rabs, goldM, hammer, tagA, tagB]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!g) model();
    const on = ss && ss.in, t = on ? clk : -1, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz); // 두더지는 시작 블록(우리) 쪽을 봐요
    for (let h = 0; h < 9; h++) { const c = M.at(y, HOLES[h][0], HOLES[h][1]); holes[h].visible = true; holes[h].position.set(c.x, y.y, c.z); }
    for (const m of [...moles, ...rabs]) m.visible = false; goldM.visible = false;
    let aT = null, bT = null;
    if (on) for (let k = 0; k < N; k++) {
      const e = pl[k]; if (!e || t < e.t - 0.05 || t > e.t + e.up + 0.35) continue;
      const done = e.kind === 1 ? stars[k] : hitBy(k), ht = hitAt[k];
      const u = t - e.t, rise = Math.min(1, u / 0.18), sink = done && ht !== undefined ? Math.max(0, 1 - (t - ht) / 0.25) : Math.max(0, Math.min(1, (e.t + e.up - t) / 0.2));
      const hgt = Math.min(rise, sink); if (hgt <= 0.01) continue;
      const m = e.kind === 1 ? goldM : e.kind === 2 ? rabs[e.h] : moles[e.h]; if (!m) continue;
      const c = M.at(y, HOLES[e.h][0], HOLES[e.h][1]), wig = e.kind === 2 && giggle[k] ? Math.sin(time * 30) * 0.15 : 0, sq = done && e.kind === 0 ? 0.6 + 0.4 * sink : 1;
      const S = 1.3; m.visible = true; m.position.set(c.x + wig * 0.3, y.y - 1.05 * S + hgt * 1.05 * S, c.z); m.rotation.y = yaw + wig + Math.sin(time * 3 + k) * 0.12; m.scale.set(S * (1 + (1 - sq) * 0.4), S * sq, S * (1 + (1 - sq) * 0.4));
      if (e.kind === 1 && !done) m.rotation.y += Math.sin(time * 8) * 0.25;
      if (ouch[k]) aT = [c.x, y.y + 1.9, c.z]; if (giggle[k]) bT = [c.x, y.y + 2.1, c.z];
    }
    tagA.visible = !!aT; if (aT) tagA.position.set(aT[0], aT[1] + (0.8 - (ouch[Object.keys(ouch)[0]] || 0)) * 0.6, aT[2]);
    tagB.visible = !!bT; if (bT) tagB.position.set(bT[0] + Math.sin(time * 25) * 0.05, bT[1], bT[2]);
    // 뿅망치: 내 앞에 들고 있다가 휘둘러요
    hammer.visible = !!on && !fin;
    if (hammer.visible) { const s = swing > 0 ? Math.sin((1 - swing / 0.25) * Math.PI) : 0, fwX = -Math.sin(P.yaw), fwZ = -Math.cos(P.yaw); hammer.position.set(P.x + fwX * 0.75 - fwZ * 0.58, P.y + 0.5, P.z + fwZ * 0.75 + fwX * 0.58); hammer.rotation.set(0, P.yaw, 0); hammer.rotateX(-0.5 - s * 1.2); hammer.scale.setScalar(0.42); }
  }
  M._t = { plan, bonk: () => bonk(M._dbg().ss), target: () => target(M._dbg().ss), st: () => ({ clk, mine, gold, stars, fin, count: count(), pl }) };
})(window.G);
