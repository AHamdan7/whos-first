// Small helpers shared by the rules and the screens. No network, no page access.
export const uid = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const int = (v, a, b, d = a) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(Math.round(+v), a, b) : d;

// Repeatable randomness: the same seed gives the same grid on every phone.
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function shuffle(list, r = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// ٣ and ۳ both become 3, so people can type numbers on whichever keyboard is open.
export const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0);

// "3,5" and "٣٫٥" are three and a half, "1,984" is one thousand nine hundred and eighty-four.
export function number(v) {
  let s = digits(v).replace(/[٬\s]/g, '').replace(/[٫،]/g, m => m === '٫' ? '.' : ',');
  if (/^-?\d+,\d+$/.test(s) && !/^-?[1-9]\d{0,2},\d{3}$/.test(s)) s = s.replace(',', '.');
  const n = parseFloat(s.replace(/,/g, '')); return Number.isFinite(n) && Math.abs(n) < 1e12 ? n : null;
}
// Older phones don't have .at() yet.
for (const T of [Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });

// Removes accents, vowel marks and hamza seats so "أَسَد" and "اسد" count as the same word.
const bare = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
  .replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
export function norm(s) {
  let t = bare(s).replace(/^(the|a|an) (?=.)/, '');
  if (/^ال.{3,}/.test(t)) t = t.slice(2);
  return /^[a-z ]{5,}s$/.test(t) && !/ss$/.test(t) ? t.slice(0, -1) : t;
}
export function startsWith(text, letter) {
  const t = bare(text), ok = [letter.en?.toLowerCase(), ...(letter.ar ?? []).map(bare)].filter(Boolean);
  return ok.some(l => t.startsWith(l) || (t.startsWith('ال') && t.slice(2).startsWith(l)));
}

// A letter-game answer has to start with the letter and be a real attempt: "M" or "MM" on its own is worth nothing.
export const fits = (text, L) => startsWith(text, L) && new Set(norm(text)).size > 1;
