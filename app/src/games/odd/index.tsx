import { Cloth, G, M, Rect } from '../art';
import { Bit, Head, Pic, Pict, shows, Tap, Txt } from '../how';
import { Rounds } from '../Options';
import type { Game } from '../types';
import { useT } from '../../words';
import { PatternIn, Pattern } from './patterns';
import { Odd } from './Screen';
import * as words from './words';

const Art = () => <Cloth>{[0, 1, 2, 3, 4, 5].map(i => <G key={i} transform={`translate(${76 + i % 3 * 74} ${62 + Math.floor(i / 3) * 74}) rotate(${[-3, 2, -1, 2, -2, 3][i]})`}><Rect x={-32} y={-29} width={66} height={66} rx={10} fill={M.shade} opacity={.3} /><G transform="scale(.72)"><PatternIn k={0} v={i === 4 ? 45 : 0} /></G></G>)}</Cloth>;
const nine = (side: number, kind: number, odd: number, a: number, b: number) => { const d = 76 / side; return Array.from({ length: side * side }, (_, i) => <Bit key={i} x={60 + (i % side - (side - 1) / 2) * d} y={40 + (Math.floor(i / side) - (side - 1) / 2) * d} w={d - 2} h={d - 2}><Pattern k={kind} v={i === odd ? b : a} d={d - 3} /></Bit>); };
const One = () => <Pic>{nine(3, 4, 5, 200, 20)}<Bit x={85} y={40} w={28} h={28} r={14} line="ring" go={shows(.56, 0)} /><Tap x={87} y={44} at={.48} /></Pic>;
const Next = () => <Pic><Bit x={60} y={40} w={120} h={80} r={0} go={[{ at: 0 }, { at: .36 }, { at: .42, opacity: 0, scale: .9 }, { at: .97, opacity: 0 }, { at: 1 }]}>{<Sheet side={2} kind={3} odd={1} a={.3} b={.95} />}</Bit><Bit x={60} y={40} w={120} h={80} r={0} go={[{ at: 0, opacity: 0, scale: .9 }, { at: .42, opacity: 0, scale: .9 }, { at: .5 }, { at: .95 }, { at: 1, opacity: 0 }]}><Sheet side={4} kind={3} odd={9} a={.4} b={.85} /></Bit><Tap x={80} y={24} at={.26} /><Tap x={52} y={52} at={.8} /></Pic>;
const Sheet = ({ side, kind, odd, a, b }: { side: number; kind: number; odd: number; a: number; b: number }) => <>{nine(side, kind, odd, a, b)}</>;
const Most = () => <Pic><Bit x={18} y={16} w={26} h={26} r={13} c="surf" go={[{ at: 0 }, { at: .52 }, { at: .55, turn: -14 }, { at: .59, turn: 14 }, { at: .63, turn: -10 }, { at: .67 }, { at: 1 }]}><Pict name="clock" size={17} /></Bit>{[[9, 26], [14, 60], [7, 94]].map(([n, x], i) => <Bit key={x} x={x} y={68 - n * 1.6} w={28} h={n * 3.2} r={5} c={i === 1 ? 'cta' : 'mut'} go={shows(.14 + i * .12)}><Txt tone={i === 1 ? 'ctai' : 'bg'}>{String(n)}</Txt></Bit>)}<Head x={60} y={12} d={19} c="acc" go={shows(.7)} /></Pic>;

const Options: NonNullable<Game['Options']> = p => { const { t } = useT(words); return <Rounds {...p} of={[1, 2, 3]} label={t('rounds')} />; };
export const odd: Game = { id: 'odd', group: 'quick', words, art: Art, how: [One, Next, Most], cfg: { rounds: 2 }, Options, Screen: Odd, keep: g => String(g.round), due: () => false };
