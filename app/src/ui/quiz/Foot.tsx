import { View } from 'react-native';
import { useT } from '../../words';
import { Face, type Person } from '../Face';
import { Icon } from '../Icon';
import { Count, Keys } from '../moves';
import { grouped, places } from '../places';
import { Press } from '../Press';
import { Say } from '../Say';
import { radius, size, space, useTheme } from '../theme';
import { Gather } from './Answers';
import * as words from './words';

/** Under the answers: the faces of everyone who has answered so far, and never what they said. */
export function Answered({ of, all }: { of: Person[]; all: number }) {
  const { t } = useT(words);
  return <View style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: space.gap }}>{of.length > 0 && <Gather of={of} on="bg" d={30} most={6} delay={0} />}<Say kind="meta" tone="mut" num style={{ flex: 1 }}>{of.length ? t('in', { n: of.length, of: all }) : t('none.in')}</Say></View>;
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
      look={{ minHeight: size.hurry + 8, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.gap, paddingVertical: space.small, borderRadius: 22, borderWidth: on ? 2 : 1, margin: on ? 0 : 1, borderColor: on ? c.ring : c.line, backgroundColor: on ? c.surf : undefined }}>
      <View style={{ minWidth: 38, height: 30, paddingHorizontal: 6, borderRadius: 10, backgroundColor: on ? c.cta : c.surf2, alignItems: 'center', justifyContent: 'center' }}><Say bold num most={1} tone={on ? 'ctai' : 'ink'}>{'\u2066×2\u2069'}</Say></View>
      <View style={{ flex: 1 }}><Say bold>{t('x2')}</Say><Say kind="meta" tone="mut">{t(on ? 'x2.on' : 'x2.b')}</Say></View>{on && <Icon name="tick" size={18} />}
    </Press>
  );
}

/** The three in the lead, in one line. */
export function Leaders({ of, me }: { of: { p: Person & { id: string }; pts: number }[]; me?: string }) {
  const { color: c } = useTheme(), { t } = useT(words), { t: w } = useT(), { top } = places(of.map(x => ({ ...x, id: x.p.id })), me);
  return (
    <Keys frames={[{ y: 14, opacity: 0 }, {}]} ms={360} delay={700}>
      <View style={{ gap: space.small }}><Say kind="meta" bold tone="mut">{t('of.top')}</Say>
        <View style={{ flexDirection: 'row', gap: space.small }}>{top.map(x => <View key={x.id} accessible accessibilityLabel={[x.place && w('place', { n: x.place }), x.id === me ? w('you') : x.p.name, w('points', { n: x.pts })].filter(Boolean).join(', ')} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 4, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: x.place === 1 ? c.ring : c.line }}>
          <Face p={x.p} size={40} ring={x.id === me ? 'ring' : undefined} /><Say bold center lines={1} most={1.2}>{x.p.name}</Say><Say kind="meta" bold num tone="mut" most={1.2}>{grouped(x.pts)}</Say>
        </View>)}</View>
      </View>
    </Keys>
  );
}
