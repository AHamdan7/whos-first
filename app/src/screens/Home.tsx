import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { before } from '../net/before';
import { useMe } from '../net/me';
import { welcome } from '../net/moved';
import { BottomBar, Btn, Card, Face, Icon, Link, Mark, Name, Press, RoomPicture, Row, Say, Screen, space, toast, useTheme } from '../ui';
import { useTextSize } from '../ui/textSize';
import { setLang, useT } from '../words';
import * as words from './home.words';
import { useScreen } from './useScreen';

/** The first screen: join, or host. Nothing heavy may be imported here (see App.tsx). */
export function Home() {
  const { t, L } = useT(words), { color: c } = useTheme(), { height } = useWindowDimensions(), { go } = useScreen(), my = useMe(), last = before();
  const [hour] = useState(() => new Date().getHours()), low = height < 700, times = useTextSize('h1'), large = low && times > 1.05, hi = t(hour < 5 || hour >= 17 ? 'hi.eve' : hour < 12 ? 'hi.am' : 'hi.pm');
  useEffect(() => { const old = welcome(); if (old) toast(t(old.scores ? 'moved' : 'moved.name'), 'tick'); }, []);
  return (
    <Screen behind={<View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: large ? height * .32 : low ? height * .4 : Math.min(470, height * .54) }}><RoomPicture what="room" /></View>} bar={<BottomBar at="play" go={k => go(k === 'me' ? 'profile' : 'rankings')} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flexShrink: 0 }}><Mark size={30} c={c} /></View><View style={{ flexShrink: 0 }}><Name height={large ? 16 : 20} c={c} /></View><View style={{ flex: 1 }} /><Speak to={L === 'en' ? 'ar' : 'en'} />
        {my.name ? <Press label={t('you')} onPress={() => go('profile')} look={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Face p={my} size={40} /></Press> : null}
      </View>
      <View style={{ flex: 1, minHeight: large ? 44 : low ? 90 : 190 }} />
      <View style={{ gap: space.gap }}>
        <View style={{ gap: 2, paddingBottom: 4 }}><Say tone="mut">{my.name ? t('hi.name', { hi, name: my.name }) : hi}</Say><Say kind={large ? 'h1' : 'hero'}>{t(hour >= 16 || hour < 5 ? 'ask.eve' : 'ask.day')}</Say></View>
        {last && <Card rows><Row start={<Icon name="again" tone="acc" />} title={last.host ? t('back.mine') : last.by ? t('back', { name: last.by }) : t('back.any')} sub={t('back.code', { code: `\u2066${last.code.slice(0, 3)}\u00A0${last.code.slice(3)}\u2069` })} more onPress={() => go('inside', { how: 'back' })} /></Card>}
        <Btn icon="key" onPress={() => go('inside', { how: 'code' })}>{t('join')}</Btn>
        <Btn kind="quiet" icon="plus" onPress={() => go('inside', { how: 'start' })}>{t('host')}</Btn>
        <Link center onPress={() => go('inside', { how: 'alone' })}>{t('alone')}</Link>
      </View>
    </Screen>
  );
}

/** When the rest of the app didn't arrive, or a page broke. */
export function Lost({ again }: { again(): void }) {
  const { t } = useT(words), { home } = useScreen();
  return <Screen glow onBack={home} foot={<><Btn icon="again" onPress={again}>{t('lost.go')}</Btn><Btn kind="quiet" onPress={home}>{t('lost.home')}</Btn></>}><View accessibilityLiveRegion="polite" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.gap }}><Say kind="h1" center>{t('lost')}</Say><Say tone="mut" center>{t('lost.b')}</Say></View></Screen>;
}

/** The other language, by its own name, for whoever's phone guessed wrong. */
export function Speak({ to }: { to: 'en' | 'ar' }) {
  const { color: c } = useTheme(), { t } = useT();
  return <Press onPress={() => setLang(to)} style={{ minHeight: 44, justifyContent: 'center' }} look={{ minHeight: 44, minWidth: 44, paddingHorizontal: 14, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}><Say bold most={1.2}>{t(`lang.${to}`)}</Say></Press>;
}

/** Fetches what a room needs, so that joining is instant. Called a moment after Home is drawn. */
export const useAhead = (f: () => void, ms = 600) => useEffect(() => { const w = setTimeout(f, ms); return () => clearTimeout(w); }, []);
