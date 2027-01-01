import { View } from 'react-native';
import { Say, useTheme } from '../../ui';
import { useT } from '../../words';
import * as words from './words';

/** A place for each letter, in the word's own direction, with the letters given away so far. `w` has "_" for a letter nobody knows yet. */
export function Blanks({ w, lang, small }: { w: string; lang: 'en' | 'ar'; small?: boolean }) {
  const { color: c } = useTheme(), { t } = useT(words), all = [...w], n = all.filter(x => x !== ' ').length, wide = small ? 9 : all.length > 9 ? 16 : 20, tall = small ? 16 : 28;
  return <View accessible accessibilityLabel={t('letters', { n })} style={{ flexDirection: 'row', direction: lang === 'ar' ? 'rtl' : 'ltr', flexWrap: 'wrap', gap: small ? 3 : 5 }}>{all.map((x, i) => x === ' ' ? <View key={i} style={{ width: small ? 4 : 8 }} /> : <View key={i} style={{ width: wide, height: tall, borderBottomWidth: small ? 2 : 3, borderColor: c.mut, opacity: small ? .7 : 1, alignItems: 'center', justifyContent: 'flex-end' }}>{x !== '_' && <Say kind={small ? 'meta' : 'h3'} bold most={1} tone={small ? 'mut' : 'ink'} center style={{ marginHorizontal: -4 }}>{x}</Say>}</View>)}</View>;
}
