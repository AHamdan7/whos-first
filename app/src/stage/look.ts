// Colours of things in a scene that aren't part of anyone's lounge: pins, planks, lamp light. A game keeps its own in a `look.ts` like this one.
export const SHADOW = '#00000080';
export const LANE_LOOK = {
  dark: { planks: ['#6A4630', '#8A6142', '#3E2A1D'], pin: ['#FFFDF6', '#CFC4B2'], shine: '#5476D6', deep: '#0E1733', edges: ['#00000000', '#000000C0'] },
  light: { planks: ['#C79A6B', '#D9B385', '#B98B5E'], pin: ['#FFFDF6', '#CFC4B2'], shine: '#6F8ED0', deep: '#0E1733', edges: ['#00000000', '#3A2A1838'] },
};
