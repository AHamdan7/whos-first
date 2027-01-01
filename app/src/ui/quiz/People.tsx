import { View } from 'react-native';
import { Ease } from '../Ease';
import { Face, type Person } from '../Face';
import { Press } from '../Press';
import { Say } from '../Say';
import { space, useTheme } from '../theme';
import { useLow } from './Question';

/** "Who is most likely to…": everyone's face, to choose one. */
export function People({ of, at, onPick, label, big }: { /** Larger, for someone standing back from their phone. */ big?: boolean; of: Person[]; at: number | null; onPick?(i: number): void; label: string }) {
  const { color: c } = useTheme(), low = useLow(), four = big ? of.length > 9 : of.length > 6 || of.length === 4;
  return <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: space.small }}>{of.map((p, i) => { const on = at === i; return (
    <Ease key={p.id ?? i} to={{ opacity: at !== null && !on ? .6 : 1 }} ms={220} style={{ width: four ? '25%' : '33.33%', paddingHorizontal: 3 }}>
      <Press again role="radio" off={!onPick} state={{ checked: on }} label={p.name} onPress={onPick && (() => onPick(i))} look={{ alignItems: 'center', gap: 6, paddingTop: 10, paddingBottom: 8, paddingHorizontal: 2, borderRadius: 20, backgroundColor: on ? c.cta : c.surf, borderWidth: 2, borderColor: on ? c.ring : c.line }}>
        <Face p={p} size={big ? four ? low ? 46 : 56 : low ? 62 : 76 : of.length === 4 ? 56 : four ? low ? 42 : 48 : 60} /><Say kind="body" bold tone={on ? 'ctai' : 'ink'} center lines={1} most={1}>{p.name}</Say>
      </Press>
    </Ease>); })}</View>;
}
