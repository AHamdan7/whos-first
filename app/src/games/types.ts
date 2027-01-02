import type { ComponentType, ReactNode } from 'react';
import type { GameState, RoomState } from '../net/types';
import type { Phrase } from '../words';

export type Group = 'party' | 'table' | 'quiz' | 'words' | 'sports' | 'quick';
export type Cfg = Record<string, any>;
/** What a game's screen is given. `S.g` is what everyone may see, `mine` what only this person may. */
export type GameProps = {
  S: RoomState & { g: GameState }; g: GameState; dark: boolean; me: string; role: 'player' | 'watcher'; mine: any; /** Is this the master's phone? */ boss: boolean;
  /** Sends a move, and keeps sending until the master has it. A newer one with the same `slot` replaces it. */ act(a: object, slot?: string): void;
  /** The room's clock, the same on every phone. */ now(): number; /** About how many ms that may be out on this phone: for a race. */ out(): number;
  /** Which of several things someone is looking at, for a game with `see`. */ look?: number | null; setLook?(n: number | null): void;
  /** Puts something behind the whole screen, the bar at the top included: a sport's scene. `null` takes it away. */ back?(node: ReactNode): void;
};
export type Book = Record<'name' | 'line' | 'how1' | 'how2' | 'how3', Phrase> & Record<string, Phrase>;
/** One game, for the shelf, the rules in pictures, and playing. Its rules are in src/rules/games. */
export type Game = {
  id: string; group: Group; words: { en: Book; ar: Book };
  /** The picture on the shelf, drawn in the person's own lounge: 300 by 200. */ art: ComponentType;
  /** Up to three small moving pictures, each with a line of eight words or fewer (`how1` to `how3`). */ how: ComponentType[]; /** The same for another way to play it, by the name the rules give that way. Its words end in that name: `how3.race`, `line.race`. */ ways?: Record<string, ComponentType[]>;
  /** The settings it starts with, and up to four rows to change them. Kept on the master's phone. */ cfg?: Cfg; Options?: ComponentType<{ cfg: Cfg; set(c: Cfg): void }>;
  /** Something to do beforehand, shown in the lobby and the results: adding a baby photo. */ Lobby?: ComponentType;
  /** Something to look at afterwards, under the results: the drawings. */ After?: ComponentType;
  /** More on its page for whoever is hosting: where its questions come from. `close` closes the page. */ Extra?: ComponentType<{ close(): void }>;
  /** Why it can't be started yet, as the name of one of its phrases: no quiz, too few photos. */ not?(S: RoomState): string | null;
  /** Drawn here at once, or fetched when needed (sports, which wait for the drawing engine). */ Screen?: ComponentType<GameProps>; load?(): Promise<{ default: ComponentType<GameProps> }>;
  /** The card table behind it, rather than the soft light. */ table?: boolean;
  /** What this person sees of `S.g`, if that isn't the same for everyone (two tables). `title`: a phrase for the bar at the top, instead of the game's name. */ see?(g: GameState, me: string, look: number | null): GameState;
  /** Does everyone wait for this person now? Then the last five seconds tick for them. For anyone who hasn't answered, if left out. */ due?(g: GameState, me: string): boolean;
  /** What the screen is kept by. A new value starts it afresh. Each round and step, if left out. */ keep?(g: GameState): string;
  /** In sides: what someone can offer to be, before it starts. Needs the phrases `role` and `role.is`. */ role?: 'giver' | 'cap';
  /** Shown over the whole screen, without the bar at the top. */ whole?: boolean;
  /** It counts the seconds itself, so the bar at the top doesn't. */ clock?: boolean;
};
