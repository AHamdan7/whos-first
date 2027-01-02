import { apart, halves } from '../rules/util.js';
import type { Lang } from '../words';

/** Content is written as [English, Arabic], and what people type is one piece of text, or both with a dot between: "Who is late? · من يتأخر؟". Either becomes what Peek wants. */
export type Both = string | [string, string] | string[];
export const both = (x: Both) => { if (Array.isArray(x)) return { en: x[0], ar: x[1] ?? x[0] }; const s = String(x ?? ''), two = halves(s) as [string, string] | null; return !two ? { en: s, ar: s } : apart(...two) > 0 ? { en: two[1], ar: two[0] } : { en: two[0], ar: two[1] }; };
/** The one for this person. */
export const one = (x: Both, L: Lang) => both(x)[L];
