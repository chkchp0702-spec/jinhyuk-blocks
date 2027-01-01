// J-City — 새 놀이 12/18: 🎨 물감 공 철퍽! (J12/18-4) · 창조
// [도장] → 🎨 물감 벽(나무 틀 + 하얀 캔버스 12×6) → 벽을 바라보면 아래에 물감 색 + [🎨 던지기] → 물감 공이 휙~ 철퍽!
//   물감은 캔버스 칸에만 묻어요(형제 집은 안 물들어요). 노랑+파랑=초록 · 빨강+노랑=주황 · 빨강+파랑=보라, 나머지는 새 색으로 덮어요
//   하얀 칸이 없어지면 둘 다 폭죽 펑! 다 채운 뒤에만 [🧽 새 벽]이 나와요(두 번 눌러야 하얘져요). 누가 많이 칠했는지는 안 세요
// 캔버스 색은 블록 값(97~106 = 하양~검정)이라 저장·함께하기가 그대로 돼요. 신호 'pnt/'는 날아가는 공을 보여 주기만 해요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Pt = G.Paint = {};
  let who = null, mode = null, time = 0, pen = 1, cd = 0, rayT = 0, aim = null, seenT = 0, wall = null, wallT = 0, sure = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const seen = {};
  const dup = d => { const k = d.from + ':' + d.q; if (seen[k]) return true; seen[k] = 1; return false; };
  const RANGE = 22, CD = 0.4, INKS = [1, 3, 6, 2, 4, 7, 5, 8, 9];
  const PN = ['하양', '빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍', '검정'];
  const MIX = { '1,3': 2, '3,6': 4, '1,6': 7 };
  const is = Pt.is = v => v >= B.CANVAS && v <= B.CANVAS + 9;
  const mixOf = (a, b) => MIX[Math.min(a, b) + ',' + Math.max(a, b)] || b;
  const key = (x, y, z) => x + ',' + y + ',' + z;
  const mineAt = {}; // 내가 방금 칠한 칸(둘이 같은 때 칠했을 때 두 화면이 같은 색이 되게)

  // 형제가 칠한 칸이 왔어요(net.js). 둘이 1초 안에 같은 칸을 칠했으면 진혁이 색으로 맞춰요 → true 면 형제 색을 안 받아요
  Pt.recv = function (x, y, z, v) {
    const k = key(x, y, z);
    if (who === 'jh' && is(v) && mineAt[k] && time - mineAt[k].t < 1 && W.get(x, y, z) === mineAt[k].v) { G.Net.edit(x, y, z, mineAt[k].v); return true; }
    delete G.Net.myEd[k]; G.Net.bump(); return false; // 이제 그 칸의 진짜 기록은 형제 쪽이에요
  };

  // ---------- 날아가는 물감 공 ----------
  const balls = [], geo = new THREE.SphereGeometry(0.2, 10, 8), mats = {};
  const matOf = c => mats[c] || (mats[c] = new THREE.MeshBasicMaterial({ color: G.COLOR_HEX[c] }));
  function fling(a, b, c, hit) {
    const m = new THREE.Mesh(geo, matOf(c)); m.position.set(a.x, a.y, a.z); G.scene.add(m);
    const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    balls.push({ m, a, b, c, hit, t: 0, T: Math.max(0.16, d / 26), h: d * 0.06 });
  }
  function ballTick(dt) {
    for (let i = balls.length - 1; i >= 0; i--) {
      const q = balls[i]; q.t += dt; const k = Math.min(1, q.t / q.T);
      q.m.position.set(q.a.x + (q.b.x - q.a.x) * k, q.a.y + (q.b.y - q.a.y) * k + Math.sin(k * Math.PI) * q.h, q.a.z + (q.b.z - q.a.z) * k);
      q.m.scale.set(1, 1 - 0.2 * Math.sin(q.t * 30), 1);
      if (k < 1) continue;
      G.scene.remove(q.m); balls.splice(i, 1);
      G.FX.pop(q.b.x, q.b.y, q.b.z, G.COLOR_HEX[q.c], 14, 2.6);
      if (Math.hypot(P.x - q.b.x, P.z - q.b.z) < 30) snd('splat');
      if (q.hit) splat(q.hit, q.c);
    }
  }
  function splat(h, c) {
    if (!is(W.get(h.x, h.y, h.z))) return;
    const ax = h.n[0] ? [[0, 1, 0], [0, 0, 1]] : h.n[1] ? [[1, 0, 0], [0, 0, 1]] : [[1, 0, 0], [0, 1, 0]];
    let mixed = -1, n = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      if (i && j && Math.random() < 0.4) continue; // 모서리는 들쭉날쭉 — 철퍽 모양
      const x = h.x + ax[0][0] * i + ax[1][0] * j, y = h.y + ax[0][1] * i + ax[1][1] * j, z = h.z + ax[0][2] * i + ax[1][2] * j, v = W.get(x, y, z);
      if (!is(v)) continue;
      const was = v - B.CANVAS, now = mixOf(was, c); if (now === was) continue;
      if (now !== c) mixed = now;
      W.setBlock(x, y, z, B.CANVAS + now); G.Net.edit(x, y, z, B.CANVAS + now); mineAt[key(x, y, z)] = { t: time, v: B.CANVAS + now }; n++;
    }
    if (mixed >= 0) G.toastOnce('mix' + mixed, '🎨 와! 색이 섞여서 ' + PN[mixed] + '이 됐어요!', 8);
    if (n) { wallT = 0; G.ui && G.ui.queueSave && G.ui.queueSave(); }
  }
  function look() {
    const d = new THREE.Vector3(); G.cam.getWorldDirection(d);
    const h = W.raycast(P.eye(), d, RANGE);
    return h && is(W.get(h.x, h.y, h.z)) ? { h, d } : null;
  }
  function hitPoint(o, d, h) { // 맞은 면 위의 점
    const i = h.n[0] ? 'x' : h.n[1] ? 'y' : 'z', s = h.n[0] || h.n[1] || h.n[2], pl = h[i] + (s > 0 ? 1.02 : -0.02), t = (pl - o[i]) / (d[i] || 1e-6);
    return { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t };
  }
  Pt.throwBall = function () {
    if (mode !== 'creative' || cd > 0 || (G.ui && G.ui.isCity())) return false;
    const l = look();
    if (!l) { G.toastOnce('pntaim', '🎨 하얀 물감 벽을 바라보고 던져요', 2); return false; }
    cd = CD; snd('whoosh');
    const e = P.eye(), s = Math.sin(P.yaw), c = Math.cos(P.yaw), a = { x: e.x + c * 0.3 - s * 0.4, y: e.y - 0.25, z: e.z - s * 0.3 - c * 0.4 }, b = hitPoint(e, l.d, l.h);
    fling(a, b, pen, l.h);
    if (!G.Net.off && G.Net.started && G.Net.peerOnline(other())) { const r = v => +v.toFixed(1); G.Net.pub('pnt/' + who, { from: who, a: [r(a.x), r(a.y), r(a.z)], b: [r(b.x), r(b.y), r(b.z)], c: pen }, false); }
    return true;
  };
  G.Net.on('pnt/', 'pnt/+', d => {
    if (mode !== 'creative' || !d || d.from !== other() || dup(d) || balls.length > 20) return;
    const ok = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite), c = d.c | 0;
    if (!ok(d.a) || !ok(d.b) || c < 1 || c > 9) return;
    fling({ x: d.a[0], y: d.a[1], z: d.a[2] }, { x: d.b[0], y: d.b[1], z: d.b[2] }, c, null);
  });

  // ---------- 벽 한 장 (이어진 캔버스 칸) ----------
  function flood(s) {
    const out = [], q = [[s.x, s.y, s.z]], vis = new Set([key(s.x, s.y, s.z)]); let white = 0;
    while (q.length && out.length < 600) {
      const [x, y, z] = q.pop(), v = W.get(x, y, z); if (!is(v)) continue;
      out.push([x, y, z]); if (v === B.CANVAS) white++;
      for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const k = key(x + a, y + b, z + c); if (!vis.has(k)) { vis.add(k); q.push([x + a, y + b, z + c]); } }
    }
    return { cells: out, white };
  }
  function wallTick(dt) { // 하얀 칸이 다 없어지는 순간을 두 화면이 각자 알아채요(새 신호 없음)
    if (!wall) return;
    wallT -= dt; if (wallT > 0) return; wallT = 0.35;
    const f = flood(wall.at), full = f.cells.length >= 12 && f.white === 0;
    if (!f.cells.length) { wall = null; return; }
    if (full && wall.white > 0) {
      let cx = 0, cy = 0, cz = 0; for (const c of f.cells) { cx += c[0]; cy += c[1]; cz += c[2]; } const n = f.cells.length;
      G.FX.fireworks(cx / n, cy / n + 5, cz / n, 8); snd('yay'); setTimeout(() => snd('clap'), 300);
      G.toast('🎉 하얀 데가 하나도 없어요! ' + (G.Net.peerOnline(other()) ? '둘이 함께 만든' : '멋진') + ' 물감 벽 완성!');
    }
    wall.white = f.white; wall.n = f.cells.length; wall.full = full;
  }
  function newWall() {
    if (!wall || !wall.full) return;
    if (sure <= 0) { sure = 4; G.toast('🧽 한 번 더 누르면 벽이 다시 하얘져요'); return; }
    sure = 0;
    const f = flood(wall.at); if (f.white) return;
    for (const [x, y, z] of f.cells) { W.setBlock(x, y, z, B.CANVAS); G.Net.edit(x, y, z, B.CANVAS); }
    wall.white = f.cells.length; wall.full = false; snd('magic'); G.ui && G.ui.queueSave && G.ui.queueSave();
    G.toast('🧽 뽀득뽀득! 새하얀 벽이 됐어요');
  }

  // ---------- 바라보고 [놓기] 해도 던져요 (fun.js 방식, 아래 단추는 물감 줄에 따로 있어요) ----------
  Pt.owns = v => is(v) && mode === 'creative';
  Pt.cls = ''; Pt.label = () => ''; Pt.busy = () => false;
  Pt.useBlock = function () { Pt.throwBall(); return true; };

  // ---------- 물감 줄 ----------
  const hex = i => '#' + G.COLOR_HEX[i].toString(16).padStart(6, '0');
  function pal() {
    const el = $('pntPal'); if (!el) return;
    el.innerHTML = INKS.map(i => `<button data-c="${i}" class="${i === pen ? 'on' : ''}" style="background:${hex(i)}" aria-label="${PN[i]} 물감"></button>`).join('');
  }
  if ($('pntPal')) $('pntPal').addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('[data-c]'); if (!b) return; pen = +b.dataset.c; pal(); snd('note', pen % 7, 0.4); try { localStorage.setItem('jc-ink-' + who, pen); } catch (x) { } });
  if ($('pntGo')) $('pntGo').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); Pt.throwBall(); });
  if ($('pntNew')) $('pntNew').addEventListener('click', e => { e.stopPropagation(); newWall(); });
  function ui(city) {
    const el = $('pntBar'); if (!el) return;
    const show = !city && !P.zipRide && seenT > 0 && !!wall && !(G.Play && G.Play.stampOn && G.Play.stampOn());
    el.hidden = !show; document.body.classList.toggle('painting', show);
    if (!show) return;
    const t = wall.white > 0 ? '하얀 칸 ' + wall.white + '개' : '';
    if ($('pntLeft').textContent !== t) $('pntLeft').textContent = t;
    $('pntNew').hidden = !wall.full;
    const nt = sure > 0 ? '🧽 한 번 더!' : '🧽 새 벽'; if ($('pntNew').textContent !== nt) $('pntNew').textContent = nt;
  }

  // ================= 시작 · 매 프레임 =================
  Pt.init = function (w, m) {
    who = w; mode = m; aim = wall = null; seenT = 0; cd = 0; sure = 0;
    for (const b of balls) G.scene.remove(b.m); balls.length = 0;
    let s = 0; try { s = +localStorage.getItem('jc-ink-' + w); } catch (e) { }
    pen = INKS.includes(s) ? s : w === 'jy' ? 3 : 6; pal();
    const el = $('pntBar'); if (el) el.hidden = true; document.body.classList.remove('painting');
  };
  Pt.update = function (dt, o) {
    if (mode !== 'creative') return;
    time += dt; if (cd > 0) cd -= dt; if (sure > 0) sure -= dt; if (seenT > 0) seenT -= dt;
    const city = !!(o && o.cityView);
    rayT -= dt;
    if (rayT <= 0 && !city) {
      rayT = 0.15; const l = look(); aim = l && l.h;
      if (aim) {
        seenT = 2.5; const k = { x: aim.x, y: aim.y, z: aim.z };
        if (!wall || Math.hypot(wall.at.x - k.x, wall.at.y - k.y, wall.at.z - k.z) > 20) { const f = flood(k); wall = { at: k, white: f.white, n: f.cells.length, full: f.cells.length >= 12 && !f.white }; }
        else if (!is(W.get(wall.at.x, wall.at.y, wall.at.z))) wall.at = k;
        G.toastOnce('pnthelp', '🎨 물감 벽! 색을 고르고 [🎨 던지기]. 노랑 위에 파랑을 던지면? 초록!', 120);
      }
    }
    ballTick(dt); wallTick(dt); ui(city);
  };
  Pt._dbg = () => ({ wall, pen, aim, balls: balls.length });
  Pt._test = { splat, newWall, flood };
})(window.G);
