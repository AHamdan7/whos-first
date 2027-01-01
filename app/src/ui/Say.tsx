import type { ReactNode } from 'react';
import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { useT } from '../words';
import { useTheme, type Colours } from './theme';
import { hasArabic, letters } from './theme/fonts';
import { type, type Kind } from './theme/tokens';
import { useWebText } from './textSize';

const flat = (c: ReactNode): string => Array.isArray(c) ? c.map(flat).join('') : typeof c === 'string' || typeof c === 'number' ? String(c) : '';
const HEADS: Kind[] = ['hero', 'ask', 'h1', 'h2'];
const EVEN = Platform.OS === 'web' ? { textWrapStyle: 'balance' } as unknown as TextStyle : null, TIDY = Platform.OS === 'web' ? { textWrapStyle: 'pretty' } as unknown as TextStyle : null;       // never one word alone on the last line
export type SayProps = Omit<TextProps, 'style'> & { kind?: Kind; tone?: keyof Colours; num?: boolean; bold?: boolean; center?: boolean; lines?: number; /** The most it may grow when someone likes large text, where there's little room. */ most?: number; style?: StyleProp<TextStyle> };

/** All text. `kind` says what it is, never how big; `tone` is a colour's name; `num` keeps digits the same width so they don't jump; `bold` is for the small kinds. */
export function Say({ kind = 'body', tone = 'ink', num, bold, center, lines, most = type[kind][4], style, children, ...rest }: SayProps) {
  const { color } = useTheme(), { rtl } = useT(), times = useWebText(kind, most), text = flat(children), ours = text.includes('\u2068') ? rtl ? 'rtl' as const : 'ltr' as const : undefined;       // a line of ours with someone's name in the other alphabet runs our way, even when the name comes first
  return (       // a code stays on one line, and is fenced off or its two halves would change places in Arabic
    <Text {...(HEADS.includes(kind) ? { accessibilityRole: 'header' } : null)} {...rest} {...(ours && Platform.OS === 'web' ? { dir: ours } : null)} lineBreakStrategyIOS="push-out" numberOfLines={lines} maxFontSizeMultiplier={most}
      style={[letters(kind, hasArabic(text), times, bold), HEADS.includes(kind) || kind === 'h3' ? EVEN : TIDY, { color: color[tone], textAlign: center ? 'center' : 'start' }, num && { fontVariant: ['tabular-nums'] }, ours && Platform.OS !== 'web' ? { writingDirection: ours } : null, style]}>
      {kind === 'code' ? `\u2066${text.replace(/ /g, '\u00A0')}\u2069` : children}
    </Text>
  );
}
