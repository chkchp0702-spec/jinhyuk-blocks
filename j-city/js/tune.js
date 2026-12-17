// J-City — 새 놀이 12/17: 🎼 따라 쳐 봐! 소리 기억 놀이 (J12/17-1) · 창조
// 🎼 기억 블록을 바라보고 [🎼 기억 놀이] → 고르기:
//   🐣 컴퓨터 문제: 둘레(가로·세로 8칸) 도레미 소리 블록이 차례로 반짝·소리 → 똑같은 순서로 밟으면 딩동댕! 3개부터 하나씩 길어져요(최고 10개)
//      틀려도 벌 없이 "다시 들려줄게요". 같은 길이에서 3번 틀리면 한 개 짧게. 같은 음이 바로 이어 나오지 않게 만들어요
//   🎤 내가 문제 내기(형제가 들어와 있을 때): 도레미 블록을 2~6개 밟고 [📨 보내기] → 형제 화면에 "○○가 문제를 냈어요!" + 소리로 들려줘요
//      형제가 따라 밟아 맞히면 둘 다 폭죽(신호 'tuneok'). 틀리면 형제는 다시 듣고, 문제 낸 사람 화면엔 "옆에서 밟아 보여 줘요!"(신호 'tuneno')
// 밟는 소리는 fun.js 소리 블록 코드가 G.Tune.step() 으로 알려 줘요(음 번호만 비교 — 같은 음 블록이 여러 개여도 돼요)
// 기억 실로폰은 [도장] → 🎼 기억 실로폰 으로 찍어요(play.js)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Tu = G.Tune = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const NM = () => (G.Snd && G.Snd.NAMES) || ['도', '레', '미', '파', '솔', '라', '시'];
  const isNote = v => v >= B.NOTE && v <= B.NOTE + 6;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const seen = {};
  const dup = (d, tag) => { const k = tag + d.from + ':' + d.q; if (seen[k]) return true; seen[k] = 1; return false; };
  const R = 8, MINL = 3, MAXL = 10, GAP = 0.72;

  // game: { kind: 'cpu'|'peer', seq, spots(음 번호 → 블록 자리), phase: 'play'|'wait', i, t, miss, from, at(기억 블록) }
  let game = null, rec = null, level = MINL, best = 0;
  function loadBest() { const d = lsGet('jc-tune-' + who); best = d && d.best | 0 || 0; }
  function saveBest() { lsSet('jc-tune-' + who, { best }); }

  // ---------- 둘레 소리 블록 찾기 (음마다 기억 블록에서 가장 가까운 것) ----------
  function scanNotes(c, r) {
    const spots = {};
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (let dy = -3; dy <= 3; dy++) {
      const x = c.x + dx, y = c.y + dy, z = c.z + dz, v = W.get(x, y, z);
      if (!isNote(v) || W.get(x, y + 1, z) && W.get(x, y + 1, z) !== B.WATER) continue; // 위가 막힌 블록은 밟을 수 없어요
      const n = v - B.NOTE, d = dx * dx + dz * dz + dy * dy;
      if (!spots[n] || d < spots[n].d) spots[n] = { x, y, z, d };
    }
    return spots;
  }
  function makeSeq(ns, len) {
    const s = [];
    for (let i = 0; i < len; i++) { let n; do { n = ns[Math.random() * ns.length | 0]; } while (ns.length > 1 && n === s[i - 1]); s.push(n); }
    return s;
  }

  // ---------- 반짝 상자 (블록 위에 씌우는 빛) ----------
  let glow = null;
  function glowMesh() {
    if (glow) return glow;
    glow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.08, 1.08), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.visible = false; glow.renderOrder = 12;
    if (G.scene) G.scene.add(glow);
    return glow;
  }
  let glowT = 0;
  function flash(n, spot) {
    const col = (G.Snd && G.Snd.COLORS[n]) || 0xffffff;
    snd('note', n, 0.9);
    if (spot) {
      const g = glowMesh(); if (!g.parent && G.scene) G.scene.add(g);
      g.material.color.setHex(col); g.position.set(spot.x + 0.5, spot.y + 0.5, spot.z + 0.5); g.visible = true; glowT = GAP * 0.8;
      G.FX.pop(spot.x + 0.5, spot.y + 1.1, spot.z + 0.5, col, 10, 2);
    }
    hud('🎼 ' + (game && game.kind === 'peer' ? josa(name(game.from), '이', '가') + ' 낸 문제' : '잘 들어요') + ' · <b style="color:#' + col.toString(16).padStart(6, '0') + '">' + NM()[n] + '</b> <small>(' + (game ? game.i + 1 : 1) + '/' + (game ? game.seq.length : 1) + ')</small>');
  }
  function hud(html) { const el = $('tuneHud'); if (!el) return; el.innerHTML = html; el.hidden = false; hudT = 2.5; }
  let hudT = 0;
  function dots() { // 따라 밟는 중: ●●○○
    if (!game) return;
    let s = '';
    for (let k = 0; k < game.seq.length; k++) s += k < game.i ? '<i style="color:#' + G.Snd.COLORS[game.seq[k]].toString(16).padStart(6, '0') + '">●</i>' : '○';
    hud('🎼 따라 밟아요! ' + s);
    hudT = 999;
  }

  // ---------- 시작 · 다시 듣기 ----------
  function startCpu(at) {
    const spots = scanNotes(at, R), ns = Object.keys(spots).map(Number);
    if (ns.length < 3) {
      G.toast('🎼 둘레 8칸 안에 도레미 블록이 3가지 이상 있어야 해요. [도장] → 🎼 기억 실로폰을 찍어 봐요!');
      return;
    }
    game = { kind: 'cpu', seq: makeSeq(ns, level), spots, at, phase: 'play', i: 0, t: 0.9, miss: 0 };
    G.toast('🎼 잘 듣고 똑같이 밟아요! 이번엔 ' + level + '개' + (best ? ' · 최고 기록 ' + best + '개' : ''));
    snd('click');
  }
  function replay(wait) { if (!game) return; game.phase = 'play'; game.i = 0; game.t = wait || 0.9; }
  function endGame(msg) {
    game = null; if (glow) glow.visible = false;
    const el = $('tuneHud'); if (el) el.hidden = true;
    if (msg) G.toast(msg);
  }

  // ---------- 내가 밟은 소리 (fun.js 가 불러요) ----------
  Tu.step = function (h) {
    if (mode !== 'creative' || !h) return;
    if (rec) { recStep(h.n); return; }
    if (!game || game.phase !== 'wait') return;
    const want = game.seq[game.i];
    if (h.n === want) {
      game.i++;
      if (game.i >= game.seq.length) { win(); return; }
      dots();
      return;
    }
    // 틀렸어요 — 벌 없이 다시 들려줘요
    game.miss++;
    snd('oops');
    if (game.kind === 'cpu' && game.miss >= 3 && level > MINL) {
      level--; const spots = game.spots, ns = Object.keys(spots).map(Number);
      game.seq = makeSeq(ns, level); game.miss = 0;
      G.toast('🎼 아쉬워요! 이번엔 조금 짧게 ' + level + '개로 해 볼까요?');
    } else G.toast('🎼 앗, ' + (game.i + 1) + '번째는 "' + NM()[want] + '"였어요! 다시 들려줄게요');
    if (game.kind === 'peer' && online()) G.Net.pub('tuneno/' + who, { from: who, to: game.from, id: game.id }, false);
    replay(1.4);
  };
  function win() {
    const g = game;
    snd('quiz', true); setTimeout(() => snd('yay'), 300);
    G.FX.fireworks(P.x, P.y + 4, P.z, g.seq.length >= 6 ? 8 : 5);
    if (g.kind === 'cpu') {
      if (g.seq.length > best) { best = g.seq.length; saveBest(); }
      const nextL = Math.min(MAXL, level + 1), top = level >= MAXL;
      G.toast(top ? '🏆 딩동댕! ' + level + '개를 다 맞혔어요 — 최고 단계예요! 🎉' : '🎉 딩동댕! ' + level + '개 성공! 다음은 ' + nextL + '개예요');
      level = nextL;
      const spots = g.spots, ns = Object.keys(spots).map(Number);
      game = { kind: 'cpu', seq: makeSeq(ns, level), spots, at: g.at, phase: 'play', i: 0, t: 2.4, miss: 0 };
      hud('🎉 딩동댕! ' + g.seq.length + '개 성공'); hudT = 2.2;
    } else {
      G.toast('🎉 딩동댕! ' + josa(name(g.from), '이', '가') + ' 낸 문제를 맞혔어요! 둘 다 폭죽 펑!');
      if (online()) G.Net.pub('tuneok/' + who, { from: who, to: g.from, id: g.id, len: g.seq.length }, false);
      endGame();
      hud('🎉 딩동댕! ' + josa(name(g.from), '이', '가') + ' 낸 문제 성공'); hudT = 3;
    }
  }

  // ---------- 🎤 내가 문제 내기 ----------
  function startRec() {
    if (!online()) { G.toast('🎤 ' + josa(name(other()), '이가', '가') + ' 들어와 있을 때 문제를 낼 수 있어요'); return; }
    endGame();
    rec = { seq: [] };
    G.toast('🎤 도레미 블록을 2~6개 밟아서 문제를 만들어요. 다 밟으면 [📨 보내기]!');
    G.toastOnce('tunerep', '🎤 같은 소리를 두 번 내려면 그 블록 위에서 콩 뛰어요', 60);
    snd('click');
  }
  function recStep(n) {
    if (rec.seq.length >= 6) { G.toastOnce('tunemax', '🎤 6개까지예요! [📨 보내기]를 눌러요', 3); return; }
    rec.seq.push(n);
    hud('🎤 문제 만들기: ' + rec.seq.map(k => NM()[k]).join(' ') + ' <small>(' + rec.seq.length + '/6)</small>'); hudT = 999;
    if (rec.seq.length === 6) G.toast('🎤 6개 다 밟았어요! [📨 보내기]를 눌러요');
  }
  let sent = null; // 내가 보낸 문제 { id, seq, t, noTold }
  function sendRec() {
    if (!rec) return;
    if (rec.seq.length < 2) { G.toast('🎤 도레미 블록을 2개 이상 밟아요'); return; }
    if (!online()) { G.toast('🎤 ' + josa(name(other()), '이가', '가') + ' 지금 없어요'); return; }
    const id = (Math.random() * 1e9 | 0).toString(36);
    G.Net.pub('tune/' + who, { from: who, to: other(), id, seq: rec.seq }, false);
    sent = { id, seq: rec.seq.slice(), t: time, noTold: false };
    G.toast('📨 ' + name(other()) + '에게 문제를 보냈어요! (' + rec.seq.map(k => NM()[k]).join(' ') + ')');
    snd('pop');
    rec = null; const el = $('tuneHud'); if (el) el.hidden = true;
  }
  function onTune(d) {
    if (!d || d.from !== other() || d.to !== who || dup(d, 't')) return;
    if (!Array.isArray(d.seq) || d.seq.length < 2 || d.seq.length > 6) return;
    const seq = d.seq.map(n => n | 0); if (seq.some(n => n < 0 || n > 6)) return;
    rec = null;
    const spots = scanNotes({ x: Math.floor(P.x), y: Math.floor(P.y) - 1, z: Math.floor(P.z) }, 12);
    game = { kind: 'peer', seq, spots, from: d.from, id: String(d.id || ''), phase: 'play', i: 0, t: 1.6, miss: 0 };
    snd('magic');
    const has = seq.every(n => spots[n]);
    G.toast('🎼 ' + josa(name(d.from), '이가', '가') + ' 소리 문제를 냈어요! (' + seq.length + '개) 잘 듣고 똑같이 밟아요' + (has ? '' : ' · 도레미 블록 옆으로 가요'));
  }
  function onOk(d) {
    if (!d || d.from !== other() || d.to !== who || dup(d, 'o')) return;
    if (!sent || sent.id !== d.id) return;
    sent = null;
    snd('yay'); setTimeout(() => snd('clap'), 300);
    G.FX.fireworks(P.x, P.y + 4, P.z, 7);
    const p = G.Net.peers[d.from]; if (p && p.mesh && p.mesh.visible) G.FX.fireworks(p.x, p.y + 4, p.z, 6);
    G.toast('🎉 ' + josa(name(d.from), '이가', '가') + ' 내 문제를 맞혔어요! 둘 다 최고! 🎉');
  }
  function onNo(d) {
    if (!d || d.from !== other() || d.to !== who || dup(d, 'n')) return;
    if (!sent || sent.id !== d.id || sent.noTold) return;
    sent.noTold = true;
    G.toast('🎼 ' + josa(name(d.from), '이가', '가') + ' 다시 듣고 있어요. 옆에서 한 번 밟아 보여 줘도 좋아요! (' + sent.seq.map(k => NM()[k]).join(' ') + ')');
  }

  // ---------- 고르기 창 ----------
  let pickAt = null;
  function openPick(at) {
    const el = $('tunePick'); if (!el) { startCpu(at); return; }
    pickAt = at;
    const on = online();
    el.innerHTML = '<p>🎼 따라 쳐 봐! <small>' + (best ? '최고 기록 ' + best + '개' : '둘레 8칸 도레미 블록으로 놀아요') + '</small></p><div>'
      + '<button data-k="cpu"><span>🐣</span>컴퓨터 문제<small>' + level + '개부터</small></button>'
      + '<button data-k="rec"' + (on ? '' : ' class="off"') + '><span>🎤</span>내가 문제 내기<small>' + (on ? name(other()) + '에게' : name(other()) + '가 없어요') + '</small></button>'
      + (game ? '<button data-k="stop"><span>⏹</span>그만하기<small>지금 놀이 끝</small></button>' : '<button data-k="x"><span>✕</span>닫기<small> </small></button>')
      + '</div>';
    el.hidden = false;
  }
  function closePick() { const el = $('tunePick'); if (el) el.hidden = true; pickAt = null; }
  if ($('tunePick')) $('tunePick').addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, at = pickAt; closePick();
    if (k === 'cpu') { rec = null; startCpu(at); }
    else if (k === 'rec') startRec();
    else if (k === 'stop') endGame('🎼 기억 놀이 끝!' + (best ? ' 최고 기록 ' + best + '개' : ''));
  });

  // ---------- 아래 떠 있는 단추 줄: 보내기 · 다시 듣기 · ✕ ----------
  function barTick() {
    const bar = $('tuneBar'); if (!bar) return;
    const useOn = $('bUse') && !$('bUse').hidden;
    const city = G.ui && G.ui.isCity && G.ui.isCity();
    const show = mode === 'creative' && !city && !useOn && (rec || (game && game.kind === 'peer') || (game && game.phase === 'wait'));
    bar.hidden = !show;
    if (!show) return;
    const t = rec ? (rec.seq.length >= 2 ? '📨 보내기 (' + rec.seq.length + '개)' : '🎤 블록을 밟아요 (' + rec.seq.length + '/2~6)') : game.phase === 'play' ? '🎧 듣는 중…' : '🔁 다시 듣기';
    const m = $('tbMain'); if (m.dataset.t !== t) { m.textContent = t; m.dataset.t = t; m.classList.toggle('busy', !rec && game.phase === 'play'); }
  }
  if ($('tbMain')) $('tbMain').addEventListener('click', e => {
    e.stopPropagation();
    if (rec) { sendRec(); return; }
    if (game && game.phase === 'wait') { replay(0.3); snd('click'); }
  });
  if ($('tbX')) $('tbX').addEventListener('click', e => {
    e.stopPropagation();
    if (rec) { rec = null; const el = $('tuneHud'); if (el) el.hidden = true; G.toast('🎤 문제 내기를 그만했어요'); return; }
    endGame('🎼 기억 놀이 끝!' + (best ? ' 최고 기록 ' + best + '개' : ''));
  });

  // ---------- 바라보면 아래 단추 [🎼 기억 놀이] (fun.js 아래 단추 방식) ----------
  Tu.owns = v => v === B.TUNE && mode === 'creative';
  Tu.cls = 'tune';
  Tu.label = () => '🎼 기억 놀이';
  Tu.busy = () => false;
  Tu.useBlock = function (t, v) {
    if (v !== B.TUNE) return false;
    openPick({ x: t.x, y: t.y, z: t.z });
    return true;
  };

  // ================= 매 프레임 =================
  function gameTick(dt) {
    if (glowT > 0) { glowT -= dt; if (glow) { glow.material.opacity = 0.25 + Math.max(0, glowT) / (GAP * 0.8) * 0.45; glow.scale.setScalar(1 + (GAP * 0.8 - Math.max(0, glowT)) * 0.12); if (glowT <= 0) glow.visible = false; } }
    if (hudT < 900) { hudT -= dt; if (hudT <= 0) { const el = $('tuneHud'); if (el && !rec && !(game && game.phase === 'wait')) el.hidden = true; } }
    if (!game) return;
    if (game.kind === 'cpu' && game.at && Math.hypot(P.x - game.at.x - 0.5, P.z - game.at.z - 0.5) > 30) { endGame('🎼 기억 블록에서 멀어져서 놀이를 쉬어요' + (best ? ' · 최고 기록 ' + best + '개' : '')); return; }
    if (game.phase !== 'play') return;
    game.t -= dt;
    if (game.t > 0) return;
    if (game.i >= game.seq.length) { game.phase = 'wait'; game.i = 0; dots(); return; }
    const n = game.seq[game.i];
    flash(n, game.spots[n]);
    game.i++; game.t = GAP;
  }
  Tu.init = function (w, m) {
    who = w; mode = m; game = null; rec = null; sent = null; level = MINL; loadBest();
    closePick();
    if (glow) glow.visible = false;
    for (const id of ['tuneHud', 'tuneBar']) { const el = $(id); if (el) el.hidden = true; }
  };
  Tu.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode !== 'creative') { if (game || rec) { game = null; rec = null; } return; }
    gameTick(dt);
    barTick();
    if (pickAt && Math.hypot(P.x - pickAt.x - 0.5, P.z - pickAt.z - 0.5) > 9) closePick();
  };
  Tu.active = () => !!(game || rec);
  G.Net.on('tune/', 'tune/+', d => { if (mode === 'creative') onTune(d); });
  G.Net.on('tuneok/', 'tuneok/+', d => { if (mode === 'creative') onOk(d); });
  G.Net.on('tuneno/', 'tuneno/+', d => { if (mode === 'creative') onNo(d); });
  Tu._dbg = () => ({ game, rec, level, best, sent });
  Tu._test = { startCpu, onTune, onOk, onNo, startRec, sendRec, win, scanNotes };
})(window.G);
