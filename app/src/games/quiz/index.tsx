import { View } from 'react-native';
import { PACKS } from '../../rules/content/packs.js';
import { Chip, Chips, Say, space } from '../../ui';
import { useT } from '../../words';
import { Cloth, Ellipse, G, M, Path, Shade } from '../art';
import { Pick } from '../family';
import { Bit, fades, Pic, shows, Tap, Txt } from '../how';
import { Rounds } from '../Options';
import type { Cfg, Game } from '../types';
import { Quiz } from './Screen';
import * as words from './words';

// A brass desk bell, the kind you slap when you know the answer.
const Art = () => <Cloth><Shade x={150} y={158} w={210} h={44} /><Ellipse cx={150} cy={152} rx={96} ry={22} fill={M.woodLo} /><Ellipse cx={150} cy={145} rx={96} ry={22} fill={M.wood} /><Ellipse cx={150} cy={143} rx={84} ry={17} fill={M.woodHi} opacity={.55} />
  <Path d="M78 140C78 92 108 62 150 62S222 92 222 140C206 151 94 151 78 140Z" fill={M.brass} /><Path d="M78 140C78 92 108 62 150 62 118 70 100 98 100 146 90 144 82 142 78 140Z" fill={M.brassLo} opacity={.55} /><Path d="M176 78C194 88 204 108 206 130" fill="none" stroke={M.brassHi} strokeWidth={9} strokeLinecap="round" opacity={.9} /><Path d="M78 140C94 151 206 151 222 140V146C206 158 94 158 78 146Z" fill={M.brassLo} />
  <Ellipse cx={150} cy={61} rx={17} ry={6} fill={M.brassLo} /><Ellipse cx={150} cy={52} rx={12} ry={10} fill={M.brassHi} /><Ellipse cx={147} cy={49} rx={5} ry={3.500} fill={M.glass} opacity={.7} />
  <G opacity={.75}><Path d="M58 74 42 62M70 50 60 34M230 50 240 34M242 74 258 62" stroke={M.brassHi} strokeWidth={4.500} strokeLinecap="round" /></G></Cloth>;
const Change = () => <Pic>{[24, 44, 64].map((y, i) => <Bit key={y} x={60} y={y} w={88} h={15} r={8} c="surf"><Bit x={12} y={7.5} w={7} h={7} r={4} c="mut" /></Bit>)}<Bit x={60} y={64} w={88} h={15} r={8} c="cta" go={fades(.5)} /><Bit x={60} y={24} w={88} h={15} r={8} c="cta" go={shows(.5, 0)} /><Tap x={70} y={26} at={.46} /></Pic>;
const Twice = () => <Pic><Bit x={38} y={42} w={44} h={34} r={12} c="surf" /><Bit x={38} y={42} w={44} h={34} r={12} c="cta" go={shows(.3, 0)} /><Bit x={38} y={42} w={44} h={34}><Txt>×2</Txt></Bit><Bit x={38} y={42} w={44} h={34} go={shows(.3, 0)}><Txt tone="ctai">×2</Txt></Bit><Tap x={42} y={46} at={.26} /><Bit x={88} y={42} w={40} h={30} go={shows(.56)}><Txt big>20</Txt></Bit></Pic>;

function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t, L } = useT(words), all = Object.keys(PACKS) as (keyof typeof PACKS)[], on: string[] = cfg.packs ?? all;
  const flip = (k: string) => { const next = on.length === all.length ? [k] : on.includes(k) ? on.filter(x => x !== k) : [...on, k]; set({ ...cfg, packs: next.length ? all.filter(x => next.includes(x)) : all }); };
  return <View style={{ gap: space.mid }}><Rounds cfg={cfg} set={set} of={[5, 10, 15]} label={t('rounds')} /><View style={{ gap: space.small }}><Say bold>{t('packs')}</Say><Chips><Chip many on={on.length === all.length} onPress={() => set({ ...cfg, packs: all })}>{t('all')}</Chip>{all.map(k => <Chip many key={k} on={on.length < all.length && on.includes(k)} onPress={() => flip(k)}>{PACKS[k][L === 'ar' ? 1 : 0]}</Chip>)}</Chips></View></View>;
}
export const quiz: Game = { id: 'quiz', group: 'quiz', words, art: Art, how: [Pick, Change, Twice], cfg: { rounds: 10 }, Options, keep: g => String(g.round), Screen: Quiz };
