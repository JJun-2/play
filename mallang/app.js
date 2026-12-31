/* 말랑숲 대소동 - 화면 전환, 경기 진행, 이야기, 친구 대전 */
(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const { ITEMS, HEROES, KINDS, KNAME, VS, ULT, EVT } = MC, KEY = 'mallang1', V = '4';
  const ST = Object.assign({ name: '', hero: 'danpung', stars: {}, end: 0, m: .5, s: .8, calm: 0, auto: 0, seen: {}, w: 0, l: 0, lv: 0, game: 'pang', bo: 1, mode: 'ai', rec: {}, sh: {}, ends: {}, top: {}, fr: [], n: {}, ach: {}, bonus: 0, spent: 0, own: [], hat: '', face: '', back: '', tile: '', fx: '', bg: '', title: '', clv: 0, cw: 'ai', co: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  if (!ST.game || !(KNAME[ST.game] || ST.game === 'all')) ST.game = 'pang'; if (typeof ST.sh !== 'object') ST.sh = {}; // 예전 저장분 맞추기
  // 모자·안경·등 장식은 캐릭터마다 따로(ST.wear[캐릭터]). ST.hat 등은 지금 고른 캐릭터의 것을 읽고 쓴다. 옛 저장분은 고르고 있던 캐릭터가 입는다
  if (!ST.wear || typeof ST.wear !== 'object') ST.wear = { [ST.hero]: { hat: ST.hat, face: ST.face, back: ST.back } };
  ['hat', 'face', 'back'].forEach(k => Object.defineProperty(ST, k, { enumerable: true, configurable: true, get: () => (ST.wear[ST.hero] || {})[k] || '', set: v => { (ST.wear[ST.hero] = ST.wear[ST.hero] || {})[k] = v; } }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} };
  const H = id => HEROES.find(h => h.id === id) || HEROES[0], pic = (id, p) => `img/${id}${p || 0}.webp?v=${V}`, ART = ['ice', 'cloud', 'mix', 'prank', 'look', 'shield', 'clean', 'hammer'];
  const ico = (i, c) => `<i class="ti ${c || ''}" style="background-position:${(i % 8) / 7 * 100}% ${(i / 8 | 0) / 3 * 100}%"></i>`, itemIco = k => ico(24 + ART.indexOf(k === 'junk' ? 'prank' : k));
  const KI = { pang: 0, pair: 14, train: 1, all: 10 }, KD = { pang: '같은 친구 셋을 나란히 놓아 터뜨리고, 노란 별먼지를 모두 지우세요.', pair: '같은 그림 둘을 두 번 이하로 꺾이는 길로 이어 모두 없애세요.', train: '길이 트인 친구를 눌러 같은 색 열차에 태우세요. 빈자리는 위 친구들이 떨어져 채워요. 대기 자리는 5칸!' };
  const HOW = {
    pang: ['옆 친구와 자리를 바꿔 <b>같은 친구 3명</b>을 나란히 놓아요.', '<b>노란 별먼지</b> 위에서 터뜨리면 지워져요. 다 지우면 승리!', '4명은 줄 청소, ㄱ·T 모양은 폭탄, 5명은 무지개 별이 생겨요.'],
    pair: ['<b>같은 그림 둘</b>을 차례로 눌러요.', '빈 길로 이어지고 <b>꺾이는 곳이 2번 이하</b>면 사라져요. 판 바깥으로 돌아가도 돼요.', '이을 짝이 없으면 저절로 섞여요.'],
    train: ['밝게 보이는 친구는 <b>위쪽 문까지 길이 트인 친구</b>예요. 눌러서 내보내요.', '<b>맨 앞 열차와 같은 색</b>이면 타고, 다르면 대기 자리(5칸)에 서요. 3명이 타면 출발!', '친구가 빠지면 <b>위에 있던 친구들이 아래로 떨어져요</b>. 대기 자리가 꽉 차 막히면 모두 판으로 돌아가니 다음 열차 색을 미리 보세요.']
  };
  const LV = ['쉬움', '보통', '어려움', '대왕급'], EMO = ['😜', '😭', '😡', '👍', '🔥', '🙏'];
  const ui = $('#ui'), hud = $('#hud'), bg = $('#bg'), over = $('#over'); let scr = '', leave = null, clk = 0, M = null, last = performance.now();
  const setBg = n => { bg.style.backgroundImage = `url(img/${n}.webp?v=${V})`; };
  const show = (name, html, back) => { scr = name; leave = back || null; hud.hidden = true; over.hidden = true; ui.hidden = false; ui.className = 'scr ' + name; ui.innerHTML = html; ui.scrollTop = 0; document.body.dataset.scr = name; MV.sleep(true); };
  const pop = html => { over.innerHTML = `<div class="card">${html}</div>`; over.hidden = false; const b = $('button.main', over); b && b.focus({ preventScroll: true }); };
  const on = (root, map) => { root.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; SFX('ui'); const [k, v] = b.dataset.a.split(':'); map[k] && map[k](v, b, e); }; };
  let tt; const toast = (s, ms) => { const t = $('#toast'); t.innerHTML = s; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', ms || 2000); };
  // ───────── 업적·칭호·별 ─────────
  const allStars = () => Object.values(ST.stars).reduce((a, b) => a + b, 0), purse = () => allStars() + ST.bonus - ST.spent;
  const achX = () => ({ e: ST.ends, star: Object.keys(ST.stars).reduce((a, k) => a + (k.includes(':') ? ST.stars[k] : 0), 0), kinds: KINDS.filter(k => best(k)).length, top: Math.max(...KINDS.map(best)) });
  const add = (k, n) => { ST.n[k] = (ST.n[k] || 0) + (n || 1); }, peak = (k, n) => { ST.n[k] = Math.max(ST.n[k] || 0, n || 0); }, news = []; let nt = 0;
  function check() { const x = achX(); let got = 0; MD.ACH.forEach(a => { if (ST.ach[a.id] || (a.v(ST.n, x) || 0) < a.goal) return; ST.ach[a.id] = day(); ST.bonus += a.star; if (!ST.title) ST.title = a.id; news.push(a); got = 1; }); if (got) { save(); tell(); } }
  function tell() { if (nt || !news.length) return; const a = news.shift(), e = $('#ach'); e.innerHTML = `<i>🏅</i><p><small>업적 달성! 칭호를 얻었어요</small><b>${a.title}</b></p><em>★ +${a.star}</em>`; e.className = 'on'; SFX('item'); nt = setTimeout(() => { e.className = ''; nt = setTimeout(() => { nt = 0; tell(); }, 350); }, 2600); }
  function count(ev) { ev.forEach(e => { if (e.t === 'pop') { if (e.boom.length) add('boom', e.boom.length); peak('cb', e.combo); } else if (e.t === 'link') { add('link'); peak('cb', e.combo); } else if (e.t === 'leave') add('train'); else if (e.t === 'end') peak('cb', e.combo); }); check(); }
  const look = (s, p) => MD.look(s.hero, p, s.hat || ''), wearOf = h => MD.outfit(ST.wear[h]), me = () => ({ hero: ST.hero, hat: wearOf(ST.hero) }), chip = id => MD.title(id) ? `<u>${MD.title(id)}</u>` : '', starTag = () => `<span class="pu">★ ${num0(purse())}</span>`;
  const myName = () => ST.name || H(ST.hero).name;

  // ───────── 첫 화면: 방식을 고르고 → 게임을 고른다 ─────────
  const CARD = { pang: ['bg0', 'danpung', '셋을 맞춰 터뜨리기'], pair: ['bg1', 'mochi', '같은 그림 둘 잇기'], train: ['bg2', 'pong', '같은 색 열차에 태우기'] }, gname = k => k === 'all' ? '삼종 경기' : KNAME[k], starsOf = k => Object.keys(ST.stars).reduce((a, q) => a + (q.startsWith(k + ':') ? ST.stars[q] : 0), 0), recOf = k => { const q = ST.rec[k] || [0, 0]; return `${q[0]}승 ${q[1]}패`; };
  const MODE = { story: ['이야기', '게임마다 다른 이야기'], ai: ['AI 대전', '혼자서 연습과 승부'], net: ['친구와 대전', '온라인 1:1'], coop: ['협동전', '함께 대왕 잡기'], score: ['기록 도전', '2분 점수 랭킹'], two: ['둘이서 한 화면', '터치·키보드'] };
  const best = k => (ST.top[k] && ST.top[k][0] ? ST.top[k][0].s : 0), num0 = n => Number(n).toLocaleString('ko-KR');
  function home() {
    NET.close(); drop(); M = null; bg.style.backgroundImage = 'none'; BGM('home'); const I = { story: ico(11), ai: ico(1), net: ico(0), coop: itemIco('cloud'), score: ico(10), two: ico(14) }, big = k => `<button class="big ${k === 'two' ? 'duo' : k}" data-a="mode:${k}">${I[k]}<b>${MODE[k][0]}</b><small>${MODE[k][1]}</small></button>`;
    show('home', HS.html() + `<nav>${Object.keys(MODE).map(big).join('')}</nav><div class="row"><button class="rank" data-a="rank">🏆 랭킹</button><button class="shop" data-a="shop">🎩 별 상점</button><button class="achb" data-a="ach">🏅 업적 ${Object.keys(ST.ach).length}/${MD.ACH.length}</button><button data-a="help">놀이 방법</button><button data-a="opt">설정</button><button data-a="full">전체 화면</button><a class="btn" href="../">게임방으로</a></div>${starTag()}`);
    // 눌리는 움직임이 보이도록 잠깐 뒤에 넘어간다
    const wait = f => (v, b) => { if (b.classList.contains('hit')) return; b.classList.add('hit'); setTimeout(() => { if (scr === 'home' && b.isConnected) f(v); }, 170); };
    on(ui, { mode: wait(pick), shop: wait(() => shop('hat')), ach: wait(achs), rank: wait(() => rank()), help: wait(() => help()), opt, full }); HS.start(ui, Object.assign(me(), { wear: wearOf }));
  }
  // 고른 방식에서 할 게임 고르기. 플레이 중 '게임 바꾸기'로도 이 화면에 온다
  function pick(mode) {
    ST.mode = mode; save(); NET.close(); drop(); M = null; setBg('stage'); BGM('home'); const vs = mode === 'ai' || mode === 'net' || mode === 'two';
    show('pick', top(MODE[mode][0] + ' · 게임 고르기') + `<nav>${KINDS.map(k => gcard(k, mode === 'story' ? `★ ${starsOf(k)} / 72` : mode === 'coop' ? ST.co[k] ? `${LV[ST.co[k] - 1]} 성공!` : '아직 도전 전' : mode === 'score' ? best(k) ? `최고 ${num0(best(k))}점` : '아직 기록 없음' : recOf(k))).join('')}</nav><div class="row">${vs ? '<button class="tri" data-a="game:all">삼종 경기<small>세 게임 섞어 3판 2선승</small></button>' : ''}${mode === 'net' || mode === 'coop' ? '<button data-a="join">받은 코드로 들어가기</button>' : ''}${mode === 'score' ? '<button data-a="rank">랭킹 보기</button>' : ''}<button data-a="help">놀이 방법</button></div>`, home);
    on(ui, { back: home, game: k => play(mode, k), join: () => netHome(), rank: () => rank(), help: () => help(hub) });
  }
  const gcard = (k, info) => `<button class="gc" data-a="game:${k}" style="background-image:linear-gradient(rgba(35,20,50,.05) 35%,rgba(35,20,50,.88) 78%),url(img/${CARD[k][0]}.webp?v=${V})"><img src="${pic(CARD[k][1], 1)}" alt=""><b>${KNAME[k]}</b><small>${CARD[k][2]}</small><em>${info}</em></button>`;
  const hub = () => pick(ST.mode);
  function play(mode, k) { ST.mode = mode; ST.game = k; save(); ({ story: map, ai: () => setup('ai'), coop: setupCo, two: () => setup('two'), net: () => netHome(), score: scoreHome })[mode](); }
  // 플레이 중 언제든 다른 게임으로
  function swap() {
    const m = M; if (!m || (m.mode !== 'net' && !over.hidden && !m.over)) return; if (m.mode === 'net') return askSwap(); m.pause = 1; const vs = m.mode !== 'story' && m.mode !== 'score' && !m.co;
    pop(`<h2>게임 바꾸기</h2><p>지금 판은 끝나고 고른 게임으로 넘어가요.</p><div class="sw">${KINDS.map(k => `<button data-a="game:${k}" class="${ST.game === k ? 'on' : ''}"><img src="${pic(CARD[k][1], 1)}" alt=""><b>${KNAME[k]}</b></button>`).join('')}</div>${vs ? '<button data-a="game:all">삼종 경기</button>' : ''}<button class="main" data-a="on">하던 게임 계속</button><button data-a="mode">다른 방식 고르기</button>`);
    on(over, { on: resume, game: k => { const md = m.co ? 'coop' : m.mode; drop(); M = null; play(md, k); }, mode: home });
  }

  // ───────── 기록 도전과 랭킹 (서버 없이: 내 기록은 이 기기에, 친구 기록은 도전장 링크와 온라인 만남으로 모은다) ─────────
  const LIMIT = 120, day = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, dseed = k => (day() * 31 + KINDS.indexOf(k) * 7) >>> 0;
  async function scoreHome() {
    const k = ST.game === 'all' ? (ST.game = 'pang') : ST.game, D = (ST.top[k] || []).filter(q => q.d === day() && q.o).map(q => q.s)[0]; setBg(CARD[k][0]);
    const T = ST.top[k] || [], b0 = best(k), up = ST.fr.filter(f => f.b[k] > b0).sort((a, b) => a.b[k] - b.b[k])[0], aim = up ? up.b[k] : [5000, 10000, 15000, 20000, 30000, 40000, 50000].find(v => v > b0) || Math.ceil((b0 + 1) / 10000) * 10000, now = new Date(), hrs = 24 - now.getHours(), pct = Math.min(100, Math.round(b0 / aim * 100));
    await MD.prep(ST.hero, me().hat);
    show('setup', top('기록 도전 · ' + KNAME[k], '<button data-a="rank">랭킹</button>') + `<div class="body"><div class="chips tabs">${KINDS.map(q => `<button class="${q === k ? 'on' : ''}" data-a="tab:${q}">${KNAME[q]}</button>`).join('')}</div>
      <div class="two try"><section><div class="th"><img src="${look(me(), 0)}" alt=""><div><h3>📅 오늘의 문제</h3><small>${now.getMonth() + 1}월 ${now.getDate()}일 · 새 문제까지 약 ${hrs}시간</small></div></div><p>오늘은 모두에게 같은 문제가 나와요. 친구와 점수를 겨뤄 보세요.</p><b class="rec">${D ? `오늘 내 기록 ${num0(D)}점` : '오늘은 아직 도전하지 않았어요'}</b><button class="main" data-a="go:1">오늘의 문제 도전</button></section>
      <section><div class="th"><img src="${look(me(), 1)}" alt=""><div><h3>🎲 자유 도전</h3><small>할 때마다 새로운 문제</small></div></div><p>2분 동안 몇 점까지 갈 수 있는지 마음껏 도전해요.</p><b class="rec">${b0 ? `내 최고 기록 ${num0(b0)}점` : '첫 기록을 남겨 보세요'}</b><button class="main" data-a="go:0">자유 도전</button></section></div>
      <div class="two try"><section><h3>🏆 내 기록 순위</h3>${T.length ? `<ol>${T.slice(0, 3).map((q, i) => `<li><i>${['🥇', '🥈', '🥉'][i]}</i><img src="${pic(q.h)}" alt=""><b>${num0(q.s)}점</b><small>${(q.d / 100 | 0) % 100}/${q.d % 100}${q.o ? ' · 오늘의 문제' : ''}</small></li>`).join('')}</ol>` : '<p>아직 기록이 없어요. 첫 점수가 여기에 올라가요!</p>'}<div class="aim"><span>다음 목표 <b>${up ? esc(up.n) + ' ' : ''}${num0(aim)}점</b></span><div><i style="width:${pct}%"></i></div></div></section>
      <section><h3>✨ 점수 얻는 법</h3><ul><li>끊기지 않고 이어 풀수록 점수가 커져요</li><li>8번 이어 풀면 피버! 6초 동안 점수 두 배</li><li>판을 다 풀면 +1,000점, 바로 다음 판으로</li><li>도움 아이템으로 막힌 곳을 뚫어요</li></ul></section></div>
      <h3>함께할 친구</h3>${heroCards(ST.hero)}</div>`, hub);
    on(ui, { back: hub, rank: () => rank(k, scoreHome), tab: q => { ST.game = q; save(); scoreHome(); }, hero: (v, b) => { ST.hero = v; mark(b); save(); MD.prep(v, me().hat).then(() => $$('.th img', ui).forEach((e, p) => e.src = look(me(), p))); }, go: v => attack(k, +v ? dseed(k) : Math.random() * 1e9 | 0, +v) });
  }
  const attack = (k, seed, daily, goal) => begin({ mode: 'score', solo: 1, kinds: [k], seed: seed || 1, limit: LIMIT, daily, goal, sides: [{ hero: ST.hero, name: myName() }] });
  // 터뜨린 수·이어 풀기·판 완성으로 점수를 매긴다
  function points(i, ev) { const m = M, b = m.sides[i].b; if (m.mode === 'score' ? i : !m.co || !b) return; gain(i, MC.points(ev, b.fx.fever > clk)); }
  function gain(i, n) { const m = M; if (!n) return; if (m.co) m.co.dm[i] += n; else if (m.mode === 'score' && !i) { m.score += n; showScore(); } }
  function showScore() { const m = M, e = $('#sc'); if (!e) return; e.textContent = num0(m.score) + '점'; if (m.goal && !m.beat && m.score > m.goal.s) { m.beat = 1; SFX('item'); toast(`${esc(m.goal.n)}의 기록을 넘었어요!`); } }
  // 판을 다 풀면 보너스를 받고 바로 다음 판
  function nextBoard(i) {
    const m = M, s = m.sides[i], o = s.b, S = MV.scene(), c = s.v.center(), n = m.co ? 600 : 1000; gain(i, n); if (!i) { m.boards++; SFX('win'); } s.bn = (s.bn || 0) + 1; S.say(c[0], c[1], '완성! +' + n, 90 * S.dpr * (s.mk ? .55 : 1));
    setTimeout(() => { if (M !== m || m.over) return; const b = MC.make(Object.assign({ kind: m.k, seed: (m.seed + s.bn * 104729) >>> 0, hero: s.hero, solo: m.solo, coop: m.co ? 1 : 0 }, VS[m.k])); ['gauge', 'offers', 'shots', 'combo', 'best', 'uv', 'fevers', 'qn'].forEach(q => b[q] = o[q]); ['fever', 'look', 'shield', 'safe', 'quest'].forEach(q => b.fx[q] = o.fx[q]); b.comboAt = clk; s.b = b; m.done[i] = 0; if (s.bot) s.bot.b = b; if (!s.mk) s.v.bind(b); items(); prog(); }, 900);
  }
  // ───────── 별 상점 ─────────
  const TABS = { hat: '모자', face: '안경', back: '등 장식', tile: '타일', fx: '터질 때', bg: '배경' }, NONE = { hat: '모자 없음', face: '안경 없음', back: '등 장식 없음', tile: '기본 타일', fx: '별빛 팡', bg: '게임별 배경' };
  function sample(q) { const id = q ? q.id : ''; if (q && (q.t === 'hat' || q.t === 'face' || q.t === 'back')) { const h = q.t === 'hat', n = h ? 4 : 3; return `<i class="hat ${q.t}" style="background-position:${q.i % n / (n - 1) * 100}% ${(q.i / n | 0) / (h ? 3 : 1) * 100}%"></i>`; } const t = q ? q.t : shopT; if (t === 'tile') { const c = MD.TILE[id]; return `<span class="tl" style="background:${MD.pat(id)} 0 0/100% 100%;box-shadow:0 7px 0 ${c[2]}">${ico(8)}</span>`; } if (t === 'fx') return `<span class="em">${MD.EMO[id]}</span>`; if (t === 'bg') return `<span class="bgp" style="background-image:url(img/${id || 'bg0'}.webp?v=${V})"></span>`; return '<span class="em">🚫</span>'; }
  // 상점: 카드를 누르면 사기 전에 입어 본다(SEE: 지금 입어 보는 것, 저장하지 않는다)
  let shopT = 'hat', SEE = {}, seeQ = null, seeN = 0; const EM = MD.EMO;
  async function shop(t, keep) {
    shopT = t; if (!keep) { SEE = {}; seeQ = null; } setBg(SEE.bg || 'bg1'); BGM('home'); const seen = () => Object.assign({}, ST, SEE), find = (k, id) => MD.SHOP.find(q => q.t === k && q.id === id), own = (q) => !q || ST.own.includes(q.id);
    const outfit = () => MD.outfit(seen()), n0 = ++seeN; await MD.prep(ST.hero, outfit()); if (n0 !== seeN) return;
    const card = q => { const id = q ? q.id : '', on = ST[t] === id; return `<div class="it ${on ? 'on' : ''}" data-a="see:${id}">${sample(q)}<b>${q ? q.name : NONE[t]}</b>${on ? `<button class="now" data-a="see:${id}">쓰는 중</button>` : own(q) ? `<button data-a="use:${id}">쓰기</button>` : purse() >= q.cost ? `<button class="buy" data-a="buy:${id}">★ ${q.cost}</button>` : `<button class="buy lack" data-a="see:${id}">★ ${q.cost}</button>`}</div>`; };
    show('shop', top('별 상점', starTag()) + `<div class="body"><div class="shw"><figure><div class="fit"><img src="${look({ hero: ST.hero, hat: outfit() }, 1)}" alt=""><span class="ftl"></span></div><div class="fin"><figcaption>${chip(ST.title)}${esc(myName())}</figcaption><div class="fnow" aria-live="polite"></div><button data-a="hero">캐릭터 바꾸기</button></div></figure><div><div class="chips tabs">${Object.keys(TABS).map(k => `<button class="${k === t ? 'on' : ''}" data-a="tab:${k}">${TABS[k]}</button>`).join('')}</div><p class="hint">물건을 누르면 입어 볼 수 있어요. 모자·안경·등 장식은 캐릭터마다 따로 입어요</p><div class="its2">${card()}${MD.SHOP.filter(q => q.t === t).map(card).join('')}</div></div></div><p class="msg">별은 이야기 단계, 업적, 대전 승리(AI ★1, 친구 ★2)로 모아요. 꾸미기는 모양만 바뀌고 실력은 그대로예요.${ST.hero === 'cloudking' ? ' 먹구름 대왕은 왕관이 있어서 안경만 쓸 수 있어요.' : ''}</p></div>`, home);
    const now = () => { // 왼쪽 안내: 무엇을 입어 보는 중인지, 살 수 있는지
      $$('.it', ui).forEach(e => e.classList.toggle('see', SEE[t] != null && e.dataset.a === 'see:' + SEE[t])); const e = $('.fnow', ui), q = seeQ && find(seeQ.t, seeQ.id), k = seeQ && seeQ.t; $('.ftl', ui).innerHTML = SEE.tile != null ? [8, 9, 10].map(n => { const c = MD.TILE[SEE.tile]; return `<i style="background:${MD.pat(SEE.tile)} 0 0/100% 100%;box-shadow:0 5px 0 ${c[2]}">${ico(n)}</i>`; }).join('') : '';
      if (!seeQ) { e.innerHTML = ''; return; } const no = ST.hero === 'cloudking' && q && (k === 'hat' || k === 'back'), on = ST[k] === seeQ.id, gap = q ? q.cost - purse() : 0;
      e.innerHTML = `<small>${no ? '먹구름 대왕은 쓸 수 없어요' : on ? '지금 쓰는 중' : k === 'bg' ? '배경 미리 보기' : k === 'fx' ? '효과 미리 보기' : k === 'tile' ? '타일 미리 보기' : '입어 보는 중'}</small><b>${q ? q.name : NONE[k]}</b><p>${on ? '' : own(q) ? '<button class="main" data-a="get">쓰기</button>' : gap > 0 ? `<em>★ ${q.cost} · 별 ${gap}개 더 필요해요</em>` : `<button class="main" data-a="get">★ ${q.cost} 사기</button>`}<button data-a="undo">원래대로</button></p>`;
    };
    const paint = async () => { const f = outfit(), n = ++seeN; await MD.prep(ST.hero, f); const g = $('.fit img', ui); if (n !== seeN || scr !== 'shop' || !g) return; g.src = look({ hero: ST.hero, hat: f }, 1); if (!ST.calm) g.animate([{ transform: 'scale(.9,1.08)' }, { transform: 'scale(1.06,.95)' }, { transform: 'none' }], 320); };
    const burst = id => { const box = $('.fit', ui); for (let i = 0; i < 12; i++) { const e = document.createElement('u'), a = i / 12 * 6.28, r = 60 + Math.random() * 50; e.textContent = EM[id]; box.append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r}px)) scale(1.1)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.2}px),calc(-50% + ${Math.sin(a) * r * 1.2 + 26}px)) scale(.6)`, opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => e.remove(); } };
    const see = id => { SEE[t] = id; seeQ = { t, id }; if (t === 'bg') setBg(id || 'bg0'); else if (t === 'fx') { burst(id); SFX('pop'); } else if (t !== 'tile') paint(); now(); };
    const wear = (k, id) => { ST[k] = id; delete SEE[k]; if (seeQ && seeQ.t === k) seeQ = null; save(); shop(t, 1); }, buy = (k, id) => { const q = find(k, id); if (!q || ST.own.includes(id) || purse() < q.cost) return; ST.spent += q.cost; ST.own.push(id); SFX('win'); toast(`새 꾸미기: ${q.name}!`); wear(k, id); }; now();
    on(ui, { back: home, tab: k => shop(k, 1), see, use: id => wear(t, id), buy: id => buy(t, id), get: () => { if (!seeQ) return; const q = find(seeQ.t, seeQ.id); own(q) ? wear(seeQ.t, seeQ.id) : buy(seeQ.t, seeQ.id); }, undo: () => { SEE = {}; seeQ = null; setBg('bg1'); paint(); now(); }, hero: () => { pop(`<h2>캐릭터 바꾸기</h2>${heroCards(ST.hero)}<button class="main" data-a="ok">좋아요</button>`); on(over, { hero: (v, b) => { ST.hero = v; mark(b); save(); SEE = Object.fromEntries(Object.entries(SEE).filter(q => !['hat', 'face', 'back'].includes(q[0]))); if (seeQ && SEE[seeQ.t] == null) seeQ = null; }, ok: () => { over.hidden = true; shop(t, 1); } }); } });
  }
  // ───────── 업적과 칭호 ─────────
  function achs() {
    setBg('bg2'); const x = achX(), L = MD.ACH.map(a => ({ a, ok: !!ST.ach[a.id], v: Math.min(a.goal, a.v(ST.n, x) || 0) })).sort((p, q) => q.ok - p.ok || q.v / q.a.goal - p.v / p.a.goal);
    show('achv', top('업적과 칭호', starTag()) + `<div class="body"><p class="msg">업적을 이루면 별과 칭호를 받아요. 고른 칭호는 이름 앞에 붙고 온라인 대전에서 친구에게도 보여요.</p><div class="al">${L.map(({ a, ok, v }) => `<div class="ac ${ok ? 'ok' : ''} ${ST.title === a.id ? 'on' : ''}"><i>${ok ? '🏅' : '🔒'}</i><div><b>${a.title}</b><small>${a.d}</small>${ok ? '' : `<span class="pb"><i style="width:${v / a.goal * 100}%"></i><em>${num0(v)} / ${num0(a.goal)}</em></span>`}</div>${ok ? ST.title === a.id ? '<button data-a="t:">칭호 떼기</button>' : `<button data-a="t:${a.id}">칭호 달기</button>` : `<em>★ ${a.star}</em>`}</div>`).join('')}</div></div>`, home);
    on(ui, { back: home, t: id => { const z = ui.scrollTop; ST.title = id; save(); achs(); ui.scrollTop = z; } });
  }
  function rank(k, back) {
    k = KINDS.includes(k) ? k : KINDS.includes(ST.game) ? ST.game : 'pang'; back = back || home; setBg(CARD[k][0]); const T = ST.top[k] || [], F = ST.fr.filter(f => f.b[k]).map(f => ({ n: f.n, s: f.b[k] })); if (best(k)) F.push({ n: myName() + ' (나)', s: best(k), me: 1 }); F.sort((a, b) => b.s - a.s); const med = i => ['🥇', '🥈', '🥉'][i] || i + 1, dt = d => `${(d / 100 | 0) % 100}/${d % 100}`;
    show('rankv', top('랭킹') + `<div class="body"><div class="chips tabs">${KINDS.map(q => `<button class="${q === k ? 'on' : ''}" data-a="tab:${q}">${KNAME[q]}</button>`).join('')}</div><div class="rk"><section><h3>내 기록</h3>${T.length ? `<ol>${T.map((q, i) => `<li><i>${med(i)}</i><img src="${pic(q.h)}" alt=""><b>${num0(q.s)}점</b><small>${dt(q.d)}${q.o ? ' · 오늘의 문제' : ''}</small><button data-a="send:${i}">도전장</button></li>`).join('')}</ol>` : '<p>아직 기록이 없어요. 기록 도전에서 첫 점수를 남겨 보세요!</p>'}</section><section><h3>친구와 비교</h3>${F.length ? `<ol>${F.map((q, i) => `<li class="${q.me ? 'me' : ''}"><i>${med(i)}</i><b>${num0(q.s)}점</b><small>${esc(q.n)}</small></li>`).join('')}</ol>` : ''}${ST.fr.some(f => f.b[k]) ? '' : '<p>내 기록 옆 <b>도전장</b>을 눌러 링크를 보내면 친구가 같은 문제로 도전해요. 친구가 보낸 답장을 열거나 온라인 대전에서 만나면 친구 기록이 여기에 쌓여요.</p>'}</section></div></div><footer><button class="main" data-a="try">${KNAME[k]} 기록 도전</button></footer>`, back);
    on(ui, { back, tab: q => rank(q, back), send: i => send(k, T[+i]), try: () => play('score', k) });
  }
  // 도전장: 주소 뒤(#)에 게임·문제 번호·점수·별명만 담는다
  async function send(k, q) { const url = `${location.origin}${location.pathname}#d=${k}.${q.e}.${q.s}.${encodeURIComponent(myName())}`, text = `말랑숲 대소동 ${KNAME[k]} ${num0(q.s)}점! 같은 문제로 이겨 볼래?`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: '말랑숲 대소동 도전장', text, url }); else { await navigator.clipboard.writeText(text + '\n' + url); toast('도전장 링크를 복사했어요. 친구에게 붙여 넣어 보내세요!', 3000); } } catch (e) { if (e.name !== 'AbortError') pop(`<h2>도전장 링크</h2><p>아래 주소를 복사해 보내세요.</p><input readonly value="${esc(url)}"><button class="main" data-a="ok">닫기</button>`), on(over, { ok: () => over.hidden = true }); } }
  function friend(n, b) { n = String(n || '친구').slice(0, 8); let f = ST.fr.find(q => q.n === n); if (!f) { f = { n, b: {} }; ST.fr.unshift(f); ST.fr.length = Math.min(30, ST.fr.length); } KINDS.forEach(k => { const v = Math.floor(+(b && b[k])); if (v > 0 && v < 1e6) f.b[k] = Math.max(f.b[k] || 0, v); }); if (!Object.keys(f.b).length) ST.fr.splice(ST.fr.indexOf(f), 1); save(); }
  const bests = () => KINDS.reduce((o, k) => (o[k] = best(k), o), {});
  function dared(h) { const [k, e, sc, n] = h.split('.'); let nm = '친구'; try { nm = decodeURIComponent(n || '').slice(0, 8) || nm; } catch (x) {} const s = Math.floor(+sc); if (!KINDS.includes(k) || !(+e > 0) || !(s > 0 && s < 1e6)) return home(); friend(nm, { [k]: s }); ST.mode = 'score'; ST.game = k; save(); HS.done(); home(); pop(`<div class="res win"><img src="${pic(CARD[k][1], 1)}" alt=""></div><h2>${esc(nm)}의 도전장!</h2><p>${KNAME[k]} <b>${num0(s)}점</b><br>같은 문제로 2분 동안 겨뤄요.</p><button class="main" data-a="go">도전!</button><button data-a="no">나중에</button>`); on(over, { go: () => attack(k, +e >>> 0, 0, { n: nm, s }), no: () => over.hidden = true }); }
  function scored() {
    const m = M, k = m.k, old = best(k), T = ST.top[k] = ST.top[k] || [], q = { s: m.score, d: day(), h: m.sides[0].hero, e: m.seed, o: m.daily ? 1 : 0 }; let at = -1; if (q.s > 0) { T.push(q); T.sort((a, b) => b.s - a.s); T.length = Math.min(10, T.length); at = T.indexOf(q); } if (m.daily && ST.lastDay !== day()) { ST.lastDay = day(); add('day'); } if (m.goal && m.score > m.goal.s) add('beat'); check(); save(); const g = m.goal, win = g && m.score > g.s; SFX(win || at === 0 ? 'win' : 'go');
    pop(`<div class="res win"><img src="${look({ hero: q.h, hat: wearOf(q.h) }, g && !win ? 2 : 1)}" alt=""></div><h2>${num0(m.score)}점</h2><p>${g ? win ? `<b>${esc(g.n)}</b>의 ${num0(g.s)}점을 이겼어요!` : `<b>${esc(g.n)}</b>의 ${num0(g.s)}점까지 ${num0(g.s - m.score + 1)}점 모자라요` : at === 0 ? old ? `새 최고 기록! (이전 ${num0(old)}점)` : '첫 기록이에요!' : at > 0 ? `내 기록 ${at + 1}위` : `최고 기록 ${num0(old)}점`}${m.boards ? `<br>완성한 판 ${m.boards}개` : ''}</p>${q.s > 0 ? `<button class="main" data-a="send">${g ? '답장 도전장 보내기' : '친구에게 도전장 보내기'}</button>` : ''}<button data-a="re">${g || m.daily ? '같은 문제 다시' : '다시 도전'}</button><button data-a="rank">랭킹 보기</button><button data-a="swap">다른 게임</button>`);
    on(over, { send: () => send(k, q), re: () => attack(k, g || m.daily ? m.seed : Math.random() * 1e9 | 0, m.daily, g), rank: () => { drop(); M = null; rank(k, hub); }, swap: hub });
  }
  const full = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => toast('이 브라우저에서는 전체 화면을 쓸 수 없어요')); else toast('이 브라우저에서는 전체 화면을 쓸 수 없어요'); };
  const top = (t, r) => `<header><button class="back" data-a="back" aria-label="뒤로">←</button><h2>${t}</h2>${r || ''}</header>`;
  function help(back) {
    back = back || home; const HK = back === hub && ST.game !== 'all' ? [ST.game] : KINDS;
    show('help', top('놀이 방법') + `<div class="body">${HK.map(k => `<section class="${HK.length < 2 ? 'wide' : ''}"><h3>${ico(KI[k])}${KNAME[k]}</h3><ol>${HOW[k].map(s => `<li>${s}</li>`).join('')}</ol></section>`).join('')}
      <section class="wide"><h3>${itemIco('prank')}아이템</h3><p>퍼즐을 풀면 게이지가 차고, 가득 차면 <b>방해</b>는 상대에게 저절로 날아가고, <b>도움</b>은 두 개까지 모아 두었다가 눌러서 써요. 셋째가 생기면 먼저 얻은 것이 저절로 쓰여요. 설정에서 <b>자동으로 쓰기</b>를 고르면 도움도 저절로 쓰여요. 협동전과 기록 도전에서는 도움 둘 중 하나를 골라요. 방해를 한 번 맞으면 잠깐은 다시 걸리지 않고, 뒤처진 쪽은 게이지가 더 빨리 차요.</p>
      <div class="items">${ART.map(k => `<div class="${ITEMS[k].atk ? 'atk' : 'aid'}">${itemIco(k)}<b>${ITEMS[k].name}</b><small>${ITEMS[k].atk ? '방해' : '도움'}</small></div>`).join('')}</div></section>
      <section class="wide"><h3>${ico(8)}신나는 규칙</h3><ol><li><b>콤보 공격</b> 끊기지 않고 5번 이을 때마다 상대 판에 블럭이 더해져요. 10번, 15번으로 갈수록 많아져요. 별 방패로 막을 수 있어요.</li><li><b>피버</b> 끊기지 않고 8번 이어 풀면 6초 동안 게이지·점수·공격력이 두 배!</li><li><b>필살기</b> 퍼즐을 풀수록 차오르고, 가득 차면 저절로 나가요. 캐릭터마다 기술이 달라요.</li><li><b>황금 친구</b> 별이 붙은 조각을 9초 안에 없애면 아이템 게이지가 절반 차요.</li><li><b>콕 찌르기</b> 상대 얼굴이나 상대 판을 누르면 콕 찔러요. 방해에 성공하면 내 캐릭터가 약올리고, 당하면 울상을 지어요. 온라인에서는 서로의 화면에 바로 보여요.</li><li><b>돌발 이벤트</b> 게이지 두 배, 별똥별, 모두 피버, 깜짝 미션이 두 사람에게 똑같이 찾아와요.</li></ol></section>
      <section class="wide"><h3>${itemIco('cloud')}협동전</h3><p>친구와 함께 3분 안에 먹구름 대왕의 체력을 모두 깎으세요. 퍼즐을 풀 때마다 공격이 돼요. 대왕이 공격을 준비할 때 둘이 힘을 모아 때리면 <b>공격을 끊을 수 있어요</b>. 방패와 물약은 <b>둘 다에게</b> 듣고, 6초 안에 둘이 필살기를 쓰면 <b>합동 필살기</b>가 터져요.</p></section>
      <section class="wide"><h3>키보드</h3><p>방향키로 움직이고 스페이스로 고르기, Esc로 멈추기. 둘이서 할 때 왼쪽은 WASD와 스페이스, 오른쪽은 방향키와 엔터.<br>아이템 1 · 아이템 2 키: 혼자·온라인 <b>${keys('s').map(kn).join(' ')}</b> / 둘이서 왼쪽 <b>${keys('l').map(kn).join(' ')}</b> / 둘이서 오른쪽 <b>${keys('r').map(kn).join(' ')}</b><br>이 키들은 설정에서 바꿀 수 있어요.</p></section></div>`, back); on(ui, { back });
  }
  // ───────── 단축키: 혼자·온라인(s), 둘이서 왼쪽(l)·오른쪽(r). 순서는 아이템 1, 아이템 2 (필살기는 자동) ─────────
  const KEYS = { s: ['Digit1', 'Digit2'], l: ['KeyQ', 'KeyE'], r: ['Comma', 'Period'] }, SIGN = { Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=' };
  const kc = e => e.code.replace(/^Numpad(\d)$/, 'Digit$1'), kn = c => SIGN[c] || c.replace(/^(Digit|Key)/, ''), okKey = c => (/^(Digit\d|Key[A-Z])$/.test(c) || !!SIGN[c]) && !/^Key[WASD]$/.test(c);
  const keys = g => { const v = (ST.keys || {})[g], k = Array.isArray(v) ? v.slice(0, 2) : []; return k.length === 2 && k.every(okKey) && k[0] !== k[1] ? k : KEYS[g]; };
  let grab = null; // 새 키를 기다리는 단추
  const keyHtml = () => {
    const G = { s: '혼자·온라인', l: '둘이서 왼쪽', r: '둘이서 오른쪽' }, L = M && !hud.hidden ? M.mode === 'two' ? ['l', 'r'] : ['s'] : ['s', 'l', 'r'];
    return `<div class="kset"><h3>단축키</h3><p class="kmsg">바꿀 칸을 누른 뒤 원하는 키를 누르세요</p><div class="kg"><i></i><i>아이템 1</i><i>아이템 2</i>${L.map(g => `<b>${G[g]}</b>${keys(g).map((c, j) => `<button type="button" data-key="${g}${j}">${kn(c)}</button>`).join('')}`).join('')}</div><button type="button" class="kdef" data-key="def">단축키 처음대로</button></div>`;
  };
  const keyOn = r => {
    const box = $('.kset', r); if (!box) return; const say = t => { $('.kmsg', box).textContent = t; };
    const draw = t => { grab = null; $$('.kg button', box).forEach(b => { b.classList.remove('on'); b.textContent = kn(keys(b.dataset.key[0])[b.dataset.key[1]]); }); if (t) say(t); };
    box.onclick = e => {
      const b = e.target.closest('[data-key]'); if (!b) return; SFX('ui'); b.blur();
      if (b.dataset.key === 'def') { ST.keys = null; save(); return draw('처음 단축키로 되돌렸어요'); }
      const same = grab && grab.b === b; draw(); if (same) return say('바꿀 칸을 누른 뒤 원하는 키를 누르세요');
      b.classList.add('on'); b.textContent = '…'; say('이제 원하는 키를 누르세요 (Esc는 취소)'); grab = { b, draw, say };
    };
  };
  addEventListener('keydown', e => {
    if (!grab) return; if (over.hidden || !grab.b.isConnected) { grab = null; return; }
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') return grab.draw('취소했어요');
    const c = kc(e); if (!okKey(c)) return grab.say('그 키는 쓸 수 없어요. 숫자나 글자 키를 눌러 주세요 (W·A·S·D 제외)');
    const g = grab.b.dataset.key[0], j = +grab.b.dataset.key[1], K = { s: [...keys('s')], l: [...keys('l')], r: [...keys('r')] }, was = K[g][j]; let sw = 0;
    (g === 's' ? ['s'] : ['l', 'r']).forEach(q => K[q].forEach((x, n) => { if (x === c && !(q === g && n === j)) { K[q][n] = was; sw = 1; } }));
    K[g][j] = c; ST.keys = K; save(); SFX('ui'); grab.draw(sw ? `이미 쓰던 키라서 서로 바꿨어요: ${kn(c)}` : `${kn(c)} 키로 바꿨어요`);
  }, true);
  const optHtml = () => `<label>배경음악<input type="range" min="0" max="1" step=".05" value="${ST.m}" data-o="m"></label><label>효과음<input type="range" min="0" max="1" step=".05" value="${ST.s}" data-o="s"></label><label class="ck"><input type="checkbox" data-o="calm" ${ST.calm ? 'checked' : ''}>화면 흔들림 끄기</label><div class="seg" role="radiogroup" aria-label="도움 아이템 쓰기"><b>도움 아이템</b>${['직접 누르기', '자동으로 쓰기'].map((t, v) => `<label><input type="radio" name="auto" value="${v}" data-o="auto" ${+!!ST.auto === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>${keyHtml()}`;
  const optOn = r => { keyOn(r); $$('[data-o]', r).forEach(i => i.oninput = () => { ST[i.dataset.o] = i.type === 'checkbox' ? +i.checked : +i.value; VOL(ST.m, ST.s); const s = MV.scene(); if (s) s.calm = ST.calm; save(); }); };
  function opt() { pop(`<h2>설정</h2><div class="opts">${optHtml()}</div><button class="main" data-a="ok">닫기</button>`); optOn(over); on(over, { ok: () => over.hidden = true }); }

  // ───────── 고르기: AI 대전, 둘이서 ─────────
  const dressed = () => HEROES.forEach(h => { const f = wearOf(h.id); if (f) MD.prep(h.id, f).then(() => $$(`.hero[data-a="hero:${h.id}"] img`, document).forEach(e => { e.src = look({ hero: h.id, hat: f }, 0); })); });
  const heroCards = (sel, list) => (setTimeout(dressed), '') + `<div class="heroes">${HEROES.filter(h => (!h.lock || ST.end) && (!list || list.includes(h.id))).map(h => `<button class="hero ${h.id === sel ? 'on' : ''}" data-a="hero:${h.id}" style="--c:${h.col}"><img src="${look({ hero: h.id, hat: wearOf(h.id) }, 0)}" alt=""><b>${h.name}</b><small>${h.p}</small><small class="ul">필살기 ${ULT[h.id].name}: ${ULT[h.id].d}</small></button>`).join('')}</div>`;
  const kindChips = sel => `<div class="kinds">${(ST.mode === 'coop' ? KINDS : ['all', ...KINDS]).map(k => `<button class="${k === sel ? 'on' : ''}" data-a="kind:${k}">${ico(KI[k])}<b>${k === 'all' ? '삼종 경기' : KNAME[k]}</b><small>${k === 'all' ? '세 게임 섞어 대전' : CARD[k][2]}</small></button>`).join('')}</div>`;
  // 고른 것: 'pang'(한 판), 'pang3'(3판 2선승), 'all'(삼종 경기)
  // 협동전은 'pangc1'처럼 뒤에 c와 난이도를 붙인다
  const isCo = p => /c[012]$/.test(p), base = p => String(p).replace(/(3|c[012])$/, ''), okPick = p => p === 'all' || /^(pang|pair|train)(3|c[012])?$/.test(p), pickOf = () => ST.mode === 'coop' ? ST.game + 'c' + ST.clv : ST.game === 'all' ? 'all' : ST.game + (ST.bo === 3 ? '3' : ''), pname = p => p === 'all' ? '삼종 경기 (3판 2선승)' : KNAME[base(p)] + (isCo(p) ? ` 협동전 (${LV[+p.slice(-1)]})` : p.endsWith('3') ? ' (3판 2선승)' : ' (한 판)');
  const kindsOf = p => p === 'all' ? MC.rngOf(Math.random() * 1e9).mix(KINDS.slice()) : p.endsWith('3') ? [base(p), base(p), base(p)] : [base(p)];
  const cloud = () => `<div class="chips">${[0, 1, 2].map(i => `<button class="${i === ST.clv ? 'on' : ''}" data-a="clv:${i}">${LV[i]}</button>`).join('')}</div>`;
  const boChips = () => ST.mode === 'coop' ? cloud() : ST.game === 'all' ? '' : `<div class="chips">${[1, 3].map(n => `<button class="${ST.bo === n ? 'on' : ''}" data-a="bo:${n}">${n === 1 ? '한 판 승부' : '3판 2선승'}</button>`).join('')}</div>`;
  let two = 'pong';
  function setup(mode) {
    setBg(ST.game === 'all' ? 'bg0' : CARD[ST.game][0]); const lab = mode === 'two';
    show('setup', top(gname(ST.game) + ' · ' + (lab ? '둘이서' : 'AI 대전')) + `<div class="body"><h3>${lab ? '왼쪽 친구' : '내 친구'}</h3>${heroCards(ST.hero)}${lab ? `<h3>오른쪽 친구</h3><div class="p2">${heroCards(two)}</div>` : ''}${ST.game === 'all' ? '' : '<h3>승부 방식</h3>'}${boChips()}${lab ? '' : `<h3>상대 실력</h3><div class="chips">${LV.map((l, i) => `<button class="${i === ST.lv ? 'on' : ''}" data-a="lv:${i}">${l}</button>`).join('')}</div>`}</div><footer><button class="main" data-a="go">시작</button></footer>`, hub);
    on(ui, { back: hub, hero: (v, b) => { if (b.closest('.p2')) two = v; else ST.hero = v; $$('.hero', b.parentNode).forEach(q => q.classList.toggle('on', q === b)); save(); }, bo: (v, b) => { ST.bo = +v; mark(b); save(); }, lv: (v, b) => { ST.lv = +v; mark(b); save(); },
      go: () => { if (lab) return begin({ mode, kinds: kindsOf(pickOf()), sides: [{ hero: ST.hero, name: H(ST.hero).name }, { hero: two, name: H(two).name + (two === ST.hero ? ' 2' : '') }] }); const F = HEROES.filter(h => !h.lock && h.id !== ST.hero), f = ST.lv === 3 ? H('cloudking') : F[Math.random() * F.length | 0]; begin({ mode, lv: ST.lv, kinds: kindsOf(pickOf()), sides: [{ hero: ST.hero, name: myName() }, { hero: f.id, name: f.name }] }); } });
  }
  // 협동전: AI 친구, 온라인 친구, 한 화면 둘이서 중 골라 함께 대왕과 싸운다
  function setupCo() {
    if (!KINDS.includes(ST.game)) ST.game = 'pang'; ST.mode = 'coop'; setBg('bg3'); BGM('home'); const W = { ai: 'AI 친구와', net: '온라인 친구와', two: '한 화면 둘이서' };
    show('setup', top('협동전 · ' + KNAME[ST.game]) + `<div class="body"><div class="bz"><img src="${pic('cloudking')}" alt=""><p>3분 안에 <b>먹구름 대왕</b>의 체력을 모두 깎으세요! 대왕이 공격을 준비하면 힘을 모아 끊어요.</p></div><h3>누구와 함께할까요?</h3><div class="chips">${Object.keys(W).map(k => `<button class="${ST.cw === k ? 'on' : ''}" data-a="cw:${k}">${W[k]}</button>`).join('')}</div><h3>난이도</h3>${cloud()}<h3>내 친구</h3>${heroCards(ST.hero)}${ST.cw === 'two' ? `<h3>오른쪽 친구</h3><div class="p2">${heroCards(two)}</div>` : ''}</div><footer><button class="main" data-a="go">${ST.cw === 'net' ? '방 만들러 가기' : '함께 시작'}</button></footer>`, hub);
    on(ui, { back: hub, cw: v => { ST.cw = v; save(); setupCo(); }, clv: (v, b) => { ST.clv = +v; mark(b); save(); }, hero: (v, b) => { if (b.closest('.p2')) two = v; else ST.hero = v; $$('.hero', b.parentNode).forEach(q => q.classList.toggle('on', q === b)); save(); }, go: () => { if (ST.cw === 'net') return netHome(); const duo = ST.cw === 'two', F = HEROES.filter(h => !h.lock && h.id !== ST.hero), f = duo ? H(two) : F[Math.random() * F.length | 0]; begin({ mode: ST.cw, clv: ST.clv, limit: 180, lv: [1, 1, 2][ST.clv], kinds: [ST.game], sides: [{ hero: ST.hero, name: duo ? H(ST.hero).name : myName() }, { hero: f.id, name: f.name + (duo && two === ST.hero ? ' 2' : '') }] }); } });
  }
  const mark = b => $$('button', b.parentNode).forEach(q => q.classList.toggle('on', q === b));

  // ───────── 이야기 ─────────
  const tale = () => MS.S[ST.game], skey = (c, s) => ST.game + ':' + c + '-' + s, opened = (c, s) => (c === 0 && s === 0) || !!ST.stars[s ? skey(c, s - 1) : skey(c - 1, 3)], pals = () => [tale().lead, ...tale().CH.filter((_, c) => ST.stars[skey(c, 3)]).map(c => c.boss)];
  function map() {
    if (!KINDS.includes(ST.game)) ST.game = 'pang'; const g = ST.game, T = tale(); setBg(CARD[g][0]); BGM('home'); drop(); if (!ST.seen['o' + g]) return talk(T.CH[0].intro, T.open, () => { ST.seen['o' + g] = 1; save(); map(); });
    const P = pals(); if (!P.includes(ST.sh[g])) ST.sh[g] = P[0];
    show('map', top(T.name, `<div class="with"><img src="${pic(ST.sh[g])}" alt=""><button data-a="pal">함께할 친구</button></div>`) + `<div class="chips tabs">${KINDS.map(q => `<button class="${q === g ? 'on' : ''}" data-a="tab:${q}">${KNAME[q]}</button>`).join('')}</div><div class="body">${T.CH.map((c, i) => { const op = opened(i, 0), dn = ST.stars[skey(i, 3)]; return `<section class="ch ${op ? '' : 'lock'}" style="background-image:linear-gradient(90deg,rgba(35,20,50,.86),rgba(35,20,50,.35)),url(img/bg${c.bg}.webp?v=${V})"><img class="who ${dn ? '' : 'dark'}" src="${pic(c.boss, dn ? 1 : 0)}" alt=""><div><small>${i + 1}장</small><h3>${op ? c.name : '앞 장을 먼저 끝내세요'}</h3><div class="st">${c.st.map((s, j) => { const o = opened(i, j), n = ST.stars[skey(i, j)] || 0; return `<button data-a="st:${i}-${j}" ${o ? '' : 'disabled'} class="${s.boss ? 'boss' : ''}">${s.boss ? '대결' : `<i class="no">${j + 1}</i>`}<em>${'★'.repeat(n)}${'☆'.repeat(3 - n)}</em></button>`; }).join('')}</div></div></section>`; }).join('')}${ST.ends[g] ? '<button class="end" data-a="end">마지막 이야기 다시 보기</button>' : ''}</div>`, hub);
    const cur = $$('.ch', ui).filter(q => !q.classList.contains('lock')).pop(); if (cur && ui.querySelector('.ch') !== cur) cur.scrollIntoView({ block: 'center' });
    on(ui, { back: hub, tab: q => play('story', q), st: v => stage(...v.split('-').map(Number)), end: () => talk(T.CH[5].win, T.end, map), pal: () => { pop(`<h2>함께할 친구</h2>${heroCards(ST.sh[g], pals())}<button class="main" data-a="ok">좋아요</button>`); on(over, { hero: (v, b) => { ST.sh[g] = v; mark(b); save(); }, ok: () => { over.hidden = true; map(); } }); } });
  }
  function stage(c, s) {
    const g = ST.game, C = tale().CH[c], S = C.st[s], hero = pals().includes(ST.sh[g]) ? ST.sh[g] : tale().lead; const go = () => begin({ mode: 'story', c, s, solo: !S.boss, lv: C.lv, kinds: S.boss ? S.kinds : [S.kind], lvl: S.boss ? null : S, limit: S.boss ? 0 : MS.limit(S), haze: S.boss ? 0 : C.haze || 0, bg: 'bg' + C.bg, sides: S.boss ? [{ hero, name: H(hero).name }, { hero: C.boss, name: H(C.boss).name }] : [{ hero, name: H(hero).name }] });
    if (s === 0 && c && !ST.seen[g + c]) return talk(C.intro, 'bg' + C.bg, () => { ST.seen[g + c] = 1; save(); go(); }); if (S.boss) return talk(C.pre, 'bg' + C.bg, go); go();
  }
  function talk(L, back, done) {
    let i = 0; setBg(back); const art = /^(open|end)/.test(back); const draw = () => { const [w, t] = L[i], h = w && H(w); show('talk', `<button class="skip" data-a="skip">건너뛰기</button>${h && !art ? `<img class="stand" src="${pic(w, i === L.length - 1 && L.length > 2 ? 1 : 0)}" alt="">` : ''}<div class="say" data-a="next">${h ? `<b style="background:${h.col}">${h.name}</b>` : ''}<p>${t}</p><span>▼</span></div>`, () => done()); on(ui, { skip: done, next: () => ++i < L.length ? draw() : done() }); }; draw();
  }

  // ───────── 경기 ─────────
  // side = { b: 규칙 판, v: 화면, bot, hero, name, el } / 온라인 상대는 b 없이 요약(s, p, fx)만 가진다
  async function begin(m) {
    M = m; m.wins = m.wins || [0, 0]; m.round = 0; m.seed = m.seed || (Math.random() * 1e9 | 0); show('load', '<p class="load">숲을 펼치는 중…</p>');
    Object.assign(m.sides[0], { hat: wearOf(m.sides[0].hero), t: ST.title }); if (m.mode === 'two') m.sides[1].hat = wearOf(m.sides[1].hero); if (m.mode === 'net') Object.assign(m.sides[1], { hat: R.pal.hat, t: R.pal.t }); MV.deco(ST.tile, ST.fx);
    try { await Promise.all([MV.start(), ...m.sides.map(s => MD.prep(s.hero, s.hat)), document.fonts ? Promise.race([document.fonts.load('40px Jua'), new Promise(r => setTimeout(r, 1500))]) : 0]); } catch (e) {} if (M !== m) return; round();
  }
  function round() {
    const m = M, k = m.kinds[m.round], duo = m.mode === 'two', S = MV.scene(); m.k = k; m.phase = 'intro'; m.over = 0; m.done = [0, 0]; m.t = 0; m.score = 0; m.boards = 0; m.beat = 0; m.pause = 0; m.sent = ''; m.next = 0; m.hz = m.haze * 1000; clk = 1000; m.rush = 0; m.ei = 0; clearTimeout(m.tm);
    ui.hidden = true; ui.innerHTML = ''; over.hidden = true; hud.hidden = false; document.body.dataset.scr = 'play'; hud.className = (duo ? 'duo' : m.solo ? 'solo' : 'vs') + ' k-' + k + (m.clv != null ? ' co' : ''); if (m.clv != null) { m.boards = 0; m.co = { dm: [0, 0], ut: [-1e9, -1e9], s: null, boss: new MC.Boss(k, m.clv, (m.seed ^ 0x3c3c) >>> 0) }; } setBg(m.co ? 'bg3' : m.bg || ST.bg || (m.sides[1] && m.sides[1].hero === 'cloudking' ? 'bg3' : { pang: 'bg0', pair: 'bg1', train: 'bg2' }[k])); BGM(m.co || m.mode === 'story' && !m.solo ? 'boss' : k);
    const who = (i, c) => { const s = m.sides[i]; return `<div class="who ${c}"${i && m.mode !== 'two' ? ' data-a="poke" title="콕 찌르기"' : ''}><img src="${look(s)}" alt=""><div><b>${chip(s.t)}${esc(s.name)}</b><div class="bar"><i></i></div></div><span class="wn">${m.kinds.length > 1 ? '●'.repeat(m.wins[i]) + '○'.repeat(2 - m.wins[i]) : ''}</span><em></em></div>`; };
    const its = i => `<div class="its" data-i="${i}"><p class="evl"></p><button class="ult" data-a="ult:${i}"><i></i><span></span></button><div class="gz"><i></i><span>아이템</span></div><button data-a="it:${i}0"></button><button data-a="it:${i}1"></button></div>`;
    hud.innerHTML = `<div class="tb">${who(0, 'l')}<div class="mid"><b id="tm"></b><span><button data-a="pause" aria-label="멈춤">❚❚</button><button data-a="swap">게임 바꾸기</button></span></div>${m.mode === 'score' ? `<div class="goal"><b id="sc">0점</b>${m.goal ? `목표 ${esc(m.goal.n)} ${num0(m.goal.s)}점` : m.daily ? '오늘의 문제' : best(k) ? `최고 ${num0(best(k))}점` : '첫 도전'}</div>` : m.solo ? `<div class="goal">${m.c + 1}장 ${m.s + 1}단계${m.lvl.cap === 4 ? ' · 대기 4칸' : ''}</div>` : who(1, 'r')}${m.co ? `<div class="boss"><img src="${pic('cloudking')}" alt=""><div><b>먹구름 대왕 <small id="bh"></small></b><div class="hp"><i></i></div></div><p id="bc"></p></div>` : ''}</div>
      <div class="slot me"></div>${m.solo ? '' : `<div class="slot foe"${duo ? '' : ' data-a="poke"'}></div>`}${its(0)}${duo ? its(1) : ''}${m.mode === 'net' ? `<div class="emo">${EMO.map((e, i) => `<button data-a="emo:${i}">${e}</button>`).join('')}</div>` : ''}<div id="ann"></div>`;
    on(hud, { pause, swap, ult: v => useUlt(+v), it: v => useItem(+v[0], +v[1]), emo: v => { if (clk - (m.em || -1e9) < 500) return; m.em = clk; bubble(0, EMO[v]); react(0, 'emo', +v); }, poke }); m.sides.forEach(s => { s.ac = null; s.rt = 0; s.nr = -1; s.jt = -1e9; s.jn = 0; s.inc = 0; s.au = 0; });
    MV.sleep(false); const seed = (m.seed + m.round * 7919) >>> 0, o = Object.assign({ kind: k, seed }, m.lvl || VS[k]); S.calm = ST.calm; drop(); m.ev = MC.plan(seed);
    m.sides.forEach((s, i) => { s.bn = 0; s.fv = 0; s.el = $(i ? '.who.r' : '.who.l', hud); s.v = new MV.View(S, { max: 1e9 }); s.lock = 0; s.key = 0; s.s = ''; s.p = 0; s.fx = {}; s.mute = 0; s.bot = null; if (m.mode === 'net' && i) { s.b = null; s.mk = [o.w, o.h, k]; return; } s.b = MC.make(Object.assign({}, o, { hero: s.hero, solo: m.solo, coop: m.co ? 1 : 0 })); if (i && !duo) { s.bot = new MC.Bot(s.b, m.lv, seed ^ 0x5bd1); s.mk = [o.w, o.h, k]; } });
    m.views = live = m.sides.map(s => s.v); S.app = { down, move, up, tick: draw }; ptr.clear(); fit(); if (ro) { ro.disconnect(); $$('.slot', hud).forEach(e => ro.observe(e)); } m.sides.forEach(s => s.mk || s.v.bind(s.b)); items(); prog(); intro(k);
  }
  function fit() { if (!M || !M.views) return; const d = MV.fit(), R = $$('.slot', hud); M.sides.forEach((s, i) => { const r = R[i] && R[i].getBoundingClientRect(); if (!r) return; s.v.rect(r.left * d, r.top * d, r.width * d, r.height * d); s.v.relayout(); }); }
  let ft; const refit = () => { clearTimeout(ft); ft = setTimeout(() => { if (M && M.views && !hud.hidden) fit(); }, 120); }; addEventListener('resize', refit); addEventListener('orientationchange', refit);
  // 단추 줄 높이가 바뀌어 판 자리가 달라지면 판 크기도 다시 맞춘다
  const ro = window.ResizeObserver && new ResizeObserver(refit);

  function intro(k) {
    const m = M, first = !ST.seen[k] && m.mode !== 'net'; const count = () => { m.phase = 'count'; m.cd = 3; m.cAt = clk; ann(`<div class="cnt"><h2>${m.kinds.length > 1 ? `${m.round + 1}번째 판 · ` : ''}${KNAME[k]}</h2><p>${m.lvl && m.lvl.cap === 4 ? '이번에는 대기 자리가 4칸뿐이에요!' : m.co ? KD[k] + ' 풀 때마다 대왕에게 공격이 돼요!' : KD[k]}</p><b>3</b></div>`); SFX('count'); };
    if (!first) return count(); pop(`<h2>${KNAME[k]}</h2><ol class="how">${HOW[k].map(s => `<li>${s}</li>`).join('')}</ol><button class="main" data-a="ok">알겠어요!</button>`); on(over, { ok: () => { ST.seen[k] = 1; save(); over.hidden = true; count(); } });
  }
  const ann = h => { const a = $('#ann'); if (a) a.innerHTML = h || ''; };
  function bubble(i, h) { const e = M && M.sides[i] && M.sides[i].el; if (!e) return; const b = $('em', e); b.innerHTML = h; b.className = ''; void b.offsetWidth; b.className = 'on'; }
  function face(i, p, ms) { const s = M.sides[i]; if (!s || !s.el) return; const g = $('img', s.el); g.src = look(s, p); clearTimeout(s.ft); if (ms) s.ft = setTimeout(() => g.src = look(s), ms); }

  // 아이템 단추: 대전은 모아 둔 도움 두 개(방해는 저절로 나감), 협동전·기록 도전은 둘 중 하나 고르기
  function items() {
    if (!M) return; $$('.its', hud).forEach(e => { const b = M.sides[+e.dataset.i].b, o = b.offers[0], L = b.choose ? o || [] : b.offers.map(v => v[0]), n = b.offers.length; e.classList.toggle('on', !!o);
      $$('button:not(.ult)', e).forEach((q, j) => { const k = L[j] || '', sg = k + (b.choose ? n : ''); if (q.sig === sg) return; const up = k && q.sig !== undefined; q.sig = sg; q.disabled = !k; q.className = k ? 'aid' : ''; q.innerHTML = k ? `${itemIco(k)}<span><b>${ITEMS[k].name}</b><small>${ITEMS[k].d[b.kind]}</small></span>` : '<span class="q">?</span>'; if (up && n >= (e.n || 0)) SFX('item'); }); e.n = n; const kk = keys(M.mode === 'two' ? +e.dataset.i ? 'r' : 'l' : 's'); $$('button:not(.ult)', e).forEach((q, j) => { const t = kn(kk[j]); if (q.dataset.k !== t) q.dataset.k = t; });
      const shot = b.shots[0]; e.classList.toggle('shot', !!shot); $('.gz i', e).style.width = Math.min(100, b.gauge / b.need * 100) + '%'; $('.gz span', e).textContent = shot ? `${ITEMS[shot].name} ${b.fireAt && clk > b.fireAt + 100 ? '곧 발사!' : '자동 발사!'}` : o && ST.auto ? '도움 자동 사용!' : b.choose ? n > 1 ? '아이템 2개!' : o ? '하나를 골라 쓰세요' : '아이템' : o ? '도움은 눌러서 쓰세요' : '아이템'; const u = $('.ult', e), full = b.uv >= b.un, us = b.hero + full; $('i', u).style.width = Math.min(100, b.uv / b.un * 100) + '%'; if (u.sig !== us) { u.sig = us; u.disabled = !full; u.classList.toggle('full', full); $('span', u).innerHTML = `<b>필살기 ${ULT[b.hero].name}</b><small>${full ? ULT[b.hero].d : ''}</small>`; if (full && M.phase === 'play') SFX('item'); } status(+e.dataset.i, $('.evl', e)); });
  }
  // 지금 일어나는 일 한 줄: 미션, 황금 친구, 피버, 게이지 두 배
  function status(i, e) { const b = M.sides[i].b, f = b.fx, L = t => Math.ceil((t - clk) / 1000) + '초', t = f.quest > clk ? `미션 ${Math.min(MC.QUEST, b.qn)}/${MC.QUEST} · ${L(f.quest)}` : f.gold && f.goldT > clk ? `황금 친구를 찾아요 · ${L(f.goldT)}` : f.fever > clk ? `🔥 피버! ${L(f.fever)}` : M.rush > clk ? `게이지 두 배 · ${L(M.rush)}` : !b.choose && b.combo > 1 && clk - b.comboAt < b.gap ? M.sides[i].jn >= MC.JUNK[b.kind] ? `${b.combo}콤보!` : b.volley ? `${b.combo}콤보 · 공격 준비!` : `${b.combo}콤보 · 공격까지 ${5 - b.combo % 5}` : ''; if (e.textContent !== t) { e.textContent = t; e.classList.toggle('on', !!t); } }
  // ───────── 상호 작용: 약올리기, 울상, 막기, 응원, 콕 찌르기. 온라인이면 상대 화면에도 바로 보인다 ─────────
  const ACTS = {
    taunt: { p: 3, ms: 2700, s: 'taunt', L: ['메롱 메롱~', '약 오르지롱~', '얼레리꼴레리~'] }, cry: { p: 2, ms: 2500, s: 'cry', L: ['으앙, 너무해!', '힝… 두고 봐!', '아야야야!', '흑흑, 내 퍼즐…'] },
    guard: { p: 3, ms: 1500, L: ['흥, 안 통하지롱!', '메롱~ 막았지!', '그럴 줄 알았어!'] }, near: { p: 1, ms: 1800, s: 'cheer', L: ['거의 다 했다!', '이제 조금만 더!', '내가 먼저 끝낸다!'] }, fever: { p: 1, ms: 1600, s: 'cheer', L: ['불타오른다!', '나 지금 엄청 빨라!', '아무도 못 말려!'] },
    poke: { p: 0, ms: 1500, s: 'poke', L: ['앗, 간지러워!', '콕콕하지 마~', '히히, 왜 불러?', '집중하는 중이야!'] }, emo: { p: 1, ms: 2500, s: 'emo', L: ['메롱~', '엉엉…', '두고 봐!', '잘하는데?', '불타오른다!', '살살 해 줘~'], P: [3, 2, 2, 1, 1, 0], A: ['taunt', 'cry', 'mad', 'near', 'fever', 'poke'] }
  }, MINE = { danpung: '따라와 봐, 메롱~', pong: '미끌미끌~ 약 오르지?', kong: '헤헤, 냠냠 맛있다!', bori: '따끔하지? 히히!', ikki: '개굴개굴~ 못 잡겠지?', mochi: '어머, 벌써 힘들어?', cloudking: '으하하! 꼴좋다!' };
  function react(i, k, j, far) {
    const m = M, s = m && m.sides[i], a = ACTS[k]; if (!s || !s.el || !a || hud.hidden || m.phase !== 'play') return; const now = performance.now(); if (!far && k !== 'emo' && now - (s.rt || 0) < (k === 'cry' ? 900 : k === 'taunt' ? 2200 : 1600)) return; s.rt = now;
    const own = k === 'taunt' && MINE[s.hero], size = a.L.length + (own ? 1 : 0); if (j == null) j = Math.random() * size | 0; j = Math.min(size - 1, Math.max(0, j | 0)); const text = j < a.L.length ? a.L[j] : own, pose = a.P ? a.P[j] : a.p, cls = a.A ? a.A[j] : k;
    if (m.mode === 'net' && i === 0 && !far) NET.send({ k: 'act', a: k, j }); if (a.s) SFX(a.s); face(i, pose, a.ms);
    // 크게 나오되 플레이하는 판과 아이템 칸은 절대 가리지 않는다: PC는 오른쪽 상대 자리, 휴대폰은 판 위쪽 띠, 둘이서는 두 판 사이(세로면 판 옆)
    const big = !m.solo && (i === 1 || m.mode === 'two' || ['taunt', 'cry', 'mad', 'poke'].includes(cls) || k === 'emo'); let e = s.ac; if (e) e.remove();
    if (big) {
      const d = MV.scene().dpr, box = q => { const v = m.sides[q].v; return { l: v.ox / d - 14, r: (v.ox + v.W * v.u) / d + 14, t: v.oy / d, b: (v.oy + v.H * v.u) / d }; }, W = innerWidth, H = innerHeight, tall = W < H, duo = m.mode === 'two', f = cls === 'taunt' ? 1 : .8, em = $('.emo', hud), er = em && em.getBoundingClientRect(), a0 = box(0), top = $('.slot.me', hud).getBoundingClientRect().top; let z, x, y, cap = '';
      if (duo && !tall) { const g = box(1), w = g.l - a0.r, h = (Math.max(a0.b, g.b) - top) / 2; z = Math.min(w * .84, h * .76, 300) * f; x = (a0.r + g.l - z) / 2; y = top + h * (i + 1) - z; }
      else if (duo) { const g = box(i), w = i ? W - g.r : g.l; z = w * .92 * (f + 1) / 2; cap = ' slim'; x = i ? g.r + (w - z) / 2 : (w - z) / 2; y = g.b - z; }
      else if (tall) { const end = Math.min(top, er && er.top < top ? er.top : top) - 6; z = Math.min(end * .9, W * .46) * f; x = i ? W - z * 1.08 : z * .08; y = end - z * 1.03; cap = ' cap'; }
      else { const L = a0.r, w = W - L; z = Math.min(w * .52, H * .44, 380) * f; x = i ? W - z * 1.07 : L + z * .09; y = (er ? er.top : H) - z * 1.04; }
      z = Math.round(z); e = document.createElement('div'); e.className = `actor a-${cls}${i ? ' r' : ''}${cap}`; e.style.cssText = `width:${z}px;height:${z}px;left:${Math.round(x)}px;top:${Math.round(y)}px;--ms:${a.ms}ms;--z:${z}px`;
      e.innerHTML = `<i class="ray"></i><img src="${look(s, pose)}" alt=""><p></p>`; $('p', e).textContent = text; hud.append(e);
    } else { e = document.createElement('p'); e.className = 'saying'; e.style.setProperty('--ms', a.ms + 'ms'); e.textContent = text; s.el.append(e); }
    s.el.dataset.act = ''; void s.el.offsetWidth; s.el.dataset.act = cls; s.ac = e; clearTimeout(s.at); s.at = setTimeout(() => { e.remove(); if (s.ac === e) { s.ac = null; s.el.dataset.act = ''; } }, a.ms);
  }
  const local = i => M.mode !== 'net' || i === 0; // 온라인에서 상대 캐릭터의 반응은 상대가 보내 준 것만 보인다
  function poke() { const m = M; if (!m || m.phase !== 'play' || m.over || m.mode === 'two' || !m.sides[1] || clk - (m.pk || -1e9) < 900) return; m.pk = clk; SFX('poke'); if (m.mode === 'net') { NET.send({ k: 'poke' }); toast('콕! 상대를 찔렀어요', 900); } else react(1, 'poke'); }
  // 지금 얼마나 아슬아슬한지(0~2)에 따라 음악을 빠르게 한다
  function heat(left, lim) {
    const m = M, a = m.sides[0], f = m.sides[1], hotNow = s => s && (s.b ? s.b.fx.fever > clk : s.fx.fv); let h = left <= Math.min(25, lim * .15) ? 2 : left <= Math.min(60, lim * .3) ? 1 : 0;
    if (m.co) { const c = m.co.s, r = c ? c.hp / m.co.boss.max : 1; h = Math.max(h, r < .15 ? 2 : r < .4 ? 1 : 0); } else if (!m.solo) { const p = Math.max(f ? f.p : 0, a.p); h = Math.max(h, p >= .87 ? 2 : p >= .72 ? 1 : 0); }
    if (hotNow(a) || m.mode === 'two' && hotNow(f)) h = Math.min(2, h + 1); HEAT(h);
    if (!m.co && !m.solo) m.sides.forEach((s, i) => { if (s.p >= .8 && s.nr !== m.round && s.p < 1) { s.nr = m.round; if (local(i)) react(i, 'near'); if (i && m.mode !== 'two') toast('상대가 거의 다 풀었어요! 서둘러요!', 1700); } });
  }
  function cutin(i) { const s = M.sides[i], e = document.createElement('div'); e.className = 'cutin' + (i ? ' r' : ''); e.style.setProperty('--c', H(s.hero).col); e.innerHTML = `<img src="${look(s, 1)}" alt=""><b>${ULT[s.hero].name}!</b>`; hud.append(e); setTimeout(() => e.remove(), 1150); SFX('u_' + s.hero); }
  function useUlt(i) {
    const m = M, s = m.sides[i], b = s.b; if (m.phase !== 'play' || m.pause || m.over || !b || b.done() || b.uv < b.un) return; const f = m.co ? null : m.sides[1 - i], u = b.ult(clk, f || null); if (!u) return; if (i === 0) add('ult'); cutin(i); if (m.mode === 'net') NET.send({ k: 'ult' });
    if (m.co) { gain(i, 500); m.co.ut[i] = clk; if (clk - m.co.ut[1 - i] < 6000) { gain(i, Math.round(m.co.boss.max * .06)); m.co.ut = [-1e9, -1e9]; if (m.mode === 'net') NET.send({ k: 'duo' }); together(); } } apply(i, u.ev.filter(e => e.t !== 'ult')); if (u.atk) strike(i, u.atk); items(); after(i);
  }
  function together() { add('duo'); check(); toast('💥 합동 필살기! 대왕이 크게 휘청였어요', 2200); SFX('win'); MV.scene().shake(.012); }
  function useItem(i, j, auto) { const s = M.sides[i]; if (M.phase !== 'play' || M.pause || !s.b || s.b.done()) return; const b = s.b, w = b.choose ? (b.offers[0] || [])[j] : (b.offers[j] || [])[0]; if (!w || !b.choose && !auto && clk - (s.ua || -1e9) < 300) return; if (!auto && !M.co && b.idle(w, clk)) return toast(w === 'shield' ? '방패가 이미 두 개예요. 아껴 둘게요!' : '지금은 치울 것이 없어요. 아껴 둘게요!', 1300); if (auto) toast(`${auto === 1 ? '도움이 가득 차서 ' : ''}${ITEMS[w].name} 자동 사용!`, 1300); s.ua = clk; const k = b.choose ? b.offers.shift()[j] : b.offers.splice(j, 1)[0][0]; b.charge(0); if (i === 0) { add('item'); check(); } cast(i, k); items(); }
  function cast(i, k) {
    const m = M, s = m.sides[i], f = m.sides[1 - i], S = MV.scene(), d = S.dpr, now = clk; if (!ITEMS[k].atk) { apply(i, s.b.aid(k, now)); SFX('aid'); bubble(i, itemIco(k)); if (m.co && f && (k === 'shield' || k === 'clean')) { bubble(1 - i, itemIco(k)); if (f.b && !f.b.done()) { apply(1 - i, f.b.aid(k, now)); after(1 - i); } else if (m.mode === 'net') NET.send({ k: 'gift', i: k }); } if (m.mode === 'net') NET.send({ k: 'aid', i: k }); return after(i); }
    if (f && !m.co) strike(i, k);
  }
  // 콤보 공격은 상대 판에 들어갈 자리가 있을 때, 너무 잦지 않게 쏜다. 그때까지는 모아 둔다
  function canJunk(q, f, kind) { if (q.jn >= MC.JUNK[kind]) return 0; if (clk - q.jt < (kind === 'train' ? 9200 : 5200)) return 0; const need = { pang: 0, pair: 2, train: 3 }[kind]; return (f.b ? f.b.g.filter((p, i) => !p && !f.b.hole[i]).length : (String(f.s || '').split('|')[0].match(/\./g) || []).length) >= need; }
  // 방해를 던지는 모습. 콤보 공격은 블럭 여러 개가 날아간다
  // 설정이 '자동'이면 도움이 생기고 1초 뒤 저절로 쓴다. 지금 소용없는 것은 쓸모가 생길 때까지 들고 있는다
  function autoAid(q, b) {
    if (!ST.auto || !b.offers.length) { q.au = 0; return -1; } if (!q.au) q.au = clk + 1000; if (clk < q.au) return -1;
    const L = b.choose ? b.offers[0] : b.offers.map(o => o[0]), f = b.fx, c = f.ice > clk || f.cloud > clk || f.lock > clk ? L.indexOf('clean') : -1; let j = c >= 0 ? c : L.findIndex(k => !b.idle(k, clk)); if (j < 0 && b.choose) j = 0; if (j >= 0) q.au = 0; return j;
  }
  const away = f => (f.b ? f.b.fx.safe > clk : f.fx.sf) || f.inc > clk; // 지금 쏘면 안 통하나: 방금 당했거나 이미 날아가는 방해가 있음
  function toss(k, a, b, n) { const S = MV.scene(); if (k !== 'junk') return S.throwItem(k, a, b, () => {}); const g = M, d = 60 * S.dpr; for (let q = 0; q < 2 + n; q++) setTimeout(() => M === g && !g.over && S.throwItem(k, a, [b[0] + (Math.random() - .5) * d, b[1] + (Math.random() - .5) * d], () => {}, (g.k === 'pair' ? 'p' : g.k === 'pang' ? 'd' : 'f') + (g.k === 'pang' ? 1 : Math.random() * 6 | 0)), q * 70); }
  function strike(i, k, n) {
    const m = M, s = m.sides[i], f = m.sides[1 - i], S = MV.scene(), sd = Math.random() * 1e9 | 0, _ = k !== 'junk' && (f.inc = clk + (m.mode === 'net' ? 1300 : 560)), lg = k === 'junk' ? n : s.hero === 'danpung' ? 1.25 : 1, wd = s.hero === 'cloudking' ? 1 : 0; SFX('throw'); toss(k, s.v.center(), f.v.center(), n); bubble(i, itemIco(k)); face(i, 1, 900); if (k === 'junk') { const c = s.v.center(); S.say(c[0], c[1], `${n * 5}콤보 공격!`, 84 * S.dpr * (i && m.mode !== 'two' ? .5 : 1)); }
    if (m.mode === 'net') return NET.send({ k: 'atk', r: m.round, i: k, sd, lg, wd }); setTimeout(() => { if (M === m && m.phase === 'play' && !m.over) hurt(1 - i, k, sd, lg, wd); }, 460);
  }
  function hurt(i, k, sd, lg, wd) { // 방해가 도착함
    const s = M.sides[i], b = s.b; if (!b || b.done()) return null; const ev = b.hit(k, sd, clk, lg, wd), t = ev[0] ? ev[0].t : ''; apply(i, ev); told(i, k, t); after(i); return t;
  }
  function told(i, k, t) { if (k === 'junk' && t === 'miss') return; const me = i === 0 || M.mode === 'two', S = MV.scene(), v = M.sides[i].v, c = v.center(); if (i === 0 && t === 'block') { add('block'); check(); } if (t === 'block' || t === 'miss' || t === 'immune') { SFX('guard'); S.say(c[0], c[1], t === 'block' ? '방패로 막았다!' : t === 'immune' ? '얼음은 안 통해!' : '이미 단단히 대비 중!', 70 * S.dpr * (me ? 1 : .6)); if (t !== 'miss' && local(i)) react(i, 'guard'); } else { SFX('h_' + k); if (local(i)) setTimeout(() => react(i, 'cry'), 250); if (!M.co && !M.haze && M.sides[1 - i] && local(1 - i)) setTimeout(() => react(1 - i, 'taunt'), 650); S.say(c[0], c[1], ITEMS[k].name + '!', 90 * S.dpr * (me ? 1 : .55)); if (me) { SFX('hurt'); S.shake(.008); const q = $$('.slot', hud)[i]; q.classList.remove('hit'); void q.offsetWidth; q.classList.add('hit'); } } }
  function apply(i, ev) { const s = M.sides[i]; points(i, ev); if (i === 0) count(ev); if (!s.mk) s.v.play(ev); if (ev.some(e => e.t === 'jam')) { s.lock = clk + 2600; if (s.bot) s.bot.at = clk + 3200; } }
  function after(i) { const s = M.sides[i]; if (!s.b) return; prog(); if (s.b.done() && !M.done[i]) { M.done[i] = M.t; if (M.mode === 'score' || M.co) return nextBoard(i); if (M.mode === 'net') { NET.send({ k: 'done', r: M.round, t: M.t }); ann('<div class="wait">다 풀었어요! 결과를 확인하는 중…</div>'); if (NET.role === 'host') netJudge(); } else finish(i); } }
  function prog() { M.sides.forEach(s => { const p = s.b ? s.b.progress() : s.p; if (s.b) s.p = p; const e = $('.bar i', s.el); e.style.width = p * 100 + '%'; const sh = s.b ? s.b.fx.shield : s.fx.sh; s.el.classList.toggle('sh', !!sh); }); }

  // ───────── 손가락·마우스·키보드 ─────────
  const ptr = new Map();
  const hands = () => M.sides.map((s, i) => i).filter(i => M.sides[i].b && !M.sides[i].mk);
  const free = s => M.phase === 'play' && !M.pause && !M.over && clk > s.lock && !s.b.done();
  function act(i, c) { const s = M.sides[i], b = s.b; if (!free(s) || (b.kind === 'pang' && s.v.busy)) return false; const ev = b.act(c, clk); apply(i, ev); items(); after(i); return !ev.some(e => e.t === 'bad'); }
  const near = (b, a, c) => Math.abs(a % b.w - c % b.w) + Math.abs((a / b.w | 0) - (c / b.w | 0)) === 1;
  function tap(i, c) {
    const s = M.sides[i], b = s.b, v = s.v; if (c < 0 || b.hole[c] || !free(s)) return; if (b.kind === 'train') { if (b.g[c]) act(i, { a: c }); return; } if (!b.g[c]) { v.sel = -1; return; }
    if (v.sel < 0 || !b.g[v.sel]) { v.sel = c; SFX('step'); return; } if (v.sel === c) { v.sel = -1; return; } const a = v.sel; if (b.kind === 'pang') { if (near(b, a, c)) { v.sel = -1; act(i, { a, b: c }); } else v.sel = c; return; }
    if (b.g[a].k !== b.g[c].k) { v.sel = c; SFX('step'); } else v.sel = act(i, { a, b: c }) ? -1 : c;
  }
  function down(p) { if (!M) return; for (const i of hands()) { const s = M.sides[i], v = s.v, c = v.cellAt(p.x, p.y); if (c < 0) continue; v.cur = -1; if (s.b.kind === 'pang' && !v.busy && s.b.g[c]) { ptr.set(p.id, { i, c, x: p.x, y: p.y, was: v.sel }); if (!(v.sel >= 0 && near(s.b, v.sel, c))) { v.sel = c; } } else if (s.b.kind !== 'pang') tap(i, c); } }
  function move(p) { const q = ptr.get(p.id); if (!q || q.off) return; const s = M.sides[q.i], v = s.v, dx = p.x - q.x, dy = p.y - q.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < v.u * .38) return; q.off = 1; const x = q.c % s.b.w, y = q.c / s.b.w | 0, h = Math.abs(dx) > Math.abs(dy), nx = x + (h ? Math.sign(dx) : 0), ny = y + (h ? 0 : Math.sign(dy)); v.sel = -1; if (s.b.in(nx, ny) && s.b.g[ny * s.b.w + nx]) act(q.i, { a: q.c, b: ny * s.b.w + nx }); }
  function up(p) { const q = ptr.get(p.id); ptr.delete(p.id); if (!q || q.off || !M) return; const s = M.sides[q.i], v = s.v; if (q.was === q.c) v.sel = -1; else if (q.was >= 0 && near(s.b, q.was, q.c)) { v.sel = -1; act(q.i, { a: q.was, b: q.c }); } }
  function key(i, dx, dy, ok) {
    const s = M.sides[i]; if (!s || !s.b || s.mk) return; const v = s.v, b = s.b; if (v.cur < 0) { v.cur = b.live()[0] || 0; if (!ok) return; } if (ok) { if (b.kind === 'pang') { v.sel = v.sel === v.cur || !b.g[v.cur] ? -1 : v.cur; SFX('step'); } else tap(i, v.cur); return; }
    const x = (v.cur % b.w + dx + b.w) % b.w, y = ((v.cur / b.w | 0) + dy + b.h) % b.h, n = y * b.w + x; if (b.kind === 'pang' && v.sel === v.cur && v.sel >= 0) { const a = v.sel; if (near(b, a, n) && b.g[n]) { v.sel = -1; act(i, { a, b: n }); } return; } v.cur = n;
  }
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'Escape') { if (!hud.hidden && over.hidden) return pause(); if (!hud.hidden && M && M.pause) return resume(); if (!over.hidden && hud.hidden) { over.hidden = true; return; } if (hud.hidden && leave) leave(); return; }
    if (scr === 'talk' && hud.hidden && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); return $('.say').click(); } if (!M || hud.hidden || M.phase !== 'play' || M.pause) return; const duo = M.mode === 'two', A = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }, B = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, r = duo ? 1 : 0; let u = 1;
    if (A[e.code]) key(0, ...A[e.code]); else if (B[e.code]) key(r, ...B[e.code]); else if (e.code === 'Space') { if (!e.repeat) key(0, 0, 0, 1); } else if (e.code === 'Enter') { if (!e.repeat) key(r, 0, 0, 1); } else { const c = kc(e), go = (g, i) => { const j = keys(g).indexOf(c); if (j < 0) return 0; if (!e.repeat) useItem(i, j); return 1; }; if (e.ctrlKey || e.metaKey || e.altKey) u = 0; else u = duo ? go('l', 0) || go('r', 1) : go('s', 0) || go('l', 0); } if (u) e.preventDefault();
  });

  // ───────── 시계: 화면이 가려져도 온라인 경기는 계속 흐르도록 그림과 분리 ─────────
  setInterval(() => {
    const t = performance.now(), dt = Math.min(t - last, M && M.mode === 'net' ? 5000 : 200); last = t; const m = M; if (!m || hud.hidden || m.pause || m.over) return; if (document.hidden && m.mode !== 'net') return; if (m.phase !== 'count' && m.phase !== 'play') return; clk += dt;
    if (m.phase === 'count') { const n = 3 - Math.floor((clk - m.cAt) / 900); if (n !== m.cd) { m.cd = n; if (n > 0) { const b = $('#ann b'); if (b) b.textContent = n; SFX('count'); } else { m.phase = 'play'; ann('<div class="go">시작!</div>'); SFX('go'); setTimeout(() => M === m && m.phase === 'play' && !m.over && ann(''), 700); } } return; }
    m.t += dt; const lim = m.limit || 240, left = Math.max(0, lim - m.t / 1000), tm = $('#tm'), s = Math.ceil(left), txt = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); if (tm.textContent !== txt) { tm.textContent = txt; tm.classList.toggle('hot', s <= 20); if (s <= 10 && s > 0) SFX('count'); }
    heat(left, lim);
    while (m.ev[m.ei] && m.t >= m.ev[m.ei].t) happen(m.ev[m.ei++]);
    if (M !== m || m.over) return; m.sides.forEach((q, i) => { const sl = $$('.slot', hud)[i]; if (!q.b) { sl.classList.toggle('fever', !!q.fx.fv); return; } if (M !== m || m.over) return; const f = m.sides[1 - i], b = q.b, x = b.fx, hot = x.fever > clk; b.rate = (f && !m.co ? 1 + Math.max(0, Math.min(.6, (f.p - q.p) * 1.2)) : 1) * (hot || m.rush > clk ? 2 : 1); sl.classList.toggle('fever', hot);
      if (b.fevers > q.fv) { q.fv = b.fevers; if (local(i)) react(i, 'fever'); if (!i) { add('fev'); check(); } if (!q.mk) { const c = q.v.center(); SFX('go'); MV.scene().say(c[0], c[1], '피버!', 100 * MV.scene().dpr); } }
      if (b.took(clk)) { gain(i, 300); if (!i) { add('gold'); check(); } if (!q.mk) { const c = q.v.center(); SFX('win'); MV.scene().say(c[0], c[1] - 90 * MV.scene().dpr, '황금 친구! 게이지!', 70 * MV.scene().dpr); } }
      if (x.quest > clk && b.qn >= MC.QUEST) { x.quest = 0; b.uv = b.un; if (!i) { add('quest'); check(); } if (!q.mk) { const c = q.v.center(); SFX('win'); MV.scene().say(c[0], c[1] + 90 * MV.scene().dpr, '미션 성공! 필살기 가득', 66 * MV.scene().dpr); } }
      b.foe = f && !m.co ? f.hero : ''; if (!q.bot && !b.done()) { let j = b.spill(clk), how = 1; if (j < 0) { j = autoAid(q, b); how = 2; } if (j >= 0) { useItem(i, j, how); if (M !== m || m.over) return; } }
      if (f && !m.co && b.volley && !b.done() && !(f.b && f.b.done()) && canJunk(q, f, b.kind)) { const n = b.volley; b.volley = 0; q.jt = clk; q.jn++; strike(i, 'junk', n); }
      if (f && !m.co && !b.done() && !(f.b && f.b.done())) { const k = b.fire(clk, away(f)); if (k) { if (!i) { add('item'); check(); } strike(i, k); } }
      if (m.co) { const o = f && f.b; b.hold = !!(o && !o.done() && o.uv < o.un && o.uv > o.un * .75); }
      if (!q.bot && !b.done() && b.ready(clk, f && !m.co && away(f))) { useUlt(i); if (M !== m || m.over) return; }
      if (q.bot) { const ev = q.bot.step(clk, m.co || !f ? null : { fx: { safe: away(f) ? 1 / 0 : 0 } }, k => k === 'ult' ? useUlt(i) : cast(i, k)); if (ev && !q.b.done()) apply(i, ev); if (M === m && !m.over) after(i); } });
    if (M !== m || m.over) return; if (m.co) { bossTick(); if (M !== m || m.over) return; } if (m.haze && m.t > m.hz) { m.hz += m.haze * 1000; const k = MC.ATK[Math.random() * 4 | 0]; toast(`<img src="${pic('cloudking', 1)}" alt=""> 먹구름 대왕의 심술!`, 1500); SFX('warn'); hurt(0, k, Math.random() * 1e9 | 0, .8); }
    items(); if (m.mode === 'net') netTick(t); if (left <= 0 && !m.over) { if (m.co) { if (m.mode !== 'net' || NET.role === 'host') coEnd(-1); } else if (m.mode === 'net') { if (NET.role === 'host') netJudge(1); } else if (m.solo) finish(-1); else { const d = m.sides[0].p - m.sides[1].p; finish(Math.abs(d) < .001 ? 2 : d > 0 ? 0 : 1, 1); } }
  }, 50);
  // 돌발 이벤트와 황금 친구: 양쪽에 똑같이
  function happen(e) {
    const m = M, all = f => m.sides.forEach((s, i) => s.b && !s.b.done() && !m.over && f(s.b, i)); if (e.k === 'gold') { all(b => b.gild(clk, MC.rngOf(e.s))); SFX('item'); return; }
    const E = EVT[e.k]; toast(`<b>${E.name}</b> ${E.d}`, 2600); SFX('warn'); if (e.k === 'rush') m.rush = clk + E.ms; else if (e.k === 'heat') all(b => b.heat(clk, E.ms)); else if (e.k === 'quest') all(b => { b.fx.quest = clk + E.ms; b.qn = 0; }); else all((b, i) => { if (b.progress() > .88) return; apply(i, b.kind === 'train' ? b.smash(clk) : b.tidy(clk)); after(i); });
  }
  // ───────── 협동전: 온라인에서는 방장이 대왕을 움직이고, 손님은 자기가 준 공격의 합만 보낸다 ─────────
  const flip = t => t === 2 ? 2 : 1 - t;
  function bossTick() {
    const m = M, C = m.co, B = C.boss; if (m.mode !== 'net' || NET.role === 'host') { const ev = B.step(clk, C.dm[0] + C.dm[1]), c = B.c; C.s = { hp: B.hp, mad: B.mad ? 1 : 0, c: c ? { k: c.k, to: c.to, p: Math.min(1, c.got / c.need), l: Math.max(0, c.end - clk) } : null }; ev.forEach(e => { if (m.mode === 'net' && e.t !== 'down') NET.send({ k: 'bo', e }); bossEv(e); }); }
    const s = C.s; if (!s || m.over) return; $('.hp i', hud).style.width = s.hp / B.max * 100 + '%'; const h = $('#bh'), ht = `${num0(Math.ceil(s.hp))}${s.mad ? ' · 화났다!' : ''}`; if (h.textContent !== ht) h.textContent = ht; const p = $('#bc'), bx = $('.boss', hud); bx.classList.toggle('mad', !!s.mad); bx.classList.toggle('rdy', !!s.c);
    if (s.c) { const sg = s.c.k + s.c.to; if (p.sig !== sg) { p.sig = sg; p.innerHTML = `${itemIco(s.c.k)}<span><b></b><i><u></u></i></span>`; } $('b', p).textContent = `${s.c.to === 2 ? '둘 다' : m.sides[s.c.to].name}에게 ${ITEMS[s.c.k].name} ${Math.ceil(s.c.l / 1000)}초`; $('u', p).style.width = s.c.p * 100 + '%'; } else if (p.sig !== '') { p.sig = ''; p.textContent = '퍼즐을 풀어 공격하세요!'; }
  }
  function bossEv(e) {
    const m = M, S = MV.scene(), d = S.dpr, r = $('.boss img', hud).getBoundingClientRect(), at = [(r.left + r.width / 2) * d, (r.top + r.height / 2) * d];
    if (e.t === 'ready') { SFX('warn'); if (m.co.tip !== 1) { m.co.tip = 1; toast('대왕이 공격을 준비해요! 힘을 모아 막대를 채우면 끊을 수 있어요', 3200); } }
    else if (e.t === 'rage') { SFX('jam'); toast('대왕이 화났어요! 공격이 더 잦아져요', 2200); S.shake(.01); } else if (e.t === 'cut') { add('cut'); check(); SFX('win'); toast('⚡ 대왕의 공격을 끊었어요!', 1800); S.burst(at[0], at[1], 0xffe08a, 24, 90); }
    else if (e.t === 'cast') { SFX('throw'); m.sides.forEach((s, i) => { if (e.to !== 2 && e.to !== i) return; S.throwItem(e.k, at, s.v.center(), () => {}); if (s.b) setTimeout(() => { if (M === m && m.phase === 'play' && !m.over) hurt(i, e.k, e.sd, 1, 0); }, 460); }); } else if (e.t === 'down') coEnd(0);
  }
  function coEnd(w) { const m = M; if (m.over) return; if (m.mode === 'net') { R.end = { k: 'end', r: m.round, co: 1, w }; NET.send(R.end); } if (w === 0) { $('.hp i', hud).style.width = 0; $('.boss', hud).classList.add('down'); } finish(w); }
  function coResult(w) {
    const m = M, win = w === 0, net = m.mode === 'net', lv = m.clv, C = m.co, tot = Math.max(1, C.dm[0] + C.dm[1]), hp = C.s ? C.s.hp : 0; let g = 0; if (win) { add('win'); add('co'); if (lv === 2) add('co3'); g = [2, 3, 5][lv]; ST.bonus += g; ST.co[m.k] = Math.max(ST.co[m.k] || 0, lv + 1); } if (net) add('net'); check(); save();
    pop(`<div class="res win">${m.sides.map((s, i) => `<img class="${i ? 'r' : ''}" src="${look(s, win ? 1 : 2)}" alt="">`).join('')}</div><h2>${win ? '먹구름 대왕을 물리쳤어요!' : '대왕이 버텼어요'}</h2><p>${win ? `${LV[lv]} · ${Math.round(m.t / 1000)}초 만에 성공 · ★ +${g}` : `대왕의 체력이 ${Math.max(1, Math.round(hp / C.boss.max * 100))}% 남았어요. 다시 힘을 모아 봐요!`}</p><div class="dm">${m.sides.map((s, i) => `<p><b>${esc(s.name)}</b><span><i style="width:${C.dm[i] / tot * 100}%"></i></span><em>${num0(C.dm[i])}</em></p>`).join('')}</div>${net ? '<button class="main" data-a="rm">한 판 더!</button><p id="rm"></p><button data-a="sw">게임·난이도 바꾸기</button><button data-a="out">방 나가기</button>' : `${win && lv < 2 ? '<button class="main" data-a="up">더 어렵게 도전</button><button data-a="re">다시 하기</button>' : '<button class="main" data-a="re">다시 하기</button>'}<button data-a="out">다른 게임</button>`}`);
    on(over, { re: again, up: () => { m.clv = ST.clv = lv + 1; m.lv = [1, 1, 2][m.clv]; save(); again(); }, out: hub, sw: askSwap, rm: (_, b) => { b.disabled = true; $('#rm').textContent = '친구를 기다리는 중…'; m.ready = 1; NET.send({ k: 're' }); rematch(); } });
  }
  function draw(t, dt) { const m = M; if (!m || !m.views) return; m.sides.forEach(s => { if (s.mk) { if (s.b) { s.v.small(s.mk, s.b.snap()); s.v.smallFx({ ice: s.b.fx.ice > clk ? s.b.fx.iceAt : [], cloud: s.b.fx.cloud > clk ? s.b.fx.cloudAt : [] }); } else if (s.s) { s.v.small(s.mk, s.s); s.v.smallFx({ ice: s.fx.i, cloud: s.fx.c }); } else s.v.small(s.mk, ''); } else s.v.tick(clk, m.pause ? 0 : dt); }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && M && M.mode !== 'net' && M.phase === 'play' && !M.pause && !M.over) pause(); });

  // ───────── 멈춤과 결과 ─────────
  function pause() { const m = M; if (!m || m.over || !over.hidden) return; const net = m.mode === 'net'; m.pause = net ? 0 : 1; pop(`<h2>${net ? '메뉴' : '잠깐 멈춤'}</h2>${net ? '<p>온라인 경기는 멈추지 않아요.</p>' : ''}<div class="opts">${optHtml()}</div><button class="main" data-a="on">계속하기</button>${net ? '' : '<button data-a="re">처음부터 다시</button>'}<button data-a="sw">게임 바꾸기</button><button data-a="out">${net ? '기권하고 나가기' : '나가기'}</button>`); optOn(over); on(over, { on: resume, sw: () => { over.hidden = true; swap(); }, re: () => again(), out: () => m.mode === 'story' ? (M = null, map()) : hub() }); }
  function resume() { over.hidden = true; if (M) M.pause = 0; }
  function again() { const m = M; if (m.mode === 'score') return attack(m.k, m.seed, m.daily, m.goal); m.wins = [0, 0]; m.seed = Math.random() * 1e9 | 0; if (m.mode === 'ai' || m.mode === 'two') m.kinds = kindsOf(pickOf()); m.round = 0; round(); }
  // w: 이긴 쪽(0, 1), 2=비김, -1=시간 초과
  function finish(w, late) {
    const m = M; if (m.over) return; m.over = 1; m.phase = 'end'; HEAT(0); $$('.actor,.saying', hud).forEach(e => e.remove()); ann(''); if (m.mode === 'score') { SFX('go'); ann('<div class="go">끝!</div>'); m.tm = setTimeout(() => { if (M === m) { ann(''); scored(); } }, 1200); return; } const win = w === 0, solo = m.solo; if ((w === 0 || w === 1) && !m.co) m.wins[w]++; m.sides.forEach((_, i) => face(i, m.co ? win ? 1 : 2 : w === i ? 1 : w === 2 ? 0 : 2)); const need = m.kinds.length > 1 ? 2 : 1, fin = solo || m.wins[0] >= need || m.wins[1] >= need || m.round >= m.kinds.length - 1; SFX(win || m.mode === 'two' ? 'win' : w === 2 ? 'go' : 'lose');
    const c = m.sides[0].v.center(), S = MV.scene(); if (win) for (let i = 0; i < 6; i++) setTimeout(() => S.burst(c[0] + (Math.random() - .5) * 400, c[1] + (Math.random() - .5) * 300, [0xffd86b, 0xff9ab0, 0x9be0ff][i % 3], 18, 80), i * 130);
    m.tm = setTimeout(() => { if (M === m) m.co ? coResult(w) : result(w, fin, late); }, 1100);
  }
  function record(W) { const k = M.mode === 'net' ? base(R.pick) : ST.game, q = ST.rec[k] = ST.rec[k] || [0, 0]; if (W < 2) q[W]++; const net = M.mode === 'net'; if (net) add('net'); M.got = 0; if (W === 0) { add('win'); add(net ? 'netw' : 'ai'); if (!net && M.lv === 3) add('king'); ST.bonus += M.got = net ? 2 : 1; } }
  function result(w, fin, late) {
    const m = M, duo = m.mode === 'two', a = m.sides[0], f = m.sides[1], tot = m.wins[0] === m.wins[1] ? 2 : m.wins[0] > m.wins[1] ? 0 : 1, W = fin && !m.solo ? tot : w; let t, sub = '', stars = 0;
    if (m.solo) { t = w === 0 ? '성공!' : '시간이 다 됐어요'; const left = 1 - m.t / 1000 / m.limit; stars = w === 0 ? left >= .4 ? 3 : left >= .15 ? 2 : 1 : 0; sub = w === 0 ? `${Math.round(m.t / 1000)}초 걸렸어요` : `${Math.round(a.p * 100)}%까지 풀었어요. 거의 다 왔어요!`; }
    else { const nm = W === 2 ? '' : m.sides[W].name; t = W === 2 ? '비겼어요!' : duo ? `${esc(nm)} 승리!` : W === 0 ? fin ? '승리!' : '이번 판 승리!' : fin ? '아쉽게 졌어요' : '이번 판은 졌어요'; sub = late ? '시간이 끝나 더 많이 푼 쪽이 이겼어요' : `${Math.round(a.p * 100)}% 대 ${Math.round(f.p * 100)}%`; if (m.kinds.length > 1) sub += ` · ${m.wins[0]} : ${m.wins[1]}`; if (m.mode === 'story' && fin && W === 0) { const d = a.p - f.p; stars = m.kinds.length > 1 ? (m.wins[1] ? 2 : 3) : d >= .25 ? 3 : d >= .1 ? 2 : 1; } }
    if (stars) { const k = skey(m.c, m.s); ST.stars[k] = Math.max(ST.stars[k] || 0, stars); } if (fin && m.mode !== 'two' && !m.solo && m.mode !== 'story') { record(W); } if (m.mode === 'story' && stars) add('win'); if (m.got && fin) sub += ` · ★ +${m.got}`; check(); save();
    const heroes = m.solo ? `<img src="${look(a, w === 0 ? 1 : 2)}" alt="">` : `<img src="${look(a, W === 0 ? 1 : W === 2 ? 0 : 2)}" alt=""><img class="r" src="${look(f, W === 1 ? 1 : W === 2 ? 0 : 2)}" alt="">`, net = m.mode === 'net', okS = m.mode === 'story' && stars;
    pop(`<div class="res ${W === 0 || duo ? 'win' : ''}">${heroes}</div><h2>${t}</h2>${m.mode === 'story' && stars ? `<div class="stars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}">★</i>`).join('')}</div>` : ''}<p>${sub}</p>${!fin ? `<button class="main" data-a="next">${net && NET.role !== 'host' ? '방장이 다음 판을 열어요' : '다음 판: ' + KNAME[m.kinds[m.round + 1]]}</button>` : okS ? `<button class="main" data-a="go">${m.s === 3 ? '이야기 계속' : '다음 단계'}</button><button data-a="re">다시 하기</button>` : net ? `<button class="main" data-a="rm">한 판 더!</button><p id="rm"></p>` : '<button class="main" data-a="re">다시 하기</button>'}${fin ? `<button data-a="out">${m.mode === 'story' ? '이야기 지도' : net ? '방 나가기' : '다른 게임'}</button>${net ? '<button data-a="sw">게임 바꾸기</button>' : ''}` : ''}`);
    if (!fin && !net) { m.tm = setTimeout(() => { if (M === m && m.over) nx(); }, 6000); } if (!fin && net && NET.role === 'host') m.tm = setTimeout(() => { if (M === m && m.over) nx(); }, 5000); if (net && NET.role !== 'host' && !fin) $('button.main', over).disabled = true;
    const nx = () => { clearTimeout(m.tm); if (net) return netStart(m.round + 1); m.round++; round(); };
    on(over, { next: nx, sw: askSwap, re: () => m.mode === 'story' ? begin(Object.assign({}, m, { wins: [0, 0], seed: 0, views: null, _v: drop(m) })) : again(), out: () => m.mode === 'story' ? (M = null, map()) : hub(), rm: (_, b) => { b.disabled = true; $('#rm').textContent = '친구를 기다리는 중…'; m.ready = 1; NET.send({ k: 're' }); rematch(); },
      go: () => { drop(m); M = null; const c = m.c, s = m.s; if (s < 3) return stage(c, s + 1); const back = () => map(); if (c === 5) { const first = !ST.end; ST.end = 1; ST.ends[ST.game] = 1; check(); save(); talk(tale().CH[5].win, tale().end, () => { back(); if (first) { pop(`<div class="res win"><img src="${pic('cloudking', 1)}" alt=""></div><h2>먹구름 대왕이 친구가 됐어요!</h2><p>이제 모든 대전에서 먹구름 대왕을 고를 수 있어요.</p><button class="main" data-a="ok">야호!</button>`); on(over, { ok: () => over.hidden = true }); } }); } else talk(tale().CH[c].win, 'bg' + tale().CH[c].bg, back); } });
  }
  let live = []; const drop = () => { live.forEach(v => { v.clear(); v.root.destroy(); }); live = []; }; // 지난 경기의 판 치우기 (나갔다 들어와도 겹치지 않게)

  // ───────── 친구 대전 ─────────
  let R = null; // 방: { me, pal, pick }
  function netHome(code, msg) {
    if (ST.mode !== 'coop') ST.mode = 'net'; else if (ST.game === 'all') ST.game = 'pang';
    NET.close(); drop(); M = null; R = null; setBg('bg2'); BGM('home');
    show('net', top((ST.mode === 'coop' ? '온라인 협동전 · ' : '친구와 대전 · ') + gname(ST.game)) + `<div class="body"><label class="nm">내 이름<input id="nm" maxlength="8" value="${esc(ST.name)}" placeholder="${H(ST.hero).name}"></label><h3>내 친구</h3>${heroCards(ST.hero)}<div class="two"><section><h3>방 만들기</h3><p>코드를 친구에게 알려 주면 바로 시작할 수 있어요.</p><button class="main" data-a="make">방 만들기</button></section><section><h3>코드로 들어가기</h3><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="다섯 자리" value="${esc(code || '')}"><button class="main" data-a="join">들어가기</button></section></div><p class="msg" id="msg">${msg || ''}</p></div>`, hub);
    const nm = () => { ST.name = $('#nm').value.trim().slice(0, 8); save(); }, say = s => { const e = $('#msg'); if (e) e.textContent = s; }, busy = v => $$('button.main', ui).forEach(b => b.disabled = v);
    const go = p => { busy(true); say('연결하는 중… 보통 몇 초면 돼요'); p.then(c => { if (scr === 'net') lobby(c); }).catch(e => { say(e.message); busy(false); }); };
    const join = () => { nm(); const c = $('#cd').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return say('다섯 자리 코드를 적어 주세요'); R = { pick: pickOf() }; go(NET.join(c, ear)); };
    on(ui, { back: hub, hero: (v, b) => { ST.hero = v; mark(b); save(); }, make: () => { nm(); R = { pick: pickOf() }; go(NET.host(ear)); }, join }); $('#cd').onkeydown = e => { if (e.key === 'Enter') join(); };
  }
  const link = () => location.origin + location.pathname + '#' + NET.code;
  function lobby() {
    if (R && !R.pp) { const q = R; q.pp = 1; Promise.all([MD.prep(ST.hero, me().hat), q.pal && MD.prep(q.pal.hero, q.pal.hat)]).then(() => { if (R === q && scr === 'lobby') lobby(); }); }
    if (!R) return; const host = NET.role === 'host', p = R.pal; setBg('bg2');
    show('lobby', top(host ? '친구 기다리는 방' : '친구의 방') + `<div class="body"><div class="code"><small>방 코드</small><b>${NET.code}</b><button data-a="copy">초대 링크 복사</button></div><div class="vs2"><figure><img src="${look(me(), p ? 1 : 0)}" alt=""><figcaption>${chip(ST.title)}${esc(myName())}</figcaption></figure><span>${isCo(R.pick) ? '＋' : 'VS'}</span><figure class="${p ? '' : 'no'}">${p ? `<img class="r" src="${look(p, 1)}" alt="">` : '<i>?</i>'}<figcaption>${p ? chip(p.t) + esc(p.name) : '기다리는 중…'}</figcaption></figure></div>${host ? kindChips(ST.game) + `<div id="bo">${boChips()}</div>` : `<p class="msg">방장이 고른 게임: <b>${pname(R.pick)}</b></p>`}</div><footer>${host ? `<button class="main" data-a="go" ${p ? '' : 'disabled'}>${p ? '시작' : '친구가 들어오면 시작할 수 있어요'}</button>` : '<p class="msg">방장이 시작하면 바로 시작돼요</p>'}</footer>`, () => netHome());
    on(ui, { back: () => netHome(), copy: async () => { try { await navigator.clipboard.writeText(link()); toast('초대 링크를 복사했어요. 친구에게 보내 주세요!'); } catch (e) { toast('주소 뒤에 #' + NET.code + ' 를 붙여 보내 주세요', 4000); } }, kind: (v, b) => { ST.game = v; save(); mark(b); $('#bo').innerHTML = boChips(); R.pick = pickOf(); NET.send({ k: 'set', p: R.pick }); }, bo: (v, b) => { ST.bo = +v; save(); mark(b); R.pick = pickOf(); NET.send({ k: 'set', p: R.pick }); }, clv: (v, b) => { ST.clv = +v; save(); mark(b); R.pick = pickOf(); NET.send({ k: 'set', p: R.pick }); }, go: () => { M = null; R.seed = Math.random() * 1e9 | 0; R.kinds = kindsOf(R.pick); R.wins = [0, 0]; netStart(0); } });
  }
  const clean = m => ({ name: String(m.name || '친구').slice(0, 8), hero: HEROES.some(h => h.id === m.hero) ? m.hero : 'pong', hat: MD.outfit(m), t: MD.title(m.t) ? m.t : '' }), num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
  const inNet = () => M && M.mode === 'net';
  function netStart(r) { R.r = r; R.cur = { k: 'start', p: R.pick, r, seed: R.seed, kinds: R.kinds, w: R.wins }; R.end = null; NET.send(R.cur); netGo(r); }
  function netGo(r) { if (inNet() && M.gid === R.seed) { M.wins = NET.role === 'host' ? R.wins.slice() : R.wins.slice().reverse(); M.round = r; return round(); } if (M) drop(M); const w = NET.role === 'host' ? R.wins.slice() : R.wins.slice().reverse(); begin({ mode: 'net', clv: isCo(R.pick) ? +R.pick.slice(-1) : null, limit: isCo(R.pick) ? 180 : 0, gid: R.seed, seed: R.seed, kinds: R.kinds, wins: w, sides: [{ hero: ST.hero, name: myName() }, { hero: R.pal.hero, name: R.pal.name }] }).then(() => {}); }
  // 방장이 양쪽의 끝난 시각을 비교해 이긴 쪽을 정한다 (먼저 도착한 신호가 아니라 실제로 걸린 시간)
  function netJudge(late) { const m = M; if (m.jt) return; m.jt = setTimeout(() => { m.jt = 0; if (M !== m || m.over) return; const [a, b] = m.done; let w; if (a || b) w = a && b ? (Math.abs(a - b) < 60 ? 2 : a < b ? 0 : 1) : a ? 0 : 1; else { const d = m.sides[0].p - m.sides[1].p; w = Math.abs(d) < .001 ? 2 : d > 0 ? 0 : 1; } if (w < 2) R.wins[w]++; R.end = { k: 'end', r: m.round, w, late: !(a || b) }; NET.send(R.end); finish(w, R.end.late); }, late ? 900 : 700); }
  function netTick(t) { const m = M, b = m.sides[0].b; if (t < (m.next || 0)) return; const s = b.snap(), f = { i: b.fx.ice > clk ? b.fx.iceAt : [], c: b.fx.cloud > clk ? b.fx.cloudAt : [], sh: b.fx.shield, sf: b.fx.safe > clk ? 1 : 0, fv: b.fx.fever > clk ? 1 : 0 }, C = m.co, cx = C ? { dm: C.dm[0], bo: NET.role === 'host' ? C.s : null } : null, sig = s + JSON.stringify([f, cx]); m.next = t + 160; if (sig === m.sent && t < m.force) return; m.sent = sig; m.force = t + 1200; NET.send({ k: 'st', r: m.round, s, p: +b.progress().toFixed(3), f, cx }); if (m.done[0] && !m.co) NET.send({ k: 'done', r: m.round, t: m.done[0] }); }
  function rematch() { if (inNet() && M.ready && R.ready && NET.role === 'host') { R.ready = 0; R.seed = Math.random() * 1e9 | 0; R.kinds = kindsOf(R.pick); R.wins = [0, 0]; netStart(0); } }
  const nets = s => { const e = $('#net'); e.textContent = s || ''; e.hidden = !s; };
  const ear = {
    me: () => ({ name: myName(), hero: ST.hero, b: bests(), hat: ST.hat, face: ST.face, back: ST.back, t: ST.title }),
    msg(m) {
      const s = M && M.sides && M.sides[1];
      if (m.k === 'hello') { const back = R.pal && inNet(); R.pp = 0; R.pal = clean(m); friend(R.pal.name, m.b); NET.send(Object.assign({ k: 'hi', p: R.pick }, ear.me())); if (back) { if (R.cur) NET.send(R.cur); if (R.end) NET.send(R.end); } else { SFX('item'); lobby(); } }
      else if (m.k === 'hi') { R.pp = 0; R.pal = clean(m); friend(R.pal.name, m.b); R.pick = okPick(m.p) ? m.p : 'all'; if (!inNet()) lobby(); }
      else if (m.k === 'set') { R.pick = okPick(m.p) ? m.p : 'all'; if (!inNet()) lobby(); }
      else if (m.k === 'no') { netHome('', esc(m.m)); }
      else if (m.k === 'start' && R.pal) { if (!Array.isArray(m.kinds) || !m.kinds.every(k => KINDS.includes(k)) || !m.kinds.length || m.kinds.length > 3) return; if (okPick(m.p)) R.pick = m.p; const r = num(m.r, 0, m.kinds.length - 1) | 0; if (inNet() && M.gid === m.seed && M.round === r && M.phase) return; R.seed = m.seed >>> 0; R.kinds = m.kinds; R.wins = [num(m.w && m.w[0], 0, 2), num(m.w && m.w[1], 0, 2)]; R.ready = 0; netGo(r); }
      else if (!inNet()) { if (m.k === 'bye') gone('친구가 방을 나갔어요'); }
      else if (m.k === 'sw') { if (M.over) return swapOk(); const a = $('#ask'); a.hidden = false; a.innerHTML = '<p>친구가 다른 게임으로 바꾸고 싶대요</p><button class="main" data-a="y">좋아요</button><button data-a="n">계속할래요</button>'; on(a, { y: swapOk, n: () => { a.hidden = true; NET.send({ k: 'swno' }); } }); }
      else if (m.k === 'swok') toLobby(); else if (m.k === 'swno') toast('친구가 이번 판은 계속하고 싶대요');
      else if (m.k === 'st' && m.r === M.round && M.phase !== 'end') { const [w, h, k] = s.mk, P = String(m.s).split('|'); if (P[0].length !== w * h || !/^[0-?c#.|]*$/.test(m.s) || (k === 'pang' && (P[1] || '').length !== w * h) || (k === 'train' && P.length !== 4)) return; const f = m.f || {}, ok = a => (Array.isArray(a) ? a : []).slice(0, 40).filter(i => Number.isInteger(i) && i >= 0 && i < w * h); s.s = m.s; s.p = num(m.p, 0, 1); s.fx = { i: ok(f.i), c: ok(f.c), sh: !!f.sh, sf: !!f.sf, fv: !!f.fv }; const C = M.co, x = m.cx; if (C && x) { C.dm[1] = Math.max(C.dm[1], num(x.dm, 0, 1e6)); const b = x.bo; if (NET.role === 'guest' && b) { const c = b.c; C.s = { hp: num(b.hp, 0, C.boss.max), mad: b.mad ? 1 : 0, c: c && ITEMS[c.k] ? { k: c.k, to: flip(num(c.to, 0, 2) | 0), p: num(c.p, 0, 1), l: num(c.l, 0, 9000) } : null }; } } prog(); }
      else if (m.k === 'bo' && M.co && NET.role === 'guest' && m.e && !M.over && M.phase === 'play') { const e = m.e; if (e.t === 'cast' && !(ITEMS[e.k] && ITEMS[e.k].atk)) return; bossEv(e.t === 'cast' ? { t: 'cast', k: e.k, to: flip(num(e.to, 0, 2) | 0), sd: e.sd >>> 0 } : { t: ['ready', 'cut', 'rage'].includes(e.t) ? e.t : '' }); }
      else if (m.k === 'ult' && !M.over) { cutin(1); if (M.co) M.co.ut[1] = clk; } else if (m.k === 'duo' && M.co) { M.co.ut = [-1e9, -1e9]; together(); }
      else if (m.k === 'gift' && M.co && (m.i === 'shield' || m.i === 'clean') && !M.over) { const b = M.sides[0].b; if (b && !b.done()) { apply(0, b.aid(m.i, clk)); bubble(0, itemIco(m.i)); SFX('aid'); toast(`친구가 나눠 줬어요: ${ITEMS[m.i].name}`, 1500); after(0); } }
      else if (m.k === 'atk' && !M.co && ITEMS[m.i] && ITEMS[m.i].atk) { const g = M; if (m.r !== g.round || g.phase !== 'play') return; bubble(1, itemIco(m.i)); SFX('warn'); toss(m.i, s.v.center(), g.sides[0].v.center(), num(m.lg, 1, 3) | 0); setTimeout(() => { if (M !== g || g.over || g.round !== m.r) return; const t = hurt(0, m.i, m.sd >>> 0, num(m.lg, 1, m.i === 'junk' ? 3 : 1.25), !!m.wd); NET.send({ k: 'res', i: m.i, t }); }, 460); }
      else if (m.k === 'res' && ITEMS[m.i]) told(1, m.i, m.t); else if (m.k === 'aid' && ITEMS[m.i]) { bubble(1, itemIco(m.i)); toast(`${M.co ? '친구' : '상대'}가 ${ITEMS[m.i].name} 사용!`, 1300); }
      else if (m.k === 'done' && !M.co && m.r === M.round && NET.role === 'host' && !M.over) { M.done[1] = Math.max(1, +m.t || 1); netJudge(); }
      else if (m.k === 'end' && NET.role === 'guest' && m.r === M.round && !M.over && M.phase) { if (M.co) { const z = m.w === 0 ? 0 : -1; if (!z && M.co.s) { M.co.s.hp = 0; $('.hp i', hud).style.width = 0; $('.boss', hud).classList.add('down'); } return finish(z); } const w = m.w === 2 ? 2 : m.w === 1 ? 0 : 1; finish(w, m.late); }
      else if (m.k === 'emo' && EMO[m.e]) { bubble(1, EMO[m.e]); react(1, 'emo', m.e, 1); } else if (m.k === 'act' && typeof m.a === 'string' && Object.hasOwn(ACTS, m.a) && !M.over) { if (m.a === 'emo' && EMO[m.j]) bubble(1, EMO[m.j]); react(1, m.a, num(m.j, 0, 9) | 0, 1); } else if (m.k === 'poke' && !M.over) { bubble(0, '👆'); react(0, 'poke'); } else if (m.k === 're') { R.ready = 1; const e = $('#rm'); if (e && !M.ready) e.textContent = '친구가 한 판 더 하고 싶대요!'; rematch(); } else if (m.k === 'bye') gone('친구가 방을 나갔어요');
    },
    lost() { nets('연결이 끊겨 다시 잇는 중…'); }, wait(n) { nets(`연결이 끊겨 다시 잇는 중… ${n}초`); }, back() { nets(''); toast('다시 연결됐어요!'); if (inNet()) { M.force = 0; M.sent = ''; } }, gone() { gone('친구와 연결이 끊어졌어요'); }
  };
  // 대전 중 게임 바꾸기: 상대가 좋다고 하면 승패 없이 둘 다 방으로 돌아가 다시 고른다
  function askSwap() { if (!inNet()) return; NET.send({ k: 'sw' }); toast('친구에게 게임을 바꿀지 물어봤어요'); }
  function swapOk() { NET.send({ k: 'swok' }); toLobby(); }
  function toLobby() { $('#ask').hidden = true; if (M) clearTimeout(M.tm); drop(); M = null; R.cur = R.end = null; R.ready = 0; BGM('home'); lobby(); toast(NET.role === 'host' ? '다음에 할 게임을 골라 주세요' : '방장이 다음 게임을 고르고 있어요'); }
  function gone(t) { nets(''); $('#ask').hidden = true; const role = NET.role, was = inNet() && !M.over; if (role === 'host' && !inNet()) { R.pal = null; NET.free(); toast(t); return lobby(); } NET.close(); if (!inNet()) return netHome('', t); const m = M; clearTimeout(m.tm); m.over = 1; if (was && !m.co) { record(0); save(); } pop(`<h2>${t}</h2><p>${was && !m.co ? '남아 있던 내가 이겼어요.' : '다음에 또 겨뤄요!'}</p><button class="main" data-a="out">친구 대전 화면으로</button>`); on(over, { out: () => { drop(m); M = null; netHome(); } }); }

  addEventListener('pagehide', save); MV.deco(ST.tile, ST.fx); check(); VOL(ST.m, ST.s); addEventListener('hashchange', () => { if (/^#(d=|[A-Z0-9]{5}$)/i.test(location.hash)) location.reload(); }); window.MA = { get M() { return M; }, get clk() { return clk; }, ST, begin, act, tap, useItem, useUlt, happen };
  const hash = location.hash.slice(1), code = hash.toUpperCase(); if (hash.startsWith('d=')) { history.replaceState(null, '', location.pathname); dared(hash.slice(2)); } else if (/^[A-Z0-9]{5}$/.test(code)) { history.replaceState(null, '', location.pathname); ST.mode = 'net'; netHome(code, '초대받은 방이에요. 이름을 정하고 들어가기를 누르세요.'); } else home();
})();
