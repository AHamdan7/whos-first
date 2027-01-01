// A selfie or a photo, in a browser: the phone's own camera or photo list, then drawn again. Drawing it again leaves out everything hidden in the file, such as where it was taken.
export type Photo = { uri: string; w: number; h: number };
export type Cut = { x: number; y: number; side: number };
export const EDGE = 256, LIMIT = 20000, STEPS = [.84, .72, .6, .48, .36, .24];
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.fillStyle = 'white'; g.fillRect(0, 0, w, h); return { c, g }; };
const load = (uri: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture')); i.src = uri; });

/** Asks for one: a selfie, the camera at the back, or the photos on the phone. Nothing if they changed their mind, 'bad' if it can't be opened, 'no' if it isn't allowed. Call it straight from the tap. */
export async function pickPhoto(from: 'camera' | 'back' | 'photos'): Promise<Photo | null | 'bad' | 'no'> {
  const file = await new Promise<File | null>(ok => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = from !== 'photos' ? 'image/*' : 'image/jpeg,image/png,image/webp'; if (from !== 'photos') i.capture = from === 'back' ? 'environment' : 'user';
    i.style.display = 'none'; const done = (f: File | null) => { i.remove(); ok(f); }; i.onchange = () => done(i.files?.[0] ?? null); i.addEventListener('cancel', () => done(null)); document.body.append(i); i.click();
  });
  if (!file) return null; const src = URL.createObjectURL(file);
  try { const i = await load(src), s = Math.min(1, 1280 / Math.max(i.naturalWidth, i.naturalHeight)), w = Math.max(1, Math.round(i.naturalWidth * s)), h = Math.max(1, Math.round(i.naturalHeight * s)), { c, g } = sheet(w, h); g.drawImage(i, 0, 0, w, h); return { uri: c.toDataURL('image/jpeg', .92), w, h }; }
  catch { return 'bad'; } finally { URL.revokeObjectURL(src); }
}
const SHRINK = [[720, .78], [720, .6], [600, .55], [480, .5], [360, .45], [280, .4]];
/** A whole picture for a quiz, small enough to go from phone to phone: 62 KB at most, as base64. */
export async function shrinkPhoto(p: Photo): Promise<string> {
  const i = await load(p.uri); let b = ''; for (const [edge, q] of SHRINK) { const s = Math.min(1, edge / Math.max(p.w, p.h)), w = Math.max(1, Math.round(p.w * s)), h = Math.max(1, Math.round(p.h * s)), { c, g } = sheet(w, h); g.drawImage(i, 0, 0, w, h); b = c.toDataURL('image/jpeg', q).split(',')[1]; if (b.length * .75 <= 62000) break; } return b;
}
/** The chosen square, 256 by 256 and at most 20 KB, as base64. */
export async function cutPhoto(p: Photo, { x, y, side }: Cut): Promise<string> {
  const i = await load(p.uri), { c, g } = sheet(EDGE, EDGE); g.drawImage(i, x, y, side, side, 0, 0, EDGE, EDGE); let b = '';
  for (const q of STEPS) { b = c.toDataURL('image/jpeg', q).split(',')[1]; if (b.length * .75 <= LIMIT) break; } return b;
}
