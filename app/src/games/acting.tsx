import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSession } from '../net';
import type { Player } from '../net/types';
import { Btn, Chip, Chips, Face, feel, Icon, type IconName, Link, Now, Press, radius, Say, shortName, space, toast, useTheme } from '../ui';
import { Keys } from '../ui/moves';
import { Won } from '../ui/quiz';
import { useT } from '../words';
import * as words from './acting.words';
import { Choice } from './Options';
import type { Cfg, GameProps } from './types';
import { useWho } from './who';

// What Charades and Forehead share: their settings, the page after each turn, and the kind of word.
type Pair = [string, string];
type Key = keyof typeof words.en;

/** "Food", "Film or show": what kind of word it is. */
export function Kind({ k }: { k?: string | null }) { const { t } = useT(words), { color: c } = useTheme(); return k ? <View style={{ alignSelf: 'center', paddingHorizontal: space.near, paddingVertical: 6, borderRadius: radius.btn, backgroundColor: c.surf2 }}><Say bold most={1.2}>{t(`k.${k}` as Key)}</Say></View> : null; }

/** Two large halves at the bottom: the one that counts, and the other. */
export function Halves({ yes, no, sub, onYes, onNo, off, noOff, sign = 'ahead' }: { yes: string; no: string; /** The drawing on the second. */ sign?: IconName; sub?: string; onYes(): void; onNo(): void; off?: boolean; noOff?: boolean }) {
  const { color: c } = useTheme(), side = (main: boolean, label: string, press: () => void, dead?: boolean, more?: string) => <View style={{ flex: main ? 1.25 : 1 }}><Press label={more ? `${label}. ${more}` : label} off={dead} onPress={press} look={{ minHeight: 132, alignItems: 'center', justifyContent: 'center', gap: 4, padding: space.small, borderRadius: radius.panel + 6, backgroundColor: main ? c.cta : c.surf2, opacity: dead ? .5 : 1 }}><Icon name={main ? 'tick' : sign} size={34} tone={main ? 'ctai' : 'ink'} /><Say kind="h2" center most={1.15} tone={main ? 'ctai' : 'ink'}>{label}</Say>{more ? <Say kind="meta" most={1.15} tone={main ? 'ctai' : 'mut'}>{more}</Say> : null}</Press></View>;
  return <View style={{ flexDirection: 'row', gap: space.small }}>{side(false, no, onNo, off || noOff, sub)}{side(true, yes, onYes, off)}</View>;
}

/** "Not this time", and then "are you sure?" in the same place. */
export function NotNow({ onNo, children }: { onNo(): void; /** What's there until they ask: the button that begins. */ children: ReactNode }) {
  const { t } = useT(words), [sure, setSure] = useState(false);
  if (!sure) return <>{children}<Link center tone="mut" onPress={() => setSure(true)}>{t('not')}</Link></>;
  return <Sure stay={() => setSure(false)} go={onNo} />;
}
/** "Skip your turn?", with a way back first. */
export function Sure({ stay, go }: { stay(): void; go(): void }) {
  const { t } = useT(words); return <View style={{ gap: space.small }}><Say kind="h3" center accessibilityLiveRegion="polite">{t('not.t')}</Say><Say tone="mut" center>{t('not.b')}</Say><Btn onPress={stay}>{t('not.stay')}</Btn><Btn kind="quiet" onPress={go}>{t('not.go')}</Btn></View>;
}

/** After a turn: its words, who got each, and what it was worth. */
export function Sum({ g, S, me, role, boss, act }: GameProps) {
  const { t, L } = useT(words), { color: c } = useTheme(), { who, name } = useWho(S, me), list = g.list as { w: Pair; by?: string | null; x?: 1; /** Out: most of them heard the actor say something. */ t?: 1 }[], n = list.filter(x => !x.x).length, p = who(g.up), i = L === 'ar' ? 1 : 0, rows = g.miss ? [...list, { w: g.miss as Pair, x: 2 }] : list, plus = g.plus?.[me] ?? 0;
  useEffect(() => { feel(plus ? 'good' : 'flip'); }, []);
  return (
    <>
      <Now state="tell">{n ? t('got', { name: name(g.up), n }) : t('zero')}</Now>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: space.gap, paddingTop: 6, paddingBottom: space.small }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.gap }}>{p && <Face p={p} size={76} ring="ring" />}<Keys frames={[{ scale: .6, opacity: 0 }, { at: .6, scale: 1.1 }, {}]} ms={460}><Say kind="hero" num tone="acc">{String(n)}</Say></Keys></View>
        <View accessibilityLabel={t('list')} style={{ borderRadius: radius.panel, backgroundColor: c.surf, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>{rows.map((x, k) => { const f = 'by' in x && x.by ? who(x.by) : undefined; return (
          <Keys key={k} frames={[{ y: 10, opacity: 0 }, {}]} ms={260} delay={Math.min(k, 9) * 60}><View style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.gap, paddingHorizontal: space.near, paddingVertical: 6, borderTopWidth: k ? 1 : 0, borderColor: c.line }}>
            <Icon name={x.x === 2 ? 'minus' : x.x ? 'ahead' : 'tick'} tone={x.x ? 'mut' : 'acc'} size={18} /><View style={{ flex: 1 }}><Say bold tone={x.x ? 'mut' : 'ink'}>{x.w[i]}</Say>{x.w[0] !== x.w[1] && <Say kind="meta" tone="mut">{x.w[1 - i]}</Say>}</View>
            {f ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '42%' }}><Say kind="meta" bold lines={1} style={{ flexShrink: 1 }}>{shortName(f.name, S.players)}</Say><Face p={f as Player} size={32} /></View> : x.x ? <Say kind="meta" tone="mut">{t(x.x === 2 ? 'miss' : 't' in x && x.t ? 'talk' : 'pass')}</Say> : null}
          </View></Keys>); })}</View>
      </ScrollView>
      {role === 'player' && (plus || g.pts?.[me]) ? <Won plus={plus} total={g.pts?.[me] ?? 0} me={who(me)} /> : null}
      {boss ? <Btn onPress={() => act({ next: 1 })}>{t(g.round < g.of ? 'next' : 'last')}</Btn> : null}
    </>
  );
}

const SECS = [45, 60, 90] as const, clock = (s: number) => `\u2066${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}\u2069`;
/** Alone or in teams, how long, how hard, which kinds, and with a crowd whether everyone gets a turn. */
export const options = (kinds: string[]) => function Options({ cfg, set }: { cfg: Cfg; set(c: Cfg): void }) {
  const { t } = useT(words), many = (useSession().S?.players.length ?? 0) > 8, on = (cfg.kinds?.length ? cfg.kinds : kinds) as string[], turn = (k: string) => { const n = kinds.filter(x => x === k ? !on.includes(k) : on.includes(x)); if (n.length < 2) toast(t('least')); else set({ ...cfg, kinds: n }); };
  return (
    <>
      <Choice label={t('who')} of={[{ k: 0, label: t('each') }, { k: 1, label: t('teams') }]} at={cfg.teams ? 1 : 0} onPick={teams => set({ ...cfg, teams })} />
      {many && <Choice label={t('many')} of={[{ k: 0, label: t('all') }, { k: 1, label: t('half') }]} at={cfg.half ? 1 : 0} onPick={half => set({ ...cfg, half })} />}
      <Choice label={t('secs')} of={SECS.map(k => ({ k, label: clock(k) }))} at={cfg.secs} onPick={secs => set({ ...cfg, secs })} />
      <Choice label={t('level')} of={[{ k: 1, label: t('easy') }, { k: 0, label: t('mixed') }]} at={cfg.easy ? 1 : 0} onPick={easy => set({ ...cfg, easy })} />
      <View style={{ gap: space.small }}><Say bold>{t('kinds')}</Say><Chips>{kinds.map(k => <Chip key={k} many on={on.includes(k)} onPress={() => turn(k)}>{t(`k.${k}` as Key)}</Chip>)}</Chips></View>
    </>
  );
};
