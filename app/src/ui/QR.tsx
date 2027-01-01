import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { CARD } from './theme';
import { Way } from './Way';
import { radius } from './theme/tokens';

/** Import it from here, not from `../ui`: it isn't part of the first download.
 *  A square to point a camera at. Always dark on ivory, in both lights, or cameras can't read it. */
export function QR({ text, size = 200, label }: { text: string; size?: number; label: string }) {
  const { d, n } = useMemo(() => {
    const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x} ${y}h${w}v1h-${w}Z`; x += w; }
    return { d, n };
  }, [text]);
  return <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size, padding: size / (n + 8) * 4, backgroundColor: CARD.ivory, borderRadius: radius.small, alignSelf: 'center' }}><Way scene style={{ flex: 1 }}><Svg width="100%" height="100%" viewBox={`0 0 ${n} ${n}`}><Path d={d} fill={CARD.nightOn} /></Svg></Way></View>;
}
