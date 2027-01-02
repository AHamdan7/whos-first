import { lazy, Suspense, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { before } from '../../net/before';
import type { Group } from '../../net/groups';
import { useMe } from '../../net/me';
import { Btn, Card, Face, Row, Say } from '../../ui';
import { useT } from '../../words';
import { useScreen } from '../useScreen';
import type { Now } from './Live';
import { atWindows } from './people';
import { Street } from './Street';
import * as words from './words';

const Live = lazy(() => import('../Inside').then(m => ({ default: m.Live })));
/** One group on the first screen: what it's called and whether anybody has started, the one thing to do, and its street with a light on for everyone who's in. Nothing heavy may be imported here. */
export function useMine(g: Group): { now: Now; name: string; card: ReactNode; act: ReactNode; street: ReactNode } {
  const { t } = useT(words), { go } = useScreen(), my = useMe(), [now, set] = useState<Now>(null), b = before(), back = b?.key === g.key && b.host && !now, name = g.kind === 'tonight' ? t('n.tonight') : g.name, by = g.by || g.people.find(p => p.id !== my.id)?.name || '';
  const play = () => go('inside', { how: 'group', key: g.key }), lit = atWindows(g, now?.people, g.houses, my.name ? my : undefined), sub = now ? t('on', { name: now.by }) : t('nobody');
  return {
    now, name,
    act: now ? <Btn onPress={play}>{t('come')}</Btn> : back ? <Btn icon="again" onPress={play}>{t('again')}</Btn> : g.own ? <Btn onPress={play}>{t('go')}</Btn> : <Btn kind="quiet" onPress={play}>{t('go.any')}</Btn>,
    card: <View accessibilityLiveRegion="polite"><Card rows><Row start={<Face p={{ name, av: g.badge }} size={44} />} title={name} sub={sub} label={`${name}. ${sub}. ${t('about')}`} more onPress={() => go('rankings', { how: 'group', key: g.key })} /></Card></View>,
    street: <><Street name={name} houses={g.houses} of={lit} mine={g.mine} /><Say tone="mut" center>{now ? t('here', { n: now.people.length }) : g.own || !by ? t('nobody.own') : t('nobody.b', { name: by })}</Say><Suspense fallback={null}><Live g={g} on={set} /></Suspense></>,
  };
}
