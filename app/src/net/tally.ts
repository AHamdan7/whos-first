import { same } from '../rules/results.js';
import { cloud, type Saved } from './cloud';
import { tidy } from './derive';
import { lookOf } from './family';
import { forget, groupOf, groups, idOf, type Group } from './groups';
import { addHistory, historyOf, MINE } from './history';
import { me } from './me';

// Every score this phone knows, added up in one place: one group's, the family's, or everything of mine. Each game counts once, however many groups it counted for.
/** `all`: everything I played, with anyone. `family`: the family's, before it has made itself a group. Otherwise a group's own name (idOf). */
export type Scope = 'all' | 'family' | (string & {});
export type Tally = { games: Saved[]; /** My own name in them, as `same` writes it. */ me: string; /** Whose evening it was, by the evening's name. Nothing: no group's. */ at: Map<string, Group> };
/** The same games, with the newest name of everybody who changed theirs. Not if somebody else has the old one now. */
export function renamed(games: Saved[], people: Group['people']): Saved[] {
  const now = new Set(people.map(p => same(p.name))), m = new Map<string, string>(); for (const p of people) for (const w of p.was ?? []) if (!now.has(same(w))) m.set(same(w), p.name); if (!m.size) return games;
  return games.map(g => g.p.some(p => m.has(same(p.n))) ? { ...g, p: g.p.map(p => { const n = m.get(same(p.n)); return n && !g.p.some(x => same(x.n) === same(n)) ? { ...p, n } : p; }) } : g);
}
/** One copy of each game: the one that knows most of who played. */
const each = (...lists: Saved[][]) => { const m = new Map<string, Saved>(); for (const g of lists.flat()) if ((m.get(g.id)?.p.length ?? 0) < g.p.length) m.set(g.id, g); return [...m.values()].sort((a, b) => a.t - b.t); };
/** The family's own group, if it has made itself one. */
export const familyGroup = () => groups().find(g => g.f) ?? null;
const ofGroup = (g: Group) => renamed(g.f ? each(historyOf(idOf(g)), cloud.games) : historyOf(idOf(g)), g.people);

export function tally(scope: Scope): Tally {
  const my = me(), name = cloud.user?.name ?? my.name, g = groups().find(x => idOf(x) === scope);
  if (g) { const games = ofGroup(g); return { games, me: same(g.f && cloud.user && !games.some(x => x.p.some(p => same(p.n) === same(my.name))) ? name : my.name), at: new Map(games.map(x => [x.night, g])) }; }
  if (scope !== 'all') return { games: each(cloud.games), me: same(name), at: new Map() };
  const all = groups(), mine = new Set([name, my.name, ...all.flatMap(x => x.people.find(p => p.id === my.id)?.was ?? [])].filter(Boolean).map(same)), at = new Map<string, Group>(), most = new Map<string, number>();
  // Two people with one name, in two groups: each says which group they're from.
  const ids = new Map<string, Set<string>>(); for (const x of all) for (const p of x.people) ids.set(same(p.name), (ids.get(same(p.name)) ?? new Set()).add(p.id)); const shared = new Set([...ids].filter(([n, s]) => s.size > 1 && !mine.has(n)).map(([n]) => n));
  const parts = all.map(x => ofGroup(x).filter(y => y.p.some(p => mine.has(same(p.n)))).map(y => {
    const n = y.p.length; if (n > (most.get(y.night) ?? 0)) { most.set(y.night, n); at.set(y.night, x); }
    return shared.size && x.kind !== 'tonight' ? { ...y, p: y.p.map(p => shared.has(same(p.n)) ? { ...p, n: `${p.n} (${x.name})` } : p) } : y;
  }));
  const games = each(...parts, ...(familyGroup() ? [] : [cloud.games]), historyOf(MINE)).filter(y => y.p.some(p => mine.has(same(p.n)))).map(y => { let done = false; return { ...y, p: y.p.map(p => !done && mine.has(same(p.n)) ? (done = true, { ...p, n: my.name || name }) : p) }; });
  return { games, me: same(my.name || name), at };
}
/** What somebody looks like: as this group last saw them, or as anybody did. */
export function faceIn(g: Group | null, name: string, av?: number) {
  const plain = name.replace(/ \([^()]+\)$/, ''), my = me(), p = tidy(plain) === tidy(my.name) ? my : (g ? [g] : groups()).flatMap(x => x.people).find(x => tidy(x.name) === tidy(plain)); return p ? { name, av: p.av, ...(p.ph ? { ph: p.ph } : {}) } : { ...lookOf(plain, av), name };
}
/** Takes a group off this phone. What I played in it stays mine, with nobody else's points. */
export function leaveGroup(key: string) {
  const g = groupOf(key); if (!g) return; const my = same(me().name), was = new Set((g.people.find(p => p.id === me().id)?.was ?? []).map(same)); if (!g.f) addHistory(MINE, historyOf(idOf(g)).map(x => ({ ...x, p: x.p.filter(p => same(p.n) === my || was.has(same(p.n))).slice(0, 1) })).filter(x => x.p.length)); forget(key);
}
