// The card table, every step. test/shots/cardtable.mjs looks at 2 to 8 people, long hands and the special moments.
import { game } from '../help/game.mjs';
// Cards overlap in a hand, as real ones do: a finger slides along them.
export const OVERLAP = ['Red', 'Yellow', 'Green', 'Blue', 'Any colour', 'Plus 4', 'أحمر', 'أصفر', 'أخضر', 'أزرق', 'أي لون', 'زائد'];
export default game('cards', { crowd: 5, cfg: {}, rest: 900, small: OVERLAP, off: OVERLAP, steps: 4 });
