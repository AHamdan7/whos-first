import { View } from 'react-native';
import { one } from '../games/say';
import type { Game } from '../games/types';
import { useSession } from '../net';
import { seatOf } from '../rules/seats.js';
import { Btn, Card, Chip, Chips, Face, feel, Icon, Link, Now, Say, Screen, space, TopBar, useTheme, Sign, signOf, shortName, nameWide } from '../ui';
import { useT } from '../words';
import * as words from './play.words';
import { RoomLine } from './RoomLine';

/** Who's with whom, before a game in sides. The master can mix them again, and one of each side can take the special job. */
export function Sides({ game, menu, extra }: { game: Game; menu(): void; extra?: React.ReactNode }) {
  const s = useSession(), S = s.S!, g = S.g!, { t, L } = useT(words), { t: n } = useT(game.words), { color: c } = useTheme(), seats = g.seats ?? [], mine = seatOf(seats, s.me), got = g.got.includes(s.me), ready = () => { feel('good'); s.act({ ok: 1 }); }, left = S.players.filter(p => p.on && !g.sit.includes(p.id) && !g.got.includes(p.id));
  return (
    <Screen glow foot={<>{mine >= 0 && !got && <Btn big onPress={ready}>{t('ready')}</Btn>}{s.isMaster && <Link center icon="again" onPress={() => s.act({ mix: 1 })}>{t('mix')}</Link>}</>}>
      <View style={{ gap: space.gap }}><TopBar game={n('name')} clock={g.timed ? { end: g.end, dur: g.dur, paused: g.paused, left: g.left } : null} now={s.now} onMenu={menu} extra={extra} /><RoomLine />
        {mine < 0 ? <Now state="watch">{t('now.sides')}</Now> : got ? <Now state="wait" who={left}>{t('now.waitN', { n: left.length })}</Now> : <Now state="do">{t('now.side', { name: one(seats[mine].n, L) })}</Now>}</View>
      <View style={{ gap: space.gap }}>{seats.map((x, i) => ({ x, i })).sort((a, b) => +(b.i === mine) - +(a.i === mine)).map(({ x, i }) => (
        <Card key={i} style={{ borderColor: i === mine ? c.ring : c.line, borderWidth: i === mine ? 2 : 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Sign n={signOf(i)} size={24} /><Say kind="h2" style={{ flex: 1 }}>{one(x.n, L)}</Say></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.gap }}>{x.who.map(id => S.players.find(p => p.id === id)).filter(p => !!p).map(p => ({ p, name: shortName(p.name, S.players) })).map(({ p, name }) => <View key={p.id} style={{ width: nameWide(name, 58), alignItems: 'center', gap: 4 }}><Face p={p} size={46} ring={p.id === s.me ? 'ring' : undefined} away={!p.on} badge={game.role && x[game.role] === p.id ? 'crown' : undefined} /><Say kind="meta" center lines={1} most={1.1}>{name}</Say></View>)}</View>
          {game.role && (game.role !== 'cap' || g.cap) && x.who.length > 1 && (i === mine && x[game.role] !== s.me ? <Chips><Chip icon="crown" onPress={() => s.act({ role: game.role })}>{n('role')}</Chip></Chips> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="crown" size={16} tone="mut" /><Say tone="mut" style={{ flex: 1 }}>{n('role.is', { name: S.players.find(p => p.id === x[game.role!])?.name ?? '' })}</Say></View>)}
        </Card>))}</View>
    </Screen>
  );
}
