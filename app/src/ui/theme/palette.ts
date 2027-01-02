import type { Lounge } from '../prefs';
import { mix, ratio, theme } from './colours.js';

/** Every colour a screen may use. They come from the person's lounge (colours.js), except the few below that carry a meaning and never change. */
export type Colours = Record<
  | 'bg' | 'surf' | 'surf2'                 // the ground · panels · quiet buttons and raised things
  | 'ink' | 'mut'                           // text · quieter text
  | 'cta' | 'ctai'                          // the one main button · text on it
  | 'acc' | 'ring' | 'glow' | 'line'        // small highlights · whose turn, or chosen · soft light at the top · hairlines
  | 'table' | 'lit' | 'arrow'               // the cloth · the light round its edge · arrows drawn on it
  | 'backc' | 'trim'                        // card backs
  | 'mk1' | 'mk2' | 'mk3'                   // the logo
  | 'ok' | 'bad'                            // done or saved, always with a tick · something wrong, or that can't be undone
  | 'scrim' | 'shade', string>;             // what dims the page behind a sheet · shadows

const ALWAYS = {
  dark: { ok: '#6FCF97', bad: '#F59A8B', scrim: 'rgba(0,0,0,.62)', shade: '#000000' },
  light: { ok: '#15653A', bad: '#A3301D', scrim: 'rgba(38,28,16,.46)', shade: '#000000' },
};
const made = new Map<string, Colours>();
/** All the colours for one lounge in one light. Worked out once, then remembered. */
export function colours(l: Lounge, dark: boolean): Colours {
  const mode = dark ? 'dark' : 'light', k = `${l.table} ${l.tone} ${mode}`;
  let c = made.get(k); if (!c) made.set(k, c = { ...theme(l, mode), ...ALWAYS[mode] } as Colours);
  return c;
}

/** The four signs, for cards and quiz answers. Always the shape as well as the colour. `on`: what's written on it. */
export const SIGNS = [
  { k: 'heart', fill: '#BF3A2A', on: '#FFFFFF', ivory: '#BF3A2A', night: '#F0806F' },
  { k: 'circle', fill: '#E3A72F', on: '#231703', ivory: '#8F5F0C', night: '#EDB650' },
  { k: 'triangle', fill: '#17756E', on: '#FFFFFF', ivory: '#17706A', night: '#56BDB2' },
  { k: 'square', fill: '#3A4CB0', on: '#FFFFFF', ivory: '#3A4CB0', night: '#8C9DF5' },
] as const;
/** What cards are made of. They look the same in every lounge, like real ones. */
export const CARD = { ink: '#2A2118', nightInk: '#F4EFE4', ivory: '#FBF6EC', ivoryEdge: 'rgba(70,45,10,.22)', night: '#1C1C21', nightEdge: 'rgba(255,255,255,.3)', nightOn: '#17171B', backEdge: '#F4ECDC' };
/** Behind someone's first letter, when they have no picture. White is readable on all of them. */
export const PEOPLE = ['#3D5A50', '#7C4A3A', '#46557A', '#8A4B66', '#2E6A6A', '#6B4F8A', '#7A5A24', '#8C3F3F'];
export const ON_PEOPLE = '#FFFFFF';
/** A person's own colour as a ring on `bg`: paler or deeper until it can be seen there. */
export function seen(color: string, bg: string) { const to = ratio(bg, '#FFFFFF') > ratio(bg, '#000000') ? '#FFFFFF' : '#000000'; let c = color; for (let t = .1; t < 1 && ratio(c, bg) < 3; t += .1) c = mix(color, to, t); return c; }
/** Lines in a chart, one for each person, in this order. They can be told apart by people who don't see every colour, in every lounge. Never for text, and never alone: a face or a name goes with each. */
export const LINES = { dark: ['#338CED', '#E76624', '#00A888', '#C050B8'], light: ['#257DE0', '#D4580C', '#00966F', '#A03AA8'] } as const;
