import { useWindowDimensions, View } from 'react-native';
import { gameOf, SHELF } from '../games';
import { useSession } from '../net';
import { teamList } from '../rules/teams.js';
import { Btn, Card, Chip, Chips, Now, Round, Say, Screen, space } from '../ui';
import { useT } from '../words';
import { GuideOffer } from './guide/Guide';
import { Invite } from './LobbyInvite';
import * as play from './play.words';
import * as words from './room.words';
import { RoomLine } from './RoomLine';
import { RoomPeople } from './RoomPeople';
import type { Open } from './RoomSheets';

/** Before and between games. A player has three things to look at: that they're in, who's here, and one thing to do while waiting. The master has the code, who's here, and "Choose a game". */
export function Lobby({ open, shelf }: { open(at: Open): void; /** All the games. */ shelf(): void }) {
  const s = useSession(), S = s.S!, { t, L } = useT(words), { width } = useWindowDimensions(), boss = s.isMaster, host = s.master?.name ?? '', alone = boss && s.mode !== 'demo' && S.players.length < 2, mine = S.players.find(p => p.id === s.me), teams = teamList(S.teams ?? []) as { id: string; name: string }[];
  const wish = gameOf(S.wish[s.me]), { t: p } = useT(play), team = teams.length > 0 && !mine?.team, extras = SHELF.filter(g => g.Lobby);
  return (
    <Screen glow foot={boss ? <Btn onPress={shelf}>{t('choose')}</Btn> : team ? undefined : <Btn kind="quiet" icon="heart" onPress={shelf}>{wish ? p('wished', { name: String(wish.words[L].name) }) : p('wish')}</Btn>}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.small }}>
        {boss && s.code && !alone ? <View style={{ flexGrow: 1 }}><Say kind="meta" tone="mut">{t('code')}</Say><Say kind={width < 350 ? 'hero' : 'code'} num>{`\u2066${s.code.slice(0, 3)}\u00A0${s.code.slice(3)}\u2069`}</Say></View>
          : <Say kind="h1" style={{ flex: 1 }}>{boss ? t('yours') : t('theirs', { name: host })}</Say>}
        <View style={{ flexDirection: 'row', gap: space.small }}>{s.code ? <Round icon="share" label={t('invite')} onPress={() => open('invite')} /> : null}<Round icon="more" label={t('menu')} onPress={() => open('menu')} /></View>
      </View>
      <RoomLine />
      {boss ? <Now state="do">{t(alone ? 'now.alone' : 'now.you')}</Now> : (
        <View style={{ gap: space.gap }}><View style={{ gap: 2 }}><Say kind="hero">{t('in')}</Say><Say kind="h3" tone="mut">{t('in.sub', { name: host })}</Say></View><Now state="wait">{t('now.pick', { name: host })}</Now></View>)}
      {alone && <Card><Invite code={s.code} link={s.link} small /></Card>}
      {!boss && !team && <GuideOffer open={() => open('guide')} />}
      <RoomPeople of={S.players} host={S.host} me={s.me} teams={S.teams} onPress={boss ? p => open({ who: p.id }) : undefined} />
      {team ? <Card><Say kind="h3">{t('team.q')}</Say><Chips>{teams.map(x => <Chip key={x.id} onPress={() => s.room ? s.room.setTeam(s.me, x.id) : s.act({ team: x.id }, 'team')}>{x.name}</Chip>)}</Chips></Card> : null}
      {!alone && !team && extras.map(g => g.Lobby && <g.Lobby key={g.id} />)}
      {S.test && <Say kind="meta" tone="mut" center>{t('trying')}</Say>}
    </Screen>
  );
}
