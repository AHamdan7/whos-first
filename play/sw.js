// Version 2's helper on phones. It always asks for the newest page, so that two phones in a room have the same version. After the first visit it quietly
// fetches the rest of the code and the sounds, and keeps them: the files have numbers in their names and never change. So whoever opens the link the day
// before is ready for the night, and with no signal it still opens and can be played alone.
// It also keeps the older helper of Who's First?, which covers the folder above, from answering for this one.
const PARTS = ["_expo/static/js/web/Inside-c6f52bdd1278c4d59dd19dc24ddf1ef6.js","_expo/static/js/web/JoinScan-537522fbf6e04aa7539fa67c0734333b.js","_expo/static/js/web/__common-a86ca54dd093549da2316f9964e16ca9.js","_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js","_expo/static/js/web/all-c981f0bcc19a70de6774ff4e9cab9041.js","_expo/static/js/web/index-29d1bba6e23c4c5f235e224848a8bc86.js","_expo/static/js/web/index-c7fbd189efdd96eee50af48b73841f8e.js","_expo/static/js/web/sounds-525b18c865691602abd1d1542ed18aba.js","assets/assets/sounds/bad.df1f286efe467e3d1050deac6c346453.wav","assets/assets/sounds/bell.183c7f6da4aa6edd51a7eb6b11c28f9f.wav","assets/assets/sounds/bounce.df072156407cda78a3b0ae144c6b21e2.wav","assets/assets/sounds/break.8cbde24bbb4f941f61c8e5fe9602a35f.wav","assets/assets/sounds/cup1.63d0f2d06e4597dac72c3ffc6347efe8.wav","assets/assets/sounds/cup2.67c25e73f334014b4d06b38d4854f82e.wav","assets/assets/sounds/cup3.30545910ab07fdd08b24fcccec3dc473.wav","assets/assets/sounds/deal1.fe0956bc409fd765a1d3849da11d40aa.wav","assets/assets/sounds/deal2.92d43af65a1b328a3a8bfa2779a89e05.wav","assets/assets/sounds/deal3.a762ec1442f4c0259a907e89527de6e3.wav","assets/assets/sounds/deal4.ae5a687974f22c831b82e868900b40f5.wav","assets/assets/sounds/flip1.27df190cb4561dcc2fad1e30ba8ef2e4.wav","assets/assets/sounds/flip2.062d4cb690f9f7401c4dd5e39f44f895.wav","assets/assets/sounds/flip3.dd9e2faa2ca0a0fed1dbd458f3ae24bd.wav","assets/assets/sounds/good.3364f2f74745af145031ff55108a5b80.wav","assets/assets/sounds/hit1.81a21a5ba8e03548633423c16c8bcaf5.wav","assets/assets/sounds/hit2.487e6798308c6fd0dc114f636e1ba968.wav","assets/assets/sounds/hit3.827049839ec31c8efd38f06a5f6aabeb.wav","assets/assets/sounds/hit4.81b07e60b475c9f979eb07e32f8028ba.wav","assets/assets/sounds/hop.ee04f4f9220199feb857aa3481e4342c.wav","assets/assets/sounds/net.4e0c7150b7294b9640b410b5ff4c4633.wav","assets/assets/sounds/pick.eac2f5f735f73c373aa46a1f6e821b48.wav","assets/assets/sounds/pins.beba8d9f843df0cd340d7b63ffbb8fc0.wav","assets/assets/sounds/putt.3fc28809d4f17b7c19842cacf084cf90.wav","assets/assets/sounds/roll.b65c4ae1d5120b151190c64fde97522c.wav","assets/assets/sounds/splash.e748f161b123e430acd28c0e53751eaa.wav","assets/assets/sounds/star.3a2c2d544550418feb637345acdd1dcc.wav","assets/assets/sounds/tap.3be7a07c8de38df1017ccdbc44da4286.wav","assets/assets/sounds/tick.82a8352c521537cffe6da2b47fedc67c.wav","assets/assets/sounds/turn.ecf2ef26020f64f59affaee528bbd6d5.wav","assets/assets/sounds/whoosh.36f3f8817c705cce07d43a7cc92531c0.wav","assets/assets/sounds/win.1eb02e5d4311d6f203ed98c09d43b8ca.wav"];       // the build writes the names here (buildWeb in tools/lib.mjs)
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
