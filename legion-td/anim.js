// 공격 동작: 그림에서 팔, 무기, 머리, 날개를 떼어 내 관절을 축으로 움직인다 (부위와 각도는 rig.js)
window.ANIM = (() => {
  // 몸 전체의 움직임 [앞으로 딛기, 뛰어오름, 상체 기울임]
  const ST = { slash: [.1, 0, .05], punch: [.12, 0, .06], bash: [.16, 0, .04], claw: [.12, 0, .05], thrust: [.1, 0, .03], slam: [.08, .1, .05], bite: [.18, .06, .04], bow: [-.03, 0, -.02], gun: [-.05, 0, -.03], throw: [.05, 0, .06], cast: [0, .03, .02], drum: [0, .02, .02], breath: [.04, .05, .04] };
  const D = ('bash bow cast slash bash claw cast slash slam bow cast bite punch throw gun slam bash gun cast slam ' +
    'claw throw cast thrust slash throw breath breath slash gun throw slash slash throw drum slam punch cast cast cast ' +
    'claw bite bite bite bow cast slam slash bite throw slash throw slam').split(' ');
  const PJ = { 1: 'arrow', 9: 'arrow', 17: 'shot', 29: 'arrow', 44: 'arrow', 13: 'lob', 14: 'lob', 30: 'lob', 49: 'lob', 51: 'lob', 21: 'spear', 25: 'spear', 33: 'spear', 18: 'zap', 26: 'breath', 27: 'breath' };
  // 원본 그림이 왼쪽을 보는 것들 (무기나 머리가 왼쪽)
  const sd = d => d >= 96 ? LG.D[d].src : d >= 56 ? d - 56 : d, LF = new Set([10, 11, 14, 18, 20, 23, 27, 35, 47]), left = d => (sd(d) >= 40 && sd(d) < 52) || LF.has(sd(d));
  // 자세 t: -1 끝까지 젖힘, 0 평소, 1 끝까지 침. 부위마다 회전과 이동을 행렬로 돌려준다
  const mat = (p, t) => { const v = t < 0 ? p[2] : p[3], k = Math.abs(t), a = v[0] * k * Math.PI / 180, z = 1 + (v[3] - 1) * k, c = Math.cos(a) * z, s = Math.sin(a) * z, [x, y] = p[1]; return [c, s, -s, c, x - c * x + s * y + v[1] * k, y - s * x - c * y + v[2] * k]; };
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const has = d => !!RIG[sd(d)], swing = d => has(d) && RIG[sd(d)].some(p => p[4].tip);
  // 256 크기 칸 좌표로 몸통과 부위를 그린다
  function draw(c, d, t, base, k, parts) { const R = RIG[sd(d)], M = R.map((p, i) => mat(p, p[4].rel && t > 0 ? 0 : t)); c.drawImage(base, k % 4 * 256, (k >> 2) * 256, 256, 256, 0, 0, 256, 256);
    for (let i = R.length - 1; i >= 0; i--) { const p = R[i], q = p[0], m = p[4].p != null ? mul(M[p[4].p], M[i]) : M[i]; if (p[4].rel && t > .12) continue; c.save(); c.transform(...m); c.drawImage(parts, q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]); c.restore(); } }
  // 무기 끝이 지나간 자리: t0에서 t1까지의 [끝, 손잡이 쪽] 점들
  function trail(d, t0, t1) { const R = RIG[sd(d)], p = R && R.find(p => p[4].tip); if (!p) return null; const [x, y] = p[4].tip, ix = x + (p[1][0] - x) * .38, iy = y + (p[1][1] - y) * .38, o = []; for (let i = 0; i <= 10; i++) { const m = mat(p, t0 + (t1 - t0) * i / 10); o.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5], m[0] * ix + m[2] * iy + m[4], m[1] * ix + m[3] * iy + m[5]]); } return o; }
  // q: 화면 속 병사 상태
  function phase(q, wind, n, dt, sp) { const len = .62 / Math.pow(sp, .7), p = (n - (q.at || -9)) / len; q.sw = 0;
    if (p < 1) { if (p < .2) { const k = p / .2; q.sw = 1; return q.w0 + (1 - q.w0) * k * k * (3 - 2 * k); } if (p < .48) { q.sw = p < .34 ? 1 - (p - .2) / .14 : 0; return 1; } const z = (p - .48) / .52; return 1 - z * z * (3 - 2 * z); }
    q.wu = Math.max(0, Math.min(1, (q.wu || 0) + (wind ? dt * 4.5 * sp : -dt * 4))); return -q.wu * q.wu * (3 - 2 * q.wu); }
  return { D, left, draw, trail, has, swing, phase, body: d => ST[D[sd(d)]], style: d => D[sd(d)], sd, pj: d => PJ[sd(d)] };
})();
