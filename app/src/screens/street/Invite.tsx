import * as Clipboard from 'expo-clipboard';
import { Linking, Platform, Share, View } from 'react-native';
import { session } from '../../net';
import { linkOf, type GroupCard } from '../../net/groups';
import { Btn, Link, Say, space, toast } from '../../ui';
import { QR } from '../../ui/QR';
import { useT } from '../../words';
import * as words from './words';

/** The group's link, which never changes: WhatsApp, the square, a copy, and the digits to read out. The square has the short one, so that a camera finds it easily. */
export function Invite({ code, link, small, g = session.S?.grp }: { code: string; link: string; /** In the lobby, before anyone has come. */ small?: boolean; g?: GroupCard }) {
  const { t } = useT(words), kept = !!g && g.kind !== 'tonight', text = kept ? t('inv.msg', { link, group: g.name }) : t('inv.msg1', { link }), can = Platform.OS !== 'web' || !!(navigator as { share?: unknown }).share;
  const copy = () => Clipboard.setStringAsync(text).then(() => toast(t('inv.copied'), 'tick')), send = () => Linking.openURL('https://wa.me/?text=' + encodeURIComponent(text)).catch(copy);
  const square = <View style={{ gap: space.gap, alignItems: 'center' }}><QR text={g ? linkOf(g, true) : link} size={small ? 156 : 200} label={t('inv.qr')} /><Say tone="mut" center>{t('inv.scan')}</Say></View>;
  return (
    <View style={{ gap: space.mid }}>
      <View style={{ gap: 4 }}>{kept && <Say kind="h3">{t('inv.t')}</Say>}<Say tone="mut">{t(kept ? 'inv.b' : 'inv.tb')}</Say></View>
      <Btn icon="chat" onPress={send}>{t('inv.wa')}</Btn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}><Link icon="copy" onPress={copy}>{t('inv.copy')}</Link>{can && <Link icon="share" onPress={() => Share.share({ message: text }).catch(() => {})}>{t('inv.more')}</Link>}</View>
      {square}
      <View style={{ alignItems: 'center' }}><Say kind="meta" tone="mut">{t('inv.read')}</Say><Say kind="code" num center>{`${code.slice(0, 3)} ${code.slice(3)}`}</Say></View>
    </View>
  );
}
