import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View, type TextInputInstance } from 'react-native';
import { session } from '../net';
import { useCloud, whyOf, type Someone } from '../net/cloud';
import { tidy } from '../net/derive';
import { lookOf } from '../net/family';
import { readFamily } from '../net/invite';
import { me, setMe } from '../net/me';
import { Btn, Card, Empty, Face, Field, Icon, Link, Row, Say, space, toast, useTheme } from '../ui';
import { useT } from '../words';
import { digits } from '../net/invite';
import * as words from './profile.words';

/** Signing in, step by step: which one are you, then your PIN. `onDone(true)` when their picture is from version 1 and a new one is worth choosing. */
export function SignIn({ onDone }: { onDone(look: boolean): void }) {
  const c = useCloud(), { t } = useT(words), { color } = useTheme(), my = me(), [list, setList] = useState(c.known), [state, setState] = useState<'load' | 'ok' | 'off'>('load'), [who, setWho] = useState<(Someone & { fresh?: boolean }) | null>(null);
  const load = () => { setState('load'); return c.people().then(l => { setList(l); setState('ok'); }, () => setState('off')); };
  useEffect(() => { if (c.fam) void load(); }, [c.fam]);
  if (!c.fam) return <NoKey />;
  if (who) return <Pin who={who} back={() => setWho(null)} onDone={onDone} />;
  const mine = my.name ? list.find(p => tidy(p.name) === tidy(my.name)) : undefined, rest = [...list].filter(p => p !== mine).sort((a, b) => a.name.localeCompare(b.name));
  if (!list.length && state === 'load') return <View style={{ alignItems: 'center', gap: space.gap, paddingVertical: space.group }}><ActivityIndicator color={color.acc} /><Say tone="mut">{t('in.load')}</Say></View>;
  if (!list.length && state === 'off') return <Empty icon="warn" title={t('e.offline')} act={t('again')} onAct={load} />;
  return (
    <View style={{ gap: space.mid }}>
      <Say tone="mut">{t('in.who')}</Say>
      <Card rows>
        {[...(mine ? [mine] : []), ...rest].map(p => <Row key={p.name} start={<Face p={lookOf(p.name, p.av)} size={40} />} title={p.name} more onPress={() => setWho(p)} />)}
        {!mine && <Row start={<View style={{ width: 40, alignItems: 'center' }}><Icon name="plus" tone="acc" /></View>} title={my.name ? t('in.newas', { name: my.name }) : t('in.new')} more onPress={() => setWho({ name: my.name, av: my.av, fresh: true })} />}
      </Card>
    </View>
  );
}

function Pin({ who, back, onDone }: { who: Someone & { fresh?: boolean }; back(): void; onDone(look: boolean): void }) {
  const c = useCloud(), { t } = useT(words), { color } = useTheme(), [name, setName] = useState(who.name), [pin, setPin] = useState(''), [bad, setBad] = useState<'' | 'name' | 'short' | 'e.pin' | 'e.taken' | 'e.wait' | 'e.offline' | 'e.other'>(''), [busy, setBusy] = useState(false), box = useRef<TextInputInstance>(null), nameBox = useRef<TextInputInstance>(null);
  const go = async (p = pin) => {
    const n = name.replace(/\s+/g, ' ').trim(); if (busy) return; if (!n) { setBad('name'); return nameBox.current?.focus(); } if (p.length < 4) { setBad('short'); return box.current?.focus(); }
    setBusy(true); setBad('');
    try {
      const old = !who.fresh && who.av < 200, my = me(); if (!my.name && !old && !who.fresh) setMe({ av: who.av });
      await (who.fresh ? c.signUp(n, me().av, p) : c.signIn(n, me().av, p));
      setMe({ name: n }); if (session.mode && session.joined) session.update(me()); toast(t('welcome', { name: n }), 'tick'); onDone(old);
    } catch (e) { const w = whyOf(e); setBad(`e.${w}`); setPin(''); setBusy(false); if (w === 'pin') setTimeout(() => box.current?.focus(), 50); }
  };
  const nameBad = bad === 'name' ? t('name.bad') : bad === 'e.taken' ? t('e.taken', { name: name.trim() }) : undefined, pinBad = bad === 'short' ? t('pin.short') : bad && !nameBad ? t(bad as 'e.pin') : undefined;
  return (
    <View style={{ gap: space.group }}>
      {who.fresh ? <Field ref={nameBox} label={t('name')} value={name} onChangeText={s => { setName([...s].slice(0, 16).join('')); setBad(''); }} bad={nameBad} autoCapitalize="words" autoComplete="given-name" />
        : <View style={{ alignItems: 'center', gap: space.gap }}><Face p={lookOf(who.name, who.av)} size={88} ring /><Say kind="h2" center>{t('in.hi', { name: who.name })}</Say></View>}
      <Field ref={box} code label={t(who.fresh ? 'pin.new' : 'pin')} hint={t(who.fresh ? 'pin.newb' : 'pin.same')} value={pin} bad={pinBad} editable={!busy} autoFocus={!who.fresh || !!who.name} secureTextEntry={!who.fresh}
        onChangeText={s => { const d = digits(s).slice(0, 4); setPin(d); setBad(''); if (d.length === 4 && d !== pin && !who.fresh) void go(d); }} onSubmitEditing={() => void go()} />
      {busy ? <View accessibilityLiveRegion="polite" style={{ minHeight: 108, alignItems: 'center', justifyContent: 'center', gap: space.small }}><ActivityIndicator color={color.acc} /><Say tone="mut">{t('in.busy')}</Say></View>
        : <View style={{ gap: space.small }}><Btn onPress={() => go()}>{t(who.fresh ? 'join' : 'in.go')}</Btn><Link center onPress={back}>{t(who.fresh ? 'goback' : 'other')}</Link></View>}
    </View>
  );
}

/** The one thing nobody can do from inside the app: this phone has to be given the family's key. */
function NoKey() {
  const c = useCloud(), { t } = useT(words), [bad, setBad] = useState(false);
  const paste = async () => { const f = readFamily(await Clipboard.getStringAsync().catch(() => '')); if (f && c.adopt(f)) toast(t('key.ok'), 'tick'); else setBad(true); };
  return <View style={{ gap: space.gap }}><Empty icon="key" title={t('key.t')} act={t('key.paste')} onAct={paste}>{t('key.b')}</Empty>{bad && <Say tone="bad" center accessibilityLiveRegion="polite">{t('key.no')}</Say>}</View>;
}
