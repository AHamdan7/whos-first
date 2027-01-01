// Finish the saying, with the longest one.
import { PROVERBS } from '../../src/rules/content/proverbs.js';
import { game } from '../help/game.mjs';
import { first, longest } from '../help/quizzes.mjs';
export default game('proverb', { rest: 1600, crowd: 4, cfg: { rounds: 3 }, before: first([['proverb', ...longest(PROVERBS, q => [q[0], q[2]])[0]]]), steps: 3, play: r => r.step === 'ask' ? { c: r.G.c, ms: 2000 } : undefined });
