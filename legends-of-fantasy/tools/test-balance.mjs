import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errs = 0;
async function open(save) { const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); await ctx.addInitScript((sv) => { localStorage.setItem('lof-save', JSON.stringify(sv)); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'low', gfxLock: true, v3: 1, gov: false })); }, save); await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); });
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('[err]', e.message); }); await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(1500); return p; }
// (a) 직업별 수치표: 상점에서 살 수 있는 고급 장비(Lv100부터는 전설 무기) 기준
let p = await open({ race: 'human', job: 'warrior', lv: 10, exp: 0, gold: 0, seen: true, q: 4, bal1: 1 });
console.log(await p.evaluate(() => { const L = __lof, B = [1, 5, 10, 20, 35, 50, 70, 90, 120, 150, 180, 210, 240, 270], out = [], CD = { warrior: 0.7, mage: 1, archer: 0.55, assassin: 0.35 };
  for (const lv of [10, 25, 45, 65, 85, 100, 135, 200, 300]) { let b = 0; B.forEach((v, i) => { if (v <= lv) b = i; }); const m = L.mobDef('goblin', 'x', lv, 0), bs = L.mobDef('goblin', 'x', lv, 0, true), row = ['Lv' + lv + ' 몬스터 체력 ' + m.hp + ' 공격 ' + m.atk + ' | 레벨업 ' + Math.round(L.expNeed(lv) / m.exp) + '마리'];
    for (const j of ['warrior', 'mage', 'archer', 'assassin']) { const c = { race: 'human', job: j, lv, adv: lv >= 100 ? 2 : lv >= 50 ? 1 : 0, br: 'a', eq: { w: lv >= 100 ? 'w:' + j + ':L' : 'w:' + j + ':' + b + ':1', a: 'a:' + b + ':1', c: null }, enh: {} }, s = L.calcStats(c), out1 = s.atk * (1 + s.crit), dIn = Math.max(1, m.atk - s.def * 0.5);
      row.push(j + ' 한방 ' + Math.round(s.atk) + ' 초당 ' + Math.round(out1 / CD[j]) + ' · 잡는데 ' + (Math.ceil(m.hp / out1) * CD[j]).toFixed(1) + '초 · ' + Math.round(s.maxHp / dIn) + '대 버팀 · 보스 ' + (bs.hp / out1 * CD[j] / 60).toFixed(1) + '분'); }
    out.push(row.join('\n   ')); }
  return out.join('\n'); }));
// (b) 이야기 임무만 따라가는 진짜 진행 (게임 안 함수로 사냥)
console.log('\n이야기 진행:');
for (let r = 1; r <= (process.env.QUICK ? 0 : 11); r++) {
  await p.evaluate((r) => { const L = __lof; L.loadRegion(r); L.P.inv = 1e9; }, r); await p.waitForTimeout(400);
  const enter = await p.evaluate(() => __lof.C.lv);
  let guard = 0; while (await p.evaluate(() => __lof.QUESTS[__lof.C.q] && __lof.QUESTS[__lof.C.q].t === 'kill') && guard++ < 40) {
    const left = await p.evaluate(() => { const L = __lof; L.P.inv = 1e9; let n = 0; const live = L.mobs.filter(m => !m.dead && !m.boss && !m.flee); for (let i = 0; i < live.length && n < 27; i += 3) { if (L.QUESTS[L.C.q].t !== 'kill') break; L.hurtMob(live[i], 1e15); n++; } return live.length; });
    await p.waitForTimeout(left < 30 ? 9000 : 300);
    while (await p.evaluate(() => document.getElementById('story').classList.contains('on'))) { await p.click('#bStory'); await p.waitForTimeout(100); }
  }
  const atBoss = await p.evaluate(() => __lof.C.lv);
  await p.evaluate(() => { const L = __lof; L.hurtMob(L.mobs.find(m => m.boss), 1e15); }); await p.waitForTimeout(300);
  while (await p.evaluate(() => document.getElementById('story').classList.contains('on'))) { await p.click('#bStory'); await p.waitForTimeout(100); }
  const R = await p.evaluate((r) => ({ lv: __lof.C.lv, q: __lof.C.q, a: __lof.REGIONS[r].mobs[0][2], bl: __lof.REGIONS[r].boss[2], gold: __lof.C.gold }), r);
  console.log(`지역${r} 몬스터 Lv${R.a}~ 보스 Lv${R.bl} | 들어갈 때 Lv${enter} (${enter - R.a}) | 보스 때 Lv${atBoss} (${atBoss - R.bl}) | 끝나고 Lv${R.lv} | 임무 번호 ${R.q} | 골드 ${R.gold}`);
}
await p.context().close();
// (c) 패치 선물
for (const sv of process.env.QUICK ? [] : [{ lv: 36, q: 12 }, { lv: 36, q: 13 }, { lv: 92, q: 26 }, { lv: 7, q: 2 }, { lv: 120, q: 12 }]) { p = await open(Object.assign({ race: 'elf', job: 'mage', exp: 5, gold: 0, seen: true }, sv)); console.log('선물', JSON.stringify(sv), '→ Lv', await p.evaluate(() => __lof.C.lv), await p.evaluate(() => document.getElementById('msg').textContent.replace(/\n/g, ' / '))); await p.reload(); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(800); console.log('   다시 열어도 그대로 Lv', await p.evaluate(() => __lof.C.lv)); await p.context().close(); }
console.log('errors', errs); await b.close();
