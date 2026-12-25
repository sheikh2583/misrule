// Keeps a copy of everything the app loads, so it still opens without a connection.
const CACHE = 'misrule-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Always try the network first, so a new version is never hidden by an old copy.
  e.respondWith(
    fetch(request)
      .then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(request, copy)); }
        return r;
      })
      .catch(async () => (await caches.match(request)) ?? (request.mode === 'navigate' ? await caches.match('./') : undefined) ?? Response.error()),
  );
});
