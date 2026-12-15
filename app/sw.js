/* LIMCO app shell. Keeps the empty shell (its page, fonts and icons) on the phone, so the app opens at once and also opens
   without a connection. Answers of LIMCO's script never pass through here: they always go straight to the network. */
const CACHE = 'lxapp-5c502aab35cd';
const ASSETS = ["./", "manifest.webmanifest", "apple-touch-icon.png", "fonts/noto-sans-georgian-georgian-400-normal.woff2", "fonts/noto-sans-georgian-georgian-600-normal.woff2", "fonts/noto-sans-georgian-georgian-700-normal.woff2", "fonts/noto-serif-georgian-georgian-500-normal.woff2", "fonts/noto-serif-georgian-georgian-700-normal.woff2", "fonts/outfit-latin-400-normal.woff2", "fonts/outfit-latin-600-normal.woff2", "fonts/playfair-display-latin-500-normal.woff2", "fonts/playfair-display-latin-700-normal.woff2", "icon-192.png", "icon-512.png", "maskable-192.png", "maskable-512.png"];
const PAGE = new URL('./', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

/* Only this app's own older copies are cleared. Other things kept under the same address are left alone. */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lxapp-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* The page: the newest one when the network answers in time, the kept copy otherwise. */
async function page(e) {
  const cache = await caches.open(CACHE);
  const net = fetch(PAGE, { cache: 'no-cache' }).then(res => { if (res && res.ok) e.waitUntil(cache.put(PAGE, res.clone())); return res; });
  net.catch(() => {});
  try {
    const res = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3500))]);
    if (res && res.ok) return res;
  } catch (err) { /* the kept copy answers */ }
  return (await cache.match(PAGE)) || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(PAGE)) return;
  if (req.mode === 'navigate') { e.respondWith(page(e)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req)));
});
