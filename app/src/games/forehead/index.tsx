import { GUESSED } from '../../rules/kinds.js';
import { options } from '../acting';
import { Circle, Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Bit, Head, Pic, Pict, shows, Txt } from '../how';
import type { Game } from '../types';
import { Forehead } from './Screen';
import * as words from './words';

// A phone lying sideways on the cloth with a question mark on it, and a head-band behind.
const Art = () => <Cloth><Shade x={150} y={150} w={206} h={34} /><Path d="M58 104C58 62 242 62 242 104" stroke={M.red} strokeWidth={17} fill="none" strokeLinecap="round" /><Path d="M58 99C58 58 242 58 242 99" stroke={M.gold} strokeWidth={3} fill="none" strokeLinecap="round" opacity={.8} />
  <G transform="translate(150 106) rotate(-4)"><Rect x={-76} y={-40} width={158} height={88} rx={14} fill={M.shade} opacity={.28} /><Rect x={-79} y={-44} width={158} height={88} rx={14} fill={M.night} /><Rect x={-72} y={-38} width={144} height={76} rx={9} fill={M.ivory} /><Circle cx={-66} cy={0} r={2.200} fill={M.edge} />
    <Path d="M-15-12C-15-27 15-27 15-11 15 1 1 1 1 12" stroke={M.red} strokeWidth={8.500} fill="none" strokeLinecap="round" /><Circle cx={1} cy={25} r={5.200} fill={M.red} /></G><Ellipse cx={150} cy={160} rx={60} ry={5} fill={M.shade} opacity={.1} /></Cloth>;
const Sees = () => <Pic><Head x={60} y={46} d={34} c="acc" /><Bit x={60} y={26} w={44} h={24} r={6} c="surf" line="ring" go={[{ at: 0, y: -14, opacity: 0 }, { at: .22 }, { at: .96 }, { at: 1, opacity: 0 }]}><Pict name="sun" size={16} /></Bit>{[20, 100].map(x => <Bit key={x} x={x} y={58} w={24} h={24} r={12} c="surf" go={shows(.4)}><Pict name="eye" size={15} /></Bit>)}</Pic>;
const Clue = () => <Pic>{[20, 100].map(x => <Head key={x} x={x} y={62} d={20} />)}<Head x={60} y={56} d={28} c="acc" />{[24, 96].map((x, i) => <Bit key={x} x={x} y={28} w={32} h={24} r={12} c="surf" go={shows(.1 + i * .2)}><Txt tone="mut">…</Txt></Bit>)}<Bit x={60} y={22} w={32} h={26} r={13} c="cta" go={shows(.56)}><Txt tone="ctai">!</Txt></Bit></Pic>;
const Tip = () => <Pic><Bit x={38} y={40} w={50} h={28} r={7} c="cta" go={[{ at: 0 }, { at: .2 }, { at: .34, y: 12, flip: 55 }, { at: .5 }, { at: 1 }]}><Pict name="tick" tone="ctai" /></Bit><Bit x={88} y={40} w={50} h={28} r={7} c="surf" go={[{ at: 0 }, { at: .58 }, { at: .72, y: -12, flip: 55 }, { at: .88 }, { at: 1 }]}><Pict name="next" tone="mut" /></Bit></Pic>;

export const forehead: Game = {
  id: 'forehead', group: 'party', words, art: Art, how: [Sees, Clue, Tip], cfg: { teams: 0, secs: 60, easy: 0, half: 0 }, Options: options(GUESSED), Screen: Forehead,
  keep: g => g.step === 'sum' ? g.round + 'sum' : g.round + g.up, due: (g, me) => g.step === 'go' && me === (g.mode === 'head' ? g.up : g.help),
};
