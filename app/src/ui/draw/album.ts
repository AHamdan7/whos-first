import { store } from '../../net/store';
import type { Line } from './easel';

// The night's drawings, kept on each phone by itself: everyone has seen every line of them already, so nothing more is sent.
export type Drawn = { k: string; /** Who drew it. */ name: string; /** What it is, in both languages. */ en: string; ar: string; lines: Line[] };
type Album = { night: string; list: Drawn[] };
const MOST = 30, NEAR = 5;
/** Fewer points, where more wouldn't be seen: a third of the space. */
export const thin = (l: Line): Line => { const p = l.p.slice(0, 2); for (let i = 2; i < l.p.length; i += 2) if (i === l.p.length - 2 || Math.hypot(l.p[i] - p.at(-2)!, l.p[i + 1] - p.at(-1)!) >= NEAR) p.push(Math.round(l.p[i]), Math.round(l.p[i + 1])); return { n: l.n, c: l.c, w: l.w, p }; };
export const album = {
  of(night: string): Drawn[] { const a = store.get<Album>('album'); return a?.night === night ? a.list : []; },
  keep(night: string, d: Drawn) { if (!d.lines.length) return; const was = album.of(night); if (!was.some(x => x.k === d.k)) store.set('album', { night, list: [...was, { ...d, lines: d.lines.map(thin) }].slice(-MOST) } satisfies Album); },
};
