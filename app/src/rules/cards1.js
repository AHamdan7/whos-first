// Colour Clash at one table. With more than eight people there are two, and a final: tables.js.
import { int, shuffle } from './util.js';
import { add, any } from './rules.js';
import { seatOf, lateSeat, boss } from './seats.js';

// Four colours, each with one 0, two of every 1 to 9, and two each of skip, turn around and plus two. Then four "any colour" and four "plus four".
export const deckOf = (packs = 1) => {
  const l = [];
  for (let p = 0; p < packs; p++) {
    for (let c = 0; c < 4; c++) { l.push([c, 0]); for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 'nap', 'turn', 'two']) l.push([c, v], [c, v]); }
    for (let i = 0; i < 4; i++) l.push([4, 'any'], [4, 'four']);
  }
  return l.map(([c, v], i) => ({ i, c, v }));
};
export const worth = v => typeof v === 'number' ? v : v === 'any' || v === 'four' ? 50 : 20;
const sum = h => h.reduce((n, x) => n + worth(x.v), 0);
// Colour 4 is "any". While a penalty is waiting nothing fits, unless the house rule of piling them up is on.
export const fitsCard = (g, x) => g.pend ? !!g.pile && x.v === g.top.v : x.c === 4 || x.c === g.col || x.v === g.top.v;
export const HANDS = 8;                       // at one table, people and computer players together
export const GOAL = 500, CATCH = 1500;       // a moment to say "last card" before anyone may catch you
const pc = s => !s.who.length;               // an empty seat is played by the computer
export const cards1 = {
  min: 1, max: HANDS, mins: 10,
  cap: 100, first: 'deal', paced: ['turn'],
  seats: cfg => cfg.mode === 'teams' ? { solo: true, pc: true } : { each: true, most: HANDS, bots: Number.isInteger(cfg.bots) ? int(cfg.bots, 0, 3, 0) : null },
  init: cfg => ({ goal: cfg.rounds === 'goal', of: cfg.rounds === 'goal' ? 1 : int(cfg.rounds, 1, 3, 1), solo: cfg.mode !== 'teams', who: cfg.mode === 'teams' && cfg.who === 'cap' ? 'cap' : 'any', pile: !!cfg.pile, size: int(cfg.hand, 5, 7, 7), lead: -1 }),
  enter(G, step, env) {
    const n = G.seats.length;
    if (step === 'deal') {
      const d = shuffle(deckOf(n > 10 ? 2 : 1), env.rnd), [top] = d.splice(d.findIndex(x => x.v !== 'four'), 1);       // a plus four is never the first card
      G.lead = G.lead < 0 ? Math.floor(env.rnd() * n) : (G.lead + 1) % n;
      G.score ??= G.seats.map(() => 0); G.base ??= G.seats.map(() => 0); G.wins ??= G.seats.map(() => 0);
      Object.assign(G, { hands: G.seats.map(() => d.splice(0, G.size)), deck: d, gone: [], top, col: top.c, dir: 1, turn: G.lead, pend: 0, dare: null, drew: null, called: [], open: null, sug: {}, last: null, won: null, n: 0, idle: 0, plus: 0 });
      // The first card counts too: a skip, a plus two or a turn around lands on whoever was due to start, and "any colour" lets them choose.
      const s = G.lead;
      if (top.v === 'nap') { G.turn = this.nextUp(G); G.last = { s, k: 'start', skip: s }; }
      else if (top.v === 'two') { this.take(G, s, 2, env); G.turn = this.nextUp(G); G.last = { s, k: 'start', hit: [s, 2] }; }
      else if (top.v === 'turn') { G.dir = -1; G.turn = this.nextUp(G); G.last = { s, k: 'start', flip: 1 }; }
      return 3200;
    }
    if (step === 'turn') { const { who } = G.seats[G.turn]; G.drew = null; G.sug = {}; G.at = env.now; return who.length && !who.some(id => env.on.includes(id)) ? 10000 : n > 6 ? 30000 : 45000; }
    if (!Object.keys(G.in).length) { G.of = G.round; return 5000; }          // nobody touched a card, so there's nothing to score
    // The real score: the winner collects what is left in every other hand.
    G.plus = G.hands.reduce((t, h, s) => s === G.won ? t : t + sum(h), 0); G.score[G.won] += G.plus; G.wins[G.won]++;
    if (G.goal) G.of = Math.max(...G.score) >= GOAL || G.round >= 30 ? G.round : G.round + 1;
    // Tonight's points: the best score takes the full amount, and everyone else earns more the closer they came.
    G.hands.forEach((h, s) => { G.base[s] += s === G.won ? 30 : Math.max(0, 20 - 2 * h.length); });
    const rank = G.score.map((x, s) => x * 100 + G.wins[s]), hi = Math.max(...rank), most = Math.max(...G.base); G.pts = {};
    G.seats.forEach((x, s) => { const p = rank[s] === hi ? most + 1 : G.base[s]; if (p) for (const id of pc(x) ? ['pc' + s] : x.who) add(G, id, p); });
    for (const id of G.seats[G.won].who) env.stat(id, 'cards', 1);
    return 12000;
  },
  next(G, env) {
    if (G.step === 'deal') return 'turn';
    if (G.step !== 'turn') return 'round';
    const s = G.turn, n = G.pend || 1; if (!pc(G.seats[s])) G.idle++;
    if (G.col === 4) G.col = Math.floor(env.rnd() * 4);
    if (G.drew === null) this.take(G, s, n, env);
    G.last = { s, k: 'slow' }; G.pend = 0; G.dare = G.open = null; return this.move(G);
  },
  left: sum,
  take(G, s, n, env) {
    const got = [];
    while (got.length < n) { if (!G.deck.length) { G.deck = shuffle(G.gone, env.rnd); G.gone = []; } if (!G.deck.length) break; got.push(G.deck.pop()); }
    G.hands[s].push(...got); G.called[s] = false; if (G.open?.s === s) G.open = null; return got;
  },
  nextUp(G, by = 1) { const n = G.seats.length; return ((G.turn + G.dir * by) % n + n) % n; },
  move(G, by = 1) { G.turn = this.nextUp(G, by); return ++G.n > Math.max(220, 40 * G.seats.length) || G.idle >= 3 * Math.max(1, G.seats.filter(s => !pc(s)).length) ? this.stop(G) : 'turn'; },
  stop(G) { const l = G.hands.map(sum); G.won = l.indexOf(Math.min(...l)); return 'over'; },
  act(G, id, a, env) {
    const s = seatOf(G.seats, id); if (G.step !== 'turn' || s < 0) return false;
    G.idle = 0;
    if (a.tip === -1) { delete G.sug[id]; return true; }
    if (a.tip !== undefined) { if (!G.hands[s].some(x => x.i === a.tip)) return false; G.sug[id] = a.tip; return true; }
    if (!a.call && !a.catch && !boss(G, s, id, env) || a.play !== undefined && !boss(G, s, id, env)) return false;
    return this.deed(G, s, id, a, env);
  },
  // One side does something: the same rules whether a person or the computer is playing.
  deed(G, s, id, a, env) {
    const hand = G.hands[s], my = s === G.turn;
    if (a.catch) { const o = G.open; if (!o || o.s === s || env.now - o.at < CATCH) return false; G.open = null; this.take(G, o.s, 2, env); G.last = { s: o.s, k: 'caught', n: 2, by: s }; return true; }
    if (a.call && a.play === undefined) { if (G.called[s] || !(hand.length === 1 || my && hand.length === 2)) return false; G.called[s] = true; if (G.open?.s === s) G.open = null; return true; }
    if (!my) return false;
    if (G.col === 4) { if (!(a.col >= 0 && a.col < 4)) return false; G.col = a.col | 0; G.at = env.now; return true; }
    if (a.dare) {                              // "you still had that colour!" Right: they take the cards. Wrong: you take them, and two more.
      const d = G.dare, n = G.pend; if (!d || !n) return false;
      G.pend = 0; G.dare = G.open = null;
      if (d.had) { this.take(G, d.s, n, env); G.last = { s: d.s, k: 'bluff', n, by: s }; return { go: 'turn' }; }
      this.take(G, s, n + 2, env); G.last = { s, k: 'honest', n: n + 2, by: d.s }; return { go: this.move(G) };
    }
    if (a.play !== undefined) {
      const k = hand.findIndex(x => x.i === a.play), x = hand[k];
      if (!x || G.drew !== null && x.i !== G.drew || !fitsCard(G, x) || x.c === 4 && !(a.c >= 0 && a.c < 4)) return false;
      const was = G.col, had = hand.some(y => y.c === was), two = G.seats.length < 3; let by = 1;
      hand.splice(k, 1); G.gone.push(G.top); G.top = x; G.col = x.c === 4 ? a.c | 0 : x.c; G.dare = G.open = null; G.last = { s, by: id, k: 'play' };
      if (hand.length !== 1) G.called[s] = false; else { if (a.call) G.called[s] = true; if (!G.called[s]) G.open = { s, at: env.now, eye: env.rnd() < .5 }; }
      if (x.v === 'nap') { G.last.skip = this.nextUp(G); by = 2; }
      if (x.v === 'turn') { G.dir = -G.dir; if (two) { G.last.skip = this.nextUp(G); by = 2; } else G.last.flip = 1; }       // with two sides it works like a skip
      if (x.v === 'two' || x.v === 'four') {
        G.pend += x.v === 'two' ? 2 : 4;
        if (!hand.length || x.v === 'two' && !G.pile) { const to = this.nextUp(G); this.take(G, to, G.pend, env); G.last.hit = [to, G.pend]; G.pend = 0; by = 2; }        // even the very last card counts
        else if (x.v === 'four') G.dare = { s, c: was, had };
      }
      if (!hand.length) { G.won = s; return { go: 'over' }; }
      return { go: this.move(G, by) };
    }
    if (a.draw && G.drew === null) {
      G.open = null;
      if (G.pend) { const n = G.pend; this.take(G, s, n, env); G.last = { s, by: id, k: 'draw', n }; G.pend = 0; G.dare = null; return { go: this.move(G) }; }
      const [x] = this.take(G, s, 1, env); G.last = { s, by: id, k: 'draw', n: 1 };
      if (x && fitsCard(G, x)) { G.drew = x.i; G.at = env.now; return true; }
      return { go: this.move(G) };
    }
    if (a.pass && G.drew !== null) return { go: this.move(G) };
    return false;
  },
  // Computer players take their time, so people can follow, and wait longer when someone might still be caught.
  tick(G, env) {
    if (G.step !== 'turn') return false;
    const o = G.open, s = G.turn;
    if (o?.eye && env.now - o.at > 4500) { const by = G.seats.findIndex((x, i) => pc(x) && i !== o.s); if (by >= 0) return this.deed(G, by, null, { catch: 1 }, env); }
    if (!pc(G.seats[s]) || env.now - G.at < (o ? 6000 : 1900)) return false;
    return this.deed(G, s, null, this.think(G, s, env), env);
  },
  think(G, s, env) {
    const hand = G.hands[s], r = env.rnd, many = [0, 1, 2, 3].map(c => hand.filter(x => x.c === c).length), best = many.some(Boolean) ? many.indexOf(Math.max(...many)) : Math.floor(r() * 4);
    if (G.col === 4) return { col: best };
    const has = hand.some(x => x.c === G.col), ok = hand.filter(x => fitsCard(G, x) && (G.drew === null || x.i === G.drew) && (x.v !== 'four' || !has || r() < .1));
    if (!ok.length) return G.dare && r() < .2 ? { dare: 1 } : G.drew === null ? { draw: 1 } : { pass: 1 };
    const plain = ok.filter(x => x.c < 4), near = G.hands[this.nextUp(G)].length < 3 && plain.filter(x => typeof x.v !== 'number'), x = near?.length ? any(near, r) : plain.length ? any(plain, r) : ok.find(x => x.v === 'any') ?? ok[0];
    return { play: x.i, c: best, ...(r() < .85 ? { call: 1 } : {}) };
  },
  // Someone new gets a hand of their own, or takes over from the computer. When all eight are taken they go on watching. In teams they join the smallest one.
  late(G, { id, name }, env) {
    if (!G.solo) return lateSeat(G.seats, id);
    if (!G.seats || seatOf(G.seats, id) >= 0) return;
    const me = { n: name, who: [id], cap: id, giver: id }, free = G.seats.find(pc);
    if (free) return void Object.assign(free, me); if (G.seats.length >= HANDS) return false;
    G.seats.push(me); if (!G.hands) return;
    G.hands.push([]); for (const k of ['score', 'base', 'wins']) G[k].push(0);
    if (G.step !== 'over') this.take(G, G.seats.length - 1, G.size, env);
  },
  view: G => ({ top: G.top, col: G.col, turn: G.turn, dir: G.dir, after: cards1.nextUp(G), pend: G.pend, pile: G.pile, count: G.hands.map(h => h.length), last: G.last, drew: G.drew !== null, stock: G.deck.length, cap: G.who === 'cap', won: G.won, dare: G.dare && { s: G.dare.s, c: G.dare.c }, open: G.open?.s ?? null, called: G.seats.map((_, s) => !!G.called[s]), goal: G.goal, solo: G.solo, ...(G.step === 'over' ? { plus: G.plus, score: G.score, hands: G.hands } : {}) }),
  secret(G, id) { const s = seatOf(G.seats, id); return s < 0 || !G.hands ? null : { hand: [...G.hands[s]].sort((a, b) => a.c - b.c || String(a.v).localeCompare(String(b.v))), drew: s === G.turn ? G.drew : null, sug: Object.fromEntries(Object.entries(G.sug).filter(([p]) => G.seats[s].who.includes(p))) }; },
  bot(G, id, env) {
    const s = seatOf(G.seats, id); if (G.step !== 'turn' || s < 0) return null;
    if (G.open) return G.open.s === s ? env.rnd() < .5 ? { call: 1 } : null : env.rnd() < .08 ? { catch: 1 } : null;
    return s === G.turn ? this.think(G, s, env) : null;
  },
};
