// J-City — 새 놀이 12/15: 🧗 슝 짚라인 (J12/14-5) · 왕국·창조
// 짚라인 기둥 블록을 놓으면, 30칸 안에서 '더 낮은 곳에 있는 가장 가까운 기둥'과 저절로 줄이 이어져요(직접 짝 짓기 없음).
// 높은 기둥을 바라보고 [🧗 타기] → 줄에 매달려 슝~ 낮은 기둥까지. 낮은 기둥에서 또 줄이 이어지면 줄줄이 계속 타요.
// [숙이기]나 [🧗 내리기]면 중간에 뛰어내려요. 줄 앞이 막혀 있으면 거기서 내려요.
// 줄·기둥 막대는 블록이 아니라 장식(가까운 것만 그려요)이고, 기둥 블록만 저장·함께하기 돼요.
// 왕국에서 형제가 단 줄도 탈 수 있어요(부수기는 그대로 안 돼요). 형제 화면엔 내 머리 위에 노란 도르래가 보여요(위치 신호 h)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Z = G.Zip = {};
  const RANGE = 30, ROD = 2.5, HANG = 1.95, MAXV = 13, MINV = 2.5;
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const key = (x, y, z) => x + ',' + y + ',' + z;

  // ---------- 기둥 찾기 · 줄 잇기 ----------
  let posts = [], down = new Map(), ups = new Map(), sig = '', scanT = 0;
  function linkOf(p) { // 더 낮고(1칸 이상) 30칸 안에서 가장 가까운 기둥
    let best = null, bd = 1e9;
    for (const q of posts) {
      if (q.y >= p.y) continue;
      const h = Math.hypot(q.x - p.x, q.z - p.z);
      if (h > RANGE || Math.hypot(h, q.y - p.y) < 3) continue;
      if (h < bd) { bd = h; best = q; }
    }
    return best;
  }
  function scan() {
    const e = W.edits, list = [];
    for (const k in e) {
      if (e[k] !== B.ZIP) continue;
      const c = k.split(',').map(Number);
      if (W.get(c[0], c[1], c[2]) !== B.ZIP) continue;
      list.push({ x: c[0], y: c[1], z: c[2], k, d: Math.hypot(P.x - c[0], P.z - c[2]) });
    }
    list.sort((a, b) => a.d - b.d); list.length = Math.min(list.length, 160);
    const s = list.map(p => p.k).sort().join('|');
    if (s === sig) return false;
    sig = s; posts = list; down = new Map(); ups = new Map();
    for (const p of posts) { const q = linkOf(p); if (q) { down.set(p.k, q); ups.set(q.k, (ups.get(q.k) || 0) + 1); } }
    draw();
    return true;
  }
  // 줄 위의 점 (조금 처진 줄): t = 0(높은 쪽) ~ 1(낮은 쪽)
  const top = p => ({ x: p.x + 0.5, y: p.y + 1 + ROD, z: p.z + 0.5 });
  function ropeAt(a, b, t) {
    const A = top(a), C = top(b), L = Math.hypot(C.x - A.x, C.y - A.y, C.z - A.z), sag = Math.min(1.2, L * 0.035);
    return { x: A.x + (C.x - A.x) * t, y: A.y + (C.y - A.y) * t - sag * 4 * t * (1 - t), z: A.z + (C.z - A.z) * t };
  }
  const lenOf = (a, b) => { const A = top(a), C = top(b); return Math.hypot(C.x - A.x, C.y - A.y, C.z - A.z); };

  // ---------- 그리기 (가까운 기둥 막대 60개 · 줄 40개) ----------
  const grp = new THREE.Group(); let added = false;
  const mRod = new THREE.MeshLambertMaterial({ color: 0x7a5230 }), mBar = new THREE.MeshLambertMaterial({ color: 0x5e3d22 });
  const mRope = new THREE.MeshLambertMaterial({ color: 0x3d3a36 }), mRing = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x3a2a00 });
  const gRod = new THREE.CylinderGeometry(0.09, 0.11, ROD, 6); gRod.translate(0, ROD / 2, 0);
  const gBar = new THREE.BoxGeometry(0.7, 0.1, 0.1); gBar.translate(0, ROD - 0.12, 0);
  const gRing = new THREE.TorusGeometry(0.13, 0.035, 5, 10); gRing.translate(0, ROD, 0);
  function clearGrp() {
    for (const c of [...grp.children]) { grp.remove(c); if (c.userData.own) c.geometry.dispose(); }
  }
  function draw() {
    if (!added && G.scene) { G.scene.add(grp); added = true; }
    clearGrp();
    posts.slice(0, 60).forEach(p => {
      const q = down.get(p.k), ang = q ? Math.atan2(q.x - p.x, q.z - p.z) : 0;
      for (const [g, m] of [[gRod, mRod], [gBar, mBar], [gRing, mRing]]) {
        const o = new THREE.Mesh(g, m); o.position.set(p.x + 0.5, p.y + 1, p.z + 0.5); o.rotation.y = ang + (g === gBar ? Math.PI / 2 : 0); grp.add(o);
      }
    });
    let n = 0;
    for (const p of posts) {
      const q = down.get(p.k); if (!q || n >= 40) continue; n++;
      const pts = []; for (let i = 0; i <= 10; i++) { const r = ropeAt(p, q, i / 10); pts.push(new THREE.Vector3(r.x, r.y, r.z)); }
      const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.04, 4, false), mRope);
      o.userData.own = 1; grp.add(o);
    }
  }
  // 도르래(손잡이 + 노란 바퀴): 내 것 1 · 형제 것 1
  function pulley() {
    const g = new THREE.Group();
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), mRing); wheel.rotation.z = Math.PI / 2; wheel.position.y = 0.05; g.add(wheel);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), mBar); bar.position.y = -0.18; g.add(bar);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), mBar); hand.position.y = -0.38; g.add(hand);
    g.visible = false; return g;
  }
  const myPul = pulley(), peerPul = pulley(); let pulAdded = false;

  // ---------- 타기 ----------
  let ride = null;
  const bOff = $('bZipOff');
  function stop(msg, land) {
    if (!ride) return;
    ride = null; P.zip = false; P.zipRide = null; P.vy = 0;
    if (land) { let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 6) P.y += 1; }
    if (P.crouch && P.setCrouch(false)) { const b = $('bCrouch'); if (b) b.classList.remove('on'); }
    if (bOff) bOff.hidden = true;
    if (msg) G.toast(msg);
  }
  function rideTick(dt, inp) {
    const r = ride; if (!r) return;
    if (P.fly) { stop(''); return; }
    if (P.crouch) { stop('🧗 폴짝! 중간에 뛰어내렸어요'); return; }
    const a = r.a, b = r.b, A = top(a), C = top(b), sin = (A.y - C.y) / r.L;
    r.v = Math.min(MAXV, r.v + (4 + 12 * sin) * dt);
    const left = r.L - 0.5 - r.s;
    if (left < 3) r.v = Math.max(MINV, Math.min(r.v, left * 3.5 + MINV));
    const ns = Math.min(r.L - 0.5, r.s + r.v * dt), pt = ropeAt(a, b, ns / r.L);
    const nx = pt.x, ny = pt.y - HANG, nz = pt.z;
    const nearPost = q => Math.hypot(nx - q.x - 0.5, nz - q.z - 0.5) < 0.95; // 양 끝 기둥 칸에는 부딪히지 않아요
    if (!nearPost(a) && !nearPost(b) && P.hit(nx, ny, nz, 1.7)) { stop('🧗 앗, 줄 앞이 막혀서 내렸어요'); return; }
    P.x = nx; P.y = ny; P.z = nz; P.vy = 0; P.ground = false; r.s = ns;
    r.trail -= dt; if (r.trail <= 0) { r.trail = 0.12; G.FX.pop(pt.x, pt.y + 0.05, pt.z, 0xffe27a, 2, 0.5); }
    if (ns >= r.L - 0.5) {
      const nxt = down.get(b.k);
      if (nxt && r.legs < 12) { r.a = b; r.b = nxt; r.L = lenOf(b, nxt); r.s = 0.5; r.legs++; snd('lift', -1); G.toastOnce('zipchain', '🧗 줄이 또 이어져요! 계속 슝~', 4); return; }
      snd('pop'); G.FX.pop(P.x, P.y + 0.2, P.z, 0xffe27a, 12, 1.6);
      stop(r.legs > 1 ? `🧗 도착! 줄 ${r.legs}개를 줄줄이 탔어요` : '🧗 슝~ 도착!', true);
    }
  }
  function start(p) {
    const q = down.get(p.k), L = lenOf(p, q), pt = ropeAt(p, q, 0.5 / L);
    if (P.hit(pt.x, pt.y - HANG, pt.z, 1.7)) { G.toast('🧗 기둥 위가 막혀서 탈 수 없어요. 기둥 위 3칸을 비워 줘요'); return; }
    if (P.crouch) P.setCrouch(false);
    ride = { a: p, b: q, L, s: 0.5, v: MINV, trail: 0, legs: 1 };
    P.zip = true; P.zipRide = rideTick;
    P.x = pt.x; P.y = pt.y - HANG; P.z = pt.z; P.vy = 0;
    if (bOff) bOff.hidden = false;
    snd('lift', -1);
    const owner = mode === 'kingdom' && G.isProtected && G.isProtected(p.x, p.y, p.z);
    G.toastOnce('ziphelp', '🧗 슝~! [숙이기]나 [🧗 내리기]를 누르면 중간에 뛰어내려요' + (owner ? ` (${name(owner)}네 짚라인)` : ''), 30);
  }
  Z.useBlock = function (t) {
    if (!mode || mode === 'war') return false;
    if (ride) return true;
    scan();
    const k = key(t.x, t.y, t.z), p = posts.find(o => o.k === k);
    if (!p) return true;
    if (P.fly) { G.toast('🧗 날기를 끄고 타요'); return true; }
    if (down.get(k)) { start(p); return true; }
    if (ups.get(k)) G.toastOnce('zipend', '🧗 여기는 내리는 기둥이에요! 줄이 이어진 높은 기둥에서 [🧗 타기]를 눌러요', 3);
    else G.toastOnce('zipnone', `🧗 아직 줄이 없어요. ${RANGE}칸 안, 이 기둥보다 낮은 곳에 기둥을 하나 더 놓으면 줄이 이어져요`, 3);
    return true;
  };
  // 바라보는 기둥에 맞는 단추 글씨 (fun.js)
  Z.label = function (t) {
    const k = key(t.x, t.y, t.z);
    return down.get(k) ? '🧗 타기' : ups.get(k) ? '🧗 내리는 곳' : '🧗 줄 없음';
  };
  Z.riding = () => !!ride;
  // 기둥을 놓았을 때 (game.js)
  Z.placed = function (x, y, z, v) {
    if (v !== B.ZIP || !mode || mode === 'war') return;
    scan();
    const k = key(x, y, z), q = down.get(k), up = posts.find(p => { const d = down.get(p.k); return d && d.k === k; });
    const show = (a, b) => { for (let i = 1; i < 10; i++) { const r = ropeAt(a, b, i / 10); G.FX.pop(r.x, r.y, r.z, 0xffe27a, 3, 0.6); } };
    if (q) show(posts.find(p => p.k === k), q);
    if (up) show(up, posts.find(p => p.k === k));
    if (q || up) { snd('yay'); G.toast(`🧗 줄이 쭉 이어졌어요! ${q ? '이 기둥을 바라보고 [🧗 타기]!' : '높은 기둥에서 [🧗 타기]를 눌러 봐요'}`); }
    else G.toastOnce('zipplace', `🧗 짚라인 기둥! ${RANGE}칸 안, 더 낮은 곳에 기둥을 하나 더 놓으면 줄이 저절로 이어져요`, 60);
  };

  // ---------- 시작 · 매 프레임 ----------
  Z.init = function (w, m) {
    who = w; mode = m;
    if (ride) stop('');
    sig = ''; posts = []; down = new Map(); ups = new Map(); scanT = 0;
    clearGrp(); myPul.visible = peerPul.visible = false;
  };
  Z.update = function (dt) {
    if (!mode) return;
    time += dt;
    if (!pulAdded && G.scene) { G.scene.add(myPul); G.scene.add(peerPul); pulAdded = true; }
    if (mode === 'war') { myPul.visible = peerPul.visible = false; return; }
    scanT -= dt; if (scanT <= 0) { scanT = 0.8; scan(); }
    if (ride && W.get(ride.b.x, ride.b.y, ride.b.z) !== B.ZIP) stop('🧗 기둥이 없어져서 내렸어요');
    if (ride && W.get(ride.a.x, ride.a.y, ride.a.z) !== B.ZIP) stop('🧗 기둥이 없어져서 내렸어요');
    myPul.visible = !!ride;
    if (ride) { myPul.position.set(P.x, P.y + HANG, P.z); myPul.rotation.y = Math.atan2(ride.b.x - ride.a.x, ride.b.z - ride.a.z); myPul.children[0].rotation.x = time * 20; }
    const o = G.Net.peers && G.Net.peers[other()];
    peerPul.visible = !!(o && o.mesh && o.mesh.visible && o.online && o.hang);
    if (peerPul.visible) { peerPul.position.set(o.x, o.y + HANG, o.z); peerPul.rotation.y = o.yaw || 0; peerPul.children[0].rotation.x = time * 20; }
  };
  Z._dbg = () => ({ posts: posts.map(p => p.k), down: [...down].map(([k, q]) => k + '>' + q.k), ride });
  if (bOff) bOff.addEventListener('click', e => { e.stopPropagation(); stop('🧗 폴짝! 중간에 뛰어내렸어요'); });
})(window.G);
