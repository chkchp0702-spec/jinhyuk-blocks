// J-City — 나무 아래 버섯(밤엔 파랑·보라 갓이 은은히 빛나요) · 밤 나뭇가지 부엉이(눈 반짝·고개 빙글·깜빡) · 바닷가 모래성(깃발 펄럭·양동이·삽) + 옆으로 종종 게 · 풀밭 민들레 + 바람에 하늘하늘 홀씨
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 버섯 1 + 빛무리 1 · 부엉이 1 · 모래성 1 · 게 1 · 민들레 1 · 홀씨 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Gv = G.Grove = {};
  const NM = 40, NO = 3, NC = 2, NK = 6, NDl = 16, NSd = 64;
  const uTime = { value: 0 }, uNight = { value: 0 };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  let mush, mushG, mGlow, mGlowPos, mGlowCol, owl, owlG, castle, crab, crabG, dand, seeds, seedPos, seedA;
  const owls = [], castles = [{ on: false }, { on: false }], crabs = [], sds = [];
  let trees = [], treeKey = '', treeT = 0, beachKey = '', beachT = 0, dKey = '', dPts = [], nMush = 0;
  const W = () => G.W;
  const hash = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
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
  const hide = (mesh, i) => { tmp.position.set(0, -80, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(0.0001); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); };
  const iAttr = (g, name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute(name, a); return a.array; };
  function ground(x, z) {
    const w = W(), B = w.B, xi = Math.floor(x), zi = Math.floor(z);
    if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1;
    const g = w.topSolid(xi, zi), t = w.get(xi, g, zi);
    if (t !== B.GRASS && t !== B.DIRT && t !== B.SAND) return -1;
    if (w.get(xi, g + 1, zi) || w.get(xi, g + 2, zi)) return -1;
    return g + 1;
  }
  const under = (x, z, g) => W().get(Math.floor(x), g - 1, Math.floor(z));
  // 빛 받는 재질 + 밤에 스스로 빛나는 부분(vGl) — 물고기 떼와 같은 방식
  function glowLambert(head, vtx, begin) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uNight = uNight;
      sh.vertexShader = 'uniform float uTime, uNight; varying float vGl;\n' + head + '\n' + sh.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n vGl = 0.0;\n' + vtx)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (begin || ''));
      sh.fragmentShader = 'varying float vGl;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive + vColor.rgb * vGl;');
    };
    const key = 'grove-' + head + vtx + (begin || ''); m.customProgramCacheKey = () => key; // 같은 함수라도 재질마다 다른 셰이더
    return m;
  }
  function pointsMat(tex, add, size) {
    const PR = Math.min(window.devicePixelRatio || 1, 1.5);
    return new THREE.ShaderMaterial({
      uniforms: { uOp: { value: 0 }, uPR: { value: PR }, uTime, uMap: { value: tex } }, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
      vertexShader: `attribute vec3 aC; attribute float aS; uniform float uPR, uTime; varying vec3 vC; varying float vA;
        void main(){ vC = aC; vA = aS; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(${size.toFixed(1)} * aS / -mv.z, 1.0, ${add ? '44.0' : '40.0'}) * uPR; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: tex ? `uniform float uOp; uniform sampler2D uMap; varying vec3 vC; varying float vA;
        void main(){ vec4 t = texture2D(uMap, vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y)); float a = t.a * uOp * step(0.01, vA); if (a < 0.03) discard; gl_FragColor = vec4(t.rgb * vC, a); }`
        : `uniform float uOp; varying vec3 vC; varying float vA;
        void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), 2.0) * uOp * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * a, 1.0); }`
    });
  }

  Gv.init = function (scene) {
    // ---------- 🍄 버섯 (갓 색은 저마다, 밤엔 갓·점이 은은히 빛나요) ----------
    const C1 = { aCap: 1 }, SP = { aCap: 2 };
    const mp = [
      bx(0.08, 0.2, 0.08, 0, 0.1, 0, 0xf4ecd8), bx(0.1, 0.03, 0.1, 0, 0.12, 0, 0xffffff), // 줄기·턱받이
      bx(0.22, 0.02, 0.22, 0, 0.175, 0, 0xe8d6b8), // 주름
      bx(0.28, 0.07, 0.28, 0, 0.215, 0, 0xffffff, C1), bx(0.2, 0.06, 0.2, 0, 0.275, 0, 0xffffff, C1), bx(0.1, 0.03, 0.1, 0, 0.315, 0, 0xffffff, C1),
      bx(0.05, 0.02, 0.05, 0.05, 0.31, 0.04, 0xffffff, SP), bx(0.045, 0.02, 0.045, -0.06, 0.31, -0.02, 0xffffff, SP), bx(0.04, 0.02, 0.04, 0.01, 0.33, -0.03, 0xffffff, SP),
      bx(0.05, 0.04, 0.02, 0.06, 0.22, 0.142, 0xffffff, SP), bx(0.02, 0.04, 0.05, 0.142, 0.22, -0.05, 0xffffff, SP), bx(0.05, 0.04, 0.02, -0.07, 0.23, -0.142, 0xffffff, SP), bx(0.02, 0.04, 0.05, -0.142, 0.22, 0.06, 0xffffff, SP)
    ];
    mushG = merge(mp, ['aCap']);
    const mph = iAttr(mushG, 'iPh', NM);
    const mm = glowLambert('attribute float aCap, iPh;', `
        #ifdef USE_INSTANCING_COLOR
          if (aCap > 0.5 && aCap < 1.5) vColor.xyz = color.xyz * instanceColor.xyz;
        #endif
        float pul = 0.8 + 0.2 * sin(uTime * 1.6 + iPh);
        vGl = aCap > 1.5 ? uNight * 1.1 * pul : aCap > 0.5 ? uNight * 0.85 * pul : uNight * 0.12;`,
      'transformed.x += sin(uTime * 1.3 + iPh) * max(0.0, position.y - 0.1) * 0.06;');
    mush = new THREE.InstancedMesh(mushG, mm, NM);
    const MC = [0x3a8cff, 0x9a5aff, 0x34d8e0, 0xc060ff, 0x5a6cff, 0xff5a9a];
    const gg = new THREE.BufferGeometry(); mGlowPos = new Float32Array(NM * 3); mGlowCol = new Float32Array(NM * 3); const gs = new Float32Array(NM);
    for (let i = 0; i < NM; i++) { mush.setColorAt(i, col.setHex(MC[i % MC.length])); mph[i] = Math.random() * 6; hide(mush, i); col.setHex(MC[i % MC.length]); mGlowCol.set([col.r, col.g, col.b], i * 3); mGlowPos[i * 3 + 1] = -200; gs[i] = 1; }
    mush.frustumCulled = false; mush.visible = false; scene.add(mush);
    gg.setAttribute('position', new THREE.BufferAttribute(mGlowPos, 3)); gg.setAttribute('aC', new THREE.BufferAttribute(mGlowCol, 3)); gg.setAttribute('aS', new THREE.BufferAttribute(gs, 1));
    mGlow = new THREE.Points(gg, pointsMat(null, true, 200));
    mGlow.frustumCulled = false; mGlow.visible = false; mGlow.renderOrder = 8; scene.add(mGlow);

    // ---------- 🦉 부엉이 (+z 앞, 뒤쪽 -z 로 나뭇가지가 줄기까지) ----------
    const OB = 0x8a6040, OD = 0x6a4428, OC = 0xf0dcb0, HD = { aHead: 1 };
    const op = [
      bx(0.12, 0.12, 1.0, 0, -0.06, -0.38, 0x6a4a2a), bx(0.05, 0.05, 0.3, 0.06, -0.04, -0.2, 0x5a3a1a, null, 0, 0.6, 0), // 나뭇가지·잔가지
      bx(0.1, 0.06, 0.14, -0.08, 0.02, -0.5, 0x5aa040, null, 0, 0.4, 0), bx(0.1, 0.06, 0.12, 0.06, 0.02, -0.62, 0x6ab84a, null, 0, -0.3, 0), // 잎사귀
      bx(0.34, 0.38, 0.3, 0, 0.22, 0, OB), bx(0.24, 0.28, 0.04, 0, 0.2, 0.15, OC),
      bx(0.06, 0.3, 0.24, -0.19, 0.22, -0.01, OD, { aWing: 1 }), bx(0.06, 0.3, 0.24, 0.19, 0.22, -0.01, OD, { aWing: -1 }),
      bx(0.18, 0.1, 0.06, 0, 0.06, -0.17, OD), bx(0.05, 0.03, 0.09, -0.07, 0.015, 0.08, 0xf0a020), bx(0.05, 0.03, 0.09, 0.07, 0.015, 0.08, 0xf0a020),
      // 머리
      bx(0.36, 0.28, 0.3, 0, 0.53, 0, OB, HD), bx(0.3, 0.22, 0.03, 0, 0.52, 0.155, 0xd8b888, HD),
      bx(0.12, 0.12, 0.02, -0.075, 0.54, 0.172, 0xffd23a, { aHead: 1, aEye: 1 }), bx(0.12, 0.12, 0.02, 0.075, 0.54, 0.172, 0xffd23a, { aHead: 1, aEye: 1 }),
      bx(0.045, 0.06, 0.02, -0.075, 0.535, 0.184, 0x111111, { aHead: 1, aEye: 2 }), bx(0.045, 0.06, 0.02, 0.075, 0.535, 0.184, 0x111111, { aHead: 1, aEye: 2 }),
      bx(0.022, 0.022, 0.01, -0.06, 0.56, 0.196, 0xffffff, { aHead: 1, aEye: 3 }), bx(0.022, 0.022, 0.01, 0.09, 0.56, 0.196, 0xffffff, { aHead: 1, aEye: 3 }),
      bx(0.05, 0.07, 0.05, 0, 0.47, 0.18, 0xf0a020, HD),
      bx(0.07, 0.13, 0.05, -0.13, 0.71, 0, OB, HD, 0, 0, 0.4), bx(0.07, 0.13, 0.05, 0.13, 0.71, 0, OB, HD, 0, 0, -0.4),
      bx(0.38, 0.03, 0.32, 0, 0.67, 0, OD, HD) // 정수리 무늬
    ];
    for (let k = 0; k < 6; k++) op.push(bx(0.05, 0.025, 0.01, -0.06 + (k % 3) * 0.06, 0.12 + Math.floor(k / 3) * 0.08 + (k % 2) * 0.02, 0.172, 0x9a7a52)); // 배 무늬
    owlG = merge(op, ['aHead', 'aEye', 'aWing']);
    const oA = new THREE.InstancedBufferAttribute(new Float32Array(NO * 2), 2); owlG.setAttribute('iA', oA); owlG.userData.a = oA.array; // 고개 돌림·눈 감기
    const om = glowLambert('attribute float aHead, aEye, aWing; attribute vec2 iA;', `
        if (aEye > 0.5 && aEye < 1.5) vGl = 0.15 + uNight * (1.6 + 0.3 * sin(uTime * 2.0 + instanceMatrix[3].x)); if (aEye > 2.5) vGl = uNight * 2.0;`, `
        if (aEye > 0.5) transformed.y = 0.54 + (transformed.y - 0.54) * (1.0 - iA.y * 0.92);
        if (aHead > 0.5) { vec3 q = transformed; float c = cos(iA.x), s = sin(iA.x); transformed.x = q.x * c + q.z * s; transformed.z = -q.x * s + q.z * c; transformed.y += sin(uTime * 1.7 + instanceMatrix[3].x) * 0.008; }
        if (aWing != 0.0) transformed.x += aWing * sin(uTime * 0.9 + instanceMatrix[3].z) * 0.006;`);
    owl = new THREE.InstancedMesh(owlG, om, NO);
    for (let i = 0; i < NO; i++) { owls.push({ on: false, tr: null, hd: 0, hT: 0, bl: 0, blT: 2 + i, t: 0 }); hide(owl, i); }
    owl.frustumCulled = false; owl.visible = false; scene.add(owl);

    // ---------- 🏰 모래성 (+양동이·삽·조개) ----------
    const S1 = 0xead296, S2 = 0xdcbc78, S3 = 0xc9a862;
    const cp = [
      bx(1.6, 0.16, 1.6, 0, 0.08, 0, S2), bx(1.3, 0.04, 1.3, 0, 0.17, 0, S3),
      bx(0.72, 0.62, 0.72, 0, 0.5, 0, S1), bx(0.76, 0.04, 0.76, 0, 0.42, 0, S3), bx(0.56, 0.18, 0.56, 0, 0.9, 0, S1),
      bx(0.22, 0.32, 0.03, 0, 0.34, 0.37, 0x8a6a40), bx(0.1, 0.12, 0.03, -0.2, 0.62, 0.37, 0x6a5030), bx(0.1, 0.12, 0.03, 0.2, 0.62, 0.37, 0x6a5030),
      bx(0.03, 0.55, 0.03, 0, 1.25, 0, 0x8a6a40), bx(0.32, 0.2, 0.02, 0.17, 1.4, 0, 0xff4a4a, { aFlag: 1 }), bx(0.1, 0.06, 0.025, 0.14, 1.42, 0, 0xffe040, { aFlag: 1 })
    ];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 0.6, z = sz * 0.6;
      cp.push(bx(0.36, 0.56, 0.36, x, 0.44, z, S1), bx(0.4, 0.04, 0.4, x, 0.3, z, S3), bx(0.4, 0.04, 0.4, x, 0.55, z, S3));
      for (const [ox, oz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) cp.push(bx(0.1, 0.12, 0.1, x + ox, 0.78, z + oz, S1));
    }
    for (const [ox, oz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) cp.push(bx(0.12, 0.12, 0.12, ox, 1.05, oz, S1));
    cp.push(bx(0.08, 0.03, 0.1, -0.45, 0.18, 0.72, 0xffb0c0, null, 0, 0.4, 0), bx(0.08, 0.03, 0.08, 0.35, 0.18, 0.74, 0xffffff, null, 0, -0.3, 0), bx(0.1, 0.03, 0.08, 0.74, 0.18, 0.1, 0xffd0a0)); // 조개
    cp.push(bx(0.3, 0.3, 0.3, 1.15, 0.15, 0.55, 0x3a8aff), bx(0.32, 0.04, 0.32, 1.15, 0.31, 0.55, 0x2a6ad8), bx(0.03, 0.2, 0.03, 1.0, 0.38, 0.55, 0xffe040), bx(0.03, 0.2, 0.03, 1.3, 0.38, 0.55, 0xffe040), bx(0.32, 0.03, 0.03, 1.15, 0.47, 0.55, 0xffe040)); // 양동이
    cp.push(bx(0.05, 0.04, 0.42, 1.05, 0.04, -0.4, 0xff5a3a, null, 0, 0.5, 0), bx(0.16, 0.03, 0.16, 1.17, 0.03, -0.6, 0xff5a3a, null, 0, 0.5, 0)); // 삽
    const cg = merge(cp, ['aFlag']);
    const cm = new THREE.MeshLambertMaterial({ vertexColors: true });
    cm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aFlag;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aFlag > 0.5) transformed.z += sin(uTime * 7.0 - position.x * 14.0) * 0.06 * max(0.0, position.x);`);
    };
    castle = new THREE.InstancedMesh(cg, cm, NC);
    for (let i = 0; i < NC; i++) hide(castle, i);
    castle.frustumCulled = false; castle.visible = false; scene.add(castle);

    // ---------- 🦀 게 (+z 앞, 옆으로 종종 · 집게 딸깍) ----------
    const KR = 0xff5a3a, KL = 0xff7a50;
    const kp = [
      bx(0.36, 0.14, 0.26, 0, 0.13, 0, KR), bx(0.28, 0.06, 0.2, 0, 0.22, 0, KL), bx(0.1, 0.03, 0.02, 0, 0.12, 0.132, 0x6a1a10),
      bx(0.03, 0.12, 0.03, -0.07, 0.27, 0.09, KR), bx(0.03, 0.12, 0.03, 0.07, 0.27, 0.09, KR),
      bx(0.07, 0.07, 0.07, -0.07, 0.34, 0.09, 0xffffff), bx(0.07, 0.07, 0.07, 0.07, 0.34, 0.09, 0xffffff),
      bx(0.04, 0.04, 0.02, -0.07, 0.345, 0.128, 0x111111), bx(0.04, 0.04, 0.02, 0.07, 0.345, 0.128, 0x111111)
    ];
    for (const s of [-1, 1]) {
      kp.push(bx(0.06, 0.06, 0.16, s * 0.2, 0.14, 0.16, KR, null, 0, s * 0.4, 0));
      kp.push(bx(0.12, 0.06, 0.13, s * 0.25, 0.18, 0.28, KL, { aClaw: 1 }), bx(0.12, 0.04, 0.11, s * 0.25, 0.12, 0.27, KR, { aClaw: -1 }));
      for (let k = 0; k < 3; k++) kp.push(bx(0.18, 0.03, 0.03, s * 0.25, 0.07, -0.08 + k * 0.08, KR, { aLeg: (k % 2 ? 1 : -1) * s }, 0, 0, s * -0.5));
    }
    crabG = merge(kp, ['aClaw', 'aLeg']);
    const kw = iAttr(crabG, 'iW', NK); crabG.userData.w = kw;
    const km = new THREE.MeshLambertMaterial({ vertexColors: true });
    km.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime; attribute float aClaw, aLeg, iW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float snap = max(0.0, sin(uTime * 9.0 + iW * 0.3 + instanceMatrix[3].x)) * step(0.3, sin(uTime * 1.3 + instanceMatrix[3].z));
        if (aClaw > 0.5) transformed.y += snap * 0.045;
        if (aClaw < -0.5) transformed.y -= snap * 0.015;
        if (aLeg != 0.0) transformed.y += sin(iW + aLeg) * 0.03 * max(0.0, abs(position.x) - 0.17) * 8.0;
        transformed.y += abs(sin(iW)) * 0.012;`);
    };
    crab = new THREE.InstancedMesh(crabG, km, NK);
    for (let i = 0; i < NK; i++) { crabs.push({ on: false, c: i % NC, x: 0, y: 0, z: 0, r: 0, dir: 1, t: 0, w: 0, mv: 0 }); hide(crab, i); }
    crab.frustumCulled = false; crab.visible = false; scene.add(crab);

    // ---------- 🌼 민들레 (하얀 솜털 공 + 노란 꽃 섞어서) ----------
    const sph = new THREE.SphereGeometry(0.13, 8, 6);
    const dp = [
      bx(0.025, 0.48, 0.025, 0, 0.24, 0, 0x5aa040, { aSw: 1 }),
      { g: sph, m: mtx(0, 0.52, 0), c: 0xffffff, a: { aSw: 1, aPuff: 1 } },
      bx(0.05, 0.05, 0.05, 0, 0.52, 0, 0xc8b070, { aSw: 1 }),
      bx(0.06, 0.02, 0.24, 0.0, 0.01, 0.1, 0x4a9a38, null, 0, 0.2, 0), bx(0.06, 0.02, 0.22, 0, 0.01, -0.1, 0x4a9a38, null, 0, -0.5, 0), bx(0.22, 0.02, 0.06, 0.1, 0.01, 0, 0x5aaa40, null, 0, 0.3, 0)
    ];
    for (let k = 0; k < 14; k++) { // 솜털 꼭지 (골고루 퍼진 점)
      const yy = 1 - (k + 0.5) / 14 * 2, rr = Math.sqrt(1 - yy * yy), a = k * 2.39996, n = new THREE.Vector3(Math.cos(a) * rr, yy, Math.sin(a) * rr);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n), m = new THREE.Matrix4().compose(n.clone().multiplyScalar(0.135).add(new THREE.Vector3(0, 0.52, 0)), q, new THREE.Vector3(1, 1, 1));
      dp.push({ g: new THREE.BoxGeometry(0.06, 0.05, 0.06), m, c: 0xffffff, a: { aSw: 1, aPuff: 1 } });
    }
    const dg = merge(dp, ['aSw', 'aPuff']);
    const dk = iAttr(dg, 'iK', NDl); dg.userData.k = dk;
    const dmat = glowLambert('attribute float aSw, aPuff, iK;', `
        if (aPuff > 0.5) { vColor.xyz = iK > 0.5 ? vec3(1.0, 0.82, 0.12) : vec3(1.0); vGl = 0.25 + uNight * 0.2; }`, `
        if (aPuff > 0.5 && iK > 0.5) { vec3 c = vec3(0.0, 0.52, 0.0); transformed = c + (transformed - c) * vec3(1.1, 0.45, 1.1); }
        if (aSw > 0.5) { float k = position.y * position.y; transformed.x += sin(uTime * 1.9 + instanceMatrix[3].x * 0.7) * k * 0.12; transformed.z += cos(uTime * 1.5 + instanceMatrix[3].z * 0.7) * k * 0.06; }`);
    dand = new THREE.InstancedMesh(dg, dmat, NDl);
    for (let i = 0; i < NDl; i++) hide(dand, i);
    dand.frustumCulled = false; dand.visible = false; scene.add(dand);

    // ---------- 홀씨 (낙하산 모양 점) ----------
    const sT = canvasTex(64, 64, (x) => {
      x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(32, 20); x.lineTo(32, 54); x.stroke();
      x.lineWidth = 1.5;
      for (let k = 0; k < 11; k++) { const a = Math.PI * (1.05 + k * 0.09); x.beginPath(); x.moveTo(32, 20); x.lineTo(32 + Math.cos(a) * 20, 20 + Math.sin(a) * 15); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(32, 12, 19, 9, 0, 0, 6.3); x.fill();
      x.fillStyle = '#a08050'; x.beginPath(); x.ellipse(32, 56, 2.5, 5, 0, 0, 6.3); x.fill();
    });
    const sg = new THREE.BufferGeometry(); seedPos = new Float32Array(NSd * 3); const sc = new Float32Array(NSd * 3).fill(1); seedA = new Float32Array(NSd);
    for (let i = 0; i < NSd; i++) { seedPos[i * 3 + 1] = -200; sds.push({ on: false, x: 0, y: 0, z: 0, vy: 0, ph: Math.random() * 6, life: 0, s: 1 }); }
    sg.setAttribute('position', new THREE.BufferAttribute(seedPos, 3)); sg.setAttribute('aC', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(seedA, 1));
    seeds = new THREE.Points(sg, pointsMat(sT, false, 125));
    seeds.frustumCulled = false; seeds.visible = false; seeds.renderOrder = 7; scene.add(seeds);
  };

  // ---------- 주변 나무 찾기 (줄기 맨 위 바로 위가 잎) ----------
  function scanTrees(cx, cz) {
    const w = W(), B = w.B, R = 20; trees = [];
    const x0 = Math.max(1, Math.floor(cx) - R), x1 = Math.min(w.SX - 2, Math.floor(cx) + R), z0 = Math.max(1, Math.floor(cz) - R), z1 = Math.min(w.SZ - 2, Math.floor(cz) + R);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const g = w.topSolid(x, z); if (w.get(x, g, z) !== B.LOG || w.get(x, g + 1, z) !== B.LEAF) continue;
      let base = g; while (base > 0 && w.get(x, base - 1, z) === B.LOG) base--;
      if (g - base < 2) continue;
      trees.push({ x, z, y0: base, y1: g, d: (x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2 });
    }
    trees.sort((a, b) => a.d - b.d); trees.length = Math.min(trees.length, 18);
    // 버섯: 나무마다 자리가 늘 같아요(hash)
    const w2 = w; nMush = 0;
    for (const t of trees) {
      for (let k = 0; k < 4 && nMush < NM; k++) {
        if (hash(t.x, t.z, k + 1) > 0.62) continue;
        const a = hash(t.x, t.z, k + 11) * 6.28, r = 0.75 + hash(t.x, t.z, k + 21) * 1.5, x = t.x + 0.5 + Math.cos(a) * r, z = t.z + 0.5 + Math.sin(a) * r, g = ground(x, z);
        if (g < 0 || under(x, z, g) !== w2.B.GRASS || Math.abs(g - t.y0) > 1) continue;
        const s = 1.1 + hash(t.x, t.z, k + 31) * 1.0, i = nMush++;
        tmp.position.set(x, g, z); tmp.rotation.set(0, a * 3, 0); tmp.scale.setScalar(s); tmp.updateMatrix(); mush.setMatrixAt(i, tmp.matrix);
        mGlowPos[i * 3] = x; mGlowPos[i * 3 + 1] = g + 0.3 * s; mGlowPos[i * 3 + 2] = z;
      }
    }
    for (let i = nMush; i < NM; i++) { hide(mush, i); mGlowPos[i * 3 + 1] = -200; }
    mush.instanceMatrix.needsUpdate = true; mGlow.geometry.attributes.position.needsUpdate = true;
    // 부엉이: 나와 4칸 넘게 떨어진 나무 중 셋, 잎 아래 빈 곳 가지 위
    let n = 0;
    for (const o of owls) o.on = false;
    for (const t of trees) {
      if (n >= NO) break;
      if (t.d < 16 || hash(t.x, t.z, 77) > 0.6) continue;
      const k0 = Math.floor(hash(t.x, t.z, 78) * 4);
      for (let kk = 0; kk < 4; kk++) {
        const k = (k0 + kk) % 4, dx = [1, 0, -1, 0][k], dz = [0, 1, 0, -1][k];
        let y = t.y1 - 1; while (y > t.y0 + 1 && w.get(t.x + dx, y, t.z + dz) === w.B.LEAF) y--;
        if (w.get(t.x + dx, y, t.z + dz) !== 0) continue;
        const o = owls[n++]; o.on = true; o.x = t.x + 0.5 + dx * 0.88; o.z = t.z + 0.5 + dz * 0.88; o.y = y + 0.1; o.r = Math.atan2(dx, dz); o.hd = 0; o.hT = 0; o.t = 0;
        break;
      }
    }
  }

  // ---------- 바닷가 모래성 자리 (물 가까운 평평한 모래) ----------
  function isSand(x, z) { const g = ground(x, z); return g >= 0 && under(x, z, g) === W().B.SAND ? g : -1; }
  function nearWater(x, z) { const w = W(); for (let r = 1; r <= 4; r++) for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xi = Math.floor(x + dx), zi = Math.floor(z + dz); if (xi > 0 && zi > 0 && xi < w.SX && zi < w.SZ && w.get(xi, w.SEA, zi) === w.B.WATER) return true; } return false; }
  function placeCastles(cx, cz) {
    const w = W(); let n = 0;
    for (const c of castles) c.on = false;
    for (let tries = 0; tries < 140 && n < NC; tries++) {
      const a = Math.random() * 6.28, d = 5 + Math.random() * 20, x = Math.floor(cx + Math.cos(a) * d) + 0.5, z = Math.floor(cz + Math.sin(a) * d) + 0.5;
      const g = isSand(x, z); if (g < 0 || g > w.SEA + 3) continue;
      let ok = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (isSand(x + dx, z + dz) === g) ok++;
      if (ok < 8 || !nearWater(x, z)) continue;
      if (n && Math.hypot(x - castles[0].x, z - castles[0].z) < 8) continue;
      const c = castles[n]; c.on = true; c.x = x; c.z = z; c.y = g; c.r = Math.floor(Math.random() * 4) * Math.PI / 2 + (Math.random() - 0.5) * 0.3;
      tmp.position.set(x, g, z); tmp.rotation.set(0, c.r, 0); tmp.scale.setScalar(1.15); tmp.updateMatrix(); castle.setMatrixAt(n, tmp.matrix);
      n++;
    }
    for (let i = n; i < NC; i++) hide(castle, i);
    castle.instanceMatrix.needsUpdate = true;
    for (const k of crabs) k.on = false;
  }
  function tickCrab(k, i, dt, o) {
    const c = castles[k.c];
    if (!c.on) { k.on = false; return hide(crab, i); }
    if (!k.on) {
      for (let tr = 0; tr < 8 && !k.on; tr++) { const a = Math.random() * 6.28, r = 1.6 + Math.random() * 2.5, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; const g = isSand(x, z); if (g >= 0) { k.on = true; k.x = x; k.z = z; k.y = g; k.r = Math.random() * 6.28; k.t = 1; k.mv = 0; } }
      if (!k.on) return hide(crab, i);
    }
    const dme = Math.hypot(k.x - o.me.x, k.z - o.me.z);
    k.t -= dt;
    if (dme < 2.2 && k.mv < 2) { k.mv = 2; k.t = 1.2; k.dir = ((k.x - o.me.x) * Math.cos(k.r) - (k.z - o.me.z) * Math.sin(k.r)) > 0 ? 1 : -1; } // 놀라서 후다닥
    if (k.t <= 0) { if (k.mv) { k.mv = 0; k.t = 0.8 + Math.random() * 2.2; } else { k.mv = 1; k.t = 0.8 + Math.random() * 1.6; k.dir = Math.random() < 0.5 ? 1 : -1; if (Math.random() < 0.4) k.r += (Math.random() - 0.5) * 1.6; } }
    if (k.mv) {
      const sp = k.mv === 2 ? 2.6 : 0.9, vx = Math.cos(k.r) * k.dir, vz = -Math.sin(k.r) * k.dir; // 몸의 옆(+x)
      const nx = k.x + vx * sp * dt, nz = k.z + vz * sp * dt, g = isSand(nx, nz);
      if (g >= 0 && Math.abs(g - k.y) <= 1 && Math.hypot(nx - c.x, nz - c.z) < 6 && Math.hypot(nx - c.x, nz - c.z) > 1.3) { k.x = nx; k.z = nz; k.y = g; }
      else k.dir = -k.dir;
      k.w += dt * (k.mv === 2 ? 26 : 16);
    }
    crabG.userData.w[i] = k.w;
    tmp.position.set(k.x, k.y, k.z); tmp.rotation.set(0, k.r, 0); tmp.scale.setScalar(1.25); tmp.updateMatrix(); crab.setMatrixAt(i, tmp.matrix);
  }

  // ---------- 민들레 자리 (풀밭 칸마다 hash 로 늘 같은 자리) ----------
  function scanDand(cx, cz) {
    const w = W(), R = 14; dPts = [];
    const x0 = Math.max(1, Math.floor(cx) - R), x1 = Math.min(w.SX - 2, Math.floor(cx) + R), z0 = Math.max(1, Math.floor(cz) - R), z1 = Math.min(w.SZ - 2, Math.floor(cz) + R);
    for (let x = x0; x <= x1 && dPts.length < NDl; x++) for (let z = z0; z <= z1 && dPts.length < NDl; z++) {
      if (hash(x, z, 5) > 0.035) continue;
      const px = x + 0.3 + hash(x, z, 6) * 0.4, pz = z + 0.3 + hash(x, z, 7) * 0.4, g = ground(px, pz);
      if (g < 0 || under(px, pz, g) !== w.B.GRASS) continue;
      dPts.push({ x: px, y: g, z: pz, yel: hash(x, z, 8) < 0.3 });
    }
    for (let i = 0; i < NDl; i++) {
      const d = dPts[i];
      if (!d) { hide(dand, i); continue; }
      dand.geometry.userData.k[i] = d.yel ? 1 : 0;
      tmp.position.set(d.x, d.y, d.z); tmp.rotation.set(0, hash(d.x, d.z, 9) * 6.28, 0); tmp.scale.setScalar(1.25 + hash(d.x, d.z, 10) * 0.4); tmp.updateMatrix(); dand.setMatrixAt(i, tmp.matrix);
    }
    dand.instanceMatrix.needsUpdate = true; dand.geometry.attributes.iK.needsUpdate = true;
  }

  Gv.update = function (dt, o) {
    if (!mush) return;
    uTime.value = o.time;
    const w = W(), walk = !o.cityView, peace = w.mode !== 'war', rain = G.Weather && G.Weather.kind ? 1 : 0, lit = Math.min(1, o.L + 0.2);
    const me = o.me, gN = Math.max(0, Math.min(1, (o.night - 0.25) / 0.4));
    uNight.value = gN;
    const on = walk && peace;

    // 나무·버섯·부엉이 자리
    if (on && !Gv._freeze) {
      treeT -= dt;
      const key = Math.round(me.x / 5) + ',' + Math.round(me.z / 5);
      if (key !== treeKey || treeT <= 0) { if (key !== treeKey || treeT < -4) { scanTrees(me.x, me.z); treeT = 5; } treeKey = key; }
    } else treeKey = '';

    // 🍄 버섯 (왕국·창조, 늘 있고 밤엔 빛나요)
    mush.visible = on && nMush > 0;
    mGlow.visible = mush.visible && gN > 0.02;
    if (mush.visible) { mush.material.color.setScalar(Math.max(0.35, lit)); mGlow.material.uniforms.uOp.value = gN * 0.9; }

    // 🦉 부엉이 (밤)
    const oOn = on && o.night > 0.4;
    owl.visible = oOn;
    if (oOn) {
      const A = owlG.userData.a;
      for (let i = 0; i < NO; i++) {
        const b = owls[i];
        if (!b.on) { hide(owl, i); continue; }
        b.t = Math.min(1, b.t + dt * 0.8);
        const dme = Math.hypot(b.x - me.x, b.z - me.z);
        let want;
        if (dme < 12) { let a = Math.atan2(me.x - b.x, me.z - b.z) - b.r; a = Math.atan2(Math.sin(a), Math.cos(a)); want = Math.max(-2.2, Math.min(2.2, a)); } // 나를 빤히
        else { b.hT -= dt; if (b.hT <= 0) { b.hT = 1.5 + Math.random() * 3; b.hw = (Math.random() - 0.5) * 4.2; } want = b.hw || 0; } // 고개 빙글
        b.hd += (want - b.hd) * Math.min(1, dt * 3.5);
        b.blT -= dt; if (b.blT <= 0) { b.bl = 0.22; b.blT = 2 + Math.random() * 4; }
        const bl = b.bl > 0 ? Math.sin((1 - b.bl / 0.22) * Math.PI) : 0; b.bl = Math.max(0, b.bl - dt);
        A[i * 2] = b.hd; A[i * 2 + 1] = bl;
        tmp.position.set(b.x, b.y, b.z); tmp.rotation.set(0, b.r, 0); tmp.scale.setScalar(1.22 * Math.max(0.0001, b.t)); tmp.updateMatrix(); owl.setMatrixAt(i, tmp.matrix);
      }
      owl.instanceMatrix.needsUpdate = true; owlG.attributes.iA.needsUpdate = true; owl.material.color.setScalar(Math.max(0.45, lit));
    } else for (const b of owls) b.t = 0;

    // 🏰 모래성 + 🦀 게 (왕국·창조 바닷가)
    if (on) {
      beachT -= dt;
      const far = !castles[0].on || Math.hypot(castles[0].x - me.x, castles[0].z - me.z) > 34;
      if (far && beachT <= 0) { placeCastles(me.x, me.z); beachT = 4; }
    } else for (const c of castles) c.on = false;
    castle.visible = on && castles[0].on;
    crab.visible = castle.visible;
    if (castle.visible) {
      castle.material.color.setScalar(Math.max(0.4, lit));
      for (let i = 0; i < NK; i++) tickCrab(crabs[i], i, dt, o);
      crab.instanceMatrix.needsUpdate = true; crabG.attributes.iW.needsUpdate = true; crab.material.color.setScalar(Math.max(0.4, lit));
    }

    // 🌼 민들레 + 홀씨 (낮, 비 안 올 때 홀씨가 바람 타고 하늘하늘)
    if (on) { const key = Math.round(me.x / 5) + ',' + Math.round(me.z / 5); if (key !== dKey) { dKey = key; scanDand(me.x, me.z); } } else dKey = '';
    dand.visible = on && dPts.length > 0;
    if (dand.visible) dand.material.color.setScalar(Math.max(0.35, lit));
    const sOn = dand.visible && o.L > 0.35 && o.night < 0.3 && !rain;
    const puffs = dPts.filter(d => !d.yel);
    seeds.visible = sOn || sds.some(s => s.on);
    if (seeds.visible) {
      const wa = o.time * 0.05, wx = Math.cos(wa) * 0.9, wz = Math.sin(wa) * 0.9;
      for (let i = 0; i < NSd; i++) {
        const s = sds[i];
        if (!s.on) {
          if (!sOn || !puffs.length || Math.random() > dt * 2.2) { seedA[i] = 0; seedPos[i * 3 + 1] = -200; continue; }
          const d = puffs[(Math.random() * puffs.length) | 0];
          s.on = true; s.x = d.x + (Math.random() - 0.5) * 0.2; s.z = d.z + (Math.random() - 0.5) * 0.2; s.y = d.y + 0.7; s.vy = 0.15 + Math.random() * 0.3; s.life = 0; s.max = 9 + Math.random() * 7; s.s = 0.8 + Math.random() * 0.5;
        }
        s.life += dt;
        s.x += (wx + Math.sin(o.time * 1.1 + s.ph) * 0.5) * dt; s.z += (wz + Math.cos(o.time * 0.9 + s.ph * 1.3) * 0.5) * dt; s.y += (s.vy + Math.sin(o.time * 1.7 + s.ph) * 0.25) * dt;
        const fade = Math.min(1, s.life / 0.6) * Math.min(1, (s.max - s.life) / 1.5);
        if (s.life > s.max || fade <= 0) { s.on = false; seedA[i] = 0; seedPos[i * 3 + 1] = -200; continue; }
        seedPos[i * 3] = s.x; seedPos[i * 3 + 1] = s.y; seedPos[i * 3 + 2] = s.z; seedA[i] = s.s * fade;
      }
      seeds.geometry.attributes.position.needsUpdate = true; seeds.geometry.attributes.aS.needsUpdate = true;
      seeds.material.uniforms.uOp.value = Math.max(0.4, lit);
    }
  };
  Gv._hideAll = () => { for (const m of [mush, mGlow, owl, castle, crab, dand, seeds]) m.visible = false; };
  Gv._pts = () => ({ d: dPts.map(d => [d.x, d.y, d.z, d.yel ? 1 : 0]), m: Array.from({ length: nMush }, (_, i) => [mGlowPos[i * 3], mGlowPos[i * 3 + 1], mGlowPos[i * 3 + 2]]) });
  Gv._dbg = () => ({ n: +uNight.value.toFixed(2), trees: trees.length, mush: nMush, owls: owls.filter(b => b.on).map(b => [+b.x.toFixed(1), b.y, +b.z.toFixed(1), +b.r.toFixed(2)]), castles: castles.map(c => c.on ? [c.x, c.y, c.z] : 0), crabs: crabs.filter(k => k.on).length, dand: dPts.length, seeds: sds.filter(s => s.on).length });
  // 🔍 동물 탐험 수첩(explore.js)용: [종류, x, z]
  Gv.spots = () => { const a = []; if (owl && owl.visible) for (const o of owls) if (o.on) a.push(['owl', o.x, o.z]); if (crab && crab.visible) for (const c of crabs) if (c.on) a.push(['crab', c.x, c.z]); return a; };
})(window.G);
