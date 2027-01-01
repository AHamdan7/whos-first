import { View } from 'react-native';
import { course, HOT } from '../../rules/courses/cups.js';
import { sport, type Under } from '../../stage/Sport';
import { useT } from '../../words';
import { Circle, Cloth, Ellipse, G, M, Path, Shade } from '../art';
import { Bit, Pic, Txt } from '../how';
import { Tally } from '../tally';
import type { Game } from '../types';
import * as words from './words';

// --- the shelf: three glasses of lemonade, and a ball on its way down ---
const Glass = ({ x, y, lemon }: { x: number; y: number; lemon?: boolean }) => (
  <G transform={`translate(${x} ${y})`}>
    <Shade x={4} y={3} w={54} /><Path d="M-28 -66 L28 -66 L21 0 A21 6 0 0 1 -21 0 Z" fill={M.ivory} opacity={.3} /><Path d="M-25.5 -46 L25.5 -46 L20 -2 A20 5.5 0 0 1 -20 -2 Z" fill={M.amber} /><Path d="M-25.5 -46 L-8 -46 L-9 3 A20 5.5 0 0 1 -20 -2 Z" fill={M.straw} opacity={.6} /><Ellipse cx={0} cy={-46} rx={25.5} ry={7} fill={M.cream} />
    {lemon ? <G><Circle cx={22} cy={-68} r={14} fill={M.gold} /><Circle cx={22} cy={-68} r={11} fill={M.cream} /><Path d="M12 -68 L32 -68 M17 -76.6 L27 -59.4 M17 -59.4 L27 -76.6" stroke={M.gold} strokeWidth={1.8} /></G> : <G><Ellipse cx={-4} cy={-50} rx={10} ry={5} fill={M.leafHi} /><Ellipse cx={8} cy={-52} rx={9} ry={4.5} fill={M.leaf} /></G>}
    <Ellipse cx={0} cy={-66} rx={28} ry={8} fill="none" stroke={M.ivory} strokeWidth={2.6} /><Path d="M-28 -66 L-21 0 A21 6 0 0 0 21 0 L28 -66" stroke={M.ivory} strokeWidth={1.8} fill="none" opacity={.75} />
  </G>
);
const Art = () => <Cloth><Glass x={106} y={142} /><Glass x={194} y={142} lemon /><Glass x={150} y={158} lemon={false} /><Path d="M58 92 C76 34 118 22 144 48" stroke={M.ivory} strokeWidth={2.4} strokeDasharray="2 8" strokeLinecap="round" fill="none" opacity={.8} /><Circle cx={149} cy={60} r={13} fill={M.ivory} /><Path d="M138 66 A13 13 0 0 0 161 64 A16 16 0 0 1 138 66 Z" fill={M.cane} opacity={.7} /></Cloth>;

// --- how to play ---
const Cup = ({ x, y = 46, s = 1, go }: { x: number; y?: number; s?: number; go?: Parameters<typeof Bit>[0]['go'] }) => <Bit x={x} y={y} w={22 * s} h={26 * s} r={5} line="line" c="surf2" go={go}><View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 17 * s, backgroundColor: M.amber }} /><View style={{ position: 'absolute', left: 0, right: 0, bottom: 16 * s, height: 3, backgroundColor: M.cream }} /></Bit>;
const B = (p: Partial<Parameters<typeof Bit>[0]>) => <Bit x={60} y={68} w={12} h={12} r={6} c="ink" {...p} />;
const Flick = () => <Pic>{[36, 60, 84].map(x => <Cup key={x} x={x} y={28} />)}<B go={[{ at: 0 }, { at: .3 }, { at: .42, y: -38, scale: .9 }, { at: .5, y: -56, scale: .8 }, { at: .6, y: -40, scale: .74 }, { at: .64, y: -34, scale: .7, opacity: 0 }, { at: 1, y: -34, opacity: 0 }]} /><Bit x={60} y={70} w={16} h={16} r={8} line="acc" go={[{ at: 0, opacity: 0 }, { at: .1 }, { at: .26 }, { at: .36, y: -22 }, { at: .42, y: -28, opacity: 0 }, { at: 1, y: -28, opacity: 0 }]} /></Pic>;
const Bounce = () => <Pic><Bit x={60} y={67} w={104} h={4} r={2} c="line" /><Cup x={88} y={51} /><B x={16} y={30} go={[{ at: 0 }, { at: .16 }, { at: .24, x: 12, y: -4 }, { at: .34, x: 25, y: 12 }, { at: .42, x: 36, y: 29 }, { at: .5, x: 48, y: 8 }, { at: .58, x: 58, y: 0 }, { at: .66, x: 67, y: 8 }, { at: .72, x: 72, y: 18, opacity: 0 }, { at: 1, x: 72, y: 18, opacity: 0 }]} /><Bit x={88} y={18} w={34} h={20} r={10} c="cta" go={[{ at: 0, opacity: 0, scale: .5 }, { at: .7, opacity: 0, scale: .5 }, { at: .8, scale: 1.15 }, { at: .86 }, { at: .95 }, { at: 1, opacity: 0 }]}><Txt tone="ctai">×2</Txt></Bit></Pic>;
const SPOTS = [[60, 54], [47, 38], [73, 38], [34, 22], [60, 22], [86, 22]];
const Clear = () => <Pic>{[...SPOTS.entries()].reverse().map(([i, [x, y]]) => { const at = .08 + i * .12; return <Cup key={i} x={x} y={y} s={.9} go={[{ at: 0 }, { at }, { at: at + .03, scale: 1.15 }, { at: at + .12, x: x < 60 ? -60 : 60, opacity: 0 }, { at: .97, x: x < 60 ? -60 : 60, opacity: 0 }, { at: 1, opacity: 0 }]} />; })}<Bit x={60} y={40} w={40} h={40} r={20} c="cta" go={[{ at: 0, opacity: 0, scale: .4 }, { at: .8, opacity: 0, scale: .4 }, { at: .87, scale: 1.15 }, { at: .91 }, { at: .97 }, { at: 1, opacity: 0 }]}><Txt tone="ctai" big>10</Txt></Bit></Pic>;

const Score: Under = ({ hud, total }) => { const { t } = useT(words), run = (hud.run ?? 0) as number, left = (hud.left ?? course.secs) as number; return <Tally secs={t('secs')} row={t('row')} label={`${t('score', { n: total, left, run })}. ${t('left', { n: (hud.cups ?? 10) as number })}`} left={left} total={total} run={run} hot={HOT} add={hud.add} n={hud.n} />; };
const Best = (v: number, t: (k: string, a?: Record<string, string | number>) => string) => t(v >= 10000 ? 'best.bounce' : 'best.in');
export const cups: Game = { id: 'cups', group: 'sports', clock: true, words, art: Art, how: [Flick, Bounce, Clear], load: sport(course, m => m.Garden, { words, Over: Score, sounds: ['splash', 'cup', 'bounce', 'whoosh', 'good', 'bell'], best: Best }), keep: g => String(g.round), due: () => false };
