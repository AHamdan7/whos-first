import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Picker from 'expo-image-picker';

// A selfie or a photo, in the app. Saving it again leaves out everything hidden in the file, such as where it was taken. The website's version is photo.web.ts.
export type Photo = { uri: string; w: number; h: number };
export type Cut = { x: number; y: number; side: number };
const EDGE = 256, LIMIT = 20000, STEPS = [.84, .72, .6, .48, .36, .24];

/** Asks for one: a selfie, the camera at the back, or the photos on the phone. Nothing if they changed their mind, 'bad' if it can't be opened, 'no' if it isn't allowed. */
export async function pickPhoto(from: 'camera' | 'back' | 'photos'): Promise<Photo | null | 'bad' | 'no'> {
  try {
    if (from !== 'photos' && !(await Picker.requestCameraPermissionsAsync()).granted) return 'no';
    const r = from !== 'photos' ? await Picker.launchCameraAsync({ cameraType: from === 'back' ? Picker.CameraType.back : Picker.CameraType.front, mediaTypes: ['images'], quality: 1, exif: false }) : await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, exif: false });
    if (r.canceled) return null; const a = r.assets[0], wide = a.width >= a.height;
    const i = await ImageManipulator.manipulate(a.uri).resize(wide ? { width: Math.min(1280, a.width) } : { height: Math.min(1280, a.height) }).renderAsync(), s = await i.saveAsync({ compress: .92, format: SaveFormat.JPEG });       // the right way up, and small enough to drag about
    return { uri: s.uri, w: s.width, h: s.height };
  } catch { return 'bad'; }
}
const SHRINK = [[720, .78], [720, .6], [600, .55], [480, .5], [360, .45], [280, .4]];
/** A whole picture for a quiz, small enough to go from phone to phone: 62 KB at most, as base64. */
export async function shrinkPhoto(p: Photo): Promise<string> {
  let b = ''; for (const [edge, q] of SHRINK) { const e = Math.min(edge, Math.max(p.w, p.h)), i = await ImageManipulator.manipulate(p.uri).resize(p.w >= p.h ? { width: e } : { height: e }).renderAsync(); b = (await i.saveAsync({ compress: q, format: SaveFormat.JPEG, base64: true })).base64 ?? ''; if (b.length * .75 <= 62000) break; } return b;
}
/** The chosen square, 256 by 256 and at most 20 KB, as base64. */
export async function cutPhoto(p: Photo, { x, y, side }: Cut): Promise<string> {
  const ox = Math.max(0, Math.round(x)), oy = Math.max(0, Math.round(y)), edge = Math.max(1, Math.min(Math.round(side), p.w - ox, p.h - oy));
  const i = await ImageManipulator.manipulate(p.uri).crop({ originX: ox, originY: oy, width: edge, height: edge }).resize({ width: EDGE, height: EDGE }).renderAsync(); let b = '';
  for (const q of STEPS) { b = (await i.saveAsync({ compress: q, format: SaveFormat.JPEG, base64: true })).base64 ?? ''; if (b.length * .75 <= LIMIT) break; } return b;
}
