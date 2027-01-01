import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { SpotProps } from './Spot';

// The same in a browser, by hand: Reanimated here would end up in the first download.
export function Spot({ hold, style, children }: SpotProps) {
  const me = useRef<any>(null); useEffect(() => { hold(y => { const s = me.current?.style; if (!s) return; s.opacity = y === null ? '0' : '1'; if (y !== null) s.transform = `translateY(${y.toFixed(1)}px)`; }); return () => hold(null); }, []);
  return <View ref={me} style={[style, { opacity: 0 }]}>{children}</View>;
}
