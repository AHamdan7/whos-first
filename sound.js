// Buzzer sounds are made on the fly, so there is nothing to download.
let ac;
export function unlock() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   // iPhone: play even with the mute switch on
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
  } catch { /* no sound, the game still works */ }
}
function tone(type, f0, f1, at, d, g = .3) {
  const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at + .01;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(g, t + .015);
  v.gain.setValueAtTime(g, t + d * .6); v.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d + .05);
}
export const SOUNDS = [
  ['Car horn', () => { for (const a of [0, .25]) for (const f of [392, 494]) tone('sawtooth', f, f, a, a ? .5 : .17, .22); }],
  ['Duck', () => { for (const a of [0, .22, .44]) tone('sawtooth', 620, 330, a, .16, .35); }],
  ['Siren', () => { for (const a of [0, .3, .6]) { tone('square', 960, 960, a, .15, .18); tone('square', 720, 720, a + .15, .15, .18); } }],
  ['Cowbell', () => { for (const a of [0, .2, .4]) { tone('square', 800, 790, a, .16, .2); tone('square', 540, 535, a, .16, .2); } }],
  ['Laser', () => { for (const a of [0, .2, .4]) tone('sawtooth', 2200, 140, a, .18, .25); }],
  ['Boing', () => { for (let i = 0; i < 5; i++) tone('sine', 180 + i * 40, 520 - i * 40, i * .13, .13, .5 - i * .06); }],
  ['Doorbell', () => { tone('sine', 659, 659, 0, .45, .5); tone('sine', 523, 523, .4, .7, .5); }],
  ['Fanfare', () => { [[523, 0, .12], [523, .14, .12], [523, .28, .12], [784, .42, .5]].forEach(([f, a, d]) => tone('sawtooth', f, f, a, d, .25)); }],
  ['Frog', () => { for (const a of [0, .35]) for (let i = 0; i < 6; i++) tone('sawtooth', 130 + i * 14, 90 + i * 14, a + i * .035, .035, .4); }],
  ['Robot', () => { [300, 900, 450, 1200, 600, 1500].forEach((f, i) => tone('square', f, f, i * .1, .09, .2)); }],
];
const run = f => { try { if (ac?.state === 'running') f(); } catch { /* ignore */ } };
export const play = i => run(SOUNDS[i % SOUNDS.length][1]);
export const click = () => run(() => tone('sine', 320, 180, 0, .07, .3));
export const chime = () => run(() => { tone('sine', 784, 784, 0, .15, .35); tone('sine', 1175, 1175, .13, .35, .35); });
export const nope = () => run(() => tone('sawtooth', 170, 110, 0, .45, .3));
export function say(text, delay = 0) {
  setTimeout(() => {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; speechSynthesis.speak(u); } catch { /* ignore */ }
  }, delay);
}
