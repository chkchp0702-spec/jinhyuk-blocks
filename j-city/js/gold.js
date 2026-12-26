// J-City — 무지개 끝 황금 항아리(비 그친 뒤 무지개가 뜨면 풀밭 항아리로 꼬마 무지개가 쏙, 금화가 퐁퐁 튀고 요정이 반짝반짝 — 왕국·창조)
//          · 구름 위 꼬마 정원(구름 꽃밭에서 곰이 물뿌리개로 물을 주면 꽃이 쑥쑥 춤추고 꼬마 무지개, 나비 팔랑 — 세 세계 낮)
//          · 밤 연못 등불 뗏목(밀짚모자 개구리 사공이 노를 저어 빙글, 등불 빛 물결 + 둘레에 연꽃 등불 둥실 — 왕국·창조 밤)
//          · 전쟁 세상 성벽 위 나팔 병사(편 색 깃발 단 나팔을 가끔 빰빠라밤, 이긴 편은 쉬지 않고 신나게 음표가 우르르)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 위치·체력을 보고 그리기만 해요).
// 그리기 호출: 항아리 1(무지개 뜰 때) · 구름 정원 1 · 뗏목 1(밤) · 나팔 병사 1(전쟁) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const Gd = G.Gold = {};
  let K, pot, gard, raft, trum, sPot, key = '', pondT = 0, wallT = 0;
  const gd = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0 }, rf = { on: false, x: 0, z: 0 };
  const GQ = [new THREE.Vector3(), new THREE.Vector3()], uA = { value: 0 }, uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uW = { value: -1 };
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const oct = r => new THREE.SphereGeometry(r, 4, 2);
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };

  Gd.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8;
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };
    const coin = (x, y, z, rx, rz, a) => ({ g: new THREE.CylinderGeometry(0.17, 0.17, 0.05, 10), m: mtx(x, y, z, rx, 0, rz), c: 0xffd23a, a: Object.assign({ aGl: 1.1 }, a || {}) });

    // ---------- 🌈🪙 무지개 끝 황금 항아리 (항아리 가운데 0, 나를 보는 쪽 +z, 무지개는 -x 쪽에서 내려와 항아리로 쏙) ----------
    const p = [];
    p.push(sph(0.78, 0, 0.62, 0, 1, 0.82, 1, 0x2e2e36, null, 14, 10)); // 까만 솥 항아리
    p.push({ g: new THREE.TorusGeometry(0.62, 0.11, 6, 18), m: mtx(0, 1.08, 0, Math.PI / 2, 0, 0), c: 0x3a3a44 });
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; p.push(bx(0.14, 0.3, 0.14, Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5, 0x2a2a30)); }
    p.push(sph(0.58, 0, 1.1, 0, 1, 0.42, 1, 0xffc82a, { aGl: 1.3 }, 12, 6)); // 금화 더미
    for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.1 + (k % 3) * 0.16; p.push(coin(Math.cos(a) * r, 1.24 + (2 - k % 3) * 0.06, Math.sin(a) * r, 0.4 * Math.sin(k), 0.4 * Math.cos(k * 1.7))); }
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, r = 1.05 + (k % 2) * 0.35; p.push(coin(Math.cos(a) * r, 0.03, Math.sin(a) * r + 0.2, 0, 0)); } // 바닥에 떨어진 금화
    for (const [x, z, c] of [[0.95, 0.75, 0xff5a8a], [-0.9, 0.85, 0x5ad0ff], [0.4, 1.25, 0x7ae07a]]) p.push(sph(0.15, x, 0.12, z, 1.2, 0.9, 1, c, { aGl: 1.2 }, 6, 4), sph(0.07, x, 0.2, z, 1, 1, 1, WH, { aGl: 2 }, 4, 3)); // 보석
    for (let k = 0; k < 12; k++) p.push(coin(0, 0, 0, Math.PI / 2, 0, { aCn: k + 1 })); // 퐁퐁 튀는 금화
    for (let b = 0; b < 7; b++) { const R = 3.6 - b * 0.17; p.push({ g: new THREE.TorusGeometry(R, 0.1, 4, 26, Math.PI), m: mtx(-R + 0.05 * b, 1.05, -0.1), c: RB[b], a: { aBw: 1, aGl: 1.4 } }); } // 꼬마 무지개 (발끝이 항아리 속)
    // 요정 (항아리 둘레를 날며 반짝)
    { const A = { aFy: 1 };
      p.push(sph(0.13, 0, 0, 0, 1, 1.3, 1, 0xff9ad0, Object.assign({ aGl: 0.6 }, A), 8, 6), sph(0.11, 0, 0.22, 0, 1, 1, 1, 0xffe0c8, A, 8, 6), sph(0.12, 0, 0.27, -0.02, 1.05, 0.9, 1, 0xffd23a, A, 8, 5));
      for (const s of [-1, 1]) p.push(sph(0.02, s * 0.045, 0.23, 0.1, 1, 1, 1, BK, A, 4, 3), sph(0.025, s * 0.07, 0.19, 0.09, 1, 0.6, 0.5, PK, A, 4, 3));
      for (const s of [-1, 1]) p.push(tri2([0, 0.05, -0.05, s * 0.42, 0.38, -0.12, s * 0.38, -0.02, -0.12], 0xbff0ff, { aFy: 1, aWg: s, aGl: 1.2 }), tri2([0, 0.0, -0.05, s * 0.3, -0.24, -0.1, s * 0.12, -0.28, -0.08], 0xffc8f0, { aFy: 1, aWg: s, aGl: 1.2 }));
      p.push(beam([0.12, 0.02, 0.05], [0.32, 0.3, 0.1], 0.015, 0xffffff, A), star(0.32, 0.34, 0.1, 0.09, 0xfff07a, Object.assign({ aGl: 2 }, A))); }
    for (let k = 1; k <= 10; k++) p.push({ g: oct(0.07 * (1.2 - k * 0.07)), m: mtx(0, 0, 0), c: [0xfff07a, 0xffffff, 0xffb0f0][k % 3], a: { aTr: k, aGl: 2 } }); // 요정 별가루 꼬리
    for (let k = 0; k < 10; k++) p.push(star(0, 0, 0, 0.1 + (k % 3) * 0.04, k % 2 ? 0xfff07a : WH, { aTw: k + 1, aGl: 2 })); // 반짝 별
    const pm = withU(animLambert('goldpot', `uniform float uA; attribute float aGl, aCn, aBw, aFy, aWg, aTr, aTw; varying float vGl;
      vec3 fyP(float t){ float a = t * 1.1; return vec3(cos(a) * 1.5, 1.9 + sin(t * 2.3) * 0.35, sin(a) * 1.3 + 0.2); }`, 'vGl = aGl * (aTw > 0.5 ? 0.5 + max(0.0, sin(uTime * 4.0 + aTw * 2.1)) : 1.0);', `
        if (aBw > 0.5) { transformed.y = 1.05 + (transformed.y - 1.05) * uA; transformed.x *= mix(0.4, 1.0, uA); }
        if (aCn > 0.5) { float k = aCn, t = fract(uTime * 0.45 + k / 12.0), a = k * 2.399, sp = 0.7 + fract(k * 0.53) * 0.9;
          float an = uTime * 9.0 + k; transformed.xz = vec2(transformed.x * cos(an) - transformed.z * sin(an), transformed.x * sin(an) + transformed.z * cos(an));
          transformed *= smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.8, 1.0, t));
          float h = max(0.03, 1.2 + t * 6.0 - t * t * 7.5); transformed += vec3(cos(a) * sp * t * 1.6, h, sin(a) * sp * t * 1.6); }
        if (aFy > 0.5) { if (aWg != 0.0) { float f = sin(uTime * 30.0) * 0.6; transformed.z += abs(transformed.x) * f * 0.8; }
          vec3 a = fyP(uTime), b = fyP(uTime + 0.05); float yw = atan(b.x - a.x, b.z - a.z); float c = cos(yw), s = sin(yw);
          transformed.xz = vec2(transformed.x * c + transformed.z * s, -transformed.x * s + transformed.z * c); transformed *= 1.6; transformed += a; }
        if (aTr > 0.5) { transformed *= 1.0 + sin(uTime * 8.0 + aTr) * 0.3; transformed += fyP(uTime - aTr * 0.09) + vec3(0.0, 0.15 - aTr * 0.03, 0.0); }
        if (aTw > 0.5) { float k = aTw, an = k * 2.399; transformed *= 0.4 + max(0.0, sin(uTime * 4.0 + k * 2.1)); transformed += vec3(cos(an) * (0.9 + fract(k * 0.37)), 1.3 + fract(k * 0.61) * 1.4, sin(an) * (0.9 + fract(k * 0.37))); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 2.0) * 0.32);'], THREE.DoubleSide), { uA });
    pot = new THREE.Mesh(merge(p, ['aGl', 'aCn', 'aBw', 'aFy', 'aWg', 'aTr', 'aTw']), pm); cull(pot, 1.4); pot.visible = false; scene.add(pot);
    sPot = G.Treetop.add(36, 617, 1, 3, 8, pot); sPot.away = 5;

    // ---------- ☁️🌷 구름 위 꼬마 정원 (정원 바닥 가운데 0, 나를 보는 쪽 +z) ----------
    const c = [], SP = [-0.28, 0.78, 0.3]; // 물뿌리개 주둥이 끝
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.2832, r = k % 2 ? 2.9 : 2.5; c.push(sph(1.35 + (k % 3) * 0.3, Math.cos(a) * r, -0.95 - (k % 2) * 0.25, Math.sin(a) * r * 0.75, 1, 0.62, 1, WH, { aGl: 0.5 }, 10, 7)); }
    c.push(sph(2.6, 0, -1.15, 0, 1.25, 0.4, 0.95, WH, { aGl: 0.5 }, 14, 8));
    for (let k = 0; k < 5; k++) c.push(sph(0.9, -3.2 + k * 1.6, -1.85, 0.4 * Math.sin(k * 2), 1, 0.7, 1, 0xeef4ff, { aGl: 0.4 }, 8, 6)); // 아래 몽글
    c.push(cyl(2.7, 2.7, 0.14, 0, -0.02, 0, 0x7ad85a, null, 22), cyl(1.25, 1.25, 0.04, 1.0, 0.06, -0.2, 0x8a5a3a, null, 16)); // 잔디 · 꽃밭 흙
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.2832; if (k === 4 || k === 5) continue; c.push(bx(0.1, 0.42, 0.06, Math.cos(a) * 2.55, 0.2, Math.sin(a) * 2.55, WH, null, 0, -a, 0)); } // 하얀 울타리
    for (let k = 0; k < 18; k++) { const a = (k + 0.5) / 18 * 6.2832; if (k === 4) continue; c.push(bx(0.06, 0.06, 0.9, Math.cos(a) * 2.53, 0.3, Math.sin(a) * 2.53, WH, null, 0, -a, 0)); }
    const FL = [0xff5a8a, 0xffe03a, 0xb08aff, 0xff9a3a, 0x6ac8ff, 0xff7ad0, 0xffffff];
    for (let k = 0; k < 7; k++) { const A = { aFl: k + 1 }, x = 0.35 + (k % 4) * 0.45, z = -0.75 + Math.floor(k / 4) * 0.8 + (k % 2) * 0.2, h = 0.5 + (k % 3) * 0.12;
      c.push(beam([x, 0, z], [x, h, z], 0.035, 0x3aa04a, A), sph(0.1, x + 0.1, h * 0.5, z, 1.4, 0.4, 0.8, 0x4ac04a, A, 5, 3));
      for (let j = 0; j < 5; j++) { const a = j / 5 * 6.2832; c.push(sph(0.1, x + Math.cos(a) * 0.12, h + Math.sin(a) * 0.12, z + 0.02, 1, 1, 0.45, FL[k], Object.assign({ aGl: 0.5 }, A), 6, 4)); }
      c.push(sph(0.07, x, h, z + 0.05, 1, 1, 0.6, k === 6 ? 0xffd23a : 0xfff4c0, Object.assign({ aGl: 0.7 }, A), 5, 4)); }
    { const A = { aFl: 8 }, x = -0.4, z = -1.3, h = 1.5; // 웃는 해바라기
      c.push(beam([x, 0, z], [x, h, z], 0.06, 0x3aa04a, A), sph(0.18, x + 0.18, 0.7, z, 1.5, 0.4, 0.8, 0x4ac04a, A, 5, 3));
      for (let j = 0; j < 12; j++) { const a = j / 12 * 6.2832; c.push(sph(0.14, x + Math.cos(a) * 0.32, h + Math.sin(a) * 0.32, z, 1.4, 0.6, 0.3, 0xffd02a, Object.assign({ aGl: 0.6 }, A), 6, 4)); c[c.length - 1].m = mtx(x + Math.cos(a) * 0.34, h + Math.sin(a) * 0.34, z, 0, 0, a); }
      c.push(cyl(0.24, 0.24, 0.1, x, h, z + 0.02, 0x8a4a1a, A, 14)); c[c.length - 1].m = mtx(x, h, z + 0.03, Math.PI / 2, 0, 0);
      for (const s of [-1, 1]) c.push(sph(0.035, x + s * 0.08, h + 0.05, z + 0.1, 1, 1.2, 0.6, BK, A, 4, 3));
      c.push({ g: new THREE.TorusGeometry(0.08, 0.02, 3, 8, Math.PI), m: mtx(x, h - 0.04, z + 0.1, 0, 0, Math.PI), c: BK, a: A }); }
    // 곰 정원사 (+x 쪽 꽃밭을 봐요) + 밀짚모자 + 물뿌리개
    c.push(...place(scaleM(buddy('bear', { aBe: 1 }), 0.95), mtx(-1.15, 0.05, 0.3, 0, Math.PI / 2, 0)));
    c.push(cyl(0.38, 0.38, 0.04, -1.13, 1.08, 0.3, 0xf0d070, { aBe: 1 }, 14), cyl(0.2, 0.24, 0.18, -1.13, 1.18, 0.3, 0xf0d070, { aBe: 1 }, 10), cyl(0.245, 0.245, 0.06, -1.13, 1.12, 0.3, 0xff6a8a, { aBe: 1 }, 10));
    { const A = { aCa: 1 }; c.push(cyl(0.17, 0.2, 0.32, -0.62, 0.62, 0.3, 0x5ac0ff, A, 10), cyl(0.18, 0.18, 0.04, -0.62, 0.79, 0.3, 0x3a90e0, A, 10));
      c.push({ g: new THREE.TorusGeometry(0.13, 0.03, 4, 10, Math.PI), m: mtx(-0.66, 0.82, 0.3, 0, 0, 0.3), c: 0x3a90e0, a: A });
      c.push(beam([-0.48, 0.6, 0.3], SP, 0.035, 0x5ac0ff, A), cyl(0.07, 0.04, 0.08, SP[0], SP[1], SP[2], 0x3a90e0, A, 8)); c[c.length - 1].m = mtx(SP[0], SP[1], SP[2], 0, 0, -0.9);
      for (let k = 0; k < 3; k++) c.push(star(-0.62, 0.62 + (k - 1) * 0.08, 0.51, 0.05, 0xffffff, { aCa: 1, aGl: 1 })); }
    for (let k = 0; k < 18; k++) c.push(sph(0.05, 0, 0, 0, 0.8, 1.3, 0.8, 0x7ad8ff, { aDp: k + 1, aGl: 1.2 }, 5, 3)); // 물방울
    for (let b = 0; b < 7; b++) c.push({ g: new THREE.TorusGeometry(1.0 - b * 0.07, 0.04, 3, 16, Math.PI), m: mtx(0, 0, 0), c: RB[b], a: { aRw: 1, aGl: 1.3 } }); // 꼬마 무지개
    for (let k = 0; k < 2; k++) { const A = { aBf: k + 1 }, cc = k ? 0xffa0e0 : 0xfff07a; // 나비
      for (const s of [-1, 1]) c.push(tri2([0, 0, 0, s * 0.3, 0.12, -0.12, s * 0.28, 0.0, 0.18], cc, Object.assign({ aWg: s, aGl: 0.9 }, A)));
      c.push(bx(0.04, 0.04, 0.22, 0, 0, 0, BK, A)); }
    const cm = animLambert('cloudgarden', `attribute float aGl, aFl, aBe, aCa, aDp, aRw, aBf, aWg; varying float vGl;
      float pour(){ float t = fract(uTime / 7.0); return smoothstep(0.08, 0.16, t) * (1.0 - smoothstep(0.55, 0.63, t)); }
      vec3 bfP(float k){ float a = uTime * (0.7 + k * 0.25) + k * 3.0; return vec3(0.9 + cos(a) * 1.4, 1.1 + sin(uTime * 2.0 + k) * 0.3, sin(a) * 1.1); }`, 'vGl = aGl;', `
        float po = pour();
        if (aFl > 0.5) { float k = aFl, g = (k < 7.5 ? 1.0 + po * 0.25 * (0.6 + 0.4 * sin(uTime * 6.0 + k)) : 1.0); transformed.y *= g;
          transformed.x += sin(uTime * (1.4 + fract(k * 0.3)) + k) * 0.05 * transformed.y + (k < 7.5 ? po * sin(uTime * 8.0 + k * 2.0) * 0.06 * transformed.y : 0.0); }
        if (aBe > 0.5) { transformed.y += abs(sin(uTime * 1.5)) * 0.03; }
        if (aCa > 0.5) { float a = -po * 0.75, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(-0.62, 0.62); transformed.xy = vec2(-0.62, 0.62) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        if (aDp > 0.5) { float k = aDp, t = fract(uTime * 1.6 + k / 18.0); transformed *= po * step(0.02, t);
          vec3 s0 = vec3(-0.12, 0.62, 0.3); transformed += s0 + vec3(t * (1.0 + fract(k * 0.37) * 1.0), 0.15 * t - t * t * 0.75, (fract(k * 0.61) - 0.5) * 0.9 * t); }
        if (aRw > 0.5) { float o = smoothstep(0.25, 0.35, fract(uTime / 7.0)) * (1.0 - smoothstep(0.6, 0.7, fract(uTime / 7.0))); transformed *= max(0.001, o); transformed += vec3(1.0, 0.1, -0.3); }
        if (aBf > 0.5) { if (aWg != 0.0) transformed.y += abs(transformed.x) * sin(uTime * 18.0 + aBf) * 0.9;
          vec3 a = bfP(aBf); float yw = uTime * (0.7 + aBf * 0.25) + aBf * 3.0; float c = cos(yw), s = sin(yw);
          transformed.xz = vec2(transformed.x * c - transformed.z * s, transformed.x * s + transformed.z * c); transformed += a; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.0) * 0.24);'], THREE.DoubleSide);
    cm.fog = false; gard = new THREE.Mesh(merge(c, ['aGl', 'aFl', 'aBe', 'aCa', 'aDp', 'aRw', 'aBf', 'aWg']), cm); cull(gard, 1.3); gard.visible = false; scene.add(gard);

    // ---------- 🏮🐸 밤 연못 등불 뗏목 (뗏목은 가운데에서 반지름 1.8 로 빙글, 앞이 +x) ----------
    const r = [], WD = 0xa0703a, WD2 = 0x7a4a22, RF = { aRf: 1 };
    for (let k = 0; k < 5; k++) { r.push(cyl(0.13, 0.13, 1.7, 0, 0.06, -0.5 + k * 0.25, k % 2 ? WD : 0xb88048, RF, 8)); r[r.length - 1].m = mtx(0, 0.06, -0.5 + k * 0.25, 0, 0, Math.PI / 2); }
    for (const x of [-0.6, 0.6]) r.push(bx(0.12, 0.08, 1.35, x, 0.2, 0, WD2, RF));
    r.push(beam([-0.6, 0.2, -0.45], [-0.6, 1.55, -0.45], 0.04, WD2, RF), beam([-0.6, 1.55, -0.45], [-0.25, 1.6, -0.45], 0.03, WD2, RF), beam([-0.25, 1.6, -0.45], [-0.25, 1.42, -0.45], 0.01, 0xdddddd, RF));
    const LT = (x, y, z, cl, s) => [sph(0.2 * s, x, y, z, 1, 1.25, 1, cl, { aRf: 1, aGl: 2.4, aLt: 1 }, 8, 6), cyl(0.1 * s, 0.13 * s, 0.05, x, y + 0.24 * s, z, GD, RF, 8), cyl(0.13 * s, 0.1 * s, 0.05, x, y - 0.24 * s, z, GD, RF, 8), bx(0.03, 0.12 * s, 0.03, x, y - 0.34 * s, z, 0xff4a4a, RF)];
    r.push(...LT(-0.25, 1.17, -0.45, 0xff7a3a, 1.1), ...LT(0.78, 0.48, 0.3, 0xffd04a, 0.7));
    r.push(beam([0.78, 0.2, 0.3], [0.78, 0.74, 0.3], 0.02, WD2, RF));
    r.push(...place(scaleM(buddy('frog', RF), 0.8), mtx(0.05, 0.24, 0.05, 0, Math.PI / 2, 0)));
    r.push(cyl(0.34, 0.34, 0.03, 0.05, 1.04, 0.05, 0xf0d070, RF, 12), cyl(0.16, 0.2, 0.14, 0.05, 1.12, 0.05, 0xf0d070, RF, 10), cyl(0.205, 0.205, 0.05, 0.05, 1.07, 0.05, 0xff4a4a, RF, 10)); // 밀짚모자
    for (const sd of [-1, 1]) { const A = { aRf: 1, aOr: sd }; r.push(beam([0.12, 0.62, sd * 0.3], [0.05, 0.05, sd * 1.15], 0.04, 0xc89050, A), bx(0.1, 0.05, 0.32, 0.03, 0.0, sd * 1.2, 0xc89050, A, 0, 0, 0)); } // 노 둘
    for (let k = 0; k < 3; k++) r.push({ g: new THREE.TorusGeometry(1, 0.035, 3, 24), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xffa040, a: { aRp: k + 1, aGl: 1.6 } }); // 등불 빛 물결
    const LC = [0xff9ad0, 0xffe07a, 0x9af0ff, 0xc8a0ff, 0xffb070, 0xa0ffb0];
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832 + 0.3, x = Math.cos(a) * 3.05, z = Math.sin(a) * 3.05, A = { aLf: k + 1 }; // 둘레 연꽃 등불
      r.push(cyl(0.3, 0.3, 0.04, x, 0.02, z, 0x3aa04a, A, 12));
      for (let j = 0; j < 6; j++) { const b = j / 6 * 6.2832; r.push(sph(0.1, x + Math.cos(b) * 0.11, 0.13, z + Math.sin(b) * 0.11, 0.7, 1.4, 0.7, LC[k], Object.assign({ aGl: 1.6 }, A), 5, 4)); }
      r.push(sph(0.07, x, 0.18, z, 1, 1, 1, 0xfff4b0, Object.assign({ aGl: 2.4 }, A), 5, 4)); }
    const rm = animLambert('lanternraft', `attribute float aGl, aRf, aLt, aOr, aRp, aLf; varying float vGl;
      vec2 rP(float t){ float th = t * 0.22; return vec2(cos(th), sin(th)) * 1.8; }`, 'vGl = aGl * (aLt > 0.5 ? 0.85 + 0.15 * sin(uTime * 7.0) : 1.0) * (aLf > 0.5 ? 0.7 + 0.3 * sin(uTime * 2.0 + aLf * 1.7) : 1.0);', `
        if (aOr != 0.0) { float t = uTime * 2.6, sw = sin(t) * 0.55, lf = max(0.0, cos(t)) * 0.25; vec3 pv = vec3(0.12, 0.62, aOr * 0.3), q = transformed - pv;
          q.xz = vec2(q.x * cos(sw) - q.z * sin(sw) * aOr, q.x * sin(sw) * aOr + q.z * cos(sw)); q.y += lf * abs(q.z); transformed = pv + q; }
        if (aRf > 0.5) { float th = uTime * 0.22, be = th + 1.5708, c = cos(be), s = sin(be);
          transformed.y += sin(uTime * 1.3) * 0.04; transformed.xz = vec2(transformed.x * c - transformed.z * s, transformed.x * s + transformed.z * c); vec2 p = rP(uTime); transformed.xz += p; }
        if (aRp > 0.5) { float t = fract(uTime * 0.35 + aRp / 3.0); transformed *= 0.4 + t * 1.6; transformed.y = 0.03; transformed *= vec3(1.0, 1.0, 1.0); vec2 p = rP(uTime); transformed.xz += p; vGl *= 1.0 - t; }
        if (aLf > 0.5) { transformed.y += sin(uTime * 1.1 + aLf * 2.0) * 0.04; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.03 + min(vGl, 2.4) * (0.1 + uNight * 0.38));']);
    raft = new THREE.Mesh(merge(r, ['aGl', 'aRf', 'aLt', 'aOr', 'aRp', 'aLf']), rm); cull(raft, 1.3); raft.visible = false; scene.add(raft);

    // ---------- 📯 전쟁 세상 성벽 나팔 병사 (편마다 둘, 성벽 가운데 0, 적 쪽 +x / 빨강 편은 반 바퀴 돌려요) ----------
    const SC = [0x2f6fd6, 0xd64a4a], t = [], SKIN = 0xffd8b0;
    for (let s = 0; s < 2; s++) for (const zz of [-2, 2]) { const A = { aSd: s + 1, aZ: zz }, TA = { aSd: s + 1, aZ: zz, aTp: 1 };
      t.push(bx(0.14, 0.42, 0.16, 0, 0.21, zz - 0.11, 0x3a3a48, A), bx(0.14, 0.42, 0.16, 0, 0.21, zz + 0.11, 0x3a3a48, A)); // 다리
      t.push(bx(0.36, 0.5, 0.46, 0, 0.67, zz, SC[s], A), bx(0.38, 0.08, 0.48, 0, 0.47, zz, GD, A), bx(0.05, 0.36, 0.1, 0.19, 0.7, zz, GD, A)); // 몸·허리띠·단추줄
      t.push(sph(0.2, 0, 1.1, zz, 1, 1, 1, SKIN, A, 10, 8));
      for (const e of [-1, 1]) t.push(sph(0.035, 0.18, 1.14, zz + e * 0.075, 1, 1.2, 1, BK, A, 4, 3), sph(0.04, 0.16, 1.05, zz + e * 0.12, 0.6, 0.6, 1, PK, A, 4, 3));
      t.push(cyl(0.21, 0.22, 0.2, 0, 1.28, zz, s ? 0xc0c0c8 : 0xc0c0c8, A, 12), cyl(0.24, 0.24, 0.04, 0, 1.19, zz, GD, A, 12), { g: new THREE.ConeGeometry(0.07, 0.3, 6), m: mtx(-0.02, 1.52, zz, 0, 0, 0.35), c: SC[s], a: A }); // 투구·깃털
      t.push(sph(0.06, 0.17, 1.02, zz, 1, 0.8, 1, 0xff8a7a, TA, 5, 4)); // 볼록 볼
      // 나팔 (입에서 +x 로) + 편 깃발
      t.push(cyl(0.035, 0.035, 0.75, 0.55, 1.05, zz, GD, Object.assign({ aGl: 0.8 }, TA), 8)); t[t.length - 1].m = mtx(0.55, 1.05, zz, 0, 0, Math.PI / 2);
      t.push({ g: new THREE.CylinderGeometry(0.035, 0.17, 0.28, 12, 1, true), m: mtx(1.04, 1.05, zz, 0, 0, -Math.PI / 2), c: 0xffe066, a: Object.assign({ aGl: 1 }, TA) });
      t.push(bx(0.45, 0.32, 0.03, 0.62, 0.86, zz, SC[s], Object.assign({ aFg: 1 }, TA)), star(0.62, 0.86, zz + 0.02, 0.09, GD, Object.assign({ aGl: 1, aFg: 1 }, TA)), star(0.62, 0.86, zz - 0.02, 0.09, GD, Object.assign({ aGl: 1, aFg: 1 }, TA)));
      for (let k = 0; k < 3; k++) t.push(bx(0.08, 0.06, 0.03, 0.42 + k * 0.1, 0.68, zz, GD, Object.assign({ aFg: 1 }, TA)));
      t.push(bx(0.36, 0.11, 0.12, 0.25, 0.92, zz - 0.2, SC[s], TA, 0, 0.5, 0.4), bx(0.36, 0.11, 0.12, 0.25, 0.92, zz + 0.2, SC[s], TA, 0, -0.5, 0.4)); // 팔
      for (let k = 0; k < 6; k++) { const NA = { aSd: s + 1, aZ: zz, aNt: k + 1, aGl: 1.3 }, nc = RB[(k * 2 + s) % 7]; // 음표
        t.push(sph(0.1, 0, 0, 0, 1.3, 1, 0.6, nc, NA, 6, 4), beam([0.11, 0, 0], [0.11, 0.36, 0], 0.025, nc, NA), tri2([0.11, 0.36, 0, 0.3, 0.24, 0, 0.11, 0.24, 0], nc, NA)); } }
    const tm = withU(animLambert('trumpeters', `uniform vec3 uQ0, uQ1; uniform float uW; attribute float aGl, aSd, aZ, aTp, aFg, aNt; varying float vGl;
      float toot(float s, float z){ float win = step(-0.5, uW) * (1.0 - abs(uW - s)); float t = fract(uTime / 9.0 + z * 0.06 + s * 0.37); float on = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.28, 0.33, t)); return max(on, win); }`, 'vGl = aGl;', `
        if (aSd > 0.5) { float s = aSd - 1.0, z = aZ, to = toot(s, z), win = step(-0.5, uW) * (1.0 - abs(uW - s));
          if (aFg > 0.5) { transformed.z += sin(uTime * 8.0 + transformed.x * 6.0) * 0.04 * (transformed.x - 0.4); }
          if (aTp > 0.5) { float a = to * (0.35 + sin(uTime * 7.0) * 0.06), c = cos(a), sn = sin(a); vec2 q = transformed.xy - vec2(0.15, 1.05); transformed.xy = vec2(0.15, 1.05) + vec2(q.x * c - q.y * sn, q.x * sn + q.y * c); }
          if (aNt > 0.5) { float k = aNt, tt = fract(uTime * (0.5 + win * 0.3) + k / 6.0); float bell = 0.35;
            transformed *= to * smoothstep(0.0, 0.1, tt) * (1.0 - smoothstep(0.7, 1.0, tt)) * (1.0 + win * 0.3) * 0.75;
            transformed += vec3(1.0 + tt * 1.6, 1.05 + 0.4 + tt * 2.2, z + sin(tt * 6.0 + k) * 0.5); }
          transformed.y += win * abs(sin(uTime * 5.0 + z)) * 0.18 + to * 0.02;
          if (aNt < 0.5 && aTp < 0.5 && transformed.y > 0.9) transformed.x -= to * 0.05 * (transformed.y - 0.9);
          if (s > 0.5) transformed.xz = -transformed.xz;
          transformed += s < 0.5 ? uQ0 : uQ1; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.14 + min(vGl, 2.0) * 0.3);'], THREE.DoubleSide), { uQ0, uQ1, uW });
    trum = new THREE.Mesh(merge(t, ['aGl', 'aSd', 'aZ', 'aTp', 'aFg', 'aNt']), tm); trum.frustumCulled = false; trum.visible = false; scene.add(trum);
  };

  // 등불 뗏목 자리: 반지름 3.6 안이 다 물 (개구리 합창단·밤 왕고래 근처는 피해요, 해적선·잠수함은 돌아다녀서 같이 있어도 돼요)
  const RING = [[0, 0]]; for (let k = 0; k < 16; k++) RING.push([Math.cos(k * 0.3927) * 3.6, Math.sin(k * 0.3927) * 3.6]); for (let k = 0; k < 8; k++) RING.push([Math.cos(k * 0.785) * 2.0, Math.sin(k * 0.785) * 2.0]);
  const wide = (x, z) => { for (const [a, b] of RING) if (!K.isWaterTop(x + a, z + b)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 8) return true; return false; };
  function findPond(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z);
    for (let x = x0 - 32; x <= x0 + 32; x++) for (let z = z0 - 32; z <= z0 + 32; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 6 || d >= bd) continue; if (!wide(x + 0.5, z + 0.5) || crowd(x + 0.5, z + 0.5)) continue; bd = d; b = [x + 0.5, z + 0.5]; }
    rf.on = !!b; if (b) { rf.x = b[0]; rf.z = b[1]; raft.position.set(rf.x, G.W.SEA + 0.9, rf.z); raft.scale.setScalar(1.15); }
  }
  function walls(w) { // 성벽 앞쪽(적 쪽) 가운데 꼭대기
    const zc = w.SZ / 2 + 0.5, xs = [16.5, w.SX - 16.5];
    GQ.forEach((u, i) => { const x = Math.floor(xs[i]); let h = 0; for (const dz of [-2, 2]) h = Math.max(h, w.topSolid(x, Math.floor(zc + dz))); u.set(xs[i], h + 1, zc); });
  }

  Gd.update = function (dt, o) {
    if (!pot) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; gd.on = rf.on = false; pondT = 0; wallT = 0; }
    // 🌈 황금 항아리 (비 그친 뒤 무지개가 뜨는 동안)
    const bow = G.Weather ? G.Weather.rainbow : 0, sp = sPot.spot;
    uA.value += ((bow > 0.05 ? 1 : 0) - uA.value) * Math.min(1, dt * 0.8);
    pot.visible = peace && walk && !!sp && uA.value > 0.02 && Math.hypot(sp.x - me.x, sp.z - me.z) < 46 && K.inView(o, sp.x, sp.y + 2, sp.z, 5);
    if (pot.visible) { pot.material.color.setScalar(Math.max(0.55, lit)); pot.scale.setScalar(1.35 * Math.min(1, uA.value * 1.5)); }
    // ☁️ 구름 위 꼬마 정원 (세 세계 낮, 비 올 땐 쉬어요)
    const gOn = walk && !rain && o.night < 0.45;
    if (gOn) { if (gd.on && Math.hypot(gd.x - me.x, gd.z - me.z) > 140) gd.far += dt * 2;
      if (!gd.on || gd.far >= 1) { const a = (me.yaw || 0) - 0.55; gd.x = me.x - Math.sin(a) * 62; gd.z = me.z - Math.cos(a) * 62; gd.y = Math.max(27, me.y + 13); gd.s = gd.on ? 0.01 : 1; gd.on = true; gd.far = 0; }
      gd.s = gd.far ? Math.max(0.01, 1 - gd.far) : Math.min(1, gd.s + dt * 0.8); }
    else gd.on = false;
    gard.visible = gOn && K.inView(o, gd.x, gd.y, gd.z, 14);
    if (gard.visible) { gard.position.set(gd.x, gd.y + Math.sin(o.time * 0.5) * 0.6, gd.z); gard.rotation.y = Math.atan2(me.x - gd.x, me.z - gd.z); gard.scale.setScalar(2.6 * gd.s); gard.material.color.setScalar(Math.max(0.75, lit)); }
    // 🏮 등불 뗏목 (왕국·창조 밤 연못)
    const nOn = peace && walk && o.night > 0.4;
    if (nOn) { pondT -= dt; if (pondT <= 0) { pondT = 3; if (!rf.on || Math.hypot(rf.x - me.x, rf.z - me.z) > 46 || !wide(rf.x, rf.z)) findPond(me); } }
    raft.visible = nOn && rf.on && Math.hypot(rf.x - me.x, rf.z - me.z) < 50 && K.inView(o, rf.x, G.W.SEA + 1.5, rf.z, 5);
    if (raft.visible) raft.material.color.setScalar(Math.max(0.5, lit));
    // 📯 나팔 병사 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { trum.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; walls(w); }
    const S = G.War.S(); let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i; uW.value = ws;
    trum.visible = K.inView(o, GQ[0].x, GQ[0].y + 1, GQ[0].z, 5) || K.inView(o, GQ[1].x, GQ[1].y + 1, GQ[1].z, 5);
    if (trum.visible) { const c = o.cam.position, n = GQ[0].distanceToSquared(c) < GQ[1].distanceToSquared(c) ? GQ[0] : GQ[1]; trum.position.copy(n); uQ0.value.subVectors(GQ[0], n); uQ1.value.subVectors(GQ[1], n); trum.material.color.setScalar(Math.max(0.65, lit)); } // 몸은 가까운 성 자리에 (멀면 작은 조각을 빼는 C.slim 이 바르게 재요)
  };
  Gd._hideAll = () => { pot.visible = gard.visible = raft.visible = trum.visible = false; };
  Gd._m = () => ({ pot, gard, raft, trum, sPot, gd, rf, uA, uW, uQ0, uQ1, wide });
})(window.G);
