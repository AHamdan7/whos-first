import { from64, hex, to64 } from './bytes';
import { open, seal } from './lock';
import { random } from './random';
import { store } from './store';

// Photos of people, and pictures in quizzes. Each is a small JPEG, kept as text. A quiz's or a baby's picture has a key of its own, which
// travels with its question, so phones can fetch everything early without anyone peeking. People's photos need no key: the room's lock is enough.
// They go from phone to phone, never to a website or a database (D9).
const have = new Map<string, string>(), shown = new Map<string, { key?: string; u: string }>(), ears = new Set<() => void>(), IN = 'pic-';
export const okPic = (id: unknown): id is string => typeof id === 'string' && /^[0-9a-f]{16}$/.test(id);
const tell = () => ears.forEach(f => f());

export const pics = {
  /** What's stored and sent: letters nobody can read, or a photo of a person. */
  get(id: string): string | null { if (!have.has(id)) { const s = store.get<string>(IN + id); if (s) have.set(id, s); } return have.get(id) ?? null; },
  /** `keep` also remembers it after the app is closed. */
  put(id: string, c: string, keep = false) {
    if (!okPic(id) || typeof c !== 'string' || c.length > 100000 || !/^[\w+/]+=*$/.test(c)) return false;
    have.set(id, c); if (keep) store.set(IN + id, c); tell(); return true;
  },
  drop(id: string) { have.delete(id); shown.delete(id); store.set(IN + id, null); tell(); },
  missing: (ids: (string | undefined | null)[]) => [...new Set(ids)].filter(id => okPic(id) && !pics.get(id)) as string[],
  /** An address an Image can show, or nothing while it's on its way. `key` for pictures that have one. */
  show(id?: string | null, key?: string): string | undefined {
    if (!id) return undefined; const got = shown.get(id); if (got && got.key === key) return got.u;
    const c = pics.get(id); if (!c) return undefined;
    let b64 = c; if (key) { const k = from64(key), b = from64(c), o = k && b && open(k, b); if (!o) return undefined; b64 = to64(o); }
    const u = 'data:image/jpeg;base64,' + b64; shown.set(id, { key, u }); return u;
  },
  /** Takes a small JPEG (as base64) in, and gives the name it goes by. `locked` gives it a key of its own. */
  add(jpeg: string, locked = false): { p: string; pk?: string } | null {
    const p = hex(random(8)); if (!locked) return pics.put(p, jpeg, true) ? { p } : null;
    const k = random(16), b = from64(jpeg); return b && pics.put(p, to64(seal(k, b)), true) ? { p, pk: to64(k) } : null;
  },
  /** Called when a picture arrives or goes. */
  hear(f: () => void) { ears.add(f); return () => { ears.delete(f); }; },
};
