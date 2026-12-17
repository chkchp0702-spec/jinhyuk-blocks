// J-City — 📖 물고기 도감 창 · 🧺 내 물고기 · 🐾 동물 수첩(explore.js, 12/17) (왕국·창조)
// [도감] 단추를 누르면 열려요. 잡은 물고기는 그림·크기 기록·사는 곳·재미있는 이야기가 보이고, 못 잡은 물고기는 까만 그림자 + 힌트.
// 저장은 fun.js 의 'jc-fish-<누구>' 그대로 읽기만 해요.
window.G = window.G || {};
(function (G) {
  const FD = G.FishDex = {};
  const $ = id => document.getElementById(id);
  let tab = 'dex';
  const pics = [];
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const shade = (c, k) => { const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return `rgb(${r},${g},${b})`; };

  // 물고기 그림을 캔버스에 직접 그려요 (🐟 모양은 몸 색·무늬로 구별, 새우·오징어·문어·꽃게·복어는 그림 글자)
  function draw(i) {
    const f = G.Fun.FISH[i], c = document.createElement('canvas'); c.width = 120; c.height = 80;
    const x = c.getContext('2d');
    if (f.e !== '🐟' && f.e !== '🐠') {
      x.font = '58px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(f.e, 60, 44);
      return c.toDataURL();
    }
    const tall = f.e === '🐠' ? 1.35 : f.n === '메기' ? 0.8 : 1, L = f.n === '메기' || f.n === '연어' ? 1.12 : 1;
    x.save(); x.translate(60, 40);
    // 꼬리
    x.fillStyle = shade(f.c, 0.8); x.beginPath(); x.moveTo(-30 * L, 0); x.lineTo(-52 * L, -18 * tall); x.lineTo(-46 * L, 0); x.lineTo(-52 * L, 18 * tall); x.closePath(); x.fill();
    // 등지느러미
    x.beginPath(); x.moveTo(-10, -16 * tall); x.quadraticCurveTo(2, -32 * tall, 14, -15 * tall); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-6, 15 * tall); x.quadraticCurveTo(2, 24 * tall, 8, 14 * tall); x.closePath(); x.fill();
    // 몸
    const g = x.createLinearGradient(0, -20 * tall, 0, 20 * tall); g.addColorStop(0, shade(f.c, 1.18)); g.addColorStop(0.55, hex(f.c)); g.addColorStop(1, shade(f.c, 1.35));
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 36 * L, 19 * tall, 0, 0, 7); x.fill();
    // 무늬
    if (f.n === '무지개송어') { x.fillStyle = 'rgba(255,110,160,.75)'; x.fillRect(-30, -3, 58, 6); x.fillStyle = 'rgba(40,60,40,.5)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(-24 + k * 6, -9 + (k % 2) * 3, 1.6, 0, 7); x.fill(); } }
    if (f.n === '파랑 열대어') { x.fillStyle = '#ffd23a'; x.beginPath(); x.ellipse(-14, 0, 6, 22, 0, 0, 7); x.fill(); x.fillStyle = '#1b2a6b'; x.fillRect(-36, -2, 14, 4); }
    if (f.n === '금붕어') { x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-6, 8, 14, 6, 0, 0, 7); x.fill(); }
    if (f.n === '황금 잉어') { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.4; for (let k = -2; k <= 2; k++) for (let j = -1; j <= 1; j++) { x.beginPath(); x.arc(k * 8 - 2, j * 8, 4, 0.3, 2.8); x.stroke(); } }
    if (f.n === '연어') { x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(0, 9, 30, 6, 0, 0, 7); x.fill(); }
    // 아가미·눈·입
    x.strokeStyle = shade(f.c, 0.65); x.lineWidth = 2; x.beginPath(); x.arc(18 * L, 0, 11 * tall, -1.1, 1.1); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(25 * L, -5 * tall, 5.5, 0, 7); x.fill();
    x.fillStyle = '#111'; x.beginPath(); x.arc(26.5 * L, -5 * tall, 3, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(27.5 * L, -6.3 * tall, 1.1, 0, 7); x.fill();
    if (f.n === '메기') { x.strokeStyle = '#2a2a30'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(35 * L, 2); x.quadraticCurveTo(46, 6, 50, 16); x.moveTo(35 * L, 3); x.quadraticCurveTo(44, 12, 42, 22); x.stroke(); }
    // 반짝
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-4, -10 * tall, 14, 3.5, -0.1, 0, 7); x.fill();
    x.restore();
    return c.toDataURL();
  }
  const pic = i => pics[i] || (pics[i] = draw(i));

  function render() {
    const F = G.Fun, FISH = F.FISH, fd = F.fishData(); if (!fd) return;
    const N = FISH.length, found = fd.d.reduce((a, b) => a + b, 0), total = fd.c.reduce((a, b) => a + b, 0);
    $('fdTabs').innerHTML = `<button data-tab="dex" class="${tab === 'dex' ? 'on' : ''}">📖 도감 ${found}/${N}</button><button data-tab="mine" class="${tab === 'mine' ? 'on' : ''}">🧺 내 물고기 ${total}마리</button>` +
      (G.Explore ? `<button data-tab="ani" class="${tab === 'ani' ? 'on' : ''}">🐾 동물 수첩 ${G.Explore.count()}/${G.Explore.ANI.length}</button>` : '');
    if (tab === 'ani' && G.Explore) { $('fdBody').innerHTML = G.Explore.html(); return; }
    const bar = `<div class="fdbar"><i style="width:${Math.round(found / N * 100)}%"></i><span>${found === N ? '🎉 도감 완성!' : '모은 물고기 ' + found + ' / ' + N}</span></div>`;
    const dishes = i => G.Brain && G.Brain.usesFish ? G.Brain.usesFish(i).map(d => d.e + ' ' + d.n).join(' · ') : '';
    if (tab === 'dex') {
      $('fdBody').innerHTML = bar + '<div class="fdgrid">' + FISH.map((f, i) => {
        const on = fd.d[i], st = '<em class="st">' + '★'.repeat(f.r) + '<s>' + '★'.repeat(3 - f.r) + '</s></em>';
        if (!on) return `<div class="fdc no"><img src="${pic(i)}" alt=""><b>??? ${st}</b><small>사는 곳: ${f.home}</small><small class="hint">아직 못 잡았어요</small></div>`;
        const ds = dishes(i);
        return `<div class="fdc"><img src="${pic(i)}" alt="${f.n}"><b>${f.n} ${st}</b>
          <small class="rec">잡은 수 <u>${fd.c[i]}</u>마리 · 최고 <u>${fd.s[i] ? fd.s[i] + 'cm' : '-'}</u></small>
          <small>📍 ${f.home} · 📏 ${f.sz[0]}~${f.sz[1]}cm</small><small class="fact">💡 ${f.fact}</small>${ds ? `<small class="dish">🍳 ${ds}</small>` : ''}</div>`;
      }).join('') + '</div>';
    } else {
      const own = FISH.map((f, i) => [f, i]).filter(([f, i]) => fd.c[i] > 0);
      const can = G.Brain && G.Brain.DISH ? G.Brain.DISH.filter((d, k) => G.Brain.canMake(k)) : [];
      $('fdBody').innerHTML = own.length
        ? `<p class="gh">지금 가진 물고기 <b>${total}</b>마리 · 지금까지 낚은 물고기 <b>${fd.t || total}</b>마리</p><div class="fdmine">` +
          own.map(([f, i]) => `<div class="fdm"><img src="${pic(i)}" alt=""><b>${f.n}</b><span>×${fd.c[i]}</span>${fd.s[i] ? `<small>🏆 ${fd.s[i]}cm</small>` : ''}</div>`).join('') + '</div>' +
          `<p class="gh">🍳 지금 냄비에서 만들 수 있는 요리: ${can.length ? can.map(d => d.e + ' ' + d.n).join(' · ') : '아직 없어요 (재료를 더 모아요)'}</p>`
        : `<p class="gh fdempty">아직 물고기가 없어요 🎣<br>물을 바라보면 [🎣 낚시] 단추가 나와요!</p>`;
    }
  }
  FD.open = function (tb) { tab = tb || 'dex'; render(); $('fishDex').hidden = false; if (document.exitPointerLock) document.exitPointerLock(); };
  FD.close = () => { $('fishDex').hidden = true; };
  FD.refresh = () => { if (!$('fishDex').hidden) render(); };

  $('bDex').addEventListener('click', e => { e.stopPropagation(); $('fishDex').hidden ? FD.open() : FD.close(); });
  $('fishDex').addEventListener('pointerdown', e => e.stopPropagation());
  $('fishDex').addEventListener('click', e => {
    e.stopPropagation();
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); $('fishDex').scrollTop = 0; }
  });
  $('fdClose').addEventListener('click', e => { e.stopPropagation(); FD.close(); });
})(window.G);
