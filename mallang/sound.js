/* 말랑숲 대소동 - 소리: 파일 없이 코드로 합성 (배경음악 5곡, 효과음) */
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

  // ── 장난스러운 소리: 필살기(u_캐릭터), 방해가 걸릴 때(h_아이템), 약올리기·울상·콕 찌르기 ──
  const seq = (t, L, d, ty, v, len) => L.forEach((m, i) => m && n(hz(m), t + i * d, len || d * .9, ty, v, S));
  const boing = (t, b, v) => { for (let i = 0; i < 5; i++) n(b * (i % 2 ? 1.5 : 1) * (1 - i * .05), t + i * .07, .085, 'triangle', v * (1 - i * .16), S, b * (i % 2 ? 1 : 1.5)); };
  const giggle = (t, b, k) => { for (let i = 0; i < (k || 5); i++) n(hz(b + (i % 2 ? 3 : 0) - i * .4), t + i * .095, .075, 'square', .1, S, hz(b + (i % 2 ? 6 : 4))); };
  const raspberry = (t, d) => { for (let i = 0; i < d * 34; i++) n(95 + Math.random() * 45 - i, t + i / 34, .036, 'sawtooth', .26, S, 60); hiss(t, d, 420, .22, S, .8); };
  const croak = (t, b) => { for (let i = 0; i < 6; i++) n(b + i * 16, t + i * .026, .032, 'square', .17, S, b * .7); };
  Object.assign(FX, {
    u_danpung(t) { hiss(t, .7, 900, .5, S, .5); n(170, t, .5, 'sawtooth', .16, S, 900); seq(t + .42, [79, 84, 88, 91], .07, 'square', .12, .16); giggle(t + .75, 84, 4); },
    u_pong(t) { n(1500, t, .55, 'sine', .3, S, 260); seq(t + .5, [96, 100, 103, 108, 103, 108], .055, 'sine', .2, .22); hiss(t + .5, .4, 6000, .16, S); giggle(t + .85, 88, 3); },
    u_kong(t) { [0, .16, .32].forEach((d, i) => n(260 + i * 60, t + d, .12, 'sine', .5, S, 110)); hiss(t + .1, .08, 1400, .2, S, 3); hiss(t + .26, .08, 1500, .2, S, 3); n(150, t + .56, .16, 'sine', .55, S, 1250); hiss(t + .7, .08, 2600, .3, S); giggle(t + .8, 86, 4); },
    u_bori(t) { boing(t, 210, .45); boing(t + .34, 290, .4); seq(t + .7, [98, 0, 101, 98, 103], .045, 'square', .09, .05); },
    u_ikki(t) { croak(t, 150); croak(t + .2, 230); croak(t + .5, 150); croak(t + .7, 230); for (let i = 0; i < 9; i++) n(900 + Math.random() * 900, t + .25 + i * .075, .07, 'sine', .16, S, 500); },
    u_mochi(t) { seq(t, [84, 88, 91, 96, 100], .05, 'sine', .3, .3); giggle(t + .34, 90, 7); },
    u_cloudking(t) { [0, .19, .38, .57].forEach((d, i) => { n(150 - i * 13, t + d, .16, 'sawtooth', .3, S, 105 - i * 9); n(228 - i * 17, t + d, .15, 'square', .1, S, 160); }); hiss(t + .75, .8, 160, 1, S, .5); n(75, t + .75, .7, 'sine', .7, S, 32); },
    h_ice(t) { for (let i = 0; i < 8; i++) hiss(t + i * .055, .03, 3300, .4, S, 5); seq(t, [103, 98, 105], .06, 'sine', .2, .25); }, h_cloud(t) { raspberry(t, .5); },
    h_mix(t) { n(300, t, .24, 'sine', .34, S, 1300); n(1300, t + .25, .28, 'sine', .34, S, 240); for (let i = 0; i < 6; i++) hiss(t + i * .08, .05, 1000 + i * 260, .25, S, 4); }, h_prank(t) { boing(t, 180, .5); giggle(t + .38, 82, 5); },
    h_junk(t) { [0, .08, .16, .24].forEach((d, i) => { n(240 - i * 30, t + d, .12, 'triangle', .5, S, 70); hiss(t + d, .05, 900, .25, S); }); giggle(t + .36, 84, 3); },
    taunt(t) { seq(t, [79, 79, 76, 81, 79, 76], .125, 'square', .085, .11); seq(t, [67, 67, 64, 69, 67, 64], .125, 'triangle', .22, .12); }, // 얼레리꼴레리 가락
    cry(t) { [[0, 620, 430], [.27, 580, 390], [.54, 540, 280]].forEach(([d, a, b]) => { n(a, t + d, .24, 'triangle', .34, S, b); n(a * 1.01, t + d, .24, 'square', .05, S, b); }); },
    poke(t) { n(700, t, .07, 'sine', .4, S, 1500); n(1500, t + .08, .09, 'sine', .3, S, 800); }, emo(t) { n(520, t, .08, 'triangle', .32, S, 900); n(900, t + .08, .1, 'triangle', .28, S, 1200); }, cheer(t) { seq(t, [76, 79, 84, 0, 84], .08, 'triangle', .3, .14); }
  });
  // [빠르기, 화음(근음, 단조면 1), 가락(0은 쉼), 북, 통통 튀는 곡이면 1]
  const T = {
    home: [146, [[60, 0], [65, 0], [60, 0], [67, 0], [60, 0], [65, 0], [67, 0], [60, 0]], [
      7, 12, 0, 7, 16, 0, 12, 0, 9, 12, 0, 9, 17, 0, 14, 12, 7, 12, 0, 12, 16, 14, 12, 0, 11, 0, 14, 11, 19, 0, 0, 0,
      7, 12, 0, 7, 16, 0, 19, 0, 21, 0, 19, 17, 16, 0, 14, 0, 14, 16, 17, 14, 11, 0, 14, 0, 12, 0, 19, 0, 24, 0, 0, 0], 1, 1],
    pang: [126, [[60, 0], [65, 0], [57, 1], [67, 0]], [12, 0, 7, 9, 12, 0, 14, 12, 9, 0, 5, 7, 9, 12, 9, 0, 4, 7, 9, 0, 12, 9, 7, 0, 11, 7, 2, 7, 11, 14, 11, 0], 1],
    pair: [108, [[62, 1], [58, 0], [60, 0], [57, 1]], [14, 0, 0, 12, 9, 0, 5, 0, 10, 0, 14, 12, 10, 0, 5, 0, 12, 0, 7, 0, 4, 7, 12, 0, 9, 0, 12, 9, 4, 0, 9, 0], 1],
    train: [132, [[65, 0], [67, 0], [64, 1], [57, 1]], [9, 9, 0, 12, 0, 9, 5, 0, 11, 11, 0, 14, 0, 11, 7, 0, 11, 0, 7, 4, 7, 0, 11, 0, 12, 9, 0, 4, 9, 12, 16, 0], 2],
    boss: [140, [[57, 1], [53, 0], [55, 0], [52, 1]], [9, 0, 9, 12, 9, 0, 8, 9, 5, 0, 9, 12, 14, 0, 12, 0, 7, 0, 11, 14, 11, 0, 7, 0, 4, 8, 11, 0, 16, 14, 11, 8], 2]
  };
  // 긴장도(0~2): 빠르기를 올리고 북과 심장 소리를 더한다. 갑자기 튀지 않게 한 박자마다 조금씩 따라간다
  let hot = 0, sp = 1; const RATE = [1, 1.16, 1.32];
  function tick() {
    if (!A || !song || A.state !== 'running') return; const [bpm, ch, mel, dr, hop] = T[song]; if (next < A.currentTime) next = A.currentTime + .05;
    while (next < A.currentTime + .25) {
      sp += Math.max(-.03, Math.min(.03, RATE[hot] - sp)); const d = 30 / bpm / sp, L = mel.length, b = step % L, q = b % 8, t = next + (hop && b % 2 ? d * .14 : 0), [r, mi] = ch[b / 8 | 0], m = mel[b], two = step % (L * 2) >= L, a = [0, mi ? 3 : 4, 7, 12];
      if (hop) { // 시작 화면: 우쿨렐레처럼 짧게 튕기는 반주, 실로폰 가락, 손뼉
        if (m) { n(hz(72 + m), t, d * 1.1, 'triangle', .26, M); n(hz(84 + m), t, .07, 'sine', .12, M); if (two) n(hz(60 + m), t, d * .9, 'square', .05, M); }
        if (q % 4 === 0) n(hz(r - 24 + (q ? 7 : 0)), t, d * 1.5, 'triangle', .5, M); if (q === 7) n(hz(r - 12), t, d * .7, 'triangle', .3, M);
        if (q % 2) [0, a[1], 7].forEach((x, k) => n(hz(r + x), t + k * .009, .11, 'triangle', .12, M));
        if (two && q % 4 === 2) n(hz(r + 12 + a[1]), t, d * .8, 'sine', .14, M);
      } else {
        if (m) n(hz(60 + m), t, d * 1.7, 'triangle', .3, M); if (two && m && b % 2 === 0) n(hz(72 + m), t, d, 'sine', .1, M); if (q % 4 === 0) n(hz(r - 24), t, d * 3, 'triangle', .42, M); n(hz(r - 12 + a[q % 4]), t, d * .9, 'sine', .15, M);
      }
      if (dr) { if (q % 4 === 0) n(130, t, .13, 'sine', .55, M, 44); if (q % 4 === 2) hiss(t, .09, 1900, .22, M); if (dr > 1 || hop || hot) hiss(t, .03, 7000, .09, M); }
      if (hot) { if (q % 2 === 0) n(hz(r - 24), t, d * .7, 'sawtooth', .1, M); if (hot > 1) { if (q % 4 === 0 || q % 4 === 1) n(75, t, .11, 'sine', .55, M, 40); hiss(t + d / 2, .025, 8000, .08, M); if (q === 7) n(hz(r + 12), t, d, 'square', .06, M, hz(r + 19)); } }
      next += d; step++;
    }
  }
  setInterval(tick, 90); document.addEventListener('visibilitychange', () => { if (!A) return; document.hidden ? A.suspend() : A.resume(); });
  addEventListener('pointerdown', on); addEventListener('pointerup', on); addEventListener('keydown', on);
  const last = {}; window.SFX = (k, a) => { if (!A || A.state !== 'running' || !FX[k]) return; const t = A.currentTime; if (t - (last[k] || -1) < .04) return; last[k] = t; FX[k](t, a); };
  window.BGM = k => { hot = 0; if (song !== k) { song = k; step = 0; next = 0; sp = 1; } }; window.HEAT = v => { if (v != null) hot = Math.max(0, Math.min(2, v | 0)); return [hot, +sp.toFixed(2)]; }; window.VOL = (m, s) => { if (m != null) V.m = m; if (s != null) V.s = s; vol(); return V; };
})();
