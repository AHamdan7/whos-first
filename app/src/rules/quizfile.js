import { deflateSync, inflateSync } from 'fflate';

// Packs a quiz into a link that can be sent on WhatsApp, and opens it again. The same format as version 1, so old links still open.
// Quizzes with pictures travel as a file instead: task 13.
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function pack(z) {
  const u = new TextEncoder().encode(JSON.stringify([z.name, z.secs, z.t, z.list.map(({ q, o, p, pk, blur, ...x }) => [q, o ?? [], x])]));
  return 'z' + b64(deflateSync(u, { level: 9 }));
}
export async function unpack(s) {
  const u = un64(s.slice(1)), [name, secs, t, list] = JSON.parse(new TextDecoder().decode(s[0] === 'z' ? inflateSync(u) : u));
  return { name, secs, t, list: list.map(([q, ...o]) => Array.isArray(o[0]) ? { q, ...(o[0].length ? { o: o[0] } : {}), ...o[1] } : { q, o }) };
}
export const picIds = z => (z?.list ?? []).map(q => q.p).filter(Boolean);
