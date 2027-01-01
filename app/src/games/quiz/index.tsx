import { View } from 'react-native';
import { PACKS } from '../../rules/content/packs.js';
import { Chip, Chips, Say, space } from '../../ui';
import { useT } from '../../words';
import { Circle, Cloth, G, M, Path, Rect, Shade, SIGN_PATHS } from '../art';
import { Pick } from '../family';
import { Bit, fades, Pic, shows, Tap, Txt } from '../how';
import { Rounds } from '../Options';
import type { Cfg, Game } from '../types';
import { Quiz } from './Screen';
import * as words from './words';

// A brass desk bell, the kind you slap when you know the answer.
const Art = () => <Cloth><Shade x={150} y={166} w={232} h={34} />
  <G transform="rotate(-5 150 76)"><Rect x={79} y={21} width={148} height={102} rx={12} fill={M.shade} opacity={.28} /><Rect x={76} y={17} width={148} height={102} rx={12} fill={M.edge} /><Rect x={76} y={14} width={148} height={102} rx={12} fill={M.ivory} /><Path d="M137 46C137 37 143 31 151 31S166 37 166 46C166 57 151 57 151 69" fill="none" stroke={M.ink} strokeWidth={8} strokeLinecap="round" /><Circle cx={151} cy={84} r={5} fill={M.ink} /></G>
  {[M.red, M.gold, M.teal, M.blue].map((f, i) => <G key={f} transform={`translate(${66 + i * 56} ${140 + (i % 2) * 5}) rotate(${[-5, 3, -2, 5][i]})`}><Rect x={-23} y={-20} width={50} height={50} rx={12} fill={M.shade} opacity={.3} /><Rect x={-25} y={-25} width={50} height={50} rx={12} fill={M.ivory} /><Rect x={-21.5} y={-21.5} width={43} height={43} rx={9} fill={f} /><Path d={SIGN_PATHS[i]} fill={i === 1 ? M.ink : M.ivory} transform="translate(-14.4 -14.4) scale(1.2)" /></G>)}</Cloth>;
const Change = () => <Pic>{[24, 44, 64].map((y, i) => <Bit key={y} x={60} y={y} w={88} h={15} r={8} c="surf"><Bit x={12} y={7.5} w={7} h={7} r={4} c="mut" /></Bit>)}<Bit x={60} y={64} w={88} h={15} r={8} c="cta" go={fades(.5)} /><Bit x={60} y={24} w={88} h={15} r={8} c="cta" go={shows(.5, 0)} /><Tap x={70} y={26} at={.46} /></Pic>;
const Twice = () => <Pic><Bit x={38} y={42} w={44} h={34} r={12} c="surf" /><Bit x={38} y={42} w={44} h={34} r={12} c="cta" go={shows(.3, 0)} /><Bit x={38} y={42} w={44} h={34}><Txt>×2</Txt></Bit><Bit x={38} y={42} w={44} h={34} go={shows(.3, 0)}><Txt tone="ctai">×2</Txt></Bit><Tap x={42} y={46} at={.26} /><Bit x={88} y={42} w={40} h={30} go={shows(.56)}><Txt big>20</Txt></Bit></Pic>;

function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t, L } = useT(words), all = Object.keys(PACKS) as (keyof typeof PACKS)[], on: string[] = cfg.packs ?? all;
  const flip = (k: string) => { const next = on.length === all.length ? [k] : on.includes(k) ? on.filter(x => x !== k) : [...on, k]; set({ ...cfg, packs: next.length ? all.filter(x => next.includes(x)) : all }); };
  return <View style={{ gap: space.mid }}><Rounds cfg={cfg} set={set} of={[5, 10, 15]} label={t('rounds')} /><View style={{ gap: space.small }}><Say bold>{t('packs')}</Say><Chips><Chip many on={on.length === all.length} onPress={() => set({ ...cfg, packs: all })}>{t('all')}</Chip>{all.map(k => <Chip many key={k} on={on.length < all.length && on.includes(k)} onPress={() => flip(k)}>{PACKS[k][L === 'ar' ? 1 : 0]}</Chip>)}</Chips></View></View>;
}
export const quiz: Game = { id: 'quiz', group: 'quiz', words, art: Art, how: [Pick, Change, Twice], cfg: { rounds: 10 }, Options, keep: g => String(g.round), Screen: Quiz };
