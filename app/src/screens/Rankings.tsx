import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { gameName } from '../games/names';
import { useCloud } from '../net/cloud';
import { lookOf } from '../net/family';
import { useMe } from '../net/me';
import { BottomBar, Card, Empty, Face, grouped, Link, places, Row, Say, Screen, Seg, Sheet, space, useTheme } from '../ui';
import { useT } from '../words';
import { Numbers } from './Numbers';
import { tabs } from './Profile';
import * as words from './profile.words';
import { SignIn } from './SignIn';
import { bestAt, lines, MIN, placed, records, same, sift, type Line, type What, type When } from './standings';
import { useScreen } from './useScreen';

type Top = ReturnType<typeof placed>[number] & { pts: number; place?: number };
/** The family's best: the top three large, then you, then everyone by name. Nobody is ever shown as last. */
export default function Rankings() {
  const { t, L } = useT(words), nav = useScreen(), my = useMe(), c = useCloud(), [what, setWhat] = useState<What>('people'), [when, setWhen] = useState<When>('all'), [old, setOld] = useState(false), [who, setWho] = useState<Line | null>(null), [shown, setShown] = useState<Line | null>(null), [sign, setSign] = useState(false);
  useEffect(() => { if (c.fam) c.read().then(() => setOld(false), () => setOld(true)); }, [c.fam]);
  useEffect(() => { if (who) setShown(who); }, [who]);
  const games = c.games, set = sift(games, what, when), all = lines(set), me = same(c.user?.name ?? my.name), ppl = what === 'people', list = placed(set, when), { top, me: mine } = places(list.map(l => ({ ...l, pts: l.value })) as Top[], ppl ? me : undefined), own = ppl ? all.find(l => l.k === me) : undefined;
  const less = when === 'all' && own && own.played < MIN ? MIN - own.played : 0, face = (l: { n: string; av: number }) => ppl ? lookOf(l.n, l.av) : { name: l.n }, best = ppl ? records(set) : [], sorted = [...all].sort((a, b) => a.n.localeCompare(b.n, L));
  return (
    <Screen glow title={t('rank')} bar={<BottomBar at="rankings" go={tabs(nav)} />}>
      {!games.length ? <><Empty icon="trophy" title={t('none')}>{t('noneb')}</Empty>{!c.fam && <Here on={() => setSign(true)} />}</> : <>
        <View style={{ gap: space.small }}>
          <Seg<What> label={t('rank')} of={(['people', 'teams', 'places'] as const).map(k => ({ k, label: t(k) }))} at={what} onPick={setWhat} />
          <Seg<When> label={t('all')} of={(['month', 'all'] as const).map(k => ({ k, label: t(k) }))} at={when} onPick={setWhen} />
        </View>
        {!all.length ? what === 'people' ? <Empty icon="trophy" title={t('none.m')}>{t('none.mb')}</Empty> : <Empty icon="flag" title={t('none.t')}>{t('none.tb')}</Empty> : <>
          {top.length > 0 && <View style={{ gap: space.gap }}><Podium top={top} unit={t(when === 'all' ? 'u.avg' : 'u.pts')} face={face} />{when === 'all' && <Say kind="meta" tone="mut" center>{t('need.r', { n: MIN })}</Say>}</View>}
          {(mine || less > 0) && own && <Card rows><Row start={<Face p={face(own)} size={44} ring="ring" />} title={t('you.r')} sub={less ? t('need', { n: less }) : undefined} end={mine ? <Say kind="h2" num>{grouped(Math.round(mine.pts))}</Say> : undefined} /></Card>}
          {best.length > 0 && <View style={{ gap: space.gap }}><Say kind="h2">{t('rec')}</Say><Card rows>{best.map(b => <Row key={b.id} title={gameName(b.id, L)} sub={t('rec.w', { name: b.l.n, n: b.wins })} end={<Face p={face(b.l)} size={40} />} />)}</Card></View>}
          <View style={{ gap: space.gap }}><Say kind="h2">{t('az')}</Say><Card rows>{sorted.map(l => { const b = bestAt(l); return <Row key={l.k} start={<Face p={face(l)} size={40} />} title={l.n} sub={b ? t('az.best', { game: gameName(b.id, L) }) : t('az.played', { n: l.played })} more onPress={() => setWho(l)} />; })}</Card></View>
        </>}
        {!c.fam ? <Here on={() => setSign(true)} /> : old ? <Say kind="meta" tone="mut" center>{t('old')}</Say> : null}
      </>}
      <Sheet open={!!who || sign} onClose={() => { setWho(null); setSign(false); }} title={sign ? t('in.t') : shown?.n ?? ''}>{sign ? <SignIn onDone={look => { setSign(false); if (look) nav.go('profile'); }} /> : shown && <><View style={{ alignItems: 'center' }}><Face p={face(shown)} size={88} ring /></View><Numbers l={shown} /></>}</Sheet>
    </Screen>
  );
}
function Here({ on }: { on(): void }) { const { t } = useT(words); return <View style={{ alignItems: 'center' }}><Say tone="mut" center>{t('here')}</Say><Link center onPress={on}>{t('in.go')}</Link></View>; }

/** First in the middle and largest, second before it, third after. With fewer people, the last one simply has no number. */
function Podium({ top, unit, face }: { top: Top[]; unit: string; face(l: Line): { name: string; av?: number; ph?: string } }) {
  const { color: c } = useTheme(), { t } = useT(words), order = top.length > 1 ? [top[1], top[0], top[2]].filter(x => !!x) : top;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: space.small, paddingTop: space.small }}>
      {order.map(x => { const first = x === top[0], d = first ? 100 : 72; return (
        <View key={x.id} accessible accessibilityRole="image" accessibilityLabel={[x.place && t('place', { n: x.place }), x.n, `${grouped(Math.round(x.pts))} ${unit}`].filter(Boolean).join(', ')} style={{ flex: first ? 1.25 : 1, maxWidth: 150, alignItems: 'center', gap: 6, paddingBottom: first ? 18 : 0 }}>
          <View style={{ marginBottom: 12 }}>
            <Face p={face(x)} size={d} ring={first ? 'ring' : true} />
            {x.place ? <View style={{ position: 'absolute', bottom: -14, left: d / 2 - 15, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: first ? c.cta : c.surf2, borderWidth: 2, borderColor: c.bg }}><Say bold num tone={first ? 'ctai' : 'ink'} most={1}>{x.place}</Say></View> : null}
          </View>
          <Say kind="h3" center lines={2} most={1.25}>{x.n}</Say>
          <View style={{ alignItems: 'center' }}><Say kind={first ? 'h1' : 'h2'} num most={1.2}>{grouped(Math.round(x.pts))}</Say><Say kind="meta" tone="mut" center most={1.2}>{unit}</Say></View>
        </View>); })}
    </View>
  );
}
