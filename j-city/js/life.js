// J-City — 살아 있는 세상: 낮엔 나비·새 떼, 물 위 반짝 윤슬, 길가 가로등(밤에 불 켜짐), 몬스터 눈 빛남
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요. 그리기 호출: 나비 1 · 새 1 · 윤슬 1 · 가로등 1 · 가로등 불빛 1 · 눈빛 1
window.G = window.G || {};
(function (G) {
  const L = G.Life = {};
  const uTime = { value: 0 }, tmp = new THREE.Object3D(), col = new THREE.Color();
  let bfly, bird, glint, gGeo, gPos, gCol, lamp, lampU, halo, hGeo, hPos, eyes, eGeo, ePos, eCol;
  const NB = 18, NBIRD = 9, NG = 360, NL = 60, NE = 80;
  let flies = [], glints = [], lamps = [];

  function hash(x, z, k) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function canvasTex(n, draw, nearest) {
    const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; } return t;
  }
  // 날개 펄럭: 가운데(x=0)를 축으로 양쪽 날개가 위아래로 접혀요 (셰이더에서, 물체마다 박자가 달라요)
  function flap(mat, speed, amp, lift) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 1.3;
        float ang = sin(uTime * ${speed.toFixed(1)} + ph) * ${amp.toFixed(2)} + ${lift.toFixed(2)};
        float ax = abs(position.x);
        transformed.y += ax * sin(ang); transformed.x = sign(position.x) * ax * cos(ang);
        #endif`);
    };
    return mat;
  }
  // 상자 여러 개를 한 몸으로 (면마다 밝기를 달리해 입체감)
  function boxes(list) {
    const P = [], C = [], GL = [];
    const SH = [0.8, 0.7, 1, 0.5, 0.9, 0.75];
    for (const [w, h, d, x, y, z, c, glow] of list) {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
      const p = g.attributes.position.array; col.setHex(c);
      for (let i = 0; i < p.length / 3; i++) { P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); const s = glow ? 1 : SH[Math.floor(i / 6)]; C.push(col.r * s, col.g * s, col.b * s); GL.push(glow || 0); }
      g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(GL, 1));
    return g;
  }
  const soft = () => canvasTex(32, x => {
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  });

  L.init = function (scene) {
    // ---------- 나비: 알록달록 날개 두 장 (판 하나를 가운데서 접어요) ----------
    const bT = canvasTex(32, x => {
      x.fillStyle = '#ffffff';
      x.beginPath(); x.ellipse(9, 11, 8, 9, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(23, 11, 8, 9, 0.3, 0, 7); x.fill();
      x.beginPath(); x.ellipse(10, 24, 6, 6, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(22, 24, 6, 6, -0.3, 0, 7); x.fill();
      x.fillStyle = 'rgba(40,30,40,0.85)';
      for (const [cx, cy, r] of [[8, 9, 2.5], [24, 9, 2.5], [11, 25, 1.8], [21, 25, 1.8]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
      x.fillStyle = '#ffe9a8'; for (const [cx, cy] of [[5, 14], [27, 14]]) { x.beginPath(); x.arc(cx, cy, 1.6, 0, 7); x.fill(); }
      x.fillStyle = '#2b2230'; x.fillRect(15, 5, 2, 23);
    });
    const bg = new THREE.PlaneGeometry(0.75, 0.75); bg.rotateX(-Math.PI / 2);
    bfly = new THREE.InstancedMesh(bg, flap(new THREE.MeshBasicMaterial({ map: bT, alphaTest: 0.5, side: THREE.DoubleSide }), 16, 0.9, 0.6), NB);
    const BC = [0xff7eb6, 0xffd23f, 0x7ad0ff, 0xb68cff, 0xff9a4d, 0xffffff, 0x8be36a];
    for (let i = 0; i < NB; i++) bfly.setColorAt(i, col.setHex(BC[i % BC.length]));
    bfly.count = 0; bfly.frustumCulled = false; scene.add(bfly);
    flies = Array.from({ length: NB }, (_, i) => ({ x: 0, y: -999, z: 0, tx: 0, ty: 0, tz: 0, t: 0, yaw: 0, i }));

    // ---------- 새 떼: V 자로 하늘을 빙 돌며 날아요 ----------
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute([
      0, 0, -0.35, -1.1, 0, 0.15, 0, 0, 0.25, // 왼 날개
      0, 0, -0.35, 0, 0, 0.25, 1.1, 0, 0.15, // 오른 날개
      0, 0.05, -0.6, -0.12, 0.05, 0.1, 0.12, 0.05, 0.1 // 몸통
    ], 3));
    bird = new THREE.InstancedMesh(wg, flap(new THREE.MeshBasicMaterial({ color: 0x2c2f3a, side: THREE.DoubleSide }), 7, 0.7, 0.15), NBIRD);
    bird.count = 0; bird.frustumCulled = false; scene.add(bird);

    // ---------- 물 위 윤슬: 반짝이는 별 점 ----------
    gGeo = new THREE.BufferGeometry(); gPos = new Float32Array(NG * 3); gCol = new Float32Array(NG * 3);
    gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
    const sT = canvasTex(32, x => {
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 9); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32);
      x.fillStyle = 'rgba(255,255,255,0.95)'; x.fillRect(15, 1, 2, 30); x.fillRect(1, 15, 30, 2); x.fillRect(14, 8, 4, 16); x.fillRect(8, 14, 16, 4);
    });
    glint = new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.5, map: sT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glint.frustumCulled = false; glint.renderOrder = 3; scene.add(glint);

    // ---------- 가로등: 길(ROAD) 옆 풀밭에 서요, 밤엔 등불이 노랗게 ----------
    const D = 0x353a46, M = 0x4b5262;
    const lg = boxes([
      [0.34, 0.22, 0.34, 0, 0.11, 0, M], [0.13, 2.5, 0.13, 0, 1.45, 0, D], [0.22, 0.12, 0.22, 0, 2.66, 0, M],
      [0.4, 0.44, 0.4, 0, 2.94, 0, 0xffd97a, 1], [0.5, 0.08, 0.5, 0, 3.2, 0, D], [0.26, 0.12, 0.26, 0, 3.3, 0, D], [0.08, 0.1, 0.08, 0, 3.41, 0, 0xf2c230]
    ]);
    lampU = { value: 0 };
    const lm = new THREE.MeshBasicMaterial({ vertexColors: true });
    lm.onBeforeCompile = sh => {
      sh.uniforms.uGlow = lampU;
      sh.vertexShader = 'attribute float glow; varying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      sh.fragmentShader = 'uniform float uGlow; varying float vGlow;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.25, 0.95, 0.5), vGlow * uGlow);
        #include <fog_fragment>`);
    };
    lamp = new THREE.InstancedMesh(lg, lm, NL); lamp.count = 0; lamp.frustumCulled = false; scene.add(lamp);
    hGeo = new THREE.BufferGeometry(); hPos = new Float32Array(NL * 3);
    hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3)); hGeo.setDrawRange(0, 0);
    halo = new THREE.Points(hGeo, new THREE.PointsMaterial({ size: 2.6, map: soft(), color: 0xffc860, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.frustumCulled = false; halo.visible = false; halo.renderOrder = 7; scene.add(halo);

    // ---------- 몬스터 눈빛: 박쥐는 노랗게, 골렘은 주황빛으로 반짝 ----------
    eGeo = new THREE.BufferGeometry(); ePos = new Float32Array(NE * 3); eCol = new Float32Array(NE * 3);
    eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3)); eGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3)); eGeo.setDrawRange(0, 0);
    eyes = new THREE.Points(eGeo, new THREE.PointsMaterial({ size: 0.55, map: soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    eyes.frustumCulled = false; eyes.renderOrder = 8; scene.add(eyes);
  };

  // ---------- 물·길 둘레 찾기 (가까운 곳만, 움직이면 다시) ----------
  let lastX = -999, lastZ = -999, reT = 0;
  function scan(cx, cz, wide) {
    const W = G.W, B = W.B, R = wide ? 34 : 24;
    glints.length = 0; lamps.length = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) continue;
      const h = hash(x, z, 21);
      // 윤슬: 하늘이 보이는 물 위
      if (h < 0.34 && glints.length < NG && W.get(x, W.SEA, z) === B.WATER && W.get(x, W.SEA + 1, z) === B.AIR) {
        glints.push({ x: x + hash(x, z, 4), y: W.SEA + 0.92, z: z + hash(x, z, 6), ph: hash(x, z, 8) * 40, sp: 1.5 + hash(x, z, 10) * 2.5 });
        continue;
      }
      // 가로등: 길 바로 옆 풀밭, 띄엄띄엄
      if (lamps.length < NL && (x * 5 + z * 3) % 7 === 0 && hash(x, z, 23) < 0.5) {
        const y = W.topSolid(x, z), t = W.get(x, y, z);
        if (t !== B.GRASS && t !== B.DIRT && t !== B.SAND) continue;
        if (W.get(x, y + 1, z) || W.get(x, y + 2, z) || W.get(x, y + 3, z)) continue;
        let road = false;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ny = W.topSolid(x + dx, z + dz); if ((ny === y || ny === y + 1) && W.get(x + dx, ny, z + dz) === B.ROAD) { road = true; break; } }
        if (road) lamps.push({ x: x + 0.5, y: y + 1, z: z + 0.5, r: hash(x, z, 25) * 3.14 });
      }
    }
    for (let i = 0; i < lamps.length; i++) {
      const p = lamps[i];
      tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(0, p.r, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); lamp.setMatrixAt(i, tmp.matrix);
      hPos[i * 3] = p.x; hPos[i * 3 + 1] = p.y + 2.94; hPos[i * 3 + 2] = p.z;
    }
    lamp.count = lamps.length; lamp.instanceMatrix.needsUpdate = true;
    hGeo.attributes.position.needsUpdate = true; hGeo.setDrawRange(0, lamps.length);
  }

  // 눈 자리 (몬스터 몸 기준)
  const EYES = { bat: [[-0.1, 0.05, 0.24], [0.1, 0.05, 0.24]], golem: [[-0.15, 2.1, 0.34], [0.15, 2.1, 0.34]] };
  const EC = { bat: [1, 0.85, 0.3], golem: [1, 0.5, 0.15] };
  const ev = new THREE.Vector3();

  L.update = function (dt, o) {
    const cam = o.cam, cp = cam.position, W = G.W;
    uTime.value = o.time;
    const day = Math.max(0, Math.min(1, (o.L - 0.7) / 0.25)) * (1 - (o.rain || 0));
    // 둘레 찾기: 걸을 땐 내 자리, 도시 보기에선 화면 가운데
    const cx = Math.floor(o.cityView ? cp.x : o.me.x), cz = Math.floor(o.cityView ? cp.z - (cp.y - 14) * 0.7 : o.me.z);
    reT -= dt;
    if (Math.abs(cx - lastX) > 4 || Math.abs(cz - lastZ) > 4 || reT <= 0) { lastX = cx; lastZ = cz; reT = 2.5; scan(cx, cz, o.cityView); }

    // 가로등: 밤이면 등불 켜져요
    lamp.material.color.setScalar(Math.min(1, o.L + 0.1));
    lampU.value = o.night;
    halo.visible = o.night > 0.05 && lamps.length > 0;
    if (halo.visible) { halo.material.opacity = o.night * (0.75 + 0.1 * Math.sin(o.time * 7)); halo.material.size = o.cityView ? 4 : 2.6; }

    // 윤슬: 낮 햇빛에 반짝반짝 (밤엔 달빛에 아주 살짝)
    const gl = Math.max(day, o.night * 0.25);
    glint.visible = gl > 0.02 && glints.length > 0;
    if (glint.visible) {
      for (let i = 0; i < glints.length; i++) {
        const p = glints[i], k = i * 3, s = Math.sin(o.time * p.sp + p.ph);
        const b = s > 0.2 ? Math.pow((s - 0.2) / 0.8, 1.5) * gl : 0;
        gPos[k] = p.x + Math.sin(o.time * 0.5 + p.ph) * 0.15; gPos[k + 1] = p.y; gPos[k + 2] = p.z;
        gCol[k] = b; gCol[k + 1] = b * 0.97; gCol[k + 2] = b * (o.night > 0.5 ? 1 : 0.85);
      }
      gGeo.setDrawRange(0, glints.length);
      gGeo.attributes.position.needsUpdate = true; gGeo.attributes.color.needsUpdate = true;
      glint.material.size = o.cityView ? 2 : 0.8;
    }

    // 나비: 낮에 걸어 다닐 때 내 둘레 꽃밭을 팔랑팔랑
    const showB = day > 0.3 && !o.cityView;
    bfly.visible = showB;
    if (showB) {
      const px = o.me.x, pz = o.me.z;
      for (const f of flies) {
        if (f.y < -900 || Math.abs(f.x - px) > 20 || Math.abs(f.z - pz) > 20) {
          f.x = px + (Math.random() - .5) * 22; f.z = pz + (Math.random() - .5) * 22;
          const gy = W.topSolid(f.x | 0, f.z | 0); f.gy = (gy > 28 ? W.SEA : gy) + 1; f.y = f.gy + 1; f.t = 0;
        }
        f.t -= dt;
        if (f.t <= 0) {
          f.tx = f.x + (Math.random() - .5) * 6; f.tz = f.z + (Math.random() - .5) * 6; f.t = 1.5 + Math.random() * 2.5;
          const gy = W.topSolid(f.tx | 0, f.tz | 0); f.gy = (gy > 28 ? W.SEA : gy) + 1; f.ty = f.gy + 0.6 + Math.random() * 1.6;
        }
        const dx = f.tx - f.x, dz = f.tz - f.z, k = Math.min(1, dt * 0.9);
        f.x += dx * k; f.z += dz * k; f.y += (f.ty - f.y) * k + Math.sin(o.time * 5 + f.i) * dt * 0.8;
        if (dx * dx + dz * dz > 0.01) { const want = Math.atan2(dx, dz), d = Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)); f.yaw += d * Math.min(1, dt * 4); }
        tmp.position.set(f.x, f.y, f.z); tmp.rotation.set(0, f.yaw, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); bfly.setMatrixAt(f.i, tmp.matrix);
      }
      bfly.count = NB; bfly.instanceMatrix.needsUpdate = true;
      bfly.material.color.setScalar(Math.min(1, o.L + 0.05));
    }

    // 새 떼: V 자 대형으로 큰 원을 그리며 (낮, 비 안 올 때)
    bird.visible = day > 0.4;
    if (bird.visible) {
      const a = o.time * 0.045, R = 58, h = Math.max(cp.y + 14, 40);
      const fx = (o.cityView ? cp.x : o.me.x) + Math.cos(a) * R, fz = (o.cityView ? cp.z : o.me.z) + Math.sin(a) * R;
      const yaw = Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI; // 원 둘레 방향으로 날아요
      const fw = [-Math.sin(yaw), -Math.cos(yaw)], rt = [Math.cos(yaw), -Math.sin(yaw)];
      for (let i = 0; i < NBIRD; i++) {
        const row = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? -1 : 1);
        const back = row * 2.2, lat = side * row * 2.0;
        tmp.position.set(fx - fw[0] * back + rt[0] * lat, h + Math.sin(o.time * 1.3 + i) * 0.5 - row * 0.3, fz - fw[1] * back + rt[1] * lat);
        tmp.rotation.set(0, yaw, 0); tmp.scale.setScalar(o.cityView ? 2 : 1.3); tmp.updateMatrix(); bird.setMatrixAt(i, tmp.matrix);
      }
      bird.count = NBIRD; bird.instanceMatrix.needsUpdate = true;
    }

    // 몬스터 눈빛
    let n = 0;
    if (G.Mon && o.kingdom) for (const m of G.Mon.list) {
      const E = EYES[m.t]; if (!E || n >= NE - 1) continue;
      const c = EC[m.t], pulse = 0.75 + 0.25 * Math.sin(o.time * 6 + m.ph);
      const g = m.g, ry = g.rotation.y, cs = Math.cos(ry), sn = Math.sin(ry), sc = g.scale.x;
      for (const e of E) {
        ev.set((e[0] * cs + e[2] * sn) * sc + g.position.x, e[1] * g.scale.y + g.position.y, (-e[0] * sn + e[2] * cs) * sc + g.position.z);
        ePos[n * 3] = ev.x; ePos[n * 3 + 1] = ev.y; ePos[n * 3 + 2] = ev.z;
        eCol[n * 3] = c[0] * pulse; eCol[n * 3 + 1] = c[1] * pulse; eCol[n * 3 + 2] = c[2] * pulse; n++;
      }
    }
    eyes.visible = n > 0;
    if (n) { eGeo.setDrawRange(0, n); eGeo.attributes.position.needsUpdate = true; eGeo.attributes.color.needsUpdate = true; eyes.material.size = o.cityView ? 1.4 : 0.55; }
  };
})(window.G);
