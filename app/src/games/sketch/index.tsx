import { View } from 'react-native';
import { Drawings } from '../../ui/draw/Drawings';
import { INK } from '../../ui/draw/look';
import { Say, space } from '../../ui';
import { useT } from '../../words';
import { Cloth, Ellipse, G, M, Path, Rect, Shade } from '../art';
import { Bit, Head, Pic, shows, Tap, Txt } from '../how';
import { Choice, Rounds } from '../Options';
import type { Cfg, Game } from '../types';
import { Sketch } from './Screen';
import * as words from './words';

// A sheet of paper with a fish on it, half coloured in, and the pencils beside it.
const Pencil = ({ x, y, turn, c }: { x: number; y: number; turn: number; c: string }) => <G transform={`translate(${x} ${y}) rotate(${turn})`}><Rect x={-5} y={-42} width={12} height={84} rx={3} fill={M.shade} opacity={.2} /><Rect x={-6} y={-44} width={12} height={74} rx={2} fill={c} /><Rect x={-6} y={-44} width={4} height={74} rx={2} fill={M.glass} opacity={.25} /><Path d="M-6 30H6L0 48Z" fill={M.edge} /><Path d="M-2.300 41H2.300L0 48Z" fill={c} /></G>;
const Art = () => <Cloth><G transform="rotate(-5 140 100)"><Rect x={58} y={30} width={168} height={144} rx={5} fill={M.shade} opacity={.22} /><Rect x={54} y={26} width={168} height={144} rx={5} fill={M.paper} />
  <Path d="M80 98C96 68 136 62 166 92L196 72C191 92 191 106 196 124L166 106C136 134 96 126 80 98Z" fill={INK[5]} opacity={.35} /><Path d="M80 98C96 68 136 62 166 92L196 72C191 92 191 106 196 124L166 106C136 134 96 126 80 98Z" fill="none" stroke={INK[6]} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" /><Path d="M124 78C134 90 134 106 124 120" fill="none" stroke={INK[6]} strokeWidth={4} strokeLinecap="round" /><Ellipse cx={101} cy={92} rx={4} ry={4} fill={M.ink} />
  <Path d="M70 148C88 140 104 156 122 148S156 140 174 148 196 154 206 148" fill="none" stroke={INK[5]} strokeWidth={4} strokeLinecap="round" /><Path d="M70 66a5 5 0 1 0 .1 0M62 48a7 7 0 1 0 .1 0" fill="none" stroke={INK[5]} strokeWidth={3} /></G>
  <Shade x={252} y={150} w={60} h={20} /><Pencil x={238} y={112} turn={16} c={INK[6]} /><Pencil x={256} y={116} turn={26} c={INK[1]} /><Pencil x={274} y={124} turn={37} c={INK[3]} /></Cloth>;
const Three = () => <Pic>{[22, 42, 62].map((y, i) => <Bit key={y} x={54} y={y} w={72} h={15} r={7} c="surf" go={shows(.05 + i * .08)}><Bit x={16} y={7.5} w={20} h={4} r={2} c="mut" /></Bit>)}<Bit x={54} y={62} w={72} h={15} r={7} c="cta" go={shows(.5, 0)} /><Tap x={58} y={64} at={.45} /><Bit x={104} y={60} w={26} h={20} go={shows(.56)}><Txt>+2</Txt></Bit></Pic>;
const Line = () => <Pic><Bit x={60} y={40} w={66} h={58} r={5} fill={M.paper} />{[[42, 50], [50, 40], [58, 34], [66, 38], [72, 47], [66, 54], [56, 54]].map(([x, y], i) => <Bit key={i} x={x} y={y} w={9} h={9} r={5} fill={INK[6]} go={shows(.14 + i * .08, 0)} />)}<Bit x={40} y={50} w={14} h={14} r={7} c="ink" go={[{ at: 0, opacity: 0 }, { at: .12, opacity: .8 }, { at: .3, x: 18, y: -16 }, { at: .5, x: 32, y: -3 }, { at: .66, x: 16, y: 4 }, { at: .72, opacity: 0 }, { at: 1, opacity: 0 }]} /></Pic>;
const First = () => <Pic><Bit x={60} y={32} w={60} h={40} r={5} fill={M.paper}><Bit x={30} y={20} w={26} h={14} r={7} fill={INK[6]} /></Bit>{[36, 60, 84].map((x, i) => <Head key={x} x={x} y={60} d={18} c={i === 0 ? 'acc' : 'mut'} go={shows(.2 + i * .18)} />)}<Bit x={36} y={72} w={30} h={14} go={shows(.3)}><Txt>10</Txt></Bit><Bit x={60} y={72} w={30} h={14} go={shows(.48)}><Txt>8</Txt></Bit></Pic>;

const SECS = [60, 80, 120] as const, clock = (s: number) => `\u2066${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}\u2069`;
function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words), mode = cfg.mode as 'solo' | 'teams' | 'loud';
  return (
    <>
      <View style={{ gap: space.small }}><Choice label={t('mode')} of={[{ k: 'solo', label: t('solo') }, { k: 'teams', label: t('teams') }, { k: 'loud', label: t('loud') }]} at={mode} onPick={mode => set({ ...cfg, mode })} /><Say tone="mut">{t(`${mode}.s` as 'solo.s')}</Say></View>
      <Rounds cfg={cfg} set={set} of={[4, 6, 8, 12]} label={t('rounds')} />
      <Choice label={t('secs')} of={SECS.map(k => ({ k, label: clock(k) }))} at={cfg.secs} onPick={secs => set({ ...cfg, secs })} />
    </>
  );
}
export const sketch: Game = { id: 'sketch', group: 'party', words, art: Art, how: [Three, Line, First], cfg: { mode: 'solo', rounds: 6, secs: 80 }, Options, Screen: Sketch, After: Drawings, due: (g, me) => g.step === 'choose' && g.art === me };
