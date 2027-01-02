import { useSyncExternalStore } from 'react';
import { store } from '../../net/store';

// Has this phone had the guide? Once is enough: after it, or a first game, it never comes by itself again. It stays in "You" and in the room's menu.
const ears = new Set<() => void>();
export const guided = () => !!store.get('guide');
export function setGuided() { if (guided()) return; store.set('guide', 1); ears.forEach(f => f()); }
export const useGuided = () => useSyncExternalStore(f => { ears.add(f); return () => { ears.delete(f); }; }, guided, guided);
