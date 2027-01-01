import type { Lang } from '../words';

/** Content is written as [English, Arabic], and what people type is one piece of text. Either becomes what Peek wants. */
export type Both = string | [string, string] | string[];
export const both = (x: Both) => Array.isArray(x) ? { en: x[0], ar: x[1] ?? x[0] } : { en: String(x ?? ''), ar: String(x ?? '') };
/** The one for this person. */
export const one = (x: Both, L: Lang) => both(x)[L];
