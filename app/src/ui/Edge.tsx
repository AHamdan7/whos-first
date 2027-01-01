import { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useT } from '../words';

/** Round the whole app, so gestures work anywhere in it. */
export const Root = ({ colour, children }: { colour: string; children: ReactNode }) => <GestureHandlerRootView style={{ flex: 1, backgroundColor: colour }}>{children}</GestureHandlerRootView>;

/** A swipe in from the edge of the screen goes back. In a browser this is Edge.web.tsx, because browsers have their own. */
export function Edge({ on, back, children }: { on: boolean; back(): void; children: ReactNode }) {
  const { rtl } = useT(), swipe = useMemo(() => {
    const way = rtl ? -1 : 1;
    return Gesture.Pan().runOnJS(true).enabled(on).hitSlop(way > 0 ? { left: 0, width: 28 } : { right: 0, width: 28 })
      .activeOffsetX(way * 12).failOffsetY([-16, 16]).onEnd(e => { if (way * e.translationX > 60 || way * e.velocityX > 500) back(); });
  }, [on, back, rtl]);
  return <GestureDetector gesture={swipe}><View collapsable={false} style={{ flex: 1 }}>{children}</View></GestureDetector>;
}
