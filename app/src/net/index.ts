import { useSyncExternalStore } from 'react';
import { photosFrom } from '../ui/photos';
import { setPref } from '../ui/prefs';
import { cloud } from './cloud';
import { family } from './family';
import { pics } from './pics';
import { Session } from './session';
import { testing } from './where';

/** This phone's session. There is only one. Fetched when someone starts or joins: nothing on the first screen may import it. */
export const session = new Session();
family(session);
void cloud.ready.then(() => cloud.flush());
photosFrom({ get: id => pics.show(id), hear: f => pics.hear(f) });
if (testing) (globalThis as any).gn = { session, pics, cloud, lang: (l: 'en' | 'ar') => setPref('lang', l) };

/** Draws again whenever anything in the room changes. */
export function useSession() { useSyncExternalStore(session.hear, session.version, session.version); return session; }
/** The drawing so far. Only what uses this is drawn again as a line comes in, not the rest of the screen. `has`: for whoever is drawing, how much they have themselves: they only need to hear of more than that. */
export function useInk(has?: () => number): any[] { const at = () => has && session.ops.length <= has() ? -1 : session.inkVersion(); useSyncExternalStore(session.hearInk, at, at); return session.ops; }
