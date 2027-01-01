import { useEffect, useMemo, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useT } from '../words';

/** Round the whole app, so gestures work anywhere in it. */
export const Root = ({ colour, children }: { colour: string; children: ReactNode }) => <GestureHandlerRootView style={{ flex: 1, backgroundColor: colour }}>{children}</GestureHandlerRootView>;

/** A swipe in from the edge of the screen goes back, and the page follows the finger. In a browser this is Edge.web.tsx, because browsers have their own.
 *  `at`: which page this is, so that the next one starts in its place. */
export function Edge({ on, back, at, children }: { on: boolean; back(): void; at: string; children: ReactNode }) {
  const { rtl } = useT(), { width } = useWindowDimensions(), x = useSharedValue(0);
  useEffect(() => { x.value = 0; }, [at]);
  const swipe = useMemo(() => {
    const way = rtl ? -1 : 1;
    return Gesture.Pan().enabled(on).hitSlop(way > 0 ? { left: 0, width: 28 } : { right: 0, width: 28 }).activeOffsetX(way * 12).failOffsetY([-16, 16])
      .onUpdate(e => { 'worklet'; x.value = Math.max(0, way * e.translationX) * way; })
      .onEnd(e => { 'worklet'; const go = way * e.translationX > width * .3 || way * e.velocityX > 500; x.value = withTiming(go ? way * width : 0, { duration: 180 }, done => { 'worklet'; if (done && go) runOnJS(back)(); }); });
  }, [on, back, rtl, width]), moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <GestureDetector gesture={swipe}><Animated.View collapsable={false} style={[{ flex: 1 }, moved]}>{children}</Animated.View></GestureDetector>;
}
