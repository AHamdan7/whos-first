import * as SecureStore from 'expo-secure-store';

/** The family key and the sign-in, in the phone's own locked place. Read once at the start, then instant. */
const NAMES = ['fam', 'famok', 'user', 'own'], kept = new Map<string, string>();
export const safe = {
  ready: Promise.all(NAMES.map(async k => { const v = await SecureStore.getItemAsync('gn2-' + k).catch(() => null); if (v !== null && !kept.has(k)) kept.set(k, v); })).then(() => {}),
  get<T>(name: string): T | null { try { return JSON.parse(kept.get(name) ?? 'null') as T | null; } catch { return null; } },
  set(name: string, value: unknown) {
    if (value === null || value === undefined) { kept.delete(name); SecureStore.deleteItemAsync('gn2-' + name).catch(() => {}); return; }
    const text = JSON.stringify(value); kept.set(name, text); SecureStore.setItemAsync('gn2-' + name, text).catch(() => {});
  },
};
