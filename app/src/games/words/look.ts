// What the word cards are made of: good paper on any table, a little softer at night so twenty of them don't glare.
export const PAPER = {
  light: { card: '#FFFDF7', edge: '#D3C4A4', ink: '#2A2118', free: '#DDD3BF', freeInk: '#6A604E' },
  dark: { card: '#E4DAC6', edge: '#A79878', ink: '#241C12', free: '#5A5347', freeInk: '#D8CFBD' },
} as const;
/** The one to stay away from: an unlit card. */
export const TRAP = { card: '#15161C', edge: '#4B4D5C', ink: '#F0EBDF', moon: '#C79A45' };
