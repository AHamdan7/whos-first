import { FontDisplay, type FontSource } from 'expo-font';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';

// On the web, letters show at once in the phone's own font and change when Figtree arrives, instead of being invisible meanwhile.
const soon = (uri: number | string): FontSource => ({ uri, display: FontDisplay.SWAP });
export const FONTS: Record<string, FontSource> = {
  Figtree_400Regular: soon(Figtree_400Regular), Figtree_500Medium: soon(Figtree_500Medium),
  Figtree_600SemiBold: soon(Figtree_600SemiBold), Figtree_700Bold: soon(Figtree_700Bold),
};
/** Weights are chosen by font name, never by `fontWeight`: Android smears it otherwise. */
export const font = { 400: 'Figtree_400Regular', 500: 'Figtree_500Medium', 600: 'Figtree_600SemiBold', 700: 'Figtree_700Bold' } as const;
