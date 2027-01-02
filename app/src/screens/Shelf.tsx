import { useEffect, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { factsOf, hearts, SHELF, wayOf } from '../games';
import { PicSize } from '../games/how';
import type { Cfg, Game, Group } from '../games/types';
import { useSession } from '../net';
import { store } from '../net/store';
import { Btn, Card, Chip, Chips, Faces, Icon, Press, radius, Say, Screen, Sheet, size, space, useTheme } from '../ui';
import { closesFirst } from '../ui/back';
import { useT } from '../words';
import * as words from './play.words';

const GROUPS: Group[] = ['party', 'table', 'quiz', 'words', 'sports', 'quick'];
/** What the master last chose for each game, so a favourite way of playing is one tap. */
/** How the master last played it. */
export const kept = (g: Game): Cfg => ({ ...g.cfg, ...store.get<Cfg>('set-' + g.id) });

/** All the games. The master picks one; everyone else gives one of them a heart. */
export function Shelf({ close }: { close(): void }) {
  const s = useSession(), S = s.S!, { t } = useT(words), { width } = useWindowDimensions(), [only, setOnly] = useState<Group | 'all'>('all'), [at, setAt] = useState<Game | null>(null), last = useRef<Game | null>(null), shut = useRef(close); shut.current = close; if (at) last.current = at;
  useEffect(() => closesFirst(() => shut.current()), []);
  const here = S.players.filter(p => p.on).length, groups = GROUPS.filter(k => SHELF.some(g => g.group === k)), suits = (g: Game) => here >= factsOf(g.id).min, list = SHELF.filter(g => only === 'all' || g.group === only), show = [...list.filter(suits), ...list.filter(g => !suits(g))], wide = (Math.min(width, size.page) - 2 * space.side - space.gap) / 2, game = at ?? last.current;
  return (
    <Screen glow title={t(s.isMaster ? 'shelf' : 'shelf.p')} onBack={close}>
      {!s.isMaster && <Say tone="mut">{t('shelf.ph', { name: s.master?.name ?? '' })}</Say>}
      {groups.length > 1 && <Chips slide>{(['all', ...groups] as const).map(k => <Chip key={k} on={only === k} onPress={() => setOnly(k)}>{t(k)}</Chip>)}</Chips>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.gap }}>{show.map(g => <Tile key={g.id} g={g} wide={wide} here={here} onPress={() => setAt(g)} />)}</View>
      {game && <One g={game} open={!!at} here={here} shut={() => setAt(null)} />}
    </Screen>
  );
}

/** A game on the shelf: its picture, its name, how many and how long, and the faces of whoever wants it. */
export function Tile({ g, wide, here, onPress, small }: { g: Game; wide: number; here: number; onPress(): void; small?: boolean }) {
  const s = useSession(), S = s.S!, { color: c } = useTheme(), { t } = useT(g.words), { t: p } = useT(words), f = factsOf(g.id, here, s.isMaster ? kept(g) : undefined), few = here < f.min, who = hearts(S, g.id), mine = S.wish[s.me] === g.id, { min: a, max: b } = f;
  const sub = few ? p('need', { n: a }) : here > b ? p('upto', { n: b }) : `${b === 15 ? p('for1', { a }) : p('for', { a, b })} · ${p('mins', { n: f.mins })}`;
  return (
    <View style={{ width: wide }}>
      <Press onPress={onPress} label={[t('name'), sub, who.length && p('likes', { n: who.length })].filter(Boolean).join(', ')} style={{ flexGrow: 1 }} look={{ flexGrow: 1, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: c.surf, borderWidth: 1, borderColor: c.line }}>
        <View style={{ opacity: few ? .45 : 1 }}><g.art /></View>
        <View style={{ paddingHorizontal: small ? space.small : space.gap, paddingVertical: 10, gap: 2 }}><Say kind={small ? 'body' : 'h3'} bold tone={few ? 'mut' : 'ink'} lines={small ? 3 : 2} most={small ? 1 : 1.3}>{t('name')}</Say>{!small && <Say kind="meta" tone="mut" most={1.4}>{sub}</Say>}</View>
        {who.length > 0 && <View style={{ position: 'absolute', top: 8, start: 8, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, backgroundColor: c.surf }}><Icon name="heart" size={15} tone="acc" /><Faces of={who} size={22} most={3} on="surf" /></View>}
      </Press>
      {!s.isMaster && !small && <View style={{ position: 'absolute', top: 4, end: 4 }}><Press again role="checkbox" state={{ checked: mine }} label={`${p(mine ? 'liked' : 'like')}: ${t('name')}`} onPress={() => s.act({ like: g.id }, 'like')} look={{ width: size.tap, height: size.tap, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: mine ? c.cta : c.surf, borderWidth: 1, borderColor: c.line }}><Icon name="heart" tone={mine ? 'ctai' : 'ink'} /></Press></View>}
    </View>
  );
}

/** One game up close: what it is, four settings at most, and Play. */
export function One({ g, open, here, shut, asked }: { g: Game; open: boolean; here: number; shut(): void; asked?(): void }) {
  const s = useSession(), S = s.S!, { t } = useT(g.words), { t: p } = useT(words), [cfg, setCfg] = useState(() => kept(g)), f = factsOf(g.id, here, cfg), mine = S.wish[s.me] === g.id, not = g.not?.(S), few = here < f.min, who = hearts(S, g.id), [how, setHow] = useState(false);
  useEffect(() => { if (open) { setCfg(kept(g)); setHow(false); } }, [g.id, open]);
  const go = () => { store.set('set-' + g.id, cfg); shut(); setTimeout(() => { s.room?.ask(g.id, cfg); asked?.(); }, 60); };
  return (
    <Sheet open={open} onClose={shut} title={t('name')} foot={s.isMaster ? <Btn off={few || !!not} why={not ? t(not) : few ? p('need', { n: f.min }) : undefined} onPress={go}>{p('play')}</Btn> : <Btn kind={mine ? 'quiet' : 'main'} icon={mine ? 'tick' : 'heart'} onPress={() => s.act({ like: g.id }, 'like')}>{p(mine ? 'liked' : 'like')}</Btn>}>
      {!how && <View style={{ borderRadius: radius.small, overflow: 'hidden', aspectRatio: 2, justifyContent: 'center' }}><View style={{ aspectRatio: 1.5 }}><g.art /></View></View>}
      <View style={{ gap: 4 }}><Say kind="h3">{t('line')}</Say><Say tone="mut">{`${f.max === 15 ? p('for1', { a: f.min }) : p('for', { a: f.min, b: f.max })} · ${p('mins', { n: f.mins })}`}</Say></View>
      {who.length > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.small }}><Faces of={who} size={28} on="surf" /><Say tone="mut" style={{ flex: 1 }}>{p('likes', { n: who.length })}</Say></View>}
      {here > f.max && <Say tone="mut">{p('upto', { n: f.max })}</Say>}
      {s.isMaster && g.Extra && <g.Extra close={shut} />}
      {s.isMaster && g.Options && <g.Options cfg={cfg} set={setCfg} />}
      {how ? <How g={g} way={wayOf(g.id, cfg)} /> : <Chips><Chip icon="play" onPress={() => setHow(true)}>{p('how')}</Chip></Chips>}
    </Sheet>
  );
}

/** A phrase of the game, as it's said for this way of playing it. */
export const said = (g: Game, k: string, way?: string) => (way && `${k}.${way}` in g.words.en ? `${k}.${way}` : k) as 'line';
/** The game in three small moving pictures. */
export function How({ g, way }: { g: Game; way?: string }) {
  const { t } = useT(g.words), { width } = useWindowDimensions(), d = width < 350 ? 96 : 108;
  return <View style={{ gap: space.gap }}>{(way && g.ways?.[way] || g.how).map((P, i) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: space.mid }}><PicSize value={d}><P /></PicSize><Say kind="h3" style={{ flex: 1 }}>{t(said(g, `how${i + 1}`, way))}</Say></View>)}</View>;
}
