import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errs = 0;
async function open(save) { const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); await ctx.addInitScript((sv) => { localStorage.setItem('lof-save', JSON.stringify(sv)); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'high', gfxLock: true, v3: 1, gov: false })); setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); }, save); const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(1800); return p; }
// 형제 도움
let p = await open({ race: 'human', job: 'warrior', lv: 6, exp: 0, gold: 0, seen: true, q: 3, tut: 9, bal1: 1 });
await p.evaluate(() => { const L = __lof; L.loadRegion(L.CAMP); L.campNight(); }); await p.waitForTimeout(2500);
const before = await p.evaluate(() => __lof.mobs.filter(m => !m.dead).length);
await p.evaluate(() => { const L = __lof; const m = L.mobs.find(m => !m.dead); L.NET.recv({ i: 'bro', q: 1, t: 'st', r: 'elf', j: 'warrior', x: m.x - 1.5, z: m.z, f: 1.57, l: 60, g: 1, a: 1, b: 'a', rg: L.CAMP, m: 0, n: '진율' }); L.NET.recv({ i: 'bro', q: 2, t: 'a', x: m.x - 1.5, z: m.z, f: 1.57 }); const m2 = L.mobs.find(x => !x.dead && x !== m); L.NET.recv({ i: 'bro', q: 3, t: 'sk', x: m2.x, z: m2.z, r: 5, c: 0xffffff }); }); await p.waitForTimeout(500);
console.log('peer assist: mobs', before, '→', await p.evaluate(() => __lof.mobs.filter(m => !m.dead).length)); await p.context().close();
// 필살기: 직업마다 Lv.80 / 240 / 400
for (const job of ['warrior', 'mage', 'archer', 'assassin']) for (const lv of [79, 80, 240, 400]) {
  p = await open({ race: 'elf', job, lv, exp: 0, gold: 0, seen: true, q: 26, adv: 2, br: 'a', tut: 9, bal1: 1 });
  const info = await p.evaluate(() => { const L = __lof; L.loadRegion(11); L.P.inv = 1e9; L.P.x = 30; L.P.z = 30; return L.skList.map(s => s.i + s.n + (s.ult ? '(필' + s.ult + ')' : '')).join(' '); }); await p.waitForTimeout(700);
  const n = await p.evaluate(() => __lof.skList.length); let dmg = [];
  for (let k = 0; k < n; k++) { await p.evaluate((k) => { const L = __lof, m = L.mobs.filter(m => !m.dead && !m.boss).sort((a, b) => Math.hypot(a.x - L.P.x, a.z - L.P.z) - Math.hypot(b.x - L.P.x, b.z - L.P.z))[0]; L.P.x = m.x - 3; L.P.z = m.z; L.useSkill(k); }, k); await p.waitForTimeout(260); if (job === 'mage' && lv === 400 && k === n - 1) await p.screenshot({ path: 'u_mage.png' }); if (job === 'warrior' && lv === 240 && k === n - 1) await p.screenshot({ path: 'u_war.png' }); }
  console.log(job, lv, '|', info, '| atk', await p.evaluate(() => Math.round(__lof.P.st.atk)), 'kills', await p.evaluate(() => __lof.C.st.k));
  await p.context().close();
}
// 레벨 업으로 필살기가 열릴 때 알림 + 최고 레벨
p = await open({ race: 'human', job: 'archer', lv: 399, exp: 0, gold: 0, seen: true, q: 26, adv: 2, br: 'a', tut: 9, bal1: 1 });
await p.evaluate(() => { __lof.gainExp(1e12, 0); }); await p.waitForTimeout(3200);
console.log('max', await p.evaluate(() => JSON.stringify({ lv: __lof.C.lv, xp: document.getElementById('xpB').textContent, msg: document.getElementById('msg').textContent.replace(/\n/g, ' / '), sk: __lof.skList.length })));
await p.screenshot({ path: 'u_bar.png' });
console.log('errors', errs); await b.close();
