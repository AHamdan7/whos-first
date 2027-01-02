import { useState } from 'react';
import { View } from 'react-native';
import { lookOf } from '../net/family';
import { change, current, forget, idOf, linkOf, useGroups, type Group } from '../net/groups';
import { useHistory } from '../net/history';
import { useMe } from '../net/me';
import { Btn, Card, Empty, Face, grouped, Icon, places, Row, Say, Screen, Seg, Sheet, space, toast } from '../ui';
import { useT } from '../words';
import { Invite } from './LobbyInvite.friends';
import { Podium, type Top } from './Podium';
import { lines, placed, same, sift } from './standings';
import { Edit } from './street/Edit';
import { atWindows } from './street/people';
import { Street } from './street/Street';
import * as words from './street/words';
import { useScreen } from './useScreen';

type Tab = 'scores' | 'group';
/** A group's own page: who's ahead and every evening so far, and the group itself. Only the phones in it have any of this. */
export default function Rankings() {
  useGroups(); const { t } = useT(words), nav = useScreen(), g = current(), [tab, set] = useState<Tab>(nav.ask?.how === 'group' ? 'group' : 'scores');
  if (!g) return <Screen glow onBack={nav.back}><Empty icon="people" title={t('s.none')} /></Screen>;
  const name = g.kind === 'tonight' ? t('n.tonight') : g.name;
  return (
    <Screen glow title={name} onBack={nav.back}>
      <Seg<Tab> label={name} of={[{ k: 'scores', label: t('s.ahead') }, { k: 'group', label: t('s.group') }]} at={tab} onPick={set} />
      {tab === 'scores' ? <Scores g={g} /> : <About g={g} name={name} gone={nav.home} />}
    </Screen>
  );
}

function Scores({ g }: { g: Group }) {
  const { t, L } = useT(words), my = useMe(), games = useHistory(idOf(g)), [what, setWhat] = useState<'people' | 'places'>('people'), homes = sift(games, 'places', 'all'), both = lines(homes).length > 1, at = both ? what : 'people', set = at === 'people' ? sift(games, 'people', 'all') : homes;
  if (!games.length) return <Empty icon="trophy" title={t('s.none')}>{t('s.noneb')}</Empty>;
  const ppl = at === 'people', me = same(my.name), { top, me: mine } = places(placed(set, 'month').map(l => ({ ...l, pts: l.value })) as Top[], ppl ? me : undefined), own = ppl ? lines(set).find(l => l.k === me) : undefined;
  const face = (l: { n: string; av: number }) => ppl ? lookOf(l.n, l.av) : { name: l.n }, day = (d: number) => new Date(d).toLocaleDateString(L === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const nights = [...new Set(games.map(x => x.night))].reverse().map(id => { const of = games.filter(x => x.night === id), all = lines(of).filter(l => l.pts > 0).sort((a, b) => b.pts - a.pts), won = all.filter(l => l.pts === all[0].pts); return { id, t: of[0].t, n: of.length, won }; });
  return (
    <>
      {both && <Seg label={t('s.ahead')} of={[{ k: 'people', label: t('s.people') }, { k: 'places', label: t('s.houses') }]} at={at} onPick={setWhat} />}
      {top.length > 0 && <View style={{ gap: space.gap }}><Podium top={top} unit={t('s.pts')} face={face} />{!ppl && <Say kind="meta" tone="mut" center>{t('s.avg')}</Say>}</View>}
      {mine && own && <Card rows><Row start={<Face p={face(own)} size={44} ring="ring" />} title={t('you')} end={<Say kind="h2" num>{grouped(Math.round(mine.pts))}</Say>} /></Card>}
      <View style={{ gap: space.gap }}><Say kind="h2">{t('s.nights')}</Say>
        <Card rows>{nights.slice(0, 30).map(x => <Row key={x.id} start={x.won[0] ? <Face p={lookOf(x.won[0].n, x.won[0].av)} size={40} badge="crown" /> : <Icon name="moon" tone="acc" />} title={day(x.t)} sub={`${!x.won.length ? t('s.fun') : x.won.length > 1 ? t('s.tie', { names: x.won.map(l => l.n).join(L === 'ar' ? '، ' : ', ') }) : t('s.won', { name: x.won[0].n })} · ${t('s.games', { n: x.n })}`} />)}</Card></View>
      <Say kind="meta" tone="mut" center>{t('s.only')}</Say>
    </>
  );
}

function About({ g, name, gone }: { g: Group; name: string; gone(): void }) {
  const { t } = useT(words), my = useMe(), [at, open] = useState<'link' | 'edit' | 'off' | null>(null), [last, setLast] = useState(at), now = at ?? last, go = (x: typeof at) => { setLast(x); open(x); }, shut = () => open(null);
  return (
    <>
      <Street name={name} houses={g.houses} of={atWindows(g, [], g.houses, my).map(p => ({ ...p, on: true }))} mine={g.mine} />
      <Card rows>
        <Row start={<Icon name="share" />} title={t('e.link')} sub={t('inv.t')} more onPress={() => go('link')} />
        <Row start={<Icon name="edit" />} title={t('e.change')} more onPress={() => go('edit')} />
        <Row start={<Icon name="trash" />} title={t('e.off')} more onPress={() => go('off')} />
      </Card>
      <Sheet open={!!at} onClose={shut} title={now === 'link' ? t('e.link') : now === 'edit' ? t('e.t') : t('e.offt', { name })}>
        {now === 'link' ? <Invite code={g.code} link={linkOf(g)} g={g} /> : now === 'edit' ? <Edit g={g} save={part => { change(g.key, part); toast(t('e.saved'), 'tick'); shut(); }} />
          : <><Say tone="mut">{t('e.offb')}</Say><Btn onPress={shut}>{t('e.no')}</Btn><Btn kind="danger" onPress={() => { shut(); gone(); setTimeout(() => forget(g.key), 250); }}>{t('e.off')}</Btn></>}
      </Sheet>
    </>
  );
}
