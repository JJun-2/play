/* 말랑숲 대소동 - 친구 대전 연결 (PeerJS, 방 코드 5자리)
   방장이 라운드 시작과 승패를 정하고, 각자 자기 판을 계산해 요약만 주고받는다.
   끊기면 손님이 자동으로 다시 들어온다. 25초 안에 못 돌아오면 남은 사람이 이긴다 */
(() => {
  'use strict';
  const PRE = 'mlls-', CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', WAIT = 25000; let p, c, timer, N = null; const tok = Math.random().toString(36).slice(2);
  const lib = () => new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('온라인 연결 파일을 불러오지 못했어요')); document.head.append(s); });
  const fail = e => new Error(e.type === 'peer-unavailable' ? '그 코드의 방이 없어요' : '온라인 연결에 실패했어요. 잠시 뒤 다시 해 주세요');
  function up(on, role, code) { N = { on, role, code, live: 0, t: Date.now(), down: 0, over: 0 }; clearInterval(timer); timer = setInterval(beat, 1500); }
  function beat() { if (!N || N.over) return; send({ k: 'hb' }); const now = Date.now(); if (N.live && now - N.t > 7000) lost(); if (N.down) { const left = Math.ceil((WAIT - (now - N.down)) / 1000); if (left <= 0) { N.over = 1; N.on.gone(); return; } N.on.wait(left); if (N.role === 'guest' && !N.re) { N.re = 1; dial(N.code).catch(() => {}).finally(() => { if (N) N.re = 0; }); } } }
  function lost() { if (!N || !N.live) return; N.live = 0; N.down = Date.now(); try { c && c.close(); } catch (e) {} N.on.lost(); }
  function use(k, hello) { c = k; const mine = k; const back = N.down; N.live = 1; N.down = 0; N.t = Date.now(); k.on('close', () => { if (c === mine) lost(); }); k.on('error', () => { if (c === mine) lost(); }); if (back) N.on.back(); if (hello) send(hello); }
  const send = m => { try { if (c && c.open) c.send(m); } catch (e) {} };
  const got = m => { if (!N || !m || typeof m !== 'object') return; N.t = Date.now(); if (m.k !== 'hb') N.on.msg(m); };
  function host(on) { close(); return lib().then(() => new Promise((ok, no) => { let tries = 0; const go = () => { const code = Array.from({ length: 5 }, () => CH[Math.random() * CH.length | 0]).join(''), q = new Peer(PRE + code); let open = 0; p = q; const to = setTimeout(() => { if (!open) { q.destroy(); no(fail({})); } }, 15000);
    q.on('open', () => { if (open) return; open = 1; clearTimeout(to); up(on, 'host', code); ok(code); }); q.on('disconnected', () => setTimeout(() => { if (!q.destroyed) try { q.reconnect(); } catch (e) {} }, 1500)); q.on('error', e => { if (open) return; clearTimeout(to); q.destroy(); if (e.type === 'unavailable-id' && tries++ < 3) go(); else no(fail(e)); });
    q.on('connection', k => { let who = null; k.on('data', m => { if (!N || N.over || p !== q) return; if (m && m.k === 'hello') { const t = String(m.tok || ''); if (N.friend && N.friend !== t) { k.send({ k: 'no', m: '이미 친구가 들어온 방이에요' }); return setTimeout(() => k.close(), 600); } N.friend = who = t; if (c && c !== k) { const o = c; c = null; try { o.close(); } catch (e) {} } use(k); N.on.msg(m); } else if (who && c === k) got(m); }); }); }; go(); })); }
  function dial(code) { return new Promise((ok, no) => { const q = new Peer(); let done = 0; const end = e => { if (done) return; done = 1; clearTimeout(to); if (e) { q.destroy(); no(fail(e)); } else ok(); }, to = setTimeout(() => end({}), 12000); q.on('error', end); q.on('open', () => { const k = q.connect(PRE + code, { reliable: true }); k.on('open', () => { if (!N || N.over) return end({}); const old = p; p = q; if (old && old !== q) old.destroy(); use(k, Object.assign({ k: 'hello', tok }, N.on.me())); end(); }); k.on('data', m => { if (c === k) got(m); }); }); }); }
  function join(code, on) { close(); return lib().then(() => { up(on, 'guest', code); return dial(code); }).catch(e => { close(); throw e; }); }
  function close() { clearInterval(timer); if (N) { send({ k: 'bye' }); N.over = 1; } const q = p; N = null; p = c = null; if (q) setTimeout(() => q.destroy(), 250); }
  addEventListener('pagehide', () => { if (N && !N.keep) send({ k: 'bye' }); });
  window.NET = { host, join, send, close, get role() { return N && N.role; }, get code() { return N && N.code; }, get live() { return !!(N && N.live); }, drop() { c && c.close(); }, free() { if (N) { N.friend = null; N.live = N.down = 0; const o = c; c = null; try { o && o.close(); } catch (e) {} } } };
})();
