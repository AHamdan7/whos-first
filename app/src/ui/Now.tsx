import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, useWindowDimensions, View } from 'react-native';
import { Faces, type Person } from './Face';
import { feel } from './feel';
import { Icon, type IconName } from './Icon';
import { Say } from './Say';
import { radius, size, space, useTheme } from './theme';
import { useTextSize } from './textSize';

export const NOW_MOST = 40;       // letters
const SIGN: Record<string, IconName> = { wait: 'clock', watch: 'eye' };
/** **The one line that says what to do.** Directly under the top bar, the same height, on every screen of every game.
 *  `do`: it's your move: bold, beside a lit bar. `tell`: what just happened, bold. `wait`: say who or how many we're waiting for, and pass them as `who` (left out when the text is large and needs the room). `watch`: you're not in this one. 40 letters at most.
 *  It never looks like a button: no edge, no arrow, nothing to press. */
export function Now({ state, children, who, sub, over, hush }: { state: 'do' | 'tell' | 'wait' | 'watch'; children: string; who?: Person[]; /** A smaller line under it: something else worth knowing, such as the other table. */ sub?: string; /** It lies over a picture, so it gets a plate. */ over?: boolean; /** No sound of its own: something else is heard at this moment. */ hush?: boolean }) {
  const { color: c } = useTheme(), lit = state === 'do', loud = lit || state === 'tell', was = useRef<string>(null), wide = useWindowDimensions().width > 350, times = useTextSize('h3'), h = Math.round(size.now * times);
  const text = [...children].length > NOW_MOST ? [...children].slice(0, NOW_MOST - 1).join('') + '…' : children;
  useEffect(() => { if (lit && was.current !== 'do' && !hush) feel('turn'); was.current = state; }, [state]);
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text); }, [text]);
  return (
    <View accessibilityLiveRegion="polite" testID="now" style={{ height: h, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: over ? space.near : 0, borderRadius: radius.btn, backgroundColor: over ? loud ? `${c.surf}F2` : `${c.surf}D9` : undefined }}>
      {lit ? <View style={{ width: 5, height: 26, borderRadius: 3, backgroundColor: c.ring }} /> : loud ? null : <Icon name={SIGN[state]} size={20} tone="mut" />}
      <View style={{ flex: 1 }}><Say kind={!loud ? 'body' : text.length < (wide ? 27 : 22) ? 'h2' : 'h3'} accessibilityRole="text" lines={sub ? 1 : 2} most={sub ? 1.2 : 1.4}>{text}</Say>{sub ? <Say kind="meta" tone="mut" num lines={1} most={1.1}>{sub}</Say> : null}</View>
      {who?.length && times < 1.2 ? <Faces of={who} size={26} most={3} /> : null}
    </View>
  );
}
