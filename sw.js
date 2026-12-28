// Keeps a copy of the app on the phone, so one-phone mode opens with no signal.
const CACHE = 'whos-first-1';
const FILES = ['./', 'style.css', 'app.js', 'game.js', 'net.js', 'sound.js', 'vendor/mqtt.min.js', 'vendor/qrcode.js',
  'fonts/overpass-700.woff2', 'fonts/overpass-900.woff2', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('whos-first-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const saved = await caches.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    });
    if (!saved) return fresh;
    // Prefer the latest version, but don't make people wait on a bad connection.
    return Promise.race([fresh.catch(() => saved), new Promise(r => setTimeout(r, 2500, saved))]);
  })());
});
