// 블록 왕국 — 밤 몬스터, 경비탑 화살, 번개 기술, 터지는 효과
(function (G) {
  const W = G.W, DEFS = G.DEFS, C = G.City, P = G.P;
  const M = G.Mon = { list: [], arrows: [], puffs: [], left: 0, spawnT: 0, kills: 0, spawned: 0 };
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const EYE = new THREE.MeshBasicMaterial({ color: 0x111111 }), GLOW = new THREE.MeshBasicMaterial({ color: 0xffe066, fog: false });
  const TYPES = {
    slime: { hp: 3, spd: 2.1, r: 0.5, coin: 2, make() { const g = new THREE.Group(); g.add(box(0.9, 0.8, 0.9, L(0x55d36b), 0, 0.4, 0), box(0.16, 0.16, 0.05, EYE, -0.2, 0.55, 0.46), box(0.16, 0.16, 0.05, EYE, 0.2, 0.55, 0.46)); return g; } },
    bat: { hp: 2, spd: 3.3, r: 0.45, coin: 2, fly: true, make() { const g = new THREE.Group(), m = L(0x5b4a7a); g.add(box(0.45, 0.4, 0.4, m, 0, 0, 0), box(0.1, 0.1, 0.05, GLOW, -0.1, 0.05, 0.21), box(0.1, 0.1, 0.05, GLOW, 0.1, 0.05, 0.21)); const a = box(0.6, 0.06, 0.35, m, -0.5, 0, 0), b = box(0.6, 0.06, 0.35, m, 0.5, 0, 0); g.add(a, b); g.userData.wings = [a, b]; return g; } },
    golem: { hp: 8, spd: 1.35, r: 0.8, coin: 6, smash: true, make() { const g = new THREE.Group(), m = L(0x7f8c8d); g.add(box(1.1, 1.1, 0.7, m, 0, 1.2, 0), box(0.7, 0.6, 0.6, m, 0, 2.05, 0), box(0.35, 1.1, 0.35, m, -0.75, 1.05, 0), box(0.35, 1.1, 0.35, m, 0.75, 1.05, 0), box(0.4, 0.7, 0.4, m, -0.3, 0.35, 0), box(0.4, 0.7, 0.4, m, 0.3, 0.35, 0), box(0.14, 0.1, 0.05, GLOW, -0.15, 2.1, 0.31), box(0.14, 0.1, 0.05, GLOW, 0.15, 2.1, 0.31)); return g; } }
  };
  M.startNight = function () {
    M.left = Math.min(30, 3 + C.day * 2 + C.stage * 2); M.spawned = 0; M.spawnT = 2;
  };
  function spawn() {
    let t = 'slime';
    const r = Math.random();
    if ((C.stage >= 2 || C.day >= 4) && r < 0.22) t = 'golem'; else if ((C.stage >= 1 || C.day >= 3) && r < 0.5) t = 'bat';
    const T = TYPES[t], g = T.make();
    // 내 마을 둘레 멀리서 나타나요
    const h = G.home, an = Math.random() * Math.PI * 2, rr = 42 + Math.random() * 14;
    const x = Math.max(1.5, Math.min(W.SX - 1.5, h.x + Math.cos(an) * rr)), z = Math.max(1.5, Math.min(W.SZ - 1.5, h.z + Math.sin(an) * rr));
    const y = W.topSolid(x | 0, z | 0) + 1 + (T.fly ? 3 : 0);
    g.position.set(x, y, z); G.scene.add(g);
    M.list.push({ t, T, g, x, y, z, hp: T.hp, atk: 0, steals: 0, blockT: 0, side: Math.random() < 0.5 ? 1 : -1, flash: 0, ph: Math.random() * 6 });
    M.spawned++;
  }
  const puffGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  function puff(x, y, z, color, n) {
    const m = new THREE.MeshLambertMaterial({ color });
    for (let i = 0; i < (n || 8); i++) {
      const o = new THREE.Mesh(puffGeo, m); o.position.set(x, y, z); G.scene.add(o);
      M.puffs.push({ o, m, vx: (Math.random() - .5) * 5, vy: 2 + Math.random() * 4, vz: (Math.random() - .5) * 5, t: 0.6 });
    }
  }
  M.puff = puff;
  // 부서진 조각 움직이기 — 어느 세계에서든 매 프레임 (예전엔 왕국에서만 움직여서 다른 세계에선 하얀 조각이 떠 있었어요)
  M.tickPuffs = function (dt) {
    for (let i = M.puffs.length - 1; i >= 0; i--) {
      const p = M.puffs[i]; p.t -= dt; p.vy -= 12 * dt;
      p.o.position.x += p.vx * dt; p.o.position.y += p.vy * dt; p.o.position.z += p.vz * dt;
      p.o.scale.setScalar(Math.max(0.01, p.t / 0.6));
      if (p.t <= 0) { G.scene.remove(p.o); M.puffs.splice(i, 1); if (!M.puffs.some(q => q.m === p.m)) p.m.dispose(); }
    }
  };
  function remove(m, reward) {
    G.scene.remove(m.g); M.list.splice(M.list.indexOf(m), 1);
    puff(m.x, m.y + 0.6, m.z, m.t === 'slime' ? 0x55d36b : m.t === 'bat' ? 0x8a6fb5 : 0xb0b8bd);
    if (reward) { C.coins += m.T.coin; M.kills++; }
  }
  M.hit = function (m, dmg) {
    m.hp -= dmg; m.flash = 0.15;
    if (m.hp <= 0) { remove(m, true); G.toast('몬스터를 물리쳤어요! 코인 +' + m.T.coin); }
  };
  // 주인공 공격 (바라보는 방향 5칸 안)
  M.playerAttack = function (o, d) {
    let best = null, bt = 5;
    for (const m of M.list) {
      const cy = m.y + (m.t === 'golem' ? 1.2 : m.t === 'bat' ? 0 : 0.4);
      const ox = m.x - o.x, oy = cy - o.y, oz = m.z - o.z, t = ox * d.x + oy * d.y + oz * d.z;
      if (t < 0 || t > bt) continue;
      const px = ox - d.x * t, py = oy - d.y * t, pz = oz - d.z * t;
      if (px * px + py * py + pz * pz < (m.T.r + 0.35) ** 2) { best = m; bt = t; }
    }
    if (!best) return false;
    const kx = best.x - P.x, kz = best.z - P.z, kl = Math.hypot(kx, kz) || 1;
    best.x += kx / kl * 0.8; best.z += kz / kl * 0.8;
    M.hit(best, 1 + Math.floor(C.stage / 2));
    return true;
  };
  M.lightning = function () {
    const n = M.list.length;
    while (M.list.length) remove(M.list[0], true);
    M.left = 0;
    return n;
  };
  M.endNight = function () { while (M.list.length) remove(M.list[0], false); M.left = 0; };

  const arrowGeo = new THREE.BoxGeometry(0.08, 0.08, 0.7), arrowMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false });
  M.update = function (dt, cityView) {
    if (M.left > 0) { M.spawnT -= dt; if (M.spawnT <= 0) { spawn(); M.left--; M.spawnT = 1.4; } }
    for (const m of M.list.slice()) {
      // 목표: 가까운 주인공, 아니면 가까운 건물
      let tx = P.x, tz = P.z, tb = null;
      const pd = Math.hypot(P.x - m.x, P.z - m.z);
      if (pd > 10 || cityView) {
        let bd = 1e9;
        for (const b of C.blds) { const c = G.Bld.center(b), d = Math.hypot(c.x - m.x, c.z - m.z); if (d < bd) { bd = d; tb = b; tx = c.x; tz = c.z; } }
        if (!tb) { tx = P.x; tz = P.z; }
      }
      const dx = tx - m.x, dz = tz - m.z, dist = Math.hypot(dx, dz) || 1;
      const reach = tb ? Math.max(DEFS[tb.t].w, DEFS[tb.t].d) / 2 + 1.3 : 1.1;
      if (dist > reach) {
        let ux = dx / dist, uz = dz / dist;
        const step = m.T.spd * dt;
        if (m.T.fly) {
          m.x += ux * step; m.z += uz * step;
          const gy = W.topSolid(m.x | 0, m.z | 0) + (tb ? 3 : 2.6);
          m.y += ((pd < 3 && !tb ? P.y + 1.2 : gy) - m.y) * Math.min(1, dt * 2);
        } else {
          let moved = false;
          for (const [ax, az] of [[ux, uz], [-uz * m.side, ux * m.side], [uz * m.side, -ux * m.side]]) {
            const nx = m.x + ax * step, nz = m.z + az * step;
            const ng = W.topSolid(nx | 0, nz | 0) + 1;
            if (ng - m.y <= 1.05) { m.x = nx; m.z = nz; m.y = ng > m.y ? ng : Math.max(ng, m.y - 9 * dt); moved = true; break; }
          }
          if (!moved) {
            m.blockT += dt;
            if (m.blockT > 2) { m.side *= -1; m.blockT = 0; }
            if (m.T.smash && m.blockT > 1.2) {
              const bx = (m.x + ux) | 0, bz = (m.z + uz) | 0;
              for (let y = Math.floor(m.y); y < m.y + 3; y++) if (W.solid(bx, y, bz) && W.get(bx, y, bz) !== W.B.GOLD && !(G.isProtected && G.isProtected(bx, y, bz))) { W.setBlock(bx, y, bz, 0); puff(bx + .5, y + .5, bz + .5, G.tileColor ? G.tileColor(W.INFO[W.get(bx, y, bz) || 3].t[1]) : 0x999999, 4); break; }
              m.blockT = 0;
            }
          } else m.blockT = Math.max(0, m.blockT - dt);
        }
        m.g.rotation.y = Math.atan2(ux, uz);
      } else if (tb) {
        m.atk -= dt;
        if (m.atk <= 0) {
          m.atk = 2; const st = Math.min(3, Math.floor(C.coins));
          C.coins -= st; C.attackT = 20; m.steals++;
          G.toastOnce('atk', DEFS[tb.t].n + '이 공격받아요! 몬스터를 막아요', 6);
          if (m.steals >= 3) remove(m, false);
          continue;
        }
      }
      // 주인공 공격
      const d3 = Math.hypot(P.x - m.x, (P.y + 0.8) - (m.y + 0.5), P.z - m.z);
      if (!cityView && d3 < 1.2 + m.T.r * 0.5 && P.hurtT <= 0) { P.hurtT = 1; P.hp--; G.hurt(); }
      // 모양 움직임
      m.ph += dt * 8;
      if (m.t === 'slime') { const s = Math.abs(Math.sin(m.ph)); m.g.scale.set(1 + (1 - s) * 0.15, 0.8 + s * 0.3, 1 + (1 - s) * 0.15); }
      if (m.t === 'bat') { const a = Math.sin(m.ph * 2) * 0.6; m.g.userData.wings[0].rotation.z = a; m.g.userData.wings[1].rotation.z = -a; }
      if (m.flash > 0) { m.flash -= dt; m.g.visible = Math.floor(m.flash * 30) % 2 === 0; } else m.g.visible = true;
      m.g.position.set(m.x, m.y + (m.t === 'slime' ? Math.abs(Math.sin(m.ph)) * 0.3 : 0), m.z);
    }
    // 경비탑과 성의 화살
    for (const b of C.blds) {
      const d = DEFS[b.t]; if (!d.def || !M.list.length) continue;
      b.cd = (b.cd || 0) - dt; if (b.cd > 0) continue;
      const c = G.Bld.center(b), oy = b.y + (b.t === 'castle' ? 11 : 9);
      let best = null, bd = 14 + d.def * 2;
      for (const m of M.list) { const dd = Math.hypot(m.x - c.x, m.z - c.z); if (dd < bd) { bd = dd; best = m; } }
      if (!best) continue;
      b.cd = 1.3 / d.def;
      const o = new THREE.Mesh(arrowGeo, arrowMat); o.position.set(c.x, oy, c.z); G.scene.add(o);
      M.arrows.push({ o, m: best });
    }
    for (let i = M.arrows.length - 1; i >= 0; i--) {
      const a = M.arrows[i], m = a.m, alive = M.list.includes(m);
      if (!alive) { G.scene.remove(a.o); M.arrows.splice(i, 1); continue; }
      const tx = m.x - a.o.position.x, ty = m.y + 0.5 - a.o.position.y, tz = m.z - a.o.position.z, l = Math.hypot(tx, ty, tz);
      if (l < 0.6) { G.scene.remove(a.o); M.arrows.splice(i, 1); M.hit(m, 1); continue; }
      const s = Math.min(l, 22 * dt);
      a.o.position.x += tx / l * s; a.o.position.y += ty / l * s; a.o.position.z += tz / l * s;
      a.o.lookAt(m.x, m.y + 0.5, m.z);
    }
  };
})(window.G);
