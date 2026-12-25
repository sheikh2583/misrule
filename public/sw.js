// Keeps a copy of the app, so it still opens without a connection.
const CACHE = 'misrule-v2';

/** Saves the page and every file it names, then every font the stylesheets name. */
async function saveAll() {
  const cache = await caches.open(CACHE);
  const get = async path => {
    const r = await fetch(path, { cache: 'reload' });
    if (!r.ok) throw new Error(`Could not save ${path}`);
    await cache.put(path, r.clone());
    return r;
  };
  const page = new URL('./', self.registration.scope).href;
  const html = await (await get(page)).text();
  const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => new URL(m[1], page).href);
  await Promise.all(files.map(async file => {
    const r = await get(file);
    if (!file.endsWith('.css')) return;
    const fonts = [...(await r.text()).matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map(m => new URL(m[1], file).href);
    await Promise.all(fonts.map(get));
  }));
}

self.addEventListener('install', e => e.waitUntil(saveAll().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('misrule-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Always try the network first, so a new version is never hidden by an old copy.
  e.respondWith(
    fetch(request)
      .then(r => {
        if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(request, copy))); }
        return r;
      })
      .catch(async () => (await caches.match(request)) ?? (request.mode === 'navigate' ? await caches.match(self.registration.scope) : undefined) ?? Response.error()),
  );
});
