const CACHE = 'billpad-v53-0';
const FILES = ['./', './index.html', './manifest.webmanifest', './privacy.html', './admin.html', './vendor/supabase.js', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './guide/guide.js', './fonts/ar-400.woff2', './fonts/ar-500.woff2', './fonts/ar-600.woff2', './fonts/ar-700.woff2', './fonts/la-400.woff2', './fonts/la-500.woff2', './fonts/la-600.woff2', './fonts/la-700.woff2', './easy/hear.js', './easy/easy.js', './easy/trades.js', './easy/logo.js', './easy/ai.js', './easy/dark.js', './fonts/logo-la.woff2', './fonts/logo-ku.woff2', './fonts/logo-rq.woff2', './site/own.webp', './site/own-m.webp', './site/jobs.webp', './site/jobs-m.webp', './site/s.css', './site/s.js', './site/f-ar.woff2', './site/f-la.woff2', './ar/', './fr/', './en/', './ar/plans.html', './fr/plans.html', './en/plans.html', './icons/exemple-ar.webp', './icons/exemple-fr.webp', './icons/exemple-en.webp'];
// Some servers answer /ar/plans.html with a jump to /ar/plans. A browser refuses a stored jump when a page opens, so only the clean page is stored.
const clean = async res => res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(async res => { if (!res.ok) throw new Error(f); await c.put(f, await clean(res)); })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || /\/cours\/|\.mp[34](\?|$)/.test(r.url)) return;
  // /ar/plans and /ar/plans.html are the same page
  const u = new URL(r.url), find = () => caches.match(r, { ignoreSearch: true }).then(hit => hit || (r.mode === 'navigate' && !/(\/|\.\w+)$/.test(u.pathname) ? caches.match(u.origin + u.pathname + '.html') : undefined));
  e.respondWith(find().then(hit => hit || fetch(r).then(res => { if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : undefined)));
});
