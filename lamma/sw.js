// Always asks the network for the newest files, so phones never mix two versions. The saved copy is only for when there's no signal.
// Having its own helper also keeps Lamma separate from the Who's First? one that covers the folder above.
const CACHE = 'lamma-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const box = await caches.open(CACHE);
    try { const r = await fetch(e.request.url, { cache: 'no-cache' }); if (r.ok) box.put(e.request, r.clone()); return r; }
    catch (err) { const saved = await box.match(e.request, { ignoreSearch: true }); if (saved) return saved; throw err; }
  })());
});
