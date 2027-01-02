import type { GroupCard } from './groups';

/** Who I am on this phone. `id` stays the same for good; the rest can be changed. */
export type Me = { id: string; name: string; av: number; ph?: string };
export type Player = { id: string; name: string; av: number; ph?: string; on: boolean; pts: number; team?: string; /** The host changed their name, and their phone hasn't said so yet. */ named?: 1 };
/** What the master lets everyone see of the game, with what belongs to me alone in `mine`. Each game adds its own. */
export type GameState = {
  id: string; round: number; of: number; step: string; tok: string; tv: number;
  /** This step's length, when it ends on the room's clock (`session.now()`), and what was left when it was sent. */
  dur: number; end: number; left: number; timed: boolean; paused: boolean;
  got: string[]; sit: string[]; seats?: { n: any; c?: string; who: string[]; cap?: string; giver?: string }[]; mine?: any; [k: string]: any;
};
export type About = { by: string | null; name: string; n: number; t: number; pics: string[]; have: number; /** Played to the end. */ done?: 1; /** In both languages. */ two?: 1 };
export type RoomState = {
  epoch: number; seq: number; host: string; owner: string; next: string[]; phase: 'lobby' | 'game' | 'board' | 'final';
  players: Player[]; lock: boolean; pace: 'calm' | 'normal' | 'quick'; wish: Record<string, string>; nightId: string; started: number;
  night: any[]; last: any; stats: any; titles: Record<string, [string, string]> | null; teams: { c: string; k: number }[] | null;
  fam: any; /** The group whose evening this is, in the friends' Layali. */ grp?: GroupCard; quiz: About | null; votes: About | null; baby?: { pics: string[] }; test: boolean; g?: GameState; [k: string]: any;
};
export type Status = 'on' | 'weak' | 'off';
/** Why we aren't in the room: no answer to that code, no signal, too many people, sent out, the night was ended, too many wrong codes, or the same night is open in another tab. */
export type Trouble = 'none' | 'signal' | 'full' | 'out' | 'ended' | 'wait' | 'twin' | null;
