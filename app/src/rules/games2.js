// Only a list: the games are in games/.
import { words } from './games/words.js';
import { cards } from './games/cards.js';
import { sketch } from './games/sketch.js';
import { baby } from './games/baby.js';

export { INKS, EDGE, linesOf, guessed } from './games/sketch.js';
export { proverbFrom } from './games/proverb.js';
export const MORE = { words, cards, sketch, baby };
