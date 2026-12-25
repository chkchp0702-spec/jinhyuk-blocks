// J-City — 새 놀이 12/12: 🏗 뚝딱 놀이 도장(창조 세상) · 🧊 얼음 첫 안내 · 12/13: 🌀 뒤죽박죽 미로 도장 · 12/15: 🖼 큰 그림 도장 (J12/15-4) · 12/16: 🎲 주사위 말판 (J12/16-4)
// 🖼 큰 그림 도장: 그림판(가로 10 × 세로 6)에 색칠하면 색 블록(41~50)으로 내 앞에 세로 벽 그림이 뿅! 크기 ×1(10×6) · ×2(20×12)
//   '빈칸' 칸은 블록을 안 놓아서 그림 모양대로 서요. 그림은 'jc-pic-<누구>'에 따로 저장(마을 깃발은 그대로)
// 놀이 도장: 큰 나무·얼음 미끄럼틀·통통 놀이터·점프 코스·도레미 계단을 바라보는 쪽으로 한 번에 뿅!
//   빈 칸(공기·물)에만 놓여서 형제가 만든 블록은 절대 덮지 않아요. 한 번 찍고 2초 쉬기.
//   (집·탑·분수 같은 건물은 [짓기]에 이미 있어서 도장은 '놀이터'만 있어요)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const $ = id => document.getElementById(id);
  const Pl = G.Play = {};
  let who = null, mode = null, cur = null, cd = 0, ghost = null, gKey = '', spot = null;
  const MAXC = 420;

  // 모양: [앞으로 f, 위로 y, 오른쪽 r, 블록] 목록 — 내 발 앞 첫 칸이 f=0, 바닥 위 첫 칸이 y=0
  const fillUnder = (L, f, top, r, b, under) => { for (let y = 0; y < top; y++) L.push([f, y, r, under]); L.push([f, top, r, b]); };
  const STAMPS = [
    {
      k: 'tree', e: '🌳', n: '큰 나무', s: '통나무 기둥에 둥근 나뭇잎', b: B.LEAF, make() {
        const L = [];
        for (let y = 0; y <= 4; y++) L.push([2, y, 0, B.LOG]);
        for (let dy = -2; dy <= 3; dy++) for (let df = -3; df <= 3; df++) for (let dr = -3; dr <= 3; dr++) {
          const d = Math.hypot(df, dy * 1.15, dr);
          if (d > 2.9 || (dy < 0 && df === 0 && dr === 0)) continue;
          if (d > 2.4 && (df * 7 + dr * 3 + dy * 5) % 3 === 0) continue; // 가장자리는 조금 듬성듬성
          L.push([2 + df, 5 + dy, dr, B.LEAF]);
        }
        return L;
      }
    },
    {
      k: 'slide', e: '🧊', n: '얼음 미끄럼틀', s: '계단으로 올라가서 얼음길로 쭈욱~', b: B.ICE, make() {
        const L = [];
        for (let r = -1; r <= 1; r++) {
          for (let f = 0; f <= 4; f++) fillUnder(L, f, f, r, B.COBBLE, B.COBBLE); // 올라가는 계단
          for (let f = 5; f <= 6; f++) fillUnder(L, f, 5, r, B.PLANK, B.COBBLE); // 꼭대기
          for (let f = 7; f <= 11; f++) fillUnder(L, f, 11 - f, r, B.ICE, B.COBBLE); // 얼음 내리막
          for (let f = 12; f <= 22; f++) L.push([f, 0, r, B.ICE]); // 쭈욱 얼음길
        }
        for (const r of [-2, 2]) { for (let f = 5; f <= 6; f++) L.push([f, 6, r, B.GLASS]); for (let f = 7; f <= 11; f++) L.push([f, 12 - f, r, B.GLASS]); }
        return L;
      }
    },
    {
      k: 'bounce', e: '🪀', n: '통통 놀이터', s: '통통 → 나무 마루 → 통통 → 금 꼭대기!', b: B.BOUNCE, make() {
        const L = [];
        for (let r = -1; r <= 1; r++) {
          for (let f = 0; f <= 2; f++) L.push([f, 0, r, B.BOUNCE]);
          for (let f = 5; f <= 7; f++) fillUnder(L, f, 3, r, B.PLANK, B.LOG);
          for (let f = 8; f <= 10; f++) fillUnder(L, f, 3, r, B.BOUNCE, B.LOG);
          for (let f = 13; f <= 15; f++) fillUnder(L, f, 6, r, B.GOLD, B.BRICK);
        }
        L.push([14, 7, 0, B.CRYSTAL]);
        return L;
      }
    },
    {
      k: 'course', e: '🏁', n: '점프 코스', s: '출발 깃발 → 징검돌 폴짝 → 도착 깃발 (시계가 재 줘요)', b: B.START, make() {
        const L = [], stones = [[2, 0], [4, 1], [6, 1], [8, 2], [10, 1], [12, 0]];
        for (let r = -1; r <= 1; r++) {
          L.push([0, 0, r, B.START]);
          for (const [f, h] of stones) fillUnder(L, f, h, r, h === 2 ? B.GOLD : B.COBBLE, B.COBBLE);
          L.push([14, 0, r, B.FINISH]);
        }
        return L;
      }
    },
    {
      // 🌀 뒤죽박죽 미로: 찍을 때마다 새로 만드는 11×11 미로 (가운데 칸이 있도록 9×9 대신 11×11)
      //   입구 앞 출발 깃발 → 가운데 도착 깃발(위에 금 블록이 떠 있어서 멀리서도 보여요). 울타리는 3칸 높이라 넘어갈 수 없어요
      //   시계가 도는 동안 날면 반칙(점프 코스 시계 그대로) · 미로 울타리는 못 부숴요(game.js)
      k: 'maze', e: '🌀', n: '뒤죽박죽 미로', s: '찍을 때마다 다른 미로! 가운데 바둑판 깃발까지 (시계가 재 줘요)', b: B.HEDGE, fresh: true, make() {
        const N = 5, S = N * 2 + 1, wall = [];
        for (let a = 0; a < S; a++) { wall.push([]); for (let b = 0; b < S; b++) wall[a].push(true); }
        // 길 파기 (되돌아가며 파는 미로) — 입구 칸에서 시작
        const st = [[1, N]]; wall[1][N] = false;
        while (st.length) {
          const [a, b] = st[st.length - 1];
          const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([da, db]) => [a + da, b + db, a + da / 2, b + db / 2]).filter(([na, nb2]) => na > 0 && na < S && nb2 > 0 && nb2 < S && wall[na][nb2]);
          if (!nb.length) { st.pop(); continue; }
          const [na, nb2, ma, mb] = nb[Math.random() * nb.length | 0];
          wall[ma][mb] = false; wall[na][nb2] = false; st.push([na, nb2]);
        }
        // 가끔 벽 한두 개를 더 뚫어서 길이 하나뿐이지 않게 (너무 어렵지 않게)
        for (let k = 0; k < 3; k++) { const a = 1 + (Math.random() * (S - 2) | 0), b = 1 + (Math.random() * (S - 2) | 0); if ((a + b) % 2 === 1 && wall[a][b]) wall[a][b] = false; }
        wall[0][N] = false; // 입구
        const L = [[0, 0, 0, B.START]];
        for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) if (wall[a][b]) for (let y = 0; y < 3; y++) L.push([1 + a, y, b - N, B.HEDGE]);
        L.push([1 + N, 0, 0, B.FINISH], [1 + N, 3, 0, B.GOLD]);
        return L;
      }
    },
    {
      // 🖼 큰 그림 도장: 고르면 그림판이 먼저 떠요. 칸은 picCells() 가 그림으로 만들어요
      k: 'pic', e: '🖼', n: '큰 그림', s: '그림판에 색칠하면 블록 그림이 크게 뿅! 형제랑 나란히 세워 미술관 만들기', b: B.COLOR + 8, pic: true, make: () => picCells()
    },
    {
      // 🎲 주사위 말판 (J12/16-4): 출발 → 18칸 → 도착, 칸은 2×2. 4줄로 꼬불꼬불, 줄 바뀌는 곳은 회색 다리
      //   노랑 +2 · 초록 별 '한 번 더' 칸(party.js 가 멈춘 칸을 알려 줘요). 뒤로 가기·쉬기 칸은 없어요. 출발 옆에 주사위 블록
      k: 'board', e: '🎲', n: '주사위 말판', s: '출발 → 도착 20칸! 굴린 만큼 가요 · 노랑 +2 · 초록 별 한 번 더', b: B.DICE, make() {
        const L = [], SP = { 3: B.BD_FWD, 7: B.BD_AGAIN, 11: B.BD_FWD, 14: B.BD_AGAIN, 17: B.BD_FWD };
        for (let i = 0; i < 20; i++) {
          const row = i / 5 | 0, c0 = i % 5, col = row % 2 ? 4 - c0 : c0;
          const b = i === 0 ? B.BD_GO : i === 19 ? B.BD_GOAL : SP[i] || (i % 2 ? B.BD_A : B.BD_B);
          for (let a = 0; a < 2; a++) for (let d = 0; d < 2; d++) L.push([row * 3 + a, 0, col * 2 + d - 5, b]);
        }
        for (const [row, col] of [[0, 4], [1, 0], [2, 4]]) for (let d = 0; d < 2; d++) L.push([row * 3 + 2, 0, col * 2 + d - 5, B.COBBLE]);
        L.push([0, 0, -7, B.DICE]);
        return L;
      }
    },
    {
      // 🎼 기억 실로폰 (J12/17-1): 기억 블록을 가운데 두고 도레미파솔라시 7칸이 반원으로 빙 둘러요(칸 사이 한 칸씩 띄움)
      //   기억 블록을 바라보고 [🎼 기억 놀이] → 반짝이는 차례대로 따라 밟기 (tune.js)
      k: 'tune', e: '🎼', n: '기억 실로폰', s: '반짝이는 순서대로 따라 밟기! 형제에게 소리 문제도 내요', b: B.TUNE, make() {
        //   나무 마루(7×13) 위에 소리 블록이 마루와 같은 높이로 박혀 있어서 뛰지 않고 걸어 다니며 밟아요
        const L = [], at = {};
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 6, f = 1 + Math.round(Math.cos(a) * 4), r = Math.round(Math.sin(a) * 4.6);
          at[f + ',' + r] = B.NOTE + i;
        }
        for (let f = 0; f <= 6; f++) for (let r = -6; r <= 6; r++) L.push([f, 0, r, at[f + ',' + r] || B.PLANK]);
        L.push([1, 1, 0, B.TUNE]);
        return L;
      }
    },
    {
      // 💪 줄다리기 마당 (J12/18-1): 시작 블록 값에 방향이 들어가요(cellsAt). 줄·골렘은 tug.js 가 그려요
      k: 'tug', e: '💪', n: '줄다리기 마당', s: '둥! 할 때 영차! 순둥이 골렘이랑 줄다리기 (형제는 같은 편)', b: B.TUG, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -2; r <= 2; r++) L.push([f, 0, r, f === 7 ? B.COLOR + 1 : f === 5 ? B.COLOR + 4 : f === 9 ? B.COLOR + 5 : B.PLANK]);
        L.push([1, 1, 2, B.TUG]);
        return L;
      }
    },
    {
      // 🎨 물감 벽 (J12/18-4): 통나무 틀 안에 하얀 캔버스 12×6 (paint.js)
      k: 'paint', e: '🎨', n: '물감 벽', s: '물감 공을 휙~ 철퍽! 형제랑 하얀 데가 없어질 때까지', b: B.CANVAS + 6, make() {
        const L = [];
        for (let y = 0; y <= 7; y++) for (let r = -7; r <= 6; r++) L.push([4, y, r, y === 0 || y === 7 || r === -7 || r === 6 ? B.LOG : B.CANVAS]);
        return L;
      }
    },
    {
      // 🐻 무궁화 마당 (J12/18-6): 초록 출발선 → 노란 도착선, 끝에 곰(mugung.js 가 그려요)
      k: 'mugung', e: '🐻', n: '무궁화 마당', s: '무궁화 꽃이 피었습니다~ 곰이 돌아보면 얼음! 둘 다 곰 등을 톡', b: B.MUG, make() {
        const L = [];
        for (let f = 0; f <= 19; f++) for (let r = -3; r <= 3; r++) L.push([f, 0, r, f === 2 ? B.COLOR + 4 : f === 16 ? B.COLOR + 3 : f > 16 ? B.HAY : (f + r) % 2 ? B.PLANK : B.LEAF]);
        L.push([1, 1, 3, B.MUG]);
        return L;
      }
    },
    {
      // 🧽 스펀지 벽 마당 (J12/18-8): 물웅덩이 + 노는 자리 + 벽이 오는 길. 벽은 sponge.js 가 그려요
      k: 'sponge', e: '🧽', n: '스펀지 벽 마당', s: '말랑한 벽이 와요! 구멍으로 쏙~ 부딪히면 물에 퐁당', b: B.SPG, make() {
        const L = [];
        for (let f = 0; f <= 17; f++) for (let r = -4; r <= 4; r++) L.push([f, 0, r, f >= 1 && f <= 3 && Math.abs(r) <= 3 ? B.WATER : Math.abs(r) === 4 || f === 0 ? B.COBBLE : f >= 4 && f <= 9 ? (Math.abs(r) <= 0 || Math.abs(r) === 3 ? B.COLOR + 5 : B.WALL) : B.PLANK]);
        L.push([5, 1, 4, B.SPG]);
        return L;
      }
    },
    {
      // 🤖 로봇 마당 (J12/19-6): 6×6 바둑판 + 돌 테두리. 로봇·별·상자는 robot.js 가 그려요
      k: 'robot', e: '🤖', n: '로봇 마당', s: '화살표 카드를 줄줄이 놓고 출발! 로봇을 별까지 보내요 (10판)', b: B.ROB, make() {
        const L = [];
        for (let f = 0; f <= 8; f++) for (let r = -4; r <= 3; r++) L.push([f, 0, r, f === 0 ? B.PLANK : f === 1 || f === 8 || r === -4 || r === 3 ? B.COBBLE : (f + r + 8) % 2 ? B.WALL : B.COLOR + 5]);
        L.push([0, 1, 2, B.ROB]);
        return L;
      }
    },
    {
      // 🎳 볼링 언덕 (J12/20-3): 꼭대기(높이 5) → 무지개 내리막 → 나무 레인 → 푹신한 건초. 겉만 쌓아요. 핀은 bowl.js 가 그려요
      k: 'bowl', e: '🎳', n: '볼링 언덕', s: '내가 볼링공! 데굴데굴 굴러서 웃는 핀을 와르르', b: B.BOWL, make() {
        const L = [];
        for (let f = 0; f <= 8; f++) { const h = f <= 3 ? 5 : 8 - f; for (let r = -2; r <= 2; r++) { L.push([f, h, r, f <= 3 ? ((f + r + 8) % 2 ? B.PLANK : B.LEAF) : B.COLOR + [1, 2, 3, 4, 5][f - 4]]); for (let y = 0; y < h; y++) if (Math.abs(r) === 2 || f === 0) L.push([f, y, r, B.LEAF]); } }
        for (let f = 9; f <= 20; f++) for (let r = -3; r <= 3; r++) { L.push([f, 0, r, Math.abs(r) === 3 ? B.COBBLE : f >= 12 && f <= 18 ? B.WALL : B.PLANK]); if (f === 20) for (let y = 1; y <= 2; y++) L.push([f, y, r, B.HAY]); else if (Math.abs(r) === 3) L.push([f, 1, r, B.COLOR + (f % 2 ? 6 : 0)]); }
        L.push([0, 0, 3, B.PLANK], [0, 0, 4, B.PLANK], [1, 0, 3, B.PLANK], [1, 0, 4, B.PLANK], [0, 1, 4, B.BOWL]);
        return L;
      }
    },
    {
      // 🍕 왕피자 (J12/20-4): 지름 13칸 피자 + 토핑 자리 3곳 + 골렘 자리. 토핑·통·골렘은 pizza.js 가 그려요
      k: 'pizza', e: '🍕', n: '왕피자', s: '운동장만 한 피자에 토핑을 톡톡! 골렘이 한입에 냠', b: B.PIZ, make() {
        const L = [], at = {}, put = (f, r, b) => { const k = f + ',' + r; if (!at[k]) { at[k] = 1; L.push([f, 0, r, b]); } };
        for (let f = 1; f <= 15; f++) for (let r = -7; r <= 7; r++) { const d = Math.hypot(f - 8, r); if (d < 6.6) put(f, r, d > 5.5 ? B.HAY : d > 4.9 ? B.COLOR + 1 : B.COLOR + 3); }
        for (const [F, R, b] of [[6, 9, B.COLOR + 1], [6, -9, B.COLOR + 2], [15, 7, B.COLOR + 4]]) for (let f = F - 1; f <= F + 1; f++) for (let r = R - 1; r <= R + 1; r++) put(f, r, b);
        for (let f = 15; f <= 18; f++) for (let r = -2; r <= 2; r++) put(f, r, (f + r) % 2 ? B.WALL : B.COLOR + 1);
        for (let f = 0; f <= 2; f++) for (let r = 2; r <= 4; r++) put(f, r, B.PLANK);
        L.push([0, 1, 4, B.PIZ]);
        return L;
      }
    },
    {
      // 🦒 동물 탑 마당 (J12/20-5): 동그란 풀밭 무대. 동물·풍선·구름은 tower.js 가 그려요
      k: 'tower', e: '🦒', n: '동물 탑 마당', s: '동물을 톡! 떨어뜨려 구름까지 쌓기. 흔들흔들~', b: B.TWR, make() {
        const L = []; for (let f = 0; f <= 9; f++) for (let r = -5; r <= 5; r++) { const d = Math.hypot(f - 5, r); if (d < 5.4 || (f <= 1 && Math.abs(r) <= 4)) L.push([f, 0, r, d < 1.3 ? B.COLOR + 2 : d < 2.6 ? B.WALL : d < 3.6 ? B.COLOR + 3 : d > 4.5 ? B.COBBLE : B.COLOR + 5]); }
        L.push([0, 1, 4, B.TWR]); return L;
      }
    },
    {
      // 🪢 줄넘기 마당 (J12/20-7): 나무 마루 + 골렘 자리 둘. 줄·골렘은 rope.js 가 그려요
      k: 'rope', e: '🪢', n: '줄넘기 마당', s: '골렘 둘이 긴 줄을 휙휙! 합쳐서 20번 폴짝', b: B.ROPE, make() {
        const L = []; for (let f = 0; f <= 8; f++) for (let r = -7; r <= 7; r++) L.push([f, 0, r, f === 0 || f === 8 || Math.abs(r) === 7 ? B.COBBLE : Math.abs(r) >= 4 && f >= 4 && f <= 6 ? B.COLOR + (r > 0 ? 5 : 1) : f === 5 && Math.abs(r) <= 2 ? B.COLOR + 2 : B.PLANK]);
        L.push([0, 1, 4, B.ROPE]); return L;
      }
    },
    {
      // 😜 얼굴 벽 (J12/20-8): 무대와 색기둥. 커다란 얼굴과 조각은 face.js 가 그려요
      k: 'face', e: '😜', n: '얼굴 벽', s: '벽만 한 얼굴에 눈·코·입을 척척! 살아나서 에취~', b: B.FACE, make() {
        const L = []; for (let f = 0; f <= 10; f++) for (let r = -7; r <= 7; r++) if (f >= 5 || Math.abs(r) <= 5) L.push([f, 0, r, f === 0 || f === 10 || Math.abs(r) === 7 ? B.COBBLE : f >= 6 ? B.COLOR + ((r + 7) % 2 ? 7 : 8) : B.PLANK]);
        for (const r of [-7, 7]) for (let y = 1; y <= 5; y++) L.push([9, y, r, B.COLOR + (y % 6)]);
        L.push([0, 1, 4, B.FACE]); return L;
      }
    },
    {
      // ✨ 별 천문대 (J12/21-1): 동그란 밤색 마루 + 별 무늬. 밤하늘·별은 stars.js 가 그려요
      k: 'stars', e: '✨', n: '별 천문대', s: '숫자 순서대로 별을 이으면 별자리 동물이 살아나요', b: B.STAR, make() {
        const L = []; for (let f = 0; f <= 9; f++) for (let r = -5; r <= 5; r++) { const d = Math.hypot(f - 5, r); if (d < 5.4 || (f <= 1 && Math.abs(r) <= 4)) L.push([f, 0, r, d > 4.5 ? B.COBBLE : (f * 7 + r * 3 + 40) % 9 === 0 ? B.COLOR + 3 : d < 1.3 ? B.COLOR + 3 : B.COLOR + 6]); }
        L.push([0, 1, 4, B.STAR]); return L;
      }
    },
    {
      // 🐸 개구리 연못 (J12/21-2): 물 위 연잎 9장(2×2) + 다리가 놓일 물길 + 개구리 바위. 숫자·개구리·다리는 frog.js 가 그려요
      k: 'frog', e: '🐸', n: '개구리 연못', s: '연잎 두 개를 밟아 합이 10! 돌다리가 뿅', b: B.FROG, make() {
        const L = [];
        for (let f = 0; f <= 12; f++) for (let r = -6; r <= 7; r++) {
          const pad = f >= 3 && f <= 10 && (f - 3) % 3 !== 2 && r >= -5 && r <= 2 && (r + 5) % 3 !== 2;
          L.push([f, 0, r, f === 12 || r === -6 || r === 7 ? B.COBBLE : f <= 2 ? B.PLANK : pad ? B.COLOR + 4 : f === 11 && r >= 4 && r <= 6 ? B.COBBLE : B.WATER]);
        }
        L.push([0, 1, 4, B.FROG]); return L;
      }
    },
    {
      // 🏃 달리기 트랙 (J12/21-3): 둥근 네모 트랙 + 가운데 울타리 + 허들·통통·얼음. 바통·골렘·유령 주자는 relay.js 가 그려요
      k: 'relay', e: '🏃', n: '달리기 트랙', s: '바통 짝! 이어달리기로 우리 팀 기록 깨기', b: B.RELAY, make() {
        const L = [];
        for (let f = 0; f <= 20; f++) for (let r = -5; r <= 5; r++) {
          const inF = f >= 3 && f <= 17 && Math.abs(r) <= 1;
          let b = inF ? B.GRASS : B.COLOR + 2;
          if (!inF && f === 6 && r <= -2) b = (r % 2 === 0) ? B.COLOR : B.COLOR + 9; // 출발·도착 줄
          if (!inF && f === 11 && r >= 2) b = B.COLOR + 3; // 바통 자리
          if (!inF && f >= 1 && f <= 4 && r <= -2) b = B.ICE; // 마지막 쭈욱 얼음길
          L.push([f, 0, r, b]);
          if (inF && f >= 5 && f <= 15) { L.push([f, 1, r, B.HEDGE]); L.push([f, 2, r, B.HEDGE]); }
          if ((f === 10 || f === 14) && r <= -2) L.push([f, 1, r, B.COLOR + 8]); // 허들(저절로 폴짝)
          if (f === 7 && r >= 2) L.push([f, 1, r, B.BOUNCE]); // 통통 허들
        }
        L.push([0, 1, 5, B.RELAY]); return L;
      }
    },
    {
      // 🔨 두더지 밭 (J12/21-4): 풀밭 + 구멍 자리 흙 + 돌 테두리. 구멍·두더지·뿅망치는 mole.js 가 그려요
      k: 'mole', e: '🔨', n: '두더지 밭', s: '두더지가 쏙! 뿅망치로 뿅! 금색은 둘이 같이', b: B.MOLE, make() {
        const L = [], H = [[4, -4], [7, -4], [4, -2], [7, -2], [4, 2], [7, 2], [4, 4], [7, 4], [5.5, 0]];
        for (let f = 0; f <= 10; f++) for (let r = -6; r <= 6; r++) {
          const edge = f === 10 || r === -6 || r === 6, dirt = H.some(([a, b]) => Math.hypot(f - a, r - b) <= 1);
          L.push([f, 0, r, edge ? B.COBBLE : dirt ? B.DIRT : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 5, B.MOLE]); return L;
      }
    },
    {
      // 🦕 그림 맞추기 (J12/22-1): 풀밭 + 나무 마루 틀 자리. 조각·틀·흐릿한 그림은 jigsaw.js 가 그려요
      k: 'jig', e: '🦕', n: '그림 맞추기', s: '바닥 그림 조각을 들어서 틀에 착! 다 맞추면 그림이 살아나요', b: B.JIG, make() {
        const L = [];
        for (let f = 0; f <= 16; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 16 || r === -8 || r === 8, frame = f >= 8 && f <= 15 && Math.abs(r) <= 5;
          L.push([f, 0, r, edge ? B.COBBLE : frame ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 7, B.JIG]); return L;
      }
    },
    {
      // 🍎 사과나무 마당 (J12/22-2): 풀밭 + 나무 밑동 흙. 사과나무·사과·바구니·파이 상은 apple.js 가 그려요
      k: 'apple', e: '🍎', n: '사과나무 마당', s: '나무를 흔들면 사과가 우수수! 바구니로 받아 파이 만들기', b: B.APL, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -7; r <= 7; r++) {
          const edge = f === 14 || r === -7 || r === 7, dirt = Math.hypot(f - 8, Math.abs(r) - 3.8) <= 1.2;
          L.push([f, 0, r, edge ? B.COBBLE : dirt ? B.DIRT : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.APL]); return L;
      }
    },
    {
      // 🥁 캐럴 연주회 (J12/22-5): 풀밭 + 나무 무대 자리. 무대·북·방울·구경하는 주민·작은 트리는 carol.js 가 그려요
      k: 'carol', e: '🥁', n: '연주회 무대', s: '음표가 내려오면 톡! 둘이 징글벨 연주', b: B.CAROL, make() {
        const L = [];
        for (let f = 0; f <= 12; f++) for (let r = -7; r <= 7; r++) {
          const edge = f === 12 || r === -7 || r === 7, stage = f >= 6 && f <= 11 && Math.abs(r) <= 5;
          L.push([f, 0, r, edge ? B.COBBLE : stage ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.CAROL]); return L;
      }
    },
    {
      // 🎩 컵 속 구슬 (J12/22-6): 풀밭 + 나무 마루 무대. 토끼 마술사·컵·구슬·동그라미는 magic.js 가 그려요
      k: 'magic', e: '🎩', n: '마술 무대', s: '토끼 마술사가 섞은 컵 속 구슬 찾기', b: B.MAGIC, make() {
        const L = [];
        for (let f = 0; f <= 12; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 12 || r === -8 || r === 8, stage = f >= 5 && f <= 11 && Math.abs(r) <= 7;
          L.push([f, 0, r, edge ? B.COBBLE : stage ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.MAGIC]); return L;
      }
    },
    {
      // 🚂 무늬 기차 (J12/23-1): 풀밭 + 기찻길(조약돌) + 나무 승강장. 기차·후보 칸·동그라미는 pattern.js 가 그려요
      k: 'pat', e: '🚂', n: '기차 승강장', s: '다음에 올 기차 칸을 찾아 연결! 칙칙폭폭', b: B.PAT, make() {
        const L = [];
        for (let f = 0; f <= 12; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 12 || r === -8 || r === 8, rail = f >= 8 && f <= 10, plat = f >= 2 && f <= 6 && Math.abs(r) <= 6;
          L.push([f, 0, r, edge ? B.COBBLE : rail ? B.COBBLE : plat ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.PAT]); return L;
      }
    },
    {
      // ⚖ 흔들 저울 (J12/23-2): 풀밭 + 나무 마루. 큰 저울·동물·발판 동그라미는 scale.js 가 그려요
      k: 'scl', e: '⚖', n: '저울 마당', s: '어느 쪽이 무거울까? 맞히고 줄 세우기', b: B.SCL, make() {
        const L = [];
        for (let f = 0; f <= 12; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 12 || r === -8 || r === 8, deck = f >= 5 && f <= 11 && Math.abs(r) <= 7;
          L.push([f, 0, r, edge ? B.COBBLE : deck ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.SCL]); return L;
      }
    },
    {
      // 🃏 짝 찾기 카드 (J12/24-3): 풀밭 + 나무 마루. 카드·동물은 cards.js 가 그려요
      k: 'card', e: '🃏', n: '카드 마당', s: '카드를 밟아 뒤집고 같은 그림 두 장 찾기', b: B.CRD, make() {
        const L = [];
        for (let f = 0; f <= 13; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 13 || r === -8 || r === 8, deck = f >= 2 && f <= 12 && Math.abs(r) <= 6;
          L.push([f, 0, r, edge ? B.COBBLE : deck ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.CRD]); return L;
      }
    },
    {
      // 🏰 모래성 (J12/24-1): 모래 바닷가 + 얕은 바다(파도가 오는 쪽). 조개 테두리·파도·게는 sand.js 가 그려요
      k: 'sand', e: '🏖', n: '모래성 바닷가', s: '파도가 오기 전에 둘이 모래성 쌓기', b: B.SNDC, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -8; r <= 8; r++) {
          const side = r === -8 || r === 8, sea = f >= 10 && f <= 13;
          L.push([f, 0, r, f === 14 || side ? B.COBBLE : sea ? B.WATER : B.SAND]);
          if (side && f <= 9 && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.SNDC]); return L;
      }
    },
    {
      // 🔍 다른 곳 찾기 (J12/24-4): 풀밭 + 조약돌 길. 집 두 채는 diff.js 가 그려요
      k: 'diff', e: '🔍', n: '다른 곳 찾기', s: '똑같아 보이는 집 두 채! 다른 곳을 찾아요', b: B.DIFF, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -9; r <= 9; r++) {
          const edge = f === 14 || r === -9 || r === 9, path = f >= 1 && f <= 6 && Math.abs(r) <= 1;
          L.push([f, 0, r, edge ? B.COBBLE : path ? B.COBBLE : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.DIFF]); return L;
      }
    },
    {
      // 🧊 얼음땡 (J12/24-5): 나무 마루 마당. 골렘·얼음 기둥은 tag.js 가 그려요
      k: 'tag', e: '🧊', n: '얼음땡 마당', s: '골렘이 술래! 얼음 되면 형제가 땡!', b: B.TAG, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 14 || r === -8 || r === 8;
          L.push([f, 0, r, edge ? B.COBBLE : (f + r) % 2 ? B.PLANK : B.SAND]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.TAG]); return L;
      }
    },
    {
      // 🔮 구슬 길 (J12/24-6): 생울타리로 둘러싼 풀밭 + 구슬 탑(5칸). 구슬·컵·별·점선은 marble.js 가 그려요
      k: 'marble', e: '🔮', n: '구슬 길 마당', s: '블록으로 길을 놓아 구슬을 컵에 쏙!', b: B.MRB, make() {
        const L = [];
        for (let f = 0; f <= 15; f++) for (let r = -8; r <= 8; r++) {
          const ring = f >= 1 && (f === 1 || f === 15 || r === -8 || r === 8);
          L.push([f, 0, r, ring ? B.COBBLE : f === 0 ? B.COBBLE : B.GRASS]);
          if (ring) L.push([f, 1, r, B.HEDGE]);
        }
        for (let y = 1; y <= 5; y++) L.push([2, y, 0, y === 5 ? B.PLANK : B.COBBLE]);
        L.push([0, 1, 6, B.MRB]); return L;
      }
    },
    {
      // 🕹 인형뽑기 (J12/25-1): 나무 발판(앞) + 풀밭. 유리 상자·집게·인형·선반은 claw.js 가 그려요
      k: 'claw', e: '🕹', n: '인형뽑기 마당', s: '발판 위를 걸으면 집게가 따라와요! 둘이 같이 [집기]', b: B.CLAW, make() {
        const L = [];
        for (let f = 0; f <= 14; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 14 || r === -8 || r === 8, pad = f >= 2 && f <= 6 && Math.abs(r) <= 3;
          L.push([f, 0, r, edge ? B.COBBLE : pad ? B.PLANK : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.CLAW]); return L;
      }
    },
    {
      // 🚀 로켓 발사대 (J12/25-3): 풀밭 + 돌 길. 발사대·로켓 조각·달나라는 rocket.js 가 그려요
      k: 'rocket', e: '🚀', n: '로켓 발사대', s: '로켓 조각을 모아 둘이 타고 달나라로!', b: B.RKT, make() {
        const L = [];
        for (let f = 0; f <= 16; f++) for (let r = -8; r <= 8; r++) {
          const edge = f === 16 || r === -8 || r === 8, path = Math.abs(r) <= 1 && f >= 1 && f <= 7;
          L.push([f, 0, r, edge ? B.COBBLE : path ? B.COBBLE : B.GRASS]);
          if (edge && (f + r) % 2 === 0) L.push([f, 1, r, B.HEDGE]);
        }
        L.push([0, 1, 6, B.RKT]); return L;
      }
    },
    {
      k: 'notes', e: '🎹', n: '도레미 계단', s: '한 칸씩 올라가면 도레미파솔라시~', b: 26, make() {
        const L = [];
        for (let r = -1; r <= 1; r++) for (let i = 0; i < 7; i++) fillUnder(L, i, i, r, B.NOTE + i, B.WALL);
        return L;
      }
    }];
  // ---------- 🖼 큰 그림 ----------
  const PW = 10, PH = 6, EMPTY = 'x';
  let pic = null, picPen = 1, picDrag = false, picSize = 1;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  };
  const okPic = v => typeof v === 'string' && v.length === PW * PH && /^[0-9x]+$/.test(v);
  // 처음 그림: 빈 바탕에 빨간 하트
  function picStart() {
    const H = ['..........', '..XX.XX...', '.XXXXXXX..', '..XXXXX...', '...XXX....', '....X.....'], a = [];
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) a.push(H[y][x] === 'X' ? '1' : EMPTY);
    return a.join('');
  }
  // 그림 → 도장 칸: 내 앞 2칸에 세로로 서고, 가운데가 내 앞에 오게
  function picCells() {
    const d = pic || picStart(), L = [], k = picSize;
    for (let row = 0; row < PH; row++) for (let col = 0; col < PW; col++) {
      const c = d[row * PW + col]; if (c === EMPTY) continue;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) L.push([2, (PH - 1 - row) * k + b, col * k + a - (PW * k >> 1), B.COLOR + +c]);
    }
    return L;
  }
  const hex = i => '#' + G.COLOR_HEX[i].toString(16).padStart(6, '0');
  const PNAME = ['하양', '빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍', '검정'];
  function picRender() {
    $('picGrid').innerHTML = [...pic].map((c, i) => `<i data-i="${i}" class="${c === EMPTY ? 'e' : ''}" style="${c === EMPTY ? '' : 'background:' + hex(+c)}"></i>`).join('');
    $('picPal').innerHTML = G.COLOR_HEX.map((c, i) => `<button data-c="${i}" class="${i === picPen ? 'on' : ''}" style="background:${hex(i)}" aria-label="${PNAME[i]}"></button>`).join('')
      + `<button data-c="x" class="er${picPen === EMPTY ? ' on' : ''}" aria-label="빈칸(지우개)">빈칸</button>`;
    $('picSizes').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === picSize));
    let n = 0; for (const c of pic) if (c !== EMPTY) n++;
    $('picN').textContent = '블록 ' + n * picSize * picSize + '개 · 가로 ' + PW * picSize + ' × 세로 ' + PH * picSize;
  }
  function picPaint(el) {
    const i = el && el.dataset && el.dataset.i; if (i == null) return;
    const v = String(picPen); if (pic[i] === v) return;
    pic = pic.slice(0, +i) + v + pic.slice(+i + 1);
    el.className = v === EMPTY ? 'e' : ''; el.style.background = v === EMPTY ? '' : hex(+v);
    if (v !== EMPTY) G.Snd && G.Snd.note && G.Snd.note(+v % 7, 0.3);
    let n = 0; for (const c of pic) if (c !== EMPTY) n++;
    $('picN').textContent = '블록 ' + n * picSize * picSize + '개 · 가로 ' + PW * picSize + ' × 세로 ' + PH * picSize;
  }
  function picOpen() {
    const sv = store.get('jc-pic-' + who), sz = +store.get('jc-picsize-' + who);
    pic = okPic(sv) ? sv : picStart(); picSize = sz === 2 ? 2 : 1;
    picRender(); $('picBox').hidden = false;
    if (document.exitPointerLock) document.exitPointerLock();
  }
  const pg = $('picGrid');
  pg.addEventListener('pointerdown', e => { e.preventDefault(); picDrag = true; try { pg.setPointerCapture(e.pointerId); } catch (x) { } picPaint(e.target); });
  pg.addEventListener('pointermove', e => { if (picDrag) picPaint(document.elementFromPoint(e.clientX, e.clientY)); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => pg.addEventListener(ev, () => { picDrag = false; }));
  $('picPal').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; picPen = b.dataset.c === EMPTY ? EMPTY : +b.dataset.c; $('picPal').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  $('picSizes').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; picSize = +b.dataset.s; picRender(); });
  $('picClear').addEventListener('click', () => { pic = EMPTY.repeat(PW * PH); picRender(); });
  $('picReset').addEventListener('click', () => { pic = picStart(); picRender(); });
  $('picClose').addEventListener('click', () => { $('picBox').hidden = true; });
  $('picGo').addEventListener('click', () => {
    if (![...pic].some(c => c !== EMPTY)) { G.toast('🖼 한 칸이라도 색칠해요'); return; }
    store.set('jc-pic-' + who, pic); store.set('jc-picsize-' + who, String(picSize));
    $('picBox').hidden = true; G.Snd && G.Snd.yay && G.Snd.yay();
    begin(STAMPS.findIndex(s => s.pic));
  });

  STAMPS.forEach(s => { s.cells = s.make(); });
  Pl.STAMPS = STAMPS;

  // 바라보는 쪽(동서남북 중 가까운 쪽)
  function facing() {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    return Math.abs(fx) > Math.abs(fz) ? [Math.sign(fx), 0] : [0, Math.sign(fz)];
  }
  // 도장 찍을 자리: 바라보는 블록 윗면(또는 옆면) 바로 앞 빈 칸
  function where(t) {
    if (!t) return null;
    const [fx, fz] = facing();
    return { x: t.x + t.n[0], y: t.y + t.n[1], z: t.z + t.n[2], fx, fz };
  }
  const DIR4 = new Set([B.TUG, B.MUG, B.SPG, B.ROB, B.BOWL, B.PIZ, B.TWR, B.ROPE, B.FACE, B.STAR, B.FROG, B.RELAY, B.MOLE, B.JIG, B.APL, B.CAROL, B.MAGIC, B.PAT, B.SCL, B.CRD, B.SNDC, B.DIFF, B.TAG, B.MRB, B.CLAW, B.RKT]); // 값에 마당 방향 4가지가 들어가는 시작 블록
  function cellsAt(st, o) {
    const rx = -o.fz, rz = o.fx, out = [];
    for (const [f, y, r, b] of st.cells) out.push([o.x + f * o.fx + r * rx, o.y + y, o.z + f * o.fz + r * rz, DIR4.has(b) ? b + (o.fx > 0 ? 0 : o.fx < 0 ? 1 : o.fz > 0 ? 2 : 3) : b]);
    return out;
  }
  const empty = (x, y, z) => { const v = W.get(x, y, z); return v === 0 || v === B.WATER; };
  const free = (x, y, z) => W.inB(x, y, z) && empty(x, y, z) && !P.overlaps(x, y, z);

  // ---------- 미리보기 (어디에 생기는지 투명 상자로) ----------
  function ensureGhost() {
    if (ghost) return;
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false });
    ghost = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), m, MAXC);
    ghost.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    ghost.setColorAt(0, new THREE.Color(0xffffff));
    ghost.frustumCulled = false; ghost.renderOrder = 5; ghost.visible = false;
    G.scene.add(ghost);
  }
  const tmp = new THREE.Object3D(), cOk = new THREE.Color(0x5dff8a), cNo = new THREE.Color(0xff6b5a);
  function showGhost(o) {
    ensureGhost();
    const key = cur.k + ':' + o.x + ',' + o.y + ',' + o.z + ':' + o.fx + ',' + o.fz;
    ghost.visible = true;
    if (key === gKey) return;
    gKey = key;
    const cs = cellsAt(cur, o); let n = 0;
    for (const [x, y, z] of cs) {
      if (n >= MAXC || !W.inB(x, y, z)) continue;
      tmp.position.set(x + 0.5, y + 0.5, z + 0.5); tmp.updateMatrix();
      ghost.setMatrixAt(n, tmp.matrix); ghost.setColorAt(n, free(x, y, z) ? cOk : cNo); n++;
    }
    ghost.count = n; ghost.instanceMatrix.needsUpdate = true; if (ghost.instanceColor) ghost.instanceColor.needsUpdate = true;
  }
  const hideGhost = () => { if (ghost) ghost.visible = false; gKey = ''; };

  // ---------- 고르기 창 · 도장 모드 ----------
  function renderBox() {
    $('stampList').innerHTML = STAMPS.map((s, i) => {
      const t = W.INFO[s.b].t[1];
      return `<button class="card" data-st="${i}"><span class="ic"><i class="sw" style="--c:${t % 16};--r:${Math.floor(t / 16)}"></i></span><b>${s.e} ${s.n}</b><small>${s.s}</small><em>고르기</em></button>`;
    }).join('');
  }
  Pl.open = function () {
    if (mode !== 'creative') return;
    renderBox(); $('stampBox').hidden = false;
    if (document.exitPointerLock) document.exitPointerLock();
  };
  function start(i) {
    if (STAMPS[i].pic) { $('stampBox').hidden = true; picOpen(); return; } // 🖼 그림판 먼저
    begin(i);
  }
  function begin(i) {
    cur = STAMPS[i]; $('stampBox').hidden = true;
    if (cur.fresh || cur.pic) { cur.cells = cur.make(); gKey = ''; }
    G.ui && G.ui.stopBuild && G.ui.stopBuild();
    $('stampBar').hidden = false;
    $('stampTxt').textContent = cur.e + ' ' + cur.n + ': 땅을 보고 [놓기] · 내가 보는 쪽으로 생겨요';
    G.toastOnce('stamphelp', '🏗 초록 상자 자리에 생겨요. 빨간 칸은 막혀 있어서 비워 두고 찍어요', 30);
  }
  Pl.stampStop = function () { cur = null; hideGhost(); const b = $('stampBar'); if (b) b.hidden = true; };
  Pl.stampOn = () => !!cur && mode === 'creative';
  Pl.stampPlace = function (t) {
    if (!cur) return false;
    if (G.ui && G.ui.isCity()) { G.toast('도시 보기를 끄고 찍어요'); return true; }
    if (cd > 0) { G.toastOnce('stampcd', '🏗 도장 쉬는 중… ' + Math.ceil(cd) + '초', 0.8); return true; }
    const o = where(t);
    if (!o) { G.toast('도장 찍을 땅을 바라봐요'); return true; }
    let n = 0;
    for (const [x, y, z, b] of cellsAt(cur, o)) {
      if (!free(x, y, z)) continue;
      W.setBlock(x, y, z, b); G.Net.edit(x, y, z, b); n++;
    }
    if (!n) { G.toast('여기는 꽉 차 있어요. 빈 곳을 바라봐요'); return true; }
    cd = 2; gKey = '';
    if (G.Festival && G.Festival.forget) G.Festival.forget();
    const was = cur;
    const c = cellsAt(cur, o), mid = c[c.length >> 1];
    G.FX.pop(mid[0] + 0.5, mid[1] + 1, mid[2] + 0.5, 0xffe27a, 22, 3);
    if (G.FX.sparkle) { const xs = c.map(v => v[0]), zs = c.map(v => v[2]); const x0 = Math.min(...xs), z0 = Math.min(...zs); G.FX.sparkle(x0, o.y, z0, Math.max(...xs) - x0 + 1, Math.max(...zs) - z0 + 1); }
    G.Snd && G.Snd.stamp && G.Snd.stamp();
    G.toast('🏗 쾅! ' + cur.e + ' ' + cur.n + ' 뿅! (블록 ' + n + '개)' + (G.Net.peerOnline(G.Net.other(who)) ? ' · ' + G.Net.name(G.Net.other(who)) + ' 화면에도 생겼어요' : ''));
    if (was.pic) G.toastOnce('pichelp', '🖼 그림 옆에 ' + (G.Net.peerOnline(G.Net.other(who)) ? G.Net.name(G.Net.other(who)) + '도' : '형제도') + ' 그림을 세우면 우리 미술관! [도장] → 🖼 큰 그림에서 또 그려요', 30);
    if (was.k === 'board') G.toastOnce('boardhelp', '🎲 초록 출발 칸에 올라가서 [🎲 굴리기]! 나온 숫자만큼 칸을 가요. 도착 칸을 넘치면 그냥 도착! 둘 다 도착하면 폭죽 펑펑', 30);
    if (was.k === 'maze') G.toastOnce('mazehelp', '🌀 출발 깃발을 밟고 가운데 바둑판 깃발까지! 금 블록이 가운데 표시예요. 날면 반칙, 시계 도는 동안 울타리는 안 부서져요', 30);
    if (was.fresh) was.cells = was.make(); // 다음엔 또 다른 미로
    if (was.k === 'tune') G.toastOnce('tunehelp', '🎼 마루 위 가운데 기억 블록을 바라보고 [🎼 기억 놀이]! 반짝이는 순서대로 따라 밟아요', 60);
    if (was.k === 'tug') G.toastOnce('tughelp', '💪 앞쪽 시작 블록을 바라보고 [💪 줄다리기]! 북이 "둥!" 할 때 [영차!]를 눌러요', 60);
    if (was.k === 'mugung') G.toastOnce('mughelp', '🐻 앞쪽 시작 블록을 바라보고 [🐻 무궁화 놀이]! 글자가 나오는 동안만 살금살금 가요', 60);
    if (was.k === 'sponge') G.toastOnce('spghelp', '🧽 오른쪽 시작 블록을 바라보고 [🧽 스펀지 벽]! 구멍 앞에 서면 쏙 지나가요', 60);
    if (was.k === 'robot') G.toastOnce('robhelp', '🤖 오른쪽 시작 블록을 바라보고 [🤖 로봇 놀이]! 화살표 카드를 놓고 [출발!]', 60);
    if (was.k === 'bowl') G.toastOnce('bwlhelp', '🎳 오른쪽 시작 블록을 바라보고 [🎳 볼링 놀이]! 언덕 꼭대기로 슝 올라가요', 60);
    if (was.k === 'pizza') G.toastOnce('pizhelp', '🍕 오른쪽 시작 블록을 바라보고 [🍕 왕피자]! 토핑 통을 밟고 피자 위에 톡톡', 60);
    if (was.k === 'tower') G.toastOnce('twrhelp', '🦒 오른쪽 시작 블록을 바라보고 [🦒 동물 탑]! 동물이 탑 위에 왔을 때 톡', 60);
    if (was.k === 'rope') G.toastOnce('ropehelp', '🪢 오른쪽 시작 블록을 바라보고 [🪢 줄넘기]! "폴짝!" 글자가 보이면 뛰어요', 60);
    if (was.k === 'face') G.toastOnce('facehelp', '😜 오른쪽 시작 블록을 바라보고 [😜 얼굴 꾸미기]! 조각을 골라 얼굴을 톡', 60);
    if (was.k === 'stars') G.toastOnce('starhelp', '✨ 오른쪽 시작 블록을 바라보고 [✨ 별 잇기]! 숫자 순서대로 별을 톡톡', 60);
    if (was.k === 'frog') G.toastOnce('froghelp', '🐸 오른쪽 시작 블록을 바라보고 [🐸 개구리 연못]! 연잎 두 개를 밟아 합이 10!', 60);
    if (was.k === 'relay') G.toastOnce('relayhelp', '🏃 오른쪽 시작 블록을 바라보고 [🏃 이어달리기]! 바통을 들고 트랙을 달려요', 60);
    if (was.k === 'mole') G.toastOnce('molehelp', '🔨 오른쪽 시작 블록을 바라보고 [🔨 두더지 밭]! 두더지가 쏙 나오면 뿅!', 60);
    if (was.k === 'jig') G.toastOnce('jighelp', '🦕 오른쪽 시작 블록을 바라보고 [🦕 그림 맞추기]! 조각을 들어 틀에 착!', 60);
    if (was.k === 'apple') G.toastOnce('aplhelp', '🍎 오른쪽 시작 블록을 바라보고 [🍎 사과나무]! 나무를 흔들어 사과를 받아요', 60);
    if (was.k === 'carol') G.toastOnce('crlhelp0', '🥁 오른쪽 시작 블록을 바라보고 [🥁 캐럴 연주회]! 음표가 노란 선에 닿을 때 톡!', 60);
    if (was.k === 'magic') G.toastOnce('mgchelp', '🎩 오른쪽 시작 블록을 바라보고 [🎩 컵 속 구슬]! 구슬이 든 컵을 눈으로 따라가요', 60);
    if (was.k === 'pat') G.toastOnce('pathelp', '🚂 오른쪽 시작 블록을 바라보고 [🚂 무늬 기차]! 다음에 올 칸 앞 동그라미에 서서 [🔗 연결]', 60);
    if (was.k === 'scl') G.toastOnce('sclhelp', '⚖ 오른쪽 시작 블록을 바라보고 [⚖ 흔들 저울]! 내려갈 것 같은 쪽 발판에 서요', 60);
    if (was.k === 'card') G.toastOnce('crdhelp', '🃏 오른쪽 시작 블록을 바라보고 [🃏 짝 찾기]! 카드 위로 걸어가면 휙 뒤집혀요', 60);
    if (was.k === 'sand') G.toastOnce('sndhelp', '🏖 오른쪽 시작 블록을 바라보고 [🏰 모래성 쌓기]! 파도가 오기 전에 높이높이', 60);
    if (was.k === 'diff') G.toastOnce('difhelp', '🔍 오른쪽 시작 블록을 바라보고 [🔍 다른 곳 찾기]! 오른쪽 집에서 다른 곳을 찾아요', 60);
    if (was.k === 'tag') G.toastOnce('taghelp', '🧊 오른쪽 시작 블록을 바라보고 [🧊 얼음땡]! 골렘한테 잡히면 얼음, 형제가 닿으면 땡', 60);
    if (was.k === 'marble') G.toastOnce('mrbhelp', '🔮 오른쪽 시작 블록을 바라보고 [🔮 구슬 길]! 블록으로 길을 놓아 구슬을 컵으로', 60);
    if (was.k === 'claw') G.toastOnce('clwhelp', '🕹 오른쪽 시작 블록을 바라보고 [🕹 인형뽑기]! 나무 발판 위를 걸으면 집게가 따라와요', 60);
    if (was.k === 'rocket') G.toastOnce('rkthelp', '🚀 오른쪽 시작 블록을 바라보고 [🚀 로켓 만들기]! 조각 4개를 모아 달나라로', 60);
    if (was.k === 'claw' || was.k === 'rocket' || was.k === 'diff' || was.k === 'tag' || was.k === 'marble' || was.k === 'card' || was.k === 'sand' || was.k === 'pat' || was.k === 'scl' || was.k === 'carol' || was.k === 'magic' || was.k === 'jig' || was.k === 'apple' || was.k === 'mole' || was.k === 'stars' || was.k === 'frog' || was.k === 'relay' || was.k === 'tower' || was.k === 'rope' || was.k === 'face' || was.k === 'bowl' || was.k === 'pizza' || was.k === 'robot' || was.k === 'mugung' || was.k === 'sponge' || was.k === 'board' || was.k === 'tune' || was.k === 'tug' || was.k === 'paint') Pl.stampStop(); // 말판은 하나면 충분해요 → 바로 [🎲 굴리기] 할 수 있게
    G.ui && G.ui.queueSave && G.ui.queueSave();
    return true;
  };

  $('stampList').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) start(+b.dataset.st); });
  $('stampClose').addEventListener('click', () => { $('stampBox').hidden = true; });
  $('stampCancel').addEventListener('click', () => Pl.stampStop());
  $('bStamp').addEventListener('click', e => { e.stopPropagation(); if (cur) Pl.stampStop(); else Pl.open(); });

  // ---------- 시작 · 매 프레임 ----------
  Pl.init = function (w, m) { who = w; mode = m; Pl.stampStop(); const bx = $('stampBox'); if (bx) bx.hidden = true; const pb = $('picBox'); if (pb) pb.hidden = true; };
  Pl.update = function (dt, o) {
    if (!mode) return;
    if (cd > 0) cd = Math.max(0, cd - dt);
    // 🧊 얼음 처음 밟으면 한 번 알려 줘요
    if (P.onIce) G.toastOnce('iceon', '🧊 쭈욱~ 얼음이에요! [숙이기]를 하면 바로 멈춰요', 90);
    if (!cur || mode !== 'creative' || o.cityView) { hideGhost(); return; }
    const sp = where(G.ui && G.ui.target ? G.ui.target() : null);
    if (sp) { spot = sp; showGhost(sp); } else { spot = null; hideGhost(); }
    if (ghost && ghost.visible) ghost.material.opacity = 0.34 + Math.abs(Math.sin(o.time * 4)) * 0.14;
  };
  Pl._dbg = () => ({ cur: cur && cur.k, cd, spot, ghost: ghost ? ghost.count : 0 });
})(window.G);
