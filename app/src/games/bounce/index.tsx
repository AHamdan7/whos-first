import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import Svg from 'react-native-svg';
import { course } from '../../rules/courses/bounce.js';
import { sport, type Under } from '../../stage/Sport';
import { useTheme } from '../../ui';
import { useT } from '../../words';
import { Circle, Cloth, G, M, Path } from '../art';
import { Bit, Pic, Tap, Txt } from '../how';
import { Tally } from '../tally';
import type { Game } from '../types';
import { Faces } from './Faces';
import * as words from './words';

const quarter = (r: number, k: number, gap = 9) => { const at = (d: number) => { const a = d / 180 * Math.PI; return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; }; return `M${at(k * 90 + gap)} A${r} ${r} 0 0 1 ${at(k * 90 + 90 - gap)}`; };

// --- the shelf: a ball on its way through a ring ---
const FOUR = [M.ivory, M.amber, M.red, M.teal];
const Art = () => <Cloth>{[FOUR, [...FOUR].reverse()].map((l, i) => <G key={i} transform={`translate(150 86) rotate(${i ? -12 : 24})`}>{l.map((c, k) => <G key={k}><Path d={quarter(i ? 70 : 46, k, i ? 8 : 12)} stroke={M.shade} strokeWidth={13} strokeLinecap="round" fill="none" opacity={.25} /><Path d={quarter(i ? 70 : 46, k, i ? 8 : 12)} stroke={c} strokeWidth={11} strokeLinecap="round" fill="none" /></G>)}</G>)}<G transform="translate(150 86)">{[0, 45].map(t => <Path key={t} d="M0 -19 L19 0 L0 19 L-19 0 Z" fill={M.gold} transform={`rotate(${t})`} />)}<Path d="M0 -9 L9 0 L0 9 L-9 0 Z" fill={M.cream} /></G>{[0, 1, 2].map(i => <Circle key={i} cx={150} cy={152 + i * 7} r={9 - i * 2.4} fill={M.amber} opacity={.4 - i * .11} />)}<Circle cx={150} cy={144} r={11} fill={M.amber} /><Circle cx={146.5} cy={140} r={3.6} fill={M.cream} opacity={.8} /></Cloth>;

// --- how to play ---
const B = (p: Partial<Parameters<typeof Bit>[0]>) => <Bit x={60} y={62} w={14} h={14} r={7} fill={M.amber} {...p} />;
const Hops = () => <Pic><B x={42} go={[{ at: 0 }, { at: .1 }, { at: .18, y: -18 }, { at: .24, y: -22 }, { at: .34, y: -12 }, { at: .42, y: -32 }, { at: .48, y: -36 }, { at: .58, y: -26 }, { at: .66, y: -46 }, { at: .72, y: -50 }, { at: .84, y: -38, opacity: 1 }, { at: .9, y: -30, opacity: 0 }, { at: .91, opacity: 0 }, { at: 1 }]} />{[.1, .34, .58].map(at => <Tap key={at} x={82} y={56} at={at} />)}</Pic>;
const Ring = () => { const { color: c } = useTheme(), four = [M.blue, c.ink, M.amber, M.red]; return <Pic><Bit x={60} y={30} w={54} h={54} r={0} go={[{ at: 0, turn: -50 }, { at: .48, turn: 40 }, { at: .6, turn: 62 }, { at: 1, turn: 130 }]}><Svg width={54} height={54} viewBox="-27 -27 54 54">{four.map((f, k) => <Path key={k} d={quarter(22, k, 14)} stroke={f} strokeWidth={6.5} strokeLinecap="round" fill="none" />)}</Svg></Bit><B y={68} w={11} h={11} fill={M.blue} go={[{ at: 0 }, { at: .1, y: -4 }, { at: .2 }, { at: .3, y: -4 }, { at: .4 }, { at: .47, y: -10 }, { at: .6, y: -38 }, { at: .7, y: -42 }, { at: .84, y: -36 }, { at: .94, y: -36, opacity: 1 }, { at: .97, y: -36, opacity: 0 }, { at: .98, opacity: 0 }, { at: 1 }]} /></Pic>; };
const Best = () => <Pic>{[[28, 16, 4], [60, 44, 12], [92, 28, 7]].map(([x, h, n], i) => { const at = .06 + i * .2, best = i === 1; return <View key={i}><Bit x={x} y={72 - h / 2} w={22} h={h} r={6} c={best ? 'cta' : 'surf'} line={best ? undefined : 'line'} go={[{ at: 0, y: h, opacity: 0 }, { at, y: h, opacity: 0 }, { at: at + .14, opacity: 1 }, { at: .94, opacity: 1 }, { at: 1, opacity: 0 }]} /><Bit x={x} y={72 - h - 11} w={24} h={18} r={0} go={[{ at: 0, opacity: 0, y: 8 }, { at: at + .1, opacity: 0, y: 8 }, { at: at + .16, opacity: 1 }, ...best ? [{ at: .7 }, { at: .76, scale: 1.4 }, { at: .84 }] : [], { at: .94, opacity: 1 }, { at: 1, opacity: 0 }]}><Txt tone={best ? 'acc' : 'mut'}>{String(n)}</Txt></Bit></View>; })}</Pic>;

/** The board, and the faces of the others at the height of their best. On a computer the space bar is a tap. */
const Score: Under = ({ hud, g, S, me }) => {
  const { t } = useT(words), left = (hud.left ?? course.secs) as number, run = (hud.run ?? 0) as number, best = (hud.best ?? 0) as number, tap = hud.tap as (() => void) | undefined;
  useEffect(() => { if (Platform.OS !== 'web' || !tap) return; const on = (e: KeyboardEvent) => { if (e.code !== 'Space' && e.code !== 'ArrowUp' || e.repeat || e.target !== document.body && e.target !== null && !(e.target as HTMLElement).matches('[data-testid="scene"], body')) return; e.preventDefault(); tap(); }; addEventListener('keydown', on); return () => removeEventListener('keydown', on); }, [tap]);
  const of = S.players.flatMap(p => p.id !== me && g.p[p.id]?.at?.[0] && !g.sit.includes(p.id) ? [{ id: p.id, face: p, best: g.p[p.id].at[0] as number }] : []);
  return <View style={{ zIndex: 2 }}><Tally secs={t('secs')} row={t('top')} label={t('score', { n: run, left, best })} left={left} total={run} best={best} add={hud.add} n={hud.n} /><Faces of={of} where={hud.where} /></View>;
};
export const bounce: Game = { id: 'bounce', group: 'sports', clock: true, words, art: Art, how: [Hops, Ring, Best], load: sport(course, m => m.Rings, { words, Over: Score, sounds: ['hop', 'star', 'break', 'pick', 'good'], best: (v, t) => t('best', { n: Math.floor(v / 100) }) }), keep: g => String(g.round), due: () => false };
