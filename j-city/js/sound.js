// J-City — 소리 (게임 첫 소리!): 단추 딸깍·비밀 벽 · 반짝 광석 · 머리 위 그림 뿅 · 울타리 · 도레미 소리 블록 · 통통 · 낚시 · 딩동 초인종 · 문 · 쓩 승강기 · 성 고치기 망치 · 뚝딱 도장 · 깃발 언덕. 파일 없이 브라우저가 직접 소리를 만들어요
// 메뉴에서 끌 수 있어요 (jc-mute)
(function (G) {
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('jc-mute') === '1'; } catch (e) { }
  function ac() {
    if (muted) return null;
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      try { ctx = new A(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    return ctx;
  }
  // 휴대폰은 처음 화면을 누를 때 소리를 깨워야 해요
  const wake = () => { if (!muted) ac(); };
  addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);

  function tone(freq, t0, dur, type, vol, to) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (t0 || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  // 짧은 잡음(퍽·사각·바스락·쨍): 흰 잡음 한 판을 만들어 두고 거르개만 바꿔 써요 (juice.js 손맛 소리)
  let nbuf = null;
  function noise(dur, type, freq, q, vol, t0, to) {
    const c = ac(); if (!c) return;
    if (!nbuf) { const n = c.sampleRate * 0.4 | 0; nbuf = c.createBuffer(1, n, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (t0 || 0);
    s.buffer = nbuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.1, dur + 0.03);
  }
  // 도레미파솔라시 (4옥타브)
  const NOTE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
  const S = G.Snd = {
    NAMES: ['도', '레', '미', '파', '솔', '라', '시'],
    COLORS: [0xe74c3c, 0xf39c12, 0xf1c40f, 0x2ecc71, 0x3fa7f0, 0x3f5fd6, 0x9b59b6],
    // 실로폰처럼 맑은 소리
    note(i, vol) { const f = NOTE[i] || NOTE[0], v = (vol ?? 1) * 0.32; tone(f, 0, 0.9, 'triangle', v); tone(f * 2, 0, 0.35, 'sine', v * 0.35); tone(f * 3, 0, 0.12, 'sine', v * 0.12); },
    boing() { tone(170, 0, 0.22, 'sine', 0.28, 560); tone(340, 0.02, 0.16, 'triangle', 0.08, 900); },
    splash() {
      const c = ac(); if (!c) return;
      const n = c.sampleRate * 0.25 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8; g.gain.value = 0.5;
      s.connect(f); f.connect(g); g.connect(master); s.start();
    },
    bite() { tone(880, 0, 0.09, 'square', 0.08); tone(1175, 0.11, 0.12, 'square', 0.08); },
    yay() { [0, 2, 4].forEach((k, i) => tone(NOTE[k] * 2, i * 0.09, 0.3, 'triangle', 0.22)); tone(NOTE[0] * 4, 0.27, 0.5, 'triangle', 0.22); },
    // 딩동 초인종: 미~ 도~ (종소리처럼 길게)
    dingdong() { [[NOTE[2] * 2, 0], [NOTE[0] * 2, 0.42]].forEach(([f, t]) => { tone(f, t, 1.1, 'sine', 0.3); tone(f * 2.01, t, 0.5, 'sine', 0.08); tone(f * 3, t, 0.18, 'triangle', 0.05); }); },
    // 문: 열 때 끼익(올라감) · 닫을 때 탁
    door(open) { if (open) { tone(180, 0, 0.18, 'triangle', 0.14, 300); tone(90, 0, 0.1, 'square', 0.05); } else { tone(140, 0, 0.09, 'square', 0.12, 70); tone(70, 0.02, 0.14, 'sine', 0.2); } },
    // 쓩 승강기: 올라가면 높아지는 쓩~, 내려가면 낮아지는 쓩~
    lift(dir) { if (dir > 0) { tone(300, 0, 0.32, 'sine', 0.25, 1100); tone(600, 0.04, 0.26, 'triangle', 0.07, 1800); } else { tone(900, 0, 0.32, 'sine', 0.25, 260); tone(1500, 0.04, 0.24, 'triangle', 0.06, 500); } },
    // 🔨 성 고치기: 뚝딱뚝딱 (나무 두드리는 소리 두 번 + 반짝)
    hammer() { [0, 0.16].forEach(t => { tone(220, t, 0.07, 'square', 0.12, 120); tone(110, t, 0.1, 'sine', 0.22); }); tone(NOTE[4] * 2, 0.34, 0.3, 'triangle', 0.14); tone(NOTE[0] * 4, 0.42, 0.35, 'triangle', 0.1); },
    oops() { tone(330, 0, 0.18, 'triangle', 0.2, 200); },
    // 🏗 뚝딱 도장: 쿵! 하고 뿅뿅 올라가는 소리
    stamp() { tone(120, 0, 0.18, 'sine', 0.35, 60); tone(240, 0, 0.08, 'square', 0.08, 120); [0, 2, 4, 7].forEach((k, i) => tone((NOTE[k % 7] || NOTE[0]) * (k >= 7 ? 4 : 2), 0.12 + i * 0.06, 0.18, 'triangle', 0.14)); },
    // ⛰ 깃발 언덕: 차지하면 빰빠밤↑, 빼앗기면 빰↓
    hill(mine) { if (mine) { [[NOTE[4], 0], [NOTE[4], 0.12], [NOTE[0] * 2, 0.24]].forEach(([f, t]) => tone(f * 2, t, 0.22, 'square', 0.07)); tone(NOTE[0] * 4, 0.24, 0.45, 'triangle', 0.14); } else { tone(NOTE[4] * 2, 0, 0.2, 'square', 0.06); tone(NOTE[2] * 2, 0.16, 0.32, 'square', 0.06); } },
    // 🔘 단추 딸깍 · 🔐 비밀 벽 스르륵(낮은 소리가 내려가요)
    click() { tone(1400, 0, 0.04, 'square', 0.07); tone(700, 0.03, 0.06, 'triangle', 0.1); },
    secret(open) { if (open) { tone(160, 0, 0.5, 'sawtooth', 0.05, 70); tone(320, 0.05, 0.45, 'triangle', 0.08, 140); tone(NOTE[4] * 2, 0.4, 0.3, 'sine', 0.1); } else { tone(90, 0, 0.35, 'sawtooth', 0.05, 150); tone(70, 0.3, 0.12, 'sine', 0.2); } },
    // ⛏ 반짝 광석: 띠링띠링 올라가는 반짝 소리
    gem() { [0, 2, 4, 6].forEach((k, i) => tone(NOTE[k] * 4, i * 0.06, 0.25, 'sine', 0.13)); tone(NOTE[0] * 8, 0.26, 0.4, 'sine', 0.08); },
    // 😀 머리 위 그림 뿅
    pop() { tone(520, 0, 0.12, 'sine', 0.2, 1040); tone(1040, 0.08, 0.1, 'triangle', 0.06); },
    // 🪵 울타리 뚝딱 · 부서질 때 우지끈
    fence(broke) { if (broke) { tone(180, 0, 0.18, 'square', 0.1, 60); tone(90, 0.05, 0.2, 'sine', 0.2, 50); } else { [0, 0.12].forEach(t => { tone(260, t, 0.06, 'square', 0.1, 150); tone(130, t, 0.09, 'sine', 0.2); }); } },
    // 🧮 수수께끼: 맞히면 딩동댕~, 틀리면 부드러운 뿌웅 (무섭지 않게)
    quiz(ok) { if (ok) { [[NOTE[4], 0], [NOTE[2], 0.16], [NOTE[0] * 2, 0.32]].forEach(([f, t]) => tone(f * 2, t, 0.35, 'triangle', 0.2)); } else { tone(330, 0, 0.18, 'sine', 0.12, 260); tone(262, 0.16, 0.25, 'sine', 0.1, 220); } },
    // 🍳 요리: 지글지글 + 뿅
    cook() {
      const c = ac(); if (!c) return;
      const n = c.sampleRate * 0.5 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.08 ? 1 : 0.25) * (1 - i / n);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.25;
      s.connect(f); f.connect(g); g.connect(master); s.start();
      tone(600, 0.45, 0.15, 'sine', 0.18, 1200);
    },
    // ✨ 마법 시작(꼬마는 높게, 빵빵은 낮게)
    magic(k) { const base = [880, 160, 520, 660, 990, 700, 600, 760, 1050, 300, 820, 130][k] || 520; tone(base, 0, 0.35, 'sine', 0.16, base * (k === 1 || k === 11 ? 0.6 : 1.8)); tone(base * 1.5, 0.12, 0.3, 'triangle', 0.08); },
    // 빵빵할 때 걸음마다 쿵
    thud() { tone(90, 0, 0.16, 'sine', 0.22, 55); },
    // ⭐ 칭찬 스티커 착!
    stk() { tone(1200, 0, 0.05, 'square', 0.06); [0, 4, 7].forEach((k, i) => tone(NOTE[k % 7] * (k >= 7 ? 4 : 2), 0.05 + i * 0.07, 0.25, 'triangle', 0.15)); },
    // 🐶 강아지 멍! (재주)
    woof() { tone(520, 0, 0.09, 'square', 0.09, 300); tone(430, 0.13, 0.12, 'square', 0.08, 240); },
    // 💪 줄다리기: 북 둥! · 영차 쭉 / 🎨 물감: 휙 · 철퍽 (12/18)
    drum() { tone(150, 0, 0.22, 'sine', 0.42, 62); tone(300, 0, 0.05, 'triangle', 0.14, 120); },
    heave() { tone(240, 0, 0.16, 'triangle', 0.2, 480); tone(NOTE[4] * 2, 0.07, 0.14, 'triangle', 0.1); },
    whoosh() { tone(700, 0, 0.14, 'sine', 0.07, 260); },
    splat() { tone(210, 0, 0.12, 'sine', 0.24, 70); tone(520, 0.02, 0.09, 'triangle', 0.1, 170); tone(880, 0.07, 0.05, 'sine', 0.05, 420); },
    // 🚒 꼬마 소방대: 땡땡 종 · 물줄기 · 치이익 / 🍉 수박 투석기 (12/18 저녁)
    bell() { [0, 0.22, 0.44].forEach(t => { tone(1180, t, 0.3, 'triangle', 0.16, 1150); tone(2360, t, 0.16, 'sine', 0.05); }); },
    water() { tone(900 + Math.random() * 500, 0, 0.12, 'sine', 0.05, 420); tone(1500 + Math.random() * 600, 0.05, 0.07, 'sine', 0.03, 800); },
    hiss() { for (let i = 0; i < 9; i++) tone(3000 + Math.random() * 2500, i * 0.035, 0.07, 'triangle', 0.04 * (1 - i / 10), 1800); tone(500, 0.1, 0.35, 'sine', 0.1, 1100); },
    fling() { tone(150, 0, 0.12, 'square', 0.08, 90); tone(300, 0.05, 0.7, 'sine', 0.14, 900); },
    // 🫧 골렘 목욕: 뽀득 · 🐥 아기 오리: 삐약 · 🗿 골렘 쿵 (12/19 저녁)
    stroke() { const f = 620 + Math.random() * 380; tone(f, 0, 0.09, 'sine', 0.07, f * 1.5); },
    peep(v) { const k = Math.max(0.15, v ?? 0.7); tone(1900, 0, 0.07, 'sine', 0.13 * k, 2700); tone(2500, 0.08, 0.08, 'sine', 0.1 * k, 1900); },
    stomp() { tone(75, 0, 0.55, 'sine', 0.45, 30); tone(150, 0, 0.18, 'square', 0.1, 55); tone(60, 0.14, 0.5, 'triangle', 0.22, 34); },
    // 🐢 방패 착! · 화살 통! / 🥚 알 똑·쿵·쩍 / 🎳 데굴데굴·와르르 / 🍕 냠 (12/20)
    shield() { [0, 0.07, 0.14].forEach((t, i) => { tone(420 + i * 90, t, 0.1, 'square', 0.07, 300); tone(210, t, 0.12, 'sine', 0.14); }); },
    tink() { const f = 1500 + Math.random() * 500; tone(f, 0, 0.12, 'triangle', 0.13, f * 1.3); tone(f * 2.1, 0, 0.06, 'sine', 0.05); },
    knock(big) { if (big) { tone(130, 0, 0.2, 'sine', 0.42, 70); tone(260, 0, 0.07, 'square', 0.08, 120); } else { tone(760, 0, 0.06, 'triangle', 0.3, 420); tone(380, 0, 0.09, 'sine', 0.2, 240); } },
    crack() { [0, 0.05, 0.11].forEach(t => tone(1800 - t * 5000, t, 0.06, 'square', 0.07, 500)); tone(300, 0.05, 0.14, 'triangle', 0.12, 140); },
    roll(k) { tone(85 + k * 40, 0, 0.12, 'sine', 0.16, 60 + k * 30); },
    pins(n) { for (let i = 0; i < Math.min(5, n); i++) tone(680 + Math.random() * 420, i * 0.045, 0.1, 'triangle', 0.17, 360); },
    munch() { [0, 0.16, 0.32].forEach(t => { tone(240, t, 0.08, 'square', 0.08, 130); tone(900, t, 0.04, 'triangle', 0.06, 500); }); },
    muted: () => muted,
    // 🧱 손맛(juice.js): 재질별 블록 소리 — k: soft(흙·잔디) stone wood glass sand leaf metal toy / a: 'dig' 캐기 · 'place' 놓기 · 'step' 발소리
    blk(k, a) {
      const st = a === 'step', v = st ? 0.22 : a === 'place' ? 0.8 : 1, r = 0.92 + Math.random() * 0.16;
      if (k === 'stone') { noise(0.05, 'bandpass', 2600 * r, 1.2, 0.3 * v); tone(st ? 190 * r : a === 'place' ? 300 * r : 230 * r, 0, 0.07, 'square', 0.09 * v, 110); if (a === 'dig') tone(1250 * r, 0.01, 0.05, 'triangle', 0.07); }
      else if (k === 'wood') { tone((a === 'place' ? 430 : 340) * r, 0, 0.07, 'triangle', 0.28 * v, 190); tone(170 * r, 0, 0.09, 'sine', 0.2 * v, 95); if (!st) noise(0.03, 'bandpass', 1500, 1, 0.12 * v); }
      else if (k === 'glass') { [1, 1.52, 2.27].forEach((m, i) => tone(1750 * r * m, i * 0.012, st ? 0.08 : a === 'dig' ? 0.3 : 0.16, 'sine', (0.12 - i * 0.03) * v)); if (a === 'dig') noise(0.12, 'highpass', 5000, 0.7, 0.14); }
      else if (k === 'sand') { noise(st ? 0.09 : 0.16, 'bandpass', 3400 * r, 0.6, 0.3 * v, 0, 1800); }
      else if (k === 'leaf') { noise(0.07, 'highpass', 4200 * r, 0.7, 0.2 * v); noise(0.09, 'bandpass', 2400 * r, 0.9, 0.16 * v, 0.05); }
      else if (k === 'metal') { tone(720 * r, 0, st ? 0.08 : 0.22, 'square', 0.06 * v); tone(1083 * r, 0, st ? 0.06 : 0.3, 'sine', 0.1 * v); noise(0.03, 'highpass', 3500, 0.7, 0.14 * v); }
      else if (k === 'toy') { tone((a === 'place' ? 620 : 500) * r, 0, 0.09, 'sine', 0.24 * v, a === 'place' ? 930 * r : 300); tone(1240 * r, 0.02, 0.05, 'triangle', 0.06 * v); }
      else { noise(st ? 0.07 : 0.11, 'lowpass', 750 * r, 0.8, 0.5 * v, 0, 280); tone(125 * r, 0, 0.09, 'sine', 0.26 * v, 62); } // soft: 퍽
    },
    hop() { tone(250, 0, 0.11, 'sine', 0.07, 430); },
    land(k) { const v = Math.min(1, Math.max(0.25, k)); tone(105, 0, 0.14, 'sine', 0.3 * v, 52); noise(0.1, 'lowpass', 600, 0.8, 0.3 * v, 0, 220); },
    swish() { noise(0.09, 'bandpass', 900, 0.9, 0.05, 0, 2200); },
    // 💥 대포 펑 · ✋ 하이파이브 짝 · 🔥 모닥불 타닥
    boom() { tone(95, 0, 0.5, 'sawtooth', 0.16, 38); tone(62, 0, 0.55, 'sine', 0.38, 30); tone(820, 0.02, 0.22, 'square', 0.05, 180); },
    clap() { tone(1900, 0, 0.05, 'square', 0.12, 900); tone(1250, 0.012, 0.08, 'triangle', 0.12, 600); [0, 4].forEach((k, i) => tone(NOTE[k] * 4, 0.1 + i * 0.08, 0.22, 'triangle', 0.12)); },
    // 🥁 캐럴 연주회 · 🎄 크리스마스 트리 · ⏰ 시계탑 (12/22 저녁): 방울 소리 음 · 시계 종
    ding(i, vol) { const f = (NOTE[i] || NOTE[0]) * 2, v = (vol ?? 1) * 0.12; tone(f, 0, 0.6, 'sine', v); tone(f * 2.76, 0, 0.25, 'sine', v * 0.4); tone(f * 5.4, 0, 0.1, 'sine', v * 0.2); },
    jingle() { [2, 2, 2, -1, 2, 2, 2, -1, 2, 4, 0, 1, 2].forEach((n, k) => { if (n < 0) return; const f = NOTE[n] * 2; tone(f, k * 0.24, 0.4, 'triangle', 0.13); tone(f * 2.76, k * 0.24, 0.18, 'sine', 0.04); }); },
    chime(n) { for (let k = 0; k < (n || 3); k++) { tone(523.25, k * 0.7, 1.2, 'sine', 0.2, 515); tone(1046.5, k * 0.7, 0.5, 'triangle', 0.06); } },
    // 🚂 무늬 기차 칙칙 · 뿌웅 / ⚖ 저울 쿵 · 🌀 순간이동 문 뿅 / 🎉 집들이 빰빠밤 (12/23)
    chug() { [0, 0.13].forEach(t => tone(2200, t, 0.07, 'triangle', 0.05, 900)); tone(110, 0, 0.12, 'sine', 0.12, 70); },
    toot() { [[0, 0.32], [0.4, 0.55]].forEach(([t, d]) => { tone(587, t, d, 'square', 0.05); tone(740, t, d, 'square', 0.045); tone(880, t, d, 'triangle', 0.04); }); },
    thud() { tone(90, 0, 0.35, 'sine', 0.36, 45); tone(180, 0, 0.1, 'triangle', 0.1, 90); },
    warp() { tone(300, 0, 0.32, 'sine', 0.16, 1500); tone(1500, 0.18, 0.25, 'triangle', 0.08, 700); },
    fanfare() { [[0, 0.16], [2, 0.16], [4, 0.16], [7, 0.5]].forEach(([n, d], i) => { const f = (NOTE[n % 7] || NOTE[0]) * (n >= 7 ? 4 : 2); tone(f, i * 0.17, d, 'square', 0.06); tone(f, i * 0.17, d, 'triangle', 0.12); }); },
    crackle() { const f = 1300 + Math.random() * 900; tone(f, 0, 0.03, 'square', 0.025, f * 0.6); },
    // 🚗 탈것(ride.js): 타기 뿅 · 부릉(자동차) · 찰랑(배) · 바람(글라이더) · 펄럭(용) — 작게
    rideOn() { tone(392, 0, 0.12, 'triangle', 0.14); tone(523.25, 0.09, 0.12, 'triangle', 0.14); tone(783.99, 0.18, 0.28, 'triangle', 0.16); },
    rideOff() { tone(523.25, 0, 0.1, 'triangle', 0.1); tone(392, 0.09, 0.16, 'triangle', 0.1); },
    vroom(fast) { const f = fast ? 120 : 82; tone(f, 0, 0.11, 'sawtooth', 0.035, f * 0.8); tone(f * 2, 0, 0.06, 'square', 0.012); },
    paddle() { tone(520, 0, 0.16, 'sine', 0.045, 260); tone(900, 0.05, 0.1, 'triangle', 0.015, 500); },
    whoosh() { tone(700, 0, 0.3, 'sine', 0.02, 1100); tone(1100, 0.1, 0.28, 'sine', 0.012, 800); },
    flap() { tone(190, 0, 0.14, 'triangle', 0.06, 110); },
    setMuted(m) { muted = !!m; try { localStorage.setItem('jc-mute', muted ? '1' : '0'); } catch (e) { } if (muted && ctx) ctx.suspend().catch(() => { }); else wake(); }
  };
})(window.G);
