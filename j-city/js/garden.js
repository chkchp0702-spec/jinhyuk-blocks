// J-City — 물가·밭 꾸밈 (12/10): 물속에서 헤엄치다 가끔 뛰어오르는 물고기 · 물가 갈대와 부들 · 밭(농장 블록)에 자라는 밀 · 농장마다 허수아비(어깨에 까마귀)
// 블록이 아닌 장식이라 저장·함께하기와 상관없어요. 그리기 호출: 물고기 1 · 갈대 1 · 작물 1 · 허수아비 1 (모두 한 몸·재사용)
window.G = window.G || {};
(function (G) {
  const Gd = G.Garden = {};
  const uTime = { value: 0 }, tmp = new THREE.Object3D(), col = new THREE.Color();
  let fishMesh, fishPos, fishCol, reed, crop, crow;
  function hash(x, z, k) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function tex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t;
  }
  function cross(w, h) {
    const a = new THREE.PlaneGeometry(w, h), b = new THREE.PlaneGeometry(w, h);
    a.translate(0, h / 2, 0); b.translate(0, h / 2, 0); b.rotateY(Math.PI / 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([...a.attributes.uv.array, ...b.attributes.uv.array], 2));
    g.setIndex([...a.index.array, ...Array.from(b.index.array, v => v + 4)]);
    a.dispose(); b.dispose(); return g;
  }
  const sway = (amp) => sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
      transformed.x += sin(uTime * 1.8 + ph) * ${amp} * position.y * position.y; transformed.z += cos(uTime * 1.3 + ph) * ${amp * 0.6} * position.y * position.y;
      #endif`);
  };

  // ---------- 물고기 ----------
  const NFISH = 22, FC = [0xff8a3d, 0xffd23f, 0xff5d5d, 0x6ec6ff, 0xffffff, 0xff9ad0];
  const fish = [];
  Gd.init = function (scene) {
    const fT = tex(64, 32, x => {
      x.fillStyle = '#ffffff';
      x.beginPath(); x.ellipse(28, 16, 20, 9, 0, 0, Math.PI * 2); x.fill(); // 몸
      x.beginPath(); x.moveTo(46, 16); x.lineTo(62, 5); x.lineTo(58, 16); x.lineTo(62, 27); x.closePath(); x.fill(); // 꼬리
      x.beginPath(); x.moveTo(22, 8); x.lineTo(34, 2); x.lineTo(38, 9); x.closePath(); x.fill(); // 등지느러미
      x.fillStyle = 'rgba(0,0,0,0.16)'; x.beginPath(); x.ellipse(30, 21, 16, 4, 0, 0, Math.PI * 2); x.fill(); // 배 그늘
      x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(16, 10, 10, 3);
      x.fillStyle = 'rgba(0,0,0,0.25)'; for (const sx of [24, 31, 38]) x.fillRect(sx, 9, 2, 14); // 비늘 줄
      x.fillStyle = '#111'; x.fillRect(12, 12, 4, 4); x.fillStyle = '#fff'; x.fillRect(12, 12, 2, 2); // 눈
    });
    const g = new THREE.BufferGeometry();
    fishPos = new Float32Array(NFISH * 8 * 3); fishCol = new Float32Array(NFISH * 8 * 3);
    const uv = [], idx = [];
    for (let i = 0; i < NFISH; i++) {
      for (let q = 0; q < 2; q++) { uv.push(0, 0, 1, 0, 1, 1, 0, 1); const v = i * 8 + q * 4; idx.push(v, v + 1, v + 2, v, v + 2, v + 3); }
      fish.push({ on: false, x: 0, z: 0, y: 0, a: 0, sp: 1, ph: Math.random() * 9, turn: 0, jump: -1, c: FC[i % FC.length], s: 0.75 + Math.random() * 0.4 });
    }
    g.setAttribute('position', new THREE.BufferAttribute(fishPos, 3)); g.setAttribute('color', new THREE.BufferAttribute(fishCol, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    fishMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: fT, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    fishMesh.frustumCulled = false; scene.add(fishMesh);

    // ---------- 갈대·부들 ----------
    const rT = tex(32, 64, x => {
      const bl = [[3, 40, '#5f9e35', 1], [8, 56, '#78b843', 0], [13, 46, '#4f8f2a', -1], [18, 60, '#86c650', 0], [23, 42, '#5f9e35', 1], [28, 50, '#6faf3c', -1]];
      for (const [bx, h, c, lean] of bl) { x.fillStyle = c; for (let y = 0; y < h; y += 2) x.fillRect(bx + Math.round(lean * y / 18), 64 - y - 2, 2, 2); }
      x.fillStyle = '#7a4a22'; x.fillRect(7, 8, 4, 12); x.fillRect(17, 4, 4, 12); // 부들 이삭
      x.fillStyle = '#9a6430'; x.fillRect(8, 9, 1, 10); x.fillRect(18, 5, 1, 10);
      x.fillStyle = '#86c650'; x.fillRect(8, 2, 1, 6); x.fillRect(18, 0, 1, 4);
    });
    const rM = new THREE.MeshBasicMaterial({ map: rT, alphaTest: 0.5, side: THREE.DoubleSide });
    rM.onBeforeCompile = sway(0.05);
    reed = new THREE.InstancedMesh(cross(0.9, 1.5), rM, 420);
    // ---------- 밀 (새싹 → 노란 이삭) ----------
    const cT = tex(32, 32, x => {
      for (const bx of [2, 7, 12, 17, 22, 27]) {
        const h = 20 + ((bx * 7) % 9);
        x.fillStyle = '#e8e8e8'; x.fillRect(bx + 1, 32 - h, 1, h); x.fillRect(bx - 1, 32 - h * 0.5, 2, 1); x.fillRect(bx + 2, 32 - h * 0.7, 2, 1);
        x.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) { x.fillRect(bx, 32 - h - 1 + k * 2, 1, 2); x.fillRect(bx + 2, 32 - h + k * 2, 1, 2); }
        x.fillRect(bx + 1, 32 - h - 3, 1, 3);
      }
    });
    const cM = new THREE.MeshBasicMaterial({ map: cT, alphaTest: 0.5, side: THREE.DoubleSide });
    cM.onBeforeCompile = sway(0.12);
    crop = new THREE.InstancedMesh(cross(0.95, 0.9), cM, 900);
    crop.setColorAt(0, col.setHex(0xffffff));
    // ---------- 허수아비 (어깨에 까마귀) ----------
    crow = new THREE.InstancedMesh(scareGeo(), new THREE.MeshLambertMaterial({ vertexColors: true }), 40);
    for (const m of [reed, crop, crow]) { m.count = 0; m.frustumCulled = false; scene.add(m); }
  };
  function scareGeo() {
    const pos = [], nor = [], cl = [], c = new THREE.Color(), mm = new THREE.Matrix4(), e = new THREE.Euler();
    const add = (w, h, d, hex, x, y, z, rz) => {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); mm.makeRotationFromEuler(e.set(0, 0, rz || 0)); mm.setPosition(x, y, z); g.applyMatrix4(mm);
      const p = g.attributes.position.array, n = g.attributes.normal.array; c.setHex(hex);
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) cl.push(c.r, c.g, c.b);
      g.dispose();
    };
    const WD = 0x8b5a2b, ST = 0xe8c66a, ST2 = 0xd4a843;
    add(0.1, 1.9, 0.1, WD, 0, 0.95, 0); add(1.5, 0.08, 0.08, WD, 0, 1.45, 0); // 기둥·팔대
    add(0.5, 0.6, 0.3, 0xc0392b, 0, 1.28, 0); add(0.52, 0.08, 0.32, 0x8a5a26, 0, 1.0, 0); // 빨간 셔츠·끈
    for (const yy of [1.2, 1.38]) add(0.06, 0.06, 0.02, 0xffd34d, 0, yy, 0.16); // 단추
    add(1.2, 0.2, 0.22, 0x3c78c0, 0, 1.45, 0); add(0.2, 0.14, 0.2, 0xffffff & 0xc0392b | 0x4060a0, -0.45, 1.45, 0); add(0.2, 0.14, 0.2, 0x3c78c0, 0.45, 1.45, 0); // 소매·덧댄 천
    add(0.1, 0.18, 0.1, ST, -0.68, 1.38, 0, 0.4); add(0.1, 0.18, 0.1, ST2, 0.68, 1.38, 0, -0.4); add(0.12, 0.2, 0.12, ST, 0, 0.92, 0); // 삐죽 밀짚
    add(0.4, 0.4, 0.38, 0xf0dca0, 0, 1.82, 0); // 자루 얼굴
    add(0.08, 0.08, 0.02, 0x222222, -0.09, 1.86, 0.2); add(0.08, 0.08, 0.02, 0x222222, 0.09, 1.86, 0.2); add(0.2, 0.03, 0.02, 0x222222, 0, 1.74, 0.2); add(0.06, 0.06, 0.04, 0xff7a3a, 0, 1.8, 0.21); // 눈·바느질 입·당근 코
    add(0.7, 0.05, 0.7, ST, 0, 2.03, 0); add(0.38, 0.18, 0.38, ST2, 0, 2.14, 0); add(0.39, 0.05, 0.39, 0xc0392b, 0, 2.08, 0); // 밀짚모자
    add(0.16, 0.14, 0.24, 0x1e1e2a, 0.55, 1.58, 0); add(0.12, 0.12, 0.12, 0x1e1e2a, 0.55, 1.68, 0.1); add(0.05, 0.04, 0.08, 0xffb020, 0.55, 1.67, 0.19); // 까마귀
    add(0.03, 0.03, 0.02, 0xffffff, 0.5, 1.7, 0.16); add(0.14, 0.04, 0.12, 0x1e1e2a, 0.55, 1.6, -0.15);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    return geo;
  }

  // ---------- 자리 정하기 (가까운 곳만, 움직이면 다시) ----------
  const isWaterTop = (W, x, z) => W.get(x, W.SEA, z) === W.B.WATER && !W.get(x, W.SEA + 1, z);
  let lastX = -999, lastZ = -999, reT = 0, bldSig = '';
  function place(cx, cz, grow) {
    const W = G.W, B = W.B, R = 22;
    let nr = 0, nc = 0;
    const skip = Gd._scare || {};
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) continue;
      const y = W.topSolid(x, z), v = W.get(x, y, z);
      // 밭: 농장 블록 위가 비어 있으면 밀이 자라요
      if (v === B.FARM && !W.get(x, y + 1, z)) {
        if (nc < 900 && !skip[x + ',' + z]) {
          const h = hash(x, z, 21), g = Math.max(0.12, Math.min(1, grow + (h - 0.5) * 0.3));
          tmp.position.set(x + 0.5, y + 1, z + 0.5); tmp.rotation.set(0, h * 3.14, 0); tmp.scale.set(0.9 + h * 0.2, 0.25 + g * 0.85, 0.9 + h * 0.2); tmp.updateMatrix();
          crop.setMatrixAt(nc, tmp.matrix);
          col.setRGB(0.42 + g * 0.58, 0.78 + g * 0.06, 0.25 - g * 0.05); // 초록 새싹 → 노란 밀
          crop.setColorAt(nc++, col);
        }
        continue;
      }
      if (nr >= 420) continue;
      // 물가: 물에 닿은 땅, 또는 얕은 물 가장자리
      const hr = hash(x, z, 17);
      if (hr > 0.5) continue;
      let ok = false, yy = 0;
      if ((v === B.GRASS || v === B.SAND || v === B.DIRT) && y >= W.SEA && y <= W.SEA + 1 && !W.get(x, y + 1, z)) {
        if (isWaterTop(W, x + 1, z) || isWaterTop(W, x - 1, z) || isWaterTop(W, x, z + 1) || isWaterTop(W, x, z - 1)) { ok = true; yy = y + 1; }
      } else if (isWaterTop(W, x, z) && hr < 0.3 && W.solid(x, W.SEA - 1, z)) {
        if (W.solid(x + 1, W.SEA, z) || W.solid(x - 1, W.SEA, z) || W.solid(x, W.SEA, z + 1) || W.solid(x, W.SEA, z - 1)) { ok = true; yy = W.SEA; }
      }
      if (!ok) continue;
      const s = 0.7 + hash(x, z, 19) * 0.6;
      tmp.position.set(x + 0.2 + hash(x, z, 3) * 0.6, yy, z + 0.2 + hash(x, z, 5) * 0.6); tmp.rotation.set(0, hash(x, z, 11) * 3.14, 0); tmp.scale.set(s, s, s); tmp.updateMatrix();
      reed.setMatrixAt(nr++, tmp.matrix);
    }
    reed.count = nr; crop.count = nc;
    reed.instanceMatrix.needsUpdate = true; crop.instanceMatrix.needsUpdate = true;
    if (crop.instanceColor) crop.instanceColor.needsUpdate = true;
  }
  // 농장 건물마다 허수아비 하나 (밭 한가운데)
  function placeScare() {
    const all = (G.City && G.City.blds || []).concat(G.Net && G.Net.allBlds ? G.Net.allBlds() : []);
    const sig = all.filter(b => b.t === 'farm').map(b => b.x + ':' + b.z + ':' + b.y).join('|');
    if (sig === bldSig) return; bldSig = sig;
    let n = 0; Gd._scare = {};
    for (const b of all) {
      if (b.t !== 'farm' || n >= 40) continue;
      const x = b.x + 3, z = b.z + 3;
      tmp.position.set(x, b.y, z); tmp.rotation.set(0, hash(b.x, b.z, 2) * 6.28, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix();
      crow.setMatrixAt(n++, tmp.matrix);
      for (const [ox, oz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) Gd._scare[(x + ox) + ',' + (z + oz)] = 1;
    }
    crow.count = n; crow.instanceMatrix.needsUpdate = true;
    lastX = -999; // 밀 자리도 다시
  }

  // ---------- 물고기 움직이기 ----------
  function spawnFish(f, px, pz) {
    const W = G.W;
    for (let k = 0; k < 6; k++) {
      const x = Math.floor(px + (Math.random() - 0.5) * 44), z = Math.floor(pz + (Math.random() - 0.5) * 44);
      if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) continue;
      if (isWaterTop(W, x, z) && W.get(x, W.SEA - 1, z) === W.B.WATER) { f.on = true; f.x = x + 0.5; f.z = z + 0.5; f.a = Math.random() * 6.28; f.sp = 0.7 + Math.random() * 0.9; f.jump = -1; f.nextJ = 4 + Math.random() * 14; return; }
    }
    f.on = false;
  }
  function setQuad(o, ax, ay, az, bx, by, bz, ux, uy, uz) { // 가운데(ax..)에서 길이 방향(b)·폭 방향(u)
    const P = fishPos;
    P[o] = ax - bx - ux; P[o + 1] = ay - by - uy; P[o + 2] = az - bz - uz;
    P[o + 3] = ax + bx - ux; P[o + 4] = ay + by - uy; P[o + 5] = az + bz - uz;
    P[o + 6] = ax + bx + ux; P[o + 7] = ay + by + uy; P[o + 8] = az + bz + uz;
    P[o + 9] = ax - bx + ux; P[o + 10] = ay - by + uy; P[o + 11] = az - bz + uz;
  }
  function tickFish(dt, o) {
    const W = G.W, px = o.me.x, pz = o.me.z, lit = Math.min(1, 0.35 + o.L * 0.75);
    for (let i = 0; i < NFISH; i++) {
      const f = fish[i];
      if (!f.on || Math.hypot(f.x - px, f.z - pz) > 30) { if (Math.random() < 0.08) spawnFish(f, px, pz); }
      const base = i * 24;
      if (!f.on) { fishPos.fill(0, base, base + 24); continue; }
      f.ph += dt * (6 + f.sp * 4);
      if (f.jump < 0) {
        f.turn += (Math.random() - 0.5) * dt * 3; f.turn *= 0.97;
        f.a += f.turn * dt + Math.sin(f.ph * 0.13) * dt * 0.4;
        const nx = f.x + Math.sin(f.a) * f.sp * dt, nz = f.z + Math.cos(f.a) * f.sp * dt;
        if (isWaterTop(W, nx | 0, nz | 0) && isWaterTop(W, (nx + Math.sin(f.a) * 0.5) | 0, (nz + Math.cos(f.a) * 0.5) | 0)) { f.x = nx; f.z = nz; } else f.a += Math.PI * (0.6 + Math.random() * 0.4);
        f.y = W.SEA + 0.74 + Math.sin(f.ph * 0.2) * 0.04;
        f.nextJ -= dt;
        if (f.nextJ <= 0 && o.L > 0.3) { f.jump = 0; f.nextJ = 10 + Math.random() * 20; if (G.FX) G.FX.pop(f.x, W.SEA + 0.95, f.z, 0xdff6ff, 6, 2); }
      } else { // 퐁! 물 위로 뛰어올라 반원을 그리고 다시 쏙
        f.jump += dt / 0.9;
        f.x += Math.sin(f.a) * 1.6 * dt; f.z += Math.cos(f.a) * 1.6 * dt;
        f.y = W.SEA + 0.74 + Math.sin(Math.min(1, f.jump) * Math.PI) * 1.5;
        if (f.jump >= 1) { f.jump = -1; if (G.FX) G.FX.pop(f.x, W.SEA + 0.95, f.z, 0xdff6ff, 8, 2.5); if (!isWaterTop(W, f.x | 0, f.z | 0)) f.on = false; }
      }
      const s = f.s, wig = Math.sin(f.ph) * 0.25 * (f.jump < 0 ? 1 : 0.4);
      const yaw = f.a + wig, dx = Math.sin(yaw), dz = Math.cos(yaw);
      const pitch = f.jump >= 0 ? Math.cos(Math.min(1, f.jump) * Math.PI) * 0.9 : 0;
      // 그림의 머리는 왼쪽(u=0) → 길이 방향을 거꾸로 해서 머리가 앞으로
      const L = 0.5 * s, cp = Math.cos(pitch), sp = Math.sin(pitch);
      const bx = -dx * L * cp, by = -sp * L, bz = -dz * L * cp;
      setQuad(base, f.x, f.y, f.z, bx, by, bz, dz * 0.25 * s, 0, -dx * 0.25 * s); // 위에서 본 모양
      setQuad(base + 12, f.x, f.y, f.z, bx, by, bz, 0, 0.25 * s, 0); // 옆에서 본 모양
      const under = f.jump < 0 ? 1.15 : 1;
      col.setHex(f.c);
      for (let k = 0; k < 8; k++) { const q = (i * 8 + k) * 3; fishCol[q] = col.r * lit * under; fishCol[q + 1] = col.g * lit * under; fishCol[q + 2] = col.b * lit * under; }
    }
    fishMesh.geometry.attributes.position.needsUpdate = true; fishMesh.geometry.attributes.color.needsUpdate = true;
  }

  Gd.update = function (dt, o) {
    if (!reed) return;
    uTime.value = o.time;
    const walk = !o.cityView;
    reed.visible = walk; fishMesh.visible = walk;
    reT -= dt;
    if (reT <= 0) { reT = 2; placeScare(); }
    const W = G.W, C = G.City, grow = W.mode === 'kingdom' ? Math.max(0, Math.min(1, (C.t || 0) / 190)) : 0.9;
    const px = Math.floor(o.me.x), pz = Math.floor(o.me.z);
    if (Math.abs(px - lastX) > 3 || Math.abs(pz - lastZ) > 3 || reT === 2) { lastX = px; lastZ = pz; place(px, pz, grow); }
    const l = Math.min(1, 0.3 + o.L * 0.8);
    reed.material.color.setScalar(l); crop.material.color.setScalar(l);
    if (walk) tickFish(dt, o);
  };
})(window.G);
