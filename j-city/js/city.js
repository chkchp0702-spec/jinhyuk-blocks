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
  const geoLeg = new THREE.BoxGeometry(0.42, 0.62, 0.26), geoBody = new THREE.BoxGeometry(0.52, 0.6, 0.3), geoHead = new THREE.BoxGeometry(0.42, 0.42, 0.42);
  const geoHair = new THREE.BoxGeometry(0.46, 0.14, 0.46);
  const SHIRTS = [0xe74c3c, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xe67e22, 0xff6fa8].map(c => new THREE.MeshLambertMaterial({ color: c }));
  const SKINS = [0xf6d2b0, 0xe8b88f, 0xc68d62].map(c => new THREE.MeshLambertMaterial({ color: c }));
  const HAIRS = [0x3b2414, 0x111111, 0xd9a35f].map(c => new THREE.MeshLambertMaterial({ color: c }));
  const PANTS = new THREE.MeshLambertMaterial({ color: 0x34495e });
  const homes = () => C.blds.filter(b => (DEFS[b.t].home && !b.off));
  const door = r => { const c = G.Bld.center(r); return { x: c.x, z: r.z - 0.6 }; };
  function makeWalker(atEdge) {
    const i = walkers.length, g = new THREE.Group();
    const legs = new THREE.Mesh(geoLeg, PANTS); legs.position.y = 0.31;
    const body = new THREE.Mesh(geoBody, SHIRTS[i % SHIRTS.length]); body.position.y = 0.92;
    const head = new THREE.Mesh(geoHead, SKINS[i % 3]); head.position.y = 1.43;
    const hair = new THREE.Mesh(geoHair, HAIRS[(i * 7) % 3]); hair.position.y = 1.68;
    g.add(legs, body, head, hair); g.scale.setScalar(0.92);
    G.scene.add(g);
    const hs = homes(), home = hs[i % Math.max(1, hs.length)];
    let x, z;
    if (atEdge || !home) { const h = G.home, a = Math.random() * Math.PI * 2, r = 40; x = Math.max(2, Math.min(W.SX - 2, h.x + Math.cos(a) * r)); z = Math.max(2, Math.min(W.SZ - 2, h.z + Math.sin(a) * r)); }
    else { const d = door(home); x = d.x; z = d.z; }
    const w = { g, legs, home, x, z, tx: x, tz: z, wait: atEdge ? 0 : Math.random() * 4, inside: false, ph: Math.random() * 6 };
    if (home) { const d = door(home); w.tx = d.x; w.tz = d.z; }
    walkers.push(w);
  }
  function arrive() { if (walkers.length < MAXW) makeWalker(true); }
  C.syncWalkers = function () {
    const want = Math.min(C.pop, MAXW);
    while (walkers.length < want) makeWalker(false);
    while (walkers.length > want) { const w = walkers.pop(); G.scene.remove(w.g); }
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
        w.legs.scale.y = 0.85 + Math.abs(Math.sin(time * 9 + w.ph)) * 0.15;
      } else {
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
