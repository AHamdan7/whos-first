import { useSyncExternalStore } from 'react';
import { photosFrom } from '../ui/photos';
import { setPref } from '../ui/prefs';
import { pics } from './pics';
import { Session } from './session';
import { testing } from './where';

/** This phone's session. There is only one. Fetched when someone starts or joins: nothing on the first screen may import it. */
export const session = new Session();
photosFrom({ get: id => pics.show(id), hear: f => pics.hear(f) });
if (testing) (globalThis as any).gn = { session, pics, lang: (l: 'en' | 'ar') => setPref('lang', l) };

/** Draws again whenever anything in the room changes. */
export function useSession() { useSyncExternalStore(session.hear, session.version, session.version); return session; }
