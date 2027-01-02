import { useState } from 'react';
import { View } from 'react-native';
import { SHELF, factsOf } from '../../games';
import { useSession } from '../../net';
import { groupOf, same } from '../../net/groups';
import { placeKey } from '../../rules/teams.js';
import { Btn, Card, Face, Faces, Link, Now, Round, Say, Screen, Sheet, space } from '../../ui';
import { useT } from '../../words';
import { GuideOffer } from '../guide/Guide';
import { Invite } from './Invite';
import * as play from '../play.words';
import * as rw from '../room.words';
import { RoomLine } from '../RoomLine';
import type { Open } from '../RoomSheets';
import { How, kept, One } from '../Shelf';
import { atWindows, outside } from './people';
import { Street } from './Street';
import * as words from './words';

/** The street before and between games: the windows light up as people come in, and whoever started it starts the game. */
export function Lobby({ open, shelf }: { open(at: Open): void; /** All the games, when there's more than one. */ shelf(): void }) {
  const s = useSession(), S = s.S!, { t } = useT(words), { t: r } = useT(rw), { t: p } = useT(play), game = SHELF[0], { t: g1 } = useT(game.words), many = SHELF.length > 1, boss = s.isMaster, [set, setSet] = useState(false), host = s.master?.name ?? '';
  const g = groupOf(s.key), card = S.grp, houses = (S.teams ?? []).map(x => x.c), name = !card || card.kind === 'tonight' ? t('n.tonight') : card.name, here = S.players.filter(x => x.on).length, alone = boss && S.players.length < 2;
  const lit = atWindows(g ?? { code: '', key: '', name: '', kind: 'tonight', badge: 224, houses, by: '', t: 0, people: [], at: 0 }, S.players, houses), mine = S.players.find(x => x.id === s.me), home = houses.find(h => placeKey(h) + '|1' === mine?.team), ask = houses.length > 0 && !home, lost = outside(lit, houses), few = here < factsOf(game.id).min;
  const sit = (h: string) => { const team = placeKey(h) + '|1'; s.room ? s.room.setTeam(s.me, team) : s.act({ team }, 'team'); };
  return (
    <Screen glow foot={boss ? alone ? undefined : many ? <Btn onPress={shelf}>{r('choose')}</Btn> : <><Btn off={few} why={few ? t('need2') : undefined} onPress={() => s.room.ask(game.id, kept(game))}>{t('play', { game: String(g1('name' as never)) })}</Btn><Link center icon="settings" onPress={() => setSet(true)}>{t('set')}</Link></> : many && !ask ? <Btn kind="quiet" icon="heart" onPress={shelf}>{p('wish')}</Btn> : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}>
        <Face p={{ name, av: card?.badge }} size={44} /><View style={{ flex: 1 }}><Say kind={[...name].length > 14 ? "h2" : "h1"} most={1.15} lines={3}>{name}</Say><Say tone="mut">{t('here', { n: here })}</Say></View>
        {s.code ? <Round icon="share" label={r('invite')} onPress={() => open('invite')} /> : null}<Round icon="more" label={r('menu')} onPress={() => open('menu')} />
      </View>
      <RoomLine />
      {ask ? <Now state="do">{t('now.house')}</Now> : boss ? <Now state="do">{t(alone ? 'now.ask' : 'now.ready')}</Now> : <View style={{ gap: space.gap }}><Say kind="hero">{r('in')}</Say><Now state="wait">{t('now.waits', { name: host })}</Now></View>}
      {alone && <Card><Invite code={s.code} link={s.link} small /></Card>}
      <Street name={name} houses={houses} of={lit} mine={home} pick={ask ? sit : undefined} />
      {!alone && !ask && SHELF.map(x => x.Lobby && <x.Lobby key={x.id} />)}
      {!boss && !ask && <GuideOffer open={() => open('guide')} />}
      {lost.length > 0 && !(lost.length === 1 && lost[0].id === s.me) && <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><Faces of={lost.filter(x => x.id !== s.me)} size={30} /><Say tone="mut" style={{ flex: 1 }}>{t('choosing')}</Say></View>}
      {!boss && !many && <Link center icon="eye" onPress={() => setSet(true)}>{t('how')}</Link>}
      {S.test && <Say kind="meta" tone="mut" center>{r('trying')}</Say>}
      {boss ? <One g={game} open={set} here={here} shut={() => setSet(false)} /> : <Sheet open={set} onClose={() => setSet(false)} title={String(g1('name' as never))}><How g={game} /></Sheet>}
    </Screen>
  );
}
