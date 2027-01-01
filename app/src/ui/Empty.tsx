import { View } from 'react-native';
import { Btn } from './Btn';
import { Icon, type IconName } from './Icon';
import { Say } from './Say';
import { space, useTheme } from './theme';

/** When there's nothing to show yet, or something didn't work: what it is, and the one thing to do about it. Never leave a blank screen. */
export function Empty({ icon, title, children, act, onAct }: { icon: IconName; title: string; children?: string; act?: string; onAct?(): unknown }) {
  const { color: c } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: space.gap, paddingVertical: space.group, paddingHorizontal: space.small }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.surf2, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={28} tone="acc" /></View>
      <Say kind="h2" center>{title}</Say>{children ? <Say tone="mut" center>{children}</Say> : null}
      {act && <View style={{ alignSelf: 'stretch', marginTop: space.small }}><Btn kind="quiet" onPress={onAct}>{act}</Btn></View>}
    </View>
  );
}
