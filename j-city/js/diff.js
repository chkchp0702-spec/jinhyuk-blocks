// J-City — 새 놀이 12/24 저녁: 🔍 똑같은 집 두 채, 다른 곳 찾기! (J12/24-4) · 창조
// [도장] → 🔍 다른 곳 찾기 마당 → 시작 블록을 바라보고 [🔍 다른 곳 찾기]
//   똑같아 보이는 집이 두 채! 오른쪽 집은 몇 군데가 달라요(창문 색·화분·굴뚝·문 색·고양이…)
//   다른 곳을 화면 가운데 + 로 맞추고 [🔍 여기!] → 반짝 동그라미 뿅 (왼쪽 집에서 맞춰도 돼요)
//   틀리면 집만 흔들흔들. 1판 3곳 → 2판 5곳 → 3판 7곳. 다 찾으면 두 집 문이 열리고 고양이가 야옹~
//   20초 동안 아무도 못 찾으면 남은 곳 하나 둘레가 살짝 반짝여요
// 함께하기(yard.js 틀): 누가 찾든 둘 다 같이 채워지고 점수는 없어요
//   다른 곳은 놀이 번호(ss.id)로 두 기기가 똑같이 골라요. 신호로는 '찾은 곳'만 보내요
//   한 사람이 잇달아 3곳을 찾으면, 다음 한 곳은 10초 동안 형제 화면에만 반짝이고 내 쪽에선 "○○ 몫이에요" (동생 몫 남겨 두기)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const RD = [3, 5, 7], HF = 9.6, HR = 3.7, OPEN = 3.6, HINT = 20, RES = 10, AIM = 0.2, FAR = 13;
  const WALL = 0xf6e7c8, ROOFC = 0xd9534f;
  // 다른 곳이 될 수 있는 10군데: a = 왼쪽(늘 이것) · b = 오른쪽이 다를 때 · s = 맞추는 자리 [f, 높이, r] (집 가운데 기준, 앞면이 -f 쪽)
  const PARTS = [
    { n: '문 색', a: [[0.08, 1.7, 1.0, 0x9b5a2b, -0.04, 0.85, 0.5], [0.1, 0.12, 0.12, 0xffd23f, -0.1, 0.85, 0.85]], b: [[0.08, 1.7, 1.0, 0x3f7bd6, -0.04, 0.85, 0.5], [0.1, 0.12, 0.12, 0xffd23f, -0.1, 0.85, 0.85]], s: [-2.1, 0.8, 0], door: 1 },
    { n: '왼쪽 창문 색', a: [[0.08, 0.95, 0.95, 0xffffff, -2.04, 2.05, -1.25], [0.1, 0.72, 0.72, 0x8fd3ff, -2.06, 2.05, -1.25]], b: [[0.08, 0.95, 0.95, 0xffffff, -2.04, 2.05, -1.25], [0.1, 0.72, 0.72, 0xffd23f, -2.06, 2.05, -1.25]], s: [-2.1, 2.05, -1.25] },
    { n: '오른쪽 창문 테두리', a: [[0.08, 0.95, 0.95, 0xffffff, -2.04, 2.05, 1.25], [0.1, 0.72, 0.72, 0x8fd3ff, -2.06, 2.05, 1.25]], b: [[0.08, 0.95, 0.95, 0xe2453c, -2.04, 2.05, 1.25], [0.1, 0.72, 0.72, 0x8fd3ff, -2.06, 2.05, 1.25]], s: [-2.1, 2.05, 1.25] },
    { n: '꽃 화분', a: [[0.42, 0.36, 0.42, 0xc0603a, -2.55, 0.18, 1.0], [0.3, 0.3, 0.3, 0x5fb83f, -2.55, 0.5, 1.0], [0.18, 0.16, 0.18, 0xff5a7a, -2.55, 0.73, 1.0]], b: [], s: [-2.55, 0.4, 1.0] },
    { n: '우체통', a: [[0.1, 0.9, 0.1, 0x6b4423, -3.0, 0.45, -1.9], [0.38, 0.32, 0.52, 0xe2453c, -3.0, 1.02, -1.9], [0.04, 0.22, 0.06, 0xffd23f, -3.0, 1.25, -1.62]], b: [], s: [-3.0, 0.85, -1.9] },
    { n: '굴뚝 하나 더', a: [], b: [[0.5, 1.1, 0.5, 0xb5462f, 0.55, 4.45, 1.35], [0.6, 0.14, 0.6, 0x8a3423, 0.55, 5.03, 1.35]], s: [0.55, 4.6, 1.35] },
    { n: '고양이', a: [], b: [[0.55, 0.34, 0.3, 0xf4a261, -2.65, 0.2, -0.75], [0.32, 0.3, 0.32, 0xf4a261, -2.86, 0.47, -0.75], [0.08, 0.12, 0.08, 0xf4a261, -2.86, 0.66, -0.86], [0.08, 0.12, 0.08, 0xf4a261, -2.86, 0.66, -0.64], [0.04, 0.06, 0.06, 0x222222, -3.03, 0.5, -0.83], [0.04, 0.06, 0.06, 0x222222, -3.03, 0.5, -0.67], [0.08, 0.08, 0.4, 0xe08a45, -2.4, 0.42, -0.75]], s: [-2.7, 0.4, -0.75] },
    { n: '문 위 등불', a: [[0.3, 0.06, 0.1, 0x3b2414, -2.1, 2.28, 0], [0.26, 0.3, 0.26, 0xffe14d, -2.2, 2.08, 0]], b: [], s: [-2.2, 2.1, 0] },
    { n: '울타리 색', a: [[0.1, 0.6, 0.1, 0xffffff, -3.0, 0.3, 1.5], [0.1, 0.6, 0.1, 0xffffff, -3.0, 0.3, 2.0], [0.1, 0.6, 0.1, 0xffffff, -3.0, 0.3, 2.5], [0.08, 0.1, 1.2, 0xffffff, -3.0, 0.45, 2.0]], b: [[0.1, 0.6, 0.1, 0x8b5a2b, -3.0, 0.3, 1.5], [0.1, 0.6, 0.1, 0x8b5a2b, -3.0, 0.3, 2.0], [0.1, 0.6, 0.1, 0x8b5a2b, -3.0, 0.3, 2.5], [0.08, 0.1, 1.2, 0x8b5a2b, -3.0, 0.45, 2.0]], s: [-3.0, 0.4, 2.0] },
    { n: '지붕 깃발 색', a: [[0.06, 0.9, 0.06, 0xf4f0e6, -0.3, 5.15, 0], [0.04, 0.4, 0.6, 0xe2453c, -0.3, 5.4, 0.33]], b: [[0.06, 0.9, 0.06, 0xf4f0e6, -0.3, 5.15, 0], [0.04, 0.4, 0.6, 0x3cb371, -0.3, 5.4, 0.33]], s: [-0.3, 5.4, 0.3] }];
  let rd = 0, found = [new Set(), new Set(), new Set()], fin = 0, party = 0, lastFind = 0, streak = 0, pSeen = 0, res = null, time = 0, wig = [0, 0], setId = '', sets = null;
  // 판마다 다른 곳 (두 기기가 같은 고르기)
  const SETS = ss => { if (setId !== ss.id) { setId = ss.id; sets = RD.map((n, k) => PARTS.map((p, i) => i).sort((a, b) => Y.rnd('df' + ss.id + ':' + k, a) - Y.rnd('df' + ss.id + ':' + k, b)).slice(0, n)); } return sets; };
  const spotW = (y, side, i) => { const s = PARTS[i].s, p = M.at(y, HF + s[0], side * HR + s[2]); return { x: p.x, y: y.y + s[1], z: p.z }; };
  const total = () => RD[rd];
  const look = () => { const c = Math.cos(P.pitch); return { x: -Math.sin(P.yaw) * c, y: Math.sin(P.pitch), z: -Math.cos(P.yaw) * c }; };
  function aimed(ss, list) { // 화면 가운데 + 가 가장 가까이 가리키는 곳 (두 집 다)
    const d = look(), e = P.eye(); let best = null, ba = AIM;
    for (const i of list) for (const side of [-1, 1]) {
      const w = spotW(ss.y, side, i), vx = w.x - e.x, vy = w.y - e.y, vz = w.z - e.z, L = Math.hypot(vx, vy, vz);
      if (L > FAR) continue; const a = Math.acos(Math.max(-1, Math.min(1, (vx * d.x + vy * d.y + vz * d.z) / L)));
      if (a < ba) { ba = a; best = { i, side }; }
    }
    return best;
  }
  function aimSide(ss) { const d = look(), e = P.eye(); let bs = 0, ba = 0.7; for (const side of [-1, 1]) { const c = M.at(ss.y, HF, side * HR), vx = c.x - e.x, vy = ss.y.y + 1.6 - e.y, vz = c.z - e.z, a = Math.acos(Math.max(-1, Math.min(1, (vx * d.x + vy * d.y + vz * d.z) / Math.hypot(vx, vy, vz)))); if (a < ba) { ba = a; bs = side; } } return bs; }
  function mergePartner(ss) {
    if (!M.duo() || !ss.pd || typeof ss.pd.f !== 'object' || !ss.pd.f) return;
    const st = SETS(ss); let got = 0;
    for (let k = 0; k < RD.length; k++) { const l = ss.pd.f[k]; if (!Array.isArray(l)) continue; for (const i of l) if (Number.isInteger(i) && st[k].includes(i) && !found[k].has(i)) { found[k].add(i); if (k === rd) { got++; lastFind = ss.t; } } }
    if (got) { streak = 0; res = null; Y.snd('ding'); G.toast('✨ ' + M.name() + '가 찾았어요! ' + found[rd].size + '/' + total()); }
    if (Number.isInteger(ss.pd.r) && ss.pd.r > rd && ss.pd.r < RD.length) { rd = ss.pd.r; party = 0; lastFind = ss.t; }
  }
  const partnerRes = ss => (M.duo() && ss.pd && ss.pd.rs && ss.pd.rs.r === rd && Number.isInteger(ss.pd.rs.i) && ss.pd.rs.u > ss.t ? ss.pd.rs.i : -1);
  const M = G.Diff = Y.make({
    pre: 'dif', base: B.DIFF, f0: 0, r0: 6, icon: '🔍', title: '다른 곳 찾기를 해요', play: '다른 곳 찾기', slot: { jh: [1.2, -1.6], jy: [1.2, 1.6] },
    tip: '오른쪽 집은 몇 군데가 달라요! 가운데 + 로 맞추고 [🔍 여기!]',
    extras: () => { const f = {}; for (let k = 0; k < RD.length; k++) f[k] = [...found[k]]; return { r: rd, f, rs: res }; },
    begin(ss) { rd = 0; found = [new Set(), new Set(), new Set()]; fin = 0; party = 0; lastFind = ss.t; streak = 0; res = null; setId = ''; SETS(ss); P.pitch = 0.05; },
    end() { res = null; },
    step(dt, ss) {
      mergePartner(ss);
      wig[0] = Math.max(0, wig[0] - dt); wig[1] = Math.max(0, wig[1] - dt);
      if (res && (res.u <= ss.t || found[rd].has(res.i))) { res = null; streak = 0; }
      if (party) {
        party += dt;
        if (party > OPEN) { if (rd < RD.length - 1) { rd++; party = 0; lastFind = ss.t; streak = 0; res = null; G.toast('🔍 ' + (rd + 1) + '판! 이번엔 ' + total() + '곳이 달라요'); Y.snd('click'); M.send(); } else if (!fin) { fin = 1; M.finish(); } }
        return;
      }
      if (found[rd].size >= total()) {
        party = 0.001; const c = M.at(ss.y, HF - 3, 0);
        Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 600); G.FX.fireworks(c.x, ss.y.y + 6, c.z, 6);
        G.toast(rd === RD.length - 1 ? '🏠 다 찾았어요! 문이 열리고 고양이가 야옹~' : '🏠 ' + total() + '곳 다 찾았어요! 문이 열려요 · 다음 판은 ' + RD[rd + 1] + '곳'); M.send(); return;
      }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > 6.0 || q.r < -8.6 || q.r > 8.6) { const o = M.at(ss.y, Math.max(-1, Math.min(5.8, q.f)), Math.max(-8.2, Math.min(8.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    press(ss) {
      if (party || fin) return;
      const st = SETS(ss)[rd], left = st.filter(i => !found[rd].has(i)), a = aimed(ss, left);
      if (a && res && res.i === a.i) { G.toastOnce('difres', '🎁 거긴 ' + M.name() + ' 몫이에요! 잠깐 다른 데를 찾아봐요', 2); return; }
      if (a) {
        found[rd].add(a.i); lastFind = ss.t; Y.snd('yay');
        const w = spotW(ss.y, 1, a.i); G.FX.pop && G.FX.pop(w.x, w.y, w.z, 0xffd23f, 16, 1.6);
        G.toast('✨ 찾았다! ' + PARTS[a.i].n + ' · ' + found[rd].size + '/' + total());
        if (M.duo()) { streak++; if (streak >= 3) { const rest = st.filter(i => !found[rd].has(i)); if (rest.length >= 2) { res = { r: rd, i: rest[0], u: ss.t + RES }; G.toast('🎁 다음 한 곳은 ' + M.name() + '에게 양보해요 (10초)'); } streak = 0; } }
        M.send(); return;
      }
      const s = aimSide(ss); wig[s > 0 ? 1 : 0] = 0.5; Y.snd('oops');
      G.toastOnce('difno', s ? '🤔 음~ 거기는 똑같아요! 두 집을 번갈아 봐요' : '🔍 집 쪽을 바라보고 가운데 + 로 맞춰요', 1.2);
    },
    hud(ss) {
      const n = total(), got = found[rd].size, head = (rd + 1) + '/' + RD.length + '판 · 찾은 곳 ' + got + '/' + n + (M.duo() ? ' (둘이 함께)' : '');
      if (ss.end || fin) return { big: '🏠 다 찾았어요!', cls: 'go', small: '고양이가 야옹~ 고마워요' };
      if (party) return { big: '🎉 ' + n + '곳 다 찾았어요!', cls: 'go', small: rd < RD.length - 1 ? '다음 판은 ' + RD[rd + 1] + '곳!' : '문이 열려요!' };
      if (partnerRes(ss) >= 0) return { big: '✨ 반짝이는 곳을 찾아봐요!', cls: 'go', small: M.name() + '가 한 곳 양보했어요 · ' + head, btn: '🔍 여기!' };
      if (res) return { big: '🎁 한 곳은 ' + M.name() + ' 몫이에요', cls: '', small: head + ' · 다른 데를 찾아봐요', btn: '🔍 여기!' };
      return { big: '🔍 다른 곳 ' + got + '/' + n, cls: '', small: head + ' · 가운데 + 로 맞추고 누르기', btn: '🔍 여기!' };
    },
    draw
  });

  // ---------- 모형: 집 두 채(공통 몸통 + 다른 곳 부품 a/b) · 찾은 동그라미 · 반짝 힌트 · 고양이 말풍선 ----------
  let made = false, houses = [], rings = [], spark = null, meow = [];
  function ringTex(col) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.stroke();
    return new THREE.CanvasTexture(c);
  }
  function starTex() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✨', 32, 34);
    return new THREE.CanvasTexture(c);
  }
  function house() {
    const g = new THREE.Group(), R = ROOFC, D = 0x5a3a22;
    g.add(new THREE.Mesh(Y.merge([
      [4, 3, 4.2, WALL, 0, 1.5, 0], [4.3, 0.18, 4.5, 0xbfa780, 0, 0.09, 0],
      [4.4, 0.5, 4.8, R, 0, 3.25, 0], [3.4, 0.5, 4.8, R, 0, 3.75, 0], [2.3, 0.5, 4.8, R, 0, 4.25, 0], [1.1, 0.4, 4.8, R, 0, 4.7, 0],
      [0.5, 1.1, 0.5, 0xb5462f, 0.55, 4.45, -1.35], [0.6, 0.14, 0.6, 0x8a3423, 0.55, 5.03, -1.35],
      [0.04, 1.75, 1.05, 0x1a1008, -2.01, 0.87, 0], [0.7, 0.12, 1.4, 0xc9b89a, -2.4, 0.06, 0]]), Y.VC));
    const parts = PARTS.map(p => {
      const mk = L => { if (!L.length) return null; const m = new THREE.Mesh(Y.merge(L), Y.VC); return m; };
      const a = mk(p.a), b = mk(p.b);
      if (p.door) { const piv = new THREE.Group(); piv.position.set(-2.02, 0, -0.5); for (const m of [a, b]) if (m) piv.add(m); g.add(piv); return { a, b, piv }; }
      for (const m of [a, b]) if (m) g.add(m);
      return { a, b };
    });
    g.userData.parts = parts; g.visible = false; G.scene.add(g); return g;
  }
  function model() {
    made = true; houses = [house(), house()];
    const RT = [ringTex('#ffd23f'), ringTex('#ff6fae')];
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: RT[0], transparent: true, depthTest: false, fog: false })); s.renderOrder = 11; s.scale.set(1.1, 1.1, 1); s.visible = false; G.scene.add(s); rings.push(s); }
    rings.RT = RT;
    spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthTest: false, fog: false })); spark.renderOrder = 12; spark.visible = false; G.scene.add(spark);
    for (let i = 0; i < 2; i++) { const s = Y.tag('🐱 야옹~', 1.9); s.visible = false; G.scene.add(s); meow.push(s); }
  }
  function hide() { if (!made) return; for (const o of [...houses, ...rings, spark, ...meow]) o.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, [fx, fz] = Y.DIRS[y.d], rot = -Math.atan2(fz, fx);
    const diffs = on ? SETS(ss)[rd] : [5, 3], open = on && party ? Math.min(1, party * 1.4) : 0;
    houses.forEach((h, j) => {
      const side = j ? 1 : -1, c = M.at(y, HF, side * HR), w = wig[j];
      h.visible = true; h.position.set(c.x, y.y + (on && party ? Math.abs(Math.sin(party * 8)) * 0.15 : 0), c.z); h.rotation.set(0, rot + (w > 0 ? Math.sin(w * 40) * 0.05 : 0), 0);
      h.userData.parts.forEach((p, i) => { const useB = j === 1 && diffs.includes(i); if (p.a) p.a.visible = !useB; if (p.b) p.b.visible = useB; if (p.piv) p.piv.rotation.y = -open * 1.4; });
      const m = meow[j]; m.visible = !!(on && party > 0.6); if (m.visible) { const p = M.at(y, HF - 2.9, side * HR - 0.2); m.position.set(p.x, y.y + 1.9 + Math.abs(Math.sin(time * 5 + j)) * 0.25, p.z); }
    });
    // 찾은 곳: 두 집 모두 같은 자리에 동그라미
    let n = 0;
    if (on) for (const i of found[rd]) for (const side of [-1, 1]) { if (n >= rings.length) break; const s = rings[n++], w = spotW(y, side, i); s.visible = true; s.material.map = rings.RT[0]; s.position.set(w.x, w.y, w.z); const k = 1 + Math.sin(time * 4 + i) * 0.06; s.scale.set(1.1 * k, 1.1 * k, 1); }
    for (; n < rings.length; n++) rings[n].visible = false;
    // 반짝 힌트: 형제 몫(내 화면에만) → 20초 못 찾으면 남은 곳 하나
    spark.visible = false;
    if (on && !party && !fin) {
      let si = partnerRes(ss);
      if (si < 0 && ss.t - lastFind > HINT) { const left = diffs.filter(i => !found[rd].has(i)); if (left.length) si = left[Math.floor((ss.t - lastFind - HINT) / 6) % left.length]; }
      if (si >= 0) { const w = spotW(y, 1, si), a = time * 2.2; spark.visible = true; spark.position.set(w.x + Math.cos(a) * 0.9, w.y + 0.3 + Math.sin(a * 1.3) * 0.4, w.z + Math.sin(a) * 0.9); const k = 0.7 + Math.abs(Math.sin(time * 5)) * 0.4; spark.scale.set(k, k, 1); }
    }
  }
  M._t = { PARTS, sets: () => SETS(M._dbg().ss), st: () => ({ rd, found: found.map(s => [...s]), party, fin, res, streak }), spotW: (side, i) => spotW(M._dbg().ss.y, side, i), aimed: l => aimed(M._dbg().ss, l) };
})(window.G);
