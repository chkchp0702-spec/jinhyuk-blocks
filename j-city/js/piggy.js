// J-City — 새 놀이 12/18: 🐨 어부바! (J12/18-2) · 왕국·창조
// 형제 옆(2.6칸)에서 [🐨 업히기] → 형제 화면에 "업히고 싶대요! [좋아!] [다음에]" → 좋아! 하면 등에 찰싹 매달려 같이 다녀요
// 업은 사람이 걷고 뛰고 날고 짚라인을 타도 같이 가요. 업힌 사람은 둘러보기만 하고, 몬스터가 못 때려요
// 둘 다 언제든 [🙋 내리기] · [🔄 바꾸기](업은 사람↔업힌 사람). 형제 연결이 3초 끊기면 저절로 내려요
// 신호 'pig/'(부탁·좋아·다음에·내리기·바꾸기) + 위치 신호에 g(1 업힘 · 2 업음) — 서로 상태가 3초 어긋나면 저절로 풀려요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P;
  const $ = id => document.getElementById(id);
  const Pg = G.Piggy = {};
  const NEAR = 2.6, UP = 0.75, BACK = 0.36, ASKCD = 10, LOST = 3000;
  let who = null, mode = null, time = 0, role = 0, askT = 0, askAt = -99, asked = 0, since = 0, badT = 0;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const seen = {};
  const dup = d => { const k = d.from + ':' + d.q; if (seen[k]) return true; seen[k] = 1; return false; };
  const pub = k => { if (!G.Net.off && G.Net.started) G.Net.pub('pig/' + who, { from: who, to: other(), k }, false); };
  const peer = () => { const o = G.Net.peers && G.Net.peers[other()]; return o && o.online && o.mesh && o.mesh.visible ? o : null; };
  const near = () => { const o = peer(); return !!o && Math.hypot(o.x - P.x, o.z - P.z) < NEAR && Math.abs(o.y - P.y) < 2.2; };
  const free = () => !role && !P.zipRide && !P.fly && !(G.Play && G.Play.stampOn && G.Play.stampOn());

  Pg.riding = () => role === 1;
  Pg.busy = () => role === 1;
  Pg.safe = () => role === 1;

  // ---------- 업히기 · 업기 · 내리기 ----------
  function set(r) {
    role = r; P.pig = r; since = time; badT = 0; asked = 0; askT = 0;
    document.body.classList.toggle('piggy', r === 1);
  }
  function labels(o, on) { if (o && o.mesh) for (const c of o.mesh.children) if (c.isSprite) c.visible = on; } // 업힌 동안 코앞의 이름표는 숨겨요
  function mount() {
    const o = peer(); if (!o || P.zipRide) return false;
    if (P.crouch) P.setCrouch(false);
    set(1); P.fly = false; P.vy = 0; P.zipRide = ride; P.yaw = o.yaw; P.pitch = -0.1;
    snd('boing'); G.FX.pop(o.x, o.y + 2, o.z, 0xff8fb5, 14, 1.8);
    G.toast('🐨 찰싹! ' + name(other()) + ' 등에 업혔어요. 둘러보며 구경해요');
    return true;
  }
  function carry() {
    set(2); snd('boing'); G.FX.pop(P.x, P.y + 2, P.z, 0xff8fb5, 14, 1.8);
    G.toast('🐨 ' + josa(name(other()), '을', '를') + ' 업었어요! 같이 구경 다녀요');
  }
  function ride(dt) {
    const o = peer(); if (!o) return;
    const s = Math.sin(o.yaw), c = Math.cos(o.yaw);
    P.x = o.x + s * BACK; P.z = o.z + c * BACK; P.y = o.y + UP; P.vy = 0; P.ground = false;
  }
  function off(msg) {
    if (!role) return;
    const was = role, o = G.Net.peers && G.Net.peers[other()];
    labels(o, true); set(0);
    if (was === 1) {
      if (P.zipRide === ride) P.zipRide = null;
      P.vy = 0;
      // 빈칸에 사뿐: 등 뒤 → 옆 → 업은 사람 자리
      if (o) {
        const s = Math.sin(o.yaw), c = Math.cos(o.yaw);
        const spot = [[s, c], [c, -s], [-c, s], [-s, -c], [0, 0]].map(([x, z]) => [o.x + x * 0.8, o.y, o.z + z * 0.8]).find(p => !P.hit(p[0], p[1] + 0.02, p[2], 1.7));
        if (spot) { P.x = spot[0]; P.y = spot[1] + 0.02; P.z = spot[2]; } else { P.x = o.x; P.y = o.y; P.z = o.z; }
      }
      let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 8) P.y = Math.floor(P.y) + 1;
    }
    if (msg) G.toast(msg);
  }
  function swap() {
    if (role === 1) { off(); carry(); }
    else if (role === 2) { set(0); if (!mount()) pub('off'); }
  }

  // ---------- 신호 ----------
  function onMsg(d) {
    if (!mode || mode === 'war' || !d || d.from !== other() || d.to !== who || dup(d)) return;
    if (d.k === 'ask') {
      if (role || !peer()) return;
      asked = 10; snd('pop');
    } else if (d.k === 'yes') {
      if (askT <= 0 || role) { if (!role) pub('off'); return; }
      askT = 0;
      if (P.zipRide || !mount()) pub('off');
    } else if (d.k === 'no') { if (askT > 0) { askT = 0; G.toast('🐨 ' + name(other()) + ': 다음에 업어 줄게!'); } }
    else if (d.k === 'off') { if (role) off('🙋 사뿐! 내렸어요'); }
    else if (d.k === 'swap') { if (role) { swap(); } }
  }
  function ask() {
    if (!near() || !free()) return;
    if (time - askAt < ASKCD) { G.toastOnce('pigcd', '🐨 조금만 기다렸다가 다시 부탁해요', 2); return; }
    askAt = time; askT = 10; pub('ask'); snd('click');
    G.toast('🐨 ' + name(other()) + '에게 "업어 줘~" 하고 부탁했어요');
  }
  function btn(id, f) { const b = $(id); if (b) b.addEventListener('click', e => { e.stopPropagation(); f(); }); }
  btn('bPig', ask);
  btn('pigYes', () => { if (asked <= 0 || role) return; if (P.zipRide && !P.zip) { G.toast('🐨 지금은 업을 수 없어요. 일어나서 다시 해요'); return; } asked = 0; pub('yes'); carry(); });
  btn('pigNo', () => { asked = 0; pub('no'); });
  btn('pigOff', () => { if (!role) return; pub('off'); off('🙋 사뿐! 내렸어요'); });
  btn('pigSwap', () => {
    if (!role || time - since < 1) return;
    if (role === 2 && P.zipRide) { G.toast('🐨 땅에 내려서 바꿔요'); return; }
    if (P.fly) { G.toast('🐨 날기를 끄고 바꿔요'); return; }
    pub('swap'); swap();
  });

  function ui(city) {
    const b = $('bPig'), a = $('pigAsk'), r = $('pigBar'); if (!b) return;
    b.hidden = city || !free() || askT > 0 || asked > 0 || !near();
    a.hidden = city || asked <= 0 || !!role;
    if (!a.hidden) { const t = '🐨 ' + josa(name(other()), '이가', '가') + ' 업히고 싶대요!'; if ($('pigTxt').textContent !== t) $('pigTxt').textContent = t; }
    r.hidden = city || !role;
  }

  // ================= 시작 · 매 프레임 (Net.update 다음에 불려요) =================
  Pg.init = function (w, m) {
    if (P.zipRide === ride) P.zipRide = null;
    who = w; mode = m; askT = asked = 0; set(0);
    for (const id of ['bPig', 'pigAsk', 'pigBar']) { const el = $(id); if (el) el.hidden = true; }
  };
  Pg.update = function (dt, o) {
    if (!mode || mode === 'war') return;
    time += dt;
    if (askT > 0) askT -= dt;
    if (asked > 0) asked -= dt;
    if (role) {
      const p = G.Net.peers[other()];
      // 연결이 끊기거나(3초), 형제 쪽 상태가 안 맞으면(3초) 저절로 내려요
      const want = role === 1 ? 2 : 1;
      if (p && p.pig !== want) badT += dt; else badT = 0;
      if (!p || !p.online || performance.now() - p.last > LOST || badT > 3) off('🙋 ' + josa(name(other()), '이랑', '랑') + ' 떨어져서 내렸어요');
      else if (role === 1) {
        if (o && o.cityView) { pub('off'); off('🙋 사뿐! 내렸어요'); }
        else if (P.zipRide !== ride) { pub('off'); off(); }
        else labels(p, false);
      } else if (p.mesh) { // 업은 쪽 화면: 형제를 내 등에 딱 붙여 그려요
        const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
        p.mesh.position.set(P.x + s * BACK, P.y + UP, P.z + c * BACK); p.mesh.rotation.y = P.yaw + Math.PI;
      }
    }
    ui(!!(o && o.cityView));
  };
  G.Net.on('pig/', 'pig/+', onMsg);
  Pg._dbg = () => ({ role, askT, asked, badT });
})(window.G);
