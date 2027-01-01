import { deflateSync, inflateSync } from 'fflate';
import { cleanQuiz } from './games/family.js';
import { number } from './util.js';

// Packs a quiz into a link that can be sent on WhatsApp, and opens it again. The same format as version 1, so old links still open.
// A quiz with pictures travels as a file instead, also the same as version 1's.
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function pack(z) {
  const u = new TextEncoder().encode(JSON.stringify([z.name, z.secs, z.t, z.list.map(({ q, o, p, pk, blur, ...x }) => [q, o ?? [], x])]));
  return 'z' + b64(deflateSync(u, { level: 9 }));
}
export async function unpack(s) {
  const u = un64(s.slice(1)), [name, secs, t, list] = JSON.parse(new TextDecoder().decode(s[0] === 'z' ? inflateSync(u) : u));
  return { name, secs, t, list: list.map(([q, ...o]) => Array.isArray(o[0]) ? { q, ...(o[0].length ? { o: o[0] } : {}), ...o[1] } : { q, o }) };
}
export const picIds = z => (z?.list ?? []).map(q => q.p).filter(Boolean);

/** A quiz as a file, with its scrambled pictures. `pic(id)` gives one. */
export const toFile = (z, fun, pic) => JSON.stringify({ lamma: 1, ...(fun ? { fun: 1 } : {}), quiz: z, pics: Object.fromEntries(picIds(z).map(id => [id, pic(id)]).filter(([, c]) => c)) });
/** What's in one, from either version, or null if it isn't a quiz. */
export function fromFile(text) {
  if (typeof text !== 'string' || text.length > 9e6) return null;
  try { const d = JSON.parse(text), z = cleanQuiz(d.quiz); return z && { z, fun: !!d.fun, pics: picIds(z).filter(id => typeof d.pics?.[id] === 'string').map(id => [id, d.pics[id]]) }; } catch { return null; }
}

// What a question that's being written still needs.
const tidy = v => String(v ?? '').replace(/\s+/g, ' ').trim();
/** Has anything been put into this question yet? */
export const begun = q => !!(tidy(q.q) || (q.o ?? []).some(tidy) || q.p || tidy(q.note) || q.k === 'num' && tidy(q.a));
/** The first thing it lacks, in one word, or null if it's ready: `q` the question, `right` or `wrong` an answer, `tf` which it is, `num` the number, `two` choices, `same` twice the same answer. */
export function lacks(q) {
  const o = (q.o ?? []).map(tidy), has = o.filter(Boolean), same = new Set(has.map(x => x.toLowerCase())).size < has.length;
  if (!tidy(q.q)) return 'q';
  if (q.k === 'tf') return q.a === 0 || q.a === 1 ? null : 'tf';
  if (q.k === 'num') return number(q.a) === null ? 'num' : null;
  if (q.k === 'vote') return q.who ? null : has.length < 2 ? 'two' : same ? 'same' : null;
  return !o[0] ? 'right' : has.length < 2 ? 'wrong' : same ? 'same' : null;
}
/** Every question that has been started and isn't ready: where it is, and what it lacks. */
export const unready = list => list.flatMap((q, i) => begun(q) && lacks(q) ? [{ i, why: lacks(q) }] : []);
/** The quiz as it can be played, from one that's being written: only the questions that are ready. Null if there are none. */
export const playable = x => x && Array.isArray(x.list) ? cleanQuiz({ ...x, list: x.list.filter(q => q && begun(q) && !lacks(q)).map(q => q.k ? q : { ...q, o: [q.o[0], ...q.o.slice(1).filter(tidy)] }) }) : null;
