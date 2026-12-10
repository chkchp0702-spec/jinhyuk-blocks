// J-City — 물보라와 불꽃: 분수 광장 물줄기 뿜기 · 우물·분수 물 반짝 / 경비탑·성 횃불 불꽃(밤엔 환한 빛무리) · 성 창문 불빛 깜빡 /
// 바닷가 파도 거품이 밀려왔다 빠지기 / 걷는 주민 발밑 먼지
// 모두 블록이 아닌 장식이라 저장·함께하기·건물 모양과 상관없어요.
// 그리기 호출: 불꽃·반짝 1 · 물방울·먼지 1 · 파도 거품 1 (모두 한 몸, 처음에 한 번 만들고 계속 재사용)
window.G = window.G || {};
(function (G) {
  const S = G.Splash = {};
  const uTime = { value: 0 };
  const NSP = 160, NDR = 420, MAXQ = 7000;
  let spark, spGeo, spU, drop, drGeo, drPos, drSize, drAlpha, drCol, drU, foam, foGeo, foPos, foD, foU;
  const drops = [];
  let jets = [], spN = 0;
  S._dbg = () => ({ sparks: spN, drops: drops.filter(d => d.life > 0).length, jets: jets.length, foam: foGeo ? foGeo.drawRange.count / 6 : 0 });

  function hash(x, z, k) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    return new THREE.CanvasTexture(c);
  }
  // 화면 크기에 맞춘 점 크기 (세계 단위)
  const SIZE_VS = `vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = max(0.5, -mv.z);`;

  S.init = function (scene) {
    // ---------- 불꽃·빛무리·반짝 (위치는 건물 찾을 때만 바뀌고, 흔들림은 셰이더가) ----------
    spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NSP * 3), 3));
    spGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(NSP), 1));
    spGeo.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(NSP), 1));
    spGeo.setAttribute('aPh', new THREE.BufferAttribute(new Float32Array(NSP), 1));
    spGeo.setDrawRange(0, 0);
    spU = { uTime, uH: { value: 300 }, uNight: { value: 0 }, uDay: { value: 1 } };
    spark = new THREE.Points(spGeo, new THREE.ShaderMaterial({
      uniforms: spU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aSize; attribute float aKind; attribute float aPh; uniform float uH; uniform float uTime; uniform float uNight; uniform float uDay;
        varying float vK; varying float vPh; varying float vF;
        void main(){ ${SIZE_VS}
          vK = aKind; vPh = aPh;
          float fl = 0.82 + 0.1 * sin(uTime * 11.0 + aPh * 7.0) + 0.08 * sin(uTime * 23.0 + aPh * 3.0);
          float s = aSize;
          if (aKind < 0.5) { vF = fl * uNight; s *= 0.9 + 0.12 * fl; }                       // 횃불 빛무리 (밤에만)
          else if (aKind < 1.5) { vF = fl; s *= 0.92 + 0.1 * sin(uTime * 9.0 + aPh * 5.0); }  // 불꽃
          else if (aKind < 2.5) { float t = fract(uTime * 0.45 + aPh); vF = pow(max(0.0, sin(t * 3.1416)), 6.0) * (0.55 + 0.45 * uDay); s *= 0.4 + 0.6 * vF; } // 물 반짝
          else { vF = (0.75 + 0.25 * sin(uTime * 2.3 + aPh * 4.0)) * (step(0.92, fract(uTime * 0.13 + aPh)) * 0.5 + 0.5) * uNight; } // 창문 불빛
          gl_PointSize = min(260.0, s * projectionMatrix[1][1] * uH / d); }`,
      fragmentShader: `uniform float uTime; varying float vK; varying float vPh; varying float vF;
        void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; vec3 c; float a;
          if (vK < 0.5) { a = pow(max(0.0, 1.0 - r), 1.6) * 0.8; c = vec3(1.0, 0.55, 0.18); }
          else if (vK < 1.5) {
            float y = 0.5 - p.y; // 0 아래 ~ 1 위
            float px = p.x + sin(uTime * 13.0 + vPh * 9.0 + y * 6.0) * 0.07 * y;
            float hw = 0.34 * sin(3.1416 * pow(clamp(y, 0.0, 1.0), 0.65)) * (1.0 - 0.3 * y);
            float e = abs(px) / max(hw, 0.001);
            a = smoothstep(1.0, 0.55, e) * step(0.02, y);
            float core = smoothstep(0.65, 0.0, e) * smoothstep(0.75, 0.15, y);
            c = mix(vec3(1.0, 0.25, 0.05), vec3(1.0, 0.7, 0.15), smoothstep(0.95, 0.35, y));
            c = mix(c, vec3(1.0, 0.97, 0.75), core);
          }
          else if (vK < 2.5) { a = max(0.0, 1.0 - r) * 0.6 + max(0.0, 1.0 - abs(p.x) * 14.0) * max(0.0, 1.0 - r) + max(0.0, 1.0 - abs(p.y) * 14.0) * max(0.0, 1.0 - r); c = vec3(0.9, 0.97, 1.0); }
          else { a = pow(max(0.0, 1.0 - r), 1.6) * 0.75; c = vec3(1.0, 0.78, 0.35); }
          a *= vF; if (a < 0.01) discard;
          gl_FragColor = vec4(c, a); }`
    }));
    spark.frustumCulled = false; spark.renderOrder = 7; scene.add(spark);

    // ---------- 물방울(분수)·먼지(주민 발밑) ----------
    drGeo = new THREE.BufferGeometry(); drPos = new Float32Array(NDR * 3); drSize = new Float32Array(NDR); drAlpha = new Float32Array(NDR); drCol = new Float32Array(NDR * 3);
    drGeo.setAttribute('position', new THREE.BufferAttribute(drPos, 3)); drGeo.setAttribute('aSize', new THREE.BufferAttribute(drSize, 1));
    drGeo.setAttribute('aAlpha', new THREE.BufferAttribute(drAlpha, 1)); drGeo.setAttribute('aCol', new THREE.BufferAttribute(drCol, 3));
    drGeo.setDrawRange(0, 0);
    const blob = canvasTex(32, 32, x => {
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    });
    drU = { uMap: { value: blob }, uH: { value: 300 }, uLit: { value: 1 } };
    drop = new THREE.Points(drGeo, new THREE.ShaderMaterial({
      uniforms: drU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSize; attribute float aAlpha; attribute vec3 aCol; uniform float uH; varying float vA; varying vec3 vC;
        void main(){ ${SIZE_VS} gl_PointSize = min(120.0, aSize * projectionMatrix[1][1] * uH / d); vA = aAlpha; vC = aCol; }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uLit; varying float vA; varying vec3 vC;
        void main(){ vec4 t = texture2D(uMap, gl_PointCoord); float a = t.a * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * uLit, a); }`
    }));
    drop.frustumCulled = false; drop.renderOrder = 6; scene.add(drop);
    for (let i = 0; i < NDR; i++) drops.push({ life: 0 });

    // ---------- 파도 거품: 물가에서 몇 칸 안쪽까지, 하얀 거품 줄이 밀려왔다 빠져요 ----------
    foGeo = new THREE.BufferGeometry(); foPos = new Float32Array(MAXQ * 6 * 3); foD = new Float32Array(MAXQ * 6);
    foGeo.setAttribute('position', new THREE.BufferAttribute(foPos, 3)); foGeo.setAttribute('aD', new THREE.BufferAttribute(foD, 1));
    foGeo.setDrawRange(0, 0);
    const bub = canvasTex(64, 64, x => { // 거품 방울 무늬 (이어지게)
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 70; i++) {
        const cx = Math.random() * 64, cy = Math.random() * 64, r = 1.5 + Math.random() * 4.5;
        for (const [ox, oy] of [[0, 0], [64, 0], [-64, 0], [0, 64], [0, -64]]) {
          x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.arc(cx + ox, cy + oy, r, 0, 7); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.arc(cx + ox, cy + oy, r * 0.45, 0, 7); x.fill();
        }
      }
    });
    bub.wrapS = bub.wrapT = THREE.RepeatWrapping;
    foU = { uTime, uMap: { value: bub }, uLit: { value: 1 } };
    foam = new THREE.Mesh(foGeo, new THREE.ShaderMaterial({
      uniforms: foU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
      vertexShader: `attribute float aD; varying float vD; varying vec2 vW;
        void main(){ vD = aD; vW = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uTime; uniform sampler2D uMap; uniform float uLit; varying float vD; varying vec2 vW;
        void main(){
          float n = sin(vW.x * 0.37 + vW.y * 0.21) * 0.5 + sin(vW.x * 0.13 - vW.y * 0.41 + 1.7) * 0.5;
          float dd = vD - 0.45;                                               // 0 = 물가
          float edge = 0.5 + 0.38 * sin(uTime * 1.05 + n * 1.6);           // 물가 거품: 밀려왔다 빠졌다
          float sh = smoothstep(edge, edge - 0.28, dd) * 0.75 + smoothstep(edge + 0.12, edge, dd) * smoothstep(edge - 0.12, edge, dd) * 0.5;
          float fr = fract(dd * 0.4 + uTime * 0.26 + n * 0.25);              // 바다 쪽에서 밀려오는 거품 줄
          float wv = smoothstep(0.0, 0.05, fr) * smoothstep(0.18, 0.06, fr) * smoothstep(3.0, 0.8, dd) * smoothstep(-0.1, 0.4, dd);
          float tx = texture2D(uMap, vW * 0.32 + vec2(uTime * 0.03, 0.0)).a * 0.7 + texture2D(uMap, vW * 0.19 - vec2(0.0, uTime * 0.02)).a * 0.6;
          float a = max(sh, wv * 0.6) * smoothstep(0.35, 0.95, tx);
          if (a < 0.02) discard;
          gl_FragColor = vec4(vec3(1.0) * uLit, min(1.0, a * 1.05)); }`
    }));
    foam.frustumCulled = false; foam.renderOrder = 3; scene.add(foam);
  };

  // ---------- 건물 찾기: 분수·우물·경비탑·성 ----------
  function scanBlds(fx, fz) {
    const W = G.W, list = [];
    if (W.mode === 'war') {
      const z0 = W.SZ / 2 - 5;
      for (const s of [0, 1]) list.push({ t: 'castle', x: s === 0 ? 6 : W.SX - 17, z: z0, war: s });
    } else {
      if (G.City) for (const b of G.City.blds) list.push(b);
      if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
    }
    jets = [];
    const pos = spGeo.attributes.position.array, sz = spGeo.attributes.aSize.array, kd = spGeo.attributes.aKind.array, ph = spGeo.attributes.aPh.array;
    const pts = [];
    const add = (x, y, z, s, k, p) => pts.push([x, y, z, s, k, p]);
    const torch = (x, y, z) => { const p = hash(x * 10, z * 10, 7) * 6; add(x, y + 0.5, z, 1.05, 1, p); add(x, y + 0.55, z, 4.6, 0, p); };
    for (const b of list) {
      if (Math.abs(b.x - fx) > 60 || Math.abs(b.z - fz) > 60) continue;
      let y = b.y;
      if (b.war != null) { y = W.topSolid(b.x + 5, b.z + 5) - 11; if (W.get(b.x + 5, y + 11, b.z + 5) !== W.B.GOLD) continue; }
      if (y == null) continue;
      const X = b.x, Z = b.z, at = (x, yy, z) => W.get(X + x, y + yy, Z + z);
      if (b.t === 'fountain' && at(3, 4, 3) === W.B.WATER && at(3, 2, 3)) {
        jets.push({ x: X + 3.5, y: y + 5.0, z: Z + 3.5, by: y + 0.9, t: 0 });
        for (const [x, z] of [[2.4, 2.6], [4.5, 2.4], [2.6, 4.5], [4.6, 4.4], [3.5, 2.2]]) add(X + x, y + 0.95, Z + z, 0.5, 2, hash(X + x * 10, Z + z * 10, 2));
      } else if (b.t === 'well' && at(1, 1, 1) === W.B.WATER) {
        for (const [x, z] of [[1.3, 1.4], [1.7, 1.6], [1.5, 1.25]]) add(X + x, y + 1.92, Z + z, 0.38, 2, hash(X + x * 10, Z + z * 10, 4));
      } else if (b.t === 'tower' && at(1, 8, 1)) {
        for (const [x, z] of [[0, 0], [2, 0], [0, 2], [2, 2]]) if (at(x, 9, z) && !at(x, 10, z)) torch(X + x + 0.5, y + 10, Z + z + 0.5);
      } else if (b.t === 'castle') {
        for (const x of [4, 6]) if (at(x, 5, 0) && !at(x, 6, 0)) torch(X + x + 0.5, y + 6, Z + 0.5);
        for (const x of [4, 6]) if (at(x, 5, 3) === W.B.GLASS) add(X + x + 0.5, y + 5.5, Z + 2.92, 1.6, 3, hash(X + x, Z, 5) * 9);
      }
    }
    const d2 = p => (p[0] - fx) ** 2 + (p[2] - fz) ** 2;
    pts.sort((a, b) => d2(a) - d2(b));
    spN = Math.min(NSP, pts.length);
    for (let i = 0; i < spN; i++) { const p = pts[i]; pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; sz[i] = p[3]; kd[i] = p[4]; ph[i] = p[5]; }
    for (const k of ['position', 'aSize', 'aKind', 'aPh']) spGeo.attributes[k].needsUpdate = true;
    spGeo.setDrawRange(0, spN);
    jets.sort((a, b) => ((a.x - fx) ** 2 + (a.z - fz) ** 2) - ((b.x - fx) ** 2 + (b.z - fz) ** 2)); jets.length = Math.min(jets.length, 4);
  }

  // ---------- 물가 찾기: 바다 물칸마다 땅까지 거리(0~4) → 꼭짓점마다 고르게 ----------
  let fdist = null, fdW = 0;
  function scanShore(fx, fz, R) {
    const W = G.W, SEA = W.SEA, WT = W.B.WATER;
    const x0 = Math.max(0, Math.floor(fx - R)), z0 = Math.max(0, Math.floor(fz - R)), x1 = Math.min(W.SX - 1, Math.floor(fx + R)), z1 = Math.min(W.SZ - 1, Math.floor(fz + R));
    const w = x1 - x0 + 1, h = z1 - z0 + 1;
    if (w < 2 || h < 2) { foGeo.setDrawRange(0, 0); return; }
    if (!fdist || fdW < w * h) { fdist = new Float32Array(w * h); fdW = w * h; }
    const D = fdist, I = (x, z) => (x - x0) + (z - z0) * w;
    // 0 = 땅, 9 = 먼 물, -1 = 물 아님(위에 뭔가 있음 등)
    let anyWater = false, anyLand = false;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const v = W.get(x, SEA, z);
      if (v === WT) { D[I(x, z)] = W.get(x, SEA + 1, z) ? -1 : 9; anyWater = true; }
      else if (v) { D[I(x, z)] = 0; anyLand = true; }
      else D[I(x, z)] = -1;
    }
    if (!anyWater || !anyLand) { foGeo.setDrawRange(0, 0); return; }
    for (let pass = 1; pass <= 4; pass++) { // 땅에서 퍼져 나가며 거리 매기기 (8방향)
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        const i = I(x, z); if (D[i] !== 9) continue;
        let near = false;
        for (let dz = -1; dz <= 1 && !near; dz++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, zz = z + dz; if (xx < x0 || zz < z0 || xx > x1 || zz > z1) continue;
          const v = D[I(xx, zz)]; if (v >= 0 && v === pass - 1) { near = true; break; }
        }
        if (near) D[i] = pass + 100; // 이번 차례에 정한 것 표시
      }
      for (let i = 0; i < w * h; i++) if (D[i] > 100) D[i] -= 100;
    }
    const cv = (x, z) => { // 꼭짓점 값 = 둘레 4칸 평균 (땅 0, 먼 물 4)
      let s = 0, n = 0;
      for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
        const xx = x + dx, zz = z + dz; if (xx < x0 || zz < z0 || xx > x1 || zz > z1) continue;
        const v = D[I(xx, zz)]; if (v < 0) continue; s += Math.min(4, v); n++;
      }
      return n ? s / n : 4;
    };
    const Y = SEA + 0.895;
    let q = 0;
    for (let z = z0; z <= z1 && q < MAXQ; z++) for (let x = x0; x <= x1 && q < MAXQ; x++) {
      const v = D[I(x, z)]; if (v < 1 || v > 4) continue;
      const a = cv(x, z), b = cv(x + 1, z), c = cv(x + 1, z + 1), d = cv(x, z + 1);
      if (Math.min(a, b, c, d) > 3.4) continue;
      const o = q * 18, k = q * 6;
      foPos.set([x, Y, z, x, Y, z + 1, x + 1, Y, z + 1, x, Y, z, x + 1, Y, z + 1, x + 1, Y, z], o);
      foD[k] = a; foD[k + 1] = d; foD[k + 2] = c; foD[k + 3] = a; foD[k + 4] = c; foD[k + 5] = b;
      q++;
    }
    foGeo.setDrawRange(0, q * 6);
    foGeo.attributes.position.needsUpdate = true; foGeo.attributes.aD.needsUpdate = true;
  }

  function spawnDrop(x, y, z, vx, vy, vz, life, s0, s1, a, r, g, b, grav, kind) {
    const d = drops.find(q => q.life <= 0); if (!d) return;
    d.x = x; d.y = y; d.z = z; d.vx = vx; d.vy = vy; d.vz = vz; d.age = 0; d.life = life; d.s0 = s0; d.s1 = s1; d.a = a; d.r = r; d.g = g; d.b = b; d.gr = grav; d.k = kind;
  }

  let lastX = -999, lastZ = -999, reT = 0, shX = -999, shZ = -999, shT = 0, shCV = null, dustT = 0;
  S.update = function (dt, o) {
    const cam = o.cam, cp = cam.position;
    uTime.value = o.time;
    const fx = o.cityView ? cp.x : o.me.x, fz = o.cityView ? cp.z - (cp.y - 14) * 0.7 : o.me.z;
    const H = (window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.5)) / 2;

    reT -= dt;
    if (Math.abs(fx - lastX) > 6 || Math.abs(fz - lastZ) > 6 || reT <= 0) { lastX = fx; lastZ = fz; reT = 2; scanBlds(fx, fz); }
    shT -= dt;
    if (Math.abs(fx - shX) > 10 || Math.abs(fz - shZ) > 10 || shT <= 0 || shCV !== o.cityView) { shX = fx; shZ = fz; shT = 5; shCV = o.cityView; scanShore(fx, fz, o.cityView ? Math.min(64, 30 + (cp.y - 14) * 0.6) : 34); }

    const night = Math.max(o.night || 0, Math.max(0, Math.min(1, (0.62 - o.L) / 0.3)));
    spU.uH.value = H; spU.uNight.value = 0.15 + 0.85 * night; spU.uDay.value = Math.min(1, o.L);
    spark.visible = spN > 0;
    const lit = Math.min(1, o.L * 0.9 + 0.2);
    foU.uLit.value = lit; foam.visible = foGeo.drawRange.count > 0;

    // ----- 분수 물줄기 -----
    for (const j of jets) {
      j.t -= dt;
      while (j.t <= 0) {
        j.t += 0.022;
        const a = Math.random() * Math.PI * 2, c = Math.random();
        if (c < 0.55) { const s = 0.35 + Math.random() * 0.55; spawnDrop(j.x, j.y, j.z, Math.cos(a) * s, 3.6 + Math.random() * 1.4, Math.sin(a) * s, 1.4, 0.3, 0.2, 0.95, 0.88, 0.96, 1, 9, 1); }
        else { const s = 1.0 + Math.random() * 0.45; spawnDrop(j.x, j.y - 0.15, j.z, Math.cos(a) * s, 2.2 + Math.random() * 0.8, Math.sin(a) * s, 1.4, 0.26, 0.17, 0.9, 0.8, 0.93, 1, 9, 1); }
      }
    }
    // ----- 주민 발밑 먼지 -----
    dustT -= dt;
    if (dustT <= 0 && G.City && G.City.walkers && G.W.mode === 'kingdom') {
      dustT = 0.12;
      const R2 = o.cityView ? 3600 : 900;
      for (const w of G.City.walkers) {
        if (!w.walk || !w.g.visible || Math.random() < 0.6) continue;
        if ((w.x - fx) ** 2 + (w.z - fz) ** 2 > R2) continue;
        const gy = w.g.position.y;
        spawnDrop(w.x + (Math.random() - .5) * 0.3, gy + 0.08, w.z + (Math.random() - .5) * 0.3, (Math.random() - .5) * 0.4, 0.35 + Math.random() * 0.25, (Math.random() - .5) * 0.4, 0.55 + Math.random() * 0.25, 0.18, 0.55, 0.42, 0.86, 0.78, 0.62, -0.2, 2);
      }
    }
    let n = 0;
    for (const d of drops) {
      if (d.life <= 0) continue;
      d.age += dt; if (d.age >= d.life) { d.life = 0; continue; }
      d.vy -= d.gr * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.k === 1 && d.vy < 0) { // 분수 물: 물에 닿으면 톡 하고 작은 물방울
        const j = jets.find(q => Math.abs(q.x - d.x) < 3 && Math.abs(q.z - d.z) < 3);
        if (!j || d.y <= j.by) { d.life = 0; if (j && Math.random() < 0.25) spawnDrop(d.x, j.by + 0.05, d.z, (Math.random() - .5) * 0.6, 0.9 + Math.random() * 0.5, (Math.random() - .5) * 0.6, 0.35, 0.1, 0.06, 0.7, 0.9, 0.97, 1, 9, 3); continue; }
      }
      const u = d.age / d.life;
      drPos[n * 3] = d.x; drPos[n * 3 + 1] = d.y; drPos[n * 3 + 2] = d.z;
      drSize[n] = d.s0 + (d.s1 - d.s0) * u;
      drAlpha[n] = d.k === 2 ? Math.min(1, u * 5) * (1 - u) * d.a : d.a * (1 - u * 0.4);
      drCol[n * 3] = d.r; drCol[n * 3 + 1] = d.g; drCol[n * 3 + 2] = d.b; n++;
    }
    drop.visible = n > 0;
    if (n) {
      drGeo.setDrawRange(0, n);
      for (const k of ['position', 'aSize', 'aAlpha', 'aCol']) drGeo.attributes[k].needsUpdate = true;
      drU.uH.value = H; drU.uLit.value = Math.min(1, o.L * 0.95 + 0.18);
    }
  };
})(window.G);
