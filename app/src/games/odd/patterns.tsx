import type { ReactNode } from 'react';
import Svg from 'react-native-svg';
import { Circle, Ellipse, G, M, Path, Rect } from '../art';

// One drawing each, with one thing in it that changes: `v`. What v means, and how far the odd one is from the rest, is in src/rules/games/odd.js, in the same order. Shape or direction, never colour.
type Draw = (p: { v: number }) => ReactNode;
const STAR = 'M0-38 11-27 27-27 27-11 38 0 27 11 27 27 11 27 0 38-11 27-27 27-27 11-38 0-27-11-27-27-11-27Z';
/** A glazed tile: what turns is the four petals in the middle. */
const Tile: Draw = ({ v }) => <><Rect x={-46} y={-46} width={92} height={92} rx={14} fill={M.teal} /><Path d={STAR} fill={M.ivory} /><G transform={`rotate(${v})`}><Path d="M0-30C9-18 9-8 0 0-9-8-9-18 0-30ZM30 0C18 9 8 9 0 0 8-9 18-9 30 0ZM0 30C-9 18-9 8 0 0 9 8 9 18 0 30ZM-30 0C-18-9-8-9 0 0-8 9-18 9-30 0Z" fill={M.blue} /><Circle r={6} fill={M.gold} /></G></>;
/** A glass of tea: how full it is. */
const Glass: Draw = ({ v }) => { const y = 34 - 66 * v, half = 17 + 9 * Math.abs(v - .45) * 1.6; return <><Ellipse cx={0} cy={41} rx={38} ry={6} fill={M.brass} /><Path d="M-25-44C-20-20-15-10-22 12-26 30-16 38 0 38S26 30 22 12C15-10 20-20 25-44Z" fill={M.glass} stroke={M.edge} strokeWidth={2} /><Full y={y} /><Ellipse cx={0} cy={y} rx={Math.min(23, half)} ry={4.5} fill={M.teaHi} /><Path d="M-25-44C-20-20-15-10-22 12-26 30-16 38 0 38S26 30 22 12C15-10 20-20 25-44Z" fill="none" stroke={M.edge} strokeWidth={2.5} /><Ellipse cx={0} cy={-44} rx={25} ry={5} fill="none" stroke={M.edge} strokeWidth={2.5} /></>; };
// The tea, up to y: the glass's own outline, walked in small steps, so no clipping is needed.
const wall = (y: number) => y < -10 ? 22.5 - (y + 44) / 34 * 5.5 : y < 12 ? 17 + (y + 10) / 22 * 4 : y < 26 ? 21 + (y - 12) / 14 : Math.max(8, 22 - ((y - 26) / 10) ** 2 * 12);
const Full = ({ y }: { y: number }) => { const at: number[] = []; for (let n = y; n < 36; n += 4) at.push(n); at.push(36); return <Path d={'M' + at.map(n => `${(-wall(n)).toFixed(1)} ${n.toFixed(1)}`).join('L') + 'L' + at.reverse().map(n => `${wall(n).toFixed(1)} ${n.toFixed(1)}`).join('L') + 'Z'} fill={M.tea} />; };
/** A sprig: which way it leans. */
const Leaf: Draw = ({ v }) => <G transform={`rotate(${v} 0 20) translate(0 6)`}><Path d="M0 38V-36" stroke={M.leaf} strokeWidth={4} strokeLinecap="round" /><Path d="M0-50C9-40 9-28 0-20-9-28-9-40 0-50Z" fill={M.leafHi} />{[-16, 2, 20].map(y => <G key={y}><Path d={`M0 ${y + 8}C6 ${y - 8} 18 ${y - 12} 28 ${y - 10} 26 ${y + 2} 14 ${y + 10} 0 ${y + 8}Z`} fill={M.leaf} /><Path d={`M0 ${y + 8}C-6 ${y - 8}-18 ${y - 12}-28 ${y - 10}-26 ${y + 2}-14 ${y + 10} 0 ${y + 8}Z`} fill={M.leafHi} /></G>)}</G>;
/** A lantern: how tall its bright window is. */
const Lantern: Draw = ({ v }) => { const top = 26 - 42 * v; return <><Circle cx={0} cy={-44} r={4} fill="none" stroke={M.brassLo} strokeWidth={2.5} /><Path d="M-22-26C-20-37-8-40 0-40S20-37 22-26Z" fill={M.brass} /><Rect x={-26} y={-28} width={52} height={6} rx={3} fill={M.brassLo} /><Path d="M-22-22H22L18 32H-18Z" fill={M.wood} /><Path d={`M-10 27V${top}C-10 ${top - 6}-4 ${top - 9} 0 ${top - 12} 4 ${top - 9} 10 ${top - 6} 10 ${top}V27Z`} fill={M.gold} /><Path d="M-23 31H23L27 44H-27Z" fill={M.brass} /></>; };
/** The moon: which way it opens. */
const Moon: Draw = ({ v }) => <><Circle r={46} fill={M.night} /><G transform={`rotate(${v})`}><Path d="M12-31A33 33 0 1 0 12 31 26 26 0 0 1 12-31Z" fill={M.brassHi} /><Path d="M18-7 20.500-2 26 0 20.500 2 18 7 15.500 2 10 0 15.500-2Z" fill={M.ivory} /></G></>;
/** A clock with one hand. */
const Clock: Draw = ({ v }) => <><Circle r={46} fill={M.brass} /><Circle r={39} fill={M.ivory} />{[0, 90, 180, 270].map(a => <Path key={a} d="M0-35V-28" stroke={M.ink} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${a})`} />)}<G transform={`rotate(${v})`}><Path d="M-6 2 0-32 6 2Z" fill={M.red} stroke={M.red} strokeWidth={2} strokeLinejoin="round" /></G><Circle r={7} fill={M.ink} /></>;
const ALL: Draw[] = [Tile, Glass, Leaf, Lantern, Moon, Clock];
/** Inside another drawing: 100 by 100, round (0,0). */
export const PatternIn = ({ k, v }: { k: number; v: number }) => { const D = ALL[k % ALL.length]; return <D v={v} />; };
export const Pattern = ({ k, v, d }: { k: number; v: number; d: number }) => <Svg width={d} height={d} viewBox="-50 -50 100 100"><PatternIn k={k} v={v} /></Svg>;
