import Constants from 'expo-constants';
import { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { Btn, Card, Mark, Name, Say, Screen, space, useTheme } from '../ui';
import { GAME_COUNT, pretendTable, type Table } from './pretend';
import { useScreen } from './useScreen';

// The first screen of an empty app. It proves the whole chain works: the look, the rules, the drawing engine, publishing. In English only, for the owner.
// Task 05 replaces it.
const copy = (Constants.expoConfig?.extra ?? {}) as { commit?: string; date?: string };
const on = { ios: 'iPhone', android: 'Android', web: 'website' }[Platform.OS as 'ios'] ?? Platform.OS;
const when = copy.date ? new Date(copy.date).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';

export function First() {
  const { color: c } = useTheme(), { go } = useScreen();
  return (
    <Screen glow>
      <View style={{ alignItems: 'center', gap: space.mid, paddingTop: space.group }}>
        <Mark size={88} c={c} /><Name height={42} c={c} />
        <Say tone="mut" center>The new app starts here. Nothing to play yet: this page checks that everything works.</Say>
      </View>
      <Pretend />
      <View style={{ gap: space.gap }}>
        <Btn onPress={() => go('gallery')}>See every piece</Btn>
        <Btn kind="quiet" onPress={() => go('lane')}>Roll a ball</Btn>
      </View>
      <Say kind="meta" tone="mut" center>{[`Test copy ${copy.commit || 'on this computer'}`, when, on].filter(Boolean).join(' · ')}</Say>
    </Screen>
  );
}

function Pretend() {
  const game = useRef<ReturnType<typeof pretendTable>>(null), [t, set] = useState<Table>(() => (game.current = pretendTable()).look());
  useEffect(() => {
    const wait = setTimeout(() => { if (t.done) game.current = pretendTable(); set(t.done ? game.current!.look() : game.current!.step()); }, t.done ? 5000 : 1500);
    return () => clearTimeout(wait);
  }, [t]);
  return (
    <Card>
      <Say kind="meta" tone="mut">Pretend players, real rules · {GAME_COUNT} games brought over</Say>
      <View style={{ minHeight: space.group * 2 }}><Say kind="h3" lines={2}>{t.line}</Say></View>
      <View style={{ flexDirection: 'row' }}>
        {t.names.map((n, i) => <View key={n} style={{ flex: 1, alignItems: 'center', gap: 2 }}><Say kind="h2" accessibilityRole="text" num>{t.left[i]}</Say><Say kind="meta" tone="mut" lines={1}>{n}</Say></View>)}
      </View>
    </Card>
  );
}
