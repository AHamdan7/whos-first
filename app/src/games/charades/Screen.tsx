import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { Player } from '../../net/types';
import { seatOf } from '../../rules/seats.js';
import { Btn, Face, Faces, feel, Link, Now, Say, space } from '../../ui';
import { Huge } from '../../ui/Huge';
import { Middle } from '../../ui/Middle';
import { Burst, Keys } from '../../ui/moves';
import { People } from '../../ui/quiz';
import { useLow } from '../../ui/quiz/Question';
import { useT } from '../../words';
import { Halves, Kind, NotNow, Sum } from '../acting';
import { one } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import * as words from './words';

export function Charades(p: GameProps) { const { g, me, role } = p; return g.step === 'sum' ? <Sum {...p} /> : g.up === me && role === 'player' ? g.step === 'ready' ? <Mine {...p} /> : <Act {...p} /> : <Crowd {...p} />; }
const sideOf = (g: GameProps['g'], L: 'en' | 'ar') => { const s = g.seats?.[seatOf(g.seats, g.up)]; return s && !g.all ? one(s.n, L) : null; };

/** You're next: a moment to stand up. */
function Mine({ g, S, me, act }: GameProps) {
  const { t, L } = useT(words), { who } = useWho(S, me), p = who(me)!, side = sideOf(g, L), low = useLow(), [gone, go] = useState(false);
  useEffect(() => { act({ l: L }, 'ready'); feel('turn'); }, [L]);
  return (
    <>
      <Now state="do">{t('now.up')}</Now>
      <Middle><Keys frames={[{ scale: .7, opacity: 0 }, { at: .6, scale: 1.05 }, {}]} ms={480}><Face p={p} size={low ? 80 : 128} ring="ring" /></Keys><Say kind="hero" center>{t('up')}</Say><Say kind="h3" tone="mut" center>{side ? `${t('up.b')} ${t('up.t', { side })}` : t('up.b')}</Say></Middle>
      <NotNow onNo={() => act({ no: 1 }, 'ready')}><Btn big off={gone} onPress={() => { go(true); act({ go: 1, l: L }, 'ready'); }}>{t('go')}</Btn></NotNow>
    </>
  );
}

/** The word, as large as it goes, and two large halves. Then everyone who may have said it. */
function Act({ g, S, me, mine, act }: GameProps) {
  const { t, L } = useT(words), side = seatOf(g.seats, me), may = S.players.filter(p => p.on && p.id !== me && !g.sit.includes(p.id) && (!g.seats || g.all || seatOf(g.seats, p.id) === side)), [ask, setAsk] = useState(0), [done, setDone] = useState(0), n = mine?.n ?? 0, late = g.step === 'late', i = L === 'ar' ? 1 : 0, w = mine?.w as [string, string] | undefined, was = useRef(n);
  useEffect(() => { if (n > was.current && was.current) feel('flip'); was.current = n; }, [n]);
  useEffect(() => { if (g.call) feel('bad'); }, [g.call]);
  const busy = !w || done === n, choosing = late || ask === n && n > 0 || !!mine?.wait && done !== n, send = (a: object) => act({ ...a, n }, 't');
  if (choosing && w) return (
    <>
      <Now state="do">{t(late ? 'now.late' : 'now.who')}</Now>
      <View style={{ flexShrink: 0, gap: 2 }}><Say kind="h2" center>{w[i]}</Say></View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}><People big of={may} at={null} label={t('who')} onPick={k => { setDone(n); setAsk(0); send({ by: may[k].id }); feel('good'); }} /></ScrollView>
      <Link center tone="mut" onPress={() => { setAsk(0); if (late) setDone(n); send({ oops: 1 }); }}>{t(late ? 'nobody' : 'oops')}</Link>
    </>
  );
  return (
    <>
      <Now state="do">{g.call ? t('now.talk', { n: g.call, of: g.need }) : t(g.out ? 'now.out' : 'now.act')}</Now>
      <View style={{ flex: 1, gap: space.gap }}><Kind k={g.k} />{w ? <Keys key={n} frames={[{ scale: .8, opacity: 0 }, { at: .7, scale: 1.03 }, {}]} ms={320} style={{ flex: 1 }}><Huge most={100} small={w[0] !== w[1] ? w[1 - i] : undefined}>{w[i]}</Huge></Keys> : <View style={{ flex: 1 }} />}</View>
      {mine?.back ? <Link center tone="mut" icon="undo" onPress={() => { setDone(n); send({ undo: 1 }); }}>{t('back')}</Link> : null}
      <Halves off={busy || g.paused} yes={t('got')} no={t('pass')} sub={t('left', { n: mine?.pass ?? 0 })} noOff={!mine?.pass} onYes={() => { if (may.length > 1) setAsk(n); else { setDone(n); feel('good'); } send({ got: 1 }); }} onNo={() => { setDone(n); send({ pass: 1 }); feel('flip'); }} />
    </>
  );
}

/** Everyone else: who's acting, what kind of word it is, and who has got one. */
function Crowd({ g, S, me, role, act }: GameProps) {
  const { t, L } = useT(words), { who, name } = useWho(S, me), p = who(g.up), hits = (g.hits ?? []) as (string | null)[], ready = g.step === 'ready', side = sideOf(g, L), low = useLow(), mine = !g.seats || g.all || seatOf(g.seats, me) === seatOf(g.seats, g.up), play = role === 'player', n = hits.length, last = who(hits.at(-1)), got = useRef(n), [said, setSaid] = useState(0), here = play && !ready;
  useEffect(() => { if (n > got.current) feel(hits.at(-1) === me ? 'win' : 'good'); got.current = n; }, [n]);
  return (
    <>
      {ready ? <Now state="wait" who={p && [p]}>{t('now.soon', { name: name(g.up) })}</Now> : g.step === 'late' ? <Now state="wait">{t('now.end')}</Now> : !play ? <Now state="watch">{t('now.watch', { name: name(g.up) })}</Now> : mine ? <Now state="do">{t('now.shout')}</Now> : <Now state="watch">{t('now.hush')}</Now>}
      <Middle>
        {p && <View><Face p={p} size={low ? here ? 76 : 104 : 150} ring="ring" />{n > 0 && <View key={n} style={{ position: 'absolute', left: '50%', top: '50%' }}><Burst far={120} n={12} /></View>}</View>}<Say kind="h1" center>{p?.name ?? ''}</Say>
        {ready ? null : <Kind k={g.k} />}
        <Say tone="mut" center>{g.out ? t('out') : side && !mine ? t('hush', { side }) : t('shout')}</Say>
      </Middle>
      <View style={{ minHeight: low ? 44 : 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{n > 0 && <>
        <Keys key={n} frames={[{ scale: .6 }, { at: .6, scale: 1.15 }, {}]} ms={380}><Say kind="h2" num tone="acc">{t('found', { n })}</Say></Keys><Faces of={[...new Set([last?.id, ...hits])].map(who).filter(Boolean) as Player[]} size={40} most={5} />
      </>}</View>
      {here && <View style={{ gap: 2 }}><Btn kind="quiet" icon={said === g.n ? 'tick' : 'mute'} off={said === g.n} onPress={() => { setSaid(g.n); act({ cheat: 1, n: g.n }, 'c'); feel('bad'); }}>{t('cheat')}</Btn><View style={{ minHeight: 20 }}>{g.call ? <Say kind="meta" tone="mut" center accessibilityLiveRegion="polite">{t('cheat.n', { n: g.call, of: g.need })}</Say> : null}</View></View>}
    </>
  );
}
