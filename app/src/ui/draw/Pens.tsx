import { View } from 'react-native';
import { RUBBER } from '../../rules/ink.js';
import { useT } from '../../words';
import { Icon } from '../Icon';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { INK, PAPER_LINE } from './look';
import * as words from './words';

/** Ten colours, the rubber and three sizes, in two rows. `plain`: only the colours. */
export function Pens({ c, w, setC, setW, plain, few, off }: { c: number; w?: number; setC(n: number): void; setW?(n: number): void; plain?: boolean; /** One row: six colours and the rubber, where the paper needs the room. */ few?: boolean; off?: boolean }) {
  const { color: k } = useTheme(), { t } = useT(words), row = plain ? 5 : 7, cells = plain ? [...Array(10).keys()] : few ? [0, 1, 3, 4, 6, 9, RUBBER] : [0, 1, 2, 3, 4, RUBBER, -1, 5, 6, 7, 8, 9, -2, -3], name = (n: number) => t((n < 0 ? `w${-n - 1}` : `c${n}`) as keyof typeof words.en);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('pens')} style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8, opacity: off ? .4 : 1, pointerEvents: off ? 'none' : 'auto' }}>{cells.map(n => {
      const on = n < 0 ? w === -n - 1 : c === n, d = n < 0 ? [7, 13, 22][-n - 1] : 30;
      return <Press key={n} again role="radio" state={{ checked: on }} label={name(n)} onPress={() => n < 0 ? setW?.(-n - 1) : setC(n)} style={{ width: `${100 / row}%` }} look={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: on ? k.ring : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {n === RUBBER ? <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: k.surf2, alignItems: 'center', justifyContent: 'center' }}><Icon name="rubber" size={18} /></View>
            : <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: n < 0 ? k.ink : INK[n], borderWidth: n < 0 ? 0 : 1, borderColor: PAPER_LINE }} />}
        </View>
      </Press>; })}</View>
  );
}
