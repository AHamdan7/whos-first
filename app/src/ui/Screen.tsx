import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '../words';
import { Round } from './Btn';
import { FadeOut, Glow } from './Glow';
import { Say } from './Say';
import { useKeyboard } from './keyboard';
import { size, space, useTheme } from './theme';

const FADE = 28;       // what scrolls goes out softly behind the buttons, never cut
type ScreenProps = {
  children: ReactNode; /** In a game: narrow sides, nothing scrolls, the game fills it. */ tone?: 'page' | 'room';
  title?: string; onBack?(): void; /** Small, at the far end of the top line: the other language. */ corner?: ReactNode; /** Stays at the bottom: the main button goes here. */ foot?: ReactNode;
  /** Behind everything, edge to edge: a RoomPicture. */ behind?: ReactNode; /** The bottom bar. */ bar?: ReactNode; /** The soft light at the top. Waiting, quiz and settings screens have it. */ glow?: boolean;
  /** How wide it may be, for the one page people use at a desk. */ most?: number;
};
/** Every page. It keeps clear of the notch and the home line, stays readable on a wide screen, and makes room for the keyboard. */
export function Screen({ children, tone = 'page', title, onBack, corner, foot, behind, bar, glow, most = size.page }: ScreenProps) {
  const { color: c } = useTheme(), { t } = useT(), { top, bottom } = useSafeAreaInsets(), room = tone === 'room', keys = useKeyboard(room), side = room ? space.near : space.side, wide = { width: '100%', maxWidth: most, alignSelf: 'center' } as const;
  const head = title || onBack || corner ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small, minHeight: size.tap }}>{onBack && <View style={{ marginStart: -10 }}><Round plain icon="back" label={t('back')} onPress={onBack} /></View>}{title ? <Say kind="h1" style={{ flex: 1 }}>{title}</Say> : <View style={{ flex: 1 }} />}{corner}</View> : null;
  const low = room && keys.up ? space.small : bar ? size.bar + 26 + Math.max(bottom, 12) + space.mid : foot ? FADE : Math.max(bottom, space.mid) + space.small;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg, paddingBottom: keys.cover }}>
      {glow && <Glow />}{behind}
      {room
        ? <View style={[wide, { flex: 1, paddingTop: top + space.small, paddingHorizontal: side, paddingBottom: low, gap: space.gap }]}>{head}{children}</View>
        : <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[wide, { flexGrow: 1, paddingTop: top + space.gap, paddingHorizontal: side, paddingBottom: low, gap: space.group }]}>{head}{children}</ScrollView>}
      {foot && <View style={[wide, { zIndex: 1, paddingHorizontal: side, paddingTop: space.small, paddingBottom: Math.max(bottom, space.mid) + space.small, gap: space.gap }]}>{!room && <View aria-hidden style={{ position: 'absolute', top: -FADE, left: 0, right: 0, height: FADE, pointerEvents: 'none' }}><FadeOut from={0} to={1} /></View>}{foot}</View>}
      {bar && <View aria-hidden style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: size.bar + Math.max(bottom, 12) + space.mid, pointerEvents: 'none' }}><FadeOut from={0} to={.8} /></View>}
      {bar}
    </KeyboardAvoidingView>
  );
}
