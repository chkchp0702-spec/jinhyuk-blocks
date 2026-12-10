// J-City — 내 캐릭터·친구 캐릭터 새 모양 (12/10): 모자(챙·단추·J 표시)·머리카락·눈·볼·웃는 입·별 무늬 티셔츠·가방·운동화
// 몸 전체를 한 덩어리(색은 꼭짓점에)로 합쳐 그리기 호출 1번 — 팔다리 흔들기는 셰이더가 해요. 보이는 모양만 바뀌고 함께하기 신호는 그대로예요
window.G = window.G || {};
(function (G) {
  const Lk = G.Looks = {};
  const STY = {
    jh: { shirt: 0x2f6fd6, cap: 0xd63a3a, bag: 0xf2a23a, hair: 0x2a1a10, pants: 0x34495e, star: 0xffd84d },
    jy: { shirt: 0xe0508f, cap: 0xffc928, bag: 0x3fbf9f, hair: 0x3b2414, pants: 0x2b4f8a, star: 0xffffff }
  };
  const DEF = { shirt: 0x27ae60, cap: 0x3b2414, bag: 0x9b6431, hair: 0x3b2414, pants: 0x2c3e50, star: 0xffffff };
  const geos = {}, vc = new THREE.Color(), SKIN = 0xf6d2b0, WH = 0xffffff;
  function heroGeo(who) {
    if (geos[who]) return geos[who];
    const s = STY[who] || DEF, P = [], N = [], C = [], A = [];
    const box = (w, h, d, x, y, z, c, part) => {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
      const p = g.attributes.position.array, n = g.attributes.normal.array; vc.setHex(c);
      for (let k = 0; k < p.length; k++) { P.push(p[k]); N.push(n[k]); }
      for (let k = 0; k < p.length / 3; k++) { C.push(vc.r, vc.g, vc.b); A.push(part); }
      g.dispose();
    };
    // 다리·운동화 (3 왼쪽, 4 오른쪽)
    for (const [sx, pt] of [[-0.13, 3], [0.13, 4]]) {
      box(0.22, 0.52, 0.27, sx, 0.4, 0, s.pants, pt);
      box(0.24, 0.13, 0.33, sx, 0.065, 0.03, WH, pt); box(0.245, 0.04, 0.335, sx, 0.11, 0.03, s.cap, pt); box(0.245, 0.03, 0.1, sx, 0.02, 0.15, 0x9aa3ad, pt);
    }
    // 몸통: 티셔츠 · 옷깃 · 별 무늬 · 허리띠
    box(0.58, 0.62, 0.32, 0, 0.98, 0, s.shirt, 0);
    box(0.3, 0.05, 0.02, 0, 1.27, 0.165, WH, 0);
    for (const [w, h, x, y] of [[0.16, 0.05, 0, 1.02], [0.05, 0.16, 0, 1.02], [0.1, 0.1, 0, 1.02], [0.04, 0.05, -0.05, 0.95], [0.04, 0.05, 0.05, 0.95]]) box(w, h, 0.02, x, y, 0.165, s.star, 0);
    box(0.6, 0.07, 0.34, 0, 0.7, 0, 0x3b2414, 0); box(0.1, 0.06, 0.02, 0, 0.7, 0.175, 0xffd34d, 0);
    // 등에 멘 가방 + 어깨끈
    box(0.44, 0.46, 0.17, 0, 1.0, -0.245, s.bag, 0); box(0.3, 0.18, 0.05, 0, 0.88, -0.35, 0xffffff & s.bag | 0x303030, 0); box(0.46, 0.06, 0.18, 0, 1.2, -0.245, 0x5e3b1b, 0);
    box(0.07, 0.5, 0.02, -0.17, 1.02, 0.165, 0x5e3b1b, 0); box(0.07, 0.5, 0.02, 0.17, 1.02, 0.165, 0x5e3b1b, 0);
    // 팔: 반소매 + 맨팔 + 손 (1 왼쪽, 2 오른쪽)
    for (const [sx, pt] of [[-0.37, 1], [0.37, 2]]) { box(0.17, 0.26, 0.22, sx, 1.14, 0, s.shirt, pt); box(0.14, 0.3, 0.18, sx, 0.86, 0, SKIN, pt); box(0.15, 0.12, 0.19, sx, 0.66, 0, SKIN, pt); }
    // 머리·얼굴
    box(0.46, 0.46, 0.46, 0, 1.53, 0, SKIN, 0);
    for (const sx of [-0.1, 0.1]) {
      box(0.11, 0.12, 0.012, sx, 1.55, 0.232, WH, 0);
      box(0.07, 0.1, 0.014, sx * 0.88, 1.545, 0.239, 0x2a1a10, 0);
      box(0.028, 0.028, 0.006, sx * 0.88 + 0.014, 1.57, 0.248, WH, 0);
      box(0.08, 0.045, 0.01, sx * 1.65, 1.46, 0.232, 0xff9aa6, 0);
      box(0.1, 0.025, 0.012, sx, 1.635, 0.232, s.hair, 0); // 눈썹
    }
    box(0.14, 0.035, 0.01, 0, 1.42, 0.232, 0xa8323a, 0); box(0.035, 0.035, 0.01, -0.085, 1.435, 0.232, 0xa8323a, 0); box(0.035, 0.035, 0.01, 0.085, 1.435, 0.232, 0xa8323a, 0); // 웃는 입
    box(0.06, 0.06, 0.03, 0, 1.5, 0.24, 0xf0c09a, 0); // 코
    // 머리카락 (모자 밑으로 옆·뒤)
    box(0.48, 0.26, 0.08, 0, 1.6, -0.22, s.hair, 0); box(0.04, 0.2, 0.36, -0.24, 1.64, -0.04, s.hair, 0); box(0.04, 0.2, 0.36, 0.24, 1.64, -0.04, s.hair, 0);
    if (who === 'jy') { box(0.12, 0.22, 0.12, -0.27, 1.5, -0.12, s.hair, 0); box(0.12, 0.22, 0.12, 0.27, 1.5, -0.12, s.hair, 0); box(0.08, 0.08, 0.14, 0.27, 1.64, -0.12, 0xff6fa8, 0); }
    // 야구 모자: 챙·꼭지 단추·J 표시
    box(0.5, 0.16, 0.5, 0, 1.83, 0, s.cap, 0); box(0.48, 0.05, 0.26, 0, 1.765, 0.34, s.cap, 0); box(0.5, 0.03, 0.5, 0, 1.76, 0, 0xffffff & s.cap | 0x202020, 0);
    box(0.09, 0.05, 0.09, 0, 1.935, 0, WH, 0);
    box(0.05, 0.12, 0.02, 0.025, 1.84, 0.255, WH, 0); box(0.09, 0.04, 0.02, 0, 1.79, 0.255, WH, 0); box(0.035, 0.05, 0.02, -0.03, 1.81, 0.255, WH, 0);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(A, 1));
    g.computeBoundingSphere();
    return (geos[who] = g);
  }
  function heroMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sw = m.userData.sw = { value: 0 };
    m.onBeforeCompile = sh => {
      sh.uniforms.uSw = sw;
      sh.vertexShader = 'uniform float uSw; attribute float part;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (part > 0.5) {
          float py = part < 2.5 ? 1.24 : 0.64;
          float s = part < 1.5 ? uSw * 0.8 : part < 2.5 ? -uSw * 0.8 : part < 3.5 ? -uSw : uSw;
          float c = cos(s), n = sin(s), yy = transformed.y - py, zz = transformed.z;
          transformed.y = yy * c - zz * n + py; transformed.z = yy * n + zz * c;
        }`);
    };
    return m;
  }
  const list = [];
  // 모양 한 몸을 그룹(g)에 넣어요. 그룹은 원래대로(이름표·왕관·말풍선이 붙어요)
  Lk.dress = function (g, who) {
    if (g.userData.body) { if (g.userData.who === who) return; g.remove(g.userData.body); g.userData.body.material.dispose(); }
    const body = new THREE.Mesh(heroGeo(who), heroMat());
    g.add(body); g.userData.body = body; g.userData.who = who;
    if (!list.includes(g)) list.push(g);
  };
  // 걸을 때만 팔다리를 흔들어요 (움직인 거리로 판단)
  Lk.update = function (dt) {
    if (G.meModel && G.Net && G.Net.me && G.Net.me()) Lk.dress(G.meModel, G.Net.me());
    for (const g of list) {
      const u = g.userData, p = g.position;
      if (!g.visible) { u.lx = undefined; continue; }
      const d = u.lx === undefined ? 0 : Math.hypot(p.x - u.lx, p.z - u.lz);
      u.lx = p.x; u.lz = p.z;
      const mv = d / Math.max(dt, 1e-3) > 0.6 && d < 3;
      u.ph = (u.ph || 0) + (mv ? Math.min(d, 0.3) * 4.2 : 0);
      u.amp = (u.amp || 0) + ((mv ? 0.65 : 0) - (u.amp || 0)) * Math.min(1, dt * 8);
      u.body.material.userData.sw.value = Math.sin(u.ph) * u.amp;
      u.body.position.y = Math.abs(Math.sin(u.ph)) * 0.05 * u.amp;
    }
  };
})(window.G);
