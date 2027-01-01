// The question games with the largest text on the smallest phone.
import { PROVERBS } from '../../src/rules/content/proverbs.js';
import { FORECAST } from '../../src/rules/content/forecast.js';
import { QUIZ } from '../../src/rules/content/quiz.js';
import { babies } from '../help/babies.mjs';
import { game } from '../help/game.mjs';
import { on } from './buzz.mjs';
import { turnOf } from '../help/turn.mjs';
import { FAMILY, first, give, longest, VOTES } from '../help/quizzes.mjs';
const big = (id, o) => game(id, { as: 'largetext-' + id, large: true, watch: false, rest: 1600, crowd: 9, kind: r => r.step === 'who' ? '' : r.G.round, ...o });
const all = [
  big('quiz', { before: first([longest(QUIZ, q => [q[1]])[0], longest(QUIZ, q => q[2])[1]]), steps: 4 }), big('family', { before: give(FAMILY, 'c0'), steps: 18 }), big('votes', { before: give(VOTES, 'c0', true), steps: 6 }),
  big('proverb', { before: first([['proverb', ...longest(PROVERBS, q => [q[0], q[2]])[1]]]), steps: 2 }), big('forecast', { before: first([FORECAST.indexOf(longest(FORECAST, q => q[1].map(o => [o[1], o[2]]))[1])]), steps: 2 }),
  big('letters', { rest: 900, cfg: { rounds: 1, only: ['K'] }, steps: 6, cut: ['…'], play: r => r.step === 'write' ? { d: { name: 'Kamal', animal: 'كلب', food: 'Kunafa with cheese' } } : undefined }), big('words', { rest: 900, crowd: 8, cfg: { sides: 2 }, steps: 4, cut: ['team', 'الفريق'] }),
  big('sketch', { rest: 900, crowd: 6, cfg: { rounds: 1, mode: 'solo' }, steps: 4, as: 'largetext-art', before: `r => { const ask = r.ask.bind(r); r.ask = (...a) => { const y = ask(...a), l = r.logic, e = l.enter; l.enter = (G, step, env) => { const o = e.call(l, G, step, env); if (step === 'choose') G.art = 'me'; return o; }; return y; }; }`, play: r => r.step === 'choose' ? { w: 2 } : undefined }),
  big('sketch', { rest: 900, crowd: 6, cfg: { rounds: 1, mode: 'solo' }, steps: 4, before: `r => { const ask = r.ask.bind(r); r.ask = (...a) => { const y = ask(...a), l = r.logic, e = l.enter; l.enter = (G, step, env) => { const o = e.call(l, G, step, env); if (step === 'choose') G.art = 'c1'; return o; }; return y; }; }`, play: () => undefined }),
  big('draw', { rest: 900, cfg: { rounds: 1, only: [1] }, steps: 5 }), big('baby', { before: babies(['me', 'c0']), steps: 5 }),
  big('charades', { rest: 900, crowd: 9, before: turnOf('me'), steps: 4, play: () => undefined, mid: { act: r => r.act('me', r.tok, { got: 1, n: r.G.n }) }, cut: ['Abdulrahman'] }), big('charades', { rest: 900, crowd: 9, cfg: { teams: 1 }, before: turnOf('c1'), steps: 4, as: 'largetext-guessing', play: () => undefined }),
  big('forehead', { rest: 900, crowd: 9, before: turnOf('me'), steps: 4, play: r => r.step === 'ready' ? { mode: 'call' } : undefined }), big('forehead', { rest: 900, crowd: 9, before: turnOf('c1', 'me'), steps: 4, as: 'largetext-help', play: () => undefined }),
  big('blink', { rest: 900, steps: 9, kind: r => r.step === 'who' ? '' : '-' + r.G.q, play: r => r.step === 'ask' ? { c: r.G.c, ms: 900 } : undefined }), big('odd', { rest: 900, cfg: { rounds: 1 }, steps: 4, play: () => ({ n: 7 }) }), big('count', { rest: 900, cfg: { rounds: 1 }, steps: 3, mid: { ask: 'r => { r.G.q = ["Spoons of sugar we each put in one cup of tea or coffee, added up", "عدد اللغات التي يستطيع كل واحد منا أن يقول بها مرحباً، بالمجموع"]; r.G.home = 1; r.touch(); }' } }),
  big('buzz', { rest: 900, cfg: { rounds: 3 }, before: `r => { ${on} }`, steps: 4, play: () => undefined, mid: { open: `r => { for (const [i, id] of ['c2', 'c0', 'c3', 'c5'].entries()) r.act(id, r.tok, { t: r.now() - 400 + i * 130, e: 5 }); }`, answer: 'r => { r.G.q.forEach((x, i) => x.t = 1000 + i * 9); r.touch(); }' } }),
  big('buzz', { rest: 900, cfg: { rounds: 3, turns: 1 }, before: 'r => { r.rnd = () => 0; }', steps: 3, as: 'largetext-bell', play: () => undefined }),
];
export default async o => { for (const g of all) await g(o); };
