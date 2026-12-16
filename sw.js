const scope=self.registration.scope;
const cacheName=scope+'journal-v6';
const files=['./','index.html','manifest.json','icon-192.png','icon-512.png'].map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(scope+'journal-')&&k!==cacheName).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&files.includes(event.request.url))
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
});
