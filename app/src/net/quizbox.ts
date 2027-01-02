import { useSyncExternalStore } from 'react';
import { asLines, begun, fromFile, fromLines, lacks, otherOf, texts, picIds, playable, toFile, twice, unready } from '../rules/quizfile.js';
import { uid } from '../rules/util.js';
import { pics } from './pics';
import { store as own } from './store';

// The quizzes on this phone: the one being written here (`myquiz`, `myvotes`), and the one somebody sent for the night (`fquiz`, `fvotes`).
// `fun` is for the votes, which are kept apart: a family may have both on the same night.
/** A question as it's being written. `i` only tells them apart; `o[0]` is the right answer; `a` is the number, or 0 for true and 1 for false. */
export type Q = { i: string; q: string; o: string[]; k?: 'tf' | 'num' | 'vote'; a?: string | number; who?: 1; p?: string; pk?: string; blur?: 1; x2?: 1; note?: string; };
export type Draft = { name: string; t: number; list: Q[]; /** It's being written in both languages: `tr` is each text in the other one, `out` every line that was ever given to be translated, and `gave` the last ones. */ two?: 1; tr?: Record<string, string>; out?: string[]; gave?: string[]; /** When the family played it. */ played?: number };
/** A finished one: cleaned, and ready to be played. */
export type Quiz = { name: string; secs: number; t: number; list: { q: string; p?: string; [k: string]: unknown }[]; by?: string | null };
type Store = { get<T>(k: string): T | null; set(k: string, v: unknown): void };
const mine = (fun: boolean) => fun ? 'myvotes' : 'myquiz', sent = (fun: boolean) => fun ? 'fvotes' : 'fquiz', MOST = 40;
export { asLines, begun, fromLines, lacks, MOST, otherOf, texts, twice, unready };

export const blank = (fun: boolean): Q => ({ i: uid(), q: '', o: ['', '', '', ''], ...(fun ? { k: 'vote', who: 1 } : {}) });
export const fresh = (fun: boolean, name = ''): Draft => ({ name, t: 0, list: [blank(fun)] });
export const draft = (fun: boolean, from: Store = own) => { const d = from.get<Draft>(mine(fun)); return d && Array.isArray(d.list) && d.list.length ? d : null; };
/** False if this browser won't remember it: a private window, or no room left. */
export const keepDraft = (fun: boolean, d: Draft) => { own.set(mine(fun), d); return own.safe(mine(fun)); };
/** The one I'm writing, as far as it's ready. */
export const ready = (fun: boolean, from?: Store) => playable(draft(fun, from)) as Quiz | null;
/** The one to bring along by itself: finished, and not played before. */
export const toBring = (fun: boolean, from?: Store) => { const d = draft(fun, from); return d && !d.played && !unready(d.list).length ? playable(d) as Quiz | null : null; };
/** The family has played it: it stays here, but doesn't come along to the next evening. */
export const wasPlayed = (fun: boolean, t: number, from: Store = own) => { const d = draft(fun, from); if (d && d.t === t && !d.played) from.set(mine(fun), { ...d, played: Date.now() }); };
/** Starts again with nothing. The old one is kept in case it was a mistake. */
export const startOver = (fun: boolean, name: string) => { const d = draft(fun); if (d) own.set(mine(fun) + '-old', d); const n = fresh(fun, name); own.set(mine(fun), n); tidyPics(); return n; };
export const older = (fun: boolean) => { const d = own.get<Draft>(mine(fun) + '-old'); return d?.list?.some(begun) ? d : null; };

/** Somebody's quiz for the night, kept on this phone until it's played. */
export const keepSent = (z: Quiz, fun: boolean) => { own.set(sent(fun), { ...z, by: null }); tidyPics(); };
export const theirs = (fun: boolean) => own.get<Quiz>(sent(fun));
/** Opens a file: its pictures are kept too. 'bad' if it isn't a quiz, 'full' if there's no room for it here. */
export function openFile(text: string): { z: Quiz; fun: boolean } | 'bad' | 'full' {
  const f = fromFile(text) as { z: Quiz; fun: boolean; pics: [string, string][] } | null; if (!f) return 'bad';
  for (const [id, c] of f.pics) if (!pics.get(id)) { if (!pics.put(id, c, true)) return 'bad'; note(id); if (!own.safe('pic-' + id)) return 'full'; }
  return { z: f.z, fun: f.fun };
}
export const asFile = (z: Quiz, fun: boolean) => toFile(z, fun, pics.get) as string;
export const pictures = (z: Quiz | null) => picIds(z) as string[];

// Which pictures belong to quizzes, so that they can go when nothing uses them any more.
export const note = (id: string) => { const l = own.get<string[]>('qpics') ?? []; if (!l.includes(id)) own.set('qpics', [...l, id]); };
/** Lets go of pictures that are in none of the quizzes here. */
export function tidyPics() {
  const all = own.get<string[]>('qpics') ?? []; if (!all.length) return;
  const used = new Set(['myquiz', 'myvotes', 'myquiz-old', 'myvotes-old', 'fquiz', 'fvotes'].flatMap(k => picIds(own.get(k)) as string[])), gone = all.filter(id => !used.has(id)); if (!gone.length) return;
  gone.forEach(pics.drop); own.set('qpics', all.filter(id => used.has(id)));
}

// Opening the writer from inside a room, where it lies over everything until a game starts.
let at: boolean | null = null; const ears = new Set<() => void>();
export const openWriter = (fun: boolean | null) => { at = fun; ears.forEach(f => f()); };
export const useWriter = () => useSyncExternalStore(f => { ears.add(f); return () => { ears.delete(f); }; }, () => at, () => at);
