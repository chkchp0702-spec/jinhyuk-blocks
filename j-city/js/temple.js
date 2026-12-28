// J-City — 12/28 (2) 창조 세상 유적 장식 네 가지
//   · ☁️ 하늘 신전: 구름 날개·금 고리 꼬마 천사 고양이 넷이 신전 둘레를 둥실 돌며 하프 연주(줄이 반짝, 음표 둥실, 반짝 깃털이 팔랑팔랑 떨어져요)
//        + 금 지붕 꼭대기에 앉은 대장 천사 고양이와 둘레를 도는 무지개 고리
//   · 🗼 무너진 탑: 나무 마루 위 부엉이 도서관(동그란 안경·학사모 부엉이 교수님이 책장을 넘기고 고개를 빙글, 알록달록 책장·지구본·촛불 — 밤엔 촛불이 환해요)
//        + 책들이 표지를 날개처럼 파닥이며 탑 둘레를 팔랑팔랑 날아다녀요
//   · 🏛 돌기둥 유적: 제단 위에 빙글 도는 큰 수정(보석 셋이 둘레를 돌고, 제단에 빛 물결) · 기둥마다 차례로 반짝이는 룬 무늬 · 밤엔 수정 빛줄기와 반딧불 원무(두 줄이 서로 반대로 빙글)
//   · 🏝 호수 섬: 야자나무 꼭대기 앵무새 가족(빨강 아빠·파랑 엄마·초록 아기 — 아빠는 가끔 섬을 한 바퀴 날아요) · 코코넛이 툭 떨어져 퐁! 통통 데굴
//        + 두 야자나무 사이 줄무늬 해먹에서 바나나를 안고 낮잠 자는 원숭이(Zzz, 꼬리 대롱대롱)
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 유적 블록은 읽기만 — 블록을 캐 버리면 그 장식은 안 나와요).
// 그리기 호출: 유적마다 1 (가까울 때만, 서로 멀리 떨어져 있어 실제론 한 번에 1개) · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const TP = G.Temple = {};
  let K, sky, lib, alt, isl, key = '', skT = 0, lbT = 0, atT = 0, isT = 0;
  const sk = { on: false, x: 0, y: 0, z: 0 }, lb = { on: false, x: 0, y: 0, z: 0 }, at = { on: false, x: 0, y: 0, z: 0 }, is = { on: false, x: 0, y: 0, z: 0 };
  const uA = { value: new THREE.Vector3() }, uB = { value: new THREE.Vector3() }, uG = { value: new THREE.Vector2() }, uBy = { value: 0 }, uBz = { value: 0 };
  const withU = (m, u) => { const ob = m.onBeforeCompile; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); ob(sh); }; return m; };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; }; // 몸이 셰이더로 멀리 움직여서 '멀면 간단히'는 쓰지 않아요

  TP.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, place, scaleM } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xffa8c0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 4, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });

    // ---------- ☁️ 하늘 신전 천사 고양이 (신전 바닥 윗면 가운데가 0, 기둥 ±4, 금 꼭대기 윗면 y 6) ----------
    const s = [];
    const angelCat = (k, col, ear) => { const A = { aAg: k }, q = [];
      q.push(sph(0.22, 0, 0.3, 0, 1.05, 1.1, 0.95, col, A, 8, 6), sph(0.13, 0.13, 0.27, 0, 0.7, 1, 1, 0xfffaf4, A, 6, 4)); // 몸 · 배
      q.push(sph(0.21, 0.03, 0.68, 0, 1, 0.92, 1.06, col, A, 9, 7)); // 머리
      for (const t of [-1, 1]) {
        q.push(cone(0.08, 0.17, 0.0, 0.87, t * 0.12, ear, A, t * 0.3, 0, 0, 4), cone(0.04, 0.09, 0.03, 0.86, t * 0.12, PK, A, t * 0.3, 0, 0, 4)); // 귀
        q.push(sph(0.036, 0.205, 0.7, t * 0.08, 0.6, 1.25, 1, BK, A, 5, 4), sph(0.013, 0.23, 0.725, t * 0.072, 1, 1, 1, WH, A, 4, 3)); // 눈 · 반짝
        q.push(sph(0.045, 0.18, 0.61, t * 0.13, 0.5, 0.6, 1, 0xff9ab0, A, 5, 4)); // 볼
        for (let j = -1; j <= 1; j++) q.push(bx(0.012, 0.012, 0.13, 0.2, 0.62 + j * 0.03, t * 0.17, 0xbca8a0, A, j * 0.2 * t, 0, 0)); // 수염
      }
      q.push(sph(0.022, 0.23, 0.63, 0, 1, 0.8, 1.2, 0xff7a9a, A, 5, 4), bx(0.012, 0.035, 0.04, 0.215, 0.585, 0, 0xc06070, A)); // 코 · 입
      q.push(torus(0.12, 0.022, 0.0, 0.99, 0, GD, { aAg: k, aGl: 1.8 }, Math.PI / 2, 0, 0)); // 금 고리
      for (const t of [-1, 1]) for (let j = 0; j < 3; j++) q.push(sph(0.12 - j * 0.018, -0.12 - j * 0.06, 0.48 + j * 0.07, t * (0.24 + j * 0.13), 1, 0.65, 1.25, WH, { aAg: k, aWg: t, aGl: 0.55 }, 7, 5)); // 구름 날개
      const G0 = { aAg: k, aGl: 0.5 }, hb = [0.12, 0.1, 0.36], ht = [0.12, 0.62, 0.36], be = [0.22, 0.12, 0.1], ne = [0.2, 0.44, 0.1];
      q.push(beam(hb, ht, 0.035, GD, G0), beam(hb, be, 0.035, GD, G0), beam(ht, ne, 0.035, GD, G0), sph(0.035, ...ht, 1, 1, 1, GD, G0, 5, 4)); // 하프 틀
      for (let j = 1; j <= 4; j++) { const f = j / 5, a = hb.map((v, i) => v + (be[i] - v) * f), b = ht.map((v, i) => v + (ne[i] - v) * f); q.push(beam(a, b, 0.012, [0xfff07a, 0xff9ad0, 0x9af0ff, 0xc0ff9a][j - 1], { aAg: k, aHs: j })); } // 하프 줄
      q.push(sph(0.055, 0.22, 0.34, 0.22, 1, 1, 1, col, { aAg: k, aPw: 1 }, 6, 4), sph(0.055, 0.17, 0.46, 0.3, 1, 1, 1, col, A, 6, 4)); // 줄 뜯는 손 · 하프 잡은 손
      q.push(beam([-0.2, 0.18, 0], [-0.36, 0.5, 0], 0.07, col, { aAg: k, aTl: 1 }), sph(0.05, -0.37, 0.52, 0, 1, 1, 1, ear, { aAg: k, aTl: 1 }, 5, 4)); // 꼬리
      for (const [x, z, r] of [[0, 0, 0.17], [0.13, 0.1, 0.12], [-0.12, -0.1, 0.13], [0.02, -0.15, 0.11], [-0.1, 0.13, 0.11]]) q.push(sph(r, x, 0.05, z, 1, 0.55, 1, 0xf4f8ff, { aAg: k, aGl: 0.6 }, 7, 4)); // 구름 방석
      return q; };
    [[0xfff6ec, 0xffc8a0], [0xffc27a, 0xff9a4a], [0xd8d8e8, 0x9a9aac], [0xffe0ec, 0xffb0c8], [0xfff4d0, 0xffd27a]].forEach(([c, e], i) => s.push(...angelCat(i + 1, c, e)));
    for (let j = 1; j <= 10; j++) { const c = [0xff6aa8, 0x6ad0ff, 0xffd23a, 0x8aff7a, 0xc89aff][j % 5]; s.push(sph(0.08, 0, 0, 0, 1.2, 1, 0.4, c, { aNt: j, aGl: 1.6 }, 6, 4), bx(0.028, 0.24, 0.028, 0.075, 0.12, 0, c, { aNt: j, aGl: 1.6 })); if (j % 2) s.push(bx(0.1, 0.03, 0.028, 0.12, 0.23, 0, c, { aNt: j, aGl: 1.6 }, 0, 0, -0.4)); } // 음표
    for (let j = 1; j <= 12; j++) { const c = [WH, 0xfff4b0, 0xffd8f0, 0xd8f0ff][j % 4]; s.push(sph(0.07, 0, 0, 0, 0.45, 1.6, 0.18, c, { aFt: j, aGl: 1.1 }, 6, 4), bx(0.008, 0.26, 0.012, 0, -0.02, 0, 0xe8d8b0, { aFt: j, aGl: 0.6 })); } // 반짝 깃털
    for (let j = 0; j < 7; j++) s.push(torus(1.45 + j * 0.08, 0.035, 0, 0, 0, RB[j], { aRg: j + 1, aGl: 1.6 }, Math.PI / 2, 0, 0, 28)); // 무지개 고리
    for (let j = 1; j <= 8; j++) s.push(cone(0.06, 0.18, 0, 0, 0, [WH, 0xfff07a, 0xbff4ff, 0xffc0e0][j % 4], { aSk: j, aGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    const sm = withU(animLambert('skytemplecats', `uniform float uBy; attribute float aGl, aAg, aWg, aPw, aTl, aHs, aNt, aFt, aRg, aSk; varying float vGl; ${ROT} ${HEAD}
      vec3 cp(float k, float t){ if (k > 4.5) return vec3(0.0, 6.02, 0.0); float a = k * 1.5708 + t * 0.25; return vec3(cos(a) * 6.4, 3.3 + sin(t * 1.3 + k * 2.0) * 0.35, sin(a) * 6.4); }`,
      'vGl = aGl; if (aHs > 0.5) vGl = 1.1 + 0.9 * sin(uTime * 7.0 + aHs * 1.4);', `
        if (aAg > 0.5) { vec3 p = transformed;
          if (aWg != 0.0) { vec2 q = rot(vec2(p.z - aWg * 0.18, p.y - 0.5), aWg * (0.25 + 0.5 * sin(uTime * 5.0 + aAg * 1.7))); p.z = q.x + aWg * 0.18; p.y = q.y + 0.5; }
          if (aPw > 0.5) p.z += sin(uTime * 8.0 + aAg) * 0.07;
          if (aTl > 0.5) p.z += sin(uTime * 2.2 + aAg) * 0.3 * max(0.0, p.y - 0.18);
          p.xy = rot(p.xy - vec2(0.0, 0.3), sin(uTime * 1.6 + aAg) * 0.06) + vec2(0.0, 0.3);
          float a = aAg > 4.5 ? uTime * 0.3 : aAg * 1.5708 + uTime * 0.25 + 0.35;
          transformed = head(p * 2.0, vec2(cos(a), sin(a))) + cp(aAg, uTime); }
        if (aNt > 0.5) { float k = mod(aNt - 1.0, 5.0) + 1.0, ph = fract(uTime * 0.38 + aNt * 0.1);
          transformed.xy = rot(transformed.xy, sin(uTime * 3.0 + aNt) * 0.3); transformed.xz = rot(transformed.xz, uBy);
          transformed *= sin(ph * 3.1416) * 1.6; transformed += cp(k, uTime) + vec3(sin(ph * 6.0 + aNt) * 0.5, 2.0 + ph * 2.4, cos(ph * 5.0 + aNt) * 0.45); }
        if (aFt > 0.5) { float k = mod(aFt - 1.0, 4.0) + 1.0, ph = fract(uTime / 6.0 + aFt / 12.0), tb = uTime - ph * 6.0;
          transformed.xy = rot(transformed.xy, sin(ph * 11.0 + aFt) * 0.9); transformed.xz = rot(transformed.xz, aFt);
          transformed *= smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.85, 1.0, ph)) * 1.3;
          transformed += cp(k, tb) + vec3(sin(ph * 12.0 + aFt) * 0.6, 0.5 - ph * 4.2, cos(ph * 9.0 + aFt) * 0.4); }
        if (aRg > 0.5) { float dr = mod(aRg, 2.0) * 2.0 - 1.0; transformed.xz = rot(transformed.xz, uTime * 0.6 * dr); transformed.yz = rot(transformed.yz, 0.18 * sin(uTime + aRg * 0.5)); transformed.y += 7.0 + 0.08 * sin(uTime * 2.0); }
        if (aSk > 0.5) { float ph = fract(uTime * 0.25 + aSk / 8.0), a = aSk * 0.785 + uTime * 0.3; transformed.xy = rot(transformed.xy, uTime * 3.0 + aSk); transformed *= sin(ph * 3.1416) * 1.4; transformed += vec3(cos(a) * 5.2, 0.6 + ph * 6.5, sin(a) * 5.2); }`, GLOW, THREE.DoubleSide), { uBy });
    sky = noSlim(new THREE.Mesh(merge(s, ['aGl', 'aAg', 'aWg', 'aPw', 'aTl', 'aHs', 'aNt', 'aFt', 'aRg', 'aSk']), sm)); scene.add(sky);

    // ---------- 🗼 부엉이 도서관 (탑 안 나무 마루 윗면 가운데가 0: x ±2, z ±1.5) ----------
    const l = [], WD = 0x8a5a32, WD2 = 0x6a4224;
    l.push(bx(2.5, 1.6, 0.06, 0, 0.8, -1.42, WD2), bx(0.08, 1.6, 0.38, -1.22, 0.8, -1.25, WD), bx(0.08, 1.6, 0.38, 1.22, 0.8, -1.25, WD), bx(2.52, 0.08, 0.4, 0, 1.6, -1.25, WD)); // 책장 틀
    for (let r = 0; r < 3; r++) { l.push(bx(2.4, 0.05, 0.36, 0, 0.04 + r * 0.52, -1.25, WD));
      let x = -1.12; for (let j = 0; x < 1.08; j++) { const w = 0.08 + ((j * 7 + r * 3) % 4) * 0.025, h = 0.3 + ((j * 5 + r) % 3) * 0.06; l.push(bx(w - 0.01, h, 0.28, x + w / 2, 0.065 + r * 0.52 + h / 2, -1.24, [0xe8403a, 0x3a8aff, 0xffc23a, 0x4ac06a, 0xb05aff, 0xff7ab0, 0x3ac8c8][(j + r * 2) % 7])); x += w; } } // 선반 · 알록달록 책
    l.push(bx(0.5, 0.05, 0.42, 0.2, 0.75, 0.32, WD, null, -0.15, 0, 0), cyl(0.05, 0.08, 0.72, 0.2, 0.36, 0.32, WD2, null, 6), cyl(0.2, 0.22, 0.05, 0.2, 0.025, 0.32, WD2, null, 10)); // 책 받침대
    l.push(bx(0.24, 0.025, 0.3, 0.08, 0.79, 0.32, 0xfff8e8, null, -0.15, 0, 0), bx(0.5, 0.02, 0.32, 0.2, 0.775, 0.32, 0xc0303a, null, -0.15, 0, 0)); // 펼친 책 왼쪽 · 표지
    l.push(bx(0.24, 0.025, 0.3, 0.12, 0.0, 0, 0xfffaf0, { aPg: 1 })); // 넘어가는 쪽 (책등 둘레로 빙글)
    l.push(bx(0.24, 0.025, 0.3, 0.32, 0.79, 0.32, 0xfff8e8, null, -0.15, 0, 0));
    { const O = { aOw: 1 }, Hd = { aOw: 2 }, BR = 0x9a6a42, CR = 0xf2dcb4, z0 = -0.38, x0 = 0.2; // 부엉이 교수님 (+z 를 봐요)
      l.push(cyl(0.14, 0.18, 0.32, x0, 0.16, z0, WD, null, 8)); // 의자
      l.push(sph(0.28, x0, 0.62, z0, 1, 1.1, 0.95, BR, O, 10, 7), sph(0.19, x0, 0.58, z0 + 0.13, 1, 1.15, 0.6, CR, O, 8, 6)); // 몸 · 배
      for (let j = 0; j < 5; j++) l.push(cone(0.03, 0.05, x0 - 0.1 + (j % 3) * 0.1, 0.5 + (j > 2 ? 0.12 : 0), z0 + 0.25, 0xc8a070, O, Math.PI + 0.3, 0, 0, 3)); // 배 무늬
      l.push(sph(0.25, x0, 1.0, z0, 1.1, 0.92, 1, BR, Hd, 10, 7)); // 머리
      for (const t of [-1, 1]) {
        l.push(sph(0.12, x0 + t * 0.1, 1.0, z0 + 0.18, 1, 1, 0.45, CR, Hd, 8, 6)); // 얼굴 동그라미
        l.push(sph(0.075, x0 + t * 0.1, 1.02, z0 + 0.22, 1, 1, 0.5, 0xffd23a, { aOw: 2, aEy: 1, aFx: x0 + t * 0.1, aFy: 1.02 }, 8, 6), sph(0.04, x0 + t * 0.1, 1.02, z0 + 0.255, 1, 1, 0.5, BK, { aOw: 2, aEy: 1, aFx: x0 + t * 0.1, aFy: 1.02 }, 6, 4), sph(0.014, x0 + t * 0.09, 1.04, z0 + 0.272, 1, 1, 1, WH, { aOw: 2, aEy: 1, aFx: x0 + t * 0.1, aFy: 1.02 }, 4, 3)); // 눈 · 눈동자 · 반짝
        l.push(torus(0.09, 0.012, x0 + t * 0.1, 1.02, z0 + 0.27, 0x3a2a22, Hd)); // 동그란 안경
        l.push(cone(0.05, 0.14, x0 + t * 0.17, 1.22, z0, BR, Hd, 0, 0, -t * 0.4, 4)); // 깃털 귀
        l.push(sph(0.07, x0 + t * 0.27, 0.62, z0, 0.6, 1.4, 1, 0x7a5232, { aOw: t > 0 ? 4 : 1 }, 7, 5)); // 날개
        l.push(cone(0.04, 0.06, x0 + t * 0.08, 0.36, z0 + 0.12, 0xff9a3a, O, 0, 0, 0, 3)); // 발
      }
      l.push(bx(0.08, 0.012, 0.012, x0, 1.04, z0 + 0.27, 0x3a2a22, Hd), cone(0.04, 0.1, x0, 0.92, z0 + 0.25, 0xff9a3a, Hd, Math.PI + 0.3, 0, 0, 4)); // 안경 다리 · 부리
      l.push(bx(0.42, 0.035, 0.42, x0, 1.24, z0, 0x2a2a5a, Hd, 0, 0.785, 0), cyl(0.14, 0.15, 0.08, x0, 1.2, z0, 0x2a2a5a, Hd, 10), beam([x0, 1.27, z0], [x0 + 0.2, 1.1, z0 + 0.05], 0.02, GD, { aOw: 2, aGl: 0.6 }), sph(0.03, x0 + 0.2, 1.08, z0 + 0.05, 1, 1.5, 1, GD, { aOw: 2, aGl: 0.6 }, 5, 4)); } // 학사모 · 술
    for (const [x, z, h, i] of [[-1.65, 1.15, 0.35, 1], [1.65, 1.15, 0.28, 2], [-1.65, -0.75, 0.4, 3], [1.65, -0.75, 0.3, 4], [0.52, 0.32, 0.18, 5]]) { const y0 = i === 5 ? 0.8 : 0; // 촛불
      l.push(cyl(0.11, 0.12, 0.04, x, y0 + 0.02, z, GD, { aGl: 0.4 }, 8), cyl(0.05, 0.055, h, x, y0 + 0.04 + h / 2, z, 0xfff4dc, { aGl: 0.3 }, 7));
      for (let j = 0; j < 2; j++) l.push(cone(j ? 0.025 : 0.045, j ? 0.09 : 0.15, x, y0 + 0.05 + h + (j ? 0.05 : 0.075), z, j ? 0xfff6a0 : 0xffa83a, { aCn: i, aFx: x, aFy: y0 + 0.04 + h, aGl: 2.2 }, 0, 0, 0, 5)); }
    l.push(cyl(0.025, 0.03, 0.4, -1.4, 0.2, 0.5, GD, null, 6), cyl(0.12, 0.14, 0.04, -1.4, 0.02, 0.5, WD2, null, 8), torus(0.2, 0.015, -1.4, 0.58, 0.5, GD, null, 0, 0, 0.4), sph(0.17, 0, 0, 0, 1, 1, 1, 0x3a9aff, { aGb: 1 }, 10, 8)); // 지구본
    for (const [x, y, z, r] of [[0.08, 0.08, 0.13, 0.08], [-0.1, 0.05, 0.12, 0.07], [0.0, -0.08, -0.15, 0.09], [-0.12, 0.1, -0.08, 0.06]]) l.push(sph(r, x, y, z, 1, 0.8, 1, 0x5ac84a, { aGb: 1 }, 6, 4)); // 땅
    for (let j = 0; j < 4; j++) l.push(bx(0.42 - j * 0.04, 0.08, 0.3 - j * 0.02, 1.3, 0.04 + j * 0.08, 0.6, [0x3a8aff, 0xffc23a, 0xe8403a, 0x4ac06a][j], null, 0, j * 0.3, 0)); // 바닥 책 더미
    const book = (k, c) => { const A = { aBk: k }, q = []; // 나는 책 (책등이 x 축, 표지가 ±z 로 펼쳐져요)
      q.push(bx(0.34, 0.06, 0.06, 0, 0, 0, c, A));
      for (const t of [-1, 1]) q.push(bx(0.34, 0.025, 0.26, 0, 0, t * 0.14, c, { aBk: k, aBs: t }), bx(0.3, 0.03, 0.22, 0, 0.02, t * 0.13, 0xfffaf0, { aBk: k, aBs: t }), sph(0.035, 0, -0.016, t * 0.16, 1, 0.3, 1, GD, { aBk: k, aBs: t, aGl: 0.8 }, 5, 3)); // 표지 · 속지 · 금 별
      return q; };
    [0xe8403a, 0x3a8aff, 0xffc23a, 0x4ac06a, 0xb05aff, 0xff7ab0, 0x3ac8c8].forEach((c, i) => l.push(...book(i + 1, c)));
    for (let j = 1; j <= 6; j++) l.push(cone(0.05, 0.14, 0, 0, 0, [WH, 0xfff07a, 0xbff4ff][j % 3], { aSk: j, aGl: 2.2 }, 0, 0, 0, 4)); // 반짝 (책 꼬리)
    const lm = withU(animLambert('owllibrary', `attribute float aGl, aPg, aOw, aEy, aFx, aFy, aCn, aGb, aBk, aBs, aSk; varying float vGl; ${ROT} ${HEAD}
      vec3 bp(float k, float t){ if (k < 5.5) { float a = k * 1.2566 + t * 0.55, r = 4.9 + 0.4 * sin(t * 0.9 + k); return vec3(cos(a) * r, 1.8 + 1.1 * sin(t * 1.1 + k * 2.3), sin(a) * r); } float a = k * 3.1416 + t * 0.9; return vec3(0.2 + cos(a) * 0.95, 2.0 + 0.25 * sin(t * 2.0 + k), sin(a) * 0.75); }`,
      'vGl = aGl; if (aCn > 0.5) vGl = 1.3 + uNight * 1.3 + 0.3 * sin(uTime * 11.0 + aCn * 2.0); if (aEy > 0.5 && aGl == 0.0) vGl = uNight * 1.2;', `
        float fc = mod(uTime, 5.0), flip = smoothstep(0.2, 1.2, fc), wing = sin(clamp((fc - 0.0) / 1.4, 0.0, 1.0) * 3.1416);
        if (aPg > 0.5) { vec2 q = rot(vec2(transformed.x, transformed.y), flip * 3.1416 * 0.94); transformed.x = q.x; transformed.y = q.y;
          transformed.yz = rot(transformed.yz, -0.15); transformed += vec3(0.2, 0.795, 0.32); }
        if (aOw > 0.5) {
          if (aEy > 0.5) { float bl = 1.0 - 0.92 * step(0.94, fract(uTime * 0.27)); transformed.y = aFy + (transformed.y - aFy) * bl; }
          if (aOw > 1.5 && aOw < 2.5) { vec2 c = vec2(0.2, -0.38); float sw = 0.7 * sin(uTime * 0.45) * smoothstep(0.3, 0.8, abs(sin(uTime * 0.45))); transformed.xz = rot(transformed.xz - c, sw) + c;
            vec2 q = rot(vec2(transformed.x - 0.2, transformed.y - 0.8), 0.12 * sin(uTime * 1.3)); transformed.x = q.x + 0.2; transformed.y = q.y + 0.8; }
          if (aOw > 3.5) { vec2 q = rot(vec2(transformed.z + 0.38, transformed.y - 0.75), wing * 1.1); transformed.z = q.x - 0.38; transformed.y = q.y + 0.75; }
          transformed.y += 0.015 * sin(uTime * 2.0); transformed = vec3(0.2, 0.32, -0.38) + (transformed - vec3(0.2, 0.32, -0.38)) * 1.5; }
        if (aCn > 0.5) { float f = 0.8 + 0.25 * sin(uTime * 10.0 + aCn * 1.9) + 0.1 * sin(uTime * 23.0 + aCn); transformed.y = aFy + (transformed.y - aFy) * f; transformed.x += sin(uTime * 6.0 + aCn) * 0.06 * (transformed.y - aFy); }
        if (aGb > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.8); transformed.xy = rot(transformed.xy, 0.4); transformed += vec3(-1.4, 0.58, 0.5); }
        if (aBk > 0.5) { vec3 p = transformed; float k = aBk;
          if (aBs != 0.0) { vec2 q = rot(vec2(p.z, p.y), aBs * (0.4 + 0.55 * sin(uTime * 7.0 + k * 1.9))); p.z = q.x; p.y = q.y; }
          vec3 c = bp(k, uTime), n = bp(k, uTime + 0.05); vec2 d = normalize(n.xz - c.xz + vec2(0.0001, 0.0));
          p.xy = rot(p.xy, (n.y - c.y) * 6.0); transformed = head(p * 1.8, d) + c; }
        if (aSk > 0.5) { float k = mod(aSk - 1.0, 5.0) + 1.0, ph = fract(uTime * 0.9 + aSk * 0.37); vec3 c = bp(k, uTime - ph * 0.6); transformed.xy = rot(transformed.xy, uTime * 4.0 + aSk); transformed *= (1.0 - ph) * 1.3; transformed += c + vec3(0.0, -0.1 - ph * 0.3, 0.0); }`, NGLOW, THREE.DoubleSide), {});
    lib = noSlim(new THREE.Mesh(merge(l, ['aGl', 'aPg', 'aOw', 'aEy', 'aFx', 'aFy', 'aCn', 'aGb', 'aBk', 'aBs', 'aSk']), lm)); scene.add(lib);

    // ---------- 🏛 제단 수정·룬·반딧불 원무 (제단 윗면 가운데가 0, 기둥은 반지름 7) ----------
    const a = [];
    a.push(cone(0.5, 0.95, 0, 0.475, 0, 0x8ae8ff, { aCr: 1, aGl: 1.4 }, 0, 0, 0, 6), cone(0.5, 0.75, 0, -0.375, 0, 0x6ab8ff, { aCr: 1, aGl: 1.4 }, Math.PI, 0, 0, 6)); // 큰 수정
    a.push(cone(0.3, 0.55, 0.25, 0.1, 0.18, 0xc8a0ff, { aCr: 1, aGl: 1.5 }, 0, 0, 0.5, 5), cone(0.26, 0.5, -0.24, 0.05, -0.16, 0xffa8e0, { aCr: 1, aGl: 1.5 }, 0, 0, -0.55, 5), sph(0.22, 0, 0, 0, 1, 1.3, 1, 0xf0ffff, { aCr: 1, aGl: 2.6 }, 8, 6)); // 곁 수정 · 빛 속
    for (let j = 1; j <= 3; j++) { const c = [0xff5a9a, 0xffd23a, 0x6aff9a][j - 1]; a.push(cone(0.13, 0.22, 0, 0.11, 0, c, { aGm: j, aGl: 1.6 }, 0, 0, 0, 4), cone(0.13, 0.22, 0, -0.11, 0, c, { aGm: j, aGl: 1.6 }, Math.PI, 0, 0, 4)); } // 도는 보석
    for (let j = 1; j <= 3; j++) a.push(torus(0.9, 0.04, 0, 0.04, 0, [0x9af0ff, 0xd8b0ff, 0xfff0a0][j - 1], { aWv: j, aGl: 1.8 }, Math.PI / 2, 0, 0, 24)); // 제단 빛 물결
    a.push(cyl(0.09, 0.14, 7, 0, 0, 0, 0xd8f8ff, { aCl: 1, aGl: 2.0 }, 8, true)); // 밤 빛줄기
    for (let j = 0; j < 8; j++) { const an = j * 0.7854, rx = Math.round(Math.cos(an) * 7), rz = Math.round(Math.sin(an) * 7), X = Math.abs(rx) >= Math.abs(rz);
      const fx = X ? rx - Math.sign(rx) * 0.52 : rx, fz = X ? rz : rz - Math.sign(rz) * 0.52, ry = X ? Math.PI / 2 : 0, A = { aRn: j + 1, aGl: 0.4 }, c = [0x7af0ff, 0xc89aff, 0x9aff9a, 0xffd06a][j % 4];
      a.push(torus(0.36, 0.05, fx, -0.6, fz, c, A, 0, ry, 0, Math.PI * 2, 16)); // 룬 동그라미
      if (j % 2) a.push(cone(0.18, 0.42, fx, -0.64, fz, c, A, 0, ry, 0, 3), cone(0.18, 0.42, fx, -0.56, fz, c, A, Math.PI, ry, 0, 3)); // 별 모양
      else a.push(bx(X ? 0.05 : 0.48, 0.06, X ? 0.48 : 0.05, fx, -0.6, fz, c, A), bx(0.05, 0.48, 0.05, fx, -0.6, fz, c, A)); } // 십자 모양
    for (let j = 1; j <= 28; j++) a.push(sph(0.12, 0, 0, 0, 1, 1, 1, j % 3 ? 0xd8ff6a : 0xfff4a0, { aFf: j, aGl: 2.4 }, 5, 4)); // 반딧불
    const am = withU(animLambert('pillaraltar', `attribute float aGl, aCr, aGm, aWv, aCl, aRn, aFf; varying float vGl; ${ROT}`,
      'vGl = aGl; if (aRn > 0.5) vGl = 0.35 + 1.9 * pow(max(0.0, sin(uTime * 1.1 - aRn * 0.785)), 6.0) + uNight * 0.7; if (aCr > 0.5) vGl += uNight * 0.5;', `
        if (aCr > 0.5) { transformed.xz = rot(transformed.xz, uTime * 0.8); transformed *= 1.8 + 0.1 * sin(uTime * 2.5); transformed.y += 2.1 + sin(uTime * 1.4) * 0.2; }
        if (aGm > 0.5) { float a = aGm * 2.094 + uTime * 1.3; transformed.xz = rot(transformed.xz, uTime * 3.0); transformed *= 1.5; transformed += vec3(cos(a) * 1.6, 2.1 + sin(uTime * 2.0 + aGm * 2.0) * 0.4, sin(a) * 1.6); }
        if (aWv > 0.5) { float ph = fract(uTime * 0.45 + aWv / 3.0); transformed.xz *= 0.25 + ph * 1.7; transformed *= step(ph, 0.94); }
        if (aCl > 0.5) { transformed.xz *= (0.85 + 0.15 * sin(uTime * 3.0)) * uNight + 0.0001; transformed.y = 3.4 + (transformed.y + 3.5) * (0.1 + uNight * 0.9); }
        if (aFf > 0.5) { float rg = mod(aFf, 2.0), a = aFf * 0.4488 + uTime * (rg > 0.5 ? 0.35 : -0.28), r = (rg > 0.5 ? 5.0 : 3.4) + sin(uTime * 0.7 + aFf) * 0.3;
          transformed *= uNight * (0.7 + 0.4 * sin(uTime * 7.0 + aFf * 1.3)); transformed += vec3(cos(a) * r, -0.9 + rg * 0.7 + 0.45 * sin(uTime * 1.6 + aFf * 0.9), sin(a) * r); }`, NGLOW, THREE.DoubleSide), {});
    alt = noSlim(new THREE.Mesh(merge(a, ['aGl', 'aCr', 'aGm', 'aWv', 'aCl', 'aRn', 'aFf']), am)); scene.add(alt);

    // ---------- 🏝 앵무새 가족·코코넛·해먹 원숭이 (섬 가운데 땅 위가 0, 야자나무 (-3,2)·(4,-2)) ----------
    const p = [];
    const parrot = (k, body, wing, tip) => { const A = { aPr: k }, H = { aPr: k, aPp: 1 }, q = []; // (+x 앞, 발이 0)
      q.push(sph(0.13, 0, 0.2, 0, 1.05, 1.3, 0.95, body, A, 8, 6), sph(0.09, 0.06, 0.17, 0, 0.8, 1.1, 0.9, wing === 0x3a7aff ? 0xffd23a : body, A, 6, 4)); // 몸 · 배
      q.push(sph(0.11, 0.05, 0.42, 0, 1, 0.95, 0.95, body, H, 8, 6)); // 머리
      for (const t of [-1, 1]) q.push(sph(0.045, 0.1, 0.45, t * 0.07, 0.6, 1, 0.6, WH, H, 6, 4), sph(0.022, 0.125, 0.455, t * 0.08, 0.7, 1, 0.7, BK, H, 4, 3)); // 눈
      q.push(cone(0.05, 0.11, 0.17, 0.38, 0, 0xfff0c0, H, 0, 0, -2.2, 5), cone(0.03, 0.06, 0.16, 0.33, 0, 0x3a3a3a, H, 0, 0, -1.9, 4)); // 부리
      q.push(cone(0.03, 0.1, 0.0, 0.55, 0, tip, H, 0, 0, 0.3, 4)); // 머리 깃
      for (const t of [-1, 1]) { const W = { aPr: k, aWg: t }; q.push(sph(0.1, -0.03, 0.24, t * 0.11, 1.4, 0.5, 0.45, wing, W, 7, 5), sph(0.06, -0.15, 0.2, t * 0.12, 1.4, 0.45, 0.4, tip, W, 6, 4)); } // 날개
      for (let j = 0; j < 3; j++) q.push(bx(0.26 - j * 0.04, 0.03, 0.05, -0.2 - j * 0.02, 0.1 - j * 0.03, (j - 1) * 0.04, [tip, body, wing][j], { aPr: k, aPp: 2 }, 0, 0, 0.6)); // 긴 꼬리
      for (const t of [-1, 1]) q.push(bx(0.06, 0.06, 0.03, 0.02, 0.03, t * 0.05, 0x8a8a8a, A)); // 발
      return q; };
    p.push(...parrot(1, 0xff3a3a, 0x3a7aff, 0xffd23a), ...parrot(2, 0x3a9aff, 0x3a7aff, 0x2a4ac0), ...parrot(3, 0x5ad04a, 0x3ab0a0, 0xffe05a));
    p.push(sph(0.25, 0, 0, 0, 1, 1.05, 1, 0x7a4a22, { aCo: 1 }, 9, 7)); for (const [y, z] of [[0.07, 0.07], [0.07, -0.07], [-0.06, 0]]) p.push(sph(0.036, 0.235, y, z, 0.5, 1, 1, 0x3a2210, { aCo: 1 }, 4, 3)); // 코코넛
    for (let j = 1; j <= 6; j++) p.push(cone(0.06, 0.2, 0, 0, 0, [WH, 0xfff07a, 0xffd0a0][j % 3], { aPf: j, aGl: 2.2 }, 0, 0, 0, 4)); // 퐁! 반짝
    const NS = 14; for (let i = 0; i < NS; i++) { const t0 = (i + 0.5) / NS, rope = i < 2 || i >= NS - 2, c = rope ? 0xd8c090 : [0xff5a5a, 0xfff4e0, 0x3aa0ff, 0xfff4e0][i % 4];
      p.push(bx(1.08 / NS, rope ? 0.03 : 0.035, rope ? 0.06 : 1.25, 0, 0, 0, c, { aHt: t0 })); } // 해먹 (조각마다 자기 자리 t)
    { const M = { aMk: 1 }, BR = 0x9a5a2a, TN = 0xf0c898; // 원숭이 (누워서 +x 쪽이 머리, 배가 위)
      p.push(sph(0.2, 0, 0.14, 0, 1.4, 0.75, 1, BR, M, 9, 6), sph(0.13, 0.02, 0.24, 0, 1.3, 0.5, 0.9, TN, { aMk: 3 }, 8, 5)); // 몸 · 배
      p.push(sph(0.17, 0.38, 0.18, 0, 1, 0.9, 1, BR, M, 9, 7), sph(0.12, 0.42, 0.28, 0, 1.05, 0.55, 0.95, TN, M, 8, 5)); // 머리 · 얼굴
      for (const t of [-1, 1]) p.push(sph(0.06, 0.36, 0.2, t * 0.18, 0.5, 1, 1, TN, M, 6, 4), bx(0.06, 0.012, 0.015, 0.46, 0.335, t * 0.05, BK, M, 0, 0, 0.3 * t), sph(0.03, 0.4, 0.31, t * 0.09, 1, 0.4, 1, 0xff9ab0, M, 4, 3)); // 귀 · 감은 눈 · 볼
      p.push(torus(0.04, 0.01, 0.5, 0.31, 0, 0x8a3a2a, M, Math.PI / 2, 0, Math.PI, Math.PI, 8)); // 웃는 입
      for (const t of [-1, 1]) p.push(beam([0.25, 0.18, t * 0.17], [0.5, 0.3, t * 0.2], 0.07, BR, M), beam([0.5, 0.3, t * 0.2], [0.58, 0.18, t * 0.06], 0.065, BR, M)); // 머리 뒤로 깍지 낀 팔
      p.push(beam([-0.25, 0.12, 0.08], [-0.55, 0.35, 0.1], 0.08, BR, M), beam([-0.55, 0.35, 0.1], [-0.7, 0.3, 0.12], 0.07, BR, M), beam([-0.25, 0.12, -0.08], [-0.58, 0.14, -0.08], 0.08, BR, M), sph(0.05, -0.72, 0.3, 0.12, 1.3, 0.8, 1, TN, { aMk: 4 }, 5, 4)); // 꼰 다리 · 까딱 발
      p.push(torus(0.12, 0.035, 0.02, 0.33, 0, 0xffe03a, { aMk: 3 }, Math.PI / 2, 0, 0.3, 2.2, 10), sph(0.02, 0.13, 0.33, 0.06, 1, 1, 1, 0x6a4a1a, { aMk: 3 }, 4, 3)); // 바나나
      for (let j = 0; j < 5; j++) p.push(sph(0.035, -0.2, 0.05 - j * 0.14, 0.32 + j * 0.02, 1, 1.6, 1, BR, { aMk: 10 + j }, 5, 4)); } // 대롱대롱 꼬리
    for (let j = 1; j <= 3; j++) { const Z = { aZz: j, aGl: 1.4 }, c = 0xbfe0ff; p.push(bx(0.2, 0.045, 0.03, 0, 0.09, 0, c, Z), bx(0.2, 0.045, 0.03, 0, -0.09, 0, c, Z), bx(0.045, 0.25, 0.03, 0, 0, 0, c, Z, 0, 0, -0.85)); } // Zzz
    const pm = withU(animLambert('isleparrots', `uniform vec3 uA, uB; uniform vec2 uG; uniform float uBz; attribute float aGl, aPr, aPp, aWg, aCo, aPf, aHt, aMk, aZz; varying float vGl; ${ROT} ${HEAD}
      vec3 hA(){ vec2 d = normalize(uB.xz - uA.xz); return vec3(uA.x + d.x * 0.5, uG.x + 1.6, uA.z + d.y * 0.5); }
      vec3 hB(){ vec2 d = normalize(uA.xz - uB.xz); return vec3(uB.x + d.x * 0.5, uG.y + 1.6, uB.z + d.y * 0.5); }
      vec3 hb(float t){ vec3 p = mix(hA(), hB(), t); vec2 d = normalize(uB.xz - uA.xz); float s = 4.0 * t * (1.0 - t); p.y -= s * 0.85; p.xz += vec2(-d.y, d.x) * sin(uTime * 1.1) * 0.22 * s; return p; }`,
      'vGl = aGl;', `
        vec2 hd = normalize(uB.xz - uA.xz);
        if (aPr > 0.5) { vec3 p = transformed; float k = aPr;
          vec3 off = k < 1.5 ? vec3(0.6, 0.0, -0.2) : k < 2.5 ? vec3(-0.45, 0.0, 0.5) : vec3(-0.05, 0.0, -0.65); vec3 base = uA + vec3(0.0, 1.0, 0.0) + off;
          vec2 d = k < 2.5 ? normalize(off.xz) : normalize(vec2(-0.45, 0.5) - off.xz);
          float fly = 0.0; vec3 pos = base;
          if (k < 1.5) { float c = mod(uTime, 16.0), u = clamp((c - 11.0) / 5.0, 0.0, 1.0); fly = smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.9, 1.0, u));
            float th = atan(uA.z, uA.x) + u * 6.2832; vec3 ci = vec3(cos(th) * 6.5, uA.y + 2.5 + sin(u * 3.1416) * 1.5, sin(th) * 6.5);
            pos = mix(base, ci, fly); d = normalize(mix(d, vec2(-sin(th), cos(th)), fly)); }
          if (aWg != 0.0) { float an = fly * (0.3 + 1.0 * sin(uTime * 16.0)) + (1.0 - fly) * 1.1 * pow(max(0.0, sin(uTime * 0.9 + k * 2.1)), 14.0) * (0.5 + 0.5 * sin(uTime * 14.0)); vec2 q = rot(vec2(p.z - aWg * 0.12, p.y - 0.3), aWg * an); p.z = q.x + aWg * 0.12; p.y = q.y + 0.3; }
          if (aPp > 1.5) p.z += sin(uTime * 2.0 + k) * 0.08 * max(0.0, -p.x);
          if (aPp > 0.5 && aPp < 1.5) { vec2 q = rot(vec2(p.x, p.y - 0.33), (1.0 - fly) * 0.25 * max(0.0, sin(uTime * (k > 2.5 ? 6.0 : 2.3) + k))); p.x = q.x; p.y = q.y + 0.33; }
          if (k > 2.5) p.y += abs(sin(uTime * 4.0)) * 0.05;
          p.xy = rot(p.xy, -fly * 0.35); p *= k < 1.5 ? 2.4 : k < 2.5 ? 2.2 : 1.5;
          transformed = head(p, d) + pos; }
        float cc = mod(uTime, 7.0), wh = mod(floor(uTime / 7.0), 2.0); vec3 PP = wh < 0.5 ? uA : uB; float gy = wh < 0.5 ? uG.x : uG.y; vec2 of = wh < 0.5 ? vec2(0.75, -0.55) : vec2(-0.7, 0.6);
        vec3 S = vec3(PP.x + of.x * 0.5, PP.y - 0.25, PP.z + of.y * 0.5), Ld = vec3(PP.x + of.x * 1.3, gy + 0.25, PP.z + of.y * 1.3);
        if (aCo > 0.5) { vec3 c = S; float rl = 0.0;
          if (cc < 0.5) { c.x += sin(uTime * 40.0) * 0.03 * step(0.15, cc); }
          else if (cc < 1.1) { float f = (cc - 0.5) / 0.6; c.xz = mix(S.xz, Ld.xz, f * 0.6); c.y = mix(S.y, Ld.y, f * f); }
          else if (cc < 1.6) { float b = (cc - 1.1) / 0.5; c.xz = mix(S.xz, Ld.xz, 0.6 + 0.4 * b); c.y = Ld.y + sin(b * 3.1416) * 0.7; }
          else if (cc < 2.4) { float r = (cc - 1.6) / 0.8; c.xz = Ld.xz + of * r * 0.7; c.y = Ld.y + sin(r * 3.1416) * 0.18; rl = r * 5.0; }
          else { c.xz = Ld.xz + of * 0.7; c.y = Ld.y; rl = 5.0; }
          transformed.xy = rot(transformed.xy, -rl); transformed *= 1.0 - smoothstep(6.2, 6.9, cc); transformed += c; }
        if (aPf > 0.5) { float s = clamp((cc - 1.1) / 0.55, 0.0, 1.0), a = aPf * 1.047; transformed.xy = rot(transformed.xy, a); transformed *= sin(s * 3.1416) * 1.3 * step(1.1, cc) * step(cc, 1.65);
          transformed += Ld + vec3(cos(a) * s * 0.7, 0.15 + s * 0.4, sin(a) * s * 0.7); }
        if (aHt > 0.0) { vec3 p = transformed, A0 = hA(), B0 = hB(); float L = length(B0.xz - A0.xz); p.x *= L; p.y += p.z * p.z * 0.5; p.xy = rot(p.xy, atan(B0.y - A0.y - 3.4 * (1.0 - 2.0 * aHt), L)); transformed = head(p, hd) + hb(aHt); }
        if (aMk > 0.5) { vec3 p = transformed;
          if (aMk > 2.5 && aMk < 3.5) p.y = 0.14 + (p.y - 0.14) * (1.0 + 0.12 * sin(uTime * 1.6));
          if (aMk > 3.5 && aMk < 4.5) p.y += 0.04 * sin(uTime * 3.0);
          if (aMk > 9.5) { float td = aMk - 10.0; p.z += sin(uTime * 1.5 + td * 0.6) * 0.05 * td; p.x += sin(uTime * 1.2 - td * 0.5) * 0.03 * td; }
          transformed = head(p * 1.7, hd) + hb(0.5) + vec3(0.0, 0.1, 0.0); }
        if (aZz > 0.5) { float ph = fract(uTime * 0.3 + aZz / 3.0); transformed.xz = rot(transformed.xz, uBz); transformed *= sin(ph * 3.1416) * (1.0 + ph * 1.2);
          transformed += hb(0.5) + vec3(hd.x * 0.7, 0.9 + ph * 1.8, hd.y * 0.7) + vec3(sin(ph * 6.0 + aZz) * 0.2, 0.0, 0.0); }`, GLOW, THREE.DoubleSide), { uA, uB, uG, uBz });
    isl = noSlim(new THREE.Mesh(merge(p, ['aGl', 'aPr', 'aPp', 'aWg', 'aCo', 'aPf', 'aHt', 'aMk', 'aZz']), pm)); scene.add(isl);
  };

  const site = k => G.Lands.sites && G.Lands.sites.find(q => q.k === k);
  function findSky() {
    const w = G.W, B = w.B, s = site('sky'); sk.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 3; // 하늘 신전: 바닥 g+1(흰 벽), 꼭대기 g+7(금)
    if (w.get(x0 + 2, g + 1, z0) !== B.WALL || w.get(x0 + 2, g + 2, z0)) return;
    sk.on = true; sk.x = x0 + 0.5; sk.y = g + 2; sk.z = z0 + 0.5; sky.position.set(sk.x, sk.y, sk.z);
  }
  function findLib() {
    const w = G.W, B = w.B, s = site('tower'); lb.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 1; let n = 0;
    for (let a = -2; a <= 1; a++) for (let b = -2; b <= 0; b++) if (w.get(x0 + a, g + 5, z0 + b) === B.PLANK && !w.get(x0 + a, g + 6, z0 + b)) n++;
    if (n < 10) return;
    lb.on = true; lb.x = x0; lb.y = g + 6; lb.z = z0 - 0.5; lib.position.set(lb.x, lb.y, lb.z);
  }
  function findAlt() {
    const w = G.W, B = w.B, s = site('pillar'); at.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, g = s.cy - 2;
    if (w.get(x0, g + 1, z0) !== B.STONE || w.get(x0, g + 2, z0) || w.get(x0, g + 3, z0)) return;
    at.on = true; at.x = x0 + 0.5; at.y = g + 2; at.z = z0 + 0.5; alt.position.set(at.x, at.y, at.z);
  }
  function palm(x, z, y0) { const w = G.W, B = w.B; let lo = -1, hi = -1; for (let y = y0 - 4; y < y0 + 14; y++) { if (w.get(x, y, z) === B.LOG) { if (lo < 0) lo = y; hi = y; } else if (lo >= 0) break; } return hi - lo >= 3 && w.get(x, hi + 1, z) === B.LEAF ? [lo, hi] : null; }
  function findIsle() {
    const s = site('isle'); is.on = false; if (!s) return;
    const x0 = s.x, z0 = s.z, y0 = s.cy, p1 = palm(x0 - 3, z0 + 2, y0), p2 = palm(x0 + 4, z0 - 2, y0);
    if (!p1 || !p2) return;
    is.on = true; is.x = x0 + 0.5; is.y = y0; is.z = z0 + 0.5; isl.position.set(is.x, is.y, is.z);
    uA.value.set(-3, p1[1] + 1 - y0, 2); uB.value.set(4, p2[1] + 1 - y0, -2); uG.value.set(p1[0] - y0, p2[0] - y0);
  }

  TP.update = function (dt, o) {
    if (!sky) return;
    const w = G.W, me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (key !== w.mode) { key = w.mode; sk.on = lb.on = at.on = is.on = false; skT = lbT = atT = isT = 0; }
    if (!cr) { TP._hideAll(); return; }
    const near = (c, R) => Math.hypot(c.x - me.x, c.z - me.z) < R, cp = o.cam.position, by = c => Math.atan2(-(cp.x - c.x), cp.z - c.z);
    const chk = (T, k, R, fn, st) => { if (T > 0) return T; const s = site(k); if (s && Math.hypot(s.x - me.x, s.z - me.z) < R) fn(); else st.on = false; return 3; };
    skT = chk(skT - dt, 'sky', 130, findSky, sk);
    sky.visible = sk.on && near(sk, 120) && K.inView(o, sk.x, sk.y + 4, sk.z, 10);
    if (sky.visible) { uBy.value = by(sk); sky.material.color.setScalar(Math.max(0.65, lit)); }
    lbT = chk(lbT - dt, 'tower', 110, findLib, lb);
    lib.visible = lb.on && near(lb, 95) && K.inView(o, lb.x, lb.y + 1.5, lb.z, 7);
    if (lib.visible) lib.material.color.setScalar(Math.max(0.6, lit));
    atT = chk(atT - dt, 'pillar', 110, findAlt, at);
    alt.visible = at.on && near(at, 95) && K.inView(o, at.x, at.y + 1, at.z, 8);
    if (alt.visible) alt.material.color.setScalar(Math.max(0.6, lit));
    isT = chk(isT - dt, 'isle', 110, findIsle, is);
    isl.visible = is.on && near(is, 95) && K.inView(o, is.x, is.y + 3, is.z, 8);
    if (isl.visible) { uBz.value = by(is); isl.material.color.setScalar(Math.max(0.6, lit)); }
  };
  TP._hideAll = () => { for (const m of [sky, lib, alt, isl]) if (m) m.visible = false; };
  TP._m = () => ({ sky, lib, alt, isl, sk, lb, at, is, uA, uB, uG });
})(window.G);
