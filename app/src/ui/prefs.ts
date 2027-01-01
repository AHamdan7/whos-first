import { useSyncExternalStore } from 'react';
import { store } from '../net/store';
import { BACKS, FRONTS, LOUNGES, TABLES, TONES, WOODS } from './theme/colours.js';

/** What a person has chosen for their own phone: lounge, light and language. Kept on the phone, and everything follows at once. */
export type Lounge = { table: keyof typeof TABLES; wood: keyof typeof WOODS; tone: keyof typeof TONES; front: keyof typeof FRONTS; back: keyof typeof BACKS };
export type Light = 'auto' | 'dark' | 'light';
export type Lang = 'en' | 'ar';
type Prefs = { lounge: Lounge; light: Light; lang: Lang | null; /** Text this much larger than the phone's own size. */ text: number; sound: boolean; /** Taps you can feel. */ buzz: boolean };       // lang null: whatever the phone speaks

const PARTS = { table: TABLES, wood: WOODS, tone: TONES, front: FRONTS, back: BACKS };
export const LOUNGE_PARTS = Object.keys(PARTS) as (keyof Lounge)[];
export const justParts = (l: Lounge): Lounge => ({ table: l.table, wood: l.wood, tone: l.tone, front: l.front, back: l.back });
export const START = justParts(LOUNGES[0] as Lounge);

/** Anything saved by an older copy, or damaged, falls back part by part to the lounge everyone starts with. */
export const mend = (saved: unknown): Lounge => {
  const l = (saved && typeof saved === 'object' ? saved : {}) as Record<string, string>;
  return Object.fromEntries(LOUNGE_PARTS.map(k => [k, Object.hasOwn(PARTS[k], l[k] ?? '') ? l[k] : START[k]])) as Lounge;
};
/** As on my phone, larger, largest. */
export const TEXT = [1, 1.15, 1.3];
const load = (): Prefs => {
  const light = store.get<Light>('light'), lang = store.get<Lang>('lang'), text = store.get<number>('text');
  return { lounge: mend(store.get('lounge')), light: light === 'dark' || light === 'light' ? light : 'auto', lang: lang === 'en' || lang === 'ar' ? lang : null, text: TEXT.includes(text as number) ? text! : 1, sound: store.get('sound') !== false, buzz: store.get('buzz') !== false };
};

let now = load(); const ears = new Set<() => void>();
const tell = () => ears.forEach(f => f());
store.ready.then(() => { now = load(); tell(); });
export const hearPrefs = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export const prefs = () => now;
export const usePrefs = () => useSyncExternalStore(hearPrefs, prefs, prefs);
export function setPref<K extends keyof Prefs>(k: K, v: Prefs[K]) { now = { ...now, [k]: v }; store.set(k, k === 'light' && v === 'auto' ? null : v); tell(); }

const same = (a: Lounge, b: Lounge) => LOUNGE_PARTS.every(k => a[k] === b[k]);
/** The name of the ready-made lounge this is, or null for someone's own mix. */
export const loungeKey = (l: Lounge): string | null => LOUNGES.find(x => same(x as Lounge, l))?.k ?? null;
/** This phone's lounge, and a way to change all of it or one part. */
export function useLounge() {
  const { lounge, light } = usePrefs();
  return { lounge, light, name: loungeKey(lounge), set: (part: Partial<Lounge>) => setPref('lounge', mend({ ...prefs().lounge, ...part })), setLight: (l: Light) => setPref('light', l) };
}
