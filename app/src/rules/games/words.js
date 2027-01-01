import { int, shuffle, norm } from '../util.js';
import { add, any, deal } from '../rules.js';
import { seatOf, lateSeat, boss } from '../seats.js';
import { WORDS, BOT_CLUES } from '../content/words.js';

// Secret Words. Each side's clue-giver sees whose words are whose. One word and a number, and the rest of the side finds them.
const SPLIT = { 1: [16, [8]], 2: [20, [7, 6]], 3: [24, [6, 5, 5]], 4: [28, [6, 5, 5, 5]] };
const FREE = -1, TRAP = -2;
export const words = {
  min: 4, max: 15, mins: 12,
  late: (G, p) => lateSeat(G.seats, p.id),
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
  early: { clue: 'end', guess: 'end' },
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
