// Only saves the offline page. Everything else always comes from the network.
self.addEventListener('install',e=>{e.waitUntil(caches.open('mg2').then(c=>c.add('/offline.html')));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')))});
