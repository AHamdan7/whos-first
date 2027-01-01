// What will most of us say? With only the first answer chosen, with both, and the longest answers.
import { FORECAST } from '../../src/rules/content/forecast.js';
import { game } from '../help/game.mjs';
import { first, longest } from '../help/quizzes.mjs';
export default game('forecast', { rest: 1600, crowd: 7, cfg: { rounds: 4 }, before: first([FORECAST.indexOf(longest(FORECAST, q => q[1].map(o => [o[1], o[2]]))[0])]), steps: 3, play: r => r.step === 'ask' ? { me: 0, them: 2, ms: 2000 } : undefined });
