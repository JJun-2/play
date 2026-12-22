(() => {
const L = LG, D = L.D, $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ls = { g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
let tok = ls.g('lg_tok'); if (!tok) { tok = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); ls.s('lg_tok', tok); }
$('nm').value = ls.g('td_name') || '용사';
const S = { role: null, G: null, V: null, me: 0, view: 0, build: null, sel: null, hov: null, drag: null, ev: 0, fx: [], pos: new Map(), R: null, net: null, code: '', shake: 0, vol: JSON.parse(ls.g('lg_vol') || '{"m":0.4,"s":0.6}') };
const V0 = () => S.V && S.V.pl[S.me];

// ---------- 그림 ----------
const IM = {}; ['s0', 's1', 's2', 's3', 's4', 'm', 'k'].forEach(n => { const i = new Image(); i.src = 'img/' + n + '.webp'; IM[n] = i; i.onload = () => { S.dirty = 1; }; }); IM.field = new Image(); IM.field.src = 'img/field.jpg'; IM.field.onload = () => { S.dirty = 1; };
const cell = d => d < 40 ? ['s' + Math.floor(d / 8), d % 8] : d < 48 ? ['m', d - 40] : d === 52 ? ['k', 0] : d === 53 ? ['k', 1] : d === 54 ? ['k', 6] : d === 55 ? ['k', 7] : ['k', d - 46];
const CS = 256;
function spr(c, d, x, y, h, o = {}) { // 발밑 중앙 기준
  const [n, k] = cell(d), im = IM[n]; if (!im.complete || !im.naturalWidth) return; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale((o.f ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a != null) c.globalAlpha = o.a; if (o.flt) c.filter = o.flt;
  c.drawImage(im, (k % 4) * CS, Math.floor(k / 4) * CS, CS, CS, -h / 2, -h * .97, h, h); c.restore(); }
function icon(cv, d) { cv.width = cv.height = 128; const go = () => { const c = cv.getContext('2d'); c.clearRect(0, 0, 128, 128); spr(c, d, 64, 125, 126); }; const im = IM[cell(d)[0]]; im.complete ? go() : im.addEventListener('load', go); }
const icons = r => r.querySelectorAll('canvas[data-d]').forEach(c => icon(c, +c.dataset.d));

// ---------- 소리: 모두 즉석 합성 ----------
let AC, mG, sG, lastS = {};
function audio() { if (AC) { AC.state === 'suspended' && AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } mG = AC.createGain(); sG = AC.createGain(); mG.connect(AC.destination); sG.connect(AC.destination); setVol(); song(); }
function setVol() { if (AC) { mG.gain.value = S.vol.m * .5; sG.gain.value = S.vol.s; } ls.s('lg_vol', JSON.stringify(S.vol)); }
function tone(f, t, d, ty, v, out, f2) { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); }
let nb; function noise(t, d, fr, v, out) { if (!nb) { nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = fr; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5, d); }
function snd(k) { if (!AC || !S.vol.s) return; const t = AC.currentTime; if (t - (lastS[k] || 0) < ({ hit: .07, shot: .08, die: .09, boom: .12 }[k] || .03)) return; lastS[k] = t; const r = .92 + Math.random() * .16, n = (...a) => noise(...a, sG), o = (...a) => tone(...a.slice(0, 5), sG, a[5]);
  ({ hit() { n(t, .07, 1500 * r, .16); o(170 * r, t, .06, 'triangle', .1, 90); }, shot() { o(720 * r, t, .09, 'triangle', .05, 300); }, die() { o(210 * r, t, .18, 'sawtooth', .05, 60); n(t, .14, 600, .1); }, boom() { o(110 * r, t, .3, 'sine', .28, 40); n(t, .22, 380, .22); }, build() { o(330, t, .1, 'triangle', .2); n(t, .1, 900, .2); }, up() { [440, 554, 659].forEach((f, i) => o(f, t + i * .06, .25, 'triangle', .14)); }, coin() { o(1180, t, .1, 'sine', .1); o(1570, t + .06, .16, 'sine', .1); }, no() { o(150, t, .16, 'square', .05, 110); }, leak() { o(196, t, .5, 'sawtooth', .1, 98); }, horn() { [147, 220].forEach(f => { o(f, t, .9, 'sawtooth', .09); o(f * 1.5, t + .25, .8, 'sawtooth', .06); }); }, boss() { [73, 78].forEach(f => o(f, t, 1.6, 'sawtooth', .16, 55)); }, win() { [294, 370, 440, 587].forEach((f, i) => o(f, t + i * .16, .8, 'triangle', .16)); }, lose() { [294, 277, 220, 147].forEach((f, i) => o(f, t + i * .25, .9, 'triangle', .14)); }, click() { o(520, t, .05, 'triangle', .07); }, say() { o(660, t, .08, 'sine', .1); o(880, t + .08, .12, 'sine', .1); } }[k] || (() => {}))(); }
// 자작곡: 라 단조 진행, 준비 때는 잔잔하게 전투 때는 북을 더함
function song() { const B = 60 / 84, ch = [[146.8, 220, 261.6], [116.5, 174.6, 233.1], [130.8, 196, 246.9], [110, 164.8, 220]], sc = [293.7, 349.2, 392, 440, 523.3, 587.3]; let bar = 0, nx = AC.currentTime + .1; setInterval(() => { if (AC.state !== 'running') return; if (nx < AC.currentTime) nx = AC.currentTime + .05; while (nx < AC.currentTime + 1) { const c = ch[Math.floor(bar / 2) % 4], F = S.V && S.V.s.ph === 'fight' && !S.V.s.over; c.forEach(f => tone(f, nx, B * 4.2, 'triangle', .07, mG)); for (let i = 0; i < 8; i++) { if ((i * 5 + bar * 3) % 7 < 4) tone(sc[(i * 2 + bar * 3 + (bar % 4) * i) % 6], nx + i * B / 2, B * 1.1, 'sine', .055, mG); if (F && (i % 4 === 0 || i === 3 || i === 6)) { tone(82, nx + i * B / 2, .22, 'sine', .3, mG, 42); } if (F && i % 2) noise(nx + i * B / 2, .05, 2600, .05, mG); } nx += B * 4; bar++; } }, 250); }
document.addEventListener('pointerdown', audio); document.addEventListener('keydown', audio);

// ---------- 공통 ----------
const show = id => { ['title', 'lobby', 'draft'].forEach(s => $(s).classList.toggle('on', s === id)); $('hud').hidden = id !== 'game'; };
let tt; function toast(t, ms) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), ms || 2300); }
function modal(h) { $('mbox').innerHTML = h; $('modal').hidden = !h; icons($('mbox')); }
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (_) {} a.remove(); } toast(m); };
const name = () => { const n = ($('nm').value.trim() || '용사').slice(0, 10); ls.s('td_name', n); return n; };
const HOW = `<h2>플레이 방법</h2><ol><li>준비 시간에 골드로 병사를 세웁니다. 적은 오른쪽에서 오니 방패는 오른쪽, 사수와 술사는 왼쪽이 좋습니다.</li><li>전투가 시작되면 병사가 스스로 싸웁니다. 쓰러져도 다음 라운드에 다시 일어납니다.</li><li>막지 못한 적은 왕에게 갑니다. 자기 길을 먼저 정리한 군단은 왕을 도우러 갑니다.</li><li>일꾼은 라운드마다 수정 8개를 캡니다. 수정으로 용병을 보내거나 왕을 강화하면 매 라운드 받는 골드가 늘어납니다.</li><li>왕이 쓰러지면 패배합니다. 군단전에서는 상대 왕을 먼저 쓰러뜨리면 승리합니다.</li></ol><table><tr><th>공격</th><th>강함 (125%)</th><th>약함 (80%)</th></tr><tr><td>베기</td><td>경장</td><td>중갑</td></tr><tr><td>관통</td><td>영체</td><td>경장</td></tr><tr><td>마법</td><td>중갑</td><td>영체</td></tr></table><p>단축키: 1~4 병사, Q 일꾼, U 강화, X 판매, Space 준비 완료. 세운 병사는 끌어서 옮길 수 있습니다.</p><div class="row"><button class="pri" data-x>알겠습니다</button></div>`;
$('modal').onclick = e => { if (e.target.id === 'modal' && !S.endShown || e.target.dataset.x != null) modal(''); };
$('bHow').onclick = () => modal(HOW);

// ---------- 방 ----------
const newR = hold => ({ mode: 'war', draft: 'pick', diff: 1, seats: [{ h: 1, name: name(), tok }, { ai: 1 }, { ai: 1 }, { ai: 1 }] });
const human = R => R.seats.filter(q => q.h).length;
function lobby() { const R = S.R, host = S.role === 'host'; $('oMode').value = R.mode; $('oDraft').value = R.draft; $('oDiff').value = R.diff; ['oMode', 'oDraft', 'oDiff'].forEach(i => $(i).disabled = !host); $('codeBox').hidden = !S.online; $('bGo').hidden = !host;
  $('seats').innerHTML = R.seats.map((q, i) => `<button data-i="${i}" class="${R.mode === 'war' && i > 1 ? 'b' : 'a'} ${q.h && i === S.me ? 'me' : ''}">${q.h ? esc(q.name) + (i === S.me ? ' (나)' : '') : q.ai ? 'AI 군단장' : '비어 있음'}<small>${R.mode === 'war' ? (i > 1 ? '상대 편' : '우리 편') : '수비대'} · ${q.h ? '플레이어' : host ? (R.mode === 'hold' ? '눌러서 AI 넣기·빼기' : '친구가 들어올 수 있음') : '눌러서 자리 옮기기'}</small></button>`).join('');
  if (host) $('lmsg').textContent = ''; else $('lmsg').textContent = '방장이 출정을 누르면 시작합니다'; }
const push = () => { lobby(); S.net && S.net.all({ k: 'lobby', R: { ...S.R, seats: S.R.seats.map(q => ({ ...q, tok: undefined })) } }); };
['oMode', 'oDraft', 'oDiff'].forEach(i => $(i).onchange = () => { const R = S.R; R.mode = $('oMode').value; R.draft = $('oDraft').value; R.diff = +$('oDiff').value; if (i === 'oMode') R.seats = R.seats.map(q => q.h ? q : R.mode === 'war' ? { ai: 1 } : {}); push(); });
$('seats').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, q = S.R.seats[i]; snd('click'); if (S.role === 'client') return S.net.send({ k: 'seat', i }); if (S.R.mode === 'hold' && !q.h) { S.R.seats[i] = q.ai ? {} : { ai: 1 }; push(); } };
function open(online) { S.role = 'host'; S.me = 0; S.online = online; S.R = newR(); show('lobby'); lobby(); }
$('bSolo').onclick = () => open(false);
$('bHost').onclick = async () => { $('err').textContent = '방을 여는 중입니다'; try { await peerLib(); await hostNet(); open(true); $('err').textContent = ''; } catch (e) { $('err').textContent = e.message; } };
$('bBack').onclick = () => leave();
const leave = () => { location.hash = ''; location.reload(); };
const link = () => location.href.split('#')[0] + '#' + S.code;
$('bLink').onclick = () => copy(link(), '초대 링크를 복사했습니다'); $('bCode').onclick = () => copy(S.code, '방 코드를 복사했습니다'); $('bInv').onclick = () => copy(link(), '초대 링크를 복사했습니다. 코드 ' + S.code);
const peerLib = () => new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('온라인 연결 파일을 불러오지 못했습니다')); document.head.append(s); });
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function hostNet(code) { return new Promise((ok, no) => { code = code || Array.from({ length: 5 }, () => CH[Math.floor(Math.random() * 32)]).join(''); const p = new Peer('tdy2-' + code), C = new Map(); let opened = 0;
  const to = setTimeout(() => no(new Error('온라인 서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요')), 15000);
  p.on('open', () => { clearTimeout(to); opened = 1; S.code = code; $('code').textContent = code; ok(); });
  p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) {} }, 2000); });
  p.on('error', e => { if (opened) return; clearTimeout(to); p.destroy(); if (e.type === 'unavailable-id' && !S.retry) { S.retry = 1; hostNet().then(ok, no); } else no(new Error('온라인 연결 오류: ' + (e.type || e.message))); });
  const drop = c => { const i = C.get(c)?.i; if (!C.delete(c)) return; try { c.close(); } catch (e) {} if (i == null || [...C.values()].some(q => q.i === i)) return; if (S.G) { const q = S.G.s.pl[i]; if (q && !q.bot) { q.bot = 1; q.rd = 0; q.wait = 20; tell(q.name + ' 연결 끊김. 20초 안에 돌아오지 않으면 AI가 맡습니다'); } } else { S.R.seats[i] = S.R.mode === 'war' ? { ai: 1 } : {}; push(); } };
  p.on('connection', c => { c.on('data', m => { const q = C.get(c); if (!m || typeof m !== 'object') return; if (q) q.t = Date.now();
      if (m.k === 'hello' && !q) { const nm = String(m.name || '친구').slice(0, 10), tk = String(m.tok || ''); let i = -1;
        if (S.G) { const P = S.G.s.pl; i = P.findIndex(x => x.tok && x.tok === tk && x.i !== S.me); if (i < 0) { i = P.findIndex(x => x.bot && x.team === P[S.me].team); if (i < 0) i = P.findIndex(x => x.bot); } if (i < 0) { c.send({ k: 'no', m: '이미 시작했고 남은 자리가 없습니다' }); return setTimeout(() => c.close(), 500); }
          for (const [o, w] of C) if (w.i === i) { C.delete(o); try { o.close(); } catch (e) {} } Object.assign(P[i], { name: nm, tok: tk, bot: 0, ai: 0, rd: 0 }); C.set(c, { i, t: Date.now(), ev: S.G.es }); c.send({ k: 'you', i }); c.send({ k: 'start' }); tell(nm + ' 합류'); return; }
        i = S.R.seats.findIndex(x => !x.h); if (i < 0) { c.send({ k: 'no', m: '방이 가득 찼습니다' }); return setTimeout(() => c.close(), 500); }
        S.R.seats[i] = { h: 1, name: nm, tok: tk }; C.set(c, { i, t: Date.now(), ev: 0 }); c.send({ k: 'you', i }); push(); snd('say'); }
      else if (!q) return;
      else if (m.k === 'seat' && !S.G) { const j = m.i | 0, t = S.R.seats[j]; if (t && !t.h) { S.R.seats[j] = S.R.seats[q.i]; S.R.seats[q.i] = S.R.mode === 'war' ? { ai: 1 } : {}; q.i = j; c.send({ k: 'you', i: j }); push(); } }
      else if (m.k === 'cmd' && S.G) S.G.cmd(q.i, m.c); });
    c.on('close', () => drop(c)); c.on('error', () => drop(c)); });
  setInterval(() => { for (const [c, q] of C) if (Date.now() - q.t > 9000) drop(c); }, 2000);
  S.net = { all: m => { for (const c of C.keys()) c.open && c.send(m); }, C };
}); }
const tell = t => { S.G && S.G.ev.push([++S.G.es, 'n', -1, t]); };
let conn, joined = 0;
function join(code, again) { return peerLib().then(() => new Promise((ok, no) => { const p = new Peer(); let done = 0; const to = setTimeout(() => { p.destroy(); no(new Error('방을 찾지 못했습니다. 코드를 확인해 주세요')); }, 14000);
  p.on('error', e => { if (done) return; clearTimeout(to); p.destroy(); no(new Error(e.type === 'peer-unavailable' ? '그 코드의 방이 없습니다' : '연결 오류: ' + (e.type || e.message))); });
  p.on('open', () => { const c = p.connect('tdy2-' + code, { reliable: true }); c.on('open', () => { done = 1; clearTimeout(to); conn && conn.p !== p && conn.p.destroy(); conn = { p, c, code, t: Date.now(), on: 1 }; S.role = 'client'; S.code = code; S.online = true; S.net = { send: m => c.open && c.send(m) }; $('code').textContent = code; c.send({ k: 'hello', name: name(), tok }); ok(); });
    c.on('data', m => { conn.t = Date.now(); if (m.k === 'you') S.me = m.i; else if (m.k === 'lobby') { S.R = m.R; show('lobby'); lobby(); } else if (m.k === 'start') begin(); else if (m.k === 'no') { conn.on = 0; $('err').textContent = m.m; modal(''); show('title'); } else if (m.k === 'save') { ls.s('lg_save', m.d); ls.s('lg_code', S.code); } else if (m.k === 'snap') { if (!S.live) begin(); S.V = m.d; feed(); } });
    c.on('close', () => { if (conn.c === c) conn.t = 0; }); }); })); }
$('bJoin').onclick = () => { const c = $('jc').value.trim().toUpperCase(); if (c.length !== 5) { $('err').textContent = '방 코드 5자리를 넣어 주세요'; return; } $('err').textContent = '방에 들어가는 중입니다'; $('bJoin').disabled = true; join(c).then(() => $('err').textContent = '', e => $('err').textContent = e.message).finally(() => $('bJoin').disabled = false); };
setInterval(() => { if (!conn || !conn.on || S.endShown) return; S.net.send({ k: 'hb' }); if (Date.now() - conn.t > 7000 && !conn.re) { conn.re = 1; toast('방장과 연결이 끊겼습니다. 다시 연결하는 중입니다', 6000); join(conn.code).then(() => { S.ev = 0; toast('다시 연결했습니다'); }, () => { conn.re = 0; }); } }, 2000);

// ---------- 시작 ----------
$('bGo').onclick = () => { const R = S.R, pl = []; R.seats.forEach((q, i) => { if (q.h || q.ai) pl.push({ ...q, name: q.h ? q.name : ['', '새벽별', '검은 까마귀', '붉은 낫'][i] || 'AI', ai: q.h ? 0 : 1, team: R.mode === 'war' && i > 1 ? 1 : 0, seat: i }); });
  S.G = L.create({ mode: R.mode, draft: R.draft, diff: R.diff, players: pl }); S.me = pl.findIndex(p => p.tok === tok);
  if (S.net) for (const [c, q] of S.net.C) { q.i = pl.findIndex(p => p.seat === q.i); c.send({ k: 'you', i: q.i }); c.send({ k: 'start' }); }
  run(); };
function run() { S.G.onPrep = save; begin(); let last = performance.now(), acc = 0; const tick = () => { const n = performance.now(); let dt = Math.min(1, (n - last) / 1000) * S.G.s.sp; last = n; while (dt > 0) { const h = Math.min(.05, dt); S.G.step(h); dt -= h; } S.V = S.G.snap(S.ev); feed(); acc++; if (S.net && acc % 2 === 0) for (const [c, q] of S.net.C) if (c.open) { const d = S.G.snap(q.ev); q.ev = d.es; c.send({ k: 'snap', d }); } };
  // 다른 탭을 봐도 멈추지 않도록 Worker 시계를 씀
  try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))); w.onmessage = tick; w.onerror = () => setInterval(tick, 50); } catch (e) { setInterval(tick, 50); } }
function save() { if (S.G.s.wave < 1) return; const d = S.G.save(); ls.s('lg_save', d); ls.s('lg_code', S.online ? S.code : null); S.net && S.net.all({ k: 'save', d }); }
(() => { try { const s = JSON.parse(ls.g('lg_save')); if (!s || s.v !== 2 || s.over) return; $('bRes').hidden = false; $('bRes').textContent = '이어 하기 (' + (s.wave + 1) + '라운드부터)'; $('bRes').onclick = async () => { const on = s.pl.filter(p => p.tok).length > 1; if (on) { $('err').textContent = '방을 다시 여는 중입니다'; try { await peerLib(); const old = ls.g('lg_code'); let up = 0; for (let i = 0; old && i < 4 && !up; i++) { S.retry = 1; await hostNet(old).then(() => { up = 1; }, () => new Promise(r => setTimeout(r, 1500))); } if (!up) { S.retry = 0; await hostNet(); } S.online = true; S.same = up; } catch (e) { $('err').textContent = e.message + '. 혼자 이어 합니다'; } } S.role = 'host'; S.me = Math.max(0, s.pl.findIndex(p => p.tok === tok)); s.pl.forEach((p, i) => { p.rd = 0; p.bot = i === S.me ? 0 : 1; p.wait = S.online && p.tok ? 20 : 0; }); s.tm = 45; s.sp = 1; S.G = L.wrap(s); run(); if (S.online) toast(S.same ? '같은 방 코드로 다시 열었습니다. 친구는 자동으로 돌아옵니다' : '친구에게 새 코드 ' + S.code + '를 알려 주세요', 6000); }; } catch (e) {} })();
function begin() { if (S.live) return; S.live = 1; S.view = S.me; modal(''); $('bInv').hidden = !S.online; $('top').querySelectorAll('[data-sp]').forEach(b => b.hidden = S.role !== 'host'); requestAnimationFrame(frame); }
const cmd = c => { if (S.role === 'client') { S.net.send({ k: 'cmd', c }); return true; } const r = S.G.cmd(S.me, c); if (!r) snd('no'); return r; };

// ---------- 사건 처리 ----------
const RC = d => d < 40 ? L.RACES[D[d].race].color : d < 48 ? '#e0594a' : d === 52 ? '#c9b4f5' : '#ffb45e';
function feed() { const v = S.V, n = performance.now() / 1000; if (S.me >= v.pl.length) return; if (v.s.over && !S.endShown) end();
  for (const e of v.ev) { if (e[0] <= S.ev) continue; S.ev = e[0]; const k = e[1], here = e[2] === S.view;
    if (k === 'n') { if (e[2] === -1 || e[2] === V0().team) { toast(e[3]); snd('say'); } } else if (k === 'w') { const b = e[2] % 10 === 0; toast(e[2] + '라운드 ' + (b ? '보스 등장' : '전투 시작')); snd(b ? 'boss' : 'horn'); S.sel = null; S.pos.clear(); S.view = S.me; } else if (k === 'e') { S.view = S.me; S.fx = []; toast(e[2] + '라운드 방어 성공. 골드 ' + V0().lg + ' 획득'); snd('coin'); }
    else if (k === 'l') { if (v.pl[e[2]].team === V0().team) { snd('leak'); S.hot = n + 2; } } else if (k === 't') { if (e[2] === S.me) { toast('길을 정리했습니다. 왕을 도우러 갑니다'); S.view = v.pl.length + V0().team; } }
    else if (here) { if (S.fx.length < 260) S.fx.push({ k, t: n, a: e.slice(3) }); if (k === 's') snd('shot'); else if (k === 'm') snd('hit'); else if (k === 'd') snd('die'); else if (k === 'x') { snd('boom'); } } }
}
function end() { S.endShown = 1; ls.s('lg_save', null); const v = S.V, me = V0(), w = v.s.win === me.team; snd(w ? 'win' : 'lose'); const best = Math.max(+ls.g('lg_best_' + v.s.mode + v.s.diff) || 0, v.s.wave); ls.s('lg_best_' + v.s.mode + v.s.diff, best);
  const txt = `열 개의 군단 ${w ? '승리' : '패배'} | ${L.DIFF[v.s.diff].n} | ${v.s.wave}라운드\n` + v.pl.map(p => `${p.name}: 처치 ${p.kills}, 피해 ${p.dmg.toLocaleString()}, 놓침 ${p.leak}, 용병 ${p.sent}`).join('\n');
  modal(`<h2>${w ? '승리했습니다' : '왕이 쓰러졌습니다'}</h2><p>${L.DIFF[v.s.diff].n} 난이도, ${v.s.wave}라운드. 최고 기록 ${best}라운드</p><table><tr><th>군단장</th><th>처치</th><th>피해</th><th>놓침</th><th>용병</th></tr>${v.pl.map(p => `<tr><td>${esc(p.name)}${v.s.mode === 'war' ? (p.team === me.team ? ' (우리)' : ' (상대)') : ''}</td><td>${p.kills}</td><td>${p.dmg.toLocaleString()}</td><td>${p.leak}</td><td>${p.sent}</td></tr>`).join('')}</table><div class="row"><button class="pri" id="eA">처음으로</button><button id="eC">기록 복사</button></div>`); $('eA').onclick = leave; $('eC').onclick = () => copy(txt, '기록을 복사했습니다'); }

// ---------- 화면 ----------
const cv = $('cv'), c = cv.getContext('2d'); let W, H, Z, OX, OY, dpr;
function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; const t = ($('top').offsetHeight || 56) + ($('lanes').offsetHeight || 0) + 6, b = $('bot').offsetHeight || 150, h = H - t - b; Z = Math.min(W / 20.6, h / 7.7); OX = (W - Z * 20) / 2; OY = t + (h - Z * 6) / 2 + Z * .35; }
addEventListener('resize', size);
const X = x => OX + x * Z, Y = y => OY + y * Z;
function shadow(x, y, r) { c.fillStyle = '#0007'; c.beginPath(); c.ellipse(x, y, r, r * .34, 0, 0, 7); c.fill(); }
function bar(x, y, w, p, col) { c.fillStyle = '#0b0e16cc'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 5); c.fillStyle = col; c.fillRect(x - w / 2, y, w * p / 100, 3); }
function stars(x, y, n) { c.fillStyle = '#ffd97a'; for (let i = 0; i < n; i++) { c.save(); c.translate(x + (i - (n - 1) / 2) * 9, y); c.rotate(.785); c.fillRect(-3, -3, 6, 6); c.restore(); } }
let lt = 0, lu = 0;
function frame(ts) { requestAnimationFrame(frame); const dt = Math.min(.1, (ts - lt) / 1000); lt = ts; const v = S.V; if (!v || !V0()) return; const n = performance.now() / 1000;
  if (v.s.ph === 'draft') { if (!$('draft').classList.contains('on')) { show('draft'); S.dk = ''; } drawDraft(); return; }
  if ($('hud').hidden) { show('game'); size(); ui(1); size(); if (!ls.g('lg_seen')) { ls.s('lg_seen', 1); modal(HOW); } }
  if (ts - lu > 120) { lu = ts; ui(); const hk = ($('bot').offsetHeight || 0) + ($('lanes').offsetHeight || 0); if (Math.abs(hk - (S.bh || 0)) > 2) { S.bh = hk; document.documentElement.style.setProperty('--bh', ($('bot').offsetHeight || 150) + 'px'); size(); } }
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#152231'; c.fillRect(0, 0, W, H);
  const f = IM.field; if (f.complete && f.naturalWidth) { const n0 = Z * 25.6, wide = W > n0, fw = wide ? W : n0, fh = Z * 6.4 / .366, fx = wide ? 0 : Math.min(0, Math.max(W - n0, X(0) - n0 * .108)), fy = Y(-.2) - fh * .329; c.drawImage(f, fx, fy, fw, fh); }
  const th = S.view >= v.pl.length, prep = v.s.ph === 'prep', P = v.pl[S.view], mine = S.view === S.me;
  if (prep && !th) { // 배치 칸
    for (let x = 0; x < L.COLS; x++) for (let y = 0; y < L.ROWS; y++) { const px = X(L.GX + x), py = Y(y), hv = mine && S.hov && S.hov[0] === x && S.hov[1] === y; c.fillStyle = hv ? '#f0c26455' : (x + y) % 2 ? '#dccdf81c' : '#dccdf80c'; c.fillRect(px + 1, py + 1, Z - 2, Z - 2); c.strokeStyle = hv ? '#f0c264' : '#dccdf83a'; c.lineWidth = 1; c.strokeRect(px + 1.5, py + 1.5, Z - 3, Z - 3); }
    P.un.slice().sort((a, b) => a.y - b.y).forEach(u => { const d = D[u.d], dr = S.drag && S.drag.id === u.id && S.drag.mv, x = dr ? S.drag.x : X(L.GX + u.x + .5), y = dr ? S.drag.y + Z * .4 : Y(u.y + .86), h = Z * (1.18 + (d.sz - 1) * .75) * (1 + u.t * .07); shadow(x, y - 2, Z * .34 * d.sz); if (u.t) glow(x, y, Z * .5 * d.sz, RC(u.d), u.t); if (S.sel === u.id) { c.strokeStyle = '#ffe3a3'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 2, Z * .46, Z * .2, 0, 0, 7); c.stroke(); if (d.rng > 1.5) { c.setLineDash([5, 5]); c.beginPath(); c.arc(x, Y(u.y + .5), d.rng * Z, 0, 7); c.stroke(); c.setLineDash([]); } }
      spr(c, u.d, x, y, h, { sy: 1 + Math.sin(n * 2.2 + u.id) * .014 }); if (u.t) stars(x, y + 3, u.t); });
    if (mine && S.build != null && S.hov && !P.un.some(u => u.x === S.hov[0] && u.y === S.hov[1])) { const d = P.ros[S.build], x = X(L.GX + S.hov[0] + .5), y = S.hov[1]; spr(c, d, x, Y(y + .86), Z * (1.18 + (D[d].sz - 1) * .75), { a: .6 }); if (D[d].rng > 1.5) { c.strokeStyle = '#ffe3a388'; c.beginPath(); c.arc(x, Y(y + .5), D[d].rng * Z, 0, 7); c.stroke(); } }
  }
  if (!prep || th) { const E = (v.f[S.view] || []).slice(); if (prep && th && !E.length) E.push([-1, 52, 0, 2.2, 3, 100, 0, 0, 0]);
    for (const e of E) { let q = S.pos.get(e[0]); if (!q) S.pos.set(e[0], q = { x: e[3], y: e[4], w: 0 }); const k = Math.min(1, dt * 11), ox = q.x; if (Math.abs(e[3] - q.x) > 4) q.x = e[3]; q.x += (e[3] - q.x) * k; q.y += (e[4] - q.y) * k; q.w = q.w * .85 + Math.min(1, Math.abs(q.x - ox) / Math.max(dt, .001)) * .15; }
    E.sort((a, b) => S.pos.get(a[0]).y - S.pos.get(b[0]).y);
    for (const e of E) { const q = S.pos.get(e[0]), d = D[e[1]], big = d.sz, h = Z * (1.18 + (big - 1) * .75) * (1 + e[6] * .07), x = X(q.x), y = Y(q.y + .36), at = e[7] & 1, dir = e[2] ? -1 : 1, wk = Math.sin(n * 11 + e[0]) * q.w;
      shadow(x, y - 2, Z * .34 * big); if (e[6]) glow(x, y, Z * .5 * big, RC(e[1]), e[6]);
      spr(c, e[1], x + (at ? dir * Z * .13 : 0), y - Math.abs(wk) * Z * .08, h, { r: wk * .06 + (at ? dir * .1 : 0) + (e[7] & 4 ? Math.sin(n * 30) * .05 : 0), sx: at ? 1.06 : 1, sy: at ? .96 : 1 + Math.sin(n * 2.4 + e[0]) * .012 });
      if (e[7] & 2) { c.strokeStyle = '#8fdcff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, Z * .36 * big, Z * .13 * big, 0, 0, 7); c.stroke(); } if (e[7] & 8) { c.fillStyle = '#9be36a'; for (let i = 0; i < 3; i++) { const p = (n * 1.3 + i / 3 + e[0] * .1) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.arc(x + Math.sin(i * 9 + e[0]) * Z * .25, y - p * Z * .8, 2.4, 0, 7); c.fill(); } c.globalAlpha = 1; }
      if (e[7] & 4) stars(x, y - h * .93, 2); if (e[5] < 100 || e[1] === 52) bar(x, y - h * .9, Z * .62 * Math.min(big, 1.7), e[5], e[2] ? '#ee7a63' : e[1] === 52 ? '#c9b4f5' : '#8ccf78'); if (e[6]) stars(x, y + 4, e[6]); } }
  effects(n);
  if (S.hot > n) { const g = c.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, W * .7); g.addColorStop(0, '#c0302000'); g.addColorStop(1, 'rgba(200,50,35,' + .35 * (S.hot - n) / 2 + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
function glow(x, y, r, col, k) { c.save(); c.translate(x, y - 2); c.scale(1, .36); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * (1 + k * .15)); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * (1 + k * .15), 0, 7); c.fill(); c.restore(); }
function effects(n) { const LIFE = { s: .22, m: .16, d: .5, x: .4, c: .7, h: .6 }; S.fx = S.fx.filter(f => n - f.t < (LIFE[f.k] || 0));
  for (const f of S.fx) { const p = (n - f.t) / LIFE[f.k], a = f.a; c.save();
    if (f.k === 's') { const x1 = X(a[0]), y1 = Y(a[1] - .25), x2 = X(a[2]), y2 = Y(a[3] - .2), hx = x1 + (x2 - x1) * p, hy = y1 + (y2 - y1) * p - Math.sin(p * 3.14) * Z * .25, tx = x1 + (x2 - x1) * Math.max(0, p - .3), ty = y1 + (y2 - y1) * Math.max(0, p - .3) - Math.sin(Math.max(0, p - .3) * 3.14) * Z * .25; c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, RC(a[4]) + '00'); g.addColorStop(1, RC(a[4])); c.strokeStyle = g; c.lineWidth = Z * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke(); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(hx, hy, Z * .06, 0, 7); c.fill(); }
    else if (f.k === 'm') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - p; c.strokeStyle = RC(a[4]); c.lineWidth = Z * .07 * (1 - p); const x = X(a[2]), y = Y(a[3] - .15), s = a[0] < a[2] ? 1 : -1; c.beginPath(); c.ellipse(x, y, Z * .3, Z * .42, 0, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.3); c.stroke(); }
    else if (f.k === 'x') { const r = a[2] * Z * (.3 + .7 * Math.sqrt(p)), col = RC(a[3]); c.translate(X(a[0]), Y(a[1] + .2)); c.scale(1, .45); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, r * .3, 0, 0, r); g.addColorStop(0, col + '00'); g.addColorStop(.8, col + '66'); g.addColorStop(1, col + '00'); c.globalAlpha = 1 - p; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
    else if (f.k === 'd') { const d = D[a[2]]; spr(c, a[2], X(a[0]), Y(a[1] + .36), Z * (1.18 + (d.sz - 1) * .75), { a: 1 - p, r: (a[3] ? 1 : -1) * p * 1.1, sy: 1 - p * .3 }); c.fillStyle = a[3] ? '#6d5a9a' : '#d8cfe8'; for (let i = 0; i < 6; i++) { c.globalAlpha = (1 - p) * .7; c.beginPath(); c.arc(X(a[0]) + Math.cos(i * 1.05) * p * Z * .6, Y(a[1]) - p * Z * .5 + Math.sin(i * 2) * Z * .16, Z * .09 * (1 - p), 0, 7); c.fill(); } }
    else if (f.k === 'c') { c.globalAlpha = 1 - p; c.fillStyle = '#ffd97a'; c.strokeStyle = '#2a1505'; c.lineWidth = 3; c.font = `700 ${Math.max(13, Z * .34)}px 'Gowun Batang',serif`; c.textAlign = 'center'; const y = Y(a[1]) - Z * (.6 + p * .5); c.strokeText(a[2], X(a[0]), y); c.fillText(a[2], X(a[0]), y); }
    else if (f.k === 'h') { c.globalAlpha = 1 - p; c.fillStyle = '#b8f59a'; const x = X(a[0]), y = Y(a[1]) - p * Z * .7; c.fillRect(x - 2, y - 7, 4, 14); c.fillRect(x - 7, y - 2, 14, 4); }
    c.restore(); } }

// ---------- 종족 고르기 ----------
function drawDraft() { const v = S.V, me = V0(), o = v.s.draft === 'pick' ? me.opt : L.RACES.map(r => r.id), k = o.join() + me.race + S.me; $('dM').textContent = (me.race >= 0 ? '고른 종족으로 준비했습니다. ' : '') + v.s.tm + '초 뒤 출정합니다'; if (S.dk === k) return; S.dk = k; $('races').className = o.length === 3 ? 'few' : '';
  $('races').innerHTML = o.map(i => { const r = L.RACES[i]; return `<button data-r="${i}" class="${me.race === i ? 'on' : ''}"><canvas></canvas><b style="color:${r.color}">${r.name}</b><span>${r.desc}</span><small>다루기 ${r.hard}</small></button>`; }).join('');
  $('races').querySelectorAll('button').forEach(b => { const r = +b.dataset.r, q = b.querySelector('canvas'); q.width = 420; q.height = 250; const go = () => { const g = q.getContext('2d'); g.clearRect(0, 0, 420, 250); spr(g, r * 4 + 3, 210, 244, 240); spr(g, r * 4 + 1, 340, 246, 160); spr(g, r * 4, 80, 246, 165); }; const im = IM['s' + (r >> 1)]; im.complete ? go() : im.addEventListener('load', go); b.onclick = () => { snd('up'); cmd({ t: 'race', r }); cmd({ t: 'ready' }); }; }); }

// ---------- 조작판 ----------
const FXT = { block: f => `받는 피해 ${f * 100 | 0}% 감소`, taunt: () => '적의 시선을 끔', crit: f => `${f[0] * 100 | 0}% 확률로 ${f[1]}배`, heal: () => '다친 아군 회복', splash: f => `반경 ${f}칸 광역`, aura: () => '주변 공격력 +12%', life: f => `피해의 ${f * 100 | 0}% 흡혈`, slow: f => `${f[0] * 100 | 0}% 감속`, dot: () => '지속 피해', regen: () => '스스로 회복', multi: f => `${f}명 동시 공격`, thorns: f => `근접 피해 ${f * 100 | 0}% 반사`, chain: f => `${f}번 튀는 번개`, stun: f => `${f[0] * 100 | 0}% 확률로 기절`, exec: f => `체력 ${f[0] * 100 | 0}% 이하에 ${f[1]}배`, haste: () => '주변 공격 속도 +18%' };
const fxt = d => Object.keys(d.fx).map(k => FXT[k](d.fx[k])).join(', ') || '특별한 효과 없이 기본 능력이 좋음';
const stat = (d, t) => `체력 ${Math.round(d.hp * L.TM[t])} · 공격 ${Math.round(d.dmg * L.TM[t])} · ${(1 / d.cd).toFixed(1)}회/초<br>${L.ATK[d.atk]} 공격, ${L.ARM[d.armor]}, ${d.rng > 1.5 ? '사거리 ' + d.rng : '근접'}<br>${fxt(d)}`;
// 누르는 중에는 조작판을 다시 그리지 않음 (다시 그리면 누른 버튼이 바뀌어 클릭이 사라짐)
let PD = 0, PDT = 0; addEventListener('pointerdown', () => { PD = 1; PDT = Date.now(); }, true); const pu = () => { PD = 0; }; addEventListener('pointerup', () => setTimeout(pu, 0), true); addEventListener('pointercancel', pu, true);
const set = (el, h) => { if (PD && Date.now() - PDT < 2000 && el._h !== undefined) return 0; if (el._h !== h) { el._h = h; el.innerHTML = h; icons(el); return 1; } };
function ui() { const v = S.V, s = v.s, me = V0(), prep = s.ph === 'prep';
  set($('wv'), `<b>${prep ? s.wave + 1 : s.wave}</b> / ${L.MAXWAVE} ${prep ? '준비 ' + s.tm + '초' : '전투 중'}${s.sp === 0 ? ' (멈춤)' : ''}`);
  set($('kings'), s.teams.map((t, i) => [t, i]).sort((a, b) => (a[1] !== me.team) - (b[1] !== me.team)).map(([t, i]) => `<div class="kb ${i !== me.team ? 'foe' : ''}"><span>${i === me.team ? '우리 왕' : '상대 왕'} ${t.hp} / ${t.max}</span><i><u style="width:${t.hp / t.max * 100}%"></u></i></div>`).join(''));
  $('top').querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', +b.dataset.sp === s.sp));
  const nl = v.pl.length, hot = i => (v.f[nl + i] || []).some(e => e[2]);
  set($('lanes'), v.pl.map(p => `<button data-l="${p.i}" class="${S.view === p.i ? 'on' : ''}">${esc(p.name)}${p.i === S.me ? ' (나)' : ''}${s.mode === 'war' && p.team !== me.team ? ' 상대' : ''}${prep ? (p.rd ? ' 준비됨' : '') : ' ' + ((v.f[p.i] || []).filter(e => e[2]).length || '정리')}</button>`).join('') + s.teams.map((t, i) => `<button data-l="${nl + i}" class="${S.view === nl + i ? 'on' : ''} ${hot(i) ? 'hot' : ''}">${i === me.team ? '우리 왕' : '상대 왕'}</button>`).join(''));
  $('next').hidden = !prep || (!!S.sel && W < 700); if (prep) { const w = L.wave(s.wave + 1), qs = {}; me.q.forEach(d => qs[d] = (qs[d] || 0) + 1); set($('next'), `<b>${s.wave + 1}라운드에 오는 적</b>` + w.map(([d, n]) => `<div><canvas data-d="${d}"></canvas><span>${D[d].name} ${n}<br>${L.ATK[D[d].atk]} 공격, ${L.ARM[D[d].armor]}</span></div><p>${D[d].tip}. ${L.ATK[{ light: 'slash', heavy: 'magic', spirit: 'pierce' }[D[d].armor]]}에 약함</p>`).join('') + Object.keys(qs).map(d => `<div><canvas data-d="${d}"></canvas><span>상대 용병 ${D[d].name} ${qs[d]}</span></div>`).join('')); }
  const u = me.un.find(q => q.id === S.sel); if (!u) S.sel = null; const bd = S.build != null && prep ? D[me.ros[S.build]] : null; $('sel').hidden = !(prep && S.view === S.me && (u || bd));
  if (u) { const d = D[u.d], k = u.t < 2 ? L.upCost(d, u.t) : 0; if (set($('sel'), `<h3>${d.name} ${u.t + 1}단계</h3><p>${stat(d, u.t)}</p>${k ? `<p>강화하면 체력 ${Math.round(d.hp * L.TM[u.t + 1])}, 공격 ${Math.round(d.dmg * L.TM[u.t + 1])}</p>` : ''}<div class="row"><button id="uU" ${!k || me.gold < k ? 'disabled' : ''}>${k ? '강화 ' + k : '최고 단계'}</button><button id="uS">판매 ${Math.floor(u.sp * (u.nw === s.wave ? 1 : .6))}</button></div>`)) { $('uU').onclick = doUp; $('uS').onclick = doSell; } } else if (bd) set($('sel'), `<h3>${bd.name}</h3><p>${stat(bd, 0)}</p><p>빈 칸을 눌러 세웁니다</p>`);
  const ally = v.pl.find(p => p.team === me.team && p.i !== S.me);
  if (set($('res'), `<span><canvas data-d="54"></canvas><b>${me.gold}</b></span><span><canvas data-d="55"></canvas><b>${me.cry}</b></span><span>라운드 수입 <b>${me.inc}</b></span><span>일꾼 <b>${me.work}</b></span><span class="sp"></span>${ally ? '<button id="rG">골드 50 보내기</button><button id="rT">말하기</button>' : ''}<button id="rR" class="pri" ${!prep || me.rd ? 'disabled' : ''}>${me.rd ? '기다리는 중' : prep ? '준비 완료' : '전투 중'}</button>`)) { $('rR').onclick = ready; if (ally) { $('rG').onclick = () => { if (cmd({ t: 'gift', to: ally.i })) snd('coin'); }; $('rT').onclick = () => { modal('<h2>빠른 말</h2><div class="row">' + L.SAY.map((t, i) => `<button data-m="${i}">${t}</button>`).join('') + '</div>'); $('mbox').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { cmd({ t: 'say', m: +b.dataset.m }); modal(''); }); }; } }
  const T = s.teams[me.team], wk = L.workCost(me.work), B = (a, d, nm, cost, ok, cry, on, key) => `<button data-a="${a}" class="${cry ? 'c' : ''} ${ok ? '' : 'no'} ${on ? 'on' : ''}">${key ? `<kbd>${key}</kbd>` : ''}${d != null ? `<canvas data-d="${d}"></canvas>` : ''}<span>${nm}</span><em>${cost}</em></button>`;
  set($('cards'), `<div class="grp">${me.ros.map((d, i) => B('b' + i, d, D[d].name, '골드 ' + D[d].cost, prep && me.gold >= D[d].cost, 0, S.build === i, i + 1)).join('')}${B('w', 53, '일꾼 고용', me.work >= L.MAXWORK ? '최대' : '골드 ' + wk, me.gold >= wk && me.work < L.MAXWORK, 0, 0, 'Q')}${s.draft === 'mix' ? B('r', null, '부대 다시 뽑기', '골드 ' + (25 + me.rr * 15), prep && me.gold >= 25 + me.rr * 15) : ''}</div><div class="grp">${[48, 49, 50, 51].map((d, i) => B('m' + i, d, D[d].name, `수정 ${D[d].cost}<br>수입 +${D[d].inc}`, me.cry >= D[d].cost, 1)).join('')}</div><div class="grp">${L.KUP.map((k, i) => { const q = k.c * (T.up[i] + 1); return B('k' + i, null, k.n + ' ' + T.up[i], `수정 ${q}<br>수입 +${Math.round(q * .18)}`, me.cry >= q && T.up[i] < 8, 1).replace('<em>', `<span style="white-space:normal;color:var(--dim);font-size:11.5px">${k.d}</span><em>`); }).join('')}</div>`); }
$('cards').onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, i = +a[1]; if (a[0] === 'b') pick(i); else if (a[0] === 'w') cmd({ t: 'work' }) && snd('coin'); else if (a[0] === 'm') { if (cmd({ t: 'send', m: i })) { snd('horn'); toast(S.V.s.mode === 'war' ? D[48 + i].name + ' 파견. 다음 전투에 상대에게 갑니다' : D[48 + i].name + ' 파견. 수입이 늘었습니다'); } } else if (a[0] === 'k') cmd({ t: 'king', i }) && snd('up'); else if (a[0] === 'r') cmd({ t: 'reroll' }) && snd('up'); };
$('lanes').onclick = e => { const b = e.target.closest('button'); if (b) { S.view = +b.dataset.l; S.fx = []; S.sel = null; snd('click'); } };
const pick = i => { if (S.V.s.ph !== 'prep') return toast('병사는 준비 시간에 세울 수 있습니다'); S.view = S.me; S.build = S.build === i ? null : i; S.sel = null; snd('click'); ui(); };
const doUp = () => S.sel && cmd({ t: 'up', id: S.sel }) && snd('up'), doSell = () => { if (S.sel && cmd({ t: 'sell', id: S.sel })) { snd('coin'); S.sel = null; } }, ready = () => { if (S.V.s.ph === 'prep') { cmd({ t: 'ready' }); S.build = null; snd('click'); } };
$('top').querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { S.G.s.sp = +b.dataset.sp; ui(); });
$('bFull').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => toast('이 브라우저에서는 전체 화면을 쓸 수 없습니다')); };
$('bSnd').onclick = () => { modal(`<h2>소리</h2><label>배경음악<input type="range" id="vM" min="0" max="1" step=".05" value="${S.vol.m}"></label><label>효과음<input type="range" id="vS" min="0" max="1" step=".05" value="${S.vol.s}"></label><div class="row"><button class="pri" data-x>닫기</button></div>`); $('vM').oninput = e => { S.vol.m = +e.target.value; setVol(); }; $('vS').oninput = e => { S.vol.s = +e.target.value; setVol(); snd('hit'); }; };
$('bMenu').onclick = () => { modal(HOW.replace('</div>', '<button id="mQ">나가기</button></div>')); $('mQ').onclick = leave; };
const at = e => { const x = Math.floor((e.clientX - OX) / Z - L.GX), y = Math.floor((e.clientY - OY) / Z); return x < 0 || y < 0 || x >= L.COLS || y >= L.ROWS ? null : [x, y]; };
const can = () => S.V && S.V.s.ph === 'prep' && S.view === S.me && !S.V.s.over;
cv.onpointerdown = e => { if (!can() || e.button === 2) return; const h = S.hov = at(e); if (!h) { S.sel = null; return; } const u = V0().un.find(q => q.x === h[0] && q.y === h[1]); if (u) { S.build = null; S.drag = { id: u.id, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); } else if (S.build != null) { if (cmd({ t: 'build', s: S.build, x: h[0], y: h[1] })) snd('build'); else toast('골드가 부족합니다'); } else S.sel = null; };
cv.onpointermove = e => { S.hov = can() ? at(e) : null; const d = S.drag; if (d) { d.x = e.clientX; d.y = e.clientY; if (Math.hypot(d.x - d.sx, d.y - d.sy) > 8) d.mv = 1; } };
cv.onpointerup = e => { const d = S.drag; S.drag = null; if (!d) return; if (!d.mv) { S.sel = d.id; snd('click'); } else { const h = at(e); if (h && can()) cmd({ t: 'move', id: d.id, x: h[0], y: h[1] }) && snd('build'); } if (e.pointerType === 'touch') S.hov = null; };
cv.onpointercancel = () => S.drag = null; cv.oncontextmenu = e => { e.preventDefault(); S.build = S.sel = null; };
addEventListener('keydown', e => { if (!S.live || $('hud').hidden || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.code === 'Escape') { if (!S.endShown) modal(''); S.build = S.sel = null; return; } if (!$('modal').hidden) return; const k = e.code; if (/^Digit[1-4]$/.test(k)) pick(+k[5] - 1); else if (k === 'KeyQ') cmd({ t: 'work' }) && snd('coin'); else if (k === 'KeyU') doUp(); else if (k === 'KeyX') doSell(); else if (k === 'Space') { e.preventDefault(); ready(); } });
const hc = location.hash.slice(1).toUpperCase(); if (/^[A-Z2-9]{5}$/.test(hc)) { $('jc').value = hc; $('err').textContent = '초대받은 방 코드를 넣었습니다. 참가를 누르세요'; }
size(); window.__S = S;
})();
