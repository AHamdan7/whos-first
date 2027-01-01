import { prefs } from './prefs';
import type { Feel } from './feel';

// The same in a browser. Sounds can only start after the first touch; before that, and while one is still on its way, it's silent rather than late.
const BUZZ: Partial<Record<Feel, number | number[]>> = { good: 18, bad: [14, 50, 14], turn: [16, 60, 16], win: [20, 60, 20, 60, 30], hit: 14, deal: 6, cup: 8, net: 8, bell: 40, pins: 30, bounce: 8, putt: 6, splash: 20, star: 8, break: 26 };
let box: AudioContext | null = null, out: GainNode | null = null, list: typeof import('./sounds') | null = null; const have = new Map<string, AudioBuffer>(), asked = new Set<string>(), next = new Map<Feel, number>();
const at = (m: any): string => typeof m === 'string' ? m : m?.uri ?? m?.default ?? '';
async function get(k: Feel, n: number) { const id = k + n; if (asked.has(id) || !box || !list) return; asked.add(id); try { const r = await fetch(at(list.SOUNDS[k][n])), b = await r.arrayBuffer(); have.set(id, await new Promise<AudioBuffer>((ok, no) => box!.decodeAudioData(b, ok, no))); } catch { asked.delete(id); } }
async function open() {
  if (typeof AudioContext === 'undefined' || box) return;
  try { const s = (navigator as any).audioSession; if (s) s.type = 'ambient'; } catch { /* an older browser */ }      // mixes with the call, and the silent switch is respected
  box = new AudioContext({ latencyHint: 'interactive' }); out = box.createGain(); out.connect(box.destination); list = await import('./sounds'); out.gain.value = list.LEVEL; prepare(['tap', 'pick', 'good', 'bad', 'turn', 'tick']);
}
if (typeof document !== 'undefined') for (const e of ['pointerup', 'keydown', 'touchend']) document.addEventListener(e, () => { if (!prefs().sound) return; open(); if (box?.state !== 'running') box?.resume().catch(() => {}); }, { passive: true });
let wanted: Feel[] = [];
export function prepare(names?: Feel[]) { if (!prefs().sound) return; const all = names ?? (list ? Object.keys(list.SOUNDS) as Feel[] : []); if (!list) { wanted = names ?? ['deal', 'flip', 'hit', 'cup', 'win', 'whoosh', 'net', 'roll']; return; } for (const k of [...all, ...wanted]) list.SOUNDS[k].forEach((_, n) => get(k, n)); wanted = []; }
function play(k: Feel, loop = false) {
  if (!box || !out || !list || box.state !== 'running') return null;
  const n = (next.get(k) ?? 0) % list.SOUNDS[k].length, b = have.get(k + n); next.set(k, n + 1); if (!b) { get(k, n); return null; }
  const s = box.createBufferSource(); s.buffer = b; s.loop = loop; s.connect(out); s.start(); return s;
}
export function feel(k: Feel) { const p = prefs(); if (p.buzz && BUZZ[k] && typeof navigator !== 'undefined' && (navigator as any).userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(BUZZ[k]!); } catch { /* not allowed yet */ } if (p.sound) play(k); heard(k); }
export function rolling() { const s = prefs().sound ? play('roll', true) : null, stop = () => { clearTimeout(w); try { s?.stop(); } catch { /* stopped already */ } }, w = setTimeout(stop, 6000); return stop; }
/** What was played, for tests. */
const heard = (k: Feel) => { const g = globalThis as any; if (g.heard) g.heard.push([k, !!prefs().sound && have.size > 0]); };
export const canBuzz = typeof navigator !== 'undefined' && !!navigator.vibrate;
