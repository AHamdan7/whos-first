import { useEffect } from 'react';
import { View } from 'react-native';
import { Btn, Press, Say, Screen, space, useTheme } from '../ui';
import { setLang, useT } from '../words';
import * as words from './home.words';
import { useScreen } from './useScreen';

// What both first screens have (Home.tsx, Home.friends.tsx). In the first download.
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
