// Guarda o aplicativo no celular para abrir mesmo sem sinal.
const V = 'uso-v38', ARQ = ['./', 'index.html', 'avisos.js', 'suporte.js', 'comprovante.js', 'manifest.json', 'rh.html', 'abast.html', 'comboio.html', 'painel.html', 'manifest-rh.json', 'manifest-painel.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'logo-migrar.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // chamadas ao Google passam direto
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })
                                 .catch(() => caches.match(e.request).then(r => r || caches.match(u.pathname.indexOf('rh') >= 0 ? 'rh.html' : u.pathname.indexOf('abast') >= 0 ? 'abast.html' : u.pathname.indexOf('comboio') >= 0 ? 'comboio.html' : u.pathname.indexOf('painel') >= 0 ? 'painel.html' : 'index.html'))));
});

// Avisos (lembrete de km e de chamada) que chegam pelo Firebase.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const n = d.notification || {}, dados = d.data || {};
  e.waitUntil(self.registration.showNotification(n.title || 'Migrar Soluções', {
    body: n.body || '', icon: 'icon-192.png', badge: 'icon-192.png',
    tag: dados.tag || 'migrar', renotify: true, data: { link: dados.link || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { if (c.navigate) c.navigate(link).catch(() => {}); return c.focus(); } }
    return clients.openWindow(link);
  }));
});
