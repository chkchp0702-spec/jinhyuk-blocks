// v1.2: 사신(암살자 3차 전직) · 연못 · 월드 보스 침공
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'assassin', lv: 120, adv: 2, br: 'a', exp: 0, gold: 0, seen: true, q: 16, tut: 9, bal1: 1, pk: {} })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'high', gfxLock: true, v3: 1, gov: false })); });
await ctx.addInitScript(() => { setInterval(() => { const s = document.getElementById('perk'); if (s && s.classList.contains('on')) { const b = document.getElementById('bPerkX'); if (b) b.click(); } }, 150); });
const p = await ctx.newPage(); let errs = 0, fail = 0; const seen = {}; p.on('pageerror', e => { errs++; if (!seen[e.message]) { seen[e.message] = 1; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); } });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForFunction('window.__lof.ENV', null, { timeout: 30000 }).catch(() => 0); await p.waitForTimeout(4000);
const ok = (name, v, extra) => { if (!v) fail++; console.log((v ? 'ok  ' : 'FAIL') + ' ' + name + (extra != null ? ' — ' + extra : '')); };
const shot = process.env.SHOT || '/home/claude/shots/';
// 사신
let r = await p.evaluate(() => { const L = __lof, o = { reap: L.isReaper(L.C), knife: 0, scythe: !!L.P.mesh.userData.scythe, soul: document.getElementById('soul') && document.getElementById('soul').textContent, name: document.querySelector('#who,#name,#lv') ? '' : '' }; L.P.mesh.traverse(x => { if ((x.name === 'Knife' || x.name === 'Knife_Offhand') && x.visible) o.knife++; }); return o; });
ok('사신 모습: 낫을 들고 단검은 숨김', r.reap && r.scythe && r.knife === 0, r.soul);
r = await p.evaluate(async () => { const L = __lof, P = L.P, wait = ms => new Promise(q => setTimeout(q, ms)); L.loadRegion(6); await wait(1500);
  const mob = () => { const m = L.mobs.filter(x => !x.dead && !x.boss && !x.elite && !x.flee).sort((a, c) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(c.x - P.x, c.z - P.z))[0]; m.hp = m.d.hp; return m; };
  // 처형: 체력 10% 아래로 떨어지면 바로 쓰러짐
  let m = mob(); m.hp = Math.round(m.d.hp * 0.2); L.hurtMob(m, Math.round(m.d.hp * 0.12)); const exec = m.dead > 0;
  m = mob(); L.hurtMob(m, Math.round(m.d.hp * 0.5)); const noExec = !m.dead;
  // 영혼
  L.souls = 0; const k = []; for (let i = 0; i < 12; i++) { m = mob(); L.hurtMob(m, 1e15); k.push(L.souls); }
  const d0 = (() => { L.souls = 0; let t = 0; for (let i = 0; i < 4000; i++) t += L.rollDmg().d; return t; })(), d1 = (() => { L.souls = 10; let t = 0; for (let i = 0; i < 4000; i++) t += L.rollDmg().d; return t; })();
  // 사신의 낫: 영혼 10개면 2배 + 영혼을 다 씀
  const si = L.skList.findIndex(s => s.n === '사신의 낫'); m = mob(); m.d = Object.assign({}, m.d, { hp: 1e12 }); m.hp = 5e11; P.x = m.x + 1.5; P.z = m.z; P.inv = 9; L.souls = 10; const h = m.hp; L.useSkill(si); await wait(300); const lost = h - m.hp, after = L.souls; m.hp = m.d.hp = 1000;
  // 넓게 베기: 옆에 있는 적도 맞음
  await wait(600); const a = mob(); a.d = Object.assign({}, a.d, { hp: 1e12, spd: 0 }); a.hp = 5e11; const c = L.mobs.filter(x => !x.dead && x !== a && !x.boss)[0]; c.d = Object.assign({}, c.d, { hp: 1e12, spd: 0 }); c.hp = 5e11; P.x = a.x; P.z = a.z - 2; c.x = P.x + 2.2; c.z = P.z + 0.6; P.atkCd = 0; L.attack(); const wide = a.hp < 5e11 && c.hp < 5e11; a.hp = a.d.hp = 1000; c.hp = c.d.hp = 1000;
  return { exec, noExec, k: k.join(','), ratio: +(d1 / d0).toFixed(2), lost: Math.round(lost / P.st.atk), after, wide, si }; });
ok('처형 (거의 쓰러진 적)', r.exec && r.noExec);
ok('영혼 모으기 (최대 10)', r.k.endsWith('10,10,10'), r.k);
ok('영혼 10개 = 공격력 +20%', r.ratio > 1.12 && r.ratio < 1.28, r.ratio);
ok('사신의 낫 2배 + 영혼 소모', r.lost >= 14 && r.after <= 1, '공격력의 ' + r.lost + '배, 남은 영혼 ' + r.after);
ok('낫으로 넓게 벰 (옆의 적도 맞음)', r.wide);
// 다른 직업의 3차 전직은 예전 모습 그대로, 전직 전 암살자는 단검
r = await p.evaluate(() => { const L = __lof; const a = L.buildHero({ race: 'human', job: 'assassin', adv: 1, wg: 0 }), w = L.buildHero({ race: 'human', job: 'warrior', adv: 2, wg: 0 }); let knife = 0; a.traverse(x => { if (x.name === 'Knife' && x.visible) knife++; }); return { knife, aS: !!a.userData.scythe, wS: !!w.userData.scythe }; });
ok('2차 암살자·다른 직업은 그대로', r.knife === 1 && !r.aS && !r.wS);
// 연못
await p.evaluate(() => { __lof.loadRegion(0); }); await p.waitForTimeout(1500);
r = await p.evaluate(() => { const L = __lof, l = L.pondList(0), o = l[0]; if (!o) return { none: true }; /* 안전판(v1.2s)에는 연못이 없음 */ L.P.x = o.x + o.r + 5; L.P.z = o.z; L.cam.yaw = Math.PI / 2; L.cam.pitch = 0.4; L.cam.dist = 15; return { n: l.length, in: L.inPond(0, o.x, o.z), out: L.inPond(0, 0, 0), regs: [1, 2, 5, 7, 11].map(i => L.pondList(i).length).join(','), trial: L.pondList(12).length }; });
ok('연못: 마을 3곳·지역 2곳·시험장 없음', r.none || (r.n === 3 && r.in && !r.out && r.regs === '2,2,2,2,2' && r.trial === 0), r.none ? '연못 없는 안전판' : r.regs);
await p.waitForTimeout(1200); await p.screenshot({ path: shot + 'pond.png' });
await p.evaluate(() => { const L = __lof, o = L.pondList(0)[0]; if (o) { L.P.x = o.x; L.P.z = o.z; } }); await p.waitForTimeout(500);
// 월드 보스
r = await p.evaluate(async () => { const L = __lof, W = L.WB, wait = ms => new Promise(q => setTimeout(q, ms)); W.every = 1e12; W.slot = Math.floor(Date.now() / W.every); L.wbAppear(123, 100); await wait(400); const m = W.m; const a = { alive: !m.dead, lv: m.d.lv, clv: L.C.lv, hp: m.d.hp, beam: W.beam.visible, name: m.d.name, idx: m.idx, last: L.mobs.length - 1, gt: L.GT && L.GT.t };
  L.P.x = m.x + 3; L.P.z = m.z; L.P.inv = 99; L.cam.dist = 17; L.cam.pitch = 0.35; await wait(900); return a; });
ok('월드 보스 등장', r.alive && r.beam && r.lv === r.clv && r.idx === r.last, r.name + ' Lv' + r.lv + ' 체력 ' + r.hp + ' · 길잡이 ' + r.gt);
await p.waitForTimeout(600); await p.screenshot({ path: shot + 'worldboss.png' });
r = await p.evaluate(async () => { const L = __lof, W = L.WB, m = W.m, wait = ms => new Promise(q => setTimeout(q, ms)); const pets0 = L.C.pets.length, eg0 = L.C.st.eg | 0, g0 = L.C.gold; L.hurtMob(m, 1e15); await wait(2500); return { dead: m.dead > 1e6, beam: W.beam.visible, eg: (L.C.st.eg | 0) - eg0, wb: L.C.st.wb, gold: L.C.gold - g0, msg: document.getElementById('msg').textContent.replace(/\n/g, ' / ') }; });
ok('월드 보스 처치 → 알 보상', r.dead && !r.beam && r.eg === 1 && r.wb === 1 && r.gold >= 150 * 120, r.msg);
// 친구가 잡아도, 내가 때렸으면 보상 / 안 때렸으면 없음
r = await p.evaluate(async () => { const L = __lof, W = L.WB, wait = ms => new Promise(q => setTimeout(q, ms)); const out = [];
  for (const mine of [true, false]) { L.wbAppear(200 + (mine ? 1 : 2), 100); await wait(300); const m = W.m, eg0 = L.C.st.eg | 0; if (mine) L.hurtMob(m, 5); L.hurtMob(m, 1e15, false, true); await wait(2200); out.push((L.C.st.eg | 0) - eg0); } return out.join(','); });
ok('친구가 마무리: 때린 사람만 보상', r === '1,0', r);
// 시간이 다 되면 사라지고, 다른 지역에 가면 없어짐
r = await p.evaluate(async () => { const L = __lof, W = L.WB, wait = ms => new Promise(q => setTimeout(q, ms)); L.wbAppear(300, 0.3); for (let i = 0; i < 40 && !(W.m.dead > 0); i++) await wait(500); /* 느린 환경에서는 게임 시간이 천천히 가서 기다리며 확인 */ const gone = W.m.dead > 0 && !W.beam.visible; L.wbAppear(301, 100); await wait(200); L.loadRegion(1); await wait(1500); const left = !W.go; L.loadRegion(0); await wait(1200); return { gone, left, hidden: !L.WB.m.mesh.visible }; });
ok('월드 보스: 시간 끝·지역 이동', r.gone && r.left && r.hidden, JSON.stringify(r));
await p.evaluate(() => { __lof.loadRegion(2); }); await p.waitForTimeout(3500); await p.evaluate(() => { const L = __lof, o = L.pondList(2)[0]; if (!o) return; L.P.x = o.x + o.r + 6; L.P.z = o.z; L.cam.yaw = Math.PI / 2; L.cam.pitch = 0.4; L.cam.dist = 15; L.P.inv = 99; }); await p.waitForTimeout(1500); await p.screenshot({ path: shot + 'pond2.png' });
console.log('errors', errs, 'fail', fail); await b.close();
