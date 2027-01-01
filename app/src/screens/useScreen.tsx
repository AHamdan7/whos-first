import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform } from 'react-native';
import { before, stillIn } from '../net/before';
import { readFamily, readInvite } from '../net/invite';
import { closeOne, forgetOpen, holdBack, held, wentTo } from '../ui/back';
import { Edge } from '../ui/Edge';

/** The places outside a room. `inside` is everything from the door onwards: there, the room's own state decides what you see. */
export type Place = 'home' | 'inside' | 'profile' | 'rankings' | 'gallery';
/** What to do on the way in: open a room, type a code, follow an invite, go back to the room we were in, or try the games alone. */
export type Ask = { how: 'start' | 'code' | 'back' | 'alone' } | { how: 'link'; where: string } | { how: 'family'; key: string };
type Nav = { at: Place; ask?: Ask; canBack: boolean; go(to: Place, ask?: Ask): void; back(): void; /** All the way, whatever is open. */ home(): void };

const Ctx = createContext<Nav | null>(null);
export const useScreen = () => useContext(Ctx)!;
const web = Platform.OS === 'web';
type Mark = { gn2?: number } | null;       // how deep we were, kept in the browser's own history
type Spot = { at: Place; ask?: Ask };

/** Where to begin: on your own page if it's the family link, at the door if the address is an invite, in our seat if the page was only refreshed, and at home otherwise. */
export function firstPlace(address = web ? location.href : ''): Spot[] {
  const home: Spot = { at: 'home' }, invite = readInvite(address), key = readFamily(address);
  if (web && new URLSearchParams(location.search).has('gallery')) return [home, { at: 'gallery' }];
  if (key) return [home, { at: 'profile', ask: { how: 'family', key } }];
  if (stillIn() && (!invite || invite.key === before()!.key)) return [home, { at: 'inside', ask: { how: 'back' } }];
  return invite ? [home, { at: 'inside', ask: { how: 'link', where: address } }] : [home];
}

/** Keeps the pile of places, and listens to every kind of "back": Android's button, a swipe from the edge, the browser's. */
export function Screens({ children }: { children: ReactNode }) {
  const [pile, setPile] = useState(firstPlace), now = useRef(pile), first = useRef(pile);
  now.current = pile;

  const nav = useMemo<Nav>(() => {
    const pop = () => setPile(p => p.length > 1 ? p.slice(0, -1) : p);
    return {
      at: 'home', canBack: false,
      go(to, ask) {
        if (now.current.at(-1)?.at === to) return setPile(p => [...p.slice(0, -1), { at: to, ask }]);
        if (web) history.pushState({ gn2: now.current.length }, '');
        setPile(p => [...p, { at: to, ask }]);
      },
      back() { if (now.current.length > 1) web ? history.back() : pop(); },
      home() {
        if (now.current.length < 2) return; if (!web) return setPile(p => p.slice(0, 1));
        const s = history.state as { gn2?: number; sheet?: number } | null; forgetOpen(); history.go(-((s?.gn2 ?? now.current.length - 1) + (s?.sheet ?? 0)));
      },
    };
  }, []);

  useEffect(() => {
    if (web) {
      // The invite belongs to the door, not to home: after leaving, a refresh shouldn't walk back in.
      const plain = location.pathname + location.search, full = readInvite(location.href) ? location.href : plain;       // and the family key never stays in the address
      history.replaceState({ gn2: 0 }, '', plain); first.current.slice(1).forEach((_, i) => history.pushState({ gn2: i + 1 }, '', full));
      const moved = (e: PopStateEvent) => {
        if (wentTo(e.state)) return history.back();
        const deep = (e.state as Mark)?.gn2; if (deep === undefined) return;
        // In a room, "back" never just leaves: stay where we are, and ask.
        if (deep < now.current.length - 1 && held()) { history.pushState({ gn2: now.current.length - 1 }, ''); return holdBack.ask?.(); }
        setPile(p => p.slice(0, deep + 1));
      };
      const followed = () => { const at = location.href, key = readFamily(at); if (key) { history.replaceState(history.state, '', location.pathname + location.search); if (!held()) nav.go('profile', { how: 'family', key }); return; } if (readInvite(at) && !held()) nav.go('inside', { how: 'link', where: at }); };        // an invite opened in a page that's already here
      addEventListener('popstate', moved); addEventListener('hashchange', followed);
      return () => { removeEventListener('popstate', moved); removeEventListener('hashchange', followed); };
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (closeOne()) return true; if (held()) { holdBack.ask?.(); return true; } if (now.current.length < 2) return false; nav.back(); return true; });
    return () => sub.remove();
  }, [nav]);

  const here = pile.at(-1)!, value = useMemo(() => ({ ...nav, at: here.at, ask: here.ask, canBack: pile.length > 1 }), [nav, pile]);
  return <Ctx.Provider value={value}><Edge at={here.at + pile.length} on={value.canBack && here.at !== 'inside'} back={nav.back}>{children}</Edge></Ctx.Provider>;
}
