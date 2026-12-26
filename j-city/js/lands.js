// J-City — 창조 세상 바깥 풍경 (12/26): 한가운데(반지름 72칸)는 예전처럼 평평한 풀밭 그대로, 그 바깥은
//   북쪽 숲과 바위산 · 동쪽 호수 나라 · 남쪽 모래 사막 · 서쪽 큰 나무 숲, 가운데를 빙 두르는 강(얕은 여울 4곳), 맨 끝은 바다, 하늘엔 떠 있는 섬.
//   곳곳에 유적 12곳(돌기둥·거인 나무·무너진 탑·수정 동굴·호수 섬·난파선·하늘 신전·피라미드·돌 얼굴·화산·미로 정원·무지개 다리) — 보물 상자 자리는 W.SITES 에.
// 땅 모양은 자리(x,z)만으로 정해져서 형제 기기에서도 똑같아요. 저장(바꾼 블록만 기록)·함께하기 신호·블록 번호는 그대로예요.
window.G = window.G || {};
(function (G) {
  const L = G.Lands = {};
  const CX = 384, CZ = 384, R0 = 72, R1 = 112;
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  // 유적 자리 (가운데에서 떨어진 칸: dx 동쪽+, dz 남쪽+)
  const SITE = [
    { k: 'pillar', n: '돌기둥 유적', e: '🏛', dx: -20, dz: -98 },
    { k: 'tree', n: '거인 나무', e: '🌳', dx: -188, dz: -30 },
    { k: 'tower', n: '무너진 탑', e: '🗼', dx: -150, dz: -150 },
    { k: 'cave', n: '수정 동굴', e: '💎', dx: 30, dz: -232 },
    { k: 'isle', n: '호수 섬', e: '🏝', dx: 215, dz: -20 },
    { k: 'ship', n: '난파선', e: '⛵', dx: 196, dz: 150 },
    { k: 'sky', n: '하늘 신전', e: '☁️', dx: 112, dz: -160 },
    { k: 'pyramid', n: '모래 피라미드', e: '🔺', dx: 10, dz: 215 },
    { k: 'head', n: '돌 얼굴', e: '🗿', dx: -140, dz: 150 },
    { k: 'volcano', n: '꼬마 화산', e: '🌋', dx: -236, dz: 246 },
    { k: 'maze', n: '미로 정원', e: '🌀', dx: 240, dz: -240 },
    { k: 'arch', n: '무지개 다리', e: '🌈', dx: 0, dz: 0 }
  ];
  const ISLES = [[112, -160, 23, 11], [-70, -190, 22, 7], [150, 80, 23, 8], [-120, 60, 21, 6], [40, 150, 25, 7], [-230, -110, 23, 8]]; // 하늘섬: dx, dz, 윗면 높이, 반지름
  L.SITE = SITE;

  L.gen = function (A) {
    const { data, SX, SZ, SY, B, SEA, hash, vn } = A, id = (x, y, z) => x + z * SX + y * SX * SZ;
    const inB = (x, y, z) => x >= 0 && x < SX && z >= 0 && z < SZ && y >= 0 && y < SY;
    const get = (x, y, z) => inB(x, y, z) ? data[id(x, y, z)] : 0;
    const put = (x, y, z, b) => { if (inB(x, y, z)) data[id(x, y, z)] = b; };
    const box = (x0, y0, z0, x1, y1, z1, b) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) put(x, y, z, b); };
    const top = (x, z) => { for (let y = SY - 1; y >= 0; y--) { const v = get(x, y, z); if (v && v !== B.LEAF && v !== B.WATER) return y; } return 0; };
    const sx = s => CX + s.dx, sz = s => CZ + s.dz;
    const S = {}; SITE.forEach(s => { S[s.k] = s; });
    const rr = (x, z) => 132 + (vn(x / 40 + 11, z / 40 + 11) - 0.5) * 40; // 강이 지나는 반지름
    // 무지개 다리 자리: 동남쪽으로 나가다 강 한가운데를 만나는 곳
    { const a = 0.42; let bd = 1e9; for (let d = 100; d <= 172; d++) { const x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d, e = Math.abs(d - rr(x, z)); if (e < bd) { bd = e; S.arch.dx = Math.round(x - CX); S.arch.dz = Math.round(z - CZ); } } }

    // ---------- 땅 높이 ----------
    const H = new Float32Array(SX * SZ), WET = new Uint8Array(SX * SZ), BIO = new Uint8Array(SX * SZ); // BIO: 0 풀밭 1 숲산 2 호수 3 사막 4 큰숲
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) {
      const dx = x - CX, dz = z - CZ, d = Math.hypot(dx, dz), i = x + z * SX;
      if (d <= R0) { H[i] = 10; continue; }
      const k = ss(R0, R1, d), e = Math.min(x, z, SX - 1 - x, SZ - 1 - z), ko = 1 - ss(16, 58, e);
      const n1 = vn(x / 56, z / 56), n2 = vn(x / 23 + 31, z / 23 + 17), n3 = vn(x / 9 + 70, z / 9 + 70);
      const tw = (vn(x / 95 + 40, z / 95 + 40) - 0.5) * 1.3, ca = Math.cos(tw), sa = Math.sin(tw), ux = (dx * ca - dz * sa) / d, uz = (dx * sa + dz * ca) / d;
      let wN = Math.max(0, -uz), wS = Math.max(0, uz), wE = Math.max(0, ux), wW = Math.max(0, -ux);
      wN *= wN; wS *= wS; wE *= wE; wW *= wW; const far = ss(105, 150, d); wN *= far; wS *= far; wE *= far; wW *= far;
      let h = 12.5 + (n1 - 0.5) * 7.5 + (n2 - 0.5) * 3.5 + (n3 - 0.5) * 1.4, wet = 0;
      h += wN * Math.max(0, vn(x / 62 + 9, z / 62 + 9) - 0.3) * 30 + wN * 2; // 북쪽 바위산
      const lk = wE * ss(0.46, 0.7, vn(x / 46 + 5, z / 46 + 5)); h -= lk * 10; wet = Math.max(wet, lk); // 동쪽 호수
      if (wS > 0.3) { const dn = 11.3 + Math.abs(Math.sin(x / 8 + vn(x / 30, z / 30) * 5 + z / 21)) * 2.6 + (n2 - 0.5) * 2; h = mix(h, dn, ss(0.3, 0.6, wS)); } // 남쪽 모래 언덕
      h += wW * (vn(x / 38 + 80, z / 38 + 80) - 0.4) * 6; // 서쪽 큰 숲 언덕
      // 강 (가운데를 빙 두름, 대각선 네 곳은 얕은 여울)
      const ford = Math.abs(Math.sin(2 * Math.atan2(dz, dx))) > 0.985 ? 1 : 0;
      const rv = 1 - ss(3.2, 8.5, Math.abs(d - rr(x, z)));
      if (rv > 0) { h = mix(h, ford ? 10.4 : 6.2, rv); wet = Math.max(wet, rv); }
      // 유적 둘레 땅 다듬기
      let q;
      q = Math.hypot(x - sx(S.isle), z - sz(S.isle)); if (q < 44) { h = mix(h, 5.5, 1 - ss(30, 44, q)); wet = 1; if (q < 12) h = mix(12.6, h, ss(7, 12, q)); }
      q = Math.hypot(x - sx(S.ship), z - sz(S.ship)); if (q < 30) { h = mix(h, 7.2, 1 - ss(16, 30, q)); wet = 1; }
      q = Math.hypot(x - sx(S.volcano), z - sz(S.volcano)); if (q < 34) { const cone = 26 - q * 0.52; h = Math.max(h, mix(cone, h, ss(26, 34, q))); if (q < 6) h = Math.min(h, 19 + q * 0.6); }
      q = Math.hypot(x - sx(S.cave), z - sz(S.cave)); if (q < 26) h = Math.max(h, mix(22 - q * 0.25, h, ss(17, 26, q)));
      for (const s of [S.pillar, S.tower, S.pyramid, S.head, S.maze, S.tree]) { const r = s.k === 'maze' ? 20 : s.k === 'pyramid' ? 17 : 11; q = Math.max(Math.abs(x - sx(s)), Math.abs(z - sz(s))); if (q < r + 8) { h = mix(s.k === 'pyramid' ? 11.5 : 12.5, h, ss(r, r + 8, q)); if (q < r + 2) wet = 0; } }
      h = 10 + k * (h - 10);
      if (ko > 0) { h = mix(h, 3.5, ko); wet = Math.max(wet, ko * 1.2); }
      H[i] = Math.max(2, Math.min(27, h)); WET[i] = wet > 0.22 ? 1 : 0;
      BIO[i] = k < 0.5 ? 0 : wS > 0.45 ? 3 : wN > 0.4 ? 1 : wE > 0.4 ? 2 : wW > 0.4 ? 4 : 0;
    }
    L._BIO = BIO;
    // ---------- 블록 채우기 ----------
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) {
      const i = x + z * SX, h = Math.floor(H[i]), bio = BIO[i];
      const sand = bio === 3 || (WET[i] && h <= 11), rock = h >= 19 + (hash(x, 5, z) * 3 | 0);
      const t = sand ? B.SAND : rock ? (hash(x, 6, z) < 0.25 ? B.COBBLE : B.STONE) : B.GRASS, u = sand ? B.SAND : rock ? B.STONE : B.DIRT;
      let o = i; for (let y = 0; y <= h; y++, o += SX * SZ) data[o] = y === h ? t : y > h - 3 ? u : B.STONE;
      for (let y = h + 1; y <= SEA; y++) data[id(x, y, z)] = B.WATER;
    }
    // ---------- 나무·선인장·야자 ----------
    const tree = (x, z, th, r, leaf) => { const h = top(x, z); if (h + th + 3 >= SY) return; for (let y = h + 1; y <= h + th; y++) put(x, y, z, B.LOG); const cy = h + th;
      for (let dy = -1; dy <= 2; dy++) { const q = dy <= 0 ? r : r - 1; for (let dx = -q; dx <= q; dx++) for (let dz = -q; dz <= q; dz++) { if (q > 1 && Math.abs(dx) === q && Math.abs(dz) === q) continue; if (!get(x + dx, cy + dy, z + dz)) put(x + dx, cy + dy, z + dz, leaf || B.LEAF); } } };
    for (let z = 4; z < SZ - 4; z++) for (let x = 4; x < SX - 4; x++) {
      const i = x + z * SX, bio = BIO[i], h = Math.floor(H[i]); if (Math.hypot(x - CX, z - CZ) < R1 - 6) continue;
      const g = data[id(x, h, z)], r = hash(x, 11, z);
      if (g === B.GRASS && h > SEA) { const dens = bio === 1 ? 0.034 : bio === 4 ? 0.02 : bio === 2 ? 0.009 : 0.012; if (r < dens && h + 9 < SY) tree(x, z, 4 + (hash(x, 9, z) * 2 | 0) + (bio === 4 ? 2 : 0), bio === 4 ? 3 : 2); }
      else if (g === B.SAND && h > SEA) {
        if (bio === 3) { if (r < 0.006) { const n = 2 + (hash(x, 9, z) * 3 | 0); for (let y = 1; y <= n; y++) put(x, h + y, z, B.COLOR + 4); if (n > 2) { put(x + 1, h + 2, z, B.COLOR + 4); put(x - 1, h + 3 > h + n ? h + 2 : h + 3, z, B.COLOR + 4); } } } // 선인장(초록 색 블록)
        else if (r < 0.012 && h <= 11) { const n = 5 + (hash(x, 9, z) * 2 | 0); for (let y = 1; y <= n; y++) put(x, h + y, z, B.LOG); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) put(x + a, h + n + (Math.abs(a) + Math.abs(b) > 1 ? 0 : 1), z + b, B.LEAF); put(x, h + n + 1, z, B.LEAF); } // 야자나무
      }
    }
    // ---------- 하늘섬 ----------
    ISLES.forEach(([dx, dz, ty, r], n) => { const x0 = CX + dx, z0 = CZ + dz;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const q = Math.hypot(a, b) + (hash(x0 + a, 3, z0 + b) - 0.5) * 1.6; if (q > r) continue; const dep = Math.max(1, Math.round((r - q) * 0.75 + hash(x0 + a, 4, z0 + b)));
        for (let y = ty - dep; y <= ty; y++) put(x0 + a, y, z0 + b, y === ty ? B.GRASS : y > ty - 2 ? B.DIRT : B.STONE); }
      for (let t = 0; t < 3; t++) { const a = Math.round((hash(n, 20, t) - 0.5) * r), b = Math.round((hash(n, 21, t) - 0.5) * r); if (get(x0 + a, ty, z0 + b) === B.GRASS && (n > 0 || Math.hypot(a, b) > 6)) tree(x0 + a, z0 + b, 3, 2); }
      // 폭포: 섬 가장자리에서 땅까지 물기둥, 아래엔 작은 웅덩이
      let wx = x0 + r; while (wx > x0 && !get(wx - 1, ty, z0)) wx--; const wz = z0; put(wx - 1, ty, wz, B.WATER); put(wx - 2, ty, wz, B.WATER);
      let y = ty; while (y > 1 && (!get(wx, y, wz) || get(wx, y, wz) === B.LEAF)) { put(wx, y, wz, B.WATER); y--; }
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (Math.abs(a) + Math.abs(b) > 2) continue; const t = top(wx + a, wz + b); if (Math.abs(t - y) <= 1 && t < ty - 4) put(wx + a, t, wz + b, B.WATER); }
    });
    // ---------- 유적 ----------
    const gnd = (x, z) => { for (let y = SY - 1; y >= 0; y--) { const v = get(x, y, z); if (v === B.GRASS || v === B.SAND || v === B.STONE || v === B.DIRT || v === B.COBBLE) return y; } return 0; };
    const clearTrees = (x0, z0, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const t = gnd(x0 + a, z0 + b); for (let y = t + 1; y < SY; y++) { const v = get(x0 + a, y, z0 + b); if (v === B.LOG || v === B.LEAF) put(x0 + a, y, z0 + b, 0); } } };
    for (const q of SITE) if (q.k !== 'sky' && q.k !== 'arch') clearTrees(sx(q), sz(q), q.k === 'maze' ? 13 : q.k === 'pyramid' ? 15 : q.k === 'volcano' ? 9 : 9);
    const sites = [], add = (s, x, y, z) => { sites.push({ k: s.k, n: s.n, e: s.e, x: sx(s), z: sz(s), cx: x + 0.5, cy: y, cz: z + 0.5 }); };
    let s, x0, z0, g;
    // 🏛 돌기둥 유적: 둥글게 선 기둥 여덟 개 + 가운데 제단
    s = S.pillar; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    box(x0 - 2, g, z0 - 2, x0 + 2, g, z0 + 2, B.COBBLE); box(x0 - 1, g + 1, z0 - 1, x0 + 1, g + 1, z0 + 1, B.STONE);
    for (let j = 0; j < 8; j++) { const a = j * 0.7854, px = Math.round(x0 + Math.cos(a) * 7), pz = Math.round(z0 + Math.sin(a) * 7), gh = top(px, pz), n = [5, 3, 5, 4, 2, 5, 4, 5][j]; for (let y = 1; y <= n; y++) put(px, gh + y, pz, y === n && n === 5 ? B.COBBLE : B.STONE); if (n === 5 && j % 2 === 0) { const a2 = (j + 1) * 0.7854, qx = Math.round(x0 + Math.cos(a2) * 7), qz = Math.round(z0 + Math.sin(a2) * 7); put(Math.round((px + qx) / 2), gh + 5, Math.round((pz + qz) / 2), B.COBBLE); } }
    add(s, x0, g + 2, z0);
    // 🌳 거인 나무: 굵은 줄기 + 큰 잎 뭉치 + 나무 위 마루
    s = S.tree; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    box(x0 - 1, g + 1, z0 - 1, x0 + 1, g + 13, z0 + 1, B.LOG); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { box(x0 + a, g + 1, z0 + b, x0 + a, g + 3, z0 + b, B.LOG); }
    for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) for (let c = -3; c <= 4; c++) { const q = Math.hypot(a, b, c * 1.7) + hash(x0 + a, 30 + c, z0 + b) * 1.5; if (q < 7.5 && !get(x0 + a, g + 14 + c, z0 + b)) put(x0 + a, g + 14 + c, z0 + b, B.LEAF); }
    box(x0 - 4, g + 9, z0 - 4, x0 + 4, g + 9, z0 + 4, B.PLANK); box(x0 - 1, g + 9, z0 - 1, x0 + 1, g + 9, z0 + 1, B.LOG); for (let a = -4; a <= 4; a += 8) for (let b = -4; b <= 4; b += 8) put(x0 + a, g + 10, z0 + b, B.LOG);
    for (let y = 1; y <= 9; y++) { const a = [[2, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1]][y - 1]; put(x0 + a[0], g + y, z0 + a[1], B.PLANK); if (y === 9) put(x0 + a[0], g + y, z0 + a[1], 0); } // 빙글 계단
    add(s, x0 + 3, g + 10, z0 + 3);
    // 🗼 무너진 탑
    s = S.tower; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    for (let y = 1; y <= 11; y++) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== 3) continue; if (y > 6 + hash(x0 + a, 41, z0 + b) * 6 + (a + b) * 0.4) continue; if (a === 0 && b === 3 && y <= 2) continue; put(x0 + a, g + y, z0 + b, hash(x0 + a, y, z0 + b) < 0.3 ? B.COBBLE : B.STONE); }
    box(x0 - 2, g, z0 - 2, x0 + 2, g, z0 + 2, B.COBBLE); box(x0 - 2, g + 5, z0 - 2, x0 + 1, g + 5, z0 + 0, B.PLANK);
    for (let j = 0; j < 6; j++) put(x0 + 4 + (hash(j, 42, 1) * 4 | 0), top(x0 + 4 + (hash(j, 42, 1) * 4 | 0), z0 - 2 + j) + 1, z0 - 2 + j, B.COBBLE);
    add(s, x0, g + 1, z0);
    // 💎 수정 동굴: 바위 언덕 속 굴, 벽에 수정·루비
    s = S.cave; x0 = sx(s); z0 = sz(s); g = Math.max(11, Math.min(16, top(x0, z0 + 28)));
    for (let b = 17; b <= 28; b++) for (let a = -1; a <= 1; a++) { const t = top(x0 + a, z0 + b); for (let y = g + 1; y <= t; y++) put(x0 + a, y, z0 + b, 0); if (t >= g) put(x0 + a, g, z0 + b, B.COBBLE); } // 들어가는 골짜기 길
    for (let b = 0; b <= 22; b++) for (let a = -3; a <= 3; a++) for (let y = 0; y <= 4; y++) { const w = b < 12 ? 1.6 : 3.4, hh = b < 12 ? 2.6 : 4.2; if (Math.abs(a) > w || y > hh - Math.abs(a) * 0.5) continue; put(x0 + a, g + y, z0 + 16 - b, 0); }
    for (let b = 0; b <= 22; b++) for (let a = -5; a <= 5; a++) { for (let y = -1; y <= 6; y++) { const X = x0 + a, Y = g + y, Z = z0 + 16 - b; if (!get(X, Y, Z) || get(X, Y, Z) === B.WATER) continue; const open = !get(X + 1, Y, Z) || !get(X - 1, Y, Z) || !get(X, Y + 1, Z) || !get(X, Y - 1, Z) || !get(X, Y, Z + 1) || !get(X, Y, Z - 1); if (!open) continue; const r = hash(X, Y + 50, Z); put(X, Y, Z, y === -1 ? B.COBBLE : r < 0.2 ? B.CRYSTAL : r < 0.27 ? B.RUBY : r < 0.34 ? B.ORE_C : r < 0.4 ? B.ORE_G : B.STONE); } }
    for (let a = -1; a <= 1; a++) for (let y = 0; y <= 2; y++) put(x0 + a, g + y, z0 + 17, 0);
    add(s, x0, g, z0 - 4);
    // 🏝 호수 섬: 야자나무 두 그루와 모래 언덕
    s = S.isle; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    for (const [a, b] of [[-3, 2], [4, -2]]) { const h = top(x0 + a, z0 + b); for (let y = 1; y <= 6; y++) put(x0 + a, h + y, z0 + b, B.LOG); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) put(x0 + a + c, h + 6 + (Math.abs(c) + Math.abs(d) > 1 ? 0 : 1), z0 + b + d, B.LEAF); put(x0 + a, h + 7, z0 + b, B.LEAF); }
    add(s, x0, g + 1, z0);
    // ⛵ 난파선: 얕은 물에 반쯤 잠긴 나무 배
    s = S.ship; x0 = sx(s); z0 = sz(s); g = 7;
    for (let a = -7; a <= 7; a++) { const w = a < -5 || a > 5 ? 1 : a < -3 || a > 4 ? 2 : 3; for (let b = -w; b <= w; b++) { put(x0 + a, g + 1, z0 + b, B.PLANK); if (Math.abs(b) === w || a === -7 || a === 7) for (let y = 2; y <= (a > 3 ? 5 : 4) - (hash(a, 60, b) < 0.25 ? 1 : 0); y++) put(x0 + a, g + y, z0 + b, B.PLANK); } }
    box(x0 + 4, g + 5, z0 - 2, x0 + 6, g + 5, z0 + 2, B.PLANK); for (let y = 2; y <= 12; y++) put(x0 - 1, g + y, z0, B.LOG); for (let y = 7; y <= 11; y++) for (let b = -3; b <= 3; b++) if (hash(y, 61, b) > 0.22) put(x0 - 1, g + y, z0 + b, B.COLOR + 0);
    put(x0 - 1, g + 13, z0, B.COLOR + 1); put(x0 - 1, g + 13, z0 + 1, B.COLOR + 1);
    add(s, x0 + 5, g + 2, z0);
    // ☁️ 하늘 신전: 하늘섬 위 흰 기둥 신전
    s = S.sky; x0 = sx(s); z0 = sz(s); g = ISLES[0][2];
    box(x0 - 4, g + 1, z0 - 4, x0 + 4, g + 1, z0 + 4, B.WALL); for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [0, -4], [0, 4], [-4, 0], [4, 0]]) box(x0 + a, g + 2, z0 + b, x0 + a, g + 4, z0 + b, B.WALL);
    for (let k2 = 0; k2 <= 2; k2++) box(x0 - 4 + k2 * 2, g + 5 + k2, z0 - 4 + k2 * 2, x0 + 4 - k2 * 2, g + 5 + k2, z0 + 4 - k2 * 2, k2 === 2 ? B.GOLD : B.WALL); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) put(x0 + a, g + 5, z0 + b, 0);
    put(x0, g + 2, z0, B.CRYSTAL);
    add(s, x0, g + 3, z0);
    // 🔺 모래 피라미드: 속에 방이 있고 꼭대기는 금
    s = S.pyramid; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    for (let k2 = 0; k2 <= 12; k2++) box(x0 - 12 + k2, g + 1 + k2, z0 - 12 + k2, x0 + 12 - k2, g + 1 + k2, z0 + 12 - k2, k2 === 12 ? B.GOLD : B.SAND);
    box(x0 - 3, g + 1, z0 - 3, x0 + 3, g + 4, z0 + 3, 0); box(x0 - 1, g + 1, z0 + 4, x0 + 1, g + 2, z0 + 12, 0); box(x0 - 3, g, z0 - 3, x0 + 3, g, z0 + 3, B.COBBLE);
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) put(x0 + a, g + 1, z0 + b, B.GOLD); put(x0 - 2, g + 1, z0 + 13, B.COBBLE); put(x0 + 2, g + 1, z0 + 13, B.COBBLE); put(x0 - 2, g + 2, z0 + 13, B.GOLD); put(x0 + 2, g + 2, z0 + 13, B.GOLD);
    add(s, x0, g + 1, z0);
    // 🗿 돌 얼굴
    s = S.head; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    box(x0 - 3, g + 1, z0 - 2, x0 + 3, g + 9, z0 + 2, B.STONE); box(x0 - 3, g + 8, z0 + 3, x0 + 3, g + 8, z0 + 3, B.STONE); box(x0 - 1, g + 4, z0 + 3, x0 + 1, g + 7, z0 + 3, B.STONE); put(x0, g + 4, z0 + 4, B.STONE); put(x0, g + 5, z0 + 4, B.STONE);
    put(x0 - 2, g + 7, z0 + 3, B.COLOR + 9); put(x0 + 2, g + 7, z0 + 3, B.COLOR + 9); box(x0 - 2, g + 2, z0 + 3, x0 + 2, g + 2, z0 + 3, B.COBBLE); box(x0 - 4, g + 4, z0 - 1, x0 - 4, g + 7, z0 + 1, B.STONE); box(x0 + 4, g + 4, z0 - 1, x0 + 4, g + 7, z0 + 1, B.STONE);
    for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if (hash(a, 70, b) < 0.4) put(x0 + a, g + 10, z0 + b, B.LEAF);
    add(s, x0, top(x0, z0 + 6) + 1, z0 + 6);
    // 🌋 꼬마 화산: 분화구에 빨강·주황 용암
    s = S.volcano; x0 = sx(s); z0 = sz(s);
    for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const q = Math.hypot(a, b); if (q > 6.5) continue; const X = x0 + a, Z = z0 + b, h = top(X, Z); if (q < 5) { for (let y = 18; y <= h; y++) put(X, y, Z, 0); put(X, 17, Z, B.STONE); put(X, 18, Z, hash(X, 80, Z) < 0.5 ? B.COLOR + 1 : B.COLOR + 2); } }
    for (let j = 0; j < 40; j++) { const a = hash(j, 81, 0) * 6.283, q = 6 + hash(j, 82, 0) * 14, X = Math.round(x0 + Math.cos(a) * q), Z = Math.round(z0 + Math.sin(a) * q); put(X, top(X, Z), Z, hash(j, 83, 0) < 0.5 ? B.COLOR + 9 : B.COBBLE); }
    for (let q = 5; q < 20; q++) { const X = x0 + q, Z = z0 + Math.round(Math.sin(q * 0.5) * 1.2), h = top(X, Z); put(X, h, Z, q % 2 ? B.COLOR + 1 : B.COLOR + 2); }
    add(s, x0 - 9, top(x0 - 9, z0 + 3) + 1, z0 + 3);
    // 🌀 미로 정원: 울타리 미로, 한가운데 금 바닥
    s = S.maze; x0 = sx(s); z0 = sz(s); g = gnd(x0, z0);
    { const N = 9, cell = [], st = [[4, 8]]; let seed = 777; const rn = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let a = 0; a < N * N; a++) cell.push(0); const wallsOpen = new Set(); cell[4 + 8 * N] = 1;
      while (st.length) { const [a, b] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([c, d]) => [a + c, b + d]).filter(([c, d]) => c >= 0 && d >= 0 && c < N && d < N && !cell[c + d * N]); if (!nb.length) { st.pop(); continue; } const [c, d] = nb[rn() * nb.length | 0]; cell[c + d * N] = 1; wallsOpen.add((a + c) + ',' + (b + d)); st.push([c, d]); }
      box(x0 - 10, g, z0 - 10, x0 + 10, g, z0 + 10, B.GRASS); box(x0 - 10, g + 1, z0 - 10, x0 + 10, g + 5, z0 + 10, 0);
      for (let a = 0; a <= 2 * N; a++) for (let b = 0; b <= 2 * N; b++) { const wall = a % 2 === 0 || b % 2 === 0, open = a % 2 === 1 && b % 2 === 1 ? true : wallsOpen.has((a - 1) + ',' + (b - 1)) && (a % 2 !== b % 2); if (wall && !open) box(x0 - 9 + a, g + 1, z0 - 9 + b, x0 - 9 + a, g + 3, z0 - 9 + b, B.HEDGE); }
      box(x0, g + 1, z0 + 9, x0, g + 3, z0 + 9, 0); box(x0 - 1, g, z0 - 1, x0 + 1, g, z0 + 1, B.GOLD); box(x0 - 1, g + 1, z0 - 1, x0 + 1, g + 3, z0 - 1 + 2, 0); }
    add(s, x0, g + 1, z0);
    // 🌈 무지개 다리: 강 위에 일곱 색 아치
    s = S.arch; x0 = sx(s); z0 = sz(s); g = 11;
    { const a = Math.atan2(s.dz, s.dx), ca = Math.cos(a), sa = Math.sin(a), C7 = [1, 2, 3, 4, 5, 6, 7];
      for (let t = -13; t <= 13; t++) for (let w = -3; w <= 3; w++) { const X = Math.round(x0 + ca * t - sa * w), Z = Math.round(z0 + sa * t + ca * w), y = g + Math.round(Math.sqrt(Math.max(0, 1 - (t / 13.5) * (t / 13.5))) * 5); put(X, y, Z, B.COLOR + C7[w + 3]); if (Math.abs(t) > 10) for (let yy = top(X, Z) + 1; yy < y; yy++) if (!get(X, yy, Z) || get(X, yy, Z) === B.WATER) put(X, yy, Z, B.COLOR + C7[w + 3]); }
      add(s, Math.round(x0), g + 6, Math.round(z0)); }
    L.sites = sites; L.isles = ISLES.map(([dx, dz, ty, r]) => ({ x: CX + dx + 0.5, z: CZ + dz + 0.5, y: ty + 1, r }));
  };
  // 풍경 이름 (임무·안내용): 0 풀밭 1 숲과 바위산 2 호수 나라 3 모래 사막 4 큰 나무 숲
  L.bioAt = (x, z) => { const w = G.W; x = Math.floor(x); z = Math.floor(z); return L._BIO && x >= 0 && z >= 0 && x < w.SX && z < w.SZ ? L._BIO[x + z * w.SX] : 0; };
  L.BIO = ['풀밭', '숲과 바위산', '호수 나라', '모래 사막', '큰 나무 숲'];
})(window.G);
