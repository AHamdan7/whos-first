import { Circle, Cloth, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, Pict, shows, Tap } from '../how';
import { Rounds } from '../Options';
import { Quiz } from '../quiz/Screen';
import type { Game } from '../types';
import * as words from './words';

// A string of prayer-like worry beads round an old book: the sayings of whoever had both.
const bead = (i: number) => { const a = -.5 + i / 22 * Math.PI * 2; return [214 + Math.cos(a) * 46, 132 + Math.sin(a) * 27]; };
const Art = () => <Cloth><Shade x={134} y={160} w={196} h={30} /><G transform="translate(132 96) rotate(-5)"><Path d="M-84-44C-56-56-24-54 0-42V58C-24 46-56 44-84 54Z" fill={M.edge} /><Path d="M84-44C56-56 24-54 0-42V58C24 46 56 44 84 54Z" fill={M.edge} /><Path d="M-80-48C-54-59-24-57 0-46V54C-24 43-54 41-80 50Z" fill={M.paper} /><Path d="M80-48C54-59 24-57 0-46V54C24 43 54 41 80 50Z" fill={M.ivory} /><Path d="M0-46V54" stroke={M.brassLo} strokeWidth={2.500} opacity={.6} />
  {[-30, -14, 2, 18].map((y, i) => <G key={y} opacity={.62}><Path d={`M-${[66, 66, 66, 46][i]} ${y + 2}C-46 ${y - 5}-28 ${y - 4}-14 ${y + 1}`} fill="none" stroke={M.ink} strokeWidth={3.600} strokeLinecap="round" />{i < 2 && <Path d={`M14 ${y + 1}C28 ${y - 4} 46 ${y - 5} 66 ${y + 2}`} fill="none" stroke={M.ink} strokeWidth={3.600} strokeLinecap="round" />}</G>)}
  <Path d="M14 14C28 9 46 8 66 15" fill="none" stroke={M.red} strokeWidth={3.600} strokeLinecap="round" strokeDasharray="1 9" /></G>
  <G>{Array.from({ length: 22 }, (_, i) => { const [x, y] = bead(i); return <G key={i}><Circle cx={x + 1} cy={y + 4} r={6} fill={M.shade} opacity={.28} /><Circle cx={x} cy={y} r={6} fill={i % 11 === 0 ? M.brass : M.teal} /><Circle cx={x - 1.800} cy={y - 2} r={1.700} fill={M.glass} opacity={.6} /></G>; })}<Rect x={255} y={146} width={6} height={16} rx={3} fill={M.brass} transform="rotate(-28 258 150)" /><Path d="M263 162 258 182M266 161 267 182M269 159 275 179" stroke={M.red} strokeWidth={2.600} strokeLinecap="round" /></G></Cloth>;
const Start = () => <Pic><Bit x={48} y={34} w={64} h={7} r={4} c="ink" go={shows(.08, 0)} /><Bit x={38} y={50} w={44} h={7} r={4} c="ink" go={shows(.24, 0)} />{[70, 82, 94].map((x, i) => <Bit key={x} x={x} y={50} w={6} h={6} r={3} c="acc" go={shows(.42 + i * .1, 0)} />)}</Pic>;
const End = () => <Pic><Bit x={44} y={18} w={56} h={6} r={3} c="ink" />{[78, 88, 98].map(x => <Bit key={x} x={x} y={18} w={5} h={5} r={3} c="acc" />)}{[40, 62].map((y, i) => <Bit key={y} x={60} y={y} w={88} h={16} r={8} c="surf" go={shows(.08 + i * .1)}><Bit x={44} y={8} w={[50, 38][i]} h={5} r={3} c="mut" /></Bit>)}<Bit x={60} y={62} w={88} h={16} r={8} c="cta" go={shows(.52, 0)}><Bit x={44} y={8} w={38} h={5} r={3} c="ctai" /></Bit><Tap x={66} y={64} at={.46} /></Pic>;
const Means = () => <Pic><Bit x={60} y={24} w={88} h={18} r={9} c="cta"><Pict name="tick" tone="ctai" size={14} /></Bit><Bit x={60} y={56} w={88} h={32} r={9} c="surf" go={shows(.26)} /><Bit x={54} y={50} w={62} h={5} r={3} c="mut" go={shows(.36, 0)} /><Bit x={46} y={61} w={46} h={5} r={3} c="mut" go={shows(.46, 0)} /></Pic>;

export const proverb: Game = { id: 'proverb', group: 'quiz', words, art: Art, how: [Start, End, Means], cfg: { rounds: 5 }, Options: p => <Rounds {...p} of={[5, 8, 10]} />, keep: g => String(g.round), Screen: Quiz };
