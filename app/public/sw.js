// Version 2's helper on phones. It always asks for the newest page, so that two phones in a room have the same version. After the first visit it quietly
// fetches the rest of the code and the sounds, and keeps them: the files have numbers in their names and never change. So whoever opens the link the day
// before is ready for the night, and with no signal it still opens and can be played alone.
// It also keeps the older helper of Who's First?, which covers the folder above, from answering for this one.
const PARTS = [];       // the build writes the names here (buildWeb in tools/lib.mjs)
const BOX = 'layali-1', HOME = new URL('./', self.location).href, LONG = 6000, NUMBERED = /[.-][0-9a-f]{32}\.\w+$/;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fill()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(HOME) || q.headers.has('range')) return;       // a player that asks for part of a sound: the browser does that better
  e.respondWith(NUMBERED.test(u.pathname) ? numbered(u.origin + u.pathname) : newest(u));
});
/** One at a time, so it's never in the way. What doesn't come now comes when it's needed. */
async function fill() {
  const box = await caches.open(BOX), all = PARTS.map(f => HOME + f);
  for (const at of all) await numbered(at).catch(() => {});
  if (!await box.match(HOME)) await newest(new URL(HOME)).catch(() => {});
  // An older version's files go after two days: a page that's still open on it may yet need them.
  if (all.length) for (const k of await box.keys()) if (/\.(js|wav)$/.test(k.url) && NUMBERED.test(k.url) && !all.includes(k.url)) { const r = await box.match(k), t = Date.parse(r?.headers.get('date') ?? ''); if (!(Date.now() - t < 2 * 864e5)) await box.delete(k); }
}
async function numbered(at) {
  const box = await caches.open(BOX), had = await box.match(at); if (had) return had;
  const r = await fetch(at); if (r.ok) await box.put(at, r.clone()).catch(() => {}); return r;
}
async function newest(u) {
  const at = u.origin + u.pathname, box = await caches.open(BOX), had = await box.match(at), same = r => had && had.headers.get('etag') && had.headers.get('etag') === r.headers.get('etag');
  const ask = fetch(u.href.split('#')[0], { cache: 'no-cache' }).then(async r => { if (r.ok && !same(r)) await box.put(at, r.clone()).catch(() => {}); return r.ok || !had ? r : had; });      // the website is busy or being changed: what we have is better than its error
  return had ? Promise.race([ask.catch(() => had), new Promise(ok => setTimeout(ok, LONG, had))]) : ask;
}
