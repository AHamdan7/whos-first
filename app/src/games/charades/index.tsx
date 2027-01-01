import { ACTED } from '../../rules/kinds.js';
import { options } from '../acting';
import { Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Bit, fades, Head, Pic, Pict, shows, Tap, Txt } from '../how';
import type { Game } from '../types';
import { Charades } from './Screen';
import * as words from './words';

// A pair of masks, leaning on a small brass stand.
const Mask = ({ x, y, turn, fill, lo, sad }: { x: number; y: number; turn: number; fill: string; lo: string; sad?: boolean }) => <G transform={`translate(${x} ${y}) rotate(${turn})`}>
  <Path d="M-46-44C-30-52 30-52 46-44 50-4 36 44 0 56-36 44-50-4-46-44Z" fill={M.shade} opacity={.26} transform="translate(5 7)" /><Path d="M-46-44C-30-52 30-52 46-44 50-4 36 44 0 56-36 44-50-4-46-44Z" fill={lo} /><Path d="M-43-45C-28-52 28-52 43-45 47-7 33 39 0 50-33 39-47-7-43-45Z" fill={fill} />
  <Path d={sad ? 'M-31-12C-24-22-14-22-9-13-15-8-25-7-31-12ZM31-12C24-22 14-22 9-13 15-8 25-7 31-12Z' : 'M-31-11C-25-21-14-21-9-11-16-15-24-15-31-11ZM31-11C25-21 14-21 9-11 16-15 24-15 31-11Z'} fill={M.ink} /><Path d={sad ? 'M-20 30C-14 13 14 13 20 30 12 23-12 23-20 30Z' : 'M-23 9C-12 17 12 17 23 9 18 36-18 36-23 9Z'} fill={M.ink} />
  <Path d={sad ? 'M-34-25-10-31M34-25 10-31' : 'M-33-28C-26-35-16-35-10-29M33-28C26-35 16-35 10-29'} stroke={lo} strokeWidth={4} strokeLinecap="round" fill="none" /></G>;
const Art = () => <Cloth><Shade x={150} y={158} w={210} h={36} /><Ellipse cx={150} cy={154} rx={84} ry={17} fill={M.brassLo} /><Ellipse cx={150} cy={150} rx={84} ry={17} fill={M.brass} /><Ellipse cx={150} cy={148} rx={72} ry={12} fill={M.brassHi} opacity={.4} />
  <Mask x={188} y={92} turn={13} fill={M.teal} lo={M.night} sad /><Mask x={116} y={88} turn={-11} fill={M.ivory} lo={M.brass} /><Rect x={92} y={146} width={116} height={5} rx={2.500} fill={M.brassHi} opacity={.7} /></Cloth>;
// Someone with their arms going; people calling out; a tap on the one who said it.
const Act = () => <Pic><Bit x={60} y={22} w={20} h={20} r={10} c="acc" /><Bit x={60} y={50} w={26} h={34} r={12} c="acc" /><Bit x={40} y={42} w={8} h={28} r={4} c="acc" go={[{ at: 0, turn: 30 }, { at: .25, turn: 120 }, { at: .5, turn: 30 }, { at: .75, turn: 120 }, { at: 1, turn: 30 }]} /><Bit x={80} y={42} w={8} h={28} r={4} c="acc" go={[{ at: 0, turn: -120 }, { at: .25, turn: -30 }, { at: .5, turn: -120 }, { at: .75, turn: -30 }, { at: 1, turn: -120 }]} /><Bit x={100} y={20} w={26} h={22} r={11} c="surf"><Pict name="mute" size={15} tone="mut" /></Bit></Pic>;
const Shout = () => <Pic>{[22, 60, 98].map((x, i) => <Head key={x} x={x} y={62} d={22} c={i === 1 ? 'acc' : 'mut'} />)}{[['?', 24, .1], ['?', 96, .28], ['!', 60, .5]].map(([s, x, at]) => <Bit key={String(x)} x={x as number} y={28} w={30} h={28} r={14} c="surf" line={s === '!' ? 'ring' : undefined} go={shows(at as number)}><Txt tone={s === '!' ? 'ink' : 'mut'}>{s as string}</Txt></Bit>)}</Pic>;
const Who = () => <Pic>{[22, 60, 98].map((x, i) => <Head key={x} x={x} y={34} d={28} c={i === 1 ? 'acc' : 'mut'} />)}<Tap x={60} y={36} at={.34} /><Bit x={60} y={64} w={34} h={22} r={11} c="cta" go={shows(.52)}><Txt tone="ctai">+3</Txt></Bit><Bit x={60} y={34} w={36} h={36} r={18} line="ring" go={fades(.9)} /></Pic>;

export const charades: Game = {
  id: 'charades', group: 'party', words, art: Art, how: [Act, Shout, Who], cfg: { teams: 0, secs: 60, easy: 0, half: 0 }, Options: options(ACTED), Screen: Charades,
  keep: g => g.round + (g.up ?? '') + (g.step === 'act' || g.step === 'late' ? 'act' : g.step), due: (g, me) => g.step === 'act' && g.up === me,
};
