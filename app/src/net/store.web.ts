import { IN } from '../edition';
import { oldPicture } from './moved';      // brings over what version 1 left here, before anything below is read

/** The same as store.ts, straight on the browser's own storage. In a private window it may refuse: then things last until the page closes. */
const spare = new Map<string, string>(), stuck = new Set<string>();      // `stuck`: there was no room for the newest, so what the browser has is old
const read = (k: string) => { if (stuck.has(k)) return spare.get(k) ?? null; try { return localStorage.getItem(k) ?? spare.get(k) ?? null; } catch { return spare.get(k) ?? null; } };
export const store = {
  ready: Promise.resolve(),
  get<T>(name: string): T | null { try { return (JSON.parse(read(IN + name) ?? 'null') ?? oldPicture(name, localStorage)) as T | null; } catch { return null; } },
  set(name: string, value: unknown) {
    const gone = value === null || value === undefined, text = JSON.stringify(value), k = IN + name;
    gone ? spare.delete(k) : spare.set(k, text);
    try { gone ? localStorage.removeItem(k) : localStorage.setItem(k, text); stuck.delete(k); } catch { stuck.add(k); /* full, or refused */ }
  },
  /** Will this still be here after the page closes? Not in some private windows, nor when the browser's space is full. */
  safe: (name: string) => { try { return localStorage.getItem(IN + name) === spare.get(IN + name); } catch { return false; } },
};
