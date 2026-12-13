// J-City — 벚꽃잎·단풍잎 흩날림 · 밤바다 빛나는 해파리 · 나무에 매달린 벌집(꿀벌 붕붕) · 돌고래 물보라 무지개 · 눈 쌓이면 눈사람
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 꽃잎 1 · 해파리 1 · 해파리 빛무리 1 · 벌집 1 · 벌집 꿀벌 1 · 무지개 1 · 눈사람 1 (안 보일 땐 숨김)
window.G = window.G || {};
(function (G) {
  const Bl = G.Blossom = {};
  const NP = 170, NJ = 10, NH = 3, NHB = NH * 5, NSM = 4;
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  const uTime = { value: 0 }, uBow = { value: 0 };
  let pet, pGeo, pPos, pA, pR, pK, jel, halo, hive, hb, hbGeo, hbPos, bow, sman;
  const pets = [], jels = [], hives = [], leafs = [], smen = [];
  let scanKey = '', scanT = 0, bowT = 0, smKey = '';
  Bl._j = () => { let b = null, d = 1e9; for (const j of jels) if (j.on) { const e = Math.hypot(j.x - G.P.x, j.z - G.P.z); if (e < d) { d = e; b = j; } } return b; };
  Bl._all = () => jels.filter(j => j.on).slice(0, 4);
  Bl._mesh = () => jel;
  Bl._sm = () => smen[0];
  Bl._dbg = () => ({ leafs: leafs.length, pets: pets.filter(p => p.life > 0).length, jel: jel ? [jel.visible, jel.count] : 0, hives: hives.length, bow: bow ? [bow.visible, bowT] : 0, smen: smen.length, sm: sman ? [sman.visible, sman.count] : 0 });

  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  // world.js 의 숲 색과 똑같은 계산 (벚꽃 숲 k · 단풍 숲 a)
  function zone(x, z) {
    const ch = Math.sin(x * 0.11 + 2.0) * Math.sin(z * 0.093 + 1.0), au = Math.sin(x * 0.083 - 0.7) * Math.sin(z * 0.121 + 2.4);
    const k = Math.max(0, Math.min(1, (ch - 0.72) / 0.12)), a = Math.max(0, Math.min(1, (au - 0.8) / 0.1)) * (1 - k);
    return k > 0.35 ? 1 : a > 0.35 ? 2 : 0;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    return new THREE.CanvasTexture(c);
  }
  // 여러 조각을 한 몸으로 (색에 해 쪽 밝기를 구워요, 'flap' = 흔들 무게)
  function merge(list, bake) {
    const P = [], C = [], T = [], Ld = new THREE.Vector3(0.5, 0.8, 0.4).normalize(), n = new THREE.Vector3();
    for (const it of list) {
      const g = it.g.index ? it.g.toNonIndexed() : it.g; g.computeVertexNormals();
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      col.setHex(it.c);
      for (let i = 0; i < p.length / 3; i++) {
        P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
        n.set(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]);
        const s = it.grad ? it.grad(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) : bake === false ? 1 : 0.66 + 0.42 * Math.max(0, n.dot(Ld)) + (n.y < -0.5 ? -0.12 : 0);
        C.push(col.r * s, col.g * s, col.b * s);
        T.push(it.f || 0);
      }
      g.dispose(); if (it.g !== g) it.g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('flap', new THREE.Float32BufferAttribute(T, 1));
    return g;
  }
  const ball = (r, sx, sy, sz, x, y, z) => { const g = new THREE.SphereGeometry(r, 12, 8); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
  const box = (w, h, d, x, y, z, rz) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
  const cone = (r, h, x, y, z, rx) => { const g = new THREE.ConeGeometry(r, h, 8); if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  const cylY = (r1, r2, h, x, y, z) => { const g = new THREE.CylinderGeometry(r1, r2, h, 12); g.translate(x, y, z); return g; };

  Bl.init = function (scene) {
    // ---------- 🌸 꽃잎·🍁 낙엽: 빙글빙글 뒤집히며 팔랑팔랑 ----------
    pGeo = new THREE.BufferGeometry(); pPos = new Float32Array(NP * 3); pA = new Float32Array(NP); pR = new Float32Array(NP); pK = new Float32Array(NP);
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aA', new THREE.BufferAttribute(pA, 1));
    pGeo.setAttribute('aR', new THREE.BufferAttribute(pR, 1)); pGeo.setAttribute('aK', new THREE.BufferAttribute(pK, 1));
    pet = new THREE.Points(pGeo, new THREE.ShaderMaterial({
      uniforms: { uTime, uL: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aA; attribute float aR; attribute float aK; varying float vA; varying float vR; varying float vK; varying float vF;
        uniform float uTime;
        void main(){ vA = aA; vR = aR; vK = aK; vF = 0.25 + 0.75 * abs(sin(uTime * 2.3 + aR * 3.0));
          vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(30.0, 150.0 / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uL; varying float vA; varying float vR; varying float vK; varying float vF;
        void main(){
          if (vA < 0.01) discard;
          vec2 p = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
          p.x /= max(0.2, vF);                                            // 뒤집히면 얇게
          vec3 cl; float inside;
          if (vK < 0.5) { // 벚꽃잎: 둥근 물방울 + 끝이 살짝 패임
            vec2 q = p * vec2(2.6, 2.1); q.y += 0.15; inside = 1.0 - smoothstep(0.75, 0.9, length(q)) ;
            inside *= 1.0 - smoothstep(0.0, 0.08, 0.1 - abs(p.x) * 1.4 - (p.y - 0.28)) * step(0.22, p.y);
            cl = mix(vec3(1.0, 0.82, 0.9), vec3(1.0, 0.58, 0.75), length(q) * 0.8);
          } else { // 단풍잎: 뾰족뾰족 별 모양
            float a = atan(p.y, p.x), r = length(p) * 2.2;
            float edge = 0.62 + 0.3 * pow(abs(cos(a * 2.5)), 3.0);
            inside = 1.0 - smoothstep(edge - 0.08, edge, r);
            cl = vK < 1.5 ? vec3(1.0, 0.45, 0.12) : vK < 2.5 ? vec3(0.98, 0.78, 0.15) : vec3(0.88, 0.2, 0.12);
            cl *= 0.8 + 0.3 * (1.0 - r);
          }
          if (inside < 0.05) discard;
          gl_FragColor = vec4(cl * (0.55 + 0.6 * vF) * uL, vA * inside);
        }`
    }));
    pet.frustumCulled = false; pet.visible = false; pet.renderOrder = 6; scene.add(pet);
    for (let i = 0; i < NP; i++) pets.push({ x: 0, y: -99, z: 0, vx: 0, vz: 0, life: 0, ph: Math.random() * 9, rot: Math.random() * 6, k: 0, land: 0, gy: 0 });

    // ---------- 🪼 밤바다 해파리: 둥근 갓이 뻐끔뻐끔 · 촉수가 하늘하늘 · 은은히 빛나요 ----------
    const JE = [];
    const bell = new THREE.SphereGeometry(0.4, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55); bell.scale(1, 0.85, 1);
    JE.push({ g: bell, c: 0xffffff, f: 2, grad: (x, y, z) => 0.18 + 0.62 * Math.pow(Math.min(1, Math.hypot(x, z) / 0.4), 3) }); // 가장자리가 환하게
    JE.push({ g: (() => { const g = new THREE.SphereGeometry(0.15, 6, 4); g.scale(1, 0.8, 1); g.translate(0, 0.1, 0); return g; })(), c: 0x707080, f: 2 });
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + 0.4, g = new THREE.SphereGeometry(0.06, 5, 3); g.scale(1, 0.6, 1); g.translate(Math.cos(a) * 0.14, 0.16, Math.sin(a) * 0.14); JE.push({ g, c: 0xffffff, f: 2 }); }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.28, r = 0.3, L = 0.7 + (i % 3) * 0.25, g = new THREE.BoxGeometry(0.03, L, 0.03, 1, 4, 1);
      g.translate(Math.cos(a) * r, -L / 2 + 0.04, Math.sin(a) * r); JE.push({ g, c: 0x8a8aa6, f: 1 });
    }
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + 0.8, g = new THREE.BoxGeometry(0.07, 0.55, 0.05, 1, 3, 1); g.translate(Math.cos(a) * 0.08, -0.25, Math.sin(a) * 0.08); JE.push({ g, c: 0x9a9ab8, f: 1 }); }
    const jm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false });
    jm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'attribute float flap; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
        float pu = sin(uTime * 2.6 + ph);
        if (flap > 1.5) { transformed.xz *= 1.0 - 0.14 * pu; transformed.y *= 1.0 + 0.12 * pu; }
        else if (flap > 0.5) { float d = -transformed.y; transformed.x += sin(uTime * 2.2 + d * 5.0 + ph) * 0.09 * d; transformed.z += cos(uTime * 1.9 + d * 4.0 + ph) * 0.07 * d; transformed.xz *= 1.0 - 0.1 * pu; }`);
    };
    jel = new THREE.InstancedMesh(merge(JE, false), jm, NJ);
    const JC = [0xff7ad8, 0x6ff0ff, 0xb08cff, 0x7dffb8, 0xffa86b, 0x7ab8ff];
    for (let i = 0; i < NJ; i++) { jel.setColorAt(i, col.setHex(JC[i % JC.length])); jels.push({ on: false, x: 0, z: 0, y: 0, vx: 0, vz: 0, ph: Math.random() * 9, c: JC[i % JC.length] }); } // (count 를 0 으로 하기 전에 색을 넣어야 해요)
    jel.instanceColor.needsUpdate = true;
    jel.count = 0; jel.frustumCulled = false; jel.visible = false; jel.renderOrder = 4; scene.add(jel); // 물(2) 다음에 그려 또렷하게 빛나요
    const hT = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const hg = new THREE.PlaneGeometry(1, 1); hg.rotateX(-Math.PI / 2);
    halo = new THREE.InstancedMesh(hg, new THREE.MeshBasicMaterial({ map: hT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }), NJ);
    for (let i = 0; i < NJ; i++) halo.setColorAt(i, col.setHex(JC[i % JC.length]));
    halo.count = 0; halo.frustumCulled = false; halo.visible = false; halo.renderOrder = 3; scene.add(halo);

    // ---------- 🍯 벌집: 나뭇가지에 대롱대롱 · 꿀이 똑 · 꿀벌이 드나들어요 ----------
    const HV = [];
    for (let i = 0; i < 5; i++) { const y = -i * 0.14, r = 0.24 + Math.sin((i + 0.5) / 5 * Math.PI) * 0.12; HV.push({ g: ball(r, 1, 0.42, 1, 0, y - 0.1, 0), c: i % 2 ? 0xd9932a : 0xf0b43c }); }
    HV.push({ g: ball(0.07, 1, 0.8, 0.5, 0, -0.36, 0.32), c: 0x3a2410 });
    HV.push({ g: box(0.05, 0.22, 0.05, 0, 0.06, 0), c: 0x6b4a2a });
    HV.push({ g: ball(0.06, 1, 1.4, 1, 0.12, -0.76, 0.08), c: 0xffb81f });
    HV.push({ g: cone(0.045, 0.12, 0.12, -0.64, 0.08), c: 0xffb81f });
    hive = new THREE.InstancedMesh(merge(HV), new THREE.MeshBasicMaterial({ vertexColors: true }), NH);
    hive.count = 0; hive.frustumCulled = false; hive.visible = false; scene.add(hive);
    hbGeo = new THREE.BufferGeometry(); hbPos = new Float32Array(NHB * 3);
    hbGeo.setAttribute('position', new THREE.BufferAttribute(hbPos, 3));
    hb = new THREE.Points(hbGeo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(16.0, 60.0 / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p * vec2(1.0, 1.5));
          vec2 wv = vec2(abs(p.x) - 0.2, p.y + 0.22); float wing = 1.0 - step(0.16, length(wv));
          if (d > 0.3 && wing < 0.5) discard;
          vec3 c = d > 0.3 ? vec3(0.92, 0.97, 1.0) : (fract(p.x * 6.0 + 0.5) < 0.45 ? vec3(0.15, 0.1, 0.05) : vec3(1.0, 0.8, 0.1));
          gl_FragColor = vec4(c, d > 0.3 ? 0.7 : 1.0); }`
    }));
    hb.frustumCulled = false; hb.visible = false; scene.add(hb);

    // ---------- 🌈 돌고래 물보라 무지개 ----------
    const bg = new THREE.PlaneGeometry(1, 0.55); bg.translate(0, 0.275, 0);
    bow = new THREE.Mesh(bg, new THREE.ShaderMaterial({
      uniforms: { uBow }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uBow; varying vec2 vU;
        void main(){
          vec2 p = vec2(vU.x - 0.5, vU.y * 0.55); float r = length(p) * 2.0;   // 0.0 ~ 1.0 (반원)
          float t = (r - 0.62) / 0.3; if (t < 0.0 || t > 1.0) discard;
          vec3 c = clamp(abs(mod(t * 0.85 * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); c = mix(c, vec3(1.0), 0.15);
          float a = sin(t * 3.14159) * uBow * 0.8 * smoothstep(0.0, 0.25, vU.y);
          gl_FragColor = vec4(c, a);
        }`
    }));
    bow.frustumCulled = false; bow.visible = false; bow.renderOrder = 7; scene.add(bow);
    if (G.Critters) G.Critters.onSplash = (x, y, z, n) => { // 들어갈 때 큰 첨벙에만
      if (n < 20 || bowT > 0.5 || !Bl._sunny) return;
      bowT = 2.4; bow.position.set(x, y + 0.1, z); bow.scale.setScalar(6.5);
    };

    // ---------- ⛄ 눈사람: 눈이 많이 쌓이면 마을 곳곳에 짠! ----------
    const SM = [
      { g: ball(0.5, 1, 0.92, 1, 0, 0.46, 0), c: 0xf4f8ff }, { g: ball(0.36, 1, 0.94, 1, 0, 1.1, 0), c: 0xf8fbff }, { g: ball(0.27, 1, 1, 1, 0, 1.6, 0), c: 0xffffff },
      { g: ball(0.04, 1, 1, 1, 0.1, 1.68, 0.24), c: 0x1a1a1a }, { g: ball(0.04, 1, 1, 1, -0.1, 1.68, 0.24), c: 0x1a1a1a },
      { g: cone(0.05, 0.3, 0, 1.6, 0.38, Math.PI / 2), c: 0xff7a1a },
      { g: ball(0.03, 1, 1, 1, 0.12, 1.5, 0.23), c: 0x1a1a1a }, { g: ball(0.03, 1, 1, 1, 0.04, 1.47, 0.26), c: 0x1a1a1a }, { g: ball(0.03, 1, 1, 1, -0.04, 1.47, 0.26), c: 0x1a1a1a }, { g: ball(0.03, 1, 1, 1, -0.12, 1.5, 0.23), c: 0x1a1a1a },
      { g: ball(0.045, 1, 1, 1, 0, 1.2, 0.35), c: 0x222222 }, { g: ball(0.045, 1, 1, 1, 0, 1.02, 0.36), c: 0x222222 }, { g: ball(0.045, 1, 1, 1, 0, 0.6, 0.48), c: 0x222222 },
      { g: cylY(0.3, 0.32, 0.12, 0, 1.36, 0), c: 0xe0302a }, { g: box(0.12, 0.34, 0.04, 0.16, 1.2, 0.26, 0.2), c: 0xe0302a }, { g: box(0.12, 0.05, 0.05, 0.16, 1.04, 0.27, 0.2), c: 0xffffff },
      { g: cylY(0.2, 0.17, 0.3, 0, 1.92, 0), c: 0x3a6fd8 }, { g: cylY(0.26, 0.26, 0.04, 0, 1.78, 0), c: 0x3a6fd8 },
      { g: box(0.6, 0.05, 0.05, 0.6, 1.2, 0, 0.5), c: 0x6b4423 }, { g: box(0.6, 0.05, 0.05, -0.6, 1.2, 0, -0.5), c: 0x6b4423 },
      { g: box(0.16, 0.04, 0.04, 0.88, 1.42, 0, 1.2), c: 0x6b4423 }, { g: box(0.16, 0.04, 0.04, -0.88, 1.42, 0, -1.2), c: 0x6b4423 }
    ];
    sman = new THREE.InstancedMesh(merge(SM), new THREE.MeshBasicMaterial({ vertexColors: true }), NSM);
    sman.count = 0; sman.frustumCulled = false; sman.visible = false; scene.add(sman);
  };

  // ---------- 둘레 살피기: 벚꽃·단풍 잎 / 벌집 자리 ----------
  function scan(cx, cz) {
    const w = W(), B = w.B, R = 16; leafs.length = 0; hives.length = 0;
    const hc = [];
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= w.SX - 1 || z >= w.SZ - 1) continue;
      let y = w.SY - 1; while (y > 0 && w.get(x, y, z) !== B.LEAF && w.get(x, y, z) === B.AIR) y--;
      if (w.get(x, y, z) !== B.LEAF) continue;
      let yb = y; while (yb > 0 && w.get(x, yb - 1, z) === B.LEAF) yb--;
      if (w.get(x, yb - 1, z) !== B.AIR) continue;
      const zn = zone(x, z);
      if (zn && leafs.length < 400) leafs.push([x, yb, z, zn]);
      // 줄기 바로 옆 잎 아래 → 벌집 자리 (몇 그루에 하나)
      if ((w.get(x + 1, yb - 1, z) === B.LOG || w.get(x - 1, yb - 1, z) === B.LOG || w.get(x, yb - 1, z + 1) === B.LOG || w.get(x, yb - 1, z - 1) === B.LOG) && hash(x, z, 41) < 0.22 && w.get(x, yb - 2, z) === B.AIR)
        hc.push([x + 0.5, yb, z + 0.5, (x - cx) ** 2 + (z - cz) ** 2]);
    }
    hc.sort((a, b) => a[3] - b[3]);
    for (const h of hc) { if (hives.length >= NH) break; if (hives.every(o => Math.hypot(o[0] - h[0], o[2] - h[2]) > 5)) hives.push(h); }
  }
  function scanSnowmen(cx, cz) {
    const w = W(), B = w.B, R = 20, c = []; smen.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2 || hash(x, z, 77) > 0.012) continue;
      const y = w.topSolid(x, z);
      if (w.get(x, y, z) !== B.GRASS) continue;
      let ok = true;
      for (let dz = -1; dz <= 1 && ok; dz++) for (let dx = -1; dx <= 1 && ok; dx++) if (w.topSolid(x + dx, z + dz) !== y || w.get(x + dx, y + 1, z + dz) || w.get(x + dx, y + 2, z + dz)) ok = false;
      if (ok) c.push([x + 0.5, y + 1, z + 0.5, hash(x, z, 78) * 6.28, (x - cx) ** 2 + (z - cz) ** 2]);
    }
    c.sort((a, b) => a[4] - b[4]);
    for (const s of c) { if (smen.length >= NSM) break; if (smen.every(o => Math.hypot(o[0] - s[0], o[2] - s[2]) > 6)) smen.push(s); }
  }

  // ---------- 꽃잎 ----------
  let spawnAcc = 0;
  function tickPetals(dt, o) {
    const w = W(), wind = 0.6 + 0.4 * Math.sin(o.time * 0.2);
    spawnAcc += dt * (leafs.length ? Math.min(28, 6 + leafs.length * 0.12) : 0);
    let live = false;
    for (let i = 0; i < NP; i++) {
      const p = pets[i];
      if (p.life <= 0 && spawnAcc >= 1 && leafs.length) {
        spawnAcc -= 1;
        const l = leafs[(Math.random() * leafs.length) | 0];
        p.x = l[0] + Math.random(); p.y = l[1] - 0.05; p.z = l[2] + Math.random(); p.k = l[3] === 1 ? 0 : 1 + ((Math.random() * 3) | 0);
        p.vx = (Math.random() - 0.3) * 0.4; p.vz = (Math.random() - 0.5) * 0.4; p.life = 9 + Math.random() * 4; p.land = 0;
        p.gy = w.topSolid(Math.floor(p.x), Math.floor(p.z)) + 1.02;
      }
      if (p.life > 0) {
        p.life -= dt; p.ph += dt; live = true;
        if (!p.land) {
          p.x += (p.vx + wind * 0.5 + Math.sin(p.ph * 1.7) * 0.45) * dt; p.z += (p.vz + wind * 0.2 + Math.cos(p.ph * 1.3) * 0.35) * dt;
          p.y -= (0.55 + 0.25 * Math.sin(p.ph * 2.3)) * dt; p.rot += dt * (1.2 + Math.sin(p.ph) * 0.8);
          if (p.y <= p.gy) { p.y = p.gy; p.land = 1; p.life = Math.min(p.life, 2.5); }
        }
      }
      pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.life > 0 ? p.y : -99; pPos[i * 3 + 2] = p.z;
      pA[i] = Math.max(0, Math.min(1, p.life * 0.8, (13 - p.life) * 2)); pR[i] = p.rot; pK[i] = p.k;
    }
    spawnAcc = Math.min(spawnAcc, 3);
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aA.needsUpdate = true; pGeo.attributes.aR.needsUpdate = true; pGeo.attributes.aK.needsUpdate = true;
    return live;
  }

  // ---------- 해파리 ----------
  function seaDeep(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return w.get(xi, w.SEA, zi) === w.B.WATER && w.get(xi, w.SEA - 1, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  function spawnJel(j, o) {
    const w = W();
    for (let k = 0; k < 10; k++) {
      const a = Math.random() * 6.28, d = 5 + Math.random() * 26, x = o.me.x + Math.sin(a) * d, z = o.me.z + Math.cos(a) * d;
      if (!seaDeep(x, z)) continue;
      j.on = true; j.x = x; j.z = z; j.y = w.SEA + 0.4 + Math.random() * 0.2; const va = Math.random() * 6.28; j.vx = Math.sin(va) * 0.25; j.vz = Math.cos(va) * 0.25; return;
    }
    j.on = false;
  }

  Bl.update = function (dt, o) {
    if (!pet) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, rain = G.Weather && G.Weather.kind, lit = Math.min(1, o.L + 0.15);
    Bl._sunny = o.L > 0.7 && !rain && w.mode !== 'war';
    scanT -= dt;
    const key = Math.round(o.me.x / 5) + ',' + Math.round(o.me.z / 5) + w.mode + (w.dirty ? w.dirty.size : 0);
    if (walk && (key !== scanKey || scanT <= 0)) { scanKey = key; scanT = 6; scan(Math.floor(o.me.x), Math.floor(o.me.z)); }
    // 🌸 꽃잎·낙엽
    pet.visible = walk && rain !== 'snow' && tickPetals(dt, o);
    if (!walk) for (const p of pets) p.life = 0;
    if (pet.visible) pet.material.uniforms.uL.value = lit;
    // 🪼 해파리: 밤(어둑할 때), 왕국·창조의 깊은 물
    const jn = w.mode === 'war' || !walk ? 0 : Math.max(0, Math.min(1, (0.62 - o.L) / 0.2));
    jel.visible = halo.visible = jn > 0.02;
    if (jel.visible) {
      let n = 0;
      for (let i = 0; i < NJ; i++) {
        const j = jels[i];
        if (!j.on || Math.hypot(j.x - o.me.x, j.z - o.me.z) > 34) spawnJel(j, o);
        if (!j.on) continue;
        j.ph += dt;
        const pu = Math.max(0, Math.sin(o.time * 2.6 + j.x * 1.7 + j.z)); // 갓을 오므릴 때 쑥 나아가요
        const nx = j.x + j.vx * dt * (0.4 + pu * 1.4), nz = j.z + j.vz * dt * (0.4 + pu * 1.4);
        if (seaDeep(nx, nz)) { j.x = nx; j.z = nz; } else { const va = Math.random() * 6.28; j.vx = Math.sin(va) * 0.25; j.vz = Math.cos(va) * 0.25; }
        const y = j.y + Math.sin(j.ph * 0.8) * 0.12 + pu * 0.06;
        tmp.position.set(j.x, y, j.z); tmp.rotation.set(Math.sin(j.ph * 0.7) * 0.15, j.ph * 0.2, Math.cos(j.ph * 0.6) * 0.15); tmp.scale.setScalar(1.5); tmp.updateMatrix(); jel.setMatrixAt(n, tmp.matrix);
        tmp.position.set(j.x, w.SEA + 0.93, j.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(2.0 + pu * 0.4); tmp.updateMatrix(); halo.setMatrixAt(n, tmp.matrix);
        n++;
      }
      jel.count = halo.count = n; jel.instanceMatrix.needsUpdate = true; halo.instanceMatrix.needsUpdate = true;
      jel.material.opacity = jn * 0.85; halo.material.opacity = jn * 0.5;
    } else for (const j of jels) j.on = false;
    // 🍯 벌집 + 드나드는 꿀벌
    hive.visible = walk && hives.length > 0 && w.mode !== 'war';
    hb.visible = hive.visible && o.L > 0.6 && !rain;
    if (hive.visible) {
      for (let i = 0; i < hives.length; i++) {
        const h = hives[i];
        tmp.position.set(h[0], h[1] - 0.05, h[2]); tmp.rotation.set(0, i * 2.1, Math.sin(o.time * 1.3 + i) * 0.05); tmp.scale.setScalar(1.25); tmp.updateMatrix(); hive.setMatrixAt(i, tmp.matrix);
      }
      hive.count = hives.length; hive.instanceMatrix.needsUpdate = true; hive.material.color.setScalar(lit);
      if (hb.visible) {
        for (let i = 0; i < NHB; i++) {
          const h = hives[(i / 5) | 0];
          if (!h) { hbPos[i * 3 + 1] = -99; continue; }
          const t = o.time * (0.6 + (i % 5) * 0.13) + i * 1.9, r = 0.6 + 1.6 * (0.5 + 0.5 * Math.sin(t * 0.7 + i)); // 나갔다 들어왔다
          hbPos[i * 3] = h[0] + Math.cos(t * 2.2) * r; hbPos[i * 3 + 1] = h[1] - 0.6 + Math.sin(t * 3.1) * 0.35; hbPos[i * 3 + 2] = h[2] + Math.sin(t * 2.2) * r;
        }
        hbGeo.attributes.position.needsUpdate = true;
      }
    }
    // 🌈 물보라 무지개
    if (bowT > 0) {
      bowT -= dt; bow.visible = bowT > 0;
      uBow.value = Math.min(1, bowT / 0.8, (2.4 - bowT) / 0.35);
      bow.rotation.set(0, Math.atan2(o.cam.position.x - bow.position.x, o.cam.position.z - bow.position.z), 0);
    }
    // ⛄ 눈사람: 눈이 반쯤 쌓이면 나타나고, 녹으면 작아져요
    const sa = G.Critters && G.Critters.snowAmt ? G.Critters.snowAmt() : 0;
    const sg = Math.max(0, Math.min(1, (sa - 0.35) / 0.3));
    sman.visible = walk && sg > 0.02 && w.mode !== 'war';
    if (sman.visible) {
      const k2 = Math.round(o.me.x / 8) + ',' + Math.round(o.me.z / 8) + w.mode + (w.dirty ? w.dirty.size : 0);
      if (k2 !== smKey) { smKey = k2; scanSnowmen(Math.floor(o.me.x), Math.floor(o.me.z)); }
      for (let i = 0; i < smen.length; i++) {
        const s = smen[i];
        const face = Math.atan2(o.me.x - s[0], o.me.z - s[2]); // 나를 바라봐요
        tmp.position.set(s[0], s[1], s[2]); tmp.rotation.set(0, face, Math.sin(o.time * 1.5 + i) * 0.03); tmp.scale.set(sg, sg * (0.85 + 0.15 * sg), sg); tmp.updateMatrix(); sman.setMatrixAt(i, tmp.matrix);
      }
      sman.count = smen.length; sman.instanceMatrix.needsUpdate = true; sman.material.color.setScalar(lit);
    } else smKey = '';
  };
})(window.G);
