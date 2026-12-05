// J-City — 전쟁 세상: 돈으로 병사를 만들고, 무기·갑옷·금광·시대를 발전시키고, 돌격·전진·후퇴를 명령해요
// 컴퓨터랑 싸우기(양쪽 모두 이 기기에서 계산) / 형제 대결(내 병사는 내 기기, 상대 병사는 상대 기기가 계산하고 서로 알려줌)
(function (G) {
  const W = G.W, P = G.P;
  // 같은 시대(등급) 병사는 가격·체력·공격력·공격 속도·이동 속도가 똑같아요. 다른 건 싸우는 방법(가까이/멀리, 특기)뿐
  const TIER = {
    1: { cost: 20, hp: 30, atk: 5, cd: 0.9, spd: 3.0 },
    2: { cost: 40, hp: 38, atk: 6, cd: 1.1, spd: 2.8 },
    3: { cost: 90, hp: 95, atk: 12, cd: 0.9, spd: 4.0 },
    4: { cost: 155, hp: 140, atk: 18, cd: 1.5, spd: 2.2 }};
  const UT = [
    { k: 'sword', n: '검병', age: 1, rng: 1.4, hat: 0x95a5a6 },
    { k: 'archer', n: '궁수', age: 2, rng: 9, hat: 0x27ae60, shot: 1 },
    { k: 'spear', n: '창병', age: 2, rng: 2.1, hat: 0x8e6b3e },
    { k: 'knight', n: '기사', age: 3, rng: 1.7, hat: 0xd0d6dc, horse: 1 },
    { k: 'mage', n: '마법사', age: 4, rng: 10, hat: 0x8e44ad, shot: 2, splash: 2.4 },
    { k: 'golem', n: '골렘', age: 4, rng: 2.0, hat: 0x7f8c8d, siege: 3, big: 1 }].map(u => Object.assign(u, TIER[u.age]));
  const UP = {
    mine: { n: '금광', max: 5, cost: l => 60 + l * 60, desc: '돈이 더 빨리 모여요' },
    weapon: { n: '무기', max: 5, cost: l => 80 + l * 80, desc: '병사 공격력 +25%' },
    armor: { n: '갑옷', max: 5, cost: l => 80 + l * 80, desc: '새 병사 체력 +25%' },
    age: { n: '시대', max: 4, cost: l => [0, 150, 350, 700][l] || 0, desc: '새로운 병사가 열려요' }};
  const AGES = ['', '나무 시대', '철 시대', '기사 시대', '마법 시대'];
  const ORD = { charge: '돌격', advance: '전진', retreat: '후퇴' };
  const SIDE_COL = [0x2f6fd6, 0xd64a4a], CASTLE_HP = 1500, CAP = 40;
  const Wr = G.War = { UT, UP, AGES, ORD, on: false };
  let pvp = false, me = 0, foe = 1, S = [], units = [], shots = [], nid = 1, ended = false, aiT = 0, sendT = 0, hitQ = { h: [], c: 0 }, foeSeen = 0;

  // 병사가 밟는 땅 높이 (나무는 지나가요)
  function groundAt(x, z) {
    x = Math.max(0, Math.min(W.SX - 1, x | 0)); z = Math.max(0, Math.min(W.SZ - 1, z | 0));
    for (let y = W.SY - 1; y >= 0; y--) { const v = W.get(x, y, z); if (v && v !== W.B.LOG && v !== W.B.LEAF && v !== W.B.WATER) return y + 1; }
    return 1;
  }
  const castleX = s => (s === 0 ? 6 : W.SX - 17);
  const castleC = s => ({ x: castleX(s) + 5.5, z: W.SZ / 2 - 5 + 5.5 });
  const dirOf = s => (s === 0 ? 1 : -1);
  function newSide() { return { coins: 100, lv: { mine: 0, weapon: 0, armor: 0, age: 1 }, order: 'advance', hp: CASTLE_HP }; }
  Wr.mySide = () => me; Wr.S = () => S; Wr.units = () => units; Wr.pvp = () => pvp;

  // ---------- 병사 모양 ----------
  const geo = {}, mats = {};
  const bx = (w, h, d) => geo[w + ':' + h + ':' + d] || (geo[w + ':' + h + ':' + d] = new THREE.BoxGeometry(w, h, d));
  const lm = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  function part(g, w, h, d, c, x, y, z) { const m = new THREE.Mesh(bx(w, h, d), lm(c)); m.position.set(x, y, z); g.add(m); return m; }
  function makeMesh(t, side) {
    const T = UT[t], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const sc = SIDE_COL[side];
    let wpn = null, top = 2.2;
    if (T.big) {
      part(body, 0.6, 0.9, 0.6, 0x7f8c8d, -0.35, 0.45, 0); part(body, 0.6, 0.9, 0.6, 0x7f8c8d, 0.35, 0.45, 0);
      part(body, 1.5, 1.2, 0.9, 0x95a5a6, 0, 1.5, 0); part(body, 1.55, 0.25, 0.95, sc, 0, 1.3, 0); part(body, 0.8, 0.7, 0.7, 0x95a5a6, 0, 2.45, 0);
      part(body, 0.15, 0.12, 0.05, 0xffe066, -0.18, 2.5, 0.36); part(body, 0.15, 0.12, 0.05, 0xffe066, 0.18, 2.5, 0.36);
      wpn = part(body, 0.45, 1.2, 0.45, 0x7f8c8d, 0.95, 1.4, 0); top = 3.2;
    } else {
      let y0 = 0;
      if (T.horse) { part(body, 0.6, 0.6, 1.4, 0x8b5a2b, 0, 0.75, 0); part(body, 0.4, 0.5, 0.5, 0x8b5a2b, 0, 1.15, 0.8); for (const [a, b] of [[-0.2, 0.5], [0.2, 0.5], [-0.2, -0.5], [0.2, -0.5]]) part(body, 0.15, 0.5, 0.15, 0x5e3b1b, a, 0.25, b); y0 = 0.8; top = 2.9; }
      else { part(body, 0.42, 0.6, 0.26, 0x34495e, 0, 0.3, 0); }
      part(body, 0.52, 0.6, 0.32, sc, 0, y0 + 0.9, 0); part(body, 0.4, 0.4, 0.4, 0xf6d2b0, 0, y0 + 1.42, 0); part(body, 0.46, 0.16, 0.46, T.hat, 0, y0 + 1.68, 0);
      if (T.k === 'archer') wpn = part(body, 0.08, 0.9, 0.3, 0x8b5a2b, 0.35, y0 + 0.95, 0.1);
      else if (T.k === 'spear') wpn = part(body, 0.08, 0.08, 2.0, 0xc8a165, 0.33, y0 + 0.95, 0.5);
      else if (T.k === 'mage') { wpn = part(body, 0.08, 1.3, 0.08, 0x6b4423, 0.35, y0 + 1.0, 0.15); part(wpn, 0.2, 0.2, 0.2, 0xc39bff, 0, 0.7, 0); }
      else wpn = part(body, 0.08, 0.08, 0.9, 0xdfe6e9, 0.33, y0 + 0.9, 0.4);
    }
    const bg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x222222, depthTest: false, fog: false }));
    const fg = new THREE.Sprite(new THREE.SpriteMaterial({ color: side === me ? 0x4cd964 : 0xff5a4a, depthTest: false, fog: false }));
    bg.scale.set(1.0, 0.12, 1); fg.scale.set(1.0, 0.12, 1); fg.center.set(0, 0.5); bg.position.y = fg.position.y = top; fg.position.x = -0.5;
    bg.renderOrder = 8; fg.renderOrder = 9; g.add(bg, fg);
    G.scene.add(g);
    return { g, body, wpn, fg };
  }
  function addUnit(side, t, id, x, z) {
    const T = UT[t], m = makeMesh(t, side), s = S[side];
    const maxhp = Math.round(T.hp * (1 + 0.25 * (s ? s.lv.armor : 0)));
    const u = Object.assign({ id, side, t, T, x, z, y: groundAt(x, z), side2: Math.random() < 0.5 ? 1 : -1, jump: 0, hp: maxhp, maxhp, cd: 0, swing: 0, remote: pvp && side === foe, tx: x, tz: z, ph: Math.random() * 6 }, m);
    units.push(u); return u;
  }
  function removeUnit(u, puff) {
    G.scene.remove(u.g); units.splice(units.indexOf(u), 1);
    if (puff && G.Mon) G.Mon.puff(u.x, u.y + 1, u.z, SIDE_COL[u.side], 8);
  }

  // ---------- 시작 / 다시 하기 ----------
  Wr.init = function (opts) {
    pvp = !!opts.pvp; me = opts.who === 'jy' ? 1 : 0; foe = 1 - me; Wr.on = true;
    for (const s of [0, 1]) { const r = G.Bld.plan('castle', castleX(s), W.SZ / 2 - 5); r.ops.forEach(o => W.setBlock(o[0], o[1], o[2], o[3])); }
    // 성 앞 깃발
    for (const s of [0, 1]) { const c = castleC(s), x = Math.round(c.x + dirOf(s) * 3), z = Math.round(c.z) + 9, y = W.topSolid(x, z) + 1; for (let k = 0; k < 4; k++) W.setBlock(x, y + k, z, W.B.LOG); W.setBlock(x, y + 4, z, s === 0 ? W.B.GLASS : W.B.BRICK); }
    reset(false);
    if (pvp) {
      G.Net.on('war/', 'war/+', (d, rest) => { if (rest.split('/')[1] !== G.Net.other(opts.who)) return; foeState(d); });
      G.Net.on('warhit/', 'warhit/' + opts.who, d => { for (const [id, dmg] of d.h || []) { const u = units.find(v => v.id === id && v.side === me); if (u) hurt(u, dmg); } if (d.c) hurtCastle(me, d.c); });
      G.Net.on('warctl', 'warctl', d => { if (d.w !== opts.who && d.t === 'reset') { reset(false); G.toast('새 전쟁이 시작됐어요!'); } });
    }
  };
  function reset(send) {
    while (units.length) removeUnit(units[0], false);
    shots.forEach(s => G.scene.remove(s.o)); shots = [];
    S = [newSide(), newSide()]; ended = false; nid = 1 + Math.floor(Math.random() * 1000) * 1000;
    G.warEnd && G.warEnd(null);
    if (send && pvp) G.Net.pub('warctl', { t: 'reset', w: G.Net.me() });
  }
  Wr.restart = () => reset(true);
  Wr.spawnPoint = () => { const c = castleC(me); return { x: c.x + dirOf(me) * 10, z: c.z }; };

  // ---------- 명령 / 만들기 / 강화 ----------
  Wr.canMake = (side, t) => UT[t].age <= S[side].lv.age && S[side].coins >= UT[t].cost && units.filter(u => u.side === side).length < CAP;
  Wr.make = function (side, t) {
    if (ended) return false;
    const T = UT[t], s = S[side];
    if (T.age > s.lv.age) { side === me && G.toast(T.n + '은 ' + AGES[T.age] + '가 되면 만들 수 있어요'); return false; }
    if (units.filter(u => u.side === side).length >= CAP) { side === me && G.toast('병사가 너무 많아요 (최대 ' + CAP + '명)'); return false; }
    if (s.coins < T.cost) { side === me && G.toast('돈이 ' + Math.ceil(T.cost - s.coins) + ' 모자라요'); return false; }
    s.coins -= T.cost;
    const c = castleC(side);
    addUnit(side, t, nid++, c.x + dirOf(side) * 7, c.z + (Math.random() - 0.5) * 14);
    return true;
  };
  Wr.upgrade = function (side, k) {
    const s = S[side], U = UP[k], l = s.lv[k], cost = U.cost(l);
    if (l >= U.max) { side === me && G.toast(U.n + '은 최고 단계예요'); return false; }
    if (s.coins < cost) { side === me && G.toast('돈이 ' + Math.ceil(cost - s.coins) + ' 모자라요'); return false; }
    s.coins -= cost; s.lv[k]++;
    if (side === me) G.toast(k === 'age' ? AGES[s.lv.age] + '가 되었어요! 새 병사가 열렸어요' : U.n + ' ' + s.lv[k] + '단계!');
    return true;
  };
  Wr.order = function (side, o) { S[side].order = o; if (side === me) G.toast('모두 ' + ORD[o] + '!'); };

  // ---------- 싸우기 ----------
  const dmgOf = u => u.T.atk * (1 + 0.25 * S[u.side].lv.weapon);
  function hurt(u, d) {
    if (!units.includes(u)) return;
    if (u.remote) { hitQ.h.push([u.id, Math.round(d)]); return; }
    u.hp -= d; u.flash = 0.12;
    if (u.hp <= 0) { removeUnit(u, true); if (u.side !== me) S[me].coins += Math.round(u.T.cost * 0.3); }
  }
  function hurtCastle(side, d) {
    if (ended) return;
    if (pvp && side === foe) { hitQ.c += Math.round(d); return; }
    S[side].hp = Math.max(0, S[side].hp - d);
    if (S[side].hp <= 0) finish(side === me ? 'lose' : 'win');
  }
  function finish(r) { if (ended) return; ended = true; G.warEnd && G.warEnd(r); }
  function shoot(u, tx, ty, tz, kind) {
    const o = new THREE.Mesh(bx(kind === 2 ? 0.35 : 0.08, kind === 2 ? 0.35 : 0.08, kind === 2 ? 0.35 : 0.7), new THREE.MeshBasicMaterial({ color: kind === 2 ? 0xc39bff : 0xfff2b0, fog: false }));
    o.position.set(u.x, u.y + 1.4, u.z); o.lookAt(tx, ty, tz); G.scene.add(o);
    shots.push({ o, sx: u.x, sy: u.y + 1.4, sz: u.z, tx, ty, tz, t: 0 });
  }
  // 주인공 공격 (바라보는 방향의 적 병사)
  Wr.playerAttack = function (o, d) {
    let best = null, bt = 5;
    for (const u of units) {
      if (u.side === me) continue;
      const cy = u.y + (u.T.big ? 1.5 : 1), ox = u.x - o.x, oy = cy - o.y, oz = u.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
      if (t < 0 || t > bt) continue;
      const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
      if (px * px + py * py + pz * pz < (u.T.big ? 1.3 : 0.8) ** 2) { best = u; bt = t; }
    }
    if (!best) return false;
    hurt(best, 6 * (1 + 0.25 * S[me].lv.weapon)); best.swing = 0.2;
    return true;
  };

  function stepUnit(u, dt) {
    const s = S[u.side], dir = dirOf(u.side);
    u.cd -= dt;
    // 가장 가까운 적
    let tgt = null, td = Math.max(u.T.rng + 6, 9);
    for (const v of units) { if (v.side === u.side) continue; const d = Math.hypot(v.x - u.x, v.z - u.z); if (d < td) { td = d; tgt = v; } }
    const ec = castleC(1 - u.side), cd = Math.hypot(ec.x - u.x, ec.z - u.z);
    let gx = u.x, gz = u.z, stop = false;
    if (tgt) {
      if (td <= u.T.rng) { stop = true; if (u.cd <= 0) attack(u, tgt); }
      else { gx = tgt.x; gz = tgt.z; }
    } else if (s.order === 'charge') {
      if (cd <= u.T.rng + 6.5) { stop = true; if (u.cd <= 0) { u.cd = u.T.cd; u.swing = 0.25; if (u.T.shot) shoot(u, ec.x, W.topSolid(ec.x | 0, ec.z | 0) + 3, ec.z, u.T.shot); hurtCastle(1 - u.side, dmgOf(u) * (u.T.siege || 1)); } }
      else { gx = ec.x; gz = ec.z; }
    } else {
      const lineX = s.order === 'advance' ? W.SX / 2 - dir * 14 : castleC(u.side).x + dir * 10;
      if (Math.abs(lineX - u.x) < 1.2) stop = true; else { gx = lineX; gz = u.z; }
    }
    if (!stop) {
      let dx = gx - u.x, dz = gz - u.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      // 같은 편끼리 겹치지 않게
      for (const v of units) { if (v === u || v.side !== u.side) continue; const ex = u.x - v.x, ez = u.z - v.z, e = ex * ex + ez * ez; if (e < 0.8 && e > 0.0001) { dx += ex / e * 0.25; dz += ez / e * 0.25; } }
      const l2 = Math.hypot(dx, dz) || 1, sp = u.T.spd * dt;
      let nx = Math.max(1, Math.min(W.SX - 2, u.x + dx / l2 * sp)), nz = Math.max(2, Math.min(W.SZ - 3, u.z + dz / l2 * sp));
      // 앞이 높으면 폴짝 뛰어넘어요 (4칸까지). 더 높으면 옆으로 돌아가요
      let ng = groundAt(nx, nz);
      if (ng - u.y > 4.2 && !(u.hop > 0)) {
        const sx = -dz / l2 * u.side2 * sp, sz = dx / l2 * u.side2 * sp;
        if (groundAt(u.x + sx, u.z + sz) - u.y <= 4.2) { nx = u.x + sx; nz = u.z + sz; ng = groundAt(nx, nz); } else { u.side2 = -u.side2; nx = u.x; nz = u.z; ng = u.y; }
      }
      if (ng > u.y + 0.4 && !(u.hop > 0)) { u.hop = 0.4; u.hopA = u.y; u.hopB = ng; }
      u.x = nx; u.z = nz;
      u.face = Math.atan2(dx, dz); u.walk = true;
    } else { u.walk = false; if (tgt) u.face = Math.atan2(tgt.x - u.x, tgt.z - u.z); else u.face = Math.atan2(dir, 0); }
    if (u.hop > 0) { u.hop -= dt; const k = 1 - Math.max(0, u.hop) / 0.4; u.y = u.hopA + (u.hopB - u.hopA) * k; u.jump = Math.sin(k * Math.PI) * (0.6 + (u.hopB - u.hopA) * 0.25); }
    else { u.jump = 0; const gy = groundAt(u.x, u.z); u.y = gy > u.y ? gy : Math.max(gy, u.y - 12 * dt); }
  }
  function attack(u, v) {
    u.cd = u.T.cd; u.swing = 0.25;
    const d = dmgOf(u);
    if (u.T.shot) shoot(u, v.x, v.y + 1, v.z, u.T.shot);
    if (u.T.splash) { for (const w of units.slice()) if (w.side !== u.side && Math.hypot(w.x - v.x, w.z - v.z) < u.T.splash) hurt(w, w === v ? d : d * 0.5); }
    else hurt(v, d);
  }
  // 성 화살탑: 가까운 적을 쏴요
  const castleCd = [0, 0];
  function castleDefense(side, dt) {
    castleCd[side] -= dt; if (castleCd[side] > 0) return;
    const c = castleC(side); let best = null, bd = 15;
    for (const u of units) if (u.side !== side) { const d = Math.hypot(u.x - c.x, u.z - c.z); if (d < bd) { bd = d; best = u; } }
    if (!best) return;
    castleCd[side] = 1.1;
    shoot({ x: c.x, y: W.topSolid(c.x | 0, c.z | 0) - 1, z: c.z }, best.x, best.y + 1, best.z, 1);
    hurt(best, 6 + 2 * S[side].lv.weapon);
  }
  // 컴퓨터 장군
  function ai(dt) {
    aiT -= dt; if (aiT > 0) return; aiT = 1.5;
    const s = S[foe], mine = units.filter(u => u.side === foe).length, them = units.filter(u => u.side === me).length;
    if (s.lv.age < 4 && mine >= 3 + s.lv.age && s.coins >= UP.age.cost(s.lv.age) && Math.random() < 0.5) Wr.upgrade(foe, 'age');
    else if (s.coins > 220 && Math.random() < 0.35) { const k = ['mine', 'weapon', 'armor'][Math.random() * 3 | 0]; if (s.lv[k] < UP[k].max) Wr.upgrade(foe, k); }
    const open = UT.map((T, i) => i).filter(i => UT[i].age <= s.lv.age);
    const pick = open[Math.floor(Math.pow(Math.random(), 0.7) * open.length)];
    if (s.coins >= UT[pick].cost) Wr.make(foe, pick);
    s.order = mine >= 6 + s.lv.age * 2 ? 'charge' : (mine < them * 0.6 && them > 3) ? 'retreat' : 'advance';
  }
  // 형제 대결: 상대 기기가 보낸 병사 상태
  function foeState(d) {
    foeSeen = performance.now();
    if (!S.length) return;
    S[foe].hp = d.c; S[foe].order = d.o; S[foe].lv.age = d.a || 1;
    if (d.c <= 0) finish('win');
    const seen = new Set();
    for (const [id, t, x, z, hp, mx, sw] of d.u || []) {
      seen.add(id);
      let u = units.find(v => v.id === id && v.side === foe);
      if (!u) u = addUnit(foe, t, id, x, z);
      u.tx = x; u.tz = z; u.hp = hp; u.maxhp = mx; if (sw) u.swing = 0.25;
    }
    for (const u of units.slice()) if (u.side === foe && !seen.has(u.id)) removeUnit(u, true);
  }
  Wr.waiting = () => pvp && performance.now() - foeSeen > 4000;

  // ---------- 매 프레임 ----------
  Wr.update = function (dt, time) {
    if (!Wr.on || !S.length) return;
    if (!ended) {
      for (const side of pvp ? [me] : [0, 1]) S[side].coins += (4 + 3 * S[side].lv.mine) * dt * (side === foe ? 0.9 : 1);
      if (!pvp) ai(dt);
      for (const u of units.slice()) if (!u.remote && units.includes(u)) stepUnit(u, dt);
      castleDefense(me, dt); if (!pvp) castleDefense(foe, dt);
    }
    for (const u of units) {
      if (u.remote) { const k = Math.min(1, dt * 6), dx = u.tx - u.x, dz = u.tz - u.z; u.walk = Math.hypot(dx, dz) > 0.05; if (u.walk) u.face = Math.atan2(dx, dz); u.x += dx * k; u.z += dz * k; const gy = groundAt(u.x, u.z); if (gy > u.y + 0.4) u.jump = 0.6; else u.jump *= 0.8; u.y += (gy - u.y) * k; }
      u.g.position.set(u.x, u.y + (u.jump || 0) + (u.walk ? Math.abs(Math.sin(time * 9 + u.ph)) * 0.08 : 0), u.z);
      if (u.face !== undefined) u.body.rotation.y = u.face;
      if (u.swing > 0) { u.swing -= dt; u.wpn.rotation.x = -Math.sin(u.swing / 0.25 * Math.PI) * 1.2; } else u.wpn.rotation.x = 0;
      u.fg.scale.x = Math.max(0.01, u.hp / u.maxhp);
      if (u.flash > 0) { u.flash -= dt; u.body.visible = Math.floor(u.flash * 40) % 2 === 0; } else u.body.visible = true;
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt / 0.35;
      if (s.t >= 1) { G.scene.remove(s.o); shots.splice(i, 1); continue; }
      s.o.position.set(s.sx + (s.tx - s.sx) * s.t, s.sy + (s.ty - s.sy) * s.t + Math.sin(s.t * Math.PI) * 1.2, s.sz + (s.tz - s.sz) * s.t);
    }
    if (pvp) {
      sendT -= dt;
      if (sendT <= 0) {
        sendT = 0.2;
        G.Net.pub('war/' + G.Net.me(), { c: S[me].hp, o: S[me].order, a: S[me].lv.age, u: units.filter(u => u.side === me).map(u => [u.id, u.t, +u.x.toFixed(1), +u.z.toFixed(1), Math.round(u.hp), u.maxhp, u.swing > 0.2 ? 1 : 0]) }, false);
        if (hitQ.h.length || hitQ.c) { G.Net.pub('warhit/' + G.Net.other(G.Net.me()), { h: hitQ.h, c: hitQ.c }, false); hitQ = { h: [], c: 0 }; }
      }
    }
  };
  Wr.counts = () => [units.filter(u => u.side === 0).length, units.filter(u => u.side === 1).length];
})(window.G);
