import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { EDGE } from '../../rules/ink.js';
import { loadStage } from '../../stage/load';
import { useCalm } from '../theme/motion';
import { Easel, type Brush, type Line } from './easel';
import { Plain } from './Plain';

export type InkProps = {
  lines: Line[];
  /** 'now' at once, 'flow' as it comes from another phone, or how many ms it should take to be drawn again from the start. */ how?: 'now' | 'flow' | number;
  /** Lets this person draw: the number of their next line, its colour and its width. */ pen?: { n: number; c: number; w: number } | null;
  /** The points they've just drawn: for line `n`, and whether the finger has gone. */ onInk?(p: number[], n: number, end: boolean): void;
  /** What they draw disappears at once. */ ghost?: boolean;
  /** A small picture among others. */ small?: boolean; label?: string; /** All of it is on the paper. */ onDone?(): void;
};
export type Layer = ComponentType<{ side: number; give(b: Brush | null): void }>;
let skia: Layer | null = null;

/** The ink on a drawing, filling the square it's in. Skia draws it. Small pictures, and a phone where Skia won't load, get plain lines. In a browser: Ink.web.tsx. */
export function Ink({ lines, how = 'now', pen, onInk, ghost, small, label, onDone }: InkProps) {
  const easel = useRef<Easel>(null), E = easel.current ??= new Easel(), [side, setSide] = useState(0), [, got] = useState(0), calm = useCalm(), loop = useRef(0), now = useRef({ pen, onInk, ghost, onDone }); now.current = { pen, onInk, ghost, onDone };
  const goes = typeof how === 'number' && calm ? 'now' : how, Layer = !small && skia ? skia : Plain;
  useEffect(() => { let on = true; if (!small && !skia) loadStage().then(() => import('../../stage/all')).then(m => { skia = m.InkSkia; if (on) got(n => n + 1); }).catch(() => {}); return () => { on = false; cancelAnimationFrame(loop.current); loop.current = 0; }; }, []);
  const run = useMemo(() => { let was = 0; const turn = () => { const t = performance.now(), more = E.step(Math.min(100, t - was)); was = t; loop.current = more ? requestAnimationFrame(turn) : 0; if (!more) now.current.onDone?.(); }; return () => { if (!loop.current) { was = performance.now(); loop.current = requestAnimationFrame(turn); } }; }, []);
  useEffect(() => { E.show(lines, goes); if (goes === 'now') now.current.onDone?.(); else run(); }, [lines, goes]);
  useEffect(() => { if (!pen) return; E.onInk = (p, n, end) => now.current.onInk?.(p, n, end); const w = setInterval(() => E.flush(), 240); return () => { clearInterval(w); E.up(); }; }, [!!pen]);
  const at = (e: GestureResponderEvent) => { const v = (x: number) => Math.min(EDGE, Math.max(0, x / side * EDGE)); return [v(e.nativeEvent.locationX), v(e.nativeEvent.locationY), performance.now()] as const; };
  const hand = pen && side ? {
    onStartShouldSetResponder: () => true, onMoveShouldSetResponder: () => true, onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => { const { pen: p, ghost: g } = now.current; if (!p) return; E.down(p.n, p.c, p.w, ...at(e), g); if (g) run(); },
    onResponderMove: (e: GestureResponderEvent) => { E.move(...at(e)); E.paint(); }, onResponderRelease: () => E.up(), onResponderTerminate: () => E.up(),
  } : null;
  return <View {...hand} accessible accessibilityRole="image" accessibilityLabel={label} testID="ink" onLayout={e => setSide(e.nativeEvent.layout.width)} style={{ width: '100%', height: '100%' }}><View style={{ pointerEvents: 'none' }}>{side > 0 && <Layer side={side} give={b => E.use(b)} />}</View></View>;
}
