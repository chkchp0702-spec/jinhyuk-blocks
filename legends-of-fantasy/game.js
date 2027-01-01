// LEGENDS OF FANTASY — 웹 앱 버전
// 기획서에 없는 기능은 넣지 않음. 개발 1~2단계: 종족·직업·전투 + 초보자 마을·몬스터 사냥
// 숫자(RACES·JOBS·MOBS·성장 공식)는 로블록스 버전(roblox/)과 똑같이 맞춤
(function () {
'use strict';
var VER = 'v3.0.1';
var T = THREE;

// ───────── v1.5: ⛰️ 진짜 높낮이 — 땅이 오르락내리락함 ─────────
// 게임 계산(위치·거리·판정)은 평평한 그대로 두고, 그릴 때만 모든 것(땅·풀·나무·건물·영웅·몬스터·효과·그림자)을 그 자리의 땅 높이만큼 올려 그림.
// 그래서 발밑 표시와 빨간 경고 원도 땅을 따라감. 마을 안·차원문 둘레·보스 자리·연못·건물 자리는 평평하게 남김.
var TERR = { u: { value: new T.Vector4(0, 30, 1.3, 0.4) }, f: { value: [] }, N: 16 };
(function () {
  for (var i = 0; i < TERR.N; i++) TERR.f.value.push(new T.Vector3(0, 0, 0));
  var C0 = T.ShaderChunk;
  C0.clipping_planes_pars_vertex += '\nuniform vec4 uTerr; uniform vec3 uFlat[' + TERR.N + '];\nfloat terrH(vec2 p) { if (uTerr.x == 0.0) return 0.0; float h = sin(p.x * 0.043 + uTerr.z) * cos(p.y * 0.051 + uTerr.w) + 0.5 * sin(p.x * 0.097 - p.y * 0.083 + uTerr.w) + 0.22 * sin(p.x * 0.21 + p.y * 0.19 + uTerr.z); float m = smoothstep(uTerr.y, uTerr.y + 24.0, length(p)); for (int i = 0; i < ' + TERR.N + '; i++) { vec3 f = uFlat[i]; if (f.z > 0.0) m *= smoothstep(f.z, f.z + 11.0, length(p - f.xy)); } return h * m * uTerr.x; }\n';
  // v2.5: viewMatrix를 쓰지 않음. three.js는 입자(Points)·스프라이트·그림자용 재질에는 viewMatrix를 넘겨주지 않아서(값이 0),
  // v1.5~v2.4에서는 입자·빛 번짐 스프라이트·이름표·그림자가 전부 카메라 한 점으로 뭉쳤음 → PC에서는 안 보이고, 아이폰에서는 화면 가운데 큰 흰 네모로 나옴.
  // 늘 넘어오는 modelMatrix·modelViewMatrix만 써서, 땅 높이만큼 '모델 안에서 위쪽'으로 올린 다음 원래 방식대로 그림.
  C0.clipping_planes_pars_vertex += '\nvec3 terrUp( float h ) { vec3 a = modelMatrix[ 0 ].xyz; vec3 b = modelMatrix[ 1 ].xyz; vec3 c = modelMatrix[ 2 ].xyz; return vec3( a.y / max( dot( a, a ), 1e-12 ), b.y / max( dot( b, b ), 1e-12 ), c.y / max( dot( c, c ), 1e-12 ) ) * h; }\n';
  C0.project_vertex = 'vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n\tmvPosition = instanceMatrix * mvPosition;\n#endif\n{ vec4 wpX = modelMatrix * mvPosition; mvPosition.xyz += terrUp( terrH( wpX.xz ) ); }\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;';
  C0.worldpos_vertex = C0.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition;\n\tworldPosition.y += terrH( worldPosition.xz );');
  // 비탈의 방향에 따라 밝기가 달라짐 (해를 보는 비탈은 밝게, 등진 비탈은 어둡게)
  C0.lights_lambert_vertex += '\n{ vec4 wpT = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n\twpT = instanceMatrix * wpT;\n#endif\nwpT = modelMatrix * wpT; float h0 = terrH( wpT.xz ); vec2 gT = vec2( terrH( wpT.xz + vec2( 1.5, 0.0 ) ) - h0, terrH( wpT.xz + vec2( 0.0, 1.5 ) ) - h0 ) / 1.5; float sl = clamp( 1.0 + ( gT.y * 0.6 - gT.x * 0.8 ) * 1.25, 0.6, 1.36 ) * mix( 0.88, 1.16, smoothstep( 0.0, 4.5, wpT.y ) ); float v1 = sin( wpT.x * 0.21 + wpT.z * 0.17 ), v2 = sin( wpT.x * 0.13 - wpT.z * 0.19 ); vec3 sv = sl * ( 1.0 + 0.07 * v1 ) * vec3( 1.0 + 0.05 * v2, 1.0, 1.0 - 0.05 * v2 ); vLightFront *= sv;\n#ifdef DOUBLE_SIDED\n\tvLightBack *= sv;\n#endif\n}';
  var sp = T.ShaderLib.sprite; sp.vertexShader = sp.vertexShader.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', 'vec4 wpS = modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); vec4 mvPosition = modelViewMatrix * vec4( terrUp( terrH( wpS.xz ) ), 1.0 );');
  T.Material.prototype.onBeforeCompile = function (sh) { terrUni(sh); if (typeof TOON !== 'undefined') softToon(sh); };
})();
function softToon(sh) { // v2.1: 나무·건물·바위의 밝은 면과 어두운 면이 또렷하게 나뉨
  var key = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();'; if (!sh.fragmentShader || sh.fragmentShader.indexOf(key) < 0) return;
  sh.uniforms.uSunK = TOON.k; sh.fragmentShader = 'uniform float uSunK;\n' + sh.fragmentShader.replace(key, '{ float tl = max( reflectedLight.directDiffuse.r, max( reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b ) ); float tn = tl / ( 3.0 * uSunK + 0.0001 ); float tq = 0.16 + 0.5 * smoothstep( 0.1, 0.24, tn ) + 0.42 * smoothstep( 0.46, 0.62, tn ); if ( tl > 0.001 ) reflectedLight.directDiffuse *= tq * 3.0 * uSunK / tl; }\n\t' + key);
}
function terrUni(sh) { sh.uniforms.uTerr = TERR.u; sh.uniforms.uFlat = TERR.f; }
function terrH(x, z) { // 셰이더의 terrH와 똑같은 계산 (카메라와 숫자 글씨 위치에 씀)
  var u = TERR.u.value; if (!u.x) return 0;
  var h = Math.sin(x * 0.043 + u.z) * Math.cos(z * 0.051 + u.w) + 0.5 * Math.sin(x * 0.097 - z * 0.083 + u.w) + 0.22 * Math.sin(x * 0.21 + z * 0.19 + u.z);
  function ss(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  var m = ss(u.y, u.y + 24, Math.hypot(x, z)), f = TERR.f.value; for (var i = 0; i < f.length; i++) if (f[i].z > 0) m *= ss(f[i].z, f[i].z + 11, Math.hypot(x - f[i].x, z - f[i].y));
  return h * m * u.x;
}
// 땅 모양: 촘촘한 원판 (높낮이가 부드럽게 나오도록). 그림 좌표는 예전 원판과 같음
function polarGeo(R, rings, segs) {
  var pos = [0, 0, 0], uv = [0.5, 0.5], nor = [0, 0, 1], idx = [], i, k;
  for (k = 1; k <= rings; k++) { var r = R * Math.pow(k / rings, 1.15); for (i = 0; i < segs; i++) { var a = i / segs * 6.283185, x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(x, y, 0); uv.push((x / R + 1) / 2, (y / R + 1) / 2); nor.push(0, 0, 1); } }
  for (i = 0; i < segs; i++) idx.push(0, 1 + i, 1 + (i + 1) % segs);
  for (k = 1; k < rings; k++) for (i = 0; i < segs; i++) { var a0 = 1 + (k - 1) * segs + i, a1 = 1 + (k - 1) * segs + (i + 1) % segs, b0 = a0 + segs, b1 = a1 + segs; idx.push(a0, b0, b1, a0, b1, a1); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
var GROUND_GEO = null;
function groundGeo() { return GROUND_GEO || (GROUND_GEO = polarGeo(230, 56, 112)); }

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
  slime:  { name: '슬라임', lv: 1, hp: 40, atk: 5, exp: 30, gold: 5, spd: 2.2, aggro: 9, size: 0.9, n: 42, r0: 30, r1: 56 },
  goblin: { name: '고블린', lv: 4, hp: 110, atk: 11, exp: 85, gold: 14, spd: 3.2, aggro: 12, size: 1.0, n: 36, r0: 62, r1: 90 },
  wolf:   { name: '늑대', lv: 8, hp: 220, atk: 20, exp: 190, gold: 30, spd: 4.6, aggro: 15, size: 1.2, n: 30, r0: 96, r1: 122 }
};
var VILLAGE_R = 24, WORLD_R = 128, MAX_LV = 400, BASE_SPD = 7; // 최대 레벨 400 (v1.0, 아버지 요청. 이야기는 Lv.300에서 끝나고 그 뒤는 밤 버티기·탑에서 올림)
function expNeed(lv) { return Math.floor(50 * Math.pow(lv, 1.4)); }
// ───────── 아이템 (장비·등급) ─────────
// 등급: 일반 → 고급 → 희귀 → 영웅 → 전설. 장비 단계(BANDS)는 필요 레벨. 전설은 기획서의 최종 무기 4개뿐
var GRADES = [{ n: '일반', c: '#dfe3ee', h: 0xdfe6f2 }, { n: '고급', c: '#7fd47a', h: 0x6fe07a }, { n: '희귀', c: '#5bb0ff', h: 0x4fa8ff }, { n: '영웅', c: '#c08bff', h: 0xb070ff }, { n: '전설', c: '#f3cf6b', h: 0xf3cf6b }];
var GM = [1, 1.25, 1.6, 2.1, 3], GPRICE = [1, 2.2, 5, 12, 0];
var BANDS = [1, 5, 10, 20, 35, 50, 70, 90, 120, 150, 180, 210, 240, 270];
var BAND_PRE = ['낡은', '강철', '기사의', '용사의', '미스릴', '룬', '용의', '마왕군의', '신전의', '별빛', '신의', '균열의', '차원의', '종말의'];
// 무기 공격력 배율 (v0.8.2 밸런스): 예전에는 모든 직업이 같은 숫자를 받아서 빨리 치는 암살자만 훨씬 셌음 → 느리게 치는 직업일수록 한 방이 세게
var W_MULT = { warrior: 1.7, mage: 2.6, archer: 1.35, assassin: 1 };
var W_NOUN = { warrior: '검', mage: '지팡이', archer: '활', assassin: '단검' };
var FINAL_W = { warrior: '뮬리르', mage: '드래곤 스탬프', archer: '아폴론의 활', assassin: '크라노스의 낫' };
var POTION = { price: 30, heal: 0.5, max: 10, cd: 5 }, INV_MAX = 30, DROP_RATE = 0.08;
var SLOT_NAME = { w: '무기', a: '갑옷', c: '장신구' };
function bandFor(lv) { var b = 0; for (var i = 0; i < BANDS.length; i++) if (BANDS[i] <= lv) b = i; return b; }
function isInt(v, lo, hi) { return v === Math.floor(v) && v >= lo && v <= hi; }
// 아이템 번호: w:직업:단계:등급 / a:단계:등급 / c:단계:등급 / w:직업:L(전설 최종 무기). 예전(v0.3) 번호 w:직업:t, a:t, c:t 도 읽음
function item(id, lv) {
  if (typeof id !== 'string') return null;
  var p = id.split(':'), s = p[0], o = { id: id }, b, g;
  if (s === 'w') {
    if (!JOBS[p[1]]) return null; o.job = p[1];
    if (p[2] === 'L' && p.length === 3) { o.slot = 'w'; o.legend = true; o.b = 13; o.g = 4; o.lv = 100; o.name = FINAL_W[o.job]; o.atk = Math.round((20 + (lv || 100) * 2.6) * W_MULT[o.job]); o.price = 0; o.sell = 0; o.desc = '공격력 +' + o.atk + ' · 레벨과 함께 강해짐 · ' + JOBS[o.job].name + ' 전용'; return o; }
    if (p.length !== 3 && p.length !== 4) return null;
    b = +p[2]; g = p.length === 4 ? +p[3] : b;
  } else if (s === 'a' || s === 'c') { if (p.length !== 2 && p.length !== 3) return null; b = +p[1]; g = p.length === 3 ? +p[2] : b; }
  else return null;
  if (!isInt(b, 0, BANDS.length - 1) || !isInt(g, 0, 3)) return null;
  var L = BANDS[b]; o.slot = s; o.b = b; o.g = g; o.lv = L;
  o.price = Math.round((40 + Math.pow(L, 1.6) * 6) * GPRICE[g] / 10) * 10; o.sell = Math.floor(o.price * 0.4);
  if (s === 'w') { o.atk = Math.round((3 + L * 1.3) * GM[g] * W_MULT[o.job]); o.name = BAND_PRE[b] + ' ' + W_NOUN[o.job]; o.desc = '공격력 +' + o.atk + ' · ' + JOBS[o.job].name + ' 전용'; }
  else if (s === 'a') { o.def = Math.round((2 + L * 0.8) * GM[g]); o.hp = Math.round((10 + L * 7) * GM[g]); o.name = BAND_PRE[b] + ' 갑옷'; o.desc = '방어력 +' + o.def + ' · 체력 +' + o.hp; }
  else { o.spd = Math.min(24, 3 + b + g * 2); o.crit = g >= 2 ? (g - 1) * 3 : 0; o.name = BAND_PRE[b] + ' 반지'; o.desc = '이동 속도 +' + o.spd + '%' + (o.crit ? ' · 치명타 +' + o.crit + '%' : ''); }
  return o;
}
function calcStats(c) {
  var r = RACES[c.race], j = JOBS[c.job], g = c.lv - 1, e = c.eq || {}, en = c.enh || {}, ad = advInfo(c);
  var w = item(e.w, c.lv), a = item(e.a), ac = item(e.c);
  if (w && w.job !== c.job) w = null;
  function E(s) { return 1 + 0.06 * (en[s] || 0); } // 강화 1단계마다 그 칸 장비 +6%
  var st = {
    maxHp: Math.round((j.hp * r.hp * (1 + 0.10 * g) + (a ? a.hp * E('a') : 0)) * ad.hp),
    atk: (j.atk * r.atk * (1 + 0.08 * g) + (w ? w.atk * E('w') : 0)) * ad.atk,
    def: (j.def * r.def + 0.6 * g + (a ? a.def * E('a') : 0)) * ad.def,
    spd: BASE_SPD * r.spd * (1 + (ac ? ac.spd * E('c') : 0) / 100) * ad.spd,
    crit: (j.crit || 0) + (ac ? ac.crit / 100 : 0) + ad.crit
  };
  // 능력 카드와 펫 보너스 (v0.9)
  st.maxHp = Math.round(st.maxHp * (1 + 0.10 * pk('hp', c) + petB(c, 'hp'))); st.atk *= (1 + 0.08 * pk('atk', c)) * (1 + petB(c, 'atk'));
  st.spd *= 1 + 0.05 * pk('spd', c) + petB(c, 'spd'); st.crit += 0.06 * pk('crit', c) + petB(c, 'crit'); st.def *= 1 + 0.10 * pk('def', c);
  return st;
}

// ───────── 저장 ─────────
var SAVE_KEY = 'lof-save';
var C = null; // {race, job, lv, exp, gold}
function load() { try { var s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && RACES[s.race] && JOBS[s.job]) { s.lv = Math.max(1, Math.min(MAX_LV, s.lv | 0)); s.exp = Math.max(0, s.exp | 0); s.gold = Math.max(0, Math.floor(+s.gold || 0)); return ensure(s); } } catch (e) {} return null; }
function save() { try { if (C) localStorage.setItem(SAVE_KEY, JSON.stringify(C)); } catch (e) {} }
var opt = { snd: true, gfx: 'high' };
try { var o = JSON.parse(localStorage.getItem('lof-opt')); if (o) opt = o; } catch (e) {}
if (['high', 'mid', 'low'].indexOf(opt.gfx) < 0) opt.gfx = 'high';
// ───────── v3.0: ⚡ 속도 엔진 — 화면이 절대 버벅이지 않게 스스로 조절함 ─────────
// 「자동」(기본): 1초마다 화면 빠르기를 재서 ① 해상도 ② 풀·나무·몬스터를 그리는 거리와 양 ③ 그래픽 단계 순서로 조금씩 내리고, 여유가 생기면 다시 올림
if (opt.v3 !== 1) { opt.v3 = 1; opt.auto = true; opt.gfx = 'mid'; opt.gfxLock = false; delete opt.noHigh; }
var PERF = { k: 1, rs: 1, mobFar: 60, fn: 0, acc: 0, n: 0, slow: 0, good: 0, bad: 0, hold: 3, upLock: 0, upWait: 20, probe: 0, plv: 0, lv: 0, lookT: 0, pend: 0, fps: 60, cap30: 0, capN: 0, sweepT: 0, lodT: 0 };
function perfPR() { var cap = opt.gfx === 'low' ? 1.1 : 1.75, pr = Math.min(window.devicePixelRatio || 1, cap) * PERF.rs; return Math.max(0.55, Math.round(pr * 20) / 20); }
function perfApply() { // k(양)·rs(해상도)가 바뀌었을 때 실제로 반영
  PERF.mobFar = opt.gfx === 'low' ? 30 + 8 * PERF.k : 32 + 18 * PERF.k;
  if (typeof renderer !== 'undefined' && Math.abs(renderer.getPixelRatio() - perfPR()) > 0.01) { renderer.setPixelRatio(perfPR()); resize(); }
  if (typeof grassCount === 'function') grassCount(); if (typeof carpetStep === 'function') carpetStep(); if (typeof natT !== 'undefined') natT = 0;
}
function perfTier(g) { opt.gfx = g; saveOpt(); applyGfx(); PERF.hold = 4; PERF.slow = PERF.good = PERF.bad = 0; }
function perfSweep() { // 그림자는 「최고」에서만 건물·바위도 드리움. 「좋게」에서는 영웅·몬스터·펫만 (그림자용으로 한 번 더 그리는 양이 절반 아래로 줄어듦)
  var on = opt.gfx === 'high', i;
  if (P && P.mesh) P.mesh.userData.chr = 1; for (i = 0; i < mobs.length; i++) mobs[i].mesh.userData.chr = 1;
  if (petMesh) petMesh.userData.chr = 1; if (mountMesh) mountMesh.userData.chr = 1; for (var pk8 in PEERS) if (PEERS[pk8].mesh) PEERS[pk8].mesh.userData.chr = 1;
  for (i = 0; i < scene.children.length; i++) { var o = scene.children[i]; if (o.userData.chr || o.userData.peer || o.isSkinnedMesh) continue; perfSweepO(o, on); }
}
function perfSweepO(o, on) { if (o.userData.chr || o.userData.glb) return; if (o.isMesh && !o.isSkinnedMesh && !o.userData.natc) { if (o.userData.cs0 == null) o.userData.cs0 = o.castShadow ? 1 : 0; if (o.userData.cs0) o.castShadow = on; } var c = o.children; for (var i = 0; i < c.length; i++) perfSweepO(c[i], on); }
function perfTick(rdt) {
  if (playing && (PERF.sweepT -= rdt) <= 0) { PERF.sweepT = 2.5; perfSweep(); } // rdt = 실제로 지난 시간(초). 프레임마다 부름
  if (PERF.lookT > 0) PERF.lookT -= rdt; if (PERF.pend && !perfBusy()) { PERF.pend = 0; perfApply(); }
  PERF.fn++; if (!playing || paused || opt.gov === false || document.hidden) { PERF.acc = PERF.n = 0; return; }
  if (rdt > 0.25) { if ((PERF.hitch = (PERF.hitch || 0) + 1) < 4) { PERF.acc = PERF.n = 0; return; } if (rdt > 3) return; } else PERF.hitch = 0; // 잠깐 멈춘 것(지역 이동·앱 전환)은 세지 않음. 계속 느리면 진짜 느린 것
  if (PERF.hold > 0) { PERF.hold -= rdt; PERF.acc = PERF.n = 0; return; }
  PERF.acc += rdt; PERF.n++; if (PERF.upLock > 0) PERF.upLock -= rdt;
  if (PERF.acc < 1) return;
  var f = PERF.n / PERF.acc; PERF.acc = PERF.n = 0; PERF.fps = f;
  var lo = PERF.cap30 ? 25 : 49, hi = PERF.cap30 ? 99 : 57.5, ch = false, top = PLV.length - 1;
  if (PERF.probe > 0) { // 방금 올려 봤는데 느려지면 바로 되돌리고 한동안 다시 안 올림
    PERF.probe--; if (f < lo) { perfLv(PERF.plv); PERF.probe = 0; PERF.upLock = PERF.upWait; PERF.upWait = Math.min(600, PERF.upWait * 2); perfSet(); return; }
  }
  if (f < lo) {
    PERF.good = 0; PERF.slow++;
    // 절전 모드 등으로 화면이 초당 30장에 묶인 폰: 줄여도 안 빨라지므로 괜히 화질만 깎지 않음
    if (!PERF.cap30 && f > 27.5 && f < 31.5) { if (++PERF.capN >= 4 && PERF.lv >= 2) { PERF.cap30 = 1; perfLv(1); perfSet(); return; } } else PERF.capN = 0;
    // v3.1: 한 번 느렸다고 바로 내리지 않음(카메라를 돌릴 때 잠깐 느려지는 것 때문에 화질이 오르내리지 않게). 아주 느릴 때만 바로 내림
    var hard = f < lo * 0.7;
    if (PERF.slow >= (hard ? 1 : 2)) {
      PERF.slow = 0;
      if (PERF.lv < top) { perfLv(PERF.lv + 1); ch = true; }
      else if (f < (PERF.cap30 ? 20 : 30) && ++PERF.bad >= 4 && opt.auto && opt.gfx !== 'low') { PERF.bad = 0; if (opt.gfx === 'high') opt.noHigh = 1; perfLv(3); perfTier(opt.gfx === 'high' ? 'mid' : 'low'); return; }
    }
    if (opt.gfx === 'high' && opt.auto && PERF.lv >= 4) { opt.noHigh = 1; perfLv(1); perfTier('mid'); return; } // 「최고」가 버거우면 바로 「좋게」로
  } else {
    PERF.slow = 0; PERF.bad = 0; if (f >= hi) PERF.good++; else PERF.good = 0;
    if (PERF.good >= 6 && PERF.upLock <= 0) {
      // v3.1: 놀이 도중에는 풀·나무·몬스터 양만 다시 올림. 선명도(해상도)는 지역을 옮길 때만 올림(perfCalm) — 화면 픽셀이 갑자기 바뀌는 것이 눈에 띄어서
      if (PERF.lv > 0) { if (PLV[PERF.lv - 1][1] === PERF.rs) { PERF.plv = PERF.lv; perfLv(PERF.lv - 1); ch = true; } }
      else if (opt.auto && opt.gfx === 'mid' && !opt.noHigh && PERF.good >= 10) { perfTier('high'); return; }
      else if (opt.auto && opt.gfx === 'low' && PERF.good >= 12 && !PERF.triedMid) { PERF.triedMid = 1; perfTier('mid'); return; }
      if (ch) { PERF.probe = 3; PERF.good = 0; }
    }
  }
  if (ch) perfSet();
}
// v3.1: 화질 단계표 [양 k, 선명도 rs] — 한 칸씩만 움직임
var PLV = [[1, 1], [0.8, 1], [0.8, 0.88], [0.6, 0.88], [0.6, 0.76], [0.45, 0.76], [0.3, 0.7], [0.3, 0.64]];
function perfLv(n) { PERF.lv = Math.max(0, Math.min(PLV.length - 1, n | 0)); PERF.k = PLV[PERF.lv][0]; PERF.rs = PLV[PERF.lv][1]; }
function perfBusy() { return typeof look !== 'undefined' && (look.id !== null || PERF.lookT > 0); } // 카메라를 돌리는 중 + 놓고 1.5초
function perfSet() { if (perfBusy()) PERF.pend = 1; else { PERF.pend = 0; perfApply(); } } // 돌리는 중에는 화질을 바꾸지 않고, 손을 뗀 뒤에 바꿈
function perfCalm() { // 지역을 옮길 때(어차피 화면이 바뀌는 순간): 요즘 빨랐으면 한 칸 올려 봄
  if (opt.gov === false || !(PERF.lv > 0) || PERF.fps < (PERF.cap30 ? 28 : 55) || PERF.upLock > 0) return;
  PERF.plv = PERF.lv; perfLv(PERF.lv - 1); PERF.probe = 3; PERF.good = 0; PERF.hold = 3; perfApply();
}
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
var FOG_N = 95, FOG_F = 300; // 안개가 시작하는 곳·끝나는 곳 (v2.1: 더 멀리 → 덜 뿌옇게)
scene.fog = new T.Fog(0x2a2f6e, FOG_N, FOG_F);
var farM = [], envQ = []; // 진짜 모델로 바꿀 것들 (v1.0)
var camera = new T.PerspectiveCamera(58, 1, 0.3, 500);
function applyGfx() {
  var hi = opt.gfx !== 'low'; // 최고(빛 번짐+그림자) · 좋게(그림자) · 가볍게
  if (groundPaint.list) groundPaint.list.forEach(function (m) { m.needsUpdate = true; });
  renderer.setPixelRatio(perfPR()); PERF.mobFar = opt.gfx === 'low' ? 30 + 8 * PERF.k : 32 + 18 * PERF.k; PERF.sweepT = 0;
  renderer.shadowMap.enabled = hi; renderer.shadowMap.type = opt.gfx === 'high' ? T.PCFSoftShadowMap : T.PCFShadowMap; // 「좋게」는 가벼운 그림자 계산
  if (sun) { sun.castShadow = hi; var sz = opt.gfx === 'high' ? 2048 : 1024, sr = opt.gfx === 'high' ? 34 : 23, sc = sun.shadow.camera; if (sc.right !== sr) { sc.left = -sr; sc.right = sr; sc.top = sr; sc.bottom = -sr; sc.updateProjectionMatrix(); } if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } }
  $('vig').style.display = opt.gfx === 'low' ? 'none' : '';
  scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
  resize(); gfxModels(); if (typeof grassCount === 'function') grassCount(); if (typeof terrSet === 'function' && typeof REG === 'number') terrSet(REG);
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
var HEMI0 = 0.72, SUN0 = 1.0; // 기본 빛 세기 (v2.0에서 더 밝고 따뜻하게)
var hemi = new T.HemisphereLight(0xb4b0ff, 0x4a5a48, HEMI0); scene.add(hemi);
var sun = new T.DirectionalLight(0xffdcae, SUN0); sun.position.set(-40, 55, 30);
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

var _pre = scene.children.slice();
// 땅: 마을 돌바닥 → 슬라임 들판 → 고블린 숲 → 늑대 언덕
(function ground() {
  var tex = canvasTex(1024, 1024, function (g, w, h) {
    var cx = w / 2, sc = w / (2 * 230);
    function ring(r, col) { g.fillStyle = col; g.beginPath(); g.arc(cx, cx, r * sc, 0, 6.283); g.fill(); }
    g.fillStyle = '#3f4540'; g.fillRect(0, 0, w, h);
    ring(128, '#4f5346'); ring(93, '#245a33'); ring(59, '#3f8a3f'); ring(VILLAGE_R + 3, '#59a04a'); ring(VILLAGE_R, '#7c7568');
    for (var i = 0; i < 9000; i++) { var x = srand() * w, y = srand() * h; g.fillStyle = srand() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(x, y, 3, 3); }
    // 마을 돌바닥 무늬 + 네 방향 길
    g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 1;
    for (var r = 3; r < VILLAGE_R; r += 3) { g.beginPath(); g.arc(cx, cx, r * sc, 0, 6.283); g.stroke(); }
    g.fillStyle = 'rgba(176,150,110,.75)';
    g.fillRect(cx - 3 * sc, 0, 6 * sc, h); g.fillRect(0, cx - 3 * sc, w, 6 * sc);
  });
  var m = new T.Mesh(groundGeo(), groundPaint(new T.MeshLambertMaterial({ map: tex }), 0)); m.renderOrder = -5; m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  // 바깥 산
  var mm = mat(0x3a3f66), sm = mat(0xdfe6ff);
  for (var i = 0; i < 26; i++) {
    var a = i / 26 * 6.283 + srand() * 0.1, R = 190 + srand() * 24, hh = 55 + srand() * 55;
    var c = new T.Mesh(new T.ConeGeometry(30 + srand() * 14, hh, 6), mm); c.position.set(Math.cos(a) * R, hh / 2 - 2, Math.sin(a) * R); scene.add(c); farM.push(c);
    var s = new T.Mesh(new T.ConeGeometry(9, hh * 0.28, 6), sm); s.position.set(c.position.x, hh * 0.86 - 2, c.position.z); scene.add(s); s.userData.cap = 1; farM.push(s);
  }
})();

var solids = []; // {x,z,r} 부딪히는 것
function tree(x, z, s, dark) {
  var g = new T.Group();
  var t = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.5 * s, 2.2 * s, 6), mat(0x6b4a2b)); t.position.y = 1.1 * s; t.castShadow = true; g.add(t);
  var lm = mat(dark ? 0x1f5a34 : 0x3f9a4a);
  for (var i = 0; i < 3; i++) { var c = new T.Mesh(new T.ConeGeometry((2.2 - i * 0.5) * s, 2.4 * s, 7), lm); c.position.y = (2.8 + i * 1.4) * s; c.castShadow = true; g.add(c); }
  g.position.set(x, 0, z); scene.add(g); solids.push({ x: x, z: z, r: 0.7 * s }); envQ.push({ t: 'tree', o: g, x: x, z: z, s: s, v: dark ? 0 : 1 });
}
function rock(x, z, s) { var r = new T.Mesh(new T.DodecahedronGeometry(s, 0), mat(0x7d8296)); r.position.set(x, s * 0.45, z); r.rotation.set(srand() * 3, srand() * 3, srand() * 3); r.castShadow = true; scene.add(r); solids.push({ x: x, z: z, r: s * 0.9 }); envQ.push({ t: 'rock', o: r, x: x, z: z, s: s * 0.75 }); }
function house(x, z, rot, wall, roof) {
  var g = new T.Group();
  var b = box(6, 4, 5, mat(wall)); b.position.y = 2; b.receiveShadow = true; g.add(b);
  var r = new T.Mesh(new T.ConeGeometry(5.2, 3, 4), mat(roof)); r.position.y = 5.5; r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.86); r.castShadow = true; g.add(r);
  var d = box(1.3, 2.3, 0.2, mat(0x5a3a1c)); d.position.set(0, 1.15, 2.55); g.add(d);
  var wm = new T.MeshBasicMaterial({ color: 0xffe08a });
  [-1.9, 1.9].forEach(function (wx) { var w = new T.Mesh(new T.BoxGeometry(1, 1, 0.15), wm); w.position.set(wx, 2.4, 2.52); g.add(w); });
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); var sol = { x: x, z: z, r: 3.6 }; solids.push(sol); envQ.push({ t: 'house', o: g, x: x, z: z, rot: Math.atan2(-x, -z), i: house.n = (house.n | 0) + 1, sol: sol });
}
var crystal, sparks, shopGems = [], SHOP = { x: 9.5, z: 9.5 }, shopKeeperAt = null;
(function village() {
  // 가운데 분수 + 떠 있는 수정
  var base = new T.Mesh(new T.CylinderGeometry(3.4, 3.8, 0.9, 20), mat(0x6c6e88)); base.position.y = 0.45; base.castShadow = true; base.receiveShadow = true; scene.add(base);
  var water = new T.Mesh(new T.CylinderGeometry(3, 3, 0.2, 20), new T.MeshBasicMaterial({ color: 0x3f9fd8, transparent: true, opacity: 0.75 })); water.position.y = 0.88; scene.add(water);
  crystal = new T.Mesh(new T.OctahedronGeometry(1.1, 0), new T.MeshLambertMaterial({ color: 0x6a58d8, emissive: 0x2a2060 })); // 스스로 빛나는 흰 덩어리로 보이지 않게 (v2.3.2) crystal.position.y = 3.2; scene.add(crystal);
  var pl = new T.PointLight(0x9f8bff, 0.6, 26); pl.position.y = 3.4; scene.add(pl);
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

var r0Objs = scene.children.filter(function (o) { return _pre.indexOf(o) < 0; }), solids0 = solids; // 초보자 마을 지역의 물건들 (다른 지역에 가면 숨김)

// ───────── 캐릭터 모델 ─────────
function buildHero(c) { return cosDress(buildHero0(c), c); }
function buildHero0(c) {
  var gh = glbHero(c); if (gh) return gh; // 진짜 3D 모델이 준비됐으면 그걸 씀 (v0.8)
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
  heroExtras(g, c);
  return g;
}

// ───────── 몬스터 모델 ─────────
function buildMob(kind, color, mk) {
  var gm = glbMob(mk || KMDL[kind], color); if (gm) return gm; // 진짜 3D 모델 (v0.8)
  var g = new T.Group(), body = new T.Group(); g.add(body);
  var eyeM = new T.MeshBasicMaterial({ color: 0x15121f }), u = { body: body };
  if (kind === 'slime') {
    var s = new T.Mesh(new T.SphereGeometry(0.9, 14, 10), new T.MeshLambertMaterial({ color: color != null ? color : 0x2fc46e, transparent: true, opacity: 0.92 })); s.scale.y = 0.72; s.position.y = 0.62; s.castShadow = true; body.add(s);
    [-0.3, 0.3].forEach(function (x) { var e = new T.Mesh(new T.SphereGeometry(0.11, 6, 5), eyeM); e.position.set(x, 0.8, 0.74); body.add(e); });
  } else if (kind === 'goblin') {
    var gm = mat(color != null ? color : 0x6f9a3a), cm = mat(0x6b4a2b);
    var t = box(0.8, 0.8, 0.5, cm); t.position.y = 1.1; body.add(t);
    var h = box(0.75, 0.65, 0.7, gm); h.position.y = 1.85; body.add(h);
    [-1, 1].forEach(function (sg) { var ear = new T.Mesh(new T.ConeGeometry(0.14, 0.55, 4), gm); ear.position.set(sg * 0.58, 1.9, 0); ear.rotation.z = -sg * 1.4; body.add(ear); var e = new T.Mesh(new T.BoxGeometry(0.14, 0.1, 0.03), new T.MeshBasicMaterial({ color: 0xffe14a })); e.position.set(sg * 0.18, 1.92, 0.36); body.add(e); });
    u.legL = new T.Group(); u.legR = new T.Group();
    [[u.legL, -0.2], [u.legR, 0.2]].forEach(function (p) { p[0].position.set(p[1], 0.7, 0); var l = box(0.3, 0.7, 0.34, gm); l.position.y = -0.35; p[0].add(l); body.add(p[0]); });
    u.armR = new T.Group(); u.armR.position.set(0.55, 1.45, 0); var a = box(0.26, 0.75, 0.3, gm); a.position.y = -0.37; u.armR.add(a);
    var club = new T.Mesh(new T.CylinderGeometry(0.16, 0.09, 1.1, 6), cm); club.position.set(0, -0.7, 0.45); club.rotation.x = Math.PI / 2; u.armR.add(club); body.add(u.armR);
  } else if (kind === 'golem') {
    var sm = mat(color != null ? color : 0x8a8a96), sd = mat(0x4a4a56), glow = new T.MeshBasicMaterial({ color: 0xffd04a });
    var gt = box(1.7, 1.6, 1.1, sm); gt.position.y = 1.95; body.add(gt);
    var gh = box(0.85, 0.7, 0.8, sm); gh.position.y = 3.1; body.add(gh);
    [-0.2, 0.2].forEach(function (x) { var e = new T.Mesh(new T.BoxGeometry(0.16, 0.12, 0.04), glow); e.position.set(x, 3.15, 0.41); body.add(e); });
    var core = new T.Mesh(new T.OctahedronGeometry(0.3, 0), glow); core.position.set(0, 2.05, 0.58); body.add(core);
    u.legL = new T.Group(); u.legR = new T.Group();
    [[u.legL, -0.45], [u.legR, 0.45]].forEach(function (p) { p[0].position.set(p[1], 1.15, 0); var l = box(0.62, 1.15, 0.72, sd); l.position.y = -0.57; p[0].add(l); body.add(p[0]); });
    u.armR = new T.Group(); u.armR.position.set(1.2, 2.6, 0); var ga = box(0.6, 1.7, 0.66, sm); ga.position.y = -0.8; u.armR.add(ga); body.add(u.armR);
    var gl2 = box(0.6, 1.7, 0.66, sm); gl2.position.set(-1.2, 1.8, 0); body.add(gl2);
  } else if (kind === 'wisp') {
    var wc = color != null ? color : 0x9fdcff;
    var orb = new T.Mesh(new T.SphereGeometry(0.55, 12, 10), new T.MeshBasicMaterial({ color: wc })); orb.position.y = 1.5; body.add(orb);
    var halo = new T.Mesh(new T.SphereGeometry(0.9, 12, 10), new T.MeshBasicMaterial({ color: wc, transparent: true, opacity: 0.28, depthWrite: false })); halo.position.y = 1.5; body.add(halo);
    [-0.2, 0.2].forEach(function (x) { var e = new T.Mesh(new T.SphereGeometry(0.09, 6, 5), eyeM); e.position.set(x, 1.6, 0.5); body.add(e); });
    [-1, 1].forEach(function (sg) { var wing = new T.Mesh(new T.ConeGeometry(0.22, 0.9, 4), new T.MeshBasicMaterial({ color: wc, transparent: true, opacity: 0.6 })); wing.position.set(sg * 0.8, 1.6, -0.1); wing.rotation.z = sg * 1.3; body.add(wing); });
    u.float = true;
  } else {
    var wm = mat(color != null ? color : 0x6d7186), wd = mat(0x4a4d60);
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
var P = { x: 0, z: 15, rot: Math.PI, hp: 1, st: null, mesh: null, atkCd: 0, swing: 0, lastHurt: 99, dead: 0, moving: false };
var mobs = [], projs = [], fx = [];
var CAM_FOUNT = [{ x: 0, z: 0, r: 4.2, h: 7 }];
var cam = { yaw: Math.PI, pitch: 0.32, dist: 11 }; // v2.2: 조금 더 가까이·낮게 (영웅이 더 크게, 먼 풍경이 더 보이게)
var playing = false, paused = false, tNow = 0, shake = 0, potCd = 0;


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
    sp.userData.set = function (t) { // v3.1: 이름이 길면 이름표가 옆으로 늘어남 (아주 길면 이름표 끝만 …)
      var g = cv.getContext('2d'); g.font = '26px Jua, sans-serif'; var ch = Array.from(String(t)), W = 1024;
      if (g.measureText(t).width > W - 24) { while (ch.length > 4 && g.measureText(ch.join('') + '…').width > W - 24) ch.pop(); t = ch.join('') + '…'; }
      var w = Math.max(256, Math.min(W, Math.ceil(g.measureText(t).width) + 24)); if (cv.width !== w) { cv.width = w; tex.dispose(); } sp.scale.x = 4.6 * w / 256;
      g = cv.getContext('2d'); g.clearRect(0, 0, w, 48); g.font = '26px Jua, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.85)'; g.fillStyle = '#f3cf6b'; g.strokeText(t, w / 2, 32); g.fillText(t, w / 2, 32); tex.needsUpdate = true; };
    return sp;
  }
  function dress(o) {
    if (o.mesh) scene.remove(o.mesh);
    o.mesh = buildHero({ race: o.race, job: o.job, wg: o.wg, adv: o.adv, cos: o.cos }); o.mesh.position.set(o.x, 0, o.z); o.mesh.rotation.y = o.f; scene.add(o.mesh); COSL.forEach(function (e) { if (e.g === o.mesh) e.peer = o; });
    o.tag = tagSprite(); o.mesh.add(o.tag); o.tag.userData.set((o.name ? o.name + ' · ' : '') + 'Lv.' + o.lv + ' ' + (o.name ? '' : RACES[o.race].name + ' ') + advInfo(o).name);
  }
  function recv(d) {
    if (!d || typeof d !== 'object' || typeof d.i !== 'string' || d.i === id || d.i.length > 16 || !d.t) return;
    var key = d.i + ':' + d.q; if (N.seen[key]) return; N.seen[key] = 1; if (++N.seenN > 600) { N.seen = {}; N.seenN = 0; }
    var o = PEERS[d.i];
    if (d.t === 'st') {
      if (!RACES[d.r] || !JOBS[d.j] || !num(d.x, -WORLD_R, WORLD_R) || !num(d.z, -WORLD_R, WORLD_R) || !num(d.f, -10, 10) || !num(d.l, 1, MAX_LV)) return;
      if (!o) { if (Object.keys(PEERS).length >= 30) return; o = PEERS[d.i] = { x: d.x, z: d.z, f: d.f, race: d.r, job: d.j, lv: d.l, wg: Math.max(0, Math.min(4, d.g | 0)), adv: Math.max(0, Math.min(2, d.a | 0)), br: d.b === 'b' ? 'b' : 'a', rg: d.rg | 0, walk: 0, swing: 0, cos: cosParse(d.co), cs0: typeof d.co === 'string' ? d.co : '' }; dress(o); pill(); if ((d.rg | 0) === REG) msg('👥 ' + RACES[d.r].name + ' ' + JOBS[d.j].name + '이(가) 근처에 있음', 2); }
      else if (o.race !== d.r || o.job !== d.j || o.lv !== d.l || o.wg !== (d.g | 0) || o.adv !== (d.a | 0) || o.br !== (d.b === 'b' ? 'b' : 'a')) { o.race = d.r; o.job = d.j; o.lv = d.l; o.wg = Math.max(0, Math.min(4, d.g | 0)); o.adv = Math.max(0, Math.min(2, d.a | 0)); o.br = d.b === 'b' ? 'b' : 'a'; dress(o); }
      var nm = typeof d.n === 'string' ? cleanName(d.n) : (o.name || ''); if (nm !== (o.name || '')) { o.name = nm; dress(o); }
      var co = typeof d.co === 'string' ? d.co : ''; if (co !== (o.cs0 || '')) { o.cs0 = co; o.cos = cosParse(co); dress(o); } o.fy = d.fy ? 1 : 0;
      o.rg = d.rg | 0; o.mesh.visible = o.rg === REG;
      o.tx = d.x; o.tz = d.z; o.tf = d.f; o.m = d.m ? 1 : 0; o.dead = d.D ? 1 : 0; o.last = performance.now(); o.ce = num(d.ce, 1, 1e14) ? d.ce : 0; o.cs = num(d.cs, 0, 99999) ? Math.floor(d.cs) : 0; if (o.ce) ctSeen(o);
    } else if (!o || o.rg !== REG) { return;
    } else if (d.t === 'sk') {
      if (num(d.x, -WORLD_R, WORLD_R) && num(d.z, -WORLD_R, WORLD_R) && num(d.r, 0, 30) && Math.hypot(d.x - P.x, d.z - P.z) < 70) { o.swing = 0.28; heroAct(o.mesh.userData, 'skill'); ringFx(d.x, d.z, (d.c | 0) || 0xffffff, d.r * 1.7); peerAssist(o, d.x, d.z, 0, d.r); }
    } else if (d.t === 'a') {
      if (!num(d.x, -WORLD_R, WORLD_R) || !num(d.z, -WORLD_R, WORLD_R) || !num(d.f, -10, 10)) return;
      o.last = performance.now(); o.swing = 0.28; heroAct(o.mesh.userData, 'atk'); o.tf = d.f; o.mesh.rotation.y = d.f; peerAssist(o, d.x, d.z, d.f, 0);
      if (Math.hypot(d.x - P.x, d.z - P.z) > 70) return;
      var j = JOBS[o.job];
      if (j.melee) slashFx(d.x, d.z, d.f, j.range, o.job === 'assassin' ? 0xb9a8ff : 0xffffff);
      else shoot(o.job, d.x, d.z, d.f, num(d.k, 0, mobs.length - 1) && !mobs[d.k | 0].dead ? mobs[d.k | 0] : null, true);
    } else if (d.t === 'rv') { if (d.to === id) reviveMe(o);
    } else if (d.t === 'em') {
      if (num(d.e, 0, EMO.length - 1)) { if (o.emo) o.mesh.remove(o.emo); o.emo = emoSprite(EMO[d.e | 0]); o.mesh.add(o.emo); o.emoT = 2.6; if (EMO_AN[d.e | 0]) heroDo(o.mesh.userData, EMO_AN[d.e | 0][0], 1.2, EMO_AN[d.e | 0][1], 2.4); }
    } else if (d.t === 'mh' && !soloReg()) {
      if (!num(d.k, 0, mobs.length - 1) || !num(d.d, 1, 100000)) return;
      hurtMob(mobs[d.k | 0], d.d, !!d.c, true);
    }
  }
  function tick(dt) {
    if (!N.started) return;
    var now = performance.now();
    for (var k in PEERS) {
      var o = PEERS[k];
      if (now - o.last > 8000) { scene.remove(o.mesh); if (o.mnt) scene.remove(o.mnt); delete PEERS[k]; pill(); continue; }
      var dx = o.tx - o.x, dz = o.tz - o.z;
      if (Math.hypot(dx, dz) > 30) { o.x = o.tx; o.z = o.tz; } else { o.x += dx * Math.min(1, dt * 8); o.z += dz * Math.min(1, dt * 8); }
      var dr = o.tf - o.mesh.rotation.y; while (dr > Math.PI) dr -= 6.283; while (dr < -Math.PI) dr += 6.283;
      o.mesh.rotation.y += dr * Math.min(1, dt * 12); o.mesh.position.set(o.x, 0, o.z);
      var u = o.mesh.userData, mv = o.m && !o.dead; if (mv) o.walk += dt * 11;
      var w = mv ? Math.sin(o.walk) * 0.75 : 0;
      u.legL.rotation.x = w; u.legR.rotation.x = -w; u.armL.rotation.x = -w * 0.7;
      if (o.swing > 0) { o.swing -= dt; u.armR.rotation.x = JOBS[o.job].melee ? -2.4 + (1 - Math.max(0, o.swing) / 0.28) * 2.6 : -1.5; } else u.armR.rotation.x = w * 0.7;
      u.body.rotation.x = o.dead ? 1.5 : 0; o.mesh.visible = o.rg === REG; if (o.mesh.visible) heroAnim(u, mv, o.dead, false, false, dt); o.tag.visible = Math.hypot(o.x - P.x, o.z - P.z) < 60;
    }
    if (upCount() > 0) {
      N.sendT -= dt;
      if (N.sendT <= 0) { N.sendT = P.moving ? 0.2 : 1; send({ t: 'st', n: (C.name || '').length > 40 && (N.nmN = (N.nmN | 0) + 1) % 6 ? undefined : C.name || '', r: C.race, j: C.job, l: C.lv, g: myWg(), rg: REG, a: C.adv, b: C.br, x: +P.x.toFixed(1), z: +P.z.toFixed(1), f: +P.rot.toFixed(2), m: P.moving ? 1 : 0, D: P.dead > 0 ? 1 : 0, co: cosStr(C), fy: flying() ? 1 : 0, ce: ctOn() ? CT.end : 0, cs: CT.score }); }
    }
  }
  return { start: start, send: send, tick: tick, recv: recv, label: label, get id() { return id; }, redress: function (key) { for (var k in PEERS) if (JMDL[PEERS[k].job] === key) dress(PEERS[k]); } };
})();

// ───────── HUD ─────────
var msgT = 0;
function msg(t, sec) { var e = $('msg'); e.textContent = t; e.style.opacity = 1; msgT = sec || 2; }
function hud() {
  if (!C) return;
  var need = expNeed(C.lv);
  $('who').textContent = (C.name ? C.name + ' · ' : '') + (C.title ? '「' + C.title + '」 ' : '') + 'Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + advInfo(C).name;
  $('hpB').firstChild.style.width = Math.max(0, P.hp / P.st.maxHp * 100) + '%';
  $('hpB').lastChild.textContent = Math.ceil(Math.max(0, P.hp)) + ' / ' + P.st.maxHp;
  $('xpB').firstChild.style.width = (C.lv >= MAX_LV ? 100 : C.exp / need * 100) + '%';
  $('xpB').lastChild.textContent = C.lv >= MAX_LV ? '최고 레벨' : '경험치 ' + C.exp + ' / ' + need;
  $('gold').textContent = '🪙 ' + C.gold.toLocaleString(); gemHud();
  $('potN').textContent = C.pot;
}
var zoneNow = '';
function zoneName() {
  var r = Math.hypot(P.x, P.z), R = REGIONS[REG];
  if (REG === TOWER) return '🗼 시련의 탑 · ' + towerF + '층 (최고 ' + C.st.t + '층)';
  if (REG === CAMP) return '🔥 밤 버티기 · 최고 ' + C.st.nt + '번의 밤';
  if (REG !== 0) return R.icon + ' ' + R.name + (r < SAFE ? ' · 안전한 곳' : R.trial ? '' : ' · Lv.' + R.lv[0] + '~' + R.lv[1]);
  return r < VILLAGE_R ? '🏘️ 초보자 마을 · 안전한 곳' : r < 59 ? '🌿 슬라임 들판 · Lv.1' : r < 93 ? '🌲 고블린 숲 · Lv.4' : '⛰️ 늑대 언덕 · Lv.8';
}
var v3 = new T.Vector3();
function floatText(x, y, z, text, cls) {
  v3.set(x, y + terrH(x, z), z).project(camera); if (v3.z > 1) return;
  var b = document.createElement('b'); b.textContent = text; if (cls) b.className = cls;
  b.style.left = (v3.x * 0.5 + 0.5) * window.innerWidth + rnd(-14, 14) + 'px'; b.style.top = (-v3.y * 0.5 + 0.5) * window.innerHeight + 'px';
  $('dmg').appendChild(b); setTimeout(function () { b.remove(); }, 800);
}


// ───────── 가방·상점·강화·수첩 ─────────
var shopNear = false, bagMode = 'bag', shopOpen = false;
function myWg() { var w = C && C.eq && item(C.eq.w); return w && w.job === C.job ? w.g : 0; }
function redress() {
  var r = P.st ? P.hp / P.st.maxHp : 1; P.st = calcStats(C); P.hp = Math.max(1, Math.min(P.st.maxHp, Math.round(P.st.maxHp * r)));
  if (P.mesh) { scene.remove(P.mesh); P.mesh = buildHero({ race: C.race, job: C.job, wg: myWg(), adv: C.adv, cos: C.cos }); P.mesh.position.set(P.x, 0, P.z); P.mesh.rotation.y = P.rot; scene.add(P.mesh); }
  hud(); save();
}
function gtag(it) { return '<b style="color:' + GRADES[it.g].c + '">[' + GRADES[it.g].n + '] ' + it.name + '</b>'; }
function rowHtml(left, sub, btn) { return '<div class="row"><span>' + left + '<i>' + sub + '</i></span>' + btn + '</div>'; }
function btnHtml(text, act, arg, off) { return '<button class="rb' + (off ? ' off' : '') + '" data-act="' + (off ? '' : act) + '" data-arg="' + arg + '">' + text + '</button>'; }
function enhCost(n) { return Math.round(100 * (n + 1) * (n + 1) * (1 + C.lv / 20) / 10) * 10; }
function enhRate(n) { return Math.max(30, 100 - 8 * n); }
function renderBag() {
  var h = '', i, it;
  $('bagT').textContent = shopOpen ? '🛒 상점' : '🎒 가방';
  $('bagG').textContent = '🪙 ' + C.gold.toLocaleString() + ' · 🧪 ' + C.pot + '/' + POTION.max + ' · 가방 ' + C.inv.length + '/' + INV_MAX;
  ['Buy', 'Sell', 'Enh'].forEach(function (t) { $('tab' + t).style.display = shopOpen ? '' : 'none'; });
  ['Buy', 'Sell', 'Enh', 'Bag', 'Book'].forEach(function (t) { $('tab' + t).classList.toggle('sel', bagMode === t.toLowerCase()); });
  if (bagMode === 'buy') {
    h += rowHtml('<b style="color:#ff8a8a">🧪 체력 물약</b>', '체력을 절반 채움 · 최대 ' + POTION.max + '개', btnHtml(C.pot >= POTION.max ? '가득 참' : C.gold < POTION.price ? '골드 부족' : '사기 ' + POTION.price + '🪙', 'buyPot', 0, C.pot >= POTION.max || C.gold < POTION.price));
    var top = bandFor(C.lv), bs = [top + 1, top, top - 1].filter(function (b) { return b >= 0 && b < BANDS.length; });
    ['w', 'a', 'c'].forEach(function (sl) {
      bs.forEach(function (b) {
        [1, 0].forEach(function (g) {
          it = item(sl === 'w' ? 'w:' + C.job + ':' + b + ':' + g : sl + ':' + b + ':' + g);
          var why = C.lv < it.lv ? 'Lv.' + it.lv + '부터' : C.gold < it.price ? '골드 부족' : C.inv.length >= INV_MAX ? '가방 가득' : '';
          h += rowHtml(gtag(it), SLOT_NAME[sl] + ' · ' + it.desc + ' · Lv.' + it.lv + '부터', btnHtml(why || '사기 ' + it.price.toLocaleString() + '🪙', 'buy', it.id, !!why));
        });
      });
    });
    h += '<p>희귀·영웅 등급은 몬스터와 보스가 떨어뜨리거나, 같은 등급 3개를 합성해서 만듦</p>';
  } else if (bagMode === 'sell') {
    if (!C.inv.length) h = '<p>가방에 팔 물건이 없음. 몬스터를 잡으면 가끔 장비를 떨어뜨림</p>';
    C.inv.forEach(function (id, k) { it = item(id, C.lv); h += rowHtml(gtag(it), SLOT_NAME[it.slot] + ' · ' + it.desc, it.legend ? '' : btnHtml('팔기 +' + it.sell.toLocaleString() + '🪙', 'sell', k)); });
  } else if (bagMode === 'enh') {
    h += '<p>강화하면 그 칸에 입은 장비가 6%씩 강해짐 (최대 +10). 실패해도 골드만 사라지고 장비는 그대로</p>';
    ['w', 'a', 'c'].forEach(function (sl) {
      var n = C.enh[sl] || 0, cost = enhCost(n);
      h += rowHtml('<b style="color:#f3cf6b">' + SLOT_NAME[sl] + ' 칸 +' + n + '</b>', n >= 10 ? '끝까지 강화했음' : '+' + (n + 1) + ' 도전 · 성공 확률 ' + enhRate(n) + '%', n >= 10 ? '' : btnHtml(C.gold < cost ? '골드 부족 ' + cost.toLocaleString() : '강화 ' + cost.toLocaleString() + '🪙', 'enh', sl, C.gold < cost));
    });
  } else if (bagMode === 'book') {
    h += bookExtra();
    h += '<p class="sec">📜 이야기 임무</p>' + rowHtml('<b>' + questText() + '</b>', C.title ? '칭호: ' + C.title : '임무를 끝내면 다음 임무가 나옴', '');
    h += '<p class="sec">📅 오늘의 임무 (매일 새로 생김)</p>'; dailyCheck();
    DAILY.forEach(function (d, k) { var done = C.daily.p[k] >= d.n; h += rowHtml('<b>' + d.t + '</b>', Math.min(d.n, C.daily.p[k]) + ' / ' + d.n + ' · 보상 ' + (40 * C.lv).toLocaleString() + '🪙 + 물약 2개', C.daily.c[k] ? btnHtml('받았음', '', k, true) : btnHtml(done ? '보상 받기' : '진행 중', 'daily', k, !done)); });
    h += '<p class="sec">🐾 펫</p>';
    if (!C.pets.length) h += '<p>아직 펫이 없음. 🥚 용의 둥지에서 알을 훔쳐 오거나 이야기 임무를 하면 만남</p>';
    C.pets.forEach(function (k) { h += rowHtml('<b>' + PETS[k].n + ' <span style="color:#ffd24a">' + '★★★★★'.slice(0, petStars(k)) + '</span></b>', PETS[k].d + (petStars(k) > 1 ? ' (별 ' + petStars(k) + '개: 효과 +' + (petStars(k) - 1) * 20 + '%)' : ''), btnHtml(C.pet === k ? '함께하는 중' : '데려가기', 'pet', k, C.pet === k)); });
    h += '<p class="sec">🐺 탈것</p>' + (C.mount ? '<p>초원 늑대 · 화면의 🐺 버튼으로 타고 내림 (이동 속도 1.6배, 공격하면 내림)</p>' : '<p>수인족의 인정을 받으면 탈것을 얻음</p>');
  } else {
    h += '<p class="sec">입고 있는 장비</p>';
    ['w', 'a', 'c'].forEach(function (sl) { it = item(C.eq[sl], C.lv); var en = C.enh[sl] ? ' · 강화 +' + C.enh[sl] : ''; h += it ? rowHtml(gtag(it), SLOT_NAME[sl] + ' · ' + it.desc + en + (sl === 'w' && it.job !== C.job ? ' · 지금 직업은 못 씀' : ''), btnHtml('벗기', 'off', sl)) : rowHtml('<b style="color:#7d86b8">' + SLOT_NAME[sl] + ' 없음</b>', '상점에서 사거나 몬스터에게서 얻기', ''); });
    h += '<p class="sec">가방 속 (' + C.inv.length + '/' + INV_MAX + ')</p>';
    [0, 1, 2].forEach(function (g) { var n = C.inv.filter(function (id) { var x = item(id); return x && !x.legend && x.g === g; }).length; if (n >= 3) h += rowHtml('<b style="color:' + GRADES[g + 1].c + '">✨ 합성</b>', GRADES[g].n + ' 3개 → ' + GRADES[g + 1].n + ' 1개 (가진 ' + GRADES[g].n + ' ' + n + '개)', btnHtml('합성하기', 'fuse', g)); });
    if (!C.inv.length) h += '<p>비어 있음</p>';
    C.inv.forEach(function (id, k) { it = item(id, C.lv); var why = it.slot === 'w' && it.job !== C.job ? JOBS[it.job].name + ' 전용' : C.lv < it.lv ? 'Lv.' + it.lv + '부터' : ''; h += rowHtml(gtag(it), SLOT_NAME[it.slot] + ' · ' + it.desc, btnHtml(why || '입기', 'on', k, !!why)); });
  }
  $('bagL').innerHTML = h;
}
function openBag(shop, mode) { if (!playing || P.dead) return; shopOpen = !!shop; bagMode = mode || (shop ? 'buy' : 'bag'); paused = true; renderBag(); show('bag'); }
function closeBag() { paused = false; show(null); }
function bagAct(act, arg) {
  var it, k, n;
  if (act === 'buyPot' && shopOpen && C.pot < POTION.max && C.gold >= POTION.price) { C.gold -= POTION.price; C.pot++; beep(880, 0.08, 'triangle', 0.06); }
  else if (act === 'buy' && shopOpen && (it = item(arg)) && !it.legend && it.g <= 1 && C.lv >= it.lv && C.gold >= it.price && C.inv.length < INV_MAX) { C.gold -= it.price; C.inv.push(it.id); beep(880, 0.08, 'triangle', 0.06); }
  else if (act === 'sell' && shopOpen && (it = item(C.inv[k = arg | 0])) && !it.legend) { C.inv.splice(k, 1); C.gold += it.sell; beep(660, 0.08, 'triangle', 0.06); }
  else if (act === 'on' && (it = item(C.inv[k = arg | 0])) && C.lv >= it.lv && (it.slot !== 'w' || it.job === C.job)) { var old = C.eq[it.slot]; C.eq[it.slot] = it.id; if (old) C.inv[k] = old; else C.inv.splice(k, 1); beep(520, 0.1, 'triangle', 0.07, 900); }
  else if (act === 'off' && C.eq[arg] && C.inv.length < INV_MAX) { C.inv.push(C.eq[arg]); C.eq[arg] = null; }
  else if (act === 'enh' && shopOpen && SLOT_NAME[arg] && (n = C.enh[arg] || 0) < 10 && C.gold >= enhCost(n)) {
    C.gold -= enhCost(n);
    if (Math.random() * 100 < enhRate(n)) { C.enh[arg] = n + 1; SFX.lvup(); msgIn('✨ 강화 성공! ' + SLOT_NAME[arg] + ' +' + (n + 1)); } else { SFX.hurt(); msgIn('💨 강화 실패… 골드만 사라졌음'); }
  }
  else if (act === 'fuse' && isInt(n = +arg, 0, 2)) {
    var pick = []; C.inv.forEach(function (id, q) { var x = item(id); if (pick.length < 3 && x && !x.legend && x.g === n) pick.push(q); });
    if (pick.length < 3) return;
    var first = item(C.inv[pick[0]]), mb = 0; pick.forEach(function (q) { mb = Math.max(mb, item(C.inv[q]).b); });
    pick.reverse().forEach(function (q) { C.inv.splice(q, 1); });
    var nid = first.slot === 'w' ? 'w:' + first.job + ':' + mb + ':' + (n + 1) : first.slot + ':' + mb + ':' + (n + 1); C.inv.push(nid); SFX.lvup(); msgIn('✨ 합성 성공! [' + GRADES[n + 1].n + '] ' + item(nid).name);
  }
  else if (act === 'daily' && isInt(k = +arg, 0, 2) && !C.daily.c[k] && C.daily.p[k] >= DAILY[k].n) { C.daily.c[k] = 1; C.gold += 40 * C.lv; gemGain(3); C.pot = Math.min(POTION.max, C.pot + 2); SFX.lvup(); }
  else if (act === 'pet' && C.pets.indexOf(arg) >= 0) { C.pet = arg; setPet(); redress(); }
  else if (bookAct(act, arg)) { redress(); return; }
  else return;
  redress(); renderBag();
}
function msgIn(t) { $('bagG').textContent = t; setTimeout(function () { if ($('bag').classList.contains('on')) renderBag(); }, 1400); }
$('bagL').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && b.dataset.act) bagAct(b.dataset.act, b.dataset.arg); });
['Buy', 'Sell', 'Enh', 'Bag', 'Book'].forEach(function (t) { $('tab' + t).onclick = function () { bagMode = t.toLowerCase(); renderBag(); }; });
$('bBagX').onclick = closeBag; $('bBag').onclick = function () { openBag(false); }; $('bShop').onclick = function () { openBag(true); };
$('quest').onclick = function () { openBag(false, 'book'); };
function usePotion() {
  if (!playing || paused || P.dead || potCd > 0) return;
  if (C.pot <= 0) { msg('🧪 물약이 없음 · 마을 상점에서 살 수 있음', 2); return; }
  if (P.hp >= P.st.maxHp) { msg('체력이 이미 가득함', 1.2); return; }
  C.pot--; potCd = POTION.cd; var heal = Math.round(P.st.maxHp * POTION.heal * (1 + 0.2 * pk('pot'))); P.hp = Math.min(P.st.maxHp, P.hp + heal);
  heroDo(P.mesh.userData, 'use', 1.7, 'happy', 1.2); floatText(P.x, 3.2, P.z, '+' + heal, 'xp'); ringFx(P.x, P.z, 0xff8a8a, 3); beep(520, 0.25, 'sine', 0.08, 1040); hud(); save();
}
$('pot').addEventListener('pointerdown', function (e) { e.preventDefault(); usePotion(); });
window.addEventListener('keydown', function (e) { if (e.code === 'KeyQ') usePotion(); if (e.code === 'KeyB' && playing && !paused) openBag(false); });
// 몬스터가 가끔 장비를 떨어뜨림. 몬스터 레벨에 맞는 단계, ★ 정예는 반드시(등급 +1), 👑 보스는 영웅 등급
function giveItem(it, note) {
  if (C.inv.length >= INV_MAX) { C.gold += it.sell; msg('🎁 [' + GRADES[it.g].n + '] ' + it.name + '\n가방이 가득 차서 ' + it.sell.toLocaleString() + '🪙에 팔았음', 3); }
  else { C.inv.push(it.id); msg('🎁 [' + GRADES[it.g].n + '] ' + it.name + ' 을(를) ' + (note || '주웠음') + '!\n🎒 가방에서 입을 수 있음', 3.2); }
  SFX.lvup(); save(); hud();
}
function dropRoll(m) {
  if (!m.elite && !m.boss && Math.random() > DROP_RATE * (1 + 0.25 * pk('luck'))) return;
  var r = Math.random(), g = r < 0.5 ? 0 : r < 0.8 ? 1 : r < 0.95 ? 2 : 3, k = Math.random(), b = bandFor(m.d.lv);
  if (m.elite) g = Math.min(3, g + 1); if (m.boss) g = 3;
  var it = item(k < 0.4 ? 'w:' + C.job + ':' + b + ':' + g : k < 0.75 ? 'a:' + b + ':' + g : 'c:' + b + ':' + g);
  var m2 = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 14, 10, 1, true), new T.MeshBasicMaterial({ color: GRADES[g].h, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
  m2.position.set(m.x, 7, m.z); scene.add(m2); fx.push({ mesh: m2, life: 1.4, max: 1.4, grow: 0.6 });
  giveItem(it);
}

// ───────── 전투 ─────────
function gainExp(n, g) { var ult0 = ultTier(C.lv), lv0 = C.lv;
  n = Math.round(n * (1 + petB(C, 'exp') + 0.05 * pk('exp')) * partyBonus()); g = Math.round(g * (1 + petB(C, 'gold') + 0.10 * pk('gold'))); // 펫·함께 사냥 보너스
  C.gold += g;
  if (C.lv < MAX_LV) {
    C.exp += n;
    var up = false;
    while (C.lv < MAX_LV && C.exp >= expNeed(C.lv)) { C.exp -= expNeed(C.lv); C.lv++; up = true; }
    if (up) { gemGain(Math.min(5, C.lv - lv0), P.x, P.z); heroDo(P.mesh.userData, 'jump', 1.1, 'happy', 2.2); P.st = calcStats(C); P.hp = P.st.maxHp; msg('✨ 레벨 업! Lv.' + C.lv + '\n체력과 공격력이 올랐음', 2.6); SFX.lvup(); ringFx(P.x, P.z, 0xf3cf6b, 5); rebuildSkills(); burst(P.x, 1.5, P.z, 0xf3cf6b, 50, 9, 1.1, 0.7, 5); banner('✨ 레벨 업! Lv.' + C.lv); if (perkAvail()) perkT = 0.9; perkBtn(); if (ultTier(C.lv) > ult0) { var us = ultOf(C.job, ultTier(C.lv)); rebuildSkills(); setTimeout(function () { banner('🌟 새 필살기!'); msg('🌟 새 필살기 「' + us.i + ' ' + us.n + '」을(를) 배웠음!\n스킬 칸에서 눌러 보기', 5); SFX.lvup(); }, 2300); } }
  }
  save(); hud(); questLv();
}
function hurtMob(m, dmg, crit, peer) {
  if (m.dead) return;
  if (!peer) { dmg = perkHit(m, dmg); if (m.wb) WB.hit = true; }
  dmg = Math.max(1, Math.round(dmg)); if (!(dmg > 0)) dmg = 1; // 숫자가 아닌 값이 들어와도 몬스터 체력이 망가지지 않게
  m.hp -= dmg; m.flash = 0.12; mobHit(m);
  if (m.camp) m.hate = peer ? 0 : 5;
  if (!peer) { if (!m.flee) m.state = 'chase'; if (!soloReg()) NET.send({ t: 'mh', k: m.idx, d: dmg, c: crit ? 1 : 0 }); }
  floatText(m.x, 2.2 * m.d.size, m.z, (crit ? '치명타! ' : '') + dmg, crit ? 'crit' : '');
  if (crit && !peer) shake = 0.22;
  SFX.hit(); m.bar.userData.draw(); hitFx(m, crit, peer);
  if (m.hp <= 0) {
    m.dead = m.deadMax = (soloReg() ? 1e7 : m.boss ? 45 : m.flee ? 90 + Math.random() * 60 : 8); m.state = 'dead'; SFX.kill(); deathFx(m); if (m.charge) { scene.remove(m.charge.mesh); m.charge = null; } if (m.boss) { shake = 0.5; ringFx(m.x, m.z, 0xf3cf6b, 16); BGM.vicT = 13; }
    if (m.wb) wbDead(m);
    if (peer) return; // 친구가 잡은 몬스터: 내 화면에서도 쓰러지지만 보상은 잡은 사람만
    var cb = comboUp() * nightB(), ex = Math.round(m.d.exp * cb), gd = Math.round(m.d.gold * cb); // 콤보가 이어지면 보상이 늘어남
    floatText(m.x, 3.2 * m.d.size, m.z, '+' + ex.toLocaleString() + ' 경험치 · +' + gd.toLocaleString() + '🪙', 'xp');
    lootFx(m); rage = Math.min(100, rage + (m.boss ? 40 : m.elite ? 12 : 5)); gainExp(ex, gd); dropRoll(m); onKill(m); if (m.boss && !m.wb) feelBoss(m);
  }
}
function rollDmg() { var crit = Math.random() < P.st.crit; return { d: P.st.atk * (1 + 0.02 * souls) * (P.buff ? P.buff.atk : 1) * (P.awake > 0 ? 1.5 : 1) * rnd(0.9, 1.1) * (crit ? 2 + 0.25 * pk('critd') : 1), crit: crit }; }
function nearestMob(maxD) {
  var best = null, bd = maxD;
  for (var i = 0; i < mobs.length; i++) { var m = mobs[i]; if (m.dead) continue; var d = Math.hypot(m.x - P.x, m.z - P.z) - m.d.size * 0.6; if (d < bd) { bd = d; best = m; } }
  return best;
}
function attack() {
  if (!playing || paused || P.dead || P.atkCd > 0) return;
  var j = JOBS[C.job]; P.riding = false;
  P.atkCd = j.cd * (1 - 0.06 * pk('aspd')); P.swing = 0.28; heroAct(P.mesh.userData, 'atk'); if (REG === CAMP) campChop();
  // 붙어서 누르면 알아서 가까운 적 쪽으로 몸을 돌림
  var tg = nearestMob(j.range * (j.melee ? 1.5 : 1.05) * (isReaper(C) ? 1.3 : 1));
  if (tg) P.rot = Math.atan2(tg.x - P.x, tg.z - P.z);
  var fxn = Math.sin(P.rot), fzn = Math.cos(P.rot);
  NET.send({ t: 'a', x: +P.x.toFixed(1), z: +P.z.toFixed(1), f: +P.rot.toFixed(2), k: tg ? tg.idx : -1 });
  if (j.melee) {
    var reap = isReaper(C), rng = j.range * (reap ? 1.3 : 1), arc = reap ? 2.8 : j.arc;
    SFX.swing(); slashFx(P.x, P.z, P.rot, rng, reap ? 0x9a5aff : C.job === 'assassin' ? 0xb9a8ff : 0xffffff); if (reap) slashFx(P.x, P.z, P.rot + 0.5, rng * 0.8, 0xd9c8ff);
    for (var i = 0; i < mobs.length; i++) {
      var m = mobs[i]; if (m.dead) continue;
      var dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz);
      if (d - m.d.size * 0.6 > rng) continue;
      var ang = Math.abs(Math.atan2(dx, dz) - P.rot); if (ang > Math.PI) ang = 6.283 - ang;
      if (ang > arc / 2 && d > 1.2) continue;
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
  glow(mesh, job === 'mage' ? 0xb49bff : 0xffe9b0, job === 'mage' ? 3 : 1.6);
  mesh.position.set(x + fxn, 1.7, z + fzn); mesh.rotation.y = rot; scene.add(mesh);
  projs.push({ mesh: mesh, x: x + fxn, z: z + fzn, dx: fxn, dz: fzn, spd: j.proj, left: j.range, tg: tg, splash: j.splash || 0, vis: vis });
}
function slashFx(x, z, rot, range, col) {
  if (opt.gfx !== 'low' && typeof FXT !== 'undefined' && FXT.crescent) { // v2.0: 초승달 모양 칼바람이 휙 지나감 (흰 날 + 색 잔상)
    [[col, 1.04, 0.5, 0.24], [0xffffff, 0.94, 0.95, 0.17]].forEach(function (q, n) {
      var m = new T.Mesh(FXG.plane, fxMat(FXT.crescent, q[0], q[2])), s0 = range * q[1]; m.position.set(x, 1.2 + n * 0.06, z);
      fxAdd(m, q[3], function (o, k) { o.rotation.y = rot - Math.PI / 2 + (0.75 - 1.5 * ease(k)); var sc = s0 * (0.9 + 0.2 * k); o.scale.set(sc, 1, sc); o.material.opacity = q[2] * (1 - k * k); });
    });
    return;
  }
  var m = new T.Mesh(new T.RingGeometry(range * 0.45, range * 0.95, 14, 1, -0.9, 1.8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = rot - Math.PI / 2; m.position.set(x, 1.3, z); scene.add(m);
  fx.push({ mesh: m, life: 0.18, max: 0.18, grow: 0.5 });
}
function ringFx(x, z, col, size) {
  var m = new T.Mesh(new T.RingGeometry(0.6, 0.9, 24), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.15, z); scene.add(m);
  fx.push({ mesh: m, life: 0.5, max: 0.5, grow: size });
}
function hurtPlayer(m, mult) {
  if (P.inv > 0) { floatText(P.x, 3, P.z, '회피!', 'xp'); return; } // 구르는 동안은 맞지 않음
  if (perkGuard()) return; // 회피 본능 · 보호막
  var dmg = Math.max(1, Math.round(m.d.atk * (mult || 1) * rnd(0.9, 1.1) - P.st.def * (P.buff ? P.buff.def : 1) * 0.5)); P.riding = false;
  P.hp -= dmg; P.lastHurt = 0; SFX.hurt(); shake = 0.28; var hu = P.mesh.userData; setFace(hu, 'hurt', 0.8); if (!(hu.busy > 0) && !P.moving) heroDo(hu, Math.random() < 0.5 ? 'hit' : 'hit2', 2.2);
  if (pk('thorn') && m.mesh && !m.dead && !perkBusy) { perkBusy = true; hurtMob(m, P.st.atk * 1.5 * pk('thorn')); perkBusy = false; }
  floatText(P.x, 3, P.z, '-' + dmg, 'me');
  $('flash').style.opacity = 0.8; setTimeout(function () { $('flash').style.opacity = 0; }, 160);
  if (P.hp <= 0 && perkPhoenix()) { hud(); return; }
  if (P.hp <= 0) { P.hp = 0; if (friendNear()) { P.dead = 12; msg('💫 쓰러졌음…\n🤝 친구가 옆에 와서 일으켜 줄 수 있음 (12초)', 5); } else { P.dead = 3; msg('💫 쓰러졌음…\n3초 뒤 초보자 마을에서 다시 일어남', 3); } }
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
    look.x = e.clientX; look.y = e.clientY; PERF.lookT = 1.5;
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
  if (REG === 0 && Math.abs(r - VILLAGE_R) < 0.7 && Math.abs(o.x) > 4.2 && Math.abs(o.z) > 4.2) { var k = (r < VILLAGE_R ? VILLAGE_R - 0.7 : VILLAGE_R + 0.7) / r; o.x *= k; o.z *= k; }
  if (r > curR) { o.x *= curR / r; o.z *= curR / r; }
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
    if (P.dead <= 0) { if (REG !== 0) loadRegion(0); P.x = 0; P.z = 15; P.hp = P.st.maxHp; u.body.rotation.x = 0; mobs.forEach(function (m) { if (!m.dead) m.state = 'home'; }); hud(); msg('🏘️ 초보자 마을에서 다시 일어났음', 2); }
  } else {
    var mx = joy.x + ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);
    var mz = joy.y + ((keys.KeyS || keys.ArrowDown) ? 1 : 0) - ((keys.KeyW || keys.ArrowUp) ? 1 : 0);
    var len = Math.hypot(mx, mz); P.moving = len > 0.15;
    if (P.moving) {
      if (len > 1) { mx /= len; mz /= len; len = 1; }
      var sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      // 카메라가 보는 방향 기준으로 움직임
      var wx = mx * cy + mz * sy, wz = -mx * sy + mz * cy;
      var sp = curSpd(); P.x += wx * sp * dt; P.z += wz * sp * dt;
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
  heroAnim(u, P.moving, P.dead > 0, P.rollT > 0, P.riding, dt, curSpd() / BASE_SPD);

  // 몬스터
  var inVillage = Math.hypot(P.x, P.z) < SAFE + 1;
  for (var i = 0; i < mobs.length; i++) {
    var m = mobs[i], mu = m.mesh.userData;
    // v3.0: 먼 몬스터는 장면에서 아예 뺌 (그리기뿐 아니라 뼈대·위치 계산도 안 하게). 가까워지면 뿅 하고 나타남
    var d9 = Math.hypot(P.x - m.x, P.z - m.z), mfar = m.boss ? PERF.mobFar + 30 : PERF.mobFar, mv9 = m.mesh.parent ? d9 < mfar + 4 : d9 < mfar;
    if (mv9 !== !!m.mesh.parent) { if (mv9) { scene.add(m.mesh); m.popT = 0.3; } else scene.remove(m.mesh); }
    if (m.act && (m.dead || m.state !== 'chase' || m.stun > 0)) mobActEnd(m);
    if (m.dead > 0) {
      m.dead -= dt;
      if (mu.glb && m.hp <= 0) mobDie(m, mu, dt); // 쓰러지는 동작 (v0.8)
      else { var dz0 = (m.deadMax || 8) - 0.4, sc = Math.max(0.001, (m.dead - dz0) / 0.4); m.mesh.scale.setScalar(m.dead > dz0 ? m.d.size * sc : 0.001); m.mesh.visible = m.dead > dz0; }
      if (m.dead <= 0) { m.dead = 0; m.rage = false; m.stun = 0; m.hp = m.d.hp; m.x = m.hx; m.z = m.hz; m.state = 'idle'; m.mesh.visible = true; m.mesh.scale.setScalar(m.d.size); m.bar.userData.draw(); if (mu.glb) { mu.busy = 0; aPlay(mu, 'idle', { fade: 0 }); } if (m.flee) goldenPlace(m); }
      continue;
    }
    if (m.flee) { fleeAI(m, dt); continue; }
    if (m.stun > 0) { m.stun -= dt; mu.body.rotation.z = Math.sin(tNow * 20) * 0.08; if (m.flash > 0) m.flash -= dt; continue; } else if (mu.body.rotation.z) mu.body.rotation.z = 0; // 기절: 잠깐 못 움직임
    var dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz), hd = Math.hypot(m.x - m.hx, m.z - m.hz), spd = 0;
    if (m.atkCd > 0) m.atkCd -= dt;
    var mv = !!m.mesh.parent; m.mesh.visible = mv;
    if (!mv && m.state === 'idle' && !m.camp && !m.boss && !m.act) { obstPush(m, m.d.size * 0.5); continue; } // 안 보이는 먼 몬스터는 어슬렁거리지 않음 (언덕·건물 밖으로 밀어내기만 함)
    if (m.camp && campAI(m, d, dt)) spd = m.cspd;
    else if (m.state === 'idle') {
      m.t -= dt;
      if (m.t <= 0) { m.t = rnd(2, 5); var a = rnd(0, 6.283), R = rnd(0, 6); m.tx = m.hx + Math.cos(a) * R; m.tz = m.hz + Math.sin(a) * R; }
      var tx = m.tx - m.x, tz = m.tz - m.z, td = Math.hypot(tx, tz);
      if (td > 0.3) { spd = m.d.spd * 0.4; m.rot = Math.atan2(tx, tz); }
      if (d < m.d.aggro && !P.dead && !inVillage && !flying()) m.state = 'chase';
    } else if (m.state === 'chase') {
      if (P.dead || inVillage || (flying() && !m.boss) || hd > (m.boss ? 70 : 34)) m.state = 'home';
      else {
        m.rot = Math.atan2(dx, dz);
        var reach = 1.5 + m.d.size * 0.7;
        if (!m.boss && mobSpecial(m, d, dt)) { /* 몬스터마다 다른 공격을 하는 중 (v0.9) */ }
        else if (d > reach) spd = m.d.spd * (m.rage ? 1.3 : 1);
        if (m.boss) bossAI(m, d, dt);
        else if (!m.act && d <= reach + 0.4 && m.atkCd <= 0) { m.atkCd = 1.2; m.lunge = 0.25; hurtPlayer(m); } // 바로 앞까지 와야만 때림 (v0.4~v0.8에서는 멀리서도 맞는 잘못이 있었음)
      }
    } else if (m.state === 'home') {
      var bx = m.hx - m.x, bz = m.hz - m.z;
      if (Math.hypot(bx, bz) < 1) { m.state = 'idle'; if (m.hp < m.d.hp) { m.hp = m.d.hp; m.bar.userData.draw(); } }
      else { spd = m.d.spd * 1.2; m.rot = Math.atan2(bx, bz); }
    }
    if (spd) {
      m.x += Math.sin(m.rot) * spd * dt; m.z += Math.cos(m.rot) * spd * dt;
      var mr = Math.hypot(m.x, m.z); if (mr < SAFE + 2) { m.x *= (SAFE + 2) / mr; m.z *= (SAFE + 2) / mr; } // 마을 안에는 못 들어옴
    }
    obstPush(m, m.d.size * 0.5); m.mesh.position.set(m.x, m.jy || 0, m.z); m.mesh.rotation.y = m.rot;
    var ph = tNow * (spd ? 9 : 3) + m.ph;
    if (m.popT > 0) { m.popT -= dt; m.mesh.scale.setScalar(m.d.size * Math.max(0.05, 1 - Math.max(0, m.popT) / 0.3)); }
    if (mu.glb) { var mhalf = d > 28 && !m.boss; mobAnim(m, mu, spd, dt, mhalf && ((PERF.fn + i) & 1), mhalf ? 2 : 1); if (mu.float) mu.body.position.y = Math.sin(ph * 0.5) * 0.2; }
    else if (m.kind === 'slime') { var b = Math.abs(Math.sin(ph * 0.6)); mu.body.position.y = b * (spd ? 0.7 : 0.15); mu.body.scale.set(1 + (1 - b) * 0.12, 0.88 + b * 0.2, 1 + (1 - b) * 0.12); }
    else if (mu.float) { mu.body.position.y = Math.sin(ph * 0.5) * 0.25; }
    else if (mu.legL) { var sw = spd ? Math.sin(ph) * 0.8 : 0; mu.legL.rotation.x = sw; mu.legR.rotation.x = -sw; mu.armR.rotation.x = m.lunge > 0 ? -2.2 + (0.25 - m.lunge) * 9 : -sw * 0.6; }
    else { var s2 = spd ? Math.sin(ph * 1.3) * 0.7 : 0; mu.legs[0].rotation.x = s2; mu.legs[3].rotation.x = s2; mu.legs[1].rotation.x = -s2; mu.legs[2].rotation.x = -s2; }
    if (m.lunge > 0) { m.lunge -= dt; mu.body.position.z = Math.sin(Math.max(0, m.lunge) / 0.25 * Math.PI) * 0.7; } else if (m.kind !== 'slime' || mu.glb) mu.body.position.z = 0;
    if (m.flash > 0) m.flash -= dt;
    if (m.kind === 'slime' && !mu.glb) { if (m.flash > 0) mu.body.scale.multiplyScalar(1.12); } else mu.body.scale.setScalar(m.flash > 0 ? 1.12 : 1);
    outlineShow(mu, d < (m.boss ? 70 : 30)); m.bar.visible = d < (m.boss ? 60 : m.elite || m.hp < m.d.hp ? 30 : 17);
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
  NET.tick(dt); advStep(dt);
  var zn = zoneName(); if (zn !== zoneNow) { zoneNow = zn; $('zone').textContent = zn; }
}
function placeCam(rdt) {
  if (cam.tx == null || Math.hypot(P.x - cam.tx, P.z - cam.tz) > 12) { cam.tx = P.x; cam.tz = P.z; } cam.tx += (P.x - cam.tx) * 0.22; cam.tz += (P.z - cam.tz) * 0.22; // 카메라가 부드럽게 따라옴
  // v3.1: 손가락을 따라 뚝뚝 끊겨 돌지 않게, 화면에 그리는 각도는 부드럽게 따라감 (움직이는 방향 계산은 cam.yaw 그대로)
  var ck = 1 - Math.exp(-Math.min(0.1, rdt || 0.016) * 26);
  if (cam.ry == null || !playing || Math.abs(cam.yaw - cam.ry) > 2.6) { cam.ry = cam.yaw; cam.rp = cam.pitch; } else { cam.ry += (cam.yaw - cam.ry) * ck; cam.rp += (cam.pitch - cam.rp) * ck; }
  var cp = Math.cos(cam.rp), tx = cam.tx, tz = cam.tz;
  // 언덕·큰 건물 속으로 카메라가 들어갈 때만 당겨 옴. (v3.1: 예전에는 영웅과 카메라 사이를 스치기만 해도 확 당겨져서, 화면을 돌릴 때마다 확대됐다 풀렸다 했음)
  var cd = cam.dist, ol = REG === 0 ? CAM_FOUNT.concat(OBST[0] || []) : OBST[REG], // 마을에서는 가운데 분수·수정도 카메라가 피함
       cdx = Math.sin(cam.ry) * cp, cdy = Math.sin(cam.rp), cdz = Math.cos(cam.ry) * cp, cin = false;
  if (ol && ol.length) {
    var cex = tx + cdx * cam.dist, cey = 2 + cdy * cam.dist, cez = tz + cdz * cam.dist;
    for (var ce = 0; ce < ol.length; ce++) { var cb = ol[ce]; if (cey < (cb.h || 8) + 0.8 && Math.hypot(cex - cb.x, cez - cb.z) < cb.r + (cam.cin ? 1 : 0.15)) { cin = true; break; } }
    if (cin) for (var cq = 1; cq <= 10; cq++) { var cf = cq / 10 * cam.dist, cpx = tx + cdx * cf, cpy = 2 + cdy * cf, cpz = tz + cdz * cf, chit = false; for (var ci = 0; ci < ol.length; ci++) { var co = ol[ci]; if (cpy < (co.h || 8) + 0.8 && Math.hypot(cpx - co.x, cpz - co.z) < co.r * 1.03 + 0.5) { chit = true; break; } } if (chit) { cd = Math.max(3.5, cf - cam.dist / 10 - 0.3); break; } }
  }
  cam.cin = cin;
  cam.cd = cam.cd == null ? cd : cam.cd + (cd - cam.cd) * (1 - Math.exp(-Math.min(0.1, rdt || 0.016) * (cd < cam.cd ? 6 : 2.5))); // 당길 때도 풀 때도 스르륵
  var th = terrH(tx, tz); cam.th = cam.th == null ? th : cam.th + (th - cam.th) * 0.25; // 땅 높이를 따라 카메라도 오르내림
  var fl9 = FEEL.fly, cdk = cam.cd * (1 - 0.17 * FEEL.punch) * (1 + 0.22 * fl9); camera.position.set(tx + cdx * cdk, 2 + cam.th + cdy * cdk + fl9 * 2.6, tz + cdz * cdk); camera.position.y = Math.max(camera.position.y, terrH(camera.position.x, camera.position.z) + 1.4);
  if (TERR.u.value.x) { var ty0 = 2.2 + cam.th, need = camera.position.y; for (var tq = 3; tq <= 10; tq++) { var tf = tq / 10, hh = terrH(tx + cdx * cam.cd * tf, tz + cdz * cam.cd * tf) + 0.9; if (hh > ty0) need = Math.max(need, ty0 + (hh - ty0) / tf); } cam.ty = cam.ty == null ? need : cam.ty + (need - cam.ty) * 0.2; camera.position.y = Math.max(camera.position.y, cam.ty); } // 언덕이 시야를 가리면 카메라가 올라감
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 1.6; camera.position.y += (Math.random() - 0.5) * shake * 1.6; }
  camera.lookAt(tx, 2.2 + cam.th + FEEL.fly * 3.0, tz);
  sun.position.set(tx - 40, 55, tz + 30); sun.target.position.set(tx, 0, tz);
}
// v3.1: 미리 그려 두기 — 처음 보는 방향으로 돌릴 때, 그쪽 물건들을 그래픽 칩에 올리느라 화면이 뚝 끊기던 것을 막음.
// 지역에 들어온 직후(와 늦게 도착하는 모델을 위해 몇 초 뒤 몇 번 더) 옆·뒤 세 방향을 아주 작은 그림으로 한 번씩 그려 둠
var WARM = { n: 0, t: 0, q: [], rt: null, cam: null, ax: null };
function warmStart() { WARM.n = 3; WARM.t = 0; WARM.q = [2.5, 6, 12, 20]; }
function warmStep(rdt) {
  if (!playing || paused) return;
  if (WARM.n <= 0) { if (!WARM.q.length) return; WARM.t += rdt; if (WARM.t < WARM.q[0]) return; WARM.q.shift(); WARM.n = 3; }
  if (look.id !== null) return; // 돌리는 중에는 하지 않음
  try {
    if (!WARM.rt) { WARM.rt = new T.WebGLRenderTarget(8, 8); WARM.cam = new T.PerspectiveCamera(104, 1, 0.3, 500); WARM.ax = new T.Vector3(0, 1, 0); }
    var wc = WARM.cam; wc.position.copy(camera.position); wc.quaternion.copy(camera.quaternion); wc.rotateOnWorldAxis(WARM.ax, WARM.n * Math.PI / 2); wc.updateMatrixWorld(true);
    renderer.setRenderTarget(WARM.rt); renderer.render(scene, wc);
  } catch (e) { WARM.q.length = 0; }
  renderer.setRenderTarget(null); WARM.n--; PERF.acc = PERF.n = 0; // 이 순간은 빠르기 재는 데서 뺌
}
// v3.1: 화면 크기 지킴이 — 폰을 가로·세로로 돌린 직후 그림 크기가 화면과 안 맞아 늘어나 보이는 일이 없게 (0.4초마다 확인)
var sizeT = 0;
function sizeWatch(rdt) { if ((sizeT -= rdt) > 0) return; sizeT = 0.4; var pr = renderer.getPixelRatio(); if (Math.abs(canvas.width - Math.floor(window.innerWidth * pr)) > 1 || Math.abs(canvas.height - Math.floor(window.innerHeight * pr)) > 1) resize(); }
var last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  var rdt = (t - last) / 1000 || 0, dt = Math.min(0.05, rdt); last = t; perfTick(rdt); feelStep(rdt);
  if (FEEL.slow > 0) { FEEL.slow -= rdt; dt *= 0.3; } // 보스를 잡는 순간: 잠깐 느린 화면
  if (hitStop > 0) hitStop -= dt; // 치명타 순간 아주 잠깐 멈춤
  else if (playing && !paused) step(dt);
  else if (playing) {} else { cam.yaw += dt * 0.08; crystal.rotation.y += dt * 0.8; } // 첫 화면: 천천히 도는 마을
  bgmStep(dt); placeCam(rdt); warmStep(rdt); sizeWatch(rdt);
  if (opt.gfx === 'high') { try { ppRender(); } catch (e) { opt.gfx = 'mid'; renderer.setRenderTarget(null); applyGfx(); } } else renderer.render(scene, camera);
}

// ───────── 화면 흐름 ─────────
function show(id) { ['title', 'race', 'job', 'menu', 'bag', 'gate', 'adv', 'story', 'perk', 'cos'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); }
function hudOn(on) { if (!on) ['bGate', 'bAdv', 'bMount', 'boss', 'bPerk', 'ct', 'tip', 'cp', 'bCamp'].forEach(function (i) { $(i).style.display = 'none'; }); ctxShown = ''; advShown = false; bossShown = null; ['tl', 'zone', 'tr', 'net', 'sk', 'mini'].forEach(function (i) { $(i).style.display = on ? '' : 'none'; }); $('atk').style.display = on ? 'block' : 'none'; $('pot').style.display = on ? 'block' : 'none'; $('dodge').style.display = on ? 'block' : 'none'; if (!on) { $('bAwake').style.display = 'none'; rageShown = false; $('combo').style.opacity = 0; } if (!on) { $('bShop').style.display = 'none'; shopNear = false; } $('joy').style.display = on && ('ontouchstart' in window) ? 'block' : 'none'; }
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
  P.mesh = buildHero({ race: C.race, job: C.job, wg: myWg(), adv: C.adv, cos: C.cos }); scene.add(P.mesh);
  ensure(C); var gift = balGift(); if (REG !== 0) loadRegion(0);
  P.st = calcStats(C); P.hp = P.st.maxHp; P.x = 0; P.z = 15; P.rot = 0; P.dead = 0; P.atkCd = 0; P.buff = null; P.riding = false; P.awake = 0; P.inv = 0; P.rollT = 0; if (!chests.length) placeChests();
  cam.yaw = Math.PI; cam.pitch = 0.32;
  $('atkE').textContent = JOBS[C.job].icon;
  show(null); hudOn(true); playing = true; paused = false; hud(); save(); NET.start(); rebuildSkills(); setPet(); questHud(); $('bMount').style.display = C.mount || C.drg ? 'block' : 'none'; mountBtn();
  if (C.gemNew) { var gn0 = C.gem; delete C.gemNew; setTimeout(function () { if (playing) { banner('✨ 새 기능: 꾸미기 뽑기!'); msg('💎 보석 ' + gn0 + '개를 받았음 → 오른쪽 위 ✨ 단추에서 날개·오라·발자국 뽑기', 6); } }, 2500); }
  if (!C.seen) { C.seen = true; showStory('intro'); }
  if (C.q < 4) msg('🏘️ 초보자 마을\n문 밖으로 나가 몬스터를 사냥해 보기\n🔥 차원문에서 「밤 버티기」도 할 수 있음', 4.5);
  v9Enter();
  if (gift) { msg('🎁 밸런스 패치 선물!\n이야기 진행에 맞춰 Lv.' + gift + '이(가) 됐음', 5); banner('🎁 Lv.' + gift); }
}
function toggleMenu() {
  paused = !paused;
  if (paused) {
    var s = P.st;
    $('menuB').innerHTML = '<p><b style="color:var(--gold);font-weight:400;font-size:19px">' + (C.title ? '「' + C.title + '」 ' : '') + 'Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + advInfo(C).name + '</b></p>' +
      '<p>❤️ 체력 ' + s.maxHp + ' · ⚔️ 공격력 ' + s.atk.toFixed(1) + ' · 🛡️ 방어력 ' + s.def.toFixed(1) + ' · 👟 속도 ' + s.spd.toFixed(1) + ' · 💥 치명타 ' + Math.round(s.crit * 100) + '%</p>' +
      '<p>🪙 골드 ' + C.gold.toLocaleString() + ' · 👥 ' + NET.label() + '</p><p style="font-size:14px">지금 버전 ' + VER + ' — 3부작 이야기(네 종족의 인정 → 마왕 → 고대신 → 차원의 지배자), 스킬, 전직, 상점·강화·합성, 펫, 탈것, 오늘의 임무, 함께하기</p>';
    $('bGfx').textContent = gfxLabel(); $('bSnd2').textContent = '소리: ' + (opt.snd ? '켬 🔊' : '끔 🔇'); $('bName').textContent = '이름: ' + (C.name || '없음');
    show('menu');
  } else show(null);
}
$('bMenu').onclick = toggleMenu; $('bResume').onclick = toggleMenu;
function gfxLabel() { return '그래픽: ' + (opt.auto ? '자동 🤖 (' + GFX_NAME[opt.gfx] + ')' : GFX_NAME[opt.gfx]) + ' · 초당 ' + Math.round(PERF.fps) + '장 · 선명도 ' + Math.round(PERF.rs * 100) + '% · 양 ' + Math.round(PERF.k * 100) + '%'; }
$('bGfx').onclick = function () { // 자동 → 최고 → 좋게 → 가볍게 → 자동
  if (opt.auto) { opt.auto = false; opt.gfx = 'high'; } else if (opt.gfx === 'high') opt.gfx = 'mid'; else if (opt.gfx === 'mid') opt.gfx = 'low'; else { opt.auto = true; opt.gfx = 'mid'; delete opt.noHigh; }
  opt.gfxLock = !opt.auto; perfLv(0); PERF.pend = 0; PERF.cap30 = 0; PERF.upLock = 0; PERF.upWait = 20; PERF.triedMid = 0; perfTier(opt.gfx); $('bGfx').textContent = gfxLabel(); };
$('bBgm').onclick = function () { opt.bgm = opt.bgm === false; saveOpt(); $('bBgm').textContent = '배경 음악: ' + (opt.bgm === false ? '끔' : '켬'); };
$('bBgm').textContent = '배경 음악: ' + (opt.bgm === false ? '끔' : '켬');
$('bSnd').onclick = function () { opt.snd = !opt.snd; saveOpt(); $('bSnd').textContent = opt.snd ? '🔊' : '🔇'; };
$('bSnd').textContent = opt.snd ? '🔊' : '🔇';
$('bSnd2').onclick = function () { $('bSnd').onclick(); $('bSnd2').textContent = '소리: ' + (opt.snd ? '켬 🔊' : '끔 🔇'); };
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
  if (jobMode === 'change') { C.job = k; var ow = item(C.eq.w); if (ow && ow.job !== k) { if (ow.legend) C.eq.w = 'w:' + k + ':L'; else { C.inv.push(C.eq.w); C.eq.w = null; } } enterGame(); msg('🔄 직업을 ' + JOBS[k].name + '(으)로 바꿨음\n레벨·골드는 그대로', 3); } // 직업만 바꿈: 종족·레벨·경험치·골드는 그대로
  else { C = ensure({ race: pick.race, job: k, lv: 1, exp: 0, gold: 0, pot: 2 }); enterGame(); }
});
function startPick() { show('race'); }
$('bBackRace').onclick = function () { if (jobMode === 'change') { paused = false; show(null); } else show('race'); };
$('bJob').onclick = function () { jobMode = 'change'; $('bBackRace').textContent = '← 그만두기'; show('job'); };
$('bStart').onclick = function () { beep(660, 0.1, 'triangle', 0.06); if (C) enterGame(); else startPick(); };

// ───────── 모험: 지역·보스·임무·스킬·전직·펫·탈것 ─────────
// 기획서 3부작(네 종족의 인정 → 마왕 / 고대신 / 차원의 지배자)을 지역 12곳과 이야기 임무로 이음.
// 스킬·전직 이름·지역·몬스터 이름은 기획서 뒷부분을 받지 못해 Claude가 지음 (최종 직업 4개와 최종 무기 4개는 기획서 그대로)
function rngOf(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
var REG = 0, SAFE = VILLAGE_R, curR = WORLD_R, regGroups = {}, regSolids = {}, slams = [], GATE = { x: -9.5, z: 9.5 };
var KIND = { slime: { spd: 2.4, size: 0.9 }, goblin: { spd: 3.4, size: 1 }, wolf: { spd: 4.6, size: 1.2 }, golem: { spd: 2.6, size: 1.25 }, wisp: { spd: 3.8, size: 1 } };
var BAR_Y = { slime: 2.1, goblin: 2.9, wolf: 2.9, golem: 4.1, wisp: 2.7 };
var REGIONS = [
  { name: '초보자 마을', icon: '🏘️', lv: [1, 8] },
  { name: '인간 왕국 변두리', icon: '🏰', lv: [10, 25], ground: 0x5f9a48, fog: 0x4a6aa8, leaf: 0x3f9a4a, prop: ['tree', 'tree', 'rock'], mobs: [['goblin', '도적', 10, 0x8a6a4a, 'rogue'], ['wolf', '멧돼지', 16, 0x7a5a3a], ['goblin', '도적 두목', 22, 0x5a3a2a, 'barbarian']], boss: ['goblin', '오우거 대장', 25, 0x7a8a3a, 'cyc'] },
  { name: '정령의 숲', icon: '🌳', lv: [25, 45], ground: 0x2a6a4a, fog: 0x2a5a5a, leaf: 0x3ad0a0, prop: ['tree', 'tree', 'crystal'], mobs: [['slime', '독버섯 슬라임', 26, 0x9a4ac8], ['wisp', '오염된 정령', 33, 0x8a3ad0], ['wolf', '그림자 늑대', 40, 0x3a2a5a]], boss: ['wisp', '타락한 숲의 정령', 45, 0x6a1ab0, 'tree'] },
  { name: '고대 광산', icon: '⛏️', lv: [45, 65], ground: 0x5a5560, fog: 0x2a2630, leaf: 0xffb04a, prop: ['rock', 'rock', 'crystal', 'pillar'], mobs: [['wisp', '광산 박쥐', 46, 0x4a4a5a, 'bat'], ['golem', '바위 골렘', 54, 0x8a8a96], ['golem', '강철 골렘', 61, 0x6a7a9a, 'yeti']], boss: ['golem', '고대 광산의 주인', 65, 0xc08a3a] },
  { name: '수인족 초원', icon: '🌾', lv: [65, 85], ground: 0xb8a050, fog: 0xc89a5a, leaf: 0xd0c060, prop: ['grass', 'grass', 'rock', 'tree'], mobs: [['wolf', '초원 맹수', 66, 0xc8a050], ['goblin', '수련 전사', 74, 0xb07a40, 'barbarian'], ['wolf', '검은 표범', 81, 0x2a2a30]], boss: ['goblin', '부족 최강의 전사', 85, 0xd0903a, 'barbarian'] },
  { name: '마왕의 성', icon: '🏯', lv: [85, 100], ground: 0x3a2a3a, fog: 0x3a0a1a, leaf: 0xff3a4a, prop: ['pillar', 'pillar', 'crystal', 'rock'], mobs: [['goblin', '마족 병사', 86, 0xa02a2a, 'demon'], ['wolf', '지옥견', 92, 0x7a1a1a], ['golem', '마왕의 근위병', 97, 0x5a1a3a, 'skelw']], boss: ['goblin', '마왕', 100, 0x8a0a2a, 'demon'] },
  { name: '잊힌 신전', icon: '🏛️', lv: [100, 135], ground: 0xb0a890, fog: 0x8a8ab0, leaf: 0xf3cf6b, prop: ['pillar', 'pillar', 'rock'], mobs: [['golem', '신전 석상', 102, 0xc8c0a8, 'knight'], ['wisp', '떠도는 영혼', 114, 0xa0c8ff], ['goblin', '타락한 사제', 126, 0xe0d8c0, 'mage']], boss: ['golem', '신의 사도', 135, 0xf3cf6b, 'knight'] },
  { name: '별빛 사막', icon: '🏜️', lv: [135, 170], ground: 0x8a6a8a, fog: 0x2a1a5a, leaf: 0x9fdcff, prop: ['crystal', 'rock', 'grass'], mobs: [['slime', '별가루 슬라임', 137, 0x9fdcff], ['wolf', '모래 전갈', 150, 0xc09a5a, 'crab'], ['wisp', '별의 파편', 162, 0xffffff]], boss: ['wisp', '별을 삼킨 뱀', 170, 0x5a3ad0, 'dragon'] },
  { name: '신들의 무덤', icon: '⚰️', lv: [170, 200], ground: 0x4a4a6a, fog: 0x1a1a3a, leaf: 0xb49bff, prop: ['pillar', 'crystal', 'pillar'], mobs: [['golem', '무덤 수호자', 172, 0x6a6a9a, 'skelw'], ['wisp', '신의 잔향', 184, 0xf3cf6b], ['goblin', '잊힌 신도', 194, 0x8a8ab0, 'skel']], boss: ['golem', '고대신', 200, 0xffe9a8, 'knight'], raid: true },
  { name: '균열의 대지', icon: '🌋', lv: [200, 235], ground: 0x5a2a2a, fog: 0x4a1a0a, leaf: 0xff6a2a, prop: ['rock', 'crystal', 'rock'], mobs: [['slime', '용암 슬라임', 202, 0xff6a2a], ['wolf', '균열 사냥개', 214, 0x8a2a5a], ['golem', '균열 거인', 226, 0x5a2a6a]], boss: ['wolf', '균열의 포식자', 235, 0xd02a8a, 'dragon'] },
  { name: '뒤틀린 차원', icon: '🌀', lv: [235, 270], ground: 0x2a1a4a, fog: 0x5a1a8a, leaf: 0xff5ad0, prop: ['crystal', 'crystal', 'pillar'], mobs: [['wisp', '차원 유령', 237, 0xff5ad0], ['goblin', '차원 기사', 250, 0x5a2ad0, 'knight'], ['golem', '뒤틀린 거상', 262, 0x2a2a8a, 'yeti']], boss: ['wisp', '차원의 군주', 270, 0xd05aff] },
  { name: '차원의 심장', icon: '💠', lv: [270, 300], ground: 0x101028, fog: 0x000010, leaf: 0x5affff, prop: ['crystal', 'crystal', 'crystal', 'pillar'], mobs: [['slime', '공허 덩어리', 272, 0x202040], ['wolf', '종말의 야수', 284, 0x5affff], ['golem', '지배자의 근위대', 294, 0xffffff, 'skelw']], boss: ['goblin', '차원의 지배자', 300, 0x5affff, 'mage'], raid: true },
  { name: '전직의 시험장', icon: '⚔️', lv: [50, 50], trial: 1, ground: 0x8a8ab0, fog: 0x5a5a9a, leaf: 0xf3cf6b, prop: ['pillar'], boss: ['golem', '시험의 수호자', 52, 0xf3cf6b, 'knight'] },
  { name: '영웅의 시험장', icon: '🌟', lv: [100, 100], trial: 2, ground: 0x3a3a5a, fog: 0x1a1a4a, leaf: 0xb49bff, prop: ['pillar', 'crystal'], boss: ['goblin', '전설의 그림자', 103, 0x2a2a3a, '@me'] }
];
function regOpen(i) { return i === 0 || (i <= 11 && C.q >= 2 + 2 * i); }
function mobDef(kind, name, lv, color, boss, raid, mk) {
  var k = KIND[kind], d = { name: name, lv: lv, hp: Math.round((30 + 13 * lv) * (1 + 0.7 * Math.max(0, Math.min(1, (lv - 100) / 20)))), // Lv100 뒤에는 전설 무기에 맞춰 몬스터 체력이 1.7배까지 늘어남 (v0.8.2)
    atk: Math.round((4 + 1.9 * lv) * (lv >= 10 ? 1 + 0.005 * perkPts(lv) : 1)), exp: Math.round(expNeed(lv) / (10 + lv * 0.03)), gold: 4 + 3 * lv, spd: k.spd, aggro: 13, size: k.size, color: color, mk: mk === '@me' ? JMDL[C.job] : mk };
  // v1.1 패치: 능력 카드로 강해지는 만큼 지역 몬스터도 튼튼해짐 (카드를 아무거나 골라도 보통 몬스터 2~3초, 보스 1분쯤이 되게). 초보자 마을(Lv.1~8)은 그대로
  if (lv >= 10) { var pp = perkPts(lv); d.hp = Math.round(d.hp * (1 + 0.014 * pp + 0.00022 * pp * pp)); }
  if (boss) { d.name = '👑 ' + name; d.hp *= raid ? 90 : 40; d.atk = Math.round(d.atk * 1.5); d.exp *= 35; d.gold *= 35; d.size *= 2.3; d.aggro = 24; d.spd *= 1.15; }
  return d;
}
function addMob(kind, d, hx, hz, rg, boss) {
  var elite = !boss && !noElite && mobs.length % 9 === 4; // 정해진 자리의 몬스터는 ★ 정예 (모든 폰에서 같은 자리)
  var dd = elite ? Object.assign({}, d, { name: '★ 정예 ' + d.name, hp: d.hp * 3, atk: Math.round(d.atk * 1.4), exp: d.exp * 3, gold: d.gold * 3, size: d.size * 1.45 }) : d;
  var m = { kind: kind, d: dd, elite: elite, boss: !!boss, hx: hx, hz: hz, hp: dd.hp, state: 'idle', t: rg() * 3, atkCd: 0, dead: 0, rot: rg() * 6.283, ph: rg() * 6, idx: mobs.length, x: hx, z: hz, tx: hx, tz: hz, slamT: 3 };
  m.mk = d.mk; mobDress(m); mobs.push(m); return m;
}
function spawnMobs() { // 초보자 마을 주변
  var rg = rngOf(777);
  Object.keys(MOBS).forEach(function (k) { var d = MOBS[k]; for (var i = 0; i < d.n; i++) { var a = rg() * 6.283, R = d.r0 + rg() * (d.r1 - d.r0); addMob(k, d, Math.cos(a) * R, Math.sin(a) * R, rg); } });
  addGolden(4); wbAdd();
}
function bossPos(R) { return { x: 0, z: -(R.trial ? 22 : 86) }; }
function spawnRegionMobs(id) {
  var R = REGIONS[id], rg = rngOf(5000 + id), bp = bossPos(R);
  (R.mobs || []).forEach(function (q, i) {
    var d = mobDef(q[0], q[1], q[2], q[3], false, false, q[4]);
    for (var n = 0; n < 27; n++) { var a = rg() * 6.283, rr = 15 + i * 21 + rg() * 19, // 종류마다 27마리 (v0.5에서 3배)
      x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (Math.hypot(x - bp.x, z - bp.z) < 16) { x = -x; z = -z; } addMob(q[0], d, x, z, rg); }
  });
  addMob(R.boss[0], mobDef(R.boss[0], R.boss[1], R.boss[2], R.boss[3], true, R.raid, R.boss[4]), bp.x, bp.z, rg, true);
  if (!R.trial) addGolden(R.lv[0]);
}
// v3.0: 작은 소품(풀 뭉치·수정·기둥·가장자리 바위)을 색깔별로 한 덩어리로 합침 → 지역마다 그리는 횟수가 150번쯤 줄어듦
function staticMerge(parent, list) {
  var G = {};
  list.forEach(function (m) { m.updateMatrix(); var k = m.material.type + '|' + m.material.color.getHex() + '|' + (m.castShadow ? 1 : 0); (G[k] = G[k] || { mat: m.material, cs: m.castShadow, a: [] }).a.push(m); });
  Object.keys(G).forEach(function (k) {
    var q = G[k], n = 0, geos = q.a.map(function (m) { var ge = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); ge.applyMatrix4(m.matrix); n += ge.attributes.position.count; return ge; });
    var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), o = 0;
    geos.forEach(function (ge) { pos.set(ge.attributes.position.array, o); nor.set(ge.attributes.normal.array, o); o += ge.attributes.position.count * 3; ge.dispose(); });
    var mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(pos, 3)); mg.setAttribute('normal', new T.BufferAttribute(nor, 3));
    var mesh = new T.Mesh(mg, q.mat); mesh.castShadow = q.cs; mesh.receiveShadow = true; parent.add(mesh);
  });
}
function buildRegion(id) {
  var mergeL = [];
  var R = REGIONS[id], g = new T.Group(), rg = rngOf(9000 + id), sol = [], rad = R.trial ? 42 : 100, bp = bossPos(R);
  var gr = new T.Mesh(groundGeo(), groundPaint(new T.MeshLambertMaterial({ color: R.ground, map: noiseTex }), id)); gr.renderOrder = -5; gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; g.add(gr);
  var pf = new T.Mesh(new T.CylinderGeometry(9, 9.4, 0.3, 28), mat(0x7d78a4)); pf.position.y = 0.1; pf.receiveShadow = true; g.add(pf);
  var pt = new T.Mesh(new T.TorusGeometry(1.7, 0.2, 8, 24), new T.MeshBasicMaterial({ color: 0xb49bff })); pt.position.y = 2.1; g.add(pt); glow(pt, 0xb49bff, 7);
  var pd = new T.Mesh(new T.CircleGeometry(1.6, 20), new T.MeshBasicMaterial({ color: 0x8f7bff, transparent: true, opacity: 0.45, side: T.DoubleSide })); pd.position.y = 2.1; g.add(pd);
  var ar = new T.Mesh(new T.RingGeometry(13, 13.6, 40), new T.MeshBasicMaterial({ color: 0xff4a5a, transparent: true, opacity: 0.7, side: T.DoubleSide })); ar.rotation.x = -Math.PI / 2; ar.position.set(bp.x, 0.07, bp.z); if (!R.camp) g.add(ar);
  for (var e = 0; e < 30; e++) { var ea = e / 30 * 6.283, ek = new T.Mesh(new T.DodecahedronGeometry(3 + rg() * 2, 0), mat(0x4a4458)); ek.position.set(Math.cos(ea) * (rad + 4), 1.5, Math.sin(ea) * (rad + 4)); mergeL.push(ek); }
  var n = R.trial ? 14 : 85;
  for (var i = 0; i < n; i++) {
    var a = rg() * 6.283, rr = 13 + rg() * (rad - 16), x = Math.cos(a) * rr, z = Math.sin(a) * rr, s = 0.8 + rg() * 0.9, t = R.prop[Math.floor(rg() * R.prop.length)], o = new T.Group(), cr = 0;
    if (Math.hypot(x - bp.x, z - bp.z) < 15 || inObst(id, x, z, 2)) continue;
    if (t === 'tree') { var tk = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.5 * s, 2.2 * s, 6), mat(0x6b4a2b)); tk.position.y = 1.1 * s; tk.castShadow = true; o.add(tk); for (var q = 0; q < 3; q++) { var c = new T.Mesh(new T.ConeGeometry((2.2 - q * 0.5) * s, 2.4 * s, 7), mat(R.leaf)); c.position.y = (2.8 + q * 1.4) * s; c.castShadow = true; o.add(c); } cr = 0.7 * s; }
    else if (t === 'rock') { var rk = new T.Mesh(new T.DodecahedronGeometry(1.3 * s, 0), mat(0x7d8296)); rk.position.y = 0.6 * s; rk.rotation.set(rg() * 3, rg() * 3, rg() * 3); rk.castShadow = true; o.add(rk); cr = 1.2 * s; }
    else if (t === 'crystal') { var cy = new T.Mesh(new T.OctahedronGeometry(0.8 * s, 0), new T.MeshBasicMaterial({ color: R.leaf })); cy.scale.y = 2.4; cy.position.set(x, 1.6 * s, z); mergeL.push(cy); cr = 0.7 * s; }
    else if (t === 'pillar') { var pl = new T.Mesh(new T.CylinderGeometry(0.7, 0.8, 6 * s, 8), mat(0x6a6478)); pl.position.set(x, 3 * s, z); pl.castShadow = true; mergeL.push(pl); var cp = box(1.9, 0.5, 1.9, mat(0x6a6478)); cp.position.set(x, 6 * s, z); mergeL.push(cp); cr = 0.9; }
    else { for (var b = 0; b < 4; b++) { var bl = new T.Mesh(new T.ConeGeometry(0.16, 1.1 * s, 4), mat(R.leaf)); bl.position.set(x + rg() - 0.5, 0.55 * s, z + rg() - 0.5); mergeL.push(bl); } }
    o.position.set(x, 0, z); g.add(o); if (cr) sol.push({ x: x, z: z, r: cr });
    if (t === 'tree' || t === 'rock') envQ.push({ t: t, o: o, p: g, x: x, z: z, s: t === 'tree' ? s : s * 0.95, tint: id === 1 ? null : R.leaf });
  }
  staticMerge(g, mergeL);
  if (!R.trial) scatter(g, 7000 + id, id === 1 || id === 2 || id === 4 ? 4200 : 1000, 10, rad - 2, new T.Color(R.ground).lerp(new T.Color(R.leaf), id === 1 || id === 2 || id === 4 ? 0.35 : 0.12).getHex(), new T.Color(R.ground).multiplyScalar(0.7).getHex(), id === 1 || id === 2 || id === 4 ? 900 : 260, function (x, z) { return Math.hypot(x - bp.x, z - bp.z) < 13 || inPond(id, x, z) || inObst(id, x, z, 0.5); });
  var fm = mat(new T.Color(R.fog).multiplyScalar(0.55).getHex()); for (var mt = 0; mt < 20; mt++) { var ma = mt / 20 * 6.283 + rg() * 0.2, mR = 165 + rg() * 30, mh = 40 + rg() * 60, mc = new T.Mesh(new T.ConeGeometry(26 + rg() * 16, mh, 6), fm); mc.position.set(Math.cos(ma) * mR, mh / 2 - 2, Math.sin(ma) * mR); g.add(mc); }
  if (typeof groundDetail === 'function') { groundDetail(g, 229); pondBuild(g, id); terrainBuild(g, id, sol); aoBlobs(g, sol); }
  scene.add(g); regGroups[id] = g; regSolids[id] = sol; envApply(); landmarksTry();
}
function loadRegion(id) {
  mobs.forEach(function (m) { scene.remove(m.mesh); }); mobs.length = 0;
  projs.forEach(function (p) { scene.remove(p.mesh); }); projs.length = 0;
  slams.forEach(function (s) { scene.remove(s.mesh); }); slams.length = 0;
  REG = id; var R = REGIONS[id]; terrSet(id); perfCalm(); warmStart();
  r0Objs.forEach(function (o) { o.visible = id === 0 && !o.userData.gone; });
  if (id !== 0 && !regGroups[id]) buildRegion(id);
  for (var k in regGroups) { var rgOn = +k === id, rgG = regGroups[k]; rgG.visible = rgOn; if (rgOn && !rgG.parent) scene.add(rgG); else if (!rgOn && rgG.parent === scene) scene.remove(rgG); } // v3.0: 안 쓰는 지역은 장면에서 아예 뺌 (매 프레임 위치 계산을 안 하게)
  if (id === 0) { solids = solids0; curR = WORLD_R; SAFE = VILLAGE_R; scene.fog.color.set(0x2a2f6e); hemi.color.set(0xa9a2ff); spawnMobs(); P.x = 0; P.z = 15; P.rot = 0; cam.yaw = Math.PI; }
  else { solids = regSolids[id]; curR = R.trial ? 42 : 100; SAFE = 9; scene.fog.color.set(R.fog); hemi.color.set(new T.Color(R.fog).lerp(new T.Color(0xffffff), 0.6)); if (R.tower) { towerF = Math.floor(C.st.t / 10) * 10 + 1; towerWait = 0; towerSpawn(); } else if (R.camp) campStart(); else spawnRegionMobs(id); P.x = 0; P.z = 4.5; P.rot = Math.PI; cam.yaw = 0; }
  if (!R.camp) campLeave(); v9Region(); v3Region(); BGM.vicT = 0; P.riding = false; zoneNow = ''; $('boss').style.display = 'none'; scene.background = skyFor(id); skyApply(id); placeChests(); hazardClear(); ambFor(id); combo = 0; comboT = 0; $('combo').style.opacity = 0;
  if (id !== 0 && !R.tower && !R.camp) msg(R.icon + ' ' + R.name + (R.trial ? '\n👑 시험의 보스를 쓰러뜨리기' : '\n몬스터 Lv.' + R.lv[0] + '~' + R.lv[1] + ' · 북쪽 끝에 👑 보스' + (R.raid ? ' (친구와 함께 추천)' : '')), 4);
}

// ── 보스 (움직임은 「연출·재미」 묶음의 bossAI): 바닥의 빨간 원과 빨간 길은 피하기!
function slamStep(dt) {
  for (var i = slams.length - 1; i >= 0; i--) {
    var s = slams[i]; s.t -= dt; s.mesh.material.opacity = 0.3 + 0.35 * (1 - s.t / 1.15);
    if (s.t <= 0) {
      scene.remove(s.mesh); slams.splice(i, 1); ringFx(s.x, s.z, 0xff2a3a, s.r * 1.4); shake = 0.3; beep(90, 0.3, 'sawtooth', 0.1, 40);
      if (!s.m.dead && !P.dead && Math.hypot(P.x - s.x, P.z - s.z) < s.r) hurtPlayer(s.m, 1.9);
    }
  }
}

// ── 이야기 임무 (순서대로 하나씩)
var QUESTS = [
  { t: 'kill', reg: 0, n: 5, text: '마을 밖 슬라임 5마리 잡기', pot: 2 },
  { t: 'lv', n: 5, text: '레벨 5 되기', gold: 150, pot: 3 },
  { t: 'elite', n: 1, text: '★ 정예 몬스터 1마리 잡기', gold: 300, pet: 'slime' },
  { t: 'lv', n: 10, text: '레벨 10 되기 (인간 왕국 가는 길이 열림)', gold: 400, story: 'gate' },
  { t: 'kill', reg: 1, n: 40 }, { t: 'boss', reg: 1, text: '왕국을 위협하는 오우거 대장 처치', story: 'human', title: '인간 왕국의 벗' },
  { t: 'kill', reg: 2, n: 50, text: '오염된 정령의 숲 정화: 몬스터 50마리' }, { t: 'boss', reg: 2, text: '타락한 숲의 정령 정화', story: 'elf', pet: 'wisp', title: '숲의 친구' },
  { t: 'kill', reg: 3, n: 60 }, { t: 'boss', reg: 3, text: '고대 광산의 주인 처치', story: 'dwarf', title: '광산의 영웅' },
  { t: 'kill', reg: 4, n: 60 }, { t: 'boss', reg: 4, text: '부족 최강의 전사와 결투', story: 'beast', mount: true, title: '전설의 계승자' },
  { t: 'kill', reg: 5, n: 60 }, { t: 'boss', reg: 5, text: '마왕 처치', story: 'end1', legend: true, pet: 'dragon', title: '마왕을 쓰러뜨린 자' },
  { t: 'kill', reg: 6, n: 80 }, { t: 'boss', reg: 6 }, { t: 'kill', reg: 7, n: 80 }, { t: 'boss', reg: 7 },
  { t: 'kill', reg: 8, n: 90 }, { t: 'boss', reg: 8, text: '고대신 처치', story: 'end2', title: '신을 넘어선 자' },
  { t: 'kill', reg: 9, n: 90 }, { t: 'boss', reg: 9 }, { t: 'kill', reg: 10, n: 100 }, { t: 'boss', reg: 10 },
  { t: 'kill', reg: 11, n: 100 }, { t: 'boss', reg: 11, text: '차원의 지배자 처치', story: 'end3', title: '차원의 수호자' }
];
function questText() {
  var q = QUESTS[C.q]; if (!q) return '모든 이야기를 끝냈음! 🎉';
  var t = q.text || (q.t === 'kill' ? REGIONS[q.reg].name + '의 몬스터 ' + q.n + '마리 잡기' : '👑 ' + REGIONS[q.reg].boss[1] + ' 처치 (' + REGIONS[q.reg].name + ')');
  return t + (q.n && q.t !== 'lv' ? ' (' + Math.min(q.n, C.qn) + '/' + q.n + ')' : '');
}
function questHud() { $('quest').textContent = '📜 ' + questText(); }
function questDone() {
  var q = QUESTS[C.q], L = q.reg != null ? (q.t === 'boss' ? REGIONS[q.reg].boss[2] : Math.max(3, REGIONS[q.reg].lv[0])) : C.lv;
  var exp = q.t === 'boss' ? expNeed(L) * 2 : q.t === 'kill' ? expNeed(L) : 0;
  if (q.reg >= 1) exp = Math.round(bandExp(q.reg) * (q.t === 'boss' ? (q.reg >= 6 ? 0.38 : 0.3) : (q.reg >= 6 ? 0.34 : 0.25))); // 임무만 따라가도 다음 지역 레벨이 되게 (v0.8.2)
  var gold = q.gold || (q.t === 'boss' ? 60 * L : 25 * L), lines = ['📜 임무 완료!  +' + gold.toLocaleString() + '🪙' + (exp ? ' · +' + exp.toLocaleString() + ' 경험치' : '')];
  C.q++; C.qn = 0;
  if (q.pot) { C.pot = Math.min(POTION.max, C.pot + q.pot); lines.push('🧪 물약 ' + q.pot + '개'); }
  if (q.pet && C.pets.indexOf(q.pet) < 0) { C.pets.push(q.pet); if (!C.pet) C.pet = q.pet; setPet(); lines.push('🐾 새 펫: ' + PETS[q.pet].n + ' (' + PETS[q.pet].d + ')'); }
  if (q.mount) { C.mount = true; $('bMount').style.display = 'block'; lines.push('🐺 탈것: 초원 늑대를 얻었음'); }
  if (q.title) { C.title = q.title; lines.push('🏅 칭호: ' + q.title); }
  if (q.legend) { var lid = 'w:' + C.job + ':L'; if (C.eq.w) C.inv.push(C.eq.w); C.eq.w = lid; lines.push('⚔️ 전설 무기: ' + FINAL_W[C.job]); }
  SFX.lvup(); gainExp(exp, gold); redress(); questHud(); rebuildSkills();
  if (q.story) showStory(q.story, lines); else msg(lines.join('\n'), 4);
  questLv();
}
// 그 지역 레벨 구간을 다 올리는 데 드는 경험치
function bandExp(reg) { var a = REGIONS[reg].lv[0], b = REGIONS[reg].lv[1], t = 0; for (var l = a; l < b; l++) t += expNeed(l); return t; }
// 밸런스 패치 선물 (한 번만): 예전 버전에서 이야기를 앞서 나간 캐릭터는 지금 임무에 맞는 레벨로 올려 줌
var Q_ENTER = [0, 10, 27, 47, 67, 88, 105, 139, 174, 205, 239, 274];
function balGift() {
  if (C.bal1) return 0; C.bal1 = 1;
  var r = Math.floor((C.q - 2) / 2); if (r < 1) return 0;
  var fl = r > 11 ? 283 : C.q === 3 + 2 * r ? REGIONS[r].boss[2] - 8 : Q_ENTER[r];
  if (C.lv >= fl) return 0; C.lv = fl; C.exp = 0; return fl;
}
function questLv() { var q = QUESTS[C.q]; if (q && q.t === 'lv' && C.lv >= q.n) questDone(); }
function dailyCheck() { var d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (!C.daily || C.daily.d !== k) C.daily = { d: k, p: [0, 0, 0], c: [0, 0, 0] }; }
var DAILY = [{ n: 40, t: '몬스터 40마리 잡기' }, { n: 4, t: '★ 정예 몬스터 4마리 잡기' }, { n: 1, t: '👑 보스 1번 쓰러뜨리기' }];
function onKill(m) {
  tutDone(1); perkKill(m); if (ctOn()) CT.score += m.boss ? 10 : m.elite ? 3 : 1; if (pk('leech') && !P.dead) P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp * 0.03 * pk('leech'));
  C.st.k++; if (m.elite) C.st.e++; if (m.boss) C.st.b++; if (m.flee) C.st.g++;
  if (m.flee) { banner('💰 황금 슬라임 처치!'); var gb = bandFor(m.d.lv); giveItem(item('w:' + C.job + ':' + gb + ':' + (Math.random() < 0.3 ? 3 : 2)), '황금 슬라임에게서 얻었음'); }
  dailyCheck(); C.daily.p[0]++; if (m.elite) C.daily.p[1]++; if (m.boss) C.daily.p[2]++;
  var q = QUESTS[C.q], R = REGIONS[REG];
  if (q) {
    if (q.t === 'kill' && q.reg === REG && !m.boss) C.qn++;
    else if (q.t === 'elite' && m.elite) C.qn++;
    else if (q.t === 'boss' && q.reg === REG && m.boss) C.qn = 1;
    if ((q.n && C.qn >= q.n) || (q.t === 'boss' && C.qn >= 1)) questDone(); else questHud();
  }
  if (m.boss && R.trial && !R.tower && !R.camp) {
    C.adv = R.trial; if (R.trial === 1) C.br = C.brPick || 'a';
    redress(); rebuildSkills(); SFX.lvup();
    showStory(R.trial === 1 ? 'job2' : 'job3', ['✨ 전직 성공! 이제 「' + advInfo(C).name + '」', '새 스킬이 생겼음'], function () { loadRegion(0); });
  }
  save();
}
function partyBonus() { for (var k in PEERS) { var o = PEERS[k]; if (o.rg === REG && Math.hypot(o.x - P.x, o.z - P.z) < 25) return 1.2; } return 1; } // 친구와 가까이서 사냥하면 경험치 +20%

// ── 이야기 장면
var STORY = {
  intro: ['아주 오래전, 인간·엘프·드워프·수인족은 평화롭게 살고 있었음.', '어느 날 마왕이 나타나 세계를 위협했고, 네 종족은 힘을 합쳐 맞섰지만 마왕을 완전히 물리치지 못했음.', '그리고 지금, 새로운 영웅이 초보자 마을에 도착함. 바로 너!', '네 종족의 인정을 받고 마왕을 쓰러뜨리자. 먼저 마을 밖 몬스터부터!'],
  gate: ['마을 서쪽의 🌀 차원문이 빛나기 시작했음!', '차원문으로 다른 지역에 갈 수 있음. 첫 목적지는 인간 왕국 변두리.', '지역마다 북쪽 끝에 👑 보스가 있음. 바닥의 빨간 원은 꼭 피하기!'],
  human: ['오우거 대장이 쓰러지자 인간 왕국의 왕이 말했음.', '"그대의 용기를 인간 왕국이 인정하노라!"', '🏰 인간의 인정 (1/4). 다음은 오염된 정령의 숲.'],
  elf: ['숲을 뒤덮던 보랏빛 안개가 걷히고 정령들이 노래하기 시작했음.', '"숲을 구해 준 그대를 엘프의 친구로 인정하겠어요."', '🌳 엘프의 인정 (2/4). 다음은 드워프의 고대 광산.'],
  dwarf: ['"허허! 광산의 주인을 쓰러뜨리다니, 드워프보다 단단한 녀석이군!"', '⛏️ 드워프의 인정 (3/4). 마지막은 수인족의 초원.'],
  beast: ['부족 최강의 전사가 웃으며 손을 내밀었음. "졌다! 너야말로 진짜 전사다."', '🌾 수인족의 인정 (4/4). 네 종족 모두에게 인정받았음!', '칭호 「전설의 계승자」를 얻었음. 이제 마왕의 성에 도전할 수 있음.'],
  end1: ['마왕이 쓰러지고, 하늘을 덮던 어둠이 걷혔음.', '네 종족은 영웅의 이름을 노래했음. — 1차 이야기 끝 —', '하지만 마왕의 왕좌 뒤에는 오래된 신전으로 가는 문이 숨어 있었음…', '마왕 뒤에 숨겨진 진실을 찾아 「잊힌 신전」으로!'],
  end2: ['고대신이 빛이 되어 흩어졌음. 마왕을 조종하던 것은 잠들어 있던 고대신이었음.', '— 2차 이야기 끝 —', '그 순간 하늘이 갈라지며 차원의 균열이 열렸음. 균열 너머에서 무언가가 다가옴…'],
  end3: ['차원의 지배자가 쓰러지고 균열이 닫혔음.', '모든 차원이 평화를 되찾았음. 너는 진짜 전설이 되었음!', '— LEGENDS OF FANTASY 끝 — 함께해 줘서 고마워! 🎉'],
  job2: ['시험의 수호자가 무릎을 꿇었음. "그대는 새 힘을 가질 자격이 있다."'],
  job3: ['전설의 그림자가 사라지며 빛이 몸을 감쌌음. 3차 전직 성공!']
};
var storyQ = [], storyThen = null;
function showStory(key, extra, then) { storyQ = (STORY[key] || []).concat(extra || []); storyThen = then || null; paused = true; nextStory(); show('story'); }
function nextStory() {
  if (!storyQ.length) { paused = false; show(null); save(); var f = storyThen; storyThen = null; if (f) f(); return; }
  $('storyT').textContent = storyQ.shift(); $('bStory').textContent = storyQ.length ? '다음 ▶' : '확인';
}
$('bStory').onclick = nextStory;

// ── 차원문
function nearGate() { return REG === 0 ? Math.hypot(P.x - GATE.x, P.z - GATE.z) < 5.5 : Math.hypot(P.x, P.z) < 5.5; }
function openGate() {
  if (REG !== 0) { loadRegion(0); return; }
  var h = '';
  h += '<button class="card" data-r="' + CAMP + '" style="border-color:#ff9a3a"><em>🔥</em><b>밤 버티기</b>모닥불 지키기<i>최고 ' + C.st.nt + '번의 밤 · 형제와 함께!</i></button>';
  h += '<button class="card' + (C.q >= 4 ? '' : ' lock') + '" data-r="' + (C.q >= 4 ? TOWER : '') + '"><em>🗼</em><b>시련의 탑</b>끝없는 도전<i>최고 ' + C.st.t + '층 · ' + (Math.floor(C.st.t / 10) * 10 + 1) + '층부터</i></button>';
  for (var i = 1; i <= 11; i++) { var R = REGIONS[i], ok = regOpen(i); h += '<button class="card' + (ok ? '' : ' lock') + '" data-r="' + (ok ? i : '') + '"><em>' + (ok ? R.icon : '🔒') + '</em><b>' + R.name + '</b>Lv.' + R.lv[0] + '~' + R.lv[1] + '<i>' + (ok ? (C.lv < R.lv[0] - 3 ? '아직 위험함' : '갈 수 있음') + (R.raid ? ' · 레이드 보스' : '') : '이야기 임무를 더 하면 열림') + '</i></button>'; }
  $('gateC').innerHTML = h; paused = true; show('gate');
}
$('gateC').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && b.dataset.r) { paused = false; show(null); loadRegion(+b.dataset.r); } });
$('bGateX').onclick = function () { paused = false; show(null); };
$('bGate').onclick = openGate;

// ── 스킬 (직업마다 3개 + 2차 전직 1개 + 3차 전직 1개). 버튼 또는 숫자 키 1~5
var SKILLS = {
  warrior: [{ n: '회전 베기', i: '🌀', lv: 1, cd: 6, k: 'nova', r: 4.5, m: 1.8 }, { n: '방패 돌진', i: '🛡️', lv: 4, cd: 9, k: 'dash', d: 9, m: 2.2, stun: 1.5 }, { n: '전투의 함성', i: '📣', lv: 8, cd: 25, k: 'buff', t: 8, atk: 1.4, def: 1.5, heal: 0.15 }],
  mage: [{ n: '화염구', i: '🔥', lv: 1, cd: 5, k: 'blast', r: 4, m: 2.4 }, { n: '얼음 폭풍', i: '❄️', lv: 4, cd: 10, k: 'nova', r: 7, m: 1.6, stun: 2.5 }, { n: '번개 사슬', i: '⚡', lv: 8, cd: 14, k: 'chain', c: 6, r: 16, m: 2.6 }],
  archer: [{ n: '연속 사격', i: '🎯', lv: 1, cd: 5, k: 'chain', c: 5, r: 20, m: 1.1 }, { n: '바람 걸음', i: '💨', lv: 4, cd: 12, k: 'buff', t: 6, spd: 1.6, atk: 1.3 }, { n: '화살비', i: '🌧️', lv: 8, cd: 14, k: 'blast', r: 6, m: 3 }],
  assassin: [{ n: '그림자 찌르기', i: '👤', lv: 1, cd: 4, k: 'blink', r: 14, m: 2.5 }, { n: '연막', i: '🌫️', lv: 4, cd: 12, k: 'nova', r: 5, m: 0.8, stun: 3 }, { n: '칼날 폭풍', i: '🌪️', lv: 8, cd: 14, k: 'nova', r: 4.8, m: 4.5 }]
};
var ADV = {
  warrior: { a: { n: '수호 기사', d: '체력 +25% · 방어력 +30%', hp: 1.25, def: 1.3, sk: { n: '신성한 방패', i: '✨', cd: 22, k: 'buff', t: 8, def: 2.5, heal: 0.3 } }, b: { n: '광전사', d: '공격력 +25%', atk: 1.25, sk: { n: '분노의 일격', i: '💢', cd: 15, k: 'nova', r: 6, m: 4.5 } }, f: { n: '발키리', sk: { n: '발할라의 심판', i: '🪽', cd: 40, k: 'nova', r: 10, m: 7, heal: 0.3 } } },
  mage: { a: { n: '불의 현자', d: '공격력 +25%', atk: 1.25, sk: { n: '메테오', i: '☄️', cd: 16, k: 'blast', r: 8, m: 4.5 } }, b: { n: '얼음 현자', d: '체력 +15% · 방어력 +20%', hp: 1.15, def: 1.2, sk: { n: '빙하 감옥', i: '🧊', cd: 18, k: 'nova', r: 9, m: 2.5, stun: 4 } }, f: { n: '9서클 마법사', sk: { n: '9서클: 별의 종말', i: '🌌', cd: 40, k: 'blast', r: 11, m: 8 } } },
  archer: { a: { n: '저격수', d: '치명타 +20%', crit: 0.2, sk: { n: '관통 사격', i: '💥', cd: 12, k: 'blast', r: 3, m: 5.5 } }, b: { n: '바람 사수', d: '이동 속도 +15%', spd: 1.15, sk: { n: '폭풍 화살', i: '🌬️', cd: 13, k: 'chain', c: 9, r: 22, m: 1.6 } }, f: { n: '아르테미스', sk: { n: '달의 화살', i: '🌙', cd: 40, k: 'chain', c: 15, r: 26, m: 3 } } },
  assassin: { a: { n: '그림자 무사', d: '공격력 +20%', atk: 1.2, sk: { n: '분신 난무', i: '👥', cd: 14, k: 'nova', r: 6, m: 4.2 } }, b: { n: '독 암살자', d: '치명타 +15%', crit: 0.15, sk: { n: '맹독 안개', i: '☠️', cd: 14, k: 'blast', r: 5.5, m: 3.6, stun: 2 } }, f: { n: '사신', sk: { n: '사신의 낫', i: '💀', cd: 40, k: 'nova', r: 9, m: 8 } } }
};
function advInfo(c) {
  var o = { hp: 1, atk: 1, def: 1, spd: 1, crit: 0, name: JOBS[c.job].name }, A = ADV[c.job], b = A[c.br];
  if (c.adv >= 1 && b) { o.hp *= b.hp || 1; o.atk *= b.atk || 1; o.def *= b.def || 1; o.spd *= b.spd || 1; o.crit += b.crit || 0; o.name = b.n; }
  if (c.adv >= 2) { o.hp *= 1.2; o.atk *= 1.2; o.def *= 1.2; o.name = A.f.n; } // 최종 직업: 모든 능력 +20%
  return o;
}
var JOB_COL = { warrior: 0xffd9a0, mage: 0xb49bff, archer: 0x9fe0a0, assassin: 0xc8a8ff };
var skList = [], skCd = {};
function mySkills() { var l = SKILLS[C.job].filter(function (s) { return C.lv >= s.lv; }), A = ADV[C.job]; if (C.adv >= 1 && A[C.br]) l.push(A[C.br].sk); if (C.adv >= 2) l.push(A.f.sk); return l.concat(ultList(C)); }
function rebuildSkills() {
  if (!C) return; skList = mySkills(); var h = '';
  skList.forEach(function (s, k) { h += '<button data-k="' + k + '" title="' + s.n + '">' + s.i + '<i></i><u>' + s.n + '</u></button>'; });
  $('sk').innerHTML = h;
}
$('sk').addEventListener('pointerdown', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) { e.preventDefault(); useSkill(+b.dataset.k); } });
window.addEventListener('keydown', function (e) { var k = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code); if (k >= 0 && playing && !paused) useSkill(k); });
function skHit(m, s) { var r = rollDmg(); hurtMob(m, r.d * s.m * reapBoost * (1 + 0.06 * pk('skill')) * (s.ult ? 1 + 0.08 * pk('ult') : 1), r.crit); if (s.stun && !m.dead) m.stun = m.boss ? s.stun * 0.4 : s.stun; }
function useSkill(k) {
  var s = skList[k]; if (!s || !playing || paused || P.dead || skCd[s.n] > 0) return;
  reapBoost = 1; if (s.n === '사신의 낫' && isReaper(C) && souls >= SOUL_MAX) { reapBoost = 2; souls = 0; soulHud(); var rh = Math.round(P.st.maxHp * 0.2); P.hp = Math.min(P.st.maxHp, P.hp + rh); banner('💀 영혼 해방! 사신의 낫 2배'); ringFx(P.x, P.z, 0x9a5aff, 20); burst(P.x, 1.5, P.z, 0x9a5aff, 70, 12, 1.2, 0.8, 5); shake = 0.4; }
  var col = JOB_COL[C.job], tg = nearestMob(s.r && s.k !== 'nova' ? Math.max(s.r, 18) : 18), i, m, hit = 0;
  if (tg) P.rot = Math.atan2(tg.x - P.x, tg.z - P.z);
  var fx0 = Math.sin(P.rot), fz0 = Math.cos(P.rot), cx = P.x, cz = P.z, rr = s.r || 3;
  if ((s.k === 'blink') && !tg) { msg('가까운 적이 없음', 1); return; }
  P.riding = false; P.swing = 0.28; skCd[s.n] = s.cd * (1 - 0.08 * pk('cd')); tutDone(2); heroAct(P.mesh.userData, s.ult ? 'ult' : 'skill');
  if (s.k === 'blast') { cx = tg ? tg.x : P.x + fx0 * 7; cz = tg ? tg.z : P.z + fz0 * 7; }
  if (s.k === 'dash') { for (i = 0; i < 9; i++) { P.x += fx0 * s.d / 9; P.z += fz0 * s.d / 9; collide(P, 0.6); for (var q = 0; q < mobs.length; q++) { m = mobs[q]; if (!m.dead && !m.dashed && Math.hypot(m.x - P.x, m.z - P.z) < 2.6 + m.d.size) { m.dashed = 1; skHit(m, s); } } } mobs.forEach(function (x) { x.dashed = 0; }); cx = P.x; cz = P.z; rr = 3; }
  if (s.k === 'blink') { P.x = tg.x - fx0 * (1.4 + tg.d.size); P.z = tg.z - fz0 * (1.4 + tg.d.size); skHit(tg, s); cx = P.x; cz = P.z; rr = 2.5; }
  if (s.k === 'nova' || s.k === 'blast') for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (!m.dead && Math.hypot(m.x - cx, m.z - cz) < s.r + m.d.size * 0.6) skHit(m, s); }
  if (s.k === 'chain') {
    var near = mobs.filter(function (x) { return !x.dead && Math.hypot(x.x - P.x, x.z - P.z) < s.r; }).sort(function (a, b) { return Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z); });
    for (i = 0; i < s.c; i++) { m = near[i % Math.max(1, near.length)]; if (!m || m.dead) continue; shoot(JOBS[C.job].melee ? 'archer' : C.job, P.x, P.z, Math.atan2(m.x - P.x, m.z - P.z), m, true); skHit(m, s); }
    rr = 2;
  }
  if (s.k === 'buff') { P.buff = { t: s.t, atk: s.atk || 1, def: s.def || 1, spd: s.spd || 1 }; if (s.heal) { var hl = Math.round(P.st.maxHp * s.heal); P.hp = Math.min(P.st.maxHp, P.hp + hl); floatText(P.x, 3.4, P.z, '+' + hl, 'xp'); } rr = 4; }
  skillFx(s, cx, cz, col, rr); if (s.ult) { ultFx(s, cx, cz, col, rr); feelUlt(s); } perkSkill(); reapBoost = 1;
  ringFx(cx, cz, col, rr * 1.7); if (s.cd >= 14) { ringFx(cx, cz, 0xffffff, rr * 2.4); shake = 0.3; }
  msgSkill(s); (s.k === 'buff' ? SFX.lvup : SFX.magic)(); NET.send({ t: 'sk', x: +cx.toFixed(1), z: +cz.toFixed(1), r: rr, c: col }); hud();
}
var skMsgT = 0;
function msgSkill(s) { var e = $('skn'); e.textContent = s.i + ' ' + s.n; e.style.opacity = 1; skMsgT = 1.1; }
function curSpd() { return (EGG.carry ? 0.88 + 0.06 * pk('eggrun') : 1) * (hasteT > 0 ? 1 + 0.1 * pk('haste') : 1) * P.st.spd * (P.buff ? P.buff.spd : 1) * (P.riding ? mountSpd() : 1) * (P.awake > 0 ? 1.25 : 1); }

// ── 전직: Lv.50에 2차(두 갈래 중 하나), Lv.100에 최종 직업. 시험장의 보스를 이겨야 함
function advReady() { return REG === 0 && ((C.lv >= 50 && C.adv === 0) || (C.lv >= 100 && C.adv === 1)); }
$('bAdv').onclick = function () {
  if (!advReady()) return;
  if (C.adv === 1) { loadRegion(13); return; }
  var A = ADV[C.job], h = '';
  ['a', 'b'].forEach(function (k) { h += '<button class="card" data-b="' + k + '"><em>' + A[k].sk.i + '</em><b>' + A[k].n + '</b>' + A[k].d + '<i>새 스킬: ' + A[k].sk.n + '</i></button>'; });
  $('advC').innerHTML = h; paused = true; show('adv');
};
$('advC').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && b.dataset.b) { C.brPick = b.dataset.b; paused = false; show(null); loadRegion(12); } });
$('bAdvX').onclick = function () { paused = false; show(null); };

// ── 펫·탈것
var PETS = { slime: { n: '아기 슬라임', d: '경험치 +10%', k: 'slime', c: 0x7fe0a0, s: 0.42, mk: 'slime', b: { exp: 0.1 } }, wisp: { n: '꼬마 정령', d: '골드 +20%', k: 'wisp', c: 0xffe08a, s: 0.55, mk: 'ghost', b: { gold: 0.2 } }, dragon: { n: '새끼 용', d: '공격력 +8%', k: 'wolf', c: 0xd04a3a, s: 0.5, mk: 'dragon', ms: 0.3, b: { atk: 0.08 } },
  // 알에서 나오는 펫 (v0.9). b: 보너스, ms: 진짜 모델일 때 크기
  bat: { n: '꼬마 박쥐', d: '치명타 +5%', k: 'wisp', c: 0x7a6aa8, s: 0.45, mk: 'bat', ms: 0.3, b: { crit: 0.05 } }, crab: { n: '집게 게', d: '체력 +10%', k: 'wolf', c: 0xd06a4a, s: 0.4, mk: 'crab', ms: 0.5, b: { hp: 0.1 } },
  imp: { n: '꼬마 도깨비', d: '골드 +15%', k: 'goblin', c: 0x6f9a3a, s: 0.45, mk: 'imp', ms: 0.42, b: { gold: 0.15 } }, wolf: { n: '아기 늑대', d: '이동 속도 +6%', k: 'wolf', c: 0xc8d0e0, s: 0.45, mk: 'wolf', ms: 0.45, b: { spd: 0.06 } },
  tree: { n: '새싹 정령', d: '체력 +15%', k: 'golem', c: 0x6aa84a, s: 0.3, mk: 'tree', ms: 0.33, b: { hp: 0.15 } }, yeti: { n: '꼬마 예티', d: '공격력 +6%', k: 'golem', c: 0xa0d8f0, s: 0.3, mk: 'yeti', ms: 0.33, b: { atk: 0.06 } },
  skel: { n: '해골 친구', d: '경험치 +12%', k: 'goblin', c: 0xe8e0d0, s: 0.45, mk: 'skel', ms: 0.38, b: { exp: 0.12 } }, cyc: { n: '외눈이', d: '공격력 +4% · 체력 +8%', k: 'golem', c: 0xc8a060, s: 0.3, mk: 'cyc', ms: 0.33, b: { atk: 0.04, hp: 0.08 } },
  demon: { n: '꼬마 악마', d: '공격력 +10% · 치명타 +5%', k: 'goblin', c: 0xd03a3a, s: 0.45, mk: 'demon', ms: 0.4, b: { atk: 0.1, crit: 0.05 } } };
var petMesh = null, mountMesh = null, pet = { x: 0, z: 0 };
function setPet() {
  if (petMesh) { scene.remove(petMesh); petMesh = null; }
  var p = C && PETS[C.pet]; if (!p) return;
  petMesh = buildMob(p.k, p.c, p.mk); petMesh.scale.setScalar(petMesh.userData.glb && p.ms ? p.ms : p.s); pet.x = P.x - 1.5; pet.z = P.z - 1.5; scene.add(petMesh);
}
$('bMount').onclick = function () { if (!(C.mount || C.drg) || P.dead) return; if (EGG.carry) { msg('알을 들고는 탈 수 없음', 1.5); return; } P.riding = !P.riding; if (P.riding) msg(flying() ? '🐉 하늘 용을 타고 날아오름! 나는 동안 몬스터가 못 쫓아옴 (공격하거나 맞으면 내림)' : '🐺 초원 늑대에 올라탔음 (공격하면 내림)', 2); };

// ── 한 프레임마다
var ctxShown = '', advShown = false, bossShown = null;
function advStep(dt) {
  slamStep(dt); juiceStep(dt); v7Step(dt); v8Step(dt); v9Step(dt); v10Step(dt); v11Step(dt); v12Step(dt); v14Step(dt); ultStep(dt); v3Step(dt);
  for (var k in skCd) if (skCd[k] > 0) skCd[k] -= dt;
  var bs = $('sk').children; for (var i = 0; i < bs.length; i++) { var s = skList[i]; if (s) bs[i].firstElementChild.style.setProperty('--cd', Math.max(0, (skCd[s.n] || 0) / s.cd) * 360 + 'deg'); }
  if (skMsgT > 0) { skMsgT -= dt; if (skMsgT <= 0) $('skn').style.opacity = 0; }
  if (P.buff) { P.buff.t -= dt; if (P.buff.t <= 0) P.buff = null; }
  var ctx = P.dead ? '' : nearGate() ? (REG === 0 ? '🌀 차원문 열기' : '🏘️ 마을로 돌아가기') : '';
  if (ctx !== ctxShown) { ctxShown = ctx; $('bGate').style.display = ctx ? 'block' : 'none'; $('bGate').textContent = ctx; $('bGate').disabled = ctx.indexOf('끝내면') > 0; }
  var ar = advReady(); if (ar !== advShown) { advShown = ar; $('bAdv').style.display = ar ? 'block' : 'none'; $('bAdv').textContent = C.adv === 0 ? '✨ 2차 전직 도전!' : C.job === 'assassin' ? '💀 3차 전직: 사신 도전!' : '🌟 3차 전직 도전!'; }
  // 보스 체력 띠
  var b = null; for (i = 0; i < mobs.length; i++) if (mobs[i].boss && !mobs[i].dead && Math.hypot(mobs[i].x - P.x, mobs[i].z - P.z) < 45) b = mobs[i];
  if (b !== bossShown) { bossShown = b; $('boss').style.display = b ? 'block' : 'none'; if (b) $('bossN').textContent = 'Lv.' + b.d.lv + ' ' + b.d.name; }
  if (b) $('bossB').style.width = Math.max(0, b.hp / b.d.hp * 100) + '%';
  // 펫이 졸졸 따라옴
  if (petMesh) { var tx = P.x - Math.sin(P.rot) * 1.6 + Math.cos(P.rot) * 1.3, tz = P.z - Math.cos(P.rot) * 1.6 - Math.sin(P.rot) * 1.3; pet.x += (tx - pet.x) * Math.min(1, dt * 4); pet.z += (tz - pet.z) * Math.min(1, dt * 4); petMesh.position.set(pet.x, 0.15 + Math.abs(Math.sin(tNow * 5)) * 0.25, pet.z); petMesh.rotation.y = Math.atan2(P.x - pet.x, P.z - pet.z); }
  // 탈것
  mountStep(dt); // v3.0: 늑대 또는 하늘 용
}
// 저장에 빠진 칸 채우기 (예전 버전 저장도 그대로 이어서 할 수 있게)
function ensure(c) {
  c.inv = (Array.isArray(c.inv) ? c.inv : []).filter(function (id) { return item(id); }).slice(0, INV_MAX + 10);
  var q = c.eq || {}; c.eq = { w: null, a: null, c: null };
  ['w', 'a', 'c'].forEach(function (s) { var it = item(q[s]); if (it && it.slot === s) c.eq[s] = it.id; });
  c.pot = Math.max(0, Math.min(POTION.max, c.pot | 0));
  var e = c.enh || {}; c.enh = { w: Math.max(0, Math.min(10, e.w | 0)), a: Math.max(0, Math.min(10, e.a | 0)), c: Math.max(0, Math.min(10, e.c | 0)) };
  c.adv = Math.max(0, Math.min(2, c.adv | 0)); c.br = c.br === 'b' ? 'b' : 'a';
  c.q = Math.max(0, Math.min(QUESTS.length, c.q | 0)); c.qn = Math.max(0, c.qn | 0);
  c.pets = (Array.isArray(c.pets) ? c.pets : []).filter(function (k) { return PETS[k]; }); if (!PETS[c.pet] || c.pets.indexOf(c.pet) < 0) c.pet = c.pets[0] || null;
  c.mount = !!c.mount; c.title = typeof c.title === 'string' ? c.title.slice(0, 20) : ''; c.seen = !!c.seen;
  var t0 = c.st || {}; c.st = {}; ['k', 'e', 'b', 'c', 'g', 'cb', 't', 'eg', 'cr', 'cw', 'nt', 'wb', 'sf'].forEach(function (k) { c.st[k] = Math.max(0, Math.floor(+t0[k] || 0)); });
  c.ach = c.ach && typeof c.ach === 'object' ? c.ach : {}; c.lucky = typeof c.lucky === 'string' ? c.lucky : ''; c.name = cleanName(c.name);
  var pk0 = c.pk && typeof c.pk === 'object' ? c.pk : {}, ps0 = c.ps && typeof c.ps === 'object' ? c.ps : {}; c.pk = {}; c.ps = {}; // 능력 카드·펫 별 (v0.9)
  PERKS.forEach(function (p) { var v = Math.max(0, Math.min(p.max, pk0[p.id] | 0)); if (v) c.pk[p.id] = v; }); c.pets.forEach(function (k) { c.ps[k] = Math.max(1, Math.min(5, ps0[k] | 0)); });
  c.pc = Array.isArray(c.pc) ? c.pc.filter(function (id) { return PERK[id]; }).slice(0, 3) : null; c.tut = Math.max(0, Math.min(9, c.tut | 0)); if (c.lv > 3 && !c.tut) c.tut = 9;
  cosEnsure(c); if (!c.mount && c.drg) c.ride = 'd';
  return c;
}
// 마을의 차원문
(function () {
  var g = new T.Group();
  var st = new T.Mesh(new T.CylinderGeometry(2.6, 3, 0.5, 16), mat(0x8d8fa8)); st.position.y = 0.25; g.add(st);
  var pt = new T.Mesh(new T.TorusGeometry(2.1, 0.25, 8, 28), new T.MeshBasicMaterial({ color: 0xb49bff })); pt.position.y = 2.9; g.add(pt);
  var pd = new T.Mesh(new T.CircleGeometry(2, 24), new T.MeshBasicMaterial({ color: 0x8f7bff, transparent: true, opacity: 0.5, side: T.DoubleSide })); pd.position.y = 2.9; g.add(pd);
  var sg = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 64, function (c) { c.font = '38px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.85)'; c.fillStyle = '#c8b8ff'; c.strokeText('🌀 차원문', 128, 46); c.fillText('🌀 차원문', 128, 46); }), depthTest: false, transparent: true }));
  sg.scale.set(4.4, 1.1, 1); sg.position.y = 5.9; g.add(sg);
  g.position.set(GATE.x, 0, GATE.z); g.rotation.y = Math.atan2(-GATE.x, -GATE.z); scene.add(g); r0Objs.push(g);
})();

// ───────── 연출·재미 (v0.6): 반짝이 효과, 콤보, 구르기, 각성, 보물 상자, 황금 슬라임, 작은 지도, 배경 음악 ─────────
var glowTex = canvasTex(64, 64, function (g) { var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
var noiseTex = canvasTex(256, 256, function (g, w, h) { g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h); for (var i = 0; i < 2600; i++) { var v = 170 + Math.floor(srand() * 85), s = 2 + srand() * 9; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.35)'; g.fillRect(srand() * w, srand() * h, s, s); } });
noiseTex.wrapS = noiseTex.wrapT = T.RepeatWrapping; noiseTex.repeat.set(26, 26);
var bursts = [], flies = [], orbs = [], chests = [], bolts = [];
// 반짝이 터뜨리기: 색, 개수, 속도, 지속 시간, 크기, 위로 솟는 힘
function burst(x, y, z, col, n, spd, life, size, up) {
  if (bursts.length > 46) { var o = bursts.shift(); scene.remove(o.p); o.p.geometry.dispose(); }
  if (opt.gfx === 'low') n = Math.ceil(n * 0.5);
  var pos = new Float32Array(n * 3), vel = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) {
    var a = Math.random() * 6.283, e = Math.random() * 2 - 1, r = Math.sqrt(1 - e * e), s = spd * (0.35 + Math.random() * 0.65);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = Math.cos(a) * r * s; vel[i * 3 + 1] = Math.abs(e) * s + (up || 0); vel[i * 3 + 2] = Math.sin(a) * r * s;
  }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  var p = new T.Points(g, new T.PointsMaterial({ color: col, size: size || 0.5, map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  p.frustumCulled = false; scene.add(p); bursts.push({ p: p, vel: vel, life: life, max: life });
}
function glowNear(r, sc, cam) { var e = this.matrixWorld.elements, d = Math.hypot(cam.position.x - e[12], cam.position.y - e[13], cam.position.z - e[14]), u = this.userData; if (u.o0 == null || this.material.opacity !== u.o1) u.o0 = this.material.opacity; u.o1 = this.material.opacity = u.o0 * Math.max(0, Math.min(1, (d - 4) / 9)); }
function glow(parent, col, size, y) { var s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 })); s.scale.set(size, size, 1); s.position.y = y || 0; s.onBeforeRender = glowNear; parent.add(s); return s; }
function bolt(x1, z1, x2, z2, col) { // 번개 줄기
  var pts = [], n = 7; for (var i = 0; i <= n; i++) { var t = i / n, j = (i === 0 || i === n) ? 0 : 1; pts.push(new T.Vector3(x1 + (x2 - x1) * t + (Math.random() - 0.5) * 1.4 * j, 1.6 + (Math.random() - 0.5) * 1.2 * j, z1 + (z2 - z1) * t + (Math.random() - 0.5) * 1.4 * j)); }
  var l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: col, transparent: true })); scene.add(l); bolts.push({ l: l, t: 0.22 });
}
// 맞았을 때·쓰러질 때
var hitStop = 0, combo = 0, comboT = 0, rage = 0, dodgeCd = 0;
function hitFx(m, crit, peer) {
  burst(m.x, 1.2 * m.d.size, m.z, crit ? 0xffd24a : 0xffffff, crit ? 14 : 6, crit ? 7 : 4.5, 0.35, crit ? 0.6 : 0.42);
  if (opt.gfx !== 'low' && fx2.length < 70) { fxFlare(m.x, 1.2 * m.d.size, m.z, crit ? 0xffd24a : 0xfff4d8, crit ? 4.6 : 2.6, crit ? 0.3 : 0.2); if (crit) fxShock(m.x, m.z, 2.8, 0xffd24a, 0.32); }
  if (peer) return;
  if (!m.boss && !m.dead) { var dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz) || 1; m.x += dx / d * 0.45; m.z += dz / d * 0.45; } // 살짝 밀려남
  if (crit) hitStop = 0.05;
  rage = Math.min(100, rage + (m.boss ? 1.2 : 0.6));
}
function deathFx(m) { burst(m.x, 1.1 * m.d.size, m.z, m.d.color != null ? m.d.color : (m.kind === 'slime' ? 0x2fc46e : m.kind === 'goblin' ? 0x6f9a3a : 0x8a8ea0), m.boss ? 70 : 20, m.boss ? 14 : 7, m.boss ? 1.4 : 0.7, m.boss ? 1 : 0.6, 2); }
var coinGeo = new T.SphereGeometry(0.16, 6, 5), coinMat = new T.MeshBasicMaterial({ color: 0xffd24a });
function lootFx(m) {
  var n = m.boss ? 16 : m.elite || m.flee ? 8 : 3;
  for (var i = 0; i < n; i++) { var c = new T.Mesh(coinGeo, coinMat); scene.add(c); flies.push({ mesh: c, x: m.x + (Math.random() - 0.5) * 2, z: m.z + (Math.random() - 0.5) * 2, t: -i * 0.04, T: 0.55 + Math.random() * 0.25 }); }
  if (Math.random() < 0.12 && !m.boss) { var o = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), new T.MeshBasicMaterial({ color: 0x6fff8a })); glow(o, 0x6fff8a, 1.6); o.position.set(m.x, 0.7, m.z); scene.add(o); orbs.push({ mesh: o, x: m.x, z: m.z, t: 15 }); }
}
function comboUp() { combo++; comboT = 4.5; feelCombo(combo); if (combo > C.st.cb) C.st.cb = combo; var e = $('combo'); e.innerHTML = '🔥 ' + combo + ' 콤보<i>보상 +' + Math.min(10, combo) * 5 + '%</i>'; e.style.opacity = combo >= 2 ? 1 : 0; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); if (combo % 10 === 0) { beep(880, 0.12, 'triangle', 0.08); beep(1320, 0.2, 'triangle', 0.08); } return 1 + Math.min(10, combo) * 0.05; }
function banner(t) { var e = $('banner'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
// 스킬마다 다른 효과
function skillFx(s, cx, cz, col, rr) {
  var n = s.n, fire = /화염|메테오|분노|종말/.test(n), ice = /얼음|빙하/.test(n), zap = /번개/.test(n), dark = /그림자|사신|맹독|연막|분신/.test(n), holy = /함성|방패|발할라|달의/.test(n);
  var c = fire ? 0xff6a2a : ice ? 0x9fe8ff : zap ? 0xfff27a : dark ? 0xb070ff : holy ? 0xffe9a8 : col;
  burst(cx, 1, cz, c, s.cd >= 14 ? 44 : 24, 6 + rr * 0.9, 0.75, 0.7, fire ? 5 : 2);
  if (fire) { var m = new T.Mesh(new T.CylinderGeometry(rr * 0.5, rr * 0.9, 9, 14, 1, true), new T.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.6, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(cx, 4.5, cz); scene.add(m); fx.push({ mesh: m, life: 0.45, max: 0.45, grow: 0.25 }); }
  if (ice) for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, sh = new T.Mesh(new T.ConeGeometry(0.4, 2.6, 5), new T.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.85 })); sh.position.set(cx + Math.cos(a) * rr * 0.75, 1.3, cz + Math.sin(a) * rr * 0.75); scene.add(sh); fx.push({ mesh: sh, life: 0.6, max: 0.6, grow: 0.15 }); }
  if (zap) mobs.forEach(function (m2) { if (!m2.dead && Math.hypot(m2.x - P.x, m2.z - P.z) < s.r) bolt(P.x, P.z, m2.x, m2.z, 0xfff27a); });
  skillArt(s, cx, cz, c, rr, fire, ice, zap, dark, holy);
  if (s.cd >= 40) { banner(s.i + ' ' + s.n + '!'); $('flash2').style.opacity = 0.7; setTimeout(function () { $('flash2').style.opacity = 0; }, 140); hitStop = 0.09; }
}
// 구르기: 잠깐 무적. 보스의 빨간 원을 피할 때 쓰기
function dodge() {
  if (!playing || paused || P.dead || dodgeCd > 0) return;
  var sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), mx = joy.x + ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0), mz = joy.y + ((keys.KeyS || keys.ArrowDown) ? 1 : 0) - ((keys.KeyW || keys.ArrowUp) ? 1 : 0);
  if (Math.hypot(mx, mz) > 0.2) P.rot = Math.atan2(mx * cy + mz * sy, -mx * sy + mz * cy);
  P.rollT = 0.3; P.inv = 0.45; dodgeCd = 2.2 * (1 - 0.2 * pk('roll')); tutDone(3); P.riding = false; beep(300, 0.18, 'sine', 0.06, 700); burst(P.x, 0.4, P.z, 0xd8d0c0, 8, 2.5, 0.4, 0.5);
}
function awaken() { if (rage < 100 || P.dead || paused) return; rage = 0; P.awake = 10; banner('⚡ 각성!'); SFX.lvup(); shake = 0.4; burst(P.x, 1.5, P.z, 0xffe14a, 60, 10, 1, 0.8, 4); $('bAwake').style.display = 'none'; }
$('dodge').addEventListener('pointerdown', function (e) { e.preventDefault(); dodge(); });
$('bAwake').addEventListener('pointerdown', function (e) { e.preventDefault(); awaken(); });
window.addEventListener('keydown', function (e) { if (e.code === 'ShiftLeft' || e.code === 'KeyK') dodge(); if (e.code === 'KeyR') awaken(); });
// 💰 황금 슬라임: 가끔 나타나 도망감. 잡으면 큰 골드와 좋은 장비
var noElite = false;
function addGolden(lv) {
  var d = mobDef('slime', '💰 황금 슬라임', lv, 0xffd24a); d.hp *= 4; d.gold *= 25; d.exp *= 5; d.spd = 5.4; d.size = 1.15;
  noElite = true; var m = addMob('slime', d, 0, 0, Math.random); noElite = false;
  m.flee = true; m.state = 'dead'; m.dead = m.deadMax = 35 + Math.random() * 40; m.mesh.visible = false; glow(m.mesh, 0xffd24a, 4, 0.8);
}
function goldenPlace(m) {
  var a = Math.random() * 6.283, x = P.x + Math.cos(a) * 15, z = P.z + Math.sin(a) * 15, r = Math.hypot(x, z) || 1, lim = curR - 6;
  if (r > lim) { x *= lim / r; z *= lim / r; } if (r < SAFE + 5) { x *= (SAFE + 5) / r; z *= (SAFE + 5) / r; }
  m.x = m.hx = x; m.z = m.hz = z; m.life = 30; m.state = 'idle'; banner('💰 황금 슬라임 발견!'); msg('도망가기 전에 잡기! (30초)', 2.5); burst(x, 1, z, 0xffd24a, 30, 6, 0.9, 0.7, 3); beep(1200, 0.15, 'triangle', 0.08); beep(1600, 0.25, 'triangle', 0.08);
}
function fleeAI(m, dt) {
  m.life -= dt;
  if (m.life <= 0) { m.dead = m.deadMax = 70 + Math.random() * 60; m.state = 'dead'; burst(m.x, 1, m.z, 0xffd24a, 16, 4, 0.6, 0.5); msg('💨 황금 슬라임이 도망갔음…', 2); return; }
  var dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz) || 1, spd = 0;
  if (d < 17) { m.rot = Math.atan2(dx, dz) + Math.sin(tNow * 3 + m.ph) * 0.6; spd = m.d.spd; }
  m.x += Math.sin(m.rot) * spd * dt; m.z += Math.cos(m.rot) * spd * dt;
  var r = Math.hypot(m.x, m.z) || 1; if (r > curR - 3) { m.x *= (curR - 3) / r; m.z *= (curR - 3) / r; m.rot += 2; } if (r < SAFE + 2) { m.x *= (SAFE + 2) / r; m.z *= (SAFE + 2) / r; }
  var b = Math.abs(Math.sin(tNow * 9 + m.ph)), u = m.mesh.userData;
  m.mesh.visible = true; m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot; if (u.glb) simpleAnim(u, spd, dt, false, m.d.spd * 0.6); else { u.body.position.y = b * 0.8; u.body.scale.set(1 + (1 - b) * 0.12, 0.88 + b * 0.2, 1 + (1 - b) * 0.12); }
  if (m.flash > 0) m.flash -= dt; m.bar.visible = d < 30;
}
// 🎁 보물 상자: 지역 곳곳에 숨어 있음. 다가가면 열림
function placeChests() {
  chests.forEach(function (c) { scene.remove(c.mesh); }); chests.length = 0; orbs.forEach(function (o) { scene.remove(o.mesh); }); orbs.length = 0;
  if (REGIONS[REG].trial) return;
  var rg = rngOf(3000 + REG), n = REG === 0 ? 7 : 6;
  for (var i = 0; i < n; i++) {
    var a = rg() * 6.283, rr = SAFE + 10 + rg() * (curR - SAFE - 20), g = new T.Group(); for (var tr = 0; tr < 12 && inObst(REG, Math.cos(a) * rr, Math.sin(a) * rr, 2.5); tr++) a += 0.55;
    var b = box(1.3, 0.8, 0.9, mat(0x8a5a2b)); b.position.y = 0.4; g.add(b); var lid = box(1.36, 0.36, 0.96, mat(0xa06a30)); lid.position.y = 0.98; g.add(lid); var band = box(0.22, 1.2, 1, new T.MeshBasicMaterial({ color: 0xffd24a })); band.position.y = 0.6; g.add(band);
    var gl = glow(g, 0xffd24a, 3.2, 1); g.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); g.rotation.y = rg() * 6.283; scene.add(g);
    chests.push({ mesh: g, x: g.position.x, z: g.position.z, off: 0, gl: gl });
  }
}
function openChest(c) {
  heroDo(P.mesh.userData, 'pick', 1.6, 'happy', 1.4);
  var L = REG === 0 ? Math.max(3, Math.min(8, C.lv)) : REGIONS[REG].lv[0], gold = 40 + 30 * L, t = '🎁 보물 상자!  +' + gold.toLocaleString() + '🪙';
  C.st.c++; c.off = 150; c.mesh.visible = false; C.gold += gold; burst(c.x, 1, c.z, 0xffd24a, 34, 7, 0.9, 0.7, 4); SFX.lvup(); lootFx({ x: c.x, z: c.z, boss: false, elite: true });
  if (Math.random() < 0.3 && C.pot < POTION.max) { C.pot++; t += ' · 🧪 물약'; }
  if (Math.random() < 0.35) { var g = Math.random() < 0.7 ? 1 : 2, k = Math.random(), b = bandFor(L); giveItem(item(k < 0.4 ? 'w:' + C.job + ':' + b + ':' + g : k < 0.75 ? 'a:' + b + ':' + g : 'c:' + b + ':' + g), '상자에서 꺼냈음'); } else msg(t, 2.6);
  hud(); save();
}
// 보스: 등장 알림 + 빨간 원(분노하면 3개) + 돌진
function bossAI(m, d, dt) {
  if (!m.seen) { m.seen = true; banner(m.d.name + ' 등장!'); shake = 0.45; beep(110, 0.5, 'sawtooth', 0.1, 55); }
  if (m.charge) return;
  bossSpecial(m, d, dt);
  m.slamT -= dt; m.chargeT = (m.chargeT == null ? 9 : m.chargeT) - dt;
  if (m.slamT <= 0 && d < 22) {
    m.slamT = m.rage ? 3.4 : 5; mobAct(m); var n = m.rage ? 3 : 1;
    for (var i = 0; i < n; i++) {
      var r = m.rage ? 5.5 : 5, ox = i ? (Math.random() - 0.5) * 16 : 0, oz = i ? (Math.random() - 0.5) * 16 : 0;
      var ms = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
      ms.rotation.x = -Math.PI / 2; ms.position.set(P.x + ox, 0.12, P.z + oz); scene.add(ms); slams.push({ mesh: ms, x: P.x + ox, z: P.z + oz, r: r, t: 1.15 + i * 0.25, m: m });
    }
  } else if (m.chargeT <= 0 && d > 6 && d < 30) { // 돌진: 빨간 길이 보이면 옆으로 피하기
    m.chargeT = m.rage ? 7 : 11; var a = Math.atan2(P.x - m.x, P.z - m.z), L = 30;
    var pl = new T.Mesh(new T.PlaneGeometry(4.6, L), new T.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }));
    pl.rotation.x = -Math.PI / 2; pl.rotation.z = -a; pl.position.set(m.x + Math.sin(a) * L / 2, 0.11, m.z + Math.cos(a) * L / 2); scene.add(pl);
    m.charge = { t: 0.9, a: a, left: L, mesh: pl, hit: false };
  }
  if (!m.rage && m.hp < m.d.hp * 0.5) { m.rage = true; banner('💢 ' + m.d.name.replace('👑 ', '') + ' 분노!'); msg('더 빨라지고 빨간 원이 3개씩 나옴', 2.6); shake = 0.45; burst(m.x, 3, m.z, 0xff2a3a, 50, 10, 1, 0.9, 3); }
}
function chargeStep(m, dt) {
  var c = m.charge; if (m.dead) { scene.remove(c.mesh); m.charge = null; return; }
  if (c.t > 0) { c.t -= dt; c.mesh.material.opacity = 0.25 + 0.3 * (1 - c.t / 0.9); m.rot = c.a; return; }
  var mv = Math.min(c.left, 34 * dt); m.x += Math.sin(c.a) * mv; m.z += Math.cos(c.a) * mv; c.left -= mv;
  if (!c.hit && !P.dead && Math.hypot(P.x - m.x, P.z - m.z) < 2.2 + m.d.size) { c.hit = true; hurtPlayer(m, 2.2); }
  if (Math.random() < 0.5) burst(m.x, 0.5, m.z, 0xd8c8b0, 4, 3, 0.4, 0.6);
  if (c.left <= 0) { scene.remove(c.mesh); m.charge = null; shake = 0.25; }
}
// 지역마다 다른 하늘
var skyTex = {}, sky0 = scene.background;
function skyFor(id) {
  if (id === 0) return sky0; if (skyTex[id]) return skyTex[id];
  var f = new T.Color(REGIONS[id].fog), top = f.clone().multiplyScalar(0.35), hz = f.clone().lerp(new T.Color(REGIONS[id].leaf), 0.25).lerp(new T.Color(0xffffff), 0.25);
  return skyTex[id] = canvasTex(16, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(0.6, '#' + f.getHexString()); gr.addColorStop(1, '#' + hz.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
// 구름, 빛나는 것들
var clouds = new T.Group();
(function () {
  for (var i = 0; i < 16; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, opacity: 0.16 + srand() * 0.12, depthWrite: false, fog: false })); var a = srand() * 6.283, r = 150 + srand() * 130; s.position.set(Math.cos(a) * r, 55 + srand() * 45, Math.sin(a) * r); s.scale.set(90 + srand() * 80, 26 + srand() * 16, 1); clouds.add(s); }
  scene.add(clouds); glow(crystal, 0xb9a8ff, 3.6).material.opacity = 0.5;
})();
// 작은 지도
var miniT = 0, mctx = $('mini').getContext('2d');
function drawMini() {
  var g = mctx, S = 120, c = S / 2, k = (c - 4) / curR; g.clearRect(0, 0, S, S);
  g.fillStyle = 'rgba(8,10,30,.72)'; g.beginPath(); g.arc(c, c, c - 1, 0, 6.283); g.fill(); g.strokeStyle = '#3a4590'; g.lineWidth = 2; g.stroke();
  g.fillStyle = 'rgba(180,170,230,.25)'; g.beginPath(); g.arc(c, c, SAFE * k, 0, 6.283); g.fill();
  function dot(x, z, col, r) { g.fillStyle = col; g.beginPath(); g.arc(c + x * k, c + z * k, r, 0, 6.283); g.fill(); }
  chests.forEach(function (q) { if (!q.off) dot(q.x, q.z, '#c9932c', 2.2); });
  for (var i = 0; i < mobs.length; i++) { var m = mobs[i]; if (m.dead) continue; if (m.boss) dot(m.x, m.z, '#ff3a4a', 5); else if (m.flee) dot(m.x, m.z, '#ffe14a', 3.5); else if (m.elite) dot(m.x, m.z, '#ffb04a', 2.4); else if (Math.hypot(m.x - P.x, m.z - P.z) < 60) dot(m.x, m.z, '#e2574f', 1.4); }
  if (REG === 0) { dot(GATE.x, GATE.z, '#b49bff', 3); dot(SHOP.x, SHOP.z, '#f3cf6b', 3); } else dot(0, 0, '#b49bff', 3);
  for (var p in PEERS) if (PEERS[p].rg === REG) dot(PEERS[p].x, PEERS[p].z, '#6fff8a', 3);
  if (EGG.nest) { if (EGG.egg.visible) dot(EGG.nest.x, EGG.nest.z, '#fff1c8', 3.6); if (EGG.awake) dot(EGG.momS.x, EGG.momS.z, '#ff7a2a', 4.5); }
  if (GT) { g.strokeStyle = 'rgba(255,225,74,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c + P.x * k, c + P.z * k); g.lineTo(c + GT.x * k, c + GT.z * k); g.stroke(); }
  g.save(); g.translate(c + P.x * k, c + P.z * k); g.rotate(-P.rot + Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -6); g.lineTo(4.5, 5); g.lineTo(-4.5, 5); g.fill(); g.restore();
}
// 배경 음악 (조용한 음 몇 개가 이어짐. 메뉴에서 끌 수 있음)
var bgmI = 0;
setInterval(function () {
  if (BGM.cur || (BGM.want && !BGM.bad[BGM.want]) || !opt.snd || opt.bgm === false || !playing || paused || document.hidden || !AC) return; // 녹음된 음악을 못 틀 때만 예전 소리
  var dark = REG === 3 || (REG >= 5 && REG !== 12), sc = dark ? [0, 3, 5, 7, 10, 12, 15] : [0, 2, 4, 7, 9, 12, 14], base = dark ? 174.6 : 261.6;
  bgmI++; if (bgmI % 4 === 3 && Math.random() < 0.6) return;
  var n = sc[(bgmI * 3 + (Math.random() < 0.3 ? 1 : 0)) % sc.length]; beep(base * Math.pow(2, n / 12), 1.1, 'sine', 0.02);
  if (bgmI % 8 === 1) beep(base / 2 * Math.pow(2, sc[(bgmI >> 3) % 4] / 12), 2.6, 'triangle', 0.028);
}, 430);
// 한 프레임마다
var dustT = 0, auraT = 0, rageShown = false;
function juiceStep(dt) {
  var i, o;
  for (i = bursts.length - 1; i >= 0; i--) {
    o = bursts[i]; o.life -= dt; var pa = o.p.geometry.attributes.position, a = pa.array, v = o.vel;
    for (var k = 0; k < a.length; k += 3) { a[k] += v[k] * dt; a[k + 1] += v[k + 1] * dt; a[k + 2] += v[k + 2] * dt; v[k + 1] -= 9 * dt; if (a[k + 1] < 0.05) { a[k + 1] = 0.05; v[k + 1] *= -0.35; } }
    pa.needsUpdate = true; o.p.material.opacity = Math.max(0, o.life / o.max);
    if (o.life <= 0) { scene.remove(o.p); o.p.geometry.dispose(); o.p.material.dispose(); bursts.splice(i, 1); }
  }
  for (i = bolts.length - 1; i >= 0; i--) { o = bolts[i]; o.t -= dt; o.l.material.opacity = o.t / 0.22; if (o.t <= 0) { scene.remove(o.l); o.l.geometry.dispose(); bolts.splice(i, 1); } }
  for (i = flies.length - 1; i >= 0; i--) {
    o = flies[i]; o.t += dt; if (o.t < 0) { o.mesh.position.set(o.x, 0.6, o.z); continue; }
    var t = Math.min(1, o.t / o.T), e = t * t; o.mesh.position.set(o.x + (P.x - o.x) * e, 0.6 + Math.sin(t * Math.PI) * 3 + 1.2 * e, o.z + (P.z - o.z) * e);
    if (t >= 1) { scene.remove(o.mesh); flies.splice(i, 1); if (i % 2 === 0) beep(1400 + Math.random() * 400, 0.06, 'triangle', 0.035); }
  }
  for (i = orbs.length - 1; i >= 0; i--) {
    o = orbs[i]; o.t -= dt; o.mesh.position.y = 0.7 + Math.sin(tNow * 4 + i) * 0.15;
    var near = Math.hypot(P.x - o.x, P.z - o.z) < 1.9 && !P.dead && P.hp < P.st.maxHp;
    if (near) { var hl = Math.round(P.st.maxHp * 0.12); P.hp = Math.min(P.st.maxHp, P.hp + hl); floatText(P.x, 3.2, P.z, '+' + hl, 'xp'); beep(700, 0.15, 'sine', 0.06, 1100); hud(); }
    if (near || o.t <= 0) { scene.remove(o.mesh); orbs.splice(i, 1); }
  }
  for (i = 0; i < chests.length; i++) { o = chests[i]; if (o.off > 0) { o.off -= dt; if (o.off <= 0) { o.off = 0; o.mesh.visible = true; } } else { o.gl.material.opacity = 0.5 + Math.sin(tNow * 3 + i) * 0.3; if (!P.dead && Math.hypot(P.x - o.x, P.z - o.z) < 2.3) openChest(o); } }
  for (i = 0; i < mobs.length; i++) if (mobs[i].charge) chargeStep(mobs[i], dt);
  if (comboT > 0) { comboT -= dt; if (comboT <= 0) { combo = 0; $('combo').style.opacity = 0; } }
  if (dodgeCd > 0) dodgeCd -= dt; $('dodge').style.setProperty('--cd', Math.max(0, dodgeCd / 2.2) * 360 + 'deg');
  if (P.inv > 0) P.inv -= dt;
  var u = P.mesh.userData;
  if (P.rollT > 0) { P.rollT -= dt; P.x += Math.sin(P.rot) * 21 * dt; P.z += Math.cos(P.rot) * 21 * dt; collide(P, 0.6); u.body.rotation.x = (1 - Math.max(0, P.rollT) / 0.3) * 6.283; if (P.rollT <= 0) u.body.rotation.x = 0; }
  if (P.awake > 0) { P.awake -= dt; auraT -= dt; if (auraT <= 0) { auraT = 0.12; burst(P.x, 0.3, P.z, 0xffe14a, 3, 1.5, 0.6, 0.6, 5); } }
  var rs = rage >= 100 && !(P.awake > 0); if (rs !== rageShown) { rageShown = rs; $('bAwake').style.display = rs ? 'block' : 'none'; if (rs) beep(660, 0.2, 'triangle', 0.07, 1320); }
  $('rageB').style.width = (P.awake > 0 ? P.awake * 10 : rage) + '%';
  if (P.moving && !P.dead && !P.riding) { dustT -= dt; if (dustT <= 0) { dustT = 0.22; burst(P.x, 0.15, P.z, 0xd0c8b8, 2, 1.2, 0.35, 0.4); } }
  clouds.rotation.y += dt * 0.004; clouds.position.set(P.x, 0, P.z);
  miniT -= dt; if (miniT <= 0) { miniT = 0.2; drawMini(); }
}

// ───────── v0.7: 빛 번짐 후처리·풀밭·분위기 입자·보스 새 공격·시련의 탑·업적·행운 상자·감정 표현·이름 ─────────
// ── 후처리: 밝은 곳이 은은하게 번지고(블룸) 색이 진해짐. 그래픽 「최고」에서만 켜짐
var PP = null;
function ppInit() {
  var vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function sm(fs, un) { return new T.ShaderMaterial({ uniforms: un, vertexShader: vs, fragmentShader: 'precision mediump float; varying vec2 vUv; ' + fs, depthTest: false, depthWrite: false }); }
  PP = { qs: new T.Scene(), qc: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), w: 0, h: 0 };
  PP.quad = new T.Mesh(new T.PlaneGeometry(2, 2), null); PP.quad.frustumCulled = false; PP.qs.add(PP.quad);
  PP.bright = sm('uniform sampler2D t; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.86, 1.0, l) * 0.9, 1.0); }', { t: { value: null } });
  PP.blur = sm('uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.38).rgb + texture2D(t, vUv - d * 1.38).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.23).rgb + texture2D(t, vUv - d * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new T.Vector2() } });
  PP.copy = sm('uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }', { t: { value: null } });
  PP.fin = sm('uniform sampler2D t; uniform sampler2D b; uniform sampler2D f; uniform float k; void main(){ vec3 s0 = texture2D(t, vUv).rgb; float fa = smoothstep(0.27, 0.5, abs(vUv.y - 0.53)) * 0.8; vec3 c = mix(s0, texture2D(f, vUv).rgb, fa) + texture2D(b, vUv).rgb * k; vec3 hi = max(c - 0.72, 0.0); c = c - hi + hi / (1.0 + hi * 2.2); float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(g), c, 1.2); c = (c - 0.5) * 1.08 + 0.5; c += (g - 0.5) * vec3(0.035, 0.005, -0.04); float vg = smoothstep(0.55, 1.05, length(vUv - 0.5) * 1.25); c *= 1.0 - vg * 0.22; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, b: { value: null }, f: { value: null }, k: { value: 0.4 } });
}
function ppSize() {
  var sz = renderer.getDrawingBufferSize(new T.Vector2()), w = sz.x, h = sz.y; if (PP.w === w && PP.h === h) return;
  ['rtS', 'rtA', 'rtB', 'rtC', 'rtD'].forEach(function (k) { if (PP[k]) PP[k].dispose(); });
  var o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
  PP.rtS = renderer.capabilities.isWebGL2 ? new T.WebGLMultisampleRenderTarget(w, h, o) : new T.WebGLRenderTarget(w, h, o);
  PP.rtS.texture.encoding = T.sRGBEncoding;
  var w4 = Math.max(2, w >> 2), h4 = Math.max(2, h >> 2); o.depthBuffer = false;
  PP.rtA = new T.WebGLRenderTarget(w4, h4, o); PP.rtB = new T.WebGLRenderTarget(w4, h4, o); PP.rtC = new T.WebGLRenderTarget(w4, h4, o); PP.rtD = new T.WebGLRenderTarget(w4, h4, o); PP.w = w; PP.h = h; PP.w4 = w4; PP.h4 = h4;
}
function ppRender() {
  if (!PP) ppInit(); ppSize();
  renderer.setRenderTarget(PP.rtS); renderer.render(scene, camera);
  function pass(m, rt) { PP.quad.material = m; renderer.setRenderTarget(rt); renderer.render(PP.qs, PP.qc); }
  PP.bright.uniforms.t.value = PP.rtS.texture; pass(PP.bright, PP.rtA);
  for (var i = 0; i < 2; i++) {
    PP.blur.uniforms.t.value = PP.rtA.texture; PP.blur.uniforms.d.value.set((1 + i * 1.6) / PP.w4, 0); pass(PP.blur, PP.rtB);
    PP.blur.uniforms.t.value = PP.rtB.texture; PP.blur.uniforms.d.value.set(0, (1 + i * 1.6) / PP.h4); pass(PP.blur, PP.rtA);
  }
  PP.copy.uniforms.t.value = PP.rtS.texture; pass(PP.copy, PP.rtC);
  PP.blur.uniforms.t.value = PP.rtC.texture; PP.blur.uniforms.d.value.set(1.5 / PP.w4, 0); pass(PP.blur, PP.rtD);
  PP.blur.uniforms.t.value = PP.rtD.texture; PP.blur.uniforms.d.value.set(0, 1.5 / PP.h4); pass(PP.blur, PP.rtC);
  PP.fin.uniforms.t.value = PP.rtS.texture; PP.fin.uniforms.b.value = PP.rtA.texture; PP.fin.uniforms.f.value = PP.rtC.texture; pass(PP.fin, null);
}
var GFX_NAME = { high: '최고 ✨', mid: '좋게', low: '가볍게 ⚡' }, fpsN = 0, fpsT = 0;
function fpsWatch(dt) { // 폰이 버거워하면 그래픽을 한 단계 내림
  return; // v3.0: 속도 엔진(perfTick)이 대신함
  fpsN++; fpsT += dt;
  if (fpsT >= 5) { var f = fpsN / fpsT; fpsN = 0; fpsT = 0; if (f < 21) { opt.gfx = opt.gfx === 'high' ? 'mid' : 'low'; saveOpt(); applyGfx(); msg('화면이 느려서 그래픽을 「' + GFX_NAME[opt.gfx] + '」로 바꿨음', 3); } }
}
// ── 풀밭·꽃 (한 번에 그려서 가벼움)
// 지역마다 높낮이를 정함: 세기·평평한 가운데 반지름·무늬, 그리고 평평하게 둘 자리(보스·둥지·연못·건물)
function terrSet(id) {
  var R = REGIONS[id], u = TERR.u.value, f = TERR.f.value, l = [], i;
  for (i = 0; i < f.length; i++) f[i].set(0, 0, 0);
  if (!R || (id !== 0 && R.trial) || opt.gfx === 'low') { u.x = 0; return; } // 「가볍게」 단계에서는 평평한 땅 (폰이 덜 힘듦)
  u.set(id === 0 ? 2.7 : 3.3, id === 0 ? VILLAGE_R + 7 : 11, 1.3 + id * 0.9, 0.4 + id * 1.7);
  if (id !== 0) l.push({ x: 0, z: -86, r: 17 });
  var np = nestPos(id); l.push({ x: np.x, z: np.z, r: 5 });
  pondList(id).forEach(function (o) { l.push({ x: o.x, z: o.z, r: o.r * 1.3 }); });
  obstPlan(id); (SITES[id] || []).slice().sort(function (a, b) { return b.r - a.r; }).forEach(function (s) { l.push({ x: s.x, z: s.z, r: s.r * 0.95 }); });
  for (i = 0; i < l.length && i < f.length; i++) f[i].set(l[i].x, l[i].z, l[i].r);
}
// ── 💧 연못 (v1.2): 지역마다 두세 곳. 보기만 하는 얕은 물 (걸어서 지나갈 수 있음)
var PONDS = {};
function pondList(id) {
  if (PONDS[id]) return PONDS[id]; var rg = rngOf(9100 + id), l = [], n = id === 0 ? 3 : 2, R = REGIONS[id];
  if (id !== 0 && (!R || R.trial || R.tower || R.camp)) return (PONDS[id] = l);
  for (var i = 0; i < n; i++) { var a = rg() * 6.283, r = id === 0 ? 62 + i * 24 + rg() * 8 : 28 + i * 30 + rg() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 9 || Math.abs(z) < 9 || (id !== 0 && Math.hypot(x, z + 86) < 26)) { a += 0.8; x = Math.cos(a) * r; z = Math.sin(a) * r; } l.push({ x: x, z: z, r: 6.5 + rg() * 4 }); }
  return (PONDS[id] = l);
}
function inPond(id, x, z) { var l = pondList(id); for (var i = 0; i < l.length; i++) if (Math.hypot(x - l[i].x, z - l[i].z) < l[i].r * 0.97) return true; return false; }
// ── ⛰️ 지형·명소 자리 정하기 (v1.4): 언덕(메사)과 지역 명소가 어디에 설지 미리 정해 둠 → 풀·나무·상자·몬스터가 그 자리를 피함
var OBST = {}, SITES = {};
var SITE_R = { camp: 8, fort: 9, ruin: 8, mine: 9, castle: 17, temple: 12, grave: 9, pyramid: 11, crystal: 5, float: 6, tribal: 11, mill: 8, archery: 9, grove: 7, farm: 8 };
var SITE_H = { fort: 10, ruin: 5, mine: 7, castle: 17, temple: 10, pyramid: 10, crystal: 6, mill: 8, archery: 6 };
var SITE_HARD = { fort: 5, ruin: 4, mine: 5.5, castle: 13, temple: 7, pyramid: 8.5, crystal: 2.6, mill: 5, archery: 5.5 }; // 몬스터도 못 지나가는 반지름 (큰 건물)
var SITE_PLAN = [
  ['fort', 'mill', 'archery', 'farm', 'camp', 'grove', 'grove', 'grove'],
  ['fort', 'fort', 'camp', 'camp', 'ruin', 'archery', 'farm', 'grove', 'grove'],
  ['grove', 'grove', 'grove', 'grove', 'ruin', 'ruin', 'crystal', 'crystal', 'crystal', 'mill'],
  ['mine', 'mine', 'mine', 'ruin', 'camp', 'crystal', 'crystal', 'crystal'],
  ['tribal', 'tribal', 'tribal', 'camp', 'camp', 'archery', 'grove', 'farm'],
  ['castle', 'fort', 'fort', 'ruin', 'ruin', 'crystal', 'crystal'],
  ['temple', 'temple', 'ruin', 'ruin', 'grave', 'crystal', 'crystal'],
  ['pyramid', 'pyramid', 'pyramid', 'camp', 'camp', 'ruin', 'crystal'],
  ['grave', 'grave', 'grave', 'grave', 'temple', 'ruin', 'crystal'],
  ['ruin', 'ruin', 'ruin', 'fort', 'crystal', 'crystal', 'crystal', 'crystal'],
  ['float', 'float', 'float', 'float', 'crystal', 'crystal', 'crystal', 'ruin'],
  ['castle', 'crystal', 'crystal', 'crystal', 'crystal', 'float', 'float', 'temple']
];
function nestPos(id) { var rg = rngOf(4242 + id), a = 0.5 + rg() * 2.1, r = id === 0 ? 62 : 64 + rg() * 10; return { x: Math.cos(a) * r, z: Math.abs(Math.sin(a)) * r }; }
function obstPlan(id) {
  if (OBST[id]) return OBST[id]; var R = REGIONS[id], hard = [], sites = [], all = [], rg = rngOf(7700 + id), i, k;
  OBST[id] = hard; SITES[id] = sites; if (!R || (id !== 0 && R.trial)) return hard;
  var rad = id === 0 ? WORLD_R - 8 : 92, r0 = id === 0 ? VILLAGE_R + 14 : 20, np = nestPos(id), ponds = pondList(id);
  function free(x, z, r) {
    var d = Math.hypot(x, z); if (d < r0 + r || d > rad - r) return false;
    if (id === 0) { if (Math.abs(x) < 5 + r || Math.abs(z) < 5 + r) return false; for (k = 0; k < solids0.length; k++) if (Math.hypot(x - solids0[k].x, z - solids0[k].z) < r + solids0[k].r + 0.5) return false; }
    else if (Math.hypot(x, z + 86) < 22 + r) return false; // 보스 자리
    if (Math.hypot(x - np.x, z - np.z) < r + 9) return false;
    for (k = 0; k < ponds.length; k++) if (Math.hypot(x - ponds[k].x, z - ponds[k].z) < r + ponds[k].r + 2) return false;
    for (k = 0; k < all.length; k++) if (Math.hypot(x - all[k].x, z - all[k].z) < r + all[k].r + 3) return false;
    return true;
  }
  function pick(r) { for (var t = 0; t < 60; t++) { var a = rg() * 6.283, d = r0 + r + rg() * (rad - r0 - 2 * r), x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, r)) return { x: x, z: z }; } return null; }
  // 큰 건물 자리부터 (넓은 자리가 필요해서), 그다음 언덕
  var plan = (SITE_PLAN[id] || []).slice().sort(function (a, b) { return SITE_R[b] - SITE_R[a]; });
  for (i = 0; i < plan.length; i++) { var t = plan[i], p = pick(SITE_R[t]); if (!p) continue; var s = { t: t, x: p.x, z: p.z, r: SITE_R[t], rot: rg() * 6.283, seed: Math.floor(rg() * 1e6) }; sites.push(s); all.push(s); if (SITE_HARD[t]) hard.push({ x: p.x, z: p.z, r: SITE_HARD[t], h: SITE_H[t] }); }
  var nm = id === 0 ? 7 : 5;
  for (i = 0; i < nm; i++) { var mr = 6.5 + rg() * 5.5, q = pick(mr + 1); if (!q) continue; var m = { x: q.x, z: q.z, r: mr, h: 5 + rg() * 5.5, mesa: true, seed: Math.floor(rg() * 1e6) }; hard.push(m); all.push(m); }
  return hard;
}
function inObst(id, x, z, pad) { var l = obstPlan(id); for (var i = 0; i < l.length; i++) if (Math.hypot(x - l[i].x, z - l[i].z) < l[i].r + (pad || 0)) return true; return false; }
function obstPush(o, pad) { var l = OBST[REG]; if (!l) return; for (var i = 0; i < l.length; i++) { var s = l[i], dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz), min = s.r + pad; if (d < min && d > 0.001) { o.x = s.x + dx / d * min; o.z = s.z + dz / d * min; } } }
var GRASS = [], grassU = { uT: { value: 0 }, uP: { value: new T.Vector3() }, uL: { value: 1 } }, grassM = null, grassG = null;
function grassGeo() { // 풀포기 하나 = 잎 5장 (세모)
  if (grassG) return grassG; var rg = rngOf(99), p = [], k;
  for (k = 0; k < 8; k++) { var a = rg() * 6.283, ox = (rg() - 0.5) * 0.62, oz = (rg() - 0.5) * 0.62, w = 0.045 + rg() * 0.04, hh = 0.5 + rg() * 0.5, lx = (rg() - 0.5) * 0.5, lz = (rg() - 0.5) * 0.5, cx = Math.cos(a) * w, cz = Math.sin(a) * w; p.push(ox - cx, 0, oz - cz, ox + cx, 0, oz + cz, ox + lx, hh, oz + lz); }
  grassG = new T.BufferGeometry(); grassG.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); return grassG;
}
function grassMat() {
  if (grassM) return grassM;
  var un = T.UniformsUtils.merge([T.UniformsLib.fog]); un.uT = grassU.uT; un.uP = grassU.uP; un.uL = grassU.uL;
  grassM = new T.ShaderMaterial({ uniforms: un, fog: true, side: T.DoubleSide,
    vertexShader: 'uniform float uT; uniform vec3 uP; varying vec3 vC; varying float vH;\n#include <clipping_planes_pars_vertex>\n#include <fog_pars_vertex>\nvoid main(){ float h = position.y; vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vec4 root = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float ph = root.x * 0.35 + root.z * 0.27; float sw = (sin(uT * 1.7 + ph) + 0.5 * sin(uT * 3.1 + ph * 1.7)) * 0.13 * h * h; wp.x += sw; wp.z += sw * 0.6; vec2 dv = root.xz - uP.xz; float push = (1.0 - smoothstep(0.2, 2.0, length(dv))) * h; wp.xz += normalize(dv + vec2(0.0001)) * push * 0.6; wp.y -= push * 0.3; wp.y += terrH(root.xz); vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition; vC = instanceColor; vH = h;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform float uL; varying vec3 vC; varying float vH;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ vec3 c = vC * mix(vec3(0.62, 0.68, 0.6), vec3(1.0, 1.04, 0.82), vH) * uL; gl_FragColor = vec4(c, 1.0);\n#include <encodings_fragment>\n#include <fog_fragment>\n}' });
  return grassM;
}
function grassCount() { var f = (opt.gfx === 'high' ? 0.9 : opt.gfx === 'mid' ? 0.45 : 0.3) * (0.25 + 0.75 * PERF.k); GRASS.forEach(function (im) { im.count = Math.floor(im.userData.full * f); }); }
var flowerG = null;
function flowerGeo() { // 꽃잎 다섯 장 + 줄기
  if (flowerG) return flowerG; var pos = [], i, k, a, b;
  for (i = 0; i < 5; i++) { a = i / 5 * 6.283; var cx = Math.cos(a) * 0.13, cz = Math.sin(a) * 0.13; for (k = 0; k < 6; k++) { b = k / 6 * 6.283; var b2 = (k + 1) / 6 * 6.283; pos.push(cx, 0.05, cz, cx + Math.cos(b) * 0.1, 0.02 + Math.sin(b + a) * 0.03, cz + Math.sin(b) * 0.1, cx + Math.cos(b2) * 0.1, 0.02 + Math.sin(b2 + a) * 0.03, cz + Math.sin(b2) * 0.1); } }
  pos.push(-0.02, -0.45, 0, 0.02, -0.45, 0, 0, 0.03, 0);
  flowerG = new T.BufferGeometry(); flowerG.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return flowerG;
}
// ── 🌿 풀밭 융단 (v2.2): 영웅 둘레 32칸 안을 촘촘한 풀로 덮음. 풀포기 9,000개가 영웅을 따라다니며 같은 자리에 다시 놓임(멀리 가면 반대편에서 나타남)
var CARPET = { d: {}, mesh: null, S: 64, N: 9000 };
function carpetData(seed, r0, r1, c1, c2, skip) { // 풀이 나도 되는 곳 지도 (길·연못·언덕·건물 자리는 비움)
  var N = 256, R = r1 + 2, px = new Uint8Array(N * N * 4), i, j;
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = ((i + 0.5) / N - 0.5) * 2 * R, z = ((j + 0.5) / N - 0.5) * 2 * R, d = Math.hypot(x, z), ok = d >= r0 && d <= r1 && !(skip && skip(x, z)), o = (j * N + i) * 4; px[o] = px[o + 1] = px[o + 2] = ok ? 255 : 0; px[o + 3] = 255; }
  var t = new T.DataTexture(px, N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  CARPET.d[seed] = { mask: t, R: R, c1: new T.Color(c1), c2: new T.Color(c2) };
}
function carpetInit() {
  var base = grassGeo(), g = new T.InstancedBufferGeometry(), n = CARPET.N, a = new Float32Array(n * 4), rg = rngOf(515), i;
  g.setAttribute('position', base.attributes.position);
  for (i = 0; i < n; i++) { a[i * 4] = rg() * CARPET.S; a[i * 4 + 1] = rg() * CARPET.S; a[i * 4 + 2] = 0.7 + rg() * 0.6; a[i * 4 + 3] = rg(); }
  g.setAttribute('aO', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  var un = T.UniformsUtils.merge([T.UniformsLib.fog]); un.uT = grassU.uT; un.uP = grassU.uP; un.uL = grassU.uL; un.uS = { value: CARPET.S }; un.uM = { value: null }; un.uMR = { value: 100 }; un.uC1 = { value: new T.Color() }; un.uC2 = { value: new T.Color() };
  var m = new T.ShaderMaterial({ uniforms: un, fog: true, side: T.DoubleSide, depthWrite: false, // 깊이를 안 남김 → 영웅·몬스터·바닥 경고 표시가 풀에 가려지지 않음 (땅 바로 다음에 그림)
    vertexShader: 'attribute vec4 aO; uniform float uT; uniform float uS; uniform vec3 uP; uniform vec3 uC1; uniform vec3 uC2; varying vec3 vC; varying float vH; varying vec2 vR;\n#include <clipping_planes_pars_vertex>\n#include <fog_pars_vertex>\nvoid main(){ vec2 cell = mod( aO.xy - uP.xz, uS ) - uS * 0.5; vec2 root = uP.xz + cell; float fade = 1.0 - smoothstep( uS * 0.3, uS * 0.47, length( cell ) ); float an = aO.w * 6.2832; float cs = cos( an ), sn = sin( an ); float h = position.y; vec3 p = vec3( position.x * cs - position.z * sn, position.y * ( 0.55 + 0.5 * fract( aO.w * 13.7 ) ), position.x * sn + position.z * cs ) * aO.z * fade; float ph = root.x * 0.35 + root.y * 0.27; float sw = ( sin( uT * 1.7 + ph ) + 0.5 * sin( uT * 3.1 + ph * 1.7 ) ) * 0.13 * h * h; vec3 wp = vec3( root.x + p.x + sw, p.y, root.y + p.z + sw * 0.6 ); vec2 dv = root - uP.xz; float push = ( 1.0 - smoothstep( 0.2, 2.0, length( dv ) ) ) * h; wp.xz += normalize( dv + vec2( 0.0001 ) ) * push * 0.6; wp.y -= push * 0.3; wp.y += terrH( root ); vec4 mvPosition = viewMatrix * vec4( wp, 1.0 ); gl_Position = projectionMatrix * mvPosition; float cv = fract( aO.w * 7.31 ); vC = mix( uC1, uC2, cv ) * ( 0.9 + 0.25 * sin( root.x * 0.11 ) * sin( root.y * 0.13 ) ); vH = h; vR = root;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform float uL; uniform sampler2D uM; uniform float uMR; varying vec3 vC; varying float vH; varying vec2 vR;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ if ( texture2D( uM, vR / ( 2.0 * uMR ) + 0.5 ).r < 0.5 ) discard; vec3 c = vC * mix( vec3( 0.6, 0.66, 0.58 ), vec3( 1.04, 1.1, 0.8 ), vH ) * uL; gl_FragColor = vec4( c, 1.0 );\n#include <encodings_fragment>\n#include <fog_fragment>\n}' });
  CARPET.mesh = new T.Mesh(g, m); CARPET.mesh.frustumCulled = false; CARPET.mesh.renderOrder = -4; CARPET.mesh.visible = false; scene.add(CARPET.mesh);
}
function carpetFor(id) {
  if (!CARPET.mesh) carpetInit(); var d = CARPET.d[id === 0 ? 4242 : 7000 + id], u = CARPET.mesh.material.uniforms; CARPET.on = !!d;
  if (d) { u.uM.value = d.mask; u.uMR.value = d.R; u.uC1.value.copy(d.c1); u.uC2.value.copy(d.c2); }
}
function carpetStep() { var m = CARPET.mesh; if (!m) return; m.visible = !!CARPET.on && opt.gfx !== 'low'; if (m.visible) m.geometry.instanceCount = Math.floor(CARPET.N * (opt.gfx === 'high' ? 0.8 : 0.5) * (0.2 + 0.8 * PERF.k)); }
function scatter(parent, seed, n, r0, r1, c1, c2, flowers, skip) {
  if (flowers >= 900) carpetData(seed, r0, r1, c1, c2, skip);
  n = Math.round(n * 2.8);
  var rg = rngOf(seed), im = new T.InstancedMesh(grassGeo(), grassMat(), n), d = new T.Object3D(), ca = new T.Color(c1), cb = new T.Color(c2), c = new T.Color(), k = 0;
  for (var i = 0; i < n; i++) {
    var a = rg() * 6.283, r = Math.sqrt(r0 * r0 + rg() * (r1 * r1 - r0 * r0)), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.7 + rg() * 0.9;
    if (skip && skip(x, z)) continue;
    d.position.set(x, 0, z); d.scale.set(s, 0.45 + rg() * 0.6, s); d.rotation.set(0, rg() * 6.283, 0); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.setColorAt(k, c.copy(ca).lerp(cb, rg())); k++;
  }
  im.count = k; im.userData.full = k; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; parent.add(im); GRASS.push(im); grassCount();
  if (flowers) {
    var fm = new T.InstancedMesh(flowerGeo(), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), flowers), cols = [0xff8ab0, 0xfff27a, 0xb49bff, 0xffffff, 0x9fdcff]; k = 0;
    for (i = 0; i < flowers; i++) { a = rg() * 6.283; r = Math.sqrt(r0 * r0 + rg() * (r1 * r1 - r0 * r0)); x = Math.cos(a) * r; z = Math.sin(a) * r; if (skip && skip(x, z)) continue; var fs = 1 + rg() * 0.9; d.position.set(x, 0.46 * fs, z); d.scale.set(fs, fs, fs); d.rotation.set((rg() - 0.5) * 0.5, rg() * 6.283, (rg() - 0.5) * 0.5); d.updateMatrix(); fm.setMatrixAt(k, d.matrix); fm.setColorAt(k, c.set(cols[Math.floor(rg() * 5)])); k++; }
    fm.count = k; fm.frustumCulled = false; fm.instanceMatrix.needsUpdate = true; if (fm.instanceColor) fm.instanceColor.needsUpdate = true; parent.add(fm);
  }
  return im;
}
(function () { // 초보자 마을 주변 풀밭
  var g = new T.Group(); scatter(g, 4242, 5200, VILLAGE_R + 1.5, 126, 0x4fa84a, 0x2f7a3a, 1300, function (x, z) { return Math.abs(x) < 3.4 || Math.abs(z) < 3.4 || inPond(0, x, z) || inObst(0, x, z, 0.5); });
  scene.add(g); r0Objs.push(g);
})();
// ── 분위기 입자: 지역마다 떠다니는 빛·눈·불씨
var amb = null, ambV = 0.5;
(function () {
  var n = 240, p = new Float32Array(n * 3); for (var i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 70; p[i * 3 + 1] = Math.random() * 16; p[i * 3 + 2] = (Math.random() - 0.5) * 70; }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  amb = new T.Points(g, new T.PointsMaterial({ color: 0xcdbfff, size: 0.34, map: glowTex, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); amb.frustumCulled = false; scene.add(amb);
})();
function ambStep(dt) {
  var a = amb.geometry.attributes.position.array;
  for (var i = 0; i < a.length; i += 3) { a[i + 1] += ambV * dt; a[i] += Math.sin(tNow * 0.7 + i) * 0.3 * dt; if (a[i + 1] > 16) a[i + 1] = 0; else if (a[i + 1] < 0) a[i + 1] = 16; if (a[i] - P.x > 35) a[i] -= 70; else if (a[i] - P.x < -35) a[i] += 70; if (a[i + 2] - P.z > 35) a[i + 2] -= 70; else if (a[i + 2] - P.z < -35) a[i + 2] += 70; }
  amb.geometry.attributes.position.needsUpdate = true;
}
function ambFor(id) { var R = REGIONS[id]; amb.material.color.set(id === 0 ? 0xcdbfff : R.leaf); ambV = id === 7 || id === 10 ? -1.2 : (id === 5 || id === 9) ? 1.6 : 0.5; }
// ── 전직한 영웅의 모습: 망토·어깨 갑옷, 최종 직업은 날개와 머리 위 고리
function heroExtras(g, c) {
  var u = g.userData, body = u.body, j = JOBS[c.job], adv = c.adv | 0;
  if (adv >= 1) {
    var cape = box(0.96, 1.5, 0.07, mat(j.trim)); cape.position.set(0, 1.35, -0.34); cape.rotation.x = 0.16; body.add(cape); u.cape = cape;
    [-1, 1].forEach(function (s) { var pad = box(0.52, 0.22, 0.56, mat(j.trim)); pad.position.set(s * 0.74, 2.08, 0); body.add(pad); });
  }
  if (adv >= 2 && isReaper(c)) { var sc0 = scytheMesh(1); sc0.position.set(0, -1.9, 0.2); if (u.armR) u.armR.add(sc0); soulRing(body, 1.3, 1.5, 4, 1); glow(body, 0x6a2ad0, 5.5, 1.4).material.opacity = 0.3; }
  else if (adv >= 2) {
    var wc = { warrior: 0xfff6d8, mage: 0xb49bff, archer: 0xc8f4ff, assassin: 0x7a3ad0 }[c.job];
    [-1, 1].forEach(function (s) { for (var k = 0; k < 3; k++) { var w = new T.Mesh(new T.ConeGeometry(0.2, 1.5 - k * 0.3, 4), new T.MeshBasicMaterial({ color: wc, transparent: true, opacity: 0.9 })); w.position.set(s * (0.5 + k * 0.36), 2.1 - k * 0.12, -0.42); w.rotation.z = -s * (1.1 + k * 0.25); w.scale.z = 0.3; body.add(w); } });
    var halo = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 6, 20), new T.MeshBasicMaterial({ color: 0xffe9a8 })); halo.rotation.x = Math.PI / 2; halo.position.y = 3.35; body.add(halo);
    glow(body, wc, 5.5, 1.4).material.opacity = 0.35;
  }
  if ((c.wg | 0) >= 2) glow(u.armR, GRADES[c.wg].h, 2.2, -1.6).material.opacity = 0.6;
}
// ── 보스 꾸미기 + 새 공격 (종류마다 다름): 정령 보스는 빛 구슬, 골렘 보스는 충격파
var bullets = [], waves = [];
function bossDeco(m) {
  var b = m.mesh.userData.body, y = BAR_Y[m.kind] - 0.75, hm = mat(0x2a1a2a);
  if (m.mesh.userData.glb) { glow(b, 0xff3a4a, 6, m.mesh.userData.h * 0.5).material.opacity = 0.4; return; } // 진짜 모델에는 뿔을 붙이지 않음
  [-1, 1].forEach(function (s) { var h = new T.Mesh(new T.ConeGeometry(0.16, 0.8, 5), hm); h.position.set(s * 0.36, y + 0.2, 0); h.rotation.z = -s * 0.5; b.add(h); });
  glow(b, 0xff3a4a, 6, y * 0.55).material.opacity = 0.45;
}
function bossSpecial(m, d, dt) {
  m.spT = (m.spT == null ? 6 : m.spT) - dt; if (m.spT > 0 || d > 30) return;
  m.spT = m.rage ? 5 : 8; mobAct(m);
  if (m.kind === 'wisp' || m.kind === 'slime') {
    var n = m.rage ? 16 : 10, off = Math.random() * 6.283;
    for (var i = 0; i < n; i++) { var a = off + i / n * 6.283, s = new T.Mesh(new T.SphereGeometry(0.42, 8, 6), new T.MeshBasicMaterial({ color: 0xff7ad0 })); glow(s, 0xff5ad0, 2.4); s.position.set(m.x, 1.3, m.z); scene.add(s); bullets.push({ mesh: s, x: m.x, z: m.z, dx: Math.sin(a), dz: Math.cos(a), t: 4.2, m: m }); }
    beep(500, 0.3, 'sine', 0.07, 200);
  } else if (m.kind === 'golem') {
    var w = new T.Mesh(new T.RingGeometry(0.8, 1.6, 40), new T.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); w.rotation.x = -Math.PI / 2; w.position.set(m.x, 0.14, m.z); scene.add(w);
    waves.push({ mesh: w, x: m.x, z: m.z, r: 1.2, m: m, hit: false }); shake = 0.35; beep(70, 0.5, 'sawtooth', 0.11, 35); msg('충격파! 🌀 구르기로 뚫고 지나가기', 1.6);
  } else m.chargeT = Math.min(m.chargeT || 0, 0.2);
}
function hazardStep(dt) {
  var i, o;
  for (i = bullets.length - 1; i >= 0; i--) {
    o = bullets[i]; o.t -= dt; o.x += o.dx * (o.sp || 7.5) * dt; o.z += o.dz * (o.sp || 7.5) * dt; o.mesh.position.set(o.x, 1.3, o.z);
    var hit = !P.dead && Math.hypot(P.x - o.x, P.z - o.z) < 1.1; if (hit && !o.m.dead) hurtPlayer(o.m, o.mult || 1.1);
    if (hit || o.t <= 0 || o.m.dead) { scene.remove(o.mesh); bullets.splice(i, 1); }
  }
  for (i = waves.length - 1; i >= 0; i--) {
    o = waves[i]; o.r += 13 * dt; o.mesh.scale.setScalar(o.r / 1.2); o.mesh.material.opacity = Math.max(0, 0.8 * (1 - o.r / 30));
    if (!o.hit && !P.dead && !o.m.dead && Math.abs(Math.hypot(P.x - o.x, P.z - o.z) - o.r) < 1.1) { if (P.inv > 0) { o.hit = true; floatText(P.x, 3, P.z, '회피!', 'xp'); } else { o.hit = true; hurtPlayer(o.m, 1.5); } }
    if (o.r > 30) { scene.remove(o.mesh); waves.splice(i, 1); }
  }
}
function hazardClear() { bullets.forEach(function (o) { scene.remove(o.mesh); }); bullets.length = 0; waves.forEach(function (o) { scene.remove(o.mesh); }); waves.length = 0; }
// ── 🗼 시련의 탑: 층마다 몬스터 무리, 5층마다 보스. 얼마나 높이 올라가나 도전 (10층마다 저장)
var TOWER = 14, towerF = 1, towerWait = 0;
REGIONS.push({ name: '시련의 탑', icon: '🗼', lv: [1, 300], tower: true, trial: 3, ground: 0x3a3a5a, fog: 0x1a1a3a, leaf: 0xf3cf6b, prop: ['pillar', 'crystal'], boss: ['golem', '탑의 수호자', 1, 0xf3cf6b] });
function towerSpawn() {
  mobs.forEach(function (m) { scene.remove(m.mesh); }); mobs.length = 0; hazardClear(); slams.forEach(function (s) { scene.remove(s.mesh); }); slams.length = 0;
  var f = towerF, lv = Math.min(MAX_LV, 4 + f * 3), kinds = ['slime', 'goblin', 'wolf', 'wisp', 'golem'], names = { slime: '탑의 슬라임', goblin: '탑의 병사', wolf: '탑의 야수', wisp: '탑의 정령', golem: '탑의 골렘' }, cols = [0x9a7ad0, 0xd07a7a, 0x7ab0d0, 0xd0c07a, 0x7ad09a];
  var bossF = f % 5 === 0, n = bossF ? 4 : Math.min(14, 5 + Math.floor(f / 2));
  noElite = f < 3;
  for (var i = 0; i < n; i++) { var k = kinds[(f + i) % 5], d = mobDef(k, names[k], lv, cols[f % 5]); d.aggro = 80; var a = Math.random() * 6.283, r = 14 + Math.random() * 20; addMob(k, d, Math.cos(a) * r, Math.sin(a) * r, Math.random); }
  noElite = false;
  if (bossF) { var bk = kinds[(f / 5) % 5 | 0], bd = mobDef(bk, f + '층의 주인', lv + 2, 0xf3cf6b, true); bd.hp = Math.round(bd.hp * 0.55); bd.aggro = 80; addMob(bk, bd, 0, -24, Math.random, true); }
  banner('🗼 ' + f + '층' + (bossF ? ' · 👑 보스!' : '')); zoneNow = '';
}
function towerStep(dt) {
  if (REG !== TOWER || P.dead) return;
  if (towerWait > 0) { towerWait -= dt; if (towerWait <= 0) towerSpawn(); return; }
  for (var i = 0; i < mobs.length; i++) if (!mobs[i].dead) return;
  var f = towerF, lv = Math.min(MAX_LV, 4 + f * 3), gold = 20 * lv + 30 * f, exp = (10 + 7 * lv) * 5;
  C.st.t = Math.max(C.st.t, f); towerF++; towerWait = 2.4; SFX.lvup(); burst(P.x, 1.5, P.z, 0xf3cf6b, 40, 8, 1, 0.7, 4);
  gainExp(exp, gold); P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp * 0.25);
  if (f % 5 === 0) { giveItem(item((Math.random() < 0.5 ? 'w:' + C.job : Math.random() < 0.5 ? 'a' : 'c') + ':' + bandFor(Math.min(C.lv, lv)) + ':' + (f % 10 === 0 ? 3 : 2)), f + '층 보상으로 받았음'); if (C.pot < POTION.max) C.pot++; }
  else msg('🗼 ' + f + '층 클리어!  +' + gold.toLocaleString() + '🪙 · 체력 조금 회복\n최고 기록 ' + C.st.t + '층', 2.2);
  hud(); save();
}
// ── 🏆 업적 · 🎰 오늘의 행운 상자
var ACH = [
  { id: 'k1', n: '몬스터 사냥꾼', d: '몬스터 100마리', f: function (s) { return [s.k, 100]; }, g: 30 }, { id: 'k2', n: '몬스터 학살자', d: '몬스터 1,000마리', f: function (s) { return [s.k, 1000]; }, g: 120, t: '천 마리의 사냥꾼' },
  { id: 'k3', n: '전설의 사냥꾼', d: '몬스터 5,000마리', f: function (s) { return [s.k, 5000]; }, g: 400, t: '몬스터의 악몽' }, { id: 'e1', n: '정예 사냥꾼', d: '★ 정예 50마리', f: function (s) { return [s.e, 50]; }, g: 150 },
  { id: 'b1', n: '보스 사냥꾼', d: '👑 보스 10번', f: function (s) { return [s.b, 10]; }, g: 200, t: '보스 사냥꾼' }, { id: 'c1', n: '보물 사냥꾼', d: '보물 상자 30개', f: function (s) { return [s.c, 30]; }, g: 100, t: '보물 사냥꾼' },
  { id: 'g1', n: '황금 손', d: '황금 슬라임 5마리', f: function (s) { return [s.g, 5]; }, g: 200, t: '황금 손' }, { id: 'cb', n: '콤보 마스터', d: '30 콤보', f: function (s) { return [s.cb, 30]; }, g: 150, t: '콤보 마스터' },
  { id: 't1', n: '탑을 오르는 자', d: '시련의 탑 10층', f: function (s) { return [s.t, 10]; }, g: 150 }, { id: 't2', n: '탑의 정복자', d: '시련의 탑 30층', f: function (s) { return [s.t, 30]; }, g: 500, t: '탑의 정복자' }
];
function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function bookExtra() {
  var h = '<p class="sec">🎰 오늘의 행운 상자 (하루 한 번)</p>' + rowHtml('<b style="color:#ffd24a">행운 상자 열기</b>', '골드 · 물약 · 장비 중 하나가 나옴', C.lucky === today() ? btnHtml('내일 다시', '', 0, true) : btnHtml('열기!', 'lucky', 0));
  h += '<p class="sec">🏆 업적</p>';
  ACH.forEach(function (a) { var v = a.f(C.st), done = v[0] >= v[1]; h += rowHtml('<b>' + a.n + '</b>', a.d + ' · ' + Math.min(v[0], v[1]).toLocaleString() + '/' + v[1].toLocaleString() + ' · 보상 ' + (a.g * C.lv).toLocaleString() + '🪙' + (a.t ? ' + 칭호 「' + a.t + '」' : ''), C.ach[a.id] ? btnHtml('받았음', '', a.id, true) : btnHtml(done ? '보상 받기' : '진행 중', 'ach', a.id, !done)); });
  return h;
}
function bookAct(act, arg) {
  if (act === 'lucky' && C.lucky !== today()) {
    C.lucky = today(); var r = Math.random(), t;
    if (r < 0.5) { var g = 100 * C.lv * (r < 0.1 ? 5 : r < 0.25 ? 2 : 1); C.gold += g; t = '🪙 ' + g.toLocaleString() + ' 골드'; }
    else if (r < 0.75) { C.pot = Math.min(POTION.max, C.pot + 4); t = '🧪 물약 4개'; }
    else { var q = r > 0.95 ? 3 : 2, it = item((Math.random() < 0.5 ? 'w:' + C.job : Math.random() < 0.5 ? 'a' : 'c') + ':' + bandFor(C.lv) + ':' + q); if (C.inv.length < INV_MAX) C.inv.push(it.id); else C.gold += it.sell; t = '[' + GRADES[q].n + '] ' + it.name; }
    SFX.lvup(); msgIn('🎰 행운 상자: ' + t + '!'); return true;
  }
  if (act === 'ach') { var a = null; ACH.forEach(function (x) { if (x.id === arg) a = x; }); if (!a || C.ach[a.id]) return false; var v = a.f(C.st); if (v[0] < v[1]) return false; C.ach[a.id] = 1; C.gold += a.g * C.lv; if (a.t) C.title = a.t; SFX.lvup(); msgIn('🏆 ' + a.n + ' 달성!' + (a.t ? ' 칭호 「' + a.t + '」' : '')); return true; }
  return false;
}
// ── 😀 감정 표현 (친구에게도 보임) · 이름
var EMO = ['👍', '😆', '🙏', '😱', '❤️', '🎉'], emoSp = null, emoT = 0;
function emoSprite(ch) { var s = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(96, 96, function (g) { g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(48, 48, 44, 0, 6.283); g.fill(); g.font = '56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 48, 52); }), depthTest: false, transparent: true })); s.scale.set(1.9, 1.9, 1); s.position.y = 5; s.renderOrder = 7; return s; }
function emote(k) { if (!EMO[k] || !P.mesh) return; if (EMO_AN[k] && !P.moving) heroDo(P.mesh.userData, EMO_AN[k][0], 1.2, EMO_AN[k][1], 2.4); else if (EMO_AN[k]) setFace(P.mesh.userData, EMO_AN[k][1], 2.4); if (emoSp) P.mesh.remove(emoSp); emoSp = emoSprite(EMO[k]); P.mesh.add(emoSp); emoT = 2.6; NET.send({ t: 'em', e: k }); $('emoP').style.display = 'none'; beep(900, 0.08, 'triangle', 0.05); }
$('bEmo').onclick = function () { var p = $('emoP'); p.style.display = p.style.display === 'flex' ? 'none' : 'flex'; };
$('emoP').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) emote(+b.dataset.k); });
$('emoP').innerHTML = EMO.map(function (c, k) { return '<button data-k="' + k + '">' + c + '</button>'; }).join('');
function cleanName(v) { return String(v || '').replace(/[<>&"'\\]/g, '').replace(/\s+/g, ' ').trim(); } // v3.1: 길이 제한 없음
function shortName(v, n) { v = Array.from(String(v || '')); n = n || 14; return v.length > n ? v.slice(0, n).join('') + '…' : v.join(''); } // 알림 글처럼 자리가 좁은 곳에서만 줄여 보여 줌
$('bName').onclick = function () { var v = window.prompt('친구에게 보일 이름 (길이 제한 없음)', C.name || ''); if (v == null) return; C.name = cleanName(v); save(); hud(); $('bName').textContent = '이름: ' + (C.name || '없음'); };
function v7Step(dt) {
  hazardStep(dt); towerStep(dt); ambStep(dt); fpsWatch(dt);
  if (emoT > 0) { emoT -= dt; if (emoT <= 0 && emoSp) { P.mesh.remove(emoSp); emoSp = null; } }
  for (var k in PEERS) { var o = PEERS[k]; if (o.emoT > 0) { o.emoT -= dt; if (o.emoT <= 0 && o.emo) { o.mesh.remove(o.emo); o.emo = null; } } }
  var u = P.mesh.userData; if (u.cape) u.cape.rotation.x = 0.16 + (P.moving ? 0.35 + Math.sin(tNow * 9) * 0.12 : Math.sin(tNow * 2) * 0.04);
}

// ───────── v0.8: 진짜 3D 모델(뼈대 애니메이션) + 녹음된 음악 ─────────
// 모델: KayKit Adventurers·Skeletons (Kay Lousberg), Quaternius 몬스터·동물 — 모두 CC0. 음악: OpenGameArt의 CC0 곡. 출처는 CREDITS.md
// 모델 파일은 필요할 때 받음. 아직 못 받았거나 받기에 실패하면 예전 블록 모습으로 보이다가, 받는 대로 바뀜.
// 그래픽 「가볍게」에서는 몬스터만 예전 블록 모습(폰이 느릴 때를 위해). 영웅은 늘 새 모델.
var MDL = {}, MDL_ST = {}, MDL_OK = !!(T.GLTFLoader && T.SkeletonUtils), tintCache = {};
// s: 고정 배율, h: 서 있는 키(자동 배율), y: 띄우는 높이, ry: 앞을 보게 돌리기, fl: 둥둥 뜸, tint: 색을 입힐 재질 이름, base: 기본 색
var MCFG = {
  knight: { s: 1.3 }, mage: { s: 1.3 }, ranger: { s: 1.3 }, rogue: { s: 1.3 }, barbarian: { s: 1.3 }, skel: { s: 1.2 }, skelw: { s: 1.3 },
  slime: { h: 1.5, tint: 'Body' }, wolf: { h: 1.9, ry: -Math.PI / 2, tint: '*', base: 0x6d7186 }, bat: { h: 3.0, y: 0.5, fl: 1, tint: 'Main' }, dragon: { h: 3.6, y: 0.3, fl: 1, tint: 'Main' },
  imp: { h: 2.1 }, demon: { h: 2.3 }, cyc: { h: 2.8 }, yeti: { h: 2.8 }, ghost: { h: 1.9, y: 0.45, fl: 1 }, tree: { h: 2.9 }, crab: { h: 1.6 }
};
var KMDL = { slime: 'slime', goblin: 'imp', wolf: 'wolf', golem: 'cyc', wisp: 'ghost' };
var JMDL = { warrior: 'knight', mage: 'mage', archer: 'ranger', assassin: 'rogue' };
function mdlNeed(key) {
  if (!MDL_OK || MDL_ST[key] || !MCFG[key]) return; MDL_ST[key] = 1;
  new T.GLTFLoader().load('models/' + key + '.glb?v=' + (window.LFV || ''), function (g) {
    try { MDL[key] = mdlPrep(key, g); MDL_ST[key] = 2; mdlReady(key); } catch (e) { MDL_ST[key] = 3; if (window.console) console.warn('model', key, e); }
  }, undefined, function () { MDL_ST[key] = 3; });
}
function mdlPrep(key, g) {
  var cfg = MCFG[key], root = g.scene, sk = [], all = [], mats = {};
  root.updateMatrixWorld(true);
  root.traverse(function (o) { if (o.isSkinnedMesh) sk.push(o); if (o.isMesh) all.push(o); });
  function lam(m, skin) { // 폰에서 가벼운 재질로 바꿈
    var k = m.uuid + (skin ? 's' : ''); if (mats[k]) return mats[k];
    var n = rimMat(new T.MeshLambertMaterial({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, skinning: !!skin, side: m.side }));
    if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0) { n.emissive = m.emissive.clone(); n.emissiveMap = m.emissiveMap || null; }
    n.name = m.name; return (mats[k] = n);
  }
  all.forEach(function (o) { o.material = lam(o.material, o.isSkinnedMesh); });
  // 같은 뼈대·같은 재질의 조각들은 하나로 합침 (그리는 횟수를 줄여서 폰이 덜 힘듦)
  if (T.BufferGeometryUtils && sk.length > 1) {
    var groups = {};
    sk.forEach(function (o) { var k = o.material.uuid + '|' + o.skeleton.uuid; (groups[k] = groups[k] || []).push(o); });
    Object.keys(groups).forEach(function (k) {
      var l = groups[k]; if (l.length < 2) return;
      var ok = l.every(function (o) { return o.parent === l[0].parent && o.matrix.equals(l[0].matrix) && Object.keys(o.geometry.attributes).sort().join() === Object.keys(l[0].geometry.attributes).sort().join(); });
      if (!ok) return;
      var mg = T.BufferGeometryUtils.mergeBufferGeometries(l.map(function (o) { return o.geometry; }), false); if (!mg) return;
      var sm = new T.SkinnedMesh(mg, l[0].material); sm.name = key + '_body'; sm.matrix.copy(l[0].matrix); sm.matrix.decompose(sm.position, sm.quaternion, sm.scale);
      l[0].parent.add(sm); sm.updateMatrixWorld(true); sm.bind(l[0].skeleton, l[0].bindMatrix);
      l.forEach(function (o) { o.parent.remove(o); all.splice(all.indexOf(o), 1); }); all.push(sm);
    });
  }
  var bb = new T.Box3();
  all.forEach(function (o) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); o.castShadow = true; if (o.isSkinnedMesh) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius *= 1.7; } });
  var s = cfg.s || cfg.h / Math.max(0.01, bb.max.y - bb.min.y), clips = {};
  g.animations.forEach(function (c) { clips[c.name] = c; });
  var ry = cfg.ry || 0, cx = cfg.s ? 0 : (bb.min.x + bb.max.x) / 2, cz = cfg.s ? 0 : (bb.min.z + bb.max.z) / 2; // 몸 가운데가 제자리에 오게
  return { scene: root, clips: clips, s: s, y0: (cfg.s ? 0 : -bb.min.y * s) + (cfg.y || 0), h: (bb.max.y - bb.min.y) * s + (cfg.y || 0), ox: -(cx * Math.cos(ry) + cz * Math.sin(ry)) * s, oz: -(-cx * Math.sin(ry) + cz * Math.cos(ry)) * s };
}
var TOON = { k: { value: 1 } };
function rimShader(sh) { terrUni(sh); sh.uniforms.uSunK = TOON.k; sh.fragmentShader = 'uniform float uSunK;\n' + sh.fragmentShader.replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', '{ float tl = max( reflectedLight.directDiffuse.r, max( reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b ) ); float tn = tl / ( 3.0 * uSunK + 0.0001 ); float tq = 0.1 + 0.5 * smoothstep( 0.1, 0.16, tn ) + 0.4 * smoothstep( 0.5, 0.56, tn ); vec3 tc = tl > 0.001 ? reflectedLight.directDiffuse / tl : vec3( 1.0, 0.92, 0.82 ); reflectedLight.directDiffuse = tc * tq * 3.0 * uSunK; }\n\treflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();'); sh.vertexShader = sh.vertexShader.replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>\n{ float rim = pow(1.0 - clamp(dot(normalize(transformedNormal), normalize(-mvPosition.xyz)), 0.0, 1.0), 2.6); vLightFront += vec3(0.34, 0.38, 0.6) * rim; }'); }
function rimMat(m) { m.onBeforeCompile = rimShader; return m; }
function tintMat(key, m, color) {
  var cfg = MCFG[key]; if (cfg.tint && cfg.tint !== '*' && m.name !== cfg.tint) return m;
  var k = m.uuid + '|' + color; if (tintCache[k]) return tintCache[k];
  var c = rimMat(m.clone()), col = new T.Color(color);
  if (m.map) { var mx = Math.max(col.r, col.g, col.b, 0.01); col.multiplyScalar(1 / mx); c.color.set(0xffffff).lerp(col, 0.88).multiplyScalar(0.5 + 0.5 * Math.min(1, mx * 1.3)); } // 그림이 있는 모델은 색을 은은하게 입힘
  else c.color.copy(col);
  return (tintCache[k] = c);
}
// ── 윤곽선 (v1.6): 모델을 조금 부풀린 어두운 뒷면을 한 겹 더 그려서 만화처럼 테두리가 생김
var outMats = {};
function outlineMat(skin, w) {
  var k = (skin ? 's' : 'n') + w; if (outMats[k]) return outMats[k];
  var m = new T.MeshBasicMaterial({ color: 0x15121f, side: T.BackSide, skinning: !!skin }), uw = { value: w };
  m.onBeforeCompile = function (sh) { terrUni(sh); sh.uniforms.uOW = uw; sh.vertexShader = 'uniform float uOW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed += normalize( normal ) * uOW;'); };
  return (outMats[k] = m);
}
function outlineAdd(root, u, w) {
  var list = []; root.updateMatrixWorld(true); root.traverse(function (n) { if (n.isMesh && n.geometry.attributes.normal) list.push(n); });
  u.outl = list.map(function (n) { var m, lw = Math.round(w / Math.max(1e-4, n.matrixWorld.getMaxScaleOnAxis()) * 1e4) / 1e4; // 모델마다 안쪽 크기 배율이 달라서 그만큼 나눠 줌
    if (n.isSkinnedMesh) { m = new T.SkinnedMesh(n.geometry, outlineMat(true, lw)); m.bind(n.skeleton, n.bindMatrix); } else m = new T.Mesh(n.geometry, outlineMat(false, lw)); m.frustumCulled = false; m.userData.outline = 1; n.add(m); return m; });
}
function outlineShow(u, on) { if (!u.outl || u.outlOn === on) return; u.outlOn = on; for (var i = 0; i < u.outl.length; i++) u.outl[i].visible = on; }
function mdlInst(key, color) {
  var M = MDL[key], cfg = MCFG[key], o = T.SkeletonUtils.clone(M.scene), u = { glb: key, mx: new T.AnimationMixer(o), acts: {}, cur: null, curN: '', busy: 0, h: M.h, bone: {} };
  if (color == null && cfg.base != null) color = cfg.base;
  o.traverse(function (n) {
    if (n.isMesh && color != null) n.material = tintMat(key, n.material, color);
    var nm = n.name; if (nm === 'head') u.bone.head = n; else if (/^handslot\.?r$/.test(nm)) u.bone.hr = n; else if (nm === 'chest') u.bone.chest = n; else if (nm === 'hips') u.bone.hips = n;
  });
  // v2.4: 윤곽선은 뺌 — 아이폰에서 영웅 둘레에 큰 흰 네모로 나옴 (v1.4 괜찮음 → v1.6부터 나옴, 「가볍게」로 바꿔도 남음). 원인을 찾을 때까지 쓰지 않음
  o.scale.setScalar(M.s); o.position.set(M.ox, M.y0, M.oz); if (cfg.ry) o.rotation.y = cfg.ry;
  u.model = o; return u;
}
// 애니메이션 틀기. o: { once: 한 번만, sp: 빠르기, fade: 섞는 시간, from: 시작 위치(0~1), hold: 끝 모습으로 멈춤 }
function aPlay(u, name, o) {
  var clip = MDL[u.glb].clips[name]; if (!clip) return false; o = o || {};
  var a = u.acts[name] || (u.acts[name] = u.mx.clipAction(clip)), sp = o.sp || 1;
  if (u.cur === a && !o.once) { a.timeScale = sp; return true; }
  a.reset(); a.timeScale = sp; a.setLoop(o.once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once; a.setEffectiveWeight(1);
  if (o.from) a.time = o.from * clip.duration;
  a.play(); if (u.cur && u.cur !== a) a.crossFadeFrom(u.cur, o.fade == null ? 0.16 : o.fade, false);
  u.cur = a; u.curN = name; u.busy = o.once ? Math.max(0.05, clip.duration * (1 - (o.from || 0)) / sp - (o.cut || 0)) : 0; u.hold = !!o.hold;
  return true;
}
// 영웅(나·친구·상점 주인): 달리기·서 있기·구르기·쓰러짐·탈것에 앉기
function heroAnim(u, moving, dead, roll, riding, dt, sp) {
  if (!u.glb) return;
  if (dead) { if (u.curN !== 'die') aPlay(u, 'die', { once: 1, hold: 1, fade: 0.08 }); }
  else if (roll) { if (u.curN !== 'roll') aPlay(u, 'roll', { once: 1, sp: 1.25, fade: 0.04 }); }
  else {
    if (u.busy > 0) u.busy -= dt;
    if (u.busy <= 0 || u.hold) { u.hold = false; aPlay(u, riding ? 'sit' : moving ? 'run' : u.rest && MDL[u.glb].clips.sitf ? 'sitf' : 'idle', { sp: moving && !riding ? (sp || 1) : 1 }); }
  }
  faceStep(u, dead, dt); u.mx.update(dt);
}
var ATK_AN = { knight: { sp: 2.3, from: 0.12, cut: 0.1 }, mage: { sp: 2.1, from: 0.1, cut: 0.08 }, ranger: { sp: 2.4, from: 0.05, cut: 0.1 }, rogue: { sp: 3, from: 0.1, cut: 0.08 } };
function heroAct(u, kind) { // 공격·스킬 동작
  if (!u || !u.glb || u.curN === 'die') return;
  var M = MDL[u.glb], A = ATK_AN[u.glb] || { sp: 2, from: 0.1, cut: 0.1 }; setFace(u, 'angry', kind === 'atk' ? 0.45 : 1);
  if (kind === 'ult') { var un = u.glb === 'knight' ? 'spin' : 'cast'; if (M.clips[un]) { aPlay(u, un, { once: 1, sp: M.clips[un].duration / 0.95, fade: 0.05 }); return; } kind = 'skill'; }
  if (kind === 'skill' && M.clips.skill) { aPlay(u, 'skill', { once: 1, sp: M.clips.skill.duration / 0.62, fade: 0.05 }); return; }
  var n = 1; while (M.clips['atk' + (n + 1)]) n++; u.ai = ((u.ai | 0) % n) + 1;
  aPlay(u, 'atk' + u.ai, { once: 1, sp: A.sp, from: A.from, cut: A.cut, fade: 0.05 });
}
// 몬스터·펫·탈것
function mobAct(m) { var u = m.mesh.userData; if (!u.glb) return; var M = MDL[u.glb]; if (M.clips.atk1) aPlay(u, M.clips.atk2 && Math.random() < 0.5 ? 'atk2' : 'atk1', { once: 1, sp: 1.7, from: 0.08, fade: 0.05, cut: 0.1 }); }
function mobHit(m) { var u = m.mesh.userData; if (!u.glb || u.busy > 0 || m.dead) return; if (MDL[u.glb].clips.hit) aPlay(u, 'hit', { once: 1, sp: 2.2, fade: 0.04, cut: 0.05 }); }
function mobAnim(m, u, spd, dt, far, mul) {
  if (m.lunge > 0 && !(u.lastL > 0)) mobAct(m); u.lastL = m.lunge;
  simpleAnim(u, spd, dt, far, m.d.spd, mul);
}
function simpleAnim(u, spd, dt, far, ref, mul) {
  if (!u.glb) return;
  if (u.busy > 0) u.busy -= dt; else aPlay(u, spd && MDL[u.glb].clips.run ? 'run' : 'idle', { sp: spd ? Math.max(0.7, Math.min(1.8, spd / (ref || spd) * 1.25)) : 1 });
  if (!far) u.mx.update(dt * (mul || 1));
}
function mobDie(m, u, dt) { // 쓰러지는 동작을 보여 주고 사라짐. 끝났으면 false
  var el = (m.deadMax || 8) - m.dead, c = MDL[u.glb].clips.die, win = c ? 1.15 : 0.4;
  if (el >= win) { m.mesh.visible = false; m.mesh.scale.setScalar(0.001); return; }
  if (c && u.curN !== 'die') aPlay(u, 'die', { once: 1, hold: 1, sp: c.duration / 0.8, fade: 0.05 });
  u.mx.update(dt); m.mesh.visible = true; m.mesh.scale.setScalar(m.d.size * Math.min(1, (win - el) / 0.28)); u.body.rotation.z = 0;
}
// ── 💀 사신 (암살자 3차 전직): 검은 두건·빛나는 눈·큰 낫·떠도는 영혼
function isReaper(c) { return !!c && c.job === 'assassin' && (c.adv | 0) >= 2; }
function scytheMesh(k) { // k: 크기 배율
  var g = new T.Group(), dark = mat(0x241c33), edge = new T.MeshBasicMaterial({ color: 0xcdbcff });
  var shaft = new T.Mesh(new T.CylinderGeometry(0.035 * k, 0.045 * k, 2.7 * k, 6), dark); shaft.position.y = 0.75 * k; shaft.castShadow = true; g.add(shaft);
  var sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.55, 0.42, 1.25, 0.05); sh.quadraticCurveTo(0.6, 0.2, 0.02, -0.3); sh.lineTo(0, 0);
  var blade = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), edge); blade.scale.setScalar(k); blade.position.set(0, 2.02 * k, -0.02 * k); g.add(blade);
  var back = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }), dark); back.scale.set(k * 0.93, k * 0.8, k); back.position.set(0, 2.07 * k, -0.035 * k); g.add(back);
  var knob = new T.Mesh(new T.SphereGeometry(0.075 * k, 8, 6), new T.MeshBasicMaterial({ color: 0x9a6aff })); knob.position.y = 2.08 * k; g.add(knob);
  glow(g, 0x9a6aff, 1.5 * k, 2.1 * k).material.opacity = 0.45;
  return g;
}
function soulRing(parent, r, y, n, k) { // 몸 둘레를 도는 영혼 불빛
  var grp = new T.Group(); grp.position.y = y;
  for (var i = 0; i < n; i++) { var a = i * 6.283 / n, sp = glow(grp, i % 2 ? 0xb49bff : 0x7fe0ff, 0.75 * k, 0); sp.position.set(Math.cos(a) * r, Math.sin(i * 2.1) * 0.25 * k, Math.sin(a) * r); sp.material.opacity = 0.7; }
  var tick = new T.Mesh(new T.PlaneGeometry(0.01, 0.01), new T.MeshBasicMaterial({ visible: true, transparent: true, opacity: 0 })); tick.frustumCulled = false; tick.onBeforeRender = function () { grp.rotation.y = tNow * 1.4; }; grp.add(tick);
  parent.add(grp); return grp;
}
var reapMats = {};
function reapRobe(skin) { var k = skin ? 's' : 'n'; return reapMats[k] || (reapMats[k] = rimMat(new T.MeshLambertMaterial({ color: 0x17131f, skinning: !!skin, side: T.DoubleSide }))); }
function reaperDress(u, inner, S) {
  var k0 = 1 / S, hd = u.bone.head, dark = mat(0x16121f);
  inner.traverse(function (o) { if (o.name === 'Knife' || o.name === 'Knife_Offhand') o.visible = false; else if (o.isMesh && !o.userData.outline && /Body|Arm|Leg|Cape/.test(o.name)) o.material = reapRobe(o.isSkinnedMesh); }); // 단검 대신 낫, 옷은 검은 수의
  if (hd) {
    var hood = new T.Mesh(new T.SphereGeometry(0.64, 14, 10, 0.95, 4.38, 0, 2.1), dark); hood.material.side = T.DoubleSide; hood.position.set(0, 0.5, -0.03); hood.rotation.y = Math.PI / 2; hood.castShadow = true; hd.add(hood);
    var tip = new T.Mesh(new T.ConeGeometry(0.3, 0.7, 7), dark); tip.position.set(0, 0.98, -0.34); tip.rotation.x = -0.75; hd.add(tip);
  }
  if (u.bone.hr) { var sc = scytheMesh(0.92); sc.rotation.set(0, Math.PI / 2, 0); u.bone.hr.add(sc); u.scythe = sc; } // 손 뼈의 위쪽(+Y)이 무기가 뻗는 방향
  soulRing(inner, 1.25, 1.5, 4, 1);
  glow(inner, 0x6a2ad0, 5.2, 1.3).material.opacity = 0.26; glow(inner, 0x05030a, 3.4, 0.3).material.blending = T.NormalBlending;
}
function glbHero(c) {
  var key = JMDL[c.job]; if (!MDL_OK || !key) return null; if (!MDL[key]) { mdlNeed(key); return null; }
  var reap = isReaper(c), g = new T.Group(), inner = new T.Group(), u = mdlInst(key, reap ? 0x40365c : c.tint), d = new T.Object3D(), S = MDL[key].s, j = JOBS[c.job];
  g.add(inner); inner.add(u.model); u.legL = u.legR = u.armL = u.armR = d; u.body = new T.Object3D(); u.inner = inner;
  var hd = u.bone.head, skin = RACES[c.race] ? mat(RACES[c.race].skin) : null;
  // 종족 모습 (머리뼈에 붙여서 같이 움직임)
  if (c.race === 'elf') { inner.scale.set(0.94, 1.07, 0.94); if (hd) [-1, 1].forEach(function (s) { var e = new T.Mesh(new T.ConeGeometry(0.075, 0.42, 4), skin); e.position.set(s * 0.5, 0.36, 0); e.rotation.z = -s * 1.2; hd.add(e); }); }
  if (c.race === 'dwarf') { inner.scale.set(1.14, 0.84, 1.14); if (hd) { var bd = new T.Mesh(new T.ConeGeometry(0.3, 0.55, 6), mat(0xb5562a)); bd.position.set(0, 0.02, 0.34); bd.rotation.x = Math.PI; bd.scale.z = 0.6; hd.add(bd); } }
  if (c.race === 'beast') {
    var fur = mat(0x8a6238);
    if (hd) [-1, 1].forEach(function (s) { var e = new T.Mesh(new T.ConeGeometry(0.15, 0.36, 4), fur); e.position.set(s * 0.3, 0.86, 0); e.rotation.z = -s * 0.25; hd.add(e); });
    if (u.bone.hips) { var tl = new T.Mesh(new T.ConeGeometry(0.11, 0.75, 5), fur); tl.position.set(0, 0.05, -0.42); tl.rotation.x = -2.1; u.bone.hips.add(tl); }
  }
  // 좋은 무기는 등급 색으로 빛나고, 전직하면 빛·날개·고리
  var wg = c.wg | 0, adv = c.adv | 0;
  if (wg >= 2 && u.bone.hr) { var gw = glow(u.bone.hr, GRADES[wg].h, 1.7, 0.45); gw.material.opacity = 0.6; }
  if (adv >= 1 && j) glow(inner, j.trim, 4.2, 1.5).material.opacity = 0.22;
  if (reap) reaperDress(u, inner, S);
  else if (adv >= 2 && j) {
    var wc = { warrior: 0xfff6d8, mage: 0xb49bff, archer: 0xc8f4ff, assassin: 0x7a3ad0 }[c.job], at = u.bone.chest || inner, k0 = u.bone.chest ? 1 / S : 1, y0 = u.bone.chest ? 0.42 : 2.1;
    [-1, 1].forEach(function (s) { for (var k = 0; k < 3; k++) { var w = new T.Mesh(new T.ConeGeometry(0.2, 1.5 - k * 0.3, 4), new T.MeshBasicMaterial({ color: wc, transparent: true, opacity: 0.9 })); w.position.set(s * (0.45 + k * 0.34) * k0, y0 + (-k * 0.12) * k0, -0.42 * k0); w.rotation.z = -s * (1.1 + k * 0.25); w.scale.set(k0, k0, 0.3 * k0); at.add(w); } });
    var halo = new T.Mesh(new T.TorusGeometry(0.34, 0.04, 6, 20), new T.MeshBasicMaterial({ color: 0xffe9a8 })); halo.rotation.x = Math.PI / 2;
    if (hd) { halo.position.y = key === 'mage' ? 1.55 : 1.05; hd.add(halo); } else { halo.position.y = 3.35; inner.add(halo); }
    glow(inner, wc, 5, 1.5).material.opacity = 0.22;
  }
  g.userData = u; faceAdd(u); aPlay(u, 'idle'); u.mx.update(0);
  return g;
}
function glbMob(key, color) {
  if (!MDL_OK || !key || !MCFG[key] || opt.gfx === 'low') return null; if (!MDL[key]) { mdlNeed(key); return null; }
  var cfg = MCFG[key], g = new T.Group(), body = new T.Group(), u = mdlInst(key, color), d = new T.Object3D();
  g.add(body); body.add(u.model); u.body = body; u.legL = u.legR = u.armR = d; u.legs = [d, d, d, d]; u.float = !!cfg.fl;
  g.userData = u; aPlay(u, 'idle'); u.cur.time = Math.random() * MDL[key].clips.idle.duration; u.mx.update(0);
  return g;
}
// 몬스터에게 모습 입히기 (처음 만들 때, 모델을 다 받았을 때, 그래픽 단계를 바꿨을 때)
function mobDress(m) {
  var old = m.mesh; m.mesh = buildMob(m.kind, m.d.color, m.mk); var u = m.mesh.userData;
  m.mesh.scale.setScalar(m.d.size); m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot;
  if (old) { m.mesh.visible = old.visible; m.mesh.scale.copy(old.scale); scene.remove(old); }
  scene.add(m.mesh);
  if (m.boss) { if (!u.glb) { var cr = new T.Mesh(new T.CylinderGeometry(0.42, 0.3, 0.3, 6, 1, true), new T.MeshBasicMaterial({ color: 0xf3cf6b, side: T.DoubleSide })); cr.position.y = BAR_Y[m.kind] - 0.55; u.body.add(cr); } bossDeco(m); }
  else if (m.elite) glow(u.body, 0xffb04a, 3.4, 1).material.opacity = 0.4;
  if (m.flee) glow(m.mesh, 0xffd24a, 4, 0.8);
  if (!m.bar) m.bar = hpSprite(m);
  m.bar.position.y = u.glb ? Math.max(1.9, u.h + 0.75) : BAR_Y[m.kind]; m.mesh.add(m.bar); m.bar.userData.draw();
}
var keeper = null;
function keeperDress() { if (keeper) shopKeeperAt.remove(keeper); keeper = buildHero({ race: 'dwarf', job: 'archer', wg: 3 }); keeper.position.set(0, 0, -1.5); shopKeeperAt.add(keeper); }
function mdlReady(key) { // 모델을 다 받았음 → 그 모델을 쓰는 것들을 새 모습으로
  if (P.mesh && C && JMDL[C.job] === key) { var hp = P.hp; redress(); P.hp = hp; hud(); }
  NET.redress(key);
  if (key === 'ranger') keeperDress();
  mobs.forEach(function (m) { if ((m.mk || KMDL[m.kind]) === key && !m.mesh.userData.glb) mobDress(m); });
  if (petMesh && C && PETS[C.pet] && (PETS[C.pet].mk || KMDL[PETS[C.pet].k]) === key) setPet();
  if (mountMesh && (key === 'wolf' || key === 'dragon')) { scene.remove(mountMesh); mountMesh = null; } if (key === 'dragon') for (var pk9 in PEERS) { if (PEERS[pk9].mnt) { scene.remove(PEERS[pk9].mnt); PEERS[pk9].mnt = null; } }
  if (key === 'dragon' && EGG.mom && !EGG.mom.userData.glb) { scene.remove(EGG.mom); EGG.mom = buildMob('wolf', 0xd04a3a, 'dragon'); EGG.mom.scale.setScalar(1.5); scene.add(EGG.mom); }
}
var gfxLow = opt.gfx === 'low';
function gfxModels() { var l = opt.gfx === 'low'; if (l === gfxLow) return; gfxLow = l; mobs.forEach(mobDress); setPet(); if (mountMesh) { scene.remove(mountMesh); mountMesh = null; } }

// ── 🎵 녹음된 배경 음악: 마을·들판·어두운 곳·신비한 곳·시험·보스·마지막 보스·승리. 곡이 바뀔 때 부드럽게 넘어감
// 효과음과 같은 길(AudioContext)로 틀어서 아이폰에서도 소리 크기 조절과 이어 틀기가 됨. 곡은 필요할 때 받아서 풀어 두고, 두 곡까지만 기억함
var BGM = { buf: {}, ld: {}, bad: {}, src: null, g: null, cur: '', want: '', vol: 0, vicT: 0 }, BGM_VOL = 0.5;
var BGM_LOOP = { field: [0, 82.2], mystic: [0.8, 83.6], battle: [0, 95], dark: [0, 67.4] }; // 곡 앞뒤의 조용한 부분은 건너뛰고 이어 틂 (초)
function bgmWant() {
  if (!opt.snd || opt.bgm === false || document.hidden || !AC) return '';
  if (!playing) return 'town';
  if (BGM.vicT > 0) return 'victory';
  var R = REGIONS[REG];
  if (bossShown && !bossShown.dead && (bossShown.state === 'chase' || bossShown.seen && bossShown.hp < bossShown.d.hp)) return R.raid ? 'final' : 'boss';
  if (REG === 0) return 'town'; if (R.trial) return 'battle';
  return REG === 3 || REG === 5 || REG === 8 || REG === 9 ? 'dark' : REG === 6 || REG === 7 || REG === 10 || REG === 11 ? 'mystic' : 'field';
}
function bgmLoad(n) {
  if (BGM.buf[n] || BGM.ld[n] || BGM.bad[n]) return; BGM.ld[n] = 1;
  fetch('music/' + n + '.mp3?v=' + (window.LFV || '')).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(function (ab) { return new Promise(function (ok, no) { AC.decodeAudioData(ab, ok, no); }); })
    .then(function (b) { BGM.ld[n] = 0; for (var k in BGM.buf) if (k !== BGM.cur) delete BGM.buf[k]; BGM.buf[n] = b; })
    .catch(function () { BGM.ld[n] = 0; BGM.bad[n] = 1; });
}
function bgmStop() { if (BGM.src) { try { BGM.src.stop(); } catch (e) {} BGM.src.disconnect(); BGM.src = null; } BGM.cur = ''; BGM.vol = 0; if (BGM.g) BGM.g.gain.value = 0; }
function bgmStep(dt) {
  if (BGM.vicT > 0 && playing && !paused) BGM.vicT -= dt;
  var w = bgmWant(); BGM.want = w; if (BGM.bad[w]) w = '';
  if (w && !BGM.buf[w]) { bgmLoad(w); w = BGM.cur; } // 새 곡을 받는 동안은 지금 곡을 계속 틂
  if (w !== BGM.cur) {
    BGM.vol = Math.max(0, BGM.vol - dt * 1.8);
    if (BGM.vol <= 0) {
      bgmStop();
      if (w) { try {
        if (!BGM.g) { BGM.g = AC.createGain(); BGM.g.gain.value = 0; BGM.g.connect(AC.destination); }
        BGM.src = AC.createBufferSource(); BGM.src.buffer = BGM.buf[w]; BGM.src.loop = w !== 'victory'; var lp = BGM_LOOP[w]; if (lp) { BGM.src.loopStart = lp[0]; BGM.src.loopEnd = lp[1]; } BGM.src.connect(BGM.g); BGM.src.start(0, lp ? lp[0] : 0); BGM.cur = w;
      } catch (e) { BGM.bad[w] = 1; BGM.src = null; } }
    }
  } else if (w) BGM.vol = Math.min(1, BGM.vol + dt * 1.1);
  if (BGM.g) BGM.g.gain.value = BGM.vol * BGM_VOL * (paused ? 0.55 : 1);
}
// 화면을 끄거나 다른 앱으로 가면 음악을 멈추고, 돌아오면 다시 틂
document.addEventListener('visibilitychange', function () { if (document.hidden) bgmStop(); else if (AC && AC.state !== 'running') { try { AC.resume(); } catch (e) {} } });
// 처음 화면을 누를 때 소리 길을 엶 (폰은 눌러야 소리가 남) → 첫 화면에서도 음악이 나옴
function audioWake() { try { if (!AC && opt.snd) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC && AC.state !== 'running') AC.resume(); } catch (e) {} }
['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, audioWake, true); });
function v8Step(dt) {
  if (keeper) heroAnim(keeper.userData, false, false, false, false, dt);
  if (petMesh && petMesh.userData.glb) simpleAnim(petMesh.userData, P.moving ? 1 : 0, dt);
  if (mountMesh && mountMesh.userData.glb && P.riding) simpleAnim(mountMesh.userData, P.moving || mountKind === 'd' ? 1 : 0, dt);
}

// ───────── v0.9: 처음 몇 분이 재밌게 — 길잡이 화살표·능력 카드·몬스터마다 다른 공격·알 훔치기(펫 모으기)·사냥 대결 ─────────
// 아이들이 "몇 분 하다 그만둠 / 사냥이 똑같음 / 뭘 할지 모르겠음 / 형제끼리 할 게 없음"이라고 해서 만든 것 (좋아하는 게임: 알 훔치기·99밤·라이벌)
// ── 🃏 능력 카드: 레벨이 오르면 3장 중 1장 고르기 (Lv30까지는 레벨마다, 그 뒤로는 5레벨마다)
var PERKS = [
  { id: 'atk', i: '🗡️', n: '힘', max: 5, d: function (l) { return '공격력 +' + 8 * l + '%'; } },
  { id: 'hp', i: '❤️', n: '튼튼', max: 5, d: function (l) { return '체력 +' + 10 * l + '%'; } },
  { id: 'spd', i: '👟', n: '날쌘 발', max: 4, d: function (l) { return '이동 속도 +' + 5 * l + '%'; } },
  { id: 'crit', i: '💥', n: '급소 찌르기', max: 5, d: function (l) { return '치명타 확률 +' + 6 * l + '%'; } },
  { id: 'leech', i: '🩸', n: '흡혈', r: 1, max: 3, d: function (l) { return '몬스터를 잡으면 체력 ' + 3 * l + '% 회복'; } },
  { id: 'zap', i: '⚡', n: '번개', r: 1, max: 5, d: function (l) { return '때릴 때 가끔 번개가 주변 적 ' + (1 + l) + '마리에게 튐'; } },
  { id: 'fire', i: '🔥', n: '불꽃 고리', r: 1, max: 5, d: function (l) { return '2초마다 내 주변 적이 불에 탐 (공격력 ' + 30 * l + '%)'; } },
  { id: 'gold', i: '🧲', n: '황금 손', max: 5, d: function (l) { return '골드 +' + 10 * l + '%'; } },
  { id: 'exp', i: '📚', n: '빠른 배움', max: 5, d: function (l) { return '경험치 +' + 5 * l + '%'; } },
  { id: 'cd', i: '⏱️', n: '빠른 스킬', r: 1, max: 4, d: function (l) { return '스킬을 ' + 8 * l + '% 더 자주 씀'; } },
  { id: 'thorn', i: '🛡️', n: '가시 갑옷', r: 1, max: 3, d: function (l) { return '나를 때린 적이 아픔 (공격력 ' + 150 * l + '%)'; } },
  { id: 'roll', i: '🌀', n: '재빠른 구르기', max: 3, d: function (l) { return '구르기를 ' + 20 * l + '% 더 자주 씀'; } },
  { id: 'pet', i: '🐾', n: '펫의 공격', r: 1, max: 5, need: 'pet', d: function (l) { return '펫이 3초마다 적을 공격 (공격력 ' + 60 * l + '%)'; } },
  { id: 'dbl', i: '🎯', n: '두 번 치기', max: 4, r: 2, d: function (l) { return l * 12 + '% 확률로 피해가 두 배'; } },
  // ── v1.1에서 더한 카드 26장 (r: 0 일반 · 1 희귀 · 2 영웅 · 3 전설 — 귀할수록 덜 나옴)
  { id: 'def', i: '🧱', n: '단단한 몸', max: 5, d: function (l) { return '방어력 +' + 10 * l + '%'; } },
  { id: 'regen', i: '💗', n: '회복력', max: 5, d: function (l) { return '1초마다 체력 ' + (0.4 * l).toFixed(1) + '% 회복'; } },
  { id: 'aspd', i: '🤺', n: '빠른 손', max: 5, r: 1, d: function (l) { return '공격 속도 +' + 6 * l + '%'; } },
  { id: 'pot', i: '🧪', n: '물약 달인', max: 3, d: function (l) { return '물약 회복량 +' + 20 * l + '%'; } },
  { id: 'critd', i: '🔪', n: '강한 급소', max: 4, r: 1, d: function (l) { return '치명타 피해 +' + 25 * l + '%'; } },
  { id: 'boss', i: '👑', n: '거인 사냥꾼', max: 5, r: 1, d: function (l) { return '정예·보스에게 피해 +' + 8 * l + '%'; } },
  { id: 'exec', i: '🪓', n: '마무리', max: 3, r: 1, d: function (l) { return '체력이 30% 아래인 적에게 피해 +' + 15 * l + '%'; } },
  { id: 'first', i: '🥇', n: '선제 공격', max: 3, d: function (l) { return '체력이 가득 찬 적에게 피해 +' + 20 * l + '%'; } },
  { id: 'berserk', i: '😡', n: '분노', max: 3, r: 1, d: function (l) { return '내 체력이 절반 아래면 공격력 +' + 10 * l + '%'; } },
  { id: 'friend', i: '🤝', n: '우정', max: 3, d: function (l) { return '친구가 가까이 있으면 피해 +' + 6 * l + '%'; } },
  { id: 'big', i: '💢', n: '큰 한 방', max: 3, r: 2, d: function (l) { return '다섯 번째 타격마다 피해 +' + 50 * l + '%'; } },
  { id: 'ice', i: '🧊', n: '얼음 손길', max: 4, r: 1, d: function (l) { return '때릴 때 ' + 6 * l + '% 확률로 적이 얼어붙음'; } },
  { id: 'psn', i: '☠️', n: '독 칼날', max: 5, r: 1, d: function (l) { return '때린 적이 3초 동안 독에 걸림 (초당 공격력 ' + 20 * l + '%)'; } },
  { id: 'steal', i: '🧛', n: '생명 흡수', max: 3, r: 2, d: function (l) { return '준 피해의 ' + l + '%만큼 체력 회복'; } },
  { id: 'boom', i: '💣', n: '폭발', max: 5, r: 2, d: function (l) { return '잡은 몬스터가 터져 주변 적에게 공격력 ' + 80 * l + '% 피해'; } },
  { id: 'meteor', i: '☄️', n: '별똥별', max: 5, r: 2, d: function (l) { return '6초마다 가까운 적에게 별똥별 (공격력 ' + 200 * l + '%)'; } },
  { id: 'orb', i: '🔮', n: '수호 구슬', max: 4, r: 3, d: function (l) { return '구슬 ' + l + '개가 내 둘레를 돌며 닿는 적을 때림 (공격력 50%)'; } },
  { id: 'shield', i: '🫧', n: '보호막', max: 3, r: 2, d: function (l) { return (15 - 3 * l) + '초마다 공격 한 번을 막아 줌'; } },
  { id: 'phx', i: '🦅', n: '불사조', max: 3, r: 3, d: function (l) { return '쓰러질 때 체력 절반으로 다시 일어남 (' + [0, 180, 120, 60][l] + '초마다)'; } },
  { id: 'dodge', i: '🍃', n: '회피 본능', max: 4, r: 1, d: function (l) { return 5 * l + '% 확률로 공격을 피함'; } },
  { id: 'luck', i: '🍀', n: '행운', max: 4, d: function (l) { return '장비를 떨어뜨릴 확률 +' + 25 * l + '%'; } },
  { id: 'skill', i: '📖', n: '스킬 강화', max: 5, r: 1, d: function (l) { return '스킬 피해 +' + 6 * l + '%'; } },
  { id: 'ult', i: '🌟', n: '필살기 달인', max: 5, r: 2, need: 'ult', d: function (l) { return '필살기 피해 +' + 8 * l + '%'; } },
  { id: 'storm', i: '🌩️', n: '폭풍', max: 4, r: 2, d: function (l) { return '스킬을 쓸 때마다 번개 ' + l + '줄기가 주변 적에게 떨어짐'; } },
  { id: 'haste', i: '💨', n: '질주', max: 3, d: function (l) { return '몬스터를 잡으면 3초 동안 속도 +' + 10 * l + '%'; } },
  { id: 'eggrun', i: '🥚', n: '알 도둑의 발', max: 3, d: function (l) { return '알을 들고 있을 때 속도 +' + 6 * l + '%'; } }
], PERK = {}, RARE = [{ n: '일반', c: '#9aa3d8', w: 10 }, { n: '희귀', c: '#4fa8ff', w: 6 }, { n: '영웅', c: '#b070ff', w: 4 }, { n: '전설', c: '#f3cf6b', w: 2.5 }]; PERKS.forEach(function (p) { PERK[p.id] = p; });
function pk(id, c) { c = c || C; return (c && c.pk && c.pk[id]) | 0; }
function perkPts(lv) { return Math.min(lv - 1, 29) + Math.floor(Math.max(0, lv - 30) / 5); }
function perkAvail() { if (!C) return 0; var s = 0; for (var k in C.pk) s += C.pk[k]; return Math.max(0, perkPts(C.lv) - s); }
var perkT = 0, perkBusy = false, fireT = 0, petAtkT = 0;
function perkBtn() { var n = perkAvail(), b = $('bPerk'); b.style.display = n && playing ? 'block' : 'none'; b.textContent = '🃏 능력 카드 고르기' + (n > 1 ? ' ×' + n : ''); }
function openPerk() {
  if (!playing || P.dead || !perkAvail()) return;
  var ok = perkOk;
  if (!Array.isArray(C.pc) || C.pc.length < 1 || !C.pc.every(ok)) { // 한 번 나온 3장은 고를 때까지 그대로 (다시 열어도 안 바뀜)
    C.pc = perkDraw();
  }
  if (!C.pc.length) return;
  var h = ''; C.pc.forEach(function (id) { var p = PERK[id], l = pk(id); h += '<button class="card" style="border-color:' + RARE[p.r | 0].c + ((p.r | 0) >= 2 ? ';box-shadow:0 0 16px ' + RARE[p.r | 0].c + '88' : '') + '" data-p="' + id + '"><u style="text-decoration:none;display:block;font-size:12px;color:' + RARE[p.r | 0].c + '">' + RARE[p.r | 0].n + '</u><em>' + p.i + '</em><b>' + p.n + (l ? ' ' + (l + 1) + '단계' : '') + '</b>' + p.d(l + 1) + '<i>' + (l ? '지금 ' + l + '단계 → ' + (l + 1) + '단계' : '새 능력!') + '</i></button>'; });
  $('perkC').innerHTML = h; $('perkS').textContent = '하나 고르기' + (perkAvail() > 1 ? ' · 남은 카드 ' + perkAvail() + '장' : '') + ' · 카드 ' + PERKS.length + '종'; perkReBtn(); paused = true; show('perk');
}
function pickPerk(id) {
  if (!C.pc || C.pc.indexOf(id) < 0 || !perkAvail()) return;
  C.pk[id] = pk(id) + 1; C.pc = null; SFX.lvup(); var r = P.hp / P.st.maxHp; P.st = calcStats(C); P.hp = Math.round(P.st.maxHp * r); hud(); save();
  if (perkAvail()) openPerk(); else { paused = false; show(null); banner(PERK[id].i + ' ' + PERK[id].n + '!'); burst(P.x, 1.5, P.z, 0xb49bff, 40, 8, 1, 0.7, 4); }
  perkBtn();
}
$('perkC').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && b.dataset.p) pickPerk(b.dataset.p); });
$('bPerkX').onclick = function () { paused = false; show(null); perkBtn(); };
$('bPerk').onclick = openPerk;
function perkOk(id) { var p = PERK[id]; return !!p && pk(id) < p.max && (!p.need || (p.need === 'pet' ? !!C.pet : C.lv >= 80)); }
function perkDraw() { // 귀한 카드일수록 덜 나옴
  var pool = PERKS.filter(function (p) { return perkOk(p.id); }), out = [];
  while (out.length < 3 && pool.length) { var tot = 0, i; for (i = 0; i < pool.length; i++) tot += RARE[pool[i].r | 0].w; var x = Math.random() * tot; for (i = 0; i < pool.length - 1; i++) { x -= RARE[pool[i].r | 0].w; if (x <= 0) break; } out.push(pool.splice(i, 1)[0].id); }
  return out;
}
function perkReCost() { return 20 * C.lv; }
function perkReBtn() { var b = $('bPerkR'); if (!b) { b = document.createElement('button'); b.className = 'ghostbtn'; b.id = 'bPerkR'; $('perk').insertBefore(b, $('bPerkX')); b.onclick = function () { var c = perkReCost(); if (C.gold < c) { beep(180, 0.15, 'square', 0.05); return; } C.gold -= c; C.pc = null; beep(700, 0.1, 'triangle', 0.06, 1200); openPerk(); hud(); save(); }; } var c = perkReCost(); b.textContent = '🔄 다시 뽑기 (' + c.toLocaleString() + '🪙)'; b.style.opacity = C.gold >= c ? 1 : 0.45; }
var hitN = 0, hasteT = 0, metT = 3, shT = 0, phxCd = 0, psnT = 0, boomD = 0, gOrbs = [], shMesh = null;
function perkHit(m, dmg) { // 내가 준 피해에 붙는 능력
  if (perkBusy) return dmg;
  var l, mul = 1;
  if ((l = pk('boss')) && (m.boss || m.elite)) mul += 0.08 * l;
  if ((l = pk('exec')) && m.hp < m.d.hp * 0.3) mul += 0.15 * l;
  if ((l = pk('first')) && m.hp >= m.d.hp) mul += 0.2 * l;
  if ((l = pk('berserk')) && P.hp < P.st.maxHp * 0.5) mul += 0.1 * l;
  if ((l = pk('friend')) && partyBonus() > 1) mul += 0.06 * l;
  if ((l = pk('big')) && ++hitN % 5 === 0) { mul += 0.5 * l; floatText(m.x, 3.4 * m.d.size, m.z, '쾅!', 'crit'); }
  dmg *= mul; // 여러 카드의 보너스는 서로 더해짐 (곱해지지 않음)
  if (isReaper(C) && !m.boss && m.hp > 0 && m.hp - dmg > 0 && m.hp - dmg < m.d.hp * 0.1) { dmg = m.hp; floatText(m.x, 3.6 * m.d.size, m.z, '💀 처형!', 'crit'); } // 사신: 거의 쓰러진 적은 바로 처형
  if ((l = pk('ice')) && Math.random() < 0.06 * l) { m.stun = Math.max(m.stun || 0, m.boss ? 0.5 : 1.5); floatText(m.x, 2.8 * m.d.size, m.z, '❄️', 'xp'); }
  if ((l = pk('psn'))) m.psn = { t: 3, d: P.st.atk * 0.2 * l };
  if ((l = pk('steal')) && !P.dead) P.hp = Math.min(P.st.maxHp, P.hp + Math.min(dmg * 0.01 * l, P.st.maxHp * 0.03));
  if (pk('dbl') && Math.random() < 0.12 * pk('dbl')) { dmg *= 2; floatText(m.x, 3 * m.d.size, m.z, '두 번!', 'xp'); }
  if (pk('zap') && Math.random() < 0.22) {
    perkBusy = true; var n = 1 + pk('zap'), px = m.x, pz = m.z;
    for (var i = 0; i < mobs.length && n > 0; i++) { var o = mobs[i]; if (o === m || o.dead || o.flee || Math.hypot(o.x - m.x, o.z - m.z) > 9) continue; bolt(px, pz, o.x, o.z, 0xfff27a); hurtMob(o, dmg * 0.6); px = o.x; pz = o.z; n--; }
    perkBusy = false;
  }
  return dmg;
}
function perkGuard() { // 맞기 직전: 회피 본능 · 보호막
  var l;
  if ((l = pk('dodge')) && Math.random() < 0.05 * l) { floatText(P.x, 3, P.z, '회피!', 'xp'); return true; }
  if (pk('shield') && shT <= 0) { shT = 15 - 3 * pk('shield'); heroDo(P.mesh.userData, 'block', 2, 'angry', 0.6); floatText(P.x, 3, P.z, '🫧 막음!', 'xp'); ringFx(P.x, P.z, 0x9fdcff, 4); beep(900, 0.12, 'sine', 0.06, 500); return true; }
  return false;
}
function perkPhoenix() { // 쓰러지는 순간: 불사조
  var l = pk('phx'); if (!l || phxCd > 0) return false;
  phxCd = [0, 180, 120, 60][l]; P.hp = Math.round(P.st.maxHp * 0.5); P.inv = 2; banner('🦅 불사조! 다시 일어남'); burst(P.x, 1.5, P.z, 0xff9a3a, 60, 10, 1.2, 0.8, 5); ringFx(P.x, P.z, 0xff9a3a, 9); SFX.lvup(); return true;
}
function perkKill(m) { // 몬스터를 잡았을 때: 질주 · 폭발 · (사신) 영혼
  if (P.mesh) setFace(P.mesh.userData, 'happy', 0.7);
  if (isReaper(C)) soulGain(m);
  if (pk('haste')) hasteT = 3;
  var l = pk('boom'); if (!l || boomD >= 3) return;
  boomD++; var was = perkBusy; perkBusy = true; ringFx(m.x, m.z, 0xff7a2a, 9); burst(m.x, 1, m.z, 0xff7a2a, 18, 7, 0.6, 0.6, 2);
  for (var i = 0; i < mobs.length; i++) { var o = mobs[i]; if (o !== m && !o.dead && !o.flee && Math.hypot(o.x - m.x, o.z - m.z) < 5 + o.d.size * 0.5) hurtMob(o, P.st.atk * 0.8 * l); }
  perkBusy = was; boomD--;
}
function perkSkill() { // 스킬을 썼을 때: 폭풍
  var l = pk('storm'); if (!l) return; var near = mobs.filter(function (o) { return !o.dead && !o.flee && Math.hypot(o.x - P.x, o.z - P.z) < 14; }); if (!near.length) return;
  var was = perkBusy; perkBusy = true;
  for (var i = 0; i < l; i++) { var o = near[Math.floor(Math.random() * near.length)]; if (o.dead) continue; bolt(o.x, o.z - 0.01, o.x, o.z, 0xfff27a); burst(o.x, 1.2, o.z, 0xfff27a, 10, 6, 0.4, 0.5, 2); hurtMob(o, P.st.atk * (P.buff ? P.buff.atk : 1)); }
  perkBusy = was;
}
var souls = 0, soulT = 0, reapBoost = 1, SOUL_MAX = 10, soulEl = null, reapTip = false;
function soulHud() {
  if (!soulEl) { soulEl = document.createElement('div'); soulEl.className = 'hud'; soulEl.id = 'soul'; soulEl.style.cssText = 'left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));font-size:17px;color:#d9c8ff;background:rgba(20,10,40,.6);border:1px solid #6a4ad0;border-radius:14px;padding:3px 12px;white-space:nowrap;pointer-events:none'; document.body.appendChild(soulEl); }
  var on = playing && isReaper(C); soulEl.style.display = on ? 'block' : 'none'; if (!on) return;
  soulEl.textContent = '💀 영혼 ' + souls + '/' + SOUL_MAX + (souls >= SOUL_MAX ? ' · 사신의 낫 2배 준비!' : souls ? ' · 공격력 +' + souls * 2 + '%' : ''); soulEl.style.borderColor = souls >= SOUL_MAX ? '#f3cf6b' : '#6a4ad0';
}
function soulGain(m) { souls = Math.min(SOUL_MAX, souls + (m.boss ? SOUL_MAX : m.elite ? 3 : 1)); soulT = 20; burst(m.x, 1.2, m.z, 0xb49bff, 10, 3, 0.8, 0.6, 4); if (souls === SOUL_MAX) beep(520, 0.3, 'sine', 0.07, 1040); soulHud(); }
function soulStep(dt) {
  if (!isReaper(C)) { if (souls || (soulEl && soulEl.style.display !== 'none')) { souls = 0; soulHud(); } return; }
  if (!reapTip) { reapTip = true; soulHud(); msg('💀 사신\n낫으로 넓게 벰 · 거의 쓰러진 적은 처형\n영혼 10개를 모으면 「사신의 낫」이 2배', 5); }
  if (souls > 0) { soulT -= dt; if (soulT <= 0) { souls--; soulT = 4; soulHud(); } } // 20초 동안 아무것도 못 잡으면 영혼이 하나씩 흩어짐
}
function perkStep2(dt) {
  soulStep(dt);
  var l, i, m, was;
  if (hasteT > 0) hasteT -= dt; if (shT > 0) shT -= dt; if (phxCd > 0) phxCd -= dt;
  if (P.dead) return;
  if ((l = pk('regen')) && P.hp < P.st.maxHp) P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp * 0.004 * l * dt);
  psnT -= dt; if (psnT <= 0) { psnT = 0.5; was = perkBusy; perkBusy = true; for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (m.psn && !m.dead) { m.psn.t -= 0.5; hurtMob(m, m.psn.d * 0.5); if (m.psn.t <= 0) m.psn = null; } else if (m.psn) m.psn = null; } perkBusy = was; }
  if ((l = pk('meteor'))) { metT -= dt; if (metT <= 0) { var best = null, bd = 15; for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (m.dead || m.flee) continue; var d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; best = m; } }
    if (!best) metT = 0.6; else { metT = 6; var mx = best.x, mz = best.z; ringFx(mx, mz, 0xffb04a, 8); burst(mx, 1.5, mz, 0xffb04a, 36, 9, 0.9, 0.7, 4); shake = Math.max(shake, 0.2); beep(120, 0.3, 'sawtooth', 0.07, 50); was = perkBusy; perkBusy = true; for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (!m.dead && !m.flee && Math.hypot(m.x - mx, m.z - mz) < 4 + m.d.size * 0.5) hurtMob(m, P.st.atk * 2 * l); } perkBusy = was; } } }
  // 🔮 수호 구슬
  l = pk('orb'); while (gOrbs.length < l) { var om = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), new T.MeshBasicMaterial({ color: 0x8f7bff })); glow(om, 0xb49bff, 1.8, 0); scene.add(om); gOrbs.push(om); }
  for (i = 0; i < gOrbs.length; i++) { var on = i < l && playing; gOrbs[i].visible = on; if (!on) continue; var a = tNow * 2.2 + i * 6.283 / l, ox = P.x + Math.cos(a) * 3.1, oz = P.z + Math.sin(a) * 3.1; gOrbs[i].position.set(ox, 1.3 + Math.sin(tNow * 3 + i) * 0.2, oz);
    for (var j = 0; j < mobs.length; j++) { m = mobs[j]; if (m.dead || m.flee || m.orbT > tNow) continue; if (Math.hypot(m.x - ox, m.z - oz) < 0.9 + m.d.size * 0.6) { m.orbT = tNow + 0.7; was = perkBusy; perkBusy = true; hurtMob(m, P.st.atk * 0.5); perkBusy = was; } } }
  // 🫧 보호막이 준비되면 몸 둘레에 보임
  if (pk('shield')) { if (!shMesh) { shMesh = new T.Mesh(new T.SphereGeometry(1.5, 16, 12), new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.16, depthWrite: false })); scene.add(shMesh); } shMesh.visible = shT <= 0 && playing; shMesh.position.set(P.x, 1.2, P.z); } else if (shMesh) shMesh.visible = false;
}
function perkStep(dt) {
  perkStep2(dt);
  if (perkT > 0) { perkT -= dt; if (perkT <= 0 && !P.dead) { if ($('story').classList.contains('on')) perkT = 0.5; else openPerk(); } }
  if (P.dead) return;
  if (pk('fire')) { fireT -= dt; if (fireT <= 0) { fireT = 2; var hit = 0; perkBusy = true; for (var i = 0; i < mobs.length; i++) { var m = mobs[i]; if (!m.dead && !m.flee && Math.hypot(m.x - P.x, m.z - P.z) < 4.6 + m.d.size * 0.5) { hurtMob(m, P.st.atk * 0.3 * pk('fire')); hit++; } } perkBusy = false; if (hit) { ringFx(P.x, P.z, 0xff7a2a, 7.5); burst(P.x, 0.6, P.z, 0xff7a2a, 14, 6, 0.5, 0.6, 1); } } }
  if (pk('pet') && petMesh) { petAtkT -= dt; if (petAtkT <= 0) { petAtkT = 3; var best = null, bd = 12; for (var j = 0; j < mobs.length; j++) { var o = mobs[j]; if (o.dead || o.flee) continue; var d = Math.hypot(o.x - pet.x, o.z - pet.z); if (d < bd) { bd = d; best = o; } } if (best) { bolt(pet.x, pet.z, best.x, best.z, 0x7fe0ff); perkBusy = true; hurtMob(best, P.st.atk * 0.6 * pk('pet')); perkBusy = false; } else petAtkT = 0.5; } }
}
// 펫 보너스 (별이 많을수록 20%씩 더 좋아짐)
function petB(c, t) { var p = c && PETS[c.pet]; if (!p || !p.b || !p.b[t]) return 0; return p.b[t] * (1 + 0.2 * (Math.max(1, Math.min(5, (c.ps && c.ps[c.pet]) | 0)) - 1)); }
function petStars(k) { return Math.max(1, Math.min(5, (C.ps && C.ps[k]) | 0)); }

// ── ➤ 길잡이 화살표: 지금 임무를 하려면 어디로 가야 하는지 발밑에서 가리킴
var guide = new T.Mesh(new T.ConeGeometry(0.55, 1.5, 3), new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.92 })), GT = null, guideT = 0;
guide.rotation.order = 'YXZ'; guide.visible = false; scene.add(guide); glow(guide, 0xffe14a, 2.2, 0).material.opacity = 0.32;
function guideFind() {
  if (!C || P.dead) return null;
  if (EGG.carry) return { x: 0, z: 0, t: REG === 0 ? '마을 안으로!' : '차원문으로!' };
  if (WB.m && !WB.m.dead && WB.go && REG === 0) return { x: WB.m.x, z: WB.m.z, t: '🐲 침공한 용' };
  if (REG === CAMP) return campGuide();
  var q = QUESTS[C.q]; if (!q) return null;
  var reg = q.reg != null ? q.reg : 0, i, m, best = null, bd = 1e9, d;
  if (q.t === 'lv' || q.t === 'elite') reg = C.q < 4 ? 0 : REG;
  if (reg !== REG) return REG === 0 ? { x: GATE.x, z: GATE.z, t: '차원문 → ' + REGIONS[reg].name } : { x: 0, z: 0, t: '차원문으로 돌아가기' };
  for (i = 0; i < mobs.length; i++) {
    m = mobs[i]; if (m.dead || m.flee) continue;
    if (q.t === 'boss') { if (!m.boss) continue; } else if (m.boss) continue;
    if (q.t === 'elite' && !m.elite) continue;
    d = Math.hypot(m.x - P.x, m.z - P.z);
    if (q.t === 'lv') { if (m.d.lv > C.lv + 1 && m.d.lv > 1) continue; d -= m.d.lv * 1000; } // 레벨 올리기: 내 레벨에 맞는 가장 센 몬스터 쪽으로
    else if (q.t === 'kill' && REG === 0 && m.d.lv > C.lv + 3) continue;
    if (d < bd) { bd = d; best = m; }
  }
  return best ? { x: best.x, z: best.z, t: q.t === 'boss' ? '보스' : best.d.name.replace('★ 정예 ', '★') } : null;
}
function guideStep(dt) {
  guideT -= dt; if (guideT <= 0) { guideT = 0.35; GT = guideFind(); var dd = GT ? Math.hypot(GT.x - P.x, GT.z - P.z) : 0; $('quest').textContent = '📜 ' + questText() + (GT && dd > 7 ? '  ➤ ' + Math.round(dd) + '걸음' : ''); }
  if (!GT) { guide.visible = false; return; }
  var dx = GT.x - P.x, dz = GT.z - P.z, d = Math.hypot(dx, dz); guide.visible = d > 7;
  if (guide.visible) { var k = 2.6 + Math.sin(tNow * 6) * 0.35; guide.position.set(P.x + dx / d * k, 0.5, P.z + dz / d * k); guide.rotation.set(Math.PI / 2, Math.atan2(dx, dz), 0); }
}

// ── 처음 하는 사람에게 한 줄씩 알려 주기 (하면 다음으로 넘어감)
var TUT = ['👈 화면 왼쪽을 밀어서 노란 화살표(➤)를 따라가기', '⚔️ 큰 버튼을 눌러 슬라임 공격!', '🟣 보라색 스킬 버튼을 눌러 보기', '🔴 빨간 표시가 보이면 🌀로 굴러서 피하기'], tutX = 0, tutZ = 0;
function tutShow() { var e = $('tip'), n = C ? C.tut | 0 : 9; if (!playing || n >= TUT.length) { e.style.display = 'none'; return; } e.textContent = TUT[n]; e.style.display = 'block'; }
function tutDone(n) { if (C && (C.tut | 0) === n) { C.tut = n + 1; beep(880, 0.12, 'triangle', 0.07); tutShow(); } }
function tutStep() { if (!C || (C.tut | 0) >= TUT.length) return; if ((C.tut | 0) === 0 && Math.hypot(P.x - tutX, P.z - tutZ) > 14) tutDone(0); }

// ── 몬스터마다 다른 공격 (모두 미리 빨간 표시가 보임 → 피할 수 있음)
// 슬라임: 뛰어올라 덮치기 · 늑대: 달려들기 · 도깨비/사람형: 돌 던지기 · 골렘: 땅 내려치기 · 정령/박쥐: 순간이동 뒤 빛 구슬
var teles = [];
function tele(mesh, t) { scene.add(mesh); teles.push({ mesh: mesh, t: t, t0: t }); return mesh; }
function teleCircle(x, z, r, t) { var c = new T.Mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false })); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.1, z); return tele(c, t); }
function teleLane(x, z, a, L, w, t) { var p = new T.Mesh(new T.PlaneGeometry(w, L), new T.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.rotation.z = -a; p.position.set(x + Math.sin(a) * L / 2, 0.1, z + Math.cos(a) * L / 2); return tele(p, t); }
function teleStep(dt) { for (var i = teles.length - 1; i >= 0; i--) { var o = teles[i]; o.t -= dt; o.mesh.material.opacity = 0.25 + 0.35 * (1 - Math.max(0, o.t) / o.t0); if (o.t <= 0) { scene.remove(o.mesh); teles.splice(i, 1); } } }
function teleClear() { teles.forEach(function (o) { scene.remove(o.mesh); }); teles.length = 0; }
function shootAt(m, x, z, col, sp, mult, rock) {
  var a = Math.atan2(P.x - x, P.z - z), s = new T.Mesh(rock ? new T.DodecahedronGeometry(0.4, 0) : new T.SphereGeometry(0.38, 8, 6), rock ? mat(0x8a8a96) : new T.MeshBasicMaterial({ color: col }));
  if (!rock) glow(s, col, 2.2); s.position.set(x, 1.3, z); scene.add(s);
  bullets.push({ mesh: s, x: x, z: z, dx: Math.sin(a), dz: Math.cos(a), t: 2.2, m: m, sp: sp, mult: mult });
}
function mobActEnd(m) { m.act = null; m.jy = 0; }
function mobSpecial(m, d, dt) {
  var a = m.act, k = m.kind;
  if (!a) {
    if (m.spT == null) m.spT = rnd(1.5, 5);
    m.spT -= dt; if (m.spT > 0 || P.dead) return false;
    var cd = m.elite ? rnd(3.2, 4.6) : rnd(5, 8);
    if (k === 'slime' && d > 3 && d < 9) { m.act = { k: 'leap', t: 0.55, tx: P.x, tz: P.z }; teleCircle(P.x, P.z, 2.1, 1.05); }
    else if (k === 'wolf' && d > 5 && d < 12) { m.act = { k: 'pounce', t: 0.6, a: Math.atan2(P.x - m.x, P.z - m.z), left: 11 }; teleLane(m.x, m.z, m.act.a, 11, 2.4, 0.6); }
    else if (k === 'goblin' && d > 5 && d < 13) { m.act = { k: 'throw', t: 0.45 }; mobAct(m); }
    else if (k === 'golem' && d < 5.5) { m.act = { k: 'slam', t: 1.0 }; teleCircle(m.x, m.z, 4.2, 1.0); mobAct(m); }
    else if (k === 'wisp' && d < 14) { m.act = { k: 'blink', t: 0.3 }; burst(m.x, 1.4, m.z, 0xb49bff, 14, 5, 0.5, 0.6); }
    else { m.spT = 0.6; return false; }
    m.spT = cd; return true;
  }
  a.t -= dt;
  if (a.k === 'leap') {
    if (a.t > 0) return true; // 움츠림
    if (!a.go) { a.go = 1; a.sx = m.x; a.sz = m.z; a.p = 0; }
    a.p = Math.min(1, a.p + dt / 0.5); m.x = a.sx + (a.tx - a.sx) * a.p; m.z = a.sz + (a.tz - a.sz) * a.p; m.jy = Math.sin(a.p * Math.PI) * 2.6;
    if (a.p >= 1) { ringFx(m.x, m.z, 0xff2a3a, 3); if (!P.dead && Math.hypot(P.x - m.x, P.z - m.z) < 2.1 + m.d.size * 0.3) hurtPlayer(m, 1.1); mobActEnd(m); }
  } else if (a.k === 'pounce') {
    m.rot = a.a; if (a.t > 0) return true;
    var mv = Math.min(a.left, 22 * dt); m.x += Math.sin(a.a) * mv; m.z += Math.cos(a.a) * mv; a.left -= mv;
    if (!a.hit && !P.dead && Math.hypot(P.x - m.x, P.z - m.z) < 1.5 + m.d.size * 0.5) { a.hit = 1; hurtPlayer(m, 1.2); }
    if (a.left <= 0) mobActEnd(m);
  } else if (a.k === 'throw') { if (a.t <= 0) { shootAt(m, m.x, m.z, 0, 12, 0.9, true); mobActEnd(m); } }
  else if (a.k === 'slam') { if (a.t <= 0) { ringFx(m.x, m.z, 0xff2a3a, 6); shake = Math.max(shake, 0.2); beep(90, 0.25, 'sawtooth', 0.08, 40); if (!P.dead && Math.hypot(P.x - m.x, P.z - m.z) < 4.2) hurtPlayer(m, 1.5); mobActEnd(m); } }
  else if (a.k === 'blink') { if (a.t <= 0) { var an = Math.random() * 6.283, r = rnd(5, 7), nx = P.x + Math.cos(an) * r, nz = P.z + Math.sin(an) * r, rr = Math.hypot(nx, nz); if (rr > SAFE + 3 && rr < curR - 3) { m.x = nx; m.z = nz; burst(m.x, 1.4, m.z, 0xb49bff, 14, 5, 0.5, 0.6); } shootAt(m, m.x, m.z, m.d.color != null ? m.d.color : 0x9fdcff, 8.5, 0.9); mobActEnd(m); } }
  var rr2 = Math.hypot(m.x, m.z); if (rr2 < SAFE + 2 && rr2 > 0.01) { m.x *= (SAFE + 2) / rr2; m.z *= (SAFE + 2) / rr2; }
  return true;
}

// ── 🥚 알 훔치기: 둥지에서 알을 들고 안전한 곳(마을·차원문)까지 달아나면 알에서 펫이 나옴. 어미 용이 불을 뿜으며 쫓아옴!
var EGG = { nest: null, carry: false, cd: 0, mom: null, egg: null, home: null, held: null, awake: false, fireT: 0, said: false };
var EGG_POOL = [['bat', 'crab', 'imp', 'wolf'], ['tree', 'yeti', 'skel', 'cyc'], ['demon']];
function eggMesh(s) { var e = new T.Mesh(new T.SphereGeometry(0.55 * s, 12, 10), new T.MeshLambertMaterial({ color: 0xfff1c8, emissive: 0x5a4a1a })); e.scale.y = 1.3; for (var i = 0; i < 5; i++) { var d = new T.Mesh(new T.SphereGeometry(0.12 * s, 6, 5), new T.MeshBasicMaterial({ color: 0xe0703a })); d.position.set(Math.cos(i * 1.3) * 0.45 * s, (i - 2) * 0.18 * s, Math.sin(i * 1.3) * 0.45 * s); e.add(d); } return e; }
function eggSetup() {
  if (EGG.home) { scene.remove(EGG.home); EGG.home = null; } if (EGG.mom) { scene.remove(EGG.mom); EGG.mom = null; } if (EGG.held) EGG.held.visible = false;
  EGG.nest = null; EGG.carry = false; EGG.awake = false; EGG.cd = 0;
  var R = REGIONS[REG]; if (R.trial) return;
  var rg = rngOf(4242 + REG), a = 0.5 + rg() * 2.1, r = REG === 0 ? 62 : 64 + rg() * 10, x = Math.cos(a) * r, z = Math.abs(Math.sin(a)) * r;
  var g = new T.Group(); for (var i = 0; i < 8; i++) { var rk = new T.Mesh(new T.DodecahedronGeometry(0.75, 0), mat(0x6b5a48)); rk.position.set(Math.cos(i * 0.785) * 2, 0.4, Math.sin(i * 0.785) * 2); rk.castShadow = true; g.add(rk); }
  var straw = new T.Mesh(new T.CylinderGeometry(1.7, 1.9, 0.3, 14), mat(0xc9a44a)); straw.position.y = 0.15; g.add(straw);
  EGG.egg = eggMesh(1); EGG.egg.position.y = 0.95; g.add(EGG.egg); glow(EGG.egg, 0xffe9a8, 3.2, 0);
  var sg = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(256, 64, function (c) { c.font = '36px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.85)'; c.fillStyle = '#ffe9a8'; c.strokeText('🥚 용의 둥지', 128, 46); c.fillText('🥚 용의 둥지', 128, 46); }), depthTest: false, transparent: true })); sg.scale.set(4.4, 1.1, 1); sg.position.y = 4.2; g.add(sg);
  g.position.set(x, 0, z); scene.add(g); EGG.home = g; EGG.nest = { x: x, z: z };
  var lv = REG === 0 ? 6 : Math.round((R.lv[0] + R.lv[1]) / 2);
  EGG.mom = buildMob('wolf', 0xd04a3a, 'dragon'); EGG.mom.scale.setScalar(1.5); EGG.momS = { x: x + 3.2, z: z + 1.5, dead: 0, d: { atk: Math.round(4 + 1.9 * lv), size: 1.5, name: '어미 용' } };
  EGG.mom.position.set(EGG.momS.x, 0, EGG.momS.z); scene.add(EGG.mom);
  if (!EGG.held) { EGG.held = eggMesh(0.8); scene.add(EGG.held); } EGG.held.visible = false;
}
function eggDrop(why) { EGG.carry = false; EGG.held.visible = false; EGG.cd = 8; EGG.awake = false; if (why) msg(why, 2.5); }
function eggHatch() {
  var r = Math.random(), tier = r < 0.05 ? 2 : r < 0.32 ? 1 : 0, pool = EGG_POOL[tier], k = pool[Math.floor(Math.random() * pool.length)], p = PETS[k], gold = 40 * C.lv, t;
  C.st.eg++; C.gold += gold; gemGain(1);
  if (C.pets.indexOf(k) < 0) { C.pets.push(k); C.ps[k] = 1; if (!C.pet) C.pet = k; t = '🐣 알에서 새 펫 「' + p.n + '」이(가) 나왔음!\n' + p.d + ' · 🎒 수첩에서 데려가기'; }
  else if (petStars(k) < 5) { C.ps[k] = petStars(k) + 1; t = '🐣 「' + p.n + '」 별이 올랐음! ' + '★★★★★'.slice(0, C.ps[k]) + '\n능력이 더 좋아짐'; }
  else { C.gold += gold * 4; t = '🐣 「' + p.n + '」은(는) 이미 ★★★★★ → 골드를 더 받음'; }
  banner(['🥚 알 훔치기 성공!', '💎 희귀한 알!', '🌟 영웅의 알!!'][tier]); msg(t + '\n+' + gold.toLocaleString() + '🪙', 5); SFX.lvup(); burst(P.x, 1.5, P.z, 0xffe9a8, 70, 10, 1.2, 0.8, 5); shake = 0.3;
  setPet(); P.st = calcStats(C); hud(); save(); perkBtn();
}
function eggStep(dt) {
  if (!EGG.nest || !EGG.mom) return;
  var n = EGG.nest, S = EGG.momS, u = EGG.mom.userData, dn = Math.hypot(P.x - n.x, P.z - n.z), spd = 0;
  if (EGG.cd > 0) EGG.cd -= dt; EGG.egg.visible = !EGG.carry && EGG.cd <= 0; EGG.egg.rotation.y += dt;
  if (!EGG.said && dn < 30 && EGG.egg.visible) { EGG.said = true; msg('🥚 용의 둥지!\n알을 훔쳐서 ' + (REG === 0 ? '마을' : '차원문') + '까지 달아나기 (어미 용 조심)', 4); }
  if (!EGG.carry && EGG.egg.visible && dn < 2.6 && !P.dead) {
    heroDo(P.mesh.userData, 'pick', 2, 'wow', 1.2); EGG.carry = true; EGG.awake = true; EGG.wake = 1.4; EGG.fireT = 3; P.riding = false; EGG.held.visible = true;
    banner('🥚 알을 훔쳤다! 달려!'); msg('어미 용이 쫓아옴! ' + (REG === 0 ? '마을 안' : '차원문') + '까지 달아나기', 3); beep(200, 0.5, 'sawtooth', 0.1, 600); shake = 0.3; guideT = 0;
  }
  if (EGG.carry) {
    EGG.held.position.set(P.x, 3.7 + Math.sin(tNow * 9) * 0.12, P.z); EGG.held.rotation.y += dt * 3; P.riding = false;
    if (P.dead) eggDrop('💫 알을 떨어뜨렸음… 알은 둥지로 돌아감');
    else if (Math.hypot(P.x, P.z) < SAFE) { EGG.carry = false; EGG.held.visible = false; EGG.cd = 75; EGG.awake = false; eggHatch(); }
  }
  var tx = EGG.awake ? P.x : n.x + 3.2, tz = EGG.awake ? P.z : n.z + 1.5, dx = tx - S.x, dz = tz - S.z, d = Math.hypot(dx, dz);
  if (EGG.awake) {
    if (EGG.wake > 0) { EGG.wake -= dt; spd = 0; } else spd = REG ? 5.6 : 5.3; // 처음 1.4초는 깨어나는 중 (달아날 틈)
    if (spd && d > 1.6) { S.x += dx / d * spd * dt; S.z += dz / d * spd * dt; }
    var rr = Math.hypot(S.x, S.z); if (rr < SAFE + 2) { S.x *= (SAFE + 2) / rr; S.z *= (SAFE + 2) / rr; }
    EGG.fireT -= dt; if (EGG.fireT <= 0 && d < 26 && d > 3) { EGG.fireT = 2.3; shootAt(S, S.x, S.z, 0xff7a2a, 12.5, 1.1); beep(160, 0.25, 'sawtooth', 0.06, 80); }
    if (d < 2.3 && EGG.carry && !(EGG.wake > 0) && !(P.inv > 0)) { hurtPlayer(S, 1.6); eggDrop('🔥 어미 용에게 잡혔음! 알은 둥지로 돌아감'); }
  } else if (d > 0.5) { spd = 7; S.x += dx / d * Math.min(d, spd * dt); S.z += dz / d * Math.min(d, spd * dt); }
  EGG.mom.position.set(S.x, 0, S.z); if (d > 0.5) EGG.mom.rotation.y = Math.atan2(dx, dz);
  EGG.mom.visible = Math.hypot(S.x - P.x, S.z - P.z) < 90;
  if (u.glb) { if (u.float) u.body.position.y = Math.sin(tNow * 3) * 0.25; simpleAnim(u, 0, dt, !EGG.mom.visible); }
  else if (u.legs) { var sw = spd ? Math.sin(tNow * 14) * 0.7 : 0; u.legs[0].rotation.x = sw; u.legs[3].rotation.x = sw; u.legs[1].rotation.x = -sw; u.legs[2].rotation.x = -sw; }
}

// ── 🏁 3분 사냥 대결: 형제끼리(또는 혼자 기록 도전) 3분 동안 누가 더 많이 잡나. 서로 때리는 건 없음(기획서: PVP 안 만듦)
var CT = { end: 0, score: 0, host: '' }, CT_LEN = 180000;
function ctOn() { return CT.end > Date.now(); }
function ctStart() { if (!playing || ctOn()) return; CT.end = Date.now() + CT_LEN; CT.score = 0; CT.host = ''; banner('🏁 사냥 대결 시작!'); msg('3분 동안 몬스터를 많이 잡기\n★ 정예 3점 · 👑 보스 10점', 3); SFX.lvup(); ctHud(); }
function ctSeen(o) { // 친구가 대결을 시작했으면 나도 같이 시작
  if (!playing || o.ce <= Date.now() + 2000 || o.ce > Date.now() + CT_LEN + 5000 || CT.end === o.ce) return;
  if (ctOn() && CT.end <= o.ce) return; // 이미 하는 중이면 먼저 시작한 쪽을 따름
  CT.end = o.ce; CT.score = 0; banner('🏁 ' + shortName(o.name || '친구') + '의 사냥 대결!'); msg('3분 동안 누가 더 많이 잡나!', 3); SFX.lvup(); ctHud();
}
function ctList() { var l = [{ n: shortName(C.name || '나', 8), s: CT.score, me: 1 }]; for (var k in PEERS) { var o = PEERS[k]; if (o.ce === CT.end) l.push({ n: shortName(o.name || '친구', 8), s: o.cs | 0 }); } return l.sort(function (a, b) { return b.s - a.s; }); }
var ctT = 0;
function ctHud() {
  var e = $('ct'); if (!playing) { e.style.display = 'none'; return; } e.style.display = 'block';
  if (!ctOn()) { e.textContent = '🏁 3분 사냥 대결' + (C.st.cr ? ' (최고 ' + C.st.cr + '점)' : ''); return; }
  var s = Math.ceil((CT.end - Date.now()) / 1000); e.textContent = '🏁 ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' · ' + ctList().map(function (p) { return p.n + ' ' + p.s; }).join(' · ');
}
function ctStep(dt) {
  ctT -= dt; if (ctT > 0) return; ctT = 0.5;
  if (CT.end && !ctOn()) { // 끝!
    var l = ctList(), solo = l.length < 2, win = l[0].me, g = C.lv * (solo ? 20 : win ? 80 : 30), rec = CT.score > C.st.cr; if (rec) C.st.cr = CT.score; if (win && !solo) C.st.cw++;
    C.gold += g; banner(solo ? (rec ? '🏁 새 기록! ' + CT.score + '점' : '🏁 ' + CT.score + '점') : win ? '🏆 사냥 대결 우승!' : '🏁 대결 끝!');
    msg((solo ? '' : l.map(function (p, i) { return (i + 1) + '등 ' + p.n + ' ' + p.s + '점'; }).join(' · ') + '\n') + '+' + g.toLocaleString() + '🪙', 5); SFX.lvup(); CT.end = 0; CT.done = Date.now(); hud(); save();
  }
  ctHud();
}
$('ct').onclick = function () { if (!ctOn() && !(CT.done && Date.now() - CT.done < 4000)) ctStart(); };

function v9Step(dt) { perkStep(dt); guideStep(dt); tutStep(); teleStep(dt); eggStep(dt); ctStep(dt); }
function v9Region() { teleClear(); eggSetup(); GT = null; guideT = 0; mobs.forEach(function (m) { m.act = null; }); }
function v9Enter() { perkBtn(); tutX = P.x; tutZ = P.z; tutShow(); ctHud(); perkT = 0; if (!EGG.nest) eggSetup(); }

// ───────── v1.0 (1): 배경을 진짜 모델로 — 집·나무·바위·산·소품 (KayKit Medieval Hexagon Pack, CC0) ─────────
// 모델 파일 하나(models/env.glb, 그림 한 장)를 받으면 블록으로 만든 집·나무·바위를 숨기고 그 자리에 모델을 세움. 못 받으면 예전 모습 그대로.
var ENV = null, envMats = {};
function envMat(tint) {
  var k = tint == null ? 'n' : tint; if (envMats[k]) return envMats[k];
  var m = ENV.mat.clone(); if (tint != null) { var c = new T.Color(tint), mx = Math.max(c.r, c.g, c.b, 0.01); c.multiplyScalar(1 / mx); m.color.set(0xffffff).lerp(c, 0.55); }
  return (envMats[k] = m);
}
var treeMats = {};
function treeMat(tint) { var k = tint == null ? 'n' : tint; if (treeMats[k]) return treeMats[k]; var m = envMat(tint).clone(); m.onBeforeCompile = swayShader; return (treeMats[k] = m); }
function envMesh(name, s, tint) { var m = new T.Mesh(ENV.geo[name], envMat(tint)); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true; return m; }
function envLoad() {
  if (!MDL_OK) return;
  new T.GLTFLoader().load('models/env.glb?v=' + (window.LFV || ''), function (g) {
    try {
      g.scene.updateMatrixWorld(true); var geo = {}, mat0 = null;
      g.scene.children.forEach(function (n) { var parts = []; n.traverse(function (o) { if (o.isMesh) { var q = o.geometry.clone(); q.applyMatrix4(o.matrixWorld); parts.push(q); if (!mat0) mat0 = o.material; } }); if (!parts.length) return; var one = parts[0]; if (parts.length > 1 && T.BufferGeometryUtils) { one = T.BufferGeometryUtils.mergeBufferGeometries(parts.map(function (q) { var z = q.index ? q.toNonIndexed() : q; Object.keys(z.attributes).forEach(function (k) { if (k !== 'position' && k !== 'normal' && k !== 'uv') z.deleteAttribute(k); }); return z; }), false) || parts[0]; } one.computeBoundingBox(); geo[n.name] = one; });
      var lm = new T.MeshLambertMaterial({ map: mat0.map }); ENV = { geo: geo, mat: lm }; envApply(); envVillage(); landmarksTry();
    } catch (e) { ENV = null; if (window.console) console.warn('env', e); }
  }, undefined, function () {});
}
// ───────── v2.3: 🌳 자연 모델 묶음 — 잎이 달린 진짜 나무·덤불·바위·고사리·꽃·버섯 (Quaternius Stylized Nature MegaKit, CC0) ─────────
var NAT = null, NAT_ST = 0, natMats = {}, natDeps = {}; // NAT_ST: 0 받는 중 · 1 받음 · 2 못 받음(예전 나무 그대로)
function natLoad() {
  function done(ok) { if (NAT_ST !== 0) return; NAT_ST = ok ? 1 : 2; try { envApply(); landmarksTry(); } catch (e) { if (window.console) console.warn('nat', e); } }
  if (!MDL_OK || !T.GLTFLoader || opt.gfx === 'low') { NAT_ST = 2; return; } // 「가볍게」로 시작하면 예전 가벼운 나무 그대로 (받지도 않음)
  setTimeout(function () { done(false); }, 12000); // 12초 안에 못 받으면 예전 나무로
  new T.GLTFLoader().load('models/envn.glb?v=' + (window.LFV || ''), function (g) {
    if (NAT_ST !== 0) return;
    try {
      g.scene.updateMatrixWorld(true); var M = {}, mats = {};
      g.scene.children.forEach(function (n) {
        var parts = [], bb = new T.Box3();
        n.traverse(function (o) { if (!o.isMesh) return; var q = plainGeo(o.geometry); q.applyMatrix4(o.matrixWorld); q.computeBoundingBox(); bb.union(q.boundingBox); var mk = o.material.name || 'm'; if (!mats[mk]) mats[mk] = { map: o.material.map, leaf: /^Lea|^Flow/.test(mk) }; parts.push({ geo: q, mk: mk }); });
        if (parts.length) M[n.name] = { parts: parts, h: bb.max.y - bb.min.y, w: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), y0: bb.min.y };
      });
      NAT = { m: M, mats: mats }; done(!!(M.tC4 && M.tP5 && M.rk1));
    } catch (e) { if (window.console) console.warn('nat', e); done(false); }
  }, undefined, function () { done(false); });
}
function natFade(sh) { // 카메라 바로 앞을 가리는 나무는 점점이 비쳐 보이게 (영웅이 잎에 가려지지 않게)
  terrUni(sh);
  sh.vertexShader = 'varying float vCamD;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvCamD = -mvPosition.z;');
  sh.fragmentShader = 'varying float vCamD;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n\tif ( vCamD < 10.0 ) { float ft = ( vCamD - 4.0 ) / 6.0; vec2 ff = floor( gl_FragCoord.xy ); if ( fract( sin( dot( ff, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) > ft ) discard; }');
}
function natSway(sh) { natFade(sh); sh.uniforms.uT = grassU.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ float ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23; float k = max( 0.0, transformed.y - 0.4 ); transformed.x += sin( uT * 1.3 + ph + transformed.y * 0.5 ) * 0.016 * k; transformed.z += cos( uT * 1.05 + ph * 1.3 + transformed.x * 0.4 ) * 0.012 * k; }\n#endif'); }
function natMat(mk, tint) {
  var d = NAT.mats[mk], k = mk + '|' + (tint == null || !d.leaf || mk.indexOf('Flow') === 0 ? '' : tint); if (natMats[k]) return natMats[k];
  var m = new T.MeshLambertMaterial({ map: d.map, alphaTest: d.leaf ? 0.45 : 0, side: d.leaf ? T.DoubleSide : T.FrontSide });
  if (k.charAt(k.length - 1) !== '|') { var c = new T.Color(tint), mx = Math.max(c.r, c.g, c.b, 0.01); m.color.set(0xffffff).lerp(c.multiplyScalar(1 / mx), 0.6); }
  m.onBeforeCompile = d.leaf ? natSway : natFade;
  return (natMats[k] = m);
}
function natDepth(mk) { return natDeps[mk] || (natDeps[mk] = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: NAT.mats[mk].map, alphaTest: 0.45 })); }
// 모델을 여러 개 한꺼번에 놓음. 구역(나무 64칸·작은 풀 48칸)으로 나눠서 화면 밖·먼 구역은 그리지 않음 (나무가 전보다 세밀해서 꼭 필요)
var NATM = [], natT = 0;
function natBuild(items) {
  var G = {}, d = new T.Object3D();
  items.forEach(function (q) { if (!NAT.m[q.n]) return; var cs = q.sh ? 96 : 64, cx = Math.round(q.x / cs), cz = Math.round(q.z / cs), k = (q.p ? q.p.uuid : 'r0') + '|' + q.n + '|' + (q.tint == null ? '' : q.tint) + '|' + (q.sh ? 1 : 0) + '|' + cx + ',' + cz; (G[k] = G[k] || { n: q.n, p: q.p, tint: q.tint, sh: q.sh, cs: cs, cx: cx * cs, cz: cz * cs, items: [] }).items.push(q); });
  Object.keys(G).forEach(function (k) {
    var g = G[k], md = NAT.m[g.n];
    md.parts.forEach(function (pt) {
      var geo = new T.BufferGeometry(), at = pt.geo.attributes; Object.keys(at).forEach(function (a) { geo.setAttribute(a, at[a]); }); if (pt.geo.index) geo.setIndex(pt.geo.index);
      geo.boundingSphere = new T.Sphere(new T.Vector3(g.cx, 5, g.cz), g.cs * 0.75 + 16);
      var im = new T.InstancedMesh(geo, natMat(pt.mk, g.tint), g.items.length);
      g.items.forEach(function (q, i) { d.position.set(q.x, q.y || 0, q.z); d.rotation.set(0, q.ry || 0, 0); d.scale.set(q.s, q.sy || q.s, q.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
      im.castShadow = !!g.sh; im.receiveShadow = true; if (g.sh && NAT.mats[pt.mk].leaf) im.customDepthMaterial = natDepth(pt.mk); im.instanceMatrix.needsUpdate = true;
      var holder = new T.Group(); holder.add(im); im.userData.natc = 1; NATM.push({ h: holder, im: im, sh: !!g.sh, x: g.cx, z: g.cz, far: g.sh ? 190 : 84 }); // 겉 묶음(holder)의 보임으로 거리 조절 (마을 묶음의 보임 조절과 안 겹치게)
      if (g.p) g.p.add(holder); else { scene.add(holder); r0Objs.push(im); im.visible = REG === 0; }
    });
  });
  natT = 0;
}
function natStep(dt) { natT -= dt; if (natT > 0) return; natT = 0.3; var fk = PERF.k, hiS = opt.gfx === 'high'; for (var i = 0; i < NATM.length; i++) { var o = NATM[i], dd = Math.hypot(o.x - P.x, o.z - P.z); o.h.visible = dd < (o.far > 100 ? (hiS ? 80 + 70 * fk : 56 + 70 * fk) : 20 + 36 * fk); if (o.sh) o.im.castShadow = hiS && dd < 84; } } // v3.0: 거리는 속도 엔진이 정함, 나무 그림자는 「최고」에서 가까운 구역만
function envApply() { // 기다리던 나무·바위·집을 모델로 바꿈 (지역을 새로 만들 때마다 다시 부름)
  if (!ENV || NAT_ST === 0) return; var groups = {}, d = new T.Object3D(), natL = [];
  envQ.forEach(function (q) {
    if (q.done) return; q.done = 1; var h = Math.abs(Math.sin(q.x * 12.9898 + q.z * 78.233) * 43758.5453) % 1;
    if (q.t === 'house') {
      var names = ['home1', 'tavern', 'home2', 'smith', 'home3', 'church', 'home4', 'windmill'], nm = names[q.i % 8], bb = ENV.geo[nm].boundingBox, w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), m = envMesh(nm, Math.min(9.5, 9 / w));
      m.position.set(q.x, 0, q.z); m.rotation.y = q.rot; scene.add(m); r0Objs.push(m); m.visible = REG === 0; q.o.visible = false; q.o.userData.gone = 1; if (q.sol) q.sol.r = 4.3; return;
    }
    var name = q.t === 'tree' ? (q.v != null ? (q.v ? 'tree2' : 'tree1') : (h < 0.5 ? 'tree1' : 'tree2')) : 'rock' + (1 + Math.floor(h * 5)), key = (q.p ? q.p.uuid : 'r0') + name + (q.tint || '');
    q.o.visible = false; q.o.userData.gone = 1; q.h = h;
    if (NAT) { // 새 자연 모델: 예전 나무·바위와 같은 크기가 되게 맞춤
      var eb = ENV.geo[name].boundingBox, h2 = (h * 7.31) % 1, nn, md;
      if (q.t === 'tree') { nn = name === 'tree2' ? 'tC4' : (h2 < 0.5 ? 'tP1' : 'tP5'); md = NAT.m[nn]; var ts = (eb.max.y - eb.min.y) * q.s * 5.6 * 1.18 / md.h; natL.push({ n: nn, p: q.p, tint: q.tint, sh: 1, x: q.x, y: -md.y0 * ts - 0.08, z: q.z, ry: h * 6.283, s: ts, sy: ts * (0.92 + h * 0.2) }); }
      else { nn = h < 0.5 ? 'rk1' : 'rk3'; md = NAT.m[nn]; var rs = Math.max(eb.max.x - eb.min.x, eb.max.z - eb.min.z) * q.s * (name === 'rock5' ? 4 : 6.5) * 1.05 / md.w; natL.push({ n: nn, p: q.p, sh: 1, x: q.x, y: -md.y0 * rs - 0.12 * rs, z: q.z, ry: h * 6.283, s: rs }); }
      return;
    }
    (groups[key] = groups[key] || { name: name, p: q.p, tint: q.t === 'tree' ? q.tint : null, items: [] }).items.push(q);
  });
  if (natL.length) natBuild(natL);
  Object.keys(groups).forEach(function (k) {
    var G = groups[k], im = new T.InstancedMesh(ENV.geo[G.name], G.name.indexOf('tree') === 0 ? treeMat(G.tint) : envMat(G.tint), G.items.length);
    G.items.forEach(function (q, i) { var s = q.t === 'tree' ? q.s * 5.6 : q.s * (G.name === 'rock5' ? 4 : 6.5); d.position.set(q.x, q.t === 'tree' ? 0.5 * q.s : 0, q.z); d.rotation.set(0, q.h * 6.283, 0); d.scale.set(s, s * (0.9 + q.h * 0.25), s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true;
    if (G.p) G.p.add(im); else { scene.add(im); r0Objs.push(im); im.visible = REG === 0; }
  });
}
function envVillage() { // 마을 소품과 먼 산
  if (!ENV || envVillage.done) return; envVillage.done = 1;
  function put(name, x, z, s, ry) { var m = envMesh(name, s); m.position.set(x, 0, z); m.rotation.y = ry || 0; scene.add(m); r0Objs.push(m); m.visible = REG === 0; return m; }
  put('well', -8.5, 8.5, 5.5, 0.6); solids0.push({ x: -8.5, z: 8.5, r: 2 });
  put('tent', 8.5, -9, 9, -0.8); put('target', 11.5, -6.5, 8, -1.2); put('rack', 6, -11, 8, -0.4);
  put('lumber', -9.5, -8, 6, 0.9); put('barrow', -7, -10.5, 6, 2.2); put('sack', -11, -6.5, 8, 0.3);
  [[12.2, 6.2], [6.4, 12.4], [-12.6, -3], [3, -13]].forEach(function (q, i) { put(i % 2 ? 'barrel' : 'crate1', q[0], q[1], 7, i); put('crate2', q[0] + 1.4, q[1] + 0.6, 7, i * 2); });
  for (var k = 0; k < 4; k++) [-0.3, 0.3].forEach(function (off, j) { var a = k * Math.PI / 2 + off; put(j ? 'flagB' : 'flagR', Math.cos(a) * (VILLAGE_R + 1.2), Math.sin(a) * (VILLAGE_R + 1.2), 11, -a); });
  farM.forEach(function (c, i) { if (c.userData.cap) { c.visible = false; return; } var h = c.geometry.parameters.height, m = envMesh(i % 4 < 2 ? 'mount1' : 'mount2', h / 1.9 * 0.9); m.castShadow = false; m.position.set(c.position.x, -3, c.position.z); m.rotation.y = i; scene.add(m); c.visible = false; });
}

// ───────── v1.0 (2): 🔥 밤 버티기 (아이들이 좋아하는 99밤처럼) · 🤝 쓰러진 형제 일으켜 주기 · 형제의 공격이 내 몬스터에게도 들어감 ─────────
// 낮: 나무를 베어 장작을 모아 모닥불에 넣기 → 밤: 어둠 속에서 몬스터 습격을 버티며 모닥불 지키기. 불이 꺼지거나 내가 쓰러지면 끝. 몇 번째 밤까지 버티나!
var CAMP = REGIONS.length, CP = { on: false, night: 0, phase: 'day', t: 0, wave: 0, waves: 2, waveT: 0, fire: 100, wood: 0, trees: [], grp: null, light: null, lamp: null, flames: [], dark: 0, fx: 0, fz: -15, overT: 0, egg: 0 };
REGIONS.push({ name: '밤 버티기 숲', icon: '🔥', lv: [1, 300], camp: true, trial: 4, ground: 0x3f6a3a, fog: 0x3a4a7a, leaf: 0x3f9a4a, prop: ['grass', 'grass', 'grass', 'rock'], boss: ['golem', '밤의 주인', 1, 0x6a3ad0] });
function soloReg() { return REG === TOWER || REG === CAMP; } // 몬스터를 폰마다 따로 두는 곳
var nightSky = canvasTex(16, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.7, '#0a1030'); gr.addColorStop(1, '#1a2450'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function campBuild() {
  var g = new T.Group(), sol = regSolids[CAMP], i;
  for (i = 0; i < 9; i++) { var st = new T.Mesh(new T.DodecahedronGeometry(0.6, 0), mat(0x6a6478)); st.position.set(CP.fx + Math.cos(i * 0.7) * 1.9, 0.3, CP.fz + Math.sin(i * 0.7) * 1.9); g.add(st); }
  for (i = 0; i < 4; i++) { var lg = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 2.6, 6), mat(0x6b4a2b)); lg.position.set(CP.fx, 0.75, CP.fz); lg.rotation.set(0.95, i * 1.57, 0); lg.castShadow = true; g.add(lg); }
  for (i = 0; i < 3; i++) { var fl = new T.Mesh(new T.ConeGeometry(0.9 - i * 0.22, 2.2 + i * 0.5, 7), new T.MeshBasicMaterial({ color: [0xff5a1a, 0xff9a2a, 0xffe14a][i], transparent: true, opacity: 0.85 })); fl.position.set(CP.fx, 1.3 + i * 0.25, CP.fz); g.add(fl); CP.flames.push(fl); }
  CP.glow = glow(g, 0xff9a3a, 9, 1.8); CP.glow.position.set(CP.fx, 1.8, CP.fz);
  CP.light = new T.PointLight(0xff9a3a, 1.6, 46); CP.light.position.set(CP.fx, 3, CP.fz); g.add(CP.light);
  CP.lamp = new T.PointLight(0xffe0b0, 0, 16); g.add(CP.lamp);
  sol.push({ x: CP.fx, z: CP.fz, r: 1.9 });
  var rg = rngOf(777);
  for (i = 0; i < 16; i++) {
    var a = i / 16 * 6.283 + rg() * 0.25, r = 20 + rg() * 15, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - CP.fx, z - CP.fz) < 8) continue;
    var s = 1 + rg() * 0.5, t = new T.Group();
    if (ENV) { var tm = envMesh(i % 2 ? 'tree1' : 'tree2', 5.6 * s); tm.position.y = 0.5 * s; t.add(tm); var sp = envMesh('stump', 5.6 * s); sp.position.y = 0.5 * s; sp.visible = false; t.add(sp); t.userData.stump = sp; t.userData.top = tm; }
    else { var tk = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.5 * s, 2.2 * s, 6), mat(0x6b4a2b)); tk.position.y = 1.1 * s; t.add(tk); var top = new T.Group(); for (var q = 0; q < 3; q++) { var c = new T.Mesh(new T.ConeGeometry((2.2 - q * 0.5) * s, 2.4 * s, 7), mat(0x3f9a4a)); c.position.y = (2.8 + q * 1.4) * s; c.castShadow = true; top.add(c); } t.add(top); t.userData.top = top; }
    t.position.set(x, 0, z); g.add(t); var so = { x: x, z: z, r: 0.8 * s }; sol.push(so); CP.trees.push({ g: t, x: x, z: z, hp: 3, sol: so, r0: so.r });
  }
  regGroups[CAMP].add(g); CP.grp = g;
}
function campStart() { // 지역에 들어왔을 때
  if (!CP.grp) campBuild();
  mobs.forEach(function (m) { scene.remove(m.mesh); }); mobs.length = 0;
  CP.on = true; CP.night = 0; CP.fire = 100; CP.wood = 0; CP.dark = 0; CP.overT = 0; CP.egg = 0; SAFE = 0.5; campDay(true);
  msg('🔥 밤 버티기!\n낮: ⚔️로 나무를 베어 장작(🪵)을 모닥불에 넣기\n밤: 몬스터에게서 모닥불 지키기', 6);
}
function campDay(first) {
  CP.phase = 'day'; CP.t = first ? 28 : 22; CP.wave = 0;
  CP.trees.forEach(function (t) { t.hp = 3; t.g.userData.top.visible = true; if (t.g.userData.stump) t.g.userData.stump.visible = false; t.sol.r = t.r0; t.g.rotation.z = 0; });
  if (!first) banner('☀️ 아침이 왔다!');
}
function campNight() {
  CP.phase = 'night'; CP.night++; CP.wave = 0; CP.waves = CP.night >= 3 ? 3 : 2; CP.waveT = 1.2;
  banner('🌙 ' + CP.night + '번째 밤'); beep(110, 0.8, 'sine', 0.1, 70); msg('몬스터가 모닥불을 노린다! 불을 지키기', 3);
}
function campWave() {
  CP.wave++; var N = CP.night, base = Math.max(1, C.lv - 2), lv = Math.min(MAX_LV, base + Math.floor(N * 1.2)), kinds = ['slime', 'goblin', 'wolf', 'wisp', 'golem'], names = { slime: '밤의 슬라임', goblin: '밤 도깨비', wolf: '그림자 늑대', wisp: '도깨비불', golem: '밤의 거인' }, cols = { slime: 0x6a5ad0, goblin: 0x7a4a9a, wolf: 0x3a3a6a, wisp: 0x9fdcff, golem: 0x4a4a6a };
  var n = Math.min(12, 3 + N + CP.wave), kmax = Math.min(5, 1 + Math.ceil(N / 2)), bossW = N % 5 === 0 && CP.wave === CP.waves;
  noElite = N < 2;
  for (var i = 0; i < n; i++) { var k = kinds[(N + i) % kmax], d = mobDef(k, names[k], lv, cols[k]); d.aggro = 9; d.hp = Math.round(d.hp * 0.8); var a = Math.random() * 6.283, m = addMob(k, d, Math.cos(a) * 39, Math.sin(a) * 39, Math.random); m.camp = true; m.state = 'chase'; }
  noElite = false;
  if (bossW) { var bk = kinds[(N / 5) % 5 | 0], bd = mobDef(bk, N + '번째 밤의 주인', lv + 2, 0x6a3ad0, true); bd.hp = Math.round(bd.hp * 0.45); bd.aggro = 90; addMob(bk, bd, 0, 36, Math.random, true); banner('👑 밤의 주인 등장!'); }
  else if (CP.wave > 1) banner('⚠️ 습격 ' + CP.wave + '/' + CP.waves);
  CP.waveT = 16;
}
function campAI(m, d, dt) { // 모닥불을 노리는 몬스터. 내가 가까이 가거나 때리면 나를 쫓음
  m.state = 'chase'; m.hx = m.x; m.hz = m.z; if (m.hate > 0) m.hate -= dt;
  if (d < 8.5 || m.hate > 0 || m.act) return false;
  var fx = CP.fx - m.x, fz = CP.fz - m.z, fd = Math.hypot(fx, fz); m.rot = Math.atan2(fx, fz); m.cspd = 0;
  if (fd > 3.4 + m.d.size * 0.5) m.cspd = m.d.spd * 0.9;
  else if (m.atkCd <= 0) { m.atkCd = 1.3; m.lunge = 0.25; CP.fire -= m.elite ? 8 : 4; burst(CP.fx, 1.2, CP.fz, 0xff9a3a, 10, 5, 0.5, 0.5, 2); beep(140, 0.12, 'square', 0.05, 80); floatText(CP.fx, 3.4, CP.fz, '🔥-' + (m.elite ? 8 : 4), 'me'); }
  return true;
}
function campChop() { // 낮이든 밤이든 나무를 벨 수 있음
  var best = null, bd = 4.2; CP.trees.forEach(function (t) { if (t.hp <= 0) return; var d = Math.hypot(t.x - P.x, t.z - P.z); if (d < bd) { bd = d; best = t; } });
  if (!best) return; best.hp--; P.rot = Math.atan2(best.x - P.x, best.z - P.z); burst(best.x, 2, best.z, 0x8a5a2b, 8, 5, 0.5, 0.5, 2); beep(180, 0.08, 'square', 0.06, 90); best.g.rotation.z = (Math.random() - 0.5) * 0.12;
  if (best.hp <= 0) { best.g.userData.top.visible = false; if (best.g.userData.stump) best.g.userData.stump.visible = true; best.sol.r = 0.01; best.g.rotation.z = 0; CP.wood += 2; floatText(best.x, 3, best.z, '+2 🪵', 'xp'); SFX.kill(); }
}
function campGuide() {
  if (!CP.on) return null; var best = null, bd = 1e9, i, d;
  if (CP.phase === 'night' || CP.wood < 1) { for (i = 0; i < mobs.length; i++) { var m = mobs[i]; if (m.dead) continue; d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; best = { x: m.x, z: m.z, t: m.d.name }; } } if (best || CP.phase === 'night') return best; }
  if (CP.wood >= 2 && CP.fire < 148) return { x: CP.fx, z: CP.fz, t: '모닥불에 장작 넣기' };
  CP.trees.forEach(function (t) { if (t.hp <= 0) return; d = Math.hypot(t.x - P.x, t.z - P.z); if (d < bd) { bd = d; best = { x: t.x, z: t.z, t: '나무 베기' }; } });
  return best;
}
function campOver(why) {
  if (!CP.on) return; CP.on = false; var N = Math.max(0, CP.night - 1), rec = N > C.st.nt; if (rec) C.st.nt = N; var g = C.lv * 40 * N; C.gold += g;
  banner(rec ? '🏆 새 기록! ' + N + '번의 밤' : '🔥 ' + N + '번의 밤을 버팀'); msg(why + '\n버틴 밤: ' + N + '번 (최고 ' + C.st.nt + '번)  +' + g.toLocaleString() + '🪙', 5); SFX.lvup(); CP.overT = 3.2; save(); hud();
}
function campStep(dt) {
  var want = REG === CAMP && CP.on && CP.phase === 'night' ? 1 : 0; CP.dark += (want - CP.dark) * Math.min(1, dt * 0.9); var k = CP.dark;
  if (REG === CAMP || k > 0.01) { // 밤낮 빛
    hemi.intensity = HEMI0 * (1 - 0.8 * k); sun.intensity = SUN0 * (1 - 0.92 * k); scene.fog.near = FOG_N - (FOG_N - 12) * k; scene.fog.far = FOG_F - (FOG_F - 64) * k;
    if (REG === CAMP) { scene.fog.color.set(skyPal(CAMP).fog).lerp(new T.Color(0x04050c), k); scene.background = k > 0.5 ? nightSky : skyFor(CAMP); }
  }
  $('cp').style.display = REG === CAMP && playing ? 'block' : 'none';
  if (REG !== CAMP) return;
  var f = Math.max(0, CP.fire) / 100;
  CP.flames.forEach(function (fl, i) { var s = (0.35 + f * 0.9) * (1 + Math.sin(tNow * (9 + i * 3) + i) * 0.12); fl.scale.set(s, s * (1 + Math.sin(tNow * 13 + i * 2) * 0.15), s); fl.rotation.y += dt * (1 + i); });
  CP.light.intensity = (0.5 + f * 1.6) * (1 + Math.sin(tNow * 17) * 0.06); CP.light.distance = 20 + f * 34; CP.glow.scale.setScalar(4 + f * 8);
  CP.lamp.position.set(P.x, 3, P.z); CP.lamp.intensity = k * 0.9;
  if (CP.overT > 0) { CP.overT -= dt; if (CP.overT <= 0) loadRegion(0); return; }
  if (!CP.on) return;
  if (P.dead) { if (P.dead < 3.4) campOver('💫 쓰러졌음…'); return; } // 친구가 일으켜 줄 수 있는 동안은 기다림
  // 장작 넣기
  if (CP.wood > 0 && Math.hypot(P.x - CP.fx, P.z - CP.fz) < 5 && CP.fire < 150) { var use = Math.min(CP.wood, Math.ceil((150 - CP.fire) / 12)); CP.wood -= use; CP.fire = Math.min(150, CP.fire + use * 12); floatText(CP.fx, 4, CP.fz, '🔥 +' + use * 12, 'xp'); burst(CP.fx, 1.5, CP.fz, 0xffe14a, 24, 7, 0.8, 0.6, 4); beep(520, 0.15, 'triangle', 0.07, 780); }
  if (CP.phase === 'day') {
    CP.t -= dt; if (CP.t <= 0) campNight();
  } else {
    CP.fire -= dt * 0.55;
    var alive = 0; for (var i = 0; i < mobs.length; i++) if (!mobs[i].dead) alive++;
    CP.waveT -= dt;
    if (CP.wave < CP.waves) { if ((alive === 0 && CP.waveT < 14.5) || CP.waveT <= 0 || CP.wave === 0 && CP.waveT <= 0) campWave(); }
    else if (alive === 0) { // 새벽
      var N = CP.night, lv = Math.max(1, C.lv - 2) + Math.floor(N * 1.2), gold = 30 * lv + 60 * N; mobs.forEach(function (m) { scene.remove(m.mesh); }); mobs.length = 0;
      C.st.nt = Math.max(C.st.nt, N); gainExp(Math.round(expNeed(Math.min(MAX_LV, lv)) / 4), gold); CP.fire = Math.min(150, CP.fire + 15); P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp * 0.3); SFX.lvup();
      msg('☀️ ' + N + '번째 밤을 버텼다! (최고 ' + C.st.nt + '번)\n+' + gold.toLocaleString() + '🪙 · 체력 회복', 3.5);
      if (N % 3 === 2 || N === 1 && !C.st.eg) { setTimeout(function () { if (REG === CAMP && CP.on) { msg('🎁 새벽 선물: 용의 알!', 2); eggHatch(); } }, 2600); }
      if (N % 5 === 0) giveItem(item((Math.random() < 0.5 ? 'w:' + C.job : 'a') + ':' + bandFor(C.lv) + ':' + (N % 10 === 0 ? 3 : 2)), N + '번째 밤 보상');
      save(); hud(); campDay(false);
    }
    if (CP.fire <= 0) { CP.fire = 0; campOver('🔥 모닥불이 꺼졌음…'); }
  }
  // 화면 위 모닥불 막대
  if ((CP.hudT = (CP.hudT || 0) - dt) <= 0) {
    CP.hudT = 0.25; $('cpB').style.width = Math.min(100, CP.fire / 1.5) + '%';
    $('cpT').textContent = '🔥 ' + Math.ceil(CP.fire) + ' · 🪵 ' + CP.wood + ' · ' + (CP.phase === 'day' ? '☀️ 낮 ' + Math.ceil(CP.t) + '초 (나무 베기!)' : '🌙 ' + CP.night + '번째 밤 · 습격 ' + CP.wave + '/' + CP.waves);
    $('bCamp').style.display = CP.phase === 'day' ? 'block' : 'none';
  }
}
$('bCamp').onclick = function () { if (REG === CAMP && CP.on && CP.phase === 'day') { CP.t = 0; } };
function campLeave() { // 다른 곳으로 갈 때 빛을 원래대로
  CP.on = false; CP.dark = 0; hemi.intensity = HEMI0; sun.intensity = SUN0; scene.fog.near = FOG_N; scene.fog.far = FOG_F; $('cp').style.display = 'none'; $('bCamp').style.display = 'none';
}
// ── 형제의 공격이 내 화면 몬스터에게도 들어감 (탑·밤 버티기처럼 몬스터를 폰마다 따로 두는 곳에서)
function peerAtk(o) { var j = JOBS[o.job], lv = o.lv | 0 || 1, w = (lv >= 100 ? 20 + lv * 2.6 : (3 + bandFor(lv) * 1.3) * 1.25) * W_MULT[o.job]; return (j.atk * (1 + 0.08 * (lv - 1)) + w) * (o.adv >= 2 ? 1.2 : 1); } // 친구의 공격력 어림값
function peerAssist(o, x, z, f, r) {
  if (!soloReg()) return; var dmg = peerAtk(o) * (r ? 2 : 1), j = JOBS[o.job], i, m, best = null, bd = 1e9;
  if (r || j.melee) { var cx = r ? x : x + Math.sin(f) * 1.8, cz = r ? z : z + Math.cos(f) * 1.8, rad = r ? r : 3.3; for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (!m.dead && Math.hypot(m.x - cx, m.z - cz) < rad + m.d.size * 0.5) hurtMob(m, dmg, false, true); } }
  else { for (i = 0; i < mobs.length; i++) { m = mobs[i]; if (m.dead) continue; var dx = m.x - x, dz = m.z - z, along = dx * Math.sin(f) + dz * Math.cos(f), side = Math.abs(dx * Math.cos(f) - dz * Math.sin(f)); if (along > 0 && along < j.range + 2 && side < 2.6 && along < bd) { bd = along; best = m; } } if (best) hurtMob(best, dmg, false, true); }
}
// ── 🤝 쓰러진 형제 일으켜 주기: 쓰러진 친구 옆에 1.5초 서 있으면 그 자리에서 다시 일어남
var rvMe = 0;
function reviveStep(dt) {
  for (var k in PEERS) { var o = PEERS[k]; if (!o.dead || o.rg !== REG || P.dead) { o.rvT = 0; continue; }
    if (Math.hypot(o.x - P.x, o.z - P.z) < 3.2) { o.rvT = (o.rvT || 0) + dt; if (o.rvT > 0 && Math.floor(o.rvT * 4) !== Math.floor((o.rvT - dt) * 4)) floatText(o.x, 3.2, o.z, '🤝 일으키는 중…', 'xp'); if (o.rvT >= 1.5) { o.rvT = -4; NET.send({ t: 'rv', to: k }); msg('🤝 ' + shortName(o.name || '친구') + '을(를) 일으켜 줬음!', 2.5); SFX.lvup(); burst(o.x, 1.5, o.z, 0x6fff8a, 30, 7, 0.8, 0.6, 4); } }
    else if (o.rvT > 0) o.rvT = 0; }
}
function reviveMe(o) { // 친구가 나를 일으켜 줌
  if (!(P.dead > 0) || !o || o.rg !== REG) return; P.dead = 0; P.hp = Math.round(P.st.maxHp * 0.45); P.inv = 2.5; P.mesh.userData.body.rotation.x = 0; rvMe = 0;
  banner('🤝 ' + shortName(o.name || '친구') + ' 덕분에 일어났다!'); SFX.lvup(); burst(P.x, 1.5, P.z, 0x6fff8a, 40, 8, 1, 0.7, 4); hud();
  if (REG === CAMP && !CP.on && CP.overT > 0) { CP.on = true; CP.overT = 0; } // 밤 버티기도 이어서
}
function friendNear() { for (var k in PEERS) { var o = PEERS[k]; if (o.rg === REG && !o.dead && Math.hypot(o.x - P.x, o.z - P.z) < 90) return true; } return false; }
function v10Step(dt) { campStep(dt); reviveStep(dt); }

// ───────── v1.0 (3): 🌟 필살기 — Lv.80부터 20레벨마다 새롭고 막강한 스킬 (Lv.400까지 직업마다 17개). 스킬 칸에는 가장 새 것 2개가 나옴 ─────────
// [이름, 그림, 종류]  nova: 내 주변 · blast: 적이 있는 곳 · chain: 여러 발 · blink: 순간이동해 한 방 · buff: 한동안 강해짐 · 끝에 !가 붙으면 오래 기절시킴. 이름은 Claude가 지은 임시 이름
var ULT = {
  warrior: [['대지 가르기', '⛰️', 'nova'], ['용사의 포효', '🦁', 'buff'], ['천둥 망치', '🔨', 'blast'], ['강철 회오리', '🌪️', 'nova'], ['수호신의 방패', '🛡️', 'buff'], ['대지진', '🌋', 'nova!'], ['뮬리르 강림', '⚡', 'blast'], ['용 베기', '🐉', 'blink'], ['불멸의 투지', '🔥', 'buff'], ['하늘 가르기', '☄️', 'nova'], ['거인의 일격', '👊', 'blast'], ['폭풍의 군주', '🌩️', 'nova'], ['전쟁신의 축복', '⚔️', 'buff'], ['별 부수기', '💫', 'blast'], ['라그나로크', '🌑', 'nova'], ['신들의 심판', '⚖️', 'blast'], ['전설의 종결', '👑', 'nova']],
  mage: [['불새', '🦅', 'blast'], ['대눈보라', '🌨️', 'nova!'], ['별똥별 비', '🌠', 'blast'], ['마력 폭주', '🔮', 'buff'], ['번개 폭풍', '🌩️', 'chain'], ['블랙홀', '🕳️', 'blast!'], ['용의 숨결', '🐲', 'nova'], ['시간 정지', '⏳', 'nova!'], ['태양 낙하', '☀️', 'blast'], ['대마법사의 각성', '🧙', 'buff'], ['얼음 혜성', '🧊', 'blast!'], ['무한 번개', '⚡', 'chain'], ['차원 붕괴', '🌀', 'nova'], ['은하수', '🌌', 'blast'], ['창세의 빛', '✨', 'nova'], ['종말의 불꽃', '🔥', 'blast'], ['10서클: 빅뱅', '💥', 'nova']],
  archer: [['독수리의 눈', '🦅', 'buff'], ['폭발 화살', '💣', 'blast'], ['천 개의 화살', '🏹', 'chain'], ['회오리 사격', '🌪️', 'nova'], ['얼음 화살비', '❄️', 'blast!'], ['사냥꾼의 본능', '🐺', 'buff'], ['태양의 화살', '☀️', 'blast'], ['그림자 화살', '🌑', 'chain'], ['폭풍우', '⛈️', 'nova'], ['별빛 관통', '🌟', 'blast'], ['바람의 화신', '🍃', 'buff'], ['유성 사격', '🌠', 'chain'], ['달빛 폭격', '🌙', 'blast'], ['하늘의 그물', '🕸️', 'nova!'], ['불사조의 화살', '🔥', 'blast'], ['아폴론의 심판', '🎯', 'chain'], ['은하 관통', '🌌', 'blast']],
  assassin: [['그림자 습격', '🌑', 'blink'], ['독 폭풍', '☠️', 'nova'], ['천 번의 칼날', '🗡️', 'nova'], ['암살자의 집중', '🎭', 'buff'], ['그림자 폭발', '💥', 'blast'], ['유령 걸음', '👻', 'blink'], ['피의 달', '🩸', 'nova'], ['어둠의 장막', '🌫️', 'nova!'], ['사신의 춤', '💃', 'nova'], ['밤의 화신', '🦇', 'buff'], ['차원 베기', '🌀', 'blast'], ['영혼 수확', '💀', 'nova'], ['순간 처형', '⚰️', 'blink'], ['그림자 군단', '👥', 'chain'], ['크라노스의 일격', '⏳', 'blast'], ['암흑 성운', '🌌', 'nova!'], ['죽음의 지배자', '👑', 'nova']]
};
var ULT_LV0 = 60, ULT_STEP = 20, ultCache = {};
function ultTier(lv) { return Math.max(0, Math.min(17, Math.floor((lv - ULT_LV0) / ULT_STEP))); }
function ultOf(job, t) {
  var key = job + t; if (ultCache[key]) return ultCache[key];
  var q = ULT[job][t - 1], kd = q[2].replace('!', ''), st = q[2].indexOf('!') > 0, s = { n: q[0], i: q[1], lv: ULT_LV0 + t * ULT_STEP, ult: t, k: kd, cd: kd === 'buff' ? 45 : 30 };
  if (kd === 'nova') { s.r = Math.min(13, 8 + t * 0.3); s.m = 7 + t * 1.4; }
  else if (kd === 'blast') { s.r = Math.min(12, 7 + t * 0.3); s.m = 8 + t * 1.5; }
  else if (kd === 'chain') { s.c = 10 + t; s.r = 26; s.m = 2.6 + t * 0.35; }
  else if (kd === 'blink') { s.r = 22; s.m = 14 + t * 2.5; }
  else { s.t = 12; s.atk = 1.5 + t * 0.04; s.def = 1.6; s.spd = 1.2; s.heal = 0.5; }
  if (st) { s.stun = 4.5; s.m *= 0.6; }
  return (ultCache[key] = s);
}
function ultList(c) { var t = ultTier(c.lv), l = []; if (t >= 2) l.push(ultOf(c.job, t - 1)); if (t >= 1) l.push(ultOf(c.job, t)); return l; }
var pillars = [];
function ultFx(s, cx, cz, col, rr) { // 필살기 연출: 큰 글씨·빛기둥·겹겹이 퍼지는 고리·화면 흔들림
  banner(s.i + ' ' + s.n + '!'); shake = Math.max(shake, 0.6); hitStop = 0.07;
  var c2 = [0xffe14a, 0xff7a2a, 0x9fe8ff, 0xb070ff, 0xffffff][s.ult % 5];
  ringFx(cx, cz, c2, rr * 1.2); ringFx(cx, cz, col, rr * 2.2); ringFx(cx, cz, c2, rr * 3);
  burst(cx, 1.5, cz, c2, 70, 9 + rr, 1.2, 0.8, 6);
  var p = new T.Mesh(new T.CylinderGeometry(rr * 0.5, rr * 0.75, 46, 14, 1, true), new T.MeshBasicMaterial({ color: new T.Color(c2).multiplyScalar(0.55), transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })); p.position.set(cx, 23, cz); scene.add(p); pillars.push({ m: p, t: 0.7 }); // 너무 밝으면 빛 번짐 때문에 화면이 하얘짐
  ultArt(s, cx, cz, col, rr, c2);
  beep(70, 0.6, 'sawtooth', 0.12, 30); beep(660, 0.5, 'triangle', 0.08, 1320);
  if (s.heal && s.k !== 'buff') { var hl = Math.round(P.st.maxHp * s.heal); P.hp = Math.min(P.st.maxHp, P.hp + hl); }
}
function ultStep(dt) { for (var i = pillars.length - 1; i >= 0; i--) { var o = pillars[i]; o.t -= dt; o.m.material.opacity = Math.max(0, o.t / 0.7) * 0.3; o.m.scale.x = o.m.scale.z = 1 + (0.7 - o.t) * 0.6; if (o.t <= 0) { scene.remove(o.m); pillars.splice(i, 1); } } }


// ───────── v1.1 (그래픽): 땅 무늬 덧칠 · 물건 밑 그늘 · 풀 바람 ─────────
var detailTex = canvasTex(512, 512, function (g, w, h) {
  var rg = rngOf(515), i, x, y, r, k, dx, dy;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  function blob(x, y, r, a) { for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) { var cx = x + dx * w, cy = y + dy * h; if (cx < -r || cx > w + r || cy < -r || cy > h + r) continue; var gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); } }
  for (i = 0; i < 46; i++) blob(rg() * w, rg() * h, 40 + rg() * 90, 0.045 + rg() * 0.05); // 큰 얼룩
  for (i = 0; i < 520; i++) blob(rg() * w, rg() * h, 3 + rg() * 9, 0.05 + rg() * 0.08); // 작은 얼룩
  g.strokeStyle = 'rgba(0,0,0,.11)'; g.lineWidth = 1.4; g.lineCap = 'round';
  for (i = 0; i < 1500; i++) { x = rg() * w; y = rg() * h; k = (rg() - 0.5) * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + k, y - 4 - rg() * 6); g.stroke(); } // 짧은 풀 금
});
detailTex.wrapS = detailTex.wrapT = T.RepeatWrapping; detailTex.repeat.set(52, 52); detailTex.anisotropy = 4;
var detailMat = new T.MeshBasicMaterial({ map: detailTex, blending: T.MultiplyBlending, transparent: true, depthWrite: false, fog: false });
function groundDetail(parent, r) { var m = new T.Mesh(groundGeo(), detailMat); m.scale.setScalar(r / 230); m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.renderOrder = -2; parent.add(m); return m; }
var aoTex = canvasTex(64, 64, function (g, w, h) { var gr = g.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
var aoMat = new T.MeshBasicMaterial({ color: 0x05060f, alphaMap: aoTex, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
function aoBlobs(parent, list) { // 나무·바위·집 밑에 부드러운 그늘
  if (!list || !list.length) return; var geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  var im = new T.InstancedMesh(geo, aoMat, list.length), d = new T.Object3D();
  for (var i = 0; i < list.length; i++) { var o = list[i], s = Math.max(1.6, o.r * 3.4); d.position.set(o.x, 0.045, o.z); d.scale.set(s, 1, s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.renderOrder = -1; parent.add(im); return im;
}
(function () { var g = new T.Group(); groundDetail(g, 229); aoBlobs(g, solids0); scene.add(g); r0Objs.push(g); g.visible = REG === 0; })();
function v11Step(dt) { grassU.uT.value = tNow; grassU.uP.value.set(P.x, 0, P.z); grassU.uL.value = 0.3 + 0.7 * Math.min(1, hemi.intensity / HEMI0); }


// ───────── v1.2: 연못 물결 · 나무 흔들림 · 🐲 월드 보스 침공 ─────────
var pondMats = {};
function pondMat(id) {
  if (pondMats[id]) return pondMats[id];
  var R = REGIONS[id], deep = new T.Color(id === 0 ? 0x1f5fa8 : R.fog).lerp(new T.Color(0x1a4fb0), id === 0 ? 0 : 0.35), lite = new T.Color(id === 0 ? 0x7fe0ff : R.leaf).lerp(new T.Color(0xbff0ff), 0.45);
  if (id === 5 || id === 9) { deep.set(0xa02a10); lite.set(0xffb04a); } // 마왕의 성·균열의 대지는 용암 웅덩이
  var un = T.UniformsUtils.merge([T.UniformsLib.fog]); un.uT = grassU.uT; un.uL = grassU.uL; un.cA = { value: deep }; un.cB = { value: lite };
  return (pondMats[id] = new T.ShaderMaterial({ uniforms: un, fog: true, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv;\n#include <clipping_planes_pars_vertex>\n#include <fog_pars_vertex>\nvoid main(){ vUv = uv; vec4 wpP = modelMatrix * vec4(position, 1.0); wpP.y += terrH(wpP.xz); vec4 mvPosition = viewMatrix * wpP; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform float uT; uniform float uL; uniform vec3 cA; uniform vec3 cB; varying vec2 vUv;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ vec2 q = vUv - 0.5; float ang = atan(q.y, q.x); float d = length(q) * 2.0; float edge = 1.0 + 0.045 * sin(ang * 5.0 + 1.3) + 0.03 * sin(ang * 9.0); float dn = d / edge; if (dn > 1.0) discard; float w = sin(dn * 26.0 - uT * 1.6 + sin(ang * 3.0) * 1.5) * 0.5 + 0.5; float w2 = sin(q.x * 38.0 + uT * 1.1) * sin(q.y * 31.0 - uT * 0.9); vec3 c = mix(cA, cB, smoothstep(0.25, 1.0, dn) * 0.75 + w * 0.12); c += vec3(0.9) * pow(max(w2, 0.0), 6.0) * 0.35; float foam = smoothstep(0.86, 0.97, dn) * (0.55 + 0.45 * sin(ang * 14.0 + uT * 2.0)); c = mix(c, vec3(0.92, 0.97, 1.0), foam * 0.6); gl_FragColor = vec4(c * uL, 0.9 * (1.0 - smoothstep(0.93, 1.0, dn)));\n#include <encodings_fragment>\n#include <fog_fragment>\n}' }));
}
function pondBuild(parent, id) {
  pondList(id).forEach(function (o) {
    var bank = new T.Mesh(new T.CircleGeometry(o.r * 1.22, 36), new T.MeshBasicMaterial({ color: 0x0a0c12, transparent: true, opacity: 0.3, depthWrite: false, alphaMap: aoTex, fog: false })); bank.rotation.x = -Math.PI / 2; bank.position.set(o.x, 0.05, o.z); bank.renderOrder = -1; parent.add(bank);
    var w = new T.Mesh(new T.CircleGeometry(o.r * 1.08, 40), pondMat(id)); w.rotation.x = -Math.PI / 2; w.position.set(o.x, 0.075, o.z); parent.add(w);
  });
}
(function () { var g = new T.Group(); pondBuild(g, 0); scene.add(g); r0Objs.push(g); g.visible = REG === 0; })();
var splashT = 0;
function pondStep(dt) { // 물 위를 걸으면 물방울이 튐
  splashT -= dt; if (splashT > 0 || P.dead || !playing) return;
  if (inPond(REG, P.x, P.z) && Math.abs(P.x - pondStep.x) + Math.abs(P.z - pondStep.z) > 0.25) { splashT = 0.16; burst(P.x, 0.2, P.z, 0xcfefff, 5, 2.4, 0.4, 0.35, 3); ringFx(P.x, P.z, 0xcfefff, 2.2); }
  pondStep.x = P.x; pondStep.z = P.z;
}
// 나무가 바람에 흔들림 (모델 나무만)
function swayShader(sh) { terrUni(sh); sh.uniforms.uT = grassU.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ float ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23; float k = max(0.0, transformed.y - 0.12); transformed.x += sin(uT * 1.3 + ph) * 0.045 * k; transformed.z += cos(uT * 1.05 + ph * 1.3) * 0.03 * k; }\n#endif'); }

// 🐲 월드 보스 침공: 5분마다(모든 폰이 같은 시각) 초보자 마을 밖에 큰 용이 내려옴. 한 번이라도 때린 사람은 모두 보상
var WB = { m: null, slot: -1, hit: false, go: false, every: 300000, stay: 150 };
function wbAdd() {
  var d = mobDef('wolf', '침공한 용', 5, 0xb02a3a, true, false, 'dragon');
  noElite = true; var m = addMob('wolf', d, 0, 60, Math.random, true); noElite = false;
  m.wb = true; m.state = 'dead'; m.dead = 1e7; m.deadMax = 2e7; m.mesh.visible = false; WB.m = m; // deadMax를 더 크게: 마을에 들어올 때 잠깐 보이지 않게 WB.go = false; if (WB.beam) WB.beam.visible = false;
}
function wbAppear(slot, left) {
  var m = WB.m, lv = Math.max(5, C.lv), rg = rngOf(slot % 100000 + 31), a = rg() * 6.283, r = 60 + rg() * 12;
  var d = mobDef('wolf', '침공한 용', lv, 0xb02a3a, true, false, 'dragon'); d.hp = Math.round(d.hp * 0.55); d.size *= 1.25; d.name = '🐲 침공한 용';
  m.d = d; m.hp = d.hp; m.dead = 0; m.rage = false; m.stun = 0; m.seen = true; m.slamT = 4; m.chargeT = 9; m.life = left; m.psn = null;
  m.x = m.hx = m.tx = Math.cos(a) * r; m.z = m.hz = m.tz = Math.sin(a) * r; m.state = 'idle'; mobDress(m); m.mesh.visible = true; m.mesh.scale.setScalar(d.size); m.bar.userData.draw();
  if (!WB.beam) { WB.beam = new T.Mesh(new T.CylinderGeometry(1.2, 2.2, 70, 12, 1, true), new T.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false })); scene.add(WB.beam); }
  WB.beam.visible = true; WB.beam.position.set(m.x, 35, m.z); WB.hit = false; WB.go = true;
  banner('🐲 월드 보스 침공!'); msg('🐲 마을 밖 붉은 빛기둥으로! 한 번만 때려도 🥚 알 + 💎5 (' + Math.round(left) + '초)', 4); shake = 0.5; beep(90, 0.7, 'sawtooth', 0.1, 45); burst(m.x, 3, m.z, 0xff5a3a, 60, 12, 1.4, 0.9, 6);
}
function wbGone(text) { var m = WB.m; WB.go = false; if (WB.beam) WB.beam.visible = false; if (!m.dead) { m.dead = m.deadMax = 1e7; m.state = 'dead'; m.mesh.visible = false; burst(m.x, 3, m.z, 0xff5a3a, 30, 8, 1, 0.8, 4); } if (m.charge) { scene.remove(m.charge.mesh); m.charge = null; } if (text) msg(text, 3); }
function wbDead(m) { // 누가 잡았든, 한 번이라도 때렸으면 보상
  m.dead = m.deadMax = 1e7; WB.go = false; if (WB.beam) WB.beam.visible = false;
  if (!WB.hit || !C) { msg('🐲 침공한 용이 쓰러졌음', 3); return; }
  WB.hit = false; C.st.wb = (C.st.wb | 0) + 1; var g = 150 * C.lv; C.gold += g; gemGain(5, P.x, P.z); FEEL.slow = 1; if (C.st.wb >= 3 && !C.drg) setTimeout(function () { if (C && playing) drgUnlock(); }, 6500); banner('🐲 월드 보스 처치!'); setTimeout(function () { if (C && playing) { eggHatch(); msg('🐲 침공을 막았음! +' + g.toLocaleString() + '🪙 · 🥚 용의 알이 깨어남', 5); } }, 1200);
}
function wbStep(dt) {
  var m = WB.m; if (!m || !C || !playing) return;
  if (REG !== 0) { if (WB.go) wbGone(''); return; }
  var now = Date.now(), slot = Math.floor(now / WB.every), el = (now % WB.every) / 1000;
  if (!WB.go && m.dead && slot !== WB.slot && el < WB.stay - 30 && C.lv >= 3 && !EGG.carry && !ctOn()) { WB.slot = slot; wbAppear(slot, WB.stay - el); }
  if (WB.go && !m.dead) { m.life -= dt; WB.beam.rotation.y += dt; WB.beam.position.set(m.x, 35, m.z); if (m.life <= 0) wbGone('🐲 침공한 용이 날아가 버렸음…'); }
}
function v12Step(dt) { pondStep(dt); wbStep(dt); lifeStep(dt); }


// ───────── v1.3 (그래픽): 구름 모양·구름 그림자 · 빛줄기 · 나비·새 ─────────
var cloudTex = canvasTex(256, 128, function (g, w, h) { var rg = rngOf(77), i; g.clearRect(0, 0, w, h); for (i = 0; i < 26; i++) { var x = 40 + rg() * (w - 80), y = 54 + rg() * 34 - Math.abs(x - w / 2) * 0.08, r = 16 + rg() * 26, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } });
clouds.children.forEach(function (s, i) { s.material.map = cloudTex; s.material.opacity = 0.5 + (i % 4) * 0.08; s.scale.set(70 + (i % 5) * 16, 30 + (i % 3) * 7, 1); s.material.needsUpdate = true; });
var shadeTex = canvasTex(256, 256, function (g, w, h) { var rg = rngOf(808), i, dx, dy; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (i = 0; i < 13; i++) { var x = rg() * w, y = rg() * h, r = 30 + rg() * 46; for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) { var cx = x + dx * w, cy = y + dy * h, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(20,30,70,.3)'); gr.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); } } });
shadeTex.wrapS = shadeTex.wrapT = T.RepeatWrapping; shadeTex.repeat.set(3.2, 3.2);
var shadeMesh = new T.Mesh(groundGeo(), new T.MeshBasicMaterial({ map: shadeTex, blending: T.MultiplyBlending, transparent: true, depthWrite: false, fog: false })); shadeMesh.rotation.x = -Math.PI / 2; shadeMesh.position.y = 0.11; shadeMesh.renderOrder = 1; scene.add(shadeMesh);
// 빛줄기: 해 쪽에서 비스듬히 내려오는 옅은 빛 (플레이어 둘레를 따라다님)
var rayTex = canvasTex(32, 128, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); var gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
var rays = new T.Group(), rayList = [];
(function () { var rg = rngOf(31); for (var i = 0; i < 9; i++) { var m = new T.Mesh(new T.PlaneGeometry(5 + rg() * 5, 44), new T.MeshBasicMaterial({ map: rayTex, color: 0xffe2b0, transparent: true, opacity: 0.085, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })); var a = rg() * 6.283, r = 16 + rg() * 30; m.userData = { ox: Math.cos(a) * r, oz: Math.sin(a) * r, ph: rg() * 6 }; m.rotation.set(0, 0.6, 0.62); m.position.y = 17; rays.add(m); rayList.push(m); } scene.add(rays); })();
// 나비 (밝은 곳)와 새 (하늘)
var bflies = [], birds = [];
(function () {
  var cols = [0xffd24a, 0xff8ab0, 0x9fdcff, 0xffffff, 0xb49bff, 0xffa24a], wg = new T.PlaneGeometry(0.34, 0.26); wg.translate(0.17, 0, 0);
  for (var i = 0; i < 16; i++) { var g = new T.Group(), mt = new T.MeshBasicMaterial({ color: cols[i % 6], side: T.DoubleSide }), a = new T.Mesh(wg, mt), b = new T.Mesh(wg, mt); b.scale.x = -1; g.add(a); g.add(b); g.userData = { a: a, b: b, x: 0, z: 0, tx: 0, tz: 0, y: 1, ph: i * 1.7, t: 0, far: true }; scene.add(g); bflies.push(g); }
  var bg = new T.PlaneGeometry(1.5, 0.5); bg.translate(0.75, 0, 0); var bm = new T.MeshBasicMaterial({ color: 0x1a1c2e, side: T.DoubleSide, fog: false });
  for (i = 0; i < 7; i++) { g = new T.Group(); a = new T.Mesh(bg, bm); b = new T.Mesh(bg, bm); b.scale.x = -1; a.rotation.x = b.rotation.x = -Math.PI / 2; g.add(a); g.add(b); g.userData = { a: a, b: b, r: 30 + i * 9, sp: 0.1 + (i % 3) * 0.035, ph: i * 0.9, y: 30 + (i % 4) * 4 }; scene.add(g); birds.push(g); }
})();
function lifeStep(dt) {
  var R = REGIONS[REG], hi = opt.gfx !== 'low', open = !(R.trial && !R.camp), bright = REG === 0 || REG === 1 || REG === 2 || REG === 4 || (REG === CAMP && !(CP.dark > 0.4)), k = Math.min(1, hemi.intensity / HEMI0), i, u;
  shadeMesh.visible = hi && open; if (shadeMesh.visible) { shadeTex.offset.x = tNow * 0.006; shadeTex.offset.y = tNow * 0.0035; }
  rays.visible = hi && open && k > 0.6 && REG !== 3; if (rays.visible) for (i = 0; i < rayList.length; i++) { u = rayList[i].userData; rayList[i].position.x = P.x + u.ox; rayList[i].position.z = P.z + u.oz; rayList[i].material.opacity = 0.05 + 0.04 * Math.sin(tNow * 0.5 + u.ph); }
  for (i = 0; i < bflies.length; i++) {
    var f = bflies[i]; u = f.userData; f.visible = hi && bright; if (!f.visible) continue;
    if (u.far || Math.hypot(u.x - P.x, u.z - P.z) > 34) { var a = Math.random() * 6.283, r = 8 + Math.random() * 20; u.x = P.x + Math.cos(a) * r; u.z = P.z + Math.sin(a) * r; u.tx = u.x; u.tz = u.z; u.far = false; }
    u.t -= dt; if (u.t <= 0) { u.t = 1 + Math.random() * 2.5; u.tx = u.x + (Math.random() - 0.5) * 9; u.tz = u.z + (Math.random() - 0.5) * 9; }
    var dx = u.tx - u.x, dz = u.tz - u.z, d = Math.hypot(dx, dz); if (d > 0.1) { u.x += dx / d * 1.6 * dt; u.z += dz / d * 1.6 * dt; f.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; }
    f.position.set(u.x, 1.1 + Math.sin(tNow * 2.3 + u.ph) * 0.45 + Math.sin(tNow * 7 + u.ph) * 0.08, u.z); var w = Math.sin(tNow * 16 + u.ph) * 1.1; u.a.rotation.z = w; u.b.rotation.z = -w;
  }
  for (i = 0; i < birds.length; i++) { var b = birds[i]; u = b.userData; b.visible = open; if (!b.visible) continue; var ba = tNow * u.sp + u.ph; b.position.set(P.x + Math.cos(ba) * u.r, u.y + Math.sin(tNow * 0.7 + u.ph) * 1.5, P.z + Math.sin(ba) * u.r); b.rotation.y = -ba; var bw = Math.sin(tNow * 6 + u.ph) * 0.55; u.a.rotation.y = bw; u.b.rotation.y = -bw; }
}


// ───────── v1.4 (1): ⛰️ 언덕·절벽 지형 · 🏰 지역마다 다른 건물·소품 ─────────
// 걸어 다니는 땅은 평평한 그대로이고, 언덕(메사)과 가장자리 절벽은 돌아서 가는 지형임. 자리는 obstPlan이 미리 정함.
var PACK = { b: null, d: null }, packMats = {}, flatGeos = {}, LM_DONE = {}, FLOATS = [];
function packOf(key) { return key === 'a' ? ENV : PACK[key]; }
function plainGeo(q) { // 색인 없이, 위치·법선·그림 좌표만 따로 담은 모양으로 (묶여 저장된 자료도 풀어 줌)
  var z = new T.BufferGeometry(), idx = q.index, n = idx ? idx.count : q.attributes.position.count;
  [['position', 3], ['normal', 3], ['uv', 2]].forEach(function (d) { var at = q.attributes[d[0]], arr = new Float32Array(n * d[1]); for (var i = 0; i < n; i++) { var j = idx ? idx.getX(i) : i; arr[i * d[1]] = at ? at.getX(j) : 0; arr[i * d[1] + 1] = at ? at.getY(j) : 0; if (d[1] === 3) arr[i * 3 + 2] = at ? at.getZ(j) : 0; } z.setAttribute(d[0], new T.BufferAttribute(arr, d[1])); });
  return z;
}
function packParse(g) {
  g.scene.updateMatrixWorld(true); var geo = {}, mat0 = null;
  g.scene.children.forEach(function (n) { var parts = []; n.traverse(function (o) { if (o.isMesh) { var q = plainGeo(o.geometry); q.applyMatrix4(o.matrixWorld); parts.push(q); if (!mat0) mat0 = o.material; } }); if (!parts.length) return; var one = parts.length > 1 ? (T.BufferGeometryUtils.mergeBufferGeometries(parts, false) || parts[0]) : parts[0]; one.computeBoundingBox(); geo[n.name] = one; });
  return { geo: geo, mat: new T.MeshLambertMaterial({ map: mat0.map }) };
}
function packLoad(key, file) {
  if (!MDL_OK || PACK[key]) return;
  new T.GLTFLoader().load(file + '?v=' + (window.LFV || ''), function (g) { try { PACK[key] = packParse(g); landmarksTry(); } catch (e) { if (window.console) console.warn('pack', key, e); } }, undefined, function () {});
}
function packMat(key, tint) {
  var k = key + '|' + (tint == null ? '' : tint); if (packMats[k]) return packMats[k];
  var m = packOf(key).mat.clone(); if (tint != null) { var c = new T.Color(tint), mx = Math.max(c.r, c.g, c.b, 0.01); m.color.set(0xffffff).lerp(c.clone().multiplyScalar(1 / mx), 0.6).multiplyScalar(0.45 + 0.55 * Math.min(1, mx * 1.2)); }
  return (packMats[k] = m);
}
function flatGeo(key, name) { var k = key + '|' + name; return flatGeos[k] || (flatGeos[k] = plainGeo(packOf(key).geo[name])); }
function fitS(key, name, spec) { var bb = packOf(key).geo[name].boundingBox; if (spec.h) return spec.h / Math.max(0.01, bb.max.y - bb.min.y); return (spec.w || 4) / Math.max(0.01, bb.max.x - bb.min.x, bb.max.z - bb.min.z); }
// 같은 그림·같은 색의 모델을 하나로 합쳐서 그림 (그리는 횟수를 줄임)
function Batch() { this.g = {}; this.p = {}; }
var procMats = {};
function procMat(k, f) { return procMats[k] || (procMats[k] = f()); }
Batch.prototype.proc = function (geo, mt, m4) { var z = geo.index ? geo.toNonIndexed() : geo.clone(); Object.keys(z.attributes).forEach(function (a) { if (a !== 'position' && a !== 'normal') z.deleteAttribute(a); }); z.applyMatrix4(m4); (this.p[mt.uuid] = this.p[mt.uuid] || { mt: mt, list: [] }).list.push(z); };
Batch.prototype.add = function (key, name, x, y, z, ry, s, tint) { var p = packOf(key); if (!p || !p.geo[name]) return; var k = key + '|' + (tint == null ? '' : tint); (this.g[k] = this.g[k] || { key: key, tint: tint, list: [] }).list.push([name, x, y, z, ry, s]); };
Batch.prototype.build = function (parent) {
  var d = new T.Object3D(), self = this;
  Object.keys(this.g).forEach(function (k) {
    var G = self.g[k], parts = G.list.map(function (q) { var z = flatGeo(G.key, q[0]).clone(); d.position.set(q[1], q[2], q[3]); d.rotation.set(0, q[4], 0); d.scale.setScalar(q[5]); d.updateMatrix(); z.applyMatrix4(d.matrix); return z; });
    var mg = T.BufferGeometryUtils.mergeBufferGeometries(parts, false); parts.forEach(function (z) { z.dispose(); }); if (!mg) return;
    var m = new T.Mesh(mg, packMat(G.key, G.tint)); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  });
  Object.keys(this.p).forEach(function (k) { var G = self.p[k], mg = T.BufferGeometryUtils.mergeBufferGeometries(G.list, false); G.list.forEach(function (z) { z.dispose(); }); if (!mg) return; var m = new T.Mesh(mg, G.mt); m.castShadow = true; m.receiveShadow = true; parent.add(m); });
};
// ── 언덕과 절벽 모양 만들기
function bandGeo(N, rings, flat, cA, cB, rg) {
  var pos = [], col = [], c = new T.Color(), i, k;
  function v(p) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
  for (k = 0; k < rings.length - 1; k++) { var A = rings[k], B = rings[k + 1];
    for (i = 0; i < N; i++) { var j = (i + 1) % N; c.copy(flat[k] ? cA : cB).multiplyScalar(0.84 + rg() * 0.3);
      if (B.length === 1) { v(A[i]); v(A[j]); v(B[0]); } else { v(A[i]); v(A[j]); v(B[j]); c.multiplyScalar(0.96); v(A[i]); v(B[j]); v(B[i]); } } }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); g.computeVertexNormals(); return g;
}
var terrMat = null;
function terrainBuild(parent, id, sol) {
  var R = REGIONS[id], list = obstPlan(id), rg = rngOf(6600 + id), i, k, a;
  if (id !== 0 && R.trial) return;
  if (!terrMat) terrMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  var grass = id === 0 ? new T.Color(0x4f9a46) : new T.Color(R.ground).lerp(new T.Color(R.leaf), 0.22), rock = new T.Color(0x6a6676).lerp(new T.Color(id === 0 ? 0x5a5a48 : R.ground), 0.3).multiplyScalar(0.7); grass.multiplyScalar(0.92);
  list.forEach(function (m) {
    if (!m.mesa) return; var N = 11, fr = [], rings = [], prof = [[1.06, -0.3], [0.9, m.h * 0.5], [0.72, m.h * 0.55], [0.63, m.h], [0, m.h + 0.3]], mr = rngOf(m.seed);
    for (i = 0; i < N; i++) fr.push(0.84 + mr() * 0.3);
    for (k = 0; k < prof.length; k++) { var ring = []; if (prof[k][0] === 0) ring.push({ x: m.x, y: prof[k][1], z: m.z }); else for (i = 0; i < N; i++) { a = i / N * 6.283; var rr = m.r * prof[k][0] * fr[i] * (0.96 + mr() * 0.08); ring.push({ x: m.x + Math.cos(a) * rr, y: prof[k][1] + (k > 0 ? (mr() - 0.5) * 0.5 : 0), z: m.z + Math.sin(a) * rr }); } rings.push(ring); }
    var mesh = new T.Mesh(bandGeo(N, rings, [0, 1, 0, 1], grass, rock, mr), terrMat); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
    sol.push({ x: m.x, z: m.z, r: m.r * 0.97 });
  });
  // 가장자리를 두르는 2단 절벽 (그 너머로 먼 산이 보임)
  var R0 = (id === 0 ? WORLD_R : 100) + 5.5, N2 = 64, rp = [[0, -0.5], [1.6, 6], [8.5, 7], [10, 13], [21, 14.5], [36, 11]], rings2 = [], hf = [], nf = [], p1 = rg() * 6, p2 = rg() * 6;
  for (i = 0; i < N2; i++) { a = i / N2 * 6.283; hf.push(1 + 0.22 * Math.sin(a * 3 + p1) + 0.12 * Math.sin(a * 7 + p2)); nf.push(2.2 * Math.sin(a * 5 + p2) + 1.4 * Math.sin(a * 11 + p1)); }
  for (k = 0; k < rp.length; k++) { var ring2 = []; for (i = 0; i < N2; i++) { a = i / N2 * 6.283; var r2 = R0 + rp[k][0] + nf[i] * (k === 0 ? 0.4 : 1) + (rg() - 0.5) * 1.2; ring2.push({ x: Math.cos(a) * r2, y: rp[k][1] * (k ? hf[i] : 1) + (k ? (rg() - 0.5) * 0.8 : 0), z: Math.sin(a) * r2 }); } rings2.push(ring2); }
  var rim = new T.Mesh(bandGeo(N2, rings2, [0, 1, 0, 1, 1], grass, rock, rg), terrMat); rim.receiveShadow = true; parent.add(rim);
}
// ── 지역 명소 (건물 묶음)
var REG_TINT = [null, null, 0x8ad0a8, 0xd0b088, null, 0x6a4a72, 0xdcdcf4, 0xecc890, 0x8080a4, 0xa86050, 0x9070d8, 0x8050d8];
function siteCtx(s, batch, parent, sol, id, extra) {
  var cs = Math.cos(s.rot), sn = Math.sin(s.rot), rg = rngOf(s.seed), tint = REG_TINT[id];
  function wx(dx, dz) { return s.x + dx * cs + dz * sn; } function wz(dx, dz) { return s.z - dx * sn + dz * cs; }
  return { rg: rg, tint: tint, id: id, s: s, parent: parent,
    nat: function (n, dx, dz, h, ry) { var md = NAT.m[n], sc = h / md.h; (batch.nat = batch.nat || []).push({ n: n, p: parent, tint: id === 0 || id === 1 ? null : REGIONS[id].leaf, sh: 1, x: wx(dx, dz), y: -md.y0 * sc - 0.08, z: wz(dx, dz), ry: ry || 0, s: sc }); },
    put: function (key, name, dx, dz, spec, ry, t, y) { var p = packOf(key); if (!p || !p.geo[name]) return; batch.add(key, name, wx(dx, dz), y || 0, wz(dx, dz), s.rot + (ry || 0), fitS(key, name, spec), t === undefined ? tint : t); },
    sol: function (dx, dz, r) { var o = { x: wx(dx, dz), z: wz(dx, dz), r: r }; sol.push(o); extra.push(o); },
    pm: function (geo, mt, dx, dz, y, ry, rz, sx, sy, sz) { var d = new T.Object3D(); d.position.set(wx(dx, dz), y || 0, wz(dx, dz)); d.rotation.set(0, s.rot + (ry || 0), rz || 0); d.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); d.updateMatrix(); batch.proc(geo, mt, d.matrix); },
    mesh: function (m, dx, dz, y, ry) { m.position.set(wx(dx, dz), y || 0, wz(dx, dz)); m.rotation.y = s.rot + (ry || 0); parent.add(m); return m; },
    fire: function (dx, dz) { var f = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 6), new T.MeshBasicMaterial({ color: 0xff9a3a })); glow(f, 0xff8a2a, 3.2, 0.3).material.opacity = 0.5; this.mesh(f, dx, dz, 0.55); for (var i = 0; i < 5; i++) this.pm(PG.box, procMat('log', function () { return mat(0x5a3a22); }), dx + Math.cos(i * 1.257) * 0.5, dz + Math.sin(i * 1.257) * 0.5, 0.12, i * 1.257 + 1.57, 0, 0.22, 0.22, 1.2); } };
}
var PG = { cap: new T.SphereGeometry(0.62, 8, 5, 0, 6.283, 0, 1.571), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 8), oct: new T.OctahedronGeometry(0.62, 0) };
var SITE_FN = {
  camp: function (c) { for (var i = 0; i < 3; i++) { var a = i * 2.1 + 0.4; c.put('a', 'tent', Math.cos(a) * 5, Math.sin(a) * 5, { w: 5.2 }, a + 1.57); c.sol(Math.cos(a) * 5, Math.sin(a) * 5, 2.1); } c.put('a', 'crate1', 1.8, -1.6, { w: 1.4 }, 0.4, null); c.put('a', 'barrel', -1.7, 1.8, { w: 1.1 }, 0, null); c.put('a', 'rack', -2.8, -2.4, { w: 2.2 }, 0.8, null); c.put('a', c.rg() < 0.5 ? 'flagR' : 'flagB', 0.4, 6.8, { h: 4.6 }, 0, null); c.fire(0, 0); },
  fort: function (c) { c.put('b', 'towerB', 0, 0, { w: 7.5 }, 0); c.sol(0, 0, 4.1); [-1, 1].forEach(function (k) { c.put('b', 'wallS', k * 8.2, 0, { w: 8 }, 0); c.sol(k * 6.4, 0, 1.9); c.sol(k * 9.6, 0, 1.9); c.put('a', k < 0 ? 'flagR' : 'flagB', k * 12.4, 0.4, { h: 4.8 }, 0, null); }); c.put('a', 'crate1', 3.2, 4.6, { w: 1.5 }, 0.3, null); c.put('a', 'crate2', 4.6, 4.2, { w: 1.1 }, 1, null); c.put('a', 'barrel', -3.4, 4.8, { w: 1.1 }, 0, null); c.put('b', 'arrows', -4.6, 4.4, { w: 0.9 }, 0, null); c.put('a', 'target', 0.5, 7.6, { w: 2 }, 3.14, null); },
  ruin: function (c) { c.put('b', 'ruin', 0, 0, { w: 8.5 }, 0); c.sol(0, 0, 3.7); c.put('d', 'wall_broken', -6, 2.5, { w: 5 }, 0.5); c.sol(-6, 2.5, 2); c.put('d', 'wall_cracked', 6, -2.4, { w: 5 }, -0.9); c.sol(6, -2.4, 2); c.put('d', 'rubble_large', 4, 5, { w: 4 }, 1.1); c.put('d', 'rubble_half', -3.6, -5.2, { w: 3 }, 2.2); c.put('d', 'pillar', -5.6, -3, { h: 6 }, 0); c.sol(-5.6, -3, 0.9); c.put('d', 'column', 5.2, 3, { h: 4.2 }, 0); c.sol(5.2, 3, 0.8); c.put('d', 'sword_shield_broken', 1.5, 5.6, { w: 1.5 }, 0.4, null); },
  mine: function (c) { c.put('b', 'mine', 0, 0, { w: 10.5 }, 0); c.sol(0, 0, 5); c.put('b', 'scaffold', 7.6, -1, { w: 5 }, 0.3); c.sol(7.6, -1, 2.3); for (var i = 0; i < 3; i++) c.put('b', 'stone', -6 + i * 1.6, 5 + (i % 2) * 1.2, { w: 2 }, i, null); c.put('a', 'lumber', 5, 6, { w: 2.6 }, 0.7, null); c.put('a', 'barrow', 1.6, 6.4, { w: 2.2 }, 2.4, null); c.put('b', 'cratel', -2.6, 6.2, { w: 2.4 }, 0.2, null); c.put('b', 'ladder', -5.2, 0.6, { h: 3.6 }, 0, null); c.put('d', 'torch_lit', 2.6, 5, { h: 2.6 }, 0, null); c.put('d', 'torch_lit', -2.6, 5, { h: 2.6 }, 0, null); },
  castle: function (c) { c.put('b', 'castle', 0, 0, { w: 23 }, 0); c.sol(0, 0, 11.5); [-1, 1].forEach(function (k) { c.put('b', 'towerB', k * 14.5, 5, { w: 7 }, 0); c.sol(k * 14.5, 5, 3.6); c.put('d', 'banner_patternA_red', k * 4, 12.6, { h: 5 }, 0, null); c.put('d', 'torch_lit', k * 7.5, 13, { h: 3 }, 0, null); c.put('d', 'pillar_decorated', k * 10, 13.5, { h: 6 }, 0); c.sol(k * 10, 13.5, 0.9); }); c.put('d', 'stairs_wide', 0, 12.4, { w: 6 }, 3.14); },
  temple: function (c) { c.put('a', 'church', 0, 0, { w: 11 }, 0); c.sol(0, 0, 5.6); for (var i = 0; i < 4; i++) [-1, 1].forEach(function (k) { c.put('d', i % 2 ? 'pillar' : 'pillar_decorated', k * 4.6, 7.4 + i * 3.4, { h: 6.4 }, 0); c.sol(k * 4.6, 7.4 + i * 3.4, 0.85); }); c.put('d', 'banner_white', -2.2, 6.4, { h: 4.4 }, 0, null); c.put('d', 'banner_yellow', 2.2, 6.4, { h: 4.4 }, 0, null); c.put('d', 'rubble_half', 7.5, 3, { w: 3 }, 1); c.put('d', 'candle_triple', 0, 7.2, { h: 1.3 }, 0, null); c.put('d', 'floor_tile_large', 0, 12.4, { w: 6.4 }, 0); },
  grave: function (c) { var gm = procMat('grave', function () { return mat(0x8a8a9c); }), dm = procMat('grave2', function () { return mat(0x5a5a6c); }), em = procMat('earth', function () { return mat(0x4a3a30); }); for (var i = 0; i < 9; i++) { var gx = (i % 3 - 1) * 3.4 + (c.rg() - 0.5) * 0.6, gz = (Math.floor(i / 3) - 1) * 3.6 + (c.rg() - 0.5) * 0.6, h = 1.5 + c.rg() * 0.7, ry = (c.rg() - 0.5) * 0.3, rz = (c.rg() - 0.5) * 0.2, mt = i % 4 ? gm : dm; c.pm(PG.box, mt, gx, gz, h / 2, ry, rz, 1.1, h, 0.32); c.pm(PG.cyl, mt, gx, gz, h, ry + 1.571, 1.571, 0.55, 0.32, 0.55); c.pm(PG.box, em, gx, gz + 1.3, 0.11, 0, 0, 1.5, 0.22, 2.2); } c.put('d', 'column', -6.4, -5.6, { h: 4.4 }, 0); c.put('d', 'column', 6.4, -5.6, { h: 4.4 }, 0); c.sol(-6.4, -5.6, 0.8); c.sol(6.4, -5.6, 0.8); c.put('d', 'sword_shield_gold', 0, -5.8, { w: 1.6 }, 0, null); c.put('d', 'candle_triple', 1.8, -5.6, { h: 1.2 }, 0, null); },
  pyramid: function (c) { var py = new T.Mesh(new T.ConeGeometry(11.5, 11, 4), mat(0xa88450)); py.castShadow = true; py.receiveShadow = true; c.mesh(py, 0, 0, 5.5, Math.PI / 4); var cap = new T.Mesh(new T.ConeGeometry(2.4, 2.3, 4), new T.MeshBasicMaterial({ color: 0xffd24a })); c.mesh(cap, 0, 0, 10.1, Math.PI / 4); glow(cap, 0xffd24a, 6, 0.6).material.opacity = 0.35; c.sol(0, 0, 8.2); [-1, 1].forEach(function (k) { c.put('d', 'pillar_decorated', k * 5, 10, { h: 7 }, 0, 0xecc890); c.sol(k * 5, 10, 0.9); }); c.put('d', 'rubble_half', -8.6, 6.5, { w: 3 }, 0.6, 0xecc890); },
  crystal: function (c) { var R = REGIONS[c.id], col = new T.Color(R.leaf), cm = procMat('cry' + c.id, function () { return new T.MeshLambertMaterial({ color: col.clone().multiplyScalar(0.75), emissive: col.clone().multiplyScalar(0.35) }); }), n = 4 + Math.floor(c.rg() * 3); for (var i = 0; i < n; i++) { var a = c.rg() * 6.283, d = i ? 0.8 + c.rg() * 1.8 : 0, h = i ? 1.6 + c.rg() * 2.6 : 4.6 + c.rg() * 2; c.pm(PG.oct, cm, Math.cos(a) * d, Math.sin(a) * d, h * 0.42, c.rg() * 3, (c.rg() - 0.5) * 0.5, 1, h / 1.24, 1); } var gl = glow(c.parent, R.leaf, 7, 0); gl.position.set(c.s.x, 2.4, c.s.z); gl.material.opacity = 0.3; c.sol(0, 0, 2.3); },
  float: function (c) { if (!ENV) return; var g = new T.Group(), n = 4 + Math.floor(c.rg() * 3); for (var i = 0; i < n; i++) { var nm = 'rock' + (1 + Math.floor(c.rg() * 5)), m = new T.Mesh(ENV.geo[nm], packMat('a', c.tint)), a = c.rg() * 6.283, d = c.rg() * 4.5; m.scale.setScalar(fitS('a', nm, { w: 2 + c.rg() * 3.5 })); m.position.set(Math.cos(a) * d, 4.5 + c.rg() * 7, Math.sin(a) * d); m.rotation.set(c.rg(), c.rg() * 6, c.rg()); m.castShadow = true; g.add(m); } var ring = new T.Mesh(new T.TorusGeometry(3.2, 0.09, 6, 40), new T.MeshBasicMaterial({ color: REGIONS[c.id].leaf, transparent: true, opacity: 0.7 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.4; g.add(ring); g.position.set(c.s.x, 0, c.s.z); g.userData.ph = c.rg() * 6; c.parent.add(g); FLOATS.push(g); },
  tribal: function (c) { for (var i = 0; i < 5; i++) { var a = i * 1.257 + 0.6; c.put('a', 'tent', Math.cos(a) * 7.4, Math.sin(a) * 7.4, { w: 5.4 }, a + 1.57, i % 2 ? 0xe0a060 : 0xc86a4a); c.sol(Math.cos(a) * 7.4, Math.sin(a) * 7.4, 2.2); } c.put('b', 'stage', 0, 0, { w: 5.4 }, 0); c.sol(0, 0, 2.4); [-1, 1].forEach(function (k) { var tm = new T.Mesh(new T.CylinderGeometry(0.38, 0.46, 5.2, 8), mat(0x7a4a2a)); tm.castShadow = true; c.mesh(tm, k * 3.6, 3.4, 2.6); [0xd0402a, 0xf3cf6b, 0x3a8ad0].forEach(function (cl, q) { c.pm(PG.cyl, procMat('band' + cl, function () { return mat(cl); }), k * 3.6, 3.4, 1.4 + q * 1.3, 0, 0, 0.5, 0.42, 0.5); }); c.sol(k * 3.6, 3.4, 0.6); }); c.put('b', 'flagY', -1.6, -3.4, { h: 4.6 }, 0, null); c.put('b', 'flagG', 1.6, -3.4, { h: 4.6 }, 0, null); c.put('a', 'rack', 3.4, -2, { w: 2.2 }, 0.5, null); c.fire(0, 4.4); },
  mill: function (c) { var wm = c.id === 0 || c.rg() < 0.5; c.put('b', wm ? 'watermill' : 'lumbermill', 0, 0, { w: 10 }, 0); c.sol(0, 0, 4.8); c.put('a', 'lumber', 5.6, 3.4, { w: 2.6 }, 0.4, null); c.put('a', 'lumber', 6.4, 1, { w: 2.6 }, 1.2, null); c.put('b', 'stump2', -5.4, 4, { w: 1.6 }, 0); c.put('a', 'stump', -6.6, 2.2, { w: 1.6 }, 0); c.put('b', 'pallet', 3, 6, { w: 2 }, 0.3, null); c.put('b', 'bucket', -2.4, 5.8, { w: 0.9 }, 0, null); c.put('b', 'crateo', 0.6, 6.4, { w: 1.5 }, 0.7, null); },
  archery: function (c) { c.put('b', 'archery', 0, 0, { w: 11 }, 0); c.sol(0, 0, 5.4); for (var i = -1; i <= 1; i++) c.put('a', 'target', i * 3, 8.6, { w: 2 }, 3.14, null); c.put('b', 'arrows', -5.4, 5.6, { w: 0.9 }, 0, null); c.put('a', 'rack', 5.6, 5.4, { w: 2.2 }, -0.4, null); c.put('b', 'fenceS', -7.2, 7.6, { w: 4.5 }, 1.57); c.put('b', 'fenceS', 7.2, 7.6, { w: 4.5 }, 1.57); },
  grove: function (c) { for (var i = 0; i < 3; i++) { var a = i * 2.1 + c.rg(), d = 2.6 + c.rg() * 2.2; if (NAT) { var gn = ['tC4', 'tP1', 'tC4', 'tP5']; c.nat(gn[(i + c.s.seed) % 4], Math.cos(a) * d, Math.sin(a) * d, 8 + c.rg() * 3, c.rg() * 6); c.nat(gn[(i + c.s.seed + 2) % 4], Math.cos(a + 0.9) * (d + 2.4), Math.sin(a + 0.9) * (d + 2.4), 5.5 + c.rg() * 2.5, c.rg() * 6); c.nat('bushF', Math.cos(a - 0.8) * (d + 1.9), Math.sin(a - 0.8) * (d + 1.9), 1.5 + c.rg() * 0.6, c.rg() * 6); c.rg(); } else c.put('b', i % 2 ? 'treesM' : 'treesL', Math.cos(a) * d, Math.sin(a) * d, { w: 7.5 + c.rg() * 2.5 }, c.rg() * 6); c.sol(Math.cos(a) * d, Math.sin(a) * d, 2.3); } c.put('b', 'stump2', 0.6, -0.4, { w: 1.5 }, 0); c.put('a', 'rock2', -4.6, -3.6, { w: 2.2 }, 1, null); },
  farm: function (c) { for (var i = 0; i < 6; i++) c.put('b', 'grain', (i % 3 - 1) * 3.6, (Math.floor(i / 3) - 0.5) * 3.8, { w: 3.4 }, 0, null); [-1, 1].forEach(function (k) { c.put('a', 'fence', k * 6.4, 0, { w: 6 }, 1.57, null); c.put('a', 'fence', 0, k * 4.6, { w: 6 }, 0, null); }); c.put('a', 'barrow', 4.6, 5.8, { w: 2.2 }, 0.6, null); c.put('a', 'sack', -4.4, 5.6, { w: 1.3 }, 0, null); }
};
function landmarksBuild(id) {
  var parent, sol, sites = SITES[id] || [], batch = new Batch(), extra = [], R = REGIONS[id];
  if (id === 0) { parent = new T.Group(); scene.add(parent); r0Objs.push(parent); parent.visible = REG === 0; sol = solids0; } else { parent = regGroups[id]; sol = regSolids[id]; }
  sites.forEach(function (s) { var f = SITE_FN[s.t]; if (f) f(siteCtx(s, batch, parent, sol, id, extra)); });
  // 언덕 꼭대기의 나무·바위
  (OBST[id] || []).forEach(function (m) { if (!m.mesa) return; var rg = rngOf(m.seed + 5), n = 1 + Math.floor(rg() * 3); for (var i = 0; i < n; i++) { var a = rg() * 6.283, d = rg() * m.r * 0.32, nm = rg() < 0.7 ? (rg() < 0.5 ? 'tree1' : 'tree2') : 'rock' + (1 + Math.floor(rg() * 5)); var mtx = m.x + Math.cos(a) * d, mtz = m.z + Math.sin(a) * d; if (NAT && nm.indexOf('tree') === 0) { var tn = nm === 'tree1' ? 'tP5' : 'tC4', tmd = NAT.m[tn], tsc = (5 + rg() * 3) / tmd.h; (batch.nat = batch.nat || []).push({ n: tn, p: parent, tint: id === 0 || id === 1 ? null : R.leaf, sh: 1, x: mtx, y: m.h + 0.05 - tmd.y0 * tsc - 0.08, z: mtz, ry: rg() * 6, s: tsc }); continue; } batch.add('a', nm, mtx, m.h + 0.05, mtz, rg() * 6, fitS('a', nm, nm.indexOf('tree') === 0 ? { h: 4 + rg() * 2.5 } : { w: 1.6 + rg() * 1.4 }), id === 0 || id === 1 || nm.indexOf('rock') === 0 ? null : R.leaf); } });
  // 연못의 연잎·물풀
  pondList(id).forEach(function (o, pi) { if (id === 5 || id === 9) return; var rg = rngOf(o.x * 7 + pi), i, a, d; for (i = 0; i < 4; i++) { a = rg() * 6.283; d = rg() * o.r * 0.6; batch.add('b', i % 2 ? 'lily' : 'lily2', o.x + Math.cos(a) * d, 0.09, o.z + Math.sin(a) * d, rg() * 6, fitS('b', i % 2 ? 'lily' : 'lily2', { w: 1.1 + rg() * 0.7 }), null); } for (i = 0; i < 6; i++) { a = rg() * 6.283; d = o.r * (0.9 + rg() * 0.12); batch.add('b', i % 2 ? 'reed' : 'reed2', o.x + Math.cos(a) * d, 0, o.z + Math.sin(a) * d, rg() * 6, fitS('b', i % 2 ? 'reed' : 'reed2', { h: 0.9 + rg() * 0.7 }), null); } });
  // 들판 꾸밈 (v1.6): 덤불·그루터기·작은 바위·버섯을 곳곳에 (부딪히지 않음)
  var drg = rngOf(8800 + id), rad = id === 0 ? WORLD_R - 6 : 94, r0 = id === 0 ? VILLAGE_R + 4 : 12, leafT = id === 0 || id === 1 ? null : R.leaf, capM = procMat('cap' + id, function () { return mat(id === 0 || id === 1 || id === 4 ? 0xd0402a : R.leaf); }), stemM = procMat('stem', function () { return mat(0xe8dcc0); }), dd = new T.Object3D();
  var natD = [], useN = !!NAT, lushD = id === 0 || id === 1 || id === 2 || id === 4, dN = 150 + (useN && lushD ? 130 : 0);
  function nput(n, x, z, w, sh) { var md = NAT.m[n], s = w / md.w; natD.push({ n: n, p: parent, tint: leafT, sh: sh, x: x, y: -md.y0 * s - 0.03, z: z, ry: drg() * 6.283, s: s }); }
  for (var di = 0; di < dN; di++) {
    var da = drg() * 6.283, dr = r0 + Math.sqrt(drg()) * (rad - r0), dx = Math.cos(da) * dr, dz = Math.sin(da) * dr, dk = drg();
    if (inObst(id, dx, dz, 1.5) || inPond(id, dx, dz) || (id === 0 && (Math.abs(dx) < 4 || Math.abs(dz) < 4)) || (id !== 0 && Math.hypot(dx, dz + 86) < 15)) continue;
    if (useN && di >= 150) { nput(dk < 0.5 ? 'fern' : 'plant', dx, dz, 1.1 + drg() * 0.9, 0); continue; } // 풀 지역에는 고사리·풀·꽃을 더
    if (useN && dk < 0.34) nput('bushF', dx, dz, 1.7 + drg() * 1.3, 0);
    else if (useN && dk >= 0.5 && dk < 0.78) nput('rk2', dx, dz, 0.8 + drg() * 1.2, 0);
    else if (dk < 0.34) batch.add('b', drg() < 0.5 ? 'treesM' : 'treesL', dx, -0.15, dz, drg() * 6, fitS('b', 'treesM', { w: 1.1 + drg() * 0.9 }), leafT); // 작게 줄인 나무 무리 = 덤불
    else if (dk < 0.5) batch.add(drg() < 0.5 ? 'a' : 'b', drg() < 0.5 ? 'stump' : 'stump2', dx, 0, dz, drg() * 6, fitS('a', 'stump', { w: 1 + drg() * 0.6 }), leafT);
    else if (dk < 0.78) { var rn = 'rock' + (1 + Math.floor(drg() * 5)); batch.add('a', rn, dx, 0, dz, drg() * 6, fitS('a', rn, { w: 0.7 + drg() * 1.1 }), null); }
    else for (var mi = 0; mi < 3; mi++) { var mx = dx + (drg() - 0.5) * 1.1, mz = dz + (drg() - 0.5) * 1.1, mh = 0.3 + drg() * 0.35; dd.position.set(mx, mh / 2, mz); dd.rotation.set(0, 0, 0); dd.scale.set(0.07, mh, 0.07); dd.updateMatrix(); batch.proc(PG.cyl, stemM, dd.matrix); dd.position.set(mx, mh, mz); dd.scale.set(0.3 + drg() * 0.2, 0.2, 0.3 + drg() * 0.2); dd.updateMatrix(); batch.proc(PG.cap, capM, dd.matrix); }
  }
  if (batch.nat) natD = natD.concat(batch.nat); if (natD.length) natBuild(natD);
  batch.build(parent); aoBlobs(parent, extra);
}
function landmarksTry() {
  if (!ENV || NAT_ST === 0 || !PACK.b || !PACK.d || !T.BufferGeometryUtils) return;
  var ids = [0].concat(Object.keys(regGroups).map(Number));
  ids.forEach(function (id) { if (LM_DONE[id]) return; LM_DONE[id] = 1; try { obstPlan(id); landmarksBuild(id); } catch (e) { if (window.console) console.warn('landmark', id, e); } });
}
(function () { var g = new T.Group(); terrainBuild(g, 0, solids0); scene.add(g); r0Objs.push(g); g.visible = REG === 0; })();
function floatStep() { for (var i = 0; i < FLOATS.length; i++) { var g = FLOATS[i]; if (!g.parent || !g.parent.visible) continue; g.position.y = Math.sin(tNow * 0.7 + g.userData.ph) * 0.7; g.rotation.y = tNow * 0.08 + g.userData.ph; } }

// ───────── v1.4 (2): ✨ 스킬 효과 그림 — 마법진·충격파·불기둥·얼음 가시·번개·별똥별·화살비·칼바람·어둠 소용돌이 ─────────
var fx2 = [], FXT = {}, FXG = {};
FXT.rune = canvasTex(256, 256, function (g, w) {
  var c = w / 2, i, a; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
  g.lineWidth = 6; g.beginPath(); g.arc(c, c, 120, 0, 6.283); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(c, c, 108, 0, 6.283); g.stroke(); g.beginPath(); g.arc(c, c, 74, 0, 6.283); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(c, c, 30, 0, 6.283); g.stroke();
  g.lineWidth = 3; for (var t = 0; t < 2; t++) { g.beginPath(); for (i = 0; i <= 3; i++) { a = t * Math.PI / 3 + i * 2.094 - 1.571; g[i ? 'lineTo' : 'moveTo'](c + Math.cos(a) * 106, c + Math.sin(a) * 106); } g.stroke(); }
  var rg = rngOf(12); for (i = 0; i < 12; i++) { a = i / 12 * 6.283 + 0.26; g.save(); g.translate(c + Math.cos(a) * 91, c + Math.sin(a) * 91); g.rotate(a + 1.571); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-5, -7); g.lineTo(rg() * 10 - 5, 0); g.lineTo(-5 + rg() * 10, 7); if (rg() < 0.5) { g.moveTo(-6, 0); g.lineTo(6, rg() * 6 - 3); } g.stroke(); g.restore(); }
  for (i = 0; i < 6; i++) { a = i / 6 * 6.283; g.beginPath(); g.arc(c + Math.cos(a) * 52, c + Math.sin(a) * 52, 5, 0, 6.283); g.fill(); }
});
FXT.flare = canvasTex(128, 128, function (g, w) { var c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.7)'); gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); [[1, 0.06], [0.06, 1]].forEach(function (s) { g.save(); g.translate(c, c); g.scale(s[0], s[1]); var q = g.createRadialGradient(0, 0, 0, 0, 0, c); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, c, 0, 6.283); g.fill(); g.restore(); }); });
FXT.smoke = canvasTex(64, 64, function (g) { var rg = rngOf(5); for (var i = 0; i < 9; i++) { var x = 18 + rg() * 28, y = 18 + rg() * 28, r = 10 + rg() * 12, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } });
FXT.crescent = canvasTex(256, 256, function (g) { g.beginPath(); g.arc(128, 128, 118, -1.25, 1.25); g.arc(96, 128, 112, 1.02, -1.02, true); g.closePath(); var q = g.createRadialGradient(128, 128, 60, 128, 128, 120); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.75, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fill(); });
FXT.ring = canvasTex(128, 128, function (g) { var q = g.createRadialGradient(64, 64, 34, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.72, 'rgba(255,255,255,.25)'); q.addColorStop(0.9, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
FXT.streak = canvasTex(64, 128, function (g) { var rg = rngOf(8); for (var i = 0; i < 26; i++) { var x = rg() * 64, y = rg() * 128, h = 20 + rg() * 60, q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,' + (0.3 + rg() * 0.6) + ')'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, y, 1.5 + rg() * 3, h); g.fillRect(x, y - 128, 1.5 + rg() * 3, h); } });
FXT.streak.wrapS = FXT.streak.wrapT = T.RepeatWrapping;
FXT.spiral = canvasTex(256, 256, function (g) { g.lineCap = 'round'; for (var k = 0; k < 4; k++) for (var i = 0; i < 60; i++) { var t = i / 60, a = k * 1.571 + t * 5.2, r = 8 + t * 112; g.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - t)) + ')'; g.lineWidth = 3 + t * 12; g.beginPath(); g.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.lineTo(128 + Math.cos(a + 0.1) * (r + 2), 128 + Math.sin(a + 0.1) * (r + 2)); g.stroke(); } });
FXG.plane = new T.PlaneGeometry(2, 2, 10, 10); FXG.plane.rotateX(-Math.PI / 2);
FXG.dome = new T.SphereGeometry(1, 18, 8, 0, 6.283, 0, Math.PI / 2);
FXG.tube = new T.CylinderGeometry(1, 1, 1, 18, 1, true);
FXG.cone = new T.ConeGeometry(0.42, 1, 5); FXG.cone.translate(0, 0.5, 0);
FXG.ball = new T.SphereGeometry(1, 12, 9);
FXG.seg = new T.CylinderGeometry(0.08, 0.08, 1, 5); FXG.seg.translate(0, 0.5, 0);
FXG.arrow = new T.BoxGeometry(0.07, 1.7, 0.07);
function fxMat(tex, col, op, add) { return new T.MeshBasicMaterial({ map: tex || null, color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: add === false ? T.NormalBlending : T.AdditiveBlending, fog: false }); }
function fxAdd(m, life, upd) { scene.add(m); fx2.push({ m: m, t: 0, life: life, upd: upd }); return m; }
function fx2Step(dt) {
  FXT.streak.offset.y -= dt * 1.6;
  for (var i = fx2.length - 1; i >= 0; i--) { var o = fx2[i]; o.t += dt; var k = Math.min(1, o.t / o.life); o.upd(o.m, k, dt, o); if (k >= 1) { scene.remove(o.m); o.m.traverse(function (x) { if (x.material && x.material.dispose) x.material.dispose(); }); fx2.splice(i, 1); } }
}
function ease(k) { return 1 - (1 - k) * (1 - k) * (1 - k); }
function fxRune(x, z, r, col, life) { var m = new T.Mesh(FXG.plane, fxMat(FXT.rune, col, 0.7)); m.position.set(x, 0.16, z); m.rotation.y = Math.random() * 6; fxAdd(m, life || 0.8, function (o, k, dt) { var s = r * (0.35 + 0.65 * Math.min(1, k * 5)); o.scale.set(s, 1, s); o.rotation.y += dt * 1.4; o.material.opacity = 0.7 * (k < 0.55 ? 1 : (1 - k) / 0.45); }); }
function fxShock(x, z, r, col, life) {
  var m = new T.Mesh(FXG.plane, fxMat(FXT.ring, col, 0.8)); m.position.set(x, 0.2, z); fxAdd(m, life || 0.45, function (o, k) { var s = r * (0.2 + 0.95 * ease(k)); o.scale.set(s, 1, s); o.material.opacity = 0.8 * (1 - k); });
  var d = new T.Mesh(FXG.dome, fxMat(null, col, 0.2)); d.position.set(x, 0, z); fxAdd(d, (life || 0.45) * 0.85, function (o, k) { var s = r * (0.25 + 0.7 * ease(k)); o.scale.set(s, s * 0.8, s); o.material.opacity = 0.2 * (1 - k); });
}
function fxFlare(x, y, z, col, size, life) { var s = new T.Sprite(new T.SpriteMaterial({ map: FXT.flare, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.85, fog: false })); s.position.set(x, y, z); fxAdd(s, life || 0.4, function (o, k, dt) { var q = size * (0.45 + 0.75 * ease(k)); o.scale.set(q, q, 1); o.material.rotation += dt * 2.5; o.material.opacity = 0.85 * (1 - k * k); }); }
function fxSmoke(x, y, z, n, col, spread) {
  var g = new T.Group(); for (var i = 0; i < n; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: FXT.smoke, color: col, transparent: true, depthWrite: false, opacity: 0.55 })), a = Math.random() * 6.283, d = Math.random() * spread; s.position.set(x + Math.cos(a) * d, y + Math.random(), z + Math.sin(a) * d); s.userData = { vx: Math.cos(a) * 0.8, vy: 1.4 + Math.random() * 1.8, vz: Math.sin(a) * 0.8, s: 1.6 + Math.random() * 1.4 }; g.add(s); }
  fxAdd(g, 1.1, function (o, k, dt) { for (var j = 0; j < o.children.length; j++) { var c = o.children[j], u = c.userData; c.position.x += u.vx * dt; c.position.y += u.vy * dt; c.position.z += u.vz * dt; var q = u.s * (1 + k * 1.8); c.scale.set(q, q, 1); c.material.opacity = 0.55 * (1 - k); } });
}
function fxPillar(x, z, r, h, col, life) { var m = new T.Mesh(FXG.tube, fxMat(FXT.streak, col, 0.55)); m.position.set(x, h / 2, z); fxAdd(m, life || 0.6, function (o, k) { var q = r * (0.6 + 0.4 * Math.sin(k * Math.PI)); o.scale.set(q, h, q); o.material.opacity = 0.55 * Math.sqrt(Math.sin(k * Math.PI)); }); var c = new T.Mesh(FXG.tube, fxMat(null, col, 0.16)); c.position.set(x, h / 2, z); fxAdd(c, (life || 0.6) * 0.8, function (o, k) { var q = r * 0.55; o.scale.set(q, h, q); o.material.opacity = 0.16 * (1 - k); }); }
function fxShards(x, z, r, n, col, h) {
  var g = new T.Group(), mt = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 }); for (var i = 0; i < n; i++) { var c = new T.Mesh(FXG.cone, mt), a = i / n * 6.283 + Math.random() * 0.4, d = r * (0.25 + Math.random() * 0.7); c.position.set(x + Math.cos(a) * d, 0, z + Math.sin(a) * d); c.rotation.set(Math.cos(a) * 0.35, Math.random() * 6, -Math.sin(a) * 0.35 + (Math.random() - 0.5) * 0.3); c.userData.h = h * (0.6 + Math.random() * 0.8); c.userData.w = 0.8 + Math.random() * 0.9; g.add(c); }
  fxAdd(g, 0.75, function (o, k) { var s = k < 0.14 ? k / 0.14 : k > 0.7 ? (1 - k) / 0.3 : 1; for (var j = 0; j < o.children.length; j++) { var c = o.children[j]; c.scale.set(c.userData.w, Math.max(0.01, c.userData.h * s), c.userData.w); } });
}
function fxSlashRing(x, z, r, col, y) { for (var t = 0; t < 2; t++) { var m = new T.Mesh(FXG.plane, fxMat(FXT.crescent, col, 0.85)); m.position.set(x, (y || 1.2) + t * 0.5, z); m.rotation.y = t * Math.PI + P.rot; m.scale.set(r * 1.1, 1, r * 1.1); fxAdd(m, 0.34, function (o, k, dt) { o.rotation.y -= dt * 22; o.material.opacity = 0.85 * (1 - k * k); }); } }
function fxMeteor(x, z, col, r, delay) {
  var g = new T.Group(), b = new T.Mesh(FXG.ball, new T.MeshBasicMaterial({ color: col })); b.scale.setScalar(Math.max(0.6, r * 0.14)); g.add(b); glow(g, col, 4, 0).material.opacity = 0.6; var sx = x + 10, sz = z + 6; g.position.set(sx, 30, sz); g.visible = false;
  fxAdd(g, 0.26 + (delay || 0), function (o, k, dt, rec) { var t = rec.t - (delay || 0); if (t < 0) return; o.visible = true; var q = Math.min(1, t / 0.26); o.position.set(sx + (x - sx) * q, 30 - 29.2 * q, sz + (z - sz) * q); if (q >= 1 && !rec.done) { rec.done = 1; fxShock(x, z, r * 1.1, col, 0.5); fxFlare(x, 1.2, z, col, r * 1.2, 0.35); fxSmoke(x, 0.8, z, 5, 0x3a3038, r * 0.4); shake = Math.max(shake, 0.22); } });
}
function fxArrowRain(x, z, r, col) {
  var g = new T.Group(), mt = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 }); for (var i = 0; i < 26; i++) { var c = new T.Mesh(FXG.arrow, mt), a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; c.userData = { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, t0: Math.random() * 0.4 }; c.rotation.z = 0.25; c.visible = false; g.add(c); }
  fxAdd(g, 0.72, function (o, k, dt, rec) { for (var j = 0; j < o.children.length; j++) { var c = o.children[j], u = c.userData, t = (rec.t - u.t0) / 0.22; c.visible = t > 0 && t < 1.35; if (c.visible) c.position.set(u.x + (1 - Math.min(1, t)) * 3.4, Math.max(0.6, 15 * (1 - t)), u.z); } });
}
function fxLightning(x, z, col) {
  var g = new T.Group(), mt = fxMat(null, col, 0.95), up = new T.Vector3(0, 1, 0), a = new T.Vector3(x + (Math.random() - 0.5) * 3, 26, z + (Math.random() - 0.5) * 3), b = new T.Vector3(), d = new T.Vector3();
  for (var i = 1; i <= 8; i++) { var t = i / 8; b.set(x + (i < 8 ? (Math.random() - 0.5) * 2.4 : 0), 26 * (1 - t), z + (i < 8 ? (Math.random() - 0.5) * 2.4 : 0)); d.copy(b).sub(a); var len = d.length(), s = new T.Mesh(FXG.seg, mt); s.position.copy(a); s.quaternion.setFromUnitVectors(up, d.normalize()); s.scale.set(1.6, len, 1.6); g.add(s); a.copy(b); }
  fxAdd(g, 0.24, function (o, k) { o.visible = k < 0.35 || (k > 0.5 && k < 0.8); mt.opacity = 0.95 * (1 - k * 0.5); }); fxFlare(x, 1, z, col, 4.5, 0.3);
}
function fxVortex(x, z, r, col, life) { var m = new T.Mesh(FXG.plane, fxMat(FXT.spiral, col, 0.8)); m.position.set(x, 0.22, z); fxAdd(m, life || 0.7, function (o, k, dt) { var s = r * (1.15 - 0.6 * k); o.scale.set(s, 1, s); o.rotation.y -= dt * 7; o.material.opacity = 0.8 * Math.sin(k * Math.PI); }); var d = new T.Mesh(FXG.plane, fxMat(FXT.ring, 0x120818, 0.6, false)); d.position.set(x, 0.18, z); fxAdd(d, life || 0.7, function (o, k) { var s = r * 1.1; o.scale.set(s, 1, s); o.material.opacity = 0.6 * Math.sin(k * Math.PI); }); }
function nearMobs(x, z, r, n) { return mobs.filter(function (m) { return !m.dead && Math.hypot(m.x - x, m.z - z) < r; }).slice(0, n); }
// 스킬마다 어울리는 그림을 고름
function skillArt(s, cx, cz, c, rr, fire, ice, zap, dark, holy) {
  if (opt.gfx === 'low') { fxRune(cx, cz, Math.max(2.4, rr), c, 0.6); return; }
  var melee = JOBS[C.job].melee, big = s.cd >= 14;
  fxRune(P.x, P.z, 2.3, c, 0.65);
  if (s.k === 'buff') { fxPillar(P.x, P.z, 1.5, 9, holy ? 0xffd97a : c, 0.9); fxFlare(P.x, 2.4, P.z, c, 5, 0.5); return; }
  if (s.k === 'nova' || s.k === 'blast') fxRune(cx, cz, Math.max(2.6, rr * 1.05), c, big ? 1 : 0.75);
  if (fire) { fxPillar(cx, cz, rr * 0.5, 10, 0xff6a2a, 0.6); fxSmoke(cx, 1.5, cz, 6, 0x3a2c2c, rr * 0.5); if (s.k === 'blast') fxMeteor(cx, cz, 0xff8a3a, rr); else fxShock(cx, cz, rr, 0xff8a3a, 0.45); }
  else if (ice) { fxShards(cx, cz, rr, big ? 16 : 10, 0xbfefff, 2.6); fxShock(cx, cz, rr, 0x9fe8ff, 0.5); }
  else if (zap) nearMobs(P.x, P.z, s.r || 14, 8).forEach(function (m) { fxLightning(m.x, m.z, 0xfff27a); });
  else if (dark) { fxVortex(cx, cz, Math.max(3, rr), 0x9a5aff, 0.7); fxSmoke(cx, 1, cz, 5, 0x2a1a40, rr * 0.5); if (melee) fxSlashRing(P.x, P.z, Math.max(3, rr), 0xb070ff); }
  else if (s.k === 'nova' && melee) { fxSlashRing(P.x, P.z, rr, c); fxShock(cx, cz, rr, c, 0.4); }
  else if (s.k === 'blast' && C.job === 'archer') { fxArrowRain(cx, cz, rr, 0xffe9b0); fxShock(cx, cz, rr, 0xffe9b0, 0.6); }
  else if (s.k === 'blast') fxMeteor(cx, cz, c, rr);
  else if (s.k === 'chain') nearMobs(P.x, P.z, s.r || 14, 6).forEach(function (m) { fxFlare(m.x, 1.4, m.z, c, 3.2, 0.3); });
  else if (s.k === 'dash' || s.k === 'blink') { fxSlashRing(cx, cz, 3.6, c); fxFlare(cx, 1.5, cz, c, 4, 0.35); }
  else fxShock(cx, cz, rr, c, 0.45);
}
function ultArt(s, cx, cz, col, rr, c2) {
  if (c2 === 0xffffff) c2 = col; if (opt.gfx === 'low') { fxRune(cx, cz, rr * 1.4, c2, 1); return; }
  fxRune(cx, cz, rr * 1.5, c2, 1.3); fxRune(cx, cz, rr * 0.8, col, 1.1); fxShock(cx, cz, rr * 1.35, c2, 0.6); fxFlare(cx, 3, cz, c2, Math.min(16, rr * 1.4), 0.55);
  var melee = JOBS[C.job].melee, n = s.n;
  if (s.k === 'buff') fxPillar(P.x, P.z, 2.2, 16, c2, 1.2);
  else if (s.k === 'chain') nearMobs(P.x, P.z, s.r || 26, 10).forEach(function (m) { fxLightning(m.x, m.z, c2); });
  else if (s.k === 'blink') { fxSlashRing(cx, cz, 5, c2); fxSlashRing(cx, cz, 7.5, col, 1.8); }
  else if (s.k === 'blast') { for (var i = 0; i < 4; i++) fxMeteor(cx + (i ? Math.cos(i * 2.1) * rr * 0.5 : 0), cz + (i ? Math.sin(i * 2.1) * rr * 0.5 : 0), i % 2 ? col : c2, rr * (i ? 0.6 : 1), i * 0.09); fxPillar(cx, cz, rr * 0.4, 18, c2, 0.8); }
  else { if (/대지|지진|얼|눈보라|혜성|장막|그물/.test(n)) fxShards(cx, cz, rr, 22, c2, 4.2); else if (/어둠|그림자|독|영혼|암흑|죽음|사신|블랙홀|차원|밤/.test(n)) fxVortex(cx, cz, rr * 1.2, c2, 1); else fxPillar(cx, cz, rr * 0.45, 18, c2, 0.8); if (melee) { fxSlashRing(P.x, P.z, rr, c2); fxSlashRing(P.x, P.z, rr * 0.7, col, 2); } }
}

// ───────── v1.4 (3): 😀 표정과 새 동작 — 눈썹·입 표정, 맞을 때·물약·줍기·점프·주문·앉아 쉬기 ─────────
var FACES = {}, faceG = null;
function faceTex(n) {
  if (FACES[n]) return FACES[n];
  return (FACES[n] = canvasTex(128, 96, function (g) {
    g.lineCap = 'round'; g.lineJoin = 'round'; var brow = '#3a2418', lip = '#4a1c14';
    function ln(x1, y1, x2, y2, w, c) { g.strokeStyle = c || brow; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    function arc(x, y, r, a, b, w, c) { g.strokeStyle = c || lip; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }
    if (n === 'smile') { arc(64, 62, 11, 0.5, 2.64, 3.6); }
    else if (n === 'happy') { ln(12, 17, 26, 12, 4); ln(26, 12, 40, 17, 4); ln(88, 17, 102, 12, 4); ln(102, 12, 116, 17, 4); g.fillStyle = '#6a1e1e'; g.beginPath(); g.arc(64, 62, 14, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#ff9a9a'; g.beginPath(); g.arc(64, 71, 6, 0, Math.PI); g.fill(); arc(64, 62, 14, 0, Math.PI, 2.5); ln(50, 62, 78, 62, 2.5, lip); }
    else if (n === 'angry') { ln(8, 9, 42, 21, 6.5); ln(120, 9, 86, 21, 6.5); g.fillStyle = '#fff'; g.fillRect(52, 64, 24, 9); g.strokeStyle = lip; g.lineWidth = 2.6; g.strokeRect(52, 64, 24, 9); ln(60, 64, 60, 73, 1.6, lip); ln(68, 64, 68, 73, 1.6, lip); }
    else if (n === 'hurt') { ln(10, 21, 42, 10, 5.5); ln(118, 21, 86, 10, 5.5); g.fillStyle = '#6a1e1e'; g.beginPath(); g.ellipse(64, 70, 8, 10, 0, 0, 6.283); g.fill(); g.strokeStyle = lip; g.lineWidth = 2.4; g.stroke(); }
    else if (n === 'wow') { arc(26, 16, 14, 3.6, 5.8, 4, brow); arc(102, 16, 14, 3.6, 5.8, 4, brow); g.fillStyle = '#6a1e1e'; g.beginPath(); g.ellipse(64, 70, 6, 8, 0, 0, 6.283); g.fill(); }
    else if (n === 'sleepy') { ln(12, 24, 40, 24, 4.5); ln(88, 24, 116, 24, 4.5); arc(64, 72, 5, 0, 6.283, 2.6); g.fillStyle = '#9fdcff'; g.font = 'bold 20px sans-serif'; g.fillText('z', 106, 60); g.font = 'bold 14px sans-serif'; g.fillText('z', 118, 46); }
    else if (n === 'sad') { ln(10, 12, 40, 22, 5); ln(118, 12, 88, 22, 5); arc(64, 80, 11, 3.67, 5.76, 3.6); }
  }));
}
function faceAdd(u) { var hd = u.bone && u.bone.head; if (!hd) return; var m = new T.Mesh(faceG || (faceG = new T.PlaneGeometry(0.62, 0.465)), new T.MeshBasicMaterial({ map: faceTex('smile'), transparent: true, depthWrite: false })); m.position.set(0, 0.4, 0.545); m.renderOrder = 3; hd.add(m); u.face = m; u.faceN = 'smile'; u.faceBase = 'smile'; u.faceT = 0; }
function faceShow(u, n) { if (u.faceN !== n) { u.faceN = n; u.face.material.map = faceTex(n); } }
function setFace(u, n, t) { if (!u || !u.face) return; u.faceT = t; faceShow(u, n); } // t초 동안만 그 표정
function faceStep(u, dead, dt) {
  if (!u.face) return; var base = dead ? 'sad' : u.rest ? 'sleepy' : u.low ? 'hurt' : 'smile';
  if (u.faceT > 0 && !dead) { u.faceT -= dt; if (u.faceT > 0) return; }
  u.faceT = 0; faceShow(u, base);
}
function heroDo(u, name, sp, face, ft) { if (!u || !u.glb || u.curN === 'die' || !MDL[u.glb] || !MDL[u.glb].clips[name]) { if (u && face) setFace(u, face, ft || 1); return false; } aPlay(u, name, { once: 1, sp: sp || 1, fade: 0.06 }); if (face) setFace(u, face, ft || 1); return true; }
var EMO_AN = [['cheer', 'happy'], ['jump', 'happy'], ['wave', 'smile'], ['hit2', 'wow'], ['wave', 'happy'], ['cheer', 'happy']];
var restT = 0;
function animStep(dt) {
  if (!P.mesh) return; var u = P.mesh.userData, busy = P.moving || P.dead > 0 || P.atkCd > 0 || P.swing > 0 || P.riding || EGG.carry || (P.lastHurt != null && P.lastHurt < 6);
  restT = busy ? 0 : restT + dt; u.rest = restT > 14 && SAFE_HERE(); u.low = !P.dead && P.hp < P.st.maxHp * 0.3;
}
function SAFE_HERE() { for (var i = 0; i < mobs.length; i++) { var m = mobs[i]; if (!m.dead && m.state === 'chase' && Math.hypot(m.x - P.x, m.z - P.z) < 16) return false; } return true; }
// ───────── v2.0: 그래픽 대개편 — 칠한 땅 · 진짜 하늘(해·구름·별) · 먼 산 · 지역별 빛 ─────────
// ── 무늬 그림 한 장: 이음새 없이 반복되는 얼룩 무늬 (R·G = 구름 같은 얼룩, B = 금 가는 무늬용)
function gpTex() {
  if (gpTex.t) return gpTex.t;
  var N = 256, d = new Uint8Array(N * N * 4), sd = 911;
  function rn() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
  function layer(per) { var g = new Float32Array(per * per), i; for (i = 0; i < g.length; i++) g[i] = rn(); return function (x, y) { var fx = x * per / N, fy = y * per / N, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); var x1 = (x0 + 1) % per, y1 = (y0 + 1) % per; x0 %= per; y0 %= per; return (g[y0 * per + x0] * (1 - tx) + g[y0 * per + x1] * tx) * (1 - ty) + (g[y1 * per + x0] * (1 - tx) + g[y1 * per + x1] * tx) * ty; }; }
  for (var ch = 0; ch < 3; ch++) {
    var L = [layer(4), layer(8), layer(16), layer(32), layer(64)], w = [0.42, 0.26, 0.16, 0.1, 0.06];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var v = 0; for (var k = 0; k < 5; k++) v += L[k](x, y) * w[k]; v = (v - 0.5) * 1.7 + 0.5; d[(y * N + x) * 4 + ch] = Math.max(0, Math.min(255, Math.round(v * 255))); }
  }
  for (var i = 3; i < d.length; i += 4) d[i] = 255;
  var t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (gpTex.t = t);
}
// ── 땅 칠하기: 한 가지 색이던 땅에 짙은 곳·밝은 곳·잔무늬를 넣고, 언덕 위는 밝게. 지역에 따라 모래 물결이나 빛나는 금
function gStyle(id) {
  var lush = { a: [0.6, 0.8, 0.58], b: [1.26, 1.2, 0.7], d: 0x8a6c44 };
  return ({ 0: lush, 1: lush, 2: { a: [0.6, 0.86, 0.7], b: [1.15, 1.5, 1.0], d: 0x2f5a34, e: 0x3affb0, v: 0.4 }, 3: { a: [0.7, 0.7, 0.8], b: [1.22, 1.12, 0.95] }, 4: { a: [0.8, 0.84, 0.6], b: [1.18, 1.12, 0.82], d: 0x9a7a3c },
    5: { a: [0.66, 0.58, 0.74], b: [1.4, 0.86, 0.9], e: 0xff2a3a, v: 0.55 }, 6: { a: [0.82, 0.82, 0.76], b: [1.13, 1.1, 0.96] }, 7: { a: [0.78, 0.72, 0.92], b: [1.2, 1.1, 1.14], rip: 1 },
    8: { a: [0.7, 0.7, 0.86], b: [1.22, 1.16, 1.34], e: 0x8a6aff, v: 0.3 }, 9: { a: [0.56, 0.52, 0.52], b: [1.3, 0.95, 0.8], e: 0xff6a1a, v: 1.5 },
    10: { a: [0.7, 0.6, 0.9], b: [1.5, 1.0, 1.6], e: 0xff5ad0, v: 0.9 }, 11: { a: [0.8, 0.8, 1.0], b: [2.2, 2.2, 3.0], e: 0x3adfff, v: 1.1 } })[id] || { a: [0.76, 0.78, 0.8], b: [1.16, 1.14, 1.1] };
}
function groundPaint(m, id) {
  var st = gStyle(id); (groundPaint.list || (groundPaint.list = [])).push(m);
  m.customProgramCacheKey = function () { return 'gp' + id + (opt.gfx === 'low' ? 'L' : 'H'); };
  m.onBeforeCompile = function (sh) {
    terrUni(sh); if (opt.gfx === 'low') return; // 「가볍게」 단계에서는 칠하지 않은 땅 (폰이 덜 힘듦)
    sh.uniforms.uGN = { value: gpTex() }; sh.uniforms.uGA = { value: new T.Vector3(st.a[0], st.a[1], st.a[2]) }; sh.uniforms.uGB = { value: new T.Vector3(st.b[0], st.b[1], st.b[2]) };
    sh.uniforms.uGE = { value: new T.Color(st.e || 0) }; sh.uniforms.uGS = { value: new T.Vector3(st.v || 0, st.rip || 0, st.d ? 1 : 0) }; sh.uniforms.uGD = { value: new T.Color(st.d || 0) }; sh.uniforms.uGV = { value: id === 0 ? VILLAGE_R : 0 };
    sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 gw4 = modelMatrix * vec4( position, 1.0 ); vGW = vec3( gw4.x, terrH( gw4.xz ), gw4.z ); }');
    sh.fragmentShader = 'uniform float uGV; uniform vec3 uGD; uniform sampler2D uGN; uniform vec3 uGA; uniform vec3 uGB; uniform vec3 uGE; uniform vec3 uGS; varying vec3 vGW;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\nvec2 gp = vGW.xz; vec3 nA = texture2D( uGN, gp * 0.0085 ).rgb; vec3 nB = texture2D( uGN, gp * 0.037 + nA.rg * 0.2 ).rgb; vec3 nC = texture2D( uGN, gp * 0.19 ).rgb;\nfloat pa = smoothstep( 0.42, 0.6, nA.r * 0.6 + nB.g * 0.4 ); float pb = smoothstep( 0.5, 0.68, nA.g * 0.55 + nB.r * 0.45 );\nvec3 gc = diffuseColor.rgb; gc = mix( gc, gc * uGA, pa ); gc = mix( gc, gc * uGB, pb * ( 1.0 - pa * 0.6 ) ); gc = mix( gc, uGD * ( 0.8 + 0.4 * nC.g ), smoothstep( 0.58, 0.68, nA.b * 0.55 + nB.g * 0.45 ) * uGS.z * 0.85 ); gc *= 0.84 + 0.32 * nC.r; gc *= 1.0 + clamp( vGW.y, -3.0, 4.0 ) * 0.05;\ngc *= 1.0 + uGS.y * ( 0.12 * sin( gp.x * 1.1 + gp.y * 0.4 + nB.r * 7.0 ) + 0.2 * sin( gp.x * 0.22 - gp.y * 0.13 + nA.r * 11.0 ) );\nif ( uGV > 0.0 ) { float gr = length( gp ); float pl = 1.0 - smoothstep( uGV - 0.6, uGV, gr ); vec2 tt = gp * 0.62; tt.x += floor( tt.y ) * 0.5; vec2 tf = fract( tt ); vec2 ti = floor( tt ); float th = fract( sin( dot( ti, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); float tl2 = smoothstep( 0.0, 0.07, tf.x ) * ( 1.0 - smoothstep( 0.93, 1.0, tf.x ) ) * smoothstep( 0.0, 0.09, tf.y ) * ( 1.0 - smoothstep( 0.91, 1.0, tf.y ) ); vec3 stone = vec3( 0.62, 0.59, 0.56 ) * ( 0.82 + 0.3 * th ) * ( 0.9 + 0.2 * nC.g ) * mix( 0.55, 1.0, tl2 ); stone = mix( stone, stone * vec3( 1.12, 1.0, 0.82 ), step( 0.8, th ) ); gc = mix( gc, stone, pl * 0.92 ); }\nfloat gvn = ( 1.0 - smoothstep( 0.0, 0.035, abs( nB.b - 0.5 ) ) ) * smoothstep( 0.3, 0.55, nA.b ) * uGS.x; gc *= 1.0 - min( gvn, 1.0 ) * 0.5; diffuseColor.rgb = gc;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGE * gvn ; if ( uGS.y > 0.0 ) totalEmissiveRadiance += vec3( 0.8, 0.9, 1.0 ) * uGS.y * smoothstep( 0.8, 0.86, texture2D( uGN, gp * 0.9 ).b );');
  };
  return m;
}
// ── 하늘: 색이 층층이 바뀌고, 해와 햇무리, 흘러가는 구름, 어두운 곳에는 반짝이는 별
function skyPal(id) {
  var c = skyPal.c || (skyPal.c = {}); if (c[id]) return c[id];
  var o, W = new T.Color(0xffffff);
  if (id === 0) o = { fog: 0x8f8fd6, mid: 0x5468cc, top: 0x1b2878, sun: 0xffd6a0, cl: 0xffe4dc, cld: 0x8f86cc, cov: 0.5, star: 0.3, gr: 0x3f7a44 };
  else {
    var R = REGIONS[id], f = new T.Color(R.fog), lf = new T.Color(R.leaf), l = f.r * 0.3 + f.g * 0.59 + f.b * 0.11, fog = f.clone().lerp(lf, 0.1).lerp(W, l < 0.2 ? 0.06 : 0.13);
    o = { fog: fog.getHex(), mid: fog.clone().multiplyScalar(0.7).lerp(lf, 0.08).getHex(), top: fog.clone().multiplyScalar(0.28).getHex(), sun: lf.clone().lerp(W, 0.5).getHex(), cl: fog.clone().lerp(W, 0.5).getHex(), cld: fog.clone().multiplyScalar(0.78).getHex(), cov: l < 0.2 ? 0.56 : 0.5, star: l < 0.3 ? 1 : 0.12, gr: R.ground };
  }
  return (c[id] = o);
}
var SKYU = { uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uHz: { value: new T.Color() }, uSunC: { value: new T.Color() }, uCl: { value: new T.Color() }, uCld: { value: new T.Color() }, uSun: { value: new T.Vector3(-0.72, 0.3, 0.54).normalize() }, uN: { value: gpTex() }, uT: { value: 0 }, uCov: { value: 0.5 }, uStar: { value: 0 }, uNight: { value: 0 } };
var skyDome = new T.Mesh(new T.SphereGeometry(100, 32, 16), new T.ShaderMaterial({ uniforms: SKYU, side: T.BackSide, depthTest: false, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * vec4( ( viewMatrix * vec4( position, 0.0 ) ).xyz, 1.0 ); }',
  fragmentShader: 'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHz; uniform vec3 uSunC; uniform vec3 uCl; uniform vec3 uCld; uniform vec3 uSun; uniform sampler2D uN; uniform float uT; uniform float uCov; uniform float uStar; uniform float uNight; varying vec3 vD;\n' +
    'void main(){ vec3 d = normalize( vD ); float y = d.y; vec3 c = mix( uHz, uMid, smoothstep( 0.0, 0.3, y ) ); c = mix( c, uTop, smoothstep( 0.22, 0.9, y ) );\n' +
    'float sd = max( dot( d, uSun ), 0.0 ); float day = 1.0 - uNight; c += uSunC * ( pow( sd, 5.0 ) * 0.3 + pow( sd, 40.0 ) * 0.45 ) * day * smoothstep( -0.1, 0.1, y );\n' +
    'c += uSunC * smoothstep( 0.9972, 0.9984, sd ) * 1.3 * day;\n' +
    'vec2 cu = d.xz / ( max( y, 0.0 ) + 0.2 ) * 0.11 + uT * vec2( 0.0022, 0.0009 ); float n = texture2D( uN, cu ).r * 0.64 + texture2D( uN, cu * 2.9 + 0.31 ).g * 0.36; float n2 = texture2D( uN, cu + uSun.xz * 0.012 ).r * 0.64 + texture2D( uN, ( cu + uSun.xz * 0.012 ) * 2.9 + 0.31 ).g * 0.36;\n' +
    'float cl = smoothstep( uCov, uCov + 0.16, n ) * smoothstep( 0.015, 0.16, y ); vec3 cc = mix( uCld, uCl, smoothstep( -0.02, 0.1, n - n2 ) ) + uSunC * pow( sd, 6.0 ) * 0.35;\n' +
    'vec2 sg = d.xz / ( abs( y ) + 0.4 ) * 42.0; vec2 si = floor( sg ); float h = fract( sin( dot( si, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); float st = step( 0.955, h ) * ( 1.0 - smoothstep( 0.0, 0.2, length( fract( sg ) - 0.5 ) ) ) * ( 0.55 + 0.45 * sin( uT * 2.2 + h * 90.0 ) );\n' +
    'c = mix( c, c * vec3( 0.05, 0.07, 0.16 ) + vec3( 0.004, 0.008, 0.03 ), uNight ); cc = mix( cc, cc * vec3( 0.1, 0.12, 0.22 ), uNight ); c += vec3( 0.9, 0.92, 1.0 ) * st * max( uStar, uNight ) * smoothstep( 0.02, 0.25, y );\n' +
    'c = mix( c, cc, cl * 0.92 ); gl_FragColor = vec4( c, 1.0 ); }' }));
skyDome.frustumCulled = false; skyDome.renderOrder = -100; scene.add(skyDome);
// ── 먼 산: 세상 끝 너머로 겹겹이 보이는 산줄기 (멀수록 안개에 흐려짐)
var mtn = [];
(function () {
  function ring(r, h0, h1, seed, lean) {
    var rg = rngOf(seed), seg = 180, p = [], col = [], idx = [], ph = [], i, k; for (k = 0; k < 7; k++) ph.push(rg() * 6.283);
    for (i = 0; i <= seg; i++) {
      var a = i / seg * 6.2832, n = Math.abs(Math.sin(a * 3 + ph[0])) * 0.34 + Math.abs(Math.sin(a * 7 + ph[1])) * 0.26 + Math.abs(Math.sin(a * 13 + ph[2])) * 0.2 + Math.abs(Math.sin(a * 29 + ph[3])) * 0.12 + (i % 2) * 0.08 * Math.abs(Math.sin(a * 41 + ph[4]));
      var h = h0 + (h1 - h0) * Math.min(1, n * 1.15), cx = Math.cos(a), cz = Math.sin(a), sn = n > 0.62 ? 1.45 : 1.0;
      p.push(cx * r, -8, cz * r, cx * (r + lean * 0.5), h * 0.55, cz * (r + lean * 0.5), cx * (r + lean), h, cz * (r + lean));
      col.push(0.62, 0.62, 0.66, 0.84, 0.84, 0.86, sn, sn, sn * 1.03);
      if (i < seg) { var b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx);
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: true })); m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); mtn.push(m);
  }
  ring(168, 14, 44, 3101, 16); ring(226, 30, 92, 3102, 26);
})();
// ── 🍃 날리는 것들 (v2.1): 풀 지역에는 잎·꽃잎이 바람에 날리고, 용암 지역에는 불씨가 올라감
var drift = null, driftP = [], driftMode = 0;
(function () {
  var n = 80, d = new T.Color(0xffffff);
  drift = new T.InstancedMesh(new T.PlaneGeometry(0.3, 0.17), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }), n); drift.frustumCulled = false; drift.visible = false; scene.add(drift);
  for (var i = 0; i < n; i++) { driftP.push({ x: (Math.random() - 0.5) * 50, y: Math.random() * 9, z: (Math.random() - 0.5) * 50, ph: Math.random() * 6.283, sp: 0.6 + Math.random() }); drift.setColorAt(i, d); }
})();
function driftFor(id) {
  var R = REGIONS[id], lush = id === 0 || id === 1 || id === 2 || id === 4 || (R && R.camp), pal = lush ? (id === 0 ? [0xffb6d0, 0xffe0ec, 0x9fe07a, 0xe6ee7a] : id === 4 ? [0xe8c860, 0xd8a040, 0xc8d870] : [0x8fdc6a, 0xcfe86a, 0x5fc890, 0xf0b050]) : [0xffb040, 0xff6a20, 0xffe08a], c = new T.Color();
  driftMode = lush ? 1 : (id === 5 || id === 9) ? 2 : 0; drift.material.blending = driftMode === 2 ? T.AdditiveBlending : T.NormalBlending; drift.material.needsUpdate = true;
  for (var i = 0; i < driftP.length; i++) drift.setColorAt(i, c.set(pal[i % pal.length])); drift.instanceColor.needsUpdate = true;
}
var driftO = new T.Object3D();
function driftStep(dt) {
  if (!driftMode) { drift.visible = false; return; } drift.visible = true;
  for (var i = 0; i < driftP.length; i++) {
    var q = driftP[i];
    if (driftMode === 1) { q.y -= q.sp * 0.8 * dt; q.x += (1.5 + Math.sin(tNow * 0.8 + q.ph)) * dt; q.z += Math.cos(tNow * 0.6 + q.ph) * 0.6 * dt; }
    else { q.y += q.sp * 1.7 * dt; q.x += Math.sin(tNow * 1.3 + q.ph) * 0.7 * dt; q.z += Math.cos(tNow * 1.1 + q.ph) * 0.7 * dt; }
    if (q.y < 0.1) q.y = 9; else if (q.y > 9) q.y = 0.2;
    if (q.x - P.x > 25) q.x -= 50; else if (q.x - P.x < -25) q.x += 50; if (q.z - P.z > 25) q.z -= 50; else if (q.z - P.z < -25) q.z += 50;
    driftO.position.set(q.x, q.y, q.z); driftO.rotation.set(tNow * q.sp * 2.1 + q.ph, q.ph, tNow * q.sp * 1.3); var sc = driftMode === 2 ? 0.55 : 1, cdq = Math.hypot(q.x - camera.position.x, q.y + terrH(q.x, q.z) - camera.position.y, q.z - camera.position.z); if (cdq < 5) sc *= Math.max(0, (cdq - 2.5) / 2.5); // 카메라 코앞의 잎은 안 그림 (렌즈를 덮어 화면이 하얗게 가려지던 것, v2.3.2)
    driftO.scale.set(sc, sc, sc); driftO.updateMatrix(); drift.setMatrixAt(i, driftO.matrix);
  }
  drift.instanceMatrix.needsUpdate = true;
}
function skyApply(id) {
  driftFor(id); carpetFor(id);
  var p = skyPal(id); scene.fog.color.set(p.fog);
  SKYU.uHz.value.set(p.fog); SKYU.uMid.value.set(p.mid); SKYU.uTop.value.set(p.top); SKYU.uSunC.value.set(p.sun); SKYU.uCl.value.set(p.cl); SKYU.uCld.value.set(p.cld); SKYU.uCov.value = p.cov; SKYU.uStar.value = p.star;
  var f = new T.Color(p.fog), g = new T.Color(p.gr);
  mtn[0].material.color.copy(f).lerp(g, 0.5).multiplyScalar(0.72); mtn[1].material.color.copy(f).lerp(g, 0.22).multiplyScalar(0.9);
}
function skyStep(dt) {
  var on = opt.gfx !== 'low'; skyDome.visible = on; mtn[0].visible = mtn[1].visible = on; carpetStep(); if (NATM.length) natStep(dt); if (!on) { drift.visible = false; return; } driftStep(dt);
  skyDome.position.copy(camera.position); SKYU.uT.value = tNow; SKYU.uNight.value = Math.max((typeof CP !== 'undefined' && CP.on) ? Math.min(1, CP.dark || 0) : 0, REG === CAMP ? 0 : DAY.n * 0.92);
}
skyApply(0);
function v14Step(dt) { skyStep(dt); fx2Step(dt); floatStep(); animStep(dt); TOON.k.value = Math.max(0.05, sun.intensity / SUN0); }

// ───────── v3.0 (1): 🌗 낮과 밤 — 해가 지고 별이 뜸. 밤에는 보상 +30%, 반딧불이, ☄️ 별똥별 ─────────
// 시계 기준(7분에 하루)이라 같이 하는 형제도 같은 때에 밤이 됨. 「가볍게」 단계와 어두운 지역·시험장·밤 버티기에서는 안 바뀜
var DAY = { len: 420, n: 0, d: 0, was: 0, dirty: 0, force: null, sun0: sun.color.getHex(), a: new T.Color(), b: new T.Color() };
function dayOn() { var R = REGIONS[REG]; return opt.gfx !== 'low' && REG !== CAMP && !(R && R.trial) && (REG === 0 || REG === 1 || REG === 2 || REG === 4 || REG === 7); }
function isNight() { return DAY.n > 0.6 && dayOn(); }
function nightB() { return isNight() ? 1.3 : 1; }
function dayMix(out, base, night, k, dusk, g) { out.set(base); if (k > 0) out.lerp(DAY.a.set(night), k); if (g > 0) out.lerp(DAY.b.set(dusk), g); }
function dayStep(dt) {
  var on = dayOn(), t = DAY.force != null ? DAY.force : (Date.now() / 1000 % DAY.len) / DAY.len, n = 0, d = 0;
  if (on) { if (t < 0.52) n = 0; else if (t < 0.62) { n = (t - 0.52) / 0.1; d = Math.sin(n * Math.PI); } else if (t < 0.9) n = 1; else { n = 1 - (t - 0.9) / 0.1; d = Math.sin(n * Math.PI); } n = n * n * (3 - 2 * n); }
  var sp = Math.min(1, dt * 1.5); DAY.n += (n - DAY.n) * sp; DAY.d += (d - DAY.d) * sp;
  flyStep(dt, on ? DAY.n : 0); starStep(dt, on ? DAY.n : 0);
  if (REG === CAMP) return; // 밤 버티기는 자기 밤낮을 따로 가짐
  var k = DAY.n, g = DAY.d;
  if (!on && k < 0.004 && g < 0.004) { if (DAY.dirty) { DAY.dirty = 0; DAY.n = DAY.d = 0; hemi.intensity = HEMI0; sun.intensity = SUN0; sun.color.set(DAY.sun0); if (DAY.reg === REG && DAY.hc != null) hemi.color.set(DAY.hc); DAY.reg = -1; skyApply(REG); } return; }
  DAY.dirty = 1; var p = skyPal(REG);
  if (DAY.reg !== REG) { DAY.reg = REG; DAY.hc = hemi.color.getHex(); }
  hemi.intensity = HEMI0 * (1 - 0.5 * k); sun.intensity = SUN0 * (1 - 0.68 * k + 0.12 * g);
  dayMix(hemi.color, DAY.hc, 0x6a86ff, k * 0.75, 0xffb49a, g * 0.6);
  dayMix(sun.color, DAY.sun0, 0x8fb0ff, k * 0.9, 0xff8a4a, g * 0.85);
  dayMix(scene.fog.color, p.fog, 0x1e2a62, k * 0.85, 0xf79a6a, g * 0.5);
  dayMix(SKYU.uHz.value, p.fog, 0x2a3878, k * 0.85, 0xff8f58, g * 0.8);
  dayMix(SKYU.uMid.value, p.mid, 0x141c52, k * 0.9, 0xc8607c, g * 0.55);
  dayMix(SKYU.uTop.value, p.top, 0x070b26, k * 0.9, 0x3c2c70, g * 0.35);
  dayMix(SKYU.uCl.value, p.cl, 0x5a66a2, k * 0.85, 0xffbc94, g * 0.75);
  dayMix(SKYU.uCld.value, p.cld, 0x1c2456, k * 0.85, 0xa04e6c, g * 0.55);
  SKYU.uStar.value = p.star + (1 - p.star) * k;
  mtn[0].material.color.copy(scene.fog.color).lerp(DAY.a.set(p.gr), 0.5).multiplyScalar(0.72 * (1 - 0.3 * k)); mtn[1].material.color.copy(scene.fog.color).lerp(DAY.a.set(p.gr), 0.22).multiplyScalar(0.9 * (1 - 0.25 * k));
  var nt = k > 0.6 ? 1 : 0;
  if (nt !== DAY.was && playing) { DAY.was = nt; if (nt) { banner('🌙 밤이 됐음'); msg('🌙 밤 사냥: 경험치·골드 +30% · ☄️ 별똥별을 주우면 💎', 4); beep(520, 0.5, 'sine', 0.05, 260); } else if (on) { banner('☀️ 아침이 밝았음'); beep(660, 0.3, 'triangle', 0.05, 990); } }
}
// 반딧불이: 밤에 영웅 둘레를 떠다니는 작은 빛 (점 40개, 한 번에 그림)
var FLY = { p: null, a: null, s: null };
function flyStep(dt, k) {
  if (k < 0.25) { if (FLY.p) FLY.p.visible = false; return; }
  var n = 40, i;
  if (!FLY.p) { FLY.a = new Float32Array(n * 3); FLY.s = []; for (i = 0; i < n; i++) { FLY.s.push({ x: (Math.random() - 0.5) * 44, z: (Math.random() - 0.5) * 44, y: 0.6 + Math.random() * 2.6, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.8 }); } var gm = new T.BufferGeometry(); gm.setAttribute('position', new T.BufferAttribute(FLY.a, 3)); FLY.p = new T.Points(gm, new T.PointsMaterial({ color: 0xd8ff7a, size: 0.42, map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); FLY.p.frustumCulled = false; scene.add(FLY.p); }
  FLY.p.visible = true; FLY.p.material.opacity = Math.min(1, (k - 0.25) * 2.2);
  for (i = 0; i < n; i++) { var s = FLY.s[i]; s.ph += dt * s.sp; if (Math.abs(s.x - P.x) > 24) s.x = P.x - Math.sign(s.x - P.x) * 22; if (Math.abs(s.z - P.z) > 24) s.z = P.z - Math.sign(s.z - P.z) * 22; s.x += Math.sin(s.ph * 1.3) * dt * 0.9; s.z += Math.cos(s.ph) * dt * 0.9; FLY.a[i * 3] = s.x; FLY.a[i * 3 + 1] = s.y + Math.sin(s.ph * 2) * 0.4; FLY.a[i * 3 + 2] = s.z; }
  FLY.p.geometry.attributes.position.needsUpdate = true;
}
// ☄️ 별똥별: 밤에 영웅 근처로 별이 떨어짐. 가서 주우면 💎 보석이나 골드
var STARS = [], starT = 6, starTex = canvasTex(64, 64, function (g) { g.translate(32, 32); g.fillStyle = '#fff6c0'; g.shadowColor = '#ffd24a'; g.shadowBlur = 8; g.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 11 : 26, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
function starDrop(x, z) {
  var s = new T.Sprite(new T.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, fog: false })); s.scale.set(1.5, 1.5, 1); var gl = glow(s, 0xffe08a, 3.2, 0); gl.onBeforeRender = function () {}; gl.material.opacity = 0.55; s.position.set(x - 14, 30, z + 8); scene.add(s);
  STARS.push({ m: s, x: x, z: z, t: 0, fall: 1.1, life: 45 });
}
function starStep(dt, k) {
  if (k > 0.6 && playing && !soloReg()) { starT -= dt; if (starT <= 0 && STARS.length < 5) { starT = 9 + Math.random() * 6; for (var tr = 0; tr < 8; tr++) { var a = Math.random() * 6.283, r = 10 + Math.random() * 14, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (Math.hypot(x, z) < curR - 4 && Math.hypot(x, z) > SAFE + 3 && !inObst(REG, x, z, 1.5) && !inPond(REG, x, z)) { starDrop(x, z); break; } } } }
  for (var i = STARS.length - 1; i >= 0; i--) {
    var o = STARS[i]; o.t += dt;
    if (o.t < o.fall) { var q = o.t / o.fall; o.m.position.set(o.x - 14 * (1 - q), 30 * (1 - q) * (1 - q) + 1.1, o.z + 8 * (1 - q)); if (Math.random() < 0.6) burst(o.m.position.x, o.m.position.y, o.m.position.z, 0xffe9a8, 2, 1.2, 0.45, 0.5); continue; }
    if (!o.land) { o.land = 1; burst(o.x, 0.6, o.z, 0xffe08a, 26, 6, 0.8, 0.6, 3); fxShock && opt.gfx !== 'low' && fxShock(o.x, o.z, 3.2, 0xffe08a, 0.4); if (Math.hypot(o.x - P.x, o.z - P.z) < 30) beep(1320, 0.18, 'sine', 0.05, 660); }
    o.m.position.set(o.x, 1.1 + Math.sin(o.t * 3) * 0.2, o.z); o.m.material.rotation = o.t * 1.2; o.life -= dt; if (o.life < 4) o.m.material.opacity = Math.max(0, o.life / 4);
    var got = !P.dead && Math.hypot(o.x - P.x, o.z - P.z) < 1.9;
    if (got) { C.st.sf = (C.st.sf | 0) + 1; var gg = 20 * C.lv; if (Math.random() < 0.45) { gemGain(1, o.x, o.z); } else { C.gold += gg; floatText(o.x, 2.4, o.z, '☄️ +' + gg.toLocaleString() + '🪙', 'xp'); } burst(o.x, 1.2, o.z, 0xfff6c0, 30, 7, 0.7, 0.6, 3); beep(990, 0.1, 'triangle', 0.07, 1480); beep(1480, 0.2, 'triangle', 0.06); hud(); save(); }
    if (got || o.life <= 0 || REG !== o.rg && o.rg != null) { scene.remove(o.m); STARS.splice(i, 1); }
    else if (o.rg == null) o.rg = REG;
  }
}
function starClear() { STARS.forEach(function (o) { scene.remove(o.m); }); STARS.length = 0; starT = 5; }

// ───────── v3.0 (2): 💎 보석 · ✨ 꾸미기 뽑기 (날개·오라·발자국) — 능력은 안 바뀌고 모습만 바뀜. 형제 화면에도 보임 ─────────
// 보석 얻는 곳: 레벨 업 +1 · 보스 +3(레이드 +8) · 월드 보스 +5 · 별똥별 · 오늘의 임무 · 탑 5층마다 +2 · 알 부화 +1
var COS = {
  w1: { t: 'w', n: '천사 날개', i: '🪽', r: 0, s: 'feather', c: ['#ffffff', '#ffe9a8', '#c8a040'] },
  w2: { t: 'w', n: '악마 날개', i: '🦇', r: 0, s: 'bat', c: ['#ff5a6a', '#8a1030', '#2a0612'] },
  w3: { t: 'w', n: '나비 날개', i: '🦋', r: 1, s: 'butter', c: ['#7af0ff', '#b070ff', '#ff7ad8'] },
  w4: { t: 'w', n: '용의 날개', i: '🐲', r: 1, s: 'bat', c: ['#8affc8', '#1a9a8a', '#06302c'] },
  w5: { t: 'w', n: '얼음 날개', i: '❄️', r: 1, s: 'shard', c: ['#ffffff', '#9fe8ff', '#3a8ad0'], gl: 1 },
  w6: { t: 'w', n: '불사조 날개', i: '🔥', r: 2, s: 'feather', c: ['#ffd24a', '#ff6a1a', '#b0101a'], gl: 1 },
  w7: { t: 'w', n: '별빛 날개', i: '🌌', r: 2, s: 'feather', c: ['#e8f0ff', '#7a9aff', '#4a2ad0'], gl: 1, star: 1 },
  a1: { t: 'a', n: '불꽃 오라', i: '🔥', r: 0, col: 0xff6a2a },
  a2: { t: 'a', n: '얼음 오라', i: '🧊', r: 0, col: 0x7ad8ff },
  a3: { t: 'a', n: '번개 오라', i: '⚡', r: 1, col: 0xffe14a },
  a4: { t: 'a', n: '어둠 오라', i: '🌑', r: 1, col: 0x9a4aff },
  a5: { t: 'a', n: '황금 오라', i: '👑', r: 2, col: 0xffd24a },
  a6: { t: 'a', n: '무지개 오라', i: '🌈', r: 2, col: 0xffffff, hue: 1 },
  t1: { t: 't', n: '꽃잎 발자국', i: '🌸', r: 0, col: 0xff9ac8 },
  t2: { t: 't', n: '불씨 발자국', i: '🔥', r: 0, col: 0xff7a2a },
  t3: { t: 't', n: '눈꽃 발자국', i: '❄️', r: 1, col: 0xc8f4ff },
  t4: { t: 't', n: '별가루 발자국', i: '✨', r: 1, col: 0xffe9a8 },
  t5: { t: 't', n: '무지개 발자국', i: '🌈', r: 2, col: 0xffffff, hue: 1 }
};
var COS_IDS = Object.keys(COS), COS_R = ['희귀', '영웅', '전설'], COS_RC = ['#6fb4ff', '#c890ff', '#ffd24a'], COS_W = [60, 30, 10], COS_T = { w: '날개', a: '오라', t: '발자국' }, GEM_PULL = 10, GEM_DRG = 80, cosTexC = {}, COSL = [];
function cosEnsure(c) { // 저장 칸 gem(보석)·cos(가진 것과 입은 것)·drg(하늘 용)·ride(고른 탈것)
  var o = c.cos && typeof c.cos === 'object' ? c.cos : {}, own = {}; if (o.own && typeof o.own === 'object') COS_IDS.forEach(function (k) { if (o.own[k]) own[k] = 1; });
  c.cos = { own: own, w: COS[o.w] && own[o.w] && COS[o.w].t === 'w' ? o.w : '', a: COS[o.a] && own[o.a] && COS[o.a].t === 'a' ? o.a : '', t: COS[o.t] && own[o.t] && COS[o.t].t === 't' ? o.t : '' };
  if (c.gem == null && !c.v3g) { c.v3g = 1; c.gem = c.lv > 1 ? 30 : 10; c.gemNew = 1; } // 처음 한 번: 예전 캐릭터 💎30, 새 캐릭터 💎10 (바로 뽑아 볼 수 있게)
  c.gem = Math.max(0, Math.min(99999, c.gem | 0)); c.drg = c.drg ? 1 : 0; c.ride = c.ride === 'd' && c.drg ? 'd' : 'w';
}
function cosStr(c) { var o = c && c.cos; return o ? (o.w || '-') + ',' + (o.a || '-') + ',' + (o.t || '-') : ''; }
function cosParse(s) { var o = { w: '', a: '', t: '' }; if (typeof s !== 'string' || s.length > 16) return o; var q = s.split(','); ['w', 'a', 't'].forEach(function (k, i) { if (COS[q[i]] && COS[q[i]].t === k) o[k] = q[i]; }); return o; }
function gemGain(n, x, z) { if (!C || !(n > 0)) return; C.gem = Math.min(99999, (C.gem | 0) + n); if (x != null) floatText(x, 2.6, z, '💎 +' + n, 'crit'); gemHud(); }
function gemHud() { var e = $('gem'); if (e && C) e.textContent = '💎 ' + (C.gem | 0).toLocaleString(); var b = $('bCos'); if (b && C) b.classList.toggle('can', (C.gem | 0) >= GEM_PULL); }
function wingTex(d) {
  return canvasTex(256, 256, function (g, w, h) {
    var c = d.c, gr, i;
    g.translate(8, h * 0.5);
    function grad(x1) { gr = g.createLinearGradient(0, 0, x1, -40); gr.addColorStop(0, c[1]); gr.addColorStop(0.55, c[0]); gr.addColorStop(1, c[1]); return gr; }
    if (d.s === 'feather') { // 깃털이 부채처럼 펼쳐진 날개 (세 겹)
      for (var L = 0; L < 3; L++) { var n = 9 - L * 2, len = 228 - L * 62; for (i = 0; i < n; i++) { var a = -1.02 + i / (n - 1) * 1.22, fl = len * (1 - 0.5 * i / (n - 1)) * (0.86 + 0.14 * Math.sin((i + 0.5) / n * Math.PI)); g.save(); g.rotate(a); gr = g.createLinearGradient(0, 0, fl, 0); gr.addColorStop(0, c[2]); gr.addColorStop(0.35, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr; g.beginPath(); g.ellipse(fl * 0.52, 0, fl * 0.5, 15 - L * 2, 0, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.5; g.stroke(); g.restore(); } }
    } else if (d.s === 'bat') { // 뼈대와 막으로 된 날개
      var tips = [[226, -104], [236, -30], [204, 40], [150, 86], [84, 100]];
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -120, tips[0][0], tips[0][1]); for (i = 1; i < tips.length; i++) { var p0 = tips[i - 1], p1 = tips[i]; g.quadraticCurveTo((p0[0] + p1[0]) / 2 - 22, (p0[1] + p1[1]) / 2 - 8, p1[0], p1[1]); } g.quadraticCurveTo(30, 60, 0, 14); g.closePath();
      gr = g.createLinearGradient(0, -100, 200, 80); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fill(); g.strokeStyle = c[2]; g.lineWidth = 4; g.stroke();
      g.strokeStyle = c[0]; g.lineWidth = 5; g.lineCap = 'round'; tips.forEach(function (p) { g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(p[0] * 0.45, p[1] * 0.75 - 26, p[0], p[1]); g.stroke(); });
    } else if (d.s === 'butter') { // 나비 날개: 위아래 두 장
      [[118, -62, 118, 66, -0.25], [92, 62, 88, 50, 0.35]].forEach(function (q, k) { gr = g.createRadialGradient(q[0] * 0.5, q[1] * 0.6, 4, q[0], q[1], q[2]); gr.addColorStop(0, c[0]); gr.addColorStop(0.6, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], q[4], 0, 6.283); g.fill(); g.strokeStyle = 'rgba(20,10,60,.8)'; g.lineWidth = 5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; for (i = 0; i < 4; i++) { g.beginPath(); g.arc(q[0] + 50 * Math.cos(i * 1.5 + k) * 0.9, q[1] + 30 * Math.sin(i * 1.5 + k), 7 - i, 0, 6.283); g.fill(); } });
    } else { // 얼음 조각 날개
      for (i = 0; i < 7; i++) { var a2 = -1.05 + i * 0.2, l2 = 236 - i * 22; g.save(); g.rotate(a2); gr = g.createLinearGradient(0, 0, l2, 0); gr.addColorStop(0, c[2]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr; g.beginPath(); g.moveTo(6, 0); g.lineTo(l2 * 0.45, -15); g.lineTo(l2, 0); g.lineTo(l2 * 0.45, 15); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); g.restore(); }
    }
    if (d.star) { g.fillStyle = '#fff'; for (i = 0; i < 26; i++) { var sa = -1.1 + Math.random() * 1.7, sr = 30 + Math.random() * 190; g.beginPath(); g.arc(Math.cos(sa) * sr, Math.sin(sa) * sr, 1 + Math.random() * 2.4, 0, 6.283); g.fill(); } }
  });
}
var auraTex = canvasTex(256, 256, function (g) { g.translate(128, 128); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 112, 0, 6.283); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 92, 0, 6.283); g.stroke(); g.lineWidth = 4; for (var i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -92); g.lineTo(9, -74); g.lineTo(0, -58); g.lineTo(-9, -74); g.closePath(); g.stroke(); g.restore(); } var gr = g.createRadialGradient(0, 0, 10, 0, 0, 120); gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 120, 0, 6.283); g.fill(); });
var wingGeo = new T.PlaneGeometry(2.5, 2.5); wingGeo.translate(1.25, 0, 0);
var auraGeo = new T.PlaneGeometry(3.6, 3.6); auraGeo.rotateX(-Math.PI / 2);
function cosDress(g, c) { // 영웅 모습에 꾸미기를 붙임 (c.cos = {w, a, t}). 내 영웅·형제 영웅 모두 여기를 지남
  var o = c && c.cos; if (!g || !o || !(o.w || o.a || o.t)) return g;
  var e = { g: g, t: o.t || '', ph: Math.random() * 6, tt: 0 };
  if (COS[o.w]) {
    var d = COS[o.w], tex = cosTexC[o.w] || (cosTexC[o.w] = wingTex(d)), m = new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false, alphaTest: 0.04, blending: T.NormalBlending });
    var hold = new T.Group(); hold.position.set(0, g.userData.glb ? 1.95 : 2.05, -0.42); e.wr = new T.Mesh(wingGeo, m); e.wl = new T.Mesh(wingGeo, m); hold.add(e.wr); hold.add(e.wl); g.add(hold);
    if (d.gl) { var gw = glow(hold, new T.Color(d.c[1]).getHex(), 4.6, 0.3); gw.material.opacity = 0.22; }
  }
  if (COS[o.a]) { var da = COS[o.a]; e.ring = new T.Mesh(auraGeo, new T.MeshBasicMaterial({ map: auraTex, color: da.col, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.85 })); e.ring.position.y = 0.14; e.ring.renderOrder = 2; g.add(e.ring); e.hue = da.hue; var ga = glow(g, da.col, 4.4, 1.2); ga.material.opacity = 0.26; e.ag = ga; }
  COSL.push(e); return g;
}
function cosStep(dt) {
  for (var i = COSL.length - 1; i >= 0; i--) {
    var e = COSL[i]; if (!e.g.parent) { COSL.splice(i, 1); continue; } if (!e.g.visible) continue;
    var mine = e.g === P.mesh, fly = mine && flying(), fl = Math.sin(tNow * (fly ? 9 : 4.2) + e.ph) * (fly ? 0.42 : 0.24);
    if (e.wr) { e.wr.rotation.y = 0.42 - fl; e.wl.rotation.y = Math.PI - 0.42 + fl; }
    if (e.ring) { e.ring.rotation.y += dt * 1.1; var s = 1 + Math.sin(tNow * 2.6 + e.ph) * 0.06; e.ring.scale.set(s, 1, s); if (e.hue) { e.ring.material.color.setHSL((tNow * 0.22 + e.ph) % 1, 0.9, 0.62); e.ag.material.color.copy(e.ring.material.color); } }
    if (e.t && COS[e.t]) { var mv = mine ? (P.moving && !P.dead) : e.mv; if (mv) { e.tt -= dt; if (e.tt <= 0) { e.tt = 0.14; var col = COS[e.t].hue ? DAY.a.setHSL((tNow * 0.5) % 1, 0.9, 0.65).getHex() : COS[e.t].col; burst(e.g.position.x + (Math.random() - 0.5) * 0.5, 0.2, e.g.position.z + (Math.random() - 0.5) * 0.5, col, 2, 1.1, 0.55, 0.5, 0.6); } } }
  }
}
function cosRedress() { if (P.mesh) { var y = P.mesh.position.y; redress(); P.mesh.position.y = y; } }
function cosPull() {
  if ((C.gem | 0) < GEM_PULL) { msg('💎 보석이 모자람 (' + GEM_PULL + '개 필요)', 2); return; }
  C.gem -= GEM_PULL; var tot = 0, r, i, rr = 0; for (i = 0; i < 3; i++) tot += COS_W[i]; r = Math.random() * tot; for (i = 0; i < 3; i++) { if ((r -= COS_W[i]) <= 0) { rr = i; break; } }
  var pool = COS_IDS.filter(function (k) { return COS[k].r === rr; }), fresh = pool.filter(function (k) { return !C.cos.own[k]; }), id, src = fresh.length && Math.random() < 0.7 ? fresh : pool; id = src[Math.floor(Math.random() * src.length)];
  var d = COS[id], dup = !!C.cos.own[id];
  if (dup) C.gem += 4; else { C.cos.own[id] = 1; C.cos[d.t] = id; cosRedress(); }
  save(); gemHud(); cosRender();
  var e = $('cosR'); e.style.setProperty('--rc', COS_RC[d.r]); e.innerHTML = '<em>' + d.i + '</em><b>' + d.n + '</b><i>' + COS_R[d.r] + ' ' + COS_T[d.t] + '</i><u>' + (dup ? '이미 가진 것 → 💎 4개 돌려받음' : '새로 얻음! 바로 입었음') + '</u>'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
  if (d.r === 2) { beep(660, 0.12, 'triangle', 0.08); beep(990, 0.14, 'triangle', 0.08); beep(1320, 0.3, 'triangle', 0.08); } else beep(d.r ? 880 : 660, 0.18, 'triangle', 0.07, d.r ? 1320 : 880);
}
function cosRender() {
  if (!C) return; $('cosG').innerHTML = '💎 <b>' + (C.gem | 0).toLocaleString() + '</b> <span>보석은 레벨 업 · 보스 · 월드 보스 · ☄️ 별똥별 · 오늘의 임무에서 얻음</span>';
  $('bPull').textContent = '🎰 뽑기 (💎 ' + GEM_PULL + ')'; $('bPull').disabled = (C.gem | 0) < GEM_PULL;
  var h = '';
  ['w', 'a', 't'].forEach(function (t) {
    h += '<h3>' + COS_T[t] + '</h3><div class="cosrow">';
    COS_IDS.forEach(function (k) { var d = COS[k]; if (d.t !== t) return; var own = C.cos.own[k], on = C.cos[t] === k; h += '<button class="cosi' + (own ? '' : ' lock') + (on ? ' on' : '') + '" data-k="' + k + '" style="--rc:' + COS_RC[d.r] + '"><em>' + (own ? d.i : '❔') + '</em>' + (own ? d.n : COS_R[d.r]) + '</button>'; });
    h += '</div>';
  });
  h += '<h3>탈것</h3><div class="cosrow">';
  if (C.mount) h += '<button class="cosi' + (C.ride !== 'd' ? ' on' : '') + '" data-ride="w" style="--rc:#6fb4ff"><em>🐺</em>초원 늑대</button>';
  if (C.drg) h += '<button class="cosi' + (C.ride === 'd' ? ' on' : '') + '" data-ride="d" style="--rc:#ffd24a"><em>🐉</em>하늘 용 (날기)</button>';
  else h += '<button class="cosi lock" data-buy="d" style="--rc:#ffd24a"><em>🐉</em>하늘 용 · 월드 보스 ' + Math.min(3, C.st.wb | 0) + '/3 또는 💎' + GEM_DRG + '</button>';
  h += '</div>'; $('cosL').innerHTML = h;
}
function cosOpen() { if (!playing || P.dead) return; paused = true; $('cosR').classList.remove('go'); cosRender(); show('cos'); }
function cosClose() { paused = false; show(null); }
function drgUnlock(how) { if (C.drg) return; C.drg = 1; C.ride = 'd'; save(); $('bMount').style.display = 'block'; mountBtn(); banner('🐉 하늘 용을 얻었음!'); msg('🐉 하늘 용: 타면 하늘을 날아서 몬스터가 못 쫓아옴! (공격하거나 맞으면 내림)\n오른쪽 아래 탈것 단추를 누르기', 6); beep(440, 0.2, 'triangle', 0.08, 880); beep(880, 0.4, 'triangle', 0.08, 1320); }
function mountBtn() { var b = $('bMount'); if (b && C) b.textContent = C.ride === 'd' && C.drg ? '🐉' : '🐺'; }
$('bCos').onclick = cosOpen; $('bCosX').onclick = cosClose; $('bPull').onclick = cosPull;
$('cosL').onclick = function (ev) {
  var b = ev.target.closest ? ev.target.closest('button') : null; if (!b || !C) return; var k = b.getAttribute('data-k'), rd = b.getAttribute('data-ride'), by = b.getAttribute('data-buy');
  if (k && C.cos.own[k]) { var t = COS[k].t; C.cos[t] = C.cos[t] === k ? '' : k; cosRedress(); beep(700, 0.08, 'triangle', 0.05, 900); }
  else if (k) { msg('아직 없는 꾸미기 — 🎰 뽑기에서 나옴', 2); return; }
  else if (rd) { C.ride = rd === 'd' && C.drg ? 'd' : 'w'; P.riding = false; mountBtn(); }
  else if (by) { if ((C.gem | 0) < GEM_DRG) { msg('💎 ' + GEM_DRG + '개가 필요함 (또는 월드 보스를 3번 잡기)', 2.5); return; } C.gem -= GEM_DRG; cosClose(); drgUnlock(); gemHud(); return; }
  save(); gemHud(); cosRender();
};

// ───────── v3.0 (3): 🐉 하늘 용 — 타면 하늘을 날아다님. 나는 동안 몬스터가 쫓아오지 못함 (공격하거나 맞으면 내림) ─────────
var mountKind = '', DRG = { s: 1.35, y: 2.2, sit: 1.5 }; // 용 크기 · 떠 있는 높이 · 영웅이 앉는 높이
function flying() { return !!(P.riding && C && C.drg && C.ride === 'd'); }
function mountSpd() { return flying() ? 2.1 : 1.6; }
function mountStep(dt) {
  var want = C.ride === 'd' && C.drg ? 'd' : 'w';
  if (P.riding && (!mountMesh || mountKind !== want)) { if (mountMesh) scene.remove(mountMesh); mountKind = want; mountMesh = want === 'd' ? buildMob('wolf', 0x38c8e0, 'dragon') : buildMob('wolf', 0xc8a050); mountMesh.scale.setScalar(want === 'd' ? (mountMesh.userData.glb ? DRG.s : 1.7) : 1.25); mountMesh.userData.chr = 1; scene.add(mountMesh); if (want === 'd') { burst(P.x, 1.5, P.z, 0x9ff0ff, 30, 7, 0.7, 0.6, 3); beep(300, 0.35, 'sine', 0.06, 900); } }
  if (!mountMesh) return;
  mountMesh.visible = !!P.riding; if (!P.riding) return;
  var glb = !!mountMesh.userData.glb;
  if (mountKind === 'd') {
    var hy = DRG.y + Math.sin(tNow * 2.6) * 0.22; mountMesh.position.set(P.x, hy, P.z); mountMesh.rotation.y = P.rot; P.mesh.position.y = hy + (glb ? DRG.sit : 2.0);
    if (!glb) { var lg0 = mountMesh.userData.legs, fw = Math.sin(tNow * 9) * 0.5; if (lg0) { lg0[0].rotation.x = fw; lg0[3].rotation.x = fw; lg0[1].rotation.x = -fw; lg0[2].rotation.x = -fw; } }
    if (P.moving && Math.random() < dt * 14) burst(P.x - Math.sin(P.rot) * 1.6, hy + 0.4, P.z - Math.cos(P.rot) * 1.6, 0x9ff0ff, 2, 1.4, 0.6, 0.5);
  } else {
    mountMesh.position.set(P.x, 0, P.z); mountMesh.rotation.y = P.rot; P.mesh.position.y = P.mesh.userData.glb && glb ? 1.0 : 1.35;
    var lg = mountMesh.userData.legs, sw = P.moving ? Math.sin(tNow * 14) * 0.7 : 0; if (lg) { lg[0].rotation.x = sw; lg[3].rotation.x = sw; lg[1].rotation.x = -sw; lg[2].rotation.x = -sw; }
  }
}
function peerFly(dt) { // 형제가 하늘 용을 타고 있으면 내 화면에서도 날아다님
  for (var k in PEERS) { var o = PEERS[k]; if (!o.mesh) continue; var e = null, on = o.fy && o.rg === REG && !o.dead;
    if (on && !o.mnt) { o.mnt = buildMob('wolf', 0x38c8e0, 'dragon'); o.mnt.scale.setScalar(o.mnt.userData.glb ? DRG.s : 1.7); o.mnt.userData.chr = 1; scene.add(o.mnt); }
    if (o.mnt) { o.mnt.visible = !!on; if (!o.mesh.parent) { scene.remove(o.mnt); o.mnt = null; continue; } }
    if (on) { var hy = DRG.y + Math.sin(tNow * 2.6 + o.x) * 0.22; o.mnt.position.set(o.x, hy, o.z); o.mnt.rotation.y = o.mesh.rotation.y; o.mesh.position.y = hy + (o.mnt.userData.glb ? DRG.sit : 2.0); if (o.mnt.userData.glb) simpleAnim(o.mnt.userData, 1, dt); }
  }
  for (var i = 0; i < COSL.length; i++) { var c = COSL[i]; if (c.peer) c.mv = !!c.peer.m && c.peer.rg === REG; }
}

// ───────── v3.0 (4): 🎬 손맛 연출 — 필살기 순간 확대·번쩍임, 보스를 잡으면 느린 화면, 연속 처치 외침 ─────────
var FEEL = { slow: 0, punch: 0, fly: 0 };
function flash(col, a, t) { var e = $('wow'); if (!e) return; e.style.transition = 'none'; e.style.background = col; e.style.opacity = a; void e.offsetWidth; e.style.transition = 'opacity ' + (t || 0.35) + 's ease-out'; e.style.opacity = 0; }
function feelUlt(s) { FEEL.punch = 1; hitStop = Math.max(hitStop, 0.1); flash('radial-gradient(circle at 50% 55%, rgba(255,255,255,.95), rgba(255,220,120,.55) 45%, rgba(255,255,255,0) 75%)', 0.85, 0.5); shake = Math.max(shake, 0.4); }
function feelBoss(m) { FEEL.slow = 1.25; flash('radial-gradient(circle at 50% 50%, rgba(255,240,170,.95), rgba(255,170,60,.5) 50%, rgba(255,255,255,0) 80%)', 0.9, 0.9); gemGain(m.d.raid ? 8 : 3, m.x, m.z); for (var i = 0; i < 3; i++) setTimeout(function () { if (playing) burst(m.x + (Math.random() - 0.5) * 4, 2 + Math.random() * 3, m.z + (Math.random() - 0.5) * 4, 0xffe08a, 34, 10, 1, 0.8, 4); }, 180 + i * 260); }
var STREAK = { 10: '🔥 10연속 처치!', 25: '⚡ 25연속! 멈출 수 없음!', 50: '💥 50연속! 전설의 사냥꾼!', 100: '👑 100연속!! 신의 경지!' };
function feelCombo(n) { if (STREAK[n]) { banner(STREAK[n]); flash('rgba(255,160,60,.5)', 0.5, 0.4); if (n >= 25) gemGain(n >= 100 ? 5 : n >= 50 ? 2 : 1, P.x, P.z); } }
function feelStep(rdt) { if (FEEL.punch > 0) FEEL.punch = Math.max(0, FEEL.punch - rdt * 2.4); var ft = playing && C && flying() ? 1 : 0; if (FEEL.fly !== ft) { FEEL.fly += (ft - FEEL.fly) * Math.min(1, rdt * 3.5); if (Math.abs(FEEL.fly - ft) < 0.004) FEEL.fly = ft; } }
function v3Step(dt) { dayStep(dt); cosStep(dt); peerFly(dt); }
function v3Region() { starClear(); DAY.reg = -1; if (!dayOn()) DAY.n = DAY.d = 0; if (FLY.p) FLY.p.visible = false; DAY.was = isNight() ? 1 : 0; }

// ───────── 시작 ─────────
C = load();
$('ver').textContent = VER;
$('titleSub').textContent = C ? '이어서 하기: Lv.' + C.lv + ' ' + RACES[C.race].name + ' ' + JOBS[C.job].name : '종족 4개 · 직업 4개 중에서 골라 모험을 시작';
if (C) $('bStart').textContent = '이어서 하기';
keeperDress();
['knight', 'mage', 'ranger', 'rogue', 'slime', 'imp', 'wolf'].forEach(mdlNeed); natLoad(); envLoad(); setTimeout(function () { packLoad('b', 'models/envb.glb'); packLoad('d', 'models/env2.glb'); }, 1800); // 영웅 넷과 마을 주변 몬스터 모델은 미리 받아 둠, 지역 건물은 조금 뒤에
terrSet(0); spawnMobs(); applyGfx(); requestAnimationFrame(frame);
window.addEventListener('pagehide', save);
window.__lof = { perfLv: perfLv, perfCalm: perfCalm, PLV: PLV, WARM: WARM, warmStart: warmStart, look: look, camS: cam, camera: camera, renderer: renderer, cleanName: cleanName, NETX: NET, perfApply: perfApply, DAY: DAY, COS: COS, cosPull: cosPull, cosOpen: cosOpen, cosClose: cosClose, flying: flying, drgUnlock: drgUnlock, STARS: STARS, starDrop: starDrop, FEEL: FEEL, gemGain: gemGain, COSL: COSL, PEERS: PEERS, PERF: PERF, perfTick: perfTick, TERR: TERR, terrH: terrH, terrSet: terrSet, skCd: skCd, chests: chests, OBST: OBST, SITES: SITES, obstPlan: obstPlan, inObst: inObst, PACK: PACK, LM_DONE: LM_DONE, fx2: fx2, setFace: setFace, heroDo: heroDo, get solids() { return solids; }, WB: WB, wbAppear: wbAppear, wbStep: wbStep, pondList: pondList, inPond: inPond, isReaper: isReaper, get souls() { return souls; }, set souls(v) { souls = v; soulHud(); }, hurtPlayer: hurtPlayer, perkDraw: perkDraw, perkPts: perkPts, usePotion: usePotion, curSpd: curSpd, rollDmg: rollDmg, GRASS: GRASS, gainExp: gainExp, ULT: ULT, ultOf: ultOf, ultTier: ultTier, MAX_LV: MAX_LV, get ENV() { return ENV; }, CP: CP, CAMP: CAMP, campNight: campNight, reviveMe: reviveMe, sun: sun, hemi: hemi, EGG: EGG, CT: CT, PERKS: PERKS, perkAvail: perkAvail, openPerk: openPerk, pickPerk: pickPerk, ctStart: ctStart, eggHatch: eggHatch, PETS: PETS, get GT() { return GT; }, teles: teles, item: item, mobDef: mobDef, advInfo: advInfo, bandExp: bandExp, buildHero: buildHero, buildMob: buildMob, scene: scene, MDL: MDL, MDL_ST: MDL_ST, BGM: BGM, camera: camera, renderer: renderer, TOWER: TOWER, get towerF() { return towerF; }, bullets: bullets, waves: waves, emote: emote, get PP() { return PP; }, opt: opt, dodge: dodge, awaken: awaken, chests: chests, get rage() { return rage; }, set rage(v) { rage = v; }, get combo() { return combo; }, bursts: bursts, rebuildSkills: rebuildSkills, redress: redress, loadRegion: loadRegion, useSkill: useSkill, hurtMob: hurtMob, onKill: onKill, questDone: questDone, REGIONS: REGIONS, QUESTS: QUESTS, get REG() { return REG; }, get skList() { return skList; }, P: P, mobs: mobs, cam: cam, get C() { return C; }, attack: attack, step: step, NET: NET, PEERS: PEERS, calcStats: calcStats, expNeed: expNeed, keys: keys, RACES: RACES, JOBS: JOBS, MOBS: MOBS };
Object.defineProperty(window.__lof, 'NAT', { get: function () { return NAT; } }); Object.defineProperty(window.__lof, 'NAT_ST', { get: function () { return NAT_ST; } });
})();
