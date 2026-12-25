// 블록 왕국 — 픽셀 블록 무늬(텍스처 아틀라스) 직접 그리기
window.G = window.G || {};
(function (G) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; // 16칸 × 9줄 (12/16: 4줄 → 8줄, 12/23: 9줄)
  const g = cv.getContext('2d');
  let s = 1234;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const cl = v => Math.max(0, Math.min(255, v | 0));
  const rgb = (h, f) => { const k = 1 + (f || 0); return `rgb(${cl(((h >> 16) & 255) * k)},${cl(((h >> 8) & 255) * k)},${cl((h & 255) * k)})`; };
  function T(i, fn) {
    const ox = (i % 16) * 16, oy = Math.floor(i / 16) * 16;
    fn((x, y, c, f) => { g.fillStyle = rgb(c, f); g.fillRect(ox + x, oy + y, 1, 1); });
  }
  const each = fn => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) fn(x, y); };
  const noisy = (p, c, a) => each((x, y) => p(x, y, c, (rnd() - .5) * a));

  T(0, p => { noisy(p, 0x5fb83f, .3); for (let i = 0; i < 20; i++) p(rnd() * 16 | 0, rnd() * 16 | 0, 0x86dc5f, 0); });
  T(2, p => { noisy(p, 0x8b5a2b, .3); for (let i = 0; i < 14; i++) p(rnd() * 16 | 0, rnd() * 16 | 0, 0x5e3b1b, 0); });
  T(1, p => { noisy(p, 0x8b5a2b, .3); for (let x = 0; x < 16; x++) { const h = 3 + (rnd() * 3 | 0); for (let y = 0; y < h; y++) p(x, y, 0x5fb83f, (rnd() - .5) * .3); } });
  T(3, p => { noisy(p, 0x8a8a8f, .22); for (let i = 0; i < 12; i++) { const x = rnd() * 15 | 0, y = rnd() * 15 | 0; p(x, y, 0x66666c, 0); p(x + 1, y, 0x66666c, 0); } });
  T(4, p => noisy(p, 0xe3cf7f, .12));
  T(5, p => each((x, y) => p(x, y, 0x6b4423, (x % 4 === 0 ? -.3 : x % 4 === 2 ? .12 : 0) + (rnd() - .5) * .15)));
  T(6, p => each((x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); if (d > 6.5) p(x, y, 0x6b4423, (rnd() - .5) * .2); else p(x, y, (Math.floor(d) % 2) ? 0xa8824c : 0xc8a165, (rnd() - .5) * .1); }));
  T(7, p => each((x, y) => { const r = rnd(); p(x, y, 0x3f9b3a, r < .15 ? -.45 : r > .85 ? .25 : (r - .5) * .2); }));
  T(8, p => each((x, y) => { let f = (rnd() - .5) * .1; if (y % 4 === 3) f -= .3; if (x === ((y >> 2) % 2 ? 4 : 11)) f -= .25; p(x, y, 0xc89456, f); }));
  T(9, p => each((x, y) => { const off = (y >> 2) % 2 ? 4 : 0, m = y % 4 === 3 || (x + off) % 8 === 7; p(x, y, m ? 0xd8d0c0 : 0xb5462f, (rnd() - .5) * (m ? .05 : .2)); }));
  T(10, p => each((x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15; const sh = (x + y >= 6 && x + y <= 8) || (x + y >= 11 && x + y <= 12); p(x, y, e ? 0xffffff : 0xbfe6f7, sh ? .15 : 0); }));
  T(11, p => { noisy(p, 0xf2ede4, .06); for (let x = 0; x < 16; x++) p(x, 15, 0xd9d2c5, 0); });
  T(12, p => each((x, y) => { let f = (rnd() - .5) * .1; const yy = y % 4; if (yy === 3) f -= .35; else if (yy === 0) f += .12; if ((x + ((y >> 2) % 2) * 2) % 4 === 0 && yy !== 3) f -= .12; p(x, y, 0xc0392b, f); }));
  T(13, p => { noisy(p, 0x4a4a50, .12); for (let i = 0; i < 8; i++) p(rnd() * 16 | 0, rnd() * 16 | 0, 0x6a6a70, 0); });
  T(14, p => each((x, y) => { const row = Math.floor(y / 5); const line = y % 5 === 0 || (x + row * 3) % 6 === 0; p(x, y, line ? 0x5a5a5e : 0x8f8f94, line ? 0 : (rnd() - .5) * .25); }));
  T(15, p => each((x, y) => p(x, y, 0xe0b94a, (x % 3 === 0 ? -.18 : 0) + (y % 8 === 7 ? -.25 : 0) + (rnd() - .5) * .12)));
  T(16, p => each((x, y) => { let f = (rnd() - .5) * .05 + (y < 8 ? .05 : 0); if (x === 0 || y === 0 || x === 15 || y === 15 || y === 8) f -= .25; if ((x === 2 || x === 13) && (y === 2 || y === 5 || y === 10 || y === 13)) f += .3; p(x, y, 0x9aa3ad, f); }));
  T(17, p => each((x, y) => { let f = (rnd() - .5) * .1; if (x + y < 8 || (x > 9 && y < 3)) f += .25; if (x === 15 || y === 15) f -= .3; p(x, y, 0xf2c230, f); }));
  T(18, p => each((x, y) => { const w = Math.sin((x + y * .5) * .8) + Math.sin(y * 1.3); p(x, y, 0x3a7bd5, w > 1.2 ? .25 : (rnd() - .5) * .08); }));
  T(19, p => each((x, y) => { const r = y % 4; if (r === 0) p(x, y, 0x4a2f17, (rnd() - .5) * .2); else if (r === 1 && x % 3 === 1) p(x, y, 0x58c23a, 0); else if (r === 2 && x % 3 !== 2) p(x, y, 0x58c23a, (rnd() - .3) * .3); else p(x, y, 0x6b4a2b, (rnd() - .5) * .2); }));
  T(20, p => each((x, y) => { const d = Math.abs(x - 7.5) + Math.abs(y - 7.5); p(x, y, 0x9b59d6, d < 4 ? .45 : d < 8 ? .15 : (rnd() - .5) * .2); }));

  // 점프 코스: 출발 깃발(초록 바탕에 흰 깃발) · 도착 깃발(검정·흰 바둑판)
  T(21, p => each((x, y) => { const pole = x === 4 && y >= 2 && y <= 13, flag = x >= 5 && x <= 11 && y >= 2 && y <= 6 && (x - 5) <= (6 - Math.abs(y - 4)) * 2; const e = x === 0 || y === 0 || x === 15 || y === 15; p(x, y, pole ? 0x6b4423 : flag ? 0xffffff : e ? 0x1e7a32 : 0x2ecc55, flag || pole ? 0 : (rnd() - .5) * .12); }));
  T(22, p => each((x, y) => { const k = ((x >> 2) + (y >> 2)) % 2; p(x, y, k ? 0x1b1b1f : 0xf6f6f6, (rnd() - .5) * .06); }));

  // 통통 블록: 말랑한 하늘색 젤리 + 위로 튀는 화살표
  T(23, p => each((x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15, arrow = (y >= 3 && y <= 7 && Math.abs(x - 7.5) <= y - 2.5) || (y >= 7 && y <= 12 && x >= 6 && x <= 9); const hl = (x === 2 || x === 3) && y >= 2 && y <= 5; p(x, y, e ? 0x2a9bb8 : arrow ? 0xffffff : 0x5fd3ee, hl ? .35 : arrow || e ? 0 : (rnd() - .5) * .08); }));
  // 도레미 소리 블록: 무지개 7색 + 음표
  const NOTE_COL = [0xe74c3c, 0xf39c12, 0xf1c40f, 0x2ecc71, 0x3fa7f0, 0x3f5fd6, 0x9b59b6];
  NOTE_COL.forEach((c, i) => T(24 + i, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15;
    const head = (x - 5.5) ** 2 / 2.6 + (y - 11) ** 2 / 1.7 <= 1, stem = x === 7 && y >= 3 && y <= 11, flag = (y === 3 && x >= 7 && x <= 10) || (y === 4 && x >= 9 && x <= 11) || (y === 5 && x === 11);
    p(x, y, head || stem || flag ? 0xffffff : c, head || stem || flag ? 0 : e ? -.3 : (rnd() - .5) * .08);
  })));

  // 딩동 문: 아래 칸(세로 나무판 + 동그란 손잡이) · 위 칸(작은 유리창) · 초인종(벽돌 판 위 노란 종 + 빨간 단추)
  const doorWood = (x, y) => { const e = x === 0 || x === 15 || y === 0 || y === 15; let f = (rnd() - .5) * .1; if (x % 5 === 0) f -= .22; if (e) f -= .32; return f; };
  T(31, p => each((x, y) => { const knob = (x - 12) ** 2 + (y - 4) ** 2 <= 2.2, panel = (x === 3 || x === 12) && y >= 7 && y <= 13 || (y === 7 || y === 13) && x >= 3 && x <= 12; p(x, y, knob ? 0xf2c230 : 0x9a6232, knob ? ((x - 11.5) + (y - 3.5) < 0 ? .3 : 0) : doorWood(x, y) - (panel ? .18 : 0)); }));
  T(32, p => each((x, y) => { const win = x >= 4 && x <= 11 && y >= 3 && y <= 11, bar = x === 7 || x === 8 || y === 7; p(x, y, win && !bar ? 0xbfe6f7 : 0x9a6232, win && !bar ? ((x + y) % 7 === 0 ? .2 : 0) : doorWood(x, y)); }));
  T(33, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15, bell = (y >= 3 && y <= 10 && Math.abs(x - 7.5) <= 2 + (y - 3) * 0.45) || (y === 2 && x >= 7 && x <= 8), btn = (x - 7.5) ** 2 + (y - 12.5) ** 2 <= 2.3;
    if (btn) p(x, y, 0xe74c3c, (x < 7 && y < 12) ? .3 : 0);
    else if (bell) p(x, y, 0xf2c230, x < 7 ? .22 : x > 9 ? -.18 : 0);
    else { const off = (y >> 2) % 2 ? 4 : 0, m = y % 4 === 3 || (x + off) % 8 === 7; p(x, y, m ? 0xd8d0c0 : 0xb5462f, (e ? -.3 : 0) + (rnd() - .5) * .12); }
  }));

  // 쓩 승강기: 철판 테두리 + 노란 위·아래 화살표 (가운데 초록 불빛)
  T(34, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15, rim = x === 1 || y === 1 || x === 14 || y === 14;
    const up = y >= 2 && y <= 6 && Math.abs(x - 7.5) <= y - 1.5, dn = y >= 9 && y <= 13 && Math.abs(x - 7.5) <= 13.5 - y, mid = y >= 7 && y <= 8 && x >= 6 && x <= 9;
    if (up || dn) p(x, y, 0xffd23f, (up ? y < 4 : y > 11) ? .15 : 0);
    else if (mid) p(x, y, 0x5dff8a, 0);
    else p(x, y, 0x4d6b8a, (e ? -.35 : rim ? .18 : 0) + (rnd() - .5) * .08);
  }));

  // 쭈욱 미끄럼 얼음: 하늘색 얼음판 + 하얀 빗금 반짝 + 작은 금
  T(35, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15, streak = (x + y === 9 || x + y === 10) && x > 1 && x < 10 || (x + y === 18 || x + y === 19) && x > 7 && x < 14;
    const crack = (y === 11 && x >= 3 && x <= 6) || (x === 6 && y >= 11 && y <= 13) || (y === 4 && x >= 11 && x <= 13);
    p(x, y, streak ? 0xffffff : crack ? 0x7fb8e0 : 0xaee3fb, streak ? 0 : e ? -.18 : (rnd() - .5) * .06 + (x + y < 12 ? .06 : 0));
  }));

  // 🔘 단추: 돌 판 위 동그란 빨간 단추 (가운데 반짝)
  T(36, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15, rim = (x - 7.5) ** 2 + (y - 7.5) ** 2 <= 22, btn = (x - 7.5) ** 2 + (y - 7.5) ** 2 <= 12;
    if (btn) p(x, y, 0xe74c3c, (x < 7 && y < 7) ? .35 : (x > 9 && y > 9) ? -.25 : 0);
    else if (rim) p(x, y, 0x5a5a60, (rnd() - .5) * .1);
    else p(x, y, 0x9a9aa0, (e ? -.3 : 0) + (rnd() - .5) * .14);
  }));
  // ⛏ 반짝 광석: 돌(3번 무늬와 같은 바탕) 사이로 금·수정·루비 알갱이가 반짝
  const ore = (i, c) => T(i, p => {
    noisy(p, 0x8a8a8f, .22); for (let k = 0; k < 10; k++) { const x = rnd() * 15 | 0, y = rnd() * 15 | 0; p(x, y, 0x66666c, 0); p(x + 1, y, 0x66666c, 0); }
    for (const [cx, cy] of [[3, 3], [10, 2], [6, 8], [12, 10], [2, 12], [9, 13]]) {
      p(cx, cy, c, .25); p(cx + 1, cy, c, 0); p(cx, cy + 1, c, -.15); p(cx + 1, cy + 1, c, -.3);
      if (cx % 2) p(cx + 1, cy - 1 < 0 ? 0 : cy - 1, 0xffffff, 0); // 반짝 점
    }
  });
  ore(37, 0xf2c230); ore(38, 0xb26cf0); ore(39, 0xe8344a);
  // 루비 블록: 빨간 보석 (가운데가 밝게 빛나요)
  T(40, p => each((x, y) => { const d = Math.abs(x - 7.5) + Math.abs(y - 7.5); p(x, y, 0xd9233c, d < 3 ? .5 : d < 7 ? .2 : (x === 0 || y === 0 || x === 15 || y === 15) ? -.3 : (rnd() - .5) * .15); }));
  // 🌈 색 블록 10가지 (깃발 그리기와 같은 색): 폭신한 털실 무늬
  G.COLOR_HEX = [0xffffff, 0xe74c3c, 0xf39c12, 0xf7d038, 0x2ecc71, 0x5fd3ee, 0x2f6fd6, 0x9b59b6, 0xff7eb6, 0x2a2a2e];
  G.COLOR_HEX.forEach((c, i) => T(41 + i, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15, st = ((x + (y >> 1)) % 4 === 0) ? -.07 : 0;
    p(x, y, c, (e ? (i === 9 ? .35 : -.16) : 0) + st + (rnd() - .5) * .07);
  })));

  // 🧮 수수께끼 문: 보라 나무 문 위에 노란 물음표 팻말
  const QM = ['.XXXX.', 'XX..XX', '....XX', '...XX.', '..XX..', '..XX..', '......', '..XX..'];
  T(51, p => each((x, y) => {
    const e = x === 0 || x === 15 || y === 0 || y === 15, sign = x >= 3 && x <= 12 && y >= 2 && y <= 11;
    const qx = x - 5, qy = y - 3, q = qx >= 0 && qx < 6 && qy >= 0 && qy < 8 && QM[qy][5 - qx] === 'X'; // 옆면은 좌우가 뒤집혀 보여서 거꾸로 그려요
    if (q) p(x, y, 0x5b2d8a, 0);
    else if (sign) p(x, y, 0xffd84d, (x === 3 || y === 2) ? .2 : (x === 12 || y === 11) ? -.2 : 0);
    else p(x, y, 0x8e5cc4, (e ? -.32 : 0) + (x % 5 === 0 ? -.18 : 0) + (rnd() - .5) * .1);
  }));
  // 🍳 요리 냄비: 위(검은 테두리 안 보글보글 주황 국물) · 옆(까만 냄비 + 아래 장작불)
  T(52, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 7.2) p(x, y, 0x3a3a40, -.2);
    else if (d > 5.6) p(x, y, 0x2a2a30, (x + y < 12) ? .25 : 0);
    else { const bub = (x * 7 + y * 3) % 11 === 0 || (x * 5 + y * 9) % 13 === 0; p(x, y, bub ? 0xffe7a8 : 0xf08a3a, bub ? 0 : (rnd() - .5) * .12); }
  }));
  T(53, p => each((x, y) => {
    if (y >= 13) { const fire = (x + y) % 3 !== 0; p(x, y, fire ? (y === 13 ? 0xffb02e : 0xe8501e) : 0x6b4423, (rnd() - .5) * .2); return; }
    if (y <= 1) { p(x, y, 0x55555c, y === 0 ? .25 : 0); return; }
    if ((x === 0 || x === 15) && y >= 3 && y <= 5) { p(x, y, 0x55555c, 0); return; } // 손잡이
    const e = x <= 1 || x >= 14;
    p(x, y, 0x2c2c33, (e ? -.25 : 0) + (x >= 3 && x <= 5 && y >= 3 && y <= 9 ? .35 : 0) + (rnd() - .5) * .08);
  }));
  // 🌀 미로 울타리: 빽빽한 진초록 잎 (나뭇잎보다 진하고 촘촘)
  T(54, p => each((x, y) => { const r = rnd(), e = x === 0 || y === 0 || x === 15 || y === 15; p(x, y, 0x2e7d32, (r < .18 ? -.4 : r > .86 ? .28 : (r - .5) * .2) + (e ? -.15 : 0)); }));

  // 🤝 쌍둥이 단추: 돌 판 위에 파랑·분홍 단추 두 개 (진혁이·진율이 색)
  T(55, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15;
    const b1 = Math.hypot(x - 4.5, y - 7.5), b2 = Math.hypot(x - 11, y - 7.5);
    if (b1 < 3.2) p(x, y, 0x3a8fe8, (x + y < 11) ? .3 : (b1 > 2.4 ? -.25 : 0));
    else if (b2 < 3.2) p(x, y, 0xff6fa8, (x + y < 17) ? .3 : (b2 > 2.4 ? -.25 : 0));
    else if (y >= 13 && y <= 14 && x >= 6 && x <= 9) p(x, y, 0xffd84d, 0); // 가운데 노란 줄(같이!)
    else p(x, y, 0x8a8a8f, (e ? -.3 : 0) + (rnd() - .5) * .12);
  }));
  // 🐠 수족관(블록 줄 그림): 유리 테두리 · 파란 물 · 주황 물고기 · 모래 바닥
  const FM = ['..XX...', '.XXXX.X', 'XXOXXXX', '.XXXX.X', '..XX...'];
  T(56, p => each((x, y) => {
    const e = x === 0 || y === 0 || x === 15 || y === 15;
    if (e) { p(x, y, 0xdff4ff, .1); return; }
    if (y >= 12) { p(x, y, 0xe3cf7f, (rnd() - .5) * .2); return; }
    const fx = x - 4, fy = y - 5, f = fx >= 0 && fx < 7 && fy >= 0 && fy < 5 && FM[fy][fx] !== '.';
    if (f) { p(x, y, FM[fy][fx] === 'O' ? 0x111111 : 0xff8a2a, 0); return; }
    const bub = (x === 12 && (y === 3 || y === 6)) || (x === 13 && y === 9);
    p(x, y, bub ? 0xffffff : 0x58b6ea, bub ? 0 : (y < 3 ? .18 : 0) + (x + y === 10 ? .15 : 0));
  }));

  // 🧗 짚라인 기둥: 옆면은 세로 나무 기둥 + 노란 띠 두 줄 + 가운데 쇠고리 · 윗면은 나이테 + 가운데 쇠 받침
  T(57, p => each((x, y) => {
    const band = y === 2 || y === 3 || y === 12 || y === 13, ring = Math.abs(Math.hypot(x - 7.5, y - 7.5) - 2.2) < 0.75;
    if (ring) { p(x, y, 0x9aa3ad, x + y < 15 ? .25 : -.1); return; }
    if (band) { p(x, y, 0xffc928, y % 2 ? -.12 : .08); return; }
    p(x, y, 0x7a5230, (x % 5 === 0 ? -.28 : x % 5 === 2 ? .1 : 0) + (rnd() - .5) * .12);
  }));
  T(58, p => each((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d < 2) { p(x, y, 0x9aa3ad, x + y < 15 ? .2 : -.1); return; }
    if (d > 6.5) { p(x, y, 0x5e3d22, (rnd() - .5) * .2); return; }
    p(x, y, (Math.floor(d) % 2) ? 0x9a6a3c : 0xb8844f, (rnd() - .5) * .1);
  }));

  // 🔥 모닥불: 윗면은 재 위에 엇갈린 통나무 + 빨간 불씨 · 옆면은 아래 돌 둘레 + 위 통나무 끝(불빛)
  T(59, p => each((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d > 6.5) { p(x, y, 0x8a8a8f, (x + y) % 3 ? -.1 : .12); return; }
    const logA = Math.abs(x - y) < 1.6, logB = Math.abs(x + y - 15) < 1.6;
    if (logA || logB) { p(x, y, 0x7a4a24, (x % 3 === 0 ? -.25 : .05) + (rnd() - .5) * .1); return; }
    const r = rnd(); p(x, y, r < .3 ? 0xff5a1a : r < .5 ? 0xffb13a : 0x3a2c26, (rnd() - .5) * .2);
  }));
  T(60, p => each((x, y) => {
    if (y <= 3) { const r = rnd(); p(x, y, r < .22 ? 0xff7a1a : r < .32 ? 0xffc23a : 0x3a2a22, (rnd() - .5) * .2); return; } // 숯 + 불씨
    const row = y < 9 ? 0 : 1, off = row ? 4 : 0, edge = y === 8 || y === 15 || (x + off) % 8 === 0;
    p(x, y, edge ? 0x55555b : 0x8f8f95, edge ? 0 : (rnd() - .5) * .22 + (y === 4 || y === 9 ? .15 : 0)); // 돌 둘레
  }));
  // 💥 대포: 윗면은 까만 쇠 받침 + 가운데 동그란 구멍 · 옆면은 나무 받침대 + 커다란 바퀴
  T(61, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d < 3) { p(x, y, 0x15161a, 0); return; }
    if (d < 4.3) { p(x, y, 0x5a5f68, x + y < 15 ? .25 : -.15); return; }
    p(x, y, 0x9a6a3c, (y % 4 === 3 ? -.3 : 0) + (rnd() - .5) * .12);
  }));
  T(62, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 8.5);
    if (d < 1.4) { p(x, y, 0x5a5f68, .1); return; }
    if (d > 5.2 && d < 6.6) { p(x, y, 0x4a2c14, (rnd() - .5) * .15); return; }
    if (d <= 5.2 && (Math.abs(x - 7.5) < 0.7 || Math.abs(y - 8.5) < 0.7)) { p(x, y, 0x6b4423, 0); return; }
    if (y < 2) { p(x, y, 0x3a3d44, x % 4 === 0 ? .25 : 0); return; }
    p(x, y, 0xb07a3c, (y % 5 === 4 ? -.3 : 0) + (rnd() - .5) * .12);
  }));

  // ===== 12/16: 🛋 우리 집 가구 · 🍋 마을 가판대 (63~71) =====
  const wood = (p, x, y, c) => p(x, y, c || 0xb07a44, (y % 5 === 4 ? -.28 : 0) + (rnd() - .5) * .12);
  // 🛏 침대 윗면: 위쪽 흰 베개 + 빨간 이불(가운데 노란 별 줄무늬)
  T(63, p => each((x, y) => {
    if (x === 0 || x === 15) { p(x, y, 0x7a4a24, 0); return; }
    if (y <= 4) { p(x, y, 0xffffff, (y === 0 || y === 4 || x === 1 || x === 14) ? -.12 : (rnd() - .5) * .04); return; }
    const stripe = (y + 1) % 4 === 0; p(x, y, stripe ? 0xffd84d : 0xd94040, stripe ? 0 : (rnd() - .5) * .1 + (x === 1 || x === 14 ? -.15 : 0));
  }));
  // 🛏 침대 옆면: 나무 틀 위에 빨간 이불이 늘어져요
  T(64, p => each((x, y) => {
    if (y < 7) { p(x, y, (y + 1) % 4 === 0 ? 0xffd84d : 0xd94040, y === 6 ? -.2 : (rnd() - .5) * .1); return; }
    if (y >= 13 && x >= 3 && x <= 12) { p(x, y, 0x2b1d14, 0); return; } // 다리 사이 그림자
    wood(p, x, y, 0x8a5a30);
  }));
  // 🪑 의자 윗면: 나무 방석 + 한쪽 등받이
  T(65, p => each((x, y) => {
    if (y <= 2) { p(x, y, 0x6b4423, x % 4 === 1 ? .2 : 0); return; }
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 9)); p(x, y, d < 4.5 ? 0xe06a8a : 0xc89456, d < 4.5 ? (rnd() - .5) * .08 : (rnd() - .5) * .12);
  }));
  // 🪑 의자 옆면: 등받이 막대 + 방석 + 다리 4개 (사이는 그림자)
  T(66, p => each((x, y) => {
    const back = y <= 6 && (x <= 2 || x >= 13 || y === 1 || y === 4), seat = y >= 7 && y <= 9, leg = y >= 10 && (x <= 2 || x >= 13);
    if (back || leg) { p(x, y, 0x6b4423, (rnd() - .5) * .1); return; }
    if (seat) { p(x, y, y === 7 ? 0xe06a8a : 0xc89456, y === 9 ? -.2 : 0); return; }
    p(x, y, 0x3a2a1e, (rnd() - .5) * .08);
  }));
  // 🍽 탁자 윗면: 빨강·하양 체크 식탁보
  T(67, p => each((x, y) => { const c = ((x >> 2) + (y >> 2)) % 2; p(x, y, c ? 0xffffff : 0xe04848, (x === 0 || y === 0 || x === 15 || y === 15) ? -.15 : (rnd() - .5) * .05); }));
  // 🍽 탁자 옆면: 식탁보 끝 + 두꺼운 상판 + 다리
  T(68, p => each((x, y) => {
    if (y <= 2) { p(x, y, ((x >> 2) % 2) ? 0xffffff : 0xe04848, y === 2 ? -.1 : 0); return; }
    if (y <= 4) { wood(p, x, y, 0x9a6a3c); return; }
    if (x <= 2 || x >= 13) { p(x, y, 0x7a4a24, (rnd() - .5) * .1); return; }
    p(x, y, 0x3a2a1e, (rnd() - .5) * .08);
  }));
  // 📚 책장 옆면: 칸마다 알록달록 책
  const BOOK = [0xd94040, 0x2f6fd6, 0xffd84d, 0x2fb36a, 0x9b59d6, 0xff8a3a, 0xf2f2f2];
  T(69, p => { const cols = []; for (let i = 0; i < 32; i++) cols.push(BOOK[rnd() * BOOK.length | 0]); each((x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 7 || y === 8 || y === 15) { p(x, y, 0x7a4a24, (rnd() - .5) * .1); return; }
    const row = y < 8 ? 0 : 1, top = row ? 9 : 1, bk = cols[row * 16 + (x >> 1)], h = (x * 7 + row * 3) % 3;
    if (y - top < h) { p(x, y, 0x2b1d14, 0); return; } // 책 위 빈자리
    p(x, y, bk, x % 2 ? -.18 : 0);
  }); });
  // 🍋 가판대 윗면: 나무 진열대 + 레몬·물고기 그림
  T(70, p => each((x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) { p(x, y, 0x7a4a24, 0); return; }
    const lem = Math.hypot((x - 4.5) / 1.4, y - 4.5) < 2.2, lem2 = Math.hypot((x - 10.5) / 1.4, y - 10.5) < 2.2, fish = y >= 9 && y <= 12 && x >= 2 && x <= 7 && Math.abs(y - 10.5) <= (x - 1) * 0.6;
    if (lem || lem2) { p(x, y, 0xffe14d, (x + y) % 5 === 0 ? .2 : 0); return; }
    if (fish) { p(x, y, 0x6ec6ff, x === 6 && y === 10 ? -.8 : 0); return; }
    wood(p, x, y, 0xd8a860);
  }));
  // 🍋 가판대 옆면: 위에 빨강·하양 줄무늬 차양 + 노란 간판 + 나무 계산대
  T(71, p => each((x, y) => {
    if (y <= 4) { p(x, y, ((x >> 1) % 2) ? 0xffffff : 0xe04848, y === 4 ? -.2 : 0); return; }
    if (y >= 6 && y <= 9 && x >= 2 && x <= 13) { const dot = y === 7 || y === 8; p(x, y, 0xffd84d, dot && x % 3 === 1 ? -.45 : 0); return; } // 간판(점 글씨)
    wood(p, x, y, 0xb07a44);
  }));

  // ===== 12/16 저녁: 🎲 주사위 · 말판 칸 · 🪅 피냐타 (72~82) =====
  // 🎲 주사위: 하얀 둥근 면 + 점 (윗면 5, 옆면 3)
  const dice = pips => p => each((x, y) => {
    const cx = Math.min(x, 15 - x), cy = Math.min(y, 15 - y), corner = cx + cy < 2;
    if (corner) { p(x, y, 0x8a8a8f, -.2); return; }
    const pip = pips.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 <= 2.3);
    if (pip) { p(x, y, pips.length === 1 ? 0xe23b3b : 0x22222a, 0); return; }
    p(x, y, 0xfbfbf6, (x === 0 || y === 0 || x === 15 || y === 15) ? -.14 : (rnd() - .5) * .03);
  });
  T(72, dice([[4, 4], [11.5, 4], [7.5, 7.5], [4, 11.5], [11.5, 11.5]]));
  T(73, dice([[4, 4], [7.5, 7.5], [11.5, 11.5]]));
  // 말판 칸: 굵은 테두리 + 가운데 그림
  // (2×2 블록이 한 칸이라 블록마다 테두리를 그리면 네 칸처럼 보여요 → 테두리 없이 색과 무늬만)
  const tile = (c, mark) => p => each((x, y) => {
    const m = mark && mark(x, y);
    if (m) { p(x, y, m, 0); return; }
    p(x, y, c, (rnd() - .5) * .05);
  });
  // 출발: 초록 바탕 + 하얀 ▶
  T(74, tile(0x2fb36a, (x, y) => (x >= 5 && x <= 11 && Math.abs(y - 7.5) <= (11 - x) * 0.62 + 0.3) ? 0xffffff : 0));
  // 보통 칸: 파랑 · 분홍 (가운데 작은 점)
  T(75, tile(0x5fb3ee));
  T(76, tile(0xff8fc0));
  // +2 칸: 노랑 바탕 + 빨간 "+2" 픽셀 글씨
  const PLUS2 = ['..........', '.......XX.', '..X...X..X', '.XXX.....X', '..X.....X.', '.......X..', '......XXXX'];
  T(77, tile(0xffd84d, (x, y) => { const r = y - 4, c = x - 3; return r >= 0 && r < PLUS2.length && c >= 0 && c < 10 && PLUS2[r][c] === 'X' ? 0xd8322a : 0; }));
  // 한 번 더 칸: 초록 바탕 + 노란 별
  T(78, tile(0x58c23a, (x, y) => {
    const dx = x - 7.5, dy = y - 8, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
    const k = Math.cos(5 * (a + Math.PI / 2)) * 0.5 + 0.5; return r <= 2.6 + k * 3.2 ? 0xffe14d : 0;
  }));
  // 도착: 금빛 바탕 + 하얀 왕관
  T(79, tile(0xf2b630, (x, y) => {
    const base = y >= 10 && y <= 12 && x >= 3 && x <= 12, spikes = y >= 4 && y < 10 && x >= 3 && x <= 12 && (Math.abs(x - 3.5) <= (y - 3) * 0.35 || Math.abs(x - 7.5) <= (y - 3) * 0.35 || Math.abs(x - 11.5) <= (y - 3) * 0.35 || y >= 8);
    return base || spikes ? 0xffffff : 0;
  }));
  // 말판 칸 옆면: 나무 받침
  T(80, p => each((x, y) => { if (y <= 1) { p(x, y, 0xffffff, 0); return; } wood(p, x, y, 0xc89456); }));
  // 🪅 피냐타 윗면: 알록달록 별 무늬 종이
  const PIN = [0xff5a7a, 0xffb02e, 0xffe14d, 0x5fd36a, 0x4fb3ff, 0xb06aff];
  T(81, p => each((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) | 0;
    p(x, y, PIN[d % PIN.length], (x + y) % 2 ? -.06 : .04);
  }));
  // 🪅 피냐타 옆면: 무지개 줄무늬 + 종이 술(꼬불꼬불 끝)
  T(82, p => each((x, y) => {
    const band = (y / 3) | 0, fringe = y % 3 === 2 && (x + band) % 2 === 0;
    p(x, y, PIN[band % PIN.length], fringe ? -.28 : (rnd() - .5) * .06);
  }));

  // ===== 12/17: 🎼 기억 블록 (83 윗면 · 84 옆면) =====
  // 윗면: 짙은 남색 바탕 + 일곱 색 동그라미(도레미파솔라시)가 둥글게 + 가운데 노란 음표
  const RAINBOW7 = [0xe74c3c, 0xf39c12, 0xf1c40f, 0x2ecc71, 0x3fa7f0, 0x3f5fd6, 0x9b59b6];
  T(83, p => each((x, y) => {
    const dx = x - 7.5, dy = y - 7.5, r = Math.hypot(dx, dy);
    if (x === 0 || y === 0 || x === 15 || y === 15) { p(x, y, 0xd9a441, -.1); return; }
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 7, cx = 7.5 + Math.cos(a) * 5, cy = 7.5 + Math.sin(a) * 5; if ((x - cx) ** 2 + (y - cy) ** 2 <= 2.2) { p(x, y, RAINBOW7[k], 0); return; } }
    const note = ((x - 6) ** 2 / 2.2 + (y - 9.5) ** 2 / 1.4 <= 1) || (x === 7 && y >= 5 && y <= 9) || (y === 5 && x >= 7 && x <= 9) || (x === 9 && y === 6);
    if (note) { p(x, y, 0xffe14d, 0); return; }
    p(x, y, 0x2b2f5e, r > 6.8 ? -.12 : (rnd() - .5) * .06);
  }));
  // 옆면: 실로폰 건반 7색 줄 + 나무 받침
  T(84, p => each((x, y) => {
    if (y >= 13) { wood(p, x, y, 0xb07a44); return; }
    if (y <= 1) { p(x, y, 0xd9a441, -.05); return; }
    const k = Math.min(6, (x / 16 * 7) | 0), edge = ((x * 7) % 16) < 7 && (x * 7 / 16 | 0) !== ((x - 1) * 7 / 16 | 0);
    p(x, y, edge ? 0x3b2414 : RAINBOW7[k], y === 2 ? .2 : (rnd() - .5) * .05);
  }));

  // ===== 12/18: 💪 줄다리기 시작 블록(85 윗면 · 86 옆면) · 🎨 물감 벽 캔버스(87~96 하양~검정) =====
  T(85, p => each((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) { p(x, y, 0xd9a441, -.1); return; }
    if (y >= 7 && y <= 9) { p(x, y, x >= 7 && x <= 8 ? 0xe74c3c : (x + y) % 3 ? 0xe2bd7c : 0xb98a4a, 0); return; } // 줄 + 빨간 리본
    p(x, y, x < 8 ? 0x4fbf6a : 0x3f7fd6, (rnd() - .5) * .06);
  }));
  T(86, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const arm = (y >= 7 && y <= 10 && x >= 3 && x <= 12) || (x >= 3 && x <= 5 && y >= 4 && y <= 10) || (x >= 7 && x <= 10 && y >= 5 && y <= 7); // 불끈 알통
    p(x, y, arm ? 0xf6c79a : 0x2f8f4e, (rnd() - .5) * .06);
  }));
  // 캔버스: 하양은 천 결이 살짝, 물감은 반짝 얼룩이 있는 젖은 물감
  G.COLOR_HEX.forEach((c, i) => T(87 + i, p => each((x, y) => p(x, y, i ? c : 0xfbf8f0, i ? ((x * 5 + y * 3) % 13 === 0 ? .16 : (rnd() - .5) * .07) : ((x + y) % 2 ? -.025 : 0)))));

  // ===== 12/18 저녁: 🐻 무궁화 시작 블록(97 곰 얼굴 · 98 무궁화 꽃) · 🧽 스펀지 벽 시작 블록(99 벽과 구멍 · 100 스펀지) =====
  T(97, p => each((x, y) => {
    const ear = Math.hypot(x - 3.5, y - 3.5) < 2.4 || Math.hypot(x - 11.5, y - 3.5) < 2.4, face = Math.hypot(x - 7.5, y - 8.5) < 5.6;
    if (!ear && !face) { p(x, y, 0x8ed36a, (rnd() - .5) * .08); return; }
    if ((x === 5 || x === 10) && (y === 7 || y === 8)) { p(x, y, 0x3b2414, 0); return; }
    if (Math.hypot(x - 7.5, y - 11) < 2.4) { p(x, y, y === 10 && x > 6 && x < 9 ? 0x3b2414 : 0xf6dcb0, 0); return; }
    p(x, y, 0xb9793f, (rnd() - .5) * .06);
  }));
  T(98, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), pet = 4.1 + Math.cos(a * 5 + 1.57) * 1.1;
    p(x, y, d < 1.2 ? 0xffd84a : d < 2.4 ? 0xd0336e : d < pet ? 0xff9fc6 : 0xe9f6df, (rnd() - .5) * .04);
  }));
  T(99, p => each((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) { p(x, y, 0x3f9be8, 0); return; }
    const hole = x >= 6 && x <= 9 && y >= 5, rim = x >= 5 && x <= 10 && y >= 4;
    p(x, y, hole ? 0xbfe9ff : rim ? 0x46c466 : (x * 7 + y * 5) % 11 === 0 ? 0xe0a820 : 0xffd84a, 0);
  }));
  T(100, p => each((x, y) => p(x, y, (x * 7 + y * 5) % 11 === 0 || (x * 3 + y * 11) % 17 === 0 ? 0xe0a820 : 0xffd84a, (rnd() - .5) * .05)));

  // ===== 12/19 저녁: 🤖 로봇 마당 시작 블록(101 로봇 얼굴 · 102 화살표 카드) =====
  T(101, p => each((x, y) => {
    const head = x >= 2 && x <= 13 && y >= 4 && y <= 13, scr = x >= 4 && x <= 11 && y >= 6 && y <= 11;
    if (scr) { const eye = (x === 5 || x === 6 || x === 9 || x === 10) && (y === 7 || y === 8), sm = y === 10 && x >= 6 && x <= 9; p(x, y, eye || sm ? 0x7df0ff : 0x2b3a4a, 0); return; }
    if (head) { p(x, y, 0xf4f7fb, (rnd() - .5) * .04); return; }
    if ((x === 7 || x === 8) && y <= 3) { p(x, y, y <= 1 ? 0xff6b5a : 0x2b3a4a, 0); return; }
    p(x, y, (x === 0 || x === 1 || x >= 14) && y >= 7 && y <= 10 ? 0x2b7fd0 : 0x8ecbff, (rnd() - .5) * .05);
  }));
  T(102, p => each((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) { p(x, y, 0x2b7fd0, 0); return; }
    const d = Math.abs(x - 7.5), tip = y >= 2 && y <= 7 && d <= y - 1.5, bar = y > 7 && y <= 13 && d < 2;
    p(x, y, tip || bar ? 0x46c466 : 0xf4f7fb, 0);
  }));

  // ===== 12/20: 🎳 볼링 시작 블록(103 볼링공 · 104 핀) · 🍕 왕피자 시작 블록(105 피자 · 106 요리사 모자) =====
  T(103, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.4) { p(x, y, 0xffd84a, (rnd() - .5) * .05); return; }
    const h = (x === 6 || x === 9) && (y === 4 || y === 5) || (x === 7 || x === 8) && (y === 7 || y === 8); p(x, y, h ? 0x142a55 : Math.hypot(x - 4.5, y - 4.5) < 1.4 ? 0xbfe0ff : 0x3f7fe0, d > 5.6 ? -.15 : 0);
  }));
  T(104, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const c = [3.5, 7.5, 11.5].reduce((m, k) => Math.abs(x - k) < Math.abs(x - m) ? k : m, 3.5), w = y < 5 ? 0.9 : y < 7 ? 0.8 : y < 12 ? 1.7 : 1.2, on = Math.abs(x - c) <= w && y >= 3; p(x, y, on ? (y === 6 ? 0xff5a6e : 0xffffff) : 0x58b8e8, 0);
  }));
  T(105, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), k = (x * 5 + y * 3) % 17; if (d > 7.3) { p(x, y, 0xe8584f, (rnd() - .5) * .05); return; } if (d > 5.6) { p(x, y, 0xd9964a, (rnd() - .5) * .1); return; }
    const t = Math.hypot(x - 5, y - 6) < 1.5 || Math.hypot(x - 10, y - 5.5) < 1.5 || Math.hypot(x - 8, y - 10.5) < 1.5; p(x, y, t ? 0xe23b2e : k === 0 ? 0x46b84a : 0xffd86a, 0);
  }));
  T(106, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const puff = Math.hypot(x - 4.5, y - 5.5) < 2.4 || Math.hypot(x - 7.5, y - 4.5) < 2.5 || Math.hypot(x - 10.5, y - 5.5) < 2.4, band = y >= 7 && y <= 11 && x >= 4 && x <= 11; p(x, y, puff || band ? (band && y === 10 ? 0xd8d8e0 : 0xffffff) : 0xff8a5a, 0);
  }));
  // ===== 12/20 저녁: 🦒 동물 탑(107 기린 얼굴 · 108 탑) · 🪢 줄넘기(109 줄 · 110 줄 옆) · 😜 얼굴 벽(111 얼굴 · 112 조각) =====
  T(107, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.6) { p(x, y, 0x7be0a0, (rnd() - .5) * .05); return; }
    const eye = (x === 5 || x === 10) && (y === 6 || y === 7), nose = y > 9 && y < 13 && x > 4 && x < 11, sp = Math.hypot(x - 4, y - 3.5) < 1.5 || Math.hypot(x - 10.5, y - 3) < 1.5; p(x, y, eye ? 0x2b2030 : nose ? (y === 11 && (x === 6 || x === 9) ? 0xb9762e : 0xffe9b0) : sp ? 0xb9762e : 0xffd35a, 0);
  }));
  T(108, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const k = y < 5 ? 2 : y < 8 ? 1 : y < 11 ? 3 : 0, w = [5, 4, 3, 4][k], on = Math.abs(x - 7.5) < w - (k === 2 ? 0 : 0); p(x, y, on ? ((x === 6 || x === 9) && (y === 3 || y === 6 || y === 9 || y === 12) ? 0x2b2030 : [0xffa8bc, 0xffd35a, 0x66d05a, 0x9db4cc][k]) : 0x8fd8ff, 0);
  }));
  T(109, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), ro = d > 3.6 && d < 5.8; p(x, y, ro ? [0xff5a6e, 0xffe14d, 0x4aa8ff, 0xffffff][(Math.atan2(y - 7.5, x - 7.5) / 6.2832 * 12 + 12 | 0) % 4] : d < 2 ? 0xffffff : 0x8b6fe0, 0);
  }));
  T(110, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const c = 4 + Math.pow((x - 7.5) / 7.5, 2) * -2 + 7.5 * (1 - Math.pow((x - 7.5) / 8, 2)), on = Math.abs(y - c) < 1.1, boy = x >= 6 && x <= 9 && y >= 4 && y <= 8; p(x, y, on ? (x % 4 < 2 ? 0xff5a6e : 0xffe14d) : boy ? (y < 6 ? 0xffd9b0 : 0x3f7fe0) : 0xd9ccff, 0);
  }));
  T(111, p => each((x, y) => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); if (d > 7 || Math.hypot(x - 7.5, y - 7.5) > 8.6) { p(x, y, 0xff8fb5, 0); return; }
    const a = Math.hypot(x - 4.5, y - 5.5), b = Math.hypot(x - 11, y - 5), m = y >= 10 && y <= 12 && x >= 4 && x <= 11, t = y >= 11 && y <= 14 && x >= 8 && x <= 10; p(x, y, a < 1 || b < 0.8 ? 0x2b2030 : a < 2.3 || b < 1.8 ? 0xffffff : t ? 0xff5a7a : m ? 0x8c2038 : x >= 7 && x <= 8 && y >= 7 && y <= 8 ? 0xff4d5e : 0xffd9a8, 0);
  }));
  T(112, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const a = Math.hypot(x - 4, y - 5), b = Math.hypot(x - 11, y - 10.5), m = x >= 2 && x <= 7 && y >= 10 && y <= 11, n = x >= 9 && x <= 13 && y >= 4 && y <= 6; p(x, y, a < 1 ? 0x2b2030 : a < 2.2 ? 0xffffff : b < 2.2 ? 0xff4d5e : m ? 0x8c2038 : n ? (x % 2 ? 0xffe14d : 0xffb52e) : 0xffd9a8, 0);
  }));

  // ===== 12/21: ✨ 별 천문대(113 밤하늘 · 114 망원경) · 🐸 개구리 연못(115 연잎 개구리 · 116 숫자 연잎) · 🏃 달리기 트랙(117 바통 · 118 달리는 아이) =====
  T(113, p => each((x, y) => {
    const st = [[4, 4], [11, 3], [7, 8], [3, 11], [12, 11]], on = st.some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) <= (a === 7 ? 2 : 1)), ln = Math.abs((y - 4) - (x - 4) * 4 / 3) < 0.6 && x > 4 && x < 7; p(x, y, on ? 0xffe14d : ln ? 0x8fa8ff : 0x1c2456, on ? 0 : (rnd() - .5) * .2);
  }));
  T(114, p => each((x, y) => {
    if (y <= 1 || y >= 14) { wood(p, x, y, 0xb07a44); return; }
    const tube = Math.abs((y - 9) + (x - 7.5) * 0.55) < 1.6 && x > 2 && x < 13, leg = (x === 6 || x === 9) && y > 9; p(x, y, tube ? (x > 11 ? 0xffd23f : 0x4a6ad8) : leg ? 0x5a3a22 : y < 5 && (x * 7 + y * 3) % 11 === 0 ? 0xfff3a0 : 0x2a3470, 0);
  }));
  T(115, p => each((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5); if (d > 7.2 || (x > 7 && Math.abs(y - 7.5) < (x - 7) * 0.35)) { p(x, y, 0x4aa8e0, (rnd() - .5) * .12); return; }
    const e = Math.hypot(x - 5, y - 6) < 1.4 || Math.hypot(x - 10, y - 6) < 1.4, pu = Math.hypot(x - 5, y - 6) < 0.7 || Math.hypot(x - 10, y - 6) < 0.7, m = y === 10 && x >= 5 && x <= 10; p(x, y, pu ? 0x1a2a10 : e ? 0xffffff : m ? 0xc0392b : d < 5 ? 0x7bd65a : 0x4fae3c, 0);
  }));
  T(116, p => each((x, y) => {
    if (y <= 1 || y >= 14) { p(x, y, 0x4aa8e0, (rnd() - .5) * .1); return; }
    const pad = Math.hypot(x - 7.5, y - 7.5) < 5.6, dig = [[6, 4], [7, 4], [8, 4], [8, 5], [8, 6], [7, 7], [6, 8], [6, 9], [6, 10], [7, 10], [8, 10]].some(([a, b]) => a === x && b === y); p(x, y, dig ? 0xffffff : pad ? 0x5fc04a : 0x4aa8e0, pad ? 0 : (rnd() - .5) * .1);
  }));
  T(117, p => each((x, y) => {
    const lane = x === 3 || x === 12, bat = Math.abs(x - y) <= 1 && x > 3 && x < 12; p(x, y, bat ? ((x + y) % 6 < 3 ? 0xffd23f : 0xff5a6e) : lane ? 0xffffff : 0xd8683c, bat || lane ? 0 : (rnd() - .5) * .1);
  }));
  T(118, p => each((x, y) => {
    if (y >= 14) { p(x, y, 0xd8683c, 0); return; }
    const head = Math.hypot(x - 8, y - 3.5) < 1.8, body = x >= 6 && x <= 9 && y >= 5 && y <= 9, legL = Math.abs((y - 10) - (x - 5) * -1.2) < 0.9 && y >= 9 && y < 14, legR = Math.abs((y - 10) - (x - 9) * 1.2) < 0.9 && y >= 9 && y < 14, arm = y === 6 && (x === 4 || x === 5 || x === 10 || x === 11 || x === 12); p(x, y, head ? 0xffd9b0 : body ? 0x3f7fe0 : legL || legR ? 0x2b2030 : arm ? (x >= 10 ? 0xffd23f : 0xffd9b0) : 0xbfe6ff, 0);
  }));

  // ===== 12/21 저녁: 🔨 두더지 밭(119 구멍에서 빼꼼 두더지 · 120 뿅망치) =====
  T(119, p => each((x, y) => {
    const hole = Math.hypot(x - 7.5, (y - 10) * 1.6) < 6.2, body = Math.hypot(x - 7.5, y - 7.5) < 4.6 && y < 11, eye = (x === 6 || x === 9) && y === 6, nose = (x === 7 || x === 8) && (y === 8 || y === 9);
    p(x, y, nose ? 0xff8fa6 : eye ? 0x1a1008 : body ? 0x9a6a44 : hole ? 0x24160c : 0x5fb83f, body || hole ? 0 : (rnd() - .5) * .2);
  }));
  T(120, p => each((x, y) => {
    if (y >= 13) { p(x, y, 0x8b5a2b, (rnd() - .5) * .2); return; }
    const head = x >= 3 && x <= 12 && y >= 2 && y <= 6, band = head && (x === 4 || x === 11), stick = (x === 7 || x === 8) && y > 6 && y < 13;
    p(x, y, band ? 0xffe14d : head ? 0xff5a6e : stick ? 0xb07a44 : 0xbfe6a8, head || stick ? 0 : (rnd() - .5) * .1);
  }));

  // ===== 12/22: 🦕 그림 맞추기(121 퍼즐 조각 · 122 공룡 그림 조각) · 🍎 사과나무(123 사과 · 124 사과 바구니) =====
  T(121, p => each((x, y) => {
    const q = (x < 8 ? 0 : 1) + (y < 8 ? 0 : 2), knob = Math.hypot(x - 8, y - 4) < 1.6 || Math.hypot(x - 4, y - 8) < 1.6 || Math.hypot(x - 12, y - 8) < 1.6 || Math.hypot(x - 8, y - 12) < 1.6, line = (x === 7 || x === 8 || y === 7 || y === 8) && !knob;
    p(x, y, line ? 0x3b2414 : [0x4aa8ff, 0xffd23f, 0x7ad35a, 0xff8fc4][knob ? (q + 1) % 4 : q], line ? 0 : (rnd() - .5) * .08);
  }));
  T(122, p => each((x, y) => {
    if (y >= 14) { p(x, y, 0x8b5a2b, (rnd() - .5) * .2); return; }
    const body = Math.hypot((x - 7) * 0.8, y - 9) < 3.4, neck = x >= 9 && x <= 11 && y >= 3 && y <= 8, head = Math.hypot(x - 11.5, y - 3) < 1.8, tail = y >= 9 && y <= 10 && x >= 1 && x <= 4, leg = (x === 5 || x === 8) && y >= 11 && y <= 13, eye = x === 12 && y === 2, sp = y === 5 && (x === 3 || x === 5 || x === 7);
    p(x, y, eye ? 0x1a1008 : body || neck || head || tail || leg ? 0x5cc46a : sp ? 0xffd23f : 0xbfe6ff, body || neck || head ? (rnd() - .5) * .1 : 0);
  }));
  T(123, p => each((x, y) => {
    const a = Math.hypot(x - 7.5, y - 8.5) < 5.2, hi = Math.hypot(x - 5.5, y - 6.5) < 1.3, st = x >= 7 && x <= 8 && y >= 1 && y <= 4, lf = Math.hypot(x - 10.5, y - 3) < 1.8 && y < 4.5;
    p(x, y, hi ? 0xffd0d0 : a ? 0xe8322a : st ? 0x6a4424 : lf ? 0x4ab03a : 0x7ad35a, a ? (rnd() - .5) * .1 : lf || st ? 0 : (rnd() - .5) * .2);
  }));
  T(124, p => each((x, y) => {
    if (y >= 14) { p(x, y, 0x5fb83f, (rnd() - .5) * .2); return; }
    const bask = y >= 8 && y <= 13 && x >= 2 && x <= 13, weave = bask && ((x + y) % 3 === 0), handle = Math.abs(Math.hypot(x - 7.5, y - 8) - 5) < 0.7 && y < 8, ap = [[5, 6.5], [8.5, 6], [11, 7]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.7);
    p(x, y, ap ? 0xe8322a : weave ? 0x9a6a3c : bask ? 0xc8925a : handle ? 0x9a6a3c : 0xbfe6ff, bask && !weave ? (rnd() - .5) * .1 : 0);
  }));

  // ===== 12/22 저녁: 🥁 캐럴 연주회(125 위) · 🎩 컵 속 구슬(126 위) · 127 두 무대 옆면(빨간 막 + 금 술) — 아틀라스 마지막 칸들 =====
  T(125, p => each((x, y) => {
    const drum = Math.hypot((x - 6.5) * 0.9, y - 9.5) < 4.6, rim = drum && Math.abs(Math.hypot((x - 6.5) * 0.9, y - 9.5) - 4.1) < 0.7, head = Math.hypot((x - 6.5) * 0.9, (y - 9.5) * 1.6) < 3.2;
    const note = (Math.hypot(x - 12.5, y - 5.5) < 1.6) || (x === 14 && y >= 1 && y <= 5) || (y === 1 && x >= 14 && x <= 15);
    p(x, y, note ? 0x1a1008 : head ? 0xfff4dc : rim ? 0xffd23f : drum ? 0xe2453c : 0x2f8a3a, drum && !head ? (rnd() - .5) * .1 : note ? 0 : (rnd() - .5) * .15);
  }));
  T(126, p => each((x, y) => {
    const brim = y >= 10 && y <= 11 && x >= 2 && x <= 13, crown = y >= 3 && y <= 9 && x >= 4 && x <= 11, band = crown && y >= 8, star = Math.abs(x - 13) + Math.abs(y - 2.5) < 2.2;
    p(x, y, star ? 0xffe14d : band ? 0xe2453c : brim || crown ? 0x1a1a2a : 0x6a2a8a, brim || crown ? 0 : (rnd() - .5) * .15);
  }));
  T(127, p => each((x, y) => {
    const fold = x % 4 === 0, tass = y >= 13 && (x % 4 === 2), top = y <= 1;
    p(x, y, top || tass ? 0xffd23f : 0xc0392b, top || tass ? 0 : fold ? -.28 : (rnd() - .5) * .08);
  }));

  // ===== 12/23: 🚂 무늬 기차(128 위) · ⚖ 흔들 저울(129 위) · 130 두 마당 옆면(하늘색 판 + 노란 테) — 9번째 줄 =====
  T(128, p => each((x, y) => {
    const body = x >= 2 && x <= 13 && y >= 5 && y <= 10, win = body && y >= 6 && y <= 8 && (x === 4 || x === 5 || x === 10 || x === 11), wheel = (Math.hypot(x - 4.5, y - 12) < 1.8) || (Math.hypot(x - 11.5, y - 12) < 1.8);
    const chim = x >= 3 && x <= 5 && y >= 2 && y <= 4, puff = Math.hypot(x - 8, y - 1.5) < 1.6 || Math.hypot(x - 11, y - 2) < 1.3;
    p(x, y, wheel ? 0x2a2a3a : win ? 0xbfe6ff : body ? 0xe2453c : chim ? 0x3b2414 : puff ? 0xffffff : 0x3b8fd6, body || wheel || win ? 0 : (rnd() - .5) * .12);
  }));
  T(129, p => each((x, y) => {
    const post = x >= 7 && x <= 8 && y >= 4 && y <= 13, beam = y === 4 && x >= 2 && x <= 13, base = y >= 13 && x >= 4 && x <= 11;
    const panL = y === 8 && x >= 1 && x <= 5, panR = y === 9 && x >= 10 && x <= 14, strL = (x === 2 || x === 4) && y > 4 && y < 8, strR = (x === 11 || x === 13) && y > 4 && y < 9;
    p(x, y, post || beam || base ? 0x8b5a2b : panL || panR ? 0xffd23f : strL || strR ? 0x3b2414 : 0x8fd18a, post || beam || base || panL || panR ? 0 : (rnd() - .5) * .12);
  }));
  T(130, p => each((x, y) => {
    const top = y <= 1 || y >= 14, dot = (x + y * 3) % 7 === 0 && !top;
    p(x, y, top ? 0xffd23f : dot ? 0xffffff : 0x4aa8e8, top || dot ? 0 : (rnd() - .5) * .1);
  }));

  // ===== 12/24: 🃏 카드 마당(131 위) · 🏰 모래성 바닷가(132 위) =====
  T(131, p => each((x, y) => {
    const cA = x >= 1 && x <= 7 && y >= 3 && y <= 13, cB = x >= 8 && x <= 14 && y >= 2 && y <= 12, edgeA = cA && (x === 1 || x === 7 || y === 3 || y === 13), edgeB = cB && (x === 8 || x === 14 || y === 2 || y === 12);
    const q = cA && !edgeA && ((x === 4 && y >= 6 && y <= 10) || (y === 6 && x >= 3 && x <= 5)), heart = cB && Math.hypot(x - 10, y - 6) < 1.6 || cB && Math.hypot(x - 12.4, y - 6) < 1.6 || (cB && y >= 6 && y <= 9 && Math.abs(x - 11.2) < 10 - y);
    p(x, y, edgeA || edgeB ? 0x3b2414 : q ? 0xffffff : heart ? 0xe2453c : cA ? 0x3f7bd6 : cB ? 0xfffaf0 : 0x8fd18a, edgeA || edgeB || q || heart || cA || cB ? 0 : (rnd() - .5) * .12);
  }));
  T(132, p => each((x, y) => {
    const sea = y <= 3, wave = y === 4 && (x % 4 < 2), tower = (x >= 3 && x <= 5 && y >= 6 && y <= 12) || (x >= 10 && x <= 12 && y >= 6 && y <= 12), wall = x >= 5 && x <= 10 && y >= 9 && y <= 12, cren = (x === 3 || x === 5 || x === 10 || x === 12) && y === 5, flagc = x >= 7 && x <= 9 && y >= 4 && y <= 5, pole = x === 7 && y >= 6 && y <= 8;
    p(x, y, sea ? 0x4fb3ff : wave ? 0xffffff : flagc ? 0xff5a7a : pole ? 0x3b2414 : tower || wall || cren ? 0xd9b46a : 0xf2dc9b, sea || wave || flagc || pole ? 0 : (rnd() - .5) * .14);
  }));

  // ===== 12/24 저녁: 🔍 다른 곳 찾기(133 위) · 🧊 얼음땡(134 위) · 🔮 구슬 길(135 위) =====
  T(133, p => each((x, y) => {
    const hA = x >= 1 && x <= 6 && y >= 7 && y <= 12, hB = x >= 9 && x <= 14 && y >= 7 && y <= 12, rA = y >= 4 && y <= 6 && Math.abs(x - 3.5) <= y - 3, rB = y >= 4 && y <= 6 && Math.abs(x - 11.5) <= y - 3;
    const winA = x >= 2 && x <= 3 && y >= 8 && y <= 9, winB = x >= 10 && x <= 11 && y >= 8 && y <= 9, door = (x === 5 || x === 13) && y >= 10 && y <= 12, ring = Math.abs(Math.hypot(x - 10.5, y - 8.5) - 2.2) < 0.6;
    p(x, y, ring ? 0xffd23f : winA ? 0x8fd3ff : winB ? 0xffd23f : door ? 0x9b5a2b : rA || rB ? 0xd9534f : hA || hB ? 0xf6e7c8 : 0x8fd18a, ring || winA || winB || door || rA || rB || hA || hB ? 0 : (rnd() - .5) * .12);
  }));
  T(134, p => each((x, y) => {
    const ice = x >= 2 && x <= 7 && y >= 3 && y <= 13, shine = ice && (x - y === -3 || x - y === -2), gol = x >= 9 && x <= 14 && y >= 5 && y <= 13, face = gol && y === 8 && (x === 10 || x === 13), mouth = gol && y === 10 && x >= 11 && x <= 12;
    p(x, y, shine ? 0xffffff : ice ? 0xbfe9ff : face || mouth ? 0x3b2c20 : gol ? 0xcfeaff : 0x5aa0e0, shine || ice || face || mouth || gol ? 0 : (rnd() - .5) * .1);
  }));
  T(135, p => each((x, y) => {
    const tower = x >= 2 && x <= 4 && y >= 6 && y <= 14, ball = Math.hypot(x - 3, y - 3.5) < 2.2, step = (x >= 5 && x <= 7 && y === 9) || (x >= 7 && x <= 9 && y === 11) || (x >= 9 && x <= 11 && y === 13), cup = x >= 12 && x <= 14 && y >= 12 && y <= 14 && !(x === 13 && y === 12), dot = y === 7 && x % 2 === 0 && x >= 6;
    p(x, y, ball ? 0x9b59d6 : tower ? 0x8a8a8f : step ? 0xc8a165 : cup ? 0xffd23f : dot ? 0xffffff : 0x7bc96f, ball || tower || step || cup || dot ? 0 : (rnd() - .5) * .12);
  }));

  // ===== 12/25: 🕹 인형뽑기(136 위) · 🚀 로켓 발사대(137 위) =====
  T(136, p => each((x, y) => {
    const fr = (x === 2 || x === 13) && y >= 3 && y <= 14 || (y === 3 || y === 14) && x >= 2 && x <= 13, top = y >= 1 && y <= 2 && x >= 2 && x <= 13, rope = x === 8 && y >= 3 && y <= 6, claw = (y === 7 && x >= 6 && x <= 10) || (y === 8 && (x === 6 || x === 10)), bear = Math.hypot(x - 8, y - 11) < 2.2, ear = Math.hypot(x - 6.3, y - 9) < 0.9 || Math.hypot(x - 9.7, y - 9) < 0.9;
    p(x, y, fr ? 0xe2453c : top ? 0xffd23f : rope ? 0x555555 : claw ? 0xffd23f : bear || ear ? 0xa8703f : x > 2 && x < 13 && y > 3 && y < 14 ? 0xcfefff : 0xff8fb5, fr || top || rope || claw || bear || ear ? 0 : (rnd() - .5) * .1);
  }));
  T(137, p => each((x, y) => {
    const body = x >= 6 && x <= 9 && y >= 4 && y <= 11, nose = y >= 1 && y <= 3 && Math.abs(x - 7.5) <= y - 0.5, fin = (y >= 9 && y <= 12) && (x === 4 || x === 5 || x === 10 || x === 11) && (y - 9 >= Math.abs(x - 7.5) - 3.5), win = Math.hypot(x - 7.5, y - 6.5) < 1.3, fire = y >= 12 && y <= 14 && x >= 6 && x <= 9, moon = Math.hypot(x - 13, y - 2.5) < 1.8;
    p(x, y, win ? 0x8fd3ff : nose ? 0xe2453c : fin ? 0xe2453c : body ? 0xf4f0e6 : fire ? ((x + y) % 2 ? 0xffa53b : 0xffe14d) : moon ? 0xfff3b0 : 0x1d2b53, win || nose || fin || body || fire || moon ? 0 : (rnd() < 0.05 ? 0.9 : 0));
  }));

  // 출렁이는 물결: 물 무늬(18번)를 8장 미리 그려 두고 번갈아 보여줘요 (끊김 없이 이어지는 무늬)
  const WF = [];
  for (let f = 0; f < 8; f++) {
    const im = g.createImageData(16, 16), ph = f / 8 * Math.PI * 2;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const a = Math.sin((x + y) * Math.PI / 8 + ph), b = Math.sin((2 * x - y) * Math.PI / 8 - ph * 2), w = a + b * 0.6;
      let r = 0x3a, gg = 0x7b, bb = 0xd5, k = 1 + w * 0.07;
      if (w > 1.25) k = 1.38; else if (w > 0.95) k = 1.2; else if (w < -1.1) k = 0.86;
      const o = (y * 16 + x) * 4;
      im.data[o] = cl(r * k); im.data[o + 1] = cl(gg * k); im.data[o + 2] = cl(bb * k + (w > 1.25 ? 20 : 0)); im.data[o + 3] = 255;
    }
    WF.push(im);
  }
  let wf = -1;
  G.waterTick = function (time) {
    const f = ((Math.floor(time * 6) % 8) + 8) % 8 || 0; // 시작 직후 시간이 살짝 음수일 때도 안전하게
    if (f === wf) return; wf = f;
    g.putImageData(WF[f], (18 % 16) * 16, 16); tex.needsUpdate = true;
  };
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  G.atlas = tex;
  G.atlasURL = cv.toDataURL();
  // 무늬 한 칸의 평균 색 (블록 부술 때 나오는 조각 색)
  const tc = {};
  G.tileColor = function (i) {
    if (tc[i] !== undefined) return tc[i];
    const d = g.getImageData((i % 16) * 16, Math.floor(i / 16) * 16, 16, 16).data; let r = 0, gg = 0, b = 0;
    for (let k = 0; k < d.length; k += 4) { r += d[k]; gg += d[k + 1]; b += d[k + 2]; }
    const n = d.length / 4;
    return (tc[i] = (Math.round(r / n) << 16) | (Math.round(gg / n) << 8) | Math.round(b / n));
  };
})(window.G);
