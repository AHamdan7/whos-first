import type { GameState } from '../../net/types';

export type Tab = { k: number; at: number[]; no: number; place?: number[]; done?: 1; cut?: 1; step?: string; end?: number; dur?: number; [k: string]: any };
/** The table this person plays at. -1: they're watching. */
export const myTab = (g: GameState, me: string) => { const i = (g.seats ?? []).findIndex(s => s.who.includes(me)); return i < 0 ? -1 : (g.tabs as Tab[]).findIndex(t => t.at.includes(i)); };
/** With two tables, `g` as one table would have it: their own, or the one they're looking at (`tab`). Between the tables there's none, and `title` says where we are. */
export function see(g: GameState, me: string, look: number | null): GameState {
  if (!g.two) return g; const tabs = g.tabs as Tab[], my = myTab(g, me), fin = g.step === 'final' || g.step === 'over';
  if (g.step === 'deal' || g.step === 'mid') return { ...g, title: g.step === 'mid' ? 't.fin' : undefined };
  const own = !fin && my >= 0 && (!tabs[my].done || look === null), at = tabs[look ?? 0]?.done ? 1 - (look ?? 0) : look ?? 0, tab = tabs[fin ? 0 : own ? my : at];      // when the one they were watching is done, on to the other
  if (own && tab.done) return { ...g, dur: 0, timed: false, title: 't.n', n: my + 1 };
  const [epoch, count] = g.tok.split('.');
  return { ...g, ...tab, tab, my, n: tab.k + 1, title: fin ? 't.fin' : 't.n', seats: tab.at.map(i => g.seats![i]), tok: `${epoch}.${count}/${tab.k}.${tab.no}`, step: tab.step!, end: g.paused ? 0 : tab.end!, dur: tab.dur!, left: 0, timed: !!tab.dur };
}
