const scope = self.registration.scope;
const cacheName = scope + 'journal-v9';
const files = ['index.html','manifest.json','icon-192.png','icon-512.png']
  .map(path => new URL(path, scope).href);
const home = files[0];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(scope+'journal-') && key !== cacheName)
    .map(key => caches.delete(key)));
})()));

async function currentFile(key) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(key, {cache:'no-store', signal:AbortSignal.timeout?.(6500)});
    if (response.ok && !response.redirected) {
      await cache.put(key, response.clone()).catch(()=>{});
      return response;
    }
    return (await cache.match(key)) || response;
  } catch (error) {
    const saved = await cache.match(key);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === scope ? home : url.href;
  if (files.includes(key)) event.respondWith(currentFile(key));
});
