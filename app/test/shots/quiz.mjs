// The big quiz, with the longest question and the longest answers in each language, and the double used in the second one (so the first shows it waiting beside the faces).
import { QUIZ } from '../../src/rules/content/quiz.js';
import { game } from '../help/game.mjs';
import { first, longest } from '../help/quizzes.mjs';
const list = [longest(QUIZ, q => [q[1]])[0], longest(QUIZ, q => q[2])[0]];
export default game('quiz', { rest: 1600, crowd: 7, cfg: { rounds: 3 }, before: first(list), steps: 5, play: r => r.step === 'ask' ? { c: r.G.round === 1 ? r.G.c : (r.G.c + 1) % 4, ms: 2000, ...(r.G.round === 2 ? { x2: 1 } : {}) } : undefined, kind: r => r.step === 'who' ? '' : r.G.round,
  mid: { ask: `r => { if (r.G.round === 1) for (const id of ['c0', 'c1', 'c2', 'c3']) r.act(id, r.tok, { c: 0, ms: 1500 }); }` } });       // four faces, the count and the double, all on one line
