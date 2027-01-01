import type { ReactNode } from 'react';
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useT } from '../words';

/** Turns the layout round for Arabic: rows run from the right, `start` and `end` change sides. It's round the whole app, and round every sheet.
 *  `scene` keeps what's inside from turning: a bowling lane, a map or a hand of cards is the same in every language. */
export function Way({ scene, style, children, ...rest }: { scene?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode } & ViewProps) {
  const { rtl } = useT(), way = rtl && !scene ? 'rtl' as const : 'ltr' as const;
  return <View {...rest} {...(Platform.OS === 'web' ? { dir: way } : null)} style={[Platform.OS === 'web' ? null : { direction: way }, style]}>{children}</View>;
}
