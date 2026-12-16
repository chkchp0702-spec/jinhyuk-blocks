// J-City — 새 놀이 12/16: 🍋 둘이 차리는 마을 가판대 (J12/16-2) · 왕국
// 가판대 블록을 바라보고 [🍋 가판대] → 내 물고기나 냄비 요리를 진열대에 올려요(한 가판대에 6개까지).
// 낮에 내가 가판대 48칸 안에 있으면 20초마다 주민 손님이 걸어와서 "냠냠 맛있겠다!" 하고 하나 사 가요 → 코인!
//   물고기 ★ 3코인 · ★★ 5코인 · ★★★ 8코인 · 요리 10코인. 밤엔 가게 쉬어요.
// 🤝 형제가 같은 가판대에 각자 하나 이상 올려 두면 손님이 두 배(10초마다)! 그때 판 돈은 반반(나 반 · 형제 반, 신호 'stpay')
//   형제끼리는 사고팔지 않아요. 내가 올린 건 내 기기가, 형제가 올린 건 형제 기기가 팔아요.
// 진열 수만 신호 'stall' 로 알려 줘요(8초마다). 저장: 'jc-stall-<누구>' = { "x,y,z": [{k:'f',i} | {k:'d',i}] }
// 가판대가 없어지면 물고기는 내 물고기로 돌아오고, 요리는 지나가던 손님이 사 가요(코인).
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const St = G.Stall = {};
  const MAX = 6, NEAR = 48, GAP = 20, GAP2 = 10, PEER_FRESH = 20;
  let who = null, mode = null, time = 0, goods = {}, openAt = null;
  const peerGoods = {}; // "x,y,z" → { n, t }
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const save = () => lsSet('jc-stall-' + who, goods);
  const FISH = () => (G.Fun && G.Fun.FISH) || [];
  const DISH = () => (G.Brain && G.Brain.DISH) || [];
  const night = () => !!(G.isNight && G.isNight());
  const keyOf = (x, y, z) => x + ',' + y + ',' + z;
  const fromKey = k => k.split(',').map(Number);
  const itemOk = g => g && ((g.k === 'f' && FISH()[g.i]) || (g.k === 'd' && DISH()[g.i]));
  const emo = g => g.k === 'f' ? FISH()[g.i].e : DISH()[g.i].e;
  const nm = g => g.k === 'f' ? FISH()[g.i].n : DISH()[g.i].n;
  const price = g => g.k === 'd' ? 10 : [3, 3, 5, 8][FISH()[g.i].r] || 3;

  St.owns = v => v === B.STALL && mode === 'kingdom';
  St.cls = 'stall';
  St.label = () => '🍋 가판대';
  St.busy = () => !!openAt;

  // ---------- 형제 진열 수 ----------
  function peerFresh(k) {
    const p = peerGoods[k];
    return !!(p && p.n > 0 && time - p.t < PEER_FRESH && G.Net.peerOnline(other()));
  }
  const together = k => (goods[k] || []).length > 0 && peerFresh(k);
  let sendT = 0;
  function sendCounts(force) {
    if (G.Net.off || !G.Net.started) return;
    const ks = Object.keys(goods).filter(k => goods[k].length);
    if (!ks.length && !force) return;
    G.Net.pub('stall/' + who, { from: who, g: ks.slice(0, 20).map(k => [k, goods[k].length]) }, false);
  }
  const seen = {};
  function onStall(d) {
    if (!d || d.from !== other() || !Array.isArray(d.g)) return;
    const k0 = d.from + ':' + d.q; if (seen[k0]) return; seen[k0] = 1;
    for (const k in peerGoods) peerGoods[k].n = 0;
    for (const [k, n] of d.g) if (typeof k === 'string' && /^\d+,\d+,\d+$/.test(k)) peerGoods[k] = { n: Math.max(0, Math.min(MAX, n | 0)), t: time };
  }
  function onPay(d) {
    if (!d || d.to !== who || d.from !== other()) return;
    const k0 = 'p' + d.from + ':' + d.q; if (seen[k0]) return; seen[k0] = 1;
    const c = Math.max(0, Math.min(10, d.c | 0)); if (!c) return;
    G.City.coins += c; snd('gem');
    G.toast('🍋 ' + josa(name(d.from), '이', '가') + ' 올린 ' + (d.e || '') + ' 팔렸어요! 둘이 반반 · 코인 +' + c);
    G.ui && G.ui.updateHud(); G.queueSave && G.queueSave();
  }

  // ---------- 진열 창 ----------
  function render() {
    if (!openAt) return;
    const k = openAt.k, list = goods[k] || [], o = other();
    const tg = together(k), pn = peerFresh(k) ? peerGoods[k].n : 0;
    $('stTip').innerHTML = tg ? `🤝 <b>${name(o)}</b>도 ${pn}개 올렸어요! 손님이 <b>두 배</b>로 오고, 판 돈은 반반이에요`
      : list.length ? `낮에 가까이 있으면 손님이 와서 사 가요 · ${name(o)}도 여기 하나 올리면 손님이 두 배!` : '물고기나 요리를 올려 봐요! 주민 손님이 와서 코인을 주고 사 가요';
    $('stShelf').innerHTML = list.length ? list.map((g, i) => `<button class="stg" data-back="${i}" title="되찾기"><span>${emo(g)}</span><small>${nm(g)}<br>${price(g)}코인</small><i>✖</i></button>`).join('')
      : '<p class="gh">진열대가 비었어요</p>';
    const full = list.length >= MAX, F = G.Fun, opts = [];
    FISH().forEach((f, i) => { const n = F.fishHave(i); if (n > 0) opts.push(`<button data-addf="${i}" ${full ? 'disabled' : ''}><span>${f.e}</span><b>${f.n}</b><small>${price({ k: 'f', i })}코인 · ${n}마리</small></button>`); });
    DISH().forEach((d, i) => { if (G.Brain.canMake(i)) opts.push(`<button data-addd="${i}" ${full ? 'disabled' : ''}><span>${d.e}</span><b>${d.n}</b><small>요리해서 올리기 · 10코인</small></button>`); });
    $('stAdd').innerHTML = opts.length ? opts.join('') : '<p class="gh">올릴 게 없어요. 물을 바라보고 [🎣 낚시]로 물고기를 잡아요!</p>';
    $('stFull').hidden = !full;
  }
  function open(t) {
    openAt = { x: t.x, y: t.y, z: t.z, k: keyOf(t.x, t.y, t.z) };
    render(); $('stallBox').hidden = false; snd('click');
    if (document.exitPointerLock) document.exitPointerLock();
  }
  function close() { openAt = null; $('stallBox').hidden = true; }
  St.useBlock = function (t) {
    if (mode !== 'kingdom') return false;
    if (openAt) { close(); return true; }
    open(t); return true;
  };
  function addItem(g) {
    if (!openAt) return;
    const k = openAt.k, list = goods[k] || (goods[k] = []);
    if (list.length >= MAX) return;
    if (g.k === 'f') { if (!G.Fun.fishUse(g.i, 1)) return; }
    else if (!G.Brain.payDish(g.i)) return;
    list.push(g); save(); snd('pop');
    if (G.FX) G.FX.pop(openAt.x + 0.5, openAt.y + 1.3, openAt.z + 0.5, 0xffe14d, 8, 1.2);
    if (list.length === 1) { nextAt[k] = time + 4; G.toast('🍋 ' + emo(g) + ' ' + nm(g) + ' 올렸어요! 곧 손님이 와요'); }
    sendCounts(); render();
  }
  function takeBack(i) {
    if (!openAt) return;
    const k = openAt.k, list = goods[k] || [], g = list[i]; if (!g) return;
    list.splice(i, 1); if (!list.length) delete goods[k];
    if (g.k === 'f') { G.Fun.fishGive(g.i, 1); G.toast(emo(g) + ' ' + nm(g) + '를 되찾았어요'); }
    else { close(); G.toast(emo(g) + ' ' + nm(g) + ' 냠냠! 내가 먹었어요'); setTimeout(() => G.Brain.eat(g.i, null), 300); }
    save(); sendCounts(true); render();
  }
  if ($('stallBox')) {
    $('stClose').addEventListener('click', e => { e.stopPropagation(); close(); });
    $('stShelf').addEventListener('click', e => { const b = e.target.closest('[data-back]'); if (b) { e.stopPropagation(); takeBack(+b.dataset.back); } });
    $('stAdd').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
      if (b.dataset.addf != null) addItem({ k: 'f', i: +b.dataset.addf });
      else if (b.dataset.addd != null) addItem({ k: 'd', i: +b.dataset.addd });
    });
  }

  // ---------- 진열대 위 그림 (가까운 가판대) ----------
  const grp = new THREE.Group(); let added = false;
  const tags = {};
  function tagFor(k, text) {
    let t = tags[k];
    if (t && t.text === text) return t.sp;
    const c = t ? t.c : document.createElement('canvas'); c.width = 256; c.height = 96;
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 96);
    g.fillStyle = 'rgba(255,248,236,.92)'; g.strokeStyle = '#7a4a24'; g.lineWidth = 5;
    g.beginPath(); g.roundRect ? g.roundRect(6, 6, 244, 84, 26) : g.rect(6, 6, 244, 84); g.fill(); g.stroke();
    g.font = '50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3b2414'; g.fillText(text, 128, 52);
    if (t) { t.text = text; t.sp.material.map.needsUpdate = true; return t.sp; }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, fog: false }));
    sp.scale.set(1.6, 0.6, 1); grp.add(sp);
    tags[k] = { c, sp, text }; return sp;
  }
  function drawTags() {
    if (!added && G.scene) { G.scene.add(grp); added = true; }
    const shown = new Set();
    const ks = new Set([...Object.keys(goods).filter(k => goods[k].length), ...Object.keys(peerGoods).filter(peerFresh)]);
    for (const k of ks) {
      const [x, y, z] = fromKey(k);
      if (W.get(x, y, z) !== B.STALL || Math.hypot(P.x - x, P.z - z) > 40) continue;
      const list = goods[k] || [];
      let text = list.slice(0, 3).map(emo).join('') + (list.length > 3 ? '+' : '');
      if (peerFresh(k)) text = (text ? text + ' ' : '') + '🤝';
      const sp = tagFor(k, text); sp.visible = true; sp.position.set(x + 0.5, y + 1.75 + Math.sin(time * 2 + x) * 0.06, z + 0.5);
      shown.add(k);
    }
    for (const k in tags) if (!shown.has(k)) tags[k].sp.visible = false;
  }

  // ---------- 🧑 주민 손님 ----------
  const nextAt = {}, cust = [];
  let vi = 7;
  function pathOk(x0, z0, x1, z1, y) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const g = W.ground(x, z); if (Math.abs(g + 1 - y) > 1.5 || W.solid(x | 0, g + 1, z | 0)) return false; }
    return true;
  }
  function spawnCust(k) {
    if (!G.City.makeVillager) return false;
    const [x, y, z] = fromKey(k), cx = x + 0.5, cz = z + 0.5, a0 = Math.random() * 6.28;
    for (let j = 0; j < 8; j++) {
      const a = a0 + j * Math.PI / 4, sx = cx + Math.cos(a) * 10, sz = cz + Math.sin(a) * 10, ex = cx + Math.cos(a) * 1.3, ez = cz + Math.sin(a) * 1.3;
      if (!W.inB(sx | 0, 0, sz | 0) || !pathOk(sx, sz, ex, ez, y)) continue;
      const v = G.City.makeVillager(vi++);
      G.scene.add(v.g);
      cust.push({ k, v, x: sx, z: sz, sx, sz, ex, ez, st: 0, t: 0, ph: Math.random() * 6, stall: { x, y, z } });
      return true;
    }
    return false;
  }
  const LINES = ['냠냠 맛있겠다!', '이거 주세요!', '와, 싱싱해요!', '하나 살게요~', '우와 최고!'];
  function buy(c) {
    const list = goods[c.k] || [];
    const g = list.shift();
    if (!list.length) delete goods[c.k];
    save(); sendCounts(true);
    if (!g || !itemOk(g)) return;
    const p = price(g), tg = peerFresh(c.k);
    const mine = tg ? Math.ceil(p / 2) : p;
    G.City.coins += mine; snd('gem');
    if (tg && !G.Net.off) G.Net.pub('stpay/' + who, { from: who, to: other(), c: p - mine, e: emo(g) }, false);
    bubble(c, LINES[Math.random() * LINES.length | 0]);
    if (G.FX) { G.FX.pop(c.stall.x + 0.5, c.stall.y + 1.6, c.stall.z + 0.5, 0xffd23f, 14, 2); }
    const near = Math.hypot(P.x - c.x, P.z - c.z) < 30;
    if (near) G.toast('🍋 손님이 ' + emo(g) + ' ' + nm(g) + '를 샀어요! 코인 +' + mine + (tg ? ' (' + name(other()) + '도 +' + (p - mine) + ', 둘이 반반 🤝)' : ''));
    if (openAt && openAt.k === c.k) render();
    G.ui && G.ui.updateHud(); G.queueSave && G.queueSave();
  }
  function bubble(c, text) {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 80; const g = cv.getContext('2d');
    g.font = '34px Jua, sans-serif'; const tw = Math.min(370, g.measureText(text).width + 36);
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 4;
    g.beginPath(); g.roundRect ? g.roundRect((384 - tw) / 2, 6, tw, 64, 22) : g.rect((384 - tw) / 2, 6, tw, 64); g.fill(); g.stroke();
    g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 192, 39);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, fog: false }));
    sp.scale.set(3.2, 0.66, 1); sp.position.y = 2.4; sp.renderOrder = 12; c.v.g.add(sp); c.bub = sp;
  }
  function dropCust(c) {
    G.scene.remove(c.v.g); c.v.mat.dispose();
    if (c.bub) { c.bub.material.map.dispose(); c.bub.material.dispose(); }
    cust.splice(cust.indexOf(c), 1);
  }
  function custTick(dt) {
    for (const c of cust.slice()) {
      c.t += dt;
      const tx = c.st === 0 ? c.ex : c.sx, tz = c.st === 0 ? c.ez : c.sz;
      if (c.st === 1) { // 가판대 앞에서 잠깐 구경 → 사기
        c.v.mat.userData.sw.value *= 0.8;
        if (c.t > 1.2 && !c.paid) { c.paid = true; buy(c); }
        if (c.t > 3.2) { c.st = 2; c.t = 0; }
      } else {
        const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
        if (d < 0.1) { if (c.st === 0) { c.st = 1; c.t = 0; c.v.g.rotation.y = Math.atan2(c.stall.x + 0.5 - c.x, c.stall.z + 0.5 - c.z); } else { dropCust(c); continue; } }
        else {
          const sp = Math.min(d, 1.8 * dt); c.x += dx / d * sp; c.z += dz / d * sp;
          c.v.g.rotation.y = Math.atan2(dx, dz); c.v.mat.userData.sw.value = Math.sin(time * 9 + c.ph) * 0.62;
        }
        if (c.t > 25) { dropCust(c); continue; }
      }
      c.v.g.position.set(c.x, W.ground(c.x, c.z) + 1 + (c.st !== 1 ? Math.abs(Math.sin(time * 9 + c.ph)) * 0.06 : 0), c.z);
    }
  }
  let checkT = 0;
  function shopTick(dt) {
    checkT -= dt; if (checkT > 0) return; checkT = 0.5;
    for (const k of Object.keys(goods)) {
      const list = goods[k];
      const [x, y, z] = fromKey(k);
      // 가판대가 없어졌어요 → 물고기는 돌려받고, 요리는 손님이 사 가요
      if (W.get(x, y, z) !== B.STALL) {
        let coin = 0;
        for (const g of list) { if (!itemOk(g)) continue; if (g.k === 'f') G.Fun.fishGive(g.i, 1); else coin += price(g); }
        if (coin) G.City.coins += coin;
        delete goods[k]; save(); sendCounts(true);
        G.toast('🍋 가판대가 없어졌어요. 물고기는 돌려받았어요' + (coin ? ' · 요리는 손님이 사 갔어요 (코인 +' + coin + ')' : ''));
        continue;
      }
      if (!list.length || night() || Math.hypot(P.x - x - 0.5, P.z - z - 0.5) > NEAR) continue;
      if (cust.some(c => c.k === k) || cust.length >= 3) continue;
      const gap = together(k) ? GAP2 : GAP;
      if (nextAt[k] === undefined) nextAt[k] = time + gap * 0.5;
      if (time < nextAt[k]) continue;
      nextAt[k] = time + gap;
      spawnCust(k);
    }
  }

  // ---------- 시작 · 매 프레임 ----------
  St.init = function (w, m) {
    who = w; mode = m; close();
    while (cust.length) dropCust(cust[0]);
    for (const k in tags) tags[k].sp.visible = false;
    for (const k in peerGoods) delete peerGoods[k];
    const d = lsGet('jc-stall-' + w); goods = {};
    if (d && typeof d === 'object') for (const k in d) if (/^\d+,\d+,\d+$/.test(k) && Array.isArray(d[k])) { const l = d[k].filter(itemOk).slice(0, MAX).map(g => ({ k: g.k, i: g.i | 0 })); if (l.length) goods[k] = l; }
  };
  St.update = function (dt, o) {
    if (mode !== 'kingdom') { if (added) grp.visible = false; return; }
    time += dt; grp.visible = true;
    if (openAt && (W.get(openAt.x, openAt.y, openAt.z) !== B.STALL || Math.hypot(P.x - openAt.x - 0.5, P.z - openAt.z - 0.5) > 8 || (o && o.cityView))) close();
    sendT -= dt; if (sendT <= 0) { sendT = 8; sendCounts(); }
    shopTick(dt); custTick(dt); drawTags();
    if (openAt) { const tg = together(openAt.k); if (tg !== openAt.tg) { openAt.tg = tg; render(); } }
  };
  G.Net.on('stall/', 'stall/+', d => { if (mode === 'kingdom') onStall(d); });
  G.Net.on('stpay/', 'stpay/+', d => { if (mode === 'kingdom') onPay(d); });
  St._dbg = () => ({ goods, peerGoods, cust: cust.length, nextAt, time });
  St._test = { onStall, onPay, spawnCust, buy };
})(window.G);
