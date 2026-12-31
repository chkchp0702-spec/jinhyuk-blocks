import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'warrior', lv: 6, exp: 0, gold: 0, seen: true, q: 3, tut: 9, bal1: 1, pk: { atk: 2, hp: 2, zap: 1 } })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'high', gfxLock: true, v3: 1, gov: false })); setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.querySelector('#perkC button'); if (b) b.click(); } }, 150); });
const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForFunction('window.__lof.ENV', null, { timeout: 20000 }).catch(() => 0); await p.waitForTimeout(1500);
// 차원문 화면에 카드가 있는지
await p.evaluate(() => { __lof.P.x = -9.5; __lof.P.z = 9.5; }); await p.waitForTimeout(600); await p.click('#bGate'); await p.waitForTimeout(400); await p.screenshot({ path: 'c0.png' });
await p.evaluate(() => { [...document.querySelectorAll('#gateC button')].find(b => b.textContent.includes('밤 버티기')).click(); }); await p.waitForTimeout(2500);
const S = () => p.evaluate(() => { const L = __lof, c = L.CP; return JSON.stringify({ reg: L.REG, on: c.on, phase: c.phase, night: c.night, wave: c.wave, fire: Math.round(c.fire), wood: c.wood, mobs: L.mobs.filter(m => !m.dead).length, hp: Math.round(L.P.hp), lv: L.C.lv, gt: L.GT && L.GT.t, cp: document.getElementById('cpT').textContent, nt: L.C.st.nt, hemi: +L.hemi.intensity.toFixed(2) }); });
console.log('enter', await S()); await p.evaluate(() => { __lof.cam.yaw = 0.4; __lof.cam.pitch = 0.4; __lof.cam.dist = 16; }); await p.waitForTimeout(500); await p.screenshot({ path: 'c1.png' });
const auto = async (n, shotAt, name) => { for (let i = 0; i < n; i++) { await p.evaluate(() => { const L = __lof, g = L.GT; if (!g || L.P.dead) return; const dx = g.x - L.P.x, dz = g.z - L.P.z, d = Math.hypot(dx, dz); if (d > 2.8) { L.P.x += dx / d * 0.85; L.P.z += dz / d * 0.85; L.P.rot = Math.atan2(dx, dz); } L.attack(); if (Math.random() < 0.15) L.useSkill(0); }); await p.waitForTimeout(110); if (i === shotAt) await p.screenshot({ path: name }); } };
await auto(120, 60, 'c2.png'); console.log('day chop', await S());
await p.click('#bCamp'); await p.waitForTimeout(2500); console.log('night start', await S()); await p.screenshot({ path: 'c3.png' });
await auto(150, 70, 'c4.png'); console.log('night fight', await S());
for (let k = 0; k < 6; k++) { await auto(140, 20, 'c5.png'); const s = JSON.parse(await S()); console.log(' …', JSON.stringify(s)); if (!s.on || s.night >= 3) break; if (s.phase === 'day') { await auto(60, 5, 'c6.png'); await p.click('#bCamp').catch(() => 0); } }
// 형제 도움·일으키기
await p.evaluate(() => { const L = __lof; if (L.REG !== L.CAMP) L.loadRegion(L.CAMP); L.campNight(); }); await p.waitForTimeout(2500);
const before = await p.evaluate(() => __lof.mobs.filter(m => !m.dead).length);
await p.evaluate(() => { const L = __lof; const m = L.mobs.find(m => !m.dead); L.NET.recv({ i: 'bro', q: 1, t: 'st', r: 'elf', j: 'warrior', x: m.x - 1.5, z: m.z, f: 1.57, l: 60, g: 1, a: 1, b: 'a', rg: L.CAMP, m: 0, n: '진율' }); for (let k = 0; k < 6; k++) L.NET.recv({ i: 'bro', q: 2 + k, t: 'a', x: m.x - 1.5, z: m.z, f: 1.57 }); }); await p.waitForTimeout(600);
console.log('peer assist: mobs', before, '→', await p.evaluate(() => __lof.mobs.filter(m => !m.dead).length));
await p.evaluate(() => { const L = __lof; L.NET.recv({ i: 'bro', q: 20, t: 'st', r: 'elf', j: 'warrior', x: L.P.x + 2, z: L.P.z, f: 1.57, l: 60, g: 1, a: 1, b: 'a', rg: L.CAMP, m: 0, n: '진율' }); L.P.inv = 0; L.P.hp = 1; L.P.st.def = 0; const m = L.mobs.find(m => !m.dead); m.x = L.P.x + 1; m.z = L.P.z; m.atkCd = 0; m.hate = 9; }); await p.waitForTimeout(2500);
console.log('down', await p.evaluate(() => JSON.stringify({ dead: +__lof.P.dead.toFixed(1), msg: document.getElementById('msg').textContent.replace(/\n/g, ' / '), on: __lof.CP.on })));
await p.evaluate(() => { const L = __lof; L.NET.recv({ i: 'bro', q: 30, t: 'rv', to: L.NET.id }); }); await p.waitForTimeout(600);
console.log('revived', await p.evaluate(() => JSON.stringify({ dead: __lof.P.dead, hp: __lof.P.hp, on: __lof.CP.on, reg: __lof.REG })));
await p.evaluate(() => { __lof.loadRegion(0); }); await p.waitForTimeout(1200); console.log('back', await p.evaluate(() => JSON.stringify({ hemi: __lof.hemi.intensity, sun: __lof.sun.intensity, near: __lof.scene.fog.near })));
console.log('errors', errs); await b.close();
