import { EDGE } from '../../rules/ink.js';
import { font, hasArabic } from '../theme/fonts';
import type { Drawn } from './album';
import { Easel } from './easel';
import { GHOST, INK, PAPER, PAPER_LINE } from './look';

export type Sent = 'sent' | 'saved' | 'no';
const W = 1080, PAD = 40;
/** One drawing with what it is and whose, or all of them together, two or three in a row. */
export function drawAll(list: Drawn[], title: string, by: (name: string) => string, L: 'en' | 'ar'): HTMLCanvasElement {
  const one = list.length === 1, cols = one ? 1 : list.length > 6 ? 3 : 2, gap = 26, side = (W - 2 * PAD - (cols - 1) * gap) / cols, foot = one ? 150 : 96, top = one ? PAD : 150, rows = Math.ceil(list.length / cols), el = document.createElement('canvas'), x = el.getContext('2d')!; el.width = W; el.height = top + rows * (side + foot) + (rows - 1) * 10 + 20;
  const say = (t: string, at: number, y: number, s: number, w: 400 | 700, col: string, most: number) => { let z = s; const ar = hasArabic(t), set = () => { x.font = `${ar ? w : 400} ${z}px ${ar ? 'system-ui, sans-serif' : `${font[w]}, system-ui, sans-serif`}`; }; set(); while (x.measureText(t).width > most && z > s * .6) { z -= 2; set(); } x.fillStyle = col; x.textAlign = 'center'; x.direction = L === 'ar' ? 'rtl' : 'ltr'; x.fillText(t, at, y); };
  x.fillStyle = PAPER; x.fillRect(0, 0, W, el.height); if (!one) say(title, W / 2, 98, 58, 700, INK[0], W - 2 * PAD);
  list.forEach((d, i) => {
    const left = PAD + (L === 'ar' ? cols - 1 - i % cols : i % cols) * (side + gap), y = top + Math.floor(i / cols) * (side + foot + 10), E = new Easel(), k = side / EDGE;
    x.save(); x.translate(left, y); x.beginPath(); x.roundRect(0, 0, side, side, 20); x.clip(); x.scale(k, k); x.lineCap = 'round'; x.lineJoin = 'round';
    const line = (x0: number, y0: number, x1: number, y1: number, w: number, c: number) => { x.strokeStyle = INK[c]; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1 + (x0 === x1 && y0 === y1 ? .01 : 0), y1); x.stroke(); };
    let end: number[] = [], ink = 0; const settle = () => { for (let j = 0; j < end.length; j += 5) line(end[j], end[j + 1], end[j + 2], end[j + 3], end[j + 4], ink); };
    E.use({ seg: line, top: (p, c) => { end = p; ink = c; }, wipe() {}, done() {} }); E.show(d.lines, 'now'); settle(); x.restore();
    x.strokeStyle = PAPER_LINE; x.lineWidth = 2; x.beginPath(); x.roundRect(left, y, side, side, 20); x.stroke();
    say(d[L], left + side / 2, y + side + (one ? 70 : 44), one ? 56 : 34, 700, INK[0], side); say(one ? by(d.name) : d.name, left + side / 2, y + side + (one ? 120 : 80), one ? 34 : 26, 400, GHOST, side);
  });
  return el;
}
export async function shareDrawings(list: Drawn[], _sheet: unknown, title: string, by: (name: string) => string, L: 'en' | 'ar'): Promise<Sent> {
  try {
    const el = drawAll(list, title, by, L), blob = await new Promise<Blob | null>(ok => el.toBlob(ok, 'image/png')); if (!blob) return 'no'; const file = new File([blob], 'layali-drawings.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); return 'sent'; } catch (e) { if ((e as Error).name === 'AbortError') return 'sent'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'saved';
  } catch { return 'no'; }
}
