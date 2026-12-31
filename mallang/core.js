/* 말랑숲 대소동 - 게임 규칙 (화면과 분리: 브라우저와 Node 양쪽에서 실행)
   세 가지 퍼즐 모두 같은 모양의 판(Board)을 쓴다: act(명령) → 일어난 일 목록, progress() 0~1, snap() 상대 화면용 요약 */
(function (root) {
  'use strict';
  const rngOf = seed => { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.int = n => Math.floor(f() * n); f.pick = a => a[f.int(a.length)]; f.mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = f.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };

  const KINDS = ['pang', 'pair', 'train'];
  const KNAME = { pang: '말랑 팡팡', pair: '짝꿍 잇기', train: '별빛 열차' };

  // 방해 4종, 도움 4종. 효과는 퍼즐마다 조금씩 다르다
  const ITEMS = {
    ice: { atk: 1, name: '꽁꽁 얼음', ms: 7000, d: { pang: '친구 6칸을 얼려요', pair: '타일 6개를 얼려요', train: '승객 5명을 얼려요' } },
    cloud: { atk: 1, name: '먹구름', ms: 7000, d: { pang: '판 일부를 가려요', pair: '판 일부를 가려요', train: '판 일부를 가려요' } },
    mix: { atk: 1, name: '뒤죽박죽', ms: 0, d: { pang: '판을 뒤섞어요', pair: '남은 타일을 뒤섞어요', train: '승객 자리를 뒤섞어요' } },
    prank: { atk: 1, name: '장난 상자', ms: 0, d: { pang: '별먼지 4칸을 더해요', pair: '타일 한 쌍을 더해요', train: '대기 자리 2칸을 막아요' } },
    look: { name: '돋보기', ms: 12000, d: { pang: '좋은 수를 알려 줘요', pair: '맞는 짝을 알려 줘요', train: '태울 친구를 알려 줘요' } },
    shield: { name: '별 방패', ms: 0, d: { pang: '방해를 한 번 막아요', pair: '방해를 한 번 막아요', train: '방해를 한 번 막아요' } },
    clean: { name: '맑음 물약', ms: 0, d: { pang: '방해를 풀고 별먼지 2칸 청소', pair: '방해를 풀고 한 쌍 제거', train: '방해를 풀고 대기 자리 비우기' } },
    hammer: { name: '별 망치', ms: 0, d: { pang: '별먼지 5칸을 깨요', pair: '짝 두 쌍을 바로 없애요', train: '지금 열차를 가득 태워요' } },
    junk: { atk: 1, name: '블럭 추가', ms: 0, d: {} } // 콤보 공격: 5번 이을 때마다 상대 판에 할 일을 보탠다
  };
  const ATK = ['ice', 'cloud', 'mix', 'prank'], AID = ['look', 'shield', 'clean', 'hammer'];

  // 주인공 6명 + 이야기를 끝내면 열리는 1명. 능력은 작게: 실력 차이를 뒤집지 않는 정도
  const HEROES = [
    { id: 'danpung', name: '단풍', kind: '레서판다', p: '내가 건 방해가 25% 오래가요', col: '#e8583a' },
    { id: 'pong', name: '퐁이', kind: '아기 펭귄', p: '얼음 방해에 걸리지 않아요', col: '#4f95d8' },
    { id: 'kong', name: '콩이', kind: '햄스터', p: '아이템 게이지가 조금 빨라요', col: '#f0a92c' },
    { id: 'bori', name: '보리', kind: '고슴도치', p: '별 방패 하나를 들고 시작해요', col: '#8a5cc0' },
    { id: 'ikki', name: '이끼', kind: '개구리', p: '나에게 걸린 방해가 30% 빨리 풀려요', col: '#6aaf3d' },
    { id: 'mochi', name: '모찌', kind: '토끼', p: '돋보기가 두 배 오래가요', col: '#e8718d' },
    { id: 'cloudking', name: '먹구름 대왕', kind: '구름', p: '먹구름이 더 넓게 퍼져요', col: '#5a5488', lock: 1 }
  ];

  // 필살기: 퍼즐을 풀어 천천히 채우는 캐릭터 고유 기술 (f: 상대가 있을 때 거는 방해)
  const ULT = {
    danpung: { name: '불꽃 응원', d: '바로 피버! 크게 풀려요', z: 2, c: 1.35 }, pong: { name: '얼음 파도', d: '내 방해를 녹이고 상대를 얼려요', f: 'ice', z: 2, c: 1.25 }, kong: { name: '볼주머니', d: '아이템을 바로 꺼내요', z: 0, c: .62 }, bori: { name: '가시 갑옷', d: '방패를 얻고 크게 풀어요', z: 2, c: 1.25 },
    ikki: { name: '단비', d: '방해를 씻고 5초 막고 크게 풀어요', z: 2, c: 1.15 }, mochi: { name: '번뜩임', d: '돋보기를 켜고 크게 풀어요', z: 2, c: 1.5 }, cloudking: { name: '먹구름 폭풍', d: '상대를 가리고 크게 풀어요', f: 'cloud', z: 2, c: 1.1 }
  };
  const JUNK = { pang: 6, pair: 5, train: 3 }; // 한 판에 받을 수 있는 콤보 공격 횟수
  const VOLLEY = 5; // 이만큼 이어 풀 때마다 콤보 공격
  const FEVER = 8; // 이만큼 이어 풀면 피버

  // 대전은 게이지 한 번에 방해와 도움을 모두 얻으므로 조금 천천히 찬다
  const SLOW = .74, HALF = .5; // HALF: 아이템이 생기는 빈도(모든 방식 공통)
  class Board {
    constructor(kind, o) {
      this.kind = kind; this.o = o; this.r = rngOf(o.seed || 1); this.hero = o.hero || ''; this.w = o.w; this.h = o.h; this.id = 0;
      this.fx = { ice: 0, iceAt: [], cloud: 0, cloudAt: [], look: 0, lock: 0, safe: 0, fever: 0, gold: 0, goldT: 0, shield: this.hero === 'bori' ? 1 : 0 };
      this.gauge = 0; this.offers = []; this.shots = []; this.volley = 0; this.junks = 0; this.gap = 0; this.fireAt = 0; this.combo = 0; this.comboAt = -1e9; this.moves = 0; this.best = 0; this.rate = 1; this.uv = 0; this.fevers = 0; this.qn = 0;
    }
    in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    iced(i, now) { return this.fx.ice > now && this.fx.iceAt.includes(i); }
    done() { return this.progress() >= 1; }
    get un() { return this.need * 3.2 * ((ULT[this.hero] || {}).c || 1); }
    // 대전: 게이지가 차면 방해는 저절로 나가고(fire), 도움은 두 개까지 모아 두고 눌러 쓴다. 협동전·기록 도전: 도움 둘 중 하나를 고른다
    get choose() { return !!(this.o.coop || this.o.solo); }
    charge(n) {
      if (this.o.noItems) return 0; this.uv = Math.min(this.un, this.uv + n);
      this.gauge += n * HALF * (this.hero === 'kong' ? this.choose ? 1.15 : 1.05 : 1) * this.rate * (this.choose ? 1 : SLOW); let got = 0;
      if (!this.choose) { while (this.gauge >= this.need) { this.gauge -= this.need; if (this.shots.length < 4) this.shots.push(this.r.pick(this.foe === 'pong' ? ATK.filter(k => k !== 'ice') : ATK)); if (this.offers.length < 3) this.offers.push([this.r.pick(AID)]); got = 1; } return got; }
      while (this.gauge >= this.need && this.offers.length < 2) { this.gauge -= this.need; this.offers.push(this.o.coop ? this.r.mix(AID.slice()).slice(0, 2) : this.o.solo ? this.r.mix(AID.filter(k => k !== 'shield')).slice(0, 2) : []); got = 1; }
      if (this.offers.length >= 2) this.gauge = Math.min(this.gauge, this.need);
      return got;
    }
    // 지금 써도 아무 일도 안 일어나는 도움인지 (쓰면 아까우니 남겨 둔다)
    idle(k, now) { const f = this.fx; return k === 'shield' ? f.shield >= 2 : k === 'clean' && this.kind === 'train' ? !this.wait.length && !(f.ice > now || f.cloud > now || f.lock > now) : false; }
    // 셋째 도움이 생기면 버리지 않고 먼저 얻은 쓸모 있는 것부터 저절로 쓴다. 돌려주는 값: 쓸 칸(-1이면 없음)
    spill(now) { if (this.choose || this.offers.length < 3) return -1; const j = this.offers.findIndex(([k]) => !this.idle(k, now)); return j < 0 ? 0 : j; }
    // 모아 둔 방해를 쏠 때가 됐으면 돌려준다. 상대가 방금 당해 안 통하는 동안은 기다린다
    fire(now, safe) {
      if (!this.shots.length) return ''; if (!this.fireAt) this.fireAt = now + 900; if (now < this.fireAt || safe) return ''; this.fireAt = 0;
      return this.shots.shift();
    }
    // 필살기가 가득 차면 잠깐 뒤 저절로 나간다. 상대에게 안 통하는 동안(safe)이나 친구를 기다릴 때(hold)는 조금 미룬다
    ready(now, safe) { if (this.uv < this.un) { this.ultAt = 0; return 0; } if (!this.ultAt) this.ultAt = now + 900; return now >= this.ultAt && !(safe && ULT[this.hero].f) && !(this.hold && now < this.ultAt + 6000); }
    chain(now, gap) { this.combo = now - this.comboAt < gap ? this.combo + 1 : 1; this.comboAt = now; this.gap = Math.min(gap, 6000); if (!this.choose && !this.o.noItems && this.combo % VOLLEY === 0) this.volley = Math.min(3, this.combo / VOLLEY); this.best = Math.max(this.best, this.combo); this.qn++; if (this.combo % FEVER === 0 && this.fx.fever < now) this.heat(now, 6000); return this.combo; }
    heat(now, ms) { this.fx.fever = Math.max(now, this.fx.fever) + ms; this.fevers++; }
    // 황금 친구: 9초 안에 판에서 없애면 아이템 게이지가 가득 찬다
    gild(now, r) { const L = this.live().filter(i => !this.g[i].s); if (!L.length) return 0; this.fx.gold = this.g[(r || this.r).pick(L)].id; this.fx.goldT = now + 9000; return 1; }
    took(now) { const f = this.fx; if (!f.gold) return 0; if (f.goldT < now) { f.gold = 0; return 0; } if (this.g.some(p => p && p.id === f.gold)) return 0; f.gold = 0; this.charge(this.need / this.rate / (this.choose ? 1 : SLOW)); return 1; }
    ult(now, foe) { // 돌려주는 값: 내 판에 일어난 일과 상대에게 걸 방해
      if (this.uv < this.un) return null; this.uv = 0; const f = this.fx, h = this.hero, atk = foe && ULT[h].f, z = ULT[h].f && !foe ? 2 : ULT[h].z, ev = [{ t: 'ult' }];
      if (h === 'danpung') this.heat(now, 8000); else if (h === 'pong') f.ice = f.cloud = f.lock = 0; else if (h === 'kong') { if (!this.choose || this.offers.length < 2) { this.gauge += this.need; this.charge(0); } } else if (h === 'bori') f.shield = Math.min(2, f.shield + 1); else if (h === 'ikki') { f.ice = f.cloud = f.lock = 0; f.safe = Math.max(f.safe, now + 5000); } else if (h === 'mochi') f.look = Math.max(now, f.look) + 9000;
      return { ev: ev.concat(z > 1 ? this.smash(now) : z ? this.tidy(now) : []), atk: atk || '' };
    }
    // 방해를 받음. 방패가 있거나 방금 당했으면 막힌다 (연달아 걸려 아무것도 못 하는 일을 막음)
    hit(k, seed, now, long, wide) {
      const f = this.fx; if (k === 'junk' && (f.jsafe > now || this.junks >= JUNK[this.kind])) return [{ t: 'miss', k }]; if (f.shield > 0) { f.shield--; return [{ t: 'block', k }]; }
      if (k === 'junk') { const ev = this.junk(rngOf(seed), Math.max(1, Math.min(3, long | 0))); if (!ev.length) return [{ t: 'miss', k }]; f.jsafe = now + (this.kind === 'train' ? 9000 : 5000); this.junks++; return ev; } if (f.safe > now) return [{ t: 'miss', k }];
      if (k === 'ice' && this.hero === 'pong') return [{ t: 'immune', k }];
      const r = rngOf(seed), ms = ITEMS[k].ms * (long || 1) * (this.hero === 'ikki' ? .7 : 1); f.safe = now + Math.max(3500, ms + 300);
      if (k === 'ice') { f.iceAt = r.mix(this.live()).slice(0, this.kind === 'train' ? 5 : 6); f.ice = now + ms; return [{ t: 'ice', at: f.iceAt }]; }
      if (k === 'cloud') { const c = [], cw = Math.ceil(this.w * (wide ? .7 : .55)), ch = Math.ceil(this.h * (wide ? .52 : .42)); const x = r.int(this.w - cw + 1), y = r.int(this.h - ch + 1); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) c.push((y + j) * this.w + x + i); f.cloudAt = c; f.cloud = now + ms; return [{ t: 'cloud' }]; }
      if (k === 'mix') return this.mix(r);
      return this.prank(r, now);
    }
    // 도움 아이템을 내게 씀
    aid(k, now) {
      const f = this.fx;
      if (k === 'look') { f.look = Math.max(now, f.look) + ITEMS.look.ms * (this.hero === 'mochi' ? 2 : 1); return [{ t: 'look' }]; }
      if (k === 'shield') { f.shield = Math.min(2, f.shield + 1); return [{ t: 'shield' }]; }
      if (k === 'clean') { f.ice = f.cloud = f.lock = 0; return [{ t: 'clean' }].concat(this.tidy(now)); }
      return [{ t: 'hammer' }].concat(this.smash(now));
    }
  }

  // ───────── 1. 말랑 팡팡: 같은 친구 셋을 나란히 놓아 터뜨리고, 바닥의 별먼지를 모두 닦으면 승리 ─────────
  class Pang extends Board {
    constructor(o) {
      super('pang', Object.assign({ w: 8, h: 8, colors: 6 }, o)); this.need = 34;
      const n = this.w * this.h; this.hole = new Array(n).fill(0); (this.o.holes || []).forEach(i => this.hole[i] = 1);
      this.g = new Array(n).fill(null); this.dust = new Array(n).fill(0);
      for (let i = 0; i < n; i++) if (!this.hole[i]) { let k; do k = this.r.int(this.o.colors); while (this.run(i, k)); this.g[i] = this.mk(k); }
      const cells = this.r.mix(this.live()); cells.slice(0, this.o.dust || 28).forEach((i, q) => this.dust[i] = q < (this.o.thick || 0) ? 2 : 1); this.total = this.left();
      if (!this.moves_().length) this.reroll();
    }
    mk(k, s) { return { id: ++this.id, k, s: s || '' }; }
    run(i, k) { const x = i % this.w, y = i / this.w | 0, q = (a, b) => this.in(a, b) && this.g[b * this.w + a] && this.g[b * this.w + a].k === k; return (q(x - 1, y) && q(x - 2, y)) || (q(x, y - 1) && q(x, y - 2)); }
    live() { const a = []; for (let i = 0; i < this.g.length; i++) if (!this.hole[i] && this.g[i]) a.push(i); return a; }
    left() { return this.dust.reduce((a, b) => a + b, 0); }
    progress() { return this.total ? Math.max(0, Math.min(1, 1 - this.left() / this.total)) : 1; }
    find() { // 나란한 3개 이상 묶음
      const G = this.g, W = this.w, H = this.h, runs = [];
      const scan = (n, m, at, d) => { for (let a = 0; a < n; a++) { let s = 0; for (let b = 1; b <= m; b++) { const p = G[at(a, s)], c = b < m ? G[at(a, b)] : null; if (b < m && p && c && p.k >= 0 && p.k === c.k) continue; if (p && p.k >= 0 && b - s >= 3) { const q = []; for (let t = s; t < b; t++) q.push(at(a, t)); runs.push({ d, q, k: p.k }); } s = b; } } };
      scan(H, W, (a, b) => a * W + b, 'h'); scan(W, H, (a, b) => b * W + a, 'v'); return runs;
    }
    swapOk(a, b) { const W = this.w; if (!(Math.abs(a % W - b % W) + Math.abs((a / W | 0) - (b / W | 0)) === 1)) return 0; const G = this.g; if (!G[a] || !G[b]) return 0; if (G[a].s === 'c' || G[b].s === 'c' || (G[a].s && G[b].s)) return 1;[G[a], G[b]] = [G[b], G[a]]; const ok = this.at(a) || this.at(b);[G[a], G[b]] = [G[b], G[a]]; return ok ? 1 : 0; }
    at(i) { const G = this.g, W = this.w, x = i % W, y = i / W | 0, k = G[i] && G[i].k; if (k == null || k < 0) return 0; const n = (dx, dy) => { let c = 0, a = x + dx, b = y + dy; while (this.in(a, b) && G[b * W + a] && G[b * W + a].k === k) { c++; a += dx; b += dy; } return c; }; return n(1, 0) + n(-1, 0) >= 2 || n(0, 1) + n(0, -1) >= 2; }
    moves_() { const m = []; for (let i = 0; i < this.g.length; i++) { if (i % this.w < this.w - 1 && this.swapOk(i, i + 1)) m.push([i, i + 1]); if (i + this.w < this.g.length && this.swapOk(i, i + this.w)) m.push([i, i + this.w]); } return m; }
    area(i, s) { const W = this.w, x = i % W, y = i / W | 0, q = []; for (let j = 0; j < this.g.length; j++) { const a = j % W, b = j / W | 0; if (s === 'h' ? b === y : s === 'v' ? a === x : s === 'x' ? a === x || b === y : Math.abs(a - x) <= (s === 'B' ? 2 : 1) && Math.abs(b - y) <= (s === 'B' ? 2 : 1)) if (!this.hole[j]) q.push(j); } return q; }
    act(c, now) {
      const { a, b } = c, G = this.g; if (this.done() || !this.swapOk(a, b) || this.iced(a, now) || this.iced(b, now)) return [{ t: 'bad', a, b, ice: this.iced(a, now) || this.iced(b, now) }];
      this.moves++; const ev = [{ t: 'swap', a, b }];[G[a], G[b]] = [G[b], G[a]]; const A = G[a], B = G[b]; let first = null;
      if (A.s === 'c' || B.s === 'c') { const C = A.s === 'c' ? A : B, O = C === A ? B : A; first = new Set([a, b]); if (O.s === 'c') this.live().forEach(i => first.add(i)); else this.live().forEach(i => { if (G[i].k === O.k) { first.add(i); if (O.s && O.s !== 'c' && !G[i].s) G[i].s = O.s; } }); C.s = ''; C.used = 1; }
      else if (A.s && B.s) { const s = A.s === 'b' && B.s === 'b' ? 'B' : 'x'; first = new Set([a, b]); this.area(b, s).forEach(i => first.add(i)); if (s === 'x' && (A.s === 'b' || B.s === 'b')) [-1, 1].forEach(d => { const x = b % this.w + d; if (x >= 0 && x < this.w) this.area((b / this.w | 0) * this.w + x, 'v').forEach(i => first.add(i)); const y = (b / this.w | 0) + d; if (y >= 0 && y < this.h) this.area(y * this.w + b % this.w, 'h').forEach(i => first.add(i)); }); A.s = B.s = ''; }
      return ev.concat(this.settle(first, [b, a], now));
    }
    settle(first, prefer, now) {
      const G = this.g, ev = []; let round = 0;
      while (round < 40) {
        const kill = new Set(first || []), make = []; first = null;
        const runs = this.find(), used = new Set();
        for (const u of runs) { // 특별 친구 만들기: 5개 일자=무지개, ㄱㅜ=폭탄, 4개=줄 지우기
          if (used.has(u)) continue; const cr = runs.find(v => v !== u && v.d !== u.d && v.k === u.k && v.q.some(i => u.q.includes(i))); const all = cr ? [...new Set([...u.q, ...cr.q])] : u.q; all.forEach(i => kill.add(i)); used.add(u); cr && used.add(cr);
          const s = Math.max(u.q.length, cr ? cr.q.length : 0) >= 5 ? 'c' : cr ? 'b' : u.q.length === 4 ? (u.d === 'h' ? 'v' : 'h') : ''; if (!s) continue;
          const at = (round === 0 && (prefer || []).find(i => all.includes(i))) || (cr ? u.q.find(i => cr.q.includes(i)) : u.q[u.q.length >> 1]); const p = at != null ? at : u.q[1]; if (!make.some(m => m.i === p)) make.push({ i: p, k: u.k, s });
        }
        if (!kill.size) break; round++;
        const boom = [], q = [...kill]; while (q.length) { const i = q.pop(), p = G[i]; if (!p || !p.s || p.fired) continue; p.fired = 1; boom.push({ i, s: p.s }); const ar = p.s === 'c' ? this.live().filter(j => G[j].k === p.k || G[j].k === this.o.colors - 1) : this.area(i, p.s); ar.forEach(j => { if (!kill.has(j)) { kill.add(j); q.push(j); } }); }
        const gone = [], wiped = []; for (const i of kill) { if (!G[i]) continue; gone.push({ i, id: G[i].id, k: G[i].k }); if (this.dust[i] > 0) { this.dust[i]--; wiped.push(i); } G[i] = null; }
        const born = make.map(m => { G[m.i] = this.mk(m.s === 'c' ? -1 : m.k, m.s); return { i: m.i, p: Object.assign({}, G[m.i]) }; });
        const fall = this.drop(); const combo = this.chain(now, round > 1 ? 1e9 : 3500); const item = this.charge(gone.length * (1 + Math.min(1, (round - 1) * .25)));
        ev.push({ t: 'pop', gone, wiped, born, boom, fall, round, combo, item });
      }
      if (!this.done() && !this.moves_().length) ev.push(...this.reroll()); return ev;
    }
    drop() { // 빈칸을 채움. 구멍 난 칸은 건너뛴다
      const G = this.g, W = this.w, fall = []; for (let x = 0; x < W; x++) { let y = this.h - 1, up = 0; for (; y >= 0; y--) { const i = y * W + x; if (this.hole[i] || G[i]) continue; let z = y - 1; while (z >= 0 && !G[z * W + x]) z--; if (z >= 0) { const f = z * W + x; G[i] = G[f]; G[f] = null; fall.push({ id: G[i].id, from: f, to: i }); } else { up++; G[i] = this.mk(this.r.int(this.o.colors)); fall.push({ id: G[i].id, k: G[i].k, from: -up, to: i }); } } } return fall;
    }
    reroll(r) { r = r || this.r; const L = this.live(); for (let t = 0; t < 200; t++) { const p = r.mix(L.map(i => this.g[i])); L.forEach((i, q) => this.g[i] = p[q]); if (t > 150) L.forEach(i => { if (!this.g[i].s) this.g[i].k = r.int(this.o.colors); }); if (!this.find().length && this.moves_().length) break; } return [{ t: 'mix', at: L.map(i => ({ i, id: this.g[i].id })) }]; }
    mix(r) { return this.reroll(r); }
    junk(r, n) { const e = r.mix(this.live().filter(i => !this.dust[i])).slice(0, 2 + n); e.forEach(i => this.dust[i] = 1); return e.length ? [{ t: 'dust', at: e }] : []; }
    prank(r) { const e = r.mix(this.live().filter(i => !this.dust[i])).slice(0, 4); e.forEach(i => this.dust[i] = 1); return [{ t: 'dust', at: e }]; }
    wipe(n, now) { const at = this.r.mix(this.live().filter(i => this.dust[i])).slice(0, n); if (!at.length) return []; return this.settle(new Set(at), [], now); }
    tidy(now) { return this.wipe(2, now); }
    smash(now) { return this.wipe(5, now); }
    value(m) { const G = this.g;[G[m[0]], G[m[1]]] = [G[m[1]], G[m[0]]]; let v = 0; const s = new Set(); this.find().forEach(u => { u.q.forEach(i => s.add(i)); v += u.q.length > 3 ? 4 : 0; }); m.forEach(i => { const p = G[i]; if (p && p.s) { const ar = p.s === 'c' ? this.live().slice(0, 12) : this.area(i, p.s); if (s.has(i) || p.s === 'c' || (G[m[0]].s && G[m[1]].s)) ar.forEach(j => s.add(j)); } }); s.forEach(i => v += this.dust[i] ? 4 : .6); s.forEach(i => { if (G[i] && G[i].s) v += 3; });[G[m[0]], G[m[1]]] = [G[m[1]], G[m[0]]]; return v; }
    hint(now) { let b = null, bv = -1; for (const m of this.moves_()) { if (this.iced(m[0], now) || this.iced(m[1], now)) continue; const v = this.value(m); if (v > bv) { bv = v; b = m; } } return b ? { a: b[0], b: b[1] } : null; }
    ai(r, lv, now) { const m = this.moves_().filter(q => !this.iced(q[0], now) && !this.iced(q[1], now)); if (!m.length) return null; const seen = r.mix(m).slice(0, [3, 6, 14, 99][lv]); let b = seen[0], bv = -1; seen.forEach(q => { const v = this.value(q); if (v > bv) { bv = v; b = q; } }); return { a: b[0], b: b[1] }; }
    snap() { return this.g.map((p, i) => this.hole[i] ? '#' : p ? (p.s === 'c' ? 'c' : String.fromCharCode(48 + p.k + (p.s ? 10 : 0))) : '.').join('') + '|' + this.dust.join(''); }
  }

  // ───────── 2. 짝꿍 잇기: 같은 그림 둘을, 두 번 이하로 꺾이는 빈 길로 이어 없앤다 ─────────
  class Pair extends Board {
    constructor(o) {
      super('pair', Object.assign({ w: 8, h: 8, kinds: 16 }, o)); this.need = 22; const n = this.w * this.h; this.hole = new Array(n).fill(0); (this.o.holes || []).forEach(i => this.hole[i] = 1);
      const L = []; for (let i = 0; i < n; i++) if (!this.hole[i]) L.push(i); if (L.length % 2) this.hole[L.pop()] = 1; const f = []; for (let i = 0; i < L.length / 2; i++) { const k = i % this.o.kinds; f.push(k, k); } this.r.mix(f); this.g = new Array(n).fill(null); L.forEach((i, q) => this.g[i] = { id: ++this.id, k: f[q] }); this.total = L.length; if (!this.pairs(1).length) this.mix(this.r);
    }
    live() { const a = []; this.g.forEach((p, i) => p && a.push(i)); return a; }
    progress() { return Math.max(0, 1 - this.live().length / this.total); }
    path(a, b) { // 판 바깥 한 칸까지 지나갈 수 있음
      const W = this.w + 2, H = this.h + 2, c = i => [i % this.w + 1, (i / this.w | 0) + 1], [bx, by] = c(b), [ax, ay] = c(a), free = (x, y) => x === 0 || y === 0 || x === W - 1 || y === H - 1 || !this.g[(y - 1) * this.w + x - 1];
      const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = new Uint8Array(W * H * 4).fill(9), q = []; D.forEach((_, d) => q.push([ax, ay, d, 0, null]));
      for (let turn = 0, cur = q; turn <= 2; turn++) { const nx = []; for (const s of cur) { let [x, y, d] = s, prev = { x, y, p: s[4] }; for (;;) { x += D[d][0]; y += D[d][1]; if (x < 0 || y < 0 || x >= W || y >= H) break; if (x === bx && y === by) { const out = [[x - 1, y - 1]]; for (let p = prev; p; p = p.p) out.push([p.x - 1, p.y - 1]); return out.reverse(); } if (!free(x, y)) break; const k = (y * W + x) * 4 + d; if (best[k] <= turn) break; best[k] = turn; for (let e = 0; e < 4; e++) if ((e >> 1) !== (d >> 1)) nx.push([x, y, e, turn + 1, { x, y, p: prev }]); } } cur = nx; }
      return null;
    }
    pairs(max, now) { const by = {}, out = []; this.live().forEach(i => (by[this.g[i].k] = by[this.g[i].k] || []).push(i)); for (const k in by) { const L = by[k]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { if (now != null && (this.iced(L[i], now) || this.iced(L[j], now))) continue; if (this.path(L[i], L[j])) { out.push([L[i], L[j]]); if (max && out.length >= max) return out; } } } return out; }
    act(c, now) { const { a, b } = c, A = this.g[a], B = this.g[b]; if (a === b || !A || !B || A.k !== B.k || this.iced(a, now) || this.iced(b, now)) return [{ t: 'bad', a, b, ice: this.iced(a, now) || this.iced(b, now) }]; const p = this.path(a, b); if (!p) return [{ t: 'bad', a, b, far: 1 }]; this.moves++; return this.take([[a, b, p]], now); }
    take(L, now) { const ev = []; for (const [a, b, p] of L) { const k = this.g[a].k; this.g[a] = this.g[b] = null; const combo = this.chain(now, 4500), item = this.charge(4 + Math.min(3, combo - 1)); ev.push({ t: 'link', a, b, k, path: p, combo, item }); } if (!this.done() && !this.pairs(1).length) ev.push(...this.mix(this.r)); return ev; }
    mix(r) { const L = this.live(); for (let t = 0; t < 120; t++) { const p = r.mix(L.map(i => this.g[i])); L.forEach((i, q) => this.g[i] = p[q]); if (this.pairs(1).length) break; } if (L.length && !this.pairs(1).length) { const k = L.map(i => this.g[i]).sort((a, b) => a.k - b.k); this.g.fill(null); const s = this.slots(); k.forEach((p, q) => this.g[s[q]] = p); } return [{ t: 'mix', at: this.live().map(i => ({ i, id: this.g[i].id })) }]; }
    slots() { const a = []; for (let i = 0; i < this.g.length; i++) if (!this.hole[i]) a.push(i); return a; }
    junk(r, n) { const ev = []; for (let q = 0; q < Math.min(2, n) && this.slots().filter(i => !this.g[i]).length >= 2; q++) ev.push(...this.prank(r)); return ev; }
    prank(r) { const e = r.mix(this.slots().filter(i => !this.g[i])).slice(0, 2); if (e.length < 2) return this.mix(r); const k = r.int(this.o.kinds); e.forEach(i => this.g[i] = { id: ++this.id, k }); const ev = [{ t: 'add', at: e.map(i => ({ i, id: this.g[i].id, k })) }]; if (!this.pairs(1).length) ev.push(...this.mix(r)); return ev; }
    magic(n, now) { const ev = []; for (let q = 0; q < n && !this.done(); q++) { const by = {}; let hit = null; for (const i of this.r.mix(this.live())) { const k = this.g[i].k; if (by[k] != null) { hit = [by[k], i]; break; } by[k] = i; } if (hit) ev.push(...this.take([[hit[0], hit[1], null]], now)); } return ev; }
    tidy(now) { return this.magic(1, now); }
    smash(now) { return this.magic(2, now); }
    hint(now) { const p = this.pairs(1, now)[0]; return p ? { a: p[0], b: p[1] } : null; }
    ai(r, lv, now) { const p = this.pairs(6, now); const m = p.length ? r.pick(p) : null; return m ? { a: m[0], b: m[1] } : null; }
    snap() { return this.g.map((p, i) => this.hole[i] ? '#' : p ? String.fromCharCode(48 + p.k) : '.').join(''); }
  }

  // ───────── 3. 별빛 열차: 길이 트인 친구를 눌러 같은 색 열차에 태운다. 색이 다르면 대기 자리(5칸)로 ─────────
  class Train extends Board {
    constructor(o) {
      super('train', Object.assign({ w: 7, h: 7, colors: 6, cap: 5, twist: 14 }, o)); this.need = 20; const n = this.w * this.h; this.hole = new Array(n).fill(0); (this.o.holes || []).forEach(i => this.hole[i] = 1); let L = this.slots(); while (L.length % 3) { const j = L.splice(this.r.int(L.length), 1)[0]; this.hole[j] = 1; if (!this.whole()) { this.hole[j] = 0; L.unshift(j); } } L = this.slots();
      this.g = new Array(n).fill(null); L.forEach(i => this.g[i] = { id: ++this.id, k: 0, o: i }); this.line = []; let last = -1; for (let i = 0; i < L.length / 3; i++) { let k; do k = this.r.int(this.o.colors); while (k === last); last = k; this.line.push(k); } this.seat = []; this.wait = []; this.total = L.length; this.no = 0; this.paint(this.r); for (let t = 0; t < 12 && !this.solve(); t++) this.paint(this.r);
    }
    slots() { const a = []; for (let i = 0; i < this.hole.length; i++) if (!this.hole[i]) a.push(i); return a; }
    live() { const a = []; this.g.forEach((p, i) => p && a.push(i)); return a; }
    progress() { return Math.max(0, 1 - (this.live().length + this.wait.length) / this.total); }
    cap(now) { return this.o.cap - (this.fx.lock > now ? 2 : 0); }
    near(i) { const W = this.w, x = i % W, y = i / W | 0, a = []; if (y > 0) a.push(i - W); if (x > 0) a.push(i - 1); if (x < W - 1) a.push(i + 1); if (y < this.h - 1) a.push(i + W); return a; }
    route(i, G) { G = G || this.g; const from = new Map([[i, -1]]), q = [i]; while (q.length) { const c = q.shift(); if (c < this.w) { const p = []; for (let k = c; k !== -1; k = from.get(k)) p.push(k); return p.reverse(); } for (const j of this.near(c)) if (!from.has(j) && !this.hole[j] && !G[j]) { from.set(j, c); q.push(j); } } return null; }
    open(G) { // 위쪽 출구에서 빈칸을 따라 번지며 닿는 친구들
      G = G || this.g; const seen = new Set(), out = [], q = []; const put = i => { if (seen.has(i) || this.hole[i]) return; seen.add(i); if (G[i]) out.push(i); else q.push(i); }; for (let x = 0; x < this.w; x++) put(x); while (q.length) this.near(q.pop()).forEach(put); return out; }
    // 빈자리가 생기면 위 친구들이 같은 줄에서 아래로 떨어진다. 구멍(벽)은 받침이 된다
    fall(G) { const W = this.w; for (let x = 0; x < W; x++) for (let y = this.h - 1, to = y; y >= 0; y--) { const i = y * W + x; if (this.hole[i]) { to = y - 1; continue; } if (G[i]) { if (to !== y) { G[to * W + x] = G[i]; G[i] = null; } to--; } } return G; }
    settle(ev) { // 떨어진 친구를 알리고, 얼음은 친구를 따라 옮긴다
      const was = this.g.slice(), at = [], mv = new Map(); this.fall(this.g); this.g.forEach((p, i) => { if (p && was[i] !== p) { mv.set(was.indexOf(p), i); at.push({ id: p.id, i }); } }); this.fx.iceAt = this.fx.iceAt.filter(i => was[i]).map(i => mv.has(i) ? mv.get(i) : i); if (at.length) ev.push({ t: 'fall', at }); }
    home() { const L = this.wait; this.wait = []; L.forEach(p => { const i = this.g[p.o] ? this.slots().find(j => !this.g[j]) : p.o; this.g[i] = p; }); this.fall(this.g); return L.map(p => ({ id: p.id, i: p.o = this.g.indexOf(p) })); }
    // 반드시 풀리도록 색칠: 나가는 순서를 먼저 정하고 열차 순서대로 칠한 뒤, 대기 3칸 이하로 풀리는 범위에서만 섞는다
    whole() { const E = new Array(this.hole.length).fill(null); return this.slots().every(i => this.route(i, E)); } // 막힌 칸이 없는지
    paint(r) {
      const seats = []; this.line.forEach((k, i) => { for (let s = i === 0 ? this.seat.length : 0; s < 3; s++) seats.push(k); }); this.wait.forEach(p => { const j = seats.indexOf(p.k); if (j >= 0) seats.splice(j, 1); });
      const G = this.g.slice(), ord = []; for (let n = this.live().length; n > 0; n--) { const i = r.pick(this.open(G)); ord.push(G[i]); G[i] = null; this.fall(G); } const col = seats.slice();
      const peak = () => { let li = 0, st = this.seat.length, w = this.wait.map(p => p.k), top = 0; const fill = () => { let go = 1; while (go) { go = 0; const j = w.indexOf(this.line[li]); if (j >= 0) { w.splice(j, 1); go = 1; if (++st === 3) { st = 0; li++; } } } }; for (const k of col) { if (k === this.line[li]) { if (++st === 3) { st = 0; li++; } } else w.push(k); fill(); top = Math.max(top, w.length); } return top; };
      const lim = Math.max(3, this.wait.length + 1); for (let t = 0; t < this.o.twist * 4 && col.length > 1; t++) { const a = r.int(col.length), b = Math.min(col.length - 1, a + 1 + r.int(6)); if (col[a] === col[b]) continue;[col[a], col[b]] = [col[b], col[a]]; if (peak() > Math.min(lim, 4)) [col[a], col[b]] = [col[b], col[a]]; } ord.forEach((p, q) => p.k = col[q]);
    }
    board(p, ev, from) { this.seat.push(p); const e = { t: 'ride', id: p.id, k: p.k, from, s: this.seat.length - 1 }; ev.push(e); if (this.seat.length === 3) { const go = { t: 'leave', k: this.line[0], ids: this.seat.map(q => q.id) }; ev.push(go); this.seat = []; this.line.shift(); go.line = this.line.slice(0, 3); this.no++; return 1; } return 0; }
    flow(ev) { let n = 0, go = 1; while (go && this.line.length) { go = 0; const j = this.wait.findIndex(p => p.k === this.line[0]); if (j >= 0) { const p = this.wait.splice(j, 1)[0]; n += 1 + 3 * this.board(p, ev, 'wait'); go = 1; } } return n; }
    act(c, now) {
      const i = c.a, p = this.g[i]; if (!p) return [{ t: 'bad', a: i }]; if (this.iced(i, now)) return [{ t: 'bad', a: i, ice: 1 }]; const path = this.route(i); if (!path) return [{ t: 'bad', a: i, far: 1 }];
      const same = p.k === this.line[0]; if (!same && this.wait.length >= this.cap(now)) return [{ t: 'bad', a: i, full: 1 }]; this.moves++; this.g[i] = null; const ev = [{ t: 'walk', id: p.id, path }]; this.settle(ev); let n = 0;
      if (same) { n += 2 + 3 * this.board(p, ev, i); n += this.flow(ev); } else { this.wait.push(p); ev.push({ t: 'sit', id: p.id, s: this.wait.length - 1 }); }
      const combo = same ? this.chain(now, 5000) : (this.combo = 0), item = this.charge(n + (same ? Math.min(2, combo * .4) : .4)); ev.push({ t: 'end', combo, item }); return ev.concat(this.jam(now));
    }
    stuck(now) { return this.line.length && this.wait.length >= this.cap(now) && !this.open().some(i => this.g[i].k === this.line[0]); }
    jam(now) { // 꽉 막히면 대기하던 친구들이 원래 자리로 돌아간다. 잠깐 쉬는 것이 벌칙
      if (this.done() || !this.stuck(now)) return []; const back = this.home(); this.combo = 0; const ev = [{ t: 'jam', back }]; if (!this.solve()) { this.paint(this.r); ev.push(this.look_()); } return ev;
    }
    look_() { return { t: 'mix', at: this.live().map(i => ({ i, id: this.g[i].id, k: this.g[i].k })) }; }
    solve() { const c = Object.create(Train.prototype); Object.assign(c, this, { g: this.g.slice(), line: this.line.slice(), seat: this.seat.slice(), wait: this.wait.slice(), fx: { lock: 0, ice: 0, iceAt: [] } }); for (let n = 0; n < 200; n++) { if (!c.line.length || c.live().length + c.wait.length === 0) return 1; const m = c.ai(null, 3, 0); if (!m) return 0; const p = c.g[m.a]; c.g[m.a] = null; c.fall(c.g); if (p.k === c.line[0]) { c.board(p, [], 0); } else { if (c.wait.length >= 5) return 0; c.wait.push(p); } c.flow([]); if (c.wait.length >= 5 && !c.open().some(i => c.g[i].k === c.line[0])) return 0; } return 0; }
    mix(r) { this.paint(r); return [this.look_()]; }
    // 새 승객 셋이 위에서 떨어지고, 그 색 열차가 맨 뒤에 한 대 더 온다
    junk(r, n) {
      const add = []; for (let q = 0; q < Math.min(2, n); q++) { const free = this.slots().filter(i => !this.g[i]); if (free.length - this.wait.length < 3) break; const e = r.mix(free).slice(0, 3); // 대기 중인 친구가 돌아올 자리는 남긴다
        const k = r.int(this.o.colors); this.line.push(k); e.forEach(i => { this.g[i] = { id: ++this.id, k, o: i }; add.push(this.g[i]); }); }
      if (!add.length) return []; const old = this.g.slice(); this.fall(this.g); const mv = []; this.g.forEach((p, i) => { if (p && old[i] !== p && !add.includes(p)) mv.push({ id: p.id, i }); }); add.forEach(p => p.o = this.g.indexOf(p)); const ev = [{ t: 'add', at: add.map(p => ({ i: p.o, id: p.id, k: p.k })) }]; if (mv.length) ev.push({ t: 'fall', at: mv }); if (!this.solve()) { this.paint(this.r); ev.push(this.look_()); } return ev;
    }
    prank(r, now) { this.fx.lock = now + 12000 * (this.hero === 'ikki' ? .7 : 1); return [{ t: 'lock' }].concat(this.wait.length >= this.cap(now) ? this.jam(now) : []); }
    tidy(now) { const ev = [], b = this.home(); if (b.length) ev.push({ t: 'back', back: b }); if (!this.solve()) { this.paint(this.r); ev.push(this.look_()); } return ev; }
    smash(now) { // 지금 열차를 바로 채움: 대기 자리는 이미 비었으므로 판에서 같은 색을 데려온다
      const ev = []; let n = 0; const k = this.line[0]; while (this.line.length && this.line[0] === k && n < 3) { const i = this.live().find(j => this.g[j].k === k); if (i == null) break; const p = this.g[i]; this.g[i] = null; n++; ev.push({ t: 'walk', id: p.id, path: [i], fly: 1 }); this.settle(ev); if (this.board(p, ev, i)) break; } this.flow(ev); ev.push({ t: 'end', combo: 0, item: 0 }); return ev.concat(this.jam(now)); }
    // 막고 있는 친구를 치우면 열차에 탈 친구가 나오는지까지 본다
    ai(r, lv, now) {
      const O = this.open().filter(i => !this.iced(i, now)); if (!O.length) return null; const cur = this.line[0], hit = O.filter(i => this.g[i].k === cur); if (hit.length) { let b = hit[0], bv = -1; hit.forEach(i => { const v = this.gain(i, lv > 1 ? 2 : 1); if (v > bv) { bv = v; b = i; } }); return { a: b }; }
      if (this.wait.length >= this.cap(now)) return null; if (r && lv < 2 && r() < [.45, .18][lv]) return { a: r.pick(O) }; let b = O[0], bv = -1e9; const room = this.cap(now) - this.wait.length; for (const i of O) { const at = this.line.indexOf(this.g[i].k); let v = this.gain(i, lv > 1 ? 3 : 1) * 10 - (at < 0 ? 20 : at * 2) + this.wait.filter(p => p.k === this.g[i].k).length; const dep = this.dig(i, room); v += dep ? (30 - dep * 6) : 0; if (v > bv) { bv = v; b = i; } } return { a: b };
    }
    gain(i, n) { const G = this.g.slice(), s = this.line.slice(0, n); G[i] = null; this.fall(G); return this.open(G).filter(j => s.includes(G[j].k)).length; }
    dig(i, room) { // i를 치운 뒤 몇 명 더 치워야 지금 색이 나오나 (0 = 못 찾음)
      const G = this.g.slice(), cur = this.line[0]; G[i] = null; this.fall(G); let F = [[G, 1]]; const go = (g, d) => { const O = this.open(g); if (O.some(j => g[j].k === cur)) return d; if (d >= Math.min(room, 3)) return 0; let m = 0; for (const j of O) { if (i >= 0 && !this.near(j).some(q => !g[q])) continue; const h = g.slice(); h[j] = null; const v = go(this.fall(h), d + 1); if (v && (!m || v < m)) m = v; if (m === d + 1) break; } return m; }; return go(F[0][0], 1);
    }
    hint(now) { return this.ai(null, 3, now); }
    snap() { return this.g.map((p, i) => this.hole[i] ? '#' : p ? String.fromCharCode(48 + p.k) : '.').join('') + '|' + this.wait.map(p => p.k).join('') + '|' + this.line.slice(0, 3).join('') + '|' + this.seat.length; }
  }

  // 점수(기록 도전)와 공격력(협동전)을 같은 식으로 센다
  const points = (ev, x2) => { const up = c => 1 + Math.min(10, Math.max(0, (c || 1) - 1)) * .1; let n = 0; ev.forEach(e => { if (e.t === 'pop') n += (e.gone.length * 10 + e.wiped.length * 20) * up(e.combo); else if (e.t === 'link') n += 100 * up(e.combo); else if (e.t === 'ride') n += 60; else if (e.t === 'leave') n += 150; else if (e.t === 'end') n += 10 * Math.min(10, e.combo); }); return Math.round(n * (x2 ? 2 : 1)); };

  // 돌발 이벤트: 두 사람에게 똑같이 일어난다. 순서는 문제 번호(seed)로 정해져 온라인에서도 같다
  const EVT = { rush: { name: '게이지 두 배!', d: '10초 동안 아이템이 두 배 빨라요', ms: 10000 }, star: { name: '별똥별!', d: '하늘이 판을 조금 풀어 줬어요', ms: 0 }, heat: { name: '모두 피버!', d: '6초 동안 게이지 두 배, 점수 두 배', ms: 6000 }, quest: { name: '깜짝 미션!', d: '15초 안에 5번 풀면 필살기가 가득', ms: 15000 } }, QUEST = 5;
  const plan = seed => { const r = rngOf((seed ^ 0x77a1) >>> 0), out = []; let t = 14000, i = 0, bag = []; while (t < 6e5) { if (i % 2) { if (!bag.length) bag = r.mix(Object.keys(EVT)); out.push({ t, k: bag.pop() }); } else out.push({ t, k: 'gold', s: r.int(1e9) }); t += 13000 + r.int(5000); i++; } return out; };

  // 협동전의 먹구름 대왕: 공격을 준비할 때 힘을 모아 때리면 끊을 수 있다. 화가 나면 더 자주 공격한다
  const BOSS = { pang: [12000, 20500, 46000], pair: [18500, 30500, 58000], train: [21000, 34000, 59000] };
  class Boss {
    constructor(kind, lv, seed) { this.max = BOSS[kind][lv]; this.lv = lv; this.r = rngOf(seed); this.hp = this.max; this.gap = [19000, 16000, 13000][lv]; this.at = 0; this.c = null; this.n = 0; }
    get rage() { return this.hp < this.max * .4; }
    step(now, dmg) { // dmg: 두 사람이 지금까지 준 공격의 합. 돌려주는 값: 일어난 일
      this.hp = Math.max(0, this.max - dmg); if (!this.hp) return this.over ? [] : (this.over = 1, [{ t: 'down' }]); if (!this.at) this.at = now + 9000; const out = []; if (this.rage && !this.mad) { this.mad = 1; out.push({ t: 'rage' }); }
      if (this.c) { const c = this.c; c.got = dmg - c.from; if (c.got >= c.need) { this.c = null; this.at = now + this.gap * (this.mad ? .75 : 1) + 3000; out.push({ t: 'cut' }); } else if (now >= c.end) { this.c = null; this.at = now + this.gap * (this.mad ? .75 : 1); out.push({ t: 'cast', k: c.k, to: c.to, sd: this.r.int(1e9) }); } }
      else if (now >= this.at) { this.n++; this.c = { id: this.n, k: this.r.pick(ATK), to: this.mad || this.r() < .35 ? 2 : this.r.int(2), from: dmg, need: Math.round(this.max * .05), end: now + 7000, got: 0 }; out.push({ t: 'ready' }); }
      return out;
    }
  }

  const make = o => new ({ pang: Pang, pair: Pair, train: Train })[o.kind](o);
  // 대전용 기본 판. 두 사람이 같은 씨앗(seed)을 쓰므로 문제가 똑같다
  const VS = { pang: { w: 8, h: 8, colors: 6, dust: 44, thick: 10 }, pair: { w: 8, h: 8, kinds: 16 }, train: { w: 7, h: 7, colors: 6, twist: 14 } };
  // AI 생각 시간(ms): 쉬움, 보통, 어려움, 대왕
  const THINK = { pang: [5200, 3500, 2500, 1900], pair: [5200, 3600, 2600, 2000], train: [3300, 2300, 1650, 1250] };

  // AI 상대: 사람처럼 생각 시간을 두고, 상황에 맞게 아이템을 고른다
  class Bot {
    constructor(board, lv, seed) { this.b = board; this.lv = lv; this.r = rngOf(seed); this.at = 0; this.useAt = 0; this.ua = 0; }
    step(now, foe, use) { // use(아이템, 방해인지)
      const b = this.b; if (b.done()) return null; if (!this.at) { this.at = now + 1500 + this.r() * 900; return null; }
      if (!b.choose) { if (b.offers.length && now > this.useAt) { if (!this.useAt) this.useAt = now + 1500 + this.r() * 2500; else {
        const bad = b.fx.ice > now || b.fx.cloud > now || b.fx.lock > now; let j = b.offers.findIndex(([y]) => y === 'clean' ? bad : y === 'shield' ? !b.fx.shield : true); if (j < 0 && b.offers.length > 1) j = 0;
        if (j < 0) this.useAt = now + 800; else { this.useAt = 0; use(b.offers.splice(j, 1)[0][0]); if (b.done()) return null; } } } }
      else if (b.offers.length && now > this.useAt) { if (!this.useAt) this.useAt = now + 1500 + this.r() * 2500; else { this.useAt = 0; const [x, y] = b.offers.shift(); const bad = b.fx.ice > now || b.fx.cloud > now || b.fx.lock > now; const k = y === 'clean' && bad ? y : x; b.charge(0); use(k); if (b.done()) return null; } }
      if (b.ready(now, foe && foe.fx && foe.fx.safe > now)) { use('ult'); if (b.done()) return null; }
      if (now < this.at) return null; const T = THINK[b.kind][this.lv] * (b.fx.cloud > now ? 1.35 : 1) * (b.fx.look > now ? .75 : 1); this.at = now + T * (.65 + this.r() * .7); const m = b.ai(this.r, this.lv, now); return m ? b.act(m, now) : null;
    }
  }

  const api = { JUNK, rngOf, KINDS, KNAME, ITEMS, ATK, AID, ULT, FEVER, EVT, QUEST, plan, points, Boss, BOSS, HEROES, make, VS, Bot, THINK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MC = api;
})(typeof self !== 'undefined' ? self : this);
