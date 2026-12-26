// J-City — 연못가 꼬마 낚시꾼 곰(낚싯대를 휙! 물고기·장화·별 물고기가 걸려 깜짝 — 왕국·창조 낮)
//          · 밤 풀밭 꼬마 그림자 영화관(하얀 천에 토끼·새 그림자가 움직이고 곰·토끼·고양이 관객이 팝콘 — 왕국·창조 밤)
//          · 낮 하늘 혜성 연을 끄는 꼬마 용 형제(별 머리에 일곱 색 꼬리가 물결 — 세 세계 낮)
//          · 창조 세상 모래 사막 오아시스(야자나무·작은 샘) + 낙타 대상 행렬 + 모래 구멍에서 빼꼼 미어캣 (사막에 들어가면)
//          · 전쟁 세상 성 옆 꼬마 대장장이 병사(망치로 땅땅 불꽃, 시대가 오를수록 칼이 반짝, 이기면 칼 번쩍)
// 모두 블록이 아닌 장식이라 저장·함께하기·싸움 규칙과 상관없어요(내 화면에서만 그려요, 성 위치·시대는 읽기만).
// 그리기 호출: 곰 1(낮) · 영화관 1(밤) · 용 1(낮) · 오아시스 1(사막) · 대장장이 1(전쟁) (안 보일 땐 숨김, 매 프레임 새로 만드는 물체 없음)
window.G = window.G || {};
(function (G) {
  const R = G.Reel = {};
  let K, bear, cine, drag, oasis, smith, key = '', bearT = 0, cineT = 0, oaT = 0, wallT = 0;
  const fb = { on: false, x: 0, y: 0, z: 0, r: 0 }, cn = { on: false, x: 0, y: 0, z: 0 }, dg = { on: false, cx: 0, cz: 0, a: 0, y: 30 }, oa = { on: false, x: 0, y: 0, z: 0 };
  const uQ0 = { value: new THREE.Vector3() }, uQ1 = { value: new THREE.Vector3() }, uW = { value: -1 }, uAg = { value: new THREE.Vector2(1, 1) };
  const SQ = [new THREE.Vector3(), new THREE.Vector3()];
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const YAW = 'vec3 yaw(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }';
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const NT = 16; // 혜성 꼬리 마디 수

  R.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab8, BR = 0xa8683a, BL = 0xe8c49a;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });

    // ---------- 🐻🎣 연못가 낚시꾼 곰 (물은 +z 쪽) ----------
    const f = [];
    f.push(bx(0.5, 0.06, 0.4, 0, 0.32, -0.05, 0xc88a5a), bx(0.06, 0.32, 0.06, -0.2, 0.15, -0.2, 0x8a5a3a), bx(0.06, 0.32, 0.06, 0.2, 0.15, -0.2, 0x8a5a3a), bx(0.06, 0.32, 0.06, -0.2, 0.15, 0.1, 0x8a5a3a), bx(0.06, 0.32, 0.06, 0.2, 0.15, 0.1, 0x8a5a3a)); // 의자
    { const B = { aBr: 1 };
      f.push(sph(0.3, 0, 0.62, -0.02, 1, 1.05, 0.9, BR, B, 10, 7), sph(0.2, 0, 0.58, 0.12, 1, 1.1, 0.6, BL, B, 8, 5)); // 몸·배
      f.push(cyl(0.31, 0.3, 0.3, 0, 0.66, -0.02, 0x3a8aff, B, 12, true, -2.2, 4.4)); // 파란 조끼
      f.push(sph(0.25, 0, 1.06, 0.02, 1, 0.95, 0.95, BR, B, 10, 7), sph(0.12, 0, 1.0, 0.2, 1.2, 0.85, 0.8, BL, B, 8, 5), sph(0.045, 0, 1.04, 0.3, 1.2, 0.9, 1, BK, B, 5, 4)); // 머리·주둥이·코
      for (const s of [-1, 1]) { f.push(sph(0.09, s * 0.19, 1.27, 0, 1, 1, 0.6, BR, B, 7, 5), sph(0.05, s * 0.19, 1.27, 0.03, 1, 1, 0.5, BL, B, 5, 4)); // 귀
        f.push(sph(0.035, s * 0.09, 1.13, 0.22, 1, 1.2, 0.6, BK, { aBr: 1, aEy: 1 }, 4, 3), sph(0.05, s * 0.15, 1.01, 0.19, 1, 0.6, 0.5, 0xff9aa8, B, 4, 3)); // 눈·볼
        f.push(sph(0.1, s * 0.13, 0.32, 0.22, 1, 0.8, 1.4, BR, B, 6, 4), sph(0.06, s * 0.13, 0.3, 0.36, 1, 1, 0.6, BL, B, 5, 4)); } // 다리·발바닥
      f.push(cyl(0.33, 0.33, 0.03, 0, 1.24, 0.02, 0xf0d070, B, 14), cyl(0.18, 0.2, 0.14, 0, 1.31, 0.02, 0xf0d070, B, 12), cyl(0.205, 0.205, 0.04, 0, 1.27, 0.02, 0xe8403a, B, 12)); // 밀짚모자 + 빨간 띠
      f.push(sph(0.05, 0.12, 1.27, 0.2, 1.3, 0.7, 0.7, 0xff6aa8, B, 5, 4)); // 모자 꽃
      f.push(beam([-0.24, 0.72, 0.05], [-0.1, 0.6, 0.3], 0.09, BR, B), beam([0.24, 0.72, 0.05], [0.12, 0.62, 0.3], 0.09, BR, B), sph(0.07, 0, 0.6, 0.33, 1.5, 0.9, 0.9, BR, B, 6, 4)); } // 두 팔(낚싯대를 쥐어요)
    f.push(beam([0, 0, 0], [0, 1.9, 0], 0.035, 0x8a5a2a, { aRd: 1 }), cyl(0.05, 0.05, 0.12, 0.06, 0.25, 0, 0x666670, { aRd: 1 }, 8), sph(0.03, 0, 1.9, 0, 1, 1, 1, 0xff5a5a, { aRd: 1 }, 4, 3)); // 낚싯대·감개
    f.push(bx(0.012, 1, 0.012, 0, 0.5, 0, 0xf4f4f4, { aLn: 1 })); // 낚싯줄 (셰이더가 낚싯대 끝 ↔ 찌로 늘여요)
    f.push(sph(0.07, 0, 0.04, 0, 1, 1, 1, 0xff3a3a, { aBb: 1 }, 7, 5), sph(0.071, 0, 0.0, 0, 1, 0.5, 1, WH, { aBb: 1 }, 7, 4), beam([0, 0.07, 0], [0, 0.17, 0], 0.015, GD, { aBb: 1 })); // 빨강·하양 찌
    for (let j = 0; j < 2; j++) f.push({ g: new THREE.TorusGeometry(0.2, 0.015, 3, 14), m: mtx(0, 0, 0, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { aRg: j + 1, aGl: 0.9 } }); // 찌 물결
    { const A = { aCt: 1 }; f.push(sph(0.14, 0, 0, 0, 1.6, 0.9, 0.6, 0x5ab0ff, A, 8, 5), cone(0.1, 0.16, -0.27, 0, 0, 0x3a8adf, A, 0, 0, 1.5708, 4), sph(0.03, 0.14, 0.04, 0.07, 1, 1, 1, BK, A, 4, 3), sph(0.03, 0.14, 0.04, -0.07, 1, 1, 1, BK, A, 4, 3)); } // 파란 물고기
    { const A = { aCt: 2 }; f.push(bx(0.16, 0.3, 0.16, 0, 0.05, 0, 0x5aa83a, A), bx(0.3, 0.12, 0.17, 0.07, -0.14, 0, 0x5aa83a, A), bx(0.17, 0.04, 0.17, 0, 0.21, 0, 0xffd23a, A)); for (let j = 0; j < 3; j++) f.push(sph(0.03, -0.05 + j * 0.05, 0.25, 0, 1, 1, 1, 0xbfe8ff, { aCt: 2, aDr: j + 1, aGl: 1.2 }, 4, 3)); } // 초록 장화 + 물방울
    { const A = { aCt: 3, aGl: 1.6 }; for (let j = 0; j < 5; j++) { const a = j * 1.2566 + 1.5708; f.push(cone(0.08, 0.2, Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0, 0xffd23a, A, 0, 0, a - 1.5708, 4)); }
      f.push(sph(0.12, 0, 0, 0, 1, 1, 0.5, 0xffe05a, A, 8, 5), sph(0.025, -0.04, 0.03, 0.06, 1, 1, 1, BK, { aCt: 3 }, 4, 3), sph(0.025, 0.04, 0.03, 0.06, 1, 1, 1, BK, { aCt: 3 }, 4, 3), bx(0.05, 0.015, 0.01, 0, -0.03, 0.06, 0xd84a6a, { aCt: 3 })); } // 웃는 별 물고기
    for (let j = 0; j < 5; j++) f.push(cone(0.04, 0.12, 0, 0, 0, [0xffe05a, 0xff9ad0, 0x9af0ff, 0xffffff, 0xffb05a][j], { aSp: j + 1, aGl: 2 }, 0, 0, 0, 4)); // 반짝 별
    f.push(bx(0.07, 0.24, 0.05, 0, 1.75, 0.05, 0xff4a4a, { aEx: 1, aGl: 1.2 }), bx(0.07, 0.07, 0.05, 0, 1.56, 0.05, 0xff4a4a, { aEx: 1, aGl: 1.2 }), sph(0.2, 0, 1.68, 0.02, 1, 1.3, 0.3, WH, { aEx: 1 }, 10, 5)); // 느낌표 풍선
    f.push(cyl(0.16, 0.13, 0.24, 0.55, 0.12, 0.1, 0x9ab0c8, null, 12, true), cyl(0.15, 0.15, 0.02, 0.55, 0.2, 0.1, 0x5ab0ff, { aGl: 0.3 }, 12), cone(0.05, 0.1, 0.5, 0.27, 0.08, 0xff9a3a, null, 0.4, 0, 0.3, 4), cone(0.05, 0.1, 0.6, 0.28, 0.13, 0x5ab0ff, null, -0.3, 0, -0.4, 4)); // 양동이(물고기 꼬리 빼꼼)
    const fm = animLambert('fishbear', `attribute float aGl, aBr, aEy, aRd, aLn, aBb, aRg, aCt, aDr, aSp, aEx; varying float vGl; ${ROT}
      float rodA(float u){ if (u < 0.6) return 0.95 + sin(uTime * 0.9) * 0.03; if (u < 0.68) return 0.95 - (u - 0.6) / 0.08 * 0.75; if (u < 0.9) return 0.2; return 0.2 + (u - 0.9) / 0.1 * 0.75; }`,
      'vGl = aGl;', `
        float H = 12.0, u = fract(uTime / H), cyc = floor(uTime / H), kind = mod(cyc, 3.0) + 1.0, a = rodA(u);
        vec3 piv = vec3(0.0, 0.6, 0.33), tip = piv + vec3(0.0, cos(a) * 1.9, sin(a) * 1.9);
        vec3 bob = vec3(0.0, -0.08 + sin(uTime * 2.2) * 0.02, 2.05);
        if (u > 0.5 && u < 0.6) bob.y -= abs(sin(uTime * 14.0)) * 0.06 * (u - 0.5) * 10.0; // 톡톡 입질
        float fly = clamp((u - 0.6) / 0.1, 0.0, 1.0); vec3 top = vec3(0.0, 2.05, 0.75);
        vec3 cat = mix(bob, top, fly) + vec3(0.0, sin(fly * 3.1416) * 1.2, 0.0);
        if (u > 0.6 && u < 0.9) bob = cat - vec3(0.0, 0.18, 0.0); else if (u >= 0.9) bob.y -= 0.6 * (1.0 - smoothstep(0.9, 1.0, u)) * 0.0;
        float jump = (u > 0.62 && u < 0.85) ? abs(sin((u - 0.62) * 40.0)) * 0.12 : 0.0;
        if (aBr > 0.5) { transformed.y += jump; transformed.y += sin(uTime * 1.3) * 0.01 * (transformed.y - 0.3); }
        if (aEy > 0.5) { float bl = step(0.95, fract(uTime / 3.1)); float wide = (u > 0.6 && u < 0.8) ? 1.0 : 0.0; transformed.y = mix(transformed.y, 1.13, bl * 0.85); transformed *= 1.0 + wide * 0.0; }
        if (aRd > 0.5) { vec2 q = rot(transformed.yz, -a); transformed.yz = q; transformed += piv; transformed.y += jump; }
        if (aLn > 0.5) { float t = transformed.y; vec3 p = mix(bob + vec3(0.0, 0.08, 0.0), tip + vec3(0.0, jump, 0.0), t); p.y -= sin(t * 3.1416) * 0.12 * (u < 0.6 ? 1.0 : 0.3); transformed = vec3(transformed.x, 0.0, transformed.z) + p; }
        if (aBb > 0.5) { transformed *= 1.0 - step(0.6, u) * step(u, 0.9) * 0.0; transformed += bob; }
        if (aRg > 0.5) { float ag = fract(uTime * 0.6 + (aRg - 1.0) * 0.5); transformed *= (0.4 + ag * 1.6) * (1.0 + step(0.5, u) * step(u, 0.62) * 0.8); vGl *= 1.0 - ag; transformed += vec3(0.0, -0.06, 2.05); if (u > 0.6 && u < 0.92) transformed *= 0.0; }
        if (aCt > 0.5) { float on = step(abs(aCt - kind), 0.1) * step(0.6, u) * (1.0 - smoothstep(0.92, 0.97, u));
          transformed.xy = rot(transformed.xy, sin(uTime * 12.0) * 0.4 * step(u, 0.9)); if (aCt > 2.5) transformed.xy = rot(transformed.xy, uTime * 2.0);
          if (aDr > 0.5) { float s2 = fract(uTime * 1.3 + aDr * 0.33); transformed.y -= s2 * 0.5; transformed *= 1.0 - s2; }
          transformed *= on * (1.0 + (u > 0.7 ? 0.25 : 0.0)); transformed += cat; }
        if (aSp > 0.5) { float ag = clamp((u - 0.7) / 0.2, 0.0, 1.0), an = aSp * 1.2566 + ag * 2.0; transformed *= step(0.7, u) * (1.0 - ag) * 1.5; transformed += top + vec3(cos(an) * (0.2 + ag * 0.6), sin(an) * (0.2 + ag * 0.6), 0.1); }
        if (aEx > 0.5) { float on = step(0.52, u) * step(u, 0.68); transformed = vec3(0.0, 1.68, 0.0) + (transformed - vec3(0.0, 1.68, 0.0)) * on * (1.0 + 0.15 * sin(uTime * 20.0)); transformed.y += jump; transformed.x += 0.32; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 2.4) * 0.3);'], THREE.DoubleSide);
    bear = new THREE.Mesh(merge(f, ['aGl', 'aBr', 'aEy', 'aRd', 'aLn', 'aBb', 'aRg', 'aCt', 'aDr', 'aSp', 'aEx']), fm); bear.frustumCulled = false; bear.visible = false; scene.add(bear);

    // ---------- 🎬 밤 풀밭 그림자 영화관 (천은 -z, 나를 보는 쪽 +z) ----------
    const v = [], SH = 0x2a2036;
    for (const s of [-1, 1]) v.push(beam([s * 1.75, 0, -1.6], [s * 1.75, 2.9, -1.6], 0.12, 0x8a5a3a), sph(0.1, s * 1.75, 2.95, -1.6, 1, 1, 1, GD, { aGl: 1.4 }, 6, 4)); // 기둥 + 금빛 꼭지
    v.push(bx(3.6, 0.1, 0.1, 0, 2.85, -1.6, 0x8a5a3a));
    v.push(bx(3.3, 2.0, 0.03, 0, 1.75, -1.62, 0xfff6dc, { aSc: 1, aGl: 1 })); // 하얀 천
    for (let j = 0; j < 9; j++) v.push(cone(0.08, 0.16, -1.6 + j * 0.4, 2.72, -1.56, RB[j % 7], { aGl: 0.8 }, Math.PI, 0, 0, 3)); // 위 삼각 깃발
    // 그림자 (천 바로 앞) — 1 토끼, 2 새, 3 둥근 달 + 구름
    { const A = { aSh: 1 }; v.push(sph(0.26, 0, 0.25, 0, 1.25, 0.9, 0.05, SH, A, 8, 5), sph(0.16, 0.28, 0.48, 0, 1, 1, 0.05, SH, A, 8, 5), sph(0.06, 0.44, 0.48, 0, 1, 1, 0.05, SH, A, 5, 3), sph(0.08, -0.33, 0.3, 0, 1, 1, 0.05, SH, A, 5, 3));
      v.push(sph(0.06, 0.24, 0.8, 0, 0.8, 3, 0.05, SH, { aSh: 1, aEr: 1 }, 5, 4), sph(0.06, 0.34, 0.78, 0, 0.8, 3, 0.05, SH, { aSh: 1, aEr: 2 }, 5, 4)); }
    { const A = { aSh: 2 }; v.push(sph(0.2, 0, 0, 0, 1.4, 0.8, 0.05, SH, A, 8, 5), sph(0.12, 0.28, 0.08, 0, 1, 1, 0.05, SH, A, 6, 4), cone(0.06, 0.14, 0.44, 0.06, 0, SH, A, 0, 0, -1.5708, 3), cone(0.12, 0.26, -0.36, 0.02, 0, SH, A, 0, 0, 1.5708, 3));
      v.push(bx(0.5, 0.04, 0.03, 0, 0, 0, SH, { aSh: 2, aWg: 1 }), bx(0.5, 0.04, 0.03, 0, 0, 0, SH, { aSh: 2, aWg: -1 })); }
    { const A = { aSh: 3 }; v.push(sph(0.32, 0, 0, 0, 1, 1, 0.05, 0xffe9a0, { aSh: 3, aGl: 1.5 }, 12, 6)); for (let j = 0; j < 3; j++) v.push(sph(0.2, -0.3 + j * 0.25, -0.2 + (j % 2) * 0.06, 0.01, 1.3, 0.8, 0.05, SH, Object.assign({ aCl: 1 }, A), 7, 4)); }
    // 영사기 (+z 1.6 그루터기 위)
    v.push(cyl(0.3, 0.35, 0.5, 0, 0.25, 1.7, 0x9a6a3a, null, 10), cyl(0.3, 0.3, 0.02, 0, 0.51, 1.7, 0xd8b080, null, 10));
    v.push(bx(0.36, 0.28, 0.42, 0, 0.66, 1.7, 0x5a5a8a), cyl(0.09, 0.11, 0.14, 0, 0.66, 1.43, 0x3a3a4a, null, 10), cyl(0.08, 0.08, 0.02, 0, 0.66, 1.36, 0xfff4c0, { aGl: 3 }, 10));
    for (const z of [1.55, 1.85]) v.push({ g: new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), m: mtx(0, 0.98, z, 0, 0, Math.PI / 2), c: 0x3a3a44, a: { aRl: z } }, bx(0.05, 0.28, 0.05, 0, 0.98, z, 0xc8c8d0, { aRl: z })); // 필름 감개 둘
    for (let j = 0; j < 10; j++) v.push(sph(0.04, 0, 0, 0, 1, 1, 1, 0xfff4c0, { aMo: j + 1, aGl: 2.4 }, 4, 3)); // 빛 알갱이 (영사기 → 천)
    // 관객: 통나무 의자 + 곰·토끼·고양이 (천을 보며 앉아요)
    v.push({ g: new THREE.CylinderGeometry(0.22, 0.22, 3.0, 10), m: mtx(0, 0.22, 0.55, 0, 0, Math.PI / 2), c: 0x8a5a3a }, { g: new THREE.CylinderGeometry(0.2, 0.2, 0.02, 10), m: mtx(1.51, 0.22, 0.55, 0, 0, Math.PI / 2), c: 0xd8b080 });
    const fan = (k, x) => { const A = { aAu: k }, q = [], c0 = [0xa8683a, 0xf4f0f0, 0xffa64a][k - 1], c1 = [0xe8c49a, 0xffd0dc, 0xfff0d8][k - 1];
      q.push(sph(0.22, x, 0.62, 0.55, 1, 1.05, 0.9, c0, A, 9, 6));
      const H = { aAu: k, aHd: 1 }; q.push(sph(0.19, x, 0.98, 0.55, 1, 0.95, 0.95, c0, H, 9, 6), sph(0.09, x, 0.94, 0.4, 1.2, 0.8, 0.8, c1, H, 6, 4)); // 머리 (얼굴은 천 쪽 -z)
      for (const s of [-1, 1]) { q.push(sph(0.03, x + s * 0.07, 1.02, 0.39, 1, 1.2, 0.6, BK, H, 4, 3), sph(0.04, x + s * 0.12, 0.94, 0.4, 1, 0.6, 0.5, PK, H, 4, 3));
        if (k === 1) q.push(sph(0.07, x + s * 0.15, 1.15, 0.55, 1, 1, 0.6, c0, H, 6, 4));
        else if (k === 2) q.push(sph(0.055, x + s * 0.07, 1.3, 0.55, 0.8, 2.6, 0.6, c0, H, 6, 4));
        else q.push(cone(0.065, 0.15, x + s * 0.1, 1.17, 0.55, c0, H, 0, 0, -s * 0.25, 4)); }
      return q; };
    v.push(...fan(1, -0.8), ...fan(2, 0), ...fan(3, 0.8));
    v.push(cyl(0.13, 0.1, 0.26, 0.42, 0.57, 0.55, 0xe83a3a, null, 10, true), cyl(0.131, 0.101, 0.26, 0.42, 0.57, 0.55, WH, null, 10, true, 0, 1.0), cyl(0.131, 0.101, 0.26, 0.42, 0.57, 0.55, WH, null, 10, true, 2.1, 1.0), cyl(0.131, 0.101, 0.26, 0.42, 0.57, 0.55, WH, null, 10, true, 4.2, 1.0)); // 팝콘 통(빨강·하양 줄)
    for (let j = 0; j < 5; j++) v.push(sph(0.07, 0.42 + (j - 2) * 0.04, 0.72, 0.55 + (j % 2) * 0.04, 1, 0.9, 1, 0xfff4d0, null, 5, 4));
    for (let j = 0; j < 6; j++) v.push(sph(0.045, 0, 0, 0, 1, 0.9, 1, 0xfff0c0, { aPc: j + 1, aGl: 0.5 }, 5, 4)); // 톡톡 튀는 팝콘
    for (let j = 0; j < 8; j++) v.push(sph(0.035, 0, 0, 0, 1, 1, 1, 0xd8ff7a, { aFf: j + 1, aGl: 2.4 }, 4, 3)); // 반딧불
    const vm = animLambert('shadowcine', `attribute float aGl, aSc, aSh, aEr, aWg, aCl, aRl, aMo, aAu, aHd, aPc, aFf; varying float vGl; ${YAW} ${ROT}`, 'vGl = aGl; if (aSc > 0.5) vGl = 0.9 + 0.12 * sin(uTime * 23.0) * sin(uTime * 7.0);', `
        float sc = mod(floor(uTime / 9.0), 3.0) + 1.0, sf = fract(uTime / 9.0);
        if (aSh > 0.5) { float on = step(abs(aSh - sc), 0.1), px = mix(-1.25, 1.25, sf), py = 1.1;
          if (aSh < 1.5) { float hop = abs(sin(sf * 3.1416 * 6.0)); py = 0.85 + hop * 0.55; if (aEr > 0.5) transformed.xy = vec2(0.24 + (aEr - 1.0) * 0.1, 0.62) + rot(transformed.xy - vec2(0.24 + (aEr - 1.0) * 0.1, 0.62), sin(uTime * 6.0 + aEr) * 0.25); }
          else if (aSh < 2.5) { py = 1.6 + sin(sf * 12.0) * 0.2; if (aWg != 0.0) { float fl = sin(uTime * 10.0) * 0.8; transformed.xy = rot(transformed.xy + vec2(aWg * 0.25, 0.0), aWg * fl) * vec2(1.0, 1.0); } }
          else { px = mix(1.0, -1.0, sf) * 0.4; py = 1.9 - sf * 0.2; if (aCl > 0.5) transformed.x += sin(uTime * 0.8) * 0.3 + sf * 0.6; }
          float edge = smoothstep(-1.3, -1.05, px) * (1.0 - smoothstep(1.05, 1.3, px)); transformed *= on * edge; transformed += vec3(px, py, -1.585); }
        if (aRl > 0.5) { vec2 q = rot(transformed.zy - vec2(aRl, 0.98), uTime * 3.0); transformed.zy = vec2(aRl, 0.98) + q; }
        if (aMo > 0.5) { float s2 = fract(uTime * 0.45 + aMo * 0.1); vec3 a0 = vec3(0.0, 0.66, 1.35), a1 = vec3(sin(aMo * 2.7) * 1.3, 1.2 + cos(aMo * 1.9) * 0.7, -1.55); transformed *= sin(s2 * 3.1416) * 1.2; transformed += mix(a0, a1, s2); }
        if (aAu > 0.5) { float k = aAu, lk = step(0.88, fract(uTime / 7.0 + k * 0.31)), bob = abs(sin(uTime * 2.5 + k)) * 0.03;
          if (aHd > 0.5) { vec3 c = vec3((k - 2.0) * 0.8, 0.9, 0.55); transformed = c + yaw(transformed - c, lk * 2.8 * (k < 2.5 ? 1.0 : -1.0)); }
          transformed.y += bob + lk * abs(sin(uTime * 12.0)) * 0.04; }
        if (aPc > 0.5) { float s2 = fract(uTime * 0.8 + aPc * 0.17); transformed *= 1.0 - smoothstep(0.85, 1.0, s2); transformed += vec3(0.42 + sin(aPc * 2.3) * 0.15 * s2, 0.75 + sin(s2 * 3.1416) * 0.45, 0.55 + cos(aPc * 1.7) * 0.15 * s2); }
        if (aFf > 0.5) transformed += vec3(sin(uTime * 0.4 + aFf * 1.3) * 2.2, 1.2 + sin(uTime * 0.7 + aFf * 2.1) * 0.7, cos(uTime * 0.33 + aFf * 0.9) * 1.6);`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.08 + uNight * 0.1 + min(vGl, 3.0) * (0.15 + uNight * 0.35));'], THREE.DoubleSide);
    cine = new THREE.Mesh(merge(v, ['aGl', 'aSc', 'aSh', 'aEr', 'aWg', 'aCl', 'aRl', 'aMo', 'aAu', 'aHd', 'aPc', 'aFf']), vm); cine.frustumCulled = false; cine.visible = false; scene.add(cine);

    // ---------- 🐉☄️ 혜성 연을 끄는 꼬마 용 형제 (+x 로 날아요, 연은 뒤 -x) ----------
    const d = [];
    const baby = (k, z) => { const A = { aDg: k }, c0 = k === 1 ? 0x5ad06a : 0xb07aff, c1 = k === 1 ? 0xd8f8a0 : 0xffd8f0, q = [];
      q.push(sph(0.42, 0, 0, z, 1.3, 0.9, 0.85, c0, A, 10, 7), sph(0.3, 0.06, -0.08, z, 1.2, 0.8, 0.8, c1, A, 8, 5)); // 몸·배
      q.push(sph(0.34, 0.55, 0.35, z, 1, 0.95, 0.95, c0, A, 10, 7), sph(0.2, 0.82, 0.28, z, 1, 0.75, 0.9, c1, A, 8, 5)); // 머리·주둥이
      for (const s of [-1, 1]) { q.push(sph(0.08, 0.76, 0.48, z + s * 0.14, 1, 1.15, 0.7, WH, A, 6, 4), sph(0.045, 0.81, 0.48, z + s * 0.15, 1, 1.2, 0.7, BK, A, 4, 3), sph(0.06, 0.74, 0.3, z + s * 0.22, 1, 0.6, 0.5, PK, A, 4, 3)); // 눈·볼
        q.push(cone(0.06, 0.2, 0.48, 0.7, z + s * 0.13, GD, A, 0, 0, 0.35, 4)); // 뿔
        q.push(bx(0.6, 0.04, 0.55, 0, 0.25, z + s * 0.4, c1, { aDg: k, aWg: s }), bx(0.06, 0.06, 0.6, 0.25, 0.27, z + s * 0.42, c0, { aDg: k, aWg: s })); } // 날개
      for (let j = 0; j < 3; j++) q.push(cone(0.07, 0.15, -0.1 - j * 0.25, 0.38 - j * 0.04, z, k === 1 ? 0xffb03a : 0x6ae8ff, A, 0, 0, 0.2, 4)); // 등 가시
      q.push(cone(0.18, 0.7, -0.72, -0.02, z, c0, A, 0, 0, 1.75, 6), cone(0.1, 0.16, -1.1, 0.0, z, k === 1 ? 0xffb03a : 0x6ae8ff, A, 0, 0, 1.75, 4)); // 꼬리
      if (k === 1) q.push(cyl(0.13, 0.13, 0.04, 0.5, 0.66, z, 0xe8403a, A, 10), cyl(0.08, 0.1, 0.12, 0.5, 0.74, z, 0xe8403a, A, 10)); // 형: 빨간 모자
      else q.push(sph(0.06, 0.45, 0.66, z - 0.1, 1.4, 0.8, 0.6, 0xff6ab0, A, 5, 4), sph(0.06, 0.45, 0.66, z + 0.02, 1.4, 0.8, 0.6, 0xff6ab0, A, 5, 4)); // 동생: 분홍 리본
      q.push(beam([0.2, -0.2, z], [-0.15, -0.45, z], 0.07, c0, A), sph(0.06, -0.17, -0.47, z, 1, 1, 1, c1, A, 5, 4)); // 줄 잡은 손
      return q; };
    d.push(...baby(1, -0.75), ...baby(2, 0.75));
    for (const z of [-0.75, 0.75]) d.push(beam([-0.17, -0.47, z], [-4.0, 0.9, 0], 0.025, 0xf4f4f4, { aSt: 1 })); // 연줄 둘
    { const A = { aKt: 1, aGl: 2.4 }; for (let j = 0; j < 5; j++) { const a = j * 1.2566; d.push(cone(0.22, 0.6, -4.1 + Math.cos(a) * 0.4, 1.0 + Math.sin(a) * 0.4, 0, 0xffe05a, A, 0, 0, a - 1.5708, 4)); }
      d.push(sph(0.48, -4.1, 1.0, 0, 1, 1, 0.45, 0xfff08a, A, 10, 7), sph(0.07, -3.95, 1.1, 0.2, 1, 1.2, 0.6, BK, { aKt: 1 }, 4, 3), sph(0.07, -4.25, 1.1, 0.2, 1, 1.2, 0.6, BK, { aKt: 1 }, 4, 3), bx(0.16, 0.04, 0.02, -4.1, 0.88, 0.22, 0xd84a6a, { aKt: 1 }), sph(0.06, -3.85, 0.95, 0.2, 1, 0.6, 0.5, PK, { aKt: 1 }, 4, 3), sph(0.06, -4.35, 0.95, 0.2, 1, 0.6, 0.5, PK, { aKt: 1 }, 4, 3)); } // 웃는 별 머리
    for (let j = 0; j < NT; j++) for (let r = 0; r < 3; r++) d.push(bx(0.5, 0.16, 0.06, 0, (1 - r) * 0.17, 0, RB[(j + r * 2) % 7], { aTl: j + 1, aGl: 1.1 + (j % 3) * 0.3 })); // 일곱 색 꼬리 리본(세 줄)
    for (let j = 0; j < 10; j++) d.push(sph(0.08, 0, 0, 0, 1, 1, 1, [0xffffff, 0xffe05a, 0xff9ad0, 0x9af0ff][j % 4], { aDs: j + 1, aGl: 2.6 }, 4, 3)); // 별가루
    const dm = animLambert('cometdragons', `attribute float aGl, aDg, aWg, aSt, aKt, aTl, aDs; varying float vGl; ${ROT}
      vec3 tailP(float i){ float s = i * 0.5; return vec3(-4.55 - s, 1.0 + sin(uTime * 3.0 - i * 0.55) * (0.08 + i * 0.03) - i * 0.06, cos(uTime * 2.2 - i * 0.45) * (0.05 + i * 0.035)); }`, 'vGl = aGl;', `
        vec3 kd = vec3(0.0, sin(uTime * 1.1) * 0.25, cos(uTime * 0.9) * 0.3);
        if (aDg > 0.5) { float k = aDg, fl = sin(uTime * 9.0 + k * 1.3); transformed.y += sin(uTime * 2.0 + k * 2.0) * 0.18;
          if (aWg != 0.0) { vec2 q = vec2(transformed.y - 0.25, transformed.z - (k < 1.5 ? -0.75 : 0.75)); q = rot(q, aWg * fl * 0.6); transformed.y = q.x + 0.25; transformed.z = q.y + (k < 1.5 ? -0.75 : 0.75); } }
        if (aSt > 0.5) { float t = clamp((-transformed.x - 0.17) / 3.83, 0.0, 1.0); transformed += kd * t; transformed.y -= sin(t * 3.1416) * 0.25; }
        if (aKt > 0.5) { transformed.xy = vec2(-4.1, 1.0) + rot(transformed.xy - vec2(-4.1, 1.0), sin(uTime * 1.7) * 0.15); transformed += kd; }
        if (aTl > 0.5) { float i = aTl - 1.0; vec3 p0 = tailP(i), p1 = tailP(i + 1.0); vec2 dd = normalize(p1.xy - p0.xy); float an = atan(dd.y, dd.x) + 3.1416;
          transformed.xy = rot(transformed.xy, an); transformed *= 1.0 - i / ${NT}.0 * 0.45; transformed += (p0 + p1) * 0.5 + kd * (1.0 - i / ${NT}.0 * 0.5); }
        if (aDs > 0.5) { float s2 = fract(uTime * 0.5 + aDs * 0.1); transformed *= (1.0 - s2) * (0.6 + 0.6 * sin(uTime * 9.0 + aDs)); transformed += vec3(-4.4 - s2 * 7.0, 1.0 + sin(aDs * 2.1) * 0.6 - s2 * 0.8, cos(aDs * 1.7) * 0.6) + kd; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.2 + min(vGl, 2.6) * 0.3);'], THREE.DoubleSide);
    dm.fog = false;
    drag = new THREE.Mesh(merge(d, ['aGl', 'aDg', 'aWg', 'aSt', 'aKt', 'aTl', 'aDs']), dm); drag.frustumCulled = false; drag.visible = false; scene.add(drag);

    // ---------- 🌴🐪 사막 오아시스 + 낙타 대상 + 미어캣 (가운데 0, 낙타는 반지름 4.6 원을 돌아요) ----------
    const o = [], SD = 0xe8c87a;
    o.push(cyl(1.8, 1.9, 0.08, 0, 0.02, 0, 0xd8b868), cyl(1.55, 1.55, 0.06, 0, 0.06, 0, 0x3ab8e8, { aGl: 0.7, aWt: 1 }, 18)); // 샘
    for (let j = 0; j < 12; j++) { const a = j * 0.5236; o.push(sph(0.2 + (j % 3) * 0.05, Math.cos(a) * 1.7, 0.08, Math.sin(a) * 1.7, 1.2, 0.6, 1, j % 2 ? 0xc8b8a0 : 0xa8a090, null, 6, 4)); } // 돌 둘레
    for (let j = 0; j < 2; j++) o.push({ g: new THREE.TorusGeometry(0.5, 0.02, 3, 16), m: mtx(0, 0.1, 0, Math.PI / 2, 0, 0), c: 0xdff4ff, a: { aRg: j + 1, aGl: 0.9 } });
    for (let j = 0; j < 4; j++) { const a = j * 1.5708 + 0.4; o.push({ g: new THREE.CircleGeometry(0.22, 8), m: mtx(Math.cos(a) * 0.9, 0.1, Math.sin(a) * 0.9, -Math.PI / 2, 0, 0), c: 0x4ab84a }, sph(0.06, Math.cos(a) * 0.9, 0.14, Math.sin(a) * 0.9, 1, 0.8, 1, 0xff8ad0, null, 5, 4)); } // 연잎·꽃
    const palm = (x, z, lean, ry, A) => { const q = []; let px = x, py = 0, pz = z; const dx = Math.cos(ry) * lean, dz = Math.sin(ry) * lean;
      for (let j = 0; j < 7; j++) { const nx = px + dx * (0.3 + j * 0.06), ny = py + 0.55, nz = pz + dz * (0.3 + j * 0.06); q.push(beam([px, py, pz], [nx, ny, nz], 0.22 - j * 0.015, j % 2 ? 0x9a6a3a : 0x8a5a2a, A)); px = nx; py = ny; pz = nz; }
      for (let j = 0; j < 7; j++) { const a = j * 0.8976; q.push(bx(1.5, 0.05, 0.38, px + Math.cos(a) * 0.75, py - 0.12, pz + Math.sin(a) * 0.75, j % 2 ? 0x3ab84a : 0x5ad04a, Object.assign({ aFr: j + 1 }, A), 0, -a, -0.3)); }
      for (let j = 0; j < 3; j++) { const a = j * 2.1; q.push(sph(0.14, px + Math.cos(a) * 0.18, py - 0.2, pz + Math.sin(a) * 0.18, 1, 1, 1, 0x7a4a2a, A, 6, 4)); } // 코코넛
      PT.push([px, py, pz]); return q; };
    const PT = []; o.push(...palm(1.9, -0.6, 0.35, 0.3, { aPm: 1 }), ...palm(-1.7, -1.3, 0.45, 3.4, { aPm: 2 }));
    const v3 = a => `vec3(${a.map(n => n.toFixed(3)).join(', ')})`;
    const camel = (k) => { const A = { aCm: k }, q = [], c0 = [0xd8a868, 0xc89858, 0xe0b878][k - 1];
      q.push(sph(0.5, 0, 1.1, 0, 1.4, 0.75, 0.75, c0, A, 10, 6), sph(0.24, 0.25, 1.48, 0, 1, 1.1, 0.95, c0, A, 8, 5), sph(0.24, -0.35, 1.48, 0, 1, 1.1, 0.95, c0, A, 8, 5)); // 몸·쌍봉
      q.push(beam([0.6, 1.2, 0], [0.9, 1.75, 0], 0.2, c0, A), sph(0.18, 0.98, 1.85, 0, 1.4, 0.9, 0.9, c0, A, 8, 5), sph(0.1, 1.2, 1.8, 0, 1, 0.9, 1, 0xe8c898, A, 6, 4)); // 목·머리·주둥이
      for (const s of [-1, 1]) { q.push(sph(0.035, 1.03, 1.92, s * 0.13, 1, 1.2, 0.6, BK, A, 4, 3), sph(0.05, 0.9, 2.0, s * 0.11, 0.7, 1, 0.6, c0, A, 4, 3)); // 눈·귀
        for (const fz of [0.45, -0.45]) q.push(beam([fz, 0.9, s * 0.2], [fz, 0.06, s * 0.2], 0.12, c0, { aCm: k, aLg: s * (fz > 0 ? 1 : -1) }), sph(0.08, fz, 0.05, s * 0.2, 1.3, 0.6, 1.1, 0x8a6a4a, { aCm: k, aLg: s * (fz > 0 ? 1 : -1) }, 5, 3)); } // 다리
      q.push(beam([-0.68, 1.15, 0], [-0.8, 0.75, 0], 0.05, c0, A), sph(0.06, -0.8, 0.72, 0, 1, 1.5, 1, 0x7a5a3a, A, 4, 3)); // 꼬리
      q.push(bx(0.6, 0.06, 0.82, -0.05, 1.42, 0, [0xe8403a, 0x3a8aff, 0xffb02a][k - 1], A), bx(0.62, 0.04, 0.84, -0.05, 1.37, 0, GD, A)); // 무늬 담요
      q.push(sph(0.06, 0.72, 1.4, 0.13, 1, 1, 1, GD, { aCm: k, aGl: 1 }, 5, 4), sph(0.06, 0.72, 1.4, -0.13, 1, 1, 1, GD, { aCm: k, aGl: 1 }, 5, 4)); // 목 방울
      return q; };
    o.push(...camel(1), ...camel(2), ...camel(3));
    { const A = { aCm: 1, aRd: 1 }; o.push(sph(0.2, -0.05, 1.75, 0, 1, 1.1, 0.9, 0xff8a3a, A, 8, 5), sph(0.17, 0.02, 2.08, 0, 1, 0.95, 0.9, 0xff8a3a, A, 8, 5), sph(0.08, 0.18, 2.02, 0, 1.3, 0.7, 0.8, WH, A, 5, 4), sph(0.03, 0.27, 2.03, 0, 1, 1, 1, BK, A, 4, 3));
      for (const s of [-1, 1]) o.push(cone(0.07, 0.18, 0.0, 2.26, s * 0.09, 0xff8a3a, A, 0, 0, 0, 4), sph(0.025, 0.14, 2.12, s * 0.07, 1, 1.2, 0.6, BK, A, 4, 3));
      o.push(sph(0.19, -0.02, 2.2, 0, 1, 0.55, 1, WH, A, 8, 4), sph(0.05, 0.12, 2.25, 0, 1, 1, 1, 0xff3a6a, { aCm: 1, aRd: 1, aGl: 1.4 }, 5, 4), beam([-0.22, 1.7, 0.1], [-0.4, 1.95, 0.15], 0.04, WH, A)); } // 여우 대장(하얀 터번·보석)
    { const A = { aCm: 2, aRd: 1 }; o.push(sph(0.13, -0.05, 1.68, 0, 0.9, 1.4, 0.8, 0xd8b080, A, 8, 5), sph(0.11, -0.03, 1.98, 0, 1, 1.05, 0.9, 0xd8b080, A, 8, 5), sph(0.035, 0.06, 2.0, 0.05, 1, 1, 1, 0x3a2a1a, A, 4, 3), sph(0.035, 0.06, 2.0, -0.05, 1, 1, 1, 0x3a2a1a, A, 4, 3), cyl(0.12, 0.14, 0.03, -0.03, 2.07, 0, 0xf0d070, A, 10), cyl(0.07, 0.08, 0.07, -0.03, 2.11, 0, 0xf0d070, A, 10)); } // 미어캣 손님(밀짚모자)
    { const A = { aCm: 3 }; for (const s of [-1, 1]) o.push(bx(0.42, 0.42, 0.22, -0.05, 1.3, s * 0.5, s > 0 ? 0xff6ab0 : 0x5ad0a8, A), bx(0.44, 0.06, 0.23, -0.05, 1.3, s * 0.5, GD, A)); o.push(cyl(0.12, 0.14, 0.4, -0.05, 1.7, 0, 0x7a4a2a, A, 8), sph(0.12, -0.05, 1.92, 0, 1, 0.5, 1, 0x5ad04a, A, 6, 4)); } // 짐(줄무늬 자루·항아리)
    for (let j = 0; j < 3; j++) { const a = j * 2.0 + 0.9, x = Math.cos(a) * 2.7, z = Math.sin(a) * 2.7, A = { aMk: j + 1 };
      o.push(cyl(0.2, 0.24, 0.04, x, 0.02, z, 0x7a5a3a), sph(0.13, x, 0.3, z, 0.85, 1.5, 0.8, 0xd8b080, A, 7, 5), sph(0.1, x, 0.58, z + 0.02, 1, 1.05, 0.9, 0xd8b080, A, 7, 5), sph(0.025, x + 0.04, 0.6, z + 0.09, 1, 1, 1, BK, A, 4, 3), sph(0.025, x - 0.04, 0.6, z + 0.09, 1, 1, 1, BK, A, 4, 3), sph(0.03, x, 0.55, z + 0.11, 1, 0.8, 1, 0x5a3a2a, A, 4, 3), sph(0.04, x + 0.08, 0.35, z + 0.08, 1, 1.4, 1, 0xd8b080, A, 4, 3), sph(0.04, x - 0.08, 0.35, z + 0.08, 1, 1.4, 1, 0xd8b080, A, 4, 3)); } // 미어캣 셋 (구멍에서 빼꼼)
    for (let j = 0; j < 6; j++) o.push(sph(0.05, 0, 0, 0, 1, 1, 1, 0xfff4c0, { aSa: j + 1, aGl: 1.8 }, 4, 3)); // 모래 반짝
    const om = animLambert('oasis', `attribute float aGl, aWt, aRg, aFr, aPm, aCm, aLg, aRd, aMk, aSa; varying float vGl; ${YAW} ${ROT}`, 'vGl = aGl; if (aWt > 0.5) vGl += 0.25 * sin(uTime * 2.0 + position.x * 3.0);', `
        if (aRg > 0.5) { float ag = fract(uTime * 0.4 + (aRg - 1.0) * 0.5); transformed.xz *= 0.4 + ag * 2.2; vGl *= 1.0 - ag; }
        if (aFr > 0.5) { vec3 c = aPm < 1.5 ? ${v3(PT[0])} : ${v3(PT[1])}, q = transformed - c; float sw = sin(uTime * 1.6 + aFr * 0.9 + aPm) * 0.08; q.y += length(q.xz) * sw; transformed = c + q; }
        if (aCm > 0.5) { float k = aCm, ph = uTime * 0.16 - (k - 1.0) * 0.62, R = 4.6, st = sin(uTime * 4.0 + k);
          if (aLg != 0.0) { float hy = 0.9; vec2 q = vec2(transformed.x - (transformed.x > 0.0 ? 0.45 : -0.45), transformed.y - hy); q = rot(q, aLg * st * 0.35); transformed.x = q.x + (transformed.x > 0.0 ? 0.45 : -0.45); transformed.y = q.y + hy; }
          float bob = abs(st) * 0.05; transformed.y += bob; if (aRd > 0.5) transformed.y += abs(st) * 0.04;
          transformed = yaw(transformed, ph + 1.5708) * 0.85; transformed += vec3(cos(ph) * R, 0.0, -sin(ph) * R); }
        if (aMk > 0.5) { float s2 = fract(uTime / 6.0 + aMk * 0.33), up = smoothstep(0.0, 0.08, s2) * (1.0 - smoothstep(0.6, 0.7, s2)); float ma = (aMk - 1.0) * 2.0 + 0.9; vec3 c = vec3(cos(ma) * 2.7, 0.0, sin(ma) * 2.7);
          transformed = c + yaw(transformed - c, sin(uTime * 1.5 + aMk) * 0.8 * step(0.15, s2)); transformed.y = transformed.y * up - (1.0 - up) * 0.1; }
        if (aSa > 0.5) { float a = aSa * 1.047 + uTime * 0.1; transformed *= 0.5 + 0.5 * sin(uTime * 3.0 + aSa * 2.0); transformed += vec3(cos(a) * (3.4 + sin(aSa) * 1.5), 0.12, sin(a) * (3.4 + sin(aSa) * 1.5)); }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.06 + min(vGl, 2.4) * 0.3);'], THREE.DoubleSide);
    oasis = new THREE.Mesh(merge(o, ['aGl', 'aWt', 'aRg', 'aFr', 'aPm', 'aCm', 'aLg', 'aRd', 'aMk', 'aSa']), om); oasis.frustumCulled = false; oasis.visible = false; scene.add(oasis);

    // ---------- ⚒️ 전쟁 세상 꼬마 대장장이 (편마다 하나, +z 를 보고 만들어요) ----------
    const SC = [[0x2f6fd6, 0x9ad0ff], [0xd64a4a, 0xffb0a0]], s = [], SK = 0xffd8b0;
    for (let sd = 0; sd < 2; sd++) { const X = q => Object.assign({ aSd: sd + 1 }, q), A = X({}), [c0, c1] = SC[sd];
      s.push(bx(2.6, 0.08, 1.8, 0, 0.04, 0, 0x8a7a6a, A)); // 돌 바닥
      // 화덕 (왼쪽 뒤)
      s.push(bx(0.9, 0.9, 0.8, -0.85, 0.5, -0.45, 0xb0583a, A), bx(0.92, 0.06, 0.82, -0.85, 0.96, -0.45, 0x8a4a2a, A), bx(0.46, 0.34, 0.04, -0.85, 0.42, -0.04, 0x2a1a1a, A), bx(0.3, 0.4, 0.3, -0.85, 1.2, -0.55, 0x8a4a2a, A));
      for (let j = 0; j < 3; j++) s.push(cone(0.1 - j * 0.02, 0.26 - j * 0.05, -0.85 + (j - 1) * 0.11, 0.38, -0.02, [0xff6a2a, 0xffb02a, 0xffe05a][j], X({ aFl: j + 1, aGl: 2.4 }))); // 화덕 불
      for (let j = 0; j < 4; j++) s.push(sph(0.11, 0, 0, 0, 1, 0.9, 1, 0x8a8a90, X({ aSm: j + 1 }), 6, 4)); // 연기
      // 모루 (가운데 앞)
      s.push(bx(0.36, 0.3, 0.3, 0.15, 0.25, 0.25, 0x5a5a64, A), bx(0.6, 0.14, 0.32, 0.15, 0.47, 0.25, 0x6a6a76, A), cone(0.08, 0.26, 0.55, 0.47, 0.25, 0x6a6a76, A, 0, 0, -1.5708, 6));
      s.push(bx(0.42, 0.04, 0.08, 0.15, 0.56, 0.25, 0xff7a2a, X({ aHt: 1, aGl: 1.8 }))); // 달군 칼날
      for (let j = 0; j < 8; j++) s.push(sph(0.035, 0, 0, 0, 1, 1, 1, j % 2 ? 0xffe05a : 0xff8a2a, X({ aSp: j + 1, aGl: 3 }), 4, 3)); // 불꽃
      // 칼 걸이 (오른쪽 뒤) — 시대가 오를수록 반짝
      s.push(bx(1.0, 0.08, 0.08, 0.95, 1.05, -0.6, 0x8a5a3a, A), bx(0.08, 1.05, 0.08, 0.5, 0.53, -0.6, 0x8a5a3a, A), bx(0.08, 1.05, 0.08, 1.4, 0.53, -0.6, 0x8a5a3a, A));
      for (let j = 0; j < 3; j++) { const x = 0.7 + j * 0.25; s.push(bx(0.07, 0.62, 0.02, x, 0.62, -0.55, 0xdfe6f0, X({ aSw: j + 1 })), bx(0.2, 0.04, 0.05, x, 0.95, -0.55, GD, A), bx(0.04, 0.14, 0.04, x, 1.04, -0.55, 0x8a5a3a, A)); }
      s.push(bx(0.4, 0.4, 0.06, 1.2, 0.35, 0.35, c0, A), sph(0.08, 1.2, 0.38, 0.39, 1, 1, 0.4, GD, A, 6, 4)); // 편 색 방패
      // 대장장이 (모루 뒤 -0.3, 얼굴은 +z)
      const B = X({ aBd: 1 });
      s.push(cyl(0.22, 0.26, 0.44, -0.2, 0.36, -0.25, c0, B, 10), cyl(0.23, 0.27, 0.4, -0.2, 0.34, -0.21, 0x7a4a2a, B, 10, false, -1.0, 2.0)); // 편 색 옷 + 가죽 앞치마
      s.push(bx(0.12, 0.16, 0.12, -0.3, 0.08, -0.25, 0x4a3a2a, B), bx(0.12, 0.16, 0.12, -0.1, 0.08, -0.25, 0x4a3a2a, B)); // 장화
      s.push(sph(0.22, -0.2, 0.78, -0.25, 1, 0.95, 1, SK, B, 10, 7)); // 얼굴
      for (const e of [-1, 1]) s.push(sph(0.032, -0.2 + e * 0.075, 0.82, -0.05, 1, 1.2, 0.6, BK, X({ aBd: 1, aEy: 1 }), 4, 3), sph(0.045, -0.2 + e * 0.13, 0.74, -0.06, 1, 0.6, 0.5, 0xff8aa0, B, 4, 3));
      s.push(sph(0.16, -0.2, 0.66, -0.1, 1.2, 0.8, 0.6, 0xc8783a, B, 8, 5), sph(0.04, -0.2, 0.77, -0.02, 1, 1, 1, 0xffa88a, B, 4, 3)); // 주황 수염·코
      s.push(sph(0.23, -0.2, 0.9, -0.25, 1, 0.6, 1, 0x9aa0b0, B, 10, 5), bx(0.06, 0.05, 0.3, -0.2, 1.04, -0.25, c1, B)); // 쇠 투구 + 편 색 볏
      s.push(beam([-0.4, 0.5, -0.22], [-0.42, 0.3, -0.05], 0.07, c0, B), sph(0.06, -0.42, 0.28, -0.03, 1, 1, 1, SK, B, 5, 4)); // 왼팔 (집게)
      s.push(beam([-0.42, 0.28, -0.03], [0.05, 0.56, 0.22], 0.025, 0x3a3a44, B)); // 집게
      { const H = X({ aHm: 1 }); s.push(beam([0, 0, 0], [0, -0.4, 0.15], 0.07, c0, H), sph(0.065, 0, -0.42, 0.16, 1, 1, 1, SK, H, 5, 4), beam([0, -0.42, 0.16], [0, -0.42, 0.62], 0.035, 0x8a5a3a, H), bx(0.13, 0.13, 0.24, 0, -0.42, 0.66, 0x5a5a64, H)); } // 오른팔 + 망치 (어깨에서 돌아요)
      // 번쩍 든 칼 (이겼을 때)
      s.push(bx(0.08, 0.7, 0.03, 0, 0.35, 0, 0xeaf2ff, X({ aWs: 1, aGl: 1.6 })), bx(0.24, 0.05, 0.06, 0, 0.0, 0, GD, X({ aWs: 1 })));
      for (let j = 0; j < 6; j++) s.push(cone(0.05, 0.14, 0, 0, 0, [0xffe05a, 0xffffff, 0x9af0ff][j % 3], X({ aWk: j + 1, aGl: 2.4 }), 0, 0, 0, 4)); // 칼 반짝 별
    }
    const smm = withU(animLambert('blacksmith', `uniform vec3 uQ0, uQ1; uniform float uW; uniform vec2 uAg; attribute float aGl, aSd, aFl, aSm, aHt, aSp, aSw, aBd, aEy, aHm, aWs, aWk; varying float vGl; ${ROT} ${YAW}`,
      `float sd = aSd - 1.0, ag = sd < 0.5 ? uAg.x : uAg.y, win = step(abs(uW - sd), 0.1), hp = fract(uTime / 0.9 + sd * 0.37); vGl = aGl * (aFl > 0.5 ? 0.7 + 0.3 * sin(uTime * 17.0 + aFl * 2.0) : 1.0);
       if (aHt > 0.5) vGl *= 0.6 + 0.8 * (1.0 - hp); if (aSw > 0.5) vGl = (ag - 1.0) * 0.45 * (0.5 + 0.5 * sin(uTime * 3.0 + aSw * 2.0));`, `
        if (aSd > 0.5) {
          if (aFl > 0.5) { transformed.y = 0.26 + (transformed.y - 0.26) * (1.0 + 0.3 * sin(uTime * 15.0 + aFl * 1.7)); }
          if (aSm > 0.5) { float s2 = fract(uTime * 0.3 + aSm * 0.25); transformed *= (0.5 + s2 * 1.8) * smoothstep(0.0, 0.1, s2) * (1.0 - smoothstep(0.7, 1.0, s2)); transformed += vec3(-0.85 + sin(s2 * 6.0 + aSm) * 0.2 + s2 * 0.4, 1.45 + s2 * 1.6, -0.55); }
          float lift = hp < 0.7 ? smoothstep(0.0, 0.7, hp) : 1.0 - smoothstep(0.7, 0.8, hp), ha = mix(0.15, -2.0, lift) * (1.0 - win);
          if (aHm > 0.5) { vec2 q = rot(transformed.yz, ha); transformed.yz = q; transformed *= 1.0 - win; transformed += vec3(0.02, 0.6, -0.22); }
          if (aSp > 0.5) { float s2 = fract(hp + 0.2), an = aSp * 0.785 + sd; float v = s2 * (1.0 - win); transformed *= (1.0 - smoothstep(0.0, 0.5, s2)) * 1.3 * (1.0 - win); transformed += vec3(0.15 + cos(an) * v * 1.1, 0.6 + sin(an * 1.7 + 1.0) * 0.2 + v * 1.2 - v * v * 1.6, 0.3 + sin(an) * v * 0.9); }
          if (aWs > 0.5 || aWk > 0.5) { vec3 hand = vec3(0.05, 1.25 + abs(sin(uTime * 6.0)) * 0.15, -0.15);
            if (aWk > 0.5) { float a = aWk * 1.047 + uTime * 2.0; transformed *= 0.7 + 0.5 * sin(uTime * 8.0 + aWk); transformed += vec3(cos(a) * 0.3, 0.45 + sin(a) * 0.3, 0.05); }
            transformed *= win; transformed += hand; }
          if (aEy > 0.5) { float bl = step(0.94, fract(uTime / 3.4 + sd * 0.4)); transformed.y = mix(transformed.y, 0.82, bl * 0.85); }
          if (aBd > 0.5 || aHm > 0.5) transformed.y += win * abs(sin(uTime * 6.0)) * 0.2 + (1.0 - win) * step(0.7, hp) * step(hp, 0.78) * -0.02;
          transformed = yaw(transformed, sd < 0.5 ? 1.5708 : -1.5708) * 1.45; transformed += sd < 0.5 ? uQ0 : uQ1; }`,
      ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.1 + uNight * 0.1 + min(vGl, 3.0) * (0.3 + uNight * 0.3));'], THREE.DoubleSide), { uQ0, uQ1, uW, uAg });
    smith = new THREE.Mesh(merge(s, ['aGl', 'aSd', 'aFl', 'aSm', 'aHt', 'aSp', 'aSw', 'aBd', 'aEy', 'aHm', 'aWs', 'aWk']), smm); smith.frustumCulled = false; smith.visible = false; scene.add(smith);
  };

  // 곰 자리: 땅이 물 높이와 같은 물가 칸, 앞(+z 쪽) 1~3칸이 물 (다른 물가 장식과 떨어진 곳)
  const near = (x, z, r) => { for (const q of [G.Mill && G.Mill._m && G.Mill._m().ml, G.Melody && G.Melody._m().pk, G.Drift && G.Drift._m().bp, G.Gold && G.Gold._m().rf, G.Eve && G.Eve._m().ps]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < r) return true; return false; };
  function findBear(me) {
    let b = null, bd = 1e9; const x0 = Math.floor(me.x), z0 = Math.floor(me.z), sea = G.W.SEA;
    for (let x = x0 - 26; x <= x0 + 26; x++) for (let z = z0 - 26; z <= z0 + 26; z++) { const d = Math.hypot(x - me.x, z - me.z); if (d < 5 || d >= bd) continue;
      const y = K.grassAt(x + 0.5, z + 0.5) >= 0 ? K.grassAt(x + 0.5, z + 0.5) : sandAt(x + 0.5, z + 0.5); if (y !== sea + 1) continue;
      for (let k = 0; k < 4; k++) { const dx = [0, 1, 0, -1][k], dz = [1, 0, -1, 0][k];
        if (K.isWaterTop(x + 0.5 + dx, z + 0.5 + dz) && K.isWaterTop(x + 0.5 + dx * 2, z + 0.5 + dz * 2) && K.isWaterTop(x + 0.5 + dx * 3, z + 0.5 + dz * 3) && K.isWaterTop(x + 0.5 + dx * 2 + dz, z + 0.5 + dz * 2 + dx) && K.isWaterTop(x + 0.5 + dx * 2 - dz, z + 0.5 + dz * 2 - dx) && !near(x, z, 6)) { bd = d; b = [x + 0.5, y, z + 0.5, Math.atan2(dx, dz)]; break; } } }
    fb.on = !!b; if (b) { fb.x = b[0]; fb.y = b[1]; fb.z = b[2]; fb.r = b[3]; bear.position.set(fb.x - Math.sin(fb.r) * 0.1, fb.y, fb.z - Math.cos(fb.r) * 0.1); bear.rotation.y = fb.r; bear.scale.setScalar(1.25); }
  }
  function sandAt(x, z) { const w = G.W, xi = Math.floor(x), zi = Math.floor(z); if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return -1; const g = w.topSolid(xi, zi); return w.get(xi, g, zi) === w.B.SAND && !w.get(xi, g + 1, zi) ? g + 1 : -1; }
  // 평평한 자리 찾기 (내 앞쪽, 반지름 rr 안이 다 같은 높이) — at(x,z) 가 높이(없으면 -1)
  function flatAhead(me, at, rr, ds, avoid) {
    const a0 = me.yaw || 0;
    for (const d of ds) for (const da of [0.3, -0.3, 0.75, -0.75, 1.2, -1.2, 0, 1.8, -1.8, 2.6]) {
      const a = a0 + da, x = Math.floor(me.x - Math.sin(a) * d) + 0.5, z = Math.floor(me.z - Math.cos(a) * d) + 0.5, y = at(x, z); if (y < 0) continue;
      if (avoid && avoid(x, z)) continue;
      let ok = true; for (let k = 0; k < 10 && ok; k++) { const t = k / 10 * 6.2832; for (const r of rr) { const yy = at(x + Math.cos(t) * r, z + Math.sin(t) * r); if (yy !== y) { ok = false; break; } } }
      if (ok) return [x, y, z];
    }
    return null;
  }
  function findCine(me) {
    const av = (x, z) => { if (near(x, z, 7)) return true; for (const q of [G.Melody && G.Melody._m().bs, G.Merry && G.Merry._m().rp]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 8) return true;
      if (G.Treetop._m().sets.some(q => q.spot && Math.hypot(q.spot.x - x, q.spot.z - z) < 5.5)) return true; return [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near].some(f => f && f(x, z, 4)); };
    const p = flatAhead(me, K.grassAt, [1.2, 2.2, 2.6], [13, 11, 15, 10, 17, 19], av) || flatAhead(me, K.grassAt, [1.2, 2.2], [12, 10, 14, 16], null);
    cn.on = !!p; if (p) { [cn.x, cn.y, cn.z] = p; cine.position.set(cn.x, cn.y, cn.z); cine.scale.setScalar(1.2); cine.rotation.y = Math.round(Math.atan2(me.x - cn.x, me.z - cn.z) / 0.3927) * 0.3927; }
  }
  function findOasis(me) {
    const av = (x, z, r) => G.Treetop._m().sets.some(q => q.spot && Math.hypot(q.spot.x - x, q.spot.z - z) < r) || [G.Hillside && G.Hillside.near, G.Festival && G.Festival.near, G.Carnival && G.Carnival.near].some(f => f && f(x, z, r - 3));
    const p = flatAhead(me, sandAt, [1.5, 3.0, 4.6, 5.4], [16, 13, 19, 22, 11, 25, 28], (x, z) => av(x, z, 10)) || flatAhead(me, sandAt, [1.5, 3.0, 4.6], [14, 18, 22, 26], (x, z) => av(x, z, 7)) || flatAhead(me, sandAt, [1.5, 3.0, 4.6], [14, 18, 22], null);
    oa.on = !!p; if (p) { [oa.x, oa.y, oa.z] = p; oasis.position.set(oa.x, oa.y, oa.z); }
  }
  function smithSpots(w) { // 성 옆(-z 쪽) 바닥, 성 뒤쪽 반
    for (let s = 0; s < 2; s++) { const cx = (s === 0 ? 6 : w.SX - 17) + 5.5, dir = s === 0 ? 1 : -1, x = Math.floor(cx - dir * 2.5), z = Math.floor(w.SZ / 2 - 5 - 3); SQ[s].set(x + 0.5, w.topSolid(x, z) + 1, z + 0.5); }
  }

  R.update = function (dt, o) {
    if (!bear) return;
    const w = G.W, me = o.me, walk = !o.cityView, peace = w.mode !== 'war', lit = Math.min(1, o.L + 0.2), rain = G.Weather && G.Weather.kind === 'rain';
    if (key !== w.mode) { key = w.mode; fb.on = cn.on = dg.on = oa.on = false; bearT = cineT = oaT = wallT = 0; }
    // 🐻 낚시꾼 곰 (왕국·창조 낮·저녁, 비 올 땐 쉬어요)
    const bOn = peace && walk && !rain && o.night < 0.6;
    if (bOn) { bearT -= dt; if (bearT <= 0) { bearT = 3; if (!fb.on || Math.hypot(fb.x - me.x, fb.z - me.z) > 40 || !K.isWaterTop(fb.x + Math.sin(fb.r) * 2, fb.z + Math.cos(fb.r) * 2)) findBear(me); } }
    bear.visible = bOn && fb.on && K.inView(o, fb.x, fb.y + 1, fb.z, 4);
    if (bear.visible) bear.material.color.setScalar(Math.max(0.55, lit));
    // 🎬 그림자 영화관 (왕국·창조 밤)
    const cOn = peace && walk && o.night > 0.45;
    if (cOn) { cineT -= dt; if (cineT <= 0) { cineT = 3; if (!cn.on || Math.hypot(cn.x - me.x, cn.z - me.z) > 42 || K.grassAt(cn.x, cn.z) !== cn.y) findCine(me); } } else cn.on = false;
    cine.visible = cOn && cn.on && K.inView(o, cn.x, cn.y + 1.5, cn.z, 5);
    if (cine.visible) cine.material.color.setScalar(Math.max(0.5, lit));
    // 🐉 혜성 연 용 형제 (세 세계 낮, 비 올 땐 쉬어요)
    const dOn = walk && !rain && o.night < 0.45;
    if (dOn) { if (!dg.on || Math.hypot(dg.cx - me.x, dg.cz - me.z) > 60) { dg.on = true; dg.cx = me.x; dg.cz = me.z; dg.a = Math.atan2(-Math.cos((me.yaw || 0) + 0.6), -Math.sin((me.yaw || 0) + 0.6)); }
      dg.cx += (me.x - dg.cx) * Math.min(1, dt * 0.05); dg.cz += (me.z - dg.cz) * Math.min(1, dt * 0.05); dg.a += dt * 0.035; dg.y = Math.max(31, me.y + 15); }
    else dg.on = false;
    const RR = 46, px = dg.cx + Math.cos(dg.a) * RR, pz = dg.cz + Math.sin(dg.a) * RR;
    drag.visible = dOn && K.inView(o, px, dg.y + 1, pz, 12);
    if (drag.visible) { drag.position.set(px, dg.y + Math.sin(o.time * 0.4) * 1.2, pz); drag.rotation.y = Math.atan2(-Math.cos(dg.a), -Math.sin(dg.a)); drag.scale.setScalar(2.8); drag.material.color.setScalar(Math.max(0.85, lit)); }
    // 🌴 사막 오아시스 (창조 세상 모래 사막)
    const inDesert = w.mode === 'creative' && G.Lands && G.Lands.bioAt(me.x, me.z) === 3, aOn = walk && w.mode === 'creative';
    if (aOn) { oaT -= dt; if (oaT <= 0) { oaT = 2.5; if ((!oa.on && inDesert) || (oa.on && (Math.hypot(oa.x - me.x, oa.z - me.z) > 60 || sandAt(oa.x, oa.z) !== oa.y))) { oa.on = false; if (inDesert) findOasis(me); } } } else oa.on = false;
    oasis.visible = aOn && oa.on && K.inView(o, oa.x, oa.y + 1.5, oa.z, 7);
    if (oasis.visible) oasis.material.color.setScalar(Math.max(0.55, lit));
    // ⚒️ 대장장이 (전쟁)
    const war = !peace && G.War && G.War.on;
    if (!war) { smith.visible = false; return; }
    wallT -= dt; if (wallT <= 0) { wallT = 2; smithSpots(w); }
    const S = G.War.S(); let ws = -1; for (let i = 0; i < 2; i++) if (S[i] && S[i].hp > 0 && S[1 - i] && S[1 - i].hp <= 0) ws = i; uW.value = ws;
    uAg.value.set(S[0] && S[0].lv ? S[0].lv.age : 1, S[1] && S[1].lv ? S[1].lv.age : 1);
    smith.visible = K.inView(o, SQ[0].x, SQ[0].y + 1, SQ[0].z, 4) || K.inView(o, SQ[1].x, SQ[1].y + 1, SQ[1].z, 4);
    if (smith.visible) { const cp = o.cam.position, n = SQ[0].distanceToSquared(cp) < SQ[1].distanceToSquared(cp) ? SQ[0] : SQ[1]; smith.position.copy(n); uQ0.value.subVectors(SQ[0], n); uQ1.value.subVectors(SQ[1], n); smith.material.color.setScalar(Math.max(0.65, lit)); }
  };
  R._hideAll = () => { for (const m of [bear, cine, drag, oasis, smith]) if (m) m.visible = false; };
  R._m = () => ({ bear, cine, drag, oasis, smith, fb, cn, dg, oa, SQ, uW, uAg });
})(window.G);
