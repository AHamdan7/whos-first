import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { store } from '../../net/store';
import { seatOf } from '../../rules/seats.js';
import { Btn, Face, feel, Icon, Link, Now, Press, radius, Say, space, useTheme } from '../../ui';
import { Big, Huge } from '../../ui/Huge';
import { Middle } from '../../ui/Middle';
import { Burst, Keys } from '../../ui/moves';
import { useLow } from '../../ui/quiz/Question';
import { useT } from '../../words';
import { Halves, Kind, Sum } from '../acting';
import { one } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Head } from './Head';
import { ask } from './motion';
import * as words from './words';

type Way = 'head' | 'call';
export function Forehead(p: GameProps) { const { g, me, role } = p; return g.step === 'sum' ? <Sum {...p} /> : g.up === me && role === 'player' ? <Guess {...p} /> : g.step === 'ready' ? <Soon {...p} /> : <Clues {...p} />; }

/** The seconds left, as they pass. Only for the sideways page: everywhere else the bar at the top shows them. */
function useLeft(g: GameProps['g'], now: () => number, on: boolean) { const at = () => Math.max(0, Math.ceil((g.paused ? g.left ?? 0 : g.end - now()) / 1000)), [s, set] = useState(at); useEffect(() => { if (!on) return; const t = setInterval(() => set(at()), 250); return () => clearInterval(t); }, [on, g.end, g.paused]); return `\u2066${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}\u2069`; }

/** It's your turn to guess: how you want to hold it, then either the sideways page or a quiet one that never knows the word. */
function Guess({ g, S, me, mine, act, now }: GameProps) {
  const { t } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), [way, setWay] = useState<Way>(() => store.get<Way>('brow') === 'head' ? 'head' : 'call'), [up, setUp] = useState<null | 'feels' | 'taps'>(null), [busy, wait] = useState(false), ready = g.step === 'ready', left = useLeft(g, now, g.mode === 'head'), p = who(me)!, low = useLow();
  useEffect(() => { act({ mode: way }, 'ready'); feel('turn'); }, []);
  const pick = (k: Way) => { setWay(k); store.set('brow', k); act({ mode: k }, 'ready'); }, go = async () => { if (way === 'call') { wait(true); act({ mode: 'call', go: 1 }, 'ready'); return; } wait(true); const ok = await ask(); setUp(ok ? 'feels' : 'taps'); if (!ok) feel('bad'); };
  if (way === 'head' && (up || !ready && g.mode === 'head')) return <><Now state="do">{t('now.up')}</Now><View style={{ flex: 1 }} /><Head feels={up === 'feels'} ready={ready} w={mine?.w} k={mine?.k} n={g.n ?? 0} right={g.right ?? 0} left={left} onStart={() => act({ mode: 'head', go: 1 }, 'ready')} onTip={(kind, n) => act({ [kind]: 1, n }, 't')} onTap={() => { setUp('taps'); act({ mode: 'head', go: 1 }, 'ready'); }} /></>;
  if (!ready) return (
    <>
      <Now state="do">{t('now.guess')}</Now>
      <Middle><Count n={g.right ?? 0} /><Say kind="h1" center>{t('giving')}</Say><Say kind="h3" tone="mut" center>{t('giving.b')}</Say></Middle>
      <Say tone="mut" center>{t('helps', { name: name(g.help) })}</Say>
    </>
  );
  const card = (k: Way, icon: 'phone' | 'chat', label: string, more: string) => { const on = way === k; return <Press again role="radio" state={{ checked: on }} label={`${label}. ${more}`} onPress={() => pick(k)} look={{ flexDirection: 'row', alignItems: 'center', gap: space.near, padding: low ? space.near : space.mid, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: on ? 2 : 1, margin: on ? 0 : 1, borderColor: on ? c.ring : c.line }}><Icon name={icon === 'phone' ? 'eye' : 'chat'} size={30} tone={on ? 'acc' : 'mut'} /><View style={{ flex: 1, gap: 2 }}><Say kind="h3">{label}</Say>{(on || !low) && <Say tone="mut">{more}</Say>}</View>{on ? <Icon name="tick" size={22} tone="acc" /> : <View style={{ width: 22 }} />}</Press>; };
  return (
    <>
      <Now state="do">{t('now.up')}</Now>
      <Middle gap={low ? space.gap : space.mid}><View style={{ alignItems: 'center', gap: low ? 2 : space.small }}>{!low && <Face p={p} size={84} ring="ring" />}<Say kind={low ? 'h1' : 'hero'} center>{t('up')}</Say>{!low && <Say tone="mut" center>{t('pick')}</Say>}</View><View accessibilityRole="radiogroup" accessibilityLabel={t('pick')} style={{ gap: space.gap, alignSelf: 'stretch' }}>{card('call', 'chat', t('call'), t('call.b', { name: name(g.help) }))}{card('head', 'phone', t('head'), t('head.b'))}</View></Middle>
      <Btn big off={busy} onPress={go}>{t('go')}</Btn>
      <Link center tone="mut" onPress={() => act({ no: 1 }, 'ready')}>{t('no')}</Link>
    </>
  );
}
function Count({ n }: { n: number }) {
  const { t } = useT(words), was = useRef(n); useEffect(() => { if (n > was.current) feel('good'); was.current = n; }, [n]);
  return <View><Keys key={n} frames={[{ scale: n ? .6 : 1 }, { at: .6, scale: n ? 1.15 : 1 }, {}]} ms={380}><Big high={88}>{String(n)}</Big><Say center tone="mut" most={1.3}>{t('right')}</Say></Keys>{n > 0 && <View key={n + 'b'} style={{ position: 'absolute', left: '50%', top: '40%' }}><Burst far={100} n={12} /></View>}</View>;
}

/** Somebody else is about to guess. */
function Soon({ g, S, me, act, role }: GameProps) {
  const { t } = useT(words), { who, name } = useWho(S, me), p = who(g.up), low = useLow(), help = g.help === me && g.mode !== 'head' && role === 'player';
  return (
    <>
      <Now state="wait" who={p && [p]}>{t('now.pick', { name: name(g.up) })}</Now>
      <Middle>{p && <Face p={p} size={low ? 96 : 150} ring="ring" />}<Say kind="h1" center>{help ? t('now.help', { name: name(g.up) }) : p?.name ?? ''}</Say><Say tone="mut" center>{help ? t('aid', { name: name(g.up) }) : t('clue')}</Say></Middle>
      {help ? <Btn kind="quiet" onPress={() => act({ not: 1 }, 'not' + g.up)}>{t('not')}</Btn> : null}
    </>
  );
}

/** Everyone who knows the word. One of them may have the two buttons. */
function Clues({ g, S, me, mine, role, act }: GameProps) {
  const { t, L } = useT(words), { who, name } = useWho(S, me), p = who(g.up), play = role === 'player', help = play && g.mode === 'call' && g.help === me, side = seatOf(g.seats, g.up), rival = play && side >= 0 && seatOf(g.seats, me) !== side, w = mine?.w as [string, string] | undefined, n = mine?.n ?? 0, [done, setDone] = useState(0), i = L === 'ar' ? 1 : 0, was = useRef(g.right ?? 0), busy = !w || done === n || g.paused;
  useEffect(() => { if ((g.right ?? 0) > was.current) feel('good'); was.current = g.right ?? 0; }, [g.right]);
  const send = (a: object) => { setDone(n); act({ ...a, n }, 't'); };
  return (
    <>
      {help ? <Now state="do">{t('now.help', { name: name(g.up) })}</Now> : !play ? <Now state="watch">{t('now.watch', { name: name(g.up) })}</Now> : rival ? <Now state="watch">{t('now.hush')}</Now> : <Now state="do">{t('now.clue', { name: name(g.up) })}</Now>}
      <View style={{ flex: 1, gap: space.gap }}><Kind k={mine?.k} />{w ? <Keys key={n} frames={[{ scale: .8, opacity: 0 }, { at: .7, scale: 1.03 }, {}]} ms={320} style={{ flex: 1 }}><Huge small={w[0] !== w[1] ? w[1 - i] : undefined}>{w[i]}</Huge></Keys> : <View style={{ flex: 1 }} />}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{p && <Face p={p} size={40} />}<Say bold num>{t('n', { n: g.right ?? 0 })}</Say></View>
      {help ? null : <Say tone="mut" center>{rival ? t('hush', { side: one(g.seats![side].n, L) }) : t('clue')}</Say>}
      {help ? <><View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.mid }}>{mine?.back ? <Link center tone="mut" icon="undo" onPress={() => send({ undo: 1 })}>{t('back')}</Link> : null}<Link center tone="mut" onPress={() => act({ not: 1 }, 'not' + g.up)}>{t('not')}</Link></View><Halves off={busy} yes={t('right')} no={t('pass')} onYes={() => { send({ right: 1 }); }} onNo={() => { send({ pass: 1 }); feel('flip'); }} /></> : null}
    </>
  );
}
