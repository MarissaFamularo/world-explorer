// Offline mode. The first visit saves the whole game on the device.
// With internet: gets the newest game and saves it. With no internet (or very slow internet): opens the saved one.
const CACHE = 'iron-horizon', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'], PAGE = new URL('./', self.registration.scope).href;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const q = e.request, url = new URL(q.url);
  if (q.method !== 'GET' || url.origin !== location.origin) return;
  const key = q.mode === 'navigate' ? PAGE : url.origin + url.pathname;
  const fresh = fetch(q.mode === 'navigate' ? new Request(PAGE, { cache: 'no-cache' }) : q).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(key);
    if (!saved) return fresh;
    const late = new Promise(done => setTimeout(done, 4000, saved.clone()));
    return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), late]);
  })());
});
