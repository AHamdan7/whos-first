import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useT } from '../../words';
import { Face, Faces, type Person } from '../Face';
import { Icon } from '../Icon';
import { Count, Keys } from '../moves';
import { grouped, places } from '../places';
import { Press } from '../Press';
import { Say } from '../Say';
import { radius, size, space, useTheme } from '../theme';
import { Gather } from './Answers';
import * as words from './words';

/** Under the answers: the faces of everyone who has answered so far, and never what they said. */
export function Answered({ of, all, end }: { of: Person[]; all: number; /** Something small to press, at the end of the line. */ end?: ReactNode }) {
  const { t } = useT(words), { width } = useWindowDimensions(), small = !!end && width < 370, said = of.length ? t('in', { n: of.length, of: all }) : t('none.in');
  return <View style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: space.gap }}>{of.length > 0 && <Gather of={of} on="bg" d={30} most={small ? 2 : end ? 3 : 6} delay={0} />}<Say kind="meta" tone="mut" num most={1.3} accessibilityLabel={said} style={{ flex: 1 }}>{small && of.length ? `\u2066${of.length}/${all}\u2069` : said}</Say>{end && <View style={{ flexShrink: 0 }}>{end}</View>}</View>;
}

/** What this person just won, and what they have. Always in the same place, whatever is above it. */
export function Won({ plus, total, run = 0, me, team }: { plus: number; total: number; run?: number; me?: Person; team?: string }) {
  const { color: c } = useTheme(), { t } = useT(words);
  return (
    <Keys frames={[{ y: 20, opacity: 0 }, {}]} ms={360} delay={450}>
      <View style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.gap, paddingVertical: space.small, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: plus ? c.ring : c.line }}>
        {me && <Face p={me} size={42} ring={plus ? 'ring' : undefined} />}
        <View style={{ flex: 1 }}><Say bold num lines={1} most={1.1}>{t('total', { n: grouped(total) })}</Say>{run > 1 ? <Say kind="meta" tone="mut" num lines={1} most={1.1}>{t('run', { n: run })}</Say> : team ? <Say kind="meta" tone="mut" lines={1}>{team}</Say> : null}</View>
        {plus > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', direction: 'ltr' }}><Say kind="h1" tone="acc" most={1}>+</Say><Count kind="h1" tone="acc" n={plus} from={0} ms={800} delay={650} most={1} /></View>}
      </View>
    </Keys>
  );
}

/** The double: on or off, until it has been used. */
export function Double({ on, onPress }: { on: boolean; onPress(): void }) {
  const { color: c } = useTheme(), { t } = useT(words);
  return (
    <Press again role="switch" label={t('x2')} hint={t('x2.b')} state={{ checked: on }} onPress={onPress}
      look={{ minHeight: size.tap + 4, flexDirection: 'row', alignItems: 'center', gap: space.small, paddingStart: 8, paddingEnd: 14, borderRadius: 24, borderWidth: on ? 2 : 1, margin: on ? 0 : 1, borderColor: on ? c.ring : c.line, backgroundColor: on ? c.cta : c.surf }}>
      <View style={{ minWidth: 34, height: 30, paddingHorizontal: 5, borderRadius: 15, backgroundColor: on ? c.surf : c.surf2, alignItems: 'center', justifyContent: 'center' }}>{on ? <Icon name="tick" size={18} /> : <Say bold num most={1}>{'\u2066×2\u2069'}</Say>}</View>
      <Say bold lines={1} most={1.15} tone={on ? 'ctai' : 'ink'}>{t(on ? 'x2.on' : 'x2')}</Say>
    </Press>
  );
}

/** The three in the lead, in one line. */
export function Leaders({ of, me }: { of: { p: Person & { id: string }; pts: number }[]; me?: string }) {
  const { color: c } = useTheme(), { t } = useT(words), { t: w } = useT(), { top } = places(of.map(x => ({ ...x, id: x.p.id })), me), many = top.length > 4, steps = [...new Set(top.map(x => x.pts))];
  return (
    <Keys frames={[{ y: 14, opacity: 0 }, {}]} ms={360} delay={700}>
      <View style={{ gap: space.small }}><Say kind="meta" bold tone="mut">{t('of.top')}</Say>
        {many ? <View style={{ paddingHorizontal: space.near, paddingVertical: 6, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>{steps.map(v => <View key={v} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 42 }}><Faces of={top.filter(x => x.pts === v).map(x => x.p)} size={32} most={6} on="surf" /><Say bold num>{grouped(v)}</Say></View>)}</View> : null}
        <View style={{ flexDirection: 'row', gap: space.small }}>{(many ? [] : top).map(x => <View key={x.id} accessible accessibilityRole="image" accessibilityLabel={[x.place && w('place', { n: x.place }), x.id === me ? w('you') : x.p.name, w('points', { n: x.pts })].filter(Boolean).join(', ')} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: x.place === 1 ? c.ring : c.line }}>
          <Face p={x.p} size={40} ring={x.id === me ? 'ring' : undefined} /><Say bold center lines={1} most={1.2}>{x.p.name}</Say><Say kind="meta" bold num tone="mut" most={1.2}>{grouped(x.pts)}</Say>
        </View>)}</View>
      </View>
    </Keys>
  );
}
