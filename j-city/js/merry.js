// J-City — 비 오는 날 잎사귀 우산 행렬(개구리·토끼가 커다란 잎 우산을 쓰고 종종) + 무지개 우산 오리 우체부(물웅덩이 첨벙 — 왕국·창조 비 올 때)
//          · 밤 캠핑장 위 별자리 그림(곰·토끼 얼굴 별자리가 별 하나씩 이어지며 반짝 — 왕국·창조 밤)
//          · 전쟁 세상 이긴 편 개선 행진(깃발 든 병사들이 성 앞을 동그랗게 행진, 꽃가루 팔랑)
//          · 풀밭 토끼 형제 연날리기(마름모 연 둘, 일곱 색 꼬리 리본이 물결 — 왕국·창조 맑은 낮)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 체력·자리를 보고 그리기만 해요).
// 그리기 호출: 우산 행렬 1(비) · 별자리 1(밤) · 개선 행진 1(전쟁 이긴 뒤) · 연날리기 1(낮) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const M = G.Merry = {};
  let K, rainy, sky, vic, kite, sKite, key = '', rainT = 0, topT = 0;
  const rp = { on: false, x: 0, y: 0, z: 0 }, top = [0, 0];
  const uWs = { value: 0 };
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const oct = r => new THREE.SphereGeometry(r, 4, 2);
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };

  M.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB, buddy } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8;
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };

    // ---------- ☔🍃 잎사귀 우산 행렬 + 🦆✉️ 오리 우체부 (가운데 0 = 풀밭 땅, 행렬은 반지름 2.9 동그라미, 오리는 반지름 1.5 — 물웅덩이(1.5,0)를 지나가요) ----------
    const r = [], LF = [0x4ac84a, 0x2fa85a, 0x7ad83a, 0x3ab878], WHO = ['frog', 'bunny', 'frog', 'bunny'];
    WHO.forEach((kind, k) => { const A = { aW: k + 1 };
      const pr = scaleM(buddy(kind, A), 0.62);
      if (kind === 'frog') pr.push(sph(0.07, -0.1, 0.36, 0.21, 1.3, 0.5, 0.6, 0xff6a8a, A, 5, 3)); // 볼
      else pr.push(bx(0.42, 0.08, 0.3, 0, 0.27, 0.03, k === 1 ? 0xff6aa8 : 0x5ab0ff, A)); // 토끼 목도리
      for (const s of [-1, 1]) pr.push(bx(0.12, 0.1, 0.2, s * 0.09, 0.03, 0.17, [0xffd23a, 0xff5a5a, 0x5ab0ff, 0xb07aff][k], A)); // 알록달록 장화
      pr.push(beam([0.2, 0.36, 0.08], [0.06, 1.25, -0.02], 0.035, 0x6a8a2a, A)); // 잎 줄기
      const lc = LF[k];
      pr.push(sph(0.62, 0.06, 1.3, -0.02, 1.1, 0.2, 1.35, lc, A, 10, 5), sph(0.6, 0.06, 1.27, -0.02, 1.05, 0.12, 1.3, 0x2a7a2a, A, 10, 4)); // 커다란 잎 (아랫면은 진하게)
      pr.push(bx(0.04, 0.05, 1.55, 0.06, 1.42, -0.02, 0xc8f07a, A)); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) pr.push(bx(0.5, 0.04, 0.035, 0.06 + s * 0.26, 1.41, -0.45 + j * 0.42, 0xc8f07a, A, 0, s * 0.6, 0)); // 잎맥
      for (let j = 0; j < 3; j++) pr.push(sph(0.045, 0, 0, 0, 1, 1.4, 1, 0xbfe8ff, { aW: k + 1, aDr: j + 1, aGl: 1.4 }, 4, 3)); // 잎 끝 물방울
      r.push(...pr); });
    { const A = { aDk: 1 }, DW = 0xfffaf0, OR = 0xff9a2a; // 오리 우체부 (+z 앞)
      r.push(sph(0.34, 0, 0.42, 0, 1, 0.9, 1.15, DW, A, 10, 8), sph(0.24, 0, 0.92, 0.08, 1, 1, 1, DW, A, 10, 8), sph(0.12, 0, 0.36, -0.42, 1, 0.6, 1, DW, A, 6, 4)); // 몸·머리·꼬리
      r.push(sph(0.1, 0, 0.86, 0.32, 1.25, 0.45, 1.1, OR, A, 8, 4)); for (const s of [-1, 1]) r.push(sph(0.035, s * 0.1, 0.98, 0.26, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.04, s * 0.15, 0.88, 0.22, 1, 0.6, 0.5, PK, A, 4, 3));
      for (const s of [-1, 1]) r.push(bx(0.14, 0.05, 0.22, s * 0.12, 0.03, 0.06, OR, { aDk: 1, aLg: s }), bx(0.05, 0.14, 0.05, s * 0.12, 0.1, 0.0, OR, { aDk: 1, aLg: s })); // 물갈퀴 발
      r.push(cyl(0.2, 0.22, 0.12, 0, 1.14, 0.06, 0x2a4ab8, A, 12), bx(0.3, 0.03, 0.16, 0, 1.08, 0.24, 0x1a2a7a, A), bx(0.1, 0.07, 0.02, 0, 1.15, 0.27, GD, A)); // 파란 우체부 모자 + 금 배지
      r.push(beam([-0.3, 0.75, 0.15], [0.3, 0.25, 0.12], 0.05, 0x8a4a2a, A), bx(0.18, 0.3, 0.34, -0.36, 0.35, 0.0, 0xe83a3a, A), bx(0.19, 0.08, 0.35, -0.36, 0.48, 0.0, 0xc82a2a, A)); // 빨간 가방
      for (let j = 0; j < 3; j++) r.push(bx(0.02, 0.16, 0.22, -0.36, 0.55, -0.1 + j * 0.1, j === 1 ? 0xfff0c0 : WH, A, j * 0.15 - 0.15, 0, 0)); // 가방 속 편지
      r.push(bx(0.02, 0.06, 0.06, -0.37, 0.58, 0.0, 0xff5a8a, A));
      r.push(sph(0.13, 0.33, 0.5, 0.02, 0.5, 1, 1.3, DW, A, 6, 4), beam([0.36, 0.56, 0.05], [0.12, 1.75, 0.0], 0.03, 0x8a5a3a, A)); // 날개 손 + 우산대
      for (let j = 0; j < 7; j++) r.push(cyl(0.02, 0.85, 0.36, 0.12, 1.86, 0.0, RB[j], Object.assign({ aGl: 0.4 }, A), 2, true, j * 0.8976, 0.8976)); // 무지개 우산
      r.push(sph(0.06, 0.12, 2.07, 0, 1, 1, 1, GD, A, 5, 4));
      for (let j = 0; j < 4; j++) r.push(bx(0.24, 0.16, 0.02, 0, 0, 0, j % 2 ? 0xfff0c0 : WH, { aLt: j + 1 }), bx(0.06, 0.06, 0.025, 0, 0, 0, 0xff4a6a, { aLt: j + 1, aGl: 0.8 })); // 날아가는 편지
      for (let j = 0; j < 10; j++) r.push(sph(0.06, 0, 0, 0, 1, 1.3, 1, 0xbfe8ff, { aSp: j + 1, aGl: 1.2 }, 4, 3)); // 첨벙 물방울
    }
    r.push(cyl(0.85, 0.85, 0.02, 1.5, 0.03, 0, 0x6ab8e8, { aPd: 1, aGl: 0.5 }, 16), cyl(0.6, 0.6, 0.02, 1.4, 0.04, -0.05, 0x9ad8ff, { aPd: 1, aGl: 0.7 }, 14)); // 물웅덩이
    for (let j = 0; j < 2; j++) r.push({ g: new THREE.TorusGeometry(0.4, 0.025, 3, 16), m: mtx(1.5, 0.05, 0, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { aRg: j + 1, aGl: 1.0 } });
    const rm = animLambert('leafbrella', `attribute float aGl, aW, aDr, aDk, aLg, aLt, aSp, aPd, aRg; varying float vGl;
      vec3 yaw(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }`, 'vGl = aGl;', `
        if (aW > 0.5) { float k = aW - 1.0, th = uTime * 0.32 + k * 1.5708, hop = k == 1.0 || k == 3.0 ? abs(sin(uTime * 7.0 + k)) * 0.16 : abs(sin(uTime * 5.0 + k)) * 0.06;
          if (aDr > 0.5) { float j = aDr, s2 = fract(uTime * 1.1 + j / 3.0), an = j * 2.1 + k; transformed *= 1.0 - smoothstep(0.75, 1.0, s2); transformed += vec3(0.06 + cos(an) * 0.68, 1.22 - s2 * s2 * 1.3, -0.02 + sin(an) * 0.82); }
          transformed.x += sin(uTime * 2.4 + k) * 0.04 * max(0.0, transformed.y - 0.9);
          transformed.y += hop; transformed = yaw(transformed, -th) + vec3(cos(th) * 2.9, 0.0, sin(th) * 2.9); }
        if (aDk > 0.5) { float th = -uTime * 0.55, wb = sin(uTime * 9.0);
          if (aLg != 0.0) transformed.z += wb * 0.1 * aLg;
          transformed.xy = vec2(transformed.x * cos(wb * 0.08) - transformed.y * sin(wb * 0.08), transformed.x * sin(wb * 0.08) + transformed.y * cos(wb * 0.08));
          transformed.y += abs(wb) * 0.03; transformed = yaw(transformed, 3.1416 - th) + vec3(cos(th) * 1.5, 0.0, sin(th) * 1.5); }
        float dp = mod(-uTime * 0.55, 6.2832), inP = 1.0 - smoothstep(0.0, 0.55, min(dp, 6.2832 - dp));
        if (aLt > 0.5) { float j = aLt, s2 = fract(uTime * 0.22 + j / 4.0), th = -uTime * 0.55 - s2 * 0.8; transformed.xz = vec2(transformed.x * cos(uTime * 3.0 + j) - transformed.z * sin(uTime * 3.0 + j), transformed.x * sin(uTime * 3.0 + j) + transformed.z * cos(uTime * 3.0 + j));
          transformed *= sin(s2 * 3.1416) * 1.1; transformed += vec3(cos(th) * 1.5 + sin(s2 * 9.0 + j) * 0.4, 0.7 + s2 * 2.4, sin(th) * 1.5 + cos(s2 * 7.0 + j) * 0.4); }
        if (aSp > 0.5) { float j = aSp, s2 = fract(uTime * 1.4 + j * 0.13), an = j * 0.63 + floor(uTime * 1.4 + j * 0.13) * 1.7; vec3 v = vec3(cos(an) * 0.9, 2.2, sin(an) * 0.9) * (0.6 + fract(j * 0.37) * 0.6);
          transformed *= (0.4 + inP * 0.8) * (1.0 - s2); transformed += vec3(1.5, 0.05, 0.0) + v * s2 * 0.6 - vec3(0.0, 2.4 * s2 * s2, 0.0) * 0.6 + vec3(0.0, 0.0, 0.0); transformed.y = max(transformed.y, 0.0); vGl *= 0.6 + inP; }
        if (aPd > 0.5) { transformed.y += sin(uTime * 3.0 + transformed.x * 4.0) * 0.006; vGl += inP * 0.8; }
        if (aRg > 0.5) { float ag = fract(uTime * 0.7 + (aRg - 1.0) * 0.5); vec3 c = vec3(1.5, 0.0, 0.0); vec3 q = transformed - vec3(1.5, 0.05, 0.0); transformed = vec3(1.5, 0.05, 0.0) + q * (0.3 + ag * 1.6); vGl *= (1.0 - ag) * (0.6 + inP); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + min(vGl, 2.0) * 0.28);'], THREE.DoubleSide);
    rainy = new THREE.Mesh(merge(r, ['aGl', 'aW', 'aDr', 'aDk', 'aLg', 'aLt', 'aSp', 'aPd', 'aRg']), rm); rainy.frustumCulled = false; rainy.visible = false; scene.add(rainy);

    // ---------- ✨🐻🐰 캠핑장 위 별자리 (곰 얼굴 왼쪽, 토끼 얼굴 오른쪽, 나를 보는 쪽 +z) ----------
    const sk = [], ring = (cx, cy, rx, ry, n, a0) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
    const CON = [];
    { // 곰: 동그란 얼굴 + 동그란 귀 둘 + 눈·코
      const h = ring(-5.5, 0, 3.0, 2.7, 10, -1.5708), eL = ring(-7.7, 2.9, 1.0, 1.0, 5, -0.9), eR = ring(-3.3, 2.9, 1.0, 1.0, 5, 0.9 - 6.2832 * 0.2);
      const st = [...h, ...eL, ...eR, [-6.6, 0.5], [-4.4, 0.5], [-5.5, -0.7]], ln = [];
      for (let i = 0; i < 10; i++) ln.push([i, (i + 1) % 10]); for (let i = 0; i < 4; i++) { ln.push([10 + i, 11 + i]); ln.push([15 + i, 16 + i]); }
      CON.push({ st, ln, c: 0xffd27a }); }
    { // 토끼: 갸름한 얼굴 + 긴 귀 둘 + 눈·코
      const h = ring(5.5, -0.6, 2.6, 2.3, 10, -1.5708), st = [...h, [4.6, 1.6], [4.0, 4.2], [4.3, 6.2], [5.0, 4.0], [6.4, 1.6], [7.0, 4.2], [6.7, 6.2], [6.0, 4.0], [4.6, -0.1], [6.4, -0.1], [5.5, -1.2]], ln = [];
      for (let i = 0; i < 10; i++) ln.push([i, (i + 1) % 10]); for (const b of [10, 14]) for (let i = 0; i < 3; i++) ln.push([b + i, b + i + 1]);
      CON.push({ st, ln, c: 0xffb8e8 }); }
    let order = 0;
    CON.forEach((cn, ci) => {
      cn.st.forEach(([x, y], i) => { sk.push(star(x, y, 0, 0.42 + (i % 3) * 0.08, i % 4 ? WH : 0xfff07a, { aTw: i + 1 + ci * 30, aGl: 2.4 })); sk.push({ g: oct(0.16), m: mtx(x, y, 0.02), c: WH, a: { aTw: i + 1 + ci * 30, aGl: 2.6 } }); });
      cn.ln.forEach(([a, b]) => { const [x0, y0] = cn.st[a], [x1, y1] = cn.st[b], n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.32));
        for (let j = 1; j < n; j++) { const t = j / n; sk.push({ g: oct(0.1), m: mtx(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0), c: cn.c, a: { aOd: 0.4 + order * 0.32 + t * 0.32, aGl: 1.8 } }); }
        order++; });
    });
    for (let k = 0; k < 24; k++) { const x = ((k * 37) % 26) - 13 + (k % 5) * 0.3, y = ((k * 53) % 13) - 4; sk.push({ g: oct(0.07 + (k % 3) * 0.03), m: mtx(x, y, -0.3), c: [0xffffff, 0xbfe8ff, 0xffe8a0][k % 3], a: { aTw: 70 + k, aGl: 1.6 } }); } // 둘레 잔별
    const LAST = 0.4 + order * 0.32 + 0.4;
    const skm = animLambert('campstars', `attribute float aGl, aTw, aOd; varying float vGl;`, `vGl = aGl * uNight * (aTw > 0.5 ? 0.55 + 0.6 * max(0.0, sin(uTime * 2.6 + aTw * 1.9)) : 1.0);`, `
        float cy = mod(uTime, ${(LAST + 10).toFixed(2)});
        if (aOd > 0.5) { float a = clamp((cy - aOd) * 4.0, 0.0, 1.0), fade = 1.0 - smoothstep(${(LAST + 7).toFixed(2)}, ${(LAST + 9.5).toFixed(2)}, cy); transformed *= a * fade * (1.0 + 0.6 * (1.0 - smoothstep(0.0, 0.5, cy - aOd))); vGl *= 0.8 + 0.6 * smoothstep(${LAST.toFixed(2)}, ${(LAST + 1).toFixed(2)}, cy); }
        transformed *= uNight;`,
      ['varying float vGl;', 'diffuseColor.rgb *= 0.3; totalEmissiveRadiance += vColor * (0.25 * uNight + min(vGl, 2.6) * 0.6);'], THREE.DoubleSide);
    skm.fog = false; skm.depthWrite = false; skm.transparent = true;
    sky = new THREE.Mesh(merge(sk, ['aGl', 'aTw', 'aOd']), skm); sky.frustumCulled = false; sky.visible = false; sky.renderOrder = -1; scene.add(sky);

    // ---------- 🚩🎉 전쟁 이긴 편 개선 행진 (성 앞 땅 0, 적 쪽 +x, 행진은 (6,0) 둘레 타원, 편마다 6명 — 이긴 편만 보여요) ----------
    const TC = [[0x2f6fd6, 0x1a3a8a, 0x9ad0ff], [0xd64a4a, 0x8a1a1a, 0xffb0a0]], SKIN = 0xffd8b0, SV = 0xd8dce8, v = [];
    for (let sd = 0; sd < 2; sd++) for (let k = 0; k < 6; k++) { const A = { aSd: sd + 1, aK: k + 1 }, L = f => Object.assign({ aSd: sd + 1, aK: k + 1 }, f), [c0, c1, c2] = TC[sd];
      for (const lz of [-1, 1]) v.push(bx(0.15, 0.42, 0.16, lz * 0.11, 0.21, 0, 0x4a3a2a, L({ aLg: lz }))); // 다리 (+z 앞)
      v.push(bx(0.44, 0.5, 0.3, 0, 0.66, 0, c0, A), bx(0.46, 0.08, 0.32, 0, 0.45, 0, 0x5a3a1a, A), bx(0.12, 0.1, 0.02, 0, 0.45, 0.165, GD, A), bx(0.46, 0.1, 0.32, 0, 0.88, 0, SV, A)); // 몸·허리띠·어깨
      v.push(sph(0.21, 0, 1.1, 0, 1, 1, 1, SKIN, A, 10, 8)); for (const e of [-1, 1]) v.push(sph(0.035, e * 0.075, 1.12, 0.19, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.04, e * 0.13, 1.04, 0.17, 1, 0.6, 0.5, PK, A, 4, 3));
      v.push(bx(0.12, 0.03, 0.03, 0, 1.0, 0.2, 0xd85a5a, A)); // 웃는 입
      v.push(sph(0.24, 0, 1.2, -0.01, 1, 0.7, 1, SV, A, 10, 6), bx(0.06, 0.24, 0.32, 0, 1.42, -0.02, c1, A), sph(0.1, 0, 1.55, -0.12, 0.6, 1, 1.6, c2, A, 6, 4)); // 투구·볏·깃털
      v.push(bx(0.13, 0.36, 0.13, -0.28, 0.72, 0.06, c0, A, 0.35, 0, 0.25)); // 왼팔 (흔들기)
      v.push(bx(0.13, 0.36, 0.13, 0.28, 0.86, 0.14, c0, A, -1.2, 0, 0), sph(0.07, 0.28, 0.98, 0.3, 1, 1, 1, SKIN, A, 5, 4)); // 오른팔 (깃대를 들고)
      v.push(beam([0.3, 0.55, 0.32], [0.3, 2.35, 0.32], 0.05, 0x8a5a3a, A), sph(0.07, 0.3, 2.38, 0.32, 1, 1, 1, GD, A, 6, 4)); // 깃대
      const fl = L({ aFg: 1, aGl: 0.5 });
      v.push(tri2([0.3, 2.3, 0.32, 0.3, 1.66, 0.32, 0.3, 2.3, -0.62], c0, fl), tri2([0.3, 1.66, 0.32, 0.3, 1.66, -0.62, 0.3, 2.3, -0.62], c0, fl)); // 네모 깃발
      v.push(star(0, 0, 0, 0.2, GD, Object.assign({ aGl: 1.4 }, fl))); v[v.length - 1].m = mtx(0.3, 1.98, -0.15, 0, Math.PI / 2, 0); // 깃발 별
      for (let j = 0; j < 3; j++) v.push(tri2([0.3, 1.66, 0.32 - j * 0.31, 0.3, 1.66, 0.01 - j * 0.31, 0.3, 1.52, 0.165 - j * 0.31], GD, fl)); // 깃발 술
    }
    const PC = [0xff9ad0, 0xffffff, 0xffe07a, 0xffb0e0, 0xff7aa8, 0xfff0a0];
    for (let k = 0; k < 44; k++) v.push(tri2([-0.1, 0, 0, 0.1, 0, 0, 0, 0.16, 0], PC[k % 6], { aPt: k + 1, aGl: 0.6 }), tri2([-0.1, 0, 0, 0, -0.14, 0, 0.1, 0, 0], PC[(k + 2) % 6], { aPt: k + 1, aGl: 0.6 })); // 꽃가루
    for (let k = 0; k < 8; k++) v.push(star(0, 0, 0, 0.16, [0xfff07a, 0xffffff][k % 2], { aBs: k + 1, aGl: 2.2 })); // 깃발 끝 반짝
    const vm = withU(animLambert('victory', `uniform float uWs; attribute float aGl, aSd, aK, aLg, aFg, aPt, aBs; varying float vGl;
      vec3 mP(float th){ return vec3(6.0 + cos(th) * 2.6, 0.0, sin(th) * 4.8); }`, 'vGl = aGl;', `
        if (aSd > 0.5) { float k = aK - 1.0, th = uTime * 0.36 + k * 0.62, T = uTime * 7.0 + k * 0.9, st = sin(T);
          transformed *= 1.0 - step(0.5, abs(aSd - 1.0 - uWs));
          if (aLg != 0.0) { float a = st * 0.55 * aLg; vec2 q = transformed.yz - vec2(0.42, 0.0); transformed.yz = vec2(0.42, 0.0) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          if (aFg > 0.5) { float d = max(0.0, 0.32 - transformed.z); transformed.x += sin(uTime * 8.0 + transformed.z * 5.0 + k) * 0.09 * d; transformed.y -= d * 0.05; }
          transformed.y += abs(st) * 0.06;
          vec3 p = mP(th), dd = vec3(-sin(th) * 2.6, 0.0, cos(th) * 4.8); float yw = atan(dd.x, dd.z), c = cos(yw), s = sin(yw);
          transformed = vec3(transformed.x * c + transformed.z * s, transformed.y, -transformed.x * s + transformed.z * c) + p; }
        if (aPt > 0.5) { float k = aPt, s2 = fract(uTime * 0.16 + k * 0.0227), an = k * 2.399 + uTime * 0.25, rr = 1.0 + fract(k * 0.61) * 4.4;
          float sp = uTime * (1.5 + fract(k * 0.3) * 2.0) + k; transformed.xy = vec2(transformed.x * cos(sp) - transformed.y * sin(sp), transformed.x * sin(sp) + transformed.y * cos(sp));
          transformed.yz = vec2(transformed.y * cos(sp * 0.7) - transformed.z * sin(sp * 0.7), transformed.y * sin(sp * 0.7) + transformed.z * cos(sp * 0.7));
          transformed *= (1.0 - smoothstep(0.85, 1.0, s2)) * 1.5; transformed += vec3(6.0 + cos(an) * rr * 0.7 + sin(s2 * 8.0 + k) * 0.4, 5.0 - s2 * 5.0, sin(an) * rr); }
        if (aBs > 0.5) { float k = aBs - 1.0, th = uTime * 0.36 + mod(k, 6.0) * 0.62, s2 = fract(uTime * 0.6 + k * 0.37); vec3 p = mP(th); transformed *= (1.0 - s2) * 1.2;
          transformed += p + vec3(sin(k * 2.1 + s2 * 5.0) * 0.5, 2.5 + s2 * 1.2, cos(k * 1.7 + s2 * 5.0) * 0.5); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.14 + min(vGl, 2.2) * 0.3);'], THREE.DoubleSide), { uWs });
    vic = new THREE.Mesh(merge(v, ['aGl', 'aSd', 'aK', 'aLg', 'aFg', 'aPt', 'aBs']), vm); vic.frustumCulled = false; vic.visible = false; scene.add(vic);

    // ---------- 🪁🐰🐰 토끼 형제 연날리기 (토끼는 땅 0 앞쪽, 연은 뒤쪽 높이, 나를 보는 쪽 +z) ----------
    const q = [], KP = [[-2.6, 8.6, -4.2], [2.8, 10.2, -5.0]], HD = [[-0.68, 0.62, 0.32], [1.12, 0.62, 0.32]], KC = [[0xff5a8a, 0xffe03a], [0x3aa0ff, 0x7ae07a]];
    [[-0.9, 0x5ab0ff, 0xffd23a], [0.9, 0xff6aa8, 0x7ae0c8]].forEach(([x, sc, hc], i) => { const A = { aBn: i + 1 }, pr = scaleM(buddy('bunny', A), 0.78);
      pr.push(bx(0.42, 0.08, 0.32, 0, 0.36, 0.03, sc, A), bx(0.1, 0.22, 0.04, 0.12, 0.26, 0.2, sc, A)); // 목도리
      if (i === 0) pr.push(cyl(0.16, 0.2, 0.14, 0, 0.92, 0, hc, A, 10), cyl(0.26, 0.26, 0.03, 0, 0.86, 0.06, hc, A, 12)); else pr.push(sph(0.08, -0.12, 0.92, 0.1, 1.4, 0.8, 0.6, hc, A, 6, 4), sph(0.08, 0.12, 0.92, 0.1, 1.4, 0.8, 0.6, hc, A, 6, 4)); // 형은 모자, 동생은 리본
      pr.push(sph(0.08, 0.24, 0.58, 0.28, 1, 1, 1, 0xfff4f4, A, 5, 4), cyl(0.07, 0.07, 0.14, 0.24, 0.52, 0.32, 0xc8904a, A, 8)); // 실패
      q.push(...place(pr, mtx(x, 0, 0))); });
    q.push(sph(0.9, 0, 0.02, 0.1, 2.4, 0.06, 1.2, 0x7ad04a, null, 10, 3)); // 풀 둔덕
    for (let i = 0; i < 2; i++) { const A = { aKt: i + 1 }, [c0, c1] = KC[i];
      q.push(tri2([0, 0.85, 0, -0.6, 0, 0, 0, 0, 0], c0, A), tri2([0, 0.85, 0, 0, 0, 0, 0.6, 0, 0], c1, A), tri2([-0.6, 0, 0, 0, -1.1, 0, 0, 0, 0], c1, A), tri2([0, 0, 0, 0, -1.1, 0, 0.6, 0, 0], c0, A)); // 마름모 연
      q.push(bx(0.04, 1.95, 0.04, 0, -0.12, 0.02, 0x8a5a3a, A), bx(1.2, 0.04, 0.04, 0, 0, 0.02, 0x8a5a3a, A));
      for (const s of [-1, 1]) q.push(sph(0.07, s * 0.16, 0.2, 0.03, 1, 1, 0.3, BK, A, 5, 3), sph(0.06, s * 0.27, 0.05, 0.03, 1, 0.6, 0.3, PK, A, 5, 3)); q.push(bx(0.14, 0.04, 0.03, 0, 0.0, 0.03, 0xc83a3a, A)); // 웃는 얼굴
      for (let j = 0; j < 7; j++) { const B = { aKt: i + 1, aTl: j + 1 }; q.push(tri2([0, 0, 0, -0.22, 0.12, 0, -0.22, -0.12, 0], RB[j], B), tri2([0, 0, 0, 0.22, -0.12, 0, 0.22, 0.12, 0], RB[j], B)); } // 꼬리 리본 일곱 색
      for (let j = 0; j < 22; j++) q.push({ g: new THREE.BoxGeometry(0.025, 0.025, 0.025), m: mtx(0, 0, 0), c: 0xf4f4f4, a: { aKt: i + 1, aSg: (j + 0.5) / 22 } }); // 연줄
    }
    const KPs = KP.map(p => `vec3(${p.map(n => n.toFixed(2)).join(',')})`), HDs = HD.map(p => `vec3(${p.map(n => n.toFixed(2)).join(',')})`);
    const qm = animLambert('kitebunny', `attribute float aBn, aKt, aTl, aSg; varying float vGl;
      vec3 kP(float i){ vec3 b = i < 0.5 ? ${KPs[0]} : ${KPs[1]}; return b + vec3(sin(uTime * 0.7 + i * 2.0) * 1.3, sin(uTime * 1.1 + i * 3.0) * 0.6, cos(uTime * 0.5 + i) * 0.4); }
      vec3 hP(float i){ return (i < 0.5 ? ${HDs[0]} : ${HDs[1]}) + vec3(0.0, abs(sin(uTime * 3.0 + i * 1.7)) * 0.06, 0.0); }`, 'vGl = 0.0;', `
        if (aBn > 0.5) { float i = aBn - 1.0; transformed.y += abs(sin(uTime * 3.0 + i * 1.7)) * 0.06; if (transformed.y > 0.85) transformed.x += sin(uTime * 2.0 + i) * 0.05 * (transformed.y - 0.85); }
        if (aKt > 0.5) { float i = aKt - 1.0; vec3 kp = kP(i);
          if (aSg > 0.0) { vec3 h = hP(i), e = kp + vec3(0.0, -0.6, 0.0); transformed += mix(h, e, aSg) - vec3(0.0, sin(aSg * 3.1416) * 0.9, 0.0) + vec3(sin(aSg * 9.0 + uTime * 2.0) * 0.05 * aSg, 0.0, 0.0); }
          else { if (aTl > 0.5) { float j = aTl, w = sin(uTime * 3.2 - j * 0.8 + i), sw = sin(uTime * 2.0 - j * 0.6); transformed.xy = vec2(transformed.x * cos(w * 0.6) - transformed.y * sin(w * 0.6), transformed.x * sin(w * 0.6) + transformed.y * cos(w * 0.6));
              transformed += vec3(w * 0.3 * j / 7.0 + sw * 0.1 * j, -1.1 - j * 0.42, sin(uTime * 2.5 - j) * 0.1 * j / 7.0); }
            float tl = sin(uTime * 0.9 + i * 2.0) * 0.28; transformed.xy = vec2(transformed.x * cos(tl) - transformed.y * sin(tl), transformed.x * sin(tl) + transformed.y * cos(tl));
            transformed.yz = vec2(transformed.y * cos(-0.35) - transformed.z * sin(-0.35), transformed.y * sin(-0.35) + transformed.z * cos(-0.35));
            transformed = transformed * 1.4 + kp; } }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * 0.12;'], THREE.DoubleSide);
    kite = new THREE.Mesh(merge(q, ['aBn', 'aKt', 'aTl', 'aSg']), qm); kite.frustumCulled = false; kite.visible = false; scene.add(kite);
    sKite = G.Treetop.add(44, 857, 1, 3, 8, kite); sKite.away = 5;
  };

  // 비 행렬 자리: 내 앞 6~10칸, 동그라미 둘레가 풀밭이고 높이가 같아야 해요
  function findRainSpot(me) {
    const a0 = me.yaw || 0;
    for (const strict of [true, false]) for (const d of [7, 9, 6, 11, 14, 17]) for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.3, -2.3, 3.1]) {
      const a = a0 + da, x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d, y = K.grassAt(x, z); if (y < 0) continue; let ok = true;
      const fg = G.Parade && G.Parade._m().fg; if (strict && fg && fg.on && Math.hypot(fg.x - x, fg.z - z) < 7) continue; // 우산 개구리 행렬과 겹치지 않게
      if (strict && G.Treetop._m().sets.some(q => q.spot && Math.hypot(q.spot.x - x, q.spot.z - z) < 5)) continue; // 풀밭 장식(천문대·캠핑장…)과도
      if (strict && [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near].some(f => f && f(x, z, 4))) continue;
      for (let k = 0; k < 8 && ok; k++) { const t = k / 8 * 6.2832; for (const rr of [1.5, 2.9]) { const yy = K.grassAt(x + Math.cos(t) * rr, z + Math.sin(t) * rr); if (yy < 0 || Math.abs(yy - y) > 0) { ok = false; break; } } }
      if (ok) { rp.on = true; rp.x = x; rp.y = y; rp.z = z; rainy.position.set(x, y, z); rainy.rotation.y = 0; return; }
    }
    rp.on = false;
  }
  function castleTop(w) { for (let i = 0; i < 2; i++) { const x0 = Math.floor(i ? w.SX - 21 : 21), zc = Math.floor(w.SZ / 2); let h = 0; for (let dx = 2; dx <= 10; dx++) for (let dz = -5; dz <= 5; dz++) h = Math.max(h, w.topSolid(i ? x0 - dx : x0 + dx, zc + dz)); top[i] = h + 1; } }

  M.update = function (dt, o) {
    if (!rainy) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; rp.on = false; rainT = 0; topT = 0; }
    // ☔ 잎사귀 우산 행렬 + 오리 우체부 (왕국·창조 비 올 때)
    const rOn = peace && walk && rain;
    if (rOn) { rainT -= dt; if (rainT <= 0) { rainT = 2; if (!rp.on || Math.hypot(rp.x - me.x, rp.z - me.z) > 40 || K.grassAt(rp.x, rp.z) !== rp.y) findRainSpot(me); } }
    else { rp.on = false; rainT = 0; }
    rainy.visible = rOn && rp.on && K.inView(o, rp.x, rp.y + 1, rp.z, 5);
    if (rainy.visible) rainy.material.color.setScalar(Math.max(0.6, lit));
    // ✨ 캠핑장 위 별자리 (왕국·창조 밤)
    const cs = G.Eve && G.Eve._m().sCamp && G.Eve._m().sCamp.spot;
    const sOn = peace && walk && o.night > 0.35 && !rain && !!cs && Math.hypot(cs.x - me.x, cs.z - me.z) < 80;
    if (sOn) { const sx = cs.x, sy = cs.y + 26, sz = cs.z; sky.visible = K.inView(o, sx, sy, sz, 22);
      if (sky.visible) { sky.position.set(sx, sy, sz); sky.rotation.y = Math.atan2(me.x - sx, me.z - sz); sky.scale.setScalar(1.5); } }
    else sky.visible = false;
    // 🪁 토끼 형제 연날리기 (왕국·창조 맑은 낮)
    const sp = sKite.spot;
    kite.visible = peace && walk && !rain && o.night < 0.5 && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 50 && K.inView(o, sp.x, sp.y + 5, sp.z, 10);
    if (kite.visible) kite.material.color.setScalar(Math.max(0.6, lit));
    // 🚩 개선 행진 (전쟁 이긴 편)
    const war = !peace && G.War && G.War.on;
    if (!war) { vic.visible = false; return; }
    const S = G.War.S(); let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i;
    if (ws < 0) { vic.visible = false; topT = 0; return; }
    topT -= dt; if (topT <= 0) { topT = 3; castleTop(w); }
    const vx = ws ? w.SX - 21 : 21, vz = w.SZ / 2 + 0.5, cx = vx + (ws ? -7 : 7);
    vic.visible = walk && K.inView(o, cx, top[ws] + 1.5, vz, 8);
    if (vic.visible) { uWs.value = ws; vic.position.set(vx, top[ws], vz); vic.rotation.y = ws ? Math.PI : 0; vic.scale.setScalar(1.2); vic.material.color.setScalar(Math.max(0.65, lit)); }
  };
  M._m = () => ({ rainy, sky, vic, kite, sKite, rp, top });
})(window.G);
