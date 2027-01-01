import { View } from 'react-native';
import { useSession } from '../net';
import { Btn, Ease, Icon, radius, Say, space, useTheme } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

/** Says so when something is wrong with the connection, and only then. In the lobby and above every game. */
export function RoomLine() {
  const s = useSession(), { t } = useT(words), { color: c } = useTheme(), name = s.master?.name ?? '', off = s.status === 'off';
  const text = s.mode === 'demo' ? '' : off ? t('line.off') : s.catching ? t('line.back') : s.quiet === 2 ? t('line.take', { name }) : s.quiet === 1 ? t('line.quiet', { name }) : '';
  if (!text) return null;
  return (
    <Ease from={{ opacity: 0 }} to={{}}><View accessibilityLiveRegion="polite" style={{ gap: space.small, padding: space.gap, borderRadius: radius.panel, backgroundColor: c.surf2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name={off ? 'warn' : 'clock'} size={18} /><Say bold style={{ flex: 1 }}>{text}</Say></View>
      {!off && !s.catching && s.quiet === 2 && <Btn kind="quiet" onPress={() => s.takeOver()}>{t('line.takeb')}</Btn>}
    </View></Ease>
  );
}
