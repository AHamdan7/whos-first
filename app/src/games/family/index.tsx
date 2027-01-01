import { View } from 'react-native';
import { Say, space, Stepper } from '../../ui';
import { useT } from '../../words';
import { Circle, Cloth, G, M, Path, Rect, Shade } from '../art';
import { Bit, Pic, Pict, shows, Tap, Txt } from '../how';
import { Quiz } from '../quiz/Screen';
import type { Cfg, Game } from '../types';
import { Bring, Mine } from './Bring';
import * as words from './words';

// A notebook someone wrote in by hand, and the pen.
const Art = () => <Cloth><Shade x={146} y={162} w={170} h={30} /><G transform="translate(146 100) rotate(-7)"><Rect x={-62} y={-66} width={128} height={136} rx={9} fill={M.red} /><Rect x={-56} y={-64} width={120} height={130} rx={6} fill={M.edge} /><Rect x={-56} y={-66} width={118} height={130} rx={6} fill={M.paper} />
  {[-44, -20, 4, 28, 50].map(y => <Circle key={y} cx={-50} cy={y - 4} r={2.6} fill={M.shade} opacity={.35} />)}<Path d="M-34-42H32M-34-34H8" stroke={M.ink} strokeWidth={4.5} strokeLinecap="round" opacity={.82} />
  {[-10, 12, 34].map((y, i) => <G key={y}><Circle cx={-28} cy={y} r={6.5} fill={i === 1 ? M.teal : 'none'} stroke={i === 1 ? M.teal : M.brassLo} strokeWidth={2} /><Path d={`M-12 ${y}H${[30, 18, 36][i]}`} stroke={M.ink} strokeWidth={3.6} strokeLinecap="round" opacity={i === 1 ? .82 : .42} /></G>)}<Path d="M-31 12-29 15-24.500 9" fill="none" stroke={M.ivory} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></G>
  <Shade x={222} y={138} w={90} h={12} o={.2} /><G transform="translate(214 112) rotate(38)"><Rect x={-5} y={-56} width={11} height={86} rx={4} fill={M.night} /><Rect x={-5} y={-24} width={11} height={7} fill={M.brass} /><Rect x={3} y={-52} width={3} height={26} rx={1.5} fill={M.brassHi} /><Path d="M-5 30H6L1.500 46H-.5Z" fill={M.brass} /></G></Cloth>;

export const Read = () => <Pic><Bit x={60} y={40} w={88} h={50} r={12} c="surf" /><Bit x={54} y={28} w={60} h={6} r={3} c="ink" go={shows(.06, 0)} /><Bit x={60} y={40} w={72} h={6} r={3} c="ink" go={shows(.2, 0)} /><Bit x={44} y={52} w={40} h={6} r={3} c="ink" go={shows(.34, 0)} /></Pic>;
export const Pick = () => <Pic><Bit x={60} y={16} w={60} h={6} r={3} c="ink" />{[34, 52, 70].map((y, i) => <Bit key={y} x={60} y={y} w={88} h={14} r={7} c="surf" go={shows(.06 + i * .07)}><Bit x={12} y={7} w={7} h={7} r={4} c="mut" /></Bit>)}<Bit x={60} y={52} w={88} h={14} r={7} c="cta" go={shows(.54, 0)} /><Tap x={66} y={54} at={.48} /></Pic>;
const Run = () => <Pic>{[28, 60, 92].map((x, i) => <Bit key={x} x={x} y={50} w={24} h={24} r={12} c="cta" go={shows(.08 + i * .2, 0)}><Pict name="tick" tone="ctai" size={14} /></Bit>)}{['10', '12', '14'].map((n, i) => <Bit key={n} x={28 + i * 32} y={22} w={34} h={20} go={shows(.14 + i * .2)}><Txt>{n}</Txt></Bit>)}</Pic>;

/** How long to read, to answer, and to look at the answer. The same three for the quiz and the votes. */
export function Times({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words), row = (k: 'read' | 'secs' | 'gap', min: number, max: number, by: number) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><Say bold style={{ flex: 1 }}>{t(k)}</Say><Stepper n={cfg[k]} min={min} max={max} by={by} show={k === 'gap' && !cfg.gap ? t('tap') : t('s', { n: cfg[k] })} onChange={n => set({ ...cfg, [k]: n })} less={`${t(k)}: ${t('less')}`} plus={`${t(k)}: ${t('plus')}`} /></View>;
  return <View style={{ gap: space.small }}>{row('read', 0, 60, 2)}{row('secs', 5, 120, 5)}{row('gap', 0, 60, 5)}</View>;
}
export const TIMES: Cfg = { read: 12, secs: 30, gap: 0 };
export const family: Game = { id: 'family', group: 'quiz', words, art: Art, how: [Read, Pick, Run], cfg: TIMES, Options: Times, Extra: ({ close }) => <Bring fun={false} close={close} />, Lobby: () => <Mine fun={false} />, not: S => S.quiz ? null : 'none', keep: g => String(g.round), Screen: Quiz };
