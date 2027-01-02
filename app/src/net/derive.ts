import { hmac } from '@noble/hashes/hmac';
import { sha256 } from '@noble/hashes/sha2';
import { hex, utf8 } from './bytes';

// How a family key, a name and a PIN become a login. It must give exactly what version 1 gives (lamma/js/cloud.js), or nobody could sign in.
/** A name the way it's compared: capitals, extra spaces and how an accent was typed make no difference. */
export const tidy = (name: string) => name.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
export const printOf = (key: string) => hex(sha256(utf8(key)));
export const idOf = (family: string, name: string) => printOf(family + '|' + tidy(name)).slice(0, 32);
/** What a group's card says to show it's the family's own (groups.ts). It gives nothing away about the key. */
export const proofOf = (family: string, groupKey: string) => printOf(`layali-family|${family}|${groupKey}`).slice(0, 16);
/** The key of somebody's own drawer (vault.ts), from what their name and PIN turned into. */
export const ownOf = (l: { email: string; password: string }) => printOf(`layali-own|${l.email}|${l.password}`);
const ROUNDS = 60000;
/** 60,000 rounds. A browser does it by itself at once; an app takes a few seconds, in pieces, so the screen doesn't freeze. */
export async function stretch(pin: string, salt: string) {
  const own = globalThis.crypto?.subtle;
  if (own) { const k = await own.importKey('raw', utf8(pin), 'PBKDF2', false, ['deriveBits']); return hex(new Uint8Array(await own.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf8(salt), iterations: ROUNDS }, k, 256))); }
  return slowly(pin, salt);
}
/** PBKDF2 for one block of 32 bytes. The library's own says it lets go now and then, but only to other promises: the screen would still freeze. */
export async function slowly(pin: string, salt: string) {
  const start = hmac.create(sha256, utf8(pin)) as any, u = new Uint8Array(32); let spare = start._cloneInto(); spare.update(utf8(salt)).update(new Uint8Array([0, 0, 0, 1])).digestInto(u); const out = u.slice(); let t = Date.now();
  for (let i = 1; i < ROUNDS; i++) {
    spare = start._cloneInto(spare); spare.update(u).digestInto(u); for (let k = 0; k < 32; k++) out[k] ^= u[k];
    if (!(i % 64) && Date.now() - t > 12) { await new Promise(r => setTimeout(r)); t = Date.now(); }
  }
  return hex(out);
}
export async function login(family: string, name: string, pin: string, how = stretch) { const id = idOf(family, name); return { email: `p${id}@lamma.example`, password: await how(pin, id) }; }
