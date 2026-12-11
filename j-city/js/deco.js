// J-City — 꾸미기: 밤하늘 은하수·반짝 별·별똥별 / 집 굴뚝과 몽글몽글 연기(공장·발전소 연기도) / 경비탑·성 꼭대기 깃발 펄럭(형제가 그린 깃발·광장 깃대) / 비 올 때 물·땅 위 동그란 물결
// 모두 블록이 아닌 장식이라 저장·함께하기·건물 모양과 상관없어요.
// 그리기 호출: 은하수 1 · 별똥별 1 · 굴뚝 1 · 연기 1 · 깃발 1 · 빗물결 1 (모두 한 몸, 처음에 한 번 만들고 계속 재사용)
window.G = window.G || {};
(function (G) {
  const D = G.Deco = {};
  D._dbg = () => ({ rips: rips.filter(r => r.life > 0).length, puffs: puffs.filter(p => p.life > 0).length, flags: flags.length, chims: chims.length });
  const tmp = new THREE.Object3D(), col = new THREE.Color(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
  const uTime = { value: 0 };
  const WIND = 0.7, WX = Math.cos(WIND), WZ = -Math.sin(WIND); // 바람 방향 (깃발·연기가 같은 쪽으로)
  let galaxy, galU, shoot, shGeo, shPos, shCol, chim, smoke, smGeo, smPos, smSize, smAlpha, smGray, smU, flag, flagU, rip, ripMat;
  const NSH = 4, NSM = 260, NCH = 40, NFL = 40, NRP = 110, NOWN = 12;
  const own = {}; // 형제가 그린 깃발 { jh, jy }
  const shots = [], puffs = [], rips = [];
  let emit = [], flags = [], chims = [];

  function hash(x, z, k) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    return new THREE.CanvasTexture(c);
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }

  // 깃발 재질: 막대·꼭지·펄럭이는 천 (plain = 제비꼬리 없이 네모)
  function flagMat(map, plain) {
    const fm = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
    fm.customProgramCacheKey = () => plain ? 'flag-plain' : 'flag';
    fm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float part; varying float vPart; varying float vShade;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vPart = part; vShade = 1.0;
        if (part > 0.5 && part < 1.5) {
          float ph = 0.0;
          #ifdef USE_INSTANCING
          ph = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 1.1;
          #endif
          float k = clamp(position.x / 1.45, 0.0, 1.0);
          float s = position.x * 3.4 - uTime * 6.5 + ph;
          transformed.z += sin(s) * 0.22 * k + sin(s * 1.7 + 1.0) * 0.05 * k;
          transformed.y += sin(position.x * 2.1 - uTime * 4.0 + ph) * 0.04 * k - 0.08 * k * k;
          vShade = 0.78 + 0.22 * cos(s);
        }`);
      sh.fragmentShader = 'varying float vPart; varying float vShade;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `
          ${plain ? '' : 'if (vPart > 0.5 && vPart < 1.5 && vUv.x > 0.8 && abs(vUv.y - 0.5) < (vUv.x - 0.8) * 1.7) discard;'}
          vec4 tx = texture2D(map, vUv);
          vec3 fc = vec3(1.0);
          #if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
          fc = vColor;
          #endif
          vec3 bc = vPart < 0.5 ? vec3(0.46, 0.36, 0.26) : vPart > 1.5 ? vec3(1.0, 0.82, 0.25) : mix(fc, tx.rgb, tx.a) * vShade;
          diffuseColor.rgb *= bc;`)
        .replace('#include <color_fragment>', '');
    };
    return fm;
  }

  D.init = function (scene) {
    const PR = Math.min(window.devicePixelRatio || 1, 1.5);
    // ---------- 은하수: 하늘을 가로지르는 별 띠 + 보랏빛 구름 + 반짝이는 색별 ----------
    const gp = [], gc = [], gs = [], gph = [];
    const rot = new THREE.Euler(1.05, 0.5, 0.35), q = new THREE.Quaternion().setFromEuler(rot);
    const add = (x, y, z, c, s) => { v1.set(x, y, z).applyQuaternion(q); if (v1.y < 10) return false; gp.push(v1.x, v1.y, v1.z); gc.push(c.r, c.g, c.b); gs.push(s * PR); gph.push(Math.random() * 40); return true; };
    const SC = [0xffffff, 0xcfe0ff, 0xfff1c9, 0xffd0e8, 0xbfe9ff];
    for (let i = 0; i < 1500; i++) { // 띠 안 작은 별 (가운데로 갈수록 빽빽)
      const a = Math.random() * Math.PI * 2, b = gauss() * 0.22, r = 170;
      col.setHex(SC[(Math.random() * SC.length) | 0]).multiplyScalar(0.55 + Math.random() * 0.45);
      add(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r, col, 1.1 + Math.random() * 1.6);
    }
    const NC = [0x7a5cff, 0x4f8dff, 0xff6fb5, 0x9a6bff, 0x55c8ff];
    for (let i = 0; i < 170; i++) { // 은하수 구름 (크고 흐릿하게)
      const a = Math.random() * Math.PI * 2, b = gauss() * 0.12, r = 172;
      col.setHex(NC[(Math.random() * NC.length) | 0]).multiplyScalar(0.15 + Math.random() * 0.12);
      add(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r, col, 34 + Math.random() * 34);
    }
    for (let i = 0; i < 70; i++) { // 하늘 곳곳 크게 반짝이는 별 (십자 빛)
      const a = Math.random() * Math.PI * 2, b = 0.12 + Math.random() * 1.3, r = 168;
      col.setHex(SC[(Math.random() * SC.length) | 0]);
      v1.set(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r);
      gp.push(v1.x, v1.y, v1.z); gc.push(col.r, col.g, col.b); gs.push((7 + Math.random() * 5) * PR); gph.push(Math.random() * 40);
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    gg.setAttribute('aCol', new THREE.Float32BufferAttribute(gc, 3));
    gg.setAttribute('aSize', new THREE.Float32BufferAttribute(gs, 1));
    gg.setAttribute('aPh', new THREE.Float32BufferAttribute(gph, 1));
    galU = { uTime, uOp: { value: 0 } };
    galaxy = new THREE.Points(gg, new THREE.ShaderMaterial({
      uniforms: galU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aCol; attribute float aSize; attribute float aPh; uniform float uTime; varying vec3 vC; varying float vS;
        void main(){ vC = aCol; vS = aSize;
          float tw = aSize > 20.0 ? 1.0 : 0.55 + 0.45 * sin(uTime * (1.5 + fract(aPh) * 3.0) + aPh);
          vC *= tw; gl_PointSize = aSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uOp; varying vec3 vC; varying float vS;
        void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; float a;
          if (vS > 20.0) a = pow(max(0.0, 1.0 - r), 2.0);
          else if (vS > 6.0) a = max(pow(max(0.0, 1.0 - r), 3.0), max(0.0, 1.0 - abs(p.x) * 16.0) * max(0.0, 1.0 - r) + max(0.0, 1.0 - abs(p.y) * 16.0) * max(0.0, 1.0 - r));
          else a = smoothstep(1.0, 0.3, r);
          gl_FragColor = vec4(vC, a * uOp); }`
    }));
    galaxy.frustumCulled = false; galaxy.visible = false; galaxy.renderOrder = -1; scene.add(galaxy);

    // ---------- 별똥별: 빛나는 꼬리 (넓은 빛 + 가는 심지) ----------
    shGeo = new THREE.BufferGeometry(); shPos = new Float32Array(NSH * 6 * 3); shCol = new Float32Array(NSH * 6 * 3);
    shGeo.setAttribute('position', new THREE.BufferAttribute(shPos, 3)); shGeo.setAttribute('color', new THREE.BufferAttribute(shCol, 3));
    shoot = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    shoot.frustumCulled = false; shoot.visible = false; shoot.renderOrder = 0; scene.add(shoot);
    for (let i = 0; i < NSH; i++) shots.push({ on: false });

    // ---------- 굴뚝: 집·나무꾼 오두막 지붕 위 작은 벽돌 굴뚝 ----------
    const cg = new THREE.BoxGeometry(0.56, 1.1, 0.56).toNonIndexed(); cg.translate(0, 0.55, 0);
    const cap = new THREE.BoxGeometry(0.72, 0.16, 0.72).toNonIndexed(); cap.translate(0, 1.1, 0);
    const cc = [], SH = [0.85, 0.7, 1, 0.5, 0.92, 0.78];
    const merged = new THREE.BufferGeometry(), P = [];
    for (const [g, c] of [[cg, 0xb2563f], [cap, 0x5c5f66]]) {
      const p = g.attributes.position.array; col.setHex(c);
      for (let i = 0; i < p.length / 3; i++) { P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); const s = SH[Math.floor(i / 6)]; cc.push(col.r * s, col.g * s, col.b * s); }
      g.dispose();
    }
    merged.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); merged.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    chim = new THREE.InstancedMesh(merged, new THREE.MeshBasicMaterial({ vertexColors: true }), NCH);
    chim.count = 0; chim.frustumCulled = false; scene.add(chim);

    // ---------- 연기: 몽글몽글 커지며 바람 쪽으로 흩어져요 ----------
    smGeo = new THREE.BufferGeometry(); smPos = new Float32Array(NSM * 3); smSize = new Float32Array(NSM); smAlpha = new Float32Array(NSM); smGray = new Float32Array(NSM);
    smGeo.setAttribute('position', new THREE.BufferAttribute(smPos, 3)); smGeo.setAttribute('aSize', new THREE.BufferAttribute(smSize, 1));
    smGeo.setAttribute('aAlpha', new THREE.BufferAttribute(smAlpha, 1)); smGeo.setAttribute('aGray', new THREE.BufferAttribute(smGray, 1));
    smGeo.setDrawRange(0, 0);
    const puffT = canvasTex(64, 64, x => {
      for (const [cx, cy, r] of [[32, 34, 20], [22, 28, 13], [42, 26, 14], [30, 20, 12], [40, 40, 12], [22, 40, 11]]) {
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.6, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      }
    });
    smU = { uMap: { value: puffT }, uH: { value: 300 }, uCol: { value: new THREE.Color(1, 1, 1) }, uFogN: { value: 40 }, uFogF: { value: 100 } };
    smoke = new THREE.Points(smGeo, new THREE.ShaderMaterial({
      uniforms: smU, transparent: true, depthWrite: false,
      vertexShader: `attribute float aSize; attribute float aAlpha; attribute float aGray; uniform float uH; uniform float uFogN; uniform float uFogF; varying float vA; varying float vG;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = max(0.5, -mv.z);
          gl_PointSize = min(220.0, aSize * projectionMatrix[1][1] * uH / d);
          vA = aAlpha * (1.0 - smoothstep(uFogN, uFogF, d)); vG = aGray; }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uCol; varying float vA; varying float vG;
        void main(){ vec4 t = texture2D(uMap, gl_PointCoord); if (t.a * vA < 0.01) discard; gl_FragColor = vec4(uCol * vG, t.a * vA); }`
    }));
    smoke.frustumCulled = false; smoke.renderOrder = 6; scene.add(smoke);
    for (let i = 0; i < NSM; i++) puffs.push({ life: 0 });

    // ---------- 깃발: 막대 + 바람에 펄럭이는 제비꼬리 깃발 + 금빛 꼭지 ----------
    const FP = [], FU = [], FA = [];
    const pushBox = (w, h, d, x, y, z, part) => {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
      const p = g.attributes.position.array;
      for (let i = 0; i < p.length / 3; i++) { FP.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); FU.push(0, 0); FA.push(part); }
      g.dispose();
    };
    pushBox(0.09, 2.7, 0.09, 0, 1.35, 0, 0); pushBox(0.2, 0.2, 0.2, 0, 2.78, 0, 2);
    const FL = 1.4, FH = 0.85, SX = 12, SY = 2, Y0 = 1.75;
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
      const x0 = 0.05 + FL * i / SX, x1 = 0.05 + FL * (i + 1) / SX, y0 = Y0 + FH * j / SY, y1 = Y0 + FH * (j + 1) / SY;
      const u0 = i / SX, u1 = (i + 1) / SX, w0 = j / SY, w1 = (j + 1) / SY;
      FP.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x0, y1, 0);
      FU.push(u0, w0, u1, w0, u1, w1, u0, w0, u1, w1, u0, w1);
      for (let k = 0; k < 6; k++) FA.push(1);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(FP, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(FU, 2)); fg.setAttribute('part', new THREE.Float32BufferAttribute(FA, 1));
    const flagT = canvasTex(64, 32, x => { // 별 무늬 + 아래 흰 줄 (알파 = 무늬 자리)
      x.clearRect(0, 0, 64, 32);
      x.fillStyle = 'rgba(255,255,255,0.95)'; x.fillRect(0, 3, 64, 3);
      x.fillStyle = 'rgba(255,214,70,1)'; x.fillRect(0, 0, 64, 3);
      const star = (cx, cy, R, r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); };
      x.fillStyle = 'rgba(255,214,70,1)'; star(22, 18, 10, 4.2); x.fill();
      x.fillStyle = 'rgba(255,255,255,1)'; star(22, 18, 6.5, 2.7); x.fill();
    });
    flagT.magFilter = THREE.LinearFilter;
    flagU = uTime;
    flag = new THREE.InstancedMesh(fg, flagMat(flagT, false), NFL);
    for (let i = 0; i < NFL; i++) flag.setColorAt(i, col.setHex(0xe23b3b));
    flag.count = 0; flag.frustumCulled = false; scene.add(flag);
    // 🚩 형제가 그린 마을 깃발: 사람마다 그림 1장 + 한 몸 (네모 깃발이라 그림이 다 보여요)
    for (const w of ['jh', 'jy']) {
      const cv = document.createElement('canvas'); cv.width = 10; cv.height = 6;
      const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
      const m = new THREE.InstancedMesh(fg, flagMat(t, true), NOWN);
      for (let i = 0; i < NOWN; i++) m.setColorAt(i, col.setHex(0xffffff));
      m.count = 0; m.frustumCulled = false; scene.add(m);
      own[w] = { cv, t, m, key: null, list: [] };
    }


    // ---------- 빗물결: 물·땅 위에 퍼지는 동그라미 ----------
    const ringT = canvasTex(64, 64, x => {
      x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 3.5; x.beginPath(); x.arc(32, 32, 27, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = 2.5; x.beginPath(); x.arc(32, 32, 16, 0, 7); x.stroke();
    });
    const rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-Math.PI / 2);
    ripMat = new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    rip = new THREE.InstancedMesh(rg, ripMat, NRP);
    for (let i = 0; i < NRP; i++) rip.setColorAt(i, col.setRGB(0, 0, 0));
    rip.count = 0; rip.frustumCulled = false; rip.renderOrder = 4; scene.add(rip);
    for (let i = 0; i < NRP; i++) rips.push({ life: 0 });
  };

  // ---------- 건물 둘레 찾기: 굴뚝·연기 나올 곳, 깃발 꽂을 곳 ----------
  const KC = [0xe23b3b, 0x2f7de1, 0xffc928, 0x3cbf5a, 0x9b5cf0, 0xff8a2a];
  function scanBlds(fx, fz) {
    const W = G.W, list = [];
    if (W.mode === 'war') {
      const z0 = W.SZ / 2 - 5;
      for (const s of [0, 1]) list.push({ t: 'castle', x: s === 0 ? 6 : W.SX - 17, z: z0, war: s });
    } else {
      const meW = G.ui && G.ui.who ? G.ui.who() : null;
      if (G.City) for (const b of G.City.blds) list.push(meW ? Object.assign({ who: meW }, b) : b);
      if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
    }
    emit = []; flags = []; chims = [];
    // 🚩 형제가 그린 깃발 (왕국만): 그림이 바뀌었으면 다시 그려요
    const kingdom = W.mode === 'kingdom' && G.Fun && G.Fun.flagOf;
    for (const w in own) {
      const o = own[w]; o.list = [];
      const f = kingdom ? G.Fun.flagOf(w) : null; o.on = !!f;
      if (f && f !== o.key) {
        const g = o.cv.getContext('2d');
        for (let i = 0; i < 60; i++) { g.fillStyle = G.Fun.FLAG_COLS[+f[i]] || '#fff'; g.fillRect(i % 10, (i / 10) | 0, 1, 1); }
        o.key = f; o.t.needsUpdate = true;
      }
    }
    // 내 깃발 자리: 그 사람 깃발이 있으면 그 그림으로, 없으면 원래 별 깃발
    const put = (f, b) => { const o = b && b.who && own[b.who]; if (o && o.on) o.list.push(f); else flags.push(f); };
    // 마을 광장 깃대 (그린 깃발이 있는 사람만)
    if (kingdom) for (const w in own) if (own[w].on) {
      const t = W.TOWNS[w === 'jy' ? 1 : 0], x = t.x + W.TOWN / 2 - 4, z = t.z + W.TOWN / 2 - 4;
      if (Math.abs(x - fx) < 70 && Math.abs(z - fz) < 70) own[w].list.push([x + 0.5, W.topSolid(x, z) + 1, z + 0.5, 1.6]);
    }
    const near = b => Math.abs(b.x - fx) < 70 && Math.abs(b.z - fz) < 70;
    for (const b of list) {
      if (!near(b)) continue;
      let y = b.y;
      if (b.war != null) { y = W.topSolid(b.x + 5, b.z + 5) - 11; if (W.get(b.x + 5, y + 11, b.z + 5) !== W.B.GOLD) continue; }
      if (y == null) continue;
      const X = b.x, Z = b.z, has = (x, yy, z) => W.get(X + x, y + yy, Z + z) > 0;
      if (b.t === 'house' && has(3, 5, 3) && !has(3, 6, 3)) { chims.push([X + 3.5, y + 6, Z + 3.5]); emit.push({ x: X + 3.5, y: y + 7.35, z: Z + 3.5, k: 0, t: hash(X, Z, 3) }); }
      else if (b.t === 'lumber' && has(2, 5, 2) && !has(2, 6, 2)) { chims.push([X + 2.5, y + 6, Z + 2.5]); emit.push({ x: X + 2.5, y: y + 7.35, z: Z + 2.5, k: 0, t: hash(X, Z, 3) }); }
      else if (b.t === 'factory' && has(5, 10, 5)) emit.push({ x: X + 5.5, y: y + 11.2, z: Z + 5.5, k: 1, t: hash(X, Z, 3) });
      else if (b.t === 'power') { if (has(0, 9, 0)) emit.push({ x: X + 0.5, y: y + 10.2, z: Z + 0.5, k: 2, t: hash(X, Z, 3) }); if (has(5, 9, 5)) emit.push({ x: X + 5.5, y: y + 10.2, z: Z + 5.5, k: 2, t: hash(X, Z, 5) }); }
      else if (b.t === 'tower' && has(1, 8, 1) && !has(1, 9, 1)) put([X + 1.5, y + 9, Z + 1.5, 1, KC[(hash(X, Z, 9) * KC.length) | 0]], b);
      else if (b.t === 'castle') {
        const c = b.war != null ? (b.war === 0 ? 0x2f6fd6 : 0xd64a4a) : null;
        if (has(5, 11, 5)) put([X + 5.5, y + 12, Z + 5.5, 1.5, c != null ? c : 0xe23b3b], b);
        for (const [x, z] of [[0, 0], [8, 0], [0, 8], [8, 8]]) if (has(x + 1, 9, z + 1)) put([X + x + 1.5, y + 10, Z + z + 1.5, 1, c != null ? c : KC[(1 + ((x + z) >> 3)) % KC.length]], b);
      }
    }
    // 가까운 것부터
    const d2 = p => (p[0] - fx) ** 2 + (p[2] - fz) ** 2;
    chims.sort((a, b) => d2(a) - d2(b)); flags.sort((a, b) => d2(a) - d2(b));
    emit.sort((a, b) => ((a.x - fx) ** 2 + (a.z - fz) ** 2) - ((b.x - fx) ** 2 + (b.z - fz) ** 2)); emit.length = Math.min(emit.length, 24);
    const nc = Math.min(NCH, chims.length);
    for (let i = 0; i < nc; i++) { tmp.position.set(chims[i][0], chims[i][1], chims[i][2]); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); chim.setMatrixAt(i, tmp.matrix); }
    chim.count = nc; chim.instanceMatrix.needsUpdate = true;
    const nf = Math.min(NFL, flags.length);
    for (let i = 0; i < nf; i++) {
      const f = flags[i]; tmp.position.set(f[0], f[1], f[2]); tmp.rotation.set(0, WIND, 0); tmp.scale.setScalar(f[3]); tmp.updateMatrix();
      flag.setMatrixAt(i, tmp.matrix); flag.setColorAt(i, col.setHex(f[4]));
    }
    flag.count = nf; flag.instanceMatrix.needsUpdate = true; if (flag.instanceColor) flag.instanceColor.needsUpdate = true;
    for (const w in own) {
      const o = own[w], L = o.list; L.sort((a, b) => d2(a) - d2(b));
      const n = Math.min(NOWN, L.length);
      for (let i = 0; i < n; i++) { tmp.position.set(L[i][0], L[i][1], L[i][2]); tmp.rotation.set(0, WIND, 0); tmp.scale.setScalar(L[i][3]); tmp.updateMatrix(); o.m.setMatrixAt(i, tmp.matrix); }
      o.m.count = n; o.m.instanceMatrix.needsUpdate = true;
    }
  }
  D.refresh = () => { reT = 0; };

  function spawnShot() {
    const s = shots.find(q => !q.on); if (!s) return;
    const az = Math.random() * Math.PI * 2, el = 0.55 + Math.random() * 0.6, r = 150;
    s.on = true; s.age = 0; s.life = 0.8 + Math.random() * 0.7; s.len = 22 + Math.random() * 18; s.w = 0.55 + Math.random() * 0.35;
    s.p = new THREE.Vector3(Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r);
    const side = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az)).multiplyScalar(Math.random() < 0.5 ? 1 : -1);
    s.d = side.multiplyScalar(0.9).add(new THREE.Vector3(0, -0.45, 0)).normalize();
    s.v = 85 + Math.random() * 40;
    s.c = Math.random() < 0.25 ? [1, 0.85, 0.55] : Math.random() < 0.3 ? [0.75, 1, 0.85] : [0.75, 0.88, 1];
  }

  let lastX = -999, lastZ = -999, reT = 0, shotT = 3, burst = 0, ripAcc = 0;
  D.update = function (dt, o) {
    const W = G.W, cam = o.cam, cp = cam.position;
    uTime.value = o.time;
    const WX_ = G.Weather || {}, dark = WX_.dark || 0;
    const fx = o.cityView ? cp.x : o.me.x, fz = o.cityView ? cp.z - (cp.y - 14) * 0.7 : o.me.z;

    // ----- 밤하늘 -----
    const op = Math.max(0, Math.min(1, (0.75 - o.L) / 0.37)) * (1 - dark * 0.85);
    galaxy.visible = op > 0.02;
    if (galaxy.visible) { galU.uOp.value = op; galaxy.position.copy(cp); galaxy.rotation.y = o.time * 0.004; }
    if (op > 0.5 && !o.cityView) {
      shotT -= dt;
      if (shotT <= 0) {
        spawnShot();
        if (burst > 0) { burst--; shotT = 0.35 + Math.random() * 0.5; }
        else { shotT = 3 + Math.random() * 6; if (Math.random() < 0.15) burst = 4; } // 가끔 별똥별 비!
      }
    }
    let any = false;
    for (let i = 0; i < NSH; i++) {
      const s = shots[i], b = i * 18;
      if (!s.on) { shPos.fill(0, b, b + 18); shCol.fill(0, b, b + 18); continue; }
      s.age += dt; if (s.age >= s.life) { s.on = false; shPos.fill(0, b, b + 18); shCol.fill(0, b, b + 18); continue; }
      any = true;
      s.p.addScaledVector(s.d, s.v * dt);
      const f = Math.sin(Math.PI * s.age / s.life) * op, L = s.len * Math.min(1, s.age * 3);
      v1.copy(s.p); v2.copy(s.p).addScaledVector(s.d, -L);
      v3.crossVectors(s.d, v1).normalize(); // 화면을 바라보는 옆 방향
      const put = (k, x, y, z, c) => { shPos[b + k * 3] = x; shPos[b + k * 3 + 1] = y; shPos[b + k * 3 + 2] = z; shCol[b + k * 3] = c[0]; shCol[b + k * 3 + 1] = c[1]; shCol[b + k * 3 + 2] = c[2]; };
      const gw = s.w * 2.6, cw = s.w * 0.7, gc = [s.c[0] * 0.45 * f, s.c[1] * 0.45 * f, s.c[2] * 0.45 * f], hc = [f, f, f], z0 = [0, 0, 0];
      put(0, v1.x + v3.x * gw, v1.y + v3.y * gw, v1.z + v3.z * gw, gc); put(1, v1.x - v3.x * gw, v1.y - v3.y * gw, v1.z - v3.z * gw, gc); put(2, v2.x, v2.y, v2.z, z0);
      put(3, v1.x + v3.x * cw, v1.y + v3.y * cw, v1.z + v3.z * cw, hc); put(4, v1.x - v3.x * cw, v1.y - v3.y * cw, v1.z - v3.z * cw, hc); put(5, v2.x, v2.y, v2.z, z0);
    }
    shoot.visible = any;
    if (any) { shoot.position.copy(cp); shGeo.attributes.position.needsUpdate = true; shGeo.attributes.color.needsUpdate = true; }

    // ----- 건물 장식 (가끔 다시 찾기) -----
    reT -= dt;
    if (Math.abs(fx - lastX) > 6 || Math.abs(fz - lastZ) > 6 || reT <= 0) { lastX = fx; lastZ = fz; reT = 2; scanBlds(fx, fz); }
    const lit = Math.min(1, o.L + 0.08);
    chim.material.color.setScalar(lit); flag.material.color.setScalar(Math.min(1, o.L + 0.15));
    for (const w in own) own[w].m.material.color.setScalar(Math.min(1, o.L + 0.15));

    // ----- 연기 -----
    for (const e of emit) {
      e.t -= dt;
      if (e.t > 0) continue;
      e.t = e.k ? 0.22 + Math.random() * 0.12 : 0.42 + Math.random() * 0.25;
      const p = puffs.find(q => q.life <= 0); if (!p) break;
      p.x = e.x + (Math.random() - .5) * 0.15; p.y = e.y; p.z = e.z + (Math.random() - .5) * 0.15;
      p.age = 0; p.life = e.k ? 5 + Math.random() * 2 : 3.6 + Math.random() * 1.4; p.k = e.k;
      p.vy = e.k ? 1.5 : 0.95; p.s0 = e.k ? 0.9 : 0.45; p.s1 = e.k ? 3.6 : 1.9; p.g = e.k === 1 ? 0.62 + Math.random() * 0.1 : e.k === 2 ? 0.92 : 0.86 + Math.random() * 0.12;
      p.wob = Math.random() * 7;
    }
    let n = 0;
    for (const p of puffs) {
      if (p.life <= 0) continue;
      p.age += dt; if (p.age >= p.life) { p.life = 0; continue; }
      const u = p.age / p.life;
      p.y += p.vy * dt * (1 - u * 0.5); p.x += (WX * 0.55 * u + Math.sin(o.time * 1.3 + p.wob) * 0.12) * dt * 2; p.z += (WZ * 0.55 * u + Math.cos(o.time * 1.1 + p.wob) * 0.12) * dt * 2;
      smPos[n * 3] = p.x; smPos[n * 3 + 1] = p.y; smPos[n * 3 + 2] = p.z;
      smSize[n] = (p.s0 + (p.s1 - p.s0) * Math.sqrt(u)) * (o.cityView ? 1.3 : 1);
      smAlpha[n] = Math.min(1, u * 6) * (1 - u) * (p.k ? 0.75 : 0.65);
      smGray[n] = p.g; n++;
    }
    smoke.visible = n > 0;
    if (n) {
      smGeo.setDrawRange(0, n);
      smGeo.attributes.position.needsUpdate = true; smGeo.attributes.aSize.needsUpdate = true; smGeo.attributes.aAlpha.needsUpdate = true; smGeo.attributes.aGray.needsUpdate = true;
      smU.uH.value = (window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.5)) / 2;
      const fog = G.scene && G.scene.fog; if (fog) { smU.uFogN.value = fog.near; smU.uFogF.value = fog.far; }
      const sl = Math.min(1, o.L * 1.05 + 0.12); smU.uCol.value.setRGB(sl * 0.97, sl * 0.98, sl * (1 + o.night * 0.08));
    }

    // ----- 빗물결 -----
    const ra = WX_.kind === 'rain' ? Math.min(1, dark / 0.6) : 0;
    if (ra > 0.05) {
      ripAcc += dt * 110 * ra;
      const R = o.cityView ? 26 : 11;
      while (ripAcc >= 1) {
        ripAcc -= 1;
        const r = rips.find(q => q.life <= 0); if (!r) { ripAcc = 0; break; }
        const x = Math.floor(fx + (Math.random() - .5) * 2 * R), z = Math.floor(fz + (Math.random() - .5) * 2 * R);
        if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) continue;
        const wet = W.get(x, W.SEA, z) === W.B.WATER && !W.get(x, W.SEA + 1, z);
        const y = wet ? W.SEA + 0.9 : W.topSolid(x, z) + 1.01;
        if (!wet && W.get(x, y | 0, z)) continue;
        r.x = x + Math.random(); r.y = y; r.z = z + Math.random(); r.age = 0;
        r.life = wet ? 0.8 + Math.random() * 0.4 : 0.5 + Math.random() * 0.2; r.max = (wet ? 1.2 + Math.random() * 0.6 : 0.75 + Math.random() * 0.25) * (o.cityView ? 2.2 : 1); r.b = wet ? 0.8 : 0.75;
      }
    }
    let m = 0;
    const rl = Math.min(1, o.L + 0.25);
    for (const r of rips) {
      if (r.life <= 0) continue;
      r.age += dt; if (r.age >= r.life) { r.life = 0; continue; }
      const u = r.age / r.life, s = 0.12 + r.max * Math.sqrt(u), f = Math.pow(1 - u, 1.3) * r.b * rl;
      tmp.position.set(r.x, r.y, r.z); tmp.rotation.set(0, 0, 0); tmp.scale.set(s, 1, s); tmp.updateMatrix();
      rip.setMatrixAt(m, tmp.matrix); rip.setColorAt(m, col.setRGB(f * 0.85, f * 0.92, f)); m++;
    }
    rip.count = m; rip.visible = m > 0;
    if (m) { rip.instanceMatrix.needsUpdate = true; rip.instanceColor.needsUpdate = true; }
  };
})(window.G);
