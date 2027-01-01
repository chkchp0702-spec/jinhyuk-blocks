// J-City — ⚡ 번개 줄기와 세상 번쩍 (왕국 번개 기술 · 천둥) — 그리기 호출 1
// 1/1: 멀리 겹겹 산·흔들리는 풀과 꽃·반딧불 장식은 없앴어요 (아이들이 놓은 것만 남기기 — 속도).
window.G = window.G || {};
(function (G) {
  const N = G.Nature = { flash: 0 };
  let boltMesh, boltGeo, boltPos;
  N.init = function (scene) {
    // ---------- 번개 줄기 (지그재그 빛 띠, 미리 만들어 둔 그릇을 다시 써요) ----------
    const MAXV = 8 * 22 * 6;
    boltGeo = new THREE.BufferGeometry(); boltPos = new Float32Array(MAXV * 3);
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPos, 3)); boltGeo.setDrawRange(0, 0);
    boltMesh = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: 0xd8ecff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
    boltMesh.frustumCulled = false; boltMesh.renderOrder = 8; scene.add(boltMesh);
  };

  // ---------- 번개 ----------
  const bolts = [];
  N.strike = function (targets) {
    bolts.length = 0;
    for (const t of targets.slice(0, 8)) {
      const pts = [], top = t[1] + 45;
      let x = t[0] + (Math.random() - .5) * 6, z = t[2] + (Math.random() - .5) * 6;
      for (let i = 0; i <= 14; i++) {
        const k = i / 14; pts.push([x, top + (t[1] - top) * k, z]);
        x += (Math.random() - .5) * 2.6 + (t[0] - x) * 0.18; z += (Math.random() - .5) * 2.6 + (t[2] - z) * 0.18;
      }
      pts[14] = [t[0], t[1], t[2]];
      const br = [], bi = 4 + (Math.random() * 5 | 0); let bx = pts[bi][0], bz = pts[bi][2];
      for (let i = 0; i < 6; i++) { br.push([bx, pts[bi][1] - i * 2.2, bz]); bx += (Math.random() - .5) * 2.4 + 0.8; bz += (Math.random() - .5) * 2.4; }
      bolts.push({ pts, br, t: 0.5 });
      if (G.FX) G.FX.pop(t[0], t[1] + 0.5, t[2], 0xbfe0ff, 16, 5);
    }
    N.flash = 1;
  };
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), vd = new THREE.Vector3(), vc = new THREE.Vector3();
  function ribbon(pts, w, k, cam) {
    for (let i = 0; i < pts.length - 1; i++) {
      va.fromArray(pts[i]); vb.fromArray(pts[i + 1]);
      vd.subVectors(vb, va); vc.subVectors(cam.position, va); vc.cross(vd).normalize().multiplyScalar(w * (1 - i / pts.length * 0.5));
      const q = [va.x - vc.x, va.y - vc.y, va.z - vc.z, va.x + vc.x, va.y + vc.y, va.z + vc.z, vb.x + vc.x, vb.y + vc.y, vb.z + vc.z, vb.x - vc.x, vb.y - vc.y, vb.z - vc.z];
      for (const j of [0, 1, 2, 0, 2, 3]) { if (k + 3 > boltPos.length) return k; boltPos[k++] = q[j * 3]; boltPos[k++] = q[j * 3 + 1]; boltPos[k++] = q[j * 3 + 2]; }
    }
    return k;
  }

  N.update = function (dt, o) {
    const cam = o.cam;
    // 번개 줄기
    if (bolts.length) {
      let k = 0;
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]; b.t -= dt;
        if (b.t <= 0) { bolts.splice(i, 1); continue; }
        if (Math.sin(b.t * 60) > -0.3) { k = ribbon(b.pts, 0.45, k, cam); k = ribbon(b.br, 0.22, k, cam); }
      }
      boltGeo.attributes.position.needsUpdate = true; boltGeo.setDrawRange(0, k / 3);
    } else boltGeo.setDrawRange(0, 0);
    N.flash = Math.max(0, N.flash - dt * 2.2);
  };
})(window.G);
