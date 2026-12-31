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
  // t: 어디에 쓰나 (hat 모자, tile 타일, fx 터질 때 효과, bg 배경)
  const SHOP = [
    ...[['straw', '밀짚모자', 10], ['wizard', '마법사 모자', 25], ['station', '역장 모자', 20], ['flower', '꽃 화관', 20], ['beanie', '털모자', 15], ['acorn', '도토리 모자', 15], ['party', '고깔모자', 12], ['tiara', '별 티아라', 40]].map((q, i) => W('hat', q[0], q[1], q[2], { i })),
    W('tile', 'cherry', '벚꽃 타일', 15), W('tile', 'mint', '민트 타일', 15), W('tile', 'sky', '하늘 타일', 15), W('tile', 'night', '별밤 타일', 30),
    W('fx', 'heart', '하트 팡', 12), W('fx', 'petal', '꽃잎 팡', 12), W('fx', 'snow', '눈꽃 팡', 12), W('fx', 'note', '음표 팡', 18),
    W('bg', 'bgs1', '벚꽃 언덕', 25), W('bg', 'bgs2', '눈 내리는 마을', 25), W('bg', 'bgs3', '바닷속 정원', 35)
  ];
  const TILE = { '': ['#fffdf4', '#f8e8c8', '#c79a63', '#a87642', '255,250,235'], cherry: ['#fff6f9', '#ffd3e0', '#e78aa8', '#c4607f', '255,205,222'], mint: ['#f6fffa', '#c5efd9', '#68bd97', '#3f9471', '190,245,220'], sky: ['#f6fbff', '#c9e2ff', '#6fa3dc', '#4678b5', '190,222,255'], night: ['#6d66ad', '#443d7c', '#2f2960', '#201b47', '150,140,225'] };
  // 머리 위 자리 [가로, 세로(모자 아랫선), 크기, 기울기] : 그림 크기를 1로 본 비율, 자세 3가지
  const HEAD = {
    danpung: [[.48, .2, .4, 0], [.47, .15, .4, 7], [.44, .19, .42, -3], [.4, .17, .4, 0]], pong: [[.47, .15, .4, 0], [.5, .18, .4, 0], [.42, .15, .4, 4], [.48, .17, .4, 0]], kong: [[.46, .17, .4, 0], [.46, .16, .4, 5], [.5, .19, .4, 0], [.52, .17, .4, 0]],
    bori: [[.5, .14, .4, 0], [.5, .17, .4, 0], [.5, .14, .4, 0], [.5, .14, .4, 0]], ikki: [[.46, .2, .4, 0], [.5, .18, .4, 0], [.42, .2, .4, 4], [.49, .2, .4, 0]], mochi: [[.48, .15, .36, 0], [.47, .11, .36, 4], [.47, .16, .36, 0], [.52, .19, .36, 0]]
  };
  const memo = {}, imgs = {}, load = u => imgs[u] = imgs[u] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(); }; i.src = u; });
  const src = (h, p) => `img/${h}${p || 0}.webp?v=2`, key = (h, p, hat) => h + p + hat;
  // 모자를 쓴 그림을 한 번 만들어 두고 다시 쓴다
  async function prep(h, hat) { const it = SHOP.find(q => q.t === 'hat' && q.id === hat); if (!it || !HEAD[h]) return; await Promise.all([0, 1, 2, 3].map(async p => { const k = key(h, p, hat); if (memo[k]) return; try { const [a, b] = await Promise.all([load(src(h, p)), load('img/hats.webp?v=1')]), c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), [x, y, s, r] = HEAD[h][p], z = s * 512; const dy = Math.max(0, (z * .82 - y * 512)) * .86, f = (512 - dy) / 512; g.translate(256, 512); g.scale(f, f); g.translate(-256, -512); g.drawImage(a, 0, 0, 512, 512); g.translate(x * 512, y * 512); g.rotate(r * Math.PI / 180); g.drawImage(b, it.i % 4 * 256, (it.i / 4 | 0) * 256, 256, 256, -z / 2, -z * .84, z, z); memo[k] = c.toDataURL('image/webp', .92); } catch (e) {} })); }
  const look = (h, p, hat) => memo[key(h, p || 0, hat)] || src(h, p);
  window.MD = { ACH, SHOP, TILE, HEAD, prep, look, title: id => { const a = ACH.find(q => q.id === id); return a ? a.title : ''; } };
})();
