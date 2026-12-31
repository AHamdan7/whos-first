import { cleanQuiz } from './games.js';
import { pics } from './pics.js';

// Packs a quiz into a link that can be sent on WhatsApp, and opens it again.
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, how) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(how)).arrayBuffer());
export async function pack(z) {
  const u = new TextEncoder().encode(JSON.stringify([z.name, z.secs, z.t, z.list.map(({ q, o, p, pk, blur, ...x }) => [q, o ?? [], x])]));
  try { return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch { return 'j' + b64(u); }
}
export async function unpack(s) {
  const u = un64(s.slice(1)), [name, secs, t, list] = JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u));
  return { name, secs, t, list: list.map(([q, ...o]) => Array.isArray(o[0]) ? { q, ...(o[0].length ? { o: o[0] } : {}), ...o[1] } : { q, o }) };
}
export const picIds = z => (z?.list ?? []).map(q => q.p).filter(Boolean);
// Pictures don't fit in a link, so a quiz with pictures is sent as a small file.
export const toFile = (z, fun) => new File([JSON.stringify({ lamma: 1, ...(fun ? { fun: 1 } : {}), quiz: z, pics: Object.fromEntries(picIds(z).map(id => [id, pics.get(id)])) })], fun ? 'family-votes.txt' : 'family-quiz.txt', { type: 'text/plain' });
export async function fromFile(file) {
  if (file.size > 9e6) return null;
  const d = JSON.parse(await file.text()), z = cleanQuiz(d.quiz); if (!z) return null;
  for (const id of picIds(z)) if (!pics.get(id) && !pics.put(id, d.pics?.[id], true)) throw new Error('space');
  return { z, fun: !!d.fun };
}
