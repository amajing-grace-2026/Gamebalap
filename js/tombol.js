/* =========================================================================
   NEON RUSH — semua menu bisa dipakai dengan keyboard & gamepad
   Panah = pindah pilihan, Enter/Spasi = pilih, Tab = ganti bagian (garasi)
   atau pilihan berikutnya, Esc = kembali. Panah kiri/kanan mengubah slider &
   pilihan di Pengaturan, dan mengganti mobil di layar pilih mobil.
   ========================================================================= */
const MenuNav = {
  el: null, ciri: null, akar: null, sejak: 0, tekan: {}, pad: {}, padT: 0,
  PILIH: 'button, a[href], input, select, textarea, .sw, .item, .ev-item',
  UTAMA: ['au-guest', 'au-user', 'st-pick', 'ev-start', 'rs-ok', 'quit-again'],

  layar() {
    const t = document.getElementById('tester'); if (t && !t.classList.contains('hidden') && t.getClientRects().length) return t;
    for (const id of ['quit', ...OVERLAYS, 'designer', 'garage', 'starter', 'auth']) { const e = document.getElementById(id); if (e && e.classList.contains('show')) return e; }
    return null;
  },
  aktif() { return !!this.layar(); },
  daftar(r) { return [...r.querySelectorAll(this.PILIH)].filter((e) => !e.disabled && e.type !== 'file' && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); },
  // tanda pengenal supaya pilihan tetap di tempat setelah daftar digambar ulang
  tanda(e) { return e.id ? '#' + e.id : e.tagName + JSON.stringify(e.dataset) + (e.classList.contains('item') ? 'i' : ''); },
  set(e, gulir = true) {
    if (this.el && this.el !== e) this.el.classList.remove('nav');
    this.el = e; if (!e) { this.ciri = null; return; }
    this.ciri = this.tanda(e); this.idx = this.daftar(this.akar).indexOf(e); e.classList.add('nav'); document.body.classList.add('kb');
    const f = document.activeElement; if (this.ketik(e)) e.focus(); else if (f && f !== document.body && f !== e) f.blur();
    if (gulir) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  },
  ketik(e) { return !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && /^(text|password|search|email|number)$/.test(e.type))); },
  awal(r, L) {
    for (const id of this.UTAMA) { const e = L.find((x) => x.id === id); if (e) return e; }
    return L.find((e) => e.matches('.item.sel')) || L.find((e) => e.classList.contains('primary')) || L.find((e) => e.closest('.tabs') && e.classList.contains('active')) || L[0];
  },
  // cocokkan pilihan dengan layar yang sedang tampil
  segar() {
    const r = this.layar(); if (!r) { if (this.el) this.set(null); this.akar = null; return null; }
    const L = this.daftar(r); let baru = false;
    if (r !== this.akar) { this.akar = r; this.sejak = performance.now(); this.tekan = {}; if (this.el) this.set(null); baru = true; }
    if (this.el && !L.includes(this.el)) { const c = this.ciri, i = this.idx; const e = L.find((x) => this.tanda(x) === c) || L[Math.min(Math.max(i, 0), L.length - 1)]; this.set(e || null); }
    return { r, L, baru };
  },
  // dipanggil sesaat setelah layar berubah: tampilkan pilihan awal hanya bila pemain memang memakai keyboard
  buka() { clearTimeout(this._t); this._t = setTimeout(() => { const s = this.segar(); if (s && !this.el && document.body.classList.contains('kb') && s.L.length) this.set(this.awal(s.r, s.L)); }, 60); },

  geser(k) {
    const s = this.segar(); if (!s || !s.L.length) return;
    if (!this.el) { this.set(this.awal(s.r, s.L)); return; }
    const e = this.el, mendatar = k === 'kiri' || k === 'kanan', arah = k === 'kanan' || k === 'bawah' ? 1 : -1;
    if (s.r.id === 'starter' && mendatar) { document.getElementById(arah > 0 ? 'st-next' : 'st-prev').click(); return; }
    if (mendatar && this.ubah(e, arah)) return;
    const a = e.getBoundingClientRect(); let best = null, bs = 1e9;
    for (const x of s.L) {
      if (x === e) continue; const b = x.getBoundingClientRect(); if (x.contains(e) && !(k === 'atas' || k === 'kiri')) continue;
      let maju, lintang;
      if (mendatar) { maju = arah > 0 ? b.left - a.right : a.left - b.right; lintang = Math.max(0, b.top - a.bottom, a.top - b.bottom); if (e.contains(x)) maju = 0; else if (maju < -4) continue; if (lintang > 0) continue; lintang = Math.abs((b.top + b.bottom - a.top - a.bottom) / 2) * 0.5; } else {
        maju = arah > 0 ? b.top - a.bottom : a.top - b.bottom; if (e.contains(x)) maju = arah > 0 ? 0 : -9; if (x.contains(e)) maju = arah < 0 ? 0.5 : -9; if (maju < -4) continue;
        lintang = Math.max(0, b.left - a.right, a.left - b.right) * 2.2 + Math.abs(b.left - a.left) * 0.12;
      }
      const n = Math.max(0, maju) + lintang; if (n < bs) { bs = n; best = x; }
    }
    if (best) { this.set(best); this.bunyi(); return; }
    // tidak ada pilihan lagi ke arah itu: gulung layar, atau kembali ke ujung satunya
    if (mendatar) return;
    const g = this.gulungan(s.r, arah); if (g) { g.scrollBy({ top: arah * 90 }); return; }
    if (s.L.length > 1 && !this.tahan) { this.set(arah > 0 ? s.L[0] : s.L[s.L.length - 1]); this.bunyi(); }
  },
  gulungan(r, arah) { return [r, ...r.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (arah > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 2 : e.scrollTop > 2)); },
  // slider & pilihan: panah kiri/kanan mengubah nilainya
  ubah(e, d) {
    const kabar = () => { e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    if (e.type === 'range') { const st = +e.step || 1, sp = (+e.max - +e.min) || 1, v = Math.min(+e.max, Math.max(+e.min, +e.value + d * Math.max(st, Math.round(sp / 20 / st) * st))); if (v !== +e.value) { e.value = v; kabar(); } return true; }
    if (e.tagName === 'SELECT') { const n = e.options.length; let i = e.selectedIndex; do { i += d; } while (i >= 0 && i < n && e.options[i].disabled); if (i >= 0 && i < n) { e.selectedIndex = i; kabar(); } return true; }
    return false;
  },
  pilih() {
    const s = this.segar(); if (!s) return; if (performance.now() - this.sejak < 180) return;
    const e = this.el || this.awal(s.r, s.L); if (!e) return; if (!this.el) this.set(e);
    if (e.type === 'range') return; if (e.tagName === 'SELECT') { if (!this.ubah(e, 1)) return; return; }
    if (e.type === 'color') { try { e.showPicker(); } catch (x) { e.click(); } return; }
    e.click(); this.buka();
  },
  ganti(d) { // Tab
    const s = this.segar(); if (!s) return; const T = s.r.id === 'garage' ? [...s.r.querySelectorAll('#g-tabs button')] : [];
    if (T.length) { const i = T.findIndex((b) => b.classList.contains('active')), b = T[(i + d + T.length) % T.length]; b.click(); this.akar = s.r; this.set(b); return; }
    if (!this.el) { this.set(this.awal(s.r, s.L)); return; } this.set(s.L[(s.L.indexOf(this.el) + d + s.L.length) % s.L.length]);
  },
  kembali() {
    const r = this.layar(); if (!r) return false;
    if (r.id === 'auth') { const k = document.getElementById('au-kembali'); if (k && k.getClientRects().length) { k.click(); this.set(null); this.buka(); } return true; }
    if (r.id === 'tester') { const t = r.querySelector('[data-t="close"]'); if (t) t.click(); return true; }
    if (r.id === 'eventinfo') { document.getElementById('ev-cancel').click(); return true; }
    if (['settings', 'help', 'leader'].includes(r.id)) { r.querySelector('[data-close]').click(); if (Game.state === 'roam' || Game.state === 'race') { UI.openPause(); const b = document.querySelector('#pause-btns [data-a="' + r.id + '"]'); this.segar(); if (b) this.set(b); } return true; } // kembali ke menu jeda
    return false; // selebihnya ditangani Game.onKey
  },
  bunyi() { try { if (AudioSys.ctx && AudioSys.click) AudioSys.click(); } catch (e) { /* */ } },

  PANAH: { ArrowUp: 'atas', ArrowDown: 'bawah', ArrowLeft: 'kiri', ArrowRight: 'kanan' },
  init() {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const r = this.layar(); if (!r) { this.akar = null; if (this.el) this.set(null); return; }
      const fok = document.activeElement, ket = this.ketik(fok), arah = this.PANAH[e.code], enter = e.code === 'Enter' || e.code === 'NumpadEnter';
      if (!arah && !enter && !['Space', 'Tab', 'Escape'].includes(e.code)) return;
      if (ket && (e.code === 'Space' || (arah && /kiri|kanan/.test(arah)))) return; // sedang mengetik
      if (ket && enter && r.id === 'auth') return; // formulir masuk punya Enter sendiri
      if (r !== this.akar) this.segar();
      if (fok && fok !== document.body && r.contains(fok) && fok !== this.el && fok.matches(this.PILIH)) { this.akar = r; this.set(fok, false); }
      document.body.classList.add('kb');
      if (e.code === 'Escape') { if (ket) fok.blur(); if (this.kembali() || ket) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (arah) { if (e.repeat && !this.tekan[e.code]) return; this.tekan[e.code] = true; this.tahan = e.repeat; this.geser(arah); this.tahan = false; } else if (e.repeat) return; else if (e.code === 'Tab') this.ganti(e.shiftKey ? -1 : 1); else this.pilih();
    }, true);
    addEventListener('keyup', (e) => { this.tekan[e.code] = false; }, true);
    // tetikus/sentuhan dipakai → sembunyikan bingkai pilihan
    const lepas = (e) => { if (e.type === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 3) return; if (document.body.classList.contains('kb')) { document.body.classList.remove('kb'); this.set(null); } };
    addEventListener('pointermove', lepas); addEventListener('pointerdown', lepas);
    const tampil = UI.show; UI.show = function (...a) { const o = tampil.apply(this, a); MenuNav.buka(); return o; };
  },
  // gamepad: D-pad/stik kiri pindah, A pilih, B kembali, LB/RB ganti bagian. true = tombol dipakai menu
  gamepad(p) {
    const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0, t = performance.now(), menu = this.aktif();
    const N = { atas: b(12) || ay < -0.6, bawah: b(13) || ay > 0.6, kiri: b(14) || ax < -0.6, kanan: b(15) || ax > 0.6, ok: b(0), no: b(1), lb: b(4), rb: b(5) };
    if (menu) for (const k in N) {
      const baru = N[k] && !this.pad[k]; if (!N[k] || (!baru && !(['atas', 'bawah', 'kiri', 'kanan'].includes(k) && this.padMenu && t > this.padT))) continue;
      this.padT = t + (baru ? 380 : 110); document.body.classList.add('kb');
      if (k === 'ok') this.pilih(); else if (k === 'no') { if (!this.kembali()) Game.onKey('Escape'); } else if (k === 'lb') this.ganti(-1); else if (k === 'rb') this.ganti(1); else this.geser(k);
      break;
    }
    this.padMenu = menu; this.pad = N; return menu;
  },
};
MenuNav.init();
