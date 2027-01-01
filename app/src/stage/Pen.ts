import { ClipOp, PaintStyle, Skia, StrokeCap, StrokeJoin, TileMode, type SkCanvas, type SkPaint, type SkPath, type SkPicture, type SkShader } from '@shopify/react-native-skia';

// Everything a scene draws goes through here. Each picture is recorded afresh, so nothing may be made for it that isn't thrown away again:
// colours, soft edges and shapes that come back are kept, and the rest is given back to the engine at once.
const colours = new Map<string, Float32Array>(), col = (c: string) => { let v = colours.get(c); if (!v) colours.set(c, v = Skia.Color(c) as Float32Array); return v; };
const fine = (kind: PaintStyle) => { const p = Skia.Paint(); p.setAntiAlias(true); p.setStyle(kind); p.setStrokeCap(StrokeCap.Round); p.setStrokeJoin(StrokeJoin.Round); return p; };
const clear = (c: string) => c.slice(0, 7) + '00';

export class Pen {
  c!: SkCanvas; private rec: ReturnType<typeof Skia.PictureRecorder> | null = null; private f = fine(PaintStyle.Fill); private s = fine(PaintStyle.Stroke); private g = fine(PaintStyle.Fill);
  private shades = new Map<string, SkShader>(); private kept = new Map<string, SkPicture>(); private b = Skia.PathBuilder.Make(); private cut: SkPath[] = [];
  /** Starts a picture. It says how far it may reach on every side: left alone, a kept picture reaches only right and down from its own 0, 0, and is thrown out when that's off the screen. */ begin() { this.rec = Skia.PictureRecorder(); this.c = this.rec.beginRecording(Skia.XYWHRect(-1e4, -1e4, 2e4, 2e4)); }
  end(): SkPicture { const p = this.rec!.finishRecordingAsPicture(); this.rec!.dispose(); this.rec = null; this.cut.forEach(x => x.dispose()); this.cut.length = 0; return p; }
  /** Gives everything back. */
  free() { this.kept.forEach(p => p.dispose()); this.shades.forEach(p => p.dispose()); this.kept.clear(); this.shades.clear(); this.f.dispose(); this.s.dispose(); this.g.dispose(); this.b.dispose(); }
  private fill(c: string, a: number): SkPaint { this.f.setColor(col(c)); if (a < 1) this.f.setAlphaf(a * (col(c)[3] ?? 1)); return this.f; }
  private line1(c: string, a: number, w: number): SkPaint { this.s.setColor(col(c)); if (a < 1) this.s.setAlphaf(a * (col(c)[3] ?? 1)); this.s.setStrokeWidth(w); return this.s; }
  private shade(k: string, make: () => SkShader, a: number) { let s = this.shades.get(k); if (!s) this.shades.set(k, s = make()); this.g.setShader(s); this.g.setAlphaf(a); return this.g; }
  private shape(p: number[], close: boolean) { const b = this.b; b.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) b.lineTo(p[i], p[i + 1]); if (close) b.close(); const x = b.detach(); this.cut.push(x); return x; }

  rect(x: number, y: number, w: number, h: number, c: string, a = 1) { this.c.drawRect(Skia.XYWHRect(x, y, w, h), this.fill(c, a)); }
  round(x: number, y: number, w: number, h: number, r: number, c: string, a = 1) { this.c.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r), this.fill(c, a)); }
  disc(x: number, y: number, r: number, c: string, a = 1) { this.c.drawCircle(x, y, r, this.fill(c, a)); }
  oval(x: number, y: number, rx: number, ry: number, c: string, a = 1) { this.c.drawOval(Skia.XYWHRect(x - rx, y - ry, rx * 2, ry * 2), this.fill(c, a)); }
  ring(x: number, y: number, r: number, w: number, c: string, a = 1) { this.c.drawCircle(x, y, r, this.line1(c, a, w)); }
  hoop(x: number, y: number, rx: number, ry: number, w: number, c: string, a = 1) { this.c.drawOval(Skia.XYWHRect(x - rx, y - ry, rx * 2, ry * 2), this.line1(c, a, w)); }
  /** Part of a ring: degrees, from three o'clock and round with the clock. */
  arc(x: number, y: number, rx: number, ry: number, from: number, sweep: number, w: number, c: string, a = 1) { this.c.drawArc(Skia.XYWHRect(x - rx, y - ry, rx * 2, ry * 2), from, sweep, false, this.line1(c, a, w)); }
  line(x1: number, y1: number, x2: number, y2: number, w: number, c: string, a = 1) { this.c.drawLine(x1, y1, x2, y2, this.line1(c, a, w)); }
  /** A filled shape: x, y, x, y, … */
  poly(p: number[], c: string, a = 1) { if (p.length > 4) this.c.drawPath(this.shape(p, true), this.fill(c, a)); }
  /** A line through these points. */
  trail(p: number[], w: number, c: string, a = 1, close = false) { if (p.length > 2) this.c.drawPath(this.shape(p, close), this.line1(c, a, w)); }
  /** A bent line: from, by way of, to. */
  bend(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, w: number, c: string, a = 1) { this.b.moveTo(x1, y1).quadTo(cx, cy, x2, y2); const p = this.b.detach(); this.cut.push(p); this.c.drawPath(p, this.line1(c, a, w)); }
  /** A box whose colour changes from top to bottom (or from left to right). `at`: where each colour is, 0 to 1. */
  fade(x: number, y: number, w: number, h: number, cs: string[], { at, side, a = 1 }: { at?: number[]; side?: boolean; a?: number } = {}) {
    if (w <= 0 || h <= 0) return; const p = this.shade(`f${side ? 1 : 0}${cs}${at}`, () => Skia.Shader.MakeLinearGradient({ x: 0, y: 0 }, side ? { x: 1, y: 0 } : { x: 0, y: 1 }, cs.map(col), at ?? null, TileMode.Clamp), a);
    this.c.save(); this.c.translate(x, y); this.c.scale(w, h); this.c.drawRect(Skia.XYWHRect(0, 0, 1, 1), p); this.c.restore();
  }
  /** The same, in any shape. */
  polyFade(p: number[], cs: string[], o?: { at?: number[]; side?: boolean; a?: number; /** Where the first and last colour are, if not at the edges of the shape. */ from?: number; to?: number }) {
    if (p.length < 6) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
    this.c.save(); this.c.clipPath(this.shape(p, true), ClipOp.Intersect, true); const a = o?.from ?? (o?.side ? x0 : y0), b = o?.to ?? (o?.side ? x1 : y1);
    if (o?.side) this.fade(a, y0 - 1, b - a, y1 - y0 + 2, cs, o); else { this.fade(x0 - 1, a, x1 - x0 + 2, b - a, cs, o); if (a > y0) this.rect(x0 - 1, y0 - 1, x1 - x0 + 2, a - y0 + 1.5, cs[0], o?.a); if (b < y1) this.rect(x0 - 1, b - .5, x1 - x0 + 2, y1 - b + 1.5, cs[cs.length - 1], o?.a); } this.c.restore();
  }
  /** Light or shadow that's strongest in the middle and gone at the edge. `hard` 0 to 1: how much of it is full. */
  soft(x: number, y: number, rx: number, ry: number, c: string, a = 1, hard = 0) {
    const p = this.shade(`s${c}${hard}`, () => Skia.Shader.MakeRadialGradient({ x: 0, y: 0 }, 1, (hard ? [c, c, clear(c)] : [c, c.slice(0, 7) + '70', clear(c)]).map(col), hard ? [0, hard, 1] : [0, .45, 1], TileMode.Clamp), a);
    this.c.save(); this.c.translate(x, y); this.c.scale(rx, ry); this.c.drawCircle(0, 0, 1, p); this.c.restore();
  }
  /** A ball with the light on it: where it's lit, its own colour, and its dark side. The light comes from the upper left, or (lx, ly). */
  ball(x: number, y: number, r: number, cs: string[], a = 1, lx = -.35, ly = -.45) {
    const p = this.shade(`b${cs}${lx}${ly}`, () => Skia.Shader.MakeTwoPointConicalGradient({ x: lx, y: ly }, .02, { x: 0, y: 0 }, 1.08, cs.map(col), cs.length === 3 ? [0, .5, 1] : null, TileMode.Clamp), a);
    this.c.save(); this.c.translate(x, y); this.c.scale(r, r); this.c.drawCircle(0, 0, 1, p); this.c.restore();
  }
  /** Draws something moved, made larger and turned (degrees). */
  put(x: number, y: number, sx: number, sy: number, turn: number, draw: () => void) { this.c.save(); this.c.translate(x, y); if (turn) this.c.rotate(turn, 0, 0); if (sx !== 1 || sy !== 1) this.c.scale(sx, sy); draw(); this.c.restore(); }
  clip(x: number, y: number, w: number, h: number, draw: () => void) { this.c.save(); this.c.clipRect(Skia.XYWHRect(x, y, w, h), ClipOp.Intersect, true); draw(); this.c.restore(); }
  /** Draws only inside this shape. */
  inside(p: number[], draw: () => void) { if (p.length < 6) return; this.c.save(); this.c.clipPath(this.shape(p, true), ClipOp.Intersect, true); draw(); this.c.restore(); }
  /** Something that doesn't change: recorded once, and laid down again for every picture. A new name when it does change. */
  still(name: string, draw: () => void) {
    let p = this.kept.get(name); if (!p) { const { c, rec, cut } = this; this.cut = []; this.begin(); draw(); p = this.end(); this.c = c; this.rec = rec; this.cut = cut; this.kept.set(name, p); if (this.kept.size > 52) { const [k, x] = this.kept.entries().next().value!; x.dispose(); this.kept.delete(k); } }
    this.c.drawPicture(p);
  }
}
