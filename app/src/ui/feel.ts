import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { prefs } from './prefs';
import { LEVEL, SOUNDS } from './sounds';

export type Feel = 'tap' | 'pick' | 'deal' | 'flip' | 'good' | 'bad' | 'turn' | 'tick' | 'win' | 'hit' | 'roll' | 'whoosh' | 'cup' | 'net' | 'bell' | 'pins' | 'bounce' | 'putt' | 'splash' | 'hop' | 'star' | 'break';

// On a phone. In a browser this is feel.web.ts.
const { impactAsync: hit, ImpactFeedbackStyle: I, notificationAsync: note, NotificationFeedbackType: N } = Haptics;
const TOUCH: Record<Feel, (() => Promise<void>) | null> = {
  tap: () => Haptics.selectionAsync(), pick: () => Haptics.selectionAsync(), tick: () => Haptics.selectionAsync(), deal: () => hit(I.Light), flip: () => hit(I.Light), good: () => note(N.Success), bad: () => note(N.Warning), turn: () => hit(I.Medium), win: () => note(N.Success), hit: () => hit(I.Medium), cup: () => hit(I.Light), net: () => hit(I.Light), bell: () => hit(I.Heavy), pins: () => hit(I.Heavy), bounce: () => hit(I.Light), putt: () => hit(I.Light), splash: () => hit(I.Medium), hop: () => Haptics.selectionAsync(), star: () => hit(I.Light), break: () => hit(I.Heavy), whoosh: null, roll: null,
};
const made = new Map<Feel, AudioPlayer[]>(), next = new Map<Feel, number>(); let mode: Promise<unknown> | null = null;
// Never stops or lowers the call, and the silent switch is respected.
const setMode = () => mode ??= setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false, allowsRecording: false }).catch(() => {});
const of = (k: Feel) => { let l = made.get(k); if (!l) { l = SOUNDS[k].map(s => { const p = createAudioPlayer(s as number); p.volume = LEVEL; return p; }); made.set(k, l); } return l; };
/** Gets sounds ready, so the first one isn't late. */
export function prepare(names: Feel[] = Object.keys(SOUNDS) as Feel[]) { setMode(); if (prefs().sound) try { names.forEach(of); } catch { /* no sound on this phone: play on */ } }

/** Plays a sound and the matching tap you can feel. Only for what **this** person does, or what concerns them: on a call, fifteen phones making a noise at once is a din. */
export function feel(k: Feel) {
  const { sound, buzz } = prefs();
  if (buzz) TOUCH[k]?.().catch(() => {});
  if (!sound) return; setMode();
  try { const l = of(k), n = (next.get(k) ?? 0) % l.length, p = l[n]; next.set(k, n + 1); p.loop = false; p.seekTo(0).then(() => p.play(), () => {}); } catch { /* never let a sound stop a game */ }
}
/** The ball rolling, until you call what it gives back. Six seconds at most. */
export function rolling() {
  if (!prefs().sound) return () => {}; setMode();
  try { const [p] = of('roll'); p.loop = true; p.seekTo(0).then(() => p.play(), () => {}); const stop = () => { clearTimeout(w); try { p.pause(); } catch { /* gone already */ } }, w = setTimeout(stop, 6000); return stop; } catch { return () => {}; }
}
export const canBuzz = Platform.OS !== 'web';
