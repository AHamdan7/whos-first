import { int } from '../util.js';
import { add, any } from '../rules.js';
import { seatOf, lateSeat } from '../seats.js';
import { long, nextUp, nextWord, shown, turns } from '../turns.js';
import { CHARADES, KINDS } from '../content/charades.js';

// Charades. One person acts without a word, the others shout, on a call or in the room. Only the actor's phone ever gets the word.
// The actor taps "Got it" and then whoever said it. Each word has a number, so a message that comes twice or late counts once.
// Anyone who hears the actor talk can say so. One person only makes their phone say "no talking"; if most of the others heard it, that word is out and a new one comes.
export const PASSES = 2, GONE = 3000;
const may = (G, id, env) => id !== G.up && env.on.includes(id) && (!G.seats || G.all || seatOf(G.seats, id) === seatOf(G.seats, G.up));
/** How many have to have heard it: more than half of those not acting. In sides somebody of each has to be among them: or a side could throw out its own hard words, or the others' easy ones. */
const enough = (G, env) => { const all = env.on.filter(id => id !== G.up), n = Math.max(2, (all.length >> 1) + 1); if (!G.seats || G.all) return n; const own = id => seatOf(G.seats, id) === seatOf(G.seats, G.up), lacks = f => all.some(f) && !G.call.some(f); return lacks(own) || lacks(id => !own(id)) ? Math.max(n, G.call.length + 1) : n; };
const turn = (G, env) => { G.call = []; G.w = nextWord('charades', CHARADES, G, env, G); G.n++; G.wait = 0; return G.w === null ? { go: 'sum' } : true; };
export const charades = {
  min: 3, max: 15, mins: 12, long, cap: 100, hush: 1, first: 'ready', paced: ['sum'], tap: ['sum'],
  titles: { mime: ['Star of the silent screen', 'نجم التمثيل الصامت'], ear: ['Sharpest ear', 'صاحب الأذن الذهبية'] },
  seats: cfg => cfg.teams ? {} : null,
  late: (G, p) => lateSeat(G.seats, p.id), /** Saying that somebody talked isn't playing. */ played: (G, id) => id === G.up,
  init(cfg, env) { const half = !!cfg.half && env.on.length > 8; return { secs: int(cfg.secs, 30, 120, 60), easy: !!cfg.easy, kinds: Array.isArray(cfg.kinds) ? KINDS.filter(k => cfg.kinds.includes(k)) : [], half, of: half ? Math.ceil(env.on.length / 2) : env.on.length, did: {}, said: [], had: [], last: null }; },
  enter(G, step, env) {
    if (step === 'ready') {
      G.of = turns(G, env); G.fit = 1;
      G.up = nextUp(G, env); G.away = 0; G.lang = null; G.w = null; G.n = 0; G.wait = 0; G.pass = PASSES; G.done = []; G.plus = {}; G.call = []; G.out = 0;
      G.all = !G.seats || !G.seats[seatOf(G.seats, G.up)]?.who.some(id => id !== G.up && env.on.includes(id));       // nobody else of theirs is here: everyone may guess
      return 12000;
    }
    if (step === 'act') { G.did[G.up] = (G.did[G.up] ?? 0) + 1; G.last = G.up; G.said = []; G.w = nextWord('charades', CHARADES, G, env, G); G.n = 1; return G.secs * 1000; }
    if (step === 'late') return 8000;       // time was up while they were choosing who said it
    const hit = G.done.filter(x => !x.x), plus = G.plus = {}, s = seatOf(G.seats, G.up);
    if (s >= 0) { if (hit.length) for (const id of G.seats[s].who) plus[id] = hit.length; }
    else { if (hit.length) plus[G.up] = 2 * hit.length; for (const x of hit) if (x.by) plus[x.by] = (plus[x.by] ?? 0) + 3; }
    for (const id in plus) add(G, id, plus[id]);
    if (hit.length) env.stat(G.up, 'mime', hit.length); for (const x of hit) if (x.by) env.stat(x.by, 'ear', 1);
    return 12000;
  },
  early: { act: 'sum', late: 'sum' },
  next: G => G.step === 'ready' ? G.w === null && G.n ? 'sum' : 'act' : G.step === 'act' ? G.wait ? 'late' : 'sum' : G.step === 'late' ? 'sum' : 'round',
  // The actor's phone is gone: whatever they did counts, or their turn is given back for later.
  tick(G, env) {
    if (G.step !== 'ready' && G.step !== 'act') return false; if (env.on.includes(G.up)) { G.away = 0; return false; }
    G.away ||= env.now; if (env.now - G.away < GONE) return false; G.away = 0; if (G.done.some(x => !x.x)) return { go: 'sum' };
    if (G.step === 'act') G.did[G.up]--; G.said.push(G.up); return { go: 'ready' };
  },
  act(G, id, a, env) {
    if (a.cheat) {
      if (id === G.up || G.step !== 'act' && G.step !== 'late' || a.n !== G.n || G.w === null || (G.call ??= []).includes(id)) return false;
      G.call.push(id); if (G.call.length < (G.need = enough(G, env))) return true;
      G.done.push({ w: G.w, x: 1, t: 1 }); if (G.step === 'late') { G.w = null; return { go: 'sum' }; } const r = turn(G, env); G.out = G.n; return r;
    }
    if (id !== G.up) return false;
    if (G.step === 'ready') {
      if (a.l === 'ar' || a.l === 'en') G.lang = a.l;
      if (a.no) { G.said.push(id); return { go: 'ready' }; }
      return a.go ? { go: 'act' } : !!a.l;
    }
    if (G.step !== 'act' && G.step !== 'late' || a.n !== G.n || G.w === null) return false;
    if (a.by !== undefined) { if (a.by !== null && !may(G, a.by, env)) return false; G.done.push({ w: G.w, by: a.by }); return G.step === 'late' ? (G.w = null, { go: 'sum' }) : turn(G, env); }
    if (a.got) { if (G.wait) return false; const who = env.on.filter(p => may(G, p, env)); if (who.length === 1) { G.done.push({ w: G.w, by: who[0] }); return turn(G, env); } G.wait = 1; return true; }
    if (a.oops) { if (G.step === 'late') return { go: 'sum' }; if (!G.wait) return false; G.wait = 0; return true; }
    if (G.step === 'late' || G.wait) return false;
    if (a.pass) { if (G.pass < 1) return false; G.pass--; G.done.push({ w: G.w, x: 1 }); return turn(G, env); }
    if (a.undo) { if (!G.done.length || G.done.at(-1).t) return false; const x = G.done.pop(); G.call = []; if (x.x) G.pass++; G.had = G.had.filter(i => i !== G.w); G.w = x.w; G.n++; return true; }
    return false;
  },
  view(G) {
    const v = { up: G.up, half: G.half, pts: G.pts };
    if (G.step === 'act' || G.step === 'late') Object.assign(v, { k: G.w === null ? null : CHARADES[G.w][2], hits: G.done.filter(x => !x.x).map(x => x.by), all: G.all, secs: G.secs, n: G.n, ...(G.call?.length ? { call: G.call.length, need: G.need } : {}), ...(G.out === G.n ? { out: 1 } : {}) });
    if (G.step === 'sum') Object.assign(v, { list: G.done.map(x => ({ w: shown(CHARADES[x.w]), ...(x.x ? { x: 1, ...(x.t ? { t: 1 } : {}) } : { by: x.by }) })), miss: G.w === null ? null : shown(CHARADES[G.w]), plus: G.plus });
    return v;
  },
  secret: (G, id) => id === G.up && (G.step === 'act' || G.step === 'late') && G.w !== null ? { w: shown(CHARADES[G.w]), n: G.n, wait: G.wait, pass: G.pass, back: G.done.length && !G.done.at(-1).t ? 1 : 0 } : null,
  bot(G, id, env) {
    if (id !== G.up) return G.call?.length && !G.call.includes(id) && (G.step === 'act' || G.step === 'late') && env.rnd() < .3 ? { cheat: 1, n: G.n } : null; if (G.step === 'ready') return { go: 1, l: 'en' };
    if (G.step === 'late' || G.step === 'act' && env.rnd() < .2) return { by: any(env.on.filter(p => may(G, p, env)), env.rnd) ?? null, n: G.n };
    return G.step === 'act' && G.pass && env.rnd() < .03 ? { pass: 1, n: G.n } : null;
  },
};
