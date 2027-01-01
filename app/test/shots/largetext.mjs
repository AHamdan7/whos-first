// The question games with the largest text on the smallest phone.
import { PROVERBS } from '../../src/rules/content/proverbs.js';
import { FORECAST } from '../../src/rules/content/forecast.js';
import { QUIZ } from '../../src/rules/content/quiz.js';
import { game } from '../help/game.mjs';
import { FAMILY, first, give, longest, VOTES } from '../help/quizzes.mjs';
const big = (id, o) => game(id, { as: 'largetext-' + id, large: true, watch: false, rest: 1600, crowd: 9, kind: r => r.step === 'who' ? '' : r.G.round, ...o });
const all = [
  big('quiz', { before: first([longest(QUIZ, q => [q[1]])[0], longest(QUIZ, q => q[2])[1]]), steps: 4 }), big('family', { before: give(FAMILY, 'c0'), steps: 18 }), big('votes', { before: give(VOTES, 'c0', true), steps: 6 }),
  big('proverb', { before: first([['proverb', ...longest(PROVERBS, q => [q[0], q[2]])[1]]]), steps: 2 }), big('forecast', { before: first([FORECAST.indexOf(longest(FORECAST, q => q[1].map(o => [o[1], o[2]]))[1])]), steps: 2 }),
  big('letters', { rest: 900, cfg: { rounds: 1, only: ['K'] }, steps: 6, cut: ['…'], play: r => r.step === 'write' ? { d: { name: 'Kamal', animal: 'كلب', food: 'Kunafa with cheese' } } : undefined }), big('words', { rest: 900, crowd: 8, cfg: { sides: 2 }, steps: 4, cut: ['team', 'الفريق'] }),
];
export default async o => { for (const g of all) await g(o); };
