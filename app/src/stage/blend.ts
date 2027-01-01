import { mix } from '../ui/theme/colours.js';

const mixed = new Map<string, string>();
/** Part of the way from one colour to another, in sixteenths. */
export const blend = (a: string, b: string, t: number) => { const n = Math.round(Math.min(1, Math.max(0, t)) * 16); if (!n) return a; if (n === 16) return b; const k = a + b + n; let v = mixed.get(k); if (!v) mixed.set(k, v = mix(a, b, n / 16)); return v!; };
