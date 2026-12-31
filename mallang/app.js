/* 말랑숲 대소동 - 화면 전환, 경기 진행, 이야기, 친구 대전 */
(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const { ITEMS, HEROES, KINDS, KNAME, VS } = MC, KEY = 'mallang1', V = '2';
  const ST = Object.assign({ name: '', hero: 'danpung', stars: {}, end: 0, m: .5, s: .8, calm: 0, seen: {}, w: 0, l: 0, lv: 0, game: 'pang', bo: 1, mode: 'ai', rec: {}, sh: {}, ends: {}, top: {}, fr: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  if (!ST.game || !(KNAME[ST.game] || ST.game === 'all')) ST.game = 'pang'; if (typeof ST.sh !== 'object') ST.sh = {}; // 예전 저장분 맞추기
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} };
  const H = id => HEROES.find(h => h.id === id) || HEROES[0], pic = (id, p) => `img/${id}${p || 0}.webp?v=${V}`, ART = ['ice', 'cloud', 'mix', 'prank', 'look', 'shield', 'clean', 'hammer'];
  const ico = (i, c) => `<i class="ti ${c || ''}" style="background-position:${(i % 8) / 7 * 100}% ${(i / 8 | 0) / 3 * 100}%"></i>`, itemIco = k => ico(24 + ART.indexOf(k));
  const KI = { pang: 0, pair: 14, train: 1, all: 10 }, KD = { pang: '같은 친구 셋을 나란히 놓아 터뜨리고, 노란 별먼지를 모두 지우세요.', pair: '같은 그림 둘을 두 번 이하로 꺾이는 길로 이어 모두 없애세요.', train: '길이 트인 친구를 눌러 같은 색 열차에 태우세요. 대기 자리는 5칸!' };
  const HOW = {
    pang: ['옆 친구와 자리를 바꿔 <b>같은 친구 3명</b>을 나란히 놓아요.', '<b>노란 별먼지</b> 위에서 터뜨리면 지워져요. 다 지우면 승리!', '4명은 줄 청소, ㄱ·T 모양은 폭탄, 5명은 무지개 별이 생겨요.'],
    pair: ['<b>같은 그림 둘</b>을 차례로 눌러요.', '빈 길로 이어지고 <b>꺾이는 곳이 2번 이하</b>면 사라져요. 판 바깥으로 돌아가도 돼요.', '이을 짝이 없으면 저절로 섞여요.'],
    train: ['밝게 보이는 친구는 <b>위쪽 문까지 길이 트인 친구</b>예요. 눌러서 내보내요.', '<b>맨 앞 열차와 같은 색</b>이면 타고, 다르면 대기 자리(5칸)에 서요. 3명이 타면 출발!', '대기 자리가 꽉 차 막히면 모두 제자리로 돌아가요. 다음 열차 색을 미리 보세요.']
  };
  const LV = ['쉬움', '보통', '어려움', '대왕급'], EMO = ['😆', '😭', '😡', '👍', '🔥', '🙏'];
  const ui = $('#ui'), hud = $('#hud'), bg = $('#bg'), over = $('#over'); let scr = '', leave = null, clk = 0, M = null, last = performance.now();
  const setBg = n => { bg.style.backgroundImage = `url(img/${n}.webp?v=${V})`; };
  const show = (name, html, back) => { scr = name; leave = back || null; hud.hidden = true; over.hidden = true; ui.hidden = false; ui.className = 'scr ' + name; ui.innerHTML = html; ui.scrollTop = 0; document.body.dataset.scr = name; MV.sleep(true); };
  const pop = html => { over.innerHTML = `<div class="card">${html}</div>`; over.hidden = false; const b = $('button.main', over); b && b.focus({ preventScroll: true }); };
  const on = (root, map) => { root.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; SFX('ui'); const [k, v] = b.dataset.a.split(':'); map[k] && map[k](v, b, e); }; };
  let tt; const toast = (s, ms) => { const t = $('#toast'); t.innerHTML = s; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', ms || 2000); };
  const myName = () => ST.name || H(ST.hero).name;

  // ───────── 첫 화면: 방식을 고르고 → 게임을 고른다 ─────────
  const CARD = { pang: ['bg0', 'danpung', '셋을 맞춰 터뜨리기'], pair: ['bg1', 'mochi', '같은 그림 둘 잇기'], train: ['bg2', 'pong', '같은 색 열차에 태우기'] }, gname = k => k === 'all' ? '삼종 경기' : KNAME[k], starsOf = k => Object.keys(ST.stars).reduce((a, q) => a + (q.startsWith(k + ':') ? ST.stars[q] : 0), 0), recOf = k => { const q = ST.rec[k] || [0, 0]; return `${q[0]}승 ${q[1]}패`; };
  const MODE = { story: ['이야기', '게임마다 다른 이야기'], ai: ['AI 대전', '혼자서 연습과 승부'], net: ['친구와 대전', '온라인 1:1'], score: ['기록 도전', '2분 점수 랭킹'], two: ['둘이서 한 화면', '터치·키보드'] };
  const best = k => (ST.top[k] && ST.top[k][0] ? ST.top[k][0].s : 0), num0 = n => Number(n).toLocaleString('ko-KR');
  function home() {
    NET.close(); drop(); M = null; setBg('title'); BGM('home');
    show('home', `<div class="logo"><h1><span>말랑숲</span> 대소동</h1><p>어떻게 놀까요?</p></div><nav>${Object.keys(MODE).map(k => `<button class="big ${k === 'two' ? 'duo' : k}" data-a="mode:${k}">${MODE[k][0]}<small>${MODE[k][1]}</small></button>`).join('')}<button class="big rank" data-a="rank">랭킹<small>내 기록·친구 기록</small></button></nav>
      <div class="row"><button data-a="help">놀이 방법</button><button data-a="opt">설정</button><button data-a="full">전체 화면</button><a class="btn" href="../">게임방으로</a></div>`);
    on(ui, { mode: pick, rank: () => rank(), help: () => help(), opt, full });
  }
  // 고른 방식에서 할 게임 고르기. 플레이 중 '게임 바꾸기'로도 이 화면에 온다
  function pick(mode) {
    ST.mode = mode; save(); NET.close(); drop(); M = null; setBg('title'); BGM('home'); const vs = mode === 'ai' || mode === 'net' || mode === 'two';
    show('pick', top(MODE[mode][0] + ' · 게임 고르기') + `<nav>${KINDS.map(k => gcard(k, mode === 'story' ? `★ ${starsOf(k)} / 72` : mode === 'score' ? best(k) ? `최고 ${num0(best(k))}점` : '아직 기록 없음' : recOf(k))).join('')}</nav><div class="row">${vs ? '<button class="tri" data-a="game:all">삼종 경기<small>세 게임 섞어 3판 2선승</small></button>' : ''}${mode === 'net' ? '<button data-a="join">받은 코드로 들어가기</button>' : ''}${mode === 'score' ? '<button data-a="rank">랭킹 보기</button>' : ''}<button data-a="help">놀이 방법</button></div>`, home);
    on(ui, { back: home, game: k => play(mode, k), join: () => netHome(), rank: () => rank(), help: () => help(hub) });
  }
  const gcard = (k, info) => `<button class="gc" data-a="game:${k}" style="background-image:linear-gradient(rgba(35,20,50,.05) 35%,rgba(35,20,50,.88) 78%),url(img/${CARD[k][0]}.webp?v=${V})"><img src="${pic(CARD[k][1], 1)}" alt=""><b>${KNAME[k]}</b><small>${CARD[k][2]}</small><em>${info}</em></button>`;
  const hub = () => pick(ST.mode);
  function play(mode, k) { ST.mode = mode; ST.game = k; save(); ({ story: map, ai: () => setup('ai'), two: () => setup('two'), net: () => netHome(), score: scoreHome })[mode](); }
  // 플레이 중 언제든 다른 게임으로
  function swap() {
    const m = M; if (!m || (m.mode !== 'net' && !over.hidden && !m.over)) return; if (m.mode === 'net') return askSwap(); m.pause = 1; const vs = m.mode !== 'story' && m.mode !== 'score';
    pop(`<h2>게임 바꾸기</h2><p>지금 판은 끝나고 고른 게임으로 넘어가요.</p><div class="sw">${KINDS.map(k => `<button data-a="game:${k}" class="${ST.game === k ? 'on' : ''}"><img src="${pic(CARD[k][1], 1)}" alt=""><b>${KNAME[k]}</b></button>`).join('')}</div>${vs ? '<button data-a="game:all">삼종 경기</button>' : ''}<button class="main" data-a="on">하던 게임 계속</button><button data-a="mode">다른 방식 고르기</button>`);
    on(over, { on: resume, game: k => { const md = m.mode; drop(); M = null; play(md, k); }, mode: home });
  }

  // ───────── 기록 도전과 랭킹 (서버 없이: 내 기록은 이 기기에, 친구 기록은 도전장 링크와 온라인 만남으로 모은다) ─────────
  const LIMIT = 120, day = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, dseed = k => (day() * 31 + KINDS.indexOf(k) * 7) >>> 0;
  function scoreHome() {
    const k = ST.game === 'all' ? (ST.game = 'pang') : ST.game, D = (ST.top[k] || []).filter(q => q.d === day() && q.o).map(q => q.s)[0]; setBg(CARD[k][0]);
    show('setup', top('기록 도전 · ' + KNAME[k], '<button data-a="rank">랭킹</button>') + `<div class="body"><h3>내 친구</h3>${heroCards(ST.hero)}<div class="two sc"><section><h3>오늘의 문제</h3><p>오늘은 모두에게 같은 문제가 나와요. 내일은 새 문제로 바뀌어요.<br>${D ? `오늘 내 기록 <b>${num0(D)}점</b>` : '아직 도전하지 않았어요'}</p><button class="main" data-a="go:1">오늘의 문제 도전</button></section><section><h3>자유 도전</h3><p>할 때마다 새로운 문제가 나와요.<br>${best(k) ? `내 최고 기록 <b>${num0(best(k))}점</b>` : '첫 기록을 남겨 보세요'}</p><button class="main" data-a="go:0">자유 도전</button></section></div><p class="msg">2분 동안 많이 풀수록, 끊기지 않고 이어 풀수록 점수가 높아요. 다 풀면 보너스와 함께 다음 판이 이어져요.</p></div>`, hub);
    on(ui, { back: hub, rank: () => rank(k, scoreHome), hero: (v, b) => { ST.hero = v; mark(b); save(); }, go: v => attack(k, +v ? dseed(k) : Math.random() * 1e9 | 0, +v) });
  }
  const attack = (k, seed, daily, goal) => begin({ mode: 'score', solo: 1, kinds: [k], seed: seed || 1, limit: LIMIT, daily, goal, sides: [{ hero: ST.hero, name: myName() }] });
  // 터뜨린 수·이어 풀기·판 완성으로 점수를 매긴다
  function points(ev) { const m = M; if (m.mode !== 'score') return; const up = c => 1 + Math.min(10, Math.max(0, (c || 1) - 1)) * .1; let n = 0; ev.forEach(e => { if (e.t === 'pop') n += (e.gone.length * 10 + e.wiped.length * 20) * up(e.combo); else if (e.t === 'link') n += 100 * up(e.combo); else if (e.t === 'ride') n += 60; else if (e.t === 'leave') n += 150; else if (e.t === 'end') n += 10 * Math.min(10, e.combo); }); m.score += Math.round(n); showScore(); }
  function showScore() { const m = M, e = $('#sc'); if (!e) return; e.textContent = num0(m.score) + '점'; if (m.goal && !m.beat && m.score > m.goal.s) { m.beat = 1; SFX('item'); toast(`${esc(m.goal.n)}의 기록을 넘었어요!`); } }
  // 판을 다 풀면 보너스를 받고 바로 다음 판
  function nextBoard() { const m = M, s = m.sides[0], o = s.b; m.score += 1000; m.boards++; showScore(); SFX('win'); const c = s.v.center(); MV.scene().say(c[0], c[1], '완성! +1000', 90 * MV.scene().dpr); setTimeout(() => { if (M !== m || m.over) return; const b = MC.make(Object.assign({ kind: m.k, seed: (m.seed + m.boards * 104729) >>> 0, hero: s.hero, solo: 1 }, VS[m.k])); b.gauge = o.gauge; b.offers = o.offers; b.combo = o.combo; b.comboAt = clk; b.best = o.best; s.b = b; m.done[0] = 0; s.v.bind(b); items(); prog(); }, 900); }
  function rank(k, back) {
    k = KINDS.includes(k) ? k : KINDS.includes(ST.game) ? ST.game : 'pang'; back = back || home; setBg(CARD[k][0]); const T = ST.top[k] || [], F = ST.fr.filter(f => f.b[k]).map(f => ({ n: f.n, s: f.b[k] })); if (best(k)) F.push({ n: myName() + ' (나)', s: best(k), me: 1 }); F.sort((a, b) => b.s - a.s); const med = i => ['🥇', '🥈', '🥉'][i] || i + 1, dt = d => `${(d / 100 | 0) % 100}/${d % 100}`;
    show('rankv', top('랭킹') + `<div class="body"><div class="chips tabs">${KINDS.map(q => `<button class="${q === k ? 'on' : ''}" data-a="tab:${q}">${KNAME[q]}</button>`).join('')}</div><div class="rk"><section><h3>내 기록</h3>${T.length ? `<ol>${T.map((q, i) => `<li><i>${med(i)}</i><img src="${pic(q.h)}" alt=""><b>${num0(q.s)}점</b><small>${dt(q.d)}${q.o ? ' · 오늘의 문제' : ''}</small><button data-a="send:${i}">도전장</button></li>`).join('')}</ol>` : '<p>아직 기록이 없어요. 기록 도전에서 첫 점수를 남겨 보세요!</p>'}</section><section><h3>친구와 비교</h3>${F.length ? `<ol>${F.map((q, i) => `<li class="${q.me ? 'me' : ''}"><i>${med(i)}</i><b>${num0(q.s)}점</b><small>${esc(q.n)}</small></li>`).join('')}</ol>` : ''}${ST.fr.some(f => f.b[k]) ? '' : '<p>내 기록 옆 <b>도전장</b>을 눌러 링크를 보내면 친구가 같은 문제로 도전해요. 친구가 보낸 답장을 열거나 온라인 대전에서 만나면 친구 기록이 여기에 쌓여요.</p>'}</section></div></div><footer><button class="main" data-a="try">${KNAME[k]} 기록 도전</button></footer>`, back);
    on(ui, { back, tab: q => rank(q, back), send: i => send(k, T[+i]), try: () => play('score', k) });
  }
  // 도전장: 주소 뒤(#)에 게임·문제 번호·점수·별명만 담는다
  async function send(k, q) { const url = `${location.origin}${location.pathname}#d=${k}.${q.e}.${q.s}.${encodeURIComponent(myName())}`, text = `말랑숲 대소동 ${KNAME[k]} ${num0(q.s)}점! 같은 문제로 이겨 볼래?`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: '말랑숲 대소동 도전장', text, url }); else { await navigator.clipboard.writeText(text + '\n' + url); toast('도전장 링크를 복사했어요. 친구에게 붙여 넣어 보내세요!', 3000); } } catch (e) { if (e.name !== 'AbortError') pop(`<h2>도전장 링크</h2><p>아래 주소를 복사해 보내세요.</p><input readonly value="${esc(url)}"><button class="main" data-a="ok">닫기</button>`), on(over, { ok: () => over.hidden = true }); } }
  function friend(n, b) { n = String(n || '친구').slice(0, 8); let f = ST.fr.find(q => q.n === n); if (!f) { f = { n, b: {} }; ST.fr.unshift(f); ST.fr.length = Math.min(30, ST.fr.length); } KINDS.forEach(k => { const v = Math.floor(+(b && b[k])); if (v > 0 && v < 1e6) f.b[k] = Math.max(f.b[k] || 0, v); }); if (!Object.keys(f.b).length) ST.fr.splice(ST.fr.indexOf(f), 1); save(); }
  const bests = () => KINDS.reduce((o, k) => (o[k] = best(k), o), {});
  function dared(h) { const [k, e, sc, n] = h.split('.'); let nm = '친구'; try { nm = decodeURIComponent(n || '').slice(0, 8) || nm; } catch (x) {} const s = Math.floor(+sc); if (!KINDS.includes(k) || !(+e > 0) || !(s > 0 && s < 1e6)) return home(); friend(nm, { [k]: s }); ST.mode = 'score'; ST.game = k; save(); home(); pop(`<div class="res win"><img src="${pic(CARD[k][1], 1)}" alt=""></div><h2>${esc(nm)}의 도전장!</h2><p>${KNAME[k]} <b>${num0(s)}점</b><br>같은 문제로 2분 동안 겨뤄요.</p><button class="main" data-a="go">도전!</button><button data-a="no">나중에</button>`); on(over, { go: () => attack(k, +e >>> 0, 0, { n: nm, s }), no: () => over.hidden = true }); }
  function scored() {
    const m = M, k = m.k, old = best(k), T = ST.top[k] = ST.top[k] || [], q = { s: m.score, d: day(), h: m.sides[0].hero, e: m.seed, o: m.daily ? 1 : 0 }; let at = -1; if (q.s > 0) { T.push(q); T.sort((a, b) => b.s - a.s); T.length = Math.min(10, T.length); at = T.indexOf(q); } save(); const g = m.goal, win = g && m.score > g.s; SFX(win || at === 0 ? 'win' : 'go');
    pop(`<div class="res win"><img src="${pic(q.h, g && !win ? 2 : 1)}" alt=""></div><h2>${num0(m.score)}점</h2><p>${g ? win ? `<b>${esc(g.n)}</b>의 ${num0(g.s)}점을 이겼어요!` : `<b>${esc(g.n)}</b>의 ${num0(g.s)}점까지 ${num0(g.s - m.score + 1)}점 모자라요` : at === 0 ? old ? `새 최고 기록! (이전 ${num0(old)}점)` : '첫 기록이에요!' : at > 0 ? `내 기록 ${at + 1}위` : `최고 기록 ${num0(old)}점`}${m.boards ? `<br>완성한 판 ${m.boards}개` : ''}</p>${q.s > 0 ? `<button class="main" data-a="send">${g ? '답장 도전장 보내기' : '친구에게 도전장 보내기'}</button>` : ''}<button data-a="re">${g || m.daily ? '같은 문제 다시' : '다시 도전'}</button><button data-a="rank">랭킹 보기</button><button data-a="swap">다른 게임</button>`);
    on(over, { send: () => send(k, q), re: () => attack(k, g || m.daily ? m.seed : Math.random() * 1e9 | 0, m.daily, g), rank: () => { drop(); M = null; rank(k, hub); }, swap: hub });
  }
  const full = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => toast('이 브라우저에서는 전체 화면을 쓸 수 없어요')); else toast('이 브라우저에서는 전체 화면을 쓸 수 없어요'); };
  const top = (t, r) => `<header><button class="back" data-a="back" aria-label="뒤로">←</button><h2>${t}</h2>${r || ''}</header>`;
  function help(back) {
    back = back || home; const HK = back === hub && ST.game !== 'all' ? [ST.game] : KINDS;
    show('help', top('놀이 방법') + `<div class="body">${HK.map(k => `<section class="${HK.length < 2 ? 'wide' : ''}"><h3>${ico(KI[k])}${KNAME[k]}</h3><ol>${HOW[k].map(s => `<li>${s}</li>`).join('')}</ol></section>`).join('')}
      <section class="wide"><h3>${itemIco('prank')}아이템</h3><p>퍼즐을 풀면 게이지가 차고, 가득 차면 <b>방해</b>와 <b>도움</b> 중 하나를 골라 바로 써요. 두 번까지 모아 둘 수 있어요. 방해를 한 번 맞으면 잠깐은 다시 걸리지 않고, 뒤처진 쪽은 게이지가 더 빨리 차요.</p>
      <div class="items">${ART.map(k => `<div class="${ITEMS[k].atk ? 'atk' : 'aid'}">${itemIco(k)}<b>${ITEMS[k].name}</b><small>${ITEMS[k].atk ? '방해' : '도움'}</small></div>`).join('')}</div></section>
      <section class="wide"><h3>키보드</h3><p>방향키로 움직이고 스페이스로 고르기, 1·2로 아이템 선택, Esc로 멈추기.<br>둘이서: 왼쪽은 WASD·스페이스·Q·E, 오른쪽은 방향키·엔터·&lt;·&gt;</p></section></div>`, back); on(ui, { back });
  }
  const optHtml = () => `<label>배경음악<input type="range" min="0" max="1" step=".05" value="${ST.m}" data-o="m"></label><label>효과음<input type="range" min="0" max="1" step=".05" value="${ST.s}" data-o="s"></label><label class="ck"><input type="checkbox" data-o="calm" ${ST.calm ? 'checked' : ''}>화면 흔들림 끄기</label>`;
  const optOn = r => $$('[data-o]', r).forEach(i => i.oninput = () => { ST[i.dataset.o] = i.type === 'checkbox' ? +i.checked : +i.value; VOL(ST.m, ST.s); const s = MV.scene(); if (s) s.calm = ST.calm; save(); });
  function opt() { pop(`<h2>설정</h2><div class="opts">${optHtml()}</div><button class="main" data-a="ok">닫기</button>`); optOn(over); on(over, { ok: () => over.hidden = true }); }

  // ───────── 고르기: AI 대전, 둘이서 ─────────
  const heroCards = (sel, list) => `<div class="heroes">${HEROES.filter(h => (!h.lock || ST.end) && (!list || list.includes(h.id))).map(h => `<button class="hero ${h.id === sel ? 'on' : ''}" data-a="hero:${h.id}" style="--c:${h.col}"><img src="${pic(h.id)}" alt=""><b>${h.name}</b><small>${h.p}</small></button>`).join('')}</div>`;
  const kindChips = sel => `<div class="kinds">${['all', ...KINDS].map(k => `<button class="${k === sel ? 'on' : ''}" data-a="kind:${k}">${ico(KI[k])}<b>${k === 'all' ? '삼종 경기' : KNAME[k]}</b><small>${k === 'all' ? '세 게임 섞어 대전' : CARD[k][2]}</small></button>`).join('')}</div>`;
  // 고른 것: 'pang'(한 판), 'pang3'(3판 2선승), 'all'(삼종 경기)
  const base = p => String(p).replace('3', ''), okPick = p => p === 'all' || KINDS.includes(base(p)) && /^[a-z]+3?$/.test(p), pickOf = () => ST.game === 'all' ? 'all' : ST.game + (ST.bo === 3 ? '3' : ''), pname = p => p === 'all' ? '삼종 경기 (3판 2선승)' : KNAME[base(p)] + (p.endsWith('3') ? ' (3판 2선승)' : ' (한 판)');
  const kindsOf = p => p === 'all' ? MC.rngOf(Math.random() * 1e9).mix(KINDS.slice()) : p.endsWith('3') ? [base(p), base(p), base(p)] : [p];
  const boChips = () => ST.game === 'all' ? '' : `<div class="chips">${[1, 3].map(n => `<button class="${ST.bo === n ? 'on' : ''}" data-a="bo:${n}">${n === 1 ? '한 판 승부' : '3판 2선승'}</button>`).join('')}</div>`;
  let two = 'pong';
  function setup(mode) {
    setBg(ST.game === 'all' ? 'bg0' : CARD[ST.game][0]); const lab = mode === 'two';
    show('setup', top(gname(ST.game) + ' · ' + (lab ? '둘이서' : 'AI 대전')) + `<div class="body"><h3>${lab ? '왼쪽 친구' : '내 친구'}</h3>${heroCards(ST.hero)}${lab ? `<h3>오른쪽 친구</h3><div class="p2">${heroCards(two)}</div>` : ''}${ST.game === 'all' ? '' : '<h3>승부 방식</h3>'}${boChips()}${lab ? '' : `<h3>상대 실력</h3><div class="chips">${LV.map((l, i) => `<button class="${i === ST.lv ? 'on' : ''}" data-a="lv:${i}">${l}</button>`).join('')}</div>`}</div><footer><button class="main" data-a="go">시작</button></footer>`, hub);
    on(ui, { back: hub, hero: (v, b) => { if (b.closest('.p2')) two = v; else ST.hero = v; $$('.hero', b.parentNode).forEach(q => q.classList.toggle('on', q === b)); save(); }, bo: (v, b) => { ST.bo = +v; mark(b); save(); }, lv: (v, b) => { ST.lv = +v; mark(b); save(); },
      go: () => { if (lab) return begin({ mode, kinds: kindsOf(pickOf()), sides: [{ hero: ST.hero, name: H(ST.hero).name }, { hero: two, name: H(two).name + (two === ST.hero ? ' 2' : '') }] }); const F = HEROES.filter(h => !h.lock && h.id !== ST.hero), f = ST.lv === 3 ? H('cloudking') : F[Math.random() * F.length | 0]; begin({ mode, lv: ST.lv, kinds: kindsOf(pickOf()), sides: [{ hero: ST.hero, name: myName() }, { hero: f.id, name: f.name }] }); } });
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
    try { await Promise.all([MV.start(), document.fonts ? Promise.race([document.fonts.load('40px Jua'), new Promise(r => setTimeout(r, 1500))]) : 0]); } catch (e) {} if (M !== m) return; round();
  }
  function round() {
    const m = M, k = m.kinds[m.round], duo = m.mode === 'two', S = MV.scene(); m.k = k; m.phase = 'intro'; m.over = 0; m.done = [0, 0]; m.t = 0; m.score = 0; m.boards = 0; m.beat = 0; m.pause = 0; m.sent = ''; m.next = 0; m.hz = m.haze * 1000; clk = 1000; clearTimeout(m.tm);
    ui.hidden = true; ui.innerHTML = ''; over.hidden = true; hud.hidden = false; document.body.dataset.scr = 'play'; hud.className = (duo ? 'duo' : m.solo ? 'solo' : 'vs') + ' k-' + k; setBg(m.bg || (m.sides[1] && m.sides[1].hero === 'cloudking' ? 'bg3' : { pang: 'bg0', pair: 'bg1', train: 'bg2' }[k])); BGM(m.mode === 'story' && !m.solo ? 'boss' : k);
    const who = (i, c) => { const s = m.sides[i]; return `<div class="who ${c}"><img src="${pic(s.hero)}" alt=""><div><b>${esc(s.name)}</b><div class="bar"><i></i></div></div><span class="wn">${m.kinds.length > 1 ? '●'.repeat(m.wins[i]) + '○'.repeat(2 - m.wins[i]) : ''}</span><em></em></div>`; };
    const its = i => `<div class="its" data-i="${i}"><div class="gz"><i></i><span>아이템</span></div><button data-a="it:${i}0"></button><button data-a="it:${i}1"></button></div>`;
    hud.innerHTML = `<div class="tb">${who(0, 'l')}<div class="mid"><b id="tm"></b><span><button data-a="pause" aria-label="멈춤">❚❚</button><button data-a="swap">게임 바꾸기</button></span></div>${m.mode === 'score' ? `<div class="goal"><b id="sc">0점</b>${m.goal ? `목표 ${esc(m.goal.n)} ${num0(m.goal.s)}점` : m.daily ? '오늘의 문제' : best(k) ? `최고 ${num0(best(k))}점` : '첫 도전'}</div>` : m.solo ? `<div class="goal">${m.c + 1}장 ${m.s + 1}단계${m.lvl.cap === 4 ? ' · 대기 4칸' : ''}</div>` : who(1, 'r')}</div>
      <div class="slot me"></div>${m.solo ? '' : '<div class="slot foe"></div>'}${its(0)}${duo ? its(1) : ''}${m.mode === 'net' ? `<div class="emo">${EMO.map((e, i) => `<button data-a="emo:${i}">${e}</button>`).join('')}</div>` : ''}<div id="ann"></div>`;
    on(hud, { pause, swap, it: v => useItem(+v[0], +v[1]), emo: v => { NET.send({ k: 'emo', e: +v }); bubble(0, EMO[v]); } });
    MV.sleep(false); const seed = (m.seed + m.round * 7919) >>> 0, o = Object.assign({ kind: k, seed }, m.lvl || VS[k]); S.calm = ST.calm; drop();
    m.sides.forEach((s, i) => { s.el = $(i ? '.who.r' : '.who.l', hud); s.v = new MV.View(S, { max: 1e9 }); s.lock = 0; s.key = 0; s.s = ''; s.p = 0; s.fx = {}; s.mute = 0; s.bot = null; if (m.mode === 'net' && i) { s.b = null; s.mk = [o.w, o.h, k]; return; } s.b = MC.make(Object.assign({}, o, { hero: s.hero, solo: m.solo })); if (i && !duo) { s.bot = new MC.Bot(s.b, m.lv, seed ^ 0x5bd1); s.mk = [o.w, o.h, k]; } });
    m.views = live = m.sides.map(s => s.v); S.app = { down, move, up, tick: draw }; ptr.clear(); fit(); m.sides.forEach(s => s.mk || s.v.bind(s.b)); items(); prog(); intro(k);
  }
  function fit() { if (!M || !M.views) return; const d = MV.fit(), R = $$('.slot', hud); M.sides.forEach((s, i) => { const r = R[i] && R[i].getBoundingClientRect(); if (!r) return; s.v.rect(r.left * d, r.top * d, r.width * d, r.height * d); s.v.relayout(); }); }
  let ft; const refit = () => { clearTimeout(ft); ft = setTimeout(() => { if (M && M.views && !hud.hidden) fit(); }, 120); }; addEventListener('resize', refit); addEventListener('orientationchange', refit);

  function intro(k) {
    const m = M, first = !ST.seen[k] && m.mode !== 'net'; const count = () => { m.phase = 'count'; m.cd = 3; m.cAt = clk; ann(`<div class="cnt"><h2>${m.kinds.length > 1 ? `${m.round + 1}번째 판 · ` : ''}${KNAME[k]}</h2><p>${m.lvl && m.lvl.cap === 4 ? '이번에는 대기 자리가 4칸뿐이에요!' : KD[k]}</p><b>3</b></div>`); SFX('count'); };
    if (!first) return count(); pop(`<h2>${KNAME[k]}</h2><ol class="how">${HOW[k].map(s => `<li>${s}</li>`).join('')}</ol><button class="main" data-a="ok">알겠어요!</button>`); on(over, { ok: () => { ST.seen[k] = 1; save(); over.hidden = true; count(); } });
  }
  const ann = h => { const a = $('#ann'); if (a) a.innerHTML = h || ''; };
  function bubble(i, h) { const e = M && M.sides[i] && M.sides[i].el; if (!e) return; const b = $('em', e); b.innerHTML = h; b.className = ''; void b.offsetWidth; b.className = 'on'; }
  function face(i, p, ms) { const s = M.sides[i]; if (!s || !s.el) return; const g = $('img', s.el); g.src = pic(s.hero, p); clearTimeout(s.ft); if (ms) s.ft = setTimeout(() => g.src = pic(s.hero), ms); }

  // 아이템 단추: 방해 하나와 도움 하나
  function items() {
    if (!M) return; $$('.its', hud).forEach(e => { const b = M.sides[+e.dataset.i].b, o = b.offers[0], sig = (o || []).join() + b.offers.length; if (e.sig !== sig) { e.sig = sig; e.classList.toggle('on', !!o); $$('button', e).forEach((q, j) => { q.disabled = !o; q.className = o ? ITEMS[o[j]].atk ? 'atk' : 'aid' : ''; q.innerHTML = o ? `${itemIco(o[j])}<span><b>${ITEMS[o[j]].name}</b><small>${ITEMS[o[j]].d[b.kind]}</small></span>` : '<span class="q">?</span>'; }); if (o) SFX('item'); } const f = M.sides[1 - e.dataset.i], sf = f && (f.b ? f.b.fx.safe > clk : f.fx.sf); $$('button', e).forEach((q, j) => o && q.classList.toggle('hold', !!(sf && ITEMS[o[j]].atk))); $('.gz i', e).style.width = Math.min(100, b.gauge / b.need * 100) + '%'; $('.gz span', e).textContent = b.offers.length > 1 ? '아이템 2개!' : o ? '하나를 골라 쓰세요' : '아이템'; });
  }
  function useItem(i, j) { const s = M.sides[i]; if (M.phase !== 'play' || M.pause || !s.b || !s.b.offers.length || s.b.done()) return; const k = s.b.offers.shift()[j]; s.b.charge(0); cast(i, k); items(); }
  function cast(i, k) {
    const m = M, s = m.sides[i], f = m.sides[1 - i], S = MV.scene(), d = S.dpr, now = clk; if (!ITEMS[k].atk) { apply(i, s.b.aid(k, now)); SFX('aid'); bubble(i, itemIco(k)); if (m.mode === 'net') NET.send({ k: 'aid', i: k }); return after(i); }
    if (!f) return; const sd = Math.random() * 1e9 | 0, lg = s.hero === 'danpung' ? 1.25 : 1, wd = s.hero === 'cloudking' ? 1 : 0; SFX('throw'); S.throwItem(k, s.v.center(), f.v.center(), () => {}); bubble(i, itemIco(k)); face(i, 1, 900);
    if (m.mode === 'net') return NET.send({ k: 'atk', r: m.round, i: k, sd, lg, wd }); setTimeout(() => { if (M === m && m.phase === 'play' && !m.over) hurt(1 - i, k, sd, lg, wd); }, 460);
  }
  function hurt(i, k, sd, lg, wd) { // 방해가 도착함
    const s = M.sides[i], b = s.b; if (!b || b.done()) return null; const ev = b.hit(k, sd, clk, lg, wd), t = ev[0] ? ev[0].t : ''; apply(i, ev); told(i, k, t); after(i); return t;
  }
  function told(i, k, t) { const me = i === 0 || M.mode === 'two', S = MV.scene(), v = M.sides[i].v, c = v.center(); if (t === 'block' || t === 'miss' || t === 'immune') { SFX('guard'); S.say(c[0], c[1], t === 'block' ? '방패로 막았다!' : t === 'immune' ? '얼음은 안 통해!' : '이미 단단히 대비 중!', 70 * S.dpr * (me ? 1 : .6)); } else { face(i, 2, 1500); S.say(c[0], c[1], ITEMS[k].name + '!', 90 * S.dpr * (me ? 1 : .55)); if (me) { SFX('hurt'); S.shake(.008); const q = $$('.slot', hud)[i]; q.classList.remove('hit'); void q.offsetWidth; q.classList.add('hit'); } } }
  function apply(i, ev) { const s = M.sides[i]; if (i === 0) points(ev); if (!s.mk) s.v.play(ev); if (ev.some(e => e.t === 'jam')) { s.lock = clk + 2600; if (s.bot) s.bot.at = clk + 3200; } }
  function after(i) { const s = M.sides[i]; if (!s.b) return; prog(); if (s.b.done() && !M.done[i]) { M.done[i] = M.t; if (M.mode === 'score') return nextBoard(); if (M.mode === 'net') { NET.send({ k: 'done', r: M.round, t: M.t }); ann('<div class="wait">다 풀었어요! 결과를 확인하는 중…</div>'); if (NET.role === 'host') netJudge(); } else finish(i); } }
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
    if (A[e.code]) key(0, ...A[e.code]); else if (B[e.code]) key(r, ...B[e.code]); else if (e.code === 'Space') { if (!e.repeat) key(0, 0, 0, 1); } else if (e.code === 'Enter') { if (!e.repeat) key(r, 0, 0, 1); } else if (e.code === 'KeyQ' || (!duo && e.code === 'Digit1')) useItem(0, 0); else if (e.code === 'KeyE' || (!duo && e.code === 'Digit2')) useItem(0, 1); else if (duo && e.code === 'Comma') useItem(1, 0); else if (duo && e.code === 'Period') useItem(1, 1); else u = 0; if (u) e.preventDefault();
  });

  // ───────── 시계: 화면이 가려져도 온라인 경기는 계속 흐르도록 그림과 분리 ─────────
  setInterval(() => {
    const t = performance.now(), dt = Math.min(t - last, M && M.mode === 'net' ? 5000 : 200); last = t; const m = M; if (!m || hud.hidden || m.pause || m.over) return; if (document.hidden && m.mode !== 'net') return; if (m.phase !== 'count' && m.phase !== 'play') return; clk += dt;
    if (m.phase === 'count') { const n = 3 - Math.floor((clk - m.cAt) / 900); if (n !== m.cd) { m.cd = n; if (n > 0) { const b = $('#ann b'); if (b) b.textContent = n; SFX('count'); } else { m.phase = 'play'; ann('<div class="go">시작!</div>'); SFX('go'); setTimeout(() => M === m && m.phase === 'play' && !m.over && ann(''), 700); } } return; }
    m.t += dt; const lim = m.limit || 240, left = Math.max(0, lim - m.t / 1000), tm = $('#tm'), s = Math.ceil(left), txt = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); if (tm.textContent !== txt) { tm.textContent = txt; tm.classList.toggle('hot', s <= 20); if (s <= 10 && s > 0) SFX('count'); }
    m.sides.forEach((q, i) => { if (!q.b) return; const f = m.sides[1 - i]; q.b.rate = f ? 1 + Math.max(0, Math.min(.6, (f.p - q.p) * 1.2)) : 1; if (q.bot) { const ev = q.bot.step(clk, f, k => cast(i, k)); if (ev && !q.b.done()) apply(i, ev); if (M === m && !m.over) after(i); } });
    if (M !== m || m.over) return; if (m.haze && m.t > m.hz) { m.hz += m.haze * 1000; const k = MC.ATK[Math.random() * 4 | 0]; toast(`<img src="${pic('cloudking', 1)}" alt=""> 먹구름 대왕의 심술!`, 1500); SFX('warn'); hurt(0, k, Math.random() * 1e9 | 0, .8); }
    items(); if (m.mode === 'net') netTick(t); if (left <= 0 && !m.over) { if (m.mode === 'net') { if (NET.role === 'host') netJudge(1); } else if (m.solo) finish(-1); else { const d = m.sides[0].p - m.sides[1].p; finish(Math.abs(d) < .001 ? 2 : d > 0 ? 0 : 1, 1); } }
  }, 50);
  function draw(t, dt) { const m = M; if (!m || !m.views) return; m.sides.forEach(s => { if (s.mk) { if (s.b) { s.v.small(s.mk, s.b.snap()); s.v.smallFx({ ice: s.b.fx.ice > clk ? s.b.fx.iceAt : [], cloud: s.b.fx.cloud > clk ? s.b.fx.cloudAt : [] }); } else if (s.s) { s.v.small(s.mk, s.s); s.v.smallFx({ ice: s.fx.i, cloud: s.fx.c }); } else s.v.small(s.mk, ''); } else s.v.tick(clk, m.pause ? 0 : dt); }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && M && M.mode !== 'net' && M.phase === 'play' && !M.pause && !M.over) pause(); });

  // ───────── 멈춤과 결과 ─────────
  function pause() { const m = M; if (!m || m.over || !over.hidden) return; const net = m.mode === 'net'; m.pause = net ? 0 : 1; pop(`<h2>${net ? '메뉴' : '잠깐 멈춤'}</h2>${net ? '<p>온라인 경기는 멈추지 않아요.</p>' : ''}<div class="opts">${optHtml()}</div><button class="main" data-a="on">계속하기</button>${net ? '' : '<button data-a="re">처음부터 다시</button>'}<button data-a="sw">게임 바꾸기</button><button data-a="out">${net ? '기권하고 나가기' : '나가기'}</button>`); optOn(over); on(over, { on: resume, sw: () => { over.hidden = true; swap(); }, re: () => again(), out: () => m.mode === 'story' ? (M = null, map()) : hub() }); }
  function resume() { over.hidden = true; if (M) M.pause = 0; }
  function again() { const m = M; if (m.mode === 'score') return attack(m.k, m.seed, m.daily, m.goal); m.wins = [0, 0]; m.seed = Math.random() * 1e9 | 0; if (m.mode === 'ai' || m.mode === 'two') m.kinds = kindsOf(pickOf()); m.round = 0; round(); }
  // w: 이긴 쪽(0, 1), 2=비김, -1=시간 초과
  function finish(w, late) {
    const m = M; if (m.over) return; m.over = 1; m.phase = 'end'; ann(''); if (m.mode === 'score') { SFX('go'); ann('<div class="go">끝!</div>'); m.tm = setTimeout(() => { if (M === m) { ann(''); scored(); } }, 1200); return; } const win = w === 0, solo = m.solo; if (w === 0 || w === 1) m.wins[w]++; m.sides.forEach((_, i) => face(i, w === i ? 1 : w === 2 ? 0 : 2)); const need = m.kinds.length > 1 ? 2 : 1, fin = solo || m.wins[0] >= need || m.wins[1] >= need || m.round >= m.kinds.length - 1; SFX(win || m.mode === 'two' ? 'win' : w === 2 ? 'go' : 'lose');
    const c = m.sides[0].v.center(), S = MV.scene(); if (win) for (let i = 0; i < 6; i++) setTimeout(() => S.burst(c[0] + (Math.random() - .5) * 400, c[1] + (Math.random() - .5) * 300, [0xffd86b, 0xff9ab0, 0x9be0ff][i % 3], 18, 80), i * 130);
    m.tm = setTimeout(() => { if (M === m) result(w, fin, late); }, 1100);
  }
  function record(W) { const k = M.mode === 'net' ? base(R.pick) : ST.game, q = ST.rec[k] = ST.rec[k] || [0, 0]; if (W < 2) q[W]++; }
  function result(w, fin, late) {
    const m = M, duo = m.mode === 'two', a = m.sides[0], f = m.sides[1], tot = m.wins[0] === m.wins[1] ? 2 : m.wins[0] > m.wins[1] ? 0 : 1, W = fin && !m.solo ? tot : w; let t, sub = '', stars = 0;
    if (m.solo) { t = w === 0 ? '성공!' : '시간이 다 됐어요'; const left = 1 - m.t / 1000 / m.limit; stars = w === 0 ? left >= .4 ? 3 : left >= .15 ? 2 : 1 : 0; sub = w === 0 ? `${Math.round(m.t / 1000)}초 걸렸어요` : `${Math.round(a.p * 100)}%까지 풀었어요. 거의 다 왔어요!`; }
    else { const nm = W === 2 ? '' : m.sides[W].name; t = W === 2 ? '비겼어요!' : duo ? `${esc(nm)} 승리!` : W === 0 ? fin ? '승리!' : '이번 판 승리!' : fin ? '아쉽게 졌어요' : '이번 판은 졌어요'; sub = late ? '시간이 끝나 더 많이 푼 쪽이 이겼어요' : `${Math.round(a.p * 100)}% 대 ${Math.round(f.p * 100)}%`; if (m.kinds.length > 1) sub += ` · ${m.wins[0]} : ${m.wins[1]}`; if (m.mode === 'story' && fin && W === 0) { const d = a.p - f.p; stars = m.kinds.length > 1 ? (m.wins[1] ? 2 : 3) : d >= .25 ? 3 : d >= .1 ? 2 : 1; } }
    if (stars) { const k = skey(m.c, m.s); ST.stars[k] = Math.max(ST.stars[k] || 0, stars); } if (fin && m.mode !== 'two' && !m.solo && m.mode !== 'story') { record(W); } save();
    const heroes = m.solo ? `<img src="${pic(a.hero, w === 0 ? 1 : 2)}" alt="">` : `<img src="${pic(a.hero, W === 0 ? 1 : W === 2 ? 0 : 2)}" alt=""><img class="r" src="${pic(f.hero, W === 1 ? 1 : W === 2 ? 0 : 2)}" alt="">`, net = m.mode === 'net', okS = m.mode === 'story' && stars;
    pop(`<div class="res ${W === 0 || duo ? 'win' : ''}">${heroes}</div><h2>${t}</h2>${m.mode === 'story' && stars ? `<div class="stars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}">★</i>`).join('')}</div>` : ''}<p>${sub}</p>${!fin ? `<button class="main" data-a="next">${net && NET.role !== 'host' ? '방장이 다음 판을 열어요' : '다음 판: ' + KNAME[m.kinds[m.round + 1]]}</button>` : okS ? `<button class="main" data-a="go">${m.s === 3 ? '이야기 계속' : '다음 단계'}</button><button data-a="re">다시 하기</button>` : net ? `<button class="main" data-a="rm">한 판 더!</button><p id="rm"></p>` : '<button class="main" data-a="re">다시 하기</button>'}${fin ? `<button data-a="out">${m.mode === 'story' ? '이야기 지도' : net ? '방 나가기' : '다른 게임'}</button>${net ? '<button data-a="sw">게임 바꾸기</button>' : ''}` : ''}`);
    if (!fin && !net) { m.tm = setTimeout(() => { if (M === m && m.over) nx(); }, 6000); } if (!fin && net && NET.role === 'host') m.tm = setTimeout(() => { if (M === m && m.over) nx(); }, 5000); if (net && NET.role !== 'host' && !fin) $('button.main', over).disabled = true;
    const nx = () => { clearTimeout(m.tm); if (net) return netStart(m.round + 1); m.round++; round(); };
    on(over, { next: nx, sw: askSwap, re: () => m.mode === 'story' ? begin(Object.assign({}, m, { wins: [0, 0], seed: 0, views: null, _v: drop(m) })) : again(), out: () => m.mode === 'story' ? (M = null, map()) : hub(), rm: (_, b) => { b.disabled = true; $('#rm').textContent = '친구를 기다리는 중…'; m.ready = 1; NET.send({ k: 're' }); rematch(); },
      go: () => { drop(m); M = null; const c = m.c, s = m.s; if (s < 3) return stage(c, s + 1); const back = () => map(); if (c === 5) { const first = !ST.end; ST.end = 1; ST.ends[ST.game] = 1; save(); talk(tale().CH[5].win, tale().end, () => { back(); if (first) { pop(`<div class="res win"><img src="${pic('cloudking', 1)}" alt=""></div><h2>먹구름 대왕이 친구가 됐어요!</h2><p>이제 모든 대전에서 먹구름 대왕을 고를 수 있어요.</p><button class="main" data-a="ok">야호!</button>`); on(over, { ok: () => over.hidden = true }); } }); } else talk(tale().CH[c].win, 'bg' + tale().CH[c].bg, back); } });
  }
  let live = []; const drop = () => { live.forEach(v => { v.clear(); v.root.destroy(); }); live = []; }; // 지난 경기의 판 치우기 (나갔다 들어와도 겹치지 않게)

  // ───────── 친구 대전 ─────────
  let R = null; // 방: { me, pal, pick }
  function netHome(code, msg) {
    ST.mode = 'net';
    NET.close(); drop(); M = null; R = null; setBg('bg2'); BGM('home');
    show('net', top('친구와 대전 · ' + gname(ST.game)) + `<div class="body"><label class="nm">내 이름<input id="nm" maxlength="8" value="${esc(ST.name)}" placeholder="${H(ST.hero).name}"></label><h3>내 친구</h3>${heroCards(ST.hero)}<div class="two"><section><h3>방 만들기</h3><p>코드를 친구에게 알려 주면 바로 시작할 수 있어요.</p><button class="main" data-a="make">방 만들기</button></section><section><h3>코드로 들어가기</h3><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="다섯 자리" value="${esc(code || '')}"><button class="main" data-a="join">들어가기</button></section></div><p class="msg" id="msg">${msg || ''}</p></div>`, hub);
    const nm = () => { ST.name = $('#nm').value.trim().slice(0, 8); save(); }, say = s => { const e = $('#msg'); if (e) e.textContent = s; }, busy = v => $$('button.main', ui).forEach(b => b.disabled = v);
    const go = p => { busy(true); say('연결하는 중… 보통 몇 초면 돼요'); p.then(c => { if (scr === 'net') lobby(c); }).catch(e => { say(e.message); busy(false); }); };
    const join = () => { nm(); const c = $('#cd').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return say('다섯 자리 코드를 적어 주세요'); R = { pick: pickOf() }; go(NET.join(c, ear)); };
    on(ui, { back: hub, hero: (v, b) => { ST.hero = v; mark(b); save(); }, make: () => { nm(); R = { pick: pickOf() }; go(NET.host(ear)); }, join }); $('#cd').onkeydown = e => { if (e.key === 'Enter') join(); };
  }
  const link = () => location.origin + location.pathname + '#' + NET.code;
  function lobby() {
    if (!R) return; const host = NET.role === 'host', p = R.pal; setBg('bg2');
    show('lobby', top(host ? '친구 기다리는 방' : '친구의 방') + `<div class="body"><div class="code"><small>방 코드</small><b>${NET.code}</b><button data-a="copy">초대 링크 복사</button></div><div class="vs2"><figure><img src="${pic(ST.hero, p ? 1 : 0)}" alt=""><figcaption>${esc(myName())}</figcaption></figure><span>VS</span><figure class="${p ? '' : 'no'}">${p ? `<img class="r" src="${pic(p.hero, 1)}" alt="">` : '<i>?</i>'}<figcaption>${p ? esc(p.name) : '기다리는 중…'}</figcaption></figure></div>${host ? kindChips(ST.game) + `<div id="bo">${boChips()}</div>` : `<p class="msg">방장이 고른 게임: <b>${pname(R.pick)}</b></p>`}</div><footer>${host ? `<button class="main" data-a="go" ${p ? '' : 'disabled'}>${p ? '시작' : '친구가 들어오면 시작할 수 있어요'}</button>` : '<p class="msg">방장이 시작하면 바로 시작돼요</p>'}</footer>`, () => netHome());
    on(ui, { back: () => netHome(), copy: async () => { try { await navigator.clipboard.writeText(link()); toast('초대 링크를 복사했어요. 친구에게 보내 주세요!'); } catch (e) { toast('주소 뒤에 #' + NET.code + ' 를 붙여 보내 주세요', 4000); } }, kind: (v, b) => { ST.game = v; save(); mark(b); $('#bo').innerHTML = boChips(); R.pick = pickOf(); NET.send({ k: 'set', p: R.pick }); }, bo: (v, b) => { ST.bo = +v; save(); mark(b); R.pick = pickOf(); NET.send({ k: 'set', p: R.pick }); }, go: () => { M = null; R.seed = Math.random() * 1e9 | 0; R.kinds = kindsOf(R.pick); R.wins = [0, 0]; netStart(0); } });
  }
  const clean = m => ({ name: String(m.name || '친구').slice(0, 8), hero: HEROES.some(h => h.id === m.hero) ? m.hero : 'pong' }), num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
  const inNet = () => M && M.mode === 'net';
  function netStart(r) { R.r = r; R.cur = { k: 'start', r, seed: R.seed, kinds: R.kinds, w: R.wins }; R.end = null; NET.send(R.cur); netGo(r); }
  function netGo(r) { if (inNet() && M.gid === R.seed) { M.wins = NET.role === 'host' ? R.wins.slice() : R.wins.slice().reverse(); M.round = r; return round(); } if (M) drop(M); const w = NET.role === 'host' ? R.wins.slice() : R.wins.slice().reverse(); begin({ mode: 'net', gid: R.seed, seed: R.seed, kinds: R.kinds, wins: w, sides: [{ hero: ST.hero, name: myName() }, { hero: R.pal.hero, name: R.pal.name }] }).then(() => {}); }
  // 방장이 양쪽의 끝난 시각을 비교해 이긴 쪽을 정한다 (먼저 도착한 신호가 아니라 실제로 걸린 시간)
  function netJudge(late) { const m = M; if (m.jt) return; m.jt = setTimeout(() => { m.jt = 0; if (M !== m || m.over) return; const [a, b] = m.done; let w; if (a || b) w = a && b ? (Math.abs(a - b) < 60 ? 2 : a < b ? 0 : 1) : a ? 0 : 1; else { const d = m.sides[0].p - m.sides[1].p; w = Math.abs(d) < .001 ? 2 : d > 0 ? 0 : 1; } if (w < 2) R.wins[w]++; R.end = { k: 'end', r: m.round, w, late: !(a || b) }; NET.send(R.end); finish(w, R.end.late); }, late ? 900 : 700); }
  function netTick(t) { const m = M, b = m.sides[0].b; if (t < (m.next || 0)) return; const s = b.snap(), f = { i: b.fx.ice > clk ? b.fx.iceAt : [], c: b.fx.cloud > clk ? b.fx.cloudAt : [], sh: b.fx.shield, sf: b.fx.safe > clk ? 1 : 0 }, sig = s + JSON.stringify(f); m.next = t + 160; if (sig === m.sent && t < m.force) return; m.sent = sig; m.force = t + 1200; NET.send({ k: 'st', r: m.round, s, p: +b.progress().toFixed(3), f }); if (m.done[0]) NET.send({ k: 'done', r: m.round, t: m.done[0] }); }
  function rematch() { if (inNet() && M.ready && R.ready && NET.role === 'host') { R.ready = 0; R.seed = Math.random() * 1e9 | 0; R.kinds = kindsOf(R.pick); R.wins = [0, 0]; netStart(0); } }
  const nets = s => { const e = $('#net'); e.textContent = s || ''; e.hidden = !s; };
  const ear = {
    me: () => ({ name: myName(), hero: ST.hero, b: bests() }),
    msg(m) {
      const s = M && M.sides && M.sides[1];
      if (m.k === 'hello') { const back = R.pal && inNet(); R.pal = clean(m); friend(R.pal.name, m.b); NET.send(Object.assign({ k: 'hi', p: R.pick }, ear.me())); if (back) { if (R.cur) NET.send(R.cur); if (R.end) NET.send(R.end); } else { SFX('item'); lobby(); } }
      else if (m.k === 'hi') { R.pal = clean(m); friend(R.pal.name, m.b); R.pick = okPick(m.p) ? m.p : 'all'; if (!inNet()) lobby(); }
      else if (m.k === 'set') { R.pick = okPick(m.p) ? m.p : 'all'; if (!inNet()) lobby(); }
      else if (m.k === 'no') { netHome('', esc(m.m)); }
      else if (m.k === 'start' && R.pal) { if (!Array.isArray(m.kinds) || !m.kinds.every(k => KINDS.includes(k)) || !m.kinds.length || m.kinds.length > 3) return; const r = num(m.r, 0, m.kinds.length - 1) | 0; if (inNet() && M.gid === m.seed && M.round === r && M.phase) return; R.seed = m.seed >>> 0; R.kinds = m.kinds; R.wins = [num(m.w && m.w[0], 0, 2), num(m.w && m.w[1], 0, 2)]; R.ready = 0; netGo(r); }
      else if (!inNet()) { if (m.k === 'bye') gone('친구가 방을 나갔어요'); }
      else if (m.k === 'sw') { if (M.over) return swapOk(); const a = $('#ask'); a.hidden = false; a.innerHTML = '<p>친구가 다른 게임으로 바꾸고 싶대요</p><button class="main" data-a="y">좋아요</button><button data-a="n">계속할래요</button>'; on(a, { y: swapOk, n: () => { a.hidden = true; NET.send({ k: 'swno' }); } }); }
      else if (m.k === 'swok') toLobby(); else if (m.k === 'swno') toast('친구가 이번 판은 계속하고 싶대요');
      else if (m.k === 'st' && m.r === M.round && M.phase !== 'end') { const [w, h, k] = s.mk, P = String(m.s).split('|'); if (P[0].length !== w * h || !/^[0-?c#.|]*$/.test(m.s) || (k === 'pang' && (P[1] || '').length !== w * h) || (k === 'train' && P.length !== 4)) return; const f = m.f || {}, ok = a => (Array.isArray(a) ? a : []).slice(0, 40).filter(i => Number.isInteger(i) && i >= 0 && i < w * h); s.s = m.s; s.p = num(m.p, 0, 1); s.fx = { i: ok(f.i), c: ok(f.c), sh: !!f.sh, sf: !!f.sf }; prog(); }
      else if (m.k === 'atk' && ITEMS[m.i] && ITEMS[m.i].atk) { const g = M; if (m.r !== g.round || g.phase !== 'play') return; bubble(1, itemIco(m.i)); SFX('warn'); MV.scene().throwItem(m.i, s.v.center(), g.sides[0].v.center(), () => {}); setTimeout(() => { if (M !== g || g.over || g.round !== m.r) return; const t = hurt(0, m.i, m.sd >>> 0, num(m.lg, 1, 1.25), !!m.wd); NET.send({ k: 'res', i: m.i, t }); }, 460); }
      else if (m.k === 'res' && ITEMS[m.i]) told(1, m.i, m.t); else if (m.k === 'aid' && ITEMS[m.i]) { bubble(1, itemIco(m.i)); toast(`상대가 ${ITEMS[m.i].name} 사용!`, 1300); }
      else if (m.k === 'done' && m.r === M.round && NET.role === 'host' && !M.over) { M.done[1] = Math.max(1, +m.t || 1); netJudge(); }
      else if (m.k === 'end' && NET.role === 'guest' && m.r === M.round && !M.over && M.phase) { const w = m.w === 2 ? 2 : m.w === 1 ? 0 : 1; finish(w, m.late); }
      else if (m.k === 'emo' && EMO[m.e]) bubble(1, EMO[m.e]); else if (m.k === 're') { R.ready = 1; const e = $('#rm'); if (e && !M.ready) e.textContent = '친구가 한 판 더 하고 싶대요!'; rematch(); } else if (m.k === 'bye') gone('친구가 방을 나갔어요');
    },
    lost() { nets('연결이 끊겨 다시 잇는 중…'); }, wait(n) { nets(`연결이 끊겨 다시 잇는 중… ${n}초`); }, back() { nets(''); toast('다시 연결됐어요!'); if (inNet()) { M.force = 0; M.sent = ''; } }, gone() { gone('친구와 연결이 끊어졌어요'); }
  };
  // 대전 중 게임 바꾸기: 상대가 좋다고 하면 승패 없이 둘 다 방으로 돌아가 다시 고른다
  function askSwap() { if (!inNet()) return; NET.send({ k: 'sw' }); toast('친구에게 게임을 바꿀지 물어봤어요'); }
  function swapOk() { NET.send({ k: 'swok' }); toLobby(); }
  function toLobby() { $('#ask').hidden = true; if (M) clearTimeout(M.tm); drop(); M = null; R.cur = R.end = null; R.ready = 0; BGM('home'); lobby(); toast(NET.role === 'host' ? '다음에 할 게임을 골라 주세요' : '방장이 다음 게임을 고르고 있어요'); }
  function gone(t) { nets(''); $('#ask').hidden = true; const role = NET.role, was = inNet() && !M.over; if (role === 'host' && !inNet()) { R.pal = null; NET.free(); toast(t); return lobby(); } NET.close(); if (!inNet()) return netHome('', t); const m = M; clearTimeout(m.tm); m.over = 1; if (was) { record(0); save(); } pop(`<h2>${t}</h2><p>${was ? '남아 있던 내가 이겼어요.' : '다음에 또 겨뤄요!'}</p><button class="main" data-a="out">친구 대전 화면으로</button>`); on(over, { out: () => { drop(m); M = null; netHome(); } }); }

  VOL(ST.m, ST.s); addEventListener('hashchange', () => { if (/^#(d=|[A-Z0-9]{5}$)/i.test(location.hash)) location.reload(); }); window.MA = { get M() { return M; }, get clk() { return clk; }, ST, begin, act, tap, useItem };
  const hash = location.hash.slice(1), code = hash.toUpperCase(); if (hash.startsWith('d=')) { history.replaceState(null, '', location.pathname); dared(hash.slice(2)); } else if (/^[A-Z0-9]{5}$/.test(code)) { history.replaceState(null, '', location.pathname); ST.mode = 'net'; netHome(code, '초대받은 방이에요. 이름을 정하고 들어가기를 누르세요.'); } else home();
})();
