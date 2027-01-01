import { store } from './store';

/** The room this phone is in, or was in not long ago without leaving it. */
export type Before = { code: string; key: string; t: number; by?: string; host?: boolean };
const LAST = 6 * 36e5, SOON = 30 * 6e4;
export function before(from: { get<T>(k: string): T | null } = store): Before | null {
  const ok = (x: any) => x?.key && Date.now() - x.t < LAST, h = from.get<any>('host'), l = from.get<any>('last');
  return ok(h) && !(ok(l) && l.key !== h.key && l.t > h.t) ? { code: h.code, key: h.key, t: h.t, host: true } : ok(l) ? l : null;
}
/** A refresh, a call, or the app closed for a moment: straight back to your seat. After half an hour Home offers it instead. */
export const stillIn = (b = before()) => !!b && Date.now() - b.t < SOON;
