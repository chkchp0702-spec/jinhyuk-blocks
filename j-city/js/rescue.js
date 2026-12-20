// J-City — 새 놀이 12/18 저녁: 🚒 출동! 꼬마 소방대 (J12/18-5) · 왕국
// 낮에(닷새에 한 번 — 목욕 골렘·아기 오리·커다란 알·왕케이크와 번갈아), 우리 마을 집 굴뚝에 장난꾸러기 불똥이 3마리가 나타나요(집이 하나라도 있으면). 종이 땡땡!
//   가까이(24칸) 가서 [💦 물 뿌리기](PC는 E)를 꾹 → 불똥이를 바라보면 물줄기가 슝~ 한 마리 3번 맞히면 치이익~ 하얀 구름이 돼요
//   맞을 때마다 다른 지붕으로 폴짝 옮겨 가요. 형제가 놀러 와서 같이 뿌리면 무지개가 떠요
// 집은 절대 안 다쳐요. 안 꺼도 2분 뒤(또는 밤)에 "다음에 또 놀자!" 하고 사라져요. 다 끄면 주민 박수 + 같이 끈 둘 다 코인 20
// 소방서(🚒)가 있으면 출동하는 동안 소방 모자를 써요(형제 화면에 보여요)
// 함께하기: 불똥이 자리·맞은 수는 마을 주인 기기가 정해요. 신호 'rsc/' st(불똥이 모습) · hit(맞혔어요) · sp(물 뿌리는 중)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard;
  const $ = id => document.getElementById(id);
  const R = G.Rescue = {};
  const N = 3, HP = 3, TIME = 120, REACH = 24, HITT = 0.55, COIN = 20, DROPS = 44;
  let who = null, mode = null, time = 0, ev = {}, spray = false, hold = false, hitAcc = 0, lock = null, at0 = 60, at0Day = -1, sendT = 0, spT = 0, popT = 0, peerSp = null, rainT = 0, lastQ = 0, clouds = [], paid = {};
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('rsc/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  // ---------- 불똥이가 설 자리: 굴뚝 위 + 지붕 귀퉁이 ----------
  function spots() {
    const l = [];
    for (const b of C().blds) {
      if (b.t !== 'house' || b.y == null) continue;
      const ch = W.get(b.x + 3, b.y + 5, b.z + 3) && !W.get(b.x + 3, b.y + 6, b.z + 3);
      if (ch) l.push([b.x + 3.5, b.y + 7.3, b.z + 3.5, 1]);
      for (const [x, z] of ch ? [[1, 1]] : [[2, 2], [1, 1], [3, 1]]) l.push([b.x + x + 0.5, W.topSolid(b.x + x, b.z + z) + 1, b.z + z + 0.5, 0]);
    }
    return l;
  }
  const taken = (e, p) => e.s.some(k => k.hp > 0 && Math.hypot(k.x - p[0], k.z - p[2]) < 0.8);
  function begin() {
    const sp = spots(); if (sp.length < 1) return false;
    const me = p => Math.hypot(p[0] - P.x, p[2] - P.z);
    sp.sort((a, b) => b[3] - a[3] || me(a) - me(b));
    const e = ev[who] = { id: (Math.random() * 1e9 | 0).toString(36), t: 0, s: [], help: false, mine: true, me: true, last: time };
    const pool = sp.slice(0, 8);
    for (let i = 0; i < N; i++) {
      const free = pool.filter(p => !taken(e, p)), p = (free.length ? free : pool)[0];
      e.s.push({ x: p[0] + (free.length ? 0 : (i - 1) * 0.7), y: p[1], z: p[2], hp: HP, hop: 3 + i * 2 + Math.random() * 2, a: null, k: 1, hurt: 0 });
    }
    store.set('jc-rescue-' + who, String(C().day));
    Y.snd('bell'); G.FX.pop(e.s[0].x, e.s[0].y + 1, e.s[0].z, 0xffa23d, 16, 2.5);
    const hat = C().count('fire') > 0;
    G.toast('🚒 땡땡땡! 우리 마을 지붕에 장난꾸러기 불똥이 3마리가 나타났어요! 화살표를 따라가서 [💦 물 뿌리기]' + (hat ? ' · 소방 모자 척!' : ''));
    sendT = 0; return true;
  }
  function move(k, p) { k.a = [k.x, k.y, k.z]; k.k = 0; k.x = p[0]; k.y = p[1]; k.z = p[2]; k.hop = 5 + Math.random() * 3; }
  function hopAway(e, k) {
    const l = spots().filter(p => !taken(e, p)).map(p => [Math.hypot(p[0] - k.x, p[2] - k.z), p]).filter(a => a[0] < 26).sort((a, b) => a[0] - b[0]).slice(0, 4);
    if (l.length) move(k, l[Math.random() * l.length | 0][1]);
  }
  function hit(e, i, by) { // 마을 주인 기기에서만
    const k = e.s[i]; if (!k || k.hp <= 0 || e.over) return;
    if (by === who) e.me = true; else e.help = true;
    k.hp--; k.hurt = 0.3; sendT = 0;
    if (k.hp > 0) hopAway(e, k);
    if (e.s.every(v => v.hp <= 0)) { e.over = 0.001; e.win = true; }
  }
  function pay(e, owner) {
    if (paid[e.id]) return; paid[e.id] = 1;
    C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    const duo = owner === who ? e.help : true;
    setTimeout(() => Y.snd('clap'), 200); setTimeout(() => Y.snd('yay'), 500);
    const k = e.s[0]; G.FX.fireworks(k.x, k.y + 3, k.z, duo ? 8 : 5);
    if (owner === who && C().say) C().say(['고마워요, 꼬마 소방대!', '짝짝짝! 최고예요!', '우리 마을 지킴이!']);
    G.toast(duo ? '🎉 ' + Y.josa(name(other()), '이랑', '랑') + ' 힘을 합쳐 불똥이를 모두 구름으로! 둘 다 코인 +' + COIN : '🎉 불똥이를 모두 구름으로 만들었어요! 주민들이 짝짝짝 · 코인 +' + COIN);
  }

  // ---------- 신호 ----------
  G.Net.on('rsc/', 'rsc/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k === 'st' && Array.isArray(d.s)) {
      let e = ev[d.from];
      if (!e || e.id !== d.id) {
        if (d.o) return;
        e = ev[d.from] = { id: String(d.id), t: 0, s: [], last: time };
        G.toast('🚒 땡땡땡! ' + name(d.from) + ' 마을에 불똥이가 나타났어요! 도와주러 갈까요? [메뉴] → ' + name(d.from) + ' 마을 가기'); Y.snd('bell');
      }
      e.last = time;
      d.s.slice(0, N).forEach((a, i) => {
        const [x, y, z, hp] = a.map(Number); if (![x, y, z, hp].every(Number.isFinite)) return;
        const k = e.s[i] || (e.s[i] = { x, y, z, hp, a: null, k: 1, hurt: 0, hop: 9 });
        if (Math.hypot(k.x - x, k.z - z) > 0.3) move(k, [x, y, z]);
        if (hp < k.hp) { k.hurt = 0.3; if (hp <= 0) puff(k); }
        k.hp = hp;
      });
      if (d.o && !e.over) { e.over = 0.001; e.win = d.o === 2; if (e.win && d.h) pay(e, d.from); }
    } else if (d.k === 'hit') { const e = ev[who]; if (e && e.id === d.id) hit(e, d.i | 0, d.from); }
    else if (d.k === 'sp') { const a = (d.a || []).map(Number); if (a.length === 3 && a.every(Number.isFinite)) peerSp = { a, t: time, l: d.l ? 1 : 0 }; }
  });

  // ---------- 물 뿌리기 ----------
  const posOf = k => { if (k.k >= 1 || !k.a) return [k.x, k.y, k.z]; const t = k.k; return [k.a[0] + (k.x - k.a[0]) * t, k.a[1] + (k.y - k.a[1]) * t + Math.sin(t * Math.PI) * 2.2, k.a[2] + (k.z - k.a[2]) * t]; };
  const dir = new THREE.Vector3();
  function aim() {
    const o = P.eye(); G.cam.getWorldDirection(dir); let best = null, bd = 0.965;
    for (const w in ev) { const e = ev[w]; if (e.over) continue; e.s.forEach((k, i) => {
      if (k.hp <= 0) return; const p = posOf(k), x = p[0] - o.x, y = p[1] + 0.5 - o.y, z = p[2] - o.z, l = Math.hypot(x, y, z); if (l > REACH + 3) return;
      const c = (x * dir.x + y * dir.y + z * dir.z) / (l || 1); if (c > bd) { bd = c; best = { w, e, i, k, p: [p[0], p[1] + 0.5, p[2]] }; }
    }); }
    return best;
  }
  function near() { let b = null, bd = 1e9; for (const w in ev) { const e = ev[w]; if (e.over) continue; for (const k of e.s) if (k.hp > 0) { const d = Math.hypot(k.x - P.x, k.z - P.z); if (d < bd) { bd = d; b = { w, e, k, d }; } } } return b; }
  const free = () => !P.zipRide && !P.pig && !(G.Play && G.Play.stampOn && G.Play.stampOn());

  // ---------- 모형 ----------
  let M = null;
  const tmp = new THREE.Object3D();
  function model() {
    const OR = 0xff9a2e, YE = 0xffd84a, K = 0x3b2414, PK = 0xff7f8f;
    const body = Y.merge([[0.9, 0.75, 0.8, OR, 0, 0.5, 0], [0.62, 0.35, 0.56, OR, 0, 1.0, 0], [0.3, 0.3, 0.28, YE, 0.08, 1.28, 0], [0.14, 0.2, 0.14, YE, -0.3, 1.05, 0], [0.6, 0.45, 0.06, YE, 0, 0.42, 0.4],
      [0.14, 0.2, 0.05, K, -0.2, 0.66, 0.43], [0.14, 0.2, 0.05, K, 0.2, 0.66, 0.43], [0.05, 0.06, 0.03, 0xffffff, -0.17, 0.72, 0.46], [0.05, 0.06, 0.03, 0xffffff, 0.23, 0.72, 0.46],
      [0.22, 0.06, 0.05, K, 0, 0.42, 0.44], [0.06, 0.06, 0.05, K, -0.13, 0.47, 0.44], [0.06, 0.06, 0.05, K, 0.13, 0.47, 0.44], [0.12, 0.08, 0.04, PK, -0.36, 0.5, 0.42], [0.12, 0.08, 0.04, PK, 0.36, 0.5, 0.42],
      [0.2, 0.16, 0.26, 0xe5701e, -0.22, 0.06, 0.04], [0.2, 0.16, 0.26, 0xe5701e, 0.22, 0.06, 0.04], [0.14, 0.3, 0.16, OR, -0.52, 0.6, 0], [0.14, 0.3, 0.16, OR, 0.52, 0.6, 0]]);
    const bm = new THREE.MeshBasicMaterial({ vertexColors: true });
    M = { s: [], cg: Y.merge([[1.1, 0.5, 0.7, 0xffffff, 0, 0.25, 0], [0.7, 0.45, 0.6, 0xffffff, -0.1, 0.6, 0], [0.5, 0.35, 0.5, 0xffffff, 0.45, 0.48, 0], [0.08, 0.1, 0.03, 0x556, -0.15, 0.32, 0.36], [0.08, 0.1, 0.03, 0x556, 0.15, 0.32, 0.36]]) };
    for (let i = 0; i < N * 2; i++) { const m = new THREE.Mesh(body, bm); m.visible = false; G.scene.add(m); M.s.push(m); }
    M.drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial({ color: 0x8fdcff }), DROPS * 2); M.drops.count = 0; M.drops.frustumCulled = false; G.scene.add(M.drops);
    M.rain = new THREE.Group(); [0xff5a5a, 0xff9f3d, 0xffe14d, 0x5fd36a, 0x4aa8ff, 0x9a6bff].forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(4.4 - i * 0.26, 0.14, 4, 28, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false })); M.rain.add(m); });
    M.rain.visible = false; G.scene.add(M.rain);
    M.hg = Y.merge([[0.56, 0.24, 0.56, 0xe23b3b, 0, 1.9, 0], [0.4, 0.12, 0.4, 0xe23b3b, 0, 2.06, 0], [0.1, 0.1, 0.6, 0xffd23f, 0, 2.1, 0], [0.7, 0.06, 0.82, 0xe23b3b, 0, 1.79, -0.03], [0.2, 0.2, 0.05, 0xffd23f, 0, 1.94, 0.3]]);
  }
  function puff(k) {
    if (!M) model();
    const p = posOf(k), m = new THREE.Mesh(M.cg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true })); m.position.set(p[0], p[1] + 0.3, p[2]); G.scene.add(m); clouds.push({ m, t: 0 });
    Y.snd('hiss'); G.FX.pop(p[0], p[1] + 0.6, p[2], 0xffffff, 20, 2.4);
  }
  function hat(mesh, on) {
    if (!mesh) return; let h = mesh.userData.fireHat;
    if (on && !h) { if (!M) model(); h = mesh.userData.fireHat = new THREE.Mesh(M.hg, Y.VC); mesh.add(h); }
    if (h) h.visible = !!on;
  }
  function stream(n, a, b, t) { // 물줄기 한 줄: 방울이 포물선을 따라 흘러요
    for (let i = 0; i < DROPS; i++) {
      const s = (i / DROPS + t * 1.9) % 1, j = s * 0.16, w = i * 2.4;
      tmp.position.set(a[0] + (b[0] - a[0]) * s + Math.sin(w + t * 9) * j, a[1] + (b[1] - a[1]) * s + Math.sin(s * Math.PI) * 0.9 + Math.cos(w * 1.7) * j, a[2] + (b[2] - a[2]) * s + Math.cos(w + t * 7) * j);
      tmp.scale.setScalar(0.5 + s * 1.2); tmp.rotation.set(w, t * 5, 0); tmp.updateMatrix(); M.drops.setMatrixAt(n++, tmp.matrix);
    }
    return n;
  }
  function draw(dt) {
    const any = Object.keys(ev).length || clouds.length || spray || peerSp;
    if (!any) { if (M && M.dirty) { M.s.forEach(m => { m.visible = false; }); M.drops.count = 0; M.rain.visible = false; M.dirty = false; } return; }
    if (!M) model(); M.dirty = true;
    let n = 0;
    for (const w in ev) for (const k of ev[w].s) {
      const m = M.s[n++]; if (!m) break;
      if (k.k < 1) k.k = Math.min(1, k.k + dt / 0.6); if (k.hurt > 0) k.hurt -= dt;
      m.visible = k.hp > 0; if (!m.visible) continue;
      const p = posOf(k), bounce = k.k >= 1 ? Math.abs(Math.sin(time * 5 + n)) : 0, bye = ev[w].over && !ev[w].win ? ev[w].over * 3 : 0, q = 1 - bounce * 0.12 + (k.k < 1 ? 0.12 : 0);
      m.position.set(p[0] + (k.hurt > 0 ? Math.sin(time * 60) * 0.08 : 0), p[1] + bounce * 0.28 + bye, p[2]);
      const sc = (0.75 + 0.15 * k.hp) * Math.max(0.01, 1 - bye / 9); m.scale.set(sc * (2 - q), sc * q, sc * (2 - q));
      m.rotation.y = Math.atan2(P.x - p[0], P.z - p[2]) + Math.sin(time * 3 + n) * 0.3;
    }
    for (; n < M.s.length; n++) M.s[n].visible = false;
    for (let i = clouds.length - 1; i >= 0; i--) { const c = clouds[i]; c.t += dt; c.m.position.y += dt * 1.6; c.m.position.x += Math.sin(c.t * 2) * dt * 0.5; c.m.scale.setScalar(Math.min(1.5, 0.4 + c.t)); c.m.rotation.y = Math.atan2(P.x - c.m.position.x, P.z - c.m.position.z); c.m.material.opacity = Math.max(0, Math.min(1, (3.5 - c.t) / 1.5)); if (c.t > 3.5) { G.scene.remove(c.m); c.m.material.dispose(); clouds.splice(i, 1); } }
    let d = 0, end = null;
    if (spray) { const o = P.eye(), s = Math.sin(P.yaw), c = Math.cos(P.yaw); end = lock ? lock.p : [o.x + dir.x * 13, o.y + dir.y * 13 - 1.6, o.z + dir.z * 13]; d = stream(d, [o.x - s * 0.6 + c * 0.32, o.y - 0.42, o.z - c * 0.6 - s * 0.32], end, time); }
    const op = G.Net.peers[other()], ps = peerSp && time - peerSp.t < 0.8 && op && op.mesh && op.mesh.visible;
    if (ps) d = stream(d, [op.x - Math.sin(op.yaw) * 0.6, op.y + 1.1, op.z - Math.cos(op.yaw) * 0.6], peerSp.a, time);
    M.drops.count = d; M.drops.instanceMatrix.needsUpdate = true;
    if (ps && spray && lock && peerSp.l) { if (rainT <= 0) { Y.snd('gem'); G.toastOnce('rscrain', '🌈 둘이 같이 뿌리니까 무지개가 떴어요!', 20); } rainT = 1.5; M.rain.position.set((end[0] + peerSp.a[0]) / 2, Math.min(end[1], peerSp.a[1]) + 0.2, (end[2] + peerSp.a[2]) / 2); }
    if (rainT > 0) rainT -= dt; M.rain.visible = rainT > 0;
    if (M.rain.visible) { M.rain.rotation.y = Math.atan2(P.x - M.rain.position.x, P.z - M.rain.position.z); M.rain.scale.setScalar(Math.min(1, rainT * 1.5)); }
  }

  // ---------- 화면 ----------
  const ARW = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'];
  function ui(city) {
    const h = $('rscHud'), b = $('rscGo'); if (!b) return;
    const n = near(), on = !!n && !city && n.d < 130;
    h.hidden = !on; b.hidden = !on || n.d > REACH || !free();
    document.body.classList.toggle('rescuing', !b.hidden);
    if (b.hidden) hold = false;
    if (!on) return;
    const a = Math.atan2(-(n.k.x - P.x), -(n.k.z - P.z)), rel = ((P.yaw - a) / (Math.PI / 4) % 8 + 8.5) % 8 | 0, left = n.e.s.filter(k => k.hp > 0).length;
    const t = (C().count('fire') > 0 ? '⛑ ' : '🚒 ') + '불똥이 ' + left + '마리 · ' + ARW[rel] + ' ' + Math.round(n.d) + '칸' + (n.d <= REACH ? (lock ? ' · 조준!' : ' · 불똥이를 바라봐요') : '');
    if (h.textContent !== t) h.textContent = t;
    b.classList.toggle('lock', !!lock);
  }
  const btn = $('rscGo');
  if (btn) {
    btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { btn.setPointerCapture(e.pointerId); } catch (x) { } hold = true; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(v => btn.addEventListener(v, () => { hold = false; }));
  }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !$('rscGo').hidden && !(e.target && e.target.tagName === 'INPUT')) hold = true; });
  addEventListener('keyup', e => { if (e.code === 'KeyE') hold = false; });
  addEventListener('blur', () => { hold = false; });

  // ================= 시작 · 매 프레임 =================
  R.init = function (w, m) {
    who = w; mode = m; ev = {}; hold = spray = false; lock = null; peerSp = null; at0Day = -1; lastQ = 0;
    clouds.forEach(c => G.scene.remove(c.m)); clouds = [];
    document.body.classList.remove('rescuing');
    for (const id of ['rscHud', 'rscGo']) { const el = $(id); if (el) el.hidden = true; }
  };
  R.update = function (dt, o) {
    if (mode !== 'kingdom') return;
    time += dt;
    const c = C(), night = G.isNight();
    // 하루 한 번: 낮 시간 중에, 내가 우리 마을 가까이 있을 때
    if (at0Day !== c.day) { at0Day = c.day; at0 = 35 + Math.random() * 60; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'rescue' && !night && c.t > at0 && c.t < 170 && !o.cityView && store.get('jc-rescue-' + who) !== String(c.day) && c.count('house') && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    const e = ev[who];
    if (e) {
      e.t += dt;
      if (!e.over) {
        for (const k of e.s) if (k.hp > 0) { k.hop -= dt; if (k.hop <= 0) hopAway(e, k); }
        if (e.t > TIME || night) { e.over = 0.001; e.win = false; G.toast('🔥 불똥이들이 "다음에 또 놀자~" 하고 폴짝 사라졌어요. 집은 멀쩡해요!'); }
      }
      sendT -= dt; if (sendT <= 0) { sendT = 0.4; if (online()) pub({ k: 'st', id: e.id, s: e.s.map(k => [+k.x.toFixed(1), +k.y.toFixed(1), +k.z.toFixed(1), k.hp]), o: e.over ? (e.win ? 2 : 1) : 0, h: e.help ? 1 : 0 }); }
      for (const k of e.s) if (k.hp <= 0 && !k.gone) { k.gone = 1; puff(k); }
      if (e.over && e.win && !e.paid) { e.paid = 1; pay(e, who); }
    }
    for (const w in ev) { const v = ev[w]; if (v.over) { v.over += dt; if (v.over > 3) delete ev[w]; } else if (w !== who && time - v.last > 5) delete ev[w]; }
    // 물 뿌리기
    const was = spray; lock = null;
    if (!o.cityView && $('rscGo') && !$('rscGo').hidden) lock = aim();
    spray = hold && dt > 0 && !o.cityView && free() && Object.keys(ev).some(w => !ev[w].over);
    if (spray) {
      if (!was) Y.snd('splash');
      popT -= dt; if (popT <= 0) { popT = 0.22; Y.snd('water'); if (lock) G.FX.pop(lock.p[0], lock.p[1], lock.p[2], 0x9fe4ff, 5, 1.8); }
      if (lock) { lock.k.hurt = Math.max(lock.k.hurt, 0.08); hitAcc += dt; if (hitAcc >= HITT) { hitAcc = 0; Y.snd('pop'); if (lock.w === who) hit(lock.e, lock.i, who); else pub({ k: 'hit', id: lock.e.id, i: lock.i }); } }
      spT -= dt; if (spT <= 0) { spT = 0.2; if (online()) { const i = P.eye(), q = lock ? lock.p : [i.x + dir.x * 13, i.y + dir.y * 13 - 1.6, i.z + dir.z * 13]; pub({ k: 'sp', a: q.map(v => +v.toFixed(1)), l: lock ? 1 : 0 }); } }
    } else hitAcc = 0;
    draw(dt); ui(!!o.cityView);
    // 소방서가 있으면 소방 모자
    const act = Object.keys(ev).length > 0, op = G.Net.peers[other()];
    hat(G.meModel, act && c.count('fire') > 0);
    if (op) hat(op.mesh, act && (op.blds || []).some(b => b.t === 'fire'));
  };
  R._dbg = () => ({ ev, spray, lock, at0, clouds: clouds.length, rainT });
  R._begin = begin; R._hold = v => { hold = v; };
})(window.G);
