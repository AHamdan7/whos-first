import { useSyncExternalStore } from 'react';
import { portraits } from '../ui/portraits';
import { store } from './store';
import type { Me } from './types';

// Who I am on this phone: kept here, and told to a room when I come in. Home uses it too, so nothing heavy may be imported.
const uid = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
let now: Me | null = null; const ears = new Set<() => void>();
const read = (): Me => { const m = store.get<Me>('me'); return { id: m?.id || uid(), name: m?.name ?? '', av: m?.av ?? portraits[Math.floor(Math.random() * portraits.length)].n, ...(m?.ph ? { ph: m.ph } : {}) }; };
export const me = () => now ??= read();
/** True once they've said who they are. */
export const known = () => !!me().name;
export function setMe(part: Partial<Me>) { now = { ...me(), ...part }; if (!now.ph) delete now.ph; store.set('me', now); ears.forEach(f => f()); }
store.ready.then(() => { if (store.get('me')) { now = read(); ears.forEach(f => f()); } });
export const useMe = () => useSyncExternalStore(f => { ears.add(f); return () => { ears.delete(f); }; }, me, me);
