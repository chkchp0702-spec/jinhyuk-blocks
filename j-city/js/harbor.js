// J-City — 🎊 색종이 비: 이겼을 때·단계 오를 때·잔치 때 쏟아져요 (그리기 호출 1 — 안 쏟아질 땐 숨김)
// 1/1: 바닷가 등대 장식은 없앴어요 (아이들이 놓은 것만 남기기 — 속도).
window.G = window.G || {};
(function (G) {
  const H = G.Harbor = {};
  const NCF = 260, tmp = new THREE.Object3D(), col = new THREE.Color();
  let conf, cf = [], cfOn = 0;
  H.init = function (scene) {
    // ---------- 색종이: 알록달록 작은 종이가 팔랑팔랑 떨어져요 ----------
    const pg = new THREE.PlaneGeometry(0.26, 0.15);
    conf = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NCF);
    const CC = [0xff4d6d, 0xffc21a, 0x3fa9f5, 0x2ecc71, 0xb36bff, 0xff8a3d, 0xffffff, 0x35e0d6];
    for (let i = 0; i < NCF; i++) { conf.setColorAt(i, col.setHex(CC[i % CC.length])); cf.push({ t: 0 }); }
    conf.count = NCF; conf.frustumCulled = false; conf.visible = false; conf.renderOrder = 9; scene.add(conf);
  };

  // 🎊 색종이 비: (x,y,z) 둘레 하늘에서 쏟아져요
  H.confetti = function (x, y, z, wide) {
    const r = wide || 7;
    for (let i = 0; i < NCF; i++) {
      const q = cf[i];
      q.t = 4.5 + Math.random() * 3; q.d = Math.random() * 1.6; // d: 조금씩 늦게 나와요
      q.x = x + (Math.random() - 0.5) * r * 2; q.z = z + (Math.random() - 0.5) * r * 2; q.y = y + 5 + Math.random() * 5;
      q.vy = -(1.1 + Math.random() * 0.9); q.ph = Math.random() * 6.28; q.sp = 2 + Math.random() * 4; q.sw = 0.4 + Math.random() * 0.8;
      q.rx = Math.random() * 6; q.ry = Math.random() * 6;
    }
    cfOn = 8;
  };

  H.update = function (dt, o) {
    const W = G.W;
    // 🎊 색종이
    if (cfOn > 0) {
      cfOn -= dt;
      for (let i = 0; i < NCF; i++) {
        const q = cf[i];
        if (q.t > 0 && q.d > 0) { q.d -= dt; tmp.scale.setScalar(0); tmp.position.set(0, -60, 0); }
        else if (q.t > 0) {
          q.t -= dt; q.ph += dt * q.sp;
          q.y += q.vy * dt; q.x += Math.sin(q.ph) * q.sw * dt; q.z += Math.cos(q.ph * 0.7) * q.sw * 0.6 * dt;
          const gy = W.ground(Math.floor(q.x), Math.floor(q.z)) + 1.03;
          if (q.y < gy) { q.y = gy; q.vy = 0; q.sw = 0; q.rx = Math.PI / 2; q.sp = 0; } // 땅에 내려앉아요
          tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(q.rx + (q.vy ? q.ph : 0), q.ry + q.ph * 0.6, 0); tmp.scale.setScalar(Math.min(1, q.t / 0.8) * (o.cityView ? 2.2 : 1));
        } else { tmp.scale.setScalar(0); tmp.position.set(0, -60, 0); }
        tmp.updateMatrix(); conf.setMatrixAt(i, tmp.matrix);
      }
      conf.instanceMatrix.needsUpdate = true; conf.visible = cfOn > 0;
      conf.material.color.setScalar(Math.min(1, o.L + 0.25));
    }
  };
})(window.G);
