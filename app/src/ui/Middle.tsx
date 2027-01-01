import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { FadeOut } from './Glow';
import { space } from './theme';

/** The middle of a page: centred when there's room, and it scrolls when there isn't, so large text never lands on the buttons under it. */
export function Middle({ children, gap = space.mid }: { children: ReactNode; gap?: number }) {
  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap, paddingBottom: space.small }}>{children}</ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, pointerEvents: 'none' }}><FadeOut from={0} to={1} /></View>
    </View>
  );
}
