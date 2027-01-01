import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { Faces, type Person } from './Face';
import { feel } from './feel';
import { Icon, type IconName } from './Icon';
import { Say } from './Say';
import { radius, size, space, useTheme } from './theme';
import { useTextSize } from './textSize';

export const NOW_MOST = 40;       // letters
const SIGN: Record<string, IconName> = { do: 'next', wait: 'clock', watch: 'eye' };
/** **The one line that says what to do.** Directly under the top bar, the same height, on every screen of every game.
 *  `do`: it's your move, and it's lit. `wait`: say who or how many we're waiting for, and pass them as `who` (left out when the text is large and needs the room). `watch`: you're not in this one. 40 letters at most. */
export function Now({ state, children, who }: { state: 'do' | 'wait' | 'watch'; children: string; who?: Person[] }) {
  const { color: c } = useTheme(), lit = state === 'do', was = useRef<string>(null), times = useTextSize('h3'), h = Math.round(size.now * times);
  const text = [...children].length > NOW_MOST ? [...children].slice(0, NOW_MOST - 1).join('') + '…' : children;
  useEffect(() => { if (lit && was.current !== 'do') feel('turn'); was.current = state; }, [state]);
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text); }, [text]);
  return (
    <View accessibilityLiveRegion="polite" testID="now" style={{ height: h, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: lit ? space.near : space.near + 2, borderRadius: radius.btn, backgroundColor: lit ? c.surf : undefined, borderWidth: lit ? 2 : 0, borderColor: c.ring }}>
      {lit ? <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Icon name="next" size={14} tone="ctai" /></View> : <Icon name={SIGN[state]} size={20} tone="mut" />}
      <Say kind={lit && text.length < 24 ? 'h3' : 'body'} bold={lit} tone={lit ? 'ink' : 'mut'} lines={2} most={1.4} style={{ flex: 1 }}>{text}</Say>
      {who?.length && times < 1.2 ? <Faces of={who} size={26} most={3} /> : null}
    </View>
  );
}
