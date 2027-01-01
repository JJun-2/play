/* 바람섬 골프 배경음악(BGM) 모듈
 * 외부 음원·라이브러리 없이 Web Audio API로 직접 합성한다.
 * 전역은 window.BGM 하나뿐이며, 나머지 이름은 IIFE 안에 숨긴다.
 *
 *   BGM.play('opening')                  첫 화면, 로비
 *   BGM.play('play', {course:'c1'})      코스 진행: 코스 50개마다 다른 곡
 *   BGM.play('putt', {course:'c1'})      같은 곡을 가볍게 줄인 퍼팅 편곡
 *   BGM.play('result') / 'win' / 'lose'
 *   BGM.stop()  BGM.setVolume(0~1)  BGM.setMuted(bool)  BGM.unlock()  BGM.duck(초)
 */
(function () {
  'use strict';

  const G = typeof window !== 'undefined' ? window : globalThis;
  const Ctor = G.AudioContext || G.webkitAudioContext || null;

  const TICK = 25;        // 스케줄러 주기(ms)
  const LOOK = 0.16;      // 미리 예약하는 길이(초)
  const FADE = 0.6;       // 곡 전환 크로스페이드(초)
  const BASE = 0.6;       // 음악 버스 기본 배율 (효과음을 가리지 않도록 낮게)
  const LOOP = 512;       // 16분음표 512칸 = 32마디 (A, A', B, A'')

  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    mixo: [0, 2, 4, 5, 7, 9, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10]
  };

  /* 장르. 모든 줄은 16칸(16분음표) 한 마디.
   *   k 킥, s 스네어, h 하이햇, p 손뼉, x 셰이커·방울 : 숫자 1~9가 세기
   *   bass : 화음에서의 음(1 근음, 3, 5, 6, 8 옥타브)   comp : 화음을 짧게 치는 자리(x, 강하게 X)
   *   sw : 8분음표 셔플 정도   rh : 가락 리듬(x 시작, - 늘임, . 쉼)   lead/comp 음색 */
  const STYLE = {
    island: { sw: 0, sc: 'major', k: '9.....6.9.....6.', s: '................', h: '..4...4...4...4.', p: '....5.......5...', x: '5353535353535353', c: '6..6..6...6.6...', bass: '1.....5.8...5.6.', comp: '..x.x.X...x.X.x.', ci: 'uke', li: 'steel', pr: ['1451', '1645', '1415'], pb: ['4152', '6451'],
      rh: ['x..x..x-x-x-x...', 'x-x-x..x-.x-x---', 'x..x..x-x---....'] },
    surf: { sw: 0, sc: 'major', k: '9...9.9.9...9...', s: '....9.......9..5', h: '5.5.5.5.5.5.5.5.', p: '................', x: '................', bass: '1.1.1.1.5.5.6.5.', comp: 'x.xxx.xxx.xxx.xx', cv: .55, ci: 'twang', li: 'twang', pr: ['1645', '1454', '1564'], pb: ['4145', '6415'],
      rh: ['x-xxx-x-x-x-x-..', 'x--x--x-x-x-x-x-', 'x-x-x-x-x---....'] },
    ska: { sw: 0, sc: 'major', k: '9.......9.......', s: '....8.......8...', h: '..6...6...6...6.', p: '................', x: '................', bass: '1...3...5...6...', comp: '..X...X...X...X.', ci: 'organ', li: 'brass', pr: ['1645', '1415', '1564'], pb: ['4536', '2514'],
      rh: ['x-x-..x-x--.x-..', 'x.x.x-x-..x-x---', 'x-..x-x-x---....'] },
    swing: { sw: .62, sc: 'major', k: '7.......7.......', s: '....3.......3...', h: '6...7.5.6...7.5.', p: '....5.......5...', x: '................', bass: '1...3...5...6...', comp: '..x.....x.....X.', ci: 'piano', li: 'clarinet', pr: ['1625', '1451', '1645'], pb: ['4136', '3625'],
      rh: ['x-x-x-x-..x-x---', '..x-x-x-x---x-..', 'x---x-x-x---....'] },
    polka: { sw: 0, sc: 'major', k: '9.......9.......', s: '....5.......5...', h: '....4...4...4...', p: '................', x: '................', bass: '1.......5.......', comp: '....X.......X...', ci: 'accord', li: 'accord', pr: ['1155', '1451', '1415'], pb: ['4415', '2514'],
      rh: ['x-x-x-x-x---x---', 'x-xxx-x-x-x-x---', 'x-x-x-x-x---....'] },
    sleigh: { sw: .3, sc: 'major', k: '8.......8.....4.', s: '....5.......5...', h: '................', p: '....3.......3...', x: '7.5.7.5.7.5.7.5.', xi: 'bells', bass: '1...5...1...5...', comp: '..x...x...x...x.', ci: 'pizz', li: 'bell', pr: ['1645', '1415', '1364'], pb: ['4125', '6451'],
      rh: ['x-x-x---x-x-x---', 'x-x-x--xx-x-x-..', 'x-x-x-x-x---....'] },
    jpop: { sw: 0, sc: 'major', k: '9...9...9...9...', s: '....7.......7...', h: '..6...6...6...6.', p: '....6.......6..3', x: '................', bass: '1.1.1.1.1.1.5.8.', comp: 'x..x..x...x.x...', ci: 'piano', li: 'chip', arp: 'koto', pr: ['4536', '1564', '4516'], pb: ['4531', '6451'],
      rh: ['x-x-x--x--x-x-..', 'x--x--x-x-x-x-x-', 'x-x--xx-x---....'] },
    samba: { sw: 0, sc: 'major', k: '9..69...9..69...', s: '..4..4....4.4..4', h: '................', p: '................', x: '7474747474747474', c: '6.6..6.6.66.6.6.', bass: '1..51...5..85...', comp: 'x..x..x.x..x.x..', ci: 'nylon', li: 'flute', pr: ['1625', '1415', '1364'], pb: ['4132', '2516'],
      rh: ['x-.x-.x-x-.x-.x-', '..x-x-.x-.x-x---', 'x-.x--x-x---....'] },
    funk: { sw: .12, sc: 'mixo', k: '9..5..9...9.....', s: '....9..3.3..9...', h: '5.545.545.545.54', p: '....4.......4...', x: '................', cb: '5...5...5...5...', bass: '1..1..8.7.5.1.5.', comp: '..x..x...x..x.x.', ci: 'clav', li: 'brass', pr: ['1174', '1147', '1414'], pb: ['4474', '7415'],
      rh: ['x.xx-..x-.x-x-..', 'x-.x-.x-....x-x-', 'x-x-.xx-x---....'] },
    latin: { sw: 0, sc: 'major', k: '9..6..6.9..6..6.', s: '............4.44', h: '................', p: '................', x: '6.466.466.466.46', c: '6..6..6...6.6...', bass: '1..5..8.1..5..8.', comp: 'x.xx.x.xx.x.xx.x', cv: .7, ci: 'piano', li: 'brass', third: 1, pr: ['1451', '1454', '1625'], pb: ['6415', '4152'],
      rh: ['x-.x-.x-x-x-x-..', 'x--x--x---x-x-x-', 'x-.x-.x-x---....'] },
    disco: { sw: 0, sc: 'major', k: '9...9...9...9...', s: '....7.......7...', h: '..8...8...8...8.', p: '....6.......6...', x: '5252525252525252', bass: '1.8.1.8.1.8.1.8.', comp: '..xx..x...xx..X.', ci: 'strat', li: 'strings', pr: ['6415', '1645', '4563'], pb: ['4536', '2514'],
      rh: ['x--x--x-x---x-x-', 'x-x-x-x-x--x--..', 'x---x-x-x---....'] },
    chip: { sw: 0, sc: 'major', k: '9...6...9...6...', s: '....8.......8.5.', h: '5.5.5.5.5.5.5.5.', p: '................', x: '................', bass: '1.8.1.8.5.8.5.8.', comp: '................', ci: 'chip', li: 'chip', arp: 'chip', pr: ['1564', '1454', '4516'], pb: ['6451', '4536'],
      rh: ['x-xxx-x-x-x-x-x-', 'x--x--x-x-xxx-..', 'x-x-x-x-x---....'] },
    jig: { sw: .58, sc: 'major', k: '9.....5.9.......', s: '................', h: '................', p: '....8.......8.5.', x: '4.5.4.5.4.5.4.5.', bass: '1...5...1...5...', comp: 'x...x.x.x...x.x.', ci: 'nylon', li: 'fiddle', pr: ['1451', '1415', '1564'], pb: ['6415', '4125'],
      rh: ['x-x-x-x-x-x-x-x-', 'x---x-x-x-x-x---', 'x-x-x-x-x---....'] },
    house: { sw: 0, sc: 'major', k: '9...9...9...9...', s: '................', h: '..7...7...7...7.', p: '....7.......7...', x: '3434343434343434', bass: '..1..1.1..5..5.8', comp: 'X..x..x..x..x...', ci: 'house', li: 'pluck', arp: 'pluck', pr: ['6415', '4516', '1564'], pb: ['4156', '2645'],
      rh: ['x..x..x-..x-x-..', 'x..x..x..x..x-x-', 'x..x..x-x---....'] }
  };

  // 코스별 곡: [장르, 으뜸음, 빠르기, 가락 번호, 가락 악기(없으면 장르 기본)]
  const SONG = {
    c1: ['island', 60, 124, 3], c2: ['jig', 62, 122, 8], c3: ['sleigh', 60, 136, 5], c4: ['jpop', 62, 132, 2, 'flute'], c5: ['latin', 57, 124, 9, 'flute'],
    c6: ['disco', 62, 120, 4], c7: ['samba', 60, 126, 6], c8: ['swing', 65, 132, 7], c9: ['polka', 60, 128, 1, 'bell'], c10: ['jpop', 65, 138, 11],
    c11: ['funk', 62, 112, 3], c12: ['swing', 60, 126, 12, 'marimba'], c13: ['ska', 62, 142, 4], c14: ['house', 60, 122, 8, 'bell'], c15: ['surf', 62, 152, 2, 'bell'],
    c16: ['polka', 65, 126, 7], c17: ['samba', 62, 130, 13], c18: ['ska', 65, 148, 9, 'accord'], c19: ['house', 57, 124, 5], c20: ['sleigh', 65, 140, 10, 'steel'],
    c21: ['samba', 57, 124, 2, 'koto'], c22: ['surf', 57, 146, 6], c23: ['disco', 57, 126, 7, 'chip'], c24: ['island', 65, 132, 11, 'marimba'], c25: ['jig', 57, 128, 4],
    c26: ['chip', 60, 144, 3, 'bell'], c27: ['swing', 62, 138, 5, 'flute'], c28: ['latin', 60, 130, 2], c29: ['funk', 57, 118, 10], c30: ['polka', 62, 132, 12],
    c31: ['jig', 65, 124, 9, 'flute'], c32: ['sleigh', 62, 144, 1, 'brass'], c33: ['jpop', 60, 142, 6, 'koto'], c34: ['house', 62, 120, 14, 'steel'], c35: ['ska', 60, 138, 2],
    c36: ['surf', 60, 156, 9], c37: ['swing', 57, 128, 3], c38: ['chip', 65, 150, 8], c39: ['jpop', 57, 140, 13, 'fiddle'], c40: ['latin', 62, 136, 7],
    c41: ['disco', 60, 130, 11, 'brass'], c42: ['jig', 60, 134, 6, 'accord'], c43: ['funk', 60, 116, 8, 'clarinet'], c44: ['house', 65, 128, 2, 'chip'], c45: ['samba', 65, 134, 10],
    c46: ['latin', 65, 128, 13, 'strings'], c47: ['ska', 57, 146, 5], c48: ['surf', 65, 150, 4, 'brass'], c49: ['swing', 64, 134, 9, 'bell'], c50: ['disco', 65, 132, 3, 'brass'],
    opening: ['island', 62, 128, 21, 'pluck'], result: ['samba', 60, 124, 17, 'marimba'], win: ['disco', 60, 136, 19, 'brass'], lose: ['polka', 57, 108, 15, 'clarinet']
  };
  const ROMAN = { beach: 'c1', forest: 'c2', snow: 'c3', cherry: 'c4', desert: 'c5', volcano: 'c6' };

  // 작곡: 리듬 꼴과 가락 꼴을 정해 화음을 따라 옮기며 반복하고, 네 마디마다 마무리함. 번호가 같으면 늘 같은 곡
  function rnd(a) {
    return function () { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  }
  function compose(key) {
    const q = SONG[key], st = STYLE[q[0]], R = rnd(q[3] * 7919 + q[1] * 31 + q[2]), pick = function (a) { return a[R() * a.length | 0]; };
    const pa = pick(st.pr), pb = pick(st.pb), rh = st.rh, r0 = R() < .5 ? 0 : 1;
    const notes = function (r) { const o = []; for (let i = 0; i < 16; i++) { const ch = r.charAt(i); if (ch === 'x') o.push({ w: i, len: 1 }); else if (ch === '-' && o.length) o[o.length - 1].len++; } return o; };
    // 화음 근음에서 잰 가락 꼴. 센박은 화음 안의 음, 여린박은 이웃한 음
    const shape = function (r, hi) {
      const T = [0, 2, 4, 7, 9, 11], dir = R() < .5 ? 1 : -1; let c = hi ? 2 + (R() * 2 | 0) : 1 + (R() * 2 | 0), last = T[c], d = dir;
      return notes(r).map(function (n, i, all) {
        const strong = n.w % 4 === 0 || n.len > 2 || i === all.length - 1; let v;
        if (i === 0) v = T[c];
        else if (strong) { if (R() < .3) d = -d; c += d; if (c < 0) { c = 1; d = 1; } if (c > (hi ? 4 : 3)) { c = hi ? 3 : 2; d = -1; } v = T[c]; }
        else v = last + (R() < .2 ? 0 : d);
        last = v; return { w: n.w, len: n.len, v: v };
      });
    };
    const at = function (sh, deg, up) { const o = deg > 4 ? deg - 8 : deg - 1; return sh.map(function (n) { return { w: n.w, len: n.len, idx: n.v + o + (up || 0) }; }); };
    const end = function (deg, home) { // 마무리 마디: 계단으로 내려와 길게 머묾
      const e = at(shape(rh[2], false), deg); const L = e[e.length - 1]; if (home) { L.idx = Math.abs(L.idx - 7) < Math.abs(L.idx) ? 7 : 0; if (e.length > 1) e[e.length - 2].idx = L.idx + (R() < .5 ? 1 : -1); } return e;
    };
    const A = shape(rh[r0], false), A2 = shape(rh[1 - r0], false), B = shape(rh[1 - r0], true), B2 = shape(rh[r0], true), bars = [], prog = [];
    const dg = function (s, i) { return +s.charAt(i); };
    const sec = function (p, m1, m2, home) { // 여덟 마디: 가 나 가 마무리 | 가 나 가 끝
      for (let h = 0; h < 2; h++) for (let i = 0; i < 4; i++) {
        const fin = h === 1 && i === 3, d = fin && home ? 1 : dg(p, i), d5 = h === 0 && i === 3 && home ? 5 : d; prog.push(d5);
        bars.push(i === 3 ? end(d5, fin && home) : at(i === 1 ? m2 : m1, d5));
      }
    };
    sec(pa, A, A2, true); sec(pa, A, A2, true); sec(pb, B, B2, false); sec(pa, A, A2, true);
    prog[23] = 5; bars[23] = end(5, false);
    bars.forEach(function (b) { b.forEach(function (n) { if (n.idx > 10) n.idx -= 7; if (n.idx < -3) n.idx += 7; }); });
    return { bpm: q[2], root: q[1], scale: st.sc, st: st, li: q[4] || st.li, prog: prog, ev: bars, soft: false };
  }
  const MADE = {};
  function track(key) {
    if (MADE[key]) return MADE[key];
    const putt = key.slice(0, 5) === 'putt:', k = putt ? key.slice(5) : key, c = compose(k);
    c.soft = putt; // 퍼팅: 같은 곡을 손가락 튕기기와 베이스 중심으로 가볍게
    return MADE[key] = c;
  }

  const midiOf = function (c, idx) {
    return c.root + 12 * Math.floor(idx / 7) + SCALES[c.scale][((idx % 7) + 7) % 7];
  };
  const hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  let ctx = null, duckG = null, master = null, noiseBuf = null;
  let vol = 0.6, muted = false, want = null, timer = null;
  let layers = [];
  const resumeAt = {};

  const isHidden = function () { return typeof document !== 'undefined' && !!document.hidden; };

  function startTimer() {
    if (timer === null && !isHidden() && typeof setInterval === 'function') timer = setInterval(tick, TICK);
  }
  function stopTimer() {
    if (timer !== null) { clearInterval(timer); timer = null; }
  }

  function ensureCtx() {
    if (ctx) return ctx;
    if (!Ctor) return null;
    try {
      const c = new Ctor();
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.25;
      master = c.createGain();
      master.gain.value = muted ? 0 : vol * BASE;
      duckG = c.createGain();
      duckG.gain.value = 1;
      duckG.connect(master);
      master.connect(comp);
      comp.connect(c.destination);
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ctx = c;
      startTimer();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // 노드 등록: 소리가 끝나면 목록에서 빼고 연결을 끊어 정리한다
  function ended(L, src, tail) {
    L.nodes.add(src);
    src.onended = function () {
      L.nodes.delete(src);
      tail.forEach(function (n) { try { n.disconnect(); } catch (e) { /* 이미 끊김 */ } });
    };
  }

  function tone(L, type, f, t, d, peak, cut, atk) {
    if (!(f > 0) || !(d > 0)) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(cut, t);
    fl.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(L.out);
    ended(L, o, [fl, g]);
    o.start(t);
    o.stop(t + d + 0.05);
  }

  function kick(L, t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.8 * v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(L.out);
    ended(L, o, [g]);
    o.start(t);
    o.stop(t + 0.25);
  }

  function noise(L, t, d, peak, type, f, q) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    fl.type = type;
    fl.frequency.setValueAtTime(f, t);
    fl.Q.value = q;
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(L.out);
    ended(L, s, [fl, g]);
    s.start(t, Math.random() * 0.5, d + 0.05);
  }

  // 드럼: 종류와 세기(0~1)
  function drum(L, kind, t, v) {
    if (kind === 'k') kick(L, t, v * .68);
    else if (kind === 's') { noise(L, t, .15, .24 * v, 'bandpass', 2100, .7); tone(L, 'triangle', 200, t, .09, .13 * v, 1400, .002); }
    else if (kind === 'p') { noise(L, t, .02, .16 * v, 'bandpass', 1500, 1.1); noise(L, t + .012, .13, .22 * v, 'bandpass', 1500, 1.1); }
    else if (kind === 'h') noise(L, t, v > .6 ? .1 : .04, .11 * v, 'highpass', 7600, .7);
    else if (kind === 'x') noise(L, t, .035, .075 * v, 'bandpass', 8200, 1);
    else if (kind === 'j') { noise(L, t, .07, .05 * v, 'bandpass', 9200, 3); tone(L, 'sine', 5230, t, .09, .016 * v, 12000, .002); }
    else if (kind === 'c') { tone(L, 'sine', 330, t, .11, .13 * v, 2400, .002); }
    else if (kind === 'b') { tone(L, 'square', 562, t, .06, .035 * v, 2600, .002); tone(L, 'square', 845, t, .05, .025 * v, 3200, .002); }
    else if (kind === 'n') { noise(L, t, .05, .13 * v, 'bandpass', 2600, 3); }
  }

  // 악기. 떨림과 소리 열림으로 살아 있는 느낌을 줌
  function voice(L, type, f, t, d, v, o) {
    if (!(f > 0) || !(d > 0)) return;
    const a = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(), tail = [g, fl];
    a.type = type; a.frequency.setValueAtTime(o.slide ? f * .94 : f, t); if (o.slide) a.frequency.exponentialRampToValueAtTime(f, t + .05);
    fl.type = 'lowpass'; fl.Q.value = o.q || .6; fl.frequency.setValueAtTime(o.c0 || 2000, t); fl.frequency.exponentialRampToValueAtTime(o.c1 || o.c0 || 2000, t + (o.ct || .09));
    if (o.vib && d > .2) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * o.vib, t + Math.min(d, .3)); l.connect(lg); lg.connect(a.frequency); l.start(t); l.stop(t + d + .1); ended(L, l, [lg]); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.at || .01)); g.gain.setTargetAtTime(v * (o.su || .7), t + (o.at || .01), .08); g.gain.setTargetAtTime(.0001, t + d * .88, .035);
    a.connect(fl); fl.connect(g); g.connect(L.out); if (o.send && L.send) g.connect(L.send);
    ended(L, a, tail); a.start(t); a.stop(t + d + .25);
  }
  function play1(L, ins, f, t, d, v) {
    switch (ins) {
      case 'steel': tone(L, 'sine', f, t, .5, v, 6000, .003); tone(L, 'sine', f * 2.01, t, .32, v * .45, 8000, .003); tone(L, 'triangle', f * 3.02, t, .12, v * .16, 9000, .002); break;
      case 'bell': tone(L, 'sine', f * 2, t, .6, v * .62, 9000, .003); tone(L, 'sine', f * 5.4, t, .2, v * .13, 12000, .002); tone(L, 'triangle', f, t, .3, v * .4, 4000, .003); break;
      case 'marimba': tone(L, 'sine', f, t, .34, v * 1.15, 4000, .002); tone(L, 'sine', f * 4, t, .09, v * .28, 8000, .002); break;
      case 'twang': voice(L, 'sawtooth', f, t, Math.max(.16, d), v * .5, { c0: 4200, c1: 1100, ct: .12, q: 2, su: .45, vib: .006, send: 1 }); break;
      case 'brass': voice(L, 'sawtooth', f, t, d * .9, v * .46, { c0: 900, c1: 3400, ct: .06, at: .018, su: .75, vib: .005, slide: 1, send: 1 }); voice(L, 'sawtooth', f * 1.004, t, d * .9, v * .3, { c0: 800, c1: 2600, ct: .06, at: .02, su: .75 }); break;
      case 'clarinet': voice(L, 'square', f, t, d * .95, v * .42, { c0: 1500, c1: 1900, at: .02, su: .85, vib: .005, slide: 1, send: 1 }); break;
      case 'flute': voice(L, 'triangle', f < 620 ? f * 2 : f, t, d * .95, v * .5, { c0: 5200, c1: 4200, at: .025, su: .85, vib: .007, send: 1 }); voice(L, 'sine', f, t, d * .9, v * .45, { c0: 3000, at: .02, su: .8 }); break;
      case 'fiddle': voice(L, 'sawtooth', f, t, d * .96, v * .46, { c0: 2200, c1: 3000, at: .022, su: .9, vib: .008, q: 1, send: 1 }); break;
      case 'accord': voice(L, 'square', f, t, d * .9, v * .26, { c0: 2400, at: .016, su: .9 }); voice(L, 'sawtooth', f * 1.006, t, d * .9, v * .3, { c0: 2600, at: .016, su: .9, send: 1 }); break;
      case 'strings': voice(L, 'sawtooth', f < 620 ? f * 2 : f * 1.004, t, d, v * .22, { c0: 3600, at: .03, su: .95, vib: .005, send: 1 }); voice(L, 'sawtooth', f * .997, t, d, v * .32, { c0: 2600, at: .03, su: .95, send: 1 }); break;
      case 'chip': voice(L, 'square', f, t, d * .8, v * .36, { c0: 5200, at: .004, su: .7, vib: .004, send: 1 }); break;
      case 'koto': voice(L, 'sawtooth', f, t, .34, v * .5, { c0: 5200, c1: 900, ct: .14, su: .3, at: .003, send: 1 }); break;
      default: voice(L, 'triangle', f, t, Math.max(.2, d * .8), v * .95, { c0: 5200, c1: 1800, ct: .1, su: .4, at: .003, send: 1 }); break;
    }
  }
  // 반주 악기로 화음을 짧게 침
  function chord(L, c, ins, base, t, sd, v) {
    const ix = [base - 5, base - 3, base].map(function (i) { return i < -4 ? i + 7 : i; }), k = { uke: 1, nylon: 1, strat: 1 }[ins] ? .011 : 0;
    ix.forEach(function (i, n) {
      const f = hz(midiOf(c, i)), q = t + n * k;
      if (ins === 'uke') tone(L, 'triangle', f * 2, q, .17, v * .05, 3800, .003);
      else if (ins === 'nylon') tone(L, 'triangle', f, q, .24, v * .065, 2600, .003);
      else if (ins === 'organ') tone(L, 'square', f, q, .1, v * .034, 2200, .004);
      else if (ins === 'piano') { tone(L, 'triangle', f, q, .22, v * .06, 3600, .002); if (n === 2) tone(L, 'sine', f * 2, q, .14, v * .03, 6000, .002); }
      else if (ins === 'accord') tone(L, 'sawtooth', f, q, .13, v * .034, 2100, .008);
      else if (ins === 'pizz') tone(L, 'triangle', f * 2, q, .11, v * .05, 3000, .002);
      else if (ins === 'clav') tone(L, 'square', f, q, .07, v * .036, 2800, .002);
      else if (ins === 'strat') tone(L, 'sawtooth', f * 2, q, .08, v * .026, 3600, .002);
      else if (ins === 'twang') tone(L, 'sawtooth', f, q, .07, v * .03, 1700, .002);
      else if (ins === 'house') tone(L, 'sawtooth', f * 2, q, .2, v * .028, 2400, .005);
      else tone(L, 'square', f, q, .09, v * .026, 3000, .002);
    });
  }
  const BD = { 1: 0, 3: 2, 5: 4, 6: 5, 7: 6, 8: 7 };

  // 16분음표 한 칸 s를 예약한다. 시각은 시작 스텝 기준 계산이라 반복 지점에서 어긋나지 않는다.
  function schedule(L, s) {
    const c = L.cfg, st = c.st, t = L.tAt(s), sd = L.sd, sp = s % LOOP, bar = sp >> 4, w = sp & 15, sec = bar >> 3, soft = c.soft;
    const first = s < 64 && sec === 0 && bar < 4; // 처음 네 마디는 가볍게 시작
    const base = c.prog[bar] - 1, low = base > 4 ? base - 14 : base - 7, fill = (bar & 7) === 7 && !soft;
    const lv = function (row) { const n = row ? row.charCodeAt(w) - 48 : 0; return n > 0 && n < 10 ? n / 9 : 0; }, hit = function (row, kind, m) { const v = lv(row); if (v) drum(L, kind, t, v * (m || 1)); };

    // 드럼: 퍼팅 때는 손가락 튕기기와 셰이커만
    if (soft) { if (w === 4 || w === 12) drum(L, 'n', t, .8); if ((w & 3) === 0) drum(L, 'x', t, .5); if (w === 0) drum(L, 'k', t, .4); }
    else {
      if (!(fill && w >= 12)) { hit(st.k, 'k'); if (!first) hit(st.s, 's'); }
      if (!first || w >= 8) { hit(st.h, 'h'); hit(st.p, 'p'); }
      hit(st.x, st.xi ? 'j' : 'x'); if (!first) hit(st.c, 'c'); if (sec !== 2) hit(st.cb, 'b');
      if (fill && w >= 10) { drum(L, w & 1 ? 'c' : 's', t, .45 + (w - 10) * .08); }
      if (w === 0 && (bar & 7) === 0 && s > 0) noise(L, t, .7, .07, 'highpass', 5200, .5);
    }

    // 베이스
    { const ch = st.bass.charAt(w), q = BD[ch]; if (q != null && (!soft || (w & 3) === 0)) { let n = 1; while (w + n < 16 && st.bass.charAt(w + n) === '.') n++; const f = hz(midiOf(c, low + q)), d = Math.min(n * sd * .9, .42), v = soft ? .18 : .2; tone(L, 'triangle', f, t, d, v, 1000, .005); if (!soft) tone(L, 'sawtooth', f, t, d * .7, v * .22, 700, .004); } }

    // 화음 반주
    { const ch = st.comp.charAt(w); if ((ch === 'x' || ch === 'X') && (!soft || w === 4 || w === 12 || ch === 'X')) chord(L, c, st.ci, base > 3 ? base - 7 : base, t, sd, (ch === 'X' ? 1.25 : 1) * (st.cv || 1) * (soft ? .6 : 1)); }

    // 가락: 둘째 묶음부터 위아래 화음이 붙고, 후렴은 더 높고 크게
    const evs = c.ev[bar];
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i]; if (e.w !== w) continue; if (soft && (bar & 1)) continue;
      const d = e.len * sd, f = hz(midiOf(c, e.idx)), v = (soft ? .125 : .15) * (w % 4 === 0 ? 1.1 : .95);
      play1(L, soft ? 'marimba' : c.li, f, t, d, v);
      if (!soft && (sec === 3 || sec === 2 || st.third)) play1(L, c.li, hz(midiOf(c, e.idx - 2)), t, d, v * .42);
      if (!soft && sec === 1 && (bar & 3) === 3) play1(L, 'bell', f * 2, t, d, v * .35);
    }

    // 잔가락: 둘째와 마지막 묶음에서 화음을 굴림
    if (!soft && (sec === 1 || sec === 3) && (w & 1) === 0) { const ai = base + [0, 2, 4, 7, 4, 2, 4, 2][w >> 1]; play1(L, st.arp || 'marimba', hz(midiOf(c, (ai > 9 ? ai - 7 : ai) + 7)), t, sd * 1.5, .026); }
  }

  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime, until = now + LOOK;
    layers = layers.filter(function (L) {
      if (L.dead) {
        if (L.endAt < now) { dispose(L); return false; }
        return true;
      }
      // 프레임이 밀려 뒤처졌다면 놓친 칸은 건너뛰고 박자 격자는 그대로 둔다
      if (L.tAt(L.nextS) < now) L.nextS = L.s0 + Math.ceil((now + 0.03 - L.t0) / L.sd);
      while (L.tAt(L.nextS) < until) { schedule(L, L.nextS); L.nextS++; }
      return true;
    });
  }

  function dispose(L) {
    L.nodes.forEach(function (n) { try { n.stop(); } catch (e) { /* 이미 멈춤 */ } });
    L.nodes.clear();
    (L.fx || []).forEach(function (n) { try { n.disconnect(); } catch (e) { /* 이미 끊김 */ } });
    try { L.out.disconnect(); } catch (e) { /* 이미 끊김 */ }
  }

  function makeLayer(key, now) {
    const cfg = track(key), sib = key.slice(0, 5) === 'putt:' ? key.slice(5) : 'putt:' + key;
    const L = { key: key, cfg: cfg, sd: 60 / cfg.bpm / 4, nodes: new Set(), dead: false, endAt: 0 };
    L.s0 = Math.max(resumeAt[key] || 0, resumeAt[sib] || 0); L.s0 -= L.s0 % 16;   // 같은 곡으로 돌아오면(퍼팅 포함) 멈췄던 마디부터 이어 간다
    const sw = cfg.st.sw || 0;
    L.nextS = L.s0;
    L.t0 = now + 0.12;
    L.tAt = function (s) { const q = s & 3; return L.t0 + (s - L.s0 + (q === 2 ? sw : q ? sw * .5 : 0)) * L.sd; };
    L.out = ctx.createGain();
    L.out.gain.setValueAtTime(0, now);
    L.out.gain.linearRampToValueAtTime(cfg.soft ? 1.6 : 1, now + FADE);
    L.out.connect(duckG);
    // 짧은 메아리로 공간감을 줌
    L.send = ctx.createGain(); L.send.gain.value = .22; { const dl = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); dl.delayTime.value = Math.min(.9, L.sd * 3); fb.gain.value = .28; lp.type = 'lowpass'; lp.frequency.value = 2600; L.send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(L.out); L.fx = [L.send, dl, lp, fb]; }
    layers.push(L);
    return L;
  }

  function fadeOut(L, now) {
    L.dead = true;
    resumeAt[L.key] = L.nextS;
    const g = L.out.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + FADE);
    L.endAt = now + FADE + 0.1;
  }

  function keyOf(name, opts) {
    const o = opts || {}, k = SONG[o.course] ? o.course : ROMAN[o.theme] || 'c1';
    if (name === 'play') return k;
    if (name === 'putt') return 'putt:' + k;
    return Object.prototype.hasOwnProperty.call(SONG, name) ? name : null;
  }

  function applyWant() {
    if (!want || !ctx || ctx.state !== 'running') return;
    if (layers.some(function (L) { return !L.dead && L.key === want; })) return;   // 같은 곡: 그대로 이어 감
    const now = ctx.currentTime;
    layers.forEach(function (L) { if (!L.dead) fadeOut(L, now); });
    makeLayer(want, now);
  }

  function play(name, opts) {
    const key = keyOf(name, opts);
    if (!key) return;
    want = key;          // 자동재생 제한 때문에 시작 전이라도 요청은 기억해 둔다
    applyWant();
  }

  function stop() {
    want = null;
    if (!ctx) return;
    const now = ctx.currentTime;
    layers.forEach(function (L) { if (!L.dead) fadeOut(L, now); });
  }

  function updateMaster() {
    if (!master) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(muted ? 0 : vol * BASE, t, 0.05);
  }

  function setVolume(v) {
    vol = Math.max(0, Math.min(1, +v || 0));
    updateMaster();
  }

  function setMuted(b) {
    muted = !!b;
    updateMaster();
  }

  function unlock() {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'running') { applyWant(); return; }
    try {
      c.resume().then(function () { applyWant(); }, function () { /* 아직 허용 안 됨 */ });
    } catch (e) { /* 무시 */ }
  }

  // 효과음이나 이벤트 때 음악을 잠깐 낮춘다 (sec 초 동안)
  function duck(sec) {
    if (!ctx || !duckG) return;
    const d = Math.max(0.2, Math.min(+sec || 1.5, 10)), t = ctx.currentTime, g = duckG.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.3, t + 0.08);
    g.setValueAtTime(0.3, t + d);
    g.linearRampToValueAtTime(1, t + d + 0.4);
  }

  function onVis() {
    if (!ctx) return;
    if (isHidden()) {
      stopTimer();
      try { ctx.suspend().catch(function () {}); } catch (e) { /* 무시 */ }
    } else {
      try { if (ctx.state !== 'running') ctx.resume().catch(function () {}); } catch (e) { /* 무시 */ }
      startTimer();
    }
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) {
      document.addEventListener(ev, unlock, { capture: true, passive: true });
    });
    document.addEventListener('visibilitychange', onVis);
  }

  G.BGM = { play: play, stop: stop, setVolume: setVolume, setMuted: setMuted, unlock: unlock, duck: duck };
})();
