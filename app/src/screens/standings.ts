import { grouped, merge, MIN, people, ranking, same } from '../rules/results.js';
import type { Saved } from '../net/cloud';

// What the rankings show, worked out from the saved games. Nothing here ever says who came last.
export type What = 'people' | 'teams' | 'places';
export type When = 'month' | 'all';
export type Best = { played: number; wins: number; top: number };
export type Line = { k: string; n: string; av: number; who?: { n: string; av: number }[]; pts: number; played: number; wins: number; avg: number; best: Record<string, Best> };
export { MIN, same };

/** The first moment of this month, on this phone's clock. */
export const monthStart = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), 1).getTime();
export const sift = (games: Saved[], what: What, when: When, now = new Date()): Saved[] => { const g = (merge(games) as Saved[]).filter(x => when === 'all' || x.t >= monthStart(now)); return what === 'people' ? g : grouped(g, what === 'places' ? 'place' : 'team') as Saved[]; };
/** Everyone who has a place, best first: points in all for a month, points a game over everything, where three games are needed. */
export const placed = (games: Saved[], when: When): (Line & { id: string; value: number })[] => { const by = when === 'all' ? 'avg' : 'pts'; return ranking(games, by, {}).map((r: any) => ({ ...r, id: r.k, value: r[by] })); };
export const lines = (games: Saved[]): Line[] => people(games, {}) as Line[];
/** What someone is best at: most wins, then their highest score. Nothing if they haven't won or scored. */
export const bestAt = (l?: Line) => { const b = Object.entries(l?.best ?? {}).filter(([, x]) => x.wins || x.top > 0).sort(([, a], [, b]) => b.wins - a.wins || b.top - a.top)[0]; return b ? { id: b[0], ...b[1] } : null; };
export const mostPlayed = (l?: Line) => Object.entries(l?.best ?? {}).sort(([, a], [, b]) => b.played - a.played)[0]?.[0] ?? null;
/** Who has won each game most often. */
export const records = (games: Saved[]) => { const all = lines(games); return [...new Set(games.map(g => g.game))].map(id => { const [l] = all.filter(l => l.best[id]?.wins).sort((a, b) => b.best[id].wins - a.best[id].wins || b.best[id].top - a.best[id].top); return l ? { id, l, wins: l.best[id].wins } : null; }).filter(x => !!x).sort((a, b) => b.wins - a.wins); };
