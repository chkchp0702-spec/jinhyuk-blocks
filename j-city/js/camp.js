// J-City — 새 놀이 12/15: 🔥 모닥불 캠프 (J12/15-1) · 왕국·창조
// 모닥불 블록을 놓으면 위에서 불꽃이 타닥타닥(밤엔 둘레가 환해요). 왕국 밤에 슬라임·박쥐·골렘이 6칸 안으로 못 들어와요.
// 바라보고 [🍡 굽기] → 마시멜로가 하양 → 노랑 → 금색 → 갈색 → 까맣게. 금색일 때 [🍡 톡!] 하면 황금 마시멜로 냠(왕국은 하트 +1).
//   누르는 때는 넉넉하게(2.6초), 너무 일찍 누르면 "조금 더~", 타도 벌 없이 새 마시멜로.
// 형제가 같이 같은 모닥불 4칸 안에 있으면 '반짝반짝 작은 별' 캠프 노래 + 별이 뿅뿅 (두 기기가 서로 위치를 보고 따로 계산 — 새 신호 없음)
// 왕국에선 형제 마을 안에는 놓을 수 없어요(입구 막기 장난 방지). 불꽃·빛은 블록이 아닌 장식이고, 모닥불 블록만 저장·함께하기 돼요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Cp = G.Camp = {};
  const SAFE = 6, NEAR = 4, MAXF = 24, SONG_CD = 45;
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const night = () => mode === 'kingdom' && G.City && G.City.t >= 240;

  // ---------- 모닥불 찾기 ----------
  let fires = [], scanT = 0;
  function scan() {
    const e = W.edits, list = [];
    for (const k in e) {
      if (e[k] !== B.CAMP) continue;
      const c = k.split(',').map(Number);
      if (W.get(c[0], c[1], c[2]) !== B.CAMP) continue;
      list.push({ x: c[0], y: c[1], z: c[2], k, cx: c[0] + 0.5, cz: c[2] + 0.5, d: Math.hypot(P.x - c[0] - 0.5, P.z - c[2] - 0.5) });
    }
    list.sort((a, b) => a.d - b.d); list.length = Math.min(list.length, 200);
    fires = list;
  }
  Cp.owns = v => v === B.CAMP && mode !== 'war';
  // 몬스터 밀어내기 (monsters.js 가 몬스터마다 불러요)
  let pushT = 0;
  Cp.repel = function (m) {
    if (!fires.length) return false;
    for (const f of fires) {
      let dx = m.x - f.cx, dz = m.z - f.cz;
      if (Math.abs(dx) > SAFE || Math.abs(dz) > SAFE) continue;
      let d = Math.hypot(dx, dz); if (d >= SAFE) continue;
      if (d < 0.01) { dx = 1; dz = 0; d = 1; }
      m.x = f.cx + dx / d * SAFE; m.z = f.cz + dz / d * SAFE;
      if (!m.T.fly) m.y = Math.max(m.y, W.topSolid(m.x | 0, m.z | 0) + 1);
      if (Math.hypot(P.x - f.cx, P.z - f.cz) < 20 && time > pushT) { pushT = time + 25; G.toast('🔥 몬스터가 모닥불이 무서워서 가까이 못 와요!'); }
      return true;
    }
    return false;
  };
  Cp.safe = (x, z) => fires.some(f => Math.abs(x - f.cx) < SAFE && Math.abs(z - f.cz) < SAFE && Math.hypot(x - f.cx, z - f.cz) < SAFE - 0.5);
  // 왕국: 형제 마을 안에는 못 놓아요
  Cp.canPlace = function (x, y, z) {
    if (mode !== 'kingdom') return true;
    const o = other(), t = W.TOWNS[o === 'jy' ? 1 : 0], m = 4;
    if (x >= t.x - m && x < t.x + W.TOWN + m && z >= t.z - m && z < t.z + W.TOWN + m) {
      G.toastOnce('campno', '🔥 모닥불은 ' + name(o) + ' 마을 안에는 놓을 수 없어요. 우리 마을이나 들판에 놓아요', 2);
      return false;
    }
    return true;
  };

  // ---------- 불꽃 그리기 (가까운 24개) ----------
  const grp = new THREE.Group(); let added = false;
  const mOut = new THREE.MeshBasicMaterial({ color: 0xff4f14, transparent: true, opacity: 0.8 });
  const mMid = new THREE.MeshBasicMaterial({ color: 0xffa530, transparent: true, opacity: 0.95 });
  const mIn = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  const gOut = new THREE.ConeGeometry(0.3, 1.05, 7); gOut.translate(0, 0.52, 0);
  const gMid = new THREE.ConeGeometry(0.2, 0.8, 6); gMid.translate(0, 0.4, 0);
  const gSide = new THREE.ConeGeometry(0.13, 0.55, 5); gSide.translate(0, 0.27, 0);
  const gIn = new THREE.ConeGeometry(0.13, 0.5, 5); gIn.translate(0, 0.25, 0);
  const gLog = new THREE.BoxGeometry(0.85, 0.14, 0.14), mLog = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  // 둥근 불빛 (가운데 밝고 바깥으로 흐려지는 그림)
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,210,120,1)'); r.addColorStop(0.4, 'rgba(255,140,40,.45)'); r.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const mGlow = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pool = [];
  function flame() {
    const g = new THREE.Group();
    const a = new THREE.Mesh(gLog, mLog); a.rotation.y = Math.PI / 4; a.position.y = 0.07; g.add(a);
    const b = new THREE.Mesh(gLog, mLog); b.rotation.y = -Math.PI / 4; b.position.y = 0.1; g.add(b);
    const o = new THREE.Mesh(gOut, mOut), m = new THREE.Mesh(gMid, mMid), i = new THREE.Mesh(gIn, mIn);
    o.position.y = m.position.y = i.position.y = 0.08; g.add(o, m, i);
    const sides = [[0.2, 0.1, 0.35], [-0.18, -0.12, -0.4], [0.02, -0.22, 0.3]].map(([x, z, r]) => { const f = new THREE.Mesh(gSide, r > 0 ? mMid : mOut); f.position.set(x, 0.08, z); f.rotation.set(z * 1.4, 0, -x * 1.6); g.add(f); return f; });
    const glow = new THREE.Sprite(mGlow); glow.position.y = 0.6; g.add(glow);
    g.userData = { o, m, i, sides, glow, ph: Math.random() * 6 };
    grp.add(g); return g;
  }
  let crackT = 0, smokeT = 0;
  function drawTick(dt) {
    if (!added && G.scene) { G.scene.add(grp); added = true; }
    const show = fires.filter(f => f.d < 64).slice(0, MAXF), n = night();
    while (pool.length < show.length) pool.push(flame());
    pool.forEach((g, i) => {
      const f = show[i]; g.visible = !!f; if (!f) return;
      g.position.set(f.cx, f.y + 1, f.cz);
      const u = g.userData, t = time * 9 + u.ph;
      u.o.scale.set(1 + Math.sin(t * 0.7) * 0.08, 0.85 + Math.sin(t) * 0.18 + Math.sin(t * 2.3) * 0.06, 1 + Math.cos(t * 0.8) * 0.08);
      u.m.scale.set(1, 0.85 + Math.sin(t * 1.3 + 1) * 0.2, 1);
      u.i.scale.set(1, 0.8 + Math.sin(t * 1.7 + 2) * 0.25, 1);
      u.o.rotation.y = t * 0.15; u.m.rotation.y = -t * 0.2;
      u.sides.forEach((f, k) => f.scale.set(1, 0.7 + Math.sin(t * (1.9 + k * 0.4) + k * 2) * 0.35, 1));
      const s = (n ? 5.2 : 2.4) * (1 + Math.sin(t * 0.9) * 0.05); u.glow.scale.set(s, s, 1);
      u.glow.material.opacity = n ? 0.9 : 0.45;
    });
    // 연기·불티 (가까운 6개만)
    smokeT -= dt;
    if (smokeT <= 0 && G.FX) {
      smokeT = 0.35;
      for (const f of show.slice(0, 6)) {
        if (f.d > 40) continue;
        G.FX.pop(f.cx + (Math.random() - .5) * 0.3, f.y + 2.1, f.cz + (Math.random() - .5) * 0.3, Math.random() < 0.35 ? 0xffa030 : 0xb8b8b8, 1, 0.7);
      }
    }
    crackT -= dt;
    if (crackT <= 0) { crackT = 0.25 + Math.random() * 0.6; if (show.length && show[0].d < 6) snd('crackle'); }
  }

  // ---------- 🍡 마시멜로 굽기 ----------
  // 0 하양 → 2.2 노랑 → 2.4~5.0 금색(성공!) → 5.4 갈색 → 6.4 까맣게 탐
  const OK0 = 2.4, OK1 = 5.0, BURN = 6.4;
  const STOPS = [[0, [255, 250, 240]], [2.2, [255, 240, 184]], [2.6, [255, 205, 80]], [4.8, [232, 160, 60]], [5.4, [154, 90, 34]], [6.4, [43, 29, 20]]];
  function mallowCol(t) {
    for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) {
      const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], k = (t - a) / (b - a);
      return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`;
    }
    return 'rgb(43,29,20)';
  }
  let roast = null, made = 0;
  const box = $('campBox');
  function openRoast(t) {
    roast = { fire: { cx: t.x + 0.5, y: t.y, cz: t.z + 0.5 }, t: 0, wait: 0 };
    if (box) box.hidden = false;
    setTip('노릇노릇 <b>금색</b>이 되면 톡!');
    G.toastOnce('roasthelp', '🍡 막대 끝 마시멜로를 불에 쪼여요. 금색이 되면 [🍡 톡!]', 20);
  }
  function closeRoast() { roast = null; if (box) box.hidden = true; }
  const setTip = h => { const e = $('cbTip'); if (e) e.innerHTML = h; };
  function tap() {
    if (!roast || roast.wait > 0) return;
    const t = roast.t;
    if (t < OK0) { roast.ph = 0; setTip(t < 1.6 ? '아직 하얘요! 조금만 더 기다려요~' : '거의 다 됐어요! 조금만 더~'); snd('click'); return; }
    if (t <= OK1) {
      made++;
      let heart = '';
      if (mode === 'kingdom' && P.hp < P.maxHp) { P.hp = Math.min(P.maxHp, P.hp + 1); heart = ' 하트 +1 ❤️'; }
      snd('yay');
      if (G.FX) { G.FX.pop(roast.fire.cx, roast.fire.y + 2, roast.fire.cz, 0xffd23f, 18, 2.4); G.FX.pop(P.x, P.y + 1.4, P.z, 0xffffff, 6, 1.5); }
      setTip('🍡 황금 마시멜로 냠냠!' + heart + (made > 1 ? ` · 오늘 ${made}개` : ''));
      G.toast('🍡 황금 마시멜로 냠냠! 맛있어요' + heart);
      roast.wait = 1.4; return;
    }
    // 갈색: 먹을 수는 있지만 하트는 금색일 때만
    snd('pop'); setTip('조금 탄 갈색 마시멜로 냠! 다음엔 <b>금색</b>일 때 톡!'); roast.wait = 1.4;
  }
  function roastTick(dt) {
    if (!roast) return;
    const f = roast.fire;
    if (W.get(f.cx | 0, f.y, f.cz | 0) !== B.CAMP || Math.hypot(P.x - f.cx, P.z - f.cz) > 7 || P.fly || (G.Cannon && G.Cannon.busy())) { closeRoast(); return; }
    if (roast.wait > 0) { roast.wait -= dt; if (roast.wait <= 0) { roast.t = 0; setTip('새 마시멜로! 금색이 되면 톡!'); } }
    else {
      roast.t += dt;
      if (roast.t >= BURN) { snd('oops'); setTip('앗, 까맣게 탔어요! 🔥 괜찮아요, 새 마시멜로로 다시!'); if (G.FX) G.FX.pop(f.cx, f.y + 2, f.cz, 0x333333, 8, 1.6); roast.wait = 1.4; roast.t = BURN; }
    }
    const ph = roast.wait > 0 ? -1 : roast.t < OK0 ? 0 : roast.t <= OK1 ? 1 : 2;
    if (ph !== roast.ph) { roast.ph = ph; if (ph === 1) { setTip('<b>지금! 노릇노릇 금색</b>이에요 — 톡!'); snd('click'); } else if (ph === 2) setTip('앗, 갈색이 되고 있어요!'); }
    const t = Math.min(roast.t, BURN), m = $('cbMallow'), nd = $('cbNeedle');
    if (m) { m.style.background = mallowCol(t); m.style.transform = `scale(${1 + Math.min(t, 3) * 0.04})`; }
    if (nd) nd.style.left = (t / BURN * 100) + '%';
    const tb = $('cbTap'); if (tb) tb.classList.toggle('gold', t >= OK0 && t <= OK1 && roast.wait <= 0);
  }
  Cp.busy = () => !!roast;
  Cp.useBlock = function (t) {
    if (!mode || mode === 'war') return false;
    if (P.fly) { G.toast('🔥 날기를 끄고 모닥불 옆에 서요'); return true; }
    if (roast) { tap(); return true; }
    openRoast(t); return true;
  };
  Cp.label = () => '🍡 굽기';
  Cp.cls = 'camp';
  if (box) {
    const bt = $('cbTap'), bs = $('cbStop');
    if (bt) bt.addEventListener('click', e => { e.stopPropagation(); tap(); });
    if (bs) bs.addEventListener('click', e => { e.stopPropagation(); closeRoast(); });
    // 위 둘레 STOPS 로 금색 칸 표시
    const z = $('cbZone'); if (z) { z.style.left = (OK0 / BURN * 100) + '%'; z.style.width = ((OK1 - OK0) / BURN * 100) + '%'; }
  }

  // ---------- 🎶 형제 캠프 노래 ----------
  // 반짝반짝 작은 별: 도도솔솔라라솔 파파미미레레도
  const SONG = [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]];
  const songCd = {}; let songT = 0, playing = 0;
  function playSong(f) {
    let at = 0; playing = time + 9;
    SONG.forEach(([n, l]) => {
      setTimeout(() => {
        if (G.Snd && G.Snd.note) G.Snd.note(n, 0.8);
        if (G.FX) G.FX.pop(f.cx + (Math.random() - .5) * 2.4, f.y + 2.6 + Math.random(), f.cz + (Math.random() - .5) * 2.4, Math.random() < 0.5 ? 0xffe27a : 0xffffff, 5, 1.4);
      }, at * 1000);
      at += l * 0.34;
    });
    setTimeout(() => { if (G.FX) G.FX.pop(f.cx, f.y + 3, f.cz, 0xffd23f, 26, 3); }, at * 1000);
  }
  function songTick(dt) {
    songT -= dt; if (songT > 0) return; songT = 0.5;
    if (!fires.length || time < playing) return;
    const o = G.Net.peers && G.Net.peers[other()];
    if (!o || !o.online || !o.mesh || !o.mesh.visible) return;
    for (const f of fires.slice(0, 12)) {
      if (Math.hypot(P.x - f.cx, P.z - f.cz) > NEAR || Math.abs(P.y - f.y - 1) > 3) continue;
      if (Math.hypot(o.x - f.cx, o.z - f.cz) > NEAR || Math.abs(o.y - f.y - 1) > 3) continue;
      if ((songCd[f.k] || 0) > time) return;
      songCd[f.k] = time + SONG_CD;
      playSong(f);
      G.toast('🎶 ' + josa(name(other()), '이랑', '랑') + ' 모닥불 캠프! 반짝반짝 작은 별~ ✨');
      return;
    }
  }

  // ---------- 시작 · 매 프레임 ----------
  Cp.init = function (w, m) {
    who = w; mode = m; fires = []; scanT = 0; closeRoast();
    pool.forEach(g => { g.visible = false; });
  };
  Cp.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode === 'war') { if (added) grp.visible = false; return; }
    grp.visible = true;
    scanT -= dt; if (scanT <= 0) { scanT = 0.8; scan(); } else for (const f of fires) if (f.d < 70) f.d = Math.hypot(P.x - f.cx, P.z - f.cz);
    drawTick(dt);
    if (o && o.cityView) { if (roast) closeRoast(); return; }
    roastTick(dt);
    songTick(dt);
  };
  Cp._dbg = () => ({ fires: fires.map(f => f.k), roast, made });
})(window.G);
