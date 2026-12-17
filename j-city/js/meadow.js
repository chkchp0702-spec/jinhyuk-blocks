// J-City — 밤하늘 소원 풍등 · 풀밭 사슴 가족(풀 뜯다 고개 들기, 다가가면 껑충 도망) · 하늘 높이 독수리 빙빙(+땅 위 그림자, 가끔 휙 내려왔다 올라감) · 비 그친 뒤·아침 풀밭 달팽이 · 얕은 물 무지갯빛 물고기 떼(한꺼번에 방향 바꾸며 반짝)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 풍등 1 + 빛무리 1 · 사슴 1 · 독수리 1 + 그림자 1 · 달팽이 1 · 물고기 떼 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Md = G.Meadow = {};
  const NL = 26, ND = 8, NE = 2, NS = 10, NF = 32;
  const uTime = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let lan, lanG, glow, glowPos, deer, deerG, eag, eagG, esh, snail, snG, fish, fishU;
  const lans = [], deers = [], eags = [], snails = [], fishes = [];
  const fams = [{ on: false }, { on: false }];
  let famKey = '', famT = 0, lanFill = 0, school = { on: false, x: 0, z: 0, h: 0, t: 0, flash: 0, sp: 1.4 }, schoolT = 0;
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  function merge(parts, extras) { // extras: ['aHead', ...] → 각 부품의 p.a[이름]
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni), ex = {};
    for (const e of extras || []) ex[e] = new Float32Array(nv);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c); for (let i = 0; i < n; i++) { clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b; for (const e in ex) ex[e][ov + i] = (p.a && p.a[e]) || 0; }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    for (const e in ex) g.setAttribute(e, new THREE.BufferAttribute(ex[e], 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  }
  const bx = (w, h, d, x, y, z, c, a, rx, ry, rz) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1)); return { g: new THREE.BoxGeometry(w, h, d), m, c, a }; };
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  const iAttr = (g, name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute(name, a); return a.array; };
  const HSV = `vec3 hsv(float h){ vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0/3.0, 1.0/3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); return mix(vec3(1.0), k, 0.92); }\n`;
  function ground(x, z) { // 걸을 수 있는 풀·흙·모래 위 높이 (아니면 -1)
    const w = W(), B = w.B, xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
    const g = w.topSolid(xi, zi), t = w.get(xi, g, zi);
    if (t !== B.GRASS && t !== B.DIRT && t !== B.SAND && t !== B.FARM) return -1;
    if (w.get(xi, g + 1, zi) || w.get(xi, g + 2, zi)) return -1;
    return g + 1;
  }

  Md.init = function (scene) {
    // ---------- 🏮 소원 풍등 (한지 몸통이 안에서 불빛으로 은은히 빛나요) ----------
    const lp = [
      bx(0.5, 0.56, 0.5, 0, 0.36, 0, 0xffffff, { aGlow: 1 }), bx(0.44, 0.1, 0.44, 0, 0.69, 0, 0xffffff, { aGlow: 0.8 }), bx(0.3, 0.06, 0.3, 0, 0.76, 0, 0xffffff, { aGlow: 0.6 }),
      bx(0.52, 0.035, 0.52, 0, 0.5, 0, 0xffe2a0, { aGlow: 0.3 }), bx(0.52, 0.035, 0.52, 0, 0.24, 0, 0xffe2a0, { aGlow: 0.3 }), // 살대
      bx(0.36, 0.04, 0.36, 0, 0.06, 0, 0x7a4520), bx(0.11, 0.15, 0.11, 0, 0.12, 0, 0xfff6c0, { aGlow: 2 }) // 아래 테·작은 불꽃
    ];
    lanG = merge(lp, ['aGlow']);
    const lph = iAttr(lanG, 'iPh', NL);
    const lm = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    lm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aGlow, iPh;\n' + sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        float fl = 0.85 + 0.15 * sin(uTime * 9.0 + iPh * 7.0) * sin(uTime * 5.3 + iPh);
        if (aGlow > 1.5) vColor.xyz = vec3(1.0, 0.95, 0.7) * (1.1 + 0.3 * sin(uTime * 14.0 + iPh));
        else if (aGlow > 0.0) vColor.xyz = mix(vColor.xyz * 0.6, vColor.xyz * 1.25, aGlow) * fl + vec3(0.15, 0.08, 0.0) * aGlow;`);
    };
    lan = new THREE.InstancedMesh(lanG, lm, NL);
    const LC = [0xffa040, 0xff7050, 0xffc850, 0xff8aa0, 0xffb060, 0xff6a6a];
    for (let i = 0; i < NL; i++) { lan.setColorAt(i, col.setHex(LC[i % LC.length])); lph[i] = Math.random() * 6; lans.push({ on: false, x: 0, y: 0, z: 0, y0: 0, sp: 1, ph: lph[i], r: 0 }); hide(lan, i); }
    lan.frustumCulled = false; lan.visible = false; scene.add(lan);
    // 빛무리 (점 하나씩, 멀어도 보이게)
    const gg = new THREE.BufferGeometry(); glowPos = new Float32Array(NL * 3); const gc = new Float32Array(NL * 3);
    for (let i = 0; i < NL; i++) { col.setHex(LC[i % LC.length]); gc[i * 3] = col.r; gc[i * 3 + 1] = col.g; gc[i * 3 + 2] = col.b; glowPos[i * 3 + 1] = -200; }
    gg.setAttribute('position', new THREE.BufferAttribute(glowPos, 3)); gg.setAttribute('aC', new THREE.BufferAttribute(gc, 3));
    const PR = Math.min(window.devicePixelRatio || 1, 1.5);
    glow = new THREE.Points(gg, new THREE.ShaderMaterial({
      uniforms: { uOp: { value: 0 }, uPR: { value: PR }, uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `attribute vec3 aC; uniform float uPR, uTime; varying vec3 vC;
        void main(){ vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(380.0 / -mv.z, 6.0, 110.0) * uPR * (0.92 + 0.08 * sin(uTime * 6.0 + position.x)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uOp; varying vec3 vC;
        void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 2.2) * uOp; if (a < 0.01) discard; gl_FragColor = vec4(mix(vC, vec3(1.0, 0.9, 0.6), 0.3) * a * 0.75, 1.0); }`
    }));
    glow.frustumCulled = false; glow.visible = false; glow.renderOrder = 8; scene.add(glow);

    // ---------- 🦌 사슴 (+z 앞 · 아빠는 뿔, 아기는 하얀 점박이) ----------
    const B1 = 0xb0743c, B2 = 0x8a5628, CR = 0xf4e6cc, DK = 0x2a1a10;
    const H = { aPart: 1 };
    const dp = [
      bx(0.46, 0.46, 1.0, 0, 0.98, 0, B1), bx(0.4, 0.2, 0.9, 0, 0.82, 0, CR), // 몸·하얀 배
      bx(0.14, 0.14, 0.12, 0, 1.12, -0.52, 0xffffff, { aPart: 4 }), // 하얀 꼬리
      // 다리 (앞왼·뒤오 = +1, 앞오·뒤왼 = -1)
      bx(0.12, 0.72, 0.12, -0.15, 0.4, 0.38, B2, { aLeg: 1 }), bx(0.12, 0.72, 0.12, 0.15, 0.4, 0.38, B2, { aLeg: -1 }),
      bx(0.12, 0.72, 0.12, -0.15, 0.4, -0.38, B2, { aLeg: -1 }), bx(0.12, 0.72, 0.12, 0.15, 0.4, -0.38, B2, { aLeg: 1 }),
      bx(0.13, 0.08, 0.13, -0.15, 0.04, 0.38, DK, { aLeg: 1 }), bx(0.13, 0.08, 0.13, 0.15, 0.04, 0.38, DK, { aLeg: -1 }),
      bx(0.13, 0.08, 0.13, -0.15, 0.04, -0.38, DK, { aLeg: -1 }), bx(0.13, 0.08, 0.13, 0.15, 0.04, -0.38, DK, { aLeg: 1 }),
      // 목·머리
      bx(0.2, 0.56, 0.22, 0, 1.36, 0.46, B1, H, -0.45), bx(0.14, 0.4, 0.06, 0, 1.3, 0.56, CR, H, -0.45),
      bx(0.26, 0.26, 0.4, 0, 1.64, 0.7, B1, H), bx(0.18, 0.16, 0.16, 0, 1.58, 0.94, 0x9a6232, H), bx(0.1, 0.07, 0.04, 0, 1.6, 1.025, DK, H), // 머리·주둥이·코
      bx(0.05, 0.07, 0.04, -0.13, 1.7, 0.8, DK, H), bx(0.05, 0.07, 0.04, 0.13, 1.7, 0.8, DK, H), // 눈
      bx(0.025, 0.03, 0.02, -0.14, 1.72, 0.815, 0xffffff, H), bx(0.025, 0.03, 0.02, 0.14, 1.72, 0.815, 0xffffff, H), // 눈 반짝
      bx(0.2, 0.08, 0.06, -0.21, 1.78, 0.6, B1, H, 0, 0.3, 0.5), bx(0.2, 0.08, 0.06, 0.21, 1.78, 0.6, B1, H, 0, -0.3, -0.5), // 귀
      bx(0.12, 0.05, 0.035, -0.21, 1.78, 0.625, 0xf0b8a8, H, 0, 0.3, 0.5), bx(0.12, 0.05, 0.035, 0.21, 1.78, 0.625, 0xf0b8a8, H, 0, -0.3, -0.5)
    ];
    const AN = { aPart: 2 }, AC = 0xe8d4a8;
    for (const s of [-1, 1]) { // 뿔 (아빠만)
      dp.push(bx(0.05, 0.36, 0.05, s * 0.1, 1.92, 0.62, AC, AN, 0, 0, -s * 0.35), bx(0.05, 0.3, 0.05, s * 0.2, 2.16, 0.6, AC, AN, -0.2, 0, -s * 0.1));
      dp.push(bx(0.05, 0.2, 0.05, s * 0.26, 2.0, 0.72, AC, AN, 0.7, 0, -s * 0.5), bx(0.05, 0.2, 0.05, s * 0.14, 2.28, 0.68, AC, AN, 0.5, 0, s * 0.3), bx(0.05, 0.18, 0.05, s * 0.27, 2.3, 0.52, AC, AN, -0.6, 0, -s * 0.3));
    }
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) dp.push(bx(0.02, 0.06, 0.07, s * 0.235, 1.0 + hash(k, s, 1) * 0.16, -0.36 + k * 0.12, 0xfff8ec, { aPart: 3 })); // 아기 점박이
    for (let k = 0; k < 4; k++) dp.push(bx(0.07, 0.02, 0.07, -0.12 + (k % 2) * 0.22, 1.215, -0.3 + k * 0.2, 0xfff8ec, { aPart: 3 }));
    deerG = merge(dp, ['aLeg', 'aPart']);
    const dA = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4); deerG.setAttribute('iA', dA); // 고개 숙임·두리번·걸음·걸음 크기
    deerG.userData = { kind: iAttr(deerG, 'iKind', ND), a: dA.array };
    const dm = new THREE.MeshLambertMaterial({ vertexColors: true });
    dm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aLeg, aPart, iKind; attribute vec4 iA;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float iGraze = iA.x, iLook = iA.y, iWalk = iA.z, iWA = iA.w;
        if (abs(aPart - 2.0) < 0.5 && iKind > 0.5) transformed *= 0.0; // 뿔은 아빠만
        if (abs(aPart - 3.0) < 0.5 && iKind < 1.5) transformed *= 0.0; // 점박이는 아기만
        if (aPart > 0.5 && aPart < 2.5) { // 목 뿌리에서 고개 숙이기·두리번
          vec3 q = transformed - vec3(0.0, 1.18, 0.4);
          float b = iLook, cb = cos(b), sb = sin(b); q.xz = vec2(q.x * cb + q.z * sb, -q.x * sb + q.z * cb);
          float a = iGraze * 1.15 + iGraze * sin(uTime * 7.0 + iWalk) * 0.05, ca = cos(a), sa = sin(a);
          q.yz = vec2(q.y * ca - q.z * sa, q.y * sa + q.z * ca);
          transformed = q + vec3(0.0, 1.18, 0.4);
        }
        if (aLeg != 0.0) transformed.z += (0.76 - position.y) * aLeg * sin(iWalk) * 0.55 * iWA;
        if (aPart > 3.5) transformed.y += sin(uTime * 11.0 + iWalk) * 0.03;`);
    };
    deer = new THREE.InstancedMesh(deerG, dm, ND);
    for (let i = 0; i < ND; i++) { deerG.userData.kind[i] = (i % 4) === 0 ? 0 : (i % 4) === 1 ? 1 : 2; deers.push({ on: false, x: 0, y: 0, z: 0, r: 0, st: 0, t: 0, g: 0, gT: 1, lk: 0, wp: Math.random() * 6, wa: 0, ph: Math.random() * 6, fam: i < 4 ? 0 : 1, hop: 0 }); hide(deer, i); }
    deer.frustumCulled = false; deer.visible = false; scene.add(deer);

    // ---------- 🦅 독수리 (+z 앞, 하얀 머리·노란 부리, 넓은 날개 끝 깃털) ----------
    const EB = 0x5a3a22, ED = 0x3a2414;
    const ep = [
      bx(0.36, 0.3, 1.0, 0, 0, 0, EB), bx(0.3, 0.3, 0.34, 0, 0.06, 0.62, 0xffffff), bx(0.12, 0.1, 0.16, 0, 0.02, 0.86, 0xffc020), bx(0.08, 0.06, 0.06, 0, -0.04, 0.95, 0xffc020),
      bx(0.05, 0.05, 0.03, -0.14, 0.12, 0.7, 0x222222), bx(0.05, 0.05, 0.03, 0.14, 0.12, 0.7, 0x222222),
      bx(0.5, 0.06, 0.4, 0, 0.02, -0.68, 0xffffff), bx(0.12, 0.1, 0.12, -0.1, -0.2, 0.0, 0xffc020), bx(0.12, 0.1, 0.12, 0.1, -0.2, 0.0, 0xffc020)
    ];
    for (const s of [-1, 1]) {
      ep.push(bx(1.1, 0.06, 0.6, s * 0.72, 0.04, 0.02, EB), bx(0.9, 0.05, 0.48, s * 1.7, 0.04, -0.02, ED));
      for (let k = 0; k < 4; k++) ep.push(bx(0.32, 0.04, 0.1, s * (2.24 + k * 0.03), 0.04, 0.16 - k * 0.12, ED, null, 0, s * (0.1 - k * 0.14), 0));
    }
    eagG = merge(ep);
    const eflap = iAttr(eagG, 'iFlap', NE);
    const em = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
    em.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float iFlap;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float ax = abs(position.x);
        if (ax > 0.2) { float k = ax - 0.2; transformed.y += k * (0.12 + iFlap * sin(uTime * 7.0 + instanceMatrix[3].x) * 0.55) + k * k * 0.04; }`);
    };
    eag = new THREE.InstancedMesh(eagG, em, NE);
    for (let i = 0; i < NE; i++) { eags.push({ a: i * Math.PI, rad: 15 + i * 5, h: 22 + i * 6, sp: (i ? -1 : 1) * 0.22, x: 0, y: 0, z: 0, sw: 0, swT: 20 + i * 25, fl: 0, flT: 3, cx: 0, cz: 0 }); hide(eag, i); eflap[i] = 0; }
    eag.frustumCulled = false; eag.visible = false; scene.add(eag);
    const shT = canvasTex(128, 64, (x, w, h) => { // 날개 편 새 모양 그림자
      x.filter = 'blur(3px)'; x.fillStyle = '#000';
      x.beginPath(); x.moveTo(64, 14); x.quadraticCurveTo(40, 22, 6, 30); x.lineTo(30, 36); x.quadraticCurveTo(50, 34, 58, 40); x.lineTo(56, 56); x.lineTo(72, 56); x.lineTo(70, 40);
      x.quadraticCurveTo(78, 34, 98, 36); x.lineTo(122, 30); x.quadraticCurveTo(88, 22, 64, 14); x.fill();
      x.beginPath(); x.ellipse(64, 12, 5, 6, 0, 0, 6.3); x.fill();
    });
    const sg = new THREE.PlaneGeometry(1, 0.5); sg.rotateX(-Math.PI / 2); sg.rotateY(Math.PI); // 그림 위쪽 = +z(머리)
    esh = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ map: shT, color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), NE);
    for (let i = 0; i < NE; i++) hide(esh, i);
    esh.frustumCulled = false; esh.visible = false; esh.renderOrder = 3; scene.add(esh);

    // ---------- 🐌 달팽이 (+z 앞, 껍데기 색이 저마다 달라요 · 소용돌이 무늬) ----------
    const SB = 0xd6c79c, S1 = { aShell: 1 };
    const npp = [
      bx(0.16, 0.07, 0.46, 0, 0.035, 0, SB, { aBody: 1 }), bx(0.12, 0.15, 0.12, 0, 0.1, 0.2, SB, { aBody: 1 }),
      bx(0.025, 0.15, 0.025, -0.04, 0.24, 0.23, SB, { aEye: 1 }, -0.25, 0, 0.25), bx(0.025, 0.15, 0.025, 0.04, 0.24, 0.23, SB, { aEye: -1 }, -0.25, 0, -0.25),
      bx(0.045, 0.045, 0.045, -0.06, 0.31, 0.25, 0x222222, { aEye: 1 }), bx(0.045, 0.045, 0.045, 0.06, 0.31, 0.25, 0x222222, { aEye: -1 }),
      bx(0.03, 0.02, 0.02, 0, 0.12, 0.265, 0xd08080), // 웃는 입
      bx(0.2, 0.26, 0.28, 0, 0.2, -0.05, 0xffffff, S1), bx(0.16, 0.06, 0.24, 0, 0.345, -0.05, 0xffffff, S1)
    ];
    for (const s of [-1, 1]) { // 소용돌이 (바깥 → 안쪽, 밝고 어둡게 번갈아)
      npp.push(bx(0.02, 0.2, 0.22, s * 0.1, 0.2, -0.05, 0xb0b0b0, S1), bx(0.02, 0.14, 0.15, s * 0.11, 0.205, -0.04, 0xffffff, S1), bx(0.02, 0.08, 0.09, s * 0.12, 0.21, -0.03, 0x9a9a9a, S1), bx(0.02, 0.035, 0.04, s * 0.13, 0.215, -0.02, 0xffffff, S1));
    }
    snG = merge(npp, ['aShell', 'aBody', 'aEye']);
    const sph = iAttr(snG, 'iPh', NS);
    const snm = new THREE.MeshLambertMaterial({ vertexColors: true });
    snm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aShell, aBody, aEye, iPh;\n' + sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        vColor.xyz = color.xyz;
        #ifdef USE_INSTANCING_COLOR
          vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, aShell);
        #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
        float cr = sin(uTime * 2.2 + iPh);
        if (aBody > 0.5) transformed.z *= 1.0 + cr * 0.1;
        if (aShell > 0.5) transformed.z += cr * 0.015;
        if (aEye != 0.0) { float k = max(0.0, position.y - 0.16); transformed.x += sin(uTime * 3.0 + iPh + aEye) * k * 0.5; transformed.z += cr * 0.03 + cos(uTime * 2.4 + iPh * 2.0) * k * 0.3; }`);
    };
    snail = new THREE.InstancedMesh(snG, snm, NS);
    const SC = [0xff9a5a, 0xff7aa8, 0x8ac8ff, 0xffd24a, 0xb08aff, 0x7ad88a, 0xffb07a];
    for (let i = 0; i < NS; i++) { snail.setColorAt(i, col.setHex(SC[i % SC.length])); sph[i] = Math.random() * 6; snails.push({ on: false, x: 0, y: 0, z: 0, r: 0, tr: 0, t: 0, s: 0 }); hide(snail, i); }
    snail.frustumCulled = false; snail.visible = false; scene.add(snail);

    // ---------- 🐟 무지갯빛 물고기 떼 ----------
    const fp = [
      bx(0.07, 0.12, 0.28, 0, 0, 0, 0xffffff), bx(0.05, 0.08, 0.08, 0, 0, 0.16, 0xffffff), bx(0.02, 0.06, 0.1, 0, 0.08, 0, 0xffffff, { aFin: 0.5 }),
      bx(0.02, 0.15, 0.1, 0, 0, -0.18, 0xffffff, { aFin: 1 }),
      bx(0.075, 0.03, 0.03, 0, 0.025, 0.12, 0x111111, { aEye: 1 })
    ];
    const fg = merge(fp, ['aFin', 'aEye']);
    const fhue = iAttr(fg, 'iHue', NF);
    fishU = { uFlash: { value: 0 }, uL: { value: 1 } };
    const fm = new THREE.MeshLambertMaterial({ vertexColors: true });
    fm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uFlash = fishU.uFlash;
      sh.vertexShader = 'uniform float uTime, uFlash; attribute float aFin, aEye, iHue; varying float vSh;\n' + HSV + sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        float hh = iHue + uTime * 0.06 + position.z * 0.8;
        vColor.xyz = aEye > 0.5 ? vec3(0.05) : hsv(hh) * (0.85 + 0.15 * step(0.0, position.y));
        vSh = (1.0 - aEye) * (0.5 + uFlash * (0.6 + 0.4 * sin(iHue * 40.0)));`).replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = uTime * 14.0 + iHue * 30.0;
        transformed.x += sin(ph - position.z * 6.0) * 0.06 * (0.3 + max(0.0, -position.z) * 4.0);`);
      sh.fragmentShader = 'varying float vSh;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive + vColor.rgb * vSh;');
    };
    fish = new THREE.InstancedMesh(fg, fm, NF);
    for (let i = 0; i < NF; i++) {
      fhue[i] = i / NF + Math.random() * 0.05;
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random());
      fishes.push({ ox: Math.cos(a) * rr * 1.5, oz: Math.sin(a) * rr * 2.2 - 0.3, oy: (Math.random() - 0.5) * 0.3, h: 0, k: 2.5 + Math.random() * 3.5, ph: Math.random() * 6 });
      hide(fish, i);
    }
    fish.frustumCulled = false; fish.visible = false; scene.add(fish);
  };

  // ---------- 사슴 가족 자리 찾기 (나무 둘레 풀밭, 나에게서 9~24칸) ----------
  function placeFamily(f, cx, cz, other) {
    const w = W();
    for (let tries = 0; tries < 60; tries++) {
      const a = Math.random() * 6.28, d = 9 + Math.random() * 15, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (other && other.on && Math.hypot(x - other.x, z - other.z) < 10) continue;
      const g = ground(x, z); if (g < 0 || g < w.SEA + 1) continue;
      let ok = 0; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]]) { const h = ground(x + dx, z + dz); if (h >= 0 && Math.abs(h - g) <= 1) ok++; }
      if (ok < 5) continue;
      f.on = true; f.x = x; f.z = z; f.y = g; return true;
    }
    f.on = false; return false;
  }
  function tickDeer(d, i, dt, o) {
    const f = fams[d.fam], U = deerG.userData;
    if (!f.on) { d.on = false; return hide(deer, i); }
    const kid = U.kind[i] > 1.5, sc = kid ? 0.58 : U.kind[i] < 0.5 ? 1.08 : 0.95;
    if (!d.on) { d.on = true; const a = Math.random() * 6.28, r = 0.8 + Math.random() * 1.8; d.x = f.x + Math.cos(a) * r; d.z = f.z + Math.sin(a) * r; d.y = ground(d.x, d.z); if (d.y < 0) { d.x = f.x; d.z = f.z; d.y = f.y; } d.r = Math.random() * 6.28; d.st = 0; d.t = Math.random() * 3; d.g = 1; }
    const dme = Math.hypot(d.x - o.me.x, d.z - o.me.z);
    if (d.st !== 3 && (dme < 4.5 || (dme < 8 && o.me.run))) { // 껑충껑충 도망!
      for (let j = 0; j < ND; j++) { const e = deers[j]; if (e.on && e.fam === d.fam && e.st !== 3) { e.st = 3; e.t = 2.4 + Math.random() * 0.6 + (j === i ? 0 : Math.random() * 0.3); e.r = Math.atan2(e.x - o.me.x, e.z - o.me.z) + (Math.random() - 0.5) * 0.5; } }
    }
    let sp = 0;
    d.t -= dt;
    if (d.st === 0) { // 풀 뜯기
      d.gT = 1; if (d.t <= 0) { d.st = 1; d.t = 1.5 + Math.random() * 2.5; d.lkT = (Math.random() - 0.5) * 1.4; }
    } else if (d.st === 1) { // 고개 들고 두리번
      d.gT = 0; d.lk += ((Math.sin(o.time * 0.9 + d.ph) * 0.6 + d.lkT) - d.lk) * Math.min(1, dt * 2);
      if (d.t <= 0) { if (Math.random() < 0.55) { d.st = 2; d.t = 1 + Math.random() * 2; const tx = f.x + (Math.random() - 0.5) * 4 - d.x, tz = f.z + (Math.random() - 0.5) * 4 - d.z; d.r = Math.atan2(tx, tz); } else { d.st = 0; d.t = 3 + Math.random() * 4; } }
    } else if (d.st === 2) { // 사뿐사뿐 걷기
      d.gT = 0.15; sp = 0.9; if (d.t <= 0) { d.st = 0; d.t = 3 + Math.random() * 4; }
    } else { // 도망
      d.gT = 0; sp = 4.2; if (d.t <= 0) { d.st = 1; d.t = 2 + Math.random() * 2; f.x = d.x; f.z = d.z; f.y = d.y; }
    }
    d.lk *= d.st === 1 ? 1 : Math.max(0, 1 - dt * 3);
    d.g += (d.gT - d.g) * Math.min(1, dt * (d.st === 3 ? 8 : 2.5));
    if (sp) {
      const nx = d.x + Math.sin(d.r) * sp * dt, nz = d.z + Math.cos(d.r) * sp * dt, g = ground(nx, nz);
      if (g >= 0 && Math.abs(g - d.y) <= 1.01) { d.x = nx; d.z = nz; d.y += (g - d.y) * Math.min(1, dt * 10); }
      else { d.r += (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random()); if (d.st === 2) { d.st = 0; d.t = 2; } }
      d.wp += dt * (d.st === 3 ? 13 : 7); d.wa = Math.min(1, d.wa + dt * 4);
    } else d.wa = Math.max(0, d.wa - dt * 4);
    const hop = d.st === 3 ? Math.abs(Math.sin(d.wp * 0.5)) * 0.45 * sc : 0;
    U.a[i * 4] = d.g; U.a[i * 4 + 1] = d.lk; U.a[i * 4 + 2] = d.wp; U.a[i * 4 + 3] = d.st === 3 ? 0.35 : d.wa;
    tmp.position.set(d.x, d.y + hop, d.z); tmp.rotation.set(d.st === 3 ? -Math.cos(d.wp * 0.5) * 0.15 : 0, d.r, 0, 'YXZ'); tmp.scale.setScalar(sc); tmp.updateMatrix(); deer.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 물고기 떼 자리 (얕은 물, 나와 3~20칸) ----------
  function isWater(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return false; return w.get(xi, w.SEA, zi) === w.B.WATER && w.topSolid(xi, zi) <= w.SEA - 1; }
  function placeSchool(cx, cz) {
    let best = null, bd = 1e9;
    for (let tries = 0; tries < 80; tries++) {
      const a = Math.random() * 6.28, d = 3 + Math.random() * 17, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (!isWater(x, z)) continue;
      let ok = 0; for (const [dx, dz] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [2, 2], [-2, -2], [2, -2], [-2, 2]]) if (isWater(x + dx, z + dz)) ok++;
      if (ok < 7) continue;
      if (d < bd) { bd = d; best = [x, z]; }
    }
    if (!best) { school.on = false; return; }
    school.on = true; school.x = best[0]; school.z = best[1]; school.h = Math.random() * 6.28; school.t = 2; for (const f of fishes) f.h = school.h;
  }

  Md.update = function (dt, o) {
    if (!lan) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind ? 1 : 0, peace = w.mode !== 'war';
    const me = o.me, cx = o.cityView ? o.cam.position.x : me.x, cz = o.cityView ? o.cam.position.z : me.z;

    // 🏮 소원 풍등 (왕국·창조 맑은 밤)
    const lOn = peace && o.night > 0.4 && !rain;
    lanFill = lOn ? Math.min(1, lanFill + dt * 0.5) : Math.max(0, lanFill - dt * 0.6);
    lan.visible = glow.visible = lanFill > 0.01;
    if (lan.visible) {
      for (let i = 0; i < NL; i++) {
        const l = lans[i];
        if (!l.on) {
          if (!lOn) { hide(lan, i); glowPos[i * 3 + 1] = -200; continue; }
          const a = Math.random() * 6.28, d = 6 + Math.random() * 30, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
          const xi = Math.max(1, Math.min(w.SX - 2, Math.floor(x))), zi = Math.max(1, Math.min(w.SZ - 2, Math.floor(z)));
          l.on = true; l.x = x; l.z = z; l.y0 = Math.max(w.topSolid(xi, zi), w.SEA) + 1.5; l.sp = 0.7 + Math.random() * 0.6; l.ph = Math.random() * 6;
          l.y = l.y0 + (Md._first ? 0 : Math.random() * 40); // 밤이 되자마자 하늘 가득
          l.s = 0.9 + Math.random() * 0.5;
        }
        l.y += l.sp * dt; const hgt = l.y - l.y0;
        if (hgt > 70 || Math.hypot(l.x - cx, l.z - cz) > 60) { l.on = false; hide(lan, i); glowPos[i * 3 + 1] = -200; continue; }
        const px = l.x + Math.sin(o.time * 0.5 + l.ph) * 0.8 + hgt * 0.06, pz = l.z + Math.cos(o.time * 0.4 + l.ph) * 0.6;
        const k = Math.min(1, hgt / 2) * Math.min(1, (70 - hgt) / 8) * lanFill;
        tmp.position.set(px, l.y, pz); tmp.rotation.set(Math.sin(o.time * 0.8 + l.ph) * 0.08, o.time * 0.2 + l.ph, Math.cos(o.time * 0.7 + l.ph) * 0.08); tmp.scale.setScalar(l.s * 2.0 * Math.max(0.0001, k)); tmp.updateMatrix(); lan.setMatrixAt(i, tmp.matrix);
        glowPos[i * 3] = px; glowPos[i * 3 + 1] = l.y + 0.7 * l.s * 2 * k; glowPos[i * 3 + 2] = pz;
      }
      Md._first = true;
      lan.instanceMatrix.needsUpdate = true; glow.geometry.attributes.position.needsUpdate = true; glow.material.uniforms.uOp.value = lanFill * Math.min(1, (o.night - 0.3) / 0.3);
    } else { for (const l of lans) l.on = false; Md._first = false; }

    // 🦌 사슴 가족 (왕국·창조, 걸을 때, 낮~저녁)
    const dOn = walk && peace && o.L > 0.3 && o.night < 0.7;
    deer.visible = dOn;
    if (dOn) {
      famT -= dt;
      for (let k = 0; k < 2; k++) { const f = fams[k]; if ((!f.on || Math.hypot(f.x - me.x, f.z - me.z) > 40) && famT <= 0) { placeFamily(f, me.x, me.z, fams[1 - k]); for (const d of deers) if (d.fam === k) d.on = false; } }
      if (famT <= 0) famT = 3;
      for (let i = 0; i < ND; i++) tickDeer(deers[i], i, dt, o);
      deer.instanceMatrix.needsUpdate = true; deerG.attributes.iA.needsUpdate = true;
      deer.material.color.setScalar(lit);
    } else { for (const f of fams) f.on = false; for (const d of deers) d.on = false; }

    // 🦅 독수리 (맑은 낮, 세 세계 모두)
    const eOn = o.L > 0.5 && !rain;
    eag.visible = esh.visible = eOn;
    if (eOn) {
      const fl = eagG.attributes.iFlap.array;
      for (let i = 0; i < NE; i++) {
        const e = eags[i];
        if (!e.cx || Math.hypot(e.cx - me.x, e.cz - me.z) > 30) { const yaw = me.yaw || 0; e.cx = me.x - Math.sin(yaw) * 12 + (i ? 8 : -6); e.cz = me.z - Math.cos(yaw) * 12; }
        e.a += e.sp * dt * (1 + e.sw * 0.8);
        e.swT -= dt; if (e.swT <= 0 && !e.sw) { e.sw = 0.0001; } // 휙 내려오기
        if (e.sw) { e.sw += dt / 6; if (e.sw >= 1) { e.sw = 0; e.swT = 35 + Math.random() * 30; } }
        const dip = e.sw ? Math.sin(e.sw * Math.PI) : 0;
        const ox = e.x, oz = e.z, rad = e.rad - dip * 6;
        e.x = e.cx + Math.cos(e.a) * rad; e.z = e.cz + Math.sin(e.a) * rad;
        const xi = Math.max(1, Math.min(w.SX - 2, Math.floor(e.x))), zi = Math.max(1, Math.min(w.SZ - 2, Math.floor(e.z)));
        const gy = Math.max(w.topSolid(xi, zi), w.SEA) + 1;
        const base = Math.max(gy, w.SEA + 2) + e.h - dip * (e.h - 7);
        e.y = e.y ? e.y + (base + Math.sin(o.time * 0.5 + i) * 1.2 - e.y) * Math.min(1, dt * 1.5) : base;
        e.flT -= dt; if (e.flT <= 0) { e.fl = e.fl > 0.5 ? 0 : 1; e.flT = e.fl ? 1.2 + Math.random() : 4 + Math.random() * 5; }
        fl[i] += ((e.sw && e.sw > 0.5 ? 1 : e.fl) - fl[i]) * Math.min(1, dt * 3);
        const r = Math.atan2(e.x - ox, e.z - oz), bank = e.sp > 0 ? 0.35 : -0.35;
        tmp.position.set(e.x, e.y, e.z); tmp.rotation.set(dip * 0.3 * (e.sw < 0.5 ? 1 : -1), r, bank, 'YXZ'); tmp.scale.setScalar(2.0); tmp.updateMatrix(); eag.setMatrixAt(i, tmp.matrix);
        const hgt = e.y - gy, ss = 2.0 * 4.6 * (1 + hgt * 0.012);
        tmp.position.set(e.x, gy + 0.04, e.z); tmp.rotation.set(0, r, 0); tmp.scale.set(ss, 1, ss); tmp.updateMatrix(); esh.setMatrixAt(i, tmp.matrix);
      }
      eag.instanceMatrix.needsUpdate = true; esh.instanceMatrix.needsUpdate = true; eagG.attributes.iFlap.needsUpdate = true;
      eag.material.color.setScalar(Math.max(0.5, lit)); esh.material.opacity = 0.32 * Math.min(1, (o.L - 0.5) / 0.2) * (1 - (G.Weather ? G.Weather.dark || 0 : 0));
    }

    // 🐌 달팽이 (비 오는 중·비 그친 뒤, 왕국 아침에도 · 걸을 때)
    const wet = G.Pals && G.Pals._dbg ? G.Pals._dbg().wet : 0;
    const C = G.City, morn = C && w.mode === 'kingdom' && (C.t < 60 || C.t > 305) ? 0.6 : 0;
    const sv = walk && peace ? Math.max(wet, morn, Md._snail || 0) : 0;
    snail.visible = sv > 0.03;
    if (snail.visible) {
      for (let i = 0; i < NS; i++) {
        const s = snails[i];
        if (s.on && Math.hypot(s.x - me.x, s.z - me.z) > 18) s.on = false;
        if (!s.on) {
          const a = Math.random() * 6.28, d = 2.5 + Math.random() * 9, x = Math.floor(me.x + Math.cos(a) * d) + 0.5, z = Math.floor(me.z + Math.sin(a) * d) + 0.5, g = ground(x, z);
          if (g < 0 || w.get(Math.floor(x), g - 1, Math.floor(z)) !== w.B.GRASS) { hide(snail, i); continue; }
          s.on = true; s.x = x + (Math.random() - 0.5) * 0.6; s.z = z + (Math.random() - 0.5) * 0.6; s.y = g; s.r = Math.random() * 6.28; s.tr = 0; s.t = 2 + Math.random() * 3; s.s = 0;
        }
        s.t -= dt; if (s.t <= 0) { s.tr = (Math.random() - 0.5) * 0.6; s.t = 2 + Math.random() * 4; }
        s.r += s.tr * dt; s.s = Math.min(1, s.s + dt * 0.8);
        const v = 0.09 * (1 + Math.sin(o.time * 2.2 + i) * 0.5), nx = s.x + Math.sin(s.r) * v * dt, nz = s.z + Math.cos(s.r) * v * dt, g = ground(nx, nz);
        if (g === s.y) { s.x = nx; s.z = nz; } else s.r += 1.5 * dt * 4;
        tmp.position.set(s.x, s.y, s.z); tmp.rotation.set(0, s.r, 0); tmp.scale.setScalar(1.7 * s.s * Math.min(1, sv * 3)); tmp.updateMatrix(); snail.setMatrixAt(i, tmp.matrix);
      }
      snail.instanceMatrix.needsUpdate = true; snail.material.color.setScalar(lit);
    } else for (const s of snails) s.on = false;

    // 🐟 무지갯빛 물고기 떼 (왕국·창조 얕은 물, 걸을 때)
    const fOn = walk && peace;
    if (fOn) {
      schoolT -= dt;
      if ((!school.on || Math.hypot(school.x - me.x, school.z - me.z) > 32) && schoolT <= 0) { placeSchool(me.x, me.z); schoolT = 4; }
    } else school.on = false;
    fish.visible = fOn && school.on;
    if (fish.visible) {
      school.t -= dt;
      const ax = school.x + Math.sin(school.h) * 2.6, az = school.z + Math.cos(school.h) * 2.6;
      if (school.t <= 0 || !isWater(ax, az)) { // 다 같이 휙!
        const blocked = !isWater(ax, az);
        school.h += blocked ? Math.PI * (0.7 + Math.random() * 0.6) : (Math.random() < 0.5 ? -1 : 1) * (1.0 + Math.random() * 1.6);
        school.t = 2 + Math.random() * 3; school.flash = 1; school.sp = 1.6 + Math.random() * 1.2;
      }
      school.flash = Math.max(0, school.flash - dt * 1.4);
      const nx = school.x + Math.sin(school.h) * school.sp * dt, nz = school.z + Math.cos(school.h) * school.sp * dt;
      if (isWater(nx, nz)) { school.x = nx; school.z = nz; }
      const y0 = w.SEA + 0.6;
      for (let i = 0; i < NF; i++) {
        const f = fishes[i];
        let dh = school.h - f.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); f.h += dh * Math.min(1, dt * f.k);
        const c = Math.cos(f.h), s = Math.sin(f.h);
        const wx = f.ox + Math.sin(o.time * 1.3 + f.ph) * 0.15, wz = f.oz + Math.cos(o.time * 1.1 + f.ph) * 0.15;
        const px = school.x + wx * c + wz * s, pz = school.z - wx * s + wz * c;
        tmp.position.set(px, y0 + f.oy + Math.sin(o.time * 2 + f.ph) * 0.04, pz); tmp.rotation.set(0, f.h + dh * 0.4, 0); tmp.scale.setScalar(1.5); tmp.updateMatrix(); fish.setMatrixAt(i, tmp.matrix);
      }
      fish.instanceMatrix.needsUpdate = true; fishU.uFlash.value = school.flash; fish.material.color.setScalar(Math.max(0.35, lit));
    }
  };
  Md._fam = (k, x, z) => { const f = fams[k]; f.on = true; f.x = x; f.z = z; f.y = ground(x, z); for (const d of deers) if (d.fam === k) d.on = false; famT = 99; };
  Md._dbg = () => ({ lan: lans.filter(l => l.on).length, fill: +lanFill.toFixed(2), fams: fams.map(f => f.on ? [Math.round(f.x), Math.round(f.z)] : 0), deer: deers.filter(d => d.on).map(d => d.st), snails: snails.filter(s => s.on).length, sn: snails.filter(s => s.on).map(s => [+s.x.toFixed(1), s.y, +s.z.toFixed(1)]), school: school.on ? [+school.x.toFixed(1), +school.z.toFixed(1)] : 0, eag: eags.map(e => [Math.round(e.x), Math.round(e.y), Math.round(e.z)]) });
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Md.spots = () => { const a = []; if (deer && deer.visible) for (const d of deers) if (d.on) a.push(['deer', d.x, d.z]); if (eag && eag.visible) for (const e of eags) a.push(['eagle', e.x, e.z]); return a; };
})(window.G);
