import Constants from 'expo-constants';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { feel } from '../ui/feel';
import { Mark, Name } from '../ui/Logo';
import { useTheme } from '../ui/theme';
import { font } from '../ui/theme/fonts';
import { GAME_COUNT, pretendTable, type Table } from './pretend';
import { useScreen } from './useScreen';

// The first screen of an empty app. It proves the whole chain works: the look, the rules, the drawing engine, publishing.
// Tasks 03 and 05 replace it.
const copy = (Constants.expoConfig?.extra ?? {}) as { commit?: string; date?: string };
const on = { ios: 'iPhone', android: 'Android', web: 'website' }[Platform.OS as 'ios'] ?? Platform.OS;
const when = copy.date ? new Date(copy.date).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';

export function First() {
  const { color: c } = useTheme(), { top, bottom } = useSafeAreaInsets(), { go } = useScreen();
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={[s.page, { paddingTop: top + 44, paddingBottom: bottom + 24 }]}>
      <View style={s.head}>
        <Mark size={88} c={c} />
        <Name height={42} c={c} />
        <Text style={[s.body, s.mid, { color: c.mut }]}>The new app starts here. Nothing to play yet: this page checks that everything works.</Text>
      </View>
      <Pretend />
      <Pressable accessibilityRole="button" onPress={() => { feel('tap'); go('lane'); }}
        style={({ pressed }) => [s.btn, { backgroundColor: c.cta, transform: [{ scale: pressed ? .97 : 1 }] }]}>
        <Text style={[s.btnText, { color: c.ctai }]}>Roll a ball</Text>
      </Pressable>
      <Text style={[s.small, s.mid, { color: c.mut }]}>{[`Test copy ${copy.commit || 'on this computer'}`, when, on].filter(Boolean).join(' · ')}</Text>
    </ScrollView>
  );
}

function Pretend() {
  const { color: c } = useTheme();
  const game = useRef<ReturnType<typeof pretendTable>>(null), [t, set] = useState<Table>(() => (game.current = pretendTable()).look());
  useEffect(() => {
    const wait = setTimeout(() => { if (t.done) game.current = pretendTable(); set(t.done ? game.current!.look() : game.current!.step()); }, t.done ? 5000 : 1500);
    return () => clearTimeout(wait);
  }, [t]);
  return (
    <View style={[s.panel, { backgroundColor: c.surf, borderColor: c.line }]}>
      <Text style={[s.small, { color: c.mut }]}>Pretend players, real rules · {GAME_COUNT} games brought over</Text>
      <Text style={[s.line, { color: c.ink }]} numberOfLines={2}>{t.line}</Text>
      <View style={s.row}>
        {t.names.map((n, i) => (
          <View key={n} style={s.who}>
            <Text style={[s.num, { color: c.ink }]}>{t.left[i]}</Text>
            <Text style={[s.small, { color: c.mut }]} numberOfLines={1}>{n}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24, gap: 24, maxWidth: 480, width: '100%', alignSelf: 'center' },
  head: { alignItems: 'center', gap: 16 },
  mid: { textAlign: 'center' },
  body: { fontFamily: font[400], fontSize: 15, lineHeight: 21 },
  small: { fontFamily: font[500], fontSize: 13, lineHeight: 17 },
  panel: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 10 },
  line: { fontFamily: font[600], fontSize: 18, lineHeight: 24, minHeight: 48 },
  row: { flexDirection: 'row' },
  who: { flex: 1, alignItems: 'center', gap: 2 },
  num: { fontFamily: font[700], fontSize: 20, lineHeight: 24, fontVariant: ['tabular-nums'] },
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: font[600], fontSize: 17, lineHeight: 24 },
});
