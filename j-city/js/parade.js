// J-City — 모양 도구: 두 점을 잇는 막대(beam) · 앞뒤 두 장 세모(tri2) — 탈것(ride.js)·알 놀이(dino.js)가 써요
// 1/1: 밤하늘 등불 퍼레이드·개구리 우산 행렬 장식은 없앴어요 (아이들이 놓은 것만 남기기 — 속도).
window.G = window.G || {};
(function (G) {
  const A = G.Parade = {}, K = G.Carnival.kit;
  const beam = (a, b, t, c, at) => {
    const P = new THREE.Vector3(...a), Q = new THREE.Vector3(...b), d = Q.clone().sub(P), L = d.length();
    return { g: new THREE.BoxGeometry(t, L, t), m: new THREE.Matrix4().compose(P.add(Q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, a: at };
  };
  A.beam = beam;
  // 얇은 세모는 앞뒤 두 장으로 → 재질은 앞면만 그려서 빨라요
  A.tri2 = (v, c, a) => { const r = v.slice(); for (let i = 0; i < v.length; i += 9) r.push(v[i], v[i + 1], v[i + 2], v[i + 6], v[i + 7], v[i + 8], v[i + 3], v[i + 4], v[i + 5]); return K.tris(r, c, a); };
})(window.G);
