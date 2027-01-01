import { useState } from 'react';
import { View } from 'react-native';
import { both } from '../games/say';
import type { Q } from '../net/quizbox';
import { number } from '../rules/util.js';
import { Face, portraits, Say, Seg, space, useTheme } from '../ui';
import { Answers, Letter, Line, People, Picture, Question, quizWords, Story, Sym, Tile } from '../ui/quiz';
import { useT } from '../words';
import * as words from './writer.words';

const turn = (q: Q, n: number) => [...q.i].reduce((a, x) => a + x.charCodeAt(0), 0) % n;
/** A question as the family will see it, before and after it's answered. The people in it are made up. */
export function See({ q, n, all }: { q: Q; n: number; all: number }) {
  const { t, L } = useT(words), { t: g } = useT(quizWords), [over, setOver] = useState(false), faces = t('see.people').split(/, |, /).map((name, i) => ({ id: 's' + i, name, av: portraits[(i * 7 + 3) % portraits.length].n }));
  const vote = q.k === 'vote', num = q.k === 'num', o = q.k === 'tf' ? ['✓', '✗'] : q.o.map(x => x.trim()).filter((x, i) => x || i < 2), by = q.k || !o.length ? 0 : turn(q, o.length), list = [...o.slice(o.length - by), ...o.slice(0, o.length - by)], right = q.k === 'tf' ? q.a === 1 ? 1 : 0 : by, a = number(q.a) ?? 0, step = Math.max(1, Math.round(Math.abs(a) * (Math.abs(a) > 1000 ? .002 : .1)));
  const text = (x: string) => both(x)[L], answers = list.map((x, i) => q.k === 'tf' ? { label: g(i ? 'false' : 'true'), lead: <Tile><Sym name={i ? 'x' : 'tick'} /></Tile> } : { label: text(x) || '…', lead: <Letter i={i} /> }), some = list.map((_, i) => i === right ? 3 : i === (right + 1) % list.length ? 2 : 0);
  return (
    <View style={{ gap: space.mid }}>
      <Seg label={t('see.t')} of={[{ k: 'q', label: t('see.q') }, { k: 'a', label: t('see.a') }]} at={over ? 'a' : 'q'} onPick={k => setOver(k === 'a')} />
      <Say kind="meta" tone="mut">{t('of', { n, all })}</Say>
      <Question q={both(q.q.trim() || t('see.blank'))} tag={vote ? g('fun') : undefined} double={q.x2 && !vote ? g('double') : undefined}>{q.p ? <Picture p={q.p} pk={q.pk} blur={!!q.blur && !over} left={() => 1 - Date.now() / 7000 % 1} /> : null}</Question>
      {num ? over ? <Line a={a} near={[{ p: faces[1], v: a }, { p: faces[3], v: a + step }, { p: faces[0], v: a - 2 * step }]} /> : <Blank text={t('see.num')} />
        : q.who && vote ? over ? <Answers bars label={g('answers')} at={null} right={[0]} n={[3, 2, 1]} of={[faces[2], faces[0], faces[4]].map(p => ({ label: p.name, lead: <Face p={p} size={42} /> }))} /> : <People of={faces} at={null} label={g('answers')} />
        : vote ? <Answers key={String(over)} bars={over} label={g('answers')} of={answers} at={null} right={over ? [0] : undefined} n={over ? list.map((_, i) => [3, 2, 1, 0][i]) : undefined} />
        : <Answers key={String(over)} label={g('answers')} of={answers} at={null} right={over ? [right] : undefined} n={over ? some : undefined} who={over ? faces.slice(0, 3) : undefined} />}
      {over && q.note?.trim() ? <Story>{both(q.note.trim())}</Story> : null}
    </View>
  );
}
const Blank = ({ text }: { text: string }) => { const { color: c } = useTheme(); return <View style={{ minHeight: 76, borderRadius: 20, borderWidth: 2, borderColor: c.surf2, backgroundColor: c.surf, alignItems: 'center', justifyContent: 'center' }}><Say kind="h3" tone="mut">{text}</Say></View>; };
