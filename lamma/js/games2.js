// The newer games: secret words, colour clash, sketch and guess, proverbs and baby photos.
// secret(G, id, env) is what only that player may know. It goes to their phone alone, never into what everyone is sent.
// hush: everyone gets a new private note at each step, so a phone getting one says nothing about who has something to hide.
import { int, shuffle, norm } from './util.js';
import { add, tally, any, deal } from './rules.js';
import { seatOf } from './seats.js';
import { WORDS, BOT_CLUES, PROVERBS } from './content2.js';

// Who may make the side's move: anyone in it, or only its captain (anyone again if the captain's phone is away).
const boss = (G, s, id, env) => G.who !== 'cap' || G.seats[s].cap === id || !env.on.includes(G.seats[s].cap);

// Secret Words. Each side's clue-giver sees whose words are whose. One word and a number, and the rest of the side finds them.
const SPLIT = { 1: [16, [8]], 2: [20, [7, 6]], 3: [24, [6, 5, 5]], 4: [28, [6, 5, 5, 5]] };
const FREE = -1, TRAP = -2;
const words = {
  cap: 100, first: 'clue', paced: ['clue', 'guess'], seats: () => ({}),
  init: cfg => ({ of: 1, who: cfg.who === 'cap' ? 'cap' : 'any' }),
  enter(G, step, env) {
    if (!G.grid) {
      const [size, own] = SPLIT[G.seats.length], key = [...own.flatMap((n, s) => Array(n).fill(s)), TRAP];
      Object.assign(G, { grid: deal('words', WORDS, size, env).map(i => WORDS[i]), key: shuffle([...key, ...Array(size - key.length).fill(FREE)], env.rnd), open: Array(size).fill(null), turn: 0, turns: 0, skip: {}, log: [], last: null, won: null, idle: 0 });
    }
    if (step === 'clue') { Object.assign(G, { clue: null, sug: {}, picks: 0 }); return 90000; }
    if (step === 'guess') { G.sug = {}; G.left = G.clue.n + 1; return this.team(G).some(id => env.on.includes(id)) ? 75000 : 1500; }
    G.seats.forEach((s, i) => { const n = this.got(G, i) + (G.won === i ? 4 : 0); for (const id of s.who) if (n) add(G, id, n); });
    return 16000;
  },
  team: G => G.seats[G.turn].who.filter(id => id !== G.seats[G.turn].giver),
  got: (G, s) => G.open.filter(o => o === s).length,
  need: (G, s) => G.key.filter((k, i) => k === s && G.open[i] === null).length,
  pass(G) {
    G.idle = G.step === 'clue' ? G.idle + 1 : 0;           // two missed turns each and the game wraps itself up
    if (G.won !== null || G.idle >= 2 * G.seats.length) return 'end';
    do { G.turn = (G.turn + 1) % G.seats.length; if (++G.turns >= G.seats.length * (G.seats.length > 1 ? 10 : 7)) return 'end'; } while (G.skip[G.turn] && !(G.skip[G.turn] = 0));
    return 'clue';
  },
  next(G) { return G.step === 'clue' ? G.clue ? 'guess' : this.pass(G) : G.step === 'guess' ? this.pass(G) : 'round'; },
  act(G, id, a, env) {
    const s = G.seats[G.turn];
    // If a clue-giver's phone has gone, a teammate can take over the job.
    if (a.lead) { const m = G.seats[seatOf(G.seats, id)]; if (!m || m.giver === id || env.on.includes(m.giver)) return false; m.giver = id; return true; }
    if (G.step === 'clue' && a.clue) {
      const t = String(a.clue).replace(/\s+/g, ' ').trim().slice(0, 24);
      if (id !== s.giver || !norm(t) || /\s/.test(t) || G.grid.some((w, i) => G.open[i] === null && w.some(x => norm(x) === norm(t)))) return false;
      G.clue = { t, n: int(a.n, 1, 6, 1) }; G.log = [...G.log, { ...G.clue, s: G.turn }].slice(-8); return { go: 'guess' };
    }
    if (G.step !== 'guess' || !this.team(G).includes(id)) return false;
    if (a.tip === -1) { delete G.sug[id]; return true; }
    if (a.tip >= 0 && a.tip < G.grid.length && G.open[a.tip] === null) { G.sug[id] = a.tip | 0; return true; }
    if (!boss(G, G.turn, id, env) && s.cap !== s.giver) return false;
    if (a.stop && G.picks) return { go: this.pass(G) };
    if (!(a.pick >= 0 && a.pick < G.grid.length) || G.open[a.pick] !== null) return false;
    const i = a.pick | 0, o = G.key[i]; G.open[i] = o; G.last = { i, o, by: id, s: G.turn }; G.sug = {}; G.picks++;
    if (o >= 0 && !this.need(G, o)) { G.won = o; return { go: 'end' }; }
    if (o === G.turn) { env.stat(id, 'words', 1); return --G.left ? true : { go: this.pass(G) }; }
    if (o === TRAP) G.skip[G.turn] = 1;
    return { go: this.pass(G) };
  },
  view(G) {
    const v = { grid: G.grid, open: G.open, turn: G.turn, clue: G.clue, tries: G.left, sug: G.sug, last: G.last, log: G.log, picks: G.picks, cap: G.who === 'cap', need: G.seats.map((_, s) => this.need(G, s)) };
    if (G.step === 'end') Object.assign(v, { key: G.key, won: G.won, found: G.seats.map((_, s) => this.got(G, s)) });
    return v;
  },
  secret: (G, id) => G.key && G.step !== 'end' && G.seats.some(s => s.giver === id) ? { key: G.key } : null,
  bot(G, id, env) {
    const r = env.rnd;
    if (G.step === 'clue') return id === G.seats[G.turn].giver ? { clue: any(BOT_CLUES, r), n: 1 + Math.floor(r() * 3) } : null;
    if (G.step !== 'guess' || !this.team(G).includes(id)) return null;
    const free = G.open.flatMap((o, i) => o === null ? [i] : []), own = free.filter(i => G.key[i] === G.turn);
    return G.picks > 1 && r() < .3 ? { stop: 1 } : { [r() < .5 ? 'tip' : 'pick']: any(r() < .7 && own.length ? own : free, r) };
  },
};

// Colour Clash. Match the colour or the sign, and be the first side with no cards left.
export const ACTS = ['nap', 'turn', 'two', 'any', 'three'];
const deckOf = () => { const l = []; for (let c = 0; c < 4; c++) { for (let v = 1; v < 10; v++) l.push([c, v], [c, v]); for (const v of ['nap', 'turn', 'two']) l.push([c, v], [c, v]); } for (let i = 0; i < 4; i++) l.push([4, 'any'], [4, 'three']); return l.map(([c, v], i) => ({ i, c, v })); };
export const fitsCard = (g, x) => g.pend ? !!g.pile && x.v === g.top.v : x.c === 4 || x.c === g.col || x.v === g.top.v;
const cards = {
  cap: 100, first: 'deal', paced: ['turn'], seats: () => ({ solo: true }),
  init: cfg => ({ of: int(cfg.rounds, 1, 3, 1), who: cfg.who === 'cap' ? 'cap' : 'any', pile: !!cfg.pile, size: int(cfg.hand, 5, 7, 7), lead: -1 }),
  enter(G, step, env) {
    const n = G.seats.length;
    if (step === 'deal') {
      const d = shuffle(deckOf(), env.rnd), first = d.findIndex(x => typeof x.v === 'number'), [top] = d.splice(first, 1);
      G.lead = G.lead < 0 ? Math.floor(env.rnd() * n) : (G.lead + 1) % n;
      Object.assign(G, { hands: G.seats.map(() => d.splice(0, G.size)), deck: d, gone: [], top, col: top.c, dir: 1, turn: G.lead, pend: 0, drew: null, sug: {}, last: null, won: null, n: 0, idle: 0 });
      return 3200;
    }
    if (step === 'turn') { G.drew = null; G.sug = {}; return 45000; }
    if (!Object.keys(G.in).length) return 5000;          // nobody touched a card, so there's nothing to score
    G.hands.forEach((h, s) => { const p = s === G.won ? 30 : Math.max(0, 20 - 2 * h.length); for (const id of G.seats[s].who) { if (p) add(G, id, p); if (s === G.won) env.stat(id, 'cards', 1); } });
    return 10000;
  },
  next(G, env) { if (G.step === 'deal') return 'turn'; if (G.step === 'turn') { G.idle++; if (G.drew === null) this.take(G, G.turn, G.pend || 1, env); G.last = { s: G.turn, k: 'slow' }; G.pend = 0; return this.move(G); } return 'round'; },
  take(G, s, n, env) {
    const got = [];
    while (got.length < n) { if (!G.deck.length) { G.deck = shuffle(G.gone, env.rnd); G.gone = []; } if (!G.deck.length) break; got.push(G.deck.pop()); }
    G.hands[s].push(...got); return got;
  },
  move(G, by = 1) { const n = G.seats.length; G.turn = ((G.turn + G.dir * by) % n + n) % n; return ++G.n > 220 || G.idle >= 3 * n ? this.stop(G) : 'turn'; },
  stop(G) { const m = Math.min(...G.hands.map(h => h.length)); G.won = G.hands.findIndex(h => h.length === m); return 'over'; },
  act(G, id, a, env) {
    const s = seatOf(G.seats, id); if (G.step !== 'turn' || s < 0) return false;
    const hand = G.hands[s];
    G.idle = 0;
    if (a.tip === -1) { delete G.sug[id]; return true; }
    if (a.tip !== undefined) { if (!hand.some(x => x.i === a.tip)) return false; G.sug[id] = a.tip; return true; }
    if (s !== G.turn || !boss(G, s, id, env)) return false;
    if (a.play !== undefined) {
      const k = hand.findIndex(x => x.i === a.play), x = hand[k];
      if (!x || G.drew !== null && x.i !== G.drew || !fitsCard(G, x) || x.c === 4 && !(a.c >= 0 && a.c < 4)) return false;
      hand.splice(k, 1); G.gone.push(G.top); G.top = x; G.col = x.c === 4 ? a.c | 0 : x.c; G.last = { s, by: id, k: 'play' };
      if (!hand.length) { G.won = s; return { go: 'over' }; }
      let by = 1; const two = G.seats.length < 3;
      if (x.v === 'nap') by = 2; else if (x.v === 'turn') { G.dir = -G.dir; if (two) by = 2; }
      else if (x.v === 'two' || x.v === 'three') { G.pend += x.v === 'two' ? 2 : 3; if (!G.pile) { this.move(G); this.take(G, G.turn, G.pend, env); G.last.hit = [G.turn, G.pend]; G.pend = 0; } }
      return { go: this.move(G, by) };
    }
    if (a.draw && G.drew === null) {
      if (G.pend) { this.take(G, s, G.pend, env); G.last = { s, by: id, k: 'draw', n: G.pend }; G.pend = 0; return { go: this.move(G) }; }
      const [x] = this.take(G, s, 1, env); G.last = { s, by: id, k: 'draw', n: 1 };
      if (x && fitsCard(G, x)) { G.drew = x.i; return true; }
      return { go: this.move(G) };
    }
    if (a.pass && G.drew !== null) return { go: this.move(G) };
    return false;
  },
  view: G => ({ top: G.top, col: G.col, turn: G.turn, dir: G.dir, pend: G.pend, pile: G.pile, count: G.hands.map(h => h.length), last: G.last, drew: G.drew !== null, cap: G.who === 'cap', won: G.won }),
  secret(G, id) { const s = seatOf(G.seats, id); return s < 0 || !G.hands ? null : { hand: [...G.hands[s]].sort((a, b) => a.c - b.c || String(a.v).localeCompare(String(b.v))), drew: s === G.turn ? G.drew : null, sug: Object.fromEntries(Object.entries(G.sug).filter(([p]) => G.seats[s].who.includes(p))) }; },
  bot(G, id, env) {
    const s = seatOf(G.seats, id); if (G.step !== 'turn' || s !== G.turn) return null;
    const ok = G.hands[s].filter(x => fitsCard(G, x) && (G.drew === null || x.i === G.drew));
    if (!ok.length) return G.drew === null ? { draw: 1 } : { pass: 1 };
    const x = ok.find(x => x.c < 4) ?? ok[0]; return { play: x.i, c: Math.floor(env.rnd() * 4) };
  },
};

// Sketch and Guess. One person draws live, everyone else types what they think it is.
// The drawing is a list of small steps: ['l', line, colour, width, x, y, x, y …], ['u'] takes the last line back, ['c'] clears.
export const INKS = 8, EDGE = 250;
export function linesOf(ops) {
  let l = [];
  for (const o of ops ?? []) {
    if (!o) continue;
    if (o[0] === 'c') l = []; else if (o[0] === 'u') l = l.slice(0, -1);
    else { const [, n, c, w, ...p] = o, last = l.at(-1); last?.n === n ? last.p.push(...p) : l.push({ n, c, w, p }); }
  }
  return l;
}
const cleanOp = o => !Array.isArray(o) ? null : o[0] === 'u' || o[0] === 'c' ? [o[0]] : o[0] === 'l' && o.length > 5 && o.length <= 164 && o.length % 2 === 0 ? ['l', int(o[1], 0, 9999, 0), int(o[2], 0, INKS - 1, 0), int(o[3], 0, 2, 1), ...o.slice(4).map(v => int(v, 0, EDGE, 0))] : null;
const apart = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let prev = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const was = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = was; } } return row[b.length]; };
export const guessed = (text, word) => { const g = norm(text), d = Math.min(...word.map(w => { const n = norm(w), x = apart(g, n); return x === 0 || x === 1 && n.length > 4 ? 0 : x <= (n.length > 5 ? 2 : 1) && n.length > 2 ? 1 : 2; })); return g ? d : 2; };       // 0 right, 1 close, 2 no
const mask = (w, h) => [...w.replace(/[\u064B-\u0652]/g, '')].map((x, i) => x === ' ' ? ' ' : h > 0 && i === 0 || h > 1 && i === Math.floor(w.length / 2) ? x : '_').join('');
const sketch = {
  hush: 1, cap: 100, first: 'choose', paced: ['choose'], seats: cfg => cfg.mode === 'teams' ? {} : null,
  init: cfg => ({ of: int(cfg.rounds, 2, 15, 6), secs: int(cfg.secs, 45, 180, 80), drawn: {}, said: [] }),
  enter(G, step, env) {
    if (step === 'choose') {
      const here = env.all.filter(id => env.on.includes(id)), pool = here.length ? here : env.all, side = G.seats?.[(G.round - 1) % G.seats.length].who.filter(id => pool.includes(id));
      const can = (side?.length ? side : pool), fresh = can.filter(id => !G.said.includes(id)), list = fresh.length ? fresh : can, few = Math.min(...list.map(id => G.drawn[id] ?? 0));
      Object.assign(G, { art: any(list.filter(id => (G.drawn[id] ?? 0) === few), env.rnd), opts: deal('sketch', WORDS, 3, env), w: null, ops: [], right: [], chat: [], close: {}, h: 0 });
      return 20000;
    }
    if (step === 'sketch') { G.w ??= G.opts[0]; G.drawn[G.art] = (G.drawn[G.art] ?? 0) + 1; G.said = []; return G.secs * 1000; }
    const plus = G.plus = {}, mine = seatOf(G.seats, G.art);
    if (G.seats) G.right.forEach(id => { const s = seatOf(G.seats, id); if (s >= 0) for (const p of G.seats[s].who) plus[p] = s === mine ? 10 : 6; });
    else { G.right.forEach((id, k) => { plus[id] = [10, 8, 7, 6][k] ?? 5; }); if (G.right.length) plus[G.art] = Math.min(12, 4 + 2 * G.right.length); }
    for (const id in plus) add(G, id, plus[id]);
    if (G.right.length) env.stat(G.art, 'sketch', 1);
    return 9000;
  },
  next: G => ({ choose: 'sketch', sketch: 'reveal', reveal: 'round' })[G.step],
  played: (G, id) => id !== G.art || G.step === 'sketch',
  tick(G, env) { if (G.step !== 'sketch') return false; const f = env.left / (G.secs * 1000), h = f < .25 ? 2 : f < .5 ? 1 : 0; if (h <= G.h) return false; G.h = h; return true; },
  done: (G, id) => G.right.includes(id) || !!G.seats && G.right.some(o => seatOf(G.seats, o) === seatOf(G.seats, id)),
  act(G, id, a, env) {
    if (G.step === 'choose') {
      if (id !== G.art) return false;
      if (a.no) { G.said.push(id); return { go: 'choose' }; }
      if (!(a.w >= 0 && a.w < 3)) return false;
      G.w = G.opts[a.w | 0]; return { go: 'sketch' };
    }
    if (G.step !== 'sketch') return false;
    if (id === G.art) { const o = cleanOp(a.op), i = int(a.i, 0, 900, -1); if (!o || i < 0 || G.ops[i]) return false; while (G.ops.length < i) G.ops.push(null); G.ops[i] = o; return true; }
    const g = String(a.g ?? '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!g || this.done(G, id)) return false;
    const d = guessed(g, WORDS[G.w]); delete G.close[id];
    if (d) { if (d === 1) G.close[id] = g; else G.chat = [...G.chat, { id, t: g }].slice(-6); return true; }
    G.right.push(id); env.stat(id, 'guess', 1);
    return env.on.every(p => p === G.art || this.done(G, p)) ? { in: true, cut: 1500 } : 'in';
  },
  view(G, env) {
    const v = { art: G.art };
    if (G.step === 'sketch') Object.assign(v, { ...{ len: WORDS[G.w].map(w => mask(w, G.h)), right: G.right, chat: G.chat, no: G.ops.length } });
    if (G.step === 'reveal') Object.assign(v, { w: WORDS[G.w], right: G.right, plus: G.plus, no: G.ops.length });
    return v;
  },
  secret: (G, id) => id === G.art ? G.step === 'choose' ? { opts: G.opts.map(i => WORDS[i]) } : G.step === 'sketch' ? { w: WORDS[G.w] } : null : G.step === 'sketch' && G.close[id] ? { close: G.close[id] } : null,
  bot(G, id, env) {
    const r = env.rnd;
    if (G.step === 'choose') return id === G.art ? { w: Math.floor(r() * 3) } : null;
    if (G.step !== 'sketch') return null;
    if (id === G.art) { const n = G.ops.length; if (n > 7) return null; const x = 40 + r() * 170, y = 40 + r() * 170, k = 15 + r() * 45, p = []; for (let i = 0; i <= 12; i++) p.push(Math.round(x + Math.cos(i / 6 * Math.PI) * k), Math.round(y + Math.sin(i / 6 * Math.PI) * k * .8)); return { op: ['l', n, n % 4, 1, ...p], i: n }; }
    return { g: any(r() < .16 ? WORDS[G.w] : any(WORDS, r), () => 0) };
  },
};

// Finish the proverb: the same rules as the Big Quiz, with what it means told afterwards.
export const proverbFrom = quiz => ({
  ...quiz, cap: 50,
  // The heading font has no proper …
  init(cfg, env) { const list = deal('proverb', PROVERBS, int(cfg.rounds, 3, 12, 6), env).map(i => { const [q, ...rest] = PROVERBS[i]; return ['proverb', q.map(x => x.replace('…', '...')), ...rest]; }); return { of: list.length, list, dbl: {} }; },
  enter: (G, step, env) => quiz.enter(G, step, env) + (step === 'reveal' ? 6000 : 0),       // time to read what it means
  view(G) { const v = quiz.view(G); if (G.step === 'reveal') v.note = G.list[G.round - 1][3]; return v; },
});

// Guess the baby. Everyone sees a photo and picks who it is. The person in it plays along, and scores for each one they fool.
const baby = {
  hush: 1, cap: 50, first: 'ask', paced: ['ask'],
  init(cfg, env) { const list = shuffle(cfg.photos ?? [], env.rnd).slice(0, 15); return { of: Math.max(1, list.length), list }; },
  enter(G, step, env) {
    const x = G.list[G.round - 1]; if (!x) return 500;
    if (step === 'ask') { G.o = shuffle([x.id, ...shuffle(env.all.filter(id => id !== x.id), env.rnd).slice(0, 3)], env.rnd); G.pick = {}; return 30000; }
    const c = G.c = G.o.indexOf(x.id), all = Object.keys(G.pick).filter(id => id !== x.id); G.right = all.filter(id => G.pick[id] === c);
    for (const id of G.right) { add(G, id, 10); env.stat(id, 'baby', 1); }
    const n = Math.min(10, 2 * (all.length - G.right.length)); if (n) add(G, x.id, n);
    return 9000;
  },
  next: G => G.step === 'ask' ? 'reveal' : 'round',
  act(G, id, a) { if (G.step !== 'ask' || id in G.pick || !(a.c >= 0 && a.c < G.o.length)) return false; G.pick[id] = a.c | 0; return 'in'; },
  view(G) {
    const x = G.list[G.round - 1]; if (!x) return { o: [] };
    const v = { p: x.p, pk: x.pk, o: G.o }; if (G.step === 'reveal') Object.assign(v, { c: G.c, own: x.id, right: G.right, n: tally(G.o.length, Object.entries(G.pick).filter(([id]) => id !== x.id).map(([, c]) => c)) }); return v;
  },
  secret: (G, id) => G.step === 'ask' && G.list[G.round - 1]?.id === id ? { own: 1 } : null,
  bot: (G, id, env) => G.step === 'ask' && G.o?.length ? { c: Math.floor(env.rnd() * G.o.length) } : null,
};
export const MORE = { words, cards, sketch, baby };
