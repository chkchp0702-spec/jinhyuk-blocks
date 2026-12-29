// J-City — 12/29 창조 세상 물·하늘 장식 세 가지
//   · 🦦 강 여울 수달 가족: 여울 옆 강물에 엄마 수달이 배를 하늘로 하고 둥둥 누워 배 위 조개를 돌멩이로 톡톡(반짝 별),
//        아기 수달 둘이 빙글빙글 헤엄치며 물장구(가끔 쏙 잠수), 형 수달은 이끼 징검돌을 폴짝폴짝 건너다 첨벙 다이빙!
//   · ☁️ 하늘섬 꼬마 구름 놀이터: 하늘섬 옆에 뜬 뭉게구름 위 — 구름 시소(아기 양 ↔ 병아리), 무지개 줄 구름 그네(아기 양), 퐁퐁 구름 트램펄린(병아리 공중제비), 작은 무지개 문
//   · 🐋 바다 고래 가족: 맨 끝 바다에 엄마·아기 고래가 나란히 길게 헤엄치며 푸우~ 물 뿜기, 꼬리를 번쩍 들고 잠수했다가 다시 떠올라요
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 (가까울 때·화면 안일 때만) · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const RV = G.River = {};
  let K, ott, cld, wh, key = '', oT = 0, cT = 0, wT = 0, fords = null;
  const ot = { on: false, x: 0, z: 0, r: 0 }, cl = { on: false, x: 0, y: 0, z: 0, r: 0, i: -1 }, wa = { on: false, ax: 0, az: 0, ux: 1, uz: 0, nx: 0, nz: 1 };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const HEAD = 'vec3 head(vec3 p, vec2 d){ return vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x); }'; // 앞(+x)을 d 쪽으로
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * (0.22 + uNight * 0.3));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };

  RV.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, place } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 4, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });

    // ---------- 🦦 수달 가족 (물 위가 0, 징검돌은 +z 쪽 호) ----------
    const o = [], BR = 0x8a5a36, CR = 0xf0dcb8, DK = 0x5a3a22;
    const oHead = (A, x0, y0) => { const q = [];
      q.push(sph(0.15, x0, y0, 0, 1.05, 0.95, 1, BR, A, 9, 7), sph(0.085, x0 + 0.12, y0 - 0.03, 0, 1, 0.75, 1.2, CR, A, 7, 5), sph(0.032, x0 + 0.2, y0 + 0.0, 0, 1.2, 0.8, 1.2, BK, A, 5, 4)); // 머리 · 주둥이 · 코
      for (const t of [-1, 1]) { q.push(sph(0.03, x0 + 0.1, y0 + 0.07, t * 0.075, 0.8, 1.2, 0.8, BK, A, 5, 4), sph(0.011, x0 + 0.125, y0 + 0.085, t * 0.07, 1, 1, 1, WH, A, 4, 3)); // 눈 · 반짝
        q.push(sph(0.04, x0 - 0.04, y0 + 0.12, t * 0.1, 1, 0.8, 0.6, DK, A, 5, 4), sph(0.03, x0 + 0.1, y0 - 0.04, t * 0.1, 1, 0.6, 1, PK, A, 4, 3)); // 귀 · 볼
        for (let j = -1; j <= 1; j += 2) q.push(bx(0.012, 0.012, 0.13, x0 + 0.17, y0 - 0.02 + j * 0.012, t * 0.1, 0xe8dcc8, A, 0, t * 0.3, 0)); } // 수염
      return q; };
    const swimmer = (A, s) => { const q = []; // 엎드려 헤엄 (+x 앞)
      q.push(sph(0.2, 0, 0, 0, 2.0, 0.75, 1.0, BR, A, 10, 6), sph(0.15, 0.08, -0.05, 0, 2.0, 0.5, 0.9, CR, A, 8, 5)); // 몸 · 배
      q.push(...oHead(A, 0.45, 0.1));
      q.push(cone(0.08, 0.5, -0.6, 0, 0, BR, Object.assign({ oTl: 1 }, A), 0, 0, Math.PI / 2, 6)); // 꼬리
      for (const t of [-1, 1]) q.push(sph(0.05, 0.25, -0.1, t * 0.17, 1.3, 0.6, 1, DK, Object.assign({ oPw: t }, A), 5, 4), sph(0.055, -0.3, -0.08, t * 0.15, 1.5, 0.6, 1, DK, Object.assign({ oPw: -t }, A), 5, 4)); // 앞발 · 뒷발
      return q.map(p => { p.m.premultiply(new THREE.Matrix4().makeScale(s, s, s)); return p; }); };
    { const A = { oMo: 1 }, T = { oMo: 1, oTp: 1 }; // 엄마: 배를 위로 하고 누워요
      o.push(sph(0.21, 0, 0.02, 0, 2.0, 0.75, 1.0, BR, A, 10, 6), sph(0.17, 0.02, 0.1, 0, 1.85, 0.5, 0.82, CR, A, 9, 5)); // 몸 · 하얀 배
      o.push(...oHead(A, 0.46, 0.13));
      o.push(cone(0.085, 0.5, -0.62, 0.02, 0, BR, { oMo: 1, oTl: 1 }, 0, 0, Math.PI / 2, 6));
      for (const t of [-1, 1]) o.push(sph(0.06, -0.38, 0.17, t * 0.1, 0.8, 1.4, 1, DK, { oMo: 1, oFt: t }, 5, 4)); // 하늘로 든 발
      o.push(sph(0.09, 0.17, 0.2, 0, 1, 0.42, 1.1, 0xffa8c8, A, 8, 4), sph(0.085, 0.17, 0.235, 0, 1, 0.3, 1.05, 0xffc8dc, A, 8, 4)); // 배 위 분홍 조개
      for (let j = -2; j <= 2; j++) o.push(bx(0.15, 0.012, 0.012, 0.17, 0.255, j * 0.03, 0xff7aa8, A, 0, j * 0.25, 0)); // 조개 무늬
      o.push(beam([0.24, 0.08, -0.13], [0.2, 0.22, -0.07], 0.05, BR, A), sph(0.045, 0.2, 0.23, -0.07, 1, 1, 1, DK, A, 5, 4)); // 조개 잡은 손
      o.push(beam([0.26, 0.08, 0.13], [0.24, 0.3, 0.1], 0.05, BR, T), sph(0.045, 0.24, 0.31, 0.1, 1, 1, 1, DK, T, 5, 4), sph(0.05, 0.2, 0.34, 0.07, 1.2, 0.8, 1, 0x9a9aa8, T, 6, 4)); // 톡톡 손 · 돌멩이
    }
    o.push(...swimmer({ oBb: 1 }, 0.72), ...swimmer({ oBb: 2 }, 0.72), ...swimmer({ oBr: 1 }, 0.9));
    o.push(sph(0.1, 0.22, 0.06, 0, 1, 1, 1, 0xff7aa8, { oBr: 1, oGl: 0.3 }, 5, 4)); // 형 수달 빨간 목도리 매듭
    o.push(torus(0.14, 0.035, 0.32, 0.08, 0, 0xff5a7a, { oBr: 1 }, 0, Math.PI / 2, 0, Math.PI * 2, 10));
    const STN = [[-2.6, 1.2], [-1.8, 2.4], [-0.6, 3.0], [0.8, 3.1]];
    STN.forEach(([x, z], i) => { o.push(sph(0.42, x, -0.05, z, 1, 0.5, 0.9, 0x8a8a92, null, 9, 6), sph(0.3, x - 0.05, 0.12, z, 1, 0.3, 0.8, 0x6ab04a, null, 8, 4)); if (i % 2) o.push(sph(0.06, x + 0.15, 0.2, z - 0.1, 1, 1, 1, 0xffe05a, null, 5, 4), sph(0.06, x + 0.2, 0.2, z, 1, 1, 1, WH, null, 5, 4)); }); // 이끼 징검돌 · 작은 꽃
    for (let j = 1; j <= 10; j++) o.push(sph(0.07, 0, 0, 0, 1, 1.4, 1, j % 2 ? 0xdff4ff : WH, { oSp: j, oGl: 0.9 }, 4, 3)); // 첨벙 물방울
    for (let j = 1; j <= 8; j++) o.push(sph(0.045, 0, 0, 0, 1, 1.3, 1, 0xdff4ff, { oDr: j, oGl: 0.9 }, 4, 3)); // 아기 물장구
    for (let j = 1; j <= 5; j++) o.push(torus(0.4, 0.025, 0, 0, 0, 0xe8f8ff, { oRg: j, oGl: 0.7 }, Math.PI / 2, 0, 0, Math.PI * 2, 16)); // 물결 고리
    for (let j = 1; j <= 4; j++) o.push(cone(0.05, 0.16, 0, 0, 0, [GD, WH, 0xffb0d0, 0xbff4ff][j - 1], { oSt: j, oGl: 2.2 }, 0, 0, 0, 4)); // 톡! 반짝
    const om = animLambert('riverotters', `attribute float oGl, oMo, oTp, oTl, oFt, oPw, oBb, oBr, oSp, oDr, oRg, oSt; varying float vGl; ${ROT} ${HEAD}
      vec3 stn(float i){ if (i < 0.5) return vec3(-2.6, 0.3, 1.2); if (i < 1.5) return vec3(-1.8, 0.3, 2.4); if (i < 2.5) return vec3(-0.6, 0.3, 3.0); return vec3(0.8, 0.3, 3.1); }
      vec3 mc(float t){ return vec3(cos(t * 0.15) * 0.6, 0.0, sin(t * 0.15) * 0.6); }
      vec3 bb(float k, float t){ float a = k * 3.1416 + t * 0.42, c = mod(t + k * 4.5, 9.0), dv = c < 1.6 ? sin(c / 1.6 * 3.1416) : 0.0; return vec3(cos(a) * 1.9, -dv * 0.55, sin(a) * 1.9); }
      const vec3 DV = vec3(1.9, -0.05, 2.0), EM = vec3(-2.9, -0.05, 0.4);
      vec4 br(float t){ float c = mod(t, 10.0); // xyz 자리, w 보임
        if (c < 6.0) { float i = floor(c / 1.5), f = c - i * 1.5; vec3 A = stn(i), B = i < 2.5 ? stn(i + 1.0) : DV; if (f < 1.0) return vec4(A + vec3(0.0, abs(sin(t * 6.0)) * 0.03, 0.0), 1.0); float m = (f - 1.0) / 0.5; return vec4(mix(A, B, m) + vec3(0.0, sin(m * 3.1416) * (i < 2.5 ? 0.7 : 1.0), 0.0), 1.0 - step(5.95, c)); }
        if (c < 9.4) return vec4(mix(DV, EM, (c - 6.0) / 3.4) - vec3(0.0, 0.6, 0.0), 0.0);
        float m = (c - 9.4) / 0.6; return vec4(mix(EM, stn(0.0), m) + vec3(0.0, sin(m * 3.1416) * 0.8, 0.0), 1.0); }
      vec2 brd(float t){ float c = mod(t, 10.0); if (c < 6.0) { float i = floor(c / 1.5); vec3 A = stn(i), B = i < 2.5 ? stn(i + 1.0) : DV; return normalize(B.xz - A.xz); } return normalize(stn(0.0).xz - EM.xz); }`,
      'vGl = oGl;', `
        float tap = step(fract(uTime / 6.0), 0.55), tp = tap * pow(abs(sin(uTime * 5.0)), 0.6);
        if (oMo > 0.5) { vec3 p = transformed;
          if (oTp > 0.5) { vec2 q = rot(vec2(p.x - 0.26, p.y - 0.08), -0.55 * tp); p.x = q.x + 0.26; p.y = q.y + 0.08; }
          if (oFt != 0.0) p.y += 0.03 * sin(uTime * 3.0 + oFt * 1.5);
          if (oTl > 0.5) p.z += sin(uTime * 1.8) * 0.12 * max(0.0, -p.x - 0.35);
          p.yz = rot(p.yz, 0.08 * sin(uTime * 1.3)); p.y += 0.04 * sin(uTime * 1.5);
          vec3 c = mc(uTime), n = mc(uTime + 0.2); transformed = head(p * 1.6, normalize(n.xz - c.xz)) + c; }
        if (oBb > 0.5 || oBr > 0.5) { vec3 p = transformed; float k = oBb > 0.5 ? oBb : 3.0;
          if (oTl > 0.5) p.z += sin(uTime * 5.0 + k) * 0.15 * max(0.0, -p.x - 0.3);
          if (oPw != 0.0) p.y += 0.05 * sin(uTime * 10.0 + oPw * 1.6 + k);
          vec3 c; vec2 d; float vis = 1.0;
          if (k < 2.5) { c = bb(k, uTime); vec3 n = bb(k, uTime + 0.1); d = normalize(n.xz - c.xz); p.xy = rot(p.xy, (n.y - c.y) * 3.0); c.y += 0.03 * sin(uTime * 4.0 + k); }
          else { vec4 b = br(uTime); c = b.xyz; d = brd(uTime); vis = b.w; float cc = mod(uTime, 10.0); if (cc > 5.5 && cc < 6.0) p.xy = rot(p.xy, -(cc - 5.5) * 2.4); }
          transformed = head(p * vis, d) + c; }
        if (oSp > 0.5) { float cc = mod(uTime, 10.0), dv = oSp < 6.5 ? 1.0 : 0.0, s = dv > 0.5 ? (cc - 5.95) / 0.75 : (cc - 9.35) / 0.55, a = oSp * 1.9;
          vec3 at = dv > 0.5 ? DV : EM; float on = step(0.0, s) * step(s, 1.0); s = clamp(s, 0.0, 1.0);
          transformed *= on * (1.0 - s * 0.6); transformed += at + vec3(cos(a) * s * 0.7, sin(s * 3.1416) * 0.9, sin(a) * s * 0.7); }
        if (oDr > 0.5) { float k = oDr < 4.5 ? 1.0 : 2.0, ph = fract(uTime * 1.7 + oDr * 0.29); vec3 c = bb(k, uTime), n = bb(k, uTime + 0.1); vec2 d = normalize(n.xz - c.xz);
          transformed *= sin(ph * 3.1416) * step(-0.05, c.y); transformed += c + vec3(-d.x * (0.35 + ph * 0.4) + sin(oDr * 2.3) * 0.15, sin(ph * 3.1416) * 0.35, -d.y * (0.35 + ph * 0.4) + cos(oDr * 2.3) * 0.15); }
        if (oRg > 0.5) { float ph = fract(uTime * 0.5 + oRg * 0.37); vec3 c = oRg < 2.5 ? mc(uTime) : oRg < 3.5 ? bb(1.0, uTime) : oRg < 4.5 ? bb(2.0, uTime) : DV;
          float on = oRg > 4.5 ? step(mod(uTime, 10.0), 8.0) * step(5.9, mod(uTime, 10.0)) : 1.0; ph = oRg > 4.5 ? clamp((mod(uTime, 10.0) - 5.9) / 2.0, 0.0, 1.0) : ph;
          transformed.xz *= (oRg < 2.5 ? 1.2 : 0.6) + ph * 1.8; transformed *= on * (1.0 - ph); transformed += vec3(c.x, 0.03, c.z); vGl = 0.7 * (1.0 - ph); }
        if (oSt > 0.5) { float ph = fract(uTime * 5.0 / 3.1416), a = oSt * 1.5708 + uTime; vec3 c = mc(uTime), n = mc(uTime + 0.2); vec3 cl = head(vec3(0.18, 0.3, 0.0) * 1.6, normalize(n.xz - c.xz)) + c;
          transformed.xy = rot(transformed.xy, uTime * 6.0 + oSt); transformed *= tap * (1.0 - ph) * 1.2; transformed += cl + vec3(cos(a) * ph * 0.4, 0.15 + ph * 0.35, sin(a) * ph * 0.4); }`, GLOW, THREE.DoubleSide);
    ott = noSlim(new THREE.Mesh(merge(o, ['oGl', 'oMo', 'oTp', 'oTl', 'oFt', 'oPw', 'oBb', 'oBr', 'oSp', 'oDr', 'oRg', 'oSt']), om)); scene.add(ott);

    // ---------- ☁️ 구름 놀이터 (구름 윗면 가운데가 0, +z 가 바깥 앞) ----------
    const c = [], CW = 0xfdfdff, CB = 0xe2ecff;
    for (const [x, y, z, r, sx, sy, sz] of [[0, -0.45, 0, 1.5, 2.0, 0.55, 1.6], [-2.0, -0.4, 0.4, 1.1, 1.2, 0.6, 1.2], [2.0, -0.4, -0.3, 1.15, 1.2, 0.6, 1.2], [0.4, -0.4, 1.7, 1.0, 1.4, 0.55, 1.0], [-0.6, -0.4, -1.6, 1.0, 1.5, 0.55, 1.0], [1.6, -0.35, 1.5, 0.75, 1, 0.7, 1], [-1.7, -0.35, -1.4, 0.75, 1, 0.7, 1]])
      c.push(sph(r, x, y, z, sx, sy, sz, CW, { cGl: 0.55 }, 12, 7), sph(r * 0.9, x * 0.95, y - 0.35, z * 0.95, sx, sy * 0.8, sz, CB, { cGl: 0.4 }, 10, 5)); // 뭉게구름 바닥
    const lamb = A => { const q = [], WO = 0xfffaf4, FC = 0xffe2d8; // +x 앞, 발이 0
      q.push(sph(0.2, 0, 0.26, 0, 1.25, 1, 1, WO, A, 9, 6)); for (const [x, y, z] of [[0.15, 0.36, 0.1], [-0.15, 0.38, -0.08], [0, 0.42, 0.12], [-0.12, 0.3, 0.16], [0.08, 0.32, -0.16]]) q.push(sph(0.1, x, y, z, 1, 1, 1, WO, A, 6, 5)); // 몽실 털
      q.push(sph(0.12, 0.26, 0.38, 0, 1.05, 1, 0.95, FC, A, 8, 6), sph(0.07, 0.24, 0.49, 0, 1.2, 0.8, 1.2, WO, A, 6, 4)); // 얼굴 · 머리 털
      for (const t of [-1, 1]) { q.push(sph(0.06, 0.2, 0.4, t * 0.14, 0.6, 0.4, 1.3, 0xffb8c8, A, 5, 4), sph(0.024, 0.35, 0.41, t * 0.05, 0.7, 1, 0.8, BK, A, 4, 3), sph(0.009, 0.365, 0.42, t * 0.045, 1, 1, 1, WH, A, 4, 3), sph(0.025, 0.34, 0.35, t * 0.08, 0.5, 0.6, 1, PK, A, 4, 3)); // 귀 · 눈 · 볼
        for (const x of [-0.13, 0.13]) q.push(cyl(0.035, 0.03, 0.16, x, 0.08, t * 0.09, 0xd8a8a0, A, 5)); }
      q.push(sph(0.02, 0.38, 0.36, 0, 1, 0.7, 1.2, 0xff7a9a, A, 4, 3)); return q; };
    const chick = A => { const q = [], Y = 0xffe14a;
      q.push(sph(0.15, 0, 0.17, 0, 1.05, 1, 1, Y, A, 9, 6), sph(0.11, 0.07, 0.35, 0, 1, 1, 1, Y, A, 8, 6)); // 몸 · 머리
      q.push(cone(0.04, 0.09, 0.2, 0.34, 0, 0xff9a2a, A, 0, 0, -Math.PI / 2, 4)); // 부리
      for (const t of [-1, 1]) { q.push(sph(0.022, 0.15, 0.39, t * 0.055, 0.7, 1, 0.8, BK, A, 4, 3), sph(0.022, 0.14, 0.33, t * 0.08, 0.5, 0.6, 1, PK, A, 4, 3), sph(0.06, -0.02, 0.2, t * 0.14, 1.2, 0.6, 0.45, 0xffcf2a, Object.assign({ cWg: t }, A), 6, 4), bx(0.08, 0.02, 0.05, 0.03, 0.01, t * 0.06, 0xff9a2a, A)); } // 눈 · 볼 · 날개 · 발
      for (let j = -1; j <= 1; j++) q.push(cone(0.02, 0.07, 0.06 + j * 0.02, 0.48, 0, 0xffcf2a, A, 0, 0, j * 0.4, 4)); return q; };
    // 구름 시소 (가운데 (-1.4, 0.55, 0), 판은 z 방향)
    c.push(sph(0.35, -1.4, 0.15, 0, 1, 0.9, 1, CW, { cGl: 0.55 }, 8, 6), cyl(0.07, 0.07, 0.3, -1.4, 0.5, 0, GD, null, 8));
    for (let j = 0; j < 5; j++) c.push(bx(0.3, 0.07, 0.6, -1.4, 0.58, -1.2 + j * 0.6, [0xff8ab0, 0xffd06a, 0x8ad8ff, 0xb0f08a, 0xc8a0ff][j], { cSs: 1 }));
    for (const z of [-1.1, 1.1]) c.push(beam([-1.4, 0.6, z * 0.92], [-1.4, 0.85, z * 0.92], 0.03, GD, { cSs: 1 }), cyl(0.03, 0.03, 0.3, -1.4, 0.85, z * 0.92, GD, { cSs: 1 }, 6));
    c.push(...place(lamb({ cSs: 1, cRd: 1 }), mtx(-1.4, 0.62, 1.25, 0, Math.PI / 2, 0)), ...place(chick({ cSs: 1, cRd: 2 }), mtx(-1.4, 0.62, -1.25, 0, -Math.PI / 2, 0)));
    // 무지개 줄 구름 그네 (가운데 (1.5, ·, -0.2), 위 막대 높이 2.3)
    for (const z of [-0.85, 0.65]) { for (let j = 0; j < 7; j++) c.push(cyl(0.07, 0.07, 0.33, 1.5, 0.17 + j * 0.33, z, RB[j], null, 8)); c.push(sph(0.2, 1.5, 2.38, z, 1, 0.8, 1, CW, { cGl: 0.55 }, 8, 5)); }
    c.push({ g: new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), m: mtx(1.5, 2.33, -0.1, Math.PI / 2, 0, 0), c: 0xfff4f8, a: null });
    for (const z of [-0.45, 0.25]) c.push(beam([1.5, 2.3, z], [1.5, 0.72, z], 0.025, 0xffb0d8, { cSw: 1 }));
    c.push(sph(0.3, 1.5, 0.7, -0.1, 1.3, 0.35, 1.6, CW, { cSw: 1, cGl: 0.55 }, 8, 5));
    c.push(...place(lamb({ cSw: 1 }).map(p => { p.m.premultiply(new THREE.Matrix4().makeScale(0.85, 0.85, 0.85)); return p; }), mtx(1.5, 0.76, -0.1, 0, 0, 0)));
    // 퐁퐁 구름 트램펄린 + 병아리
    c.push(sph(0.5, 0.1, 0.1, 1.6, 1.2, 0.45, 1.2, CW, { cTr: 1, cGl: 0.6 }, 10, 6), torus(0.55, 0.05, 0.1, 0.2, 1.6, 0xffa8d0, { cTr: 1 }, Math.PI / 2, 0, 0, Math.PI * 2, 18));
    c.push(...chick({ cJp: 1 }));
    // 작은 무지개 문
    for (let j = 0; j < 7; j++) c.push(torus(2.0 + j * 0.11, 0.06, 0, 0.0, -1.9, RB[6 - j], { cGl: 0.9 }, 0, 0, 0, Math.PI, 22));
    for (const x of [-2.4, 2.4]) c.push(sph(0.45, x, 0.1, -1.9, 1, 0.7, 1, CW, { cGl: 0.55 }, 8, 6));
    for (let j = 1; j <= 8; j++) c.push(cone(0.06, 0.18, 0, 0, 0, [WH, 0xfff07a, 0xbff4ff, 0xffc0e0][j % 4], { cSk: j, cGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    for (let j = 1; j <= 3; j++) c.push(sph(0.25, 0, 0, 0, 1.4, 0.8, 1, CW, { cPf: j, cGl: 0.5 }, 7, 5), sph(0.18, 0.25, 0.05, 0, 1, 0.9, 1, CW, { cPf: j, cGl: 0.5 }, 6, 4)); // 둥실 꼬마 구름
    const cm = animLambert('cloudplay', `attribute float cGl, cSs, cRd, cSw, cTr, cJp, cWg, cSk, cPf; varying float vGl; ${ROT}`, 'vGl = cGl;', `
        float sw = 0.38 * sin(uTime * 1.7);
        if (cSs > 0.5) { vec3 p = transformed;
          if (cRd > 0.5) { float up = cRd < 1.5 ? max(0.0, -sin(uTime * 1.7)) : max(0.0, sin(uTime * 1.7)); p.y += up * 0.12 * abs(sin(uTime * 9.0)); }
          vec2 q = rot(vec2(p.z, p.y - 0.55), sw); p.z = q.x; p.y = q.y + 0.55; transformed = p; }
        if (cSw > 0.5) { vec2 q = rot(vec2(transformed.x - 1.5, transformed.y - 2.3), 0.65 * sin(uTime * 2.1)); transformed.x = q.x + 1.5; transformed.y = q.y + 2.3; }
        float jp = abs(sin(uTime * 2.6)), sq = 1.0 - smoothstep(0.0, 0.25, jp);
        if (cTr > 0.5) { transformed.y = 0.1 + (transformed.y - 0.1) * (1.0 - sq * 0.4); transformed.xz = vec2(0.1, 1.6) + (transformed.xz - vec2(0.1, 1.6)) * (1.0 + sq * 0.12); }
        if (cJp > 0.5) { vec3 p = transformed; if (cWg != 0.0) { vec2 q = rot(vec2(p.z, p.y - 0.22), cWg * 0.8 * sin(uTime * 18.0) * smoothstep(0.2, 0.6, jp)); p.z = q.x; p.y = q.y + 0.22; }
          float n = floor(uTime * 2.6 / 3.1416), f = fract(uTime * 2.6 / 3.1416); p.y -= 0.2; p.xy = rot(p.xy, step(1.5, mod(n, 3.0)) * f * 6.2832); p.y += 0.2;
          p.y *= 1.0 - sq * 0.25; p.xz = rot(p.xz, uTime * 0.6); transformed = p * 1.2 + vec3(0.1, 0.26 + jp * 1.3, 1.6); }
        if (cSk > 0.5) { float ph = fract(uTime * 0.3 + cSk / 8.0), a = cSk * 0.785 + uTime * 0.25; transformed.xy = rot(transformed.xy, uTime * 3.0 + cSk); transformed *= sin(ph * 3.1416) * 1.4; transformed += vec3(cos(a) * 2.6, 0.3 + ph * 2.8, sin(a) * 2.6); }
        if (cPf > 0.5) { float a = cPf * 2.094 + uTime * 0.15; transformed += vec3(cos(a) * 3.6, 0.9 + sin(uTime * 0.8 + cPf * 2.0) * 0.35 + cPf * 0.4, sin(a) * 3.6); }
        transformed.y += 0.1 * sin(uTime * 0.9);`, GLOW, THREE.DoubleSide);
    cld = noSlim(new THREE.Mesh(merge(c, ['cGl', 'cSs', 'cRd', 'cSw', 'cTr', 'cJp', 'cWg', 'cSk', 'cPf']), cm)); scene.add(cld);

    // ---------- 🐋 고래 가족 (물 위가 0, +x 로 헤엄) ----------
    const w = [], BL = 0x5aa0f4, BL2 = 0x4a84dc, BY = 0xdcecff;
    const whale = k => { const A = { wK: k }, T = { wK: k, wTl: 1 }, q = [];
      q.push(sph(1.0, 0, 0, 0, 2.6, 0.95, 1.05, BL, A, 16, 10), sph(0.9, 0.3, -0.28, 0, 2.35, 0.72, 0.95, BY, A, 14, 8)); // 몸 · 배
      for (let j = -3; j <= 3; j++) q.push(bx(3.2, 0.03, 0.04, 0.5, -0.82 + Math.abs(j) * 0.02, j * 0.12, 0xb8d4f0, A)); // 배 주름
      for (const t of [-1, 1]) { q.push(sph(0.14, 1.75, 0.12, t * 0.82, 1, 1.1, 0.5, BK, A, 8, 6), sph(0.05, 1.8, 0.18, t * 0.88, 1, 1, 0.6, WH, A, 5, 4), sph(0.16, 1.95, -0.15, t * 0.72, 1, 0.6, 0.4, 0xff9ab8, A, 6, 4)); // 눈 · 반짝 · 볼
        q.push(sph(0.4, 0.7, -0.45, t * 0.95, 1.4, 0.22, 0.8, BL2, { wK: k, wFn: t }, 8, 5)); } // 가슴 지느러미
      q.push(torus(0.55, 0.035, 1.9, -0.05, 0, 0x1a3a6a, A, Math.PI / 2, 0, Math.PI * 0.25, Math.PI * 0.5, 10)); // 웃는 입
      q.push(sph(0.08, 1.0, 0.9, 0, 1.4, 0.4, 1, 0x2a4a8a, A, 6, 4), cone(0.25, 0.45, -1.3, 0.85, 0, BL2, A, 0, 0, 0.5, 6)); // 숨구멍 · 등지느러미
      for (const [x, z] of [[0.2, 0.45], [-0.5, -0.4], [-1.1, 0.3], [0.6, -0.3]]) q.push(sph(0.13, x, 0.86, z, 1, 0.3, 1, 0x9ad0ff, { wK: k, wGl: 1.0 }, 6, 3)); // 등 반짝 무늬
      q.push({ g: new THREE.CylinderGeometry(0.62, 0.22, 1.7, 10), m: mtx(-2.9, 0.08, 0, 0, 0, Math.PI / 2), c: BL, a: T }); // 꼬리 줄기
      for (const t of [-1, 1]) q.push(sph(0.5, -3.85, 0.12, t * 0.6, 0.85, 0.14, 1.3, BL2, T, 9, 4)); // 꼬리 지느러미
      return q; };
    w.push(...whale(1), ...whale(2));
    for (let k = 1; k <= 2; k++) for (let j = 1; j <= 16; j++) w.push(sph(0.13, 0, 0, 0, 1, 1.5, 1, j % 3 ? 0xdff4ff : WH, { wK: k, wSp: j, wGl: 1.1 }, 5, 4)); // 물 뿜기
    for (let k = 1; k <= 2; k++) for (let j = 1; j <= 3; j++) w.push(torus(1.6, 0.06, 0, 0, 0, 0xeef8ff, { wK: k, wRg: j, wGl: 0.7 }, Math.PI / 2, 0, 0, Math.PI * 2, 22)); // 물결 고리
    for (let k = 1; k <= 2; k++) for (let j = 1; j <= 8; j++) w.push(sph(0.14, 0, 0, 0, 1, 1.4, 1, WH, { wK: k, wSl: j, wGl: 0.9 }, 5, 4)); // 꼬리 첨벙
    const wm = animLambert('seawhales', `attribute float wGl, wK, wTl, wFn, wSp, wRg, wSl; varying float vGl; ${ROT}
      float cyc(float k){ return mod(uTime + (k - 1.0) * 1.3, 22.0); }
      float dep(float c){ if (c < 13.0) return 0.0; if (c < 15.0) return smoothstep(13.0, 15.0, c); if (c < 20.5) return 1.0; return 1.0 - smoothstep(20.5, 22.0, c); }
      vec3 woff(float k){ return k < 1.5 ? vec3(0.0) : vec3(-3.4, 0.0, 3.6); }
      float wsc(float k){ return k < 1.5 ? 1.3 : 0.62; }`,
      'vGl = wGl;', `
        float c = cyc(wK), d = dep(c), sc = wsc(wK); vec3 base = woff(wK);
        float pit = -0.5 * sin(3.1416 * clamp((c - 13.0) / 2.0, 0.0, 1.0)) + 0.35 * sin(3.1416 * clamp((c - 20.5) / 1.5, 0.0, 1.0));
        float yy = mix(-0.3, -3.4, d) + 0.08 * sin(uTime * 1.2 + wK), vis = 1.0 - smoothstep(0.8, 0.98, d);
        if (wSp < 0.5 && wRg < 0.5 && wSl < 0.5) { vec3 p = transformed;
          if (wTl > 0.5) { float ta = 0.22 * sin(uTime * 2.4 + wK) + 1.1 * sin(3.1416 * clamp((c - 13.3) / 1.6, 0.0, 1.0)); vec2 q = rot(vec2(p.x + 2.1, p.y), -ta); p.x = q.x - 2.1; p.y = q.y; }
          if (wFn != 0.0) { vec2 q = rot(vec2(p.z - wFn * 0.8, p.y + 0.45), wFn * 0.35 * sin(uTime * 2.0 + wK)); p.z = q.x + wFn * 0.8; p.y = q.y - 0.45; }
          p.z += sin(uTime * 0.9 + wK) * 0.08 * p.x; p.xy = rot(p.xy, pit);
          transformed = p * sc * vis + base + vec3(0.0, yy * sc, 0.0); }
        if (wSp > 0.5) { float on = (step(2.0, c) * step(c, 4.2) + step(7.0, c) * step(c, 9.2)) * (1.0 - d), ph = fract(uTime * 1.25 + wSp / 16.0), a = wSp * 2.4;
          vec3 bh = base + vec3(1.0, 0.25, 0.0) * sc;
          transformed *= on * (1.0 - ph * 0.5) * sc * 0.9; transformed += bh + vec3(cos(a) * ph * 0.7, ph * 3.4 - ph * ph * 1.4, sin(a) * ph * 0.7) * sc; }
        if (wRg > 0.5) { float ph = fract(uTime * 0.35 + wRg / 3.0); transformed.xz *= (0.8 + ph * 1.4) * vec2(1.6, 1.0); transformed *= (1.0 - ph) * (1.0 - d) * sc; transformed += base + vec3(0.0, 0.05, 0.0); vGl = 0.8 * (1.0 - ph); }
        if (wSl > 0.5) { float s = clamp((c - 13.8) / 1.0, 0.0, 1.0), on = step(13.8, c) * step(c, 14.8), a = wSl * 0.785;
          transformed *= on * (1.0 - s * 0.5) * sc; transformed += base + vec3(-3.6 * sc + cos(a) * s * 1.2 * sc, sin(s * 3.1416) * 1.6 * sc, sin(a) * s * 1.2 * sc); }`, NGLOW, THREE.DoubleSide);
    wh = noSlim(new THREE.Mesh(merge(w, ['wGl', 'wK', 'wTl', 'wFn', 'wSp', 'wRg', 'wSl']), wm)); scene.add(wh);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const wet = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return xi > 0 && zi > 0 && xi < w.SX - 1 && zi < w.SZ - 1 && w.get(xi, w.SEA, zi) === w.B.WATER && !w.get(xi, w.SEA + 1, zi); };
  const pool = (x, z, R) => { for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (a * a + b * b <= R * R && !wet(x + a, z + b)) return false; return true; };
  function findFords() { // 강의 얕은 여울 네 곳 (대각선)
    const w = W(), C = w.SX / 2; fords = [];
    for (let k = 0; k < 4; k++) { const th = Math.PI / 4 + k * Math.PI / 2, ux = Math.cos(th), uz = Math.sin(th), tx = -uz, tz = ux; let s = 0, n = 0;
      for (let d = 95; d <= 180; d++) { const x = C + ux * d, z = C + uz * d; if (!wet(x, z) && (wet(x + tx * 8, z + tz * 8) || wet(x - tx * 8, z - tz * 8))) { s += d; n++; } }
      if (n) { const d = s / n; fords.push({ x: C + ux * d, z: C + uz * d, tx, tz, spot: null }); } }
  }
  function findOtter(me) {
    if (!fords) findFords(); ot.on = false; let f = null, bd = 100;
    for (const q of fords) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < bd) { bd = d; f = q; } }
    if (!f) return;
    if (!f.spot || !wet(f.spot[0], f.spot[1])) { f.spot = null;
      for (let off = 6; off <= 24 && !f.spot; off++) for (const sd of [1, -1]) { const x = Math.floor(f.x + f.tx * off * sd) + 0.5, z = Math.floor(f.z + f.tz * off * sd) + 0.5; if (pool(x, z, 4)) { f.spot = [x, z]; break; } } }
    if (!f.spot) return;
    ot.on = true; ot.x = f.spot[0]; ot.z = f.spot[1]; ott.position.set(ot.x, W().SEA + 0.88, ot.z); ott.rotation.y = Math.atan2(f.x - ot.x, f.z - ot.z);
  }
  function airBox(x, y, z) { const w = W(); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let dy = -2; dy <= 3; dy++) if (w.get(Math.floor(x + a), Math.floor(y + dy), Math.floor(z + b))) return false; return true; }
  function findCloud(me) {
    const L = G.Lands, w = W(); cl.on = false; if (!L || !L.isles) return; let bi = -1, bd = 125;
    L.isles.forEach((s, i) => { if (i === 0) return; const d = Math.hypot(s.x - me.x, s.z - me.z); if (d < bd) { bd = d; bi = i; } }); // 첫 섬은 하늘 신전
    if (bi < 0) return; const s = L.isles[bi];
    for (const a of [Math.PI, Math.PI * 0.75, -Math.PI * 0.75, Math.PI / 2, -Math.PI / 2, Math.PI * 0.25, -Math.PI * 0.25]) {
      const x = s.x + Math.cos(a) * (s.r + 4.5), z = s.z + Math.sin(a) * (s.r + 4.5), y = s.y - 0.4;
      if (x < 4 || z < 4 || x > w.SX - 4 || z > w.SZ - 4 || !airBox(x, y, z)) continue;
      cl.on = true; cl.i = bi; cl.x = x; cl.y = y; cl.z = z; cld.position.set(x, y, z); cld.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); return; }
  }
  function deep(x, z) { const w = W(), xi = Math.floor(x), zi = Math.floor(z); return wet(x, z) && w.topSolid(xi, zi) <= w.SEA - 4; }
  function findWhale(me) {
    const w = W(), S = w.SX, Z = w.SZ; wa.on = false;
    const E = [[me.x, 1, 0], [S - me.x, -1, 0], [me.z, 0, 1], [Z - me.z, 0, -1]].sort((p, q) => p[0] - q[0])[0]; if (E[0] > 115) return;
    const nx = E[1], nz = E[2], ux = nz !== 0 ? 1 : 0, uz = nx !== 0 ? 1 : 0, along = ux ? me.x : me.z, len = ux ? S : Z, an = Math.max(60, Math.min(len - 60, along));
    for (const e0 of [13, 10, 16, 8]) { const bx = nx > 0 ? e0 : nx < 0 ? S - e0 : 0, bz = nz > 0 ? e0 : nz < 0 ? Z - e0 : 0, ax = ux ? an : bx, az = uz ? an : bz; let ok = true;
      for (let k = 0; k < 10 && ok; k++) { const p = k / 10 * 6.2832, x = ax + ux * 26 * Math.cos(p) + nx * 5 * Math.sin(p), z = az + uz * 26 * Math.cos(p) + nz * 5 * Math.sin(p); if (!deep(x, z)) ok = false; }
      if (ok) { wa.on = true; wa.ax = ax; wa.az = az; wa.ux = ux; wa.uz = uz; wa.nx = nx; wa.nz = nz; return; } }
  }

  RV.update = function (dt, o) {
    if (!ott) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (key !== w.mode) { key = w.mode; ot.on = cl.on = wa.on = false; oT = cT = wT = 0; fords = null; }
    if (!cr) { RV._hideAll(); return; }
    // 🦦 수달 (여울 가까이)
    oT -= dt; if (oT <= 0) { oT = 3; findOtter(me); }
    ott.visible = ot.on && Math.hypot(ot.x - me.x, ot.z - me.z) < 90 && K.inView(o, ot.x, w.SEA + 1, ot.z, 5);
    if (ott.visible) ott.material.color.setScalar(Math.max(0.6, lit));
    // ☁️ 구름 놀이터 (하늘섬 가까이)
    cT -= dt; if (cT <= 0) { cT = 3; const s = cl.on && G.Lands.isles[cl.i]; if (!cl.on || Math.hypot(s.x - me.x, s.z - me.z) > 125 || !airBox(cl.x, cl.y, cl.z)) findCloud(me); }
    cld.visible = cl.on && Math.hypot(cl.x - me.x, cl.z - me.z) < 120 && K.inView(o, cl.x, cl.y + 1, cl.z, 6);
    if (cld.visible) cld.material.color.setScalar(Math.max(0.75, lit));
    // 🐋 고래 (맨 끝 바다 가까이)
    wT -= dt; if (wT <= 0) { wT = 3; const along = wa.ux ? me.x - wa.ax : me.z - wa.az; if (!wa.on || Math.abs(along) > 45 || Math.hypot(wa.ax - me.x, wa.az - me.z) > 130) findWhale(me); }
    if (wa.on) { const p = o.time * 0.055, x = wa.ax + wa.ux * 26 * Math.cos(p) + wa.nx * 5 * Math.sin(p), z = wa.az + wa.uz * 26 * Math.cos(p) + wa.nz * 5 * Math.sin(p);
      const dx = -wa.ux * 26 * Math.sin(p) + wa.nx * 5 * Math.cos(p), dz = -wa.uz * 26 * Math.sin(p) + wa.nz * 5 * Math.cos(p);
      wh.position.set(x, w.SEA + 0.9, z); wh.rotation.y = Math.atan2(-dz, dx);
      wh.visible = Math.hypot(x - me.x, z - me.z) < 150 && K.inView(o, x, w.SEA + 1, z, 10); if (wh.visible) wh.material.color.setScalar(Math.max(0.6, lit)); }
    else wh.visible = false;
  };
  RV._hideAll = () => { for (const m of [ott, cld, wh]) if (m) m.visible = false; };
  RV._m = () => ({ ott, cld, wh, ot, cl, wa, fords: () => fords });
})(window.G);
