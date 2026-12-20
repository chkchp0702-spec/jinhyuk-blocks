// J-City — 풀밭 회전목마(말 여섯 마리가 오르락내리락 빙글빙글, 밤엔 꼬마 전구) · 구름 위 무지개 미끄럼틀(동물 친구들이 쪼르르)
//          · 연못에 둥실 떠가는 알록달록 종이배(병아리 선장, 밤엔 등불 배) · 고슴도치 가족(다가가면 공처럼 데굴) · 떡방아 찧는 달 토끼(달 그림)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 회전목마 1 · 미끄럼틀 1 · 종이배 1 · 고슴도치 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const C = G.Carnival = {};
  const NCR = 2, NBT = 7, NHG = 4;
  const uTime = { value: 0 }, uNight = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let car, slide, boat, hog, hogA, moonTex;
  const boats = [], hogs = [], waters = [];
  let modeKey = '', carKey = '', carT = 0, cars = [], boatKey = '', boatT = 0, hogT = 0;
  const sl = { on: false, cx: 0, cz: 0, a: 0 };
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  // 멀면 간단히(12/20): 눈·단추처럼 작은 조각(반지름 0.16 아래)을 맨 뒤로 모아 두고, 멀리 있을 땐 그 앞까지만 그려요 (아래 C.slim)
  const tiny = p => { const g = p.g; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius * (p.m ? p.m.getMaxScaleOnAxis() : 1) < 0.16; };
  function merge(parts, extras) {
    const sm = [], bg = []; for (const p of parts) (tiny(p) ? sm : bg).push(p); parts = bg.concat(sm); let big = 0; for (const p of bg) big += p.g.index.count;
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni), ex = {};
    for (const e of extras || []) ex[e] = new Float32Array(nv);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3); col.setHex(p.c);
      for (let i = 0; i < n; i++) { clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b; for (const e in ex) ex[e][ov + i] = (p.a && p.a[e]) || 0; }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    for (const e in ex) g.setAttribute(e, new THREE.BufferAttribute(ex[e], 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.userData.big = big; g.userData.all = ni; return g;
  }
  const lp = new THREE.Vector3(), lq = new THREE.Vector3();
  function slimDraw(r, s, cam) { // 그리기 바로 앞: 작은 조각이 화면에서 1점도 안 될 만큼 멀면 빼요
    const g = this.geometry, sc = Math.hypot(this.matrixWorld.elements[0], this.matrixWorld.elements[1], this.matrixWorld.elements[2]), d = lp.setFromMatrixPosition(this.matrixWorld).distanceTo(lq.setFromMatrixPosition(cam.matrixWorld)) - g.userData.rad * sc;
    g.setDrawRange(0, d > 34 * sc ? g.userData.big : g.userData.all);
  }
  C.slim = function (scene) { for (const m of scene.children) { const g = m.geometry, u = g && g.userData; if (m.isMesh && !m.isInstancedMesh && u && u.big && u.all - u.big > 300) { if (!g.boundingSphere) g.computeBoundingSphere(); u.rad = Math.min(30, g.boundingSphere.center.length() + g.boundingSphere.radius); m.onBeforeRender = slimDraw; } } };
  const mtx = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const bx = (w, h, d, x, y, z, c, a, rx, ry, rz) => ({ g: new THREE.BoxGeometry(w, h, d), m: mtx(x, y, z, rx, ry, rz), c, a });
  const sph = (r, x, y, z, sx, sy, sz, c, a, ws, hs) => { const g = new THREE.SphereGeometry(r, ws || 8, hs || 6); g.scale(sx, sy, sz); g.computeVertexNormals(); return { g, m: mtx(x, y, z), c, a }; };
  const cyl = (rt, rb, h, x, y, z, c, a, n, open, t0, tl) => ({ g: new THREE.CylinderGeometry(rt, rb, h, n || 12, 1, !!open, t0 || 0, tl || Math.PI * 2), m: mtx(x, y, z), c, a });
  function tris(v, c, a) { // 세모들을 그대로 (납작한 면)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(Array.from({ length: v.length / 3 }, (_, i) => i)); g.computeVertexNormals(); return { g, c, a };
  }
  const place = (parts, m) => { for (const p of parts) { if (p.m) p.m.premultiply(m); else p.m = m.clone(); } return parts; };
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  function animLambert(name, head, color, begin, frag, side) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: side || THREE.FrontSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uNight = uNight;
      sh.vertexShader = 'uniform float uTime, uNight;\n' + head + '\n' + sh.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + (color || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (begin || ''));
      if (frag) sh.fragmentShader = 'uniform float uTime, uNight;\n' + frag[0] + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + frag[1]);
    };
    m.customProgramCacheKey = () => 'carnival-' + name;
    return m;
  }
  function isWaterTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return xi > 0 && zi > 0 && xi < w.SX && zi < w.SZ && w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  function grassAt(x, z) {
    const w = W(), xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
    const g = w.topSolid(xi, zi); return w.get(xi, g, zi) === w.B.GRASS && !w.get(xi, g + 1, zi) ? g + 1 : -1;
  }
  const RB = [0xff4a4a, 0xff9a2a, 0xffe03a, 0x4ad04a, 0x3aa0ff, 0x6a5aff, 0xd070ff];

  // ---------- 동물 친구 (앉은 모습, 키 1쯤, +z 앞) ----------
  function buddy(kind, a) {
    const K = { bear: [0xb0764a, 0xf0d0a8], bunny: [0xfff4f4, 0xffc0d4], cat: [0xffb04a, 0xfff0d8], frog: [0x5ac84a, 0xd8f4b0], panda: [0xffffff, 0x2a2a30] }[kind], c = K[0], d = K[1], BK = 0x221a1a;
    const p = [bx(0.46, 0.42, 0.36, 0, 0.21, 0, c, a), bx(0.3, 0.28, 0.04, 0, 0.2, 0.19, kind === 'panda' ? 0xffffff : d, a),
      bx(0.56, 0.48, 0.46, 0, 0.64, 0.02, c, a), bx(0.26, 0.16, 0.06, 0, 0.55, 0.27, kind === 'panda' ? 0xffffff : d, a), bx(0.08, 0.06, 0.04, 0, 0.6, 0.31, BK, a),
      bx(0.08, 0.1, 0.03, -0.15, 0.7, 0.255, BK, a), bx(0.08, 0.1, 0.03, 0.15, 0.7, 0.255, BK, a),
      bx(0.09, 0.05, 0.03, -0.22, 0.58, 0.255, 0xff9ab8, a), bx(0.09, 0.05, 0.03, 0.22, 0.58, 0.255, 0xff9ab8, a),
      bx(0.15, 0.14, 0.36, -0.14, 0.07, 0.28, kind === 'panda' ? d : c, a), bx(0.15, 0.14, 0.36, 0.14, 0.07, 0.28, kind === 'panda' ? d : c, a),
      bx(0.13, 0.4, 0.14, -0.3, 0.5, 0, kind === 'panda' ? d : c, a, 0, 0, 0.9), bx(0.13, 0.4, 0.14, 0.3, 0.5, 0, kind === 'panda' ? d : c, a, 0, 0, -0.9)];
    if (kind === 'bunny') for (const s of [-1, 1]) p.push(bx(0.13, 0.44, 0.1, s * 0.14, 1.08, 0, c, a), bx(0.07, 0.32, 0.03, s * 0.14, 1.08, 0.055, d, a));
    else if (kind === 'cat') for (const s of [-1, 1]) p.push({ g: new THREE.CylinderGeometry(0, 0.13, 0.22, 4, 1), m: mtx(s * 0.17, 0.98, 0, 0, 0.785, 0), c, a });
    else if (kind === 'frog') for (const s of [-1, 1]) p.push(bx(0.2, 0.18, 0.18, s * 0.16, 0.94, 0.1, c, a), bx(0.12, 0.12, 0.04, s * 0.16, 0.95, 0.2, 0xffffff, a), bx(0.06, 0.08, 0.03, s * 0.16, 0.95, 0.225, BK, a));
    else for (const s of [-1, 1]) p.push(bx(0.18, 0.16, 0.12, s * 0.2, 0.92, 0, kind === 'panda' ? d : c, a));
    return p;
  }
  const scaleM = (parts, s) => place(parts, new THREE.Matrix4().makeScale(s, s, s));

  C.init = function (scene) {
    // ---------- 🎠 회전목마 (가운데 0,0 / 반지름 2.8 / 키 5) ----------
    const R1 = { aR: 1 }, GOLD = 0xffcf3a, PK = 0xff7aa8, CR = 0xfff4e0, cp = [];
    cp.push(cyl(2.95, 3.05, 0.22, 0, 0.11, 0, 0xe85a7a, null, 20), cyl(2.75, 2.75, 0.14, 0, 0.29, 0, CR, R1, 20), cyl(2.79, 2.79, 0.06, 0, 0.34, 0, GOLD, R1, 20, true));
    const NS = 12, TL = Math.PI * 2 / NS;
    for (let k = 0; k < NS; k++) {
      const c = k % 2 ? CR : PK, t = k * TL;
      cp.push(cyl(0.16, 2.95, 1.15, 0, 4.05, 0, c, R1, 1, true, t, TL));            // 줄무늬 지붕
      cp.push(cyl(2.97, 2.97, 0.34, 0, 3.36, 0, k % 2 ? 0x5ac8f0 : GOLD, R1, 1, true, t, TL)); // 처마 띠
      const a = t + TL / 2, ex = Math.sin(a) * 2.97, ez = Math.cos(a) * 2.97;
      cp.push(sph(0.24, ex, 3.2, ez, 1, 0.9, 1, k % 2 ? 0x5ac8f0 : GOLD, R1, 6, 4));   // 물결 처마
      cp.push(sph(0.1, Math.sin(t) * 3.02, 3.42, Math.cos(t) * 3.02, 1, 1, 1, [0xfff0a0, 0xff9ad0, 0x9af0ff][k % 3], { aR: 1, aGl: 1, aPh: k * 2.1 }, 6, 4)); // 꼬마 전구
      cp.push(sph(0.07, Math.sin(t) * 1.55, 4.14, Math.cos(t) * 1.55, 1, 1, 1, 0xfff0a0, { aR: 1, aGl: 1, aPh: k * 1.1 + 1 }, 5, 4));
      cp.push(sph(0.07, Math.sin(a) * 2.99, 0.12, Math.cos(a) * 2.99, 1, 1, 1, [0x9af0ff, 0xfff0a0][k % 2], { aGl: 1, aPh: k * 2.7 }, 5, 4));
    }
    for (let k = 0; k < 8; k++) cp.push(cyl(0.5, 0.58, 3.1, 0, 1.85, 0, k % 2 ? 0xffe9b0 : 0x8ad8ff, { aR: 1, aGl: 0.25 }, 1, true, k * Math.PI / 4, Math.PI / 4)); // 가운데 기둥
    cp.push(sph(0.24, 0, 4.76, 0, 1, 1, 1, GOLD, { aR: 1, aGl: 0.5 }), bx(0.05, 0.7, 0.05, 0, 5.2, 0, 0xffffff, R1), tris([0.02, 5.55, 0, 0.02, 5.2, 0, 0.6, 5.38, 0], 0xff4a4a, R1));
    const HC = [[0xffffff, 0xff8ac0, 0x5ab0ff], [0xffc8dc, 0xffffff, 0xffd23a], [0xc8e8ff, 0x5a8aff, 0xff6a8a], [0xfff0b8, 0xff9a2a, 0x6ad06a], [0xd8c8ff, 0x8a5aff, 0xffd23a], [0xc8f4d0, 0x3ab87a, 0xff8ac0]];
    for (let k = 0; k < 6; k++) { // 말 (+z 앞으로 달려요 → 원 둘레 방향으로 돌려 놓기)
      const [b, mn, sd] = HC[k], A = { aR: 1, aBob: 1 + k }, GA = { aR: 1 };
      const h = [bx(0.34, 0.36, 0.82, 0, 1.2, 0, b, A), bx(0.22, 0.5, 0.26, 0, 1.52, 0.42, b, A, 0.45, 0, 0), bx(0.22, 0.24, 0.46, 0, 1.76, 0.66, b, A, 0.2, 0, 0),
        bx(0.2, 0.14, 0.08, 0, 1.7, 0.9, 0xffe0d0, A, 0.2, 0, 0), bx(0.03, 0.07, 0.07, -0.12, 1.8, 0.66, 0x222222, A), bx(0.03, 0.07, 0.07, 0.12, 1.8, 0.66, 0x222222, A),
        bx(0.06, 0.14, 0.06, -0.07, 1.95, 0.5, b, A), bx(0.06, 0.14, 0.06, 0.07, 1.95, 0.5, b, A),
        bx(0.1, 0.62, 0.18, 0, 1.66, 0.28, mn, A, 0.45, 0, 0), bx(0.12, 0.5, 0.14, 0, 1.1, -0.5, mn, A, 0.5, 0, 0),
        bx(0.4, 0.1, 0.4, 0, 1.4, -0.02, sd, A), bx(0.38, 0.26, 0.28, 0, 1.24, -0.02, sd, A), bx(0.36, 0.06, 0.06, 0, 1.38, 0.26, GOLD, A)];
      for (const s of [-1, 1]) h.push(bx(0.1, 0.42, 0.11, s * 0.11, 0.92, 0.42, b, A, -0.7, 0, 0), bx(0.1, 0.42, 0.11, s * 0.11, 0.92, -0.42, b, A, 0.7, 0, 0), bx(0.11, 0.1, 0.13, s * 0.11, 0.77, 0.57, mn, A, -0.7, 0, 0), bx(0.11, 0.1, 0.13, s * 0.11, 0.77, -0.57, mn, A, 0.7, 0, 0));
      if (k % 3 === 0) h.push({ g: new THREE.CylinderGeometry(0, 0.05, 0.34, 5, 1), m: mtx(0, 2.05, 0.74, 0.5, 0, 0), c: GOLD, a: { aR: 1, aBob: 1 + k, aGl: 0.7 } }); // 유니콘 뿔
      h.push(cyl(0.035, 0.035, 2.95, 0, 1.85, 0.16, GOLD, GA, 5, true));
      if (k % 2) h.push(...place(scaleM(buddy(['bear', 'bunny', 'panda'][(k - 1) / 2], A), 0.72), mtx(0, 1.42, -0.1)));
      const a = k * Math.PI / 3;
      cp.push(...place(h, mtx(Math.sin(a) * 2.0, 0, Math.cos(a) * 2.0, 0, a + Math.PI / 2, 0)));
    }
    const cm = animLambert('carousel', 'attribute float aR, aBob, aGl, aPh; varying float vGl, vPh;', 'vGl = aGl; vPh = aPh;', `
        if (aBob > 0.5) transformed.y += sin(uTime * 2.4 + aBob * 2.1) * 0.22;
        if (aR > 0.5) { float a = uTime * 0.55 + instanceMatrix[3].x; float c = cos(a), s = sin(a), qx = transformed.x, qz = transformed.z; transformed.x = qx * c + qz * s; transformed.z = -qx * s + qz * c; }`,
      ['varying float vGl, vPh;', 'totalEmissiveRadiance += vColor * (uNight * (vGl * (0.9 + 0.6 * sin(uTime * 4.0 + vPh)) + 0.34) + vGl * 0.12);'], THREE.DoubleSide);
    car = new THREE.InstancedMesh(merge(cp, ['aR', 'aBob', 'aGl', 'aPh']), cm, NCR);
    for (let i = 0; i < NCR; i++) hide(car, i);
    car.frustumCulled = false; car.visible = false; scene.add(car);

    // ---------- 🌈 구름 위 무지개 미끄럼틀 (왼쪽 위 → 오른쪽 아래, +z 쪽이 나를 봐요) ----------
    const path = (t) => [-11 + 22 * t, 10 * (1 - t) + Math.sin(t * 9.42) * 1.25 * (1 - t * 0.5), Math.sin(t * 6.283) * 2.2];
    const PG = 'vec3 pth(float t){ return vec3(-11.0 + 22.0 * t, 10.0 * (1.0 - t) + sin(t * 9.42) * 1.25 * (1.0 - t * 0.5), sin(t * 6.283) * 2.2); }';
    const sp = [], SEG = 26, WD = 4.4, ZK = 0.35;
    const strip = (o0, y0, o1, y1, c, a) => { // 미끄럼틀 길을 따라 띠 한 줄 (안쪽 기울기: 뒤가 높게)
      const v = [], I = [];
      for (let i = 0; i <= SEG; i++) { const p = path(i / SEG); v.push(p[0], p[1] + y0, p[2] + o0 * ZK, p[0], p[1] + y1, p[2] + o1 * ZK); if (i < SEG) { const j = i * 2; I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(I); g.computeVertexNormals(); sp.push({ g, c, a });
    };
    const tilt = (o) => -o * 0.9; // 나(아래·앞)를 보게 세워서 일곱 색이 다 보여요
    for (let k = 0; k < 7; k++) { const o0 = -WD / 2 + WD * k / 7, o1 = -WD / 2 + WD * (k + 1) / 7; strip(o0, tilt(o0), o1, tilt(o1), RB[k], { aGl: 1 }); }
    strip(-WD / 2, tilt(-WD / 2), -WD / 2 - 0.1, tilt(-WD / 2) + 0.34, 0xffffff, { aGl: 0.7 }); strip(WD / 2, tilt(WD / 2), WD / 2 + 0.1, tilt(WD / 2) - 0.34, 0xffffff, { aGl: 0.7 });
    const puff = (x, y, z, s) => { for (const [a, b, c, r] of [[0, 0, 0, 2.2], [-2.1, -0.4, 0.2, 1.6], [2.1, -0.4, 0.1, 1.7], [-0.9, 0.5, -1.0, 1.5], [1.0, 0.4, -0.9, 1.5], [0.2, -0.6, 1.0, 1.6], [-3.3, -0.8, 0, 1.0], [3.3, -0.8, 0, 1.05]]) sp.push(sph(r * s, x + a * s, y + b * s, z + c * s, 1, 0.72, 0.9, 0xffffff, { aGl: 0.8 }, 8, 5)); };
    const face = (x, y, z, s) => { for (const d of [-1, 1]) sp.push(sph(0.22 * s, x + d * 0.75 * s, y, z, 1, 1.3, 0.4, 0x2a3550, null, 8, 6), sph(0.07 * s, x + d * 0.75 * s + 0.07 * s, y + 0.12 * s, z + 0.09 * s, 1, 1, 0.5, 0xffffff, null, 5, 4), sph(0.26 * s, x + d * 1.25 * s, y - 0.4 * s, z - 0.06, 1, 0.6, 0.35, 0xff9ac0, { aGl: 0.5 }, 8, 5));
      for (let k = -2; k <= 2; k++) sp.push(bx(0.2 * s, 0.1 * s, 0.1, x + k * 0.16 * s, y - 0.42 * s + Math.abs(k) * 0.06 * s * Math.abs(k), z + 0.08, 0x2a3550, null, 0, 0, k * 0.3)); };
    puff(-12.4, 8.6, 0, 1.15); face(-12.4, 8.5, 2.95, 1.1);
    puff(12.6, -0.9, 0, 1.3); face(12.8, -1.0, 3.3, 1.25);
    puff(0, 1.2, -3.4, 0.7);
    // 구름 성 (윗구름 위 작은 무지개 집 + 별 깃발)
    sp.push(cyl(0.9, 0.95, 1.9, -14.2, 10.9, -0.4, 0xffd8ec, { aGl: 0.5 }, 10), { g: new THREE.CylinderGeometry(0, 1.25, 1.5, 10, 1), m: mtx(-14.2, 12.6, -0.4), c: 0x8a6aff, a: { aGl: 0.5 } }, bx(0.5, 0.8, 0.1, -14.2, 10.6, 0.52, 0xa05a8a), bx(0.36, 0.36, 0.1, -14.2, 11.45, 0.48, 0xfff0a0, { aGl: 1 }), sph(0.2, -14.2, 13.45, -0.4, 1, 1, 1, 0xffd23a, { aGl: 1 }, 6, 5));
    const star = (x, y, z, r, c, ph) => { const v = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = (k + 1) * 0.6283, r0 = k % 2 ? r * 0.48 : r, r1 = k % 2 ? r : r * 0.48; v.push(x, y, z + r * 0.2, x - Math.sin(a0) * r0, y + Math.cos(a0) * r0, z, x - Math.sin(a1) * r1, y + Math.cos(a1) * r1, z); } sp.push(tris(v, c, { aGl: 1.2, aSt: ph })); };
    star(-6.5, 12.2, 0, 0.75, 0xffe03a, 1); star(1.5, 9.4, -1, 0.6, 0xff9ad0, 2.4); star(8.2, 6.6, 0, 0.7, 0xffe03a, 3.7); star(-3.2, 3.2, 1, 0.55, 0x8ae8ff, 5); star(14.5, 3.6, 0, 0.6, 0xc8a0ff, 6.2);
    ['bunny', 'bear', 'frog', 'panda', 'cat'].forEach((k, i) => sp.push(...place(scaleM(buddy(k, { aRd: 1 + i / 5, aGl: 0.45 }), 2.0), mtx(0, -0.5, 0.9, 0.25, 0.45, 0)))); // 비스듬히 나를 보며 내려와요
    const sm = animLambert('slide', 'attribute float aGl, aRd, aSt; varying float vGl;\n' + PG, 'vGl = aGl;', `
        if (aRd > 0.5) { float t = fract(uTime * 0.085 + aRd); float s = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.95, 1.0, t)); float u = t * t * 0.45 + t * 0.55;
          transformed *= s; transformed.y += abs(sin(uTime * 5.0 + aRd * 9.0)) * 0.12; transformed += pth(u); }
        if (aSt > 0.5) transformed.y += sin(uTime * 1.4 + aSt) * 0.35;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * vGl * (0.26 + uNight * 0.3);'], THREE.DoubleSide);
    sm.fog = false; // 멀어도 무지개 색이 또렷하게
    slide = new THREE.Mesh(merge(sp, ['aGl', 'aRd', 'aSt']), sm);
    slide.geometry.computeBoundingSphere(); slide.geometry.boundingSphere.radius += 3; slide.visible = false; scene.add(slide);

    // ---------- ⛵ 종이배 (+z 뱃머리) ----------
    const bp = [];
    for (const s of [-1, 1]) {
      const bow = [0, 0.42, 0.72], st = [0, 0.42, -0.72], rm = [s * 0.34, 0.28, 0], kf = [0, 0, 0.3], kb = [0, 0, -0.3], ap = [0, 0.8, 0], mf = [0, 0.16, 0.42], mb = [0, 0.16, -0.42], md = [s * 0.16, 0.16, 0];
      bp.push(tris([...bow, ...kf, ...rm, ...rm, ...kf, ...kb, ...rm, ...kb, ...st], 0xffffff));
      bp.push(tris([...ap, ...mf, ...md, ...ap, ...md, ...mb], 0xf0f0f0)); // 가운데 세모 돛
      bp.push(tris([s * 0.2, 0.3, 0.3, s * 0.35, 0.29, 0, s * 0.2, 0.2, 0.22, s * 0.35, 0.29, 0, s * 0.31, 0.19, 0, s * 0.2, 0.2, 0.22], 0xffffff, { aFix: 1 }));
    }
    const FX = { aFix: 1 };
    bp.push(bx(0.17, 0.16, 0.18, 0, 0.36, 0.42, 0xffe04a, FX), bx(0.15, 0.14, 0.15, 0, 0.5, 0.45, 0xffe04a, FX), bx(0.07, 0.04, 0.06, 0, 0.49, 0.55, 0xff8a1a, FX), bx(0.03, 0.04, 0.02, -0.05, 0.54, 0.53, 0x222222, FX), bx(0.03, 0.04, 0.02, 0.05, 0.54, 0.53, 0x222222, FX), bx(0.2, 0.03, 0.2, 0, 0.58, 0.45, 0xffffff, FX), bx(0.13, 0.06, 0.13, 0, 0.62, 0.45, 0x3a78c8, FX)); // 병아리 선장
    bp.push(bx(0.02, 0.22, 0.02, 0, 0.88, 0, 0x8a5a32, FX), tris([0, 0.99, 0, 0, 0.85, 0, 0, 0.92, -0.22], 0xff4a4a, FX));
    bp.push(bx(0.12, 0.14, 0.12, 0, 0.4, -0.44, 0xfff0a0, { aFix: 1, aGl: 1 }), bx(0.15, 0.03, 0.15, 0, 0.48, -0.44, 0x8a5a32, FX)); // 등불
    const bm = animLambert('boat', 'attribute float aFix, aGl; varying float vGl;', '#ifdef USE_INSTANCING_COLOR\nif (aFix > 0.5) vColor.xyz = color.xyz;\n#endif\nvGl = aGl;', `
        float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; float rl = sin(uTime * 1.7 + ph) * 0.1; transformed.x -= transformed.y * rl; transformed.y += transformed.x * rl + sin(uTime * 1.4 + ph) * 0.04 + transformed.z * sin(uTime * 1.2 + ph * 1.3) * 0.07;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * uNight * (0.42 + vGl * (1.1 + 0.3 * sin(uTime * 8.0))) + vColor * 0.06;'], THREE.DoubleSide);
    boat = new THREE.InstancedMesh(merge(bp, ['aFix', 'aGl']), bm, NBT);
    for (let i = 0; i < NBT; i++) { hide(boat, i); boat.setColorAt(i, col.setHex([0xff6a7a, 0x5ab8ff, 0xffd84a, 0x7ae07a, 0xc89aff, 0xffa05a, 0xff9ad8][i])); boats.push({ on: false, x: 0, z: 0, r: 0, tr: 0, pop: 0, turn: 0 }); }
    boat.frustumCulled = false; boat.visible = false; scene.add(boat);

    // ---------- 🦔 고슴도치 (+z 앞, 몸 가운데 0,0.2,0) ----------
    const BR = 0x8a5f3e, SPK = 0x5a3a26, SP2 = 0xa87a52, FC = 0xf4d8b4, HD = { aHd: 1 }, hp = [sph(0.2, 0, 0.2, 0, 1, 0.92, 1.15, BR, null, 10, 7)];
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 64; i++) { // 가시: 공 둘레에 고르게 (얼굴 쪽만 빼고)
      const y = 1 - (i + 0.5) / 32, r = Math.sqrt(1 - y * y), a = i * 2.39996; dir.set(Math.cos(a) * r, y, Math.sin(a) * r);
      if (dir.z > 0.45 && dir.y < 0.75 || dir.y < -0.45) continue;
      const pos = new THREE.Vector3(dir.x * 0.22, 0.2 + dir.y * 0.205, dir.z * 0.25); dir.z -= 0.35; dir.normalize(); q.setFromUnitVectors(up, dir);
      hp.push({ g: new THREE.CylinderGeometry(0, 0.045, 0.17, 4, 1, true), m: new THREE.Matrix4().compose(pos, q, one), c: i % 3 ? SPK : SP2 });
    }
    hp.push(sph(0.15, 0, 0.17, 0.19, 1, 0.92, 0.9, FC, HD), sph(0.07, 0, 0.14, 0.33, 1, 0.8, 1.1, FC, HD, 7, 5), sph(0.035, 0, 0.16, 0.41, 1, 1, 1, 0x221818, HD, 6, 5));
    for (const s of [-1, 1]) {
      hp.push(sph(0.026, s * 0.065, 0.22, 0.31, 1, 1.2, 0.7, 0x221818, HD, 6, 5), sph(0.009, s * 0.06, 0.232, 0.33, 1, 1, 1, 0xffffff, HD, 4, 3), sph(0.03, s * 0.1, 0.16, 0.3, 1, 0.7, 0.4, 0xff9a9a, HD, 6, 4), sph(0.045, s * 0.12, 0.31, 0.18, 1, 1, 0.5, 0xd8a078, HD, 6, 4));
      hp.push(bx(0.06, 0.06, 0.09, s * 0.1, 0.03, 0.14, 0xd8a078, { aHd: 1, aLg: s }), bx(0.06, 0.06, 0.09, s * 0.1, 0.03, -0.12, 0xd8a078, { aHd: 1, aLg: -s }));
    }
    const AP = { aAp: 1 };
    hp.push(sph(0.085, 0, 0.47, -0.04, 1, 0.92, 1, 0xe8322a, AP, 8, 6), bx(0.015, 0.06, 0.015, 0, 0.57, -0.04, 0x6a4424, AP), bx(0.07, 0.015, 0.035, 0.04, 0.575, -0.04, 0x4ab03a, AP, 0, 0, 0.4)); // 등에 꽂은 사과
    const hg = merge(hp, ['aHd', 'aLg', 'aAp']);
    hogA = new THREE.InstancedBufferAttribute(new Float32Array(NHG * 4), 4); hg.setAttribute('iA', hogA); // 걷기 · 공(0~1) · 구른 각도 · 사과
    const hm = animLambert('hog', 'attribute float aHd, aLg, aAp; attribute vec4 iA;', '', `
        float bl = iA.y;
        if (aLg != 0.0) transformed.z += sin(uTime * 16.0 + instanceMatrix[3].x) * aLg * 0.05 * iA.x;
        if (aHd > 0.5) transformed = mix(transformed, vec3(0.0, 0.2, 0.0), bl * 0.75);
        if (aAp > 0.5) transformed = mix(vec3(0.0, 0.3, 0.0), transformed, iA.w * (1.0 - bl));
        transformed.y += abs(sin(uTime * 8.0 + instanceMatrix[3].x)) * 0.018 * iA.x * (1.0 - bl);
        { float c = cos(iA.z * bl), s = sin(iA.z * bl), py = transformed.y - 0.2, pz = transformed.z * mix(1.0, 0.9, bl); transformed.y = 0.2 + py * c - pz * s; transformed.z = py * s + pz * c; }`);
    hog = new THREE.InstancedMesh(hg, hm, NHG);
    for (let i = 0; i < NHG; i++) { hide(hog, i); hogs.push({ on: false, x: 0, y: 0, z: 0, r: 0, tx: 0, tz: 0, t: 0, walk: 0, ball: 0, rt: 0, roll: 0, dx: 0, dz: 0, pop: 0, s: i ? 0.8 + i * 0.05 : 1.6 }); }
    hog.frustumCulled = false; hog.visible = false; scene.add(hog);
  };

  // ---------- 🌕 달 그림: 왼쪽 칸 = 떡메 들기, 오른쪽 칸 = 쿵! (game.js 가 달에 붙여요) ----------
  C.moonTexture = function () {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    for (let f = 0; f < 2; f++) {
      x.save(); x.beginPath(); x.rect(f * 256, 0, 256, 256); x.clip(); x.translate(f * 256 + 128, 128);
      let g = x.createRadialGradient(0, 0, 70, 0, 0, 127); g.addColorStop(0, 'rgba(215,228,255,0.5)'); g.addColorStop(0.4, 'rgba(190,212,255,0.18)'); g.addColorStop(1, 'rgba(180,205,255,0)');
      x.fillStyle = g; x.fillRect(-128, -128, 256, 256);
      x.beginPath(); x.arc(0, 0, 80, 0, 7); x.clip();
      g = x.createRadialGradient(-22, -26, 8, 0, 0, 84); g.addColorStop(0, '#fffef4'); g.addColorStop(0.75, '#fff3c8'); g.addColorStop(1, '#ecd9a0');
      x.fillStyle = g; x.fillRect(-90, -90, 180, 180);
      x.fillStyle = 'rgba(205,185,130,0.35)'; for (const [a, b, r] of [[-40, -44, 13], [32, -52, 9], [58, -8, 11], [-62, 4, 9], [-6, -62, 6], [4, 66, 10]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      const K = '#8d7c68', el = (a, b, rx, ry, ro) => { x.beginPath(); x.ellipse(a, b, rx, ry, ro || 0, 0, 7); x.fill(); };
      x.fillStyle = K;
      // 절구
      x.beginPath(); x.moveTo(-17, 18); x.lineTo(17, 18); x.lineTo(8, 34); x.lineTo(15, 50); x.lineTo(-15, 50); x.lineTo(-8, 34); x.closePath(); x.fill();
      x.fillStyle = '#fffdf0'; el(0, 17, 12, f ? 3 : 6); x.fillStyle = K; // 떡 (쿵 하면 납작)
      for (const s of [-1, 1]) { // 토끼 둘이 번갈아
        const dn = (f === 0) === (s > 0), lean = dn ? 0.28 : 0.02;
        x.save(); x.translate(s * 44, 50); x.scale(-s, 1); x.rotate(lean);
        el(0, -13, 13, 15); el(5, -35, 11, 9.5); el(-1, -54, 4, 13, -0.25); el(8, -55, 4, 13, 0.1); el(-13, -8, 5, 5); el(7, -2, 11, 4);
        x.fillStyle = '#fff6d4'; el(9, -37, 1.8, 2.2); x.fillStyle = K; x.restore();
        x.strokeStyle = K; x.lineCap = 'round'; x.lineWidth = 5; // 떡메
        const hx = s * 5, hy = dn ? 6 : -34; x.beginPath(); x.moveTo(s * 36, dn ? 22 : 24); x.lineTo(hx + s * 5, hy); x.stroke();
        x.lineWidth = 13; x.beginPath(); x.moveTo(hx, hy - 5); x.lineTo(hx - s * 2, hy + 7); x.stroke();
      }
      x.restore();
    }
    moonTex = new THREE.CanvasTexture(c); moonTex.repeat.set(0.5, 1); moonTex.generateMipmaps = false; moonTex.minFilter = THREE.LinearFilter; return moonTex;
  };

  // ---------- 🎠 자리: 32칸 구역마다 많아야 하나 (hash 로 늘 같은 자리), 짓거나 파면 비켜요 ----------
  const carReg = new Map(), CRG = 32;
  function carOk(x, z) {
    const w = W(); if (x < 5 || z < 5 || x >= w.SX - 5 || z >= w.SZ - 5) return -1;
    const g = w.topSolid(x, z); if (g < w.SEA || w.get(x, g, z) !== w.B.GRASS) return -1;
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
      if (dx * dx + dz * dz > 13) continue;
      if (w.topSolid(x + dx, z + dz) !== g) return -1;
      const t = w.get(x + dx, g, z + dz); if (t !== w.B.GRASS && t !== w.B.DIRT) return -1;
      if (w.get(x + dx, g + 1, z + dz)) return -1;
    }
    return g + 1;
  }
  function decoNear(x, z) { // 풍차·축제 깃발 줄과 겹치지 않게
    for (const f of [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near]) if (f && f(x, z, 4.2)) return true;
    return false;
  }
  function carIn(rx, rz) {
    const c = [];
    for (let x = rx * CRG + 3; x < rx * CRG + CRG - 3; x++) for (let z = rz * CRG + 3; z < rz * CRG + CRG - 3; z++) { const h = hash(x, z, 171); if (h < 0.3) c.push([h, x, z]); }
    c.sort((a, b) => a[0] - b[0]);
    for (const [, x, z] of c) { const y = carOk(x, z); if (y >= 0 && !decoNear(x + 0.5, z + 0.5)) return { x: x + 0.5, y, z: z + 0.5 }; }
    return null;
  }
  C.near = (x, z, r) => { // 이 자리 가까이에 회전목마가 있나요 (대관람차 skyrail.js 가 겹치지 않으려고 물어봐요)
    for (let rx = Math.floor((x - r) / CRG); rx <= Math.floor((x + r) / CRG); rx++) for (let rz = Math.floor((z - r) / CRG); rz <= Math.floor((z + r) / CRG); rz++) {
      if (hash(rx, rz, 172) > 0.6) continue;
      const k = rx + ',' + rz; if (!carReg.has(k)) carReg.set(k, carIn(rx, rz));
      const p = carReg.get(k); if (p && Math.hypot(p.x - x, p.z - z) < r + 3) return true;
    }
    return false;
  };
  function scanCar(cx, cz) {
    const R = 46, c = [];
    for (let rx = Math.floor((cx - R) / CRG); rx <= Math.floor((cx + R) / CRG); rx++) for (let rz = Math.floor((cz - R) / CRG); rz <= Math.floor((cz + R) / CRG); rz++) {
      if (hash(rx, rz, 172) > 0.6) continue;
      const k = rx + ',' + rz; if (!carReg.has(k)) carReg.set(k, carIn(rx, rz));
      const p = carReg.get(k); if (!p) continue;
      const d = (p.x - cx) ** 2 + (p.z - cz) ** 2; if (d < R * R) c.push({ k, p, d });
    }
    c.sort((a, b) => a.d - b.d); cars = c.slice(0, NCR);
    for (let i = 0; i < NCR; i++) {
      if (!cars[i]) { hide(car, i); continue; }
      const p = cars[i].p; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); car.setMatrixAt(i, tmp.matrix);
    }
    car.instanceMatrix.needsUpdate = true;
  }

  // ---------- ⛵ 종이배 ----------
  const wide = (x, z) => isWaterTop(x, z) && isWaterTop(x + 0.8, z) && isWaterTop(x - 0.8, z) && isWaterTop(x, z + 0.8) && isWaterTop(x, z - 0.8);
  function scanWater(cx, cz) {
    waters.length = 0; const R = 24, x0 = Math.floor(cx), z0 = Math.floor(cz);
    for (let x = x0 - R; x <= x0 + R; x += 2) for (let z = z0 - R; z <= z0 + R; z += 2) if ((x - cx) ** 2 + (z - cz) ** 2 < R * R && wide(x + 0.5, z + 0.5)) waters.push(x + 0.5, z + 0.5);
  }
  function putBoat(b, me) {
    const n = waters.length / 2; if (!n) return;
    for (let t = 0; t < 10; t++) {
      const k = Math.floor(Math.random() * n), x = waters[k * 2], z = waters[k * 2 + 1]; if (Math.hypot(x - me.x, z - me.z) < 3 || t < 6 && Math.hypot(x - me.x, z - me.z) > 14) continue;
      if (boats.some(o => o !== b && o.on && Math.hypot(o.x - x, o.z - z) < 2.2)) continue;
      b.on = true; b.x = x; b.z = z; b.r = b.tr = Math.random() * 6.28; b.pop = 0; b.turn = 2 + Math.random() * 5; return;
    }
  }
  function tickBoat(b, i, dt, o) {
    b.pop = Math.min(1, b.pop + dt * 1.5); b.turn -= dt; if (b.turn < 0) { b.turn = 3 + Math.random() * 5; b.tr += (Math.random() - 0.5) * 1.6; }
    const sx = Math.sin(b.r), sz = Math.cos(b.r);
    if (wide(b.x + sx * 1.1, b.z + sz * 1.1)) { const v = 0.35 * dt; b.x += sx * v; b.z += sz * v; } else { b.tr = b.r + 1.2; b.turn = 2; }
    b.r += (b.tr - b.r) * Math.min(1, dt * 0.9);
    if (!isWaterTop(b.x, b.z)) { b.on = false; hide(boat, i); return; } // 물이 메워졌으면 사라지기
    tmp.position.set(b.x, W().SEA + 0.82, b.z); tmp.rotation.set(0, b.r, 0); tmp.scale.setScalar(1.25 * b.pop); tmp.updateMatrix(); boat.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 🦔 고슴도치 가족 (0 = 엄마) ----------
  function putHogs(me) {
    for (let t = 0; t < 14; t++) {
      const a = Math.random() * 6.28, R = 6 + Math.random() * 10, x = me.x + Math.cos(a) * R, z = me.z + Math.sin(a) * R, y = grassAt(x, z);
      if (y < 0 || Math.abs(y - me.y) > 5) continue;
      for (let i = 0; i < NHG; i++) { const h = hogs[i], hx = x - i * 0.1, hz = z - i * 0.55, hy = grassAt(hx, hz); Object.assign(h, { on: hy >= 0, x: hx, z: hz, y: hy, r: 0, tx: hx, tz: hz, t: i ? 0 : 1 + Math.random(), walk: 0, ball: 0, rt: 0, roll: 0, pop: 0 }); }
      return hogs[0].on;
    }
    return false;
  }
  function tickHog(h, i, dt, o) {
    const me = o.me, d = Math.hypot(h.x - me.x, h.z - me.z), m = hogs[0];
    h.pop = Math.min(1, h.pop + dt * 2);
    let sp = 0;
    if (h.rt <= 0 && d < 3 && Math.abs(me.y - h.y) < 4) { const a = Math.atan2(h.x - me.x, h.z - me.z) + (hash(i, Math.floor(o.time), 5) - 0.5) * 0.9; h.dx = Math.sin(a); h.dz = Math.cos(a); h.r = a; h.rt = 2.6; }
    if (h.rt > 0) { // 동글! 데굴데굴 → 잠깐 공으로 숨기 → 쏙
      h.rt -= dt; h.ball = Math.min(1, h.ball + dt * 6); sp = h.ball > 0.8 ? Math.max(0, (h.rt - 1.2) * 2.6) : 0;
      if (h.rt <= 0 && d < 3.6) h.rt = 0.4;
      if (sp > 0) { const nx = h.x + h.dx * sp * dt, nz = h.z + h.dz * sp * dt, y = grassAt(nx, nz); if (y >= 0 && Math.abs(y - h.y) < 1.6) { h.x = nx; h.z = nz; h.y += (y - h.y) * Math.min(1, dt * 10); h.roll += sp * dt / (0.22 * h.s); } else h.rt = Math.min(h.rt, 1.2); }
      h.tx = h.x; h.tz = h.z; h.t = 0.5; h.walk = 0;
    } else {
      h.ball = Math.max(0, h.ball - dt * 3); if (h.ball <= 0) h.roll = 0;
      if (i) { const bk = 0.55 + i * 0.42; h.tx = m.x - Math.sin(m.r) * bk; h.tz = m.z - Math.cos(m.r) * bk; }
      else { h.t -= dt; if (h.t < 0) { h.t = 2 + Math.random() * 4; const a = Math.random() * 6.28, L = 1.5 + Math.random() * 3; h.tx = h.x + Math.cos(a) * L; h.tz = h.z + Math.sin(a) * L; } }
      const dx = h.tx - h.x, dz = h.tz - h.z, L = Math.hypot(dx, dz);
      if (L > (i ? 0.25 : 0.1) && h.ball <= 0) {
        sp = i ? Math.min(1.6, 0.5 + L) : 0.6; const nx = h.x + dx / L * sp * dt, nz = h.z + dz / L * sp * dt, y = grassAt(nx, nz);
        let tr = Math.atan2(dx, dz) - h.r; tr = Math.atan2(Math.sin(tr), Math.cos(tr)); h.r += tr * Math.min(1, dt * 5);
        if (y >= 0 && Math.abs(y - h.y) < 1.6) { h.x = nx; h.z = nz; h.y += (y - h.y) * Math.min(1, dt * 8); } else { h.t = 0; sp = 0; h.tx = h.x; h.tz = h.z; }
      }
      h.walk += ((sp > 0 ? 1 : 0) - h.walk) * Math.min(1, dt * 8);
    }
    tmp.position.set(h.x, h.y, h.z); tmp.rotation.set(0, h.r, 0); tmp.scale.setScalar(h.s * h.pop); tmp.updateMatrix(); hog.setMatrixAt(i, tmp.matrix);
    const A = hogA.array, j = i * 4; A[j] = h.walk; A[j + 1] = h.ball; A[j + 2] = h.roll; A[j + 3] = i ? 0 : 1;
  }

  const fwd = new THREE.Vector3();
  const inView = (o, x, y, z, r) => { const c = o.cam.position, dx = x - c.x, dy = y - c.y, dz = z - c.z, f = dx * fwd.x + dy * fwd.y + dz * fwd.z; return f > -r && Math.hypot(dx, dy, dz) < r + 1 + Math.max(0, f) * 2.6; }; // 화면 밖이면 그리지 않기
  C.update = function (dt, o) {
    if (!car) return;
    o.cam.getWorldDirection(fwd);
    uTime.value = o.time; uNight.value = o.night;
    const w = W(), me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind ? 1 : 0;
    if (modeKey !== w.mode) { modeKey = w.mode; carReg.clear(); carKey = boatKey = ''; cars = []; sl.on = false; for (const b of boats) b.on = false; for (const h of hogs) h.on = false; }
    if (moonTex) moonTex.offset.x = (o.time * 0.8) % 1 < 0.5 ? 0 : 0.5;

    // 🎠 회전목마 (왕국·창조, 도시 보기에서도 보여요)
    if (peace) {
      const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8);
      if (k !== carKey) { carKey = k; scanCar(me.x, me.z); }
      carT -= dt; if (carT <= 0) { carT = 1.5; for (const c of cars) if (carOk(Math.floor(c.p.x), Math.floor(c.p.z)) !== c.p.y) { carReg.delete(c.k); carKey = ''; } } // 그 자리에 무언가 지었으면 다른 자리로
    }
    car.visible = peace && cars.some(c => inView(o, c.p.x, c.p.y + 2.5, c.p.z, 4));
    if (car.visible) car.count = cars.length > 1 && inView(o, cars[1].p.x, cars[1].p.y + 2.5, cars[1].p.z, 4) ? 2 : 1;
    if (car.visible) car.material.color.setScalar(Math.max(0.42, lit));

    // 🌈 구름 무지개 미끄럼틀 (세 세계 모두, 비 올 땐 쉬어요)
    slide.visible = walk && !rain;
    if (slide.visible) {
      if (!sl.on || Math.hypot(sl.cx - me.x, sl.cz - me.z) > 90) { sl.on = true; sl.cx = me.x; sl.cz = me.z; const f = (me.yaw || 0) - 0.15; sl.a = Math.atan2(-Math.cos(f), -Math.sin(f)); if (G.Festival && G.Festival._wh) G.Festival._wh.a = sl.a + 1.1; } // 고래 비행선은 옆에서 시작 (가리지 않게)
      sl.cx += (me.x - sl.cx) * Math.min(1, dt * 0.05); sl.cz += (me.z - sl.cz) * Math.min(1, dt * 0.05); sl.a += dt * 0.004;
      slide.position.set(sl.cx + Math.cos(sl.a) * 62, 30 + Math.sin(o.time * 0.35) * 0.8, sl.cz + Math.sin(sl.a) * 62);
      slide.rotation.y = Math.atan2(-Math.cos(sl.a), -Math.sin(sl.a));
      slide.scale.setScalar(1.45);
      slide.material.color.setScalar(Math.max(0.5, lit));
    }

    // ⛵ 종이배 (왕국·창조)
    const bOn = walk && peace;
    if (bOn) {
      const k = Math.round(me.x / 6) + ',' + Math.round(me.z / 6); if (k !== boatKey) { boatKey = k; scanWater(me.x, me.z); boatT = 0; }
      boatT -= dt; if (boatT <= 0) { boatT = 1.5; boats.forEach((b, i) => { if (b.on && Math.hypot(b.x - me.x, b.z - me.z) > 32) { b.on = false; hide(boat, i); } if (!b.on && i < waters.length / 12) putBoat(b, me); }); }
      let any = false; for (let i = 0; i < NBT; i++) if (boats[i].on) { tickBoat(boats[i], i, dt, o); any = true; }
      boat.visible = any && boats.some(b => b.on && inView(o, b.x, w.SEA + 1, b.z, 1.5)); if (any) { boat.instanceMatrix.needsUpdate = true; boat.material.color.setScalar(Math.max(0.5, lit)); }
    } else boat.visible = false;

    // 🦔 고슴도치 가족 (왕국·창조, 저녁·밤에도 꼬물꼬물)
    const hOn = walk && peace;
    if (hOn) { hogT -= dt; if (hogT <= 0) { hogT = 3; if (!hogs[0].on || Math.hypot(hogs[0].x - me.x, hogs[0].z - me.z) > 28) if (!putHogs(me)) hogs[0].on = false; } }
    const hgOn = hOn && hogs[0].on; hog.visible = hgOn && inView(o, hogs[0].x, hogs[0].y, hogs[0].z, 5);
    if (hgOn) { for (let i = 0; i < NHG; i++) if (hogs[i].on) tickHog(hogs[i], i, dt, o); else hide(hog, i); hog.instanceMatrix.needsUpdate = true; hogA.needsUpdate = true; hog.material.color.setScalar(Math.max(0.45, lit)); }
  };
  C.kit = { uTime, uNight, hash, merge, mtx, bx, sph, cyl, tris, place, scaleM, hide, animLambert, isWaterTop, grassAt, buddy, RB, inView }; // skyrail.js·dragon.js 가 같이 써요
  C._hideAll = () => { for (const m of [car, slide, boat, hog]) if (m) m.visible = false; };
  C._dbg = () => ({ cars: cars.map(c => [c.p.x, c.p.y, c.p.z]), boats: boats.filter(b => b.on).map(b => [+b.x.toFixed(1), +b.z.toFixed(1)]), hogs: hogs.map(h => [+h.x.toFixed(1), h.y, +h.z.toFixed(1), +h.ball.toFixed(1)]), slide: slide ? slide.position.toArray().map(v => +v.toFixed(1)) : 0 });
  C._sl = sl; C._h = hogs;
})(window.G);
