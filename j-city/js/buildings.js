// 블록 왕국 — 건물 목록과 블록으로 짓는 모양
(function (G) {
  const W = G.W, B = W.B;
  // st: 열리는 단계(0 마을, 1 소도시, 2 도시, 3 왕국) / cost c 코인, w 통나무, s 돌
  const DEFS = G.DEFS = {
    house: { n: '집', st: 0, w: 5, d: 5, h: 7, cost: { c: 20, w: 8 }, home: 5, desc: '주민 5명이 살아요', blk: [B.WALL, B.ROOF, B.LOG] },
    farm: { n: '농장', st: 0, w: 6, d: 6, h: 3, cost: { c: 15, w: 4 }, food: 3, jobs: 2, desc: '식량 +3 (주민 10명 먹여요)', blk: [B.FARM, B.HAY, B.LOG] },
    well: { n: '우물', st: 0, w: 3, d: 3, h: 5, cost: { c: 10, s: 6 }, water: 20, desc: '주민 20명이 마실 물', blk: [B.COBBLE, B.WATER, B.PLANK] },
    lumber: { n: '나무꾼 오두막', st: 0, w: 5, d: 5, h: 6, cost: { c: 25, w: 6 }, wood: 1, jobs: 2, desc: '통나무가 저절로 +1', blk: [B.LOG, B.PLANK, B.LEAF] },
    shop: { n: '가게', st: 1, w: 5, d: 5, h: 6, cost: { c: 60, w: 10, s: 10 }, coin: 4, jobs: 3, desc: '코인 +4', blk: [B.WALL, B.GLASS, B.BRICK] },
    school: { n: '학교', st: 1, w: 7, d: 7, h: 9, cost: { c: 90, w: 12, s: 20 }, happy: 8, jobs: 2, desc: '행복 +8', blk: [B.BRICK, B.ROOF, B.GLASS] },
    park: { n: '공원', st: 1, w: 6, d: 6, h: 6, cost: { c: 40 }, happy: 6, desc: '행복 +6', blk: [B.GRASS, B.LEAF, B.COBBLE] },
    quarry: { n: '채석장', st: 1, w: 5, d: 5, h: 5, cost: { c: 50, w: 10 }, stone: 1, jobs: 2, desc: '돌이 저절로 +1', blk: [B.STONE, B.COBBLE, B.LOG] },
    tower: { n: '경비탑', st: 1, w: 3, d: 3, h: 10, cost: { c: 60, s: 20 }, def: 1, desc: '밤에 몬스터를 화살로 쏴요', blk: [B.COBBLE, B.PLANK, B.COBBLE] },
    power: { n: '발전소', st: 1, w: 6, d: 6, h: 10, cost: { c: 80, s: 20 }, power: 4, jobs: 3, desc: '전기 +4', blk: [B.METAL, B.GOLD, B.BRICK] },
    apart: { n: '아파트', st: 2, w: 7, d: 7, h: 13, cost: { c: 150, w: 10, s: 40 }, home: 16, needP: 1, desc: '주민 16명 (전기 1 필요)', blk: [B.WALL, B.GLASS, B.BRICK] },
    factory: { n: '공장', st: 2, w: 7, d: 7, h: 11, cost: { c: 160, s: 30 }, coin: 12, jobs: 6, needP: 1, desc: '코인 +12 (전기 1 필요)', blk: [B.METAL, B.GLASS, B.BRICK] },
    hospital: { n: '병원', st: 2, w: 7, d: 7, h: 8, cost: { c: 140, s: 30 }, happy: 10, jobs: 3, desc: '행복 +10', blk: [B.WALL, B.BRICK, B.GLASS] },
    fire: { n: '소방서', st: 2, w: 5, d: 5, h: 9, cost: { c: 100, s: 20 }, happy: 6, jobs: 2, desc: '행복 +6', blk: [B.BRICK, B.GOLD, B.COBBLE] },
    market: { n: '시장', st: 2, w: 7, d: 5, h: 5, cost: { c: 120, w: 20 }, coin: 8, jobs: 4, desc: '코인 +8', blk: [B.ROOF, B.WALL, B.HAY] },
    castle: { n: '성', st: 2, w: 11, d: 11, h: 12, cost: { c: 500, s: 120 }, happy: 15, def: 3, desc: '왕국의 상징! 강한 화살 방어', blk: [B.COBBLE, B.BRICK, B.GOLD] },
    station: { n: '기차역', st: 3, w: 9, d: 5, h: 6, cost: { c: 300, s: 60 }, coin: 15, happy: 5, jobs: 4, desc: '코인 +15, 행복 +5', blk: [B.METAL, B.ROAD, B.ROOF] },
    fountain: { n: '분수 광장', st: 3, w: 7, d: 7, h: 6, cost: { c: 200, s: 50 }, happy: 12, desc: '행복 +12', blk: [B.COBBLE, B.WATER, B.LEAF] },
    fun: { n: '놀이공원', st: 3, w: 11, d: 9, h: 11, cost: { c: 400, w: 40 }, happy: 20, coin: 10, jobs: 5, desc: '행복 +20, 코인 +10', blk: [B.GOLD, B.METAL, B.ROOF] },
    magic: { n: '마법탑', st: 3, w: 5, d: 5, h: 17, cost: { c: 600, s: 100 }, skill: 1, desc: '번개 기술: 몬스터를 한 번에!', blk: [B.CRYSTAL, B.BRICK, B.GOLD] },
    statue: { n: '황금 동상', st: 3, w: 3, d: 3, h: 8, cost: { c: 300 }, happy: 10, desc: '행복 +10', blk: [B.GOLD, B.COBBLE, B.GOLD] }
  };

  function tools(put) {
    const box = (x0, y0, z0, x1, y1, z1, b) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) put(x, y, z, b); };
    const walls = (x0, y0, z0, x1, y1, z1, b) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (x === x0 || x === x1 || z === z0 || z === z1) put(x, y, z, b); };
    const pyr = (x0, z0, x1, z1, y, b) => { for (let k = 0; x0 + k <= x1 - k && z0 + k <= z1 - k; k++) box(x0 + k, y + k, z0 + k, x1 - k, y + k, z1 - k, b); };
    return { put, box, walls, pyr };
  }
  const A = 0;
  const S = {
    house({ put, box, walls, pyr }, v) {
      const wall = [B.WALL, B.PLANK, B.BRICK][v % 3], roof = v % 2 ? B.ROOF : B.PLANK;
      box(0, 0, 0, 4, 0, 4, B.PLANK); walls(0, 1, 0, 4, 3, 4, wall);
      for (const [x, z] of [[0, 0], [4, 0], [0, 4], [4, 4]]) box(x, 1, z, x, 3, z, B.LOG);
      put(1, 2, 0, B.GLASS); put(3, 2, 0, B.GLASS); put(0, 2, 2, B.GLASS); put(4, 2, 2, B.GLASS); put(2, 2, 4, B.GLASS);
      put(2, 1, 0, A); put(2, 2, 0, A);
      pyr(0, 0, 4, 4, 4, roof);
    },
    farm({ put, box, walls }) {
      box(1, -1, 1, 4, -1, 4, B.FARM); walls(0, 0, 0, 5, 0, 5, B.LOG); put(2, 0, 0, A); put(3, 0, 0, A);
      put(4, 0, 4, B.HAY); put(4, 1, 4, B.HAY); put(1, 0, 4, B.HAY);
    },
    well({ put, box, walls }) {
      box(0, 0, 0, 2, 0, 2, B.COBBLE); walls(0, 1, 0, 2, 1, 2, B.COBBLE);
      put(1, -1, 1, B.WATER); put(1, 0, 1, B.WATER); put(1, 1, 1, B.WATER);
      box(0, 2, 1, 0, 3, 1, B.LOG); box(2, 2, 1, 2, 3, 1, B.LOG); box(0, 4, 0, 2, 4, 2, B.PLANK);
    },
    lumber({ put, box, walls, pyr }) {
      box(0, 0, 0, 4, 0, 4, B.PLANK); walls(0, 1, 0, 3, 3, 3, B.LOG);
      put(1, 1, 0, A); put(1, 2, 0, A); put(3, 2, 2, B.GLASS); put(0, 2, 2, B.GLASS);
      pyr(0, 0, 3, 3, 4, B.PLANK); box(4, 1, 1, 4, 2, 3, B.LOG); put(4, 3, 2, B.LEAF);
    },
    shop({ put, box, walls }) {
      box(0, 0, 0, 4, 0, 4, B.COBBLE); walls(0, 1, 0, 4, 4, 4, B.WALL);
      box(1, 2, 0, 3, 3, 0, B.GLASS); put(2, 1, 0, A); put(2, 2, 0, A);
      box(0, 5, 0, 4, 5, 4, B.BRICK); put(2, 4, 0, B.GOLD); put(0, 2, 2, B.GLASS); put(4, 2, 2, B.GLASS);
    },
    school({ put, box, walls, pyr }) {
      box(0, 0, 0, 6, 0, 6, B.PLANK); walls(0, 1, 0, 6, 4, 6, B.BRICK);
      for (const i of [1, 2, 4, 5]) for (const y of [2, 3]) { put(i, y, 0, B.GLASS); put(i, y, 6, B.GLASS); put(0, y, i, B.GLASS); put(6, y, i, B.GLASS); }
      put(3, 1, 0, A); put(3, 2, 0, A);
      pyr(0, 0, 6, 6, 5, B.ROOF); put(3, 8, 3, B.GOLD);
    },
    park({ put, box }) {
      box(0, -1, 0, 5, -1, 5, B.GRASS); box(2, -1, 0, 3, -1, 5, B.COBBLE); box(0, -1, 2, 5, -1, 3, B.COBBLE);
      box(0, 0, 0, 0, 2, 0, B.LOG); box(0, 3, 0, 1, 4, 1, B.LEAF);
      box(5, 0, 5, 5, 2, 5, B.LOG); box(4, 3, 4, 5, 4, 5, B.LEAF);
      put(4, 0, 1, B.PLANK); put(1, 0, 4, B.PLANK); put(5, 0, 0, B.LEAF); put(0, 0, 5, B.LEAF);
    },
    quarry({ put, box }) {
      box(0, -1, 0, 4, -1, 4, B.COBBLE); box(1, -1, 1, 3, -1, 3, A); box(1, -2, 1, 3, -2, 3, B.STONE);
      box(0, 0, 0, 0, 3, 0, B.LOG); box(4, 0, 0, 4, 3, 0, B.LOG); box(0, 4, 0, 4, 4, 0, B.LOG);
      put(4, 0, 4, B.STONE); put(3, 0, 4, B.STONE); put(4, 1, 4, B.STONE); put(0, 0, 4, B.COBBLE);
    },
    tower({ put, box, walls }) {
      walls(0, 0, 0, 2, 7, 2, B.COBBLE); put(1, 0, 0, A); put(1, 1, 0, A);
      box(0, 8, 0, 2, 8, 2, B.PLANK);
      for (const [x, z] of [[0, 0], [2, 0], [0, 2], [2, 2]]) put(x, 9, z, B.COBBLE);
    },
    power({ put, box, walls }) {
      box(0, 0, 0, 5, 0, 5, B.COBBLE); walls(0, 1, 0, 5, 4, 5, B.METAL); box(0, 5, 0, 5, 5, 5, B.METAL);
      put(2, 1, 0, A); put(2, 2, 0, A); put(3, 3, 0, B.GOLD); put(4, 3, 0, B.GOLD); put(1, 3, 0, B.GOLD);
      box(0, 6, 0, 0, 9, 0, B.BRICK); box(5, 6, 5, 5, 9, 5, B.BRICK);
    },
    apart({ put, box, walls }) {
      box(0, 0, 0, 6, 0, 6, B.COBBLE); walls(0, 1, 0, 6, 11, 6, B.WALL);
      for (const [x, z] of [[0, 0], [6, 0], [0, 6], [6, 6]]) box(x, 1, z, x, 11, z, B.BRICK);
      for (let y = 1; y <= 11; y++) if (y % 3 === 2) for (const i of [1, 2, 4, 5]) { put(i, y, 0, B.GLASS); put(i, y, 6, B.GLASS); put(0, y, i, B.GLASS); put(6, y, i, B.GLASS); }
      put(3, 1, 0, A); put(3, 2, 0, A); box(0, 12, 0, 6, 12, 6, B.COBBLE);
    },
    factory({ put, box, walls }) {
      box(0, 0, 0, 6, 0, 6, B.COBBLE); walls(0, 1, 0, 6, 5, 6, B.METAL);
      for (const x of [1, 5]) put(x, 3, 0, B.GLASS);
      box(2, 1, 0, 4, 3, 0, A);
      for (let k = 0; k < 3; k++) { box(0, 6, k * 2, 6, 6, k * 2 + 1, B.METAL); box(0, 7, k * 2, 6, 7, k * 2, B.GLASS); }
      box(0, 6, 6, 6, 6, 6, B.METAL); box(5, 6, 5, 5, 10, 5, B.BRICK);
    },
    hospital({ put, box, walls }) {
      box(0, 0, 0, 6, 0, 6, B.COBBLE); walls(0, 1, 0, 6, 6, 6, B.WALL);
      for (const i of [1, 5]) for (const y of [2, 4]) { put(i, y, 0, B.GLASS); put(i, y, 6, B.GLASS); put(0, y, i, B.GLASS); put(6, y, i, B.GLASS); }
      put(3, 1, 0, A); put(3, 2, 0, A); put(2, 1, 0, B.GLASS); put(4, 1, 0, B.GLASS);
      for (const [x, y] of [[3, 4], [3, 5], [3, 6], [2, 5], [4, 5]]) put(x, y, 0, B.BRICK);
      box(0, 7, 0, 6, 7, 6, B.WALL);
    },
    fire({ put, box, walls }) {
      box(0, 0, 0, 4, 0, 4, B.COBBLE); walls(0, 1, 0, 4, 4, 4, B.BRICK); box(1, 1, 0, 3, 3, 0, A);
      box(0, 5, 0, 4, 5, 4, B.BRICK); box(4, 6, 4, 4, 7, 4, B.BRICK); put(4, 8, 4, B.GOLD);
    },
    market({ put, box }) {
      box(0, 0, 0, 6, 0, 4, B.PLANK);
      for (const x of [0, 3, 6]) for (const z of [0, 4]) box(x, 1, z, x, 3, z, B.LOG);
      for (let x = 0; x <= 6; x++) for (let z = 0; z <= 4; z++) put(x, 4, z, x % 2 ? B.ROOF : B.WALL);
      put(1, 1, 1, B.HAY); put(2, 1, 1, B.GOLD); put(4, 1, 3, B.HAY); put(5, 1, 3, B.LEAF); put(1, 1, 3, B.BRICK);
    },
    castle({ put, box, walls, pyr }) {
      box(0, 0, 0, 10, 0, 10, B.COBBLE); walls(0, 1, 0, 10, 4, 10, B.COBBLE);
      for (let i = 0; i <= 10; i += 2) { put(i, 5, 0, B.COBBLE); put(i, 5, 10, B.COBBLE); put(0, 5, i, B.COBBLE); put(10, 5, i, B.COBBLE); }
      for (const [x, z] of [[0, 0], [8, 0], [0, 8], [8, 8]]) { walls(x, 1, z, x + 2, 7, z + 2, B.STONE); pyr(x, z, x + 2, z + 2, 8, B.ROOF); }
      walls(3, 1, 3, 7, 8, 7, B.BRICK); pyr(3, 3, 7, 7, 9, B.ROOF); put(5, 11, 5, B.GOLD);
      put(4, 5, 3, B.GLASS); put(6, 5, 3, B.GLASS); put(5, 1, 3, A); put(5, 2, 3, A);
      box(4, 1, 0, 6, 3, 0, A);
    },
    station({ put, box }) {
      box(0, 0, 0, 8, 0, 2, B.COBBLE); box(0, 0, 3, 8, 0, 4, B.ROAD);
      for (const x of [0, 4, 8]) for (const z of [0, 2]) box(x, 1, z, x, 3, z, B.LOG);
      box(0, 4, 0, 8, 4, 2, B.METAL); put(4, 5, 1, B.GOLD);
      box(1, 1, 3, 5, 2, 4, B.METAL); put(2, 2, 3, B.GLASS); put(4, 2, 3, B.GLASS); box(1, 3, 3, 5, 3, 4, B.ROOF); put(6, 1, 3, B.BRICK);
    },
    fountain({ put, box, walls }) {
      box(0, -1, 0, 6, -1, 6, B.COBBLE); walls(1, 0, 1, 5, 0, 5, B.COBBLE); box(2, 0, 2, 4, 0, 4, B.WATER);
      box(3, 0, 3, 3, 2, 3, B.COBBLE); put(3, 3, 3, B.WATER); put(3, 4, 3, B.WATER);
      for (const [x, z] of [[0, 0], [6, 0], [0, 6], [6, 6]]) put(x, 0, z, B.LEAF);
    },
    fun({ put, box, pyr }) {
      box(0, -1, 0, 10, -1, 8, B.COBBLE);
      for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2; put(4 + Math.round(4 * Math.cos(t)), 5 + Math.round(4 * Math.sin(t)), 2, a % 2 ? B.GOLD : B.METAL); }
      for (const [x, y] of [[4, 1], [4, 9], [0, 5], [8, 5]]) put(x, y - 1, 2, B.ROOF);
      box(4, 0, 1, 4, 5, 1, B.METAL); box(4, 0, 3, 4, 5, 3, B.METAL); put(4, 5, 2, B.GOLD);
      box(6, 0, 4, 10, 0, 8, B.PLANK); box(8, 1, 6, 8, 3, 6, B.LOG); pyr(6, 4, 10, 8, 4, B.ROOF); put(8, 7, 6, B.GOLD);
      put(6, 1, 6, B.WALL); put(10, 1, 6, B.WALL); put(8, 1, 4, B.WALL); put(8, 1, 8, B.WALL);
    },
    magic({ put, box, walls, pyr }) {
      walls(0, 0, 0, 4, 11, 4, B.BRICK);
      for (let y = 0; y <= 12; y++) for (const [x, z] of [[0, 0], [4, 0], [0, 4], [4, 4]]) put(x, y, z, A);
      for (const y of [3, 6, 9]) { put(2, y, 0, B.GLASS); put(2, y, 4, B.GLASS); put(0, y, 2, B.GLASS); put(4, y, 2, B.GLASS); }
      put(2, 0, 0, A); put(2, 1, 0, A);
      box(1, 12, 0, 3, 12, 4, B.CRYSTAL); box(0, 12, 1, 4, 12, 3, B.CRYSTAL);
      pyr(1, 1, 3, 3, 13, B.CRYSTAL); put(2, 15, 2, B.GOLD); put(2, 16, 2, B.CRYSTAL);
    },
    statue({ put, box }) {
      box(0, 0, 0, 2, 1, 2, B.COBBLE);
      for (const [x, y] of [[1, 2], [1, 3], [1, 4], [1, 5], [0, 5], [2, 5], [2, 6], [1, 6], [1, 7]]) put(x, y, 1, B.GOLD);
    }
  };

  const center = r => ({ x: r.x + DEFS[r.t].w / 2, z: r.z + DEFS[r.t].d / 2 });
  // 건물 하나를 지을 블록 목록(아래층부터) 만들기
  function plan(type, x0, z0, by) {
    const d = DEFS[type], ops = [];
    const base = by ?? W.ground(x0 + (d.w >> 1), z0 + (d.d >> 1)) + 1;
    for (let x = 0; x < d.w; x++) for (let z = 0; z < d.d; z++) {
      const X = x0 + x, Z = z0 + z;
      for (let y = base - 1; y >= Math.max(0, base - 6); y--) {
        const v = W.get(X, y, Z);
        if (y === base - 1) { if (!v || v === B.WATER || v === B.LEAF || v === B.LOG) ops.push([X, y, Z, B.GRASS]); }
        else if (!W.solid(X, y, Z)) ops.push([X, y, Z, B.DIRT]); else break;
      }
      for (let y = base; y <= Math.min(W.SY - 1, base + d.h + 3); y++) if (W.get(X, y, Z)) ops.push([X, y, Z, 0]);
    }
    const v = Math.abs(x0 * 7 + z0 * 13);
    S[type](tools((x, y, z, b) => ops.push([x0 + x, base + y, z0 + z, b])), v);
    return { ops, rec: { t: type, x: x0, z: z0, y: base } };
  }
  function unplan(r) {
    const d = DEFS[r.t], ops = [];
    for (let x = 0; x < d.w; x++) for (let z = 0; z < d.d; z++) {
      for (let y = r.y + d.h + 3; y >= r.y; y--) ops.push([r.x + x, y, r.z + z, 0]);
      ops.push([r.x + x, r.y - 1, r.z + z, B.GRASS]);
    }
    return ops;
  }
  G.Bld = { plan, unplan, center };
})(window.G);
