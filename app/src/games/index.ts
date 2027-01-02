import type { RoomState } from '../net/types';
import { GAMES } from '../rules/games.js';
import { archery } from './archery';
import { baby } from './baby';
import { blink } from './blink';
import { bounce } from './bounce';
import { buzz } from './buzz';
import { cards } from './cards';
import { charades } from './charades';
import { count } from './count';
import { cups } from './cups';
import { blindDraw } from './draw';
import { family } from './family';
import { forecast } from './forecast';
import { forehead } from './forehead';
import { golf } from './golf';
import { hoops } from './hoops';
import { ramp } from './ramp';
import { letters } from './letters';
import { bowling } from './bowling';
import { odd } from './odd';
import { proverb } from './proverb';
import { quiz } from './quiz';
import { sketch } from './sketch';
import type { Game } from './types';
import { secret } from './words';
import { votes } from './votes';

/** Every game that can be played, in the order of the shelf. A new one: add its line here, and take `soon` out of its rules. */
export const SHELF: Game[] = [cards, family, sketch, charades, forehead, letters, secret, quiz, votes, blindDraw, baby, proverb, forecast, buzz, blink, odd, count, archery, bowling, golf, hoops, ramp, cups, bounce];
const by = new Map(SHELF.map(g => [g.id, g]));
export const gameOf = (id?: string) => by.get(id ?? '');
type Facts = { min: number; max: number; mins: number; cap: number };
/** A name for the way a game is set to be played, if it has several. */
export const wayOf = (id: string, cfg: any): string | undefined => (GAMES as Record<string, any>)[id]?.way?.(cfg ?? {});
/** How many can play and how long it takes: give how many are here and the settings, and it's about those. The votes run on the family quiz's rules. */
export const factsOf = (id: string, n = 0, cfg?: any): Facts => {
  const r = (GAMES as Record<string, any>)[id === 'votes' ? 'family' : id], usual = by.get(id)?.cfg?.rounds, mins = id === 'votes' ? 6 : n && r.long ? r.long(n, cfg) : Math.max(1, Math.round((r.mins ?? 5) * (usual && cfg?.rounds ? cfg.rounds / usual : 1)));
  return { min: r.min ?? 1, max: r.max ?? 15, mins, cap: id === 'votes' ? 0 : r.cap };
};
export const nameOf = (S: RoomState) => S.g?.fun ? 'votes' : S.g?.id ?? '';
export const hearts = (S: RoomState, id: string) => S.players.filter(p => S.wish[p.id] === id);

/** What to play next: most hearts first, then what hasn't been played tonight, then what suits everyone here: of different sorts, and starting from another place each time. Never the one just played, unless there's nothing else. */
export function suggest(S: RoomState, n = 3) {
  const here = S.players.filter(p => p.on).length, last = S.last?.id, score = (g: Game) => { const f = factsOf(g.id); return hearts(S, g.id).length * 100 + (S.played?.[g.id] ? 0 : 20) + (here <= f.max ? 10 : 0) + (gameOf(last)?.group !== g.group ? 5 : 0) - (g.id === last ? 500 : 0); };
  const turn = (S.night?.length ?? 0) * 7, all = SHELF.map((g, i) => ({ g, s: score(g) + (SHELF.length - (i + SHELF.length - turn % SHELF.length) % SHELF.length) / 100 })).filter(({ g }) => factsOf(g.id).min <= here && !g.not?.(S)).sort((a, b) => b.s - a.s);
  const out: Game[] = []; for (const { g } of all) if (out.length < n && (hearts(S, g.id).length || !out.some(o => o.group === g.group))) out.push(g);
  return [...out, ...all.map(x => x.g).filter(g => !out.includes(g))].slice(0, n);
}
