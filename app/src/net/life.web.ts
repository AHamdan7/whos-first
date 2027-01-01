export function onLife(f: (here: boolean) => void) {
  if (typeof document === 'undefined') return () => {};
  let was = true; const say = (here: boolean) => { if (here !== was) { was = here; f(here); } };
  const seen = () => say(!document.hidden), gone = () => say(false), back = () => say(!document.hidden), line = () => f(true);
  document.addEventListener('visibilitychange', seen); addEventListener('pagehide', gone); addEventListener('pageshow', back); addEventListener('online', line);
  return () => { document.removeEventListener('visibilitychange', seen); removeEventListener('pagehide', gone); removeEventListener('pageshow', back); removeEventListener('online', line); };
}
// The browser lets go of the lock whenever the page is hidden, so it's asked for again each time.
let lock: any = null, want = false;
const ask = async () => { if (!want || lock || typeof document === 'undefined' || document.hidden) return; try { lock = await (navigator as any).wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } catch { lock = null; } };
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', ask); document.addEventListener('pointerup', ask, { passive: true }); }
export const stayAwake = (on: boolean) => { want = on; if (on) ask(); else { lock?.release?.().catch(() => {}); lock = null; } };
