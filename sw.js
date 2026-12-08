// Guarda o aplicativo no celular para abrir mesmo sem sinal.
const V = 'uso-v10', ARQ = ['./', 'index.html', 'manifest.json', 'rh.html', 'manifest-rh.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'logo-migrar.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // chamadas ao Google passam direto
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })
                                 .catch(() => caches.match(e.request).then(r => r || caches.match(u.pathname.indexOf('rh') >= 0 ? 'rh.html' : 'index.html'))));
});
