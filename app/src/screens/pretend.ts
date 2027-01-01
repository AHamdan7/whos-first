import { GAMES } from '../rules/games.js';
import { Room } from '../rules/room.js';

// A whole game of Colour Clash between pretend players, a move at a time, by the same rules the real rooms use.
// Only for the first screen of task 02. Tasks 05 and 10 replace it.
const WHO = ['Yara', 'Omar', 'Farah', 'Karim', 'Salma'];
const COLOUR = ['red', 'yellow', 'green', 'blue', ''], SIGN: Record<string, string> = { nap: 'skip', turn: 'turn around', two: 'plus two', any: 'any colour', four: 'plus four' };
type Card = { c: number; v: number | string };
type Last = { s: number; k: string; n?: number };
const say = ({ c, v }: Card) => [c < 4 ? COLOUR[c] : '', typeof v === 'number' ? v : SIGN[v]].filter(Boolean).join(' ');

export type Table = { line: string; left: number[]; names: string[]; done: boolean; moves: number };
export const GAME_COUNT = Object.keys(GAMES).length;

export function pretendTable(seed: () => number = Math.random) {
  let t = 1e6, moves = 0, line = 'Dealing the cards';
  const room: any = new Room({ hostId: 'p0', now: () => t, rnd: seed } as any);
  WHO.forEach((name, i) => room.join({ id: 'p' + i, name, av: i }));
  room.start('cards', {});
  while (room.step === 'intro' || room.step === 'deal') { t += 250; room.skip(); }
  const look = (): Table => ({
    line, moves, names: WHO, done: room.phase !== 'game',
    left: room.phase === 'game' && room.G.hands ? WHO.map((_, i) => room.G.hands[room.G.seats.findIndex((s: any) => s.who.includes('p' + i))].length) : WHO.map(() => 0),
  });
  const name = (s: number) => WHO[+room.G.seats[s].who[0].slice(1)];
  /** One move. */
  function step(): Table {
    for (let tries = 0; tries < 200 && room.phase === 'game'; tries++) {
      t += 400; WHO.forEach((_, i) => room.hear('p' + i));
      if (room.step !== 'turn') {
        const winner = room.G.won;
        if (winner !== null && winner !== undefined) { line = `${name(winner)} has no cards left and wins`; room.end?.(); return { ...look(), done: true }; }
        room.skip(); continue;
      }
      const id = room.G.seats[room.G.turn].who[0], was = room.G.last, a = room.logic.bot(room.G, id, room.env);
      if (a) room.act(id, room.tok, a);
      room.tick();
      const last: Last | null = room.G?.last;
      if (last && last !== was) {
        moves++;
        line = last.k === 'play' ? `${name(last.s)} plays ${say(room.G.top)}` : last.k === 'draw' ? `${name(last.s)} takes ${last.n === 1 ? 'a card' : `${last.n} cards`}` : last.k === 'caught' ? `${name(last.s)} forgot to say “last card”` : `${name(last.s)}’s turn`;
        return look();
      }
    }
    return { ...look(), done: true };
  }
  return { look, step };
}
