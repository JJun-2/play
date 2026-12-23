// 열 개의 군단 — 규칙 엔진 (화면과 무관, node에서도 실행 가능)
(function (g) {
const L = g.LG = {};
L.W = 26; L.H = 8; L.GX = 4; L.COLS = 11; L.ROWS = 8; L.MAXWAVE = 50; L.MAXWORK = 40; L.WG = 12;
L.ATK = { slash: '베기', pierce: '관통', magic: '마법' };
L.ARM = { light: '경장', heavy: '중갑', spirit: '영체' };
L.MUL = { slash: { light: 1.25, heavy: .8, spirit: 1 }, pierce: { light: .8, heavy: 1, spirit: 1.25 }, magic: { light: 1, heavy: 1.25, spirit: .8 } };
L.DIFF = [{ n: '쉬움', m: .8 }, { n: '보통', m: 1 }, { n: '어려움', m: 1.13 }, { n: '지옥', m: 1.28 }];
L.RACES = [
  ['성광단', '#f2c14e', '회복과 공격 오라로 오래 버팁니다', '쉬움'], ['망령', '#8fd0c8', '흡혈과 독으로 천천히 무너뜨립니다', '보통'],
  ['숲의 정령', '#86c35a', '재생하는 앞줄과 여러 발을 쏘는 궁수', '쉬움'], ['화염군단', '#ff8a4c', '불길과 폭발로 떼를 태웁니다', '보통'],
  ['증기기계', '#d3a15f', '단단한 장갑과 연쇄 번개', '쉬움'], ['심해족', '#4fb6e8', '적을 늦추고 기절시킵니다', '보통'],
  ['용족', '#e0574f', '비싸지만 한 기 한 기가 강합니다', '어려움'], ['그림자 길드', '#8f86d9', '치명타와 처형으로 빠르게 끝냅니다', '어려움'],
  ['야수 부족', '#c49a6c', '북소리로 모두의 공격이 빨라집니다', '보통'], ['별빛 마도사', '#7da2ff', '마법 광역 피해와 감속', '보통']
].map((r, i) => ({ id: i, name: r[0], color: r[1], desc: r[2], hard: r[3] }));
// 역할별 기본값: 0 방패, 1 사수, 2 술사, 3 영웅
const BASE = [
  { cost: 60, hp: 430, dmg: 15, cd: 1.0, rng: .9, spd: 2.2, armor: 'heavy', atk: 'slash' },
  { cost: 90, hp: 230, dmg: 38, cd: 1.0, rng: 5.2, spd: 2.0, armor: 'light', atk: 'pierce' },
  { cost: 160, hp: 400, dmg: 62, cd: 1.3, rng: 4.6, spd: 1.9, armor: 'spirit', atk: 'magic' },
  { cost: 380, hp: 1900, dmg: 125, cd: 1.1, rng: 1.2, spd: 2.1, armor: 'heavy', atk: 'slash' }];
L.ROLE = ['방패', '사수', '술사', '영웅'];
// 이름, 배수(체력, 공격), 효과, 덮어쓰기
const U = [
  [['등불 파수병', 1, 1, { block: .2, taunt: 1 }], ['빛살 궁수', 1, 1, { crit: [.2, 2.2] }], ['종소리 사제', 1, .8, { heal: 1.1 }], ['새벽 기사', 1, 1, { splash: 1.4, aura: .12 }]],
  [['뼈 문지기', 1.05, .9, { life: .4, taunt: 1 }], ['서리 유령', .95, .95, { slow: [.3, 2] }, { atk: 'magic', armor: 'spirit' }], ['역병 촛불사', 1, .75, { dot: [.4, 4] }], ['무덤지기', 1.05, .95, { life: .3, splash: 1.2 }]],
  [['이끼 거한', 1.1, .9, { regen: .02, taunt: 1 }], ['씨앗 궁수', 1, .62, { multi: 2 }], ['포자 술사', 1, .7, { dot: [.35, 4], splash: 1.3 }], ['세계수 사슴', 1.05, .9, { regen: .015, heal: .5 }, { rng: 3.5, atk: 'magic', armor: 'spirit' }]],
  [['숯불 투사', .95, 1.2, { thorns: .25, taunt: 1 }], ['불씨 투척병', .95, .9, { dot: [.35, 3] }], ['용암 포병', .95, .85, { splash: 1.6 }], ['재의 거인', 1, .95, { splash: 1.5, dot: [.25, 3] }]],
  [['보일러 방패병', 1.15, .8, { block: .25, taunt: 1 }], ['태엽 사수', 1, .55, {}, { cd: .5 }], ['번개 코일', 1, .8, { chain: 3 }], ['강철 거신', 1.2, .85, { block: .15, stun: [.18, .8] }]],
  [['산호 게', 1.05, 1, { thorns: .2, taunt: 1 }], ['물창 투척병', 1, .92, { slow: [.25, 2] }], ['해파리 무희', 1, .85, { stun: [.22, .9] }], ['심연 문어공', 1, .9, { multi: 3 }, { rng: 2.4, atk: 'magic' }]],
  [['비늘 방패병', 1.2, 1.15, { taunt: 1 }, { cost: 75 }], ['용아 투창수', 1.15, 1.25, {}, { cost: 110 }], ['서리 비룡', 1.15, 1.05, { slow: [.35, 2], splash: 1.1 }, { cost: 190 }], ['고룡', 1.2, 1.1, { splash: 1.7, dot: [.25, 3] }, { cost: 480, rng: 3, atk: 'magic' }]],
  [['연막 결투가', .85, 1.7, { crit: [.25, 2] }], ['그믐 석궁수', .9, 1.0, { exec: [.35, 2] }], ['덫 사냥꾼', 1.05, .85, { stun: [.2, .9] }, { atk: 'pierce', armor: 'light' }], ['밤의 단장', .9, 1.15, { crit: [.25, 2.2], exec: [.3, 1.6] }]],
  [['곰 전사', 1.1, 1.1, { taunt: 1 }], ['매 투창수', 1, 1.05, { crit: [.12, 2] }], ['북 주술사', 1, .7, { haste: .18 }], ['매머드 족장', 1.15, .9, { stun: [.15, .8], splash: 1.3 }]],
  [['운석 골렘', 1.1, .95, { block: .15, taunt: 1 }, { armor: 'spirit' }], ['별살 견습생', .95, 1.05, {}, { atk: 'magic', armor: 'spirit' }], ['시간술사', 1, .75, { slow: [.45, 2], splash: 1.3 }], ['성좌 현자', .85, .95, { splash: 1.9 }, { rng: 4.2, atk: 'magic', armor: 'spirit' }]]];
L.D = [];
U.forEach((r, ri) => r.forEach((u, s) => { const b = Object.assign({}, BASE[s], u[4] || {}); L.D.push({ k: 'u', i: L.D.length, race: ri, role: s, name: u[0], cost: b.cost, hp: b.hp * u[1], dmg: b.dmg * u[2], cd: b.cd, rng: b.rng, spd: b.spd, armor: b.armor, atk: b.atk, fx: u[3], sz: [1, 1, 1, 1.55][s] }); }));
const M = (name, hp, dmg, cd, rng, spd, armor, atk, cnt, sz, fx, tip) => L.D.push({ k: 'm', i: L.D.length, name, hp, dmg, cd, rng, spd, armor, atk, cnt, sz, fx: fx || {}, tip });
M('그을음 졸개', 170, 13, 1, .9, 2, 'light', 'slash', 11, .85, null, '평범한 근접 무리');
M('질주 사냥개', 120, 15, .8, .9, 3.8, 'light', 'slash', 13, .95, null, '빠르게 파고듭니다');
M('돌껍질', 390, 17, 1.4, .9, 1.4, 'heavy', 'slash', 6, 1.05, { block: .1 }, '느리지만 단단합니다');
M('재나방 떼', 80, 8, .8, 1.6, 2.6, 'spirit', 'magic', 22, .7, null, '수가 많습니다. 광역 피해가 좋습니다');
M('가시 사수', 165, 17, 1.2, 4.6, 1.8, 'heavy', 'pierce', 9, .95, null, '멀리서 쏩니다');
M('연기 마녀', 200, 18, 1.4, 4, 1.7, 'spirit', 'magic', 8, 1, { slow: [.25, 1.5] }, '멀리서 우리 편을 늦춥니다');
M('성문 파괴자', 1900, 65, 1.5, 1.3, 1.3, 'heavy', 'slash', 1, 2, { splash: 1.4 }, '보스: 앞줄을 한꺼번에 때립니다');
M('일식의 왕', 1500, 40, 1.4, 3, 1.2, 'spirit', 'magic', 1, 3, { splash: 1.6 }, '마지막 보스');
for (let i = 0; i < 4; i++) L.D.push({ k: 's', i: L.D.length }); // 48~51: 아래 용병 표에서 채움
L.D.push({ k: 'k', i: 52, name: '성채의 왕', hp: 3200, dmg: 90, cd: .9, rng: 1.7, spd: 2.4, armor: 'heavy', atk: 'magic', sz: 2, fx: { splash: 1.6 } });
L.KUP = [{ n: '왕의 망치', d: '다음 전투부터 왕 공격력 +22%' }, { n: '왕의 갑옷', d: '왕 최대 체력 +20%' }, { n: '왕의 숨결', d: '라운드마다 왕 체력 +4% 회복' }];
L.KMAX = 15; L.kcost = l => 25 + l * 15; // 왕은 이 강화로만 강해진다
L.TM = [1, 2.4, 5.4, 11, 21]; L.TOP = 4; L.upCost = (d, t) => Math.round(d.cost * [1.3, 2.7, 5, 9][t] / 5) * 5;
L.workCost = n => 50 + n * 5;
L.income = (p, wave) => p.inc + p.work * L.WG + 10 + wave * 3; // 라운드가 끝날 때 받는 골드
// 군단 공용 강화: 내 모든 병사에게 적용. 수정으로 산다
L.GEAR = [{ n: '공격력', d: '모든 병사 공격력 +7%', v: .07 }, { n: '방어력', d: '모든 병사가 받는 피해 -4%', v: .04 }, { n: '체력', d: '모든 병사 체력 +7%', v: .07 }, { n: '공격 속도', d: '모든 병사 공격 속도 +5%', v: .05 }, { n: '치명타', d: '모든 병사 치명타 확률 +3% (2배 피해)', v: .03 }, { n: '능력 충전', d: '고유 능력이 6% 빨리 참', v: .06 }];
L.GMAX = 25; L.gearCost = l => 20 + l * 14;
L.HPM = .39; // 전체 난이도 조절 손잡이
// 라운드별 난이도. 자동 플레이어가 겨우 막는 세기를 재서 초반은 그 절반, 30라운드에 비슷하게, 그 뒤로는 넘어서도록 맞췄다
L.CUR = [.75, .85, 1, 1.2, 1.5, 2, 2.6, 3.6, 4.9, 7, 9.6]; // 1, 5, 10, 15 … 50라운드
L.cur = n => { const x = Math.min(10, n / 5), i = Math.min(9, Math.floor(x)); return L.CUR[i] + (L.CUR[i + 1] - L.CUR[i]) * (x - i); };
L.scale = n => (250 + 80 * n + 11 * n * n) / 341 * L.HPM * (.5 + n * .03) * L.cur(n);
// 53~55는 아이콘 번호라 비워 둠. 56~95는 그을음에 물든 적 (원래 병사 번호 + 56)
while (L.D.length < 56) L.D.push({ k: 'x', i: L.D.length, name: '', fx: {}, sz: 1 });
// 고유 능력: 이름, 설명, 재사용 시간(초, 0은 늘 켜짐), 화면 효과, 반경
L.SK = [
  ['수호의 등불', '주변 아군에게 보호막을 씌웁니다', 9, 'shield', 3], ['꿰뚫는 빛', '한 줄로 선 적을 모두 뚫습니다', 7, 'line', 7], ['치유의 종', '주변 아군의 체력을 16% 회복합니다', 9, 'heal', 4], ['새벽의 심판', '주변을 내려치고 아군의 공격력을 30% 올립니다', 10, 'ring', 2.4],
  ['다시 일어서기', '전투마다 한 번, 쓰러져도 체력 45%로 일어납니다', 0, 'heal', 1], ['얼음 손길', '적 하나를 2초 동안 얼립니다', 8, 'frost', .8], ['역병 구름', '5초 동안 남는 독구름을 피웁니다', 10, 'zone', 1.7], ['망자 소환', '해골 문지기 둘을 불러냅니다', 13, 'summon', 1.4],
  ['뿌리 내리기', '체력 30%를 되찾고 주변 적을 묶습니다', 11, 'root', 1.9], ['씨앗 세례', '적 다섯에게 한꺼번에 쏩니다', 7, 'none', 0], ['환각 포자', '적들의 공격력을 40% 떨어뜨립니다', 9, 'burst', 2], ['세계수의 숨', '길에 있는 모든 아군을 12% 회복합니다', 11, 'heal', 6],
  ['불길 갑옷', '4초 동안 온몸에서 불을 뿜습니다', 9, 'aura', 1.6], ['불붙은 땅', '적의 발밑을 4초 동안 태웁니다', 8, 'zone', 1.4], ['대구경 포탄', '넓게 터지며 적을 밀어냅니다', 9, 'meteor', 2.4], ['화산 폭발', '큰 용암 기둥을 터뜨립니다', 11, 'meteor', 3],
  ['증기 분출', '주변 적을 밀쳐 내고 늦춥니다', 9, 'ring', 2.1], ['태엽 감기', '4초 동안 두 배 빠르게 쏩니다', 9, 'buff', 1], ['과부하', '번개가 일곱 번 튑니다', 8, 'none', 0], ['지진 망치', '주변 적을 1.2초 기절시킵니다', 10, 'ring', 2.5],
  ['집게 조이기', '적 하나를 2초 붙잡고 몸을 단단히 합니다', 9, 'root', .9], ['물살 꿰기', '한 줄로 뚫고 크게 늦춥니다', 7, 'line', 6.5], ['감전 촉수', '적 넷을 1초 기절시킵니다', 10, 'none', 0], ['소용돌이', '흩어진 적을 한곳으로 끌어당깁니다', 10, 'swirl', 3],
  ['용비늘', '4초 동안 받는 피해를 70% 줄입니다', 10, 'shield', 1], ['용살 투창', '가장 튼튼한 적에게 4.5배로 던집니다', 9, 'none', 0], ['눈보라', '5초 동안 적을 절반으로 늦추는 눈보라', 11, 'zone', 2.1], ['용의 숨결', '길게 뿜는 불이 한 줄을 태웁니다', 10, 'line', 7],
  ['연막 베기', '연막 속에서 피하며 주변을 벱니다', 8, 'smoke', 1.8], ['처형 화살', '가장 약해진 적을 찾아 끝냅니다', 7, 'none', 0], ['덫 그물', '그물로 한 무리를 1.6초 묶습니다', 9, 'root', 1.6], ['그림자 도약', '뒤에 숨은 적에게 뛰어들어 3.5배로 벱니다', 9, 'smoke', 1],
  ['포효', '적의 시선을 끌고 아군의 공격력을 25% 올립니다', 10, 'ring', 3.2], ['매의 눈', '한 적에게 세 번 연달아 던집니다', 7, 'none', 0], ['전쟁의 북', '모두의 공격 속도를 5초 동안 50% 올립니다', 11, 'buff', 5], ['매머드 돌진', '앞으로 들이받아 적을 튕겨 냅니다', 10, 'line', 3.6],
  ['운석 파편', '쓰러질 때 크게 폭발하며 적을 기절시킵니다', 0, 'meteor', 2.4], ['별똥별', '무작위 세 곳에 별을 떨어뜨립니다', 8, 'none', 0], ['시간 정지', '한 무리의 시간을 1.6초 멈춥니다', 11, 'frost', 2.3], ['별자리 폭발', '길에 있는 모든 적을 때립니다', 11, 'stars', 9]];
// 왕의 스킬: 이름, 설명, 재사용 시간, 효과. 판마다 섞여 10, 20, 30라운드에 셋 중 하나씩 배운다
L.KS = [['천벌의 벼락', '모든 적에게 벼락을 내립니다', 40, 'bolt'], ['왕의 함성', '아군의 공격력을 8초 동안 45% 올립니다', 40, 'buff'], ['성역', '모든 아군에게 최대 체력 30%의 보호막', 45, 'shield'], ['대지 분쇄', '모든 적을 2초 기절시키고 피해를 줍니다', 45, 'ring'],
  ['서리 칙령', '모든 적을 7초 동안 60% 늦춥니다', 40, 'frost'], ['되살림', '쓰러진 아군 넷을 체력 60%로 일으킵니다', 50, 'heal'], ['근위대 소환', '왕의 기사 셋이 25초 동안 싸웁니다', 50, 'summon'], ['생명의 축복', '모든 아군을 45%, 왕은 8% 회복합니다', 45, 'heal'],
  ['유성우', '유성 여덟 개가 적 무리에 떨어집니다', 45, 'meteor'], ['처형 선고', '체력이 30%보다 낮은 적을 끝냅니다. 보스는 큰 피해', 45, 'bolt'], ['시간 왜곡', '아군의 공격 속도를 7초 동안 70% 올립니다', 45, 'buff'], ['황금 손길', '12초 동안 처치 골드가 세 배가 됩니다', 45, 'gold']];
L.KAT = [10, 20, 30];
const CT = [[330, 16, 1.2, .9, 1.7, 7, '앞에서 버팁니다'], [165, 17, 1.2, 4.8, 1.9, 9, '멀리서 쏩니다'], [215, 19, 1.4, 4.2, 1.7, 7, '뒤에서 술법을 겁니다'], [720, 27, 1.4, 1.3, 1.5, 2, '물든 영웅. 혼자서도 강합니다']];
for (let u = 0; u < 40; u++) { const o = L.D[u], t = CT[o.role], fx = Object.assign({}, o.fx); ['heal', 'aura', 'haste', 'taunt', 'exec'].forEach(k => delete fx[k]); if (fx.multi) fx.multi = 2; if (fx.stun) fx.stun = [.1, .5]; L.D.push({ k: 'm', src: u, i: L.D.length, name: '물든 ' + o.name, hp: t[0], dmg: t[1], cd: t[2], rng: o.role === 3 ? Math.max(1.3, o.rng) : t[3], spd: t[4], armor: o.armor, atk: o.atk, cnt: t[5], sz: o.sz, fx, tip: t[6] }); }
// 용병 36종: 6단계 × 6. [그림 번호, 이름, 값, 갑옷, 공격, 사거리, 속도, 공격 간격, 체력 비율, 공격 비율, 특별한 능력, 크기, 설명]
L.MTR = [1, 4, 9, 15, 22, 30];
const MR = [
  [48, '거위 기수', 20, 'light', 'slash', .9, 3.6, .8, 1.1, 1, {}, .95, '재빨리 달려듭니다'], [40, '숯검댕이', 25, 'light', 'slash', .9, 2, 1, 1.35, .8, {}, .85, '싸고 튼튼합니다'], [41, '굶주린 들개', 30, 'light', 'slash', .9, 4, .7, .8, 1.35, {}, .9, '아주 빠르고 매섭습니다'], [43, '독나방', 35, 'spirit', 'magic', 1.6, 2.8, .9, .8, .9, { dot: [.4, 3] }, .8, '독을 묻힙니다'], [17, '고물 사수', 40, 'light', 'pierce', 4.8, 1.9, .7, .7, 1, {}, .9, '멀리서 빠르게 쏩니다'], [49, '돌팔매 두꺼비', 45, 'light', 'pierce', 5, 1.8, 1.2, .8, 1.2, {}, 1, '멀리서 돌을 던집니다'],
  [42, '뿔딱정벌레', 65, 'heavy', 'slash', .9, 1.7, 1.3, 1.6, .8, { block: .15 }, 1.1, '단단한 껍질'], [28, '도적 칼잡이', 75, 'light', 'slash', .9, 3, .8, .8, 1.3, { crit: [.25, 2] }, 1, '급소를 노립니다'], [44, '가시 두더지', 85, 'heavy', 'pierce', 4.4, 1.7, 1.2, 1.1, .9, { thorns: .3 }, 1.05, '때리면 되레 찔립니다'], [50, '철면 멧돼지', 90, 'heavy', 'slash', .9, 1.9, 1.3, 1.5, 1, { enrage: .5 }, 1.2, '체력이 절반이 되면 날뜁니다'], [13, '방화 도깨비', 100, 'light', 'magic', 4.6, 2, 1.1, .8, 1, { dot: [.5, 3], splash: 1 }, 1, '불을 옮깁니다'], [21, '떠돌이 어인', 110, 'light', 'pierce', 4, 2.1, 1.1, .9, 1.1, { slow: [.35, 2] }, 1.05, '찌른 상대를 늦춥니다'],
  [16, '고철 방패병', 140, 'heavy', 'slash', .9, 1.8, 1.2, 1.9, .7, { taunt: 1, shield: .4 }, 1.2, '보호막을 두르고 시선을 끕니다'], [33, '매 사냥꾼', 155, 'light', 'pierce', 5.4, 2.2, 1, .8, 1.25, { crit: [.2, 2.5] }, 1.1, '먼 거리에서 급소를 꿰뚫습니다'], [51, '장대 폭탄꾼', 170, 'spirit', 'magic', 4.4, 1.7, 1.6, .9, 1.1, { splash: 1.6 }, 1.25, '폭탄으로 한 무리를 때립니다'], [5, '떠도는 원혼', 185, 'spirit', 'magic', 1.2, 2.4, 1, 1.1, 1.1, { life: .7 }, 1.15, '때린 만큼 되살아납니다'], [30, '그물 사냥꾼', 200, 'light', 'pierce', 4, 2, 1.3, 1, 1, { stun: [.3, .9] }, 1.15, '그물로 묶어 둡니다'], [6, '역병 의원', 220, 'spirit', 'magic', 4.4, 1.7, 1.4, 1, .9, { dot: [.5, 4], splash: 1.6 }, 1.15, '역병을 넓게 퍼뜨립니다'],
  [20, '붉은 집게', 280, 'heavy', 'slash', 1, 1.8, 1.2, 1.7, .9, { block: .2, thorns: .25 }, 1.35, '껍질과 가시로 버팁니다'], [32, '곰 용병', 310, 'heavy', 'slash', 1, 2.2, 1.1, 1.4, 1.2, { enrage: .8, splash: 1 }, 1.35, '다칠수록 사나워집니다'], [18, '떠돌이 전기거미', 340, 'heavy', 'magic', 4.6, 1.8, 1.3, 1, 1, { chain: 4 }, 1.3, '번개가 네 번 튑니다'], [45, '연기 주술사', 360, 'spirit', 'magic', 4.4, 1.7, 1.4, 1.1, .9, { slow: [.5, 2.5], splash: 1.8 }, 1.3, '넓은 연기로 발을 묶습니다'], [34, '북치는 오소리', 390, 'light', 'slash', 1.1, 1.9, 1.1, 1.3, .8, { haste: .18 }, 1.3, '주변 용병과 적의 공격 속도를 올립니다'], [36, '굴러온 운석', 420, 'spirit', 'slash', 1, 1.7, 1.4, 1.6, 1, { boom: 2, block: .1 }, 1.4, '쓰러지며 크게 터집니다'],
  [7, '타락한 묘지기', 520, 'heavy', 'slash', 1.2, 1.9, 1.2, 1.3, 1, { life: .4, brood: 3 }, 1.55, '쓰러지면 졸개 셋이 나옵니다'], [14, '떠돌이 포병', 560, 'heavy', 'magic', 5.6, 1.5, 1.7, 1, 1.3, { splash: 2, siege: .5 }, 1.5, '왕에게 50% 더 큰 피해'], [26, '눈보라 비룡', 600, 'spirit', 'magic', 4.6, 2.4, 1.3, 1.1, 1.1, { slow: [.45, 2], splash: 1.6 }, 1.5, '얼음 숨결로 늦춥니다'], [31, '검은 기사단장', 650, 'heavy', 'slash', 1.1, 2.6, .9, 1.1, 1.4, { crit: [.3, 2.2], exec: [.35, 1.8] }, 1.5, '약해진 병사를 끝장냅니다'], [10, '버섯 장로', 700, 'spirit', 'magic', 4.4, 1.6, 1.4, 1.4, .7, { heal: 3, regen: .015 }, 1.5, '다친 동료를 계속 고칩니다'], [35, '매머드 대장', 760, 'heavy', 'slash', 1.3, 2, 1.4, 1.6, 1.1, { stun: [.25, .9], splash: 1.5 }, 1.7, '들이받아 기절시킵니다'],
  [46, '성벽 분쇄자', 950, 'heavy', 'slash', 1.3, 1.6, 1.4, 1.7, 1, { splash: 1.6, siege: .8 }, 2, '왕에게 80% 더 큰 피해'], [19, '무쇠 거신', 1050, 'heavy', 'slash', 1.3, 1.6, 1.3, 2, .9, { block: .3, stun: [.25, .9] }, 2, '받는 피해 30% 감소, 기절'], [23, '심연의 군주', 1150, 'spirit', 'magic', 2.8, 1.8, 1.2, 1.4, 1, { multi: 5 }, 2, '다섯을 한꺼번에 때립니다'], [15, '화산 거인', 1250, 'heavy', 'magic', 1.4, 1.6, 1.4, 1.7, 1.1, { splash: 1.8, boom: 3 }, 2.1, '쓰러지면 화산처럼 폭발합니다'], [27, '늙은 화룡', 1400, 'spirit', 'magic', 4, 1.9, 1.3, 1.4, 1.2, { splash: 2, dot: [.4, 4] }, 2.2, '넓은 불길을 뿜습니다'], [47, '일식의 기사', 1600, 'heavy', 'magic', 1.6, 1.9, 1.2, 1.6, 1.3, { revive: .5, aura: .12, splash: 1.4 }, 2.3, '한 번 되살아나고 동료의 공격력을 올립니다']];
L.MERC = MR.map((m, j) => { const old = m[0] >= 48 && m[0] < 52, i = old ? m[0] : L.D.length, t = Math.floor(j / 6); const o = { k: 's', i, src: m[0], mt: t, name: m[1], cost: m[2], cry: Math.max(2, Math.round(m[2] * .1)), ci: Math.max(1, Math.round(m[2] * (.04 + t * .002))), armor: m[3], atk: m[4], rng: m[5], spd: m[6], cd: m[7], hp: m[2] * 9 * m[8], dmg: 2.2 * Math.pow(m[2], .62) * m[7] * m[9], fx: m[10], sz: m[11], tip: m[12] }; if (old) L.D[i] = o; else L.D.push(o); return i; });
// 중간보스: 10, 20, 30, 40라운드. [그림, 이름, 체력, 공격, 간격, 사거리, 속도, 갑옷, 공격 종류, 효과, 기술 이름, 설명]
L.BOSS = [[46, '성문 파괴자', 1500, 35, 1.5, 1.3, 1.3, 'heavy', 'slash', { splash: 1.4 }, '성문 강타', '7초마다 땅을 내리쳐 주변을 기절시킵니다'], [23, '심연의 군주', 1180, 22, 1.3, 2.8, 1.2, 'spirit', 'magic', { multi: 4 }, '심연의 부름', '7초마다 졸개 넷을 불러냅니다'], [15, '화산 거인', 1630, 35, 1.5, 1.5, 1.2, 'heavy', 'magic', { splash: 1.6 }, '화산탄', '7초마다 불덩이 셋을 떨어뜨립니다'], [27, '늙은 화룡', 1610, 33, 1.3, 4, 1.3, 'spirit', 'magic', { splash: 1.8 }, '용의 숨결', '7초마다 앞쪽 전체에 불을 뿜습니다']].map((b, j) => { const i = L.D.length; L.D.push({ k: 'b', i, src: b[0], mb: j + 1, name: b[1], hp: b[2], dmg: b[3], cd: b[4], rng: b[5], spd: b[6], armor: b[7], atk: b[8], fx: b[9], sk: b[10], tip: '중간보스: ' + b[11], sz: 2.4, cnt: 1 }); return i; });
L.bossGift = n => [50 + n * 8, 10 + n]; // 중간보스를 쓰러뜨린 군단이 받는 골드, 수정
L.duelGift = n => [100 + n * 10, 20 + n * 2]; // 대결 라운드 상품
L.MPW = .35; // 용병 세기: 같은 라운드 적의 골드 값어치에 맞춰 함께 강해진다
L.mm = (n, diff = 1) => Math.max(.2, 200 * L.MPW * L.scale(n) * L.DIFF[diff].m / (60 + 13 * n));
L.CICAP = n => 3 + Math.floor(n / 5); // 한 라운드에 늘릴 수 있는 수정 수입
L.MCAP = 60; // 한 라운드에 한 길로 가는 용병 수. 넘치면 다음 라운드로
// 적 특성
L.AF = [null, { n: '서리', d: '때리면 느려집니다', c: '#7fd4ff', fx: { slow: [.25, 1.5] } }, { n: '폭발', d: '쓰러질 때 터집니다', c: '#ff8a3c', fx: { boom: 1.4 } }, { n: '철갑', d: '받는 피해 20% 감소', c: '#c9ced8', fx: { block: .2 } }, { n: '질주', d: '빠르게 달려듭니다', c: '#ffe36a', spd: 1.4, cd: .85 }, { n: '흡혈', d: '때린 만큼 회복합니다', c: '#ff5a6e', fx: { life: .8 } }];
// 라운드 구성: [적 번호, 수, 특성]. 같은 판에서는 항상 같은 결과
L.wave = (n, seed = 0) => {
  const h = k => { let x = (seed + n * 7919 + k * 104729) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0); }, clan = (seed % 10 + Math.floor((n - 1) / 3) * 3) % 10, cu = r => 56 + clan * 4 + r, af = k => n >= 4 && (n > 24 || h(k) % 3) ? 1 + h(k + 9) % 5 : 0, c = (d, k) => Math.max(1, Math.round(L.D[d].cnt * k));
  if (n % 10 === 0) return [[n === 50 ? 47 : L.BOSS[n / 10 - 1], 1, 0], [cu(0), 3 + n / 10, 0], n > 20 ? [cu(1), 2 + n / 10, af(5)] : [40, 3 + n / 10, 0]];
  if (n % 5 === 0) return [[cu(3), 1, af(1)], [cu(1), c(cu(1), n > 14 ? .7 : .5), 0], [40 + h(2) % 3, 4, 0]];
  const a = 40 + [0, 1, 2, 3, 4, 5, 1, 2, 3][(n - 1) % 10];
  if (n === 1) return [[a, 11, 0]];
  const b = cu((n + seed) % 3), w = [[a, c(a, .6), af(1)], [b, c(b, .42), n > 7 ? af(2) : 0]];
  if (n > 10) { const d = 40 + (a - 40 + 2 + (n > 20 ? 1 : 0)) % 6; w.push([d, c(d, n > 30 ? .4 : .25), n > 20 ? af(3) : 0]); }
  return w;
};
const mix = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 수성전의 적 왕: 판 내내 적진에 있고 보낸 용병이 직접 친다. 깎인 체력은 이어지고(FLOOR까지), 50라운드에 최종 보스로 쳐들어온다
L.EK = 47; L.EKF = .4; // 용병으로 깎을 수 있는 한계
L.EKH = 100; L.EKD = 1.4; // 적진에서의 체력과 공격(용병 세기 기준)
L.EKB = [16, .035, .1]; L.EKT = 125; // 최종 보스일 때 체력, 공격, 호위대 배수와 최소 전투 시간(초)
// 용병이 갈 곳: 군단전은 맞은편 상대
L.foe = (s, p) => { if (s.mode !== 'war') return p; const f = s.pl.filter(q => q.team !== p.team); return f[s.pl.filter(q => q.team === p.team).indexOf(p) % f.length]; };
const rnd = n => Math.floor(Math.random() * n);
L.create = o => {
  const s = { v: 2, mode: o.mode === 'hold' ? 'hold' : 'war', draft: ['pick', 'free', 'mix', 'chaos'].includes(o.draft) ? o.draft : 'pick', diff: Math.max(0, Math.min(3, o.diff | 0)), wave: 0, ph: 'draft', tm: 30, t: 0, bt: 0, nid: 1, over: 0, win: null, sp: 1, pl: [], teams: [], seed: rnd(1e9) };
  const mk = (p, i) => ({ i, name: String(p.name || '용사').slice(0, 10), ai: p.ai ? 1 : 0, bot: p.ai ? 1 : 0, tok: p.tok || '', team: p.team ? 1 : 0, race: -1, opt: [], ros: [], gold: 260, cry: 0, inc: 25, work: 0, un: [], rd: 0, kills: 0, leak: 0, sent: 0, q: [], dmg: 0, rr: 0, gst: [], gr: 0, gear: [0, 0, 0, 0, 0, 0], out: {}, ci: 0, cg: 0 });
  s.pl = o.players.map(mk);
  for (let t = 0; t < (s.mode === 'war' ? 2 : 1); t++) s.teams.push({ hp: 0, max: 0, up: [0, 0, 0] });
  s.teams.forEach((t, i) => { t.max = t.hp = 3200 * (.6 + .4 * s.pl.filter(p => p.team === i).length); });
  s.pl.forEach(p => { const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; while (p.opt.length < 3) p.opt.push(a.splice(rnd(a.length), 1)[0]); });
  const G = L.wrap(s);
  if (s.draft === 'mix' || s.draft === 'chaos') { s.pl.forEach(p => G.roll(p)); s.ph = 'prep'; s.tm = 45; }
  s.pl.forEach(p => { if (p.bot && p.race < 0) G.setRace(p, p.opt[0]); });
  return G;
};
L.wrap = s => {
  const G = { s, f: [], ev: [], es: 0, z: [], dead: [], gold: [] }, D = L.D;
  const ev = (...a) => { G.ev.push([++G.es, ...a]); if (G.ev.length > 500) G.ev.splice(0, 200); };
  if (s.mode === 'hold' && !s.ek) s.ek = { h: 1, fin: 0 }; // 옛 저장도 채움
  const reset = () => { G.f = s.pl.map(() => []).concat(s.teams.map(() => [])); G.f.push([]); /* 수성전은 적 왕, 군단전은 대결 전장 */ G.z = []; G.dead = G.f.map(() => []); G.gold = G.f.map(() => 0); s.teams.forEach(T => { T.kc = [0, 0, 0]; }); }; reset();
  const N = s.pl.length;
  G.setRace = (p, r) => { p.race = r; p.ros = [0, 1, 2, 3].map(k => r * 4 + k); if (G.guest) G.guest(p); };
  G.roll = p => { p.race = -2; p.ros = [0, 1, 2, 3].map(k => rnd(10) * 4 + k); };
  G.guest = p => { p.gst = []; let k = 40; while (p.gst.length < 3 && k--) { const d = rnd(40), r = D[d].role; if (Math.floor(d / 4) === p.race || p.gst.includes(d) || (r === 3 && (s.wave < 4 || Math.random() < .5))) continue; p.gst.push(d); } };
  s.pl.forEach(p => { p.gr = p.gr || 0; p.gear = p.gear || [0, 0, 0, 0, 0, 0]; p.out = p.out || {}; p.ci = p.ci || 0; p.cg = p.cg || 0; if (!p.gst || !p.gst.length) G.guest(p); });
  // 왕의 스킬 배우기: of는 지금 고를 차례(0~2), 없으면 -1
  const offer = () => s.teams.forEach(T => { const due = L.KAT.filter(k => s.wave + 1 >= k).length; T.of = s.ph === 'prep' && T.ks.length < due ? T.ks.length : -1; });
  const learn = (T, t, id, who) => { T.ks.push(id); ev('n', t, (who ? who + ': ' : '') + '왕이 「' + L.KS[id][0] + '」을 배웠습니다'); offer(); };
  s.teams.forEach(T => { if (!T.pool) { T.pool = mix(L.KS.length).slice(0, 9); T.ks = []; } }); offer();
  G.def = (p, i) => D[i < 4 ? p.ros[i] : p.gst[i - 4]];
  const free = (p, x, y) => !p.un.some(u => u.x === x && u.y === y);
  G.cmd = (pi, c) => {
    const p = s.pl[pi]; if (!p || s.over || !c) return false;
    const prep = s.ph === 'prep', T = s.teams[p.team];
    switch (c.t) {
      case 'race': { const r = c.r | 0; if (s.ph !== 'draft' || r < 0 || r > 9 || (s.draft === 'pick' && !p.opt.includes(r))) return false; G.setRace(p, r); return true; }
      case 'build': { const x = c.x | 0, y = c.y | 0, d = G.def(p, c.s | 0); if (!prep || !d || x < 0 || y < 0 || x >= L.COLS || y >= L.ROWS || !free(p, x, y) || p.gold < d.cost) return false; p.gold -= d.cost; p.un.push({ id: s.nid++, d: d.i, x, y, t: 0, sp: d.cost, nw: s.wave }); return true; }
      case 'up': { const u = p.un.find(u => u.id === c.id); if (!prep || !u || u.t >= L.TOP) return false; const k = L.upCost(D[u.d], u.t); if (p.gold < k) return false; p.gold -= k; u.sp += k; u.t++; return true; }
      case 'sell': { const i = p.un.findIndex(u => u.id === c.id); if (!prep || i < 0) return false; p.gold += Math.floor(p.un[i].sp * (p.un[i].nw === s.wave ? 1 : .6)); p.un.splice(i, 1); return true; }
      case 'move': { const u = p.un.find(u => u.id === c.id), x = c.x | 0, y = c.y | 0; if (!prep || !u || x < 0 || y < 0 || x >= L.COLS || y >= L.ROWS) return false; const o = p.un.find(v => v.x === x && v.y === y); if (o) { o.x = u.x; o.y = u.y; } u.x = x; u.y = y; return true; }
      case 'work': { const k = L.workCost(p.work); if (s.ph === 'draft' || p.work >= L.MAXWORK || p.gold < k) return false; p.gold -= k; p.work++; return true; }
      case 'send': { const m = D[L.MERC[c.m | 0]]; let n = Math.max(1, Math.min(10, c.n | 0)), k = 0; if (s.ph === 'draft' || !m || s.wave + (prep ? 1 : 2) < L.MTR[m.mt]) return false; const to = L.foe(s, p); while (n-- && p.gold >= m.cost) { p.gold -= m.cost; p.cry += m.cry; { const g = Math.min(m.ci, Math.max(0, L.CICAP(s.wave + 1) - p.cg)); p.ci += g; p.cg += g; } p.sent++; p.out[m.i] = (p.out[m.i] || 0) + 1; to.q.push(m.i); k++; } return k > 0; }
      case 'gear': { const i = c.i | 0, k = L.gearCost(p.gear[i]); if (s.ph === 'draft' || !L.GEAR[i] || p.gear[i] >= L.GMAX || p.cry < k) return false; p.cry -= k; p.gear[i]++; return true; }
      case 'king': { const i = c.i | 0; if (s.ph === 'draft' || i < 0 || i > 2) return false; const k = L.kcost(T.up[i]); if (T.up[i] >= L.KMAX || p.cry < k) return false; p.cry -= k; T.up[i]++; if (i === 1) { T.max *= 1.2; T.hp *= 1.2; } return true; }
      case 'kpick': { const i = c.i | 0; if (T.of < 0 || i < 0 || i > 2) return false; learn(T, p.team, T.pool[T.of * 3 + i], p.name); return true; }
      case 'kcast': { const i = c.i | 0, fi = c.f == null ? pi : c.f | 0; if (s.ph !== 'fight' || T.ks[i] == null || T.kc[i] > 0 || !(fi === N + p.team || (s.pl[fi] && s.pl[fi].team === p.team)) || !G.f[fi].some(e => e.side)) return false; kcast(T, p.team, i, fi, p.name); return true; }
      case 'reroll': { if (!prep || s.draft !== 'mix') return false; const k = 25 + p.rr * 15; if (p.gold < k) return false; p.gold -= k; p.rr++; G.roll(p); return true; }
      case 'guest': { const k = 15 + p.gr * 15; if (!prep || p.gold < k) return false; p.gold -= k; p.gr++; G.guest(p); return true; }
      case 'gift': { const q = s.pl[c.to | 0]; if (!q || q === p || q.team !== p.team || s.ph === 'draft' || p.gold < 50) return false; p.gold -= 50; q.gold += 50; ev('n', p.team, p.name + ' → ' + q.name + ' 골드 50'); return true; }
      case 'say': { const i = c.m | 0; if (i < 0 || i >= L.SAY.length || (p.ls || 0) > s.t - 1) return false; p.ls = s.t; ev('n', c.all ? -1 : p.team, p.name + ': ' + L.SAY[i]); return true; }
      case 'ready': { p.rd = 1; return true; }
    } return false;
  };
  const ent = (d, side, x, y, m, o) => ({ id: s.nid++, d: d.i, D: d, side, x, y, hp: d.hp * m, max: d.hp * m, dmg: d.dmg * m, t: 0, cd: .2 + Math.random() * .4, tg: null, rt: 0, st: 0, sl: 0, slT: 0, dot: 0, dotT: 0, by: null, o, a: 0, sh: 0, shT: 0, bf: 0, bfT: 0, hs: 0, hsT: 0, wk: 0, wkT: 0, inv: 0, invT: 0, df: 0, as: 1, cr: 0, ch: 1, cs: d.k === 'u' && L.SK[d.i][2] ? L.SK[d.i][2] * (.3 + Math.random() * .3) : 1e9 });
  // 공용 강화를 병사에게 입힌다
  const gear = (e, p) => { if (!p) return e; const g = p.gear, k = 1 + g[2] * L.GEAR[2].v; e.max *= k; e.hp *= k; e.dmg *= 1 + g[0] * L.GEAR[0].v; e.df = Math.pow(1 - L.GEAR[1].v, g[1]); e.as = 1 + g[3] * L.GEAR[3].v; e.cr = g[4] * L.GEAR[4].v; e.ch = 1 + g[5] * L.GEAR[5].v; return e; };
  const DU = s.mode === 'war' ? N + 2 : -1; // 대결 전장
  const duel = () => { s.dl = 2; s.ph = 'fight'; s.bt = 0; reset(); const A = [[], []]; s.pl.forEach((p, i) => { p.rd = 0; p.un.forEach(u => { const x = 1.6 + u.x * .85, e = ent(D[u.d], p.team, p.team ? L.W - x : x, u.y + .5, L.TM[u.t], i); gear(e, p); e.t = u.t; e.al = 1; e.fc = p.team; A[p.team].push(e); }); });
    for (let j = 0; j < Math.max(A[0].length, A[1].length); j++) [0, 1].forEach(t => { const e = A[(t + j) % 2][j]; if (e) G.f[DU].push(e); }); ev('Q', DU); };
  const duelEnd = () => { const h = [0, 0], m = [0, 0]; G.f[DU].forEach(e => { if (e.al) h[e.side] += e.hp / e.max; }); const w = h[0] === h[1] ? -1 : h[0] > h[1] ? 0 : 1, [gd, cr] = L.duelGift(s.wave); s.pl.forEach(p => { const k = w < 0 ? .5 : p.team === w ? 1 : 0; p.gold += Math.round(gd * k); p.cry += Math.round(cr * k); }); if (w >= 0) s.teams[w].dw = (s.teams[w].dw || 0) + 1;
    s.dl = 0; reset(); s.ph = 'prep'; s.tm = 35; offer(); if (s.teams.some(T => T.of >= 0)) s.tm = 45; ev('D', w, gd, cr); if (G.onPrep) G.onPrep(); };
  const start = () => {
    if (s.dl === 1) return duel();
    s.teams.forEach((T, t) => { while (T.of >= 0) learn(T, t, T.pool[T.of * 3 + rnd(3)]); }); s.wave++; s.ph = 'fight'; s.bt = 0; reset();
    const w = L.wave(s.wave, s.seed), sc = (s.wave === 50 ? .65 : s.wave === 40 ? .7 : s.wave === 30 ? .72 : 1) * L.scale(s.wave) * L.DIFF[s.diff].m * (s.mode === 'war' ? .8 : 1);
    const note = [], sent = s.pl.map(p => Object.values(p.out).reduce((a, b) => a + b, 0));
    s.pl.forEach((p, i) => {
      p.rd = 0; const f = G.f[i];
      p.un.forEach(u => { const e = ent(D[u.d], 0, L.GX + u.x + .5, u.y + .5, L.TM[u.t], i); gear(e, p); e.t = u.t; e.u = u.id; e.al = 1; f.push(e); });
      let k = 0; const all = []; w.forEach(([d, c, af]) => { if (s.ek && s.wave === L.MAXWAVE && d === L.EK) return; for (let j = 0; j < c; j++) all.push([d, sc, 0, af]); });
      const nw = all.length; p.out = {};
      if (s.ek) { const c = p.q.splice(0, Math.floor(L.MCAP / N)), m = L.mm(s.wave, s.diff); if (c.length) note.push([i, `내 용병 ${c.length}마리가 적 왕에게 돌격`]);
        c.forEach((d, j) => { const e = ent(D[d], 1, 13 + Math.floor(j / L.H) * .8 + Math.random() * .3, (j % L.H) + .5, m, -1); e.al = 1; e.bt = 0; if (D[d].fx.shield) { e.sh = e.max * D[d].fx.shield; e.shT = 1e9; } G.f[N + 1].push(e); }); }
      else { const c = p.q.splice(0, L.MCAP); if (c.length) { const from = s.pl.filter(o => sent[o.i] && L.foe(s, o) === p); from.forEach(o => note.push([o.i, `내 용병 ${sent[o.i]}마리가 ${p.name}에게 돌격`])); note.push([i, `${from.map(o => o.name).join(', ') || '상대'}의 용병 ${c.length}마리 습격`]); } c.forEach(d => all.push([d, L.mm(s.wave, s.diff), 1])); }
      all.forEach(([d, m, merc, af]) => { const b = d === L.EK || D[d].mb, e = ent(D[d], 1, L.W - 3.2 + Math.min(3.6, Math.floor(k / L.H) * .7) + Math.random() * .3, b ? L.H / 2 : (k % L.H) + .5, m, i); e.al = 1; if (af) { const A = L.AF[af], o = D[d]; e.af = af; e.D = Object.assign({}, o, { spd: o.spd * (A.spd || 1), cd: o.cd * (A.cd || 1), fx: Object.assign({}, o.fx, A.fx) }); } e.bt = merc ? D[d].cost * .15 : (60 + 13 * s.wave) / nw; if (D[d].fx.shield) { e.sh = e.max * D[d].fx.shield; e.shT = 1e9; } f.push(e); if (!b) k++; });
    });
    s.teams.forEach((T, i) => { const k = ent(D[52], 0, 2.2, L.H / 2, 1, -1); k.max = T.max; k.hp = T.hp; k.dmg = 90 * Math.pow(1.22, T.up[0]); k.al = 1; k.king = 1; G.f[N + i].push(k); });
    if (s.ek) { s.ek.fin = 0; if (s.wave < L.MAXWAVE) { const m = L.mm(s.wave, s.diff), k = ent(D[L.EK], 0, 2.6, L.H / 2, 1, -1); k.max = m * L.EKH * (60 + 13 * s.wave) * Math.sqrt(N); k.hp = k.max * s.ek.h; k.dmg = D[L.EK].dmg * m * L.EKD * Math.pow(s.wave, .6); k.al = 1; k.king = 1; G.f[N + 1].push(k); } }
    ev('w', s.wave); s.pl.forEach((p, i) => { const m = note.filter(o => o[0] === i).map(o => o[1]); if (m.length) ev('y', i, m); });
  };
  const end = () => {
    s.teams.forEach((T, i) => { T.hp = Math.min(T.max, Math.max(0, T.hp) + T.max * (.03 + .04 * T.up[2])); });
    s.pl.forEach(p => { p.lg = L.income(p, s.wave); p.gold += p.lg; p.cry += p.lc = p.ci; p.cg = 0; if (s.draft === 'chaos') G.roll(p); G.guest(p); p.gr = 0; });
    reset(); if (s.wave >= L.MAXWAVE) { s.over = 1; s.win = s.mode === 'hold' ? 0 : (s.teams[0].hp / s.teams[0].max >= s.teams[1].hp / s.teams[1].max ? 0 : 1); return; }
    s.dl = s.mode === 'war' && s.wave % 10 === 0 ? 1 : 0; s.ph = 'prep'; s.tm = 35; offer(); if (s.teams.some(T => T.of >= 0)) s.tm = 45; ev('e', s.wave); if (G.onPrep) G.onPrep();
  };
  const hurt = (f, fi, a, b, v, q) => { // a가 b를 때림
    if (!b.al) return; const fx = a.D.fx, bx = b.D.fx;
    v *= L.MUL[a.D.atk][b.D.armor];
    if (!q) { if (fx.crit && Math.random() < fx.crit[0]) { v *= fx.crit[1]; ev('c', fi, +b.x.toFixed(1), +b.y.toFixed(1), Math.round(v)); } }
    if (a.cr && !q && Math.random() < a.cr) { v *= 2; ev('c', fi, +b.x.toFixed(1), +b.y.toFixed(1), Math.round(v)); } if (b.df) v *= b.df; if (fx.enrage && a.hp < a.max * .5) v *= 1 + fx.enrage; if (fx.siege && b.king) v *= 1 + fx.siege;
    if (fx.exec && b.hp < b.max * fx.exec[0]) v *= fx.exec[1];
    if (a.bfT > 0) v *= 1 + a.bf; if (a.wkT > 0) v *= 1 - a.wk; if (b.invT > 0) v *= 1 - b.inv;
    if (bx.block) v *= 1 - bx.block; const v0 = v; if (b.sh > 0) { const w = Math.min(b.sh, v); b.sh -= w; v -= w; }
    b.hp -= v; b.by = a; if (a.o >= 0 && (!a.side || fi === DU)) s.pl[a.o].dmg += v0;
    if (fx.life) a.hp = Math.min(a.max, a.hp + v * fx.life);
    if (bx.thorns && a.D.rng < 2 && a.al && !q) { a.hp -= v * bx.thorns; if (a.hp <= 0) die(f, fi, a, b); }
    const boss = b.D.sz >= 2;
    if (!q) { if (fx.slow) { b.sl = Math.max(b.sl, fx.slow[0] * (boss ? .5 : 1)); b.slT = fx.slow[1]; } if (fx.stun && Math.random() < fx.stun[0] && !(b.si > s.bt)) { b.st = fx.stun[1] * (boss ? .35 : 1); b.si = s.bt + 2.5; } }
    if (fx.dot) { b.dot = Math.max(b.dotT > 0 ? b.dot : 0, a.dmg * fx.dot[0]); b.dotT = fx.dot[1]; b.db = a; }
    if (b.hp <= 0) die(f, fi, b, a);
  };
  const boss = o => o.D.sz >= 2, near = (o, x, y, r) => Math.hypot(o.x - x, o.y - y) <= r + (o.D.sz - 1) * .3;
  const foes = (f, e, x, y, r) => f.filter(o => o.al && o.side !== e.side && near(o, x, y, r)), pals = (f, e, r) => f.filter(o => o.al && o.side === e.side && near(o, e.x, e.y, r));
  const stun = (o, t) => { if (o.si > s.bt) return; o.st = Math.max(o.st, t * (boss(o) ? .35 : 1)); o.si = s.bt + t + 2; }, slow = (o, v, t) => { o.sl = Math.max(o.sl, v * (boss(o) ? .5 : 1)); o.slT = Math.max(o.slT, t); };
  const push = (o, d) => { if (!boss(o)) o.x = Math.min(L.W, o.x + (o.side ? d : -d)); }, heal = (fi, o, v) => { if (o.hp < o.max) { o.hp = Math.min(o.max, o.hp + v); ev('h', fi, +o.x.toFixed(1), +o.y.toFixed(1)); } };
  const buff = (o, k, v, t) => { o[k] = Math.max(o[k + 'T'] > 0 ? o[k] : 0, v); o[k + 'T'] = Math.max(o[k + 'T'], t); }, shot = (fi, e, o) => ev('s', fi, +e.x.toFixed(1), +e.y.toFixed(1), +o.x.toFixed(1), +o.y.toFixed(1), e.d, e.id, o.id);
  const add = (f, d, x, y, m, o, ttl) => { const e = ent(D[d], 0, x, Math.max(.5, Math.min(L.H - .5, y)), m, o); e.al = 1; e.sum = 1; e.ttl = ttl; gear(e, s.pl[o]); if (d === 4 && o >= 0) { const k = 1 + s.pl[o].gear[2] * L.GEAR[2].v; e.hp /= k; e.max /= k; } f.push(e); return e; };
  const cast = (f, fi, e, T) => {
    const K = L.SK[e.d], R = K[4], hit = (o, m) => { if (o.al) hurt(f, fi, e, o, e.dmg * m, 1); }, at = (x, y, r, m, fn) => foes(f, e, x, y, r).forEach(o => { hit(o, m); if (fn && o.al) fn(o); });
    const line = (len, w, m, fn) => { const g = Math.atan2(T.y - e.y, T.x - e.x), c = Math.cos(g), n = Math.sin(g); f.filter(o => { const dx = o.x - e.x, dy = o.y - e.y, p = dx * c + dy * n; return o.al && o.side !== e.side && p > -.3 && p < len && Math.abs(dy * c - dx * n) < w + (o.D.sz - 1) * .3; }).forEach(o => { hit(o, m); if (fn && o.al) fn(o); }); };
    const zone = (x, y, t, m, o) => G.z.push(Object.assign({ fi, x, y, r: R, t, m, e, k: 0 }, o));
    ev('k', fi, +e.x.toFixed(1), +e.y.toFixed(1), e.d, e.id, +T.x.toFixed(1), +T.y.toFixed(1));
    switch (e.d) {
      case 0: pals(f, e, R).forEach(o => { o.sh = Math.max(o.sh, e.max * .22); o.shT = 6; }); break;
      case 1: line(R, .55, 2.6); break;
      case 2: pals(f, e, R).forEach(o => heal(fi, o, o.king ? e.dmg * 2 : o.max * .16)); break;
      case 3: at(e.x, e.y, R, 1.8); pals(f, e, 3.5).forEach(o => buff(o, 'bf', .3, 4)); break;
      case 5: hit(T, 2.5); if (T.al) stun(T, 2); break;
      case 6: zone(T.x, T.y, 5, .4); break;
      case 7: for (const y of [-.9, .9]) add(f, 4, e.x + .6, e.y + y, e.max / D[7].hp * .8, e.o, 12).rv = 1; break;
      case 8: heal(fi, e, e.max * .3); at(e.x, e.y, R, 1, o => stun(o, 1.2)); break;
      case 9: foes(f, e, e.x, e.y, e.D.rng + 1.5).slice(0, 5).forEach(o => { shot(fi, e, o); hit(o, 1.5); }); break;
      case 10: at(T.x, T.y, R, .9, o => buff(o, 'wk', .4, 5)); break;
      case 11: pals(f, e, 99).forEach(o => heal(fi, o, o.king ? e.dmg : o.max * .12)); break;
      case 12: zone(e.x, e.y, 4, .45, { fol: 1 }); break;
      case 13: zone(T.x, T.y, 4, .5); break;
      case 14: at(T.x, T.y, R, 1.7, o => push(o, .9)); break;
      case 15: at(T.x, T.y, R, 2); break;
      case 16: at(e.x, e.y, R, 1.1, o => { push(o, 1.2); slow(o, .4, 3); }); break;
      case 17: buff(e, 'hs', 1, 4); break;
      case 18: { let c = e; const did = new Set(); for (let k = 0; k < 7; k++) { let b = null, bd = k ? 3.4 : 7; for (const o of f) if (o.al && o.side !== e.side && !did.has(o)) { const q = Math.hypot(o.x - c.x, o.y - c.y); if (q < bd) { bd = q; b = o; } } if (!b) break; did.add(b); ev('s', fi, +c.x.toFixed(1), +c.y.toFixed(1), +b.x.toFixed(1), +b.y.toFixed(1), e.d, k ? -1 : e.id, b.id); hit(b, 1.4); c = b; } break; }
      case 19: at(e.x, e.y, R, 1.5, o => stun(o, 1.2)); break;
      case 20: hit(T, 2.2); if (T.al) stun(T, 2); buff(e, 'inv', .4, 3); break;
      case 21: line(R, .55, 2, o => slow(o, .5, 3)); break;
      case 22: foes(f, e, e.x, e.y, 6).slice(0, 4).forEach(o => { shot(fi, e, o); hit(o, .9); if (o.al) stun(o, 1); }); break;
      case 23: at(T.x, T.y, R, 1.5, o => { slow(o, .4, 2); if (!boss(o)) { o.x += (T.x - o.x) * .75; o.y += (T.y - o.y) * .75; } }); break;
      case 24: buff(e, 'inv', .7, 4); break;
      case 25: { const o = foes(f, e, e.x, e.y, e.D.rng + 3).sort((a, b) => b.hp - a.hp)[0]; if (o) { shot(fi, e, o); hit(o, 4.5); } break; }
      case 26: zone(T.x, T.y, 5, .3, { sl: .5 }); break;
      case 27: line(R, 1, 2.6); break;
      case 28: buff(e, 'inv', .8, 2.5); at(e.x, e.y, R, 2); break;
      case 29: { const o = foes(f, e, e.x, e.y, 10).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (o) { shot(fi, e, o); hit(o, o.hp < o.max * .4 ? 5 : 3); } break; }
      case 30: at(T.x, T.y, R, .8, o => stun(o, 1.6)); break;
      case 31: { const o = foes(f, e, e.x, e.y, 9).sort((a, b) => b.D.rng - a.D.rng || (e.side ? a.x - b.x : b.x - a.x))[0]; if (o) { e.x = o.x - (e.side ? -.8 : .8); e.y = o.y; e.tg = o; hit(o, 3.5); } break; }
      case 32: pals(f, e, 3.5).forEach(o => buff(o, 'bf', .25, 5)); foes(f, e, e.x, e.y, R).forEach(o => { o.tg = e; o.rt = 2.5; }); break;
      case 33: for (let k = 0; k < 3; k++) if (T.al) { shot(fi, e, T); hit(T, 1.4); } break;
      case 34: pals(f, e, R).forEach(o => buff(o, 'hs', .5, 5)); break;
      case 35: line(R, 1, 1.8, o => { push(o, 1.3); stun(o, .6); }); e.x += e.side ? -.8 : .8; break;
      case 37: { const w = foes(f, e, e.x, e.y, 8); for (let k = 0; k < 3 && w.length; k++) { const o = w[rnd(w.length)]; ev('k', fi, +o.x.toFixed(1), +o.y.toFixed(1), -1, 0, +o.x.toFixed(1), +o.y.toFixed(1)); at(o.x, o.y, 1.2, 1.4); } break; }
      case 38: at(T.x, T.y, R, .7, o => stun(o, 1.6)); break;
      case 39: at(e.x, e.y, 99, 1.1); break;
    }
  };
  const kcast = (T, t, i, fi, who) => {
    const id = T.ks[i], K = L.KS[id], f = G.f[fi], k = G.f[N + t].find(e => e.king), pw = L.scale(s.wave) * L.DIFF[s.diff].m * 170 * (1 + .12 * T.up[0]); if (!k) return; T.kc[i] = K[2];
    const A = f.filter(o => o.al && !o.side), E = f.filter(o => o.al && o.side), hit = (o, m) => { if (o.al) hurt(f, fi, k, o, pw * m, 1); };
    ev('K', fi, id, t, who || '왕');
    switch (id) {
      case 0: E.forEach(o => hit(o, .7)); break;
      case 1: A.forEach(o => buff(o, 'bf', .45, 8)); break;
      case 2: A.forEach(o => { o.sh = Math.max(o.sh, o.max * (o.king ? .06 : .3)); o.shT = 10; }); break;
      case 3: E.forEach(o => { hit(o, .35); if (o.al) { o.si = 0; stun(o, 2); } }); break;
      case 4: E.forEach(o => { hit(o, .15); slow(o, .6, 7); }); break;
      case 5: { const w = G.dead[fi].splice(0, 4); if (!w.length) A.forEach(o => heal(fi, o, o.max * (o.king ? .05 : .25))); w.forEach(o => { o.al = 1; o.hp = o.max * .6; o.tg = null; o.dotT = o.st = 0; if (!f.includes(o)) f.push(o); }); break; }
      case 6: { const x = Math.max(3, Math.min(20, (E.length ? Math.min(...E.map(o => o.x)) : 9) - 1.5)); for (const y of [2, 4, 6]) add(f, 3, x, y, L.scale(s.wave) * .75, fi < N ? fi : -1, 25); break; }
      case 7: A.forEach(o => heal(fi, o, o.max * (o.king ? .08 : .45))); break;
      case 8: for (let j = 0; j < 8 && E.length; j++) { const o = E[rnd(E.length)]; ev('k', fi, +o.x.toFixed(1), +o.y.toFixed(1), -1, 0, +o.x.toFixed(1), +o.y.toFixed(1)); foes(f, k, o.x, o.y, 1.6).forEach(q => hit(q, .45)); } break;
      case 9: E.forEach(o => { if (boss(o)) hit(o, 2.5); else if (o.hp < o.max * .3) { o.hp = 0; die(f, fi, o, k); } else hit(o, .3); }); break;
      case 10: A.forEach(o => buff(o, 'hs', .7, 7)); break;
      case 11: G.gold[fi] = s.bt + 12; break;
    }
  };
  const die = (f, fi, b, a) => { if (!b.al) return; if (b.ekb && s.bt - b.t0 < L.EKT) { b.hp = 1; return; }
    if ((!b.side || fi === DU) && b.d === 4 && !b.rv) { b.rv = 1; b.hp = b.max * .45; b.dotT = 0; ev('k', fi, +b.x.toFixed(1), +b.y.toFixed(1), 4, b.id, +b.x.toFixed(1), +b.y.toFixed(1)); return; }
    if (b.D.fx.revive && !b.rv) { b.rv = 1; b.hp = b.max * b.D.fx.revive; b.dotT = 0; ev('h', fi, +b.x.toFixed(1), +b.y.toFixed(1)); ev('x', fi, +b.x.toFixed(1), +b.y.toFixed(1), 1.6, b.d); return; }
    if (b.D.fx.brood) for (let j = 0; j < b.D.fx.brood; j++) { const c = ent(D[40], 1, b.x + .3 + Math.random() * .5, Math.max(.5, Math.min(L.H - .5, b.y + j - 1)), b.max / D[40].hp * .18, b.o); c.al = 1; c.bt = 0; f.push(c); }
    b.al = 0; if (!b.side && !b.king && !b.sum) G.dead[fi].push(b);
    if ((!b.side || fi === DU) && b.d === 36) { ev('k', fi, +b.x.toFixed(1), +b.y.toFixed(1), 36, b.id, +b.x.toFixed(1), +b.y.toFixed(1)); foes(f, b, b.x, b.y, L.SK[36][4]).forEach(o => { hurt(f, fi, b, o, b.dmg * 5, 1); if (o.al) stun(o, 1.2); }); } ev('d', fi, +b.x.toFixed(1), +b.y.toFixed(1), b.d, b.side); if (b.side && fi !== DU) { const p = s.pl[b.o]; if (p) { p.gold += b.bt * (fi >= N ? .5 : 1) * (G.gold[fi] > s.bt ? 3 : 1); p.kills++; if (b.D.mb) { const w = L.bossGift(s.wave); p.gold += w[0]; p.cry += w[1]; ev('P', b.o, b.d, w[0], w[1]); } } }
    if (b.D.fx.boom) { ev('x', fi, +b.x.toFixed(1), +b.y.toFixed(1), b.D.fx.boom, b.d); for (const o of f) if (o.al && o.side !== b.side && Math.hypot(o.x - b.x, o.y - b.y) <= b.D.fx.boom) { o.hp -= b.dmg * 1.6; if (o.hp <= 0) die(f, fi, o, b); } } };
  const step1 = (f, fi, dt) => {
    const rage = s.bt > 60 && !(s.ek && s.ek.fin) ? 1 + (s.bt - 60) / 12 : 1, au = [], ha = [];
    for (const e of f) if (e.al) { if (e.D.fx.aura) au.push(e); if (e.D.fx.haste) ha.push(e); }
    for (const z of G.z) if (z.fi === fi && z.t > 0) { z.t -= dt; z.k -= dt; if (z.fol) { z.x = z.e.x; z.y = z.e.y; if (!z.e.al) z.t = 0; } if (z.k <= 0) { z.k = .5; foes(f, z.e, z.x, z.y, z.r).forEach(o => { hurt(f, fi, z.e, o, z.e.dmg * z.m, 1); if (z.sl && o.al) slow(o, z.sl, 1); }); } }
    for (const e of f) {
      if (!e.al) continue;
      if (e.ttl != null && (e.ttl -= dt) <= 0) { e.al = 0; ev('d', fi, +e.x.toFixed(1), +e.y.toFixed(1), e.d, 0); continue; }
      e.bfT -= dt; e.hsT -= dt; e.wkT -= dt; e.invT -= dt; if (e.shT > 0 && (e.shT -= dt) <= 0) e.sh = 0;
      if (e.dotT > 0) { e.dotT -= dt; e.hp -= e.dot * dt; if (e.hp <= 0) { die(f, fi, e, e.db); continue; } }
      if (e.D.fx.regen) e.hp = Math.min(e.max, e.hp + e.max * e.D.fx.regen * dt);
      if (e.slT > 0) { e.slT -= dt; if (e.slT <= 0) e.sl = 0; }
      e.a = Math.max(0, e.a - dt); if (e.st > 0) { e.st -= dt; continue; }
      e.rt -= dt;
      if (!e.tg || !e.tg.al || e.rt <= 0) { e.rt = .35 + Math.random() * .2; let b = null, bd = 1e9; const see = fi === DU ? 40 : e.side ? 5.5 : (fi >= N ? 20 : 8);
        for (const o of f) if (o.al && o.side !== e.side) { let d = Math.hypot(o.x - e.x, o.y - e.y); if (d > (s.ek && s.ek.fin ? 40 : see)) continue; if (o.D.fx.taunt) d -= 1.2; if (o === e.tg) d -= .6; if (e.side && o.king && s.ek && s.ek.fin) d += 90; if (d < bd) { bd = d; b = o; } } e.tg = b; }
      if (e.D.mb && e.tg && (e.bk = (e.bk == null ? 4 : e.bk) - dt) <= 0) { e.bk = 7; const F = foes(f, e, e.x, e.y, 9), px = o => [+o.x.toFixed(1), +o.y.toFixed(1)]; ev('c', fi, ...px(e), e.D.sk); if (!e.rg && e.hp < e.max / 2) { e.rg = 1; e.dmg *= 1.3; }
        if (e.D.mb === 1) { ev('x', fi, ...px(e), 2.8, e.d); foes(f, e, e.x, e.y, 2.8).forEach(o => { hurt(f, fi, e, o, e.dmg * .8, 1); if (o.al) stun(o, 1.3); }); }
        else if (e.D.mb === 2) for (let j = 0; j < 4; j++) { const c = ent(D[40], 1, e.x + .4, Math.max(.5, Math.min(L.H - .5, e.y + (j - 1.5) * 1.1)), e.max / D[40].hp * .05, e.o); c.al = 1; c.bt = 0; f.push(c); }
        else if (e.D.mb === 3) for (let j = 0; j < 3 && F.length; j++) { const o = F[rnd(F.length)]; ev('k', fi, ...px(o), -1, 0, ...px(o)); foes(f, e, o.x, o.y, 1.5).forEach(u => hurt(f, fi, e, u, e.dmg, 1)); }
        else F.filter(o => o.x < e.x + .5 && Math.abs(o.y - e.y) < 2.2).slice(0, 12).forEach(o => { ev('s', fi, ...px(e), ...px(o), e.d, e.id, o.id); hurt(f, fi, e, o, e.dmg * .8, 1); o.dot = e.dmg * .25; o.dotT = 3; o.db = e; }); }
      const sp = e.D.spd * (1 - e.sl), T = e.tg; e.cd -= dt * (1 - e.sl * .5) * (ha.some(h => h.side === e.side && Math.hypot(h.x - e.x, h.y - e.y) < 3.2) ? 1.18 : 1) * (e.as || 1) * (e.hsT > 0 ? 1 + e.hs : 1); if (e.tg) e.cs -= dt * (e.ch || 1);
      if (T) {
        const dx = T.x - e.x, dy = T.y - e.y; if (Math.abs(dx) > .15) e.fc = dx < 0 ? 1 : 0; const d = Math.hypot(dx, dy) || .01, rg = e.D.rng + (T.D.sz + e.D.sz - 2) * .3;
        if (d > rg) { e.x += dx / d * sp * dt; e.y += dy / d * sp * dt; }
        else if (e.cd <= 0) {
          e.cd = e.D.cd; e.a = .25; if (e.cs <= 0 && (!e.side || fi === DU)) { const l0 = f.length; e.cs = L.SK[e.d][2] * (1 - .05 * e.t); cast(f, fi, e, T); if (e.side) for (let i = l0; i < f.length; i++) f[i].side = 1; if (!T.al) continue; } const fx = e.D.fx; let v = e.dmg * rage; { let m = 0; for (const h of au) if (h !== e && h.side === e.side && Math.hypot(h.x - e.x, h.y - e.y) < 3.2) m = .12; v *= 1 + m; }
          if (fx.heal) { let b = null, r = .92; for (const o of f) if (o.al && o.side === e.side && !o.king && o.hp / o.max < r && Math.hypot(o.x - e.x, o.y - e.y) < 5) { r = o.hp / o.max; b = o; } if (b) { b.hp = Math.min(b.max, b.hp + e.dmg * fx.heal); ev('h', fi, +b.x.toFixed(1), +b.y.toFixed(1)); } }
          const hit = [T]; if (fx.multi) { for (const o of f) { if (hit.length > fx.multi - 1) break; if (o !== T && o.al && o.side !== e.side && Math.hypot(o.x - e.x, o.y - e.y) <= rg) hit.push(o); } }
          for (const o of hit) { ev(e.D.rng > 2 ? 's' : 'm', fi, +e.x.toFixed(1), +e.y.toFixed(1), +o.x.toFixed(1), +o.y.toFixed(1), e.d, e.id, o.id); hurt(f, fi, e, o, v); }
          if (fx.splash) { ev('x', fi, +T.x.toFixed(1), +T.y.toFixed(1), fx.splash, e.d); for (const o of f) if (o !== T && o.al && o.side !== e.side && Math.hypot(o.x - T.x, o.y - T.y) <= fx.splash) hurt(f, fi, e, o, v * .45, 1); }
          if (fx.chain) { let c = T, vv = v; const did = new Set([T]); for (let k = 0; k < fx.chain; k++) { let b = null, bd = 2.8; for (const o of f) if (o.al && o.side !== e.side && !did.has(o)) { const q = Math.hypot(o.x - c.x, o.y - c.y); if (q < bd) { bd = q; b = o; } } if (!b) break; vv *= .7; did.add(b); ev('s', fi, +c.x.toFixed(1), +c.y.toFixed(1), +b.x.toFixed(1), +b.y.toFixed(1), e.d, -1, b.id); hurt(f, fi, e, b, vv, 1); c = b; } }
        }
      } else if (e.side) { e.x -= sp * dt; e.fc = 1; } else e.fc = 0;
      if (e.side && fi < N && e.x < 1.2 && e.al) { e.al = 0; const p = s.pl[fi]; p.leak++; const k = Object.assign({}, e, { al: 1, x: L.W - 3 + Math.random() * 2, tg: null, by: null }); G.f[N + p.team].push(k); ev('l', fi); }
    }
    for (let i = 0; i < f.length; i++) { const a = f[i]; if (!a.al) continue; for (let j = i + 1; j < f.length; j++) { const b = f[j]; if (!b.al) continue; const dx = b.x - a.x, dy = b.y - a.y, r = .27 * (a.D.sz + b.D.sz); if (Math.abs(dx) > r || Math.abs(dy) > r) continue; const d = Math.hypot(dx, dy) || .01; if (d < r) { const k = (r - d) / d * .25; if (!a.king) { a.x -= dx * k; a.y -= dy * k; } if (!b.king) { b.x += dx * k; b.y += dy * k; } } } }
    for (const e of f) { e.y = Math.max(.3, Math.min(L.H - .3, e.y)); if (e.x > L.W + 1) e.x = L.W + 1; if (e.x < .8 && !e.side) e.x = .8; }
  };
  G.step = dt => {
    if (s.over) return; s.t += dt;
    if (s.ph === 'draft') { s.tm -= dt; const h = s.pl.filter(p => !p.bot); if (s.tm <= 0 || h.every(p => p.race >= 0 && p.rd)) { s.pl.forEach(p => { if (p.race < 0) G.setRace(p, p.opt[0]); p.rd = 0; }); s.ph = 'prep'; s.tm = 45; if (G.onPrep) G.onPrep(); } return; }
    s.pl.forEach(p => { if (p.wait > 0) p.wait -= dt; });
    if (s.ph === 'prep') { s.tm -= dt; s.pl.forEach(p => { if (p.bot && !p.rd && (!(p.wait > 0) || s.tm < 3) && s.tm < (s.wave ? 32 : 42)) { if (s.wave > 1 && s.dl !== 1) L.aiSend(G, p, s.mode === 'war' ? .22 : .1); L.ai(G, p); p.rd = 1; } }); if (s.tm <= 0 || s.pl.every(p => p.rd)) start(); return; }
    s.bt += dt;
    if (s.dl === 2) { step1(G.f[DU], DU, dt); G.f[DU] = G.f[DU].filter(e => e.al); if (s.bt > 90 || [0, 1].some(t => !G.f[DU].some(e => e.side === t))) duelEnd(); return; }
    for (let i = 0; i < G.f.length; i++) step1(G.f[i], i, dt);
    s.teams.forEach((T, t) => T.ks.forEach((id, i) => { T.kc[i] -= dt; if (T.kc[i] > 0) return; // 왕 앞에 적이 오면 왕이 스스로 쓰고, AI만 있는 편은 밀리는 길을 도움
      const kf = N + t; if (G.f[kf].filter(e => e.side && e.x < 14).length) kcast(T, t, i, kf);
      else if (s.pl.every(p => p.team !== t || p.bot) && s.bt > 6) { const w = s.pl.findIndex((p, j) => p.team === t && G.f[j].some(e => e.side) && G.f[j].filter(e => !e.side).length < p.un.length * .6); if (w >= 0) kcast(T, t, i, w); } }));
    s.teams.forEach((T, i) => { const k = G.f[N + i].find(e => e.king); if (k) T.hp = Math.max(0, k.hp); });
    G.f = G.f.map(f => f.filter(e => e.al || e.king));
    if (s.teams.some(t => t.hp <= 0)) { s.over = 1; s.win = s.mode === 'hold' ? -1 : (s.teams[0].hp <= 0 ? 1 : 0); return; }
    s.pl.forEach((p, i) => { // 라인을 정리한 군단은 왕을 도우러 감
      const f = G.f[i], th = G.f[N + p.team]; if (!f.some(e => e.side) && f.length && th.some(e => e.side)) { f.forEach((e, j) => { e.x = 4 + Math.min(4, (e.x - L.GX) * .4); e.tg = null; th.push(e); }); G.f[i] = []; ev('t', i); }
    });
    if (s.ek && s.wave < L.MAXWAVE) { const k = G.f[N + 1].find(e => e.king); if (k) { if (k.hp < k.max * L.EKF) { k.hp = k.max * L.EKF; k.al = 1; } s.ek.h = Math.min(s.ek.h, k.hp / k.max); } }
    if (s.ek && s.wave === L.MAXWAVE) { 
      const hall = G.f[N], m = L.scale(50) * L.DIFF[s.diff].m, rise = q => { for (let i = 0; i <= N; i++) { G.dead[i].splice(0).forEach(o => { o.al = 1; o.hp = o.max * q; o.dotT = o.st = 0; o.tg = null; o.rv = 0; o.x = 3 + Math.random() * 3; if (!hall.includes(o)) hall.push(o); }); } };
      if (!s.ek.fin && (s.bt > 45 || G.f.slice(0, N).every(f => !f.some(e => e.side)))) { // 모든 군단이 왕 앞에 모이고 적 왕이 나온다
        s.ek.fin = 1; for (let i = 0; i < N; i++) { G.f[i].forEach(e => { if (!e.side) { e.x = 4 + Math.min(5, (e.x - L.GX) * .45); e.hp = e.max; } e.tg = null; hall.push(e); }); G.f[i] = []; } rise(1);
        const e = ent(D[L.EK], 1, L.W - 4, L.H / 2, m, -1); e.max = D[L.EK].hp * m * L.EKB[0] * Math.pow(N, .85); e.hp = e.h0 = e.max * s.ek.h; e.dmg = D[L.EK].dmg * m * L.EKB[1]; e.D = Object.assign({}, D[L.EK], { spd: 2.2, fx: { splash: 2.4, siege: -.6 } }); e.al = 1; e.ekb = 1; e.ph = 0; e.bt = 0; e.t0 = s.bt; e.dm = e.dmg; e.bl = 0; hall.push(e); ev('E', N, 0); }
      const b = hall.find(e => e.ekb);
      if (b && b.al) { b.hp = Math.max(b.hp, b.h0 * (1 - (s.bt - b.t0) / L.EKT), 1); s.ek.h = b.hp / b.max; const q = [.75, .5, .25][b.ph], T = s.bt - b.t0; // 2분 전에는 쓰러지지 않는다. 그동안 30초마다 쓰러진 병사가 일어나고, 그 뒤로는 보스가 점점 세진다
        b.dmg = b.dm * (1 + Math.max(0, T - L.EKT) / 40); if (b.bl < 4 && T > (b.bl + 1) * 30) { b.bl++; if (G.dead.some(d => d.length)) { rise(.8); ev('E', N, -1); } }
        if (q && b.hp < b.h0 * q && T > 25 + b.ph * 30) { b.ph++; b.dm *= 1.15; for (let j = 0; j < 5 + N * 2; j++) { const e = ent(D[56 + ((s.seed + b.ph * 7) % 10) * 4 + j % 3], 1, Math.min(L.W, b.x + 2 + Math.random() * 2), .5 + j % L.H, m * L.EKB[2], -1); e.al = 1; e.bt = 0; hall.push(e); } ev('E', N, b.ph); } }
      else if (s.ek.fin) { s.ek.h = 0; s.ek.fin = 2; }
      if (s.ek.fin < 2) return; G.f.forEach(f => f.forEach(e => { if (e.side) e.al = 0; })); return end(); }
    if (G.f.every((f, i) => (s.ek && i === N + 1 && s.bt > 40) || !f.some(e => e.side))) end();
  };
  G.snap = since => ({
    s: { mode: s.mode, draft: s.draft, diff: s.diff, wave: s.wave, seed: s.seed, ek: s.ek ? +s.ek.h.toFixed(3) : null, fin: s.ek ? s.ek.fin : 0, dl: s.dl || 0, ph: s.ph, tm: Math.max(0, Math.ceil(s.tm)), over: s.over, win: s.win, sp: s.sp, teams: s.teams.map(t => ({ hp: Math.round(t.hp), max: Math.round(t.max), up: t.up, dw: t.dw || 0, ks: t.ks, kc: t.kc.map(k => Math.max(0, Math.ceil(k))), of: t.of >= 0 ? t.pool.slice(t.of * 3, t.of * 3 + 3) : null, on: t.of })) },
    pl: s.pl.map(p => ({ i: p.i, name: p.name, bot: p.bot, ai: p.ai, team: p.team, race: p.race, opt: p.opt, ros: p.ros, gst: p.gst, gr: p.gr, gold: Math.floor(p.gold), cry: p.cry, inc: p.inc, work: p.work, un: p.un, rd: p.rd, kills: p.kills, leak: p.leak, sent: p.sent, q: p.q.reduce((o, d) => { o[d] = (o[d] || 0) + 1; return o; }, {}), out: p.out, gear: p.gear, ci: p.ci, cg: p.cg, lc: p.lc || 0, rr: p.rr, dmg: Math.round(p.dmg), lg: p.lg || 0 })),
    f: G.f.map(f => f.filter(e => e.al || e.king).map(e => [e.id, e.d, e.side, +e.x.toFixed(2), +e.y.toFixed(2), Math.max(0, Math.round(e.hp / e.max * 100)), e.t, (e.a > 0 ? 1 : 0) | (e.sl > 0 ? 2 : 0) | (e.st > 0 ? 4 : 0) | (e.dotT > 0 ? 8 : 0) | (e.tg && e.tg.al && e.cd < .34 && !(e.st > 0) && Math.hypot(e.tg.x - e.x, e.tg.y - e.y) <= e.D.rng + (e.tg.D.sz + e.D.sz - 2) * .3 + .25 ? 16 : 0) | ((e.fc == null ? e.side : e.fc) ? 32 : 0) | (e.sh > 0 || e.invT > 0 ? 64 : 0) | (e.bfT > 0 || e.hsT > 0 ? 128 : 0) | (e.wkT > 0 ? 256 : 0), e.u || 0, e.af || 0, e.side || e.cs > 1e8 ? -1 : Math.max(0, Math.min(100, Math.round(100 - e.cs / L.SK[e.d][2] * 100)))])),
    ev: G.ev.filter(e => e[0] > (since || 0)), es: G.es });
  G.save = () => JSON.stringify(s);
  return G;
};
L.SAY = ['도와줘!', '용병 보내자', '이번 라운드 위험해', '골드 좀 줘', '잘했어!', '준비됐어?'];
// 자동 플레이: 빈자리와 나간 사람을 대신함
L.ai = (G, p) => {
  const s = G.s, n = s.wave + 1, D = L.D; let guard = 80;
  const want = Math.min(32, Math.floor(n * 1.2)); let wb = p.gold * (n < 34 ? .32 : 0);
  while (p.work < want && L.workCost(p.work) <= wb) { wb -= L.workCost(p.work); if (!G.cmd(p.i, { t: 'work' })) break; }
  const spot = r => { const xs = [[8, 9, 7], [4, 3, 5, 2], [3, 4, 2, 1], [7, 8, 6]][r]; for (const x of xs.concat([6, 5, 4, 3, 2, 1, 0, 7, 8, 9, 10])) for (const y of [3, 4, 2, 5, 1, 6, 0, 7]) if (!p.un.some(u => u.x === x && u.y === y)) return [x, y]; };
  const val = [0, 0, 0, 0]; p.un.forEach(u => val[D[u.d].role] += u.sp);
  const goal = [.34, .3, .14, .22];
  while (guard--) {
    const sum = val.reduce((a, b) => a + b, 1); let r = 0, m = -9; for (let k = 0; k < 4; k++) { const d = goal[k] - val[k] / sum - (k === 3 && n < 4 ? 1 : 0) - (k === 2 && n < 2 ? 1 : 0); if (d > m) { m = d; r = k; } }
    const own = p.un.filter(u => D[u.d].role === r && u.t < L.TOP).sort((a, b) => a.t - b.t), u = own[0];
    const g0 = p.gold; if (u && p.un.filter(q => D[q.d].role === r).length >= [7, 7, 5, 4][r]) { if (!G.cmd(p.i, { t: 'up', id: u.id })) break; }
    else { const q = spot(r), gj = p.gst.findIndex(d => D[d].role === r && D[d].cost <= p.gold), gi = gj >= 0 && p.un.length > 3 && Math.random() < .35 ? gj + 4 : r; if (!q || !G.cmd(p.i, { t: 'build', s: gi, x: q[0], y: q[1] })) break; }
    val[r] += g0 - p.gold;
  }
  const T = s.teams[p.team]; let k = 14;
  while (k--) { const kw = Math.min(L.KMAX, Math.floor(n / 4)), ki = T.hp < T.max * .5 && T.up[2] < 5 ? 2 : T.up[1] <= T.up[0] ? 1 : 0; if (T.up[ki] < kw && Math.random() < .5) { if (G.cmd(p.i, { t: 'king', i: ki })) continue; break; } const g = [0, 2, 3, 1, 5, 4].sort((a, b) => p.gear[a] - p.gear[b])[0]; if (!G.cmd(p.i, { t: 'gear', i: g })) break; }
};
// 용병에 쓸 돈을 먼저 떼어 보낸다
L.aiSend = (G, p, rate) => { const s = G.s, n = s.wave + 1; let b = p.gold * rate, k = 12; while (k-- && b >= 20) { const o = L.MERC.filter(i => L.D[i].cost <= b && L.MTR[L.D[i].mt] <= n); if (!o.length) break; const i = o[Math.max(0, o.length - 1 - Math.floor(Math.random() * 4))]; if (!G.cmd(p.i, { t: 'send', m: L.MERC.indexOf(i) })) break; b -= L.D[i].cost; }
};
})(typeof window !== 'undefined' ? window : globalThis);
