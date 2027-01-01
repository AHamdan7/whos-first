import type { Lang } from '../words';

/** Content is written as [English, Arabic], and what people type is one piece of text, or both with a dot between: "Who is late? · من يتأخر؟". Either becomes what Peek wants. */
const ARABIC = /[\u0600-\u06FF]/;
export type Both = string | [string, string] | string[];
export const both = (x: Both) => { if (Array.isArray(x)) return { en: x[0], ar: x[1] ?? x[0] }; const s = String(x ?? ''), i = s.indexOf(' · '), a = s.slice(0, i), b = s.slice(i + 3); return i < 0 || ARABIC.test(a) === ARABIC.test(b) ? { en: s, ar: s } : ARABIC.test(a) ? { en: b, ar: a } : { en: a, ar: b }; };
/** The one for this person. */
export const one = (x: Both, L: Lang) => both(x)[L];
