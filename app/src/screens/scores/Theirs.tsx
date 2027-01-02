import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { gameName } from '../../games/names';
import type { Group } from '../../net/groups';
import { faceIn, type Tally } from '../../net/tally';
import { Card, Empty, Face, grouped, places, Row, Say, Seg, space } from '../../ui';
import { useT } from '../../words';
import * as old from '../profile.words';
import { Podium, type Top } from '../Podium';
import { bestAt, lines, MIN, placed, records, sift, type Line, type What, type When } from '../standings';
import { Race } from './Charts';
import { dayOf, Past } from './parts';
import { evenings, race, type Evening } from './sums';
import * as words from './words';

/** One group's scores, or the family's: who's ahead, the race, who's best at what, every evening, and everyone by name. Nobody is ever shown as last. */
export function Theirs({ of, g, when, open, about }: { of: Tally; g: Group | null; when: When; open(e: Evening): void; /** Somebody's own numbers. */ about(l: Line): void }) {
  const { t, L } = useT(words), { t: o } = useT(old), [what, setWhat] = useState<What>('people'), face = (n: string, av?: number) => faceIn(g, n, av), day = dayOf(L);
  const base = useMemo(() => { const games = sift(of.games, 'people', when), homes = sift(of.games, 'places', when), teams = sift(of.games, 'teams', when); return { games, homes, teams, nights: evenings(games, of.me), kinds: ['people', ...(lines(homes).length > 1 ? ['places'] : []), ...(lines(teams).some(l => /\d/.test(l.n)) ? ['teams'] : [])] as What[] }; }, [of, when]);
  const at = base.kinds.includes(what) ? what : 'people', ppl = at === 'people', set = ppl ? base.games : at === 'places' ? base.homes : base.teams;
  const x = useMemo(() => { const avg = when === 'all' && placed(set, 'all').length > 1, all = lines(set), { top, me } = places(placed(set, avg ? 'all' : 'month').map(l => ({ ...l, pts: l.value })) as Top[], ppl ? of.me : undefined); return { avg, all, top, me, run: ppl ? race(base.nights, of.me) : [], best: ppl ? records(set) : [] }; }, [set, when]);
  if (!of.games.length) return <Empty icon="trophy" title={t(g ? 'none.g' : 'none')}>{t('none.gb')}</Empty>;
  if (!base.games.length) return <Empty icon="trophy" title={o('none.m')}>{o('none.mb')}</Empty>;
  const own = ppl ? x.all.find(l => l.k === of.me) : undefined, less = x.avg && own && own.played < MIN ? MIN - own.played : 0, unit = x.avg ? o('u.avg') : t('pts'), pic = (l: { n: string; av: number }) => ppl ? face(l.n, l.av) : { name: l.n };
  return (
    <>
      {base.kinds.length > 1 && <Seg<What> label={t('whose')} of={base.kinds.map(k => ({ k, label: k === 'places' && g ? t('houses') : o(k) }))} at={at} onPick={setWhat} />}
      <View style={{ gap: space.gap }}><Podium top={x.top} unit={unit} face={pic} />{x.avg && <Say kind="meta" tone="mut" center>{o('need.r', { n: MIN })}</Say>}</View>
      {own && (x.me || less > 0) && <Card rows><Row start={<Face p={face(own.n, own.av)} size={44} ring="ring" />} title={o('you.r')} sub={less ? o('need', { n: less }) : undefined} end={x.me ? <Say kind="h2" num>{grouped(Math.round(x.me.pts))}</Say> : undefined} /></Card>}
      {x.run.length > 1 && base.nights.length > 2 && <View style={{ gap: space.gap }}><Say kind="h2">{t('race.t')}</Say><Race of={x.run} when={base.nights.map(e => e.t)} day={day} face={face} /></View>}
      {x.best.length > 0 && <View style={{ gap: space.gap }}><Say kind="h2">{o('rec')}</Say><Card rows>{x.best.map(b => <Row key={b.id} title={gameName(b.id, L)} sub={o('rec.w', { name: b.l.n, n: b.wins })} end={<Face p={face(b.l.n, b.l.av)} size={40} />} />)}</Card></View>}
      <Past of={base.nights} face={face} open={open} />
      {ppl && <View style={{ gap: space.gap }}><Say kind="h2">{o('az')}</Say><Card rows>{[...x.all].sort((a, b) => a.n.localeCompare(b.n, L)).map(l => { const b = bestAt(l); return <Row key={l.k} start={<Face p={face(l.n, l.av)} size={40} />} title={l.n} sub={b ? o('az.best', { game: gameName(b.id, L) }) : o('az.played', { n: l.played })} more onPress={() => about(l)} />; })}</Card></View>}
    </>
  );
}
