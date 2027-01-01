import { useColorScheme } from 'react-native';
import { LOUNGES, theme } from './colours.js';

export type Colours = Record<
  'bg' | 'surf' | 'surf2' | 'ink' | 'mut' | 'cta' | 'ctai' | 'acc' | 'glow' | 'ring' | 'line' | 'table' | 'lit' | 'arrow' | 'backc' | 'trim' | 'mk1' | 'mk2' | 'mk3', string>;

/** The colours for this phone. For now always the lounge everyone starts with; task 03 adds the person's own. */
export function useTheme(): { color: Colours; dark: boolean } {
  const dark = useColorScheme() !== 'light';
  return { color: theme(LOUNGES[0], dark ? 'dark' : 'light') as Colours, dark };
}
