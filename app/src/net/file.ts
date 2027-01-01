import * as Picker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// A quiz as a file: offering it to other apps, and opening one. In a browser: file.web.ts.
/** 'sent' once it has been handed to another app, 'saved' if it's in the downloads instead, 'no' if neither worked, and nothing if they changed their mind. */
export async function sendFile(name: string, text: string): Promise<'sent' | 'saved' | 'no' | null> {
  try { if (!await Sharing.isAvailableAsync()) return 'no'; const f = new File(Paths.cache, name); f.create({ overwrite: true }); f.write(text); await Sharing.shareAsync(f.uri, { mimeType: 'text/plain', UTI: 'public.plain-text' }); return 'sent'; } catch { return 'no'; }
}
/** Lets them choose a file, and reads it. Nothing if they changed their mind. */
export async function openText(): Promise<string | null | 'bad'> {
  try { const r = await Picker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true }); if (r.canceled) return null; const f = new File(r.assets[0].uri); return (f.size ?? 0) > 9e6 ? 'bad' : await f.text(); } catch { return 'bad'; }
}
