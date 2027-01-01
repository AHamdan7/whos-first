import { Platform } from 'react-native';

// What "back" should close before it goes anywhere: an open sheet, for instance. `useScreen` asks here first.
const web = Platform.OS === 'web', pile: (() => void)[] = [];
type Mark = { sheet?: number } | null;
/** Call when something opens; call what it returns when it has closed. In a browser this is a step in its history, so its own back button closes the sheet instead of leaving. */
export function closesFirst(close: () => void) {
  pile.push(close);
  if (web) history.pushState({ ...history.state, sheet: pile.length }, '');
  return () => {
    const i = pile.lastIndexOf(close); if (i < 0) return; pile.splice(i, 1);
    if (web && ((history.state as Mark)?.sheet ?? 0) > pile.length) history.back();
  };
}
/** Going all the way home: nothing that's open needs its own step back any more. */
export const forgetOpen = () => { pile.length = 0; };
/** Closes the newest thing that's open. False if nothing was. */
export const closeOne = () => { const f = pile.pop(); f?.(); return !!f; };
/** The browser has gone to another step: close whatever isn't open there. True if that step belongs to a sheet that has gone, so there's nothing to see at it. */
export function wentTo(state: unknown) { const n = (state as Mark)?.sheet ?? 0; while (pile.length > n) closeOne(); return n > pile.length; }
/** While we're sitting in a room, "back" asks instead of leaving. Set `ask` to what should happen, and null again on the way out. */
export const holdBack: { ask: (() => void) | null } = { ask: null };
export const held = () => !!holdBack.ask;
