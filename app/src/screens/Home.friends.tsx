import { lazy, Suspense, useState } from 'react';
import { View } from 'react-native';
import { before } from '../net/before';
import { change, choose, current, groups, useGroups, type Group } from '../net/groups';
import { useMe } from '../net/me';
import type { Player } from '../net/types';
import { Btn, Card, Chip, Chips, Face, Icon, Link, Mark, Name, Press, Row, Say, Screen, space, toast, useTheme } from '../ui';
import { useT } from '../words';
import { GuidePage } from './guide/Guide';
import { useGuided } from './guide/seen';
import { Speak } from './HomeBits';
import { KeepIt } from './street/KeepIt';
import { atWindows } from './street/people';
import { Street, type AtWindow } from './street/Street';
import * as words from './street/words';
import { useScreen } from './useScreen';

export { Lost, Speak, useAhead } from './HomeBits';

/** Who's in a group's room right now. It needs the whole connection, so it comes a moment after the page. */
export type Now = { by: string; people: Player[] } | null;
const Live = lazy(() => import('./Inside.friends').then(m => ({ default: m.Live })));

/** The first screen of the friends' Layali. Before anything, once, the guide. New here: start a group, come into one, or just play. Otherwise it's the group's own street, with a light on for everyone who's in. Nothing heavy may be imported here. */
export function Home() { useGroups(); const g = current(); if (!useGuided()) return <GuidePage />; return g ? <Mine key={g.key} g={g} /> : <First />; }

function Top() {
  const { t, L } = useT(words), { color: c } = useTheme(), { go } = useScreen(), my = useMe(), [hour] = useState(() => new Date().getHours()), hi = t(hour < 5 || hour >= 17 ? 'hi.eve' : hour < 12 ? 'hi.am' : 'hi.pm');
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flexShrink: 0 }}><Mark size={30} c={c} /></View><View style={{ flexShrink: 0 }}><Name height={20} c={c} /></View><View style={{ flex: 1 }} /><Speak to={L === 'en' ? 'ar' : 'en'} />
        {my.name ? <Press label={t('you')} onPress={() => go('profile')} look={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Face p={my} size={40} /></Press> : null}
      </View>
      <View style={{ gap: 2 }}><Say tone="mut">{my.name ? t('hi.name', { hi, name: my.name }) : hi}</Say><Say kind="hero">{t(hour >= 16 || hour < 5 ? 'ask.eve' : 'ask.day')}</Say></View>
    </>
  );
}

/** Nobody's been here yet: what a street is, and the three ways in. */
function First() {
  const { t } = useT(words), { go } = useScreen(), houses = words.list(t('h.family')).slice(0, 3);
  const show: AtWindow[] = ([[201, 0, 1], [204, 0, 1], [208, 1, 1], [212, 1, 0], [206, 2, 1], [210, 2, 1], [214, 2, 0]] as const).map(([av, h, on], i) => ({ id: String(i), name: '', av, h: houses[h], on: !!on }));
  return (
    <Screen glow>
      <Top />
      <View aria-hidden importantForAccessibility="no-hide-descendants"><Street name="" houses={houses} of={show} /></View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: space.gap }}>
        <Btn icon="plus" onPress={() => go('inside', { how: 'make' })}>{t('begin')}</Btn>
        <Btn kind="quiet" icon="link" onPress={() => go('inside', { how: 'code' })}>{t('have')}</Btn>
        <Link center onPress={() => go('inside', { how: 'make', tonight: true })}>{t('tonight')}</Link>
      </View>
    </Screen>
  );
}

/** One group: its street, who's in, and the one thing to do, which stays in sight however long the street is. */
function Mine({ g }: { g: Group }) {
  const { t } = useT(words), { go } = useScreen(), my = useMe(), all = groups(), [now, set] = useState<Now>(null), b = before(), back = b?.key === g.key && b.host && !now, name = g.kind === 'tonight' ? t('n.tonight') : g.name;
  const play = () => go('inside', { how: 'group', key: g.key }), lit = atWindows(g, now?.people, g.houses, my.name ? my : undefined), by = g.by || g.people.find(p => p.id !== my.id)?.name || '';
  return (
    <Screen glow foot={now ? <Btn onPress={play}>{t('come')}</Btn> : back ? <Btn icon="again" onPress={play}>{t('again')}</Btn> : g.own ? <Btn onPress={play}>{t('go')}</Btn> : <Btn kind="quiet" onPress={play}>{t('go.any')}</Btn>}>
      <Top />
      {all.length > 1 && <Chips slide>{all.map(x => <Chip key={x.key} on={x.key === g.key} onPress={() => choose(x.key)}>{x.kind === 'tonight' ? t('n.tonight') : x.name}</Chip>)}</Chips>}
      <View accessibilityLiveRegion="polite"><Card rows><Row start={<Face p={{ name, av: g.badge }} size={44} />} title={name} sub={now ? t('on', { name: now.by }) : t('nobody')} label={`${name}. ${now ? t('on', { name: now.by }) : t('nobody')}. ${t('about')}`} more onPress={() => go('rankings', { how: 'group', key: g.key })} /></Card></View>
      <Street name={name} houses={g.houses} of={lit} mine={g.mine} />
      <Say tone="mut" center>{now ? t('here', { n: now.people.length }) : g.own || !by ? t('nobody.own') : t('nobody.b', { name: by })}</Say>
      {g.kind === 'tonight' && !now && <KeepIt save={n => { change(g.key, { name: n, kind: 'friends' }); toast(t('kept'), 'tick'); }} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}>
        <Link icon="rank" onPress={() => go('rankings')}>{t('hist')}</Link>
        <Link icon="plus" onPress={() => go('inside', { how: 'make' })}>{t('another')}</Link>
        <Link icon="link" onPress={() => go('inside', { how: 'code' })}>{t('have')}</Link>
      </View>
      <Suspense fallback={null}><Live g={g} on={set} /></Suspense>
    </Screen>
  );
}
