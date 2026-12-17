// J-City — 창가 꽃 상자 · 연잎 위 개구리(개굴 폴짝) · 도토리 다람쥐 · 노을빛 물길 · 비 온 뒤 거미줄 물방울
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 꽃 상자 1 · 상자 꽃 1 · 연잎 1 · 연꽃 1 · 개구리 1 · 다람쥐 1 · 노을 물길 1 · 거미줄 1 (없거나 안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Co = G.Cozy = {};
  const NBOX = 36, NPAD = 44, NFROG = 6, NSQ = 6, NWEB = 18;
  const uTime = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color(), M4 = new THREE.Matrix4();
  let box, flw, pad, lotus, frog, sq, sun, web;
  const boxes = [], pads = [], frogs = [], sqs = [], webs = [];
  let boxKey = '', padKey = '', sqKey = '', trees = [], scanT = 0;
  Co._dbg = () => ({ boxes: boxes.length, pads: pads.length, frogs: frogs.filter(f => f.on).length, sq: sqs.filter(s => s.on).length, sun: sun ? [sun.visible, +sun.material.opacity.toFixed(2)] : 0, webs: web ? [web.visible, webs.length] : 0 });

  Co._frogs = frogs; // 개구리 합창 음표(breeze.js)가 봐요
  Co._pos = () => ({ box: boxes[0], sq: sqs.find(s => s.on), frog: frogs.find(f => f.on), web: webs[0] });
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
  // 여러 상자를 한 몸으로 합치기 (색은 꼭짓점 색으로)
  function merge(parts) {
    let nv = 0, ni = 0; for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), clr = new Float32Array(nv * 3), idx = new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const p of parts) {
      const g = p.g; if (p.m) g.applyMatrix4(p.m);
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      pos.set(P, ov * 3); nor.set(N, ov * 3);
      col.setHex(p.c); for (let i = 0; i < n; i++) { const sh = p.sh ? 1 - p.sh * Math.max(0, -(P[i * 3 + 1] - (p.y0 || 0))) : 1; clr[(ov + i) * 3] = col.r * sh; clr[(ov + i) * 3 + 1] = col.g * sh; clr[(ov + i) * 3 + 2] = col.b * sh; }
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
  function dusk() { // 해질녘·해 뜰 녘 (왕국만) 0~1
    const C = G.City; if (!C || W().mode !== 'kingdom') return 0;
    const DAY = 240, NIGHT = 75, t = C.t;
    return Math.min(1, Math.max(0, 1 - Math.abs(t - (DAY - 9)) / 16) + Math.max(0, 1 - Math.abs(t - (DAY + NIGHT - 4)) / 10));
  }

  Co.init = function (scene) {
    // ---------- 🌷 창가 꽃 상자: 나무 상자 + 초록 잎 + 알록달록 꽃 ----------
    const bg = merge([
      bx(0.9, 0.2, 0.26, 0, 0.1, 0, 0x9a5f30), bx(0.94, 0.04, 0.3, 0, 0.21, 0, 0xc07a40), bx(0.84, 0.02, 0.2, 0, 0.215, 0, 0x4a2e18),
      bx(0.06, 0.12, 0.2, -0.32, -0.05, -0.04, 0x6e4220), bx(0.06, 0.12, 0.2, 0.32, -0.05, -0.04, 0x6e4220), // 받침
      bx(0.16, 0.12, 0.14, -0.3, 0.27, 0.0, 0x3f9a3a, 0.4), bx(0.18, 0.1, 0.14, -0.08, 0.26, 0.03, 0x52b84a, -0.3), bx(0.16, 0.13, 0.14, 0.14, 0.27, -0.02, 0x3f9a3a, 0.7), bx(0.15, 0.1, 0.14, 0.33, 0.26, 0.02, 0x5cc454, 0.2)
    ]);
    box = new THREE.InstancedMesh(bg, new THREE.MeshLambertMaterial({ vertexColors: true }), NBOX);
    box.count = 0; box.frustumCulled = false; box.visible = false; scene.add(box);
    const fp = [];
    for (const [fx, fy, fz] of [[-0.3, 0.38, 0.02], [-0.1, 0.42, -0.03], [0.1, 0.36, 0.04], [0.3, 0.41, -0.01]]) {
      fp.push(bx(0.15, 0.06, 0.15, fx, fy, fz, 0xffffff, 0.785)); fp.push(bx(0.11, 0.065, 0.11, fx, fy + 0.005, fz, 0xffffff)); fp.push(bx(0.06, 0.07, 0.06, fx, fy + 0.012, fz, 0xffe070));
      fp.push(bx(0.02, 0.14, 0.02, fx, fy - 0.08, fz, 0x3c8a34));
    }
    flw = new THREE.InstancedMesh(merge(fp), new THREE.MeshLambertMaterial({ vertexColors: true }), NBOX);
    for (let i = 0; i < NBOX; i++) flw.setColorAt(i, col.setHex(0xffffff));
    flw.count = 0; flw.frustumCulled = false; flw.visible = false; scene.add(flw);

    // ---------- 🪷 연잎 + 연꽃 ----------
    const pg = new THREE.CircleGeometry(0.42, 14, 0.35, Math.PI * 2 - 0.7); pg.rotateX(-Math.PI / 2);
    { const p = pg.attributes.position.array, c = []; for (let i = 0; i < p.length / 3; i++) { const r = Math.hypot(p[i * 3], p[i * 3 + 2]) / 0.42; const v = 1.15 - r * 0.35; c.push(0.38 * v, 0.78 * v, 0.3 * v); } pg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    pad = new THREE.InstancedMesh(pg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), NPAD);
    for (let i = 0; i < NPAD; i++) pad.setColorAt(i, col.setHex(0xffffff));
    pad.count = 0; pad.frustumCulled = false; pad.visible = false; pad.renderOrder = 2; scene.add(pad);
    const lp = [];
    for (let i = 0; i < 6; i++) lp.push(bx(0.09, 0.2, 0.03, Math.sin(i * 1.047) * 0.06, 0.09, Math.cos(i * 1.047) * 0.06, 0xff9cc8, i * 1.047, 0.45));
    for (let i = 0; i < 5; i++) lp.push(bx(0.07, 0.15, 0.025, Math.sin(i * 1.256 + 0.5) * 0.03, 0.1, Math.cos(i * 1.256 + 0.5) * 0.03, 0xffd6ea, i * 1.256 + 0.5, 0.2));
    lp.push(bx(0.06, 0.06, 0.06, 0, 0.1, 0, 0xffd34a));
    lotus = new THREE.InstancedMesh(merge(lp), new THREE.MeshLambertMaterial({ vertexColors: true }), NPAD);
    lotus.count = 0; lotus.frustumCulled = false; lotus.visible = false; scene.add(lotus);

    // ---------- 🐸 개구리 ----------
    frog = new THREE.InstancedMesh(merge([
      bx(0.26, 0.13, 0.3, 0, 0.08, 0, 0x5fc04a), bx(0.22, 0.05, 0.24, 0, 0.03, 0.02, 0xf2f0b0), // 몸·배
      bx(0.2, 0.08, 0.12, 0, 0.13, 0.12, 0x6ad054), // 머리
      bx(0.08, 0.08, 0.08, -0.08, 0.19, 0.12, 0xffffff), bx(0.08, 0.08, 0.08, 0.08, 0.19, 0.12, 0xffffff), // 눈
      bx(0.04, 0.05, 0.02, -0.08, 0.19, 0.165, 0x111111), bx(0.04, 0.05, 0.02, 0.08, 0.19, 0.165, 0x111111),
      bx(0.14, 0.015, 0.02, 0, 0.1, 0.181, 0x2f7a2a), // 입
      bx(0.05, 0.03, 0.14, -0.15, 0.03, -0.06, 0x4aa63a), bx(0.05, 0.03, 0.14, 0.15, 0.03, -0.06, 0x4aa63a), // 뒷다리
      bx(0.08, 0.02, 0.06, -0.17, 0.01, 0.03, 0x4aa63a), bx(0.08, 0.02, 0.06, 0.17, 0.01, 0.03, 0x4aa63a),
      bx(0.04, 0.03, 0.06, -0.1, 0.02, 0.15, 0x4aa63a), bx(0.04, 0.03, 0.06, 0.1, 0.02, 0.15, 0x4aa63a), // 앞다리
      bx(0.05, 0.03, 0.05, -0.06, 0.15, -0.05, 0x3f9a34), bx(0.04, 0.03, 0.04, 0.07, 0.15, -0.08, 0x3f9a34) // 점무늬
    ]), new THREE.MeshLambertMaterial({ vertexColors: true }), NFROG);
    frog.count = NFROG; frog.frustumCulled = false; frog.visible = false; scene.add(frog);
    for (let i = 0; i < NFROG; i++) { frogs.push({ on: false, p: -1, x: 0, z: 0, y: 0, r: 0, j: -1, fx: 0, fz: 0, tx: 0, tz: 0, wait: 2 + Math.random() * 4, cro: 0 }); hide(frog, i); }

    // ---------- 🐿 다람쥐 (도토리를 꼭 쥐고 있어요) ----------
    const tail = [];
    for (let i = 0; i < 6; i++) { const a = i / 5; tail.push(bx(0.13 + Math.sin(a * 3) * 0.05, 0.12, 0.12, 0, 0.12 + a * 0.32 + Math.sin(a * 2.6) * 0.02, -0.17 - Math.sin(a * 2.8) * 0.12, i % 2 ? 0xd9803a : 0xc56a28, 0, -0.3 + a * 0.9)); }
    sq = new THREE.InstancedMesh(merge([
      bx(0.16, 0.16, 0.24, 0, 0.12, 0, 0xc8702c), bx(0.11, 0.1, 0.16, 0, 0.09, 0.03, 0xf3d9b0), // 몸·배
      bx(0.15, 0.14, 0.15, 0, 0.24, 0.13, 0xd27a34), bx(0.08, 0.06, 0.06, 0, 0.21, 0.22, 0xf3d9b0), bx(0.03, 0.03, 0.02, 0, 0.23, 0.25, 0x3a2010), // 머리·주둥이·코
      bx(0.035, 0.04, 0.02, -0.05, 0.27, 0.205, 0x111111), bx(0.035, 0.04, 0.02, 0.05, 0.27, 0.205, 0x111111), // 눈
      bx(0.04, 0.07, 0.03, -0.05, 0.34, 0.12, 0xc06228), bx(0.04, 0.07, 0.03, 0.05, 0.34, 0.12, 0xc06228), // 귀
      bx(0.07, 0.05, 0.07, 0, 0.13, 0.17, 0xb8874a), bx(0.08, 0.035, 0.08, 0, 0.165, 0.17, 0x6a4020), bx(0.015, 0.03, 0.015, 0, 0.19, 0.17, 0x4a2a10), // 도토리
      bx(0.04, 0.06, 0.04, -0.06, 0.03, 0.08, 0xb05a20), bx(0.04, 0.06, 0.04, 0.06, 0.03, 0.08, 0xb05a20), bx(0.05, 0.06, 0.08, -0.07, 0.03, -0.07, 0xb05a20), bx(0.05, 0.06, 0.08, 0.07, 0.03, -0.07, 0xb05a20),
      ...tail
    ]), new THREE.MeshLambertMaterial({ vertexColors: true }), NSQ);
    sq.count = NSQ; sq.frustumCulled = false; sq.visible = false; scene.add(sq);
    for (let i = 0; i < NSQ; i++) { sqs.push({ on: false, x: 0, y: 0, z: 0, r: 0, st: 0, t: 0, fx: 0, fz: 0, tx: 0, tz: 0, ty: 0, gy: 0, tr: null }); hide(sq, i); }

    // ---------- 🌅 노을빛 물길: 해 쪽으로 물 위에 붉고 노란 반짝 길 ----------
    const sT = canvasTex(64, 128, (x, w, h) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i++) { const e = Math.exp(-Math.pow((i - w / 2) / (w * 0.22), 2)); x.fillStyle = `rgb(${(120 * e) | 0},${(45 * e) | 0},${(25 * e) | 0})`; x.fillRect(i, 0, 1, h); }
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 170; i++) {
        const yy = Math.random() * h, cx = w / 2 + (Math.random() - 0.5) * w * 0.85, len = 5 + Math.random() * 20, e = Math.exp(-Math.pow((cx - w / 2) / (w * 0.25), 2));
        x.fillStyle = Math.random() < 0.5 ? `rgba(255,${(120 + Math.random() * 60) | 0},60,${0.25 + 0.7 * e})` : `rgba(255,${(200 + Math.random() * 55) | 0},120,${0.2 + 0.7 * e})`;
        x.fillRect(cx - len / 2, yy, len, 2 + Math.random() * 3);
      }
    });
    sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(1, 3);
    const sg = new THREE.PlaneGeometry(1, 1, 1, 10); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 0.5);
    { const p = sg.attributes.position.array, c = []; for (let i = 0; i < p.length / 3; i++) { const z = p[i * 3 + 2], v = 1.7 * Math.min(1, z * 5) * (0.55 + 0.7 * z); c.push(v, v * 0.6, v * 0.38); } sg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    { const p = sg.attributes.position.array; for (let i = 0; i < p.length / 3; i++) p[i * 3] *= 0.5 + p[i * 3 + 2] * 1.1; } // 해 쪽으로 갈수록 넓게
    sun = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: sT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
    sun.frustumCulled = false; sun.visible = false; sun.renderOrder = 5; scene.add(sun);

    // ---------- 🕸 거미줄 (빨강 채널 = 실, 초록 채널 = 물방울) ----------
    const wT = canvasTex(128, 128, (x, w, h) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, N = 11, ang = i => i / N * Math.PI * 2 + 0.2;
      x.strokeStyle = '#f00'; x.lineWidth = 1.3;
      for (let i = 0; i < N; i++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang(i)) * 62, cy + Math.sin(ang(i)) * 62); x.stroke(); }
      x.lineWidth = 1;
      for (let r = 7; r < 58; r += 5.2) { x.beginPath(); for (let i = 0; i <= N; i++) { const rr = r * (0.92 + 0.08 * Math.sin(i * 2.1)), px = cx + Math.cos(ang(i)) * rr, py = cy + Math.sin(ang(i)) * rr; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
      x.globalCompositeOperation = 'lighter';
      let s = 3; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let k = 0; k < 70; k++) { // 실 위에 동그란 물방울
        const i = (rnd() * N) | 0, r = 8 + rnd() * 50, a = ang(i) + (rnd() < 0.5 ? 0 : (rnd() - 0.5) * 0.5), px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r, rr = 1.2 + rnd() * 1.6;
        const gr = x.createRadialGradient(px, py, 0, px, py, rr * 1.6); gr.addColorStop(0, 'rgb(0,255,' + ((rnd() * 255) | 0) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(px, py, rr * 1.6, 0, 6.29); x.fill();
      }
    });
    wT.magFilter = THREE.LinearFilter;
    web = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { map: { value: wT }, uTime, uWet: { value: 0 }, uL: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv; varying float vI; void main(){ vUv = uv; vI = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.71;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform sampler2D map; uniform float uTime, uWet, uL; varying vec2 vUv; varying float vI;
        void main(){ vec4 t = texture2D(map, vUv); float tw = 0.5 + 0.5 * sin(uTime * 3.0 + t.b * 40.0 + vI * 1.7); tw = pow(tw, 3.0);
          float th = t.r * (0.35 + 0.3 * uWet) * (0.5 + 0.5 * uL), dr = t.g * uWet * (0.55 + 1.1 * tw);
          float a = clamp(th + dr, 0.0, 1.0); if (a < 0.02) discard;
          vec3 c = vec3(0.92, 0.96, 1.0) * (0.6 + 0.4 * uL) + vec3(0.6, 0.85, 1.0) * dr * tw;
          gl_FragColor = vec4(c, a); }`
    }), NWEB);
    web.count = 0; web.frustumCulled = false; web.visible = false; web.renderOrder = 6; scene.add(web);
  };

  // ---------- 꽃 상자 자리: 유리창 아래가 벽이고 바깥이 비어 있는 곳 ----------
  const FC = [0xff5d8f, 0xffd23f, 0xb784ff, 0xff8a3d, 0xffffff, 0xff4b4b, 0x6fc8ff];
  function scanBoxes(cx, cz) {
    const w = W(), B = w.B, R = 22, c = []; boxes.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= w.SX - 1 || z >= w.SZ - 1) continue;
      const top = w.topSolid(x, z); if (top < w.SEA + 2) continue;
      for (let y = Math.max(w.SEA, top - 14); y <= top; y++) {
        if (w.get(x, y, z) !== B.GLASS) continue;
        const under = w.get(x, y - 1, z); if (!under || under === B.GLASS || under === B.WATER || under === B.LEAF) continue;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (w.get(x + dx, y, z + dz) || w.get(x + dx, y - 1, z + dz) || w.topSolid(x + dx, z + dz) >= y) continue; // 바깥쪽(하늘이 보이는 쪽)에만
          if (hash(x * 2 + dx, z * 2 + dz, y) > 0.85) continue;
          c.push({ x: x + 0.5 + dx * 0.63, y: y - 0.02, z: z + 0.5 + dz * 0.63, r: Math.atan2(dx, dz), c: FC[(hash(x + dx, z + dz, y + 3) * FC.length) | 0], d: (x - cx) ** 2 + (z - cz) ** 2, ph: hash(x, z, y) * 6 });
        }
      }
    }
    c.sort((a, b) => a.d - b.d);
    for (let i = 0; i < Math.min(NBOX, c.length); i++) {
      const b = c[i]; boxes.push(b);
      tmp.position.set(b.x, b.y, b.z); tmp.rotation.set(0, b.r, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); box.setMatrixAt(i, tmp.matrix);
      flw.setColorAt(i, col.setHex(b.c));
    }
    box.count = flw.count = boxes.length; box.instanceMatrix.needsUpdate = true; if (flw.instanceColor) flw.instanceColor.needsUpdate = true;
  }

  // ---------- 연잎 자리: 물가에서 1~3칸 떨어진 잔잔한 물 ----------
  function scanPads(cx, cz) {
    const w = W(), R = 26, c = []; pads.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2 || !isWaterTop(x, z)) continue;
      if (hash(x, z, 31) > 0.42) continue;
      let land = 0; for (let dz = -3; dz <= 3 && !land; dz++) for (let dx = -3; dx <= 3; dx++) if (!isWaterTop(x + dx, z + dz) && w.get(x + dx, w.SEA, z + dz)) { land = 1; break; }
      if (!land) continue;
      if (Math.sin(x * 0.07 + 1.3) * Math.sin(z * 0.06 - 0.4) < -0.25) continue; // 연못마다 연잎 무리가 모여 있게
      c.push({ x: x + 0.5 + (hash(x, z, 32) - 0.5) * 0.4, z: z + 0.5 + (hash(x, z, 33) - 0.5) * 0.4, r: hash(x, z, 34) * 6.28, s: 0.75 + hash(x, z, 35) * 0.6, fl: hash(x, z, 36) < 0.32, ph: hash(x, z, 37) * 6, d: (x - cx) ** 2 + (z - cz) ** 2 });
    }
    c.sort((a, b) => a.d - b.d);
    for (let i = 0; i < Math.min(NPAD, c.length); i++) { pads.push(c[i]); const g = 0.85 + hash(i, 1, 38) * 0.3; pad.setColorAt(i, col.setRGB(g, g * (0.95 + hash(i, 2, 39) * 0.1), g * 0.9)); }
    pad.count = pads.length; if (pad.instanceColor) pad.instanceColor.needsUpdate = true;
    for (const f of frogs) if (f.p >= pads.length) f.on = false;
  }

  // ---------- 다람쥐가 놀 나무: 통나무 위에 잎이 있는 곳 ----------
  function scanTrees(cx, cz) {
    const w = W(), B = w.B, R = 18; trees = [];
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2) continue;
      const g = w.topSolid(x, z); if (w.get(x, g, z) !== B.LOG || w.get(x, g + 1, z) !== B.LEAF) continue; // 잎 바로 아래 줄기 맨 위
      let base = g; while (base > 0 && w.get(x, base - 1, z) === B.LOG) base--;
      const gb = w.get(x, base - 1, z); if (gb !== B.GRASS && gb !== B.DIRT) continue;
      trees.push({ x, z, y0: base, y1: g, d: (x - cx) ** 2 + (z - cz) ** 2 });
    }
    trees.sort((a, b) => a.d - b.d); trees.length = Math.min(trees.length, 24);
    // 거미줄: 나무 줄기 옆 + 집 모서리 기둥 옆
    webs.length = 0;
    const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const t of trees) {
      if (webs.length >= NWEB) break;
      if (hash(t.x, t.z, 51) > 0.7) continue;
      const [dx, dz] = DIR[(hash(t.x, t.z, 52) * 4) | 0];
      if (w.get(t.x + dx, t.y0, t.z + dz) || w.get(t.x + dx, t.y0 + 1, t.z + dz)) continue;
      webs.push({ x: t.x + 0.5 + dx * 0.52, y: t.y0 + 0.85 + hash(t.x, t.z, 53) * 0.5, z: t.z + 0.5 + dz * 0.52, r: Math.atan2(dx, dz), s: 0.7 + hash(t.x, t.z, 54) * 0.35, sp: hash(t.x, t.z, 55) * 6 });
    }
    for (let i = 0; i < webs.length; i++) {
      const b = webs[i]; tmp.position.set(b.x, b.y, b.z); tmp.rotation.set(0, b.r, b.sp); tmp.scale.set(b.s, b.s, 1); tmp.updateMatrix(); web.setMatrixAt(i, tmp.matrix);
    }
    web.count = webs.length; web.instanceMatrix.needsUpdate = true;
  }
  function groundY(x, z) { return W().topSolid(Math.floor(x), Math.floor(z)) + 1; }
  function grassOK(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z), y = w.topSolid(xi, zi), b = w.get(xi, y, zi); return (b === w.B.GRASS || b === w.B.DIRT || b === w.B.SAND) && !w.get(xi, y + 1, zi); }

  function tickSquirrel(s, i, dt, o) {
    const w = W();
    if (!s.on) {
      if (!trees.length) return hide(sq, i);
      const t = trees[(Math.random() * trees.length) | 0];
      s.on = true; s.tr = t; s.x = t.x + 0.5 + (Math.random() - 0.5) * 2.4; s.z = t.z + 0.5 + (Math.random() - 0.5) * 2.4;
      if (!grassOK(s.x, s.z)) { s.on = false; return hide(sq, i); }
      s.y = groundY(s.x, s.z); s.st = 1; s.t = 1 + Math.random() * 2; s.r = Math.random() * 6.28;
    }
    if (Math.hypot(s.x - o.me.x, s.z - o.me.z) > 26) { s.on = false; return hide(sq, i); }
    s.t -= dt;
    let pitch = 0, hop = 0, up = 0;
    if (s.st === 1) { // 앉아서 도토리 오물오물
      up = 0.35; hop = Math.max(0, Math.sin(o.time * 18 + i)) * 0.015;
      if (Math.hypot(s.x - o.me.x, s.z - o.me.z) < 2.2) s.t = Math.min(s.t, 0); // 내가 가까이 오면 쪼르르 도망
      if (s.t <= 0) {
        const t = s.tr, climb = Math.random() < 0.3 && t && Math.hypot(s.x - t.x - 0.5, s.z - t.z - 0.5) < 2.5;
        if (climb) { s.st = 3; s.fx = s.x; s.fz = s.z; s.tx = t.x + 0.5; s.tz = t.z + 0.5; s.t = 0; s.gy = s.y; }
        else {
          for (let k = 0; k < 6; k++) {
            const a = Math.random() * 6.28, d = 1.5 + Math.random() * 3.5, nx = s.x + Math.sin(a) * d, nz = s.z + Math.cos(a) * d;
            if (grassOK(nx, nz) && Math.abs(groundY(nx, nz) - s.y) <= 1) { s.fx = s.x; s.fz = s.z; s.tx = nx; s.tz = nz; s.ty = groundY(nx, nz); s.gy = s.y; s.st = 2; s.t = 0; s.r = Math.atan2(nx - s.x, nz - s.z); break; }
          }
          if (s.st === 1) s.t = 1 + Math.random() * 2;
        }
      }
    } else if (s.st === 2) { // 콩콩 뛰어가기
      const D = Math.hypot(s.tx - s.fx, s.tz - s.fz) || 1; s.t += dt * 3.2 / D; const k = Math.min(1, s.t);
      s.x = s.fx + (s.tx - s.fx) * k; s.z = s.fz + (s.tz - s.fz) * k; s.y = s.gy + (s.ty - s.gy) * k;
      hop = Math.abs(Math.sin(k * D * 2.2 * Math.PI)) * 0.22; pitch = Math.cos(k * D * 2.2 * Math.PI * 2) * 0.15;
      if (k >= 1) { s.st = 1; s.t = 1.5 + Math.random() * 3; s.r += (Math.random() - 0.5) * 2; }
    } else if (s.st === 3) { // 줄기로 달려가서 위로 쪼르르, 꼭대기에서 두리번, 거꾸로 내려오기
      const t = s.tr; s.t += dt;
      const D = Math.hypot(s.fx - s.tx, s.fz - s.tz) || 1, ax = s.tx + (s.fx - s.tx) / D * 0.62, az = s.tz + (s.fz - s.tz) / D * 0.62, face = Math.atan2(s.tx - ax, s.tz - az);
      const run = Math.max(0.2, Math.hypot(ax - s.fx, az - s.fz) / 3.2);
      if (s.t < run) { const k = s.t / run; s.r = face; s.x = s.fx + (ax - s.fx) * k; s.z = s.fz + (az - s.fz) * k; hop = Math.abs(Math.sin(k * 3 * Math.PI)) * 0.15; }
      else {
        const top = Math.max(s.gy + 0.8, t.y1 - 0.2), H = top - s.gy, T = (s.t - run) * 2.4 / H; // T: 0~1 오르기 · 1~2.3 쉬기 · 2.3~3.3 내려오기
        s.x = ax; s.z = az;
        if (T < 1) { s.y = s.gy + H * T; s.r = face; pitch = -1.45; }
        else if (T < 2.3) { s.y = top; s.r = face; pitch = -1.45 + Math.sin(o.time * 6) * 0.12; }
        else { s.y = top - H * Math.min(1, T - 2.3); s.r = face + Math.PI; pitch = 1.45; }
        if (T >= 3.3) { s.y = s.gy; s.st = 1; s.t = 1 + Math.random() * 2; s.r = face + Math.PI; s.x = ax + Math.sin(s.r) * 0.3; s.z = az + Math.cos(s.r) * 0.3; pitch = 0; }
      }
    }
    tmp.position.set(s.x, s.y + hop, s.z); tmp.rotation.set(pitch - up * 0.6, s.r, 0, 'YXZ'); tmp.scale.setScalar(1.15); tmp.updateMatrix(); sq.setMatrixAt(i, tmp.matrix);
  }

  function tickFrog(f, i, dt, o) {
    const w = W(), wy = w.SEA + 0.93;
    if (!f.on) {
      if (pads.length < 2) return hide(frog, i);
      const p = (Math.random() * pads.length) | 0; if (frogs.some(g => g.on && g.p === p)) return hide(frog, i);
      f.on = true; f.p = p; f.x = pads[p].x; f.z = pads[p].z; f.j = -1; f.r = Math.random() * 6.28; f.wait = 1 + Math.random() * 4;
    }
    const night = o.night;
    if (f.j < 0) {
      f.wait -= dt * (1 + night * 1.5);
      f.cro = Math.max(0, f.cro - dt);
      if (f.wait <= 0) {
        if (Math.random() < 0.45) { f.cro = 1.1; f.wait = 1 + Math.random() * 2; if (G.FX && Math.hypot(f.x - o.me.x, f.z - o.me.z) < 14) G.FX.pop(f.x, wy + 0.25, f.z, 0xbfff9a, 3, 0.8); } // 개굴~ (목이 볼록)
        else {
          let best = -1;
          for (let k = 0; k < 8; k++) { const q = (Math.random() * pads.length) | 0, d = Math.hypot(pads[q].x - f.x, pads[q].z - f.z); if (q !== f.p && d < 4.5 && d > 0.6 && !frogs.some(g => g.on && g.p === q)) { best = q; break; } }
          if (best >= 0) { f.fx = f.x; f.fz = f.z; f.p = best; f.tx = pads[best].x; f.tz = pads[best].z; f.j = 0; f.r = Math.atan2(f.tx - f.x, f.tz - f.z); }
          f.wait = 2 + Math.random() * 4;
        }
      }
    } else {
      f.j += dt * 1.8; const k = Math.min(1, f.j);
      f.x = f.fx + (f.tx - f.fx) * k; f.z = f.fz + (f.tz - f.fz) * k;
      if (k >= 1) { f.j = -1; if (G.FX && Math.hypot(f.x - o.me.x, f.z - o.me.z) < 18) G.FX.pop(f.x, wy + 0.05, f.z, 0xdff6ff, 5, 1.6); }
    }
    const jk = f.j < 0 ? 0 : Math.min(1, f.j), jh = Math.sin(jk * Math.PI) * 0.9;
    const pu = f.cro > 0 ? 1 + Math.max(0, Math.sin(f.cro * 14)) * 0.18 : 1; // 개굴할 때 볼록볼록
    const pd = pads[f.p], bob = pd ? Math.sin(o.time * 1.3 + pd.ph) * 0.015 : 0;
    tmp.position.set(f.x, wy + 0.01 + bob + jh, f.z); tmp.rotation.set(f.j < 0 ? 0 : -0.5 + jk, f.r, 0, 'YXZ');
    tmp.scale.set(1.25 * pu, 1.25 * (f.j < 0 ? 1 : 0.85 + 0.3 * Math.sin(jk * Math.PI)), 1.25); tmp.updateMatrix(); frog.setMatrixAt(i, tmp.matrix);
  }

  Co.update = function (dt, o) {
    if (!box) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, mx = Math.floor(o.me.x), mz = Math.floor(o.me.z), lit = Math.min(1, o.L + 0.2), dk = w.dirty ? w.dirty.size : 0;
    const pT = scanT; scanT -= dt; const re = scanT <= 0, re2 = pT > 2 && scanT <= 2; if (re) scanT = 4; // 4초마다 한 번은 다시 살펴요(새로 지은 집·나무)
    const mv = (s) => Math.round(o.me.x / s) + ',' + Math.round(o.me.z / s) + w.mode + dk;

    // 🌷 꽃 상자 (모든 세상, 걸을 때)
    if (walk) { const k = mv(5); if (k !== boxKey || re) { boxKey = k; scanBoxes(mx, mz); } } else boxKey = '';
    box.visible = flw.visible = walk && boxes.length > 0;
    if (box.visible) {
      for (let i = 0; i < boxes.length; i++) { // 꽃이 바람에 살랑
        const b = boxes[i]; tmp.position.set(b.x, b.y, b.z); tmp.rotation.set(Math.sin(o.time * 1.7 + b.ph) * 0.05, b.r, Math.sin(o.time * 2.1 + b.ph) * 0.04, 'YXZ'); tmp.scale.setScalar(1); tmp.updateMatrix(); flw.setMatrixAt(i, tmp.matrix);
      }
      flw.instanceMatrix.needsUpdate = true;
      box.material.color.setScalar(lit); flw.material.color.setScalar(Math.min(1, lit + 0.05));
    }

    // 🪷 연잎·연꽃·개구리 (왕국·창조)
    const pondOn = walk && w.mode !== 'war';
    if (pondOn) { const k = mv(6); if (k !== padKey) { padKey = k; scanPads(mx, mz); } } else { padKey = ''; for (const f of frogs) f.on = false; }
    pad.visible = pondOn && pads.length > 0; lotus.visible = frog.visible = pad.visible;
    if (pad.visible) {
      const wy = w.SEA + 0.925; let nl = 0;
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i], bob = Math.sin(o.time * 1.3 + p.ph) * 0.015, tw = Math.sin(o.time * 0.4 + p.ph) * 0.15;
        tmp.position.set(p.x, wy + bob, p.z); tmp.rotation.set(0, p.r + tw, 0); tmp.scale.setScalar(p.s); tmp.updateMatrix(); pad.setMatrixAt(i, tmp.matrix);
        if (p.fl) { tmp.position.set(p.x + Math.sin(p.r + 2) * 0.12 * p.s, wy + bob + 0.01, p.z + Math.cos(p.r + 2) * 0.12 * p.s); tmp.rotation.set(0, p.r, 0); tmp.scale.setScalar(1.1 + p.s * 0.3); tmp.updateMatrix(); lotus.setMatrixAt(nl++, tmp.matrix); }
      }
      pad.instanceMatrix.needsUpdate = true; lotus.count = nl; lotus.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NFROG; i++) tickFrog(frogs[i], i, dt, o);
      frog.instanceMatrix.needsUpdate = true;
      pad.material.color.setScalar(lit); lotus.material.color.setScalar(Math.min(1, lit + 0.1)); frog.material.color.setScalar(Math.min(1, lit + 0.1));
    }

    // 🐿 다람쥐 (왕국·창조, 낮)
    const sqOn = walk && w.mode !== 'war' && o.L > 0.5;
    if (walk) { const k = mv(6); if (k !== sqKey || re2) { sqKey = k; scanTrees(mx, mz); } } else sqKey = '';
    sq.visible = sqOn && trees.length > 0;
    if (sq.visible) { for (let i = 0; i < NSQ; i++) tickSquirrel(sqs[i], i, dt, o); sq.instanceMatrix.needsUpdate = true; sq.material.color.setScalar(lit); }
    else for (const s of sqs) s.on = false;

    // 🌅 노을빛 물길 (왕국 해질녘·해 뜰 녘)
    const du = walk ? dusk() * (G.Weather && G.Weather.kind ? 0.25 : 1) : 0;
    let showSun = false;
    if (du > 0.03) {
      const C = G.City, DAY = 240, sa = C.t < DAY ? Math.PI * (C.t / DAY) : 0, cp = o.cam.position;
      let dx = Math.cos(sa) * 150, dz = -50; const d = Math.hypot(dx, dz); dx /= d; dz /= d;
      let wc = 0; for (let k = 3; k <= 51; k += 4) if (isWaterTop(cp.x + dx * k, cp.z + dz * k)) wc++;
      if (wc >= 2) {
        showSun = true;
        sun.position.set(cp.x + dx * 3, w.SEA + 0.91, cp.z + dz * 3); sun.rotation.set(0, Math.atan2(dx, dz), 0); sun.scale.set(7, 1, 70);
        sun.material.map.offset.y = -o.time * 0.1; sun.material.opacity = Math.min(1, du * 1.6) * Math.min(1, wc / 4);
      }
    }
    sun.visible = showSun && !Co._hideSun;

    // 🕸 거미줄: 비 온 뒤(물방울 반짝) · 아침엔 이슬
    const wet = G.Pals && G.Pals._dbg ? G.Pals._dbg().wet : 0;
    const C = G.City, morn = C && w.mode === 'kingdom' && (C.t < 60 || C.t > 305) ? 0.6 : 0;
    const wv = Math.max(wet, morn);
    web.visible = walk && webs.length > 0 && w.mode !== 'war' && wv > 0.03;
    if (web.visible) { web.material.uniforms.uWet.value = Math.min(1, wv * 1.5); web.material.uniforms.uL.value = lit; }
  };
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Co.spots = () => { const a = []; if (frog && frog.visible) for (const f of frogs) if (f.on) a.push(['frog', f.x, f.z]); if (sq && sq.visible) for (const s of sqs) if (s.on) a.push(['squirrel', s.x, s.z]); return a; };
})(window.G);
