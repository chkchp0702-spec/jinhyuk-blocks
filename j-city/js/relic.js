// J-City — 12/27 (2) 창조 세상 바깥 풍경 장식 다섯 가지
//   · 🗿 돌 얼굴 유적이 눈을 뜨고 나를 졸졸 따라 보다가 깜빡 · 가끔 찡긋 윙크(볼이 발그레, 반짝 별, 씩 웃는 입 — 가까이 가면 더 자주)
//   · 🌋 꼬마 화산 꼭대기에서 무지개 연기가 퐁퐁 · 용암 대신 말랑 젤리 방울이 톡 튀어나와 비탈에 말랑 착지 · 10초마다 "퐁!" 무지개 고리
//   · ⛵ 난파선 뒤 갑판의 꼬마 해적 게 셋(해적 모자·안대, 보물 상자 둘레를 옆으로 종종, 집게 딸깍) · 열렸다 닫히는 보물 상자에서 금화가 퐁퐁 · 돛대 위 해골 깃발 펄럭
//   · 🔥 사막 오아시스 옆 밤 별빛 모닥불(별빛 불꽃·별 불티, 엎드려 쉬는 낙타 둘, 여우 할아버지가 별·달·무지개 이야기 풍선, 미어캣 손님 둘 — 창조 세상 밤)
//   · 🪷 호수 나라 연꽃 배 개구리 가족(아빠 개구리가 노를 젓고 엄마·아기 둘이 둥실, 뒤로 물결 고리, 밤엔 꽃 등불)
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만 그려요, 땅·유적 블록은 읽기만).
// 그리기 호출: 얼굴 1 · 화산 1 · 난파선 1 · 모닥불 1(밤) · 연꽃 배 1 (모두 창조 세상, 가까울 때만 · 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const RL = G.Relic = {};
  let K, face, volc, ship, fire, lotus, key = '', faceT = 0, volT = 0, shipT = 0, fireT = 0, lotT = 0, wkNext = 6, wkStart = -99, boomNext = 4;
  const fc = { on: false, x: 0, y: 0, z: 0 }, vc = { on: false, x: 0, y: 0, z: 0 }, sp = { on: false, x: 0, y: 0, z: 0, mx: 0, mz: 0 }, cf = { on: false, x: 0, y: 0, z: 0, ox: 0, oz: 0 }, lb = { on: false, x: 0, z: 0 };
  const uLook = { value: new THREE.Vector2() }, uWk = { value: 99 }, uWs = { value: 1 }, uBoom = { value: 99 }, uMast = { value: new THREE.Vector3(-6, 8, 0) };
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];

  RL.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, buddy, place, scaleM } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });

    // ---------- 🗿 돌 얼굴 눈 (얼굴 앞면 가운데 바닥이 0, +z 가 얼굴 앞, 눈 블록 가운데는 x ±2 · y 6.5) ----------
    const f = [];
    for (const s of [-1, 1]) {
      f.push(sph(0.6, s * 2, 6.5, 0.1, 1, 1, 0.38, 0xfaf8f0, { aGl: 0.35 }, 14, 10)); // 흰자
      f.push(sph(0.3, s * 2, 6.5, 0.27, 1, 1, 0.4, 0x2a2030, { aPu: s }, 12, 8), sph(0.085, s * 2 + 0.1, 6.62, 0.39, 1, 1, 0.5, WH, { aPu: s, aGl: 2 }, 6, 4)); // 눈동자 + 반짝
      f.push(sph(0.7, s * 2, 6.5, 0.16, 1, 1, 0.58, 0x8c8c8e, { aLd: s }, 14, 8)); // 눈꺼풀(돌 색)
      f.push(bx(1.3, 0.2, 0.3, s * 2, 7.45, 0.22, 0x5a7a3a, { aBr: s }, 0, 0, -s * 0.12)); // 이끼 눈썹
      f.push(sph(0.42, s * 2.45, 5.2, 0.12, 1.2, 0.75, 0.3, 0xff8aa8, { aCh: s, aGl: 0.6 }, 10, 6)); // 발그레 볼
    }
    f.push({ g: new THREE.TorusGeometry(1.25, 0.13, 6, 20, Math.PI), m: mtx(0, 2.75, 0.18, 0, 0, Math.PI), c: 0xd8506a, a: { aSm: 1, aGl: 0.4 } }); // 씩 웃는 입
    for (let j = 0; j < 7; j++) f.push(cone(0.13, 0.34, 0, 0, 0, [0xfff07a, 0xffffff, 0xff9ad0, 0x9af0ff][j % 4], { aSt: j + 1, aGl: 2.4 }, 0, 0, 0, 4)); // 윙크 반짝 별
    const fm = withU(animLambert('stoneface', `uniform vec2 uLook; uniform float uWk, uWs; attribute float aGl, aPu, aLd, aBr, aCh, aSm, aSt; varying float vGl; ${ROT}`, 'vGl = aGl;', `
        float e = smoothstep(0.0, 0.12, uWk) * (1.0 - smoothstep(1.0, 1.25, uWk));
        float bp = fract(uTime / 4.3), bl = 1.0 - smoothstep(0.0, 0.03, abs(bp - 0.04));
        if (aLd != 0.0) { float c = max(max(bl, e * step(0.5, aLd * uWs)), 0.04); vec3 ec = vec3(2.0 * aLd, 6.5, 0.0), q = transformed - ec; q.y = 0.7 - (0.7 - q.y) * c; transformed = ec + q; }
        if (aPu != 0.0) transformed.xy += uLook * 0.26;
        if (aBr != 0.0) { transformed.y += e * (0.22 + 0.1 * step(0.5, aBr * uWs)) + bl * -0.06; }
        if (aCh != 0.0) { vec3 cc = vec3(2.45 * aCh, 5.2, 0.12); transformed = cc + (transformed - cc) * e * (1.0 + 0.08 * sin(uTime * 6.0)); }
        if (aSm > 0.5) { vec3 cc = vec3(0.0, 2.75, 0.18); transformed = cc + (transformed - cc) * vec3(1.0, e, 1.0) * step(0.01, e); }
        if (aSt > 0.5) { float ag = clamp(uWk / 1.2, 0.0, 1.0), an = aSt * 0.898 + ag * 1.2; transformed.xy = rot(transformed.xy, uTime * 4.0 + aSt); transformed *= (1.0 - ag) * 1.6 * step(uWk, 1.2);
          transformed += vec3(2.0 * uWs + cos(an) * (0.8 + ag * 2.2), 6.6 + sin(an) * (0.8 + ag * 2.2), 0.6); }`, GLOW, THREE.DoubleSide), { uLook, uWk, uWs });
    face = new THREE.Mesh(merge(f, ['aGl', 'aPu', 'aLd', 'aBr', 'aCh', 'aSm', 'aSt']), fm); face.frustumCulled = false; face.visible = false; scene.add(face);

    // ---------- 🌋 화산 무지개 연기 + 젤리 방울 (분화구 용암 윗면 가운데가 0) ----------
    const v = [];
    for (let j = 0; j < 14; j++) v.push(sph(0.9, 0, 0, 0, 1, 0.85, 1, RB[j % 7], { aPf: j + 1, aGl: 0.9 }, 9, 6)); // 무지개 연기 몽글
    const JC = [0xff5a8a, 0x5ad0ff, 0xffd23a, 0x8aff7a, 0xc87aff, 0xff9a3a];
    for (let j = 1; j <= 10; j++) { const c = JC[j % 6], A = { aJl: j, aGl: 0.7 };
      v.push(sph(0.48, 0, 0, 0, 1, 0.9, 1, c, A, 10, 7), sph(0.13, 0.18, 0.22, 0.18, 1, 0.8, 1, WH, { aJl: j, aGl: 2 }, 5, 4)); // 젤리 몸 · 반짝
      for (const s of [-1, 1]) v.push(sph(0.06, 0.4, 0.06, s * 0.15, 0.6, 1.2, 1, BK, { aJl: j }, 4, 3)); // 눈
      v.push(sph(0.05, 0.43, -0.1, 0, 0.5, 0.6, 1.6, 0xd8406a, { aJl: j }, 4, 3)); } // 웃는 입
    for (let j = 0; j < 2; j++) v.push({ g: new THREE.TorusGeometry(2.0 + j * 0.45, 0.2, 4, 26), m: mtx(0, 0.6, 0, Math.PI / 2, 0, 0), c: j ? 0x7ae8ff : 0xff8ad0, a: { aRg: j + 1, aGl: 1.6 } }); // "퐁!" 고리
    for (let j = 0; j < 7; j++) v.push(sph(0.35, 0, 0, 0, 1, 1, 1, [0xff7aa8, 0xffa84a, 0xffe05a][j % 3], { aBb: j + 1, aGl: 1.2 }, 7, 5)); // 젤리 용암 방울 보글
    for (let j = 0; j < 10; j++) v.push(cone(0.16, 0.4, 0, 0, 0, [0xffffff, 0xfff07a, 0xbff4ff][j % 3], { aSp: j + 1, aGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    const vm = withU(animLambert('jellyvolcano', `uniform float uBoom; attribute float aGl, aPf, aJl, aRg, aBb, aSp; varying float vGl; ${ROT}`, 'vGl = aGl;', `
        float bo = 1.0 - smoothstep(0.0, 1.6, uBoom);
        if (aPf > 0.5) { float ph = fract(uTime * 0.1 + aPf / 14.0), an = aPf * 2.4 + uTime * 0.3, r = 0.6 + ph * 2.2;
          transformed *= (0.9 + ph * 3.4) * smoothstep(0.0, 0.08, ph) * (1.0 - smoothstep(0.82, 1.0, ph)) * (1.0 + bo * 0.5);
          transformed += vec3(cos(an) * r + ph * ph * 6.0, 1.2 + ph * 17.0 + sin(uTime + aPf) * 0.3, sin(an) * r); }
        if (aJl > 0.5) { float cy = uTime / 4.6 + aJl * 0.137, ph = fract(cy), an = aJl * 0.628 + floor(cy) * 1.9, R = 7.6 + mod(aJl, 3.0) * 1.1, yl = 7.4 - 0.52 * R;
          float t = clamp(ph / 0.5, 0.0, 1.0); vec2 dd = vec2(cos(an), sin(an));
          vec3 p = mix(vec3(0.0, 0.4, 0.0), vec3(dd.x * R, yl, dd.y * R), t) + vec3(0.0, sin(t * 3.1416) * (6.5 + mod(aJl, 2.0) * 1.5), 0.0);
          float land = step(0.5, ph), lt = max(0.0, ph - 0.5), sq = land * sin(lt * 26.0) * exp(-lt * 7.0) * 0.45;
          p += vec3(dd.x, 0.0, dd.y) * lt * 2.2 + vec3(0.0, -lt * 1.1, 0.0);
          transformed.xz = rot(transformed.xz, (1.0 - land) * uTime * 5.0 + land * (-an + 3.1416));
          transformed.y *= 1.0 - sq; transformed.xz *= 1.0 + sq * 0.6; transformed.y += 0.45 * (1.0 - sq) - 0.45;
          transformed *= 1.4 * smoothstep(0.0, 0.05, ph) * (1.0 - smoothstep(0.85, 1.0, ph));
          transformed += p + vec3(0.0, 0.45, 0.0); }
        if (aRg > 0.5) { float ag = clamp(uBoom / (1.3 + aRg * 0.25), 0.0, 1.0); transformed.xz *= 0.4 + ag * 3.2; transformed.y += ag * 2.0 + aRg * 0.4; transformed *= step(uBoom, 1.3 + aRg * 0.25); vGl *= 1.0 - ag; }
        if (aBb > 0.5) { float ph = fract(uTime * 0.45 + aBb * 0.143), an = aBb * 2.3 + floor(uTime * 0.45 + aBb * 0.143) * 2.1, r = 1.0 + mod(aBb * 1.7, 2.8);
          transformed *= smoothstep(0.0, 0.85, ph) * (1.0 - step(0.9, ph)) * (1.0 + 0.1 * sin(uTime * 9.0));
          transformed += vec3(cos(an) * r, 0.1 + ph * 0.25, sin(an) * r); }
        if (aSp > 0.5) { float ph = fract(uTime * 0.22 + aSp * 0.1), an = aSp * 0.63 + uTime * 0.4, r = 1.8 + ph * 3.5;
          transformed.xy = rot(transformed.xy, uTime * 3.0 + aSp); transformed *= sin(ph * 3.1416) * (1.0 + bo);
          transformed += vec3(cos(an) * r + ph * ph * 4.0, 2.0 + ph * 12.0, sin(an) * r); }`, GLOW, THREE.DoubleSide), { uBoom });
    volc = new THREE.Mesh(merge(v, ['aGl', 'aPf', 'aJl', 'aRg', 'aBb', 'aSp']), vm); volc.frustumCulled = false; volc.visible = false; scene.add(volc);

    // ---------- ⛵ 난파선 해적 게 + 보물 상자 + 해골 깃발 (뒤 갑판 윗면 가운데가 0, 돛대 꼭대기는 uMast) ----------
    const s = [], CRB = [0xff5a3a, 0xff7a4a, 0xe8483a];
    s.push(bx(0.9, 0.46, 0.6, 0, 0.23, 0, 0x8a5428), bx(0.94, 0.08, 0.64, 0, 0.08, 0, GD), bx(0.94, 0.08, 0.64, 0, 0.4, 0, GD), bx(0.1, 0.48, 0.64, -0.3, 0.24, 0, GD), bx(0.1, 0.48, 0.64, 0.3, 0.24, 0, GD), bx(0.14, 0.16, 0.04, 0, 0.3, 0.32, 0xffe07a)); // 상자 · 금 띠 · 자물쇠
    for (let j = 0; j < 9; j++) s.push(sph(0.13, -0.32 + (j % 3) * 0.32, 0.47 + (j % 2) * 0.05, -0.18 + Math.floor(j / 3) * 0.18, 1, 0.5, 1, j === 4 ? 0xff3a8a : j === 7 ? 0x3ad0ff : GD, { aGl: j === 4 || j === 7 ? 1.6 : 0.8 }, 7, 4)); // 금화 더미 · 보석
    s.push({ g: new THREE.CylinderGeometry(0.3, 0.3, 0.92, 10, 1, false, 0, Math.PI), m: mtx(0, 0.46, 0, 0, 0, Math.PI / 2), c: 0x9a6430, a: { aLd: 1 } }, bx(0.94, 0.06, 0.06, 0, 0.46, 0.0, GD, { aLd: 1 })); // 뚜껑(반달) · 금 테
    for (let j = 1; j <= 8; j++) s.push({ g: new THREE.CylinderGeometry(0.1, 0.1, 0.03, 10), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: GD, a: { aCn: j, aGl: 1.4 } }); // 퐁퐁 금화
    for (let j = 1; j <= 8; j++) s.push(cone(0.06, 0.16, 0, 0, 0, [0xffffff, 0xfff07a][j % 2], { aSp: j, aGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    for (let k = 1; k <= 3; k++) { const A = { aCb: k }, c = CRB[k - 1];
      s.push(sph(0.2, 0, 0.16, 0, 1, 0.55, 1.35, c, A, 10, 6), sph(0.12, 0.05, 0.12, 0, 1, 0.4, 1.1, 0xffb08a, A, 6, 4)); // 몸(옆으로 넓적) · 배
      for (const q of [-1, 1]) { s.push(beam([0.08, 0.2, q * 0.08], [0.16, 0.36, q * 0.09], 0.035, c, A), sph(0.055, 0.17, 0.38, q * 0.09, 1, 1, 1, WH, A, 6, 4)); // 눈 자루 · 눈
        if (!(k === 2 && q < 0)) s.push(sph(0.028, 0.215, 0.39, q * 0.09, 1, 1, 1, BK, A, 4, 3)); else s.push(bx(0.02, 0.1, 0.1, 0.22, 0.38, q * 0.09, BK, A), beam([0.2, 0.44, -0.02], [0.2, 0.32, -0.16], 0.015, BK, A)); // 눈동자 · (둘째는 안대)
        for (let l = 0; l < 3; l++) s.push(beam([-0.04 + l * 0.08, 0.12, q * 0.22], [-0.06 + l * 0.08, 0.0, q * 0.36], 0.035, c, { aCb: k, aLg: q * (l % 2 ? 1 : -1) })); // 다리 셋씩
        s.push(beam([0.08, 0.15, q * 0.22], [0.24, 0.2, q * 0.32], 0.05, c, { aCb: k, aCl: q }), sph(0.09, 0.3, 0.22, q * 0.34, 1.2, 0.8, 1, c, { aCb: k, aCl: q }, 7, 5), cone(0.05, 0.14, 0.38, 0.26, q * 0.34, c, { aCb: k, aCl: q, aCj: 1 }, 0, 0, -1.5708, 4)); } // 집게 팔 · 집게 · 위 집게(딸깍)
      s.push(cyl(0.16, 0.18, 0.04, 0, 0.27, 0, 0x2a2a30, A, 10), cyl(0.09, 0.12, 0.12, 0, 0.34, 0, 0x2a2a30, A, 10), bx(0.02, 0.05, 0.05, 0.11, 0.35, 0, WH, A)); // 해적 모자 · 해골 표시
      if (k === 3) s.push(beam([-0.08, 0.38, 0.0], [-0.12, 0.62, 0.0], 0.015, 0x8a5428, A), bx(0.01, 0.12, 0.16, -0.12, 0.58, 0.08, 0x2a2a30, { aCb: k, aMf: 1 })); } // 대장 게는 꼬마 깃발
    s.push(cyl(0.05, 0.06, 2.6, 0, 1.3, 0, 0x7a4a22, { aMs: 1 }, 6)); // 돛대 위 깃대
    s.push(bx(0.03, 1.1, 1.7, 0, 1.95, 0.88, 0x1a1a22, { aMs: 1, aFl: 1 })); // 해골 깃발 (깃대에서 +z 쪽)
    for (const q of [-1, 1]) { const F = { aMs: 1, aFl: 1 };
      s.push(sph(0.24, q * 0.03, 2.1, 0.88, 0.35, 1, 1, WH, F, 8, 6), sph(0.06, q * 0.06, 2.12, 0.8, 0.5, 1, 1, BK, F, 4, 3), sph(0.06, q * 0.06, 2.12, 0.96, 0.5, 1, 1, BK, F, 4, 3), bx(0.04, 0.08, 0.2, q * 0.03, 1.92, 0.88, WH, F)); // 해골
      s.push(bx(0.04, 0.08, 0.9, q * 0.025, 1.65, 0.88, WH, F, 0.6, 0, 0), bx(0.04, 0.08, 0.9, q * 0.025, 1.65, 0.88, WH, F, -0.6, 0, 0)); } // 뼈 X
    const smt = withU(animLambert('pirateship', `uniform vec3 uMast; attribute float aGl, aLd, aCn, aSp, aCb, aLg, aCl, aCj, aMf, aMs, aFl; varying float vGl; ${ROT} ${HEAD}`, 'vGl = aGl;', `
        float lid = 0.15 + 1.45 * smoothstep(0.0, 0.15, fract(uTime / 7.0)) * (1.0 - smoothstep(0.75, 0.9, fract(uTime / 7.0)));
        if (aLd > 0.5) { vec2 q = rot(vec2(transformed.z + 0.3, transformed.y - 0.46), lid); transformed.z = q.x - 0.3; transformed.y = q.y + 0.46; }
        if (aCn > 0.5) { float op = smoothstep(0.6, 1.5, lid), ph = fract(uTime * 0.55 + aCn * 0.125), an = aCn * 0.785;
          transformed.yz = rot(transformed.yz, uTime * 7.0 + aCn); transformed *= op * step(ph, 0.96);
          transformed += vec3(cos(an) * ph * 0.7, 0.5 + sin(ph * 3.1416) * 1.3, sin(an) * ph * 0.5); }
        if (aSp > 0.5) { float ph = fract(uTime * 0.4 + aSp * 0.125), an = aSp * 0.785 + uTime * 0.6; transformed.xy = rot(transformed.xy, uTime * 3.0 + aSp); transformed *= sin(ph * 3.1416) * (0.6 + smoothstep(0.6, 1.5, lid));
          transformed += vec3(cos(an) * 0.6, 0.6 + ph * 1.6, sin(an) * 0.45); }
        if (aCb > 0.5) { float ph = uTime * 0.32 + aCb * 2.094, R = 1.12; float st = sin(uTime * 15.0 + aCb * 2.0);
          if (aLg != 0.0) transformed.y += max(0.0, st * aLg) * 0.05;
          if (aCl != 0.0) { float up = smoothstep(0.7, 0.85, fract(uTime / 6.0 + aCb * 0.31)) * (1.0 - smoothstep(0.95, 1.0, fract(uTime / 6.0 + aCb * 0.31)));
            vec2 q = rot(vec2(transformed.x - 0.08, transformed.y - 0.15), up * 1.2 + 0.2 * sin(uTime * 8.0 + aCl)); transformed.x = q.x + 0.08; transformed.y = q.y + 0.15;
            if (aCj > 0.5) transformed.y += abs(sin(uTime * 7.0 + aCb)) * 0.06; }
          if (aMf > 0.5) transformed.x += sin(uTime * 9.0 + transformed.z * 20.0) * 0.03;
          transformed.y += abs(st) * 0.02;
          transformed = head(transformed * 1.25, vec2(cos(ph), sin(ph))) + vec3(cos(ph) * R, 0.0, sin(ph) * R); }
        if (aMs > 0.5) { if (aFl > 0.5) { float k = transformed.z; transformed.x += sin(uTime * 5.0 - k * 3.0) * 0.18 * k; transformed.y -= k * k * 0.04; } transformed += uMast; }`, GLOW, THREE.DoubleSide), { uMast });
    ship = new THREE.Mesh(merge(s, ['aGl', 'aLd', 'aCn', 'aSp', 'aCb', 'aLg', 'aCl', 'aCj', 'aMf', 'aMs', 'aFl']), smt); ship.frustumCulled = false; ship.visible = false; scene.add(ship);

    // ---------- 🔥 사막 밤 별빛 모닥불 (모닥불 가운데 바닥이 0, +z 가 나를 보는 쪽) ----------
    const c = [];
    for (let j = 0; j < 9; j++) { const a = j * 0.698; c.push(sph(0.2, Math.cos(a) * 0.75, 0.1, Math.sin(a) * 0.75, 1.2, 0.7, 1, j % 2 ? 0xb8a890 : 0x9a9080, null, 6, 4)); } // 돌 둘레
    for (let j = 0; j < 3; j++) { const a = j * 1.047; c.push(beam([Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55], [-Math.cos(a) * 0.55, 0.12, -Math.sin(a) * 0.55], 0.12, 0x7a4a22)); } // 장작
    const FC = [0xffd23a, 0xffa83a, 0x7ad8ff, 0xc89aff, 0xfff07a, 0xff8ad0, 0x9affd8];
    for (let j = 1; j <= 7; j++) { const a = j * 0.9, r = j === 1 ? 0 : 0.22; c.push(cone(j === 1 ? 0.3 : 0.18, j === 1 ? 0.9 : 0.6, Math.cos(a) * r, 0, Math.sin(a) * r, FC[j - 1], { aFm: j, aGl: 2.6 }, 0, 0, 0, 5)); } // 별빛 불꽃
    c.push(cone(0.16, 0.24, 0, 1.25, 0, GD, { aSs: 1, aGl: 2.6 }, 0, 0, 0, 5), cone(0.16, 0.24, 0, 1.01, 0, GD, { aSs: 1, aGl: 2.6 }, Math.PI, 0, 0, 5)); // 불 위 빙글 별
    for (let j = 1; j <= 12; j++) c.push(cone(0.05, 0.13, 0, 0, 0, FC[j % 7], { aSk: j, aGl: 2.6 }, 0, 0, 0, 4)); // 별 불티
    const lyingCamel = (x, z, ry, k) => { const A = { aCm: k }, q = [], c0 = k === 1 ? 0xd8a868 : 0xe0b878;
      q.push(sph(0.5, 0, 0.42, 0, 1.4, 0.7, 0.8, c0, A, 10, 6), sph(0.24, 0.22, 0.78, 0, 1, 1.0, 0.95, c0, A, 8, 5), sph(0.24, -0.32, 0.78, 0, 1, 1.0, 0.95, c0, A, 8, 5)); // 엎드린 몸 · 쌍봉
      for (const s2 of [-1, 1]) for (const fx of [0.4, -0.4]) q.push(sph(0.14, fx, 0.1, s2 * 0.38, 1.6, 0.6, 0.8, c0, A, 6, 4)); // 접은 다리
      q.push(beam([0.6, 0.5, 0], [0.98, 1.0, 0], 0.2, c0, { aCm: k + 2 }), sph(0.18, 1.06, 1.1, 0, 1.4, 0.9, 0.9, c0, { aCm: k + 2 }, 8, 5), sph(0.1, 1.28, 1.05, 0, 1, 0.9, 1, 0xe8c898, { aCm: k + 2 }, 6, 4)); // 목 · 머리 · 주둥이
      for (const s2 of [-1, 1]) q.push(bx(0.08, 0.025, 0.04, 1.12, 1.18, s2 * 0.12, BK, { aCm: k + 2 }), sph(0.05, 0.98, 1.26, s2 * 0.11, 0.7, 1, 0.6, c0, { aCm: k + 2 }, 4, 3)); // 감은 눈(행복) · 귀
      q.push(bx(0.6, 0.05, 0.82, -0.05, 0.75, 0, k === 1 ? 0xe8403a : 0x3a8aff, A), bx(0.62, 0.035, 0.84, -0.05, 0.71, 0, GD, A)); // 무늬 담요
      return place(q, mtx(x, 0, z, 0, ry, 0)); };
    c.push(...lyingCamel(-2.5, 0.3, -0.25, 1), ...lyingCamel(2.5, 0.3, Math.PI + 0.25, 2));
    { const A = { aFx: 1 }, OR = 0xff8a3a; // 여우 할아버지 (통나무 위, +z 쪽을 봐요)
      c.push(beam([-0.6, 0.12, -1.9], [0.6, 0.12, -1.9], 0.26, 0x8a5a2a), cyl(0.13, 0.13, 0.02, 0.6, 0.12, -1.9, 0xc89a5a, null, 8));
      c.push(sph(0.24, 0, 0.6, -1.9, 0.95, 1.3, 0.85, OR, A, 9, 6), sph(0.15, 0, 0.55, -1.75, 0.9, 1.2, 0.6, WH, A, 7, 5)); // 몸 · 흰 배
      c.push(sph(0.2, 0, 1.0, -1.9, 1, 0.95, 1, OR, { aFx: 2 }, 9, 6), sph(0.1, 0, 0.95, -1.7, 0.9, 0.7, 1.3, WH, { aFx: 2 }, 6, 4), sph(0.035, 0, 0.98, -1.55, 1, 1, 1, BK, { aFx: 2 }, 4, 3)); // 머리 · 주둥이 · 코
      for (const q of [-1, 1]) c.push(cone(0.08, 0.2, q * 0.1, 1.22, -1.9, OR, { aFx: 2 }, 0, 0, 0, 4), sph(0.028, q * 0.08, 1.05, -1.73, 1, 1.2, 0.6, BK, { aFx: 2 }, 4, 3)); // 귀 · 눈
      c.push(bx(0.08, 0.025, 0.04, 0, 0.88, -1.66, 0x8a2a2a, { aFx: 3 })); // 이야기하는 입
      c.push(sph(0.22, 0, 1.17, -1.9, 1, 0.5, 1, WH, { aFx: 2 }, 8, 4), sph(0.05, 0, 1.2, -1.69, 1, 1, 1, 0xff3a6a, { aFx: 2, aGl: 1.4 }, 5, 4)); // 하얀 터번 · 보석
      c.push(sph(0.07, 0, 1.04, -1.74, 1.4, 0.6, 0.5, 0xeeeeee, { aFx: 2 }, 5, 3)); // 흰 수염(할아버지)
      c.push(beam([0.18, 0.78, -1.85], [0.38, 1.1, -1.7], 0.07, OR, { aFx: 4 }), sph(0.06, 0.38, 1.12, -1.7, 1, 1, 1, WH, { aFx: 4 }, 5, 4), beam([-0.18, 0.78, -1.85], [-0.26, 0.5, -1.75], 0.07, OR, A)); // 이야기 손짓 · 다른 팔
      c.push(sph(0.14, -0.2, 0.35, -2.25, 1, 1, 2.4, OR, { aFx: 5 }, 7, 5), sph(0.07, -0.25, 0.42, -2.55, 1, 1, 1.2, WH, { aFx: 5 }, 5, 4)); } // 복슬 꼬리
    // 이야기 풍선 (여우 머리 위)
    c.push(sph(0.5, 0, 0, 0, 1.2, 0.85, 0.3, WH, { aBl: 1, aGl: 1.3 }, 12, 8), sph(0.09, 0, 0, 0, 1, 1, 0.6, WH, { aBl: 2, aGl: 1.3 }, 5, 4), sph(0.06, 0, 0, 0, 1, 1, 0.6, WH, { aBl: 3, aGl: 1.3 }, 5, 4));
    c.push(cone(0.2, 0.26, 0, 0.11, 0, GD, { aIc: 1, aGl: 1.6 }, 0, 0, 0, 5), cone(0.2, 0.26, 0, -0.11, 0, GD, { aIc: 1, aGl: 1.6 }, Math.PI, 0, 0, 5)); // 별 그림
    c.push({ g: new THREE.TorusGeometry(0.2, 0.07, 5, 12, Math.PI * 1.25), m: mtx(0, 0, 0, 0, 0, 0.6), c: 0xffe86a, a: { aIc: 2, aGl: 1.6 } }); // 초승달 그림
    for (let j = 0; j < 3; j++) c.push({ g: new THREE.TorusGeometry(0.28 - j * 0.07, 0.035, 4, 14, Math.PI), m: mtx(0, -0.12, 0), c: [0xff4a4a, 0xffe03a, 0x3aa0ff][j], a: { aIc: 3, aGl: 1.6 } }); // 무지개 그림
    for (let k = 1; k <= 2; k++) { const x = k === 1 ? -1.1 : 1.1, z = 1.55, A = { aMk: k }; // 미어캣 손님 (불을 봐요, -z 쪽)
      c.push(sph(0.13, x, 0.28, z, 0.85, 1.5, 0.8, 0xd8b080, A, 7, 5), sph(0.1, x, 0.56, z - 0.02, 1, 1.05, 0.9, 0xd8b080, { aMk: k + 2 }, 7, 5), sph(0.035, x, 0.53, z - 0.11, 1, 0.8, 1, 0x5a3a2a, { aMk: k + 2 }, 4, 3));
      for (const q of [-1, 1]) c.push(sph(0.024, x + q * 0.045, 0.59, z - 0.085, 1, 1, 1, BK, { aMk: k + 2 }, 4, 3));
      c.push(cyl(0.16, 0.18, 0.03, x, 0.02, z, 0x7a5a3a, null, 8)); }
    const cm = withU(animLambert('starfire', `attribute float aGl, aFm, aSs, aSk, aCm, aFx, aBl, aIc, aMk; varying float vGl; ${ROT}`, 'vGl = aGl; if (aFm > 0.5) vGl += 0.5 * sin(uTime * 11.0 + aFm * 2.0);', `
        if (aFm > 0.5) { float f = 0.8 + 0.3 * sin(uTime * 9.0 + aFm * 1.7) + 0.15 * sin(uTime * 17.0 + aFm); transformed.y = (transformed.y + 0.3) * f; transformed.x += sin(uTime * 5.0 + aFm) * 0.05 * transformed.y; transformed.y += 0.12; }
        if (aSs > 0.5) { vec3 cc = vec3(0.0, 1.13, 0.0); vec3 q = transformed - cc; q.xz = rot(q.xz, uTime * 1.8); q *= 1.0 + 0.15 * sin(uTime * 4.0); transformed = cc + q + vec3(0.0, sin(uTime * 1.5) * 0.08, 0.0); }
        if (aSk > 0.5) { float ph = fract(uTime * 0.35 + aSk * 0.083), an = aSk * 0.52 + uTime * 1.1, r = 0.15 + ph * 0.7; transformed.xy = rot(transformed.xy, uTime * 4.0 + aSk); transformed *= (1.0 - ph) * 1.3; transformed += vec3(cos(an) * r, 0.6 + ph * 3.2, sin(an) * r); }
        if (aCm > 0.5) { float k = aCm > 2.5 ? aCm - 2.0 : aCm; transformed.y *= 1.0 + 0.03 * sin(uTime * 1.3 + k * 2.0); if (aCm > 2.5) transformed.y += sin(uTime * 0.7 + k * 1.9) * 0.05; }
        if (aFx > 0.5) {
          if (aFx > 1.5 && aFx < 3.5) { vec2 q = rot(vec2(transformed.x, transformed.y - 0.85), sin(uTime * 0.9) * 0.18); transformed.x = q.x; transformed.y = q.y + 0.85; }
          if (aFx > 2.5 && aFx < 3.5) transformed.y -= (abs(sin(uTime * 8.0)) * step(0.0, sin(uTime * 0.7))) * 0.035;
          if (aFx > 3.5 && aFx < 4.5) { vec2 q = rot(vec2(transformed.x - 0.18, transformed.y - 0.78), sin(uTime * 2.2) * 0.5 + 0.2); transformed.x = q.x + 0.18; transformed.y = q.y + 0.78; }
          if (aFx > 4.5) transformed.x += sin(uTime * 2.0) * 0.12 * (-(transformed.z + 2.0));
          transformed.y += abs(sin(uTime * 2.2)) * 0.02; }
        if (aBl > 0.5 || aIc > 0.5) { float sc = 1.0 + 0.05 * sin(uTime * 2.0);
          vec3 bc = aBl < 1.5 ? vec3(0.55, 2.15, -1.65) : aBl < 2.5 ? vec3(0.3, 1.6, -1.65) : vec3(0.2, 1.42, -1.65);
          if (aIc > 0.5) { float ic = mod(floor(uTime / 3.0), 3.0) + 1.0, ag = fract(uTime / 3.0); transformed.xy = rot(transformed.xy, aIc < 1.5 ? uTime * 1.5 : sin(uTime * 2.0) * 0.2);
            transformed *= step(abs(ic - aIc), 0.1) * smoothstep(0.0, 0.1, ag) * (1.0 - smoothstep(0.9, 1.0, ag)); bc = vec3(0.55, 2.15, -1.4); }
          transformed = transformed * sc + bc; }
        if (aMk > 0.5) { float k = aMk > 2.5 ? aMk - 2.0 : aMk, x = k < 1.5 ? -1.1 : 1.1; if (aMk > 2.5) { vec2 q = rot(vec2(transformed.x - x, transformed.y - 0.5), sin(uTime * 0.8 + k * 2.0) * 0.3); transformed.x = q.x + x; transformed.y = q.y + 0.5; } transformed.y += abs(sin(uTime * 1.1 + k)) * 0.02; }`, NGLOW, THREE.DoubleSide), {});
    fire = new THREE.Mesh(merge(c, ['aGl', 'aFm', 'aSs', 'aSk', 'aCm', 'aFx', 'aBl', 'aIc', 'aMk']), cm); fire.frustumCulled = false; fire.visible = false; scene.add(fire);

    // ---------- 🪷 호수 연꽃 배 개구리 가족 (호수 가운데 물 위가 0, 배는 반지름 2.3 으로 빙글, 배 앞은 +x) ----------
    const l = [], BT = { aBt: 1 };
    l.push(sph(1.15, 0, 0.0, 0, 1.15, 0.22, 0.95, 0x4ab84a, BT, 14, 6)); // 큰 연잎 바닥
    for (let j = 0; j < 10; j++) { const a = j * 0.628; l.push(sph(0.42, Math.cos(a) * 0.95, 0.22, Math.sin(a) * 0.82, 1.6, 0.5, 0.8, j % 2 ? 0xff8ab8 : 0xffa8cc, BT, 8, 5)); l[l.length - 1].m = mtx(Math.cos(a) * 0.95, 0.24, Math.sin(a) * 0.82, 0, -a, 0.45); } // 바깥 꽃잎
    for (let j = 0; j < 8; j++) { const a = j * 0.785 + 0.39; l.push({ g: (() => { const g = new THREE.SphereGeometry(0.3, 7, 5); g.scale(1.4, 0.55, 0.75); g.computeVertexNormals(); return g; })(), m: mtx(Math.cos(a) * 0.7, 0.42, Math.sin(a) * 0.6, 0, -a, 0.9), c: 0xffd0e4, a: BT }); } // 안쪽 꽃잎(위로)
    l.push(cyl(0.62, 0.66, 0.16, 0, 0.32, 0, 0xffe05a, BT, 14)); // 노란 꽃술 마루
    const fr = (x, z, s, k) => place(scaleM(buddy('frog', { aBt: 1, aFr: k }), s), mtx(x, 0.4, z, 0, Math.PI / 2, 0));
    l.push(...fr(-0.05, 0, 0.62, 1), ...fr(-0.62, 0.0, 0.5, 2), ...fr(0.5, -0.24, 0.36, 3), ...fr(0.5, 0.24, 0.36, 4)); // 아빠 · 엄마 · 아기 둘
    l.push(cyl(0.3, 0.32, 0.04, -0.05, 1.02, 0, 0xf0d070, { aBt: 1, aFr: 1 }, 12), cyl(0.15, 0.17, 0.14, -0.05, 1.1, 0, 0xf0d070, { aBt: 1, aFr: 1 }, 12), cyl(0.155, 0.155, 0.04, -0.05, 1.07, 0, 0xe8403a, { aBt: 1, aFr: 1 }, 12)); // 아빠 밀짚모자
    for (let j = 0; j < 5; j++) { const a = j * 1.2566; l.push(sph(0.06, -0.62 + Math.cos(a) * 0.07, 0.95, 0.12 + Math.sin(a) * 0.07, 1, 0.6, 1, 0xff7ab8, { aBt: 1, aFr: 2 }, 5, 3)); } l.push(sph(0.04, -0.62, 0.97, 0.12, 1, 1, 1, 0xffe05a, { aBt: 1, aFr: 2 }, 4, 3)); // 엄마 머리 꽃
    for (const q of [-1, 1]) l.push(beam([-0.02, 0.62, q * 0.2], [0.05, 0.05, q * 1.05], 0.05, 0x9a6a3a, { aBt: 1, aOr: q }), bx(0.22, 0.03, 0.12, 0.05, 0.05, q * 1.05, 0xb88a4a, { aBt: 1, aOr: q }, 0, 0, 0)); // 노 · 노 끝
    l.push(beam([-1.0, 0.3, 0], [-1.05, 1.5, 0], 0.03, 0x4a8a3a, BT), sph(0.14, -1.05, 1.42, 0, 1, 1.2, 1, 0xffd0a0, { aBt: 1, aLt: 1, aGl: 1.4 }, 8, 6), cyl(0.1, 0.1, 0.04, -1.05, 1.58, 0, 0xff7ab8, BT, 8)); // 꽃 등불
    for (let j = 1; j <= 3; j++) l.push({ g: new THREE.TorusGeometry(0.7, 0.04, 3, 20), m: mtx(0, 0.02, 0, Math.PI / 2, 0, 0), c: 0xeaf8ff, a: { aRg: j, aGl: 0.9 } }); // 뒤로 물결 고리
    const lm = animLambert('lotusboat', `attribute float aGl, aBt, aFr, aOr, aLt, aRg; varying float vGl; ${ROT} ${HEAD}
      vec3 bpos(float t){ float ph = t * 0.15; return vec3(cos(ph) * 2.3, 0.0, sin(ph) * 2.3); }`, 'vGl = aGl; if (aLt > 0.5) vGl += uNight * 1.2 + 0.2 * sin(uTime * 3.0);', `
        if (aBt > 0.5) { float row = sin(uTime * 3.0);
          if (aOr != 0.0) { vec3 pv = vec3(-0.02, 0.62, aOr * 0.2), q = transformed - pv; q.xz = rot(q.xz, row * 0.55 * aOr); q.zy = rot(q.zy, aOr * (0.12 + 0.18 * cos(uTime * 3.0))); transformed = pv + q; }
          if (aFr > 0.5 && aFr < 1.5) transformed.x += row * 0.05;
          if (aFr > 2.5) transformed.y += max(0.0, sin(uTime * 4.0 + aFr * 1.6)) * 0.07;
          if (aFr > 1.5 && aFr < 2.5) transformed.y += sin(uTime * 1.2) * 0.015;
          if (aLt > 0.5) transformed.z += sin(uTime * 1.6) * 0.03 * (transformed.y - 0.3);
          transformed.xy = rot(transformed.xy, sin(uTime * 1.1) * 0.03); transformed.zy = rot(transformed.zy, sin(uTime * 0.9) * 0.03);
          float ph = uTime * 0.15; transformed = head(transformed, vec2(-sin(ph), cos(ph))) + bpos(uTime) + vec3(0.0, sin(uTime * 1.5) * 0.04, 0.0); }
        if (aRg > 0.5) { float ag = fract(uTime * 0.45 + aRg / 3.0); transformed.xz *= 0.6 + ag * 1.8; vGl *= 1.0 - ag; transformed *= step(ag, 0.98); transformed += bpos(uTime - ag * 2.2); }`, NGLOW, THREE.DoubleSide);
    lotus = new THREE.Mesh(merge(l, ['aGl', 'aBt', 'aFr', 'aOr', 'aLt', 'aRg']), lm); lotus.frustumCulled = false; lotus.visible = false; scene.add(lotus);
  };

  // 🗿 돌 얼굴: 눈 블록(색 블록) 두 개가 아직 있는지 확인
  function findFace() {
    const w = G.W, B = w.B, s = G.Lands.sites && G.Lands.sites.find(q => q.k === 'head'); fc.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z;
    for (let y = w.SY - 2; y > 2; y--) if (w.get(x0 - 2, y, z0 + 3) === B.COLOR + 9 && w.get(x0 + 2, y, z0 + 3) === B.COLOR + 9) { fc.on = true; fc.x = x0 + 0.5; fc.y = y - 6; fc.z = z0 + 4.02; face.position.set(fc.x, fc.y, fc.z); return; }
  }
  // 🌋 화산: 분화구 가운데 위쪽 첫 빈칸 (용암이 남아 있어야)
  function findVolc() {
    const w = G.W, B = w.B, s = G.Lands.sites && G.Lands.sites.find(q => q.k === 'volcano'); vc.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z; // site.x 는 화산 가운데 (보물 자리만 옆으로 비켜 있어요)
    const v = w.get(x0, 18, z0); if (v !== B.COLOR + 1 && v !== B.COLOR + 2) return;
    if (w.get(x0, 19, z0) || w.get(x0, 20, z0)) return;
    vc.on = true; vc.x = x0 + 0.5; vc.y = 19; vc.z = z0 + 0.5; volc.position.set(vc.x, vc.y, vc.z);
  }
  // ⛵ 난파선: 뒤 갑판 나무판이 남아 있는지
  function findShip() {
    const w = G.W, B = w.B, s = G.Lands.sites && G.Lands.sites.find(q => q.k === 'ship'); sp.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = 7;
    let ok = 0; for (let a = 4; a <= 6; a++) for (let b = -1; b <= 1; b++) if (w.get(x0 + a, g + 5, z0 + b) === B.PLANK && !w.get(x0 + a, g + 6, z0 + b)) ok++;
    if (ok < 8) return;
    let mt = 0; for (let y = g + 2; y < w.SY - 1; y++) { const b = w.get(x0 - 1, y, z0); if (b) mt = y; } // 돛대 꼭대기
    sp.on = true; sp.x = x0 + 5.5; sp.y = g + 6; sp.z = z0 + 0.5; ship.position.set(sp.x, sp.y, sp.z);
    uMast.value.set((x0 - 0.5) - sp.x, Math.max(mt + 1, g + 9) - sp.y, 0);
  }
  // 🔥 오아시스 옆 평평한 모래 (낙타 대상이 도는 원 바깥)
  function findFire(me) {
    const w = G.W, B = w.B, oa = G.Reel && G.Reel._m().oa; cf.on = false; if (!oa || !oa.on) return;
    const sand = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), g = w.topSolid(xi, zi); return w.get(xi, g, zi) === B.SAND && !w.get(xi, g + 1, zi) ? g + 1 : -1; };
    const a0 = Math.atan2(me.x - oa.x, me.z - oa.z);
    for (const R of [8.6, 10.2]) for (const da of [0.9, -0.9, 1.6, -1.6, 0.4, -0.4, 2.3, -2.3, 3.14]) { const a = a0 + da, x = oa.x + Math.sin(a) * R, z = oa.z + Math.cos(a) * R, y = sand(x, z); if (y < 0 || Math.abs(y - oa.y) > 2) continue;
      let ok = true; for (const [dx, dz] of [[2.6, 0], [-2.6, 0], [0, 2.2], [0, -2.4], [1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]]) { const h = sand(x + dx, z + dz); if (h < 0 || Math.abs(h - y) > 1) { ok = false; break; } }
      if (!ok) continue;
      cf.on = true; cf.x = x; cf.y = y; cf.z = z; cf.ox = oa.x; cf.oz = oa.z; fire.position.set(x, y, z); fire.rotation.y = Math.atan2(me.x - x, me.z - z) + 0.6; return; } // 살짝 돌려서 불 뒤 여우 할아버지가 보이게
  }
  // 🪷 호수 나라 넓은 물 (다른 연못 장식과 떨어진 곳)
  const RING = []; for (let j = 0; j < 12; j++) RING.push([Math.cos(j * 0.5236) * 4.3, Math.sin(j * 0.5236) * 4.3]); for (let j = 0; j < 6; j++) RING.push([Math.cos(j * 1.047) * 2.2, Math.sin(j * 1.047) * 2.2]); RING.push([0, 0]);
  const wide = (x, z) => { for (const [a, c] of RING) if (!K.isWaterTop(x + a, z + c)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Eve && G.Eve._m().ps, G.Melody && G.Melody._m().pk, G.Drift && G.Drift._m().bp, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 10) return true; return false; };
  function findLotus(me) {
    let b = null, bd = 1e9;
    for (let r = 7; r <= 34; r += 3) for (let k = 0; k < 20; k++) { const a = k * 0.314 + r * 0.2, x = Math.floor(me.x + Math.cos(a) * r) + 0.5, z = Math.floor(me.z + Math.sin(a) * r) + 0.5, d = Math.hypot(x - me.x, z - me.z);
      if (d >= bd || !wide(x, z) || crowd(x, z)) continue; bd = d; b = [x, z]; }
    lb.on = !!b; if (b) { lb.x = b[0]; lb.z = b[1]; lotus.position.set(lb.x, G.W.SEA + 0.92, lb.z); lotus.scale.setScalar(1.1); }
  }

  RL.update = function (dt, o) {
    if (!face) return;
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO, t = o.time;
    if (key !== w.mode) { key = w.mode; fc.on = vc.on = sp.on = cf.on = lb.on = false; faceT = volT = shipT = fireT = lotT = 0; }
    if (!cr) { RL._hideAll(); return; }
    // 🗿 돌 얼굴
    faceT -= dt; if (faceT <= 0) { faceT = 3; findFace(); }
    face.visible = fc.on && Math.hypot(fc.x - me.x, fc.z - me.z) < 80 && K.inView(o, fc.x, fc.y + 5, fc.z - 2, 8);
    if (face.visible) { const cp = o.cam.position, dx = cp.x - fc.x, dy = cp.y - (fc.y + 6.5), dz = Math.max(0.5, cp.z - fc.z), d = Math.hypot(dx, dy, dz);
      uLook.value.set(Math.max(-1, Math.min(1, dx / d * 1.6)), Math.max(-1, Math.min(1, dy / d * 1.6)));
      const near = Math.hypot(fc.x - me.x, fc.z - me.z) < 16;
      if (t > wkNext) { uWs.value = Math.random() < 0.5 ? -1 : 1; wkStart = t; wkNext = t + (near ? 4.5 : 10) + Math.random() * 2; }
      uWk.value = Math.min(99, t - wkStart);
      face.material.color.setScalar(Math.max(0.6, lit)); }
    // 🌋 화산
    volT -= dt; if (volT <= 0) { volT = 3; findVolc(); }
    volc.visible = vc.on && Math.hypot(vc.x - me.x, vc.z - me.z) < 140 && K.inView(o, vc.x, vc.y + 6, vc.z, 14);
    if (volc.visible) { if (t > boomNext) boomNext = t + 10; uBoom.value = Math.min(99, t - (boomNext - 10)); volc.material.color.setScalar(Math.max(0.75, lit)); }
    // ⛵ 난파선
    shipT -= dt; if (shipT <= 0) { shipT = 3; findShip(); }
    ship.visible = sp.on && Math.hypot(sp.x - me.x, sp.z - me.z) < 75 && K.inView(o, sp.x - 3, sp.y + 2, sp.z, 9);
    if (ship.visible) ship.material.color.setScalar(Math.max(0.6, lit));
    // 🔥 밤 별빛 모닥불 (오아시스 옆)
    const oa = G.Reel && G.Reel._m().oa, nOn = o.night > 0.45 && oa && oa.on;
    if (nOn) { fireT -= dt; if (fireT <= 0) { fireT = 2.5; if (!cf.on || Math.abs(cf.ox - oa.x) > 0.1 || Math.abs(cf.oz - oa.z) > 0.1) findFire(me); } } else cf.on = false;
    fire.visible = nOn && cf.on && K.inView(o, cf.x, cf.y + 1.2, cf.z, 5);
    if (fire.visible) { fire.scale.setScalar(1.25); fire.material.color.setScalar(Math.max(0.55, lit)); }
    // 🪷 연꽃 배 (호수 나라)
    lotT -= dt; if (lotT <= 0) { lotT = 3; const far = !lb.on || Math.hypot(lb.x - me.x, lb.z - me.z) > 48 || !wide(lb.x, lb.z); if (far && G.Lands.bioAt(me.x, me.z) === 2) findLotus(me); else if (far) lb.on = false; }
    lotus.visible = lb.on && K.inView(o, lb.x, w.SEA + 1.2, lb.z, 5);
    if (lotus.visible) lotus.material.color.setScalar(Math.max(0.6, lit));
  };
  RL._hideAll = () => { for (const m of [face, volc, ship, fire, lotus]) if (m) m.visible = false; };
  RL._m = () => ({ face, volc, ship, fire, lotus, fc, vc, sp, cf, lb, uLook, uWk, uMast });
})(window.G);
