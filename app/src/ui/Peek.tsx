import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { useT } from '../words';
import { Say, type SayProps } from './Say';
import { radius, size, space, useTheme } from './theme';

/** Words with a small button beside them that shows the other language while it's held. A quick tap shows it for three seconds, for people who don't hold.
 *  For questions and words to act or guess, where a family mixes languages. Give it `both('key')`, or any `{ en, ar }`. */
export function Peek({ en, ar, ...say }: { en: string; ar: string } & Omit<SayProps, 'children'>) {
  const { color: c } = useTheme(), { L, t } = useT(), [other, show] = useState(false), [tall, setTall] = useState(0), wait = useRef<ReturnType<typeof setTimeout>>(undefined), from = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const shown = other ? (L === 'en' ? 'ar' : 'en') : L;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.gap }}>
      <View style={{ flex: 1, minHeight: other ? tall : 0 }} onLayout={e => { if (!other) setTall(e.nativeEvent.layout.height); }}>
        <Say {...say} accessibilityLiveRegion="polite">{shown === 'en' ? en : ar}</Say>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('peek')} aria-selected={Platform.OS === 'web' ? undefined : other} onPress={() => {}}
        onPressIn={() => { clearTimeout(wait.current); from.current = Date.now(); show(true); }} onPressOut={() => { const held = Date.now() - from.current > 350; clearTimeout(wait.current); held ? show(false) : wait.current = setTimeout(() => show(false), 3000); }}
        style={[{ minWidth: size.tap, height: size.tap, paddingHorizontal: 9, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf2, borderWidth: 2, borderColor: other ? c.ring : c.surf2 }, Platform.OS === 'web' ? { userSelect: 'none', WebkitTouchCallout: 'none' } as ViewStyle : null]}>
        <Say kind="meta" bold aria-hidden most={1.2}>{L === 'en' ? 'عربي' : 'English'}</Say>
      </Pressable>
    </View>
  );
}
