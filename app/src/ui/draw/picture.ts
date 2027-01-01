import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { Drawn } from './album';

export type Sent = 'sent' | 'saved' | 'no';
/** Takes a picture of what `sheet` shows, and offers it to other apps. In a browser: picture.web.ts, which draws it instead. */
export async function shareDrawings(_: Drawn[], sheet: any, _title: string, _by: (name: string) => string, _L: 'en' | 'ar'): Promise<Sent> {
  try { if (!sheet || !await Sharing.isAvailableAsync()) return 'no'; await Sharing.shareAsync(await captureRef(sheet, { format: 'png', width: 1080 }), { mimeType: 'image/png' }); return 'sent'; } catch { return 'no'; }
}
