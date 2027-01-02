import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useT } from '../../words';
import { Street } from '../street/Street';
import * as words from './words';

/** The street, with its lights coming on one after another. */
export function FriendsOne() {
  const { t } = useT(words), [n, set] = useState(1), houses = [t('h.0'), t('h.1')];
  useEffect(() => { if (n > 3) return; const w = setTimeout(() => set(n + 1), 700); return () => clearTimeout(w); }, [n]);
  return <View aria-hidden importantForAccessibility="no-hide-descendants"><Street name="" houses={houses} of={[200, 204, 201, 206].map((av, i) => ({ id: String(av), name: '', av, h: houses[i % 2], on: i < n }))} /></View>;
}
