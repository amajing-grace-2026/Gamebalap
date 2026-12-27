/* Service worker Neon Rush: game bisa diinstal, dibuka tanpa internet, dan kunjungan berikutnya hampir seketika.
   - halaman utama : dari jaringan (selalu terbaru); bila jaringan lambat (> 0,8 detik) pakai simpanan
   - js/css ?v=... : dari simpanan. Alamatnya berubah bila isinya berubah (alat-malang/versi.js), jadi versi tak pernah tercampur
   - gambar/model  : dari simpanan dulu, disegarkan di belakang layar */
const CACHE = 'neon-rush-v4';
const CORE = ['index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/sampul.webp', 'icons/sampul-hp.webp'];
const LOKAL = /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('neon-rush-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// simpan; versi lama dari berkas yang sama dibuang
async function simpan(req, res) {
  if (!res || res.status !== 200) return;
  const c = await caches.open(CACHE), u = new URL(typeof req === 'string' ? req : req.url, self.location.href);
  await c.put(req, res);
  if (u.search) for (const k of await c.keys()) { const v = new URL(k.url); if (v.pathname === u.pathname && v.search !== u.search) await c.delete(k); }
}
const ada = (req) => caches.open(CACHE).then((c) => c.match(req));

// setelah game siap, halaman mengirim daftar berkas yang dipakai → disimpan semua, jadi kunjungan kedua tidak mengunduh lagi
self.addEventListener('message', (e) => {
  if (!e.data || !e.data.simpan || LOKAL) return;
  e.waitUntil((async () => { for (const u of e.data.simpan) if (new URL(u).origin === self.location.origin && !(await ada(u))) await fetch(u).then((r) => simpan(u, r)).catch(() => {}); })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/__shutdown')) return;
  if (!url.href.startsWith(self.registration.scope)) return; // berkas milik aplikasi lain
  const main = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname), kunci = main ? 'index.html' : req;
  const jaringan = (opt) => fetch(req, opt).then((res) => { if (res.ok) e.waitUntil(simpan(kunci, res.clone()).catch(() => {})); return res; });

  if (LOKAL || (req.mode === 'navigate' && !main)) { // saat dikembangkan & halaman panduan: selalu yang terbaru
    e.respondWith(jaringan({ cache: 'no-cache' }).catch(() => ada(kunci).then((r) => r || Response.error())));
  } else if (main) {
    e.respondWith((async () => {
      const net = jaringan({ cache: 'no-cache' }), old = await ada(kunci);
      if (!old) return net;
      // yang lama terlanjur ditampilkan padahal ada versi baru → beri tahu halaman supaya memuat ulang
      let lama = false; const teks = old.clone();
      e.waitUntil(net.then(async (r) => { const [a, b] = await Promise.all([r.clone().text(), teks.text()]); if (!lama || !r.ok || a === b) return; await simpan(kunci, new Response(a, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })); const k = await self.clients.get(e.resultingClientId); if (k) k.postMessage({ baru: true }); }).catch(() => {}));
      return Promise.race([net.catch(() => old), new Promise((ok) => setTimeout(() => { lama = true; ok(old); }, 800))]);
    })());
  } else {
    e.respondWith(ada(req).then((old) => {
      if (!old) return jaringan();
      if (!url.searchParams.has('v')) e.waitUntil(jaringan().catch(() => {}));
      return old;
    }));
  }
});
