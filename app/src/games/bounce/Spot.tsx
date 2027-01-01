import { useEffect, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

export type SpotProps = { /** Gives out a way to move it, and takes it back when it goes. */ hold(move: ((y: number | null) => void) | null): void; style?: ViewStyle; children: ReactNode };
/** Something that moves up and down with every picture, without drawing the page again. In a browser this is Spot.web.tsx. */
export function Spot({ hold, style, children }: SpotProps) {
  const at = useSharedValue(0), seen = useSharedValue(0); useEffect(() => { hold(y => { seen.value = y === null ? 0 : 1; if (y !== null) at.value = y; }); return () => hold(null); }, []);
  return <Animated.View style={[style, useAnimatedStyle(() => ({ opacity: seen.value, transform: [{ translateY: at.value }] }))]}>{children}</Animated.View>;
}
