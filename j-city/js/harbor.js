// J-City — 바닷가 등대(밤에 빛줄기가 빙글빙글) · 이겼을 때·단계 오를 때 색종이 비
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 등대 1 · 빛줄기 1 · 등불 빛무리 1 · 색종이 1 (없거나 안 보일 땐 숨김)
window.G = window.G || {};
(function (G) {
  const H = G.Harbor = {};
  const NLH = 2, NCF = 260, tmp = new THREE.Object3D(), col = new THREE.Color();
  let reT = 0, tower, beam, halo, hGeo, hPos, conf, spots = [], scanned = '', cf = [], cfOn = 0;
  const glowU = { value: 0 };
  H._dbg = () => ({ spots: spots.slice(), conf: cfOn });

  function canvasTex(n, draw) {
    const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'));
    return new THREE.CanvasTexture(c);
  }
  // 여러 조각을 한 몸으로: 색 + 해 쪽 밝기 + 밤에 빛남(glow)
  function merge(list) {
    const P = [], C = [], GL = [], Ld = new THREE.Vector3(0.5, 0.75, 0.45).normalize(), n = new THREE.Vector3();
    for (const it of list) {
      const g = it.g.index ? it.g.toNonIndexed() : it.g; g.computeVertexNormals();
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      col.setHex(it.c);
      for (let i = 0; i < p.length / 3; i++) {
        P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
        n.set(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]);
        const s = it.glow ? 1 : 0.68 + 0.38 * Math.max(0, n.dot(Ld)) + (n.y < -0.5 ? -0.1 : 0);
        C.push(col.r * s, col.g * s, col.b * s); GL.push(it.glow || 0);
      }
      g.dispose(); if (it.g !== g) it.g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(GL, 1));
    return g;
  }
  const cyl = (rt, rb, h, y, seg) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 12); g.translate(0, y, 0); return g; };
  const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };

  H.init = function (scene) {
    // 세상이 새로 만들어지거나 저장을 불러오면 등대 자리를 다시 찾아요
    for (const k of ['generate', 'applyEdits', 'reset']) { const f = G.W[k]; if (f) G.W[k] = function () { const r = f.apply(this, arguments); scanned = ''; reT = 0.5; return r; }; }
    // ---------- 등대: 빨강·하양 줄무늬 탑 + 난간 + 유리 등불방 + 빨간 지붕 ----------
    const L = [];
    const R0 = 1.45, R1 = 0.95, TH = 9;
    for (let i = 0; i < 6; i++) { // 줄무늬 6칸 (아래가 넓고 위가 좁게)
      const y0 = i * TH / 6, y1 = (i + 1) * TH / 6, r0 = R0 + (R1 - R0) * (y0 / TH), r1 = R0 + (R1 - R0) * (y1 / TH);
      L.push({ g: cyl(r1, r0, y1 - y0, (y0 + y1) / 2, 14), c: i % 2 ? 0xfdfbf5 : 0xe0362f });
    }
    L.push({ g: cyl(1.65, 1.75, 0.5, 0.25, 14), c: 0x8d8478 }); // 돌 받침
    L.push({ g: box(0.62, 1.1, 0.2, 0, 1.05, R0 - 0.02), c: 0x5a3a22 }, { g: box(0.7, 0.12, 0.22, 0, 1.64, R0 - 0.01), c: 0x3a3a3a }); // 문
    for (const y of [3.6, 6.4]) L.push({ g: box(0.36, 0.5, 0.14, 0, y, R0 + (R1 - R0) * (y / TH) - 0.02), c: 0x26303d }); // 작은 창
    L.push({ g: box(0.24, 0.36, 0.1, 0, 3.6, R0 + (R1 - R0) * (3.6 / TH) + 0.02), c: 0xffd27a, glow: 1 }, { g: box(0.24, 0.36, 0.1, 0, 6.4, R0 + (R1 - R0) * (6.4 / TH) + 0.02), c: 0xffd27a, glow: 1 });
    L.push({ g: cyl(1.45, 1.45, 0.22, TH + 0.11, 14), c: 0x2d2d33 }); // 난간 바닥
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; L.push({ g: box(0.07, 0.5, 0.07, Math.cos(a) * 1.35, TH + 0.45, Math.sin(a) * 1.35), c: 0x2d2d33 }); }
    L.push({ g: cyl(1.38, 1.38, 0.07, TH + 0.72, 14), c: 0x2d2d33 });
    L.push({ g: cyl(0.78, 0.78, 1.2, TH + 0.82, 10), c: 0xfff1a8, glow: 1 }); // 유리 등불방
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; L.push({ g: box(0.08, 1.2, 0.08, Math.cos(a) * 0.8, TH + 0.82, Math.sin(a) * 0.8), c: 0x2d2d33 }); }
    L.push({ g: cyl(0.25, 0.25, 0.7, TH + 0.82, 8), c: 0xffffff, glow: 1 });
    L.push({ g: cyl(0.08, 1.05, 0.95, TH + 1.9, 12), c: 0xd12d27 }, { g: new THREE.SphereGeometry(0.16, 8, 6).translate(0, TH + 2.45, 0), c: 0xffd23f }); // 지붕·꼭지
    const tm = new THREE.MeshBasicMaterial({ vertexColors: true });
    tm.onBeforeCompile = sh => {
      sh.uniforms.uGlow = glowU;
      sh.vertexShader = 'attribute float glow; varying float vGlow;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vGlow = glow;');
      sh.fragmentShader = 'uniform float uGlow; varying float vGlow;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.35, 1.1, 0.6), vGlow * uGlow);
        #include <fog_fragment>`);
    };
    tower = new THREE.InstancedMesh(merge(L), tm, NLH);
    tower.count = 0; tower.frustumCulled = false; tower.visible = false; scene.add(tower);

    // ---------- 빛줄기: 등불에서 양쪽으로 뻗는 빛 원뿔 두 개 (밤에 빙글빙글) ----------
    const bt = canvasTex(64, x => {
      const g = x.createLinearGradient(0, 0, 0, 64); // 원뿔 v: 0 넓은 끝 → 1 꼭짓점(등불)
      g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(0.55, 'rgba(255,240,180,0.25)'); g.addColorStop(1, 'rgba(255,250,220,0.95)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    });
    const bl = 34, c1 = new THREE.ConeGeometry(3.2, bl, 14, 1, true); c1.translate(0, -bl / 2, 0); c1.rotateZ(Math.PI / 2); // 꼭짓점이 0, +x 로 뻗음
    const c2 = c1.clone(); c2.rotateY(Math.PI);
    const bg = new THREE.BufferGeometry(), a1 = c1.toNonIndexed(), a2 = c2.toNonIndexed();
    const cat = (k, n) => { const A = a1.attributes[k].array, B = a2.attributes[k].array, o = new Float32Array(A.length + B.length); o.set(A); o.set(B, A.length); bg.setAttribute(k, new THREE.BufferAttribute(o, n)); };
    cat('position', 3); cat('uv', 2);
    [c1, c2, a1, a2].forEach(g => g.dispose());
    beam = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), NLH);
    beam.count = 0; beam.frustumCulled = false; beam.visible = false; beam.renderOrder = 8; scene.add(beam);
    const soft = canvasTex(32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
    hGeo = new THREE.BufferGeometry(); hPos = new Float32Array(NLH * 3); hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
    halo = new THREE.Points(hGeo, new THREE.PointsMaterial({ size: 9, map: soft, color: 0xffe08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.frustumCulled = false; halo.visible = false; halo.renderOrder = 8; scene.add(halo);

    // ---------- 색종이: 알록달록 작은 종이가 팔랑팔랑 떨어져요 ----------
    const pg = new THREE.PlaneGeometry(0.26, 0.15);
    conf = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NCF);
    const CC = [0xff4d6d, 0xffc21a, 0x3fa9f5, 0x2ecc71, 0xb36bff, 0xff8a3d, 0xffffff, 0x35e0d6];
    for (let i = 0; i < NCF; i++) { conf.setColorAt(i, col.setHex(CC[i % CC.length])); cf.push({ t: 0 }); }
    conf.count = NCF; conf.frustumCulled = false; conf.visible = false; conf.renderOrder = 9; scene.add(conf);
  };

  // 등대 자리 찾기: 바다와 맞닿은 모래밭 끝 (물이 가장 많이 둘러싼 곳, 서로 멀리) — 세상이 같으면 늘 같은 자리
  function scan() {
    const W = G.W, B = W.B;
    spots = [];
    if (W.mode !== 'kingdom') return;
    const cand = [];
    for (let z = 6; z < W.SZ - 6; z += 2) for (let x = 6; x < W.SX - 6; x += 2) {
      const y = W.topSolid(x, z);
      if (y < W.SEA || y > W.SEA + 2 || W.get(x, y, z) !== B.SAND) continue;
      let wet = 0, ok = true;
      for (let dz = -4; dz <= 4 && ok; dz += 2) for (let dx = -4; dx <= 4; dx += 2) {
        const t = W.get(x + dx, W.SEA, z + dz), top = W.topSolid(x + dx, z + dz);
        if (t === B.WATER && top <= W.SEA) wet++;
        if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && top > y) { ok = false; break; }
      }
      if (!ok || wet < 9 || wet > 17) continue;
      for (let dz = -1; dz <= 1 && ok; dz++) for (let dx = -1; dx <= 1; dx++) if (W.topSolid(x + dx, z + dz) !== y || W.get(x + dx, y, z + dz) !== B.SAND) { ok = false; break; } // 발밑 3×3 이 모두 모래
      if (!ok) continue;
      let free = true; // 둘레 5×5 위쪽 13칸이 비었는지 (나무·집과 안 겹치게)
      for (let dz = -2; dz <= 2 && free; dz++) for (let dx = -2; dx <= 2; dx++) for (let yy = y + 1; yy <= y + 13; yy++) if (W.get(x + dx, yy, z + dz)) { free = false; break; }
      if (free) cand.push({ x, z, y, s: wet + ((x * 7 + z * 13) % 5) * 0.1 });
    }
    cand.sort((a, b) => b.s - a.s);
    for (const c of cand) {
      if (spots.every(s => Math.hypot(s.x - c.x, s.z - c.z) > 140)) spots.push(c);
      if (spots.length >= NLH) break;
    }
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      tmp.position.set(s.x + 0.5, s.y + 1, s.z + 0.5); tmp.rotation.set(0, (s.x * 3 + s.z) % 6, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); tower.setMatrixAt(i, tmp.matrix);
      hPos[i * 3] = s.x + 0.5; hPos[i * 3 + 1] = s.y + 1 + 9.85; hPos[i * 3 + 2] = s.z + 0.5;
    }
    tower.count = spots.length; tower.instanceMatrix.needsUpdate = true; hGeo.attributes.position.needsUpdate = true; hGeo.setDrawRange(0, spots.length);
  }
  H.refresh = () => { scanned = ''; };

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
    const key = W.mode + ':' + (G.City && G.City.blds ? G.City.blds.length : 0);
    reT -= dt; // 세상이 새로 만들어질 수 있어서, 등대 자리가 없으면 가끔 다시 찾아요
    if (W.mode === 'kingdom' && tower && ((key !== scanned && reT <= 0) || (!spots.length && reT <= -30))) { scanned = key; reT = 0; scan(); }
    if (W.mode !== 'kingdom' && scanned) { scanned = ''; spots = []; tower.count = 0; }
    // 🗼 등대
    const has = spots.length > 0 && W.mode === 'kingdom';
    tower.visible = has;
    if (has) {
      tower.material.color.setScalar(Math.min(1, o.L + 0.12));
      glowU.value = Math.max(0.12, o.night);
      const on = o.night > 0.05;
      beam.visible = halo.visible = on;
      if (on) {
        for (let i = 0; i < spots.length; i++) {
          tmp.position.set(hPos[i * 3], hPos[i * 3 + 1], hPos[i * 3 + 2]);
          tmp.rotation.set(0, o.time * 0.9 + i * 1.3, -0.06); tmp.scale.setScalar(1); tmp.updateMatrix(); beam.setMatrixAt(i, tmp.matrix);
        }
        beam.count = spots.length; beam.instanceMatrix.needsUpdate = true;
        beam.material.opacity = Math.min(1, o.night * 1.2) * 0.75;
        halo.material.opacity = o.night * (0.85 + 0.15 * Math.sin(o.time * 3)); halo.material.size = o.cityView ? 14 : 9;
      }
    } else { beam.visible = halo.visible = false; }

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
