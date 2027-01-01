// A quiz as a file, in a browser.
/** 'sent' once it has been handed to another app, 'saved' if it's in the downloads instead, 'no' if neither worked, and nothing if they changed their mind. Call it straight from the tap. */
export async function sendFile(name: string, text: string): Promise<'sent' | 'saved' | 'no' | null> {
  const f = new File([text], name, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return 'sent'; } catch (e) { if ((e as Error).name === 'AbortError') return null; }
  try { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); return 'saved'; } catch { return 'no'; }
}
/** Lets them choose a file, and reads it. Nothing if they changed their mind. Call it straight from the tap. */
export async function openText(): Promise<string | null | 'bad'> {
  const f = await new Promise<File | null>(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.txt,.json,text/plain,application/json'; i.style.display = 'none'; const done = (x: File | null) => { i.remove(); ok(x); }; i.onchange = () => done(i.files?.[0] ?? null); i.addEventListener('cancel', () => done(null)); document.body.append(i); i.click(); });
  return !f ? null : f.size > 9e6 ? 'bad' : f.text().catch(() => 'bad');
}
