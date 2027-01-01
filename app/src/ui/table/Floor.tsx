import { useEffect, useSyncExternalStore } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { RoomPicture } from '../RoomPicture';
import { useTheme } from '../theme';

/** Where the table is on the screen: its middle, and how far its edge is from there. */
export type At = { cx: number; cy: number; a: number; b: number };
let at: At | null = null; const tell = new Set<() => void>();
/** The game says where its table is, and the picture behind it is stretched to match. Null when the game goes. */
export const setTable = (to: At | null) => { if (JSON.stringify(to) === JSON.stringify(at)) return; at = to; tell.forEach(f => f()); };
const MID = { x: 195, y: 345, a: 141.5, b: 231.5, w: 390, h: 844 };       // the table in the picture

/** How the picture is stretched so the table in it is at `u`, and where its edge really is then. It always covers the screen, so the table can come out a little larger than asked. */
export function floor(u: At, w: number, h: number) {
  const sx = Math.max(u.a / MID.a, Math.min(w, 620) / 2 / MID.x), sy = Math.max(u.b / MID.b, u.cy / MID.y, (h - u.cy) / (MID.h - MID.y));
  return { sx, sy, a: MID.a * sx, b: MID.b * sy };
}
/** The card table, filling the screen behind a game. On a wide screen the picture stays in the middle, on a plain floor. */
export function TableFloor() {
  const t = useSyncExternalStore(f => { tell.add(f); return () => { tell.delete(f); }; }, () => at), { width: w, height: h } = useWindowDimensions(), { color: c } = useTheme(), u = t ?? { cx: w / 2, cy: h * .43, a: 141.5 * Math.min(w, 480) / 390, b: h * .26 };
  const { sx, sy } = floor(u, w, h); useEffect(() => () => setTable(null), []);
  return <View aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', backgroundColor: c.bg }}><RoomPicture what="table" stretch style={{ left: u.cx - MID.x * sx, top: u.cy - MID.y * sy, width: MID.w * sx, height: MID.h * sy, right: undefined, bottom: undefined }} /></View>;
}
