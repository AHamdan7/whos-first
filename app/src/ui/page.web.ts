import { useEffect } from 'react';
// This is an app, not a page to read: dragging or holding a finger on something shouldn't select its words. What people type still can be.
const css = document.createElement('style'); css.textContent = '#root,[role=dialog]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}'; document.head.append(css);
/** Makes the browser page round the app match it: its background, the browser's own bars, and the language it's read aloud in. */
export function usePage({ bg, L }: { bg: string; L: string }) {
  useEffect(() => {
    document.documentElement.style.background = document.body.style.background = bg; document.documentElement.lang = L;
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', bg));
  }, [bg, L]);
}
