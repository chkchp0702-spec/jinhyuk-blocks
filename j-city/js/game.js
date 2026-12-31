// J-City — 화면, 낮·밤, 조작(PC·모바일), 짓기·철거, 도시 보기, 화면 UI, 저장
(function (G) {
  const W = G.W, P = G.P, C = G.City, M = G.Mon, DEFS = G.DEFS, B = W.B, INFO = W.INFO;
  const KEY = 'jcity_v3', OLDKEY = 'blockKingdom_v2', DAY = 240, NIGHT = 75;
  const $ = id => document.getElementById(id);
  let started = false, paused = false, cityView = false, build = null, time = 0;
  // 세계: 'kingdom' 왕국 만들기 / 'creative' 창조 세상 / 'war' 전쟁 세상
  let mode = null, pvp = false, coop = false;
  const KEYS = { kingdom: 'jcity_v3', creative: 'jcity_w2' };
  const isK = () => mode === 'kingdom';
  G.inf = () => mode !== 'kingdom';

  // ---------- 저장 불러오기 ----------
  const inv = G.inv = new Array(128).fill(0); // 블록 번호 0~127 (🧗 짚라인 기둥 76 · 🛋 가구 79~82 · 🍋 가판대 83)
  const START = { [B.PLANK]: 30, [B.BRICK]: 20, [B.LOG]: 12, [B.STONE]: 10, [B.ROAD]: 20 };
  // 누구인지(진혁이 jh: 서쪽 마을 / 진율이 jy: 동쪽 마을)
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let who = lsGet('jc-who'), save = null;
  const townIdx = w => (w === 'jy' ? 1 : 0);
  const townCenter = w => { const t = W.TOWNS[townIdx(w)]; return { x: t.x + W.TOWN / 2, z: t.z + W.TOWN / 2 }; };
  // 예전(96칸 세상) 저장을 내 마을 자리로 옮기기
  function migrate(o, t) {
    const e = {};
    for (const k in (o.e || {})) { const [x, y, z] = k.split(',').map(Number); e[(x + t.x) + ',' + y + ',' + (z + t.z)] = o.e[k]; }
    const n = Object.assign({}, o, { e, blds: (o.blds || []).map(b => Object.assign({}, b, { x: b.x + t.x, z: b.z + t.z })) });
    if (o.p) n.p = [o.p[0] + t.x, o.p[1], o.p[2] + t.z, o.p[3], o.p[4]];
    return n;
  }
  // 창조 세상 넓히기(256 → 768, 9배): 예전 세상을 새 세상 한가운데로 옮겨요 (+256칸은 덩어리 16칸의 배수라 모양 그대로)
  const WIDE_OFF = 256;
  function widen(o, w) {
    const sh = e => { const n = {}; for (const k in (e || {})) { const [x, y, z] = k.split(',').map(Number); n[(x + WIDE_OFF) + ',' + y + ',' + (z + WIDE_OFF)] = e[k]; } return n; };
    const shB = l => (l || []).map(b => Object.assign({}, b, { x: b.x + WIDE_OFF, z: b.z + WIDE_OFF }));
    const n = Object.assign({}, o, { e: sh(o.e), blds: shB(o.blds), sz: W.SX });
    if (o.p) n.p = [o.p[0] + WIDE_OFF, o.p[1], o.p[2] + WIDE_OFF, o.p[3], o.p[4]];
    if (o.net) {
      const peers = {};
      for (const k in (o.net.peers || {})) peers[k] = Object.assign({}, o.net.peers[k], { ed: sh(o.net.peers[k].ed), blds: shB(o.net.peers[k].blds) });
      n.net = { myEd: sh(o.net.myEd), peers };
    }
    try {
      localStorage.setItem(KEYS.creative, JSON.stringify(n));
      // 점프 코스 내 기록(출발 깃발 자리로 기억)도 같이 옮겨요
      const ck = 'jc-course-' + w, rec = JSON.parse(lsGet(ck) || 'null');
      if (rec && typeof rec === 'object') localStorage.setItem(ck, JSON.stringify(sh(rec)));
    } catch (e) { }
    G.widened = true;
    return n;
  }
  function init(w, m, opt) {
    who = w; mode = m; pvp = !!(opt && opt.pvp); coop = !!(opt && opt.coop);
    W.configure(m); W.generate();
    document.body.dataset.mode = m;
    G.home = m === 'kingdom' ? townCenter(w) : m === 'creative' ? { x: W.SX / 2 + (w === 'jy' ? 6 : -6), z: W.SZ / 2 } : { x: 30, z: W.SZ / 2 };
    try { save = KEYS[m] ? JSON.parse(lsGet(KEYS[m]) || 'null') : null; } catch (e) { save = null; }
    if (save && save.who && save.who !== w) save = null;
    if (save && m === 'creative' && save.sz !== W.SX) save = widen(save, w);
    if (!save && m === 'kingdom') { let o = null; try { o = JSON.parse(lsGet(OLDKEY) || 'null'); } catch (e) { } if (o) { save = migrate(o, W.TOWNS[townIdx(w)]); G.migrated = true; } }
    if (save) {
      W.applyEdits(save.e || {});
      (save.inv || []).forEach((v, i) => { inv[i] = v | 0; });
      C.coins = save.coins ?? 60; C.food = save.food ?? 20; C.pop = save.pop | 0; C.blds = save.blds || [];
      C.stage = save.stage | 0; C.day = save.day || 1; C.t = save.t || 0;
      if (save.p) [P.x, P.y, P.z, P.yaw, P.pitch] = save.p; else P.spawn();
      P.hp = save.hp || P.maxHp;
      G.Net.load(save.net);
    } else { for (const k in START) inv[k] = START[k]; P.spawn(); }
    if (m !== 'kingdom') { C.t = 60; C.blds = save && save.blds || []; }
    if (m === 'war') { G.War.init({ pvp, coop, who: w }); const sp = G.War.spawnPoint(); P.spawn(sp.x, sp.z + (coop && w === 'jy' ? 3 : 0)); P.yaw = w === 'jy' && !coop ? Math.PI / 2 : -Math.PI / 2; }
    try { localStorage.setItem('jc-who', w); } catch (e) { }
    G.Fun.init(w, m);
    G.Play && G.Play.init(w, m);
    G.Brain && G.Brain.init(w, m);
    G.Twin && G.Twin.init(w, m);
    G.Zip && G.Zip.init(w, m);
    G.Camp && G.Camp.init(w, m);
    G.Cannon && G.Cannon.init(w, m);
    G.Furn && G.Furn.init(w, m);
    G.Stall && G.Stall.init(w, m);
    G.Party && G.Party.init(w, m);
    G.Tune && G.Tune.init(w, m);
    G.Tug && G.Tug.init(w, m);
    G.Piggy && G.Piggy.init(w, m);
    G.Paint && G.Paint.init(w, m);
    G.Mugung && G.Mugung.init(w, m);
    G.Sponge && G.Sponge.init(w, m);
    G.Robot && G.Robot.init(w, m);
    G.Bowl && G.Bowl.init(w, m);
    G.Pizza && G.Pizza.init(w, m);
    G.Rescue && G.Rescue.init(w, m);
    G.Bath && G.Bath.init(w, m);
    G.Ducks && G.Ducks.init(w, m);
    G.Egg && G.Egg.init(w, m);
    for (const k of ['Tower', 'Rope', 'Face', 'Cake', 'Stars', 'Frog', 'Relay', 'Mole', 'Detective', 'Frisbee', 'Jigsaw', 'Apple', 'Mail', 'Carol', 'Magic', 'Xmas', 'Clock', 'Pattern', 'Scale', 'Housewarm', 'Cards', 'Sand', 'Diff', 'Tag', 'Marble', 'Claw', 'Rocket', 'Leaves']) G[k] && G[k].init(w, m);
    G.Letter && G.Letter.init(w);
    G.Trick && G.Trick.init(w, m);
    G.Explore && G.Explore.init(w, m);
    G.Quest && G.Quest.start(w, m); // ⭐ 창조 세상 모험 임무·보물·별 조각 (quest.js)
    G.Net.start(w, m === 'kingdom' ? '' : m === 'creative' ? 'w6/' : coop ? 'w4/' : 'w3/');
  }
  const queue = [];
  G.queueOps = ops => { for (const o of ops) queue.push(o); };
  function flush() { while (queue.length) { const o = queue.shift(); W.setBlock(o[0], o[1], o[2], o[3]); } }
  function doSave() {
    flush();
    try {
      if (!who || !KEYS[mode]) return;
      localStorage.setItem(KEYS[mode], JSON.stringify({ who, sz: mode === 'creative' ? W.SX : undefined, net: G.Net.dump(), e: W.edits, inv, coins: C.coins, food: C.food, pop: C.pop, blds: C.blds.map(b => ({ t: b.t, x: b.x, z: b.z, y: b.y })), stage: C.stage, day: C.day, t: C.t, p: [P.x, P.y, P.z, P.yaw, P.pitch], hp: P.hp }));
    } catch (e) { }
  }
  let saveT = null;
  const queueSave = () => { clearTimeout(saveT); saveT = setTimeout(doSave, 1500); };
  G.queueSave = queueSave;

  // ---------- 3D 화면 ----------
  const cv = $('cv');
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = G.scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fd3ff);
  scene.fog = new THREE.Fog(0x8fd3ff, 30, 85);
  const cam = G.cam = new THREE.PerspectiveCamera(72, 1, 0.05, 400);
  cam.rotation.order = 'YXZ';
  const amb = new THREE.AmbientLight(0xffffff, 0.65), sunL = new THREE.DirectionalLight(0xffffff, 0.6);
  sunL.position.set(1, 2, 0.6); scene.add(amb, sunL);
  const matS = new THREE.MeshBasicMaterial({ map: G.atlas, vertexColors: true });
  // 밤 불빛: 유리창은 따뜻한 노란 불빛, 수정은 보랏빛, 금은 은은하게 반짝 (밤에만, 빛 받지 않고 스스로 빛나요)
  const nightU = { value: 0 };
  // 구름 그림자: 몽글몽글 그림자가 바람 따라 땅 위를 흘러가요 (낮에만, 꼭짓점에서만 계산해 픽셀마다 드는 비용은 곱하기 하나)
  const cloudU = { value: 0 }, cloudT = { value: 0 };
  matS.onBeforeCompile = sh => {
    sh.uniforms.uNight = nightU; sh.uniforms.uCloud = cloudU; sh.uniforms.uCT = cloudT;
    sh.vertexShader = 'uniform float uCloud; uniform float uCT; varying float vCS;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vCS = 1.0;
      if (uCloud > 0.0) {
        vec2 cw = (modelMatrix * vec4(transformed, 1.0)).xz * 0.05 + vec2(uCT * 0.06, uCT * 0.022);
        float cn = sin(cw.x) * sin(cw.y * 1.31 + 0.7) + 0.55 * sin(cw.x * 2.13 + cw.y * 1.7 + 1.3) * sin(cw.y * 2.37 - cw.x * 0.61);
        vCS = 1.0 - smoothstep(0.32, 0.72, cn) * uCloud;
      }`);
    sh.fragmentShader = 'uniform float uNight; varying float vCS;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
      gl_FragColor.rgb *= vCS;
      if (uNight > 0.0) {
        float gl = 0.0; vec3 gc = vec3(0.0);
        if (vUv.y > 0.875) { if (vUv.x > 0.625 && vUv.x < 0.6875) { gl = 1.0; gc = vec3(1.25, 0.95, 0.5); } }
        else if (vUv.y > 0.75) {
          if (vUv.x > 0.25 && vUv.x < 0.3125) { gl = 0.9; gc = vec3(1.0, 0.7, 1.3); }
          else if (vUv.x > 0.0625 && vUv.x < 0.125) { gl = 0.55; gc = vec3(1.1, 0.9, 0.45); }
        }
        if (gl > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(map, vUv).rgb * gc, gl * uNight);
      }
      #include <fog_fragment>`);
  };
  const matW = new THREE.MeshBasicMaterial({ map: G.atlas, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false });
  const meshes = {};
  function rebuild(k) {
    const [cx, cz] = k.split(',').map(Number), g = W.buildChunk(cx, cz);
    if (meshes[k]) { scene.remove(meshes[k].s, meshes[k].w); meshes[k].s.geometry.dispose(); meshes[k].w.geometry.dispose(); }
    const s = new THREE.Mesh(g.solid, matS), w = new THREE.Mesh(g.water, matW); w.renderOrder = 2;
    w.visible = g.water.attributes.position.count > 0; s.matrixAutoUpdate = w.matrixAutoUpdate = false; // 물 없는 칸은 건너뛰고, 땅은 안 움직이니 계산도 안 해요(속도)
    meshes[k] = { s, w }; scene.add(s, w);
  }
  W.dirty.clear();
  // 가까운 땅만 그려요 (큰 세상이라 전부 그리면 느려요)
  function unload(k) { const m = meshes[k]; scene.remove(m.s, m.w); m.s.geometry.dispose(); m.w.geometry.dispose(); delete meshes[k]; }
  function stream(fx, fz, R, budget) {
    const cx0 = Math.floor(fx / W.CH), cz0 = Math.floor(fz / W.CH);
    for (const k in meshes) { const [a, b] = k.split(',').map(Number); if (Math.max(Math.abs(a - cx0), Math.abs(b - cz0)) > R + 1) unload(k); }
    const want = [];
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      const a = cx0 + dx, b = cz0 + dz;
      if (a < 0 || b < 0 || a >= W.NCX || b >= W.NCZ || meshes[a + ',' + b]) continue;
      want.push([dx * dx + dz * dz, a + ',' + b]);
    }
    want.sort((p, q) => p[0] - q[0]);
    for (let i = 0; i < Math.min(budget, want.length); i++) rebuild(want[i][1]);
  }
  // 하늘: 해, 달, 별, 구름
  // 해: 둥근 빛 원판 + 둘레 빛무리 / 달: 달 토끼 + 은은한 빛무리 (캔버스로 그려요)
  function skyTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); }
  const sunTex = skyTex(x => {
    let g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.3, 'rgba(255,246,190,1)'); g.addColorStop(0.36, 'rgba(255,222,120,0.75)');
    g.addColorStop(0.55, 'rgba(255,200,90,0.25)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  });
  const moonTex = G.Carnival.moonTexture(); // 떡방아 찧는 달 토끼 (carnival.js)
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false }));
  scene.add(sun, moon);
  const starG = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 400; i++) { const a = Math.random() * Math.PI * 2, b = Math.random() * 1.3 + 0.15; sp.push(Math.cos(a) * Math.cos(b) * 180, Math.sin(b) * 180, Math.sin(a) * Math.cos(b) * 180); }
  starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true }));
  scene.add(stars);
  // 그라데이션 하늘·두툼한 구름·발밑 그림자·반짝이 (fx.js)
  G.FX.init(scene); G.Nature.init(scene); G.Life.init(scene); G.Weather.init(scene); G.Deco.init(scene); G.Splash.init(scene); G.Garden.init(scene); G.Voyage.init(scene); G.Harbor.init(scene); G.Pals.init(scene); G.Critters.init(scene); G.Blossom.init(scene); G.Glimmer.init(scene); G.Cozy.init(scene); G.Breeze.init(scene); G.Wonder.init(scene); G.Meadow.init(scene); G.Grove.init(scene); G.Frolic.init(scene); G.Hillside.init(scene); G.Festival.init(scene); G.Carnival.init(scene); G.Skyrail.init(scene); G.Dragon.init(scene); G.Parade.init(scene); G.Treetop.init(scene); G.Battle.init(scene); G.Skyisle.init(scene); G.Dino.init(scene); G.Volley.init(scene); G.Coaster.init(scene); G.Unicorn.init(scene); G.Firebird.init(scene); G.Hotspring.init(scene); G.Runes.init(scene); G.Sweets.init(scene); G.Toytown.init(scene); G.Rainbow.init(scene); G.Swing.init(scene); G.Gala.init(scene); G.Mill.init(scene); G.Gold.init(scene); G.Eve.init(scene); G.Merry.init(scene); G.Drift.init(scene); G.Melody.init(scene); G.Reel.init(scene); G.Peak.init(scene); G.Relic.init(scene); G.Wander.init(scene); G.Temple.init(scene); G.River.init(scene); G.Welcome.init(scene); G.Jolly.init(scene); G.Romp.init(scene); G.Snooze.init(scene); G.Twinkle.init(scene); G.Carnival.slim(scene); scene.background = null;
  G.Ride && G.Ride.init(scene, cam);
  G.Quest && G.Quest.init(scene);
  const hl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)), new THREE.LineBasicMaterial({ color: 0x111111 }));
  hl.visible = false; scene.add(hl);
  G.Juice && G.Juice.init(scene, cam, hl); // ✋ 손에 든 블록·놓기 통·조각 (juice.js)
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x44ff66, transparent: true, opacity: 0.28, depthWrite: false });
  const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ghostMat);
  ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffffff })));
  ghost.visible = false; ghost.renderOrder = 5; scene.add(ghost);
  // 도시 보기에서 보이는 내 캐릭터
  const me = new THREE.Group();
  // 모양은 G.Looks 가 넣어요 (내가 진혁이/진율이인지에 따라 모자·옷 색)
  me.visible = false; scene.add(me); G.meModel = me;

  function resize() { const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  // ---------- 알림 ----------
  let popT = null;
  G.toast = function (msg) { const el = $('pop'); el.textContent = msg; el.classList.add('show'); clearTimeout(popT); popT = setTimeout(() => el.classList.remove('show'), 2200); };
  const onceT = {};
  G.toastOnce = (k, msg, sec) => { if ((onceT[k] || 0) > time) return; onceT[k] = time + sec; G.toast(msg); };
  // 😴 침대(home.js): 지금 밤인가요 · 밤 건너뛰기(아침 선물은 그대로 받아요)
  let mood = 0; G.mood = () => mood; G.setMood = m => { mood = m | 0; }; // 창조 세상 시간: 0 낮 · 1 노을 · 2 밤
  G.isNight = () => isK() && C.t >= DAY;
  G.skipNight = () => { if (!isK() || C.t >= DAY + NIGHT || C.t < DAY) return false; C.t = DAY + NIGHT - 0.01; return true; };
  G.hurt = () => { const f = $('flash'); f.style.background = 'rgba(220,40,40,.35)'; f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 160); };
  function die() {
    const lost = Math.floor(C.coins * 0.1); C.coins -= lost; P.hp = P.maxHp;
    const bed = G.Furn && G.Furn.respawn(); if (!bed) P.spawn();
    G.toast('쓰러졌어요! ' + (bed ? '🛏 내 침대' : '광장') + '에서 다시 시작해요 (코인 -' + lost + ')');
  }

  // ---------- 블록 줄(핫바) ----------
  document.documentElement.style.setProperty('--atlas', `url(${G.atlasURL})`);
  // 블록 그림: 칸 번호(--c, --r)만 넘기고 크기는 CSS(--s)가 정해요 → 어떤 크기에서도 정확한 무늬
  const sw = (b, face) => { const t = INFO[b].t[face ?? 1]; return `<i class="sw" style="--c:${t % 16};--r:${Math.floor(t / 16)}"></i>`; };
  // 블록 칸 순서는 항상 같아요 (없는 블록은 흐리게)
  const PLACEABLE = [B.GRASS, B.DIRT, B.STONE, B.SAND, B.WATER, B.LOG, B.LEAF, B.PLANK, B.BRICK, B.COBBLE, B.GLASS, B.WALL, B.ROOF, B.ROAD, B.HAY, B.METAL, B.GOLD, B.FARM, B.CRYSTAL, B.RUBY];
  // 물은 어느 세계든 무한, 창조·전쟁 세상은 모든 블록이 무한
  const infB = i => i === B.WATER || G.inf();
  // 🌈 색 블록 10가지는 개수를 같이 써요 (왕국: "색 블록 n개"로 아무 색이나 놓아요)
  const ik = i => W.isColor(i) ? B.COLOR : i;
  G.invKey = ik;
  const cnt = i => infB(i) ? '∞' : inv[ik(i)] > 999 ? '999+' : inv[ik(i)];
  let sel = B.PLANK, barList = [], colorSel = B.COLOR + 1;
  function renderBar() {
    if (W.isColor(sel)) colorSel = sel;
    barList = mode === 'creative' ? PLACEABLE.concat([colorSel, B.DOOR, B.BELL, B.LIFT, B.ZIP, B.CAMP, B.CANNON, B.BED, B.CHAIR, B.TABLE, B.SHELF, B.BUTTON, B.SECRET, B.TWIN, B.QUIZ, B.POT, B.TANK, B.START, B.FINISH, B.DICE, B.BD_A, B.BD_FWD, B.BD_AGAIN, B.BD_GOAL, B.BOUNCE, B.ICE, 23, 24, 25, 26, 27, 28, 29, B.TUNE]) : PLACEABLE.concat([colorSel, B.BOUNCE, B.ICE, B.DOOR, B.BELL, B.LIFT, B.ZIP, B.CAMP, B.CANNON, B.BED, B.CHAIR, B.TABLE, B.SHELF, B.STALL, B.PINATA, B.BUTTON, B.SECRET, B.TWIN, B.QUIZ, B.POT, B.TANK]);
    const html = barList.map((i, n) => `<button class="slot${i === sel ? ' on' : ''}${inv[ik(i)] > 0 || infB(i) ? '' : ' empty'}${W.isColor(i) ? ' rb' : i === B.SECRET ? ' sec' : i === B.QUIZ ? ' qz' : i === B.TWIN ? ' tw' : ''}" data-i="${i}" aria-label="${INFO[i].name}">${sw(i, i === B.FARM ? 0 : 1)}<b>${cnt(i)}</b>${n < 9 ? `<em>${n + 1}</em>` : ''}</button>`).join('');
    if ($('bar').dataset.h !== html) { $('bar').innerHTML = html; $('bar').dataset.h = html; }
    $('selname').textContent = INFO[sel].name + (infB(sel) ? ' · 무한' : ' ' + inv[ik(sel)] + '개') + (W.isColor(sel) ? ' · 🌈 한 번 더 누르면 색 고르기' : '');
  }
  // 🌈 색 고르기 창 (깃발 그리기와 같은 10색)
  function colorPick(show) {
    const el = $('colorPick');
    if (!show) { el.hidden = true; return; }
    el.innerHTML = G.COLOR_HEX.map((c, i) => `<button data-c="${i}" class="${B.COLOR + i === sel ? 'on' : ''}" style="background:#${c.toString(16).padStart(6, '0')}" aria-label="${INFO[B.COLOR + i].name}"></button>`).join('');
    el.hidden = false;
  }
  $('colorPick').addEventListener('pointerdown', e => e.stopPropagation());
  $('colorPick').addEventListener('click', e => {
    e.stopPropagation(); const b = e.target.closest('[data-c]'); if (!b) return;
    sel = colorSel = B.COLOR + +b.dataset.c; colorPick(false); renderBar();
    G.Snd && G.Snd.note && G.Snd.note(+b.dataset.c % 7, 0.35);
    G.toastOnce('colorhelp', '🌈 ' + INFO[sel].name + '! 형제랑 커다란 그림을 블록으로 같이 만들어 봐요', 60);
  });
  let barDrag = null;
  $('bar').addEventListener('pointerdown', e => { barDrag = { x: e.clientX, s: e.target.closest('.slot') }; e.stopPropagation(); });
  $('bar').addEventListener('pointerup', e => {
    if (barDrag && barDrag.s && Math.abs(e.clientX - barDrag.x) < 8) {
      const i = +barDrag.s.dataset.i, again = i === sel;
      sel = i; renderBar(); const el = barDrag.s; el && el.scrollIntoView && el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (W.isColor(i)) colorPick(again || $('colorPick').hidden ? true : false); else colorPick(false);
    }
    barDrag = null;
  });

  // ---------- 건물 짓기 / 철거 ----------
  const costText = c => [c.c ? '코인 ' + c.c : '', c.w ? '통나무 ' + c.w : '', c.s ? '돌 ' + c.s : ''].filter(Boolean).join(' · ') || '무료';
  const canAfford = d => G.inf() || C.coins >= (d.cost.c || 0) && inv[B.LOG] >= (d.cost.w || 0) && inv[B.STONE] >= (d.cost.s || 0);
  function lack(d) {
    const m = [], c = d.cost;
    if (C.coins < (c.c || 0)) m.push('코인 ' + Math.ceil(c.c - C.coins));
    if (inv[B.LOG] < (c.w || 0)) m.push('통나무 ' + (c.w - inv[B.LOG]));
    if (inv[B.STONE] < (c.s || 0)) m.push('돌 ' + (c.s - inv[B.STONE]));
    return m.join(', ') + '개가 더 필요해요';
  }
  function fits(type, x0, z0) {
    const d = DEFS[type];
    if (x0 < 1 || z0 < 1 || x0 + d.w > W.SX - 1 || z0 + d.d > W.SZ - 1) return false;
    for (const b of C.blds.concat(G.Net.allBlds())) { const e = DEFS[b.t]; if (x0 < b.x + e.w && x0 + d.w > b.x && z0 < b.z + e.d && z0 + d.d > b.z) return false; }
    return true;
  }
  const playerIn = (type, x0, z0) => { const d = DEFS[type]; return P.x > x0 - 0.4 && P.x < x0 + d.w + 0.4 && P.z > z0 - 0.4 && P.z < z0 + d.d + 0.4; };
  const bldAt = (x, z) => C.blds.find(b => x >= b.x && x < b.x + DEFS[b.t].w && z >= b.z && z < b.z + DEFS[b.t].d);
  function tryBuild(type, x0, z0) {
    const d = DEFS[type];
    if (!fits(type, x0, z0)) { G.toast('여기엔 지을 수 없어요. 다른 건물과 겹쳐요'); return; }
    if (!cityView && playerIn(type, x0, z0)) { G.toast('너무 가까워요! 조금 뒤로 가서 지어요'); return; }
    if (!canAfford(d)) { G.toast(d.n + ': ' + lack(d)); return; }
    if (isK()) { const by = W.ground(x0 + (d.w >> 1), z0 + (d.d >> 1)) + 1; for (let x = x0; x < x0 + d.w; x++) for (let z = z0; z < z0 + d.d; z++) for (let y = by - 1; y <= by + d.h + 3; y++) { const w = G.isProtected(x, y, z); if (w) { G.toast(G.Net.name(w) + '가 만든 블록이 있어서 여기엔 못 지어요'); return; } } }
    if (!G.inf()) { C.coins -= d.cost.c || 0; inv[B.LOG] -= d.cost.w || 0; inv[B.STONE] -= d.cost.s || 0; }
    const r = G.Bld.plan(type, x0, z0);
    G.queueOps(r.ops); C.blds.push(r.rec); C.s = C.stats(); G.Net.dirty();
    G.toast(d.n + ' 짓는 중! 뚝딱뚝딱');
    G.FX.sparkle(x0, r.rec.y != null ? r.rec.y : W.ground(x0 + (d.w >> 1), z0 + (d.d >> 1)) + 1, z0, d.w, d.d);
    if (cityView && C.blds.length === 1) G.toastOnce('first', '주민이 오면 세금을 내요. 농장과 우물도 지어요!', 99);
    renderBar(); queueSave(); updateHud();
  }
  let armed = null;
  function demolish(b) {
    const d = DEFS[b.t];
    G.queueOps(G.Bld.unplan(b));
    C.blds.splice(C.blds.indexOf(b), 1); G.Net.dirty();
    const back = G.inf() ? 0 : Math.floor((d.cost.c || 0) / 2); C.coins += back;
    C.s = C.stats(); if (C.pop > C.s.home) C.pop = C.s.home; C.syncWalkers();
    G.toast(d.n + ' 철거! 코인 +' + back + ' 돌려받았어요'); armed = null; queueSave();
  }
  function demolishAction(b) {
    if (!b) { G.toast('건물을 골라요'); return; }
    if (armed === b) demolish(b); else { armed = b; G.toast(DEFS[b.t].n + ': 한 번 더 누르면 철거해요'); }
  }
  function setBuild(b) {
    build = b; armed = null; ghostAt = null;
    if (b && G.Play) G.Play.stampStop();
    $('buildBar').hidden = !b;
    if (b) $('buildTxt').textContent = b.demolish ? '철거: 건물을 ' + (cityView ? '눌러요' : '보고 [놓기]') : DEFS[b.type].n + ' 짓기: ' + (cityView ? '땅을 두 번 눌러요' : '땅을 보고 [놓기]');
  }

  // ---------- 짓기 상점 / 만들기 ----------
  const RECIPES = [
    { o: B.PLANK, n: 4, need: { [B.LOG]: 1 } }, { o: B.BRICK, n: 2, need: { [B.STONE]: 2 } }, { o: B.COBBLE, n: 2, need: { [B.STONE]: 1 } },
    { o: B.ROAD, n: 4, need: { [B.STONE]: 1 } }, { o: B.GLASS, n: 1, need: { [B.SAND]: 2 } }, { o: B.WALL, n: 4, need: { [B.SAND]: 1, [B.STONE]: 1 } },
    { o: B.ROOF, n: 4, need: { [B.BRICK]: 2 } }, { o: B.HAY, n: 2, need: { [B.LEAF]: 2 } }, { o: B.METAL, n: 2, coin: 20, need: { [B.STONE]: 2 } },
    { o: B.GOLD, n: 1, coin: 30, need: {} }, { o: B.CRYSTAL, n: 1, coin: 50, need: {} }, { o: B.BOUNCE, n: 2, coin: 10, need: { [B.HAY]: 2 } },
    { o: B.DOOR, n: 1, need: { [B.PLANK]: 4 } }, { o: B.BELL, n: 1, coin: 10, need: { [B.BRICK]: 1 } },
    { o: B.LIFT, n: 2, coin: 10, need: { [B.METAL]: 1 } }, { o: B.ICE, n: 4, coin: 5, need: { [B.GLASS]: 1 } },
    { o: B.BUTTON, n: 2, need: { [B.STONE]: 1 } }, { o: B.SECRET, n: 4, coin: 5, need: { [B.BRICK]: 4 } },
    { o: B.QUIZ, n: 1, coin: 5, need: { [B.PLANK]: 4 }, tip: '문제를 맞혀야 열리는 문이에요' }, { o: B.POT, n: 1, need: { [B.METAL]: 1, [B.STONE]: 2 }, tip: '잡은 물고기로 마법 요리를 해요' },
    { o: B.TWIN, n: 2, need: { [B.STONE]: 1, [B.GOLD]: 1 }, tip: '형제가 5초 안에 같이 눌러야 비밀 벽이 열려요' }, { o: B.TANK, n: 1, coin: 5, need: { [B.GLASS]: 2 }, tip: '잡은 물고기를 넣으면 헤엄쳐요' },
    { o: B.ZIP, n: 2, coin: 5, need: { [B.LOG]: 2 }, tip: '높은 곳·낮은 곳에 하나씩 놓으면 줄이 이어져서 슝~ 타요' },
    { o: B.CAMP, n: 1, need: { [B.LOG]: 3, [B.STONE]: 2 }, tip: '밤에 슬라임이 6칸 안으로 못 와요. 마시멜로도 구워요' },
    { o: B.CANNON, n: 1, coin: 10, need: { [B.STONE]: 3, [B.LOG]: 2 }, tip: '타고 슝~ 날아가요! 형제 마을까지 한 방에' },
    { o: B.BED, n: 1, need: { [B.PLANK]: 3, [B.HAY]: 1 }, tip: '😴 밤에 누우면 아침으로 슝! 쓰러지면 내 침대에서 일어나요' },
    { o: B.CHAIR, n: 2, need: { [B.PLANK]: 2 }, tip: '🪑 바라보고 앉아요. 형제랑 나란히!' },
    { o: B.TABLE, n: 1, need: { [B.PLANK]: 2 }, tip: '체크 식탁보 탁자 (꾸미기)' },
    { o: B.SHELF, n: 1, need: { [B.PLANK]: 3 }, tip: '알록달록 책이 꽂힌 책장 (꾸미기)' },
    { o: B.STALL, n: 1, coin: 5, need: { [B.PLANK]: 3 }, tip: '🍋 물고기·요리를 올리면 주민 손님이 사 가요!' },
    { o: B.PINATA, n: 1, coin: 20, need: {}, ok: () => !G.Party || G.Party.canBuyPinata(), made: () => G.Party && G.Party.boughtPinata(), get tip() { return '🪅 15번 치면 팡! 사탕 코인 30 · 형제랑 같이 치면 둘 다 60! (오늘 ' + (G.Party ? G.Party.pinataLeft() : 3) + '개 더 살 수 있어요)'; } },
    { o: B.COLOR, n: 4, coin: 2, need: { [B.WALL]: 1 }, label: '🌈 색 블록', tip: '블록 줄 🌈 칸에서 10가지 색 중 골라 놓아요' }];
  const canCraft = r => (!r.ok || r.ok()) && C.coins >= (r.coin || 0) && Object.entries(r.need).every(([k, v]) => inv[k] >= v);
  let shopTab = 'b';
  function renderShop() {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === shopTab));
    if (shopTab === 'b') {
      $('cards').innerHTML = Object.entries(DEFS).map(([k, d]) => {
        const lock = isK() && d.st > C.stage;
        return `<button class="card${lock ? ' lock' : ''}" data-k="${k}"><span class="ic">${d.blk.map(b => sw(b)).join('')}</span><b>${d.n}</b><small>${lock ? C.STAGES[d.st].n + '이 되면 열려요' : d.desc}</small><em class="${!lock && canAfford(d) ? '' : 'no'}">${G.inf() ? '무료' : costText(d.cost)}</em></button>`;
      }).join('') + `<button class="card" data-k="__demolish"><span class="ic">${sw(B.BRICK)}</span><b>철거하기</b><small>건물을 없애고 코인 절반을 돌려받아요</small><em>무료</em></button>`;
    } else {
      $('cards').innerHTML = RECIPES.map((r, i) => {
        const need = [...Object.entries(r.need).map(([k, v]) => INFO[k].name + ' ' + v), r.coin ? '코인 ' + r.coin : ''].filter(Boolean).join(' + ');
        const ok = canCraft(r);
        return `<div class="card craft"><span class="ic">${sw(r.o === B.COLOR ? colorSel : r.o)}</span><b>${r.label || INFO[r.o].name} ${r.n}개</b><small>${need} 필요 (가진 것 ${inv[r.o]})${r.tip ? ' · ' + r.tip : ''}</small><span class="cb"><button data-r="${i}" data-x="1" ${ok ? '' : 'disabled'}>1번</button><button data-r="${i}" data-x="5" ${ok ? '' : 'disabled'}>5번</button></span></div>`;
      }).join('');
    }
  }
  function openShop() { $('shop').hidden = false; renderShop(); if (document.exitPointerLock) document.exitPointerLock(); }
  const closeShop = () => { $('shop').hidden = true; };
  $('shopClose').addEventListener('click', closeShop);
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => { shopTab = t.dataset.t; renderShop(); }));
  $('cards').addEventListener('click', e => {
    const cb = e.target.closest('button[data-r]');
    if (cb) {
      const r = RECIPES[+cb.dataset.r]; let made = 0;
      for (let i = 0; i < +cb.dataset.x && canCraft(r); i++) { C.coins -= r.coin || 0; for (const k in r.need) inv[k] -= r.need[k]; inv[r.o] += r.n; made++; if (r.made) r.made(); }
      if (made) G.toast((r.label || INFO[r.o].name) + ' ' + (r.n * made) + '개 만들었어요!');
      renderShop(); renderBar(); queueSave(); return;
    }
    const c = e.target.closest('.card[data-k]'); if (!c) return;
    const k = c.dataset.k;
    if (k === '__demolish') { setBuild({ demolish: true }); closeShop(); return; }
    const d = DEFS[k];
    if (isK() && d.st > C.stage) { G.toast(C.STAGES[d.st].n + '이 되면 지을 수 있어요. 목표: ' + C.STAGES[d.st].goal); return; }
    if (!canAfford(d)) { G.toast(d.n + ': ' + lack(d)); return; }
    setBuild({ type: k }); closeShop();
    G.toast(cityView ? '지을 땅을 눌러서 위치를 보고, 한 번 더 눌러 지어요' : '초록 상자가 보이는 곳에서 [놓기]를 눌러요');
  });

  // ---------- 캐기 / 놓기 ----------
  const dir = new THREE.Vector3();
  function target() { if (G.Ride && G.Ride.riding()) return null; cam.getWorldDirection(dir); return W.raycast(P.eye(), dir, 6); } // 🚗 탈것을 타는 동안엔 블록을 안 건드려요
  let fpGhost = null;
  // 왕국 세계: 친구가 지은 건물·놓은 블록은 지켜져요 (부수기·덮기 안 됨)
  G.isProtected = function (x, y, z) {
    if (!isK() || G.isMine(x, y, z)) return null;
    const k = x + ',' + y + ',' + z;
    for (const w in G.Net.peers) {
      const p = G.Net.peers[w];
      if (p.ed[k]) return w;
      for (const b of p.blds) { const d = DEFS[b.t]; if (d && x >= b.x && x < b.x + d.w && z >= b.z && z < b.z + d.d && y >= b.y - 1 && y <= b.y + d.h + 3) return w; }
    }
    return null;
  };
  // 내가 지은 건물·놓은 블록 (친구 기기에서 온 부수기 신호도 무시해요)
  G.isMine = function (x, y, z) {
    if (!isK()) return false;
    if (G.Net.myEd[x + ',' + y + ',' + z]) return true;
    for (const b of C.blds) { const d = DEFS[b.t]; if (d && x >= b.x && x < b.x + d.w && z >= b.z && z < b.z + d.d && y >= b.y - 1 && y <= b.y + d.h + 3) return true; }
    return false;
  };
  const guard = (x, y, z) => { const w = G.isProtected(x, y, z); if (w) G.toastOnce('guard', G.Net.name(w) + '가 만든 거라 부술 수 없어요', 1.5); return !!w; };
  function dig() {
    if (G.Marble && G.Marble.busy()) { G.Marble.dig(target()); return; } // 🔮 구슬 길: 내가 놓은 블록만 캐요
    if (G.Yard && G.Yard.busy()) return; // 🐻·🧽 노는 동안엔 마당을 안 부숴요
    cam.getWorldDirection(dir);
    if (mode === 'war') { G.War.playerAttack(P.eye(), dir); return; }
    if (isK() && M.playerAttack(P.eye(), dir)) return;
    let t = target();
    if (!t) { const w = W.raycast(P.eye(), dir, 6, true); if (w && W.get(w.x, w.y, w.z) === B.WATER && !guard(w.x, w.y, w.z)) { W.setBlock(w.x, w.y, w.z, 0); G.Net.edit(w.x, w.y, w.z, 0); queueSave(); } return; }
    if (G.Party && G.Party.dig(t)) return; // 🪅 피냐타는 부서지지 않고 톡! (형제 피냐타도 같이 쳐요)
    if (guard(t.x, t.y, t.z)) return;
    let b = W.get(t.x, t.y, t.z);
    // 🌀 미로 울타리: 시계가 도는 동안엔 부술 수 없어요 (지름길 반칙 막기)
    if (b === B.HEDGE && G.Fun.courseGo && G.Fun.courseGo()) { G.toastOnce('hedgeno', '🌀 시계가 도는 동안엔 미로 울타리를 부술 수 없어요! 길을 찾아봐요', 2); return; }
    // 문은 위·아래 두 칸이 한 번에 빠지고 문 1개로 돌아와요
    if (W.isDoor(b)) { for (const [x, y, z] of G.Fun.doorCells(t.x, t.y, t.z)) if (!(x === t.x && y === t.y && z === t.z)) { W.setBlock(x, y, z, 0); G.Net.edit(x, y, z, 0); } b = B.DOOR; }
    // 🧮 수수께끼 문도 위·아래 두 칸이 한 번에 빠져요
    if (b === B.QUIZ) for (const dy of [-1, 1]) if (W.get(t.x, t.y + dy, t.z) === B.QUIZ && !G.isProtected(t.x, t.y + dy, t.z)) { W.setBlock(t.x, t.y + dy, t.z, 0); G.Net.edit(t.x, t.y + dy, t.z, 0); }
    // 🐠 물고기 든 수족관을 캐면 물고기는 내 물고기로 돌아오고 빈 수족관 1개
    if (W.isTank(b) && b !== B.TANK) { if (G.Twin && !G.Twin.canDig(t.x, t.y, t.z, b)) return; G.Twin && G.Twin.fishBack(b - B.TANKF); b = B.TANK; }
    W.setBlock(t.x, t.y, t.z, 0); G.Net.edit(t.x, t.y, t.z, 0); G.Twin && G.Twin.dug(t.x, t.y, t.z, b); if (G.Juice) G.Juice.dig(t.x, t.y, t.z, b); else M.puff(t.x + .5, t.y + .5, t.z + .5, G.tileColor(INFO[b].t[1]), 6);
    G.Quest && G.Quest.ev('dig', 1, b);
    // ⛏ 광석을 캐면 보석이 나와요 (금·수정·루비) — 처음 캐는 돌에서도 꼭 하나 나와요
    const gem = INFO[b].ore || (b === B.STONE && isK() ? G.Fun.stoneDug() : 0);
    if (gem) { inv[gem]++; G.Fun.oreFound(gem, t); renderBar(); queueSave(); return; }
    inv[ik(b)]++; G.toastOnce('dig' + b, INFO[b].name + ' +1', 0.6); renderBar(); queueSave();
  }
  function place() {
    if (G.Sand && G.Sand.busy()) { G.Sand.place(target()); return; } // 🏰 모래성: 놓기 = 모래 (조개 테두리 안에만)
    if (G.Marble && G.Marble.busy()) { G.Marble.place(target()); return; } // 🔮 구슬 길: 마당 안 내 쪽에만
    if (G.Yard && G.Yard.busy()) return;
    if (build) {
      if (!fpGhost) { G.toast('땅을 바라봐요'); return; }
      if (build.demolish) demolishAction(fpGhost.b); else tryBuild(build.type, fpGhost.x0, fpGhost.z0);
      return;
    }
    if (G.Play && G.Play.stampOn()) { G.Play.stampPlace(target()); return; }
    const t = target(); if (!t) return;
    if (G.Fun.useBlock(t)) return; // 문 열기·닫기 / 초인종 딩동
    if (!infB(sel) && inv[ik(sel)] <= 0) { G.toast((W.isColor(sel) ? '🌈 색 블록' : INFO[sel].name) + '이 없어요. 캐거나 [짓기 > 만들기]에서 만들어요'); return; }
    const x = t.x + t.n[0], y = t.y + t.n[1], z = t.z + t.n[2];
    if (!W.inB(x, y, z) || (W.get(x, y, z) && W.get(x, y, z) !== B.WATER) || P.overlaps(x, y, z)) return;
    if (guard(x, y, z)) return;
    if (sel === B.CAMP && G.Camp && !G.Camp.canPlace(x, y, z)) return;
    W.setBlock(x, y, z, sel); G.Net.edit(x, y, z, sel); if (!infB(sel)) inv[ik(sel)]--;
    G.Juice && G.Juice.place(x, y, z, sel); G.Quest && G.Quest.ev('place', 1, sel);
    // 문은 두 칸 높이로 서요 (위가 비어 있으면)
    if ((sel === B.DOOR || sel === B.QUIZ) && W.inB(x, y + 1, z) && !W.get(x, y + 1, z) && !P.overlaps(x, y + 1, z) && !guard(x, y + 1, z)) { W.setBlock(x, y + 1, z, sel); G.Net.edit(x, y + 1, z, sel); }
    if (sel === B.QUIZ) G.toastOnce('quizhelp', '🧮 수수께끼 문! 바라보고 [놓기]나 아래 단추를 누르면 문제가 나와요. 맞히면 5초 동안 열려요', 60);
    if (G.Twin) G.Twin.placed(x, y, z, sel);
    if (G.Zip) G.Zip.placed(x, y, z, sel);
    if (sel === B.CAMP) G.toastOnce('camphelp', '🔥 모닥불! 밤에 슬라임이 6칸 안으로 못 와요. 바라보고 [🍡 굽기]로 마시멜로를 구워요', 60);
    if (sel === B.BED) G.toastOnce('bedhelp', '🛏 침대! 바라보고 [😴 쿨쿨] — 밤에 누우면 아침으로 슝, 내 침대는 다시 일어나는 곳이 돼요', 60);
    if (sel === B.CHAIR) G.toastOnce('chairhelp', '🪑 의자! 바라보고 [🪑 앉기] — 형제랑 나란히 앉아 봐요', 60);
    if (sel === B.PINATA) G.toastOnce('pinhelp0', '🪅 피냐타! [캐기]나 아래 [🪅 톡!]으로 15번 치면 팡! 형제랑 같이 치면 둘 다 두 배', 60);
    if (sel === B.TUNE) G.toastOnce('tunehelp0', '🎼 기억 블록! 둘레에 도레미 블록을 놓고 바라보며 [🎼 기억 놀이] · [도장] → 🎼 기억 실로폰도 있어요', 60);
    if (sel === B.DICE) G.toastOnce('dicehelp0', '🎲 주사위! 바라보고 [🎲 굴리기] · [도장] → 🎲 주사위 말판으로 말판도 찍어요', 60);
    if (sel === B.STALL) G.toastOnce('stallhelp', '🍋 가판대! 바라보고 [🍋 가판대]로 물고기·요리를 올리면 주민 손님이 사 가요', 60);
    if (sel === B.CANNON) G.toastOnce('cnhelp', '💥 대포! 바라보고 [💥 발사]를 누르면 슝~ 날아가요. 보는 쪽으로 날아가요', 60);
    if (sel === B.TWIN) G.toastOnce('twinhelp', '🤝 쌍둥이 단추! 혼자서는 안 열려요. 형제와 5초 안에 각자 쌍둥이 단추를 꾹 누르면 둘레 비밀 벽이 열려요', 60);
    if (sel === B.TANK) G.toastOnce('tankhelp', '🐠 수족관! 바라보고 [놓기]나 아래 단추를 누르면 잡은 물고기를 넣을 수 있어요', 60);
    if (sel === B.POT) G.toastOnce('pothelp', '🍳 요리 냄비! 바라보고 누르면 잡은 물고기로 마법 요리를 만들어요', 60);
    if (sel === B.LIFT) G.toastOnce('lifthelp', '🛗 승강기를 위층에도 똑같은 줄에 놓아요. 위에서 [점프]면 위층으로, [숙이기]면 아래층으로 쓩!', 60);
    if (sel === B.ICE) G.toastOnce('icehelp', '🧊 얼음을 길게 깔아 봐요! 밟으면 쭈욱~ 미끄러지고, [숙이기]면 바로 멈춰요', 60);
    if (sel === B.BUTTON) G.toastOnce('btnhelp', '🔘 단추를 바라보고 [놓기]나 아래 단추를 누르면 둘레 6칸 비밀 벽이 5초 동안 스르륵 열려요', 60);
    if (sel === B.SECRET) G.toastOnce('sechelp', '🤫 비밀 벽은 벽돌이랑 똑같이 생겼어요! 비밀 입구를 만들고 가까이에 단추를 숨겨 봐요', 60);
    if (sel === B.DOOR || sel === B.BELL) G.toastOnce('doorhelp' + sel, sel === B.DOOR ? '🚪 문을 바라보고 [놓기]나 아래 단추를 누르면 열리고 닫혀요' : '🔔 초인종을 바라보고 누르면 딩동! 형제에게 알려 줘요', 60);
    renderBar(); queueSave();
  }
  const held = { dig: 0, place: 0 }, REPEAT = 0.28;
  function press(a) { if (G.Ride && G.Ride.riding()) { G.Ride.noBuild(); return; } if (a === 'dig') { held.dig = REPEAT; dig(); } else { held.place = build || (G.Play && G.Play.stampOn()) ? 0 : REPEAT; place(); } }
  const release = a => { held[a] = 0; };

  // ---------- 번개 ----------
  let boltCd = 0;
  function bolt() {
    if (!(C.s && C.s.skill)) { G.toast('마법탑을 지으면 번개를 쓸 수 있어요'); return; }
    if (boltCd > 0) { G.toast('번개 충전 중… ' + Math.ceil(boltCd) + '초'); return; }
    // 번개 줄기: 몬스터마다 하늘에서 꽝! (없으면 둘레에 세 번)
    const tg = M.list.map(m => [m.x, m.y + 0.5, m.z]);
    if (!tg.length) for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, r = 7 + Math.random() * 7, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; tg.push([x, W.topSolid(x | 0, z | 0) + 1, z]); }
    G.Nature.strike(tg);
    const n = M.lightning(); boltCd = 45;
    const f = $('flash'); f.style.background = 'rgba(255,255,255,.85)'; f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 250);
    G.toast(n ? '번개! 몬스터 ' + n + '마리를 한 번에 물리쳤어요!' : '번개! 지금은 몬스터가 없어요');
  }

  // ---------- 도시 보기 ----------
  const cvc = { x: 48, z: 48, h: 34 };
  let ghostAt = null, hover = null;
  function toggleCity() {
    cityView = !cityView; ghostAt = null; armed = null;
    document.body.classList.toggle('city', cityView);
    $('bCity').textContent = cityView ? '걸어 다니기' : '도시 보기';
    if (cityView) { cvc.x = mode === 'war' ? W.SX / 2 : P.x; cvc.z = mode === 'war' ? W.SZ / 2 + 20 : P.z; if (mode === 'war') cvc.h = 42; if (document.exitPointerLock) document.exitPointerLock(); }
    if (build) setBuild(build);
  }
  const ndc = new THREE.Vector3();
  function screenHit(sx, sy) {
    ndc.set(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize();
    return W.raycast(cam.position, ndc, 160);
  }
  const corner = (type, cx, cz) => ({ x0: cx - (DEFS[type].w >> 1), z0: cz - (DEFS[type].d >> 1) });
  function cityTap(sx, sy) {
    const h = screenHit(sx, sy); if (!h) return;
    if (mode === 'war' && G.War.flagArm()) { G.War.setFlag(h.x + 0.5, h.z + 0.5); G.warHud(); return; }
    if (build && build.type) {
      const c = corner(build.type, h.x, h.z);
      if (ghostAt && Math.abs(ghostAt.x0 - c.x0) <= 1 && Math.abs(ghostAt.z0 - c.z0) <= 1) { tryBuild(build.type, ghostAt.x0, ghostAt.z0); ghostAt = null; }
      else ghostAt = c;
    } else if (build && build.demolish) demolishAction(bldAt(h.x, h.z));
    else { const b = bldAt(h.x, h.z); if (b) { const d = DEFS[b.t]; G.toast(d.n + ' · ' + d.desc + (b.off ? ' (전기가 없어 멈췄어요)' : '')); } else { const pb = G.Net.allBlds().find(b => h.x >= b.x && h.x < b.x + DEFS[b.t].w && h.z >= b.z && h.z < b.z + DEFS[b.t].d); if (pb) G.toast(G.Net.name(pb.who) + '의 ' + DEFS[pb.t].n); } }
  }

  // ---------- 입력 ----------
  const keys = {}, joy = { f: 0, r: 0 };
  let jumpBtn = false, downBtn = false;
  function toggleFly() {
    if (mode === 'war' && G.War.riding()) { G.toast('🗿 골렘에서 내린 다음에 날아요'); return; }
    P.fly = !P.fly; P.vy = 0;
    if (P.fly) { P.setCrouch(false); G.toast('날기 켜짐! [위로]·[아래로]로 오르내려요'); }
    else G.toast('날기 꺼짐');
    syncMove();
  }
  function toggleCrouch(on) {
    if (P.fly) return;
    const want = on ?? !P.crouch;
    if (!P.setCrouch(want)) { G.toast('위가 막혀서 일어날 수 없어요'); }
    syncMove();
  }
  function syncMove() {
    $('bFly').classList.toggle('on', P.fly); $('bCrouch').classList.toggle('on', P.crouch);
    $('bJump').textContent = P.fly ? '위로' : '점프';
    $('bCrouch').textContent = P.fly ? '아래로' : '숙이기';
  }
  addEventListener('keydown', e => {
    if (!started) return;
    keys[e.code] = true;
    const n = parseInt(e.key, 10);
    if (mode === 'war') { if (n >= 1 && n <= 6) G.War.make(G.War.myWallet(), n - 1); if (e.code === 'KeyR') G.War.repair(); if (e.code === 'KeyH') { if (G.War.river()) G.War.bridge(); else G.War.order(G.War.myWallet(), 'hill'); } if (e.code === 'KeyG') G.War.fence(); if (e.code === 'KeyT') G.War.tower(); if (e.code === 'KeyP') G.War.gate(); if (e.code === 'KeyV') G.War.merge(); if (e.code === 'KeyB') G.War.melon(); if (e.code === 'KeyX') G.War.ride(); if (e.code === 'KeyE') G.War.turtle(); if (e.code === 'KeyF') { const i = G.War.towerInfo(); if (i.top) G.War.towerShoot(); else if (i.near) G.War.climb(); } }
    else if (n >= 1 && n <= 9 && barList[n - 1]) { sel = barList[n - 1]; renderBar(); }
    if (e.code === 'Space') e.preventDefault();
    if (e.code === 'KeyB' && mode !== 'war') $('shop').hidden ? openShop() : closeShop();
    if (e.code === 'KeyC') toggleCity();
    if (e.code === 'KeyQ') bolt();
    if (e.code === 'Enter') { e.preventDefault(); $('bChat').click(); }
    if (e.code === 'KeyF') toggleFly();
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !P.fly && !e.repeat) toggleCrouch(true);
    if (e.code === 'Escape') { if (!$('shop').hidden) closeShop(); else if (build) setBuild(null); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !P.fly && P.crouch) toggleCrouch(false); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; release('dig'); release('place'); });
  const LOOK = 0.0025, TLOOK = 0.006;
  const turn = (dx, dy, k) => { P.yaw -= dx * k; P.pitch = Math.max(-1.55, Math.min(1.55, P.pitch - dy * k)); };
  let locked = false, lockWorks = false, md = null;
  function tryLock() { try { const r = cv.requestPointerLock && cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
  document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (locked) lockWorks = true; else { release('dig'); release('place'); } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => {
    if (!started || paused) return;
    if (locked && !cityView) { if (e.button === 0) press('dig'); else if (e.button === 2) press('place'); return; }
    md = { x: e.clientX, y: e.clientY, b: e.button, moved: 0 };
  });
  addEventListener('mousemove', e => {
    if (cityView) {
      if (md) { const dx = e.clientX - md.x, dy = e.clientY - md.y; md.moved += Math.abs(dx) + Math.abs(dy); md.x = e.clientX; md.y = e.clientY; cvc.x -= dx * cvc.h * 0.0022; cvc.z -= dy * cvc.h * 0.0022; }
      else if (e.target === cv) hover = { sx: e.clientX, sy: e.clientY };
      return;
    }
    if (locked) turn(e.movementX, e.movementY, LOOK);
    else if (md) { const dx = e.clientX - md.x, dy = e.clientY - md.y; md.moved += Math.abs(dx) + Math.abs(dy); md.x = e.clientX; md.y = e.clientY; turn(dx, dy, TLOOK * 0.7); }
  });
  addEventListener('mouseup', e => {
    if (locked && !cityView) { if (e.button === 0) release('dig'); else if (e.button === 2) release('place'); return; }
    if (md && md.moved < 6) {
      if (cityView) { if (md.b === 0) cityTap(e.clientX, e.clientY); else if (md.b === 2) setBuild(null); }
      else if (lockWorks) tryLock();
      else if (md.b === 0) dig(); else if (md.b === 2) place();
    }
    md = null;
  });
  cv.addEventListener('wheel', e => {
    if (cityView) { cvc.h = Math.max(12, Math.min(120, cvc.h + Math.sign(e.deltaY) * 4)); return; }
    const i = barList.indexOf(sel); sel = barList[(i + (e.deltaY > 0 ? 1 : barList.length - 1)) % barList.length]; renderBar();
  }, { passive: true });

  let joyId = null, joyO = null, lookId = null, lookL = null, ct = null;
  const jb = $('joy'), jk = $('knob');
  cv.addEventListener('touchstart', e => {
    e.preventDefault(); document.body.classList.add('touch');
    if (cityView) {
      if (e.touches.length === 1) { const t = e.touches[0]; ct = { x: t.clientX, y: t.clientY, moved: 0, pinch: 0 }; }
      else if (e.touches.length === 2 && ct) { ct.pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); ct.moved = 99; }
      return;
    }
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.45 && joyId === null) { joyId = t.identifier; joyO = { x: t.clientX, y: t.clientY }; jb.style.left = t.clientX + 'px'; jb.style.top = t.clientY + 'px'; jb.classList.add('on'); }
      else if (lookId === null) { lookId = t.identifier; lookL = { x: t.clientX, y: t.clientY }; }
    }
  }, { passive: false });
  cv.addEventListener('touchmove', e => {
    e.preventDefault();
    if (cityView) {
      if (!ct) return;
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (ct.pinch) cvc.h = Math.max(12, Math.min(120, cvc.h * ct.pinch / d)); ct.pinch = d;
      } else {
        const t = e.touches[0], dx = t.clientX - ct.x, dy = t.clientY - ct.y;
        ct.moved += Math.abs(dx) + Math.abs(dy); ct.x = t.clientX; ct.y = t.clientY;
        cvc.x -= dx * cvc.h * 0.003; cvc.z -= dy * cvc.h * 0.003;
      }
      return;
    }
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) {
        let dx = t.clientX - joyO.x, dy = t.clientY - joyO.y; const d = Math.hypot(dx, dy), m = 55;
        if (d > m) { dx = dx / d * m; dy = dy / d * m; }
        joy.r = dx / m; joy.f = -dy / m; jk.style.transform = `translate(${dx}px,${dy}px)`;
      } else if (t.identifier === lookId) { turn(t.clientX - lookL.x, t.clientY - lookL.y, TLOOK); lookL = { x: t.clientX, y: t.clientY }; }
    }
  }, { passive: false });
  function touchEnd(e) {
    if (cityView) { if (ct && e.touches.length === 0) { if (ct.moved < 10) cityTap(ct.x, ct.y); ct = null; } return; }
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) { joyId = null; joy.f = joy.r = 0; jk.style.transform = ''; jb.classList.remove('on'); }
      if (t.identifier === lookId) lookId = null;
    }
  }
  cv.addEventListener('touchend', touchEnd); cv.addEventListener('touchcancel', touchEnd);
  function bindBtn(id, down, up) {
    const el = $(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { } down(); });
    if (up) ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, up));
  }
  bindBtn('bDig', () => press('dig'), () => release('dig'));
  bindBtn('bPlace', () => press('place'), () => release('place'));
  bindBtn('bJump', () => { jumpBtn = true; }, () => { jumpBtn = false; });
  bindBtn('bCrouch', () => { if (P.fly) downBtn = true; else toggleCrouch(); }, () => { downBtn = false; });
  $('bFly').addEventListener('click', e => { e.stopPropagation(); toggleFly(); });
  $('bBuild').addEventListener('click', e => { e.stopPropagation(); openShop(); });
  $('bCity').addEventListener('click', e => { e.stopPropagation(); toggleCity(); });
  $('bBolt').addEventListener('click', e => { e.stopPropagation(); bolt(); });
  $('buildCancel').addEventListener('click', () => setBuild(null));

  // ---------- 시작 / 메뉴 / 단계 ----------
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('touch');
  function begin() {
    started = true; paused = false; $('start').hidden = true; $('menu').hidden = true;
    C.s = C.stats(); if (isK()) C.syncWalkers(); renderBar(); updateHud();
    if (mode === 'creative') G.toast(G.widened ? '🌏 창조 세상이 9배 넓어졌어요! 우리가 만든 건 한가운데 그대로 있어요' : '창조 세상! 블록이 무한이에요. 아주아주 넓으니 마음대로 만들어요');
    else if (mode === 'war') G.toast(coop ? '형제 연합군! 둘이 같은 편이에요. 돈은 각자, 성은 하나! 센 컴퓨터 성을 같이 무너뜨려요' : pvp ? '형제 대결! 병사를 만들고 상대 성을 무너뜨려요' : '컴퓨터와 전쟁! 병사를 만들고 상대 성을 무너뜨려요');
    else if (G.migrated) G.toast('예전에 만든 마을을 큰 세상의 ' + G.Net.name(who) + ' 마을 자리로 옮겼어요!');
    else if (!save && isK()) G.toast('먼저 나무를 캐서 통나무를 모으고, [짓기]에서 집을 지어요!');
    if (!document.body.classList.contains('touch')) tryLock();
  }
  function showStart() {
    $('who').hidden = !!who; $('worlds').hidden = !who;
    if (who) $('whoName').textContent = G.Net.name(who);
  }
  showStart();
  document.querySelectorAll('[data-who]').forEach(b => b.addEventListener('click', () => { who = b.dataset.who; try { localStorage.setItem('jc-who', who); } catch (e) { } showStart(); }));
  $('whoChange').addEventListener('click', () => { who = null; $('who').hidden = false; $('worlds').hidden = true; });
  // 🏞 전쟁터 고르기 (풀밭 / 강과 다리) — 전쟁 카드 아래 줄
  const wmapSync = () => { let m = 'grass'; try { m = localStorage.getItem('jc-warmap') || 'grass'; } catch (e) { } document.querySelectorAll('[data-wmap]').forEach(b => b.classList.toggle('on', b.dataset.wmap === m)); };
  document.querySelectorAll('[data-wmap]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); try { localStorage.setItem('jc-warmap', b.dataset.wmap); } catch (er) { } wmapSync(); G.Snd && G.Snd.click && G.Snd.click(); }));
  wmapSync();
  document.querySelectorAll('[data-world]').forEach(b => b.addEventListener('click', () => { init(who, b.dataset.world, { pvp: b.dataset.pvp === '1', coop: b.dataset.pvp === '2' }); begin(); }));
  $('toWorlds').addEventListener('click', () => { doSave(); location.reload(); });
  // 마을 오가기
  function goTown(w) {
    if (mode === 'creative') { const p = G.Net.peers[w]; const c = w === who ? G.home : (p && p.online ? { x: p.x, z: p.z } : { x: W.SX / 2 + 6, z: W.SZ / 2 }); P.spawn(c.x, c.z); paused = false; $('menu').hidden = true; G.toast(w === who ? '처음 자리로 왔어요' : G.Net.name(w) + ' 옆으로 왔어요!'); return; }
    const c = townCenter(w); P.spawn(c.x, c.z); if (cityView) { cvc.x = c.x; cvc.z = c.z; } paused = false; $('menu').hidden = true; G.toast(G.Net.name(w) + ' 마을에 왔어요!'); }
  $('goHome').addEventListener('click', () => goTown(who));
  $('goFriend').addEventListener('click', () => goTown(G.Net.other(who)));
  $('menuBtn').addEventListener('click', e => { e.stopPropagation(); paused = true; $('menu').hidden = false; if (document.exitPointerLock) document.exitPointerLock(); });
  $('resume').addEventListener('click', () => { paused = false; $('menu').hidden = true; if (!document.body.classList.contains('touch') && lockWorks && !cityView) tryLock(); });
  let resetArm = false;
  $('reset').addEventListener('click', () => {
    if (!resetArm) { resetArm = true; $('reset').textContent = '정말요? 한 번 더 누르면 새 세상'; return; }
    resetArm = false; $('reset').textContent = '새 세상 만들기';
    if (mode === 'war') return;
    queue.length = 0; W.reset(); inv.fill(0); for (const k in START) inv[k] = START[k];
    Object.assign(C, { coins: 60, food: 20, pop: 0, blds: [], stage: 0, happy: 60, day: 1, t: 0 });
    if (!isK()) C.t = 60;
    M.endNight(); C.s = C.stats(); if (isK()) C.syncWalkers(); P.spawn(); P.yaw = P.pitch = 0; P.hp = P.maxHp;
    G.Net.myEd = {}; G.Net.dirty();
    for (const pb of G.Net.allBlds()) if (DEFS[pb.t]) G.queueOps(G.Bld.plan(pb.t, pb.x, pb.z, pb.y).ops);
    for (const w in G.Net.peers) for (const k in G.Net.peers[w].ed) { const [x, y, z] = k.split(',').map(Number); queue.push([x, y, z, G.Net.peers[w].ed[k]]); }
    for (const k in meshes) W.dirty.add(k);
    setBuild(null); renderBar(); doSave(); G.toast('새 세상이 생겼어요!');
  });
  G.onStage = function (st) {
    const bonus = 50 * st; C.coins += bonus;
    $('stTitle').textContent = C.STAGES[st].n + '이 되었어요!';
    $('stList').innerHTML = Object.values(DEFS).filter(d => d.st === st).map(d => `<li><b>${d.n}</b> ${d.desc}</li>`).join('');
    $('stBonus').textContent = '축하 선물: 코인 +' + bonus;
    if (cityView) { G.FX.fireworks(cvc.x, 12, cvc.z, 9); G.Harbor.confetti(cvc.x, 12, cvc.z, 22); } else { G.FX.fireworks(P.x, P.y + 4, P.z, 9); G.Harbor.confetti(P.x, P.y, P.z, 7); }
    $('stage').hidden = false; paused = true; if (document.exitPointerLock) document.exitPointerLock();
    queueSave();
  };
  $('stOk').addEventListener('click', () => { $('stage').hidden = true; paused = false; });

  // ---------- 화면 정보 ----------
  const fmt = n => Math.floor(n).toLocaleString('ko-KR');
  function updateHud() {
    $('net').textContent = G.Net.state; $('net').classList.toggle('on', /접속 중/.test(G.Net.state));
    if (mode === 'creative') { $('goal').innerHTML = '<b>창조 세상</b> 블록 무한 · ' + G.Net.name(G.Net.other(who)) + '와 함께 만들기'; $('goFriend').textContent = G.Net.name(G.Net.other(who)) + ' 옆으로 가기'; return; }
    if (mode === 'war') { G.warHud && G.warHud(); return; }
    const s = C.s || C.stats(), night = C.t >= DAY;
    const chip = (k, v, warn) => `<span class="chip${warn ? ' warn' : ''}"><i>${k}</i>${v}</span>`;
    $('res').innerHTML = chip('코인', fmt(C.coins)) + chip('통나무', inv[B.LOG]) + chip('돌', inv[B.STONE]) + chip('식량', fmt(C.food), C.hungry) +
      chip('인구', C.pop + '/' + s.home, s.home && C.pop >= s.home) + chip('행복', Math.round(C.happy) + '%', C.happy < 35) +
      (C.pop > 4 || s.water ? chip('물', s.water + '명', C.thirsty) : '') + (s.power || s.needP ? chip('전기', s.needP + '/' + s.power, s.needP > s.power) : '');
    const left = night ? DAY + NIGHT - C.t : DAY - C.t;
    $('clock').textContent = `${C.day}일째 · ${night ? '밤' : '낮'} ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    $('clock').classList.toggle('night', night);
    const nx = C.STAGES[C.stage + 1];
    $('goal').innerHTML = `<b>${C.STAGES[C.stage].n}</b> ${nx ? '다음 목표: ' + nx.goal : '왕국 완성! 마음껏 꾸며요'}`;
    $('net').textContent = G.Net.state; $('net').classList.toggle('on', /접속 중/.test(G.Net.state));
    if (who) $('goFriend').textContent = G.Net.name(G.Net.other(who)) + ' 마을 구경 가기';
    $('hp').innerHTML = Array.from({ length: P.maxHp }, (_, i) => `<i class="${i < P.hp ? 'on' : ''}"></i>`).join('');
    $('bBolt').hidden = !s.skill;
    $('bBolt').textContent = boltCd > 0 ? '번개 ' + Math.ceil(boltCd) : '번개';
  }

  // ---------- 낮과 밤 ----------
  const FLASH_C = new THREE.Color(0xe8f2ff), SKY_D = new THREE.Color(0x8fd3ff), SKY_N = new THREE.Color(0x0d1633), SKY_E = new THREE.Color(0xff9e6b), RAIN_C = new THREE.Color(), sky = new THREE.Color();
  function light(t) {
    if (t < DAY - 20) return 1;
    if (t < DAY) return 1 - (t - (DAY - 20)) / 20 * 0.62;
    if (t < DAY + NIGHT - 15) return 0.38;
    return 0.38 + (t - (DAY + NIGHT - 15)) / 15 * 0.62;
  }

  // ---------- 게임 루프 ----------
  let last = performance.now(), tickT = 1, hudT = 0, autoT = 5;
  // 휴대폰이 버거워하면(6초 평균 초당 24장 아래) 화면 촘촘함을 한 단계씩만 낮춰서 다시 부드럽게 해요
  let slowT = 0, slowN = 0;
  function keepSmooth(ms) {
    if (!started || paused || ms > 250) { slowT = slowN = 0; return; } // 쉬는 중·다른 앱 보는 중은 빼고
    slowT += ms; slowN++; if (slowT < 6000) return;
    const avg = slowT / slowN, r = ren.getPixelRatio(); slowT = slowN = 0;
    if (avg > 42 && r > 1) ren.setPixelRatio(Math.max(1, r - 0.25));
  }
  function loop(now) {
    requestAnimationFrame(loop);
    keepSmooth(now - last);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    const run = started && !paused;
    if (run) {
      if (!cityView) {
        const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + joy.f;
        const r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.r;
        P.update(dt, { f, r, jump: keys.Space || jumpBtn, down: keys.ShiftLeft || keys.ShiftRight || downBtn });
        for (const a of ['dig', 'place']) if (held[a]) { held[a] -= dt; if (held[a] <= 0) press(a); }
      }
      if (isK()) {
      const wasNight = C.t >= DAY;
      C.t += dt;
      if (!wasNight && C.t >= DAY) { M.startNight(); G.toast('밤이 왔어요! 몬스터가 와요. 경비탑과 벽으로 마을을 지켜요'); }
      if (C.t >= DAY + NIGHT) {
        M.endNight(); C.t = 0; C.day++; P.hp = P.maxHp;
        const r = 15 + C.day * 10; C.coins += r; inv[B.LOG] += 4;
        G.FX.fireworks(G.home.x, W.ground(G.home.x, G.home.z) + 3, G.home.z, 5);
        G.toast(`아침이에요! 밤을 지켜낸 선물: 코인 +${r}, 통나무 +4`); renderBar(); queueSave();
      }
      tickT -= dt; if (tickT <= 0) { tickT = 3; C.tick(); C.syncWalkers(); renderBar(); }
      C.attackT -= dt; boltCd -= dt;
      M.update(dt, cityView);
      if (P.hp <= 0) die();
      }
      if (mode === 'war') G.War.update(dt, time);
      M.tickPuffs(dt);
      autoT -= dt; if (autoT <= 0) { autoT = 6; doSave(); }
    }
    if (started && isK()) C.update(run ? dt : 0, C.t >= DAY, time);
    for (let i = 0; i < 90 && queue.length; i++) { const o = queue.shift(); W.setBlock(o[0], o[1], o[2], o[3]); }
    let n = 0;
    for (const k of W.dirty) { W.dirty.delete(k); if (meshes[k]) { rebuild(k); if (++n >= 3) break; } }
    if (mode) { const fx = cityView ? cvc.x : P.x, fz = cityView ? cvc.z : P.z; stream(fx, fz, cityView ? Math.min(9, Math.ceil(cvc.h / 14) + 3) : 6, started ? 2 : 6); }
    G.Net.update(dt);
    if (started) G.Fun.update(run ? dt : 0, { time, cityView, night: isK() && C.t >= DAY });
    if (started && G.Play) G.Play.update(run ? dt : 0, { time, cityView });
    if (started && G.Brain) G.Brain.update(run ? dt : 0, { time, cityView });
    if (started && G.Twin) G.Twin.update(run ? dt : 0, { time, cityView });
    if (started && G.Zip) G.Zip.update(run ? dt : 0, { time, cityView });
    if (started && G.Camp) G.Camp.update(run ? dt : 0, { time, cityView });
    if (started && G.Cannon) G.Cannon.update(run ? dt : 0, { time, cityView });
    if (started && G.Furn) G.Furn.update(run ? dt : 0, { time, cityView });
    if (started && G.Stall) G.Stall.update(run ? dt : 0, { time, cityView });
    if (started && G.Party) G.Party.update(run ? dt : 0, { time, cityView });
    if (started && G.Tune) G.Tune.update(run ? dt : 0, { time, cityView });
    if (started && G.Tug) G.Tug.update(run ? dt : 0, { time, cityView });
    if (started && G.Piggy) G.Piggy.update(run ? dt : 0, { time, cityView });
    if (started && G.Paint) G.Paint.update(run ? dt : 0, { time, cityView });
    if (started && G.Mugung) { G.Mugung.update(run ? dt : 0, { time, cityView }); G.Sponge.update(run ? dt : 0, { time, cityView }); G.Robot.update(run ? dt : 0, { time, cityView }); G.Bowl.update(run ? dt : 0, { time, cityView }); G.Pizza.update(run ? dt : 0, { time, cityView }); G.Tower.update(run ? dt : 0, { time, cityView }); G.Rope.update(run ? dt : 0, { time, cityView }); G.Face.update(run ? dt : 0, { time, cityView }); for (const k of ['Stars', 'Frog', 'Relay', 'Mole', 'Jigsaw', 'Apple', 'Carol', 'Magic', 'Pattern', 'Scale', 'Cards', 'Sand', 'Diff', 'Tag', 'Marble', 'Claw', 'Rocket']) G[k] && G[k].update(run ? dt : 0, { time, cityView }); G.Yard.ui(cityView); document.body.classList.toggle('sanding', !!(G.Sand && G.Sand.busyBuild())); document.body.classList.toggle('marbling', !!(G.Marble && G.Marble.busy())); }
    if (started && G.Rescue) G.Rescue.update(run ? dt : 0, { time, cityView });
    if (started && G.Bath) { G.Bath.update(run ? dt : 0, { time, cityView }); G.Ducks.update(run ? dt : 0, { time, cityView }); G.Egg.update(run ? dt : 0, { time, cityView }); G.Cake.update(run ? dt : 0, { time, cityView }); G.Detective && G.Detective.update(run ? dt : 0, { time, cityView }); G.Mail && G.Mail.update(run ? dt : 0, { time, cityView }); G.Leaves && G.Leaves.update(run ? dt : 0, { time, cityView }); }
    if (started && G.Xmas) { G.Xmas.update(run ? dt : 0, { time, cityView }); G.Clock && G.Clock.update(run ? dt : 0, { time, cityView }); G.Housewarm && G.Housewarm.update(run ? dt : 0, { time, cityView }); }
    if (started && G.Trick) G.Trick.update(run ? dt : 0, { time, cityView });
    if (started && G.Frisbee) G.Frisbee.update(run ? dt : 0, { time, cityView });
    if (started && G.Explore) G.Explore.update(run ? dt : 0, { time, cityView });

    // 하늘과 빛 (창조 세상: ☀️ 단추로 낮 → 노을 → 밤, 해가 스르륵 움직여요)
    if (mode === 'creative') { const tg = [60, DAY - 9, DAY + 28][mood]; C.t += Math.max(-dt * 80, Math.min(dt * 80, tg - C.t)); }
    const L = light(C.t);
    const WD = G.Weather.dark; // 비·눈 올 땐 살짝 어둑하게
    const LF = L * (1 - WD * 0.28) + G.Nature.flash * 0.7; // 번개 칠 때 세상이 번쩍
    matS.color.setScalar(LF); matW.color.setScalar(LF);
    amb.intensity = 0.3 + 0.4 * L; sunL.intensity = 0.1 + 0.55 * L;
    sky.copy(SKY_N).lerp(SKY_D, (L - 0.38) / 0.62);
    const dusk = Math.max(0, 1 - Math.abs(C.t - (DAY - 8)) / 18) + Math.max(0, 1 - Math.abs(C.t - (DAY + NIGHT - 5)) / 12);
    if (dusk > 0) sky.lerp(SKY_E, Math.min(0.55, dusk * 0.55));
    if (WD > 0) sky.lerp(RAIN_C.setScalar(0.62 * Math.min(1, L + 0.1)), WD * 0.55);
    if (G.Nature.flash > 0) sky.lerp(FLASH_C, G.Nature.flash * 0.75);
    scene.fog.color.copy(sky);
    scene.fog.near = (cityView ? cvc.h + 40 : 40) * (1 - WD * 0.3); scene.fog.far = (cityView ? cvc.h * 2.6 + 90 : 100) * (1 - WD * 0.25);
    stars.material.opacity = Math.max(0, (0.75 - L) / 0.37);
    stars.visible = L < 0.75;
    nightU.value = isK() || mode === 'creative' ? Math.max(0, Math.min(1, (0.8 - L) / 0.42)) : 0; // 창조 세상도 ☀️ 단추로 밤이 돼요
    cloudU.value = Math.max(0, Math.min(1, (L - 0.72) / 0.2)) * (1 - WD * 0.8) * 0.32; cloudT.value = time; // 해 쨍할 때 구름 그림자 진하게
    G.waterTick(time);

    // 카메라
    if (cityView) { cam.position.set(cvc.x, 14 + cvc.h, cvc.z + cvc.h * 0.7); cam.lookAt(cvc.x, 14, cvc.z); }
    else if (!(G.Ride && G.Ride.cam(cam)) && !(G.Robot && G.Robot.cam(cam)) && !(G.Bowl && G.Bowl.cam(cam)) && !(G.Pizza && G.Pizza.cam(cam)) && !(G.Yard && G.Yard.cam(cam))) { cam.position.set(P.x, P.y + P.eyeH() + (P.emoHop || 0) + (G.Juice ? G.Juice.camY() : 0), P.z); cam.rotation.set(P.pitch, P.yaw, 0); } // 🤖 로봇 놀이는 위에서 내려다봐요
    const sa = C.t < DAY ? Math.PI * (C.t / DAY) : -1, ma = C.t >= DAY ? Math.PI * ((C.t - DAY) / NIGHT) : -1;
    sun.visible = sa >= 0; moon.visible = ma >= 0;
    if (sun.visible) { sun.position.set(cam.position.x + Math.cos(sa) * 150, cam.position.y + Math.sin(sa) * 120 + 5, cam.position.z - 50); sun.lookAt(cam.position); }
    if (moon.visible) { moon.position.set(cam.position.x + Math.cos(ma) * 150, cam.position.y + Math.sin(ma) * 120 + 5, cam.position.z - 50); moon.lookAt(cam.position); }
    stars.position.copy(cam.position);
    const rv = !!(G.Robot && G.Robot.viewing() && !cityView); if (rv) G.Robot.ui(); else if (!$('robBar').hidden) $('robBar').hidden = true;
    const pv = !!(((G.Pizza && G.Pizza.viewing()) || (G.Yard && G.Yard.viewing())) && !cityView), bv = pv || !!(G.Bowl && G.Bowl.viewing() && !cityView); // 🎳 볼링은 뒤에서 따라가요(구를 땐 공이 나예요)
    me.visible = cityView || rv || (bv && (pv || !G.Bowl.rolling())); if (me.visible) { me.position.set(P.x, P.y, P.z); me.rotation.y = P.yaw + Math.PI; me.rotation.z = pv && G.Rope ? G.Rope.wob() : 0; }
    G.FX.update(dt, { cam, sky, L, dusk, time, cityView, sunPos: sun.visible ? sun.position : moon.position, kingdom: isK(), war: mode === 'war', me: cityView ? P : null });
    G.Nature.update(dt, { cam, sky, L, time, cityView, me: P, night: nightU.value });
    G.Weather.update(dt, { cam, L, time, cityView, on: started });
    G.Life.update(dt, { cam, L, time, cityView, me: P, night: nightU.value, rain: WD, kingdom: isK() });
    G.Deco.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Splash.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Garden.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Voyage.update(dt, { cam, L, time, cityView, me: P, night: nightU.value, rain: WD });
    G.Harbor.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Pals.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Critters.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Blossom.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Glimmer.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Cozy.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Breeze.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Wonder.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Meadow.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Grove.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Frolic.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Hillside.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Festival.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Carnival.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Skyrail.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Dragon.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Parade.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Treetop.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Battle.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Skyisle.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Dino.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Volley.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Coaster.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Unicorn.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Firebird.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Hotspring.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Runes.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Sweets.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Toytown.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Rainbow.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Swing.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Gala.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Mill.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Gold.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Eve.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Merry.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Drift.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Ride && G.Ride.update(run ? dt : 0, { cam, time, cityView, me: P, L, night: nightU.value });
    if (started && G.Quest) G.Quest.update(run ? dt : 0, { cam, time, cityView, L });
    G.Melody.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Reel.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Peak.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Relic.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Wander.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Temple.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.River.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Welcome.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Jolly.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Romp.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Snooze.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Twinkle.update(dt, { cam, L, time, cityView, me: P, night: nightU.value });
    G.Juice && G.Juice.update(dt, { cam, L, time, cityView, me: P, sel, mode, started, paused, top: rv || bv });
    G.Looks.update(dt);

    // 바라보는 블록 / 건물 미리보기
    hl.visible = false; ghost.visible = false; fpGhost = null;
    if (started && !cityView && !rv && !bv) {
      const t = target();
      if (t && !build) { hl.visible = true; hl.position.set(t.x + .5, t.y + .5, t.z + .5); }
      if (t && build) {
        if (build.demolish) { const b = bldAt(t.x, t.z); fpGhost = { b }; if (b) showGhost(b.t, b.x, b.z, false, b.y); }
        else { const cx = t.x + (t.n[1] ? 0 : t.n[0]), cz = t.z + (t.n[1] ? 0 : t.n[2]); const c = corner(build.type, cx, cz); fpGhost = c; showGhost(build.type, c.x0, c.z0, fits(build.type, c.x0, c.z0) && !playerIn(build.type, c.x0, c.z0) && canAfford(DEFS[build.type])); }
      }
    } else if (started && cityView && build) {
      if (build.demolish) { const b = armed; if (b) showGhost(b.t, b.x, b.z, false, b.y); }
      else {
        let c = ghostAt;
        if (!c && hover && !document.body.classList.contains('touch')) { const h = screenHit(hover.sx, hover.sy); if (h) c = corner(build.type, h.x, h.z); }
        if (c) showGhost(build.type, c.x0, c.z0, fits(build.type, c.x0, c.z0) && canAfford(DEFS[build.type]));
      }
    }
    hudT -= dt; if (hudT <= 0 && started) { hudT = 0.3; updateHud(); }
    ren.render(scene, cam);
  }
  function showGhost(type, x0, z0, ok, by) {
    const d = DEFS[type], base = by ?? W.ground(x0 + (d.w >> 1), z0 + (d.d >> 1)) + 1;
    ghost.visible = true; ghost.scale.set(d.w + 0.05, d.h, d.d + 0.05);
    ghost.position.set(x0 + d.w / 2, base + d.h / 2, z0 + d.d / 2);
    ghostMat.color.setHex(ok ? 0x44ff66 : 0xff4444);
    ghostMat.opacity = 0.22 + Math.abs(Math.sin(time * 4)) * 0.12;
  }

  // ---------- 전쟁 화면 ----------
  const WR = G.War;
  function warPanel() {
    const st = WR.S()[WR.myWallet()];
    const html = WR.UT.map((T, i) => {
      const lock = T.age > st.lv.age;
      return `<button class="wu${lock ? ' lock' : ''}${!lock && st.coins >= T.cost ? '' : ' poor'}" data-u="${i}"><b>${T.n}</b><small>${lock ? WR.AGES[T.age] : T.cost + '원'}</small></button>`;
    }).join('');
    if ($('warUnits').dataset.h !== html) { $('warUnits').innerHTML = html; $('warUnits').dataset.h = html; }
    document.querySelectorAll('.wo').forEach(b => b.classList.toggle('on', b.dataset.o === st.order));
    $('warFlag').classList.toggle('arm', WR.flagArm());
  }
  function warUp() {
    const st = WR.S()[WR.myWallet()];
    const html = Object.entries(WR.UP).map(([k, U]) => {
      const l = st.lv[k], max = l >= U.max, c = U.cost(l);
      const lvTxt = k === 'age' ? WR.AGES[l] : l + '단계';
      return `<button class="card" data-up="${k}"><b>${U.n} · ${lvTxt}</b><small>${U.desc}</small><em class="${max || st.coins < c ? 'no' : ''}">${max ? '최고 단계' : c + '원으로 올리기'}</em></button>`;
    }).join('');
    if ($('warUpList').dataset.h !== html) { $('warUpList').innerHTML = html; $('warUpList').dataset.h = html; }
  }
  $('warUnits').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; e.stopPropagation(); WR.make(WR.myWallet(), +b.dataset.u); warPanel(); });
  document.querySelectorAll('.wo').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (b.dataset.o === 'flag') return; WR.order(WR.myWallet(), b.dataset.o); warPanel(); }));
  // 🚩 "여기 모여!" 깃발: 걸어 다닐 땐 바라보는 땅에 바로, [도시 보기]에선 다음에 톡 누른 땅에 꽂혀요
  $('warFlag').addEventListener('click', e => {
    e.stopPropagation();
    if (cityView) { const on = !WR.flagArm(); WR.armFlag(on); G.toast(on ? '🚩 깃발 꽂을 땅을 톡 눌러요' : '🚩 깃발 꽂기 그만'); warPanel(); return; }
    cam.getWorldDirection(dir);
    const h = W.raycast(P.eye(), dir, 90);
    if (!h) { G.toast('🚩 땅을 바라보고 눌러요 · [도시 보기]에선 땅을 톡 눌러도 돼요'); return; }
    WR.setFlag(h.x + 0.5, h.z + 0.5); warPanel();
  });
  $('warUpBtn').addEventListener('click', e => { e.stopPropagation(); $('warUp').hidden = false; warUp(); });
  $('warUpClose').addEventListener('click', () => { $('warUp').hidden = true; });
  $('warUpList').addEventListener('click', e => { const b = e.target.closest('[data-up]'); if (!b) return; WR.upgrade(WR.myWallet(), b.dataset.up); warUp(); warPanel(); });
  // ⛰ 깃발 언덕: 누가 차지했나요
  function hillLine() {
    if (WR.river && WR.river()) { const bi = WR.bridgeInfo(); return `<small class="hill">🏞 강과 다리 전쟁터 · ${WR.coop() ? '내' : '우리'} 병사는 ${bi.name}로 건너요</small>`; }
    const h = WR.hillInfo(), mine = h.owner === h.me, foeN = WR.pvp() ? G.Net.name(G.Net.other(who)) : '컴퓨터';
    const t = h.owner < 0 ? (h.n[0] + h.n[1] ? '⛰ 언덕: 비겼어요 ' + h.n[h.me] + ' : ' + h.n[1 - h.me] : '⛰ 언덕: 아직 아무도 없어요 · [언덕]을 눌러요')
      : mine ? '⛰ 언덕: ' + (WR.coop() ? '우리' : '내') + ' 편! +' + h.coin + '원/초 (' + h.n[h.me] + ' : ' + h.n[1 - h.me] + ')' : '⛰ 언덕: ' + foeN + ' 편 (' + h.n[h.me] + ' : ' + h.n[1 - h.me] + ')';
    return `<small class="hill${h.owner >= 0 && !mine ? ' bad' : ''}">${t}</small>`;
  }
  G.warHud = function () {
    const me = WR.mySide(), S = WR.S(), my = S[me], st = S[WR.myWallet()], en = S[1 - me], [c0, c1] = WR.counts();
    const bar = (hp, side) => `<i style="width:${Math.max(0, hp / WR.maxHp(side) * 100)}%"></i>`;
    $('warMe').innerHTML = `<span>${WR.coop() ? '우리 성' : '내 성'} ${Math.ceil(my.hp)}</span><div class="hb me">${bar(my.hp, me)}</div>`;
    $('warEn').innerHTML = `<span>${WR.pvp() ? G.Net.name(G.Net.other(who)) : '컴퓨터'} 성 ${Math.ceil(en.hp)}</span><div class="hb en">${bar(en.hp, 1 - me)}</div>`;
    const cnt = WR.coop() ? `내 병사 ${WR.myCount()} · 우리 편 ${c0} : ${c1}` : `병사 ${me ? c1 : c0} : ${me ? c0 : c1}`;
    $('warMid').innerHTML = (WR.pvp() ? `<small>${G.Net.state}</small>` : '') + `<b>${Math.floor(st.coins)}원</b> <small>+${4 + 3 * st.lv.mine}/초 · ${WR.AGES[st.lv.age]} · ${cnt}</small>` + (WR.waiting() ? `<small class="wait">${G.Net.name(G.Net.other(who))}가 전쟁 세상 → 형제 대결로 들어오길 기다리는 중</small>` : '') + (WR.coop() ? `<small class="wait">🤝 ${WR.coopInfo()}</small>` : '') + hillLine();
    warPanel();
    if (!$('warUp').hidden) warUp();
    // 🏞 강과 다리 전쟁터: [⛰ 언덕] 대신 [🌉 다리] 단추
    const bi = WR.bridgeInfo ? WR.bridgeInfo() : { on: false }, bb = $('warBridge'), hb = document.querySelector('.wo[data-o=hill]');
    bb.hidden = !bi.on; if (hb) hb.hidden = bi.on;
    if (bi.on) { const t = '🌉 ' + (bi.b ? '보라' : '노랑'); if (bb.textContent !== t) bb.textContent = t; bb.dataset.b = bi.b; }
    // 🔨 성 고치기 단추 (컴퓨터랑·연합군만)
    const f = WR.fixInfo(), fb = $('warFix');
    fb.hidden = !f.on; fb.parentNode.classList.toggle('fix', f.on);
    if (f.on) {
      const t = f.left <= 0 ? '🔨 다 썼어요' : f.cd > 0 ? '🔨 ' + Math.ceil(f.cd) + '초' : '🔨 고치기 ' + f.left;
      if (fb.textContent !== t) fb.textContent = t;
      fb.classList.toggle('far', !f.near); fb.classList.toggle('wait', f.cd > 0 || f.left <= 0);
      fb.classList.toggle('go', f.near && f.cd <= 0 && f.left > 0 && my.hp < WR.maxHp(me));
    }
    // 🪵 나무 울타리 단추 (컴퓨터랑·연합군만)
    const fi = WR.fenceInfo(), wb = $('warFence');
    wb.hidden = !fi.on;
    if (fi.on) {
      const t = fi.left <= 0 ? '🪵 다 썼어요' : fi.cd > 0 ? '🪵 ' + Math.ceil(fi.cd) + '초' : '🪵 울타리 ' + fi.left;
      if (wb.textContent !== t) wb.textContent = t;
      wb.classList.toggle('wait', fi.cd > 0 || fi.left <= 0 || !fi.ok || st.coins < fi.cost);
    }
    // 🏹 궁수탑 단추 · 올라가기/쏘기 (컴퓨터랑·연합군만)
    const ti = WR.towerInfo ? WR.towerInfo() : { on: false }, tb = $('warTower'), sb = $('warShoot');
    tb.hidden = !ti.on;
    if (ti.on) {
      const t = ti.left <= 0 ? '🏹 다 썼어요' : '🏹 탑 ' + ti.left;
      if (tb.textContent !== t) tb.textContent = t;
      tb.classList.toggle('wait', ti.left <= 0 || !ti.ok || st.coins < ti.cost);
    }
    // 🌀 순간이동 문 (컴퓨터랑·연합군만)
    const gi = WR.gateInfo ? WR.gateInfo() : { on: false }, gb = $('warGate');
    gb.hidden = !gi.on;
    if (gi.on) { if (gb.textContent !== gi.label) gb.textContent = gi.label; gb.classList.toggle('wait', !!gi.wait); }
    const sv = ti.on && !cityView && (ti.top || ti.near);
    sb.hidden = !sv;
    if (sv) { const t = ti.top ? (ti.shootCd > 0 ? '🏹 장전 중…' : '🏹 쏘기') : '🏹 탑에 올라가기'; if (sb.textContent !== t) sb.textContent = t; sb.classList.toggle('wait', ti.top && ti.shootCd > 0); }
    // ✨ 병사 합체: 검병 5명이 모였을 때만 나타나요
    $('warMerge').hidden = cityView || !WR.mergeInfo().ok;
    // 🐢 방패 거북이: 검병 3명이 모였을 때만, 화살이 날아올 만하면 반짝
    const tt = WR.turtleInfo(), tu = $('warTurtle');
    tu.hidden = cityView || !tt.ok;
    if (!tu.hidden) { const t = tt.on ? '🐢 엉금엉금~' : tt.cd > 0 ? '🐢 ' + Math.ceil(tt.cd) + '초' : tt.now ? '🐢 지금이야!' : '🐢 거북이!'; if (tu.textContent !== t) tu.textContent = t; tu.classList.toggle('wait', !tt.on && tt.cd > 0); tu.classList.toggle('now', !!tt.now); }
    // 🗿 골렘 올라타기: 내 골렘 옆에서만 → 타면 [👣 쿵!]·[내리기]
    const ri = WR.rideInfo(), rb = $('warRide');
    rb.hidden = cityView || !(ri.on || ri.near); $('warRideOff').hidden = cityView || !ri.on; document.body.classList.toggle('riding', ri.on && !cityView);
    if (!rb.hidden) { const t = !ri.on ? '🗿 올라타기' : ri.cd > 0 ? '👣 ' + Math.ceil(ri.cd) + '초' : '👣 쿵!'; if (rb.textContent !== t) rb.textContent = t; rb.classList.toggle('wait', ri.on && ri.cd > 0); rb.classList.toggle('st', ri.on); }
    // 🍉 수박 투석기: 가까이 갔을 때만 (싣기 → 발사)
    const mi = WR.melonInfo(), mb = $('warMelon');
    mb.hidden = cityView || !mi.near;
    if (!mb.hidden) { const t = !mi.load ? '🍉 싣기' : mi.cd > 0 ? '🍉 ' + Math.ceil(mi.cd) + '초' : mi.king ? '🍉 왕수박 발사!' : '🍉 발사!'; if (mb.textContent !== t) mb.textContent = t; mb.classList.toggle('wait', mi.load && mi.cd > 0); mb.classList.toggle('king', !!mi.king && mi.cd <= 0); }
  };
  $('warFix').addEventListener('click', e => { e.stopPropagation(); WR.repair(); G.warHud(); });
  $('warFence').addEventListener('click', e => { e.stopPropagation(); WR.fence(); G.warHud(); });
  $('warTower').addEventListener('click', e => { e.stopPropagation(); WR.tower(); G.warHud(); });
  $('warGate').addEventListener('click', e => { e.stopPropagation(); WR.gate(); G.warHud(); });
  $('warBridge').addEventListener('click', e => { e.stopPropagation(); WR.bridge(); G.warHud(); });
  for (const [id, f] of [['warRide', () => WR.ride()], ['warRideOff', () => WR.rideOff()]]) { $(id).addEventListener('pointerdown', e => e.stopPropagation()); $(id).addEventListener('click', e => { e.stopPropagation(); f(); G.warHud(); }); }
  $('warMelon').addEventListener('pointerdown', e => e.stopPropagation());
  $('warMelon').addEventListener('click', e => { e.stopPropagation(); WR.melon(); G.warHud(); });
  $('warTurtle').addEventListener('pointerdown', e => e.stopPropagation());
  $('warTurtle').addEventListener('click', e => { e.stopPropagation(); WR.turtle(); G.warHud(); });
  $('warMerge').addEventListener('pointerdown', e => e.stopPropagation());
  $('warMerge').addEventListener('click', e => { e.stopPropagation(); WR.merge(); G.warHud(); });
  $('warShoot').addEventListener('pointerdown', e => e.stopPropagation());
  $('warShoot').addEventListener('click', e => { e.stopPropagation(); const i = WR.towerInfo(); if (i.top) WR.towerShoot(); else WR.climb(); G.warHud(); });
  G.warEnd = function (r) {
    if (!r) { $('warEnd').hidden = true; return; }
    if (r === 'win') { G.FX.fireworks(P.x, P.y + 4, P.z, 8); G.Harbor.confetti(P.x, P.y, P.z, 8); }
    $('warEndT').textContent = r === 'win' ? '승리! 상대 성을 무너뜨렸어요' : '아쉽게 졌어요… 다시 도전!';
    $('warEnd').hidden = false; if (document.exitPointerLock) document.exitPointerLock();
  };
  $('warAgain').addEventListener('click', () => { WR.restart(); $('warEnd').hidden = true; });

  // 새 놀이(fun.js)가 쓰는 것들
  G.ui = { syncMove, renderBar, queueSave, updateHud, isCity: () => cityView, mode: () => mode, who: () => who, stopBuild: () => setBuild(null), target: () => target(), sel: () => sel };

  // ---------- 채팅 ----------
  const QUICK = ['안녕!', '이리 와!', '도와줘!', '최고야!', '같이 짓자', '공격해!', '후퇴!', 'ㅋㅋㅋ', '고마워', '잘 자'];
  $('chatQuick').innerHTML = QUICK.map(t => `<button data-q="${t}">${t}</button>`).join('');
  function sendChat(t) { G.Net.chat(t); $('chatIn').value = ''; }
  $('chatQuick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { sendChat(b.dataset.q); $('chatBox').hidden = true; } });
  $('chatSend').addEventListener('click', () => { sendChat($('chatIn').value); });
  $('chatIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { sendChat($('chatIn').value); } if (e.key === 'Escape') $('chatBox').hidden = true; });
  $('chatIn').addEventListener('keyup', e => e.stopPropagation());
  $('bChat').addEventListener('click', e => { e.stopPropagation(); const box = $('chatBox'); box.hidden = !box.hidden; if (!box.hidden) { if (document.exitPointerLock) document.exitPointerLock(); if (!document.body.classList.contains('touch')) setTimeout(() => $('chatIn').focus(), 50); } });
  $('chatClose').addEventListener('click', () => { $('chatBox').hidden = true; });
  G.onChat = function (w, text) {
    const el = document.createElement('div');
    el.className = 'cl ' + w;
    const nm = document.createElement('b'); nm.textContent = G.Net.name(w); const tx = document.createElement('span'); tx.textContent = ' ' + text;
    el.append(nm, tx); $('chatLog').appendChild(el);
    while ($('chatLog').children.length > 6) $('chatLog').firstChild.remove();
    setTimeout(() => el.classList.add('old'), 12000);
  };
  requestAnimationFrame(loop);
  addEventListener('pagehide', doSave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) doSave(); });
})(window.G);
