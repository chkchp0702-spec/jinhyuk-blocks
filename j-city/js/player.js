// 블록 왕국 — 주인공(이동, 중력, 점프, 수영, 체력)
(function (G) {
  const W = G.W;
  const R = 0.3, H = 1.7, EYE = 1.55, SPEED = 4.8, GRAV = 24, JUMP = 8;
  const P = G.P = { lands: 0, bounceEv: 0, x: 48.5, y: 20, z: 48.5, vy: 0, yaw: 0, pitch: 0, ground: false, hp: 5, maxHp: 5, hurtT: 0, fly: false, crouch: false };
  const CH_H = 0.9, CH_EYE = 0.75;
  // 🍳 요리 마법: P.small(꼬마 — 숙인 것처럼 낮아져서 1칸 구멍으로 쏙) · P.waterWalk(물 위 걷기)
  const hgt = () => (P.crouch || P.small) ? CH_H : H;

  function hit(x, y, z, hh) {
    const HH = hh || hgt();
    const feet = Math.floor(P.y + 0.01); // 물 위 걷기: 지금 발보다 아래에 있는 물 맨 윗칸만 바닥처럼
    for (let i = Math.floor(x - R); i <= Math.floor(x + R - 1e-4); i++)
      for (let j = Math.floor(y); j <= Math.floor(y + HH - 1e-4); j++)
        for (let k = Math.floor(z - R); k <= Math.floor(z + R - 1e-4); k++) {
          if (W.solid(i, j, k)) return true;
          if ((P.waterWalk || P.boat) && j < feet && W.get(i, j, k) === W.B.WATER && W.get(i, j + 1, k) !== W.B.WATER) return true;
        }
    return false;
  }
  P.hit = (x, y, z, hh) => hit(x, y, z, hh);
  P.canStand = () => !hit(P.x, P.y, P.z, H);
  P.spawn = function (cx, cz) {
    const h = G.home || { x: W.SX / 2, z: W.SZ / 2 };
    const c = Math.floor(cx ?? h.x), d = Math.floor(cz ?? h.z);
    P.x = c + 0.5; P.z = d + 0.5; P.vy = 0;
    let y = W.SY - 1;
    while (y > 0 && !W.solid(c, y, d)) y--;
    P.y = y + 1;
    while (hit(P.x, P.y, P.z) && P.y < W.SY) P.y++;
  };
  // 발밑(네 귀퉁이)에 이 블록이 있나요?
  function onBlock(type) {
    const y = Math.floor(P.y + 0.01) - 1;
    for (const [ox, oz] of [[0, 0], [-R + 0.02, -R + 0.02], [R - 0.02, -R + 0.02], [-R + 0.02, R - 0.02], [R - 0.02, R - 0.02]])
      if (W.get(Math.floor(P.x + ox), y, Math.floor(P.z + oz)) === type) return true;
    return false;
  }
  P.onBlock = onBlock;
  P.eyeH = () => P.small ? (P.crouch ? 0.5 : 0.72) : P.crouch ? CH_EYE : EYE;
  P.eye = () => ({ x: P.x, y: P.y + P.eyeH(), z: P.z });
  // 숙이기: 일어설 자리가 있을 때만 일어나요
  P.setCrouch = function (on) {
    if (on) { P.crouch = true; return true; }
    if (hit(P.x, P.y, P.z, H)) return false;
    P.crouch = false; return true;
  };
  P.overlaps = (bx, by, bz) =>
    bx + 1 > P.x - R && bx < P.x + R && by + 1 > P.y && by < P.y + hgt() && bz + 1 > P.z - R && bz < P.z + R;

  // ---------- 쓩 승강기 ----------
  // 발밑 승강기 블록 (가운데 → 네 귀퉁이)
  function liftUnder() {
    const y = Math.floor(P.y + 0.01) - 1;
    for (const [ox, oz] of [[0, 0], [-R + 0.02, -R + 0.02], [R - 0.02, -R + 0.02], [-R + 0.02, R - 0.02], [R - 0.02, R - 0.02]]) {
      const x = Math.floor(P.x + ox), z = Math.floor(P.z + oz);
      if (W.get(x, y, z) === W.B.LIFT) return { x, y, z };
    }
    return null;
  }
  // 같은 줄 위(dir 1)·아래(dir -1) 16칸 안의 다음 승강기 → 그 위에 설 자리가 있으면 거기로 쓩!
  const LIFT_RANGE = 16;
  function liftGo(dir) {
    const l = liftUnder(); if (!l) return 0;
    for (let k = 1; k <= LIFT_RANGE; k++) {
      const y = l.y + dir * k;
      if (y < 0 || y >= W.SY) break;
      if (W.get(l.x, y, l.z) !== W.B.LIFT) continue;
      if (hit(l.x + 0.5, y + 1, l.z + 0.5, H)) { P.liftEv = { fail: dir, blocked: 1 }; return -1; } // 그 층 승강기 위가 막혔어요
      const from = { x: P.x, y: P.y, z: P.z };
      P.x = l.x + 0.5; P.z = l.z + 0.5; P.y = y + 1; P.vy = 0; P.ground = true; P.crouch = false;
      P.liftEv = { dir, from, to: { x: P.x, y: P.y, z: P.z }, floors: k };
      return 1;
    }
    P.liftEv = { fail: dir }; return -1;
  }
  let jumpPrev = false, crouchPrev = false, liftHold = false;
  // 쭈욱 미끄럼 얼음: 얼음 위(또는 얼음에서 뛰어오른 동안)에서는 속도가 천천히 바뀌어요
  let mvx = 0, mvz = 0, iceAir = false;
  const ICE_SPEED = 1.35, ICE_GRIP = 1.5, ICE_AIR_GRIP = 0.5;

  P.update = function (dt, inp) {
    if (P.hurtT > 0) P.hurtT -= dt;
    // 🧗 짚라인: 매달려 있는 동안은 zip.js 가 움직여요
    if (P.zipRide) { P.zipRide(dt, inp); jumpPrev = !!inp.jump; crouchPrev = P.crouch; return; }
    // 승강기 위에서 [점프]를 막 눌렀으면 위층으로, [숙이기]를 막 했으면 아래층으로 (날 때는 안 돼요)
    const jumpEdge = inp.jump && !jumpPrev, crouchEdge = P.crouch && !crouchPrev;
    jumpPrev = !!inp.jump; crouchPrev = P.crouch;
    if (!inp.jump) liftHold = false;
    if (!P.fly && P.ground && (jumpEdge || crouchEdge) && liftUnder()) {
      const r = liftGo(jumpEdge ? 1 : -1);
      if (r === 1) { crouchPrev = false; liftHold = jumpEdge; return; }
    }
    if (liftHold) inp = Object.assign({}, inp, { jump: false }); // 쓩 올라간 뒤 점프를 누르고 있어도 바로 뛰지 않아요
    const inWater = W.get(Math.floor(P.x), Math.floor(P.y + 0.4), Math.floor(P.z)) === W.B.WATER;
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
    let fx = -s * inp.f + c * inp.r, fz = -c * inp.f - s * inp.r;
    const len = Math.hypot(fx, fz);
    if (len > 1) { fx /= len; fz /= len; }
    const sp = SPEED * (P.fly ? 1.6 * (P.flyMul || 1) : inWater ? 0.6 : 1) * (P.crouch && !P.fly ? 0.45 : 1) * (P.fly ? 1 : (P.speedMul || 1) * (P.slow || 1) * (P.rideMul || 1)); // 🚗 탈것(ride.js): rideMul·flyMul·boat // 🍤 번개 다리
    let vx = fx * sp, vz = fz * sp;
    // 얼음: 숙이면 바로 멈추고, 아니면 쭈욱 미끄러져요 (손을 떼도 천천히 멈춰요)
    const onIce = P.ground && !P.fly && !inWater && onBlock(W.B.ICE);
    P.onIce = onIce;
    if (!P.fly && !inWater && !P.crouch && (onIce || (!P.ground && iceAir))) {
      const k = 1 - Math.exp(-dt * (onIce ? ICE_GRIP : ICE_AIR_GRIP)), ts = SPEED * ICE_SPEED;
      mvx += (fx * ts - mvx) * k; mvz += (fz * ts - mvz) * k;
      vx = mvx; vz = mvz;
    } else { mvx = vx; mvz = vz; }
    if (P.ground || P.fly || inWater) iceAir = onIce;

    if (P.fly) P.vy = (inp.jump ? 6 : 0) - (inp.down ? 6 : 0);
    else { P.vy -= GRAV * dt * (inWater ? 0.35 : P.floaty && P.vy < 0 ? 0.3 : 1); if (P.floaty && !inWater && P.vy < -2.5) P.vy = -2.5; } // 🧁 둥실 풍선
    if (P.fly) { }
    else if (inWater) { P.vy = Math.max(P.vy, -3); if (inp.jump) P.vy = 4; }
    else if (inp.jump && P.ground) P.vy = JUMP * (P.jumpMul || 1); // 🍙 캥거루 점프
    const ny = P.y + P.vy * dt;
    const wasGround = P.ground;
    P.ground = false;
    let boing = 0;
    if (hit(P.x, ny, P.z)) {
      if (P.vy < 0) {
        P.ground = true; const t = Math.floor(ny) + 1; if (!hit(P.x, t, P.z)) P.y = t;
        if (!wasGround) P.lands++;
        // 통통 블록: 숙이지 않았으면 하늘 높이 퐁! (떨어진 만큼 더 높이, 점프를 누르고 있으면 조금 더)
        if (!P.crouch && !P.fly && onBlock(W.B.BOUNCE)) boing = Math.max(13, Math.min(19, -P.vy * 0.9)) + (inp.jump ? 3 : 0);
      }
      else { const t = Math.floor(ny + hgt()) - hgt() - 1e-3; if (!hit(P.x, t, P.z)) P.y = t; }
      P.vy = 0;
      if (boing) { P.vy = boing; P.ground = false; P.bounceEv = boing; }
    } else P.y = ny;

    let blocked = false;
    const nx = P.x + vx * dt;
    if (hit(nx, P.y, P.z)) { blocked = true; mvx = 0; } else P.x = nx;
    const nz = P.z + vz * dt;
    if (hit(P.x, P.y, nz)) { blocked = true; mvz = 0; } else P.z = nz;
    if (!P.fly && !P.crouch && blocked && (P.ground || wasGround || inWater) && len > 0.2 && !hit(P.x, P.y + 1.1, P.z)) P.vy = inWater ? 6 : JUMP;
    if (P.y > W.SY + 12) P.y = W.SY + 12;

    if (P.y < -10) { P.spawn(); mvx = mvz = 0; }
  };
})(window.G);
