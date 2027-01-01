import { useEffect, useState } from 'react';

/** A browser lays its keyboard over the page and slides the page about to show what's being typed. In a game that hides the clock: so the page is made as tall as what's left, and put back where it was. */
export function useKeyboard(on = true) {
  const [cover, set] = useState(0);
  useEffect(() => {
    const v = window.visualViewport; if (!on || !v) return;
    const look = () => { if (v.scale > 1.05) return; const h = Math.round(innerHeight - v.height); set(h > 120 ? h : 0); if (h > 120 && (v.offsetTop > 1 || scrollY > 0)) scrollTo(0, 0); };
    look(); v.addEventListener('resize', look); v.addEventListener('scroll', look); return () => { v.removeEventListener('resize', look); v.removeEventListener('scroll', look); };
  }, [on]);
  return { up: cover > 0, cover };
}
