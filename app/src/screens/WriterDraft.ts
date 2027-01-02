import { useEffect, useRef, useState } from 'react';
import { me } from '../net/me';
import { begun, blank, draft, fresh, keepDraft, MOST, note, older, startOver, tidyPics, type Draft, type Q } from '../net/quizbox';
import { uid } from '../rules/util.js';

/** What's being written, kept on this phone with every letter. `at` is the question that's open. */
export function useDraft(fun: boolean) {
  const [d, set] = useState<Draft>(() => { const s = draft(fun); return s ? { ...s, name: s.name || me().name, list: s.list.map(q => ({ ...q, i: q.i ?? uid(), o: [...(q.o ?? []), '', '', '', ''].slice(0, 4) })) } : fresh(fun, me().name); });
  const now = useRef(d), [at, go] = useState(0), [safe, setSafe] = useState(true), [gone, setGone] = useState<{ q: Q; i: number } | null>(null);
  const put = (x: Draft) => { now.current = x; set(x); }, keep = (n: Partial<Draft>) => { const x = { ...now.current, ...n, t: Date.now() }; delete x.played; put(x); setSafe(keepDraft(fun, x)); };
  useEffect(() => () => tidyPics(), []);
  useEffect(() => { if (!gone) return; const w = setTimeout(() => setGone(null), 12000); return () => clearTimeout(w); }, [gone]);
  return {
    d, at: Math.min(at, d.list.length - 1), safe, gone, go, full: d.list.length >= MOST, old: !d.played && d.list.length < 2 ? older(fun) : null,
    name: (name: string) => keep({ name }), carryOn: () => keep({}),
    /** Changes one question, wherever the page has gone since. */
    edit: (i: string, more: Partial<Q>) => keep({ list: now.current.list.map(q => q.i === i ? { ...q, ...more } : q) }),
    /** In both languages, or not. What was written in the second one is kept either way. */
    both: (on: boolean) => keep({ two: on ? 1 : undefined }),
    /** These lines were given to be translated: each has a number that stays its own. Nothing of the quiz changes by it. Gives back every line so far. */
    give(gave: string[]) { const was = now.current.out ?? [], out = was.length > 400 ? gave : [...was, ...gave.filter(x => !was.includes(x))], x = { ...now.current, out, gave }; put(x); setSafe(keepDraft(fun, x)); return out; },
    same: (tr: Record<string, string>) => keep({ tr: { ...now.current.tr, ...tr } }),
    add() { const l = now.current.list, last = l.length - 1; if (l.length >= MOST) return; keep({ list: [...l, blank(fun)] }); go(last + 1); },
    remove(i: number) { const l = now.current.list, rest = l.filter((_, k) => k !== i); setGone({ q: l[i], i }); keep({ list: rest.length ? rest : [blank(fun)] }); go(Math.max(0, Math.min(i, rest.length - 1))); },
    undo() { if (!gone) return; const l = now.current.list, only = l.length === 1 && !begun(l[0]) ? [] : l; keep({ list: [...only.slice(0, gone.i), gone.q, ...only.slice(gone.i)] }); go(gone.i); setGone(null); },
    move(i: number, by: -1 | 1) { const l = [...now.current.list], to = i + by; if (to < 0 || to >= l.length) return; [l[i], l[to]] = [l[to], l[i]]; keep({ list: l }); go(to); },
    over() { const n = startOver(fun, now.current.name); go(0); put(n); setGone(null); },
    back() { const o = older(fun); if (o) { const x = { ...o }; delete x.played; go(0); keep(x); } },
  };
}
export type Work = ReturnType<typeof useDraft>;
export { note };
