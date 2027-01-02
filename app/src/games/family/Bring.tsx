import { useState } from 'react';
import { Linking, View } from 'react-native';
import { useSession } from '../../net';
import { openText } from '../../net/file';
import { readQuiz } from '../../net/invite';
import { draft, openFile, openWriter, ready, toBring, unready, type Quiz } from '../../net/quizbox';
import { SITE } from '../../net/session';
import type { About } from '../../net/types';
import { playable, unpack } from '../../rules/quizfile.js';
import { Btn, Card, Chip, Chips, Face, Field, Icon, Link, Say, space } from '../../ui';
import { useT } from '../../words';
import * as words from './bring.words';

/** On the game's page, for whoever is hosting: whose questions these are and how many, and how to get some. Never what's in them. */
export function Bring({ fun, close }: { fun: boolean; close(): void }) {
  const s = useSession(), S = s.S!, { t } = useT(words), at = fun ? S.votes : S.quiz, by = S.players.find(p => p.id === at?.by), own = s.owns(at), [paste, setPaste] = useState<string | null>(null), [note, setNote] = useState<'bad' | 'full' | 'here' | 'other.q' | 'other.v' | 'paste.no' | null>(null), alone = s.mode === 'demo';
  const take = (z: Quiz, f: boolean) => { s.useSent(z, f); setPaste(null); setNote(f === fun ? 'here' : f ? 'other.v' : 'other.q'); };
  const file = async () => { const x = await openText(); if (x === null) return; const r = x === 'bad' ? 'bad' : openFile(x); typeof r === 'string' ? setNote(r) : take(r.z, r.fun); };
  const typed = (v: string) => { setPaste(v); setNote(null); const q = readQuiz(v); if (!q) return v.trim().length > 12 ? setNote('paste.no') : undefined; Promise.resolve().then(() => unpack(q.data)).then(x => playable(x) as Quiz | null).catch(() => null).then(z => z ? take(z, q.fun) : setNote('paste.no')); };
  const ask = () => Linking.openURL('https://wa.me/?text=' + encodeURIComponent(t(fun ? 'msg.v' : 'msg') + '\n' + SITE + (fun ? '#votes' : '#write'))).catch(() => {});
  return (
    <View style={{ gap: space.gap }}>
      {at && <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}>{by ? <Face p={by} size={44} /> : <Icon name="edit" tone="acc" />}<View style={{ flex: 1, gap: 2 }}><Say kind="h3">{title(at, own, fun, t)}</Say><Say tone="mut">{[t('n', { n: at.n }), at.pics.length ? t('pics', { have: at.have, n: at.pics.length }) : '', at.two ? t('two') : '', at.done ? t('done') : ''].filter(Boolean).join(' · ')}</Say></View></View>}
      {at && !fun && !alone && (own ? <Say kind="meta" tone="mut">{t('out.you')}</Say> : by ? <Say kind="meta" tone="mut">{t('out', { name: by.name })}</Say> : null)}
      {!alone && <View style={{ gap: 4 }}><Say bold>{t(at ? 'again' : 'get')}</Say><Chips>{fun && !at && <Chip icon="smile" onPress={() => s.readyVotes()}>{t('made')}</Chip>}<Chip icon="chat" onPress={ask}>{t('ask')}</Chip><Chip icon="edit" onPress={() => { close(); openWriter(fun); }}>{t('self')}</Chip><Chip icon="file" onPress={file}>{t('file')}</Chip><Chip icon="link" on={paste !== null} onPress={() => { setNote(null); setPaste(paste === null ? '' : null); }}>{t('link')}</Chip></Chips></View>}
      {paste !== null && <Field label={t('paste')} value={paste} onChangeText={typed} placeholder="https://…" autoCapitalize="none" autoFocus bad={note === 'paste.no' ? t(note) : undefined} />}
      {note && note !== 'paste.no' && <Say bold tone={note === 'bad' || note === 'full' ? 'bad' : 'ink'} accessibilityLiveRegion="polite">{t(note)}</Say>}
    </View>
  );
}
const title = (at: About, own: boolean, fun: boolean, t: (k: keyof typeof words.en, v?: Record<string, string>) => string) => own ? t(fun ? 'mine.v' : 'mine') : at.name ? t(fun ? 'of.v' : 'of', { name: at.name }) : t(fun ? 'of.v0' : 'of.0');

/** In the lobby, for whoever wrote some on this phone: that the room has them, that their turn comes later, or that they aren't finished. */
export function Mine({ fun }: { fun: boolean }) {
  const s = useSession(), S = s.S!, { t } = useT(words), at = fun ? S.votes : S.quiz, own = s.owns(at); if (s.mode === 'demo') return null;
  if (at && own && !at.done) {
    const go = at.pics.length && at.have < at.pics.length && at.by === s.me && !s.isMaster;
    return <Card><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><Icon name="tick" tone="ok" /><View style={{ flex: 1, gap: 2 }}><Say kind="h3">{t(fun ? 'l.herev' : 'l.here')}</Say><Say tone="mut">{go ? t('pics.go', { have: at.have, n: at.pics.length }) : [t('n', { n: at.n }), fun ? '' : t('out.you')].filter(Boolean).join('. ')}</Say></View></View>{draft(fun) && <Link icon="edit" onPress={() => openWriter(fun)}>{t('change')}</Link>}</Card>;
  }
  const d = draft(fun); if (!d || d.played) return null;
  const left = unready(d.list).length, z = ready(fun); if (!left && !z) return null;
  if (toBring(fun)) return at && !at.done ? <Card><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap }}><Icon name="clock" tone="mut" /><Say style={{ flex: 1 }}>{at.name ? t(fun ? 'l.nextv' : 'l.next', { name: at.name }) : t(fun ? 'l.nextv0' : 'l.next0')}</Say></View></Card> : null;
  return <Card><Say kind="h3">{t(fun ? 'l.halfv' : 'l.half')}</Say>{z && <Say tone="mut">{t('l.ready', { n: z.list.length })}</Say>}<Btn kind="quiet" icon="edit" onPress={() => openWriter(fun)}>{t('finish')}</Btn>{z && (!at || at.done) ? <Link center onPress={() => s.giveQuiz(z, fun)}>{t('asis')}</Link> : null}</Card>;
}
