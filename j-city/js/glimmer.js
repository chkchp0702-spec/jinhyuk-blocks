// J-City — 밤바다 빛나는 플랑크톤 띠 · 비 오는 날 처마 끝 물방울(톡 튀어요) · 단풍·벚꽃 숲 바닥 낙엽 카펫 · 아침 풀잎 이슬 반짝
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 플랑크톤 1 · 물방울 1 · 낙엽 카펫 1 · 이슬 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Gl = G.Glimmer = {};
  const NPL = 260, NDR = 140, NEAVE = 48, NCAR = 700, NDEW = 220;
  const uTime = { value: 0 };
  let pl, plGeo, plPos, plA, plS, dr, drGeo, drPos, drA, drK, car, carGeo, dew, dewGeo, dewPos, dewA;
  const pls = [], drops = [], eaves = [], dews = [];
  let carKey = '', eaveKey = '', eaveT = 0, dewKey = '';
  Gl._dbg = () => ({ pl: pl ? [pl.visible, pls.filter(p => p.on).length] : 0, eaves: eaves.length, drops: drops.filter(d => d.life > 0).length, car: car ? [car.visible, carGeo.drawRange.count / 6] : 0, dew: dew ? [dew.visible, dews.length] : 0 });

  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  // world.js 의 숲 색과 똑같은 계산 (벚꽃 숲 1 · 단풍 숲 2), 숲 가장자리로 갈수록 듬성듬성(0~1)
  function zone(x, z) {
    const ch = Math.sin(x * 0.11 + 2.0) * Math.sin(z * 0.093 + 1.0), au = Math.sin(x * 0.083 - 0.7) * Math.sin(z * 0.121 + 2.4);
    const k = Math.max(0, Math.min(1, (ch - 0.72) / 0.12)), a = Math.max(0, Math.min(1, (au - 0.8) / 0.1)) * (1 - k);
    return k > 0.2 ? [1, k] : a > 0.2 ? [2, a] : [0, 0];
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); return t;
  }
  function morning() {
    const C = G.City; if (!C || W().mode !== 'kingdom') return 0;
    const t = C.t, DAY = 240, NIGHT = 75;
    if (t > DAY + NIGHT - 10) return (t - (DAY + NIGHT - 10)) / 10;
    if (t < 40) return 1;
    return Math.max(0, 1 - (t - 40) / 45);
  }

  Gl.init = function (scene) {
    // ---------- ✨ 밤바다 플랑크톤: 물 위에 하늘·민트빛 알갱이가 띠처럼 반짝반짝 ----------
    plGeo = new THREE.BufferGeometry(); plPos = new Float32Array(NPL * 3); plA = new Float32Array(NPL); plS = new Float32Array(NPL);
    plGeo.setAttribute('position', new THREE.BufferAttribute(plPos, 3)); plGeo.setAttribute('aA', new THREE.BufferAttribute(plA, 1)); plGeo.setAttribute('aS', new THREE.BufferAttribute(plS, 1));
    pl = new THREE.Points(plGeo, new THREE.ShaderMaterial({
      uniforms: { uTime, uN: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aA; attribute float aS; uniform float uTime; varying float vA; varying float vS;
        void main(){ vS = aS; vA = aA * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aS * 2.0) + aS * 40.0), 2.0));
          vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(18.0, (55.0 + aS * 40.0) / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uN; varying float vA; varying float vS;
        void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.0, d); core *= core;
          vec3 c = mix(vec3(0.25, 0.95, 1.0), vec3(0.45, 1.0, 0.7), vS); c = mix(c, vec3(0.75, 0.6, 1.0), step(0.85, vS));
          gl_FragColor = vec4(c * core * 1.3 + core * core * 0.4, 1.0) * vA * uN; }`
    }));
    pl.frustumCulled = false; pl.visible = false; pl.renderOrder = 4; scene.add(pl);
    for (let i = 0; i < NPL; i++) pls.push({ on: false, x: 0, z: 0, vx: 0, vz: 0, ph: Math.random() * 9, life: 0 });

    // ---------- 💧 처마 끝 물방울: 비가 오면 지붕 끝에서 똑똑, 땅에 닿으면 톡 ----------
    drGeo = new THREE.BufferGeometry(); drPos = new Float32Array(NDR * 3); drA = new Float32Array(NDR); drK = new Float32Array(NDR);
    drGeo.setAttribute('position', new THREE.BufferAttribute(drPos, 3)); drGeo.setAttribute('aA', new THREE.BufferAttribute(drA, 1)); drGeo.setAttribute('aK', new THREE.BufferAttribute(drK, 1));
    dr = new THREE.Points(drGeo, new THREE.ShaderMaterial({
      uniforms: { uL: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aA; attribute float aK; varying float vA; varying float vK;
        void main(){ vA = aA; vK = aK; vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = min(34.0, (aK > 0.5 ? 70.0 + aK * 50.0 : 62.0) / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uL; varying float vA; varying float vK;
        void main(){ vec2 p = gl_PointCoord - 0.5; float a;
          if (vK < 0.5) { // 떨어지는 물방울: 위가 뾰족한 눈물 모양
            vec2 q = vec2(p.x * 3.2, p.y * 1.6); float r = length(q + vec2(0.0, -0.18)); float tip = abs(q.x) - (0.5 + p.y) * 0.9;
            a = (1.0 - smoothstep(0.3, 0.38, r)) + step(tip, 0.0) * step(-0.5, p.y) * step(p.y, 0.15) * 0.9;
            a = min(1.0, a); if (a < 0.05) discard;
            vec3 c = mix(vec3(0.7, 0.88, 1.0), vec3(1.0), smoothstep(0.15, 0.0, length(q + vec2(0.08, -0.1))));
            gl_FragColor = vec4(c * (0.75 + 0.35 * uL), a * vA);
          } else { // 톡 튄 물 동그라미(납작한 고리)
            vec2 q = vec2(p.x, p.y * 2.6); float r = length(q) * 2.0, rr = 0.35 + 0.55 * (vK - 1.0);
            a = 1.0 - smoothstep(0.0, 0.12, abs(r - rr)); if (a < 0.05) discard;
            gl_FragColor = vec4(vec3(0.9, 0.96, 1.0) * (0.7 + 0.3 * uL), a * vA * 0.85);
          } }`
    }));
    dr.frustumCulled = false; dr.visible = false; dr.renderOrder = 6; scene.add(dr);
    for (let i = 0; i < NDR; i++) drops.push({ x: 0, y: -99, z: 0, vy: 0, gy: 0, life: 0, k: 0 });

    // ---------- 🍂 낙엽 카펫: 단풍 숲 바닥엔 알록달록 낙엽, 벚꽃 숲 바닥엔 분홍 꽃잎 ----------
    const atlas = canvasTex(256, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const leaf = (cx, cy, r, rot, c) => { // 뾰족 단풍잎
        x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = c; x.beginPath();
        for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        x.fill(); x.strokeStyle = 'rgba(90,40,10,0.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, r * 0.2); x.lineTo(0, r * 1.25); x.stroke(); x.restore();
      };
      const oval = (cx, cy, r, rot, c) => { // 둥근 잎
        x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, r * 0.5, r, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = 'rgba(90,40,10,0.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -r); x.lineTo(0, r * 1.2); x.stroke(); x.restore();
      };
      const AC = ['#ff7a1f', '#ffc21f', '#e2361f', '#ff9a3a', '#d9561a', '#ffd84a', '#b8321a'];
      for (let i = 0; i < 26; i++) {
        const cx = 8 + rnd() * 112, cy = 8 + rnd() * 112, r = 6 + rnd() * 6, c = AC[(rnd() * AC.length) | 0];
        (rnd() < 0.6 ? leaf : oval)(cx, cy, r, rnd() * 6.28, c);
      }
      const PC = ['#ffd0e2', '#ffb3cf', '#ff9cc2', '#fff0f6', '#ffc6dc'];
      for (let i = 0; i < 46; i++) {
        const cx = 134 + rnd() * 116, cy = 6 + rnd() * 116, r = 3 + rnd() * 3.5, c = PC[(rnd() * PC.length) | 0];
        x.save(); x.translate(cx, cy); x.rotate(rnd() * 6.28); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, r * 0.75, r, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.ellipse(-r * 0.2, -r * 0.3, r * 0.25, r * 0.35, 0, 0, Math.PI * 2); x.fill(); x.restore();
      }
    });
    atlas.magFilter = THREE.LinearFilter; atlas.minFilter = THREE.LinearMipMapLinearFilter;
    carGeo = new THREE.BufferGeometry();
    carGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NCAR * 4 * 3), 3));
    carGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(NCAR * 4 * 2), 2));
    carGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NCAR * 4 * 3), 3));
    const idx = new Uint16Array(NCAR * 6);
    for (let i = 0; i < NCAR; i++) { const v = i * 4; idx.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], i * 6); }
    carGeo.setIndex(new THREE.BufferAttribute(idx, 1)); carGeo.setDrawRange(0, 0);
    car = new THREE.Mesh(carGeo, new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    car.frustumCulled = false; car.visible = false; car.renderOrder = 1; scene.add(car);

    // ---------- 💎 아침 이슬: 풀잎 위에 무지갯빛으로 반짝반짝 ----------
    dewGeo = new THREE.BufferGeometry(); dewPos = new Float32Array(NDEW * 3); dewA = new Float32Array(NDEW);
    dewGeo.setAttribute('position', new THREE.BufferAttribute(dewPos, 3)); dewGeo.setAttribute('aA', new THREE.BufferAttribute(dewA, 1));
    dew = new THREE.Points(dewGeo, new THREE.ShaderMaterial({
      uniforms: { uTime, uM: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aA; uniform float uTime; varying float vT; varying float vH;
        void main(){ vH = fract(aA * 7.13); float tw = sin(uTime * (2.0 + aA * 3.0) + aA * 60.0); vT = pow(max(0.0, tw), 6.0);
          vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(32.0, (44.0 + 110.0 * vT) / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uM; varying float vT; varying float vH;
        void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p);
          float star = max(0.0, 1.0 - abs(p.x) * 14.0) * max(0.0, 1.0 - abs(p.y) * 2.2) + max(0.0, 1.0 - abs(p.y) * 14.0) * max(0.0, 1.0 - abs(p.x) * 2.2);
          float a = smoothstep(0.2, 0.0, d) * 1.2 + star * vT * 1.4; if (a < 0.03) discard;
          vec3 c = mix(vec3(1.0), clamp(abs(mod(vH * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0), 0.35 * vT);
          gl_FragColor = vec4(c * a * (0.55 + 0.9 * vT) * uM, 1.0); }`
    }));
    dew.frustumCulled = false; dew.visible = false; dew.renderOrder = 5; scene.add(dew);
  };

  // ---------- 낙엽 카펫 깔기 (5칸 움직이거나 블록이 바뀔 때만) ----------
  function layCarpet(cx, cz) {
    const w = W(), B = w.B, R = 20, P = carGeo.attributes.position.array, U = carGeo.attributes.uv.array, C = carGeo.attributes.color.array;
    let n = 0;
    // 나무 그늘 표시: 잎이 있는 칸 둘레 2칸까지만 낙엽이 깔려요(나무 없는 풀밭엔 안 깔림)
    const D = 2 * R + 5, tree = new Uint8Array(D * D);
    for (let z = cz - R - 2; z <= cz + R + 2; z++) for (let x = cx - R - 2; x <= cx + R + 2; x++) {
      if (x < 0 || z < 0 || x >= w.SX || z >= w.SZ) continue;
      const y = w.topSolid(x, z); let lf = 0; for (let k = 2; k <= 8 && !lf; k++) if (w.get(x, y + k, z) === B.LEAF) lf = 1; if (!lf) continue; // topSolid 는 잎을 건너뛰어요
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const ix = x + dx - cx + R + 2, iz = z + dz - cz + R + 2;
        if (ix >= 0 && iz >= 0 && ix < D && iz < D && dx * dx + dz * dz <= 5) tree[iz * D + ix] = 1;
      }
    }
    for (let z = cz - R; z <= cz + R && n < NCAR; z++) for (let x = cx - R; x <= cx + R && n < NCAR; x++) {
      if (x < 0 || z < 0 || x >= w.SX || z >= w.SZ || (x - cx) ** 2 + (z - cz) ** 2 > R * R) continue;
      if (!tree[(z - cz + R + 2) * D + x - cx + R + 2]) continue;
      const [zn, k] = zone(x, z); if (!zn || hash(x, z, 91) > 0.25 + k * 0.7) continue;
      const y = w.topSolid(x, z), b = w.get(x, y, z);
      if (b !== B.GRASS && b !== B.DIRT) continue;
      if (w.get(x, y + 1, z)) continue;
      const Y = y + 1.012, rot = hash(x, z, 92) * 6.28, cs = Math.cos(rot), sn = Math.sin(rot), s = 0.64; // 회전한 큰 네모(옆 칸과 살짝 겹쳐 자연스럽게)
      const ox = x + 0.5 + (hash(x, z, 93) - 0.5) * 0.3, oz = z + 0.5 + (hash(x, z, 94) - 0.5) * 0.3;
      const cor = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      const u0 = zn === 2 ? 0 : 0.5, v0 = hash(x, z, 95) < 0.5 ? 0 : 0; // 아틀라스: 왼쪽 낙엽 · 오른쪽 꽃잎
      const sub = hash(x, z, 96) < 0.5 ? 0 : 0.25, subv = hash(x, z, 97) < 0.5 ? 0 : 0.5;
      for (let i = 0; i < 4; i++) {
        const [a, c] = cor[i], lx = a * s, lz = c * s;
        P[(n * 4 + i) * 3] = ox + lx * cs - lz * sn; P[(n * 4 + i) * 3 + 1] = Y; P[(n * 4 + i) * 3 + 2] = oz + lx * sn + lz * cs;
        U[(n * 4 + i) * 2] = u0 + sub + (a > 0 ? 0.25 : 0); U[(n * 4 + i) * 2 + 1] = v0 + subv + (c > 0 ? 0.5 : 0);
        const t = 0.85 + hash(x + i, z, 98) * 0.25;
        C[(n * 4 + i) * 3] = t; C[(n * 4 + i) * 3 + 1] = t; C[(n * 4 + i) * 3 + 2] = t;
      }
      n++;
    }
    carGeo.attributes.position.needsUpdate = true; carGeo.attributes.uv.needsUpdate = true; carGeo.attributes.color.needsUpdate = true;
    carGeo.setDrawRange(0, n * 6);
    return n;
  }

  // ---------- 처마 끝 찾기: 맨 위가 비어 있는 지붕 블록 중 바깥쪽 아래가 뻥 뚫린 곳 ----------
  function findEaves(cx, cz) {
    const w = W(), B = w.B, R = 18, c = []; eaves.length = 0;
    const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= w.SX - 1 || z >= w.SZ - 1) continue;
      for (let y = w.SEA + 2; y < w.SY - 2; y++) {
        const b = w.get(x, y, z);
        if (b !== B.ROOF && b !== B.PLANK) continue;
        if (w.get(x, y + 1, z)) continue;
        for (const [dx, dz] of DIR) {
          if (w.get(x + dx, y, z + dz) || w.get(x + dx, y - 1, z + dz) || w.get(x + dx, y - 2, z + dz)) continue;
          if (hash(x * 3 + dx, z * 3 + dz, y) > 0.8) continue;
          const ex = x + 0.5 + dx * 0.56 + (dz ? (hash(x, z, y + 5) - 0.5) * 0.6 : 0), ez = z + 0.5 + dz * 0.56 + (dx ? (hash(x, z, y + 6) - 0.5) * 0.6 : 0);
          const gy = w.topSolid(Math.floor(ex), Math.floor(ez)) + 1;
          if (y - gy < 1) continue;
          c.push([ex, y - 0.02, ez, gy, (x - cx) ** 2 + (z - cz) ** 2, Math.random() * 2]);
        }
      }
    }
    c.sort((a, b) => a[4] - b[4]);
    for (let i = 0; i < Math.min(NEAVE, c.length); i++) eaves.push(c[i]);
  }

  // ---------- 이슬 자리: 풀밭 위 ----------
  function placeDew(cx, cz) {
    const w = W(), B = w.B; dews.length = 0;
    for (let k = 0; k < NDEW * 3 && dews.length < NDEW; k++) {
      const a = Math.random() * 6.28, d = 1.2 + Math.sqrt(Math.random()) * 11, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d;
      const xi = Math.floor(x), zi = Math.floor(z), y = w.topSolid(xi, zi);
      if (w.get(xi, y, zi) !== B.GRASS || w.get(xi, y + 1, zi)) continue;
      dews.push([x, y + 1.03 + Math.random() * 0.12, z]);
    }
    for (let i = 0; i < NDEW; i++) {
      const d = dews[i];
      dewPos[i * 3] = d ? d[0] : 0; dewPos[i * 3 + 1] = d ? d[1] : -99; dewPos[i * 3 + 2] = d ? d[2] : 0; dewA[i] = Math.random();
    }
    dewGeo.attributes.position.needsUpdate = true; dewGeo.attributes.aA.needsUpdate = true;
  }

  function seaTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  const band = (x, z, t) => 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(z * 0.13 + t * 0.05) * 2.2 + z * 0.09); // 띠 모양 무늬

  Gl.update = function (dt, o) {
    if (!pl) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, rain = G.Weather && G.Weather.kind, lit = Math.min(1, o.L + 0.15);
    const mx = Math.floor(o.me.x), mz = Math.floor(o.me.z);

    // ✨ 플랑크톤: 밤, 왕국·창조
    const pn = w.mode === 'war' || !walk ? 0 : Math.max(0, Math.min(1, (0.6 - o.L) / 0.22));
    pl.visible = pn > 0.02;
    if (pl.visible) {
      pl.material.uniforms.uN.value = pn;
      for (let i = 0; i < NPL; i++) {
        const p = pls[i];
        if (!p.on || p.life <= 0 || Math.abs(p.x - o.me.x) > 30 || Math.abs(p.z - o.me.z) > 30) {
          p.on = false;
          for (let k = 0; k < 4; k++) {
            const x = o.me.x + (Math.random() - 0.5) * 52, z = o.me.z + (Math.random() - 0.5) * 52;
            if (!seaTop(x, z) || Math.random() > band(x, z, o.time) * 1.3 - 0.15) continue;
            p.on = true; p.x = x; p.z = z; p.life = 6 + Math.random() * 10; const a = Math.random() * 6.28; p.vx = Math.sin(a) * 0.12; p.vz = Math.cos(a) * 0.12; break;
          }
        }
        if (p.on) {
          p.life -= dt; p.ph += dt;
          const nx = p.x + (p.vx + Math.sin(p.ph * 0.7) * 0.08) * dt, nz = p.z + (p.vz + Math.cos(p.ph * 0.6) * 0.08) * dt;
          if (seaTop(nx, nz)) { p.x = nx; p.z = nz; } else { p.vx = -p.vx; p.vz = -p.vz; }
          // 내가 물가를 걸으면 가까운 알갱이가 더 환해져요
          const near = Math.max(0, 1 - Math.hypot(p.x - o.me.x, p.z - o.me.z) / 5);
          plPos[i * 3] = p.x; plPos[i * 3 + 1] = w.SEA + 0.9 + Math.sin(p.ph * 1.3) * 0.03; plPos[i * 3 + 2] = p.z;
          plA[i] = Math.min(1, p.life * 0.6, (16 - p.life) * 0.8) * (0.55 + near * 0.9); plS[i] = (i * 0.618) % 1;
        } else { plPos[i * 3 + 1] = -99; plA[i] = 0; }
      }
      plGeo.attributes.position.needsUpdate = true; plGeo.attributes.aA.needsUpdate = true; plGeo.attributes.aS.needsUpdate = true;
    } else for (const p of pls) p.on = false;

    // 💧 처마 물방울: 비 올 때(그친 뒤 잠깐도)
    const wet = rain === 'rain' ? 1 : G.Weather && G.Weather.dark > 0.3 ? 0.5 : 0;
    eaveT -= dt;
    if (walk && wet) {
      const k = Math.round(o.me.x / 5) + ',' + Math.round(o.me.z / 5) + w.mode + (w.dirty ? w.dirty.size : 0);
      if (k !== eaveKey || eaveT <= 0) { eaveKey = k; eaveT = 8; findEaves(mx, mz); }
    }
    let live = false;
    if (walk) {
      if (wet) for (const e of eaves) {
        e[5] -= dt * wet;
        if (e[5] <= 0) {
          e[5] = 0.2 + Math.random() * 0.55;
          const d = drops.find(d => d.life <= 0); if (d) { d.x = e[0]; d.y = e[1]; d.z = e[2]; d.vy = 0; d.gy = e[3]; d.life = 3; d.k = 0; }
        }
      }
      for (let i = 0; i < NDR; i++) {
        const d = drops[i];
        if (d.life > 0) {
          live = true; d.life -= dt;
          if (d.k === 0) { d.vy -= 18 * dt; d.y += d.vy * dt; if (d.y <= d.gy + 0.06) { d.y = d.gy + 0.04; d.k = 1; d.life = 0.45; } }
          else d.k = 1 + Math.min(1, (0.45 - d.life) / 0.45);
        }
        drPos[i * 3] = d.x; drPos[i * 3 + 1] = d.life > 0 ? d.y : -99; drPos[i * 3 + 2] = d.z;
        drA[i] = d.life > 0 ? (d.k === 0 ? 1 : 1 - (d.k - 1)) : 0; drK[i] = d.k;
      }
    } else for (const d of drops) d.life = 0;
    dr.visible = live;
    if (live) { drGeo.attributes.position.needsUpdate = true; drGeo.attributes.aA.needsUpdate = true; drGeo.attributes.aK.needsUpdate = true; dr.material.uniforms.uL.value = lit; }

    // 🍂 낙엽 카펫 (전쟁 세상은 빼요)
    car.visible = walk && w.mode !== 'war';
    if (car.visible) {
      const k = Math.round(o.me.x / 5) + ',' + Math.round(o.me.z / 5) + w.mode + (w.dirty ? w.dirty.size : 0);
      if (k !== carKey) { carKey = k; layCarpet(mx, mz); }
      car.visible = carGeo.drawRange.count > 0;
      car.material.color.setScalar(lit);
    } else carKey = '';

    // 💎 아침 이슬
    const mo = morning() * (rain ? 0.3 : 1) * Math.min(1, o.L * 1.4);
    dew.visible = walk && mo > 0.02;
    if (dew.visible) {
      const k = Math.round(o.me.x / 6) + ',' + Math.round(o.me.z / 6) + (w.dirty ? w.dirty.size : 0);
      if (k !== dewKey) { dewKey = k; placeDew(o.me.x, o.me.z); }
      dew.material.uniforms.uM.value = mo;
    } else dewKey = '';
  };
})(window.G);
