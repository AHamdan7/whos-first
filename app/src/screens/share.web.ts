import { Image as RNImage } from 'react-native';
import { colourOf, portrait } from '../ui';
import { photoNow } from '../ui/photos';
import { MOON, SEATS } from '../ui/logo-shapes';
import { ON_PEOPLE, type Colours } from '../ui/theme';
import { font, hasArabic } from '../ui/theme/fonts';
import type { Night } from './share';

export type { Night } from './share';
const W = 1080, PAD = 72;
const load = (src: string) => new Promise<HTMLImageElement | null>(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
/** The same picture as SharePoster.tsx, drawn on a canvas, because a browser can't take a picture of its own page. */
export async function drawNight(n: Night, c: Colours): Promise<HTMLCanvasElement> {
  const two = n.people.length > 8, cols = two ? 2 : 1, row = two ? 142 : 166, H = PAD * 2 + 190 + Math.ceil(n.people.length / cols) * row, el = document.createElement('canvas'), x = el.getContext('2d')!; el.width = W; el.height = H;
  const faces = await Promise.all(n.people.map(({ p }) => { const s = photoNow(p.ph) ?? RNImage.resolveAssetSource?.(portrait(p.av)?.src as never)?.uri ?? (portrait(p.av)?.src as unknown as { uri?: string })?.uri ?? portrait(p.av)?.src; return typeof s === 'string' ? load(s) : null; }));
  const say = (t: string, at: number, y: number, s: number, w: 400 | 600 | 700, col: string, most: number, mid = false) => { let z = s; const set = () => { x.font = `${hasArabic(t) ? w : 400} ${z}px ${hasArabic(t) ? 'system-ui, sans-serif' : `${font[w]}, system-ui, sans-serif`}`; }; set(); while (x.measureText(t).width > most && z > s * .6) { z -= 2; set(); } x.fillStyle = col; x.direction = hasArabic(t) ? 'rtl' : 'ltr'; x.textAlign = mid ? 'center' : n.rtl ? 'right' : 'left'; x.fillText(t, at, y); };
  x.fillStyle = c.bg; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, -200, 0, W / 2, -200, 1100); g.addColorStop(0, c.glow); g.addColorStop(1, c.bg); x.globalAlpha = .5; x.fillStyle = g; x.fillRect(0, 0, W, 900); x.globalAlpha = 1;
  const flip = (v: number) => n.rtl ? W - v : v;
  x.save(); x.translate(flip(PAD) - (n.rtl ? 144 : 0), PAD); x.scale(1.44, 1.44); SEATS.forEach((d, i) => { x.fillStyle = i % 2 ? c.mk2 : c.mk3; x.fill(new Path2D(d)); }); x.fillStyle = c.mk1; x.fill(new Path2D(MOON)); x.restore();
  say(n.title, flip(PAD + 184), PAD + 66, 68, 700, c.ink, W - 2 * PAD - 184); say(n.sub, flip(PAD + 184), PAD + 122, 38, 400, c.mut, W - 2 * PAD - 184);
  n.people.forEach(({ p, title, place }, i) => {
    const wide = (W - 2 * PAD) / cols, left = PAD + (i % cols) * wide, y = PAD + 190 + Math.floor(i / cols) * row + row / 2, r = two ? 50 : 62, cx = left + r, at = (v: number) => flip(v), f = faces[i];
    x.save(); x.beginPath(); x.arc(at(cx), y, r, 0, 7); x.clip(); x.fillStyle = colourOf(p); x.fillRect(at(cx) - r, y - r, 2 * r, 2 * r); if (f) { const k = Math.max(2 * r / f.width, 2 * r / f.height); x.drawImage(f, at(cx) - f.width * k / 2, y - f.height * k / 2, f.width * k, f.height * k); } else say([...p.name][0] ?? '', at(cx), y + r * .34, r, 700, ON_PEOPLE, 2 * r, true); x.restore();
    if (place === 1) { x.strokeStyle = c.ring; x.lineWidth = 7; x.beginPath(); x.arc(at(cx), y, r + 9, 0, 7); x.stroke(); }
    const tx = left + 2 * r + 34, most = wide - 2 * r - 54 - (place && !two ? 100 : 0); say(title, at(tx), y - 2, two ? 38 : 48, 700, c.ink, most); say(p.name, at(tx), y + (two ? 42 : 50), two ? 32 : 38, 400, c.mut, most);
    if (place && !two) { const bx = at(left + wide - 42); x.fillStyle = place === 1 ? c.cta : c.surf2; x.beginPath(); x.arc(bx, y, 42, 0, 7); x.fill(); x.textAlign = 'center'; x.direction = 'ltr'; x.font = `44px ${font[700]}`; x.fillStyle = place === 1 ? c.ctai : c.ink; x.fillText(String(place), bx, y + 15); }
  });
  return el;
}
export async function shareNight(n: Night, c: Colours): Promise<'sent' | 'saved' | 'no'> {
  try {
    const el = await drawNight(n, c), blob = await new Promise<Blob | null>(ok => el.toBlob(ok, 'image/png')); if (!blob) return 'no';
    const file = new File([blob], 'layali.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); return 'sent'; } catch (e) { if ((e as Error).name === 'AbortError') return 'sent'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'layali.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'saved';
  } catch { return 'no'; }
}
