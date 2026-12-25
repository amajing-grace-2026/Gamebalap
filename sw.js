/* Service worker Neon Rush — membuat game bisa diinstal & dibuka lagi tanpa internet.
   File game sendiri: ambil dari jaringan dulu (selalu versi terbaru), simpan salinan untuk offline.
   Pustaka CDN (Three.js, font): pakai salinan tersimpan dulu, karena versinya tidak berubah. */
const CACHE = 'neon-rush-v2';
const CORE = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('neon-rush-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // jangan menyimpan panggilan database (Google Apps Script) atau server lokal
  if (url.hostname.endsWith('script.google.com') || url.hostname.endsWith('googleusercontent.com') || url.pathname.endsWith('/__shutdown')) return;
  const sameOrigin = url.origin === self.location.origin;
  if (sameOrigin) {
    const page = req.mode === 'navigate', main = page && /\/(index\.html)?$/.test(url.pathname), code = page || /\.(js|css|html)$/.test(url.pathname);
    // halaman & skrip selalu dicek ulang ke server, supaya versi lama dan baru tidak pernah tercampur
    e.respondWith(
      fetch(req, code ? { cache: 'no-cache' } : undefined).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(main ? 'index.html' : req, copy)); }
        return res;
      }).catch(() => (main ? caches.match('index.html') : caches.match(req)).then((r) => r || (page ? caches.match('index.html') : Response.error())))
    );
  } else if (/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  }
});
