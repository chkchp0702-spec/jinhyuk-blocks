// J-City — 새 놀이 12/16: 🛋 우리 집 가구 (J12/16-1) · 왕국·창조
// 침대·의자·탁자·책장 블록으로 방을 꾸며요. 탁자·책장은 꾸미기 블록이고, 의자·침대는 바라보고 단추로 써요.
// 🪑 의자 [🪑 앉기] → 털썩 앉아요. 걷기·점프·숙이기를 하면 일어나요.
// 😴 침대 [😴 쿨쿨] → 누워요. 왕국 밤에 3초 누워 있으면 내 화면만 아침으로 슝(형제 시간과 상관없음).
//    왕국에선 '내가 놓은 침대'에 누우면 그 침대가 다시 일어나는 곳이 돼요(쓰러지면 광장 대신 침대에서). 형제 침대는 누울 수만 있어요.
// 앉음·누움은 위치 신호에 's'(1 앉음 · 2 누움)를 같이 보내서 형제 화면에도 앉은·누운 모습이 보여요(새 신호 없음)
window.G = window.G || {};
(function (G) {
  const W = G.W, P = G.P, B = W.B;
  const Fu = G.Furn = {};
  const SLEEP = 3;
  let who = null, mode = null, time = 0, seat = null, myBed = null, sleepDone = false;
  const name = w => G.Net.name(w), other = () => G.Net.other(who);
  const snd = (k, ...a) => { const s = G.Snd || {}; if (s[k]) s[k](...a); };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1); return s + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? a : b); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const bedKey = () => 'jc-bed-' + who;
  const isNight = () => !!(G.isNight && G.isNight());

  // 잠잘 때 화면이 스르르 어두워지는 막
  const veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;background:#0b1030;opacity:0;pointer-events:none;transition:opacity .8s;z-index:40';
  document.body.appendChild(veil);
  const setVeil = a => { veil.style.opacity = a; };

  Fu.owns = v => (v === B.CHAIR || v === B.BED) && !!mode && mode !== 'war';
  Fu.cls = 'furn';
  Fu.label = (t, v) => seat ? '🙋 일어나기' : v === B.CHAIR ? '🪑 앉기' : '😴 쿨쿨';
  Fu.busy = () => false; // 앉아 있어도 다른 단추는 그대로 (일어나면 끝)
  Fu.sitting = () => !!seat;

  // 형제가 이미 앉아 있나요?
  function peerOn(t) {
    const o = G.Net.peers && G.Net.peers[other()];
    return !!(o && o.online && o.mesh && o.mesh.visible && o.sit && Math.abs(o.tx - t.x - 0.5) < 0.6 && Math.abs(o.tz - t.z - 0.5) < 0.6 && Math.abs(o.ty - t.y - 0.5) < 1);
  }
  Fu.useBlock = function (t, v) {
    if (!mode || mode === 'war') return false;
    if (seat) { standUp(); return true; }
    if (P.fly) { G.toast('날기를 끄고 ' + (v === B.CHAIR ? '앉아요' : '누워요')); return true; }
    if (G.Zip && G.Zip.riding && G.Zip.riding()) return true;
    if (peerOn(t)) { G.toast((v === B.CHAIR ? '🪑 ' : '🛏 ') + josa(name(other()), '이', '가') + ' 벌써 ' + (v === B.CHAIR ? '앉아 있어요! 옆 의자에 나란히 앉아요' : '누워 있어요! 옆 침대에 누워요')); return true; }
    const top = t.y + 1;
    if (W.solid(t.x, top, t.z) || W.solid(t.x, top + 1, t.z)) { G.toast('위가 막혀서 ' + (v === B.CHAIR ? '앉을' : '누울') + ' 수 없어요'); return true; }
    seat = { x: t.x, y: t.y, z: t.z, v, t: 0, pitch: P.pitch };
    sleepDone = false;
    P.crouch = false; P.vy = 0; P.fly = false;
    P.x = t.x + 0.5; P.z = t.z + 0.5; P.y = top - (v === B.CHAIR ? 0.45 : 0.6);
    P.sit = v === B.CHAIR ? 1 : 2;
    P.zipRide = sitTick;
    snd('pop');
    if (G.FX) G.FX.pop(t.x + 0.5, top + 0.2, t.z + 0.5, v === B.CHAIR ? 0xe06a8a : 0xffffff, 8, 1.2);
    if (v === B.CHAIR) {
      const o = G.Net.peers && G.Net.peers[other()];
      const near = o && o.online && o.sit === 1 && Math.hypot(o.tx - P.x, o.tz - P.z) < 3;
      G.toast(near ? '🪑 ' + josa(name(other()), '이랑', '랑') + ' 나란히 앉았어요! 😊' : '🪑 털썩! 의자에 앉았어요 · 걸으면 일어나요');
      if (near && G.FX) G.FX.pop(P.x, P.y + 2.2, P.z, 0xff6b9a, 10, 1.4);
    } else lieDown(t);
    return true;
  };
  function lieDown(t) {
    P.pitch = 0.55; // 천장을 바라봐요
    if (mode === 'kingdom') {
      const mine = G.isMine && G.isMine(t.x, t.y, t.z);
      if (mine) {
        const same = myBed && myBed.x === t.x && myBed.y === t.y && myBed.z === t.z;
        myBed = { x: t.x, y: t.y, z: t.z }; lsSet(bedKey(), myBed);
        if (!same) G.toast('🛏 내 침대! 이제 쓰러지면 광장 대신 이 침대에서 일어나요');
      } else G.toastOnce('notmybed', '🛏 ' + josa(name(other()), '의', '의') + ' 침대예요. 누울 수는 있지만, 다시 일어나는 곳은 내 침대만 돼요', 30);
      if (isNight()) G.toast('😴 쿨쿨… 3초만 누워 있으면 아침이 와요');
      else G.toastOnce('nap', '😴 낮잠 쿨쿨~ 밤에 누우면 아침으로 슝! 걸으면 일어나요', 20);
    } else G.toast('😴 쿨쿨~ 걸으면 일어나요');
  }
  function standUp() {
    const s = seat; seat = null;
    P.zipRide = null; P.sit = 0; P.vy = 0; setVeil(0);
    if (!s) return;
    P.x = s.x + 0.5; P.z = s.z + 0.5; P.y = s.y + 1;
    let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 4) P.y++;
    if (s.v === B.BED) P.pitch = 0;
  }
  let zT = 0;
  function sitTick(dt, inp) {
    const s = seat;
    if (!s || W.get(s.x, s.y, s.z) !== s.v || P.fly) { standUp(); return; }
    if (Math.abs(inp.f) > 0.3 || Math.abs(inp.r) > 0.3 || inp.jump || P.crouch) { P.crouch = false; standUp(); return; }
    P.x = s.x + 0.5; P.z = s.z + 0.5; P.y = s.y + 1 - (s.v === B.CHAIR ? 0.45 : 0.6); P.vy = 0; P.ground = true;
    if (s.v !== B.BED) return;
    s.t += dt;
    zT -= dt; if (zT <= 0 && G.FX) { zT = 0.7; G.FX.pop(P.x + 0.2, P.y + 1.4, P.z, 0xdfe8ff, 3, 0.7); }
    // 왕국 밤: 3초 누워 있으면 아침으로 슝
    if (mode === 'kingdom' && !sleepDone && isNight()) {
      setVeil(Math.min(0.85, s.t / SLEEP * 0.85));
      if (s.t >= SLEEP) {
        sleepDone = true;
        if (G.skipNight && G.skipNight()) { snd('yay'); setTimeout(() => setVeil(0), 400); }
        else setVeil(0);
      }
    } else if (!isNight()) setVeil(0);
  }

  // 쓰러졌을 때: 내 침대가 그대로 있으면 거기서 일어나요 (game.js die 가 불러요)
  Fu.respawn = function () {
    if (mode !== 'kingdom' || !myBed) return false;
    const b = myBed;
    if (W.get(b.x, b.y, b.z) !== B.BED) { myBed = null; lsSet(bedKey(), null); G.toastOnce('bedgone', '🛏 내 침대가 없어져서 광장에서 일어나요', 5); return false; }
    if (seat) standUp();
    P.x = b.x + 0.5; P.z = b.z + 0.5; P.y = b.y + 1; P.vy = 0;
    let k = 0; while (P.hit(P.x, P.y, P.z) && k++ < 4) P.y++;
    if (P.hit(P.x, P.y, P.z)) return false;
    return true;
  };

  // 형제 앉은·누운 모습
  const PI = Math.PI;
  function peerPose() {
    const o = G.Net.peers && G.Net.peers[other()];
    if (!o || !o.mesh) return;
    const m = o.mesh;
    // 이름표·말풍선(그룹에 붙은 그림)은 누워도 위에 떠 있게 옮겨요 — 누우면 그룹의 +Z 가 하늘 쪽, +Y 가 머리 쪽이에요
    const lie = o.online && m.visible && o.sit === 2;
    for (const c of m.children) if (c.isSprite) {
      if (c.userData.y0 === undefined) c.userData.y0 = c.position.y;
      if (lie) c.position.set(0, 0.9, c.userData.y0 - 1.1); else if (c.position.z) c.position.set(0, c.userData.y0, 0);
    }
    if (lie) {
      m.rotation.order = 'YXZ'; m.rotation.x = -PI / 2;
      const a = m.rotation.y; // 머리는 (-sin a, -cos a) 쪽 — 발을 반대로 0.85 옮겨서 몸 가운데가 침대 위에 와요
      m.position.x += Math.sin(a) * 0.85; m.position.z += Math.cos(a) * 0.85; m.position.y += 0.78;
    } else if (m.rotation.x) m.rotation.x = 0;
  }

  Fu.init = function (w, m) {
    if (seat) standUp();
    who = w; mode = m; seat = null; setVeil(0);
    const b = lsGet(bedKey());
    myBed = b && Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.z) ? { x: b.x | 0, y: b.y | 0, z: b.z | 0 } : null;
  };
  Fu.update = function (dt, o) {
    if (!mode) return;
    time += dt;
    if (seat && o && o.cityView) standUp();
    peerPose();
  };
  Fu._dbg = () => ({ seat, myBed, sit: P.sit });
})(window.G);
