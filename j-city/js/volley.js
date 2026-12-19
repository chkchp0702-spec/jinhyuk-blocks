// J-City — 전쟁 세상 볼거리: 화살 뒤로 편 색 빛 꼬리 · 성이 맞으면 벽에서 돌가루와 벽돌 조각이 우르르 · 성 체력이 낮아지면 연기와 불티
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(화살과 성 체력을 보고 그리기만 해요. 벽은 진짜로 부서지지 않아요).
// 그리기 호출: 화살 꼬리 1 · 돌가루 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const V = G.Volley = {};
  const NA = 28, NB = 26, tmp = new THREE.Object3D(), fwd = new THREE.Vector3();
  let K, tail, tP, bur, bP, bi = 0, key = '';
  const fly = [], bs = [], cs = [{ hp: -1, t: 0, sm: 0, cd: 0 }, { hp: -1, t: 0, sm: 0, cd: 0 }];

  V.init = function (scene) {
    K = G.Carnival.kit;
    // ---------- 🏹 빛 꼬리 (날아가는 쪽이 +z) ----------
    { const pos = [], at = [], idx = [], P = (x, y, z, k, e) => { pos.push(x, y, z); at.push(k, e); return pos.length / 3 - 1; };
      for (const q of [0, 1]) { const b = pos.length / 3, N = 6; for (let i = 0; i <= N; i++) { const k = i / N, w = 0.23 * (1 - k * 0.85); P(q ? 0 : w, q ? w : 0, -k, k, 0); P(0, 0, -k, k, 1); P(q ? 0 : -w, q ? -w : 0, -k, k, 0); } for (let i = 0; i < N; i++) for (const d of [0, 1]) { const j = b + i * 3 + d; idx.push(j, j + 1, j + 3, j + 1, j + 4, j + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(idx);
      tP = new THREE.InstancedBufferAttribute(new Float32Array(NA * 2), 2); g.setAttribute('iP', tP); // 길이 · 편
      tail = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uTime: K.uTime },
        vertexShader: 'attribute vec2 aT, iP; varying vec2 vT; varying float vS; void main(){ vT = aT; vS = iP.y; vec3 q = position; q.z *= iP.x; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(q, 1.0); }',
        fragmentShader: 'uniform float uTime; varying vec2 vT; varying float vS; void main(){ vec3 t = vS > 0.5 ? vec3(1.0, 0.36, 0.2) : vec3(0.2, 0.62, 1.0); vec3 c = mix(t, vec3(1.0, 0.97, 0.75), vT.y * vT.y * (1.0 - vT.x)); gl_FragColor = vec4(c, (0.12 + 0.88 * vT.y) * (1.0 - vT.x) * (0.85 + 0.15 * sin(vT.x * 30.0 + uTime * 40.0))); }' }), NA);
      for (let i = 0; i < NA; i++) { K.hide(tail, i); fly.push(null); } tail.frustumCulled = false; tail.visible = false; tail.renderOrder = 7; scene.add(tail); }
    // ---------- 🧱 돌가루 (종류 0 화살 톡 · 1 성벽 우르르 · 2 모락모락 연기) : 조각 12 + 먼지 8 + 번쩍 별 1 ----------
    { const pos = [], at = [], idx = [], P = (x, y, z, t, a, b, s) => { pos.push(x, y, z); at.push(t, a, b, s); return pos.length / 3 - 1; }, bxg = new THREE.BoxGeometry(1, 1, 1), Q = bxg.attributes.position.array, N = bxg.attributes.normal.array, I = bxg.index.array;
      for (let k = 0; k < 12; k++) { const o = pos.length / 3, s = 0.16 + (k % 4) * 0.06; for (let i = 0; i < Q.length; i += 3) P(Q[i] * s * 1.5, Q[i + 1] * s, Q[i + 2] * s, 1, k / 12, (k * 0.37) % 1, 0.72 + 0.28 * N[i + 1] + 0.12 * N[i]); for (const i of I) idx.push(o + i); } bxg.dispose();
      for (let k = 0; k < 8; k++) { const c = P(0, 0, 0, 2, k / 8, (k * 0.61) % 1, 1); for (let i = 0; i < 9; i++) { const a = i * 0.6981; P(Math.sin(a), Math.cos(a), 0, 2, k / 8, (k * 0.61) % 1, 0); } for (let i = 0; i < 9; i++) idx.push(c, c + 1 + (i + 1) % 9, c + 1 + i); }
      { const c = P(0, 0, 0, 3, 0, 0, 1); for (let i = 0; i < 12; i++) { const a = i * 0.5236, r = i % 2 ? 0.34 : 1; P(Math.sin(a) * r, Math.cos(a) * r, 0, 3, 0, 0, 0); } for (let i = 0; i < 12; i++) idx.push(c, c + 1 + (i + 1) % 12, c + 1 + i); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 4)); g.setIndex(idx);
      bP = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4); g.setAttribute('iP', bP); // 흐른 정도 · 종류 · 씨앗 · 튀는 쪽(x)
      bur = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
        vertexShader: `attribute vec4 aT, iP; varying vec4 vC;
          void main(){ float p = iP.x, sd = iP.z * 6.28, wall = step(0.5, iP.y) * (1.0 - step(1.5, iP.y)), smk = step(1.5, iP.y), sz = 0.45 + wall * 0.75; vec3 q = position; vec4 mv; float a = aT.y * 6.283 + sd + aT.z;
            if (aT.x < 1.5) { float ro = p * 10.0 + a, c = cos(ro), s = sin(ro); q = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z); q = vec3(q.x * cos(a) + q.z * sin(a), q.y, q.z * cos(a) - q.x * sin(a)) * sz * 1.1 * (1.0 - smoothstep(0.8, 1.0, p)) * (1.0 - smk);
              float e = p * 1.25; q += vec3(iP.w * (0.6 + aT.z * 2.6) * e * (0.4 + wall) + sin(a) * 0.5 * e, (1.6 + aT.z * 2.6) * e * sz - 4.6 * e * e * (0.35 + wall * 0.65), cos(a) * (0.7 + aT.z * 1.7) * e * sz * 1.6);
              mv = modelViewMatrix * instanceMatrix * vec4(q, 1.0); vec3 b = fract(aT.y * 5.0) > 0.5 ? vec3(0.72, 0.7, 0.74) : fract(aT.y * 7.0) > 0.5 ? vec3(0.84, 0.46, 0.34) : vec3(0.58, 0.56, 0.62); vC = vec4(mix(vec3(0.85, 0.68, 0.42), b, wall) * aT.w, 1.0); }
            else if (aT.x < 2.5) { float e = 1.0 - (1.0 - p) * (1.0 - p); vec3 o = mix(vec3(iP.w * (0.3 + aT.z) * e * 1.5 * sz + sin(a) * e * sz, e * (0.3 + aT.z * 0.9) * sz, cos(a) * e * 1.7 * sz), vec3(sin(a) * 0.5 + p * 1.2, p * (3.0 + aT.z * 1.6) + aT.y * 0.6, cos(a) * 0.5), smk);
              float r = mix((0.28 + aT.z * 0.35) * (0.5 + e) * sz * 1.25, (0.35 + p * 1.1) * (0.7 + aT.z * 0.5), smk); mv = modelViewMatrix * instanceMatrix * vec4(o, 1.0); mv.xy += q.xy * r;
              vec3 c = mix(vec3(0.9, 0.85, 0.76), mix(vec3(1.0, 0.55, 0.2), vec3(0.36, 0.34, 0.4), smoothstep(0.0, 0.22, p - aT.y * 0.06)), smk); vC = vec4(c + aT.w * 0.1, (0.25 + 0.5 * aT.w) * smoothstep(0.0, 0.06, p) * (1.0 - p)); }
            else { float r = (1.0 - smoothstep(0.0, 0.3, p)) * (0.5 + wall * 1.0) * step(0.001, 0.3 - p) * (1.0 - smk), c = cos(sd), s = sin(sd); mv = modelViewMatrix * instanceMatrix * vec4(iP.w * 0.3, 0.0, 0.0, 1.0); mv.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c) * r; mv.z += 0.3; vC = vec4(mix(vec3(1.0, 0.72, 0.2), vec3(1.0, 1.0, 0.85), aT.w), 0.95); }
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: 'varying vec4 vC; void main(){ if (vC.a < 0.02) discard; gl_FragColor = vC; }' }), NB);
      for (let i = 0; i < NB; i++) { K.hide(bur, i); bs.push({ t: 9, L: 1 }); } bur.frustumCulled = false; bur.visible = false; bur.renderOrder = 6; scene.add(bur); }
  };

  function burst(x, y, z, kind, dir) {
    const i = bi; bi = (bi + 1) % NB; const s = bs[i]; s.t = 0; s.L = kind === 2 ? 2.4 : kind === 1 ? 1.0 : 0.55;
    tmp.position.set(x, y, z); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); bur.setMatrixAt(i, tmp.matrix); bur.instanceMatrix.needsUpdate = true;
    const A = bP.array, j = i * 4; A[j] = 0; A[j + 1] = kind; A[j + 2] = Math.random(); A[j + 3] = dir;
  }
  V.burst = burst;

  V.update = function (dt, o) {
    if (!tail) return;
    const w = G.W, war = w.mode === 'war' && G.War && G.War.on;
    if (!war) { if (key) { key = ''; for (let i = 0; i < NA; i++) { fly[i] = null; K.hide(tail, i); } for (let i = 0; i < NB; i++) { bs[i].t = 9; K.hide(bur, i); } } tail.visible = bur.visible = false; return; }
    o.cam.getWorldDirection(fwd);
    if (!key) { key = 'war'; for (const c of cs) c.hp = -1; tail.instanceMatrix.needsUpdate = bur.instanceMatrix.needsUpdate = true; }
    const cp = o.cam.position, far = o.cityView ? 130 : 70, see = (x, y, z) => Math.hypot(x - cp.x, z - cp.z) < far && K.inView(o, x, y, z, 4);
    // 🏹 화살
    const shots = G.War.shots(); let any = false;
    for (let i = 0; i < NA; i++) { const s = fly[i]; if (!s) continue; const done = s.t >= 1; if (done || !shots.includes(s)) { if (done && see(s.tx, s.ty, s.tz)) burst(s.tx, s.ty, s.tz, 0, s.tx > s.sx ? -0.6 : 0.6); fly[i] = null; K.hide(tail, i); tail.instanceMatrix.needsUpdate = true; } }
    for (const s of shots) if (s.kind !== 2 && s.t < 1 && !fly.includes(s)) { const i = fly.indexOf(null); if (i < 0) break; fly[i] = s; tP.array[i * 2 + 1] = s.tx >= s.sx ? 0 : 1; }
    for (let i = 0; i < NA; i++) { const s = fly[i]; if (!s) continue; any = true; tmp.position.copy(s.o.position); tmp.quaternion.copy(s.o.quaternion); tmp.scale.setScalar(1); tmp.updateMatrix(); tail.setMatrixAt(i, tmp.matrix); tP.array[i * 2] = Math.min(3.2, s.t * Math.hypot(s.tx - s.sx, s.tz - s.sz)) + 0.3; }
    tail.visible = any; if (any) { tail.instanceMatrix.needsUpdate = true; tP.needsUpdate = true; }
    // 🧱 성벽
    const S = G.War.S();
    for (let i = 0; i < 2; i++) {
      const c = cs[i], s = S[i]; if (!s) continue; const d = i ? -1 : 1, x = i ? w.SX - 17 - 0.1 : 6 + 11.1, zc = w.SZ / 2 + 0.5; c.cd -= dt;
      if (c.hp >= 0 && s.hp < c.hp && c.cd <= 0) { c.cd = 0.18; const gy = w.topSolid(Math.floor(x + d * 0.6), Math.floor(zc)) + 1, z = zc + (Math.random() - 0.5) * 8, y = gy + 1 + Math.random() * 3; if (see(x, y, z)) burst(x, y, z, 1, d); } c.hp = s.hp;
      const r = s.hp / G.War.maxHp(i); c.sm -= dt; if (r < 0.4 && c.sm <= 0) { c.sm = 0.55 + r; const sx = x - d * (1.5 + Math.random() * 7), sz = zc + (Math.random() - 0.5) * 7, sy = w.topSolid(Math.floor(sx), Math.floor(sz)) + 1; if (see(sx, sy, sz)) burst(sx, sy, sz, 2, 0); }
    }
    let live = false;
    for (let i = 0; i < NB; i++) { const s = bs[i]; if (s.t >= s.L) continue; s.t += dt; if (s.t >= s.L) { K.hide(bur, i); bur.instanceMatrix.needsUpdate = true; } else { live = true; bP.array[i * 4] = s.t / s.L; } }
    bur.visible = live; if (live) bP.needsUpdate = true;
  };
  V._hideAll = () => { tail.visible = bur.visible = false; };
  V._m = () => ({ tail, bur, fly, bs, cs });
})(window.G);
