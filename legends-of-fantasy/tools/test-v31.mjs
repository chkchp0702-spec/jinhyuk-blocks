// v3.1 확인: 화면을 돌릴 때 확대되지 않는지 · 돌리는 중에는 화질이 안 바뀌는지 · 미리 그려 두기 · 화면 크기 지킴이 · 이름 길이 제한 없음
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { if (!localStorage.getItem('lof-save')) localStorage.setItem('lof-save', JSON.stringify({ race: 'elf', job: 'mage', lv: 40, exp: 0, gold: 1000, seen: true, q: 12, tut: 9, bal1: 1, mount: true, name: '옛이름' })); if (!localStorage.getItem('lof-opt')) localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); });
await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); });
const p = await ctx.newPage(); let errs = 0, fails = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); });
const ok = (name, v, extra) => { if (!v) fails++; console.log((v ? '  ✔ ' : '  ✘ ') + name + (extra != null ? ' — ' + JSON.stringify(extra) : '')); };
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(4000);
await p.evaluate(() => { const L = __lof; L.mobs.forEach(m => { m.d = Object.assign({}, m.d, { atk: 0 }); }); });
let r;
console.log('① 시작 자리에서 한 바퀴 돌리기 — 확대되면 안 됨');
r = await p.evaluate(async () => { const L = __lof, c = L.camS; let mn = 99, mx = 0; for (let i = 0; i < 48; i++) { c.yaw += Math.PI * 2 / 48; await new Promise(q => setTimeout(q, 120)); mn = Math.min(mn, c.cd); mx = Math.max(mx, c.cd); } return { mn, mx, dist: c.dist, x: L.P.x, z: L.P.z }; });
ok('카메라 거리 그대로', r.mn > r.dist - 0.05 && r.mx < r.dist + 0.05, r);
console.log('② 언덕을 스칠 때 / 언덕 속으로 들어갈 때');
r = await p.evaluate(async () => { const L = __lof, c = L.camS, P = L.P, o = L.OBST[0].filter(m => m.mesa)[0]; const ang = Math.atan2(P.x - o.x, P.z - o.z);
  const put = async (d, yaw) => { const a = Math.atan2(-o.x, -o.z); P.x = o.x + Math.sin(a) * d; P.z = o.z + Math.cos(a) * d; c.yaw = yaw; c.cd = c.dist; c.cin = false; c.tx = null; c.ry = null; await new Promise(q => setTimeout(q, 2500)); return c.cd; };
  const a = Math.atan2(-o.x, -o.z), toward = a + Math.PI;          // 카메라가 언덕 한가운데로 들어가는 방향
  const graze = toward + Math.asin(Math.min(0.99, (o.r + 0.6) / (o.r + 12))); // 언덕 옆을 아슬하게 지나는 방향 (카메라 끝은 언덕 밖)
  const inside = await put(o.r + 2.5, toward), side = await put(o.r + 12, graze + 0.5), away = await put(o.r + 2.5, a);
  return { inside, side, away, dist: c.dist, r: o.r, h: o.h }; });
ok('언덕 속으로 들어가면 당김', r.inside < r.dist - 2, r); ok('옆을 지나갈 때는 그대로', r.side > r.dist - 0.05); ok('반대쪽은 그대로', r.away > r.dist - 0.05);
await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 15; L.camS.tx = null; }); await p.waitForTimeout(800);
console.log('③ 돌리는 각도는 부드럽게 따라감');
r = await p.evaluate(async () => { const c = __lof.camS; const y0 = c.ry; c.yaw += 0.5; await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); const mid = c.ry - y0; await new Promise(q => setTimeout(q, 3000)); return { mid, end: c.ry - y0 }; });
ok('한 번에 튀지 않고 따라옴', r.mid > 0 && r.mid < 0.5 && Math.abs(r.end - 0.5) < 0.01, r);
console.log('④ 속도 엔진: 돌리는 중에는 화질을 안 바꿈');
r = await p.evaluate(() => { const L = __lof, P = L.PERF, o = L.opt, log = {}; o.gov = true; o.auto = true; o.gfxLock = false; L.perfLv(0); L.perfApply(); P.hold = 0; P.cap30 = 0; P.upLock = 0; P.slow = 0;
  const pr0 = L.renderer.getPixelRatio();
  for (let i = 0; i < 40; i++) L.perfTick(1 / 40); log.once = { lv: P.lv };                       // 1초만 느림 → 그대로
  for (let i = 0; i < 70; i++) L.perfTick(1 / 60); P.slow = 0;
  L.look.id = 7;                                                                                   // 돌리는 중
  for (let i = 0; i < 40 * 6; i++) L.perfTick(1 / 40); log.turning = { lv: P.lv, rs: P.rs, same: L.renderer.getPixelRatio() === pr0, pend: P.pend };
  L.look.id = null; P.lookT = 0; L.perfTick(1 / 40); log.after = { changed: L.renderer.getPixelRatio() < pr0, pend: P.pend };
  const lvS = P.lv, rsS = P.rs; for (let i = 0; i < 60 * 40; i++) L.perfTick(1 / 60); log.fast = { lv0: lvS, lv: P.lv, rsSame: P.rs === rsS, k: P.k };   // 빨라져도 놀이 도중에는 선명도를 안 올림
  for (let n = 0; n < 8; n++) { L.perfCalm(); P.hold = 0; for (let i = 0; i < 60 * 30; i++) L.perfTick(1 / 60); } log.calm = { lv: P.lv, rs: P.rs, k: P.k };
  o.gov = false; L.perfLv(0); L.perfApply(); return log; });
ok('한 번 느린 것은 넘어감', r.once.lv === 0, r.once); ok('돌리는 중: 화면 해상도 그대로', r.turning.same && r.turning.lv > 0 && r.turning.pend === 1, r.turning); ok('손을 떼면 반영', r.after.changed && !r.after.pend, r.after);
ok('놀이 도중에는 선명도 안 올림(양만)', r.fast.rsSame && r.fast.lv <= r.fast.lv0, r.fast); ok('지역을 옮기면 끝까지 회복', r.calm.lv === 0 && r.calm.rs === 1 && r.calm.k === 1, r.calm);
console.log('⑤ 미리 그려 두기');
r = await p.evaluate(async () => { const L = __lof; L.warmStart(); for (let i = 0; i < 100 && L.WARM.n > 0; i++) await new Promise(q => setTimeout(q, 250)); return { n: L.WARM.n, q: L.WARM.q.length, rt: !!L.WARM.rt }; });
ok('세 방향을 그리고 끝남', r.n === 0 && r.rt, r);
r = await p.evaluate(async () => { const L = __lof; L.warmStart(); L.look.id = 3; await new Promise(q => setTimeout(q, 1500)); const n1 = L.WARM.n; L.look.id = null; for (let i = 0; i < 100 && L.WARM.n > 0; i++) await new Promise(q => setTimeout(q, 250)); return { n1, n2: L.WARM.n }; });
ok('돌리는 중에는 쉼', r.n1 === 3 && r.n2 === 0, r);
console.log('⑥ 화면 크기 지킴이 (폰을 돌렸을 때)');
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500);
r = await p.evaluate(() => { const c = document.getElementById('c'), pr = __lof.renderer.getPixelRatio(); return { w: c.width, h: c.height, ew: Math.floor(innerWidth * pr), eh: Math.floor(innerHeight * pr), asp: __lof.camera.aspect }; });
ok('세로: 그림 크기 = 화면 크기', Math.abs(r.w - r.ew) <= 1 && Math.abs(r.h - r.eh) <= 1 && Math.abs(r.asp - 390 / 844) < 0.01, r);
r = await p.evaluate(async () => { const c = document.getElementById('c'); __lof.renderer.setSize(200, 100, false); await new Promise(q => setTimeout(q, 1200)); const pr = __lof.renderer.getPixelRatio(); return { w: c.width, ew: Math.floor(innerWidth * pr) }; });
ok('크기가 어긋나면 스스로 고침', Math.abs(r.w - r.ew) <= 1, r);
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1200);
console.log('⑦ 이름 길이 제한 없음');
const LONG = '진혁이는세상에서제일멋진전설의용사이고마왕도이기는대마법사'.repeat(3);
p.once('dialog', d => d.accept(LONG)); await p.evaluate(() => { document.getElementById('bName').click(); }); await p.waitForTimeout(500);
r = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lof-save')); const w = document.getElementById('who'), tl = document.getElementById('tl'); return { len: Array.from(s.name).length, who: w.textContent.length, fit: w.getBoundingClientRect().right <= tl.getBoundingClientRect().right + 1 }; });
ok('긴 이름이 그대로 저장됨', r.len === Array.from(LONG).length, r); ok('글자판 밖으로 안 넘침', r.fit);
r = await p.evaluate(async (LONG) => { const L = __lof, out = {}; const mk = (i, n) => L.NETX.recv({ i, q: Math.random(), t: 'st', n, r: 'human', j: 'warrior', l: 5, g: 0, rg: 0, a: 0, b: 'a', x: 2, z: 17, f: 0, m: 0 });
  mk('peerA', LONG); mk('peerB', '짧은'); mk('peerC', LONG.repeat(20)); await new Promise(q => setTimeout(q, 300));
  const P = L.PEERS; out.a = { nm: Array.from(P.peerA.name).length, sx: +P.peerA.tag.scale.x.toFixed(2), w: P.peerA.tag.material.map.image.width }; out.b = { sx: +P.peerB.tag.scale.x.toFixed(2), w: P.peerB.tag.material.map.image.width }; out.c = { nm: Array.from(P.peerC.name).length, w: P.peerC.tag.material.map.image.width };
  L.NETX.recv({ i: 'peerA', q: Math.random(), t: 'st', r: 'human', j: 'warrior', l: 5, g: 0, rg: 0, a: 0, b: 'a', x: 2, z: 17, f: 0, m: 0 }); out.keep = P.peerA.name === LONG; return out; }, LONG).catch(e => ({ err: String(e) }));
ok('친구의 긴 이름도 그대로 받음', r.a && r.a.nm === Array.from(LONG).length, r); ok('이름표가 옆으로 늘어남', r.a && r.a.w > 256 && r.a.sx > r.b.sx && r.b.w === 256); ok('아주 긴 이름도 오류 없음', r.c && r.c.w <= 1024 && r.c.nm > 1000); ok('이름 없는 메시지는 예전 이름 유지', r.keep === true);
await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/v31-name.png' });
await p.reload(); await p.waitForFunction('window.__lof'); r = await p.evaluate(() => Array.from(JSON.parse(localStorage.getItem('lof-save')).name).length); ok('다시 열어도 긴 이름 그대로', r === Array.from(LONG).length, r);
console.log(errs || fails ? `\n✘ 오류 ${errs}개 · 실패 ${fails}개` : '\n✔ 모두 통과 (오류 0개)'); await b.close(); process.exit(errs || fails ? 1 : 0);
