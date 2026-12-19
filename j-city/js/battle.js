// J-City — 전쟁 세상 볼거리: 마법사 별똥별 구슬 꼬리 · 마법이 터지면 별빛 고리 · 골렘이 쿵 하면 땅 물결 고리와 돌멩이(왕검병은 금빛) · 성 앞 응원단(큰북 곰·꽃술 토끼·깃발 고양이)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(병사들 움직임을 보고 그리기만 해요).
// 그리기 호출: 별똥별 꼬리 1 · 땅 물결 1 · 응원단 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const B = G.Battle = {};
  const NC = 20, NI = 18, TEAM = [0x3a8aff, 0xff4a4a];
  const tmp = new THREE.Object3D(), col = new THREE.Color(), fwd = new THREE.Vector3();
  let K, com, cP, imp, iP, sq, sA, ii = 0, scanT = 0, key = '';
  const imps = [], seen = new WeakMap(), fly = [], squads = [];

  B.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, animLambert, RB } = K, beam = G.Parade.beam, tris = G.Parade.tri2;
    // ---------- ☄️ 별똥별 꼬리 (날아가는 쪽이 +z) ----------
    { const pos = [], at = [], idx = [], V = (x, y, z, k, e, s) => { pos.push(x, y, z); at.push(k, e, s); return pos.length / 3 - 1; };
      for (let q = 0; q < 3; q++) { const a = q * 1.0472, cx = Math.cos(a), cy = Math.sin(a), N = 8; let b = pos.length / 3; // 엇갈린 꼬리 세 장
        for (let i = 0; i <= N; i++) { const k = i / N, w = 0.5 * Math.pow(1 - k, 0.8); V(cx * w, cy * w, -k, k, 0, 0); V(0, 0, -k, k, 1, 0); V(-cx * w, -cy * w, -k, k, 0, 0); }
        for (let i = 0; i < N; i++) for (const d of [0, 1]) { const j = b + i * 3 + d; idx.push(j, j + 1, j + 3, j + 1, j + 4, j + 3); } }
      for (const [R, n, s] of [[0.8, 4, 1], [0.5, 4, 2]]) { const c = V(0, 0, 0, 0, 1, s), b = c + 1; for (let k = 0; k < n * 2; k++) { const r = k % 2 ? R * 0.22 : R, f = k * Math.PI / n; V(Math.sin(f) * r, Math.cos(f) * r, 0, 0, 0, s); } for (let k = 0; k < n * 2; k++) idx.push(c, b + k, b + (k + 1) % (n * 2)); } // 머리의 십자 별 둘
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(idx);
      cP = new THREE.InstancedBufferAttribute(new Float32Array(NC * 2), 2); g.setAttribute('iP', cP); // 꼬리 길이 · 씨앗
      com = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uTime: K.uTime },
        vertexShader: `attribute vec3 aT; attribute vec2 iP; uniform float uTime; varying vec3 vT; varying float vS;
          void main(){ vT = aT; vS = iP.y; vec4 mv;
            if (aT.z < 0.5) { vec3 q = position; q.z *= iP.x; q.xy *= 1.0 + 0.15 * sin(uTime * 30.0 + aT.x * 9.0); mv = modelViewMatrix * instanceMatrix * vec4(q, 1.0); }
            else { float a = uTime * (aT.z > 1.5 ? -5.0 : 4.0) + iP.y + aT.z * 0.785, c = cos(a), s = sin(a); mv = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += vec2(position.x * c - position.y * s, position.x * s + position.y * c); mv.z += 0.2; }
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uTime; varying vec3 vT; varying float vS;
          void main(){ vec3 c; float a;
            if (vT.z < 0.5) { c = mix(vec3(0.75, 0.45, 1.0), vec3(1.0, 0.35, 0.75), smoothstep(0.1, 0.55, vT.x)); c = mix(c, vec3(0.35, 0.75, 1.0), smoothstep(0.55, 1.0, vT.x)); c = mix(c, vec3(1.0, 0.95, 0.8), vT.y * vT.y * (1.0 - vT.x) * 0.8); a = (0.2 + vT.y * 0.75) * (1.0 - vT.x) * (0.85 + 0.15 * sin(vT.x * 40.0 + uTime * 40.0)); }
            else { c = mix(vec3(0.9, 0.55, 1.0), vec3(1.0), vT.y); a = 0.35 + vT.y * 0.6; }
            gl_FragColor = vec4(c, a); }` }), NC);
      for (let i = 0; i < NC; i++) { K.hide(com, i); fly.push(null); cP.array[i * 2 + 1] = i * 1.7; }
      com.frustumCulled = false; com.visible = false; com.renderOrder = 7; scene.add(com); }

    // ---------- 💥 땅 물결 고리 (종류 0 골렘 · 1 마법 · 2 왕검병) ----------
    { const pos = [], at = [], idx = [], V = (x, y, z, t, a, b, c) => { pos.push(x, y, z); at.push(t, a, b, c); return pos.length / 3 - 1; }, N = 28;
      for (const rg of [0, 1]) { const b = pos.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * 6.28318, s = Math.sin(a), c = Math.cos(a); for (const e of [0, 1, 2]) V(s, 0, c, 1, rg, e, a); if (i < N) for (const e of [0, 1]) { const j = b + i * 3 + e; idx.push(j, j + 3, j + 1, j + 1, j + 3, j + 4); } } } // 두 겹 물결
      for (let k = 0; k < 12; k++) { const c = V(0, 0, 0, 3, k, 0, 0), a = k * 0.5236 + 0.2 * Math.sin(k * 7); const p = V(Math.sin(a - 0.09), 0, Math.cos(a - 0.09), 3, k, 1, 0), q = V(Math.sin(a + 0.09), 0, Math.cos(a + 0.09), 3, k, 1, 0), t = V(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9, 3, k, 2, 0); idx.push(c, p, q, p, t, q); } // 햇살 무늬
      for (let k = 0; k < 11; k++) { const b = pos.length / 3, s = 0.15 + (k % 4) * 0.055; for (const [x, y, z] of [[s, 0, 0], [-s, 0, 0], [0, s, 0], [0, -s, 0], [0, 0, s], [0, 0, -s]]) V(x, y, z, 2, k * 0.5712, (k * 0.37) % 1, y / s * 0.5 + 0.5 + x); for (const [x, y, z] of [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]) idx.push(b + x, b + y, b + z); } // 튀는 돌멩이(마법은 빛 조각)
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 4)); g.setIndex(idx);
      iP = new THREE.InstancedBufferAttribute(new Float32Array(NI * 4), 4); g.setAttribute('iP', iP); // 흐른 정도 · 종류 · 씨앗 · 크기
      imp = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
        vertexShader: `attribute vec4 aT, iP; varying vec4 vC;
          void main(){ float p = iP.x, e = 1.0 - (1.0 - p) * (1.0 - p), R = iP.w; vec3 q = position; float mg = step(0.5, iP.y) * (1.0 - step(1.5, iP.y)), gd = step(1.5, iP.y);
            vec3 c1 = mix(mix(vec3(0.93, 0.78, 0.52), vec3(0.78, 0.5, 1.0), mg), vec3(1.0, 0.82, 0.2), gd), c2 = mix(mix(vec3(0.62, 0.45, 0.28), vec3(1.0, 0.55, 0.85), mg), vec3(1.0, 0.55, 0.15), gd);
            if (aT.x < 1.5) { float d = clamp(p * 1.35 - aT.y * 0.3, 0.0, 1.0), k = 1.0 - (1.0 - d) * (1.0 - d), r = R * (0.15 + k * (1.0 - aT.y * 0.35)), w = R * 0.2 * (1.0 - d * 0.6);
              q = vec3(q.x * (r + (aT.z - 1.0) * w), 0.0, q.z * (r + (aT.z - 1.0) * w)); q.y = 0.12 + (aT.z > 0.5 && aT.z < 1.5 ? (0.75 + 0.2 * sin(aT.w * 9.0)) * (1.0 - d) * step(0.001, d) * 0.8 * (1.0 - mg * 0.6) : 0.0);
              vC = vec4(aT.z > 0.5 && aT.z < 1.5 ? mix(c1, vec3(1.0), 0.45) : c2, (aT.z > 0.5 && aT.z < 1.5 ? 0.95 : 0.25) * step(0.001, d) * (1.0 - d * d)); }
            else if (aT.x < 2.5) { float a = aT.y + iP.z * 6.28, l = e * R * (0.55 + aT.z * 0.6), h = (1.3 + aT.z * 1.8) * 4.0 * p * (1.0 - p) * (R * 0.4); float ro = p * 9.0 + aT.y, c = cos(ro), s = sin(ro); q = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z) * (1.0 - p * 0.45) * (0.6 + R * 0.28); q += vec3(sin(a) * l, 0.15 + h, cos(a) * l);
              vC = vec4(mix(c2, c1, clamp(aT.w, 0.0, 1.0)) * (0.85 + 0.35 * aT.w), 1.0 - smoothstep(0.85, 1.0, p)); }
            else { float r = R * 0.62 * smoothstep(0.0, 0.25, p); q = vec3(q.x * r, 0.1, q.z * r); vC = vec4(mix(mix(vec3(0.35, 0.22, 0.12), vec3(1.0, 0.9, 1.0), mg), vec3(1.0, 0.95, 0.6), gd), (aT.z > 1.5 ? 0.0 : 0.62) * (1.0 - smoothstep(0.35, 1.0, p))); }
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(q, 1.0); }`,
        fragmentShader: 'varying vec4 vC; void main(){ if (vC.a < 0.02) discard; gl_FragColor = vC; }' }), NI);
      for (let i = 0; i < NI; i++) { K.hide(imp, i); imps.push({ t: 9, L: 0.7 }); }
      imp.frustumCulled = false; imp.visible = false; imp.renderOrder = 6; scene.add(imp); }

    // ---------- 🥁 응원단 (무대 바닥 0, 관객 쪽이 +z) ----------
    { const p = [], WD = 0xd89a58, GD = 0xffcf3a, WH = 0xffffff, TM = { aTm: 1 };
      p.push(bx(7.2, 3, 2.6, 0, -1.25, 0, 0xb87c44), bx(7.4, 0.12, 2.8, 0, 0.28, 0, WD)); for (let k = 0; k < 9; k++) p.push(tris([-3.6 + k * 0.8, 0.2, 1.42, -2.8 + k * 0.8, 0.2, 1.42, -3.2 + k * 0.8, -0.38, 1.44], WH, k % 2 ? null : TM)); // 무대 + 삼각 천
      for (const s of [-1, 1]) p.push(bx(0.14, 3.6, 0.14, s * 3.5, 2.0, -1.1, GD), sph(0.2, s * 3.5, 3.9, -1.1, 1, 1, 1, GD, null, 7, 5));
      for (let k = 0; k < 12; k++) { const x0 = -3.5 + k * 0.5833, x1 = x0 + 0.5833, y = x => 3.65 - (1 - (x / 3.5) ** 2) * 0.55; p.push(beam([x0, y(x0), -1.1], [x1, y(x1), -1.1], 0.05, WH), tris([x0 + 0.06, y(x0), -1.08, x1 - 0.06, y(x1), -1.08, (x0 + x1) / 2, y(x0) - 0.6, -1.08], k % 2 ? WH : 0xffffff, k % 2 ? null : TM)); }
      const stand = (kind, x, a, s) => { // 서 있는 동물 (팔은 따로)
        const q = K.buddy(kind, a).filter((_, i) => i < 9 || i > 12), bo = { bear: 0xb0764a, bunny: 0xfff4f4, cat: 0xffb04a }[kind]; for (const d of [-1, 1]) q.push(bx(0.16, 0.26, 0.18, d * 0.13, -0.1, 0, bo, a)); q.push(bx(0.5, 0.18, 0.4, 0, 0.36, 0, WH, Object.assign({ aTm: 1 }, a))); return place(K.scaleM(q, s), mtx(x, 0.34 + 0.23 * s, 0)); };
      // 북 치는 곰 (가운데)
      p.push(...stand('bear', 0, { aHp: 1 }, 1.5).map(q => { q.m.premultiply(mtx(0, 0.85, -0.5)); return q; }), bx(1.5, 0.9, 0.9, 0, 0.75, -0.55, WD), bx(1.3, 0.14, 0.04, 0, 0.75, -0.09, GD));
      p.push({ g: new THREE.CylinderGeometry(0.74, 0.74, 0.66, 16, 1), m: mtx(0, 0.98, 0.72, 0.95, 0, 0), c: WH, a: { aTm: 1, aDr: 1 } }, { g: new THREE.CylinderGeometry(0.69, 0.69, 0.71, 16, 1), m: mtx(0, 0.98, 0.72, 0.95, 0, 0), c: 0xfff4dc, a: { aDr: 1 } });
      for (const e of [-1, 1]) p.push({ g: new THREE.TorusGeometry(0.74, 0.06, 5, 18), m: new THREE.Matrix4().multiplyMatrices(mtx(0, 0.98, 0.72, 0.95, 0, 0), mtx(0, e * 0.33, 0, Math.PI / 2, 0, 0)), c: GD, a: { aDr: 1 } });
      for (const s of [-1, 1]) { const D = { aSt: s }; p.push(beam([s * 0.46, 2.15, -0.45], [s * 0.7, 2.2, 0.05], 0.2, 0xb0764a, D), beam([s * 0.7, 2.2, 0.05], [s * 0.34, 2.25, 0.82], 0.08, WD, D), sph(0.14, s * 0.34, 2.25, 0.84, 1, 1, 1, 0xff6a8a, D, 7, 5)); }
      // 꽃술 토끼 둘 (왼쪽)
      for (const [x, h] of [[-1.75, 2], [-2.75, 3]]) { p.push(...stand('bunny', x, { aHp: h }, 1.25)); for (const s of [-1, 1]) { const D = { aPm: s, aHp: h, aCx: x }; p.push(beam([x + s * 0.28, 0.95, 0], [x + s * 0.62, 1.2, 0.1], 0.14, 0xfff4f4, D)); for (let k = 0; k < 6; k++) { const a = k * 1.047; p.push(sph(0.15, x + s * 0.72 + Math.sin(a) * 0.15, 1.28 + Math.cos(a) * 0.15, 0.12, 1, 1, 1, k % 2 ? 0xfff07a : 0xffffff, k % 2 ? D : Object.assign({ aTm: 1 }, D), 5, 4)); } } }
      // 깃발 고양이 (오른쪽)
      p.push(...stand('cat', 2.3, { aHp: 4 }, 1.35)); { const D = { aFg: 1, aHp: 4 }, v = []; p.push(beam([2.05, 1.0, 0.05], [2.45, 1.4, 0.3], 0.15, 0xffb04a, D), beam([2.6, 1.0, 0.05], [2.45, 1.2, 0.3], 0.15, 0xffb04a, D), beam([2.45, 0.8, 0.3], [2.45, 3.5, 0.3], 0.08, GD, D)); for (let k = 0; k < 6; k++) { const x0 = 2.48 + k * 0.3, x1 = x0 + 0.3; v.push(x0, 3.45, 0.3, x0, 2.35, 0.3, x1, 3.45, 0.3, x1, 3.45, 0.3, x0, 2.35, 0.3, x1, 2.35, 0.3); } p.push(tris(v, WH, { aTm: 1, aFg: 2, aHp: 4 })); const st = []; for (let k = 0; k < 10; k++) { const a0 = k * 0.6283, a1 = a0 + 0.6283, r0 = k % 2 ? 0.15 : 0.36, r1 = k % 2 ? 0.36 : 0.15; for (const z of [0.34, 0.26]) st.push(3.35, 2.9, z, 3.35 + Math.sin(a1) * r1, 2.9 + Math.cos(a1) * r1, z, 3.35 + Math.sin(a0) * r0, 2.9 + Math.cos(a0) * r0, z); } p.push(tris(st, 0xfff07a, { aFg: 2, aHp: 4 })); }
      // 음표
      for (let k = 0; k < 5; k++) { const N = { aNt: 1 + k / 5 }, c = RB[(k * 2) % 7]; p.push(sph(0.14, 0, 0, 0, 1.2, 0.9, 0.5, c, N, 6, 5), bx(0.05, 0.5, 0.05, 0.13, 0.25, 0, c, N), bx(0.2, 0.1, 0.05, 0.22, 0.45, 0, c, N, 0, 0, -0.4)); }
      const g = merge(p, ['aTm', 'aHp', 'aDr', 'aSt', 'aPm', 'aFg', 'aNt', 'aCx']);
      const n = g.attributes.position.count, A = new Float32Array(n * 4), C = new Float32Array(n * 4), E = g.attributes; // 휴대폰 속성 한도(16칸): 네 개씩 묶기
      for (let i = 0; i < n; i++) { A.set([E.aTm.array[i], E.aHp.array[i], E.aDr.array[i], E.aSt.array[i]], i * 4); C.set([E.aPm.array[i], E.aFg.array[i], E.aNt.array[i], E.aCx.array[i]], i * 4); }
      for (const k of ['aTm', 'aHp', 'aDr', 'aSt', 'aPm', 'aFg', 'aNt', 'aCx']) g.deleteAttribute(k); g.setAttribute('aA', new THREE.BufferAttribute(A, 4)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4));
      sA = new THREE.InstancedBufferAttribute(new Float32Array(4), 2); g.setAttribute('iA', sA); // 신남(0 조용·1 신남, -1 시무룩) · 박자
      const m = animLambert('cheer', 'attribute vec4 aA, aC; attribute vec2 iA;', '#ifdef USE_INSTANCING_COLOR\nif (aA.x < 0.5) vColor.xyz = color.xyz;\n#endif', `
        float ex = max(0.0, iA.x), sad = max(0.0, -iA.x), bt = iA.y, pw = (0.35 + ex * 0.65) * (1.0 - sad);
        if (aC.x != 0.0) { float a = aC.x * (pw * (0.5 + 0.6 * sin(bt * 6.2832 + aA.y)) - sad * 0.9), c = cos(a), s = sin(a); vec2 q = vec2(transformed.x - aC.w - aC.x * 0.28, transformed.y - 0.95); transformed.x = aC.w + aC.x * 0.28 + q.x * c - q.y * s; transformed.y = 0.95 + q.x * s + q.y * c; }
        if (aC.y > 0.5) { if (aC.y > 1.5) { transformed.z += sin(uTime * 5.0 - transformed.x * 3.2) * 0.2 * (transformed.x - 2.48); transformed.y += sin(uTime * 4.0 - transformed.x * 2.4) * 0.06; } float a = sin(bt * 3.1416) * 0.42 * pw - sad * 1.0, c = cos(a), s = sin(a); vec2 q = vec2(transformed.x - 2.45, transformed.y - 1.0); transformed.x = 2.45 + q.x * c - q.y * s; transformed.y = 1.0 + q.x * s + q.y * c; }
        if (aA.y > 0.5) { float on = aA.y > 1.5 ? 1.0 : 0.25; transformed.y += abs(sin(bt * 3.1416 + aA.y * 0.8)) * 0.5 * ex * on; transformed.x += sin(bt * 3.1416 + aA.y) * 0.07 * (1.0 - sad); transformed.y -= sad * max(0.0, transformed.y - 0.6) * 0.12; transformed.z += sad * max(0.0, transformed.y - 0.8) * 0.3; }
        if (aA.w != 0.0) { float h = aA.w > 0.0 ? fract(bt) : fract(bt + 0.5); float a = 0.62 - (1.35 * pw) * sin(min(1.0, h * 1.25) * 3.1416), c = cos(a), s = sin(a); vec2 q = vec2(transformed.y - 2.15, transformed.z + 0.45); transformed.y = 2.15 + q.x * c - q.y * s; transformed.z = -0.45 + q.x * s + q.y * c; }
        if (aA.z > 0.5) { float h = fract(bt * 2.0); transformed = vec3(0.0, 0.98, 0.72) + (transformed - vec3(0.0, 0.98, 0.72)) * (1.0 + 0.07 * pw * exp(-h * 7.0)); }
        if (aC.z > 0.5) { float t = fract(uTime * 0.4 + aC.z); transformed *= 1.5 * smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.75, 1.0, t)) * (1.0 - sad); transformed += vec3((aC.z - 1.4) * 4.0 + sin(t * 8.0 + aC.z * 20.0) * 0.4, 2.4 + t * 2.6, 0.6); }`,
        ['', 'totalEmissiveRadiance += vColor * 0.1;']);
      sq = new THREE.InstancedMesh(g, m, 2); for (let i = 0; i < 2; i++) { K.hide(sq, i); sq.setColorAt(i, col.setHex(TEAM[i])); squads.push({ on: false, x: 0, y: 0, z: 0, ex: 0, bt: 0, hp: -1, hot: 0, cf: 0 }); }
      sq.frustumCulled = false; sq.visible = false; scene.add(sq); }
  };

  function boom(x, y, z, kind, R) {
    const i = ii; ii = (ii + 1) % NI; const s = imps[i]; s.t = 0; s.L = kind === 1 ? 0.75 : 0.85;
    tmp.position.set(x, y, z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); imp.setMatrixAt(i, tmp.matrix); imp.instanceMatrix.needsUpdate = true;
    const A = iP.array, j = i * 4; A[j] = 0; A[j + 1] = kind; A[j + 2] = Math.random(); A[j + 3] = R;
  }
  B.boom = boom;

  function seat() { // 응원단 자리: 성 앞 길옆 (땅이 울퉁불퉁하면 무대 다리가 채워요)
    const w = G.W; for (let s = 0; s < 2; s++) {
      const q = squads[s], d = s ? -1 : 1, cx = (s ? w.SX - 17 : 6) + 5.5 + d * 19, cz = w.SZ / 2 + 0.5 + 9.5; let hi = -1, lo = 99;
      for (let dx = -3; dx <= 3; dx++) for (let dz = -2; dz <= 2; dz++) { const h = w.topSolid(Math.floor(cx + dx), Math.floor(cz + dz)); hi = Math.max(hi, h); lo = Math.min(lo, h); }
      q.on = hi - lo <= 2; q.x = cx; q.y = hi + 1; q.z = cz; q.r = Math.PI + d * 0.45; // 길과 성 쪽을 봐요
    }
  }

  B.update = function (dt, o) {
    if (!com) return;
    const w = G.W, war = w.mode === 'war' && G.War && G.War.on;
    if (!war) { com.visible = imp.visible = sq.visible = false; key = ''; return; }
    o.cam.getWorldDirection(fwd);
    if (key !== 'war') { key = 'war'; scanT = 0; for (const q of squads) q.hp = -1; }
    const cp = o.cam.position, far = o.cityView ? 130 : 60, see = (x, y, z) => Math.hypot(x - cp.x, z - cp.z) < far && K.inView(o, x, y, z, 4);

    // ☄️ 마법 구슬
    const shots = G.War.shots(); let any = false;
    for (let i = 0; i < NC; i++) { const s = fly[i]; if (s && s.t >= 1) { if (see(s.tx, s.ty, s.tz)) boom(s.tx, Math.min(s.ty, Math.max(s.ty - 1.2, w.topSolid(Math.floor(s.tx), Math.floor(s.tz)) + 1)), s.tz, 1, 2.4); fly[i] = null; K.hide(com, i); com.instanceMatrix.needsUpdate = true; } else if (s && !shots.includes(s)) { fly[i] = null; K.hide(com, i); com.instanceMatrix.needsUpdate = true; } } // 닿으면 별빛 고리
    for (const s of shots) if (s.kind === 2 && s.t < 1 && !fly.includes(s)) { const i = fly.indexOf(null); if (i >= 0) fly[i] = s; }
    for (let i = 0; i < NC; i++) { const s = fly[i]; if (!s) continue; any = true; tmp.position.copy(s.o.position); tmp.quaternion.copy(s.o.quaternion); tmp.scale.setScalar(1); tmp.updateMatrix(); com.setMatrixAt(i, tmp.matrix); cP.array[i * 2] = 0.4 + Math.min(1, s.t * 2.5) * 3.2; }
    com.visible = any; if (any) { com.instanceMatrix.needsUpdate = true; cP.needsUpdate = true; }

    // 💥 골렘·왕검병 내려치기 (휘두르기가 절반쯤 왔을 때 쿵!)
    let fight = [0, 0];
    for (const u of G.War.units()) {
      const sw = u.swing > 0 ? u.swing : 0, was = seen.get(u) || 0; seen.set(u, sw);
      if (sw > 0) fight[u.side]++;
      if ((u.T.big || u.king) && was > 0.11 && sw <= 0.11 && see(u.x, u.y, u.z)) { const a = u.fa !== undefined ? u.fa : u.face || 0, d = u.king ? 1.5 : 1.7; boom(u.x + Math.sin(a) * d, u.y, u.z + Math.cos(a) * d, u.king ? 2 : 0, u.king ? 2.7 : 3.2); }
    }
    let live = false;
    for (let i = 0; i < NI; i++) { const s = imps[i]; if (s.t >= s.L) continue; s.t += dt; if (s.t >= s.L) { K.hide(imp, i); imp.instanceMatrix.needsUpdate = true; } else { live = true; iP.array[i * 4] = s.t / s.L; } }
    imp.visible = live; if (live) iP.needsUpdate = true;

    // 🥁 응원단
    scanT -= dt; if (scanT <= 0) { scanT = 2; seat(); }
    const S = G.War.S(); let sv = false;
    for (let i = 0; i < 2; i++) {
      const q = squads[i]; if (!q.on || !S[i]) { K.hide(sq, i); continue; }
      const lose = S[i].hp <= 0, win = S[1 - i] && S[1 - i].hp <= 0; if (q.hp >= 0 && S[i].hp < q.hp || fight[i]) q.hot = 4; q.hp = S[i].hp; q.hot -= dt;
      const ex = lose ? -1 : win ? 1 : q.hot > 0 ? 0.8 : 0.12; q.ex += (ex - q.ex) * Math.min(1, dt * 3); q.bt += dt * (lose ? 0.3 : 0.95 + Math.max(0, q.ex) * 1.1); // 싸움이 붙으면 북소리가 빨라져요
      const v = K.inView(o, q.x, q.y + 2, q.z, 5); if (v) sv = true; else K.hide(sq, i);
      if (win && v && G.FX) { q.cf -= dt; if (q.cf <= 0) { q.cf = 0.12; G.FX.pop(q.x + (Math.random() - 0.5) * 7, q.y + 3.5 + Math.random() * 1.5, q.z, K.RB[(Math.random() * 7) | 0], 3, 4); } } // 이기면 색종이
      if (!v) continue;
      tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(0, q.r, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); sq.setMatrixAt(i, tmp.matrix); sA.array[i * 2] = q.ex; sA.array[i * 2 + 1] = q.bt % 20;
    }
    sq.visible = sv; sq.count = squads[1].on && K.inView(o, squads[1].x, squads[1].y + 2, squads[1].z, 5) ? 2 : 1; if (sv) { sq.instanceMatrix.needsUpdate = true; sA.needsUpdate = true; }
  };
  B._hideAll = () => { com.visible = imp.visible = sq.visible = false; };
  B._m = () => ({ com, imp, sq, squads, fly });
})(window.G);
