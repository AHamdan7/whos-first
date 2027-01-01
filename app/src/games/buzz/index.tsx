import { View } from 'react-native';
import { Cloth, G } from '../art';
import { useT } from '../../words';
import { space } from '../../ui';
import { Bit, Head, Pic, shows, Tap, Txt } from '../how';
import { Choice, Rounds } from '../Options';
import type { Game } from '../types';
import { Base, Bell, Dome, Knob } from './Bell';
import { Buzz } from './Screen';
import * as words from './words';

const Art = () => <Cloth><G transform="translate(52 12) scale(.66)"><Base /><Dome /><Knob /></G></Cloth>;
const Asks = () => <Pic><Head x={28} y={48} d={34} c="acc" /><Bit x={76} y={30} w={56} h={36} r={14} c="surf" go={shows(.12)}><Txt big>?</Txt></Bit><Bit x={50} y={46} w={10} h={10} r={5} c="surf" go={shows(.08, 0)} /><Bit x={98} y={66} w={16} h={16} r={8} c="mut" go={shows(.4)} /><Bit x={76} y={68} w={16} h={16} r={8} c="mut" go={shows(.34)} /></Pic>;
const Rings = () => <Pic>{[0, 1].map(i => <Bit key={i} x={60} y={42} w={80} h={80} r={40} line="ring" go={[{ at: 0, opacity: 0, scale: .5 }, { at: .42 + i * .08, opacity: 0, scale: .5 }, { at: .46 + i * .08, opacity: .9, scale: .62 }, { at: .72 + i * .08, opacity: 0, scale: 1.2 }, { at: 1, opacity: 0 }]} />)}<Bit x={60} y={42} w={76} h={66} go={[{ at: 0 }, { at: .4 }, { at: .43, y: 2, scale: .97 }, { at: .5 }, { at: 1 }]}><Bell w={76} /></Bit><Tap x={62} y={22} at={.41} /></Pic>;
const One = () => <Pic>{[['', 20, 'acc'], ['+.08', 46, 'mut'], ['+.31', 70, 'mut']].map(([n, y, c], i) => <View key={y} style={{ position: 'absolute', left: 0, top: 0 }}><Head x={26} y={(y as number) - 4} d={i ? 16 : 26} c={c as 'acc'} go={shows(.08 + i * .14)} />{i ? <Bit x={72} y={(y as number) - 4} w={56} h={18} go={shows(.1 + i * .14)}><Txt tone="mut">{n as string}</Txt></Bit> : <Bit x={74} y={16} w={56} h={26} r={13} c="cta" go={shows(.56, 0)}><Txt tone="ctai">1</Txt></Bit>}</View>)}</Pic>;

const Options: NonNullable<Game['Options']> = ({ cfg, set }) => { const { t } = useT(words); return <View style={{ gap: space.group }}><Rounds cfg={cfg} set={set} of={[5, 10, 15]} label={t('rounds')} /><Choice label={t('asks')} of={[{ k: 0, label: t('asks.one') }, { k: 1, label: t('asks.all') }]} at={cfg.turns ?? 0} onPick={turns => set({ ...cfg, turns })} /></View>; };
export const buzz: Game = { id: 'buzz', group: 'quick', words, art: Art, how: [Asks, Rings, One], cfg: { rounds: 5, turns: 0 }, Options, Screen: Buzz, keep: g => String(g.round), due: () => false };
