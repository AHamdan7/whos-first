// Count Us In, every step. The short way to check a game: copy this.
import { game } from '../help/game.mjs';
export default game('count', { crowd: 6, cfg: { rounds: 1 }, mid: { ask: ['r => { r.G.home = r.G.home ? 0 : 1; r.touch(); }'] } });
