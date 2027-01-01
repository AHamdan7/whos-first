import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { feel } from './feel';
import { Ease } from './Ease';
import { time } from './theme/motion';

const web = Platform.OS === 'web';
let last = 0;       // when anything guarded was last pressed: the second tap of a double tap often lands on the next screen's button
export type PressProps = {
  onPress?(): unknown; off?: boolean; label?: string; hint?: string; role?: AccessibilityRole; /** Whether it's chosen: `checked` for switches, boxes and one-of-many, `selected` for tabs and chips. */ state?: { checked?: boolean; selected?: boolean };
  /** Let quick taps through: for plus and minus, switches and choices. */ again?: boolean;
  /** The part you touch. */ style?: StyleProp<ViewStyle>; /** The part you see, which gives a little. */ look?: StyleProp<ViewStyle>;
  still?: boolean; children?: ReactNode | ((s: { pressed: boolean; busy: boolean }) => ReactNode);
};
/** What every button is made of. Gives a little when pressed, and can't be pressed twice by accident: not within half a second, nor while what it started is still going on. */
export function Press({ onPress, off, label, hint, role = 'button', state, again, style, look, still, children }: PressProps) {
  const mine = useRef(0), here = useRef(true), [busy, setBusy] = useState(false);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const press = () => {
    const t = Date.now(); if (!onPress || busy || (!again && (t - mine.current < 500 || t - last < 250))) return;
    mine.current = t; if (!again) last = t;
    feel('tap'); const going = onPress();
    if (going instanceof Promise) { setBusy(true); going.catch(() => {}).then(() => { if (here.current) setBusy(false); }); }
  };
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={label} accessibilityHint={hint} aria-disabled={!!off} aria-busy={busy} aria-checked={state?.checked} aria-selected={state?.selected} {...(web && role === 'button' ? { 'aria-pressed': state?.selected, 'aria-selected': undefined } : null)} disabled={off} onPress={press} style={style}>
      {({ pressed }) => <Ease to={{ scale: pressed && !still ? .97 : 1 }} ms={time.press} style={look}>{typeof children === 'function' ? children({ pressed, busy }) : children}</Ease>}
    </Pressable>
  );
}
