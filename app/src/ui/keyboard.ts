import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** Whether the keyboard is up, and how much of the page it covers without the page knowing. In the app that's nothing: `Screen` is moved up already. In a browser see keyboard.web.ts. */
export function useKeyboard(on = true) {
  const [up, set] = useState(false), ios = Platform.OS === 'ios';
  useEffect(() => { if (!on) return; const a = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => set(true)), b = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => set(false)); return () => { a.remove(); b.remove(); }; }, [on]);
  return { up, cover: 0 };
}
