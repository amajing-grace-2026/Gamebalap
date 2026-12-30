/* =========================================================================
   FOOTER layar awal: "Dibuat oleh Amajing Labs", Kirim Masukan, Panduan,
   Saweria (link diatur di GAME_CONFIG.LINKS, js/config.js) + tombol INSTAL (PWA)
   ========================================================================= */
const Footer = {
  deferred: null,

  init() {
    const foot = document.getElementById('site-foot');
    if (!foot) return;
    const L = (window.GAME_CONFIG && window.GAME_CONFIG.LINKS) || {};
    const names = { FEEDBACK: 'Kirim Masukan', GUIDE: 'Panduan', SAWERIA: 'Saweria', STUDIO: 'situs Amajing Labs' };
    foot.querySelectorAll('[data-link]').forEach((a) => {
      const key = a.dataset.link, url = (L[key] || '').trim();
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else {
        a.removeAttribute('href');
        a.classList.add('sf-off');
        if (key !== 'STUDIO') a.addEventListener('click', () => this.note('Link ' + names[key] + ' belum diatur (isi di js/config.js → LINKS).'));
      }
    });

    // tinggi footer berubah menurut layar & tombol instal: menu di atasnya menyesuaikan
    if (window.ResizeObserver) new ResizeObserver(() => { if (foot.offsetHeight) document.documentElement.style.setProperty('--kaki', foot.offsetHeight + 'px'); }).observe(foot);

    // tombol instal: baris paling bawah halaman awal
    const btn = document.getElementById('sf-install');
    if (this.isStandalone()) { btn.classList.add('hidden'); } else {
      btn.addEventListener('click', () => this.install());
    }
    addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.deferred = e; btn.classList.add('ready'); });
    addEventListener('appinstalled', () => { this.deferred = null; btn.classList.add('hidden'); this.note('Neon Rush terpasang! Buka dari layar utama / menu aplikasi.', 'good'); });

    // service worker (butuh https atau localhost)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
      // versi simpanan yang tampil ternyata lama: muat ulang, hanya selama pemain masih di halaman awal
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data && e.data.baru && (Game.state === 'boot' || Game.state === 'auth') && !UI.anyOverlay() && !document.querySelector('#auth-panel.buka')) location.reload();
      });
    }
  },

  isStandalone() {
    return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  },

  async install() {
    if (this.deferred) {
      const ev = this.deferred;
      this.deferred = null;
      ev.prompt();
      try { await ev.userChoice; } catch (e) { /* */ }
      return;
    }
    // browser tanpa dialog instal otomatis → beri petunjuk
    const ua = navigator.userAgent;
    let msg;
    if (location.protocol === 'file:') msg = 'Instal hanya bisa dari versi online (https) atau lewat jalankan-game.bat.';
    else if (/iPhone|iPad|iPod/i.test(ua)) msg = 'Di iPhone/iPad: buka di Safari → tombol Bagikan (kotak panah) → "Tambah ke Layar Utama".';
    else if (/Firefox/i.test(ua) && /Android/i.test(ua)) msg = 'Di Firefox Android: menu ⋮ → "Instal" / "Tambahkan ke layar utama".';
    else if (/Firefox/i.test(ua)) msg = 'Firefox desktop belum mendukung instal aplikasi web. Pakai Chrome atau Edge.';
    else if (/Android/i.test(ua)) msg = 'Di Chrome Android: menu ⋮ → "Instal aplikasi" / "Tambahkan ke layar utama".';
    else msg = 'Klik ikon instal (⊕ / monitor dengan panah) di ujung kanan kolom alamat browser, atau menu ⋮ → "Instal Neon Rush".';
    this.note(msg);
  },

  note(msg, type) {
    const box = document.getElementById('toasts');
    if (!box) { alert(msg); return; }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 6500);
  },
};
Footer.init();
