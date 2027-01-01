// The family votes: for an answer, and for one of us. Nobody may see who voted for what.
import { game } from '../help/game.mjs';
import { give, VOTES } from '../help/quizzes.mjs';
export default game('votes', { rest: 1600, crowd: 9, cfg: { read: 12, secs: 30, gap: 5 }, before: give(VOTES, 'c0', true), steps: 8, play: r => r.step === 'ask' ? { c: 1, ms: 3000 } : undefined, kind: r => r.step === 'who' ? '' : r.G.round });
