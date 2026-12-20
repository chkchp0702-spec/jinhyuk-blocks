// J-City — 새 놀이 12/20 저녁: 🎂 조심조심 왕케이크 나르기 (J12/20-6) · 왕국
// 닷새에 한 번 낮에 나보다 큰 5층 케이크가 우리 마을 빈터에 있어요. [🎂 영차 들기] → 바닥의 반짝 발자국을 따라 생일 집(없으면 잔칫상)까지!
//   뛰면 기우뚱 → "천천히~" 노란불 → 그래도 뛰면 철퍼덕! 크림 범벅으로 웃고 그 자리에서 다시 척. 살살 걷거나 [숙이기]로 살금살금 가면 똑바로 서요
//   도착하면 [🌬 후~] 5번으로 촛불 끄기 → 둘 다 코인 20. 시간 제한 없고, 안 날라도 밤에 빵집 아저씨가 배달해요
// 함께하기: 케이크 자리·기우뚱은 마을 주인 기기가 정해요. 한 명이 들면 순둥이 골렘이 반대쪽을, 둘이 들면 양쪽에서. 5칸 넘게 벌어지면 케이크가 기다려요
//   신호 'cake/' st(주인) · up · down · blow(형제)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, Y = G.Yard, $ = id => document.getElementById(id);
  const Ck = G.Cake = {};
  const COIN = 20, GRAB = 4.2, SAFE = 1.7, SLOW = 0.62, CANDLE = 5, HALF = 2.15, WAITD = 7.2, ARR = 2.6;
  let who = null, mode = null, time = 0, ev = {}, at0 = 50, at0Day = -1, sendT = 0, lastQ = 0, paid = {}, mine = false, hold = null, inView = false, blowT = 0, askT = 0, cream = 0, lp = null;
  const name = w => G.Net.name(w), other = () => G.Net.other(who), C = () => G.City;
  const online = () => !G.Net.off && G.Net.started && G.Net.peerOnline(other());
  const pub = o => { if (!G.Net.off && G.Net.started) G.Net.pub('cake/' + who, Object.assign({ from: who }, o), false); };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const ang = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.28318; while (d < -Math.PI) d += 6.28318; return d; };

  // ---------- 길 찾기: 빈터에서 걸어갈 수 있는 칸을 넓혀 가며(한 칸 오르내림만) 생일 집 앞을 찾아요 ----------
  const mill = (x, z) => !!(G.Hillside && G.Hillside.near && G.Hillside.near(x, z, 5)); // 풍차 옆은 피해요
  function plan(p) {
    const R = 34, N = R * 2 + 1, cx = Math.floor(p.x), cz = Math.floor(p.z), seen = new Int32Array(N * N).fill(-1), ys = new Int16Array(N * N), q = [], id = (x, z) => (x - cx + R) + (z - cz + R) * N;
    const wide = (x, z, y) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const t = Y.groundOk(x + a, z + b); if (!t || Math.abs(t - y) > 1 || Y.inBld(x + a, z + b, 0)) return false; } return true; }; // 둘레 여덟 칸도 비어 있는 넓은 길만
    const dist = new Int16Array(N * N); q.push([cx, cz]); seen[id(cx, cz)] = id(cx, cz); ys[id(cx, cz)] = p.y;
    for (let h = 0; h < q.length; h++) {
      const [x, z] = q[h], i = id(x, z);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (Math.abs(X - cx) > R || Math.abs(Z - cz) > R) continue; const j = id(X, Z); if (seen[j] >= 0) continue; const y = Y.groundOk(X, Z); if (!y || Math.abs(y - ys[i]) > 1 || Y.inBld(X, Z, 0) || !wide(X, Z, y)) continue; seen[j] = i; ys[j] = y; dist[j] = dist[i] + 1; q.push([X, Z]); }
    }
    const near = (x, z, r) => { let b = null, bs = 1e9; for (const c of q) { const d = Math.hypot(c[0] + 0.5 - x, c[1] + 0.5 - z); if (d < r && d < bs) { bs = d; b = c; } } return b; };
    let best = null, bs = 1e9;
    for (const b of C().blds) { const d = G.DEFS[b.t]; if (!d || !d.home || b.off) continue; const x = b.x + d.w / 2, z = b.z - 2.5, c = near(x, z, 2.6); if (!c) continue; const l = dist[id(c[0], c[1])], s = Math.abs(l - 27); if (l >= 14 && l <= 46 && s < bs) { bs = s; best = { c, house: 1 }; } }
    const room = c => { if (mill(c[0] + 0.5, c[1] + 0.5)) return 0; let n = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (Y.groundOk(c[0] + a, c[1] + b)) n++; return n; }; // 잔칫상은 트인 곳에
    if (!best) for (const c of q) { const l = dist[id(c[0], c[1])], s = Math.abs(l - 25) - Math.hypot(c[0] - cx, c[1] - cz) * 0.5; if (l >= 14 && l <= 34 && s < bs && room(c) >= 43) { bs = s; best = { c, house: 0 }; } }
    if (!best) return null;
    const path = []; let i = id(best.c[0], best.c[1]); for (let n = 0; n < 200; n++) { path.unshift([(i % N) - R + cx + 0.5, ys[i], Math.floor(i / N) - R + cz + 0.5]); if (seen[i] === i) break; i = seen[i]; }
    // 꼬불꼬불한 계단 길을 조금 펴요
    const open = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) * 2); let y = a[1]; for (let k = 0; k <= n; k++) { const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), z = Math.floor(a[2] + (b[2] - a[2]) * k / n), j = id(x, z); if (seen[j] < 0 || Math.abs(ys[j] - y) > 1) return false; y = ys[j]; } return true; };
    const out = [path[0]]; let a = 0; while (a < path.length - 1) { let b = Math.min(path.length - 1, a + 14); while (b > a + 1 && !open(path[a], path[b])) b--; out.push(path[b]); a = b; }
    return { to: path[path.length - 1], path: out.slice(0, 24), house: best.house };
  }

  // ---------- 모형 ----------
  const CR = 0xfff6ea, TIER = [[2.3, 0.62, 0xff9ec4], [1.86, 0.56, 0xfff0c9], [1.44, 0.52, 0x9fe0ff], [1.04, 0.48, 0xffb3d1], [0.66, 0.42, 0xfff6ea]], K = 0x2b2030;
  function model(e) {
    const g = e.g = new THREE.Group(); G.scene.add(g); const r8 = (s, h, c, y) => [[s, h, s * 0.62, c, 0, y, 0], [s * 0.62, h, s, c, 0, y, 0], [s * 0.86, h, s * 0.86, c, 0, y, 0]];
    e.ck = new THREE.Group(); g.add(e.ck); e.tray = new THREE.Mesh(Y.merge([[2.7, 0.14, 2.7, 0xe8b96a, 0, 0.07, 0], [0.22, 0.16, 4.1, 0xb9793f, -1.0, 0.0, 0], [0.22, 0.16, 4.1, 0xb9793f, 1.0, 0.0, 0]]), Y.VC); e.ck.add(e.tray);
    e.tier = []; let y = 0.14;
    TIER.forEach(([s, h, c], i) => {
      const L = [...r8(s, h, c, h / 2), ...r8(s + 0.08, 0.14, CR, h - 0.04)]; // 크림이 주르륵
      for (let k = 0; k < 10 - i; k++) { const a = k / (10 - i) * 6.2832 + i, q = s * 0.49; L.push([0.18, 0.16 + (k % 3) * 0.08, 0.18, CR, Math.cos(a) * q, h - 0.16, Math.sin(a) * q]); if (k % 2) L.push([0.16, 0.16, 0.16, [0xff4d5e, 0xffe14d, 0x5fd06a][(k >> 1) % 3], Math.cos(a) * q * 0.9, h + 0.08, Math.sin(a) * q * 0.9]); }
      if (i === 1 || i === 0) L.push([0.12, 0.14, 0.04, K, -0.2, h * 0.55, s / 2 + 0.01], [0.12, 0.14, 0.04, K, 0.2, h * 0.55, s / 2 + 0.01], [0.2, 0.05, 0.04, K, 0, h * 0.32, s / 2 + 0.01], [0.1, 0.07, 0.04, 0xff7a90, -0.36, h * 0.38, s / 2 + 0.01], [0.1, 0.07, 0.04, 0xff7a90, 0.36, h * 0.38, s / 2 + 0.01]);
      const m = new THREE.Mesh(Y.merge(L), Y.VC); m.userData.y = y; m.position.y = y; e.ck.add(m); e.tier.push(m); y += h;
    });
    e.fire = []; for (let i = 0; i < CANDLE; i++) { const a = i / CANDLE * 6.2832, x = Math.cos(a) * 0.2, z = Math.sin(a) * 0.2, b = new THREE.Mesh(Y.merge([[0.08, 0.34, 0.08, [0xff5a6e, 0x4aa8ff, 0xffe14d, 0x5fd06a, 0xc98aff][i], x, 0.59, z]]), Y.VC); e.tier[4].add(b); const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc23a })); f.scale.y = 1.7; f.position.set(x, 0.85, z); e.tier[4].add(f); e.fire.push(f); }
    e.gol = G.Tug.golem({ ST: 0xf6d9c0, S2: 0xe0b590, MO: 0xff9ec4, EE: 0xfff6ea }); G.scene.add(e.gol.g); e.gol.g.scale.setScalar(0.9);
    // 생일 자리: 잔칫상 + 풍선 + 고깔 쓴 주민
    e.pt = new THREE.Group(); const t = e.to; e.pt.position.set(t[0], t[1], t[2]); G.scene.add(e.pt);
    const b = [[3.1, 0.16, 3.1, WH, 0, 0.62, 0], [3.16, 0.3, 3.16, 0xff8fb5, 0, 0.5, 0], [0.24, 0.5, 0.24, 0xb9793f, -1.2, 0.25, -1.2], [0.24, 0.5, 0.24, 0xb9793f, 1.2, 0.25, -1.2], [0.24, 0.5, 0.24, 0xb9793f, -1.2, 0.25, 1.2], [0.24, 0.5, 0.24, 0xb9793f, 1.2, 0.25, 1.2]]; e.pt.add(new THREE.Mesh(Y.merge(b), Y.VC));
    e.bal = []; [[-1.9, -1.9, 0xff5a6e], [1.9, -1.9, 0x4aa8ff], [-1.9, 1.9, 0xffe14d], [1.9, 1.9, 0x5fd06a]].forEach(([x, z, c], i) => { const s = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 9), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.15 })); m.position.y = 2.7; m.scale.y = 1.15; s.add(m, new THREE.Mesh(Y.merge([[0.04, 2.3, 0.04, WH, 0, 1.15, 0]]), Y.VC)); s.position.set(x, 0, z); e.pt.add(s); e.bal.push(s); });
    e.kid = C().makeVillager(2); e.kid.g.add(new THREE.Mesh(Y.merge([[0.5, 0.14, 0.5, 0xffe14d, 0, 1.93, 0], [0.38, 0.2, 0.38, 0xff5a6e, 0, 2.08, 0], [0.24, 0.2, 0.24, 0x4aa8ff, 0, 2.26, 0], [0.12, 0.18, 0.12, 0xffe14d, 0, 2.42, 0]]), Y.VC)); e.kid.g.position.set(0.6, 0, e.house ? 2.4 : -2.5); e.pt.add(e.kid.g);
    e.sign = Y.tag(e.house ? '🎂 오늘 내 생일!' : '🎂 생일 잔치!', 3.4); e.sign.position.y = 4.3; e.pt.add(e.sign);
    // 반짝 발자국 길
    const d = []; for (let i = 1; i < e.path.length; i++) { const p = e.path[i - 1], q = e.path[i], l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(1, Math.round(l / 1.3)); for (let k = 0; k < n; k++) d.push([p[0] + (q[0] - p[0]) * k / n, p[2] + (q[2] - p[2]) * k / n, Math.atan2(q[0] - p[0], q[2] - p[2])]); } e.dots = d;
    e.foot = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.05, 0.46), new THREE.MeshBasicMaterial({ color: 0xffffff }), Math.max(1, d.length)); e.foot.frustumCulled = false; G.scene.add(e.foot);
  }
  const WH = 0xffffff, o3 = new THREE.Object3D(), col = new THREE.Color();
  function drop(w) {
    const e = ev[w]; if (!e) return; if (hold === e) letGo(); for (const o of [e.g, e.gol.g, e.pt, e.foot]) { G.scene.remove(o); o.traverse(m => { if (m.isMesh && m.geometry) m.geometry.dispose(); }); } if (e.sign.material.map) e.sign.material.map.dispose(); delete ev[w];
  }

  // ---------- 규칙 (마을 주인 기기) ----------
  const fresh = (id, x, y, z, to, path, house) => ({ id, x, y, z, r: 0, tx: x, ty: y, tz: z, tr: 0, to, path, house, h: {}, ti: 0, ph: 0, sp: 0, b: 0, last: time, born: 0, gone: {}, gx: x, gz: z + HALF });
  function begin() {
    for (let k = 0; k < 4; k++) {
      const p = Y.flat(G.home.x, G.home.z, 6 + k * 5, 36, 2); if (!p) return false; const l = plan(p); if (!l) continue;
      const e = ev[who] = fresh((Math.random() * 1e9 | 0).toString(36), p.x, p.y, p.z, l.to, l.path, l.house); const a = l.path[1] || l.to; e.r = e.tr = Math.atan2(a[0] - p.x, a[2] - p.z); model(e); store.set('jc-cake-' + who, String(C().day)); mine = false; sendT = 0; Y.snd('dingdong');
      G.toast('🎂 딩동! 오늘은 주민 생일이에요! 커다란 케이크를 생일 ' + (l.house ? '집' : '잔칫상') + '까지 날라 줄까요?'); return true;
    }
    return false;
  }
  function body(w) { if (w === who) return { x: P.x, y: P.y, z: P.z, yaw: P.yaw }; const o = G.Net.peers[w]; return o && o.mesh && o.mesh.visible ? { x: o.tx, y: o.ty, z: o.tz, yaw: o.yaw } : null; } // 형제는 방금 온 자리로
  function up(e, w) { if (e.ph !== 0 || e.over || e.h[w]) return; e.h[w] = 1; e.lx = null; sendT = 0; if (w !== who) { e.help = true; Y.snd('clap'); } }
  function down(e, w) { if (e.h[w]) { delete e.h[w]; sendT = 0; } }
  function rule(e, dt) {
    if (e.ph === 1) { e.sp += dt; if (e.sp > 2.6) { e.ph = 0; e.ti = 0; e.sp = 0; e.lx = null; sendT = 0; } return; } // 철퍼덕 → 다시 척
    if (e.ph !== 0) return;
    const l = []; for (const w of ['jh', 'jy']) if (e.h[w]) { const b = body(w), d = b ? Math.hypot(b.x - e.x, b.z - e.z) : 99; if (!b || (w !== who && !online()) || d > WAITD) { e.gone[w] = (e.gone[w] || 0) + dt; if (e.gone[w] > 3) { e.gone[w] = 0; down(e, w); if (w === who && hold === e) letGo(); if (w !== who) G.toast('🗿 ' + name(w) + ' 대신 골렘이 들어 줄게요!'); } } else e.gone[w] = 0; if (b) l.push(b); }
    if (!l.length) { e.ti = Math.max(0, e.ti - dt); return; }
    let x, z, r;
    if (l.length === 2) { const [a, b] = l, d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 6.2) { e.far = 1; e.ti = Math.max(0, e.ti - dt * 0.5); e.lx = null; return; } e.far = 0; x = (a.x + b.x) / 2; z = (a.z + b.z) / 2; r = d > 0.6 ? Math.atan2(b.x - a.x, b.z - a.z) : e.tr; if (Math.abs(ang(r, e.tr)) > Math.PI / 2) r += Math.PI; }
    else { const a = l[0]; e.far = 0; x = a.x - Math.sin(a.yaw) * HALF; z = a.z - Math.cos(a.yaw) * HALF; r = a.yaw + Math.PI; }
    const px = e.tx, pz = e.tz, k = Math.min(1, dt * 7); e.tx += (x - e.tx) * k; e.tz += (z - e.tz) * k; e.tr += ang(r, e.tr) * k;
    const gy = W.topSolid(Math.floor(e.tx), Math.floor(e.tz)) + 1, by = Math.max(...l.map(b => b.y)); e.ty += ((Math.abs(gy - by) < 2.1 ? Math.max(gy, Math.min(...l.map(b => b.y))) : by) - e.ty) * Math.min(1, dt * 6);
    // 기우뚱: 케이크가 움직인 빠르기 하나로만 (누구 때문인지는 안 따져요)
    const v = dt > 0 ? Math.hypot(e.tx - px, e.tz - pz) / dt : 0; e.v = (e.v || 0) + (v - (e.v || 0)) * Math.min(1, dt * 5); if (e.born0 === undefined) e.born0 = 0; e.born0 += dt;
    e.ti = Math.max(0, e.ti + dt * (e.v > SAFE ? Math.min(0.42, (e.v - SAFE) * 0.24) : -0.55)); if (e.up && time - e.up < 0.8) e.ti = Math.max(0, e.ti - dt);
    if (e.ti >= 1) { splat(e); sendT = 0; return; }
    if (Math.hypot(e.tx - e.to[0], e.tz - e.to[2]) < ARR) { arrive(e); sendT = 0; }
  }
  function splat(e) { // 두 화면 모두
    e.ph = 1; e.sp = 0; e.ti = 1; Y.snd('splat'); Y.snd('boing'); for (let i = 0; i < 6; i++) G.FX.pop(e.x + Math.cos(i) * 0.8, e.y + 0.8 + i * 0.3, e.z + Math.sin(i) * 0.8, i % 2 ? CR : 0xff9ec4, 14, 4); if (hold === e || Math.hypot(P.x - e.x, P.z - e.z) < 5) { cream = 2.4; creamUi(); G.toastOnce('cksplat', '🎂 철퍼덕! 크림 범벅~ 히히! 괜찮아요, 여기서 다시 척!', 1); }
  }
  function arrive(e) { e.ph = 2; e.ti = 0; e.h = {}; if (hold === e) letGo(); Y.snd('hill', true); e.tx = e.to[0]; e.tz = e.to[2]; e.ty = e.to[1] + 0.72; G.FX.pop(e.to[0], e.to[1] + 4, e.to[2], 0xffe14d, 26, 3.4); if (Math.hypot(P.x - e.to[0], P.z - e.to[2]) < 30) G.toast('🎂 도착! 이제 [🌬 후~]로 촛불을 꺼요. 생일 축하합니다~'); }
  function puff(e) { if (e.ph !== 2) return; e.b++; sendT = 0; if (e.b >= CANDLE) win(e); }
  function win(e) { if (e.ph === 3) return; e.ph = 3; e.over = 0.001; e.win = 1; e.b = CANDLE; setTimeout(() => { Y.snd('yay'); G.FX.fireworks(e.to[0], e.to[1] + 6, e.to[2], e.help ? 8 : 5); }, 400); }
  function pay(e, help) {
    if (paid[e.id]) return; paid[e.id] = 1; C().coins += COIN; G.ui.updateHud && G.ui.updateHud(); G.queueSave && G.queueSave();
    G.toast('🎉 "고마워요! 최고의 생일이에요!" ' + (help ? Y.josa(name(other()), '이랑', '랑') + ' 함께 날랐어요. 둘 다 ' : '') + '코인 +' + COIN); setTimeout(() => Y.snd('munch'), 1500);
  }

  // ---------- 신호 ----------
  G.Net.on('cake/', 'cake/+', d => {
    if (mode !== 'kingdom' || !d || d.from !== other() || !(d.q > lastQ)) return; lastQ = d.q;
    if (d.k !== 'st') { const e = ev[who]; if (!e || e.id !== d.id || e.over) return; if (d.k === 'up') up(e, d.from); else if (d.k === 'down') down(e, d.from); else if (d.k === 'blow') { e.help = true; puff(e); if (e.b <= CANDLE) Y.snd('hiss'); } return; }
    const c = (d.c || []).map(Number), path = (Array.isArray(d.w) ? d.w : []).slice(0, 24).map(a => (a || []).map(Number)); if (c.length !== 4 || !c.every(Number.isFinite) || path.length < 2 || !path.every(a => a.length === 3 && a.every(Number.isFinite))) return;
    let e = ev[d.from];
    if (!e || e.id !== d.id) { if (d.o) return; drop(d.from); e = ev[d.from] = fresh(String(d.id).slice(0, 12), c[0], c[1], c[2], path[path.length - 1], path, d.s ? 1 : 0); e.r = c[3]; model(e); mine = false; G.toast('🎂 ' + name(d.from) + ' 마을에서 생일 케이크를 나르고 있어요! 같이 들어 줄까요? [메뉴] → ' + name(d.from) + ' 마을 가기'); }
    e.last = time; e.tx = c[0]; e.ty = c[1]; e.tz = c[2]; e.tr = c[3]; e.ti = Math.max(0, Math.min(1, +d.t || 0)); e.far = d.f ? 1 : 0; e.help = !!d.p; const h = d.h | 0, was = e.h; e.h = {}; if (h & 1) e.h.jh = 1; if (h & 2) e.h.jy = 1;
    if (hold === e && !e.h[who] && time - e.ask > 1.5 && !e.over) { letGo(); } if (hold !== e && e.h[who] && !was[who]) { }
    const ph = d.g | 0; if (ph !== e.ph) { if (ph === 1) splat(e); else if (ph === 2) { const b = e.b; arrive(e); e.b = b; } else if (ph === 3) { win(e); if (mine) pay(e, true); } else e.ph = ph; }
    const b = Math.max(0, Math.min(CANDLE, d.b | 0)); if (b > e.b) e.b = b; if (d.o && !e.over) e.over = 0.001;
  });

  // ---------- 내 화면: 들기 · 내려놓기 · 후~ ----------
  const near = () => { let b = null, bd = 1e9; for (const w in ev) { const e = ev[w]; if (e.over) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = { e, d, w }; } } return b; };
  const free = () => !P.zipRide && !P.pig && !P.fly;
  function letGo(tell) { const e = hold; hold = null; P.slow = 1; inView = false; document.body.classList.remove('caking'); if (e && tell) { const w = Object.keys(ev).find(k => ev[k] === e); if (w === who) down(e, who); else pub({ k: 'down', id: e.id }); } }
  function act() {
    const q = near(); if (!q || !free()) return; const e = q.e;
    if (e.ph === 2) { if (Math.hypot(P.x - e.to[0], P.z - e.to[2]) > 6.5 || blowT > 0) return; blowT = 0.45; mine = true; Y.snd('whoosh'); Y.snd('hiss'); for (let i = 0; i < 3; i++) G.FX.pop(e.x + (P.x - e.x) * 0.3 * i / 3, e.y + 3, e.z + (P.z - e.z) * 0.3 * i / 3, 0xffffff, 6, 2); if (q.w === who) puff(e); else pub({ k: 'blow', id: e.id }); return; }
    if (hold || e.ph !== 0 || q.d > GRAB) return;
    hold = e; mine = true; e.ask = time; Y.snd('heave'); document.body.classList.add('caking'); lp = null;
    // 케이크 끝자리에 서서 케이크를 봐요: 혼자면 가던 쪽 뒤편, 형제가 들고 있으면 그 맞은편
    const o = e.h[other()] ? body(other()) : null; let a = o ? Math.atan2(e.x - o.x, e.z - o.z) : Math.atan2(P.x - e.x, P.z - e.z); if (!o) { const n = nextPt(e), to = Math.atan2(e.x - n[0], e.z - n[2]); a = to; }
    for (const s of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const x = e.x + Math.sin(a + s) * HALF, z = e.z + Math.cos(a + s) * HALF, y = W.topSolid(Math.floor(x), Math.floor(z)) + 1; if (Math.abs(y - e.y) < 1.6 && !P.hit(x, y + 0.02, z, 1.7)) { P.x = x; P.z = z; P.y = y + 0.02; P.vy = 0; P.yaw = Math.atan2(x - e.x, z - e.z); P.pitch = 0; break; } }
    if (q.w === who) up(e, who); else pub({ k: 'up', id: e.id });
    G.toastOnce('ckhelp', o ? '🤝 영차! 둘이 같이 들었어요. 나란히 살금살금~' : '🎂 영차! 골렘이 반대쪽을 들어 줘요. 하얀 발자국을 따라 살살 걸어요', 4);
  }
  Ck.act = act;
  function nextPt(e) { // 발자국 길에서 다음에 갈 곳
    const d = e.dots; if (!d || !d.length) return e.to; let b = 0, bd = 1e9; d.forEach((p, i) => { const l = Math.hypot(p[0] - e.x, p[1] - e.z); if (l <= bd + 0.01) { bd = l; b = i; } }); const n = d[Math.min(d.length - 1, b + 3)]; return b + 3 >= d.length ? e.to : [n[0], 0, n[1]];
  }
  function carry(dt) {
    const e = hold; if (!e) return; if (!free() || P.hp <= 0 || e.over || (G.ui && G.ui.isCity())) { letGo(true); return; }
    P.slow = e.ph === 1 || e.ph !== 0 ? 0.001 : SLOW; const w = Object.keys(ev).find(k => ev[k] === e); if (w !== who && !e.h[who]) { askT -= dt; if (askT <= 0) { askT = 0.6; if (time - e.ask < 1.4) pub({ k: 'up', id: e.id }); } }
    const d = Math.hypot(P.x - e.x, P.z - e.z); if (d > WAITD + 1 && time - e.ask > 1) { letGo(true); G.toast('🎂 케이크는 여기서 기다려요. 다시 와서 들어요'); }
    if (e.ti > 0.55 && e.ph === 0) G.toastOnce('ckslow', '🎂 기우뚱~ 천천히! 잠깐 멈추면 똑바로 서요', 7);
  }

  // ---------- 그리기 ----------
  function creamUi() { const c = $('cakeCream'); if (!c) return; c.hidden = cream <= 0; c.style.opacity = Math.min(1, cream / 0.8); }
  function draw(dt) {
    for (const w in ev) {
      const e = ev[w], far = Math.hypot(e.x - P.x, e.z - P.z) > 120; for (const o of [e.g, e.gol.g, e.pt, e.foot]) o.visible = !far; e.born += dt; const k = Math.min(1, dt * (w === who ? 14 : 7)); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.z += (e.tz - e.z) * k; e.r += ang(e.tr, e.r) * k; if (far) continue;
      const n = (e.h.jh ? 1 : 0) + (e.h.jy ? 1 : 0), lift = e.ph === 0 && n ? 0.62 : e.ph === 1 ? 0.0 : 0; e.li = (e.li || 0) + (lift - (e.li || 0)) * Math.min(1, dt * 8);
      const gr = e.ph >= 2 ? 1 : Math.min(1, e.born / 0.5); e.g.position.set(e.x, e.y + e.li, e.z); e.g.rotation.y = e.r; e.g.scale.setScalar(Math.max(0.01, gr)); e.tray.visible = true;
      const s = e.ph === 1 ? e.sp : 0; if (e.ph === 1 && w !== who) e.sp += dt; const ti = e.ph === 0 ? e.ti : 0, wa = Math.sin(time * (4 + ti * 3)) * (0.015 + ti * ti * 0.2), la = ti * ti * 0.1; const eat = e.ph === 3 ? Math.max(0, e.over - 1.5) : 0;
      let off = 0; e.tier.forEach((m, i) => { // 위층일수록 더 기우뚱
        const y = m.userData.y; if (e.ph === 1) { const q = Math.min(1, s / 0.35), b = s > 1.9 ? Math.min(1, (s - 1.9) / 0.6) : 0, f = q * (1 - b), a = i * 2.2; m.position.set(Math.cos(a) * f * (0.4 + i * 0.28), y * (1 - f) + f * (0.14 + i * 0.12) + Math.sin(b * Math.PI) * 1.2, Math.sin(a) * f * (0.4 + i * 0.28)); m.rotation.set(f * 0.5 * Math.cos(a), f * a, f * 0.5 * Math.sin(a)); m.scale.set(1 + f * 0.25, 1 - f * 0.45, 1 + f * 0.25); }
        else { off += (wa + la) * (0.2 + i * 0.14); const gone = Math.max(0, Math.min(1, eat * 0.8 - (4 - i) * 0.5)); m.position.set(off, y, off * 0.3); m.rotation.set(0, 0, -(wa + la) * (0.4 + i * 0.2)); m.scale.setScalar(Math.max(0.01, 1 - gone)); }
      });
      e.fire.forEach((f, i) => { f.visible = i >= e.b && e.ph !== 1 && e.ph !== 3; f.scale.set(1 + Math.sin(time * 17 + i) * 0.15, 1.7 + Math.sin(time * 13 + i * 2) * 0.35, 1); });
      // 골렘: 한 명일 때 반대쪽을 들어 줘요 · 아니면 옆에서 손 흔들기
      const q = e.gol, car = e.ph === 0 && n === 1, pt = e.ph >= 2; let gx, gz, gr2;
      if (car) { gx = e.x + Math.sin(e.r) * (HALF + 0.25) * sideOf(e); gz = e.z + Math.cos(e.r) * (HALF + 0.25) * sideOf(e); gr2 = Math.atan2(e.x - gx, e.z - gz); }
      else if (pt) { const a = e.pa === undefined ? 0 : e.pa; gx = e.to[0] - Math.cos(a) * 3.4; gz = e.to[2] + Math.sin(a) * 3.4; gr2 = a + 0.35; } else { gx = e.x + Math.cos(e.r) * 2.9; gz = e.z - Math.sin(e.r) * 2.9; gr2 = Math.atan2(P.x - gx, P.z - gz); }
      const mv = Math.hypot(gx - e.gx, gz - e.gz); e.gx += (gx - e.gx) * Math.min(1, dt * 7); e.gz += (gz - e.gz) * Math.min(1, dt * 7); const gy = W.topSolid(Math.floor(e.gx), Math.floor(e.gz)) + 1; e.gy = e.gy === undefined ? gy : e.gy + ((Math.abs(gy - e.y) < 2.5 ? gy : e.y) - e.gy) * Math.min(1, dt * 8);
      q.g.position.set(e.gx, e.gy + (e.win ? Math.abs(Math.sin(time * 7)) * 0.4 : 0), e.gz); q.g.rotation.y += ang(gr2, q.g.rotation.y) * Math.min(1, dt * 8); const step = Math.sin(time * 9) * Math.min(1, mv * 3) * 0.5; q.lL.rotation.x = step; q.lR.rotation.x = -step;
      q.aL.rotation.x = car ? -1.25 : e.win ? -2.8 + Math.sin(time * 12) * 0.3 : -0.2; q.aR.rotation.x = car ? -1.25 : e.win ? -2.8 - Math.sin(time * 12) * 0.3 : n || e.ph ? -0.2 : -2.6 + Math.sin(time * 6) * 0.4; q.body.rotation.z = e.ph === 1 ? Math.sin(time * 16) * 0.08 : 0;
      // 발자국: 앞으로 갈 곳만 차례로 반짝
      let a = 0, bd = 1e9; e.dots.forEach((p, i) => { const l = Math.hypot(p[0] - e.x, p[1] - e.z); if (l <= bd) { bd = l; a = i; } }); let c = 0; if (e.ph < 2) e.dots.forEach((p, i) => { if (i <= a) return; if (p[3] === undefined) p[3] = W.topSolid(Math.floor(p[0]), Math.floor(p[1])) + 1.06; const b = Math.max(0, Math.sin(time * 4 - i * 0.7)), sd = i % 2 ? 0.28 : -0.28; o3.position.set(p[0] + Math.cos(p[2]) * sd, p[3] + b * 0.1, p[1] - Math.sin(p[2]) * sd); o3.rotation.set(0, p[2], 0); o3.scale.setScalar(1 + b * 0.35); o3.updateMatrix(); e.foot.setMatrixAt(c, o3.matrix); e.foot.setColorAt(c++, col.setHex(b > 0.5 ? 0xffe14d : 0xffffff)); }); e.foot.count = c; e.foot.instanceMatrix.needsUpdate = true; if (e.foot.instanceColor) e.foot.instanceColor.needsUpdate = true;
      const en = e.over > 8 || (e.over && !e.win) ? Math.max(0.01, 1 - (e.over - (e.win ? 8 : 0)) / 1.3) : 1; if (en < 1) { e.pt.scale.setScalar(en); e.g.scale.setScalar(en); q.g.scale.setScalar(0.9 * en); }
      e.kid.g.position.y = Math.abs(Math.sin(time * (pt ? 8 : 3))) * (pt ? 0.45 : 0.1); { const a = e.pa; if (a !== undefined && pt) e.kid.g.position.set(Math.cos(a) * 2.5 + Math.sin(a) * 0.8, e.kid.g.position.y, -Math.sin(a) * 2.5 + Math.cos(a) * 0.8); e.kid.g.rotation.y = a !== undefined && pt ? a : Math.atan2(P.x - e.to[0], P.z - e.to[2]); } e.kid.mat.userData.sw.value = Math.sin(time * 8) * 0.6; e.bal.forEach((s, i) => { s.rotation.z = Math.sin(time * 1.4 + i) * 0.07; }); e.sign.visible = e.ph < 2;
    }
  }
  const holder = e => ['jh', 'jy'].find(w => e.h[w]);
  function sideOf(e) { const b = body(holder(e)); if (!b) return 1; const d = (b.x - e.x) * Math.sin(e.r) + (b.z - e.z) * Math.cos(e.r); return d > 0 ? -1 : 1; } // 든 사람 반대쪽
  function ui(city) {
    const h = $('cakeHud'), b = $('cakeGo'), x = $('cakeX'), m = $('cakeBar'); if (!h) return; const q = near(), on = !!q && !city && q.d < 130; h.hidden = !on; if (!on) { m.hidden = true; document.body.classList.remove('cakenear'); return; }
    const e = q.e, hd = hold === e, atP = e.ph === 2 && Math.hypot(P.x - e.to[0], P.z - e.to[2]) < 6.5 && free(), can = !hd && e.ph === 0 && q.d < GRAB && free(); let t = '🎂 ';
    const n = nextPt(e), left = Math.round(Math.hypot(e.x - e.to[0], e.z - e.to[2])), warn = hd && e.ti > 0.5;
    if (e.ph === 2) t += '촛불 ' + (CANDLE - e.b) + '개' + (atP ? ' · 후~ 불어요!' : ' · ' + Y.arrow(e.to[0], e.to[2])); else if (e.ph === 1) t += '철퍼덕! 다시 쌓는 중~'; else if (hd) t += e.far ? '너무 멀어요! 가까이 와요' : warn ? '천천히~ 잠깐 멈춰요!' : '살금살금 ' + Y.arrow(n[0], n[2]) + ' · 생일 자리까지 ' + left + '칸'; else t += '왕케이크 · ' + (can ? (e.h[other()] ? '같이 들어요!' : '영차 들어요!') : Y.arrow(e.x, e.z) + ' ' + Math.round(q.d) + '칸');
    if (h.firstChild.textContent !== t) h.firstChild.textContent = t; h.classList.toggle('warn', warn); $('cakeTi').hidden = !hd || e.ph !== 0; $('cakeTi').firstChild.style.width = Math.round(e.ti * 100) + '%';
    m.hidden = !(hd || atP || can); b.hidden = !(atP || can); x.hidden = !hd; const bt = atP ? '🌬 후~' : e.h[other()] ? '🤝 같이 들기' : '🎂 영차 들기'; if (b.textContent !== bt) b.textContent = bt; document.body.classList.toggle('cakenear', !m.hidden);
  }
  for (const [id, f] of [['cakeGo', act], ['cakeX', () => letGo(true)]]) if ($(id)) { $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); $(id).addEventListener('click', e => e.stopPropagation()); }
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat && $('cakeBar') && !$('cakeBar').hidden && !(e.target && e.target.tagName === 'INPUT')) { if (!$('cakeGo').hidden) act(); else letGo(true); } });

  // 드는 동안은 뒤에서 살짝 내려다보는 화면 (케이크가 앞을 가리니까)
  Ck.viewing = () => inView;
  // 머리 위에서 카메라 자리까지 쭉 가 보고, 나뭇잎·벽에 닿으면 그 앞에서 멈춰요
  function clear(x0, y0, z0, x1, y1, z1) { const n = 24; let k = 0; for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t; if (W.solid(Math.floor(x), Math.floor(y), Math.floor(z)) || W.solid(Math.floor(x + 0.25), Math.floor(y), Math.floor(z + 0.25)) || W.solid(Math.floor(x - 0.25), Math.floor(y), Math.floor(z - 0.25))) break; k = t; } return k; }
  let zoom = 1;
  const partying = () => { if (!mine || P.zipRide || P.fly || P.pig) return null; for (const w in ev) { const e = ev[w]; if ((e.ph === 2 || (e.ph === 3 && e.over < 7)) && Math.hypot(P.x - e.to[0], P.z - e.to[2]) < 7.5) return e; } return null; };
  Ck.cam = function (cam) {
    const pe = hold ? null : partying(); inView = !!(hold || pe) && !(G.ui && G.ui.isCity()); if (!inView) { zoom = 1; return false; } const t = cam.aspect < 1 ? 1.3 : 1; cam.up.set(0, 1, 0);
    if (pe) { // 생일 잔치: 트인 쪽에서 상을 바라봐요
      const [X, Yy, Z] = pe.to; if (pe.pa === undefined) { const a0 = Math.atan2(P.x - X, P.z - Z) + 0.6; let b = -1; for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.393, q = clear(X, Yy + 3.4, Z, X + Math.sin(a) * 7.6 * t, Yy + 5.6, Z + Math.cos(a) * 7.6 * t); if (q > b + 0.05) { b = q; pe.pa = a; pe.pq = q; } } }
      const D = Math.max(3.6, 7.6 * t * pe.pq - 0.3); cam.position.set(X + Math.sin(pe.pa) * D, Yy + 3.6 + 2 * pe.pq, Z + Math.cos(pe.pa) * D); cam.lookAt(X, Yy + 2, Z); return true;
    }
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw), dx = s * 4.7 * t + c * 2.1, dz = c * 4.7 * t - s * 2.1, H = 4.6 * t, up = f => H + (1 - f) * 1.6; let k = 1; for (; k > 0.15; k -= 0.12) if (clear(P.x, P.y + 1.75, P.z, P.x + dx * k, P.y + up(k), P.z + dz * k) > 0.99) break; // 좁은 숲길에선 더 위에서
    k = Math.max(0.1, k); zoom += (k - zoom) * (k < zoom ? 0.5 : 0.06); cam.position.set(P.x + dx * zoom, P.y + up(zoom), P.z + dz * zoom); cam.lookAt(P.x - s * 3.2, P.y + 1.2, P.z - c * 3.2); return true;
  };
  Y.views.push(Ck);

  // ================= 시작 · 매 프레임 =================
  Ck.init = function (w, m) { if (hold) letGo(); for (const k in ev) drop(k); who = w; mode = m; at0Day = -1; lastQ = 0; mine = false; cream = 0; creamUi(); document.body.classList.remove('caking', 'cakenear'); for (const id of ['cakeHud', 'cakeBar']) { const el = $(id); if (el) el.hidden = true; } };
  Ck.update = function (dt, o) {
    if (mode !== 'kingdom') return; time += dt; blowT = Math.max(0, blowT - dt); if (cream > 0) { cream -= dt; creamUi(); } const c = C(), night = G.isNight();
    if (at0Day !== c.day) { at0Day = c.day; at0 = 20 + Math.random() * 25; }
    if (dt > 0 && !ev[who] && Y.today(c.day) === 'cake' && !night && c.t > at0 && c.t < 165 && !o.cityView && store.get('jc-cake-' + who) !== String(c.day) && Math.hypot(P.x - G.home.x, P.z - G.home.z) < 70) { if (!begin()) at0 = c.t + 10; }
    if (!Object.keys(ev).length) { if ($('cakeHud') && !$('cakeHud').hidden) ui(true); return; }
    carry(dt); const e = ev[who];
    if (e) {
      if (dt > 0 && !e.over) rule(e, dt);
      if (e.win) pay(e, !!e.help);
      if (!e.over && night) { e.over = 0.001; sendT = 0; G.toast('🎂 밤이 돼서 빵집 아저씨가 케이크를 배달해 줬어요. 다음 생일에 또 도와줘요!'); }
      sendT -= dt; if (sendT <= 0) { sendT = 0.22; if (online()) pub({ k: 'st', id: e.id, c: [+e.tx.toFixed(2), +e.ty.toFixed(2), +e.tz.toFixed(2), +e.tr.toFixed(2)], w: e.path, s: e.house, t: +e.ti.toFixed(2), f: e.far ? 1 : 0, h: (e.h.jh ? 1 : 0) | (e.h.jy ? 2 : 0), p: e.help ? 1 : 0, g: e.ph, b: e.b, o: e.over ? 1 : 0 }); }
    }
    for (const w in ev) { const v = ev[w]; if (v.over) { v.over += dt; if (v.over > (v.win ? 9.4 : 1.4)) drop(w); } else if (w !== who && time - v.last > 5) drop(w); }
    draw(dt); ui(!!o.cityView);
  };
  Ck._dbg = () => ({ ev, hold, mine }); Ck._begin = begin; Ck._drop = () => letGo(true);
})(window.G);
