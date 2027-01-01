import { View } from 'react-native';
import { Say, Seg, space } from '../ui';
import { useT } from '../words';
import type { Cfg } from './types';

/** One setting: what it is, and two to four choices. */
export const Choice = <K extends string | number>({ label, of, at, onPick }: { label: string; of: readonly { k: K; label: string }[]; at: K; onPick(k: K): void }) => <View style={{ gap: space.small }}><Say bold>{label}</Say><Seg label={label} of={of} at={at} onPick={k => onPick(k as K)} /></View>;
/** How many rounds. */
export function Rounds({ cfg, set, of, label }: { cfg: Cfg; set(c: Cfg): void; of: number[]; label?: string }) { const { t } = useT(); return <Choice label={label ?? t('rounds')} of={of.map(n => ({ k: n, label: String(n) }))} at={cfg.rounds} onPick={rounds => set({ ...cfg, rounds })} />; }
