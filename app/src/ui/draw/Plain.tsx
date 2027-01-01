import { useEffect, useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import { EDGE } from '../../rules/ink.js';
import { INK } from './look';
import type { Layer } from './InkApp';

type Part = { c: number; w: number; d: string; x: number; y: number };
/** The drawing as plain lines, each as thick all along as it began. For small pictures, and for a phone where Skia won't load. */
export const Plain: Layer = ({ side, give }) => {
  const [, turn] = useState(0), [s] = useState(() => ({ all: [] as Part[], top: [] as Part[] }));
  useEffect(() => {
    const add = (l: Part[], x0: number, y0: number, x1: number, y1: number, w: number, c: number) => { const p = l.at(-1); if (p && p.c === c && Math.abs(p.x - x0) < .01 && Math.abs(p.y - y0) < .01 && p.d.length < 4000) { p.d += `L${x1.toFixed(1)} ${y1.toFixed(1)}`; p.x = x1; p.y = y1; } else l.push({ c, w, d: `M${x0.toFixed(1)} ${y0.toFixed(1)}L${(x1 + .01).toFixed(2)} ${y1.toFixed(1)}`, x: x1, y: y1 }); };
    give({ seg: (a, b, c, d, w, k) => add(s.all, a, b, c, d, w, k), top: (p, c) => { s.top = []; for (let i = 0; i < p.length; i += 5) add(s.top, p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], c); }, wipe: () => { s.all = []; s.top = []; }, done: () => turn(n => n + 1) });
    return () => give(null);
  }, []);
  return <Svg width={side} height={side} viewBox={`0 0 ${EDGE} ${EDGE}`}>{[...s.all, ...s.top].map((p, i) => <Path key={i} d={p.d} fill="none" stroke={INK[p.c]} strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" />)}</Svg>;
};
