// J-City — 분수 광장 비둘기 떼(다가가면 푸드덕) · 얕은 물 바닥 산호·불가사리·조개(밤엔 산호가 은은히 빛) · 낮 하늘 비행기+하얀 비행운 / 현수막 경비행기 · 밤하늘 별자리 선 잇기(곰·물고기·강아지·W)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 비둘기 1 · 바다 바닥 1 · 비행기 1~2 + 비행운/현수막 1 · 별자리 선 1 · 별 1 · 이름 1 (없거나 안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Wn = G.Wonder = {};
  const NPIG = 16, NSEA = 90;
  const uTime = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
  let pig, pigG, sea, seaU, jet, prop, trail, trailU, banner, bannerU, planeGrp, cLine, cLineU, cStar, cName;
  const pigs = [], plazas = [], beds = [];
  let plazaKey = '', seaKey = '', scanT = 0, planeT = 18, conP = 0;
  const pl = { on: false, kind: 0, x: 0, y: 0, z: 0, dx: 1, dz: 0, t: 0, dur: 30, sp: 14 };
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  function merge(parts, extra) {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni), ex = new Float32Array(nv);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c); for (let i = 0; i < n; i++) { clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b; ex[ov + i] = p.k || 0; }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    if (extra) g.setAttribute(extra, new THREE.BufferAttribute(ex, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  }
  const bx = (w, h, d, x, y, z, c, ry, rx, rz, k) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1)); return { g: new THREE.BoxGeometry(w, h, d), m, c, k }; };
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };

  // ---------- 별자리 (x 오른쪽, y 위, 단위 ≈ 1.3도) ----------
  const CONS = [
    { n: '큰곰자리 북두칠성', az: 0.3, el: 24, p: [[0, 0], [4, 1], [7, 0.5], [10, -0.5], [11, -4], [15, -4.5], [15.5, -0.8]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    { n: '물고기자리', az: 1.9, el: 22, p: [[0, 0], [4, 2.6], [9, 2.2], [12, 0], [9, -2.2], [4, -2.6], [15, 3], [15, -3], [2.6, 0.7]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 3]] },
    { n: '강아지자리', az: 3.5, el: 23, p: [[0, 4], [1.6, 6], [3, 4.4], [3, 3], [9, 3], [3, -0.5], [9, -0.5], [11, 5.5], [1.2, 3]], e: [[8, 0], [0, 1], [1, 2], [2, 3], [3, 8], [3, 4], [3, 5], [4, 6], [4, 7]] },
    { n: '카시오페이아', az: 5.0, el: 27, p: [[0, 0], [3, -3.2], [6, -0.6], [9, -3.8], [12, 0]], e: [[0, 1], [1, 2], [2, 3], [3, 4]] }
  ];
  const R_SKY = 150, DEG = Math.PI / 180, SC = 2.6;
  function skyDir(c, x, y, out) { // 별자리 안 점 → 하늘 위 방향
    const xs = x - c.cx, ys = y - c.cy, az = c.az + xs * SC * DEG, el = (c.el + ys * SC) * DEG;
    return out.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(R_SKY);
  }

  Wn.init = function (scene) {
    // ---------- 🐦 비둘기 (+z 앞, 날개는 접었다 폈다 · 머리 콕콕) ----------
    const pp = [
      bx(0.2, 0.18, 0.32, 0, 0.17, 0, 0x9aa0ac), bx(0.18, 0.08, 0.26, 0, 0.27, 0.0, 0xa6acb8), // 몸·등
      bx(0.15, 0.13, 0.12, 0, 0.27, 0.13, 0x5f8f86), // 반짝 목(초록·보라)
      bx(0.13, 0.13, 0.13, 0, 0.36, 0.19, 0x8a909c), bx(0.04, 0.035, 0.07, 0, 0.345, 0.28, 0xe0b080), // 머리·부리
      bx(0.03, 0.03, 0.02, -0.066, 0.37, 0.22, 0xff8a30), bx(0.03, 0.03, 0.02, 0.066, 0.37, 0.22, 0xff8a30), // 주황 눈
      bx(0.15, 0.04, 0.16, 0, 0.2, -0.22, 0x5a5f6a, 0, 0.25), // 꼬리
      bx(0.025, 0.1, 0.025, -0.05, 0.05, 0.02, 0xe07a8a), bx(0.025, 0.1, 0.025, 0.05, 0.05, 0.02, 0xe07a8a), // 분홍 다리
      bx(0.25, 0.025, 0.22, -0.235, 0.24, -0.01, 0xb2b8c4), bx(0.25, 0.025, 0.22, 0.235, 0.24, -0.01, 0xb2b8c4), // 날개
      bx(0.08, 0.03, 0.04, -0.3, 0.245, -0.05, 0x3e424c), bx(0.08, 0.03, 0.04, 0.3, 0.245, -0.05, 0x3e424c) // 날개 끝 검은 줄
    ];
    pigG = merge(pp);
    pigG.setAttribute('aFlap', new THREE.InstancedBufferAttribute(new Float32Array(NPIG), 1));
    pigG.setAttribute('aPeck', new THREE.InstancedBufferAttribute(new Float32Array(NPIG), 1));
    const pm = new THREE.MeshLambertMaterial({ vertexColors: true });
    pm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aFlap, aPeck;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float ax = abs(position.x), wing = step(0.115, ax), sx = sign(position.x);
        float ph = instanceMatrix[3].x * 2.3 + instanceMatrix[3].z * 1.7;
        // 땅에선 날개를 몸에 붙이고, 날 땐 활짝 펴서 파닥
        transformed.x = mix(transformed.x, sx * (0.1 + (ax - 0.11) * 0.12), wing * (1.0 - aFlap));
        transformed.y += wing * (1.0 - aFlap) * (0.01 - (ax - 0.11) * 0.05);
        transformed.y += wing * aFlap * sin(uTime * 26.0 + ph) * (ax - 0.1) * 2.6;
        float head = step(0.125, position.z) * step(0.21, position.y);
        transformed.y -= head * aPeck * 0.15; transformed.z += head * aPeck * 0.05;`);
    };
    pig = new THREE.InstancedMesh(pigG, pm, NPIG);
    const PC = [0xffffff, 0xf1ece4, 0xd8dbe4, 0xffffff, 0xe6ddd2, 0xcfd2da];
    for (let i = 0; i < NPIG; i++) { pig.setColorAt(i, col.setHex(PC[i % PC.length])); pigs.push({ on: false, st: 0, x: 0, y: 0, z: 0, r: 0, t: 0, pk: 0, home: 0, ang: 0, fy: 0, tx: 0, tz: 0, ty: 0, ph: Math.random() * 6 }); hide(pig, i); }
    pig.count = NPIG; pig.frustumCulled = false; pig.visible = false; scene.add(pig);

    // ---------- 🪸 얕은 물 바닥: 가지 산호(0) · 부채 산호(1) · 불가사리(2) · 조개(3) ----------
    const sp = [];
    // 가지 산호
    sp.push(bx(0.09, 0.42, 0.09, 0, 0.21, 0, 0xffffff, 0, 0, 0, 0));
    sp.push(bx(0.07, 0.3, 0.07, -0.1, 0.3, 0, 0xffffff, 0, 0, 0.5, 0), bx(0.07, 0.26, 0.07, 0.1, 0.34, 0.02, 0xffffff, 0, 0, -0.55, 0), bx(0.07, 0.24, 0.07, 0.0, 0.32, -0.1, 0xffffff, 0, 0.55, 0, 0), bx(0.06, 0.2, 0.06, 0.02, 0.36, 0.1, 0xffffff, 0, -0.6, 0, 0));
    for (const [x, y, z] of [[-0.2, 0.44, 0], [0.19, 0.46, 0.02], [0, 0.43, -0.2], [0.03, 0.44, 0.19], [0, 0.45, 0]]) sp.push(bx(0.085, 0.085, 0.085, x, y, z, 0xffffff, 0.6, 0, 0, 0));
    // 부채 산호 (둥근 판 + 구멍 무늬 느낌의 줄)
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; sp.push(bx(0.05, 0.5, 0.04, Math.sin(a) * 0.14, 0.24, 0, 0xffffff, 0, 0, -a * 0.9, 1)); }
    sp.push(bx(0.5, 0.05, 0.04, 0, 0.36, 0, 0xffffff, 0, 0, 0, 1), bx(0.38, 0.05, 0.04, 0, 0.47, 0, 0xffffff, 0, 0, 0, 1), bx(0.14, 0.1, 0.14, 0, 0.04, 0, 0xc8b8a0, 0, 0, 0, 1));
    // 불가사리 (팔 다섯 + 점박이)
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; sp.push(bx(0.09, 0.04, 0.26, Math.sin(a) * 0.13, 0.025, Math.cos(a) * 0.13, 0xffffff, a, 0, 0, 2)); sp.push(bx(0.03, 0.02, 0.03, Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, 0xfff0d0, a, 0, 0, 2)); }
    sp.push(bx(0.13, 0.05, 0.13, 0, 0.03, 0, 0xffffff, 0.3, 0, 0, 2));
    // 조개 (부채꼴 줄무늬 + 진주 한 알 살짝)
    for (let k = 0; k < 5; k++) { const a = -0.7 + k * 0.35; sp.push(bx(0.06, 0.05, 0.26, Math.sin(a) * 0.06, 0.04 + (k % 2) * 0.005, Math.cos(a) * 0.06, k % 2 ? 0xffffff : 0xf0e0e8, a, -0.12, 0, 3)); }
    sp.push(bx(0.24, 0.035, 0.06, 0, 0.03, -0.06, 0xffffff, 0, 0, 0, 3), bx(0.06, 0.06, 0.06, 0.0, 0.09, 0.04, 0xfdfdff, 0, 0, 0, 3));
    const sg = merge(sp, 'aKind');
    sg.setAttribute('iKind', new THREE.InstancedBufferAttribute(new Float32Array(NSEA), 1));
    seaU = { uTime, uGlow: { value: 0 } };
    const sm = new THREE.MeshLambertMaterial({ vertexColors: true });
    sm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uGlow = seaU.uGlow;
      sh.vertexShader = 'uniform float uTime; attribute float aKind, iKind; varying float vCor;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (abs(aKind - iKind) > 0.5) transformed *= 0.0; // 이 자리는 다른 모양
        vCor = step(aKind, 1.5);
        float ph = instanceMatrix[3].x * 1.9 + instanceMatrix[3].z * 2.7;
        transformed.x += vCor * sin(uTime * 1.3 + ph) * position.y * 0.18; transformed.z += vCor * cos(uTime * 1.1 + ph) * position.y * 0.12;`);
      sh.fragmentShader = 'uniform float uGlow; varying float vCor;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive + vColor.rgb * vCor * uGlow;');
    };
    sea = new THREE.InstancedMesh(sg, sm, NSEA);
    for (let i = 0; i < NSEA; i++) { hide(sea, i); sea.setColorAt(i, col.setHex(0xffffff)); }
    sea.count = 0; sea.frustumCulled = false; sea.visible = false; scene.add(sea);

    // ---------- ✈️ 비행기 (+z 앞) ----------
    const jp = [
      bx(0.8, 0.8, 6.2, 0, 0, 0, 0xffffff), bx(0.62, 0.62, 0.6, 0, -0.02, 3.35, 0xf2f4f8), bx(0.4, 0.4, 0.3, 0, -0.04, 3.75, 0xe8ecf2), // 몸통·코
      bx(0.66, 0.2, 0.32, 0, 0.18, 3.2, 0x2a4a7a), // 조종석 창
      bx(0.82, 0.12, 6.0, 0, -0.08, 0, 0x2f7de0), // 파란 띠
      bx(7.6, 0.1, 1.5, 0, -0.2, 0.3, 0xf4f6fa), bx(0.5, 0.11, 1.5, -3.6, -0.2, 0.3, 0xff4a4a), bx(0.5, 0.11, 1.5, 3.6, -0.2, 0.3, 0xff4a4a), // 날개·빨간 끝
      bx(0.5, 0.5, 1.2, -1.9, -0.55, 0.6, 0x9aa2b0), bx(0.5, 0.5, 1.2, 1.9, -0.55, 0.6, 0x9aa2b0), bx(0.36, 0.36, 0.06, -1.9, -0.55, 1.22, 0x30343c), bx(0.36, 0.36, 0.06, 1.9, -0.55, 1.22, 0x30343c), // 엔진
      bx(0.12, 1.5, 1.1, 0, 0.95, -2.6, 0xff5a3c), bx(0.13, 0.4, 0.5, 0, 1.25, -2.75, 0xffd040), // 꼬리 날개(별 노랑)
      bx(2.6, 0.1, 0.8, 0, 0.1, -2.8, 0xf4f6fa)
    ];
    for (let k = 0; k < 7; k++) jp.push(bx(0.84, 0.14, 0.18, 0, 0.18, 2.2 - k * 0.6, 0x3a5a8a)); // 창문 줄
    const pmL = () => new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
    jet = new THREE.Mesh(merge(jp), pmL()); jet.frustumCulled = false;
    // 경비행기 (노랑·빨강, 앞 프로펠러가 빙글)
    const pr = [
      bx(0.6, 0.6, 2.6, 0, 0, 0, 0xffd23c), bx(0.5, 0.5, 0.3, 0, 0, 1.4, 0xff5a3c), bx(0.5, 0.3, 0.5, 0, 0.42, 0.45, 0x8fd4ff), // 몸·코·창
      bx(4.2, 0.08, 0.8, 0, 0.28, 0.4, 0xff5a3c), bx(0.08, 0.7, 0.6, 0, 0.5, -1.15, 0xff5a3c), bx(1.5, 0.06, 0.45, 0, 0.1, -1.15, 0xffd23c),
      bx(0.05, 0.4, 0.05, -0.3, -0.45, 0.5, 0x333333), bx(0.05, 0.4, 0.05, 0.3, -0.45, 0.5, 0x333333), bx(0.16, 0.16, 0.08, -0.3, -0.66, 0.5, 0x222222), bx(0.16, 0.16, 0.08, 0.3, -0.66, 0.5, 0x222222),
      bx(0.12, 1.4, 0.05, 0, 0, 1.6, 0x444444), bx(1.4, 0.12, 0.05, 0, 0, 1.6, 0x444444) // 프로펠러
    ];
    const prm = pmL();
    prm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (position.z > 1.57) { float a = uTime * 40.0; float c = cos(a), s = sin(a); transformed.xy = mat2(c, s, -s, c) * transformed.xy; }`);
    };
    prop = new THREE.Mesh(merge(pr), prm); prop.frustumCulled = false;
    // 비행운: 엔진 두 개에서 뒤로 길게 (가로 띠, 멀수록 넓고 옅게)
    const TS = 48, tp = [], tu = [], ts = [], ti = [];
    for (const ex of [-1.9, 1.9]) {
      const o = tp.length / 3;
      for (let i = 0; i <= TS; i++) for (const s of [-1, 1]) { tp.push(ex, -0.55, 0); tu.push(i / TS); ts.push(s); }
      for (let i = 0; i < TS; i++) { const a = o + i * 2; ti.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('aU', new THREE.Float32BufferAttribute(tu, 1)); tg.setAttribute('aS', new THREE.Float32BufferAttribute(ts, 1)); tg.setIndex(ti);
    trailU = { uTime, uLen: { value: 0 }, uA: { value: 1 }, uC: { value: new THREE.Color(1, 1, 1) } };
    trail = new THREE.Mesh(tg, new THREE.ShaderMaterial({
      uniforms: trailU, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute float aU, aS; uniform float uLen, uTime; varying float vU, vS;
        void main(){ vU = aU; vS = aS; vec3 p = position; float d = aU * uLen;
          p.z = -1.4 - d; p.x += aS * (0.22 + aU * 2.4) + sin(d * 0.07 + uTime * 0.3) * aU * 1.2 + sign(position.x) * aU * 1.6; p.y -= aU * 1.5;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uA, uLen; uniform vec3 uC; varying float vU, vS;
        void main(){ float edge = 1.0 - vS * vS; edge = smoothstep(0.0, 0.7, 1.0 - abs(vS));
          float puff = 0.8 + 0.2 * sin(vU * uLen * 0.9) * sin(vU * uLen * 0.37 + 1.0);
          float a = edge * puff * smoothstep(0.0, 0.03, vU) * pow(1.0 - vU, 1.4) * uA * 0.85;
          if (a < 0.01) discard; gl_FragColor = vec4(uC, a); }`
    }));
    trail.frustumCulled = false; trail.renderOrder = 6;
    // 현수막 (경비행기가 끌고 가요)
    const bT = canvasTex(512, 96, (x, w, h) => {
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ff5a5a'; x.fillRect(0, 0, w, 8); x.fillRect(0, h - 8, w, 8);
      x.font = 'bold 52px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = 6; x.strokeStyle = '#ffffff'; x.fillStyle = '#2f6fd6'; x.strokeText('진혁', 128, 52); x.fillText('진혁', 128, 52);
      x.fillStyle = '#ff4f8f'; x.fillText('♥', 256, 52);
      x.fillStyle = '#e0508f'; x.strokeText('진율', 384, 52); x.fillText('진율', 384, 52);
      x.fillStyle = '#ffd23c'; for (const sx of [30, 482]) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 20; x.lineTo(sx + Math.cos(a) * r, 50 + Math.sin(a) * r); } x.fill(); }
    });
    const bg = new THREE.PlaneGeometry(8, 1.5, 24, 1); bg.rotateY(Math.PI / 2); bg.translate(0, 0, -5.6); // 비행기 뒤로 (z -1.6 ~ -9.6)
    bannerU = { map: { value: bT }, uTime, uL: { value: 1 } };
    banner = new THREE.Mesh(bg, new THREE.ShaderMaterial({
      uniforms: bannerU, side: THREE.DoubleSide, fog: false,
      vertexShader: `uniform float uTime; varying vec2 vUv;
        void main(){ vUv = uv; vec3 p = position; float k = clamp((-p.z - 1.6) / 8.0, 0.0, 1.0);
          p.x += sin(uTime * 7.0 - p.z * 1.3) * 0.28 * k; p.y += sin(uTime * 5.0 - p.z * 0.9) * 0.08 * k;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform float uL; varying vec2 vUv;
        void main(){ vec2 uv = vUv; if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
          vec3 c = texture2D(map, uv).rgb; gl_FragColor = vec4(c * uL, 1.0); }`
    }));
    banner.frustumCulled = false;
    planeGrp = new THREE.Group(); planeGrp.add(jet, prop, trail, banner); planeGrp.visible = false; scene.add(planeGrp);

    // ---------- ✨ 별자리: 선(빛나는 띠가 하나씩 그려져요) · 큰 별 · 이름 ----------
    for (const c of CONS) { let mx = -1e9, my = -1e9, nx = 1e9, ny = 1e9; for (const [x, y] of c.p) { mx = Math.max(mx, x); my = Math.max(my, y); nx = Math.min(nx, x); ny = Math.min(ny, y); } c.cx = (mx + nx) / 2; c.cy = (my + ny) / 2; c.h = my - ny; c.ny = ny; }
    const la = [], lb = [], ls = [], lt = [], lk = [], li = [];
    const sp2 = [], sk = [], sd = [];
    CONS.forEach((c, ci) => {
      const d0 = ci * 2.2;
      c.e.forEach(([a, b], j) => {
        skyDir(c, c.p[a][0], c.p[a][1], v1); skyDir(c, c.p[b][0], c.p[b][1], v2);
        const o = la.length / 3;
        for (const [al, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { la.push(v1.x, v1.y, v1.z); lb.push(v2.x, v2.y, v2.z); ls.push(s); lt.push(al); lk.push(d0 + j * 0.55); }
        li.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
      });
      c.p.forEach(([x, y], j) => { skyDir(c, x, y, v1); sp2.push(v1.x, v1.y, v1.z); let dj = 1e9; c.e.forEach(([a, b], q) => { if (a === j) dj = Math.min(dj, d0 + q * 0.55); if (b === j) dj = Math.min(dj, d0 + (q + 1) * 0.55); }); sk.push(dj < 1e9 ? dj : d0); sd.push(Math.random() * 6); });
      c.d1 = d0 + c.e.length * 0.55;
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(la, 3)); lg.setAttribute('aB', new THREE.Float32BufferAttribute(lb, 3));
    lg.setAttribute('aS', new THREE.Float32BufferAttribute(ls, 1)); lg.setAttribute('aT', new THREE.Float32BufferAttribute(lt, 1)); lg.setAttribute('aD', new THREE.Float32BufferAttribute(lk, 1)); lg.setIndex(li);
    cLineU = { uP: { value: 0 }, uOp: { value: 0 }, uTime };
    cLine = new THREE.Mesh(lg, new THREE.ShaderMaterial({
      uniforms: cLineU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute vec3 aB; attribute float aS, aT, aD; uniform float uP; varying float vS, vR;
        void main(){ float r = clamp((uP - aD) / 0.55, 0.0, 1.0); vR = r; vS = aS;
          vec3 A = position, P = mix(A, aB, aT * r); vec3 d = normalize(aB - A), n = normalize(P), s = normalize(cross(d, n));
          P += s * aS * 0.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0); }`,
      fragmentShader: `uniform float uOp, uTime; varying float vS, vR;
        void main(){ if (vR <= 0.0) discard; float k = exp(-vS * vS * 4.0) * 0.8 + exp(-vS * vS * 30.0) * 0.6;
          gl_FragColor = vec4(vec3(0.55, 0.8, 1.0) * k * uOp * (0.8 + 0.2 * sin(uTime * 2.0)), 1.0); }`
    }));
    cLine.frustumCulled = false; cLine.visible = false; cLine.renderOrder = 50; scene.add(cLine);
    const sg2 = new THREE.BufferGeometry();
    sg2.setAttribute('position', new THREE.Float32BufferAttribute(sp2, 3)); sg2.setAttribute('aD', new THREE.Float32BufferAttribute(sk, 1)); sg2.setAttribute('aPh', new THREE.Float32BufferAttribute(sd, 1));
    const PR = Math.min(window.devicePixelRatio || 1, 1.5);
    cStar = new THREE.Points(sg2, new THREE.ShaderMaterial({
      uniforms: { uP: cLineU.uP, uOp: cLineU.uOp, uTime, uPR: { value: PR } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `attribute float aD, aPh; uniform float uP, uTime, uPR; varying float vA;
        void main(){ float r = clamp((uP - aD) / 0.4, 0.0, 1.0); vA = r * (0.75 + 0.25 * sin(uTime * 3.0 + aPh));
          gl_PointSize = (14.0 + 10.0 * (1.0 - r) * step(0.01, r)) * uPR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uOp; varying float vA;
        void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; if (vA <= 0.0) discard;
          float a = pow(max(0.0, 1.0 - r), 2.5) + max(0.0, 1.0 - abs(p.x) * 14.0) * max(0.0, 1.0 - r) * 0.8 + max(0.0, 1.0 - abs(p.y) * 14.0) * max(0.0, 1.0 - r) * 0.8;
          gl_FragColor = vec4(vec3(1.0, 0.95, 0.75) * a * vA * uOp, 1.0); }`
    }));
    cStar.frustumCulled = false; cStar.visible = false; cStar.renderOrder = 50; scene.add(cStar);
    // 이름표 (글자 한 줄씩 한 장에)
    const nT = canvasTex(512, 256, (x) => {
      x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      CONS.forEach((c, i) => { x.shadowColor = 'rgba(120,180,255,0.9)'; x.shadowBlur = 12; x.fillStyle = '#e8f2ff'; x.fillText('⭐ ' + c.n, 256, 32 + i * 64); });
    });
    const np = [], nu = [], nd = [], ni = [];
    CONS.forEach((c, i) => {
      skyDir(c, c.cx, c.ny + c.h + 2.6, v1); // 별자리 위쪽 가운데 (아래는 나무·산에 가려요)
      const n = v1.clone().normalize(), e = n.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = e.clone().cross(n);
      const hw = 40, hh = hw / 8, o = np.length / 3;
      for (const [sx, sy, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [1, 1, 1, 1]]) {
        v2.copy(v1).addScaledVector(e, sx * hw).addScaledVector(u, sy * hh); np.push(v2.x, v2.y, v2.z);
        nu.push(uu, 1 - (i + 1 - vv) / 4); nd.push(c.d1);
      }
      ni.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    });
    const ng = new THREE.BufferGeometry();
    ng.setAttribute('position', new THREE.Float32BufferAttribute(np, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2)); ng.setAttribute('aD', new THREE.Float32BufferAttribute(nd, 1)); ng.setIndex(ni);
    cName = new THREE.Mesh(ng, new THREE.ShaderMaterial({
      uniforms: { map: { value: nT }, uP: cLineU.uP, uOp: cLineU.uOp }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute float aD; uniform float uP; varying vec2 vUv; varying float vA;
        void main(){ vUv = uv; vA = clamp((uP - aD) / 0.8, 0.0, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform float uOp; varying vec2 vUv; varying float vA;
        void main(){ vec4 t = texture2D(map, vUv); float a = t.a * vA * uOp * 0.9; if (a < 0.02) discard; gl_FragColor = vec4(t.rgb, a); }`
    }));
    cName.frustumCulled = false; cName.visible = false; cName.renderOrder = 52; scene.add(cName);
  };

  // ---------- 비둘기 광장 찾기 (분수 광장 바깥 돌바닥) ----------
  function scanPlazas(cx, cz) {
    const w = W(), list = []; plazas.length = 0;
    if (w.mode === 'war') return;
    if (G.City) for (const b of G.City.blds) list.push(b);
    if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
    const c = [];
    for (const b of list) {
      if (b.t !== 'fountain' || b.y == null || Math.abs(b.x - cx) > 34 || Math.abs(b.z - cz) > 34) continue;
      const spots = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        if (!(i === 0 || i === 6 || j === 0 || j === 6) || ((i === 0 || i === 6) && (j === 0 || j === 6))) continue;
        const xi = b.x + i, zi = b.z + j, g = w.topSolid(xi, zi);
        if (Math.abs(g + 1 - b.y) <= 1 && !w.get(xi, g + 1, zi) && !w.get(xi, g + 2, zi)) spots.push({ x: xi + 0.5, y: g + 1, z: zi + 0.5 });
      }
      if (spots.length >= 4) c.push({ x: b.x + 3.5, y: b.y, z: b.z + 3.5, spots, d: (b.x - cx) ** 2 + (b.z - cz) ** 2 });
    }
    c.sort((a, b) => a.d - b.d);
    for (let i = 0; i < Math.min(2, c.length); i++) plazas.push(c[i]);
  }
  function landSpot(p, P) { const s = P.spots[(Math.random() * P.spots.length) | 0]; p.x = s.x + (Math.random() - 0.5) * 0.6; p.z = s.z + (Math.random() - 0.5) * 0.6; p.y = s.y; }
  function tickPig(p, i, dt, o) {
    const P = plazas[p.home];
    if (!P) { p.on = false; return hide(pig, i); }
    if (!p.on) { p.on = true; landSpot(p, P); p.st = 0; p.t = Math.random() * 2; p.r = Math.random() * 6.28; p.pk = 0; }
    const dme = Math.hypot(p.x - o.me.x, p.z - o.me.z);
    let flap = 0, peck = 0;
    if (p.st === 0) { // 땅에서 콕콕·종종
      p.t -= dt;
      if (p.pk > 0) { p.pk -= dt; peck = Math.max(0, Math.sin((0.5 - p.pk) * Math.PI * 4)); }
      if (p.t <= 0) {
        if (Math.random() < 0.5) p.pk = 0.5; // 콕콕
        else { p.r += (Math.random() - 0.5) * 2.4; p.wk = 0.3 + Math.random() * 0.5; }
        p.t = 0.6 + Math.random() * 1.4;
      }
      if (p.wk > 0) { // 종종걸음
        p.wk -= dt; const nx = p.x + Math.sin(p.r) * dt * 0.7, nz = p.z + Math.cos(p.r) * dt * 0.7, w = W();
        const g = w.topSolid(Math.floor(nx), Math.floor(nz));
        if (Math.abs(g + 1 - p.y) < 0.6 && !w.get(Math.floor(nx), g + 1, Math.floor(nz)) && Math.hypot(nx - P.x, nz - P.z) < 5.2) { p.x = nx; p.z = nz; } else { p.r += 2.5; p.wk = 0; }
        peck = Math.abs(Math.sin(o.time * 16 + p.ph)) * 0.25; // 걸을 때 고개 까딱
      }
      if (dme < 2.6 || (dme < 6 && o.me.run)) { // 푸드덕!
        p.st = 1; p.t = 0; p.ang = Math.atan2(p.z - P.z, p.x - P.x); p.fy = p.y; p.ry = 4 + Math.random() * 3; p.rad = 3.5 + Math.random() * 2.5; p.sp = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.4);
        p.dur = 5 + Math.random() * 4;
        for (const q of pigs) if (q.on && q.st === 0 && q.home === p.home && Math.hypot(q.x - p.x, q.z - p.z) < 3.5 && Math.random() < 0.8) { q.t = -Math.random() * 0.3; q.pk = 0; q.wk = 0; q.st = 2; } // 친구들도 같이
        if (G.FX && dme < 14) G.FX.pop(p.x, p.y + 0.3, p.z, 0xe8ecf4, 4, 1.4);
      }
    }
    if (p.st === 2) { p.t += dt; if (p.t >= 0) { p.st = 1; p.t = 0; p.ang = Math.atan2(p.z - P.z, p.x - P.x); p.fy = p.y; p.ry = 4 + Math.random() * 3; p.rad = 3.5 + Math.random() * 2.5; p.sp = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.4); p.dur = 5 + Math.random() * 4; } }
    if (p.st === 1) { // 광장 위를 빙글빙글
      p.t += dt; flap = 1; const up = Math.min(1, p.t / 1.2);
      p.ang += p.sp * dt * 0.9;
      const tx = P.x + Math.cos(p.ang) * p.rad, tz = P.z + Math.sin(p.ang) * p.rad, ty = P.y + p.ry + Math.sin(o.time * 1.5 + p.ph) * 0.4;
      const k = Math.min(1, dt * (1 + up * 2));
      const ox = p.x, oz = p.z; p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.y = p.fy + (ty - p.fy) * (up * up * (3 - 2 * up));
      if (Math.abs(p.x - ox) + Math.abs(p.z - oz) > 1e-4) p.r = Math.atan2(p.x - ox, p.z - oz);
      if (p.t > p.dur && dme > 3.5) { p.st = 3; p.t = 0; const s = P.spots[(Math.random() * P.spots.length) | 0]; p.tx = s.x + (Math.random() - 0.5) * 0.6; p.tz = s.z + (Math.random() - 0.5) * 0.6; p.ty = s.y; p.fx = p.x; p.fz = p.z; p.fy = p.y; }
    }
    if (p.st === 3) { // 사뿐 내려앉기
      p.t += dt / 1.6; const k = Math.min(1, p.t), e = k * k * (3 - 2 * k); flap = 1 - Math.max(0, k - 0.85) / 0.15;
      p.x = p.fx + (p.tx - p.fx) * e; p.z = p.fz + (p.tz - p.fz) * e; p.y = p.fy + (p.ty - p.fy) * (1 - (1 - k) * (1 - k));
      p.r = Math.atan2(p.tx - p.fx, p.tz - p.fz);
      if (k >= 1) { p.st = 0; p.t = 1 + Math.random(); flap = 0; }
      if (dme < 2.2) { p.st = 1; p.t = 0; p.fy = p.y; }
    }
    pigG.attributes.aFlap.array[i] = flap; pigG.attributes.aPeck.array[i] = peck;
    tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(flap ? -0.15 : 0, p.r, 0, 'YXZ'); tmp.scale.setScalar(1.4); tmp.updateMatrix(); pig.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 얕은 물 바닥 깔기 ----------
  const SEAC = [[0xff6f91, 0xff9a5a, 0xffd05a, 0xb07cff, 0x5ad2ff], [0xff5a8a, 0xc070ff, 0xff8a40], [0xff7a3c, 0xffb43c, 0xff5a7a, 0x9a6bff], [0xfff0f4, 0xffd9c4, 0xf4e8ff]];
  function scanSea(cx, cz) {
    const w = W(), R = 22; let n = 0; beds.length = 0;
    const iK = sea.geometry.attributes.iKind.array;
    for (let z = cz - R; z <= cz + R && n < NSEA; z++) for (let x = cx - R; x <= cx + R && n < NSEA; x++) {
      if (x < 1 || z < 1 || x >= w.SX - 1 || z >= w.SZ - 1) continue;
      if (w.get(x, w.SEA, z) !== w.B.WATER) continue;
      const g = w.topSolid(x, z); if (g > w.SEA - 1 || g < w.SEA - 3 || w.get(x, g + 1, z) !== w.B.WATER) continue;
      const h = hash(x, z, 91); if (h > 0.2) continue;
      const kh = hash(x, z, 92), deep = w.SEA - g; // 1 = 아주 얕음
      const k = deep === 1 ? (kh < 0.45 ? 2 : kh < 0.8 ? 3 : 1) : (kh < 0.4 ? 0 : kh < 0.65 ? 1 : kh < 0.85 ? 2 : 3);
      const maxH = deep === 1 ? 0.8 : 1.6, sc = k < 2 ? Math.min(maxH / 0.55, 0.9 + hash(x, z, 93) * 0.8) : 0.9 + hash(x, z, 93) * 0.5;
      tmp.position.set(x + 0.25 + hash(x, z, 94) * 0.5, g + 1, z + 0.25 + hash(x, z, 95) * 0.5); tmp.rotation.set(0, hash(x, z, 96) * 6.28, 0); tmp.scale.setScalar(sc); tmp.updateMatrix();
      sea.setMatrixAt(n, tmp.matrix); iK[n] = k;
      const cs = SEAC[k]; sea.setColorAt(n, col.setHex(cs[(hash(x, z, 97) * cs.length) | 0]));
      n++;
    }
    sea.count = n; sea.instanceMatrix.needsUpdate = true; if (sea.instanceColor) sea.instanceColor.needsUpdate = true; sea.geometry.attributes.iKind.needsUpdate = true;
  }

  // ---------- 비행기 띄우기 ----------
  function launch(o, kind) {
    const cp = o.cam.position, yaw = o.me.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), s = Math.random() < 0.5 ? -1 : 1;
    pl.on = true; pl.kind = kind; pl.dx = Math.cos(yaw) * s; pl.dz = -Math.sin(yaw) * s; pl.t = 0;
    const ahead = kind ? 34 + Math.random() * 10 : 70 + Math.random() * 20, half = kind ? 110 : 210;
    pl.sp = kind ? 9 : 16; pl.dur = (half * 2) / pl.sp;
    pl.x = cp.x + fx * ahead - pl.dx * half; pl.z = cp.z + fz * ahead - pl.dz * half; pl.y = Math.max(cp.y, W().SEA + 8) + (kind ? 15 + Math.random() * 4 : 34 + Math.random() * 6);
    jet.visible = !kind; trail.visible = !kind; prop.visible = !!kind; banner.visible = !!kind;
  }

  Wn.update = function (dt, o) {
    if (!pig) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, mx = Math.floor(o.me.x), mz = Math.floor(o.me.z), lit = Math.min(1, o.L + 0.2), dk = w.dirty ? w.dirty.size : 0;
    const rain = G.Weather && G.Weather.kind ? 1 : 0;
    const mv = (s) => Math.round(o.me.x / s) + ',' + Math.round(o.me.z / s) + w.mode + dk;
    scanT -= dt;

    // 🐦 비둘기 (왕국·창조 분수 광장, 걸을 때 · 밤엔 쉬어요)
    const pOn = walk && w.mode !== 'war' && o.L > 0.45;
    if (pOn) { const k = mv(6) + (G.City ? G.City.blds.length : 0); if (k !== plazaKey || scanT <= 0) { plazaKey = k; scanPlazas(mx, mz); for (const p of pigs) if (p.on && !plazas[p.home]) p.on = false; } } else plazaKey = '';
    if (scanT <= 0) scanT = 4;
    pig.visible = pOn && plazas.length > 0;
    if (pig.visible) {
      for (let i = 0; i < NPIG; i++) { const p = pigs[i]; p.home = i < NPIG / 2 ? 0 : (plazas[1] ? 1 : 0); if (i >= NPIG / 2 && !plazas[1] && i >= NPIG * 0.75) { p.on = false; hide(pig, i); continue; } tickPig(p, i, dt, o); }
      pig.instanceMatrix.needsUpdate = true; pigG.attributes.aFlap.needsUpdate = true; pigG.attributes.aPeck.needsUpdate = true; pig.material.color.setScalar(lit);
    } else for (const p of pigs) p.on = false;

    // 🪸 얕은 물 바닥 (왕국·창조, 걸을 때)
    const sOn = walk && w.mode !== 'war';
    if (sOn) { const k = mv(6); if (k !== seaKey) { seaKey = k; scanSea(mx, mz); } } else seaKey = '';
    sea.visible = sOn && sea.count > 0;
    if (sea.visible) { sea.material.color.setScalar(lit); seaU.uGlow.value = o.night * 0.55; }

    // ✈️ 비행기 (낮·맑을 때, 30~70초마다 · 가끔은 현수막 경비행기)
    if (!pl.on) {
      planeT -= dt;
      if ((planeT <= 0 && o.L > 0.65 && !rain && walk) || Wn._force != null) { launch(o, Wn._force != null ? Wn._force : (Math.random() < 0.35 ? 1 : 0)); Wn._force = null; }
      if (planeT <= 0 && !pl.on) planeT = 5;
    }
    planeGrp.visible = pl.on;
    if (pl.on) {
      pl.t += dt; pl.x += pl.dx * pl.sp * dt; pl.z += pl.dz * pl.sp * dt;
      const fade = Math.min(1, pl.t / 2, (pl.dur - pl.t) / 3);
      planeGrp.position.set(pl.x, pl.y + Math.sin(pl.t * 0.6) * 0.6, pl.z); planeGrp.rotation.set(0, Math.atan2(pl.dx, pl.dz), Math.sin(pl.t * 0.4) * 0.05);
      planeGrp.scale.setScalar(pl.kind ? 2.4 : 2.6);
      const L = Math.max(0.35, lit);
      jet.material.color.setScalar(L); prop.material.color.setScalar(L); bannerU.uL.value = L;
      if (!pl.kind) { trailU.uLen.value = Math.min(150, pl.t * pl.sp * 0.8); trailU.uA.value = Math.max(0, fade) * (1 - (G.Weather ? G.Weather.dark || 0 : 0) * 0.7); trailU.uC.value.setScalar(Math.min(1, lit + 0.15)); }
      if (pl.t >= pl.dur) { pl.on = false; planeT = 30 + Math.random() * 40; }
    }

    // ✨ 별자리 (왕국 맑은 밤 · 하나씩 선이 이어져요)
    const night = w.mode === 'kingdom' && o.night > 0.35 && !rain;
    if (night) conP += dt * 0.45; else conP = Math.max(0, conP - dt * 2) * (o.night > 0.05 ? 1 : 0);
    const cOp = Math.min(1, (o.night - 0.35) / 0.3) * (night ? 1 : 0);
    cLine.visible = cStar.visible = cName.visible = night && conP > 0 && cOp > 0.01;
    if (cLine.visible) {
      cLineU.uP.value = Wn._conP != null ? Wn._conP : conP; cLineU.uOp.value = cOp;
      for (const m of [cLine, cStar, cName]) m.position.copy(o.cam.position);
    }
  };
  Wn._dbg = () => ({ plazas: plazas.length, pigs: pigs.filter(p => p.on).length, fly: pigs.filter(p => p.st === 1).length, sea: sea.count, plane: pl.on ? [pl.kind, +pl.t.toFixed(1)] : 0, con: +conP.toFixed(2) });
  Wn._pos = () => ({ plaza: plazas[0] ? { x: plazas[0].x, y: plazas[0].y, z: plazas[0].z } : null, pl: pl.on ? { x: pl.x, y: pl.y, z: pl.z } : null });
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Wn.spots = () => { const a = []; if (pig && pig.visible) for (const p of pigs) if (p.on) a.push(['pigeon', p.x, p.z]); return a; };
})(window.G);
