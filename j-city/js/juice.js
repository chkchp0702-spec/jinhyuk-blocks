// J-City — 손맛(12/26): 짓고 캘 때의 느낌을 더해요 (규칙·조작·저장·함께하기는 그대로, 내 화면·내 소리만)
//   ✋ 손에 든 블록: 지금 고른 블록이 화면 오른쪽 아래에 보여요(걸으면 흔들, 캐기·놓기 때 휘두르고, 블록을 바꾸면 쏙 내려갔다 올라와요)
//   🧱 놓을 때: 블록이 통! 커졌다 자리 잡고 발밑 먼지 + 재질 소리 / ⛏ 캘 때: 블록 색 조각이 튀어 바닥에 통통 + 재질 소리
//   👟 걷기: 재질별 작은 발소리 · 점프·착지 소리 · 높은 데서 떨어지면 먼지와 카메라 살짝 눌림 · 아주 약한 걸음 흔들림 · 물에 첨벙
// 그리기 호출: 손 블록 1 · 조각/먼지 1(있을 때만) · 놓기 통 최대 3(0.14초 동안만). 매 프레임 새로 만드는 물체 없음.
window.G = window.G || {};
(function (G) {
  const J = G.Juice = {};
  const W = G.W, B = W.B, INFO = W.INFO;
  let scene, cam, hl, hand, handGeo, handSel = -1, showSel = -1, swap = 0, swing = 0, swingK = 0, bobT = 0, bobA = 0, dip = 0, camY = 0;
  let chips, pops = [], popI = 0, live = 0;
  const N = 120, pt = []; // 조각·먼지 풀
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let wasGround = true, minVy = 0, stride = 0, lx = 0, lz = 0, wasWet = false, airT = 0, first = true;

  // 재질 나누기 (소리·먼지용)
  const KIND = {};
  const setK = (k, a) => a.forEach(b => { if (b !== undefined) KIND[b] = k; });
  setK('soft', [B.GRASS, B.DIRT, B.FARM, B.HAY, B.BED]);
  setK('stone', [B.STONE, B.COBBLE, B.BRICK, B.ROAD, B.WALL, B.ROOF, B.SECRET, B.ORE_G, B.ORE_C, B.ORE_R, B.CAMP, B.POT]);
  setK('wood', [B.LOG, B.PLANK, B.DOOR, B.DOOR_OPEN, B.CHAIR, B.TABLE, B.SHELF, B.STALL, B.ZIP, B.QUIZ, B.BELL]);
  setK('glass', [B.GLASS, B.CRYSTAL, B.ICE, B.RUBY, B.TANK]);
  setK('sand', [B.SAND]); setK('leaf', [B.LEAF, B.HEDGE]); setK('metal', [B.METAL, B.GOLD, B.LIFT, B.CANNON, B.BUTTON, B.TWIN]);
  const kind = b => KIND[b] || (W.isTank(b) ? 'glass' : b >= B.COLOR ? 'toy' : b >= B.START && b <= B.NOTE + 6 ? 'toy' : 'wood');
  J.kind = kind;

  // 정육면체 한 개의 무늬 좌표를 블록 b 로 (아틀라스 16칸 × 9줄 — 비율로만 계산해 그림 크기와 상관없어요)
  const FACE_T = [1, 1, 0, 2, 1, 1], FACE_S = [0.82, 0.82, 1, 0.55, 0.7, 0.7], IN = 0.03;
  function cubeGeo() {
    const g = new THREE.BoxGeometry(1, 1, 1), c = new Float32Array(72);
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = (f * 4 + k) * 3; c[i] = c[i + 1] = c[i + 2] = FACE_S[f]; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.userData.uv0 = g.attributes.uv.array.slice();
    return g;
  }
  function setTile(g, b) {
    const inf = INFO[b] || INFO[B.PLANK], uv = g.attributes.uv, u0 = g.userData.uv0;
    for (let f = 0; f < 6; f++) {
      let t = inf.t[FACE_T[f]]; if (inf.door && FACE_T[f] === 1) t = 31;
      const c = t % 16, r = Math.floor(t / 16);
      for (let k = 0; k < 4; k++) { const i = (f * 4 + k) * 2; uv.array[i] = (c + IN + u0[i] * (1 - 2 * IN)) / 16; uv.array[i + 1] = 1 - (r + IN + (1 - u0[i + 1]) * (1 - 2 * IN)) / 9; }
    }
    uv.needsUpdate = true;
  }

  J.init = function (sc, cm, hlMesh) {
    scene = sc; cam = cm; hl = hlMesh || null;
    if (!cam.parent) scene.add(cam); // 카메라에 붙인 손 블록이 그려지려면 카메라도 장면 안에 있어야 해요
    // ✋ 손에 든 블록: 맨 마지막에 깊이 검사 없이 그려 벽에 파묻히지 않아요 (볼록한 한 덩어리라 뒷면 가리기만으로 충분)
    handGeo = cubeGeo();
    hand = new THREE.Mesh(handGeo, new THREE.MeshBasicMaterial({ map: G.atlas, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, fog: false }));
    hand.renderOrder = 999; hand.frustumCulled = false; hand.visible = false; cam.add(hand);
    // 🧱 놓기 통! (세 개를 돌려 써요)
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(cubeGeo(), new THREE.MeshBasicMaterial({ map: G.atlas, vertexColors: true, fog: true }));
      m.visible = false; m.frustumCulled = false; scene.add(m); pops.push({ m, t: 0 });
    }
    // ⛏ 조각·먼지: 작은 상자 120개를 한 번에 그려요
    chips = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), N);
    chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage); chips.frustumCulled = false; chips.visible = false;
    for (let i = 0; i < N; i++) { pt.push({ t: 0, T: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0.1, g: 1, rx: 0, ry: 0, c: 0 }); chips.setColorAt(i, col.set(0xffffff)); }
    chips.count = 0; // (색 칸을 120개로 만든 뒤에 0으로)
    scene.add(chips);
  };

  let cur = 0;
  function emit(x, y, z, vx, vy, vz, s, T, g, c) {
    const p = pt[cur]; cur = (cur + 1) % N;
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = s; p.t = p.T = T; p.g = g; p.c = c; p.rx = Math.random() * 6; p.ry = Math.random() * 6;
  }
  const shade = (c, k) => { const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return (r << 16) | (g << 8) | b; };
  function dust(x, y, z, n, c, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (sp || 1) * (0.5 + Math.random()); emit(x + Math.cos(a) * 0.25, y + 0.05, z + Math.sin(a) * 0.25, Math.cos(a) * v, 0.5 + Math.random() * 0.8, Math.sin(a) * v, 0.09 + Math.random() * 0.07, 0.35 + Math.random() * 0.25, 0.12, shade(c, 0.9 + Math.random() * 0.25)); }
  }
  const DUSTC = { soft: 0x9a7a4a, stone: 0xb8b8bc, wood: 0xc8a878, glass: 0xdff2ff, sand: 0xead890, leaf: 0x6ac85a, metal: 0xd0d4dc, toy: 0xffffff };
  const under = me => { const x = Math.floor(me.x), z = Math.floor(me.z); let y = Math.floor(me.y - 0.05); let b = W.get(x, y, z); if (!b || b === B.WATER) b = W.get(x, --y, z); return b; };

  // ⛏ 캐기: 블록 색 조각이 사방으로 튀어 떨어져요
  J.dig = function (x, y, z, b) {
    if (!chips) return;
    const inf = INFO[b]; if (!inf) return;
    const c0 = G.tileColor(inf.t[1]), c1 = G.tileColor(inf.t[0]);
    for (let i = 0; i < 16; i++) {
      const top = i < 5, px = x + 0.15 + Math.random() * 0.7, py = y + (top ? 0.75 + Math.random() * 0.2 : 0.1 + Math.random() * 0.7), pz = z + 0.15 + Math.random() * 0.7;
      emit(px, py, pz, (px - x - 0.5) * 5 + (Math.random() - 0.5) * 1.5, 2 + Math.random() * 3.6, (pz - z - 0.5) * 5 + (Math.random() - 0.5) * 1.5, 0.07 + Math.random() * 0.1, 0.55 + Math.random() * 0.4, 1, shade(top ? c1 : c0, 0.75 + Math.random() * 0.5));
    }
    swing = 1; swingK = 0;
    G.Snd && G.Snd.blk && G.Snd.blk(kind(b), 'dig');
  };
  // 🧱 놓기: 통! + 발밑 먼지
  J.place = function (x, y, z, b) {
    if (!chips) return;
    const p = pops[popI]; popI = (popI + 1) % pops.length;
    setTile(p.m.geometry, b); p.m.position.set(x + 0.5, y + 0.5, z + 0.5); p.t = 0.14; p.m.visible = true; p.m.scale.setScalar(1.18);
    const k = kind(b);
    if (b !== B.WATER) dust(x + 0.5, y, z + 0.5, 6, DUSTC[k] || 0xcccccc, 1.3);
    swing = 1; swingK = 1;
    G.Snd && G.Snd.blk && (b === B.WATER ? G.Snd.water && G.Snd.water() : G.Snd.blk(k, 'place'));
  };
  J.camY = () => camY;

  J.update = function (dt, o) {
    if (!hand) return;
    const me = o.me, run = o.started && !o.paused, fp = run && !o.cityView && !o.top && !(G.Ride && G.Ride.riding && G.Ride.riding());
    // ---- 걷기: 발소리·점프·착지·첨벙·걸음 흔들림 ----
    let moving = 0;
    if (fp && dt > 0) {
      const dx = me.x - lx, dz = me.z - lz, d = Math.hypot(dx, dz), wet = W.get(Math.floor(me.x), Math.floor(me.y + 0.4), Math.floor(me.z)) === B.WATER;
      const ride = me.zip || me.cn || me.sit || me.pig || me.fly;
      if (first || d > 3) { first = false; wasGround = me.ground; wasWet = wet; minVy = 0; airT = 0; } // 처음·순간이동은 조용히
      else {
        if (me.ground && !ride && !wet && d > 0.0005) { moving = Math.min(1, d / dt / 4.8); stride += d; if (stride > (me.crouch ? 1.3 : 2.1)) { stride = 0; G.Snd && G.Snd.blk && G.Snd.blk(kind(under(me)), 'step'); } }
        if (!me.ground) { airT += dt; minVy = Math.min(minVy, me.vy); }
        if (wasGround && !me.ground && me.vy > 3 && !ride && !wet) G.Snd && G.Snd.hop && G.Snd.hop();
        if (!wasGround && me.ground && !ride) {
          const v = -minVy;
          if (v > 5 && airT > 0.12) { const b = under(me), k = kind(b); G.Snd && G.Snd.land && G.Snd.land((v - 4) / 14); if (b && b !== B.BOUNCE) G.Snd.blk(k, 'step');
            if (v > 9.5) { dip = Math.min(0.2, (v - 8) * 0.016); dust(me.x, me.y, me.z, v > 14 ? 12 : 7, DUSTC[k] || 0xcccccc, 1.6 + (v - 9.5) * 0.12); } }
        }
        if (me.ground) { minVy = 0; airT = 0; }
        if (wet !== wasWet && !me.fly) { if (wet && me.vy < -1.5) { G.Snd && G.Snd.splash && G.Snd.splash(); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; emit(me.x + Math.cos(a) * 0.3, W.SEA + 0.9, me.z + Math.sin(a) * 0.3, Math.cos(a) * 1.6, 2.2 + Math.random() * 2, Math.sin(a) * 1.6, 0.07 + Math.random() * 0.05, 0.5, 1, 0xcfeaff); } } wasWet = wet; }
        wasGround = me.ground;
      }
      lx = me.x; lz = me.z;
    } else first = true;
    bobA += (moving - bobA) * Math.min(1, dt * 8); bobT += dt * (6.5 + moving * 3.2) * (bobA > 0.02 ? 1 : 0);
    dip = Math.max(0, dip - dt * 0.9);
    camY = fp ? Math.sin(bobT * 2) * 0.022 * bobA - dip * Math.sin(Math.min(1, dip / 0.2) * 1.5708) : 0;

    // ---- ✋ 손에 든 블록 ----
    const show = fp && o.mode !== 'war' && INFO[o.sel];
    if (show) {
      if (handSel !== o.sel) { handSel = o.sel; if (showSel < 0) { showSel = o.sel; setTile(handGeo, showSel); } else swap = 1; }
      if (swap > 0) { const b = swap; swap = Math.max(0, swap - dt * 6.5); if (b > 0.5 && swap <= 0.5) { showSel = handSel; setTile(handGeo, showSel); G.Snd && G.Snd.swish && G.Snd.swish(); } }
      swing = Math.max(0, swing - dt * 5.5);
      const hh = Math.tan(cam.fov * 0.5 * Math.PI / 180) * 0.8, hw = hh * cam.aspect, wide = cam.aspect > 1.2;
      const sw = Math.sin(Math.min(1, 1 - swing) * Math.PI) * (swing > 0 ? 1 : 0), dn = Math.sin(swap * Math.PI) * 0.5;
      const bx = Math.sin(bobT) * 0.018 * bobA, by = -Math.abs(Math.cos(bobT)) * 0.02 * bobA;
      hand.position.set(Math.min(hw * (wide ? 0.47 : 0.5), 1.1) + bx - sw * (swingK ? 0.05 : 0.14), -hh * (wide ? 0.4 : 0.62) + by - dn + (me.vy || 0) * -0.004 * (me.ground ? 0 : 1) - sw * (swingK ? 0.02 : 0.1), -0.8 - sw * (swingK ? 0.26 : 0.16));
      hand.rotation.set(0.22 - sw * (swingK ? 0.25 : 1.0), -0.62 + sw * (swingK ? 0 : 0.35), 0.06);
      hand.scale.setScalar(wide ? 0.23 : 0.28);
      hand.material.color.setScalar(Math.max(0.45, Math.min(1, o.L === undefined ? 1 : o.L + 0.08)));
      hand.visible = true;
    } else { hand.visible = false; if (!fp) showSel = handSel = -1; }

    // ---- 🧱 놓기 통 ----
    for (const p of pops) if (p.t > 0) {
      p.t -= dt; const k = Math.max(0, p.t / 0.14);
      if (p.t <= 0) p.m.visible = false; else { p.m.scale.setScalar(1.012 + 0.17 * k * k); p.m.material.color.setScalar(1 + 0.45 * k); }
    }
    // ---- ⛏ 조각·먼지 ----
    let n = 0;
    for (let i = 0; i < N; i++) {
      const p = pt[i]; if (p.t <= 0) continue;
      p.t -= dt; if (p.t <= 0) continue;
      p.vy -= 16 * p.g * dt; p.x += p.vx * dt; p.z += p.vz * dt; const ny = p.y + p.vy * dt;
      if (p.g > 0.5 && p.vy < 0 && W.solid(Math.floor(p.x), Math.floor(ny - p.s * 0.5), Math.floor(p.z))) { p.vy = -p.vy * 0.38; p.vx *= 0.6; p.vz *= 0.6; if (p.vy < 0.6) p.vy = 0; }
      else p.y = ny;
      if (p.g < 0.5) { p.vx *= 1 - dt * 3; p.vz *= 1 - dt * 3; }
      const k = p.t / p.T, s = p.s * (p.g < 0.5 ? 0.6 + (1 - k) * 1.2 : Math.min(1, k * 2.5));
      tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.rx + p.t * 5 * p.g, p.ry + p.t * 4 * p.g, 0); tmp.scale.setScalar(s * (p.g < 0.5 ? k : 1)); tmp.updateMatrix();
      chips.setMatrixAt(n, tmp.matrix); chips.setColorAt(n, col.setHex(p.c)); n++;
    }
    live = n; chips.count = n; chips.visible = n > 0;
    if (n) { chips.instanceMatrix.needsUpdate = true; if (chips.instanceColor) chips.instanceColor.needsUpdate = true; chips.material.color.setScalar(Math.max(0.45, Math.min(1, o.L === undefined ? 1 : o.L + 0.08))); }

    // ---- 바라보는 블록 테두리: 은은히 숨쉬어요 ----
    if (hl && hl.visible) { const b = 0.5 + 0.5 * Math.sin(o.time * 4.2); hl.material.color.setScalar(0.04 + b * 0.5); hl.scale.setScalar(1.001 + b * 0.007); }
  };
  J._m = () => ({ hand, chips, pops, live, pt });
})(window.G);
