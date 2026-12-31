// Packs a quiz into a link that can be sent on WhatsApp, and opens it again.
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, how) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(how)).arrayBuffer());
export async function pack(z) {
  const u = new TextEncoder().encode(JSON.stringify([z.name, z.secs, z.t, z.list.map(q => [q.q, ...q.o])]));
  try { return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch { return 'j' + b64(u); }
}
export async function unpack(s) {
  const u = un64(s.slice(1)), [name, secs, t, list] = JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u));
  return { name, secs, t, list: list.map(([q, ...o]) => ({ q, o })) };
}
