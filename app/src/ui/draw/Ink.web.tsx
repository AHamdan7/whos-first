import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { EDGE } from '../../rules/ink.js';
import { useCalm } from '../theme/motion';
import { Easel, type Brush } from './easel';
import type { InkProps } from './InkApp';
import { GHOST, INK, RUB, WIDE } from './look';
import { RUBBER } from '../../rules/ink.js';

export type { InkProps } from './InkApp';
// As many dots as this screen can show on the largest paper, and no more: fewer to paint is less to wait for.
const LARGE = typeof window === 'undefined' ? 1100 : Math.round(Math.max(600, Math.min(1100, Math.min(innerWidth, 440) * (devicePixelRatio || 1))));
/** The same as Ink.tsx, drawn by the browser's own canvas: nothing to download, and nothing between the finger and the ink. */
export function Ink({ lines, how = 'now', pen, onInk, ghost, small, label, onDone }: InkProps) {
  const base = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null), easel = useRef<Easel>(null), calm = useCalm(), size = small ? 360 : LARGE, now = useRef({ pen, onInk, ghost, onDone }); now.current = { pen, onInk, ghost, onDone };
  const E = easel.current ??= new Easel(), loop = useRef(0), goes = typeof how === 'number' && calm ? 'now' : how;
  const run = useMemo(() => { let was = 0; const turn = (t: number) => { const more = E.step(Math.min(100, t - was)); was = t; loop.current = more ? requestAnimationFrame(turn) : 0; if (!more) now.current.onDone?.(); }; return () => { if (!loop.current) { was = performance.now(); loop.current = requestAnimationFrame(turn); } }; }, []);
  useEffect(() => {
    const a = base.current!.getContext('2d')!, b = over.current!.getContext('2d')!, k = size / EDGE; for (const x of [a, b]) { x.setTransform(k, 0, 0, k, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round'; } let ring: number[] | null = null;
    const line = (x: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number) => { x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 === x1 && y0 === y1 ? x1 + .01 : x1, y1); x.stroke(); };
    const brush: Brush = {
      seg(x0, y0, x1, y1, w, c) { a.strokeStyle = INK[c]; line(a, x0, y0, x1, y1, w); },
      top(p, c) { b.clearRect(0, 0, EDGE, EDGE); b.strokeStyle = INK[c]; for (let i = 0; i < p.length; i += 5) line(b, p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4]); ring = c === RUBBER && E.drawing && p.length ? p.slice(-3, -1) : null; if (ring) { b.lineWidth = 1.5; b.strokeStyle = GHOST; b.beginPath(); b.arc(ring[0], ring[1], WIDE[now.current.pen?.w ?? 1] * RUB / 2, 0, 7); b.stroke(); } },
      wipe() { a.clearRect(0, 0, EDGE, EDGE); b.clearRect(0, 0, EDGE, EDGE); }, done() {},
    };
    E.use(brush); return () => { E.use(null); cancelAnimationFrame(loop.current); loop.current = 0; };
  }, [size]);
  useEffect(() => { E.show(lines, goes); if (goes === 'now') now.current.onDone?.(); else run(); }, [lines, goes]);
  // This hand. Everything the finger did since the last picture is used, not only where it is now.
  useEffect(() => {
    const el = over.current!; if (!pen) return; let id = -1;
    E.onInk = (p, n, end) => now.current.onInk?.(p, n, end);
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(), v = (x: number) => Math.min(EDGE, Math.max(0, x)); return [v((e.clientX - r.left) / r.width * EDGE), v((e.clientY - r.top) / r.height * EDGE)] as const; };
    const down = (e: PointerEvent) => { const { pen: p, ghost: g } = now.current; if (id >= 0 || !p || e.button > 0) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch { /* fine */ } E.down(p.n, p.c, p.w, ...at(e), e.timeStamp, g); if (g) run(); };
    const move = (e: PointerEvent) => { if (e.pointerId !== id) return; const all = e.getCoalescedEvents?.() ?? []; for (const x of all.length ? all : [e]) E.move(...at(x), x.timeStamp); E.paint(); };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; E.up(); };
    const stop = (e: Event) => e.preventDefault();
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('touchstart', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false }); const w = setInterval(() => E.flush(), 240);
    return () => { clearInterval(w); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); E.up(); };
  }, [!!pen]);
  const all = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
  return <View role={label ? 'img' : undefined} aria-label={label} testID="ink" style={{ width: '100%', height: '100%' }}><canvas ref={base} width={size} height={size} style={all} /><canvas ref={over} width={size} height={size} style={{ ...all, touchAction: pen ? 'none' : 'auto', cursor: pen ? 'crosshair' : undefined, pointerEvents: pen ? 'auto' : 'none' }} /></View>;
}
