/* 말랑숲 대소동 - 시작 화면 무대: 등장 애니메이션, 가만히 있을 때의 움직임, 버튼 반응 */
(() => {
  'use strict';
  const V = '5', W = [['kong', 1], ['pong', 1], ['danpung', 1], ['mochi', -1], ['ikki', -1], ['bori', -1]], TITLE = '말랑숲 대소동', R = Math.random;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, sfx = (k, n) => window.SFX && SFX(k, n), run = h => `img/run_${h}.webp?v=${V}`;
  let root = null, an = [], tm = [], busy = 0, seen = 0, idle = 0, me = null;
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
  const html = () => `<div class="hs"><div class="sc"><img class="bgd" src="img/stage.webp?v=${V}" alt=""><div class="trw"><div class="tr"><img src="img/train.webp?v=${V}" alt=""><i></i><i></i><i></i><i></i></div></div></div>${Array.from({ length: 16 }, () => `<b class="ff" style="left:${R() * 100 | 0}%;top:${20 + R() * 60 | 0}%;animation-delay:${-R() * 9}s;animation-duration:${6 + R() * 6}s"></b>`).join('')}<div class="fl"></div></div>
    <button class="ck" aria-label="먹구름 대왕"><span><img src="${MD.look('cloudking', 0, '')}" alt=""></span></button><div class="logo"><h1 aria-label="${TITLE}">${[...TITLE].map((c, i) => c === ' ' ? ' ' : `<span class="${i < 3 ? 'y' : ''}" aria-hidden="true">${c}</span>`).join('')}</h1><p>어떻게 놀까요?</p></div>
    <div class="cast">${W.map(([h], i) => `<button class="ca c${i}" data-h="${h}" aria-label="숲 친구"><span class="mv"><span class="br"><img src="${face(h, 0)}" alt=""></span></span></button>`).join('')}</div>`;
  const face = (h, p) => MD.look(h, p, me && me.wear ? me.wear(h) : ''), at = (ms, f) => tm.push(setTimeout(f, ms));
  const pose = (e, p) => { const i = e.querySelector('img'), h = e.dataset.h; i.src = p === 'run' ? run(h) : face(h, p); };
  const go = (e, k, o) => { const a = e.animate(k, Object.assign({ fill: 'both', easing: 'ease-out' }, o)); an.push(a); return a; };
  // 통통 뛰기: 웅크렸다 뛰고 눌렸다 돌아온다
  const hop = (e, h, d) => e.querySelector('.br').animate([{ transform: 'scale(1.1,.86)', offset: .12 }, { transform: `translateY(-${h || 22}%) scale(.95,1.07)`, offset: .45 }, { transform: 'scale(1.12,.86)', offset: .78 }, { transform: 'none' }], { duration: d || 620, easing: 'ease-in-out' });
  function cheer(e, p, ms) { if (!e || busy) return; pose(e, p == null ? 1 : p); hop(e); clearTimeout(e.t); e.t = setTimeout(() => root && pose(e, 0), ms || 950); }
  function dust(e) { for (let i = 0; i < 5; i++) { const d = document.createElement('i'); d.className = 'du'; e.append(d); d.animate([{ transform: 'translate(-50%,0) scale(.4)', opacity: .9 }, { transform: `translate(${-50 + (R() - .5) * 420}%,${-60 - R() * 120}%) scale(1.3)`, opacity: 0 }], { duration: 480 + R() * 200, easing: 'ease-out' }).onfinish = () => d.remove(); } }
  // 별가루: 화면이 바뀌어도 남도록 body에 붙인다
  function stars(x, y, n, far) { if (calm()) return; for (let i = 0; i < n; i++) { const s = document.createElement('i'), a = R() * 7, r = (far || 70) * (.5 + R() * .7); s.className = 'sp'; s.textContent = '★'; s.style.cssText = `left:${x}px;top:${y}px;color:${['#ffd95c', '#ff9ab0', '#9be0ff', '#fff'][i % 4]};font-size:${12 + R() * 14}px`; document.body.append(s); s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r}px)) scale(1) rotate(${R() * 300}deg)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.2}px),calc(-50% + ${Math.sin(a) * r * 1.2 + 40}px)) scale(.2) rotate(400deg)`, opacity: 0 }], { duration: 560 + R() * 260, easing: 'ease-out' }).onfinish = () => s.remove(); } }
  const mid = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  const btns = () => qa('nav button,.row button,.row .btn,.pu');
  function train(d) { const t = q('.tr'); t.animate([{ left: '-58%' }, { left: '106%', offset: .62 }, { left: '106%' }], { duration: 15000, delay: d, iterations: Infinity, fill: 'both' }); }
  function rest() { // 모두 제자리에서 쉬는 상태
    busy = 0; root.classList.remove('intro'); root.classList.add('ready'); clearInterval(idle); const mine = root; idle = setInterval(() => { if (!mine.isConnected || !mine.querySelector('.cast')) return clearInterval(idle); if (document.hidden) return; const c = mine.querySelectorAll('.ca'); cheer(c[R() * c.length | 0], 1); }, 2100);
  }
  function skip() { if (!busy) return; tm.forEach(clearTimeout); tm = []; an.forEach(a => { try { a.finish(); } catch (e) {} }); qa('.ca').forEach(e => { e.classList.remove('rn'); pose(e, 0); }); q('.ck img').src = MD.look('cloudking', 0, ''); rest(); }

  // 이야기가 있는 등장: 기차가 지나가고 → 친구들이 양쪽에서 달려 나오고 → 대왕이 번개와 함께 나타나 모두 놀라고 → 제목이 대왕을 밀어내고 → 모두 환호, 버튼 등장
  function intro() {
    busy = 1; root.classList.add('intro'); const w = innerWidth, C = qa('.ca'), k = q('.ck'), L = qa('.logo h1 span'), all = p => C.forEach(e => pose(e, p));
    go(q('.hs'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); go(q('.sc'), [{ scale: 1.14 }, { scale: 1 }], { duration: 3400, easing: 'cubic-bezier(.2,.7,.2,1)' }); train(-900); at(250, () => sfx('horn'));
    [2, 3, 1, 4, 0, 5].forEach((i, n) => { const e = C[i], d = W[i][1], t0 = 250 + n * 170, ms = 900, r = e.getBoundingClientRect(), far = d > 0 ? -(r.right + 60) : w - r.left + 60; e.style.setProperty('--d', d); e.classList.add('rn'); pose(e, 'run');
      go(e.querySelector('.mv'), [{ transform: `translateX(${far}px)`, easing: 'linear' }, { transform: `translateX(${d * 14}px)`, offset: .84, easing: 'ease-out' }, { transform: 'none' }], { duration: ms, delay: t0 }); at(t0 + ms * .8, () => { e.classList.remove('rn'); pose(e, 1); dust(e); hop(e, 16, 480); sfx('step'); }); at(t0 + ms + 420, () => pose(e, 0)); });
    const b = 2350; // 대왕 등장
    go(k, [{ transform: 'translate(60%,-260%) scale(.6)' }, { transform: 'translate(0,14%) scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: b, easing: 'ease-in' });
    at(b + 330, () => { q('.ck img').src = MD.look('cloudking', 1, ''); sfx('boom'); all(2); C.forEach(e => hop(e, 12, 420)); }); go(q('.fl'), [{ opacity: 0 }, { opacity: .85, offset: .1 }, { opacity: .1, offset: .3 }, { opacity: .6, offset: .45 }, { opacity: 0 }], { duration: 480, delay: b + 320 });
    const t = b + 1000; // 제목
    L.forEach((e, i) => { go(e, [{ transform: 'translateY(-420%) rotate(-18deg) scale(1.5)', opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(8%) scale(1.22,.74)', opacity: 1, offset: .55 }, { transform: 'translateY(-16%) scale(.92,1.12)', offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: t + i * 95 }); at(t + i * 95 + 280, () => { sfx('pop', i + 1); stars(...mid(e), 3, 60); }); });
    const u = t + 760; at(t + 560, () => { q('.ck img').src = MD.look('cloudking', 2, ''); sfx('hurt'); }); go(k, [{ transform: 'none' }, { transform: 'translate(24%,-20%) rotate(26deg)', offset: .3 }, { transform: 'translate(8%,6%) rotate(-10deg)', offset: .65 }, { transform: 'none' }], { duration: 900, delay: t + 540, composite: 'add' });
    at(u, () => { all(1); C.forEach((e, i) => setTimeout(() => root && hop(e, 26, 640), i * 60)); sfx('win'); const m = mid(q('.logo h1')); stars(m[0] - 160, m[1], 10, 170); stars(m[0] + 160, m[1], 10, 170); }); at(u + 1250, () => { all(0); q('.ck img').src = MD.look('cloudking', 0, ''); });
    go(q('.logo p'), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: u + 80 }); rise(u + 150, 55); at(u + 1450, rest);
  }
  function rise(t, g) { btns().forEach((e, i) => { go(e, [{ transform: 'translateY(90px) scale(.6)', opacity: 0 }, { transform: 'translateY(-9px) scale(1.05)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 430, delay: t + i * g, fill: 'backwards' }); if (busy) at(t + i * g + 120, () => sfx('step')); }); }
  function quick() { train(-3000); qa('.ca').forEach((e, i) => go(e.querySelector('.mv'), [{ transform: 'translateY(40%) scale(.5)', opacity: 0 }, { transform: 'translateY(-8%) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 45 })); rise(60, 25); rest(); }

  // 버튼에 올리거나 누르면 어울리는 친구들이 반응한다
  const PAL = { story: [2], ai: ['ck', 5], net: [1, 2], coop: [0, 1, 2, 3, 4, 5, 'ck2'], score: [4], two: [3, 4], rank: [0], shop: [3], ach: [5] };
  function react(k) { (PAL[k] || []).forEach((c, i) => setTimeout(() => { if (!root || !root.isConnected || busy) return; if (c === 'ck' || c === 'ck2') cloud(c === 'ck' ? 1 : 2); else cheer(qa('.ca')[c]); }, i * 45)); }
  function cloud(p) { const k = q('.ck'); if (!k) return; const i = k.querySelector('img'); i.src = MD.look('cloudking', p, ''); k.firstChild.animate([{ transform: 'scale(1.12,.9)' }, { transform: 'translateY(-10%) scale(.96,1.08) rotate(5deg)' }, { transform: 'none' }], 480); clearTimeout(k.t); k.t = setTimeout(() => { i.src = MD.look('cloudking', 0, ''); }, 950); }

  async function start(el, who) {
    root = el; me = who; tm.forEach(clearTimeout); tm = []; an = []; busy = 0; clearInterval(idle); const mine = el; el.classList.remove('ready');
    q('.cast').onclick = e => { const c = e.target.closest('.ca'); if (!c || busy) return; cheer(c); sfx('pop', 1 + R() * 6 | 0); stars(...mid(c), 6); };
    q('.ck').onclick = () => { if (busy) return; cloud(1); sfx('boom'); q('.fl').animate([{ opacity: .7 }, { opacity: 0 }], 260); qa('.ca').forEach((c, i) => setTimeout(() => cheer(c, 2, 700), i * 35)); };
    let hv = ''; el.onpointerover = e => { const b = e.target.closest('nav button'), k = b ? b.dataset.a.replace('mode:', '') : ''; if (k && k !== hv && e.pointerType === 'mouse') react(k); hv = k; };
    el.onpointermove = e => { if (e.pointerType !== 'mouse') return; el.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); el.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3)); };
    el.addEventListener('pointerdown', () => skip()); if (who && who.wear) Promise.all(MC.HEROES.map(h => who.wear(h.id) && MD.prep(h.id, who.wear(h.id)))).then(() => mine.isConnected && mine === root && !busy && qa('.ca').forEach(c => pose(c, 0)));
    if (calm()) return rest(); if (seen) return quick(); seen = 1; el.classList.add('hold');
    const U = ['img/stage.webp?v=' + V, 'img/train.webp?v=' + V, ...W.flatMap(([h]) => [run(h), face(h, 0), face(h, 1), face(h, 2)]), ...[0, 1, 2].map(p => MD.look('cloudking', p, ''))].map(s => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = s; }));
    await Promise.race([Promise.all([...U, document.fonts ? document.fonts.load('40px Jua') : 0].map(p => Promise.resolve(p).catch(() => 0))), new Promise(r => setTimeout(r, 5000))]); if (!mine.isConnected || !mine.querySelector('.hs')) return; el.classList.remove('hold'); intro();
  }
  addEventListener('keydown', () => skip());
  // 게임 전체 버튼: 누른 자리에서 별이 튄다
  addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button,.btn'); if (!b || b.disabled || busy || b.closest('.cast') || b.closest('#hud') || b.classList.contains('ck')) return; stars(e.clientX, e.clientY, 7, 60); }, true);
  window.HS = { html, start, get busy() { return busy; }, skip, done: () => { seen = 1; } };
})();
