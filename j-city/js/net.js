// J-City — 함께하기: 진혁이와 진율이가 같은 큰 세상에서 서로의 모습·마을·블록을 봐요
// 공개 MQTT 중계 서버 4곳에 동시에 붙어서 주고받아요 (신들의 전쟁과 같은 방식)
(function (G) {
function MiniMQTT(url,opt){
  const self={url,ok:false,ws:null,buf:new Uint8Array(0),pid:1,pingT:null,retry:null,closed:false,subs:[],opt};
  const enc=new TextEncoder(), dec=new TextDecoder();
  function str(s){ const b=enc.encode(s); const o=new Uint8Array(b.length+2); o[0]=b.length>>8; o[1]=b.length&255; o.set(b,2); return o; }
  function cat(arr){ let n=0; arr.forEach(a=>n+=a.length); const o=new Uint8Array(n); let p=0; arr.forEach(a=>{ o.set(a,p); p+=a.length; }); return o; }
  function pkt(type,body){ const len=[]; let x=body.length; do{ let d=x%128; x=Math.floor(x/128); if(x>0) d|=128; len.push(d); }while(x>0); return cat([new Uint8Array([type]),new Uint8Array(len),body]); }
  function send(u8){ try{ if(self.ws&&self.ws.readyState===1) self.ws.send(u8); }catch(e){} }
  function connect(){ if(self.closed) return; let ws; try{ ws=new WebSocket(url,"mqtt"); }catch(e){ schedule(); return; } ws.binaryType="arraybuffer"; self.ws=ws;
    const to=setTimeout(()=>{ try{ ws.close(); }catch(e){} },9000);
    ws.onopen=()=>{ const body=cat([str("MQTT"),new Uint8Array([4,2,0,opt.keepalive||25]),str(opt.clientId)]); send(pkt(0x10,body)); };
    ws.onmessage=ev=>{ const d=new Uint8Array(ev.data); self.buf=cat([self.buf,d]); parse(); };
    ws.onclose=()=>{ clearTimeout(to); if(self.ok){ self.ok=false; opt.onclose&&opt.onclose(); } clearInterval(self.pingT); schedule(); };
    ws.onerror=()=>{};
    function parse(){ for(;;){ const b=self.buf; if(b.length<2) return; let mul=1,len=0,i=1; for(;;){ if(i>=b.length) return; const d=b[i++]; len+=(d&127)*mul; mul*=128; if(!(d&128)) break; } if(b.length<i+len) return; const type=b[0]>>4, body=b.subarray(i,i+len); self.buf=b.subarray(i+len);
        if(type===2){ if(body[1]===0){ self.ok=true; clearTimeout(to); self.pingT=setInterval(()=>send(new Uint8Array([0xC0,0])),(opt.keepalive||25)*1000*.6); self.subs.forEach(t=>subscribe(t)); opt.onconnect&&opt.onconnect(); } else { try{ ws.close(); }catch(e){} } }
        else if(type===3){ const qos=(b[0]>>1)&3; const tl=(body[0]<<8)|body[1]; const topic=dec.decode(body.subarray(2,2+tl)); let p=2+tl; if(qos>0) p+=2; const retain=b[0]&1; opt.onmessage&&opt.onmessage(topic,dec.decode(body.subarray(p)),!!retain); } } }
  }
  function schedule(){ if(self.closed) return; clearTimeout(self.retry); self.retry=setTimeout(connect,3000+Math.random()*2000); }
  function subscribe(t){ if(self.subs.indexOf(t)<0) self.subs.push(t); if(!self.ok) return; const id=self.pid++; send(pkt(0x82,cat([new Uint8Array([id>>8,id&255]),str(t),new Uint8Array([0])]))); }
  function publish(t,msg,retain){ if(!self.ok) return; send(pkt(0x30|(retain?1:0),cat([str(t),enc.encode(msg)]))); }
  function close(){ self.closed=true; clearInterval(self.pingT); clearTimeout(self.retry); try{ self.ws&&self.ws.close(); }catch(e){} }
  connect(); return {subscribe,publish,close,get ok(){ return self.ok; }};
}

  const W = G.W, P = G.P, C = G.City;
  const ROOT = 'chk0702/jcity/jc-k7m2q9/';
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://test.mosquitto.org:8081'];
  const NAMES = { jh: '진혁이', jy: '진율이' }, SHIRT = { jh: 0x2f6fd6, jy: 0xe0508f };
  const Net = G.Net = { peers: {}, myEd: {}, up: 0, started: false, state: '혼자 하는 중' };
  let me = null, ROOTN = ROOT, clients = [], HANDLERS = [], chatSeen = {}, q = Date.now(), edQ = [], profT = 0, posT = 0, edT = 0, profDirty = true;

  Net.name = w => NAMES[w] || w;
  Net.other = w => (w === 'jh' ? 'jy' : 'jh');
  // 저장에서 친구 마을 정보 불러오기/내보내기
  Net.load = s => { if (!s) return; edVer++; Net.myEd = s.myEd || {}; idx = null; todo = []; for (const w in (s.peers || {})) { const p = ensure(w); p.blds = s.peers[w].blds || []; p.ed = s.peers[w].ed || {}; p.pop = s.peers[w].pop || 0; p.fl = Net.okFlag(s.peers[w].fl); } };
  let edVer = 0; Net.ver = () => edVer; Net.bump = () => { edVer++; }; // 저장할 것이 바뀌었는지 (game.js 저장이 봐요)
  Net.dump = () => { const o = {}; for (const w in Net.peers) { const p = Net.peers[w]; o[w] = { blds: p.blds, ed: p.ed, pop: p.pop, fl: p.fl || null }; } return { myEd: Net.myEd, peers: o }; };
  // 마을 깃발 그림: 가로 10 × 세로 6 칸, 칸마다 색 번호 0~9
  Net.okFlag = f => (typeof f === 'string' && /^[0-9]{60}$/.test(f) ? f : null);
  Net.allBlds = () => { const a = []; for (const w in Net.peers) for (const b of Net.peers[w].blds) a.push(Object.assign({ who: w }, b)); return a; };

  function label(text, color) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = color; g.beginPath(); g.roundRect ? g.roundRect(8, 8, 240, 48, 20) : g.rect(8, 8, 240, 48); g.fill();
    g.font = '34px Jua, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }));
    sp.scale.set(2.4, 0.6, 1); sp.position.y = 2.5; sp.renderOrder = 11; return sp;
  }
  function avatar(w) {
    const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c });
    if (G.Looks) G.Looks.dress(g, w); // 새 모양 (모자·얼굴·가방, 걸으면 팔다리 흔들기)
    else [[0.5, 0.65, 0.3, 0x2c3e50, 0.33], [0.6, 0.65, 0.35, SHIRT[w] || 0x27ae60, 0.98], [0.45, 0.45, 0.45, 0xf6d2b0, 1.52], [0.5, 0.16, 0.5, 0x3b2414, 1.82]]
      .forEach(([a, b, d, c, y]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, d), L(c)); o.position.y = y; g.add(o); });
    g.add(label(NAMES[w] || w, w === 'jy' ? '#d64a86' : '#2f6fd6'));
    g.visible = false; G.scene.add(g); return g;
  }
  function ensure(w) {
    let p = Net.peers[w];
    if (!p) p = Net.peers[w] = { who: w, blds: [], ed: {}, pop: 0, stage: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, yaw: 0, last: 0, pq: 0, eq: 0, mesh: null, online: false };
    return p;
  }
  // 🧩 내 블록 기록은 32칸 구역으로 나눠서, 바뀐 구역만 조금씩 보내요 (1/1 — 속도)
  //    예전엔 블록 하나만 놓아도 2.5초마다 내가 놓은 블록 기록 전부를 서버 4곳에 보내고, 형제 기기는 그걸 4번씩 읽느라 뚝뚝 멈췄어요.
  //    주제: f/<누구>/<구역> (서버가 마지막 것을 기억 → 나중에 들어온 형제도 다 받아요). 방금 놓은 블록은 예전처럼 e/ 로 바로 가요.
  const rkOf = (x, z) => (x >> 5) + '_' + (z >> 5);
  const rkOfKey = k => rkOf(+k.slice(0, k.indexOf(',')), +k.slice(k.lastIndexOf(',') + 1));
  const T0 = Date.now();
  let idx = null, regVer = {}, todo = [], sentAt = [], regT = 0;
  function regions() { if (!idx) { idx = new Map(); for (const k in Net.myEd) { const r = rkOfKey(k); let s = idx.get(r); if (!s) idx.set(r, s = new Set()); s.add(k); } } return idx; }
  function markReg(r) { regVer[r] = Date.now(); for (let i = 0; i < BROKERS.length; i++) (todo[i] || (todo[i] = new Set())).add(r); }
  function regMsg(r) {
    const s = regions().get(r), e = {};
    if (s) for (const k of s) { const v = Net.myEd[k]; if (v === undefined) s.delete(k); else e[k] = v; }
    return JSON.stringify({ q: regVer[r] || T0, e });
  }
  function sendRegs(all) { // 서버마다 한 번에 구역 하나씩 (같은 구역은 20초에 한 번만 — 그 사이 바뀐 건 e/ 로 이미 갔어요)
    const now = Date.now(); let cr = null, cs = '';
    for (let i = 0; i < clients.length; i++) {
      const c = clients[i], t = todo[i]; if (!c || !c.ok || !t || !t.size) continue;
      const sa = sentAt[i] || (sentAt[i] = {}); let n = 0;
      for (const r of t) {
        if (!all && now - (sa[r] || 0) < 20000) continue;
        t.delete(r); sa[r] = now;
        if (cr !== r) { cr = r; cs = regMsg(r); }
        try { c.publish(ROOTN + 'f/' + me + '/' + r, cs, true); } catch (e) { }
        if (!all || ++n >= 60) break;
      }
    }
  }
  Net.resetMine = function () { const old = [...regions().keys()]; edVer++; Net.myEd = {}; idx = new Map(); old.forEach(markReg); profDirty = true; };
  function applyRegion(w, rk, d) {
    const p = ensure(w); p.fq = p.fq || {}; p.rk = p.rk || {};
    if (!((d.q || 0) > (p.fq[rk] || 0))) return; p.fq[rk] = d.q; edVer++;
    const e = d.e && typeof d.e === 'object' ? d.e : {}, ops = [];
    for (const k in e) if (p.ed[k] !== e[k]) { p.ed[k] = e[k]; const c = k.split(','); ops.push([+c[0], +c[1], +c[2], e[k]]); }
    const prev = p.rk[rk]; if (prev) for (const k of prev) if (!(k in e)) delete p.ed[k];
    p.rk[rk] = Object.keys(e);
    const safe = ops.filter(o => !(G.isMine && G.isMine(o[0], o[1], o[2])));
    if (safe.length) G.queueOps(safe);
    G.netChanged && G.netChanged();
  }
  const bkey = b => b.t + ':' + b.x + ':' + b.z;
  function applyProfile(w, d) {
    const p = ensure(w);
    if ((d.q || 0) <= p.pq) return; p.pq = d.q || 0; edVer++;
    const old = new Map(p.blds.map(b => [bkey(b), b])), neu = new Map((d.blds || []).map(b => [bkey(b), b]));
    const ops = [];
    for (const [k, b] of old) if (!neu.has(k) && G.DEFS[b.t]) ops.push(...G.Bld.unplan(b));
    for (const [k, b] of neu) if (!old.has(k) && G.DEFS[b.t]) { ops.push(...G.Bld.plan(b.t, b.x, b.z, b.y).ops); if (p.online && old.size) G.toastOnce('nb' + k, NAMES[w] + '가 ' + G.DEFS[b.t].n + '을 지었어요!', 1); }
    if (d.ed) { // 예전 버전 형제가 보낸 통째 기록 (새 버전은 f/ 구역으로 따로 와요)
      for (const k in d.ed) if (p.ed[k] !== d.ed[k]) { const [x, y, z] = k.split(',').map(Number); ops.push([x, y, z, d.ed[k]]); }
      p.ed = d.ed; p.rk = {};
    }
    p.blds = d.blds || []; p.pop = d.pop || 0; p.stage = d.st || 0; p.pet = d.pet || 0; p.cr = d.cr || 0; p.fl = Net.okFlag(d.fl); p.sk = (d.sk && typeof d.sk === 'object') ? d.sk : null; // ⭐ 받은 칭찬 스티커
    const safe = ops.filter(o => !(G.isMine && G.isMine(o[0], o[1], o[2])));
    if (safe.length) G.queueOps(safe);
    G.netChanged && G.netChanged();
  }
  function bubble(w, text) {
    const p = Net.peers[w]; if (!p || !p.mesh) return;
    if (p.bub) { p.mesh.remove(p.bub); p.bub.material.map.dispose(); }
    const c = document.createElement('canvas'); c.width = 512; c.height = 80; const g = c.getContext('2d');
    g.font = '36px Jua, sans-serif'; const tw = Math.min(496, g.measureText(text).width + 36);
    g.fillStyle = '#fff8ec'; g.strokeStyle = '#3b2414'; g.lineWidth = 4;
    g.beginPath(); g.roundRect ? g.roundRect((512 - tw) / 2, 6, tw, 66, 22) : g.rect((512 - tw) / 2, 6, tw, 66); g.fill(); g.stroke();
    g.fillStyle = '#3b2414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 40);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }));
    sp.scale.set(4.4, 0.7, 1); sp.position.y = 3.3; sp.renderOrder = 12; p.mesh.add(sp); p.bub = sp;
    clearTimeout(p.bubT); p.bubT = setTimeout(() => { if (p.bub === sp) { p.mesh.remove(sp); p.bub = null; } }, 5000);
  }
  const rawSeen = new Map();
  function onMsg(topic, msg) {
    if (msg.length > 160) { const sig = msg.length + ':' + msg.slice(0, 28); if (rawSeen.get(topic) === sig) return; rawSeen.set(topic, sig); } // 같은 글이 서버 4곳에서 와요 → 큰 것은 읽기 전에 걸러요
    let d; try { d = JSON.parse(msg); } catch (e) { return; }
    if (topic === ROOT + 'chat') {
      if (!d.w || d.w === me || !NAMES[d.w]) return;
      const k = d.w + ':' + d.q; if (chatSeen[k]) return; chatSeen[k] = 1;
      bubble(d.w, String(d.t || '').slice(0, 40)); G.onChat && G.onChat(d.w, String(d.t || '').slice(0, 60));
      return;
    }
    if (topic.indexOf(ROOTN) !== 0) return;
    const rest = topic.slice(ROOTN.length);
    for (const h of HANDLERS) if (rest.indexOf(h.pre) === 0) { try { h.f(d, rest); } catch (e) { console.warn(e); } return; }
    const parts = rest.split('/'), kind = parts[0], w = parts[1];
    if (!w || w === me || !NAMES[w]) return;
    const p = ensure(w);
    if (kind === 'p') applyProfile(w, d);
    else if (kind === 'f') { if (parts[2]) applyRegion(w, parts[2], d); }
    else if (kind === 'm') {
      if ((d.q || 0) <= p.mq) return; p.mq = d.q;
      if (!p.online) { p.online = true; G.toast(NAMES[w] + '가 들어왔어요! 같이 놀아요'); }
      p.tx = d.x; p.ty = d.y; p.tz = d.z; p.yaw = d.r; p.hang = d.h | 0; p.cn = d.c | 0; p.sit = d.s | 0; p.pig = d.g | 0; p.veh = d.v | 0; p.last = performance.now();
      if (!p.mesh) { p.mesh = avatar(w); p.x = d.x; p.y = d.y; p.z = d.z; }
      p.mesh.visible = true;
    } else if (kind === 'e') {
      if ((d.q || 0) <= p.eq) return; p.eq = d.q; edVer++;
      const ops = [];
      for (const [x, y, z, v] of d.e || []) { if (G.isMine && G.isMine(x, y, z)) continue; if (G.Paint && G.Paint.is(v) && G.Paint.recv(x, y, z, v)) continue; p.ed[x + ',' + y + ',' + z] = v; ops.push([x, y, z, v]); }
      G.queueOps(ops);
    }
  }
  function sendAll(topic, obj, retain) { const s = JSON.stringify(obj); clients.forEach(c => { if (c && c.ok) try { c.publish(topic, s, retain); } catch (e) { } }); }
  function open1(i) {
    const c = MiniMQTT(BROKERS[i], {
      clientId: 'jc_' + me + '_' + i + '_' + Math.random().toString(36).slice(2, 7), keepalive: 25,
      onconnect: () => { Net.up++; c.subscribe(ROOTN + 'p/+'); c.subscribe(ROOTN + 'm/+'); c.subscribe(ROOTN + 'e/+'); c.subscribe(ROOTN + 'f/+/+'); c.subscribe(ROOT + 'chat'); HANDLERS.forEach(h => c.subscribe(ROOTN + h.sub)); profDirty = true; todo[i] = new Set(regions().keys()); sentAt[i] = {}; },
      onclose: () => { Net.up = Math.max(0, Net.up - 1); },
      onmessage: onMsg
    });
    clients[i] = c;
  }
  // ns: 세계마다 다른 방 ('' 왕국, 'w6/' 창조(넓어진 세상 — 예전 'w2/' 방과 섞이지 않게), 'w3/' 전쟁)
  Net.start = function (who, ns) {
    me = who; ROOTN = ROOT + (ns || ''); if (Net.started) return; Net.started = true;
    if (!/^https?:/.test(location.protocol) || /claude\.ai|claudeusercontent/.test(location.host)) { Net.state = '함께하기는 GitHub 주소에서만 돼요'; Net.off = true; return; }
    BROKERS.forEach((u, i) => open1(i));
    let hideT = null;
    document.addEventListener('visibilitychange', () => {
      clearTimeout(hideT);
      if (document.hidden) sendRegs(true); // 나가기 전에 아직 못 보낸 구역을 마저 보내요
      if (document.hidden) hideT = setTimeout(() => { clients.forEach(c => c && c.close()); clients = []; Net.up = 0; }, 30000);
      else if (!clients.length) BROKERS.forEach((u, i) => open1(i));
    });
  };
  // 내가 블록을 캐거나 놓을 때
  Net._recv = (t, m) => onMsg((t === 'chat' ? ROOT : ROOTN) + t, m);
  Net.on = (pre, sub, f) => HANDLERS.push({ pre, sub, f });
  Net.pub = (suffix, obj, retain) => sendAll(ROOTN + suffix, Object.assign({ q: ++q }, obj), retain);
  Net.me = () => me;
  Net.peerOnline = w => !!(Net.peers[w] && Net.peers[w].online);
  Net.chat = function (text) {
    text = String(text).slice(0, 60); if (!text.trim()) return;
    G.onChat && G.onChat(me, text);
    if (Net.started && !Net.off) sendAll(ROOT + 'chat', { q: ++q, w: me, t: text }, false);
  };
  Net.edit = function (x, y, z, v) {
    const k = x + ',' + y + ',' + z, r = rkOf(x, z); Net.myEd[k] = v; edVer++; edQ.push([x, y, z, v]);
    let s = regions().get(r); if (!s) idx.set(r, s = new Set()); s.add(k); markReg(r);
  };
  Net.dirty = () => { profDirty = true; };
  let sentPop = -1, sentSt = -1;
  Net._fake = c => { clients[0] = c; todo[0] = new Set(regions().keys()); sentAt[0] = {}; Net.up = 1; }; // 점검용 가짜 서버
  Net.update = function (dt) {
    // 친구 움직임 부드럽게
    const now = performance.now();
    for (const w in Net.peers) {
      const p = Net.peers[w]; if (!p.mesh) continue;
      if (p.online && now - p.last > 15000) { p.online = false; p.mesh.visible = false; G.toast(NAMES[w] + '가 나갔어요'); }
      const k = Math.min(1, dt * 8); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.z += (p.tz - p.z) * k;
      p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.y = p.yaw + Math.PI;
    }
    if (!Net.started || Net.off) return;
    if (!Net.up) { Net.state = '연결하는 중…'; return; }
    const o = Net.peers[Net.other(me)];
    Net.state = o && o.online ? NAMES[Net.other(me)] + '와 함께 · 접속 중' : NAMES[Net.other(me)] + ' 기다리는 중';
    posT -= dt; if (posT <= 0) { posT = 0.25; sendAll(ROOTN + 'm/' + me, { q: ++q, x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), r: +P.yaw.toFixed(2), h: P.zip && !P.cn ? 1 : 0, c: P.cn | 0, s: P.sit | 0, g: P.pig | 0, v: P.veh | 0 }, false); }
    edT -= dt; if (edT <= 0 && edQ.length) { edT = 0.3; sendAll(ROOTN + 'e/' + me, { q: ++q, e: edQ.splice(0, 400) }, false); }
    regT -= dt; if (regT <= 0) { regT = 0.35; sendRegs(false); }
    profT -= dt;
    if (C.pop !== sentPop || C.stage !== sentSt) profDirty = true; // 인구·단계가 바뀌면 알려요
    if (profDirty && profT <= 0) {
      profT = 2.5; profDirty = false; sentPop = C.pop; sentSt = C.stage;
      sendAll(ROOTN + 'p/' + me, { q: ++q, blds: C.blds.map(b => ({ t: b.t, x: b.x, z: b.z, y: b.y })), pop: C.pop, st: C.stage, pet: G.Fun ? G.Fun.hasPet() : 0, cr: G.Fun ? G.Fun.hasCrown() : 0, fl: G.Fun && G.Fun.myFlag ? G.Fun.myFlag() : null, sk: G.Brain && G.Brain.mySk ? G.Brain.mySk() : null }, true);
    }
  };
})(window.G);
