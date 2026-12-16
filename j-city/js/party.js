// J-City — 새 놀이 12/16 저녁: 🎲 데굴데굴 주사위 말판 (J12/16-4, 창조) · 🪅 둘이 팡! 피냐타 (J12/16-6, 왕국)
// 🎲 주사위: 주사위 블록을 바라보거나 말판 칸 위에 서 있으면 [🎲 굴리기] → 큰 주사위가 데굴데굴 → 1~6
//   형제 화면에도 내 머리 위에 같은 숫자가 떠요(신호 'dice'). 순서는 정하지 않아요 — 아무나 굴려요.
//   말판 칸: 출발 · 파랑 · 분홍 · +2(2칸 더 가요) · 한 번 더(또 굴려요) · 도착(누구나 폭죽! 1등·2등 없음, 신호 'bdgoal')
//   말판은 [도장] → 🎲 주사위 말판 으로 찍어요(play.js)
// 🪅 피냐타: [짓기 > 만들기]에서 코인 20 (게임 하루 3개까지). [캐기]나 아래 [🪅 톡!]으로 15번 치면 팡!
//   15번은 둘이 친 걸 합친 수(신호 'pin'). 터지면 코인이 바닥이 아니라 바로 지갑에 — 친 사람·주인 각자 30,
//   둘 다 한 번 이상 쳤으면 둘 다 60! 마지막 한 방 보너스 없음(신호 'pinpop'). 형제 피냐타는 형제가 들어와 있을 때만 쳐요.
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Pa = G.Party = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const BOARD = new Set([B.BD_GO, B.BD_A, B.BD_B, B.BD_FWD, B.BD_AGAIN, B.BD_GOAL]);
  Pa.isBoard = v => BOARD.has(v);
  const seen = {};
  const dup = (d, tag) => { const k = tag + d.from + ':' + d.q; if (seen[k]) return true; seen[k] = 1; return false; };

  // ================= 🎲 주사위 그림 (캔버스 → 둥실 뜨는 그림) =================
  const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  function drawFace(c, n, glow) {
    const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128);
    if (glow) { g.fillStyle = 'rgba(255,225,77,.55)'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); }
    g.fillStyle = '#fffdf6'; g.strokeStyle = '#3b2414'; g.lineWidth = 6;
    g.beginPath(); g.roundRect ? g.roundRect(14, 14, 100, 100, 22) : g.rect(14, 14, 100, 100); g.fill(); g.stroke();
    g.fillStyle = n === 1 ? '#e23b3b' : '#22222a';
    for (const [a, b] of PIPS[n]) { g.beginPath(); g.arc(34 + a * 30, 34 + b * 30, n === 1 ? 14 : 10, 0, 7); g.fill(); }
  }
  function makeDie() {
    const c = document.createElement('canvas'); c.width = c.height = 128; drawFace(c, 1);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, fog: false, transparent: true }));
    sp.renderOrder = 14; sp.visible = false; sp.scale.set(1.3, 1.3, 1);
    return { c, tex, sp, t: 0, n: 1, face: 1, on: false, hold: 0 };
  }
  const dice = {}; // 'me' · 형제 이름
  function die(k) {
    const d = dice[k] || (dice[k] = makeDie());
    if (G.scene && !d.sp.parent) G.scene.add(d.sp);
    return d;
  }
  function startRoll(k, n) { const d = die(k); d.n = n; d.t = 1.1; d.on = true; d.hold = 0; d.face = 1 + (Math.random() * 6 | 0); d.ft = 0; d.sp.visible = true; }
  const ROLL_T = 1.1, SHOW_T = 2.6;
  function diceTick(dt) {
    for (const k in dice) {
      const d = dice[k]; if (!d.on) continue;
      let pos = null;
      if (k === 'me') {
        const f = new THREE.Vector3(); G.cam.getWorldDirection(f);
        const e = P.eye(); pos = [e.x + f.x * 3.2, e.y + f.y * 3.2 - 0.15, e.z + f.z * 3.2];
      } else {
        const p = G.Net.peers[k];
        if (!p || !p.online || !p.mesh || !p.mesh.visible) { d.on = false; d.sp.visible = false; continue; }
        pos = [p.x, p.y + 2.75, p.z];
      }
      if (d.t > 0) {
        d.t -= dt; d.ft -= dt;
        if (d.ft <= 0) { d.ft = 0.07 + (1 - d.t / ROLL_T) * 0.08; let f; do { f = 1 + (Math.random() * 6 | 0); } while (f === d.face); d.face = f; drawFace(d.c, f); d.tex.needsUpdate = true; if (k === 'me') snd('crackle'); }
        d.sp.material.rotation = d.t * 9;
        const bounce = Math.abs(Math.sin(d.t * 11)) * 0.35 * (d.t / ROLL_T);
        d.sp.position.set(pos[0], pos[1] + bounce, pos[2]); d.sp.scale.setScalar(1.2);
        if (d.t <= 0) { d.face = d.n; drawFace(d.c, d.n, true); d.tex.needsUpdate = true; d.sp.material.rotation = 0; d.hold = SHOW_T; landed(k, d.n); }
      } else {
        d.hold -= dt;
        const s = 1.2 + Math.max(0, 0.35 - (SHOW_T - d.hold)) * 1.6; // 뿅 커졌다가 제자리
        d.sp.position.set(pos[0], pos[1], pos[2]); d.sp.scale.setScalar(s);
        if (d.hold <= 0) { d.on = false; d.sp.visible = false; }
      }
    }
  }
  const NUM = ['', '한', '두', '세', '네', '다섯', '여섯'];
  function landed(k, n) {
    if (k === 'me') {
      snd('note', n - 1, 0.35); snd('pop');
      G.toast('🎲 ' + n + '! ' + NUM[n] + ' 칸 가요' + (n === 6 ? ' 🎉' : ''));
      if (G.FX) G.FX.pop(P.x, P.y + 2, P.z, 0xffe14d, 10, 1.6);
    } else {
      const p = G.Net.peers[k]; if (p && G.FX) G.FX.pop(p.x, p.y + 2.6, p.z, 0xffe14d, 10, 1.6);
      if (p && Math.hypot(p.x - P.x, p.z - P.z) < 60) G.toast('🎲 ' + josa(name(k), '이가', '가') + ' 굴렸어요: ' + n + '! (' + NUM[n] + ' 칸)');
    }
  }
  let rollCd = 0;
  function roll() {
    if (mode !== 'creative') return;
    if (rollCd > 0) return;
    rollCd = ROLL_T + 0.5;
    const n = 1 + (Math.random() * 6 | 0);
    startRoll('me', n); snd('click');
    if (!G.Net.off && G.Net.started) G.Net.pub('dice/' + who, { from: who, n }, false);
    G.toastOnce('dicehelp', '🎲 데굴데굴~ 나온 숫자만큼 말판 칸을 걸어가요! 형제랑 번갈아 굴려도 되고, 아무나 굴려도 돼요', 120);
  }
  function onDice(d) {
    if (!d || d.from === who || d.from !== other() || dup(d, 'd')) return;
    const n = d.n | 0; if (n < 1 || n > 6) return;
    startRoll(d.from, n);
  }

  // ================= 말판 칸 밟기 =================
  let lastTile = 0, tileCd = 0, goalT = -999, peerGoalT = -999;
  function under() {
    if (!P.ground || P.fly) return 0;
    const y = Math.floor(P.y - 0.05);
    for (const [ox, oz] of [[0, 0], [-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
      const v = W.get(Math.floor(P.x + ox), y, Math.floor(P.z + oz)); if (BOARD.has(v)) return v;
    }
    return 0;
  }
  // 칸 위에 잠깐(0.6초) 멈춰 서야 알려 줘요 — 지나가는 칸은 세지 않아요(말판 규칙: 멈춘 칸만!)
  let pend = 0, pendT = 0, lpx = 0, lpz = 0;
  function tileTick(dt) {
    tileCd = Math.max(0, tileCd - dt);
    const v = under();
    if (v !== lastTile) {
      lastTile = v; pend = v; pendT = 0.6; lpx = P.x; lpz = P.z;
      if (v === B.BD_GO) G.toastOnce('bdgo', '🎲 출발! [🎲 굴리기]를 눌러 나온 숫자만큼 칸을 가요. 노란 +2 칸 · 초록 별 칸에 멈추면 좋은 일!', 90);
      return;
    }
    if (!pend) return;
    const moving = dt > 0 && Math.hypot(P.x - lpx, P.z - lpz) / dt > 0.6; lpx = P.x; lpz = P.z;
    if (moving) { pendT = 0.6; return; }
    pendT -= dt; if (pendT > 0) return;
    const t = pend; pend = 0;
    if (t === B.BD_FWD) { snd('boing'); G.toast('⏩ +2! 두 칸 더 앞으로 가요!'); G.FX.pop(P.x, P.y + 0.4, P.z, 0xffd84d, 14, 2); }
    else if (t === B.BD_AGAIN) { snd('magic'); G.toast('⭐ 한 번 더! 주사위를 또 굴려요'); G.FX.pop(P.x, P.y + 0.4, P.z, 0x8dff6a, 14, 2); rollCd = 0; }
    else if (t === B.BD_GOAL) arrive();
  }
  function arrive() {
    tileCd = 2;
    if (time - goalT < 8) return; // 도착 칸에서 콩콩 뛰어도 한 번만
    goalT = time;
    snd('yay'); setTimeout(() => snd('clap'), 350);
    G.FX.fireworks(P.x, P.y + 4, P.z, 8);
    const both = time - peerGoalT < 300;
    G.toast(both ? '🏆 도착! ' + name(other()) + '도 도착했어요 — 둘 다 최고! 🎉🎉' : '🏆 도착! 최고예요! 🎉');
    if (!G.Net.off && G.Net.started) G.Net.pub('bdgoal/' + who, { from: who }, false);
    if (both) setTimeout(() => G.FX.fireworks(P.x, P.y + 6, P.z, 10), 700);
  }
  function onGoal(d) {
    if (!d || d.from !== other() || dup(d, 'g')) return;
    peerGoalT = time;
    const p = G.Net.peers[d.from];
    if (p && p.mesh && p.mesh.visible) G.FX.fireworks(p.x, p.y + 4, p.z, 6);
    snd('clap');
    G.toast('🏆 ' + josa(name(d.from), '이', '가') + ' 도착했어요! 축하해요 🎉' + (time - goalT < 300 ? ' 둘 다 도착!' : ''));
  }

  // ---------- [🎲 굴리기] 단추: 말판 칸 위에 서 있으면 ----------
  function btnTick() {
    const b = $('bDice'); if (!b) return;
    const useOn = $('bUse') && !$('bUse').hidden;
    const show = mode === 'creative' && lastTile && !useOn && !(G.ui && G.ui.isCity && G.ui.isCity());
    b.hidden = !show;
    if (show) { const busy = rollCd > 0; if (b.classList.contains('busy') !== busy) { b.classList.toggle('busy', busy); b.textContent = busy ? '🎲 데굴데굴…' : '🎲 굴리기'; } }
  }
  if ($('bDice')) $('bDice').addEventListener('click', e => { e.stopPropagation(); roll(); });

  // ================= 🪅 피냐타 (왕국) =================
  const NEED = 15, PAY = 30, PER_DAY = 3;
  const hits = {}; // "x,y,z" → { [누구]: 친 수 }
  const popped = {}; // 막 터진 자리 (늦게 온 신호 무시)
  const keyOf = t => t.x + ',' + t.y + ',' + t.z;
  const total = h => Object.values(h).reduce((a, b) => a + b, 0);
  let hitCd = 0;
  function owner(t) { // 'me' | 형제 이름 | null
    if (G.isMine && G.isMine(t.x, t.y, t.z)) return 'me';
    const w = G.isProtected && G.isProtected(t.x, t.y, t.z);
    return w || null;
  }
  // 하루 3개까지 사요 (게임 속 하루)
  function buyData() { const d = lsGet('jc-pinbuy-' + who); const day = G.City ? G.City.day : 0; return d && d.day === day ? d : { day, n: 0 }; }
  Pa.canBuyPinata = () => buyData().n < PER_DAY;
  Pa.pinataLeft = () => PER_DAY - buyData().n;
  Pa.boughtPinata = () => { const d = buyData(); d.n++; lsSet('jc-pinbuy-' + who, d); };
  function hit(t) {
    if (mode !== 'kingdom') return false;
    const k = keyOf(t);
    if (popped[k] && time - popped[k] < 4) return true;
    const own = owner(t);
    if (own && own !== 'me' && !G.Net.peerOnline(own)) { G.toastOnce('pinoff', '🪅 ' + josa(name(own), '이', '가') + ' 매단 피냐타예요. ' + josa(name(own), '이가', '가') + ' 들어오면 같이 쳐요!', 3); return true; }
    if (hitCd > 0) return true;
    hitCd = 0.22;
    const h = hits[k] || (hits[k] = {});
    h[who] = (h[who] || 0) + 1;
    const n = total(h);
    snd('hammer'); G.FX.pop(t.x + 0.5, t.y + 0.6, t.z + 0.5, [0xff5a7a, 0xffb02e, 0xffe14d, 0x5fd36a, 0x4fb3ff][n % 5], 7, 1.6);
    shake[k] = 0.25;
    if (!G.Net.off && G.Net.started) G.Net.pub('pin/' + who, { from: who, k, n: h[who] }, false);
    if (n >= NEED) burst(t, k, h, true);
    else if (n === 1 && !(h[other()] > 0)) G.toastOnce('pinhelp', '🪅 톡! 15번 치면 팡! ' + name(other()) + '랑 같이 치면 둘 다 두 배!', 20);
    return true;
  }
  Pa.dig = function (t) { // game.js dig(): 피냐타면 부수지 않고 쳐요
    if (!t || W.get(t.x, t.y, t.z) !== B.PINATA) return false;
    return hit(t);
  };
  function burst(t, k, h, mineHit) {
    popped[k] = time; delete hits[k];
    const own = owner(t);
    // 블록은 주인이 없애요(주인 기기의 기록이 그 블록의 진짜 기록이라서). 내 것이면 내가, 형제 것이면 내 화면에서만 먼저 없애요
    if (own === 'me' || !own) { W.setBlock(t.x, t.y, t.z, 0); G.Net.edit(t.x, t.y, t.z, 0); G.queueSave && G.queueSave(); }
    else W.setBlock(t.x, t.y, t.z, 0);
    if (mineHit && !G.Net.off && G.Net.started) G.Net.pub('pinpop/' + who, { from: who, k, h }, false);
    pay(t, h, own === 'me');
  }
  function pay(t, h, iOwn) {
    const both = (h.jh | 0) > 0 && (h.jy | 0) > 0;
    const me = (h[who] | 0) > 0 || iOwn;
    const cx = t.x + 0.5, cy = t.y + 0.5, cz = t.z + 0.5;
    // 팡! 색종이
    for (const c of [0xff5a7a, 0xffb02e, 0xffe14d, 0x5fd36a, 0x4fb3ff, 0xb06aff]) G.FX.pop(cx, cy, cz, c, 16, 4.5);
    G.FX.fireworks(cx, cy + 3, cz, both ? 8 : 4);
    if (Math.hypot(P.x - cx, P.z - cz) > 60 && !me) return;
    snd('boom'); setTimeout(() => snd('yay'), 250);
    if (!me) { G.toast('🪅 팡! 피냐타가 터졌어요!'); return; }
    const c = both ? PAY * 2 : PAY;
    G.City.coins += c; snd('gem');
    G.toast(both ? '🪅 둘이 함께 팡! 🎉 사탕 코인 +' + c + ' (' + name(other()) + '도 +' + c + ')' : '🪅 팡! 사탕 코인 +' + c + (G.Net.peerOnline(other()) ? ' · 다음엔 ' + name(other()) + '랑 같이 치면 두 배!' : ''));
    G.ui && G.ui.updateHud(); G.queueSave && G.queueSave();
  }
  function fromKey(k) { if (typeof k !== 'string' || !/^\d+,\d+,\d+$/.test(k)) return null; const [x, y, z] = k.split(',').map(Number); return { x, y, z }; }
  function onPin(d) {
    if (!d || d.from !== other() || dup(d, 'p')) return;
    const t = fromKey(d.k); if (!t) return;
    if (popped[d.k] && time - popped[d.k] < 4) return;
    if (W.get(t.x, t.y, t.z) !== B.PINATA) return;
    const h = hits[d.k] || (hits[d.k] = {});
    h[d.from] = Math.max(h[d.from] | 0, Math.min(NEED, d.n | 0));
    shake[d.k] = 0.25;
    G.FX.pop(t.x + 0.5, t.y + 0.6, t.z + 0.5, 0xffe14d, 5, 1.2);
    if (Math.hypot(P.x - t.x, P.z - t.z) < 24 && !(h[who] > 0)) G.toastOnce('pinpeer', '🪅 ' + josa(name(d.from), '이가', '가') + ' 피냐타를 쳐요! 같이 치면 둘 다 두 배!', 15);
  }
  function onPop(d) {
    if (!d || d.from !== other() || dup(d, 'q')) return;
    const t = fromKey(d.k); if (!t) return;
    if (popped[d.k] && time - popped[d.k] < 4) return; // 내가 먼저 터뜨렸어요 (이미 받았어요)
    const h = {}; if (d.h && typeof d.h === 'object') for (const w of ['jh', 'jy']) h[w] = Math.max(0, Math.min(NEED, d.h[w] | 0));
    // 내가 친 수는 내 기록이 더 정확해요
    const mine = hits[d.k]; if (mine && mine[who]) h[who] = Math.max(h[who] | 0, mine[who]);
    popped[d.k] = time; delete hits[d.k];
    const own = owner(t);
    if (W.get(t.x, t.y, t.z) === B.PINATA) {
      if (own === 'me' || !own) { W.setBlock(t.x, t.y, t.z, 0); G.Net.edit(t.x, t.y, t.z, 0); G.queueSave && G.queueSave(); }
      else W.setBlock(t.x, t.y, t.z, 0);
    }
    pay(t, h, own === 'me');
  }
  // 바라보면 아래 단추 [🪅 톡!] (fun.js 아래 단추 방식)
  Pa.owns = v => (v === B.DICE && mode === 'creative') || (v === B.PINATA && mode === 'kingdom');
  Pa.cls = 'party';
  Pa.label = (t, v) => v === B.DICE ? (rollCd > 0 ? '🎲 데굴데굴…' : '🎲 굴리기') : '🪅 톡! (' + total(hits[keyOf(t)] || {}) + '/' + NEED + ')';
  Pa.busy = () => false;
  Pa.useBlock = function (t, v) {
    if (v === B.DICE) { roll(); return true; }
    if (v === B.PINATA) return hit(t);
    return false;
  };

  // ---------- 피냐타 위 숫자 · 흔들흔들 ----------
  const grp = new THREE.Group(); let added = false;
  const tags = {}, shake = {};
  function tagFor(k, text) {
    let t = tags[k];
    if (t && t.text === text) return t.sp;
    const c = t ? t.c : document.createElement('canvas'); c.width = 256; c.height = 96;
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 96);
    g.fillStyle = 'rgba(255,248,236,.93)'; g.strokeStyle = '#d94a7a'; g.lineWidth = 6;
    g.beginPath(); g.roundRect ? g.roundRect(6, 6, 244, 84, 30) : g.rect(6, 6, 244, 84); g.fill(); g.stroke();
    g.font = '48px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3b2414'; g.fillText(text, 128, 52);
    if (t) { t.text = text; t.sp.material.map.needsUpdate = true; return t.sp; }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, fog: false }));
    sp.scale.set(1.7, 0.64, 1); grp.add(sp);
    tags[k] = { c, sp, text }; return sp;
  }
  let scanT = 0, near = [];
  function pinTick(dt) {
    if (!added && G.scene) { G.scene.add(grp); added = true; }
    hitCd = Math.max(0, hitCd - dt);
    scanT -= dt;
    if (scanT <= 0) { // 가까운 피냐타 찾기 (1초마다, 둘레 10칸)
      scanT = 1; near = [];
      const px = Math.floor(P.x), py = Math.floor(P.y), pz = Math.floor(P.z);
      for (let dx = -10; dx <= 10; dx++) for (let dz = -10; dz <= 10; dz++) for (let dy = -4; dy <= 6; dy++) if (W.get(px + dx, py + dy, pz + dz) === B.PINATA) near.push({ x: px + dx, y: py + dy, z: pz + dz });
      for (const k of Object.keys(hits)) { const t = fromKey(k); if (t && W.get(t.x, t.y, t.z) !== B.PINATA) delete hits[k]; }
    }
    const shown = new Set();
    for (const t of near) {
      if (W.get(t.x, t.y, t.z) !== B.PINATA) continue;
      const k = keyOf(t), n = total(hits[k] || {});
      const sp = tagFor(k, n ? '🪅 ' + n + ' / ' + NEED : '🪅 톡톡 15번!');
      const s = shake[k] || 0; if (s > 0) shake[k] = Math.max(0, s - dt);
      sp.visible = true; sp.position.set(t.x + 0.5 + Math.sin(time * 40) * s * 0.4, t.y + 1.7 + Math.sin(time * 2.4 + t.x) * 0.06, t.z + 0.5);
      shown.add(k);
    }
    for (const k in tags) if (!shown.has(k)) tags[k].sp.visible = false;
  }

  // ================= 시작 · 매 프레임 =================
  Pa.init = function (w, m) {
    who = w; mode = m; lastTile = 0; rollCd = 0;
    for (const k in hits) delete hits[k];
    for (const d of Object.values(dice)) { d.on = false; d.sp.visible = false; }
    for (const k in tags) tags[k].sp.visible = false;
    const b = $('bDice'); if (b) b.hidden = true;
  };
  Pa.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    rollCd = Math.max(0, rollCd - dt);
    diceTick(dt);
    if (mode === 'creative' && !(o && o.cityView)) tileTick(dt); else lastTile = 0;
    btnTick();
    if (mode === 'kingdom') { grp.visible = true; pinTick(dt); } else if (added) grp.visible = false;
  };
  G.Net.on('dice/', 'dice/+', d => { if (mode === 'creative') onDice(d); });
  G.Net.on('bdgoal/', 'bdgoal/+', d => { if (mode === 'creative') onGoal(d); });
  G.Net.on('pin/', 'pin/+', d => { if (mode === 'kingdom') onPin(d); });
  G.Net.on('pinpop/', 'pinpop/+', d => { if (mode === 'kingdom') onPop(d); });
  Pa._dbg = () => ({ hits, popped, lastTile, rollCd, near: near.length, buy: buyData() });
  Pa._test = { roll, onDice, onGoal, onPin, onPop, hit, arrive };
})(window.G);
