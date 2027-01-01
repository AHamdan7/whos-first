import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View, type GestureResponderEvent } from 'react-native';
import { Btn, Face, feel, Link, Now, Peek, radius, Say, space, useTheme } from '../../ui';
import { Ease } from '../../ui/Ease';
import { Middle } from '../../ui/Middle';
import { Arrive, Burst, Keys } from '../../ui/moves';
import { Won } from '../../ui/quiz';
import { useT } from '../../words';
import { Halves } from '../acting';
import { both, type Both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Base, Bell, Dome, Knob, Layer } from './Bell';
import * as words from './words';

/** All of it: the card of whoever asks, the bell, who was first, and who got the point. Kept for the whole question, so the bell stays down once it has been rung. */
export function Buzz(p: GameProps) { const { g, me } = p; return g.step === 'won' ? <Point {...p} /> : g.step === 'answer' ? <First key={g.tok} {...p} /> : g.ask === me ? <Ask {...p} /> : <Ring {...p} />; }

/** For whoever asks: a question to read out, with its answer. */
function Card({ mine, small }: { mine: GameProps['mine']; small?: boolean }) {
  const { t } = useT(words), { color: c } = useTheme(), card = mine?.card as [Both, Both] | undefined; if (!card) return null;
  return (
    <View style={{ alignSelf: 'stretch', gap: small ? 4 : space.gap, padding: small ? space.gap : space.near, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>
      {!small && <><Say kind="meta" bold tone="mut">{t('read')}</Say><Keys again={card[0][0]} frames={[{ y: 10, opacity: 0 }, {}]} ms={260}><Peek kind="ask" {...both(card[0])} /></Keys></>}
      <View style={{ gap: 2 }}><Say kind="meta" bold tone="mut">{t('answer')}</Say><Peek kind={small ? 'h3' : 'h2'} {...both(card[1])} /></View>
    </View>
  );
}

function Ask({ g, mine, S, me, act }: GameProps) {
  const { t } = useT(words), rang = g.rang;
  return (
    <>
      <Now state={rang ? 'watch' : 'do'}>{t(rang ? 'now.rang' : 'now.ask')}</Now>
      <Middle><Card mine={mine} />{!rang && mine?.card && <View style={{ alignItems: 'center' }}><Link onPress={() => act({ other: 1 })}>{t('other')}</Link></View>}{g.only && <Tied {...{ S, me, ids: g.only }} />}</Middle>
      <Btn kind="quiet" big off={rang} onPress={() => act({ none: 1 })}>{t('nobody')}</Btn>
    </>
  );
}
function Tied({ S, me, ids }: { S: GameProps['S']; me: string; ids: string[] }) { const { who } = useWho(S, me); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.group }}>{ids.map(who).map(p => p && <View key={p.id} style={{ alignItems: 'center', gap: space.small, maxWidth: 130 }}><Face p={p} size={84} ring="ring" /><Say kind="h3" center lines={1}>{p.name}</Say></View>)}</View>; }

/** For everyone else: the bell. What counts is the moment the finger comes down, on the clock all the phones share. */
function Ring({ g, S, me, role, act, now, out }: GameProps) {
  const { t } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), [hit, setHit] = useState(false), [down, setDown] = useState(false), done = useRef(false), [room, setRoom] = useState({ w: 0, h: 0 }), asker = who(g.ask);
  useEffect(() => { if (g.step === 'open') { done.current = false; setHit(false); } }, [g.tok]);
  const used = g.out.includes(me), shut = g.only && !g.only.includes(me), live = role === 'player' && !used && !shut, ready = live && !hit;
  const press = (e: GestureResponderEvent) => {
    if (!ready || done.current) return; done.current = true; const at = Platform.OS === 'web' ? (e.nativeEvent as unknown as { timeStamp?: number }).timeStamp : undefined, late = at ? performance.now() - at : 0;       // a busy page hears of it a little late
    act({ t: now() - (late > 0 && late < 1000 ? late : 0), e: Math.round(out()) }); setHit(true); setDown(true); setTimeout(() => setDown(false), 150); feel('bell');
  };
  const w = Math.round(Math.min(room.w, 380, room.h * 300 / 260)), h = w * 260 / 300, over = { position: 'absolute', top: 0, left: 0 } as const;
  return (
    <>
      {role === 'watcher' ? <Now state="watch">{t('now.watch', { name: name(g.ask) })}</Now> : used ? <Now state="watch">{t('now.out')}</Now> : shut ? <Now state="watch">{t('now.two')}</Now> : hit ? <Now state="wait">{t('now.mine')}</Now> : <Now state="do" hush>{t(g.only ? 'now.again' : g.rang ? 'now.rang' : 'now.bell')}</Now>}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap, minHeight: 52 }}>{asker && <Face p={asker} size={44} />}<Say bold style={{ flexShrink: 1 }}>{t('listen', { name: name(g.ask) })}</Say></View>
      <View style={{ flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' }} onLayout={e => setRoom({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>{w > 0 && (
        <View onTouchStart={press}>
          <Pressable accessibilityRole="button" accessibilityLabel={t(hit ? 'rung' : 'ring')} disabled={!ready} onPressIn={press} {...(Platform.OS === 'web' ? { delayPressIn: 0 } : null)} style={{ width: w, height: h, opacity: live ? 1 : .45 }}>
            {hit && [0, 1, 2].map(i => <Keys key={i} frames={[{ scale: .55, opacity: 0 }, { at: .15, scale: .7, opacity: .8 }, { scale: 1.25, opacity: 0 }]} ms={900} delay={i * 170} style={{ position: 'absolute', left: w * .1, top: h * .04, width: w * .8, height: w * .8, borderRadius: w, borderWidth: 3, borderColor: c.ring }} />)}
            <View style={over}><Layer w={w} of={Base} /></View>
            <Ease to={{ y: down ? w * .022 : 0 }} ms={down ? 50 : 220} style={over}><Layer w={w} of={Dome} /></Ease>
            <Ease to={{ y: down ? w * .06 : 0 }} ms={down ? 40 : 200} style={over}><Layer w={w} of={Knob} /></Ease>
          </Pressable>
        </View>)}</View>
      <View style={{ minHeight: 34, alignItems: 'center' }}>{ready ? <Say kind="h2" center>{t('ring')}</Say> : hit ? <Say kind="h2" tone="mut" center>{t('rung')}</Say> : null}</View>
    </>
  );
}

/** Who was first, and how long after them the others came. */
function First({ g, S, me, mine, act }: GameProps) {
  const { t } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), q = g.q as { id: string; ms: number }[], [a, ...rest] = q, asks = g.ask === me, tie = g.tied.length > 1, first = who(a?.id), you = a?.id === me && !tie;
  useEffect(() => { feel(you || tie && g.tied.includes(me) ? 'turn' : 'flip'); }, []);
  return (
    <>
      {tie ? <Now hush state={asks ? 'do' : 'watch'}>{t('now.tie')}</Now> : asks ? <Now hush state="do">{t('now.judge', { name: first?.name ?? '' })}</Now> : you ? <Now hush state="do">{t('now.you')}</Now> : <Now state="watch">{t('now.they', { name: first?.name ?? '' })}</Now>}
      <Middle gap={space.gap}>
        {tie ? <Tied {...{ S, me, ids: g.tied }} /> : first && <Keys frames={[{ scale: .5, opacity: 0 }, { at: .6, scale: 1.08 }, {}]} ms={420} style={{ alignItems: 'center', gap: space.small }}><Face p={first} size={asks ? 88 : 132} ring="ring" /><Say kind="h1" center lines={1}>{first.name}</Say></Keys>}
        {asks && <Card mine={mine} small />}
        {!tie && rest.length > 0 && <View style={{ alignSelf: 'stretch', maxWidth: 420, borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, paddingHorizontal: space.near }}><Arrive gap={80}>{rest.slice(0, asks ? 2 : 4).map((r, i) => who(r.id) && <View key={r.id} style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: space.gap, borderTopWidth: i ? 1 : 0, borderColor: c.line }}><Face p={who(r.id)!} size={32} /><Say bold lines={1} style={{ flex: 1 }}>{name(r.id)}</Say><Say num tone="mut">{t('sec', { n: `\u2066+${(r.ms / 1000).toFixed(2)}\u2069` })}</Say></View>)}</Arrive></View>}
      </Middle>
      {asks && (tie ? <Btn big onPress={() => act({ again: 1 })}>{t('again')}</Btn> : <Halves yes={t('right')} no={t('wrong')} sign="x" onYes={() => act({ right: 1 })} onNo={() => act({ wrong: 1 })} />)}
    </>
  );
}

function Point({ g, S, me, mine, role }: GameProps) {
  const { t } = useT(words), { who } = useWho(S, me), p = who(g.won), you = g.won === me && role === 'player';
  useEffect(() => { feel(you ? 'good' : 'flip'); }, []);
  return (
    <>
      <Now hush state={you ? 'do' : 'watch'}>{you ? t('now.point') : p ? t('now.got', { name: p.name }) : t('now.none')}</Now>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.group }}>
        {p && <View style={{ alignItems: 'center', gap: space.small }}><View style={{ alignItems: 'center', justifyContent: 'center' }}><Face p={p} size={140} ring="ring" /><Burst /></View><Say kind="h1" center lines={1}>{p.name}</Say></View>}
        {!p && <View style={{ opacity: .6 }}><Bell w={220} /></View>}{g.ask === me && <Card mine={mine} small />}
      </ScrollView>
      {role === 'player' && g.pts?.[me] ? <Won plus={you ? 10 : 0} total={g.pts[me]} me={who(me)} /> : null}
    </>
  );
}
