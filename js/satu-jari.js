/* =========================================================================
   NEON RUSH — kemudi satu sentuhan (jari di HP, tetikus di laptop)
   Titik tekan pertama = pusat. Geser ke atas = gas, ke bawah = rem lalu mundur,
   ke samping = belok; makin jauh makin kuat. Diangkat = semua lepas.
   NOS & rem tangan tetap tombol sendiri (tetikus: klik kanan & klik tengah).
   ========================================================================= */
const SatuJari = {
  id: null, tikus: false, x0: 0, y0: 0, gas: 0, rem: 0, belok: 0, nos: false, hb: false,
  MATI: 9, PENUH_Y: 34, PENUH_X: 72, // px: daerah diam, jarak gas/rem penuh, jarak setir penuh

  // mode 'satu' (tombol di kanan), 'satu-kiri' (tombol di kiri), 'tombol' (panah & pedal lama)
  get mode() { return Game.settings.sentuh; },
  boleh() { return (Game.state === 'roam' || Game.state === 'race') && !MenuNav.aktif(); },

  init() {
    this.el = document.getElementById('jari'); this.knob = this.el.querySelector('i'); this.tip = document.getElementById('jari-tip');
    const cv = document.getElementById('game');
    cv.addEventListener('pointerdown', (e) => {
      if (!this.boleh()) return;
      if (e.pointerType === 'mouse') { this.tetikus(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } return; }
      // layar disentuh lagi setelah memakai keyboard → tombol sentuh kembali
      if (!UI.isTouch) { UI.isTouch = true; document.getElementById('touch').classList.remove('hidden'); this.tata(); }
      if (this.mode === 'tombol' || this.id !== null) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ }
      this.mulai(e);
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && (this.tikus || this.nos || this.hb)) this.tetikus(e);
      else if (e.pointerId === this.id) this.geser(e);
    }, { passive: true });
    const lepas = (e) => {
      if (e.pointerType === 'mouse') { if (this.tikus || this.nos || this.hb) this.tetikus(e, e.type !== 'pointerup'); } else if (e.pointerId === this.id) this.angkat();
    };
    ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, lepas));
    cv.addEventListener('lostpointercapture', lepas);
    addEventListener('blur', () => this.reset());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.reset(); });
    // klik tengah = rem tangan, jadi gulir otomatis bawaan browser dimatikan
    cv.addEventListener('mousedown', (e) => { if (e.button === 1 && this.boleh()) e.preventDefault(); });
    this.tata();
  },

  // tombol tetikus yang ditekan bersamaan hanya terlihat lewat e.buttons
  tetikus(e, habis = false) {
    const b = habis ? 0 : e.buttons;
    this.nos = !!(b & 2); this.hb = !!(b & 4);
    if (b & 1) { if (this.id === null) { this.tikus = true; this.mulai(e); } else if (this.tikus) this.geser(e); } else if (this.tikus) this.angkat();
  },
  mulai(e) {
    this.id = e.pointerId; this.x0 = e.clientX; this.y0 = e.clientY;
    // dekat tepi layar ruang geser sempit: jaraknya dipendekkan supaya semua arah tetap bisa penuh
    const muat = (ruang, p) => Math.max(12, Math.min(p, ruang - 6));
    this.ka = muat(innerWidth - this.x0, this.PENUH_X); this.ki = muat(this.x0, this.PENUH_X);
    this.at = muat(this.y0, this.PENUH_Y); this.ba = muat(innerHeight - this.y0, this.PENUH_Y);
    this.el.style.transform = `translate3d(${this.x0}px,${this.y0}px,0)`; this.el.classList.add('on');
    this.geser(e);
  },
  geser(e) {
    const dx = e.clientX - this.x0, dy = e.clientY - this.y0;
    const nilai = (d, p) => { const m = Math.min(this.MATI, p * 0.35); return U.clamp((Math.abs(d) - m) / (p - m), 0, 1); };
    this.belok = Math.sign(dx) * Math.pow(nilai(dx, dx > 0 ? this.ka : this.ki), 1.25);
    this.gas = dy < 0 ? nilai(dy, this.at) : 0; this.rem = dy > 0 ? nilai(dy, this.ba) : 0;
    const r = Math.hypot(dx, dy), s = r > 62 ? 62 / r : 1;
    this.knob.style.transform = `translate3d(${dx * s}px,${dy * s}px,0)`;
    const w = this.gas > 0 ? 'gas' : this.rem > 0 ? 'rem' : '';
    if (w !== this._w) { this._w = w; this.el.dataset.w = w; }
    if (this.gas > 0.5) this.paham();
  },
  angkat() { this.id = null; this.tikus = false; this.gas = this.rem = this.belok = 0; this.el.classList.remove('on'); },
  reset() { this.angkat(); this.nos = this.hb = false; },

  // tata letak tombol mengikuti pilihan di Pengaturan
  tata() {
    const m = this.mode, t = document.getElementById('touch');
    t.classList.toggle('satu', m !== 'tombol'); t.classList.toggle('kiri', m === 'satu-kiri');
    document.body.classList.toggle('satu-jari', m !== 'tombol' && UI.isTouch);
    if (m === 'tombol' && !this.tikus) this.angkat();
  },

  // petunjuk singkat, hanya sampai pemain pernah memakainya
  petunjuk() {
    if (this._tip) return; this._tip = true;
    try { if (localStorage.getItem('nr_jari')) return; } catch (e) { /* */ }
    if (UI.isTouch && this.mode === 'tombol') return;
    this.tip.querySelector('small').innerHTML = UI.isTouch ? 'NOS & REM TANGAN pakai tombolnya' : 'Klik kanan = NOS · klik tengah = rem tangan<br>Keyboard tetap bisa dipakai';
    this.tip.querySelector('b').textContent = UI.isTouch ? 'Tahan layar, lalu geser' : 'Tahan klik kiri, lalu geser';
    this.tip.classList.remove('hidden'); this._tt = setTimeout(() => this.tutup(), 14000);
  },
  tutup() { clearTimeout(this._tt); this.tip.classList.add('hidden'); },
  paham() { if (this._ok) return; this._ok = true; this.tutup(); try { localStorage.setItem('nr_jari', '1'); } catch (e) { /* */ } },
};
