import * as Clipboard from 'expo-clipboard';
import { Linking, Platform, Share, View } from 'react-native';
import { Btn, Link, Say, space, toast } from '../ui';
import { session } from '../net';
import { QR } from '../ui/QR';
import { useT } from '../words';
import * as words from './room.words';
import { Invite as GroupInvite } from './street/Invite';

/** Everything for getting people in. A group has one link for good; an evening with a code only has its own. */
export const Invite = (p: { code: string; link: string; small?: boolean }) => session.S?.grp ? <GroupInvite {...p} /> : <RoomInvite {...p} />;

/** WhatsApp, the square, a copy, and the digits to read out. */
function RoomInvite({ code, link, small }: { code: string; link: string; /** In the lobby, before anyone has come. */ small?: boolean }) {
  const { t } = useT(words), text = t('inv.msg', { link, code: `\u2066${code.slice(0, 3)}\u00A0${code.slice(3)}\u2069` }), can = Platform.OS !== 'web' || !!(navigator as { share?: unknown }).share;
  const copy = () => Clipboard.setStringAsync(text).then(() => toast(t('inv.copied'), 'tick'));
  const send = () => Linking.openURL('https://wa.me/?text=' + encodeURIComponent(text)).catch(copy);
  return (
    <View style={{ gap: space.mid }}>
      {!small && <View style={{ gap: space.gap, alignItems: 'center' }}><QR text={link} size={212} label={t('inv.qr')} /><Say tone="mut" center>{t('inv.scan')}</Say></View>}
      <View style={{ alignItems: 'center' }}><Say kind="meta" tone="mut">{small ? t('code') : t('inv.read')}</Say><Say kind="code" num center>{`${code.slice(0, 3)} ${code.slice(3)}`}</Say></View>
      <Btn icon="chat" onPress={send}>{t('inv.wa')}</Btn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.group }}><Link icon="copy" onPress={copy}>{t('inv.copy')}</Link>{can && <Link icon="share" onPress={() => Share.share({ message: text }).catch(() => {})}>{t('inv.more')}</Link>}</View>
      {small && <QR text={link} size={156} label={t('inv.qr')} />}
    </View>
  );
}
