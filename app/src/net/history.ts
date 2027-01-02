import { useSyncExternalStore } from 'react';
import { merge } from '../rules/results.js';
import type { Saved } from './cloud';
import { store } from './store';

// Each group's games, kept apart from every other group's, on the phones of the people in it. In the family's Layali vault.ts also keeps a scrambled copy in the database.
/** How many games are kept for one group: about three years of game nights. An Android phone can't keep more than 2 MB under one name, and a game is under half a KB. */
export const GAMES_MOST = 1500;
/** In place of a group's name: games that belong to none of my groups, such as an evening with a code only, or my own from a group I've left. */
export const MINE = 'mine';
const name = (id: string) => 'hist-' + id, ears = new Set<() => void>(); let v = 0;
const fine = (g: any): g is Saved => !!g && typeof g.id === 'string' && /^[\w-]{3,24}$/.test(g.id) && typeof g.night === 'string' && g.night.length < 24 && Number.isFinite(g.t) && typeof g.game === 'string' && g.game.length < 20 && Number.isFinite(g.cap) && Array.isArray(g.p) && g.p.length > 0 && g.p.length <= 15
  && g.p.every((p: any) => typeof p?.n === 'string' && p.n.length <= 24 && Number.isFinite(p.av) && Number.isFinite(p.s) && Math.abs(p.s) <= 1000 && (p.tm === undefined || Array.isArray(p.tm) && typeof p.tm[0] === 'string' && p.tm[0].length <= 20));
export const historyOf = (id: string): Saved[] => { const l = store.get<Saved[]>(name(id)); return Array.isArray(l) ? [...l].sort((a, b) => a.t - b.t) : []; };
/** Adds games this phone saw, or was told about. The same game twice counts once. True if any were new. */
export function addHistory(id: string, list: unknown): boolean {
  const old = historyOf(id), ids = new Set(old.map(g => g.id)), neu = (Array.isArray(list) ? list : []).filter(fine).filter(g => !ids.has(g.id)); if (!neu.length) return false;
  store.set(name(id), (merge(old, neu) as Saved[]).slice(-GAMES_MOST)); tell(); return true;
}
const tell = () => { v++; ears.forEach(f => f()); };
/** Takes games out again, when they have a better place. */
export function dropHistory(id: string, ids: Set<string>) { const old = historyOf(id), rest = old.filter(g => !ids.has(g.id)); if (rest.length === old.length) return; store.set(name(id), rest.length ? rest : null); tell(); }
export const historyEars = ears;
/** Draws again whenever any group's games change. */
export const useHistories = () => useSyncExternalStore(hear, () => v, () => v);
const hear = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export function useHistory(id: string) { useSyncExternalStore(hear, () => v, () => v); return historyOf(id); }
