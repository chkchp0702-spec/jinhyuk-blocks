import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'warrior', lv: 60, exp: 0, gold: 0, seen: true, q: 10, tut: 9, bal1: 1, pet: 'slime', pets: ['slime'], pk: { atk: 5, hp: 5, spd: 4, crit: 5, leech: 3, zap: 5, fire: 5, gold: 5, exp: 5, cd: 4, thorn: 3, roll: 3, pet: 5, dbl: 4, bogus: 9 } })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); });
const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(2000);
console.log('perks kept', await p.evaluate(() => JSON.stringify(__lof.C.pk)), 'avail', await p.evaluate(() => __lof.perkAvail()), 'stats', await p.evaluate(() => JSON.stringify(__lof.P.st)));
const seen = new Set(); let hpMin = 1e9;
for (const reg of [0, 2, 3]) {
  await p.evaluate((r) => { const L = __lof; if (r) L.loadRegion(r); L.P.inv = 0; }, reg); await p.waitForTimeout(1500);
  for (const kind of ['slime', 'wolf', 'goblin', 'golem', 'wisp']) {
    const ok = await p.evaluate((kind) => { const L = __lof, m = L.mobs.find(m => !m.dead && !m.boss && !m.flee && m.kind === kind && Math.hypot(m.x, m.z) > 30); if (!m) return false; const dist = kind === 'golem' ? 4 : 7; L.P.x = m.x - dist; L.P.z = m.z; L.P.hp = L.P.st.maxHp; m.state = 'chase'; m.spT = 0.1; m.d = Object.assign({}, m.d, { hp: 1e12 }); m.hp = 1e12; window.__m = m; return true; }, kind);
    if (!ok) continue;
    for (let i = 0; i < 22; i++) { const a = await p.evaluate(() => { const m = window.__m, L = __lof; L.P.x = Math.max(m.x - 9, Math.min(L.P.x, m.x + 9)); return (m.act ? m.kind + ':' + m.act.k : '') + '|' + L.P.hp + '|' + L.teles.length + '|' + L.bullets.length; }); const q = a.split('|'); if (q[0]) seen.add(q[0]); hpMin = Math.min(hpMin, +q[1]); await p.waitForTimeout(140); if (reg === 3 && kind === 'golem' && i === 5) await p.screenshot({ path: 's_golem.png' }); if (reg === 0 && kind === 'slime' && i === 4) await p.screenshot({ path: 's_slime.png' }); }
  }
}
console.log('specials seen:', [...seen].join(', '));
await p.evaluate(() => { const L = __lof; L.loadRegion(1); L.P.hp = L.P.st.maxHp = 1e7; L.P.x = 40; L.P.z = 30; }); await p.waitForTimeout(600);
for (let i = 0; i < 50; i++) { await p.evaluate(() => { __lof.attack(); if (Math.random() < 0.2) __lof.useSkill(Math.floor(Math.random() * 4)); if (Math.random() < 0.1) __lof.dodge(); }); await p.waitForTimeout(150); }
console.log('crowd fight ok, kills', await p.evaluate(() => __lof.C.st.k), 'errors', errs);
await b.close();
