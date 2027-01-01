import { useEffect } from 'react';
/** Makes the browser page round the app match it: its background, the browser's own bars, and the language it's read aloud in. */
export function usePage({ bg, L }: { bg: string; L: string }) {
  useEffect(() => {
    document.documentElement.style.background = document.body.style.background = bg; document.documentElement.lang = L;
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', bg));
  }, [bg, L]);
}
