// The family quiz, one question of each kind: with the longest a person can write, a picture that's blurred at first, and a story afterwards.
import { game } from '../help/game.mjs';
import { FAMILY, give } from '../help/quizzes.mjs';
const play = (r, me) => { const G = r.G, q = G.list[G.round - 1]; if (r.step !== 'ask') return; return q.k === 'num' ? { v: 40, ms: 4000 } : { c: G.round === 3 ? 1 : G.c, ms: 4000 }; };
export default game('family', { rest: 1600, crowd: 9, cfg: { read: 12, secs: 30, gap: 0 }, before: give(FAMILY, 'c0'), steps: 20, play, kind: r => r.step === 'who' ? '' : r.G.round });
