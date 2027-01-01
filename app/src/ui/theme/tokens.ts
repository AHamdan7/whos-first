/** Steps of 4. Sides of a page: `side`; over a full-screen game: `near`. Between groups: `group`; inside one: `gap`. */
export const space = { hair: 4, small: 8, gap: 12, near: 14, mid: 16, group: 24, side: 24, big: 40 } as const;
export const radius = { card: 8, small: 12, sign: 13, panel: 20, btn: 28, full: 999 } as const;
/** Heights and widths that must be the same everywhere. `tap` is the least anything may be to touch; `hurry` for things used in a rush. */
export const size = { tap: 44, hurry: 48, btn: 56, btnBig: 68, now: 52, bar: 62, logo: 74, page: 480 } as const;

export type Kind = 'hero' | 'code' | 'ask' | 'h1' | 'h2' | 'h3' | 'body' | 'button' | 'meta';
/** size, line height, weight, letter spacing, and how much bigger the phone's own text setting may make it. */
export const type: Record<Kind, readonly [size: number, line: number, weight: 400 | 500 | 600 | 700, spacing: number, grow: number]> = {
  hero: [36, 39, 700, -.72, 1.25],       // the one big thing on a screen
  code: [44, 48, 700, .4, 1.2],          // the room's six digits
  ask: [30, 33, 700, -.6, 1.3],          // a question in a game
  h1: [28, 32, 700, -.56, 1.3],          // the name of a screen
  h2: [21, 26, 700, -.2, 1.4],           // a heading inside a page
  h3: [17, 24, 600, 0, 1.5],             // the title of a row, an answer
  body: [15, 21, 400, 0, 1.7],
  button: [17, 24, 600, 0, 1.4],
  meta: [13, 17, 500, 0, 1.6],           // the least allowed
};
