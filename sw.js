// Bindu offline: app aur cover photos phone mein yaad rakhta hai
const APP = 'bindu-app-v1', IMG = 'bindu-img-v1';
self.addEventListener('install', e => e.waitUntil(
  caches.open(APP).then(c => c.add('/')).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // app page: pehle internet (naya update), na mile to saved copy
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith(fetch(r).then(async res => {
      if (res.ok && u.pathname === '/') await (await caches.open(APP)).put('/', res.clone());
      return res;
    }).catch(() => caches.match('/')));
    return;
  }
  // cover photos aur fonts: pehle saved copy
  if (r.destination === 'image' || r.destination === 'font' || u.hostname.startsWith('fonts.')) {
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok || res.type === 'opaque') {
        await c.put(r, res.clone());
        const keys = await c.keys();
        if (keys.length > 300) await c.delete(keys[0]);
      }
      return res;
    }));
  }
});
