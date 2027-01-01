import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform } from 'react-native';
import { closeOne, wentTo } from '../ui/back';
import { Edge } from '../ui/Edge';

/** The few places outside a room. Inside a room, the room's state decides what you see, not this. Add names as they're built. */
export type Place = 'home' | 'profile' | 'rankings' | 'lane' | 'gallery';
type Nav = { at: Place; canBack: boolean; go(to: Place): void; back(): void };

const Ctx = createContext<Nav | null>(null);
export const useScreen = () => useContext(Ctx)!;
const web = Platform.OS === 'web';
type Mark = { gn2?: number } | null;       // how deep we were, kept in the browser's own history

const start: Place[] = web && new URLSearchParams(location.search).has('gallery') ? ['home', 'gallery'] : ['home'];

/** Keeps the pile of places, and listens to every kind of "back": Android's button, a swipe from the edge, the browser's. */
export function Screens({ children }: { children: ReactNode }) {
  const [pile, setPile] = useState(start), now = useRef(pile);
  now.current = pile;

  const nav = useMemo<Nav>(() => {
    const pop = () => setPile(p => p.length > 1 ? p.slice(0, -1) : p);
    return {
      at: 'home', canBack: false,
      go(to) {
        if (now.current.at(-1) === to) return;
        if (web) history.pushState({ gn2: now.current.length }, '');
        setPile(p => [...p, to]);
      },
      back() { if (now.current.length > 1) web ? history.back() : pop(); },
    };
  }, []);

  useEffect(() => {
    if (web) {
      history.replaceState({ gn2: 0 }, ''); start.slice(1).forEach((_, i) => history.pushState({ gn2: i + 1 }, ''));
      const moved = (e: PopStateEvent) => { if (wentTo(e.state)) return history.back(); const deep = (e.state as Mark)?.gn2; if (deep !== undefined) setPile(p => p.slice(0, deep + 1)); };
      addEventListener('popstate', moved);
      return () => removeEventListener('popstate', moved);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (closeOne()) return true; if (now.current.length < 2) return false; nav.back(); return true; });
    return () => sub.remove();
  }, [nav]);

  const value = useMemo(() => ({ ...nav, at: pile.at(-1)!, canBack: pile.length > 1 }), [nav, pile]);
  return <Ctx.Provider value={value}><Edge on={value.canBack} back={nav.back}>{children}</Edge></Ctx.Provider>;
}
