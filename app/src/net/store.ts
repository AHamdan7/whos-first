import AsyncStorage from '@react-native-async-storage/async-storage';

/** What this phone remembers. Everything is read into memory once, so reading is instant afterwards. Wait for `ready` before the first look.
 *  Names are kept as `gn2-<name>`: version 1 lives at the same web address, and its names start with `lamma-`. */
const IN = 'gn2-', kept = new Map<string, string>();
const read = async () => {
  const names = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(IN));
  for (const [k, v] of await AsyncStorage.multiGet(names)) if (v !== null && !kept.has(k.slice(IN.length))) kept.set(k.slice(IN.length), v);
};
export const store = {
  ready: read().catch(() => {}),
  get<T>(name: string): T | null { try { return JSON.parse(kept.get(name) ?? 'null') as T | null; } catch { return null; } },
  /** Saving `null` forgets it. */
  set(name: string, value: unknown) {
    if (value === null || value === undefined) { kept.delete(name); AsyncStorage.removeItem(IN + name).catch(() => {}); return; }
    const text = JSON.stringify(value); kept.set(name, text); AsyncStorage.setItem(IN + name, text).catch(() => {});
  },
  /** Will this still be here after the app closes? */
  safe: (name: string) => kept.has(name),
};
