// J-City — 성 지붕 위 잠자는 아기 용(코에서 연기 뽀글·Zzz, 성이 공격받거나 다가가면 눈을 번쩍!) · 병사 칼 휘두를 때 반달 빛 자국 + 별 불꽃
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(병사들 움직임을 보고 그리기만 해요).
// 그리기 호출: 아기 용 1 · 칼 빛 1 (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const D = G.Dragon = {};
  const ND = 2, NSL = 28;
  const tmp = new THREE.Object3D(), col = new THREE.Color(), v3 = new THREE.Vector3(), fwd = new THREE.Vector3();
  let drg, dA, sl, sP, K;
  const ds = [], slash = []; let key = '', scanT = 0, si = 0;
  const seen = new WeakMap(); // 병사마다 지난번 휘두르기 값
  const SIDE = [0x58a8f4, 0xf4604e];

  D.init = function (scene) {
    K = G.Carnival.kit; const { sph, bx, tris, mtx, merge, animLambert, place } = K;
    // ---------- 🐲 아기 용: 지붕 꼭대기를 동그랗게 껴안고 자요 (+z 쪽이 얼굴) ----------
    const p = [], B = { aBd: 1 }, BODY = 0xffffff, BEL = 0xfff0c8, HORN = 0xffd870, R = 2.6;
    const at = (f, r) => [Math.sin(f) * (r || R), Math.cos(f) * (r || R)];
    const prof = [0.62, 0.78, 0.95, 1.08, 1.14, 1.12, 1.04, 0.92, 0.78, 0.62, 0.48, 0.36, 0.26, 0.18];
    prof.forEach((r, i) => { // 몸통 → 꼬리 (한 바퀴 돌아요)
      const f = 0.42 + i * 0.385, [x, z] = at(f), a = { aBd: 1, aBr: i < 9 ? 1 : 0.2, aTl: i > 9 ? (i - 9) / 4 : 0 };
      p.push(sph(r, x, r * 0.86, z, 1, 0.95, 1, BODY, a, 8, 6));
      if (i > 0 && i < 13) p.push({ g: new THREE.CylinderGeometry(0, 0.13 + r * 0.16, 0.2 + r * 0.42, 4, 1), m: mtx(x, r * 1.8 + 0.1, z, 0, f, 0), c: HORN, a: { aBr: a.aBr, aTl: a.aTl } });
      if (i > 0 && i < 9) p.push(sph(0.16, Math.sin(f + 0.12) * (R + r * 0.78), r * 1.25, Math.cos(f + 0.12) * (R + r * 0.78), 1, 1, 1, 0xfff6d8, { aBr: 1 }, 4, 3)); // 점박이
    });
    { const f = 0.42 + 13.7 * 0.385, [x, z] = at(f); p.push({ g: new THREE.CylinderGeometry(0, 0.34, 0.62, 4, 1), m: mtx(x - 0.3, 0.3, z + 0.05, 0, 0, 1.4), c: HORN, a: { aTl: 1 } }); } // 꼬리 끝
    for (const s of [-1, 1]) { // 접은 날개 (깨면 파닥)
      const f = s > 0 ? 1.55 : 2.55, [x, z] = at(f, R), W = { aWg: s, aBr: 1 }, W2 = { aWg: s, aBr: 1, aBd: 1 };
      const q = place([tris([0, 0, 0, 0.5, 1.5, 0.2, 1.1, 0.85, 0, 0, 0, 0, 1.1, 0.85, 0, 1.35, 0.15, -0.1, 0, 0, 0, 1.35, 0.15, -0.1, 1.0, -0.4, -0.1], 0xfff2d0, W),
        bx(0.13, 1.6, 0.13, 0.25, 0.76, 0.1, BODY, W2, 0, 0, -0.32), bx(0.1, 1.5, 0.1, 0.55, 0.42, 0, BODY, W2, 0, 0, -0.92)], mtx(x, 1.75, z, 0, f - 1.57, 0));
      p.push(...q);
    }
    // 머리 (가운데 0, 0.95, 3.35)
    const H = { aHd: 1 }, HB = { aHd: 1, aBd: 1 }, hz = 3.35;
    p.push(sph(0.6, 0.45, 0.72, 2.75, 1, 1, 1, BODY, { aBd: 1, aHd: 0.5 }, 8, 6)); // 목
    p.push(sph(0.92, 0, 1.02, hz, 1.08, 0.92, 0.95, BODY, HB, 12, 9), sph(0.58, 0, 0.72, hz + 0.72, 1.12, 0.72, 0.85, BODY, HB, 10, 7), sph(0.5, 0, 0.53, hz + 0.7, 1.1, 0.5, 0.85, BEL, H, 9, 6));
    for (const s of [-1, 1]) {
      p.push(sph(0.085, s * 0.2, 0.95, hz + 1.12, 1, 0.8, 0.6, 0x5a3a4a, H, 6, 4), sph(0.2, s * 0.72, 0.72, hz + 0.52, 1, 0.65, 0.5, 0xff8ab0, H, 7, 5)); // 콧구멍·볼
      p.push({ g: new THREE.CylinderGeometry(0, 0.17, 0.72, 6, 1), m: mtx(s * 0.42, 2.0, hz - 0.28, -0.5, 0, -s * 0.22), c: HORN, a: H });
      p.push(tris([s * 0.78, 1.35, hz - 0.1, s * 1.6, 1.75, hz - 0.35, s * 0.92, 0.95, hz - 0.2], 0xffb0c8, H), tris([s * 0.76, 1.45, hz - 0.14, s * 1.7, 1.85, hz - 0.4, s * 0.9, 0.85, hz - 0.26], BODY, HB)); // 귀
      for (let k = -2; k <= 2; k++) p.push(bx(0.12, 0.06, 0.07, s * 0.4 + k * 0.1, 1.15 + k * k * 0.028, hz + 0.83 - Math.abs(s * 0.4 + k * 0.1) * 0.16, 0x3a2a3a, { aHd: 1, aEy: 1 }, 0, 0, k * 0.28)); // 감은 눈 ‿
      p.push(sph(0.25, s * 0.4, 1.24, hz + 0.66, 0.9, 1.15, 0.6, 0x2a2030, { aHd: 1, aEy: 2 }, 9, 7), sph(0.1, s * 0.4 + 0.07, 1.36, hz + 0.82, 1, 1, 0.5, 0xffffff, { aHd: 1, aEy: 2, aGl: 1 }, 6, 5), sph(0.05, s * 0.4 - 0.07, 1.16, hz + 0.83, 1, 1, 0.5, 0xffffff, { aHd: 1, aEy: 2, aGl: 1 }, 5, 4)); // 뜬 눈
      p.push(sph(0.3, s * 0.62, 0.22, hz + 0.45, 0.9, 0.7, 1.3, BODY, { aBd: 1, aHd: 0.55 }, 7, 5)); // 앞발
      for (let k = -1; k <= 1; k++) p.push(sph(0.07, s * 0.62 + k * 0.15, 0.16, hz + 0.82, 1, 1, 1.2, 0xffffff, { aHd: 0.55 }, 5, 4));
    }
    for (let k = 0; k < 3; k++) p.push({ g: new THREE.CylinderGeometry(0, 0.16 - k * 0.02, 0.42 - k * 0.06, 4, 1), m: mtx(0, 1.98 - k * 0.1, hz - 0.1 - k * 0.36, -0.2 - k * 0.3, 0, 0), c: HORN, a: H });
    for (let k = 0; k < 4; k++) p.push(sph(0.24, 0, 0, 0, 1, 1, 1, 0xffffff, { aPf: 1 + k * 0.25, aGl: 0.5 }, 6, 5)); // 코 연기 뽀글
    for (let k = 0; k < 3; k++) { const Z = { aZz: 1 + k / 3, aGl: 0.6 }; p.push(bx(0.6, 0.13, 0.1, 0, 0.27, 0, 0x6a8aff, Z), bx(0.6, 0.13, 0.1, 0, -0.27, 0, 0x6a8aff, Z), bx(0.13, 0.62, 0.1, 0, 0, 0, 0x6a8aff, Z, 0, 0, -0.75)); }
    const g = merge(p, ['aBd', 'aBr', 'aTl', 'aWg', 'aHd', 'aEy', 'aGl', 'aPf', 'aZz']);
    // 휴대폰 속성 한도(16칸)를 넘지 않게 네 개씩 묶어요
    const n = g.attributes.position.count, A = new Float32Array(n * 4), Bq = new Float32Array(n * 4), E = g.attributes;
    for (let i = 0; i < n; i++) { A.set([E.aBd.array[i], E.aBr.array[i], E.aTl.array[i], E.aWg.array[i]], i * 4); Bq.set([E.aHd.array[i], E.aEy.array[i], E.aGl.array[i], E.aZz.array[i] ? -E.aZz.array[i] : E.aPf.array[i]], i * 4); }
    for (const k of ['aBd', 'aBr', 'aTl', 'aWg', 'aHd', 'aEy', 'aGl', 'aPf', 'aZz']) g.deleteAttribute(k);
    g.setAttribute('aA', new THREE.BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.BufferAttribute(Bq, 4));
    dA = new THREE.InstancedBufferAttribute(new Float32Array(ND * 2), 2); g.setAttribute('iA', dA); // 깬 정도 · 박자
    const m = animLambert('dragon', 'attribute vec4 aA, aB; attribute vec2 iA; varying float vGl;', '#ifdef USE_INSTANCING_COLOR\nif (aA.x < 0.5) vColor.xyz = color.xyz;\n#endif\nvGl = aB.z;', `
        float wk = iA.x, tm = uTime + iA.y, br = sin(tm * 1.7) * (1.0 - wk * 0.5);
        if (aA.y > 0.0) { transformed.y *= 1.0 + 0.06 * br * aA.y; transformed.xz *= 1.0 + 0.018 * br * aA.y; }
        if (aA.z > 0.0) { transformed.y += (0.5 + 0.5 * sin(tm * (1.2 + wk * 5.0))) * aA.z * aA.z * (0.35 + wk * 0.9); }
        if (aA.w != 0.0) { float hh = max(0.0, transformed.y - 1.75); float fl = wk * (0.55 + 0.45 * sin(tm * 11.0)) + 0.05 * br; transformed.y += hh * fl * 0.9; transformed.xz *= 1.0 + hh * fl * 0.34; }
        if (aB.x > 0.0) {
          vec3 q = transformed;
          if (aB.y > 0.5) { float sh = aB.y < 1.5 ? 1.0 - step(0.5, wk) : step(0.5, wk); float bl = aB.y > 1.5 ? 1.0 - 0.9 * step(0.965, fract(tm * 0.31)) : 1.0; q.y = mix(1.24, q.y, bl); q = mix(vec3(0.0, 1.0, 3.2), q, sh); }
          float a = -0.10 * wk * aB.x, c = cos(a), s = sin(a); vec2 r = vec2(q.y - 0.6, q.z - 2.7); q.y = 0.6 + r.x * c - r.y * s; q.z = 2.7 + r.x * s + r.y * c;
          float tw = wk * 0.28 * sin(tm * 1.3) * aB.x; float ct = cos(tw), st = sin(tw); vec2 r2 = vec2(q.x, q.z - 2.7); q.x = r2.x * ct + r2.y * st; q.z = 2.7 - r2.x * st + r2.y * ct;
          q.y += (wk * (0.85 + 0.08 * sin(tm * 3.0)) + 0.05 * br) * aB.x; transformed = q;
        }
        if (aB.w > 0.5) { float t = fract(tm * 0.28 + aB.w), sd = aB.w * 8.0; transformed *= (0.25 + t * 1.5) * smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(0.65, 1.0, t)); transformed += vec3(sin(sd) * 0.2 + sin(tm + sd) * 0.3 * t, 0.95 + wk * 0.85 + t * 2.3, 4.55 + t * 0.7); }
        if (aB.w < -0.5) { float t = fract(tm * 0.2 - aB.w); transformed *= (0.5 + t * 1.5) * smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.8, 1.0, t)) * (1.0 - wk); transformed += vec3(0.9 + t * 1.5 + sin(t * 9.0) * 0.25, 2.2 + t * 3.0, 3.2); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + vGl * 0.35 + uNight * 0.28);'], THREE.DoubleSide);
    drg = new THREE.InstancedMesh(g, m, ND);
    for (let i = 0; i < ND; i++) { K.hide(drg, i); drg.setColorAt(i, col.setHex(SIDE[i])); ds.push({ on: false, x: 0, y: 0, z: 0, r: 0, wk: 0, hold: 0, hp: -1, side: -1, fire: 0 }); }
    drg.frustumCulled = false; drg.visible = false; scene.add(drg);

    // ---------- ⚔️ 반달 빛 자국 + 별 불꽃 (병사 앞쪽이 +z) ----------
    const pos = [], at4 = [], idx = []; const V = (x, y, z, t, a, b, c) => { pos.push(x, y, z); at4.push(t, a, b, c); return pos.length / 3 - 1; };
    const NS = 14; // 반달: t=1, a=길이 자리(0~1), b=안쪽 0 / 바깥 1
    for (let i = 0; i <= NS; i++) {
      const k = i / NS, a = (k - 0.5) * 2.7, ro = 1.75, ri = 1.75 - 0.75 * Math.sin(k * Math.PI);
      for (const [r, b] of [[ri, 0], [ro, 1]]) V(Math.sin(a) * r, 0, Math.cos(a) * r, 1, k, b, 0);
      if (i < NS) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const star = (t, a, b, sz, pts) => { const c = V(0, 0, 0, t, a, b, 1), s0 = pos.length / 3; for (let k = 0; k < pts * 2; k++) { const r = k % 2 ? sz * 0.36 : sz, f = k * Math.PI / pts; V(Math.sin(f) * r, Math.cos(f) * r, 0, t, a, b, 0.55); } for (let k = 0; k < pts * 2; k++) idx.push(c, s0 + k, s0 + (k + 1) % (pts * 2)); };
    star(3, 0, 0, 0.85, 4); // 쨍! 큰 별
    for (let k = 0; k < 7; k++) star(2, k / 7, (k * 0.37) % 1, 0.2 + (k % 3) * 0.05, 5); // 튀는 별
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('aT', new THREE.Float32BufferAttribute(at4, 4)); sg.setIndex(idx);
    sP = new THREE.InstancedBufferAttribute(new Float32Array(NSL * 4), 4); sg.setAttribute('iP', sP); // 흐른 정도(0~1) · 종류(0 휘두르기, 1 맞은 별만) · 씨앗 · 크기
    const sm = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: `attribute vec4 aT, iP; varying vec4 vC; 
        void main(){
          float p = iP.x, sd = iP.z; vec3 tint = instanceColor; vec4 mv; vC = vec4(0.0);
          if (aT.x < 1.5) { // 반달: 한쪽 끝에서 휙 그려졌다 사라져요
            float hd = p * 2.4, on = smoothstep(hd - 1.35, hd - 0.55, aT.y) * (1.0 - smoothstep(hd - 0.05, hd, aT.y));
            vec3 q = position; float r = 0.55 - sd * 0.9, c = cos(r), s = sin(r); q = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z); q *= 1.0 + p * 0.18; q.y += 1.1;
            if (iP.y > 0.5) q = vec3(0.0);
            mv = modelViewMatrix * instanceMatrix * vec4(q, 1.0);
            vC = vec4(mix(tint, vec3(1.0), 0.1 + aT.z * 0.65), on * (0.35 + aT.z * 0.6));
          } else {
            vec3 c = iP.y > 0.5 ? vec3(0.0, 1.2, 0.3) : vec3(0.0, 1.15, 1.45); float sc, al, ro;
            if (aT.x > 2.5) { float q = clamp((p - 0.22) / 0.4, 0.0, 1.0); sc = sin(q * 3.1416) * 1.15; al = 1.0; ro = sd * 3.0 + q * 0.6; vC.rgb = mix(vec3(1.0, 0.86, 0.25), vec3(1.0), aT.w); }
            else { float q = clamp((p - 0.28) / 0.72, 0.0, 1.0), e = 1.0 - (1.0 - q) * (1.0 - q), a = (aT.y + sd) * 6.2832; float l = e * (1.0 + aT.z * 0.9);
              c += vec3(cos(a) * l, sin(a) * l * 0.8 + e * 0.5 - q * q * 0.9, (aT.z - 0.5) * l); sc = step(0.001, q) * (1.0 - q * q); al = 1.0; ro = a + q * 5.0; vC.rgb = mix(mix(vec3(1.0, 0.75, 0.1), tint, step(0.5, fract(aT.y * 3.5))), vec3(1.0, 1.0, 0.85), aT.w * 0.7); }
            mv = modelViewMatrix * instanceMatrix * vec4(c, 1.0);
            float co = cos(ro), si = sin(ro); mv.xy += vec2(position.x * co - position.y * si, position.x * si + position.y * co) * sc * iP.w; mv.z += 0.35; vC.a = al;
          }
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: 'varying vec4 vC; void main(){ if (vC.a < 0.02) discard; gl_FragColor = vC; }'
    });
    sl = new THREE.InstancedMesh(sg, sm, NSL);
    for (let i = 0; i < NSL; i++) { K.hide(sl, i); sl.setColorAt(i, col.setHex(0xffffff)); slash.push({ t: 9, L: 0.36 }); }
    sl.frustumCulled = false; sl.visible = false; sl.renderOrder = 7; scene.add(sl);
  };

  // ---------- 🐲 자리: 전쟁 세상은 두 성, 왕국은 가까운 성 ----------
  function seat(d, x, z, r, side) { // x, z = 성 왼쪽 위 모서리
    const w = G.W, cx = x + 5.5, cz = z + 5.5; let g = -1;
    for (let dx = 4; dx <= 6; dx++) for (let dz = 4; dz <= 6; dz++) g = Math.max(g, w.topSolid(x + dx, z + dz));
    const y = g - 1.02, same = d.on && d.x === cx && d.z === cz;
    if (g < w.SEA + 8) { d.on = false; return; } // 성이 무너졌으면 없어요
    d.on = true; d.x = cx; d.y = y; d.z = cz; d.r = r; d.side = side; if (!same) { d.wk = 0; d.hold = 0; d.hp = -1; }
  }
  function scan(me) {
    const w = G.W;
    if (w.mode === 'war' && G.War && G.War.on) { seat(ds[0], 6, w.SZ / 2 - 5, Math.PI / 2, 0); seat(ds[1], w.SX - 17, w.SZ / 2 - 5, -Math.PI / 2, 1); }
    else if (w.mode === 'kingdom' && G.City) {
      let b1 = null, bd = 90 * 90; for (const b of G.City.blds) if (b.t === 'castle') { const q = (b.x + 5 - me.x) ** 2 + (b.z + 5 - me.z) ** 2; if (q < bd) { bd = q; b1 = b; } }
      if (b1) seat(ds[0], b1.x, b1.z, Math.PI, -1); else ds[0].on = false; // 성문(-z) 쪽을 봐요
      ds[1].on = false;
    } else for (const d of ds) d.on = false;
    ds.forEach((d, i) => { if (d.on) drg.setColorAt(i, col.setHex(d.side < 0 ? 0x52cf7c : SIDE[i])); }); drg.instanceColor.needsUpdate = true;
  }

  function addSlash(u, kind, c, sz) {
    const s = slash[si], i = si; si = (si + 1) % NSL;
    s.t = 0; s.L = kind ? 0.4 : 0.42; const A = sP.array, j = i * 4; A[j] = 0; A[j + 1] = kind; A[j + 2] = Math.random(); A[j + 3] = sz;
    tmp.position.set(u.x, u.y + (u.T.horse && !kind ? 0.5 : 0), u.z); tmp.rotation.set(0, u.fa !== undefined ? u.fa : u.face || 0, 0); tmp.scale.setScalar(sz); tmp.updateMatrix();
    sl.setMatrixAt(i, tmp.matrix); sl.setColorAt(i, col.setHex(c)); sl.instanceMatrix.needsUpdate = true; sl.instanceColor.needsUpdate = true;
  }

  D.update = function (dt, o) {
    if (!drg) return;
    const w = G.W, me = o.me, lit = Math.min(1, o.L + 0.2), war = w.mode === 'war' && G.War && G.War.on;
    o.cam.getWorldDirection(fwd);
    scanT -= dt; if (scanT <= 0 || key !== w.mode) { if (key !== w.mode) for (const d of ds) d.on = false; key = w.mode; scanT = 2; scan(me); }
    let any = false;
    for (let i = 0; i < ND; i++) {
      const d = ds[i]; if (!d.on) { K.hide(drg, i); continue; }
      const dist = Math.hypot(d.x - me.x, d.z - me.z);
      if (d.side >= 0 && war) { const hp = G.War.S()[d.side] ? G.War.S()[d.side].hp : -1; if (d.hp >= 0 && hp < d.hp) d.hold = 4; d.hp = hp; } // 성이 맞으면 번쩍!
      if (!o.cityView && dist < 9.5 && me.y > d.y - 7) d.hold = Math.max(d.hold, 1.5); // 날아서 가까이 가도 눈을 떠요
      d.hold -= dt; d.wk += ((d.hold > 0 ? 1 : 0) - d.wk) * Math.min(1, dt * 5);
      const see = K.inView(o, d.x, d.y + 1, d.z, 6); any = any || see;
      tmp.position.set(d.x, d.y, d.z); tmp.rotation.set(0, d.r, 0); tmp.scale.setScalar(1.22); tmp.updateMatrix(); drg.setMatrixAt(i, tmp.matrix);
      dA.array[i * 2] = d.wk; dA.array[i * 2 + 1] = i * 2.3;
      if (d.side >= 0 && d.hold > 1.5 && d.wk > 0.7) { d.fire -= dt; if (d.fire <= 0) { d.fire = 0.16; if (see && G.FX) { v3.set(0, 1.75, 4.9).applyMatrix4(tmp.matrix); G.FX.pop(v3.x, v3.y, v3.z, Math.random() < 0.5 ? 0xff8a2a : 0xffd04a, 4, 3.5); } } } // 꼬마 불꽃 (그림만, 아프지 않아요)
    }
    drg.visible = any;
    if (any) { drg.instanceMatrix.needsUpdate = true; dA.needsUpdate = true; drg.material.color.setScalar(Math.max(0.5, lit)); }

    // ⚔️ 칼 빛: 병사가 휘두르기 시작한 순간을 알아채요
    if (war) for (const u of G.War.units()) {
      const was = seen.get(u) || 0, sw = u.swing > 0 ? u.swing : 0;
      if (sw > was + 0.03) {
        const c = o.cam.position, dx = u.x - c.x, dz = u.z - c.z;
        if (dx * dx + dz * dz < 55 * 55 && K.inView(o, u.x, u.y + 1, u.z, 2)) {
          if (sw + Math.min(dt, 0.05) < 0.215) addSlash(u, 1, 0xff7ad0, u.T.big || u.king ? 1.5 : 1.05); // 내가 때린 적: 별 팡
          else if (!u.T.shot) addSlash(u, 0, u.side === 0 ? 0x5ab8ff : 0xff6a5a, u.T.big || u.king ? 1.7 : u.T.horse ? 1.25 : 1);
        }
      }
      seen.set(u, sw);
    }
    let live = false;
    for (let i = 0; i < NSL; i++) { const s = slash[i]; if (s.t >= s.L) continue; s.t += dt; if (s.t >= s.L) { K.hide(sl, i); sl.instanceMatrix.needsUpdate = true; sP.array[i * 4] = 1; } else { live = true; sP.array[i * 4] = s.t / s.L; } }
    sl.visible = live; if (live) sP.needsUpdate = true;
  };
  D._hideAll = () => { drg.visible = sl.visible = false; };
  D._m = () => ({ drg, sl, ds, slash });
})(window.G);
