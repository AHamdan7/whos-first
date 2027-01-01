import type { ReactNode } from 'react';
import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { useTheme, type Colours } from './theme';
import { hasArabic, letters } from './theme/fonts';
import { type, type Kind } from './theme/tokens';
import { useWebText } from './textSize';

const flat = (c: ReactNode): string => Array.isArray(c) ? c.map(flat).join('') : typeof c === 'string' || typeof c === 'number' ? String(c) : '';
const HEADS: Kind[] = ['hero', 'ask', 'h1', 'h2'];
export type SayProps = Omit<TextProps, 'style'> & { kind?: Kind; tone?: keyof Colours; num?: boolean; bold?: boolean; center?: boolean; lines?: number; /** The most it may grow when someone likes large text, where there's little room. */ most?: number; style?: StyleProp<TextStyle> };

/** All text. `kind` says what it is, never how big; `tone` is a colour's name; `num` keeps digits the same width so they don't jump; `bold` is for the small kinds. */
export function Say({ kind = 'body', tone = 'ink', num, bold, center, lines, most = type[kind][4], style, children, ...rest }: SayProps) {
  const { color } = useTheme(), times = Math.min(useWebText(kind), most);
  return (       // a code stays on one line, and is fenced off or its two halves would change places in Arabic
    <Text {...(HEADS.includes(kind) ? { accessibilityRole: 'header' } : null)} {...rest} numberOfLines={lines} maxFontSizeMultiplier={most}
      style={[letters(kind, hasArabic(flat(children)), times, bold), { color: color[tone], textAlign: center ? 'center' : 'start' }, num && { fontVariant: ['tabular-nums'] }, style]}>
      {kind === 'code' ? `\u2066${flat(children).replace(/ /g, '\u00A0')}\u2069` : children}
    </Text>
  );
}
