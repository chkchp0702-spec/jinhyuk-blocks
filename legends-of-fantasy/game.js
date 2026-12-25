// LEGENDS OF FANTASY — 웹 앱 버전
// 기획서에 없는 기능은 넣지 않음. 개발 1~2단계: 종족·직업·전투 + 초보자 마을·몬스터 사냥
// 숫자(RACES·JOBS·MOBS·성장 공식)는 로블록스 버전(roblox/)과 똑같이 맞춤
(function () {
'use strict';
var VER = 'v0.3';
var T = THREE;
var $ = function (id) { return document.getElementById(id); };

// ───────── 데이터 ─────────
// 종족별 구체 수치는 기획서에서 "추후 밸런스 작업에서 결정" → 지금은 임시 값
var RACES = {
  human: { name: '인간', icon: '🧑', desc: '균형 잡힌 종족', tip: '모든 능력 +4%', hp: 1.04, atk: 1.04, def: 1.04, spd: 1.04, skin: 0xf0c9a0 },
  elf:   { name: '엘프', icon: '🧝', desc: '마법과 자연에 능숙', tip: '공격력 +12% · 체력 -8%', hp: 0.92, atk: 1.12, def: 1.0, spd: 1.0, skin: 0xf6e3cf },
  dwarf: { name: '드워프', icon: '🧔', desc: '강인한 신체', tip: '체력 +15% · 방어력 +20% · 속도 -5%', hp: 1.15, atk: 1.0, def: 1.2, spd: 0.95, skin: 0xd9a37c },
  beast: { name: '수인족', icon: '🐺', desc: '뛰어난 신체 능력', tip: '공격력 +8% · 속도 +12% · 방어력 -5%', hp: 1.0, atk: 1.08, def: 0.95, spd: 1.12, skin: 0xc79a6a }
};
var RACE_ORDER = ['human', 'elf', 'dwarf', 'beast'];
var JOBS = {
  warrior:  { name: '전사', icon: '⚔️', desc: '높은 공격력과 체력의 근접 직업', tip: '검 · 앞의 적을 한꺼번에 벰', hp: 160, atk: 14, def: 6, range: 3.4, cd: 0.7, melee: true, arc: 1.9, cloth: 0xb23a3a, trim: 0x9aa3b5 },
  mage:     { name: '마법사', icon: '🔮', desc: '멀리서 강한 마법을 쏨', tip: '지팡이 · 마법이 터지며 주변도 맞음', hp: 95, atk: 20, def: 2, range: 16, cd: 1.0, proj: 22, splash: 3, cloth: 0x5a3fb0, trim: 0xf3cf6b },
  archer:   { name: '궁수', icon: '🏹', desc: '가장 멀리서 빠르게 쏨', tip: '활 · 사거리가 가장 김', hp: 110, atk: 13, def: 3, range: 20, cd: 0.55, proj: 38, cloth: 0x2f8a4a, trim: 0x8a5a2b },
  assassin: { name: '암살자', icon: '🗡️', desc: '아주 빠른 근접 공격', tip: '단검 · 25% 확률로 치명타 2배', hp: 115, atk: 10, def: 3, range: 2.8, cd: 0.35, melee: true, arc: 1.4, crit: 0.25, cloth: 0x2a2d3c, trim: 0x8f7bff }
};
var JOB_ORDER = ['warrior', 'mage', 'archer', 'assassin'];
// 몬스터 이름·종류는 기획서의 몬스터 부분을 받기 전까지 임시
var MOBS = {
  slime:  { name: '슬라임', lv: 1, hp: 40, atk: 5, exp: 12, gold: 5, spd: 2.2, aggro: 9, size: 0.9, n: 14, r0: 30, r1: 56 },
  goblin: { name: '고블린', lv: 4, hp: 110, atk: 11, exp: 35, gold: 14, spd: 3.2, aggro: 12, size: 1.0, n: 12, r0: 62, r1: 90 },
  wolf:   { name: '늑대', lv: 8, hp: 220, atk: 20, exp: 80, gold: 30, spd: 4.6, aggro: 15, size: 1.2, n: 10, r0: 96, r1: 122 }
};
var VILLAGE_R = 24, WORLD_R = 128, MAX_LV = 300, BASE_SPD = 7;
function expNeed(lv) { return Math.floor(50 * Math.pow(lv, 1.4)); }
// ───────── 아이템 (개발 3단계: 장비·인벤토리·상점) ─────────
// 등급: 일반 → 고급 → 희귀 → 영웅 → 전설. 전설은 상점에서 팔지 않음(기획서의 최종 무기 자리)
var GRADES = [{ n: '일반', c: '#dfe3ee', h: 0xdfe6f2 }, { n: '고급', c: '#7fd47a', h: 0x6fe07a }, { n: '희귀', c: '#5bb0ff', h: 0x4fa8ff }, { n: '영웅', c: '#c08bff', h: 0xb070ff }, { n: '전설', c: '#f3cf6b', h: 0xf3cf6b }];
var TIERS = [{ lv: 1, price: 50 }, { lv: 5, price: 200 }, { lv: 10, price: 700 }, { lv: 20, price: 2500 }];
var W_NAMES = { warrior: ['낡은 검', '강철 검', '기사의 검', '용사의 대검'], mage: ['나무 지팡이', '수정 지팡이', '현자의 지팡이', '별빛 지팡이'], archer: ['사냥꾼의 활', '강화 활', '바람의 활', '달빛 활'], assassin: ['녹슨 단검', '강철 단검', '그림자 단검', '밤의 송곳니'] };
var W_ATK = [3, 8, 16, 30];
var A_NAMES = ['천 옷', '가죽 갑옷', '강철 갑옷', '영웅의 갑옷'], A_DEF = [2, 5, 10, 18], A_HP = [10, 30, 70, 150];
var R_NAMES = ['구리 반지', '은 반지', '금 반지', '영웅의 목걸이'], R_SPD = [3, 6, 9, 12];
var POTION = { price: 30, heal: 0.5, max: 10, cd: 5 }, INV_MAX = 30, DROP_RATE = 0.08;
var SLOT_NAME = { w: '무기', a: '갑옷', c: '장신구' };
function item(id) {
  if (typeof id !== 'string') return null;
  var p = id.split(':'), t = +p[p.length - 1], o;
  if (!TIERS[t] || t !== Math.floor(t)) return null;
  if (p[0] === 'w' && p.length === 3 && W_NAMES[p[1]]) o = { slot: 'w', job: p[1], name: W_NAMES[p[1]][t], desc: '공격력 +' + W_ATK[t] + ' · ' + JOBS[p[1]].name + ' 전용' };
  else if (p[0] === 'a' && p.length === 2) o = { slot: 'a', name: A_NAMES[t], desc: '방어력 +' + A_DEF[t] + ' · 체력 +' + A_HP[t] };
  else if (p[0] === 'c' && p.length === 2) o = { slot: 'c', name: R_NAMES[t], desc: '이동 속도 +' + R_SPD[t] + '%' };
  else return null;
  o.id = id; o.t = t; o.lv = TIERS[t].lv; o.price = TIERS[t].price; o.sell = Math.floor(TIERS[t].price * 0.4);
  return o;
}
function calcStats(c) {
  var r = RACES[c.race], j = JOBS[c.job], g = c.lv - 1, e = c.eq || {};
  var w = item(e.w), a = item(e.a), ac = item(e.c);
  if (w && w.job !== c.job) w = null;
  return {
    maxHp: Math.round(j.hp * r.hp * (1 + 0.10 * g)) + (a ? A_HP[a.t] : 0),
    atk: j.atk * r.atk * (1 + 0.08 * g) + (w ? W_ATK[w.t] : 0),
    def: j.def * r.def + 0.6 * g + (a ? A_DEF[a.t] : 0),
    spd: BASE_SPD * r.spd * (1 + (ac ? R_SPD[ac.t] : 0) / 100)
  };
}

// ───────── 저장 ─────────
var SAVE_KEY = 'lof-save';
var C = null; // {race, job, lv, exp, gold}
function load() { try { var s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && RACES[s.race] && JOBS[s.job]) { s.lv = Math.max(1, Math.min(MAX_LV, s.lv | 0)); s.exp = s.exp | 0; s.gold = s.gold | 0; s.inv = (Array.isArray(s.inv) ? s.inv : []).filter(item).slice(0, INV_MAX + 10); var q = s.eq || {}; s.eq = { w: item(q.w) ? q.w : null, a: item(q.a) && item(q.a).slot === 'a' ? q.a : null, c: item(q.c) && item(q.c).slot === 'c' ? q.c : null }; if (s.eq.w && item(s.eq.w).slot !== 'w') s.eq.w = null; s.pot = Math.max(0, Math.min(POTION.max, s.pot | 0)); return s; } } catch (e) {} return null; }
function save() { try { if (C) localStorage.setItem(SAVE_KEY, JSON.stringify(C)); } catch (e) {} }
var opt = { snd: true, gfx: 'high' };
try { var o = JSON.parse(localStorage.getItem('lof-opt')); if (o) opt = o; } catch (e) {}
function saveOpt() { try { localStorage.setItem('lof-opt', JSON.stringify(opt)); } catch (e) {} }

// ───────── 소리 ─────────
var AC = null;
function beep(f, d, type, vol, slide) {
  if (!opt.snd) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    g.gain.value = vol || 0.08; g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  } catch (e) {}
}
var SFX = {
  swing: function () { beep(420, 0.12, 'sawtooth', 0.05, 140); },
  shoot: function () { beep(760, 0.14, 'triangle', 0.07, 320); },
  magic: function () { beep(520, 0.25, 'sine', 0.09, 1200); },
  hit: function () { beep(180, 0.09, 'square', 0.07, 90); },
  hurt: function () { beep(140, 0.2, 'sawtooth', 0.08, 60); },
  kill: function () { beep(660, 0.1, 'triangle', 0.08); setTimeout(function () { beep(990, 0.14, 'triangle', 0.08); }, 80); },
  lvup: function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { beep(f, 0.22, 'triangle', 0.1); }, i * 110); }); }
};

// ───────── 화면·장면 ─────────
var canvas = $('c');
var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = T.sRGBEncoding;
renderer.shadowMap.type = T.PCFSoftShadowMap;
var scene = new T.Scene();
scene.fog = new T.Fog(0x2a2f6e, 70, 260);
var camera = new T.PerspectiveCamera(58, 1, 0.3, 500);
function applyGfx() {
  var hi = opt.gfx === 'high';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, hi ? 2 : 1));
  renderer.shadowMap.enabled = hi;
  if (sun) sun.castShadow = hi;
  scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
  resize();
}
function resize() {
  var w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

function mat(c, o) { o = o || {}; o.color = c; return new T.MeshLambertMaterial(o); }
function box(w, h, d, m) { var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.castShadow = true; return b; }
function canvasTex(w, h, draw) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; }
var rnd = function (a, b) { return a + Math.random() * (b - a); };
// 씨앗 난수: 세상 모양이 매번 똑같게
var seed = 20261225; function srand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

// 하늘: 신비로운 해질녘 + 별 + 달
scene.background = canvasTex(16, 512, function (g, w, h) {
  var gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#0a0d33'); gr.addColorStop(0.45, '#2a2f7a'); gr.addColorStop(0.72, '#7a4fa8'); gr.addColorStop(0.9, '#f08a6b'); gr.addColorStop(1, '#ffd08a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
var hemi = new T.HemisphereLight(0xa9a2ff, 0x2f4a3a, 0.62); scene.add(hemi);
var sun = new T.DirectionalLight(0xffcf9a, 0.95); sun.position.set(-40, 55, 30);
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -34; sun.shadow.camera.right = 34; sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34; sun.shadow.camera.far = 160; sun.shadow.bias = -0.0015;
scene.add(sun); scene.add(sun.target);
(function sky() {
  var n = 500, p = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) { var a = srand() * 6.283, e = 0.15 + srand() * 1.3, R = 380; p[i * 3] = Math.cos(a) * Math.cos(e) * R; p[i * 3 + 1] = Math.sin(e) * R; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
  var moon = new T.Mesh(new T.SphereGeometry(22, 24, 16), new T.MeshBasicMaterial({ color: 0xfff3d6, fog: false })); moon.position.set(150, 190, -300); scene.add(moon);
  var halo = new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: 0xbfb0ff, fog: false, transparent: true, opacity: 0.18 })); halo.position.copy(moon.position); scene.add(halo);
})();

// 땅: 마을 돌바닥 → 슬라임 들판 → 고블린 숲 → 늑대 언덕
(function ground() {
  var tex = canvasTex(1024, 1024, function (g, w, h) {
    var cx = w / 2, sc = w / (2 * 230);
    function ring(r, col) { g.fillStyle = col; g.beginPath(); g.arc(cx, cx, r * sc, 0, 6.283); g.fill(); }
    g.fillStyle = '#3f4540'; g.fillRect(0, 0, w, h);
    ring(128, '#4f5346'); ring(93, '#245a33'); ring(59, '#3f8a3f'); ring(VILLAGE_R + 3, '#59a04a'); ring(VILLAGE_R, '#958c7c');
    for (var i = 0; i < 9000; i++) { var x = srand() * w, y = srand() * h; g.fillStyle = srand() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(x, y, 3, 3); }
    // 마을 돌바닥 무늬 + 네 방향 길
    g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 1;
    for (var r = 3; r < VILLAGE_R; r += 3) { g.beginPath(); g.arc(cx, cx, r * sc, 0, 6.283); g.stroke(); }
    g.fillStyle = 'rgba(176,150,110,.75)';
    g.fillRect(cx - 3 * sc, 0, 6 * sc, h); g.fillRect(0, cx - 3 * sc, w, 6 * sc);
  });
  var m = new T.Mesh(new T.CircleGeometry(230, 64), new T.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  // 바깥 산
  var mm = mat(0x3a3f66), sm = mat(0xdfe6ff);
  for (var i = 0; i < 26; i++) {
    var a = i / 26 * 6.283 + srand() * 0.1, R = 190 + srand() * 24, hh = 55 + srand() * 55;
    var c = new T.Mesh(new T.ConeGeometry(30 + srand() * 14, hh, 6), mm); c.position.set(Math.cos(a) * R, hh / 2 - 2, Math.sin(a) * R); scene.add(c);
    var s = new T.Mesh(new T.ConeGeometry(9, hh * 0.28, 6), sm); s.position.set(c.position.x, hh * 0.86 - 2, c.position.z); scene.add(s);
  }
})();

var solids = []; // {x,z,r} 부딪히는 것
function tree(x, z, s, dark) {
  var g = new T.Group();
  var t = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.5 * s, 2.2 * s, 6), mat(0x6b4a2b)); t.position.y = 1.1 * s; t.castShadow = true; g.add(t);
  var lm = mat(dark ? 0x1f5a34 : 0x3f9a4a);
  for (var i = 0; i < 3; i++) { var c = new T.Mesh(new T.ConeGeometry((2.2 - i * 0.5) * s, 2.4 * s, 7), lm); c.position.y = (2.8 + i * 1.4) * s; c.castShadow = true; g.add(c); }
  g.position.set(x, 0, z); scene.add(g); solids.push({ x: x, z: z, r: 0.7 * s });
}
function rock(x, z, s) { var r = new T.Mesh(new T.DodecahedronGeometry(s, 0), mat(0x7d8296)); r.position.set(x, s * 0.45, z); r.rotation.set(srand() * 3, srand() * 3, srand() * 3); r.castShadow = true; scene.add(r); solids.push({ x: x, z: z, r: s * 0.9 }); }
function house(x, z, rot, wall, roof) {
  var g = new T.Group();
  var b = box(6, 4, 5, mat(wall)); b.position.y = 2; b.receiveShadow = true; g.add(b);
  var r = new T.Mesh(new T.ConeGeometry(5.2, 3, 4), mat(roof)); r.position.y = 5.5; r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.86); r.castShadow = true; g.add(r);
  var d = box(1.3, 2.3, 0.2, mat(0x5a3a1c)); d.position.set(0, 1.15, 2.55); g.add(d);
  var wm = new T.MeshBasicMaterial({ color: 0xffe08a });
  [-1.9, 1.9].forEach(function (wx) { var w = new T.Mesh(new T.BoxGeometry(1, 1, 0.15), wm); w.position.set(wx, 2.4, 2.52); g.add(w); });
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); solids.push({ x: x, z: z, r: 3.6 });
}
var crystal, sparks, shopGems = [], SHOP = { x: 9.5, z: 9.5 }, shopKeeperAt = null;
(function village() {
  // 가운데 분수 + 떠 있는 수정
  var base = new T.Mesh(new T.CylinderGeometry(3.4, 3.8, 0.9, 20), mat(0x8d8fa8)); base.position.y = 0.45; base.castShadow = true; base.receiveShadow = true; scene.add(base);
  var water = new T.Mesh(new T.CylinderGeometry(3, 3, 0.2, 20), new T.MeshBasicMaterial({ color: 0x6fd6ff, transparent: true, opacity: 0.75 })); water.position.y = 0.88; scene.add(water);
  crystal = new T.Mesh(new T.OctahedronGeometry(1.1, 0), new T.MeshBasicMaterial({ color: 0xb9a8ff })); crystal.position.y = 3.2; scene.add(crystal);
  var pl = new T.PointLight(0x9f8bff, 1.3, 30); pl.position.y = 3.4; scene.add(pl);
  solids.push({ x: 0, z: 0, r: 3.9 });
  // 상점: 천막 가판대 + 상점 주인
  var sg = new T.Group();
  var table = box(4.4, 1.1, 1.8, mat(0x8a5a2b)); table.position.y = 0.55; sg.add(table);
  [[-2.1, -0.8], [2.1, -0.8], [-2.1, 0.8], [2.1, 0.8]].forEach(function (q) { var pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 3.6, 5), mat(0x6b4a2b)); pole.position.set(q[0], 1.8, q[1]); sg.add(pole); });
  for (var st = 0; st < 6; st++) { var cl = box(0.75, 0.12, 2.3, mat(st % 2 ? 0xf3cf6b : 0xb23a3a)); cl.position.set(-1.88 + st * 0.75, 3.62 - Math.abs(st - 2.5) * 0.06, 0); sg.add(cl); }
  [0x6fe07a, 0x4fa8ff, 0xb070ff].forEach(function (c, i) { var gm = new T.Mesh(new T.OctahedronGeometry(0.26, 0), new T.MeshBasicMaterial({ color: c })); gm.position.set(-1.2 + i * 1.2, 1.5, 0); sg.add(gm); shopGems.push(gm); });
  var sign = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 64, function (g) { g.font = '40px Jua, sans-serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.85)'; g.fillStyle = '#f3cf6b'; g.strokeText('🛒 상점', 128, 46); g.fillText('🛒 상점', 128, 46); }), depthTest: false, transparent: true }));
  sign.scale.set(4.4, 1.1, 1); sign.position.y = 4.6; sg.add(sign);
  shopKeeperAt = sg; // 상점 주인은 캐릭터 만드는 함수가 준비된 뒤에 세움
  sg.position.set(SHOP.x, 0, SHOP.z); sg.rotation.y = Math.atan2(-SHOP.x, -SHOP.z); scene.add(sg); solids.push({ x: SHOP.x, z: SHOP.z, r: 2.4 });
  // 집 8채
  var walls = [0xe8d8b8, 0xd9c7a0, 0xcdb8a0, 0xe3cfc0], roofs = [0xa8483a, 0x3f6fb0, 0x7a4fa8, 0x3a8a6a];
  for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283 + 0.39, R = 16; house(Math.cos(a) * R, Math.sin(a) * R, -a + Math.PI / 2, walls[i % 4], roofs[i % 4]); }
  // 나무 울타리 (네 방향 문은 비워 둠)
  var pm = mat(0x7a5a36), geo = new T.CylinderGeometry(0.28, 0.32, 2.6, 5);
  for (var k = 0; k < 96; k++) {
    var b = k / 96 * 6.283, gate = Math.abs(Math.sin(b * 2)) < 0.36;
    if (gate) continue;
    var p = new T.Mesh(geo, pm); p.position.set(Math.cos(b) * VILLAGE_R, 1.3, Math.sin(b) * VILLAGE_R); p.castShadow = true; scene.add(p);
  }
  // 문 옆 횃불
  var fm = new T.MeshBasicMaterial({ color: 0xffb04a });
  for (var q = 0; q < 4; q++) [-0.19, 0.19].forEach(function (off) {
    var c = q * Math.PI / 2 + off, post = new T.Mesh(new T.CylinderGeometry(0.2, 0.25, 3.6, 5), pm); post.position.set(Math.cos(c) * VILLAGE_R, 1.8, Math.sin(c) * VILLAGE_R); scene.add(post);
    var f = new T.Mesh(new T.SphereGeometry(0.42, 8, 6), fm); f.position.set(post.position.x, 3.9, post.position.z); scene.add(f);
    solids.push({ x: post.position.x, z: post.position.z, r: 0.4 });
  });
  // 숲과 바위
  for (var t = 0; t < 150; t++) {
    var a2 = srand() * 6.283, R2 = 30 + srand() * 96, x = Math.cos(a2) * R2, z = Math.sin(a2) * R2;
    if (Math.abs(x) < 4.5 || Math.abs(z) < 4.5) continue; // 길 위는 비움
    if (R2 > 93) { if (srand() < 0.6) rock(x, z, 1 + srand() * 1.6); else tree(x, z, 0.9 + srand() * 0.5, true); }
    else if (R2 > 59) tree(x, z, 1 + srand() * 0.8, true);
    else if (srand() < 0.45) tree(x, z, 0.8 + srand() * 0.4, false);
  }
  // 떠다니는 마법 빛
  var n = 260, pos = new Float32Array(n * 3);
  for (var s = 0; s < n; s++) { pos[s * 3] = (srand() - 0.5) * 240; pos[s * 3 + 1] = 0.6 + srand() * 9; pos[s * 3 + 2] = (srand() - 0.5) * 240; }
  var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3));
  sparks = new T.Points(sg, new T.PointsMaterial({ color: 0xcdbfff, size: 0.28, transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(sparks);
})();

// ───────── 캐릭터 모델 ─────────
function buildHero(c) {
  var r = RACES[c.race], j = JOBS[c.job], g = new T.Group(), body = new T.Group(); g.add(body);
  var skin = mat(r.skin), cloth = mat(j.cloth), trim = mat(j.trim), dark = mat(0x2b2433);
  function limb(w, h, d, m, x, y) { var p = new T.Group(); p.position.set(x, y, 0); var b = box(w, h, d, m); b.position.y = -h / 2; p.add(b); body.add(p); return p; }
  var legL = limb(0.46, 1.0, 0.5, dark, -0.26, 1.0), legR = limb(0.46, 1.0, 0.5, dark, 0.26, 1.0);
  var torso = box(1.0, 1.05, 0.56, cloth); torso.position.y = 1.52; body.add(torso);
  var belt = box(1.04, 0.16, 0.6, trim); belt.position.y = 1.1; body.add(belt);
  var armL = limb(0.4, 1.0, 0.44, cloth, -0.72, 2.0), armR = limb(0.4, 1.0, 0.44, cloth, 0.72, 2.0);
  [armL, armR].forEach(function (a) { var h = box(0.38, 0.26, 0.42, skin); h.position.y = -1.0; a.add(h); });
  var head = box(0.72, 0.72, 0.72, skin); head.position.y = 2.44; body.add(head);
  var eye = new T.MeshBasicMaterial({ color: 0x1d1a2a });
  [-0.17, 0.17].forEach(function (x) { var e = new T.Mesh(new T.BoxGeometry(0.1, 0.14, 0.03), eye); e.position.set(x, 2.5, 0.37); body.add(e); });
  // 종족 모습
  if (c.race === 'human') { var hair = box(0.78, 0.3, 0.78, mat(0x5a3a22)); hair.position.y = 2.72; body.add(hair); var back = box(0.78, 0.5, 0.2, mat(0x5a3a22)); back.position.set(0, 2.5, -0.33); body.add(back); }
  if (c.race === 'elf') {
    var eh = box(0.78, 0.26, 0.78, mat(0xf2e3a0)); eh.position.y = 2.72; body.add(eh); var long = box(0.78, 0.95, 0.18, mat(0xf2e3a0)); long.position.set(0, 2.28, -0.36); body.add(long);
    [-1, 1].forEach(function (s) { var ear = new T.Mesh(new T.ConeGeometry(0.11, 0.5, 4), skin); ear.position.set(s * 0.48, 2.52, 0); ear.rotation.z = -s * 1.15; body.add(ear); });
    body.scale.set(0.95, 1.06, 0.95);
  }
  if (c.race === 'dwarf') {
    var beard = box(0.7, 0.55, 0.3, mat(0xb5562a)); beard.position.set(0, 2.12, 0.34); body.add(beard);
    var helm = box(0.8, 0.26, 0.8, mat(0x8a8fa3)); helm.position.y = 2.76; body.add(helm);
    body.scale.set(1.18, 0.8, 1.18);
  }
  if (c.race === 'beast') {
    var fur = mat(0x8a6238);
    [-1, 1].forEach(function (s) { var ear = new T.Mesh(new T.ConeGeometry(0.17, 0.42, 4), fur); ear.position.set(s * 0.24, 2.98, 0); body.add(ear); });
    var mane = box(0.78, 0.2, 0.78, fur); mane.position.y = 2.74; body.add(mane);
    var nose = box(0.3, 0.2, 0.18, fur); nose.position.set(0, 2.34, 0.42); body.add(nose);
    var tail = new T.Mesh(new T.ConeGeometry(0.16, 0.9, 5), fur); tail.position.set(0, 1.15, -0.55); tail.rotation.x = -2.2; body.add(tail);
  }
  // 직업 무기 (오른손)
  var w = new T.Group(); w.position.y = -1.0; armR.add(w);
  var wg = c.wg || 0, wcol = GRADES[wg].h; // 좋은 무기일수록 등급 색으로 빛남
  if (c.job === 'warrior') { var bl = box(0.16, 1.7, 0.05, mat(wg > 0 ? wcol : 0xdfe6f2)); bl.position.set(0, 0, 0.95); bl.rotation.x = Math.PI / 2; w.add(bl); var gd = box(0.6, 0.12, 0.12, mat(0xf3cf6b)); gd.position.z = 0.12; w.add(gd); var sh = box(0.12, 0.9, 0.8, trim); sh.position.set(-0.26, -0.5, 0); armL.add(sh); }
  if (c.job === 'mage') { var st = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.4, 6), mat(0x7a5a36)); st.position.y = 0.5; w.add(st); var gem = new T.Mesh(new T.OctahedronGeometry(0.24, 0), new T.MeshBasicMaterial({ color: wg > 0 ? wcol : 0xb49bff })); gem.position.y = 1.85; w.add(gem); var hat = new T.Mesh(new T.ConeGeometry(0.5, 0.95, 8), cloth); hat.position.y = 3.25; body.add(hat); var brim = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.07, 12), cloth); brim.position.y = 2.82; body.add(brim); }
  if (c.job === 'archer') { var bow = new T.Mesh(new T.TorusGeometry(0.8, 0.06, 5, 12, Math.PI), mat(wg > 0 ? wcol : 0x8a5a2b)); bow.rotation.set(0, Math.PI / 2, -Math.PI / 2); bow.position.z = 0.15; w.add(bow); var qv = box(0.26, 0.9, 0.22, mat(0x6b4a2b)); qv.position.set(0.2, 1.75, -0.4); qv.rotation.z = -0.3; body.add(qv); var hood = box(0.8, 0.22, 0.8, cloth); hood.position.y = 2.86; body.add(hood); }
  if (c.job === 'assassin') { var dg = box(0.1, 0.8, 0.04, mat(wg > 0 ? wcol : 0xcfd6e6)); dg.position.z = 0.5; dg.rotation.x = Math.PI / 2; w.add(dg); var dg2 = dg.clone(); dg2.position.set(0, -1.0, 0.5); armL.add(dg2); var mask = box(0.76, 0.26, 0.76, dark); mask.position.y = 2.3; body.add(mask); var hd = box(0.8, 0.2, 0.8, dark); hd.position.y = 2.86; body.add(hd); }
  g.userData = { legL: legL, legR: legR, armL: armL, armR: armR, body: body };
  return g;
}

// ───────── 몬스터 모델 ─────────
function buildMob(kind) {
  var g = new T.Group(), body = new T.Group(); g.add(body);
  var eyeM = new T.MeshBasicMaterial({ color: 0x15121f }), u = { body: body };
  if (kind === 'slime') {
    var s = new T.Mesh(new T.SphereGeometry(0.9, 14, 10), new T.MeshLambertMaterial({ color: 0x2fc46e, transparent: true, opacity: 0.92 })); s.scale.y = 0.72; s.position.y = 0.62; s.castShadow = true; body.add(s);
    [-0.3, 0.3].forEach(function (x) { var e = new T.Mesh(new T.SphereGeometry(0.11, 6, 5), eyeM); e.position.set(x, 0.8, 0.74); body.add(e); });
  } else if (kind === 'goblin') {
    var gm = mat(0x6f9a3a), cm = mat(0x6b4a2b);
    var t = box(0.8, 0.8, 0.5, cm); t.position.y = 1.1; body.add(t);
    var h = box(0.75, 0.65, 0.7, gm); h.position.y = 1.85; body.add(h);
    [-1, 1].forEach(function (sg) { var ear = new T.Mesh(new T.ConeGeometry(0.14, 0.55, 4), gm); ear.position.set(sg * 0.58, 1.9, 0); ear.rotation.z = -sg * 1.4; body.add(ear); var e = new T.Mesh(new T.BoxGeometry(0.14, 0.1, 0.03), new T.MeshBasicMaterial({ color: 0xffe14a })); e.position.set(sg * 0.18, 1.92, 0.36); body.add(e); });
    u.legL = new T.Group(); u.legR = new T.Group();
    [[u.legL, -0.2], [u.legR, 0.2]].forEach(function (p) { p[0].position.set(p[1], 0.7, 0); var l = box(0.3, 0.7, 0.34, gm); l.position.y = -0.35; p[0].add(l); body.add(p[0]); });
    u.armR = new T.Group(); u.armR.position.set(0.55, 1.45, 0); var a = box(0.26, 0.75, 0.3, gm); a.position.y = -0.37; u.armR.add(a);
    var club = new T.Mesh(new T.CylinderGeometry(0.16, 0.09, 1.1, 6), cm); club.position.set(0, -0.7, 0.45); club.rotation.x = Math.PI / 2; u.armR.add(club); body.add(u.armR);
  } else {
    var wm = mat(0x6d7186), wd = mat(0x4a4d60);
    var b = box(0.9, 0.85, 2.0, wm); b.position.y = 1.05; body.add(b);
    var hd = box(0.75, 0.7, 0.8, wm); hd.position.set(0, 1.45, 1.25); body.add(hd);
    var sn = box(0.4, 0.34, 0.5, wd); sn.position.set(0, 1.3, 1.8); body.add(sn);
    [-1, 1].forEach(function (sg) { var ear = new T.Mesh(new T.ConeGeometry(0.14, 0.4, 4), wd); ear.position.set(sg * 0.24, 1.98, 1.15); body.add(ear); var e = new T.Mesh(new T.BoxGeometry(0.12, 0.1, 0.03), new T.MeshBasicMaterial({ color: 0xff5a4a })); e.position.set(sg * 0.2, 1.55, 1.66); body.add(e); });
    var tl = new T.Mesh(new T.ConeGeometry(0.16, 0.9, 5), wd); tl.position.set(0, 1.3, -1.25); tl.rotation.x = -1.9; body.add(tl);
    u.legs = [];
    [[-0.3, 0.75], [0.3, 0.75], [-0.3, -0.75], [0.3, -0.75]].forEach(function (p) { var lg = new T.Group(); lg.position.set(p[0], 0.7, p[1]); var l = box(0.26, 0.7, 0.28, wd); l.position.y = -0.35; lg.add(l); body.add(lg); u.legs.push(lg); });
  }
  g.userData = u;
  return g;
}
function hpSprite(m) {
  var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  var tex = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(4.4, 1.1, 1); sp.renderOrder = 5;
  sp.userData.draw = function () {
    var g = cv.getContext('2d'); g.clearRect(0, 0, 256, 64);
    g.font = '26px Jua, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.8)'; g.fillStyle = '#fff';
    var t = 'Lv.' + m.d.lv + ' ' + m.d.name; g.strokeText(t, 128, 26); g.fillText(t, 128, 26);
    g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(28, 38, 200, 16);
    g.fillStyle = '#e2574f'; g.fillRect(30, 40, 196 * Math.max(0, m.hp / m.d.hp), 12);
    tex.needsUpdate = true;
  };
  return sp;
}

// ───────── 상태 ─────────
var P = { x: 0, z: 9, rot: Math.PI, hp: 1, st: null, mesh: null, atkCd: 0, swing: 0, lastHurt: 99, dead: 0, moving: false };
var mobs = [], projs = [], fx = [];
var cam = { yaw: Math.PI, pitch: 0.34, dist: 12 };
var playing = false, paused = false, tNow = 0, shake = 0, potCd = 0;

function spawnMobs() {
  Object.keys(MOBS).forEach(function (k) {
    var d = MOBS[k];
    for (var i = 0; i < d.n; i++) {
      var a = srand() * 6.283, R = d.r0 + srand() * (d.r1 - d.r0);
      var elite = mobs.length % 9 === 4; // 정해진 자리의 몬스터는 ★ 정예 (모든 폰에서 같은 자리)
      var dd = elite ? Object.assign({}, d, { name: '★ 정예 ' + d.name, hp: d.hp * 3, atk: Math.round(d.atk * 1.4), exp: d.exp * 3, gold: d.gold * 3, size: d.size * 1.45 }) : d;
      var m = { kind: k, d: dd, elite: elite, hx: Math.cos(a) * R, hz: Math.sin(a) * R, hp: d.hp, state: 'idle', t: srand() * 3, atkCd: 0, dead: 0, rot: srand() * 6.283, ph: srand() * 6 };
      m.idx = mobs.length; m.x = m.hx; m.z = m.hz; m.tx = m.x; m.tz = m.z;
      m.hp = dd.hp; m.mesh = buildMob(k); m.mesh.scale.setScalar(dd.size); scene.add(m.mesh);
      m.bar = hpSprite(m); m.bar.position.y = (k === 'slime' ? 2.1 : 2.9); m.mesh.add(m.bar); m.bar.userData.draw();
      mobs.push(m);
    }
  });
}


// ───────── 함께하기 (신들의 전쟁과 같은 방식: 공개 중계 서버에 연결) ─────────
// 이 앱을 연 모든 폰이 한 세상에서 만남. 위치·공격·몬스터 피해만 주고받고, 레벨·골드는 각자 폰에 저장
function MiniMQTT(url,opt){
  const self={url,ok:false,ws:null,buf:new Uint8Array(0),pid:1,pingT:null,retry:null,closed:false,subs:[],opt};
  const enc=new TextEncoder(), dec=new TextDecoder();
  function str(s){ const b=enc.encode(s); const o=new Uint8Array(b.length+2); o[0]=b.length>>8; o[1]=b.length&255; o.set(b,2); return o; }
  function cat(arr){ let n=0; arr.forEach(a=>n+=a.length); const o=new Uint8Array(n); let p=0; arr.forEach(a=>{ o.set(a,p); p+=a.length; }); return o; }
  function pkt(type,body){ const len=[]; let x=body.length; do{ let d=x%128; x=Math.floor(x/128); if(x>0) d|=128; len.push(d); }while(x>0); return cat([new Uint8Array([type]),new Uint8Array(len),body]); }
  function send(u8){ try{ if(self.ws&&self.ws.readyState===1) self.ws.send(u8); }catch(e){} }
  function connect(){ if(self.closed) return; let ws; try{ ws=new WebSocket(url,"mqtt"); }catch(e){ schedule(); return; } ws.binaryType="arraybuffer"; self.ws=ws;
    const to=setTimeout(()=>{ try{ ws.close(); }catch(e){} },9000);
    ws.onopen=()=>{ const body=cat([str("MQTT"),new Uint8Array([4,2,0,opt.keepalive||25]),str(opt.clientId)]); send(pkt(0x10,body)); };
    ws.onmessage=ev=>{ const d=new Uint8Array(ev.data); self.buf=cat([self.buf,d]); parse(); };
    ws.onclose=()=>{ clearTimeout(to); if(self.ok){ self.ok=false; opt.onclose&&opt.onclose(); } clearInterval(self.pingT); schedule(); };
    ws.onerror=()=>{};
    function parse(){ for(;;){ const b=self.buf; if(b.length<2) return; let mul=1,len=0,i=1; for(;;){ if(i>=b.length) return; const d=b[i++]; len+=(d&127)*mul; mul*=128; if(!(d&128)) break; } if(b.length<i+len) return; const type=b[0]>>4, body=b.subarray(i,i+len); self.buf=b.subarray(i+len);
        if(type===2){ if(body[1]===0){ self.ok=true; clearTimeout(to); self.pingT=setInterval(()=>send(new Uint8Array([0xC0,0])),(opt.keepalive||25)*1000*.6); self.subs.forEach(t=>subscribe(t)); opt.onconnect&&opt.onconnect(); } else { try{ ws.close(); }catch(e){} } }
        else if(type===3){ const qos=(b[0]>>1)&3; const tl=(body[0]<<8)|body[1]; const topic=dec.decode(body.subarray(2,2+tl)); let p=2+tl; if(qos>0) p+=2; const retain=b[0]&1; opt.onmessage&&opt.onmessage(topic,dec.decode(body.subarray(p)),!!retain); } } }
  }
  function schedule(){ if(self.closed) return; clearTimeout(self.retry); self.retry=setTimeout(connect,3000+Math.random()*2000); }
  function subscribe(t){ if(self.subs.indexOf(t)<0) self.subs.push(t); if(!self.ok) return; const id=self.pid++; send(pkt(0x82,cat([new Uint8Array([id>>8,id&255]),str(t),new Uint8Array([0])]))); }
  function publish(t,msg,retain){ if(!self.ok) return; send(pkt(0x30|(retain?1:0),cat([str(t),enc.encode(msg)]))); }
  function close(){ self.closed=true; clearInterval(self.pingT); clearTimeout(self.retry); try{ self.ws&&self.ws.close(); }catch(e){} }
  connect(); return {subscribe,publish,close,get ok(){ return self.ok; }};
}
var PEERS = {};
var NET = (function () {
  var BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://test.mosquitto.org:8081'];
  var TOPIC = 'chk0702/lof/v1/all';
  var id; try { id = localStorage.getItem('lof-id'); if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem('lof-id', id); } } catch (e) { id = Math.random().toString(36).slice(2, 10); }
  var N = { clients: [], seq: 0, seen: {}, seenN: 0, sendT: 0, started: false, paused: false };
  function upCount() { var n = 0; N.clients.forEach(function (c) { if (c && c.ok) n++; }); return n; }
  function label() { var n = Object.keys(PEERS).length; return !N.started ? '함께하기 꺼짐' : upCount() === 0 ? '연결 중…' : n > 0 ? n + '명과 함께' : '지금은 혼자'; }
  function pill() { $('net').textContent = '👥 ' + label(); }
  function open1(i) {
    N.clients[i] = MiniMQTT(BROKERS[i], { clientId: 'lof_' + id + '_' + i + '_' + Math.random().toString(36).slice(2, 6), keepalive: 25,
      onconnect: function () { N.clients[i].subscribe(TOPIC); pill(); },
      onclose: function () { pill(); },
      onmessage: function (topic, m) { var d; try { d = JSON.parse(m); } catch (e) { return; } recv(d); } });
  }
  function start() {
    if (N.started) return;
    if (!/^https?:/.test(location.protocol)) { pill(); return; }
    N.started = true; BROKERS.forEach(function (u, i) { open1(i); }); pill();
  }
  function closeAll() { N.clients.forEach(function (c, i) { if (c) { c.close(); N.clients[i] = null; } }); }
  var hideT = null;
  document.addEventListener('visibilitychange', function () {
    clearTimeout(hideT); if (!N.started) return;
    if (document.hidden) hideT = setTimeout(function () { N.paused = true; closeAll(); }, 30000); // 30초 넘게 꺼 두면 연결을 끊어 배터리 아낌
    else if (N.paused) { N.paused = false; BROKERS.forEach(function (u, i) { open1(i); }); pill(); }
  });
  function send(o) {
    if (!N.started || !C) return;
    o.i = id; o.q = ++N.seq; var s = JSON.stringify(o), n = 0;
    N.clients.forEach(function (c) { if (!c || !c.ok || n >= 2) return; n++; try { c.publish(TOPIC, s); } catch (e) {} });
  }
  function num(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v >= lo && v <= hi; }
  function tagSprite() {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 48;
    var tex = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.scale.set(4.6, 0.86, 1); sp.position.y = 3.9; sp.renderOrder = 6;
    sp.userData.set = function (t) { var g = cv.getContext('2d'); g.clearRect(0, 0, 256, 48); g.font = '26px Jua, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.85)'; g.fillStyle = '#f3cf6b'; g.strokeText(t, 128, 32); g.fillText(t, 128, 32); tex.needsUpdate = true; };
    return sp;
  }
  function dress(o) {
    if (o.mesh) scene.remove(o.mesh);
    o.mesh = buildHero({ race: o.race, job: o.job, wg: o.wg }); o.mesh.position.set(o.x, 0, o.z); o.mesh.rotation.y = o.f; scene.add(o.mesh);
    o.tag = tagSprite(); o.mesh.add(o.tag); o.tag.userData.set('Lv.' + o.lv + ' ' + RACES[o.race].name + ' ' + JOBS[o.job].name);
  }
  function recv(d) {
    if (!d || typeof d !== 'object' || typeof d.i !== 'string' || d.i === id || d.i.length > 16 || !d.t) return;
    var key = d.i + ':' + d.q; if (N.seen[key]) return; N.seen[key] = 1; if (++N.seenN > 600) { N.seen = {}; N.seenN = 0; }
    var o = PEERS[d.i];
    if (d.t === 'st') {
      if (!RACES[d.r] || !JOBS[d.j] || !num(d.x, -WORLD_R, WORLD_R) || !num(d.z, -WORLD_R, WORLD_R) || !num(d.f, -10, 10) || !num(d.l, 1, MAX_LV)) return;
      if (!o) { if (Object.keys(PEERS).length >= 30) return; o = PEERS[d.i] = { x: d.x, z: d.z, f: d.f, race: d.r, job: d.j, lv: d.l, wg: Math.max(0, Math.min(3, d.g | 0)), walk: 0, swing: 0 }; dress(o); pill(); msg('👥 ' + RACES[d.r].name + ' ' + JOBS[d.j].name + '이(가) 들어왔음', 2); }
      else if (o.race !== d.r || o.job !== d.j || o.lv !== d.l || o.wg !== (d.g | 0)) { o.race = d.r; o.job = d.j; o.lv = d.l; o.wg = Math.max(0, Math.min(3, d.g | 0)); dress(o); }
      o.tx = d.x; o.tz = d.z; o.tf = d.f; o.m = d.m ? 1 : 0; o.dead = d.D ? 1 : 0; o.last = performance.now();
    } else if (!o) { return;
    } else if (d.t === 'a') {
      if (!num(d.x, -WORLD_R, WORLD_R) || !num(d.z, -WORLD_R, WORLD_R) || !num(d.f, -10, 10)) return;
      o.last = performance.now(); o.swing = 0.28; o.tf = d.f; o.mesh.rotation.y = d.f;
      if (Math.hypot(d.x - P.x, d.z - P.z) > 70) return;
      var j = JOBS[o.job];
      if (j.melee) slashFx(d.x, d.z, d.f, j.range, o.job === 'assassin' ? 0xb9a8ff : 0xffffff);
      else shoot(o.job, d.x, d.z, d.f, num(d.k, 0, mobs.length - 1) && !mobs[d.k | 0].dead ? mobs[d.k | 0] : null, true);
    } else if (d.t === 'mh') {
      if (!num(d.k, 0, mobs.length - 1) || !num(d.d, 1, 100000)) return;
      hurtMob(mobs[d.k | 0], d.d, !!d.c, true);
    }
  }
  function tick(dt) {
    if (!N.started) return;
    var now = performance.now();
    for (var k in PEERS) {
      var o = PEERS[k];
      if (now - o.last > 8000) { scene.remove(o.mesh); delete PEERS[k]; pill(); continue; }
      var dx = o.tx - o.x, dz = o.tz - o.z;
      if (Math.hypot(dx, dz) > 30) { o.x = o.tx; o.z = o.tz; } else { o.x += dx * Math.min(1, dt * 8); o.z += dz * Math.min(1, dt * 8); }
      var dr = o.tf - o.mesh.rotation.y; while (dr > Math.PI) dr -= 6.283; while (dr < -Math.PI) dr += 6.283;
      o.mesh.rotation.y += dr * Math.min(1, dt * 12); o.mesh.position.set(o.x, 0, o.z);
      var u = o.mesh.userData, mv = o.m && !o.dead; if (mv) o.walk += dt * 11;
      var w = mv ? Math.sin(o.walk) * 0.75 : 0;
      u.legL.rotation.x = w; u.legR.rotation.x = -w; u.armL.rotation.x = -w * 0.7;
      if (o.swing > 0) { o.swing -= dt; u.armR.rotation.x = JOBS[o.job].melee ? -2.4 + (1 - Math.max(0, o.swing) / 0.28) * 2.6 : -1.5; } else u.armR.rotation.x = w * 0.7;
      u.body.rotation.x = o.dead ? 1.5 : 0; o.tag.visible = Math.hypot(o.x - P.x, o.z - P.z) < 60;
    }
    if (upCount() > 0) {
      N.sendT -= dt;
      if (N.sendT <= 0) { N.sendT = P.moving ? 0.2 : 1; send({ t: 'st', r: C.race, j: C.job, l: C.lv, g: myWg(), x: +P.x.toFixed(1), z: +P.z.toFixed(1), f: +P.rot.toFixed(2), m: P.moving ? 1 : 0, D: P.dead > 0 ? 1 : 0 }); }
    }
  }
  return { start: start, send: send, tick: tick, recv: recv, label: label, get id() { return id; } };
})();

// ───────── HUD ─────────
var msgT = 0;
function msg(t, sec) { var e = $('msg'); e.textContent = t; e.style.opacity = 1; msgT = sec || 2; }
function hud() {
  if (!C) return;
  var need = expNeed(C.lv);
  $('who').textContent = 'Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + JOBS[C.job].name;
  $('hpB').firstChild.style.width = Math.max(0, P.hp / P.st.maxHp * 100) + '%';
  $('hpB').lastChild.textContent = Math.ceil(Math.max(0, P.hp)) + ' / ' + P.st.maxHp;
  $('xpB').firstChild.style.width = (C.lv >= MAX_LV ? 100 : C.exp / need * 100) + '%';
  $('xpB').lastChild.textContent = C.lv >= MAX_LV ? '최고 레벨' : '경험치 ' + C.exp + ' / ' + need;
  $('gold').textContent = '🪙 ' + C.gold.toLocaleString();
  $('potN').textContent = C.pot;
}
var zoneNow = '';
function zoneName() {
  var r = Math.hypot(P.x, P.z);
  return r < VILLAGE_R ? '🏘️ 초보자 마을 · 안전한 곳' : r < 59 ? '🌿 슬라임 들판 · Lv.1' : r < 93 ? '🌲 고블린 숲 · Lv.4' : '⛰️ 늑대 언덕 · Lv.8';
}
var v3 = new T.Vector3();
function floatText(x, y, z, text, cls) {
  v3.set(x, y, z).project(camera); if (v3.z > 1) return;
  var b = document.createElement('b'); b.textContent = text; if (cls) b.className = cls;
  b.style.left = (v3.x * 0.5 + 0.5) * window.innerWidth + rnd(-14, 14) + 'px'; b.style.top = (-v3.y * 0.5 + 0.5) * window.innerHeight + 'px';
  $('dmg').appendChild(b); setTimeout(function () { b.remove(); }, 800);
}


// ───────── 가방·상점 ─────────
var shopNear = false, bagMode = 'bag', shopOpen = false;
function myWg() { var w = C && C.eq && item(C.eq.w); return w && w.job === C.job ? w.t : 0; }
function redress() {
  var r = P.st ? P.hp / P.st.maxHp : 1; P.st = calcStats(C); P.hp = Math.max(1, Math.min(P.st.maxHp, Math.round(P.st.maxHp * r)));
  if (P.mesh) { scene.remove(P.mesh); P.mesh = buildHero({ race: C.race, job: C.job, wg: myWg() }); P.mesh.position.set(P.x, 0, P.z); P.mesh.rotation.y = P.rot; scene.add(P.mesh); }
  hud(); save();
}
function gtag(it) { return '<b style="color:' + GRADES[it.t].c + '">[' + GRADES[it.t].n + '] ' + it.name + '</b>'; }
function rowHtml(left, sub, btn) { return '<div class="row"><span>' + left + '<i>' + sub + '</i></span>' + btn + '</div>'; }
function btnHtml(text, act, arg, off) { return '<button class="rb' + (off ? ' off' : '') + '" data-act="' + (off ? '' : act) + '" data-arg="' + arg + '">' + text + '</button>'; }
function renderBag() {
  var h = '', i, it;
  $('bagT').textContent = shopOpen ? '🛒 상점' : '🎒 가방';
  $('bagG').textContent = '🪙 ' + C.gold.toLocaleString() + ' · 🧪 ' + C.pot + '/' + POTION.max + ' · 가방 ' + C.inv.length + '/' + INV_MAX;
  $('tabBuy').style.display = $('tabSell').style.display = shopOpen ? '' : 'none';
  ['Buy', 'Sell', 'Bag'].forEach(function (t) { $('tab' + t).classList.toggle('sel', bagMode === t.toLowerCase()); });
  if (bagMode === 'buy') {
    h += rowHtml('<b style="color:#ff8a8a">🧪 체력 물약</b>', '체력을 절반 채움 · 최대 ' + POTION.max + '개', btnHtml(C.pot >= POTION.max ? '가득 참' : C.gold < POTION.price ? '골드 부족' : '사기 ' + POTION.price + '🪙', 'buyPot', 0, C.pot >= POTION.max || C.gold < POTION.price));
    var ids = []; for (i = 0; i < 4; i++) ids.push('w:' + C.job + ':' + i); for (i = 0; i < 4; i++) ids.push('a:' + i); for (i = 0; i < 4; i++) ids.push('c:' + i);
    ids.forEach(function (id) {
      it = item(id); var why = C.lv < it.lv ? 'Lv.' + it.lv + '부터' : C.gold < it.price ? '골드 부족' : C.inv.length >= INV_MAX ? '가방 가득' : '';
      h += rowHtml(gtag(it), SLOT_NAME[it.slot] + ' · ' + it.desc + ' · Lv.' + it.lv + '부터', btnHtml(why || '사기 ' + it.price.toLocaleString() + '🪙', 'buy', id, !!why));
    });
  } else if (bagMode === 'sell') {
    if (!C.inv.length) h = '<p>가방에 팔 물건이 없음. 몬스터를 잡으면 가끔 장비를 떨어뜨림</p>';
    C.inv.forEach(function (id, k) { it = item(id); h += rowHtml(gtag(it), SLOT_NAME[it.slot] + ' · ' + it.desc, btnHtml('팔기 +' + it.sell + '🪙', 'sell', k)); });
  } else {
    h += '<p class="sec">입고 있는 장비</p>';
    ['w', 'a', 'c'].forEach(function (sl) { it = item(C.eq[sl]); h += it ? rowHtml(gtag(it), SLOT_NAME[sl] + ' · ' + it.desc + (sl === 'w' && it.job !== C.job ? ' · 지금 직업은 못 씀' : ''), btnHtml('벗기', 'off', sl)) : rowHtml('<b style="color:#7d86b8">' + SLOT_NAME[sl] + ' 없음</b>', '상점에서 사거나 몬스터에게서 얻기', ''); });
    h += '<p class="sec">가방 속 (' + C.inv.length + '/' + INV_MAX + ')</p>';
    if (!C.inv.length) h += '<p>비어 있음</p>';
    C.inv.forEach(function (id, k) { it = item(id); var why = it.slot === 'w' && it.job !== C.job ? JOBS[it.job].name + ' 전용' : C.lv < it.lv ? 'Lv.' + it.lv + '부터' : ''; h += rowHtml(gtag(it), SLOT_NAME[it.slot] + ' · ' + it.desc, btnHtml(why || '입기', 'on', k, !!why)); });
  }
  $('bagL').innerHTML = h;
}
function openBag(shop) { if (!playing || P.dead) return; shopOpen = !!shop; bagMode = shop ? 'buy' : 'bag'; paused = true; renderBag(); show('bag'); }
function closeBag() { paused = false; show(null); }
function bagAct(act, arg) {
  var it, k;
  if (act === 'buyPot' && shopOpen && C.pot < POTION.max && C.gold >= POTION.price) { C.gold -= POTION.price; C.pot++; beep(880, 0.08, 'triangle', 0.06); }
  else if (act === 'buy' && shopOpen && (it = item(arg)) && C.lv >= it.lv && C.gold >= it.price && C.inv.length < INV_MAX) { C.gold -= it.price; C.inv.push(it.id); beep(880, 0.08, 'triangle', 0.06); }
  else if (act === 'sell' && shopOpen && (it = item(C.inv[k = arg | 0]))) { C.inv.splice(k, 1); C.gold += it.sell; beep(660, 0.08, 'triangle', 0.06); }
  else if (act === 'on' && (it = item(C.inv[k = arg | 0])) && C.lv >= it.lv && (it.slot !== 'w' || it.job === C.job)) { var old = C.eq[it.slot]; C.eq[it.slot] = it.id; if (old) C.inv[k] = old; else C.inv.splice(k, 1); beep(520, 0.1, 'triangle', 0.07, 900); }
  else if (act === 'off' && C.eq[arg] && C.inv.length < INV_MAX) { C.inv.push(C.eq[arg]); C.eq[arg] = null; }
  else return;
  redress(); renderBag();
}
$('bagL').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && b.dataset.act) bagAct(b.dataset.act, b.dataset.arg); });
['Buy', 'Sell', 'Bag'].forEach(function (t) { $('tab' + t).onclick = function () { bagMode = t.toLowerCase(); renderBag(); }; });
$('bBagX').onclick = closeBag; $('bBag').onclick = function () { openBag(false); }; $('bShop').onclick = function () { openBag(true); };
function usePotion() {
  if (!playing || paused || P.dead || potCd > 0) return;
  if (C.pot <= 0) { msg('🧪 물약이 없음 · 마을 상점에서 살 수 있음', 2); return; }
  if (P.hp >= P.st.maxHp) { msg('체력이 이미 가득함', 1.2); return; }
  C.pot--; potCd = POTION.cd; var heal = Math.round(P.st.maxHp * POTION.heal); P.hp = Math.min(P.st.maxHp, P.hp + heal);
  floatText(P.x, 3.2, P.z, '+' + heal, 'xp'); ringFx(P.x, P.z, 0xff8a8a, 3); beep(520, 0.25, 'sine', 0.08, 1040); hud(); save();
}
$('pot').addEventListener('pointerdown', function (e) { e.preventDefault(); usePotion(); });
window.addEventListener('keydown', function (e) { if (e.code === 'KeyQ') usePotion(); if (e.code === 'KeyB' && playing && !paused) openBag(false); });
// 몬스터가 가끔 장비를 떨어뜨림. 센 몬스터일수록 높은 등급, ★ 정예는 반드시 떨어뜨림
var DROP_T = { slime: [0, 0, 0, 1], goblin: [0, 0, 1, 1, 1, 2], wolf: [0, 1, 1, 2, 2, 3] };
function dropRoll(m) {
  if (!m.elite && Math.random() > DROP_RATE) return;
  var tb = DROP_T[m.kind], t = Math.min(3, tb[Math.floor(Math.random() * tb.length)] + (m.elite ? 1 : 0)), k = Math.random();
  var it = item(k < 0.4 ? 'w:' + C.job + ':' + t : k < 0.75 ? 'a:' + t : 'c:' + t);
  var m2 = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 14, 10, 1, true), new T.MeshBasicMaterial({ color: GRADES[t].h, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
  m2.position.set(m.x, 7, m.z); scene.add(m2); fx.push({ mesh: m2, life: 1.4, max: 1.4, grow: 0.6 });
  if (C.inv.length >= INV_MAX) { C.gold += it.sell; msg('🎁 [' + GRADES[t].n + '] ' + it.name + '\n가방이 가득 차서 ' + it.sell + '🪙에 팔았음', 3); }
  else { C.inv.push(it.id); msg('🎁 [' + GRADES[t].n + '] ' + it.name + ' 을(를) 주웠음!\n🎒 가방에서 입을 수 있음', 3.2); }
  SFX.lvup(); save(); hud();
}

// ───────── 전투 ─────────
function gainExp(n, g) {
  C.gold += g;
  if (C.lv < MAX_LV) {
    C.exp += n;
    var up = false;
    while (C.lv < MAX_LV && C.exp >= expNeed(C.lv)) { C.exp -= expNeed(C.lv); C.lv++; up = true; }
    if (up) { P.st = calcStats(C); P.hp = P.st.maxHp; msg('✨ 레벨 업! Lv.' + C.lv + '\n체력과 공격력이 올랐음', 2.6); SFX.lvup(); ringFx(P.x, P.z, 0xf3cf6b, 5); }
  }
  save(); hud();
}
function hurtMob(m, dmg, crit, peer) {
  if (m.dead) return;
  dmg = Math.max(1, Math.round(dmg)); m.hp -= dmg; m.flash = 0.12;
  if (!peer) { m.state = 'chase'; NET.send({ t: 'mh', k: m.idx, d: dmg, c: crit ? 1 : 0 }); }
  floatText(m.x, 2.2 * m.d.size, m.z, (crit ? '치명타! ' : '') + dmg, crit ? 'crit' : '');
  if (crit && !peer) shake = 0.22;
  SFX.hit(); m.bar.userData.draw();
  if (m.hp <= 0) {
    m.dead = 8; m.state = 'dead'; SFX.kill();
    if (peer) return; // 친구가 잡은 몬스터: 내 화면에서도 쓰러지지만 보상은 잡은 사람만
    floatText(m.x, 3.2 * m.d.size, m.z, '+' + m.d.exp + ' 경험치 · +' + m.d.gold + '🪙', 'xp');
    gainExp(m.d.exp, m.d.gold); dropRoll(m);
  }
}
function rollDmg() { var j = JOBS[C.job], crit = j.crit && Math.random() < j.crit; return { d: P.st.atk * rnd(0.9, 1.1) * (crit ? 2 : 1), crit: crit }; }
function nearestMob(maxD) {
  var best = null, bd = maxD;
  for (var i = 0; i < mobs.length; i++) { var m = mobs[i]; if (m.dead) continue; var d = Math.hypot(m.x - P.x, m.z - P.z) - m.d.size * 0.6; if (d < bd) { bd = d; best = m; } }
  return best;
}
function attack() {
  if (!playing || paused || P.dead || P.atkCd > 0) return;
  var j = JOBS[C.job];
  P.atkCd = j.cd; P.swing = 0.28;
  // 붙어서 누르면 알아서 가까운 적 쪽으로 몸을 돌림
  var tg = nearestMob(j.range * (j.melee ? 1.5 : 1.05));
  if (tg) P.rot = Math.atan2(tg.x - P.x, tg.z - P.z);
  var fxn = Math.sin(P.rot), fzn = Math.cos(P.rot);
  NET.send({ t: 'a', x: +P.x.toFixed(1), z: +P.z.toFixed(1), f: +P.rot.toFixed(2), k: tg ? tg.idx : -1 });
  if (j.melee) {
    SFX.swing(); slashFx(P.x, P.z, P.rot, j.range, C.job === 'assassin' ? 0xb9a8ff : 0xffffff);
    for (var i = 0; i < mobs.length; i++) {
      var m = mobs[i]; if (m.dead) continue;
      var dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz);
      if (d - m.d.size * 0.6 > j.range) continue;
      var ang = Math.abs(Math.atan2(dx, dz) - P.rot); if (ang > Math.PI) ang = 6.283 - ang;
      if (ang > j.arc / 2 && d > 1.2) continue;
      var r = rollDmg(); hurtMob(m, r.d, r.crit);
    }
  } else {
    (C.job === 'mage' ? SFX.magic : SFX.shoot)();
    shoot(C.job, P.x, P.z, P.rot, tg, false);
  }
}
// 날아가는 공격 만들기 (vis = 친구가 쏜 것: 보이기만 하고 피해는 친구 폰이 계산)
function shoot(job, x, z, rot, tg, vis) {
  var j = JOBS[job], fxn = Math.sin(rot), fzn = Math.cos(rot), mesh;
  if (job === 'mage') { mesh = new T.Mesh(new T.SphereGeometry(0.38, 10, 8), new T.MeshBasicMaterial({ color: 0xb49bff })); var gl = new T.Mesh(new T.SphereGeometry(0.62, 10, 8), new T.MeshBasicMaterial({ color: 0x8f7bff, transparent: true, opacity: 0.35 })); mesh.add(gl); }
  else { var ar = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.3, 4), new T.MeshBasicMaterial({ color: 0xffe9b0 })); ar.rotation.set(Math.PI / 2, 0, 0); mesh = new T.Group(); mesh.add(ar); }
  mesh.position.set(x + fxn, 1.7, z + fzn); mesh.rotation.y = rot; scene.add(mesh);
  projs.push({ mesh: mesh, x: x + fxn, z: z + fzn, dx: fxn, dz: fzn, spd: j.proj, left: j.range, tg: tg, splash: j.splash || 0, vis: vis });
}
function slashFx(x, z, rot, range, col) {
  var m = new T.Mesh(new T.RingGeometry(range * 0.45, range * 0.95, 14, 1, -0.9, 1.8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = rot - Math.PI / 2; m.position.set(x, 1.3, z); scene.add(m);
  fx.push({ mesh: m, life: 0.18, max: 0.18, grow: 0.5 });
}
function ringFx(x, z, col, size) {
  var m = new T.Mesh(new T.RingGeometry(0.6, 0.9, 24), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.15, z); scene.add(m);
  fx.push({ mesh: m, life: 0.5, max: 0.5, grow: size });
}
function hurtPlayer(m) {
  var dmg = Math.max(1, Math.round(m.d.atk * rnd(0.9, 1.1) - P.st.def * 0.5));
  P.hp -= dmg; P.lastHurt = 0; SFX.hurt(); shake = 0.28;
  floatText(P.x, 3, P.z, '-' + dmg, 'me');
  $('flash').style.opacity = 0.8; setTimeout(function () { $('flash').style.opacity = 0; }, 160);
  if (P.hp <= 0) { P.hp = 0; P.dead = 3; msg('💫 쓰러졌음…\n3초 뒤 초보자 마을에서 다시 일어남', 3); }
  hud();
}

// ───────── 조작 ─────────
var keys = {}, joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 }, atkHold = false;
window.addEventListener('keydown', function (e) { keys[e.code] = true; if (e.code === 'Space' || e.code === 'KeyJ') { atkHold = true; e.preventDefault(); } if (e.code === 'Escape' && playing) toggleMenu(); });
window.addEventListener('keyup', function (e) { keys[e.code] = false; if (e.code === 'Space' || e.code === 'KeyJ') atkHold = false; });
var touch = $('touch'), joyEl = $('joy'), knob = $('knob');
touch.addEventListener('pointerdown', function (e) {
  if (!playing || paused) return;
  touch.setPointerCapture(e.pointerId);
  if (e.pointerType !== 'mouse' && e.clientX < window.innerWidth * 0.45 && joy.id === null) {
    joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
    joyEl.style.left = (e.clientX - 62) + 'px'; joyEl.style.top = (e.clientY - 62) + 'px'; joyEl.style.bottom = 'auto'; joyEl.style.opacity = 0.9;
  } else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
});
touch.addEventListener('pointermove', function (e) {
  if (e.pointerId === joy.id) {
    var dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, d = Math.hypot(dx, dy), mx = 50;
    if (d > mx) { dx *= mx / d; dy *= mx / d; }
    joy.x = dx / mx; joy.y = dy / mx; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * 0.006; cam.pitch = Math.max(0.12, Math.min(1.2, cam.pitch + (e.clientY - look.y) * 0.004));
    look.x = e.clientX; look.y = e.clientY;
  }
});
function pUp(e) {
  if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; joyEl.style.opacity = 0.6; joyEl.style.left = ''; joyEl.style.top = ''; joyEl.style.bottom = ''; }
  if (e.pointerId === look.id) look.id = null;
}
touch.addEventListener('pointerup', pUp); touch.addEventListener('pointercancel', pUp);
window.addEventListener('wheel', function (e) { cam.dist = Math.max(6, Math.min(22, cam.dist + e.deltaY * 0.01)); }, { passive: true });
var atkB = $('atk');
atkB.addEventListener('pointerdown', function (e) { e.preventDefault(); atkHold = true; atkB.classList.add('on'); attack(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { atkB.addEventListener(n, function () { atkHold = false; atkB.classList.remove('on'); }); });

// ───────── 한 프레임 ─────────
function collide(o, rad) {
  for (var i = 0; i < solids.length; i++) {
    var s = solids[i], dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz), min = s.r + rad;
    if (d < min && d > 0.0001) { o.x = s.x + dx / d * min; o.z = s.z + dz / d * min; }
  }
  // 마을 울타리: 문(네 방향 길)으로만 드나듦
  var r = Math.hypot(o.x, o.z);
  if (Math.abs(r - VILLAGE_R) < 0.7 && Math.abs(o.x) > 4.2 && Math.abs(o.z) > 4.2) { var k = (r < VILLAGE_R ? VILLAGE_R - 0.7 : VILLAGE_R + 0.7) / r; o.x *= k; o.z *= k; }
  if (r > WORLD_R) { o.x *= WORLD_R / r; o.z *= WORLD_R / r; }
}
function step(dt) {
  tNow += dt;
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
  crystal.rotation.y += dt * 0.8; crystal.position.y = 3.2 + Math.sin(tNow * 1.5) * 0.25;
  shopGems.forEach(function (g, i) { g.rotation.y += dt * 1.5; g.position.y = 1.5 + Math.sin(tNow * 2 + i) * 0.1; });
  sparks.rotation.y += dt * 0.01; sparks.position.y = Math.sin(tNow * 0.4) * 0.6;
  var u = P.mesh.userData;
  // 플레이어
  if (P.dead > 0) {
    P.dead -= dt; u.body.rotation.x = Math.min(1.5, u.body.rotation.x + dt * 5);
    if (P.dead <= 0) { P.x = 0; P.z = 9; P.hp = P.st.maxHp; u.body.rotation.x = 0; mobs.forEach(function (m) { if (!m.dead) m.state = 'home'; }); hud(); msg('🏘️ 초보자 마을에서 다시 일어났음', 2); }
  } else {
    var mx = joy.x + ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
    var mz = joy.y + ((keys.KeyS || keys.ArrowDown) ? 1 : 0) - ((keys.KeyW || keys.ArrowUp) ? 1 : 0);
    var len = Math.hypot(mx, mz); P.moving = len > 0.15;
    if (P.moving) {
      if (len > 1) { mx /= len; mz /= len; len = 1; }
      var sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      // 카메라가 보는 방향 기준으로 움직임
      var wx = mx * cy + mz * sy, wz = -mx * sy + mz * cy;
      P.x += wx * P.st.spd * dt; P.z += wz * P.st.spd * dt;
      if (P.swing <= 0) { var tr = Math.atan2(wx, wz), df = tr - P.rot; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; P.rot += df * Math.min(1, dt * 14); }
      collide(P, 0.6);
    }
    if (atkHold) attack();
    P.lastHurt += dt;
    if (P.lastHurt > 5 && P.hp < P.st.maxHp) { P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp * 0.03 * dt); hud(); }
  }
  if (P.atkCd > 0) P.atkCd -= dt;
  if (shake > 0) shake = Math.max(0, shake - dt);
  if (potCd > 0) { potCd -= dt; $('pot').style.setProperty('--cd', Math.max(0, potCd / POTION.cd) * 360 + 'deg'); }
  var nearShop = Math.hypot(P.x - SHOP.x, P.z - SHOP.z) < 6.5 && !P.dead; if (nearShop !== shopNear) { shopNear = nearShop; $('bShop').style.display = nearShop ? 'block' : 'none'; }
  atkB.style.setProperty('--cd', Math.max(0, P.atkCd / JOBS[C.job].cd) * 360 + 'deg');
  P.mesh.position.set(P.x, 0, P.z); P.mesh.rotation.y = P.rot;
  var w = P.moving && !P.dead ? Math.sin(tNow * 11) * 0.75 : 0;
  u.legL.rotation.x = w; u.legR.rotation.x = -w; u.armL.rotation.x = -w * 0.7;
  if (P.swing > 0) { P.swing -= dt; var k = 1 - Math.max(0, P.swing) / 0.28; u.armR.rotation.x = JOBS[C.job].melee ? -2.4 + k * 2.6 : -1.5; } else u.armR.rotation.x = w * 0.7;
  u.body.position.y = P.moving ? Math.abs(Math.sin(tNow * 11)) * 0.08 : 0;

  // 몬스터
  var inVillage = Math.hypot(P.x, P.z) < VILLAGE_R + 1;
  for (var i = 0; i < mobs.length; i++) {
    var m = mobs[i], mu = m.mesh.userData;
    if (m.dead > 0) {
      m.dead -= dt; var sc = Math.max(0.001, (m.dead - 7.6) / 0.4); m.mesh.scale.setScalar(m.dead > 7.6 ? m.d.size * sc : 0.001); m.mesh.visible = m.dead > 7.6;
      if (m.dead <= 0) { m.dead = 0; m.hp = m.d.hp; m.x = m.hx; m.z = m.hz; m.state = 'idle'; m.mesh.visible = true; m.mesh.scale.setScalar(m.d.size); m.bar.userData.draw(); }
      continue;
    }
    var dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz), hd = Math.hypot(m.x - m.hx, m.z - m.hz), spd = 0;
    if (m.atkCd > 0) m.atkCd -= dt;
    if (m.state === 'idle') {
      m.t -= dt;
      if (m.t <= 0) { m.t = rnd(2, 5); var a = rnd(0, 6.283), R = rnd(0, 6); m.tx = m.hx + Math.cos(a) * R; m.tz = m.hz + Math.sin(a) * R; }
      var tx = m.tx - m.x, tz = m.tz - m.z, td = Math.hypot(tx, tz);
      if (td > 0.3) { spd = m.d.spd * 0.4; m.rot = Math.atan2(tx, tz); }
      if (d < m.d.aggro && !P.dead && !inVillage) m.state = 'chase';
    } else if (m.state === 'chase') {
      if (P.dead || inVillage || hd > 34) m.state = 'home';
      else {
        m.rot = Math.atan2(dx, dz);
        var reach = 1.5 + m.d.size * 0.7;
        if (d > reach) spd = m.d.spd;
        else if (m.atkCd <= 0) { m.atkCd = 1.2; m.lunge = 0.25; hurtPlayer(m); }
      }
    } else if (m.state === 'home') {
      var bx = m.hx - m.x, bz = m.hz - m.z;
      if (Math.hypot(bx, bz) < 1) { m.state = 'idle'; if (m.hp < m.d.hp) { m.hp = m.d.hp; m.bar.userData.draw(); } }
      else { spd = m.d.spd * 1.2; m.rot = Math.atan2(bx, bz); }
    }
    if (spd) {
      m.x += Math.sin(m.rot) * spd * dt; m.z += Math.cos(m.rot) * spd * dt;
      var mr = Math.hypot(m.x, m.z); if (mr < VILLAGE_R + 2) { m.x *= (VILLAGE_R + 2) / mr; m.z *= (VILLAGE_R + 2) / mr; } // 마을 안에는 못 들어옴
    }
    m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot;
    var ph = tNow * (spd ? 9 : 3) + m.ph;
    if (m.kind === 'slime') { var b = Math.abs(Math.sin(ph * 0.6)); mu.body.position.y = b * (spd ? 0.7 : 0.15); mu.body.scale.set(1 + (1 - b) * 0.12, 0.88 + b * 0.2, 1 + (1 - b) * 0.12); }
    else if (m.kind === 'goblin') { var sw = spd ? Math.sin(ph) * 0.8 : 0; mu.legL.rotation.x = sw; mu.legR.rotation.x = -sw; mu.armR.rotation.x = m.lunge > 0 ? -2.2 + (0.25 - m.lunge) * 9 : -sw * 0.6; }
    else { var s2 = spd ? Math.sin(ph * 1.3) * 0.7 : 0; mu.legs[0].rotation.x = s2; mu.legs[3].rotation.x = s2; mu.legs[1].rotation.x = -s2; mu.legs[2].rotation.x = -s2; }
    if (m.lunge > 0) { m.lunge -= dt; mu.body.position.z = Math.sin(Math.max(0, m.lunge) / 0.25 * Math.PI) * 0.7; } else if (m.kind !== 'slime') mu.body.position.z = 0;
    if (m.flash > 0) m.flash -= dt;
    if (m.kind === 'slime') { if (m.flash > 0) mu.body.scale.multiplyScalar(1.12); } else mu.body.scale.setScalar(m.flash > 0 ? 1.12 : 1);
    m.bar.visible = d < 26;
  }

  // 날아가는 공격
  for (var p = projs.length - 1; p >= 0; p--) {
    var pr = projs[p], mv = pr.spd * dt;
    if (pr.tg && !pr.tg.dead) { var hx = pr.tg.x - pr.x, hz = pr.tg.z - pr.z, hl = Math.hypot(hx, hz) || 1; pr.dx = hx / hl; pr.dz = hz / hl; pr.mesh.rotation.y = Math.atan2(pr.dx, pr.dz); }
    pr.x += pr.dx * mv; pr.z += pr.dz * mv; pr.left -= mv; pr.mesh.position.set(pr.x, 1.6, pr.z);
    var hit = null;
    for (var q = 0; q < mobs.length; q++) { var mm = mobs[q]; if (!mm.dead && Math.hypot(mm.x - pr.x, mm.z - pr.z) < 0.7 + mm.d.size * 0.7) { hit = mm; break; } }
    if (hit && pr.vis) { if (pr.splash) ringFx(pr.x, pr.z, 0xb49bff, pr.splash * 1.6); }
    else if (hit) {
      var r = rollDmg(); hurtMob(hit, r.d, r.crit);
      if (pr.splash) { ringFx(pr.x, pr.z, 0xb49bff, pr.splash * 1.6); for (var q2 = 0; q2 < mobs.length; q2++) { var m2 = mobs[q2]; if (m2 !== hit && !m2.dead && Math.hypot(m2.x - pr.x, m2.z - pr.z) < pr.splash) hurtMob(m2, r.d * 0.6, false); } }
    }
    if (hit || pr.left <= 0) { scene.remove(pr.mesh); projs.splice(p, 1); }
  }
  for (var f = fx.length - 1; f >= 0; f--) {
    var e = fx[f]; e.life -= dt; var t = 1 - e.life / e.max;
    e.mesh.scale.setScalar(1 + t * e.grow); e.mesh.material.opacity = 0.85 * (1 - t);
    if (e.life <= 0) { scene.remove(e.mesh); e.mesh.geometry.dispose(); fx.splice(f, 1); }
  }
  NET.tick(dt);
  var zn = zoneName(); if (zn !== zoneNow) { zoneNow = zn; $('zone').textContent = zn; }
}
function placeCam() {
  var cp = Math.cos(cam.pitch), tx = P.x, tz = P.z;
  camera.position.set(tx + Math.sin(cam.yaw) * cp * cam.dist, 2 + Math.sin(cam.pitch) * cam.dist, tz + Math.cos(cam.yaw) * cp * cam.dist);
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 1.6; camera.position.y += (Math.random() - 0.5) * shake * 1.6; }
  camera.lookAt(tx, 2.2, tz);
  sun.position.set(tx - 40, 55, tz + 30); sun.target.position.set(tx, 0, tz);
}
var last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (playing && !paused) step(dt);
  else { cam.yaw += dt * 0.08; crystal.rotation.y += dt * 0.8; } // 첫 화면: 천천히 도는 마을
  placeCam(); renderer.render(scene, camera);
}

// ───────── 화면 흐름 ─────────
function show(id) { ['title', 'race', 'job', 'menu', 'bag'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); }
function hudOn(on) { ['tl', 'zone', 'tr', 'net'].forEach(function (i) { $(i).style.display = on ? '' : 'none'; }); $('atk').style.display = on ? 'block' : 'none'; $('pot').style.display = on ? 'block' : 'none'; if (!on) { $('bShop').style.display = 'none'; shopNear = false; } $('joy').style.display = on && ('ontouchstart' in window) ? 'block' : 'none'; }
var pick = { race: null };
function cards(el, order, data, onPick) {
  el.innerHTML = '';
  order.forEach(function (k) {
    var d = data[k], b = document.createElement('button'); b.className = 'card';
    b.innerHTML = '<em>' + d.icon + '</em><b>' + d.name + '</b>' + d.desc + '<i>' + d.tip + '</i>';
    b.onclick = function () { onPick(k); }; el.appendChild(b);
  });
}
function enterGame() {
  if (P.mesh) scene.remove(P.mesh);
  P.mesh = buildHero({ race: C.race, job: C.job, wg: myWg() }); scene.add(P.mesh);
  P.st = calcStats(C); P.hp = P.st.maxHp; P.x = 0; P.z = 9; P.rot = 0; P.dead = 0; P.atkCd = 0;
  cam.yaw = Math.PI; cam.pitch = 0.34;
  $('atkE').textContent = JOBS[C.job].icon;
  show(null); hudOn(true); playing = true; paused = false; hud(); save(); NET.start();
  msg('🏘️ 초보자 마을\n문 밖으로 나가 몬스터를 사냥해 보기', 3.5);
}
function toggleMenu() {
  paused = !paused;
  if (paused) {
    var s = P.st;
    $('menuB').innerHTML = '<p><b style="color:var(--gold);font-weight:400;font-size:19px">Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + JOBS[C.job].name + '</b></p>' +
      '<p>❤️ 체력 ' + s.maxHp + ' · ⚔️ 공격력 ' + s.atk.toFixed(1) + ' · 🛡️ 방어력 ' + s.def.toFixed(1) + ' · 👟 속도 ' + s.spd.toFixed(1) + '</p>' +
      '<p>🪙 골드 ' + C.gold.toLocaleString() + ' · 👥 ' + NET.label() + '</p><p style="font-size:14px">지금 버전 ' + VER + ' — 개발 1~3단계(캐릭터·종족·직업·전투, 마을·사냥, 장비·가방·상점) + 함께하기.<br>다음 단계: 첫 던전과 보스 → 전직 → 네 종족의 인정</p>';
    $('bGfx').textContent = '그래픽: ' + (opt.gfx === 'high' ? '좋게 ✨' : '가볍게 ⚡');
    show('menu');
  } else show(null);
}
$('bMenu').onclick = toggleMenu; $('bResume').onclick = toggleMenu;
$('bGfx').onclick = function () { opt.gfx = opt.gfx === 'high' ? 'low' : 'high'; saveOpt(); applyGfx(); $('bGfx').textContent = '그래픽: ' + (opt.gfx === 'high' ? '좋게 ✨' : '가볍게 ⚡'); };
$('bSnd').onclick = function () { opt.snd = !opt.snd; saveOpt(); $('bSnd').textContent = opt.snd ? '🔊' : '🔇'; };
$('bSnd').textContent = opt.snd ? '🔊' : '🔇';
var newArm = 0;
$('bNew').onclick = function () {
  if (Date.now() - newArm > 3000) { newArm = Date.now(); $('bNew').textContent = '정말? 한 번 더 누르면 지금 캐릭터가 사라짐'; return; }
  newArm = 0; $('bNew').textContent = '캐릭터 새로 만들기';
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  C = null; playing = false; paused = false; hudOn(false); if (P.mesh) { scene.remove(P.mesh); P.mesh = null; } startPick();
};
var jobMode = 'new';
cards($('raceC'), RACE_ORDER, RACES, function (k) { pick.race = k; jobMode = 'new'; $('bBackRace').textContent = '← 종족 다시 고르기'; show('job'); });
cards($('jobC'), JOB_ORDER, JOBS, function (k) {
  if (jobMode === 'change') { C.job = k; var ow = item(C.eq.w); if (ow && ow.job !== k) { C.inv.push(C.eq.w); C.eq.w = null; } enterGame(); msg('🔄 직업을 ' + JOBS[k].name + '(으)로 바꿨음\n레벨·골드는 그대로', 3); } // 직업만 바꿈: 종족·레벨·경험치·골드는 그대로
  else { C = { race: pick.race, job: k, lv: 1, exp: 0, gold: 0, inv: [], eq: { w: null, a: null, c: null }, pot: 2 }; enterGame(); }
});
function startPick() { show('race'); }
$('bBackRace').onclick = function () { if (jobMode === 'change') { paused = false; show(null); } else show('race'); };
$('bJob').onclick = function () { jobMode = 'change'; $('bBackRace').textContent = '← 그만두기'; show('job'); };
$('bStart').onclick = function () { beep(660, 0.1, 'triangle', 0.06); if (C) enterGame(); else startPick(); };

// ───────── 시작 ─────────
C = load();
$('ver').textContent = VER;
$('titleSub').textContent = C ? '이어서 하기: Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + JOBS[C.job].name : '종족 4개 · 직업 4개 중에서 골라 모험을 시작';
if (C) $('bStart').textContent = '이어서 하기';
(function () { var k = buildHero({ race: 'dwarf', job: 'archer', wg: 3 }); k.position.set(0, 0, -1.5); shopKeeperAt.add(k); })();
spawnMobs(); applyGfx(); requestAnimationFrame(frame);
window.addEventListener('pagehide', save);
window.__lof = { P: P, mobs: mobs, cam: cam, get C() { return C; }, attack: attack, step: step, NET: NET, PEERS: PEERS, calcStats: calcStats, expNeed: expNeed, keys: keys, RACES: RACES, JOBS: JOBS, MOBS: MOBS };
})();
