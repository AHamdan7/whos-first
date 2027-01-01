import { FontDisplay, type FontSource } from 'expo-font';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { Platform, type TextStyle } from 'react-native';
import { type, type Kind } from './tokens';

// On the web, letters show at once in the phone's own font and change when Figtree arrives, instead of being invisible meanwhile.
const soon = (uri: number | string): FontSource => ({ uri, display: FontDisplay.SWAP });
export const FONTS: Record<string, FontSource> = {
  Figtree_400Regular: soon(Figtree_400Regular), Figtree_500Medium: soon(Figtree_500Medium),
  Figtree_600SemiBold: soon(Figtree_600SemiBold), Figtree_700Bold: soon(Figtree_700Bold),
};
const web = Platform.OS === 'web', own = (name: string) => web ? `${name}, System` : name;
/** Weights are chosen by font name, never by `fontWeight`: Android smears it otherwise. */
export const font = { 400: own('Figtree_400Regular'), 500: own('Figtree_500Medium'), 600: own('Figtree_600SemiBold'), 700: own('Figtree_700Bold') } as const;

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
export const hasArabic = (s: string) => ARABIC.test(s);
/** The style for one kind of text. Arabic letters come from the phone itself, sit taller, and are never spaced out. `times` is the person's own text size, on the web. */
export function letters(kind: Kind, arabic: boolean, times = 1, bold = false): TextStyle {
  const [size, line, thin, spacing] = type[kind], weight = bold ? Math.max(thin, 600) as 600 | 700 : thin, fontSize = Math.round(size * times * 2) / 2;
  return arabic
    ? { ...(web ? { fontFamily: 'System' } : null), fontWeight: `${weight}`, fontSize, lineHeight: Math.round(Math.max(line, size * 1.4) * times), letterSpacing: 0 }
    : { fontFamily: font[weight], fontSize, lineHeight: Math.round(line * times), letterSpacing: spacing * times };
}
/** The first letter on a face without a picture. It fits the circle, so it doesn't follow the person's text size. */
export const onFace = (circle: number, arabic: boolean): TextStyle => ({ ...(arabic ? { ...(web ? { fontFamily: 'System' } : null), fontWeight: '600' } : { fontFamily: font[600] }), fontSize: Math.round(circle * .42), lineHeight: Math.round(circle * .62) });
/** One letter on a tile, as large as the tile. It doesn't follow the person's text size either. */
export const onTile = (d: number, arabic: boolean): TextStyle => ({ ...(arabic ? { ...(web ? { fontFamily: 'System' } : null), fontWeight: '700' } : { fontFamily: font[700] }), fontSize: Math.round(d * .56), lineHeight: Math.round(d * .9) });
/** A word on a small card, as large as it can be there, on one line or two: `w` and `h` are the room it has. Never above 17, and under 13 only for the longest words on the smallest phones. */
export function onWord(w: number, h: number, text: string, arabic: boolean): { style: TextStyle; lines: number } {
  const each = arabic ? .5 : .57, high = arabic ? 1.3 : 1.15, long = (x: string) => Math.max([...x].length + (x.match(/[mwMW]/g)?.length ?? 0) * .5, 3), parts = text.split(' ').map(long), one = Math.min(w / (long(text) * (arabic && parts.length > 1 ? .58 : each)), h / high), two = parts.length > 1 ? Math.min(w / (Math.max(...parts) * each), h / high / 2) : 0;
  const fontSize = Math.max(12, Math.min(17, Math.floor(Math.max(one, two) * 2) / 2)), lines = two > one && one < 17 ? 2 : 1;
  return { lines, style: { ...(arabic ? { ...(web ? { fontFamily: 'System' } : null), fontWeight: '600' } : { fontFamily: font[600] }), fontSize, lineHeight: Math.round(fontSize * high) } };
}
/** Room between the digits of a code being typed. */
export const codeGap: TextStyle = { letterSpacing: 6, fontVariant: ['tabular-nums'] };
