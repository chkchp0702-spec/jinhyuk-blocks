// v3.0 확인: 속도 엔진(자동 조절) · 낮과 밤 · 별똥별 · 보석 · 꾸미기 뽑기 · 하늘 용 · 형제 화면 · 연출
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
// 예전(v2.5) 저장 그대로: 보석·꾸미기 칸이 없는 저장
await ctx.addInitScript(() => { if (!localStorage.getItem('lof-save')) localStorage.setItem('lof-save', JSON.stringify({ race: 'elf', job: 'mage', lv: 40, exp: 0, gold: 1000, seen: true, q: 12, tut: 9, bal1: 1, mount: true })); if (!localStorage.getItem('lof-opt')) localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); });
await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); });
const p = await ctx.newPage(); let errs = 0, fails = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); });
const ok = (name, v, extra) => { if (!v) fails++; console.log((v ? '  ✔ ' : '  ✘ ') + name + (extra != null ? ' — ' + JSON.stringify(extra) : '')); };
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(250); } return false; };
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(3000);
await p.evaluate(() => { const L = __lof; L.mobs.forEach(m => { m.d = Object.assign({}, m.d, { atk: 0 }); }); });

console.log('① 예전 저장 → 보석 선물·꾸미기 칸');
let r = await p.evaluate(() => { const C = JSON.parse(localStorage.getItem('lof-save')); return { gem: C.gem, cos: C.cos, drg: C.drg, ride: C.ride }; });
ok('예전 캐릭터 보석 30개', r.gem === 30, r); ok('꾸미기 칸 생김', r.cos && r.cos.own && r.cos.w === '', r.cos);

console.log('② 꾸미기 뽑기');
r = await p.evaluate(() => { const L = __lof; L.cosOpen(); const g0 = JSON.parse(localStorage.getItem('lof-save')).gem; L.cosPull(); L.cosPull(); L.cosPull(); const C = JSON.parse(localStorage.getItem('lof-save')); const before = Object.keys(C.cos.own).length; L.cosPull(); const C2 = JSON.parse(localStorage.getItem('lof-save')); return { g0, gem: C.gem, own: Object.keys(C.cos.own), n: before, gem2: C2.gem, shown: document.getElementById('cos').classList.contains('on'), res: document.getElementById('cosR').textContent }; });
ok('3번 뽑으면 보석이 줄고 꾸미기가 생김', r.own.length >= 1 && r.gem <= 30 - 30 + 12 && r.gem >= 0, r); ok('보석이 모자라면 못 뽑음', r.gem2 === r.gem || r.gem >= 10, { gem: r.gem, gem2: r.gem2 });
r = await p.evaluate(() => { const L = __lof; L.gemGain(300); for (let i = 0; i < 28; i++) L.cosPull(); const C = JSON.parse(localStorage.getItem('lof-save')); const own = Object.keys(C.cos.own); document.querySelector('#cosL .cosi[data-k="' + own[0] + '"]').click(); const C2 = JSON.parse(localStorage.getItem('lof-save')); L.cosClose(); return { own: own.length, w: C.cos.w, a: C.cos.a, t: C.cos.t, gem: C.gem, live: L.COSL.length, paused: document.getElementById('cos').classList.contains('on'), toggled: JSON.stringify(C.cos) !== JSON.stringify(C2.cos) }; });
ok('많이 뽑으면 여러 종류가 모임(겹치면 보석 4개 돌려받음)', r.own >= 8 && r.gem > 0, r); ok('입은 꾸미기가 영웅에 붙음', r.live >= 1 && (r.w || r.a || r.t), r); ok('눌러서 입기/벗기', r.toggled);

console.log('③ 낮과 밤');
await p.evaluate(() => { __lof.P.x = 0; __lof.P.z = 46; __lof.DAY.force = 0.3; }); await waitFor(() => __lof.DAY.n < 0.05);
const day = await p.evaluate(() => ({ hemi: __lof.hemi.intensity, sun: __lof.sun.intensity }));
await p.evaluate(() => { __lof.DAY.force = 0.75; }); ok('밤이 됨', await waitFor(() => __lof.DAY.n > 0.9, 30000));
const night = await p.evaluate(() => ({ hemi: __lof.hemi.intensity, sun: __lof.sun.intensity, star: __lof.STARS.length }));
ok('밤에는 빛이 어두워짐', night.hemi < day.hemi * 0.7 && night.sun < day.sun * 0.6, { day, night });
r = await p.evaluate(() => { const L = __lof, m = L.mobs.find(m => !m.dead && !m.boss && !m.flee && !m.elite && Math.hypot(m.x - L.P.x, m.z - L.P.z) < 60); const C0 = JSON.parse(localStorage.getItem('lof-save')); const e0 = m.d.exp; L.P.x = m.x - 2; L.P.z = m.z; window.__g0 = C0.gold; return { exp: e0, gold: m.d.gold, g0: C0.gold, idx: L.mobs.indexOf(m) }; });
await p.evaluate((i) => { const L = __lof; L.hurtMob(L.mobs[i], 1e9, false); }, r.idx); await p.waitForTimeout(600);
let g1 = await p.evaluate(() => JSON.parse(localStorage.getItem('lof-save')).gold);
ok('밤 사냥 보상 +30%', g1 - r.g0 >= Math.floor(r.gold * 1.25), { base: r.gold, got: g1 - r.g0 });
console.log('④ 별똥별');
await p.evaluate(() => { const L = __lof; L.starDrop(L.P.x + 12, L.P.z); }); await p.waitForTimeout(400);
ok('별이 떨어짐', await waitFor(() => __lof.STARS.some(s => s.land), 25000));
const sf0 = await p.evaluate(() => { const L = __lof, s = L.STARS.find(s => s.land); L.P.x = s.x; L.P.z = s.z; return JSON.parse(localStorage.getItem('lof-save')).st.sf | 0; });
await p.waitForTimeout(1500); ok('가서 주움', (await p.evaluate(() => JSON.parse(localStorage.getItem('lof-save')).st.sf | 0)) > sf0);
await p.evaluate(() => { __lof.DAY.force = 0.3; }); ok('아침이 다시 옴', await waitFor(() => __lof.DAY.n < 0.1, 30000));
r = await p.evaluate(() => ({ hemi: __lof.hemi.intensity })); ok('빛이 돌아옴', Math.abs(r.hemi - day.hemi) < 0.05, r);

console.log('⑤ 하늘 용');
r = await p.evaluate(() => { const L = __lof; L.gemGain(100); L.cosOpen(); const b = document.querySelector('#cosL [data-buy="d"]'); const had = !!b; if (b) b.click(); const C = JSON.parse(localStorage.getItem('lof-save')); return { had, drg: C.drg, ride: C.ride, btn: document.getElementById('bMount').textContent }; });
ok('보석 80개로 하늘 용을 삼', r.had && r.drg === 1 && r.ride === 'd' && r.btn === '🐉', r);
await p.evaluate(() => { const L = __lof; const m = L.mobs.find(m => !m.dead && !m.boss && !m.flee && Math.hypot(m.x, m.z) > 50); window.__m = m; L.P.x = m.x - 5; L.P.z = m.z; L.P.hp = L.P.st.maxHp; m.d = Object.assign({}, m.d, { atk: 50 }); document.getElementById('bMount').click(); }); await p.waitForTimeout(2500);
r = await p.evaluate(() => { const L = __lof; return { fly: L.flying(), y: +L.P.mesh.position.y.toFixed(2), chase: L.mobs.filter(m => m.state === 'chase' && !m.boss).length, hp: L.P.hp, max: L.P.st.maxHp, camFly: +L.FEEL.fly.toFixed(2) }; });
ok('타면 떠오름', r.fly && r.y > 2.5, r); ok('나는 동안 아무도 안 쫓아오고 안 맞음', r.chase === 0 && r.hp === r.max, r);
await p.evaluate(() => { document.getElementById('atk').dispatchEvent(new Event('pointerdown')); __lof.P.riding = false; }); await p.waitForTimeout(1500);
r = await p.evaluate(() => ({ fly: __lof.flying(), y: +__lof.P.mesh.position.y.toFixed(2) })); ok('내리면 땅으로', !r.fly && r.y < 1.6, r);

console.log('⑥ 형제 화면에 꾸미기·하늘 용이 보임');
r = await p.evaluate(() => { const L = __lof, n0 = L.COSL.length; const st = { t: 'st', i: 'peerA', q: 1, n: '형', r: 'human', j: 'warrior', l: 30, g: 0, rg: 0, a: 0, b: 'a', x: L.P.x + 4, z: L.P.z, f: 0, m: 1, D: 0, co: 'w3,a5,t2', fy: 1 }; L.NET.recv(st); return { has: !!L.NET, n0, n1: L.COSL.length, peer: Object.keys(L.PEERS).length }; });
if (r.has) { await p.waitForTimeout(1500); const r2 = await p.evaluate(() => { const o = __lof.PEERS.peerA; return { cos: o && o.cos, mnt: !!(o && o.mnt), y: o && +o.mesh.position.y.toFixed(2) }; }); ok('형제 꾸미기', r.n1 > r.n0 && r2.cos && r2.cos.w === 'w3', r2); ok('형제가 용을 타고 날아다님', r2.mnt && r2.y > 2.5, r2);
  r = await p.evaluate(() => { const L = __lof; L.NET.recv({ t: 'st', i: 'peerB', q: 1, r: 'elf', j: 'mage', l: 5, g: 0, rg: 0, a: 0, b: 'a', x: 3, z: 3, f: 0, co: '<script>,zz,' + 'x'.repeat(40) }); L.NET.recv({ t: 'st', i: 'peerC', q: 1, r: 'elf', j: 'mage', l: 5, g: 0, rg: 0, a: 0, b: 'a', x: 3, z: 3, f: 0, co: 12345 }); const o = L.PEERS.peerB, c = L.PEERS.peerC; return { b: o && o.cos, c: c && c.cos }; }); ok('이상한 꾸미기 글자는 무시', r.b && !r.b.w && !r.b.a && r.c && !r.c.w, r); } else console.log('  (netRecv 없음 — 건너뜀)');

console.log('⑦ 속도 엔진');
r = await p.evaluate(() => { const L = __lof, P = L.PERF, o = L.opt, log = {}; o.gov = true; o.auto = true; o.gfxLock = false; L.perfLv(0); P.hold = 0; P.cap30 = 0; P.upLock = 0;
  for (let i = 0; i < 20 * 6; i++) L.perfTick(1 / 20); log.slow = { k: P.k, rs: P.rs, gfx: o.gfx };      // 느린 폰: 초당 20장
  for (let r = 0; r < 8; r++) { for (let i = 0; i < 60 * 30; i++) L.perfTick(1 / 60); L.perfCalm(); P.hold = 0; } log.fast = { k: P.k, rs: P.rs, gfx: o.gfx };     // 빠른 폰: 초당 60장
  o.gov = false; return log; });
ok('느리면 해상도·양을 내림', r.slow.rs < 0.75 && r.slow.k <= 1, r.slow); ok('빨라지면 다시 올림', r.fast.k === 1 && r.fast.rs === 1, r.fast);
r = await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 46; return 1; }); await p.waitForTimeout(2500);
r = await p.evaluate(() => { const L = __lof; let att = 0, far = 0; L.mobs.forEach(m => { const d = Math.hypot(m.x - L.P.x, m.z - L.P.z); if (m.mesh.parent) att++; if (d > L.PERF.mobFar + 8 && m.mesh.parent && !m.boss) far++; }); return { att, all: L.mobs.length, far }; });
ok('먼 몬스터는 장면에서 빠짐', r.att < r.all && r.far === 0, r);

console.log('⑧ 저장 다시 열기');
await p.reload(); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(3000);
r = await p.evaluate(() => { const C = JSON.parse(localStorage.getItem('lof-save')); return { gem: C.gem, own: Object.keys(C.cos.own).length, drg: C.drg, ride: C.ride, live: __lof.COSL.length, wallet: document.getElementById('gem').textContent }; });
ok('보석·꾸미기·용이 그대로', r.own >= 8 && r.drg === 1 && r.gem >= 0 && /💎/.test(r.wallet), r);
console.log('errors', errs, 'fails', fails); await b.close();
