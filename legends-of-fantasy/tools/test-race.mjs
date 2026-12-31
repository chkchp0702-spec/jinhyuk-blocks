import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
await ctx.addInitScript(() => { localStorage.setItem('lof-save', JSON.stringify({ race: 'human', job: 'archer', lv: 9, exp: 0, gold: 0, seen: true, q: 3, tut: 9 })); localStorage.setItem('lof-opt', JSON.stringify({ snd: false, gfx: 'low', gfxLock: true, v3: 1, gov: false })); });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto('http://localhost:8124/legends-of-fantasy/'); await p.waitForFunction('window.__lof'); await p.click('#bStart'); await p.waitForTimeout(1500);
const log = async (t) => console.log(t, await p.evaluate(() => JSON.stringify({ left: __lof.CT.end ? Math.round((__lof.CT.end - Date.now()) / 100) / 10 : 0, score: __lof.CT.score, ct: document.getElementById('ct').textContent, cr: __lof.C.st.cr, cw: __lof.C.st.cw, gold: __lof.C.gold })));
await p.evaluate(() => { const L = __lof; L.ctStart(); L.NET.recv({ i: 'bro', q: 1, t: 'st', r: 'elf', j: 'archer', x: 3, z: 9, f: 0, l: 9, g: 0, a: 0, b: 'a', rg: 0, m: 0, n: '진율', ce: L.CT.end, cs: 4 }); }); await p.waitForTimeout(700); await log('started');
await p.evaluate(() => { const L = __lof; L.CT.end = Date.now() + 700; L.NET.recv({ i: 'bro', q: 2, t: 'st', r: 'elf', j: 'archer', x: 3, z: 9, f: 0, l: 9, g: 0, a: 0, b: 'a', rg: 0, m: 0, n: '진율', ce: L.CT.end, cs: 14 }); }); await p.waitForTimeout(400); await log('near end');
await p.waitForTimeout(1500); await log('ended'); console.log(await p.evaluate(() => document.getElementById('msg').textContent.replace(/\n/g, ' / ')));
// 친구가 건 대결에 따라 들어가기
await p.waitForTimeout(4000);
await p.evaluate(() => { const L = __lof; L.NET.recv({ i: 'bro', q: 3, t: 'st', r: 'elf', j: 'archer', x: 3, z: 9, f: 0, l: 9, g: 0, a: 0, b: 'a', rg: 0, m: 0, n: '진율', ce: Date.now() + 170000, cs: 2 }); }); await p.waitForTimeout(800); await log('joined peer contest');
await b.close();
