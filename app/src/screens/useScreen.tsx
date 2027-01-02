import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform } from 'react-native';
import { FRIENDS } from '../edition';
import { before, stillIn } from '../net/before';
import { readCode, readFamily, readInvite, readQuiz, readWrite } from '../net/invite';
import { linked } from '../net/linked';
import { closeOne, forgetOpen, holdBack, held, wentTo } from '../ui/back';
import { Edge } from '../ui/Edge';

/** The places outside a room. `inside` is everything from the door onwards: there, the room's own state decides what you see. */
export type Place = 'home' | 'inside' | 'profile' | 'rankings' | 'writer' | 'quizin' | 'gallery';
/** What to do on the way in: open a room, type a code, follow an invite, go back to the room we were in, or try the games alone. Or write a quiz, try it out, or open one that was sent (`fun`: the votes). */
export type Ask = { how: 'start' | 'back' | 'alone' } | { how: 'code'; /** From a link. */ code?: string } | { how: 'link'; where: string } | { how: 'family'; key: string } | { how: 'write' | 'try'; fun: boolean } | { how: 'quiz'; fun: boolean; data: string }
  // Groups: start one (`tonight`: only an evening; `family`: one for the family), and go to a group's room or its page.
  | { how: 'make'; tonight?: boolean; family?: boolean } | { how: 'group'; key: string };
type Nav = { at: Place; ask?: Ask; canBack: boolean; go(to: Place, ask?: Ask): void; back(): void; /** All the way, whatever is open. */ home(): void };

const Ctx = createContext<Nav | null>(null);
export const useScreen = () => useContext(Ctx)!;
const web = Platform.OS === 'web';
const plain = () => location.pathname + location.search;
/** The writer keeps its mark in the address, so that a refresh comes back to it. */
const mark = (to: Place, ask?: Ask) => to === 'writer' && ask?.how === 'write' ? ask.fun ? '#votes' : '#write' : '';
type Mark = { gn2?: number } | null;       // how deep we were, kept in the browser's own history
type Spot = { at: Place; ask?: Ask };

/** A link that opens a page of its own: the family's, one to write a quiz, or a quiz somebody sent. */
function special(address: string): Spot | null {
  if (FRIENDS) return null;
  const key = readFamily(address), write = readWrite(address), quiz = readQuiz(address);
  return key ? { at: 'profile', ask: { how: 'family', key } } : write ? { at: 'writer', ask: { how: 'write', ...write } } : quiz ? { at: 'quizin', ask: { how: 'quiz', ...quiz } } : null;
}
/** Where to begin: on a page of its own if the link is for one, at the door if the address is an invite, in our seat if the page was only refreshed, and at home otherwise. */
export function firstPlace(address = web ? location.href : ''): Spot[] {
  const home: Spot = { at: 'home' }, invite = readInvite(address), code = readCode(address), page = special(address);
  if (web && new URLSearchParams(location.search).has('gallery')) return [home, { at: 'gallery' }];
  if (page) return [home, page];
  if (stillIn() && (!invite || invite.key === before()!.key) && (!code || code === before()!.code)) return [home, { at: 'inside', ask: { how: 'back' } }];
  if (linked(address)) return [home];
  return invite ? [home, { at: 'inside', ask: { how: 'link', where: address } }] : code ? [home, { at: 'inside', ask: { how: 'code', code } }] : [home];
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
        if (web) history.pushState({ gn2: now.current.length }, '', plain() + mark(to, ask));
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
      // A link opened in this same page has already put its own step in the browser's history. That step becomes the page it leads to, so "back" and "home" count right.
      const land = (to: Place, ask?: Ask) => {
        const p = now.current; if (p.at(-1)!.at === to) { history.back(); return setPile([...p.slice(0, -1), { at: to, ask }]); }
        history.replaceState({ gn2: p.length }, '', plain() + mark(to, ask)); setPile([...p, { at: to, ask }]);
      };
      // The invite belongs to the door, not to home: after leaving, a refresh shouldn't walk back in.
      const full = readInvite(location.href) || readCode(location.href) || readWrite(location.href) ? location.href : plain();       // and neither the family key nor somebody's quiz stays in the address
      history.replaceState({ gn2: 0 }, '', plain()); first.current.slice(1).forEach((_, i) => history.pushState({ gn2: i + 1 }, '', full));
      const moved = (e: PopStateEvent) => {
        if (wentTo(e.state)) return history.back();
        const deep = (e.state as Mark)?.gn2; if (deep === undefined) return;
        // In a room, "back" never just leaves: stay where we are, and ask.
        if (deep < now.current.length - 1 && held()) { history.pushState({ gn2: now.current.length - 1 }, ''); return holdBack.ask?.(); }
        setPile(p => p.slice(0, deep + 1));
      };
      const followed = () => {
        const at = location.href, page = special(at), code = readCode(at), to: Spot | null = page ?? (readInvite(at) ? { at: 'inside', ask: { how: 'link', where: at } } : code ? { at: 'inside', ask: { how: 'code', code } } : null);
        if (!to) return; if (held() || page?.at === 'writer' && now.current.at(-1)!.at === 'writer') return history.back(); if (linked(at)) { history.back(); return nav.home(); } land(to.at, to.ask);       // in a room, or writing: a link changes nothing
      };
      addEventListener('popstate', moved); addEventListener('hashchange', followed);
      return () => { removeEventListener('popstate', moved); removeEventListener('hashchange', followed); };
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (closeOne()) return true; if (held()) { holdBack.ask?.(); return true; } if (now.current.length < 2) return false; nav.back(); return true; });
    return () => sub.remove();
  }, [nav]);

  const here = pile.at(-1)!, value = useMemo(() => ({ ...nav, at: here.at, ask: here.ask, canBack: pile.length > 1 }), [nav, pile]);
  return <Ctx.Provider value={value}><Edge at={here.at + pile.length} on={value.canBack && here.at !== 'inside'} back={nav.back}>{children}</Edge></Ctx.Provider>;
}
