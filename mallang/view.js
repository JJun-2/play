/* 말랑숲 대소동 - 퍼즐 판 그리기 (Phaser 4.3)
   규칙은 core.js가 즉시 계산하고, 여기서는 일어난 일(ev)을 움직임으로 보여 준다. 움직임이 끝나면 sync()로 규칙과 다시 맞춘다 */
(() => {
  'use strict';
  const S = 160, COL = [0xe8583a, 0x4f95d8, 0xf5b22e, 0x8a5cc0, 0x77b843, 0xf08aa4], CSSC = ['#e8583a', '#4f95d8', '#f5b22e', '#8a5cc0', '#77b843', '#f08aa4'];
  const F = 'a'; // 그림 한 장(아틀라스)에 모두 담아 빠르게 그린다
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  // 조각 그림을 실행할 때 한 장으로 합친다
  const SEATX = [193, 323, 453], SEAT = s => (SEATX[s] - 260) / 520 * 3.7, SEATY = -.12, RIDER = .74; // 열차 그림 속 자리 (칸 크기 단위)
  let th = '';
  function atlas(sc) { // 꾸미기를 바꾸면 같은 자리에 다시 그린다
    const old = sc.textures.exists(F) && sc.textures.get(F), cv = old ? old.getSourceImage() : document.createElement('canvas'); if (!old) cv.width = cv.height = 2048; const g = cv.getContext('2d'), img = sc.textures.get('tiles').getSourceImage(), tex = old || sc.textures.addCanvas(F, cv), TH = MD.TILE[th] || MD.TILE['']; let n = 0; g.clearRect(0, 0, 2048, 2048);
    const cell = (name, draw) => { const x = (n % 12) * 168 + 4, y = (n / 12 | 0) * 168 + 4; n++; g.save(); g.translate(x, y); draw(g); g.restore(); old || tex.add(name, 0, x, y, S, S); };
    const src = (i, x, y, s) => g.drawImage(img, (i % 8) * 256, (i / 8 | 0) * 256, 256, 256, x, y, s, s);
    for (let i = 0; i < 6; i++) cell('f' + i, () => src(i, 4, 4, S - 8));
    for (let i = 0; i < 16; i++) cell('p' + i, () => { // 사천성 타일
      g.fillStyle = TH[2]; rr(g, 8, 14, S - 16, S - 18, 26); g.fill(); g.fillStyle = TH[3]; rr(g, 8, 120, S - 16, 34, 22); g.fill(); MD.face(g, th); g.strokeStyle = th === 'night' ? '#9a92e0' : '#fff'; g.lineWidth = 4; rr(g, 12, 8, S - 24, S - 26, 22); g.stroke(); src(8 + i, 21, 14, 118); });
    ['ice', 'cloud', 'mix', 'prank', 'look', 'shield', 'clean', 'hammer'].forEach((k, i) => cell('i_' + k, () => src(24 + i, 4, 4, S - 8)));
    cell('cell', () => { g.fillStyle = `rgba(${TH[4]},${th ? .42 : .3})`; rr(g, 4, 4, S - 8, S - 8, 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 4; g.stroke(); });
    cell('spot', () => { g.fillStyle = 'rgba(40,28,60,.38)'; rr(g, 6, 6, S - 12, S - 12, 40); g.fill(); g.strokeStyle = 'rgba(255,240,200,.65)'; g.lineWidth = 6; g.setLineDash([18, 12]); g.stroke(); });
    const dust = a => { const q = g.createLinearGradient(0, 0, S, S); q.addColorStop(0, a > 1 ? '#ffc93d' : '#ffe58a'); q.addColorStop(1, a > 1 ? '#ff9d2e' : '#ffc95c'); g.fillStyle = q; rr(g, 4, 4, S - 8, S - 8, 30); g.fill(); g.strokeStyle = a > 1 ? '#fff3b8' : 'rgba(255,255,255,.75)'; g.lineWidth = a > 1 ? 10 : 5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)';[[28, 28, 11], [132, 36, 8], [30, 130, 8], [130, 128, 11]].forEach(([x, y, r]) => star(g, x, y, r)); };
    cell('d1', () => dust(1)); cell('d2', () => dust(2));
    const arrow = v => { g.translate(S / 2, S / 2); if (v) g.rotate(Math.PI / 2); g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[24, 'rgba(60,30,70,.85)'], [13, '#fff']]) { g.lineWidth = w; g.strokeStyle = c;[-1, 1].forEach(d => { g.beginPath(); g.moveTo(d * 48, -16); g.lineTo(d * 64, 0); g.lineTo(d * 48, 16); g.stroke(); }); } };
    cell('sh', () => arrow(0)); cell('sv', () => arrow(1));
    cell('sb', () => { g.lineWidth = 12; g.strokeStyle = 'rgba(60,30,70,.8)'; g.beginPath(); g.arc(80, 80, 68, 0, 7); g.stroke(); g.setLineDash([22, 16]); g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = '#ffe36b'; g.stroke(); });
    cell('sc', () => { const q = g.createConicGradient(0, 80, 80); CSSC.concat(CSSC[0]).forEach((c, i) => q.addColorStop(i / 6, c)); g.fillStyle = q; g.beginPath(); g.arc(80, 80, 60, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#4a2a4e'; g.stroke(); g.fillStyle = '#fff'; star(g, 80, 80, 38); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(58, 46, 18, 10, -.6, 0, 7); g.fill(); });
    cell('ice', () => { const q = g.createLinearGradient(0, 0, S, S); q.addColorStop(0, 'rgba(225,248,255,.86)'); q.addColorStop(.5, 'rgba(130,205,245,.6)'); q.addColorStop(1, 'rgba(180,232,255,.85)'); g.fillStyle = q; rr(g, 3, 3, S - 6, S - 6, 24); g.fill(); g.lineWidth = 7; g.strokeStyle = '#eafaff'; g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(30, 60); g.lineTo(66, 26); g.moveTo(34, 96); g.lineTo(98, 30); g.stroke(); });
    cell('lock', () => { g.fillStyle = 'rgba(40,20,60,.75)'; rr(g, 6, 6, S - 12, S - 12, 40); g.fill(); g.strokeStyle = '#ff7b7b'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, 50); g.lineTo(110, 110); g.moveTo(110, 50); g.lineTo(50, 110); g.stroke(); });
    cell('ring', () => { g.lineWidth = 11; g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; rr(g, 11, 11, S - 22, S - 22, 32); g.stroke(); });
    cell('puff', () => { const q = g.createRadialGradient(80, 80, 0, 80, 80, 78); q.addColorStop(0, 'rgba(104,100,140,1)'); q.addColorStop(.5, 'rgba(92,88,130,.97)'); q.addColorStop(1, 'rgba(80,76,120,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); });
    cell('star', () => { g.fillStyle = '#fff'; star(g, 80, 80, 74); });
    cell('heart', () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(80, 142); g.bezierCurveTo(-20, 74, 24, 8, 80, 48); g.bezierCurveTo(136, 8, 180, 74, 80, 142); g.fill(); });
    cell('petal', () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(80, 12); g.bezierCurveTo(152, 46, 130, 128, 92, 150); g.lineTo(80, 136); g.lineTo(68, 150); g.bezierCurveTo(30, 128, 8, 46, 80, 12); g.fill(); });
    cell('snow', () => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.translate(80, 80); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -66); g.moveTo(-20, -56); g.lineTo(0, -38); g.lineTo(20, -56); g.stroke(); g.restore(); } });
    cell('note', () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(56, 124, 32, 24, -.35, 0, 7); g.fill(); g.fillRect(76, 18, 13, 108); g.beginPath(); g.moveTo(76, 14); g.quadraticCurveTo(100, 44, 132, 48); g.quadraticCurveTo(140, 82, 122, 98); g.quadraticCurveTo(118, 66, 86, 62); g.fill(); });
    cell('bubble', () => { const q = g.createRadialGradient(80, 80, 30, 80, 80, 70); q.addColorStop(0, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,.55)'); g.fillStyle = q; g.beginPath(); g.arc(80, 80, 66, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(54, 50, 17, 10, -.7, 0, 7); g.fill(); });
    cell('leaf', () => { g.fillStyle = g.strokeStyle = '#fff'; g.beginPath(); [[80, 6], [94, 40], [116, 28], [112, 62], [152, 58], [128, 84], [140, 104], [100, 106], [88, 122], [72, 122], [60, 106], [20, 104], [32, 84], [8, 58], [48, 62], [44, 28], [66, 40]].forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6; g.stroke(); g.fill(); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 118); g.lineTo(84, 152); g.stroke(); });
    cell('paw', () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(80, 108, 42, 34, 0, 0, 7); g.fill(); [[28, 70, -.4], [60, 38, -.12], [100, 38, .12], [132, 70, .4]].forEach(([x, y, t]) => { g.beginPath(); g.ellipse(x, y, 17, 24, t, 0, 7); g.fill(); }); });
    cell('candy', () => { g.fillStyle = '#fff'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(80 + s * 34, 80); g.lineTo(80 + s * 74, 46); g.lineTo(80 + s * 64, 80); g.lineTo(80 + s * 74, 114); g.closePath(); g.fill(); }); g.beginPath(); g.arc(80, 80, 42, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(80, 80, 22, .4, 4.6); g.stroke(); });
    cell('clover', () => { g.fillStyle = g.strokeStyle = '#fff'; for (let k = 0; k < 4; k++) { g.save(); g.translate(80, 72); g.rotate(k * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-52, -22, -34, -72, 0, -50); g.bezierCurveTo(34, -72, 52, -22, 0, 0); g.fill(); g.restore(); } g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 76); g.quadraticCurveTo(82, 122, 104, 148); g.stroke(); });
    cell('bolt', () => { g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = 8; g.beginPath(); [[94, 10], [34, 90], [74, 90], [60, 150], [126, 64], [84, 64]].forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.stroke(); g.fill(); });
    cell('gem', () => { g.lineJoin = 'round'; const f = (c, L) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); }; f('#fff', [[40, 24], [120, 24], [152, 64], [80, 146], [8, 64]]); f('rgba(0,0,0,.14)', [[8, 64], [52, 64], [80, 146]]); f('rgba(0,0,0,.26)', [[108, 64], [152, 64], [80, 146]]); f('rgba(0,0,0,.1)', [[120, 24], [152, 64], [108, 64]]); });
    cell('confetti', () => { g.fillStyle = '#fff'; g.translate(80, 80); g.rotate(.3); rr(g, -26, -56, 52, 112, 12); g.fill(); });
    cell('dot', () => { const q = g.createRadialGradient(80, 80, 0, 80, 80, 78); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); });
    cell('sha', () => { g.fillStyle = 'rgba(30,15,40,.28)'; g.beginPath(); g.ellipse(80, 138, 52, 14, 0, 0, 7); g.fill(); });
    // 열차: 왼쪽을 보는 증기 기관차(운전사는 그 색 친구)와 객차 세 칸. 자리는 SEATX, 바퀴 바닥은 y=180
    CSSC.forEach((c, i) => {
      const w = 520, h = 190, x = (i % 3) * 540 + 6, y = 1040 + (i / 3 | 0) * 210, ink = '#4a2f3a', gold = '#ffd36b'; g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
      const box = (a, b, p, q, z, f, l) => { rr(g, a, b, p, q, z); g.fillStyle = f; g.fill(); if (l) { g.lineWidth = l; g.strokeStyle = ink; g.stroke(); } };
      const wheel = (a, z, spokes) => { const b = 180 - z; g.beginPath(); g.arc(a, b, z, 0, 7); g.fillStyle = ink; g.fill(); g.beginPath(); g.arc(a, b, z - 5, 0, 7); g.fillStyle = '#f3e3c0'; g.fill(); g.strokeStyle = ink; g.lineWidth = 3.5; if (spokes) for (let k = 0; k < 4; k++) { const t = k * Math.PI / 4; g.beginPath(); g.moveTo(a - Math.cos(t) * (z - 5), b - Math.sin(t) * (z - 5)); g.lineTo(a + Math.cos(t) * (z - 5), b + Math.sin(t) * (z - 5)); g.stroke(); } g.beginPath(); g.arc(a, b, z * .3, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); };
      box(118, 144, 392, 11, 5, ink); // 객차를 잇는 고리
      SEATX.forEach(a => { box(a - 57, 28, 114, 116, 16, c, 7); g.fillStyle = 'rgba(40,15,40,.2)'; g.fillRect(a - 53, 122, 106, 18); g.fillStyle = gold; g.fillRect(a - 53, 118, 106, 6); box(a - 62, 14, 124, 21, 10, '#fff0cf', 6); wheel(a - 31, 18); wheel(a + 31, 18); g.beginPath(); g.arc(a, 78, 45, 0, 7); g.fillStyle = 'rgba(38,22,54,.72)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff4d6'; g.stroke(); });
      g.beginPath(); g.moveTo(3, 172); g.lineTo(26, 136); g.lineTo(46, 136); g.lineTo(46, 172); g.closePath(); g.fillStyle = gold; g.fill(); g.lineWidth = 6; g.strokeStyle = ink; g.stroke(); [18, 32].forEach(a => { g.beginPath(); g.moveTo(a, 168); g.lineTo(a + 9, 142); g.stroke(); }); // 앞 배장기
      g.beginPath(); g.moveTo(24, 14); g.lineTo(62, 14); g.lineTo(54, 60); g.lineTo(32, 60); g.closePath(); g.fillStyle = '#6b4a58'; g.fill(); g.lineWidth = 6; g.stroke(); box(20, 6, 46, 14, 6, gold, 6); // 굴뚝
      box(12, 54, 78, 80, 26, c, 7); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, 24, 63, 50, 11, 6); g.fill(); g.fillStyle = 'rgba(40,15,40,.2)'; g.fillRect(18, 112, 64, 17); g.fillStyle = gold; g.fillRect(37, 58, 7, 72); // 보일러
      g.beginPath(); g.arc(15, 88, 13, 0, 7); g.fillStyle = '#fff6b0'; g.fill(); g.lineWidth = 6; g.strokeStyle = ink; g.stroke(); // 등불
      box(66, 28, 62, 110, 10, c, 7); g.fillStyle = 'rgba(40,15,40,.2)'; g.fillRect(70, 112, 54, 22); box(58, 14, 76, 20, 9, '#fff0cf', 6); box(73, 42, 48, 56, 12, '#fff8e2', 5); src(i, 71, 45, 52); // 운전실과 운전사
      box(24, 130, 104, 14, 6, ink); wheel(64, 24, 1); wheel(106, 24, 1); g.restore(); old || tex.add('t' + i, 0, x, y, w, h); });
    tex.refresh();
  }
  function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }

  class View {
    constructor(sc, o) { this.sc = sc; this.o = o || {}; this.root = sc.add.container(0, 0); this.L = ['bg', 'dust', 'pc', 'top', 'fx'].reduce((m, k) => (this.root.add(m[k] = sc.add.container(0, 0)), m), {}); this.m = new Map(); this.q = []; this.busy = 0; this.sel = -1; this.cur = -1; this.b = null; this.line = sc.add.graphics(); this.L.fx.add(this.line); this.tr = []; this.gen = 0; }
    img(k, l) { const i = this.sc.add.image(0, 0, F, k); this.L[l].add(i); return i; }
    clear() { this.gen++; for (const k in this.L) { this.sc.tweens.killTweensOf(this.L[k].list); if (k !== 'fx') this.L[k].removeAll(true); } this.L.fx.list.slice().forEach(q => q !== this.line && q.destroy()); this.line.clear(); this.m.clear(); this.q = []; this.busy = 0; this.sel = this.cur = -1; this.tr = []; this.iceI = []; this.puffs = []; this.locks = []; this.ringI = []; this.mini = this.cf = this.gs = null; }
    rect(x, y, w, h) { this.R = [x, y, w, h]; if (this.b || this.mk) { const [W, H, k] = this.b ? [this.b.w, this.b.h, this.b.kind] : this.mk; const head = k === 'train' ? 2.75 : 0, pad = k === 'pair' ? .45 : .3; this.u = Math.min(w / (W + pad), h / (H + head + pad), this.o.max || 1e9); this.k = this.u / S; this.ox = x + (w - W * this.u) / 2; this.oy = y + (h - (H + head) * this.u) / 2 + head * this.u; this.W = W; this.H = H; } }
    xy(i) { return [this.ox + (i % this.W + .5) * this.u, this.oy + ((i / this.W | 0) + .5) * this.u]; }
    cellAt(px, py, any) { const x = Math.floor((px - this.ox) / this.u), y = Math.floor((py - this.oy) / this.u); return x >= 0 && y >= 0 && x < this.W && y < this.H ? y * this.W + x : -1; }
    inside(px, py) { const [x, y, w, h] = this.R || [0, 0, 0, 0]; return this.b && px >= x && py >= y && px <= x + w && py <= y + h; }

    // ── 직접 하는 판 ──
    bind(b) {
      this.clear(); this.mk = null; this.b = b; this.rect(...this.R); const plate = this.sc.add.graphics(); this.L.bg.add(plate); this.plate(plate); if (b.kind === 'train') this.rails(plate);
      b.g.forEach((_, i) => { if (b.hole[i]) return; const c = this.img('cell', 'bg'), [x, y] = this.xy(i); c.setPosition(x, y).setScale(this.k * .98); if (b.kind === 'pair') c.setAlpha(.35); });
      if (b.kind === 'pang') { this.dv = b.dust.slice(); this.dI = b.g.map((_, i) => { if (b.hole[i]) return null; const d = this.img('d1', 'dust'), [x, y] = this.xy(i); return d.setPosition(x, y).setScale(this.k * .98); }); this.dusts(); }
      if (b.kind === 'train') { this.slot = []; for (let i = 0; i < b.o.cap; i++) { const s = this.img('spot', 'bg'); const [x, y] = this.wxy(i); s.setPosition(x, y).setScale(this.k * .95); const l = this.img('lock', 'top').setPosition(x, y).setScale(this.k * .95).setVisible(false); this.locks.push(l); } this.trains(1); }
      b.live().forEach((i, q) => { const s = this.piece(b.g[i], i); const sc = s.scale; s.setScale(0); this.sc.tweens.add({ targets: s, scale: sc, delay: 60 + ((i / b.w | 0) + i % b.w) * 28, duration: 260, ease: 'Back.easeOut' }); }); if (b.kind === 'train') this.shade();
    }
    plate(g) { const u = this.u, p = u * .16, y0 = this.oy - (this.b && this.b.kind === 'train' ? 2.68 * u : 0); g.fillStyle(0x2a1b3d, .5).fillRoundedRect(this.ox - p, y0 - p, this.W * u + p * 2, this.oy + this.H * u - y0 + p * 2, u * .3); g.lineStyle(Math.max(2, u * .05), 0xffe9b8, .75).strokeRoundedRect(this.ox - p, y0 - p, this.W * u + p * 2, this.oy + this.H * u - y0 + p * 2, u * .3); }
    piece(p, i) { const s = this.sc.add.container(0, 0), kd = this.b.kind; if (kd === 'train') s.add(this.sc.add.image(0, 0, F, 'sha')); const a = this.sc.add.image(0, 0, F, p.s === 'c' ? 'sc' : (kd === 'pair' ? 'p' : 'f') + p.k); s.add(a); s.face = a; if (p.s && p.s !== 'c') { const o = this.sc.add.image(0, 0, F, 's' + p.s); s.add(o); s.ov = o; } const [x, y] = this.xy(i); s.setPosition(x, y).setScale(this.k * (kd === 'pair' ? 1.0 : .92)); s.base = s.scale; s.pid = p.id; s.kd = p.k; this.L.pc.add(s); this.m.set(p.id, s); return s; }
    rails(g) { // 열차가 다니는 선로
      const u = this.u, y = this.oy - u * 1.31, x = this.ox - u * .1, w = this.W * u + u * .2; g.fillStyle(0x7a5236, 1); for (let a = x + u * .08; a < x + w - u * .1; a += u * .34) g.fillRoundedRect(a, y, u * .15, u * .16, u * .03); g.fillStyle(0xe9dcc4, 1).fillRect(x, y, w, Math.max(2, u * .055));
    }
    dusts() { this.dI.forEach((d, i) => d && d.setVisible(this.dv[i] > 0).setFrame(this.dv[i] > 1 ? 'd2' : 'd1')); }
    relayout() { if (!this.b) { if (this.mini) { const s = this.mini.last; this.clear(); this.small(this.mk, s, 1); } return; } const b = this.b, f = this.sel; this.bind(b); this.sel = f; this.L.pc.list.forEach(s => { this.sc.tweens.killTweensOf(s); s.setScale(s.base); }); this.sync(); }

    // 규칙과 화면이 어긋났으면 바로잡는다
    sync() {
      const b = this.b; if (!b) return; const seen = new Set(); b.g.forEach((p, i) => { if (!p) return; seen.add(p.id); let s = this.m.get(p.id); if (s && s.ty !== (p.s || '') && s.ty != null) { s.destroy(); s = null; } if (!s) s = this.piece(p, i); if (s.kd !== p.k && p.s !== 'c') { s.kd = p.k; s.face.setFrame((b.kind === 'pair' ? 'p' : 'f') + p.k); } if (!s.way || !s.way.length) { const [x, y] = this.xy(i); s.setPosition(x, y); } if (!this.sc.tweens.isTweening(s)) s.setScale(s.base).setAlpha(1).setAngle(0); });
      if (b.kind === 'train') { b.wait.forEach((p, j) => { seen.add(p.id); if (!this.m.get(p.id)) this.piece(p, 0); this.go(this.m.get(p.id), { w: j }, 1); }); b.seat.forEach((p, j) => { seen.add(p.id); if (!this.m.get(p.id)) { this.piece(p, 0); this.go(this.m.get(p.id), { t: this.tr[0], s: j }, 1); this.tr[0].rid.push(this.m.get(p.id)); } }); this.shade(); }
      for (const [id, s] of [...this.m]) if (!seen.has(id) && !s.ride) { s.destroy(); this.m.delete(id); } if (b.kind === 'pang') { this.dv = b.dust.slice(); this.dusts(); }
    }

    // ── 일어난 일 보여 주기 ──
    play(ev) { if (!this.b || !ev || !ev.length) return; if (this.b.kind === 'pang') { this.q.push(...ev); this.pump(); } else ev.forEach(e => this.one(e)); }
    async pump() { if (this.busy) return; this.busy = 1; const g = this.gen; try { while (this.q.length && g === this.gen) { const e = this.q.shift(); await this.pang(e, g); } } finally { if (g === this.gen) { this.busy = 0; this.sync(); this.o.idle && this.o.idle(); } } }
    wait(ms) { return new Promise(ok => setTimeout(ok, ms)); }
    tw(t, c) { if (t && t.active) this.sc.tweens.add(Object.assign({ targets: t }, c)); }
    async pang(e, gen) {
      const T = (ms) => this.wait(ms);
      if (e.t === 'swap' || (e.t === 'bad' && e.b != null)) { const at = i => this.L.pc.list.find(s => { const [x, y] = this.xy(i); return Math.abs(s.x - x) < 3 && Math.abs(s.y - y) < 3; }), A = at(e.a), B = at(e.b), a = this.xy(e.a), b = this.xy(e.b), back = e.t === 'bad'; if (back) snd(e.ice ? 'ice' : 'no'); else snd('swap'); if (e.ice) { this.jig(A); this.jig(B); return T(200); } this.tw(A, { x: b[0], y: b[1], duration: 130, yoyo: back, ease: 'Sine.easeInOut' }); this.tw(B, { x: a[0], y: a[1], duration: 130, yoyo: back, ease: 'Sine.easeInOut' }); return T(back ? 270 : 135); }
      if (e.t === 'pop') {
        e.boom.forEach(b => this.boom(b)); const born = new Set(e.born.map(b => b.i));
        e.gone.forEach(p => { const s = this.m.get(p.id); if (!s) return; this.m.delete(p.id); const [x, y] = this.xy(p.i); if (e.gone.length < 40) this.sc.burst(x, y, COL[p.k] || 0xffffff, 5, this.u); this.tw(s, { scale: born.has(p.i) ? s.base * 1.3 : 0, alpha: born.has(p.i) ? 0 : 1, angle: 25, duration: 170, ease: 'Back.easeIn', onComplete: () => s.destroy() }); });
        e.wiped.forEach(i => { this.dv[i] = Math.max(0, this.dv[i] - 1); const [x, y] = this.xy(i); this.sc.twinkle(x, y, this.u); }); this.dusts();
        e.born.forEach(b => { const s = this.piece(b.p, b.i), z = s.base; s.setScale(0); this.tw(s, { scale: z, duration: 240, ease: 'Back.easeOut' }); }); snd(e.boom.length ? 'boom' : 'pop', e.round + Math.min(6, e.combo - 1)); if (e.boom.length) this.sc.shake(.004); const c = e.gone[e.gone.length >> 1]; if (e.round > 1 || e.combo > 2) this.sc.say(...this.xy(c.i), '×' + Math.max(e.round, e.combo), this.u); this.o.item && e.item && this.o.item();
        await T(150); if (gen !== this.gen) return; let mx = 0;
        e.fall.forEach(f => { let s = this.m.get(f.id); const [x, y] = this.xy(f.to); if (!s) { s = this.piece({ id: f.id, k: f.k, s: '' }, f.to); s.setPosition(x, this.oy + (f.from + .5) * this.u - this.u * .3); s.setAlpha(0); this.tw(s, { alpha: 1, duration: 80 }); } const d = Math.abs(y - s.y) / this.u, ms = 110 + 48 * d; mx = Math.max(mx, ms); this.tw(s, { y, duration: ms, ease: 'Quad.easeIn', onComplete: () => this.tw(s, { scaleY: s.base * .86, scaleX: s.base * 1.08, duration: 55, yoyo: true }) }); });
        return T(mx + 50);
      }
      this.one(e); if (e.t === 'mix' || e.t === 'dust') return T(380);
    }
    one(e) {
      const b = this.b;
      if (e.t === 'bad') { snd(e.ice ? 'ice' : 'no'); [e.a, e.b].forEach(i => i != null && b.g[i] && this.jig(this.m.get(b.g[i].id))); if (e.full) this.sc.say(...this.wxy(2), '대기 자리가 가득!', this.u * .7); if (e.far && b.kind === 'pair') this.sc.say(...this.xy(e.b), '길이 막혔어요', this.u * .7); }
      else if (e.t === 'link') { [e.a, e.b].forEach(i => { const [x, y] = this.xy(i), s = this.L.pc.list.find(q => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 3 && q.kd === e.k && this.m.has(q.pid)); if (s) { this.m.delete(s.pid); s.gone = 1; this.tw(s, { scale: s.base * 1.18, duration: 120, onComplete: () => { this.sc.burst(x, y, 0xffd86b, 9, this.u); this.tw(s, { scale: 0, angle: 40, duration: 170, ease: 'Back.easeIn', onComplete: () => s.destroy() }); } }); } }); if (e.path) this.trace(e.path); snd('link', e.combo); if (e.combo > 1) this.sc.say(...this.xy(e.b), '×' + e.combo, this.u); if (e.item) this.o.item && this.o.item(); }
      else if (e.t === 'add') { e.at.forEach(a => { const s = this.piece(a, a.i); s.setScale(s.base * 2.4).setAlpha(0); const y = s.y; s.y -= this.u * 1.2; this.tw(s, { scale: s.base, alpha: 1, y, duration: 340, ease: 'Bounce.easeOut' }); }); if (b.kind === 'train') { this.trains(); this.shade(); } }
      else if (e.t === 'mix') { snd('mix'); e.at.forEach((a, n) => { const s = this.m.get(a.id), [x, y] = this.xy(a.i); if (!s) return; if (a.k != null && s.kd !== a.k) { s.kd = a.k; this.tw(s, { scaleX: 0, duration: 130, yoyo: true, onYoyo: () => s.face.setFrame('f' + a.k) }); } else this.tw(s, { x, y, angle: { from: 200, to: 0 }, duration: 340, ease: 'Cubic.easeInOut' }); }); }
      else if (e.t === 'dust') { e.at.forEach(i => { this.dv[i]++; this.sc.burst(...this.xy(i), 0xffc93d, 6, this.u); }); this.dusts(); }
      else if (e.t === 'walk') { const s = this.m.get(e.id); if (!s) return; this.still(s); this.L.pc.bringToTop(s); s.way = []; s.fly = e.fly; e.path.slice(1).forEach(i => s.way.push({ i })); snd('step'); }
      else if (e.t === 'fall') e.at.forEach(a => {
        const s = this.m.get(a.id); if (!s || s.ride) return; if (s.way && s.way.length) { s.way = [{ i: a.i }]; return; } const [x, y] = this.xy(a.i); this.still(s); s.x = x;
        this.tw(s, { y, delay: 60, duration: 110 + 48 * Math.abs(y - s.y) / this.u, ease: 'Quad.easeIn', onComplete: () => this.tw(s, { scaleY: s.base * .86, scaleX: s.base * 1.08, duration: 55, yoyo: true, onComplete: () => s.setScale(s.base) }) });
      });
      else if (e.t === 'ride') { const s = this.m.get(e.id), t = this.tr[0]; if (s && t) { s.ride = 1; s.setAlpha(1); s.face.setTint(0xffffff); this.L.pc.bringToTop(s); t.rid.push(s); s.way = (s.way || []).filter(w => w.i != null); s.way.push({ t, s: e.s }); snd('ride', e.s); } }
      else if (e.t === 'sit') { const s = this.m.get(e.id); if (s) (s.way = s.way || []).push({ w: e.s }); }
      else if (e.t === 'leave') { const t = this.tr.shift(); if (t) { t.out = 1; e.ids.forEach(id => this.m.delete(id)); (this.outs = this.outs || []).push(t); } this.trains(0, e.line); }
      else if (e.t === 'end') { b.wait.forEach((p, j) => { const s = this.m.get(p.id); if (s) this.go(s, { w: j }); }); this.shade(); if (e.combo > 1) this.sc.say(this.ox + this.u * 2, this.oy - this.u * 2.2, '×' + e.combo, this.u); if (e.item) this.o.item && this.o.item(); }
      else if (e.t === 'jam' || e.t === 'back') { if (e.t === 'jam') { snd('jam'); this.sc.shake(.006); this.sc.say(this.ox + this.W * this.u / 2, this.oy - this.u * .6, '꽉 막혔어요! 잠깐 정리 중', this.u * .8); this.lockT = 1; } e.back.forEach(a => { const s = this.m.get(a.id); if (s) { s.way = []; s.fly = 1; s.way.push({ i: a.i }); } }); this.shade(); }
    }
    go(s, w, now) { if (!s) return; const l = s.way && s.way[s.way.length - 1]; if (l && l.w != null) l.w = w.w ?? l.w; else if (!s.way || !s.way.length) s.way = [w]; else if (w.w != null && l.i != null) s.way.push(w); if (now && s.way.length === 1) { const [x, y] = this.tgt(w); s.setPosition(x, y); s.way = w.t ? [w] : []; } }
    tgt(w) { return w.i != null ? this.xy(w.i) : w.w != null ? this.wxy(w.w) : [w.t.x + SEAT(w.s) * this.u * this.ratio(w.t), w.t.y + SEATY * this.u * this.ratio(w.t)]; }
    smoke(t) { const u = this.u, q = this.ratio(t), s = this.img('dot', 'fx'); s.setPosition(t.x - u * 1.54 * q, t.y - u * .62 * q).setScale(this.k * .22).setAlpha(.85); this.sc.tweens.add({ targets: s, x: s.x + u * (.25 + Math.random() * .3), y: s.y - u * .5, scale: this.k * .6, alpha: 0, duration: 800, ease: 'Sine.easeOut', onComplete: () => s.destroy() }); }
    ratio(t) { return t.scale / (this.u * 3.7 / 520); } // 아직 뒤에 있는 작은 열차면 승객도 작게 앉는다
    wxy(i) { const n = this.b.o.cap; return [this.ox + this.W * this.u / 2 + (i - (n - 1) / 2) * this.u * 1.04, this.oy - this.u * .58]; }
    // 열차 자리: 0은 맨 앞(크게), 1부터는 뒤에 줄 선 작은 열차
    berth(i) { const u = this.u, y = this.oy - u * 1.92; return i ? [this.ox + u * (4.62 + (i - 1) * 1.57), y + u * .36, u * 3.7 / 520 * .405] : [this.ox + u * 1.93, y, u * 3.7 / 520]; }
    // line: 그 순간의 열차 순서. 두 대가 연달아 떠날 때 마지막 순서로 칠하면 승객과 열차 색이 달라진다
    trains(now, line) {
      const u = this.u; line = line || this.b.line; while (this.tr.length < Math.min(3, line.length)) { const t = this.img('t' + line[this.tr.length], 'bg'); t.rid = []; t.setPosition(this.ox + this.W * u + u * 3, this.oy - u * 1.92).setScale(this.berth(1)[2]); this.tr.push(t); }
      this.tr.forEach((t, i) => { t.setFrame('t' + line[i]); if (now) { const [x, y, k] = this.berth(i); t.setPosition(x, y).setScale(k); } });
    }
    shade() { const b = this.b; if (!b || b.kind !== 'train') return; const o = new Set(b.open()); b.g.forEach((p, i) => { if (!p) return; const s = this.m.get(p.id); if (!s) return; const on = o.has(i); s.face.setTint(on ? 0xffffff : 0x9c93b4); s.on_ = on; }); }
    still(s) { this.sc.tweens.killTweensOf(s); if (this.b && this.b.kind === 'train') s.face.setFrame('f' + s.kd); s.jg = 0; s.setScale(s.base).setAlpha(1).setAngle(0); }
    jig(s) { if (!s || s.jg) return; s.jg = 1; const x = s.x; this.tw(s, { x: x + this.u * .09, duration: 45, yoyo: true, repeat: 2, onComplete: () => { s.jg = 0; } }); }
    boom(b) { const [x, y] = this.xy(b.i), u = this.u, z = (sx, sy) => { const d = this.sc.add.image(x, y, F, 'dot').setBlendMode('ADD').setTint(0xfff0a8); this.L.fx.add(d); d.setScale(this.k * sx * .3, this.k * sy * .3); this.sc.tweens.add({ targets: d, scaleX: this.k * sx, scaleY: this.k * sy, alpha: 0, duration: 380, ease: 'Cubic.easeOut', onComplete: () => d.destroy() }); }; if (b.s === 'h') z(18, 1.2); else if (b.s === 'v') z(1.2, 18); else z(b.s === 'c' ? 14 : 6, b.s === 'c' ? 14 : 6); }
    trace(p) { const g = this.line, P = p.map(([x, y]) => [this.ox + (Math.max(-.62, Math.min(this.W - .38, x)) + .5) * this.u, this.oy + (Math.max(-.62, Math.min(this.H - .38, y)) + .5) * this.u]); const dr = a => { g.clear(); [[.24, 0xffc93d, .45], [.1, 0xffffff, 1]].forEach(([w, c, o]) => { g.lineStyle(this.u * w, c, o * a); g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.strokePath(); }); }; const s = { a: 1 }; this.lt && this.lt.stop(); dr(1); this.lt = this.sc.tweens.add({ targets: s, a: 0, delay: 130, duration: 260, onUpdate: () => dr(s.a), onComplete: () => g.clear() }); }

    // ── 매 프레임: 걷기, 얼음, 먹구름, 고른 표시 ──
    tick(now, dt) {
      const b = this.b; if (!b) return; const u = this.u;
      if (b.kind === 'train') {
        const v = u * dt * .017; const walk = s => { if (!s.way || !s.way.length) return 1; let left = v * (s.fly ? 1.6 : 1) * (s.way.length > 4 ? 1.6 : 1); while (s.way.length && left > 0) { const w = s.way[0], [x, y] = this.tgt(w), dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy); if (d <= left) { s.setPosition(x, y); left -= d; if (w.t && s.way.length === 1) { s.face.y = 0; s.setScale(s.base * RIDER * this.ratio(w.t)); return 1; } s.way.shift(); } else { s.x += dx / d * left; s.y += dy / d * left; left = 0; } } s.face.y = -Math.abs(Math.sin(now * .018)) * 16; if (!s.way.length) s.face.y = 0; return !s.way.length; };
        for (const s of this.m.values()) walk(s);
        const f = Math.min(1, dt * .012), front = this.berth(0)[0], Q = (this.outs || []).filter(t => !(t.go > 320)).concat(this.tr); // 떠나는 열차부터 한 줄로 세워 겹치지 않게 당긴다
        Q.forEach((t, i) => { t.setVisible(i < 3); if (t.go) return; const [x, y, k] = this.berth(i); t.x += (x - t.x) * f; t.y += (y - t.y) * f; t.setScale(t.scale + (k - t.scale) * f); });
        const lead = Q[0] && !Q[0].go ? Q[0] : (this.outs || []).find(t => t.go), run = lead && lead.go; if (lead && !this.sc.calm && now > (this.sm || 0)) { this.sm = now + (run ? 70 : 620); this.smoke(lead); }
        (this.outs || []).forEach(t => { const all = t.rid.map(walk).every(Boolean); if (all && !t.go && Q[0] === t && Math.abs(t.x - front) < u * .2) { t.go = 1; snd('horn'); this.sc.burst(t.x, t.y, 0xffe08a, 14, u); } if (t.go) { t.go += dt; const q = Math.min(.09, t.go * .00012) * dt * u * .5; t.x -= q; t.rid.forEach(s => s.x -= q); if (t.x < this.ox - u * 3 || t.go > 520) { t.rid.forEach(s => s.destroy()); t.destroy(); t.dead = 1; } else if (t.go > 260) { const a = 1 - (t.go - 260) / 260; t.setAlpha(a); t.rid.forEach(s => s.setAlpha(a)); } } }); this.outs = (this.outs || []).filter(t => !t.dead);
        this.locks.forEach((l, i) => l.setVisible(b.fx.lock > now && i >= b.o.cap - 2));
      }
      const ice = b.fx.ice > now ? b.fx.iceAt.filter(i => b.g[i]) : []; while (this.iceI.length < ice.length) this.iceI.push(this.img('ice', 'top')); this.iceI.forEach((s, j) => { const on = j < ice.length; s.setVisible(on); if (on) { const [x, y] = this.xy(ice[j]); s.setPosition(x, y).setScale(this.k * .97).setAlpha(b.fx.ice - now < 1200 ? .5 + .4 * Math.sin(now * .02) : .95); } });
      const cl = b.fx.cloud > now ? b.fx.cloudAt : []; while (this.puffs.length < cl.length) { const p = this.img('puff', 'top'); p.ph = Math.random() * 6; this.puffs.push(p); } this.puffs.forEach((s, j) => { const on = j < cl.length; s.setVisible(on); if (on) { const [x, y] = this.xy(cl[j]); s.setPosition(x + Math.sin(now * .0016 + s.ph) * u * .14, y + Math.cos(now * .0013 + s.ph) * u * .12).setScale(this.k * (2.1 + .1 * Math.sin(now * .002 + s.ph))).setAlpha(Math.min(1, (b.fx.cloud - now) / 700)); } });
      if (cl.length) { if (!this.cf) this.cf = this.img('i_cloud', 'top'); const a = this.xy(cl[0]), z = this.xy(cl[cl.length - 1]); this.cf.setVisible(true).setPosition((a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + Math.sin(now * .003) * u * .12).setScale((z[1] - a[1] + u) / S * 1.05).setAlpha(Math.min(1, (b.fx.cloud - now) / 700)); this.L.top.bringToTop(this.cf); } else if (this.cf) this.cf.setVisible(false);
      const gi = b.fx.gold && b.fx.goldT > now && !this.busy ? b.g.findIndex(p => p && p.id === b.fx.gold) : -1; if (gi >= 0) { if (!this.gs) this.gs = this.img('star', 'top').setTint(0xffc21a); const [x, y] = this.xy(gi); this.gs.setVisible(true).setPosition(x + u * .3, y - u * .3).setScale(this.k * (.42 + .06 * Math.sin(now * .012))).setAngle(Math.sin(now * .006) * 18); this.L.top.bringToTop(this.gs); if (now > (this.gt || 0)) { this.gt = now + 420; this.sc.twinkle(x, y, u); } } else if (this.gs) this.gs.setVisible(false);
      const R = []; if (gi >= 0) R.push([gi, 0xffb300]); if (this.sel >= 0 && b.g[this.sel]) R.push([this.sel, 0xffffff]); if (this.cur >= 0) R.push([this.cur, 0x7ff0ff]); if (b.fx.look > now && !this.busy) { if (this.hv !== b.moves + b.live().length * 1000 + (b.fx.ice > now ? .5 : 0)) { this.hv = b.moves + b.live().length * 1000 + (b.fx.ice > now ? .5 : 0); this.ht = b.hint(now); } if (this.ht) [this.ht.a, this.ht.b].forEach(i => i != null && R.push([i, 0xffe14d])); } else this.hv = null;
      while (this.ringI.length < R.length) this.ringI.push(this.img('ring', 'top')); this.ringI.forEach((s, j) => { const on = j < R.length; s.setVisible(on); if (on) { const [x, y] = this.xy(R[j][0]); s.setPosition(x, y).setTint(R[j][1]).setScale(this.k * (1.04 + .05 * Math.sin(now * .009))); } });
    }

    // ── 상대 작은 판: 요약 글자열만으로 그린다 ──
    small(mk, str, force) {
      if (!this.mini || force || this.mk.join() !== mk.join()) { this.clear(); this.b = null; this.mk = mk; this.rect(...this.R); const g = this.sc.add.graphics(); this.L.bg.add(g); const u = this.u, y0 = this.oy - (mk[2] === 'train' ? 2.68 * u : 0), p = u * .2; g.fillStyle(0x2a1b3d, .55).fillRoundedRect(this.ox - p, y0 - p, this.W * u + p * 2, this.oy + this.H * u - y0 + p * 2, u * .4); g.lineStyle(Math.max(1.5, u * .07), 0xffd0c0, .7).strokeRoundedRect(this.ox - p, y0 - p, this.W * u + p * 2, this.oy + this.H * u - y0 + p * 2, u * .4); if (mk[2] === 'train') this.rails(g); this.mini = { a: [], d: [], x: [], last: '' }; for (let i = 0; i < this.W * this.H; i++) { const [x, y] = this.xy(i); this.mini.d.push(this.img('d1', 'dust').setPosition(x, y).setScale(this.k * .98).setVisible(false)); this.mini.a.push(this.img('f0', 'pc').setPosition(x, y).setScale(this.k * .95).setVisible(false)); } }
      if (!str || str === this.mini.last) return; const P = str.split('|'), O = (this.mini.last || '').split('|'), kd = mk[2]; this.mini.last = str;
      for (let i = 0; i < this.W * this.H; i++) { const c = P[0][i], o = (O[0] || '')[i], a = this.mini.a[i], n = c.charCodeAt(0) - 48; if (c !== o) { const on = c !== '.' && c !== '#'; if (!on && a.visible) this.sc.burst(a.x, a.y, 0xffe08a, 2, this.u); a.setVisible(on); if (on) { a.setFrame(c === 'c' ? 'sc' : (kd === 'pair' ? 'p' + n : 'f' + n % 10)); a.setScale(this.k * 1.2); this.sc.tweens.killTweensOf(a); this.sc.tweens.add({ targets: a, scale: this.k * .95, duration: 160 }); } } if (kd === 'pang') { const d = +P[1][i]; this.mini.d[i].setVisible(d > 0).setFrame(d > 1 ? 'd2' : 'd1'); } }
      if (kd === 'train') { this.mini.x.forEach(q => q.destroy()); this.mini.x = []; const u = this.u, y = this.oy - u * 1.9, add = (f, x, yy, s) => this.mini.x.push(this.img(f, 'pc').setPosition(x, yy).setScale(s)); if (P[2][0]) { add('t' + P[2][0], this.ox + u * 1.93, y, u * 3.7 / 520); for (let s = 0; s < +P[3]; s++) add('f' + P[2][0], this.ox + u * 1.93 + SEAT(s) * u, y + SEATY * u, this.k * .69); }[1, 2].forEach(j => P[2][j] && add('t' + P[2][j], this.ox + u * (4.62 + (j - 1) * 1.57), y + u * .36, u * 1.5 / 520));[...P[1]].forEach((c, j) => add('f' + c, this.ox + this.W * u / 2 + (j - 2) * u * 1.04, this.oy - u * .58, this.k * .9)); }
    }
    smallFx(f, now) { if (!this.mini) return; const m = this.mini; m.fx = m.fx || []; const need = (f.ice || []).map(i => ['ice', i]).concat((f.cloud || []).map(i => ['puff', i])); while (m.fx.length < need.length) m.fx.push(this.img('ice', 'top')); m.fx.forEach((s, j) => { const on = j < need.length; s.setVisible(on); if (on) { const [x, y] = this.xy(need[j][1]); s.setFrame(need[j][0]).setPosition(x, y).setScale(this.k * (need[j][0] === 'puff' ? 1.7 : .97)); } }); }
    center() { const [x, y, w, h] = this.R; return [x + w / 2, y + h / 2]; }
  }

  let ready, sceneRef, fxk = ''; const boot = new Promise(ok => ready = ok);
  const snd = (k, n) => window.SFX && window.SFX(k, n);
  class Play extends Phaser.Scene {
    constructor() { super('Play'); }
    preload() { this.load.image('tiles', 'img/tiles.webp?v=1'); }
    create() {
      atlas(this); sceneRef = this; this.input.addPointer(3); this.input.mouse && this.input.mouse.disableContextMenu();
      const P = (f, c) => this.add.particles(0, 0, F, Object.assign({ frame: f, emitting: false }, c)).setDepth(50);
      this.pB = P(['dot', 'star'], { speed: { min: 60, max: 260 }, lifespan: { min: 260, max: 560 }, scale: { onEmit: q => q.s0 = this.ps || .2, onUpdate: (q, k, t) => (q.s0 || .2) * (1 - t) }, rotate: { min: 0, max: 360 }, gravityY: 420, tint: { onEmit: () => fxk === 'confetti' ? COL[Math.random() * 6 | 0] : this.pc || 0xffffff } });
      this.pS = P('star', { speed: { min: 20, max: 110 }, lifespan: { min: 380, max: 700 }, scale: { start: .17, end: 0 }, rotate: { start: 0, end: 220 }, tint: 0xfff2a0, blendMode: 'ADD' }); this.fxset(); ready(this);
      this.input.on(Phaser.Input.Events.POINTER_DOWN, p => this.app && this.app.down(p)); this.input.on(Phaser.Input.Events.POINTER_MOVE, p => p.isDown && this.app && this.app.move(p)); this.input.on(Phaser.Input.Events.POINTER_UP, p => this.app && this.app.up(p));
    }
    update(t, dt) { this.app && this.app.tick(performance.now(), Math.min(60, dt)); }
    fxset() { this.pB.setEmitterFrame(fxk === 'confetti' ? ['confetti'] : fxk ? [fxk, fxk, 'star'] : ['dot', 'star']); this.pB.setParticleGravity(0, fxk === 'bubble' ? -260 : 420); } // 비눗방울은 위로 떠오른다
    burst(x, y, c, n, u) { this.pc = c; this.ps = Math.max(.05, (u || 60) * (fxk ? .0046 : .0033)); this.pB.explode(n, x, y); }
    twinkle(x, y) { this.pS.explode(4, x, y); }
    shake(a) { if (!this.calm) this.cameras.main.shake(130, a); }
    say(x, y, s, u) { const z = Math.max(18 * this.dpr, Math.min(u * .62, 64 * this.dpr)), t = this.add.text(x, y, s, { fontFamily: 'Jua, "Malgun Gothic", sans-serif', fontSize: z + 'px', color: '#fff6c8', stroke: '#5b2b52', strokeThickness: z * .22 }).setOrigin(.5).setDepth(60).setScale(.3), fit = Math.min(1, this.scale.width * .94 / t.width); t.x = Phaser.Math.Clamp(x, t.width * fit / 2 + 4, this.scale.width - t.width * fit / 2 - 4); this.tweens.add({ targets: t, scale: fit, duration: 170, ease: 'Back.easeOut' }); this.tweens.add({ targets: t, y: y - u * .7, alpha: 0, delay: 480, duration: 380, onComplete: () => t.destroy() }); }
    throwItem(k, a, b, done, fr) { const s = this.add.image(a[0], a[1], F, fr || 'i_' + k).setDepth(70).setScale(.2 * this.dpr), z = .46 * this.dpr; const q = { t: 0 }; this.tweens.add({ targets: q, t: 1, duration: 460, ease: 'Sine.easeIn', onUpdate: () => { const t = q.t; s.setPosition(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 90 * this.dpr).setAngle(t * 540).setScale(z * (.5 + t * .7)); }, onComplete: () => { s.destroy(); this.burst(b[0], b[1], 0xffe08a, 16, 60); done(); } }); }
  }
  let game; const dprOf = () => Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  window.MV = {
    View, boot, scene: () => sceneRef,
    start() { if (game) return boot; const d = dprOf(); game = new Phaser.Game({ type: Phaser.AUTO, parent: 'stage', transparent: true, banner: false, audio: { noAudio: true }, render: { antialias: true, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'high-performance' }, scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * d), height: Math.round(innerHeight * d), zoom: 1 / d }, scene: [Play] }); window.MG = game; return boot; },
    fit() { const d = dprOf(), s = sceneRef; if (!s) return d; s.dpr = d; s.scale.setZoom(1 / d); s.scale.resize(Math.round(innerWidth * d), Math.round(innerHeight * d)); return d; },
    deco(t, f) { const ch = th !== (t || ''); th = t || ''; fxk = f || ''; if (sceneRef) { if (ch) atlas(sceneRef); sceneRef.fxset(); } },
    sleep(v) { if (game) v ? game.loop.sleep() : game.loop.wake(); }
  };
})();
