import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { sendFile } from '../net/file';
import { asFile, pictures, type Quiz } from '../net/quizbox';
import { SITE } from '../net/session';
import { pack } from '../rules/quizfile.js';
import { Btn, Field, Link, Say, space, toast } from '../ui';
import { useT } from '../words';
import * as words from './writer.words';
import type { Work } from './WriterDraft';

const LONG = 3500;       // longer links are cut short on their way through WhatsApp
/** One button, and one line that says how it travels. */
export function Send({ w, z, fun, left }: { w: Work; z: Quiz; fun: boolean; /** How many aren't finished. */ left: number }) {
  const { t } = useT(words), [link, setLink] = useState(''), [end, setEnd] = useState<'send.saved' | 'send.no' | null>(null), [asked] = useState(!w.d.name.trim()), pic = pictures(z).length > 0, long = link.length > LONG, file = pic || long, off = !w.d.name.trim() || !file && !link;
  useEffect(() => { let on = true; if (!pic) pack(z).then(s => { if (on) setLink(`${SITE}#${fun ? 'votes' : 'quiz'}-${s}`); }); return () => { on = false; }; }, [w.d]);
  const text = t(fun ? 'msg.v' : 'msg.q', { n: z.list.length }) + '\n' + link, copy = () => Clipboard.setStringAsync(text).then(() => toast(t('send.copied'), 'tick'));
  const go = async () => { if (!file) return Linking.openURL('https://wa.me/?text=' + encodeURIComponent(text)).catch(copy); const r = await sendFile(fun ? 'family-votes.txt' : 'family-quiz.txt', asFile(z, fun)); setEnd(r === 'saved' ? 'send.saved' : r === 'no' ? 'send.no' : null); };
  return (
    <>
      <View style={{ gap: 4 }}><Say kind="h3">{t('n', { n: z.list.length })}</Say>{left > 0 && <Say tone="mut">{t('send.left', { n: left })}</Say>}</View>
      {asked && <Field label={t('name')} hint={t('name.h')} value={w.d.name} maxLength={16} onChangeText={w.name} autoComplete="name" />}
      <Say>{t('send.here')}</Say>
      <View style={{ gap: space.gap }}><Say bold>{t('send.else')}</Say><Btn icon={file ? 'file' : 'chat'} off={off} onPress={go}>{t(file ? 'send.file' : 'send.wa')}</Btn><Say tone="mut" center>{t(pic ? 'send.fileb' : long ? 'send.fileb2' : 'send.link')}</Say>{!file && <Link center icon="copy" onPress={copy}>{t('send.copy')}</Link>}{end && <Say bold center tone={end === 'send.no' ? 'bad' : 'ink'} accessibilityLiveRegion="polite">{t(end)}</Say>}</View>
    </>
  );
}
