import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { lookOf } from '../../rules/games/blink.js';
import { Face, feel, Icon, Now, Press, radius, Say, space, useTheme } from '../../ui';
import { Ease } from '../../ui/Ease';
import { Keys } from '../../ui/moves';
import { Answered, Gather, Won } from '../../ui/quiz';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { B } from './look';
import { Place, type Item } from './Place';
import { Alone, NAMES } from './things';
import * as words from './words';

/** Looking, the question in the dark, and how it was: one screen, kept for the whole round, so the light can go out and come back on the same place. */
export function Blink({ g, S, me, mine, role, act, now }: GameProps) {
  const { t, L } = useT(words), { line, who } = useWho(S, me), [chosen, setPick] = useState<number | null>(null), [room, setRoom] = useState({ w: 0, h: 0 }), from = useRef<number>(null), last = useRef<Item[]>([]), [gone, setGone] = useState(g.step !== 'look');
  const look = g.step === 'look', ask = g.step === 'ask', over = g.step === 'reveal', play = role === 'player', at = chosen ?? mine?.c ?? null, done = at !== null || g.got.includes(me), right = over && g.right.includes(me), here = (ids: string[]) => ids.map(who).filter(p => !!p);
  if (ask) from.current ??= g.end ? g.end - g.dur : now(); if (g.scene) last.current = g.scene;
  useEffect(() => { if (ask) { feel('whoosh'); const i = setTimeout(() => setGone(true), 320); return () => clearTimeout(i); } if (over) feel(!play ? 'flip' : right ? 'good' : 'bad'); }, [g.step]);
  const send = (c: number) => { if (c === at) return; setPick(c); act({ c, ms: Math.round(Math.max(0, now() - (from.current ?? now()))) }, 'pick'); };
  // As large as there's room for. Smaller once there are answers under it: that happens in the dark.
  const most = Math.min(room.w, 560), big = Math.min(most, room.h * 300 / 260), w = Math.round(look || ask && !gone ? big : Math.max(190, Math.min(big, (room.h - 250) * 300 / 260)));
  return (
    <>
      {look ? <Now state={play ? 'do' : 'watch'}>{t(play ? 'now.look' : 'now.seen')}</Now> : over ? <Now hush state="tell">{t(!play ? 'now.was' : right ? 'now.right' : done ? 'now.wrong' : 'now.no')}</Now> : !play ? <Now state="watch">{t('now.watch')}</Now> : done ? <Now state="wait" sub={t('now.change')}>{line}</Now> : <Now state="do">{t('now.ask')}</Now>}
      <View style={{ flex: 1, minHeight: 0 }} onLayout={e => setRoom({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>{room.w > 0 && (
        <ScrollView style={{ flex: 1 }} scrollEnabled={!look} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', gap: space.gap }}>
          <View><Place at={g.at} w={w} scene={ask && gone ? [] : g.scene ?? last.current} dark={ask} lit={over ? litUp(g) : undefined} />
            {ask && <Ease from={{ opacity: 0 }} to={{ opacity: 1 }} ms={500} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', gap: space.small, padding: space.small }}>
              {g.f !== null && <View style={{ width: w * .36, height: w * .36, borderRadius: w, backgroundColor: B.cream, alignItems: 'center', justifyContent: 'center' }}><Alone k={g.f} v={lookOf(g.f, g.round)} d={w * .29} /></View>}
              <Say kind={w < 260 ? 'h3' : 'h2'} center most={1.2} style={{ color: B.cream }}>{t(g.q)}</Say></Ease>}</View>
          {!look && <View accessibilityRole="radiogroup" accessibilityLabel={t(g.q)} style={{ alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.small, paddingHorizontal: 6, paddingTop: over ? 4 : 0 }}>{(g.o as number[]).map((o, i) => <Choice key={i} many={g.q === 'many'} o={o} v={lookOf(o, g.round)} name={NAMES[o]?.[L === 'ar' ? 1 : 0] ?? ''} on={at === i} other={at !== null && at !== i} over={over} lit={over && g.c === i} w={Math.floor((Math.min(most, 480) - 12 - space.small * (over ? 3 : 1)) / (over ? 4 : 2))} h={over ? g.q === 'many' ? 64 : 88 : Math.round(Math.max(76, Math.min(112, (room.h - w * 260 / 300 - space.gap - space.small) / 2)))} onPick={play && ask ? () => send(i) : undefined} me={over && at === i && g.c !== i ? who(me) : undefined} />)}</View>}
          {over && (g.right.length ? <Gather of={here(g.right)} on="bg" most={7} /> : <Say tone="mut" center>{t('none')}</Say>)}
        </ScrollView>)}
      </View>
      {ask && <Answered of={here(g.got)} all={S.players.filter(p => p.on && !g.sit.includes(p.id)).length} />}
      {over && play && g.pts?.[me] ? <Won plus={right ? 10 : 0} total={g.pts[me]} me={who(me)} /> : null}
    </>
  );
}
/** Which places to light up: all of the one that was counted, the two that stood together, or the three that were there. */
const litUp = (g: GameProps['g']): number[] => (g.scene as Item[]).filter(([k]) => g.q === 'many' ? k === g.f : g.q === 'next' ? k === g.f || k === g.o[g.c] : g.o.includes(k)).map(s => s[1]);

function Choice({ many, o, v, name, on, other, over, lit, w, h, me, onPick }: { h: number; many: boolean; o: number; /** Its look this round. */ v: number; name: string; on: boolean; other: boolean; over: boolean; lit: boolean; w: number; me?: { name: string; av?: number }; onPick?(): void }) {
  const { color: c } = useTheme(), full = on && !over, tone = full ? 'ctai' : 'ink', d = over ? 44 : 58;
  return (
    <Ease to={{ opacity: over ? lit ? 1 : .5 : other ? .66 : 1, scale: lit ? 1.03 : 1 }} ms={280}>
      <Press again still role="radio" off={!onPick} state={{ checked: on }} label={many ? String(o) : name} onPress={onPick}
        look={{ width: w, minHeight: h, alignItems: 'center', justifyContent: 'center', flexDirection: over || many ? 'column' : 'row', gap: over ? 0 : space.small, paddingHorizontal: 6, paddingVertical: 4, borderRadius: radius.panel, borderWidth: 2, borderColor: lit ? c.ring : full ? c.cta : c.line, backgroundColor: full ? c.cta : c.surf }}>
        {many ? <Say kind={over ? 'h2' : 'hero'} num tone={tone} most={1.1}>{String(o)}</Say> : <><Alone k={o} v={v} d={d} /><Say kind={over ? 'meta' : 'body'} bold center={over} tone={tone} most={over ? 1 : 1.2} lines={2} style={over ? undefined : { flexShrink: 1, flexGrow: 1 }}>{name}</Say></>}
        {lit && <Keys frames={[{ scale: .3, opacity: 0 }, { at: .6, scale: 1.15 }, {}]} ms={320} delay={200} style={{ position: 'absolute', top: -8, right: -6, width: 26, height: 26, borderRadius: 13, backgroundColor: c.cta, alignItems: 'center', justifyContent: 'center' }}><Icon name="tick" size={15} tone="ctai" /></Keys>}
        {me && <View style={{ position: 'absolute', top: -9, right: -6 }}><Face p={me} size={26} /></View>}
      </Press>
    </Ease>
  );
}
