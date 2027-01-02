// For games where one person at a time does something for the others: whose turn it is, and which word comes next.
import { any } from './rules.js';

/** Who's next: whoever has had the fewest turns. Sides take turns, and without sides so do houses, the one with the most people waiting first. `G.did` counts turns, `G.said` lists who'd rather not now. */
export function nextUp(G, env) {
  const here = env.on.length ? env.on : env.all.filter(id => !G.sit?.includes(id)), side = G.seats?.[(G.round - 1) % G.seats.length].who.filter(id => here.includes(id));
  const can = side?.length ? side : here, fresh = can.filter(id => !G.said.includes(id)), l = fresh.length ? fresh : can, few = Math.min(...l.map(id => G.did[id] ?? 0)); let pool = l.filter(id => (G.did[id] ?? 0) === few);
  if (!G.seats) { const home = id => env.home?.(id) ?? id, n = id => pool.filter(x => home(x) === home(id)).length, far = pool.filter(id => home(id) !== home(G.last)), from = far.length ? far : pool, most = Math.max(...from.map(n)); pool = from.filter(id => n(id) === most); }
  return any(pool, env.rnd);
}
/** How many turns there are in all, worked out again at each one: people come and go. In sides, each side gets as many as the largest needs, so nobody loses for being fewer. */
export function turns(G, env) {
  const part = n => G.half ? Math.ceil(n / 2) : n; if (G.seats) return Math.max(G.round, G.seats.length * part(Math.max(...G.seats.map(s => s.who.length))));
  return G.half && G.fit ? G.of : Math.max(G.round, G.half ? part(env.on.length) : G.round - 1 + env.on.filter(id => !G.did[id]).length);
}

// Words get harder and easier as they come, so nobody is stuck on three hard ones in a row.
const ROAD = [0, 1, 0, 2, 1, 0, 1, 2];
/** The next word from `list` ([en, ar, kind, level]), by its place in it: not used lately, and not twice in one game unless they run out (one kind of word, many people). `G.had` is this game's. */
export function nextWord(key, list, G, env, { easy, kinds, lang } = {}) {
  const want = easy ? 0 : ROAD[G.had.length % ROAD.length], used = env.used[key] ??= [], all = list.map((_, i) => i).filter(i => (!kinds?.length || kinds.includes(list[i][2])) && (lang ? list[i][lang === 'ar' ? 1 : 0] : list[i][0] && list[i][1]));
  let open = all.filter(i => !G.had.includes(i)); if (!open.length) { G.had = G.had.slice(-(all.length >> 1)); open = all.filter(i => !G.had.includes(i)); }       // the ones from longest ago
  let left = open.filter(i => !used.includes(i)); if (!left.length) { env.used[key] = used.filter(i => !open.includes(i)); left = open; }
  const at = l => left.filter(i => list[i][3] === l), i = any([want, 1, 0, 2].map(at).find(l => l.length) ?? [], env.rnd); if (i === undefined) return null;
  G.had.push(i); env.used[key].push(i); return i;
}
/** About how many minutes it takes `n` people: each turn is its clock, and getting ready and looking back at it. */
export const long = (n, cfg) => Math.max(3, Math.round((cfg?.half && n > 8 ? Math.ceil(n / 2) : n) * ((cfg?.secs ?? 60) + 22) / 60));
/** The word as people see it. Some are only in one language. */
export const shown = w => [w[0] || w[1], w[1] || w[0]];
