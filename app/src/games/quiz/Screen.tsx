import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { PACKS } from '../../rules/content/packs.js';
import { digits, number } from '../../rules/util.js';
import { Btn, Face, feel, Field, Now, Say, space } from '../../ui';
import { Answered, Answers, Double, Gather, Leaders, Letter, Line, neat, Page, People, Picture, Question, quizWords as words, Story, Sym, Tile, useLow, Won, type Answer } from '../../ui/quiz';
import { useT } from '../../words';
import { both, one, type Both } from '../say';
import type { GameProps } from '../types';
import { useWho } from '../who';

const LONE = { en: '', ar: '' };
/** One question, from reading it to the answer: for the family quiz, the family votes, the big quiz and the proverbs. It's kept through all its steps, so the question never jumps about. */
export function Quiz({ g, S, me, mine, role, act, now, boss }: GameProps) {
  const { t, L } = useT(words), { line, who } = useWho(S, me), [pick, setPick] = useState<number | null>(null), [text, setText] = useState(''), [sent, setSent] = useState<string | null>(null), [x2, setX2] = useState<boolean | null>(null), [room, setRoom] = useState(0), from = useRef<number>(null);
  const low = useLow(), top = useRef(0), play = role === 'player', self = who(me), read = g.step === 'read', ask = g.step === 'ask', over = g.step === 'reveal', vote = g.k === 'vote', num = g.k === 'num', proverb = g.id === 'proverb', big = !g.by && g.id !== 'family', writer = !play && g.sit.includes(me) && S.quiz?.by === me && !g.fun;
  // How long the question has been up, on the room's clock. Fixed at the start: the clock is cut short once everyone has answered.
  if (ask) from.current ??= g.end ? g.end - g.dur : now(); const ms = () => Math.round(Math.max(0, now() - (from.current ?? now())));
  const right = over && (g.right ?? []).includes(me), at = over && !vote && !num && right ? g.c : pick ?? mine?.c ?? null, mineNum = sent ?? (mine?.v !== undefined ? String(mine.v) : null), dbl = x2 ?? !!mine?.x2, used = big && (g.dbl ?? []).includes(me) && !dbl, done = at !== null || mineNum !== null || g.got.includes(me), plus = over ? big ? right ? dbl ? 20 : 10 : 0 : g.won?.[me] ?? 0 : 0;
  useEffect(() => { if (!over) return; if (!play || vote) feel('flip'); else feel(right || plus ? 'good' : 'bad'); }, [over]);
  const send = (c: number, two = dbl) => { setPick(c); act({ c, ms: ms(), ...(big && two ? { x2: 1 } : {}) }, 'pick'); }, double = () => { setX2(!dbl); if (at !== null) send(at, !dbl); };
  const n = digits(text).replace('٫', '.').replace('،', ',').replace(/[^\d.,-]/g, '').slice(0, 13), fine = /\d/.test(n) && n !== mineNum, sendNum = () => { if (!fine) return; setSent(n); act({ v: n, ms: ms() }, 'pick'); feel('good'); };

  const head = proverb && over ? { en: join(g.q[0], g.o[g.c][0]), ar: join(g.q[1], g.o[g.c][1]) } : both(g.q as Both), tag = vote ? t('fun') : g.pack && g.pack !== 'proverb' ? one((PACKS as unknown as Record<string, Both>)[g.pack] ?? ['', ''], L) : g.by && g.round === 1 && read ? t('write', { name: g.by }) : undefined;
  const people = g.who ? ((g.o ?? []) as string[]).map(id => who(id) ?? { id, name: '·' }) : [], answers: Answer[] = ((g.o ?? []) as Both[]).map((o, i) => g.who ? { label: people[i].name, lead: null } : g.k === 'tf' ? { label: t(o === '✗' ? 'false' : 'true'), lead: <Tile><Sym name={o === '✗' ? 'x' : 'tick'} /></Tile> } : { label: one(o, L), lead: <Letter i={i} /> });
  const here = (ids: string[] = []) => ids.map(who).filter(p => !!p), by = (id: string) => who(id), near = ((g.near ?? []) as [string, number][]).filter(([id]) => by(id)).map(([id, v]) => ({ p: by(id)!, v })), many = S.players.filter(p => p.on && !g.sit.includes(p.id)).length;
  const first = near[0]?.p.id === me || num && right, state = over ? vote ? g.top.length ? t(g.top.length > 1 ? 'now.tie' : 'now.said') : t('now.nobody') : !play ? t('now.seen') : num ? first ? t('now.near') : plus ? t('now.close') : t(done ? 'now.seen' : 'now.no') : right ? t('now.right') : t(done ? 'now.wrong' : 'now.no') : '';
  return (
    <>
      {over ? <Now hush state="tell">{state}</Now> : read ? <Now state="watch">{t(writer ? 'now.yours' : 'now.read')}</Now> : writer ? <Now state="watch">{t('now.yours')}</Now> : !play ? <Now state="watch">{t('now.watch')}</Now> : done ? <Now state="wait" sub={t('now.change')}>{line}</Now> : <Now state="do">{t(g.k === 'tf' ? 'now.tf' : num ? 'now.num' : g.who ? 'now.who' : vote ? 'now.vote' : proverb ? 'now.end' : 'now.pick')}</Now>}
      <Page onRoom={setRoom} fit={`${g.round}${read ? 'r' : over ? 'o' : 'a'}`} arrow={!over || !!g.note}>{show => <>
        <Question q={head ?? LONE} tag={tag} double={g.x2 ? t('double') : undefined} alone={read} room={room} small={low && over && !proverb}>{g.p && <Picture p={g.p} pk={g.pk} blur={!!g.blur && !over} left={ask ? () => g.dur ? (g.end - now()) / g.dur : 0 : undefined} />}</Question>
        {ask && num && play && <View style={{ gap: space.gap }}><Field code label={t('yours')} value={text} onChangeText={setText} keyboardType="decimal-pad" inputMode="decimal" maxLength={13} placeholder="?" onSubmitEditing={sendNum} />{mineNum !== null && <Say center tone="mut" num>{t('yes', { n: neat(number(mineNum) ?? 0) })}</Say>}</View>}
        {ask && g.who && <People of={people} at={at} onPick={play ? i => send(i) : undefined} label={t('answers')} />}
        {(ask && !num && !g.who || over && !num && !vote) && <View onLayout={e => { top.current = e.nativeEvent.layout.y; }}><Answers fresh={ask} of={answers} at={at} onPick={play && ask ? i => send(i) : undefined} label={t('answers')} right={over ? [g.c] : undefined} n={over ? g.n : undefined} who={over ? here(g.right) : undefined} me={self} onRight={end => setTimeout(() => show(top.current, end), 420)} /></View>}
        {over && vote && <Votes {...{ g, answers, people, at: pick, label: t('answers') }} />}
        {over && num && <Line a={g.a} near={near} mine={play && mineNum !== null ? number(mineNum) ?? 0 : undefined} me={self} />}
        {over && num && g.right.length > 1 && <View style={{ alignItems: 'center' }}><Gather of={here(g.right)} on="bg" /></View>}
        {over && g.note && <Story>{both(g.note as Both)}</Story>}
        {over && !big && !vote && g.pts && Object.keys(g.pts).length > 2 && <Leaders of={Object.entries(g.pts as Record<string, number>).filter(([id]) => who(id)).map(([id, pts]) => ({ p: who(id)!, pts }))} me={play ? me : undefined} />}
      </>}</Page>
      {ask && num && play ? <Btn big off={!fine} onPress={sendNum}>{t(mineNum === null ? 'lock' : 'change')}</Btn> : null}
      {ask && <Answered of={here(g.got)} all={many} end={big && play && !used ? <Double on={dbl} onPress={double} /> : undefined} />}
      {over && play && !vote && (plus > 0 || g.pts?.[me]) ? <Won plus={plus} total={g.pts?.[me] ?? 0} run={g.run?.[me]} me={self} /> : null}
      {boss && (read || over) ? <Btn kind={read ? 'quiet' : 'main'} onPress={() => act({ next: 1 })}>{t(read ? 'show' : g.round < g.of ? 'next' : 'last')}</Btn> : over && !g.timed ? <Say kind="meta" tone="mut" center>{t('moves', { name: who(S.host)?.name ?? '' })}</Say> : null}
    </>
  );
}
/** The whole saying, from its two halves. */
const join = (a: string, b: string) => (a.replace(/…$/, '') + ' ' + b.replace(/^…/, '')).replace(/\s+/g, ' ');

/** How many chose each, as bars, and never who. When it was about people: only those someone chose, the most first. */
function Votes({ g, answers, people, at, label }: { g: GameProps['g']; answers: Answer[]; people: { id: string; name: string }[]; at: number | null; label: string }) {
  const n = g.n as number[]; if (!g.who) return <Answers bars of={answers} at={at} label={label} right={g.top} n={n} />;
  const order = n.map((x, i) => ({ x, i })).filter(o => o.x > 0).sort((a, b) => b.x - a.x); if (!order.length) return null;
  return <Answers bars of={order.map(o => ({ label: people[o.i].name, lead: <Face p={people[o.i]} size={42} /> }))} at={null} label={label} right={order.flatMap((o, k) => g.top.includes(o.i) ? [k] : [])} n={order.map(o => o.x)} />;
}
