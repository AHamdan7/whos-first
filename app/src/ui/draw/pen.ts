import { useMemo, useState } from 'react';
import { linesOf, RUBBER, undos } from '../../rules/ink.js';
import type { Line } from './easel';

const MOST = 899;
const kept: { key: string; ops: any[] } = { key: '', ops: [] };
/** How much of the drawing the person drawing it has here. */
export const penHas = () => kept.ops.length;
/** What the person drawing holds: their ink so far, the pen, and taking things back. `ops` is what has come back from the room, in case this page was opened again. Each step is numbered, so none can be lost or come twice. */
export function usePen(key: string, ops: any[], send: (op: any[], i: number) => void) {
  const [, turn] = useState(0), [c, colour] = useState(0), [w, setW] = useState(1); if (kept.key !== key) { kept.key = key; kept.ops = []; } if (ops.length > kept.ops.length) kept.ops = [...ops];
  const all = kept.ops, put = (op: any[], quiet = false) => { if (all.length < MOST) { send(op, all.length); all.push(op); } if (!quiet) turn(n => n + 1); }, lines = useMemo(() => linesOf(all) as Line[], [all, all.length]);
  return {
    lines, c, w, pen: { get n() { return kept.ops.length; }, c, w }, setW, canUndo: undos(all) > 0,
    /** The rubber starts wide, and a colour after it at the middle size. */ setC(k: number) { colour(k); if (k === RUBBER) setW(2); else if (c === RUBBER) setW(1); },
    /** While the finger is down the ink draws itself, so nothing else is drawn again until it lifts. */ onInk(p: number[], n: number, end: boolean) { if (p.length) put(['l', n, c, w, ...p], !end && all.length > 0); else if (end) turn(k => k + 1); }, undo: () => put(['u']), clear: () => put(['c']),
  };
}
