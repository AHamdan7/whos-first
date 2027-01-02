import { int } from '../util.js';
import { add, any } from '../rules.js';
import { seatOf, lateSeat } from '../seats.js';
import { long, nextUp, nextWord, shown, turns } from '../turns.js';
import { FOREHEAD, KINDS } from '../content/forehead.js';

// Forehead. Everyone sees the word except one person, who guesses from what the others say.
// 'head': their own phone shows it, facing out, and tipping it says right or pass. 'call': their phone never gets the word, and a helper taps for them.
// Each word has a number, so a tip or a tap that comes twice or late counts once.
const GONE = 3000;
const helper = (G, env) => { const s = seatOf(G.seats, G.up), all = env.on.filter(id => id !== G.up), far = all.filter(id => s < 0 || seatOf(G.seats, id) !== s), can = far.length ? far : all, l = can.filter(id => !G.not.includes(id)), from = l.length ? l : can, few = Math.min(...from.map(id => G.helped[id] ?? 0)); return any(from.filter(id => (G.helped[id] ?? 0) === few), env.rnd) ?? null; };
const turn = (G, env) => { G.w = nextWord('forehead', FOREHEAD, G, env, G); G.n++; return G.w === null ? { go: 'sum' } : true; };
export const forehead = {
  min: 3, max: 15, mins: 12, long, cap: 100, hush: 1, first: 'ready', paced: ['sum'], tap: ['sum'],
  titles: { brow: ['Reads foreheads', 'قارئ الجباه'], help: ['Most trusted helper', 'المساعد الأمين'] },
  seats: cfg => cfg.teams ? {} : null,
  late: (G, p) => lateSeat(G.seats, p.id),
  init(cfg, env) { const half = !!cfg.half && env.on.length > 8; return { secs: int(cfg.secs, 30, 120, 60), easy: !!cfg.easy, kinds: Array.isArray(cfg.kinds) ? KINDS.filter(k => cfg.kinds.includes(k)) : [], half, of: half ? Math.ceil(env.on.length / 2) : env.on.length, did: {}, helped: {}, said: [], had: [], last: null }; },
  enter(G, step, env) {
    if (step === 'ready') { G.of = turns(G, env); G.fit = 1; G.up = nextUp(G, env); G.away = 0; G.mode = null; G.not = []; G.help = helper(G, env); G.w = null; G.n = 0; G.done = []; G.plus = {}; return 40000; }
    if (step === 'go') { G.mode ??= 'call'; G.did[G.up] = (G.did[G.up] ?? 0) + 1; G.last = G.up; G.said = []; if (G.mode === 'call' && G.help) G.helped[G.help] = (G.helped[G.help] ?? 0) + 1; G.w = nextWord('forehead', FOREHEAD, G, env, G); G.n = 1; return G.secs * 1000; }
    const n = G.done.filter(x => !x.x).length, s = seatOf(G.seats, G.up); G.plus = {}; if (n) for (const id of s >= 0 ? G.seats[s].who : [G.up]) { G.plus[id] = n; add(G, id, n); }
    if (n) { env.stat(G.up, 'brow', n); if (G.mode === 'call' && G.help) env.stat(G.help, 'help', 1); }
    return 12000;
  },
  early: { go: 'sum' },
  next: G => ({ ready: 'go', go: 'sum', sum: 'round' })[G.step],
  tick(G, env) {
    if (G.step !== 'ready' && G.step !== 'go') return false; let new_ = false;
    if (G.mode !== 'head' && G.help && !env.on.includes(G.help)) { const was = G.help; G.not.push(was); G.help = helper(G, env); new_ = G.help !== was; }       // the helper's phone is gone: somebody else
    if (env.on.includes(G.up)) { G.away = 0; return new_; }
    G.away ||= env.now; if (env.now - G.away < GONE) return new_; G.away = 0; if (G.done.some(x => !x.x)) return { go: 'sum' };
    if (G.step === 'go') G.did[G.up]--; G.said.push(G.up); return { go: 'ready' };
  },
  act(G, id, a, env) {
    if (a.not) { if (id !== G.help || G.step === 'sum') return false; G.not.push(id); G.help = helper(G, env); return G.help !== id; }
    if (G.step === 'ready') {
      if (id !== G.up) return false; if (a.no) { G.said.push(id); return { go: 'ready' }; }
      if (a.mode === 'head' || a.mode === 'call') G.mode = a.mode; return a.go ? { go: 'go' } : !!a.mode;
    }
    if (G.step !== 'go' || a.n !== G.n || G.w === null || id !== (G.mode === 'head' ? G.up : G.help)) return false;
    if (a.right || a.pass) { G.done.push({ w: G.w, ...(a.right ? {} : { x: 1 }) }); return turn(G, env); }
    if (a.undo) { const x = G.done.pop(); if (!x) return false; G.had = G.had.filter(i => i !== G.w); G.w = x.w; G.n++; return true; }
    return false;
  },
  view(G) {
    const v = { up: G.up, mode: G.mode, help: G.help, pts: G.pts };
    if (G.step === 'go') Object.assign(v, { right: G.done.filter(x => !x.x).length, passed: G.done.filter(x => x.x).length, n: G.n, secs: G.secs });
    if (G.step === 'sum') Object.assign(v, { list: G.done.map(x => ({ w: shown(FOREHEAD[x.w]), ...(x.x ? { x: 1 } : {}) })), miss: G.w === null ? null : shown(FOREHEAD[G.w]), plus: G.plus });
    return v;
  },
  secret: (G, id) => G.step === 'go' && G.w !== null && (G.mode === 'head' || id !== G.up) ? { w: shown(FOREHEAD[G.w]), k: FOREHEAD[G.w][2], n: G.n, back: G.done.length ? 1 : 0 } : null,
  peek: G => G.step === 'go' && G.w !== null ? { w: shown(FOREHEAD[G.w]), k: FOREHEAD[G.w][2], n: G.n } : null,
  bot(G, id, env) {
    const r = env.rnd(); if (G.step === 'ready') return id === G.up ? { mode: 'call', go: 1 } : null;
    return G.step === 'go' && id === (G.mode === 'head' ? G.up : G.help) && r < .3 ? { [r < .24 ? 'right' : 'pass']: 1, n: G.n } : null;
  },
};
