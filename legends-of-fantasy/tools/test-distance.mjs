import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'mage', lv: 12, exp: 0, gold: 0, seen: true, q: 6 })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); });
await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.querySelector('#perkC button'); if (b) b.click(); } }, 150); });
  const p = await ctx.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('[err]', e.message); });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(2500);
for (const reg of [0, 1, 3]) {
  if (reg) { await p.evaluate(r => __lof.loadRegion(r), reg); await p.waitForTimeout(2500); }
  // 몬스터를 제자리에 세워 두고(속도 0) 떨어진 곳에 서 있기 → 안 맞아야 함
  const far = await p.evaluate(() => { const L = __lof; L.mobs.forEach(m => { m.d = Object.assign({}, m.d, { spd: 0 }); }); const m = L.mobs.find(m => !m.dead && !m.flee && !m.boss && Math.hypot(m.x, m.z) > 40); window.__m = m; L.P.x = m.x - 6; L.P.z = m.z; L.P.hp = L.P.st.maxHp; L.P.lastHurt = 0; return m.d.name; });
  await p.waitForTimeout(5000);
  const r1 = await p.evaluate(() => { const L = __lof, n = L.mobs.filter(m => m.state === 'chase').length; return { hp: L.P.hp, max: L.P.st.maxHp, chasing: n, d: +Math.hypot(window.__m.x - L.P.x, window.__m.z - L.P.z).toFixed(1) }; });
  await p.evaluate(() => { const L = __lof, m = window.__m; L.P.x = m.x - 1.8; L.P.z = m.z; }); await p.waitForTimeout(3500);
  const r2 = await p.evaluate(() => ({ hp: __lof.P.hp }));
  console.log('region', reg, far, '| 6칸 떨어져 5초:', JSON.stringify(r1), '| 바로 앞 3.5초:', JSON.stringify(r2));
}
console.log('errors', errs); await b.close();
