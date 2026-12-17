// J-City — 새 놀이 12/17 저녁: 🔍 동물 탐험 수첩 (J12/17-5) · 왕국·창조
// 세상을 돌아다니는 동물(토끼·거북이·고래·여우·백조·사슴·독수리·부엉이·게·오리·고양이·개구리·다람쥐·돌고래·비둘기)에
//   살금살금 다가가면 아래에 [🔍 관찰] → 수첩에 동물 스티커가 쏙 + 재미난 한 줄. 잡지 않고 보기만 해요.
//   도망가는 동물은 조금 멀리서도 돼요. 고래·돌고래·독수리는 멀리 있으니 바라보기만 하면 돼요.
// 수첩은 [도감] → 🐾 동물 수첩. 형제가 찾은 동물도 같은 수첩에 채워져요(둘이 합쳐 다 모으면 폭죽 한 번).
//   동물은 화면마다 따로 생겨서, 형제 알림은 "🌊 바다 쪽을 봐요" 처럼 '어디서' 힌트만 보내요(신호 'ani'·남겨 두는 'anis')
// 동물 자리는 각 장식 파일의 spots() 에서 물어봐요(frolic·hillside·meadow·grove·pals·cozy·critters·wonder.js)
window.G = window.G || {};
(function (G) {
  const P = G.P;
  const $ = id => document.getElementById(id);
  const Ex = G.Explore = {};
  let who = null, mode = null;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  // R: 관찰할 수 있는 거리(칸) · far: 멀리 있어서 '바라보기'만 하면 돼요
  const ANI = [
    { k: 'rabbit', e: '🐰', n: '토끼', at: '🌿 풀밭', R: 9, f: '토끼는 커다란 귀로 몸의 열을 식혀요. 다가가면 깡충 도망가니 살금살금!' },
    { k: 'deer', e: '🦌', n: '사슴', at: '🌿 풀밭', R: 11, f: '아기 사슴 등에는 하얀 점무늬가 있어서 풀숲에 숨기 좋아요' },
    { k: 'fox', e: '🦊', n: '여우', at: '🌲 숲', R: 9, f: '여우는 잘 때 복슬복슬 꼬리로 몸을 이불처럼 덮어요' },
    { k: 'squirrel', e: '🐿️', n: '다람쥐', at: '🌳 나무 아래', R: 9, f: '다람쥐는 도토리를 땅에 묻어 두었다가 겨울에 꺼내 먹어요' },
    { k: 'owl', e: '🦉', n: '부엉이', at: '🌙 밤 나뭇가지', R: 12, f: '부엉이는 고개를 빙글~ 거의 뒤까지 돌릴 수 있어요' },
    { k: 'turtle', e: '🐢', n: '거북이', at: '🪨 연못가 바위', R: 9, f: '거북이는 햇볕을 쬐며 몸을 따뜻하게 해요. 너무 가까이 가면 쏙 숨어요' },
    { k: 'frog', e: '🐸', n: '개구리', at: '🪷 연잎 위', R: 9, f: '개구리는 살갗으로도 숨을 쉬어요' },
    { k: 'swan', e: '🦢', n: '백조', at: '💧 연못', R: 16, f: '백조 두 마리가 마주 보면 목이 하트 모양이 돼요 💕' },
    { k: 'duck', e: '🦆', n: '오리', at: '💧 물가', R: 12, f: '아기 오리는 엄마 오리 뒤를 줄줄이 따라 헤엄쳐요' },
    { k: 'cat', e: '🐱', n: '고양이', at: '🏠 지붕 위', R: 10, f: '고양이는 하루의 반도 넘게 쿨쿨 잠을 자요' },
    { k: 'pigeon', e: '🕊️', n: '비둘기', at: '⛲ 분수 광장', R: 9, f: '비둘기는 아주 먼 곳에서도 집을 잘 찾아와요' },
    { k: 'crab', e: '🦀', n: '게', at: '🏖️ 바닷가 모래성', R: 9, f: '게는 앞이 아니라 옆으로 옆으로 걸어요' },
    { k: 'dolphin', e: '🐬', n: '돌고래', at: '🌊 바다', R: 45, far: 1, f: '돌고래는 휘파람 같은 소리로 친구를 불러요' },
    { k: 'whale', e: '🐋', n: '고래', at: '🌊 먼 바다', R: 60, far: 1, f: '고래는 숨을 쉬러 물 위로 올라와 푸우~ 물을 뿜어요' },
    { k: 'eagle', e: '🦅', n: '독수리', at: '☁️ 하늘 높이', R: 50, far: 1, f: '독수리는 아주 높은 하늘에서도 땅 위 작은 것까지 잘 봐요' }
  ];
  const byK = {}; ANI.forEach(a => byK[a.k] = a);
  Ex.ANI = ANI;
  let mine = {}, peer = [], scanT = 0, cand = null, cd = 0, doneShown = false;
  const seen = {};
  const SRC = () => [G.Frolic, G.Hillside, G.Meadow, G.Grove, G.Pals, G.Cozy, G.Critters, G.Wonder];
  const union = () => { const s = new Set(Object.keys(mine).filter(k => byK[k])); for (const k of peer) if (byK[k]) s.add(k); return s; };
  Ex.count = () => union().size;

  // ---------- 가까운 동물 찾기 ----------
  function scan() {
    cand = null;
    const fwd = new THREE.Vector3(); G.cam.getWorldDirection(fwd);
    const fl = Math.hypot(fwd.x, fwd.z) || 1;
    let best = null, bs = 1e9;
    for (const m of SRC()) {
      if (!m || !m.spots) continue;
      let list; try { list = m.spots(); } catch (e) { continue; }
      for (const [k, x, z] of list) {
        const a = byK[k]; if (!a || !isFinite(x) || !isFinite(z)) continue;
        const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
        if (d > a.R) continue;
        if (mine[k] && (a.far || d > a.R * 0.6)) continue; // 이미 찾은 동물은 아주 가까울 때만 (단추가 너무 자주 뜨지 않게)
        if (a.far) { const ang = Math.abs(Math.atan2((fwd.x * dz - fwd.z * dx) / fl, (fwd.x * dx + fwd.z * dz) / fl)); if (ang > 0.5) continue; }
        const s = (mine[k] ? 1000 : 0) + (a.far ? 60 : 0) + d / a.R * 100; // 아직 안 본 동물 · 가까운 동물이 먼저
        if (s < bs) { bs = s; best = { k, x, z, d }; }
      }
    }
    cand = best;
  }
  function observe() {
    if (!cand || cd > 0) return;
    const a = byK[cand.k], fresh = !mine[cand.k];
    cd = 1.2;
    const y = a.far ? null : G.W.ground(cand.x, cand.z) + 1.4;
    if (y != null) G.FX.pop(cand.x, y, cand.z, 0xffe14d, 14, 2);
    if (fresh) {
      mine[cand.k] = Date.now(); lsSet('jc-ani-' + who, mine);
      snd('stk'); setTimeout(() => snd('yay'), 200);
      G.FX.fireworks(P.x, P.y + 3.5, P.z, 2);
      const n = union().size;
      G.toast('🔍 새 동물 발견! ' + a.e + ' ' + a.n + ' — ' + a.f + ' (수첩 ' + n + '/' + ANI.length + ')');
      if (!G.Net.off && G.Net.started) {
        if (G.Net.peerOnline(other())) G.Net.pub('ani/' + who, { from: who, k: cand.k }, false);
        pubMine();
      }
      G.FishDex && G.FishDex.refresh && G.FishDex.refresh();
      checkDone();
    } else {
      snd('pop');
      G.toast('🔍 ' + a.e + ' ' + a.n + ' 관찰 — ' + a.f);
    }
  }
  function checkDone() {
    if (union().size < ANI.length || doneShown || lsGet('jc-ani-done-' + who)) return;
    doneShown = true; lsSet('jc-ani-done-' + who, 1);
    for (let i = 0; i < 3; i++) setTimeout(() => G.FX.fireworks(P.x + (i - 1) * 3, P.y + 4, P.z, 6), i * 400);
    snd('yay');
    G.toast('🎉 동물 탐험 수첩 완성! ' + name('jh') + '·' + name('jy') + ' 둘이 함께 동물 ' + ANI.length + '마리를 다 찾았어요!');
  }
  const pubMine = () => { if (!G.Net.off && G.Net.started) G.Net.pub('anis/' + who, { from: who, l: Object.keys(mine).filter(k => byK[k]) }, true); };
  function onAni(d) {
    if (!d || d.from !== other() || !byK[d.k]) return;
    const key = d.from + ':' + d.q; if (seen[key]) return; seen[key] = 1;
    const a = byK[d.k];
    if (!peer.includes(d.k)) { peer.push(d.k); lsSet('jc-ani-peer-' + who, peer); }
    G.toast('🔍 ' + josa(name(d.from), '이가', '가') + ' ' + a.e + ' ' + a.n + josa(a.n, '을', '를') + ' 찾았어요! ' + a.at + ' 쪽을 봐요' + (mine[d.k] ? '' : ' 👀'));
    snd('pop');
    G.FishDex && G.FishDex.refresh && G.FishDex.refresh();
    checkDone();
  }
  function onList(d) {
    if (!d || d.from !== other() || !Array.isArray(d.l)) return;
    const l = d.l.filter(k => byK[k]);
    let ch = false; for (const k of l) if (!peer.includes(k)) { peer.push(k); ch = true; }
    if (ch) { lsSet('jc-ani-peer-' + who, peer); G.FishDex && G.FishDex.refresh && G.FishDex.refresh(); checkDone(); }
  }

  // ---------- 수첩 (fishdex.js 의 🐾 동물 수첩 칸) ----------
  Ex.html = function () {
    const u = union(), n = u.size, N = ANI.length, o = name(other());
    const bar = `<div class="fdbar"><i style="width:${Math.round(n / N * 100)}%"></i><span>${n === N ? '🎉 동물 수첩 완성!' : '둘이 찾은 동물 ' + n + ' / ' + N}</span></div>`;
    return bar + '<p class="gh">동물한테 살금살금 다가가면 [🔍 관찰] 단추가 나와요. 잡지 않고 보기만 해요!</p><div class="fdgrid">' + ANI.map(a => {
      const me = !!mine[a.k], pe = peer.includes(a.k);
      if (!me && !pe) return `<div class="fdc no"><i class="ae dark">${a.e}</i><b>???</b><small>📍 ${a.at}</small><small class="hint">아직 못 찾았어요${a.far ? ' · 멀리서 바라보기만 해도 돼요' : ''}</small></div>`;
      return `<div class="fdc"><i class="ae">${a.e}</i><b>${a.n}</b><small>📍 ${a.at}</small><small class="fact">💡 ${a.f}</small>` +
        `<small class="rec">${me && pe ? '👦👦 둘 다 찾았어요!' : me ? '⭐ 내가 찾았어요' : '🧒 ' + josa(o, '이가', '가') + ' 찾았어요 · 나도 찾아봐요'}</small></div>`;
    }).join('') + '</div>';
  };

  // ---------- 단추 ----------
  function btnTick(dt, o) {
    const b = $('bLook'); if (!b) return;
    const pick = $('trickPick'), tp = $('tunePick');
    const blocked = mode === 'war' || !mode || o.cityView || (pick && !pick.hidden) || (tp && !tp.hidden) || !$('fishDex').hidden;
    if (blocked) { b.hidden = true; cand = null; return; }
    scanT -= dt;
    if (scanT <= 0) { scanT = 0.25; scan(); }
    if (!cand) { b.hidden = true; return; }
    const a = byK[cand.k], text = mine[cand.k] ? '🔍 ' + a.e + ' ' + a.n + ' 관찰' : '🔍 새 동물! ' + a.e + ' ' + a.n;
    if (b.dataset.t !== text) { b.textContent = text; b.dataset.t = text; b.classList.toggle('new', !mine[cand.k]); }
    b.hidden = false;
  }

  // ---------- 시작 · 매 프레임 ----------
  Ex.init = function (w, m) {
    who = w; mode = m; cand = null; cd = 0; doneShown = false;
    mine = lsGet('jc-ani-' + w) || {}; peer = lsGet('jc-ani-peer-' + w) || [];
    const b = $('bLook'); if (b) b.hidden = true;
    if (m !== 'war') setTimeout(pubMine, 3000);
  };
  Ex.update = function (dt, o) {
    if (!mode) return;
    cd = Math.max(0, cd - dt);
    btnTick(dt, o || {});
  };
  const b0 = $('bLook');
  if (b0) { b0.addEventListener('pointerdown', e => e.stopPropagation()); b0.addEventListener('click', e => { e.stopPropagation(); observe(); }); }
  G.Net.on('ani/', 'ani/+', d => { if (mode && mode !== 'war') onAni(d); });
  G.Net.on('anis/', 'anis/+', d => { if (mode && mode !== 'war') onList(d); });
  Ex._dbg = () => ({ mine, peer, cand, n: union().size });
  Ex._test = { scan, observe, onAni, onList };
})(window.G);
