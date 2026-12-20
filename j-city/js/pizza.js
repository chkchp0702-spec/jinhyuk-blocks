// J-City — 새 놀이 12/20: 🍕 운동장만 한 왕피자 (J12/20-4) · 창조
// [도장] → 🍕 왕피자 → 시작 블록을 바라보고 [🍕 왕피자] → 둘레 토핑 통(🍄 버섯 · 🧀 치즈 · 🌶 고추)을 밟으면 5개가 손에 쏙!
//   피자 위를 뛰어다니며 [톡!] 놓아요. 위에 남은 수가 그림으로 떠요. 더 놓아도 틀린 게 아니에요("더 맛있겠다!")
//   주문이 다 되면 골렘에게 가서 [🔔 골렘아, 먹어!] → 치즈가 쭈욱~ 한입에 냠! 제일 많이 넣은 토핑마다 웃긴 반응이 달라요
// 함께하기(yard.js 틀): 각자 놓은 토핑 목록을 보내고 내 쪽에도 쌓아 둬요(형제가 나가도 그대로). 누가 몇 개 놓았는지는 안 보여 줘요. 토핑은 블록이 아니라 그림이에요(저장 안 꼬여요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const CF = 8, RAD = 5.3, HAND = 5, MAX = 40, GOL = [16.6, 0];
  const K = [{ e: '🍄', n: '버섯', at: [6, 8.6], c: 0xe8584f }, { e: '🧀', n: '치즈', at: [6, -8.6], c: 0xffd23f }, { e: '🌶', n: '고추', at: [14.6, 6.6], c: 0xe23b2e }];
  let mine = [], their = [], hand = { k: -1, n: 0 }, eat = 0, ate = -1, told = false, fly = [], padOn = -1, time = 0, shown = 0;
  const order = id => { const a = 3 + (Y.rnd(id, 1) * 3 | 0), b = 2 + (Y.rnd(id, 2) * 3 | 0); return [a, b, Math.max(2, 10 - a - b)]; };
  const count = () => { const c = [0, 0, 0]; for (const t of mine) c[t[0]]++; for (const t of their) c[t[0]]++; return c; };
  const left = id => { const o = order(id), c = count(); return o.map((v, i) => Math.max(0, v - c[i])); };
  const ready = id => left(id).every(v => !v);
  const spot = ss => { const a = M.rel(ss.y, P.x, P.z), [fx, fz] = Y.DIRS[ss.y.d], lx = -Math.sin(P.yaw), lz = -Math.cos(P.yaw); let f = a.f + (lx * fx + lz * fz) * 1.5 - CF, r = a.r + (-lx * fz + lz * fx) * 1.5; const d = Math.hypot(f, r); if (d > RAD - 0.4) { f *= (RAD - 0.4) / d; r *= (RAD - 0.4) / d; } return [f, r]; };
  const onPizza = p => Math.hypot(p.f - CF, p.r) < RAD + 0.5;
  const nearGol = p => Math.hypot(p.f - GOL[0] + 1, p.r - GOL[1]) < 4;
  function clean(l) { return Array.isArray(l) ? l.slice(0, MAX).map(a => (Array.isArray(a) ? a.map(Number) : [])).filter(a => a.length === 3 && a.every(Number.isFinite) && a[0] >= 0 && a[0] < 3 && Math.hypot(a[1], a[2]) < RAD * 10 + 5).map(a => [a[0] | 0, a[1], a[2]]) : []; }
  function put(ss) {
    if (hand.n <= 0 || mine.length >= MAX) { if (mine.length >= MAX) G.toastOnce('pizfull', '🍕 토핑이 산더미! 이제 골렘을 불러요', 3); return; }
    const was = ready(ss.id), l0 = left(ss.id)[hand.k], [f, r] = spot(ss), t = [hand.k, Math.round(f * 10), Math.round(r * 10)]; mine.push(t); fly.push({ t, k: 0, me: 1 }); hand.n--; Y.snd('pop'); M.send();
    if (!was && ready(ss.id)) { Y.snd('quiz', true); G.toast('🍕 주문 끝! 골렘에게 가서 알려 줘요. 더 놓고 싶으면 더 놓아도 돼요!'); }
    else if (!l0) G.toastOnce('pizmore', '😋 ' + K[t[0]].n + ' 더~! 더 맛있겠다!', 2);
    if (!hand.n) G.toastOnce('pizempty', '🖐 다 놓았어요! 토핑 통을 또 밟으면 5개가 쏙', 6);
  }
  function serve(ss) { if (eat || !ready(ss.id)) return; eat = 0.001; Y.snd('bell'); M.send(); }
  // 가장 많이 '더' 넣은 토핑 (더 넣은 게 없으면 가장 많은 것)
  function star(ss) { const c = count(), o = order(ss.id), e = c.map((v, i) => v - o[i]), m = Math.max(...e); return m > 0 ? e.indexOf(m) : c.indexOf(Math.max(...c)); }
  const M = G.Pizza = Y.make({
    pre: 'piz', base: B.PIZ, f0: 0, r0: 4, icon: '🍕', title: '왕피자를 만들어요', play: '왕피자', slot: { jh: [4, -1], jy: [4, 1] },
    tip: '토핑 통을 밟고, 피자 위에 톡톡 놓아요!',
    extras: () => ({ t: mine, e: eat ? 1 : 0 }),
    begin() { mine = []; their = []; hand = { k: -1, n: 0 }; eat = 0; ate = -1; told = false; fly = []; padOn = -1; shown = 0; },
    end() { hand = { k: -1, n: 0 }; },
    step(dt, ss) {
      if (M.duo()) { const l = clean(ss.pd.t); for (let i = their.length; i < l.length; i++) { their.push(l[i]); fly.push({ t: l[i], k: 0 }); Y.snd('pop'); } if (ss.pd.e && !eat) { eat = 0.001; Y.snd('bell'); } }
      const p = M.rel(ss.y, P.x, P.z), c = M.at(ss.y, CF, 0);
      if (!eat) {
        if (Math.hypot(p.f - CF, p.r) > 13) { const d = Math.hypot(p.f - CF, p.r), q = M.at(ss.y, CF + (p.f - CF) * 13 / d, p.r * 13 / d); if (!P.hit(q.x, P.y, q.z)) { P.x = q.x; P.z = q.z; } } // 너무 멀리는 안 가게
        let on = -1; K.forEach((k, i) => { if (Math.hypot(p.f - k.at[0], p.r - k.at[1]) < 1.7 && P.y < ss.y.y + 1.5) on = i; });
        if (on >= 0 && (on !== padOn || hand.k !== on) && !(hand.k === on && hand.n === HAND)) { hand = { k: on, n: HAND }; Y.snd('gem'); G.FX.pop(P.x, P.y + 1, P.z, K[on].c, 14, 2.4); G.toast(K[on].e + ' ' + K[on].n + ' 5개가 손에 쏙! 피자 위에서 [톡!]'); }
        padOn = on; return;
      }
      const was = eat; eat += dt; const at = t => was < t && eat >= t, g = M.at(ss.y, GOL[0], GOL[1]);
      if (at(0.3)) { G.toast('🔥 지글지글~ 왕피자 완성!'); Y.snd('cook'); } if (eat < 1.6 && Math.random() < dt * 14) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 5; G.FX.pop(c.x + Math.cos(a) * q, ss.y.y + 0.4, c.z + Math.sin(a) * q, 0xffe9a0, 2, 1.2); }
      if (at(1.8)) Y.snd('heave'); if (at(3.6)) { Y.snd('munch'); ate = star(ss); G.FX.pop(g.x, ss.y.y + 3, g.z, 0xffd23f, 26, 3); } if (at(4.2)) Y.snd('munch');
      if (at(5)) { const x = ate; G.toast(x === 2 ? '🌶 골렘: "앗 매워!! 푸우우~" 코에서 김이 나요!' : x === 0 ? '🍄 골렘: "버섯 맛있다!" 머리에 버섯이 뿅!' : '🧀 골렘: "치즈가 쭈우우욱~ 안 끊어져!"'); Y.snd(x === 2 ? 'hiss' : x === 0 ? 'magic' : 'boing'); }
      if (eat > 5 && eat < 8 && ate === 2) { if (Math.random() < dt * 20) { const [fx, fz] = Y.DIRS[ss.y.d]; for (const s of [-1, 1]) G.FX.pop(g.x - fx * 0.9 - fz * s * 0.8, ss.y.y + 3.1, g.z - fz * 0.9 + fx * s * 0.8, 0xffffff, 3, 2.4); } }
      if (at(8.2)) { Y.snd('yay'); G.FX.fireworks(c.x, ss.y.y + 4, c.z, M.duo() ? 8 : 5); G.toast(M.duo() ? '🎉 둘이 만든 왕피자, 골렘이 싹싹 먹었어요! "고마워!"' : '🎉 왕피자를 싹싹! 골렘: "세상에서 제일 맛있어!"'); M.finish(); }
    },
    hud(ss) {
      if (ss.end) return { big: '🎉 잘 먹었습니다!', cls: 'go', small: '' };
      if (eat) return { big: eat < 1.8 ? '지글지글~ 🔥' : eat < 3.6 ? '치즈가 쭈욱~ 🧀' : eat < 5 ? '냠냠냠! 😋' : ['버섯 모자 뿅! 🍄', '쭈우우욱~ 🧀', '앗 매워! 🔥'][ate] || '', cls: 'go', small: '' };
      const l = left(ss.id), p = M.rel(ss.y, P.x, P.z), ok = ready(ss.id), gp = M.at(ss.y, GOL[0], GOL[1]);
      const big = ok ? '🍕 주문 끝!' : K.map((k, i) => k.e + (l[i] ? l[i] : '✔')).join('  '), btn = ok && nearGol(p) ? '🔔 골렘아, 먹어!' : hand.n && onPizza(p) ? K[hand.k].e + ' 톡! (' + hand.n + ')' : '';
      let sm; if (ok && !nearGol(p)) sm = '골렘에게 가요 ' + Y.arrow(gp.x, gp.z); else if (!hand.n) { let i = l.indexOf(Math.max(...l)); const q = M.at(ss.y, K[i].at[0], K[i].at[1]); sm = K[i].e + ' 통을 밟아요 ' + Y.arrow(q.x, q.z); } else sm = onPizza(p) ? '손에 ' + K[hand.k].e + ' ' + hand.n + '개' : '피자 위로 가요! 손에 ' + K[hand.k].e + ' ' + hand.n + '개';
      return { big, cls: '', small: sm, btn };
    },
    press(ss) { const p = M.rel(ss.y, P.x, P.z); if (eat || ss.end) return; if (ready(ss.id) && nearGol(p)) serve(ss); else if (hand.n && onPizza(p)) put(ss); },
    draw
  });

  // ---------- 모형 ----------
  let g = null, ims = [], bins = [], gol = null, slice = null, strings = [], hat = null, mark = null, golM = null, signs = []; const o3 = new THREE.Object3D();
  function topGeo(k) {
    if (k === 0) return Y.merge([[0.3, 0.2, 0.3, 0xfff3dc, 0, 0.1, 0], [0.84, 0.2, 0.84, 0xe8584f, 0, 0.27, 0], [0.6, 0.18, 0.6, 0xe8584f, 0, 0.42, 0], [0.2, 0.05, 0.2, 0xffffff, 0.05, 0.52, 0.05], [0.18, 0.05, 0.18, 0xffffff, -0.32, 0.37, 0.28], [0.16, 0.05, 0.16, 0xffffff, 0.33, 0.37, -0.27], [0.05, 0.12, 0.16, 0xffffff, 0.42, 0.27, 0.2], [0.16, 0.12, 0.05, 0xffffff, -0.1, 0.27, 0.42]]);
    if (k === 1) return Y.merge([[0.8, 0.3, 0.62, 0xffdc55, 0, 0.16, 0], [0.5, 0.3, 0.3, 0xffdc55, -0.05, 0.16, 0.42], [0.82, 0.05, 0.64, 0xffef9a, 0, 0.32, 0], [0.18, 0.04, 0.18, 0xe0a92a, 0.2, 0.345, 0.1], [0.13, 0.04, 0.13, 0xe0a92a, -0.2, 0.345, -0.14], [0.04, 0.14, 0.14, 0xe0a92a, 0.4, 0.15, -0.05], [0.14, 0.12, 0.04, 0xe0a92a, -0.1, 0.16, 0.57]]);
    return Y.merge([[0.26, 0.24, 0.5, 0xe23b2e, 0, 0.13, 0.12], [0.24, 0.22, 0.34, 0xe23b2e, 0.1, 0.13, -0.24], [0.16, 0.16, 0.24, 0xc92a20, 0.24, 0.12, -0.46], [0.08, 0.08, 0.12, 0xc92a20, 0.32, 0.12, -0.6], [0.3, 0.26, 0.12, 0x46b84a, 0, 0.14, 0.42], [0.09, 0.1, 0.24, 0x3a9a3e, -0.04, 0.2, 0.56], [0.06, 0.04, 0.4, 0xff8a7a, -0.06, 0.26, 0.08]]);
  }
  function model() {
    g = new THREE.Group(); G.scene.add(g);
    for (let k = 0; k < 3; k++) {
      const q = topGeo(k), m = new THREE.InstancedMesh(q, Y.VC, MAX * 2); m.count = 0; m.frustumCulled = false; G.scene.add(m); ims.push(m);
      const b = new THREE.Group(), c = K[k].c; b.add(new THREE.Mesh(Y.merge([[2.3, 0.9, 0.16, 0xb9793f, 0, 0.45, 0.62], [2.3, 0.9, 0.16, 0xb9793f, 0, 0.45, -0.62], [0.16, 0.9, 1.1, 0xa3662e, 1.07, 0.45, 0], [0.16, 0.9, 1.1, 0xa3662e, -1.07, 0.45, 0], [2.4, 0.14, 1.5, c, 0, 0.92, 0], [2.0, 0.1, 1.1, 0x7a4a22, 0, 0.95, 0]]), Y.VC));
      for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(q, Y.VC); t.position.set(-0.7 + (i % 4) * 0.46, 0.95 + (i > 3 ? 0.35 : 0), i > 3 ? 0 : (i % 2 ? 0.2 : -0.2)); t.rotation.set(0.2 * (i % 3 - 1), i * 1.3, 0.2); b.add(t); }
      const big = new THREE.Mesh(q, Y.VC); big.scale.setScalar(1.5); big.position.y = 2.5; b.add(big); b.userData.big = big; g.add(b); bins.push(b);
    }
    gol = G.Tug.golem({ ST: 0xf0cfa0, S2: 0xd9a96c, MO: 0xe8584f, EE: 0xfff3dc }); gol.g.scale.setScalar(1.35); golM = Y.VC.clone(); gol.g.traverse(m => { if (m.isMesh) m.material = golM; }); g.add(gol.g);
    gol.body.add(new THREE.Mesh(Y.merge([[1.12, 0.22, 0.95, 0xffffff, 0, 2.42, 0.04], [0.95, 0.5, 0.8, 0xffffff, 0, 2.75, 0.04], [1.15, 0.22, 1.0, 0xfafafa, 0, 3.02, 0.04], [0.62, 0.4, 0.06, 0xff6b5a, 0, 1.18, 0.5]]), Y.VC)); // 요리사 모자·목도리
    hat = new THREE.Mesh(topGeo(0), Y.VC); hat.position.set(0, 3.1, 0.04); hat.visible = false; gol.body.add(hat);
    // 커다란 한 조각 + 치즈 줄
    const L = []; for (let i = 0; i < 7; i++) { const w = 0.5 + i * 0.5; L.push([w, 0.22, 0.5, 0xffd86a, 0, 0, i * 0.5], [w * 0.98, 0.14, 0.5, 0xe8584f, 0, -0.13, i * 0.5]); } L.push([4.0, 0.5, 0.6, 0xd9964a, 0, 0.03, 3.6]); slice = new THREE.Group(); slice.add(new THREE.Mesh(Y.merge(L), Y.VC)); [[0, 0, 1.2], [1, 0.8, 2.4], [2, -0.8, 2.3], [0, 0.1, 3], [2, 0.5, 1.7], [1, -0.4, 1.7]].forEach(([k, x, z]) => { const t = new THREE.Mesh(topGeo(k), Y.VC); t.position.set(x, 0.1, z); t.rotation.y = x * 4; slice.add(t); }); g.add(slice);
    const cm = new THREE.MeshLambertMaterial({ color: 0xffe27a, emissive: 0x5a4210 }), cg = new THREE.BoxGeometry(1, 1, 1); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(cg, cm); g.add(m); strings.push(m); }
    mark = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); mark.rotation.x = -Math.PI / 2; G.scene.add(mark);
    ['매워!', '쭈욱~'].forEach(t => { const s = Y.tag(t, 2.6); s.visible = false; g.add(s); signs.push(s); });
  }
  function draw(dt, y, ss) {
    time += dt; if (!y) { if (g) { g.visible = false; mark.visible = false; ims.forEach(m => { m.count = 0; }); } return; }
    if (!g) model(); g.visible = true; const [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(fx, fz), on = ss && ss.in, A = on ? mine : [], T = on ? their : ss ? clean(ss.pd.t) : [], E = on ? eat : 0;
    K.forEach((k, i) => { const d = [k.at[0] - CF, k.at[1]], l = Math.hypot(d[0], d[1]), p = M.at(y, CF + d[0] * (l + 2.1) / l, d[1] * (l + 2.1) / l), b = bins[i]; b.position.set(p.x, y.y, p.z); b.rotation.y = Math.atan2(p.x - M.at(y, CF, 0).x, p.z - M.at(y, CF, 0).z); const need = on && !E ? left(ss.id)[i] : 0; b.userData.big.position.y = 2.4 + Math.abs(Math.sin(time * 2.6 + i)) * (need ? 0.6 : 0.15); b.userData.big.rotation.y = time * 1.4; });
    // 토핑: 날아와서 톡, 먹을 때는 사라져요
    for (const q of fly) q.k += dt / 0.3; while (fly.length && fly[0].k >= 1) fly.shift();
    const n = [0, 0, 0], gone = E > 3.6 ? Math.min(1, (E - 3.6) / 1.2) : 0; [A, T].forEach(l => l.forEach((t, i) => {
      const p = M.at(y, CF + t[1] / 10, t[2] / 10), q = fly.find(a => a.t === t), k = q ? Math.min(1, q.k) : 1, s = 1.15 * (1 - gone); if (s < 0.02) return;
      o3.position.set(p.x, y.y + 0.02 + (k < 1 ? (1 - k) * 1.3 + Math.sin(k * Math.PI) * 0.5 : 0) + (E > 0.3 && E < 1.8 ? Math.abs(Math.sin(time * 14 + i)) * 0.06 : 0) + gone * 1.5, p.z); o3.rotation.set(0, i * 2.1 + t[0], 0); o3.scale.setScalar(s); o3.updateMatrix(); ims[t[0]].setMatrixAt(n[t[0]]++, o3.matrix);
    })); ims.forEach((m, k) => { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; });
    const hp = on && !E && !ss.end && hand.n && onPizza(M.rel(y, P.x, P.z)); mark.visible = !!hp; if (hp) { const s = spot(ss), p = M.at(y, CF + s[0], s[1]); mark.position.set(p.x, y.y + 0.05, p.z); mark.scale.setScalar(1 + Math.sin(time * 6) * 0.1); mark.material.color.setHex(K[hand.k].c); }
    // 골렘: 기다리기 → 쭈욱 당기기 → 냠냠 → 반응
    const gp = M.at(y, GOL[0], GOL[1]), party = on && ss.end; gol.g.position.set(gp.x, y.y + (party ? Math.abs(Math.sin(time * 7)) * 0.5 : 0), gp.z); gol.g.rotation.y = yaw + Math.PI + (party ? Math.sin(time * 3) * 0.6 : 0);
    const pull = E > 1.6 && E < 3.6 ? Math.min(1, (E - 1.6) / 1.7) : 0, chew = E > 3.6 && E < 5, re = E >= 5 && !party, hot = re && ate === 2, chz = re && ate === 1;
    gol.body.position.y = 0.45 + Math.sin(time * 2) * 0.02 + (chew ? Math.abs(Math.sin(time * 12)) * 0.08 : 0) + (hot ? Math.abs(Math.sin(time * 18)) * 0.3 : 0); gol.body.rotation.x = pull ? 0.35 - pull * 0.6 : 0; gol.body.rotation.z = hot ? Math.sin(time * 30) * 0.06 : re ? Math.sin(time * 5) * 0.12 : 0;
    gol.aL.rotation.x = gol.aR.rotation.x = pull ? -1.5 - pull * 0.7 : chew ? -2 : party ? -2.8 + Math.sin(time * 12) * 0.3 : hot ? -2.6 + Math.sin(time * 26) * 0.5 : chz ? -2 - Math.sin(time * 3) * 0.6 : on && !E && ready(ss.id) ? -2.6 + Math.sin(time * 6) * 0.3 : -0.3 + Math.sin(time * 2) * 0.1;
    golM.color.lerp(new THREE.Color(hot ? 0xff6a50 : 0xffffff), Math.min(1, dt * 5)); hat.visible = (re || party) && ate === 0; if (hat.visible) hat.scale.setScalar(1.9 + Math.sin(time * 5) * 0.12);
    slice.visible = pull > 0; const mouth = [GOL[0] - 1.3, 2.9]; if (slice.visible) { const f0 = CF + RAD - 1 + (mouth[0] - CF - RAD + 1.2) * pull, p = M.at(y, f0 - 2.2, 0); slice.position.set(p.x, y.y + 0.25 + pull * 2.5, p.z); slice.rotation.set(0, yaw, 0, 'YXZ'); slice.rotation.x = -0.1 - pull * 0.15; slice.scale.setScalar(1 - Math.max(0, pull - 0.85) * 3); }
    strings.forEach((m, i) => { // 치즈 줄: 피자 ↔ 조각(또는 입)
      m.visible = pull > 0.05 || chz; if (!m.visible) return; const s = (i - 4) * 0.36, w = Math.sin(time * 9 + i) * 0.06, long = chz ? 0.5 + Math.abs(Math.sin(time * 2.2)) * 0.5 : 1, f1 = chz ? mouth[0] : CF + RAD - 3 + (mouth[0] - CF - RAD + 1.2) * pull, y1 = chz ? 2.75 : 0.3 + pull * 2.45, f2 = chz ? mouth[0] - 5 * long : CF + 1.6 + (i % 3) * 0.5, y2 = chz ? 2.5 - long * 1.6 : 0.1, a = M.at(y, f1, s * (chz ? 0.35 : 0.7)), b = M.at(y, f2, s * 1.3 + w), dx = b.x - a.x, dy = y2 - y1, dz = b.z - a.z, l = Math.hypot(dx, dy, dz);
      m.position.set((a.x + b.x) / 2, y.y + (y1 + y2) / 2, (a.z + b.z) / 2); m.scale.set(0.09, 0.09, l); m.lookAt(b.x, y.y + y2, b.z);
    });
    signs.forEach((s, i) => { s.visible = i ? chz : hot; if (s.visible) { s.position.set(gp.x, y.y + 5.6 + Math.sin(time * 5) * 0.1, gp.z); } });
  }
  // 골렘이 먹는 동안은 옆에서 보는 화면 (game.js 카메라가 물어봐요)
  let inView = false; M.viewing = () => inView;
  M.cam = function (cam) {
    const ss = M._dbg().ss; inView = !!(ss && ss.in && eat > 0.6) && !(G.ui && G.ui.isCity()); if (!inView) return false;
    const t = cam.aspect < 1 ? 1.45 : 1, a = M.at(ss.y, 12.6 - 3.6 * t, -9 * t), b = M.at(ss.y, 14.4, 0); cam.position.set(a.x, ss.y.y + 4.6 * t, a.z); cam.up.set(0, 1, 0); cam.lookAt(b.x, ss.y.y + 2.3, b.z); return true;
  };
  M._t = { K, put: () => put(M._dbg().ss), serve: () => serve(M._dbg().ss), st: () => ({ mine, their, hand, eat, ate }), order, left };
})(window.G);
