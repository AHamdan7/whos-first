import { Camera } from './camera';
import { HZ } from './flight';
import type { Pen } from './Pen';
import { Recorder, Reel, type Path } from './path';

export type Box = { x: number; y: number; w: number; h: number };
/** What a scene shows in words, outside the picture. `now`: a phrase of the game for the line at the top. The rest is up to the sport. */
export type Hud = { now?: string; /** Nothing to do at the moment but look. */ idle?: boolean; args?: Record<string, string | number> } & Record<string, any>;
/** What the room gives a scene, kept up to date. */
export type Play = {
  /** Its course, from src/rules/courses. */ course: any; seed: any; cfg: any; /** What each of my shots was worth, so far. */ list: number[]; /** No new shots: time's up. */ locked: boolean; /** Have I finished? */ done: boolean;
  dark: boolean; rtl: boolean; /** The person's "easier aim". */ easy: boolean; /** Less movement, please. */ calm: boolean;
  /** The colours of this person's lounge: the cloth, the wood and its shade, and the page behind. */ look: { table: string; wood: string; deep: string; bg: string; acc: string; trim: string };
  /** The room's clock in ms, and when play began on it: whatever moves by itself follows these, so it's in the same place on every phone. */ now(): number; start: number;
  /** A shot is over, and what it was worth. `rank`: how good it was compared with others, if that isn't simply its worth. */ shot(v: number, path?: Path, rank?: number): void; /** Where I am, for the others. */ at(at: number[]): void;
  /** The others who are playing, and where each last said they were. */ others: { id: string; at: number[] }[]; /** Somewhere to come back to after a pause or a page drawn afresh, like where a ball lies. Call `keep` before `shot`. */ mark?: number[]; keep(mark?: number[]): void;
  hud(h: Hud): void; feel(k: any): void; rolling(): () => void;
};
/** One sport's scene: what's in it, how it moves, what a finger does, and how it's drawn. No React and no Skia in here, so a test can play it a thousand times. */
export abstract class World {
  cam = new Camera(); w = 390; h = 700; /** The part of the screen with nothing over it. */ room: Box = { x: 0, y: 0, w: 390, h: 700 }; /** Seconds since it began, for small movements. */ t = 0;
  /** A shot being shown again. */ reel: Reel | null = null; protected rec: Recorder | null = null; private owed = 0;
  readonly p: Play; constructor(p: Play) { this.p = p; }
  size(w: number, h: number, room: Box) { this.w = w; this.h = h; this.room = room; }
  /** Moves on by this many seconds, in small steps of its own. */
  run(seconds: number) { for (this.owed += Math.min(1, seconds); this.owed >= HZ; this.owed -= HZ) { this.t += HZ; this.step(HZ); this.rec?.tick(HZ, () => this.things()); } }
  /** One small step: 1/120 s. */ abstract step(dt: number): void;
  abstract draw(pen: Pen): void;
  /** Everything that must be known to show this shot again, as whole numbers. */ things(): Record<string, number[]> { return {}; }
  down(_x: number, _y: number, _t: number) {} move(_x: number, _y: number, _t: number) {} up(_t: number) {} cancel() {}
  /** Every finger that comes down, a second one too. */ tap() {}
  /** Shows a shot again, from the start. */
  watch(path: Path) { this.reel = new Reel(path); this.t = 0; }
  /** Is a shot on its way? Then the end of time waits for it. */ get busy() { return false; }
}
