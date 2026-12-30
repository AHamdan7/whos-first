// Short sounds made on the fly. Off by default, because the family call is usually on the same phone.
let ac; export const snd = { on: false };
export function unlock() { if (!snd.on) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* silent */ } }
function tone(type, f0, f1, at, d, g = .2) {
  if (!snd.on || ac?.state !== 'running') return;
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at + .01;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d + .05);
}
export const play = {
  pop: () => tone('sine', 420, 660, 0, .1), tap: () => tone('sine', 300, 200, 0, .06), swoosh: () => tone('triangle', 200, 700, 0, .28, .12),
  good: () => { tone('sine', 660, 660, 0, .14); tone('sine', 990, 990, .12, .3); }, miss: () => tone('triangle', 260, 170, 0, .3),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, i * .12, i === 3 ? .5 : .14)), buzz: () => tone('square', 180, 150, 0, .35, .15), tick: () => tone('sine', 900, 880, 0, .04, .1),
};
export const buzzPhone = p => { try { navigator.vibrate?.(p); } catch { /* not supported */ } };
