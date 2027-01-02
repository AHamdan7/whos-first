import { deflateSync, inflateSync } from 'fflate';
import { cleanQuiz } from './games/family.js';
import { apart, arabic, digits, isBoth, number } from './util.js';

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
export const playable = x => x && Array.isArray(x.list) ? cleanQuiz({ ...x, list: x.list.filter(q => q && begun(q) && !lacks(q)).map(q => x.two ? inBoth(q, x.tr ?? {}) : q).map(q => q.k ? q : { ...q, o: [q.o[0], ...q.o.slice(1).filter(tidy)] }) }) : null;

// --- in both languages. While it's being written, the draft has `tr`: each text, and the same in the other language. So changing an answer also lets go of what it was called before.
// To be played they become one text with a dot between, which every phone splits again. ---
const plain = v => tidy(v).replaceAll(' · ', ', ');
/** One text from two. Only if they really are in two languages: a name or a year stays as it is. */
export const paired = (a, b) => isBoth(tidy(a)) || !tidy(b) || !apart(a, b) ? tidy(a) : `${plain(a)} · ${plain(b)}`;
/** A question with both languages in each of its texts. Two answers that came out the same stay as they were: nobody could choose between them. */
export const inBoth = (q, tr) => { const two = x => paired(x, tr[tidy(x)]); return { ...q, q: two(q.q), ...(q.o ? { o: q.o.map(x => twice(q, tr, x) ? tidy(x) : two(x)) } : {}), ...(q.note === undefined ? {} : { note: two(q.note) }) }; };
/** Is this answer, in the other language, the same as another one? */
export const twice = (q, tr, x) => { const of = v => tidy(tr[tidy(v)]).toLowerCase(), me = of(x); return !!me && (q.o ?? []).some(y => tidy(y) && tidy(y) !== tidy(x) && of(y) === me); };
/** Everything in these questions that can be translated, each once. Not numbers, and not what already has both. */
export const texts = list => [...new Set(list.flatMap(q => !begun(q) ? [] : [q.q, ...(q.k === 'tf' || q.k === 'num' || q.who ? [] : q.o ?? []), q.note].map(tidy)).filter(x => /\p{L}/u.test(x) && !isBoth(x)))];
/** The language they aren't in: whichever most of the questions are not. */
export const otherOf = (list, L = 'en') => { const q = list.map(x => tidy(x.q)).filter(Boolean), n = q.filter(arabic).length; return q.length ? n * 2 > q.length ? 'en' : 'ar' : L === 'ar' ? 'en' : 'ar'; };
/** Some of them as numbered lines, for a translator or a relative. Each has its number in `all`, every line that was ever given, so an answer to an earlier copy still finds its place. */
export const asLines = (out, all = out) => out.map(x => `${all.indexOf(x) + 1}. ${x}`).join('\n');
const NUMBER = /^[\u200e\u200f\u202a-\u202e\u2066-\u2069*]*([\d٠-٩]{1,3})\s*[.):\-،]\s*(.+)$/;
/** What came back: each line goes by its number in `all`, or by its place in `out`, the last lines that were given, if the numbers were lost or began again at 1. A line without one carries on the line above it.
 *  `to`: the language that was asked for, 'ar' or 'en'. `tr`: what was understood, and only what is in another language now, or was in that one already (a name). `why` if nothing was: `count` too many or too few lines, `same` it isn't translated. */
export function fromLines(all, text, out = all, to) {
  const rows = String(text ?? '').split(/\r?\n/).map(tidy), lines = rows.filter(Boolean), seen = [], tr = {}, no = why => ({ tr: {}, got: 0, why, lines: lines.length }); let on = null;
  for (const l of rows) { const m = NUMBER.exec(l); if (m) seen.push(on = { n: +digits(m[1]), v: m[2] }); else if (!l) on = null; else if (on && arabic(l) === arabic(on.v)) on.v += ' ' + l; }
  let pairs;
  if (seen.length >= Math.min(out.length, lines.length) / 2 && seen.length) {
    const anew = seen.length === out.length && seen.every((x, i) => x.n === i + 1), from = anew ? out : all; if (seen.some(x => x.n < 1 || x.n > from.length)) return no('count'); pairs = seen.map(x => [from[x.n - 1], x.v]);
  } else if (lines.length === out.length) pairs = lines.map((l, n) => [out[n], l]); else return no('count');
  let moved = 0; for (const [a, b] of pairs) if (!(a in tr) && (apart(a, b) ? ++moved : to && arabic(b) === (to === 'ar'))) tr[a] = b.slice(0, 200);
  const got = Object.keys(tr).length; return got && (moved || got === pairs.length) ? { tr, got } : no('same');
}
