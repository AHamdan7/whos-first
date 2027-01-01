import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { oddGrid } from '../../rules/games/odd.js';
import { Face, feel, Now, Press, radius, Say, space, useTheme } from '../../ui';
import { Big } from '../../ui/Huge';
import { Count, Keys, Nudge } from '../../ui/moves';
import { Leaders } from '../../ui/quiz';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { Pattern } from './patterns';
import * as words from './words';

const RACE = 25000;
// How far this phone is, even if the page is drawn afresh in the middle (a pause, a turn of the phone).
let kept = { seed: -1, n: 0 };
export function Odd(p: GameProps) { return p.g.step === 'reveal' ? <Found {...p} /> : <Race key={p.g.seed} {...p} />; }

function Race({ g, mine, role, act, now }: GameProps) {
  const { t } = useT(words), play = role === 'player', [n, setN] = useState(() => Math.max(mine?.n ?? 0, kept.seed === g.seed ? kept.n : 0)), [bad, setBad] = useState<[number, number]>([-1, 0]), wait = useRef(0), [room, setRoom] = useState({ w: 0, h: 0 });
  const left = () => g.step === 'play' ? g.end - now() : 0, [lead, setLead] = useState(() => Math.ceil((left() - RACE) / 1000)), over = g.step === 'hold' || lead <= -RACE / 1000, soon = lead > 0 && !over, q = oddGrid(g.seed, n);
  useEffect(() => { const i = setInterval(() => setLead(Math.ceil((left() - RACE) / 1000)), 100); return () => clearInterval(i); }, [g.end, g.step]);
  useEffect(() => { if (soon) feel('tick'); }, [lead]); useEffect(() => { if (over) { feel('flip'); if (play && g.step === 'hold') act({ n }, 'n'); } }, [over, g.step]);
  const tap = (k: number) => {
    if (over || now() < wait.current) return;
    if (k !== q.at) { wait.current = now() + 700; setBad([k, bad[1] + 1]); feel('bad'); return; }
    kept = { seed: g.seed, n: n + 1 }; setN(n + 1); setBad([-1, bad[1]]); feel('pick'); if (play) act({ n: n + 1 }, 'n');
  };
  const go = useRef(tap), press = useCallback((k: number) => go.current(k), []); go.current = tap;       // always the same function, so the clock doesn't draw 36 tiles again every second
  const gap = q.side > 4 ? 4 : 10, w = Math.min(room.w, room.h, 560), d = Math.floor((w - gap * (q.side - 1)) / q.side);
  return (
    <>
      {over ? <Now state="watch">{t('now.up')}</Now> : play ? <Now state="do" hush>{t(soon ? 'now.soon' : 'now.find')}</Now> : <Now state="watch">{t('now.watch')}</Now>}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.small }}><Say bold tone="mut">{t('found')}</Say><Keys again={n} frames={[{ scale: n ? 1.35 : 1 }, {}]} ms={260}><Say kind="h1" num tone="acc" testID="found">{String(n)}</Say></Keys></View>
      <View style={{ flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center' }} onLayout={e => setRoom({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {soon ? <Keys again={lead} frames={[{ scale: 1.6, opacity: 0 }, { at: .25, scale: 1 }, { at: .8 }, { opacity: 0, scale: .8 }]} ms={1000}><Big high={150}>{String(Math.min(3, lead))}</Big></Keys>
          : over ? <Say kind="h1" center>{t('up')}</Say>
          : room.w > 0 && <Keys key={n} frames={[{ scale: .94, opacity: 0 }, {}]} ms={140} style={{ width: d * q.side + gap * (q.side - 1), flexDirection: 'row', flexWrap: 'wrap', gap }}>{Array.from({ length: q.side ** 2 }, (_, k) => <Cell key={k} k={k} kind={q.kind} v={k === q.at ? q.diff : q.base} d={d} label={t('cell', { n: k + 1 })} shake={bad[0] === k ? bad[1] : 0} tap={press} />)}</Keys>}
      </View>
    </>
  );
}
type CellProps = { k: number; kind: number; v: number; d: number; label: string; shake: number; tap(k: number): void };
const Cell = memo(function Cell({ k, kind, v, d, label, shake, tap }: CellProps) {
  const { color: c } = useTheme();
  return <Nudge go={shake}><Press again still label={label} onPress={() => tap(k)} look={{ width: d, height: d, alignItems: 'center', justifyContent: 'center', borderRadius: d > 60 ? radius.card : 10, backgroundColor: c.surf }}><Pattern k={kind} v={v} d={Math.round(d * .9)} /></Press></Nudge>;
});

function Found({ g, S, me, role }: GameProps) {
  const { t } = useT(words), { who } = useWho(S, me), hits = g.hits as Record<string, number>, top = Math.max(0, ...Object.values(hits)), best = S.players.filter(p => top && hits[p.id] === top), mine = role === 'player' ? hits[me] ?? 0 : null, won = mine === top && top > 0, faces = best.slice(0, 5);
  useEffect(() => { feel(won ? 'good' : 'flip'); }, []);
  return (
    <>
      <Now hush state={won ? 'do' : 'watch'}>{!top ? t('now.none') : won ? t('now.best') : best.length === 1 ? t('now.they', { name: best[0].name }) : t('now.tie')}</Now>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.group, paddingBottom: space.small }}>
        {mine !== null && <View style={{ alignItems: 'center' }}><Count kind="hero" tone="acc" n={mine} from={0} ms={900} /><Say kind="h3" center>{mine ? t('you', { n: mine }) : t('you.0')}</Say></View>}
        {top > 0 && <Keys frames={[{ y: 16, opacity: 0 }, {}]} ms={360} delay={500} style={{ alignItems: 'center', gap: space.small }}><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.gap }}>{faces.map(p => <View key={p.id} style={{ alignItems: 'center', gap: 4, maxWidth: 130 }}><Face p={p} size={faces.length > 2 ? 60 : 84} ring="ring" /><Say bold center lines={1}>{p.name}</Say></View>)}</View><Say tone="mut" center>{t('top', { n: top })}</Say></Keys>}
        {g.of > 1 && Object.keys(g.pts ?? {}).length > 1 && <View style={{ alignSelf: 'stretch' }}><Leaders of={Object.entries(g.pts as Record<string, number>).filter(([id]) => who(id)).map(([id, pts]) => ({ p: who(id)!, pts }))} me={role === 'player' ? me : undefined} /></View>}
      </ScrollView>
    </>
  );
}
