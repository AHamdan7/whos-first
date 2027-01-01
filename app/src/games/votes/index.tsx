import { Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Read, Times, TIMES } from '../family';
import { Bring, Mine } from '../family/Bring';
import { Bit, Head, Pic, shows, Tap, Txt } from '../how';
import { Quiz } from '../quiz/Screen';
import type { Game } from '../types';
import * as words from './words';

// A brass box with a slot, and folded slips of paper on their way in.
const Slip = ({ x, y, turn }: { x: number; y: number; turn: number }) => <G transform={`translate(${x} ${y}) rotate(${turn})`}><Rect x={-17} y={-22} width={36} height={46} rx={3} fill={M.shade} opacity={.22} /><Rect x={-18} y={-24} width={36} height={46} rx={3} fill={M.paper} /><Path d="M-18-2H18" stroke={M.edge} strokeWidth={2} /><Path d="M-7 8-2 13 8 3" fill="none" stroke={M.teal} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></G>;
const Art = () => <Cloth><Shade x={150} y={166} w={190} h={36} /><Rect x={74} y={88} width={152} height={80} rx={10} fill={M.brassLo} /><Rect x={74} y={84} width={152} height={78} rx={10} fill={M.brass} /><Path d="M74 98 92 66H208L226 98Z" fill={M.brassHi} /><Rect x={74} y={95} width={152} height={5} fill={M.brassLo} opacity={.5} /><Rect x={118} y={78} width={64} height={7} rx={3.500} fill={M.shade} opacity={.75} />
  <G transform="translate(150 60) rotate(5)"><Rect x={-18} y={-34} width={36} height={54} rx={3} fill={M.paper} /><Path d="M-18-8H18" stroke={M.edge} strokeWidth={2} /><Path d="M-8 2-2 8 9-4" fill="none" stroke={M.red} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></G><Rect x={118} y={81} width={64} height={5} rx={2.500} fill={M.brassLo} />
  <Ellipse cx={150} cy={130} rx={17} ry={17} fill={M.brassHi} opacity={.5} /><Path d="M150 121a5.500 5.500 0 0 1 3 10l2.500 9h-11l2.500-9a5.500 5.500 0 0 1 3-10Z" fill={M.brassLo} /><Slip x={44} y={142} turn={-24} /><Slip x={256} y={136} turn={18} /></Cloth>;

const Vote = () => <Pic>{[28, 60, 92].map((x, i) => <Bit key={x} x={x} y={42} w={28} h={44} r={9} c="surf" go={shows(.06 + i * .07)} />)}<Bit x={60} y={42} w={28} h={44} r={9} c="cta" go={shows(.54, 0)} />{[28, 60, 92].map((x, i) => <Head key={x} x={x} y={36} d={18} c={i === 1 ? 'acc' : 'mut'} go={shows(.08 + i * .07)} />)}<Tap x={64} y={50} at={.48} /></Pic>;
// Bars with their numbers, and a mark where a face would be: nobody is shown.
const Totals = () => <Pic>{[['5', 74, 22], ['3', 46, 40], ['1', 18, 58]].map(([n, w, y], i) => <Bit key={n} x={16 + (w as number) / 2} y={y as number} w={w as number} h={12} r={6} c={i ? 'mut' : 'cta'} go={[{ at: 0, opacity: 0, x: -20 }, { at: .1 + i * .08, opacity: 0, x: -20 }, { at: .34 + i * .08 }, { at: .96 }, { at: 1, opacity: 0 }]} />)}{[['5', 102, 22], ['3', 76, 40], ['1', 48, 58]].map(([n, x, y], i) => <Bit key={n} x={x as number} y={y as number} w={16} h={18} go={shows(.4 + i * .08, 0)}><Txt>{n as string}</Txt></Bit>)}</Pic>;

export const votes: Game = { id: 'votes', group: 'party', words, art: Art, how: [Read, Vote, Totals], cfg: TIMES, Options: Times, Extra: ({ close }) => <Bring fun close={close} />, Lobby: () => <Mine fun />, not: S => S.votes ? null : 'none', keep: g => String(g.round), Screen: Quiz };
