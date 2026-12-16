// J-City — 새 놀이 12/13: 🧮 수수께끼 문 · 🍳 요리 냄비(30초 마법) · ⭐ 칭찬 스티커
// 🧮 수수께끼 문(왕국·창조): 바라보고 누르면 문제 창! 보기 3개 중 맞히면 문이 5초 동안 스르륵 열려요.
//    난이도는 '푸는 사람이' 골라요(🐣 쉬움 · 🐥 보통 · 🦅 어려움). 틀려도 벌 없이 새 문제. 형제 화면에도 같이 열려요(신호 'qz')
//    왕국에서 형제가 만든 수수께끼 문도 문제만 맞히면 지나갈 수 있어요(블록은 그대로라 형제 보호 규칙 그대로)
// 🍳 요리 냄비(왕국·창조): 물고기 12종·밀짚·나뭇잎·수정·루비·식량으로 요리 12가지 → 먹으면 30초 마법. 형제 화면에도 내 모습이 바뀌어 보여요(신호 'mg')
//    🐟 붕어빵 = 꼬마(1칸 구멍으로 쏙) · 🐡 복어 찜 = 몸이 빵빵(쿵쿵) · 🥤 열대어 주스 = 물 위 걷기 · 🍛 황금 덮밥 = 금빛 반짝 + 하트 꽉
//    요리는 선물 상자로 형제에게 보낼 수도 있어요(열면 바로 냠냠)
// ⭐ 칭찬 스티커(왕국): 형제 건물을 바라보고 [⭐ 칭찬] → 최고!·멋져!·예뻐! 스티커가 건물 위에 둥둥.
//    저장은 받은 사람 쪽(프로필 sk). 받은 사람이 떼면 그 건물엔 다시 안 붙어요(다시 켤 수 있어요). 코인·행복 보상은 없어요(조르기 방지)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const Br = G.Brain = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const SN = () => G.Snd || {};
  const snd = (k, ...a) => { const s = SN(); if (s[k]) s[k](...a); };
  const noLock = () => { if (document.exitPointerLock) document.exitPointerLock(); };
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const seenQ = {}; // 중계 서버 4곳에서 같은 신호가 여러 번 와요
  const once = (d) => { const k = d.from + ':' + d.q; if (seenQ[k]) return false; seenQ[k] = 1; return true; };

  // ======================= 🧮 수수께끼 문 =======================
  const LV = [
    { e: '🐣', n: '쉬움', s: '한 자리 더하기·빼기' },
    { e: '🐥', n: '보통', s: '두 자리 · 구구단 2단·5단' },
    { e: '🦅', n: '어려움', s: '구구단 2~9단 · 받아올림' }];
  let lv = 0, quiz = null, solved = 0;
  const qOpen = new Map(); // 열린 수수께끼 문 칸
  function makeQ(l) {
    let a, b, op, r = Math.random();
    if (l === 0) { if (r < 0.55) { a = ri(1, 9); b = ri(1, 9); op = '+'; } else { a = ri(2, 9); b = ri(1, a); op = '−'; } }
    else if (l === 1) {
      if (r < 0.3) { a = ri(10, 79); b = ri(1, 9); op = '+'; }
      else if (r < 0.55) { a = ri(11, 60); b = ri(1, 9); op = '−'; }
      else if (r < 0.8) { a = Math.random() < 0.5 ? 2 : 5; b = ri(1, 9); op = '×'; }
      else { a = ri(1, 8) * 10; b = ri(1, 9 - a / 10) * 10; op = '+'; }
    } else {
      if (r < 0.5) { a = ri(2, 9); b = ri(2, 9); op = '×'; }
      else if (r < 0.75) { a = ri(15, 59); b = ri(15, 39); op = '+'; }
      else { a = ri(30, 90); b = ri(11, a - 5); op = '−'; }
    }
    const ans = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const near = op === '×' ? [ans + a, ans - a, ans + b, ans - b, ans + 1, ans - 1] : [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10];
    const pool = [...new Set(near.filter(v => v >= 0 && v !== ans))].sort(() => Math.random() - 0.5);
    const ch = [ans, pool[0], pool[1]].sort(() => Math.random() - 0.5);
    return { text: `${a} ${op} ${b} = ?`, ans, ch };
  }
  function quizCells(x, y, z) {
    const a = [[x, y, z]];
    for (let k = 1; k <= 3 && W.get(x, y - k, z) === B.QUIZ; k++) a.push([x, y - k, z]);
    for (let k = 1; k <= 3 && W.get(x, y + k, z) === B.QUIZ; k++) a.push([x, y + k, z]);
    return a;
  }
  function openQuiz(x, y, z) {
    let n = 0;
    for (const [X, Y, Z] of quizCells(x, y, z)) {
      if (W.get(X, Y, Z) !== B.QUIZ) continue;
      W.setSecret(X, Y, Z, true);
      const k = X + ',' + Y + ',' + Z, e = qOpen.get(k);
      if (e) e.t = 5; else qOpen.set(k, { x: X, y: Y, z: Z, t: 5 }); n++;
    }
    return n;
  }
  function quizTick(dt) {
    if (!qOpen.size) return;
    let closed = null;
    for (const [k, e] of qOpen) {
      e.t -= dt; if (e.t > 0) continue;
      if (W.get(e.x, e.y, e.z) !== B.QUIZ) { qOpen.delete(k); continue; }
      if (G.Fun.someoneIn && G.Fun.someoneIn(e.x, e.y, e.z)) { e.t = 0.4; continue; }
      W.setSecret(e.x, e.y, e.z, false); qOpen.delete(k); closed = e;
    }
    if (closed && Math.hypot(P.x - closed.x, P.z - closed.z) < 20) snd('door', false);
  }
  function renderQuiz(msg, cls) {
    $('quizLv').innerHTML = LV.map((l, i) => `<button data-lv="${i}" class="${i === lv ? 'on' : ''}"><span>${l.e}</span>${l.n}<small>${l.s}</small></button>`).join('');
    $('quizQ').textContent = quiz.q.text;
    $('quizCh').innerHTML = quiz.q.ch.map(v => `<button data-a="${v}">${v}</button>`).join('');
    $('quizMsg').textContent = msg || (solved ? `지금까지 맞힌 문제 ${solved}개` : '맞히면 문이 5초 동안 열려요');
    $('quizMsg').className = 'qmsg ' + (cls || '');
  }
  function startQuiz(t) {
    quiz = { t: { x: t.x, y: t.y, z: t.z }, q: makeQ(lv), busy: false };
    renderQuiz(); $('quizBox').hidden = false; noLock();
  }
  const closeQuiz = () => { quiz = null; $('quizBox').hidden = true; };
  function answer(v) {
    if (!quiz || quiz.busy) return;
    if (v === quiz.q.ans) {
      quiz.busy = true; solved++; ls.set('jc-quiz-' + who, solved);
      snd('quiz', true);
      $('quizCh').querySelectorAll('button').forEach(b => b.classList.toggle('ok', +b.dataset.a === v));
      $('quizMsg').textContent = '딩동댕! 정답이에요 🎉 문이 열려요'; $('quizMsg').className = 'qmsg ok';
      const t = quiz.t;
      setTimeout(() => {
        if (!quiz || quiz.t !== t) return;
        closeQuiz();
        const n = openQuiz(t.x, t.y, t.z);
        if (!n) return;
        snd('door', true);
        G.FX.pop(t.x + 0.5, t.y + 1, t.z + 0.5, 0xffd84d, 20, 2.5);
        if (solved % 10 === 0) { G.FX.fireworks(P.x, P.y + 3, P.z, 6); G.toast(`🧮 스르륵~ 문이 열렸어요! 🎉 벌써 ${solved}문제나 맞혔어요!`); }
        else G.toast('🧮 스르륵~ 수수께끼 문이 열렸어요! 5초 안에 지나가요');
        if (G.Net.peerOnline(other())) G.Net.pub('qz/' + who, { from: who, x: t.x, y: t.y, z: t.z }, false);
      }, 650);
    } else {
      snd('quiz', false);
      const right = quiz.q.ans;
      quiz.q = makeQ(lv);
      renderQuiz(`아쉬워요! 정답: ${right} · 새 문제로 다시 해 볼까?`, 'no');
    }
  }
  function onQuiz(d) {
    if (!d || d.from === who || !mode || mode === 'war' || !G.Net.peerOnline(d.from) || !once(d)) return;
    const x = d.x | 0, y = d.y | 0, z = d.z | 0; if (!W.inB(x, y, z)) return;
    if (openQuiz(x, y, z) && Math.hypot(P.x - x, P.z - z) < 24) { snd('door', true); G.toastOnce('qzby', '🧮 ' + name(d.from) + '가 문제를 맞혀서 수수께끼 문이 열렸어요!', 3); }
  }
  $('quizBox').addEventListener('pointerdown', e => e.stopPropagation());
  $('quizBox').addEventListener('click', e => {
    e.stopPropagation();
    const l = e.target.closest('[data-lv]');
    if (l && quiz && !quiz.busy) { lv = +l.dataset.lv; ls.set('jc-quizlv-' + who, lv); quiz.q = makeQ(lv); renderQuiz(LV[lv].e + ' ' + LV[lv].n + ' 문제예요!'); return; }
    const a = e.target.closest('[data-a]'); if (a) answer(+a.dataset.a);
  });
  $('quizClose').addEventListener('click', e => { e.stopPropagation(); closeQuiz(); });

  // ======================= 🍳 요리 냄비 · 30초 마법 =======================
  // 재료: f = 물고기 번호(fun.js FISH) · b = 블록(가방) · food = 식량. 번호 순서는 선물·형제 신호와 같아야 해서 뒤에만 붙여요
  const DISH = [
    { e: '🐟', n: '붕어빵', need: [{ f: 0 }], m: '꼬마가 돼요! 1칸 구멍으로 쏙', mn: '꼬마' },
    { e: '🐡', n: '복어 찜', need: [{ f: 4 }], m: '몸이 빵빵! 쿵쿵 걸어요', mn: '빵빵' },
    { e: '🥤', n: '열대어 주스', need: [{ f: 6 }], m: '물 위를 걸어요', mn: '물 위 걷기' },
    { e: '🍛', n: '황금 덮밥', need: [{ f: 7 }, { b: B.GOLD }], m: '몸이 금빛 반짝 + 하트 꽉', mn: '금빛 반짝' },
    { e: '🍤', n: '새우튀김', need: [{ f: 8, n: 2 }, { b: B.HAY }], m: '번개 다리! 엄청 빨리 달려요', mn: '번개 다리' },
    { e: '🍙', n: '연어 주먹밥', need: [{ f: 3 }, { food: 2 }], m: '캥거루처럼 높이 점프!', mn: '캥거루 점프' },
    { e: '🦑', n: '오징어 구이', need: [{ f: 9 }, { b: B.LEAF }], m: '걷는 길마다 무지개 발자국', mn: '무지개 발자국' },
    { e: '🍲', n: '해물탕', need: [{ f: 10 }, { f: 11 }, { f: 8 }], m: '하트 꽉 + 하트가 퐁퐁', mn: '하트 퐁퐁' },
    { e: '🍣', n: '무지개 초밥', need: [{ f: 5 }, { b: B.HAY }, { b: B.CRYSTAL }], m: '몸에서 비눗방울이 몽글몽글', mn: '비눗방울' },
    { e: '🌶️', n: '매운 메기탕', need: [{ f: 2 }, { b: B.RUBY }], m: '후~ 입에서 불꽃이 화르륵!', mn: '불꽃 입김' },
    { e: '🧁', n: '금붕어 컵케이크', need: [{ f: 1 }, { b: B.HAY }, { food: 1 }], m: '풍선처럼 둥실둥실 천천히 떨어져요', mn: '둥실 풍선' },
    { e: '🍔', n: '꽃게 버거', need: [{ f: 11 }, { food: 1 }, { b: B.LEAF }], m: '거인이 돼요! 쿵쾅쿵쾅', mn: '거인' }];
  Br.DISH = DISH; Br.dishN = DISH.length;
  const MAGIC = 30;
  let mg = null, potAt = null, stepAcc = 0, fxT = 0, smallWait = false;
  const peerMg = {};
  Br.dishName = i => { const d = DISH[i] || DISH[0]; return d.e + ' ' + d.n; };
  const fishOf = i => (G.Fun.FISH && G.Fun.FISH[i]) || { n: '물고기', e: '🐟' };
  const BN = { [B.GOLD]: '🪙 금', [B.HAY]: '🌾 밀짚', [B.LEAF]: '🌿 나뭇잎', [B.CRYSTAL]: '💎 수정', [B.RUBY]: '🔴 루비' };
  const cnt = r => r.n || 1;
  const have = r => r.f != null ? G.Fun.fishHave(r.f) : r.food ? (mode === 'kingdom' ? Math.floor(G.City.food) : Infinity) : G.inf() ? Infinity : (G.inv[r.b] | 0);
  const label = r => r.f != null ? fishOf(r.f).e + ' ' + fishOf(r.f).n : r.food ? '🍞 식량' : (BN[r.b] || (W.INFO[r.b] && W.INFO[r.b].name) || '재료');
  // 같은 물고기를 두 번 쓰는 요리도 있어서 모아서 세요
  function needSum(d) { const m = new Map(); for (const r of d.need) { const k = r.f != null ? 'f' + r.f : r.food ? 'food' : 'b' + r.b; const o = m.get(k) || Object.assign({}, r, { n: 0 }); o.n += cnt(r); m.set(k, o); } return [...m.values()]; }
  const canMake = d => needSum(d).every(r => have(r) >= r.n);
  Br.canMake = i => canMake(DISH[i]);
  Br.usesFish = f => DISH.filter(d => d.need.some(r => r.f === f));
  function renderCook() {
    const o = other();
    $('cookList').innerHTML = DISH.map((d, i) => {
      const ok = canMake(d);
      const need = needSum(d).map(r => { const h = have(r); return `${label(r)}${r.n > 1 ? ' ×' + r.n : ''} <i class="${h >= r.n ? '' : 'no'}">(${h === Infinity ? '무한' : h})</i>`; }).join(' + ');
      return `<div class="card ck${ok ? '' : ' lack'}"><b>${d.e} ${d.n}</b><small>${d.m}</small><small class="need">${need}</small>
        <span class="cb"><button data-eat="${i}" ${ok ? '' : 'disabled'}>냠냠 먹기</button><button data-give="${i}" ${ok ? '' : 'disabled'}>${name(o)}에게 🎁</button></span></div>`;
    }).join('');
    const n = DISH.filter(canMake).length;
    $('cookTip').textContent = n ? `지금 만들 수 있는 요리 ${n}가지! 먹으면 30초 동안 마법 · ${name(o)} 화면에도 보여요` : '재료가 모자라요. 물을 바라보면 [🎣 낚시]! 밀짚·나뭇잎·수정·루비·식량도 재료예요';
  }
  function openCook(t) { potAt = { x: t.x, y: t.y, z: t.z }; renderCook(); $('cookBox').hidden = false; noLock(); snd('click'); }
  const closeCook = () => { potAt = null; $('cookBox').hidden = true; };
  function pay(d) {
    if (!canMake(d)) { G.toast(d.n + ' 재료가 모자라요'); return false; }
    for (const r of needSum(d)) {
      if (r.f != null) G.Fun.fishUse(r.f, r.n);
      else if (r.food) { if (mode === 'kingdom') G.City.food -= r.n; }
      else if (!G.inf()) G.inv[r.b] -= r.n;
    }
    G.ui.updateHud();
    G.ui.renderBar(); G.ui.queueSave();
    return true;
  }
  function cookFx() {
    snd('cook');
    if (potAt) { G.FX.pop(potAt.x + 0.5, potAt.y + 1.2, potAt.z + 0.5, 0xffffff, 14, 1.6); G.FX.pop(potAt.x + 0.5, potAt.y + 1.2, potAt.z + 0.5, 0xffb02e, 10, 1.2); }
  }
  Br.payDish = i => !!DISH[i] && pay(DISH[i]); // 🍋 가판대에 요리해서 올릴 때 (stall.js)
  function eatDish(i) {
    const d = DISH[i]; if (!pay(d)) return;
    cookFx(); closeCook();
    setTimeout(() => Br.eat(i, null), 450);
  }
  function giveDish(i) {
    const d = DISH[i];
    if (G.Net.off) { G.toast('여기서는 함께하기가 안 돼서 선물을 보낼 수 없어요'); return; }
    if (!pay(d)) return;
    cookFx();
    G.Fun.sendGiftObj({ k: 'd', d: i });
    renderCook();
  }
  // 마법 시작 (요리를 먹거나, 선물로 받은 요리를 열었을 때)
  Br.eat = function (i, from) {
    if (!mode || mode === 'war') return;
    const d = DISH[i] || DISH[0];
    endMagic(true);
    mg = { k: i, t: MAGIC, warned: false };
    snd('magic', i);
    if (i === 0) P.small = true;
    if (i === 2) {
      P.waterWalk = true;
      // 물속에 있으면 물 위로 퐁 올라와요
      let y = Math.floor(P.y + 0.4), x = Math.floor(P.x), z = Math.floor(P.z), k = 0;
      while (k < 12 && W.get(x, y, z) === B.WATER) { y++; k++; }
      if (k && !P.hit(P.x, y, P.z)) { P.y = y; P.vy = 0; }
    }
    if (i === 3 || i === 7) { P.hp = P.maxHp; G.ui.updateHud(); G.FX.fireworks(P.x, P.y + 3, P.z, 4); }
    if (i === 4) P.speedMul = 1.7;
    if (i === 5) P.jumpMul = 1.5;
    if (i === 10) P.floaty = true;
    if (i === 11) P.jumpMul = 1.2;
    G.FX.pop(P.x, P.y + 1.2, P.z, FXC[i] || 0xff9ad5, 24, 2.4);
    G.toast(`${d.e} 냠냠! ${d.n}` + (from ? `(${name(from)}의 선물)` : '') + ` — ${d.m} (30초)`);
    if (G.Net.peerOnline(other())) G.Net.pub('mg/' + who, { from: who, k: i, t: MAGIC }, false);
  };
  function endMagic(silent) {
    if (!mg) return;
    const k = mg.k; mg = null; smallWait = false;
    P.small = false; P.waterWalk = false; P.speedMul = 1; P.jumpMul = 1; P.floaty = false;
    if (G.meModel) G.meModel.scale.setScalar(1);
    if (!silent) { G.toast('✨ 마법이 끝났어요! 냄비에서 또 만들어 봐요'); if (G.Net.peerOnline(other())) G.Net.pub('mg/' + who, { from: who, k: -1, t: 0 }, false); }
    void k;
  }
  function onMagic(d) {
    if (!d || d.from === who || !G.Net.peerOnline(d.from) || !once(d)) return;
    const k = d.k | 0;
    if (k < 0) { delete peerMg[d.from]; return; }
    peerMg[d.from] = { k: Math.max(0, Math.min(DISH.length - 1, k)), t: Math.min(MAGIC + 2, +d.t || MAGIC) };
    const p = G.Net.peers[d.from];
    if (p && p.mesh && p.mesh.visible && Math.hypot(p.x - P.x, p.z - P.z) < 30) { const dd = DISH[peerMg[d.from].k]; G.toastOnce('mgby', dd.e + ' ' + name(d.from) + '가 ' + dd.n + '을 먹었어요! ' + dd.mn + ' 마법!', 3); }
  }
  const SCALE = [0.55, 1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.85];
  // 마법 반짝이 색 (요리 번호 순서)
  const FXC = [0xff9ad5, 0xffe7a8, 0x7fd3f0, 0xffd84d, 0xfff07a, 0x9cff8a, 0xffffff, 0xff6fa8, 0xbfe6ff, 0xff6a1a, 0xffffff, 0xc8b08a];
  // 마법 효과 한 번 (나 · 형제 모두): x,y,z = 발 위치, yaw = 바라보는 쪽, air = 공중인지, moving = 걷는 중인지
  let hue = 0;
  function magicFx(k, x, y, z, yaw, air, moving) {
    const r = (a) => (Math.random() - 0.5) * a;
    if (k === 3) G.FX.pop(x + r(1.2), y + 0.3 + Math.random() * 1.6, z + r(1.2), 0xffd84d, 3, 0.8);
    else if (k === 4 && moving && !air) G.FX.pop(x + Math.sin(yaw) * 0.5, y + 0.1, z + Math.cos(yaw) * 0.5, 0xfff07a, 4, 1.0);
    else if (k === 5) G.FX.pop(x + r(0.8), y + 0.1, z + r(0.8), 0x9cff8a, 3, 0.9);
    else if (k === 6 && moving && !air) { hue = (hue + 0.09) % 1; G.FX.pop(x, y + 0.08, z, new THREE.Color().setHSL(hue, 0.9, 0.6).getHex(), 5, 0.8); }
    else if (k === 7) G.FX.pop(x + r(1.4), y + 0.5 + Math.random() * 1.8, z + r(1.4), 0xff6fa8, 3, 1.0);
    else if (k === 8) G.FX.pop(x + r(1.6), y + 0.6 + Math.random() * 1.8, z + r(1.6), 0xbfe6ff, 4, 0.7);
    else if (k === 9) G.FX.pop(x - Math.sin(yaw) * 0.9, y + 1.4, z - Math.cos(yaw) * 0.9, Math.random() < 0.5 ? 0xff6a1a : 0xffc23a, 7, 1.8);
    else if (k === 10 && air) G.FX.pop(x + r(0.6), y - 0.1, z + r(0.6), 0xffffff, 3, 0.7);
  }
  function magicTick(dt) {
    fxT -= dt;
    const fxNow = fxT <= 0; if (fxNow) fxT = 0.22;
    // 내 마법
    const badge = $('magicBadge');
    if (mg) {
      mg.t -= dt;
      if (mg.t <= 3 && !mg.warned) { mg.warned = true; G.toastOnce('mgend', '⏳ 곧 마법이 끝나요!', 2); }
      if (mg.t <= 0) {
        if (mg.k === 0 && !P.canStand()) { if (!smallWait) { smallWait = true; G.toast('위가 막혀서 아직 꼬마예요. 넓은 곳으로 나가면 커져요'); } mg.t = 0; }
        else endMagic(false);
      }
    }
    if (mg) {
      const d = DISH[mg.k], txt = `${d.e} ${d.mn} <b>${Math.max(0, Math.ceil(mg.t))}</b>초`;
      if (badge.dataset.t !== txt) { badge.innerHTML = txt; badge.dataset.t = txt; }
      badge.hidden = false;
      if (G.meModel) G.meModel.scale.setScalar(SCALE[mg.k]);
      if ((mg.k === 1 || mg.k === 11) && P.ground) { // 빵빵·거인: 걸음마다 쿵
        stepAcc += Math.hypot(P.x - (magicTick.px ?? P.x), P.z - (magicTick.pz ?? P.z));
        if (stepAcc > 1.5) { stepAcc = 0; snd('thud'); G.FX.pop(P.x, P.y + 0.1, P.z, 0xc8b08a, 6, 1.2); }
      }
      if (mg.k === 2 && fxNow && P.ground && W.get(Math.floor(P.x), Math.floor(P.y - 0.5), Math.floor(P.z)) === B.WATER) G.FX.pop(P.x, P.y + 0.05, P.z, 0xbfefff, 5, 1.1);
      if (fxNow) magicFx(mg.k, P.x, P.y, P.z, P.yaw, !P.ground, Math.hypot(P.x - (magicTick.px ?? P.x), P.z - (magicTick.pz ?? P.z)) > 0.01);
    } else badge.hidden = true;
    magicTick.px = P.x; magicTick.pz = P.z;
    // 형제의 마법 (몸 크기·반짝이)
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w]; if (!p.mesh) continue;
      const m = peerMg[w];
      if (m) { m.t -= dt; if (m.t <= 0 || !p.online) { delete peerMg[w]; } }
      const want = peerMg[w] ? SCALE[peerMg[w].k] : 1, cur = p.mesh.scale.x;
      if (Math.abs(cur - want) > 0.005) p.mesh.scale.setScalar(cur + (want - cur) * Math.min(1, dt * 6));
      if (peerMg[w] && fxNow && p.mesh.visible) {
        const m2 = peerMg[w], mv = Math.hypot(p.x - (m2.px ?? p.x), p.z - (m2.pz ?? p.z)) > 0.01; m2.px = p.x; m2.pz = p.z;
        if (m2.k === 2) G.FX.pop(p.x, p.y + 0.05, p.z, 0xbfefff, 3, 0.9);
        else magicFx(m2.k, p.x, p.y, p.z, (p.yaw || 0), false, mv);
      }
    }
    // 냄비에서 멀어지면 창 닫기
    if (potAt && (Math.hypot(P.x - potAt.x - 0.5, P.z - potAt.z - 0.5) > 7 || W.get(potAt.x, potAt.y, potAt.z) !== B.POT)) closeCook();
    if (quiz && Math.hypot(P.x - quiz.t.x - 0.5, P.z - quiz.t.z - 0.5) > 8) closeQuiz();
  }
  $('cookBox').addEventListener('pointerdown', e => e.stopPropagation());
  $('cookBox').addEventListener('click', e => {
    e.stopPropagation();
    const a = e.target.closest('[data-eat]'); if (a) { eatDish(+a.dataset.eat); return; }
    const g = e.target.closest('[data-give]'); if (g) giveDish(+g.dataset.give);
  });
  $('cookClose').addEventListener('click', e => { e.stopPropagation(); closeCook(); });

  // 바라보는 블록이 수수께끼 문·냄비면 (fun.js 의 [놓기]·아래 단추에서 불러요)
  Br.useBlock = function (t, v) {
    if (!mode || mode === 'war') return false;
    if (v === B.QUIZ) { if (W.isOpenSecret(t.x, t.y, t.z)) return true; startQuiz(t); return true; }
    if (v === B.POT) { openCook(t); return true; }
    return false;
  };

  // ======================= ⭐ 칭찬 스티커 (왕국) =======================
  const STK = [['🏆', '최고!', '#f2b630'], ['✨', '멋져!', '#3fb8e0'], ['🌸', '예뻐!', '#ff6fa8']];
  let sk = null, skOut = [], skOutT = 6, skCd = 0, skAim = null, skAimT = 0, skFresh = {};
  const bkey = b => b.t + ':' + b.x + ':' + b.z;
  const skKey = () => 'jc-stk-' + who;
  function skLoad() {
    const d = ls.get(skKey()) || {};
    sk = { got: d.got || {}, nos: d.nos || {}, seen: d.seen || {} };
    skOut = (ls.get(skKey() + '-out') || []).filter(o => Date.now() - o.ts < 7 * 864e5);
  }
  const skSave = () => { ls.set(skKey(), sk); ls.set(skKey() + '-out', skOut); };
  Br.mySk = function () {
    if (mode !== 'kingdom' || !sk) return null;
    const g = {}; for (const k in sk.got) g[k] = sk.got[k].s;
    return { g, n: Object.assign({}, sk.nos) };
  };
  const pubSk = () => { if (skOut.length && mode === 'kingdom') G.Net.pub('stk/' + who, { from: who, to: other(), list: skOut.slice(-10) }, true); };
  const myBld = k => G.City.blds.find(b => bkey(b) === k);
  function onStk(d) {
    if (!d || mode !== 'kingdom' || !sk || d.from === who || d.to !== who || !Array.isArray(d.list)) return;
    let got = null, changed = false;
    for (const o of d.list) {
      if (!o || typeof o.id !== 'string' || sk.seen[o.id]) continue;
      sk.seen[o.id] = 1; changed = true;
      const k = String(o.b || ''), s = Math.max(0, Math.min(2, o.s | 0));
      if (sk.nos[k] || !myBld(k)) continue;
      sk.got[k] = { s, from: d.from, id: o.id }; got = { k, s };
    }
    const ids = Object.keys(sk.seen); if (ids.length > 200) for (const id of ids.slice(0, ids.length - 200)) delete sk.seen[id];
    if (changed) skSave();
    if (got) {
      G.Net.dirty(); snd('stk');
      const b = myBld(got.k), dn = b && G.DEFS[b.t] ? G.DEFS[b.t].n : '건물';
      G.toast(`${STK[got.s][0]} ${name(d.from)}가 내 ${dn}에 '${STK[got.s][1]}' 스티커를 붙였어요!`);
    }
  }
  function peerBldAt(x, y, z) {
    const p = G.Net.peers[other()]; if (!p) return null;
    for (const b of p.blds) { const D = G.DEFS[b.t]; if (D && x >= b.x && x < b.x + D.w && z >= b.z && z < b.z + D.d && y >= (b.y ?? 0) - 1 && y <= (b.y ?? 0) + D.h + 3) return b; }
    return null;
  }
  function myBldAt(x, y, z) {
    for (const b of G.City.blds) { const D = G.DEFS[b.t]; if (D && x >= b.x && x < b.x + D.w && z >= b.z && z < b.z + D.d && y >= (b.y ?? 0) - 1 && y <= (b.y ?? 0) + D.h + 3) return b; }
    return null;
  }
  const peerHas = k => { const p = G.Net.peers[other()]; return !!(p && p.sk && p.sk.g && p.sk.g[k] != null) || !!(skFresh[k] && time - skFresh[k].t < 20); };
  const peerNo = k => { const p = G.Net.peers[other()]; return !!(p && p.sk && p.sk.n && p.sk.n[k]); };
  function skBtnTick(dt, o) {
    skCd = Math.max(0, skCd - dt);
    const btn = $('bStk');
    if (mode !== 'kingdom' || o.cityView || !$('bUse').hidden || !$('bFish').hidden || !$('ctx').hidden) { btn.hidden = true; skAim = null; $('stkPick').hidden = true; return; }
    skAimT -= dt;
    if (skAimT <= 0) {
      skAimT = 0.2; skAim = null;
      const dv = new THREE.Vector3(); G.cam.getWorldDirection(dv);
      const h = W.raycast(P.eye(), dv, 14);
      if (h) {
        const pb = peerBldAt(h.x, h.y, h.z);
        if (pb) skAim = { mine: false, b: pb, k: bkey(pb) };
        else { const mb = myBldAt(h.x, h.y, h.z); if (mb && (sk.got[bkey(mb)] || sk.nos[bkey(mb)])) skAim = { mine: true, b: mb, k: bkey(mb) }; }
      }
    }
    let text = '';
    if (skAim) text = skAim.mine ? (sk.got[skAim.k] ? '🙈 스티커 떼기' : '🙆 스티커 받기 켜기') : (peerHas(skAim.k) ? '' : '⭐ 칭찬');
    if (!text) { btn.hidden = true; if (!skAim || skAim.mine) $('stkPick').hidden = true; return; }
    if (btn.dataset.t !== text) { btn.textContent = text; btn.dataset.t = text; }
    btn.hidden = false;
  }
  function skPress() {
    if (!skAim) return;
    const k = skAim.k, D = G.DEFS[skAim.b.t], dn = D ? D.n : '건물';
    if (skAim.mine) {
      if (sk.got[k]) { delete sk.got[k]; sk.nos[k] = 1; skSave(); G.Net.dirty(); G.toast(`🙈 ${dn} 스티커를 뗐어요. 이제 이 건물엔 스티커가 안 붙어요 (다시 켤 수 있어요)`); }
      else { delete sk.nos[k]; skSave(); G.Net.dirty(); G.toast(`🙆 ${dn}에 다시 칭찬 스티커를 받을 수 있어요`); }
      skAimT = 0; return;
    }
    if (peerNo(k)) { G.toast(`${name(other())}가 이 ${dn}은 스티커 없이 두고 싶대요. 다른 건물을 칭찬해 봐요!`); return; }
    const pk = $('stkPick'); pk.hidden = !pk.hidden; if (!pk.hidden) noLock();
  }
  function stick(s) {
    $('stkPick').hidden = true;
    if (!skAim || skAim.mine) return;
    if (skCd > 0) { G.toastOnce('stkcd', '⭐ ' + Math.ceil(skCd) + '초 뒤에 또 붙일 수 있어요', 1); return; }
    if (G.Net.off) { G.toast('여기서는 함께하기가 안 돼서 스티커를 보낼 수 없어요'); return; }
    const k = skAim.k, b = skAim.b, D = G.DEFS[b.t];
    skCd = 10;
    const o = { id: who + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), b: k, s, ts: Date.now() };
    skOut.push(o); skOut = skOut.slice(-10); skSave(); pubSk(); skOutT = 45;
    skFresh[k] = { s, t: time };
    snd('stk');
    if (D) G.FX.pop(b.x + D.w / 2, (b.y ?? W.ground(b.x, b.z)) + D.h + 2.8, b.z + D.d / 2, 0xffd84d, 22, 3);
    const on = G.Net.peerOnline(other());
    G.toast(`${STK[s][0]} ${name(other())}의 ${D ? D.n : '건물'}에 '${STK[s][1]}' 스티커를 붙였어요!` + (on ? '' : ` (${name(other())}가 들어오면 보여요)`));
  }
  $('bStk').addEventListener('click', e => { e.stopPropagation(); skPress(); });
  $('stkPick').innerHTML = STK.map(([e, n], i) => `<button data-s="${i}"><span>${e}</span>${n}</button>`).join('');
  $('stkPick').addEventListener('pointerdown', e => e.stopPropagation());
  $('stkPick').addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-s]'); if (b) stick(+b.dataset.s); });

  // 건물 위 스티커 그림
  const skTex = {}, skSprites = new Map(); let skDrawT = 0;
  function skTexture(s) {
    if (skTex[s]) return skTex[s];
    const c = document.createElement('canvas'); c.width = 256; c.height = 112; const g = c.getContext('2d');
    g.fillStyle = '#fff8ec'; g.strokeStyle = STK[s][2]; g.lineWidth = 10;
    g.beginPath(); g.roundRect ? g.roundRect(8, 8, 240, 96, 44) : g.rect(8, 8, 240, 96); g.fill(); g.stroke();
    g.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(STK[s][0], 66, 58);
    g.font = '44px Jua, sans-serif'; g.fillStyle = '#3b2414'; g.fillText(STK[s][1], 166, 58);
    return (skTex[s] = new THREE.CanvasTexture(c));
  }
  function skDraw(dt) {
    skDrawT -= dt;
    if (skDrawT <= 0) {
      skDrawT = 0.5;
      const want = new Map();
      if (mode === 'kingdom' && sk) {
        for (const k in sk.got) { const b = myBld(k); if (b) want.set('m:' + k, { b, s: sk.got[k].s }); }
        const p = G.Net.peers[other()];
        if (p) for (const b of p.blds) {
          const k = bkey(b); let s = p.sk && p.sk.g && p.sk.g[k] != null ? p.sk.g[k] | 0 : null;
          if (s == null && skFresh[k] && time - skFresh[k].t < 20 && !peerNo(k)) s = skFresh[k].s;
          if (s != null) want.set('p:' + k, { b, s: Math.max(0, Math.min(2, s)) });
        }
      }
      for (const [k, sp] of skSprites) if (!want.has(k) || want.get(k).s !== sp.userData.s) { G.scene.remove(sp); sp.material.dispose(); skSprites.delete(k); }
      for (const [k, v] of want) {
        if (skSprites.has(k)) continue;
        const D = G.DEFS[v.b.t]; if (!D) continue;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: skTexture(v.s), fog: false, transparent: true }));
        const by = v.b.y ?? W.ground(v.b.x + (D.w >> 1), v.b.z + (D.d >> 1)) + 1;
        sp.position.set(v.b.x + D.w / 2, by + D.h + 2.8, v.b.z + D.d / 2); sp.scale.set(3.4, 3.4 * 112 / 256, 1);
        sp.userData = { s: v.s, y0: sp.position.y, ph: Math.random() * 6 }; sp.renderOrder = 6;
        G.scene.add(sp); skSprites.set(k, sp);
      }
    }
    for (const sp of skSprites.values()) sp.position.y = sp.userData.y0 + Math.sin(time * 2 + sp.userData.ph) * 0.12;
  }
  function skClear() { for (const sp of skSprites.values()) { G.scene.remove(sp); sp.material.dispose(); } skSprites.clear(); }

  // 선물 창 맨 위 한 줄: 맞힌 문제 · 받은 칭찬
  Br.dexHtml = function () {
    if (!mode || mode === 'war') return '';
    const n = mode === 'kingdom' && sk ? Object.keys(sk.got).length : 0;
    return `<p class="gh">🧮 맞힌 문제 <b class="qn">${solved}</b>개` + (mode === 'kingdom' ? ` · ⭐ 받은 칭찬 <b class="qn">${n}</b>장` : '') + '</p>';
  };

  // ======================= 시작 · 매 프레임 =======================
  Br.init = function (w, m) {
    who = w; mode = m;
    closeQuiz(); closeCook(); endMagic(true); qOpen.clear(); skClear();
    $('stkPick').hidden = true; $('bStk').hidden = true;
    lv = Math.max(0, Math.min(2, ls.get('jc-quizlv-' + w) | 0)); solved = ls.get('jc-quiz-' + w) | 0;
    if (m === 'kingdom') skLoad(); else sk = null;
  };
  Br.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode === 'war') return;
    quizTick(dt);
    magicTick(dt);
    skBtnTick(dt, o);
    skDraw(dt);
    if (mode === 'kingdom') { skOutT -= dt; if (skOutT <= 0) { skOutT = 45; pubSk(); } }
  };
  Br._dbg = () => ({ lv, solved, quiz: quiz && quiz.q, qOpen: qOpen.size, mg, peerMg, sk, skOut, skAim: skAim && { mine: skAim.mine, k: skAim.k }, sprites: skSprites.size });
  Br._q = makeQ;

  G.Net.on('qz/', 'qz/+', d => onQuiz(d));
  G.Net.on('mg/', 'mg/+', d => onMagic(d));
  G.Net.on('stk/', 'stk/+', d => onStk(d));
})(window.G);
