import Constants from 'expo-constants';
import { useState } from 'react';
import { View } from 'react-native';
import { one } from '../games/say';
import { titles } from '../net/family';
import { useMe } from '../net/me';
import { Card, Chip, Chips, Face, Hear, Icon, Link, LoungePicker, Press, Row, Say, Screen, Seg, Sheet, space } from '../ui';
import { setLang, useT } from '../words';
import { useGuide } from './guide/Guide';
import * as guide from './guide/words';
import { MeForm } from './MeForm';
import * as prof from './profile.words';
import * as words from './street/words';
import { useScreen } from './useScreen';

const copy = (Constants.expoConfig?.extra ?? {}) as { commit?: string; date?: string };
/** My name and picture, the titles I've won, and how Layali looks and sounds on my phone. */
export default function Profile() {
  const { t, L } = useT(words), { t: p } = useT(prof), { t: h } = useT(guide), nav = useScreen(), my = useMe(), [at, open] = useState<'me' | 'lounge' | 'guide' | null>(null), [last, setLast] = useState(at), now = at ?? last, go = (x: typeof at) => { setLast(x); open(x); }, shut = () => open(null);
  const tour = useGuide(at === 'guide', shut), won = Object.values(titles().reduce((m, x) => { const k = x.title[0]; m[k] = { title: x.title, n: (m[k]?.n ?? 0) + 1 }; return m; }, {} as Record<string, { title: [string, string]; n: number }>)).reverse(), date = copy.date ? new Date(copy.date).toLocaleDateString(L === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }) : '';
  return (
    <Screen glow title={t('p.t')} onBack={nav.back}>
      <View style={{ alignItems: 'center', gap: space.gap }}><Press label={t('p.edit')} onPress={() => go('me')}><Face p={my} size={104} ring badge="edit" /></Press><View style={{ alignItems: 'center' }}><Say kind="h1" center>{my.name}</Say><Link center onPress={() => go('me')}>{t('p.edit')}</Link></View></View>
      {won.length > 0 && <View style={{ gap: space.small }}><Say kind="h2">{t('p.titles')}</Say><Chips>{won.map(w => <Chip key={w.title[0]}>{one(w.title, L) + (w.n > 1 ? ` \u2066×${w.n}\u2069` : '')}</Chip>)}</Chips></View>}
      <View style={{ gap: space.gap }}>
        <Say kind="h2">{t('p.set')}</Say>
        <Card rows><Row start={<Icon name="moon" />} title={t('p.lounge')} more onPress={() => go('lounge')} /><Row start={<Icon name="eye" />} title={h('title')} more onPress={() => go('guide')} /></Card>
        <View style={{ gap: space.small }}><Say bold>{p('lang')}</Say><Seg label={p('lang')} of={[{ k: 'en', label: p('lang.en') }, { k: 'ar', label: p('lang.ar') }]} at={L} onPick={setLang} /></View>
        <Hear />
      </View>
      <Say kind="meta" tone="mut" center>{t('p.keep')}</Say>
      <Say kind="meta" tone="mut" center>{t('p.copy', { v: '2.0', date: [date, copy.commit].filter(Boolean).join(' · ') })}</Say>
      <Sheet open={!!at} onClose={shut} foot={now === 'guide' ? tour.foot : undefined} title={now === 'guide' ? tour.title : t(now === 'lounge' ? 'p.lounge' : 'p.edit')}>{now === 'guide' ? tour.body : now === 'lounge' ? <LoungePicker /> : <MeForm act={t('p.save')} onDone={shut} />}</Sheet>
    </Screen>
  );
}
