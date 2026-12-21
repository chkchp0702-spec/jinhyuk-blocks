// J-City — 새 놀이 12/21 저녁: 🥏 멍멍 원반 주고받기 (J12/21-6) · 왕국
// 내 강아지가 가까이 있으면(6칸) [🥏 원반] → 바라보는 쪽으로 원반이 둥실~ 강아지가 다다닥 달려가 폴짝! 공중에서 콱 물어요
//   원반은 천천히 날아서 강아지가 꼭 받아요(못 받는 일 없음). 혼자면 내 강아지가 받아서 돌아와요
// 🐶🐶 형제가 가까이(20칸) 있으면: 내가 던진 원반은 형제 강아지가, 형제가 던진 원반은 내 강아지가 받아요 → "주고받기 ○/10"
//   받을 강아지가 정해져 있어서 뺏기가 없어요. 10번 주고받으면 하늘에서 커다란 무지개 원반이 내려와 두 강아지가 나란히 폴짝, 같이 콱!
// 함께하기: 던질 때 신호 하나('fsb/': 출발·도착 자리·나는 시간·받을 강아지·주고받은 수). 형제 강아지는 원래 내 화면에서도 움직이니까
//   두 화면이 같은 원반을 같은 강아지로 그려요. 주고받은 수는 큰 쪽으로 맞춰요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, $ = id => document.getElementById(id);
  const Fb = G.Frisbee = {};
  const GOAL = 10, DIST = 11, NEAR = 6, PAIR = 20, CD = 2.2, RUN = 10;
  let who = null, mode = null, time = 0, cd = 0, pass = 0, solo = 0, lastQ = 0, near = false, nearT = 0;
  const discs = [];
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const myDog = () => (G.Fun && G.Fun.dog && G.Fun.hasPet() ? G.Fun.dog() : null);
  const peerDog = () => { const d = G.Fun && G.Fun.peerDog ? G.Fun.peerDog(other()) : null; return d && d.g.visible ? d : null; };
  const COL = { jh: 0x4aa8ff, jy: 0xff7ab0 };

  // ---------- 원반 모양 ----------
  function discMesh(col, big) {
    const g = new THREE.Group(), r = big ? 1.5 : 0.46;
    if (big) {
      const C = [0xff5a6e, 0xff9f3d, 0xffe14d, 0x6fd06a, 0x4aa8ff, 0x9b6bff];
      C.forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * (1 - i * 0.15), r * (1 - i * 0.15), 0.14 + i * 0.01, 32), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); m.position.y = i * 0.012; g.add(m); });
    } else {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.07, 20), new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.2 })); g.add(m);
      const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.62, 0.03, 6, 20), new THREE.MeshLambertMaterial({ color: 0xffffff })); t.rotation.x = Math.PI / 2; t.position.y = 0.04; g.add(t);
    }
    G.scene.add(g); return g;
  }
  function kill(s) { G.scene.remove(s.mesh); s.mesh.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); for (const d of s.dogs) if (d.fsb === s) d.fsb = null; }

  // ---------- 날리기 (두 화면 똑같이) ----------
  // s: { from, a:[x,y,z], b:[x,y,z], T, t, dogs:[강아지], big, caught, hold }
  function launch(from, a, b, T, dogs, big) {
    const s = { from, a, b, T, t: 0, dogs: dogs.filter(Boolean), big: !!big, caught: false, hold: 0, mesh: discMesh(COL[from] || 0xffd23f, big) };
    for (const d of s.dogs) { if (d.fsb && d.fsb !== s) d.fsb.dogs = d.fsb.dogs.filter(x => x !== d); d.fsb = s; d.trk = null; }
    discs.push(s); return s;
  }
  function land(x, z) { const y = W.ground(x, z) + 1; return Math.max(y, W.SEA + 1); }
  Fb.throw = function () {
    const me = myDog(); if (!me || mode !== 'kingdom' || cd > 0) return;
    if (P.zipRide || P.pig || P.fly) { G.toastOnce('fsbfly', '🥏 땅에 서서 던져요', 3); return; }
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    let L = DIST; while (L > 4 && W.get(Math.floor(P.x + fx * L), Math.floor(land(P.x + fx * L, P.z + fz * L)), Math.floor(P.z + fz * L))) L -= 1;
    const bx = Math.max(2, Math.min(W.SX - 2, P.x + fx * L)), bz = Math.max(2, Math.min(W.SZ - 2, P.z + fz * L)), b = [bx, land(bx, bz), bz], a = [P.x + fx * 0.6, P.y + 1.3, P.z + fz * 0.6];
    const pd = peerDog(), op = G.Net.peers[other()], pair = !!(pd && online() && op && Math.hypot(op.x - P.x, op.z - P.z) < PAIR);
    const dog = pair ? pd : me, T = Math.max(1.2, Math.min(2.8, Math.hypot(dog.x - b[0], dog.z - b[2]) / (RUN - 1) + 0.35));
    cd = CD; snd('whoosh');
    launch(who, a, b, T, [dog], false);
    if (!G.Net.off && G.Net.started) G.Net.pub('fsb/' + who, { from: who, a: a.map(v => +v.toFixed(2)), b: b.map(v => +v.toFixed(2)), T: +T.toFixed(2), c: pair ? 'p' : 'm', n: pass }, false);
    if (pair) G.toastOnce('fsbpair', '🥏 ' + josa(name(other()), '이네', '네') + ' 강아지가 받으러 가요! 서로 주고받기 ' + GOAL + '번!', 20);
    else G.toastOnce('fsbhow', '🥏 휙~ 강아지가 폴짝 받아 와요! ' + name(other()) + '가 옆에 있으면 서로 주고받기도 돼요', 30);
  };
  function onMsg(d) {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    const a = (d.a || []).map(Number), b = (d.b || []).map(Number), T = Math.max(0.8, Math.min(3, +d.T || 1.6));
    if (a.length !== 3 || b.length !== 3 || !a.every(Number.isFinite) || !b.every(Number.isFinite)) return;
    if (Math.hypot(b[0] - P.x, b[2] - P.z) > 120) return;
    pass = Math.max(pass, Math.max(0, Math.min(GOAL - 1, d.n | 0)));
    const dog = d.c === 'p' ? myDog() : peerDog();
    launch(d.from, a, b, T, [dog], false);
    if (d.c === 'p' && dog) { snd('woof'); G.toast('🥏 ' + josa(name(d.from), '이가', '가') + ' 원반을 던졌어요! 내 강아지가 받으러 가요'); }
  }
  function rainbow() {
    const d1 = myDog(), d2 = peerDog(); if (!d1 || !d2) return;
    const mx = (d1.x + d2.x) / 2, mz = (d1.z + d2.z) / 2, b = [mx, land(mx, mz), mz];
    launch('both', [mx, b[1] + 11, mz], b, 2.4, [d1, d2], true);
    snd('magic'); G.toast('🌈 우와! 하늘에서 커다란 무지개 원반이 내려와요! 두 강아지가 같이 받으러 가요');
  }
  function caught(s) {
    s.caught = true; s.hold = s.big ? 2.2 : 1.6;
    for (const d of s.dogs) { if (Math.hypot(d.x - s.b[0], d.z - s.b[2]) < 4) { d.x = s.b[0] + (s.dogs.length > 1 ? (d === s.dogs[0] ? -0.7 : 0.7) : 0); d.z = s.b[2]; } d.fsbJ = 0.55; d.wag = 2.5; G.Fun.dogSay(d, 'heart', 1.4); }
    snd('woof'); setTimeout(() => snd('pop'), 120);
    const near = Math.hypot(s.b[0] - P.x, s.b[2] - P.z) < 60;
    if (s.big) { if (near) { G.FX.fireworks(s.b[0], s.b[1] + 5, s.b[2], 8); snd('yay'); G.toast('🎉 두 강아지가 나란히 폴짝, 무지개 원반을 같이 콱! 최고의 짝꿍이에요 💕'); } return; }
    const d = s.dogs[0]; if (!d) return;
    const mine = d === myDog(), passOk = (s.from === who && !mine) || (s.from === other() && mine);
    if (passOk) {
      pass++; snd('note', (pass - 1) % 7);
      if (pass >= GOAL) { pass = 0; G.toast('🥏 주고받기 ' + GOAL + '/' + GOAL + '! 어? 하늘을 봐요!'); setTimeout(rainbow, 900); }
      else if (near) G.toast('🥏 콱! 주고받기 ' + pass + '/' + GOAL);
    } else if (s.from === who && mine) {
      solo++; if (near) G.toast('🐶 멍멍! 잡았다! (' + solo + '번)'); if (solo % 5 === 0) G.FX.fireworks(d.x, d.y + 3, d.z, 3);
    }
    if (near) G.FX.pop(s.b[0], s.b[1] + 1.4, s.b[2], 0xffe14d, 12, 2.2);
  }
  function step(dt) {
    for (let i = discs.length - 1; i >= 0; i--) {
      const s = discs[i]; s.t += dt;
      if (!s.caught) {
        const u = Math.min(1, s.t / s.T), arc = s.big ? 0 : Math.sin(u * Math.PI) * 2.0, e = s.big ? 1 - Math.pow(1 - u, 2) : u;
        s.mesh.position.set(s.a[0] + (s.b[0] - s.a[0]) * e, s.a[1] + (s.b[1] + 1.05 - s.a[1]) * e + arc, s.a[2] + (s.b[2] - s.a[2]) * e);
        s.mesh.rotation.y += dt * (s.big ? 3 : 14); s.mesh.rotation.z = Math.sin(s.t * 3) * 0.12;
        if (u >= 1) { if (s.dogs.length) caught(s); else { s.caught = true; s.hold = 1.2; } }
      } else {
        s.hold -= dt; const d = s.dogs[0];
        if (d && !s.big) { // 입에 물고 있어요
          const yaw = d.g.rotation.y; s.mesh.position.set(d.x + Math.sin(yaw) * 0.55, d.g.position.y + 0.72, d.z + Math.cos(yaw) * 0.55); s.mesh.rotation.set(Math.PI / 2 * 0.85, yaw, 0);
        } else if (s.big) { s.mesh.position.y = s.b[1] + 1.2 + Math.max(0, s.dogs[0] ? s.dogs[0].fsbJ || 0 : 0) * 2; s.mesh.rotation.y += dt * 2; }
        if (s.hold < 0.4) s.mesh.scale.setScalar(Math.max(0.01, s.hold / 0.4));
        if (s.hold <= 0) { kill(s); discs.splice(i, 1); }
      }
    }
  }
  // fun.js stepDog 가 물어봐요: 원반 받으러 가는 중이면 그 자리로 (빨리 달려요)
  Fb.goal = d => { const s = d.fsb; if (!s || s.caught) return null; const o = s.dogs.length > 1 ? (d === s.dogs[0] ? -0.7 : 0.7) : 0; return { x: s.b[0] + o, z: s.b[2], run: RUN }; };
  // 공중에서 콱! 폴짝 뛰는 모습
  Fb.pose = function (d, dt) {
    if (!(d.fsbJ > 0)) return; d.fsbJ -= dt; const u = 1 - Math.max(0, d.fsbJ) / 0.55, h = Math.sin(u * Math.PI);
    d.g.position.y += h * 1.1; d.body.rotation.x = -0.5 * Math.cos(u * Math.PI);
    d.legs[0].rotation.x = d.legs[1].rotation.x = -0.7 * h; d.legs[2].rotation.x = d.legs[3].rotation.x = 0.7 * h;
  };

  // ---------- 단추 ----------
  function btnTick(dt, o) {
    const b = $('bFsb'); if (!b) return; const d = myDog();
    const blocked = mode !== 'kingdom' || !d || o.cityView || !$('ctx').hidden || !$('bFish').hidden || ($('trickPick') && !$('trickPick').hidden) || document.body.classList.contains('egging') || document.body.classList.contains('caking') || document.body.classList.contains('bathing') || document.body.classList.contains('detecting');
    nearT -= dt; if (nearT <= 0 && !blocked) { nearT = 0.25; near = Math.hypot(d.x - P.x, d.z - P.z) < NEAR; }
    const vis = !blocked && near; b.hidden = !vis; if (!vis) return;
    const t = cd > 0 ? '🥏 …' : pass ? '🥏 원반 ' + pass + '/' + GOAL : '🥏 원반'; if (b.textContent !== t) b.textContent = t; b.classList.toggle('wait', cd > 0);
  }
  if ($('bFsb')) { $('bFsb').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Fb.throw(); }); $('bFsb').addEventListener('click', e => e.stopPropagation()); }

  // ---------- 시작 · 매 프레임 ----------
  Fb.init = function (w, m) {
    while (discs.length) kill(discs.pop()); who = w; mode = m; cd = 0; pass = 0; solo = 0; lastQ = 0; near = false;
    const b = $('bFsb'); if (b) b.hidden = true;
  };
  Fb.update = function (dt, o) {
    if (!mode) return; time += dt; cd = Math.max(0, cd - dt);
    if (mode !== 'kingdom') { if (discs.length) while (discs.length) kill(discs.pop()); return; }
    step(dt); btnTick(dt, o || {});
  };
  G.Net.on('fsb/', 'fsb/+', onMsg);
  Fb._dbg = () => ({ discs, pass, solo, cd, near }); Fb._t = { launch, rainbow, onMsg };
})(window.G);
