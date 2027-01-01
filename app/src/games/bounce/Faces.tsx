import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Face } from '../../ui';
import { Spot } from './Spot';

export type Mark = { id: string; face: any; best: number };
/** The others' faces, each at the line of their best go. They move with the scene, which says where a line is on the screen: `where(score)`, or nothing when it's out of sight. */
export function Faces({ of, where }: { of: Mark[]; where?: (score: number) => number | null }) {
  const moves = useRef(new Map<string, (y: number | null) => void>()).current, top = useRef(0), me = useRef<any>(null), latest = useRef(of); latest.current = of;
  useEffect(() => { if (!where) return; let raf = 0; const next = () => { raf = requestAnimationFrame(next); for (const m of latest.current) { const y = where(m.best); moves.get(m.id)?.(y === null ? null : y - top.current - 13); } }; next(); return () => cancelAnimationFrame(raf); }, [where]);
  // Two at the same height stand next to each other.
  const at = new Map<number, number>(), measure = () => me.current?.measureInWindow((_x: number, y: number) => { top.current = y; }); return (
    <View ref={me} onLayout={measure} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, zIndex: 2, pointerEvents: 'none' }}>
      {of.map(m => { const n = at.get(m.best) ?? 0; at.set(m.best, n + 1); return n < 4 && m.best > 0 ? <Spot key={m.id} hold={f => { if (f) moves.set(m.id, f); else moves.delete(m.id); }} style={{ position: 'absolute', end: 2 + n * 22, top: 0 }}><Face p={m.face} size={26} /></Spot> : null; })}
    </View>
  );
}
