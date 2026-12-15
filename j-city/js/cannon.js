// J-City — 새 놀이 12/15: 💥 슝 대포 (J12/15-2) · 왕국·창조
// 대포 블록을 바라보고 [💥 발사] → 고르기: 🐣 가까이(12칸) · 🐥 멀리(24칸) · 🦅 아주 멀리(40칸) — 내가 보는 쪽으로
//   · 🏠 형제 마을로(왕국: 형제 마을 광장 둘레 빈 땅 — 집 안·지붕 위 말고) · 🤝 형제 옆으로(형제가 들어와 있을 때)
// 대포 위로 쏙 → 펑! 하늘로 크게 날아가다가 내려올 때 낙하산을 펴고 사뿐. 내릴 자리는 미리 찾아 두어서(위가 뚫린 땅) 끼지 않아요.
// 혼자 내려도 "도착!" 폭죽, 형제가 4칸 안이면 둘 다 ✋ 하이파이브 짝! (신호 'cn/': 날아가요·하이파이브)
// 형제 화면엔 날아가는 동안 반짝이 꼬리, 낙하산 펴면 낙하산이 보여요(위치 신호 c: 1 날기 · 2 낙하산)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Cn = G.Cannon = {};
  const CHUTE_H = 7, CHUTE_V = 2.8, MAXC = 24;
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const key = (x, y, z) => x + ',' + y + ',' + z;

  // ---------- 대포 찾기 · 포신 그리기 ----------
  let guns = [], scanT = 0;
  function scan() {
    const e = W.edits, list = [];
    for (const k in e) {
      if (e[k] !== B.CANNON) continue;
      const c = k.split(',').map(Number);
      if (W.get(c[0], c[1], c[2]) !== B.CANNON) continue;
      list.push({ x: c[0], y: c[1], z: c[2], k, d: Math.hypot(P.x - c[0] - 0.5, P.z - c[2] - 0.5), yaw: 0 });
    }
    list.sort((a, b) => a.d - b.d);
    const old = new Map(guns.map(g => [g.k, g.yaw]));
    guns = list.slice(0, MAXC); guns.forEach(g => { g.yaw = old.get(g.k) || 0; });
  }
  const grp = new THREE.Group(); let added = false;
  const mIron = new THREE.MeshLambertMaterial({ color: 0x3a3d44 }), mRim = new THREE.MeshLambertMaterial({ color: 0xffc928 }), mHole = new THREE.MeshBasicMaterial({ color: 0x0b0b0e });
  const gBarrel = new THREE.CylinderGeometry(0.3, 0.38, 1.3, 12); gBarrel.translate(0, 0.65, 0);
  const gRim = new THREE.TorusGeometry(0.31, 0.06, 6, 14); gRim.rotateX(Math.PI / 2); gRim.translate(0, 1.3, 0);
  const gHole = new THREE.CircleGeometry(0.25, 12); gHole.rotateX(-Math.PI / 2); gHole.translate(0, 1.31, 0);
  const gBall = new THREE.SphereGeometry(0.34, 10, 8);
  const pool = [];
  function barrel() {
    const g = new THREE.Group(), tilt = new THREE.Group();
    tilt.add(new THREE.Mesh(gBarrel, mIron), new THREE.Mesh(gRim, mRim), new THREE.Mesh(gHole, mHole));
    const ball = new THREE.Mesh(gBall, mIron); ball.position.y = 0.1; tilt.add(ball);
    tilt.rotation.x = -0.7; g.add(tilt); g.userData.tilt = tilt;
    grp.add(g); return g;
  }
  function drawTick(dt) {
    if (!added && G.scene) { G.scene.add(grp); added = true; }
    while (pool.length < guns.length) pool.push(barrel());
    pool.forEach((g, i) => {
      const c = guns[i]; g.visible = !!c; if (!c) return;
      g.position.set(c.x + 0.5, c.y + 1, c.z + 0.5);
      // 가까이 오면 내가 보는 쪽으로 포신이 스르륵 돌아요
      const near = Math.hypot(P.x - c.x - 0.5, P.z - c.z - 0.5) < 8;
      if (near) { let d = (P.yaw + Math.PI) - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 5); }
      g.rotation.y = c.yaw;
      const tl = g.userData.tilt; tl.scale.y = 1 - Math.max(0, (c.kick || 0)) * 0.25; if (c.kick > 0) c.kick -= dt * 3;
    });
  }

  // ---------- 내릴 자리 찾기 ----------
  // 위가 뻥 뚫린 땅(나뭇잎·지붕 아래 말고). water: 물 위도 OK? · guard: 형제가 만든 블록 위는 안 돼요(집·지붕)
  const LAND = new Set([B.GRASS, B.DIRT, B.SAND, B.ROAD, B.COBBLE, B.FARM]);
  function standAt(x, z, o) {
    if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) return null;
    let y = W.SY - 1; while (y > 0 && !W.get(x, y, z)) y--;
    const v = W.get(x, y, z);
    if (!v || v === B.LEAF) return null;
    if (v === B.WATER && !o.water) return null;
    if (o.guard && G.isProtected && G.isProtected(x, y, z)) return null;
    if (o.guard && !LAND.has(v)) return null; // 형제 마을: 땅·길 위에만 (집 안·지붕 위 말고)
    const sy = v === B.WATER ? y : y + 1;
    if (P.hit(x + 0.5, sy, z + 0.5, 1.7)) return null;
    return { x: x + 0.5, y: sy, z: z + 0.5 };
  }
  function findSpot(cx, cz, rMax, o, rMin) {
    const x0 = Math.floor(cx), z0 = Math.floor(cz);
    for (let r = rMin || 0; r <= rMax; r++) {
      const cand = [];
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.max(Math.abs(dx), Math.abs(dz)) === r) cand.push([dx, dz]);
      cand.sort(() => Math.random() - 0.5);
      for (const [dx, dz] of cand) { const s = standAt(x0 + dx, z0 + dz, o); if (s) return s; }
    }
    return null;
  }

  // ---------- 고르기 창 ----------
  const pick = $('cnPick');
  let cur = null;
  const KINDS = { s: { d: 12, t: '🐣 가까이' }, m: { d: 24, t: '🐥 멀리' }, l: { d: 40, t: '🦅 아주 멀리' } };
  function openPick(t) {
    cur = t;
    if (!pick) return;
    const o = other(), on = G.Net.peerOnline(o);
    const btn = (k, ic, tx, sm) => `<button data-k="${k}"><span>${ic}</span>${tx}${sm ? `<small>${sm}</small>` : ''}</button>`;
    let h = btn('s', '🐣', '가까이', '12칸') + btn('m', '🐥', '멀리', '24칸') + btn('l', '🦅', '아주 멀리', '40칸');
    if (mode === 'kingdom') h += btn('home', '🏠', name(o) + ' 마을로', '한 방에 슝~');
    if (on) h += btn('peer', '🤝', name(o) + ' 옆으로', '하이파이브!');
    h += btn('x', '✖', '그만', '');
    pick.innerHTML = '<p>💥 어디로 날아갈까요? <small>(🐣🐥🦅 는 지금 보는 쪽)</small></p><div>' + h + '</div>';
    pick.hidden = false;
  }
  function closePick() { cur = null; if (pick) pick.hidden = true; }
  if (pick) pick.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, t = cur; closePick();
    if (k === 'x' || !t) return;
    launch(t, k);
  });

  // ---------- 날기 ----------
  let fl = null, lastSet = null, trailT = 0;
  function launch(t, kind) {
    if (W.get(t.x, t.y, t.z) !== B.CANNON) return;
    if (P.fly) { G.toast('💥 날기를 끄고 대포를 타요'); return; }
    const S = { x: t.x + 0.5, y: t.y + 1, z: t.z + 0.5 };
    if (P.hit(S.x, S.y, S.z, 1.7)) { G.toast('💥 대포 위가 막혀서 탈 수 없어요. 대포 위 2칸을 비워 줘요'); return; }
    const o = other();
    let E = null, msg = '';
    if (KINDS[kind]) {
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      for (const k of [1, 0.75, 0.5, 0.3]) {
        const D = KINDS[kind].d * k;
        E = findSpot(S.x + fx * D, S.z + fz * D, 4, { water: true }); if (E) break;
      }
      if (!E) { G.toast('💥 그쪽엔 내릴 곳이 없어요. 다른 쪽을 보고 쏴요'); return; }
    } else if (kind === 'home') {
      if (mode !== 'kingdom') return;
      const tw = W.TOWNS[o === 'jy' ? 1 : 0], c = { x: tw.x + W.TOWN / 2, z: tw.z + W.TOWN / 2 };
      E = findSpot(c.x, c.z, 18, { guard: true }) || findSpot(c.x, c.z, 30, { guard: true, water: false });
      if (!E) { G.toast('💥 ' + name(o) + ' 마을에 내릴 빈 땅이 없어요'); return; }
      msg = 'home';
    } else if (kind === 'peer') {
      const p = G.Net.peers[o];
      if (!p || !p.online) { G.toast('💥 ' + name(o) + '가 지금 없어요'); return; }
      E = findSpot(p.x, p.z, 6, { guard: mode === 'kingdom' }, 2) || findSpot(p.x, p.z, 8, { water: true }, 1);
      if (!E) { G.toast('💥 ' + name(o) + ' 옆에 내릴 곳이 없어요'); return; }
      msg = 'peer';
    } else return;
    const dist = Math.hypot(E.x - S.x, E.z - S.z);
    if (dist < 3) { G.toast('💥 너무 가까워요! 다른 쪽을 보고 쏴요'); return; }
    const far = dist > 90, T = Math.max(1.6, Math.min(11, 1.1 + dist / (far ? 40 : 15)));
    const Ey = E.y + CHUTE_H;
    const top = Math.min(W.SY + 10, Math.max(S.y, Ey) + Math.min(dist * 0.45 + 4, 40));
    const cy = 2 * top - (S.y + Ey) / 2; // 이차 곡선 꼭대기가 top 이 되게
    if (P.crouch) P.setCrouch(false);
    fl = { S, E, T, Ey, cy, t: 0, ph: 'up', kind, gun: t };
    P.zipRide = flyTick; P.cn = 1; P.vy = 0;
    P.x = S.x; P.y = S.y; P.z = S.z; lastSet = { x: P.x, y: P.y, z: P.z };
    const g = guns.find(q => q.k === key(t.x, t.y, t.z)); if (g) g.kick = 1;
    snd('boom');
    if (G.FX) { G.FX.pop(S.x, S.y + 1.3, S.z, 0xffa030, 16, 3); G.FX.pop(S.x, S.y + 1.3, S.z, 0x9a9a9a, 12, 2.2); }
    G.toast(msg === 'home' ? `💥 펑! ${name(o)} 마을로 슝~` : msg === 'peer' ? `💥 펑! ${name(o)} 옆으로 슝~` : '💥 펑! 슝~');
    if (msg && G.Net.peerOnline(o)) G.Net.pub('cn/' + who, { from: who, to: o, t: 'fly', k: msg }, false);
  }
  function stop(land) {
    if (!fl) return;
    const f = fl; fl = null; P.zipRide = null; P.cn = 0; P.vy = 0; chute.visible = false;
    if (!land) return;
    let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 6) P.y += 1;
    P.ground = true;
    snd('pop');
    if (G.FX) { G.FX.pop(P.x, P.y + 0.2, P.z, 0xffe27a, 14, 2); G.FX.fireworks(P.x, P.y + 2, P.z, 2); }
    const o = other(), p = G.Net.peers[o];
    if (p && p.online && p.mesh && p.mesh.visible && Math.hypot(p.x - P.x, p.z - P.z) < 4.5 && Math.abs(p.y - P.y) < 3) {
      G.Net.pub('cn/' + who, { from: who, to: o, t: 'hf', x: +P.x.toFixed(1), y: +P.y.toFixed(1), z: +P.z.toFixed(1) }, false);
      highFive(p.x, p.y, p.z);
    } else G.toast(f.kind === 'home' ? `🏠 ${name(o)} 마을 도착!` : '💥 사뿐! 도착!');
  }
  function highFive(x, y, z) {
    snd('clap');
    if (G.FX) { const mx = (P.x + x) / 2, mz = (P.z + z) / 2; G.FX.pop(mx, Math.max(P.y, y) + 2, mz, 0xffd23f, 22, 3); G.FX.pop(mx, Math.max(P.y, y) + 2, mz, 0xff8fb0, 10, 2); }
    hand.visible = true; handT = 1.6;
    G.toast('✋ 짝! ' + josa(name(other()), '이랑', '랑') + ' 하이파이브!');
  }
  function flyTick(dt) {
    const f = fl; if (!f) return;
    // 메뉴로 다른 곳에 갔으면 그만
    if (lastSet && Math.hypot(P.x - lastSet.x, P.y - lastSet.y, P.z - lastSet.z) > 3) { stop(false); return; }
    if (P.fly) { stop(false); return; }
    if (f.ph === 'up') {
      f.t += dt / f.T;
      const t = Math.min(1, f.t), a = 1 - t;
      P.x = f.S.x + (f.E.x - f.S.x) * t; P.z = f.S.z + (f.E.z - f.S.z) * t;
      P.y = a * a * f.S.y + 2 * a * t * f.cy + t * t * f.Ey;
      trailT -= dt; if (trailT <= 0 && G.FX) { trailT = 0.07; G.FX.pop(P.x, P.y + 0.6, P.z, Math.random() < 0.5 ? 0xffe27a : 0xffffff, 2, 0.6); }
      if (t >= 1) { f.ph = 'chute'; P.cn = 2; chute.visible = true; chute.scale.setScalar(0.2); snd('pop'); G.toastOnce('chute', '🪂 펑! 낙하산을 폈어요. 사뿐사뿐~', 5); }
    } else {
      P.y = Math.max(f.E.y, P.y - CHUTE_V * dt);
      const sw = Math.sin(time * 2.4) * 0.12; P.x = f.E.x + sw; P.z = f.E.z + Math.cos(time * 1.9) * 0.06;
      chute.scale.setScalar(Math.min(1, chute.scale.x + dt * 3));
      if (P.y <= f.E.y + 0.001) { P.x = f.E.x; P.z = f.E.z; lastSet = null; stop(true); return; }
    }
    P.vy = 0; P.ground = false;
    lastSet = { x: P.x, y: P.y, z: P.z };
  }
  Cn.busy = () => !!fl || !!cur;
  Cn.flying = () => !!fl;

  // ---------- 낙하산 · 하이파이브 손 (내 것 · 형제 것) ----------
  const mRed = new THREE.MeshLambertMaterial({ color: 0xe8423a, side: THREE.DoubleSide }), mWhite = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const mStr = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  function makeChute() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(1.3, 4, 5, i * Math.PI / 3, Math.PI / 3, 0, Math.PI / 2), i % 2 ? mWhite : mRed);
      s.scale.y = 0.6; s.position.y = 3.3; g.add(s);
    }
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.9, 0.03), mStr);
      l.position.set(x * 0.55, 2.35, z * 0.55); l.rotation.set(z * 0.42, 0, -x * 0.42); g.add(l);
    }
    g.visible = false; return g;
  }
  const chute = makeChute(), peerChute = makeChute();
  // ✋ 손 그림 (머리 위에 뿅)
  const handTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✋', 48, 54); return new THREE.CanvasTexture(c); })();
  const hand = new THREE.Sprite(new THREE.SpriteMaterial({ map: handTex, transparent: true, depthTest: false, fog: false })); hand.scale.set(1.1, 1.1, 1); hand.visible = false; hand.renderOrder = 12;
  const peerHand = hand.clone(); peerHand.visible = false;
  let handT = 0, figAdded = false, peerTrailT = 0;

  // 형제 기기에서 온 소식: 날아와요 · 하이파이브
  const seen = {};
  G.Net.on('cn/', 'cn/+', d => {
    if (!d || d.to !== who || d.from === who) return;
    const k = d.from + ':' + d.q; if (seen[k]) return; seen[k] = 1;
    if (d.t === 'fly') G.toast(`💥 ${name(d.from)}가 대포를 타고 ${d.k === 'home' ? '우리 마을로' : '내 옆으로'} 날아와요! 하늘을 봐요 👀`);
    else if (d.t === 'hf') { const p = G.Net.peers[d.from]; highFive(p ? p.x : +d.x, p ? p.y : +d.y, p ? p.z : +d.z); }
  });

  // ---------- 시작 · 매 프레임 ----------
  Cn.owns = v => v === B.CANNON && mode !== 'war';
  Cn.label = () => '💥 발사';
  Cn.cls = 'cannon';
  Cn.useBlock = function (t) {
    if (!mode || mode === 'war') return false;
    if (fl) return true;
    if (P.fly) { G.toast('💥 날기를 끄고 대포를 타요'); return true; }
    if (cur) { closePick(); return true; }
    openPick(t); snd('click'); return true;
  };
  Cn.init = function (w, m) {
    who = w; mode = m; guns = []; scanT = 0;
    if (fl) stop(false); closePick();
    pool.forEach(g => { g.visible = false; }); chute.visible = peerChute.visible = hand.visible = peerHand.visible = false;
  };
  Cn.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (!figAdded && G.scene) { G.scene.add(chute, peerChute, hand, peerHand); figAdded = true; }
    if (mode === 'war') { if (added) grp.visible = false; chute.visible = peerChute.visible = false; return; }
    grp.visible = true;
    scanT -= dt; if (scanT <= 0) { scanT = 0.8; scan(); }
    drawTick(dt);
    if (cur && (W.get(cur.x, cur.y, cur.z) !== B.CANNON || Math.hypot(P.x - cur.x - 0.5, P.z - cur.z - 0.5) > 7 || (o && o.cityView))) closePick();
    if (chute.visible) { chute.position.set(P.x, P.y, P.z); chute.rotation.y = time * 0.4; chute.rotation.z = Math.sin(time * 2.4) * 0.08; }
    const p = G.Net.peers && G.Net.peers[other()];
    const pv = !!(p && p.mesh && p.mesh.visible && p.online);
    peerChute.visible = pv && p.cn === 2;
    if (peerChute.visible) { peerChute.position.set(p.x, p.y, p.z); peerChute.rotation.y = -time * 0.4; }
    if (pv && p.cn === 1 && G.FX) { peerTrailT -= dt; if (peerTrailT <= 0) { peerTrailT = 0.08; G.FX.pop(p.x, p.y + 0.6, p.z, 0xffe27a, 2, 0.6); } }
    if (handT > 0) {
      handT -= dt;
      hand.position.set(P.x, P.y + 2.6 + Math.sin(handT * 8) * 0.08, P.z); hand.visible = !fl;
      peerHand.visible = pv; if (pv) peerHand.position.set(p.x, p.y + 2.6 + Math.sin(handT * 8) * 0.08, p.z);
      if (handT <= 0) hand.visible = peerHand.visible = false;
    }
  };
  Cn._dbg = () => ({ guns: guns.map(g => g.k), fl, cur });
})(window.G);
