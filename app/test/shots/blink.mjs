// Blink: looking, the question in the dark, and how it was; each of the three questions.
import { game } from '../help/game.mjs';
export default game('blink', { crowd: 6, steps: 14, kind: r => r.step === 'intro' ? '' : '-' + r.G.q, rest: 800, play: (r, me) => r.step === 'ask' ? { c: (r.G.c + (r.G.q === 'gone' ? 1 : 0)) % 4, ms: 900 } : r.step === 'intro' ? { ok: 1 } : null, mid: { ask: [() => {}] } });
