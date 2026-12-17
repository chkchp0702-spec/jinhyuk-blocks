// J-City — 새 놀이 12/17 저녁: 🐶 우리 강아지 재주 부리기 (J12/17-4) · 왕국
// 내 강아지를 바라보면(4.5칸 안) 아래에 [🐾 재주] → 재주 고르기: 🪑 앉아 · 🐾 손 · 🌀 빙글 · ⬆ 점프
//   처음엔 고개만 갸웃(?) → 두 번째는 반쯤 → 세 번째에 "배웠어요!" (뼈다귀 간식은 공짜, 틀림·벌 없음)
//   배운 재주는 언제든 바로 해요. 배운 재주는 강아지 머리 위에 잠깐 아이콘으로 떠요. 저장 'jc-trick-<누구>'
// 🐶🐶 같이 재주: 형제 강아지가 6칸 안에 있으면 — 둘 중 한 명만 눌러도 두 강아지가 '둘 다 아는 재주'를 같이 해요 + 하트
//   형제 화면에도 내 강아지 재주가 보여요(신호 'trick'). 배운 재주 목록은 'trks'(남겨 두는 신호)로 알려요
window.G = window.G || {};
(function (G) {
  const P = G.P;
  const $ = id => document.getElementById(id);
  const Tk = G.Trick = {};
  let who = null, mode = null, time = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const TR = [
    { k: 'sit', e: '🪑', n: '앉아', T: 1.8 },
    { k: 'paw', e: '🐾', n: '손', T: 2.0 },
    { k: 'spin', e: '🌀', n: '빙글', T: 1.2 },
    { k: 'jump', e: '⬆️', n: '점프', T: 1.0 }
  ];
  const byK = {}; TR.forEach(t => byK[t.k] = t);
  const NEED = 3;
  let prog = {}, peerKnown = [], cd = 0, open = false, nearT = 0, near = false;
  const seen = {};
  const learned = () => TR.filter(t => (prog[t.k] | 0) >= NEED).map(t => t.k);
  const dogs = () => G.Fun && G.Fun.dog ? G.Fun.dog() : null;
  const peerDog = () => { const d = G.Fun && G.Fun.peerDog ? G.Fun.peerDog(other()) : null; return d && d.g.visible ? d : null; };

  // ---------- 머리 위 그림 (? · 배운 재주 아이콘) ----------
  function bubble(text) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, fog: false, transparent: true }));
    sp.scale.set(0.8, 0.8, 1); sp.renderOrder = 13; sp.visible = false; sp.position.y = 1.75; sp.userData.c = c; draw(sp, text); return sp;
  }
  function draw(sp, text) {
    if (sp.userData.text === text) return; sp.userData.text = text;
    const g = sp.userData.c.getContext('2d'); g.clearRect(0, 0, 128, 128);
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 6; g.beginPath(); g.arc(64, 60, 50, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(52, 106); g.lineTo(64, 124); g.lineTo(76, 106); g.fill();
    g.font = (text === '?' ? 'bold 70px' : '58px') + ' Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e0508f'; g.fillText(text, 64, 64);
    sp.material.map.needsUpdate = true;
  }
  function bub(d) { if (!d.tkBub) { d.tkBub = bubble('?'); d.g.add(d.tkBub); } return d.tkBub; }

  // ---------- 재주 시작 (lvl 0 갸웃 · 1 반쯤 · 2 다 함) ----------
  function start(d, k, lvl) {
    if (!d || !byK[k]) return;
    const t = byK[k];
    d.trk = { k, lvl, t: lvl === 0 ? 1.4 : t.T, T: lvl === 0 ? 1.4 : t.T, r0: d.g.rotation.y };
    const b = bub(d); draw(b, lvl === 0 ? '?' : t.e); b.visible = true;
    if (lvl === 2) { d.wag = t.T + 0.8; snd('woof'); }
  }
  // fun.js stepDog 끝에서 매 프레임 불러요: 몸·다리·위치를 재주 모양으로 덮어써요
  Tk.pose = function (d, dt) {
    const s = d.trk; s.t -= dt;
    const u = 1 - Math.max(0, s.t) / s.T, a = Math.max(0, Math.min(1, u / 0.18, (1 - u) / 0.18)), L = s.lvl === 1 ? 0.5 : 1;
    if (d.tkBub) d.tkBub.position.y = 1.75 + Math.sin(time * 5) * 0.05;
    if (s.lvl === 0) { // 고개만 갸웃갸웃 "?"
      d.head.rotation.z = Math.sin(u * Math.PI * 2) * 0.45; d.body.rotation.x = -0.22;
    } else if (s.k === 'sit' || s.k === 'paw') {
      const k = a * L;
      d.body.rotation.x = -0.55 * k; d.g.position.y -= 0.1 * k;
      d.legs[2].rotation.x = d.legs[3].rotation.x = 1.1 * k; d.legs[0].rotation.x = d.legs[1].rotation.x = -0.45 * k;
      if (s.k === 'paw') { d.legs[0].rotation.x = -0.45 * k - 1.3 * k + Math.sin(time * 9) * 0.18 * k; d.head.rotation.z = 0.12 * k; }
    } else if (s.k === 'spin') {
      d.g.rotation.y = s.r0 + Math.PI * 2 * L * Math.min(1, u * 1.15);
      d.g.position.y += Math.abs(Math.sin(u * Math.PI * 3)) * 0.12;
    } else if (s.k === 'jump') {
      const h = Math.sin(Math.min(1, u) * Math.PI);
      d.g.position.y += h * 1.25 * L; d.body.rotation.x = -0.35 * Math.cos(u * Math.PI) * L;
      for (const l of d.legs) l.rotation.x = 0;
      d.legs[0].rotation.x = d.legs[1].rotation.x = -0.6 * h; d.legs[2].rotation.x = d.legs[3].rotation.x = 0.6 * h;
    }
    if (s.t <= 0) {
      if (s.lvl === 2) { G.Fun.dogSay(d, 'heart', 1.2); G.FX.pop(d.x, d.y + 1, d.z, 0xff6fa8, 10, 2); }
      if (s.k === 'spin') d.g.rotation.y = s.r0;
      d.trk = null; if (d.tkBub) d.tkBub.visible = false;
    }
  };

  // ---------- 가르치기 · 하기 ----------
  function teach(k) {
    const d = dogs(); if (!d || !G.Fun.hasPet()) return;
    if (cd > 0 || d.trk) return;
    const t = byK[k], n = prog[k] | 0;
    cd = 0.6;
    if (n >= NEED) { start(d, k, 2); send(k, 2); render(); return; }
    const lvl = n === 0 ? 0 : n === 1 ? 1 : 2;
    prog[k] = n + 1; lsSet('jc-trick-' + who, prog);
    G.FX.pop(d.x, d.y + 0.9, d.z, 0xffe7b0, 6, 1.4); // 🦴 냠
    start(d, k, lvl); send(k, lvl);
    if (lvl === 0) { snd('oops'); G.toast('🦴 냠냠! 강아지가 고개를 갸웃… "' + t.n + '"이 뭐지? 한 번 더 가르쳐 봐요'); }
    else if (lvl === 1) { snd('pop'); G.toast('🦴 오! 반쯤 했어요! 한 번만 더 하면 "' + t.n + '" 배워요'); }
    else {
      snd('yay'); G.FX.fireworks(d.x, d.y + 3, d.z, 3);
      const all = learned().length === TR.length;
      G.toast('🎉 강아지가 "' + t.e + ' ' + t.n + '"를 배웠어요!' + (all ? ' 재주 4가지 다 배웠어요! 👑' : ''));
      pubKnown();
    }
    render();
  }
  function together() {
    const d = dogs(), pd = peerDog();
    if (!d || !pd) { G.toast('🐶🐶 ' + name(other()) + '네 강아지가 가까이 있어야 해요'); return; }
    if (cd > 0 || d.trk) return;
    const mine = learned(), both = mine.filter(k => peerKnown.includes(k));
    if (!both.length) { G.toast('🐶🐶 둘 다 아는 재주가 아직 없어요. 같은 재주를 하나 가르쳐 봐요! (' + name(other()) + ': ' + (peerKnown.length ? peerKnown.map(k => byK[k].e).join(' ') : '아직 없음') + ')'); return; }
    const k = both[(Math.random() * both.length) | 0];
    cd = 2.5;
    doTogether(k);
    if (!G.Net.off && G.Net.started) G.Net.pub('trick/' + who, { from: who, k, both: 1 }, false);
  }
  function doTogether(k) {
    const d = dogs(), pd = peerDog();
    if (d) start(d, k, 2);
    if (pd) start(pd, k, 2);
    if (d && pd) {
      setTimeout(() => { G.FX.pop((d.x + pd.x) / 2, d.y + 1.6, (d.z + pd.z) / 2, 0xff6fa8, 22, 3); snd('clap'); }, byK[k].T * 1000);
      G.toast('🐶🐶 두 강아지가 같이 "' + byK[k].e + ' ' + byK[k].n + '"! 최고의 강아지 친구예요 💕');
    }
  }
  function send(k, lvl) { if (!G.Net.off && G.Net.started && G.Net.peerOnline(other())) G.Net.pub('trick/' + who, { from: who, k, lvl }, false); }
  function pubKnown() { if (!G.Net.off && G.Net.started) G.Net.pub('trks/' + who, { from: who, l: learned() }, true); }
  function onTrick(d) {
    if (!d || d.from !== other() || !byK[d.k]) return;
    const key = d.from + ':' + d.q; if (seen[key]) return; seen[key] = 1;
    if (d.both) { doTogether(d.k); return; }
    const pd = peerDog(); if (pd && !pd.trk) start(pd, d.k, Math.max(0, Math.min(2, d.lvl | 0)));
  }
  function onKnown(d) {
    if (!d || d.from !== other() || !Array.isArray(d.l)) return;
    peerKnown = d.l.filter(k => byK[k]); if (open) render();
  }

  // ---------- 단추 · 고르기 창 ----------
  function render() {
    const box = $('trickPick'); if (!box) return;
    const pd = peerDog();
    box.innerHTML = '<div>' +
      TR.map(t => { const n = Math.min(NEED, prog[t.k] | 0), ok = n >= NEED; return `<button data-k="${t.k}" class="${ok ? 'ok' : ''}"><span>${t.e}</span>${t.n}<small>${ok ? '⭐ 배웠어요' : '●'.repeat(n) + '○'.repeat(NEED - n)}</small></button>`; }).join('') +
      `<button data-k="two" class="${pd ? '' : 'off'}"><span>🐶🐶</span>같이 재주<small>${pd ? name(other()) + '네랑' : '형제 강아지 오면'}</small></button>` +
      '<button data-k="x"><span>✕</span>닫기<small>&nbsp;</small></button></div>';
  }
  function show(on) {
    open = on; const box = $('trickPick'); if (!box) return;
    box.hidden = !on; if (on) { render(); G.toastOnce('trickhow', '🐾 재주를 골라요! 세 번 가르치면 배워요 (간식은 공짜)', 30); if (document.exitPointerLock) document.exitPointerLock(); }
  }
  function btnTick(dt, o) {
    const b = $('bTrick'); if (!b) return;
    const d = dogs();
    const blocked = mode !== 'kingdom' || !d || !G.Fun.hasPet() || o.cityView || !$('bUse').hidden || !$('bFish').hidden || !$('ctx').hidden;
    nearT -= dt;
    if (nearT <= 0 && !blocked) {
      nearT = 0.2;
      const dx = d.x - P.x, dz = d.z - P.z, dist = Math.hypot(dx, dz);
      const fwd = new THREE.Vector3(); G.cam.getWorldDirection(fwd);
      const ang = Math.abs(Math.atan2(fwd.x * dz - fwd.z * dx, fwd.x * dx + fwd.z * dz));
      near = dist < 4.5 && (ang < 0.9 || dist < 1.6);
    }
    const vis = !blocked && (near || open);
    b.hidden = !vis || open;
    if (!vis && open) show(false);
    if (open && Math.random() < dt * 2) { // 형제 강아지가 오고 가면 '같이 재주' 단추 새로
      const two = $('trickPick').querySelector('[data-k=two]'); if (two && two.classList.contains('off') === !!peerDog()) render();
    }
  }

  // ---------- 시작 · 매 프레임 ----------
  Tk.init = function (w, m) {
    who = w; mode = m; cd = 0; near = false; peerKnown = [];
    prog = lsGet('jc-trick-' + w) || {};
    show(false); const b = $('bTrick'); if (b) b.hidden = true;
    if (m === 'kingdom') setTimeout(pubKnown, 2500);
  };
  Tk.update = function (dt, o) {
    if (!mode) return;
    time += dt; cd = Math.max(0, cd - dt);
    btnTick(dt, o || {});
  };
  const ui = () => {
    const b = $('bTrick'), box = $('trickPick'); if (!b || !box) return;
    b.addEventListener('click', e => { e.stopPropagation(); show(!open); });
    box.addEventListener('pointerdown', e => e.stopPropagation());
    box.addEventListener('click', e => {
      e.stopPropagation();
      const t = e.target.closest('button[data-k]'); if (!t) return;
      const k = t.dataset.k;
      if (k === 'x') show(false); else if (k === 'two') together(); else teach(k);
    });
  };
  ui();
  G.Net.on('trick/', 'trick/+', d => { if (mode === 'kingdom') onTrick(d); });
  G.Net.on('trks/', 'trks/+', d => { if (mode === 'kingdom') onKnown(d); });
  Tk._dbg = () => ({ prog, peerKnown, near, open, learned: learned() });
  Tk._test = { teach, together, onTrick, onKnown, start };
})(window.G);
