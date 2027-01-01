import { ActivityIndicator, View } from 'react-native';
import { useT } from '../words';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Say } from './Say';
import { radius, size, space, useTheme } from './theme';

type BtnProps = {
  children: string; onPress?(): unknown; kind?: 'main' | 'quiet' | 'danger'; icon?: IconName;
  /** For use in a hurry. */ big?: boolean; /** As wide as its words, not the page. */ fit?: boolean;
  off?: boolean; /** Why it can't be pressed. Say so whenever it's off. */ why?: string; again?: boolean;
};
/** A button with words. One `main` on a screen: the thing to do. The others are `quiet`. `danger` is for what can't be undone.
 *  If `onPress` returns a promise, the button waits for it. */
export function Btn({ children, onPress, kind = 'main', icon, big, fit, off, why, again }: BtnProps) {
  const { color: c } = useTheme(), { t } = useT(), tone = off ? 'mut' : kind === 'main' ? 'ctai' : kind === 'danger' ? 'bad' : 'ink', h = big ? size.btnBig : size.btn;
  return (
    <View style={{ alignSelf: fit ? 'flex-start' : 'stretch', gap: space.small }}>
      <Press onPress={onPress} off={off} again={again} hint={off ? why : undefined}
        look={{ minHeight: h, borderRadius: h / 2, paddingHorizontal: space.group, paddingVertical: space.small, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: kind === 'main' && !off ? c.cta : c.surf2 }}>
        {({ busy }) => <>
          {busy ? <ActivityIndicator size="small" color={c[tone]} accessibilityLabel={t('busy')} /> : icon ? <Icon name={icon} tone={tone} /> : null}
          <Say kind={big ? 'h2' : 'button'} accessibilityRole={undefined} tone={tone} center style={{ flexShrink: 1 }}>{children}</Say>
        </>}
      </Press>
      {off && why ? <Say kind="meta" tone="mut" center>{why}</Say> : null}
    </View>
  );
}

/** Words to tap, for what's there but shouldn't draw the eye. Never the thing to do now. */
export function Link({ children, icon, onPress, tone = 'acc', center }: { children: string; icon?: IconName; onPress?(): unknown; tone?: 'acc' | 'bad' | 'mut'; center?: boolean }) {
  return <Press onPress={onPress} style={{ alignSelf: center ? 'center' : 'flex-start' }} look={{ minHeight: size.tap, minWidth: size.tap, flexDirection: 'row', alignItems: 'center', gap: space.small, paddingVertical: space.small }}>{icon && <Icon name={icon} size={18} tone={tone} />}<Say bold tone={tone} style={{ flexShrink: 1 }}>{children}</Say></Press>;
}

/** A round button with only a drawing: back, close, menu, share. `label` is read aloud, so it's required. */
export function Round({ icon, label, onPress, plain, again, off }: { icon: IconName; label: string; onPress?(): unknown; plain?: boolean; again?: boolean; off?: boolean }) {
  const { color: c } = useTheme();
  return (
    <Press onPress={onPress} label={label} again={again} off={off}
      look={{ width: size.tap, height: size.tap, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: plain ? undefined : c.surf, borderWidth: plain ? 0 : 1, borderColor: c.line }}>
      <View style={{ opacity: off ? .4 : 1 }}><Icon name={icon} /></View>
    </Press>
  );
}
