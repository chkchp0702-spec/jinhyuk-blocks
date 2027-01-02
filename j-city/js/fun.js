// J-City — 새 놀이: 강아지 친구 · 선물 상자 우편함 · 점프 코스 시계 · 보물 찾기 · 금 왕관
//           통통 블록 소리 · 도레미 소리 블록('나비야' 길) · 낚시와 물고기 도감 · 딩동 문과 초인종 · 쓩 승강기 · 마을 깃발 그리기
//           12/12 저녁: 😀 머리 위 그림 뿅 · 🔘 단추와 비밀 벽 · ⛏ 반짝 광석 도감
//           (12/13 수수께끼 문·요리 냄비·칭찬 스티커는 brain.js — 여기서는 단추·선물·도감만 이어 줘요)
(function (G) {
  const W = G.W, P = G.P, C = G.City, B = W.B, INFO = W.INFO;
  const $ = id => document.getElementById(id);
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const F = G.Fun = {};
  let who = null, mode = null, time = 0;
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const name = w => G.Net.name(w);
  const other = () => G.Net.other(who);
  function textSprite(text, sx) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 5;
    g.beginPath(); g.roundRect ? g.roundRect(8, 6, 240, 64, 24) : g.rect(8, 6, 240, 64); g.fill(); g.stroke();
    g.font = '40px Jua, sans-serif'; g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 40);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }));
    sp.scale.set(sx || 1.6, (sx || 1.6) * 80 / 256, 1); sp.renderOrder = 12; sp.visible = false; return sp;
  }

  // ================= 금 왕관 =================
  F.hasCrown = () => (who && ls.get('jc-crown-' + who)) ? 1 : 0;
  function crownMesh() {
    const g = new THREE.Group(), m = L(0xf2c230);
    g.add(bx(0.54, 0.12, 0.54, m, 0, 0, 0));
    for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) g.add(bx(0.1, 0.18, 0.1, m, x, 0.14, z));
    g.add(bx(0.09, 0.09, 0.03, new THREE.MeshBasicMaterial({ color: 0xff4d6d }), 0, 0.01, 0.28));
    return g;
  }
  function wearCrown(mesh, on) {
    if (!mesh) return;
    if (on && !mesh.userData.crown) { const c = crownMesh(); c.position.y = 1.99; mesh.add(c); mesh.userData.crown = c; }
    if (!on && mesh.userData.crown) { mesh.remove(mesh.userData.crown); mesh.userData.crown = null; }
  }
  F.giveCrown = function (msg) {
    const had = F.hasCrown();
    ls.set('jc-crown-' + who, 1);
    G.toast(msg + (had ? '' : ' (도시 보기·친구 화면에서 보여요)'));
    G.FX.fireworks(P.x, P.y + 4, P.z, 6);
    G.Net.dirty();
  };

  // ================= 강아지 친구 (왕국) =================
  const PET_COL = { jh: [0xb07a45, 0x6b4423], jy: [0xf3ece0, 0xb07a45] };
  F.hasPet = () => (who && ls.get('jc-pet-' + who)) ? 1 : 0;
  // 강아지: 부위마다 상자를 한 몸으로 합쳐 그려요(색은 꼭짓점에) — 그리기 호출 16 → 10, 모양·재질은 한 번 만들어 같이 써요
  const DOG_LOOK = {
    jh: { c: 0xc58a4e, e: 0x6b4423, cream: 0xf7e4c4, spot: 0x8a5a2e, col: 0x2f6fd6 }, // 진혁이: 갈색 + 등에 진한 얼룩
    jy: { c: 0xfaf3e6, e: 0xb07a45, cream: 0xffffff, spot: 0xc98f55, col: 0xe0508f } // 진율이: 하얀 + 갈색 점박이
  };
  let dogMat = null; const dogGeo = {};
  function vbox(list) { // [w,h,d,x,y,z,color] 여러 개 → 색 꼭짓점 한 몸
    const P = [], N = [], C = [], c3 = new THREE.Color();
    for (const [w, h, d, x, y, z, c] of list) {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      c3.setHex(c); for (let i = 0; i < g.attributes.position.count; i++) C.push(c3.r, c3.g, c3.b);
      g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  }
  function dogParts(w) {
    if (dogGeo[w]) return dogGeo[w];
    const k = DOG_LOOK[w] || DOG_LOOK.jh, { c, e, cream, spot } = k, BK = 0x1a1412, WH = 0xffffff, PK = 0xff8fa8;
    const body = [[0.44, 0.38, 0.74, 0, 0.5, 0, c], [0.36, 0.26, 0.04, 0, 0.47, 0.37, cream], [0.3, 0.06, 0.6, 0, 0.32, 0, cream], // 몸·가슴·배
      [0.42, 0.09, 0.09, 0, 0.67, 0.3, k.col], [0.1, 0.1, 0.03, 0, 0.58, 0.36, 0xffd23f]]; // 목걸이·금 이름표
    if (w === 'jy') body.push([0.2, 0.04, 0.18, -0.12, 0.7, -0.08, spot], [0.15, 0.04, 0.15, 0.14, 0.7, 0.16, spot], [0.04, 0.16, 0.16, 0.225, 0.5, -0.18, spot], [0.04, 0.14, 0.14, -0.225, 0.46, 0.1, spot]);
    else body.push([0.36, 0.04, 0.4, 0, 0.705, -0.1, spot], [0.04, 0.2, 0.3, 0.225, 0.56, -0.12, spot], [0.04, 0.2, 0.3, -0.225, 0.56, -0.12, spot]);
    const head = [[0.4, 0.36, 0.36, 0, 0, 0, c], [0.24, 0.16, 0.2, 0, -0.07, 0.25, cream], [0.1, 0.08, 0.06, 0, -0.01, 0.36, BK], [0.04, 0.03, 0.02, -0.02, 0.01, 0.39, WH], // 얼굴·주둥이·코(반짝)
      [0.08, 0.09, 0.02, -0.1, 0.07, 0.18, BK], [0.08, 0.09, 0.02, 0.1, 0.07, 0.18, BK], [0.03, 0.03, 0.02, -0.08, 0.1, 0.19, WH], [0.03, 0.03, 0.02, 0.12, 0.1, 0.19, WH], // 눈·눈빛
      [0.07, 0.04, 0.02, -0.15, -0.04, 0.18, PK], [0.07, 0.04, 0.02, 0.15, -0.04, 0.18, PK], [0.08, 0.02, 0.02, -0.1, 0.14, 0.18, e], [0.08, 0.02, 0.02, 0.1, 0.14, 0.18, e], // 볼·눈썹
      [0.12, 0.02, 0.06, 0, -0.15, 0.3, 0x6b2b2b]]; // 입
    if (w === 'jy') head.push([0.16, 0.12, 0.02, -0.1, 0.07, 0.185, spot]); // 한쪽 눈 둘레 얼룩 (눈은 위에 그려져요)
    dogGeo[w] = {
      body: vbox(body), head: vbox(head),
      ear: vbox([[0.1, 0.24, 0.14, 0, -0.12, 0, e], [0.02, 0.16, 0.08, 0, -0.12, 0.071, 0xf2b4b4]]), // 축 늘어진 귀 (안쪽 분홍)
      leg: vbox([[0.12, 0.3, 0.12, 0, -0.15, 0, c], [0.14, 0.07, 0.15, 0, -0.32, 0.01, cream]]), // 다리 + 흰 발
      tail: vbox([[0.08, 0.08, 0.22, 0, 0.08, -0.08, c], [0.09, 0.09, 0.1, 0, 0.08, -0.23, cream]]),
      tongue: vbox([[0.09, 0.03, 0.12, 0, 0, 0.05, 0xff6f91], [0.03, 0.031, 0.08, 0, 0.002, 0.04, 0xe0446b]])
    };
    return dogGeo[w];
  }
  function makeDog(w) {
    if (!dogMat) dogMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const gp = dogParts(w), m = dogMat, M = (geo, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); return o; };
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(M(gp.body));
    const head = new THREE.Group(); head.position.set(0, 0.8, 0.42); body.add(head);
    head.add(M(gp.head));
    const ears = [];
    for (const sx of [-1, 1]) { const ea = M(gp.ear, sx * 0.23, 0.15, -0.02); ea.rotation.z = sx * 0.25; head.add(ea); ears.push(ea); }
    const tongue = M(gp.tongue, 0, -0.17, 0.32); tongue.visible = false; head.add(tongue);
    const legs = [];
    for (const [x, z] of [[-0.13, 0.24], [0.13, 0.24], [-0.13, -0.24], [0.13, -0.24]]) { const l = M(gp.leg, x, 0.34, z); body.add(l); legs.push(l); }
    const tail = M(gp.tail, 0, 0.62, -0.36); tail.rotation.x = -0.6; body.add(tail);
    const bark = textSprite('멍멍!', 1.3), ask = textSprite('뼈다귀?', 1.3), heart = textSprite('♥ ♥', 1.0);
    for (const s of [bark, ask, heart]) { s.position.y = 1.55; g.add(s); }
    G.scene.add(g);
    return { g, body, head, ears, tongue, legs, tail, bark, ask, heart, x: 0, y: 0, z: 0, ph: Math.random() * 6, wag: 0, barkT: 0, show: 0, walk: 0, foot: 0 };
  }
  // 🐾 발자국: 강아지가 걸으면 땅에 콩콩 찍히고 천천히 사라져요 (한 몸 40개 재사용)
  const NPAW = 40; let paws = null; const pawL = []; let pawI = 0;
  function pawInit() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.beginPath(); x.ellipse(32, 40, 14, 12, 0, 0, 7); x.fill();
    for (const [px, py, r] of [[14, 22, 6], [26, 14, 6.5], [39, 14, 6.5], [51, 22, 6]]) { x.beginPath(); x.ellipse(px, py, r * 0.85, r, 0, 0, 7); x.fill(); }
    const geo = new THREE.PlaneGeometry(0.26, 0.26); geo.rotateX(-Math.PI / 2);
    paws = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0x5a3c22, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), NPAW);
    const o = new THREE.Object3D(); o.scale.setScalar(0); o.updateMatrix();
    for (let i = 0; i < NPAW; i++) { paws.setMatrixAt(i, o.matrix); pawL.push({ t: 0, x: 0, y: 0, z: 0, r: 0 }); }
    paws.frustumCulled = false; paws.renderOrder = 1; G.scene.add(paws);
  }
  function pawStep(d) {
    if (!paws) pawInit();
    const gy = W.ground(d.x, d.z); if (W.get(Math.floor(d.x), gy, Math.floor(d.z)) === B.WATER) return;
    const yaw = d.g.rotation.y, s = (d.foot = 1 - d.foot) ? 0.11 : -0.11;
    const p = pawL[pawI]; pawI = (pawI + 1) % NPAW;
    p.t = 5; p.x = d.x + Math.cos(yaw) * s; p.z = d.z - Math.sin(yaw) * s; p.y = gy + 1.015; p.r = yaw;
  }
  const pawO = new THREE.Object3D();
  function pawTick(dt) {
    if (!paws) return;
    paws.visible = mode === 'kingdom';
    let any = false;
    for (let i = 0; i < NPAW; i++) {
      const p = pawL[i]; if (p.t <= 0) continue;
      p.t -= dt; any = true;
      pawO.position.set(p.x, p.y, p.z); pawO.rotation.set(0, p.r, 0); pawO.scale.setScalar(Math.max(0, Math.min(1, p.t / 1.5))); pawO.updateMatrix(); paws.setMatrixAt(i, pawO.matrix);
    }
    if (any) paws.instanceMatrix.needsUpdate = true;
  }
  const lerpA = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };
  function stepDog(d, tx, tz, dt, keep) {
    if (d.trk) { tx = d.x; tz = d.z; keep = 0; } // 재주 부리는 동안은 제자리
    let run = 0; const fg = d.fsb && G.Frisbee ? G.Frisbee.goal(d) : null; if (fg && !d.trk) { tx = fg.x; tz = fg.z; keep = 0; run = fg.run; } // 🥏 원반 받으러 다다닥 (frisbee.js)
    const dx = tx - d.x, dz = tz - d.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (dist > 30) { d.x = tx - dx / dist * keep; d.z = tz - dz / dist * keep; d.y = W.ground(d.x, d.z) + 1; }
    else if (dist > keep + 0.05) {
      const sp = Math.min(dist - keep, (run || (dist > 6 ? 7.5 : 4.4)) * dt);
      d.x += dx / dist * sp; d.z += dz / dist * sp; moving = sp > 0.0005;
    }
    if (dist > 0.3) d.g.rotation.y = lerpA(d.g.rotation.y, Math.atan2(dx, dz), dt * 10);
    const gy = W.ground(d.x, d.z) + 1;
    d.y = Math.abs(gy - d.y) > 3 ? gy : d.y + (gy - d.y) * Math.min(1, dt * 12);
    d.ph += dt * (moving ? 14 : 2);
    const sw = moving ? Math.sin(d.ph) * 0.7 : 0;
    d.legs[0].rotation.x = sw; d.legs[3].rotation.x = sw; d.legs[1].rotation.x = -sw; d.legs[2].rotation.x = -sw;
    const happy = d.wag > 0; if (happy) d.wag -= dt;
    d.tail.rotation.y = Math.sin(time * (happy ? 24 : 8)) * (happy ? 0.9 : 0.35);
    if (d.ears) { // 귀 팔랑 · 신나면 혀 쏙 · 걸으면 발자국
      const fl = moving ? Math.sin(d.ph) * 0.35 : happy ? Math.sin(time * 18) * 0.3 : Math.sin(time * 1.5) * 0.05;
      d.ears[0].rotation.z = -0.25 - fl; d.ears[1].rotation.z = 0.25 + fl;
      d.ears[0].rotation.x = d.ears[1].rotation.x = moving ? -0.35 : 0;
      d.tongue.visible = happy || moving; d.tongue.rotation.x = 0.25 + Math.sin(time * 10) * 0.15;
      d.head.rotation.z = happy ? Math.sin(time * 6) * 0.15 : 0; // 신나면 갸웃갸웃
      if (moving && d.g.visible) { d.walk += Math.hypot(d.x - (d.px ?? d.x), d.z - (d.pz ?? d.z)); if (d.walk > 0.42) { d.walk = 0; pawStep(d); } }
      d.px = d.x; d.pz = d.z;
    }
    d.body.rotation.x = moving || happy ? 0 : -0.22;
    const hop = happy ? Math.abs(Math.sin(time * 9)) * 0.35 : moving ? Math.abs(Math.sin(d.ph)) * 0.06 : 0;
    d.g.position.set(d.x, d.y + hop, d.z);
    if (d.trk && G.Trick) G.Trick.pose(d, dt); // 🐾 재주 부리는 중 (trick.js)
    if (d.fsbJ > 0 && G.Frisbee) G.Frisbee.pose(d, dt); // 🥏 공중에서 콱!
    if (d.show > 0) { d.show -= dt; if (d.show <= 0) d.bark.visible = d.heart.visible = false; }
  }
  function say(d, which, sec) { d.bark.visible = which === 'bark'; d.heart.visible = which === 'heart'; d.show = sec; }
  // 🐾 강아지 재주(trick.js)가 내 강아지·형제 강아지를 써요
  F.dog = () => myDog; F.peerDog = w => peerDogs[w]; F.dogSay = (d, which, sec) => say(d, which, sec);
  let myDog = null, strayAt = null;
  const peerDogs = {};
  function petInit() {
    if (mode !== 'kingdom') return;
    myDog = makeDog(who);
    const h = G.home; strayAt = { x: h.x + 5.5, z: h.z + 4.5 };
    if (F.hasPet()) { myDog.x = P.x + 1.5; myDog.z = P.z + 1.5; }
    else { myDog.x = strayAt.x; myDog.z = strayAt.z; myDog.ask.visible = true; }
    myDog.y = W.ground(myDog.x, myDog.z) + 1;
  }
  function givebone() {
    if (!myDog || F.hasPet()) return;
    ls.set('jc-pet-' + who, 1); myDog.ask.visible = false; myDog.wag = 3; say(myDog, 'heart', 2.5);
    G.FX.pop(myDog.x, myDog.y + 1, myDog.z, 0xff6fa8, 24, 3);
    G.toast('🐶 강아지가 친구가 됐어요! 이제 나를 졸졸 따라와요');
    $('ctx').hidden = true; G.Net.dirty();
  }
  function petTick(dt, o) {
    if (!myDog) return;
    const owned = F.hasPet();
    if (owned) {
      // 내 오른쪽 앞에서 같이 걸어요 (화면에 보이게)
      const bxp = P.x - Math.sin(P.yaw) * 2.2 + Math.cos(P.yaw) * 1.1, bzp = P.z - Math.cos(P.yaw) * 2.2 - Math.sin(P.yaw) * 1.1;
      stepDog(myDog, o.cityView ? P.x + 1.2 : bxp, o.cityView ? P.z + 1.2 : bzp, dt, 0.3);
      // 밤에 몬스터가 가까이 오면 멍멍 짖어서 알려줘요
      myDog.barkT -= dt;
      if (o.night && myDog.barkT <= 0 && G.Mon.list.some(m => Math.hypot(m.x - myDog.x, m.z - myDog.z) < 14)) {
        myDog.barkT = 3.5; say(myDog, 'bark', 1.3); myDog.wag = 0.6;
        G.toastOnce('bark', '🐶 멍멍! 강아지가 몬스터를 찾았어요. 조심해요!', 25);
      }
    } else {
      stepDog(myDog, strayAt.x, strayAt.z, dt, 0);
      const near = Math.hypot(P.x - myDog.x, P.z - myDog.z) < 3.2 && !o.cityView;
      $('ctx').hidden = !near;
      myDog.ask.visible = !near;
      if (near) G.toastOnce('dogask', '강아지가 배고픈가 봐요. [🦴 뼈다귀 주기]를 눌러요', 30);
    }
    // 형제 강아지: 형제가 가까이 있으면 그 옆을 따라다녀요
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w];
      const vis = !!(p.pet && p.mesh && p.mesh.visible);
      let d = peerDogs[w];
      if (!vis) { if (d) d.g.visible = false; continue; }
      if (!d) { d = peerDogs[w] = makeDog(w); d.x = p.x + 1; d.z = p.z + 1; d.y = W.ground(d.x, d.z) + 1; }
      d.g.visible = true;
      stepDog(d, p.x - Math.sin(p.yaw) * 2.2 + Math.cos(p.yaw) * 1.1, p.z - Math.cos(p.yaw) * 2.2 - Math.sin(p.yaw) * 1.1, dt, 0.4);
      // 두 강아지가 만나면 꼬리 흔들며 같이 뛰어놀아요
      if (owned && Math.hypot(d.x - myDog.x, d.z - myDog.z) < 5) {
        d.wag = myDog.wag = 1.2;
        if (myDog.show <= 0 && Math.random() < dt * 0.8) { say(myDog, 'heart', 1.2); say(d, 'heart', 1.2); G.FX.pop((d.x + myDog.x) / 2, myDog.y + 1, (d.z + myDog.z) / 2, 0xff6fa8, 8, 2); }
        G.toastOnce('dogs', '🐶🐶 강아지 둘이 만나서 꼬리를 흔들며 신나게 놀아요!', 120);
      }
    }
  }

  // ================= 선물 상자 우편함 (왕국·창조) =================
  const wk = () => (mode === 'kingdom' ? 'k' : 'c') + '-' + who;
  let mail = [], seen = {}, out = [], outT = 8;
  function giftLoad() {
    mail = ls.get('jc-mail-' + wk()) || []; seen = ls.get('jc-gseen-' + wk()) || {};
    out = (ls.get('jc-gout-' + wk()) || []).filter(g => Date.now() - g.ts < 3 * 864e5);
  }
  const giftSave = () => { ls.set('jc-mail-' + wk(), mail); ls.set('jc-gseen-' + wk(), seen); ls.set('jc-gout-' + wk(), out); };
  const pubOut = () => { if (out.length) G.Net.pub('gift/' + who, { from: who, to: other(), list: out.slice(-8) }, true); };
  const OKB = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 22, 30, 32, 33, 34, 35, 36, 40, 51, 52, 54, 55, 76, 77, 78, 79, 80, 81, 82, 83]);
  function clean(g) {
    if (g.k === 'c') return { id: g.id, from: g.from, k: 'c', n: Math.max(1, Math.min(50, g.n | 0)) };
    if (g.k === 'b' && OKB.has(g.b | 0)) return { id: g.id, from: g.from, k: 'b', b: g.b | 0, n: Math.max(1, Math.min(10, g.n | 0)) };
    if (g.k === 'heart') return { id: g.id, from: g.from, k: 'heart' };
    if (g.k === 'pic' && G.Letter && G.Letter.ok(g.p)) return { id: g.id, from: g.from, k: 'pic', p: g.p, s: Math.max(0, Math.min(G.Letter.LINES.length - 1, g.s | 0)) };
    if (g.k === 'f') return { id: g.id, from: g.from, k: 'f', f: Math.max(0, Math.min(NF - 1, g.f | 0)) };
    if (g.k === 'd') return { id: g.id, from: g.from, k: 'd', d: Math.max(0, Math.min((G.Brain && G.Brain.dishN ? G.Brain.dishN : 4) - 1, g.d | 0)) };
    return { id: g.id, from: g.from, k: 'fw' };
  }
  F.onGift = function (d) {
    if (!who || !mode || mode === 'war' || !d || d.from === who || d.to !== who || !Array.isArray(d.list)) return;
    let n = 0;
    for (const g of d.list) {
      if (!g || typeof g.id !== 'string' || seen[g.id]) continue;
      if (g.k === 'pic' && !(G.Letter && G.Letter.ok(g.p))) continue;
      if (g.k !== 'f' && g.k !== 'd' && g.k !== 'pic' && (mode === 'kingdom') !== (g.k === 'c' || g.k === 'b')) continue;
      seen[g.id] = 1; mail.push(clean(Object.assign({}, g, { from: d.from }))); n++;
    }
    if (n) { giftSave(); badge(); G.toast('🎁 ' + name(d.from) + '가 선물 상자를 ' + (n > 1 ? n + '개 ' : '') + '보냈어요! [선물]을 눌러 열어요'); }
  };
  function badge() { const b = $('giftN'); if (b) { b.textContent = mail.length; b.hidden = !mail.length; } }
  const what = g => g.k === 'pic' ? '💌 그림 편지' : g.k === 'd' ? (G.Brain ? G.Brain.dishName(g.d) : '요리') : g.k === 'f' ? FISH[g.f].e + ' ' + FISH[g.f].n + ' 1마리' : g.k === 'c' ? '코인 ' + g.n : g.k === 'b' ? INFO[g.b].name + ' ' + g.n + '개' : g.k === 'heart' ? '하트 가득' : '불꽃놀이';
  function sendOptions() {
    const fs = [];
    FISH.forEach((f, i) => { if (fishData && fishData.c[i] > 0) fs.push({ k: 'f', f: i, t: f.e + ' ' + f.n + ' 1마리', s: '가진 것 ' + fishData.c[i] + '마리' }); });
    const pic = { k: 'pic', t: '💌 그림 편지', s: '그림 그리고 한 줄 붙여 보내요' }; // J12/16-5 (letter.js)
    if (mode === 'creative') return [pic, { k: 'fw', t: '🎆 불꽃놀이 상자', s: '열면 하늘에 폭죽이 펑펑!' }, { k: 'heart', t: '💖 하트 상자', s: '열면 하트가 퐁퐁!' }].concat(fs);
    const a = [pic].concat(fs);
    a.push({ k: 'c', n: 10, t: '코인 10', s: '가진 코인 ' + Math.floor(C.coins) }, { k: 'c', n: 50, t: '코인 50', s: '한 상자에 50까지' });
    for (const b of OKB) if (G.inv[b] > 0) a.push({ k: 'b', b, n: Math.min(5, G.inv[b]), t: INFO[b].name + ' ' + Math.min(5, G.inv[b]) + '개', s: '가진 것 ' + G.inv[b] });
    return a;
  }
  function renderDex() {
    if (!fishData) return '';
    return (G.Brain && G.Brain.dexHtml ? G.Brain.dexHtml() : '') + oreDex() + `<p class="gh">🐟 내 물고기 도감 ${dexN()}/${NF} <small>[도감] 단추로 크게 볼 수 있어요</small></p><div class="dex">` + FISH.map((f, i) => fishData.d[i]
      ? `<span class="fd" title="${f.n}"><i style="background:#${f.c.toString(16).padStart(6, '0')}"></i>${f.n}<b>${fishData.c[i]}</b></span>`
      : `<span class="fd no">❓ ???</span>`).join('') + '</div>';
  }
  function renderGift() {
    $('giftMail').innerHTML = mail.length
      ? mail.map((g, i) => `<button class="card gm" data-open="${i}"><b>${g.k === 'pic' ? '💌' : '🎁'} ${name(g.from)}의 ${g.k === 'pic' ? '그림 편지' : '선물'}</b><small>눌러서 열어요!</small><em>열기</em></button>`).join('')
      : `<p class="gh">받은 상자가 없어요</p>`;
    $('giftDex').innerHTML = (G.Letter ? G.Letter.albumHtml() : '') + renderDex();
    const opts = sendOptions();
    $('giftTo').textContent = name(other()) + '에게 보내기 (주기만 해요)';
    $('giftSend').innerHTML = opts.map((o, i) => {
      const poor = o.k === 'c' && C.coins < o.n;
      return `<button class="card" data-send="${i}"><b>${o.t}</b><small>${o.s}</small><em class="${poor ? 'no' : ''}">보내기</em></button>`;
    }).join('');
    F._opts = opts;
  }
  function openGiftBox() { $('giftBox').hidden = false; renderGift(); if (document.exitPointerLock) document.exitPointerLock(); }
  function sendGift(o) {
    if (G.Net.off) { G.toast('여기서는 함께하기가 안 돼서 선물을 보낼 수 없어요'); return; }
    if (o.k === 'pic' && !(G.Letter && G.Letter.ok(o.p))) { if (G.Letter) G.Letter.open(); return; } // 💌 그림판 먼저
    if (o.k === 'c') { if (C.coins < o.n) { G.toast('코인이 ' + Math.ceil(o.n - C.coins) + ' 모자라요'); return; } C.coins -= o.n; }
    if (o.k === 'b') { const n = Math.min(o.n, G.inv[o.b]); if (n <= 0) { G.toast(INFO[o.b].name + '이 없어요'); return; } G.inv[o.b] -= n; o = Object.assign({}, o, { n }); }
    if (o.k === 'f') { if (!(fishData.c[o.f] > 0)) { G.toast('그 물고기가 없어요'); return; } fishData.c[o.f]--; fishSave(); }
    const g = { id: who + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), k: o.k, n: o.n, b: o.b, f: o.f, d: o.d, ts: Date.now() };
    if (o.k === 'pic') { g.p = o.p; g.s = o.s | 0; }
    out.push(g); out = out.slice(-8); giftSave(); pubOut(); outT = 30;
    G.FX.pop(P.x, P.y + 1.2, P.z, 0xffd166, 18, 3);
    G.toast('🎁 ' + what(g) + ' 상자를 ' + name(other()) + ' 우편함에 쏙! ' + (G.Net.peerOnline(other()) ? '' : '(' + name(other()) + '가 들어오면 받아요)'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud(); renderGift();
  }
  F.sendGift = o => sendGift(o); // 💌 그림 편지(letter.js)가 그림을 다 그리면 불러요
  function openGift(i) {
    const g = mail[i]; if (!g) return;
    mail.splice(i, 1); giftSave(); badge();
    if (g.k === 'c') C.coins += g.n;
    if (g.k === 'b') G.inv[g.b] += g.n;
    if (g.k === 'f') { const isNew = addFish(g.f, 1); if (isNew) G.toastOnce('fishgift', '도감에 새 물고기가 생겼어요!', 5); }
    if (g.k === 'pic') { G.toast('💌 ' + name(g.from) + '가 보낸 그림 편지!'); $('giftBox').hidden = true; if (G.Letter) G.Letter.receive(g); renderGift(); return; }
    if (g.k === 'd') { G.toast('🎁 펑! ' + name(g.from) + '가 보낸 ' + what(g) + '! 냠냠~'); if (G.Brain) G.Brain.eat(g.d, g.from); G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud(); renderGift(); return; }
    if (g.k === 'heart') { for (let k = 0; k < 6; k++) setTimeout(() => G.FX.pop(P.x + (Math.random() - .5) * 3, P.y + 1.5 + Math.random() * 2, P.z + (Math.random() - .5) * 3, 0xff6fa8, 16, 3), k * 200); }
    else G.FX.fireworks(P.x, P.y + 3, P.z, g.k === 'fw' ? 10 : 5);
    G.toast('🎁 펑! ' + name(g.from) + '가 보낸 ' + what(g) + (g.k === 'c' || g.k === 'b' ? '를 받았어요!' : '!'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud(); renderGift();
  }
  $('bGift').addEventListener('click', e => { e.stopPropagation(); $('giftBox').hidden ? openGiftBox() : ($('giftBox').hidden = true); });
  $('giftClose').addEventListener('click', () => { $('giftBox').hidden = true; });
  $('giftBox').addEventListener('click', e => {
    const a = e.target.closest('[data-open]'); if (a) { openGift(+a.dataset.open); return; }
    const lt = e.target.closest('[data-letter]'); if (lt) { if (G.Letter) G.Letter.showId(lt.dataset.letter); return; }
    const s = e.target.closest('[data-send]'); if (s && F._opts) sendGift(F._opts[+s.dataset.send]);
  });
  $('ctx').addEventListener('click', e => { e.stopPropagation(); givebone(); });
  $('bFish').addEventListener('click', e => { e.stopPropagation(); F.fishPress(); });
  $('songRoad').addEventListener('click', e => { e.stopPropagation(); $('resume').click(); F.songRoad(); });
  const sndLabel = () => { $('soundBtn').textContent = G.Snd.muted() ? '🔇 소리 꺼짐 (눌러서 켜기)' : '🔊 소리 켜짐 (눌러서 끄기)'; };
  $('soundBtn').addEventListener('click', e => { e.stopPropagation(); G.Snd.setMuted(!G.Snd.muted()); sndLabel(); });
  sndLabel();

  // ================= 점프 코스 시계 (창조) =================
  let course = null, recs = {}, showT = 0;
  function standOn(type) {
    if (!P.ground || P.fly) return null;
    const y = Math.floor(P.y - 0.05);
    for (const [ox, oz] of [[0, 0], [-0.29, -0.29], [0.29, -0.29], [-0.29, 0.29], [0.29, 0.29]]) {
      const x = Math.floor(P.x + ox), z = Math.floor(P.z + oz);
      if (W.get(x, y, z) === type) return x + ',' + y + ',' + z;
    }
    return null;
  }
  F.courseGo = () => !!course && course.st === 'go';
  function timerText(html, cls) { const el = $('ctimer'); el.innerHTML = html; el.className = cls || ''; el.hidden = false; }
  function courseTick(dt, o) {
    const el = $('ctimer');
    if (mode !== 'creative' || o.cityView) { el.hidden = true; return; }
    if (showT > 0) { showT -= dt; if (showT <= 0 && !course) el.hidden = true; }
    const st = standOn(B.START);
    if (st) {
      if (!course || course.st === 'go' || course.key !== st) {
        course = { st: 'ready', key: st };
        const best = recs[st];
        timerText('🏁 준비! 출발 깃발에서 나가면 시작' + (best ? ` <small>내 최고 ${best.toFixed(1)}초</small>` : ''), 'ready');
        G.toastOnce('course', '점프 코스! 도착 깃발(바둑판) 블록까지 가면 시간이 재져요. 날기는 반칙!', 60);
      }
      return;
    }
    if (!course) return;
    if (P.fly) { course = null; timerText('날기는 반칙이에요! 출발 깃발로 다시 가요', 'bad'); showT = 2.5; return; }
    if (course.st === 'ready') { course.st = 'go'; course.t0 = time; }
    const t = time - course.t0;
    if (t > 600) { course = null; el.hidden = true; return; }
    if (standOn(B.FINISH)) {
      const best = recs[course.key], isNew = !best || t < best - 0.001;
      if (isNew) { recs[course.key] = t; ls.set('jc-course-' + who, recs); G.FX.fireworks(P.x, P.y + 3, P.z, 6); }
      else G.FX.pop(P.x, P.y + 1.5, P.z, 0xffd166, 20, 3);
      timerText(`🏁 도착! <b>${t.toFixed(1)}초</b>` + (isNew ? (best ? ' · 내 최고 기록 갱신!' : ' · 첫 기록!') : ` <small>내 최고 ${best.toFixed(1)}초</small>`), isNew ? 'win' : 'done');
      course = null; showT = 4; return;
    }
    timerText(`⏱ <b>${t.toFixed(1)}초</b>`, 'go');
  }

  // ================= 보물 찾기 (왕국) =================
  // 10분마다 새 보물상자 3개 (진혁이 마을 쪽 · 가운데 · 진율이 마을 쪽). 형제 둘 다 같은 자리에 보여요
  const ROUND = 600000;
  let tr = null, trT = 0;
  function rng(seed) { let s = seed % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  function makeChest() {
    const g = new THREE.Group(), wood = L(0x9b6431), dark = L(0x6b4423), gold = L(0xf2c230);
    g.add(bx(0.9, 0.5, 0.62, wood, 0, 0.25, 0), bx(0.94, 0.24, 0.66, dark, 0, 0.62, 0), bx(0.96, 0.08, 0.68, gold, 0, 0.5, 0),
      bx(0.16, 0.2, 0.06, gold, 0, 0.45, 0.34), bx(0.08, 0.76, 0.69, gold, -0.3, 0.38, 0), bx(0.08, 0.76, 0.69, gold, 0.3, 0.38, 0));
    G.scene.add(g); return g;
  }
  function spot(r, a) {
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(a.x0 + r() * (a.x1 - a.x0)), z = Math.floor(a.z0 + r() * (a.z1 - a.z0)), y = W.topSolid(x, z) + 1;
      if (W.get(x, y, z) !== B.WATER && W.get(x, y - 1, z) !== B.WATER && y > W.SEA) return { x: x + 0.5, z: z + 0.5 };
    }
    return { x: Math.floor(a.x0 + 4) + 0.5, z: Math.floor(a.z0 + 4) + 0.5 };
  }
  function trRound() {
    const r = Math.floor(Date.now() / ROUND);
    if (tr && tr.r === r) return;
    if (tr) for (const c of tr.list) G.scene.remove(c.g);
    const T = W.TOWNS, S = W.TOWN, rnd = rng(r * 7919 + 13);
    const areas = [{ x0: T[0].x + 6, x1: T[0].x + S - 6, z0: T[0].z + 6, z1: T[0].z + S - 6 }, { x0: 150, x1: 360, z0: 30, z1: W.SZ - 30 }, { x0: T[1].x + 6, x1: T[1].x + S - 6, z0: T[1].z + 6, z1: T[1].z + S - 6 }];
    const saved = ls.get('jc-tr-' + who) || {}, opened = saved.r === r ? saved.o || [] : [];
    const isNew = tr !== null;
    tr = { r, list: areas.map((a, i) => { const p = spot(rnd, a), c = { i, x: p.x, z: p.z, y: 0, g: makeChest(), open: opened.includes(i), sp: Math.random() }; c.g.visible = !c.open; return c; }) };
    if (isNew) G.toast('🗺 새 보물상자 3개가 숨었어요! 화면 위 힌트를 보고 찾아요');
  }
  const WORDS = [[90, '❄️ 꽁꽁 차가워'], [45, '🧊 차가워'], [22, '🙂 미지근해'], [10, '🔥 따뜻해'], [0, '🔥🔥 뜨거워!']];
  function openChest(c) {
    c.open = true; c.g.visible = false;
    const saved = ls.get('jc-tr-' + who) || {}, o = saved.r === tr.r ? saved.o || [] : [];
    o.push(c.i); ls.set('jc-tr-' + who, { r: tr.r, o });
    const p = G.Net.peers[other()], duo = !!(p && p.online && p.mesh && p.mesh.visible && Math.hypot(p.x - c.x, p.z - c.z) < 8);
    const k = duo ? 2 : 1, items = [[B.GOLD, 2], [B.CRYSTAL, 1], [B.LOG, 8], [B.STONE, 8], [B.GLASS, 6]], it = items[Math.random() * items.length | 0];
    C.coins += 30 * k; G.inv[it[0]] += it[1] * k;
    G.FX.fireworks(c.x, c.y + 2, c.z, duo ? 8 : 4); G.FX.sparkle(c.x - 1, c.y, c.z - 1, 2, 2);
    const left = tr.list.filter(x => !x.open).length;
    G.toast((duo ? '💎 ' + name(other()) + '와 함께 열어서 보너스 두 배! ' : '💎 보물상자 발견! ') + `코인 +${30 * k}, ${INFO[it[0]].name} +${it[1] * k}` + (left ? ` (남은 보물 ${left}개)` : ' · 다 찾았어요!'));
    G.ui.renderBar(); G.ui.queueSave(); G.ui.updateHud();
  }
  function treasureTick(dt, o) {
    const el = $('trHint');
    if (mode !== 'kingdom') { el.hidden = true; return; }
    trRound();
    let best = null, bd = 1e9;
    for (const c of tr.list) {
      if (c.open) continue;
      c.y = W.topSolid(c.x | 0, c.z | 0) + 1;
      c.g.position.set(c.x, c.y + Math.abs(Math.sin(time * 2 + c.sp * 6)) * 0.12, c.z); c.g.rotation.y = time * 0.6 + c.sp * 6;
      const d = Math.hypot(P.x - c.x, P.z - c.z);
      if (d < 45) { c.spT = (c.spT || 0) - dt; if (c.spT <= 0) { c.spT = 0.6; G.FX.pop(c.x, c.y + 0.9, c.z, 0xffe27a, 4, 1.6); } }
      if (!o.cityView && d < 1.4 && Math.abs(P.y - c.y) < 2) { openChest(c); continue; }
      if (d < bd) { bd = d; best = c; }
    }
    trT -= dt; if (trT > 0) return; trT = 0.25;
    el.hidden = false;
    if (!best) { el.innerHTML = `🗺 보물을 다 찾았어요! 새 보물까지 ${Math.ceil(((tr.r + 1) * ROUND - Date.now()) / 60000)}분`; return; }
    const word = WORDS.find(w => bd >= w[0])[1], left = tr.list.filter(c => !c.open).length;
    const yaw = o.cityView ? 0 : P.yaw, dx = best.x - P.x, dz = best.z - P.z;
    const fwd = -Math.sin(yaw) * dx - Math.cos(yaw) * dz, rt = Math.cos(yaw) * dx - Math.sin(yaw) * dz;
    const deg = Math.round(Math.atan2(rt, fwd) * 180 / Math.PI);
    el.innerHTML = `🗺 보물 ${left}개 · ${word} <i style="transform:rotate(${deg}deg)">⬆</i>`;
  }


  // ================= 통통 블록 · 도레미 소리 블록 =================
  const SN = () => G.Snd;
  const isNote = v => v >= B.NOTE && v <= B.NOTE + 6;
  let noteKey = null, noteLands = 0;
  const peerNote = {};
  // 발밑(가운데 → 네 귀퉁이)의 소리 블록
  function noteUnder(x, y, z, r) {
    const yy = Math.floor(y + 0.01) - 1;
    for (const [ox, oz] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) {
      const bx2 = Math.floor(x + ox), bz2 = Math.floor(z + oz), v = W.get(bx2, yy, bz2);
      if (isNote(v)) return { key: bx2 + ',' + yy + ',' + bz2, n: v - B.NOTE, x: bx2 + 0.5, y: yy + 1, z: bz2 + 0.5 };
    }
    return null;
  }
  function ding(h, vol) {
    SN().note(h.n, vol);
    G.FX.pop(h.x, h.y + 0.1, h.z, SN().COLORS[h.n], vol < 1 ? 5 : 8, 1.6);
  }
  function soundTick(dt, o) {
    if (P.bounceEv) {
      P.bounceEv = 0; SN().boing(); G.FX.pop(P.x, P.y + 0.1, P.z, 0x5fd3ee, 10, 2.2);
      G.toastOnce('boing', '🪀 통통! 높이 튀어 올라요. [숙이기]를 하고 내려오면 멈춰요', 90);
    }
    if (P.liftEv) liftFx(P.liftEv);
    if (o.cityView) return;
    // 내가 밟은 소리 블록
    const h = (P.ground && !P.fly) ? noteUnder(P.x, P.y, P.z, 0.27) : null;
    if (h && (h.key !== noteKey || P.lands !== noteLands)) {
      ding(h, 1);
      if (G.Tune) G.Tune.step(h); // 🎼 따라 쳐 봐! (tune.js)
      if (!course && !(G.Tune && G.Tune.active())) { timerText(`🎵 <b>${SN().NAMES[h.n]}</b>`, 'ready'); showT = 1.2; }
      G.toastOnce('note', '🎹 소리 블록! 밟으면 도레미 소리가 나요. 메뉴 → "나비야 소리 길 깔기"도 해 봐요', 120);
    }
    noteKey = h ? h.key : null; noteLands = P.lands;
    // 형제가 밟는 소리 블록도 내 화면에서 들려요 (가까우면)
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w];
      if (!p.mesh || !p.mesh.visible || Math.hypot(p.x - P.x, p.z - P.z) > 28) { peerNote[w] = null; continue; }
      const ph = noteUnder(p.tx ?? p.x, p.ty ?? p.y, p.tz ?? p.z, 0.2);
      if (ph && ph.key !== peerNote[w]) ding(ph, 0.6);
      peerNote[w] = ph ? ph.key : null;
    }
  }
  // 쓩 승강기: 떠난 자리·도착한 자리에 반짝 + 쓩 소리
  function liftFx(e) {
    P.liftEv = null;
    const cb = $('bCrouch'); if (cb) cb.classList.toggle('on', P.crouch);
    if (e.fail) { G.toastOnce('liftno' + e.fail, e.blocked ? '🛗 ' + (e.fail > 0 ? '위' : '아래') + '층 승강기 위가 막혀서 갈 수 없어요' : e.fail > 0 ? '🛗 위에 승강기가 없어요. 같은 줄 위층에 승강기를 놓아 봐요' : '🛗 아래에 승강기가 없어요', 2.5); return; }
    SN().lift(e.dir);
    G.FX.pop(e.from.x, e.from.y + 0.6, e.from.z, 0xffd23f, 10, 1.8);
    G.FX.pop(e.to.x, e.to.y + 0.3, e.to.z, 0x5dff8a, 14, 2.2);
    G.toastOnce('liftok', '🛗 쓩! ' + (e.dir > 0 ? '위층' : '아래층') + '에 왔어요', 1.2);
  }
  // '나비야' 소리 길: 내 앞으로 쭉 깔아요 (창조 세상)
  const SONG = [[4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4], [4, 2, 2, 2, 3, 1, 1, 1, 0, 2, 4, 4, 2, 2, 2]];
  const SHEET = '솔미미 파레레 도레미파 솔솔솔 · 솔미미미 파레레레 도미솔솔 미미미';
  F.songRoad = function () {
    if (mode !== 'creative') { G.toast('"나비야" 소리 길은 창조 세상에서 깔 수 있어요'); return; }
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const dx = Math.abs(fx) >= Math.abs(fz) ? Math.sign(fx) : 0, dz = dx ? 0 : Math.sign(fz);
    const list = SONG[0].concat([-1, -1], SONG[1]);
    let x = Math.floor(P.x) + dx * 2, z = Math.floor(P.z) + dz * 2, n = 0;
    for (const k of list) {
      if (k >= 0 && x > 0 && z > 0 && x < W.SX - 1 && z < W.SZ - 1) {
        const y = W.topSolid(x, z);
        if (y >= 1 && y < W.SY - 2) { W.setBlock(x, y, z, B.NOTE + k); G.Net.edit(x, y, z, B.NOTE + k); n++; }
      }
      x += dx; z += dz;
    }
    if (!n) { G.toast('여기는 길을 깔 자리가 없어요'); return; }
    G.FX.sparkle(Math.floor(P.x) + dx * 2, W.topSolid(Math.floor(P.x) + dx * 2, Math.floor(P.z) + dz * 2) + 1, Math.floor(P.z) + dz * 2, 2, 2);
    SN().yay();
    timerText('🎹 나비야 악보: <small>' + SHEET + '</small>', 'ready'); showT = 12;
    G.toast('🎹 "나비야" 소리 길을 깔았어요! 앞으로 한 칸씩 걸어가 봐요');
    G.ui.queueSave();
  };

  // ================= 낚시와 물고기 도감 (왕국·창조) =================
  // r: 귀한 정도(★) · w: 잘 잡히는 정도 · sz: 크기(cm) · home: 사는 곳 · fact: 재미있는 이야기 (번호 순서는 저장·선물과 같아야 해서 뒤에만 붙여요)
  const FISH = [
    { n: '붕어', e: '🐟', c: 0x9a8f5a, r: 1, w: 3, sz: [10, 30], home: '연못·강', fact: '붕어빵에는 붕어가 안 들어가요! 모양만 붕어예요.' },
    { n: '금붕어', e: '🐠', c: 0xff8a2a, r: 1, w: 3, sz: [5, 20], home: '연못', fact: '붕어를 오래오래 예쁘게 기른 게 금붕어예요.' },
    { n: '메기', e: '🐟', c: 0x5b5b66, r: 1, w: 3, sz: [30, 90], home: '강 바닥', fact: '긴 수염으로 냄새를 맡고 맛도 봐요.' },
    { n: '연어', e: '🐟', c: 0xf08070, r: 2, w: 2, sz: [50, 100], home: '바다 → 강', fact: '태어난 강을 기억해서 커다랗게 자라 다시 돌아와요.' },
    { n: '복어', e: '🐡', c: 0xf2d16b, r: 2, w: 1.5, sz: [10, 40], home: '바다', fact: '놀라면 물을 꿀꺽 마셔서 공처럼 빵빵해져요.' },
    { n: '무지개송어', e: '🐟', c: 0x7fc8a9, r: 2, w: 2, sz: [30, 70], home: '맑은 강', fact: '옆구리에 무지개처럼 분홍 줄이 있어요.' },
    { n: '파랑 열대어', e: '🐠', c: 0x3fa7f0, r: 2, w: 2, sz: [5, 15], home: '따뜻한 바다', fact: '산호 사이에 숨어 살아요. 니모 친구예요!' },
    { n: '황금 잉어', e: '🐟', c: 0xf2c230, r: 3, w: 1.2, sz: [40, 100], home: '연못', fact: '행운의 물고기! 100살 넘게 사는 잉어도 있어요.' },
    { n: '새우', e: '🦐', c: 0xff9a7a, r: 1, w: 3, sz: [3, 20], home: '바다·갯벌', fact: '뒤로 톡! 튀어서 헤엄쳐요. 익히면 빨개져요.' },
    { n: '오징어', e: '🦑', c: 0xf0c8d8, r: 2, w: 2, sz: [20, 60], home: '깊은 바다', fact: '다리가 10개! 놀라면 먹물을 뿜고 도망가요.' },
    { n: '문어', e: '🐙', c: 0xd8506a, r: 3, w: 1.2, sz: [30, 150], home: '바위 틈', fact: '다리 8개, 심장은 3개! 색을 바꿔 숨을 수 있어요.' },
    { n: '꽃게', e: '🦀', c: 0xe8502a, r: 2, w: 2, sz: [10, 25], home: '바닷가', fact: '옆으로 옆으로 걸어요. 집게로 꽉!' }];
  F.FISH = FISH;
  const NF = FISH.length, WSUM = FISH.reduce((a, f) => a + f.w, 0);
  function pickFish() { let r = Math.random() * WSUM; for (let i = 0; i < NF; i++) { r -= FISH[i].w; if (r <= 0) return i; } return 0; }
  let fishData = null, fish = null, fishBtnT = 0, flying = [];
  const fishLoad = () => { const d = ls.get('jc-fish-' + who) || {}; fishData = { c: (d.c || []).slice(0, NF), d: (d.d || []).slice(0, NF), s: (d.s || []).slice(0, NF), t: d.t | 0 }; for (let i = 0; i < NF; i++) { fishData.c[i] = fishData.c[i] | 0; fishData.d[i] = fishData.d[i] ? 1 : 0; fishData.s[i] = fishData.s[i] | 0; } };
  const fishSave = () => ls.set('jc-fish-' + who, fishData);
  // 🍳 요리 냄비가 물고기를 꺼내 써요
  F.fishHave = i => (fishData ? fishData.c[i] | 0 : 0);
  F.fishUse = function (i, n) { if (!fishData || (fishData.c[i] | 0) < n) return false; fishData.c[i] -= n; fishSave(); return true; };
  F.sendGiftObj = o => sendGift(o);
  // 📖 도감 창(fishdex.js)·요리 냄비가 읽어요
  F.fishData = () => fishData;
  F.fishGive = function (i, n) { if (!fishData) return; fishData.c[i] += n; fishData.d[i] = 1; fishSave(); };
  const dexN = () => fishData ? fishData.d.reduce((a, b) => a + b, 0) : 0;
  function addFish(i, n) {
    const isNew = !fishData.d[i];
    fishData.c[i] += n; fishData.d[i] = 1; fishSave();
    return isNew;
  }
  function fishMesh(c) {
    const g = new THREE.Group(), m = L(c), w = new THREE.MeshBasicMaterial({ color: 0xffffff }), k = new THREE.MeshBasicMaterial({ color: 0x111111 });
    g.add(bx(0.18, 0.3, 0.5, m, 0, 0, 0), bx(0.06, 0.26, 0.18, m, 0, 0, -0.32), bx(0.2, 0.08, 0.08, w, 0, 0.06, 0.18), bx(0.21, 0.04, 0.04, k, 0, 0.06, 0.19), bx(0.04, 0.12, 0.2, m, 0, 0.19, -0.02));
    G.scene.add(g); return g;
  }
  let bobber = null, line = null;
  function gear() {
    if (bobber) return;
    bobber = new THREE.Group();
    bobber.add(bx(0.2, 0.12, 0.2, L(0xe74c3c), 0, 0.08, 0), bx(0.2, 0.1, 0.2, new THREE.MeshLambertMaterial({ color: 0xffffff }), 0, -0.03, 0), bx(0.04, 0.12, 0.04, L(0x333333), 0, 0.2, 0));
    const ex = textSprite('❗ 톡!', 1.1); ex.position.y = 0.8; bobber.add(ex); bobber.userData.ex = ex;
    G.scene.add(bobber);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
    line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xf6f0e0 })); line.frustumCulled = false; G.scene.add(line);
  }
  // 바라보는 곳의 물 (물 위가 비어 있어야 해요)
  function waterSpot() {
    if (!G.cam) return null;
    const d = new THREE.Vector3(); G.cam.getWorldDirection(d);
    const h = W.raycast(P.eye(), d, 12, true);
    if (!h || W.get(h.x, h.y, h.z) !== B.WATER) return null;
    let y = h.y; while (W.get(h.x, y + 1, h.z) === B.WATER && y < W.SY - 1) y++;
    if (W.get(h.x, y + 1, h.z)) return null;
    return { x: h.x + 0.5, y: y + 0.92, z: h.z + 0.5 };
  }
  function fishBtn(text, cls) { const b = $('bFish'); if (b.dataset.t !== text + cls) { b.innerHTML = text; b.className = cls || ''; b.dataset.t = text + cls; } b.hidden = false; }
  function stopFish(msg) { fish = null; if (bobber) { bobber.visible = false; line.visible = false; } if (msg) G.toast(msg); }
  function cast(sp) {
    gear();
    fish = { st: 'wait', x: sp.x, y: sp.y, z: sp.z, t: 1.8 + Math.random() * 3.5, px: P.x, pz: P.z };
    bobber.position.set(sp.x, sp.y, sp.z); bobber.visible = true; bobber.userData.ex.visible = false; line.visible = true;
    SN().splash(); G.FX.pop(sp.x, sp.y, sp.z, 0xbfe6f7, 8, 1.5);
    G.toastOnce('fish', '🎣 찌가 물에 떴어요! 기다렸다가 "❗"가 뜨면 [톡!]을 눌러요', 120);
  }
  function reel() {
    if (fish.st === 'bite') {
      const i = pickFish(), f = FISH[i], isNew = addFish(i, 1);
      const cm = Math.round(f.sz[0] + (f.sz[1] - f.sz[0]) * Math.pow(Math.random(), 1.6)), best = cm > fishData.s[i];
      if (best) fishData.s[i] = cm; fishData.t++; fishSave();
      if (mode === 'kingdom') { C.coins += 5; G.ui.updateHud(); }
      const g = fishMesh(f.c); g.position.set(fish.x, fish.y, fish.z);
      flying.push({ g, sx: fish.x, sy: fish.y, sz: fish.z, t: 0 });
      SN().yay();
      const n = dexN();
      G.toast(`${f.e} ${f.n} ${cm}cm 잡았다!` + '★'.repeat(f.r) + (isNew ? ` 새 물고기! 도감 ${n}/${NF}` : best ? ' 🏆 최고 기록!' : ` (${fishData.c[i]}마리)`) + (mode === 'kingdom' ? ' · 코인 +5' : '') + (isNew && n === NF ? ' 🎉 도감 완성!' : ''));
      if (G.FishDex) G.FishDex.refresh();
      if (isNew && n === NF) G.FX.fireworks(P.x, P.y + 4, P.z, 10);
      stopFish();
    } else { SN().oops(); stopFish('앗, 너무 빨리 당겼어요! 물고기가 놀랐어요. 다시 던져요'); }
  }
  F.fishPress = function () {
    if (fish) { reel(); return; }
    const sp = waterSpot();
    if (sp) cast(sp); else G.toast('🎣 물을 바라보고 [낚시]를 눌러요');
  };
  function fishTick(dt, o) {
    // 잡은 물고기가 폴짝 날아와요
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]; f.t += dt / 0.75; const k = Math.min(1, f.t);
      f.g.position.set(f.sx + (P.x - f.sx) * k, f.sy + (P.y + 1.3 - f.sy) * k + Math.sin(k * Math.PI) * 2.2, f.sz + (P.z - f.sz) * k);
      f.g.rotation.x = k * 9; f.g.rotation.y = time * 6;
      if (f.t >= 1) { G.FX.pop(P.x, P.y + 1.3, P.z, 0xffe27a, 12, 2); G.scene.remove(f.g); flying.splice(i, 1); }
    }
    const b = $('bFish');
    if (mode === 'war' || o.cityView || !$('ctx').hidden) { b.hidden = true; if (fish && o.cityView) stopFish(); return; }
    if (fish) {
      if (Math.hypot(P.x - fish.px, P.z - fish.pz) > 4 || P.fly) { stopFish('낚싯줄을 걷었어요'); b.hidden = true; return; }
      fish.t -= dt;
      const bob = fish.st === 'bite' ? -0.14 + Math.sin(time * 30) * 0.05 : Math.sin(time * 3) * 0.04;
      bobber.position.set(fish.x, fish.y + bob, fish.z);
      if (fish.st === 'wait' && fish.t <= 0) { fish.st = 'bite'; fish.t = 1.5; bobber.userData.ex.visible = true; SN().bite(); G.FX.pop(fish.x, fish.y, fish.z, 0xffffff, 6, 1.2); }
      else if (fish.st === 'bite' && fish.t <= 0) { SN().oops(); stopFish('물고기가 도망갔어요~ 다시 던져요'); b.hidden = true; return; }
      // 낚싯줄: 내 오른손 앞 → 찌
      const d = new THREE.Vector3(); G.cam.getWorldDirection(d);
      const e = P.eye(), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw), a = line.geometry.attributes.position.array;
      a[0] = e.x + d.x * 0.8 + rx * 0.35; a[1] = e.y + d.y * 0.8 - 0.25; a[2] = e.z + d.z * 0.8 + rz * 0.35;
      a[3] = fish.x; a[4] = fish.y + bob + 0.25; a[5] = fish.z; line.geometry.attributes.position.needsUpdate = true;
      fishBtn(fish.st === 'bite' ? '❗ 지금 톡!' : '🎣 기다려요…', fish.st === 'bite' ? 'bite' : 'wait');
      return;
    }
    fishBtnT -= dt; if (fishBtnT > 0) return; fishBtnT = 0.2;
    if (waterSpot()) fishBtn('🎣 낚시', ''); else b.hidden = true;
  }

  // ================= 딩동 문과 초인종 =================
  // 문: 바라보고 [놓기](또는 아래 단추) → 열림↔닫힘. 왕국에서 형제 문은 못 열고 초인종만 눌러요
  // 초인종: 누르면 딩동! 형제 화면에 "딩동! ○○가 왔어요" (한 번 누르면 5초 쉬기)
  F.doorCells = function (x, y, z) {
    const a = [[x, y, z]];
    for (let yy = y - 1; yy >= 0 && W.isDoor(W.get(x, yy, z)); yy--) a.push([x, yy, z]);
    for (let yy = y + 1; yy < W.SY && W.isDoor(W.get(x, yy, z)); yy++) a.push([x, yy, z]);
    return a;
  };
  let bellCd = 0, useT = 0, useHit = null;
  const dingSeen = {};
  function toggleDoor(t) {
    const w = G.isProtected && G.isProtected(t.x, t.y, t.z);
    if (w) { G.toastOnce('doorno', '🚪 ' + name(w) + '네 문이라 열 수 없어요. 옆에 초인종이 있으면 눌러 봐요 🔔', 3); return; }
    const cells = F.doorCells(t.x, t.y, t.z), open = W.get(t.x, t.y, t.z) === B.DOOR;
    if (!open && cells.some(c => P.overlaps(c[0], c[1], c[2]))) { G.toastOnce('doorin', '문 가운데에 서 있으면 닫을 수 없어요. 한 걸음 비켜요', 2); return; }
    const v = open ? B.DOOR_OPEN : B.DOOR;
    for (const [x, y, z] of cells) { W.setBlock(x, y, z, v); G.Net.edit(x, y, z, v); }
    SN().door(open); G.queueSave && G.queueSave();
  }
  function ringBell(t) {
    if (bellCd > 0) { G.toastOnce('bellcd', '🔔 딩동 소리가 울리는 중… ' + Math.ceil(bellCd) + '초 뒤에 다시 눌러요', 1); return; }
    bellCd = 5; SN().dingdong();
    G.FX.pop(t.x + 0.5, t.y + 1, t.z + 0.5, 0xffe27a, 12, 2);
    const o = other(), mine = mode === 'kingdom' && G.isMine && G.isMine(t.x, t.y, t.z);
    if (mine) { G.toast('🔔 딩동! 우리 집 초인종이에요'); return; }
    if (!G.Net.peerOnline(o)) { G.toast('🔔 딩동! 그런데 ' + name(o) + '가 지금 없어요'); return; }
    G.Net.pub('ding/' + who, { from: who, to: o, x: t.x, y: t.y, z: t.z }, false);
    G.toast('🔔 딩동! ' + name(o) + '에게 알렸어요');
  }
  // 🔥 모닥불(camp.js) · 💥 대포(cannon.js): 바라보면 아래 단추로 써요
  // 🛋 가구(home.js) · 🍋 가판대(stall.js) 도 같은 방식이에요
  const ext = v => { for (const m of [G.Camp, G.Cannon, G.Furn, G.Stall, G.Party, G.Tune, G.Tug, G.Paint, G.Mugung, G.Sponge, G.Robot, G.Bowl, G.Pizza, G.Tower, G.Rope, G.Face, G.Stars, G.Frog, G.Relay, G.Mole, G.Jigsaw, G.Apple, G.Carol, G.Magic, G.Pattern, G.Scale, G.Cards, G.Sand, G.Diff, G.Tag, G.Marble, G.Claw, G.Rocket, G.Escape]) if (m && m.owns(v)) return m; return null; };
  // 바라보는 블록이 문·초인종이면 쓰고 true
  F.useBlock = function (t) {
    if (mode === 'war' || !t) return false;
    if ((G.Tug && G.Tug.busy()) || (G.Yard && G.Yard.busy()) || (G.Piggy && G.Piggy.busy())) return true; // 줄다리기·업힌 동안엔 다른 걸 안 써요
    const v = W.get(t.x, t.y, t.z);
    if (W.isDoor(v)) { toggleDoor(t); return true; }
    if (v === B.BELL) { ringBell(t); return true; }
    if (v === B.BUTTON) { pressButton(t); return true; }
    if (G.Brain && (v === B.QUIZ || v === B.POT)) return G.Brain.useBlock(t, v);
    if (G.Twin && (v === B.TWIN || W.isTank(v))) return G.Twin.useBlock(t, v);
    if (G.Zip && v === B.ZIP) return G.Zip.useBlock(t);
    const e = ext(v); if (e) return e.useBlock(t, v);
    return false;
  };
  F.onDing = function (d) {
    if (!d || d.to !== who || d.from === who || !G.Net.peerOnline(d.from)) return;
    const k = d.from + ':' + d.q; if (dingSeen[k]) return; dingSeen[k] = 1; // 중계 서버 4곳에서 같은 신호가 여러 번 와요
    SN().dingdong();
    if (W.inB(d.x | 0, d.y | 0, d.z | 0)) G.FX.pop((d.x | 0) + 0.5, (d.y | 0) + 1, (d.z | 0) + 0.5, 0xffe27a, 14, 2.2);
    const near = Math.hypot(P.x - d.x, P.z - d.z) < 24;
    G.toast('🔔 딩동! ' + name(d.from) + '가 ' + (near ? '왔어요! 문 열어 줄까요?' : '초인종을 눌렀어요! [메뉴] → ' + name(d.from) + ' 옆으로 가기'));
  };
  function useTick(dt, o) {
    bellCd = Math.max(0, bellCd - dt);
    const b = $('bUse'); if (!b) return;
    if (mode === 'war' || o.cityView || fish || !$('ctx').hidden || (G.Zip && G.Zip.riding()) || (G.Cannon && G.Cannon.busy()) || (G.Camp && G.Camp.busy()) || (G.Stall && G.Stall.busy()) || (G.Tug && G.Tug.busy()) || (G.Yard && G.Yard.busy()) || (G.Piggy && G.Piggy.busy())) { b.hidden = true; return; }
    useT -= dt;
    if (useT <= 0) {
      useT = 0.15; useHit = null;
      const d = new THREE.Vector3(); G.cam.getWorldDirection(d);
      const h = W.raycast(P.eye(), d, 6), v = h && W.get(h.x, h.y, h.z);
      if (h && (W.isDoor(v) || v === B.BELL || v === B.BUTTON || v === B.QUIZ || v === B.POT || v === B.TWIN || W.isTank(v) || v === B.ZIP || ext(v))) useHit = h;
    }
    if (!useHit) { b.hidden = true; return; }
    const v = W.get(useHit.x, useHit.y, useHit.z);
    const e = ext(v);
    const text = e ? e.label(useHit, v) : v === B.ZIP ? (G.Zip ? G.Zip.label(useHit) : '') : v === B.TWIN ? '🤝 같이 꾹!' : v === B.TANK ? '🐠 물고기 넣기' : W.isTank(v) ? '🐠 먹이 주기' : v === B.QUIZ ? (W.isOpenSecret(useHit.x, useHit.y, useHit.z) ? '' : '🧮 문제 풀기') : v === B.POT ? '🍳 요리하기' : v === B.BELL ? '🔔 딩동' : v === B.BUTTON ? '🔘 누르기' : v === B.DOOR ? '🚪 문 열기' : v === B.DOOR_OPEN ? '🚪 문 닫기' : '';
    if (!text) { b.hidden = true; return; }
    if (b.dataset.t !== text) { b.textContent = text; b.className = e ? e.cls : v === B.BELL ? 'bell' : v === B.BUTTON ? 'btn' : v === B.QUIZ ? 'quiz' : v === B.POT ? 'pot' : v === B.TWIN ? 'twin' : W.isTank(v) ? 'tank' : v === B.ZIP ? 'zip' : ''; b.dataset.t = text; }
    b.hidden = false; $('bFish').hidden = true;
  }
  $('bUse').addEventListener('click', e => { e.stopPropagation(); if (useHit) F.useBlock(useHit); useT = 0; });

  // ================= 🔘 단추와 비밀 벽 (왕국·창조) =================
  // 단추를 누르면 둘레(가로·세로 6칸, 위아래 4칸) 비밀 벽이 5초 동안 스르륵 사라져요. 블록은 그대로라 저장·형제 보호 규칙도 그대로예요
  // 형제 화면에도 같이 열려요(신호 'sec'). 사람이 그 칸에 서 있으면 닫히지 않아서 갇히지 않아요
  const SEC = { r: 6, ry: 4, open: 5, cd: 2 };
  const secOpen = new Map(); let btnCd = 0, secSoundT = 0;
  const secSeen = {};
  function openAround(x, y, z) {
    let n = 0;
    for (let dy = -SEC.ry; dy <= SEC.ry; dy++) for (let dx = -SEC.r; dx <= SEC.r; dx++) for (let dz = -SEC.r; dz <= SEC.r; dz++) {
      const X = x + dx, Y = y + dy, Z = z + dz;
      if (W.get(X, Y, Z) !== B.SECRET) continue;
      W.setSecret(X, Y, Z, true);
      const k = X + ',' + Y + ',' + Z, e = secOpen.get(k);
      if (e) e.t = SEC.open; else secOpen.set(k, { x: X, y: Y, z: Z, t: SEC.open });
      n++;
    }
    return n;
  }
  // 누가(나·형제) 그 칸에 있나요
  function someoneIn(x, y, z) {
    if (P.overlaps(x, y, z)) return true;
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w]; if (!p.online || !p.mesh || !p.mesh.visible) continue;
      if (Math.abs(p.x - (x + 0.5)) < 0.85 && Math.abs(p.z - (z + 0.5)) < 0.85 && y + 1 > p.y && y < p.y + 1.8) return true;
    }
    return false;
  }
  F.someoneIn = someoneIn;
  F.openSecretAround = openAround;
  function secTick(dt) {
    btnCd = Math.max(0, btnCd - dt); secSoundT -= dt;
    if (!secOpen.size) return;
    let closed = null;
    for (const [k, e] of secOpen) {
      e.t -= dt; if (e.t > 0) continue;
      if (W.get(e.x, e.y, e.z) !== B.SECRET) { secOpen.delete(k); continue; }
      if (someoneIn(e.x, e.y, e.z)) { e.t = 0.4; G.toastOnce('secin', '🤫 비밀 벽 자리에 서 있어서 문이 기다려 줘요', 4); continue; }
      W.setSecret(e.x, e.y, e.z, false); secOpen.delete(k); closed = e;
    }
    if (closed && secSoundT <= 0 && Math.hypot(P.x - closed.x, P.z - closed.z) < 20) { secSoundT = 1; SN().secret(false); }
  }
  function pressButton(t) {
    if (btnCd > 0) { G.toastOnce('btncd', '🔘 딸깍… ' + Math.ceil(btnCd) + '초 뒤에 다시 눌러요', 1); return; }
    btnCd = SEC.cd; SN().click();
    G.FX.pop(t.x + 0.5, t.y + 0.6, t.z + 0.5, 0xff6a5a, 8, 1.5);
    const n = openAround(t.x, t.y, t.z);
    if (!n) { G.toast('🔘 딸깍! 그런데 둘레 6칸 안에 비밀 벽이 없어요. [짓기 > 만들기]에서 비밀 벽을 만들어 놓아 봐요'); return; }
    SN().secret(true);
    G.toast('🔐 스르륵~ 비밀 벽 ' + n + '칸이 열렸어요! 5초 뒤에 다시 닫혀요');
    if (G.Net.peerOnline(other())) G.Net.pub('sec/' + who, { from: who, x: t.x, y: t.y, z: t.z }, false);
  }
  F.onSec = function (d) {
    if (!d || d.from === who || !G.Net.peerOnline(d.from) || mode === 'war') return;
    const k = d.from + ':' + d.q; if (secSeen[k]) return; secSeen[k] = 1; // 중계 서버 4곳에서 같은 신호가 여러 번 와요
    const x = d.x | 0, y = d.y | 0, z = d.z | 0; if (!W.inB(x, y, z)) return;
    const n = openAround(x, y, z);
    if (n && Math.hypot(P.x - x, P.z - z) < 24) { SN().secret(true); G.toastOnce('secby', '🔐 ' + name(d.from) + '가 단추를 눌러서 비밀 벽이 열렸어요!', 3); }
  };

  // ================= ⛏ 반짝 광석 도감 (왕국) =================
  // 땅 3~7칸 아래 돌 사이에 금·수정·루비 광석이 숨어 있어요. 처음엔 두 번째 돌에서 꼭 하나, 그 뒤로도 돌 12개 안에 꼭 하나 나와요
  const ORES = [{ b: B.GOLD, n: '금', e: '🟡', c: 0xf2c230 }, { b: B.CRYSTAL, n: '수정', e: '🟣', c: 0xb26cf0 }, { b: B.RUBY, n: '루비', e: '🔴', c: 0xe8344a }];
  let oreData = null;
  const oreLoad = () => { const d = ls.get('jc-ore-' + who) || {}; oreData = { c: [0, 1, 2].map(i => (d.c && d.c[i]) | 0), s: d.s | 0 }; };
  const oreSave = () => ls.set('jc-ore-' + who, oreData);
  const oreN = () => oreData ? oreData.c.filter(v => v > 0).length : 0;
  F.stoneDug = function () {
    if (mode !== 'kingdom' || !oreData) return 0;
    oreData.s++;
    const total = oreData.c.reduce((a, b) => a + b, 0);
    if ((total === 0 && oreData.s >= 2) || oreData.s >= 12) { oreData.s = 0; oreSave(); return ORES[Math.random() * 3 | 0].b; }
    oreSave(); return 0;
  };
  F.oreFound = function (gem, t) {
    const i = ORES.findIndex(o => o.b === gem); if (i < 0 || !oreData) return;
    const o = ORES[i], isNew = !oreData.c[i];
    oreData.c[i]++; oreData.s = 0; oreSave();
    SN().gem();
    G.FX.pop(t.x + 0.5, t.y + 0.5, t.z + 0.5, o.c, 18, 2.6); G.FX.pop(t.x + 0.5, t.y + 0.5, t.z + 0.5, 0xffffff, 8, 1.8);
    const n = oreN();
    G.toast(`⛏ 반짝! ${o.e} ${o.n}${o.n === '금' ? '이' : '가'} 나왔어요!` + (isNew ? ` 새 광석! 광석 도감 ${n}/3` : ` (${oreData.c[i]}개째)`) + (isNew && n === 3 ? ' 🎉 도감 완성!' : '') + (isNew && n === 1 ? ' · 보석은 [선물]로 형제에게 보낼 수 있어요' : ''));
    if (isNew && n === 3) G.FX.fireworks(P.x, P.y + 4, P.z, 8);
  };
  function oreDex() {
    if (mode !== 'kingdom' || !oreData) return '';
    return `<p class="gh">⛏ 내 광석 도감 ${oreN()}/3 <small>땅을 3칸 넘게 파 내려가 봐요</small></p><div class="dex">` + ORES.map((o, i) => oreData.c[i]
      ? `<span class="fd"><i style="background:#${o.c.toString(16).padStart(6, '0')}"></i>${o.n}<b>${oreData.c[i]}</b></span>`
      : `<span class="fd no">❓ ???</span>`).join('') + '</div>';
  }

  // ================= 😀 머리 위 그림 뿅 (세 세계) =================
  // [😀] → 6개 중 하나를 고르면 내 머리 위에 큰 그림이 3초 뿅 + 깡충! 형제 화면에도 보여요 (놀리는 그림은 없어요)
  const EMO = [['❤️', '하트'], ['👍', '최고'], ['😄', '웃음'], ['😮', '놀람'], ['⭐', '별'], ['😴', '졸려']];
  const emoTex = {}; let emoCd = 0, myEmo = null;
  const emoSeen = {};
  function emoSprite(i) {
    if (!emoTex[i]) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 6;
      g.beginPath(); g.arc(64, 60, 52, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(52, 108); g.lineTo(64, 126); g.lineTo(76, 108); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff8ec'; g.fillRect(50, 100, 28, 10);
      g.font = '68px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EMO[i][0], 64, 64);
      emoTex[i] = new THREE.CanvasTexture(c);
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex[i], depthTest: false, fog: false, transparent: true }));
    sp.scale.set(1.15, 1.15, 1); sp.renderOrder = 13; return sp;
  }
  // 아바타 머리 위에 붙였다가 3초 뒤 떼요
  function showEmo(holder, i) {
    if (!holder) return;
    if (holder.userData.emo) { holder.remove(holder.userData.emo.sp); holder.userData.emo.sp.material.dispose(); }
    const sp = emoSprite(i); sp.position.y = 3.2; holder.add(sp);
    holder.userData.emo = { sp, t: 3 };
  }
  function emoTickOne(holder, dt) {
    const e = holder && holder.userData.emo; if (!e) return 0;
    e.t -= dt;
    const k = Math.min(1, (3 - e.t) / 0.25), s = 1.15 * (k < 1 ? k * 1.2 : 1 + Math.max(0, Math.sin((3 - e.t) * 10)) * 0.08 * Math.max(0, e.t - 2));
    e.sp.scale.set(s, s, 1); e.sp.position.y = 3.2 + Math.sin((3 - e.t) * 3) * 0.06;
    if (e.t < 0.4) e.sp.material.opacity = Math.max(0, e.t / 0.4);
    if (e.t <= 0) { holder.remove(e.sp); e.sp.material.dispose(); holder.userData.emo = null; return 0; }
    return e.t > 2.2 ? Math.abs(Math.sin((3 - e.t) * Math.PI * 2.5)) * 0.45 : 0; // 처음 0.8초 깡충깡충
  }
  function sendEmo(i) {
    if (emoCd > 0) { G.toastOnce('emocd', '😀 ' + Math.ceil(emoCd) + '초 뒤에 또 보낼 수 있어요', 1); return; }
    emoCd = 3; $('emoBox').hidden = true;
    SN().pop();
    showEmo(G.meModel, i);
    const el = $('emoMe'); el.textContent = EMO[i][0]; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    myEmo = 0.8; // 내 화면도 살짝 깡충
    const o = other(), on = G.Net.peerOnline(o);
    if (on) G.Net.pub('emo/' + who, { from: who, e: i }, false);
    G.toastOnce('emosent', on ? EMO[i][0] + ' ' + name(o) + ' 화면에도 내 머리 위에 보여요!' : EMO[i][0] + ' ' + name(o) + '가 들어오면 같이 볼 수 있어요', 1.5);
  }
  F.onEmo = function (d) {
    if (!d || d.from === who || !G.Net.peerOnline(d.from)) return;
    const k = d.from + ':' + d.q; if (emoSeen[k]) return; emoSeen[k] = 1;
    const i = Math.max(0, Math.min(EMO.length - 1, d.e | 0)), p = G.Net.peers[d.from];
    if (!p || !p.mesh) return;
    showEmo(p.mesh, i); SN().pop();
    const far = !p.mesh.visible || Math.hypot(p.x - P.x, p.z - P.z) > 18;
    G.toastOnce('emoby', EMO[i][0] + ' ' + name(d.from) + (far ? '가 ' + EMO[i][1] + ' 그림을 보냈어요!' : '!'), far ? 1.5 : 0.8);
  };
  function emoTick(dt) {
    emoCd = Math.max(0, emoCd - dt);
    emoTickOne(G.meModel, dt);
    for (const w in G.Net.peers) { const p = G.Net.peers[w]; if (!p.mesh) continue; const hop = emoTickOne(p.mesh, dt); if (hop) p.mesh.position.y = p.y + hop; }
    if (myEmo > 0) { myEmo -= dt; P.emoHop = Math.abs(Math.sin((0.8 - myEmo) * Math.PI * 2.5)) * 0.12; } else P.emoHop = 0;
  }
  $('emoBox').innerHTML = EMO.map(([e, n], i) => `<button data-e="${i}"><span>${e}</span><small>${n}</small></button>`).join('');
  $('emoBox').addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-e]'); if (b) sendEmo(+b.dataset.e); });
  $('bEmo').addEventListener('click', e => { e.stopPropagation(); const box = $('emoBox'); box.hidden = !box.hidden; if (!box.hidden && document.exitPointerLock) document.exitPointerLock(); });

  // ================= 🚩 우리 마을 깃발 그리기 (왕국) =================
  // 가로 10 × 세로 6 칸에 색을 톡톡! 내 성·경비탑·광장 깃대에서 펄럭이고 형제 화면에도 보여요 (형제 깃발은 보기만)
  const FLAG_W = 10, FLAG_H = 6;
  F.FLAG_COLS = ['#ffffff', '#e74c3c', '#f39c12', '#f7d038', '#2ecc71', '#5fd3ee', '#2f6fd6', '#9b59b6', '#ff7eb6', '#222222'];
  const FLAG_NAMES = ['하양', '빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍', '검정'];
  F.myFlag = () => (who ? G.Net.okFlag(ls.get('jc-flag-' + who)) : null);
  F.flagOf = w => (w === who ? F.myFlag() : G.Net.peers[w] ? G.Net.peers[w].fl || null : null);
  // 처음 그림: 진혁이는 파랑, 진율이는 분홍 바탕에 노란 별 모양
  function flagStart() {
    const bg = who === 'jy' ? 8 : 6, a = [];
    for (let y = 0; y < FLAG_H; y++) for (let x = 0; x < FLAG_W; x++) {
      const star = (y === 1 && x === 4) || (y === 2 && x >= 2 && x <= 6) || (y === 3 && x >= 3 && x <= 5) || (y === 4 && (x === 3 || x === 5));
      a.push(star ? 3 : bg);
    }
    return a.join('');
  }
  let flagDraft = null, flagPen = 1, flagDrag = false;
  function flagRender() {
    const g = $('flagGrid');
    g.innerHTML = [...flagDraft].map((c, i) => `<i data-i="${i}" style="background:${F.FLAG_COLS[c]}"></i>`).join('');
    $('flagPal').innerHTML = F.FLAG_COLS.map((c, i) => `<button data-c="${i}" class="${i === flagPen ? 'on' : ''}" style="background:${c}" aria-label="${FLAG_NAMES[i]}"></button>`).join('');
    const o = other(), of = F.flagOf(o);
    $('flagFriend').innerHTML = of ? `${name(o)} 깃발 <span class="mini">${[...of].map(c => `<i style="background:${F.FLAG_COLS[c]}"></i>`).join('')}</span>` : '';
  }
  function flagPaint(el) {
    const i = el && el.dataset && el.dataset.i; if (i == null) return;
    if (flagDraft[i] === String(flagPen)) return;
    flagDraft = flagDraft.slice(0, +i) + flagPen + flagDraft.slice(+i + 1);
    el.style.background = F.FLAG_COLS[flagPen];
    SN().note(flagPen % 7, 0.35);
  }
  F.openFlag = function () {
    if (mode !== 'kingdom') return;
    flagDraft = F.myFlag() || flagStart(); flagRender();
    $('flagBox').hidden = false;
  };
  const fg = $('flagGrid');
  fg.addEventListener('pointerdown', e => { e.preventDefault(); flagDrag = true; try { fg.setPointerCapture(e.pointerId); } catch (x) { } flagPaint(e.target); });
  fg.addEventListener('pointermove', e => { if (flagDrag) flagPaint(document.elementFromPoint(e.clientX, e.clientY)); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => fg.addEventListener(ev, () => { flagDrag = false; }));
  $('flagPal').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; flagPen = +b.dataset.c; $('flagPal').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  $('flagClear').addEventListener('click', () => { flagDraft = '0'.repeat(FLAG_W * FLAG_H); flagRender(); });
  $('flagReset').addEventListener('click', () => { flagDraft = flagStart(); flagRender(); });
  $('flagClose').addEventListener('click', () => { $('flagBox').hidden = true; });
  $('flagSave').addEventListener('click', () => {
    ls.set('jc-flag-' + who, flagDraft); G.Net.dirty();
    $('flagBox').hidden = true; SN().yay();
    G.toast('🚩 우리 마을 깃발 완성! 광장 깃대·성·경비탑에서 펄럭여요' + (G.Net.peerOnline(other()) ? '. ' + name(other()) + '도 볼 수 있어요' : ''));
    G.Deco && G.Deco.refresh && G.Deco.refresh();
  });
  $('flagBtn').addEventListener('click', () => F.openFlag());

  // ================= 시작 · 매 프레임 =================
  F.init = function (w, m) {
    who = w; mode = m;
    recs = ls.get('jc-course-' + who) || {};
    if (m !== 'war') { giftLoad(); badge(); }
    fishLoad(); oreLoad();
    petInit();
  };
  F.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (mode === 'kingdom') { petTick(dt, o); treasureTick(dt, o); }
    pawTick(dt);
    courseTick(dt, o);
    if (mode !== 'war') { soundTick(dt, o); fishTick(dt, o); }
    useTick(dt, o);
    if (mode !== 'war') secTick(dt);
    emoTick(dt);
    if (mode !== 'war') { outT -= dt; if (outT <= 0) { outT = 45; pubOut(); } }
    // 왕관: 도시 보기의 내 캐릭터 · 친구 캐릭터
    wearCrown(G.meModel, F.hasCrown());
    for (const w in G.Net.peers) { const p = G.Net.peers[w]; wearCrown(p.mesh, !!p.cr); }
  };
  F.debug = () => ({ tr, mail, out, course, recs, myDog: myDog && { x: myDog.x, z: myDog.z }, peerDogs: Object.keys(peerDogs) });

  // 함께하기 신호: 선물 상자 · 왕 슬라임
  G.Net.on('gift/', 'gift/+', d => F.onGift(d));
  G.Net.on('ding/', 'ding/+', d => F.onDing(d));
  G.Net.on('sec/', 'sec/+', d => F.onSec(d));
  G.Net.on('emo/', 'emo/+', d => F.onEmo(d));
  G.Net.on('boss/', 'boss/+', (d, rest) => G.Mon.onBoss(d, rest));
  G.Net.on('bhit/', 'bhit/+', (d, rest) => G.Mon.onBossHit(d, rest));
})(window.G);
