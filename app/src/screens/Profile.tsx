import Constants from 'expo-constants';
import { useState } from 'react';
import { View } from 'react-native';
import { useMe } from '../net/me';
import { BottomBar, Card, Empty, Face, Hear, LoungePicker, Row, Say, Screen, Seg, Sheet, space } from '../ui';
import { setLang, useT } from '../words';
import * as words from './home.words';
import { MeForm } from './MeForm';
import { useScreen } from './useScreen';

const copy = (Constants.expoConfig?.extra ?? {}) as { commit?: string; date?: string };
const tabs = (go: ReturnType<typeof useScreen>) => (k: 'rankings' | 'play' | 'me') => k === 'play' ? go.home() : go.go(k === 'me' ? 'profile' : 'rankings');

/** Who I am, and how the app looks on my phone. Task 07 adds photos, scores and signing in. */
export default function Profile() {
  const { t, L } = useT(words), nav = useScreen(), my = useMe(), [edit, setEdit] = useState(false);
  const date = copy.date ? new Date(copy.date).toLocaleDateString(L === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }) : '';
  return (
    <Screen glow title={t('you')} bar={<BottomBar at="me" go={tabs(nav)} />}>
      <Card rows><Row start={<Face p={my.name ? my : { ...my, name: '?' }} size={56} />} title={my.name || t('you.none')} sub={t('change')} more onPress={() => setEdit(true)} /></Card>
      <View style={{ gap: space.small }}><Say kind="h2">{t('lang')}</Say><Seg label={t('lang')} of={[{ k: 'en', label: t('lang.en') }, { k: 'ar', label: t('lang.ar') }]} at={L} onPick={setLang} /></View>
      <Hear />
      <LoungePicker />
      <Say kind="meta" tone="mut" center>{t('copy', { v: '2.0', date: [date, copy.commit].filter(Boolean).join(' · ') })}</Say>
      <Sheet open={edit} onClose={() => setEdit(false)} title={t('change')}><MeForm act={t('save')} onDone={() => setEdit(false)} /></Sheet>
    </Screen>
  );
}

/** Empty until task 07 fills it. */
export function Rankings() {
  const { t } = useT(words), nav = useScreen();
  return <Screen glow title={t('nav.rankings')} bar={<BottomBar at="rankings" go={tabs(nav)} />}><Empty icon="trophy" title={t('none')}>{t('noneb')}</Empty></Screen>;
}
