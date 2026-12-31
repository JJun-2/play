/* 말랑숲 대소동 - 업적·칭호와 꾸미기 물건. 모두 이 기기에만 저장한다(서버 없음). 꾸미기는 모양만 바꾸고 실력에는 영향을 주지 않는다 */
(() => {
  'use strict';
  // v(n, x): 지금까지 이룬 수. n=센 값 모음, x=이야기 별·결말·최고 기록
  const A = (id, title, d, goal, star, v) => ({ id, title, d, goal, star, v });
  const ACH = [
    A('first', '숲의 새내기', '아무 판이나 한 번 이기기', 1, 3, n => n.win), A('cb10', '연속의 달인', '끊기지 않고 10번 이어 풀기', 10, 5, n => n.cb), A('cb25', '멈출 수 없는 손', '끊기지 않고 25번 이어 풀기', 25, 10, n => n.cb),
    A('boom', '폭죽 장인', '팡팡에서 줄·폭탄·무지개 30번 터뜨리기', 30, 8, n => n.boom), A('link', '인연의 끈', '짝꿍 300쌍 잇기', 300, 8, n => n.link), A('train', '명예 역장', '별빛 열차 100대 출발시키기', 100, 8, n => n.train),
    A('block', '철벽 방패', '별 방패로 방해 3번 막기', 3, 5, n => n.block), A('item', '만물상', '아이템 50번 쓰기', 50, 6, n => n.item), A('ai10', '숲의 승부사', 'AI 대전 10번 이기기', 10, 8, n => n.ai), A('king', '대왕을 이긴 자', '대왕급 AI 이기기', 1, 12, n => n.king),
    A('net1', '첫 악수', '친구와 온라인 대전 한 번 마치기', 1, 5, n => n.net), A('net10', '숲의 라이벌', '친구와의 온라인 대전 10번 이기기', 10, 12, n => n.netw), A('all3', '만능 재주꾼', '세 게임 모두 기록 도전에 점수 남기기', 3, 6, (n, x) => x.kinds), A('s5', '기록 사냥꾼', '기록 도전 5,000점 넘기', 5000, 8, (n, x) => x.top), A('s10', '전설의 기록', '기록 도전 10,000점 넘기', 10000, 15, (n, x) => x.top),
    A('ult10', '필살의 숲', '필살기 10번 쓰기', 10, 6, n => n.ult), A('fev15', '피버 대장', '피버 15번 터뜨리기', 15, 6, n => n.fev), A('gold20', '황금 사냥꾼', '황금 친구 20번 잡기', 20, 8, n => n.gold), A('quest5', '미션 해결사', '깜짝 미션 5번 성공하기', 5, 8, n => n.quest),
    A('co1', '든든한 짝꿍', '협동전에서 먹구름 대왕 물리치기', 1, 6, n => n.co), A('cut10', '번개 차단', '협동전에서 대왕의 공격 10번 끊기', 10, 8, n => n.cut), A('co3', '숲을 지킨 둘', '협동전 어려움 이기기', 1, 15, n => n.co3), A('duo5', '한마음 한뜻', '합동 필살기 5번 쓰기', 5, 10, n => n.duo),
    A('day3', '개근상', '오늘의 문제를 서로 다른 날 3번 풀기', 3, 8, n => n.day), A('beat', '도전장 격파', '친구가 보낸 도전장 이기기', 1, 8, n => n.beat),
    A('e1', '별나무지기', '말랑 팡팡 이야기 끝까지 보기', 1, 15, (n, x) => x.e.pang), A('e2', '장터의 수호자', '짝꿍 잇기 이야기 끝까지 보기', 1, 15, (n, x) => x.e.pair), A('e3', '별빛 기관사', '별빛 열차 이야기 끝까지 보기', 1, 15, (n, x) => x.e.train),
    A('st100', '별 수집가', '이야기에서 별 100개 모으기', 100, 10, (n, x) => x.star), A('st216', '말랑숲의 전설', '이야기 별 216개 모두 모으기', 216, 30, (n, x) => x.star)
  ];
  const W = (t, id, name, cost, x) => Object.assign({ t, id, name, cost }, x);
  // t: 어디에 쓰나 (hat 모자, face 안경, back 등 장식, tile 타일, fx 터질 때 효과, bg 배경)
  // 모자: [이름표, 이름, 값, 머리 너비의 몇 배, 이마 선에서 내리는 정도] / 안경: 눈 사이의 몇 배 / 등: 그림 너비의 비율과 세로 자리
  const set = (t, L) => L.map((q, i) => W(t, q[0], q[1], q[2], { i, z: q[3], dy: q[4] || 0, dx: q[5] || 0 }));
  const SHOP = [
    ...set('hat', [['straw', '밀짚모자', 10, 1.5, 0], ['wizard', '마법사 모자', 25, 1.45, 0], ['station', '역장 모자', 20, 1.18, .01], ['flower', '꽃 화관', 20, 1.14, .05], ['beanie', '털모자', 15, 1.1, .01], ['acorn', '도토리 모자', 15, 1.2, .01], ['party', '고깔모자', 12, .85, -.06], ['tiara', '별 티아라', 40, 1, .02],
      ['crown', '임금님 왕관', 45, 1.12, 0], ['chef', '요리사 모자', 18, 1.42, 0], ['pirate', '해적 모자', 28, 1.4, .01], ['mushroom', '버섯 모자', 22, 1.36, .01], ['berry', '딸기 모자', 18, 1.12, .01], ['safari', '탐험 모자', 24, 1.32, .01], ['ribbon', '왕리본', 12, .85, -.1], ['santa', '산타 모자', 22, 1.36, .01, .11]]),
    ...set('face', [['round', '동그란 안경', 10, 2.05], ['heartg', '하트 선글라스', 18, 2.15], ['starg', '별 선글라스', 25, 2.25], ['cool', '멋쟁이 선글라스', 20, 2.15], ['nerd', '똑똑이 안경', 12, 2.1], ['flowerg', '꽃 선글라스', 18, 2.2]]),
    ...set('back', [['angel', '천사 날개', 40, 1.12, .6], ['butter', '나비 날개', 30, 1.12, .58], ['bat', '박쥐 날개', 22, 1.08, .58], ['fairy', '요정 날개', 35, 1.1, .58], ['cape', '영웅 망토', 28, .86, .72], ['rainbow', '무지개', 45, 1.12, .5]]),
    W('tile', 'cherry', '벚꽃 타일', 15), W('tile', 'mint', '민트 타일', 15), W('tile', 'sky', '하늘 타일', 15), W('tile', 'night', '별밤 타일', 30),
    W('fx', 'heart', '하트 팡', 12), W('fx', 'petal', '꽃잎 팡', 12), W('fx', 'snow', '눈꽃 팡', 12), W('fx', 'note', '음표 팡', 18),
    W('bg', 'bgs1', '벚꽃 언덕', 25), W('bg', 'bgs2', '눈 내리는 마을', 25), W('bg', 'bgs3', '바닷속 정원', 35)
  ];
  const TILE = { '': ['#fffdf4', '#f8e8c8', '#c79a63', '#a87642', '255,250,235'], cherry: ['#fff6f9', '#ffd3e0', '#e78aa8', '#c4607f', '255,205,222'], mint: ['#f6fffa', '#c5efd9', '#68bd97', '#3f9471', '190,245,220'], sky: ['#f6fbff', '#c9e2ff', '#6fa3dc', '#4678b5', '190,222,255'], night: ['#6d66ad', '#443d7c', '#2f2960', '#201b47', '150,140,225'] };
  // 몸에 맞추는 자리(그림 크기를 1로 본 비율, 자세 4가지): [이마 가로, 이마 선, 머리 너비, 기울기(도), 두 눈의 가운데 가로, 세로, 눈 사이]
  const FIT = {
    danpung: [[.48, .265, .5, 0, .48, .37, .2], [.465, .22, .5, 7, .455, .335, .2], [.445, .27, .48, -3, .445, .393, .22], [.42, .24, .5, -3, .428, .35, .215]],
    pong: [[.475, .275, .46, -5, .475, .392, .21], [.5, .31, .46, 0, .5, .43, .22], [.525, .27, .47, 8, .515, .39, .22], [.48, .245, .48, -5, .485, .367, .23]],
    kong: [[.475, .255, .48, -4, .49, .345, .22], [.495, .23, .49, 2, .48, .325, .22], [.485, .25, .47, 2, .473, .36, .225], [.505, .24, .48, -4, .52, .33, .24]],
    bori: [[.5, .285, .5, 0, .498, .415, .235], [.5, .31, .5, 0, .5, .437, .24], [.5, .285, .5, 0, .498, .42, .245], [.5, .29, .5, 0, .5, .42, .24]],
    ikki: [[.45, .275, .46, -4, .45, .275, .3], [.5, .255, .46, 0, .5, .25, .3], [.515, .305, .46, 6, .512, .343, .275], [.475, .25, .46, -6, .48, .233, .32]],
    mochi: [[.505, .305, .48, 0, .508, .415, .225], [.49, .255, .48, 2, .49, .366, .23], [.5, .305, .48, 0, .498, .422, .235], [.515, .305, .48, -2, .515, .413, .23]],
    cloudking: [[0, 0, 0, 0, .545, .485, .25], [0, 0, 0, 0, .5, .46, .26], [0, 0, 0, 0, .445, .553, .24], [0, 0, 0, -2, .525, .463, .33]] // 왕관이 있어 모자는 쓰지 않는다
  };
  // 개구리는 눈이 머리 위에 있어 모자 앞으로 눈을 다시 그린다: [가로, 세로, 반지름] 두 개씩
  const EYE = { ikki: [[.298, .287, .088, .6, .267, .088], [.347, .25, .09, .652, .25, .09], [.375, .305, .1, .655, .335, .095], [.325, .25, .092, .635, .218, .092]] };
  // 그림 칸에서 잰 값(256칸 기준): 모자는 [가운데 아랫선, 맨 위]
  const CUT = [[237,112],[236,69],[245,74],[243,125],[223,10],[228,91],[245,10],[200,84],[231,55],[230,81],[238,122],[212,116],[226,51],[230,104],[148,48],[226,95]];
  const memo = {}, imgs = {}, load = u => imgs[u] = imgs[u] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(); }; i.src = u; });
  const src = (h, p) => `img/${h}${p || 0}.webp?v=2`, key = (h, p, fit) => h + p + '/' + fit;
  const get = (t, id) => id && SHOP.find(q => q.t === t && q.id === id) || null, SHEET = { hat: 'img/hats.webp?v=2', face: 'img/faces.webp?v=1', back: 'img/backs.webp?v=1' };
  // 입은 것 묶음: '모자|안경|등' (아무것도 없으면 빈 글자)
  const outfit = q => { const a = ['hat', 'face', 'back'].map(t => get(t, q && q[t]) ? q[t] : ''); return a.some(Boolean) ? a.join('|') : ''; };
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = 512; return [c, c.getContext('2d')]; };
  function dress(h, p, a, w, im) { // a 캐릭터 그림, w 입은 것, im 치장 그림
    const [x, y, hw, r, ex, ey, es] = FIT[h][p], hat = hw && w.hat, back = hw && w.back, [c, g] = cv(), T = 512, rad = r * Math.PI / 180;
    let hz = 0, hx = 0, hy = 0, bw = 0; if (hat) { hz = hat.z * hw * T * 256 / 236; hx = x * T - Math.sin(rad) * hat.dy * T + hat.dx * hz * .92; hy = (y + hat.dy) * T; } if (back) bw = back.z * T;
    // 모자나 날개가 그림 밖으로 나가면 발을 그대로 둔 채 전체를 조금 줄인다
    const up = hat ? Math.max(0, (CUT[hat.i][0] - CUT[hat.i][1]) / 256 * hz + 6 - hy) : 0, side = Math.max(bw ? bw / 2 + Math.abs(x - .5) * T : 0, hat ? hz * .47 + Math.abs(x - .5) * T : 0), f = Math.min(1, T / (T + up), 254 / Math.max(254, side));
    const base = q => { q.setTransform(f, 0, 0, f, 256 * (1 - f), T * (1 - f)); }, part = (q, t, it, X, Y, z, ay, ro, half) => { q.save(); q.translate(X, Y); q.rotate(ro); if (half) { q.beginPath(); if (half > 1) q.rect(-z, -z * 2, z * 2, z * 3); q.ellipse(0, z * (.555 - ay), z * .34, z * .14, 0, 0, 7); q.clip('evenodd'); } const n = t === 'hat' ? 4 : 3, s = 256; q.drawImage(im[t], it.i % n * s, (it.i / n | 0) * s, s, s, -z / 2, -z * ay, z, z); q.restore(); };
    base(g); const ring = hat && hat.id === 'flower'; if (back) part(g, 'back', back, x * T, back.dy * T, bw, .5, rad * .5);
    if (ring) part(g, 'hat', hat, hx, hy, hz, CUT[hat.i][0] / 256, rad, 1); // 화관의 뒤쪽 절반은 머리 뒤로 돌아간다
    const [b, q] = cv(); base(q); q.drawImage(a, 0, 0, T, T);
    // 몸에 지는 그림자: 치장품과 몸이 붙어 보이게 한다
    const shade = (t, it, X, Y, z, ay, dy, al) => { q.save(); q.globalCompositeOperation = 'source-atop'; q.shadowColor = `rgba(45,15,50,${al})`; q.shadowBlur = 9; q.shadowOffsetX = 2000; q.shadowOffsetY = dy; q.setTransform(f, 0, 0, f, 256 * (1 - f) - 2000, T * (1 - f)); part(q, t, it, X, Y, z, ay, rad); q.restore(); };
    if (hat) shade('hat', hat, hx, hy, hz, CUT[hat.i][0] / 256, 11, .5); const fz = w.face ? w.face.z * es * T * 256 / 236 : 0; if (fz) shade('face', w.face, ex * T, ey * T, fz, .5, 6, .35);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); g.restore();
    if (hat) { part(g, 'hat', hat, hx, hy, hz, CUT[hat.i][0] / 256, rad, ring ? 2 : 0); const e = EYE[h] && EYE[h][p]; if (e) { g.save(); g.beginPath(); for (let k = 0; k < 6; k += 3) { g.moveTo((e[k] + e[k + 2]) * T, e[k + 1] * T); g.arc(e[k] * T, e[k + 1] * T, e[k + 2] * T, 0, 7); } g.clip(); g.drawImage(a, 0, 0, T, T); g.restore(); } }
    if (fz) part(g, 'face', w.face, ex * T, ey * T, fz, .5, rad); return c.toDataURL('image/webp', .92);
  }
  // 꾸민 그림을 한 번 만들어 두고 다시 쓴다
  async function prep(h, fit) {
    if (!fit || !FIT[h]) return; const v = fit.split('|'), w = { hat: get('hat', v[0]), face: get('face', v[1]), back: get('back', v[2]) }, im = {};
    try { await Promise.all(Object.keys(w).map(async t => { if (w[t]) im[t] = await load(SHEET[t]); })); } catch (e) { return; }
    await Promise.all([0, 1, 2, 3].map(async p => { const k = key(h, p, fit); if (memo[k]) return; try { memo[k] = dress(h, p, await load(src(h, p)), w, im); } catch (e) {} }));
  }
  const look = (h, p, fit) => memo[key(h, p || 0, fit)] || src(h, p);
  window.MD = { ACH, SHOP, TILE, FIT, get, outfit, prep, look, title: id => { const a = ACH.find(q => q.id === id); return a ? a.title : ''; } };
})();
