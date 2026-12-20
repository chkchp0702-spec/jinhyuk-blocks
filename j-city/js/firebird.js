// J-City — 해질녘 하늘을 물들이는 불새(불꽃 깃털·길게 나부끼는 꼬리·반짝 떨어지는 불씨, 등에는 만세하는 토끼)
//          · 그림 불꽃놀이(하트·별·왕관·공룡·유니콘·이름 글자가 하늘에 펑!, 밤이 오면·전쟁에서 이기면·창조 세상에선 이따금)
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 불새 1(유니콘이 쉬는 동안과 해질녘만) · 불꽃놀이 1(터질 때만) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const F = G.Firebird = {};
  const R = 31, SP = 8.5, SC = 1.15, NS = 3, NP = 420, TR = 26, GRID = 26, fwd = new THREE.Vector3();
  let K, bird, fw, pA, cA, cv, cx2, key = '', made = {};
  const b = { on: false, cx: 0, cz: 0, y: 0, a: 0, k: 0 };
  const sh = []; let show = 0, wait = 0, next = 0, si = 0, rest = 14, wasNight = false, won = false;

  F.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, mtx, merge, place, scaleM, animLambert } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    // ---------- 🔥 불새 (+z 앞, 가운데 0) ----------
    const p = [], RED = 0xff4a1a, OR = 0xff8a1a, GD = 0xffd23a, WH = 0xffffff, BK = 0x2a1418, B = { aGl: 0.5 };
    p.push(sph(0.95, 0, 0, 0, 0.85, 0.85, 1.5, RED, B, 12, 8), sph(0.8, 0, -0.16, 0.4, 0.85, 0.85, 1.25, GD, { aGl: 1 }, 10, 7));
    p.push(beam([0, 0.2, 1.0], [0, 1.15, 1.9], 0.62, RED, B), sph(0.62, 0, 1.4, 2.1, 0.95, 0.95, 1, OR, B, 12, 8), sph(0.4, 0, 1.2, 2.45, 1, 0.7, 0.8, GD, { aGl: 1 }, 8, 6));
    p.push({ g: new THREE.CylinderGeometry(0, 0.24, 0.75, 6, 1), m: mtx(0, 1.32, 2.95, Math.PI / 2 + 0.25, 0, 0), c: 0xffb02a, a: { aGl: 0.6 } });
    for (const s of [-1, 1]) p.push(sph(0.2, s * 0.42, 1.55, 2.48, 0.6, 1.2, 0.9, WH, null, 8, 6), sph(0.13, s * 0.49, 1.56, 2.56, 0.6, 1.2, 0.9, BK, null, 7, 5), sph(0.05, s * 0.55, 1.65, 2.62, 1, 1, 1, WH, { aGl: 1 }, 4, 3), sph(0.12, s * 0.5, 1.27, 2.42, 0.5, 0.6, 1, 0xff7a9a, null, 6, 4));
    for (let k = 0; k < 5; k++) p.push(tri2([-0.1, 1.8, 2.15 - k * 0.14, 0.1, 1.8, 2.1 - k * 0.14, (k - 2) * 0.24, 3.0 - k * 0.16, 1.3 - k * 0.22], [GD, OR, RED, OR, GD][k], { aGl: 1.4, aCr: 1 + k })); // 볏
    // 날개: 깃털 11장씩 두 겹 (색은 셰이더가 빨강→주황→노랑)
    for (const s of [-1, 1]) {
      p.push(tri2([s * 0.5, 0.35, 0.85, s * 3.2, 0.55, 1.15, s * 0.5, 0.3, -0.6, s * 3.2, 0.55, 1.15, s * 3.0, 0.5, 0.1, s * 0.5, 0.3, -0.6, s * 3.2, 0.55, 1.15, s * 5.4, 0.55, 0.3, s * 3.0, 0.5, 0.1], RED, { aWg: s, aGl: 0.6 }));
      for (let k = 0; k < 11; k++) { // 깃털: 어깨 쪽은 뒤로, 끝 쪽은 옆으로
        const f = k / 10, x0 = 0.6 + f * 4.4, z0 = 0.3 - f * 0.1, an = -1.45 + f * 1.25, L = 2.5 + Math.sin(f * 2.6) * 1.3, dx = Math.cos(an) * L, dz = Math.sin(an) * L, nx = -Math.sin(an) * 0.34, nz = Math.cos(an) * 0.34, y = 0.42 + (k % 2) * 0.05;
        const q = (u, v) => [s * (x0 + dx * u + nx * v), y - u * 0.15, z0 + dz * u + nz * v];
        p.push(tri2([...q(0, 0.6), ...q(0.65, 1), ...q(0, -0.6), ...q(0.65, 1), ...q(0.65, -1), ...q(0, -0.6), ...q(0.65, 1), ...q(1, 0), ...q(0.65, -1)], 0xffffff, { aWg: s, aFt: 0.02 + f, aGl: 1.1 }));
      }
    }
    // 긴 꼬리 다섯 가닥 + 끝에 불꽃 구슬
    for (let k = -2; k <= 2; k++) {
      const n = 11, L = 9.5 - Math.abs(k) * 1.4, v = [], P = (i, e) => { const t = i / n; return [k * (0.16 + t * 0.95) + e * (0.2 + Math.sin(t * 3.1) * 0.16) * (1 - t * 0.35), 0.05, -1.0 - t * L]; };
      for (let i = 0; i < n; i++) v.push(...P(i, -1), ...P(i, 1), ...P(i + 1, -1), ...P(i, 1), ...P(i + 1, 1), ...P(i + 1, -1));
      p.push(tri2(v, 0xffffff, { aTl: 3 + k, aGl: 1.2 })); const e = P(n, 0);
      p.push(sph(0.36, e[0], 0.05, e[2], 1, 1, 1.3, k % 2 ? 0x5ae0ff : 0xff6ad0, { aTl: 3.5 + k, aGl: 1.6 }, 8, 6), sph(0.2, e[0], 0.28, e[2], 1, 0.6, 1, 0xfff6c0, { aTl: 3.5 + k, aGl: 1.8 }, 6, 4));
    }
    for (let k = 0; k < 20; k++) p.push({ g: new THREE.OctahedronGeometry(0.13 + (k % 3) * 0.06), c: [GD, OR, 0xfff6c0, 0xff6a3a][k % 4], a: { aEm: 1 + k / 20, aGl: 1.8 } }); // 떨어지는 불씨
    for (const q of p) if (!q.g.index) q.g.setIndex(Array.from({ length: q.g.attributes.position.count }, (_, i) => i));
    p.push(...place(scaleM(K.buddy('bunny', { aGl: 0.3 }), 1.05), mtx(0, 0.72, -0.05))); // 등에 탄 토끼
    const bm = animLambert('firebird', 'attribute float aWg, aFt, aTl, aCr, aEm, aGl; varying float vGl;', `vGl = aGl;
        { vec3 A = vec3(1.0, 0.2, 0.06), M = vec3(1.0, 0.52, 0.08), Z = vec3(1.0, 0.92, 0.36);
          if (aFt > 0.0) { float t = clamp(-position.z / 3.0 + max(0.0, abs(position.x) - 4.5) / 2.4, 0.0, 1.0); vColor.xyz = t < 0.5 ? mix(A, M, t * 2.0) : mix(M, Z, t * 2.0 - 1.0); }
          if (aTl > 0.5 && fract(aTl) < 0.1) { float t = clamp(-position.z / 9.5, 0.0, 1.0) + 0.18 * sin(position.z * 2.5 + uTime * 6.0); vColor.xyz = t < 0.5 ? mix(A, M, max(0.0, t) * 2.0) : mix(M, Z, min(1.0, t * 2.0 - 1.0)); } }`, `
        float fp = uTime * 3.6;
        if (aWg != 0.0) { float o = max(0.0, abs(transformed.x) - 0.5), a = sin(fp - o * 0.32) * 0.5 + 0.12; transformed.y += sin(a) * o + max(0.0, o - 2.6) * sin(fp - 1.6) * 0.16; transformed.x -= aWg * o * (1.0 - cos(a)); if (aFt > 0.0) transformed.y += sin(uTime * 9.0 + aFt * 14.0) * 0.05; }
        if (aTl > 0.5) { float t = max(0.0, -transformed.z - 1.0); transformed.x += sin(uTime * 2.6 - t * 0.6 + aTl) * 0.11 * t; transformed.y += sin(uTime * 3.1 - t * 0.7 + aTl * 0.8) * 0.13 * t; }
        if (aCr > 0.5) transformed.x += sin(uTime * 8.0 + aCr) * 0.12 * max(0.0, transformed.y - 1.8);
        if (aEm > 0.5) { float t = fract(uTime * 0.24 + aEm), k = fract(aEm * 13.7), c = cos(uTime * 4.0 + k * 9.0), s = sin(uTime * 4.0 + k * 9.0); transformed.xz = vec2(transformed.x * c - transformed.z * s, transformed.x * s + transformed.z * c);
          transformed *= smoothstep(0.0, 0.08, t) * (1.0 - t) * (1.1 + 0.5 * sin(uTime * 11.0 + k * 40.0)); transformed += vec3((k - 0.5) * 8.5 + sin(t * 9.0 + k * 20.0) * 0.5, -t * t * 6.5, 0.5 - t * 11.0 - k * 2.0); }
        else transformed.y += -sin(fp - 0.4) * 0.22;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.16 + min(vGl, 1.5) * (0.2 + 0.05 * sin(uTime * 7.0)) + uNight * (0.3 + min(vGl, 1.5) * 0.35));']);
    bm.fog = false; bird = new THREE.Mesh(merge(p, ['aWg', 'aFt', 'aTl', 'aCr', 'aEm', 'aGl']), bm); bird.frustumCulled = false; bird.visible = false; scene.add(bird);

    // ---------- 🎆 그림 불꽃놀이: 점 420개 × 3발, 움직임은 셰이더가 ----------
    const g = new THREE.BufferGeometry(), n = NS * NP, rn = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { rn[i * 2] = (i / NP) | 0; rn[i * 2 + 1] = i % NP < TR ? -(i % NP + 1) / TR : Math.random(); } // 음수 = 올라가는 꼬리
    pA = new THREE.BufferAttribute(new Float32Array(n * 3), 3); cA = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    g.setAttribute('position', pA); g.setAttribute('aC', cA); g.setAttribute('aR', new THREE.BufferAttribute(rn, 2));
    const V4 = () => new THREE.Vector4(0, -99, 0, 9);
    fw = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uS: { value: [V4(), V4(), V4()] }, uQ: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uPx: { value: 300 }, uDay: { value: 0 } },
      vertexShader: `attribute vec3 aC; attribute vec2 aR; uniform vec4 uS[3]; uniform vec2 uQ[3]; uniform float uPx; varying vec4 vC;
        void main(){ vec4 S = aR.x < 0.5 ? uS[0] : aR.x < 1.5 ? uS[1] : uS[2]; vec2 Q = aR.x < 0.5 ? uQ[0] : aR.x < 1.5 ? uQ[1] : uQ[2];
          float t = S.w, sz, al; vec3 c = aC, p;
          if (aR.y < 0.0) { float k = -aR.y, u = clamp(t / 1.1 - k * 0.22, 0.0, 1.0), e = 1.0 - (1.0 - u) * (1.0 - u); p = S.xyz + vec3(sin(u * 9.0) * 0.35, -22.0 * (1.0 - e), 0.0); al = (1.0 - k) * step(t, 1.12) * step(0.001, u); sz = 0.9 * (1.1 - k * 0.8); c = mix(vec3(1.0, 0.95, 0.7), vec3(1.0, 0.5, 0.2), k); }
          else { float u = max(0.0, t - 1.1), e = 1.0 - exp(-u * 4.2), f = max(0.0, u - 1.5); vec3 o = position * e * Q.y; p = S.xyz + vec3(o.x * cos(Q.x) + o.z * sin(Q.x), o.y, o.z * cos(Q.x) - o.x * sin(Q.x)); p.y -= f * f * (0.9 + aR.y * 1.6); p.x += (aR.y - 0.5) * f * 0.8;
            al = step(1.1, t) * (1.0 - smoothstep(1.7, 2.9, u - aR.y * 0.35)) * (u > 1.1 ? 0.62 + 0.38 * sin(u * 26.0 + aR.y * 50.0) : 1.0); sz = (0.95 + 1.0 * exp(-u * 5.0)); c = mix(vec3(1.0), c, min(1.0, 0.25 + u * 3.0)); }
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = al > 0.01 ? clamp(uPx * sz / max(1.0, -mv.z), 1.5, 40.0) : 0.0; if (al <= 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vC = vec4(c, al); }`,
      fragmentShader: 'uniform float uDay; varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float a = (d < 0.45 ? 1.0 : 1.0 - (d - 0.45) / 0.55) * vC.a; gl_FragColor = vec4((vC.rgb + (1.0 - d) * 0.25) * a, a * uDay); }' }));
    fw.frustumCulled = false; fw.visible = false; fw.renderOrder = 8; scene.add(fw);
    for (let i = 0; i < NS; i++) sh.push({ t: 9 });
  };

  // 그림 만들기: 작은 캔버스에 글자·이모지를 그려 점으로 (한 번 만든 건 다시 써요)
  function sample(txt) {
    if (made[txt]) return made[txt];
    if (!cv) { cv = document.createElement('canvas'); cx2 = cv.getContext('2d', { willReadFrequently: true }); }
    const word = /[가-힣]/.test(txt), W = word ? GRID * txt.length : GRID, H = GRID, out = [];
    cv.width = W; cv.height = H; cx2.clearRect(0, 0, W, H); cx2.fillStyle = '#ffffff'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.font = (word ? 'bold 24px ' : '21px ') + '"Apple SD Gothic Neo","Apple Color Emoji","Noto Color Emoji","Noto Sans KR",sans-serif'; cx2.fillText(txt, W / 2, H / 2 + 1);
    const d = cx2.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 130) continue; const c = word ? null : [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]; out.push([(x - W / 2 + 0.5) / GRID * 2, -(y - H / 2 + 0.5) / GRID * 2, c]); }
    return (made[txt] = out);
  }
  const col = new THREE.Color();
  function shape(kind) { // 점마다 [x, y, z, r, g, b]
    const r = [], N = NP - TR, hue = Math.random();
    if (kind === 'ball') for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, q = Math.sqrt(1 - y * y), in_ = i % 3 === 0 ? 0.55 : 1; col.setHSL((hue + (in_ < 1 ? 0.5 : y * 0.12) + 1) % 1, 1, 0.62); r.push([Math.cos(a) * q * in_, y * in_, Math.sin(a) * q * in_, col.r, col.g, col.b]); }
    else if (kind === 'heart' || kind === 'star' || kind === 'crown') {
      const L = []; if (kind === 'heart') for (let k = 0; k <= 60; k++) { const t = k / 60 * 6.2832; L.push([Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); }
      else if (kind === 'star') for (let k = 0; k <= 10; k++) { const a = k * 0.62832, q = k % 2 ? 0.45 : 1; L.push([Math.sin(a) * q, Math.cos(a) * q]); }
      else L.push([-0.9, -0.6], [-1, 0.5], [-0.5, 0.05], [0, 0.8], [0.5, 0.05], [1, 0.5], [0.9, -0.6], [-0.9, -0.6]);
      const C = { heart: [0.94, 0.03], star: [0.13, 0.04], crown: [0.12, 0.05] }[kind], len = []; let T = 0; for (let k = 0; k + 1 < L.length; k++) { T += Math.hypot(L[k + 1][0] - L[k][0], L[k + 1][1] - L[k][1]); len.push(T); }
      for (let i = 0; i < N; i++) { const ring = i % 4, s = ring === 3 ? 0.5 : ring === 2 ? 0.75 : 1; let u = (i * 0.618034 % 1) * T, k = 0; while (len[k] < u && k < len.length - 1) k++; const a = k ? len[k - 1] : 0, f = (u - a) / (len[k] - a); col.setHSL((C[0] + (ring === 3 ? 0.08 : ring * C[1])) % 1, 1, 0.6 + (ring === 2 ? 0.16 : 0)); r.push([(L[k][0] + (L[k + 1][0] - L[k][0]) * f) * s, (L[k][1] + (L[k + 1][1] - L[k][1]) * f) * s, 0, col.r, col.g, col.b]); }
    } else {
      const S = sample(kind); if (S.length < 40) return shape('heart'); const word = !S[0][2];
      for (let i = 0; i < N; i++) { const q = S[Math.floor((i + 0.5) / N * S.length)]; if (word) col.setHSL((q[0] * 0.16 + 1.1) % 1, 1, 0.62); else { const m = Math.max(q[2][0], q[2][1], q[2][2]); if (m < 0.35) col.setRGB(0.45, 0.4, 0.8); else col.setRGB(q[2][0] / m, q[2][1] / m, q[2][2] / m); /* 어두운 색도 불꽃처럼 환하게 */ } r.push([q[0], q[1], 0, col.r, col.g, col.b]); }
    }
    return r;
  }
  const LIST = ['ball', 'heart', '🦖', 'ball', 'star', 'A', 'ball', '🦄', 'crown', 'ball', '🚀', 'B', 'ball', '🐶'];
  function launch(o, kind) {
    const i = si; si = (si + 1) % NS; const me = o.me, s = sh[i];
    if (kind === 'A' || kind === 'B') kind = kind === 'A' ? '진혁' : '진율';
    const word = /[가-힣]/.test(kind), a = (o.cityView ? 0 : me.yaw || 0) + (word ? 0 : (Math.random() - 0.5) * 1.3), D = word ? 58 : 46 + Math.random() * 14, pts = shape(kind);
    for (let k = 0; k < NP - TR; k++) { const j = (i * NP + TR + k), q = pts[k]; pA.setXYZ(j, q[0], q[1], q[2]); cA.setXYZ(j, q[3], q[4], q[5]); }
    pA.needsUpdate = cA.needsUpdate = true;
    s.t = 0; fw.material.uniforms.uS.value[i].set(me.x - Math.sin(a) * D, me.y + (word ? 30 : 22 + Math.random() * 7), me.z - Math.cos(a) * D, 0);
    fw.material.uniforms.uQ.value[i].set(a, kind === 'ball' ? 10 : word ? 11 : 11.5);
  }
  F.launch = (kind) => launch({ me: G.P }, kind);

  F.update = function (dt, o) {
    if (!bird) return;
    o.cam.getWorldDirection(fwd);
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain', C = G.City, king = w.mode === 'kingdom';
    if (key !== w.mode) { key = w.mode; b.on = false; b.k = 0; show = 0; rest = 14; wasNight = o.night > 0.5; won = false; for (const s of sh) s.t = 9; }
    // 🔥 유니콘이 쉬는 동안 + 해질녘엔 꼭
    const uc = G.Unicorn && G.Unicorn._m().u, go = walk && !rain && o.night < 0.35 && ((king && C.t > 188 && C.t < 245) || (uc && uc.clk > 3 && uc.clk < 41 && !uc.on));
    if (go && !b.on) { b.on = true; b.cx = me.x; b.cz = me.z; b.y = Math.max(me.y + 10, 23); const f = (me.yaw || 0) + 0.75; b.a = Math.atan2(-Math.cos(f), -Math.sin(f)); }
    b.k += ((go ? 1 : 0) - b.k) * Math.min(1, dt * 1.6); if (!go && b.k < 0.03) b.on = false;
    let see = false;
    if (b.on) {
      if (Math.hypot(b.cx - me.x, b.cz - me.z) > 60) { b.cx = me.x; b.cz = me.z; }
      b.cx += (me.x - b.cx) * Math.min(1, dt * 0.12); b.cz += (me.z - b.cz) * Math.min(1, dt * 0.12); b.y += (Math.max(me.y + 10, 23) - b.y) * Math.min(1, dt * 0.2); b.a -= dt * SP / R; // 유니콘과 반대로 돌아요
      const x = b.cx + Math.cos(b.a) * R, y = b.y + Math.sin(b.a * 2) * 2.2, z = b.cz + Math.sin(b.a) * R;
      see = walk && K.inView(o, x, y, z, 11);
      if (see) { bird.position.set(x, y, z); bird.rotation.set(0, Math.atan2(Math.sin(b.a), -Math.cos(b.a)), 0); bird.rotateZ(0.3); bird.scale.setScalar(Math.max(0.01, b.k) * SC); bird.material.color.setScalar(Math.max(0.75, lit)); }
    }
    bird.visible = see;

    // 🎆 언제: 왕국은 밤이 오면 45초 · 전쟁은 이긴 순간 22초 · 창조 세상은 80초마다 16초 (비 오면 쉬어요)
    const night = o.night > 0.5; if (king && night && !wasNight) { show = 45; next = Math.random() < 0.5 ? 0 : 7; wait = 0; } wasNight = night;
    if (w.mode === 'war') { const S = G.War && G.War.on && G.War.S(), v = !!(S && S[1 - G.War.mySide()] && S[1 - G.War.mySide()].hp <= 0); if (v && !won) { show = 22; next = 0; wait = 0.5; } won = v; }
    if (w.mode === 'creative') { rest -= dt; if (rest <= 0) { rest = 80; show = 16; wait = 0; } }
    if (show > 0) { show -= dt; wait -= dt; if (rain) show = 0; else if (wait <= 0) { wait = 1.45; launch(o, LIST[next]); next = (next + 1) % LIST.length; } }
    let live = false; const uS = fw.material.uniforms.uS.value; for (let i = 0; i < NS; i++) { const s = sh[i]; if (s.t < 4.6) { s.t += dt; live = true; } uS[i].w = s.t; }
    fw.visible = live; if (live) { fw.material.uniforms.uDay.value = 1 - Math.min(1, o.night * 1.2); fw.material.uniforms.uPx.value = window.innerHeight * Math.min(1.5, window.devicePixelRatio || 1) * 0.69; }
  };
  F._hideAll = () => { bird.visible = fw.visible = false; };
  F._m = () => ({ bird, fw, b, sh, set: (v) => { show = v; wait = 0; } });
})(window.G);
