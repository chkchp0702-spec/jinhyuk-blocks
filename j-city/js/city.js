// 블록 왕국 — 도시 살림(돈·식량·물·전기·행복·인구), 주민, 말풍선, 단계 승급
(function (G) {
  const W = G.W, B = W.B, DEFS = G.DEFS;
  const C = G.City = { coins: 60, food: 20, pop: 0, blds: [], stage: 0, happy: 60, day: 1, t: 0, hungry: false, thirsty: false, attackT: 0, s: null };
  C.STAGES = [
    { n: '마을' },
    { n: '소도시', goal: '인구 20명 모으기', ok: () => C.pop >= 20 },
    { n: '도시', goal: '인구 60명 + 발전소', ok: () => C.pop >= 60 && C.count('power') > 0 },
    { n: '왕국', goal: '인구 150명 + 성', ok: () => C.pop >= 150 && C.count('castle') > 0 }];
  C.count = t => C.blds.filter(b => b.t === t).length;

  C.stats = function () {
    const s = { home: 0, jobs: 0, water: 0, power: 0, needP: 0, food: 0, coin: 0, happy: 0, wood: 0, stone: 0, def: 0, skill: 0 };
    for (const b of C.blds) { const d = DEFS[b.t]; s.power += d.power || 0; }
    let left = s.power;
    for (const b of C.blds) {
      const d = DEFS[b.t];
      if (d.needP) { s.needP += d.needP; if (left >= d.needP) { left -= d.needP; b.off = false; } else { b.off = true; continue; } }
      s.home += d.home || 0; s.jobs += d.jobs || 0; s.water += d.water || 0; s.food += d.food || 0;
      s.coin += d.coin || 0; s.happy += d.happy || 0; s.wood += d.wood || 0; s.stone += d.stone || 0; s.def += d.def || 0; s.skill += d.skill || 0;
    }
    return s;
  };

  C.tick = function () {
    const s = C.s = C.stats();
    const eat = C.pop * 0.3;
    C.food += s.food - eat;
    C.hungry = C.food <= 0 && s.food < eat;
    if (C.food < 0) C.food = 0;
    C.food = Math.min(C.food, 200 + C.pop * 5);
    C.thirsty = C.pop > 4 && C.pop > s.water;
    let h = 55 + s.happy * 20 / Math.max(20, C.pop);
    if (C.hungry) h -= 25; if (C.thirsty) h -= 20; if (C.attackT > 0) h -= 10;
    if (s.needP > s.power) h -= 8;
    h = Math.max(0, Math.min(100, h));
    C.happy += (h - C.happy) * 0.3;
    const mult = 0.5 + C.happy / 100;
    C.coins += (C.pop * 0.6 + s.coin) * mult;
    G.inv[B.LOG] += s.wood; G.inv[B.STONE] += s.stone;
    if (C.pop < s.home && C.happy >= 35 && !C.hungry) {
      const k = Math.min(s.home - C.pop, 1 + C.stage);
      C.pop += k; for (let i = 0; i < k; i++) arrive();
      if (C.pop <= 3) G.toast('새 주민이 이사 왔어요!');
    } else if (C.happy < 20 && C.pop > 0 && Math.random() < 0.4) { C.pop--; G.toast('주민 한 명이 떠났어요… 행복을 올려요'); }
    if (C.pop > s.home) C.pop = s.home;
    const nx = C.STAGES[C.stage + 1];
    if (nx && nx.ok()) { C.stage++; G.onStage(C.stage); }
  };

  // ---------- 주민 ----------
  const MAXW = 40, walkers = [];
  // 주민 모양: 머리 모양 5가지(짧은 머리·긴 머리·말총머리·밀짚모자·똥머리) · 눈·볼·입 · 원피스/멜빵바지/셔츠 · 신발 · 손에 바구니·괭이·꽃
  // 몸 전체를 한 덩어리(색은 꼭짓점에)로 합쳐 그리기 호출 1번 — 팔다리 흔들기는 셰이더가 해요
  const SHIRTS = [0xe74c3c, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xe67e22, 0xff6fa8];
  const SKINS = [0xf6d2b0, 0xe8b88f, 0xc68d62];
  const HAIRS = [0x3b2414, 0x111111, 0xd9a35f, 0x8a4b24];
  const PANTSC = [0x34495e, 0x2b4f8a, 0x5b4636];
  const vGeo = {}, vc = new THREE.Color();
  function villGeo(i) {
    const key = i % 40;
    if (vGeo[key]) return vGeo[key];
    const P = [], N = [], Cc = [], A = [];
    const shirt = SHIRTS[i % SHIRTS.length], skin = SKINS[i % 3], hairC = HAIRS[(i * 7) % HAIRS.length], pants = PANTSC[(i * 5) % 3];
    const style = (i * 3 + 1) % 5, outfit = (i * 2 + (i >> 2)) % 3, item = (i * 5 + 2) % 4;
    const box = (w, h, d, x, y, z, c, part) => {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
      const p = g.attributes.position.array, n = g.attributes.normal.array; vc.setHex(c);
      for (let k = 0; k < p.length; k++) { P.push(p[k]); N.push(n[k]); }
      for (let k = 0; k < p.length / 3; k++) { Cc.push(vc.r, vc.g, vc.b); A.push(part); }
      g.dispose();
    };
    // 다리·신발 (3 왼쪽, 4 오른쪽)
    for (const [sx, pt] of [[-0.11, 3], [0.11, 4]]) {
      box(0.19, 0.5, 0.24, sx, 0.37, 0, outfit === 1 ? skin : pants, pt);
      if (outfit === 1) box(0.2, 0.1, 0.25, sx, 0.2, 0, 0xffffff, pt); // 원피스: 맨다리 + 흰 양말
      box(0.21, 0.13, 0.3, sx, 0.065, 0.025, 0x4a2f1e, pt);
    }
    // 몸통
    box(0.52, 0.6, 0.3, 0, 0.92, 0, shirt, 0);
    if (outfit === 0) { box(0.54, 0.07, 0.32, 0, 0.66, 0, 0x3b2414, 0); box(0.1, 0.06, 0.02, 0, 0.66, 0.165, 0xffd34d, 0); }
    else if (outfit === 1) { box(0.62, 0.3, 0.4, 0, 0.55, 0, shirt, 0); box(0.64, 0.05, 0.42, 0, 0.42, 0, 0xffffff, 0); box(0.54, 0.05, 0.32, 0, 1.0, 0, 0xffffff, 0); }
    else { box(0.4, 0.34, 0.02, 0, 0.82, 0.16, pants, 0); box(0.08, 0.26, 0.02, -0.15, 1.08, 0.16, pants, 0); box(0.08, 0.26, 0.02, 0.15, 1.08, 0.16, pants, 0); box(0.06, 0.06, 0.02, -0.15, 0.97, 0.175, 0xffd34d, 0); box(0.06, 0.06, 0.02, 0.15, 0.97, 0.175, 0xffd34d, 0); box(0.54, 0.12, 0.32, 0, 0.68, 0, pants, 0); }
    // 팔·손 (1 왼쪽, 2 오른쪽)
    for (const [sx, pt] of [[-0.335, 1], [0.335, 2]]) { box(0.15, 0.42, 0.2, sx, 0.99, 0, shirt, pt); box(0.13, 0.13, 0.17, sx, 0.72, 0, skin, pt); }
    // 손에 든 것 (오른손)
    if (item === 1) { // 과일 바구니
      box(0.28, 0.17, 0.24, 0.335, 0.56, 0.1, 0xb8833f, 2); box(0.3, 0.04, 0.26, 0.335, 0.65, 0.1, 0x8a5a26, 2);
      box(0.08, 0.08, 0.08, 0.28, 0.69, 0.07, 0xe63b2e, 2); box(0.08, 0.08, 0.08, 0.38, 0.69, 0.13, 0xffc928, 2); box(0.07, 0.07, 0.07, 0.33, 0.7, 0.16, 0x6fcf3f, 2);
    } else if (item === 2) { // 괭이
      box(0.05, 1.0, 0.05, 0.335, 0.92, 0.1, 0x8b5a2b, 2); box(0.06, 0.08, 0.2, 0.335, 1.4, 0.18, 0x9aa3ad, 2);
    } else if (item === 3) { // 꽃 한 송이
      box(0.03, 0.3, 0.03, 0.335, 0.8, 0.1, 0x3c9b3c, 2); box(0.12, 0.12, 0.05, 0.335, 0.97, 0.1, [0xff6fa8, 0xffd34d, 0xffffff][i % 3], 2); box(0.05, 0.05, 0.06, 0.335, 0.97, 0.1, 0xffa31a, 2);
    }
    // 머리·얼굴
    box(0.42, 0.42, 0.42, 0, 1.43, 0, skin, 0);
    for (const sx of [-0.095, 0.095]) {
      box(0.1, 0.1, 0.012, sx, 1.45, 0.212, 0xffffff, 0);
      box(0.06, 0.085, 0.014, sx * 0.86, 1.445, 0.219, 0x2a1a10, 0);
      box(0.025, 0.025, 0.006, sx * 0.86 + 0.012, 1.465, 0.228, 0xffffff, 0);
      box(0.075, 0.04, 0.01, sx * 1.6, 1.37, 0.212, 0xff9aa6, 0);
    }
    box(0.1, 0.03, 0.01, 0, 1.335, 0.212, 0xa8323a, 0);
    // 머리 모양
    const top = () => { box(0.46, 0.12, 0.46, 0, 1.68, 0, hairC, 0); box(0.46, 0.3, 0.08, 0, 1.53, -0.2, hairC, 0); box(0.04, 0.18, 0.44, -0.225, 1.57, 0, hairC, 0); box(0.04, 0.18, 0.44, 0.225, 1.57, 0, hairC, 0); };
    if (style === 0) { top(); box(0.46, 0.07, 0.05, 0, 1.6, 0.21, hairC, 0); }
    else if (style === 1) { top(); box(0.46, 0.52, 0.1, 0, 1.4, -0.2, hairC, 0); box(0.05, 0.4, 0.2, -0.23, 1.42, -0.1, hairC, 0); box(0.05, 0.4, 0.2, 0.23, 1.42, -0.1, hairC, 0); box(0.46, 0.09, 0.05, 0, 1.6, 0.21, hairC, 0); box(0.12, 0.07, 0.06, 0.13, 1.66, 0.2, 0xff6fa8, 0); }
    else if (style === 2) { top(); box(0.15, 0.36, 0.14, 0, 1.4, -0.3, hairC, 0); box(0.18, 0.08, 0.1, 0, 1.6, -0.27, 0xff3d6e, 0); box(0.46, 0.07, 0.05, 0, 1.6, 0.21, hairC, 0); }
    else if (style === 3) { box(0.46, 0.08, 0.46, 0, 1.62, 0, hairC, 0); box(0.46, 0.2, 0.06, 0, 1.52, -0.2, hairC, 0); box(0.76, 0.05, 0.76, 0, 1.68, 0, 0xe8c66a, 0); box(0.44, 0.17, 0.44, 0, 1.78, 0, 0xf0d27a, 0); box(0.45, 0.05, 0.45, 0, 1.73, 0, 0xd8402f, 0); }
    else { top(); box(0.2, 0.18, 0.2, 0, 1.82, -0.04, hairC, 0); box(0.22, 0.05, 0.22, 0, 1.75, -0.04, 0x6fb7ff, 0); box(0.46, 0.07, 0.05, 0, 1.6, 0.21, hairC, 0); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(A, 1));
    return (vGeo[key] = g);
  }
  function villMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sw = m.userData.sw = { value: 0 };
    m.onBeforeCompile = sh => {
      sh.uniforms.uSw = sw;
      sh.vertexShader = 'uniform float uSw; attribute float part;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (part > 0.5) {
          float py = part < 2.5 ? 1.12 : 0.62;
          float s = part < 1.5 ? uSw * 0.75 : part < 2.5 ? -uSw * 0.75 : part < 3.5 ? -uSw : uSw;
          float c = cos(s), n = sin(s), yy = transformed.y - py, zz = transformed.z;
          transformed.y = yy * c - zz * n + py; transformed.z = yy * n + zz * c;
        }`);
    };
    return m;
  }
  // 🍋 가판대 손님(stall.js): 주민과 똑같은 모양 하나 만들어 줘요 (걷기 흔들기는 mat.userData.sw)
  C.makeVillager = function (i) { const mat = villMat(), g = new THREE.Group(); g.add(new THREE.Mesh(villGeo(i), mat)); g.scale.setScalar(0.92); return { g, mat }; };
  const homes = () => C.blds.filter(b => (DEFS[b.t].home && !b.off));
  const door = r => { const c = G.Bld.center(r); return { x: c.x, z: r.z - 0.6 }; };
  function makeWalker(atEdge) {
    const i = walkers.length, g = new THREE.Group();
    const mat = villMat(), body = new THREE.Mesh(villGeo(i), mat);
    g.add(body); g.scale.setScalar(0.92);
    G.scene.add(g);
    const hs = homes(), home = hs[i % Math.max(1, hs.length)];
    let x, z;
    if (atEdge || !home) { const h = G.home, a = Math.random() * Math.PI * 2, r = 40; x = Math.max(2, Math.min(W.SX - 2, h.x + Math.cos(a) * r)); z = Math.max(2, Math.min(W.SZ - 2, h.z + Math.sin(a) * r)); }
    else { const d = door(home); x = d.x; z = d.z; }
    const w = { g, mat, home, x, z, tx: x, tz: z, wait: atEdge ? 0 : Math.random() * 4, inside: false, ph: Math.random() * 6, walk: false };
    if (home) { const d = door(home); w.tx = d.x; w.tz = d.z; }
    walkers.push(w);
  }
  function arrive() { if (walkers.length < MAXW) makeWalker(true); }
  C.syncWalkers = function () {
    const want = Math.min(C.pop, MAXW);
    while (walkers.length < want) makeWalker(false);
    while (walkers.length > want) { const w = walkers.pop(); G.scene.remove(w.g); w.mat.dispose(); }
    const hs = homes();
    walkers.forEach((w, i) => { if (!hs.includes(w.home)) w.home = hs[i % Math.max(1, hs.length)]; });
  };
  function pickTarget(w) {
    const list = C.blds.filter(b => !DEFS[b.t].home || b === w.home);
    if (!list.length || Math.random() < 0.25) { w.tx = Math.max(2, Math.min(W.SX - 2, w.x + (Math.random() - 0.5) * 12)); w.tz = Math.max(2, Math.min(W.SZ - 2, w.z + (Math.random() - 0.5) * 12)); w.enter = false; return; }
    const r = list[Math.random() * list.length | 0], d = door(r);
    w.tx = d.x; w.tz = d.z; w.enter = true;
  }
  C.update = function (dt, night, time) {
    for (const w of walkers) {
      if (night && w.home) { const d = door(w.home); w.tx = d.x; w.tz = d.z; w.enter = true; }
      const dx = w.tx - w.x, dz = w.tz - w.z, dist = Math.hypot(dx, dz);
      if (dist > 0.15) {
        if (w.inside) { w.inside = false; w.g.visible = true; }
        const sp = Math.min(dist, 1.7 * dt);
        w.x += dx / dist * sp; w.z += dz / dist * sp;
        w.g.rotation.y = Math.atan2(dx, dz);
        w.mat.userData.sw.value = Math.sin(time * 9 + w.ph) * 0.62; w.walk = true;
      } else {
        w.walk = false; w.mat.userData.sw.value *= 0.8;
        if (w.enter && !w.inside) { w.inside = true; w.g.visible = false; w.wait = 3 + Math.random() * 6; }
        if (!night) { w.wait -= dt; if (w.wait <= 0) { pickTarget(w); if (!w.enter) w.wait = 1 + Math.random() * 3; } }
      }
      const gy = W.ground(w.x, w.z) + 1;
      w.g.position.set(w.x, gy + (dist > 0.15 ? Math.abs(Math.sin(time * 9 + w.ph)) * 0.06 : 0), w.z);
    }
    updateBubbles(dt);
  };
  C.walkers = walkers;

  // ---------- 말풍선 ----------
  const bubbles = [];
  let bubT = 3;
  function bubbleSprite(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d');
    g.font = '40px Jua, sans-serif';
    const w = Math.min(500, g.measureText(text).width + 44);
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 5;
    const x = (512 - w) / 2;
    g.beginPath(); g.moveTo(x + 20, 6); g.lineTo(x + w - 20, 6); g.quadraticCurveTo(x + w - 4, 6, x + w - 4, 26); g.lineTo(x + w - 4, 62); g.quadraticCurveTo(x + w - 4, 82, x + w - 20, 82);
    g.lineTo(272, 82); g.lineTo(256, 94); g.lineTo(240, 82); g.lineTo(x + 20, 82); g.quadraticCurveTo(x + 4, 82, x + 4, 62); g.lineTo(x + 4, 26); g.quadraticCurveTo(x + 4, 6, x + 20, 6);
    g.fill(); g.stroke();
    g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 45);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, fog: false }));
    sp.scale.set(4.6, 0.86, 1); sp.renderOrder = 10;
    return sp;
  }
  function need() {
    const s = C.s || C.stats(), m = [];
    if (C.thirsty) m.push('목말라요! 우물을 지어 주세요');
    if (C.hungry) m.push('배고파요… 농장이 더 필요해요');
    if (s.home <= C.pop) m.push('집이 꽉 찼어요. 집을 더 지어요!');
    if (s.needP > s.power) m.push('전기가 부족해요! 발전소가 필요해요');
    if (C.stage >= 1 && !C.count('park')) m.push('공원이 있으면 좋겠어요');
    if (C.stage >= 1 && !C.count('school')) m.push('학교에 가고 싶어요!');
    if (C.happy > 70) m.push('우리 마을 최고!', '오늘 날씨 좋다!', '이 마을에 오길 잘했어요');
    if (!m.length) m.push('안녕하세요!', '오늘도 힘내요!');
    return m[Math.random() * m.length | 0];
  }
  // 🚒 주민들이 한마디씩 (꼬마 소방대 고마워요)
  C.say = function (list) {
    walkers.filter(w => w.g.visible).sort((a, b) => Math.hypot(a.x - G.P.x, a.z - G.P.z) - Math.hypot(b.x - G.P.x, b.z - G.P.z)).slice(0, list.length)
      .forEach((w, i) => { const sp = bubbleSprite(list[i]); sp.position.y = 2.5; w.g.add(sp); bubbles.push({ sp, w, t: 5 }); });
  };
  function updateBubbles(dt) {
    bubT -= dt;
    if (bubT <= 0) {
      bubT = 5 + Math.random() * 3;
      const vis = walkers.filter(w => w.g.visible);
      if (vis.length) { const w = vis[Math.random() * vis.length | 0]; const sp = bubbleSprite(need()); sp.position.y = 2.5; w.g.add(sp); bubbles.push({ sp, w, t: 3.5 }); }
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.t -= dt;
      if (b.t <= 0) { b.w.g.remove(b.sp); b.sp.material.map.dispose(); b.sp.material.dispose(); bubbles.splice(i, 1); }
    }
  }
})(window.G);
