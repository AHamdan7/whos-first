import { useWindowDimensions } from 'react-native';
import { usePrefs } from './prefs';
import { type, type Kind } from './theme/tokens';

/** How much bigger this person wants text. Text grows by itself on a phone; this is for things that must grow with it, like the height of a bar. */
export const useTextSize = (kind: Kind = 'body') => Math.min(useWindowDimensions().fontScale * usePrefs().text, type[kind][4]);
/** What our own sizes are multiplied by. In the app React Native then makes text bigger by itself, as the phone asks, so here it's only what they chose in Layali. On the website it's both (textSize.web.ts). */
export const useWebText = (kind: Kind, most: number = type[kind][4]) => { const phone = useWindowDimensions().fontScale; return Math.max(1, Math.min(usePrefs().text, most / Math.min(phone, most))); };
