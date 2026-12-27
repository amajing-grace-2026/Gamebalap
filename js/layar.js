/* =========================================================================
   NEON RUSH — layar penuh mendatar & pilihan cara menyetir
   Android: layar penuh lalu dikunci mendatar. iPhone (Safari tidak mengizinkan
   keduanya): pemain diminta memutar HP; layar penuh lewat "Tambah ke Layar Utama".
   ========================================================================= */
const Layar = {
  sengaja: false, // keluar lewat tombol sendiri, bukan karena gestur kembali / Esc

  hp() { return matchMedia('(pointer: coarse)').matches; }, // laptop layar sentuh tidak dihitung HP
  elemen() { return document.fullscreenElement || document.webkitFullscreenElement || null; },
  // dibuka dari ikon di layar utama: sudah penuh sejak awal
  terpasang() { return matchMedia('(display-mode: fullscreen)').matches && !this.elemen() || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  bisa() { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled) !== false; },
  tegak() { return innerHeight > innerWidth; },
  main() { return Game.state === 'roam' || Game.state === 'race'; },

  // harus dipanggil dari ketukan pemain (aturan browser)
  async masuk() {
    const d = document.documentElement;
    if (!this.elemen() && !this.terpasang() && this.bisa()) {
      try { await Promise.race([d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen(), new Promise((r) => setTimeout(r, 1200))]); } catch (e) { /* ditolak browser; ada juga yang tidak pernah menjawab, maka dibatasi 1,2 detik */ }
    }
    if (this.hp()) { try { await screen.orientation.lock('landscape'); } catch (e) { /* tidak didukung: pemain diminta memutar HP */ } }
    this.nanti(900);
  },
  keluar() {
    this.sengaja = true;
    try { screen.orientation.unlock(); } catch (e) { /* */ }
    if (this.elemen()) { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); } else this.sengaja = false;
  },
  atur(on) {
    Game.settings.penuh = on; Game.saveSettings(); this.segar();
    if (on) this.masuk(); else { this.keluar(); if (UI.isOpen('putar')) UI.closeOverlay('putar'); }
  },
  // layar penuh dipilih tetapi sedang tidak aktif (misalnya halaman baru dibuka) → aktifkan lagi
  lanjut() { if (Game.settings.penuh && !this.elemen()) this.masuk(); },
  tukar() { this.atur(!(Game.settings.penuh && (this.elemen() || this.terpasang() || !this.bisa()))); },

  nanti(ms) { clearTimeout(this._t); this._t = setTimeout(() => this.cekPutar(), ms); }, // beri waktu layar selesai berputar
  // HP masih tegak padahal pemain memilih mendatar
  cekPutar() {
    if (UI.isOpen('putar')) { if (!this.tegak() || !Game.settings.penuh) UI.closeOverlay('putar'); return; }
    if (Game.settings.penuh && this.hp() && this.tegak() && this.main() && !UI.anyOverlay()) UI.openOverlay('putar');
  },

  segar() {
    const on = !!Game.settings.penuh, m = Game.settings.sentuh === 'tombol' ? 'tombol' : 'satu';
    document.getElementById('set-penuh').checked = on; document.getElementById('set-sentuh').value = Game.settings.sentuh;
    const b = document.getElementById('km-penuh'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = on ? 'YA' : 'TIDAK';
    document.querySelector('#au-kemudi b').textContent = m === 'tombol' ? 'TOMBOL' : 'SATU JARI';
    document.getElementById('km-kb').classList.toggle('hidden', this.hp());
    document.querySelectorAll('#kemudi [data-pilih]').forEach((e) => e.classList.toggle('sel', e.dataset.pilih === m));
    document.body.classList.toggle('penuh', !!this.elemen() || this.terpasang());
  },

  // layar pilihan. lanjut = dipanggil setelah memilih (saat pertama main); tanpa itu = dibuka dari menu jeda
  pilih(lanjut) {
    this._lanjut = lanjut || null;
    if (Game.settings.penuh === undefined) Game.settings.penuh = this.hp(); // di HP disarankan, bisa dimatikan di layar yang sama
    document.getElementById('kemudi').classList.toggle('awal', !!lanjut);
    this.segar();
    if (lanjut) UI.show('kemudi'); else UI.openOverlay('kemudi');
  },
  perluPilih() { try { return !localStorage.getItem('nr_kemudi'); } catch (e) { return false; } },
  terpilih(m) {
    const S = Game.settings;
    if (m === 'tombol' || S.sentuh === 'tombol') S.sentuh = m; // sudah satu jari: letak NOS (kanan/kiri) dibiarkan
    try { localStorage.setItem('nr_kemudi', '1'); } catch (e) { /* */ }
    UI.isTouch = UI.isTouch || UI.layarSentuh() || m === 'tombol'; Game.saveSettings(); Input.lepasSentuh(); SatuJari.tata(); this.segar();
    if (this.main() && UI.isTouch) document.getElementById('touch').classList.remove('hidden');
    const f = this._lanjut; this._lanjut = null;
    if (S.penuh) this.lanjut();
    if (f) { UI.hide('kemudi'); f(); } else UI.closeOverlay('kemudi');
  },

  init() {
    const $ = (i) => document.getElementById(i);
    document.querySelectorAll('#kemudi [data-pilih]').forEach((b) => b.addEventListener('click', () => this.terpilih(b.dataset.pilih)));
    $('au-kemudi').addEventListener('click', () => { AudioSys.init(); this.pilih(); });
    // saat pertama main cukup ditandai: layar penuh dinyalakan ketika cara menyetir dipilih
    $('km-penuh').addEventListener('click', () => { if (this._lanjut) { Game.settings.penuh = !Game.settings.penuh; this.segar(); } else this.atur(!Game.settings.penuh); });
    $('set-penuh').addEventListener('change', (e) => this.atur(e.target.checked));
    $('btn-penuh').addEventListener('click', () => this.atur(true));
    $('putar-tegak').addEventListener('click', () => this.atur(false));
    const ubah = () => {
      const on = !!this.elemen(); this.segar();
      if (on) { this._ada = true; return; }
      if (!this._ada) return; this._ada = false;
      // keluar tanpa sengaja saat menyetir: jeda dulu supaya mobil tidak jalan sendiri
      if (!this.sengaja && this.main() && !UI.anyOverlay()) Game.togglePause();
      this.sengaja = false;
    };
    ['fullscreenchange', 'webkitfullscreenchange'].forEach((n) => document.addEventListener(n, ubah));
    let tegak = this.tegak();
    addEventListener('resize', () => { if (tegak === this.tegak()) return; tegak = !tegak; SatuJari.reset(); Input.lepasSentuh(); this.nanti(300); });
    this.segar();
  },
};
