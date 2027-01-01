import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, type TextInputInstance, type ViewProps } from 'react-native';
import { store } from '../../net/store';
import { fits, startsWith } from '../../rules/util.js';
import { Btn, feel, Field, Icon, Link, Now, Press, Say, size, space, useTheme } from '../../ui';
import { useKeyboard } from '../../ui/keyboard';
import { useT } from '../../words';
import type { GameProps } from '../types';
import { useWho } from '../who';
import { lettersOf, Tiles, type Letter } from './Tiles';
import * as words from './words';
import { box } from './words';

type Sheet = Record<string, string>;
const HOLD = { onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() } as ViewProps;       // in a browser, pressing a button would take the keyboard away
/** One box at a time. Everything written stays on this phone too, so nothing is lost if the page is opened again. */
export function Write({ g, S, me, act }: GameProps) {
  const { t, L } = useT(words), { waiting, line, name } = useWho(S, me), { up } = useKeyboard(), cats = g.cats as string[], x = g.L as Letter, of = lettersOf(x, L), ls = of.length > 1 ? of.slice(1).reduce((a, b) => t('or', { a, b }), of[0]) : of[0];
  const k = `${S.nightId}.${g.tok.split('.')[1]}.${g.round}`, [d, setD] = useState<Sheet>(() => { const was = store.get<{ k: string; d: Sheet }>('letters'); return was?.k === k ? was.d : {}; }), now = useRef(d); now.current = d;
  const good = (c: string) => fits(d[c] ?? '', x), open = cats.filter(c => !good(c)).length, after = (i: number) => { for (let n = 1; n <= cats.length; n++) { const j = (i + n) % cats.length; if (!good(cats[j])) return j; } return -1; };
  const [at, setAt] = useState(() => Math.max(0, after(-1))), [edit, setEdit] = useState(false), ref = useRef<TextInputInstance>(null), late = useRef<ReturnType<typeof setTimeout>>(null), over = g.step === 'hold', said = g.got.includes(me) && !over, c = cats[at], text = d[c] ?? '', write = !over && (!said || edit);
  const send = () => { if (late.current) clearTimeout(late.current); late.current = null; act({ d: now.current }, 'd'); };
  const type = (v: string) => { const n = { ...d, [c]: v }; setD(n); now.current = n; store.set('letters', { k, d: n }); if (!late.current) late.current = setTimeout(send, 1200); };
  useEffect(() => () => { if (late.current) clearTimeout(late.current); }, []);
  useEffect(() => { if (!over) return; ref.current?.blur(); send(); feel('bad'); }, [over]);
  useEffect(() => { if (g.stop && g.stop !== me && !said) feel('turn'); }, [g.stop]);
  const go = (i: number) => { send(); setAt(i); if (said) setEdit(true); ref.current?.focus(); }, next = () => { const n = after(at); if (n >= 0 && n !== at) go(n); }, done = () => { if (late.current) clearTimeout(late.current); late.current = null; act({ d: now.current, stop: 1 }, 'd'); feel('good'); setEdit(false); ref.current?.blur(); }, go2 = open === 0 ? done : next;
  const wrong = text.trim() && !startsWith(text, x) && [...text.trim()].length > 2 ? t('bad', { l: ls }) : undefined, hurry = g.stop && g.stop !== me;
  return (
    <>
      {up && write ? null : over ? <Now hush state="watch">{t('now.time')}</Now> : said && !edit ? <Now state="wait" who={waiting}>{line}</Now> : <Now hush state="do">{hurry ? t('now.stop', { name: name(g.stop) }) : t('now.write')}</Now>}
      {write ? <View style={{ gap: up ? 6 : space.small }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.gap, minHeight: up ? 36 : size.tap }}>
          <View style={up ? { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: space.small } : { flex: 1 }}><Say kind="h2" lines={1} most={1.2}>{t(box(c))}</Say><Say kind="meta" tone={hurry && up ? 'acc' : 'mut'} bold={!!hurry && up} num lines={1} most={1.2} style={up ? { flex: 1 } : undefined}>{hurry && up ? t('stopped', { name: name(g.stop) }) : open ? t('left', { n: open }) : t('full')}</Say></View>
          <Tiles of={of} d={up ? 32 : 38} />
        </View>
        <Field ref={ref} big quiet stay autoFocus label={t(box(c))} value={text} onChangeText={type} placeholder={t('start', { l: of.join(' ') })} maxLength={40} autoCapitalize="words" returnKeyType={open ? 'next' : 'done'} onSubmitEditing={go2} bad={wrong} />
        <View {...HOLD}>{open === 0 || said ? <Btn big={!up} onPress={done}>{t('done')}</Btn> : <Btn again onPress={next}>{t('next')}</Btn>}</View>
      </View> : null}
      <View style={{ flex: 1, minHeight: 0 }} {...HOLD}>{up && write
        ? <ScrollView key={at} horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -space.near }} contentContainerStyle={{ gap: space.small, paddingHorizontal: space.near }}>{cats.slice(1).map((_, i) => (at + i + 1) % cats.length).map(i => <Box key={cats[i]} small name={t(box(cats[i]))} text={d[cats[i]]} ok={good(cats[i])} onPress={() => go(i)} />)}</ScrollView>
        : <ScrollView keyboardShouldPersistTaps="always" contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.small, paddingBottom: space.small }}>{cats.map((k, i) => <Box key={k} name={t(box(k))} text={d[k]} none={t('empty')} ok={good(k)} on={write && i === at} onPress={over ? undefined : () => go(i)} />)}</ScrollView>}</View>
      {said && !edit ? <Link center icon="edit" onPress={() => { setEdit(true); ref.current?.focus(); }}>{t('edit')}</Link> : null}
    </>
  );
}

/** A box: what it's for, and what's in it. */
function Box({ name, text = '', none, ok, on, small, onPress }: { name: string; text?: string; none?: string; ok: boolean; on?: boolean; /** Only its name, in the row over the keyboard. */ small?: boolean; onPress?(): void }) {
  const { color: c } = useTheme(), wrote = text.trim(), mark = ok ? <Icon name="tick" size={15} tone="ok" /> : wrote ? <Icon name="warn" size={15} tone="bad" /> : null;
  const look = small ? { minHeight: size.tap, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.near, borderRadius: 22, borderWidth: 1, borderColor: c.line, backgroundColor: ok ? c.surf2 : undefined } as const : { minHeight: 58, justifyContent: 'center', paddingHorizontal: space.near, paddingVertical: 6, borderRadius: 16, borderWidth: on ? 2 : 1, borderColor: on ? c.ring : c.line, backgroundColor: c.surf } as const;
  const inside = small ? <>{mark}<Say bold={!ok} tone={ok ? 'mut' : 'ink'} most={1.2}>{name}</Say></> : <><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Say kind="meta" tone="mut" lines={1} style={{ flex: 1 }}>{name}</Say>{mark}</View><Say kind="h3" tone={wrote ? 'ink' : 'mut'} lines={1}>{wrote || '–'}</Say></>;
  const place = small ? undefined : { flexBasis: '46%', flexGrow: 1 } as const;
  return onPress ? <Press again onPress={onPress} label={`${name}: ${wrote || none || ''}`} state={{ selected: !!on }} style={place} look={look}>{inside}</Press> : <View style={[look, place]}>{inside}</View>;
}
