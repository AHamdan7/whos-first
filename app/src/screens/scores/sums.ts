import type { Saved } from '../../net/cloud';
import { lines, same, type Line } from '../standings';

// What the charts show, worked out from the saved games. Pure sums. Nothing here ever says who came last.
export type Evening = { id: string; t: number; games: Saved[]; /** Best first. */ of: Line[]; won: Line[]; /** Mine. */ pts: number; wins: number; played: number };
/** Every evening, the oldest first. */
export function evenings(games: Saved[], me: string): Evening[] {
  const by = new Map<string, Saved[]>(); for (const g of games) by.set(g.night, [...(by.get(g.night) ?? []), g]);
  return [...by].map(([id, l]) => { const of = lines(l).sort((a, b) => b.pts - a.pts), top = of[0]?.pts ?? 0, my = of.find(x => x.k === me); return { id, t: Math.min(...l.map(x => x.t)), games: l, of, won: top > 0 ? of.filter(x => x.pts === top) : [], pts: my?.pts ?? 0, wins: my?.wins ?? 0, played: my?.played ?? 0 }; }).sort((a, b) => a.t - b.t);
}
export type Skill = { game: string; /** Points a game, out of 100: a mini game's 50 counts as full marks. */ avg: number; played: number; wins: number };
/** How somebody does at each game, the best first. Only games that give points. */
export function skills(games: Saved[], me: string): Skill[] {
  const m = new Map<string, { pts: number; w: number; played: number; wins: number }>();
  for (const g of games) for (const p of g.p) if (same(p.n) === me && g.cap > 0) { const x = m.get(g.game) ?? { pts: 0, w: 0, played: 0, wins: 0 }; x.pts += p.s; x.w += g.cap / 100; x.played++; x.wins += p.w ? 1 : 0; m.set(g.game, x); }
  return [...m].map(([game, x]) => ({ game, avg: Math.max(0, Math.round(x.pts / x.w)), played: x.played, wins: x.wins })).filter(x => x.avg > 0).sort((a, b) => b.avg - a.avg || b.played - a.played);
}
export type Runner = { k: string; n: string; av: number; /** Points so far, after each evening. */ at: number[]; me?: boolean };
/** Points adding up, evening after evening: the first three, and me if I'm not one of them. */
export function race(list: Evening[], me: string, most = 3): Runner[] {
  const all = new Map<string, Runner>(); list.forEach((e, i) => { for (const l of e.of) { const r = all.get(l.k) ?? { k: l.k, n: l.n, av: l.av, at: list.map(() => 0), ...(l.k === me ? { me: true } : {}) }; r.n = l.n; for (let j = i; j < list.length; j++) r.at[j] += l.pts; all.set(l.k, r); } });
  const order = [...all.values()].filter(r => r.at.at(-1)! > 0).sort((a, b) => b.at.at(-1)! - a.at.at(-1)!), top = order.slice(0, most), mine = order.find(r => r.me); return mine && !top.includes(mine) ? [...top, mine] : top;
}
/** Round numbers for the side of a chart: from nothing to just above the highest, in two to four steps. */
export function steps(high: number): number[] { if (high <= 0) return [0, 1]; const raw = high / 3, ten = 10 ** Math.floor(Math.log10(raw)), by = [1, 2, 2.5, 5, 10].map(x => x * ten).find(x => x >= raw && x >= 1)!, out = [0]; while (out.at(-1)! < high) out.push(out.at(-1)! + Math.ceil(by)); return out; }
