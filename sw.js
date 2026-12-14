/* Keep just the public page on this device, never viewing names or answers. */
const prefix = 'viewing-notes-shell:';
const cacheName = prefix + '3163098d986664c4';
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
    const replaced = (await caches.keys()).filter(name => name.startsWith(prefix) && name !== cacheName);
    for(const name of replaced) await caches.delete(name);
    await self.clients.claim();
    // A page that opened from the replaced copy reloads once into this version; its notes are already saved.
    if(replaced.length) for(const client of await self.clients.matchAll({type:'window'})) client.navigate?.(client.url)?.catch(() => {});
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
