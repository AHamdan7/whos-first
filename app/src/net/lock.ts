import { gcm } from '@noble/ciphers/aes';
import { x25519 } from '@noble/curves/ed25519';
import { sha256 } from '@noble/hashes/sha2';
import { from64, hex, join, text, toWeb, utf8 } from './bytes';
import { random } from './random';

// Everything phones say to each other passes through public relays, so it's all scrambled with the room's own key: 32 random bytes that
// travel in the invite link, after the #. Someone who only has the six digits knocks on the door and is handed the key, sealed for them alone.
const mix = (name: string, ...b: Uint8Array[]) => sha256(join(utf8('layali-2 ' + name + '|'), ...b));

/** Scrambles. The first 12 bytes are different every time, which also lets a phone drop repeats without opening them. */
export const seal = (key: Uint8Array, b: Uint8Array) => { const iv = random(12); return join(iv, gcm(key, iv).encrypt(b)); };
/** Opens, or gives null if it wasn't scrambled with this key or was changed on the way. */
export const open = (key: Uint8Array, b: Uint8Array) => { try { return b.length > 28 ? gcm(key, b.slice(0, 12)).decrypt(b.slice(12)) : null; } catch { return null; } };
export const sealJson = (key: Uint8Array, v: unknown) => seal(key, utf8(JSON.stringify(v)));
export const openJson = (key: Uint8Array, b: Uint8Array): any => { const o = open(key, b); if (!o) return null; try { return JSON.parse(text(o)); } catch { return null; } };

export const newKey = () => toWeb(random(32));
/** What a room key turns into: the address its messages go to, and the key they're scrambled with. Neither gives away the other. */
export function roomOf(key: string) { const k = from64(key)!; return { base: 'layali/2/' + hex(mix('place', k)).slice(0, 32), key: mix('lock', k) }; }

/** A group's drawer in the database, or a person's own (vault.ts): where it is, and the key everything in it is scrambled with. `secret`: a group's key, or what a name and a PIN turn into. */
export const drawerOf = (secret: Uint8Array) => ({ at: hex(mix('drawer', secret)).slice(0, 32), key: mix('drawer lock', secret) });

// The door. A knock is a fresh public key; the answer is the room key, which only the one who knocked can open.
export const doorOf = (code: string) => 'layali/2/door/' + hex(mix('door', utf8(code))).slice(0, 24);
export const answerAt = (door: string, pub: Uint8Array) => door + '/' + hex(mix('answer', pub)).slice(0, 24);
export const knocker = () => { const own = random(32); return { own, pub: x25519.getPublicKey(own) }; };
/** The same knock sent twice must not look like a repeat, so it starts with something new. */
export const knock = (pub: Uint8Array) => join(random(12), pub);
export const knockOf = (b: Uint8Array) => b.length === 44 ? b.slice(12) : null;
export function answer(pub: Uint8Array, key: string) {
  const me = knocker(); let both; try { both = x25519.getSharedSecret(me.own, pub); } catch { return null; }
  return join(random(12), me.pub, seal(mix('hand', both, pub, me.pub), from64(key)!));
}
export function readAnswer(own: Uint8Array, pub: Uint8Array, b: Uint8Array) {
  const theirs = b.slice(12, 44); let both; try { both = x25519.getSharedSecret(own, theirs); } catch { return null; }
  const k = open(mix('hand', both, pub, theirs), b.slice(44)); return k?.length === 32 ? toWeb(k) : null;
}
