import { int } from '../util.js';
import { deal } from '../rules.js';
import { PROVERBS } from '../content/proverbs.js';
import { quiz } from './quiz.js';

// Finish the proverb: the same rules as the Big Quiz, with what it means told afterwards.
export const proverbFrom = quiz => ({
  ...quiz, mins: 3, cap: 50,
  // The heading font has no proper …
  init(cfg, env) { const list = deal('proverb', PROVERBS, int(cfg.rounds, 3, 12, 6), env).map(i => { const [q, ...rest] = PROVERBS[i]; return ['proverb', q.map(x => x.replace('…', '...')), ...rest]; }); return { of: list.length, list, dbl: {} }; },
  enter: (G, step, env) => quiz.enter(G, step, env) + (step === 'reveal' ? 6000 : 0),       // time to read what it means
  view(G) { const v = quiz.view(G); if (G.step === 'reveal') v.note = G.list[G.round - 1][3]; return v; },
});
export const proverb = proverbFrom(quiz);
