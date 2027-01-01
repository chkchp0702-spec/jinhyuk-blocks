// J-City — 창조 세상 모험 (12/26): ⭐ 모험 임무와 레벨 · 🎁 유적 보물 상자 12개 · ✨ 별 조각 · 🗺 지도와 나침반
//   임무를 깨면 별(경험치)을 받고 레벨이 올라 새 탈것이 열려요(배 2 · 글라이더 3 · 번개 경주차 5 · 아기 용 8 — ride.js 가 G.Quest.unlocked 로 물어봐요).
//   유적(lands.js 의 W.SITES)에 가까이 가면 '발견!', 보물 상자 앞에서 [🎁 열기]. 별 조각은 세상 곳곳에 떠 있고 지나가면 모여요(매일 '오늘의 별' 6개가 새로 떠요).
//   기록은 사람마다 따로 'jc-adv-<누구>' 에 저장해요(세상 저장 jcity_w2 는 그대로). 형제에겐 "보물 찾았어요/레벨 올랐어요" 알림만 보내요(신호 'adv').
//   모두 블록이 아닌 장식·화면이라 세상 저장·블록 번호와 상관없어요. 그리기 호출: 보물 상자 1 · 빛기둥 1 · 별 조각 1.
window.G = window.G || {};
(function (G) {
  const Q = G.Quest = {};
  const LV = [0, 30, 80, 150, 250, 370, 520, 700, 900, 1150, 1450, 1800];
  const TITLE = ['새싹 탐험가', '꼬마 탐험가', '씩씩한 탐험가', '용감한 탐험가', '번개 탐험가', '별빛 탐험가', '하늘 탐험가', '용의 친구', '보물 사냥꾼', '세상 끝 탐험가', '전설의 탐험가', '전설의 탐험 대장'];
  const UNLOCK = { car: 1, boat: 2, glider: 3, racer: 5, dragon: 8 }, GIFT = { 2: '🛶 배', 3: '🪂 글라이더', 5: '🏎 번개 경주차', 8: '🐉 아기 용' };
  const TREASURE = { pillar: '👑 옛 임금님 왕관', tree: '🍯 황금 꿀단지', tower: '🔭 별 보는 망원경', cave: '💎 무지개 수정', isle: '🐚 노래하는 소라', ship: '🧭 선장님 나침반', sky: '🪽 구름 날개', pyramid: '🏺 황금 항아리', head: '🗝 돌 열쇠', volcano: '🔥 꺼지지 않는 불씨', maze: '🌹 황금 장미', arch: '🌈 무지개 조각' };
  // 임무: ev 종류 — place·dig·ride(k: 탈것)·far(가운데에서 n칸)·site(유적 발견)·chest(보물)·shard(별 조각 모은 수)·night·bio(풍경)·sky(하늘섬)·peer(형제 만나기)·allchest
  const QUESTS = [
    { id: 'a1', t: '🧱 블록 10개 놓기', ev: 'place', n: 10, xp: 15 },
    { id: 'a2', t: '🚗 자동차 타고 100칸 달리기', ev: 'ride', k: 'car', n: 100, xp: 15, tip: '오른쪽 위 🚗 단추!' },
    { id: 'a3', t: '🧭 풀밭 밖 새 땅 밟아 보기', ev: 'far', n: 118, xp: 20, tip: '아무 쪽으로나 쭉 가 봐요' },
    { id: 'a4', t: '🏛 돌기둥 유적 찾기', ev: 'site', k: 'pillar', xp: 20 },
    { id: 'a5', t: '🎁 돌기둥 유적 보물 상자 열기', ev: 'chest', k: 'pillar', xp: 15 },
    { id: 'a6', t: '✨ 별 조각 3개 모으기', ev: 'shard', n: 3, xp: 20, tip: '반짝이는 노란 별을 지나가요' },
    { id: 'a7', t: '🛶 배 타고 150칸 가기', ev: 'ride', k: 'boat', n: 150, xp: 25, need: 'boat' },
    { id: 'a8', t: '🌙 밤으로 바꿔 보기', ev: 'night', n: 1, xp: 10, tip: '왼쪽 위 ☀️ 단추를 눌러요' },
    { id: 'a9', t: '🌈 무지개 다리 찾기', ev: 'site', k: 'arch', xp: 25 },
    { id: 'a10', t: '🪂 글라이더로 200칸 날기', ev: 'ride', k: 'glider', n: 200, xp: 25, need: 'glider' },
    { id: 'a11', t: '🏜 모래 사막 가 보기', ev: 'bio', k: 3, xp: 20, tip: '남쪽(지도 아래쪽)이에요' },
    { id: 'a12', t: '🔺 피라미드 속 보물 찾기', ev: 'chest', k: 'pyramid', xp: 30 },
    { id: 'a13', t: '🧱 블록 50개 놓기', ev: 'place', n: 50, xp: 20 },
    { id: 'a14', t: '🏝 호수 섬 보물 찾기', ev: 'chest', k: 'isle', xp: 30 },
    { id: 'a15', t: '✨ 별 조각 10개 모으기', ev: 'shard', n: 10, xp: 30 },
    { id: 'a16', t: '🌳 거인 나무 위 보물 찾기', ev: 'chest', k: 'tree', xp: 30 },
    { id: 'a17', t: '☁️ 하늘섬에 올라가기', ev: 'sky', n: 1, xp: 35, tip: '글라이더나 대포, 블록 계단으로!' },
    { id: 'a18', t: '🗼 무너진 탑 보물 찾기', ev: 'chest', k: 'tower', xp: 30 },
    { id: 'a19', t: '🏎 번개 경주차로 500칸 달리기', ev: 'ride', k: 'racer', n: 500, xp: 30, need: 'racer' },
    { id: 'a20', t: '⛵ 난파선 보물 찾기', ev: 'chest', k: 'ship', xp: 35 },
    { id: 'a21', t: '💎 수정 동굴 보물 찾기', ev: 'chest', k: 'cave', xp: 35 },
    { id: 'a22', t: '🗿 돌 얼굴 보물 찾기', ev: 'chest', k: 'head', xp: 35 },
    { id: 'a23', t: '🤝 형제랑 만나서 같이 있기', ev: 'peer', n: 1, xp: 30, tip: '둘이 같이 들어와서 가까이 가요' },
    { id: 'a24', t: '🌀 미로 정원 보물 찾기', ev: 'chest', k: 'maze', xp: 45 },
    { id: 'a25', t: '☁️ 하늘 신전 보물 찾기', ev: 'chest', k: 'sky', xp: 45 },
    { id: 'a26', t: '🌋 꼬마 화산 보물 찾기', ev: 'chest', k: 'volcano', xp: 45 },
    { id: 'a27', t: '✨ 별 조각 25개 모으기', ev: 'shard', n: 25, xp: 50 },
    { id: 'a28', t: '🐉 아기 용 타고 800칸 날기', ev: 'ride', k: 'dragon', n: 800, xp: 40, need: 'dragon' },
    { id: 'a29', t: '🏆 보물 12개 모두 모으기', ev: 'allchest', n: 12, xp: 100 }
  ];
  const DAILY = [{ id: 'd1', t: '🧱 오늘의 임무: 블록 40개 놓기', ev: 'place', n: 40, xp: 15 }, { id: 'd2', t: '🚗 오늘의 임무: 탈것 타고 400칸', ev: 'ride', n: 400, xp: 15 }, { id: 'd3', t: '✨ 오늘의 임무: 오늘의 별 3개', ev: 'dstar', n: 3, xp: 20 }];
  let who = '', on = false, st = null, saveT = 0, K, scene, chest, beam, gems, uOpen = { value: 0 }, near = null, openT = 0, scanT = 0, hudT = 0, chkT = 0, shards = [], vis = [], els = {}, mapCv = null, mapT = 0, upQ = [], upT = 0;
  const W = () => G.W, P = () => G.P, day = () => Math.floor((Date.now() + 9 * 3600e3) / 86400e3); // 한국 시간 날짜
  const other = () => (who === 'jh' ? 'jy' : 'jh');
  const fresh = () => ({ xp: 0, p: {}, done: {}, tr: {}, seen: {}, sh: {}, d: day(), dp: {}, dd: {}, ds: {} });
  function load() { st = fresh(); try { const s = JSON.parse(localStorage.getItem('jc-adv-' + who) || 'null'); if (s && typeof s === 'object') Object.assign(st, s); } catch (e) { } for (const k of ['p', 'done', 'tr', 'seen', 'sh', 'dp', 'dd', 'ds']) if (!st[k] || typeof st[k] !== 'object') st[k] = {}; st.xp = +st.xp || 0; roll(); }
  function roll() { if (st.d !== day()) { st.d = day(); st.dp = {}; st.dd = {}; st.ds = {}; shards = []; scanT = 0; } }
  const save = () => { saveT = 1.5; };
  const flush = () => { try { localStorage.setItem('jc-adv-' + who, JSON.stringify(st)); } catch (e) { } };
  Q.lv = () => { if (!st) return 1; let l = 0; while (l < LV.length && st.xp >= LV[l]) l++; if (l >= LV.length) l = LV.length + Math.floor((st.xp - LV[LV.length - 1]) / 400); return Math.max(1, l); };
  const lvBase = l => (l <= LV.length ? LV[l - 1] : LV[LV.length - 1] + (l - LV.length) * 400), lvNext = l => (l < LV.length ? LV[l] : LV[LV.length - 1] + (l - LV.length + 1) * 400);
  Q.gain = xp => { if (on && st && xp > 0) gain(xp); }; // 🎈 열기구 착륙(balloon.js)처럼 다른 놀이가 주는 ⭐
  Q.unlocked = k => !on || !st ? true : Q.lv() >= (UNLOCK[k] || 1);
  const nShard = () => Object.keys(st.sh).length, nChest = () => Object.keys(st.tr).length;
  const title = l => TITLE[Math.min(TITLE.length - 1, l - 1)];

  // ---------- 임무 ----------
  function active() { const a = []; for (const q of QUESTS) { if (st.done[q.id]) continue; if (q.need && !Q.unlocked(q.need)) continue; a.push(q); if (a.length >= 3) break; } if (a.length < 3) for (const q of DAILY) { if (!st.dd[q.id]) a.push(q); if (a.length >= 3) break; } return a; }
  const isD = q => q.id[0] === 'd';
  const prog = q => { if (q.ev === 'shard') return Math.min(q.n, nShard()); if (q.ev === 'allchest') return nChest(); if (q.ev === 'dstar') return Math.min(q.n, Object.keys(st.ds).length); return Math.min(q.n || 1, (isD(q) ? st.dp[q.id] : st.p[q.id]) || 0); };
  function gain(xp, why) {
    const l0 = Q.lv(); st.xp += xp; const l1 = Q.lv(); save(); hud(true);
    if (l1 > l0) { for (let l = l0 + 1; l <= l1; l++) upQ.push({ lv: l, gift: GIFT[l] }); if (G.Net && !G.Net.off && G.Net.started) G.Net.pub('adv/' + who, { from: who, k: 'lv', v: l1 }, false); }
  }
  function finish(q) {
    if (isD(q)) st.dd[q.id] = 1; else st.done[q.id] = 1;
    G.Snd && G.Snd.yay && G.Snd.yay(); banner('✅ 임무 완료!', q.t + '  ⭐+' + q.xp); gain(q.xp);
    const p = P(); G.FX && G.FX.sparkle && G.FX.sparkle(p.x - 1.5, p.y, p.z - 1.5, 3, 3);
  }
  function bump(q, n, set) { const o = isD(q) ? st.dp : st.p, v = set ? Math.max(o[q.id] || 0, n) : (o[q.id] || 0) + n; if (v === o[q.id]) return; o[q.id] = v; save(); if (v >= (q.n || 1)) finish(q); else hud(); }
  // 다른 파일이 알려 주는 일: place·dig(game.js) · ride(ride.js: 칸수, 탈것 이름) · night(game.js)
  Q.ev = function (name, n, arg) {
    if (!on || !st) return; n = n || 1;
    for (const q of active()) {
      if (q.ev !== name) continue;
      if (name === 'ride' && q.k && q.k !== arg) continue;
      if ((name === 'site' || name === 'chest' || name === 'bio') && q.k !== arg) continue;
      bump(q, n);
    }
  };
  function recheck() { // 이미 해 둔 것(발견·보물·별)을 임무가 바로 알아채게
    for (const q of active()) {
      if (q.ev === 'site' && st.seen[q.k]) bump(q, 1, true);
      else if (q.ev === 'chest' && st.tr[q.k]) bump(q, 1, true);
      else if ((q.ev === 'shard' || q.ev === 'allchest' || q.ev === 'dstar') && prog(q) >= q.n) finish(q);
    }
  }

  // ---------- 화면 ----------
  const CSS = `
#advBar,#bTime{pointer-events:auto;font-family:inherit}
#advRow{display:flex;gap:5px;align-items:center}
#advBar{display:flex;align-items:center;gap:6px;border:0;border-radius:11px;background:linear-gradient(180deg,#3d2a66,#2a1c4a);color:#fff;padding:3px 9px 3px 4px;font-size:13px;box-shadow:0 3px 0 rgba(0,0,0,.28),inset 0 0 0 1.5px rgba(255,255,255,.18);max-width:100%;text-align:left}
#advBar b{font-weight:400;background:linear-gradient(180deg,#ffd84a,#ff9f1c);color:#4a2a00;border-radius:9px;padding:1px 7px;white-space:nowrap}
#advBar .xp{width:38px;height:7px;border-radius:4px;background:rgba(255,255,255,.2);overflow:hidden;flex:none}#advBar .xp s{display:block;height:100%;background:linear-gradient(90deg,#7af0ff,#b48aff);width:0;transition:width .5s}
#advTxt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#advArrow[hidden]{display:none!important}#advArrow{display:inline-block;font-style:normal;color:#ffd84a;transition:transform .15s;flex:none}#advDist{color:#ffe9a8;white-space:nowrap;flex:none}
#bTime{border:0;border-radius:11px;height:26px;min-width:34px;font-size:15px;background:linear-gradient(180deg,#6ec6ff,#3a8fe0);box-shadow:0 3px 0 rgba(0,0,0,.28),inset 0 0 0 1.5px rgba(255,255,255,.3);flex:none}
#bTime[data-m="1"]{background:linear-gradient(180deg,#ffb36b,#e0603a)}#bTime[data-m="2"]{background:linear-gradient(180deg,#3a3f8a,#161a44)}
body:not([data-mode=creative]) :is(#advRow,#advBox,#bChest,#advUp){display:none!important}body.city #bChest{display:none!important}
#bChest{position:fixed;left:50%;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 118px);transform:translateX(-50%);z-index:21;border:0;border-radius:14px;height:46px;padding:0 20px;font-size:18px;color:#4a2a00;background:linear-gradient(180deg,#ffe27a,#ffb02a);box-shadow:0 4px 0 #b8741a,0 0 0 3px rgba(255,255,255,.6);animation:advPulse 1s infinite}
#bChest[hidden]{display:none}@keyframes advPulse{50%{transform:translateX(-50%) scale(1.07)}}
#advUp{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%) scale(.6);z-index:60;pointer-events:none;opacity:0;text-align:center;transition:opacity .25s,transform .35s cubic-bezier(.2,1.6,.4,1);background:linear-gradient(180deg,rgba(61,42,102,.95),rgba(30,18,58,.95));color:#fff;border-radius:20px;padding:12px 26px;box-shadow:0 0 0 3px #ffd84a,0 10px 30px rgba(0,0,0,.4);max-width:92vw}
#advUp.show{opacity:1;transform:translate(-50%,-50%) scale(1)}#advUp h3{margin:0;font-weight:400;font-size:24px;color:#ffd84a;text-shadow:0 2px 0 rgba(0,0,0,.35)}#advUp p{margin:4px 0 0;font-size:15px}
#advBox{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:55;width:min(640px,96vw);max-height:92vh;overflow:auto;background:#fff8ec;border-radius:18px;padding:12px;box-shadow:0 5px 0 #b9824a,0 14px 40px rgba(0,0,0,.4);color:#3b2414}
#advBox[hidden]{display:none}#advBox .hd{display:flex;align-items:center;gap:8px;margin-bottom:6px}#advBox .hd h3{margin:0;font-weight:400;font-size:19px;flex:1}
#advClose{height:34px;border:2px solid #c9a27a;border-radius:9px;background:transparent;padding:0 12px;font-family:inherit;font-size:14px}
#advBox .lvbar{height:14px;border-radius:7px;background:#ecd9bd;overflow:hidden;position:relative}#advBox .lvbar s{display:block;height:100%;background:linear-gradient(90deg,#7ad0ff,#a67aff)}#advBox .lvbar em{position:absolute;inset:0;text-align:center;font-style:normal;font-size:11px;line-height:14px;color:#3b2414}
#advBox .next{font-size:13px;margin:4px 0 8px;color:#7a5230}
#advCols{display:flex;gap:10px;flex-wrap:wrap}#advCols>div{flex:1 1 250px;min-width:0}
#advBox h4{margin:6px 0 4px;font-weight:400;font-size:14px;color:#8a4f1c}
.aq{background:#fff;border-radius:11px;padding:6px 9px;margin-bottom:5px;box-shadow:0 2px 0 #e5cfae;font-size:14px}.aq i{display:block;height:6px;border-radius:3px;background:#f0e2cc;margin-top:4px;overflow:hidden}.aq i s{display:block;height:100%;background:linear-gradient(90deg,#ffd84a,#ff9f1c)}.aq small{color:#9a7450;font-size:12px}.aq u{float:right;text-decoration:none;color:#c0781a}
#advTr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#advTr span{background:#fff;border-radius:9px;padding:4px 2px;text-align:center;font-size:11px;box-shadow:0 2px 0 #e5cfae;line-height:1.25}#advTr span b{display:block;font-size:20px;font-weight:400}#advTr span.no{opacity:.45}#advTr span.got{background:#fff3c4;box-shadow:0 2px 0 #e0b85a}
#advMap{width:100%;aspect-ratio:1;border-radius:11px;image-rendering:pixelated;box-shadow:0 2px 0 #e5cfae;background:#3a7bd5;display:block}
@media (orientation:landscape) and (max-height:520px){#advBar{font-size:11px;padding:2px 7px 2px 3px}#bTime{height:22px;font-size:13px;min-width:30px}#advBox{padding:8px}#bChest{bottom:calc(max(6px,env(safe-area-inset-bottom)) + 92px);height:40px;font-size:16px}#advUp h3{font-size:20px}}`;
  function dom() {
    if (els.bar) return;
    const sty = document.createElement('style'); sty.textContent = CSS; document.head.appendChild(sty);
    const row = document.createElement('div'); row.id = 'advRow';
    row.innerHTML = '<button id="bTime" aria-label="낮·노을·밤 바꾸기">☀️</button><button id="advBar"><b id="advLv">⭐1</b><i class="xp"><s id="advXp"></s></i><span id="advTxt"></span><em id="advArrow" hidden>⬆</em><span id="advDist"></span></button>';
    const top = document.getElementById('top'); top.insertBefore(row, document.getElementById('trHint'));
    const mk = (tag, id, html, hid) => { const e = document.createElement(tag); e.id = id; if (html) e.innerHTML = html; if (hid) e.hidden = true; document.body.appendChild(e); return e; };
    els = { row, bar: row.querySelector('#advBar'), time: row.querySelector('#bTime'), lv: row.querySelector('#advLv'), xp: row.querySelector('#advXp'), txt: row.querySelector('#advTxt'), arrow: row.querySelector('#advArrow'), dist: row.querySelector('#advDist'),
      chest: mk('button', 'bChest', '🎁 보물 상자 열기', true), up: mk('div', 'advUp', '<h3></h3><p></p>'), box: mk('div', 'advBox', '', true) };
    els.bar.addEventListener('click', e => { e.stopPropagation(); panel(true); });
    els.chest.addEventListener('click', e => { e.stopPropagation(); openChest(); });
    els.time.addEventListener('click', e => { e.stopPropagation(); if (!G.mood) return; const m = (G.mood() + 1) % 3; G.setMood(m); G.Snd && G.Snd.click && G.Snd.click(); els.time.textContent = ['☀️', '🌇', '🌙'][m]; els.time.dataset.m = m; G.toast(['☀️ 낮이 됐어요', '🌇 노을이 져요', '🌙 밤이 됐어요! 별과 불빛을 봐요'][m]); if (m === 2) Q.ev('night', 1); });
    for (const e of [els.box, els.chest]) for (const t of ['pointerdown', 'touchstart', 'mousedown']) e.addEventListener(t, ev => ev.stopPropagation(), { passive: true });
  }
  let bT = null;
  function banner(h, p, ms) { els.up.firstChild.textContent = h; els.up.lastChild.textContent = p || ''; els.up.classList.add('show'); clearTimeout(bT); bT = setTimeout(() => els.up.classList.remove('show'), ms || 2400); }
  function goal(q) { // 임무가 가리키는 곳 (나침반)
    const S = W().SITES || [], p = P();
    if (q.ev === 'site' || q.ev === 'chest') { const s = S.find(s => s.k === q.k); return s ? (q.ev === 'chest' && st.seen[q.k] ? { x: s.cx, z: s.cz } : { x: s.x, z: s.z }) : null; }
    if (q.ev === 'bio') return { x: 394, z: 560 };
    if (q.ev === 'sky') { let b = null, bd = 1e9; for (const i of G.Lands.isles) { const d = Math.hypot(i.x - p.x, i.z - p.z); if (d < bd) { bd = d; b = i; } } return b; }
    if (q.ev === 'shard' || q.ev === 'dstar') { let b = null, bd = 1e9; for (const s of shards) { if (got(s) || (q.ev === 'dstar' && !s.d)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; b = s; } } return b; }
    if (q.ev === 'allchest') { let b = null, bd = 1e9; for (const s of S) { if (st.tr[s.k]) continue; const d = Math.hypot(s.cx - p.x, s.cz - p.z); if (d < bd) { bd = d; b = { x: s.cx, z: s.cz }; } } return b; }
    return null;
  }
  let curQ = null, curG = null;
  function hud(force) {
    if (!on || !els.bar) return;
    const l = Q.lv(), a = active(); curQ = a[0] || null;
    els.lv.textContent = '⭐' + l; els.xp.style.width = Math.round((st.xp - lvBase(l)) / (lvNext(l) - lvBase(l)) * 100) + '%';
    if (curQ) { const n = curQ.n || 1; els.txt.textContent = curQ.t + (n > 1 ? ' ' + prog(curQ) + '/' + n : ''); curG = goal(curQ); } else { els.txt.textContent = '🎉 오늘 임무 끝! 내일 또 와요'; curG = null; }
    if (!els.box.hidden && force !== 2) panel();
  }
  function compass() {
    if (!curG) { if (!els.arrow.hidden) { els.arrow.hidden = true; els.dist.textContent = ''; } return; }
    const p = P(), dx = curG.x - p.x, dz = curG.z - p.z, d = Math.hypot(dx, dz), y = p.yaw || 0;
    const th = Math.atan2(dx * Math.cos(y) - dz * Math.sin(y), -dx * Math.sin(y) - dz * Math.cos(y));
    els.arrow.hidden = false; els.arrow.style.transform = 'rotate(' + th.toFixed(2) + 'rad)'; els.dist.textContent = d < 6 ? '여기!' : Math.round(d) + '칸';
  }
  function drawMap() {
    const w = W(), N = 192, sc = w.SX / N; if (!mapCv) { mapCv = document.createElement('canvas'); mapCv.width = mapCv.height = N; }
    const g = mapCv.getContext('2d'), im = g.createImageData(N, N), B = w.B;
    const COL = { [B.GRASS]: [104, 190, 72], [B.SAND]: [232, 212, 138], [B.STONE]: [150, 150, 156], [B.COBBLE]: [128, 128, 134], [B.WATER]: [66, 134, 222], [B.LEAF]: [52, 140, 52], [B.LOG]: [52, 140, 52], [B.DIRT]: [139, 100, 60] };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = Math.floor((i + 0.5) * sc), z = Math.floor((j + 0.5) * sc); let y = w.SY - 1, v = 0; while (y > 0 && !(v = w.get(x, y, z))) y--; const c = COL[v] || (w.isColor(v) ? [240, 120, 160] : [200, 170, 130]), k = v === B.WATER ? 1 : 0.62 + y / 34, o = (i + j * N) * 4; im.data[o] = Math.min(255, c[0] * k); im.data[o + 1] = Math.min(255, c[1] * k); im.data[o + 2] = Math.min(255, c[2] * k); im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  function paintMap(cv) {
    const w = W(), g = cv.getContext('2d'), N = cv.width, k = N / w.SX; g.imageSmoothingEnabled = false; g.drawImage(mapCv, 0, 0, N, N);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const s of w.SITES || []) { const x = s.x * k, y = s.z * k; g.font = '15px sans-serif'; if (st.seen[s.k]) { g.fillText(s.e, x, y); if (st.tr[s.k]) { g.font = '10px sans-serif'; g.fillText('✅', x + 8, y + 7); } } else { g.fillStyle = 'rgba(40,24,10,.75)'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#ffd84a'; g.font = '11px sans-serif'; g.fillText('?', x, y + 1); } }
    const dot = (x, z, c, yaw) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x * k, z * k, 6, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x * k, z * k, 4.2, 0, 7); g.fill(); if (yaw !== undefined) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x * k, z * k); g.lineTo(x * k - Math.sin(yaw) * 11, z * k - Math.cos(yaw) * 11); g.stroke(); } };
    const o = G.Net && G.Net.peers[other()]; if (o && o.online) dot(o.x, o.z, other() === 'jy' ? '#e0508f' : '#2f6fd6');
    dot(P().x, P().z, who === 'jy' ? '#e0508f' : '#2f6fd6', P().yaw || 0);
  }
  function panel(open) {
    if (open) { els.box.hidden = false; if (!mapCv || performance.now() - mapT > 60000) { drawMap(); mapT = performance.now(); } }
    if (els.box.hidden) return;
    const l = Q.lv(), b0 = lvBase(l), b1 = lvNext(l), a = active(), S = W().SITES || [];
    const ng = Object.keys(GIFT).map(Number).find(n => n > l);
    const qh = a.map(q => { const n = q.n || 1, v = prog(q); return `<div class="aq"><u>⭐+${q.xp}</u>${q.t}${n > 1 ? ` <small>${v}/${n}</small>` : ''}${q.tip ? `<br><small>💡 ${q.tip}</small>` : ''}<i><s style="width:${Math.round(v / n * 100)}%"></s></i></div>`; }).join('') || '<div class="aq">🎉 오늘 임무를 다 했어요! 내일 새 임무가 와요</div>';
    const th = S.map(s => `<span class="${st.tr[s.k] ? 'got' : st.seen[s.k] ? '' : 'no'}"><b>${st.tr[s.k] ? TREASURE[s.k].split(' ')[0] : st.seen[s.k] ? s.e : '❔'}</b>${st.tr[s.k] ? TREASURE[s.k].split(' ').slice(1).join(' ') : st.seen[s.k] ? s.n : '???'}</span>`).join('');
    els.box.innerHTML = `<div class="hd"><h3>⭐ 레벨 ${l} · ${title(l)}</h3><button id="advClose">닫기</button></div>
<div class="lvbar"><s style="width:${Math.round((st.xp - b0) / (b1 - b0) * 100)}%"></s><em>별 ${st.xp - b0} / ${b1 - b0}</em></div>
<div class="next">${ng ? `🎁 레벨 ${ng}이 되면 ${GIFT[ng]}${ng === 8 ? '을' : '가'} 열려요!` : '🏆 탈것을 모두 열었어요!'}</div>
<div id="advCols"><div><h4>🧭 지금 임무</h4>${qh}<h4>🎁 보물 수첩 ${nChest()}/12 · ✨ 별 조각 ${nShard()}개</h4><div id="advTr">${th}</div></div>
<div><h4>🗺 지도 (❔ 는 아직 못 찾은 유적)</h4><canvas id="advMap" width="384" height="384"></canvas></div></div>`;
    els.box.querySelector('#advClose').addEventListener('click', e => { e.stopPropagation(); els.box.hidden = true; });
    paintMap(els.box.querySelector('#advMap'));
  }

  // ---------- 별 조각 ----------
  const got = s => (s.d ? st.ds[s.id] : st.sh[s.id]);
  function buildShards() {
    const w = W(), h = (a, b, c) => { let x = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967295; };
    shards = []; const C = w.SX / 2, okAt = (x, z) => { const d = Math.hypot(x - C, z - C), e = Math.min(x, z, w.SX - x, w.SZ - z); return d > 84 && e > 46; };
    for (let cz = 0; cz < 8; cz++) for (let cx = 0; cx < 8; cx++) { const x = cx * 96 + 12 + h(cx, 91, cz) * 72, z = cz * 96 + 12 + h(cx, 92, cz) * 72; if (okAt(x, z)) shards.push({ id: 's' + cx + '_' + cz, x: Math.floor(x) + 0.5, z: Math.floor(z) + 0.5 }); }
    (G.Lands.isles || []).forEach((i, n) => shards.push({ id: 'i' + n, x: i.x + 2, z: i.z - 2, y: i.y + 1.2 }));
    for (const s of w.SITES || []) shards.push({ id: 't' + s.k, x: s.x + 4.5, z: s.z - 3.5 });
    const d = day(); for (let n = 0; n < 6; n++) { for (let t = 0; t < 8; t++) { const x = 60 + h(d, 93 + t, n) * (w.SX - 120), z = 60 + h(d, 113 + t, n) * (w.SZ - 120); if (okAt(x, z)) { shards.push({ id: 'd' + n, d: 1, x: Math.floor(x) + 0.5, z: Math.floor(z) + 0.5 }); break; } } }
  }
  const sy = s => { if (s.y) return s.y; const w = W(), x = Math.floor(s.x), z = Math.floor(s.z), t = w.topSolid(x, z); return (w.get(x, w.SEA, z) === w.B.WATER && t < w.SEA ? w.SEA : t) + 2.1; };
  const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3();
  function tickShards(dt, o) {
    const p = P(); scanT -= dt;
    if (scanT <= 0) { scanT = 0.6; if (!shards.length) buildShards(); vis = []; for (const s of shards) { if (got(s)) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < 90) vis.push(s); } vis.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); vis.length = Math.min(vis.length, 10); for (const s of vis) s.yy = sy(s); }
    let n = 0;
    for (const s of vis) { if (got(s)) continue; const y = s.yy + Math.sin(o.time * 2 + s.x) * 0.25;
      if (Math.abs(s.x - p.x) < 1.5 && Math.abs(s.z - p.z) < 1.5 && Math.abs(y - (p.y + 1)) < 2.6) { take(s, y); continue; }
      EU.set(0, o.time * 1.8 + s.z, 0.3); QT.setFromEuler(EU); V3.set(s.x, y, s.z); SC.setScalar(s.d ? 1.25 : 1); M4.compose(V3, QT, SC); gems.setMatrixAt(n, M4); gems.setColorAt(n, s.d ? CD : CS); n++; }
    gems.count = n; gems.visible = n > 0 && !o.cityView; if (n) { gems.instanceMatrix.needsUpdate = true; if (gems.instanceColor) gems.instanceColor.needsUpdate = true; }
  }
  const CS = new THREE.Color(0xffe14a), CD = new THREE.Color(0x7af0ff);
  function take(s, y) {
    if (s.d) st.ds[s.id] = 1; else st.sh[s.id] = 1; save();
    G.Snd && G.Snd.note && (G.Snd.note(4, 0.5), setTimeout(() => G.Snd.note(6, 0.5), 90)); G.FX && G.FX.pop && G.FX.pop(s.x, y, s.z, s.d ? 0x7af0ff : 0xffe14a, 26, 4);
    G.toast((s.d ? '💠 오늘의 별' : '✨ 별 조각') + ' 발견! ⭐+3 (모두 ' + nShard() + '개)'); gain(3); recheck(); hud();
  }

  // ---------- 보물 상자 ----------
  function build3d() {
    K = G.Carnival.kit; const { bx, sph, cyl, merge, animLambert } = K, p = [], WD = 0x9a5a2a, GD = 0xffcf3a;
    p.push(bx(0.9, 0.5, 0.62, 0, 0.25, 0, WD), bx(0.94, 0.08, 0.66, 0, 0.06, 0, 0x6b3a1a), bx(0.1, 0.5, 0.64, -0.3, 0.25, 0, GD), bx(0.1, 0.5, 0.64, 0.3, 0.25, 0, GD), bx(0.94, 0.07, 0.66, 0, 0.5, 0, GD));
    for (let j = 0; j < 7; j++) p.push(cyl(0.09, 0.09, 0.03, (j % 4) * 0.2 - 0.3, 0.5 + (j % 3) * 0.03, (j % 2) * 0.18 - 0.09, GD, { aGl: 1.6, aIn: 1 }, 8));
    p.push(sph(0.09, 0.12, 0.56, 0.05, 1, 1, 1, 0xff4a7a, { aGl: 1.4, aIn: 1 }, 6, 4), sph(0.08, -0.18, 0.56, -0.08, 1, 1, 1, 0x4ad0ff, { aGl: 1.4, aIn: 1 }, 6, 4));
    const L = { aLid: 1 }; p.push(bx(0.9, 0.2, 0.62, 0, 0.62, 0, WD, L), bx(0.92, 0.1, 0.5, 0, 0.75, 0, 0xb06a32, L), bx(0.1, 0.24, 0.64, -0.3, 0.63, 0, GD, L), bx(0.1, 0.24, 0.64, 0.3, 0.63, 0, GD, L), bx(0.16, 0.2, 0.06, 0, 0.52, 0.32, GD, Object.assign({ aGl: 1 }, L)));
    for (let j = 0; j < 6; j++) p.push(sph(0.06, 0, 0, 0, 1, 1, 1, 0xfff4a0, { aSp: j + 1, aGl: 2.4 }, 4, 3));
    const m = animLambert('advchest', 'uniform float uOpen; attribute float aGl, aLid, aIn, aSp; varying float vGl;', 'vGl = aGl;', `
      if (aLid > 0.5) { float a = -uOpen * 1.9; vec2 q = transformed.yz - vec2(0.52, -0.31); transformed.yz = vec2(0.52, -0.31) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
      if (aIn > 0.5) transformed.y += uOpen * 0.06 - (1.0 - uOpen) * 0.08;
      if (aSp > 0.5) { float t = uTime * 1.6 + aSp * 1.05; transformed *= (1.0 - uOpen) * (0.6 + 0.4 * sin(uTime * 5.0 + aSp)); transformed += vec3(cos(t) * 0.8, 0.7 + sin(t * 1.7) * 0.3, sin(t) * 0.8); }
      transformed.y += (1.0 - uOpen) * abs(sin(uTime * 2.4)) * 0.05;`, ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.12 + uNight * 0.2 + min(vGl, 2.4) * 0.3);'], THREE.DoubleSide);
    const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { sh.uniforms.uOpen = uOpen; ob(sh); };
    chest = new THREE.Mesh(merge(p, ['aGl', 'aLid', 'aIn', 'aSp']), m); chest.frustumCulled = false; chest.visible = false; chest.scale.setScalar(1.25); scene.add(chest);
    const bg = new THREE.CylinderGeometry(0.55, 0.9, 46, 10, 1, true); bg.translate(0, 23, 0);
    beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.visible = false; beam.renderOrder = 3; scene.add(beam);
    const sg = new THREE.OctahedronGeometry(0.42); sg.scale(0.75, 1.15, 0.75);
    gems = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff }), 10); gems.frustumCulled = false; for (let j = 0; j < 10; j++) gems.setColorAt(j, CS); gems.count = 0; gems.visible = false; scene.add(gems);
  }
  function tickChest(dt, o) {
    const S = W().SITES || [], p = P(); let b = null, bd = 1e9, ub = null, ud = 1e9;
    for (const s of S) { const d = Math.hypot(s.cx - p.x, s.cz - p.z); if (d < bd) { bd = d; b = s; } if (!st.tr[s.k] && d < ud) { ud = d; ub = s; } }
    for (const s of S) if (!st.seen[s.k] && Math.hypot(s.x - p.x, s.z - p.z) < (s.k === 'sky' ? 13 : 20) && Math.abs(p.y - s.cy) < 14) { st.seen[s.k] = 1; save(); banner(s.e + ' ' + s.n + ' 발견!', '보물 상자가 어딘가에 있어요 ⭐+5', 2800); G.Snd && G.Snd.yay && G.Snd.yay(); gain(5); Q.ev('site', 1, s.k); recheck(); hud(); }
    const show = b && bd < 70 && !o.cityView;
    chest.visible = !!show; if (show) { chest.position.set(b.cx, b.cy, b.cz); const tg = st.tr[b.k] ? 1 : 0; uOpen.value += (tg - uOpen.value) * Math.min(1, dt * 6); chest.material.color.setScalar(Math.max(0.6, Math.min(1, o.L + 0.2))); }
    beam.visible = !!ub && ud < 170 && ud > 3 && !o.cityView; if (beam.visible) { beam.position.set(ub.cx, ub.cy, ub.cz); beam.material.opacity = (0.16 + 0.07 * Math.sin(o.time * 3)) * Math.min(1, ud / 12); beam.rotation.y = o.time * 0.5; }
    near = b && !st.tr[b.k] && bd < 2.8 && Math.abs(p.y - b.cy) < 3 ? b : null;
    const sh = !!near && !(G.Ride && G.Ride.riding && G.Ride.riding()) ; if (els.chest.hidden === sh) els.chest.hidden = !sh;
    if (near && G.Ride && G.Ride.riding && G.Ride.riding()) G.toastOnce && G.toastOnce('chestride', '🎁 보물 상자! 탈것에서 내리면 열 수 있어요', 4);
  }
  function openChest() {
    const s = near; if (!s || st.tr[s.k]) return; st.tr[s.k] = 1; save(); els.chest.hidden = true;
    G.Snd && G.Snd.yay && G.Snd.yay(); G.FX && G.FX.fireworks && G.FX.fireworks(s.cx, s.cy + 2, s.cz, 5); G.FX && G.FX.sparkle && G.FX.sparkle(s.cx - 1.5, s.cy, s.cz - 1.5, 3, 3);
    banner('🎁 ' + TREASURE[s.k] + '!', s.n + ' 보물을 찾았어요 ⭐+10 (' + nChest() + '/12)', 3400); gain(10); Q.ev('chest', 1, s.k); recheck(); hud();
    if (G.Net && !G.Net.off && G.Net.started) G.Net.pub('adv/' + who, { from: who, k: 'tr', s: s.k }, false);
  }

  // ---------- 시작·매 프레임 ----------
  Q.init = function (sc) { scene = sc; build3d(); };
  Q.start = function (w, m) { // 세계에 들어갈 때 (game.js)
    who = w; on = m === 'creative' && !!G.Lands; if (!on) return; dom(); load(); shards = []; scanT = 0; mapCv = null; hud(); recheck();
    G.toastOnce && setTimeout(() => { if (on && !st.done.a3) G.toast('🏞 풀밭 바깥에 새 땅이 생겼어요! 왼쪽 위 ⭐ 임무를 눌러 지도를 봐요'); }, 5000);
  };
  Q.update = function (dt, o) {
    if (!on || !st || !chest) { if (chest && chest.visible) chest.visible = beam.visible = gems.visible = false; return; }
    const p = P(); if (dt > 0) { tickShards(dt, o); tickChest(dt, o); }
    chkT -= dt; if (chkT <= 0) { chkT = 0.5; roll(); recheck(); const C = W().SX / 2, d = Math.hypot(p.x - C, p.z - C);
      for (const q of active()) {
        if (q.ev === 'far' && d >= q.n) bump(q, q.n, true);
        else if (q.ev === 'bio' && G.Lands.bioAt(p.x, p.z) === q.k) bump(q, 1, true);
        else if (q.ev === 'sky') { for (const i of G.Lands.isles) if (Math.hypot(i.x - p.x, i.z - p.z) < i.r + 1 && p.y >= i.y - 0.6 && p.y < i.y + 4 && p.ground) bump(q, 1, true); }
        else if (q.ev === 'peer') { const f = G.Net && G.Net.peers[other()]; if (f && f.online && Math.hypot(f.x - p.x, f.z - p.z) < 6) bump(q, 1, true); }
      } }
    hudT -= dt; if (hudT <= 0) { hudT = 0.12; compass(); if (curQ && (curQ.ev === 'shard' || curQ.ev === 'sky' || curQ.ev === 'dstar' || curQ.ev === 'allchest')) curG = goal(curQ); }
    if (upQ.length) { upT -= dt; if (upT <= 0) { const u = upQ.shift(); upT = 3.6; banner('🎉 레벨 ' + u.lv + '! ' + title(u.lv), u.gift ? u.gift + ' 탈것이 열렸어요! 🚗 단추를 눌러요' : '멋져요! 다음 레벨도 가 봐요', 3400); G.Snd && G.Snd.yay && G.Snd.yay(); G.FX && G.FX.fireworks && G.FX.fireworks(p.x, p.y + 2, p.z, 6); } }
    if (saveT > 0) { saveT -= dt || 0.016; if (saveT <= 0) flush(); }
  };
  addEventListener('pagehide', () => { if (on && st) flush(); });
  if (G.Net && G.Net.on) G.Net.on('adv/', 'adv/+', d => { if (!on || !d || d.from !== other()) return; const nm = G.Net.name(d.from); if (d.k === 'tr' && TREASURE[d.s]) G.toast('🎁 ' + nm + '가 ' + TREASURE[d.s] + ' 보물을 찾았어요!'); else if (d.k === 'lv') G.toast('🎉 ' + nm + '가 모험 레벨 ' + (d.v | 0) + '이 됐어요!'); });
  Q._m = () => ({ st, shards, vis, chest, beam, gems, near, active, flush, openChest, panel, els });
})(window.G);
