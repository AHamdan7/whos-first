import { useEffect, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ease } from './Ease';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Say } from './Say';
import { radius, size, space, time, useTheme } from './theme';
import { through } from './through';

type Note = { n: number; text: string; icon?: IconName }; let now: Note | null = null, count = 0; const ears = new Set<() => void>();
const tell = (t: Note | null) => { now = t; ears.forEach(f => f()); };
/** A short word that something happened: "Copied", "Omar is back". It goes by itself in three seconds, so never put anything there that must be read or answered.
 *  On a phone an open sheet covers it: close the sheet first. */
export const toast = (text: string, icon?: IconName) => { tell({ n: ++count, text, icon }); if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text); };

/** Where toasts appear. Once, round everything, in App. */
export function Toasts() {
  const t = useSyncExternalStore(f => { ears.add(f); return () => { ears.delete(f); }; }, () => now, () => null), { top } = useSafeAreaInsets(), { color: c } = useTheme(), [off, setOff] = useState(0);
  useEffect(() => { if (!t) return; const w = setTimeout(() => setOff(t.n), time.toast + t.text.length * 25); return () => clearTimeout(w); }, [t]);
  return (
    <View accessibilityLiveRegion="polite" style={[{ position: 'absolute', top: top + space.small, start: space.near, end: space.near, alignItems: 'center' }, through]}>
      {t && <Ease key={t.n} from={{ opacity: 0, y: -24 }} to={off === t.n ? { opacity: 0, y: -24 } : {}} onDone={() => { if (off === t.n && now === t) tell(null); }}>
        <Press again onPress={() => setOff(t.n)} look={{ minHeight: size.tap, maxWidth: size.page - 40, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.btn, backgroundColor: c.surf2, borderWidth: 1, borderColor: c.line }}>
          {t.icon && <Icon name={t.icon} size={18} tone={t.icon === 'tick' ? 'ok' : t.icon === 'warn' ? 'bad' : 'ink'} />}<Say bold style={{ flexShrink: 1 }}>{t.text}</Say>
        </Press>
      </Ease>}
    </View>
  );
}
