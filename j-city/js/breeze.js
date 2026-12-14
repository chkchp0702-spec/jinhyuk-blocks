// J-City — 집 뒤 빨랫줄(알록달록 빨래 펄럭) · 밤하늘 오로라 커튼 · 분수·우물 비눗방울(둥실 떠다니다 톡) · 물가 잠자리·소금쟁이(동그란 물결) · 개구리 합창 음표
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 빨랫줄 1 · 빨래 1 · 오로라 1 · 비눗방울 1 · 잠자리 1 · 소금쟁이 1 · 물결 1 · 음표 1 (없거나 안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Bz = G.Breeze = {};
  const NLINE = 8, NCL = NLINE * 5, NBUB = 48, NDF = 7, NST = 8, NRING = 24, NNOTE = 30;
  const uTime = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let line, cloth, clG, aur, aurU, bub, bubGeo, dfly, strd, ring, note, noteGeo;
  const lines = [], bubs = [], dfs = [], sts = [], rings = [], notes = [], srcs = [], shore = [];
  let lineKey = '', shoreKey = '', srcT = 0, rngI = 0, bubAcc = 0, prevCro = [];
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  function merge(parts) {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c); for (let i = 0; i < n; i++) { clr[(ov + i) * 3] = col.r; clr[(ov + i) * 3 + 1] = col.g; clr[(ov + i) * 3 + 2] = col.b; }
      for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov;
      ov += n; oi += I.length; g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  }
  const bx = (w, h, d, x, y, z, c, ry, rx, rz) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1)); return { g: new THREE.BoxGeometry(w, h, d), m, c }; };
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  function isWaterTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  const uH = () => (window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.5)) / 2;

  Bz.init = function (scene) {
    // ---------- 👕 빨랫줄: 기둥 두 개 + 처진 줄 (x 방향으로 길게) ----------
    const lp = [bx(0.1, 2.05, 0.1, -2.3, 1.02, 0, 0x8a5a30), bx(0.1, 2.05, 0.1, 2.3, 1.02, 0, 0x8a5a30), bx(0.12, 0.08, 0.36, -2.3, 2.0, 0, 0x6e4422), bx(0.12, 0.08, 0.36, 2.3, 2.0, 0, 0x6e4422)];
    for (let i = 0; i < 10; i++) { // 가운데가 살짝 처진 줄
      const x0 = -2.3 + i * 0.46, x1 = x0 + 0.46, y0 = 1.95 - 0.2 * (1 - (x0 / 2.3) ** 2), y1 = 1.95 - 0.2 * (1 - (x1 / 2.3) ** 2);
      lp.push(bx(0.47, 0.022, 0.022, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0xf4ead2, 0, 0, Math.atan2(y1 - y0, 0.46)));
    }
    line = new THREE.InstancedMesh(merge(lp), new THREE.MeshLambertMaterial({ vertexColors: true }), NLINE);
    line.count = 0; line.frustumCulled = false; line.visible = false; scene.add(line);
    // 빨래 무늬 4가지: 티셔츠 · 바지 · 줄무늬 수건 · 원피스 (하양 바탕 × 빨래 색)
    const cT = canvasTex(256, 64, (x) => {
      const peg = (px) => { x.fillStyle = '#5a4030'; x.fillRect(px - 2, 0, 5, 9); };
      // 티셔츠
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(14, 4); x.lineTo(24, 2); x.quadraticCurveTo(32, 9, 40, 2); x.lineTo(50, 4); x.lineTo(62, 18); x.lineTo(52, 25); x.lineTo(48, 20); x.lineTo(48, 62); x.lineTo(16, 62); x.lineTo(16, 20); x.lineTo(12, 25); x.lineTo(2, 18); x.closePath(); x.fill();
      x.fillStyle = 'rgb(215,215,215)'; for (let y = 30; y < 60; y += 9) x.fillRect(16, y, 32, 4);
      x.fillStyle = 'rgb(250,240,120)'; x.beginPath(); x.moveTo(32, 30); for (let k = 1; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; x.lineTo(32 + Math.cos(a) * r, 34 + 4 + Math.sin(a) * r - 4); } x.fill(); // 별
      peg(18); peg(46);
      // 바지
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(74, 3); x.lineTo(118, 3); x.lineTo(120, 62); x.lineTo(102, 62); x.lineTo(96, 22); x.lineTo(90, 62); x.lineTo(72, 62); x.closePath(); x.fill();
      x.fillStyle = 'rgb(200,200,200)'; x.fillRect(74, 3, 44, 7); x.fillRect(80, 16, 8, 2); x.fillRect(104, 16, 8, 2);
      peg(78); peg(114);
      // 줄무늬 수건
      x.fillStyle = '#fff'; x.fillRect(138, 3, 44, 56);
      x.fillStyle = 'rgb(190,190,190)'; x.fillRect(138, 40, 44, 5); x.fillRect(138, 48, 44, 3);
      x.fillStyle = '#fff'; for (let k = 0; k < 11; k++) x.fillRect(139 + k * 4, 59, 2, 4);
      peg(142); peg(178);
      // 원피스
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(212, 3); x.lineTo(236, 3); x.lineTo(238, 22); x.lineTo(252, 62); x.lineTo(196, 62); x.lineTo(210, 22); x.closePath(); x.fill();
      x.fillStyle = 'rgb(235,235,235)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(210 + k * 6 + (k % 2) * 3, 38 + (k % 3) * 8, 2.6, 0, 6.3); x.fill(); }
      x.fillStyle = 'rgb(205,205,205)'; x.fillRect(208, 22, 32, 4);
      peg(214); peg(234);
    });
    cT.magFilter = THREE.LinearFilter;
    clG = new THREE.PlaneGeometry(1, 1, 1, 4); clG.translate(0, -0.5, 0);
    clG.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(NCL * 3), 3));
    clG.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(NCL), 1));
    cloth = new THREE.InstancedMesh(clG, new THREE.ShaderMaterial({
      uniforms: { map: { value: cT }, uTime, uL: { value: 1 }, uWind: { value: 1 } }, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 aCol; attribute float aS; uniform float uTime, uWind; varying vec2 vUv; varying vec3 vC; varying float vS, vSh;
        void main(){ vUv = uv; vC = aCol; vS = aS; vec3 p = position; float amt = -p.y, ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 0.9;
          float fl = sin(uTime * 3.6 + ph + p.x * 2.6) * 0.09 + (0.12 + 0.06 * sin(uTime * 0.8 + ph)) * uWind;
          p.z += fl * amt * 1.2; p.x += sin(uTime * 2.2 + ph) * 0.03 * amt; vSh = 0.86 + 0.14 * cos(uTime * 3.6 + ph + p.x * 2.6);
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform float uL; varying vec2 vUv; varying vec3 vC; varying float vS, vSh;
        void main(){ vec4 t = texture2D(map, vec2((vS + vUv.x) * 0.25, vUv.y)); if (t.a < 0.5) discard;
          gl_FragColor = vec4(t.rgb * vC * vSh * uL, 1.0); }`
    }), NCL);
    cloth.count = 0; cloth.frustumCulled = false; cloth.visible = false; scene.add(cloth);

    // ---------- 🌌 오로라 커튼: 하늘 둘레를 감싸는 띠 1장 (꼭짓점에서 물결) ----------
    const SEG = 180, ap = [], aa = [], av = [], ai = [];
    for (let i = 0; i <= SEG; i++) for (let j = 0; j < 2; j++) { ap.push(0, 0, 0); aa.push(i / SEG); av.push(j); }
    for (let i = 0; i < SEG; i++) { const v = i * 2; ai.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3)); ag.setAttribute('aA', new THREE.Float32BufferAttribute(aa, 1)); ag.setAttribute('aV', new THREE.Float32BufferAttribute(av, 1)); ag.setIndex(ai);
    aurU = { uTime, uI: { value: 0 } };
    aur = new THREE.Mesh(ag, new THREE.ShaderMaterial({
      uniforms: aurU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `attribute float aA, aV; uniform float uTime; varying float vA, vV;
        void main(){ float a = aA * 6.2832; vA = a; vV = aV;
          float r = 190.0 + 20.0 * sin(a * 4.0 + uTime * 0.12) + 9.0 * sin(a * 11.0 - uTime * 0.21);
          float y = mix(58.0 + 7.0 * sin(a * 6.0 + uTime * 0.17) + 4.0 * sin(a * 15.0 - uTime * 0.3), 138.0 + 10.0 * sin(a * 3.0 - uTime * 0.1), aV);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(cos(a) * r, y, sin(a) * r, 1.0); }`,
      fragmentShader: `uniform float uTime, uI; varying float vA, vV;
        void main(){ float v = vV, a = vA;
          float body = smoothstep(0.0, 0.05, v) * pow(1.0 - v, 1.3);
          float rays = 0.55 + 0.45 * sin(a * 150.0 + uTime * 0.9 + 3.0 * sin(a * 17.0 + uTime * 0.35));
          rays *= 0.65 + 0.35 * sin(a * 61.0 - uTime * 0.6 + v * 3.0);
          float fold = smoothstep(-0.2, 0.9, sin(a * 3.0 + uTime * 0.07) * 0.6 + sin(a * 7.0 - uTime * 0.11) * 0.4);
          vec3 c = mix(vec3(0.2, 1.0, 0.55), vec3(0.75, 0.35, 1.0), smoothstep(0.2, 0.85, v));
          c = mix(c, vec3(1.0, 0.45, 0.75), smoothstep(0.55, 1.0, v) * (0.5 + 0.5 * sin(a * 5.0 + uTime * 0.2)));
          c += vec3(0.55, 1.0, 0.8) * exp(-v * 22.0) * 0.9;
          float k = body * rays * fold * uI;
          gl_FragColor = vec4(c * k, 1.0); }`
    }));
    aur.frustumCulled = false; aur.visible = false; aur.renderOrder = 51; scene.add(aur);

    // ---------- 🫧 비눗방울: 점 하나에 무지갯빛 테두리 + 반짝 ----------
    bubGeo = new THREE.BufferGeometry();
    bubGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NBUB * 3), 3));
    bubGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(NBUB), 1));
    bubGeo.setAttribute('aPop', new THREE.BufferAttribute(new Float32Array(NBUB), 1));
    bubGeo.setAttribute('aHue', new THREE.BufferAttribute(new Float32Array(NBUB), 1));
    bubGeo.setDrawRange(0, 0);
    bub = new THREE.Points(bubGeo, new THREE.ShaderMaterial({
      uniforms: { uH: { value: 300 }, uL: { value: 1 }, uTime }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSize, aPop, aHue; uniform float uH; varying float vP, vHue;
        void main(){ vP = aPop; vHue = aHue; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = min(160.0, aSize * (1.0 + aPop * 0.7) * projectionMatrix[1][1] * uH / max(0.4, -mv.z)); }`,
      fragmentShader: `uniform float uL, uTime; varying float vP, vHue;
        void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
          float ang = atan(p.y, p.x);
          if (vP > 0.0 && fract(ang * 0.477 + vHue * 3.0) < vP * 1.3) discard; // 톡! 터지며 조각
          float rim = smoothstep(0.7, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));
          vec3 rb = 0.62 + 0.38 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + vHue + r * 0.9 + ang * 0.16 + uTime * 0.15));
          vec2 h = p - vec2(-0.36, -0.38); float hl = exp(-dot(h, h) * 30.0) + exp(-dot(p - vec2(0.4, 0.42), p - vec2(0.4, 0.42)) * 70.0) * 0.5;
          float a = rim * 0.9 + 0.08 + 0.3 * smoothstep(0.45, 1.0, r) + hl;
          a *= 1.0 - vP;
          gl_FragColor = vec4(mix(rb, vec3(1.0), min(1.0, hl)) * (0.45 + 0.55 * uL), min(1.0, a) * 0.85); }`
    }));
    bub.frustumCulled = false; bub.visible = false; bub.renderOrder = 7; scene.add(bub);
    for (let i = 0; i < NBUB; i++) bubs.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, life: 0, pop: 0, hue: 0, ph: 0 });

    // ---------- 🪰 잠자리 (날개는 파닥파닥, 몸 색은 저마다) ----------
    const dg = merge([
      bx(0.1, 0.09, 0.09, 0, 0, 0.2, 0xffffff), bx(0.06, 0.06, 0.05, -0.045, 0.02, 0.23, 0x224455), bx(0.06, 0.06, 0.05, 0.045, 0.02, 0.23, 0x224455), // 머리·큰 눈
      bx(0.08, 0.08, 0.13, 0, 0, 0.09, 0xffffff), // 가슴
      bx(0.04, 0.04, 0.44, 0, 0.0, -0.18, 0xffffff), bx(0.045, 0.045, 0.04, 0, 0, -0.05, 0x222222), bx(0.045, 0.045, 0.04, 0, 0, -0.17, 0x222222), bx(0.045, 0.045, 0.04, 0, 0, -0.29, 0x222222), // 꼬리 줄무늬
      bx(0.34, 0.008, 0.085, -0.21, 0.04, 0.12, 0xe6f6ff), bx(0.34, 0.008, 0.085, 0.21, 0.04, 0.12, 0xe6f6ff), // 앞날개
      bx(0.3, 0.008, 0.08, -0.19, 0.04, 0.03, 0xe6f6ff), bx(0.3, 0.008, 0.08, 0.19, 0.04, 0.03, 0xe6f6ff) // 뒷날개
    ]);
    const dm = new THREE.MeshLambertMaterial({ vertexColors: true });
    dm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float wf = step(0.075, abs(position.x)); transformed.y += wf * sin(uTime * 55.0 + instanceMatrix[3].x * 3.0 + sign(position.z - 0.08) * 1.2) * (abs(position.x) - 0.05) * 0.65;`)
        .replace('#include <color_vertex>', `#include <color_vertex>
          #ifdef USE_INSTANCING_COLOR
          if (abs(position.x) > 0.075) vColor.xyz = color.xyz;
          #endif`);
    };
    dfly = new THREE.InstancedMesh(dg, dm, NDF);
    const DFC = [0x2f8cff, 0xff4040, 0x30c46a, 0xffa020, 0x9a5cff, 0x2fd0d0, 0xff5aa8];
    for (let i = 0; i < NDF; i++) { dfly.setColorAt(i, col.setHex(DFC[i % DFC.length])); dfs.push({ on: false, x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, st: 0, t: 0, d: 1, r: 0, dip: false }); hide(dfly, i); }
    dfly.count = NDF; dfly.frustumCulled = false; dfly.visible = false; scene.add(dfly);

    // ---------- 🦟 소금쟁이 (긴 다리로 물 위를 쭉쭉) ----------
    const sp = [bx(0.05, 0.035, 0.17, 0, 0.04, 0, 0x3b2c1e), bx(0.04, 0.035, 0.05, 0, 0.045, 0.1, 0x2a1e14)];
    for (const s of [-1, 1]) {
      sp.push(bx(0.18, 0.012, 0.012, s * 0.08, 0.03, 0.08, 0x2a1e14, s * -0.7)); // 앞다리
      sp.push(bx(0.38, 0.012, 0.012, s * 0.17, 0.015, 0.0, 0x2a1e14, s * 0.25)); // 가운데 다리(노 젓기)
      sp.push(bx(0.34, 0.012, 0.012, s * 0.13, 0.015, -0.13, 0x2a1e14, s * 0.75)); // 뒷다리
    }
    strd = new THREE.InstancedMesh(merge(sp), new THREE.MeshLambertMaterial({ vertexColors: true }), NST);
    for (let i = 0; i < NST; i++) { sts.push({ on: false, x: 0, z: 0, vx: 0, vz: 0, r: 0, t: 0 }); hide(strd, i); }
    strd.count = NST; strd.frustumCulled = false; strd.visible = false; scene.add(strd);

    // ---------- 물결 동그라미 (소금쟁이 발밑 · 잠자리가 물 찍을 때) ----------
    const rg = new THREE.RingGeometry(0.82, 1, 26); rg.rotateX(-Math.PI / 2);
    ring = new THREE.InstancedMesh(rg, new THREE.ShaderMaterial({
      uniforms: { uL: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: `varying float vA; void main(){ float s = length(instanceMatrix[0].xyz); vA = clamp(1.0 - (s - 0.06) / 0.62, 0.0, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uL; varying float vA; void main(){ if (vA < 0.01) discard; gl_FragColor = vec4(vec3(0.92, 0.97, 1.0) * (0.5 + 0.5 * uL), vA * 0.6); }`
    }), NRING);
    for (let i = 0; i < NRING; i++) { rings.push({ on: false, x: 0, z: 0, t: 0, m: 0.6 }); hide(ring, i); }
    ring.count = NRING; ring.frustumCulled = false; ring.visible = false; ring.renderOrder = 4; scene.add(ring);

    // ---------- 🎵 개구리 합창 음표 (♪ 하나 · ♫ 둘) ----------
    const nT = canvasTex(128, 64, (x) => {
      const head = (cx, cy) => { x.beginPath(); x.ellipse(cx, cy, 10, 7.5, -0.4, 0, 6.3); x.fill(); x.stroke(); };
      x.lineWidth = 4; x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.lineJoin = 'round';
      // ♪
      x.fillRect(36, 8, 6, 40); x.strokeRect(36, 8, 6, 40);
      x.beginPath(); x.moveTo(42, 8); x.quadraticCurveTo(58, 16, 52, 34); x.quadraticCurveTo(54, 20, 42, 20); x.closePath(); x.fill(); x.stroke();
      head(30, 50); x.fillRect(36, 10, 6, 38);
      // ♫
      x.fillRect(82, 12, 6, 36); x.fillRect(112, 6, 6, 36); x.strokeRect(82, 12, 6, 36); x.strokeRect(112, 6, 6, 36);
      x.beginPath(); x.moveTo(82, 10); x.lineTo(118, 3); x.lineTo(118, 13); x.lineTo(82, 20); x.closePath(); x.fill(); x.stroke();
      head(76, 50); head(106, 44); x.fillRect(82, 14, 6, 34); x.fillRect(112, 8, 6, 34); x.beginPath(); x.moveTo(84, 12); x.lineTo(116, 5); x.lineTo(116, 11); x.lineTo(84, 18); x.fill();
    });
    noteGeo = new THREE.BufferGeometry();
    noteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NNOTE * 3), 3));
    noteGeo.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(NNOTE * 3), 3));
    noteGeo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(NNOTE), 1));
    noteGeo.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(NNOTE), 1));
    noteGeo.setDrawRange(0, 0);
    note = new THREE.Points(noteGeo, new THREE.ShaderMaterial({
      uniforms: { map: { value: nT }, uH: { value: 300 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 aC; attribute float aA, aG; uniform float uH; varying vec3 vC; varying float vA, vG;
        void main(){ vC = aC; vA = aA; vG = aG; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = min(90.0, 0.5 * projectionMatrix[1][1] * uH / max(0.4, -mv.z)); }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA, vG;
        void main(){ vec4 t = texture2D(map, vec2((vG + gl_PointCoord.x) * 0.5, 1.0 - gl_PointCoord.y)); if (t.a * vA < 0.05) discard;
          gl_FragColor = vec4(t.rgb * vC, t.a * vA); }`
    }));
    note.frustumCulled = false; note.visible = false; note.renderOrder = 8; scene.add(note);
    for (let i = 0; i < NNOTE; i++) notes.push({ on: false, x: 0, y: 0, z: 0, t: 0, ph: 0, c: 0, g: 0 });
  };

  // ---------- 빨랫줄 자리: 집 뒤·옆 평평하고 빈 풀밭 ----------
  const CLC = [0xff5a5a, 0x5ab4ff, 0xffd640, 0xffffff, 0xff8ccf, 0x6ed46e, 0xff9a3c, 0xb38cff, 0x40d0c8];
  function scanLines(cx, cz) {
    const w = W(), list = []; lines.length = 0;
    if (G.City && w.mode !== 'war') for (const b of G.City.blds) list.push(b);
    if (G.Net && G.Net.allBlds && w.mode !== 'war') for (const b of G.Net.allBlds()) list.push(b);
    const c = [];
    for (const b of list) {
      if (b.t !== 'house' || b.y == null || Math.abs(b.x - cx) > 40 || Math.abs(b.z - cz) > 40) continue;
      const X = b.x, Z = b.z, sides = [[X + 2.5, Z + 6.5, 0], [X - 1.5, Z + 2.5, Math.PI / 2], [X + 6.5, Z + 2.5, Math.PI / 2]];
      const k0 = (hash(X, Z, 61) * 3) | 0;
      for (let s = 0; s < 3; s++) {
        const [mx, mz, r] = sides[(s + k0) % 3]; let ok = true, g0 = null;
        for (let k = -2; k <= 2 && ok; k++) {
          const xi = Math.floor(mx + (r ? 0 : k)), zi = Math.floor(mz + (r ? k : 0)), g = w.topSolid(xi, zi), bl = w.get(xi, g, zi);
          if (g0 == null) g0 = g;
          if (g !== g0 || g < w.SEA || bl === w.B.WATER || bl === w.B.LEAF || w.get(xi, g + 1, zi) || w.get(xi, g + 2, zi) || w.get(xi, g + 3, zi)) ok = false;
        }
        if (ok) { c.push({ x: mx, y: g0 + 1, z: mz, r, seed: X * 7 + Z, d: (mx - cx) ** 2 + (mz - cz) ** 2 }); break; }
      }
    }
    c.sort((a, b) => a.d - b.d);
    const cA = clG.attributes.aCol.array, sA = clG.attributes.aS.array; let nc = 0;
    for (let i = 0; i < Math.min(NLINE, c.length); i++) {
      const L = c[i]; lines.push(L);
      tmp.position.set(L.x, L.y, L.z); tmp.rotation.set(0, L.r, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); line.setMatrixAt(i, tmp.matrix);
      const cs = Math.cos(L.r), sn = Math.sin(L.r);
      for (let k = 0; k < 5; k++) {
        const sh = (((hash(L.seed, 0, 62) * 4) | 0) + k) % 4, W0 = [0.72, 0.6, 0.55, 0.62][sh], H0 = [0.68, 0.8, 0.72, 0.85][sh];
        const lx = -1.75 + k * 0.85 + (hash(L.seed, k, 63) - 0.5) * 0.15, ly = 1.95 - 0.2 * (1 - (lx / 2.3) ** 2) + 0.03;
        tmp.position.set(L.x + lx * cs, L.y + ly, L.z - lx * sn); tmp.rotation.set(0, L.r, 0); tmp.scale.set(W0, H0, 1); tmp.updateMatrix(); cloth.setMatrixAt(nc, tmp.matrix);
        col.setHex(CLC[(((hash(L.seed, 0, 64) * CLC.length) | 0) + k * 2) % CLC.length]); cA[nc * 3] = col.r; cA[nc * 3 + 1] = col.g; cA[nc * 3 + 2] = col.b; sA[nc] = sh; nc++;
      }
    }
    line.count = lines.length; line.instanceMatrix.needsUpdate = true;
    cloth.count = nc; cloth.instanceMatrix.needsUpdate = true; clG.attributes.aCol.needsUpdate = true; clG.attributes.aS.needsUpdate = true;
  }

  // ---------- 비눗방울 나오는 곳: 분수 광장·우물 ----------
  function scanSrcs(cx, cz) {
    const w = W(), list = []; srcs.length = 0;
    if (w.mode === 'war') return;
    if (G.City) for (const b of G.City.blds) list.push(b);
    if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
    for (const b of list) {
      if (b.y == null || Math.abs(b.x - cx) > 36 || Math.abs(b.z - cz) > 36) continue;
      if (b.t === 'fountain' && w.get(b.x + 3, b.y + 4, b.z + 3) === w.B.WATER) srcs.push({ x: b.x + 3.5, y: b.y + 1.3, z: b.z + 3.5, r: 2.4, rate: 2.6 });
      else if (b.t === 'well' && w.get(b.x + 1, b.y + 1, b.z + 1) === w.B.WATER) srcs.push({ x: b.x + 1.5, y: b.y + 2.2, z: b.z + 1.5, r: 1.9, rate: 0.8 });
    }
  }
  // ---------- 물가 물칸 (잠자리·소금쟁이 놀이터) ----------
  function scanShore(cx, cz) {
    const w = W(), R = 22; shore.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2 || !isWaterTop(x, z)) continue;
      let land = 0; for (let dz = -2; dz <= 2 && !land; dz++) for (let dx = -2; dx <= 2; dx++) if (!isWaterTop(x + dx, z + dz)) { land = 1; break; }
      if (land) shore.push({ x: x + 0.5, z: z + 0.5 });
    }
  }
  function addRing(x, z, m) { const r = rings[rngI]; rngI = (rngI + 1) % NRING; r.on = true; r.x = x; r.z = z; r.t = 0; r.m = m || 0.6; }
  function addNote(x, y, z, night) {
    for (let i = 0; i < NNOTE; i++) { const n = notes[i]; if (n.on) continue; n.on = true; n.x = x + (Math.random() - 0.5) * 0.3; n.y = y; n.z = z + (Math.random() - 0.5) * 0.3; n.t = 0; n.ph = Math.random() * 6; n.g = Math.random() < 0.5 ? 0 : 1; n.c = (Math.random() * 6) | 0; n.big = night; return; }
  }
  const NC = [[1, 0.45, 0.55], [1, 0.85, 0.3], [0.45, 1, 0.55], [0.45, 0.8, 1], [0.8, 0.55, 1], [1, 0.6, 0.3]];

  function tickDfly(d, i, dt, o, wy) {
    if (!d.on) {
      if (shore.length < 4) return hide(dfly, i);
      const s = shore[(Math.random() * shore.length) | 0];
      d.on = true; d.x = s.x; d.z = s.z; d.y = wy + 0.6 + Math.random() * 0.9; d.st = 0; d.t = 0.5 + Math.random() * 1.5; d.r = Math.random() * 6.28;
    }
    if (Math.hypot(d.x - o.me.x, d.z - o.me.z) > 30) { d.on = false; return hide(dfly, i); }
    let pitch = 0;
    if (d.st === 0) { // 제자리 맴돌기
      d.t -= dt; d.y += Math.sin(o.time * 4 + i) * 0.004; d.r += Math.sin(o.time * 2.3 + i * 2) * dt * 0.6;
      if (Math.hypot(d.x - o.me.x, d.z - o.me.z) < 1.6) d.t = 0; // 가까이 가면 휙
      if (d.t <= 0) {
        let s = null; for (let k = 0; k < 6; k++) { const q = shore[(Math.random() * shore.length) | 0]; if (Math.hypot(q.x - d.x, q.z - d.z) < 7) { s = q; break; } }
        if (!s) s = shore[(Math.random() * shore.length) | 0];
        d.fx = d.x; d.fy = d.y; d.fz = d.z; d.tx = s.x + (Math.random() - 0.5) * 0.8; d.tz = s.z + (Math.random() - 0.5) * 0.8;
        d.dip = Math.random() < 0.25; d.ty = d.dip ? wy + 0.08 : wy + 0.5 + Math.random() * 1.1;
        d.d = Math.max(0.5, Math.hypot(d.tx - d.fx, d.tz - d.fz)); d.st = 1; d.t = 0; d.r = Math.atan2(d.tx - d.fx, d.tz - d.fz);
      }
    } else { // 휙 날아가기
      d.t += dt * 5.5 / d.d; const k = Math.min(1, d.t), e = k * k * (3 - 2 * k);
      d.x = d.fx + (d.tx - d.fx) * e; d.z = d.fz + (d.tz - d.fz) * e; d.y = d.fy + (d.ty - d.fy) * e + Math.sin(k * Math.PI) * 0.25; pitch = -0.15;
      if (k >= 1) {
        if (d.dip) { if (Math.hypot(d.x - o.me.x, d.z - o.me.z) < 22) addRing(d.x, d.z, 0.7); d.dip = false; d.fx = d.x; d.fy = d.y; d.fz = d.z; d.tx = d.x + Math.sin(d.r) * 0.6; d.tz = d.z + Math.cos(d.r) * 0.6; d.ty = wy + 0.7 + Math.random() * 0.6; d.d = 0.6; d.t = 0; }
        else { d.st = 0; d.t = 0.6 + Math.random() * 2.2; }
      }
    }
    tmp.position.set(d.x, d.y, d.z); tmp.rotation.set(pitch, d.r, 0, 'YXZ'); tmp.scale.setScalar(1.25); tmp.updateMatrix(); dfly.setMatrixAt(i, tmp.matrix);
  }
  function tickStrider(s, i, dt, o, wy) {
    if (!s.on) {
      if (shore.length < 4) return hide(strd, i);
      const q = shore[(Math.random() * shore.length) | 0];
      s.on = true; s.x = q.x + (Math.random() - 0.5) * 0.6; s.z = q.z + (Math.random() - 0.5) * 0.6; s.vx = s.vz = 0; s.t = Math.random(); s.r = Math.random() * 6.28;
    }
    if (Math.hypot(s.x - o.me.x, s.z - o.me.z) > 24) { s.on = false; return hide(strd, i); }
    s.t -= dt;
    if (s.t <= 0) { // 쭉! 한 번 노 젓기
      let a = s.r + (Math.random() - 0.5) * 2.2;
      for (let k = 0; k < 4 && !isWaterTop(s.x + Math.sin(a) * 1.4, s.z + Math.cos(a) * 1.4); k++) a += 1.6;
      s.r = a; s.vx = Math.sin(a) * 1.5; s.vz = Math.cos(a) * 1.5; s.t = 0.5 + Math.random() * 1.4;
      if (Math.hypot(s.x - o.me.x, s.z - o.me.z) < 16) addRing(s.x, s.z, 0.45);
    }
    const f = Math.exp(-dt * 2.6); s.vx *= f; s.vz *= f;
    const nx = s.x + s.vx * dt, nz = s.z + s.vz * dt;
    if (isWaterTop(nx, nz)) { s.x = nx; s.z = nz; } else { s.vx = -s.vx * 0.3; s.vz = -s.vz * 0.3; }
    tmp.position.set(s.x, wy + 0.005, s.z); tmp.rotation.set(0, s.r, 0); tmp.scale.setScalar(1.3); tmp.updateMatrix(); strd.setMatrixAt(i, tmp.matrix);
  }

  Bz.update = function (dt, o) {
    if (!line) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, mx = Math.floor(o.me.x), mz = Math.floor(o.me.z), lit = Math.min(1, o.L + 0.2), dk = w.dirty ? w.dirty.size : 0;
    const rain = G.Weather && G.Weather.kind ? 1 : 0, wy = w.SEA + 0.93, h = uH();
    const mv = (s) => Math.round(o.me.x / s) + ',' + Math.round(o.me.z / s) + w.mode + dk;
    srcT -= dt;

    // 👕 빨랫줄 (왕국·창조, 걸을 때)
    if (walk && w.mode !== 'war') { const k = mv(6) + (G.City ? G.City.blds.length : 0); if (k !== lineKey || srcT <= 0) { lineKey = k; scanLines(mx, mz); } } else lineKey = '';
    line.visible = cloth.visible = walk && w.mode !== 'war' && lines.length > 0;
    if (line.visible) { line.material.color.setScalar(lit); cloth.material.uniforms.uL.value = Math.min(1, lit + 0.05); cloth.material.uniforms.uWind.value = 1 + rain * 0.8; }

    // 🌌 오로라 (왕국 밤, 맑은 날 · 몇 밤에 한 번씩 + 첫날 밤엔 꼭)
    const C = G.City, day = C ? C.day || 1 : 1;
    const aOn = o.night > 0.05 && w.mode === 'kingdom' && (day === 1 || hash(day, 3, 71) < 0.55 || Bz._forceAur);
    aur.visible = aOn && !rain;
    if (aur.visible) { aur.position.set(o.cam.position.x, 0, o.cam.position.z); aurU.uI.value = Math.min(1, o.night * 1.2) * (0.75 + 0.25 * Math.sin(o.time * 0.23)); }

    // 🫧 비눗방울 (분수·우물, 비 안 올 때)
    if (srcT <= 0) { srcT = 3; scanSrcs(mx, mz); }
    const bubOn = walk && w.mode !== 'war' && srcs.length > 0;
    if (bubOn && !rain) {
      for (const s of srcs) {
        if (Math.hypot(s.x - o.me.x, s.z - o.me.z) > 32) continue;
        bubAcc += dt * s.rate * (o.night > 0.5 ? 0.4 : 1);
        while (bubAcc >= 1) {
          bubAcc -= 1; const b = bubs.find(q => !q.on); if (!b) { bubAcc = 0; break; }
          const a = Math.random() * 6.28;
          b.on = true; b.x = s.x + Math.cos(a) * s.r * (0.6 + Math.random() * 0.4); b.z = s.z + Math.sin(a) * s.r * (0.6 + Math.random() * 0.4); b.y = s.y + Math.random() * 0.3;
          b.vx = (Math.random() - 0.5) * 0.35 + 0.18; b.vz = (Math.random() - 0.5) * 0.35 + 0.08; b.vy = 0.22 + Math.random() * 0.3;
          b.s = 0.2 + Math.random() * 0.38; b.life = 5 + Math.random() * 5; b.pop = 0; b.hue = Math.random(); b.ph = Math.random() * 6;
        }
      }
    }
    let nb = 0;
    const bp = bubGeo.attributes.position.array, bs = bubGeo.attributes.aSize.array, bpp = bubGeo.attributes.aPop.array, bh = bubGeo.attributes.aHue.array;
    for (const b of bubs) {
      if (!b.on) continue;
      if (!bubOn) { b.on = false; continue; }
      if (b.pop > 0) { b.pop += dt * 6; if (b.pop >= 1) { b.on = false; continue; } }
      else {
        b.life -= dt * (rain ? 4 : 1);
        b.x += (b.vx + Math.sin(o.time * 1.3 + b.ph) * 0.12) * dt; b.z += (b.vz + Math.cos(o.time * 1.1 + b.ph) * 0.12) * dt; b.y += (b.vy + Math.sin(o.time * 2 + b.ph) * 0.08) * dt;
        b.vy *= Math.exp(-dt * 0.15);
        const near = Math.hypot(b.x - o.me.x, b.y - (o.me.y + 1.2), b.z - o.me.z) < 0.7; // 내가 닿으면 톡
        if (b.life <= 0 || near || w.get(Math.floor(b.x), Math.floor(b.y), Math.floor(b.z))) { b.pop = 0.01; if (G.FX && Math.hypot(b.x - o.me.x, b.z - o.me.z) < 12) G.FX.pop(b.x, b.y, b.z, 0xe8f6ff, 3, 1.2); }
      }
      bp[nb * 3] = b.x; bp[nb * 3 + 1] = b.y; bp[nb * 3 + 2] = b.z; bs[nb] = b.s; bpp[nb] = b.pop; bh[nb] = b.hue; nb++;
    }
    bubGeo.setDrawRange(0, nb); bub.visible = nb > 0;
    if (nb) { for (const k of ['position', 'aSize', 'aPop', 'aHue']) bubGeo.attributes[k].needsUpdate = true; bub.material.uniforms.uH.value = h; bub.material.uniforms.uL.value = lit; }

    // 🪰 잠자리 · 🦟 소금쟁이 (왕국·창조 물가, 낮)
    const pondOn = walk && w.mode !== 'war';
    if (pondOn) { const k = mv(7); if (k !== shoreKey) { shoreKey = k; scanShore(mx, mz); } } else shoreKey = '';
    const dOn = pondOn && o.L > 0.55 && !rain && shore.length >= 4;
    dfly.visible = dOn;
    if (dOn) { for (let i = 0; i < NDF; i++) tickDfly(dfs[i], i, dt, o, wy); dfly.instanceMatrix.needsUpdate = true; dfly.material.color.setScalar(lit); } else for (const d of dfs) d.on = false;
    const sOn = pondOn && shore.length >= 4;
    strd.visible = sOn;
    if (sOn) { for (let i = 0; i < NST; i++) tickStrider(sts[i], i, dt, o, wy); strd.instanceMatrix.needsUpdate = true; strd.material.color.setScalar(lit); } else for (const s of sts) s.on = false;
    let anyR = false;
    for (let i = 0; i < NRING; i++) {
      const r = rings[i];
      if (!r.on || !pondOn) { r.on = false; hide(ring, i); continue; }
      r.t += dt; const k = r.t / 1.1; if (k >= 1) { r.on = false; hide(ring, i); continue; }
      anyR = true; tmp.position.set(r.x, wy + 0.02, r.z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.06 + k * r.m); tmp.updateMatrix(); ring.setMatrixAt(i, tmp.matrix);
    }
    ring.visible = anyR; if (anyR) { ring.instanceMatrix.needsUpdate = true; ring.material.uniforms.uL.value = lit; }

    // 🎵 개구리 합창 음표 (밤엔 더 많이·크게)
    const frogs = G.Cozy && G.Cozy._frogs;
    if (frogs && pondOn) {
      for (let i = 0; i < frogs.length; i++) {
        const f = frogs[i], pc = prevCro[i] || 0;
        if (f.on && f.cro > pc + 0.5 && Math.hypot(f.x - o.me.x, f.z - o.me.z) < 22) { const n = o.night > 0.4 ? 3 : 1; for (let k = 0; k < n; k++) addNote(f.x, wy + 0.4 + k * 0.25, f.z, o.night > 0.4); }
        prevCro[i] = f.cro;
      }
    }
    let nn = 0;
    const np = noteGeo.attributes.position.array, nc = noteGeo.attributes.aC.array, na = noteGeo.attributes.aA.array, ng = noteGeo.attributes.aG.array;
    for (const n of notes) {
      if (!n.on) continue;
      if (!pondOn) { n.on = false; continue; }
      n.t += dt; const L = n.big ? 2.6 : 1.8; if (n.t >= L) { n.on = false; continue; }
      const k = n.t / L, c = NC[n.c], gl = o.night > 0.4 ? 1 : lit;
      np[nn * 3] = n.x + Math.sin(n.t * 3 + n.ph) * 0.25; np[nn * 3 + 1] = n.y + n.t * 0.7; np[nn * 3 + 2] = n.z + Math.cos(n.t * 2.4 + n.ph) * 0.15;
      nc[nn * 3] = c[0] * gl; nc[nn * 3 + 1] = c[1] * gl; nc[nn * 3 + 2] = c[2] * gl; na[nn] = Math.min(1, k * 8) * (1 - k * k); ng[nn] = n.g; nn++;
    }
    noteGeo.setDrawRange(0, nn); note.visible = nn > 0;
    if (nn) { for (const k of ['position', 'aC', 'aA', 'aG']) noteGeo.attributes[k].needsUpdate = true; note.material.uniforms.uH.value = h; }
  };
  Bz._dbg = () => ({ lines: lines.length, bubs: bubs.filter(b => b.on).length, srcs: srcs.length, dfly: dfs.filter(d => d.on).length, st: sts.filter(s => s.on).length, shore: shore.length, aur: aur.visible, notes: notes.filter(n => n.on).length });
  Bz._pos = () => ({ line: lines[0], src: srcs[0], df: dfs.find(d => d.on), st: sts.find(s => s.on), shore: shore[(shore.length / 2) | 0] });
})(window.G);
