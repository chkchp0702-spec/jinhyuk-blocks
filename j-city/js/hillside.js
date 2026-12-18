// J-City — 숲속 여우(복슬 꼬리 살랑, 풀숲에 폴짝 뛰어들기, 다가가면 후다닥) · 연못 백조 한 쌍(빙글빙글 헤엄치다 마주 보면 목이 하트 ♥)
//          · 언덕 위 풍차(날개 빙글, 밤엔 창문 불빛) · 풀잎 위 무당벌레(가끔 날개 펴고 붕~)·나뭇잎 위 꼬물꼬물 애벌레
//          · 하늘에 긴 꼬리 용 연(꼬리가 물결치며 펄럭, 연줄은 땅까지)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 여우 1 · 백조 1 · 하트 1 · 풍차 1 · 무당벌레 1 · 애벌레 1 · 용 연 1 · 연줄 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const H = G.Hillside = {};
  const NFX = 2, NM = 3, NLB = 10, NCT = 5, NSEG = 16, NLINE = 10;
  const uTime = { value: 0 }, uAng = { value: 0 }, uNight = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let fox, foxG, swan, swanG, heart, mill, millG, lb, lbG, cat, catG, kite, line, linePos;
  const foxes = [], lbs = [], cats = [];
  const sw = { on: false, cx: 0, cz: 0, a: 0, hp: 0, ht: 6, key: '' };
  const kt = { on: false, ax: 0, ay: 0, az: 0, x: 0, y: 0, z: 0, t: 0 };
  let foxT = 0, millKey = '', mills = [], bugKey = '';
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function merge(parts, extras) {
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
  const mtx = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
  const bx = (w, h, d, x, y, z, c, a, rx, ry, rz) => ({ g: new THREE.BoxGeometry(w, h, d), m: mtx(x, y, z, rx, ry, rz), c, a });
  const cone = (r, h, x, y, z, c, a, ry) => ({ g: new THREE.CylinderGeometry(0, r, h, 4, 1), m: mtx(x, y, z, 0, ry || Math.PI / 4, 0), c, a });
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  function ground(x, z) {
    const w = W(), B = w.B, xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
    const g = w.topSolid(xi, zi), t = w.get(xi, g, zi);
    if (t !== B.GRASS && t !== B.DIRT && t !== B.SAND) return -1;
    if (w.get(xi, g + 1, zi) || w.get(xi, g + 2, zi)) return -1;
    return g + 1;
  }
  const grassAt = (x, z) => { const g = ground(x, z); return g >= 0 && W().get(Math.floor(x), g - 1, Math.floor(z)) === W().B.GRASS ? g : -1; };
  function isWaterTop(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return xi > 0 && zi > 0 && xi < w.SX && zi < w.SZ && w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); }
  function animLambert(name, head, color, begin, frag) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uAng = uAng; sh.uniforms.uNight = uNight;
      sh.vertexShader = 'uniform float uTime, uAng, uNight;\n' + head + '\n' + sh.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + (color || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (begin || ''));
      if (frag) sh.fragmentShader = 'uniform float uNight;\n' + frag[0] + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + frag[1]);
    };
    m.customProgramCacheKey = () => 'hillside-' + name;
    return m;
  }

  H.init = function (scene) {
    // ---------- 🦊 여우 (+z 앞) ----------
    const OR = 0xe8702a, OD = 0xc85a1e, WH = 0xfff6ec, BK = 0x2a1c18, F = { aFur: 1 };
    const fp = [
      bx(0.3, 0.26, 0.62, 0, 0.36, 0, OR, F), bx(0.24, 0.12, 0.5, 0, 0.25, 0.02, WH),
      bx(0.26, 0.24, 0.24, 0, 0.5, 0.36, OR, { aFur: 1, aHd: 1 }), bx(0.2, 0.12, 0.04, 0, 0.44, 0.48, WH, { aHd: 1 }),
      bx(0.12, 0.1, 0.16, 0, 0.44, 0.54, WH, { aHd: 1 }), bx(0.06, 0.05, 0.04, 0, 0.47, 0.63, BK, { aHd: 1 }),
      bx(0.05, 0.06, 0.03, -0.07, 0.55, 0.485, BK, { aHd: 1 }), bx(0.05, 0.06, 0.03, 0.07, 0.55, 0.485, BK, { aHd: 1 }),
      bx(0.02, 0.02, 0.02, -0.075, 0.565, 0.5, 0xffffff, { aHd: 1 }), bx(0.02, 0.02, 0.02, 0.065, 0.565, 0.5, 0xffffff, { aHd: 1 }),
      cone(0.08, 0.16, -0.08, 0.69, 0.33, OR, { aFur: 1, aHd: 1 }), cone(0.08, 0.16, 0.08, 0.69, 0.33, OR, { aFur: 1, aHd: 1 }),
      cone(0.035, 0.06, -0.08, 0.76, 0.33, BK, { aHd: 1 }), cone(0.035, 0.06, 0.08, 0.76, 0.33, BK, { aHd: 1 }),
      bx(0.05, 0.08, 0.02, -0.08, 0.66, 0.37, 0xffd8c0, { aHd: 1 }), bx(0.05, 0.08, 0.02, 0.08, 0.66, 0.37, 0xffd8c0, { aHd: 1 })
    ];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      fp.push(bx(0.08, 0.2, 0.08, sx * 0.1, 0.13, sz * 0.22, OD, { aLeg: sx * sz }), bx(0.085, 0.08, 0.09, sx * 0.1, 0.04, sz * 0.22 + 0.01, BK, { aLeg: sx * sz }));
    }
    // 복슬 꼬리 (뿌리 0,0.42,-0.3 → 뒤로)
    fp.push(bx(0.16, 0.16, 0.22, 0, 0.42, -0.42, OR, { aFur: 1, aTl: 1 }), bx(0.22, 0.22, 0.26, 0, 0.44, -0.62, OR, { aFur: 1, aTl: 2 }),
      bx(0.2, 0.2, 0.16, 0, 0.45, -0.8, WH, { aTl: 3 }));
    foxG = merge(fp, ['aFur', 'aHd', 'aLeg', 'aTl']);
    const fA = new THREE.InstancedBufferAttribute(new Float32Array(NFX * 4), 4); foxG.setAttribute('iA', fA); foxG.userData.a = fA.array; // 걷기 · 꼬리 들기 · 고개 · 꼬리 흔들기
    const fm = animLambert('fox', 'attribute float aFur, aHd, aLeg, aTl; attribute vec4 iA;', '', `
        if (aLeg != 0.0) { float sw = sin(uTime * 14.0 * (0.6 + iA.x) + instanceMatrix[3].x) * aLeg * iA.x * 0.12; transformed.z += sw * (0.25 - transformed.y) * 2.5; }
        if (aTl > 0.0) { float a = iA.y * 0.9 + aTl * 0.08; float py = transformed.y - 0.42, pz = transformed.z + 0.3; float c = cos(a), s = sin(a); transformed.y = 0.42 + py * c - pz * s; transformed.z = -0.3 + py * s + pz * c;
          transformed.x += sin(uTime * 3.2 + instanceMatrix[3].z) * (0.06 + iA.w * 0.12) * aTl; }
        if (aHd > 0.5) { float c = cos(iA.z), s = sin(iA.z), qx = transformed.x, qz = transformed.z - 0.3; transformed.x = qx * c + qz * s; transformed.z = 0.3 - qx * s + qz * c; }`);
    fox = new THREE.InstancedMesh(foxG, fm, NFX);
    for (let i = 0; i < NFX; i++) { foxes.push({ on: false, x: 0, y: 0, z: 0, r: 0, st: 0, t: 1, fx: 0, fz: 0, fy: 0, tx: 0, tz: 0, ty: 0, p: 0, run: 0, walk: 0, tail: 0, hd: 0, hw: 0, wag: 0, pop: 0 }); hide(fox, i); }
    fox.frustumCulled = false; fox.visible = false; scene.add(fox);

    // ---------- 🦢 백조 (+z 앞, 목은 0,0.32,0.18 에서 앞으로 굽어요) ----------
    const SW = 0xffffff, SG = 0xe8eef4;
    const sp = [
      bx(0.36, 0.2, 0.6, 0, 0.12, 0, SW), bx(0.3, 0.14, 0.3, 0, 0.18, -0.36, SW, null, 0.5, 0, 0), bx(0.14, 0.1, 0.14, 0, 0.27, -0.5, SG, null, 0.8, 0, 0),
      bx(0.06, 0.22, 0.46, -0.2, 0.22, -0.04, SG, { aWg: -1 }, 0.25, 0, -0.25), bx(0.06, 0.22, 0.46, 0.2, 0.22, -0.04, SG, { aWg: 1 }, 0.25, 0, 0.25),
      bx(0.1, 0.16, 0.1, 0, 0.32, 0.2, SW, { aNk: 0.2 }), bx(0.09, 0.16, 0.09, 0, 0.46, 0.21, SW, { aNk: 0.5 }), bx(0.085, 0.16, 0.085, 0, 0.6, 0.2, SW, { aNk: 0.8 }),
      bx(0.12, 0.11, 0.16, 0, 0.71, 0.24, SW, { aNk: 1 }), bx(0.06, 0.05, 0.12, 0, 0.69, 0.36, 0xff8a1a, { aNk: 1 }), bx(0.07, 0.06, 0.04, 0, 0.7, 0.31, 0x1a1a1a, { aNk: 1 }),
      bx(0.03, 0.03, 0.03, -0.062, 0.73, 0.27, 0x111111, { aNk: 1 }), bx(0.03, 0.03, 0.03, 0.062, 0.73, 0.27, 0x111111, { aNk: 1 }),
      bx(0.03, 0.03, 0.02, -0.062, 0.68, 0.24, 0xffb0c8, { aNk: 1 }), bx(0.03, 0.03, 0.02, 0.062, 0.68, 0.24, 0xffb0c8, { aNk: 1 })
    ];
    swanG = merge(sp, ['aWg', 'aNk']);
    const sA = new THREE.InstancedBufferAttribute(new Float32Array(2), 1); swanG.setAttribute('iH', sA); swanG.userData.h = sA.array;
    const sm = animLambert('swan', 'attribute float aWg, aNk, iH;', '', `
        if (aNk > 0.0) { float a = iH * (0.2 + aNk * 0.6); float py = transformed.y - 0.26, pz = transformed.z - 0.18; float c = cos(a), s = sin(a); transformed.y = 0.26 + py * c - pz * s; transformed.z = 0.18 + py * s + pz * c; }
        else if (aWg != 0.0) transformed.y += sin(uTime * 2.0) * 0.012 + iH * 0.03;
        transformed.y += sin(uTime * 1.6 + instanceMatrix[3].x * 2.0) * 0.015;`);
    swan = new THREE.InstancedMesh(swanG, sm, 2);
    for (let i = 0; i < 2; i++) hide(swan, i);
    swan.frustumCulled = false; swan.visible = false; scene.add(swan);
    // 💗 하트
    const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.15, -0.3, -0.55, -0.1, -0.5, 0.2); hs.bezierCurveTo(-0.45, 0.5, -0.05, 0.5, 0, 0.22); hs.bezierCurveTo(0.05, 0.5, 0.45, 0.5, 0.5, 0.2); hs.bezierCurveTo(0.55, -0.1, 0.15, -0.3, 0, -0.5);
    heart = new THREE.Mesh(new THREE.ShapeGeometry(hs, 6), new THREE.MeshBasicMaterial({ color: 0xff5a8a, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    heart.visible = false; heart.renderOrder = 6; scene.add(heart);

    // ---------- 🌬️ 풍차 (+z 앞, 날개 중심 0,3.1,0.62) ----------
    const ST = 0xe8dcc4, SD = 0xc8b898, RF = 0xc8443a, WD = 0x8a5a32, HY = 3.1, SA = { aSl: 1 };
    const mp = [
      bx(1.05, 0.2, 1.05, 0, 0.1, 0, 0x9a9a92), bx(0.95, 0.9, 0.95, 0, 0.6, 0, ST), bx(0.85, 0.9, 0.85, 0, 1.5, 0, SD), bx(0.75, 0.9, 0.75, 0, 2.4, 0, ST),
      bx(0.98, 0.06, 0.98, 0, 1.06, 0, WD), bx(0.88, 0.06, 0.88, 0, 1.96, 0, WD),
      cone(0.72, 0.9, 0, 3.3, 0, RF), bx(0.08, 0.2, 0.08, 0, 3.82, 0, 0xffd23a),
      bx(0.34, 0.55, 0.04, 0, 0.42, 0.48, WD), bx(0.05, 0.05, 0.04, 0.1, 0.42, 0.51, 0xffd23a),
      bx(0.26, 0.26, 0.04, 0, 1.55, 0.43, 0xffe6a0, { aGl: 1 }), bx(0.3, 0.04, 0.05, 0, 1.55, 0.44, WD), bx(0.04, 0.3, 0.05, 0, 1.55, 0.44, WD),
      bx(0.22, 0.22, 0.04, 0.38, 2.4, 0, 0xffe6a0, { aGl: 1 }, 0, Math.PI / 2, 0), bx(0.22, 0.22, 0.04, -0.38, 2.4, 0, 0xffe6a0, { aGl: 1 }, 0, Math.PI / 2, 0),
      bx(0.12, 0.12, 0.3, 0, HY, 0.45, WD), bx(0.18, 0.18, 0.08, 0, HY, 0.62, 0x6a4424, SA)
    ];
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
      mp.push(bx(0.06, 1.5, 0.05, -sa * 0.78, HY + ca * 0.78, 0.66, WD, SA, 0, 0, a));
      mp.push(bx(0.36, 1.15, 0.02, -sa * 0.9 + ca * 0.2, HY + ca * 0.9 + sa * 0.2, 0.68, k % 2 ? 0xfff6e8 : 0xffe0d0, SA, 0, 0, a));
      for (let j = 0; j < 3; j++) mp.push(bx(0.38, 0.03, 0.03, -sa * (0.5 + j * 0.38) + ca * 0.2, HY + ca * (0.5 + j * 0.38) + sa * 0.2, 0.69, WD, SA, 0, 0, a));
    }
    for (const [x, z, c] of [[-0.6, 0.35, 0xff6a8a], [-0.62, 0.0, 0xffd23a], [0.6, 0.3, 0xa87aff], [0.62, -0.1, 0xff6a8a]]) mp.push(bx(0.14, 0.12, 0.14, x, 0.26, z, c), bx(0.16, 0.08, 0.16, x, 0.18, z, 0x4aa040));
    millG = merge(mp, ['aSl', 'aGl']);
    const mS = new THREE.InstancedBufferAttribute(new Float32Array(NM), 1); millG.setAttribute('iS', mS);
    for (let i = 0; i < NM; i++) mS.array[i] = 0.7 + i * 0.17;
    const mm = animLambert('mill', 'attribute float aSl, aGl, iS; varying float vGl;', 'vGl = aGl;', `
        if (aSl > 0.5) { float a = uAng * iS + instanceMatrix[3].x; float c = cos(a), s = sin(a), qx = transformed.x, qy = transformed.y - ${HY.toFixed(2)}; transformed.x = qx * c - qy * s; transformed.y = ${HY.toFixed(2)} + qx * s + qy * c; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vGl * uNight * vec3(1.0, 0.72, 0.3);']);
    mill = new THREE.InstancedMesh(millG, mm, NM);
    for (let i = 0; i < NM; i++) hide(mill, i);
    mill.frustumCulled = false; mill.visible = false; scene.add(mill);

    // ---------- 🐞 무당벌레 (+z 앞) ----------
    const LR = 0xe82a2a;
    const lp = [
      bx(0.2, 0.06, 0.24, 0, 0.04, 0, 0x1a1a1a), bx(0.12, 0.08, 0.08, 0, 0.05, 0.14, 0x1a1a1a),
      bx(0.03, 0.03, 0.02, -0.035, 0.07, 0.18, 0xffffff), bx(0.03, 0.03, 0.02, 0.035, 0.07, 0.18, 0xffffff),
      bx(0.012, 0.07, 0.012, -0.03, 0.12, 0.17, 0x1a1a1a, null, 0.5, 0, -0.3), bx(0.012, 0.07, 0.012, 0.03, 0.12, 0.17, 0x1a1a1a, null, 0.5, 0, 0.3)
    ];
    for (const s of [-1, 1]) {
      const A = { aWg: s };
      lp.push(bx(0.11, 0.1, 0.24, s * 0.055, 0.1, -0.01, LR, A), bx(0.09, 0.03, 0.2, s * 0.05, 0.16, -0.01, LR, A));
      lp.push(bx(0.045, 0.012, 0.045, s * 0.05, 0.176, 0.04, 0x111111, A), bx(0.04, 0.012, 0.04, s * 0.06, 0.176, -0.06, 0x111111, A), bx(0.03, 0.03, 0.03, s * 0.108, 0.11, 0.0, 0x111111, A));
      lp.push(bx(0.18, 0.005, 0.22, s * 0.1, 0.13, -0.05, 0xd8e8f0, { aFly: s })); // 속날개 (날 때만)
      for (const z of [-0.07, 0, 0.07]) lp.push(bx(0.08, 0.015, 0.015, s * 0.12, 0.015, z, 0x1a1a1a, { aLg: s }));
    }
    lbG = merge(lp, ['aWg', 'aFly', 'aLg']);
    const lA = new THREE.InstancedBufferAttribute(new Float32Array(NLB), 1); lbG.setAttribute('iF', lA); lbG.userData.f = lA.array;
    const lm = animLambert('lb', 'attribute float aWg, aFly, aLg, iF;', '', `
        if (aWg != 0.0) { float a = iF * 0.9; float px = transformed.x, py = transformed.y - 0.16; float c = cos(a * aWg), s = sin(a * aWg); transformed.x = px * c - py * s; transformed.y = 0.16 + px * s + py * c; }
        if (aFly != 0.0) { float f = sin(uTime * 70.0) * 0.6 + 0.3; float px = transformed.x, py = transformed.y - 0.13; float c = cos(f * aFly), s = sin(f * aFly); transformed.x = px * c - py * s; transformed.y = 0.13 + px * s + py * c; transformed *= step(0.5, iF); }
        if (aLg != 0.0) transformed.z += sin(uTime * 22.0 + transformed.z * 30.0) * 0.015 * (1.0 - iF);`);
    lb = new THREE.InstancedMesh(lbG, lm, NLB);
    for (let i = 0; i < NLB; i++) { lbs.push({ on: false, x: 0, y: 0, z: 0, r: 0, hx: 0, hz: 0, hy: 0, fly: 0, ft: 0, t: 0, h: 0, wing: 0, sx: 0, sz: 0, ex: 0, ez: 0, ey: 0 }); hide(lb, i); }
    lb.frustumCulled = false; lb.visible = false; scene.add(lb);

    // ---------- 🐛 애벌레 + 나뭇잎 (+z 앞) ----------
    const cp = [
      bx(0.62, 0.02, 0.9, 0, 0.012, 0, 0x5ab83a), bx(0.04, 0.025, 0.86, 0, 0.026, 0, 0x8ad86a), bx(0.06, 0.02, 0.2, 0, 0.012, -0.52, 0x4a8a2a),
      bx(0.2, 0.022, 0.03, -0.1, 0.026, 0.15, 0x8ad86a, null, 0, 0.6, 0), bx(0.2, 0.022, 0.03, 0.1, 0.026, 0.15, 0x8ad86a, null, 0, -0.6, 0),
      bx(0.2, 0.022, 0.03, -0.1, 0.026, -0.15, 0x8ad86a, null, 0, 0.6, 0), bx(0.2, 0.022, 0.03, 0.1, 0.026, -0.15, 0x8ad86a, null, 0, -0.6, 0),
      bx(0.14, 0.03, 0.1, 0.24, 0.012, 0.36, 0xc8f0a0), // 갉아 먹은 자리 (밝게)
    ];
    const CC = [0x7ad040, 0x9ae050];
    for (let s = 0; s < 6; s++) {
      const z = 0.25 - s * 0.1, sz = s === 0 ? 0.13 : 0.11 - s * 0.005;
      cp.push(bx(sz, sz, 0.1, 0, 0.03 + sz / 2, z, s === 0 ? 0xffd23a : CC[s % 2], { aCt: 1, aSg: s }));
      if (s > 0) cp.push(bx(0.03, 0.03, 0.03, -sz / 2, 0.04 + sz / 2, z, 0xffe040, { aCt: 1, aSg: s }), bx(0.03, 0.03, 0.03, sz / 2, 0.04 + sz / 2, z, 0xffe040, { aCt: 1, aSg: s }));
    }
    cp.push(bx(0.035, 0.035, 0.02, -0.035, 0.12, 0.3, 0x111111, { aCt: 1 }), bx(0.035, 0.035, 0.02, 0.035, 0.12, 0.3, 0x111111, { aCt: 1 }),
      bx(0.012, 0.08, 0.012, -0.035, 0.2, 0.27, 0x3a2a1a, { aCt: 1 }, -0.3, 0, -0.3), bx(0.012, 0.08, 0.012, 0.035, 0.2, 0.27, 0x3a2a1a, { aCt: 1 }, -0.3, 0, 0.3),
      bx(0.04, 0.02, 0.02, 0, 0.07, 0.315, 0xff6a6a, { aCt: 1 }));
    catG = merge(cp, ['aCt', 'aSg']);
    const cA = new THREE.InstancedBufferAttribute(new Float32Array(NCT * 2), 2); catG.setAttribute('iC', cA); catG.userData.c = cA.array; // 잎 위 자리 · 방향
    const cm = animLambert('cat', 'attribute float aCt, aSg; attribute vec2 iC;', '', `
        if (aCt > 0.5) { float w = uTime * 4.0 - aSg * 0.9; transformed.y += max(0.0, sin(w)) * 0.07 * (aSg > 0.5 && aSg < 4.5 ? 1.0 : 0.3); transformed.z += cos(w) * 0.02;
          transformed.xz *= iC.y; transformed.z += iC.x; }`);
    cat = new THREE.InstancedMesh(catG, cm, NCT);
    for (let i = 0; i < NCT; i++) { cats.push({ on: false, p: 0, d: 1 }); hide(cat, i); }
    cat.frustumCulled = false; cat.visible = false; scene.add(cat);

    // ---------- 🐉 용 연 (+z 앞: 머리, 꼬리는 -z 로) ----------
    const KR = 0xe8302a, KY = 0xffc82a, KG = 0x3ab06a, KD = { aSg: 0 };
    const kp = [
      bx(0.9, 0.7, 0.8, 0, 0, 0.3, KR, KD), bx(0.7, 0.3, 0.5, 0, -0.15, 0.85, KR, KD), bx(0.72, 0.1, 0.5, 0, -0.36, 0.85, 0xffffff, KD),
      bx(0.24, 0.24, 0.06, -0.26, 0.15, 0.71, 0xffffff, KD), bx(0.24, 0.24, 0.06, 0.26, 0.15, 0.71, 0xffffff, KD),
      bx(0.12, 0.14, 0.06, -0.26, 0.14, 0.74, 0x111111, KD), bx(0.12, 0.14, 0.06, 0.26, 0.14, 0.74, 0x111111, KD),
      bx(0.1, 0.5, 0.1, -0.3, 0.55, 0.0, KY, KD, -0.5, 0, -0.25), bx(0.1, 0.5, 0.1, 0.3, 0.55, 0.0, KY, KD, -0.5, 0, 0.25),
      bx(0.05, 0.05, 0.8, -0.4, -0.18, 1.3, KY, KD, 0, -0.5, 0), bx(0.05, 0.05, 0.8, 0.4, -0.18, 1.3, KY, KD, 0, 0.5, 0),
      bx(0.95, 0.12, 0.9, 0, 0.42, 0.25, KG, KD), bx(0.6, 0.3, 0.06, 0, 0.12, -0.12, KY, KD),
      bx(0.12, 0.08, 0.06, -0.12, -0.08, 1.11, 0x8a1a1a, KD), bx(0.12, 0.08, 0.06, 0.12, -0.08, 1.11, 0x8a1a1a, KD)
    ];
    for (let s = 1; s <= NSEG; s++) {
      const k = 1 - s / (NSEG + 3), z = -s * 0.62, c = s % 3 === 0 ? KG : s % 3 === 1 ? KR : KY, A = { aSg: s };
      kp.push(bx(0.9 * k, 0.62 * k, 0.5, 0, 0, z, c, A), bx(0.25 * k, 0.3 * k, 0.3, 0, 0.42 * k, z, KY, A));
      kp.push(bx(0.08, 0.04, 0.4 * k, -0.5 * k, -0.1, z, KY, A, 0, 0, 0.4), bx(0.08, 0.04, 0.4 * k, 0.5 * k, -0.1, z, KY, A, 0, 0, -0.4));
    }
    kp.push(bx(0.5, 0.06, 0.5, 0, 0, -(NSEG + 0.7) * 0.62, KY, { aSg: NSEG + 1 }), bx(0.06, 0.5, 0.5, 0, 0, -(NSEG + 0.7) * 0.62, KR, { aSg: NSEG + 1 }));
    const kg = merge(kp, ['aSg']);
    const km = animLambert('kite', 'attribute float aSg;', '', `
        if (aSg > 0.5) { float w = uTime * 2.6 - aSg * 0.55; float k = aSg / ${NSEG.toFixed(1)}; transformed.x += sin(w) * (0.15 + k * 1.0); transformed.y += cos(w * 0.8) * (0.1 + k * 0.6) - k * k * 0.9; }
        else transformed.y += sin(uTime * 2.6) * 0.06;`);
    kite = new THREE.Mesh(kg, km);
    kite.frustumCulled = false; kite.visible = false; scene.add(kite);
    const lg = new THREE.BufferGeometry(); linePos = new Float32Array(NLINE * 3);
    lg.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xf4f0e8, transparent: true, opacity: 0.8 }));
    line.frustumCulled = false; line.visible = false; scene.add(line);
  };

  // ---------- 🦊 여우: 나무 가까운 풀밭에서 ----------
  function nearTree(x, z) { const w = W(); for (let dx = -3; dx <= 3; dx += 2) for (let dz = -3; dz <= 3; dz += 2) { const xi = Math.floor(x) + dx, zi = Math.floor(z) + dz; if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) continue; if (w.get(xi, w.topSolid(xi, zi), zi) === w.B.LOG) return true; } return false; }
  function placeFox(f, me) {
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * 6.28, d = 8 + Math.random() * 12, x = Math.floor(me.x + Math.cos(a) * d) + 0.5, z = Math.floor(me.z + Math.sin(a) * d) + 0.5, g = grassAt(x, z);
      if (g < 0 || (k < 30 && !nearTree(x, z))) continue;
      if (foxes.some(o => o !== f && o.on && Math.hypot(o.x - x, o.z - z) < 8)) continue;
      Object.assign(f, { on: true, x, z, y: g, r: Math.random() * 6.28, st: 0, t: 0.5 + Math.random(), run: 0, pop: 0, hx: x, hz: z });
      return true;
    }
    return false;
  }
  function tickFox(f, i, dt, o) {
    if (!f.on) return hide(fox, i);
    const A = foxG.userData.a, me = o.me, dme = Math.hypot(f.x - me.x, f.z - me.z);
    f.pop = Math.min(1, f.pop + dt * 1.5);
    if (dme < 3.8 && f.run <= 0 && f.st !== 2) { f.run = 3; f.st = 0; f.t = 0; }
    if (f.run > 0) f.run -= dt;
    let y = f.y, pitch = 0, sy = 1, walk = 0, tail = 0.05, wag = 0.2;
    if (f.st === 1) { // 걷기/달리기
      f.p += dt / f.dur; const p = Math.min(1, f.p);
      f.x = f.fx + (f.tx - f.fx) * p; f.z = f.fz + (f.tz - f.fz) * p; y = f.fy + (f.ty - f.fy) * p + (f.run > 0 ? Math.abs(Math.sin(p * Math.PI * 2)) * 0.12 : 0);
      walk = f.run > 0 ? 1 : 0.45; tail = f.run > 0 ? -0.25 : 0.1;
      if (p >= 1) { f.y = f.ty; f.st = 0; f.t = f.run > 0 ? 0 : 0.4 + Math.random() * 2; }
    } else if (f.st === 2) { // 폴짝! (웅크리기 → 뛰기 → 코 박기)
      f.p += dt; const p = f.p;
      if (p < 0.7) { sy = 1 - Math.min(1, p * 3) * 0.2; tail = 0.6; wag = 1; }
      else if (p < 1.35) { const k = (p - 0.7) / 0.65; f.x = f.fx + (f.tx - f.fx) * k; f.z = f.fz + (f.tz - f.fz) * k; y = f.fy + (f.ty - f.fy) * k + Math.sin(k * Math.PI) * 0.9; pitch = -0.6 + k * 1.5; tail = 0.4; }
      else if (p < 2.3) { y = f.ty; pitch = 0.75 - Math.min(1, (p - 1.35) * 6) * 0.3; tail = 0.9; wag = 1.4; } // 엉덩이 들고 꼬리 살랑
      else { f.y = f.ty; f.st = 0; f.t = 1 + Math.random() * 2; }
    } else {
      f.t -= dt; tail = 0.12; wag = 0.4;
      if (f.t <= 0) {
        let dir;
        if (f.run > 0) dir = Math.atan2(f.x - me.x, f.z - me.z) + (Math.random() - 0.5) * 0.7;
        else { const dh = Math.hypot(f.hx - f.x, f.hz - f.z); dir = dh > 6 ? Math.atan2(f.hx - f.x, f.hz - f.z) : f.r + (Math.random() - 0.5) * 2; }
        const pounce = f.run <= 0 && Math.random() < 0.3, L = pounce ? 1.6 : f.run > 0 ? 1.0 : 0.6, nx = f.x + Math.sin(dir) * L, nz = f.z + Math.cos(dir) * L, g = grassAt(nx, nz);
        f.r = dir;
        if (g >= 0 && Math.abs(g - f.y) <= 1) { f.fx = f.x; f.fz = f.z; f.fy = f.y; f.tx = nx; f.tz = nz; f.ty = g; f.p = 0; f.st = pounce ? 2 : 1; f.dur = f.run > 0 ? 0.22 : 0.42; }
        else { f.t = 0.3; f.r += 1.5; }
      }
    }
    if (f.run <= 0 && dme > 34) f.on = false;
    f.walk += (walk - f.walk) * Math.min(1, dt * 8); f.tail += (tail - f.tail) * Math.min(1, dt * 5); f.wag += (wag - f.wag) * Math.min(1, dt * 4);
    f.hT = (f.hT || 0) - dt; if (f.hT <= 0) { f.hT = 1.5 + Math.random() * 2.5; f.hw = f.st === 0 ? (Math.random() - 0.5) * 1.4 : 0; }
    const look = dme < 9 && f.run <= 0 && f.st === 0 ? Math.max(-1, Math.min(1, ((Math.atan2(me.x - f.x, me.z - f.z) - f.r + 9.42) % 6.28) - 3.14)) : f.hw;
    f.hd += (look - f.hd) * Math.min(1, dt * 3);
    A[i * 4] = f.walk; A[i * 4 + 1] = f.tail; A[i * 4 + 2] = f.hd; A[i * 4 + 3] = f.wag;
    const s = 1.25 * f.pop;
    tmp.position.set(f.x, y, f.z); tmp.rotation.set(pitch, f.r, 0, 'YXZ'); tmp.scale.set(s, s * sy, s); tmp.updateMatrix(); tmp.rotation.order = 'XYZ';
    fox.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 🦢 백조 연못 자리 (사방 물이 넉넉한 곳) ----------
  function scanSwan(cx, cz) {
    const R = 22; let best = null;
    for (let z = Math.floor(cz) - R; z <= Math.floor(cz) + R; z += 1) for (let x = Math.floor(cx) - R; x <= Math.floor(cx) + R; x += 1) {
      if (hash(x, z, 81) > 0.25 || !isWaterTop(x + 0.5, z + 0.5)) continue;
      let ok = true; for (let a = 0; a < 8 && ok; a++) for (const r of [1.2, 2.5]) if (!isWaterTop(x + 0.5 + Math.cos(a * 0.785) * r, z + 0.5 + Math.sin(a * 0.785) * r)) { ok = false; break; }
      if (!ok) continue;
      const d = (x - cx) ** 2 + (z - cz) ** 2; if (d < 30) continue;
      const sc = d + hash(x, z, 82) * 80; if (!best || sc < best.sc) best = { x: x + 0.5, z: z + 0.5, sc };
    }
    if (best && (!sw.on || Math.hypot(sw.cx - cx, sw.cz - cz) > R + 4)) { sw.cx = best.x; sw.cz = best.z; sw.on = true; sw.hp = 0; sw.ht = 4; }
    else if (!best && (!sw.on || Math.hypot(sw.cx - cx, sw.cz - cz) > R + 4)) sw.on = false;
  }
  function tickSwan(dt, o) {
    const Hh = swanG.userData.h, wy = W().SEA + 0.82;
    sw.ht -= dt;
    let heartK = 0;
    if (sw.hp > 0) { sw.hp += dt; if (sw.hp > 5.5) { sw.hp = 0; sw.ht = 8 + Math.random() * 6; } heartK = Math.min(1, Math.min(sw.hp, 5.5 - sw.hp) * 1.2); }
    else { sw.a += dt * 0.32; if (sw.ht <= 0) sw.hp = 0.001; }
    const rad = 1.7 - heartK * 0.95;
    for (let i = 0; i < 2; i++) {
      const a = sw.a + i * Math.PI, x = sw.cx + Math.cos(a) * rad, z = sw.cz + Math.sin(a) * rad;
      const yawSwim = Math.atan2(-Math.sin(a), Math.cos(a)) , yawFace = Math.atan2(sw.cx - x, sw.cz - z);
      let d = yawFace - yawSwim; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      tmp.position.set(x, wy, z); tmp.rotation.set(0, yawSwim + d * heartK, 0); tmp.scale.setScalar(1.5); tmp.updateMatrix(); swan.setMatrixAt(i, tmp.matrix);
      Hh[i] = heartK;
    }
    swan.instanceMatrix.needsUpdate = true; swanG.attributes.iH.needsUpdate = true;
    heart.visible = heartK > 0.6;
    if (heart.visible) {
      const k = (heartK - 0.6) / 0.4, up = Math.max(0, sw.hp - 1) * 0.25;
      heart.position.set(sw.cx, wy + 1.45 + up, sw.cz); heart.quaternion.copy(o.cam.quaternion);
      heart.scale.setScalar(0.45 * k * (1 + Math.sin(o.time * 8) * 0.08)); heart.material.opacity = k * 0.95;
    }
  }

  // ---------- 🌬️ 풍차 자리 (언덕 꼭대기, hash 로 늘 같은 자리) ----------
  const millReg = new Map(), MR = 20;
  function millIn(rx, rz) { // 20×20 칸 구역마다 많아야 하나 (늘 같은 자리 → 걸어 다녀도 풍차가 옮겨 가지 않아요)
    const w = W(); let best = null;
    for (let x = rx * MR + 2; x < rx * MR + MR - 2; x++) for (let z = rz * MR + 2; z < rz * MR + MR - 2; z++) {
      if (x < 3 || z < 3 || x >= w.SX - 4 || z >= w.SZ - 4) continue;
      const h = hash(x, z, 91); if (h > 0.12 || (best && h >= best.h)) continue;
      const g = grassAt(x + 0.5, z + 0.5); if (g < w.SEA + 4) continue;
      let ok = true;
      for (let dx = -2; dx <= 2 && ok; dx++) for (let dz = -2; dz <= 2 && ok; dz++) {
        const xi = x + dx, zi = z + dz, t = w.topSolid(xi, zi);
        if (t >= g) ok = false; // 둘레보다 높지 않은 곳(언덕 위)만
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) { if (t < g - 2) ok = false; for (let y = g; y <= g + 5; y++) if (w.get(xi, y, zi)) { ok = false; break; } }
      }
      if (ok) best = { x: x + 0.5, y: g, z: z + 0.5, h, r: Math.floor(hash(x, z, 92) * 4) * Math.PI / 2 + 0.35 };
    }
    return best;
  }
  H.near = (x, z, r) => { // 이 자리 가까이에 풍차가 있나요 (회전목마 carnival.js 가 겹치지 않으려고 물어봐요)
    for (let rx = Math.floor((x - r) / MR); rx <= Math.floor((x + r) / MR); rx++) for (let rz = Math.floor((z - r) / MR); rz <= Math.floor((z + r) / MR); rz++) {
      if (hash(rx, rz, 94) > 0.45) continue;
      const k = rx + ',' + rz; if (!millReg.has(k)) millReg.set(k, millIn(rx, rz));
      const p = millReg.get(k); if (p && Math.hypot(p.x - x, p.z - z) < r + 1) return true;
    }
    return false;
  };
  function scanMill(cx, cz) {
    const R = 30, c = [];
    for (let rx = Math.floor((cx - R) / MR); rx <= Math.floor((cx + R) / MR); rx++) for (let rz = Math.floor((cz - R) / MR); rz <= Math.floor((cz + R) / MR); rz++) {
      if (hash(rx, rz, 94) > 0.45) continue; // 구역 절반쯤만
      const k = rx + ',' + rz; if (!millReg.has(k)) millReg.set(k, millIn(rx, rz));
      const p = millReg.get(k); if (!p) continue;
      const d = (p.x - cx) ** 2 + (p.z - cz) ** 2; if (d > R * R) continue;
      c.push({ ...p, d });
    }
    c.sort((a, b) => a.d - b.d); mills = c.slice(0, NM);
    for (let i = 0; i < NM; i++) {
      const p = mills[i]; if (!p) { hide(mill, i); continue; }
      tmp.position.set(p.x, p.y - 0.05, p.z); tmp.rotation.set(0, p.r, 0); tmp.scale.setScalar(1.25); tmp.updateMatrix(); mill.setMatrixAt(i, tmp.matrix);
    }
    mill.instanceMatrix.needsUpdate = true;
  }

  // ---------- 🐞🐛 무당벌레·애벌레 자리 (나와 2.5~11칸 풀밭, hash 로 같은 자리) ----------
  function scanBugs(cx, cz) {
    const R = 11, c = [];
    for (let x = Math.floor(cx) - R; x <= Math.floor(cx) + R; x++) for (let z = Math.floor(cz) - R; z <= Math.floor(cz) + R; z++) {
      const h = hash(x, z, 101); if (h > 0.09) continue;
      const d = (x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2; if (d < 6 || d > R * R) continue;
      const g = grassAt(x + 0.5, z + 0.5); if (g < 0) continue;
      c.push({ x: x + 0.5, y: g, z: z + 0.5, d, k: h < 0.03 ? 1 : 0 });
    }
    c.sort((a, b) => a.d - b.d);
    let nl = 0, nc = 0;
    for (const p of c) {
      if (p.k && nc < NCT) { const t = cats[nc++]; if (!t.on || t.x !== p.x || t.z !== p.z) { Object.assign(t, { on: true, x: p.x, y: p.y, z: p.z, r: hash(p.x, p.z, 102) * 6.28, p: (Math.random() - 0.5) * 0.4, d: 1 }); } }
      else if (!p.k && nl < NLB) { const b = lbs[nl++]; if (!b.on || b.hx !== p.x || b.hz !== p.z) Object.assign(b, { on: true, hx: p.x, hz: p.z, hy: p.y, x: p.x, z: p.z, y: p.y, r: Math.random() * 6.28, fly: 0, ft: 3 + Math.random() * 8, t: 0, wing: 0 }); }
    }
    for (let i = nl; i < NLB; i++) { lbs[i].on = false; hide(lb, i); }
    for (let i = nc; i < NCT; i++) { cats[i].on = false; hide(cat, i); }
  }
  function tickLb(b, i, dt, o) {
    if (!b.on) return hide(lb, i);
    const F = lbG.userData.f;
    let y = b.y, pitch = 0;
    if (b.fly > 0) { // 붕~ 날아올라 둘레를 한 바퀴
      b.fly += dt; const k = b.fly / 2.6;
      if (k >= 1) { b.fly = 0; b.x = b.ex; b.z = b.ez; b.y = b.ey; b.ft = 4 + Math.random() * 9; }
      else { b.x = b.sx + (b.ex - b.sx) * k + Math.sin(k * 12) * 0.15; b.z = b.sz + (b.ez - b.sz) * k + Math.cos(k * 10) * 0.15; y = b.y + (b.ey - b.y) * k + Math.sin(k * Math.PI) * 1.3; b.r = Math.atan2(b.ex - b.sx, b.ez - b.sz); pitch = -0.4; }
      b.wing += (1 - b.wing) * Math.min(1, dt * 10);
    } else {
      b.wing += (0 - b.wing) * Math.min(1, dt * 8);
      b.ft -= dt; b.t -= dt;
      if (b.t <= 0) { b.t = 0.6 + Math.random() * 1.5; b.tr = (Math.random() - 0.5) * 2.5; }
      b.r += (b.tr || 0) * dt; b.x += Math.sin(b.r) * dt * 0.18; b.z += Math.cos(b.r) * dt * 0.18;
      if (Math.hypot(b.x - b.hx, b.z - b.hz) > 0.4) b.r = Math.atan2(b.hx - b.x, b.hz - b.z);
      if (b.ft <= 0 || Math.hypot(b.x - o.me.x, b.z - o.me.z) < 1.2) {
        const a = Math.random() * 6.28, nx = b.hx + Math.cos(a) * 0.25, nz = b.hz + Math.sin(a) * 0.25;
        b.fly = 0.001; b.sx = b.x; b.sz = b.z; b.ex = nx; b.ez = nz; b.ey = b.hy;
      }
    }
    F[i] = b.wing;
    tmp.position.set(b.x, y + 0.01, b.z); tmp.rotation.set(pitch, b.r, 0, 'YXZ'); tmp.scale.setScalar(1.35); tmp.updateMatrix(); tmp.rotation.order = 'XYZ';
    lb.setMatrixAt(i, tmp.matrix);
  }
  function tickCat(c, i, dt) {
    if (!c.on) return hide(cat, i);
    const C = catG.userData.c;
    c.p += c.d * dt * 0.05; if (c.p > 0.18) c.d = -1; if (c.p < -0.32) c.d = 1;
    C[i * 2] = c.p; C[i * 2 + 1] = c.d;
    tmp.position.set(c.x, c.y + 0.005, c.z); tmp.rotation.set(0, c.r, 0); tmp.scale.setScalar(1.3); tmp.updateMatrix(); cat.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 🐉 용 연 (내 앞쪽 풀밭에서 날려요) ----------
  function placeKite(o) {
    const fx = -Math.sin(o.cam.rotation.y || 0), fz = -Math.cos(o.cam.rotation.y || 0);
    for (let k = 0; k < 40; k++) {
      const ang = Math.atan2(fx, fz) + (Math.random() - 0.5) * 1.6, d = 12 + Math.random() * 10;
      const x = Math.floor(o.me.x + Math.sin(ang) * d) + 0.5, z = Math.floor(o.me.z + Math.cos(ang) * d) + 0.5, g = grassAt(x, z);
      if (g < 0) continue;
      kt.on = true; kt.ax = x; kt.ay = g; kt.az = z; return;
    }
  }
  function tickKite(dt, o) {
    const wa = o.time * 0.05, wx = Math.cos(wa), wz = Math.sin(wa); // 바람 방향 (바람개비와 같은 방향)
    const x = kt.ax + wx * 9 + Math.sin(o.time * 0.4) * 1.5, z = kt.az + wz * 9 + Math.cos(o.time * 0.33) * 1.5, y = kt.ay + 15 + Math.sin(o.time * 0.6) * 1.2;
    kite.position.set(x, y, z); kite.rotation.set(-0.15 + Math.sin(o.time * 0.9) * 0.08, Math.atan2(-wx, -wz), Math.sin(o.time * 0.7) * 0.2, 'YXZ'); kite.scale.setScalar(1.6);
    // 연줄: 땅 → 연 머리 아래, 살짝 처짐
    for (let i = 0; i < NLINE; i++) {
      const k = i / (NLINE - 1), sag = Math.sin(k * Math.PI) * 1.6;
      linePos[i * 3] = kt.ax + (x - kt.ax) * k; linePos[i * 3 + 1] = kt.ay + 0.9 + (y - 0.4 - kt.ay - 0.9) * k - sag; linePos[i * 3 + 2] = kt.az + (z - kt.az) * k;
    }
    line.geometry.attributes.position.needsUpdate = true;
  }

  H.update = function (dt, o) {
    if (!fox) return;
    uTime.value = o.time; uNight.value = o.night;
    const w = W(), walk = !o.cityView, peace = w.mode !== 'war', rain = G.Weather && G.Weather.kind ? 1 : 0, lit = Math.min(1, o.L + 0.2);
    const me = o.me, on = walk && peace;
    uAng.value += dt * (1.2 + Math.sin(o.time * 0.37) * 0.4 + rain * 1.5);

    // 🦊 여우 (낮·저녁)
    const fOn = on && o.night < 0.7;
    if (fOn) { foxT -= dt; if (foxT <= 0) { foxT = 3; for (const f of foxes) if (!f.on || Math.hypot(f.x - me.x, f.z - me.z) > 34) { f.on = false; placeFox(f, me); } } }
    else { for (const f of foxes) f.on = false; foxT = 0; }
    fox.visible = fOn && foxes.some(f => f.on);
    if (fox.visible) { for (let i = 0; i < NFX; i++) tickFox(foxes[i], i, dt, o); fox.instanceMatrix.needsUpdate = true; foxG.attributes.iA.needsUpdate = true; fox.material.color.setScalar(Math.max(0.4, lit)); }

    // 🦢 백조 한 쌍 (낮)
    const sOn = on && o.night < 0.6;
    if (sOn) { const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8); if (k !== sw.key) { sw.key = k; scanSwan(me.x, me.z); } } else { sw.key = ''; }
    swan.visible = sOn && sw.on;
    if (swan.visible) { tickSwan(dt, o); swan.material.color.setScalar(Math.max(0.45, lit)); } else heart.visible = false;

    // 🌬️ 풍차 (왕국·창조, 밤엔 창문 불빛)
    if (on) { const k = Math.round(me.x / 8) + ',' + Math.round(me.z / 8); if (k !== millKey) { millKey = k; scanMill(me.x, me.z); } } else millKey = '';
    mill.visible = on && mills.length > 0;
    if (mill.visible) mill.material.color.setScalar(Math.max(0.35, lit));

    // 🐞🐛 무당벌레·애벌레 (낮, 비 안 올 때)
    const bOn = on && o.night < 0.5 && !rain;
    if (bOn) { const k = Math.round(me.x / 4) + ',' + Math.round(me.z / 4); if (k !== bugKey) { bugKey = k; scanBugs(me.x, me.z); } } else bugKey = '';
    lb.visible = bOn && lbs.some(b => b.on); cat.visible = bOn && cats.some(c => c.on);
    if (lb.visible) { for (let i = 0; i < NLB; i++) tickLb(lbs[i], i, dt, o); lb.instanceMatrix.needsUpdate = true; lbG.attributes.iF.needsUpdate = true; lb.material.color.setScalar(Math.max(0.45, lit)); }
    if (cat.visible) { for (let i = 0; i < NCT; i++) tickCat(cats[i], i, dt); cat.instanceMatrix.needsUpdate = true; catG.attributes.iC.needsUpdate = true; cat.material.color.setScalar(Math.max(0.45, lit)); }

    // 🐉 용 연 (낮, 비 안 올 때)
    const kOn = on && o.night < 0.45 && !rain;
    if (kOn) { if (!kt.on || Math.hypot(kt.ax - me.x, kt.az - me.z) > 45) { kt.on = false; placeKite(o); } } else kt.on = false;
    kite.visible = line.visible = kOn && kt.on;
    if (kite.visible) { tickKite(dt, o); kite.material.color.setScalar(Math.max(0.45, lit)); }
  };
  H._hideAll = () => { for (const m of [fox, swan, heart, mill, lb, cat, kite, line]) m.visible = false; };
  H._dbg = () => ({ foxes: foxes.filter(f => f.on).map(f => [+f.x.toFixed(1), +f.y, +f.z.toFixed(1), f.st]), swan: sw.on ? [sw.cx, sw.cz, +sw.hp.toFixed(1)] : 0, mills: mills.map(m => [m.x, m.y, m.z]), lbs: lbs.filter(b => b.on).length, cats: cats.filter(c => c.on).length, kite: kt.on ? [kt.ax, kt.ay, kt.az] : 0 });
  H._sw = sw; H._m = () => ({ fox, swan, mill, lb, cat, kite });
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  H.spots = () => { const a = []; if (fox && fox.visible) for (const f of foxes) if (f.on) a.push(['fox', f.x, f.z]); if (swan && swan.visible && sw.on) a.push(['swan', sw.cx, sw.cz]); return a; };
})(window.G);
