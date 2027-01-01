import { useWindowDimensions } from 'react-native';
import { type, type Kind } from './theme/tokens';

/** How much bigger this person wants text. Text grows by itself on a phone; this is for things that must grow with it, like the height of a bar. */
export const useTextSize = (kind: Kind = 'body') => Math.min(useWindowDimensions().fontScale, type[kind][4]);
/** In the app, React Native makes text bigger by itself. Only the website has to do it (textSize.web.ts). */
export const useWebText = (_kind: Kind) => 1;
