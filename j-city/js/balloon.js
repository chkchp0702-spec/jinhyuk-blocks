// J-City — 🎈 둘이 타는 열기구 (J1/1-4 · 창조 세상)
// [🚗] → [🎈 열기구] 를 누르면 바구니가 뿅! 형제가 가까이(5칸) 오면 [🎈 같이 타기] 로 같은 바구니에 쏙.
// 둘이 타면 한 명은 🔥 불꽃(위로), 한 명은 🧭 방향을 맡고 20초마다 저절로 바뀌어요(3초 전에 "곧 바꿔요!"). 혼자면 둘 다 해요.
// 불꽃을 안 누르면 천천히 내려와요(안 다쳐요). 하늘섬 옆 구름 착륙장 3곳에 사뿐 내리면 깃발 + ⭐ 10 (착륙장마다 하루 한 번, 둘 다 똑같이).
// 움직임은 띄운 사람(주인) 기기가 계산해요. 같이 탄 사람은 주인 자리에 붙어 가고, 자기 단추(불꽃·방향)만 신호로 보내요.
// 신호 'bal/<누구>': join·off·end·in(불꽃·방향)·st(같이 탔는지·누가 불꽃·바뀔 때까지 몇 초·불꽃 켜짐)·pad(착륙) + 움직임 신호 v=6(열기구 주인)
// 블록·저장은 건드리지 않아요. 그리기 호출: 열기구 하나에 1, 착륙장 하나에 1(3곳).
window.G = window.G || {};
(function (G) {
  const B = G.Balloon = {};
  const P = G.P, $ = id => document.getElementById(id), W = () => G.W;
  const UP = 3.2, DOWN = 1.1, SPD = 5.5, SWAP = 20, WARN = 3, OFF = 0.9, NEAR = 5, CAMD = 10, PADR = 3.2, XP = 10;
  const ARW = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'];
  let scene, K, who = '', mode = '', time = 0;
  let role = 0;            // 0 안 탐 · 1 주인(내가 띄움) · 2 손님(형제 열기구에 탐)
  let mate = false, fireWho = '', swapT = 0, vx = 0, vy = 0, vz = 0, landed = false, onPad = -1, padSeen = -1;
  let fireBtn = false, fireOn = false, rin = { f: 0, dx: 0, dz: 0, t: -9 }, inT = 0, stT = 0, sndT = 0, lostT = 0, dist = 0, lx = 0, lz = 0, cd = CAMD, lq = 0, hudT = 0, lastFw = '';
  let pst = { m: 0, fw: '', sw: 0, fr: 0, t: -9 };   // 형제 열기구 상태(형제가 주인일 때)
  let geo = null, padGeo = null, pads = [], done = {}, doneDay = 0;
  const meshes = {};
  const other = () => G.Net.other(who), name = w => G.Net.name(w);
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const day = () => Math.floor((Date.now() + 9 * 3600e3) / 86400e3);
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('bal/' + who, Object.assign({ from: who }, o), false); };
  const peer = () => { const o = G.Net.peers && G.Net.peers[other()]; return o && o.online && o.mesh && o.mesh.visible ? o : null; };
  const isCity = () => !!(G.ui && G.ui.isCity && G.ui.isCity());

  B.on = () => role;
  B.busy = () => false;

  // ---------- 착륙장 기록 (이 기기 · 하루) ----------
  function loadDone() { done = {}; doneDay = day(); try { const s = JSON.parse(localStorage.getItem('jc-bal-' + who) || 'null'); if (s && s.d === doneDay && s.p) done = s.p; } catch (e) { } }
  function saveDone() { try { localStorage.setItem('jc-bal-' + who, JSON.stringify({ d: doneDay, p: done })); } catch (e) { } }
  const nDone = () => pads.reduce((n, p, i) => n + (done[i] ? 1 : 0), 0);

  // ---------- 모양 ----------
  function build() {
    const { bx, sph, cyl, mtx, RB } = K, beam = G.Parade.beam, o = [];
    const WK = 0xc98a4a, WD = 0x9a6430, RP = 0xfff4e0, ey = 6.3, er = 3.0, cut = Math.PI * 0.82;
    o.push(bx(2.2, 0.15, 1.6, 0, -0.075, 0, WD));                                                      // 바닥
    for (const s of [-1, 1]) o.push(bx(2.2, 0.8, 0.1, 0, 0.4, s * 0.75, WK), bx(0.1, 0.8, 1.6, s * 1.05, 0.4, 0, WK), bx(2.3, 0.1, 0.16, 0, 0.84, s * 0.75, 0xe8b070), bx(0.16, 0.1, 1.7, s * 1.05, 0.84, 0, 0xe8b070));
    for (const s of [-1, 1]) o.push(bx(2.21, 0.08, 0.11, 0, 0.3, s * 0.75, WD), bx(2.21, 0.08, 0.11, 0, 0.58, s * 0.75, WD)); // 바구니 줄무늬
    for (const a of [-1, 1]) for (const b of [-1, 1]) o.push(beam([a * 1.02, 0.85, b * 0.72], [a * 1.12, 3.4, b * 1.12], 0.045, RP), sph(0.17, a * 1.16, 0.45, b * 0.5, 0.7, 1, 1, 0xe8dcc8, null, 6, 5)); // 줄 · 모래주머니
    o.push(beam([-1.02, 0.85, 0], [0, 2.15, 0], 0.05, 0x888890), beam([1.02, 0.85, 0], [0, 2.15, 0], 0.05, 0x888890), cyl(0.2, 0.24, 0.34, 0, 2.25, 0, 0x777780, null, 8)); // 불꽃통
    o.push(sph(0.26, 0, 2.95, 0, 1, 2.3, 1, 0xffb02a, { aFl: 1, aGl: 2.4 }, 7, 6), sph(0.14, 0, 2.8, 0, 1, 2.2, 1, 0xfff2a0, { aFl: 1, aGl: 2.4 }, 6, 5)); // 불꽃
    for (let i = 0; i < 8; i++) o.push({ g: new THREE.SphereGeometry(er, 3, 10, i * Math.PI / 4, Math.PI / 4, 0, cut), m: mtx(0, ey, 0), c: RB[[0, 1, 2, 3, 4, 5, 6, 3][i]] }); // 무지개 풍선
    const br = er * Math.sin(cut), by = ey + er * Math.cos(cut);
    o.push(cyl(br, 1.15, 1.0, 0, by - 0.5, 0, 0xff9a2a, null, 16, true), cyl(1.2, 1.15, 0.14, 0, by - 1.0, 0, 0xffe03a, null, 16, true)); // 아래 치마
    o.push(sph(0.5, 0, ey + er - 0.05, 0, 1, 0.45, 1, 0xffe03a, null, 8, 5));                           // 꼭대기 단추
    return K.merge(o, ['aGl', 'aFl']);
  }
  function mat() {
    const u = { uFire: { value: 0 } };
    const m = K.animLambert('balloon', 'uniform float uFire; attribute float aGl, aFl; varying float vGl;', 'vGl = aGl;',
      `if (aFl > 0.5) { vec3 c0 = vec3(0.0, 2.45, 0.0); transformed = c0 + (transformed - c0) * uFire * (0.8 + 0.25 * sin(uTime * 38.0)); }
       else transformed.x += sin(uTime * 1.3) * 0.012 * max(0.0, transformed.y - 1.0);`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + min(vGl, 2.4) * (0.26 + uNight * 0.36));'], THREE.DoubleSide);
    const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); };
    m.userData.u = u; return m;
  }
  function body(own) {
    if (meshes[own]) return meshes[own];
    if (!geo) geo = build();
    const m = new THREE.Mesh(geo, mat()); m.frustumCulled = false; m.visible = false; scene.add(m);
    return (meshes[own] = m);
  }
  function buildPad() {
    const { bx, sph, cyl, mtx } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2, WH = 0xffffff, o = [];
    o.push(sph(3.3, 0, -0.55, 0, 1, 0.2, 1, WH, null, 14, 6));
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; o.push(sph(1.3, Math.cos(a) * 2.9, -0.5, Math.sin(a) * 2.9, 1, 0.5, 1, i % 2 ? 0xf2f8ff : WH, null, 8, 5)); }
    o.push({ g: new THREE.TorusGeometry(2.3, 0.14, 5, 24), m: mtx(0, 0.02, 0, Math.PI / 2, 0, 0), c: 0xffd23a, a: { aGl: 1.2 } }, cyl(0.9, 0.9, 0.05, 0, 0.0, 0, 0xff6a5a, { aGl: 0.8 }, 16)); // 과녁
    o.push(beam([2.7, -0.3, 0], [2.7, 3.3, 0], 0.09, 0xd8d8e0), sph(0.16, 2.7, 3.38, 0, 1, 1, 1, 0xffd23a, { aGl: 1 }, 6, 5));
    o.push(tri2([2.7, 3.25, 0.03, 2.7, 2.35, 0.03, 2.7, 2.8, 1.5], 0x4ad04a, { aFg: 1, aGl: 0.8 }));   // 깃발 (내리면 펄럭)
    o.push(beam([-2.6, -0.2, 0], [-2.6, 5.2, 0], 0.03, 0xfff4e0, { aBb: 1 }), sph(0.75, -2.6, 5.8, 0, 1, 1.15, 1, 0xff5a6e, { aBb: 1, aGl: 0.9 }, 10, 7)); // 멀리서 보이는 빨간 풍선
    return K.merge(o, ['aGl', 'aFg', 'aBb']);
  }
  function padMat() {
    const u = { uDone: { value: 0 } };
    const m = K.animLambert('balpad', 'uniform float uDone; attribute float aGl, aFg, aBb; varying float vGl;', 'vGl = aGl;',
      `if (aFg > 0.5) { transformed.z *= uDone; transformed.x += sin(uTime * 7.0 + transformed.z * 4.0) * 0.12 * transformed.z * uDone; }
       if (aBb > 0.5) transformed.x += sin(uTime * 1.1) * 0.05 * max(0.0, transformed.y);`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + min(vGl, 2.4) * (0.26 + uNight * 0.36));'], THREE.DoubleSide);
    const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); };
    m.userData.u = u; return m;
  }
  function makePads() {
    const isles = G.Lands && G.Lands.isles; if (!isles || !isles.length || !scene) return;
    if (!padGeo) { padGeo = buildPad(); padGeo.computeBoundingSphere(); }
    const w = W();
    [0, 2, 3].forEach(n => {
      const i = isles[n]; if (!i) return;
      const x = Math.max(8, Math.min(w.SX - 8, i.x + i.r + 7)), y = i.y + 3, z = i.z;
      const m = new THREE.Mesh(padGeo, padMat()); m.position.set(x, y, z); scene.add(m);
      pads.push({ x, y, z, m });
    });
  }
  function clearPads() { for (const p of pads) { scene.remove(p.m); p.m.material.dispose(); } pads = []; }

  // ---------- 타기 · 내리기 ----------
  function busy() {
    if (P.zipRide || P.cn || P.sit || P.pig) return true;
    if (G.Ride && G.Ride.riding && G.Ride._m && G.Ride._m().cur) return true;
    for (const n of ['Yard', 'Marble', 'Sand', 'Cannon']) if (G[n] && G[n].busy && G[n].busy()) return true;
    return false;
  }
  function begin(r) {
    role = r; P.fly = false; P.vy = 0; P.veh = r === 1 ? 6 : 0; vx = vy = vz = 0; landed = true; onPad = padSeen = -1; fireBtn = false; fireOn = false;
    mate = false; fireWho = ''; lastFw = ''; swapT = SWAP; lostT = 0; dist = 0; lx = P.x; lz = P.z; cd = CAMD * 0.5; rin.t = -9; inT = stT = 0;
    if (P.crouch) P.setCrouch(false);
    P.zipRide = r === 1 ? fly : follow;
    document.body.classList.add('ballooning'); if ($('bRide')) $('bRide').classList.add('on'); G.ui && G.ui.syncMove && G.ui.syncMove();
  }
  function launch() {
    if (mode !== 'creative' || role) return false;
    if (isCity()) { G.toast('걸어 다닐 때 탈 수 있어요'); return false; }
    if (G.Ride && G.Ride.riding && G.Ride._m().cur) G.Ride.off();
    if (busy()) { G.toast('🎈 지금 하는 놀이를 끝내고 타요'); return false; }
    begin(1);
    snd('whoosh'); G.FX && G.FX.pop && G.FX.pop(P.x, P.y + 1, P.z, 0xffe066, 16, 5);
    G.toast('🎈 열기구 출발! [🔥 불꽃]을 누르고 있으면 위로, 조이스틱으로 가고 싶은 쪽으로 가요');
    return true;
  }
  function join() {
    const o = peer(); if (!o || role || (o.veh | 0) !== 6 || busy() || isCity()) return;
    if (G.Ride && G.Ride.riding && G.Ride._m().cur) G.Ride.off();
    begin(2); pub({ k: 'join' });
    snd('boing'); G.FX && G.FX.pop && G.FX.pop(o.x, o.y + 1, o.z, 0xff8fb5, 14, 2);
    G.toast('🎈 ' + name(other()) + ' 열기구에 쏙! 둘이 같이 날아요');
  }
  function off(msg, quiet) {
    if (!role) return;
    const was = role; role = 0; P.veh = 0; mate = false; fireWho = ''; fireBtn = false;
    if (P.zipRide === fly || P.zipRide === follow) P.zipRide = null;
    P.vy = 0;
    const w = W(); let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 8) P.y = Math.floor(P.y) + 1;
    let near = false; for (let d = 0; d <= 3; d++) { const v = w.get(Math.floor(P.x), Math.floor(P.y) - d, Math.floor(P.z)); if (v) near = true; }
    P.fly = !near;
    document.body.classList.remove('ballooning'); if ($('bRide')) $('bRide').classList.remove('on'); G.ui && G.ui.syncMove && G.ui.syncMove();
    if (meshes.me) meshes.me.visible = false;
    if (dist >= 1 && G.Quest && G.Quest.ev) G.Quest.ev('ride', Math.round(dist), 'balloon'); dist = 0;
    if (!quiet) { snd('pop'); G.toast(msg || ('🎈 열기구에서 내렸어요' + (P.fly ? ' (하늘이라 날기를 켜 뒀어요)' : ''))); }
    if (was === 1) pub({ k: 'end' }); else pub({ k: 'off' });
    ui();
  }
  B.off = say => off('', !say);
  B.launch = launch;

  // ---------- 주인: 열기구 움직이기 ----------
  const solidAt = (x, y, z) => P.hit(x, y, z, 1.8) || P.hit(x + OFF, y, z, 1.8);
  const waterAt = (x, y, z) => { const w = W(); return w.get(Math.floor(x + OFF / 2), Math.floor(y), Math.floor(z)) === w.B.WATER; };
  function steerOf(inp) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); let dx = -s * inp.f + c * inp.r, dz = -c * inp.f - s * inp.r; const l = Math.hypot(dx, dz); if (l > 1) { dx /= l; dz /= l; } return [dx, dz]; }
  function fly(dt, inp) {
    if (dt <= 0) return;
    const myF = fireBtn || !!inp.jump, [mx, mz] = steerOf(inp), fresh = time - rin.t < 0.8;
    let f = myF, sx = mx, sz = mz;
    if (mate) { if (fireWho === who) { sx = fresh ? rin.dx : 0; sz = fresh ? rin.dz : 0; } else { f = fresh && !!rin.f; } }
    const w = W(), top = w.SY + 6; if (P.y >= top) f = false;
    fireOn = f;
    vy += ((f ? UP : -DOWN) - vy) * Math.min(1, dt * 1.6);
    const air = landed ? 0.25 : 1; // 땅에 앉아 있을 땐 거의 안 밀려요
    vx += (sx * SPD * air - vx) * Math.min(1, dt * 1.5); vz += (sz * SPD * air - vz) * Math.min(1, dt * 1.5);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(vx), Math.abs(vy), Math.abs(vz)) * dt / 0.3)), sd = dt / n;
    for (let k = 0; k < n; k++) {
      let nx = Math.max(3, Math.min(w.SX - 4, P.x + vx * sd)), nz = Math.max(3, Math.min(w.SZ - 3, P.z + vz * sd));
      if (solidAt(nx, P.y + 0.05, P.z)) { nx = P.x; vx = 0; } P.x = nx;
      if (solidAt(P.x, P.y + 0.05, nz)) { nz = P.z; vz = 0; } P.z = nz;
      let ny = P.y + vy * sd; landed = false; onPad = -1;
      if (vy <= 0) {
        for (let i = 0; i < pads.length; i++) { const p = pads[i]; if (Math.hypot(P.x + OFF / 2 - p.x, P.z - p.z) < PADR && P.y >= p.y - 0.05 && ny <= p.y) { ny = p.y; landed = true; onPad = i; } }
        if (!landed) {
          if (solidAt(P.x, ny, P.z)) { const fl = Math.floor(P.y + 1e-4); ny = fl >= ny && !solidAt(P.x, fl, P.z) ? fl : P.y; landed = true; } // 블록 윗면에 사뿐
          else if (waterAt(P.x, ny, P.z)) { ny = Math.min(P.y, Math.floor(ny) + 1); landed = true; }                                            // 물 위엔 둥둥
        }
      } else if (solidAt(P.x, ny, P.z)) { ny = P.y; vy = 0; }
      if (landed) { if (vy < -0.6) snd('thud'); vy = 0; }
      P.y = Math.min(top, ny);
    }
    P.vy = 0; P.ground = landed;
  }
  // ---------- 손님: 주인 옆자리에 붙어 가기 ----------
  function follow(dt, inp) {
    const o = peer(); if (!o) return;
    P.x = o.x + OFF; P.y = o.y; P.z = o.z; P.vy = 0; P.ground = false;
    if (dt <= 0) return;
    inT -= dt; if (inT <= 0) { inT = 0.18; const [dx, dz] = steerOf(inp); pub({ k: 'in', f: fireBtn || inp.jump ? 1 : 0, dx: +dx.toFixed(2), dz: +dz.toFixed(2) }); }
  }

  // ---------- 착륙 ----------
  function celebrate(i, duo, mine) {
    const p = pads[i]; if (!p) return;
    if (doneDay !== day()) { done = {}; doneDay = day(); }
    const first = !done[i];
    if (first) { done[i] = 1; saveDone(); if (G.Quest && G.Quest.gain) G.Quest.gain(XP); }
    const all = nDone() >= pads.length;
    snd(first ? 'yay' : 'pop');
    if (G.FX && G.FX.fireworks) G.FX.fireworks(p.x, p.y + 2, p.z, first ? (duo ? 10 : 5) + (all ? 6 : 0) : 2);
    if (!first) G.toast('🎈 사뿐! 여기는 오늘 벌써 깃발을 꽂았어요. 다른 착륙장도 찾아봐요');
    else if (all) G.toast('🎉 착륙장 ' + pads.length + '곳에 모두 내렸어요! 최고의 열기구 조종사 ⭐+' + XP);
    else G.toast((duo ? '🎉 둘이 같이 사뿐 착륙! 깃발이 펄럭펄럭 ⭐+' : '🎉 사뿐 착륙! 깃발이 펄럭펄럭 ⭐+') + XP + ' (착륙장 ' + nDone() + '/' + pads.length + ')');
  }

  // ---------- 신호 ----------
  function onMsg(d) {
    if (mode !== 'creative' || !d || d.from !== other() || (d.q || 0) <= lq) return; lq = d.q;
    if (d.k === 'join') {
      if (role !== 1) { pub({ k: 'end' }); return; }
      if (!mate) { mate = true; fireWho = other(); swapT = SWAP; lostT = 0; rin.t = time; snd('boing'); G.toast('🎈 ' + josa(name(other()), '이가', '가') + ' 같이 탔어요! 지금은 ' + name(other()) + ' 🔥 불꽃 · 나는 🧭 방향'); sendSt(); }
    } else if (d.k === 'off') { if (role === 1 && mate) { mate = false; fireWho = ''; G.toast('🎈 ' + josa(name(other()), '이가', '가') + ' 내렸어요. 이제 혼자 둘 다 해요'); sendSt(); } }
    else if (d.k === 'end') { if (role === 2) off('🎈 열기구가 내려앉아서 같이 내렸어요'); pst.t = -9; }
    else if (d.k === 'in') { if (role === 1 && !mate) { mate = true; fireWho = other(); swapT = SWAP; lostT = 0; sendSt(); } /* 'join' 신호를 놓쳤을 때 */ if (role === 1 && mate) { rin.f = d.f ? 1 : 0; rin.dx = Math.max(-1, Math.min(1, +d.dx || 0)); rin.dz = Math.max(-1, Math.min(1, +d.dz || 0)); rin.t = time; } }
    else if (d.k === 'st') { pst.m = d.m | 0; pst.fw = d.fw || ''; pst.sw = +d.sw || 0; pst.fr = d.fr ? 1 : 0; pst.t = time; }
    else if (d.k === 'pad') { if (role === 2) celebrate(d.i | 0, true, false); }
  }
  function sendSt() { stT = 0.25; pub({ k: 'st', m: mate ? 1 : 0, fw: fireWho, sw: +swapT.toFixed(1), fr: fireOn ? 1 : 0 }); }

  // ---------- 화면 ----------
  B.cam = function (cam) {
    if (!role) return false;
    const w = W(), ep = Math.max(-1.25, Math.min(0.5, P.pitch - 0.25)), cp = Math.cos(ep);
    const fx = -Math.sin(P.yaw) * cp, fy = Math.sin(ep), fz = -Math.cos(P.yaw) * cp, tx = P.x + (role === 1 ? OFF / 2 : -OFF / 2), ty = P.y + 2.6, tz = P.z;
    let d = CAMD;
    for (let s = 1.6; s <= CAMD + 0.3; s += 0.25) if (w.solid(Math.floor(tx - fx * s), Math.floor(ty - fy * s), Math.floor(tz - fz * s))) { d = Math.max(1.4, s - 0.45); break; }
    cd = d < cd ? d : cd + (d - cd) * 0.1;
    cam.position.set(tx - fx * cd, ty - fy * cd, tz - fz * cd); cam.rotation.set(ep, P.yaw, 0);
    return true;
  };
  function myJob() { // 0 혼자(둘 다) · 1 불꽃 · 2 방향
    if (role === 1) return !mate ? 0 : fireWho === who ? 1 : 2;
    if (role === 2) return pst.fw === who ? 1 : 2;
    return 0;
  }
  function ui() {
    const hud = $('balHud'), bar = $('balBar'), jn = $('bBalJoin'); if (!hud) return;
    const city = isCity(), show = !!role && !city && mode === 'creative';
    if (hud.hidden === show) hud.hidden = !show; if (bar.hidden === show) bar.hidden = !show;
    const o = peer(), canJoin = !role && !city && mode === 'creative' && !!o && (o.veh | 0) === 6 && time - pst.t < 2 && !pst.m && Math.hypot(o.x - P.x, o.z - P.z) < NEAR && Math.abs(o.y - P.y) < 3 && !busy();
    if (jn.hidden === canJoin) jn.hidden = !canJoin;
    if (!show) return;
    const job = myJob(), fb = $('balFire'); if (fb.hidden === (job !== 2)) fb.hidden = job === 2;
    fb.classList.toggle('on', fireBtn);
    let t = '';
    const sw = role === 1 ? swapT : pst.sw, duo = role === 2 || mate;
    if (!duo) t = '🎈 [🔥 불꽃] 꾹 = 위로 · 조이스틱 = 방향';
    else if (sw <= WARN) t = '🔄 곧 바꿔요! ' + Math.max(1, Math.ceil(sw));
    else t = (job === 1 ? '나는 🔥 불꽃! 꾹 누르면 위로' : '나는 🧭 방향! 조이스틱으로 몰아요') + ' · ' + Math.ceil(sw) + '초 뒤 바꿔요';
    // 가장 가까운 남은 착륙장
    let b = null, bd = 1e9; for (let i = 0; i < pads.length; i++) { if (done[i]) continue; const d = Math.hypot(pads[i].x - P.x, pads[i].z - P.z); if (d < bd) { bd = d; b = pads[i]; } }
    let t2 = '';
    if (pads.length) {
      if (!b) t2 = '🚩 착륙장 ' + pads.length + '/' + pads.length + ' 오늘 다 내렸어요!';
      else { const dx = b.x - P.x, dz = b.z - P.z, s = Math.sin(P.yaw), c = Math.cos(P.yaw), a = Math.atan2(dx * c - dz * s, -dx * s - dz * c), hi = b.y - P.y; t2 = '🚩 착륙장 ' + nDone() + '/' + pads.length + ' · ' + (bd < PADR ? (hi > 0.5 ? '바로 아래예요! 위로 올라가요 ⬆' : '바로 위예요! 불꽃을 놓고 사뿐 ⬇') : ARW[(Math.round(a / (Math.PI / 4)) + 8) % 8] + ' ' + Math.round(bd) + '칸' + (hi > 2 ? ' · 더 높이!' : '')); }
    }
    const tx = $('balTxt'), tp = $('balPad'); if (tx.textContent !== t) tx.textContent = t; if (tp.textContent !== t2) tp.textContent = t2;
    hud.classList.toggle('warn', duo && sw <= WARN);
  }

  B.init = function (sc) {
    scene = sc; K = G.Carnival.kit;
    const go = $('balGo'); if (!go) return;
    const stop = e => e.stopPropagation();
    go.addEventListener('click', e => { stop(e); if (launch()) $('rideBox').hidden = true; });
    $('bBalJoin').addEventListener('pointerdown', stop); $('bBalJoin').addEventListener('click', e => { stop(e); join(); ui(); });
    $('balOff').addEventListener('pointerdown', stop); $('balOff').addEventListener('click', e => { stop(e); off(); });
    const fb = $('balFire'), dn = e => { stop(e); e.preventDefault(); fireBtn = true; }, up = () => { fireBtn = false; };
    fb.addEventListener('pointerdown', dn); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) fb.addEventListener(ev, up);
    fb.addEventListener('click', stop); fb.addEventListener('contextmenu', e => e.preventDefault());
    window.addEventListener('blur', up);
  };
  B.start = function (w, m) { // 세계에 들어갈 때 (game.js)
    if (role) { role = 0; P.veh = 0; if (P.zipRide === fly || P.zipRide === follow) P.zipRide = null; }
    who = w; mode = m; mate = false; fireWho = ''; pst.t = -9; fireBtn = false;
    document.body.classList.remove('ballooning'); if ($('bRide')) $('bRide').classList.remove('on');
    for (const k in meshes) meshes[k].visible = false;
    if (scene) clearPads();
    loadDone();
    for (const id of ['balHud', 'balBar', 'bBalJoin']) { const el = $(id); if (el) el.hidden = true; }
  };

  B.update = function (dt, o) {
    if (!scene || !who) return;
    const creative = W().mode === 'creative' && mode === 'creative';
    if (!creative) { if (role) off('', true); for (const k in meshes) meshes[k].visible = false; return; }
    time += dt;
    if (!pads.length && G.Lands && G.Lands.isles) makePads();
    if (doneDay !== day()) { done = {}; doneDay = day(); }
    const lit = Math.max(0.5, Math.min(1, (o.L || 1) + 0.2)), pr = G.Net.peers && G.Net.peers[other()];

    if (role && o.cityView) off('🎈 도시 보기를 켜서 열기구에서 내렸어요');
    if (role === 1) {
      if (P.zipRide !== fly) off('', true);
      else {
        if (mate) {
          if (!pr || !pr.online || time - rin.t > 3) { lostT += dt; if (lostT > 0.5) { mate = false; fireWho = ''; G.toast('🎈 ' + josa(name(other()), '이랑', '랑') + ' 떨어져서 이제 혼자 조종해요'); } } else lostT = 0;
          swapT -= dt;
          if (mate && swapT <= 0) { fireWho = fireWho === who ? other() : who; swapT = SWAP; snd('dingdong'); sendSt(); }
        }
        if (mate && fireWho !== lastFw) { if (lastFw) G.toast(fireWho === who ? '🔄 바꿨어요! 이제 내가 🔥 불꽃' : '🔄 바꿨어요! 이제 내가 🧭 방향'); lastFw = fireWho; } else if (!mate) lastFw = '';
        stT -= dt; if (stT <= 0) sendSt();
        // 착륙장에 내려앉았나
        if (landed && onPad >= 0) { if (padSeen !== onPad) { padSeen = onPad; if (mate) pub({ k: 'pad', i: onPad }); celebrate(onPad, mate, true); } } else if (!landed) padSeen = -1;
      }
    } else if (role === 2) {
      const ok = pr && pr.online && (pr.veh | 0) === 6 && performance.now() - pr.last < 3000;
      if (!ok) { lostT += dt; if (lostT > 3) off('🎈 ' + josa(name(other()), '이랑', '랑') + ' 떨어져서 내렸어요'); } else lostT = 0;
      if (role && P.zipRide !== follow) off('', true);
      if (role && pst.fw !== lastFw && time - pst.t < 2) { if (lastFw) { snd('dingdong'); G.toast(pst.fw === who ? '🔄 바꿨어요! 이제 내가 🔥 불꽃' : '🔄 바꿨어요! 이제 내가 🧭 방향'); } lastFw = pst.fw; }
      if (role) fireOn = !!pst.fr;
    }
    if (role && dt > 0) {
      const d = Math.hypot(P.x - lx, P.z - lz); lx = P.x; lz = P.z; if (d < 4) dist += d;
      if (dist >= 20 && G.Quest && G.Quest.ev) { const n = Math.floor(dist); dist -= n; G.Quest.ev('ride', n, 'balloon'); }
      sndT -= dt; if (fireOn && sndT <= 0) { sndT = 0.5; snd('hiss'); }
    }

    // 내 열기구(주인이든 손님이든 내가 탄 것)
    const mm = meshes.me;
    if (role) {
      const m = body('me'), hx = role === 1 ? P.x : P.x - OFF; // 주인 자리
      m.visible = !o.cityView; m.position.set(hx + OFF / 2, P.y, P.z); m.material.color.setScalar(lit);
      const u = m.material.userData.u; u.uFire.value += ((fireOn ? 1 : 0) - u.uFire.value) * Math.min(1, dt * 10 + 0.02);
      const me = G.meModel; if (me && !o.cityView) { me.visible = true; me.position.set(P.x, P.y, P.z); me.rotation.set(0, P.yaw + Math.PI, 0); }
      if (role === 1 && mate && pr && pr.mesh) { pr.mesh.position.set(P.x + OFF, P.y, P.z); }
      if (role === 2 && pr && pr.mesh) { pr.mesh.position.set(P.x - OFF, P.y, P.z); }
    } else if (mm) mm.visible = false;
    // 형제가 띄운 열기구(내가 안 탔을 때)
    const showPeer = role !== 2 && pr && pr.online && pr.mesh && pr.mesh.visible && (pr.veh | 0) === 6;
    if (showPeer) {
      const m = body('peer'); m.visible = true; m.position.set(pr.x + OFF / 2, pr.y, pr.z); m.material.color.setScalar(lit);
      const u = m.material.userData.u; u.uFire.value += ((time - pst.t < 1 && pst.fr ? 1 : 0) - u.uFire.value) * Math.min(1, dt * 10 + 0.02);
    } else if (meshes.peer) meshes.peer.visible = false;

    for (let i = 0; i < pads.length; i++) { const u = pads[i].m.material.userData.u; u.uDone.value += ((done[i] ? 1 : 0) - u.uDone.value) * Math.min(1, dt * 3 + 0.02); pads[i].m.material.color.setScalar(lit); }
    hudT -= dt; if (hudT <= 0 || fireBtn) { hudT = 0.12; ui(); }
  };
  G.Net.on('bal/', 'bal/+', onMsg);
  B._m = () => ({ role, mate, fireWho, swapT, landed, onPad, pads, done, vx, vy, vz, pst, meshes, rin });
  B._t = { onMsg, fly, follow, celebrate }; // 자동 점검용
})(window.G);
