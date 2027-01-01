import { Canvas, Group, PaintStyle, Picture, Skia, StrokeCap, type SkPicture } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { EDGE } from '../../rules/ink.js';
import { INK } from './look';
import type { Layer } from './InkApp';

const FULL = 2000;       // pieces in one picture at most, before a new one is begun
const colours = INK.map(c => Skia.Color(c));
const record = (draw: (c: ReturnType<ReturnType<typeof Skia.PictureRecorder>['beginRecording']>) => void) => { const r = Skia.PictureRecorder(); draw(r.beginRecording(Skia.XYWHRect(0, 0, EDGE, EDGE))); return r.finishRecordingAsPicture(); };
/** The ink drawn by Skia. Fetched only after loadStage(). */
const InkSkia: Layer = ({ side, give }) => {
  const pic = useSharedValue<SkPicture>(record(() => {}));
  useEffect(() => {
    const paint = Skia.Paint(); paint.setAntiAlias(true); paint.setStyle(PaintStyle.Stroke); paint.setStrokeCap(StrokeCap.Round); let old: SkPicture[] = [], now: number[] = [], top: number[] = [];
    const lay = (c: Parameters<Parameters<typeof record>[0]>[0], l: number[]) => { for (let i = 0; i < l.length; i += 6) { paint.setColor(colours[l[i + 5]]); paint.setStrokeWidth(l[i + 4]); c.drawLine(l[i], l[i + 1], l[i] === l[i + 2] && l[i + 1] === l[i + 3] ? l[i + 2] + .01 : l[i + 2], l[i + 3], paint); } };
    give({
      seg(a, b, c, d, w, k) { now.push(a, b, c, d, w, k); if (now.length >= FULL * 6) { const l = now; now = []; old.push(record(x => lay(x, l))); } },
      top(p, c) { top = []; for (let i = 0; i < p.length; i += 5) top.push(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], c); },
      wipe() { old = []; now = []; top = []; },
      done() { if (now.length > 400 * 6) { const l = now; now = []; old.push(record(x => lay(x, l))); } const all = old, a = now, b = top; pic.value = record(x => { for (const p of all) x.drawPicture(p); lay(x, a); lay(x, b); }); },
    });
    return () => give(null);
  }, []);
  return <Canvas style={{ width: side, height: side }}><Group transform={[{ scale: side / EDGE }]}><Picture picture={pic} /></Group></Canvas>;
};
export default InkSkia;
