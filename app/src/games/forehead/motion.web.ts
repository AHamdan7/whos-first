type Asks = { requestPermission?(): Promise<string> };

/** May we? Only from a tap: an iPhone asks there and then. Then a moment to see whether anything really comes. */
export const ask = async () => {
  try {
    if (typeof DeviceMotionEvent === 'undefined') return false; const E = DeviceMotionEvent as unknown as Asks;
    if (E.requestPermission && await E.requestPermission() === 'denied') return false;       // some browsers say "prompt" and then let it through: what comes next decides
    return await new Promise<boolean>(done => { const on = (e: DeviceMotionEvent) => { if (typeof e.accelerationIncludingGravity?.x !== 'number') return; end(true); }, w = setTimeout(() => end(false), 1200), end = (ok: boolean) => { clearTimeout(w); removeEventListener('devicemotion', on); done(ok); }; addEventListener('devicemotion', on); });
  } catch { return false; }
};
// An iPhone says which way things fall; every other phone says which way it's being held up, which is the opposite.
const apple = () => /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
/** Every reading, in g, until the returned function is called. `z` is 1 with the screen facing the floor. */
export function listen(on: (t: number, x: number, y: number, z: number) => void) {
  const k = (apple() ? 1 : -1) / 9.81, hear = (e: DeviceMotionEvent) => { const a = e.accelerationIncludingGravity; if (a && typeof a.x === 'number') on(Date.now(), a.x * k, a.y! * k, a.z! * k); }; addEventListener('devicemotion', hear); return () => removeEventListener('devicemotion', hear);
}
/** How far the browser has already turned the page, for someone whose phone isn't locked upright. */
export const turned = () => { const a = screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0; return a > 180 ? a - 360 : a; };
