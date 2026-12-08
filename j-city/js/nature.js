// J-City — 자연 꾸밈: 멀리 겹겹 산, 흔들리는 풀·꽃, 밤 반딧불, 번개 줄기 (블록이 아닌 장식이라 저장·함께하기와 상관없어요)
// 모두 한 몸씩(그리기 호출: 산 1 · 풀 1 · 꽃 1 · 반딧불 1 · 번개 1)
window.G = window.G || {};
(function (G) {
  const N = G.Nature = { flash: 0 };
  let mtn, mtnU, grass, flower, fly, flyGeo, flyPos, flyCol, boltMesh, boltGeo, boltPos;
  const tmp = new THREE.Object3D(), col = new THREE.Color(), WH = new THREE.Color(1, 1, 1);
  let uTime = { value: 0 };

  // 0~1 고정 난수 (같은 자리엔 언제나 같은 꽃)
  function hash(x, z, k) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(k, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  N.init = function (scene) {
    // ---------- 멀리 겹겹 산: 뒤는 흐릿하게, 앞은 진하게, 높은 봉우리엔 눈 ----------
    const pos = [], cl = [], hz = [], idx = [];
    const LAYERS = [
      { r: 300, h0: 38, h1: 70, c: [0.52, 0.6, 0.78], haze: 0.62, seed: 1 },
      { r: 262, h0: 26, h1: 54, c: [0.36, 0.5, 0.62], haze: 0.42, seed: 2 },
      { r: 226, h0: 14, h1: 36, c: [0.27, 0.46, 0.4], haze: 0.22, seed: 3 }
    ];
    const SEG = 144;
    for (const Ly of LAYERS) {
      const base = pos.length / 3;
      for (let i = 0; i <= SEG; i++) {
        const a = i / SEG * Math.PI * 2, s = Ly.seed;
        let n = 0.5 + 0.28 * Math.sin(a * 3 + s * 1.7) + 0.16 * Math.sin(a * 7 + s * 4.1) + 0.1 * Math.sin(a * 13 + s * 2.3) + 0.05 * Math.sin(a * 29 + s);
        n = Math.max(0, Math.min(1, n));
        const h = Ly.h0 + (Ly.h1 - Ly.h0) * n, x = Math.cos(a) * Ly.r, z = Math.sin(a) * Ly.r;
        const snow = n > 0.72 && Ly.seed < 3, top = snow ? [0.97, 0.98, 1] : Ly.c.map(v => v * 1.12);
        // 아래(안개 속) · 중간(바위) · 꼭대기
        pos.push(x, -30, z, x, h - (snow ? 5 : 9), z, x, h, z);
        cl.push(...Ly.c, ...Ly.c, ...top);
        hz.push(0.95, Ly.haze, Ly.haze * 0.85);
        if (i < SEG) { const v = base + i * 3; for (const [p, q] of [[0, 1], [1, 2]]) idx.push(v + p, v + 3 + p, v + q, v + q, v + 3 + p, v + 3 + q); }
      }
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    mg.setAttribute('col', new THREE.Float32BufferAttribute(cl, 3));
    mg.setAttribute('haze', new THREE.Float32BufferAttribute(hz, 1));
    mg.setIndex(idx);
    mtnU = { hor: { value: new THREE.Color(0xbfe6ff) }, lit: { value: 1 } };
    mtn = new THREE.Mesh(mg, new THREE.ShaderMaterial({
      uniforms: mtnU, side: THREE.DoubleSide, fog: false,
      vertexShader: 'attribute vec3 col; attribute float haze; varying vec3 vC; varying float vH; void main(){ vC = col; vH = haze; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 hor; uniform float lit; varying vec3 vC; varying float vH; void main(){ gl_FragColor = vec4(mix(vC * lit, hor, clamp(vH, 0.0, 1.0)), 1.0); }'
    }));
    // 땅 다음, 하늘 돔 전에 그려요 → 산이 보이는 곳만 칠해요
    mtn.renderOrder = 49; mtn.frustumCulled = false; scene.add(mtn);

    // ---------- 풀포기·꽃 (십자 모양 판, 여러 개를 한 번에) ----------
    function cross(w, h) {
      const a = new THREE.PlaneGeometry(w, h), b = new THREE.PlaneGeometry(w, h);
      a.translate(0, h / 2, 0); b.translate(0, h / 2, 0); b.rotateY(Math.PI / 2);
      const g = new THREE.BufferGeometry();
      const P = [...a.attributes.position.array, ...b.attributes.position.array], U = [...a.attributes.uv.array, ...b.attributes.uv.array];
      const I = [...a.index.array, ...Array.from(b.index.array, v => v + 4)];
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
      a.dispose(); b.dispose();
      return g;
    }
    function tex(draw) {
      const c = document.createElement('canvas'); c.width = c.height = 32; draw(c.getContext('2d'));
      const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t;
    }
    const gT = tex(x => {
      const blades = [[3, 14, '#4f9e2f'], [7, 22, '#6cc23f'], [11, 17, '#58ad35'], [15, 26, '#7fd14a'], [19, 19, '#5aa834'], [23, 24, '#6cc23f'], [27, 15, '#4f9e2f']];
      for (const [bx, h, c] of blades) { x.fillStyle = c; x.fillRect(bx, 32 - h, 2, h); x.fillStyle = '#9be36a'; x.fillRect(bx, 32 - h, 2, 2); }
    });
    const fT = tex(x => {
      x.fillStyle = '#3f8f2a'; x.fillRect(15, 14, 2, 18); x.fillRect(11, 22, 4, 2); x.fillRect(17, 25, 4, 2);
      x.fillStyle = '#ffffff';
      for (const [dx, dy] of [[0, -5], [0, 5], [-5, 0], [5, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]]) x.fillRect(13 + dx, 7 + dy, 6, 6);
      x.fillStyle = '#ffd23f'; x.fillRect(13, 7, 6, 6);
    });
    const sway = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
        transformed.x += sin(uTime * 2.2 + ph) * 0.09 * position.y; transformed.z += cos(uTime * 1.7 + ph) * 0.06 * position.y;
        #endif`);
    };
    const gM = new THREE.MeshBasicMaterial({ map: gT, alphaTest: 0.5, side: THREE.DoubleSide });
    gM.onBeforeCompile = sway;
    grass = new THREE.InstancedMesh(cross(0.9, 0.7), gM, 900);
    const fM = new THREE.MeshBasicMaterial({ map: fT, alphaTest: 0.5, side: THREE.DoubleSide });
    // 꽃잎(하얀 부분)만 꽃마다 다른 색으로 물들여요 (줄기·꽃술은 그대로)
    fM.onBeforeCompile = sh => {
      sway(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `
        #if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
        float pm = smoothstep(0.75, 0.92, min(texelColor.r, texelColor.b));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vColor, pm);
        #endif`);
    };
    flower = new THREE.InstancedMesh(cross(0.7, 0.8), fM, 320);
    flower.setColorAt(0, WH); // instanceColor 만들기
    for (const m of [grass, flower]) { m.count = 0; m.frustumCulled = false; scene.add(m); }

    // ---------- 반딧불 (밤 풀밭 위 작은 빛 점) ----------
    const NF = 60;
    flyGeo = new THREE.BufferGeometry(); flyPos = new Float32Array(NF * 3); flyCol = new Float32Array(NF * 3);
    flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3)); flyGeo.setAttribute('color', new THREE.BufferAttribute(flyCol, 3));
    const st = document.createElement('canvas'); st.width = st.height = 32;
    const sx = st.getContext('2d'), g2 = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = g2; sx.fillRect(0, 0, 32, 32);
    fly = new THREE.Points(flyGeo, new THREE.PointsMaterial({ size: 0.45, map: new THREE.CanvasTexture(st), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    fly.frustumCulled = false; fly.visible = false; fly.renderOrder = 7; scene.add(fly);
    N.flies = Array.from({ length: NF }, () => ({ x: 0, y: -999, z: 0, ph: Math.random() * 9, sp: 0.5 + Math.random() }));

    // ---------- 번개 줄기 (지그재그 빛 띠, 미리 만들어 둔 그릇을 다시 써요) ----------
    const MAXV = 8 * 22 * 6;
    boltGeo = new THREE.BufferGeometry(); boltPos = new Float32Array(MAXV * 3);
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPos, 3)); boltGeo.setDrawRange(0, 0);
    boltMesh = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: 0xd8ecff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
    boltMesh.frustumCulled = false; boltMesh.renderOrder = 8; scene.add(boltMesh);
  };

  // ---------- 풀·꽃 자리 정하기 (가까운 땅만, 움직이면 다시) ----------
  const FCOL = [0xff5d8f, 0xffd23f, 0xb06cff, 0xff8a3d, 0x6ec6ff, 0xffffff, 0xff4d4d];
  let lastX = -999, lastZ = -999, reT = 0;
  function place(cx, cz) {
    const W = G.W, B = W.B, R = 22;
    let ng = 0, nf = 0;
    for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
      if (x < 1 || z < 1 || x >= W.SX - 1 || z >= W.SZ - 1) continue;
      const h = hash(x, z, 7);
      if (h > 0.16) continue;
      const y = W.topSolid(x, z);
      if (W.get(x, y, z) !== B.GRASS || W.get(x, y + 1, z) !== B.AIR) continue;
      const ox = hash(x, z, 3) * 0.6 + 0.2, oz = hash(x, z, 5) * 0.6 + 0.2, s = 0.75 + hash(x, z, 9) * 0.5;
      tmp.position.set(x + ox, y + 1, z + oz); tmp.rotation.set(0, hash(x, z, 11) * 3.14, 0); tmp.scale.set(s, s, s); tmp.updateMatrix();
      if (h < 0.115) { if (ng < 900) grass.setMatrixAt(ng++, tmp.matrix); }
      else if (nf < 320) { flower.setMatrixAt(nf, tmp.matrix); flower.setColorAt(nf++, col.setHex(FCOL[(hash(x, z, 13) * FCOL.length) | 0])); }
    }
    grass.count = ng; flower.count = nf;
    grass.instanceMatrix.needsUpdate = true; flower.instanceMatrix.needsUpdate = true;
    if (flower.instanceColor) flower.instanceColor.needsUpdate = true;
  }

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

  // ---------- 매 프레임 ----------
  N.update = function (dt, o) {
    const cam = o.cam;
    uTime.value = o.time;
    // 산: 카메라를 따라와요 (언제나 멀리 있어요)
    mtn.position.set(cam.position.x, 0, cam.position.z);
    mtnU.hor.value.copy(o.sky); mtnU.lit.value = 0.25 + 0.75 * Math.max(0, Math.min(1, (o.L - 0.38) / 0.62)) + N.flash * 0.6;
    // 풀·꽃: 걸어 다닐 때만 (하늘에서 보기엔 너무 작아요)
    const show = !o.cityView;
    grass.visible = flower.visible = show;
    if (show) {
      const px = Math.floor(o.me.x), pz = Math.floor(o.me.z);
      reT -= dt;
      if (Math.abs(px - lastX) > 3 || Math.abs(pz - lastZ) > 3 || reT <= 0) { lastX = px; lastZ = pz; reT = 2; place(px, pz); }
      const l = Math.min(1, o.L + N.flash * 0.5);
      grass.material.color.setScalar(l); flower.material.color.setScalar(l);
    } else lastX = -999;
    // 반딧불: 왕국의 밤에만
    const nt = o.night;
    fly.visible = nt > 0.05;
    if (fly.visible) {
      const W = G.W, px = o.me.x, pz = o.me.z;
      for (let i = 0; i < N.flies.length; i++) {
        const f = N.flies[i], k = i * 3;
        if (f.y < -900 || Math.abs(f.x - px) > 16 || Math.abs(f.z - pz) > 16) {
          f.x = px + (Math.random() - .5) * 30; f.z = pz + (Math.random() - .5) * 30;
          const gy = W.topSolid(f.x | 0, f.z | 0); f.gy = (gy > 90 ? 12 : gy) + 1.4 + Math.random() * 1.5; f.y = f.gy;
        }
        f.ph += dt * f.sp;
        f.x += Math.sin(f.ph * 1.3 + i) * dt * 0.6; f.z += Math.cos(f.ph * 1.1 + i * 2) * dt * 0.6; f.y = f.gy + Math.sin(f.ph * 2) * 0.4;
        const b = Math.max(0, Math.sin(f.ph * 3 + i)) * nt;
        flyPos[k] = f.x; flyPos[k + 1] = f.y; flyPos[k + 2] = f.z;
        flyCol[k] = 0.85 * b; flyCol[k + 1] = 1.0 * b; flyCol[k + 2] = 0.35 * b;
      }
      flyGeo.attributes.position.needsUpdate = true; flyGeo.attributes.color.needsUpdate = true;
      fly.material.size = o.cityView ? 1.4 : 0.45;
    }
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
