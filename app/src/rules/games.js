// The list of every game. Each has its own file in games/; nothing here needs changing to build one.
// enter(G, step, env) sets a step up and returns how long it lasts in ms (0 = wait for the master).
// act() returns false (ignored), true (kept, still playing), 'in' (this player is done) or { go, in, cut }.
// secret(G, id, env) is what only that player may know. It goes to their phone alone, never into what everyone is sent.
// hush: everyone gets a new private note at each step, so a phone getting one says nothing about who has something to hide.
import { letters } from './games/letters.js';
import { family } from './games/family.js';
import { words } from './games/words.js';
import { cards } from './games/cards.js';
import { sketch } from './games/sketch.js';
import { baby } from './games/baby.js';
import { quiz } from './games/quiz.js';
import { proverb } from './games/proverb.js';
import { forecast } from './games/forecast.js';
import { draw } from './games/draw.js';
import { count } from './games/count.js';
import { odd } from './games/odd.js';
import { blink } from './games/blink.js';
import { buzz } from './games/buzz.js';
import { charades } from './games/charades.js';
import { forehead } from './games/forehead.js';
import { archery } from './games/archery.js';
import { bowling } from './games/bowling.js';
import { golf } from './games/golf.js';
import { hoops } from './games/hoops.js';
import { ramp } from './games/ramp.js';
import { cups } from './games/cups.js';
import { bounce } from './games/bounce.js';

export { cleanQuiz, onlyVotes, TIMES } from './games/family.js';
export { FOODS, oddGrid } from './games/odd.js';

const ALL = {
  letters, family, words, cards, sketch, baby, quiz, proverb, forecast, draw, count, odd, blink, buzz,
  charades, forehead, archery, bowling, golf, hoops, ramp, cups, bounce,
};
const some = soon => Object.fromEntries(Object.entries(ALL).filter(([, g]) => !!g.soon === soon));
export const GAMES = some(false);      // the ones that can be played
export const SOON = Object.keys(some(true));
