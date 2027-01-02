// J-City — 새 놀이 1/2: 🔑 색깔 열쇠 방탈출 (J1/2-1) · 왕국·창조
// 형이 작은 방을 만들고 빨강·파랑·노랑 열쇠를 꼭꼭 숨겨요 → 동생이 열쇠를 밟아서(또는 바라보고 [🔑 줍기]) 주우면 왼쪽 위 주머니에 🔑 뿅
//   같은 색 🔒 자물쇠 문을 바라보고 [🔑 열기] → 철컥! 문(둘레 6칸·위아래 4칸의 같은 색 자물쇠 문)이 20초 동안 스르륵 열려요. 열쇠는 한 번 쓰면 없어져요
//   · 열쇠 블록은 그대로 남아요(만든 사람이 안 잃어요 · 다시 놀 때 또 주워요). 3초 안에 같은 열쇠를 또 줍지는 않아요
//   · 방 안에 갇히지 않게: 내가 3분 안에 연 문은 열쇠 없이 [🔓 다시 열기]. 문 자리에 사람이 서 있으면 닫히지 않고 기다려요
//   · 60초 동안 열쇠를 못 찾으면 [💡 힌트] → 가장 가까운 그 색 열쇠가 4초 동안 반짝 + "↗ 12칸 · 위쪽"
//   · 둘레 24칸 안에 닫힌 자물쇠 문이 하나도 안 남으면 🏆 "방탈출 성공!" — 형제 화면에도 "○○가 방탈출 성공! 만든 사람도 최고!"
// 블록은 바꾸지 않아요(비밀 벽처럼 내 화면에서만 잠깐 안 보이고 지나가기 — world.js setSecret) → 저장·왕국 보호 규칙·함께하기 그대로.
// 함께하기 신호 'esc': 열쇠 주움(k:'key') · 문 열림(k:'open') → 형제 화면에서도 같은 문이 열려 보이고, 만든 사람에게 칭찬이 가요
// 속도(1/1 규칙): 발밑 5칸만 보고, 자물쇠·열쇠는 W.where 목록으로만 찾아요. 매 화면 도는 그림·물체는 더하지 않아요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const Es = G.Escape = {};
  const COL = [
    { n: '빨강', e: '🔴', c: 0xe8344a },
    { n: '파랑', e: '🔵', c: 0x2f6fd6 },
    { n: '노랑', e: '🟡', c: 0xf2b400 }];
  const R = 6, RY = 4, OPEN = 20, FREE = 180, HINT = 60, NEAR = 24, FIND = 48;
  let who = null, mode = null, time = 0;
  let bag = [0, 0, 0];           // 가진 열쇠 (색마다 하나)
  let needT = [0, 0, 0];         // 그 색 열쇠가 없어서 문을 처음 눌러 본 때 (힌트 60초 세기)
  let mineOpen = [];             // 내가 연 문 자리 { c, x, y, z, t } — 3분 동안 열쇠 없이 다시 열기
  const opened = new Map();      // 지금 열려 있는 자물쇠 칸 'x,y,z' → { x, y, z, t }
  const pickCd = new Map();      // 방금 주운 열쇠 칸 'x,y,z' → 다시 주울 수 있는 때
  let hint = null, hintPop = 0, closeSoundT = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const SN = () => G.Snd || {};
  const snd = (k, ...a) => { const s = SN(); if (s[k]) s[k](...a); };
  const seenQ = {};
  const once = d => { const k = d.from + ':' + d.q; if (seenQ[k]) return false; seenQ[k] = 1; return true; };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const keyC = v => W.isKey(v) ? v - B.KEY : -1, lockC = v => W.isLock(v) ? v - B.LOCK : -1;
  const on = () => mode === 'kingdom' || mode === 'creative';

  // ---------- 왼쪽 위 열쇠 주머니 (가진 열쇠가 있을 때만 보여요) ----------
  let bagEl = null;
  function bagDraw() {
    if (!bagEl) { bagEl = document.createElement('div'); bagEl.id = 'escBag'; document.body.appendChild(bagEl); }
    const have = COL.filter((_, i) => bag[i]);
    bagEl.hidden = !on() || !have.length;
    bagEl.innerHTML = have.length ? '🔑 ' + have.map(c => `<i style="background:#${c.c.toString(16).padStart(6, '0')}">${c.n}</i>`).join('') : '';
  }

  // ---------- 열쇠 줍기 ----------
  function pick(x, y, z, quiet) {
    const c = keyC(W.get(x, y, z)); if (c < 0) return false;
    const k = x + ',' + y + ',' + z;
    if ((pickCd.get(k) || 0) > time) return false;
    pickCd.set(k, time + 3);
    const o = COL[c];
    if (bag[c]) { if (!quiet) G.toastOnce('eschave' + c, `🔑 ${o.n} 열쇠는 벌써 있어요! ${o.n} 자물쇠 문을 찾아가요`, 2); return false; }
    bag[c] = 1; needT[c] = 0; bagDraw();
    snd('gem'); G.FX.pop(x + 0.5, y + 1.1, z + 0.5, o.c, 16, 2.2); G.FX.pop(x + 0.5, y + 1.1, z + 0.5, 0xffffff, 8, 1.6);
    if (hint && hint.c === c) hint = null;
    G.toast(`🔑 찰칵! ${o.e} ${o.n} 열쇠를 주웠어요! 같은 색 🔒 ${o.n} 자물쇠 문을 찾아가요`);
    if (G.Net.peerOnline(other())) G.Net.pub('esc/' + who, { from: who, k: 'key', c, x, y, z }, false);
    return true;
  }
  // 발밑(가운데 + 네 귀퉁이)이 열쇠 블록이면 주워요
  function feetTick() {
    if (!P.ground || P.fly) return;
    const yy = Math.floor(P.y + 0.01) - 1, r = 0.27;
    for (const [ox, oz] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) {
      const x = Math.floor(P.x + ox), z = Math.floor(P.z + oz);
      if (W.isKey(W.get(x, yy, z))) { pick(x, yy, z, true); return; }
    }
  }

  // ---------- 자물쇠 문 열기 ----------
  function openLocks(x, y, z, c) {
    let n = 0;
    for (let dy = -RY; dy <= RY; dy++) for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
      const X = x + dx, Y = y + dy, Z = z + dz;
      if (W.get(X, Y, Z) !== B.LOCK + c) continue;
      W.setSecret(X, Y, Z, true);
      const k = X + ',' + Y + ',' + Z, e = opened.get(k);
      if (e) e.t = OPEN; else opened.set(k, { x: X, y: Y, z: Z, t: OPEN });
      n++;
    }
    return n;
  }
  const freeFor = (x, y, z, c) => mineOpen.some(m => m.c === c && time - m.t < FREE && Math.abs(m.x - x) <= R && Math.abs(m.z - z) <= R && Math.abs(m.y - y) <= RY);
  // 둘레 24칸 안에 아직 닫힌 자물쇠 문이 남았나요 (W.whereIn 목록만 봐요)
  function lockedLeft(x, y, z) {
    for (const k of W.whereIn(B.LOCK, B.LOCK + 2)) {
      const [X, Y, Z] = k.split(',').map(Number);
      if (Math.abs(X - x) > NEAR || Math.abs(Z - z) > NEAR || Math.abs(Y - y) > 8) continue;
      if (!W.isOpenSecret(X, Y, Z)) return true;
    }
    return false;
  }
  function useLock(t, c) {
    const o = COL[c];
    if (W.isOpenSecret(t.x, t.y, t.z)) return;
    const free = freeFor(t.x, t.y, t.z, c);
    if (!bag[c] && !free) {
      if (needT[c] && time - needT[c] >= HINT) { showHint(c, t); return; }
      if (!needT[c]) needT[c] = time;
      snd('click');
      const left = Math.max(1, Math.ceil(HINT - (time - needT[c])));
      G.toast(`🔒 철컥… 잠겨 있어요! ${o.e} ${o.n} 열쇠를 찾아서 밟아 봐요` + (left <= HINT - 1 ? ` (${left}초 뒤에 💡 힌트가 생겨요)` : ` · 60초 동안 못 찾으면 💡 힌트가 생겨요`));
      return;
    }
    const n = openLocks(t.x, t.y, t.z, c); if (!n) return;
    if (!free) { bag[c] = 0; bagDraw(); }
    mineOpen = mineOpen.filter(m => time - m.t < FREE); mineOpen.push({ c, x: t.x, y: t.y, z: t.z, t: time });
    needT[c] = 0; if (hint && hint.c === c) hint = null;
    snd('door', true); snd('secret', true);
    G.FX.pop(t.x + 0.5, t.y + 0.8, t.z + 0.5, o.c, 18, 2.4); G.FX.pop(t.x + 0.5, t.y + 0.8, t.z + 0.5, 0xffd23f, 12, 2);
    const done = !lockedLeft(t.x, t.y, t.z);
    if (done) { snd('yay'); G.FX.fireworks(P.x, P.y + 3, P.z, 6); G.toast(`🏆 방탈출 성공! ${o.n} 문까지 다 열었어요! 이번엔 내가 방을 만들어서 ${josa(name(other()), '이', '')}한테 문제를 내 볼까요?`); }
    else G.toast(free ? `🔓 ${o.n} 문을 다시 열었어요! ${OPEN}초 뒤에 닫혀요` : `🔓 철컥! ${o.e} ${o.n} 문이 열렸어요! ${OPEN}초 뒤에 닫혀요 · 다음 열쇠를 찾아봐요`);
    if (G.Net.peerOnline(other())) G.Net.pub('esc/' + who, { from: who, k: 'open', c, x: t.x, y: t.y, z: t.z, done: done ? 1 : 0 }, false);
  }
  // 💡 힌트: 가장 가까운 그 색 열쇠가 4초 동안 반짝 + 방향
  function showHint(c, t) {
    const o = COL[c]; let best = null, bd = FIND;
    for (const k of W.where(B.KEY + c)) {
      const [X, Y, Z] = k.split(',').map(Number), d = Math.hypot(X - t.x, Y - t.y, Z - t.z);
      if (d < bd) { bd = d; best = { x: X, y: Y, z: Z }; }
    }
    if (!best) { G.toast(`💡 둘레에 ${o.n} 열쇠가 없어요! 방을 만든 사람한테 물어봐요`); return; }
    hint = { c, x: best.x, y: best.y, z: best.z, t: 4 }; hintPop = 0; snd('dingdong');
    const dx = best.x + 0.5 - P.x, dz = best.z + 0.5 - P.z, dy = best.y - Math.floor(P.y);
    const ARR = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖']; // 내가 보는 쪽 기준 화살표 (yard.js Y.arrow 와 같은 계산)
    const s = ((P.yaw - Math.atan2(-dx, -dz)) / (Math.PI / 4) % 8 + 8.5) % 8 | 0;
    const dist = Math.max(1, Math.round(Math.hypot(dx, dz)));
    G.toast(`💡 ${o.e} ${o.n} 열쇠가 반짝반짝! ${ARR[s]} ${dist}칸` + (dy > 1 ? ' · 위쪽' : dy < -1 ? ' · 아래쪽' : ''));
  }
  function openTick(dt) {
    closeSoundT -= dt;
    if (!opened.size) return;
    let closed = null;
    for (const [k, e] of opened) {
      e.t -= dt; if (e.t > 0) continue;
      if (!W.isLock(W.get(e.x, e.y, e.z))) { opened.delete(k); continue; }
      if (G.Fun.someoneIn && G.Fun.someoneIn(e.x, e.y, e.z)) { e.t = 0.4; G.toastOnce('escin', '🔒 문 자리에 서 있어서 자물쇠 문이 기다려 줘요', 4); continue; }
      W.setSecret(e.x, e.y, e.z, false); opened.delete(k); closed = e;
    }
    if (closed && closeSoundT <= 0 && Math.hypot(P.x - closed.x, P.z - closed.z) < 20) { closeSoundT = 1; snd('door', false); }
  }
  function hintTick(dt) {
    if (!hint) return;
    hint.t -= dt; hintPop -= dt;
    if (hint.t <= 0 || !W.isKey(W.get(hint.x, hint.y, hint.z))) { hint = null; return; }
    if (hintPop <= 0) { hintPop = 0.25; G.FX.pop(hint.x + 0.5, hint.y + 1.2, hint.z + 0.5, COL[hint.c].c, 6, 1.6); G.FX.pop(hint.x + 0.5, hint.y + 1.6, hint.z + 0.5, 0xffffff, 3, 1.2); }
  }

  // ---------- 형제 신호 ----------
  function onMsg(d) {
    if (!d || d.from === who || !on() || !once(d) || !G.Net.peerOnline(d.from)) return;
    const c = d.c | 0, x = d.x | 0, y = d.y | 0, z = d.z | 0; if (c < 0 || c > 2 || !W.inB(x, y, z)) return;
    const o = COL[c], near = Math.hypot(P.x - x, P.z - z) < 40, mine = mode === 'kingdom' && G.isMine && G.isMine(x, y, z);
    if (d.k === 'key') {
      if (near || mine) { snd('gem'); G.FX.pop(x + 0.5, y + 1.1, z + 0.5, o.c, 12, 2); G.toastOnce('esck' + c, `🔑 ${josa(name(d.from), '이가', '가')} ${o.e} ${o.n} 열쇠를 찾았어요!`, 2); }
      return;
    }
    if (d.k === 'open') {
      openLocks(x, y, z, c);
      if (d.done) {
        if (near || mine) { snd('yay'); G.FX.fireworks(x, y + 3, z, 5); }
        G.toast(`🏆 ${josa(name(d.from), '이가', '가')} 방탈출 성공! ` + (mine ? '내가 만든 방을 다 풀었어요. 만든 나도 최고! ⭐' : '문을 다 열었어요! 👏'));
      } else if (near || mine) {
        snd('secret', true);
        G.toast(`🔓 ${josa(name(d.from), '이가', '가')} ${o.e} ${o.n} 자물쇠 문을 열었어요!` + (mine ? ' 내가 만든 방이에요 😎' : ''));
      }
    }
  }

  // ---------- fun.js 아래 단추 ----------
  Es.owns = v => on() && (W.isKey(v) || W.isLock(v));
  Es.label = (t, v) => {
    const k = keyC(v);
    if (k >= 0) return bag[k] ? `🔑 ${COL[k].n} 열쇠 있어요` : `🔑 ${COL[k].n} 열쇠 줍기`;
    const c = lockC(v); if (c < 0 || W.isOpenSecret(t.x, t.y, t.z)) return '';
    if (bag[c]) return `🔑 ${COL[c].n} 문 열기`;
    if (freeFor(t.x, t.y, t.z, c)) return '🔓 다시 열기';
    if (needT[c] && time - needT[c] >= HINT) return '💡 힌트';
    return `🔒 ${COL[c].n} 열쇠가 필요해요`;
  };
  Es.cls = 'esc';
  Es.useBlock = (t, v) => {
    const k = keyC(v);
    if (k >= 0) { pickCd.delete(t.x + ',' + t.y + ',' + t.z); pick(t.x, t.y, t.z, false); return true; }
    const c = lockC(v); if (c >= 0) { useLock(t, c); return true; }
    return false;
  };

  // ---------- 시작 · 매 프레임 ----------
  Es.init = function (w, m) {
    who = w; mode = m;
    bag = [0, 0, 0]; needT = [0, 0, 0]; mineOpen = []; hint = null; pickCd.clear();
    for (const [, e] of opened) W.setSecret(e.x, e.y, e.z, false);
    opened.clear(); bagDraw();
  };
  Es.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (!on() || dt <= 0) return;
    if (!o || !o.cityView) feetTick();
    openTick(dt);
    hintTick(dt);
  };
  Es._dbg = () => ({ bag: bag.slice(), needT: needT.slice(), opened: opened.size, mineOpen: mineOpen.length, hint, time });
  Es._pick = pick;
  G.Net.on('esc/', 'esc/+', onMsg);
})(window.G);
