import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { through } from './through';
import { useT } from '../words';
import { Icon } from './Icon';
import { Mark } from './Logo';
import { Press } from './Press';
import { Say } from './Say';
import { size, space, useTheme } from './theme';

export type Tab = 'rankings' | 'play' | 'me';
/** The bar at the bottom: Rankings, the logo (Play), Profile. Only outside a room; in one, nothing may lead away from the game. Goes in `Screen`'s `bar`. */
export function BottomBar({ at, go }: { at: Tab; go(to: Tab): void }) {
  const { color: c } = useTheme(), { t } = useT(), { bottom } = useSafeAreaInsets();
  const side = (k: 'rankings' | 'me') => { const on = at === k; return (
    <Press again role="tab" state={{ selected: on }} label={t(`nav.${k}`)} onPress={() => { if (!on) go(k); }} style={{ flex: 1 }} look={{ height: size.bar, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
      <Icon name={k === 'me' ? 'me' : 'rank'} size={22} tone={on ? 'ink' : 'mut'} /><Say kind="meta" bold={on} tone={on ? 'ink' : 'mut'} lines={1} maxFontSizeMultiplier={1.2}>{t(`nav.${k}`)}</Say>
    </Press>); };
  const lift = { boxShadow: `0px 10px 24px -12px ${c.shade}80` };
  return (
    <View style={[{ position: 'absolute', start: space.mid, end: space.mid, bottom: Math.max(bottom, 12) + 4, alignItems: 'center' }, through]}>
      <View accessibilityRole="tablist" style={[{ width: '100%', maxWidth: size.page - 32, height: size.bar, borderRadius: size.bar / 2, flexDirection: 'row', alignItems: 'center', backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }, lift]}>
        {side('rankings')}
        <Press again role="tab" state={{ selected: at === 'play' }} label={t('nav.play')} onPress={() => { if (at !== 'play') go('play'); }} style={{ marginTop: -22 }}
          look={[{ width: size.logo, height: size.logo, borderRadius: size.logo / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surf2, borderWidth: at === 'play' ? 2 : 1, borderColor: at === 'play' ? c.ring : c.line }, lift]}>
          <Mark size={42} c={c} />
        </Press>
        {side('me')}
      </View>
    </View>
  );
}
