import { useMemo } from 'react';
import { View } from 'react-native';
import { gameName } from '../../games/names';
import { groups, idOf } from '../../net/groups';
import { useMe } from '../../net/me';
import { faceIn, tally, type Tally } from '../../net/tally';
import { Card, Empty, Face, grouped, places, Row, Say, space, useTheme } from '../../ui';
import { useT } from '../../words';
import { Podium, type Top } from '../Podium';
import { lines, placed, sift, type When } from '../standings';
import { Bars, Nights } from './Charts';
import { dayOf, Past } from './parts';
import { evenings, skills, type Evening } from './sums';
import * as words from './words';

/** Everything I've played, with everyone: my numbers, evening by evening, each of my groups, and what I'm best at. */
export function Everything({ of, when, v, go, open }: { of: Tally; when: When; /** Changes when the scores do. */ v: string; go(scope: string): void; open(e: Evening): void }) {
  const { t, L } = useT(words), { color: c } = useTheme(), my = useMe(), day = dayOf(L), face = (n: string, av?: number) => faceIn(null, n, av);
  const x = useMemo(() => {
    const games = sift(of.games, 'people', when), nights = evenings(games, of.me), all = lines(games), own = all.find(l => l.k === of.me), best = skills(games, of.me).slice(0, 5);
    const mine = groups().filter(g => g.kind !== 'tonight').map(g => { const a = tally(idOf(g)), now = sift(a.games, 'people', when), at = places(placed(now, 'month').map(l => ({ ...l, pts: l.value })), a.me).top.find(l => l.k === a.me); return { g, n: new Set(now.map(y => y.night)).size, place: at?.pts ? at.place : undefined, pts: lines(now).find(l => l.k === a.me)?.pts ?? 0 }; });
    return { nights, own, best, mine, with: places(placed(games, 'month').map(l => ({ ...l, pts: l.value })) as Top[], of.me) };
  }, [of, when, v]);
  const { nights, own, best, mine } = x, top = x.with.top.filter(l => l.pts > 0);
  if (!own) return <Empty icon="trophy" title={t('none')}>{t('none.b')}</Empty>;
  return (
    <>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.mid }}><Face p={my} size={64} ring="ring" /><View accessible accessibilityLabel={t('n.pts', { n: own.pts })} style={{ flex: 1 }}><Say kind="hero" num>{grouped(own.pts)}</Say><Say tone="mut">{t('pts')}</Say></View></View>
        <View style={{ flexDirection: 'row', gap: space.small }}>{([['nights', nights.length], ['games', own.played], ['wins', own.wins]] as const).map(([k, n]) => <View key={k} accessible accessibilityLabel={`${t(k)}, ${n}`} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center', borderRadius: 12, backgroundColor: c.surf2 }}><Say kind="h2" num>{grouped(n)}</Say><Say kind="meta" tone="mut" center most={1.2}>{t(k)}</Say></View>)}</View>
      </Card>
      {nights.length > 1 && <View style={{ gap: space.gap }}><Say kind="h2">{t('col.t')}</Say><Nights of={nights} day={day} /></View>}
      {mine.length > 0 && <View style={{ gap: space.gap }}><Say kind="h2">{t('mine')}</Say>
        <Card rows>{mine.map(({ g, n, place, pts }) => <Row key={g.key} start={<Face p={{ name: g.name, av: g.badge }} size={44} />} title={g.name} sub={n ? [place && t('top', { n: place }), t('n.nights', { n })].filter(Boolean).join(' · ') : t('none')} end={n ? <Say kind="h3" num>{grouped(pts)}</Say> : undefined} more onPress={() => go(idOf(g))} />)}</Card></View>}
      {best.length > 1 && <View style={{ gap: space.gap }}><Say kind="h2">{t('best')}</Say><Bars of={best} name={id => gameName(id, L)} /></View>}
      {top.length > 1 && <View style={{ gap: space.gap }}><Say kind="h2">{t('with')}</Say><Podium top={top} unit={t('pts')} face={l => face(l.n, l.av)} /></View>}
      <Past of={nights} face={face} from={e => of.at.get(e.id)?.name} open={open} />
    </>
  );
}
