// v1.4: 언덕·절벽 · 지역 명소 · 스킬 그림 · 표정·동작
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'warrior', lv: 300, adv: 2, br: 'a', exp: 0, gold: 0, seen: true, q: 26, tut: 9, bal1: 1, pot: 5, pk: {} })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'mid', gfxLock: true, v3: 1, gov: false })); setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); });
const p = await ctx.newPage(); let errs = 0, fail = 0, warns = 0; const seen = {}; p.on('pageerror', e => { errs++; if (!seen[e.message]) { seen[e.message] = 1; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); } }); p.on('console', m => { if (m.type() === 'warning' && /landmark|pack|env/.test(m.text())) { warns++; console.log('[warn]', m.text().slice(0, 200)); } });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForFunction('window.__lof.ENV && window.__lof.PACK.b && window.__lof.PACK.d', null, { timeout: 40000 }).catch(() => console.log('packs not loaded')); await p.waitForTimeout(2000);
const ok = (name, v, extra) => { if (!v) fail++; console.log((v ? 'ok  ' : 'FAIL') + ' ' + name + (extra != null ? ' — ' + extra : '')); };
await p.evaluate(() => { __lof.WB.every = 1e12; __lof.WB.slot = Math.floor(Date.now() / 1e12); });
// 지역마다: 자리 계획, 명소 지어짐, 상자·연못·둥지가 언덕 밖, 몬스터가 언덕 밖으로 밀려남, 나는 못 들어감
for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
  if (id) { await p.evaluate((id) => { __lof.loadRegion(id); }, id); await p.waitForTimeout(2600); }
  const r = await p.evaluate(async (id) => { const L = __lof, O = L.OBST[id] || [], S = L.SITES[id] || [], wait = ms => new Promise(q => setTimeout(q, ms));
    const inO = (x, z, pad) => O.some(o => Math.hypot(x - o.x, z - o.z) < o.r - (pad || 0));
    const chestIn = L.chests.filter(c => inO(c.x, c.z)).length, pondIn = L.pondList(id).filter(o => inO(o.x, o.z)).length;
    const mesa = O.find(o => o.mesa); let stuck = 0, pushed = true;
    if (mesa) { const m = L.mobs.find(x => !x.dead && !x.boss && !x.wb); m.x = m.hx = m.tx = mesa.x + 0.5; m.z = m.hz = m.tz = mesa.z; L.P.x = mesa.x + mesa.r + 12; L.P.z = mesa.z; L.P.inv = 999; await wait(700); pushed = Math.hypot(m.x - mesa.x, m.z - mesa.z) >= mesa.r - 0.3;
      stuck = L.solids.some(q => Math.abs(q.x - mesa.x) < 0.01 && Math.abs(q.z - mesa.z) < 0.01 && q.r > mesa.r * 0.9) ? 0 : 1; } // 언덕이 못 지나가는 물건 목록에 들어 있는지
    await wait(300); const mobsIn = L.mobs.filter(x => !x.dead && Math.hypot(x.x - L.P.x, x.z - L.P.z) < 80 && inO(x.x, x.z, 0.6)).length;
    return { sites: S.length, kinds: [...new Set(S.map(s => s.t))].join('·'), mesas: O.filter(o => o.mesa).length, lm: L.LM_DONE[id], chestIn, pondIn, pushed, stuck, mobsIn, tri: L.renderer.info.render.triangles, calls: L.renderer.info.render.calls }; }, id);
  ok('지역 ' + id, r.sites >= 5 && r.mesas >= 3 && r.lm === 1 && r.chestIn === 0 && r.pondIn === 0 && r.pushed && !r.stuck && r.mobsIn === 0, `명소 ${r.sites}(${r.kinds}) 언덕 ${r.mesas} · 그리기 ${r.calls}번 ${Math.round(r.tri / 1000)}천 세모 · 상자${r.chestIn} 연못${r.pondIn} 밀림${r.pushed} 갇힘${r.stuck} 몬스터안${r.mobsIn} lm${r.lm}`);
}
// 시험장·탑·밤 버티기에는 지형을 안 넣음
let r = await p.evaluate(() => [12, 13, 14, 15].map(i => (__lof.obstPlan(i) || []).length).join(','));
ok('시험장·탑·밤 버티기는 그대로', r === '0,0,0,0', r);
// 스킬 그림: 직업마다 모든 스킬을 써 보고 효과가 생겼다 사라지는지
for (const job of ['warrior', 'mage', 'archer', 'assassin']) {
  r = await p.evaluate(async (job) => { const L = __lof, wait = ms => new Promise(q => setTimeout(q, ms)); L.loadRegion(0); await wait(900); L.C.job = job; L.C.lv = 400; L.redress(); L.rebuildSkills(); await wait(300); L.P.x = 0; L.P.z = 40; L.P.inv = 999; let made = 0, n = L.skList.length, adds = 0; const op = L.fx2.push; L.fx2.push = function (o) { if (o && o.m && o.m.isMesh) adds++; return op.apply(this, arguments); }; /* 새로 생긴 효과 그림(타격 섬광 제외)을 직접 셈 — v2.1부터 타격 섬광이 수시로 생겼다 사라져서 개수 비교로는 못 셈 */ for (let i = 0; i < n; i++) { const a0 = adds; L.useSkill(i); await wait(120); made += adds > a0 ? 1 : 0; await wait(250); } L.fx2.push = op; for (let q = 0; q < 40 && L.fx2.length; q++) await wait(300); return { n, made, left: L.fx2.length, face: !!L.P.mesh.userData.face }; }, job);
  ok('스킬 그림 ' + job, r.made >= r.n - 1 && r.left === 0 && r.face, `${r.made}/${r.n} · 남은 효과 ${r.left}`);
}
// 새 동작과 표정
r = await p.evaluate(async () => { const L = __lof, wait = ms => new Promise(q => setTimeout(q, ms)), u = () => L.P.mesh.userData, out = {};
  out.clips = ['hit2', 'jump', 'pick', 'use', 'wave', 'block', 'lie', 'sitf', 'cast', 'spin', 'die2'].filter(n => ['knight', 'mage', 'ranger', 'rogue'].every(k => L.MDL[k] && L.MDL[k].clips[n])).length;
  L.P.hp = 10; L.C.pot = 3; L.usePotion(); out.use = u().curN + '/' + u().faceN; await wait(1200);
  const m = L.mobs.find(x => !x.dead && !x.boss); L.P.inv = 0; L.P.moving = false; L.hurtPlayer(m); out.hurt = u().faceN; L.P.inv = 999; await wait(1200);
  L.emote(0); out.emo = u().curN + '/' + u().faceN; for (let q = 0; q < 40 && u().faceT > 0; q++) await wait(300);
  for (const k in L.skCd) L.skCd[k] = 0; L.useSkill(L.skList.length - 1); out.ult = u().curN; for (let q = 0; q < 40 && u().faceT > 0; q++) await wait(300);
  L.P.hp = Math.round(L.P.st.maxHp * 0.1); await wait(800); out.low = u().faceN; L.P.hp = L.P.st.maxHp; await wait(800); out.back = u().faceN; return out; });
ok('새 동작 11가지가 네 직업 모두에 있음', r.clips === 11, r.clips);
ok('물약 마시기·맞기·감정 표현·필살기 동작과 표정', r.use === 'use/happy' && r.hurt === 'hurt' && r.emo === 'cheer/happy' && (r.ult === 'cast' || r.ult === 'spin') && r.low === 'hurt' && r.back === 'smile', JSON.stringify(r));
console.log('errors', errs, 'warnings', warns, 'fail', fail); await b.close();
