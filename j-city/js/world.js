// 블록 왕국 — 세상(블록 데이터, 지형, 물, 그림자 메시, 레이캐스트)
window.G = window.G || {};
(function (G) {
  // 아주 큰 세상: 가로 512 × 세로 256. 양쪽 끝에 진혁이 마을(서쪽)과 진율이 마을(동쪽)
  // 세계마다 크기가 달라요: 왕국 512×256 / 창조(평지) 768×768 (예전 256×256의 9배, 예전 세상은 한가운데) / 전쟁터 176×96
  let SX = 512, SZ = 256, NCX = 32, NCZ = 16, MODE = 'kingdom';
  const SY = 32, CH = 16, SEA = 10;
  const TOWN = 96, TOWNS = [{ x: 16, z: 80 }, { x: 400, z: 80 }];
  const B = { AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, LOG: 5, LEAF: 6, PLANK: 7, BRICK: 8, GLASS: 9, WALL: 10, ROOF: 11, ROAD: 12, COBBLE: 13, HAY: 14, METAL: 15, GOLD: 16, WATER: 17, FARM: 18, CRYSTAL: 19, START: 20, FINISH: 21, BOUNCE: 22, NOTE: 23 /* 23~29 도레미파솔라시 */, DOOR: 30, DOOR_OPEN: 31, BELL: 32, LIFT: 33, ICE: 34, BUTTON: 35, SECRET: 36, ORE_G: 37, ORE_C: 38, ORE_R: 39, RUBY: 40, COLOR: 41 /* 41~50 색 블록 10가지 */, QUIZ: 51, POT: 52, HEDGE: 53, TWIN: 54, TANK: 55, TANKF: 56 /* 56~75 물고기가 든 수족관(물고기 번호 = 값 - 56) */, ZIP: 76, CAMP: 77, CANNON: 78, BED: 79, CHAIR: 80, TABLE: 81, SHELF: 82, STALL: 83, DICE: 84, BD_GO: 85, BD_A: 86, BD_B: 87, BD_FWD: 88, BD_AGAIN: 89, BD_GOAL: 90, PINATA: 91, TUNE: 92, TUG: 93 /* 93~96 줄다리기 시작(마당 방향 4가지) */, CANVAS: 97 /* 97~106 물감 벽 캔버스(하양~검정) */, MUG: 107 /* 107~110 무궁화 시작(방향 4가지) */, SPG: 111 /* 111~114 스펀지 벽 시작 */, ROB: 115 /* 115~118 로봇 마당 시작 */, BOWL: 119 /* 119~122 볼링 언덕 시작 */, PIZ: 123 /* 123~126 왕피자 시작 */, TWR: 127 /* 127~130 동물 탑 시작 */, ROPE: 131 /* 131~134 줄넘기 시작 */, FACE: 135 /* 135~138 얼굴 벽 시작 */, STAR: 139 /* 139~142 별 천문대 시작 */, FROG: 143 /* 143~146 개구리 연못 시작 */, RELAY: 147 /* 147~150 달리기 트랙 시작 */, MOLE: 151 /* 151~154 두더지 밭 시작 */, JIG: 155 /* 155~158 그림 맞추기 마당 시작 */, APL: 159 /* 159~162 사과나무 마당 시작 */, CAROL: 163 /* 163~166 캐럴 연주회 무대 시작 */, MAGIC: 167 /* 167~170 마술 무대 시작 */, PAT: 171 /* 171~174 무늬 기차 승강장 시작 */, SCL: 175 /* 175~178 흔들 저울 마당 시작 */, CRD: 179 /* 179~182 짝 찾기 카드 마당 시작 */, SNDC: 183 /* 183~186 모래성 바닷가 시작 */, DIFF: 187 /* 187~190 다른 곳 찾기 마당 시작 */, TAG: 191 /* 191~194 얼음땡 마당 시작 */, MRB: 195 /* 195~198 구슬 길 마당 시작 */, CLAW: 199 /* 199~202 인형뽑기 마당 시작 */, RKT: 203 /* 203~206 로켓 발사대 시작 */, KEY: 207 /* 207~209 🔑 색깔 열쇠(빨강·파랑·노랑) */, LOCK: 210 /* 210~212 🔒 색깔 자물쇠 문(빨강·파랑·노랑) */ };
  const B_GOLD = 16, B_CRYSTAL = 19, B_RUBY = 40;
  // t: [윗면, 옆면, 아랫면] 무늬 번호
  const INFO = [null,
    { name: '잔디', t: [0, 1, 2] }, { name: '흙', t: [2, 2, 2] }, { name: '돌', t: [3, 3, 3] }, { name: '모래', t: [4, 4, 4] },
    { name: '통나무', t: [6, 5, 6] }, { name: '나뭇잎', t: [7, 7, 7] }, { name: '나무판', t: [8, 8, 8] }, { name: '벽돌', t: [9, 9, 9] },
    { name: '유리', t: [10, 10, 10] }, { name: '흰 벽', t: [11, 11, 11] }, { name: '지붕', t: [12, 12, 12] }, { name: '길', t: [13, 13, 13] },
    { name: '조약돌', t: [14, 14, 14] }, { name: '건초', t: [15, 15, 15] }, { name: '철판', t: [16, 16, 16] }, { name: '금', t: [17, 17, 17] },
    { name: '물', t: [18, 18, 18] }, { name: '밭', t: [19, 2, 2] }, { name: '수정', t: [20, 20, 20] },
    { name: '출발 깃발', t: [21, 21, 21] }, { name: '도착 깃발', t: [22, 22, 22] }, { name: '통통 블록', t: [23, 23, 23] },
    ...['도', '레', '미', '파', '솔', '라', '시'].map((n, i) => ({ name: n + ' 소리 블록', t: [24 + i, 24 + i, 24 + i], note: i })),
    // 딩동 문(위·아래 두 칸, 열면 얇은 판이 옆으로 비켜서 지나갈 수 있어요) · 초인종
    { name: '문', t: [8, 31, 8], door: 1 }, { name: '열린 문', t: [8, 31, 8], door: 1 }, { name: '초인종', t: [33, 33, 33] },
    // 쓩 승강기: 위에서 [점프]면 바로 위층 승강기로, [숙이기]면 아래층 승강기로
    { name: '승강기', t: [34, 34, 34] },
    // 쭈욱 미끄럼 얼음: 밟으면 멈추지 않고 미끄러져요 ([숙이기]면 바로 멈춤)
    { name: '얼음', t: [35, 35, 35] },
    // 🔘 단추와 비밀 벽: 단추를 누르면 둘레 비밀 벽이 5초 동안 스르륵 사라져요 (비밀 벽은 벽돌과 똑같이 생겼어요)
    { name: '단추', t: [36, 36, 36] }, { name: '비밀 벽', t: [9, 9, 9] },
    // ⛏ 반짝 광석 (왕국 땅속): 캐면 금·수정·루비가 나와요
    { name: '금 광석', t: [37, 37, 37], ore: B_GOLD }, { name: '수정 광석', t: [38, 38, 38], ore: B_CRYSTAL }, { name: '루비 광석', t: [39, 39, 39], ore: B_RUBY }, { name: '루비', t: [40, 40, 40] },
    // 🌈 색 블록 10가지
    ...['하양', '빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍', '검정'].map((n, i) => ({ name: n + ' 색 블록', t: [41 + i, 41 + i, 41 + i], color: i })),
    // 🧮 수수께끼 문(문제를 맞히면 5초 열려요) · 🍳 요리 냄비 · 🌀 미로 울타리(미로 도장)
    { name: '수수께끼 문', t: [8, 51, 8] }, { name: '요리 냄비', t: [52, 53, 53] }, { name: '미로 울타리', t: [54, 54, 54] },
    // 🤝 쌍둥이 단추(형제가 5초 안에 같이 눌러야 비밀 벽이 열려요) · 🐠 수족관(빈 수족관 + 물고기 든 수족관 20칸 — 물고기 번호가 블록 값에 들어 있어서 저장·함께하기가 그대로 돼요)
    { name: '쌍둥이 단추', t: [55, 55, 55] }, { name: '수족관', t: [56, 56, 56] },
    ...Array.from({ length: 20 }, (_, i) => ({ name: '물고기 수족관', t: [56, 56, 56], fish: i })),
    // 🧗 짚라인 기둥(30칸 안 더 낮은 기둥과 줄이 저절로 이어져요 — 줄·막대는 zip.js 가 그려요)
    { name: '짚라인 기둥', t: [58, 57, 58] },
    // 🔥 모닥불(밤에 슬라임이 6칸 안으로 못 와요 — 불꽃은 camp.js 가 그려요) · 💥 대포(타고 슝~ 날아가요 — 포신은 cannon.js 가 그려요)
    { name: '모닥불', t: [59, 60, 3] }, { name: '대포', t: [61, 62, 61] },
    // 🛋 우리 집 가구(home.js — 의자 [🪑 앉기] · 침대 [😴 쿨쿨]) · 🍋 마을 가판대(stall.js — 물고기·요리를 올리면 주민 손님이 사 가요)
    { name: '침대', t: [63, 64, 8] }, { name: '의자', t: [65, 66, 8] }, { name: '탁자', t: [67, 68, 8] }, { name: '책장', t: [8, 69, 8] },
    { name: '가판대', t: [70, 71, 8] },
    // 12/16 저녁: 🎲 주사위(party.js — [🎲 굴리기]) · 말판 칸(출발·파랑·분홍·+2·한 번 더·도착 — 밟으면 party.js 가 알려 줘요) · 🪅 피냐타(왕국, 15번 치면 팡!)
    { name: '주사위', t: [72, 73, 73] }, { name: '말판 출발', t: [74, 80, 80] }, { name: '말판 칸 파랑', t: [75, 80, 80] }, { name: '말판 칸 분홍', t: [76, 80, 80] },
    { name: '말판 +2칸', t: [77, 80, 80] }, { name: '말판 한 번 더', t: [78, 80, 80] }, { name: '말판 도착', t: [79, 80, 80] },
    { name: '피냐타', t: [81, 82, 81] },
    // 12/17: 🎼 기억 블록(tune.js — 둘레 도레미 블록으로 '따라 쳐 봐!' 소리 기억 놀이)
    { name: '기억 블록', t: [83, 84, 84] },
    // 12/18: 💪 줄다리기 시작 블록(tug.js — 값에 마당 방향 4가지) · 🎨 물감 벽 캔버스(paint.js — 물감 공을 던지면 색이 바뀌어요)
    ...Array.from({ length: 4 }, () => ({ name: '줄다리기 시작', t: [85, 86, 86] })),
    ...Array.from({ length: 10 }, (_, i) => ({ name: '물감 벽', t: [87 + i, 87 + i, 87 + i] })),
    // 12/18 저녁: 🐻 무궁화 시작 블록(mugung.js) · 🧽 스펀지 벽 시작 블록(sponge.js) — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '무궁화 시작', t: [97, 98, 98] })),
    ...Array.from({ length: 4 }, () => ({ name: '스펀지 벽 시작', t: [99, 100, 100] })),
    // 12/19 저녁: 🤖 로봇 마당 시작 블록(robot.js) — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '로봇 시작', t: [101, 102, 102] })),
    // 12/20: 🎳 볼링 언덕(bowl.js) · 🍕 왕피자(pizza.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '볼링 시작', t: [103, 104, 104] })),
    ...Array.from({ length: 4 }, () => ({ name: '왕피자 시작', t: [105, 106, 106] })),
    // 12/20 저녁: 🦒 동물 탑(tower.js) · 🪢 줄넘기(rope.js) · 😜 얼굴 벽(face.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '동물 탑 시작', t: [107, 108, 108] })),
    ...Array.from({ length: 4 }, () => ({ name: '줄넘기 시작', t: [109, 110, 110] })),
    ...Array.from({ length: 4 }, () => ({ name: '얼굴 벽 시작', t: [111, 112, 112] })),
    // 12/21: ✨ 별 천문대(stars.js) · 🐸 개구리 연못(frog.js) · 🏃 달리기 트랙(relay.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '별 천문대 시작', t: [113, 114, 114] })),
    ...Array.from({ length: 4 }, () => ({ name: '개구리 연못 시작', t: [115, 116, 116] })),
    ...Array.from({ length: 4 }, () => ({ name: '달리기 트랙 시작', t: [117, 118, 118] })),
    // 12/21 저녁: 🔨 두더지 밭(mole.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '두더지 밭 시작', t: [119, 120, 120] })),
    // 12/22: 🦕 그림 맞추기(jigsaw.js) · 🍎 사과나무(apple.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '그림 맞추기 시작', t: [121, 122, 122] })),
    ...Array.from({ length: 4 }, () => ({ name: '사과나무 마당 시작', t: [123, 124, 124] })),
    // 12/22 저녁: 🥁 캐럴 연주회(carol.js) · 🎩 컵 속 구슬(magic.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '캐럴 연주회 시작', t: [125, 127, 127] })),
    ...Array.from({ length: 4 }, () => ({ name: '마술 무대 시작', t: [126, 127, 127] })),
    // 12/23: 🚂 무늬 기차(pattern.js) · ⚖ 흔들 저울(scale.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '무늬 기차 시작', t: [128, 130, 130] })),
    ...Array.from({ length: 4 }, () => ({ name: '흔들 저울 시작', t: [129, 130, 130] })),
    // 12/24: 🃏 짝 찾기 카드(cards.js) · 🏰 모래성(sand.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '카드 마당 시작', t: [131, 130, 130] })),
    ...Array.from({ length: 4 }, () => ({ name: '모래성 바닷가 시작', t: [132, 130, 130] })),
    // 12/24 저녁: 🔍 다른 곳 찾기(diff.js) · 🧊 얼음땡(tag.js) · 🔮 구슬 길(marble.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '다른 곳 찾기 시작', t: [133, 130, 130] })),
    ...Array.from({ length: 4 }, () => ({ name: '얼음땡 마당 시작', t: [134, 130, 130] })),
    ...Array.from({ length: 4 }, () => ({ name: '구슬 길 마당 시작', t: [135, 130, 130] })),
    // 12/25: 🕹 인형뽑기(claw.js) · 🚀 로켓 발사대(rocket.js) 시작 블록 — 값에 마당 방향 4가지
    ...Array.from({ length: 4 }, () => ({ name: '인형뽑기 마당 시작', t: [136, 130, 130] })),
    ...Array.from({ length: 4 }, () => ({ name: '로켓 발사대 시작', t: [137, 130, 130] })),
    // 1/2: 🔑 색깔 열쇠 방탈출(escape.js) — 열쇠를 밟아서 줍고, 같은 색 자물쇠 문을 열어요 (무늬 138~143: 아틀라스 마지막 칸들)
    ...['빨강', '파랑', '노랑'].map((n, i) => ({ name: n + ' 열쇠', t: [138 + i, 138 + i, 138 + i], key: i })),
    ...['빨강', '파랑', '노랑'].map((n, i) => ({ name: n + ' 자물쇠 문', t: [141 + i, 141 + i, 141 + i], lock: i }))];
  const isColor = v => v >= B.COLOR && v < B.COLOR + 10;
  const isDoor = v => v === B.DOOR || v === B.DOOR_OPEN;
  const isLock = v => v >= B.LOCK && v <= B.LOCK + 2; // 🔒 자물쇠 문: 열쇠로 열면 비밀 벽처럼 잠깐 지나갈 수 있어요(블록은 그대로)
  const isKey = v => v >= B.KEY && v <= B.KEY + 2;
  const isTank = v => v >= B.TANK && v <= B.TANKF + 19; // 수족관은 덩어리 그림에서 빼고 twin.js 가 유리·물·물고기로 따로 그려요

  let data = new Uint8Array(SX * SY * SZ);
  let edits = {};
  const dirty = new Set();
  const inB = (x, y, z) => x >= 0 && x < SX && z >= 0 && z < SZ && y >= 0 && y < SY;
  const id = (x, y, z) => x + z * SX + y * SX * SZ;
  const get = (x, y, z) => inB(x, y, z) ? data[id(x, y, z)] : 0;
  // 🔐 열린 비밀 벽: 블록은 그대로 두고(저장·함께하기 그대로) 잠깐 안 보이고 지나갈 수 있어요 — 내 화면에서만
  const secOpen = new Set();
  const isOpenSec = (i) => secOpen.size > 0 && secOpen.has(i);
  function solid(x, y, z) {
    if (x < 0 || x >= SX || z < 0 || z >= SZ || y < 0) return true;
    if (y >= SY) return false;
    const i = id(x, y, z), v = data[i];
    return v > 0 && v !== B.WATER && v !== B.DOOR_OPEN && !((v === B.SECRET || v === B.QUIZ || isLock(v)) && isOpenSec(i));
  }
  // 그릴 때·바라볼 때 보이는 블록 (열린 비밀 벽은 빈칸처럼)
  const look = (x, y, z) => { if (!inB(x, y, z)) return 0; const i = id(x, y, z), v = data[i]; return (v === B.SECRET || v === B.QUIZ || isLock(v)) && isOpenSec(i) ? 0 : v; };
  const opaque = (x, y, z) => { const v = look(x, y, z); return v > 0 && v !== B.WATER && v !== B.DOOR_OPEN && !isTank(v) ? 1 : 0; };
  function setSecret(x, y, z, open) {
    if (!inB(x, y, z) || (data[id(x, y, z)] !== B.SECRET && data[id(x, y, z)] !== B.QUIZ && !isLock(data[id(x, y, z)]))) return false;
    const i = id(x, y, z); if (open === secOpen.has(i)) return false;
    if (open) secOpen.add(i); else secOpen.delete(i);
    touch(x, z); return true;
  }
  const GROUND = new Set([1, 2, 3, 4, 12, 13, 17, 18, 37, 38, 39]);
  // 주민이 걷는 땅 높이 (건물 지붕이 아닌 바닥)
  function ground(x, z) {
    x = Math.max(0, Math.min(SX - 1, x | 0)); z = Math.max(0, Math.min(SZ - 1, z | 0));
    for (let y = SY - 1; y >= 0; y--) if (GROUND.has(data[id(x, y, z)])) return y;
    return 0;
  }
  // 몬스터가 밟는 가장 높은 블록 (벽에 막힘)
  function topSolid(x, z) {
    if (x < 0 || x >= SX || z < 0 || z >= SZ) return 99;
    for (let y = SY - 1; y >= 0; y--) { const v = data[id(x, y, z)]; if (v && v !== B.LEAF && v !== B.WATER) return y; }
    return 0;
  }
  function hash(x, y, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z), a0 = x - xi, b0 = z - zi;
    const u = a0 * a0 * (3 - 2 * a0), v = b0 * b0 * (3 - 2 * b0);
    const a = hash(xi, 0, zi), b = hash(xi + 1, 0, zi), c = hash(xi, 0, zi + 1), d = hash(xi + 1, 0, zi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 마을 땅은 예전(96칸) 세상과 똑같이 → 예전 저장을 그대로 옮길 수 있어요
  function oldH(x, z) {
    let h = 7 + vn(x / 22, z / 22) * 11 + vn(x / 7 + 50, z / 7 + 50) * 3;
    const k = Math.min(1, Math.max(0, (Math.hypot(x - 48, z - 48) - 12) / 16));
    return 13 + (h - 13) * k;
  }
  function wildH(x, z) {
    const m = Math.max(0, vn(x / 60 + 9, z / 60 + 9) - 0.55) * 34;
    return 8 + vn(x / 34, z / 34) * 12 + vn(x / 11 + 50, z / 11 + 50) * 4 + m;
  }
  function townOf(x, z) {
    let best = null, bd = 1e9;
    for (const t of TOWNS) {
      const dx = Math.max(t.x - x, 0, x - (t.x + TOWN - 1)), dz = Math.max(t.z - z, 0, z - (t.z + TOWN - 1)), d = Math.hypot(dx, dz);
      if (d < bd) { bd = d; best = t; }
    }
    return { t: best, d: bd };
  }
  function heightAt(x, z) {
    const { t, d } = townOf(x, z);
    const o = oldH(x - t.x, z - t.z);
    if (d === 0) return Math.floor(o);
    const k = Math.min(1, d / 22), s = k * k * (3 - 2 * k);
    return Math.max(2, Math.min(SY - 6, Math.floor(o + (wildH(x, z) - o) * s)));
  }
  const markAll = () => { };

  function configure(mode) {
    MODE = mode;
    [SX, SZ] = mode === 'creative' ? [768, 768] : mode === 'war' ? [176, 96] : [512, 256];
    NCX = SX / CH; NCZ = SZ / CH;
    data = new Uint8Array(SX * SY * SZ);
    edits = {}; track = null; editVer++; dirty.clear(); secOpen.clear();
    Object.assign(W, { SX, SZ, NCX, NCZ, mode, edits });
  }
  // 창조 세상: 끝없이 평평한 잔디밭
  function genFlat() {
    for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) for (let y = 0; y <= 10; y++) data[id(x, y, z)] = y === 10 ? B.GRASS : y >= 7 ? B.DIRT : B.STONE;
  }
  // 전쟁터: 낮은 언덕 들판, 양 끝은 평평한 성터
  function genWar() {
    for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
      const edge = Math.min(x, SX - 1 - x), k = Math.min(1, Math.max(0, (edge - 28) / 16));
      const h = Math.floor(12 + (vn(x / 26, z / 26) * 4 - 1.5) * k);
      for (let y = 0; y <= h; y++) data[id(x, y, z)] = y === h ? B.GRASS : y > h - 3 ? B.DIRT : B.STONE;
    }
    for (let x = 45; x < SX - 45; x++) for (let z = 4; z < SZ - 4; z++) {
      if (hash(x, 13, z) > 0.008 || Math.abs(z - SZ / 2) < 6) continue;
      let h = SY - 1; while (h > 0 && !data[id(x, h, z)]) h--;
      for (let y = h + 1; y <= h + 4; y++) data[id(x, y, z)] = B.LOG;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 4; dy <= 5; dy++) if (!data[id(x + dx, h + dy, z + dz)]) data[id(x + dx, h + dy, z + dz)] = B.LEAF;
    }
  }
  function generate() {
    data.fill(0);
    if (MODE === 'creative') { if (G.Lands) { G.Lands.gen({ data, SX, SZ, SY, B, SEA, hash, vn }); W.SITES = G.Lands.sites; } else genFlat(); return; } // 🏞 바깥 풍경(lands.js) — 한가운데는 평평한 풀밭 그대로
    if (MODE === 'war') return genWar();
    for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
      const h = heightAt(x, z), beach = h <= SEA + 1;
      for (let y = 0; y <= h; y++) data[id(x, y, z)] = y === h ? (beach ? B.SAND : B.GRASS) : y > h - 3 ? (beach ? B.SAND : B.DIRT) : B.STONE;
      for (let y = h + 1; y <= SEA; y++) data[id(x, y, z)] = B.WATER;
      // ⛏ 반짝 광석: 땅 3~7칸 아래 돌 사이에 두세 개씩 뭉쳐서 (금·수정·루비가 고르게)
      if (!beach) for (let y = Math.max(1, h - 7); y <= h - 3; y++) {
        const k = hash(x >> 1, (y >> 1) + 300, z >> 1);
        if (k < 0.075 && hash(x, y + 77, z) < 0.7) data[id(x, y, z)] = B.ORE_G + Math.floor(k / 0.025);
      }
    }
    for (let x = 3; x < SX - 3; x++) for (let z = 3; z < SZ - 3; z++) {
      const { t, d } = townOf(x, z), lx = x - t.x, lz = z - t.z;
      if (d === 0) { if (lx < 3 || lz < 3 || lx > TOWN - 4 || lz > TOWN - 4 || hash(lx, 7, lz) > 0.022 || Math.hypot(lx - 48, lz - 48) < 9) continue; }
      else if (hash(x, 11, z) > (d < 6 ? 0 : 0.03)) continue;
      const h = heightAt(x, z);
      if (get(x, h, z) !== B.GRASS || h + 8 >= SY) continue;
      const th = 4 + (hash(d === 0 ? lx : x, 9, d === 0 ? lz : z) * 2 | 0);
      for (let y = h + 1; y <= h + th; y++) data[id(x, y, z)] = B.LOG;
      const cy = h + th;
      for (let dy = -1; dy <= 2; dy++) {
        const r = dy <= 0 ? 2 : 1;
        for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
          if (r === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const X = x + dx, Y = cy + dy, Z = z + dz;
          if (inB(X, Y, Z) && !get(X, Y, Z)) data[id(X, Y, Z)] = B.LEAF;
        }
      }
    }
    markAll();
  }
  function touch(x, z) {
    const cx = Math.floor(x / CH), cz = Math.floor(z / CH);
    dirty.add(cx + ',' + cz);
    if (x % CH === 0 && cx > 0) dirty.add((cx - 1) + ',' + cz);
    if (x % CH === CH - 1 && cx < NCX - 1) dirty.add((cx + 1) + ',' + cz);
    if (z % CH === 0 && cz > 0) dirty.add(cx + ',' + (cz - 1));
    if (z % CH === CH - 1 && cz < NCZ - 1) dirty.add(cx + ',' + (cz + 1));
  }
  function setBlock(x, y, z, v) {
    if (!inB(x, y, z)) return;
    if (data[id(x, y, z)] === v) return;
    data[id(x, y, z)] = v;
    if (v !== B.SECRET && v !== B.QUIZ && !isLock(v) && secOpen.size) secOpen.delete(id(x, y, z));
    const k = x + ',' + y + ',' + z;
    if (track) { const o = edits[k]; if (o >= TRACK0) { const a = track.get(o); if (a) a.delete(k); } if (v >= TRACK0) { let n = track.get(v); if (!n) track.set(v, n = new Set()); n.add(k); } }
    edits[k] = v; editVer++;
    touch(x, z);
  }
  // 🔎 특별한 블록 찾기(속도): 놀이·가구 같은 특별한 블록(51번부터)의 자리를 종류별로 한 번만 모아 두고, 블록이 바뀔 때 그 목록만 고쳐요.
  //    (예전엔 놀이 30가지가 1초마다 세상의 모든 블록 기록을 처음부터 끝까지 훑어서 뚝뚝 끊겼어요)
  const TRACK0 = 51, NONE = new Set();
  let track = null, editVer = 0;
  function where(v) {
    if (!track) { track = new Map(); for (const k in edits) { const e = edits[k]; if (e >= TRACK0) { let s = track.get(e); if (!s) track.set(e, s = new Set()); s.add(k); } } }
    if (v < TRACK0) { const s = new Set(); for (const k in edits) if (edits[k] === v) s.add(k); return s; }
    return track.get(v) || NONE;
  }
  function* whereIn(lo, hi) { for (let v = lo; v <= hi; v++) yield* where(v); }
  function applyEdits(e) {
    for (const k in e) {
      const [x, y, z] = k.split(',').map(Number);
      if (inB(x, y, z)) { data[id(x, y, z)] = e[k]; edits[k] = e[k]; }
    }
    track = null; editVer++;
    markAll();
  }
  function reset() { edits = {}; W.edits = edits; track = null; editVer++; secOpen.clear(); generate(); }

  const FACES = [
    { d: [1, 0, 0], ax: [1, 2], s: 0.82, v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { d: [-1, 0, 0], ax: [1, 2], s: 0.82, v: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
    { d: [0, 1, 0], ax: [0, 2], s: 1, v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { d: [0, -1, 0], ax: [0, 2], s: 0.55, v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { d: [0, 0, 1], ax: [0, 1], s: 0.7, v: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
    { d: [0, 0, -1], ax: [0, 1], s: 0.7, v: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] }];
  const AOL = [0.42, 0.62, 0.8, 1];
  const UVS = [];
  for (let i = 0; i < 144; i++) { // 무늬 그림: 16칸 × 9줄
    const c = i % 16, r = Math.floor(i / 16);
    UVS.push([c / 16 + 0.5 / 512, (c + 1) / 16 - 0.5 / 512, 1 - (r + 1) / 9 + 0.5 / 288, 1 - r / 9 - 0.5 / 288]); // 아틀라스 16칸 × 9줄
  }
  // 열린 문: 문틀 한쪽에 붙은 얇은 판 (양옆이 벽이면 그 벽과 직각으로 비켜서요)
  function openDoor(A, x, y, z) {
    const along = opaque(x - 1, y, z) || opaque(x + 1, y, z), T = 0.14;
    const x0 = x, z0 = z, x1 = along ? x + T : x + 1, z1 = along ? z + 1 : z + T;
    const tile = UVS[isDoor(get(x, y - 1, z)) ? 32 : 31], [u0, u1, vb, vt] = tile;
    const uvq = [u0, vb, u0, vt, u1, vt, u1, vb];
    for (const f of FACES) {
      for (let k = 0; k < 4; k++) {
        const v = f.v[k];
        A.p.push(v[0] ? x1 : x0, y + v[1], v[2] ? z1 : z0);
        A.u.push(uvq[k * 2], uvq[k * 2 + 1]);
        A.c.push(f.s, f.s, f.s);
      }
      const n = A.n; A.i.push(n, n + 1, n + 2, n, n + 2, n + 3); A.n += 4;
    }
  }
  function makeGeo(p, u, c, i) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    geo.setIndex(i);
    return geo;
  }
  // 숲 색 다양하게 (색만 바꿔요, 블록은 그대로): 연두·진초록 숲이 섞이고, 군데군데 분홍 벚꽃 숲 · 노란 단풍 숲
  const _lt = [1, 1, 1];
  function leafTint(x, y, z) {
    const n = Math.sin(x * 0.21 + z * 0.13) * 0.5 + Math.sin(x * 0.07 - z * 0.17 + 1.3) * 0.5;
    const ch = Math.sin(x * 0.11 + 2.0) * Math.sin(z * 0.093 + 1.0), au = Math.sin(x * 0.083 - 0.7) * Math.sin(z * 0.121 + 2.4);
    let r = 1 + n * 0.16, g = 1 + n * 0.08, bl = 1 - n * 0.1;
    const k = Math.max(0, Math.min(1, (ch - 0.72) / 0.12)); // 벚꽃
    const a = Math.max(0, Math.min(1, (au - 0.8) / 0.1)) * (1 - k); // 단풍
    const tip = (y + x + z) & 1 ? 1.06 : 0.97; // 잎마다 살짝 다른 밝기
    _lt[0] = (r + k * 2.7 + a * 1.9) * tip; _lt[1] = (g - k * 0.15 + a * 0.02) * tip; _lt[2] = (bl + k * 2.0 - a * 0.5) * tip;
    return _lt;
  }
  function buildChunk(cx, cz) {
    const S = { p: [], u: [], c: [], i: [], n: 0 }, Wt = { p: [], u: [], c: [], i: [], n: 0 };
    const o = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0];
    for (let y = 0; y < SY; y++) for (let z = cz * CH; z < cz * CH + CH; z++) for (let x = cx * CH; x < cx * CH + CH; x++) {
      const t = data[id(x, y, z)];
      if (!t || ((t === B.SECRET || t === B.QUIZ || isLock(t)) && isOpenSec(id(x, y, z)))) continue;
      const water = t === B.WATER, inf = INFO[t], A = water ? Wt : S;
      if (t === B.DOOR_OPEN) { openDoor(S, x, y, z); continue; }
      if (isTank(t)) continue;
      const doorTop = t === B.DOOR && isDoor(get(x, y - 1, z));
      for (const f of FACES) {
        const nx = x + f.d[0], ny = y + f.d[1], nz = z + f.d[2];
        if (ny < 0) continue;
        const nb = look(nx, ny, nz);
        if (water) { if (nb) continue; }
        else if (nb && nb !== B.WATER && nb !== B.DOOR_OPEN && !isTank(nb) && !(nb === B.LEAF && t !== B.LEAF) && !(nb === B.GLASS && t !== B.GLASS)) continue;
        const [u0, u1, vb, vt] = UVS[doorTop && !f.d[1] ? 32 : inf.t[f.d[1] > 0 ? 0 : f.d[1] < 0 ? 2 : 1]];
        const sh = f.s * (0.94 + 0.06 * hash(x, y, z));
        const ao = [1, 1, 1, 1];
        if (!water) {
          o[0] = nx; o[1] = ny; o[2] = nz;
          for (let k = 0; k < 4; k++) {
            const v = f.v[k], sa = v[f.ax[0]] ? 1 : -1, sb = v[f.ax[1]] ? 1 : -1;
            p1[0] = o[0]; p1[1] = o[1]; p1[2] = o[2]; p1[f.ax[0]] += sa;
            p2[0] = o[0]; p2[1] = o[1]; p2[2] = o[2]; p2[f.ax[1]] += sb;
            const s1 = opaque(p1[0], p1[1], p1[2]), s2 = opaque(p2[0], p2[1], p2[2]);
            p1[f.ax[1]] += sb;
            const c3 = opaque(p1[0], p1[1], p1[2]);
            ao[k] = AOL[s1 && s2 ? 0 : 3 - (s1 + s2 + c3)];
          }
        }
        const uvq = [u0, vb, u0, vt, u1, vt, u1, vb], top = water && f.d[1] > 0 ? -0.12 : 0;
        const lt = t === B.LEAF ? leafTint(x, y, z) : null;
        for (let k = 0; k < 4; k++) {
          const v = f.v[k];
          A.p.push(x + v[0], y + v[1] + (v[1] ? top : 0), z + v[2]);
          A.u.push(uvq[k * 2], uvq[k * 2 + 1]);
          let b = sh * ao[k];
          // 물가 반짝이는 띠: 물 윗면 꼭짓점 옆이 땅이면 밝게
          if (water && f.d[1] > 0) { const ex = v[0] ? 1 : -1, ez = v[2] ? 1 : -1; b = opaque(x + ex, y, z) || opaque(x, y, z + ez) || opaque(x + ex, y, z + ez) ? 1.45 : 1; }
          if (t >= B.CANVAS && t <= B.CANVAS + 9 && !f.d[1]) b = 1; // 🎨 물감 벽은 그늘 없이 환하게
          if (lt) A.c.push(b * lt[0], b * lt[1], b * lt[2]); else A.c.push(b, b, b);
        }
        const n = A.n;
        if (ao[0] + ao[2] < ao[1] + ao[3]) A.i.push(n + 1, n + 2, n + 3, n + 1, n + 3, n);
        else A.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
        A.n += 4;
      }
    }
    return { solid: makeGeo(S.p, S.u, S.c, S.i), water: makeGeo(Wt.p, Wt.u, Wt.c, Wt.i) };
  }

  function raycast(o, d, max, wet) {
    let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
    const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z);
    const tdx = sx ? Math.abs(1 / d.x) : Infinity, tdy = sy ? Math.abs(1 / d.y) : Infinity, tdz = sz ? Math.abs(1 / d.z) : Infinity;
    let tx = sx > 0 ? (x + 1 - o.x) * tdx : sx < 0 ? (o.x - x) * tdx : Infinity;
    let ty = sy > 0 ? (y + 1 - o.y) * tdy : sy < 0 ? (o.y - y) * tdy : Infinity;
    let tz = sz > 0 ? (z + 1 - o.z) * tdz : sz < 0 ? (o.z - z) * tdz : Infinity;
    let n = null;
    const lim = Math.ceil(max * 3) + 3;
    for (let i = 0; i < lim; i++) {
      if (n) { const v = look(x, y, z); if (v && (wet || v !== B.WATER)) return { x, y, z, n }; }
      if (tx < ty && tx < tz) { if (tx > max) break; x += sx; tx += tdx; n = [-sx, 0, 0]; }
      else if (ty < tz) { if (ty > max) break; y += sy; ty += tdy; n = [0, -sy, 0]; }
      else { if (tz > max) break; z += sz; tz += tdz; n = [0, 0, -sz]; }
    }
    return null;
  }

  const W = G.W = { SX, SY, SZ, CH, NCX, NCZ, SEA, TOWN, TOWNS, mode: MODE, configure, B, INFO, isDoor, isColor, isTank, isLock, isKey, setSecret, isOpenSecret: (x, y, z) => inB(x, y, z) && isOpenSec(id(x, y, z)), inB, get, solid, ground, topSolid, setBlock, generate, applyEdits, reset, buildChunk, raycast, edits, dirty, where, whereIn, editVer: () => editVer };
})(window.G);
