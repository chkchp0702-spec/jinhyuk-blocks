// J-City — 하늘과 바다 나들이: 돛단배·갈매기 떼 · 열기구 · 연날리기 · 집 문 앞 등불(밤) · 몬스터 나타날 때 보랏빛 소용돌이
// 모두 블록이 아닌 장식이라 저장·함께하기와 상관없어요(내 화면에서만).
// 그리기 호출: 배 1 · 갈매기 1 · 열기구 1 · 연 1 · 연줄 1 · 등불 1 · 등불 빛무리 1 · 문 앞 불빛 1 · 소용돌이 1 · 소용돌이 알갱이 1 (없거나 안 보일 땐 숨김)
window.G = window.G || {};
(function (G) {
  const V = G.Voyage = {};
  const uTime = { value: 0 }, tmp = new THREE.Object3D(), col = new THREE.Color();
  const NBOAT = 4, NGULL = 10, NBAL = 3, NKITE = 3, NLAN = 40, NPORT = 8, NPP = 220;
  let boat, gull, bal, kite, kLine, kPos, lan, lanU, lHalo, lhGeo, lhPos, pool, port, pGeo, pPos, pCol;
  let boats = [], gulls = [], bals = [], kites = [], lans = [], ports = [], parts = [];
  V._dbg = () => ({ water: water.length, boats: boats.filter(b => b.on).length, b0: boats[0] && [boats[0].x, boats[0].z, boats[0].yaw], bal0: bals[0] && [bals[0].x, bals[0].y, bals[0].z], lans: lans.length, ports: ports.filter(p => p.t > 0).length, kites: kites.filter(k => k.on).length });

  function hash(x, z, k) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function canvasTex(n, draw) {
    const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'));
    return new THREE.CanvasTexture(c);
  }
  const soft = () => canvasTex(32, x => {
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  });
  // 여러 조각(상자·임의 모양)을 한 몸으로: 색·면 밝기·빛남(glow)·물들이기(tint) 붙여서
  const SH = [0.8, 0.7, 1, 0.5, 0.9, 0.75];
  function merge(list) {
    const P = [], C = [], GL = [], TN = [], WV = [];
    for (const it of list) {
      let g, shade = true;
      if (it.geo) { g = it.geo.index ? it.geo.toNonIndexed() : it.geo; shade = false; }
      else { const [w, h, d, x, y, z] = it.b; g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); if (it.rz) g.rotateZ(it.rz); if (it.rx) g.rotateX(it.rx); g.translate(x, y, z); }
      const p = g.attributes.position.array, vc = g.attributes.color && g.attributes.color.array;
      col.setHex(it.c || 0xffffff);
      for (let i = 0; i < p.length / 3; i++) {
        P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
        const s = it.glow ? 1 : shade ? SH[Math.floor(i / 6) % 6] : 1;
        if (vc) C.push(vc[i * 3] * s, vc[i * 3 + 1] * s, vc[i * 3 + 2] * s); else C.push(col.r * s, col.g * s, col.b * s);
        GL.push(it.glow || 0); TN.push(it.tint || 0); WV.push(it.wave || 0);
      }
      g.dispose(); if (it.geo && it.geo !== g) it.geo.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(GL, 1));
    g.setAttribute('tint', new THREE.Float32BufferAttribute(TN, 1));
    g.setAttribute('wave', new THREE.Float32BufferAttribute(WV, 1));
    return g;
  }
  // 물체마다 색: tint=1 인 곳(돛·풍선 줄무늬·연)만 그 물체 색으로 물들어요. glow=1 은 밤에 빛나요
  function mat(extraVS, glowU, side) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: side || THREE.FrontSide });
    m.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime; sh.uniforms.uGlow = glowU || { value: 0 };
      sh.vertexShader = 'uniform float uTime; attribute float glow; attribute float tint; attribute float wave; varying float vGlow;\n' + sh.vertexShader
        .replace('#include <color_vertex>', `vColor = color;
          #ifdef USE_INSTANCING_COLOR
          vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, tint);
          #endif
          vGlow = glow;`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (extraVS || ''));
      sh.fragmentShader = 'uniform float uGlow; varying float vGlow;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.3, 0.95, 0.5), vGlow * uGlow);
        #include <fog_fragment>`);
    };
    return m;
  }

  V.init = function (scene) {
    // ---------- 돛단배: 나무 배 + 줄무늬 돛 + 작은 깃발 ----------
    const sailG = new THREE.BufferGeometry(); // 세모 돛 (두 장 겹쳐 양면)
    const sv = [0, 0.55, 0.15, 0, 3.1, 0.15, 0, 0.55, -1.35], sc = [];
    for (let i = 0; i < 3; i++) sc.push(1, 1, 1);
    sailG.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3)); sailG.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
    const sail2 = new THREE.BufferGeometry(); // 앞 작은 돛
    sail2.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.6, 0.35, 0, 2.6, 0.2, 0, 0.6, 1.35], 3)); sail2.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3));
    const H = 0x8a5a33, HD = 0x5e3a1f, HL = 0xf2e6c9;
    boat = new THREE.InstancedMesh(merge([
      { b: [1.1, 0.45, 2.6, 0, 0.12, 0], c: H }, { b: [0.8, 0.3, 0.5, 0, 0.05, 1.45], c: H }, { b: [0.8, 0.3, 0.5, 0, 0.05, -1.45], c: H },
      { b: [1.16, 0.1, 2.66, 0, 0.36, 0], c: HL }, { b: [0.9, 0.06, 2.3, 0, 0.32, 0], c: HD },
      { b: [1.14, 0.12, 2.64, 0, -0.02, 0], c: 0xd8443a, tint: 1 },
      { b: [0.1, 3.2, 0.1, 0, 1.75, 0.15], c: HD }, { b: [0.08, 0.08, 1.5, 0, 0.62, -0.6], c: HD },
      { b: [0.04, 0.32, 0.5, 0, 3.25, 0.38], c: 0xffd23f },
      { geo: sailG, c: 0xffffff, tint: 1 }, { geo: sail2, c: 0xffffff },
      // 선장님: 줄무늬 셔츠·선장 모자, 한 손으로 키를 잡고 한 손은 흔들흔들
      { b: [0.3, 0.12, 0.26, 0.3, 0.42, -1.0], c: 0x2b3a67 }, { b: [0.26, 0.3, 0.2, 0.3, 0.62, -1.0], c: 0xffffff }, { b: [0.27, 0.06, 0.21, 0.3, 0.56, -1.0], c: 0x2f6fd6 }, { b: [0.27, 0.06, 0.21, 0.3, 0.68, -1.0], c: 0x2f6fd6 },
      { b: [0.22, 0.22, 0.22, 0.3, 0.89, -1.0], c: 0xf6c9a0 }, { b: [0.04, 0.04, 0.02, 0.25, 0.91, -0.885], c: 0x222222 }, { b: [0.04, 0.04, 0.02, 0.35, 0.91, -0.885], c: 0x222222 }, { b: [0.08, 0.03, 0.02, 0.3, 0.83, -0.885], c: 0xd9534f },
      { b: [0.26, 0.08, 0.26, 0.3, 1.03, -1.0], c: 0xffffff }, { b: [0.27, 0.04, 0.27, 0.3, 0.99, -1.0], c: 0x1d2a4a }, { b: [0.26, 0.03, 0.08, 0.3, 0.99, -0.85], c: 0x1d2a4a }, { b: [0.06, 0.05, 0.02, 0.3, 1.03, -0.865], c: 0xffd23f },
      { b: [0.07, 0.3, 0.07, 0.47, 0.88, -1.0], c: 0xffffff, wave: 1 }, { b: [0.08, 0.08, 0.08, 0.47, 1.06, -1.0], c: 0xf6c9a0, wave: 1 },
      { b: [0.07, 0.07, 0.24, 0.14, 0.6, -1.08], c: 0xffffff }, { b: [0.05, 0.05, 0.4, 0.1, 0.48, -1.25], c: HD }
    ]), mat(`
      #ifdef USE_INSTANCING
      if (wave > 0.5) { float h = position.y - 0.74; transformed.x += sin(uTime * 7.0 + instanceMatrix[3].x) * h * 0.9; transformed.y -= abs(sin(uTime * 7.0 + instanceMatrix[3].x)) * h * 0.25; }
      #endif`), NBOAT);
    boat.material.side = THREE.DoubleSide;
    const SAIL = [0xffffff, 0xffd6e4, 0xd6ecff, 0xfff1b8];
    for (let i = 0; i < NBOAT; i++) boat.setColorAt(i, col.setHex(SAIL[i]));
    boat.count = 0; boat.frustumCulled = false; scene.add(boat);
    for (let i = 0; i < NBOAT; i++) boats.push({ on: false, x: 0, z: 0, tx: 0, tz: 0, yaw: 0, ph: i * 1.7 });

    // ---------- 갈매기: 흰 몸 + 끝이 까만 M 자 날개 ----------
    const gg = new THREE.BufferGeometry();
    const gp = [
      0, 0, -0.3, -0.55, 0.12, 0.05, 0, 0, 0.25, -0.55, 0.12, 0.05, -1.15, -0.05, 0.15, -0.55, 0.12, 0.2, // 왼 날개 (안·밖)
      0, 0, -0.3, 0, 0, 0.25, 0.55, 0.12, 0.05, 0.55, 0.12, 0.05, 0.55, 0.12, 0.2, 1.15, -0.05, 0.15, // 오른 날개
      0, 0.04, -0.55, -0.1, 0.04, 0.2, 0.1, 0.04, 0.2, 0, 0.06, 0.45, -0.12, 0.04, 0.2, 0.12, 0.04, 0.2 // 몸·꼬리
    ];
    const gc = [];
    const WH = [0.97, 0.98, 1], GR = [0.72, 0.76, 0.82], BK = [0.15, 0.15, 0.18];
    for (const c of [WH, WH, WH, GR, BK, GR, WH, WH, WH, GR, GR, BK, WH, WH, WH, WH, WH, WH]) gc.push(...c);
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
    const gm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    gm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * 0.7;
        float fl = sin(uTime * 5.0 + ph); fl = fl * step(0.0, sin(uTime * 0.7 + ph)) * 0.8 + 0.1; // 퍼덕퍼덕 하다가 쭉 미끄러지기
        float ax = abs(position.x);
        transformed.y += ax * fl * 0.7; transformed.x = sign(position.x) * ax * (1.0 - abs(fl) * 0.12);
        #endif`);
    };
    gull = new THREE.InstancedMesh(gg, gm, NGULL);
    gull.count = 0; gull.frustumCulled = false; scene.add(gull);
    for (let i = 0; i < NGULL; i++) gulls.push({ r: 4 + Math.random() * 6, a: Math.random() * 6.28, sp: (0.35 + Math.random() * 0.3) * (i % 3 ? 1 : -1), h: 7 + Math.random() * 6, i });

    // ---------- 열기구: 줄무늬 풍선 + 바구니 + 불꽃 ----------
    const sg = new THREE.SphereGeometry(1.8, 14, 10).toNonIndexed();
    const sp = sg.attributes.position.array, scol = [];
    for (let i = 0; i < sp.length; i += 9) {
      const cx = (sp[i] + sp[i + 3] + sp[i + 6]) / 3, cy = (sp[i + 1] + sp[i + 4] + sp[i + 7]) / 3, cz = (sp[i + 2] + sp[i + 5] + sp[i + 8]) / 3;
      const seg = Math.floor((Math.atan2(cz, cx) + Math.PI) / (Math.PI * 2) * 14) % 14;
      const band = cy > 1.45 ? 2 : seg % 2; // 꼭대기 흰 모자
      const c = band === 2 ? [1, 1, 1] : band ? [1, 1, 1] : [0.55, 0.55, 0.55];
      for (let k = 0; k < 3; k++) scol.push(c[0], c[1], c[2]);
    }
    for (let i = 0; i < sp.length; i += 3) { const y = sp[i + 1]; if (y < 0) { const s = 1 + y / 1.8 * 0.55; sp[i] *= s; sp[i + 2] *= s; } sp[i + 1] *= 1.15; }
    sg.setAttribute('color', new THREE.Float32BufferAttribute(scol, 3));
    sg.translate(0, 2.4, 0);
    const bl = [{ geo: sg, c: 0xffffff, tint: 1 }, { b: [0.7, 0.55, 0.7, 0, -0.3, 0], c: 0x9a6a3a }, { b: [0.76, 0.1, 0.76, 0, -0.02, 0], c: 0x6e4826 },
      { b: [0.14, 0.22, 0.14, 0, 0.55, 0], c: 0xffb43a, glow: 1 }, { b: [0.08, 0.14, 0.08, 0, 0.72, 0], c: 0xfff2a0, glow: 1 },
      // 바구니 속 친구: 빼꼼 얼굴 내밀고 손을 흔들어요 (모자 색은 풍선 색)
      { b: [0.24, 0.2, 0.18, 0.17, 0.08, 0.14], c: 0x55c27a }, { b: [0.22, 0.22, 0.22, 0.17, 0.29, 0.14], c: 0xf6c9a0 },
      { b: [0.04, 0.04, 0.02, 0.12, 0.31, 0.255], c: 0x222222 }, { b: [0.04, 0.04, 0.02, 0.22, 0.31, 0.255], c: 0x222222 }, { b: [0.05, 0.03, 0.02, 0.09, 0.25, 0.255], c: 0xff9aa8 }, { b: [0.05, 0.03, 0.02, 0.25, 0.25, 0.255], c: 0xff9aa8 },
      { b: [0.25, 0.07, 0.25, 0.17, 0.42, 0.14], c: 0xffffff, tint: 1 }, { b: [0.14, 0.08, 0.14, 0.17, 0.48, 0.14], c: 0xffffff, tint: 1 }, { b: [0.06, 0.06, 0.06, 0.17, 0.55, 0.14], c: 0xffffff },
      { b: [0.07, 0.28, 0.07, 0.33, 0.3, 0.14], c: 0x55c27a, wave: 1 }, { b: [0.08, 0.08, 0.08, 0.33, 0.47, 0.14], c: 0xf6c9a0, wave: 1 }];
    for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) bl.push({ b: [0.03, 0.95, 0.03, x * 1.25, 0.4, z * 1.25], c: 0x4a3220 });
    const balGlow = { value: 0.6 };
    bal = new THREE.InstancedMesh(merge(bl), mat(`
      #ifdef USE_INSTANCING
      if (wave > 0.5) { float h = position.y - 0.16; transformed.x += sin(uTime * 6.0 + instanceMatrix[3].z) * h * 0.9; }
      #endif`, balGlow), NBAL);
    const BAL = [0xff4f6d, 0x3fa9f5, 0xffc21a];
    for (let i = 0; i < NBAL; i++) bal.setColorAt(i, col.setHex(BAL[i]));
    bal.count = 0; bal.frustumCulled = false; scene.add(bal);
    for (let i = 0; i < NBAL; i++) bals.push({ on: false, x: 0, y: 0, z: 0, d: i });

    // ---------- 연: 마름모 연 + 꼬리 리본 (꼬리는 바람에 살랑) ----------
    const kg = new THREE.BufferGeometry(), kp = [], kc = [], kt = [];
    const tri = (a, b, c, cl, tn) => { kp.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { kc.push(...cl); kt.push(tn); } };
    const T = [0, 0.95, 0], Bm = [0, -1.25, 0], Lf = [-0.75, 0.15, 0], Rt = [0.75, 0.15, 0], M0 = [0, 0.15, 0];
    tri(T, Lf, M0, [1, 1, 1], 1); tri(T, M0, Rt, [1, 1, 0.75], 0); tri(M0, Lf, Bm, [1, 1, 0.75], 0); tri(M0, Bm, Rt, [1, 1, 1], 1);
    for (let i = 0; i < 6; i++) { // 꼬리 나비 리본
      const y = -1.35 - i * 0.42, s = 0.16;
      const c = i % 2 ? [1, 0.35, 0.45] : [0.35, 0.7, 1];
      tri([0, y, 0], [-s, y + s, 0], [-s, y - s, 0], c, 0); tri([0, y, 0], [s, y - s, 0], [s, y + s, 0], c, 0);
      tri([-0.02, y, 0], [0.02, y, 0], [0, y + 0.42, 0], [0.3, 0.3, 0.3], 0);
    }
    kg.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3)); kg.setAttribute('color', new THREE.Float32BufferAttribute(kc, 3));
    kg.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(kp.length / 3), 1)); kg.setAttribute('wave', new THREE.Float32BufferAttribute(new Float32Array(kp.length / 3), 1)); kg.setAttribute('tint', new THREE.Float32BufferAttribute(kt, 1));
    kite = new THREE.InstancedMesh(kg, mat(`
      #ifdef USE_INSTANCING
      float kph = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.4;
      float tl = max(0.0, -position.y - 1.25);
      transformed.x += sin(uTime * 4.0 + kph - tl * 1.8) * tl * 0.28;
      transformed.z += cos(uTime * 3.0 + kph - tl * 1.5) * tl * 0.12;
      #endif`, null, THREE.DoubleSide), NKITE);
    const KC = [0xff3b5c, 0x22b07d, 0x8a5cf6];
    for (let i = 0; i < NKITE; i++) kite.setColorAt(i, col.setHex(KC[i]));
    kite.count = 0; kite.frustumCulled = false; scene.add(kite);
    const lg = new THREE.BufferGeometry(); kPos = new Float32Array(NKITE * 2 * 3 * 4); // 연줄: 살짝 처진 줄 (3토막)
    lg.setAttribute('position', new THREE.BufferAttribute(kPos, 3));
    kLine = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xf5f5f5, transparent: true, opacity: 0.75 }));
    kLine.frustumCulled = false; kLine.visible = false; scene.add(kLine);
    for (let i = 0; i < NKITE; i++) kites.push({ on: false, ax: 0, ay: 0, az: 0, i });

    // ---------- 집 문 앞 등불: 문 위 쇠 팔에 매달린 등 (밤에 노랗게) ----------
    const D = 0x2f2a28;
    lanU = { value: 0 };
    lan = new THREE.InstancedMesh(merge([
      { b: [0.08, 0.08, 0.5, 0, 0.5, 0.22], c: D }, { b: [0.05, 0.2, 0.05, 0, 0.36, 0], c: D },
      { b: [0.3, 0.06, 0.3, 0, 0.24, 0], c: D }, { b: [0.18, 0.08, 0.18, 0, 0.3, 0], c: D },
      { b: [0.24, 0.3, 0.24, 0, 0.06, 0], c: 0xffd27a, glow: 1 }, { b: [0.3, 0.05, 0.3, 0, -0.1, 0], c: D },
      { b: [0.05, 0.3, 0.05, -0.13, 0.06, -0.13], c: D }, { b: [0.05, 0.3, 0.05, 0.13, 0.06, -0.13], c: D },
      { b: [0.05, 0.3, 0.05, -0.13, 0.06, 0.13], c: D }, { b: [0.05, 0.3, 0.05, 0.13, 0.06, 0.13], c: D }
    ]), mat('', lanU), NLAN);
    lan.count = 0; lan.frustumCulled = false; scene.add(lan);
    lhGeo = new THREE.BufferGeometry(); lhPos = new Float32Array(NLAN * 3);
    lhGeo.setAttribute('position', new THREE.BufferAttribute(lhPos, 3)); lhGeo.setDrawRange(0, 0);
    lHalo = new THREE.Points(lhGeo, new THREE.PointsMaterial({ size: 2.2, map: soft(), color: 0xffb84d, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    lHalo.frustumCulled = false; lHalo.visible = false; lHalo.renderOrder = 7; scene.add(lHalo);
    const pg = new THREE.PlaneGeometry(3.2, 2.6); pg.rotateX(-Math.PI / 2);
    pool = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: soft(), color: 0xffa940, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NLAN);
    pool.count = 0; pool.frustumCulled = false; pool.visible = false; pool.renderOrder = 2; scene.add(pool);

    // ---------- 몬스터 소용돌이: 보랏빛 나선이 빙글빙글 + 알갱이가 솟아올라요 ----------
    const swT = canvasTex(128, x => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,220,255,0.95)'); g.addColorStop(0.25, 'rgba(190,90,255,0.6)'); g.addColorStop(0.75, 'rgba(90,30,200,0.35)'); g.addColorStop(1, 'rgba(40,0,90,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      x.lineCap = 'round';
      for (let arm = 0; arm < 4; arm++) {
        x.strokeStyle = arm % 2 ? 'rgba(255,170,255,0.9)' : 'rgba(170,120,255,0.9)';
        x.beginPath();
        for (let t = 0; t <= 1; t += 0.02) { const a = arm * Math.PI / 2 + t * 5.5, r = 6 + t * 54; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
        x.lineWidth = 6; x.stroke();
      }
    });
    const sw = new THREE.PlaneGeometry(1, 1); sw.rotateX(-Math.PI / 2);
    port = new THREE.InstancedMesh(sw, new THREE.MeshBasicMaterial({ map: swT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), NPORT);
    for (let i = 0; i < NPORT; i++) port.setColorAt(i, col.setScalar(0));
    port.count = NPORT; port.frustumCulled = false; port.visible = false; port.renderOrder = 6; scene.add(port);
    for (let i = 0; i < NPORT; i++) ports.push({ t: 0, x: 0, y: 0, z: 0, s: 1, a: 0 });
    pGeo = new THREE.BufferGeometry(); pPos = new Float32Array(NPP * 3); pCol = new Float32Array(NPP * 3);
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pp = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.45, map: soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pp.frustumCulled = false; pp.renderOrder = 7; pp.visible = false; scene.add(pp); V._pp = pp;
    for (let i = 0; i < NPP; i++) parts.push({ life: 0 });
  };

  // ---------- 물·집·풀밭 찾기 (가까운 곳만, 움직이면 다시) ----------
  let water = [], grass = [], lastX = -999, lastZ = -999, reT = 0, lastMode = '';
  const isOpen = (x, z) => { const W = G.W; return W.get(x, W.SEA, z) === W.B.WATER && W.get(x, W.SEA + 1, z) === W.B.AIR; };
  function scan(cx, cz) {
    const W = G.W, B = W.B;
    water = []; grass = [];
    if (W.mode === 'kingdom') {
      for (let z = cz - 64; z <= cz + 64; z += 3) for (let x = cx - 64; x <= cx + 64; x += 3) {
        if (x < 4 || z < 4 || x >= W.SX - 4 || z >= W.SZ - 4) continue;
        if (isOpen(x, z) && isOpen(x + 2, z) && isOpen(x - 2, z) && isOpen(x, z + 2) && isOpen(x, z - 2) && W.get(x, W.SEA - 1, z) === B.WATER) water.push([x + 0.5, z + 0.5]);
      }
    }
    if (W.mode !== 'war') for (let z = cz - 30; z <= cz + 30; z += 5) for (let x = cx - 30; x <= cx + 30; x += 5) {
      if (x < 2 || z < 2 || x >= W.SX - 2 || z >= W.SZ - 2) continue;
      const y = W.topSolid(x, z); if (W.get(x, y, z) === B.GRASS && !W.get(x, y + 1, z) && !W.get(x, y + 2, z)) grass.push([x + 0.5, y + 1, z + 0.5]);
    }
    // 집 문 앞 등불: 내 집·형제 집 (문은 늘 앞쪽 z 면 가운데)
    lans = [];
    if (W.mode !== 'war') {
      const list = [];
      if (G.City) for (const b of G.City.blds) list.push(b);
      if (G.Net && G.Net.allBlds) for (const b of G.Net.allBlds()) list.push(b);
      for (const b of list) {
        if (b.t !== 'house' || b.y == null || Math.abs(b.x - cx) > 60 || Math.abs(b.z - cz) > 60) continue;
        const X = b.x, Z = b.z, y = b.y;
        if (!(W.get(X + 2, y + 3, Z) > 0) || W.get(X + 2, y + 3, Z - 1) > 0) continue; // 문 위 벽이 있고 앞이 비었을 때
        const gy = W.topSolid(X + 2, Z - 1);
        lans.push({ x: X + 2.5, y: y + 3.42, z: Z - 0.3, gy: Math.abs(gy + 1 - (y + 1)) <= 1 ? gy + 1.03 : null, d: (X - cx) ** 2 + (Z - cz) ** 2 });
      }
      lans.sort((a, b) => a.d - b.d); lans.length = Math.min(lans.length, NLAN);
    }
    let np = 0;
    for (let i = 0; i < lans.length; i++) {
      const l = lans[i];
      tmp.position.set(l.x, l.y, l.z); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); lan.setMatrixAt(i, tmp.matrix);
      lhPos[i * 3] = l.x; lhPos[i * 3 + 1] = l.y + 0.06; lhPos[i * 3 + 2] = l.z;
      if (l.gy != null) { tmp.position.set(l.x, l.gy, l.z - 0.6); tmp.updateMatrix(); pool.setMatrixAt(np++, tmp.matrix); }
    }
    lan.count = lans.length; lan.instanceMatrix.needsUpdate = true;
    lhGeo.attributes.position.needsUpdate = true; lhGeo.setDrawRange(0, lans.length);
    pool.count = np; pool.instanceMatrix.needsUpdate = true;
  }
  V.refresh = () => { reT = 0; };

  // 물길 따라 가기: 가는 길이 모두 물인지 1칸씩 확인
  function clearPath(x0, z0, x1, z1) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0));
    for (let i = 0; i <= n; i++) { const t = i / Math.max(1, n), x = Math.floor(x0 + (x1 - x0) * t), z = Math.floor(z0 + (z1 - z0) * t); if (!isOpen(x, z) || !isOpen(x + 1, z) || !isOpen(x - 1, z) || !isOpen(x, z + 1) || !isOpen(x, z - 1)) return false; }
    return true;
  }
  const lerpA = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };

  // 소용돌이 열기
  function openPortal(x, y, z, s) {
    let p = ports.find(q => q.t <= 0); if (!p) return;
    p.t = 1.8; p.x = x; p.y = y; p.z = z; p.s = s; p.a = Math.random() * 6;
    let k = 0;
    for (const q of parts) {
      if (q.life > 0) continue;
      const a = Math.random() * 6.28, r = (0.3 + Math.random() * 1.1) * s;
      q.life = q.max = 0.9 + Math.random() * 0.9; q.x = x + Math.cos(a) * r; q.y = y + Math.random() * 0.3; q.z = z + Math.sin(a) * r;
      q.a = a; q.r = r; q.vy = (1.5 + Math.random() * 2.5) * Math.sqrt(s); q.pink = Math.random() < 0.4;
      if (++k >= 26 * Math.min(2, s)) break;
    }
  }
  const seen = new WeakSet();

  V.update = function (dt, o) {
    const W = G.W, cp = o.cam.position;
    uTime.value = o.time;
    const day = Math.max(0, Math.min(1, (o.L - 0.7) / 0.25)) * (1 - (o.rain || 0));
    const lit = Math.min(1, o.L + 0.08);
    const fx = o.cityView ? cp.x : o.me.x, fz = o.cityView ? cp.z - (cp.y - 14) * 0.7 : o.me.z;
    const cx = Math.floor(fx), cz = Math.floor(fz);
    reT -= dt;
    if (W.mode !== lastMode) { lastMode = W.mode; for (const b of boats) b.on = false; for (const b of bals) b.on = false; for (const k of kites) k.on = false; }
    if (Math.abs(cx - lastX) > 10 || Math.abs(cz - lastZ) > 10 || reT <= 0) { lastX = cx; lastZ = cz; reT = 4; scan(cx, cz); }

    // ⛵ 돛단배: 바다·호수 위를 천천히 오가요 (물결에 끄덕끄덕)
    let nb = 0;
    if (water.length > 6) {
      for (const b of boats) {
        if (!b.on || Math.abs(b.x - fx) > 80 || Math.abs(b.z - fz) > 80) {
          const w = water[(Math.random() * water.length) | 0]; b.x = w[0]; b.z = w[1]; b.tx = b.x; b.tz = b.z; b.on = true; b.wait = 0;
        }
        const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
        if (d < 0.6) {
          b.wait -= dt;
          if (b.wait <= 0) for (let tries = 0; tries < 6; tries++) { // 다음 갈 곳: 물길이 이어진 곳
            const w = water[(Math.random() * water.length) | 0], dd = Math.hypot(w[0] - b.x, w[1] - b.z);
            if (dd > 6 && dd < 34 && clearPath(b.x, b.z, w[0], w[1])) { b.tx = w[0]; b.tz = w[1]; break; }
            b.wait = 1.5;
          }
        } else {
          const sp = Math.min(d, 1.6 * dt); b.x += dx / d * sp; b.z += dz / d * sp;
          b.yaw = lerpA(b.yaw, Math.atan2(dx, dz), dt * 0.9);
        }
        const bob = Math.sin(o.time * 1.6 + b.ph) * 0.07;
        tmp.position.set(b.x, W.SEA + 0.82 + bob, b.z);
        tmp.rotation.set(Math.sin(o.time * 1.1 + b.ph) * 0.05, b.yaw, Math.sin(o.time * 1.3 + b.ph * 2) * 0.08, 'YXZ');
        b.k = (b.k === undefined ? 1 : b.k) + ((G.Dino && G.Dino.shipNear(b.x, b.z) ? 0.001 : 1) - (b.k === undefined ? 1 : b.k)) * Math.min(1, dt * 2.5); // 해적선이 지나가면 잠깐 자리를 비켜요
        tmp.scale.setScalar((o.cityView ? 1.6 : 1.3) * b.k); tmp.updateMatrix(); boat.setMatrixAt(nb++, tmp.matrix);
      }
    }
    boat.count = nb; boat.visible = nb > 0;
    if (nb) { boat.instanceMatrix.needsUpdate = true; boat.material.color.setScalar(lit); }

    // 🕊 갈매기: 배 위 하늘을 빙빙 (낮)
    const gOn = nb > 0 && day > 0.3;
    gull.visible = gOn;
    if (gOn) {
      for (const g of gulls) {
        const b = boats[g.i % 2]; g.a += g.sp * dt;
        const x = b.x + Math.cos(g.a) * g.r, z = b.z + Math.sin(g.a) * g.r, y = W.SEA + g.h + Math.sin(o.time * 0.8 + g.i) * 0.8;
        const yaw = Math.atan2(Math.sin(g.a) * g.sp, -Math.cos(g.a) * g.sp);
        tmp.position.set(x, y, z); tmp.rotation.set(0, yaw, Math.sign(g.sp) * -0.35, 'YXZ'); tmp.scale.setScalar(o.cityView ? 1.6 : 1); tmp.updateMatrix(); gull.setMatrixAt(g.i, tmp.matrix);
      }
      gull.count = NGULL; gull.instanceMatrix.needsUpdate = true;
      gull.material.color.setScalar(lit);
    }

    // 🎈 열기구: 하늘 높이 둥실둥실 바람 따라 (낮, 비 안 올 때)
    const bOn = day > 0.25;
    bal.visible = bOn;
    if (bOn) {
      for (let i = 0; i < NBAL; i++) {
        const b = bals[i];
        if (!b.on || Math.abs(b.x - fx) > 100 || Math.abs(b.z - fz) > 95) {
          if (b.on) { b.x = fx - 75 - Math.random() * 15; b.z = fz + (Math.random() - 0.5) * 80; } // 바람 불어오는 쪽에서 새로
          else { const a = i * 2.1 + Math.random(), r = 38 + Math.random() * 18; b.x = fx + Math.cos(a) * r; b.z = fz + Math.sin(a) * r; }
          b.on = true; b.h = 30 + i * 3 + Math.random() * 4;
        }
        b.x += dt * (0.9 + i * 0.25); b.z -= dt * 0.25;
        b.y = (o.cityView ? Math.min(b.h, cp.y - 24 - i * 4) : b.h) + Math.sin(o.time * 0.4 + i * 2) * 1.2; // 도시 보기에선 카메라보다 한참 아래
        tmp.position.set(b.x, b.y, b.z); tmp.rotation.set(0, o.time * 0.05 + i, Math.sin(o.time * 0.6 + i) * 0.04); tmp.scale.setScalar(o.cityView ? 1.6 : 1.7); tmp.updateMatrix(); bal.setMatrixAt(i, tmp.matrix);
      }
      bal.count = NBAL; bal.instanceMatrix.needsUpdate = true;
      bal.material.color.setScalar(lit);
    }

    // 🪁 연날리기: 풀밭에서 높이 날아요 (낮, 걸어 다닐 때)
    const kOn = day > 0.35 && grass.length > 3 && W.mode !== 'war' && !o.cityView;
    let nk = 0;
    if (kOn) {
      for (const k of kites) {
        if (!k.on || Math.abs(k.ax - fx) > 40 || Math.abs(k.az - fz) > 40) { const g = grass[(hash(k.i, cx >> 4, cz >> 4) * grass.length) | 0]; k.ax = g[0]; k.ay = g[1]; k.az = g[2]; k.on = true; }
        const sw = Math.sin(o.time * 0.9 + k.i * 2.1), up = Math.sin(o.time * 1.3 + k.i);
        const kx = k.ax + 6 + sw * 2.2, ky = k.ay + 13 + k.i * 2 + up * 1.2, kz = k.az - 8 + Math.cos(o.time * 0.7 + k.i) * 1.5;
        tmp.position.set(kx, ky, kz); tmp.rotation.set(-0.35, 0.6, sw * 0.35, 'YXZ'); tmp.scale.setScalar(o.cityView ? 1.8 : 1.3); tmp.updateMatrix(); kite.setMatrixAt(nk, tmp.matrix);
        // 줄: 땅 → 연 (가운데가 살짝 처져요)
        const ax = k.ax, ay = k.ay + 0.8, az = k.az, b = nk * 24;
        let px = ax, py = ay, pz = az;
        for (let s = 1; s <= 4; s++) {
          const t = s / 4, sag = Math.sin(t * Math.PI) * 1.4;
          const qx = ax + (kx - ax) * t, qy = ay + (ky - 0.3 - ay) * t - sag, qz = az + (kz - az) * t, j = b + (s - 1) * 6;
          kPos[j] = px; kPos[j + 1] = py; kPos[j + 2] = pz; kPos[j + 3] = qx; kPos[j + 4] = qy; kPos[j + 5] = qz; px = qx; py = qy; pz = qz;
        }
        nk++;
      }
    }
    kite.count = nk; kite.visible = nk > 0; kLine.visible = nk > 0;
    if (nk) { kite.instanceMatrix.needsUpdate = true; kite.material.color.setScalar(lit); kLine.geometry.setDrawRange(0, nk * 8); kLine.geometry.attributes.position.needsUpdate = true; }

    // 🏮 문 앞 등불: 밤이면 켜지고 문 앞 땅이 따뜻하게
    lan.material.color.setScalar(lit);
    lanU.value = o.night;
    const lOn = o.night > 0.05 && lans.length > 0;
    lHalo.visible = lOn; pool.visible = lOn && pool.count > 0;
    if (lOn) {
      const fl = 0.85 + 0.08 * Math.sin(o.time * 9) + 0.05 * Math.sin(o.time * 23);
      lHalo.material.opacity = o.night * fl; lHalo.material.size = o.cityView ? 3.4 : 2.2;
      pool.material.opacity = o.night * 0.55 * fl;
    }

    // 🌀 몬스터 소용돌이: 새로 나타난 몬스터 발밑에서 보랏빛 문이 열려요
    if (G.Mon) for (const m of G.Mon.list) {
      if (seen.has(m)) continue; seen.add(m);
      if (m.t === 'mini' || W.mode !== 'kingdom') continue;
      const gy = W.topSolid(m.x | 0, m.z | 0) + 1.05;
      openPortal(m.x, gy, m.z, m.t === 'king' ? 3.2 : m.t === 'golem' ? 1.8 : 1.3);
    }
    let anyP = false;
    for (let i = 0; i < NPORT; i++) {
      const p = ports[i];
      if (p.t > 0) {
        p.t -= dt; anyP = true;
        const age = 1.8 - p.t, grow = Math.min(1, age / 0.35), fade = Math.min(1, Math.max(0, p.t) / 0.6);
        const s = p.s * 2.6 * grow * (0.75 + 0.25 * fade);
        tmp.position.set(p.x, p.y + 0.02 * i, p.z); tmp.rotation.set(0, p.a - age * 5, 0); tmp.scale.set(s, 1, s); tmp.updateMatrix(); port.setMatrixAt(i, tmp.matrix);
        port.setColorAt(i, col.setScalar(fade * (0.85 + 0.15 * Math.sin(age * 20))));
      } else { tmp.scale.set(0, 0, 0); tmp.position.set(0, -50, 0); tmp.updateMatrix(); port.setMatrixAt(i, tmp.matrix); port.setColorAt(i, col.setScalar(0)); }
    }
    port.visible = anyP;
    if (anyP) { port.instanceMatrix.needsUpdate = true; port.instanceColor.needsUpdate = true; }
    let n = 0;
    for (const q of parts) {
      if (q.life <= 0) continue;
      q.life -= dt; if (q.life <= 0) continue;
      q.a += dt * 3; q.r *= 1 - dt * 0.6; q.y += q.vy * dt;
      const x = q.x + Math.cos(q.a) * 0.25, z = q.z + Math.sin(q.a) * 0.25, f = Math.min(1, q.life / q.max * 1.6);
      pPos[n * 3] = x; pPos[n * 3 + 1] = q.y; pPos[n * 3 + 2] = z;
      pCol[n * 3] = (q.pink ? 1 : 0.7) * f; pCol[n * 3 + 1] = (q.pink ? 0.55 : 0.4) * f; pCol[n * 3 + 2] = f; n++;
    }
    V._pp.visible = n > 0;
    if (n) { pGeo.setDrawRange(0, n); pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true; V._pp.material.size = o.cityView ? 1.2 : 0.45; }
  };
  V.portal = openPortal; // 점검용
})(window.G);
