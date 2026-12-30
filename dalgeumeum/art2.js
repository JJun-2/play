/* 달그믐 마을 그림 2판: 지형 32px 새로 그림, 건물·요괴·도사 2배 다듬기, 타격 효과, 첫 화면 배경
   타격 효과 그림(assets/fx.png)은 agent-sprite-forge codeart2d로 만든 코드 그림이다. */
(function (g) {
  const LC = g.LC, A = LC.Art, C = {}, N = 32;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rc = (x, c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const rng = s => { s = (s * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const memo = (k, w, h, f) => C[k] || (C[k] = (() => { const c = mk(w, h); f(c.getContext('2d')); return c; })());

  // ---- 지형 (칸마다 8가지) ----
  const GR = ['#3b6a46', '#44744b', '#4c7d50', '#578a57', '#6a9c62'];
  function grass(x, r, dark) {
    rc(x, dark ? GR[0] : GR[2], 0, 0, N, N);
    for (let i = 0; i < 46; i++) { const a = r() * N | 0, b = r() * N | 0, w = 2 + r() * 5 | 0; rc(x, dark ? (r() < .5 ? '#386742' : GR[1]) : (r() < .5 ? GR[1] : GR[3]), a, b, w, 1 + (r() < .3)); }
    for (let i = 0; i < 9; i++) { const a = 2 + r() * 27 | 0, b = 4 + r() * 25 | 0; rc(x, GR[dark ? 2 : 4], a, b - 2, 1, 3); rc(x, GR[dark ? 2 : 4], a + 2, b - 1, 1, 2); rc(x, dark ? '#2f5a3b' : GR[0], a, b + 1, 3, 1); }
  }
  function ball(x, cx, cy, R, P, r) { // 명암 있는 둥근 나뭇잎 덩어리
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j) / R + (r() - .5) * .16; if (d > 1) continue;
      const l = (-i * .55 - j * .85) / R + (r() - .5) * .5; rc(x, d > .88 && l < .3 ? P[0] : l > .55 ? P[4] : l > .12 ? P[3] : l > -.35 ? P[2] : P[1], cx + i, cy + j);
    }
  }
  const TREE = [['#12291f', '#1f4430', '#2b5c3c', '#3a7549', '#579158'], ['#142a22', '#23493a', '#316349', '#417d56', '#619a68'], ['#2b2016', '#5a3a1f', '#86562a', '#ab7535', '#cf9a4c']];
  const DR = {
    0: (x, r, v) => { grass(x, r); if (v === 3) [[7, 9], [22, 21]].forEach(([a, b]) => { rc(x, '#f0ead0', a - 1, b); rc(x, '#f0ead0', a + 1, b); rc(x, '#f0ead0', a, b - 1); rc(x, '#f0ead0', a, b + 1); rc(x, '#e8b84a', a, b); }); if (v === 6) { rc(x, '#7d8290', 20, 9, 5, 3); rc(x, '#a5aab6', 20, 8, 4, 1); rc(x, '#3f6a45', 19, 12, 7, 1); } },
    1: (x, r, v) => { grass(x, r, 1); const P = TREE[v === 5 ? 2 : v & 1]; x.fillStyle = 'rgba(8,16,20,.4)'; x.beginPath(); x.ellipse(17, 28, 12, 4, 0, 0, 7); x.fill();
      if (v % 4 === 2) { rc(x, '#2b1d18', 14, 23, 4, 7); rc(x, '#5b3d2a', 15, 23, 2, 6); for (let t = 0; t < 4; t++) { const y = 20 - t * 5, w = 12 - t * 2.4; for (let j = 0; j < 8; j++) { const q = w * (j + 1) / 8 | 0; for (let i = -q; i <= q; i++) rc(x, Math.abs(i) >= q || j === 7 ? P[0] : i < -q * .3 ? P[4 - (r() < .5)] : i > q * .35 ? P[1] : P[2 + (r() < .4)], 16 + i, y - 4 + j); } } }
      else { rc(x, '#2b1d18', 14, 21, 5, 9); rc(x, '#6b4830', 15, 21, 2, 8); ball(x, 10, 15, 7, P, r); ball(x, 22, 15, 7, P, r); ball(x, 16, 10, 9, P, r); } },
    2: (x, r, v) => { rc(x, '#4c5061', 0, 0, N, N); for (let i = 0; i < 40; i++) rc(x, r() < .5 ? '#434657' : '#575b6d', r() * N | 0, r() * N | 0, 2 + r() * 4 | 0, 1);
      const pk = v & 1 ? [[11, 5, 15], [23, 12, 11]] : [[21, 4, 15], [8, 13, 10]]; pk.forEach(([px, py, w]) => { for (let y = py; y < 31; y++) { const h = Math.min(w, (y - py) * .72 + 1), jt = (r() - .5) * 2; for (let i = -h | 0; i <= h + jt; i++) { const sn = y - py < 6 + Math.sin(i * 1.7) * 2.2, left = i < Math.sin(y * .7) * 1.6; rc(x, sn ? (left ? '#eef2fa' : '#b4bfd6') : left ? (r() < .2 ? '#8d92a6' : '#7a7f94') : (r() < .2 ? '#50546a' : '#42465a'), px + i, y); } } }); rc(x, '#383c4e', 0, 30, N, 2); },
    3: (x, r, v, f) => { rc(x, '#2c587f', 0, 0, N, N); for (let i = 0; i < 26; i++) rc(x, r() < .5 ? '#285074' : '#32648d', r() * N | 0, r() * N | 0, 5, 1);
      for (let i = 0; i < 7; i++) { const y = 2 + i * 4.4 | 0, a = ((r() * N + f * (i & 1 ? 2 : 3)) | 0) % N, w = 4 + r() * 5 | 0; for (let k = 0; k < w; k++) rc(x, k < 2 || k > w - 3 ? '#4a84b0' : '#7fb8d6', (a + k) % N, y); } if ((v + f) % 5 === 0) { rc(x, '#e8f8ff', 9 + v * 2, 12); rc(x, '#e8f8ff', 8 + v * 2, 13, 3, 1); rc(x, '#e8f8ff', 9 + v * 2, 14); } },
    4: (x, r) => { rc(x, '#7d5f33', 0, 0, N, N); for (let y = 0; y < N; y += 6) { rc(x, '#5f4627', 0, y + 5, N, 1); for (let a = 0; a < N; a += 3) { const h = 4 + (r() * 2 | 0), o = r() * 2 | 0; rc(x, '#8f8436', a + 1, y + 6 - h, 1, h); rc(x, '#e0b84a', a + (o ? 0 : 1), y + 5 - h, 2, 2); rc(x, '#f6dc83', a + 1, y + 4 - h, 1, 1); } } },
    5: (x, r) => { grass(x, r); x.fillStyle = 'rgba(8,16,20,.35)'; x.fillRect(4, 26, 25, 3); const st = (a, b, w, h) => { rc(x, '#3a3d4a', a, b, w, h); rc(x, '#8b90a0', a + 1, b + 1, w - 2, h - 2); rc(x, '#b9bdca', a + 1, b + 1, w - 3, 1); rc(x, '#666b7c', a + w - 3, b + 2, 2, h - 3); for (let i = 0; i < 3; i++) rc(x, '#5f8a55', a + 1 + r() * (w - 3) | 0, b + h - 3 + (r() * 2 | 0), 2, 1); }; st(4, 14, 9, 13); st(20, 6, 6, 20); st(17, 19, 11, 8); rc(x, '#c8962e', 13, 24, 4, 3); rc(x, '#ffe08a', 13, 23, 3, 1); rc(x, '#fff6c8', 14, 23); },
  };
  A.terrain = (kind, h, frame) => { const v = h % 8, f = kind === 3 ? frame % 8 : 0, k = DR[kind] ? kind : 0; return memo('t' + k + v + '_' + f, N, N, x => DR[k](x, rng(k * 97 + v * 13 + 7), v, f)); };
  // 물가·숲가 경계: 이웃 칸이 다르면 경계를 덧그려 네모난 칸 느낌을 줄인다. side 0위 1오른쪽 2아래 3왼쪽
  A.edge = (kind, side, h) => memo('e' + kind + side + h % 4, N, N, x => { const r = rng(kind * 31 + side * 7 + h % 4 + 3); for (let i = 0; i < N; i++) { const d = 2 + Math.sin(i * .6 + h % 4) * 1.4 + r() * 1.6 | 0; for (let q = 0; q < d + 2; q++) { const c = kind === 3 ? (q < d - 1 ? GR[1 + (r() * 2 | 0)] : q < d ? '#c4ab74' : q === d ? '#8f7a52' : '#8cc4dc') : q < d ? GR[1 + (r() * 2 | 0)] : null; if (!c || kind === 3 && q === d + 1 && r() < .4) continue; const [a, b] = side === 0 ? [i, q] : side === 2 ? [i, 31 - q] : side === 3 ? [q, i] : [31 - q, i]; rc(x, c, a, b); } } });

  // ---- 16px 그림을 32px로: 모서리를 다듬고(EPX) 왼쪽 위 빛, 아래 그늘을 넣음 ----
  function hd(c) {
    const w = c.width, h = c.height, s = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), o = mk(w * 2, h * 2), x = o.getContext('2d'), I = x.createImageData(w * 2, h * 2), d = new Uint32Array(I.data.buffer), B = I.data, P = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : s[j * w + i];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = P(i, j), a = P(i, j - 1), b = P(i + 1, j), l = P(i - 1, j), e = P(i, j + 1), k = (j * 2) * w * 2 + i * 2; d[k] = l === a && l !== e && a !== b ? a : p; d[k + 1] = a === b && a !== l && b !== e ? b : p; d[k + w * 2] = e === l && e !== b && l !== a ? l : p; d[k + w * 2 + 1] = b === e && b !== a && e !== l ? e : p; }
    const S = d.slice(), W = w * 2, H = h * 2, al = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 0 : S[j * W + i] >>> 24, lm = p => (p & 255) * .3 + (p >> 8 & 255) * .59 + (p >> 16 & 255) * .11;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, p = S[k]; if (p >>> 24 < 250) continue; const L = lm(p); let m = 1.07 - .24 * j / H - .1 * (i / W - .5); if (L > 45) { const up = j ? S[k - W] : 0, dn = j < H - 1 ? S[k + W] : 0; if (lm(up) < L - 25 || !al(i, j - 1)) m += .2; else if (lm(dn) < L - 25) m -= .16; m += ((i * 7 + j * 13) % 11 < 2 ? -.05 : 0); } for (let q = 0; q < 3; q++) B[k * 4 + q] = Math.min(255, B[k * 4 + q] * m); }
    x.putImageData(I, 0, 0); return o;
  }
  const b0 = A.building, z0 = A.zombie, h0 = A.hero, once = (k, f) => A.ready || k[0] !== 'b' ? C[k] || (C[k] = hd(f())) : f();
  const hall = () => memo('hall2', 48, 48, x => { // 당산나무: 굵은 줄기, 세 겹 잎, 금줄과 오색 천
    const r = rng(5), P = ['#0f2a24', '#1c4a3a', '#2b6b4c', '#439063', '#7cc084']; x.fillStyle = 'rgba(8,14,20,.45)'; x.beginPath(); x.ellipse(25, 43, 19, 4, 0, 0, 7); x.fill();
    for (let y = 22; y < 44; y++) { const w = 4 + Math.max(0, y - 36) * .8 + Math.max(0, 27 - y) * .5; for (let i = -w | 0; i <= w; i++) rc(x, Math.abs(i) >= (w | 0) ? '#2a1a18' : i < -w * .2 ? (r() < .3 ? '#a87850' : '#8a5c3c') : (i + y) % 4 === 0 ? '#4a2e22' : '#633f2b', 24 + i, y); }
    [[10, 19, 9], [38, 19, 9], [17, 11, 10], [32, 11, 10], [24, 20, 11], [24, 9, 9]].forEach(q => ball(x, q[0], q[1], q[2], P, r));
    rc(x, '#e8dcb8', 18, 32, 13, 1); rc(x, '#b9a77a', 18, 33, 13, 1); ['#e5483c', '#f5c542', '#f4efe2', '#4a8fd0', '#58b878'].forEach((q, i) => { rc(x, q, 18 + i * 3, 33, 2, 5 + (i & 1) * 2); rc(x, 'rgba(0,0,0,.25)', 19 + i * 3, 34, 1, 4 + (i & 1) * 2); });
    [[6, 38, 7, 6], [36, 38, 8, 6], [12, 41, 5, 4], [32, 42, 5, 3]].forEach(([a, b, w, h]) => { rc(x, '#33363f', a, b, w, h); rc(x, '#8b90a0', a + 1, b, w - 2, h - 1); rc(x, '#bcc1cd', a + 1, b, w - 3, 1); }); });
  A.building = key => key === 'hall' ? hall() : once('b' + key, () => b0(key));
  A.zombie = (t, f, w) => w ? z0(t, f, w) : once('z' + t + (f ? 1 : 0), () => z0(t, f, w));
  A.hero = (i, f) => once('h' + i + f, () => h0(i, f));

  // ---- 타격 효과 ----
  const FX = new Image(); FX.src = 'assets/fx.png';
  const ROW = {"boom": [0, 10, 0.5], "hit": [1, 4, 0.22], "frost": [2, 8, 0.42], "zap": [3, 5, 0.3], "heal": [4, 11, 0.6], "up": [5, 10, 0.6], "build": [6, 8, 0.42], "die": [7, 9, 0.44], "bite": [8, 3, 0.22]};
  const L = []; const add = (k, x, y, s, d = 0) => { if (L.length < 90) L.push({ k, x, y, s, t: -d }); };
  A.fxEvent = (e, opt) => {
    const c = opt.hall || { x: 0, y: 0 };
    if (e.k === 'boom') add('boom', e.x, e.y, Math.max(1.5, (e.r || 1.2) * 1.7)); else if (e.k === 'hit') { if (L.length < 40) add('hit', e.x, e.y - .1, .8); }
    else if (e.k === 'zap') (e.pts || []).slice(1).forEach(p => add('zap', p[0], p[1], 1.3)); else if (e.k === 'die') add('die', e.x, e.y, e.type === 'boss' ? 4 : 1.5); else if (e.k === 'bite') add('bite', e.x, e.y, .9);
    else if (e.k === 'destroy') { add('boom', e.x + .5, e.y + .5, 2.2); add('build', e.x + .5, e.y + .4, 2, .12); } else if (e.k === 'build') add('build', e.x + .5, e.y + .35, 1.9); else if (e.k === 'upgrade') add('up', e.x + .5, e.y + .2, 2); else if (e.k === 'loot') add('up', e.x + .5, e.y + .2, 1.6);
    else if (e.k === 'skill') { if (e.name === 'meteor') { add('zap', e.x, e.y, 3.4); add('boom', e.x, e.y, 3, .08); } else if (e.name === 'freeze') { add('frost', c.x, c.y, 6); for (let i = 0; i < 10; i++) add('frost', c.x + Math.cos(i * .63) * (3 + i % 3 * 1.7), c.y + Math.sin(i * .63) * (3 + i % 3 * 1.7), 1.7, .05 + i * .03); } else for (let i = 0; i < 8; i++) add('heal', c.x + Math.cos(i * .8) * (i % 3) * 1.6, c.y + Math.sin(i * .8) * (i % 3) * 1.6, 2, i * .06); }
  };
  A.fxHit = (kind, x, y) => add(kind, x, y, 1.1);
  A.fxDraw = (cx, sx, sy, ts, dt) => { if (!FX.naturalWidth) { L.length = 0; return; } for (let i = L.length - 1; i >= 0; i--) { const o = L[i], R = ROW[o.k]; o.t += dt; if (o.t < 0) continue; const f = o.t / R[2] * R[1] | 0; if (f >= R[1]) { L.splice(i, 1); continue; } const s = o.s * ts; cx.drawImage(FX, f * 64, R[0] * 64, 64, 64, Math.round(sx(o.x) - s / 2), Math.round(sy(o.y) - s * .53), s, s); } };
  A.fxClear = () => { L.length = 0; };

  // ---- 첫 화면: 그믐밤 산마을 ----
  A.scene = function (W, H) {
    const c = mk(W, H), x = c.getContext('2d'), r = rng(77);
    const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], sk = [[10, 14, 34], [16, 24, 50], [26, 38, 70], [44, 54, 88], [78, 74, 104], [120, 98, 110]], hz = H * .66;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = Math.min(.999, j / hz) * 5, q = Math.min(4, t | 0), p = sk[t - q > (BY[(j & 3) * 4 + (i & 3)] + .5) / 16 ? q + 1 : q]; rc(x, `rgb(${p})`, i, j); }
    for (let i = 0; i < 90; i++) { const a = r() * W | 0, b = r() * hz * .7 | 0; rc(x, r() < .2 ? '#fff4d0' : r() < .5 ? '#8f9cc8' : '#5a6898', a, b); }
    const mx = (W > H ? W * .8 : W * .5) | 0, my = (W > H ? H * .17 : H * .06) | 0, R = Math.max(9, H * .06 | 0); for (let q = 3; q > 0; q--) { x.fillStyle = `rgba(240,214,150,${.05 + .03 * (3 - q)})`; x.beginPath(); x.arc(mx, my, R + q * R * .55, 0, 7); x.fill(); }
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R) { const cr = (i + 3) ** 2 + (j - 2) ** 2 < R * 1.1 || (i - 5) ** 2 + (j + 4) ** 2 < R * .5; rc(x, cr ? '#dcc793' : i + j > R * .75 ? '#e2cd9a' : '#fbf0cc', mx + i, my + j); }
    const ridge = (y0, amp, f, ph, col, top) => { for (let i = 0; i < W; i++) { const y = y0 - Math.abs(Math.sin(i * f + ph)) * amp - Math.sin(i * f * 2.7 + ph * 2) * amp * .28 - (r() * 1.6) | 0; rc(x, col, i, y, 1, H - y); rc(x, top, i, y, 1, 1 + (i % 3 === 0)); } };
    ridge(H * .66, H * .2, .017, 1.2, '#2f3558', '#505684'); ridge(H * .72, H * .14, .026, 2.6, '#222947', '#39426a'); x.fillStyle = 'rgba(150,150,190,.16)'; x.fillRect(0, H * .66, W, 5); x.fillRect(0, H * .69, W, 3); ridge(H * .8, H * .07, .035, .4, '#172136', '#273653');
    const pine = (px, py, s) => { rc(x, '#0c1220', px, py - 3, 1 + (s > 14), 4); for (let t = 0; t < s; t++) { const w = (t % 5) * .55 + t * .24 | 0; rc(x, '#0e1826', px - w, py - 3 - s + t, w * 2 + 1, 1); if (t % 5 === 4) rc(x, '#22344a', px - w, py - 4 - s + t, 2, 1); } };
    for (let i = 0; i < 46; i++) { const px = r() * W | 0; pine(px, H * .82 + r() * 6 | 0, 9 + r() * 11 | 0); }
    for (let i = 0; i < W; i++) { const y = H * .84 + Math.sin(i * .03) * 3 | 0; rc(x, '#141d2a', i, y, 1, H - y); if (r() < .5) rc(x, '#24344a', i, y); }
    const LT = []; const house = (hx, hy, w, tile) => { const h = w * .34 | 0, c1 = tile ? '#2c3448' : '#6a5230', c2 = tile ? '#4b5a78' : '#a07c42', c3 = tile ? '#1a2030' : '#3f301e'; rc(x, '#1a1420', hx, hy - h, w, h); rc(x, '#5d5148', hx + 1, hy - h + 1, w - 2, h - 2); for (let k = 0; k < 3; k++) { const a = hx + 3 + k * (w - 8) / 2.6 | 0, on = k !== 1 || tile; rc(x, '#2a1c18', a - 1, hy - h + 2, 7, h - 3); rc(x, on ? '#ffc868' : '#3a3038', a, hy - h + 3, 5, h - 5); if (on) { rc(x, '#a8662e', a + 2, hy - h + 3, 1, h - 5); rc(x, '#a8662e', a, hy - h + 3 + (h - 5 >> 1), 5, 1); LT.push([a + 2, hy - h / 2, w * .55]); } }
      const rh = w * .3 | 0; for (let t = 0; t < rh; t++) { const q = t / rh, e = (tile ? 5 * q * q + q * 2 : 4 * Math.sqrt(q)) | 0, i0 = hx + (rh - t) * .55 - e | 0, i1 = hx + w - (rh - t) * .55 + e | 0; rc(x, c1, i0, hy - h - rh + t, i1 - i0, 1); for (let i = i0; i < i1; i += tile ? 3 : 2) if (tile || r() < .5) rc(x, t < 2 ? c2 : r() < .5 ? c2 : c1, i, hy - h - rh + t); } rc(x, c2, hx + rh * .5 | 0, hy - h - rh - 1, w - rh | 0, 1); rc(x, c3, hx - 5, hy - h, w + 10, 1); if (tile) { rc(x, c2, hx - 7, hy - h - 2, 3, 1); rc(x, c2, hx + w + 4, hy - h - 2, 3, 1); } };
    const S = H / 200, U = W / 320; house(W * .1 | 0, H * .885 | 0, 34 * S | 0, 0); house(W * .77 | 0, H * .88 | 0, 44 * S | 0, 1); house(W * .24 | 0, H * .92 | 0, 26 * S | 0, 0); house(W * .66 | 0, H * .925 | 0, 26 * S | 0, 0);
    const tx = W * .94 | 0, ty = H * .93 | 0; rc(x, '#2a1c1a', tx - 3, ty - 28 * S | 0, 7, 28 * S); rc(x, '#6b4830', tx - 2, ty - 28 * S | 0, 3, 28 * S); [[-9, -34, 9], [8, -35, 9], [0, -44, 11]].forEach(q => ball(x, tx + q[0] * S | 0, ty + q[1] * S | 0, q[2] * S | 0, ['#0c1a1e', '#13282c', '#1b3a38', '#285048', '#3c6c58'], r)); ['#e5483c', '#f5c542', '#4a78c2', '#f4efe2'].forEach((q, i) => rc(x, q, tx - 3 + i * 2, ty - 15 * S | 0, 1, 4 + (i & 1) * 2)); rc(x, '#f4efe2', tx - 4, ty - 16 * S | 0, 9, 1);
    for (let i = 0; i < W; i++) { rc(x, '#0c1119', i, H * .95 + Math.sin(i * .05) * 2 | 0, 1, H); if (i % 3 === 0) rc(x, '#1c2a34', i, H * .95 + Math.sin(i * .05) * 2 - (r() * 3) | 0, 1, 3); }
    for (let i = 0; i < 6; i++) { const lx = W * (.04 + i * .185) | 0, ly = H * .955 | 0; rc(x, '#3a2a26', lx, ly - 13, 1, 14); rc(x, '#5a2320', lx - 1, ly - 15, 4, 6); rc(x, '#ff9a4a', lx, ly - 14, 2, 4); LT.push([lx + 1, ly - 12, 13]); }
    x.globalCompositeOperation = 'lighter'; LT.forEach(([a, b, R]) => { const q = x.createRadialGradient(a, b, 0, a, b, R); q.addColorStop(0, 'rgba(255,160,70,.3)'); q.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = q; x.fillRect(a - R, b - R, R * 2, R * 2); }); return c;
  };
  const st = document.createElement('style'); document.head.append(st);
  const bg = () => { const k = Math.max(3, Math.round(innerHeight / 230)), u = A.scene(Math.ceil(innerWidth / k), Math.ceil(innerHeight / k)).toDataURL(); st.textContent = `#title,#lobby{background:linear-gradient(rgba(10,14,24,0) 30%,rgba(10,14,24,.35)),url(${u}) center/cover no-repeat #10151c!important;image-rendering:pixelated}#title .fly,#lobby .fly{position:absolute;width:3px;height:3px;background:#d8ff9a;box-shadow:0 0 8px 2px #b8f06a88;pointer-events:none;animation:fly 7s ease-in-out infinite alternate}@keyframes fly{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}60%{opacity:.25}100%{opacity:.9;transform:translate(46px,-38px)}}@media (prefers-reduced-motion:reduce){.fly{animation:none!important}}`; };
  let tm = 0, lw = 0; const go = () => { if (Math.abs(innerWidth - lw) < 2) return; lw = innerWidth; bg(); };
  go(); addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(go, 250); });
  for (const id of ['title', 'lobby']) { const e = document.getElementById(id); if (e) for (let i = 0; i < 14; i++) { const f = document.createElement('i'); f.className = 'fly'; f.style.cssText = `left:${4 + (i * 37) % 92}%;top:${66 + (i * 13) % 30}%;animation-delay:${-i * .9}s;animation-duration:${5 + i % 5}s`; e.prepend(f); } }
})(window);
