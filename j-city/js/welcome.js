// J-City — 12/29 (2) 장식 다섯 가지
//   · 🌸 왕국 환영 꽃 아치: 왕국에 들어오면 바로 앞에 꽃 아치 + "어서 와요!" 간판, 토끼·곰·고양이·개구리가 손 흔들고 통통, 꽃잎이 팔랑팔랑, 풍선 둥실
//   · 🦭 바닷가 물개 가족: 창조 세상 모래밭 물가에 엄마 물개가 코 위에 비치볼을 통통, 아기 물개는 앞지느러미로 박수 짝짝(반짝), 물고기 양동이
//   · 🐑 구름 다리 아기 양 행렬: 창조 세상 하늘섬에서 꼬마 구름섬까지 뭉게구름 다리 — 방울 단 아기 양 넷이 줄지어 건너갔다 돌아와요
//   · 🦫 비버 가족 댐 공사: 창조 세상 강 여울 옆 물 위에 통나무 댐과 나뭇가지 집 — 안전모 비버 둘이 통나무를 메고 영차영차, 한 마리는 나무를 갉작갉작(나무 부스러기), 한 마리는 나뭇가지 물고 헤엄
//   · 🏮 호수 나라 밤 연꽃 등불 축제: 창조 세상 밤, 호수 나라 넓은 물 위에 연꽃 등불 열네 개가 빙글빙글 떠다니고 가운데 큰 연꽃 등불, 빛 알갱이가 둥실 올라가요
// 모두 블록이 아닌 장식이라 저장·함께하기·놀이 규칙과 상관없어요(내 화면에서만, 땅 블록은 읽기만).
// 그리기 호출: 장식마다 1 (아치 간판 +1) · 가까울 때·화면 안일 때만 · 매 프레임 새로 만드는 물체 없음
window.G = window.G || {};
(function (G) {
  const WC = G.Welcome = {};
  let K, arch, sign, seal, brg, bev, fest, key = '', aT = 0, sT = 0, bT = 0, vT = 0, fT = 0;
  const ac = { on: false, x: 0, y: 0, z: 0 }, se = { on: false, x: 0, y: 0, z: 0 }, br = { on: false, i: -1, x: 0, y: 0, z: 0, a: 0 }, bv = { on: false, x: 0, z: 0 }, fe = { on: false, x: 0, z: 0 };
  const ROT = 'vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }';
  const GLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.05 + min(vGl, 2.6) * 0.3);'];
  const NGLOW = ['varying float vGl;', 'totalEmissiveRadiance += vColor * (0.04 + min(vGl, 2.6) * (0.15 + uNight * 0.45));'];
  const noSlim = m => { m.geometry.userData.big = 0; m.frustumCulled = false; m.visible = false; return m; };

  WC.init = function (scene) {
    K = G.Carnival.kit; const { bx, sph, cyl, mtx, merge, animLambert, RB, place, scaleM, buddy } = K, beam = G.Parade.beam;
    const WH = 0xffffff, BK = 0x221a1a, GD = 0xffcf3a, PK = 0xff9ab0;
    const cone = (r, h, x, y, z, c, A, rx, ry, rz, n) => ({ g: new THREE.ConeGeometry(r, h, n || 6), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const torus = (r, t, x, y, z, c, A, rx, ry, rz, arc, n) => ({ g: new THREE.TorusGeometry(r, t, 4, n || 14, arc || Math.PI * 2), m: mtx(x, y, z, rx, ry, rz), c, a: A });
    const sc = (parts, s) => { for (const p of parts) p.m.premultiply(new THREE.Matrix4().makeScale(s, s, s)); return parts; };

    // ---------- 🌸 환영 꽃 아치 (땅이 0, +z 가 나를 보는 앞, 기둥은 x=±2.3) ----------
    const a = [], LF = 0x4ab84a, LF2 = 0x6ad05a, FL = [0xff7ab0, 0xffe04a, 0xffffff, 0xc89aff, 0xff9a5a, 0x8ad8ff];
    for (const s of [-1, 1]) { const x = s * 2.3;
      a.push(cyl(0.22, 0.28, 2.5, x, 1.25, 0, 0x9a6a3a, null, 8)); // 나무 기둥
      for (let j = 0; j < 6; j++) a.push(sph(0.3, x + Math.sin(j * 2.1) * 0.12, 0.35 + j * 0.42, Math.cos(j * 2.1) * 0.12, 1, 0.8, 1, j % 2 ? LF : LF2, null, 7, 5)); // 감은 덩굴 잎
      for (let j = 0; j < 7; j++) { const t = j * 1.9; a.push(sph(0.11, x + Math.cos(t) * 0.3, 0.4 + j * 0.33, Math.sin(t) * 0.3 + 0.05, 1, 0.7, 1, FL[(j + (s > 0 ? 2 : 0)) % 6], { aGl: 0.5 }, 6, 4), sph(0.045, x + Math.cos(t) * 0.36, 0.42 + j * 0.33, Math.sin(t) * 0.36 + 0.05, 1, 1, 1, GD, { aGl: 0.8 }, 4, 3)); }
      a.push(cyl(0.45, 0.55, 0.3, x, 0.15, 0, 0xc87a4a, null, 10), cyl(0.42, 0.42, 0.05, x, 0.31, 0, 0x6a4a2a, null, 10)); // 화분
    }
    a.push(torus(2.3, 0.2, 0, 2.5, 0, LF, null, 0, 0, 0, Math.PI, 20), torus(2.3, 0.12, 0, 2.5, 0.16, LF2, null, 0, 0, 0, Math.PI, 20)); // 잎 아치
    for (let j = 0; j <= 16; j++) { const t = j / 16 * Math.PI, x = Math.cos(t) * 2.3, y = 2.5 + Math.sin(t) * 2.3;
      a.push(sph(0.17, x, y, 0.2, 1, 1, 0.6, FL[j % 6], { aGl: 0.55, aFl: j + 1 }, 7, 5), sph(0.07, x, y, 0.3, 1, 1, 0.6, j % 3 ? GD : WH, { aGl: 0.9, aFl: j + 1 }, 5, 4)); // 꽃 · 꽃술
      if (j % 2) a.push(sph(0.14, x * 1.08, y + 0.08, -0.15, 1, 0.6, 1, LF2, null, 5, 4)); }
    for (const x of [-0.75, 0.75]) a.push(beam([x, 4.65, 0.05], [x, 4.1, 0.05], 0.02, 0xfff0d0, null)); // 간판 줄
    // 풍선 (기둥 꼭대기에 묶어서)
    [[-2.6, 0xff5a7a], [-2.15, 0x5ab0ff], [2.2, 0xffd84a], [2.6, 0xb07aff]].forEach(([x, c], i) => { const A = { aBl: i + 1 }, y = 4.1 + (i % 2) * 0.45;
      a.push(sph(0.3, x * 1.12, y, 0.1, 1, 1.15, 1, c, Object.assign({ aGl: 0.45 }, A), 9, 7), sph(0.07, x * 1.12 - 0.08, y + 0.15, 0.36, 1, 1.3, 0.6, WH, Object.assign({ aGl: 1 }, A), 4, 3), cone(0.05, 0.09, x * 1.12, y - 0.36, 0.1, c, A, Math.PI, 0, 0, 5));
      a.push(beam([x * 0.98, 2.5, 0.05], [x * 1.12, y - 0.4, 0.1], 0.012, WH, A)); });
    // 동물 친구 (아치 앞, 손 흔들기)
    [['bunny', -3.25, 0.7, 0.95, -1], ['bear', 3.25, 0.7, 1.0, 1], ['cat', -1.4, 1.5, 0.8, 1], ['frog', 1.4, 1.5, 0.8, -1]].forEach(([k, x, z, s, sd], i) => {
      const A = { aHp: i + 1 }, p = buddy(k, A), arm = sd > 0 ? 12 : 11;
      p[arm].a = Object.assign({}, A, { aWv: sd, aPx: x + sd * 0.14 * s, aPy: 0.38 * s });
      a.push(...place(scaleM(p, s), mtx(x, 0, z))); });
    for (let j = 1; j <= 24; j++) { const w = 0.16, h = 0.1; a.push({ g: new THREE.PlaneGeometry(w, h), m: mtx(0, 0, 0), c: FL[j % 6] === WH ? 0xffd0e4 : FL[j % 6], a: { aPt: j, aGl: 0.7 } }); } // 꽃잎
    for (let j = 1; j <= 8; j++) a.push(cone(0.06, 0.2, 0, 0, 0, [WH, 0xfff07a, 0xffc0e0, 0xbff4ff][j % 4], { aSk: j, aGl: 2.4 }, 0, 0, 0, 4)); // 반짝
    const am = animLambert('welarch', `attribute float aGl, aFl, aBl, aHp, aWv, aPx, aPy, aPt, aSk; varying float vGl; ${ROT}`, 'vGl = aGl;', `
        vec3 p = transformed;
        if (aWv != 0.0) { vec2 q = rot(vec2(p.x - aPx, p.y - aPy), aWv * (0.55 + 0.5 * sin(uTime * 7.0 + aHp))); p.x = q.x + aPx; p.y = q.y + aPy; }
        if (aHp > 0.5) p.y += 0.16 * pow(abs(sin(uTime * 2.6 + aHp * 1.9)), 1.5);
        if (aFl > 0.5) { p.z += 0.04 * sin(uTime * 2.0 + aFl); vGl = aGl * (0.7 + 0.5 * sin(uTime * 2.5 + aFl * 0.8)); }
        if (aBl > 0.5) { float h = max(0.0, p.y - 2.5) / 2.0; p.x += 0.12 * h * sin(uTime * 1.1 + aBl * 1.7); p.y += 0.1 * h * sin(uTime * 1.4 + aBl); }
        if (aPt > 0.5) { float ph = fract(uTime * 0.11 + aPt * 0.0417), s = mod(aPt * 0.71, 3.1416); vec3 st = vec3(cos(s) * 2.3, 2.5 + sin(s) * 2.3, 0.2);
          p.xy = rot(p.xy, uTime * 2.3 + aPt); p.yz = rot(p.yz, uTime * 1.7 + aPt * 0.6); p *= 1.0 - smoothstep(0.85, 1.0, ph);
          p += st + vec3(sin(uTime * 1.3 + aPt) * 0.6 * ph, -ph * (st.y - 0.05), ph * 2.4 + cos(aPt * 2.3) * 0.5 * ph); }
        if (aSk > 0.5) { float ph = fract(uTime * 0.35 + aSk / 8.0), s = aSk * 0.39; p.xy = rot(p.xy, uTime * 3.0 + aSk); p *= sin(ph * 3.1416) * 1.3; p += vec3(cos(s) * 2.9, 2.5 + sin(s) * 2.9, 0.4); }
        transformed = p;`, GLOW, THREE.DoubleSide);
    arch = noSlim(new THREE.Mesh(merge(a, ['aGl', 'aFl', 'aBl', 'aHp', 'aWv', 'aPx', 'aPy', 'aPt', 'aSk']), am)); scene.add(arch);
    { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 120; const x = cv.getContext('2d');
      x.fillStyle = '#ffe9b0'; x.strokeStyle = '#b8743a'; x.lineWidth = 10; x.beginPath(); if (x.roundRect) x.roundRect(6, 6, 308, 108, 26); else x.rect(6, 6, 308, 108); x.fill(); x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff4f86'; x.font = 'bold 50px sans-serif'; x.fillText('어서 와요!', 160, 48);
      x.fillStyle = '#6a4ad0'; x.font = 'bold 26px sans-serif'; x.fillText('진혁 · 진율 왕국', 160, 92); for (const [fx, fc] of [[48, '#ff7ab0'], [272, '#ffb02a']]) { x.fillStyle = fc; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(fx + Math.cos(j * 1.2566) * 9, 92 + Math.sin(j * 1.2566) * 9, 7, 0, 6.3); x.fill(); } x.fillStyle = '#fff3a0'; x.beginPath(); x.arc(fx, 92, 6, 0, 6.3); x.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 2;
      sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.72), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, transparent: true }));
      sign.position.set(0, 3.75, 0.05); arch.add(sign); }

    // ---------- 🦭 물개 가족 (모래 위가 0, 물은 +z 쪽, 물개는 -z(땅 쪽)를 봐요) ----------
    const s = [], GR = 0x8a98ac, LG = 0xd4dce8, DG = 0x6a7890;
    const sealP = (A, H, Fl) => { const q = [];
      q.push(sph(0.42, 0, 0.32, 0.15, 0.9, 0.72, 1.55, GR, A, 10, 7), sph(0.3, 0, 0.5, -0.35, 0.95, 1.05, 0.8, LG, A, 9, 6)); // 몸 · 가슴
      for (const [x, y, z] of [[0.15, 0.55, 0.3], [-0.2, 0.5, 0.0], [0.05, 0.6, -0.1]]) q.push(sph(0.04, x, y, z, 1, 0.4, 1, DG, A, 4, 3)); // 점박이
      q.push(sph(0.28, 0, 0.95, -0.5, 1, 0.95, 1, GR, H, 9, 7), sph(0.15, 0, 0.86, -0.74, 1.2, 0.8, 1, LG, H, 7, 5), sph(0.05, 0, 0.92, -0.86, 1.3, 0.9, 1, BK, H, 5, 4)); // 머리 · 주둥이 · 코
      for (const t of [-1, 1]) { q.push(sph(0.055, t * 0.12, 1.02, -0.72, 0.9, 1.1, 0.7, BK, H, 5, 4), sph(0.02, t * 0.13, 1.05, -0.77, 1, 1, 1, WH, H, 4, 3), sph(0.05, t * 0.16, 0.85, -0.7, 1, 0.6, 0.5, PK, H, 4, 3));
        for (let j = -1; j <= 1; j += 2) q.push(bx(0.15, 0.01, 0.01, t * 0.14, 0.86 + j * 0.02, -0.8, 0xe8e8f0, H, 0, 0, t * j * 0.15));
        q.push(sph(0.13, t * 0.36, 0.22, -0.3, 0.45, 0.25, 1.3, DG, Object.assign({ sFp: t }, Fl || A), 6, 4)); // 앞지느러미
        q.push(sph(0.13, t * 0.14, 0.1, 0.88, 1.3, 0.2, 0.8, DG, A, 6, 4)); } // 뒷지느러미
      return q; };
    s.push(...place(sealP({ sMo: 1 }, { sMo: 1, sHd: 1 }), mtx(-0.75, 0, 0)));
    s.push(...place(sc(sealP({ sBy: 1 }, { sBy: 1, sHd: 2 }, { sBy: 1, sCl: 1 }), 0.62), mtx(0.85, 0, -0.1)));
    for (let j = 0; j < 6; j++) s.push({ g: new THREE.SphereGeometry(0.22, 3, 7, j * Math.PI / 3, Math.PI / 3), m: mtx(0, 0, 0), c: [0xff4a5a, WH, 0x3aa0ff, WH, 0xffd83a, WH][j], a: { sBl: 1 } }); // 비치볼
    s.push(sph(0.05, 0, 0.22, 0, 1, 0.4, 1, 0xff4a5a, { sBl: 1 }, 5, 3), sph(0.05, 0, -0.22, 0, 1, 0.4, 1, 0x3aa0ff, { sBl: 1 }, 5, 3));
    s.push(cyl(0.2, 0.16, 0.3, 0.05, 0.15, -1.0, 0x4a8ae0, null, 10, true), cyl(0.15, 0.15, 0.02, 0.05, 0.26, -1.0, 0x9adcff, null, 10), torus(0.2, 0.02, 0.05, 0.3, -1.0, 0x9ad0ff, null, Math.PI / 2, 0, 0, Math.PI * 2, 12)); // 물고기 양동이
    for (const [x, z, r] of [[-0.03, -1.03, 0.5], [0.12, -0.96, -0.4]]) s.push(cone(0.07, 0.14, x, 0.38, z, 0xff9a2a, null, Math.PI, 0, r, 4), sph(0.06, x, 0.27, z, 0.6, 1.2, 0.6, 0xffa84a, null, 5, 4));
    for (let j = 1; j <= 5; j++) s.push(cone(0.05, 0.16, 0, 0, 0, [GD, WH, 0xffb0d0, 0xbff4ff, 0xfff07a][j - 1], { sSt: j, sGl: 2.3 }, 0, 0, 0, 4)); // 짝짝 반짝
    s.push(torus(0.12, 0.012, 0.55, 0.01, -0.3, 0xffe0a0, null, Math.PI / 2, 0, 0, Math.PI * 2, 8), sph(0.08, 0.45, 0.04, 0.5, 1.2, 0.5, 1, 0xffb0c8, null, 6, 3)); // 모래 위 조개
    const sm = animLambert('welseals', `attribute float sGl, sMo, sBy, sHd, sFp, sCl, sBl, sSt; varying float vGl; ${ROT}`, 'vGl = sGl;', `
        vec3 p = transformed; float on = step(fract(uTime / 7.0), 0.55), cl = pow(abs(sin(uTime * 4.0)), 3.0) * on;
        float bb = abs(sin(uTime * 2.6));
        if (sHd > 1.5) { vec2 q = rot(vec2(p.z + 0.36, p.y - 0.42), 0.12 * sin(uTime * 4.0) * on); p.z = q.x - 0.36; p.y = q.y + 0.42; }
        if (sHd > 0.5 && sHd < 1.5) { vec2 q = rot(vec2(p.x + 0.75, p.y - 0.65), 0.08 * sin(uTime * 2.6)); p.x = q.x - 0.75; p.y = q.y + 0.65; p.y += 0.04 * bb; }
        if (sCl > 0.5) { p.x -= sFp * cl * 0.12; p.y += cl * 0.12 + on * 0.06; p.z -= cl * 0.06; }
        if (sMo > 0.5 && sFp != 0.0) p.y += 0.04 * sin(uTime * 3.0 + sFp);
        if (sBy > 0.5) p.y += 0.03 * abs(sin(uTime * 4.0)) * on;
        if (sBl > 0.5) { p.xy = rot(p.xy, uTime * 3.0); p.yz = rot(p.yz, uTime * 1.3); p += vec3(-0.75 + 0.08 * sin(uTime * 2.6), 1.48 + bb * 0.85, -0.82); }
        if (sSt > 0.5) { float ph = fract(uTime * 4.0 / 3.1416 - 0.5), a = sSt * 1.2566 + uTime; p.xy = rot(p.xy, uTime * 6.0 + sSt); p *= on * (1.0 - ph) * 1.3; p += vec3(0.85 + cos(a) * ph * 0.45, 0.62 + ph * 0.45, -0.42 + sin(a) * ph * 0.2); }
        transformed = p;`, GLOW, THREE.DoubleSide);
    seal = noSlim(new THREE.Mesh(merge(s, ['sGl', 'sMo', 'sBy', 'sHd', 'sFp', 'sCl', 'sBl', 'sSt']), sm)); scene.add(seal);

    // ---------- 🐑 구름 다리 + 아기 양 행렬 (섬 끝이 0, +x 로 15칸 가면 꼬마 구름섬) ----------
    const c = [], CW = 0xfdfdff, CB = 0xe4eeff, LEN = 15;
    const by = u => 1.3 * Math.sin(Math.PI * u);
    for (let j = 0; j <= 22; j++) { const u = j / 22, x = u * LEN, y = by(u); c.push(sph(0.75, x, y - 0.45, 0, 1.3, 0.55, 1.15, j % 2 ? CW : CB, { bGl: 0.5 }, 9, 5)); if (j % 3 === 1) c.push(sph(0.5, x, y - 0.7, (j % 2 ? 1 : -1) * 0.5, 1, 0.7, 1, CB, { bGl: 0.4 }, 7, 4)); }
    for (const sd of [-1, 1]) for (let j = 0; j <= 30; j++) { const u = j / 30; c.push(sph(0.07, u * LEN, by(u) + 0.6, sd * 0.9, 1.6, 1, 1, RB[j % 7], { bGl: 0.8 }, 4, 3)); } // 무지개 구슬 난간
    for (const sd of [-1, 1]) for (let j = 0; j <= 6; j++) { const u = j / 6; c.push(cyl(0.04, 0.04, 0.6, u * LEN, by(u) + 0.3, sd * 0.9, 0xfff4fa, null, 6)); }
    c.push(sph(2.1, LEN + 1.6, -1.1, 0, 1.2, 0.5, 1.2, CW, { bGl: 0.55 }, 12, 6), sph(1.6, LEN + 1.8, -1.5, 0.3, 1.2, 0.5, 1.1, CB, { bGl: 0.4 }, 10, 5), sph(1.0, LEN + 0.6, -0.9, 1.4, 1, 0.6, 1, CW, { bGl: 0.5 }, 8, 5), sph(1.0, LEN + 2.6, -0.9, -1.3, 1, 0.6, 1, CW, { bGl: 0.5 }, 8, 5)); // 꼬마 구름섬
    for (let j = 0; j < 9; j++) { const t = j * 0.7, r = 0.9 + (j % 3) * 0.45, x = LEN + 1.8 + Math.cos(t) * r, z = Math.sin(t) * r; c.push(cyl(0.015, 0.015, 0.25, x, 0.12, z, 0x5ab04a, null, 4), sph(0.1, x, 0.27, z, 1, 0.6, 1, [0xff8ab8, 0xffe04a, 0xc8a0ff, WH][j % 4], { bGl: 0.6 }, 6, 4)); } // 구름 꽃
    c.push(cyl(0.05, 0.05, 1.0, LEN + 2.4, 0.5, 0.6, 0x9a6a3a, null, 6), cyl(0.18, 0.18, 0.08, LEN + 2.4, 1.05, 0.6, 0xffd84a, null, 10)); // 꼬마 이정표 기둥 · 노란 판
    const lamb = (A, k) => { const q = [], WO = 0xfffaf4, FC = 0xffe2d8; // +x 앞, 발이 0
      q.push(sph(0.2, 0, 0.27, 0, 1.25, 1, 1, WO, A, 8, 6)); for (const [x, y, z] of [[0.15, 0.37, 0.1], [-0.15, 0.39, -0.08], [0, 0.43, 0.12], [-0.12, 0.31, 0.16], [0.08, 0.33, -0.16]]) q.push(sph(0.1, x, y, z, 1, 1, 1, WO, A, 6, 4));
      q.push(sph(0.12, 0.27, 0.4, 0, 1.05, 1, 0.95, FC, A, 7, 5), sph(0.07, 0.25, 0.51, 0, 1.2, 0.8, 1.2, WO, A, 6, 4));
      for (const t of [-1, 1]) { q.push(sph(0.06, 0.2, 0.42, t * 0.14, 0.6, 0.4, 1.3, 0xffb8c8, A, 5, 4), sph(0.024, 0.36, 0.43, t * 0.05, 0.7, 1, 0.8, BK, A, 4, 3), sph(0.025, 0.35, 0.37, t * 0.08, 0.5, 0.6, 1, PK, A, 4, 3));
        for (const x of [-0.13, 0.13]) q.push(cyl(0.035, 0.03, 0.17, x, 0.085, t * 0.09, 0xd8a8a0, Object.assign({ bLg: x * t > 0 ? 1 : -1 }, A), 5)); }
      q.push(torus(0.07, 0.015, 0.22, 0.27, 0, [0xff5a7a, 0x5ab0ff, 0xffb03a, 0xb07aff][k - 1], A, 0, Math.PI / 2, 0, Math.PI * 2, 8), sph(0.05, 0.27, 0.2, 0, 1, 1, 1, GD, A, 5, 4)); // 목걸이 · 금방울
      if (k === 1) q.push(cyl(0.012, 0.012, 0.5, -0.05, 0.7, 0.1, 0x9a6a3a, A, 4), { g: new THREE.PlaneGeometry(0.28, 0.18), m: mtx(-0.19, 0.86, 0.1), c: 0xff6a9a, a: Object.assign({ bGl: 0.5, bFg: 1 }, A) }); // 대장 깃발
      return q; };
    for (let k = 1; k <= 4; k++) c.push(...lamb({ bK: k }, k));
    for (let j = 1; j <= 6; j++) c.push(sph(0.06, 0, 0, 0, 1, 1, 1, [0xff9ac8, WH, 0xfff07a][j % 3], { bNt: j, bGl: 1.6 }, 4, 3)); // 방울 소리 반짝
    const cm = animLambert('welbridge', `attribute float bGl, bK, bLg, bFg, bNt; varying float vGl; ${ROT}
      float bh(float u){ return 1.3 * sin(3.1416 * clamp(u, 0.0, 1.0)); }
      float lu(float k){ float f = fract(uTime / 32.0 - (k - 1.0) * 0.018); return f < 0.5 ? f * 2.0 : 2.0 - f * 2.0; }
      float ld(float k){ float f = fract(uTime / 32.0 - (k - 1.0) * 0.018); return f < 0.5 ? 1.0 : -1.0; }`, 'vGl = bGl;', `
        vec3 p = transformed;
        if (bK > 0.5) { float u = lu(bK), d = ld(bK), x = -0.4 + u * 18.0; float y = x < 0.0 ? 0.0 : x <= 15.0 ? bh(x / 15.0) : 0.0;
          if (bLg != 0.0) p.x += bLg * 0.05 * sin(uTime * 12.0 + bK);
          if (bFg > 0.5) p.z += 0.04 * sin(uTime * 8.0 + p.x * 20.0) * (p.x + 0.05) * -4.0;
          float sl = x > 0.0 && x < 15.0 ? atan(1.3 * 3.1416 / 15.0 * cos(3.1416 * x / 15.0)) * d : 0.0; p.xy = rot(p.xy, sl);
          if (d < 0.0) p.xz = -p.xz; p.y += abs(sin(uTime * 6.0 + bK)) * 0.05; transformed = p + vec3(x, y, 0.15 * sin(bK * 1.9)); }
        else if (bNt > 0.5) { float k = mod(bNt, 4.0) + 1.0, u = lu(k), x = -0.4 + u * 18.0, y = x < 0.0 ? 0.0 : x <= 15.0 ? bh(x / 15.0) : 0.0, ph = fract(uTime * 0.8 + bNt * 0.37);
          p *= sin(ph * 3.1416); transformed = p + vec3(x + sin(bNt * 2.0) * 0.2, y + 0.4 + ph * 0.7, cos(bNt * 2.0) * 0.2); }
        else transformed = p + vec3(0.0, 0.06 * sin(uTime * 0.8 + p.x * 0.4), 0.0);`, GLOW, THREE.DoubleSide);
    brg = noSlim(new THREE.Mesh(merge(c, ['bGl', 'bK', 'bLg', 'bFg', 'bNt']), cm)); scene.add(brg);

    // ---------- 🦫 비버 댐 (물 위가 0, 댐은 x=-2.5~2.5 z=0, 나뭇가지 집은 +z) ----------
    const v = [], BV = 0x9a6034, BT = 0xd8b088, BD = 0x5a3a28, LOG = 0x8a5a30, LOG2 = 0xb07a48, HAT = 0xffd02a;
    const beaver = (A, H, hat) => { const q = []; // 서 있는 비버, +z 앞, 발이 0
      q.push(sph(0.2, 0, 0.3, 0, 1, 1.3, 0.95, BV, A, 8, 6), sph(0.14, 0, 0.28, 0.1, 1, 1.25, 0.55, BT, A, 7, 5));
      q.push(sph(0.15, 0, 0.62, 0.02, 1, 0.95, 1, BV, H, 8, 6), sph(0.08, 0, 0.58, 0.14, 1.25, 0.8, 1, BT, H, 6, 4), sph(0.035, 0, 0.62, 0.21, 1.3, 0.9, 1, BK, H, 4, 3), bx(0.07, 0.07, 0.02, 0, 0.51, 0.19, WH, H));
      for (const t of [-1, 1]) { q.push(sph(0.026, t * 0.065, 0.68, 0.13, 0.9, 1.1, 0.7, BK, H, 4, 3), sph(0.01, t * 0.07, 0.69, 0.15, 1, 1, 1, WH, H, 4, 3), sph(0.04, t * 0.11, 0.74, 0, 1, 1, 0.6, BD, H, 4, 3), sph(0.03, t * 0.1, 0.56, 0.12, 1, 0.6, 1, PK, H, 4, 3));
        q.push(sph(0.05, t * 0.09, 0.03, 0.06, 1, 0.5, 1.5, BD, A, 4, 3)); }
      q.push(sph(0.14, 0, 0.08, -0.28, 0.9, 0.22, 1.6, BD, Object.assign({ vTl: 1 }, A), 6, 4));
      for (let j = -1; j <= 1; j++) q.push(bx(0.18, 0.01, 0.01, 0, 0.11, -0.28 + j * 0.1, 0x3a2418, Object.assign({ vTl: 1 }, A)));
      if (hat) q.push(sph(0.16, 0, 0.72, 0.02, 1, 0.65, 1, HAT, H, 8, 4), cyl(0.21, 0.21, 0.02, 0, 0.72, 0.06, HAT, H, 10), bx(0.04, 0.1, 0.25, 0, 0.8, 0.02, 0xffe46a, H));
      return q; };
    for (let L = 0; L < 2; L++) for (let j = 0; j < 18; j++) { const x = -2.4 + j * 0.28 + L * 0.14; if (x > 2.45) continue; v.push({ g: new THREE.CylinderGeometry(0.14, 0.14, 1.0 - L * 0.25, 7), m: mtx(x, -0.05 + L * 0.24, Math.sin(j * 1.7) * 0.06, Math.PI / 2, 0, 0), c: (j + L) % 3 ? LOG : LOG2, a: null }); }
    for (let j = 0; j < 9; j++) { const x = -2.2 + j * 0.55; v.push(beam([x, 0.3, -0.35], [x + 0.4, 0.42, 0.3], 0.025, 0x6a4a2a, null)); } // 엮은 나뭇가지
    for (const x of [-2.55, 2.55]) v.push(sph(0.35, x, 0.0, 0, 1, 0.5, 1.2, 0x7a5a3a, null, 7, 4)); // 진흙
    v.push(sph(1.0, 0.3, -0.1, 1.9, 1.25, 0.8, 1.15, 0x7a5434, null, 10, 6)); // 나뭇가지 집
    for (let j = 0; j < 14; j++) { const t = j * 0.45, r = 0.95 + (j % 3) * 0.12, x = 0.3 + Math.cos(t) * r * 1.2, z = 1.9 + Math.sin(t) * r; v.push(beam([x, 0.05, z], [0.3 + (x - 0.3) * 0.25, 0.75 + (j % 2) * 0.05, 1.9 + (z - 1.9) * 0.25], 0.035, j % 2 ? 0x8a6038 : 0x5a3a22, null)); }
    v.push(sph(0.26, 1.55, 0.12, 1.9, 0.5, 0.9, 0.9, 0x2a1a10, null, 6, 4), sph(0.12, 0.3, 0.75, 1.9, 1, 0.5, 1, 0x4ab84a, null, 6, 3)); // 문 · 지붕 풀
    // 통나무 멘 두 비버 (짝 자리: +x 로 걸어요)
    v.push(...place(beaver({ vPr: 1, vBb: 1 }, { vPr: 1, vBb: 1 }, true), mtx(0.5, 0, 0, 0, Math.PI / 2, 0)), ...place(beaver({ vPr: 1, vBb: 2 }, { vPr: 1, vBb: 2 }, true), mtx(-0.5, 0, 0, 0, Math.PI / 2, 0)));
    v.push({ g: new THREE.CylinderGeometry(0.1, 0.1, 1.7, 8), m: mtx(0, 0.92, 0, 0, 0, Math.PI / 2), c: LOG2, a: { vPr: 1 } }, cyl(0.08, 0.08, 0.01, 0.86, 0.92, 0, 0xe8c890, { vPr: 1 }, 8));
    v.lastLog = v[v.length - 1]; v.lastLog.m = mtx(0.855, 0.92, 0, 0, 0, Math.PI / 2);
    for (const x of [0.5, -0.5]) for (const t of [-1, 1]) v.push(beam([x, 0.42, t * 0.14], [x, 0.88, t * 0.08], 0.035, BV, { vPr: 1, vBb: x > 0 ? 1 : 2 }));
    // 갉작 비버 + 나무 (댐 오른쪽 끝 진흙 위)
    v.push(...place(beaver({ vGn: 1 }, { vGn: 1, vHd: 1 }, false), mtx(2.75, 0.12, -0.55, 0, -Math.PI / 2.6, 0)));
    v.push(cyl(0.13, 0.15, 0.4, 2.35, 0.3, -0.75, LOG, null, 8), cone(0.13, 0.16, 2.35, 0.58, -0.75, 0xe8c890, null, Math.PI, 0, 0, 8), cone(0.13, 0.16, 2.35, 0.73, -0.75, 0xe8c890, null, 0, 0, 0, 8), cyl(0.13, 0.13, 0.7, 2.35, 1.15, -0.75, LOG, null, 8));
    for (let j = 0; j < 4; j++) v.push(sph(0.28, 2.35 + Math.cos(j * 1.6) * 0.2, 1.6 + (j % 2) * 0.15, -0.75 + Math.sin(j * 1.6) * 0.2, 1, 0.8, 1, j % 2 ? 0x4ab84a : 0x6ad05a, null, 6, 4));
    for (let j = 1; j <= 7; j++) v.push(bx(0.06, 0.02, 0.04, 0, 0, 0, 0xf0d0a0, { vCh: j, vGw: 0.4 })); // 나무 부스러기
    // 헤엄 비버 (나뭇가지 물고)
    { const A = { vSw: 1 }; v.push(sph(0.22, 0, 0.0, 0, 1.6, 0.55, 1, BV, A, 8, 5), sph(0.14, 0.38, 0.08, 0, 1, 0.9, 1, BV, A, 7, 5), sph(0.06, 0.5, 0.06, 0, 1.2, 0.8, 1, BT, A, 5, 4), sph(0.025, 0.55, 0.09, 0, 1, 1, 1, BK, A, 4, 3));
      for (const t of [-1, 1]) v.push(sph(0.022, 0.46, 0.15, t * 0.06, 1, 1, 1, BK, A, 4, 3), sph(0.03, 0.34, 0.2, t * 0.09, 1, 1, 0.6, BD, A, 4, 3));
      v.push(sph(0.12, -0.42, 0.02, 0, 1.6, 0.25, 0.9, BD, Object.assign({ vTl: 2 }, A), 6, 4), beam([0.52, 0.04, -0.4], [0.52, 0.06, 0.4], 0.02, 0x6a4a2a, A), sph(0.1, 0.52, 0.08, 0.42, 1, 0.6, 1, 0x5ac84a, A, 5, 3), sph(0.09, 0.52, 0.08, -0.4, 1, 0.6, 1, 0x6ad05a, A, 5, 3)); }
    for (let j = 1; j <= 3; j++) v.push(torus(0.4, 0.025, 0, 0, 0, 0xe8f8ff, { vRg: j, vGw: 0.7 }, Math.PI / 2, 0, 0, Math.PI * 2, 14)); // 물결 고리
    for (let j = 1; j <= 6; j++) v.push(sph(0.05, 0, 0, 0, 1, 1.4, 1, 0xdff4ff, { vSp: j, vGw: 0.9 }, 4, 3)); // 꼬리 철썩 물방울
    const vm = animLambert('welbeaver', `attribute float vGw, vPr, vBb, vGn, vHd, vCh, vSw, vTl, vRg, vSp; varying float vGl; ${ROT}
      vec3 sw(float t){ return vec3(-0.6 + cos(t * 0.45) * 1.5, 0.0, -2.7 + sin(t * 0.45) * 0.9); }`, 'vGl = vGw;', `
        vec3 p = transformed;
        if (vPr > 0.5) { float f = fract(uTime / 9.0), u = f < 0.5 ? f * 2.0 : 2.0 - f * 2.0, d = f < 0.5 ? 1.0 : -1.0; u = smoothstep(0.0, 1.0, u);
          float st = vBb > 0.5 ? abs(sin(uTime * 7.0 + vBb * 1.57)) * 0.06 : max(abs(sin(uTime * 7.0)), abs(sin(uTime * 7.0 + 1.57))) * 0.05;
          if (vTl > 0.5) p.y += 0.04 * sin(uTime * 7.0 + vBb);
          p.y += st; if (d < 0.0) p.xz = -p.xz; transformed = p + vec3(-1.4 + u * 2.8, 0.36, 0.0); }
        else if (vGn > 0.5) { if (vHd > 0.5) { vec3 c = vec3(2.75, 0.62, -0.55); vec3 r = p - c; r.y += 0.05 * abs(sin(uTime * 14.0)); p = c + r; }
          if (vTl > 0.5) p.y += 0.03 * sin(uTime * 3.0); transformed = p; }
        else if (vCh > 0.5) { float ph = fract(uTime * 1.6 + vCh * 0.143), a = vCh * 0.9; p.xy = rot(p.xy, uTime * 9.0 + vCh); p *= 1.0 - ph * 0.6;
          transformed = p + vec3(2.45 + cos(a) * ph * 0.5, 0.66 + sin(ph * 3.1416) * 0.4 - ph * 0.5, -0.62 + sin(a) * ph * 0.5); }
        else if (vSw > 0.5) { vec3 c = sw(uTime), n = sw(uTime + 0.2); vec2 d = normalize(n.xz - c.xz);
          if (vTl > 1.5) { float sl = smoothstep(0.85, 1.0, fract(uTime / 7.0)); p.y += sin(uTime * 3.0) * 0.03 + sl * 0.25 * max(0.0, -p.x - 0.3) * 2.0; }
          p.y += 0.02 * sin(uTime * 2.0); transformed = vec3(p.x * d.x - p.z * d.y, p.y, p.x * d.y + p.z * d.x) + c + vec3(0.0, 0.03, 0.0); }
        else if (vRg > 0.5) { float ph = fract(uTime * 0.6 + vRg / 3.0); vec3 c = sw(uTime - ph * 1.5); p.xz *= 0.6 + ph * 1.6; p *= 1.0 - ph; transformed = p + vec3(c.x, 0.03, c.z); vGl = 0.7 * (1.0 - ph); }
        else if (vSp > 0.5) { float f = fract(uTime / 7.0), s = clamp((f - 0.93) / 0.07, 0.0, 1.0), on = step(0.93, f), a = vSp * 1.05; vec3 c = sw(uTime), n = sw(uTime + 0.2); vec2 d = normalize(n.xz - c.xz);
          p *= on * (1.0 - s * 0.5); transformed = p + c + vec3(-d.x * 0.6 + cos(a) * s * 0.5, sin(s * 3.1416) * 0.6, -d.y * 0.6 + sin(a) * s * 0.5); }
        else transformed = p;`, GLOW, THREE.DoubleSide);
    bev = noSlim(new THREE.Mesh(merge(v, ['vGw', 'vPr', 'vBb', 'vGn', 'vHd', 'vCh', 'vSw', 'vTl', 'vRg', 'vSp']), vm)); scene.add(bev);

    // ---------- 🏮 연꽃 등불 축제 (물 위가 0, 가운데 큰 등불) ----------
    const f = [], P1 = 0xff9ac4, P2 = 0xffc8de, PAD = 0x3aa04a;
    const lotusL = (A, big) => { const q = [];
      q.push(cyl(0.42, 0.42, 0.03, 0, 0.0, 0, PAD, A, 12), cyl(0.36, 0.36, 0.035, 0.05, 0.005, 0, 0x5ac05a, A, 10));
      for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4; q.push(sph(0.16, Math.cos(t) * 0.17, 0.12, Math.sin(t) * 0.17, 0.55, 1.15, 0.38, P1, Object.assign({ fGl: 0.95 }, A), 6, 4)); q.lastP = q[q.length - 1]; q.lastP.m = mtx(Math.cos(t) * 0.17, 0.13, Math.sin(t) * 0.17, 0, -t, -0.5); }
      for (let j = 0; j < 5; j++) { const t = j * 1.2566 + 0.3; q.push({ g: (() => { const g = new THREE.SphereGeometry(0.12, 5, 4); g.scale(0.5, 1.1, 0.35); return g; })(), m: mtx(Math.cos(t) * 0.09, 0.17, Math.sin(t) * 0.09, 0, -t, -0.25), c: P2, a: Object.assign({ fGl: 1.4 }, A) }); }
      q.push(cyl(0.05, 0.05, 0.14, 0, 0.22, 0, 0xfff4d8, Object.assign({ fGl: 1.4 }, A), 8), sph(0.04, 0, 0.33, 0, 1, 1.6, 1, 0xffb02a, Object.assign({ fGl: 2.6, fFm: 1 }, A), 6, 4), sph(0.022, 0, 0.32, 0, 1, 1.4, 1, 0xfff4a0, Object.assign({ fGl: 2.6, fFm: 1 }, A), 5, 3));
      q.push(torus(0.5, 0.03, 0, 0.01, 0, 0xffd080, Object.assign({ fGl: 2.0, fHl: 1 }, A), Math.PI / 2, 0, 0, Math.PI * 2, 16)); // 물 위 빛 고리
      return big ? sc(q, 2.4) : q; };
    for (let k = 1; k <= 14; k++) f.push(...lotusL({ fK: k }, false));
    f.push(...lotusL({ fC: 1 }, true));
    for (let j = 1; j <= 12; j++) f.push(sph(0.06, 0, 0, 0, 1, 1, 1, [0xfff0a0, 0xffc890, 0xffb0d0][j % 3], { fOr: j, fGl: 2.6 }, 4, 3)); // 빛 알갱이
    const fm = animLambert('wellantern', `attribute float fGl, fK, fC, fFm, fHl, fOr; varying float vGl; ${ROT}
      vec3 lp(float k){ float r = 1.8 + mod(k * 1.7, 4.2), a = k * 2.4 + uTime * (0.05 + 0.025 * mod(k, 3.0)) * (mod(k, 2.0) > 0.5 ? 1.0 : -1.0); return vec3(cos(a) * r, 0.04 * sin(uTime * 1.5 + k), sin(a) * r); }`, 'vGl = fGl;', `
        vec3 p = transformed;
        if (fFm > 0.5) { float fl = 1.0 + 0.25 * sin(uTime * 13.0 + fK * 2.0); p.y = (p.y - 0.31 * (fC > 0.5 ? 2.4 : 1.0)) * fl + 0.31 * (fC > 0.5 ? 2.4 : 1.0); p.x += 0.01 * sin(uTime * 9.0 + fK); }
        if (fHl > 0.5) vGl = fGl * (0.75 + 0.25 * sin(uTime * 2.0 + fK));
        if (fK > 0.5) { p.xz = rot(p.xz, uTime * 0.3 + fK); p.xy = rot(p.xy, 0.05 * sin(uTime * 1.2 + fK)); transformed = p + lp(fK); }
        else if (fC > 0.5) { p.xz = rot(p.xz, uTime * 0.15); transformed = p + vec3(0.0, 0.04 * sin(uTime * 1.1), 0.0); }
        else if (fOr > 0.5) { float ph = fract(uTime * 0.09 + fOr * 0.083), a = fOr * 0.52 + ph * 2.0; p *= sin(ph * 3.1416) * 1.2; transformed = p + vec3(cos(a) * (1.0 + mod(fOr, 4.0)), 0.5 + ph * 5.0, sin(a) * (1.0 + mod(fOr, 4.0))); }
        else transformed = p;`, NGLOW, THREE.DoubleSide);
    fest = noSlim(new THREE.Mesh(merge(f, ['fGl', 'fK', 'fC', 'fFm', 'fHl', 'fOr']), fm)); scene.add(fest);
  };

  // ---------- 자리 찾기 ----------
  const W = () => G.W;
  const blockAt = (x, z) => { const w = W(), xi = Math.floor(x), zi = Math.floor(z); if (xi < 1 || zi < 1 || xi >= w.SX - 1 || zi >= w.SZ - 1) return [-1, 0]; const g = w.topSolid(xi, zi); return [g, w.get(xi, g, zi), w.get(xi, g + 1, zi)]; };
  const wet = (x, z) => K.isWaterTop(x, z);
  const pool = (x, z, R) => { for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (a * a + b * b <= R * R && !wet(x + a, z + b)) return false; return true; };
  const airCol = (x, y, z, h) => { const w = W(); for (let dy = 0; dy < h; dy++) if (w.get(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; };
  function archOk(x, y, z, ry) { const c = Math.cos(ry), s = Math.sin(ry);
    for (const [lx, lz] of [[-2.3, 0], [2.3, 0], [0, 0], [-3.25, 0.7], [3.25, 0.7], [-1.4, 1.5], [1.4, 1.5], [-1.2, 0], [1.2, 0]]) { const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c, [g, b, up] = blockAt(wx, wz);
      if (g < 0 || up || Math.abs(g + 1 - y) > 0.5 || !b || b === W().B.WATER || b === W().B.LEAF) return false;
      if (!airCol(wx, y, wz, Math.abs(lx) < 2.5 && lz === 0 ? 5 : 2)) return false; }
    return true; }
  function findArch(me) {
    ac.on = false;
    for (const d of [8, 9, 7, 10, 11, 6, 12, 13]) for (const da of [0, 0.22, -0.22, 0.45, -0.45, 0.7, -0.7]) {
      const fx = -Math.sin((me.yaw || 0) + da), fz = -Math.cos((me.yaw || 0) + da), x = Math.floor(me.x + fx * d) + 0.5, z = Math.floor(me.z + fz * d) + 0.5, [g] = blockAt(x, z); if (g < 0) continue;
      const y = g + 1, ry = Math.atan2(me.x - x, me.z - z); if (!archOk(x, y, z, ry)) continue;
      ac.on = true; ac.x = x; ac.y = y; ac.z = z; arch.position.set(x, y, z); arch.rotation.y = ry; return; }
  }
  function findSeal(me) {
    const w = W(); se.on = false; let best = null, bd = 1e9;
    const sandY = (x, z) => { const [g, b, up] = blockAt(x, z); return g >= 0 && b === w.B.SAND && !up ? g + 1 : -1; };
    for (let r = 5; r <= 44; r += 3) { for (let k = 0; k < 24; k++) { const an = k * 0.2618 + r * 0.13, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5, y = sandY(x, z); if (y < 0 || y > w.SEA + 3) continue;
      const d = Math.hypot(x - me.x, z - me.z); if (d >= bd) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!wet(x + dx * 3, z + dz * 3) || !wet(x + dx * 4, z + dz * 4)) continue; let ok = true;
        for (const [a, b] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 0.3], [1.5, 0.3], [0, -1.2], [0, 0.5]]) { const wx = x + a * dz + b * dx, wz = z - a * dx + b * dz, h = sandY(wx, wz); if (h < 0 || Math.abs(h - y) > 0.5) { ok = false; break; } }
        if (ok) { bd = d; best = [x, y, z, Math.atan2(dx, dz)]; break; } } } if (best) break; }
    if (!best) return; se.on = true; [se.x, se.y, se.z] = best; seal.position.set(se.x, se.y, se.z); seal.rotation.y = best[3];
  }
  function airAlong(x0, y0, z0, ux, uz) { const w = W(); for (let t = 1; t <= 19; t += 1.5) { const u = Math.min(1, t / 15), x = x0 + ux * t, z = z0 + uz * t, y = y0 + (t <= 15 ? 1.3 * Math.sin(Math.PI * u) : 0);
      for (const sd of [-1, 0, 1]) for (let dy = -1; dy <= 2; dy++) if (w.get(Math.floor(x - uz * sd * 1.2), Math.floor(y + dy), Math.floor(z + ux * sd * 1.2))) return false; }
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let dy = -1; dy <= 2; dy++) if (w.get(Math.floor(x0 + ux * 16.6 + a), Math.floor(y0 + dy), Math.floor(z0 + uz * 16.6 + b))) return false;
    return true; }
  function findBridge(me) {
    const L = G.Lands, w = W(); br.on = false; if (!L || !L.isles) return; let bi = -1, bd = 125;
    L.isles.forEach((s, i) => { if (i === 0) return; const d = Math.hypot(s.x - me.x, s.z - me.z); if (d < bd) { bd = d; bi = i; } });
    if (bi < 0) return; const s = L.isles[bi], cl = G.River && G.River._m().cl;
    for (let k = 0; k < 12; k++) { const an = k * 0.5236 + 0.26, ux = Math.cos(an), uz = Math.sin(an);
      let r0 = -1; for (let r = s.r + 2; r >= 1; r--) { const x = s.x + ux * r, z = s.z + uz * r, xi = Math.floor(x), zi = Math.floor(z); if (w.get(xi, Math.floor(s.y - 1), zi) && !w.get(xi, Math.floor(s.y), zi)) { r0 = r; break; } }
      if (r0 < 0) continue; const x0 = s.x + ux * (r0 + 0.4), z0 = s.z + uz * (r0 + 0.4), y0 = s.y;
      if (x0 + ux * 19 < 3 || z0 + uz * 19 < 3 || x0 + ux * 19 > w.SX - 3 || z0 + uz * 19 > w.SZ - 3) continue;
      if (cl && cl.on && cl.i === bi) { let near = false; for (let t = 0; t <= 18; t += 3) if (Math.hypot(x0 + ux * t - cl.x, z0 + uz * t - cl.z) < 7) near = true; if (near) continue; }
      if (!airAlong(x0, y0, z0, ux, uz)) continue;
      br.on = true; br.i = bi; br.x = x0; br.y = y0; br.z = z0; brg.position.set(x0, y0, z0); brg.rotation.y = -an; return; }
  }
  function findBeaver(me) {
    bv.on = false; const R = G.River && G.River._m(), fords = R && R.fords(), ot = R && R.ot; if (!fords || !fords.length) return;
    let f = null, bd = 110; for (const q of fords) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < bd) { bd = d; f = q; } } if (!f) return;
    const osd = f.spot ? Math.sign((f.spot[0] - f.x) * f.tx + (f.spot[1] - f.z) * f.tz) || 1 : 1;
    for (const sd of [-osd, osd]) for (let off = 7; off <= 26; off++) { const x = Math.floor(f.x + f.tx * off * sd) + 0.5, z = Math.floor(f.z + f.tz * off * sd) + 0.5;
      if (ot && ot.on && Math.hypot(ot.x - x, ot.z - z) < 10) continue; if (!pool(x, z, 4)) continue;
      bv.on = true; bv.x = x; bv.z = z; bev.position.set(x, W().SEA + 0.88, z); bev.rotation.y = Math.atan2(f.x - x, f.z - z) + Math.PI; return; }
  }
  const RING = []; for (let j = 0; j < 16; j++) RING.push([Math.cos(j * 0.3927) * 6.6, Math.sin(j * 0.3927) * 6.6]); for (let j = 0; j < 8; j++) RING.push([Math.cos(j * 0.785) * 3.5, Math.sin(j * 0.785) * 3.5]); RING.push([0, 0]);
  const wide = (x, z) => { for (const [a, c] of RING) if (!wet(x + a, z + c)) return false; return true; };
  const crowd = (x, z) => { for (const q of [G.Gold && G.Gold._m().rf, G.Eve && G.Eve._m().ps, G.Melody && G.Melody._m().pk, G.Drift && G.Drift._m().bp, G.Swing && G.Swing._m().pd, G.Sweets && G.Sweets._m().wh]) if (q && q.on && Math.hypot(q.x - x, q.z - z) < 12) return true; return false; };
  function findFest(me) {
    const lb = G.Relic && G.Relic._m().lb; let b = null, bd = 1e9;
    for (let r = 6; r <= 36; r += 3) for (let k = 0; k < 20; k++) { const an = k * 0.314 + r * 0.2, x = Math.floor(me.x + Math.cos(an) * r) + 0.5, z = Math.floor(me.z + Math.sin(an) * r) + 0.5, d = Math.hypot(x - me.x, z - me.z);
      if (d >= bd || !wide(x, z) || (lb && lb.on && Math.hypot(lb.x - x, lb.z - z) < 11) || crowd(x, z)) continue; bd = d; b = [x, z]; }
    fe.on = !!b; if (b) { fe.x = b[0]; fe.z = b[1]; fest.position.set(fe.x, W().SEA + 0.92, fe.z); }
  }

  WC.update = function (dt, o) {
    if (!arch) return;
    const w = W(), me = o.me, walk = !o.cityView, lit = Math.min(1, o.L + 0.2), t = o.time;
    if (key !== w.mode) { key = w.mode; ac.on = se.on = br.on = bv.on = fe.on = false; aT = 0.6; sT = bT = vT = fT = 0; }
    // 🌸 환영 꽃 아치 (왕국)
    if (w.mode === 'kingdom' && walk) {
      aT -= dt; if (aT <= 0) { aT = ac.on ? 4 : 0.7; if (!ac.on || !archOk(ac.x, ac.y, ac.z, arch.rotation.y)) { if (Math.hypot(me.x - (G.home ? G.home.x : me.x), me.z - (G.home ? G.home.z : me.z)) < 30 || ac.on) findArch(me); } }
      arch.visible = ac.on && Math.hypot(ac.x - me.x, ac.z - me.z) < 80 && K.inView(o, ac.x, ac.y + 2.5, ac.z, 6);
      if (arch.visible) { const l = Math.max(0.65, lit); arch.material.color.setScalar(l); sign.material.color.setScalar(Math.max(0.6, l)); sign.rotation.x = 0.06 * Math.sin(t * 1.3); sign.position.y = 3.75 + 0.02 * Math.sin(t * 2.1); }
    } else arch.visible = false;
    const cr = w.mode === 'creative' && walk && G.Lands && G.Lands._BIO;
    if (!cr) { seal.visible = brg.visible = bev.visible = fest.visible = false; return; }
    // 🦭 물개 (모래 물가)
    sT -= dt; if (sT <= 0) { sT = 3; if (!se.on || Math.hypot(se.x - me.x, se.z - me.z) > 50) findSeal(me); }
    seal.visible = se.on && Math.hypot(se.x - me.x, se.z - me.z) < 60 && K.inView(o, se.x, se.y + 0.8, se.z, 3);
    if (seal.visible) { seal.material.color.setScalar(Math.max(0.6, lit)); seal.scale.setScalar(1.15); }
    // 🐑 구름 다리 (하늘섬)
    bT -= dt; if (bT <= 0) { bT = 3; const s = br.on && G.Lands.isles[br.i]; if (!br.on || Math.hypot(s.x - me.x, s.z - me.z) > 125) findBridge(me); }
    brg.visible = br.on && Math.hypot(br.x - me.x, br.z - me.z) < 120 && K.inView(o, br.x + Math.cos(-brg.rotation.y) * 8, br.y + 1, br.z + Math.sin(-brg.rotation.y) * 8, 11);
    if (brg.visible) brg.material.color.setScalar(Math.max(0.75, lit));
    // 🦫 비버 댐 (강 여울)
    vT -= dt; if (vT <= 0) { vT = 3; if (!bv.on || Math.hypot(bv.x - me.x, bv.z - me.z) > 100 || !pool(bv.x, bv.z, 4)) findBeaver(me); }
    bev.visible = bv.on && Math.hypot(bv.x - me.x, bv.z - me.z) < 90 && K.inView(o, bv.x, w.SEA + 1, bv.z, 5);
    if (bev.visible) { bev.material.color.setScalar(Math.max(0.6, lit)); bev.scale.setScalar(1.2); }
    // 🏮 연꽃 등불 (호수 나라 밤)
    const nOn = o.night > 0.45;
    if (nOn) { fT -= dt; if (fT <= 0) { fT = 3; const far = !fe.on || Math.hypot(fe.x - me.x, fe.z - me.z) > 46 || !wide(fe.x, fe.z); if (far && G.Lands.bioAt(me.x, me.z) === 2) findFest(me); else if (far) fe.on = false; } } else fe.on = false;
    fest.visible = nOn && fe.on && K.inView(o, fe.x, w.SEA + 1, fe.z, 8);
    if (fest.visible) { fest.material.color.setScalar(Math.max(0.55, lit)); fest.scale.setScalar(1.35); }
  };
  WC._hideAll = () => { for (const m of [arch, seal, brg, bev, fest]) if (m) m.visible = false; };
  WC._m = () => ({ arch, seal, brg, bev, fest, ac, se, br, bv, fe });
})(window.G);
