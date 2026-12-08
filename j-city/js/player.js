// 블록 왕국 — 주인공(이동, 중력, 점프, 수영, 체력)
(function (G) {
  const W = G.W;
  const R = 0.3, H = 1.7, EYE = 1.55, SPEED = 4.8, GRAV = 24, JUMP = 8;
  const P = G.P = { lands: 0, bounceEv: 0, x: 48.5, y: 20, z: 48.5, vy: 0, yaw: 0, pitch: 0, ground: false, hp: 5, maxHp: 5, hurtT: 0, fly: false, crouch: false };
  const CH_H = 0.9, CH_EYE = 0.75;
  const hgt = () => P.crouch ? CH_H : H;

  function hit(x, y, z, hh) {
    const HH = hh || hgt();
    for (let i = Math.floor(x - R); i <= Math.floor(x + R - 1e-4); i++)
      for (let j = Math.floor(y); j <= Math.floor(y + HH - 1e-4); j++)
        for (let k = Math.floor(z - R); k <= Math.floor(z + R - 1e-4); k++)
          if (W.solid(i, j, k)) return true;
    return false;
  }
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
  P.eyeH = () => P.crouch ? CH_EYE : EYE;
  P.eye = () => ({ x: P.x, y: P.y + P.eyeH(), z: P.z });
  // 숙이기: 일어설 자리가 있을 때만 일어나요
  P.setCrouch = function (on) {
    if (on) { P.crouch = true; return true; }
    if (hit(P.x, P.y, P.z, H)) return false;
    P.crouch = false; return true;
  };
  P.overlaps = (bx, by, bz) =>
    bx + 1 > P.x - R && bx < P.x + R && by + 1 > P.y && by < P.y + hgt() && bz + 1 > P.z - R && bz < P.z + R;

  P.update = function (dt, inp) {
    if (P.hurtT > 0) P.hurtT -= dt;
    const inWater = W.get(Math.floor(P.x), Math.floor(P.y + 0.4), Math.floor(P.z)) === W.B.WATER;
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
    let fx = -s * inp.f + c * inp.r, fz = -c * inp.f - s * inp.r;
    const len = Math.hypot(fx, fz);
    if (len > 1) { fx /= len; fz /= len; }
    const sp = SPEED * (P.fly ? 1.6 : inWater ? 0.6 : 1) * (P.crouch && !P.fly ? 0.45 : 1);
    const vx = fx * sp, vz = fz * sp;

    if (P.fly) P.vy = (inp.jump ? 6 : 0) - (inp.down ? 6 : 0);
    else P.vy -= GRAV * dt * (inWater ? 0.35 : 1);
    if (P.fly) { }
    else if (inWater) { P.vy = Math.max(P.vy, -3); if (inp.jump) P.vy = 4; }
    else if (inp.jump && P.ground) P.vy = JUMP;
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
    if (hit(nx, P.y, P.z)) blocked = true; else P.x = nx;
    const nz = P.z + vz * dt;
    if (hit(P.x, P.y, nz)) blocked = true; else P.z = nz;
    if (!P.fly && !P.crouch && blocked && (P.ground || wasGround || inWater) && len > 0.2 && !hit(P.x, P.y + 1.1, P.z)) P.vy = inWater ? 6 : JUMP;
    if (P.y > W.SY + 12) P.y = W.SY + 12;

    if (P.y < -10) P.spawn();
  };
})(window.G);
