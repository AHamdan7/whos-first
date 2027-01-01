import { Ellipse, M, Cloth, Path, Shade } from '../art';
import { Bit, Pic, Pict, shows, Tap, Txt } from '../how';
import { Rounds } from '../Options';
import type { Game } from '../types';
import { Blink } from './Screen';
import { Alone, Thing } from './things';
import * as words from './words';

const Art = () => <Cloth><Shade x={150} y={158} w={262} h={42} /><Path d="M22 134H278L290 152H10Z" fill={M.woodHi} /><Path d="M10 152H290V164H10Z" fill={M.wood} /><Ellipse cx={92} cy={70} rx={62} ry={58} fill={M.brassHi} opacity={.16} /><Thing k={0} x={60} y={144} s={1.5} /><Thing k={5} x={122} y={146} s={1.25} v={1} /><Thing k={15} x={184} y={145} s={1.5} /><Thing k={6} x={246} y={145} s={1.2} v={1} /></Cloth>;
const row = [[0, 26], [5, 60], [15, 94]];
const Look = () => <Pic><Bit x={60} y={58} w={112} h={6} r={3} fill={M.wood} />{row.map(([k, x], i) => <Bit key={k} x={x} y={39} w={34} h={34} go={[{ at: 0, opacity: 0, y: -6 }, { at: .05 + i * .1, opacity: 0, y: -6 }, { at: .14 + i * .1 }, { at: .94 }, { at: 1, opacity: 0 }]}><Alone k={k} d={34} /></Bit>)}<Bit x={60} y={11} w={26} h={20} r={10} c="surf" go={[{ at: 0, opacity: 0, x: -34 }, { at: .36, opacity: 0, x: -34 }, { at: .42, x: -34 }, { at: .54, x: -34 }, { at: .62 }, { at: .74 }, { at: .82, x: 34 }, { at: .94, x: 34 }, { at: 1, x: 34, opacity: 0 }]} ><Pict name="eye" size={15} /></Bit></Pic>;
const Out = () => <Pic><Bit x={60} y={58} w={112} h={6} r={3} fill={M.wood} />{row.map(([k, x]) => <Bit key={k} x={x} y={38} w={34} h={34}><Alone k={k} d={34} /></Bit>)}<Bit x={60} y={40} w={124} h={84} r={0} fill={M.night} go={[{ at: 0, opacity: 0 }, { at: .3, opacity: 0 }, { at: .38 }, { at: .95 }, { at: 1, opacity: 0 }]} /><Bit x={60} y={38} w={44} h={44} r={22} c="surf" go={shows(.5, 0)}><Txt big>?</Txt></Bit></Pic>;
const Pick = () => <Pic><Bit x={32} y={40} w={46} h={50} r={10} c="surf" line="line"><Alone k={8} d={38} /></Bit><Bit x={88} y={40} w={46} h={50} r={10} c="surf" line="line"><Alone k={15} d={38} /></Bit><Bit x={88} y={40} w={50} h={54} r={12} line="ring" go={shows(.5, 0)} /><Bit x={108} y={16} w={20} h={20} r={10} c="cta" go={shows(.62, 0)}><Pict name="tick" tone="ctai" size={13} /></Bit><Tap x={88} y={46} at={.42} /></Pic>;

export const blink: Game = { id: 'blink', group: 'quick', words, art: Art, how: [Look, Out, Pick], cfg: { rounds: 4 }, Options: p => <Rounds {...p} of={[2, 4, 6]} />, Screen: Blink, keep: g => String(g.round), due: (g, me) => g.step === 'ask' && !g.got.includes(me) };
