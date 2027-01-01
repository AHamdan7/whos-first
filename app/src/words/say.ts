/** One thing the app says. `{name}` and `{n}` are filled in. A counted phrase has a form for each kind of number: Arabic needs up to five. */
export type Phrase = string | { one: string; two?: string; few?: string; many?: string; other: string };
export type Vals = Record<string, string | number>;
export type Lang = 'en' | 'ar';

const form = (L: Lang, n: number) => {
  if (n === 1) return 'one';
  if (L === 'en') return 'other';
  if (n === 2) return 'two';
  const r = n % 100; return r >= 3 && r <= 10 ? 'few' : r >= 11 ? 'many' : 'other';
};
const ARABIC = /[\u0600-\u06FF]/, LATIN = /[A-Za-z]/;
// A name in the other alphabet is fenced off with two invisible marks, so it can't drag the words and dots round it to the wrong side.
const fence = (L: Lang, v: string | number) => typeof v === 'string' && (L === 'en' ? ARABIC : LATIN).test(v) ? `\u2068${v}\u2069` : String(v);

/** Puts a phrase into words. `n` chooses the form of a counted one. */
export function phrase(L: Lang, p: Phrase, vals: Vals = {}): string {
  const s = typeof p === 'string' ? p : p[form(L, Number(vals.n ?? 0))] ?? p.other;
  return s.replace(/\{(\w+)\}/g, (all, k) => k in vals ? fence(L, vals[k]) : all);
}
