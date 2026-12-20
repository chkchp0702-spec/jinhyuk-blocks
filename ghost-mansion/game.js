'use strict';
/* 귀신 저택: 7개의 자물쇠 — 아이디어: 진율 */
(() => {
const T = THREE, CS = 2, FH = 4, EYE = 1.55, PI = Math.PI;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const TEST = /[?&]test/.test(location.search);

// ───────── 지도 (한 칸 2m) ─────────
const MAP = [[
'###############',
'#LLLLL#KKKK#TT#',
'#LLLLL#KKKK#TT#',
'#LLLLL#KKKK#TT#',
'#LLLLL#KKKK#TT#',
'###D#####D###D#',
'#.............#',
'###D####S###D##',
'#EEEEE##S#BBBB#',
'#EEEEE##S#BBBB#',
'#EEEEE##S#BBBB#',
'#EEEEE####BBBB#',
'###X###########'], [
'###############',
'#PPPPP#AAAA#WW#',
'#PPPPP#AAAA#WW#',
'#PPPPP#AAAA#WW#',
'#PPPPP#AAAA#WW#',
'###D#####D###D#',
'#.............#',
'###D###.S######',
'#MMMMM#.S######',
'#MMMMM#.S######',
'#MMMMM#.S######',
'#MMMMM#..######',
'###############']];
const MW = 15, MH = 13;
const ROOM = { L: '거실', K: '부엌', T: '1층 화장실', E: '현관', B: '서재', P: '놀이방', A: '다락 창고', W: '2층 화장실', M: '침실 (안전)', D: '문', S: '계단' };
const cell = (f, x, z) => (x < 0 || z < 0 || x >= MW || z >= MH) ? '#' : MAP[f][z][x];
const solid = c => c === '#' || c === 'X';
const isStair = (x, z) => x === 8 && z >= 7 && z <= 10;
const stairY = zw => clamp((zw - 14) / 8, 0, 1) * FH;

// ───────── 소리 ─────────
let AC = null, master = null, muted = false;
function ainit() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination);
    [[55, 'sine', .09], [58.3, 'sine', .07], [110.6, 'triangle', .025]].forEach(([f, ty, v]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(master); o.start(); });
      { const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; s.loop = true; fl.type = 'highpass'; fl.frequency.value = 2600; g.gain.value = .02; s.connect(fl); fl.connect(g); g.connect(master); s.start(); }
  } catch (e) { AC = null; }
}
function tone(f, d, o = {}) {
  if (!AC) return; const t = AC.currentTime + (o.at || 0), os = AC.createOscillator(), g = AC.createGain();
  os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  os.connect(g); g.connect(master); os.start(t); os.stop(t + d + .05);
}
let nbuf = null;
function noise(d, o = {}) {
  if (!AC) return; if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (o.at || 0), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = nbuf; s.loop = true; fl.type = o.type || 'lowpass'; fl.frequency.setValueAtTime(o.f || 800, t); if (o.fto) fl.frequency.exponentialRampToValueAtTime(o.fto, t + d); fl.Q.value = o.q || 1;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .02)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + d + .05);
}
const sfx = {
  step: loud => noise(.07, { f: loud ? 300 : 160, v: loud ? .12 : .035 }),
  click: () => tone(700, .05, { type: 'square', v: .06 }),
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, { at: i * .09, type: 'triangle', v: .16 })),
  bad: () => { tone(160, .35, { type: 'sawtooth', v: .14, to: 90 }); },
  key: () => [1319, 1568, 2093, 1568, 2637].forEach((f, i) => tone(f, .16, { at: i * .06, v: .12 })),
  slam: () => { noise(.35, { f: 500, fto: 80, v: .5 }); tone(70, .4, { v: .4, to: 40 }); for (let i = 0; i < 5; i++) tone(1800 + i * 230, .08, { at: .15 + i * .05, type: 'square', v: .04 }); },
  scare: () => { tone(220, 1.2, { type: 'sawtooth', v: .22, to: 880 }); tone(233, 1.2, { type: 'sawtooth', v: .2, to: 932 }); noise(1.1, { f: 400, fto: 5000, v: .3 }); },
  roar: () => { tone(90, 1.1, { type: 'sawtooth', v: .4, to: 45 }); noise(1, { f: 700, fto: 150, v: .4 }); },
  whisper: () => { for (let i = 0; i < 5; i++) noise(.22, { at: i * .25 + Math.random() * .1, type: 'bandpass', f: 1800 + Math.random() * 1500, q: 6, v: .12 }); },
  rumble: () => { noise(1.6, { f: 90, v: .55 }); tone(45, 1.6, { v: .3 }); },
  bong: () => { tone(196, 1.6, { v: .3 }); tone(392, 1.2, { v: .12 }); tone(587, .8, { v: .06 }); },
  note: i => tone([523, 659, 784, 1047][i], .45, { type: 'triangle', v: .22 }),
  heart: v => { tone(58, .14, { v: .5 * v }); tone(52, .16, { v: .4 * v, at: .17 }); },
  creak: () => tone(rnd(180, 320), .7, { type: 'sawtooth', v: .03, to: rnd(90, 160) }),
  snore: () => noise(1.1, { f: 180, fto: 90, v: .16, a: .5 }),
  buzz: () => { tone(100, .5, { type: 'sawtooth', v: .12 }); tone(50, .5, { type: 'square', v: .08 }); },
  win: () => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .6, { at: i * .14, type: 'triangle', v: .18 })),
  thunder: () => { noise(2.6, { f: 500, fto: 50, v: .6, a: .05 }); tone(48, 2.2, { v: .35, to: 28 }); },
  screech: () => { tone(900, .9, { type: 'sawtooth', v: .16, to: 200 }); noise(.8, { f: 3000, fto: 400, v: .15 }); }
};

// ───────── three 기본 ─────────
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color(0x040509); scene.fog = new T.FogExp2(0x040509, 0.052);
const cam = new T.PerspectiveCamera(72, 1, 0.08, 70); cam.rotation.order = 'YXZ'; scene.add(cam);
const amb = new T.AmbientLight(0x5a6690, 0.62); scene.add(amb);
const flash = new T.SpotLight(0xfff0d2, 1.7, 26, 0.62, 0.6, 1.2); flash.position.set(0.3, -0.27, -0.6); flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); flash.shadow.camera.near = .4; flash.shadow.camera.far = 24; flash.shadow.bias = -.002; flash.shadow.normalBias = .03; cam.add(flash); cam.add(flash.target); flash.target.position.set(0, -0.1, -6);
const roomL = new T.PointLight(0x8f9ac8, 0.32, 15, 1.5); scene.add(roomL);
const lampL = new T.PointLight(0xff9a50, 1.2, 12, 1.4); lampL.position.set(7, 3.1, 20); scene.add(lampL);
const LAMPS = [], LT = { next: 7, v: 0, re: 0 }; let lampCur = null, lampF = 1;
// ───────── 화면 효과: 빛 번짐 · 색 보정 · 필름 알갱이 ─────────
const FX = { on: true, ok: false, n: 0, acc: 0, done: false };
let rtMain, rtA, rtB, fsScene, fsCam, fsQuad, mBright, mBlur, mFinal;
function fxInit() {
  try {
    const gl2 = renderer.capabilities.isWebGL2, o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
    rtMain = gl2 ? new T.WebGLMultisampleRenderTarget(4, 4, o) : new T.WebGLRenderTarget(4, 4, o); rtMain.texture.encoding = T.sRGBEncoding;
    const o2 = Object.assign({ depthBuffer: false }, o); rtA = new T.WebGLRenderTarget(2, 2, o2); rtB = new T.WebGLRenderTarget(2, 2, o2);
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const sm = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    mBright = sm('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb; c *= .25; c = c * c; float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.55, 1., l); gl_FragColor = vec4(sqrt(c), 1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
    mBlur = sm('uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += (texture2D(t, vUv + dir).rgb + texture2D(t, vUv - dir).rgb) * .194; c += (texture2D(t, vUv + dir * 2.).rgb + texture2D(t, vUv - dir * 2.).rgb) * .121; c += (texture2D(t, vUv + dir * 3.).rgb + texture2D(t, vUv - dir * 3.).rgb) * .054; c += (texture2D(t, vUv + dir * 4.).rgb + texture2D(t, vUv - dir * 4.).rgb) * .016; gl_FragColor = vec4(c, 1.); }', { t: { value: null }, dir: { value: new T.Vector2() } });
    mFinal = sm(`uniform sampler2D t, b; uniform float time, danger, flashv; uniform vec2 res; varying vec2 vUv;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec2 d = vUv - .5; float r2 = dot(d, d); vec2 o = d * r2 * (.011 + danger * .03);
  vec3 c = vec3(texture2D(t, vUv + o).r, texture2D(t, vUv).g, texture2D(t, vUv - o).b); vec2 px = 1. / res;
  vec3 nb = texture2D(t, vUv + vec2(px.x, 0.)).rgb + texture2D(t, vUv - vec2(px.x, 0.)).rgb + texture2D(t, vUv + vec2(0., px.y)).rgb + texture2D(t, vUv - vec2(0., px.y)).rgb;
  c = max(c + (texture2D(t, vUv).rgb - nb * .25) * .5, 0.); c = c * c;
  vec3 bl = texture2D(b, vUv).rgb; c += bl * bl * .8;
  c *= 1.02 + flashv * 1.6;
  float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, .92);
  c *= mix(vec3(.8, .93, 1.18), vec3(1.1, 1., .88), smoothstep(0., .45, l));
  c = mix(c, vec3(l * 1.5, l * .22, l * .18), danger * .4 * smoothstep(.05, .5, r2 * 2.));
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c *= 1. - smoothstep(.16, .8, r2) * .9;
  c = sqrt(c); c += (rnd(vUv * res + fract(time) * 61.) - .5) * .05;
  gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, b: { value: null }, time: { value: 0 }, danger: { value: 0 }, flashv: { value: 0 }, res: { value: new T.Vector2(1, 1) } });
    fsScene = new T.Scene(); fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); fsQuad = new T.Mesh(new T.PlaneGeometry(2, 2), mFinal); fsQuad.frustumCulled = false; fsScene.add(fsQuad); FX.ok = true;
  } catch (e) { FX.ok = false; }
}
function fxSize() { if (!FX.ok) return; const pr = renderer.getPixelRatio(), w = Math.max(4, innerWidth * pr | 0), h = Math.max(4, innerHeight * pr | 0); rtMain.setSize(w, h); rtA.setSize(w >> 2, h >> 2); rtB.setSize(w >> 2, h >> 2); mFinal.uniforms.res.value.set(w, h); }
function draw() {
  if (!(FX.on && FX.ok)) { renderer.setRenderTarget(null); renderer.render(scene, cam); return; }
  try {
    renderer.setRenderTarget(rtMain); renderer.render(scene, cam);
    fsQuad.material = mBright; mBright.uniforms.t.value = rtMain.texture; mBright.uniforms.px.value.set(1 / rtMain.width, 1 / rtMain.height); renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam);
    fsQuad.material = mBlur;
    for (const k of [1.2, 2.6]) { mBlur.uniforms.t.value = rtA.texture; mBlur.uniforms.dir.value.set(k / rtA.width, 0); renderer.setRenderTarget(rtB); renderer.render(fsScene, fsCam); mBlur.uniforms.t.value = rtB.texture; mBlur.uniforms.dir.value.set(0, k / rtA.height); renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam); }
    fsQuad.material = mFinal; mFinal.uniforms.t.value = rtMain.texture; mFinal.uniforms.b.value = rtA.texture; mFinal.uniforms.time.value = S.t; renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
  } catch (e) { FX.ok = false; renderer.setRenderTarget(null); }
}
function setFx(on) { FX.on = on; flash.castShadow = on; $('vig').style.display = on && FX.ok ? 'none' : ''; const b = $('bGfx'); if (b) b.textContent = on && FX.ok ? '그래픽: 최고 ✨' : '그래픽: 가볍게'; }
fxInit();
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fxSize(); }
addEventListener('resize', resize); resize();

// ───────── 그림(텍스처) ─────────
function tex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
function speck(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }
function paintWall(g, W, H, hm, paper, stripe, motif) {
  g.save(); g.scale(W / 256, H / 512); const w = 256, h = 512, wy = 340;
  if (!hm) { g.fillStyle = paper; g.fillRect(0, 0, w, h); }
  g.fillStyle = hm ? '#787878' : stripe; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, wy);
  g.fillStyle = hm ? '#909090' : motif;
  for (let y = 44; y < 330; y += 48) for (let x = 23; x < w; x += 32) { const cx = x + ((y / 48 | 0) % 2 ? 16 : 0); g.save(); g.translate(cx, y); g.rotate(PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); for (const [a, b] of [[0, -11], [0, 11], [-9, 0], [9, 0]]) { g.beginPath(); g.arc(cx + a, y + b, 2.6, 0, 7); g.fill(); } g.beginPath(); g.ellipse(cx, y - 17, 1.6, 4, 0, 0, 7); g.ellipse(cx, y + 17, 1.6, 4, 0, 0, 7); g.fill(); }
  if (!hm) for (let i = 0; i < 10; i++) { const x = Math.random() * w, y = Math.random() * 300, r = 20 + Math.random() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  if (!hm) for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .7; g.beginPath(); let x = Math.random() * w, y = 30; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rnd(-9, 9); y += rnd(8, 30); g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = hm ? '#c4c4c4' : '#20140e'; g.fillRect(0, 0, w, 22); g.fillStyle = hm ? '#e6e6e6' : '#3a2618'; g.fillRect(0, 22, w, 5);
  g.fillStyle = hm ? '#8c8c8c' : '#2b1b12'; g.fillRect(0, wy, w, h - wy); g.fillStyle = hm ? '#eaeaea' : '#4a3020'; g.fillRect(0, wy, w, 8);
  for (let x = 0; x < w; x += 128) {
    if (hm) { g.fillStyle = '#404040'; g.fillRect(x + 12, wy + 22, 104, 116); g.fillStyle = '#a8a8a8'; g.fillRect(x + 20, wy + 30, 88, 100); g.fillStyle = '#bcbcbc'; g.fillRect(x + 28, wy + 38, 72, 84); }
    else { g.strokeStyle = '#150c07'; g.lineWidth = 4; g.strokeRect(x + 14, wy + 24, 100, 112); g.fillStyle = 'rgba(90,60,36,.25)'; g.fillRect(x + 22, wy + 32, 84, 96); g.strokeStyle = '#4d3423'; g.lineWidth = 1.5; g.strokeRect(x + 19, wy + 29, 90, 102); for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(0,0,0,${Math.random() * .16})`; g.lineWidth = .8; g.beginPath(); const yy = wy + 12 + Math.random() * 150; g.moveTo(x, yy); g.lineTo(x + 128, yy + rnd(-3, 3)); g.stroke(); } }
  }
  g.fillStyle = hm ? '#d4d4d4' : '#150c07'; g.fillRect(0, h - 20, w, 20);
  if (!hm) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(.25, 'rgba(0,0,0,0)'); gr.addColorStop(.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); speck(g, w, h, 1400, .1); }
  g.restore();
}
function wallTex(paper, stripe, motif) { return tex(512, 1024, (g, w, h) => paintWall(g, w, h, false, paper, stripe, motif)); }
// 높낮이 그림 → 올록볼록 지도(노멀맵)
function nrm(w, h, draw, k = 2.2) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); draw(g, w, h);
  const d = g.getImageData(0, 0, w, h).data, o = g.createImageData(w, h), q = o.data, Hh = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (Hh(x + 1, y) - Hh(x - 1, y)) * k, dy = (Hh(x, y + 1) - Hh(x, y - 1)) * k, l = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4; q[i] = (-dx * l * .5 + .5) * 255; q[i + 1] = (dy * l * .5 + .5) * 255; q[i + 2] = (l * .5 + .5) * 255; q[i + 3] = 255; }
  g.putImageData(o, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
const TX = {
  wall: [wallTex('#4a2531', 'rgba(0,0,0,.2)', 'rgba(220,180,110,.3)'), wallTex('#23364a', 'rgba(0,0,0,.22)', 'rgba(170,200,220,.25)')],
  wood: tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { const s = 38 + Math.random() * 14; g.fillStyle = `hsl(24,38%,${s * .42}%)`; g.fillRect(0, i * 64, w, 64); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(0,0,0,${.05 + Math.random() * .12})`; g.beginPath(); const y = i * 64 + Math.random() * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + rnd(-5, 5), 170, y + rnd(-5, 5), w, y); g.stroke(); } g.fillStyle = '#0c0705'; g.fillRect(0, i * 64, w, 2.5); g.fillRect((i * 97 + 40) % w, i * 64, 2.5, 64); } speck(g, w, h, 500, .1); }),
  tile: tex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#8fa6a4' : '#5c7774'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = '#1d2726'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } for (let i = 0; i < 8; i++) { const x = Math.random() * w, y = Math.random() * h, r = 16 + Math.random() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(40,60,30,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } speck(g, w, h, 400, .1); }),
  marble: tex(256, 256, (g, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#b9b2a6' : '#1c1a20'; g.fillRect(x * 128, y * 128, 128, 128); } for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.12)`; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } speck(g, w, h, 300, .08); }),
  ceil: tex(128, 128, (g, w, h) => { g.fillStyle = '#2e2925'; g.fillRect(0, 0, w, h); g.fillStyle = '#231f1c'; g.fillRect(14, 14, 100, 100); g.strokeStyle = '#3a332d'; g.lineWidth = 3; g.strokeRect(14, 14, 100, 100); g.strokeStyle = '#191614'; g.lineWidth = 2; g.strokeRect(22, 22, 84, 84); speck(g, w, h, 700, .14); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }),
  rug: tex(128, 128, (g, w, h) => { g.fillStyle = '#5c1820'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a050'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); g.fillStyle = '#c9a050'; g.save(); g.translate(64, 64); g.rotate(PI / 4); g.fillRect(-18, -18, 36, 36); g.restore(); g.fillStyle = '#5c1820'; g.beginPath(); g.arc(64, 64, 10, 0, 7); g.fill(); speck(g, w, h, 300, .12); }),
  books: tex(256, 128, (g, w, h) => { g.fillStyle = '#1a0f09'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) { let x = 3; while (x < w - 6) { const bw = 8 + Math.random() * 12, bh = 44 + Math.random() * 14; g.fillStyle = `hsl(${pick([0, 20, 40, 130, 210, 280])},${30 + Math.random() * 30}%,${16 + Math.random() * 18}%)`; g.fillRect(x, r * 64 + 60 - bh, bw - 1, bh); g.fillStyle = 'rgba(230,200,120,.5)'; g.fillRect(x + 1, r * 64 + 60 - bh + 6, bw - 3, 2); x += bw; } g.fillStyle = '#3a2416'; g.fillRect(0, r * 64 + 60, w, 4); } }),
  win: tex(128, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1730'); gr.addColorStop(1, '#1c3154'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(88, 48, 16, 0, 7); g.fill(); g.fillStyle = '#0b1730'; g.beginPath(); g.arc(80, 44, 14, 0, 7); g.fill(); g.strokeStyle = '#05070c'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(10 + i * 8, h); g.lineTo(30 + i * 14, 110 + i * 9); g.lineTo(18 + i * 20, 80 + i * 6); g.stroke(); } g.strokeStyle = '#17100b'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); })
};
const TXN = {
  wall: nrm(256, 512, g => paintWall(g, 256, 512, true), 2.4),
  wood: nrm(256, 256, (g, w) => { for (let i = 0; i < 4; i++) { g.fillStyle = '#000'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 97 + 40) % w, i * 64, 3, 64); for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(0,0,0,${.08 + Math.random() * .14})`; g.beginPath(); const y = i * 64 + Math.random() * 64; g.moveTo(0, y); g.lineTo(w, y + rnd(-3, 3)); g.stroke(); } } }, 1.8),
  tile: nrm(256, 256, (g, w, h) => { g.strokeStyle = '#000'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, 2.4),
  marble: nrm(256, 256, (g, w, h) => { g.strokeStyle = '#000'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, 1.5),
  ceil: nrm(128, 128, (g) => { g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#5c5c5c'; g.fillRect(14, 14, 100, 100); g.fillStyle = '#868686'; g.fillRect(22, 22, 84, 84); }, 1.8)
};
const aoTex = tex(8, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); });
const crackTex = tex(128, 128, (g) => { g.lineCap = 'round'; const br = (x, y, a, n, lw) => { g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += rnd(-.7, .7); x += Math.cos(a) * 10; y += Math.sin(a) * 10; g.lineTo(x, y); if (lw > 1 && Math.random() < .3) { g.stroke(); br(x, y, a + rnd(-1.2, 1.2), 4, lw * .5); g.beginPath(); g.moveTo(x, y); } } g.stroke(); }; br(20, 10, 1, 13, 2.6); br(70, 20, 1.6, 9, 1.6); });
const rainTex = tex(64, 128, (g) => { g.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = Math.random() * 64, y = Math.random() * 128, l = 8 + Math.random() * 16; g.strokeStyle = `rgba(200,220,255,${.25 + Math.random() * .5})`; g.lineWidth = .8 + Math.random(); for (const oy of [-128, 0, 128]) { g.beginPath(); g.moveTo(x, y + oy); g.lineTo(x - 2, y + l + oy); g.stroke(); } } });
const glowTex = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(.6, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const beamTex = tex(64, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); const s = g.createLinearGradient(0, 0, 64, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.25, 'rgba(0,0,0,0)'); s.addColorStop(.48, 'rgba(0,0,0,.5)'); s.addColorStop(.52, 'rgba(0,0,0,.5)'); s.addColorStop(.75, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = s; g.fillRect(0, 0, 64, 128); });
const poolTex = tex(64, 64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.fillRect(10, 8, 20, 22); g.fillRect(34, 8, 20, 22); g.fillRect(10, 34, 20, 22); g.fillRect(34, 34, 20, 22); });
const mistTex = tex(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 26 + Math.random() * 46; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } }, 5, 4);
const runTex = tex(128, 64, (g) => { g.fillStyle = '#531419'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#c9a050'; g.fillRect(0, 5, 128, 3); g.fillRect(0, 56, 128, 3); g.fillStyle = '#7a2228'; g.fillRect(0, 12, 128, 40); g.fillStyle = '#c9a050'; for (const x of [32, 96]) { g.save(); g.translate(x, 32); g.rotate(PI / 4); g.fillRect(-8, -8, 16, 16); g.restore(); } g.fillStyle = '#531419'; for (const x of [32, 96]) { g.beginPath(); g.arc(x, 32, 4, 0, 7); g.fill(); } speck(g, 128, 64, 200, .12); }, 13, 1);
const zTex = tex(64, 64, (g) => { g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#cfe6ff'; g.fillText('Z', 32, 52); });
function ghostFace(g, x, y, s, a) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#0a0a0e'; g.beginPath(); g.ellipse(0, 6, 46, 62, 0, 0, 7); g.fill(); g.fillRect(-46, 6, 92, 90);
  g.fillStyle = '#d9dde2'; g.beginPath(); g.ellipse(0, 0, 30, 42, 0, 0, 7); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.ellipse(-12, -8, 8, 11, 0, 0, 7); g.ellipse(12, -8, 8, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 22, 9, 13, 0, 0, 7); g.fill();
  g.fillStyle = '#c22'; g.beginPath(); g.arc(-12, -7, 2, 0, 7); g.arc(12, -7, 2, 0, 7); g.fill();
  g.fillStyle = '#0a0a0e'; for (let i = -3; i <= 3; i++) g.fillRect(i * 9 - 2, -46, 4, 24 + Math.abs(i * 7) % 16);
  g.restore();
}
function portraitTex(v) { return tex(128, 160, (g, w, h) => { g.fillStyle = '#8a6a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a431a'; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = ['#1c241c', '#241c24', '#1c2028'][v % 3]; g.fillRect(12, 12, w - 24, h - 24); g.fillStyle = '#0d0d12'; g.beginPath(); g.ellipse(64, 150, 44, 50, 0, 0, 7); g.fill(); g.fillStyle = ['#b9a890', '#a9b0a0', '#b0a0a8'][v % 3]; g.beginPath(); g.ellipse(64, 70, 22, 29, 0, 0, 7); g.fill(); g.fillStyle = '#17120e'; g.beginPath(); g.ellipse(64, 46, 25, 14, 0, PI, 0); g.fill(); if (v % 2) g.fillRect(40, 44, 8, 50), g.fillRect(80, 44, 8, 50); g.fillStyle = '#111'; g.fillRect(52, 64, 8, 5); g.fillRect(68, 64, 8, 5); g.fillStyle = '#fff'; g.fillRect(55, 65, 2, 2); g.fillRect(71, 65, 2, 2); g.strokeStyle = '#3a2a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(56, 86); g.quadraticCurveTo(64, v % 2 ? 82 : 90, 72, 86); g.stroke(); speck(g, w, h, 300, .12); }); }

// ───────── 만들기 도구 ─────────
const mats = {};
const LC = c => new T.Color(c).convertSRGBToLinear();
const M = (color, o = {}) => { const k = color + JSON.stringify(o); if (mats[k]) return mats[k]; const p = Object.assign({ shininess: 12 }, o, { color: LC(color) }); if (o.emissive != null) p.emissive = LC(o.emissive); return mats[k] = new T.MeshPhongMaterial(p); };
const GLOW = (color, i = 1) => M(0x000000, { emissive: color, emissiveIntensity: i });
const FG = [new T.Group(), new T.Group()], ALWAYS = new T.Group(); scene.add(FG[0], FG[1], ALWAYS);
function box(p, w, h, d, m, x, y, z, ry) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; p.add(o); return o; }
function cyl(p, rt, rb, h, m, x, y, z, seg = 10) { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); p.add(o); return o; }
function sph(p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) { const o = new T.Mesh(new T.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; }
function plane(p, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; }
const OBS = []; const obs = (l, x0, z0, x1, z1) => OBS.push({ l, x0: x0 - .28, z0: z0 - .28, x1: x1 + .28, z1: z1 + .28 });
const flames = [], spinners = [], glowM = {};
function glow(p, x, y, z, sc, color, op = 1) { const k = color + '_' + op, m = glowM[k] || (glowM[k] = new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); const sp = new T.Sprite(m); sp.position.set(x, y, z); sp.scale.set(sc, sc, 1); p.add(sp); return sp; }
const winMat = new T.MeshBasicMaterial({ map: TX.win }), beamMat = new T.MeshBasicMaterial({ color: 0x7f9fe0, map: beamTex, transparent: true, opacity: .08, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), poolMat = new T.MeshBasicMaterial({ color: 0x7f9fe0, map: poolTex, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false });
const addM = (color, op) => new T.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
const poolWarm = addM(0xff8a3a, .3), poolWarm2 = addM(0xff9a50, .15), rainMat = new T.MeshBasicMaterial({ map: rainTex, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false }), aoMat = new T.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }), crackMat = new T.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: .75, depthWrite: false });
const BOOKS = [[], [], [], [], [], []], armors = []; let embers = null;
function flat(p, w, d, m, x, y, z, up = true) { const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = up ? -PI / 2 : PI / 2; o.position.set(x, y, z); p.add(o); return o; }

// ───────── 집 짓기 ─────────
const doors = [], doorAt = {};
function buildHouse() {
  const dm = new T.Object3D();
  for (let f = 0; f < 2; f++) {
    const walls = [], fl = { wood: [], tile: [], marble: [] }, ce = [];
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) {
      const c = cell(f, x, z);
      if (solid(c)) { let near = false; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (!solid(cell(f, x + dx, z + dz))) near = true; if (near) walls.push([x, z]); continue; }
      if (c === 'S') { if (f === 1) ce.push([x, z]); continue; }
      fl[(c === 'T' || c === 'W') ? 'tile' : c === 'E' ? 'marble' : 'wood'].push([x, z]); ce.push([x, z]);
    }
    const wm = new T.InstancedMesh(new T.BoxGeometry(CS, FH, CS), new T.MeshPhongMaterial({ map: TX.wall[f], normalMap: TXN.wall, normalScale: new T.Vector2(.6, .6), shininess: 16, specular: 0x1e1e1e }), walls.length);
    walls.forEach(([x, z], i) => { dm.position.set(x * CS + 1, f * FH + 2, z * CS + 1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); wm.setMatrixAt(i, dm.matrix); }); FG[f].add(wm);
    for (const k in fl) { if (!fl[k].length) continue; const m = new T.InstancedMesh(new T.PlaneGeometry(CS, CS), new T.MeshPhongMaterial({ map: TX[k], normalMap: TXN[k], normalScale: new T.Vector2(.85, .85), shininess: k === 'wood' ? 45 : 110, specular: k === 'wood' ? 0x3a3026 : 0x8a8a8a }), fl[k].length); fl[k].forEach(([x, z], i) => { dm.position.set(x * CS + 1, f * FH + .002, z * CS + 1); dm.rotation.set(-PI / 2, 0, 0); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); }); FG[f].add(m); }
    const cm = new T.InstancedMesh(new T.PlaneGeometry(CS, CS), new T.MeshPhongMaterial({ map: TX.ceil, normalMap: TXN.ceil, shininess: 4 }), ce.length);
    ce.forEach(([x, z], i) => { dm.position.set(x * CS + 1, f * FH + FH - .01, z * CS + 1); dm.rotation.set(PI / 2, 0, 0); dm.updateMatrix(); cm.setMatrixAt(i, dm.matrix); }); FG[f].add(cm);
    // 몰딩(걸레받이·허리 몰딩·천장 몰딩)과 구석 그늘
    const faces = []; for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) { const c = cell(f, x, z); if (solid(c) || c === 'S' || c === 'D') continue; for (const [dx, dz] of DIRS) if (solid(cell(f, x + dx, z + dz))) faces.push([x * CS + 1 + dx, z * CS + 1 + dz, dx, dz]); }
    const trim = (h, d, y, mat) => { const m = new T.InstancedMesh(new T.BoxGeometry(CS, h, d), mat, faces.length); faces.forEach(([fx, fz, dx, dz], i) => { dm.position.set(fx - dx * d / 2, f * FH + y, fz - dz * d / 2); dm.rotation.set(0, dx ? PI / 2 : 0, 0); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); }); FG[f].add(m); };
    const tw = M(0x2a1a10, { shininess: 45 }); trim(.2, .07, .1, tw); trim(.09, .06, 1.36, M(0x4a3020, { shininess: 55 })); trim(.2, .1, 3.88, tw); trim(.08, .17, 3.74, M(0x3a2618, { shininess: 45 }));
    for (const up of [true, false]) { const m = new T.InstancedMesh(new T.PlaneGeometry(CS, .95), aoMat, faces.length); faces.forEach(([fx, fz, dx, dz], i) => { dm.position.set(fx - dx * .475, f * FH + (up ? .006 : FH - .016), fz - dz * .475); dm.rotation.set(up ? -PI / 2 : PI / 2, 0, up ? Math.atan2(dx, dz) : Math.atan2(dx, -dz)); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); }); m.renderOrder = 2; FG[f].add(m); }
    // 문
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) if (cell(f, x, z) === 'D') {
      const bx = x * CS, bz = z * CS + 1, by = f * FH, wd = M(0x3a2416, { shininess: 30 });
      box(FG[f], CS, 1, CS, M(0x2a1a14), bx + 1, by + 3.5, bz);
      box(FG[f], .14, 3, .5, wd, bx + .07, by + 1.5, bz); box(FG[f], .14, 3, .5, wd, bx + 1.93, by + 1.5, bz); box(FG[f], CS, .16, .5, wd, bx + 1, by + 3, bz);
      const pv = new T.Group(); pv.position.set(bx + .15, by, bz); FG[f].add(pv);
      const leaf = box(pv, 1.7, 2.9, .09, M(0x4a2d18, { shininess: 40 }), .85, 1.45, 0);
      box(pv, 1.3, 1, .11, M(0x3d2513), .85, 2.1, 0); box(pv, 1.3, 1, .11, M(0x3d2513), .85, .8, 0); sph(pv, .07, M(0xc9a050, { shininess: 90 }), 1.5, 1.4, .09); sph(pv, .07, M(0xc9a050, { shininess: 90 }), 1.5, 1.4, -.09);
      const ch = new T.Group(); pv.add(ch); const cmat = M(0x2a2a30, { shininess: 80 });
      for (const s of [-1, 1]) { const a = box(ch, 2.1, .1, .05, cmat, .85, 1.5, s * .08); a.rotation.z = .55; const b = box(ch, 2.1, .1, .05, cmat, .85, 1.5, s * .08); b.rotation.z = -.55; box(ch, .34, .36, .08, GLOW(0xff2a1a, 1.2), .85, 1.45, s * .1); }
      ch.visible = false; pv.rotation.y = -PI / 2 * .96;
      const d = { f, x, z, pv, ch, leaf, locked: false, t: 0, rot: -PI / 2 * .96 }; doors.push(d); doorAt[f + ',' + x + ',' + z] = d;
    }
  }
  // 계단
  const sm = M(0x3d2718, { shininess: 25 }), cm2 = M(0x6a1820);
  for (let i = 0; i < 16; i++) { const h = (i + 1) * .25; box(ALWAYS, 2, h, .5, sm, 17, h / 2, 14.25 + i * .5); box(ALWAYS, 1.1, .02, .5, cm2, 17, h + .011, 14.25 + i * .5); }
  for (let i = 0; i <= 16; i++) box(FG[1], .055, .92, .055, sm, 16, FH + .5, 14 + i * .5); for (let i = 1; i < 4; i++) box(FG[1], .055, .92, .055, sm, 16 + i * .5, FH + .5, 14); box(FG[1], .08, .06, 8, sm, 16, FH + .08, 18); box(FG[1], 2, .06, .08, sm, 17, FH + .08, 14); for (const [nx, nz] of [[16, 14], [16, 22], [18, 14]]) { box(FG[1], .16, 1.25, .16, M(0x2a1a10, { shininess: 40 }), nx, FH + .62, nz); sph(FG[1], .11, M(0x5a3a22, { shininess: 60 }), nx, FH + 1.32, nz); } box(FG[1], .16, .08, 8, M(0x5a3a22), 16, FH + 1.02, 18); box(FG[1], 2, .08, .16, M(0x5a3a22), 17, FH + 1.02, 14);
}

// 가구
const pics = [], mists = []; let mirrorTex, mirrorCtx, mirrorMesh, frontDoor = {}, orc, ceilMon, clockHands = {}, potGlow, fuseLamp, mbox;
function pic(f, x, y, z, ry, v) { const g = new T.Group(); g.position.set(x, f * FH + y, z); g.rotation.y = ry; FG[f].add(g); box(g, 1.1, 1.35, .07, M(0x7a5a1e, { shininess: 70 }), 0, 0, 0); box(g, 1.0, 1.25, .08, M(0x2a1c0c), 0, 0, 0); const m = plane(g, .95, 1.2, new T.MeshPhongMaterial({ map: portraitTex(v), emissive: 0xff2020, emissiveIntensity: 0 }), 0, 0, .045); pics.push(m); }
function windowAt(f, x, z, ry) {
  const g = new T.Group(); g.position.set(x, f * FH, z); g.rotation.y = ry; FG[f].add(g); plane(g, 1.5, 2.2, winMat, 0, 2.1, 0); plane(g, 1.42, 2.12, rainMat, 0, 2.1, .012);
  const cu = M(0x4a1218, { shininess: 3 }); for (const s of [-1, 1]) { box(g, .2, 2.7, .09, cu, s * .9, 1.95, .06); box(g, .16, 2.7, .12, cu, s * 1.06, 1.95, .07); box(g, .14, 2.7, .07, cu, s * 1.2, 1.95, .05); } box(g, 2.7, .3, .1, cu, 0, 3.3, .08); box(g, 2.9, .06, .06, M(0x8a6a2a, { shininess: 80 }), 0, 3.48, .1); box(g, 1.7, .08, .2, M(0x3a2416), 0, .96, .08);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-.75, 3.2, .03, .75, 3.2, .03, -1.15, .03, 3.3, 1.15, .03, 3.3], 3)); bg.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); bg.setIndex([0, 2, 1, 1, 2, 3]); g.add(new T.Mesh(bg, beamMat));
  const pool = new T.Mesh(new T.PlaneGeometry(2.3, 2.2), poolMat); pool.rotation.x = -PI / 2; pool.position.set(0, .025, 2.5); g.add(pool);
}
function candle(p, x, y, z) { cyl(p, .035, .04, .22, M(0xe8e0c8), x, y + .11, z, 6); const fl = sph(p, .05, new T.MeshBasicMaterial({ color: 0xffd080 }), x, y + .27, z, 1, 1.7, 1); flames.push(fl); glow(p, x, y + .28, z, .55, 0xff9a40, .7); }
function sconce(f, x, z, ry) { const g = new T.Group(); g.position.set(x, f * FH + 2.25, z); g.rotation.y = ry; FG[f].add(g); const br = M(0x8a6a2a, { shininess: 90 }); box(g, .16, .4, .05, br, 0, 0, .03); box(g, .04, .04, .24, br, 0, -.1, .14); cyl(g, .07, .03, .05, br, 0, -.07, .26, 8); candle(g, 0, -.05, .26); plane(g, 2.4, 2.4, poolWarm, 0, .2, .014); flat(FG[f], 3, 3, poolWarm2, x + Math.sin(ry) * 1.1, f * FH + .03, z + Math.cos(ry) * 1.1); LAMPS.push({ x: x + Math.sin(ry) * .4, y: f * FH + 2.6, z: z + Math.cos(ry) * .4 }); }
function chandelier(f, x, z) { flat(FG[f], 6.5, 6.5, poolWarm2, x, f * FH + .032, z); flat(FG[f], 3.6, 3.6, poolWarm, x, f * FH + FH - .03, z, false); LAMPS.push({ x, y: f * FH + 3.0, z }); const g = new T.Group(); g.position.set(x, f * FH + 3.25, z); FG[f].add(g); cyl(g, .02, .02, 1.5, M(0x2a2a30), 0, .4, 0, 5); const r = new T.Mesh(new T.TorusGeometry(.6, .04, 6, 18), M(0x8a6a2a, { shininess: 80 })); r.rotation.x = PI / 2; g.add(r); for (let i = 0; i < 6; i++) candle(g, Math.cos(i * PI / 3) * .6, 0, Math.sin(i * PI / 3) * .6); }
function shelf(f, x, z, ry, w = 2.6) {
  const g = new T.Group(); g.position.set(x, f * FH, z); g.rotation.y = ry; FG[f].add(g); const dk = M(0x1c110a), wd = M(0x3a2416, { shininess: 35 });
  box(g, w, 3, .12, dk, 0, 1.5, -.19); for (let r = 0; r < 6; r++) box(g, w, .05, .5, wd, 0, .025 + r * .59, 0); for (const sx of [-1, 1]) box(g, .06, 3, .5, wd, sx * (w / 2 - .03), 1.5, 0); box(g, w + .12, .1, .58, wd, 0, 3.02, 0);
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let r = 0; r < 5; r++) { let bx = -w / 2 + .09; while (bx < w / 2 - .16) { const bw = rnd(.045, .1), bh = rnd(.34, .5); if (Math.random() < .92) { const lx = bx + bw / 2, lz = .04 + rnd(-.03, .04); BOOKS[ri(0, 5)].push([x + lx * c + lz * sn, f * FH + .05 + r * .59 + bh / 2, z - lx * sn + lz * c, ry, bw, bh, Math.random() < .07 ? rnd(-.22, .22) : 0]); } else bx += rnd(.05, .2); bx += bw + .003; } }
}
function cobweb(f, x, y, z, ry) { const t = tex(64, 64, (g) => { g.strokeStyle = 'rgba(220,220,230,.55)'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(64 * Math.cos(i * PI / 12), 64 * Math.sin(i * PI / 12)); g.stroke(); } for (let r = 12; r < 64; r += 10) { g.beginPath(); g.arc(0, 0, r, 0, PI / 2); g.stroke(); } }); const m = plane(FG[f], 1.2, 1.2, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide }), x, f * FH + y, z, ry); m.rotation.z = PI; return m; }
function keyMesh() { const g = new T.Group(), m = new T.MeshPhongMaterial({ color: 0xffd65a, emissive: 0xd89a10, emissiveIntensity: .9, shininess: 100 }); const r = new T.Mesh(new T.TorusGeometry(.13, .04, 8, 16), m); r.position.y = .2; g.add(r); box(g, .05, .34, .05, m, 0, -.1, 0); box(g, .13, .05, .05, m, .07, -.2, 0); box(g, .1, .05, .05, m, .06, -.1, 0); glow(g, 0, 0, 0, .95, 0xffb030, .4); return g; }

function furnish() {
  let g, f, Y;
  const wd = M(0x3a2416, { shininess: 30 }), wl = M(0x6b4526, { shininess: 30 }), red = M(0x6a1c22), wht = M(0xcfd6d6, { shininess: 90 }), mtl = M(0x3a3d44, { shininess: 90 }), blk = M(0x15151a), stone = M(0x55504c);
  const rug = (f, x, z, w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshPhongMaterial({ map: TX.rug })); m.rotation.x = -PI / 2; m.position.set(x, f * FH + .012, z); FG[f].add(m); };
  // ── 1층 거실 L (x2~12, z2~10)
  f = 0; g = FG[0];
  box(g, 2.6, 2.2, .7, stone, 7, 1.1, 2.35); box(g, 3, .16, .9, wd, 7, 2.28, 2.4); box(g, 1.3, 1.1, .2, blk, 7, .6, 2.62); const fire = plane(g, 1.1, .8, new T.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .85 }), 7, .5, 2.74); flames.push(fire); fire.userData.fire = 1; glow(g, 7, .6, 2.9, 2.6, 0xff6a1a, .55); LAMPS.push({ x: 7, y: 1.1, z: 3.4 }); for (let i = 0; i < 3; i++) { const lg = cyl(g, .07, .08, .9, M(0x1a100a), 6.8 + i * .2, .12 + (i % 2) * .1, 2.7, 6); lg.rotation.z = PI / 2 + i * .2; }
  candle(g, 6, 2.36, 2.4); candle(g, 8, 2.36, 2.4); pic(0, 7, 3.05, 2.72, 0, 0);
  rug(0, 7, 6, 5, 3.4); box(g, 2.6, .5, 1, red, 7, .32, 7.4); box(g, 2.6, .7, .25, red, 7, .75, 7.85); box(g, .3, .7, 1, red, 5.6, .5, 7.4); box(g, .3, .7, 1, red, 8.4, .5, 7.4); obs(0, 5.5, 6.9, 8.5, 8);
  box(g, 1.3, .45, .8, wd, 7, .23, 5.4); obs(0, 6.35, 5, 7.65, 5.8); candle(g, 7, .46, 5.4);
  // 괘종시계
  box(g, .7, 2.6, .5, wd, 2.3, 1.3, 6); box(g, .9, .14, .6, wl, 2.3, 2.66, 6); const cf = cyl(g, .28, .28, .04, M(0xe8dfc4), 2.57, 2.1, 6, 20); cf.rotation.z = PI / 2;
  clockHands.h = box(g, .02, .16, .03, blk, 2.6, 2.1, 6); clockHands.m = box(g, .02, .24, .02, blk, 2.61, 2.1, 6); const pend = cyl(g, .09, .09, .03, M(0xc9a050, { shininess: 90 }), 2.58, 1.0, 6, 12); pend.rotation.z = PI / 2; clockHands.p = pend; obs(0, 2, 5.7, 2.65, 6.3);
  windowAt(0, 2.02, 3.5, PI / 2); windowAt(0, 2.02, 8.5, PI / 2); pic(0, 11.98, 4, -PI / 2, 1); pic(0, 11.98, 7, -PI / 2, 2); chandelier(0, 7, 6); cobweb(0, 2.05, 3.4, 2.05, 0);
  // ── 부엌 K (x14~22, z2~10)
  box(g, 8, .95, .8, wl, 18, .48, 2.4); box(g, 8, .08, .9, stone, 18, .98, 2.42); obs(0, 14, 2, 22, 2.8);
  box(g, 1, 2.2, .9, wht, 21.4, 1.1, 2.45); box(g, .04, .5, .04, mtl, 20.95, 1.4, 2.92);
  cyl(g, .42, .3, .5, blk, 18, 1.3, 2.45, 14); potGlow = cyl(g, .38, .38, .03, new T.MeshBasicMaterial({ color: 0x55ff66 }), 18, 1.55, 2.45, 14); flames.push(potGlow); potGlow.userData.pot = 1; box(g, 1, .06, .7, mtl, 18, 1.03, 2.45);
  box(g, 2.4, .1, 1.3, wd, 18, .9, 6.5); for (const [a, b] of [[-1, -.5], [1, -.5], [-1, .5], [1, .5]]) box(g, .1, .9, .1, wd, 18 + a, .45, 6.5 + b); obs(0, 16.8, 5.85, 19.2, 7.15); candle(g, 18, .95, 6.5); box(g, .5, .04, .4, M(0xe9dcb8), 17.3, .97, 6.4);
  for (let i = 0; i < 4; i++) { const pn = cyl(g, .18, .14, .1, mtl, 15 + i * .7, 2.3, 2.15, 10); pn.rotation.x = PI / 2; } windowAt(0, 16, 2.02, 0); pic(0, 14.02, 6, PI / 2, 2);
  // ── 1층 화장실 T (x24~28, z2~10)
  box(g, 1.4, .85, .55, wht, 26, .43, 2.32); box(g, 1.7, 1.3, .06, wd, 26, 1.75, 2.04);
  mirrorTex = tex(256, 192, (c) => { mirrorCtx = c; }); mirrorMesh = plane(g, 1.55, 1.15, new T.MeshBasicMaterial({ map: mirrorTex }), 26, 1.75, 2.08);
  box(g, .5, .45, .7, wht, 27.6, .23, 6); box(g, .5, .7, .2, wht, 27.6, .6, 5.6); obs(0, 27.3, 5.5, 28, 6.4);
  box(g, 1.6, .6, .9, wht, 26.2, .3, 9.45); box(g, 1.4, .05, .7, M(0x334a44, { shininess: 100 }), 26.2, .56, 9.45); obs(0, 25.3, 9, 27.1, 10); cobweb(0, 27.95, 3.4, 2.05, 0);
  // ── 현관 E (x2~12, z16~24)
  rug(0, 7, 20.5, 3, 5.4); chandelier(0, 7, 20); pic(0, 2.02, 18.5, PI / 2, 0); pic(0, 2.02, 21.5, PI / 2, 1); pic(0, 11.98, 20, -PI / 2, 2); windowAt(0, 4.3, 23.98, PI); windowAt(0, 9.7, 23.98, PI);
  box(g, .5, 1.9, .5, wd, 11.5, .95, 23.4); sph(g, .22, blk, 11.5, 2, 23.4); box(g, 1.2, .8, .45, wd, 2.3, .4, 16.5, PI / 2); candle(g, 2.3, .8, 16.5);
  { // 현관문
    const fd = new T.Group(); fd.position.set(7, 0, 23.96); g.add(fd); const dw = M(0x2e1b10, { shininess: 40 });
    box(fd, 2.5, .2, .2, wd, 0, 3.3, 0); box(fd, .2, 3.3, .2, wd, -1.2, 1.65, 0); box(fd, .2, 3.3, .2, wd, 1.2, 1.65, 0);
    frontDoor.light = plane(fd, 2.2, 3.2, new T.MeshBasicMaterial({ color: 0xfff4c8, fog: false }), 0, 1.6, .02, PI); frontDoor.light.visible = false;
    frontDoor.L = new T.Group(); frontDoor.L.position.set(-1.1, 0, -.03); fd.add(frontDoor.L); box(frontDoor.L, 1.1, 3.2, .1, dw, .55, 1.6, 0); box(frontDoor.L, .8, 1.1, .12, M(0x3a2315), .55, 2.2, 0); box(frontDoor.L, .8, 1.1, .12, M(0x3a2315), .55, .8, 0);
    frontDoor.R = new T.Group(); frontDoor.R.position.set(1.1, 0, -.03); fd.add(frontDoor.R); box(frontDoor.R, 1.1, 3.2, .1, dw, -.55, 1.6, 0); box(frontDoor.R, .8, 1.1, .12, M(0x3a2315), -.55, 2.2, 0); box(frontDoor.R, .8, 1.1, .12, M(0x3a2315), -.55, .8, 0);
    frontDoor.locks = []; for (let i = 0; i < 7; i++) { const lk = new T.Group(); lk.position.set(0, .55 + i * .36, -.13); fd.add(lk); const m = new T.MeshPhongMaterial({ color: 0xb88a2e, emissive: 0x802010, emissiveIntensity: .7, shininess: 90 }); box(lk, .24, .2, .08, m, 0, 0, 0); const sh = new T.Mesh(new T.TorusGeometry(.07, .02, 6, 12, PI), mtl); sh.position.y = .1; lk.add(sh); box(lk, .7, .05, .04, mtl, 0, 0, .03); lk.userData.m = m; frontDoor.locks.push(lk); }
  }
  // ── 서재 B (x20~28, z16~24)
  shelf(0, 27.72, 19, -PI / 2, 3.2); shelf(0, 27.72, 22.2, -PI / 2, 2.6); shelf(0, 20.28, 21, PI / 2, 5); shelf(0, 24, 23.72, PI, 6); shelf(0, 21.5, 16.28, 0, 2.6);
  rug(0, 24.5, 20.3, 4, 3.4); box(g, 1.8, .85, .9, wd, 26, .43, 17.2); obs(0, 25.1, 16.75, 26.9, 17.65); candle(g, 26.5, .86, 17.2); box(g, .5, .08, .36, M(0x6a1c22), 25.7, .9, 17.2); pic(0, 27.2, 3.0, 16.03, 0, 1);
  { // 소리의 파수꾼 (오크)
    orc = new T.Group(); orc.position.set(24.5, 0, 20.6); g.add(orc); const sk = M(0x4f7a3a, { shininess: 20 }), dk = M(0x35552a), lth = M(0x4a3020);
    const body = sph(orc, .8, sk, 0, .85, 0, 1.15, 1, 1); box(orc, 1.5, .3, 1.2, lth, 0, .55, 0); const head = new T.Group(); head.position.set(0, 1.75, .15); orc.add(head);
    sph(head, .5, sk, 0, 0, 0, 1.1, .95, 1); box(head, .7, .28, .45, dk, 0, -.3, .2); for (const s of [-1, 1]) { const tk = new T.Mesh(new T.ConeGeometry(.07, .3, 6), M(0xf2ead0)); tk.position.set(s * .25, -.12, .42); head.add(tk); const er = new T.Mesh(new T.ConeGeometry(.16, .55, 6), sk); er.position.set(s * .62, .1, -.05); er.rotation.z = -s * 1.2; head.add(er); }
    orc.userData.eyes = [-1, 1].map(s => sph(head, .09, new T.MeshBasicMaterial({ color: 0x222a18 }), s * .2, .08, .44, 1, .25, .6)); box(head, .5, .08, .1, dk, 0, .22, .44);
    for (const s of [-1, 1]) { const arm = cyl(orc, .22, .26, 1.1, sk, s * 1.02, .75, .15, 8); arm.rotation.z = s * .35; sph(orc, .28, dk, s * 1.2, .25, .3); const lg = cyl(orc, .28, .3, .9, sk, s * .45, .25, .7, 8); lg.rotation.x = PI / 2; }
    const club = cyl(orc, .22, .1, 1.6, lth, 1.6, .2, -.2, 8); club.rotation.z = PI / 2; for (let i = 0; i < 5; i++) { const sp = new T.Mesh(new T.ConeGeometry(.05, .16, 5), M(0xb8b8c0, { shininess: 90 })); sp.position.set(2.15 + (i % 2) * .08, .2 + Math.cos(i * 1.26) * .22, -.2 + Math.sin(i * 1.26) * .22); sp.rotation.x = i * 1.26 + PI / 2; orc.add(sp); } sph(head, .11, dk, 0, -.05, .5, 1.2, .8, 1); for (const s of [-1, 1]) { const pd = sph(orc, .3, M(0x2e1d12), s * .98, 1.3, .05, 1.1, .55, 1.1); const sk2 = new T.Mesh(new T.ConeGeometry(.08, .3, 6), M(0xb8b8c0, { shininess: 90 })); sk2.position.set(s * 1.05, 1.65, .05); sk2.rotation.z = -s * .4; orc.add(sk2); } sph(orc, .1, M(0xc9a050, { shininess: 100 }), 0, .62, .62); orc.userData.zs = [0, 1, 2].map(i => { const z = new T.Sprite(new T.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false })); orc.add(z); return z; }); orc.userData.body = body; orc.userData.head = head; obs(0, 23.6, 19.8, 25.4, 21.4);
  }
  // ── v3: 의자 · 안락의자 · 쿠션 · 갑옷 · 벽 금 · 불티
  const chair = (p, x, y, z, ry) => { const c = new T.Group(); c.position.set(x, y, z); c.rotation.y = ry; p.add(c); box(c, .46, .06, .46, wl, 0, .46, 0); box(c, .46, .62, .05, wl, 0, .8, -.2); box(c, .34, .3, .03, red, 0, .86, -.17); box(c, .4, .04, .4, red, 0, .5, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(c, .05, .46, .05, wd, a * .19, .23, b * .19); };
  chair(g, 17.3, 0, 7.55, PI); chair(g, 18.7, 0, 7.55, PI + .25); chair(g, 17.3, 0, 5.45, 0); chair(g, 18.9, 0, 5.3, .5);
  const cush = M(0x7a2228, { shininess: 6 }); box(g, 1.22, .16, .82, cush, 6.37, .63, 7.36); box(g, 1.22, .16, .82, cush, 7.63, .63, 7.36); box(g, .5, .42, .14, M(0x8a6a2a), 6.1, .9, 7.66, .2).rotation.x = -.3; box(g, .5, .42, .14, M(0x2a4a5a), 7.95, .9, 7.66, -.15).rotation.x = -.3;
  for (const [ax, az, ar] of [[4.2, 4.3, .7], [9.8, 4.3, -.7]]) { const c = new T.Group(); c.position.set(ax, 0, az); c.rotation.y = ar; g.add(c); const fab = M(0x23402e, { shininess: 6 }); box(c, .95, .42, .9, fab, 0, .26, 0); box(c, .95, .95, .2, fab, 0, .72, -.38); box(c, .18, .62, .9, fab, -.44, .5, 0); box(c, .18, .62, .9, fab, .44, .5, 0); box(c, .6, .12, .6, M(0x2e5a40), 0, .5, .05); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(c, .07, .1, .07, wd, a * .38, .05, b * .36); obs(0, ax - .45, az - .45, ax + .45, az + .45); }
  const armor = (f, x, z, ry) => { const a = new T.Group(); a.position.set(x, f * FH, z); a.rotation.y = ry; FG[f].add(a); const st = M(0x6a7078, { shininess: 120, specular: 0x9a9a9a }), dkm = M(0x2a2c32, { shininess: 90 });
    box(a, .7, .22, .7, stone, 0, .11, 0); for (const s of [-1, 1]) { cyl(a, .09, .11, .85, st, s * .14, .65, 0, 8); box(a, .16, .1, .3, dkm, s * .14, .27, .06); cyl(a, .07, .08, .7, st, s * .38, 1.35, 0, 8); sph(a, .14, st, s * .34, 1.75, 0, 1.1, .8, 1.1); sph(a, .08, dkm, s * .38, .97, 0); }
    cyl(a, .27, .2, .7, st, 0, 1.42, 0, 10); cyl(a, .22, .27, .16, dkm, 0, 1.05, 0, 10); box(a, .08, .5, .02, M(0x8a6a2a, { shininess: 100 }), 0, 1.45, .25);
    const h = new T.Group(); h.position.y = 1.98; a.add(h); sph(h, .19, st, 0, 0, 0, 1, 1.12, 1); box(h, .3, .035, .1, new T.MeshBasicMaterial({ color: 0xa01810 }), 0, .02, .15); box(h, .03, .2, .1, dkm, 0, -.08, .16); const pl = new T.Mesh(new T.ConeGeometry(.06, .4, 6), M(0x7a1418)); pl.position.set(0, .34, -.05); pl.rotation.x = -.4; h.add(pl);
    cyl(a, .025, .025, 2.5, M(0x3a2416), .46, 1.4, .1, 6); box(a, .03, .42, .3, st, .46, 2.45, .16); const tip = new T.Mesh(new T.ConeGeometry(.05, .3, 6), st); tip.position.set(.46, 2.8, .1); a.add(tip);
    armors.push({ h, x, z, ry, l: f }); obs(f, x - .3, z - .3, x + .3, z + .3); };
  armor(0, 13.2, 12.36, 0); armor(0, 19.6, 13.64, PI); armor(1, 13.2, 12.36, 0);
  for (const [cf, cx, cy, cz, cr, cs] of [[0, 3.6, 2.6, 12.03, 0, 1.6], [0, 25.4, 2.2, 13.97, PI, 1.4], [0, 2.03, 2.4, 20, PI / 2, 1.8], [0, 14.03, 2.6, 8.2, PI / 2, 1.3], [1, 20.4, 2.5, 12.03, 0, 1.7], [1, 2.03, 2.3, 8.3, PI / 2, 1.5], [1, 21.97, 2.5, 5, -PI / 2, 1.6], [1, 27.97, 2.2, 8, -PI / 2, 1.3]]) { const m = plane(FG[cf], cs, cs, crackMat, cx, cf * FH + cy, cz, cr); m.rotation.z = cx; }
  { const n = 26, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = 7 + rnd(-.45, .45); a[i * 3 + 1] = rnd(.3, 2); a[i * 3 + 2] = 2.75 + rnd(0, .25); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(a, 3)); embers = new T.Points(bg, new T.PointsMaterial({ map: glowTex, color: 0xff8a30, size: .09, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); embers.frustumCulled = false; g.add(embers); }
  for (const [wf, wx, wz, wr] of [[0, 11.95, 2.05, -PI / 2], [0, 2.05, 23.95, PI], [0, 22, 2.05, -PI / 2], [0, 24.05, 2.05, 0], [1, 11.95, 23.95, PI], [1, 27.95, 2.05, -PI / 2], [1, 2.05, 16.05, PI / 2]]) cobweb(wf, wx, 3.4, wz, wr);
  // ── 복도 깔개 · 들보 · 벽등
  for (let ff = 0; ff < 2; ff++) {
    const rn = new T.Mesh(new T.PlaneGeometry(26, 1.15), new T.MeshPhongMaterial({ map: runTex, shininess: 4 })); rn.rotation.x = -PI / 2; rn.position.set(15, ff * FH + .011, 13); FG[ff].add(rn);
    for (let x = 4; x <= 28; x += 4) box(FG[ff], .26, .24, 2, wd, x, ff * FH + 3.87, 13);
    for (const [bx, bz] of [[7, 4], [7, 8], [7, 18], [7, 22]]) box(FG[ff], 10, .22, .26, wd, bx, ff * FH + 3.88, bz);
    for (const x of [9, 16.5, 23]) sconce(ff, x, 12.02, 0); sconce(ff, 9.6, 13.98, PI); sconce(ff, 22, 13.98, PI); sconce(ff, 27.98, 4.2, -PI / 2);
    const mm = new T.MeshBasicMaterial({ map: mistTex, color: 0x8ea0c8, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false }); mists.push(mm);
    for (const my of [.22, .5]) { const ms = new T.Mesh(new T.PlaneGeometry(30, 26), mm); ms.rotation.x = -PI / 2; ms.position.set(15, ff * FH + my, 13); ms.renderOrder = 5; FG[ff].add(ms); }
  }
  sconce(0, 21.98, 6.2, -PI / 2); sconce(0, 23.2, 16.02, 0); sconce(1, 11.98, 7.6, -PI / 2); sconce(1, 14.02, 4.6, PI / 2);
  { const v = M(0x2a4a5a, { shininess: 80 }); for (const [vx, vz] of [[27.2, 12.25], [2.3, 16.5]]) { cyl(g, .09, .06, .28, v, vx + .3, .94, vz, 10); for (let i = 0; i < 4; i++) { const st = cyl(g, .008, .008, .5, blk, vx + .3 + (i - 1.5) * .03, 1.3, vz, 4); st.rotation.z = (i - 1.5) * .22; } } }
  for (let i = 0; i < 6; i++) { const bk = box(g, .3, .06, .22, M([0x5a1c22, 0x1c3a5a, 0x2a4a2a][i % 3]), 22.4 + (i % 3) * .5, .03 + (i / 3 | 0) * .06, 22.6 + (i % 2) * .3, i * 1.1); }
  // ── 1층 복도
  for (const x of [5, 11, 15, 21]) pic(0, x, 3, 12.02, 0, x); for (const x of [11, 13, 21, 23]) pic(0, x, 3, 13.98, PI, x + 1);
  box(g, .9, .8, .4, wd, 19, .4, 12.25); candle(g, 19, .8, 12.25); box(g, .9, .8, .4, wd, 27.2, .4, 12.25); candle(g, 27.2, .8, 12.25);
  // ── 2층
  f = 1; g = FG[1]; Y = FH;
  // 침실 M (x2~12, z16~24)
  box(g, 2.2, .5, 3, wd, 9.5, Y + .25, 22.4); box(g, 2.1, .25, 2.8, M(0xb8b0c8), 9.5, Y + .6, 22.4); box(g, 2.2, 1.3, .16, wd, 9.5, Y + .65, 23.9); box(g, 1.6, .2, .6, wht, 9.5, Y + .78, 23.3); obs(1, 8.4, 20.9, 10.6, 24); box(g, 2.14, .1, 1.7, M(0x5a2030), 9.5, Y + .74, 21.9); for (const s of [-1, 1]) { box(g, .12, 2.3, .12, wd, 9.5 + s * 1.05, Y + 1.15, 23.85); box(g, .12, 2.3, .12, wd, 9.5 + s * 1.05, Y + 1.15, 21); box(g, .08, .08, 3, wd, 9.5 + s * 1.05, Y + 2.3, 22.4); } box(g, 2.2, .08, .08, wd, 9.5, Y + 2.3, 21); box(g, 2.2, .5, .04, M(0x5a2030), 9.5, Y + 2.05, 21);
  rug(1, 6.5, 19.5, 4.4, 3); box(g, .7, .8, 1.5, wl, 2.4, Y + .4, 17.6); obs(1, 2, 16.85, 2.75, 18.35); candle(g, 2.4, Y + .8, 17.1); const diary = box(g, .34, .06, .46, M(0x6a1c22), 2.45, Y + .84, 17.7); diary.rotation.y = .3;
  box(g, 1.6, 2.6, .7, wd, 4.5, Y + 1.3, 23.6); obs(1, 3.7, 23.2, 5.3, 24); windowAt(1, 6.8, 23.98, PI); windowAt(1, 11.98, 19, -PI / 2); pic(1, 2.02, 3, 21.5, PI / 2, 1); chandelier(1, 7, 20);
  { const kb = new T.Group(); kb.position.set(10, Y + 1.7, 16.03); g.add(kb); box(kb, 1.9, .5, .05, wl, 0, 0, 0); frontDoor.hooks = []; for (let i = 0; i < 7; i++) { const k = keyMesh(); k.scale.setScalar(.7); k.position.set(-.75 + i * .25, -.05, .08); k.visible = false; k.children[k.children.length - 1].visible = false; kb.add(k); frontDoor.hooks.push(k); } }
  // 놀이방 P (x2~12, z2~10)
  rug(1, 7, 6, 4.6, 3.6); box(g, 1, .7, .7, wl, 7, Y + .35, 2.5); obs(1, 6.5, 2, 7.5, 2.85);
  mbox = new T.Group(); mbox.position.set(7, Y + .7, 2.5); g.add(mbox); box(mbox, .5, .22, .36, M(0x7a2a4a, { shininess: 60 }), 0, .11, 0); const lid = box(mbox, .5, .04, .36, M(0x9a3a5a, { shininess: 60 }), 0, .3, -.16); lid.rotation.x = -1; const dancer = new T.Mesh(new T.ConeGeometry(.07, .2, 8), M(0xf2c8d8, { emissive: 0xf2c8d8, emissiveIntensity: .4 })); dancer.position.y = .32; mbox.add(dancer); spinners.push(dancer);
  for (let i = 0; i < 7; i++) box(g, .3, .3, .3, M([0xb03a3a, 0x3a6ab0, 0x3ab06a, 0xb0a03a][i % 4]), 3 + (i % 3) * .34, Y + .15 + (i / 3 | 0) * .3, 8.6 + (i % 2) * .1, i * .5);
  { const h = new T.Group(); h.position.set(10.6, Y, 8.4); h.rotation.y = -.7; g.add(h); box(h, 1.1, .4, .35, wl, 0, .7, 0); box(h, .3, .5, .3, wl, .55, 1.05, 0); box(h, .1, .5, .1, wl, -.4, .35, 0); box(h, .1, .5, .1, wl, .4, .35, 0); box(h, 1.5, .08, .12, wd, 0, .05, .2); box(h, 1.5, .08, .12, wd, 0, .05, -.2); obs(1, 10, 7.8, 11.2, 9); }
  for (const [x, z, c] of [[2.5, 3, 0xd8c8a0], [3.1, 2.6, 0xa07050], [11.4, 3, 0xd0a0b0]]) { sph(g, .22, M(c), x, Y + .22, z, 1, 1.1, 1); sph(g, .16, M(c), x, Y + .55, z); for (const s of [-1, 1]) sph(g, .035, new T.MeshBasicMaterial({ color: 0x000000 }), x + s * .06, Y + .58, z + .14); }
  windowAt(1, 2.02, 6, PI / 2); pic(1, 11.98, 5, -PI / 2, 0); cobweb(1, 2.05, 3.4, 2.05, 0);
  // 다락 창고 A (x14~22, z2~10)
  for (const [x, z, s] of [[15, 3, 1], [15.2, 4.3, .7], [21, 9, 1.1], [20, 9.3, .8], [21.2, 7.6, .7], [15, 9.2, .9]]) { box(g, s, s, s, M(0x5a4228), x, Y + s / 2, z, x); obs(1, x - s / 2, z - s / 2, x + s / 2, z + s / 2); }
  { const sh = sph(g, .9, M(0xb9b9c4), 20.6, Y + .7, 3.4, 1, 1.2, 1); obs(1, 19.9, 2.7, 21.3, 4.1); sph(g, .4, M(0xb9b9c4), 20.6, Y + 1.75, 3.4); }
  box(g, .9, 1.2, .16, mtl, 18, Y + 1.6, 2.1); fuseLamp = sph(g, .09, new T.MeshBasicMaterial({ color: 0xff3020 }), 18, Y + 2.35, 2.14); for (let i = 0; i < 4; i++) box(g, .1, .3, .05, blk, 17.7 + i * .2, Y + 1.7, 2.2);
  cobweb(1, 14.05, 3.4, 2.05, 0); cobweb(1, 21.95, 3.4, 2.05, -PI / 2); pic(1, 14.02, 3, 6.5, PI / 2, 2);
  // 2층 화장실 W (x24~28, z2~10)
  box(g, 1.8, .6, .9, wht, 26, Y + .3, 9.45); obs(1, 25.1, 9, 26.9, 10); box(g, 2, .04, .04, mtl, 26, Y + 2.6, 8.95); for (let i = 0; i < 9; i++) box(g, .2, 1.9, .03, M(i % 2 ? 0xb8c0b8 : 0x9aa49a, { shininess: 30 }), 25.1 + i * .22, Y + 1.62, 8.95 + (i % 2) * .04); box(g, 1.3, .85, .5, wht, 27.6, Y + .43, 6.6, PI / 2); obs(1, 27.3, 5.9, 28, 7.3);
  { // 천장 괴물 — 천장의 검은 얼룩에서 거꾸로 매달린 외눈 그림자 (거미 아님)
    ceilMon = new T.Group(); ceilMon.position.set(26, Y + 3.96, 6); g.add(ceilMon); const bk = M(0x08080c, { shininess: 70, specular: 0x333344 }), pale = M(0xb4bcc6, { shininess: 30 }), u = ceilMon.userData;
    cyl(ceilMon, 1.25, 1.4, .05, bk, 0, -.03, 0, 22); for (let i = 0; i < 10; i++) { const a = i * .68 + .3, r = .45 + (i % 3) * .32; sph(ceilMon, .13 + (i % 2) * .06, bk, Math.cos(a) * r, -.1 - (i % 3) * .06, Math.sin(a) * r, 1, 1.6 + (i % 3) * .9, 1); }
    cyl(ceilMon, .09, .22, .8, bk, 0, -.42, 0, 8);
    const head = new T.Group(); head.position.y = -1; ceilMon.add(head); u.head = head;
    sph(head, .42, pale, 0, 0, 0, 1, 1.12, 1); sph(head, .455, bk, 0, .17, 0, 1.02, .88, 1.02);
    sph(head, .24, new T.MeshBasicMaterial({ color: 0xe6e4cc }), 0, -.27, 0, 1, .8, 1);
    u.iris = new T.Group(); head.add(u.iris); sph(u.iris, .12, new T.MeshBasicMaterial({ color: 0xffa800 }), 0, -.452, 0, 1, .32, 1); sph(u.iris, .058, new T.MeshBasicMaterial({ color: 0x000000 }), 0, -.478, 0, 1, .4, 1);
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2, t = new T.Mesh(new T.ConeGeometry(.034, .17, 5), M(0xf2ead0)); t.position.set(Math.cos(a) * .285, -.34, Math.sin(a) * .285); t.rotation.x = PI; head.add(t); }
    u.hair = []; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + (i % 2) * .08, len = .8 + (i * 7 % 5) * .24, hg = new T.Group(); hg.position.set(Math.cos(a) * .41, .12, Math.sin(a) * .41); head.add(hg); box(hg, .04 + (i % 3) * .012, len, .02, bk, 0, -len / 2, 0, -a + PI / 2); u.hair.push(hg); }
    u.arms = []; for (const s of [-1, 1]) { const ag = new T.Group(); ag.position.set(s * .8, -.05, .15); ceilMon.add(ag); cyl(ag, .045, .07, 1.3, bk, 0, -.65, 0, 6); const hd = new T.Group(); hd.position.y = -1.3; ag.add(hd); sph(hd, .1, pale, 0, -.03, 0, 1.25, .7, 1); for (let k = 0; k < 4; k++) { const fg = new T.Mesh(new T.ConeGeometry(.024, .32, 5), pale); fg.rotation.x = PI; fg.rotation.z = (k - 1.5) * .3; fg.position.set((k - 1.5) * .065, -.2, 0); hd.add(fg); } u.arms.push(ag); }
  }
  // 2층 복도
  for (const x of [5, 11, 19, 25]) pic(1, x, 3, 12.02, 0, x + 2); for (const x of [11, 21, 25]) pic(1, x, 3, 13.98, PI, x); windowAt(1, 14.02, 19, PI / 2);
  box(g, .9, .8, .4, wd, 21, Y + .4, 13.75); candle(g, 21, Y + .8, 13.75);
  // 바닥 타일 퍼즐 표시
  const tp = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map: tex(96, 96, (c) => { c.fillStyle = '#10141a'; c.fillRect(0, 0, 96, 96); for (let i = 0; i < 9; i++) { c.fillStyle = [0, 2, 4, 7].includes(i) ? '#7dffb0' : '#223'; c.fillRect(4 + (i % 3) * 31, 4 + (i / 3 | 0) * 31, 26, 26); } }) })); tp.rotation.x = -PI / 2; tp.position.set(26, Y + .015, 3.2); g.add(tp);
}

// ───────── 귀신 모델 ─────────
let stalker, keeper, smoke, hands = [];
function buildGhosts() {
  // 1. 다가오는 귀신
  stalker = new T.Group(); scene.add(stalker); stalker.visible = false;
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(.02 + Math.sin(t * PI * .55) * .42 + (t > .8 ? Math.sin(t * 40) * .04 : 0), 1.7 - t * 1.7)); }
  const gm = new T.MeshPhongMaterial({ color: 0xdfe6f2, emissive: 0x8fa0c8, emissiveIntensity: .7, transparent: true, opacity: .86, side: T.DoubleSide });
  const sg = new T.LatheGeometry(pts, 20); stalker.add(new T.Mesh(sg, gm)); stalker.userData.geo = sg; stalker.userData.base = sg.attributes.position.array.slice(); { const om = new T.Mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(q.x * 1.25 + .04, q.y * 1.05 - .06)), 20), new T.MeshPhongMaterial({ color: 0xbcd0ff, emissive: 0x5f78c0, emissiveIntensity: .5, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false })); stalker.add(om); stalker.userData.veil = om; } glow(stalker, 0, 1.1, 0, 3.4, 0x6f8fd8, .5); for (const s of [-1, 1]) glow(stalker, s * .13, 1.42, .32, .16, 0xff2020, 1); const bm = new T.MeshBasicMaterial({ color: 0x000000 });
  for (const s of [-1, 1]) { sph(stalker, .075, bm, s * .13, 1.42, .27, 1, 1.5, .5); const a = new T.Mesh(new T.ConeGeometry(.09, .6, 8), gm); a.position.set(s * .38, 1.1, .3); a.rotation.x = 1.3; a.rotation.z = -s * .3; stalker.add(a); }
  sph(stalker, .08, bm, 0, 1.2, .31, 1, 1.6, .5);
  // 7. 열쇠키퍼
  keeper = new T.Group(); scene.add(keeper); keeper.visible = false;
  const rb = M(0x120e1a, { shininess: 4 }), rb2 = M(0x2a1838);
  const kb = new T.Mesh(new T.ConeGeometry(.62, 2.3, 10), rb); kb.position.y = 1.15; keeper.add(kb); sph(keeper, .34, rb2, 0, 2.3, 0, 1, 1.15, 1); sph(keeper, .25, new T.MeshBasicMaterial({ color: 0x000000 }), 0, 2.28, .14);
  for (const s of [-1, 1]) { sph(keeper, .05, new T.MeshBasicMaterial({ color: 0xffd020 }), s * .1, 2.33, .36); const arm = cyl(keeper, .05, .07, 1.2, rb2, s * .55, 1.6, .3, 6); arm.rotation.x = -.9; arm.rotation.z = -s * .25; }
  { const hp = new T.Mesh(new T.ConeGeometry(.3, .62, 8), rb2); hp.position.set(0, 2.74, -.1); hp.rotation.x = -.4; keeper.add(hp); box(keeper, 1.25, .2, .5, rb, 0, 1.95, 0); for (const s of [-1, 1]) sph(keeper, .21, rb, s * .6, 1.95, 0); const ch = new T.Mesh(new T.TorusGeometry(.43, .03, 6, 18), M(0x55555c, { shininess: 100 })); ch.rotation.x = PI / 2; ch.position.y = 1.25; keeper.add(ch); }
  const ring = new T.Mesh(new T.TorusGeometry(.17, .025, 6, 14), M(0xc9a050, { emissive: 0x805010, emissiveIntensity: .6, shininess: 100 })); ring.position.set(.6, 1.2, .75); keeper.add(ring);
  for (let i = 0; i < 4; i++) box(keeper, .04, .24, .03, M(0xc9a050, { emissive: 0x805010, emissiveIntensity: .6 }), .5 + i * .07, 1.0, .75);
  sph(keeper, .14, new T.MeshBasicMaterial({ color: 0x9fff7a }), -.6, 1.25, .78); glow(keeper, -.6, 1.25, .78, 1.6, 0x6fff5a, .7); for (const s of [-1, 1]) glow(keeper, s * .1, 2.33, .38, .3, 0xffc020, 1);
  keeper.userData.strips = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, st = box(keeper, .22, 1.1, .03, i % 2 ? rb : rb2, Math.cos(a) * .52, .55, Math.sin(a) * .52, -a + PI / 2); keeper.userData.strips.push(st); }
  { const n = 40, a = new Float32Array(n * 3), bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(a, 3)); smoke = new T.Points(bg, new T.PointsMaterial({ map: glowTex, color: 0x2a1040, size: .7, transparent: true, opacity: .75, depthWrite: false })); smoke.frustumCulled = false; smoke.visible = false; smoke.userData.life = new Float32Array(n); scene.add(smoke); }
  // 5. 벽의 손
  const hm = M(0xb8c8b0, { emissive: 0x30402a, emissiveIntensity: .6 });
  for (let i = 0; i < 8; i++) { const h = new T.Group(); const arm = cyl(h, .06, .08, .7, hm, 0, 0, .35, 6); arm.rotation.x = PI / 2; box(h, .2, .07, .18, hm, 0, 0, .76); for (let k = 0; k < 4; k++) { const fg = box(h, .035, .04, .2, hm, -.08 + k * .053, -.02, .93); fg.rotation.x = .4; } h.visible = false; scene.add(h); hands.push(h); h.userData.s = 1.5; }
}

// 먼지
let dust;
function buildDust() { const n = 160, a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = rnd(-5, 5); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); dust = new T.Points(g, new T.PointsMaterial({ color: 0xcfc8b0, size: .016, transparent: true, opacity: .5, depthWrite: false })); scene.add(dust); }

// ───────── 상태 ─────────
const P = { x: 7, z: 19.5, y: FH, yaw: 0, pitch: 0, lvl: 1, sp: 0 };
const S = { phase: 'title', time: 3600, active: false, keys: 0, solved: {}, secured: {}, keyObj: {}, chase: null, overlay: null, paused: false, freeze: 0, clues: [], caught: 0, t: 0, power: false, room: '', seenDoor: false };
const PUZ = {
  clock: { l: 0, x: 3.1, z: 6, e: '🕰️', n: '거실 괘종시계', room: '거실' },
  soup: { l: 0, x: 18, z: 3.3, e: '🍲', n: '부엌 마녀의 수프', room: '부엌' },
  books: { l: 0, x: 21.5, z: 17.1, e: '📚', n: '서재 책장 암호', room: '서재' },
  mirror: { l: 0, x: 26, z: 3.1, e: '🧼', n: '김 서린 거울', room: '1층 화장실' },
  tiles: { l: 1, x: 26, z: 3.6, e: '🚿', n: '저주받은 바닥 타일', room: '2층 화장실' },
  fuse: { l: 1, x: 18, z: 2.9, e: '⚡', n: '다락 두꺼비집', room: '다락 창고' },
  music: { l: 1, x: 7, z: 3.4, e: '🎵', n: '놀이방 오르골', room: '놀이방' }
};
const PIDS = Object.keys(PUZ);
const GHOSTS = [
  ['👻', '다가오는 귀신', '아주 느리지만 벽을 뚫고 끝까지 쫓아옴. 물리칠 수 없음. 닿으면 시간 2분을 빼앗김!'],
  ['👹', '소리의 파수꾼', '서재에서 자고 있는 오크. 소리에 아주 민감함. 서재에서는 살금살금! 깨우면 쫓겨나고 2분을 빼앗김.'],
  ['👤', '거울 귀신', '1층 화장실 거울에 나타남. 해치지는 못하지만 퀴즈를 방해함: 김을 다시 서리게 하고, 가짜 숫자를 보여 주고, 숫자판을 뒤섞음. 다른 퀴즈를 풀 때도 가끔 어른거림.'],
  ['👁️', '천장 괴물', '2층 화장실 천장에 거꾸로 매달린 외눈 그림자. 커다란 눈과 마주치면 덮침. 그곳에서는 꼭 바닥만 볼 것!'],
  ['🖐️', '벽의 손', '벽이 꿈틀거리면 벽에서 떨어질 것! 잡히면 1층 화장실로 끌려감.'],
  ['🚪', '문단속 귀신', '갑자기 문을 잠가 버림. 조금 기다리면 풀림. 시간만 잡아먹는 얄미운 녀석.'],
  ['🗝️', '열쇠키퍼', '열쇠를 잡는 순간 쫓아옴. 2층 침실까지 도망치면 안전. 잡히면 게임 아웃!']
];

// ───────── 화면 글자 ─────────
let msgT = 0;
function toast(t, d = 2.6) { const m = $('msg'); m.textContent = t; m.style.opacity = 1; msgT = d; }
function setObj() { $('obj').textContent = !S.active ? '1층 현관문으로 가서 밖으로 나가자' : S.chase ? '🏃 열쇠키퍼다! 2층 침실로 도망쳐!' : S.keys >= 7 ? '🚪 열쇠를 다 모았다! 현관문을 열고 탈출!' : Object.keys(S.keyObj).length ? '🔑 열쇠가 나타났다! 잡고 침실로 뛸 준비!' : `퀴즈를 풀어 열쇠 7개를 모으자 (${S.keys}/7)`; $('keys').textContent = `🔑 ${S.keys}/7`; }
function penalty(sec) { S.time -= sec; S.caught++; const p = $('pen'); p.textContent = `-${sec / 60 | 0}:00`; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); }
function scare(e, t, d = 1.1) { $('scE').textContent = e; $('scT').textContent = t; $('scare').style.display = 'flex'; document.body.classList.add('shake'); setTimeout(() => { $('scare').style.display = 'none'; document.body.classList.remove('shake'); }, d * 1000); }
function fadeTo(fn) { $('fade').style.opacity = 1; S.freeze = Math.max(S.freeze, .8); setTimeout(() => { fn(); $('fade').style.opacity = 0; }, 380); }
function tp(x, z, lvl, yaw) { P.x = x; P.z = z; P.y = lvl * FH; P.lvl = lvl; if (yaw != null) P.yaw = yaw; P.pitch = 0; }
function fmt(s) { s = Math.max(0, Math.ceil(s)); return `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

// ───────── 조작 ─────────
const keysDown = {}, mv = { x: 0, y: 0 }; let joyId = null, joyO = null, lookId = null, lookL = null;
addEventListener('keydown', e => { keysDown[e.code] = 1; if ((e.code === 'KeyE' || e.code === 'Space') && S.phase === 'play') { e.preventDefault(); doAct(); } if (e.code === 'Escape') { if (S.overlay) closePz(); } });
addEventListener('keyup', e => { keysDown[e.code] = 0; });
const tch = $('touch');
tch.addEventListener('pointerdown', e => {
  ainit(); try { tch.setPointerCapture(e.pointerId); } catch (_) { }
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && joyId === null) { joyId = e.pointerId; joyO = { x: e.clientX, y: e.clientY }; const j = $('joy'); j.style.left = (e.clientX - 60) + 'px'; j.style.top = (e.clientY - 60) + 'px'; j.style.bottom = 'auto'; j.style.opacity = .9; }
  else if (lookId === null) { lookId = e.pointerId; lookL = { x: e.clientX, y: e.clientY }; }
});
tch.addEventListener('pointermove', e => {
  if (e.pointerId === joyId) { let dx = e.clientX - joyO.x, dy = e.clientY - joyO.y; const d = Math.hypot(dx, dy), mx = 56; if (d > mx) { dx *= mx / d; dy *= mx / d; } mv.x = dx / mx; mv.y = -dy / mx; $('knob').style.transform = `translate(${dx}px,${dy}px)`; }
  else if (e.pointerId === lookId) { const k = e.pointerType === 'mouse' ? .0042 : .0062; P.yaw -= (e.clientX - lookL.x) * k; P.pitch = clamp(P.pitch - (e.clientY - lookL.y) * k, -1.25, 1.2); lookL = { x: e.clientX, y: e.clientY }; }
});
const pup = e => { if (e.pointerId === joyId) { joyId = null; mv.x = mv.y = 0; $('knob').style.transform = ''; $('joy').style.opacity = .55; } if (e.pointerId === lookId) lookId = null; };
tch.addEventListener('pointerup', pup); tch.addEventListener('pointercancel', pup);
$('act').addEventListener('click', () => doAct());

// ───────── 충돌 ─────────
function pass(px, pz, nx, nz, y) {
  const cx = Math.floor(px / CS), cz = Math.floor(pz / CS), tx = Math.floor(nx / CS), tz = Math.floor(nz / CS), lvl = y < 2 ? 0 : 1, cs = isStair(cx, cz), ts = isStair(tx, tz);
  if (ts) { if (cs) return true; return (lvl === 0 && cx === 8 && cz === 6) || (lvl === 1 && cx === 8 && cz === 11); }
  if (cs) { if (tx === 8 && tz === 6) return y < 1.5; if (tx === 8 && tz === 11) return y > 2.5; return false; }
  const c = cell(lvl, tx, tz); if (solid(c)) return false;
  if (c === 'D') { const d = doorAt[lvl + ',' + tx + ',' + tz]; if (d && d.locked && !(cx === tx && cz === tz)) return false; }
  for (const o of OBS) if (o.l === lvl && nx > o.x0 && nx < o.x1 && nz > o.z0 && nz < o.z1) return false;
  return true;
}
function okAt(x, z) { const r = .3; return pass(P.x, P.z, x - r, z - r, P.y) && pass(P.x, P.z, x + r, z - r, P.y) && pass(P.x, P.z, x - r, z + r, P.y) && pass(P.x, P.z, x + r, z + r, P.y); }
let stepAcc = 0;
function movePlayer(dt) {
  let ix = mv.x, iy = mv.y;
  if (keysDown.KeyW || keysDown.ArrowUp) iy = 1; if (keysDown.KeyS || keysDown.ArrowDown) iy = -1; if (keysDown.KeyA) ix = -1; if (keysDown.KeyD) ix = 1;
  if (keysDown.ArrowLeft) P.yaw += dt * 2.2; if (keysDown.ArrowRight) P.yaw -= dt * 2.2;
  let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; }
  let sp = 5.2 * m; if (keysDown.ShiftLeft || keysDown.ShiftRight) sp = Math.min(sp, 2.1);
  if (m < .05) { P.sp = 0; } else {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    const dx = (fx * iy + rx * ix) / m * sp * dt, dz = (fz * iy + rz * ix) / m * sp * dt, ox = P.x, oz = P.z;
    if (okAt(P.x + dx, P.z)) P.x += dx; if (okAt(P.x, P.z + dz)) P.z += dz;
    P.sp = Math.hypot(P.x - ox, P.z - oz) / dt;
    stepAcc += P.sp * dt; if (stepAcc > (P.sp > 2.8 ? 2.1 : 1.3)) { stepAcc = 0; sfx.step(P.sp > 2.8); }
  }
  const cx = Math.floor(P.x / CS), cz = Math.floor(P.z / CS), ty = isStair(cx, cz) ? stairY(P.z) : (P.y < 2 ? 0 : FH);
  P.y += (ty - P.y) * Math.min(1, dt * 16); P.lvl = P.y < 2 ? 0 : 1;
}

// ───────── 길 찾기 (열쇠키퍼) ─────────
const NN = 2 * MW * MH, nid = (f, x, z) => f * MW * MH + z * MW + x, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function nbrs(id, out) {
  out.length = 0; const f = id / (MW * MH) | 0, r = id % (MW * MH), z = r / MW | 0, x = r % MW, cs = isStair(x, z);
  for (const [dx, dz] of DIRS) {
    const nx = x + dx, nz = z + dz, ns = isStair(nx, nz);
    if (cs) { if (ns) out.push(nid(0, nx, nz)); else if (nx === 8 && nz === 6) out.push(nid(0, 8, 6)); else if (nx === 8 && nz === 11) out.push(nid(1, 8, 11)); }
    else if (ns) { if ((f === 0 && x === 8 && z === 6) || (f === 1 && x === 8 && z === 11)) out.push(nid(0, nx, nz)); }
    else if (!solid(cell(f, nx, nz))) out.push(nid(f, nx, nz));
  }
  return out;
}
const distF = new Int16Array(NN), bq = new Int16Array(NN), nb = [];
function bfs(from) { distF.fill(-1); let h = 0, t = 0; bq[t++] = from; distF[from] = 0; while (h < t) { const c = bq[h++]; nbrs(c, nb); for (const n of nb) if (distF[n] < 0) { distF[n] = distF[c] + 1; bq[t++] = n; } } }
const nodeOf = (x, z, y) => { const cx = Math.floor(x / CS), cz = Math.floor(z / CS); return nid(isStair(cx, cz) ? 0 : (y < 2 ? 0 : 1), cx, cz); };
const nodePos = id => { const f = id / (MW * MH) | 0, r = id % (MW * MH); return { f, x: (r % MW) * CS + 1, z: (r / MW | 0) * CS + 1, st: isStair(r % MW, r / MW | 0) }; };

// ───────── 귀신들 ─────────
const SP = { x: 26, y: FH, z: 4 }; // 다가오는 귀신 위치
const FAR = [[3, 0, 3], [27, 0, 3], [27, 0, 23], [3, 0, 23], [3, FH, 3], [27, FH, 3], [19, FH, 3]];
const orcS = { noise: 0, awake: 0, snore: 0 }, ceilS = { m: 0, drop: 0 }, handS = { next: 40, ph: 0, t: 0, list: [] }, lockS = { next: 30 }, mirS = { next: 3, fake: 0, a: 0, tex: 0, pz: 12 };
let heartT = 0, creakT = 8;

function updStalker(dt) {
  const tx = P.x, ty = P.y, tz = P.z, dx = tx - SP.x, dy = ty - SP.y, dz = tz - SP.z, d = Math.hypot(dx, dy, dz) || 1, sp = .46;
  SP.x += dx / d * sp * dt; SP.y += dy / d * sp * dt; SP.z += dz / d * sp * dt;
  { const pa = stalker.userData.geo.attributes.position, a = pa.array, b = stalker.userData.base; for (let i = 0; i < a.length; i += 3) { const y = b[i + 1]; if (y < 1.05) { const k = (1.05 - y) / 1.05, w = 1 + Math.sin(S.t * 2.6 + Math.atan2(b[i + 2], b[i]) * 4 + y * 5) * .16 * k + k * .12; a[i] = b[i] * w; a[i + 2] = b[i + 2] * w; } } pa.needsUpdate = true; }
  stalker.position.set(SP.x, SP.y + .25 + Math.sin(S.t * 1.8) * .12, SP.z); stalker.rotation.y = Math.atan2(dx, dz); stalker.rotation.z = Math.sin(S.t * 1.1) * .06;
  if (d < 1.25 && S.freeze <= 0) {
    if (S.overlay) closePz(); sfx.scare(); scare('👻', '잡았다…', 1.2); penalty(120);
    let best = FAR[0], bd = -1; for (const p of FAR) { const dd = Math.hypot(p[0] - P.x, p[1] - P.y, p[2] - P.z); if (dd > bd) { bd = dd; best = p; } } SP.x = best[0]; SP.y = best[1]; SP.z = best[2];
    toast('다가오는 귀신에게 닿았다! 시간을 2분 빼앗겼다…\n귀신은 멀리 사라졌지만 다시 다가온다', 4);
  }
  return d;
}
function updOrc(dt, inB) {
  const u = orc.userData, br = 1 + Math.sin(S.t * 1.3) * .03; u.body.scale.set(1.15 * br, br, br); u.head.rotation.z = Math.sin(S.t * .65) * .08;
  if (orcS.awake > 0) { orcS.awake -= dt; u.eyes.forEach(e => { e.material.color.setHex(0xff2010); e.scale.set(1.2, 1.2, .6); }); orc.position.y = Math.abs(Math.sin(S.t * 14)) * .15; u.zs.forEach(z => z.visible = false); return; }
  u.zs.forEach((z, i) => { const ph = (S.t * .35 + i / 3) % 1; z.visible = true; z.position.set(.5 + ph * .7 + Math.sin(ph * 6) * .1, 2.3 + ph * 1.3, .3); z.scale.setScalar(.2 + ph * .35); z.material.opacity = Math.sin(ph * PI); });
  orc.position.y = 0; const lv = orcS.noise / 100; u.eyes.forEach(e => { e.material.color.setHex(lv > .6 ? 0xffa020 : 0x222a18); e.scale.set(1, .25 + lv * .8, .6); });
  if (!S.active) return;
  if (inB) {
    if (!S.overlay) orcS.noise += P.sp > 2.7 ? 60 * dt : P.sp > .1 ? -4 * dt : -14 * dt; orcS.noise = clamp(orcS.noise, 0, 100);
    orcS.snore -= dt; if (orcS.snore <= 0) { orcS.snore = 3.2; sfx.snore(); }
    if (orcS.noise >= 100) wakeOrc();
  } else orcS.noise = Math.max(0, orcS.noise - 30 * dt);
}
function wakeOrc() { orcS.noise = 0; orcS.awake = 2.2; if (S.overlay) closePz(); sfx.roar(); scare('👹', '누가 떠드느냐!!', 1.2); penalty(120); S.freeze = 1.3; setTimeout(() => fadeTo(() => { tp(25, 13, 0, PI); toast('소리의 파수꾼에게 쫓겨났다! 2분을 빼앗겼다…\n서재에서는 살금살금 걷기', 4); }), 800); }
function updCeil(dt, inW) {
  const u = ceilMon.userData, m = ceilS.m;
  u.hair.forEach((h, i) => { h.rotation.x = Math.sin(S.t * 1.3 + i) * (.05 + m * .22); h.rotation.z = Math.cos(S.t * 1.1 + i * 2) * (.05 + m * .22); });
  u.arms.forEach((a, i) => { a.scale.y += ((1 + m * 1.05) - a.scale.y) * Math.min(1, dt * 5); a.rotation.x = Math.sin(S.t * (1.2 + m * 6) + i * 2) * (.1 + m * .22); a.rotation.z = (i ? -1 : 1) * (.28 - m * .22) + Math.sin(S.t * 1.7 + i) * .06; });
  u.head.position.y = -1 - m * .35 + Math.sin(S.t * 1.4) * .04; u.head.rotation.z = Math.sin(S.t * .7) * .07;
  { const dx = P.x - 26, dz = P.z - 6, d = Math.hypot(dx, dz) || 1, k = Math.min(1, d / 2.5) * .13; u.iris.position.set(dx / d * k, 0, dz / d * k); u.iris.scale.set(1 + m * .5, 1, 1 + m * .5); }
  if (ceilS.drop > 0) { ceilS.drop -= dt; ceilMon.position.y = FH + 3.96 - (1 - ceilS.drop / .5) * 1.3; if (ceilS.drop <= 0) ceilMon.position.y = FH + 3.96; return; }
  if (!S.active || !inW) { ceilS.m = Math.max(0, ceilS.m - dt); return; }
  const down = S.overlay || P.pitch < -.5; ceilS.m = clamp(ceilS.m + (down ? -dt * .9 : dt / 1.6), 0, 1);
  if (ceilS.m >= 1) { ceilS.m = 0; ceilS.drop = .5; sfx.screech(); scare('👁️', '눈이 마주쳤다!', 1.1); penalty(120); S.freeze = 1.2; setTimeout(() => fadeTo(() => { tp(27, 13, 1, PI / 2); toast('천장 괴물이 덮쳤다! 2분을 빼앗겼다…\n2층 화장실에서는 바닥만 보기', 4); }), 600); }
}
function wallDist() { const cx = Math.floor(P.x / CS), cz = Math.floor(P.z / CS), lx = P.x - cx * CS, lz = P.z - cz * CS; let d = 9; if (solid(cell(P.lvl, cx - 1, cz))) d = Math.min(d, lx); if (solid(cell(P.lvl, cx + 1, cz))) d = Math.min(d, CS - lx); if (solid(cell(P.lvl, cx, cz - 1))) d = Math.min(d, lz); if (solid(cell(P.lvl, cx, cz + 1))) d = Math.min(d, CS - lz); return d; }
function updHands(dt, ok) {
  if (handS.ph === 0) {
    if (!ok) return; handS.next -= dt; if (handS.next > 0) return;
    const cx = Math.floor(P.x / CS), cz = Math.floor(P.z / CS), faces = [];
    for (let z = cz - 2; z <= cz + 2; z++) for (let x = cx - 2; x <= cx + 2; x++) { const c = cell(P.lvl, x, z); if (solid(c) || c === 'S') continue; for (const [dx, dz] of DIRS) if (solid(cell(P.lvl, x + dx, z + dz))) { const fx = x * CS + 1 + dx, fz = z * CS + 1 + dz; faces.push({ x: fx, z: fz, dx: -dx, dz: -dz, d: Math.hypot(fx - P.x, fz - P.z) }); } }
    if (faces.length < 2) { handS.next = 5; return; }
    faces.sort((a, b) => a.d - b.d); handS.list = faces.slice(0, 8); handS.ph = 1; handS.t = 0; sfx.rumble(); toast('🖐️ 벽이 꿈틀거린다… 벽에서 떨어져!', 2);
    hands.forEach((h, i) => { const fc = handS.list[i]; h.visible = !!fc; if (fc) { h.position.set(fc.x + rnd(-.5, .5) * Math.abs(fc.dz), P.lvl * FH + rnd(.7, 1.7), fc.z + rnd(-.5, .5) * Math.abs(fc.dx)); h.rotation.set(0, Math.atan2(fc.dx, fc.dz), 0); h.scale.set(1.5, 1.5, .01); } });
  } else {
    handS.t += dt; const ext = handS.ph === 1 ? clamp(handS.t / 1.7, 0, 1) : clamp(1 - handS.t / .5, 0, 1);
    hands.forEach((h, i) => { if (h.visible) { h.scale.z = Math.max(.01, ext * 1.15); h.rotation.z = Math.sin(S.t * 9 + i) * .25; h.rotation.x = Math.sin(S.t * 7 + i * 2) * .15; } });
    if (handS.ph === 1 && handS.t >= 1.7) {
      handS.ph = 2; handS.t = 0; handS.next = rnd(45, 75);
      if (wallDist() < .66 && !S.chase && !S.overlay) { sfx.scare(); scare('🖐️', '잡혔다!', 1); S.freeze = 1.2; setTimeout(() => fadeTo(() => { tp(26, 7, 0, 0); toast('벽의 손에게 끌려왔다… 여기는 1층 화장실', 3.5); }), 600); }
      else toast('휴… 손을 피했다', 1.6);
    } else if (handS.ph === 2 && handS.t >= .5) { handS.ph = 0; hands.forEach(h => h.visible = false); }
  }
}
function updDoors(dt, ok) {
  for (const d of doors) {
    if (d.locked) { d.t -= dt; if (d.t <= 0 || S.chase) { d.locked = false; d.ch.visible = false; tone(900, .12, { type: 'square', v: .06 }); } }
    const tr = d.locked ? 0 : -PI / 2 * .96; d.rot += (tr - d.rot) * Math.min(1, dt * (d.locked ? 22 : 4)); d.pv.rotation.y = d.rot;
  }
  if (!ok) return; lockS.next -= dt; if (lockS.next > 0) return;
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  for (const d of doors) {
    if (d.f !== P.lvl) continue; const ddx = d.x * CS + 1 - P.x, ddz = d.z * CS + 1 - P.z, dd = Math.hypot(ddx, ddz);
    if (dd > 1.5 && dd < 4.2 && (ddx * fx + ddz * fz) / dd > .6 && P.sp > .5) { d.locked = true; d.t = rnd(6, 11); d.ch.visible = true; lockS.next = rnd(40, 70); sfx.slam(); toast(`🚪 문단속 귀신이 문을 잠갔다! ${Math.ceil(d.t)}초만 기다리자`, 3); return; }
  }
}
function drawMirror(a) { const g = mirrorCtx; if (!g) return; const gr = g.createLinearGradient(0, 0, 256, 192); gr.addColorStop(0, '#1a2530'); gr.addColorStop(.5, '#2c3c48'); gr.addColorStop(1, '#141c24'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, 256, 192); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(20, 192); g.lineTo(0, 192); g.fill(); if (a > .02) ghostFace(g, 128 + Math.sin(S.t * 2) * 4, 104, 1.25, a); mirrorTex.needsUpdate = true; }
function updMirror(dt, inT) {
  if (mirS.fake > 0) { mirS.fake -= dt; if (mirS.fake <= 0) $('timer').classList.remove('fake'); }
  if (!S.active || !inT) { if (mirS.a > 0) { mirS.a = 0; drawMirror(0); } return; }
  const d = Math.hypot(P.x - 26, P.z - 2); mirS.a = lerp(mirS.a, d < 5 ? clamp(1.1 - d / 6, 0, 1) : 0, dt * .8); mirS.tex -= dt; if (mirS.tex <= 0) { mirS.tex = .1; drawMirror(mirS.a); }
  mirS.next -= dt; if (mirS.next > 0 || S.overlay) return; mirS.next = rnd(6, 11); sfx.whisper();
  const k = ri(0, 4);
  if (k === 0) { mirS.fake = 2; $('timer').classList.add('fake'); $('timer').textContent = '⏱ 00:0' + ri(1, 9); toast('…시간이… 다 됐어…', 2); }
  else if (k === 1) toast('👤 "뒤를… 돌아봐…"', 2.4);
  else if (k === 2) { document.body.classList.add('inv'); setTimeout(() => document.body.classList.remove('inv'), 320); toast('👤 "나랑… 놀자…"', 2); }
  else if (k === 3) { toast('🔑 열쇠를 전부 잃어버렸다!', 1.8); setTimeout(() => toast('…거짓말이었다. 거울 귀신의 장난!', 2.2), 1900); }
  else { toast('👤 "여기서… 못 나가…"', 2.4); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 350); }
}
// 열쇠키퍼
function startChase(id) {
  const pz = PUZ[id]; S.chase = { id, t: 0, rise: 3.4, node: nodeOf(pz.x, pz.z, pz.l * FH), next: -1, x: pz.x, z: pz.z, y: pz.l * FH, bfsT: 0 };
  keeper.visible = true; keeper.position.set(pz.x, pz.l * FH - 2.7, pz.z); for (const d of doors) d.t = 0;
  sfx.key(); setTimeout(() => sfx.scare(), 350); scare('🗝️', '열쇠키퍼가 깨어났다!', 1.2); toast('🏃 2층 침실로 도망쳐! 잡히면 게임 아웃!', 4); setObj();
}
function updSmoke(dt) {
  smoke.visible = keeper.visible; if (!keeper.visible) return; const a = smoke.geometry.attributes.position.array, l = smoke.userData.life;
  for (let i = 0; i < l.length; i++) { l[i] -= dt; if (l[i] <= 0) { l[i] = rnd(.6, 1.5); const an = Math.random() * 7, r = rnd(.2, .65); a[i * 3] = keeper.position.x + Math.cos(an) * r; a[i * 3 + 1] = keeper.position.y + rnd(0, 2.3); a[i * 3 + 2] = keeper.position.z + Math.sin(an) * r; } else a[i * 3 + 1] += dt * .7; }
  smoke.geometry.attributes.position.needsUpdate = true; keeper.userData.strips.forEach((s, i) => { s.rotation.x = Math.sin(S.t * 5 + i) * .25; s.rotation.z = Math.sin(S.t * 4 + i * 2) * .12; });
}
function updKeeper(dt) {
  const c = S.chase; if (!c) return 99; c.t += dt;
  if (cell(P.lvl, Math.floor(P.x / CS), Math.floor(P.z / CS)) === 'M' && P.lvl === 1) { secureKey(); return 99; }
  if (c.rise > 0) { c.rise -= dt; keeper.position.y = c.y - 2.7 * Math.max(0, c.rise / 3.4); keeper.rotation.y += dt * 3; return Math.hypot(P.x - c.x, P.z - c.z); }
  c.bfsT -= dt; if (c.bfsT <= 0) { c.bfsT = .3; bfs(nodeOf(P.x, P.z, P.y)); c.next = -1; }
  const sp = Math.min(4.45 + S.keys * .04, 3.0 + c.t * .075 + S.keys * .06);
  let left = sp * dt, guard = 0;
  while (left > 0 && guard++ < 4) {
    if (c.next < 0) { let best = -1, bd = distF[c.node]; nbrs(c.node, nb); for (const n of nb) if (distF[n] >= 0 && (bd < 0 || distF[n] < bd)) { bd = distF[n]; best = n; } c.next = best; if (best < 0) break; }
    const np = nodePos(c.next), dx = np.x - c.x, dz = np.z - c.z, d = Math.hypot(dx, dz);
    if (d <= left) { c.x = np.x; c.z = np.z; left -= d; c.node = c.next; c.next = -1; } else { c.x += dx / d * left; c.z += dz / d * left; left = 0; keeper.rotation.y = Math.atan2(dx, dz); }
  }
  const a = nodePos(c.node), b = c.next >= 0 ? nodePos(c.next) : a, st = isStair(Math.floor(c.x / CS), Math.floor(c.z / CS));
  c.y = st ? stairY(c.z) : (!b.st ? b.f : a.f) * FH;
  keeper.position.set(c.x, c.y + Math.abs(Math.sin(S.t * 9)) * .08, c.z); keeper.rotation.z = Math.sin(S.t * 9) * .06;
  const dist = Math.hypot(P.x - c.x, P.z - c.z);
  if (dist < 1.0 && Math.abs(P.y - c.y) < 1.6) gameOver('열쇠키퍼에게 잡혔다…', '🗝️');
  return Math.abs(P.y - c.y) > 2.5 ? dist + 6 : dist;
}
function secureKey() {
  const id = S.chase.id; S.chase = null; S.secured[id] = 1; S.keys++; keeper.visible = false; sfx.screech(); setTimeout(() => sfx.good(), 500);
  frontDoor.hooks[S.keys - 1].visible = true; const lk = frontDoor.locks[S.keys - 1]; lk.userData.m.emissive.setHex(0x20a040);
  toast(S.keys >= 7 ? '🔑 일곱 번째 열쇠! 이제 현관문으로!' : `🔑 열쇠 ${S.keys}개째 확보! 열쇠키퍼가 사라졌다`, 3.5); setObj();
}

// ───────── 손대기 ─────────
let curAct = null;
function findAct() {
  if (S.overlay || S.freeze > 0) return null; let best = null, bd = 9; const chk = (l, x, z, r, label, fn) => { if (l !== P.lvl) return; const d = Math.hypot(P.x - x, P.z - z); if (d < r && d < bd) { bd = d; best = { label, fn }; } };
  chk(0, 7, 23.2, 2.4, S.keys >= 7 ? '🚪 문 열기' : '🔒 자물쇠 확인', openDoorPz);
  chk(1, 2.9, 17.6, 1.6, '📔 일기장 읽기', readDiary);
  for (const id of PIDS) { const p = PUZ[id]; if (S.secured[id] || (S.chase && S.chase.id === id)) continue; if (S.keyObj[id]) chk(p.l, p.x, p.z, 2, '🔑 열쇠 잡기', () => grabKey(id)); else chk(p.l, p.x, p.z, 1.9, p.e + ' 살펴보기', () => openPz(id)); }
  return best;
}
function doAct() { if (S.phase !== 'play' || S.paused) return; const a = findAct(); if (a) { sfx.click(); a.fn(); } }
function grabKey(id) { if (S.chase) return; scene.remove(S.keyObj[id]); delete S.keyObj[id]; startChase(id); }
function spawnKey(id) { const p = PUZ[id], k = keyMesh(); k.position.set(p.x, p.l * FH + 1.25, p.z + (id === 'clock' ? 0 : .5)); if (id === 'clock') k.position.x += .5; scene.add(k); S.keyObj[id] = k; sfx.key(); toast('✨ 열쇠가 나타났다!\n잡는 순간 열쇠키퍼가 쫓아오니 침실까지 뛸 준비!', 4.5); setObj(); }

// ───────── 퀴즈 창 ─────────
const pzB = $('pzB');
function mirPeek() { const p = $('peek'); p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); sfx.whisper(); pzB.style.filter = 'blur(4px)'; $('pzW').style.color = 'var(--red)'; $('pzW').textContent = '👤 거울 귀신이 어른거려 눈앞이 흐려진다…'; setTimeout(() => { pzB.style.filter = ''; p.classList.remove('go'); }, 1600); }
function showPz(title, id) { mirS.pz = rnd(10, 16); pzB.style.filter = ''; S.overlay = id; $('pzT').textContent = title; $('pzW').textContent = ''; pzB.innerHTML = ''; $('pz').classList.add('on'); mv.x = mv.y = 0; }
function closePz() { S.overlay = null; $('pz').classList.remove('on'); if (pzTimer) { clearTimeout(pzTimer); clearInterval(pzTimer); pzTimer = 0; } pzB.style.filter = ''; }
let pzTimer = 0;
$('pzX').onclick = closePz;
function solve(id) { S.solved[id] = 1; sfx.good(); setTimeout(() => { closePz(); spawnKey(id); }, 700); }
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
function openPz(id) {
  if (!S.active) { toast('먼저 현관문부터 확인해 보자', 2.2); return; }
  if (S.chase) { toast('지금은 도망쳐야 해!', 1.6); return; }
  showPz(PUZ[id].e + ' ' + PUZ[id].n, id); PZ[id]();
}
const ST = {}; // 퀴즈 진행 상태
const PZ = {
  clock() {
    const s = ST.clock || (ST.clock = { ans: pick([[3, 15], [4, 40], [7, 25], [9, 50], [1, 35], [10, 10], [5, 45], [8, 20]]), h: 12, m: 0 });
    pzB.innerHTML = `<p>멈춰 버린 괘종시계… 바늘을 <b style="color:var(--gold)">귀신이 깨어나는 시각</b>에 맞추면 무언가 열릴 것 같다.<br><span style="color:var(--dim);font-size:15px">단서는 이 집 어딘가의 일기장에…</span></p><div class="row"><svg id="ck" width="170" height="170" viewBox="-100 -100 200 200"></svg><div><div class="row"><button class="k" data-a="h-">◀</button><span>짧은바늘(시)</span><button class="k" data-a="h+">▶</button></div><div class="row"><button class="k" data-a="m-">◀</button><span>긴바늘(분)</span><button class="k" data-a="m+">▶</button></div><div class="row"><button class="ok" id="go">이 시각이다!</button></div></div></div>`;
    const draw = () => { let t = '<circle r="94" fill="#e8dfc4" stroke="#3a2416" stroke-width="8"/>'; for (let i = 1; i <= 12; i++) { const a = i * PI / 6; t += `<text x="${Math.sin(a) * 74}" y="${-Math.cos(a) * 74 + 7}" text-anchor="middle" font-size="20" fill="#3a2416" font-family="Jua">${i}</text>`; } const ha = (s.h % 12 + s.m / 60) * 30, ma = s.m * 6; t += `<line y2="-46" stroke="#111" stroke-width="7" stroke-linecap="round" transform="rotate(${ha})"/><line y2="-68" stroke="#111" stroke-width="4" stroke-linecap="round" transform="rotate(${ma})"/><circle r="6" fill="#a22"/>`; $('ck').innerHTML = t; $('pzW').textContent = `지금 바늘: ${s.h}시 ${s.m}분`; $('pzW').style.color = 'var(--dim)'; };
    draw(); pzB.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a) { sfx.click(); if (a === 'h+') s.h = s.h % 12 + 1; if (a === 'h-') s.h = (s.h + 10) % 12 + 1; if (a === 'm+') s.m = (s.m + 5) % 60; if (a === 'm-') s.m = (s.m + 55) % 60; draw(); } if (e.target.id === 'go') { if (s.h === s.ans[0] && s.m === s.ans[1]) { sfx.bong(); solve('clock'); } else { sfx.bad(); $('pzW').textContent = '땡… 아무 일도 일어나지 않는다'; $('pzW').style.color = 'var(--red)'; } } };
  },
  soup() {
    const s = ST.soup || (ST.soup = { sp: ri(2, 3), ey: ri(1, 2), bt: ri(1, 3), c: [0, 0, 0, 0] }); const ans = [s.sp, s.ey * 2, s.bt * 2, s.sp + 1], ic = ['🕷️', '👁️', '🦇', '🍄'], nm = ['거미', '눈알 젤리', '박쥐 날개', '독버섯'];
    pzB.innerHTML = `<div class="note">📜 <b>마녀의 수프 만드는 법</b><br>① 거미는 다리가 모두 <b>${s.sp * 8}개</b>가 되도록 (거미 한 마리는 다리 8개)<br>② 눈알 젤리는 사람 <b>${s.ey}명</b>의 눈 개수만큼<br>③ 박쥐 날개는 박쥐 <b>${s.bt}마리</b>의 날개 개수만큼<br>④ 독버섯은 <b>거미보다 1개 더</b></div><div class="row" id="ing"></div><div class="row"><button class="k" id="rs">↺ 비우기</button><button class="ok" id="go">🔥 끓이기!</button></div>`;
    const draw = () => { $('ing').innerHTML = ic.map((e, i) => `<button class="k" data-i="${i}" style="height:86px;min-width:92px">${e} ×${s.c[i]}<br><span style="font-size:13px;color:var(--dim)">${nm[i]}</span></button>`).join(''); };
    draw(); pzB.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { sfx.click(); s.c[+b.dataset.i] = Math.min(9, s.c[+b.dataset.i] + 1); draw(); } else if (b.id === 'rs') { s.c = [0, 0, 0, 0]; draw(); } else if (b.id === 'go') { if (s.c.every((v, i) => v === ans[i])) { $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '보글보글… 솥 바닥에서 무언가 떠오른다!'; solve('soup'); } else { sfx.buzz(); $('pzW').style.color = 'var(--red)'; $('pzW').textContent = '펑! 수프가 검은 연기가 되어 버렸다. 다시!'; s.c = [0, 0, 0, 0]; draw(); } } };
  },
  books() {
    const sets = [{ c: ['노랑 책은 맨 왼쪽', '빨강 책은 파랑 책 바로 오른쪽', '초록 책은 맨 오른쪽이 아님'], a: 'YGBR' }, { c: ['파랑 책은 맨 오른쪽', '초록 책은 빨강 책 바로 왼쪽', '노랑 책은 맨 왼쪽이 아님'], a: 'GRYB' }, { c: ['빨강 책은 왼쪽에서 두 번째', '노랑 책은 초록 책보다 오른쪽', '파랑 책은 양쪽 끝이 아님'], a: 'GRBY' }];
    const s = ST.books || (ST.books = { set: pick(sets), o: null, sel: -1 }); if (!s.o) { do { s.o = 'RGBY'.split('').sort(() => Math.random() - .5); } while (s.o.join('') === s.set.a); }
    const col = { R: '#c0392b', G: '#2e9e5b', B: '#2f6fd0', Y: '#d8b02a' }, nm = { R: '빨강', G: '초록', B: '파랑', Y: '노랑' };
    pzB.innerHTML = `<p style="color:var(--red)">🤫 쉿! 틀리면 책이 쿵 떨어져 파수꾼이 깰 수 있음</p><div class="note">📖 <b>낡은 쪽지</b><br>${s.set.c.map(c => '· ' + c).join('<br>')}</div><p style="font-size:15px;color:var(--dim)">책 두 권을 차례로 누르면 자리가 바뀜</p><div class="row" id="bk"></div><div class="row"><button class="ok" id="go">이 순서다!</button></div>`;
    const draw = () => { $('bk').innerHTML = s.o.map((c, i) => `<button data-i="${i}" style="width:62px;height:150px;border-radius:6px;background:${col[c]};border:${s.sel === i ? '4px solid #fff' : '4px solid rgba(0,0,0,.35)'};font-size:16px;color:#fff;writing-mode:vertical-rl">${nm[c]} 책</button>`).join(''); };
    draw(); pzB.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { sfx.click(); const i = +b.dataset.i; if (s.sel < 0) s.sel = i; else { [s.o[s.sel], s.o[i]] = [s.o[i], s.o[s.sel]]; s.sel = -1; } draw(); } else if (b.id === 'go') { if (s.o.join('') === s.set.a) { $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '덜컹… 책장 뒤에서 무언가 나왔다!'; solve('books'); } else { noise(.25, { f: 300, v: .4 }); orcS.noise = Math.min(100, orcS.noise + 45); $('pzW').style.color = 'var(--red)'; $('pzW').textContent = '쿵! 책이 떨어졌다… 파수꾼이 뒤척인다!'; } } };
  },
  mirror() {
    const s = ST.mirror || (ST.mirror = { code: [2, 3, 4, 5, 6, 7, 9].sort(() => Math.random() - .5).slice(0, 4).join(''), inp: '', miss: 0, n: 0 });
    pzB.innerHTML = `<p>김이 뽀얗게 서린 거울… <b style="color:var(--gold)">손가락으로 문질러</b> 닦아 보자. <span style="color:var(--red)">거울 귀신이 방해함!</span></p><div id="mw" style="position:relative;width:min(420px,80vw);height:120px;margin:0 auto;border:6px solid #3a2416;border-radius:10px;overflow:hidden;background:linear-gradient(135deg,#1a2530,#2c3c48)"><div id="mc" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:74px;letter-spacing:14px;color:#dfe8ee;transform:scaleX(-1);font-family:Arial,sans-serif;text-shadow:0 0 12px #9cf">${s.code}</div><canvas id="mg" width="420" height="150" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas><canvas id="mf" width="420" height="150" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div><p style="font-size:15px;color:var(--dim)">세면대 아래 금고의 비밀번호 4자리 · <span style="color:var(--red)">귀신 얼굴과 함께 나오는 빨간 숫자는 가짜!</span></p><div class="row"><span id="mi" class="chip" style="min-width:150px;letter-spacing:8px;font-size:26px">_ _ _ _</span></div><div class="row" id="kp" style="max-width:430px;margin:auto;gap:6px"></div>`;
    const keys0 = [1, 2, 3, 4, 5, 6, 7, 8, 9, '←', 0, '✔'], drawKp = o => { $('kp').innerHTML = o.map(k => `<button class="k" data-k="${k}">${k}</button>`).join(''); }; drawKp(keys0);
    const fg = $('mf').getContext('2d'), gg = $('mg').getContext('2d'), mc = $('mc'), say = (t, c) => { $('pzW').style.color = c || 'var(--red)'; $('pzW').textContent = t; };
    const fog = (n) => { fg.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { const x = Math.random() * 420, y = Math.random() * 150, r = 34 + Math.random() * 40, gr = fg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(190,200,208,1)'); gr.addColorStop(.7, 'rgba(190,200,208,.9)'); gr.addColorStop(1, 'rgba(190,200,208,0)'); fg.fillStyle = gr; fg.fillRect(x - r, y - r, r * 2, r * 2); } };
    fg.fillStyle = '#b9c4cc'; fg.fillRect(0, 0, 420, 150); for (let i = 0; i < 300; i++) { fg.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; fg.beginPath(); fg.arc(Math.random() * 420, Math.random() * 150, Math.random() * 14, 0, 7); fg.fill(); }
    const ghost = (a, x = 340, sc = .95) => { gg.clearRect(0, 0, 420, 150); if (a > 0) ghostFace(gg, x, 80, sc, a); };
    let wiped = 0, cd = 4, fake = 0, face = 0;
    const wipe = e => { if (!(e.buttons || e.pointerType === 'touch')) return; const r = $('mf').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 420, y = (e.clientY - r.top) / r.height * 150; fg.globalCompositeOperation = 'destination-out'; fg.beginPath(); fg.arc(x, y, 24, 0, 7); fg.fill(); wiped++; if (wiped === 45) { ghost(.85); face = 1.5; sfx.whisper(); say('거울 속에… 누가 있다…!'); } };
    $('mf').addEventListener('pointermove', wipe); $('mf').addEventListener('pointerdown', wipe);
    const show = () => { $('mi').textContent = (s.inp + '____').slice(0, 4).split('').join(' '); }; show();
    // 거울 귀신의 방해: 4.5~7.5초마다 한 가지씩
    pzTimer = setInterval(() => {
      if (S.overlay !== 'mirror' || S.paused || S.solved.mirror) return;
      if (fake > 0) { fake -= .5; if (fake <= 0) { mc.textContent = s.code; mc.style.color = '#dfe8ee'; ghost(0); } return; }
      if (face > 0) { face -= .5; if (face <= 0) ghost(0); return; }
      cd -= .5; if (cd > 0) return; cd = rnd(4.5, 7.5); let k = s.n++ % 5; if (k === 3 && !s.inp.length) k = 2; sfx.whisper(); const pn = pzB.parentNode;
      if (k === 0) { fog(7); say('후우… 귀신이 입김을 불어 거울에 다시 김이 서렸다!'); }
      else if (k === 1) { let f; do { f = [2, 3, 4, 5, 6, 7, 9].sort(() => Math.random() - .5).slice(0, 4).join(''); } while (f === s.code); mc.textContent = f; mc.style.color = '#ff5a4a'; ghost(.9, rnd(60, 360)); fake = 2; say('귀신이 가짜 숫자를 보여 준다… 속지 말 것!'); }
      else if (k === 2) { drawKp(keys0.slice().sort(() => Math.random() - .5)); say('귀신이 숫자판을 뒤섞어 버렸다!'); }
      else if (k === 3) { s.inp = s.inp.slice(0, -1); show(); say('귀신이 누른 숫자 하나를 지웠다!'); }
      else { ghost(1, 210, 1.5); face = 1.5; say('까꿍…'); pn.style.transform = 'rotate(-1.5deg)'; setTimeout(() => { pn.style.transform = ''; }, 400); }
    }, 500);
    $('kp').onclick = e => { const k = e.target.dataset.k; if (k == null) return; sfx.click(); if (k === '←') s.inp = s.inp.slice(0, -1); else if (k === '✔') { if (s.inp === s.code) { say('철컥! 금고가 열렸다. 거울 귀신이 분해서 사라진다', 'var(--green)'); solve('mirror'); } else { sfx.bad(); s.miss++; s.inp = ''; say(s.miss >= 2 ? '틀렸다… 거울 속 글자는 좌우가 뒤집혀 있음. 오른쪽부터 읽어 보자' : '틀렸다… 거울에 비친 글자라는 걸 잊지 말자'); } } else if (s.inp.length < 4) s.inp += k; show(); };
  },
  tiles() {
    let s = ST.tiles; if (!s) { s = ST.tiles = { g: Array(9).fill(0), par: Array(9).fill(0), n: 0 }; const pr = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5).slice(0, 3); pr.forEach(i => press(s, i)); s.init = s.g.slice(); s.ipar = s.par.slice(); s.n = 0; }
    function press(s, i) { const x = i % 3, y = i / 3 | 0; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) s.g[ny * 3 + nx] ^= 1; }); s.par[i] ^= 1; s.n++; }
    pzB.innerHTML = `<p>바닥 타일이 으스스하게 빛난다. <b style="color:var(--gold)">빛을 모두 끄면</b> 저주가 풀림.<br><span style="color:var(--dim);font-size:15px">타일을 누르면 그 타일과 위·아래·왼쪽·오른쪽 타일이 함께 뒤집힘</span></p><div id="tg" style="display:grid;grid-template-columns:repeat(3,84px);gap:8px;justify-content:center;margin:10px 0"></div><div class="row"><button class="k" id="rs">↺ 처음으로</button><button class="k" id="hint">💡 힌트 (-30초)</button></div>`;
    let hi = -1; const draw = () => { $('tg').innerHTML = s.g.map((v, i) => `<button data-i="${i}" style="height:84px;border-radius:10px;border:${hi === i ? '4px solid var(--gold)' : '2px solid #1d2726'};background:${v ? 'radial-gradient(#d8ffe6,#3fd98a)' : '#233033'};box-shadow:${v ? '0 0 22px #3fd98a' : 'none'}"></button>`).join(''); };
    draw(); pzB.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { tone(s.g[+b.dataset.i] ? 330 : 494, .12, { v: .15 }); press(s, +b.dataset.i); hi = -1; draw(); if (s.g.every(v => !v)) { $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '빛이 모두 꺼졌다… 타일 하나가 덜컹 열린다!'; solve('tiles'); } } else if (b.id === 'rs') { s.g = s.init.slice(); s.par = s.ipar.slice(); hi = -1; draw(); } else if (b.id === 'hint') { hi = s.par.indexOf(1); S.time -= 30; draw(); } };
  },
  fuse() {
    const N = 4, rot = m => ((m << 1) & 15) | (m >> 3); let s = ST.fuse;
    if (!s) { const conn = Array(16).fill(0), seen = Array(16).fill(0), D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; (function dfs(i) { seen[i] = 1; D.slice().sort(() => Math.random() - .5).forEach(([dx, dy, b, ob]) => { const x = i % N + dx, y = (i / N | 0) + dy, j = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || seen[j]) return; conn[i] |= b; conn[j] |= ob; dfs(j); }); })(0); s = ST.fuse = { t: conn.map(m => { let r = ri(1, 3); while (r--) m = rot(m); return m; }) }; }
    pzB.innerHTML = `<p>두꺼비집 전선이 엉망진창! 전선 조각을 눌러 돌려서 <b style="color:var(--gold)">⚡에서 💡까지</b> 전기를 이어 보자.</p><div class="row"><canvas id="fz" width="320" height="320" style="width:min(320px,74vw);border-radius:12px;background:#0d1014;border:3px solid #3a3d44"></canvas></div>`;
    const cv = $('fz'), g = cv.getContext('2d'), C = 80;
    const power = () => { const on = Array(16).fill(0), q = [0]; on[0] = 1; const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; while (q.length) { const i = q.pop(); for (const [dx, dy, b, ob] of D) { const x = i % N + dx, y = (i / N | 0) + dy, j = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || on[j]) continue; if ((s.t[i] & b) && (s.t[j] & ob)) { on[j] = 1; q.push(j); } } } return on; };
    const draw = () => { const on = power(); g.clearRect(0, 0, 320, 320); for (let i = 0; i < 16; i++) { const x = i % N * C, y = (i / N | 0) * C, cx = x + 40, cy = y + 40; g.fillStyle = '#161b22'; g.fillRect(x + 2, y + 2, C - 4, C - 4); g.lineCap = 'round'; g.strokeStyle = on[i] ? '#ffd84a' : '#5a6068'; g.shadowColor = '#ffd84a'; g.shadowBlur = on[i] ? 14 : 0; g.lineWidth = 11; g.beginPath(); if (s.t[i] & 1) { g.moveTo(cx, cy); g.lineTo(cx, y); } if (s.t[i] & 2) { g.moveTo(cx, cy); g.lineTo(x + C, cy); } if (s.t[i] & 4) { g.moveTo(cx, cy); g.lineTo(cx, y + C); } if (s.t[i] & 8) { g.moveTo(cx, cy); g.lineTo(x, cy); } g.stroke(); g.shadowBlur = 0; g.fillStyle = on[i] ? '#ffd84a' : '#5a6068'; g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.fill(); } g.font = '30px sans-serif'; g.textAlign = 'center'; g.fillText('⚡', 40, 50); g.fillText('💡', 280, 290); return on[15]; };
    draw(); cv.onclick = e => { const r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * N) + Math.floor((e.clientY - r.top) / r.height * N) * N; if (i < 0 || i > 15 || S.solved.fuse) return; s.t[i] = rot(s.t[i]); sfx.click(); if (draw()) { $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '파지직! 저택에 전기가 들어왔다!'; sfx.buzz(); S.power = true; fuseLamp.material.color.setHex(0x40ff60); solve('fuse'); } };
  },
  music() {
    const s = ST.music || (ST.music = { round: 0 }); const col = ['#e2574f', '#f2c14e', '#4fb0e2', '#9b6be0'], len = [3, 4, 5];
    pzB.innerHTML = `<p>오르골이 혼자 돌아간다… <b style="color:var(--gold)">들려주는 가락을 똑같이</b> 따라 쳐 보자. (3번 성공하면 열림)</p><div class="row" id="mb"></div><div class="row"><button class="ok" id="go">🎵 가락 듣기</button></div>`;
    $('mb').innerHTML = col.map((c, i) => `<button data-i="${i}" style="width:74px;height:${150 - i * 18}px;border-radius:12px;background:${c};opacity:.55;border:3px solid rgba(0,0,0,.4)"></button>`).join('');
    let seq = [], inp = 0, busy = false; const bars = [...$('mb').children];
    const lit = i => { bars[i].style.opacity = 1; bars[i].style.boxShadow = `0 0 26px ${col[i]}`; sfx.note(i); setTimeout(() => { bars[i].style.opacity = .55; bars[i].style.boxShadow = ''; }, 320); };
    const play = () => { if (busy) return; busy = true; inp = 0; if (seq.length !== len[s.round]) seq = Array.from({ length: len[s.round] }, () => ri(0, 3)); $('pzW').style.color = 'var(--dim)'; $('pzW').textContent = `${s.round + 1}번째 가락 (${seq.length}음)… 잘 들어 보자`; seq.forEach((n, k) => setTimeout(() => { if (S.overlay === 'music') lit(n); }, 500 + k * 620)); pzTimer = setTimeout(() => { busy = false; $('pzW').textContent = '이제 따라 쳐 보자!'; }, 500 + seq.length * 620); };
    pzB.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'go') play(); else if (b.dataset.i && !busy && seq.length) { const i = +b.dataset.i; lit(i); if (i === seq[inp]) { inp++; if (inp === seq.length) { s.round++; seq = []; if (s.round >= 3) { $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '찰칵… 오르골 서랍이 열렸다!'; solve('music'); } else { sfx.good(); $('pzW').style.color = 'var(--green)'; $('pzW').textContent = '정답! 다음 가락은 더 길다…'; busy = true; pzTimer = setTimeout(() => { busy = false; play(); }, 1200); } } } else { sfx.bad(); inp = 0; $('pzW').style.color = 'var(--red)'; $('pzW').textContent = '틀렸다… 가락을 다시 들어 보자'; } } };
  }
};
function readDiary() {
  const a = (ST.clock || (PZ_initClock())).ans; showPz('📔 낡은 일기장', 'diary');
  pzB.innerHTML = `<div class="note">…오늘 밤에도 그 소리가 들렸다.<br>거실 괘종시계가 멈추는 시각, 정확히 <b>${a[0]}시 ${a[1]}분</b>.<br>그때가 되면 이 집의 귀신들이 깨어난다.<br><br>일곱 자물쇠의 열쇠는 일곱 방에 숨겨 두었다.<br>열쇠를 손에 쥐면 <b>그 녀석</b>이 쫓아오니, 꼭 이 침실로 돌아올 것.<br>이 방만은 귀신 문지기가 들어오지 못한다.</div>`;
  const c = `🕰️ 귀신이 깨어나는 시각: ${a[0]}시 ${a[1]}분`; if (!S.clues.includes(c)) S.clues.push(c);
}
function PZ_initClock() { return ST.clock = { ans: pick([[3, 15], [4, 40], [7, 25], [9, 50], [1, 35], [10, 10], [5, 45], [8, 20]]), h: 12, m: 0 }; }
function locksHtml() { return `<div class="locks">${PIDS.map(id => `<div class="${S.secured[id] ? 'done' : ''}"><b>${S.secured[id] ? '🔓' : '🔒'}</b>${PUZ[id].e} ${PUZ[id].room}</div>`).join('')}</div>`; }
function openDoorPz() {
  if (S.chase) { toast('지금은 도망쳐야 해!', 1.6); return; }
  if (S.keys >= 7) return escape();
  showPz('🚪 잠긴 현관문', 'door');
  pzB.innerHTML = S.seenDoor ? `<p>자물쇠마다 방 그림이 새겨져 있다. 그 방에서 퀴즈를 풀면 열쇠가 나온다.</p>${locksHtml()}<p style="color:var(--dim);font-size:15px">열쇠 ${S.keys}/7</p>` : `<p>문이 열리지 않는다… 이상한 자물쇠가 <b style="color:var(--gold)">일곱 개</b>나 달려 있다!<br>자물쇠마다 방 그림이 새겨져 있다.</p>${locksHtml()}<div class="row"><button class="ok" id="go">자물쇠를 만져 본다</button></div>`;
  pzB.onclick = e => { if (e.target.id === 'go') { closePz(); awaken(); } };
}
// 귀신 깨어남
function awaken() {
  S.seenDoor = true; S.freeze = 99; sfx.scare(); sfx.rumble(); document.body.classList.add('shake'); toast('끼이이이익————!!', 2.4);
  let n = 0; const fl = setInterval(() => { flash.intensity = Math.random() < .5 ? 0 : 1.7; if (++n > 22) { clearInterval(fl); flash.intensity = 1.7; } }, 90);
  setTimeout(() => { document.body.classList.remove('shake'); showIntro(0); }, 2300);
}
function showIntro(i) {
  $('guide').classList.add('on'); const g = GHOSTS[i];
  $('gdB').innerHTML = `<div class="intro"><span style="color:var(--dim)">저택의 귀신 ${i + 1} / 7</span><em>${g[0]}</em><b>${g[1]}</b>${g[2]}</div><div class="row"><button class="big" id="nx">${i < 6 ? '다음' : '도망치자!'}</button></div>`; $('gdX').style.display = 'none'; if (i) sfx.creak();
  $('nx').onclick = () => { sfx.click(); if (i < 6) showIntro(i + 1); else { $('guide').classList.remove('on'); $('gdX').style.display = ''; S.freeze = 0; S.active = true; stalker.visible = true; setObj(); toast('귀신들이 깨어났다!\n방마다 퀴즈를 풀어 열쇠 7개를 모으자', 4); } };
}
function showGuide() {
  S.paused = true; $('guide').classList.add('on');
  $('gdB').innerHTML = `<h2>귀신 도감</h2><div class="cards">${GHOSTS.map(g => `<div class="card"><b>${g[0]} ${g[1]}</b>${g[2]}</div>`).join('')}</div><h2 style="margin-top:10px;font-size:34px">자물쇠와 단서</h2>${locksHtml()}<div class="sub" style="margin:4px auto">${S.clues.length ? S.clues.join('<br>') : '아직 찾은 단서가 없음'}</div>`;
}
$('gdX').onclick = () => { $('guide').classList.remove('on'); S.paused = false; };
$('bGuide').onclick = showGuide;
$('bSnd').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : .8; $('bSnd').textContent = muted ? '🔇' : '🔊'; };
$('bPause').onclick = () => { S.paused = true; $('pause').classList.add('on'); };
$('bResume').onclick = () => { S.paused = false; $('pause').classList.remove('on'); };
const reload = () => { try { location.reload(); } catch (e) { } };
$('bRestart').onclick = reload; $('bAgain').onclick = reload;
document.addEventListener('visibilitychange', () => { if (document.hidden && S.phase === 'play' && !S.paused) { S.paused = true; $('pause').classList.add('on'); } });

// ───────── 끝 ─────────
function gameOver(why, e) { if (S.phase !== 'play') return; S.phase = 'over'; closePz(); sfx.scare(); scare(e, '게임 아웃', 1.4); setTimeout(() => { $('endT').innerHTML = `게임 아웃<small>${why}</small>`; $('endS').innerHTML = `모은 열쇠 ${S.keys}/7 · 남은 시간 ${fmt(S.time)}<br>귀신은 아직 저택에 있다… 다시 도전!`; $('end').classList.add('on'); }, 1400); }
function escape() {
  S.phase = 'win'; S.freeze = 99; $('act').style.display = 'none'; $('meter').style.display = 'none'; let i = 0; toast('철컥… 철컥…', 3);
  const iv = setInterval(() => { if (i < 7) { frontDoor.locks[i].visible = false; tone(500 + i * 90, .15, { type: 'square', v: .12 }); noise(.08, { f: 2000, v: .2 }); i++; } else { clearInterval(iv); frontDoor.light.visible = true; S.opening = 1; sfx.win(); $('white').style.opacity = 1; setTimeout(showWin, 2600); } }, 330);
}
function showWin() {
  const used = 3600 - S.time, rank = S.time >= 1800 ? 'S' : S.time >= 900 ? 'A' : S.time >= 300 ? 'B' : 'C'; let best = null; try { best = +localStorage.getItem('gm-best') || null; if (!best || used < best) localStorage.setItem('gm-best', String(Math.round(used))); } catch (e) { }
  $('end').style.background = 'rgba(255,248,224,.92)'; $('end').style.color = '#3a2a10'; $('endT').style.color = '#b8731a'; $('endT').style.textShadow = '0 0 30px #fff';
  $('endT').innerHTML = `탈출 성공!<small style="color:#3a2a10">${rank} 등급</small>`;
  $('endS').style.color = '#5a4420'; $('endS').innerHTML = `☀️ 문 밖에는 눈부신 아침 햇살이…<br>걸린 시간 ${fmt(used)} · 남은 시간 ${fmt(S.time)} · 귀신에게 당한 횟수 ${S.caught}번${best && used >= best ? `<br>최고 기록 ${fmt(best)}` : '<br>🏆 새 최고 기록!'}`;
  $('end').classList.add('on');
}

// ───────── 미니맵 ─────────
const mapC = $('map').getContext('2d'), MC = { L: '#5a3a3a', K: '#5a4a2a', T: '#2a5a5a', E: '#55555f', B: '#3a4a2a', P: '#5a3a5a', A: '#4a4030', W: '#2a5a5a', M: '#2a6a3a', '.': '#3a3440', D: '#6a5030', S: '#77684a' };
function drawMap() {
  const f = P.lvl, c = 10; mapC.clearRect(0, 0, 150, 130);
  for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) { const ch = cell(f, x, z); if (solid(ch)) continue; mapC.fillStyle = MC[ch] || '#333'; mapC.fillRect(x * c, z * c, c, c); const d = doorAt[f + ',' + x + ',' + z]; if (d && d.locked) { mapC.fillStyle = '#f33'; mapC.fillRect(x * c, z * c, c, c); } }
  mapC.font = '11px sans-serif'; mapC.textAlign = 'center'; mapC.fillStyle = '#fff';
  if (f === 1) mapC.fillText('🛏', 30, 104); else mapC.fillText('🚪', 35, 128);
  for (const id of PIDS) { const p = PUZ[id]; if (p.l !== f || S.secured[id]) continue; mapC.fillText(S.keyObj[id] ? '🔑' : S.active ? p.e : '', p.x / CS * c, p.z / CS * c + 6); }
  if (S.active && Math.abs(SP.y - P.y) < 2.5) { mapC.fillStyle = 'rgba(255,255,255,.9)'; mapC.beginPath(); mapC.arc(SP.x / CS * c, SP.z / CS * c, 4, 0, 7); mapC.fill(); }
  if (S.chase && S.chase.rise <= 0 && Math.abs(S.chase.y - P.y) < 2.5) { mapC.fillStyle = '#ff3020'; mapC.beginPath(); mapC.arc(S.chase.x / CS * c, S.chase.z / CS * c, 5, 0, 7); mapC.fill(); }
  mapC.save(); mapC.translate(P.x / CS * c, P.z / CS * c); mapC.rotate(-P.yaw); mapC.fillStyle = '#ffd65a'; mapC.beginPath(); mapC.moveTo(0, -7); mapC.lineTo(5, 5); mapC.lineTo(0, 2); mapC.lineTo(-5, 5); mapC.fill(); mapC.restore();
  $('mapf').textContent = (f + 1) + '층';
}

// ───────── 매 순간 ─────────
let mapT = 0, lastSec = -1, roomCh = '';
function update(dt) {
  S.t += dt;
  // 꾸밈 움직임
  for (const f of flames) { if (f.userData.fire) { f.scale.y = 1 + Math.sin(S.t * 13) * .12 + Math.sin(S.t * 7.3) * .1; f.material.opacity = .7 + Math.sin(S.t * 17) * .15; } else if (f.userData.pot) f.material.color.setHSL(.33 + Math.sin(S.t * 2) * .04, 1, .5 + Math.sin(S.t * 6) * .08); else f.scale.set(1 + Math.sin(S.t * 15 + f.id) * .15, 1.7 + Math.sin(S.t * 11 + f.id) * .3, 1); }
  for (const s of spinners) s.rotation.y += dt * 2;
  for (const id in S.keyObj) { const k = S.keyObj[id]; k.rotation.y += dt * 2.4; k.position.y = PUZ[id].l * FH + 1.25 + Math.sin(S.t * 2.5) * .1; }
  if (clockHands.p) clockHands.p.position.z = 6 + Math.sin(S.t * 2) * .12;
  if (S.opening) { S.opening = Math.min(2, S.opening + dt * .5); const a = (S.opening - 1) * 1.5; frontDoor.L.rotation.y = a; frontDoor.R.rotation.y = -a; amb.intensity = .62 + (S.opening - 1) * 2; }
  LT.next -= dt; if (LT.next <= 0) { LT.next = rnd(20, 46); LT.v = 1; LT.re = rnd(.14, .3); setTimeout(() => sfx.thunder(), rnd(350, 1300)); }
  if (LT.re > 0) { LT.re -= dt; if (LT.re <= 0) LT.v = .85; } LT.v = Math.max(0, LT.v - dt * 3);
  winMat.color.setScalar(.8 + LT.v * 6); beamMat.opacity = .08 + LT.v * .4; poolMat.opacity = .16 + LT.v * .6; if (FX.ok) mFinal.uniforms.flashv.value = LT.v * .22;
  for (let i = 0; i < mists.length; i++) { mists[i].map.offset.set(S.t * .012, S.t * .007); mists[i].opacity = .17 + Math.sin(S.t * .4) * .04; }
  updSmoke(dt);
  poolWarm.opacity = .3 + Math.sin(S.t * 9) * .03 + Math.sin(S.t * 23) * .02; rainMat.map.offset.y = S.t * 1.2;
  if (embers) { const a = embers.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] += dt * (.45 + (i % 5) * .12); a[i] += Math.sin(S.t * 3 + i) * dt * .15; if (a[i + 1] > 2.1) { a[i] = 7 + rnd(-.45, .45); a[i + 1] = .35; a[i + 2] = 2.75 + rnd(0, .25); } } embers.geometry.attributes.position.needsUpdate = true; }
  for (const a of armors) { if (a.l !== P.lvl) continue; const t = Math.atan2(P.x - a.x, P.z - a.z) - a.ry, w = clamp(Math.atan2(Math.sin(t), Math.cos(t)), -1.3, 1.3); a.h.rotation.y += (w - a.h.rotation.y) * Math.min(1, dt * 1.6); }
  if (stalker.userData.veil) { stalker.userData.veil.rotation.y = S.t * .5; stalker.userData.veil.scale.y = 1 + Math.sin(S.t * 2.2) * .04; }
  if (S.phase !== 'play' || S.paused) return;
  S.time -= dt; if (S.time <= 0) { S.time = 0; return gameOver('한 시간이 다 지나 버렸다…', '⏱'); }
  if (S.freeze > 0) S.freeze -= dt; else if (!S.overlay) movePlayer(dt);
  const cx = Math.floor(P.x / CS), cz = Math.floor(P.z / CS), ch = cell(P.lvl, cx, cz), onSt = isStair(cx, cz);
  if (ch !== roomCh) { roomCh = ch; $('room').textContent = ch === '.' ? (P.lvl + 1) + '층 복도' : ROOM[ch] || ''; }
  FG[0].visible = P.lvl === 0 || onSt || (cx >= 6 && cx <= 9 && cz >= 5 && cz <= 11); FG[1].visible = P.lvl === 1 || onSt || (cx >= 7 && cx <= 9 && cz >= 5 && cz <= 7);
  let threat = 99;
  if (S.active) {
    const calm = !S.chase && !S.overlay && S.freeze <= 0;
    const sd = updStalker(dt); threat = Math.min(threat, sd);
    updHands(dt, calm && ch !== 'M' && ch !== 'W' && !onSt); updDoors(dt, calm);
    const kd = updKeeper(dt); threat = Math.min(threat, kd * .8);
    if (S.overlay && S.overlay !== 'mirror' && PUZ[S.overlay]) { mirS.pz -= dt; if (mirS.pz <= 0) { mirS.pz = rnd(20, 34); mirPeek(); } }
    $('threat').innerHTML = `<b style="color:${sd < 6 ? 'var(--red)' : 'var(--pale)'}">👻 ${sd.toFixed(0)}m</b>` + (S.chase ? `<b style="color:var(--red)">🗝️ ${S.chase.rise > 0 ? '깨어나는 중…' : kd.toFixed(0) + 'm'}</b>` : '');
    if (S.overlay) { $('pzW').dataset.w = ''; if (sd < 6 && S.overlay !== 'diary') { $('pzW').style.color = 'var(--red)'; $('pzW').textContent = `👻 다가오는 귀신이 ${sd.toFixed(0)}m 앞까지 왔다! 창을 닫고 피하자`; } }
  } else updDoors(dt, false);
  updOrc(dt, ch === 'B'); updCeil(dt, ch === 'W' && P.lvl === 1); updMirror(dt, ch === 'T');
  // 그림 눈
  const gl = S.active && threat < 7 ? .5 + Math.sin(S.t * 6) * .2 : 0; for (const p of pics) p.material.emissiveIntensity = gl * .35;
  // 계기판
  const mt = $('meter');
  if (S.active && ch === 'B') { mt.style.display = 'block'; $('meterL').textContent = '🤫 소리 — 살금살금 걷기'; $('meterB').style.width = orcS.noise + '%'; }
  else if (S.active && ch === 'W' && P.lvl === 1) { mt.style.display = 'block'; $('meterL').textContent = P.pitch < -.5 || S.overlay ? '👇 좋아, 계속 바닥만 보기' : '⚠️ 바닥을 봐! 천장 괴물이 본다'; $('meterB').style.width = ceilS.m * 100 + '%'; }
  else mt.style.display = 'none';
  // 심장 소리 · 위험 테두리
  const dg = clamp(1 - threat / 9, 0, 1); $('danger').style.opacity = dg * .8; heartT -= dt; if (dg > .05 && heartT <= 0) { heartT = lerp(1.1, .38, dg); sfx.heart(.4 + dg * .6); }
  creakT -= dt; if (creakT <= 0) { creakT = rnd(9, 20); sfx.creak(); }
  // 빛
  const flk = dg > .5 && Math.sin(S.t * 31) > .6 ? .25 : 1, pw = S.power ? 1.6 : 1; roomL.intensity = .32 * pw; roomL.position.set(P.x, P.y + 3.1, P.z);
  let nl = null, nd = 11; for (const l of LAMPS) { if (l.y < P.y - .5 || l.y > P.y + 4.2) continue; const d = Math.hypot(l.x - P.x, l.z - P.z); if (d < nd) { nd = d; nl = l; } }
  if (nl !== lampCur) { lampF -= dt * 5; if (lampF <= 0) { lampCur = nl; lampF = 0; if (nl) lampL.position.set(nl.x, nl.y, nl.z); } } else lampF = Math.min(1, lampF + dt * 4);
  lampL.intensity = lampCur ? lampF * (1.3 + Math.sin(S.t * 11) * .13 + Math.sin(S.t * 27) * .09) * pw * flk : 0; flash.intensity = S.freeze > 50 ? flash.intensity : 1.7 * (dg > .75 && Math.sin(S.t * 43) > .7 ? .35 : 1);
  amb.intensity = (S.power ? .8 : .46) + LT.v * .6; if (FX.ok) mFinal.uniforms.danger.value = dg;
  // 화면 글자
  const sec = Math.ceil(S.time); if (sec !== lastSec && mirS.fake <= 0) { lastSec = sec; $('timer').textContent = '⏱ ' + fmt(S.time); $('timer').classList.toggle('low', S.time < 300); }
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
  const a = findAct(), lb = a ? a.label : ''; if (lb !== curAct) { curAct = lb; $('act').style.display = a ? 'block' : 'none'; $('act').textContent = lb; }
  mapT -= dt; if (mapT <= 0) { mapT = .15; drawMap(); }
}
const vm = new T.Group(); cam.add(vm); vm.position.set(.3, -.27, -.5); vm.rotation.set(.1, .2, 0); vm.scale.setScalar(.72);
{ const mt = M(0x2a2c32, { shininess: 100, specular: 0x666666 }), skn = M(0x3a2c24, { shininess: 20 }); let c = cyl(vm, .034, .034, .27, mt, 0, 0, .05, 12); c.rotation.x = PI / 2; c = cyl(vm, .04, .06, .09, mt, 0, 0, -.12, 14); c.rotation.x = PI / 2; c = cyl(vm, .036, .036, .03, M(0xc9a050, { shininess: 100 }), 0, 0, -.05, 12); c.rotation.x = PI / 2; box(vm, .1, .085, .13, skn, 0, -.03, .1); box(vm, .03, .05, .1, skn, -.055, .02, .08); for (let i = 0; i < 4; i++) box(vm, .1, .02, .026, skn, .005, .035, .05 + i * .03); }
function render() {
  vm.visible = S.phase !== 'title';
  if (S.phase === 'title') { FG[0].visible = true; FG[1].visible = false; cam.position.set(7 + Math.sin(S.t * .22) * 1.6, 1.75, 17.4); cam.rotation.set(-.03, PI + Math.sin(S.t * .22) * .38, 0); dust.position.set(7, 1.5, 19); draw(); return; }
  vm.position.y = -.3 + (P.sp > .2 ? Math.sin(S.t * (P.sp > 2.8 ? 13 : 8) + 1) * .012 : Math.sin(S.t * 1.5) * .004); vm.position.x = .36 + (P.sp > .2 ? Math.cos(S.t * (P.sp > 2.8 ? 6.5 : 4)) * .008 : 0);
  cam.position.set(P.x, P.y + EYE + (P.sp > .2 ? Math.sin(S.t * (P.sp > 2.8 ? 13 : 8)) * .035 : 0), P.z); cam.rotation.y = P.yaw; cam.rotation.x = P.pitch;
  dust.position.set(P.x, P.y + 1.5, P.z); dust.rotation.y = S.t * .02;
  draw();
}
let last = 0;
function frame(now) { const raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; update(dt); render();
  if (!TEST && !FX.done && FX.on && FX.ok && S.phase === 'play' && !S.paused && raw < .5) { FX.acc += raw; if (++FX.n >= 150) { FX.done = true; if (FX.acc / FX.n > .043) { setFx(false); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); resize(); toast('기기에 맞춰 가벼운 그래픽으로 바꿨음', 3); } } }
  if (!TEST) requestAnimationFrame(frame); }

// ───────── 시작 ─────────
buildHouse(); furnish(); buildGhosts(); buildDust(); drawMirror(0); setObj();
{ // 책 (색깔별로 한꺼번에 그림)
  const dm = new T.Object3D(), cols = [0x5a1c22, 0x1c3a5a, 0x2a4a2a, 0x6a4a1a, 0x3a2a4a, 0x2a2622];
  BOOKS.forEach((list, ci) => { if (!list.length) return; const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, .26), M(cols[ci], { shininess: 18 }), list.length); list.forEach(([x, y, z, ry, bw, bh, ln], i) => { dm.position.set(x, y, z); dm.rotation.set(0, ry, ln); dm.scale.set(bw, bh, 1); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); }); FG[0].add(m); });
}
// 손전등 그림자: 덩치 있는 물체만 그림자를 만들고, 벽·바닥·가구가 그림자를 받음
scene.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!m || !m.isMeshPhongMaterial || m.transparent) return; o.receiveShadow = true; const gt = o.geometry; if (gt.type === 'PlaneGeometry') return; if (!gt.boundingSphere) gt.computeBoundingSphere(); if (gt.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) > .3) o.castShadow = true; });
ghostFace($('peekC').getContext('2d'), 110, 118, 2, 1);
setFx(true);
$('bGfx').onclick = () => { FX.done = true; setFx(!FX.on); };
try { const b = +localStorage.getItem('gm-best'); if (b) $('best').textContent = '🏆 최고 기록 ' + fmt(b); } catch (e) { }
$('bStart').onclick = () => { ainit(); $('title').classList.remove('on'); S.phase = 'play'; $('fade').style.transition = 'none'; $('fade').style.opacity = 1; setTimeout(() => { $('fade').style.transition = ''; $('fade').style.opacity = 0; }, 60); toast('…아침인데 왜 이렇게 어둡지?\n일단 1층 현관문으로 나가 보자 (계단은 복도 끝)', 5); };
window.G = { FX, LT, S, P, SP, ST, PUZ, tp, update, render, frame, openPz, spawnKey, grabKey, doAct, findAct, orcS, ceilS, handS, lockS, doors, cam, awaken, escape, startChase, bfs, distF, nodeOf };
requestAnimationFrame(frame);
})();
