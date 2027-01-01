import { cards1, HANDS } from '../cards1.js';
import { twoTables } from '../tables.js';

const two = twoTables(cards1, HANDS), pick = name => function (G, ...rest) { return G.two ? two[name](G, ...rest) : cards1[name].call(this, G, ...rest); };
// Up to eight play at one table. Nine or more, each alone: two tables at once, then a final. Teams share a hand, so they always fit round one.
export const cards = {
  ...cards1, max: 15,
  note: (cfg, n) => cfg.mode !== 'teams' && n > HANDS ? 'two' : null,
  enter(G, step, env) { if (step === 'deal' && !G.hands && G.seats.length > HANDS) G.two = 1; return pick('enter').call(this, G, step, env); },
  nudge: (G, k, env) => two.nudge(G, k, env),
  ...Object.fromEntries(['next', 'act', 'tick', 'late', 'view', 'secret', 'bot'].map(k => [k, pick(k)])),
};
