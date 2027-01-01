// Turning words into bytes and back. Nothing here needs a browser.
const enc = new TextEncoder(), dec = new TextDecoder();
export const utf8 = (s: string) => enc.encode(s);
export const text = (b: Uint8Array) => dec.decode(b);
export const hex = (b: Uint8Array) => { let s = ''; for (const x of b) s += x.toString(16).padStart(2, '0'); return s; };
export const join = (...list: Uint8Array[]) => { const out = new Uint8Array(list.reduce((n, b) => n + b.length, 0)); let at = 0; for (const b of list) { out.set(b, at); at += b.length; } return out; };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', WEB = ABC + '-_', PLAIN = ABC + '+/';
const write = (b: Uint8Array, set: string, pad: string) => {
  let s = ''; const out: string[] = [];
  for (let i = 0; i < b.length; i += 3) {
    const n = b[i] << 16 | (b[i + 1] ?? 0) << 8 | (b[i + 2] ?? 0), left = b.length - i;
    s += set[n >> 18] + set[n >> 12 & 63] + (left > 1 ? set[n >> 6 & 63] : pad) + (left > 2 ? set[n & 63] : pad);
    if (s.length > 8000) { out.push(s); s = ''; }
  }
  return out.join('') + s;
};
const at = new Uint8Array(128).fill(255); [...PLAIN].forEach((c, i) => { at[c.charCodeAt(0)] = i; }); at[45] = 62; at[95] = 63;
/** Letters that are safe in a web address. */
export const toWeb = (b: Uint8Array) => write(b, WEB, '');
export const to64 = (b: Uint8Array) => write(b, PLAIN, '=');
/** Reads either kind. Anything that doesn't belong gives null. */
export function from64(s: string): Uint8Array<ArrayBuffer> | null {
  const t = s.replace(/=+$/, ''), out = new Uint8Array(Math.floor(t.length * 3 / 4)); let n = 0, bits = 0, k = 0;
  for (let i = 0; i < t.length; i++) { const v = at[t.charCodeAt(i)] ?? 255; if (v > 63) return null; n = (n << 6 | v) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; out[k++] = n >> bits & 255; } }
  return out;
}
