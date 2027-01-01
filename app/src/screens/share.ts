import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { Person } from '../ui';
import type { Colours } from '../ui/theme';

export type Night = { title: string; sub: string; people: { p: Person & { id: string }; title: string; place: number }[]; rtl: boolean };
/** Makes the picture of the night and offers it to other apps. 'no' if this phone can't. In a browser: share.web.ts. */
export async function shareNight(_: Night, _c: Colours, poster: any): Promise<'sent' | 'saved' | 'no'> {
  try { if (!poster || !await Sharing.isAvailableAsync()) return 'no'; await Sharing.shareAsync(await captureRef(poster, { format: 'png', width: 1080 }), { mimeType: 'image/png' }); return 'sent'; } catch { return 'no'; }
}
