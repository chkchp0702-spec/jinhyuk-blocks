// v1.1 능력 카드 40종: 새 카드가 실제로 듣는지 하나씩 확인 + 고르기 화면
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'warrior', lv: 90, exp: 0, gold: 500000, seen: true, q: 9, tut: 9, bal1: 1, pot: 5, pk: {} })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'low', gfxLock: true, v3: 1, gov: false })); });
const p = await ctx.newPage(); let errs = 0, fail = 0; const seenE = {}; p.on('pageerror', e => { errs++; if (!seenE[e.message]) { seenE[e.message] = 1; console.log('[err]', e.message, (e.stack || '').split('\n')[1]); } });
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(1500);
const ok = (name, v, extra) => { if (!v) fail++; console.log((v ? 'ok  ' : 'FAIL') + ' ' + name + (extra != null ? ' — ' + extra : '')); };
// 고르기 화면: 카드 3장, 등급 표시, 다시 뽑기
await p.click('#bPerk'); await p.waitForTimeout(300);
let scr = await p.evaluate(() => ({ n: document.querySelectorAll('#perkC .card').length, sub: document.getElementById('perkS').textContent, re: document.getElementById('bPerkR').textContent, pc: __lof.C.pc.join(','), gold: __lof.C.gold }));
ok('고르기 화면 3장', scr.n === 3, scr.sub + ' | ' + scr.re); await p.screenshot({ path: '/home/claude/shots/perk.png' });
await p.click('#bPerkR'); await p.waitForTimeout(200);
let scr2 = await p.evaluate(() => ({ pc: __lof.C.pc.join(','), gold: __lof.C.gold }));
ok('다시 뽑기: 골드가 줄고 카드가 바뀜', scr2.gold === scr.gold - 20 * 90, scr.pc + ' → ' + scr2.pc);
await p.click('#bPerkX'); await p.waitForTimeout(200);
// 뽑기 분포
const dist = await p.evaluate(() => { const L = __lof, R = [0, 0, 0, 0], seen = {}; for (let i = 0; i < 3000; i++) L.perkDraw().forEach(id => { const q = L.PERKS.find(x => x.id === id); R[q.r | 0]++; seen[id] = 1; }); return { R, kinds: Object.keys(seen).length, total: L.PERKS.length }; });
ok('카드 ' + dist.total + '종이 모두 나옴', dist.kinds === dist.total - 1 && dist.total === 40, '(펫의 공격은 펫이 있어야 나옴) ' + '일반 ' + dist.R[0] + ' 희귀 ' + dist.R[1] + ' 영웅 ' + dist.R[2] + ' 전설 ' + dist.R[3]);
// 하나씩
const T = (code) => p.evaluate(new Function('return (async () => { const L = __lof, C = L.C, P = L.P; const set = (o) => { C.pk = o; P.st = L.calcStats(C); P.hp = P.st.maxHp; P.inv = 0; }; const mob = (f) => { const m = L.mobs.find(x => !x.dead && !x.boss && !x.elite && !x.flee && (!f || f(x))); m.hp = m.d.hp; m.stun = 0; m.psn = null; return m; }; const wait = (ms) => new Promise(r => setTimeout(r, ms)); ' + code + ' })()'));
await p.evaluate(() => { __lof.loadRegion(4); }); await p.waitForTimeout(1500);
ok('단단한 몸 (방어력)', await T('set({}); const a = P.st.def; set({ def: 5 }); return P.st.def > a * 1.49;'));
ok('강한 급소 (치명타 피해)', await T('set({ crit: 5, critd: 4 }); P.st.crit = 1; const r = L.rollDmg(); return r.crit && r.d > P.st.atk * 2.6;'));
ok('물약 달인', await T('set({ pot: 3 }); P.hp = 1; C.pot = 3; L.usePotion(); return P.hp > P.st.maxHp * 0.75;'));
ok('선제 공격·마무리·거인 사냥꾼', await T('set({ first: 3 }); let m = mob(); let h = m.hp; L.hurtMob(m, 100); const d1 = h - m.hp; set({ exec: 3 }); m = mob(); m.hp = Math.round(m.d.hp * 0.2); h = m.hp; L.hurtMob(m, 100); const d2 = h - m.hp; return d1 === 160 && d2 === 145 ? true : false;'), '');
ok('큰 한 방 (다섯 번째)', await T('set({ big: 3 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9 }); m.hp = 5e8; const ds = []; for (let i = 0; i < 10; i++) { const h = m.hp; L.hurtMob(m, 100); ds.push(h - m.hp); } m.hp = m.d.hp = 1000; return ds.filter(x => x === 250).length === 2 && ds.filter(x => x === 100).length === 8;'));
ok('얼음 손길 (기절)', await T('set({ ice: 4 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9 }); m.hp = 5e8; let st = 0; for (let i = 0; i < 80; i++) { m.stun = 0; L.hurtMob(m, 1); if (m.stun > 0) st++; } m.hp = m.d.hp = 1000; return st > 5 && st < 45;'));
ok('독 칼날 (3초 독)', await T('set({ psn: 5 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9 }); m.hp = 5e8; L.hurtMob(m, 1); const h = m.hp; for (let i = 0; i < 30 && h - m.hp <= P.st.atk * 1.2; i++) await wait(300); const lost = h - m.hp; m.hp = m.d.hp = 1000; return lost > P.st.atk * 1.2;'));
ok('생명 흡수', await T('set({ steal: 3 }); P.hp = 10; const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9 }); m.hp = 5e8; L.hurtMob(m, 10000); m.hp = m.d.hp = 1000; return P.hp > 40;'));
ok('폭발 (잡으면 주변 피해)', await T('set({ boom: 5 }); const m = mob(); const o = L.mobs.filter(x => !x.dead && x !== m && !x.boss).slice(0, 3); o.forEach((x, i) => { x.x = m.x + 1 + i; x.z = m.z; x.hp = x.d.hp; }); L.hurtMob(m, 1e12); return o.every(x => x.dead || x.hp < x.d.hp);'));
ok('별똥별 (6초마다)', await T('set({ meteor: 5 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9 }); m.hp = 5e8; const h = m.hp; for (let i = 0; i < 60 && h - m.hp < P.st.atk * 9; i++) { P.x = m.x + 1; P.z = m.z; P.inv = 9; await wait(300); } const lost = h - m.hp; m.hp = m.d.hp = 1000; return lost >= P.st.atk * 9;'));
ok('수호 구슬', await T('set({ orb: 4 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9, spd: 0 }); m.hp = 5e8; const h = m.hp; for (let i = 0; i < 30; i++) { P.x = m.x + 3.1; P.z = m.z; P.inv = 9; await wait(100); } const lost = h - m.hp; m.hp = m.d.hp = 1000; return lost >= P.st.atk * 0.45;'));
ok('보호막 (한 번 막음)', await T('P.x = 0; P.z = 0; await wait(300); set({ shield: 3 }); const m = mob(); const h = P.hp; L.hurtPlayer(m); const a = P.hp === h; L.hurtPlayer(m); return a && P.hp < h;'));
ok('회피 본능', await T('set({ dodge: 4 }); const m = mob(); let n = 0; for (let i = 0; i < 200; i++) { P.hp = P.st.maxHp; const h = P.hp; L.hurtPlayer(m); if (P.hp === h) n++; } return n > 15 && n < 80;'));
ok('불사조 (다시 일어남)', await T('set({ phx: 3 }); const m = mob(); P.hp = 1; P.st.def = 0; L.hurtPlayer(m); const a = !P.dead && P.hp > P.st.maxHp * 0.4; P.inv = 0; P.hp = 1; L.hurtPlayer(m); const b2 = P.dead > 0; P.dead = 0; P.hp = P.st.maxHp; return a && b2;'));
await p.waitForTimeout(500);
ok('질주·알 도둑의 발 (속도)', await T('P.dead = 0; set({}); L.EGG.carry = false; const s0 = L.curSpd(); set({ haste: 3 }); const m = mob(); L.hurtMob(m, 1e12); const s1 = L.curSpd(); set({ eggrun: 3 }); await wait(3300); L.EGG.carry = true; const s2 = L.curSpd(); L.EGG.carry = false; return s1 > s0 * 1.29 && s2 > s0 * 1.05;'));
ok('회복력', await T('P.x = 0; P.z = 0; await wait(300); set({ regen: 5 }); P.hp = 10; for (let i = 0; i < 16 && !(P.hp > 10 + P.st.maxHp * 0.02); i++) await wait(500); return P.hp > 10 + P.st.maxHp * 0.02;'));
ok('스킬 강화·폭풍', await T('set({ skill: 5, storm: 4 }); const m = mob(); m.d = Object.assign({}, m.d, { hp: 1e9, spd: 0 }); m.hp = 5e8; P.x = m.x + 1.5; P.z = m.z; P.inv = 9; const h = m.hp; L.useSkill(0); await wait(400); const lost = h - m.hp; m.hp = m.d.hp = 1000; return lost > P.st.atk * 1.8;'));
ok('필살기 달인은 Lv.80부터', await T('set({}); C.lv = 79; let a = 0; for (let i = 0; i < 400; i++) if (L.perkDraw().indexOf("ult") >= 0) a++; C.lv = 90; let b2 = 0; for (let i = 0; i < 400; i++) if (L.perkDraw().indexOf("ult") >= 0) b2++; return a === 0 && b2 > 0;'));
// 전부 최고 단계로 놓고 실제로 싸움
await p.evaluate(() => { const L = __lof, o = {}; L.PERKS.forEach(q => o[q.id] = q.max); L.C.pk = o; L.P.st = L.calcStats(L.C); L.P.hp = L.P.st.maxHp; L.P.dead = 0; });
for (let i = 0; i < 40; i++) { await p.evaluate((i) => { const L = __lof, m = L.mobs.filter(x => !x.dead && !x.boss).sort((a, c) => Math.hypot(a.x - L.P.x, a.z - L.P.z) - Math.hypot(c.x - L.P.x, c.z - L.P.z))[0]; if (m) { L.P.x = m.x + 1.5; L.P.z = m.z; } L.attack(); if (i % 5 === 0) L.useSkill(i % 3); }, i); await p.waitForTimeout(150); }
ok('40종 모두 최고 단계로 싸우기', await p.evaluate(() => __lof.P.hp === __lof.P.hp && __lof.mobs.every(m => m.hp === m.hp)), await p.evaluate(() => 'kills ' + __lof.C.st.k + ' hp ' + Math.round(__lof.P.hp) + '/' + __lof.P.st.maxHp));
await p.screenshot({ path: '/home/claude/shots/perkfight.png' });
console.log('errors', errs, 'fail', fail); await b.close();
