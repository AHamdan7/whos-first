import { AppState } from 'react-native';

/** Calls `turn` once for each picture the phone draws, with the seconds since the last one, and returns a way to stop.
 *  It rests while the app is out of sight: left alone, an iPhone goes on calling it there, thousands of times a second. */
export function everyPicture(turn: (seconds: number) => void) {
  let raf = 0, last = 0, on = false;
  const next = () => { const t = performance.now(), gone = (t - last) / 1000; raf = requestAnimationFrame(next); if (gone < ((globalThis as any).seldom ?? 0)) return; last = t; turn(Math.min(1, gone)); };       // `seldom`: fewer pictures, for tests on a computer without a graphics chip
  const go = () => { if (on) return; on = true; last = performance.now(); raf = requestAnimationFrame(next); };
  const rest = () => { on = false; cancelAnimationFrame(raf); };
  const sub = AppState.addEventListener('change', now => now === 'active' ? go() : rest());
  if (!/background|inactive/.test(AppState.currentState ?? '')) go();
  return () => { rest(); sub.remove(); };
}
