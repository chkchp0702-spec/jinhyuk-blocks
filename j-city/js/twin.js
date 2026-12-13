// J-City — 새 놀이 12/13 저녁: 🤝 쌍둥이 단추 · 🪞 거울 짓기 · 🐠 우리 집 수족관 (J12/13-5~7)
// 🤝 쌍둥이 단추(왕국·창조): 혼자 누르면 안 열려요. 형제가 5초 안에 각자 쌍둥이 단추를 꾹 누르면 두 단추 둘레(6칸) 비밀 벽이 5초 동안 스르륵!
//    누르면 신호 'tw' 를 보내고, 두 기기가 똑같이 "내가 누른 때 · 형제가 누른 때"를 비교해서 둘 다 열어요. (비밀 벽 여닫기는 fun.js 단추 코드를 같이 써요)
// 🪞 거울 짓기(창조): [🪞]를 켜면 내 앞 줄에 반짝 유리판이 서고, 블록을 놓으면 유리판 반대쪽 같은 자리에도 똑같이 뿅.
//    반대쪽은 빈 칸(공기·물)에만 놓이고, 캘 때는 '내가 놓은 블록'만 같이 지워져요 → 형제 블록은 절대 안 건드려요
// 🐠 수족관(왕국·창조): 빈 수족관을 바라보고 [🐠 물고기 넣기] → 내 물고기 중 하나를 쏙. 블록 값(56+물고기 번호)에 물고기가 들어 있어서 저장·형제 화면이 그대로 돼요.
//    수족관 블록은 덩어리 그림(world.js)에서 빠지고 여기서 유리·물·모래·물고기로 그려요(가까운 24개까지). 캐면 물고기는 넣은 사람에게 돌아가요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Tw = G.Twin = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const SN = () => G.Snd || {};
  const snd = (k, ...a) => { const s = SN(); if (s[k]) s[k](...a); };
  const noLock = () => { if (document.exitPointerLock) document.exitPointerLock(); };
  const seenQ = {};
  const once = d => { const k = d.from + ':' + d.q; if (seenQ[k]) return false; seenQ[k] = 1; return true; };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };

  // ======================= 🤝 쌍둥이 단추 =======================
  const TWIN = { win: 5, slack: 1.2, cd: 1.5 }; // 5초 + 중계 서버 늦음 1.2초 봐주기
  let mine = null, peer = null, twCd = 0, waitT = 0, waitShown = -1;
  function twinOpen() {
    const F = G.Fun; let n = 0;
    if (F.openSecretAround) { n += F.openSecretAround(mine.x, mine.y, mine.z); if (mine.x !== peer.x || mine.y !== peer.y || mine.z !== peer.z) n += F.openSecretAround(peer.x, peer.y, peer.z); }
    G.FX.fireworks(P.x, P.y + 3, P.z, 6);
    G.FX.pop(mine.x + 0.5, mine.y + 0.8, mine.z + 0.5, 0x3a8fe8, 14, 2); G.FX.pop(mine.x + 0.5, mine.y + 0.8, mine.z + 0.5, 0xff6fa8, 14, 2);
    snd('yay'); if (n) snd('secret', true);
    G.toast(n ? `🎉 ${josa(name(other()), '이랑', '랑')} 같이 열었어요! 비밀 벽 ${n}칸 스르륵~ 5초 뒤에 닫혀요` : `🎉 둘이 같이 눌렀어요! 그런데 쌍둥이 단추 둘레 6칸 안에 비밀 벽이 없어요. [짓기 > 만들기]에서 비밀 벽을 만들어 놓아 봐요`);
    mine = peer = null; waitT = 0; waitShown = -1;
  }
  const twinCheck = () => { if (mine && peer && Math.abs(mine.t - peer.t) <= TWIN.win + TWIN.slack) { twinOpen(); return true; } return false; };
  function pressTwin(t) {
    if (twCd > 0) { G.toastOnce('twcd', '🤝 딸깍… 조금 뒤에 다시 눌러요', 1); return; }
    twCd = TWIN.cd; snd('click');
    G.FX.pop(t.x + 0.5, t.y + 0.7, t.z + 0.5, 0x3a8fe8, 8, 1.5); G.FX.pop(t.x + 0.5, t.y + 0.7, t.z + 0.5, 0xff6fa8, 8, 1.5);
    const o = other();
    if (G.Net.off || !G.Net.peerOnline(o)) { G.toast(`🤝 쌍둥이 단추는 ${josa(name(o), '이랑', '랑')} 같이 눌러야 열려요! ${josa(name(o), '이가', '가')} 들어오면 같이 해 봐요`); return; }
    mine = { x: t.x, y: t.y, z: t.z, t: time };
    G.Net.pub('tw/' + who, { from: who, x: t.x, y: t.y, z: t.z }, false);
    if (twinCheck()) return;
    waitT = TWIN.win; waitShown = -1;
  }
  function onTw(d) {
    if (!d || d.from === who || !mode || mode === 'war' || !once(d) || !G.Net.peerOnline(d.from)) return;
    const x = d.x | 0, y = d.y | 0, z = d.z | 0; if (!W.inB(x, y, z)) return;
    peer = { x, y, z, t: time };
    if (twinCheck()) return;
    snd('click');
    if (Math.hypot(P.x - x, P.z - z) < 30) G.FX.pop(x + 0.5, y + 0.8, z + 0.5, 0xffd84d, 12, 2);
    G.toast(`🤝 ${josa(name(d.from), '이가', '가')} 쌍둥이 단추를 꾹 눌렀어요! 5초 안에 쌍둥이 단추를 눌러요!`);
  }
  function twinTick(dt) {
    twCd = Math.max(0, twCd - dt);
    if (mine && time - mine.t > TWIN.win + TWIN.slack) mine = null;
    if (peer && time - peer.t > TWIN.win + TWIN.slack) peer = null;
    if (waitT > 0) {
      waitT -= dt;
      if (!mine) { waitT = 0; return; }
      const s = Math.ceil(waitT);
      if (s !== waitShown && s > 0) { waitShown = s; G.toast(`🤝 꾹! 이제 ${josa(name(other()), '이도', '도')} 쌍둥이 단추를 눌러야 해요… ${s}`); }
      if (waitT <= 0) G.toast(`⏰ 아쉬워요! ${josa(name(other()), '이랑', '랑')} 5초 안에 같이 눌러야 해요. 채팅으로 "하나 둘 셋!" 하고 다시 해 봐요`);
    }
  }

  // ======================= 🪞 거울 짓기 (창조) =======================
  let mir = null, mirMesh = null;
  const MIR_SKIP = new Set([B.DOOR, B.DOOR_OPEN, B.QUIZ]); // 두 칸짜리 문은 거울에 안 비쳐요
  function mirOf(x, y, z) { return mir.ax === 'x' ? [2 * mir.c - x, y, z] : [x, y, 2 * mir.c - z]; }
  function mirMake() {
    if (mirMesh) return;
    const g = new THREE.Group();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ color: 0xa8ecff, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false }));
    plane.position.y = 9; g.add(plane);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(60, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.85 }));
    edge.position.y = 0.05; g.add(edge);
    const top = edge.clone(); top.position.y = 18; g.add(top);
    g.renderOrder = 5; mirMesh = g; G.scene.add(g);
  }
  function mirSet(on) {
    const b = $('bMir');
    if (!on) { mir = null; if (mirMesh) mirMesh.visible = false; if (b) { b.textContent = '🪞 거울'; b.classList.remove('on'); } return; }
    const d = new THREE.Vector3(); G.cam.getWorldDirection(d);
    const bx = Math.floor(P.x + d.x * 2.5), bz = Math.floor(P.z + d.z * 2.5);
    // 앞을 보고 켜면 왼쪽 ↔ 오른쪽이 거울처럼 바뀌어요
    mir = Math.abs(d.z) >= Math.abs(d.x) ? { ax: 'x', c: bx } : { ax: 'z', c: bz };
    mirMake(); mirMesh.visible = true;
    mirMesh.rotation.y = mir.ax === 'x' ? Math.PI / 2 : 0;
    mirTick();
    if (b) { b.textContent = '🪞 켜짐'; b.classList.add('on'); }
    snd('pop');
    G.toast('🪞 거울 켜짐! 반짝 유리판 한쪽에 블록을 놓으면 반대쪽에도 똑같이 뿅! 끄려면 [🪞]를 한 번 더');
  }
  function mirTick() {
    if (!mir || !mirMesh) return;
    const gy = Math.max(0, Math.floor(P.y) - 4);
    if (mir.ax === 'x') mirMesh.position.set(mir.c + 0.5, gy, P.z);
    else mirMesh.position.set(P.x, gy, mir.c + 0.5);
  }
  Tw.placed = function (x, y, z, v) {
    if (!mir || mode !== 'creative' || MIR_SKIP.has(v)) return;
    const [mx, my, mz] = mirOf(x, y, z);
    if ((mx === x && mz === z) || !W.inB(mx, my, mz)) return;
    const cur = W.get(mx, my, mz);
    if (cur && cur !== B.WATER) return; // 빈 칸에만 (형제 블록은 그대로)
    if (G.Fun.someoneIn && G.Fun.someoneIn(mx, my, mz)) return;
    W.setBlock(mx, my, mz, v); G.Net.edit(mx, my, mz, v);
    G.FX.pop(mx + 0.5, my + 0.5, mz + 0.5, 0xa8ecff, 5, 1.2);
  };
  Tw.dug = function (x, y, z, v) {
    if (!mir || mode !== 'creative') return;
    const [mx, my, mz] = mirOf(x, y, z);
    if ((mx === x && mz === z) || !W.inB(mx, my, mz)) return;
    const cur = W.get(mx, my, mz), k = mx + ',' + my + ',' + mz;
    if (!cur || cur !== v || G.Net.myEd[k] !== cur) return; // 내가 놓은 같은 블록만 같이 지워요
    if (W.isTank(cur) && cur !== B.TANK) return;
    W.setBlock(mx, my, mz, 0); G.Net.edit(mx, my, mz, 0);
    G.FX.pop(mx + 0.5, my + 0.5, mz + 0.5, 0xa8ecff, 5, 1.2);
  };

  // ======================= 🐠 우리 집 수족관 =======================
  const FISH = () => G.Fun.FISH || [];
  const fishOf = i => FISH()[i] || { n: '물고기', e: '🐟', c: 0xff8a2a };
  const tanks = new Map(); // "x,y,z" → { g, v, fish, ph }
  let scanT = 0, tankAt = null, feedCd = 0;
  let mats = null, geos = null;
  function tankRes() {
    if (mats) return;
    mats = {
      glass: new THREE.MeshBasicMaterial({ color: 0xd8f3ff, transparent: true, opacity: 0.2, depthWrite: false }),
      water: new THREE.MeshBasicMaterial({ color: 0x3aa0e8, transparent: true, opacity: 0.36, depthWrite: false }),
      sand: new THREE.MeshLambertMaterial({ color: 0xe3cf7f }),
      frame: new THREE.LineBasicMaterial({ color: 0x2b3440 }),
      eye: new THREE.MeshBasicMaterial({ color: 0x111111 }),
      weed: new THREE.MeshLambertMaterial({ color: 0x3fa34d }),
      fish: {}
    };
    geos = {
      glass: new THREE.BoxGeometry(0.995, 0.995, 0.995),
      water: new THREE.BoxGeometry(0.94, 0.74, 0.94),
      sand: new THREE.BoxGeometry(0.96, 0.12, 0.96),
      frame: new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      body: new THREE.BoxGeometry(0.13, 0.2, 0.34), tail: new THREE.BoxGeometry(0.04, 0.18, 0.12), eye: new THREE.BoxGeometry(0.14, 0.045, 0.045),
      crab: new THREE.BoxGeometry(0.26, 0.09, 0.16), claw: new THREE.BoxGeometry(0.07, 0.07, 0.07),
      weed: new THREE.BoxGeometry(0.04, 0.34, 0.04)
    };
  }
  const fishMat = c => mats.fish[c] || (mats.fish[c] = new THREE.MeshBasicMaterial({ color: c })); // 물빛에 묻히지 않게 또렷하게
  function makeTank(x, y, z, v) {
    tankRes();
    const g = new THREE.Group(); g.position.set(x + 0.5, y, z + 0.5);
    const sand = new THREE.Mesh(geos.sand, mats.sand); sand.position.y = 0.06; g.add(sand);
    const weed = new THREE.Mesh(geos.weed, mats.weed); weed.position.set(-0.3, 0.29, 0.28); g.add(weed);
    const fr = new THREE.LineSegments(geos.frame, mats.frame); fr.position.y = 0.5; g.add(fr);
    let fish = null;
    if (v !== B.TANK) {
      const i = v - B.TANKF, f = fishOf(i), m = fishMat(f.c);
      fish = new THREE.Group();
      if (i === 11) { // 🦀 꽃게는 바닥에서 옆으로 옆으로
        fish.add(new THREE.Mesh(geos.crab, m));
        for (const s of [-1, 1]) { const c = new THREE.Mesh(geos.claw, m); c.position.set(s * 0.15, 0.03, 0.1); fish.add(c); }
        const e = new THREE.Mesh(geos.eye, mats.eye); e.scale.x = 1.4; e.position.set(0, 0.07, 0.06); fish.add(e);
        fish.userData.crab = true;
      } else {
        fish.add(new THREE.Mesh(geos.body, m));
        const tl = new THREE.Mesh(geos.tail, m); tl.position.z = -0.22; fish.add(tl); fish.userData.tail = tl;
        const e = new THREE.Mesh(geos.eye, mats.eye); e.position.set(0, 0.045, 0.1); fish.add(e);
      }
      g.add(fish);
    }
    const water = new THREE.Mesh(geos.water, mats.water); water.position.y = 0.49; water.renderOrder = 3; g.add(water);
    const glass = new THREE.Mesh(geos.glass, mats.glass); glass.position.y = 0.5; glass.renderOrder = 4; g.add(glass);
    G.scene.add(g);
    return { g, v, fish, ph: Math.random() * 6.28, happy: 0 };
  }
  function dropTank(k) { const t = tanks.get(k); if (!t) return; G.scene.remove(t.g); tanks.delete(k); }
  function tanksClear() { for (const k of [...tanks.keys()]) dropTank(k); }
  function tankScan() {
    const want = [];
    const e = W.edits;
    for (const k in e) {
      const v = e[k]; if (!W.isTank(v)) continue;
      const c = k.split(',').map(Number);
      if (W.get(c[0], c[1], c[2]) !== v) continue;
      const d = Math.hypot(P.x - c[0] - 0.5, P.z - c[2] - 0.5);
      if (d < 56) want.push({ k, v, c, d });
    }
    want.sort((a, b) => a.d - b.d); want.length = Math.min(want.length, 24);
    const keep = new Set(want.map(w => w.k));
    for (const [k, t] of tanks) if (!keep.has(k) || W.get(...k.split(',').map(Number)) !== t.v) dropTank(k);
    for (const w of want) if (!tanks.has(w.k)) tanks.set(w.k, makeTank(w.c[0], w.c[1], w.c[2], w.v));
  }
  function tankTick(dt) {
    feedCd = Math.max(0, feedCd - dt);
    scanT -= dt; if (scanT <= 0) { scanT = 0.8; tankScan(); }
    for (const t of tanks.values()) {
      if (!t.fish) continue;
      t.happy = Math.max(0, t.happy - dt);
      const sp = t.happy > 0 ? 3.2 : 0.9, a = time * sp + t.ph, f = t.fish;
      if (f.userData.crab) {
        f.position.set(Math.sin(a) * 0.24, 0.17, Math.sin(t.ph) * 0.15); f.rotation.y = 0;
      } else {
        const sx = Math.sin(a) * 0.22, vx = Math.cos(a);
        f.position.set(sx, 0.48 + Math.sin(a * 1.7) * 0.06 + (t.happy > 0 ? Math.abs(Math.sin(time * 9)) * 0.08 : 0), Math.sin(a * 0.5 + t.ph) * 0.18);
        f.rotation.y = vx >= 0 ? Math.PI / 2 : -Math.PI / 2;
        if (f.userData.tail) f.userData.tail.rotation.y = Math.sin(time * (t.happy > 0 ? 18 : 8)) * 0.5;
      }
    }
    if (tankAt && (Math.hypot(P.x - tankAt.x - 0.5, P.z - tankAt.z - 0.5) > 7 || W.get(tankAt.x, tankAt.y, tankAt.z) !== B.TANK)) closePick();
  }
  // 물고기 고르기 창 (index.html #tankBox)
  function renderPick() {
    const fd = G.Fun.fishData && G.Fun.fishData(), list = [];
    FISH().forEach((f, i) => { const n = fd ? fd.c[i] | 0 : 0; if (n > 0) list.push(`<button data-f="${i}"><span>${f.e}</span>${f.n}<small>${n}마리</small></button>`); });
    $('tankList').innerHTML = list.join('') || '<p class="gh">잡은 물고기가 없어요 🎣<br>물을 바라보면 [🎣 낚시]가 나와요!</p>';
    $('tankTip').textContent = list.length ? `넣을 물고기를 골라요! ${josa(name(other()), '이가', '가')} 놀러 오면 헤엄치는 걸 볼 수 있어요` : '';
  }
  function openPick(t) { tankAt = { x: t.x, y: t.y, z: t.z }; renderPick(); $('tankBox').hidden = false; noLock(); snd('click'); }
  function closePick() { tankAt = null; const b = $('tankBox'); if (b) b.hidden = true; }
  function putFish(i) {
    const t = tankAt; if (!t || W.get(t.x, t.y, t.z) !== B.TANK) { closePick(); return; }
    if (!G.Fun.fishUse(i, 1)) { G.toast('그 물고기가 없어요'); renderPick(); return; }
    const v = B.TANKF + i;
    W.setBlock(t.x, t.y, t.z, v); G.Net.edit(t.x, t.y, t.z, v);
    closePick(); scanT = 0;
    snd('splash'); G.FX.pop(t.x + 0.5, t.y + 0.9, t.z + 0.5, 0xbfefff, 14, 1.6);
    const f = fishOf(i);
    G.toast(`🐠 퐁당! ${f.e} ${josa(f.n, '이', '가')} 수족관에서 뻐끔뻐끔~ ${josa(name(other()), '이가', '가')} 놀러 오면 자랑해요!`);
    G.ui.queueSave();
  }
  function feed(t, v) {
    if (feedCd > 0) return;
    feedCd = 1.2;
    const f = fishOf(v - B.TANKF), k = t.x + ',' + t.y + ',' + t.z, tk = tanks.get(k);
    if (tk) tk.happy = 2.5;
    snd('bite');
    G.FX.pop(t.x + 0.5, t.y + 1.05, t.z + 0.5, 0xc89456, 8, 0.8); G.FX.pop(t.x + 0.5, t.y + 1.2, t.z + 0.5, 0xff6fa8, 6, 1.4);
    const owner = mode === 'kingdom' && G.isProtected && G.isProtected(t.x, t.y, t.z);
    G.toastOnce('feed' + k, `🐠 ${f.e} ${josa(f.n, '이', '가')} 먹이를 냠냠! 신나게 빙글빙글` + (owner ? ` (${name(owner)}네 수족관)` : ''), 2);
  }
  Tw.fishBack = function (i) { G.Fun.fishGive && G.Fun.fishGive(i, 1); const f = fishOf(i); G.toast(`🐠 ${f.e} ${josa(f.n, '은', '는')} 내 물고기로 돌아왔어요`); };
  // 물고기 든 수족관은 물고기를 넣은 사람만 캘 수 있어요 (창조 세상은 형제 블록도 캘 수 있어서 따로 막아요)
  Tw.canDig = function (x, y, z, v) {
    if (mode === 'kingdom' || G.Net.myEd[x + ',' + y + ',' + z] === v) return true;
    G.toastOnce('tankno', `🐠 ${josa(name(other()), '이가', '가')} 물고기를 넣은 수족관이라 캘 수 없어요. 먹이만 줄 수 있어요`, 2);
    return false;
  };

  // 바라보고 [놓기]·아래 단추 (fun.js 에서 불러요)
  Tw.useBlock = function (t, v) {
    if (!mode || mode === 'war') return false;
    if (v === B.TWIN) { pressTwin(t); return true; }
    if (v === B.TANK) {
      const w = mode === 'kingdom' && G.isProtected && G.isProtected(t.x, t.y, t.z);
      if (w) { G.toastOnce('tankw', `🐠 ${name(w)}네 수족관이에요. 물고기는 ${josa(name(w), '이가', '가')} 넣어요`, 2); return true; }
      openPick(t); return true;
    }
    if (W.isTank(v)) { feed(t, v); return true; }
    return false;
  };

  // ======================= 시작 · 매 프레임 =======================
  Tw.init = function (w, m) {
    who = w; mode = m;
    mine = peer = null; waitT = 0; closePick(); tanksClear(); mirSet(false); scanT = 0;
  };
  Tw.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode === 'war') return;
    twinTick(dt);
    tankTick(dt);
    mirTick();
  };
  Tw._dbg = () => ({ mine, peer, mir, tanks: [...tanks.keys()], tankAt });

  const bm = $('bMir');
  if (bm) bm.addEventListener('click', e => { e.stopPropagation(); if (mode === 'creative') mirSet(!mir); });
  const tb = $('tankBox');
  if (tb) {
    tb.addEventListener('pointerdown', e => e.stopPropagation());
    tb.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-f]'); if (b) putFish(+b.dataset.f); });
    $('tankClose').addEventListener('click', e => { e.stopPropagation(); closePick(); });
  }
  G.Net.on('tw/', 'tw/+', d => onTw(d));
})(window.G);
