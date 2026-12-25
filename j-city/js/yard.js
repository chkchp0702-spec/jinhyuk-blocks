// J-City — 놀이 마당 공통 도우미 (12/18 저녁): 🐻 무궁화 꽃이 피었습니다(mugung.js) · 🧽 스펀지 벽(sponge.js)
// 시작 블록 값에 마당 방향 4가지가 들어 있어요(줄다리기와 같은 방식). 둘이 같은 번호(id)로 놀아서
//   "곰이 언제 도는지 · 벽 구멍이 어디인지"는 번호로 똑같이 계산하고, 신호로는 시각(t)과 내 모습(x)만 0.4초마다 보내요
// 방장이 따로 없어서 한 명이 나가도 남은 사람이 이어서 해요. 둘이 동시에 시작하면 진혁이 것으로 모여요
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P;
  const $ = id => document.getElementById(id);
  const Y = G.Yard = {};
  const DIRS = Y.DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const games = [];
  // 밖에서 보는 화면을 쓰는 놀이들(동물 탑·줄넘기·얼굴 벽·왕케이크): game.js 카메라가 물어봐요
  Y.views = []; Y.cam = cam => { let on = false; for (const v of Y.views) if (!on) on = v.cam(cam); return on; }; Y.viewing = () => Y.views.some(v => v.viewing());
  Y.snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  Y.josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  // 번호 → 늘 같은 무작위 (두 기기가 똑같은 값을 얻어요)
  Y.rnd = (id, n) => { let h = 2166136261; const s = id + ':' + n; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  // 왕국 낮 손님: 하루에 한 가지씩 돌아가며 와요 (꼬마 소방대 → 목욕 골렘 → 아기 오리 → 커다란 알 → 생일 왕케이크 → 꼬마 탐정 → 꼬마 우체부 → 낙엽 산더미)
  Y.today = day => ['rescue', 'bath', 'ducks', 'egg', 'cake', 'detective', 'mail', 'leaves'][day % 8];
  // 우리 마을 둘레 평평한 빈터 찾기 (건물·나무·물이 없는 곳): cx,cz 에서 r0~r1 칸, 반지름 h 칸짜리 네모
  const SOFT = new Set([W.B.GRASS, W.B.DIRT, W.B.SAND, W.B.ROAD, W.B.COBBLE, W.B.FARM]);
  Y.inBld = (x, z, m) => G.City.blds.some(b => { const d = G.DEFS[b.t]; return d && x >= b.x - m && x < b.x + d.w + m && z >= b.z - m && z < b.z + d.d + m; });
  Y.groundOk = (x, z) => { const y = W.topSolid(x, z); return y > 0 && y < W.SY - 8 && SOFT.has(W.get(x, y, z)) && !W.get(x, y + 1, z) && !W.get(x, y + 2, z) && !W.get(x, y + 3, z) ? y + 1 : 0; };
  Y.flat = function (cx, cz, r0, r1, h) {
    for (let t = 0; t < 400; t++) {
      const r = r0 + (r1 - r0) * t / 400, a = t * 2.399, x = Math.floor(cx + Math.cos(a) * r), z = Math.floor(cz + Math.sin(a) * r), y = Y.groundOk(x, z);
      if (!y || Math.hypot(x + 0.5 - P.x, z + 0.5 - P.z) < h + 2) continue;
      let ok = true;
      for (let i = -h; i <= h && ok; i++) for (let j = -h; j <= h; j++) if (Y.groundOk(x + i, z + j) !== y || Y.inBld(x + i, z + j, 0)) { ok = false; break; }
      if (ok) return { x: x + 0.5, y, z: z + 0.5 };
    }
    return null;
  };
  // 머리 위 말풍선 글씨 (한 장을 돌려 써요)
  Y.tag = function (text, w) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(8, 8, 240, 78, 30) : g.rect(8, 8, 240, 78); g.fill(); g.stroke(); g.font = '46px Jua, sans-serif'; g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 50); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false, transparent: true })); s.scale.set(w, w * 0.375, 1); s.renderOrder = 10; return s; };
  Y.arrow = (x, z) => ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'][((P.yaw - Math.atan2(-(x - P.x), -(z - P.z))) / (Math.PI / 4) % 8 + 8.5) % 8 | 0];
  Y.VC = new THREE.MeshLambertMaterial({ vertexColors: true });
  Y.merge = function (list) { // [가로, 높이, 깊이, 색, x, y, z]
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const b of list) {
      const g = new THREE.BoxGeometry(b[0], b[1], b[2]).toNonIndexed(); g.translate(b[4], b[5], b[6]); c.setHex(b[3]);
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeBoundingSphere(); return geo;
  };
  Y.busy = () => games.some(g => g.busy());

  // o: { pre 신호 이름, base 시작 블록 값, f0·r0 시작 블록 자리, icon, title, play 단추 글자, slot {누구:[f,r]}, tip,
  //      extras() 내 모습, begin(ss), end(ss), step(dt, ss), draw(dt, y, ss), hud(ss) → {big, cls, small, btn}, press(ss) }
  Y.make = function (o) {
    const M = {};
    let who = null, mode = null, time = 0, ss = null, yard = null, scanT = 0, sendT = 0, again = null, lastQ = 0;
    const ended = {};
    const name = w => G.Net.name(w), other = () => G.Net.other(who);
    const is = v => v >= o.base && v <= o.base + 3;
    const yardOf = (x, y, z) => { const v = W.get(x, y, z); return is(v) ? { x, y, z, d: v - o.base } : null; };
    const same = (a, b) => a && b && a.x === b.x && a.y === b.y && a.z === b.z;
    M.at = (y, f, r) => { const [fx, fz] = DIRS[y.d]; return { x: y.x + 0.5 + (f - o.f0) * fx - (r - o.r0) * fz, z: y.z + 0.5 + (f - o.f0) * fz + (r - o.r0) * fx }; };
    M.rel = (y, x, z) => { const [fx, fz] = DIRS[y.d], dx = x - y.x - 0.5, dz = z - y.z - 0.5; return { f: o.f0 + dx * fx + dz * fz, r: o.r0 - dx * fz + dz * fx }; };
    const pub = (inn, extra) => { if (!G.Net.off && G.Net.started && ss) G.Net.pub(o.pre + '/' + who, Object.assign({ from: who, id: ss.id, at: [ss.y.x, ss.y.y, ss.y.z], t: +ss.t.toFixed(2), in: inn, x: inn ? o.extras(ss) : 0 }, extra), false); };
    M.duo = () => !!ss && ss.pT > time - 3.5;
    M.who = () => who; M.name = () => name(other()); M.time = () => time;
    M.send = extra => pub(1, extra);
    M.put = (f, r) => { const p = M.at(ss.y, f, r); if (P.hit(p.x, ss.y.y + 0.02, p.z, 1.7)) return false; P.x = p.x; P.z = p.z; P.y = ss.y.y + 0.02; P.vy = 0; return true; };

    function enter() {
      const [f, r] = o.slot[who] || o.slot.jh;
      if (P.crouch) { P.setCrouch(false); G.ui && G.ui.syncMove && G.ui.syncMove(); }
      if (!M.put(f, r)) { G.toast(o.icon + ' 마당 위가 막혀 있어요. 블록을 치우고 다시 해요'); return false; }
      const [fx, fz] = DIRS[ss.y.d];
      P.yaw = Math.atan2(-fx, -fz); P.pitch = 0;
      ss.in = true; again = null; sendT = 0; o.begin(ss);
      return true;
    }
    function start(y) {
      ss = { id: (Math.random() * 1e9 | 0).toString(36), y, t: 0, in: false, pT: -99, pd: {} };
      if (!enter()) { ss = null; return; }
      Y.snd('click');
      const on = !G.Net.off && G.Net.started && G.Net.peerOnline(other());
      G.toast(o.icon + ' ' + o.tip + (on ? ' · ' + name(other()) + '도 시작 블록을 누르면 같이 해요' : ''));
    }
    function join() {
      if (!enter()) return;
      Y.snd('yay'); G.toast('🤝 ' + Y.josa(name(other()), '이랑', '랑') + ' 같이 해요! ' + o.tip);
    }
    function go(y) { if (ss && same(ss.y, y) && M.duo() && !ss.end) join(); else { ss = null; start(y); } }
    M.quit = function (msg) {
      if (!ss || !ss.in) return;
      pub(0); ended[ss.id] = M.duo() ? 0 : 1; o.end(ss); ss.in = false;
      if (!M.duo()) ss = null;
      if (msg) G.toast(msg);
    };
    // 한 판 끝: 3초쯤 축하하고 [한 번 더!]
    M.finish = function () { if (ss && !ss.end) { ss.end = 0.001; ended[ss.id] = 1; sendT = 0; } };

    M.owns = v => is(v) && mode === 'creative';
    M.cls = 'tug';
    M.label = t => ss && same(ss.y, t) && M.duo() && !ss.end ? '🤝 같이 하기' : o.icon + ' ' + o.play;
    M.busy = () => !!(ss && ss.in);
    M.useBlock = function (t) {
      if (mode !== 'creative') return false;
      const y = yardOf(t.x, t.y, t.z); if (!y || Y.busy() || P.zipRide || P.pig) return true;
      if (P.fly) { G.toast(o.icon + ' 날기를 끄고 해요'); return true; }
      go(y); return true;
    };

    function onMsg(d) {
      if (mode !== 'creative' || !d || d.from !== other() || !(d.q > lastQ) || !Array.isArray(d.at)) return;
      lastQ = d.q;
      const y = yardOf(d.at[0] | 0, d.at[1] | 0, d.at[2] | 0), t = +d.t; if (!y || !Number.isFinite(t)) return;
      const id = String(d.id).slice(0, 12);
      if (!d.in) {
        if (ss && ss.id === id) { if (ss.in) { if (M.duo()) G.toast(o.icon + ' ' + Y.josa(name(d.from), '이가', '가') + ' 그만했어요. 혼자 이어서 해요'); ss.pT = -99; ss.pd = {}; } else ss = null; }
        return;
      }
      if (ss && ss.id !== id) {
        if (ss.in) {
          if (!same(ss.y, y) || ss.end || ended[id] || who === 'jh') return;
          ss.id = id; ss.t = t; o.begin(ss); // 둘이 동시에 시작 → 진혁이 것으로 모아요
        } else ss = null;
      }
      if (!ss) {
        if (ended[id]) return;
        ss = { id, y, t, in: false, pT: -99, pd: {} };
        if (Math.hypot(P.x - y.x, P.z - y.z) < 60) G.toast(o.icon + ' ' + Y.josa(name(d.from), '이가', '가') + ' ' + o.title + '! 시작 블록을 누르면 같이 해요');
      }
      if (ss.in && !M.duo()) { G.toast('🤝 ' + Y.josa(name(d.from), '이가', '가') + ' 같이 해요!'); Y.snd('clap'); }
      ss.pT = time; ss.pd = d.x && typeof d.x === 'object' ? d.x : {};
      if (Math.abs(ss.t - t) > 0.4 && (!ss.in || who === 'jy') && !ss.end) ss.t = t;
      if (d.cheer && ss.in) { G.toast('📣 ' + name(d.from) + ': 힘내라! 할 수 있어!'); Y.snd('clap'); }
    }

    function scan() {
      let best = null, bd = 70; const e = W.edits;
      for (const k in e) { if (!is(e[k])) continue; const c = k.split(',').map(Number), d = Math.hypot(P.x - c[0], P.z - c[2]); if (d < bd && is(W.get(c[0], c[1], c[2]))) { bd = d; best = c; } }
      yard = best ? yardOf(best[0], best[1], best[2]) : null;
    }
    M.init = function (w, m) {
      if (ss && ss.in) o.end(ss);
      who = w; mode = m; ss = null; again = null; yard = null; scanT = 0; lastQ = 0;
      o.draw(0, null, null);
    };
    M.update = function (dt, f) {
      if (mode !== 'creative') return;
      time += dt;
      scanT -= dt; if (scanT <= 0) { scanT = 1; scan(); }
      if (ss && !yardOf(ss.y.x, ss.y.y, ss.y.z)) { const was = ss.in; if (was) { o.end(ss); G.toast(o.icon + ' 시작 블록이 없어져서 끝났어요'); } ss = null; }
      if (ss && ss.in && f && f.cityView) M.quit(o.icon + ' 그만했어요');
      if (ss && ss.in && P.fly) { P.fly = false; P.vy = 0; G.ui && G.ui.syncMove && G.ui.syncMove(); G.toastOnce('yfly', o.icon + ' 노는 동안에는 날 수 없어요', 4); }
      if (ss && ss.in && (P.pig || (P.zipRide && !P.zipRide.yard))) M.quit();
      if (ss) {
        ss.t += dt;
        if (ss.end) ss.end += dt;
        if (ss.in && dt > 0) { o.step(dt, ss); if (ss) { sendT -= dt; if (sendT <= 0) { sendT = 0.4; pub(1); } } }
        else if (!ss.in && time - ss.pT > 3.5) ss = null;
      }
      if (ss && ss.in && ss.end > 4) { const y = ss.y; o.end(ss); ss = null; again = { y, until: time + 12 }; }
      if (again && (time > again.until || Math.hypot(P.x - again.y.x, P.z - again.y.z) > 24 || !yardOf(again.y.x, again.y.y, again.y.z))) again = null;
      const y = ss ? ss.y : yard;
      o.draw(dt, y && Math.hypot(P.x - y.x, P.z - y.z) < 90 ? y : null, ss);
    };
    M.view = () => (ss && ss.in ? Object.assign({ x: 1 }, o.hud(ss)) : again && !P.zipRide && !P.fly ? { big: '', small: '', btn: o.icon + ' 한 번 더!', x: 1 } : null);
    M.press = () => { if (ss && ss.in) o.press && o.press(ss); else if (again && !Y.busy()) { const y = again.y; again = null; go(y); } };
    M.close = () => { if (ss && ss.in) M.quit(o.icon + ' 그만했어요'); again = null; };
    M._dbg = () => ({ ss, yard, again, time });
    M._start = y => start(y);
    G.Net.on(o.pre + '/', o.pre + '/+', onMsg);
    games.push(M);
    return M;
  };

  // ---------- 화면 글자·단추 (두 놀이가 같이 써요) ----------
  let cur = null;
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  Y.ui = function (city) {
    const hud = $('yardHud'), bar = $('yardBar'); if (!hud) return;
    let v = null; cur = null;
    if (!city) for (const g of games) { const x = g.view(); if (x && (!v || g.busy())) { v = x; cur = g; } }
    hud.hidden = !v || (!v.big && !v.small); bar.hidden = !v;
    document.body.classList.toggle('yarding', Y.busy());
    if (!v) return;
    set($('yardBig'), v.big || ''); $('yardBig').className = v.cls || ''; set($('yardSmall'), v.small || '');
    const b = $('yardGo'); b.hidden = !v.btn; if (v.btn) set(b, v.btn);
  };
  if ($('yardGo')) $('yardGo').addEventListener('click', e => { e.stopPropagation(); if (cur) cur.press(); });
  if ($('yardX')) $('yardX').addEventListener('click', e => { e.stopPropagation(); if (cur) cur.close(); });
})(window.G);
