const CACHE = 'billpad-v35-0';
const FILES = ['./', './index.html', './manifest.webmanifest', './privacy.html', './admin.html', './vendor/supabase.js', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './guide/guide.js', './site/s.css', './site/s.js', './site/f-ar.woff2', './site/f-la.woff2', './ar/', './fr/', './en/', './ar/plans.html', './fr/plans.html', './en/plans.html', './icons/exemple-ar.webp', './icons/exemple-fr.webp', './icons/exemple-en.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || /\/cours\/|\.mp[34](\?|$)/.test(r.url)) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : undefined)));
});
