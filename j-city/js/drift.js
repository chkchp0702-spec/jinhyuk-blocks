// J-City — 밤 연못 반딧불 등불 오리 배 행렬(엄마 오리 배를 따라 꼬마 오리 배 넷이 줄지어 빙글, 반딧불 병 등불 — 왕국·창조 밤)
//          · 하늘을 건너는 구름 양 떼(몽실몽실 양 여섯이 다리를 동동 저으며 둥실, 양치기 강아지가 구름 방석을 타고 이리저리 — 세 세계 낮)
//          · 전쟁 세상 성벽 위 꼬마 보초 부엉이(편 색 투구·목도리, 망원경으로 적 쪽을 살피고, 적이 [돌격]하면 날개 파닥 + 느낌표!)
//          · 비 그친 뒤 풀잎 미끄럼틀(무당벌레·달팽이가 줄기 사다리를 올라가 커다란 잎을 쭉 미끄러져 물웅덩이에 퐁당 — 왕국·창조)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만, 성 위치·명령을 보고 그리기만 해요).
// 그리기 호출: 오리 배 1(밤) · 양 떼 1(낮) · 부엉이 1(전쟁) · 미끄럼틀 1(비 그친 뒤) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const D = G.Drift = {};
  let K, boats, sheep, owl, slide, sSlide, key = '', pondT = 0, wallT = 0;
  const bp = { on: false, x: 0, z: 0 }, fl = { on: false, x: 0, y: 0, z: 0, far: 0, s: 0 };
  const uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uC = { value: new THREE.Vector2() };
  const wq = [new THREE.Vector3(), new THREE.Vector3()]; // 부엉이 자리(세상 좌표) — 몸은 가까운 부엉이 자리에 두고 셰이더엔 그 자리에서 떨어진 만큼만 줘요(멀면 작은 조각을 빼는 C.slim 이 바르게 재요)
  const cull = (m, k) => { const g = m.geometry; g.computeBoundingSphere(); g.boundingSphere.radius *= k; m.frustumCulled = true; };
  const oct = r => new THREE.SphereGeometry(r, 4, 2);
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const YAW = 'vec3 yaw(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }';
  const BR = 2.3; // 오리 배가 도는 동그라미 반지름

  D.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, place, scaleM, animLambert, RB } = K, beam = G.Parade.beam, tri2 = G.Parade.tri2;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8, OR = 0xff9a2a;
    const star = (x, y, z, r, c, a) => { const v = []; for (let i = 0; i < 10; i++) { const a0 = i / 10 * 6.2832 + 1.5708, a1 = (i + 1) / 10 * 6.2832 + 1.5708, r0 = i % 2 ? r * 0.45 : r, r1 = i % 2 ? r : r * 0.45; v.push(x, y, z, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, z, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, z); } return tri2(v, c, a); };

    // ---------- 🦆🏮 밤 연못 오리 배 행렬 (배는 +z 를 보고 만들어요, 연못 가운데 0) ----------
    const b = [], HULL = [0xffd23a, 0xffe066, 0xfff08a, 0xffd23a, 0xffe066], LN = [0xff6a5a, 0xffa03a, 0xff8ad0, 0x6ae8c8, 0xb08aff];
    for (let k = 0; k < 5; k++) { const A = { aB: k + 1 }, G2 = f => Object.assign({ aB: k + 1 }, f), p = [];
      p.push(sph(0.42, 0, 0.1, 0, 1, 0.5, 1.35, HULL[k], A, 12, 6), sph(0.36, 0, 0.16, 0, 0.92, 0.32, 1.22, 0xffa84a, A, 10, 4)); // 오리 배 몸 (아래 주황 테)
      p.push(sph(0.2, 0, 0.32, -0.5, 1, 1.1, 0.8, HULL[k], A, 8, 5)); // 꼬리 들썩
      p.push(beam([0, 0.2, 0.42], [0, 0.55, 0.5], 0.16, HULL[k], A), sph(0.21, 0, 0.66, 0.5, 1, 1, 1, HULL[k], A, 10, 8)); // 목·머리
      p.push(sph(0.1, 0, 0.62, 0.72, 1.3, 0.45, 1.2, OR, A, 8, 4)); for (const s of [-1, 1]) p.push(sph(0.035, s * 0.1, 0.72, 0.64, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.04, s * 0.15, 0.62, 0.6, 1, 0.6, 0.5, PK, A, 4, 3));
      for (const s of [-1, 1]) p.push(sph(0.16, s * 0.36, 0.2, -0.05, 0.4, 0.6, 1.2, k ? 0xffc02a : 0xff9a3a, A, 6, 4)); // 날개 옆구리
      if (k === 0) { p.push(sph(0.07, -0.1, 0.9, 0.48, 1.4, 0.8, 0.6, 0xff5a8a, A, 6, 4), sph(0.07, 0.1, 0.9, 0.48, 1.4, 0.8, 0.6, 0xff5a8a, A, 6, 4), sph(0.04, 0, 0.9, 0.48, 1, 1, 1, GD, A, 4, 3)); } // 엄마 배 리본
      else p.push(cyl(0.0, 0.13, 0.22, 0, 0.94, 0.5, RB[(k * 2) % 7], A, 8), sph(0.04, 0, 1.06, 0.5, 1, 1, 1, WH, A, 4, 3)); // 꼬마 배 고깔
      // 반딧불 병 등불 (꼬리 쪽 막대)
      p.push(beam([0, 0.25, -0.3], [0, 1.15, -0.3], 0.035, 0x8a5a3a, A), beam([0, 1.13, -0.3], [0, 1.13, -0.05], 0.03, 0x8a5a3a, A));
      p.push(beam([0, 1.12, -0.06], [0, 0.98, -0.06], 0.012, 0xdddddd, G2({ aLs: 1 })), cyl(0.11, 0.11, 0.24, 0, 0.86, -0.06, 0xfff4d0, G2({ aLs: 1, aGl: 1.6 }), 8), cyl(0.1, 0.1, 0.04, 0, 0.98, -0.06, GD, G2({ aLs: 1 }), 8));
      p.push(sph(0.085, 0, 0.86, -0.06, 1, 1.1, 1, LN[k], G2({ aLs: 1, aLn: 1, aGl: 2.6 }), 6, 4), sph(0.03, 0.03, 0.8, -0.02, 1, 1, 1, 0xd8ff7a, G2({ aLs: 1, aLn: 1, aGl: 2.6 }), 4, 3));
      for (let j = 0; j < 3; j++) p.push({ g: oct(0.035), m: mtx(0, 0.86, -0.06), c: 0xd8ff7a, a: G2({ aFf: j + 1, aGl: 2.6 }) }); // 병 둘레 반딧불
      p.push(cyl(0.42, 0.42, 0.01, 0, 0.02, -0.06, LN[k], G2({ aRf: 1, aGl: 2.0 }), 12)); // 물에 비친 등불
      for (let j = 0; j < 2; j++) p.push({ g: new THREE.TorusGeometry(0.45, 0.016, 3, 16), m: mtx(0, 0.03, 0, Math.PI / 2, 0, 0), c: 0x8ab8d8, a: G2({ aRg: j + 1, aGl: 0.5 }) }); // 뒤 물결
      b.push(...(k ? scaleM(p, 0.78) : scaleM(p, 1.1))); }
    const bm = animLambert('duckboats', `attribute float aGl, aB, aLs, aLn, aFf, aRf, aRg; varying float vGl; ${YAW}`, 'vGl = aGl * (aLn > 0.5 || aRf > 0.5 ? 0.8 + 0.2 * sin(uTime * 6.0 + aB * 2.0) + 0.1 * sin(uTime * 13.0 + aB) : 1.0) * (aFf > 0.5 ? 0.5 + 0.5 * sin(uTime * 5.0 + aFf * 2.0 + aB) : 1.0);', `
        if (aB > 0.5) { float k = aB - 1.0, th = uTime * 0.2 - k * 0.72, sk = k > 0.5 ? 0.78 : 1.1;
          if (aRg > 0.5) { float ag = fract(uTime * 0.55 + (aRg - 1.0) * 0.5 + k * 0.13), t2 = th - 0.18 - ag * 0.35; transformed *= 0.35 + ag * 1.3; vGl *= 1.0 - ag; transformed += vec3(cos(t2) * ${BR}, 0.02, sin(t2) * ${BR}); }
          else {
            if (aLs > 0.5) { float a = sin(uTime * 2.3 + k * 1.4) * 0.22, c = cos(a), s = sin(a); vec2 q = transformed.zy - vec2(-0.06 * sk, 1.12 * sk); transformed.zy = vec2(-0.06 * sk, 1.12 * sk) + vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
            if (aFf > 0.5) { float an = uTime * 2.4 + aFf * 2.1 + k; transformed += vec3(cos(an) * 0.2, sin(uTime * 3.0 + aFf) * 0.1 + 0.05, sin(an) * 0.2) * sk; }
            if (aRf > 0.5) { transformed.xz *= 1.0 + 0.12 * sin(uTime * 3.0 + k); }
            else { float rl = sin(uTime * 1.7 + k * 1.3) * 0.07; transformed.xy = vec2(transformed.x * cos(rl) - transformed.y * sin(rl), transformed.x * sin(rl) + transformed.y * cos(rl)); transformed.y += sin(uTime * 2.1 + k * 1.1) * 0.035; }
            transformed = yaw(transformed, -th) + vec3(cos(th) * ${BR}, 0.0, sin(th) * ${BR}); } }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.04 + uNight * 0.14 + min(vGl, 2.6) * (0.08 + uNight * 0.45));'], THREE.DoubleSide);
    boats = new THREE.Mesh(merge(b, ['aGl', 'aB', 'aLs', 'aLn', 'aFf', 'aRf', 'aRg']), bm); boats.frustumCulled = false; boats.visible = false; scene.add(boats);

    // ---------- 🐑☁️ 구름 양 떼 (양은 +x 로 걸어요, 나를 보는 쪽 +z) ----------
    const q = [], WL = [0xffffff, 0xfff4fa, 0xfffbe8, 0xffffff, 0xf4f8ff, 0xffffff], FC = 0x4a3a48;
    for (let k = 0; k < 6; k++) { const A = { aS: k + 1 }, L = f => Object.assign({ aS: k + 1 }, f), p = [], wc = WL[k];
      p.push(sph(0.5, 0, 0, 0, 1.3, 0.95, 1, wc, A, 10, 7));
      for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832; p.push(sph(0.26 + (j % 3) * 0.04, Math.cos(a) * 0.5, 0.18 + Math.abs(Math.sin(a * 1.5)) * 0.12, Math.sin(a) * 0.4, 1, 0.9, 1, wc, A, 7, 5)); } // 몽실 털
      p.push(sph(0.28, -0.05, 0.42, 0, 1.2, 0.8, 1, wc, A, 8, 5), sph(0.13, -0.72, 0.12, 0, 1, 1, 1, wc, A, 6, 4)); // 등 털·꼬리
      p.push(sph(0.24, 0.72, 0.16, 0, 1.15, 1, 0.92, FC, A, 10, 7), sph(0.15, 0.68, 0.38, 0, 1.2, 0.8, 1.2, wc, A, 7, 5)); // 얼굴·앞머리 털
      for (const s of [-1, 1]) { p.push(sph(0.07, 0.9, 0.22, s * 0.1, 0.6, 1, 1, WH, A, 6, 4), sph(0.04, 0.95, 0.22, s * 0.1, 0.6, 1, 1, BK, A, 4, 3), sph(0.05, 0.9, 0.08, s * 0.16, 0.5, 0.6, 1, PK, A, 4, 3));
        p.push(sph(0.08, 0.66, 0.26, s * 0.27, 0.6, 0.45, 1.6, FC, A, 6, 4)); } // 눈·볼·귀
      for (const lx of [-0.3, 0.3]) for (const lz of [-0.2, 0.2]) p.push(bx(0.1, 0.36, 0.1, lx, -0.55, lz, FC, L({ aLg: lx * lz > 0 ? 1 : -1 })));
      if (k === 1) p.push(sph(0.08, 0.55, 0.5, -0.12, 1.4, 0.8, 0.6, 0xff6aa8, A, 6, 4), sph(0.08, 0.55, 0.5, 0.12, 1.4, 0.8, 0.6, 0xff6aa8, A, 6, 4)); // 리본
      if (k === 3) p.push(cyl(0.18, 0.18, 0.04, 0.55, 0.0, 0, 0x5ab0ff, A, 10)); // 목도리
      p.push(sph(0.07, 0.62, -0.12, 0, 1, 1, 1, GD, L({ aGl: 1.2 }), 6, 4)); // 방울
      q.push(...(k === 5 ? scaleM(p, 0.62) : p)); }
    { const A = { aDg: 1 }, BRN = 0x3a2a2a; // 양치기 강아지 (+z 를 보고 만들어요) + 구름 방석
      q.push(bx(0.3, 0.3, 0.62, 0, 0.45, 0, BRN, A), bx(0.26, 0.26, 0.22, 0, 0.44, 0.22, WH, A)); // 몸·흰 가슴
      q.push(sph(0.2, 0, 0.72, 0.38, 1, 0.95, 1, BRN, A, 8, 6), sph(0.12, 0, 0.66, 0.54, 1, 0.8, 1.1, WH, A, 6, 4), sph(0.045, 0, 0.7, 0.66, 1, 1, 1, BK, A, 4, 3)); // 머리·주둥이·코
      for (const s of [-1, 1]) q.push(sph(0.035, s * 0.08, 0.8, 0.53, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.1, s * 0.16, 0.86, 0.32, 0.5, 1.1, 0.7, BRN, A, 5, 4));
      q.push(bx(0.06, 0.02, 0.12, 0, 0.58, 0.6, 0xff6a8a, A), bx(0.32, 0.06, 0.06, 0, 0.6, 0.28, 0xe83a3a, A), sph(0.04, 0, 0.55, 0.32, 1, 1, 1, GD, A, 4, 3)); // 혀·빨간 목줄·방울
      for (const lx of [-0.1, 0.1]) for (const lz of [-0.22, 0.22]) q.push(bx(0.08, 0.28, 0.08, lx, 0.18, lz, lz > 0 ? WH : BRN, { aDg: 1, aLg: lx * lz > 0 ? 1 : -1 }));
      q.push(beam([0, 0.5, -0.3], [0, 0.78, -0.5], 0.07, BRN, { aDg: 1, aTl: 1 }), sph(0.06, 0, 0.8, -0.52, 1, 1, 1, WH, { aDg: 1, aTl: 1 }, 5, 4)); // 꼬리 살랑
      for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832; q.push(sph(0.32, Math.cos(a) * 0.42, 0.0, Math.sin(a) * 0.42, 1, 0.45, 1, WH, A, 7, 4)); } q.push(sph(0.45, 0, 0.0, 0, 1.2, 0.35, 1.2, WH, A, 8, 4)); // 구름 방석
      for (let j = 0; j < 4; j++) q.push(sph(0.1, 0, 0, 0, 1, 1, 1, 0xf4f8ff, { aDg: 1, aPf: j + 1 }, 5, 3)); } // 방석 뒤 구름 조각
    const sm = animLambert('cloudsheep', `attribute float aGl, aS, aLg, aDg, aTl, aPf; varying float vGl; ${YAW}`, 'vGl = aGl;', `
        float gx = mod(uTime * 0.45, 46.0) - 23.0, gf = 1.0 - smoothstep(17.0, 22.5, abs(gx));
        if (aS > 0.5) { float k = aS - 1.0, hp = abs(sin(uTime * 2.0 + k * 1.3)), sw = sin(uTime * 6.0 + k);
          if (aLg != 0.0) { float a = sw * 0.6 * aLg; vec2 q = transformed.xy - vec2(transformed.x > 0.0 ? 0.3 : -0.3, -0.38); vec2 c0 = vec2(transformed.x > 0.0 ? 0.3 : -0.3, -0.38); q = transformed.xy - c0; transformed.xy = c0 + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          transformed.y *= 1.0 + 0.04 * sin(uTime * 3.0 + k);
          vec3 o = vec3(-k * 1.35 + sin(k * 2.3) * 0.5 + sin(uTime * 0.35 + k) * 0.5, sin(k * 1.7) * 0.7 + hp * 0.35, cos(k * 2.9) * 1.5 + sin(uTime * 0.27 + k * 2.0) * 0.4);
          float tl = sin(uTime * 2.0 + k * 1.3) * 0.12; transformed.xy = vec2(transformed.x * cos(tl) - transformed.y * sin(tl), transformed.x * sin(tl) + transformed.y * cos(tl));
          transformed += o; }
        if (aDg > 0.5) { float t = uTime, dx = 1.62 * cos(t * 0.9) + 0.5, dz = 2.6 * cos(t * 1.3);
          if (aLg != 0.0) { float a = sin(t * 12.0) * 0.7 * aLg; vec2 c0 = vec2(0.32, transformed.z > 0.0 ? 0.22 : -0.22); vec2 q = transformed.yz - c0; transformed.yz = c0 + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          if (aTl > 0.5) transformed.x += sin(t * 14.0) * 0.18 * (transformed.y - 0.45);
          if (aPf > 0.5) { float s2 = fract(t * 0.8 + aPf * 0.25); transformed *= 1.0 - s2; transformed += vec3(0.0, -0.05 + s2 * 0.1, -0.6 - s2 * 1.2); }
          transformed.y += abs(sin(t * 6.0)) * 0.1;
          transformed = yaw(transformed, atan(dx, dz)) + vec3(-8.6 + sin(t * 0.9) * 1.8, -0.2 + sin(t * 1.7) * 0.25, sin(t * 1.3) * 2.0); }
        transformed *= gf; transformed.x += gx;`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.22 + min(vGl, 2.0) * 0.3);'], THREE.DoubleSide);
    sm.fog = false; sheep = new THREE.Mesh(merge(q, ['aGl', 'aS', 'aLg', 'aDg', 'aTl', 'aPf']), sm); sheep.frustumCulled = false; sheep.visible = false; scene.add(sheep);

    // ---------- 🦉🔭 전쟁 세상 성벽 꼬마 보초 부엉이 (편마다 하나, 적 쪽 +x / 빨강 편은 반 바퀴 돌려요) ----------
    const OC = [[0x2f6fd6, 0x9ad0ff], [0xd64a4a, 0xffb0a0]], o = [], OW = 0x9a6a3a, OB = 0xf4dcb0;
    for (let sd = 0; sd < 2; sd++) { const A = { aSd: sd + 1 }, H = { aSd: sd + 1, aHd: 1 }, [c0, c1] = OC[sd];
      o.push(sph(0.42, 0, 0.5, 0, 0.95, 1.1, 0.95, OW, A, 12, 8), sph(0.3, 0.27, 0.45, 0, 0.55, 1.05, 0.9, OB, A, 10, 6)); // 몸·배
      for (let j = 0; j < 3; j++) o.push(bx(0.03, 0.04, 0.16, 0.43, 0.34 + j * 0.13, 0, 0xc89a6a, A)); // 배 줄무늬
      for (const s of [-1, 1]) o.push(sph(0.06, 0.12, 0.04, s * 0.14, 1.4, 0.6, 1, OR, A, 5, 3)); // 발
      o.push(cyl(0.38, 0.38, 0.1, 0, 0.84, 0, c0, A, 14), cyl(0.12, 0.12, 0.1, 0.32, 0.8, 0.2, c0, A, 8)); // 편 색 목도리 + 끝자락
      // 머리 (빙글 돌아가요)
      o.push(sph(0.36, 0, 1.15, 0, 1, 0.9, 1.05, OW, H, 12, 8), sph(0.27, 0.24, 1.12, 0, 0.5, 0.85, 1.2, OB, H, 10, 6));
      for (const s of [-1, 1]) { o.push(sph(0.12, 0.33, 1.18, s * 0.14, 0.6, 1, 1, 0xffd23a, Object.assign({ aGl: 0.6, aEy: 1 }, H), 8, 6), sph(0.065, 0.39, 1.18, s * 0.14, 0.5, 1, 1, BK, Object.assign({ aEy: 1 }, H), 6, 4), sph(0.025, 0.42, 1.21, s * 0.12, 1, 1, 1, WH, Object.assign({ aEy: 1 }, H), 4, 3));
        o.push({ g: new THREE.ConeGeometry(0.07, 0.24, 5), m: mtx(0.02, 1.48, s * 0.2, s * 0.4, 0, -0.1), c: OW, a: H }); } // 눈·귀깃
      o.push({ g: new THREE.ConeGeometry(0.05, 0.14, 5), m: mtx(0.42, 1.06, 0, 0, 0, -Math.PI / 2 - 0.5), c: OR, a: H });
      o.push(sph(0.34, -0.05, 1.36, 0, 1, 0.5, 1, 0xc0c0c8, H, 12, 5), cyl(0.36, 0.36, 0.05, -0.05, 1.33, 0, GD, H, 14), bx(0.05, 0.12, 0.08, 0.28, 1.36, 0, GD, H), { g: new THREE.ConeGeometry(0.07, 0.28, 6), m: mtx(-0.1, 1.62, 0, 0, 0, 0.25), c: c1, a: H }); // 투구·깃털
      for (const s of [-1, 1]) { const Wg = { aSd: sd + 1, aWg: s }; o.push(sph(0.2, -0.02, 0.58, s * 0.38, 0.9, 1.4, 0.45, 0x8a5a2a, Wg, 8, 5)); } // 날개 (파닥)
      // 망원경 (오른 날개 → 눈으로 올려요)
      { const T = { aSd: sd + 1, aTs: 1 }; o.push(cyl(0.06, 0.08, 0.6, 0, 0, 0, GD, T, 10), cyl(0.09, 0.09, 0.06, 0, 0.3, 0, 0x8a5a3a, T, 10), cyl(0.07, 0.07, 0.02, 0, 0.33, 0, 0x9ad8ff, Object.assign({ aGl: 1.4 }, T), 10)); o.splice(o.length - 3, 3, ...place(o.slice(o.length - 3), mtx(0.32, 0.62, -0.28, 0, 0, -Math.PI / 2 + 0.5))); }
      o.push(star(0, 0, 0, 0.16, 0xffffff, { aSd: sd + 1, aGn: 1, aGl: 2.4 })); // 망원경 반짝
      { const X = { aSd: sd + 1, aEx: 1, aGl: 1.2 }; o.push(bx(0.08, 0.3, 0.1, 0.1, 2.12, 0, 0xff3a3a, X), sph(0.06, 0.1, 1.88, 0, 0.8, 1, 1, 0xff3a3a, X, 6, 4), sph(0.3, -0.02, 2.04, 0, 0.3, 1.2, 1, WH, X, 10, 6)); } // 느낌표 풍선
    }
    const om = withU(animLambert('sentryowl', `uniform vec3 uQ0, uQ1; uniform vec2 uC; attribute float aGl, aSd, aHd, aEy, aWg, aTs, aGn, aEx; varying float vGl; ${YAW}`, 'vGl = aGl;', `
        if (aSd > 0.5) { float sd = aSd - 1.0, al = sd < 0.5 ? uC.y : uC.x, cy = fract(uTime / 8.0 + sd * 0.4), look = smoothstep(0.55, 0.62, cy) * (1.0 - smoothstep(0.9, 0.96, cy));
          float hy = look > 0.01 ? 0.0 : sin(uTime * 0.9 + sd * 2.0) * 1.1 * (1.0 - al * 0.5) + al * sin(uTime * 4.0) * 0.4;
          if (aEy > 0.5) { float bl = step(0.94, fract(uTime / 3.1 + sd * 0.3)); transformed.y = mix(transformed.y, 1.18, bl * 0.85); vGl += uNight * 1.6; }
          if (aWg != 0.0) { float f = al * sin(uTime * 18.0) * 0.8 + (1.0 - al) * sin(uTime * 1.3) * 0.06, a = f * aWg; vec2 c0 = vec2(0.82, 0.3 * aWg); vec2 q = transformed.yz - c0; transformed.yz = c0 + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); }
          if (aTs > 0.5) { vec3 eye = vec3(0.42, 1.18, -0.14); vec3 rest = transformed; vec3 up = transformed - vec3(0.32, 0.62, -0.28); up = vec3(up.x * cos(-0.5) - up.y * sin(-0.5), up.x * sin(-0.5) + up.y * cos(-0.5), up.z) + eye + vec3(0.3, 0.0, 0.0); transformed = mix(rest, up, look); }
          if (aGn > 0.5) { float g = look * (0.5 + 0.5 * sin(uTime * 7.0)); transformed *= g * 1.2; float a = uTime * 2.0; transformed.xy = vec2(transformed.x * cos(a) - transformed.y * sin(a), transformed.x * sin(a) + transformed.y * cos(a)); transformed = yaw(transformed, 1.5708) + vec3(1.1, 1.18, -0.14); }
          if (aEx > 0.5) { transformed.y += sin(uTime * 8.0) * 0.05; transformed *= al; }
          if (aHd > 0.5 || aEy > 0.5) { float c = cos(hy), s = sin(hy); vec2 q = transformed.xz; transformed.xz = vec2(q.x * c + q.y * s, -q.x * s + q.y * c); }
          transformed.y += al * abs(sin(uTime * 9.0)) * 0.12 + abs(sin(uTime * 1.1 + sd)) * 0.02;
          if (sd > 0.5) transformed.xz = -transformed.xz;
          transformed *= 1.25; transformed += sd < 0.5 ? uQ0 : uQ1; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + min(vGl, 2.4) * 0.32);'], THREE.DoubleSide), { uQ0, uQ1, uC });
    owl = new THREE.Mesh(merge(o, ['aGl', 'aSd', 'aHd', 'aEy', 'aWg', 'aTs', 'aGn', 'aEx']), om); owl.frustumCulled = false; owl.visible = false; scene.add(owl);

    // ---------- 🍃🐞🐌 비 그친 뒤 풀잎 미끄럼틀 (줄기 사다리 -x, 잎이 +x 로 내려가 물웅덩이, 나를 보는 쪽 +z) ----------
    const sl = [], SLP = u => [-1.55 + u * 2.9, 1.9 * (1 - u) * (1 - u) + 0.18], N = 14;
    for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, [x0, y0] = SLP(u0), [x1, y1] = SLP(u1), w0 = 0.42 + Math.sin(u0 * 3.1416) * 0.12, w1 = 0.42 + Math.sin(u1 * 3.1416) * 0.12, c = i % 2 ? 0x5ad04a : 0x6ae05a;
      sl.push(tri2([x0, y0, -w0, x1, y1, -w1, x1, y1, w1, x0, y0, -w0, x1, y1, w1, x0, y0, w0], c)); // 잎 바닥 (위로 보는 면)
      for (const s of [-1, 1]) sl.push(tri2([x0, y0, s * w0, x1, y1, s * w1, x1, y1 + 0.16, s * (w1 + 0.08), x0, y0, s * w0, x1, y1 + 0.16, s * (w1 + 0.08), x0, y0 + 0.16, s * (w0 + 0.08)], 0x3aa83a)); // 말린 가장자리
      sl.push(beam([x0, y0 + 0.012, 0], [x1, y1 + 0.012, 0], 0.035, 0xc8f07a)); } // 잎맥
    sl.push(beam([-1.95, 0, 0], [-1.95, 2.3, 0], 0.16, 0x4aa83a), sph(0.2, -1.95, 2.35, 0, 1, 0.8, 1, 0x5ad04a, null, 8, 5)); // 줄기
    for (let j = 0; j < 5; j++) sl.push(sph(0.2, -1.78, 0.3 + j * 0.42, (j % 2 ? 0.12 : -0.12), 1.1, 0.12, 0.7, 0x7ae05a, null, 7, 3)); // 잎 계단
    sl.push(sph(0.22, -1.55, 2.08, 0, 1.4, 0.2, 1.3, 0x6ae05a)); // 꼭대기 자리
    for (let j = 0; j < 3; j++) { const a = j * 2.1; sl.push({ g: new THREE.ConeGeometry(0.07, 0.3, 5), m: mtx(-1.95 + Math.cos(a) * 0.14, 2.62, Math.sin(a) * 0.14, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4), c: [0xff8ad0, 0xffd23a, 0xff6a8a][j] }); } // 줄기 끝 꽃봉오리
    sl.push(cyl(0.75, 0.75, 0.02, 1.75, 0.02, 0, 0x6ab8e8, { aGl: 0.6, aPd: 1 }, 16), cyl(0.5, 0.5, 0.02, 1.7, 0.03, -0.05, 0x9ad8ff, { aGl: 0.8, aPd: 1 }, 14)); // 물웅덩이
    for (let j = 0; j < 7; j++) { const u = (j + 0.5) / 7, [x, y] = SLP(u); sl.push(sph(0.05, x + 0.05, y + 0.06, (j % 3 - 1) * 0.22, 1, 0.8, 1, 0xdff4ff, { aGl: 1.6, aTw: j + 1 }, 5, 3)); } // 잎 위 물방울
    for (let j = 0; j < 3; j++) sl.push(sph(0.05, 0, 0, 0, 1, 1.4, 1, 0xbfe8ff, { aDr: j + 1, aGl: 1.4 }, 4, 3)); // 잎 끝에서 똑
    for (let r = 0; r < 2; r++) { const RA = r + 1; // 0: 무당벌레 · 1: 달팽이 (+x 를 보고 만들어요)
      if (!r) { const A = { aRd: RA }; sl.push(sph(0.2, 0, 0.14, 0, 1.1, 0.7, 1, 0xe82a2a, A, 10, 6), bx(0.42, 0.02, 0.015, -0.02, 0.27, 0, BK, A), sph(0.1, 0.2, 0.12, 0, 1, 0.9, 1, BK, A, 6, 4));
        for (const [dx, dz] of [[-0.08, 0.1], [-0.08, -0.1], [0.06, 0.12], [0.06, -0.12], [-0.17, 0]]) sl.push(sph(0.04, dx, 0.24, dz, 1, 0.4, 1, BK, A, 4, 3));
        for (const s of [-1, 1]) sl.push(sph(0.03, 0.27, 0.16, s * 0.05, 1, 1, 1, WH, A, 4, 3), beam([0.24, 0.18, s * 0.04], [0.32, 0.3, s * 0.1], 0.015, BK, A)); }
      else { const A = { aRd: RA }; sl.push(sph(0.1, 0.05, 0.08, 0, 2.8, 0.7, 1, 0xd8c890, A, 8, 5), sph(0.1, 0.3, 0.16, 0, 1, 1.1, 1, 0xd8c890, A, 6, 4));
        for (let j = 0; j < 4; j++) sl.push({ g: new THREE.TorusGeometry(0.2 - j * 0.045, 0.045, 4, 12), m: mtx(-0.02, 0.28, 0), c: [0xff8ad0, 0xffb04a, 0x9a7aff, 0x6ae8c8][j], a: A }); // 무지개 껍데기
        for (const s of [-1, 1]) sl.push(beam([0.32, 0.22, s * 0.04], [0.38, 0.38, s * 0.08], 0.02, 0xd8c890, A), sph(0.03, 0.38, 0.39, s * 0.08, 1, 1, 1, BK, A, 4, 3)); }
      for (let j = 0; j < 6; j++) sl.push(sph(0.05, 0, 0, 0, 1, 1.3, 1, 0xbfe8ff, { aRd: RA, aSp: j + 1, aGl: 1.3 }, 4, 3)); // 퐁당 물방울
      sl.push({ g: new THREE.TorusGeometry(0.35, 0.025, 3, 16), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { aRd: RA, aRg: 1, aGl: 1.0 } }); }
    const slm = animLambert('leafslide', `attribute float aGl, aPd, aTw, aDr, aRd, aSp, aRg; varying float vGl;
      vec2 slP(float u){ return vec2(-1.55 + u * 2.9, 1.9 * (1.0 - u) * (1.0 - u) + 0.18); }
      float stg(float s){ return s; }`, 'vGl = aGl * (aTw > 0.5 ? 0.5 + 0.7 * max(0.0, sin(uTime * 3.0 + aTw * 1.9)) : 1.0);', `
        if (aDr > 0.5) { float s2 = fract(uTime * 0.7 + aDr / 3.0); transformed *= 1.0 - smoothstep(0.8, 1.0, s2); transformed += vec3(1.38 + aDr * 0.04, 0.2 - s2 * 0.2, (aDr - 2.0) * 0.15); }
        if (aPd > 0.5) transformed.y += sin(uTime * 3.0 + transformed.x * 4.0) * 0.006;
        if (aRd > 0.5) { float r = aRd - 1.0, s = fract(uTime / 9.0 + r * 0.5); vec3 p; float rz = 0.0, ry = 0.0, sq = 1.0;
          if (s < 0.4) { float m = s / 0.4; p = vec3(-1.62, 0.05 + m * 1.95, 0.0); rz = 1.5708; p.z = sin(m * 31.4) * 0.03; }
          else if (s < 0.5) { float m = (s - 0.4) / 0.1; p = vec3(-1.62 + m * 0.1, 2.08, 0.0); rz = 1.5708 * (1.0 - smoothstep(0.0, 0.5, m)); sq = 1.0 + 0.1 * sin(m * 20.0) * step(0.5, m); }
          else if (s < 0.68) { float m = (s - 0.5) / 0.18, u = m * m; vec2 c = slP(u); p = vec3(c.x, c.y + 0.01, 0.0); rz = atan(-2.0 * 1.9 * (1.0 - u) / 2.9); }
          else if (s < 0.8) { float m = (s - 0.68) / 0.12; p = vec3(1.4 + m * 0.35, 0.18 * (1.0 - m) + sin(m * 3.1416) * 0.25 + 0.02, 0.0); rz = -0.6 * (1.0 - m); }
          else { float m = (s - 0.8) / 0.2; p = vec3(1.75 - m * 3.37, 0.04 + abs(sin(m * 25.0)) * 0.03 * (1.0 - r), sin(m * 3.1416) * 1.0); ry = 3.1416; }
          float splash = 1.0 - smoothstep(0.0, 0.1, abs(s - 0.71));
          if (aSp > 0.5) { float j = aSp, s2 = clamp((s - 0.68) / 0.1, 0.0, 1.0), an = j * 1.05; transformed *= step(0.68, s) * step(s, 0.79) * (1.0 - s2); transformed += vec3(1.72 + cos(an) * 0.5 * s2, 0.05 + sin(s2 * 3.1416) * 0.5, sin(an) * 0.5 * s2); vGl *= 1.2; }
          else if (aRg > 0.5) { float s2 = clamp((s - 0.69) / 0.2, 0.0, 1.0); transformed *= (0.3 + s2 * 1.6) * step(0.69, s) * step(s, 0.89); vGl *= 1.0 - s2; transformed += vec3(1.72, 0.05, 0.0); }
          else { transformed.y *= sq; float c = cos(rz), sn = sin(rz); transformed.xy = vec2(transformed.x * c - transformed.y * sn, transformed.x * sn + transformed.y * c);
            float cy2 = cos(ry), sy2 = sin(ry); transformed.xz = vec2(transformed.x * cy2 + transformed.z * sy2, -transformed.x * sy2 + transformed.z * cy2); transformed += p; } }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.08 + min(vGl, 2.0) * 0.28);'], THREE.DoubleSide);
    slide = new THREE.Mesh(merge(sl, ['aGl', 'aPd', 'aTw', 'aDr', 'aRd', 'aSp', 'aRg']), slm); cull(slide, 1.3); slide.visible = false; scene.add(slide);
    slide.scale.setScalar(1.3); sSlide = G.Treetop.add(36, 913, 1, 3, 8, slide); sSlide.away = 5;
  };

  // 오리 배 자리: 반지름 3 안이 다 물 (등불 뗏목·징검돌·개구리 합창단·과자집 연못과 겹치지 않게)
  const RING = [[0, 0]]; for (let k = 0; k < 16; k++) RING.push([Math.cos(k * 0.3927) * 3.0, Math.sin(k * 0.3927) * 3.0]); for (let k = 0; k < 8; k++) RING.push([Math.cos(k * 0.785 + 0.39) * 1.6, Math.sin(k * 0.785 + 0.39) * 1.6]);
  const wide = (x, z) => { for (const [a, c] of RING) if (!K.isWaterTop(x + a, z + c)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh, G.Eve && G.Eve._m().ps, G.Melody && G.Melody._m().pk]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 8) return true; return false; };
  function findPond(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z);
    for (let x = x0 - 32; x <= x0 + 32; x++) for (let z = z0 - 32; z <= z0 + 32; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 5 || d >= bd) continue; if (!wide(x + 0.5, z + 0.5) || crowd(x + 0.5, z + 0.5)) continue; bd = d; b = [x + 0.5, z + 0.5]; }
    bp.on = !!b; if (b) { bp.x = b[0]; bp.z = b[1]; boats.position.set(bp.x, G.W.SEA + 0.92, bp.z); }
  }
  function towers(w) { // 성 앞쪽(적 쪽) 모서리 탑 꼭대기 — 나팔 병사(가운데 성벽)와 떨어진 쪽
    const zc = w.SZ / 2 + 0.5, xs = [16.5, w.SX - 16.5];
    [0, 1].forEach(i => { const x = Math.floor(xs[i]), z = zc + (i ? 3.4 : -3.4); let h = 0; for (let dx = -1; dx <= 0; dx++) for (let dz = -1; dz <= 1; dz++) h = Math.max(h, w.topSolid(i ? x - dx : x + dx, Math.floor(z + dz))); wq[i].set(xs[i], h + 1, z); });
  }

  D.update = function (dt, o) {
    if (!boats) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; bp.on = fl.on = false; pondT = 0; wallT = 0; }
    // 🦆 오리 배 행렬 (왕국·창조 밤)
    const nOn = peace && walk && o.night > 0.4;
    if (nOn) { pondT -= dt; if (pondT <= 0) { pondT = 3; if (!bp.on || Math.hypot(bp.x - me.x, bp.z - me.z) > 46 || !wide(bp.x, bp.z) || crowd(bp.x, bp.z)) findPond(me); } }
    boats.visible = nOn && bp.on && Math.hypot(bp.x - me.x, bp.z - me.z) < 50 && K.inView(o, bp.x, G.W.SEA + 1.5, bp.z, 5);
    if (boats.visible) boats.material.color.setScalar(Math.max(0.5, lit));
    // 🐑 구름 양 떼 (세 세계 낮, 비 올 땐 쉬어요)
    const sOn = walk && !rain && o.night < 0.45;
    if (sOn) { if (fl.on && Math.hypot(fl.x - me.x, fl.z - me.z) > 140) fl.far += dt * 2;
      if (!fl.on || fl.far >= 1) { const a = (me.yaw || 0) + 0.9; fl.x = me.x - Math.sin(a) * 56; fl.z = me.z - Math.cos(a) * 56; fl.y = Math.max(30, me.y + 16); fl.s = fl.on ? 0.01 : 1; fl.on = true; fl.far = 0; }
      fl.s = fl.far ? Math.max(0.01, 1 - fl.far) : Math.min(1, fl.s + dt * 0.8); }
    else fl.on = false;
    sheep.visible = sOn && K.inView(o, fl.x, fl.y, fl.z, 60);
    if (sheep.visible) { sheep.position.set(fl.x, fl.y, fl.z); sheep.rotation.y = Math.atan2(me.x - fl.x, me.z - fl.z); sheep.scale.setScalar(3.6 * fl.s); sheep.material.color.setScalar(Math.max(0.85, lit)); }
    // 🍃 풀잎 미끄럼틀 (왕국·창조 비 그친 뒤)
    const wet = G.Pals && G.Pals._dbg ? G.Pals._dbg().wet : 0, sp = sSlide.spot;
    slide.visible = peace && walk && !rain && wet > 0.04 && !!sp && Math.hypot(sp.x - me.x, sp.z - me.z) < 46 && K.inView(o, sp.x, sp.y + 1.5, sp.z, 5);
    if (slide.visible) slide.material.color.setScalar(Math.max(0.55, lit));
    // 🦉 보초 부엉이 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { owl.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; towers(w); }
    const S = G.War.S(); uC.value.set(S[0] && S[0].order === 'charge' ? 1 : 0, S[1] && S[1].order === 'charge' ? 1 : 0);
    owl.visible = walk && (K.inView(o, wq[0].x, wq[0].y + 1, wq[0].z, 4) || K.inView(o, wq[1].x, wq[1].y + 1, wq[1].z, 4));
    if (owl.visible) { const c = o.cam.position, n = wq[0].distanceToSquared(c) < wq[1].distanceToSquared(c) ? wq[0] : wq[1]; owl.position.copy(n); uQ0.value.subVectors(wq[0], n); uQ1.value.subVectors(wq[1], n); owl.material.color.setScalar(Math.max(0.65, lit)); }
  };
  D._m = () => ({ boats, sheep, owl, slide, sSlide, bp, fl, uQ0, uQ1, uC, wq });
})(window.G);
