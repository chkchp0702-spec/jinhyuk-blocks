// J-City — 새 놀이 12/16 저녁: 💌 그림 편지 (J12/16-5) · 왕국·창조 (선물 상자 우편함으로 가요)
// [선물] → 💌 그림 편지 → 그림판(가로 10 × 세로 6, 10색)에 그리고 한 줄 고르기 → 형제 우편함에 쏙!
//   글은 고르기만 해요(직접 쓰기 없음 — 놀리는 글이 오가지 않게)
// 받은 사람이 열면 그림이 크게 뜨고 [💛 고마워] → 보낸 사람 화면에 하트가 퐁퐁 (신호 'thx')
// 받은 편지 앨범 5장('jc-letters-<누구>', 넘치면 오래된 것부터 지워져요) — [선물] 창에서 다시 보기
// 보내기는 fun.js 선물 상자 길을 그대로 써요(형제가 없을 때 보내도 들어오면 받아요)
window.G = window.G || {};
(function (G) {
  const P = G.P;
  const $ = id => document.getElementById(id);
  const L = G.Letter = {};
  const PW = 10, PH = 6, MAXA = 5;
  L.LINES = ['고마워 💛', '최고야 👍', '같이 놀자 🎮', '사랑해 ❤️', '잘 자 🌙'];
  L.ok = p => typeof p === 'string' && p.length === PW * PH && /^[0-9]+$/.test(p);
  let who = null, pic = null, pen = 1, line = 0, drag = false, viewing = null;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const hex = i => '#' + G.COLOR_HEX[i].toString(16).padStart(6, '0');
  const PNAME = ['하양', '빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍', '검정'];
  const album = () => (lsGet('jc-letters-' + who) || []).filter(a => a && L.ok(a.p)).slice(-MAXA);
  const saveAlbum = a => lsSet('jc-letters-' + who, a.slice(-MAXA));
  // 그림 → 작은 칸 그림(HTML)
  L.mini = (p, cls) => `<span class="lmini ${cls || ''}">${[...p].map(c => `<i style="background:${hex(+c)}"></i>`).join('')}</span>`;

  // ================= 그림판 =================
  function start() { // 처음: 하얀 바탕에 빨간 하트
    const H = ['..........', '..XX.XX...', '.XXXXXXX..', '..XXXXX...', '...XXX....', '....X.....'], a = [];
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) a.push(H[y][x] === 'X' ? '1' : '0');
    return a.join('');
  }
  function render() {
    $('ltGrid').innerHTML = [...pic].map((c, i) => `<i data-i="${i}" style="background:${hex(+c)}"></i>`).join('');
    $('ltPal').innerHTML = G.COLOR_HEX.map((c, i) => `<button data-c="${i}" class="${i === pen ? 'on' : ''}" style="background:${hex(i)}" aria-label="${PNAME[i]}"></button>`).join('');
    $('ltLines').innerHTML = L.LINES.map((t, i) => `<button data-l="${i}" class="${i === line ? 'on' : ''}">${t}</button>`).join('');
    $('ltTo').textContent = '💌 ' + josa(name(other()), '이에게', '에게') + ' 보내요';
  }
  function paint(el) {
    const i = el && el.dataset && el.dataset.i; if (i == null) return;
    const v = String(pen); if (pic[i] === v) return;
    pic = pic.slice(0, +i) + v + pic.slice(+i + 1);
    el.style.background = hex(pen);
    snd('note', pen % 7, 0.25);
  }
  L.open = function () {
    if (G.Net.off) { G.toast('여기서는 함께하기가 안 돼서 편지를 보낼 수 없어요'); return; }
    const sv = lsGet('jc-ltdraft-' + who);
    pic = L.ok(sv) ? sv : start(); line = 0;
    render(); $('letterBox').hidden = false; $('giftBox').hidden = true;
    if (document.exitPointerLock) document.exitPointerLock();
  };
  const gr = $('ltGrid');
  if (gr) {
    gr.addEventListener('pointerdown', e => { e.preventDefault(); drag = true; try { gr.setPointerCapture(e.pointerId); } catch (x) { } paint(e.target); });
    gr.addEventListener('pointermove', e => { if (drag) paint(document.elementFromPoint(e.clientX, e.clientY)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => gr.addEventListener(ev, () => { drag = false; }));
    $('ltPal').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; pen = +b.dataset.c; $('ltPal').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    $('ltLines').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; line = +b.dataset.l; $('ltLines').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); snd('click'); });
    $('ltClear').addEventListener('click', () => { pic = '0'.repeat(PW * PH); render(); });
    $('ltHeart').addEventListener('click', () => { pic = start(); render(); });
    $('ltClose').addEventListener('click', () => { lsSet('jc-ltdraft-' + who, pic); $('letterBox').hidden = true; });
    $('ltSend').addEventListener('click', () => {
      if (![...pic].some(c => c !== '0')) { G.toast('💌 한 칸이라도 색칠해요'); return; }
      lsSet('jc-ltdraft-' + who, pic);
      $('letterBox').hidden = true;
      G.Fun.sendGift({ k: 'pic', p: pic, s: line });
      snd('yay');
    });
  }

  // ================= 받은 편지 보기 · 앨범 =================
  function show(a) {
    viewing = a;
    $('lvFrom').textContent = '💌 ' + josa(name(a.from), '이가', '가') + ' 보낸 그림 편지';
    $('lvPic').innerHTML = L.mini(a.p, 'lbig');
    $('lvLine').textContent = L.LINES[a.s] || L.LINES[0];
    const b = $('lvThx'); b.disabled = !!a.thx; b.textContent = a.thx ? '💛 고맙다고 했어요' : '💛 고마워';
    $('letterView').hidden = false;
    if (document.exitPointerLock) document.exitPointerLock();
  }
  // fun.js 선물 열기에서: 앨범에 넣고 크게 보여 줘요
  L.receive = function (g) {
    const a = album().filter(x => x.id !== g.id);
    const it = { id: g.id, from: g.from, p: g.p, s: Math.max(0, Math.min(L.LINES.length - 1, g.s | 0)), ts: Date.now(), thx: false };
    a.push(it); saveAlbum(a);
    for (let k = 0; k < 5; k++) setTimeout(() => G.FX.pop(P.x + (Math.random() - .5) * 3, P.y + 1.5 + Math.random() * 2, P.z + (Math.random() - .5) * 3, [0xff6fa8, 0xffd84d, 0x7fd3f0][k % 3], 14, 2.6), k * 180);
    snd('magic');
    show(it);
  };
  L.albumHtml = function () {
    const a = album(); if (!a.length) return '';
    return `<p class="gh">💌 받은 그림 편지 ${a.length}/${MAXA} <small>(누르면 크게 · 넘치면 오래된 것부터 지워져요)</small></p><div class="lalbum">`
      + a.slice().reverse().map(x => `<button data-letter="${x.id}" title="${name(x.from)}">${L.mini(x.p)}<small>${(L.LINES[x.s] || '').split(' ')[0]}</small></button>`).join('') + '</div>';
  };
  L.showId = function (id) { const a = album().find(x => x.id === id); if (a) show(a); };
  if ($('letterView')) {
    $('lvClose').addEventListener('click', () => { $('letterView').hidden = true; viewing = null; });
    $('lvThx').addEventListener('click', () => {
      if (!viewing || viewing.thx) return;
      const a = album(), it = a.find(x => x.id === viewing.id); viewing.thx = true; if (it) { it.thx = true; saveAlbum(a); }
      $('lvThx').disabled = true; $('lvThx').textContent = '💛 고맙다고 했어요';
      if (!G.Net.off && G.Net.started) G.Net.pub('thx/' + who, { from: who, to: viewing.from, id: viewing.id }, false);
      snd('pop'); G.FX.pop(P.x, P.y + 1.8, P.z, 0xff6fa8, 16, 2.4);
      G.toast('💛 ' + josa(name(viewing.from), '이에게', '에게') + (G.Net.peerOnline(viewing.from) ? ' 고맙다고 했어요!' : ' 고맙다고 했어요! (들어와 있을 때 하트가 가요)'));
    });
  }
  const thxSeen = {};
  function onThx(d) {
    if (!d || d.to !== who || d.from !== other() || typeof d.id !== 'string' || thxSeen[d.id]) return;
    thxSeen[d.id] = 1;
    snd('magic');
    for (let k = 0; k < 7; k++) setTimeout(() => G.FX.pop(P.x + (Math.random() - .5) * 3, P.y + 1.4 + Math.random() * 2.2, P.z + (Math.random() - .5) * 3, 0xff6fa8, 16, 3), k * 170);
    G.toast('💛 ' + josa(name(d.from), '이가', '가') + ' 그림 편지 고맙대요! 하트 퐁퐁~');
  }
  L.init = function (w) { who = w; ['letterBox', 'letterView'].forEach(id => { const e = $(id); if (e) e.hidden = true; }); };
  G.Net.on('thx/', 'thx/+', d => onThx(d));
  L._test = { onThx, show, album };
})(window.G);
