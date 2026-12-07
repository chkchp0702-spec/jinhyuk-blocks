// J-City — 새 놀이: 강아지 친구 · 선물 상자 우편함 · 점프 코스 시계 · 보물 찾기 · 금 왕관
(function (G) {
  const W = G.W, P = G.P, C = G.City, B = W.B, INFO = W.INFO;
  const $ = id => document.getElementById(id);
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const F = G.Fun = {};
  let who = null, mode = null, time = 0;
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const name = w => G.Net.name(w);
  const other = () => G.Net.other(who);
  function textSprite(text, sx) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 5;
    g.beginPath(); g.roundRect ? g.roundRect(8, 6, 240, 64, 24) : g.rect(8, 6, 240, 64); g.fill(); g.stroke();
    g.font = '40px Jua, sans-serif'; g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 40);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }));
    sp.scale.set(sx || 1.6, (sx || 1.6) * 80 / 256, 1); sp.renderOrder = 12; sp.visible = false; return sp;
  }

  // ================= 금 왕관 =================
  F.hasCrown = () => (who && ls.get('jc-crown-' + who)) ? 1 : 0;
  function crownMesh() {
    const g = new THREE.Group(), m = L(0xf2c230);
    g.add(bx(0.54, 0.12, 0.54, m, 0, 0, 0));
    for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) g.add(bx(0.1, 0.18, 0.1, m, x, 0.14, z));
    g.add(bx(0.09, 0.09, 0.03, new THREE.MeshBasicMaterial({ color: 0xff4d6d }), 0, 0.01, 0.28));
    return g;
  }
  function wearCrown(mesh, on) {
    if (!mesh) return;
    if (on && !mesh.userData.crown) { const c = crownMesh(); c.position.y = 1.99; mesh.add(c); mesh.userData.crown = c; }
    if (!on && mesh.userData.crown) { mesh.remove(mesh.userData.crown); mesh.userData.crown = null; }
  }
  F.giveCrown = function (msg) {
    const had = F.hasCrown();
    ls.set('jc-crown-' + who, 1);
    G.toast(msg + (had ? '' : ' (도시 보기·친구 화면에서 보여요)'));
    G.FX.fireworks(P.x, P.y + 4, P.z, 6);
    G.Net.dirty();
  };

  // ================= 강아지 친구 (왕국) =================
  const PET_COL = { jh: [0xb07a45, 0x6b4423], jy: [0xf3ece0, 0xb07a45] };
  F.hasPet = () => (who && ls.get('jc-pet-' + who)) ? 1 : 0;
  function makeDog(w) {
    const [c, e] = PET_COL[w] || PET_COL.jh, m = L(c), m2 = L(e), blk = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(bx(0.42, 0.36, 0.72, m, 0, 0.5, 0));
    const head = new THREE.Group(); head.position.set(0, 0.8, 0.42); body.add(head);
    head.add(bx(0.38, 0.34, 0.34, m, 0, 0, 0), bx(0.2, 0.14, 0.18, m2, 0, -0.06, 0.24), bx(0.08, 0.07, 0.05, blk, 0, -0.01, 0.34),
      bx(0.06, 0.06, 0.02, blk, -0.1, 0.07, 0.175), bx(0.06, 0.06, 0.02, blk, 0.1, 0.07, 0.175),
      bx(0.1, 0.2, 0.12, m2, -0.21, 0.08, -0.02), bx(0.1, 0.2, 0.12, m2, 0.21, 0.08, -0.02));
    const legs = [];
    for (const [x, z] of [[-0.13, 0.24], [0.13, 0.24], [-0.13, -0.24], [0.13, -0.24]]) { const l = new THREE.Group(); l.position.set(x, 0.34, z); l.add(bx(0.12, 0.34, 0.12, m, 0, -0.17, 0)); body.add(l); legs.push(l); }
    const tail = new THREE.Group(); tail.position.set(0, 0.62, -0.36); tail.add(bx(0.08, 0.08, 0.3, m2, 0, 0.08, -0.12)); tail.rotation.x = -0.6; body.add(tail);
    body.add(bx(0.4, 0.08, 0.08, L(w === 'jy' ? 0xe0508f : 0x2f6fd6), 0, 0.66, 0.3));
    const bark = textSprite('멍멍!', 1.3), ask = textSprite('뼈다귀?', 1.3), heart = textSprite('♥ ♥', 1.0);
    for (const s of [bark, ask, heart]) { s.position.y = 1.55; g.add(s); }
    G.scene.add(g);
    return { g, body, legs, tail, bark, ask, heart, x: 0, y: 0, z: 0, ph: Math.random() * 6, wag: 0, barkT: 0, show: 0 };
  }
  const lerpA = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };
  function stepDog(d, tx, tz, dt, keep) {
    const dx = tx - d.x, dz = tz - d.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (dist > 30) { d.x = tx - dx / dist * keep; d.z = tz - dz / dist * keep; d.y = W.ground(d.x, d.z) + 1; }
    else if (dist > keep + 0.05) {
      const sp = Math.min(dist - keep, (dist > 6 ? 7.5 : 4.4) * dt);
      d.x += dx / dist * sp; d.z += dz / dist * sp; moving = sp > 0.0005;
    }
    if (dist > 0.3) d.g.rotation.y = lerpA(d.g.rotation.y, Math.atan2(dx, dz), dt * 10);
    const gy = W.ground(d.x, d.z) + 1;
    d.y = Math.abs(gy - d.y) > 3 ? gy : d.y + (gy - d.y) * Math.min(1, dt * 12);
    d.ph += dt * (moving ? 14 : 2);
    const sw = moving ? Math.sin(d.ph) * 0.7 : 0;
    d.legs[0].rotation.x = sw; d.legs[3].rotation.x = sw; d.legs[1].rotation.x = -sw; d.legs[2].rotation.x = -sw;
    const happy = d.wag > 0; if (happy) d.wag -= dt;
    d.tail.rotation.y = Math.sin(time * (happy ? 24 : 8)) * (happy ? 0.9 : 0.35);
    d.body.rotation.x = moving || happy ? 0 : -0.22;
    const hop = happy ? Math.abs(Math.sin(time * 9)) * 0.35 : moving ? Math.abs(Math.sin(d.ph)) * 0.06 : 0;
    d.g.position.set(d.x, d.y + hop, d.z);
    if (d.show > 0) { d.show -= dt; if (d.show <= 0) d.bark.visible = d.heart.visible = false; }
  }
  function say(d, which, sec) { d.bark.visible = which === 'bark'; d.heart.visible = which === 'heart'; d.show = sec; }
  let myDog = null, strayAt = null;
  const peerDogs = {};
  function petInit() {
    if (mode !== 'kingdom') return;
    myDog = makeDog(who);
    const h = G.home; strayAt = { x: h.x + 5.5, z: h.z + 4.5 };
    if (F.hasPet()) { myDog.x = P.x + 1.5; myDog.z = P.z + 1.5; }
    else { myDog.x = strayAt.x; myDog.z = strayAt.z; myDog.ask.visible = true; }
    myDog.y = W.ground(myDog.x, myDog.z) + 1;
  }
  function givebone() {
    if (!myDog || F.hasPet()) return;
    ls.set('jc-pet-' + who, 1); myDog.ask.visible = false; myDog.wag = 3; say(myDog, 'heart', 2.5);
    G.FX.pop(myDog.x, myDog.y + 1, myDog.z, 0xff6fa8, 24, 3);
    G.toast('🐶 강아지가 친구가 됐어요! 이제 나를 졸졸 따라와요');
    $('ctx').hidden = true; G.Net.dirty();
  }
  function petTick(dt, o) {
    if (!myDog) return;
    const owned = F.hasPet();
    if (owned) {
      // 내 오른쪽 앞에서 같이 걸어요 (화면에 보이게)
      const bxp = P.x - Math.sin(P.yaw) * 2.2 + Math.cos(P.yaw) * 1.1, bzp = P.z - Math.cos(P.yaw) * 2.2 - Math.sin(P.yaw) * 1.1;
      stepDog(myDog, o.cityView ? P.x + 1.2 : bxp, o.cityView ? P.z + 1.2 : bzp, dt, 0.3);
      // 밤에 몬스터가 가까이 오면 멍멍 짖어서 알려줘요
      myDog.barkT -= dt;
      if (o.night && myDog.barkT <= 0 && G.Mon.list.some(m => Math.hypot(m.x - myDog.x, m.z - myDog.z) < 14)) {
        myDog.barkT = 3.5; say(myDog, 'bark', 1.3); myDog.wag = 0.6;
        G.toastOnce('bark', '🐶 멍멍! 강아지가 몬스터를 찾았어요. 조심해요!', 25);
      }
    } else {
      stepDog(myDog, strayAt.x, strayAt.z, dt, 0);
      const near = Math.hypot(P.x - myDog.x, P.z - myDog.z) < 3.2 && !o.cityView;
      $('ctx').hidden = !near;
      myDog.ask.visible = !near;
      if (near) G.toastOnce('dogask', '강아지가 배고픈가 봐요. [🦴 뼈다귀 주기]를 눌러요', 30);
    }
    // 형제 강아지: 형제가 가까이 있으면 그 옆을 따라다녀요
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w];
      const vis = !!(p.pet && p.mesh && p.mesh.visible);
      let d = peerDogs[w];
      if (!vis) { if (d) d.g.visible = false; continue; }
      if (!d) { d = peerDogs[w] = makeDog(w); d.x = p.x + 1; d.z = p.z + 1; d.y = W.ground(d.x, d.z) + 1; }
      d.g.visible = true;
      stepDog(d, p.x - Math.sin(p.yaw) * 2.2 + Math.cos(p.yaw) * 1.1, p.z - Math.cos(p.yaw) * 2.2 - Math.sin(p.yaw) * 1.1, dt, 0.4);
      // 두 강아지가 만나면 꼬리 흔들며 같이 뛰어놀아요
      if (owned && Math.hypot(d.x - myDog.x, d.z - myDog.z) < 5) {
        d.wag = myDog.wag = 1.2;
        if (myDog.show <= 0 && Math.random() < dt * 0.8) { say(myDog, 'heart', 1.2); say(d, 'heart', 1.2); G.FX.pop((d.x + myDog.x) / 2, myDog.y + 1, (d.z + myDog.z) / 2, 0xff6fa8, 8, 2); }
        G.toastOnce('dogs', '🐶🐶 강아지 둘이 만나서 꼬리를 흔들며 신나게 놀아요!', 120);
      }
    }
  }

  // ================= 선물 상자 우편함 (왕국·창조) =================
  const wk = () => (mode === 'kingdom' ? 'k' : 'c') + '-' + who;
  let mail = [], seen = {}, out = [], outT = 8;
  function giftLoad() {
    mail = ls.get('jc-mail-' + wk()) || []; seen = ls.get('jc-gseen-' + wk()) || {};
    out = (ls.get('jc-gout-' + wk()) || []).filter(g => Date.now() - g.ts < 3 * 864e5);
  }
  const giftSave = () => { ls.set('jc-mail-' + wk(), mail); ls.set('jc-gseen-' + wk(), seen); ls.set('jc-gout-' + wk(), out); };
  const pubOut = () => { if (out.length) G.Net.pub('gift/' + who, { from: who, to: other(), list: out.slice(-8) }, true); };
  const OKB = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19]);
  function clean(g) {
    if (g.k === 'c') return { id: g.id, from: g.from, k: 'c', n: Math.max(1, Math.min(50, g.n | 0)) };
    if (g.k === 'b' && OKB.has(g.b | 0)) return { id: g.id, from: g.from, k: 'b', b: g.b | 0, n: Math.max(1, Math.min(10, g.n | 0)) };
    if (g.k === 'heart') return { id: g.id, from: g.from, k: 'heart' };
    return { id: g.id, from: g.from, k: 'fw' };
  }
  F.onGift = function (d) {
    if (!who || !mode || mode === 'war' || !d || d.from === who || d.to !== who || !Array.isArray(d.list)) return;
    let n = 0;
    for (const g of d.list) {
      if (!g || typeof g.id !== 'string' || seen[g.id]) continue;
      if ((mode === 'kingdom') !== (g.k === 'c' || g.k === 'b')) continue;
      seen[g.id] = 1; mail.push(clean(Object.assign({}, g, { from: d.from }))); n++;
    }
    if (n) { giftSave(); badge(); G.toast('🎁 ' + name(d.from) + '가 선물 상자를 ' + (n > 1 ? n + '개 ' : '') + '보냈어요! [선물]을 눌러 열어요'); }
  };
  function badge() { const b = $('giftN'); if (b) { b.textContent = mail.length; b.hidden = !mail.length; } }
  const what = g => g.k === 'c' ? '코인 ' + g.n : g.k === 'b' ? INFO[g.b].name + ' ' + g.n + '개' : g.k === 'heart' ? '하트 가득' : '불꽃놀이';
  function sendOptions() {
    if (mode === 'creative') return [{ k: 'fw', t: '🎆 불꽃놀이 상자', s: '열면 하늘에 폭죽이 펑펑!' }, { k: 'heart', t: '💖 하트 상자', s: '열면 하트가 퐁퐁!' }];
    const a = [{ k: 'c', n: 10, t: '코인 10', s: '가진 코인 ' + Math.floor(C.coins) }, { k: 'c', n: 50, t: '코인 50', s: '한 상자에 50까지' }];
    for (const b of OKB) if (G.inv[b] > 0) a.push({ k: 'b', b, n: Math.min(5, G.inv[b]), t: INFO[b].name + ' ' + Math.min(5, G.inv[b]) + '개', s: '가진 것 ' + G.inv[b] });
    return a;
  }
  function renderGift() {
    $('giftMail').innerHTML = mail.length
      ? mail.map((g, i) => `<button class="card gm" data-open="${i}"><b>🎁 ${name(g.from)}의 선물</b><small>눌러서 열어요!</small><em>열기</em></button>`).join('')
      : `<p class="gh">받은 상자가 없어요</p>`;
    const opts = sendOptions();
    $('giftTo').textContent = name(other()) + '에게 보내기 (주기만 해요)';
    $('giftSend').innerHTML = opts.map((o, i) => {
      const poor = o.k === 'c' && C.coins < o.n;
      return `<button class="card" data-send="${i}"><b>${o.t}</b><small>${o.s}</small><em class="${poor ? 'no' : ''}">보내기</em></button>`;
    }).join('');
    F._opts = opts;
  }
  function openGiftBox() { $('giftBox').hidden = false; renderGift(); if (document.exitPointerLock) document.exitPointerLock(); }
  function sendGift(o) {
    if (G.Net.off) { G.toast('여기서는 함께하기가 안 돼서 선물을 보낼 수 없어요'); return; }
    if (o.k === 'c') { if (C.coins < o.n) { G.toast('코인이 ' + Math.ceil(o.n - C.coins) + ' 모자라요'); return; } C.coins -= o.n; }
    if (o.k === 'b') { const n = Math.min(o.n, G.inv[o.b]); if (n <= 0) { G.toast(INFO[o.b].name + '이 없어요'); return; } G.inv[o.b] -= n; o = Object.assign({}, o, { n }); }
    const g = { id: who + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), k: o.k, n: o.n, b: o.b, ts: Date.now() };
    out.push(g); out = out.slice(-8); giftSave(); pubOut(); outT = 30;
    G.FX.pop(P.x, P.y + 1.2, P.z, 0xffd166, 18, 3);
    G.toast('🎁 ' + what(g) + ' 상자를 ' + name(other()) + ' 우편함에 쏙! ' + (G.Net.peerOnline(other()) ? '' : '(' + name(other()) + '가 들어오면 받아요)'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud(); renderGift();
  }
  function openGift(i) {
    const g = mail[i]; if (!g) return;
    mail.splice(i, 1); giftSave(); badge();
    if (g.k === 'c') C.coins += g.n;
    if (g.k === 'b') G.inv[g.b] += g.n;
    if (g.k === 'heart') { for (let k = 0; k < 6; k++) setTimeout(() => G.FX.pop(P.x + (Math.random() - .5) * 3, P.y + 1.5 + Math.random() * 2, P.z + (Math.random() - .5) * 3, 0xff6fa8, 16, 3), k * 200); }
    else G.FX.fireworks(P.x, P.y + 3, P.z, g.k === 'fw' ? 10 : 5);
    G.toast('🎁 펑! ' + name(g.from) + '가 보낸 ' + what(g) + (g.k === 'c' || g.k === 'b' ? '를 받았어요!' : '!'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud(); renderGift();
  }
  $('bGift').addEventListener('click', e => { e.stopPropagation(); $('giftBox').hidden ? openGiftBox() : ($('giftBox').hidden = true); });
  $('giftClose').addEventListener('click', () => { $('giftBox').hidden = true; });
  $('giftBox').addEventListener('click', e => {
    const a = e.target.closest('[data-open]'); if (a) { openGift(+a.dataset.open); return; }
    const s = e.target.closest('[data-send]'); if (s && F._opts) sendGift(F._opts[+s.dataset.send]);
  });
  $('ctx').addEventListener('click', e => { e.stopPropagation(); givebone(); });

  // ================= 점프 코스 시계 (창조) =================
  let course = null, recs = {}, showT = 0;
  function standOn(type) {
    if (!P.ground || P.fly) return null;
    const y = Math.floor(P.y - 0.05);
    for (const [ox, oz] of [[0, 0], [-0.29, -0.29], [0.29, -0.29], [-0.29, 0.29], [0.29, 0.29]]) {
      const x = Math.floor(P.x + ox), z = Math.floor(P.z + oz);
      if (W.get(x, y, z) === type) return x + ',' + y + ',' + z;
    }
    return null;
  }
  function timerText(html, cls) { const el = $('ctimer'); el.innerHTML = html; el.className = cls || ''; el.hidden = false; }
  function courseTick(dt, o) {
    const el = $('ctimer');
    if (mode !== 'creative' || o.cityView) { el.hidden = true; return; }
    if (showT > 0) { showT -= dt; if (showT <= 0 && !course) el.hidden = true; }
    const st = standOn(B.START);
    if (st) {
      if (!course || course.st === 'go' || course.key !== st) {
        course = { st: 'ready', key: st };
        const best = recs[st];
        timerText('🏁 준비! 출발 깃발에서 나가면 시작' + (best ? ` <small>내 최고 ${best.toFixed(1)}초</small>` : ''), 'ready');
        G.toastOnce('course', '점프 코스! 도착 깃발(바둑판) 블록까지 가면 시간이 재져요. 날기는 반칙!', 60);
      }
      return;
    }
    if (!course) return;
    if (P.fly) { course = null; timerText('날기는 반칙이에요! 출발 깃발로 다시 가요', 'bad'); showT = 2.5; return; }
    if (course.st === 'ready') { course.st = 'go'; course.t0 = time; }
    const t = time - course.t0;
    if (t > 600) { course = null; el.hidden = true; return; }
    if (standOn(B.FINISH)) {
      const best = recs[course.key], isNew = !best || t < best - 0.001;
      if (isNew) { recs[course.key] = t; ls.set('jc-course-' + who, recs); G.FX.fireworks(P.x, P.y + 3, P.z, 6); }
      else G.FX.pop(P.x, P.y + 1.5, P.z, 0xffd166, 20, 3);
      timerText(`🏁 도착! <b>${t.toFixed(1)}초</b>` + (isNew ? (best ? ' · 내 최고 기록 갱신!' : ' · 첫 기록!') : ` <small>내 최고 ${best.toFixed(1)}초</small>`), isNew ? 'win' : 'done');
      course = null; showT = 4; return;
    }
    timerText(`⏱ <b>${t.toFixed(1)}초</b>`, 'go');
  }

  // ================= 보물 찾기 (왕국) =================
  // 10분마다 새 보물상자 3개 (진혁이 마을 쪽 · 가운데 · 진율이 마을 쪽). 형제 둘 다 같은 자리에 보여요
  const ROUND = 600000;
  let tr = null, trT = 0;
  function rng(seed) { let s = seed % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  function makeChest() {
    const g = new THREE.Group(), wood = L(0x9b6431), dark = L(0x6b4423), gold = L(0xf2c230);
    g.add(bx(0.9, 0.5, 0.62, wood, 0, 0.25, 0), bx(0.94, 0.24, 0.66, dark, 0, 0.62, 0), bx(0.96, 0.08, 0.68, gold, 0, 0.5, 0),
      bx(0.16, 0.2, 0.06, gold, 0, 0.45, 0.34), bx(0.08, 0.76, 0.69, gold, -0.3, 0.38, 0), bx(0.08, 0.76, 0.69, gold, 0.3, 0.38, 0));
    G.scene.add(g); return g;
  }
  function spot(r, a) {
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(a.x0 + r() * (a.x1 - a.x0)), z = Math.floor(a.z0 + r() * (a.z1 - a.z0)), y = W.topSolid(x, z) + 1;
      if (W.get(x, y, z) !== B.WATER && W.get(x, y - 1, z) !== B.WATER && y > W.SEA) return { x: x + 0.5, z: z + 0.5 };
    }
    return { x: Math.floor(a.x0 + 4) + 0.5, z: Math.floor(a.z0 + 4) + 0.5 };
  }
  function trRound() {
    const r = Math.floor(Date.now() / ROUND);
    if (tr && tr.r === r) return;
    if (tr) for (const c of tr.list) G.scene.remove(c.g);
    const T = W.TOWNS, S = W.TOWN, rnd = rng(r * 7919 + 13);
    const areas = [{ x0: T[0].x + 6, x1: T[0].x + S - 6, z0: T[0].z + 6, z1: T[0].z + S - 6 }, { x0: 150, x1: 360, z0: 30, z1: W.SZ - 30 }, { x0: T[1].x + 6, x1: T[1].x + S - 6, z0: T[1].z + 6, z1: T[1].z + S - 6 }];
    const saved = ls.get('jc-tr-' + who) || {}, opened = saved.r === r ? saved.o || [] : [];
    const isNew = tr !== null;
    tr = { r, list: areas.map((a, i) => { const p = spot(rnd, a), c = { i, x: p.x, z: p.z, y: 0, g: makeChest(), open: opened.includes(i), sp: Math.random() }; c.g.visible = !c.open; return c; }) };
    if (isNew) G.toast('🗺 새 보물상자 3개가 숨었어요! 화면 위 힌트를 보고 찾아요');
  }
  const WORDS = [[90, '❄️ 꽁꽁 차가워'], [45, '🧊 차가워'], [22, '🙂 미지근해'], [10, '🔥 따뜻해'], [0, '🔥🔥 뜨거워!']];
  function openChest(c) {
    c.open = true; c.g.visible = false;
    const saved = ls.get('jc-tr-' + who) || {}, o = saved.r === tr.r ? saved.o || [] : [];
    o.push(c.i); ls.set('jc-tr-' + who, { r: tr.r, o });
    const p = G.Net.peers[other()], duo = !!(p && p.online && p.mesh && p.mesh.visible && Math.hypot(p.x - c.x, p.z - c.z) < 8);
    const k = duo ? 2 : 1, items = [[B.GOLD, 2], [B.CRYSTAL, 1], [B.LOG, 8], [B.STONE, 8], [B.GLASS, 6]], it = items[Math.random() * items.length | 0];
    C.coins += 30 * k; G.inv[it[0]] += it[1] * k;
    G.FX.fireworks(c.x, c.y + 2, c.z, duo ? 8 : 4); G.FX.sparkle(c.x - 1, c.y, c.z - 1, 2, 2);
    const left = tr.list.filter(x => !x.open).length;
    G.toast((duo ? '💎 ' + name(other()) + '와 함께 열어서 보너스 두 배! ' : '💎 보물상자 발견! ') + `코인 +${30 * k}, ${INFO[it[0]].name} +${it[1] * k}` + (left ? ` (남은 보물 ${left}개)` : ' · 다 찾았어요!'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud();
  }
  function treasureTick(dt, o) {
    const el = $('trHint');
    if (mode !== 'kingdom') { el.hidden = true; return; }
    trRound();
    let best = null, bd = 1e9;
    for (const c of tr.list) {
      if (c.open) continue;
      c.y = W.topSolid(c.x | 0, c.z | 0) + 1;
      c.g.position.set(c.x, c.y + Math.abs(Math.sin(time * 2 + c.sp * 6)) * 0.12, c.z); c.g.rotation.y = time * 0.6 + c.sp * 6;
      const d = Math.hypot(P.x - c.x, P.z - c.z);
      if (d < 45) { c.spT = (c.spT || 0) - dt; if (c.spT <= 0) { c.spT = 0.6; G.FX.pop(c.x, c.y + 0.9, c.z, 0xffe27a, 4, 1.6); } }
      if (!o.cityView && d < 1.4 && Math.abs(P.y - c.y) < 2) { openChest(c); continue; }
      if (d < bd) { bd = d; best = c; }
    }
    trT -= dt; if (trT > 0) return; trT = 0.25;
    el.hidden = false;
    if (!best) { el.innerHTML = `🗺 보물을 다 찾았어요! 새 보물까지 ${Math.ceil(((tr.r + 1) * ROUND - Date.now()) / 60000)}분`; return; }
    const word = WORDS.find(w => bd >= w[0])[1], left = tr.list.filter(c => !c.open).length;
    const yaw = o.cityView ? 0 : P.yaw, dx = best.x - P.x, dz = best.z - P.z;
    const fwd = -Math.sin(yaw) * dx - Math.cos(yaw) * dz, rt = Math.cos(yaw) * dx - Math.sin(yaw) * dz;
    const deg = Math.round(Math.atan2(rt, fwd) * 180 / Math.PI);
    el.innerHTML = `🗺 보물 ${left}개 · ${word} <i style="transform:rotate(${deg}deg)">⬆</i>`;
  }

  // ================= 시작 · 매 프레임 =================
  F.init = function (w, m) {
    who = w; mode = m;
    recs = ls.get('jc-course-' + who) || {};
    if (m !== 'war') { giftLoad(); badge(); }
    petInit();
  };
  F.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode === 'kingdom') { petTick(dt, o); treasureTick(dt, o); }
    courseTick(dt, o);
    if (mode !== 'war') { outT -= dt; if (outT <= 0) { outT = 45; pubOut(); } }
    // 왕관: 도시 보기의 내 캐릭터 · 친구 캐릭터
    wearCrown(G.meModel, F.hasCrown());
    for (const w in G.Net.peers) { const p = G.Net.peers[w]; wearCrown(p.mesh, !!p.cr); }
  };
  F.debug = () => ({ tr, mail, out, course, recs, myDog: myDog && { x: myDog.x, z: myDog.z }, peerDogs: Object.keys(peerDogs) });

  // 함께하기 신호: 선물 상자 · 왕 슬라임
  G.Net.on('gift/', 'gift/+', d => F.onGift(d));
  G.Net.on('boss/', 'boss/+', (d, rest) => G.Mon.onBoss(d, rest));
  G.Net.on('bhit/', 'bhit/+', (d, rest) => G.Mon.onBossHit(d, rest));
})(window.G);
