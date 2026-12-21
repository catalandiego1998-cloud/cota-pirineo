// Cota Pirineo: guarda la página para que abra al instante y funcione sin cobertura con los últimos datos vistos.
const CACHE = 'cota-v5';
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/datos.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;           /* previsión, webcams y fotos van directas */
  const isPage = e.request.mode === 'navigate';
  /* primero la red (datos frescos); si no hay cobertura, lo último guardado */
  e.respondWith(fetch(isPage ? new Request(e.request, {cache: 'no-store'}) : e.request).then(r => {
    if (r.ok && (isPage || SHELL.includes(u.pathname) || u.pathname.startsWith('/api/'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(isPage ? '/' : e.request, c)); }
    return r;
  }).catch(() => caches.match(isPage ? '/' : e.request)));
});

/* avisos de paquetón */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = {title: 'Cota Pirineo', body: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.title || 'Cota Pirineo', {body: d.body || '', icon: '/icon-192.png?v=2', badge: '/badge.png', tag: d.tag, data: {url: d.url || '/'}, vibrate: [120, 60, 120]}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.location.origin) && 'focus' in c) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
