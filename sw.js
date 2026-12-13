/* Keep just the public page on this device, never viewing names or answers. */
const prefix = 'viewing-notes-shell:';
const cacheName = prefix + '2ce1e541e2a6f5ae';
const root = new URL(self.registration.scope);
const shell = new URL('index.html', root);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(shell, {cache:'reload'}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const name of await caches.keys()) if(name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if(req.method !== 'GET' || req.mode !== 'navigate' || url.origin !== root.origin || (url.pathname !== root.pathname && url.pathname !== shell.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(shell) || fetch(shell);
  })());
});
