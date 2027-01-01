// J-City — 모양 만들기 도구 상자 (탈것 ride.js · 모험 quest.js · 전쟁 war.js · 알 놀이 dino.js 가 같이 써요) + 달 그림(떡방아 찧는 달 토끼)
// 1/1: 회전목마·무지개 미끄럼틀·종이배·고슴도치 장식은 없앴어요 (아이들이 놓은 것만 남기기 — 속도). 도구와 달 그림만 남아 있어요.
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

  const fwd = new THREE.Vector3();
  const inView = (o, x, y, z, r) => { const c = o.cam.position, dx = x - c.x, dy = y - c.y, dz = z - c.z, f = dx * fwd.x + dy * fwd.y + dz * fwd.z; return f > -r && Math.hypot(dx, dy, dz) < r + 1 + Math.max(0, f) * 2.6; }; // 화면 밖이면 그리지 않기
  C.init = function () { };
  C.update = function (dt, o) { o.cam.getWorldDirection(fwd); uTime.value = o.time; uNight.value = o.night || 0; };
  C.kit = { uTime, uNight, hash, merge, mtx, bx, sph, cyl, tris, place, scaleM, hide, animLambert, isWaterTop, grassAt, buddy, RB, inView }; // skyrail.js·dragon.js 가 같이 써요
})(window.G);
