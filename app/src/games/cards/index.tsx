import { View } from 'react-native';
import { CardBack, CardFront, space } from '../../ui';
import { useT } from '../../words';
import { Cloth, Lay, Shade } from '../art';
import { Bit, Pic, shows, Tap, Txt } from '../how';
import { Choice } from '../Options';
import type { Cfg, Game } from '../types';
import { see } from './see';
import { Cards } from './Tables';
import * as words from './words';

const Art = () => <Cloth><Shade x={150} y={150} w={220} h={60} /><Lay x={66} y={74} turn={-24} s={.72} back /><Lay x={92} y={64} turn={-12} s={.72} back /><Lay x={232} y={70} turn={20} s={.72} back /><Lay x={82} y={142} turn={-20} sign={0} /><Lay x={126} y={126} turn={-7} sign={1} /><Lay x={174} y={126} turn={7} sign={2} /><Lay x={218} y={142} turn={20} sign={3} /></Cloth>;
const Mini = ({ s, v, w = 30 }: { s: 0 | 1 | 2 | 3 | 4; v: string; w?: number }) => <CardFront sign={s} v={v} width={w} />;
const Match = () => <Pic><Bit x={60} y={26} w={30} h={44} r={3}><Mini s={2} v="5" /></Bit>{([[0, '5', 26], [2, '9', 60], [3, '1', 94]] as const).map(([s, v, x]) => <Bit key={x} x={x} y={66} w={26} h={38} r={3} go={s === 2 ? [{ at: 0 }, { at: .3 }, { at: .38, y: -5 }, { at: .5, y: -40, scale: 1.15 }, { at: .94, y: -40, scale: 1.15 }, { at: 1, y: -40, opacity: 0 }] : undefined}><Mini s={s} v={v} w={26} /></Bit>)}<Tap x={62} y={68} at={.3} /></Pic>;
const Turn = () => <Pic><Bit x={38} y={40} w={36} h={53} r={4} go={[{ at: 0, x: -30, opacity: 0 }, { at: .16, x: 0 }, { at: .95 }, { at: 1, opacity: 0 }]}><Mini s={3} v="+2" w={36} /></Bit>{[0, 1].map(i => <Bit key={i} x={88 + i * 9} y={42} w={24} h={35} r={3} go={shows(.34 + i * .1, -22)}><CardBack width={24} /></Bit>)}<Bit x={94} y={14} w={34} h={22} r={11} c="cta" go={shows(.56, 0)}><Txt tone="ctai">{'\u2066+2\u2069'}</Txt></Bit></Pic>;
const Shout = () => { const { t } = useT(words); return <Pic><Bit x={46} y={34} w={30} h={44} r={3} go={[{ at: 0 }, { at: .5 }, { at: .62, y: -36, opacity: 0 }, { at: 1, y: -36, opacity: 0 }]}><Mini s={0} v="3" /></Bit><Bit x={74} y={34} w={30} h={44} r={3}><Mini s={2} v="8" /></Bit><Bit x={60} y={68} w={112} h={22} r={11} c="cta" go={[{ at: 0 }, { at: .26 }, { at: .32, scale: .94 }, { at: .4, scale: 1.06 }, { at: .48 }, { at: 1 }]}><Txt tone="ctai">{t('say')}</Txt></Bit><Tap x={62} y={70} at={.26} /></Pic>; };

function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words), to = (k: string) => (v: unknown) => set({ ...cfg, [k]: v }), teams = cfg.mode === 'teams';
  return (
    <View style={{ gap: space.group }}>
      <Choice label={t('rounds')} of={[...[1, 2, 3].map(n => ({ k: n as number | string, label: String(n) })), { k: 'goal', label: t('goal') }]} at={cfg.rounds} onPick={to('rounds')} />
      <Choice label={t('sides')} of={[{ k: 'solo', label: t('solo') }, { k: 'teams', label: t('teams') }]} at={cfg.mode} onPick={to('mode')} />
      {teams ? <Choice label={t('who')} of={[{ k: 'any', label: t('any') }, { k: 'cap', label: t('cap') }]} at={cfg.who} onPick={to('who')} /> : <Choice label={t('bots')} of={[0, 1, 2, 3].map(n => ({ k: n, label: String(n) }))} at={cfg.bots ?? 0} onPick={to('bots')} />}
      <Choice label={t('pile')} of={[{ k: 0, label: t('no') }, { k: 1, label: t('yes') }]} at={cfg.pile} onPick={to('pile')} />
    </View>
  );
}
export const cards: Game = { id: 'cards', group: 'table', words, art: Art, how: [Match, Turn, Shout], cfg: { rounds: 1, mode: 'solo', who: 'any', pile: 0 }, Options, Screen: Cards, table: true, see, due: (g, me) => g.step === 'turn' && !!g.seats?.[g.turn]?.who.includes(me), keep: g => g.two && !g.tab ? 'p' + g.step : 'table', role: 'cap' };
