import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); });
const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof');
await p.click('#bStart'); await p.waitForTimeout(300); await p.click('#raceC button:nth-child(1)'); await p.waitForTimeout(200); await p.click('#jobC button:nth-child(1)'); await p.waitForTimeout(800);
while (await p.evaluate(() => document.getElementById('story').classList.contains('on'))) { await p.click('#bStory'); await p.waitForTimeout(150); }
await p.waitForTimeout(2500); await p.screenshot({ path: 'n1.png' });
const S = () => p.evaluate(() => { const L = __lof, C = L.C; return JSON.stringify({ lv: C.lv, q: C.q, qn: C.qn, tut: C.tut, sk: L.skList.length, avail: L.perkAvail(), pk: C.pk, gt: L.GT && L.GT.t, tip: document.getElementById('tip').textContent, gd: document.getElementById('quest').textContent, perkOn: document.getElementById('perk').classList.contains('on') }); });
console.log('start', await S());
// 화살표 따라 걸어가서 진짜 공격으로 사냥 (자동 조종)
const t0 = Date.now(); let shots = 0, picked = 0;
for (let i = 0; i < 520; i++) {
  const r = await p.evaluate(() => { const L = __lof; if (document.getElementById('perk').classList.contains('on')) { return 'perk'; } const g = L.GT; if (!g) return 'none'; const dx = g.x - L.P.x, dz = g.z - L.P.z, d = Math.hypot(dx, dz); L.cam.yaw = Math.PI; if (d > 2.6) { L.P.x += dx / d * 0.9; L.P.z += dz / d * 0.9; L.P.rot = Math.atan2(dx, dz); } L.attack(); if (Math.random() < 0.08) L.useSkill(0); if (L.teles.length && Math.random() < 0.3) L.dodge(); return 'ok'; });
  if (r === 'perk') { if (!picked) await p.screenshot({ path: 'n_perk.png' }); picked++; await p.click('#perkC button:nth-child(1)'); }
  await p.waitForTimeout(120);
  if (i === 60) await p.screenshot({ path: 'n2.png' });
  const lv = await p.evaluate(() => __lof.C.lv); if (lv >= 10) { console.log('Lv10 도달: 자동 조종 ' + ((Date.now() - t0) / 1000).toFixed(0) + '초 (실제 시간, 헤드리스)'); break; }
}
console.log('after auto-hunt', await S(), 'perk picks', picked); await p.screenshot({ path: 'n3.png' });
// 몬스터 특수 공격이 실제로 나오는지: 잠깐 가만히 서 있기
await p.evaluate(() => { const L = __lof; L.P.inv = 0; const m = L.mobs.find(m => !m.dead && m.kind === 'goblin'); L.P.x = m.x - 8; L.P.z = m.z; L.mobs.forEach(o => { if (Math.hypot(o.x - L.P.x, o.z - L.P.z) < 14) { o.state = 'chase'; o.spT = 0.3; } }); L.P.st.maxHp = L.P.hp = 99999; }); 
let seen = new Set(); for (let i = 0; i < 40; i++) { (await p.evaluate(() => __lof.mobs.filter(m => m.act).map(m => m.kind + ':' + m.act.k))).forEach(x => seen.add(x)); await p.waitForTimeout(150); if (i === 6) await p.screenshot({ path: 'n4.png' }); }
console.log('specials seen', [...seen].join(','), 'bullets', await p.evaluate(() => __lof.bullets.length));
// 알 훔치기
await p.evaluate(() => { const L = __lof, n = L.EGG.nest; L.P.x = n.x - 6; L.P.z = n.z; L.cam.yaw = Math.PI / 2 + Math.PI; L.P.hp = L.P.st.maxHp = 99999; }); await p.waitForTimeout(700); await p.screenshot({ path: 'n5.png' });
await p.evaluate(() => { const L = __lof, n = L.EGG.nest; L.P.x = n.x - 1; L.P.z = n.z; }); await p.waitForTimeout(900);
console.log('egg', await p.evaluate(() => JSON.stringify({ carry: __lof.EGG.carry, awake: __lof.EGG.awake, gt: __lof.GT && __lof.GT.t })));
for (let i = 0; i < 12; i++) { await p.evaluate(() => { const L = __lof, d = Math.hypot(L.P.x, L.P.z); L.P.x -= L.P.x / d * 2.2; L.P.z -= L.P.z / d * 2.2; L.P.rot = Math.atan2(-L.P.x, -L.P.z); L.cam.yaw = L.P.rot + Math.PI; }); await p.waitForTimeout(300); if (i === 4) await p.screenshot({ path: 'n6.png' }); }
await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 20; }); await p.waitForTimeout(800); await p.screenshot({ path: 'n7.png' });
console.log('egg delivered', await p.evaluate(() => JSON.stringify({ carry: __lof.EGG.carry, pets: __lof.C.pets, ps: __lof.C.ps, pet: __lof.C.pet, eg: __lof.C.st.eg, msg: document.getElementById('msg').textContent.replace(/\n/g, ' / ') })));
// 대결
await p.evaluate(() => { const L = __lof; L.ctStart(); L.NET.recv({ i: 'bro', q: 1, t: 'st', r: 'elf', j: 'archer', x: L.P.x + 3, z: L.P.z, f: 0, l: 9, g: 0, a: 0, b: 'a', rg: 0, m: 0, n: '진율', ce: L.CT.end, cs: 4 }); L.P.x = 0; L.P.z = 36; for (let i = 0; i < 6; i++) { const m = L.mobs.find(m => !m.dead && !m.flee); L.hurtMob(m, 1e9); } }); await p.waitForTimeout(900);
console.log('contest', await p.evaluate(() => document.getElementById('ct').textContent)); await p.screenshot({ path: 'n8.png' });
await p.evaluate(() => { __lof.CT.end = Date.now() + 600; }); await p.waitForTimeout(400); await p.evaluate(() => { const L = __lof; L.NET.recv({ i: 'bro', q: 2, t: 'st', r: 'elf', j: 'archer', x: L.P.x + 3, z: L.P.z, f: 0, l: 9, g: 0, a: 0, b: 'a', rg: 0, m: 0, n: '진율', ce: L.CT.end, cs: 4 }); }); await p.waitForTimeout(1500);
console.log('contest end', await p.evaluate(() => document.getElementById('msg').textContent.replace(/\n/g, ' / ')), '|', await p.evaluate(() => document.getElementById('ct').textContent));
console.log('errors', errs); await b.close();
