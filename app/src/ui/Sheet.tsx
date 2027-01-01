import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '../words';
import { closesFirst } from './back';
import { Round } from './Btn';
import { Ease } from './Ease';
import { Say } from './Say';
import { radius, size, space, time, useTheme } from './theme';
import { Way } from './Way';

/** Something extra that slides up over the page: options, a menu, "are you sure?". It closes with its ×, a tap outside, a swipe down, or "back".
 *  `foot` stays at the bottom while the rest scrolls: put the button there. Never open one over another. */
export function Sheet({ open, onClose, title, children, foot }: { open: boolean; onClose(): void; title: string; children: ReactNode; foot?: ReactNode }) {
  const { color: c } = useTheme(), { t } = useT(), { bottom } = useSafeAreaInsets(), [here, setHere] = useState(open), shut = useRef(onClose); shut.current = onClose;
  useEffect(() => { if (!open) return; setHere(true); return closesFirst(() => shut.current()); }, [open]);
  const swipe = useRef(PanResponder.create({ onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx), onPanResponderRelease: (_, g) => { if (g.dy > 50 || g.vy > .6) shut.current(); } })).current;
  if (!here && !open) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Way style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Ease from={{ opacity: 0 }} to={{ opacity: open ? 1 : 0 }} style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 }}>
            <Pressable accessibilityLabel={t('close')} accessibilityRole="button" onPress={onClose} style={{ flex: 1, backgroundColor: c.scrim }} />
          </Ease>
          <Ease accessibilityViewIsModal from={{ y: 420, opacity: 0 }} to={open ? {} : { y: 420, opacity: 0 }} ms={time.panel} onDone={() => { if (!open) setHere(false); }}
            style={{ maxHeight: '88%', width: '100%', maxWidth: size.page, alignSelf: 'center', backgroundColor: c.surf, borderTopLeftRadius: radius.btn, borderTopRightRadius: radius.btn, borderWidth: 1, borderBottomWidth: 0, borderColor: c.line }}>
            <View {...swipe.panHandlers} style={{ paddingTop: space.small }}>
              <View aria-hidden style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: c.surf2 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingStart: space.side, paddingEnd: space.gap, paddingVertical: space.small }}>
                <Say kind="h2" style={{ flex: 1 }}>{title}</Say><Round plain icon="x" label={t('close')} onPress={onClose} />
              </View>
            </View>
            <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space.side, paddingTop: 4, paddingBottom: foot ? space.gap : space.group + bottom, gap: space.mid }}>{children}</ScrollView>
            {foot ? <View style={{ paddingHorizontal: space.side, paddingTop: space.gap, paddingBottom: Math.max(bottom, space.gap) + space.small, gap: space.gap }}>{foot}</View> : null}
          </Ease>
        </KeyboardAvoidingView>
      </Way>
    </Modal>
  );
}
