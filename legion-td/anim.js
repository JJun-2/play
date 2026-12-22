// 공격 동작: 그림 한 장을 그물로 나눠 휘게 해서 준비, 휘두르기, 되돌아오기 자세를 만든다
window.ANIM = (() => {
  // 동작별 [몸 기울임, 팔 회전, 팔 뻗기, 들어 올림, 돌진, 뛰기, 몸 회전]
  const ST = {
    slash: [.13, .62, .05, 0, .3, .04, .1], punch: [.14, .2, .16, 0, .34, .03, .08], bash: [.12, .08, .14, 0, .36, 0, .06], claw: [.15, .5, .08, 0, .32, .06, .1],
    thrust: [.12, .1, .2, 0, .32, 0, .05], slam: [.12, .6, .04, .05, .24, .24, .07], slamB: [.12, .6, .04, .05, .24, .24, .07], bite: [.05, -.12, .13, 0, .42, .12, .1],
    bow: [-.1, -.06, -.07, 0, -.1, 0, -.04], gun: [-.12, -.16, -.09, 0, -.14, 0, -.06], throw: [.18, .6, .08, 0, .14, .05, .1], cast: [.07, -.4, .05, .07, .06, .07, .02], drum: [.08, .5, 0, .03, .04, .1, .02], breath: [.1, .16, .1, .02, .16, .05, .06] };
  const D = ('bash bow cast slash bash claw cast slash slam bow cast bite punch throw gun slam bash gun cast slam ' +
    'claw throw cast thrust slash throw breath breath slash gun throw slash slash throw drum slam punch cast cast cast ' +
    'claw bite bite bite bow cast slam slash bite throw slash throw slam').split(' ');
  const PJ = { 1: 'arrow', 9: 'arrow', 17: 'shot', 29: 'arrow', 44: 'arrow', 13: 'lob', 14: 'lob', 30: 'lob', 49: 'lob', 51: 'lob', 21: 'spear', 25: 'spear', 33: 'spear', 18: 'zap', 26: 'breath', 27: 'breath' };
  // 원본 그림이 왼쪽을 보는 것들 (무기나 머리가 왼쪽)
  const sd = d => d >= 56 ? d - 56 : d, LF = new Set([10, 11, 14, 18, 20, 23, 27, 35]), left = d => (d >= 40 && d < 52) || LF.has(sd(d)), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function warp(d, x, y, t) { const s = ST[D[sd(d)]], back = D[sd(d)] === 'slamB', u = left(d) ? 1 - x : x, up = 1 - y; let X = u, Y = y;
    const f = back ? sm(.5, .15, u) : sm(.48, .82, u), W = f * sm(.05, .4, up), B = (back ? sm(.5, .85, u) : sm(.5, .18, u)) * sm(.1, .4, up);
    const rot = (a, px, py) => { const c = Math.cos(a), k = Math.sin(a), dx = X - px, dy = Y - py; X = px + dx * c - dy * k; Y = py + dx * k + dy * c; };
    rot(s[1] * t * W * (back ? -1 : 1), .5, .5); rot(-s[1] * .3 * t * B, .5, .5);
    X += s[2] * t * W + s[0] * t * Math.pow(up, 1.5); Y += Math.abs(s[0] * t) * .22 * up - s[3] * (t > 0 ? t : t * .6) * up;
    return [left(d) ? 1 - X : X, Y]; }
  const P = 240, PAD = 48, K = P / 352, N = 9, memo = new Map(); let budget = 0;
  function tri(c, im, sx, sy, a, b, q) { // a,b,q: [원본x, 원본y, 결과x, 결과y]
    const mx = (a[2] + b[2] + q[2]) / 3, my = (a[3] + b[3] + q[3]) / 3, g = p => { const dx = p[2] - mx, dy = p[3] - my, l = Math.hypot(dx, dy) || 1; return [p[2] + dx / l * .9, p[3] + dy / l * .9]; };
    const det = (b[0] - a[0]) * (q[1] - a[1]) - (q[0] - a[0]) * (b[1] - a[1]); if (!det) return; const m = i => [((b[i] - a[i]) * (q[1] - a[1]) - (q[i] - a[i]) * (b[1] - a[1])) / det, ((q[i] - a[i]) * (b[0] - a[0]) - (b[i] - a[i]) * (q[0] - a[0])) / det], h = m(2), v = m(3);
    c.save(); c.beginPath(); [a, b, q].map(g).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.clip(); c.transform(h[0], v[0], h[1], v[1], a[2] - h[0] * a[0] - h[1] * a[1], a[3] - v[0] * a[0] - v[1] * a[1]); c.drawImage(im, sx, sy, 256, 256, 0, 0, 256, 256); c.restore(); }
  function pose(d, t, im, k) { const i = Math.round(t * 5); if (!i) return null; const key = d * 20 + i + 6; let o = memo.get(key); if (o) return o; if (budget <= 0) return null; budget--;
    o = document.createElement('canvas'); o.width = o.height = P; const c = o.getContext('2d'), sx = k % 4 * 256, sy = Math.floor(k / 4) * 256, G = [];
    for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const w = warp(d, x / N, y / N, i / 5); G.push([x / N * 256, y / N * 256, (w[0] * 256 + PAD) * K, (w[1] * 256 + PAD) * K]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const j = y * (N + 1) + x; tri(c, im, sx, sy, G[j], G[j + 1], G[j + N + 1]); tri(c, im, sx, sy, G[j + 1], G[j + N + 2], G[j + N + 1]); }
    memo.set(key, o); return o; }
  // q: 화면 속 병사 상태. 돌려주는 값 -1 은 끝까지 젖힌 자세, 1 은 끝까지 친 자세
  function phase(q, wind, n, dt, sp) { const len = .5 / Math.pow(sp, .7), p = (n - (q.at || -9)) / len;
    if (p < 1) { if (p < .17) return q.w0 + (1 - q.w0) * (1 - Math.pow(1 - p / .17, 2)); if (p < .42) return 1; const z = (p - .42) / .58; return 1 - z * z * (3 - 2 * z); }
    q.wu = Math.max(0, Math.min(1, (q.wu || 0) + (wind ? dt * 6 * sp : -dt * 5))); return -q.wu * (2 - q.wu); }
  return { ST, D, left, PJ, pose, phase, frame() { budget = 5; }, body: d => ST[D[sd(d)]], P, SCALE: 352 / 256, PADK: PAD / 256, style: d => D[sd(d)], sd, pj: d => PJ[sd(d)] };
})();
