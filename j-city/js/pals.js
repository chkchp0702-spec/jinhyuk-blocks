// J-City — 물가 오리 가족 · 지붕 위 낮잠 고양이(Zzz) · 비 온 뒤 물웅덩이 반짝 · 밤바다 등대 빛길 · 성벽 방패 문장
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 엄마 오리 1 · 아기 오리 1 · 고양이 1 · Zzz 1 · 물웅덩이 1 · 등대 빛길 1 · 방패 1 (없거나 안 보일 땐 숨김)
window.G = window.G || {};
(function (G) {
  const Pa = G.Pals = {};
  const NFAM = 2, NKID = 4, NCAT = 5, NPUD = 30, NSH = 40;
  const tmp = new THREE.Object3D(), col = new THREE.Color(), SV = new THREE.Vector3();
  const uTime = { value: 0 };
  let mom, kid, cat, zzz, zGeo, zPos, zA, pud, path, shield, shV;
  const fams = [], cats = [], puds = [];
  let wet = 0, catT = 0, shT = 0, lhT = 0, lh = [];
  Pa._dbg = () => ({ fams: fams.map(f => f.on ? [f.x, f.z] : 0), cats: cats.length, wet, puds: puds.filter(p => p.on).length, lh: lh.length, sh: shield ? shield.count : 0, path: path ? [path.visible, path.count, path.material.opacity] : 0 });
  Pa._wet = v => { wet = v; };
  Pa.geo = () => ({ mom: mom && mom.geometry, kid: kid && kid.geometry }); // 🐥 아기 오리 놀이(ducks.js)가 같은 모양을 써요
  Pa._fams = fams; // 오리 뒤 물결(critters.js)이 읽어요

  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    return new THREE.CanvasTexture(c);
  }
  // 여러 조각을 한 몸으로: 색에 해 쪽 밝기를 미리 구워요 (+ 꼬리 흔들 무게 'tail')
  function merge(list) {
    const P = [], C = [], T = [], Ld = new THREE.Vector3(0.5, 0.8, 0.4).normalize(), n = new THREE.Vector3();
    for (const it of list) {
      const g = it.g.index ? it.g.toNonIndexed() : it.g; g.computeVertexNormals();
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      col.setHex(it.c);
      for (let i = 0; i < p.length / 3; i++) {
        P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
        n.set(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]);
        const s = 0.66 + 0.42 * Math.max(0, n.dot(Ld)) + (n.y < -0.5 ? -0.12 : 0);
        C.push(col.r * s, col.g * s, col.b * s);
        T.push(it.tail != null ? it.tail : 0);
      }
      g.dispose(); if (it.g !== g) it.g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('tail', new THREE.Float32BufferAttribute(T, 1));
    return g;
  }
  const ball = (r, sx, sy, sz, x, y, z) => { const g = new THREE.SphereGeometry(r, 10, 7); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
  const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  const cone = (r, h, x, y, z, rx, rz) => { const g = new THREE.ConeGeometry(r, h, 6); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
  const vmat = () => new THREE.MeshBasicMaterial({ vertexColors: true });

  Pa.init = function (scene) {
    // ---------- 🦆 엄마 오리 (앞이 +z): 갈색 몸 · 초록 머리 · 흰 목띠 · 노란 부리 · 파란 날개 줄 ----------
    const M = [
      { g: ball(0.5, 0.56, 0.42, 0.8, 0, 0.2, 0), c: 0x9a7552 },
      { g: ball(0.5, 0.5, 0.22, 0.7, 0, 0.36, -0.04), c: 0xb38a62 },
      { g: cone(0.16, 0.36, 0, 0.36, -0.62, -Math.PI / 2 - 0.5), c: 0x4a3a2c },
      { g: ball(0.5, 0.14, 0.26, 0.55, 0.27, 0.27, -0.06), c: 0x6e5238 }, { g: ball(0.5, 0.14, 0.26, 0.55, -0.27, 0.27, -0.06), c: 0x6e5238 },
      { g: box(0.04, 0.08, 0.2, 0.33, 0.3, -0.12), c: 0x2f62e0 }, { g: box(0.04, 0.08, 0.2, -0.33, 0.3, -0.12), c: 0x2f62e0 },
      { g: ball(0.15, 1, 1.3, 1, 0, 0.5, 0.4), c: 0x9a7552 },
      { g: (() => { const g = new THREE.CylinderGeometry(0.16, 0.17, 0.06, 10); g.translate(0, 0.6, 0.43); return g; })(), c: 0xffffff },
      { g: ball(0.25, 1, 1, 1.05, 0, 0.82, 0.48), c: 0x1f8f52 },
      { g: box(0.17, 0.07, 0.24, 0, 0.77, 0.78), c: 0xffb21a },
      { g: ball(0.05, 1, 1, 1, 0.15, 0.88, 0.64), c: 0x111111 }, { g: ball(0.05, 1, 1, 1, -0.15, 0.88, 0.64), c: 0x111111 },
      { g: ball(0.02, 1, 1, 1, 0.17, 0.9, 0.68), c: 0xffffff }, { g: ball(0.02, 1, 1, 1, -0.13, 0.9, 0.68), c: 0xffffff }
    ];
    mom = new THREE.InstancedMesh(merge(M), vmat(), NFAM);
    mom.count = 0; mom.frustumCulled = false; mom.visible = false; scene.add(mom);
    // ---------- 🐥 아기 오리: 동글동글 노랑 ----------
    const K = [
      { g: ball(0.5, 0.34, 0.28, 0.44, 0, 0.13, 0), c: 0xffdf3c },
      { g: cone(0.08, 0.16, 0, 0.2, -0.24, -Math.PI / 2 - 0.6), c: 0xf5c829 },
      { g: ball(0.5, 0.08, 0.14, 0.24, 0.16, 0.16, -0.02), c: 0xf7cf2a }, { g: ball(0.5, 0.08, 0.14, 0.24, -0.16, 0.16, -0.02), c: 0xf7cf2a },
      { g: ball(0.2, 1, 1, 1, 0, 0.42, 0.18), c: 0xffe866 },
      { g: box(0.13, 0.05, 0.14, 0, 0.39, 0.38), c: 0xff8c1a },
      { g: ball(0.035, 1, 1, 1, 0.1, 0.47, 0.32), c: 0x111111 }, { g: ball(0.035, 1, 1, 1, -0.1, 0.47, 0.32), c: 0x111111 },
      { g: ball(0.07, 1, 1, 1, 0, 0.62, 0.16), c: 0xffe866 } // 머리 위 삐죽 깃털
    ];
    kid = new THREE.InstancedMesh(merge(K), vmat(), NFAM * NKID);
    kid.count = 0; kid.frustumCulled = false; kid.visible = false; scene.add(kid);
    for (let f = 0; f < NFAM; f++) fams.push({ on: false, x: 0, z: 0, a: 0, sp: 0.8, turn: 0, trail: [], tt: 0, ph: f * 2.1 });

    // ---------- 🐈 웅크리고 자는 고양이 (털 색은 고양이마다) ----------
    const F = 0xffffff, Dk = 0xb8b8b8;
    const CT = [
      { g: ball(0.5, 0.62, 0.34, 0.5, 0, 0.18, 0), c: F },
      { g: box(0.08, 0.04, 0.42, -0.1, 0.33, 0), c: Dk }, { g: box(0.08, 0.04, 0.4, -0.26, 0.3, 0), c: Dk }, { g: box(0.08, 0.04, 0.36, 0.08, 0.32, 0), c: Dk },
      { g: ball(0.22, 1.05, 0.9, 1, 0.38, 0.2, 0.16), c: F },
      { g: cone(0.08, 0.16, 0.33, 0.39, 0.06, 0, 0.25), c: F }, { g: cone(0.08, 0.16, 0.36, 0.39, 0.28, 0, 0.25), c: F },
      { g: cone(0.045, 0.09, 0.345, 0.38, 0.06, 0, 0.25), c: 0xffa0b0 }, { g: cone(0.045, 0.09, 0.375, 0.38, 0.28, 0, 0.25), c: 0xffa0b0 },
      { g: box(0.03, 0.018, 0.08, 0.6, 0.23, 0.09), c: 0x222222 }, { g: box(0.03, 0.018, 0.08, 0.6, 0.23, 0.24), c: 0x222222 }, // 감은 눈
      { g: box(0.04, 0.04, 0.05, 0.61, 0.17, 0.165), c: 0xff7f9a }, // 코
      { g: ball(0.07, 1.2, 0.8, 1, 0.42, 0.04, -0.1), c: 0xffffff }, { g: ball(0.07, 1.2, 0.8, 1, 0.5, 0.04, 0.02), c: 0xffffff } // 앞발
    ];
    for (let i = 0; i < 7; i++) { // 꼬리: 몸을 감싸며 앞쪽으로 둥글게
      const a = -2.9 + i * 0.36, r = 0.5;
      CT.push({ g: ball(0.075 - i * 0.003, 1, 1, 1, Math.cos(a) * r * 0.95, 0.07 + i * 0.006, -Math.sin(a) * r * 0.82 - 0.05), c: i === 6 ? Dk : F, tail: (i + 1) / 7 });
    }
    const cm = vmat();
    cm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'attribute float tail; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
        transformed.y *= 1.0 + 0.06 * sin(uTime * 1.5 + ph) * (1.0 - tail);  // 새근새근 숨쉬기
        float w = sin(uTime * 2.2 + ph) * tail * tail;                          // 꼬리 끝 살랑
        transformed.y += max(0.0, w) * 0.12; transformed.x += w * 0.06;`);
    };
    cat = new THREE.InstancedMesh(merge(CT), cm, NCAT);
    for (let i = 0; i < NCAT; i++) cat.setColorAt(i, col.setHex(0xffffff));
    cat.count = 0; cat.frustumCulled = false; cat.visible = false; scene.add(cat);
    // Zzz: 고양이마다 Z 세 개가 둥실 올라가며 사라져요
    const zT = canvasTex(64, 64, (x) => {
      x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = 8; x.strokeStyle = 'rgba(40,60,120,0.9)'; x.strokeText('Z', 32, 34); x.fillStyle = '#fff'; x.fillText('Z', 32, 34);
    });
    zGeo = new THREE.BufferGeometry(); zPos = new Float32Array(NCAT * 3 * 3); zA = new Float32Array(NCAT * 3 * 2);
    zGeo.setAttribute('position', new THREE.BufferAttribute(zPos, 3)); zGeo.setAttribute('aS', new THREE.BufferAttribute(zA, 2));
    zzz = new THREE.Points(zGeo, new THREE.ShaderMaterial({
      uniforms: { map: { value: zT } }, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec2 aS; varying float vA; void main(){ vA = aS.y; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(46.0, aS.x * 520.0 / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying float vA; void main(){ vec4 c = texture2D(map, gl_PointCoord); if (c.a * vA < 0.02) discard; gl_FragColor = vec4(c.rgb, c.a * vA); }'
    }));
    zzz.frustumCulled = false; zzz.visible = false; zzz.renderOrder = 9; scene.add(zzz);

    // ---------- 💧 물웅덩이: 하늘이 비치는 동글동글 물 ----------
    const pT = canvasTex(64, 64, (x) => {
      const blob = (cx, cy, r) => { const g = x.createRadialGradient(cx, cy, r * 0.55, cx, cy, r); g.addColorStop(0, 'rgba(120,165,225,0.95)'); g.addColorStop(1, 'rgba(120,165,225,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
      blob(30, 32, 22); blob(42, 26, 15); blob(22, 40, 14); blob(40, 42, 12);
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 3; x.lineCap = 'round';
      x.beginPath(); x.moveTo(18, 26); x.quadraticCurveTo(26, 18, 36, 18); x.stroke();
      x.lineWidth = 2; x.beginPath(); x.moveTo(34, 44); x.lineTo(44, 40); x.stroke();
    });
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: pT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    pm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.fragmentShader = 'uniform float uTime;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
        float s = sin((vUv.x * 0.8 + vUv.y) * 26.0 - uTime * 2.4);
        gl_FragColor.rgb += vec3(0.22) * smoothstep(0.75, 1.0, s) * gl_FragColor.a; // 반짝 물결
        #include <fog_fragment>`);
    };
    pud = new THREE.InstancedMesh(pg, pm, NPUD);
    pud.count = NPUD; pud.frustumCulled = false; pud.visible = false; pud.renderOrder = 3; scene.add(pud);
    for (let i = 0; i < NPUD; i++) { puds.push({ on: false }); tmp.scale.setScalar(0); tmp.updateMatrix(); pud.setMatrixAt(i, tmp.matrix); }

    // ---------- 🌊 밤바다 등대 빛길: 물 위에 반짝반짝 금빛 길 ----------
    const lT = canvasTex(64, 128, (x, w, h) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i++) { const e = Math.exp(-Math.pow((i - w / 2) / (w * 0.2), 2)); x.fillStyle = `rgb(${(110 * e) | 0},${(85 * e) | 0},${(40 * e) | 0})`; x.fillRect(i, 0, 1, h); } // 은은한 금빛 바탕
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 150; i++) {
        const yy = Math.random() * h, cx = w / 2 + (Math.random() - 0.5) * w * 0.8, len = 6 + Math.random() * 18;
        const e = Math.exp(-Math.pow((cx - w / 2) / (w * 0.24), 2));
        x.fillStyle = `rgba(255,${(205 + Math.random() * 50) | 0},130,${0.25 + 0.75 * e})`;
        x.fillRect(cx - len / 2, yy, len, 2 + Math.random() * 3);
      }
    });
    lT.wrapT = THREE.RepeatWrapping; lT.repeat.set(1, 2);
    const lg = new THREE.PlaneGeometry(1, 1, 1, 8); lg.rotateX(-Math.PI / 2); lg.translate(0, 0, 0.5);
    { const p = lg.attributes.position.array, c = []; for (let i = 0; i < p.length / 3; i++) { const v = 1.5 * Math.pow(1 - p[i * 3 + 2], 1.2); c.push(v, v * 0.92, v * 0.72); } lg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    path = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ map: lT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 2);
    path.count = 0; path.frustumCulled = false; path.visible = false; path.renderOrder = 5; scene.add(path);

    // ---------- 🛡 성벽 방패 문장 (파랑 사자·빨강 용·금 왕관) ----------
    const sT = canvasTex(192, 64, (x) => {
      const V = [['#2f62d6', '#9cc4ff'], ['#d23a3a', '#ffb0a0'], ['#7b3fc4', '#ffd84a']];
      for (let k = 0; k < 3; k++) {
        const ox = k * 64;
        const shape = () => { x.beginPath(); x.moveTo(ox + 8, 6); x.lineTo(ox + 56, 6); x.lineTo(ox + 56, 30); x.quadraticCurveTo(ox + 56, 50, ox + 32, 60); x.quadraticCurveTo(ox + 8, 50, ox + 8, 30); x.closePath(); };
        shape(); x.fillStyle = '#e8b830'; x.fill();
        x.save(); x.translate(ox + 32, 32); x.scale(0.82, 0.84); x.translate(-ox - 32, -32); shape(); x.fillStyle = V[k][0]; x.fill(); x.restore();
        x.fillStyle = V[k][1]; x.fillRect(ox + 30, 12, 4, 40); x.fillRect(ox + 16, 26, 32, 4); // 십자 띠
        x.fillStyle = '#ffe36a'; // 가운데 문장
        if (k === 0) { x.beginPath(); x.arc(ox + 32, 28, 9, 0, 7); x.fill(); x.fillStyle = V[k][0]; x.beginPath(); x.arc(ox + 32, 28, 4, 0, 7); x.fill(); } // 해
        else if (k === 1) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 11; x.lineTo(ox + 32 + Math.cos(a) * r, 28 + Math.sin(a) * r); } x.fill(); } // 별
        else { x.beginPath(); x.moveTo(ox + 22, 34); x.lineTo(ox + 22, 22); x.lineTo(ox + 27, 28); x.lineTo(ox + 32, 19); x.lineTo(ox + 37, 28); x.lineTo(ox + 42, 22); x.lineTo(ox + 42, 34); x.fill(); } // 왕관
      }
    });
    const sg = new THREE.PlaneGeometry(1.5, 1.5);
    shV = new THREE.InstancedBufferAttribute(new Float32Array(NSH), 1); sg.setAttribute('aV', shV);
    const sm = new THREE.MeshBasicMaterial({ map: sT, transparent: true, alphaTest: 0.4 });
    sm.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute float aV;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vUv.x = (vUv.x + aV) / 3.0;');
    };
    shield = new THREE.InstancedMesh(sg, sm, NSH);
    shield.count = 0; shield.frustumCulled = false; shield.visible = false; scene.add(shield);
  };

  // ---------- 오리 ----------
  const W = () => G.W;
  function swim(x, z) { const w = W(); const xi = Math.floor(x), zi = Math.floor(z); return w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  function spawnFam(f, px, pz) {
    const w = W();
    for (let k = 0; k < 14; k++) {
      const x = Math.floor(px + (Math.random() - 0.5) * 56), z = Math.floor(pz + (Math.random() - 0.5) * 56);
      if (x < 3 || z < 3 || x >= w.SX - 3 || z >= w.SZ - 3) continue;
      let ok = true;
      for (let dz = -2; dz <= 2 && ok; dz++) for (let dx = -2; dx <= 2; dx++) if (!swim(x + dx, z + dz)) { ok = false; break; }
      if (!ok) continue;
      f.on = true; f.x = x + 0.5; f.z = z + 0.5; f.a = Math.random() * 6.28; f.trail = []; f.tt = 0;
      for (let i = 0; i < 40; i++) f.trail.push([f.x, f.z, f.a]);
      return;
    }
    f.on = false;
  }
  function tickDucks(dt, o) {
    const w = W(), wy = w.SEA + 0.88 - 0.1;
    let nk = 0;
    for (let fi = 0; fi < NFAM; fi++) {
      const f = fams[fi];
      if (!f.on || Math.hypot(f.x - o.me.x, f.z - o.me.z) > 60) { f.reT = (f.reT || 0) - dt; if (f.reT <= 0) { f.reT = 3; spawnFam(f, o.me.x, o.me.z); } }
      if (!f.on) continue;
      f.ph += dt;
      // 앞이 물이 아니면 돌아요 (가끔은 그냥 방향을 바꿔요)
      const ax = f.x + Math.sin(f.a) * 1.6, az = f.z + Math.cos(f.a) * 1.6;
      if (!swim(ax, az)) f.turn = (f.turn < 0 ? -1 : 1) * 1.8;
      else if (Math.random() < dt * 0.3) f.turn = (Math.random() - 0.5) * 1.6;
      else f.turn *= Math.pow(0.4, dt);
      f.a += f.turn * dt;
      const sp = swim(ax, az) ? 0.75 + Math.sin(f.ph * 0.7) * 0.2 : 0.1;
      const nx = f.x + Math.sin(f.a) * sp * dt, nz = f.z + Math.cos(f.a) * sp * dt;
      if (swim(nx, nz)) { f.x = nx; f.z = nz; }
      f.tt += dt;
      if (f.tt > 0.12) { f.tt = 0; f.trail.unshift([f.x, f.z, f.a]); f.trail.length = 40; }
      tmp.position.set(f.x, wy + Math.sin(f.ph * 2.2) * 0.03, f.z); tmp.rotation.set(Math.sin(f.ph * 1.7) * 0.05, f.a, Math.sin(f.ph * 2.2) * 0.04); tmp.scale.setScalar(1); tmp.updateMatrix();
      mom.setMatrixAt(fi, tmp.matrix);
      for (let k = 0; k < NKID; k++) {
        const t = f.trail[Math.min(39, 6 + k * 6)], wob = Math.sin(f.ph * 3 + k * 1.3);
        tmp.position.set(t[0] + Math.cos(t[2]) * wob * 0.12, wy + 0.04 + Math.abs(Math.sin(f.ph * 3.4 + k)) * 0.04, t[1] - Math.sin(t[2]) * wob * 0.12);
        tmp.rotation.set(0, t[2] + wob * 0.15, 0); tmp.scale.setScalar(1); tmp.updateMatrix();
        kid.setMatrixAt(nk++, tmp.matrix);
      }
    }
    mom.count = NFAM; kid.count = nk;
    for (let fi = 0; fi < NFAM; fi++) if (!fams[fi].on) { tmp.scale.setScalar(0); tmp.position.set(0, -50, 0); tmp.updateMatrix(); mom.setMatrixAt(fi, tmp.matrix); }
    mom.instanceMatrix.needsUpdate = kid.instanceMatrix.needsUpdate = true;
  }

  // ---------- 고양이: 집 지붕 꼭대기에서 낮잠 ----------
  const FUR = [0xffb46a, 0xc9c9d2, 0xfff1dc, 0x8a8a98, 0xf0c890];
  function scanCats(px, pz) {
    const w = W(); cats.length = 0;
    if (w.mode !== 'kingdom') return;
    const list = [];
    if (G.City) for (const b of G.City.blds) list.push(b);
    if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
    const hs = [];
    for (const b of list) {
      if (b.t !== 'house' || b.y == null || Math.abs(b.x - px) > 60 || Math.abs(b.z - pz) > 60) continue;
      if (hash(b.x, b.z, 4) > 0.6) continue; // 집 열 채 중 여섯 채쯤에 고양이가 살아요
      const X = b.x + 2, Y = b.y + 6, Z = b.z + 2;
      if (!w.get(X, Y, Z) || w.get(X, Y + 1, Z)) continue;
      hs.push({ x: X + 0.5, y: Y + 1, z: Z + 0.5, r: hash(b.x, b.z, 7) * 6.28, c: FUR[(hash(b.x, b.z, 9) * FUR.length) | 0], d: (b.x - px) ** 2 + (b.z - pz) ** 2 });
    }
    hs.sort((a, b) => a.d - b.d);
    for (let i = 0; i < Math.min(NCAT, hs.length); i++) {
      const c = hs[i]; cats.push(c);
      tmp.position.set(c.x, c.y, c.z); tmp.rotation.set(0, c.r, 0); tmp.scale.setScalar(1.25); tmp.updateMatrix();
      cat.setMatrixAt(i, tmp.matrix); cat.setColorAt(i, col.setHex(c.c));
    }
    cat.count = cats.length; cat.instanceMatrix.needsUpdate = true; if (cat.instanceColor) cat.instanceColor.needsUpdate = true;
  }
  function tickZzz(time) {
    let n = 0;
    for (let i = 0; i < cats.length; i++) {
      const c = cats[i];
      for (let k = 0; k < 3; k++) {
        const t = (time * 0.32 + k / 3 + i * 0.17) % 1;
        zPos[n * 3] = c.x + Math.sin(c.r + 1.2) * 0.3 + t * 0.5 + Math.sin(t * 9 + i) * 0.1;
        zPos[n * 3 + 1] = c.y + 0.7 + t * 1.6;
        zPos[n * 3 + 2] = c.z + Math.cos(c.r + 1.2) * 0.3 + t * 0.2;
        zA[n * 2] = 0.25 + t * 0.4; zA[n * 2 + 1] = Math.sin(t * Math.PI) * 0.95;
        n++;
      }
    }
    zGeo.setDrawRange(0, n); zGeo.attributes.position.needsUpdate = true; zGeo.attributes.aS.needsUpdate = true;
  }

  // ---------- 물웅덩이 ----------
  function spawnPud(p, px, pz) {
    const w = W(), B = w.B;
    for (let k = 0; k < 6; k++) {
      const x = Math.floor(px + (Math.random() - 0.5) * 34), z = Math.floor(pz + (Math.random() - 0.5) * 34);
      if (x < 2 || z < 2 || x >= w.SX - 2 || z >= w.SZ - 2) continue;
      const y = w.topSolid(x, z), v = w.get(x, y, z);
      if (y <= w.SEA || !(v === B.GRASS || v === B.DIRT || v === B.ROAD || v === B.COBBLE)) continue;
      if (w.get(x, y + 1, z) || w.topSolid(x + 1, z) !== y || w.topSolid(x, z + 1) !== y || w.topSolid(x + 1, z + 1) !== y || w.get(x + 1, y + 1, z + 1)) continue;
      p.on = true; p.x = x + 1; p.z = z + 1; p.y = y + 1.015; p.s = 1.4 + Math.random() * 1.6; p.r = Math.random() * 6.28; p.e = 0.7 + Math.random() * 0.5;
      tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, p.r, 0); tmp.scale.set(p.s * p.e, 1, p.s); tmp.updateMatrix(); p.m = tmp.matrix.clone();
      return;
    }
    p.on = false;
  }

  // ---------- 성벽 방패 ----------
  function scanShields(px, pz) {
    const w = W(), list = [];
    if (w.mode === 'war') {
      const z0 = w.SZ / 2 - 5;
      for (const s of [0, 1]) { const x = s === 0 ? 6 : w.SX - 17, y = w.topSolid(x + 5, z0 + 5) - 11; if (w.get(x + 5, y + 11, z0 + 5) === w.B.GOLD) list.push({ x, z: z0, y, v: s }); }
    } else if (w.mode === 'kingdom') {
      const all = [];
      if (G.City) for (const b of G.City.blds) all.push(b);
      if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) all.push(b);
      for (const b of all) if (b.t === 'castle' && b.y != null && Math.abs(b.x - px) < 90 && Math.abs(b.z - pz) < 90) list.push({ x: b.x, z: b.z, y: b.y, v: 2 });
    }
    let n = 0;
    for (const c of list) {
      const yy = c.y + 3, sides = [ // [바깥 면 위치, 방향]
        (u) => [c.x + u + 0.5, c.z - 0.04, Math.PI, c.x + u, c.z],
        (u) => [c.x + u + 0.5, c.z + 11.04, 0, c.x + u, c.z + 10],
        (u) => [c.x - 0.04, c.z + u + 0.5, -Math.PI / 2, c.x, c.z + u],
        (u) => [c.x + 11.04, c.z + u + 0.5, Math.PI / 2, c.x + 10, c.z + u]];
      for (const f of sides) for (const u of [2, 5, 8]) {
        if (n >= NSH) break;
        const [x, z, r, bx, bz] = f(u);
        if (!w.get(bx, yy, bz) || (f === sides[0] && u === 5)) continue; // 성문 위는 비워요
        tmp.position.set(x, yy + 0.5, z); tmp.rotation.set(0, r, 0); tmp.scale.setScalar(1); tmp.updateMatrix();
        shield.setMatrixAt(n, tmp.matrix); shV.array[n] = c.v; n++;
      }
    }
    shield.count = n; shield.instanceMatrix.needsUpdate = true; shV.needsUpdate = true;
  }

  Pa.update = function (dt, o) {
    if (!mom) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, lit = Math.min(1, o.L + 0.15);
    // 🦆 오리 가족 (걷는 동안, 밝을 때)
    const ducks = walk && o.L > 0.22 && w.mode !== 'war';
    mom.visible = kid.visible = ducks;
    if (ducks) { tickDucks(dt, o); mom.material.color.setScalar(lit); kid.material.color.setScalar(lit); }
    else if (w.mode === 'war') for (const f of fams) f.on = false;
    // 🐈 고양이
    catT -= dt;
    if (catT <= 0) { catT = 2.5; scanCats(o.me.x, o.me.z); }
    cat.visible = cats.length > 0;
    zzz.visible = cat.visible && walk;
    if (cat.visible) { cat.material.color.setScalar(Math.min(1, o.L + 0.25)); if (zzz.visible) tickZzz(o.time); }
    // 💧 물웅덩이: 비가 오면 생기고, 그치면 천천히 말라요
    if (G.Weather && G.Weather.kind === 'rain') wet = Math.min(1, wet + dt / 18); else wet = Math.max(0, wet - dt / 140);
    if (w.mode === 'war') wet = Math.min(wet, 0);
    pud.visible = wet > 0.01 && walk;
    if (pud.visible) {
      for (let i = 0; i < NPUD; i++) {
        const p = puds[i];
        if (!p.on || Math.abs(p.x - o.me.x) > 26 || Math.abs(p.z - o.me.z) > 26) spawnPud(p, o.me.x, o.me.z);
        if (p.on) { tmp.matrix.copy(p.m); const k = 0.35 + 0.65 * Math.min(1, wet * 1.4); tmp.matrix.scale(SV.set(k, 1, k)); pud.setMatrixAt(i, tmp.matrix); }
        else { tmp.position.set(0, -50, 0); tmp.scale.setScalar(0); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); pud.setMatrixAt(i, tmp.matrix); }
      }
      pud.instanceMatrix.needsUpdate = true;
      pud.material.opacity = Math.min(1, wet * 2) * 0.85;
      col.setRGB(0.55 + 0.45 * o.L, 0.6 + 0.4 * o.L, 0.75 + 0.25 * o.L); pud.material.color.copy(col);
    } else if (wet <= 0) for (const p of puds) p.on = false;
    // 🌊 등대 빛길 (밤, 왕국)
    lhT -= dt;
    if (lhT <= 0) { lhT = 1.5; lh = w.mode === 'kingdom' && G.Harbor && G.Harbor._dbg ? G.Harbor._dbg().spots : []; }
    const on = o.night > 0.05 && lh.length > 0 && w.mode === 'kingdom';
    path.visible = on;
    if (on) {
      const cp = o.cam.position;
      for (let i = 0; i < lh.length; i++) {
        const s = lh[i], lx = s.x + 0.5, lz = s.z + 0.5, dx = cp.x - lx, dz = cp.z - lz, d = Math.hypot(dx, dz) || 1;
        const th = o.time * 0.9 + i * 1.3, al = Math.abs((dx / d) * Math.cos(th) - (dz / d) * Math.sin(th)); // 빛줄기가 나를 비출 때 더 환하게
        const len = Math.min(40, Math.max(10, d * 0.9));
        tmp.position.set(lx + dx / d * 1.6, w.SEA + 0.9, lz + dz / d * 1.6); tmp.rotation.set(0, Math.atan2(dx, dz), 0);
        tmp.scale.set(3 + 2.5 * Math.pow(al, 6), 1, len); tmp.updateMatrix(); path.setMatrixAt(i, tmp.matrix);
      }
      path.count = lh.length; path.instanceMatrix.needsUpdate = true;
      path.material.map.offset.y = -o.time * 0.12;
      path.material.opacity = Math.min(1, o.night * 1.3) * 0.9;
    }
    // 🛡 방패
    shT -= dt;
    if (shT <= 0) { shT = 3; scanShields(o.me.x, o.me.z); }
    shield.visible = shield.count > 0;
    if (shield.visible) shield.material.color.setScalar(Math.min(1, o.L + 0.2));
  };
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Pa.spots = () => { const a = []; if (mom && mom.visible) for (const f of fams) if (f.on) a.push(['duck', f.x, f.z]); if (cat && cat.visible) for (const c of cats) a.push(['cat', c.x, c.z]); return a; };
})(window.G);
