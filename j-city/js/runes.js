// J-City — 전쟁 세상 볼거리: 시대가 오를수록 커지는 성 위 빛나는 마법진(철 시대 한 겹 → 기사 시대 별 → 마법 시대엔 수정까지 빙글빙글, 편 색)
//          · 수박 투석기 수박 뒤로 무지개 혜성 꼬리
// 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(시대와 날아가는 수박을 보고 그리기만 해요).
// 그리기 호출: 마법진 1 · 혜성 꼬리 1(날아갈 때만) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const U = G.Runes = {}, NM = 3, fwd = new THREE.Vector3(), tmp = new THREE.Object3D(), dir = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  let K, ring, rA, tail, key = '', yT = 0;
  const top = [0, 0], pw = [0, 0], fl = [0, 0], lv = [0, 0];

  U.init = function (scene) {
    K = G.Carnival.kit;
    { // 납작한 원판(0) + 떠도는 수정 8개(1) + 기둥 빛(2)
      const pos = [], at = [], idx = [], P = (x, y, z, k, s) => { pos.push(x, y, z); at.push(k, s); return pos.length / 3 - 1; };
      const q = [P(-1, 0, -1, 0, 0), P(1, 0, -1, 0, 0), P(1, 0, 1, 0, 0), P(-1, 0, 1, 0, 0)]; idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
      for (let k = 0; k < 8; k++) { const t = P(0, 0.12, 0, 1.6, k), b = P(0, -0.12, 0, 1.0, k), c = []; for (let i = 0; i < 4; i++) c.push(P(Math.sin(i * 1.5708) * 0.05, 0, Math.cos(i * 1.5708) * 0.05, 1.25, k)); for (let i = 0; i < 4; i++) idx.push(t, c[i], c[(i + 1) % 4], b, c[(i + 1) % 4], c[i]); }
      for (let k = 0; k < 24; k++) { const a = k * 0.2618, b = a + 0.2618, v = [P(Math.sin(a), 0, Math.cos(a), 2, 1), P(Math.sin(b), 0, Math.cos(b), 2, 1), P(Math.sin(b), -1, Math.cos(b), 2, 0), P(Math.sin(a), -1, Math.cos(a), 2, 0)]; idx.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(idx);
      rA = new THREE.InstancedBufferAttribute(new Float32Array(2 * 3), 3); g.setAttribute('iP', rA); // 편 · 시대(부드럽게) · 번쩍
      ring = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uTime: K.uTime },
        vertexShader: `attribute vec2 aK; attribute vec3 iP; uniform float uTime; varying vec3 vP; varying vec2 vK; varying vec3 vI;
          void main(){ vec3 q = position; vK = aK; vI = iP;
            if (aK.x > 1.8) { q.xz *= 0.97; q.y *= 0.34 * (0.85 + 0.15 * sin(uTime * 2.0)); if (iP.y < 2.5) q *= 0.0; }
            else if (aK.x > 0.5) { float a = uTime * 1.4 + aK.y, c = cos(a), s = sin(a); q.xz = vec2(q.x * c - q.z * s, q.x * s + q.z * c); q *= smoothstep(3.0, 4.0, iP.y); float b = aK.y * 0.7854 - uTime * 0.45; q += vec3(sin(b) * 0.98, 0.17 + sin(uTime * 2.0 + aK.y * 1.7) * 0.05, cos(b) * 0.98); }
            vP = q; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(q, 1.0); }`,
        fragmentShader: `uniform float uTime; varying vec3 vP; varying vec2 vK; varying vec3 vI;
          float ln(float d, float w){ return smoothstep(w, w * 0.35, abs(d)); }
          float star(vec2 p, float n, float st, float r, float w){ float m = 1e3, l = 0.0; for (int i = 0; i < 8; i++) { if (float(i) >= n) break; float a = float(i) * 6.28318 / n, b = a + st * 6.28318 / n; vec2 A = vec2(cos(a), sin(a)) * r, B = vec2(cos(b), sin(b)) * r, e = B - A, f = p - A; float h = clamp(dot(f, e) / dot(e, e), 0.0, 1.0); m = min(m, length(f - e * h)); } return ln(m, w); }
          vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
          void main(){ vec3 t = vI.x > 0.5 ? vec3(1.0, 0.3, 0.32) : vec3(0.25, 0.6, 1.0), hi = vI.x > 0.5 ? vec3(1.0, 0.86, 0.45) : vec3(0.7, 1.0, 1.0); float A = 0.0, g = 0.0, age = vI.y;
            if (vK.x > 1.8) { A = vK.y * vK.y * 0.34 * (0.7 + 0.3 * sin(atan(vP.x, vP.z) * 12.0 + uTime * 1.5)); g = vK.y * 0.4; }
            else if (vK.x > 0.5) { A = 0.95; g = vK.x - 0.95; }
            else { vec2 p = vP.xz; float d = length(p); if (d > 1.0) discard; float k3 = smoothstep(2.2, 3.0, age), k4 = smoothstep(3.2, 4.0, age);
              A += ln(d - 0.95, 0.032) + ln(d - 0.80, 0.024); vec2 q = rot(p, uTime * 0.25); float an = atan(q.y, q.x) * 24.0 / 6.28318, c = fract(an) - 0.5, id = floor(an), y = (d - 0.875) / 0.05; // 글자 무늬 띠
              A += step(abs(y), 1.0) * (ln(c - 0.1 * sin(id * 3.0), 0.11) * step(y, sin(id * 5.0) + 0.7) + ln(y - sin(id * 7.0) * 0.6, 0.4) * step(abs(c), 0.28)) * 0.85;
              A += k3 * (star(rot(p, -uTime * 0.35), 5.0, 2.0, 0.78, 0.03) + ln(d - 0.36, 0.024)); A += k4 * (star(rot(p, uTime * 0.5), 8.0, 3.0, 0.58, 0.02) + ln(d - 0.6, 0.02));
              A += 0.5 * exp(-d * d * 16.0) * (0.6 + 0.4 * sin(uTime * 3.0)); g = min(1.0, A) * 0.55 + 0.4 * smoothstep(0.75, 1.0, sin(atan(p.y, p.x) - uTime * 1.8)); A = min(1.0, A) * 0.92 + 0.13 + vI.z * 0.4 * (1.0 - d); }
            gl_FragColor = vec4(mix(t, hi, clamp(g + vI.z * 0.6, 0.0, 1.0)), clamp(A, 0.0, 1.0)); }` }), 2);
      ring.frustumCulled = false; ring.visible = false; ring.renderOrder = 7; scene.add(ring); }
    { // ☄️ 무지개 꼬리 (날아가는 쪽이 +z)
      const pos = [], at = [], idx = [], N = 12; for (const c of [0, 1]) { const b = pos.length / 3; for (let i = 0; i <= N; i++) for (const e of [-1, 1]) { const k = i / N, w = 0.95 * (1 - k * 0.45); pos.push(c ? 0 : e * w, c ? e * w : 0, -k); at.push(k, e * 0.5 + 0.5); } for (let i = 0; i < N; i++) { const j = b + i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(idx);
      tail = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uTime: K.uTime },
        vertexShader: 'attribute vec2 aT; uniform float uTime; varying vec2 vT; void main(){ vT = aT; vec3 q = position; q.xy += vec2(sin(aT.x * 9.0 - uTime * 14.0), cos(aT.x * 7.0 - uTime * 12.0)) * 0.16 * aT.x; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(q, 1.0); }',
        fragmentShader: 'uniform float uTime; varying vec2 vT; void main(){ float h = vT.y * 0.8; vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); c = mix(c, vec3(1.0, 0.98, 0.8), smoothstep(0.35, 0.0, vT.x) * 0.7 + 0.2); float s = step(0.9, sin(vT.x * 40.0 + uTime * 20.0) * sin(vT.y * 17.0 + vT.x * 9.0)); gl_FragColor = vec4(c + s, (1.0 - vT.x) * (0.8 + s * 0.2) * smoothstep(0.0, 0.12, min(vT.y, 1.0 - vT.y))); }' }), NM);
      tail.frustumCulled = false; tail.visible = false; tail.renderOrder = 7; scene.add(tail); }
  };

  U.update = function (dt, o) {
    if (!ring) return;
    const w = G.W, war = w.mode === 'war' && G.War && G.War.on; if (!war) { ring.visible = tail.visible = false; key = ''; return; }
    o.cam.getWorldDirection(fwd);
    const S = G.War.S(); if (key !== 'war') { key = 'war'; yT = 0; pw[0] = pw[1] = 0; lv[0] = lv[1] = 0; }
    yT -= dt; if (yT <= 0) { yT = 3; for (let i = 0; i < 2; i++) { const cx = (i ? w.SX - 17 : 6) + 5, cz = w.SZ / 2; let h = 0; for (let a = -5; a <= 5; a += 1) for (let b = -5; b <= 5; b += 1) h = Math.max(h, w.topSolid(cx + a, cz + b)); top[i] = h + 1; } }
    let see = false;
    for (let i = 0; i < 2; i++) {
      const s = S[i], age = s && s.hp > 0 ? s.lv.age : 0, t = age >= 2 ? age : 0; if (age > lv[i] && lv[i] && t) fl[i] = 1; lv[i] = age; fl[i] = Math.max(0, fl[i] - dt * 0.6); pw[i] += (t - pw[i]) * Math.min(1, dt * 1.8);
      const x = (i ? w.SX - 17 : 6) + 5.5, z = w.SZ / 2 + 0.5, k = Math.min(1, pw[i] / 2), r = k * (4.5 + pw[i] * 1.5) * (1 + fl[i] * 0.35), y = top[i] + 5.2 + Math.sin(o.time * 0.8 + i) * 0.3;
      if (pw[i] > 0.05) see = see || K.inView(o, x, y, z, 12);
      tmp.position.set(x, y, z); tmp.rotation.set(0.1, 0, i ? -0.38 : 0.38); tmp.scale.setScalar(Math.max(0.0001, r)); tmp.updateMatrix(); ring.setMatrixAt(i, tmp.matrix); rA.setXYZ(i, i, pw[i], fl[i]);
    }
    ring.visible = see; if (see) { ring.instanceMatrix.needsUpdate = true; rA.needsUpdate = true; }
    // ☄️ 수박 꼬리
    const M = G.War.melons ? G.War.melons() : []; let n = 0;
    for (const m of M) { if (n >= NM || m.t >= 1) continue; const t = m.t, L = Math.min(t * 1.4, 1) * (m.king ? 11 : 7) + 0.3; dir.set(m.x - m.sx, m.y + 0.5 - m.sy + Math.cos(t * Math.PI) * Math.PI * 9, m.z - m.sz).normalize(); tmp.position.copy(m.o.position); tmp.quaternion.setFromUnitVectors(Z, dir); tmp.scale.set(m.king ? 1.5 : 0.85, m.king ? 1.5 : 0.85, L); tmp.updateMatrix(); tail.setMatrixAt(n++, tmp.matrix); }
    tail.count = n; tail.visible = n > 0; if (n) tail.instanceMatrix.needsUpdate = true;
  };
  U._hideAll = () => { ring.visible = tail.visible = false; };
  U._m = () => ({ ring, tail, top, pw });
})(window.G);
