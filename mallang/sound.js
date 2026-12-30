/* 말랑숲 대소동 - 소리: 파일 없이 코드로 합성 (배경음악 4곡, 효과음) */
(() => {
  'use strict';
  let A, M, S, song = null, step = 0, next = 0, tm = 0; const V = { m: .5, s: .8 };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function on() { if (!A) { try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } const c = A.createDynamicsCompressor(); c.connect(A.destination); M = A.createGain(); S = A.createGain(); M.connect(c); S.connect(c); vol(); } if (A.state !== 'running') A.resume().catch(() => {}); }
  function vol() { if (A) { M.gain.value = V.m * .34; S.gain.value = V.s * .6; } }
  function n(f, t, d, ty, v, out, f2) { const o = A.createOscillator(), g = A.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03); }
  let nb; function hiss(t, d, f, v, out, q) { if (!nb) { nb = A.createBuffer(1, A.sampleRate, A.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d); }
  const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  const FX = {
    pop(t, k = 1) { const b = 72 + SC[Math.min(11, k - 1)]; n(hz(b), t, .13, 'triangle', .5, S, hz(b + 7)); n(hz(b + 12), t + .03, .12, 'sine', .22, S); hiss(t, .06, 2400, .12, S); },
    boom(t, k = 1) { FX.pop(t, k); n(180, t, .32, 'sine', .7, S, 45); hiss(t, .3, 700, .4, S, .6); },
    link(t, k = 1) { const b = 67 + SC[Math.min(11, k)]; [0, 4, 7].forEach((d, i) => n(hz(b + d), t + i * .055, .2, 'triangle', .38, S)); },
    swap(t) { n(420, t, .08, 'sine', .3, S, 620); }, step(t) { n(300 + Math.random() * 90, t, .06, 'triangle', .3, S, 480); }, ride(t, k = 0) { n(hz(72 + [0, 4, 7][k]), t + .1, .16, 'triangle', .42, S); },
    horn(t) { [67, 71, 74].forEach(m => n(hz(m), t, .38, 'square', .1, S)); hiss(t + .1, .5, 1500, .16, S, .5); }, no(t) { n(210, t, .13, 'triangle', .35, S, 150); }, ice(t) { [96, 91, 100].forEach((m, i) => n(hz(m), t + i * .03, .2, 'sine', .22, S)); },
    mix(t) { for (let i = 0; i < 5; i++) hiss(t + i * .055, .07, 900 + i * 350, .3, S, 3); }, jam(t) { [55, 51, 48].forEach((m, i) => n(hz(m), t + i * .12, .2, 'sawtooth', .18, S)); }, ui(t) { n(660, t, .06, 'triangle', .3, S, 880); },
    item(t) { [76, 79, 83, 88].forEach((m, i) => n(hz(m), t + i * .06, .22, 'triangle', .34, S)); }, throw(t) { n(300, t, .4, 'sine', .3, S, 1100); hiss(t, .35, 1800, .14, S); }, hurt(t) { n(320, t, .3, 'sawtooth', .22, S, 90); hiss(t, .22, 500, .4, S); }, guard(t) { [84, 91].forEach((m, i) => n(hz(m), t + i * .05, .35, 'square', .1, S)); }, aid(t) { [72, 76, 79, 84].forEach((m, i) => n(hz(m), t + i * .045, .26, 'sine', .32, S)); },
    count(t) { n(hz(72), t, .16, 'square', .16, S); }, go(t) { [79, 84].forEach(m => n(hz(m), t, .45, 'square', .13, S)); }, win(t) { [72, 76, 79, 84, 79, 84].forEach((m, i) => { n(hz(m), t + i * .12, .3, 'triangle', .45, S); n(hz(m - 12), t + i * .12, .3, 'sine', .3, S); }); }, lose(t) { [67, 64, 60, 55].forEach((m, i) => n(hz(m), t + i * .19, .34, 'triangle', .38, S)); }, warn(t) { [0, .16].forEach(d => n(880, t + d, .1, 'square', .13, S)); }
  };
  // [빠르기, 화음(근음, 단조면 1), 가락(0은 쉼), 북]
  const T = {
    home: [100, [[60, 0], [57, 1], [65, 0], [67, 0]], [7, 0, 9, 7, 4, 0, 2, 4, 9, 0, 7, 4, 2, 0, 4, 0, 5, 0, 9, 7, 5, 0, 4, 2, 7, 0, 11, 9, 7, 0, 2, 0], 0],
    pang: [126, [[60, 0], [65, 0], [57, 1], [67, 0]], [12, 0, 7, 9, 12, 0, 14, 12, 9, 0, 5, 7, 9, 12, 9, 0, 4, 7, 9, 0, 12, 9, 7, 0, 11, 7, 2, 7, 11, 14, 11, 0], 1],
    pair: [108, [[62, 1], [58, 0], [60, 0], [57, 1]], [14, 0, 0, 12, 9, 0, 5, 0, 10, 0, 14, 12, 10, 0, 5, 0, 12, 0, 7, 0, 4, 7, 12, 0, 9, 0, 12, 9, 4, 0, 9, 0], 1],
    train: [132, [[65, 0], [67, 0], [64, 1], [57, 1]], [9, 9, 0, 12, 0, 9, 5, 0, 11, 11, 0, 14, 0, 11, 7, 0, 11, 0, 7, 4, 7, 0, 11, 0, 12, 9, 0, 4, 9, 12, 16, 0], 2],
    boss: [140, [[57, 1], [53, 0], [55, 0], [52, 1]], [9, 0, 9, 12, 9, 0, 8, 9, 5, 0, 9, 12, 14, 0, 12, 0, 7, 0, 11, 14, 11, 0, 7, 0, 4, 8, 11, 0, 16, 14, 11, 8], 2]
  };
  function tick() { if (!A || !song || A.state !== 'running') return; const [bpm, ch, mel, dr] = T[song], d = 30 / bpm; if (next < A.currentTime) next = A.currentTime + .05; while (next < A.currentTime + .25) { const t = next, b = step % 32, [r, mi] = ch[b / 8 | 0], q = b % 8; const m = mel[b]; if (m) n(hz(60 + m), t, d * 1.7, 'triangle', .3, M); if (step % 64 >= 32 && m && b % 2 === 0) n(hz(72 + m), t, d, 'sine', .1, M); if (q % 4 === 0) n(hz(r - 24), t, d * 3, 'triangle', .42, M); const a = [0, mi ? 3 : 4, 7, 12]; n(hz(r - 12 + a[q % 4]), t, d * .9, 'sine', .15, M); if (dr) { if (q % 4 === 0) n(130, t, .13, 'sine', .55, M, 44); if (q % 4 === 2) hiss(t, .09, 1900, .22, M); if (dr > 1) hiss(t, .03, 7000, .09, M); } next += d; step++; } }
  setInterval(tick, 90); document.addEventListener('visibilitychange', () => { if (!A) return; document.hidden ? A.suspend() : A.resume(); });
  addEventListener('pointerdown', on); addEventListener('pointerup', on); addEventListener('keydown', on);
  const last = {}; window.SFX = (k, a) => { if (!A || A.state !== 'running' || !FX[k]) return; const t = A.currentTime; if (t - (last[k] || -1) < .04) return; last[k] = t; FX[k](t, a); };
  window.BGM = k => { if (song !== k) { song = k; step = 0; next = 0; } }; window.VOL = (m, s) => { if (m != null) V.m = m; if (s != null) V.s = s; vol(); return V; };
})();
