import { createContext, createElement, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { usePrefs, type Lounge } from '../prefs';
import { colours, type Colours } from './palette';

export type { Colours } from './palette';
export { CARD, LINES, ON_PEOPLE, PEOPLE, seen, SIGNS } from './palette';
export { ease, spring, time, useCalm } from './motion';
export { radius, size, space, type } from './tokens';

type Theme = { color: Colours; dark: boolean; lounge: Lounge };
const Other = createContext<{ lounge?: Lounge; dark?: boolean } | null>(null);

/** The colours to draw with, in this person's lounge and light. Everything that uses it changes at once when they choose another. */
export function useTheme(): Theme {
  const phone = useColorScheme() !== 'light', { lounge, light } = usePrefs(), other = useContext(Other);
  const dark = other?.dark ?? (light === 'auto' ? phone : light === 'dark'), mine = other?.lounge ?? lounge;
  return useMemo(() => ({ color: colours(mine, dark), dark, lounge: mine }), [mine, dark]);
}
/** Shows what's inside it in another lounge or light: for previews, and the gallery. */
export const Look = ({ lounge, dark, children }: { lounge?: Lounge; dark?: boolean; children: ReactNode }) =>
  createElement(Other.Provider, { value: useMemo(() => ({ lounge, dark }), [lounge, dark]) }, children);
