import { useRef, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { FadeOut } from '../Glow';
import { space } from '../theme';

/** What lies between the line that says what to do and the bottom of the screen. It slides if it's long, and fades away at its end. Call the function it gives with the end of what must be seen. */
export function Page({ children, onRoom }: { children(show: (top: number, end: number) => void): ReactNode; onRoom?(height: number): void }) {
  const at = useRef<ScrollViewInstance>(null), room = useRef(0);
  const show = (top: number, end: number) => { const by = top + end + space.mid + 12 - room.current; if (room.current && by > 0) at.current?.scrollTo({ y: by, animated: true }); };
  return (
    <View style={{ flex: 1, marginHorizontal: -space.small }}>
      <ScrollView ref={at} style={{ flex: 1 }} onLayout={e => { room.current = e.nativeEvent.layout.height; onRoom?.(room.current); }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, gap: space.mid, paddingHorizontal: space.small, paddingTop: space.small, paddingBottom: space.group }}>{children(show)}</ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 22, pointerEvents: 'none' }}><FadeOut from={0} to={1} /></View>
    </View>
  );
}
