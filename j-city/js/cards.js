// J-City — 새 놀이 12/24: 🃏 뒤집어 짝 찾기 카드 마당 (J12/24-3) · 창조
// [도장] → 🃏 카드 마당 → 시작 블록을 바라보고 [🃏 짝 찾기] → 바닥에 커다란 카드가 엎어져 있어요
//   카드 위로 걸어 올라가면 휙 뒤집혀 동물 그림이 나와요. 두 장이 같으면 반짝 그대로, 다르면 1초 뒤 다시 엎어져요
//   1판 2×4(4쌍) → 2판 4×4(8쌍). 다 찾으면 동물 친구들이 카드에서 튀어나와 폴짝폴짝 행진해요
// 함께하기(yard.js 틀): 차례 없이 아무나 밟아요. 형제가 뒤집은 카드도 내 화면에 보여요(형제 색 테두리)
//   카드 자리는 놀이 번호(ss.id)로 두 기기가 똑같이 계산하고, 신호로는 '지금 뒤집은 카드 · 찾은 짝'만 보내요
//   점수는 안 세요 — 둘이 함께 다 찾기만 해요 (누가 몇 쌍 찾았는지 안 보여 줘요)
window.G = window.G || {};
(function (G) {
  const P = G.P, B = G.W.B, Y = G.Yard;
  const AN = [
    { n: '강아지', e: '🐶', c: '#f4a261' }, { n: '고양이', e: '🐱', c: '#f6d365' }, { n: '토끼', e: '🐰', c: '#f7b7d2' }, { n: '곰', e: '🐻', c: '#c08552' },
    { n: '개구리', e: '🐸', c: '#7bd389' }, { n: '펭귄', e: '🐧', c: '#7ec8e3' }, { n: '돼지', e: '🐷', c: '#ff9ebb' }, { n: '사자', e: '🦁', c: '#ffc94d' }];
  const RD = [{ rows: 2, cols: 4 }, { rows: 4, cols: 4 }], FC = 6.8, SP = 2.3, HALF = 0.95, BACK = 1.0, PARADE = 4;
  let rd = 0, up = [], matched = [new Set(), new Set()], wait = 0, lastOn = -1, parade = 0, fin = 0, time = 0, deckId = '', decks = null, flipT = 0;
  const pairs = k => RD[k].rows * RD[k].cols / 2;
  // 판마다 카드 순서 (두 기기가 같은 순서) — 2×4 판은 동물 4가지만
  function makeDecks(id) {
    const out = [];
    for (let k = 0; k < RD.length; k++) {
      const n = pairs(k), q = j => Y.rnd('cd' + id + ':' + k, j);
      const kinds = AN.map((a, i) => i).sort((a, b) => q('a' + a) - q('a' + b)).slice(0, n);
      const d = kinds.concat(kinds);
      for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(q('s' + i) * (i + 1)) % (i + 1); [d[i], d[j]] = [d[j], d[i]]; }
      out.push(d);
    }
    return out;
  }
  const DK = ss => { if (deckId !== ss.id) { deckId = ss.id; decks = makeDecks(ss.id); } return decks; };
  const spot = (k, i) => { const { rows, cols } = RD[k], r0 = Math.floor(i / cols), c0 = i % cols; return { f: FC + (r0 - (rows - 1) / 2) * SP, r: (c0 - (cols - 1) / 2) * SP }; };
  function under(ss) { const q = M.rel(ss.y, P.x, P.z), n = pairs(rd) * 2; for (let i = 0; i < n; i++) { const s = spot(rd, i); if (Math.abs(q.f - s.f) < HALF && Math.abs(q.r - s.r) < HALF) return i; } return -1; }
  const partnerUp = ss => (M.duo() && ss.pd && ss.pd.r === rd && Array.isArray(ss.pd.u) ? ss.pd.u.filter(i => Number.isInteger(i)) : []);
  function mergePartner(ss) {
    if (!M.duo() || !ss.pd || !ss.pd.m || typeof ss.pd.m !== 'object') return;
    for (let k = 0; k < RD.length; k++) {
      const l = ss.pd.m[k]; if (!Array.isArray(l)) continue;
      for (const i of l) if (Number.isInteger(i) && i >= 0 && i < pairs(k) * 2 && !matched[k].has(i)) {
        matched[k].add(i);
        if (k === rd && up.includes(i)) { up = up.filter(v => v !== i); wait = 0; }
      }
    }
  }
  function roundDone(ss) {
    parade = 0.001; up = []; wait = 0;
    const c = M.at(ss.y, FC, 0);
    Y.snd('fanfare'); setTimeout(() => Y.snd('clap'), 500); G.FX.fireworks(c.x, ss.y.y + 5, c.z, 6);
    G.toast(rd === RD.length - 1 ? '🃏 다 찾았어요! 동물 친구들이 행진해요' : '🃏 ' + pairs(rd) + '쌍 다 찾았어요! 동물 친구들이 폴짝폴짝 · 다음 판은 16장!');
  }
  const M = G.Cards = Y.make({
    pre: 'crd', base: B.CRD, f0: 0, r0: 6, icon: '🃏', title: '짝 찾기 카드 놀이를 해요', play: '짝 찾기', slot: { jh: [0.8, -1.6], jy: [0.8, 1.6] },
    tip: '카드 위로 걸어가면 휙 뒤집혀요. 같은 그림 두 장을 찾아요!',
    extras: () => { const m = {}; for (let k = 0; k < RD.length; k++) m[k] = [...matched[k]]; return { r: rd, u: up.slice(), m }; },
    begin(ss) { rd = 0; up = []; matched = [new Set(), new Set()]; wait = 0; lastOn = -1; parade = 0; fin = 0; deckId = ''; DK(ss); P.pitch = -0.32; },
    end() { up = []; },
    step(dt, ss) {
      const dk = DK(ss)[rd];
      mergePartner(ss);
      if (parade) {
        parade += dt;
        if (parade > PARADE) {
          if (rd < RD.length - 1) { rd++; parade = 0; lastOn = under(ss); /* 서 있던 자리 카드는 저절로 안 뒤집혀요 */ G.toast('🃏 2판! 카드가 16장이에요. 같은 그림을 기억해요'); Y.snd('click'); }
          else if (!fin) { fin = 1; M.finish(); }
        }
        return;
      }
      if (matched[rd].size >= dk.length) { roundDone(ss); M.send(); return; }
      // 틀린 두 장: 잠깐 보여 주고 다시 엎어요
      if (wait > 0) { wait -= dt; if (wait <= 0) { up = []; Y.snd('tink'); M.send(); } }
      const on = under(ss);
      if (on !== lastOn) {
        lastOn = on;
        if (on >= 0 && wait <= 0 && up.length < 2 && !matched[rd].has(on) && !up.includes(on) && !partnerUp(ss).includes(on)) {
          up.push(on); flipT = time; Y.snd('pop');
          if (up.length === 2) {
            const [a, b] = up;
            if (dk[a] === dk[b]) {
              matched[rd].add(a); matched[rd].add(b); up = [];
              const s = spot(rd, b), c = M.at(ss.y, s.f, s.r), A = AN[dk[a]];
              setTimeout(() => Y.snd('yay'), 200); G.FX.pop && G.FX.pop(c.x, ss.y.y + 0.8, c.z, 0xffd23f, 14, 1.6);
              G.toast('✨ 찾았다! ' + A.e + ' ' + A.n + ' 두 장' + (M.duo() ? '' : ' · ' + matched[rd].size / 2 + '/' + pairs(rd) + '쌍'));
            } else { wait = BACK; setTimeout(() => Y.snd('oops'), 250); }
          }
          M.send();
        }
      }
      const q = M.rel(ss.y, P.x, P.z);
      if (q.f < -1.5 || q.f > 11.6 || q.r < -7.6 || q.r > 7.6) { const o = M.at(ss.y, Math.max(-1, Math.min(11.2, q.f)), Math.max(-7.2, Math.min(7.2, q.r))); if (!P.hit(o.x, P.y, o.z)) { P.x = o.x; P.z = o.z; } }
    },
    hud(ss) {
      const n = pairs(rd), got = matched[rd].size / 2, head = (rd + 1) + '/' + RD.length + '판 · 찾은 짝 ' + got + '/' + n + (M.duo() ? ' (둘이 함께)' : '');
      if (ss.end || fin) return { big: '🃏 다 찾았어요!', cls: 'go', small: '동물 친구들이 고마워해요' };
      if (parade) return { big: '🎉 ' + n + '쌍 다 찾았어요!', cls: 'go', small: rd < RD.length - 1 ? '다음 판은 카드 16장!' : '동물 친구들 행진!' };
      if (wait > 0) return { big: '앗, 달라요! 기억해 둬요', cls: '', small: head };
      if (up.length === 1) return { big: '짝꿍 카드는 어디 있을까?', cls: 'go', small: head };
      return { big: '🃏 카드 위로 걸어가요', cls: '', small: head };
    },
    draw
  });

  // ---------- 모형: 카드(앞면 그림·뒷면 무늬·테두리) · 행진하는 동물 ----------
  let made = false, cards = [], faces = [], backT = null, frameM = [], hop = [];
  function faceTex(a) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 128); g.fillStyle = a.c; g.beginPath(); g.arc(64, 54, 44, 0, 7); g.fill();
    g.font = '58px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.e, 64, 56);
    g.font = '22px Jua, sans-serif'; g.fillStyle = '#3b2414'; g.fillText(a.n, 64, 112);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function backTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#3f7bd6'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#5a93e8'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 16, j * 16, 16, 16);
    g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill();
    g.font = '44px Jua, sans-serif'; g.fillStyle = '#3f7bd6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 67);
    return new THREE.CanvasTexture(c);
  }
  const PG = new THREE.PlaneGeometry(1.8, 1.8), FG = new THREE.BoxGeometry(2.0, 0.1, 2.0);
  function cardMesh() {
    const g = new THREE.Group(), flip = new THREE.Group();
    const fr = new THREE.Mesh(FG, frameM[0]); fr.position.y = 0.05; g.add(fr);
    const back = new THREE.Mesh(PG, new THREE.MeshLambertMaterial({ map: backT })); back.rotation.x = -Math.PI / 2; back.position.y = 0.02; flip.add(back);
    const front = new THREE.Mesh(PG, new THREE.MeshLambertMaterial({ map: faces[0] })); front.rotation.x = Math.PI / 2; front.position.y = -0.02; flip.add(front);
    flip.position.y = 0.13; g.add(flip); g.userData = { flip, front, fr, ang: 0, k: -1 }; g.visible = false; G.scene.add(g); return g;
  }
  function model() {
    made = true; backT = backTex();
    for (const a of AN) faces.push(faceTex(a));
    frameM = [0xffffff, 0x2f6fd6, 0xff6fae, 0xffd23f].map(c => new THREE.MeshLambertMaterial({ color: c }));
    for (let i = 0; i < 16; i++) cards.push(cardMesh());
    for (let i = 0; i < 8; i++) { const s = Y.tag(AN[i].e + ' ' + AN[i].n, 1.7); s.visible = false; G.scene.add(s); hop.push(s); }
  }
  function hide() { if (!made) return; for (const c of cards) c.visible = false; for (const s of hop) s.visible = false; }
  function draw(dt, y, ss) {
    time += dt; if (!y) { hide(); return; }
    if (!made) model();
    const on = ss && ss.in, k = on ? rd : 0, n = pairs(k) * 2, dk = on ? DK(ss)[k] : null, [fx, fz] = Y.DIRS[y.d], yaw = Math.atan2(-fx, -fz);
    const pu = on ? partnerUp(ss) : [], pcol = M.who() === 'jh' ? 2 : 1, mcol = M.who() === 'jh' ? 1 : 2;
    for (let i = 0; i < 16; i++) {
      const c = cards[i]; if (i >= n) { c.visible = false; continue; }
      const s = spot(k, i), p = M.at(y, s.f, s.r), u = c.userData;
      c.visible = true; c.position.set(p.x, y.y, p.z); c.rotation.set(0, yaw, 0);
      let face = false, col = 0;
      if (on) {
        const m = matched[k].has(i), mine = up.includes(i), his = pu.includes(i);
        face = m || mine || his || !!parade; col = m || parade ? 3 : mine ? mcol : his ? pcol : 0;
        if (dk && u.k !== dk[i]) { u.k = dk[i]; u.front.material.map = faces[dk[i]]; u.front.material.needsUpdate = true; }
      } else face = i === Math.floor(time / 2.5) % n && (time % 2.5) < 1.2; // 쉬는 동안 한 장씩 살짝 보여 줘요
      if (!on && u.k !== i % 8) { u.k = i % 8; u.front.material.map = faces[i % 8]; u.front.material.needsUpdate = true; }
      const want = face ? Math.PI : 0; u.ang += (want - u.ang) * Math.min(1, dt * 10);
      u.flip.rotation.x = u.ang; u.flip.position.y = 0.13 + Math.sin(u.ang) * 0.7;
      u.fr.material = frameM[col];
      if (on && matched[k].has(i) && !parade) u.flip.position.y = 0.13 + Math.abs(Math.sin(time * 3 + i)) * 0.06;
    }
    // 🎉 행진: 찾은 동물이 카드에서 튀어나와 둥글게 폴짝폴짝
    for (const s of hop) s.visible = false;
    if (on && parade && dk) {
      const kinds = [...new Set(dk)], c = M.at(y, FC, 0);
      kinds.forEach((a, j) => {
        const s = hop[a], ang = j / kinds.length * Math.PI * 2 + parade * 1.2, rr = Math.min(1, parade) * (kinds.length > 4 ? 4.2 : 3.2);
        s.visible = true; s.position.set(c.x + Math.cos(ang) * rr, y.y + 1.2 + Math.abs(Math.sin(parade * 6 + j)) * 1.1, c.z + Math.sin(ang) * rr);
      });
    }
  }
  M._t = { makeDecks, st: () => ({ rd, up, matched: matched.map(s => [...s]), wait, parade, fin }), under: () => under(M._dbg().ss), spot };
})(window.G);
