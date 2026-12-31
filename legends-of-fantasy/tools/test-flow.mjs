// 처음부터 끝까지 흐름 확인: 새 캐릭터 → 사냥 → 스킬(8갈래) → 지역 → 탑 → 친구 → 쓰러짐 → 저장 다시 열기 → 모델/도구 없이도 되는지
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let errs = 0;
async function open(opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  if (opts.save) await ctx.addInitScript((sv) => { if (!sessionStorage.getItem('once')) { sessionStorage.setItem('once', '1'); localStorage.setItem('lof-save', JSON.stringify(sv)); localStorage.setItem('lof-opt', JSON.stringify({ snd: true, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); } }, opts.save);
  await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.querySelector('#perkC button'); if (b) b.click(); } }, 150); });
  const p = await ctx.newPage();
  if (opts.block) await p.route(opts.block, r => r.abort());
  p.on('pageerror', e => { errs++; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof', null, { timeout: 30000 });
  return p;
}
const st = (p) => p.evaluate(() => { const L = __lof, C = L.C; return JSON.stringify({ lv: C && C.lv, q: C && C.q, hero: L.P.mesh && L.P.mesh.userData.glb || 'BLOCK', glb: L.mobs.filter(m => m.mesh.userData.glb).length + '/' + L.mobs.length, bgm: L.BGM.cur, want: L.BGM.want, bad: Object.keys(L.BGM.bad), mdlFail: Object.keys(L.MDL_ST).filter(k => L.MDL_ST[k] === 3) }); });
// 1) 새 캐릭터를 화면에서 직접 고름
let p = await open();
await p.click('#bStart'); await p.waitForTimeout(400);
await p.click('#raceC button:nth-child(4)'); await p.waitForTimeout(300); await p.click('#jobC button:nth-child(3)'); await p.waitForTimeout(1500);
while (await p.evaluate(() => document.getElementById('story').classList.contains('on'))) { await p.click('#bStory'); await p.waitForTimeout(200); }
await p.waitForTimeout(3000); console.log('new char', await st(p));
// 사냥: 진짜 공격으로 몇 마리
await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 34; });
for (let i = 0; i < 40; i++) { await p.evaluate(() => { const L = __lof; let best = null, bd = 1e9; L.mobs.forEach(m => { if (m.dead || m.flee) return; const d = Math.hypot(m.x - L.P.x, m.z - L.P.z); if (d < bd) { bd = d; best = m; } }); if (bd > 8) { L.P.x = best.x - 3; L.P.z = best.z; } L.P.hp = L.P.st.maxHp; L.attack(); }); await p.waitForTimeout(160); }
console.log('after hunt', await st(p));
await p.evaluate(() => { __lof.P.hp = 1; __lof.P.inv = 0; }); await p.waitForTimeout(100);
await p.evaluate(() => { const L = __lof; const m = L.mobs.find(m => !m.dead && !m.flee); L.P.x = m.x - 1; L.P.z = m.z; }); await p.waitForTimeout(6500);
console.log('death+respawn', await p.evaluate(() => JSON.stringify({ dead: __lof.P.dead, cur: __lof.P.mesh.userData.curN, hp: __lof.P.hp, x: __lof.P.x })));
// 친구(가짜 메시지): 나타남·걷기·공격·스킬·감정
await p.evaluate(() => { const L = __lof; ['warrior', 'mage', 'archer', 'assassin'].forEach((j, i) => { L.NET.recv({ i: 'peer' + i, t: 'st', r: ['human', 'elf', 'dwarf', 'beast'][i], j: j, x: L.P.x + 3 + i * 2, z: L.P.z + 3, f: 1, l: 30 + i, g: i, a: i % 3, b: 'a', rg: 0, m: 1, n: '친구' + i }); }); }); await p.waitForTimeout(600);
await p.evaluate(() => { const L = __lof; for (let i = 0; i < 4; i++) { L.NET.recv({ i: 'peer' + i, t: 'a', x: L.P.x + 3, z: L.P.z + 3, f: 2 }); L.NET.recv({ i: 'peer' + i, t: 'sk', x: L.P.x, z: L.P.z, r: 4, c: 0xffffff }); } L.NET.recv({ i: 'peer1', t: 'st', r: 'elf', j: 'mage', x: L.P.x + 5, z: L.P.z + 3, f: 1, l: 31, g: 1, a: 1, b: 'a', rg: 0, m: 0, D: 1, n: '친구1' }); }); await p.waitForTimeout(1200);
console.log('peers', await p.evaluate(() => JSON.stringify(Object.keys(__lof.PEERS).map(k => { const o = __lof.PEERS[k]; return o.job + ':' + (o.mesh.userData.glb || 'BLOCK') + ':' + o.mesh.userData.curN; }))));
await p.screenshot({ path: 'f_peers.png' });
await p.context().close();
// 2) 직업 4개 × 스킬 5개 (최종 직업), 탈것·펫, 탑, 지역 이동
for (const [job, br] of [['warrior', 'a'], ['warrior', 'b'], ['mage', 'a'], ['mage', 'b'], ['archer', 'a'], ['archer', 'b'], ['assassin', 'a'], ['assassin', 'b']]) {
  p = await open({ save: { race: 'elf', job, lv: 300, exp: 0, gold: 99999, seen: true, q: 26, adv: 2, br, pet: 'slime', pets: ['slime', 'wisp', 'dragon'], mount: true } });
  await p.click('#bStart'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 36; L.P.inv = 1e9; });
  const n = await p.evaluate(() => __lof.skList.length);
  for (let k = 0; k < n; k++) { await p.evaluate((k) => { __lof.useSkill(k); }, k); await p.waitForTimeout(350); }
  await p.evaluate(() => { __lof.dodge(); __lof.rage = 100; __lof.awaken(); __lof.emote(1); }); await p.waitForTimeout(500);
  if (br === 'a') { await p.evaluate(() => { __lof.loadRegion(14); __lof.P.inv = 1e9; }); await p.waitForTimeout(1500);
    for (let f = 0; f < 6; f++) { await p.evaluate(() => { const L = __lof; L.mobs.forEach(m => { if (!m.dead) L.hurtMob(m, 1e12); }); }); await p.waitForTimeout(2600); }
    console.log(' tower floor', await p.evaluate(() => __lof.towerF)); await p.evaluate(() => __lof.loadRegion(0)); await p.waitForTimeout(500); }
  console.log(job, br, 'skills', n, await st(p));
  await p.context().close();
}
// 3) 저장 후 다시 열기 + 그래픽 가볍게로 놀기
p = await open({ save: { race: 'dwarf', job: 'mage', lv: 60, exp: 0, gold: 100, seen: true, q: 12, adv: 1, br: 'b' } });
await p.click('#bStart'); await p.waitForTimeout(2500);
await p.evaluate(() => { document.getElementById('bGfx').click(); document.getElementById('bGfx').click(); }); await p.waitForTimeout(800); // mid → low → high
await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 34; L.P.inv = 1e9; for (let i = 0; i < 3; i++) L.attack(); }); await p.waitForTimeout(1500);
console.log('gfx high', await st(p), await p.evaluate(() => __lof.opt.gfx));
await p.reload(); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(2500); console.log('reopen', await st(p));
await p.context().close();
// 4) 3D 도구(gltf.js)를 못 받았을 때 / 모델·음악 파일을 못 받았을 때 → 예전 모습과 예전 소리로 그대로 되는지
for (const [name, pat] of [['no gltf.js', '**/gltf.js*'], ['no models+music', /\/(models|music)\//]]) {
  p = await open({ save: { race: 'human', job: 'assassin', lv: 40, exp: 0, gold: 100, seen: true, q: 8 }, block: pat });
  await p.click('#bStart'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const L = __lof; L.P.x = 0; L.P.z = 34; L.P.inv = 1e9; for (let i = 0; i < 3; i++) L.attack(); L.useSkill(0); L.mobs.slice(0, 5).forEach(m => L.hurtMob(m, 1e9)); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { __lof.loadRegion(3); }); await p.waitForTimeout(1500);
  console.log(name, await st(p)); await p.context().close();
}
console.log('TOTAL ERRORS', errs);
await b.close();
