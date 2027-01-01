// Version 1 lived at the same web address, so in a browser version 2 can read what it saved on this phone: everything called `lamma-…`.
// It runs by itself before anything else looks at the store (store.web.ts imports it first). It copies and never moves, and never writes to a
// `lamma-` name, so version 1 goes on working. In Expo Go, another app, there's nothing to read: people sign in or open the family link there.
//   A thing is brought once. Only if version 1 changes it later, and it wasn't touched here, does it come again: a quiz someone goes on writing in version 1 until the switch.
import { PORTRAIT } from '../ui/oldPictures';

type Box = Pick<Storage, 'getItem' | 'setItem'>;
type Game = { id: string; t: number; game: string; p: unknown[] };
type Notes = { t: number; /** What each thing looked like when it came. */ h: Record<string, number>; /** When the quiz that came was last written. */ q: Record<string, number> };
const sum = (s: string) => { let h = s.length; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; };
const id8 = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
const begun = (q: any) => !!q && [q.q, q.note, q.p, ...(Array.isArray(q.o) ? q.o : []), q.k === 'num' ? q.a : ''].some(x => String(x ?? '').trim());
const isList = (x: unknown): x is any[] => Array.isArray(x);

let came: { name: string; scores: number } | null = null;
/** What came the first time, for a word of welcome. Said once. */
export const welcome = () => { const c = came; came = null; return c; };

export function bring(box: Box, phone = 'en', now = Date.now()) {
  const raw = (k: string) => { try { return box.getItem(k); } catch { return null; } }, read = (k: string): any => { try { return JSON.parse(raw(k) ?? 'null'); } catch { return null; } };
  if (raw('lamma-prefs') === null && raw('lamma-me') === null) return null;                                    // version 1 was never here
  const had = read('gn2-moved') as Notes | null, notes: Notes = { t: had?.t ?? now, h: { ...had?.h }, q: { ...had?.q } }, old = (k: string) => read('lamma-' + k), mine = (k: string) => read('gn2-' + k); let all = true;
  const put = (k: string, v: unknown) => { try { box.setItem('gn2-' + k, JSON.stringify(v)); return true; } catch { return all = false; } };
  /** Hands over what version 1 has, if it's new since the last time. It counts as brought once `take` has done it: false means there was no room, so try again next time. */
  const once = (k: string, take: (v: any) => boolean | void, same = (v: any) => JSON.stringify(v)) => { const v = old(k); if (v === null) return; const h = sum(same(v)); if (notes.h[k] !== h && take(v) !== false) notes.h[k] = h; };
  const games = (k: string) => { const l = old(k); return (isList(l) ? l : []).filter((g): g is Game => !!g?.id && isList(g.p)); }, seen = [...games('games'), ...games('cloudgames')];
  const join = (to: string, l: Game[]) => { const m = mine(to), have = isList(m) ? m : [], ids = new Set(have.map(g => g.id)), more = l.filter(g => !ids.has(g.id)); return !more.length || put(to, [...have, ...more].sort((a, b) => a.t - b.t).slice(-600)); };
  /** Has the family played it? The family quiz leaves a score behind. Votes don't, so any game since then counts. */
  const played = (t: number, fun: boolean) => seen.some(g => g.t > t && (fun || g.game === 'family'));

  once('me', v => { const m = mine('me'), name = String(v.name ?? '').trim().slice(0, 16); if (!name || m?.name) return; return put('me', { ...m, id: m?.id ?? id8(), name, av: PORTRAIT[v.av] ?? m?.av ?? 200 + Math.floor(Math.random() * 40) }); });
  once('prefs', v => {
    const lang = v.L ? 'ar' : 'en'; if (!mine('lang') && lang !== (/^ar\b/i.test(phone) ? 'ar' : 'en')) put('lang', lang);
    if (v.sound === false && mine('sound') === null) put('sound', false); if (v.big && mine('text') === null) put('text', 1.15);
  });
  // The family's key first: without it a sign-in means nothing. Version 1 only kept a key that matched.
  once('famok', v => { const f = old('fam'); if (typeof f !== 'string' || mine('fam')) return; return put('fam', f) && put('famok', v); });
  once('user', v => { if (!v.uid || !v.refresh || mine('user') || !mine('fam') || mine('fam') !== old('fam')) return; return put('user', { uid: v.uid, name: v.name, av: v.av, refresh: v.refresh, ...(v.late ? { late: true } : {}) }); }, v => v.uid + v.name);
  once('games', () => join('games', games('games'))); once('queue', () => join('queue', games('queue')));
  for (const k of ['cloudgames', 'profiles']) once(k, v => isList(v) && !mine(k) ? put(k, v) : undefined, () => 'once');     // read afresh from the family anyway
  once('used', v => { const m = mine('used') ?? {}, more = Object.entries(v).filter(([k, l]) => !(k in m) && isList(l)); return !more.length || put('used', { ...Object.fromEntries(more), ...m }); });
  once('teams', v => isList(v.places) && !mine('teams') ? put('teams', v) : undefined);

  // Quizzes. The one being written gets a mark for each question and four places for answers, and loses the empty ones at its end.
  for (const [k, fun] of [['myquiz', false], ['myvotes', true]] as const) once(k, v => {
    const list = (isList(v.list) ? v.list : []).filter(begun), m = mine(k); if (!list.length || isList(m?.list) && m.list.some(begun) && m.t !== notes.q[k]) return;
    const t = Number(v.t) || now, d = { name: String(v.name ?? ''), t, list: list.map((q: any) => ({ ...q, i: id8(), q: String(q.q ?? ''), o: [0, 1, 2, 3].map(i => String(q.o?.[i] ?? '')) })), ...(played(t, fun) ? { played: now } : {}) };
    if (!put(k, d)) return false; notes.q[k] = t;
  });
  // Questions of one's own, which version 1 mixed into the general quiz: they become a quiz, which doesn't come along to an evening by itself.
  once('own', v => {
    const list = (isList(v) ? v : []).filter(begun).slice(0, 40).map(q => ({ i: id8(), q: String(q.q ?? ''), o: [0, 1, 2, 3].map(i => String(q.o?.[i] ?? '')) })), to = ['myquiz', 'myquiz-old'].find(k => !mine(k)); if (!list.length || !to) return;
    return put(to, { name: mine('me')?.name ?? '', t: now, list, played: now });
  });
  // Somebody's quiz for the night, unless it's been played.
  for (const [k, fun] of [['fquiz', false], ['fvotes', true]] as const) once(k, v => isList(v.list) && v.list.length && !mine(k) && !played(v.t ?? 0, fun) ? put(k, { ...v, by: null }) : undefined);

  if (JSON.stringify(notes) !== JSON.stringify(had)) put('moved', notes);
  const name = mine('me')?.name; if (!had && name && old('me')?.name) came = { name, scores: seen.length };
  return { first: !had, all };
}
/** Pictures aren't copied, because a phone's browser has little room: version 1's are read where they are. Plain text there, not JSON. */
export const oldPicture = (name: string, box: Box) => { if (!/^pic-[0-9a-f]{16}$/.test(name)) return null; try { return box.getItem('lamma-' + name); } catch { return null; } };

try { if (typeof localStorage !== 'undefined') bring(localStorage, navigator.language); } catch { /* a private window, or damaged: start afresh */ }
