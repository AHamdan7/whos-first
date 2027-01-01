import { useEffect, useState } from 'react';
import { AccessibilityInfo, Easing } from 'react-native';

/** How long things take, in ms. */
export const time = { press: 150, panel: 250, card: 350, deal: 95, cloth: 350, lap: 7000, toast: 3200 } as const;
/** For React Native's own Animated.spring: quick, with no wobble. */
export const spring = { stiffness: 320, damping: 30, mass: .9 } as const;
export const ease = { out: Easing.out(Easing.cubic), travel: Easing.bezier(.3, .7, .25, 1) };

/** True when the person has asked their phone for less movement: then nothing travels, it only fades. */
export function useCalm() {
  const [calm, set] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(set, () => {}); const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set); return () => sub?.remove(); }, []);
  return calm;
}
