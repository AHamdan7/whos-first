import { useSyncExternalStore } from 'react';
import { usePrefs } from './prefs';
import { type, type Kind } from './theme/tokens';

// A browser doesn't tell a page how big the person likes their text, so measure it: iPhones answer through Apple's own "body" style (17 normally),
// other browsers through the page's basic size (16 normally).
let now = 1; const ears = new Set<() => void>();
function measure() {
  const e = document.createElement('span'); e.style.cssText = 'position:absolute;visibility:hidden;font:-apple-system-body'; document.body.append(e);
  const apple = CSS.supports('font', '-apple-system-body') ? parseFloat(getComputedStyle(e).fontSize) / 17 : 0; e.remove();
  const next = Math.max(1, apple || parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1);
  if (Math.abs(next - now) > .01) { now = next; ears.forEach(f => f()); }
}
measure(); addEventListener('visibilitychange', () => { if (!document.hidden) measure(); }); addEventListener('resize', measure);
const hear = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export const useTextSize = (kind: Kind = 'body', most: number = type[kind][4]) => { const mine = usePrefs().text; return Math.min(useSyncExternalStore(hear, () => now) * mine, most); };
export const useWebText = useTextSize;
