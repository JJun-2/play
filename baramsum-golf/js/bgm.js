/* 바람섬 골프 배경음악(BGM) 모듈
 * 외부 음원·라이브러리 없이 Web Audio API로 직접 합성한다.
 * 전역은 window.BGM 하나뿐이며, 나머지 이름은 IIFE 안에 숨긴다.
 *
 *   BGM.play('opening')                  첫 화면, 로비
 *   BGM.play('play', {theme:'beach'})    코스 진행 (beach, forest, snow, cherry, desert, volcano)
 *   BGM.play('putt') / 'result' / 'win' / 'lose'
 *   BGM.stop()  BGM.setVolume(0~1)  BGM.setMuted(bool)  BGM.unlock()  BGM.duck(초)
 */
(function () {
  'use strict';

  const G = typeof window !== 'undefined' ? window : globalThis;
  const Ctor = G.AudioContext || G.webkitAudioContext || null;

  const TICK = 25;        // 스케줄러 주기(ms)
  const LOOK = 0.14;      // 미리 예약하는 길이(초)
  const FADE = 0.8;       // 곡 전환 크로스페이드(초)
  const BASE = 0.6;       // 음악 버스 기본 배율 (효과음을 가리지 않도록 낮게)
  const LOOP = 256;       // 16분음표 256칸 = 16마디

  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    mixo: [0, 2, 4, 5, 7, 9, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    minor: [0, 2, 3, 5, 7, 8, 10]
  };

  // 16칸짜리 드럼 패턴. k 킥, s 스네어, h 하이햇, x 셰이커, c 클라베, t 심장박동, . 쉼
  const KIT = {
    none: '................',
    light: 'k...h...k...h...',
    pop: 'k.h.s.h.k.h.s.h.',
    tropic: 'kxxxsxxxkxxxsxxx',
    bossa: 'c..c..c...c.c...',
    tick: 't...t...t...t...'
  };

  /* 멜로디 표기: 마디당 8칸(8분음표). 숫자 1~7은 기준 옥타브, a~g는 한 옥타브 위, A~G는 한 옥타브 아래.
   * '-'는 앞 음을 이어 늘림, '0'은 쉼. 모든 곡은 8마디 멜로디를 두 번 반복해 16마디가 된다.
   * 화음은 prog의 8글자(마디별 음계 도수)로 정한다. */
  const TRACKS = {
    opening: {
      bpm: 112, root: 62, scale: 'major', prog: '15641545',
      mel: ['5-3-1-3-', '2-4-5---', '6-5-4-3-', '2-1-2---', '1-3-a-5-', '5-4-3-2-', '4-5-6---', '5-4-2---'],
      lead: 'bell', lv: 0.10, bass: 'sine', bp: 'half', pad: true, pv: 0.03, arp: false, drums: 'light'
    },
    'play:beach': {
      bpm: 120, root: 60, scale: 'major', prog: '14516451',
      mel: ['35-1-5-3', '2-4-5-4-', '1-2-3-5-', '6---5-4-', '3-3-2-1-', '2-3-5---', '5-7-a---', '1-----1-'],
      lead: 'pluck', lv: 0.12, bass: 'tri', bp: 'half', pad: false, arp: true, drums: 'pop'
    },
    'play:forest': {
      bpm: 96, root: 62, scale: 'mixo', prog: '17141651',
      mel: ['1-2-3-1-', '5---3---', '4-3-2-1-', '2-----1-', '3-5-a-5-', '4-3-2-4-', '5-4-2-1-', '1-------'],
      lead: 'marimba', lv: 0.14, bass: 'sine', bp: 'half', pad: true, pv: 0.03, arp: false, drums: 'light'
    },
    'play:snow': {
      bpm: 92, root: 64, scale: 'major', prog: '16451651',
      mel: ['a-7-5-3-', '6-5-4---', '3-4-5-3-', '2-1-7---', '1-3-5-a-', '6-a-5-4-', '5-4-3-2-', '1-------'],
      lead: 'bell', lv: 0.09, bass: 'sine', bp: 'half', pad: true, pv: 0.03, arp: false, drums: 'light'
    },
    'play:cherry': {
      bpm: 112, root: 65, scale: 'major', prog: '14651451',
      mel: ['5-3-5-1-', '1-2-3-2-', '3-5-6-5-', '4-3-2-1-', '6-a-5-3-', '1-2-3-4-', '5-4-2-5-', '1-------'],
      lead: 'pizz', lv: 0.13, bass: 'tri', bp: 'pulse', pad: false, arp: true, drums: 'bossa'
    },
    'play:desert': {
      bpm: 124, root: 60, scale: 'mixo', prog: '14151541',
      mel: ['1-3-5-3-', '7-1-2-1-', '5-5-4-3-', '2-3-4---', '5-3-5-a-', '7-5-4-2-', '3-4-5-7-', '1-------'],
      lead: 'square', lv: 0.07, bass: 'saw', bp: 'half', pad: false, arp: true, drums: 'tropic'
    },
    'play:volcano': {
      bpm: 132, root: 62, scale: 'major', prog: '16415151',
      mel: ['1-5-3-5-', '6-5-4-3-', '2-4-6-4-', '5---1---', 'a-7-6-5-', '4-3-2-1-', '5-4-5-6-', '1-------'],
      lead: 'saw', lv: 0.08, bass: 'sine', bp: 'pulse', pad: false, arp: true, drums: 'pop'
    },
    putt: {
      bpm: 84, root: 57, scale: 'minor', prog: '16451645',
      mel: ['3-------', '2---1---', '----5---', '3---2---', '1-------', '7---6---', '5-3-----', '1-------'],
      lead: 'bell', lv: 0.07, bass: 'sine', bp: 'half', pad: true, pv: 0.025, arp: false, drums: 'tick'
    },
    result: {
      bpm: 116, root: 64, scale: 'major', prog: '14516451',
      mel: ['1-3-5-a-', '7-5-3-5-', '4-4-5-6-', '5-------', 'a-a-7-6-', '5-6-7-a-', '7-5-6-4-', '5-------'],
      lead: 'pluck', lv: 0.12, bass: 'tri', bp: 'half', pad: true, pv: 0.03, arp: false, drums: 'light'
    },
    win: {
      bpm: 136, root: 60, scale: 'major', prog: '15141451',
      mel: ['1-1-1-5-', 'a-a-7-a-', '5-5-5-6-', 'a-------', '6-6-5-4-', '3-3-4-5-', 'a-7-6-5-', '1-------'],
      lead: 'square', lv: 0.09, bass: 'tri', bp: 'pulse', pad: true, pv: 0.03, arp: true, drums: 'pop'
    },
    lose: {
      bpm: 76, root: 57, scale: 'dorian', prog: '64516451',
      mel: ['5-4-3-2-', '1-------', '2-3-4-3-', '2-------', '3-2-1-7-', '1-2-3---', '5-4-3-2-', '1-------'],
      lead: 'bell', lv: 0.08, bass: 'sine', bp: 'half', pad: true, pv: 0.03, arp: false, drums: 'none'
    }
  };
  // 테마별 코스 음악: 'play:<테마>' 키로 저장
  const THEME_KEYS = ['beach', 'forest', 'snow', 'cherry', 'desert', 'volcano'];

  // 멜로디 토큰 해석
  const DIG = '1234567', HI = 'abcdefg', LO = 'ABCDEFG';
  function tokIdx(ch) {
    let i = DIG.indexOf(ch);
    if (i >= 0) return i;
    i = HI.indexOf(ch);
    if (i >= 0) return i + 7;
    i = LO.indexOf(ch);
    if (i >= 0) return i - 7;
    return null;
  }
  function parseBar(s) {
    const out = [];
    let last = null;
    for (let i = 0; i < 8; i++) {
      const ch = s.charAt(i);
      if (ch === '-') { if (last) last.len++; continue; }
      const idx = tokIdx(ch);
      if (idx === null) { last = null; continue; }
      last = { w: i * 2, idx: idx, len: 1 };
      out.push(last);
    }
    return out;
  }
  Object.keys(TRACKS).forEach(function (k) {
    TRACKS[k].ev = TRACKS[k].mel.map(parseBar);
  });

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

  function drum(L, kind, t, v) {
    if (kind === 'k') kick(L, t, v);
    else if (kind === 's') { noise(L, t, 0.16, 0.25 * v, 'bandpass', 1900, 0.8); tone(L, 'triangle', 190, t, 0.09, 0.12 * v, 1200, 0.002); }
    else if (kind === 'h') noise(L, t, 0.045, 0.1 * v, 'highpass', 7500, 0.7);
    else if (kind === 'x') noise(L, t, 0.03, 0.07 * v, 'bandpass', 9000, 1.2);
    else if (kind === 'c') tone(L, 'sine', 1500, t, 0.05, 0.14 * v, 4000, 0.002);
    else if (kind === 't') tone(L, 'sine', 80, t, 0.12, 0.12 * v, 300, 0.003);
  }

  function lead(L, c, f, t, d, v) {
    switch (c.lead) {
      case 'bell':
        tone(L, 'sine', f, t, d * 1.6, v, 7000, 0.005);
        tone(L, 'sine', f * 2.76, t, d * 0.6, v * 0.2, 9000, 0.002);
        break;
      case 'marimba':
        tone(L, 'sine', f, t, d * 0.9, v, 3500, 0.003);
        tone(L, 'sine', f * 4, t, d * 0.2, v * 0.12, 6000, 0.002);
        break;
      case 'pizz': tone(L, 'triangle', f, t, d * 0.7, v, 2600, 0.003); break;
      case 'square': tone(L, 'square', f, t, d, v * 0.7, 1400, 0.02); break;
      case 'saw': tone(L, 'sawtooth', f, t, d, v * 0.6, 2200, 0.015); break;
      default: tone(L, 'triangle', f, t, d * 1.1, v, 2800, 0.004); break;
    }
  }

  function bassNote(L, c, idx, t, d) {
    const f = hz(midiOf(c, idx)), v = c.bv || 0.18;
    if (c.bass === 'saw') tone(L, 'sawtooth', f, t, d, v * 0.6, 500, 0.01);
    else if (c.bass === 'tri') tone(L, 'triangle', f, t, d, v, 900, 0.006);
    else tone(L, 'sine', f, t, d, v, 1500, 0.01);
  }

  function pad(L, c, idxs, t, d, v) {
    idxs.forEach(function (idx) {
      const f = hz(midiOf(c, idx));
      [-6, 6].forEach(function (det) {
        const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t);
        o.detune.setValueAtTime(det, t);
        fl.type = 'lowpass';
        fl.frequency.setValueAtTime(1600, t);
        fl.Q.value = 0.3;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.35);
        g.gain.setValueAtTime(v, t + d);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6);
        o.connect(fl); fl.connect(g); g.connect(L.out);
        ended(L, o, [fl, g]);
        o.start(t);
        o.stop(t + d + 0.65);
      });
    });
  }

  // 16분음표 한 칸 s를 예약한다. 시각은 시작 스텝 기준 계산이라 반복 지점에서 어긋나지 않는다.
  function schedule(L, s) {
    const c = L.cfg, t = L.tAt(s), sd = L.sd;
    const sp = s % LOOP, bar = sp >> 4, w = sp & 15, mb = bar & 7, pass = bar >> 3;
    const base = +c.prog[mb] - 1;

    if (w === 0 && c.pad) pad(L, c, [base - 7, base - 5, base - 3], t, 16 * sd, c.pv || 0.03);

    if (c.bp === 'pulse') {
      if ((w & 3) === 0) bassNote(L, c, base - 7 + (((w >> 2) & 1) ? 4 : 0), t, 4 * sd);
    } else if (w === 0) {
      bassNote(L, c, base - 7, t, 8 * sd);
    } else if (w === 8) {
      bassNote(L, c, base - 3, t, 8 * sd);
    }

    if ((w & 1) === 0) {
      const evs = c.ev[mb];
      for (let i = 0; i < evs.length; i++) {
        const e = evs[i];
        if (e.w !== w) continue;
        const d = e.len * 2 * sd, f = hz(midiOf(c, e.idx)), v = c.lv || 0.12;
        lead(L, c, f, t, d, v);
        if (pass) lead(L, c, hz(midiOf(c, e.idx + 7)), t, d, v * 0.4);
      }
    }

    if (c.arp && pass === 1 && (w & 1) === 0) {
      const ai = base + [0, 2, 4, 2][(w >> 1) & 3];
      tone(L, 'triangle', hz(midiOf(c, ai + 7)), t, 1.8 * sd, 0.045, 4000, 0.003);
    }

    const k = (KIT[c.drums] || KIT.none).charAt(w);
    if (k && k !== '.') drum(L, k, t, pass ? 1.1 : 1);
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
    try { L.out.disconnect(); } catch (e) { /* 이미 끊김 */ }
  }

  function makeLayer(key, now) {
    const cfg = TRACKS[key];
    const L = { key: key, cfg: cfg, sd: 60 / cfg.bpm / 4, nodes: new Set(), dead: false, endAt: 0 };
    L.s0 = resumeAt[key] || 0;   // 같은 곡으로 돌아오면 멈췄던 위치부터 이어 간다
    L.nextS = L.s0;
    L.t0 = now + 0.12;
    L.tAt = function (s) { return L.t0 + (s - L.s0) * L.sd; };
    L.out = ctx.createGain();
    L.out.gain.setValueAtTime(0, now);
    L.out.gain.linearRampToValueAtTime(1, now + FADE);
    L.out.connect(duckG);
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
    if (name === 'play') {
      const th = opts && opts.theme;
      return THEME_KEYS.indexOf(th) >= 0 ? 'play:' + th : 'play:beach';
    }
    return Object.prototype.hasOwnProperty.call(TRACKS, name) ? name : null;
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
