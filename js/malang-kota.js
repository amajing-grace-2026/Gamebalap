/* =========================================================================
   SELURUH KOTA MALANG: rincian otomatis untuk semua jalan di luar kawasan yang dibuat satu per satu.
   Tiap bangunan pada peta (denah OpenStreetMap) dicari muka yang menghadap jalan, lalu diberi pintu, jendela,
   teras, papan nama, pagar, halaman, tanaman, dan kendaraan sesuai jenis & ukurannya. Jalan kecil mendapat
   saluran air, tiang listrik, dan kabel. Nama toko karangan. Semua dalam SATU gambar (atlas) dan satu bahan,
   jadi satu petak 200 m cukup satu perintah gambar; dibuat dicicil oleh malang-muat.js.
   ========================================================================= */
Nyata.Kota = {
  SEL: { polos: 0, rolling: 1, etalase: 2, jputih: 3, jkayu: 4, pintu: 5, beton: 6, rumput: 7, batu: 8, genteng: 9, gerbang: 10, pagar: 11, jputih2: 12, jkayu2: 13, kaca: 14, roster: 15 },
  // tulisan, warna papan, warna huruf
  NAMA: [['WARUNG BU SRI', '#1f6b3a', '#ffe9a0'], ['SUMBER REJEKI', '#b3261e', '#ffffff'], ['LAUNDRY BERSIH', '#2d78b8', '#ffffff'], ['FOTOKOPI & ATK', '#f2c12e', '#1d1d1d'], ['KOPI TETANGGA', '#2a211b', '#e8cf9a'], ['GEPREK MBOK YEM', '#c8301f', '#ffe14a'], ['APOTEK WARAS', '#eef4ee', '#1b7a44'], ['BENGKEL JAYA', '#1c3f8a', '#ffffff'], ['PULSA & KUOTA', '#d9231f', '#ffffff'], ['MIE PEDAS LARIS', '#1d1d1f', '#ff7a2a'], ['BAKSO ARJUNA', '#b5231f', '#ffe9b0'], ['SALON CANTIKA', '#8a2f6a', '#ffffff'], ['BANGUNAN MAJU', '#e8872a', '#1d1d1d'], ['KOST PUTRI MELATI', '#f3efe4', '#7a2a5a'], ['SERVIS LAPTOP', '#22262c', '#5fd0ff'], ['TAMBAL BAN', '#f0ead8', '#b3261e'], ['ROTI HARUM', '#8a5428', '#fff2d6'], ['BIMBEL PINTAR', '#1f56a8', '#ffe14a'], ['BARBERSHOP 88', '#17181a', '#ffffff'], ['SOTO PAK DHE', '#e6c22a', '#5a1f14'], ['PETSHOP MEONG', '#3a9a8f', '#ffffff'], ['JUS BUAH SEGAR', '#5aa03a', '#ffffff'], ['TOKO KELONTONG', '#efe9da', '#1f3f7a'], ['KONVEKSI KAOS', '#34383e', '#ffffff'], ['NASI GORENG CAK DI', '#a8261f', '#ffe08a'], ['KLINIK KELUARGA', '#eaf2f6', '#1f6fa8'], ['OPTIK CERAH', '#1f8a86', '#ffffff'], ['TOKO SEPATU IDOLA', '#b83a5a', '#ffffff'], ['RENTAL MOTOR', '#24508f', '#ffd23f'], ['AIR MINUM ISI ULANG', '#2f8fd0', '#ffffff'], ['PERCETAKAN KILAT', '#5a2f8a', '#ffffff'], ['GAME & KOMPUTER', '#14202e', '#7dff9a']],
  DINDING: ['#eee9dc', '#f3f0e8', '#e9ddc2', '#dfe4e2', '#e6cfb2', '#cfdccb', '#cddbe2', '#efe2a8', '#e8c9b8', '#d8d4cc', '#f0ece0', '#c9c2b4', '#dcb99a', '#b9cdbb', '#e4e6e6', '#d3c3d0'],
  hsl: new Map(),

  // ---------------------------------------------------------------- warna dinding (dipakai juga oleh kotak bangunannya)
  warna(k) { return this.W1[(Math.imul(k + 7, 2654435761) >>> 9) % this.W1.length]; },
  // ruas jalan yang memuat titik (dengan tambahan m di tepinya)
  ruas(x, z, m = 0) {
    const L = this.W._cell(x, z); if (!L) return null;
    for (let i = 0; i < L.length; i++) { const s = L[i], h = s.hw + m; if (s.hw < 0 || (s.road && s.road.hid)) continue; const dx = s.bx - s.ax, dz = s.bz - s.az, t = U.clamp(((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = s.ax + dx * t - x, pz = s.az + dz * t - z; if (px * px + pz * pz < h * h) return s; }
    return null;
  },
  // titik berada di dalam bangunan lain (selain milik sendiri)?
  gedung(x, z, m, kecuali = -1) {
    const C = this.W.CELL, L = this.W.selB(Math.floor(x / C), Math.floor(z / C)); if (!L) return false;
    for (let i = 0; i < L.length; i++) { const b = L[i]; if (b.id === kecuali && b.id >= 0) continue; const dx = x - b.x, dz = z - b.z; if (b.r) { if (Math.hypot(dx, dz) < b.r + m) return true; continue; } if (Math.abs(dx * b.c - dz * b.s) < b.hw + m && Math.abs(dx * b.s + dz * b.c) < b.hd + m) return true; }
    return false;
  },
  bebas(x, z, m, k) { return !Nyata.Tidar.petak(x, z) && !Nyata.TokoIT.petak(x, z) && !this.ruas(x, z, m) && !this.gedung(x, z, m, k); },

  // ---------------------------------------------------------------- rancangan satu bangunan; hasilnya tetap sama setiap kali
  hias(k) {
    let h = this.hsl.get(k); if (h !== undefined) return h;
    h = this._hias(k); this.hsl.set(k, h); return h;
  },
  _hias(k) {
    const W = this.W, F = W.bld, o = k * 9, x = F[o], z = F[o + 2], w = F[o + 3], d = F[o + 4], c = Math.cos(F[o + 6]), s = Math.sin(F[o + 6]); if (Math.min(w, d) < 2.6 || F[o + 5] < 2.4) return null;
    // muka yang paling dekat dengan jalan & tidak terhalang bangunan lain
    let best = null;
    for (let q = 0; q < 4; q++) {
      const lx = q === 0 ? 1 : q === 1 ? -1 : 0, lz = q === 2 ? 1 : q === 3 ? -1 : 0, half = q < 2 ? w / 2 : d / 2, nx = lx * c + lz * s, nz = -lx * s + lz * c, cx = x + nx * half, cz = z + nz * half;
      for (let t = 0.4; t < 24; t += 0.7) {
        if (best && t >= best.g + 0.6) break;
        const r = this.ruas(cx + nx * t, cz + nz * t);
        if (r) { const L = Math.hypot(r.bx - r.ax, r.bz - r.az) || 1, sj = Math.abs((r.bx - r.ax) * nx + (r.bz - r.az) * nz) / L; if (sj < 0.62) best = { q, g: t - 0.3 + sj * 2, r, nx, nz, cx, cz, w: q < 2 ? d : w, dl: q < 2 ? w : d }; break; }
        if (t > 1 && this.gedung(cx + nx * t, cz + nz * t, 0, k)) break;
      }
    }
    if (!best) return null;
    const R = U.rng(k * 31 + 17), luas = w * d, utama = !!(best.r.road && best.r.road.w >= 6), jalan = utama ? (best.r.walk > 0 ? Math.min(best.r.walk, 2.4) : 0.4) : 0.25;
    const B = Object.assign(best, { k, utama, jalan, a: [best.nz, -best.nx] }), yF = W.terrainH(best.cx, best.cz), atas = F[o + 1] + F[o + 5];
    B.y = Math.min(yF, atas - 2.6); B.H = atas - B.y; B.tinggi = F[o + 5]; B.benih = k * 131 + 5;
    B.jenis = luas > 420 || F[o + 5] > 12 ? 'besar' : (F[o + 8] && F[o + 5] >= 4) || (utama && best.g < 13 && (R() < 0.62 || best.r.bahu)) || (!utama && best.g < 7 && R() < 0.1) ? 'toko' : 'rumah';
    const P = B.P = (u, q) => [B.cx + B.a[0] * u + B.nx * q, B.cz + B.a[1] * u + B.nz * q], hw = B.w / 2, dep = B.g - jalan; // dep = ruang antara muka bangunan & tepi trotoar
    B.dep = dep;
    // ---- papan nama asli dari peta sudah ada di muka ini?
    B.papan = !(this.papan.get(Math.floor(B.cx / 24) * 100003 + Math.floor(B.cz / 24)) || []).some((q) => Math.hypot(q[0] - B.cx, q[1] - B.cz) < hw + 2.5);
    // ---- pagar halaman
    B.pagar = []; B.kotak = []; B.gb = null;
    if ((B.jenis === 'rumah' && dep > 2.2 && R() < 0.88) || (B.jenis === 'besar' && dep > 5 && R() < 0.6)) {
      const po = dep - (utama ? 0.35 : 0.55), lb = Math.min(3.4, B.w * 0.42), sisi = R() < 0.5 ? -1 : 1, g0 = sisi < 0 ? -hw + 0.3 : hw - 0.3 - lb, n = Math.max(3, Math.round(B.w / 2.4));
      B.po = po; B.gb = [g0, g0 + lb]; const T = [-hw - 0.15]; for (let i = 1; i < n; i++) { const u = -hw + B.w * i / n; if (u < g0 - 0.5 || u > g0 + lb + 0.5) T.push(u); } if (g0 > -hw + 0.5) T.push(g0); if (g0 + lb < hw - 0.5) T.push(g0 + lb); T.push(hw + 0.15); T.sort((a, b) => a - b);
      for (let i = 0; i + 1 < T.length; i++) { const a = T[i], b = T[i + 1]; if (b - a < 0.4) continue; const gt = (a + b) / 2 > g0 && (a + b) / 2 < g0 + lb; let ok = true; for (let e = 0; e <= 4 && ok; e++) { const p = P(a + (b - a) * e / 4, po); ok = this.bebas(p[0], p[1], 0.22, k); } if (!ok) continue; B.pagar.push([a, b, gt]); }
      // tembok penghalang: potongan yang bersambung digabung
      let run = null; const tutup = () => { if (!run) return; const p = P((run[0] + run[1]) / 2, po); B.kotak.push({ id: -1, x: p[0], z: p[1], hw: (run[1] - run[0]) / 2, hd: 0.12, c: B.nz, s: B.nx }); run = null; };
      B.pagar.forEach(([a, b]) => { if (run && a - run[1] < 0.05) run[1] = b; else { tutup(); run = [a, b]; } }); tutup();
    }
    // ---- tembok samping: dari pagar depan sampai muka rumah
    B.sisi = [];
    if (B.pagar.length && B.jenis === 'rumah') for (const e of [-1, 1]) { if (R() > 0.8) continue; const u = e * (hw + 0.15); let ok = true; const n = Math.max(2, Math.ceil(B.po / 1.2)); for (let i = 0; i <= n && ok; i++) { const p = P(u, 0.1 + (B.po - 0.1) * i / n); ok = this.bebas(p[0], p[1], 0.2, k); } if (!ok) continue; B.sisi.push(u); const p = P(u, B.po / 2); B.kotak.push({ id: -1, x: p[0], z: p[1], hw: 0.1, hd: B.po / 2, c: B.nz, s: B.nx }); }
    // ---- pohon halaman / tepi jalan, semak, kendaraan
    B.pohon = []; B.semak = []; B.mobil = null; B.motor = [];
    const depan = B.po || dep;
    if (B.jenis !== 'toko' && depan > 4 && R() < 0.5) { const u = (R() - 0.5) * (B.w - 1.5), q = 1.9 + R() * Math.max(0.2, depan - 3), p = P(u, q); if (this.bebas(p[0], p[1], 1, k) && !(B.gb && u > B.gb[0] - 0.6 && u < B.gb[1] + 0.6)) B.pohon.push([p[0], p[1], 0.42 + R() * 0.5]); }
    if (B.jenis === 'rumah' && depan > 2) for (let i = 0, n = 1 + Math.floor(R() * 4); i < n; i++) { const u = (R() - 0.5) * (B.w - 0.8), q = R() < 0.55 && B.po ? B.po - 0.55 : 0.6; if (B.gb && u > B.gb[0] - 0.5 && u < B.gb[1] + 0.5) continue; const p = P(u, q); if (this.bebas(p[0], p[1], 0.35, k)) B.semak.push([p[0], p[1], 0.45 + R() * 0.55, Math.floor(R() * 4)]); }
    const taruh = (u, q, hl, hs) => [[0, 0], [hs, hl], [-hs, hl], [hs, -hl], [-hs, -hl]].every(([i, j]) => { const p = P(u + i, q + j); return !this.ruas(p[0], p[1], 0.15) && !this.gedung(p[0], p[1], 0.05); });
    if (B.jenis === 'rumah' && B.gb && depan > 5.6 && R() < 0.42) { const u = (B.gb[0] + B.gb[1]) / 2, q = 0.75 + 2.25; if (taruh(u, q, 2.25, 0.9)) B.mobil = [u, q, R() < 0.7 ? 0 : Math.PI]; }
    if (B.jenis !== 'rumah' && dep > 5.4 && R() < 0.55) { const u = (R() - 0.5) * Math.max(0, B.w - 3), q = Math.max(2.5, dep - 2.6); if (taruh(u, q, 2.3, 0.95)) B.mobil = [u, q, R() < 0.5 ? 0 : Math.PI]; }
    if (B.jenis === 'toko' && dep > 1.9 && R() < 0.7) { const n = 1 + Math.floor(R() * Math.min(5, B.w / 1.4)), u0 = -hw + 0.6 + R() * Math.max(0, B.w - 1.2 - n * 0.85), q = Math.min(dep - 0.95, 2.6 + R()); for (let i = 0; i < n; i++) { const u = u0 + i * 0.85; if (B.mobil && Math.abs(u - B.mobil[0]) < 1.7) continue; if (q > 0.95 && taruh(u, q, 0.95, 0.3)) B.motor.push([u, q, (R() - 0.5) * 0.3]); } }
    else if (B.jenis === 'rumah' && depan > 2.6 && R() < 0.3) { const u = B.gb ? (B.gb[0] + B.gb[1]) / 2 + (B.mobil ? 9 : 0) : (R() - 0.5) * (B.w - 2); if (Math.abs(u) < hw && taruh(u, 1.3, 0.95, 0.3)) B.motor.push([u, 1.3, 0.2]); }
    // gerobak/tenda kaki lima di depan toko
    if (B.jenis === 'toko' && dep > 3.4 && !B.mobil && B.motor.length < 3 && R() < 0.3) { const u = (R() < 0.5 ? -1 : 1) * Math.max(0, hw - 1.4), q = dep - 1.1; if (taruh(u, q, 0.8, 1.2) && !B.motor.some((m) => Math.abs(m[0] - u) < 1.7)) { B.gerobak = [u, q]; const p = P(u, q); B.kotak.push({ id: -1, x: p[0], z: p[1], hw: 1, hd: 0.42, c: B.nz, s: B.nx }); } }
    return B;
  },
  // pagar & gerobak sebagai penghalang di sel (i, j); dipakai MalangWorld.sel
  penghalang(i, j) {
    const W = this.W, C = W.CELL, O = []; if (!this.on) return O; const sudah = new Set();
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const k of W.idB(a, b)) { if (sudah.has(k)) continue; sudah.add(k); const h = this.hias(k); if (h) h.kotak.forEach((q) => { const r = q.hw + 1.2; if (q.x + r > i * C && q.x - r < (i + 1) * C && q.z + r > j * C && q.z - r < (j + 1) * C) O.push(q); }); }
    return O;
  },

  // ---------------------------------------------------------------- gambar bersama
  _atlas(night, low) {
    const N = Nyata, R = U.rng(91), c = Tex.canvas(1024, 2048), e = Tex.canvas(512, 1024), g = c.getContext('2d'), G = e.getContext('2d'); G.fillStyle = '#000'; G.fillRect(0, 0, 512, 1024); G.scale(0.5, 0.5);
    const sel = (i, f) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 256; [g, G].forEach((q) => { q.save(); q.beginPath(); q.rect(x, y, 256, 256); q.clip(); q.translate(x, y); }); f(); g.restore(); G.restore(); };
    const isi = (h) => { g.fillStyle = h; g.fillRect(0, 0, 256, 256); }, foto = (n, a = 1, s = 256) => { const im = N.img[n]; if (!im) return; g.globalAlpha = a; for (let x = 0; x < 256; x += s) for (let y = 0; y < 256; y += s) g.drawImage(im, x, y, s, s); g.globalAlpha = 1; }, bintik = (n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,34,28' : '255,255,255'},${R() * a})`; g.fillRect(R() * 256, R() * 256, 2 + R() * 14, 2 + R() * 10); } };
    sel(0, () => { // pojok kiri atas putih polos; bagian bawah = deretan batang padi (latar tembus)
      g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 100, 100); g.fillStyle = '#e4e4dc'; g.fillRect(100, 0, 156, 104); for (let i = 0; i < 900; i++) { const v = 150 + R() * 105; g.fillStyle = `rgba(${v},${v},${v * 0.86},0.5)`; g.fillRect(100 + R() * 152, R() * 100, 1 + R() * 5, 1 + R() * 3); }
      for (let i = 0; i < 260; i++) { const x = 4 + R() * 248, h = 60 + R() * 56, b = (R() - 0.5) * 26, k = 150 + R() * 105; g.fillStyle = `rgb(${k},${k},${k * 0.9})`; g.beginPath(); g.moveTo(x - 3.4, 254); g.quadraticCurveTo(x + b * 0.2, 254 - h * 0.6, x + b, 254 - h); g.quadraticCurveTo(x + b * 0.4 + 3, 254 - h * 0.5, x + 3.4, 254); g.fill(); }
    });
    sel(1, () => { isi('#aab2b6'); foto('shutter', 1); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, 256, 256); const q = g.createLinearGradient(0, 170, 0, 256); q.addColorStop(0, 'rgba(60,48,36,0)'); q.addColorStop(1, 'rgba(60,48,36,0.4)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    sel(2, () => { const q = g.createLinearGradient(0, 0, 256, 256); [[0, '#6b8292'], [0.3, '#23303a'], [0.42, '#566b78'], [0.6, '#1c252c'], [1, '#30404a']].forEach(([a, b]) => q.addColorStop(a, b)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(190,190,185,0.5)'; g.fillRect(8, 116 + r * 46, 240, 4); for (let x = 12; x < 240;) { const w = 5 + R() * 20, h = 10 + R() * 26; if (R() < 0.7) { g.fillStyle = `hsla(${R() * 360},${15 + R() * 30}%,${25 + R() * 40}%,0.55)`; g.fillRect(x, 116 + r * 46 - h, w, h); } x += w + 1 + R() * 6; } } { const q2 = g.createLinearGradient(20, 0, 236, 256); q2.addColorStop(0.2, 'rgba(200,218,230,0)'); q2.addColorStop(0.36, 'rgba(200,218,230,0.4)'); q2.addColorStop(0.5, 'rgba(200,218,230,0.05)'); q2.addColorStop(0.66, 'rgba(200,218,230,0.28)'); q2.addColorStop(0.8, 'rgba(200,218,230,0)'); g.fillStyle = q2; g.fillRect(0, 0, 256, 256); } g.fillStyle = '#d4d7d8'; [0, 84, 168, 249].forEach((x) => g.fillRect(x, 0, 7, 256)); g.fillRect(0, 0, 256, 7); g.fillRect(0, 60, 256, 5); G.fillStyle = '#d9b678'; G.fillRect(7, 7, 242, 240); });
    const jendela = (kus, lis, nyala) => { isi(kus); for (let i = 0; i < 2; i++) { const x = 20 + i * 112, q = g.createLinearGradient(x, 0, x + 104, 256); q.addColorStop(0, '#7f97a6'); q.addColorStop(0.4, '#30404b'); q.addColorStop(0.5, '#5a6f7c'); q.addColorStop(1, '#1d2830'); g.fillStyle = q; g.fillRect(x, 20, 104, 216); g.fillStyle = 'rgba(222,212,190,0.5)'; g.fillRect(x, 20, i ? 40 : 58, 216); g.fillStyle = lis; g.fillRect(x, 82, 104, 7); g.fillRect(x + 50, 82, 5, 154); if (nyala) { G.fillStyle = '#ffcd84'; G.fillRect(x, 20, 104, 62); G.fillRect(x, 89, 50, 147); G.fillRect(x + 55, 89, 49, 147); } } g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 5; g.strokeRect(18, 18, 220, 220); };
    sel(3, () => jendela('#f1efe9', '#e8e6e0', 0)); sel(12, () => jendela('#f1efe9', '#e8e6e0', 1)); sel(4, () => jendela('#6b4327', '#7d5232', 0)); sel(13, () => jendela('#6b4327', '#7d5232', 1));
    sel(5, () => { isi('#8a5a34'); foto('bark', 0.18); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 0, 12, 256); g.fillRect(244, 0, 12, 256); g.fillRect(125, 0, 6, 256); g.strokeStyle = 'rgba(40,22,10,0.55)'; g.lineWidth = 6; [[28, 26, 82, 92], [28, 138, 82, 96], [146, 26, 82, 92], [146, 138, 82, 96]].forEach((q) => g.strokeRect(...q)); g.fillStyle = '#d8c078'; g.fillRect(112, 128, 8, 22); });
    // gambar yang datang menyusul dilukis ulang ke selnya (lihat foto)
    const F = this._foto = { paving: () => sel(6, () => { isi('#b9b4a8'); foto('paving', 0.16, 128); bintik(130, 0.08); g.fillStyle = 'rgba(70,64,56,0.35)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 3, 256); g.fillRect(0, i * 64, 256, 3); } }), grass: () => sel(7, () => { isi('#5f7a3a'); foto('grass', 1); }), genteng: () => sel(9, () => { isi('#b5674a'); foto('genteng', 1); }) }; F.paving(); F.grass(); F.genteng();
    sel(8, () => { isi('#77736b'); for (let i = 0; i < 90; i++) { const x = R() * 256, y = R() * 256, r = 14 + R() * 18, q = 90 + R() * 70; g.fillStyle = `rgb(${q},${q * 0.97},${q * 0.9})`; g.beginPath(); for (let a = 0; a < 7; a++) { const t = a / 7 * 6.28, b = r * (0.75 + R() * 0.35); g.lineTo(x + Math.cos(t) * b, y + Math.sin(t) * b * 0.75); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,28,24,0.55)'; g.lineWidth = 3; g.stroke(); } });
    sel(10, () => { isi('#3b3f45'); g.fillStyle = '#565b62'; for (let x = 6; x < 256; x += 21) g.fillRect(x, 12, 11, 232); g.fillStyle = '#23262a'; [0, 84, 168, 246].forEach((y) => g.fillRect(0, y, 256, 10)); g.fillRect(124, 0, 8, 256); });
    sel(11, () => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; for (let x = 4; x < 256; x += 32) { g.fillRect(x, 14, 13, 242); g.beginPath(); g.moveTo(x - 3, 20); g.lineTo(x + 6, 0); g.lineTo(x + 16, 20); g.fill(); } [36, 128, 226].forEach((y) => g.fillRect(0, y, 256, 16)); });
    sel(14, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const q = g.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128); q.addColorStop(0, '#8fb0c0'); q.addColorStop(0.5, '#3f5a69'); q.addColorStop(1, '#5e7d8c'); g.fillStyle = q; g.fillRect(i * 128, j * 128, 128, 128); if ((i + j) % 2) { G.fillStyle = '#e8c48a'; G.fillRect(i * 128 + 6, j * 128 + 6, 116, 116); } } g.fillStyle = '#c9ced0'; [0, 125, 250].forEach((v) => { g.fillRect(v, 0, 6, 256); g.fillRect(0, v, 256, 6); }); });
    sel(15, () => { isi('#ffffff'); g.fillStyle = 'rgba(30,26,22,0.72)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 32, y = j * 64 + 32; g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.fill(); } g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 64 + 26, j * 64 + 26, 12, 12); });
    [g, G].forEach((q) => { q.textAlign = 'center'; q.textBaseline = 'middle'; });
    this.LT = []; this.NAMA.forEach(([s, b, f], i) => { const x = (i % 2) * 512, y = 1024 + (i >> 1) * 64; g.fillStyle = b; g.fillRect(x, y, 512, 64); g.font = G.font = (i % 5 === 1 ? '900 42px "Arial Black", Arial' : i % 5 === 3 ? 'italic 900 44px Georgia' : 'bold 46px Arial'); g.fillStyle = f; this.LT[i] = Math.min(480, g.measureText(s).width) + 26; g.fillText(s, x + 256, y + 35, 480); G.fillStyle = b; G.globalAlpha = 0.55; G.fillRect(x, y, 512, 64); G.globalAlpha = 1; G.fillStyle = f; G.fillText(s, x + 256, y + 35, 480); });
    const m = Tex.make(c), em = Tex.make(e); m.anisotropy = low ? 2 : 8; return [m, em];
  },
  foto(n) { if (this._foto && this._foto[n] && this.mat) { this._foto[n](); this.mat.map.needsUpdate = true; } },
  mulai(W, scene, dark, shadows, night) {
    const lin = (h) => new THREE.Color(h).convertSRGBToLinear(), low = World.quality === 'low', dusk = World.timeKey === 'dusk'; this.on = true; this.hsl.clear(); Object.assign(this, { W, scene, dark, shadows, night, low, gelap: night || dusk });
    this.W1 = this.DINDING.map(lin); this._kol = {}; W._lupaSel();
    this.papan = new Map(); if (!(window.GAME_CONFIG && GAME_CONFIG.REAL_SIGNS === false)) W.D.real.signs.forEach((s) => { const i = Math.floor(s[0] / 24), j = Math.floor(s[2] / 24); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const k = a * 100003 + b; let L = this.papan.get(k); if (!L) this.papan.set(k, (L = [])); L.push([s[0], s[2]]); } });
    const [map, em] = this._atlas(night, low);
    this.mat = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: night ? 0.75 : dusk ? 0.4 : 0, alphaTest: 0.35, vertexColors: true, side: THREE.DoubleSide, roughness: 0.88, color: new THREE.Color(dark, dark, dark) });
    this.gP = Nyata.treeGeo(47, low ? 22 : 48); this.gS = Nyata.Cyber.bushGeo(low ? 5 : 9);
    this.mC = [new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, roughness: 0.28, metalness: 0.2, envMapIntensity: 0.75 }), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, vertexColors: true, roughness: 0.22, metalness: 0.1, envMapIntensity: 0.7 })];
    this.mM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }); this.gM = [6, 7, 8].map((k) => Nyata.motor(k, true));
    { // tiang jalan kampung: beton 7 m + palang
      const A = [new THREE.CylinderGeometry(0.08, 0.13, 7.4, 6).translate(0, 3.3, 0), new THREE.BoxGeometry(0.08, 0.1, 1.1).translate(0, 6.6, 0)].map((q) => q.toNonIndexed()), g = new THREE.BufferGeometry(); [['position', 3], ['normal', 3], ['uv', 2]].forEach(([k, n]) => g.setAttribute(k, new THREE.Float32BufferAttribute(A.flatMap((q) => Array.from(q.attributes[k].array)), n))); this.gT = g;
      this.mT = new THREE.MeshStandardMaterial({ map: Nyata.tex('plaster'), color: lin(0x8f8b82).multiplyScalar(dark), roughness: 0.95 }); this.mK = new THREE.LineBasicMaterial({ color: new THREE.Color(0x15161a) });
    }
    // pojok trotoar Basuki Rahmat – Merdeka Utara yang ubinnya belum tergambar (mobil tampak melayang di sana)
    W._petak(1822, 3239).jobs.push(() => { const X = this._tulis(), k = this.rgb('#c9c4b8'), H = (x, z) => [x, W.surface(x, z).y - 0.015, z]; for (let x = 1814; x < 1832; x++) for (let z = 3230; z < 3246; z++) { const P = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]]; if (this.ruas(x + 0.5, z + 0.5, -0.2) || P.some((p) => W.surface(p[0], p[1]).y - W.terrainH(p[0], p[1]) < 0.12)) continue; const V = P.map((p) => H(p[0], p[1])); X.q(V[0], V[1], V[2], V[3], 0, 1, 0, this.uv(this.SEL.beton, 0.25, 0.25), k); } X.jadi(); });
    W._isiPetak.push((L, key) => W._petakDi(key).push((sec) => this._petak(sec)));
  },
  rgb(h) { return this._kol[h] || (this._kol[h] = new THREE.Color(h).convertSRGBToLinear()); },

  // ---------------------------------------------------------------- penulis segi-empat
  _tulis() {
    let n = 0, m = 256, P = new Float32Array(m * 12), N = new Int8Array(m * 12), T = new Uint16Array(m * 8), C = new Uint8Array(m * 12); const self = this;
    return {
      get n() { return n; },
      // titik a b c d; arah (nx,ny,nz); kotak uv [u0,v0,u1,v1]; warna linear
      q(a, b, c, d, nx, ny, nz, uv, k) {
        if (n === m) { m *= 2; const g = (A, z) => { const B = new A.constructor(m * z); B.set(A); return B; }; P = g(P, 12); N = g(N, 12); T = g(T, 8); C = g(C, 12); }
        // urutan titik disamakan dengan arahnya: bahan dua sisi membalik cahaya pada sisi belakang
        const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], blk = (y1 * z2 - z1 * y2) * nx + (z1 * x2 - x1 * z2) * ny + (x1 * y2 - y1 * x2) * nz < 0; if (blk) { const s = b; b = d; d = s; }
        const p = n * 12, t = n * 8; P[p] = a[0]; P[p + 1] = a[1]; P[p + 2] = a[2]; P[p + 3] = b[0]; P[p + 4] = b[1]; P[p + 5] = b[2]; P[p + 6] = c[0]; P[p + 7] = c[1]; P[p + 8] = c[2]; P[p + 9] = d[0]; P[p + 10] = d[1]; P[p + 11] = d[2];
        for (let e = 0; e < 12; e += 3) { N[p + e] = nx * 127; N[p + e + 1] = ny * 127; N[p + e + 2] = nz * 127; C[p + e] = k.r * 255; C[p + e + 1] = k.g * 255; C[p + e + 2] = k.b * 255; }
        T[t] = T[t + 6] = uv[0] * 65535; T[t + 2] = T[t + 4] = uv[2] * 65535; T[t + 1] = T[t + 3] = uv[1] * 65535; T[t + 5] = T[t + 7] = uv[3] * 65535; if (blk) { T[t + 2] = T[t]; T[t + 3] = uv[3] * 65535; T[t + 6] = uv[2] * 65535; T[t + 7] = T[t + 1]; } n++;
      },
      jadi(o = {}) {
        if (!n) return; const g = new THREE.BufferGeometry(), I = n * 4 < 65536 ? new Uint16Array(n * 6) : new Uint32Array(n * 6); for (let i = 0; i < n; i++) { const a = i * 4, e = i * 6; I[e] = a; I[e + 1] = a + 1; I[e + 2] = a + 2; I[e + 3] = a; I[e + 4] = a + 2; I[e + 5] = a + 3; }
        g.setAttribute('position', new THREE.BufferAttribute(P.slice(0, n * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N.slice(0, n * 12), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(T.slice(0, n * 8), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(C.slice(0, n * 12), 3, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
        const im = new THREE.Mesh(g, self.mat); im.receiveShadow = self.shadows; im.castShadow = !!o.cast && self.shadows; self.W._addTile(im, { cast: o.cast && self.shadows, max: o.max });
      },
    };
  },
  // kotak uv sebuah sel atlas; f = bagian yang dipakai (0..1)
  LADANG: [0.108, 0.9565, 0.242, 0.9965], // tanah ladang: abu muda berbintik, warnanya dari titik
  PADI: [0.012, 1 - 0.1242, 0.238, 1 - 0.067], // letak gambar batang padi di atlas
  uv(i, fx = 1, fy = 1) { if (!i) return this._uv0 || (this._uv0 = [0.04, 0.98, 0.04, 0.98]); const p = 0.006, x = (i % 4) / 4, y = Math.floor(i / 4) / 8; return [x + p, 1 - y - 0.125 * fy + p / 2, x + 0.25 * fx - p, 1 - y - p / 2]; },

  *_petak(sec) {
    const W = this.W, K = sec.data.K, X = this._tulis(), pohon = [], semak = [], mobil = [], motor = [];
    for (let e = 0; e < K.length; e++) {
      const B = this.hias(K[e]); if (e % 2) yield; this._umum(K[e], B, X); if (!B) continue;
      this._gambar(B, X); yield;
      B.pohon.forEach((p) => pohon.push(p)); B.semak.forEach((p) => semak.push(p));
      const taruh = ([u, q, r], L) => { const p = B.P(u, q); L.push([p[0], W.terrainH(p[0], p[1]) + 0.07, p[1], Math.atan2(B.nx, B.nz) + r, B.k]); }; if (B.mobil) taruh(B.mobil, mobil); B.motor.forEach((m) => taruh(m, motor));
    }
    X.jadi({ cast: true }); yield;
    yield* this._tanam(pohon, semak); this._kendaraan(mobil, motor, K.length);
  },
  *_tanam(pohon, semak) {
    pohon = pohon.filter((p) => !Toko.halang(p[0], p[1]));
    const W = this.W, q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), mat = Nyata.leafMat(this.dark);
    pohon.forEach((p) => W.batang(p[0], p[1], 0.25 * p[2], 'pohon', p[2] < 0.82 ? 'kecil' : 'besar'));
    W._inst(this.gP, mat, pohon.map((_, i) => i), (k, m, c) => { const p = pohon[k], z = p[2], h = Math.abs(p[0] * 7.3 + p[1] * 3.1) % 1; q.setFromAxisAngle(Y, p[0] * 2.4); m.compose(v.set(p[0], W.terrainH(p[0], p[1]) - 0.08, p[1]), q, s.set(z, z * (0.92 + h * 0.2), z)); c.setRGB(0.82 + h * 0.36, 0.88 + h * 0.18, 0.7 + h * 0.2); }, { color: true, cast: this.shadows, depth: mat.userData.depth, roboh: 0.3 }); yield;
    const CL = [[0.75, 0.98, 0.55], [2.1, 0.6, 0.85], [1.15, 1.1, 0.4], [0.6, 0.85, 0.5]];
    W._inst(this.gS, mat, semak.map((_, i) => i), (k, m, c) => { const b = semak[k], z = CL[b[3]], h = 0.85 + (k * 37 % 40) / 110; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], W.terrainH(b[0], b[1]) + 0.05, b[1]), q, s.set(b[2], b[2] * (0.9 + (k % 5) * 0.12), b[2])); c.setRGB(z[0] * h, z[1] * h, z[2] * h); }, { color: true, max: this.low ? 80 : 140 }); yield;
  },
  _kendaraan(mobil, motor, acak) {
    const W = this.W, N = Nyata, HEX = ['#101114', '#e9eaea', '#a4a8ad', '#c9cbcb', '#5c6066', '#7a1a1c', '#2b3a55', '#6b5d4c', '#dfe0e0'], q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), put = (L) => (k, m) => { const p = L[k]; q.setFromAxisAngle(Y, p[3]); m.compose(v.set(p[0], p[1], p[2]), q, one); };
    if (mobil.length) { const ty = acak % 2 ? 'hatch' : 'mpv', G = N.carGeo(ty), f = put(mobil), S = N.CARS[ty]; W._tiled(this.scene, G[0], this.mC[0], mobil.length, (k, m, c) => { f(k, m); c.set(HEX[mobil[k][4] % 9]).convertSRGBToLinear(); }, { color: true, cast: this.shadows, max: 150, parkir: { jenis: 'mobil', len: S.len, wid: S.wid, n: 2 } }); W._tiled(this.scene, G[1], this.mC[1], mobil.length, f, { max: 150, parkir: true }); }
    if (motor.length) W._tiled(this.scene, this.gM[acak % 3], this.mM, motor.length, put(motor), { max: 100, parkir: { jenis: 'motor', len: 1.9, wid: 0.66, n: 1 } });
  },

  // ---------------------------------------------------------------- menggambar satu bangunan
  _gambar(B, X) {
    const W = this.W, S = this.SEL, R = U.rng(B.benih), a = B.a, nx = B.nx, nz = B.nz, hw = B.w / 2, H = B.H, low = this.low, PT = { r: 1, g: 1, b: 1 }, wd = this.warna(B.k), C = (h) => (typeof h === 'string' ? this.rgb(h) : h || PT);
    const v = (u, h, o) => [B.cx + a[0] * u + nx * o, B.y + h, B.cz + a[1] * u + nz * o];
    const muka = (i, u0, u1, h0, h1, o, k, uv) => X.q(v(u0, h0, o), v(u1, h0, o), v(u1, h1, o), v(u0, h1, o), nx, 0, nz, uv || this.uv(i), C(k));
    const datar = (i, u0, u1, o0, o1, h0, h1, k) => { const l = Math.hypot(o1 - o0, h0 - h1), y = Math.abs(o1 - o0) / l, t = (h0 - h1) / l; X.q(v(u0, h0, o0), v(u1, h0, o0), v(u1, h1, o1), v(u0, h1, o1), nx * t, y, nz * t, this.uv(i), C(k)); };
    const kotak = (u0, u1, h0, h1, o0, o1, k, i = 0, alas = false) => { muka(i, u0, u1, h0, h1, o1, k); const e = this.uv(0), c = C(k); X.q(v(u0, h0, o0), v(u0, h0, o1), v(u0, h1, o1), v(u0, h1, o0), -a[0], 0, -a[1], e, c); X.q(v(u1, h0, o1), v(u1, h0, o0), v(u1, h1, o0), v(u1, h1, o1), a[0], 0, a[1], e, c); X.q(v(u0, h1, o1), v(u1, h1, o1), v(u1, h1, o0), v(u0, h1, o0), 0, 1, 0, e, c); if (alas) X.q(v(u0, h0, o0), v(u1, h0, o0), v(u1, h0, o1), v(u0, h0, o1), 0, -1, 0, e, c); };
    const nama = (i, u0, u1, h0, h1, o) => { const h = h1 - h0, w = u1 - u0, x = (i % 2) * 0.5, y = 0.5 - (i >> 1) / 32, t = Math.min(512, Math.max(this.LT[i], w / h * 64)) / 1024, m = x + 0.25; muka(0, u0, u1, h0, h1, o, null, [m - t / 2 + 0.001, y - 1 / 32 + 0.001, m + t / 2 - 0.001, y - 0.001]); };
    const nyala = this.night && R() < 0.75, jd = R() < 0.6, jen = (u, h, w, t, o = 0.05) => { muka((jd ? S.jputih : S.jkayu) + ((nyala || this.gelap) && R() < 0.6 ? 9 : 0), u - w / 2, u + w / 2, h, h + t, o + 0.02); if (!low || w > 1.2) kotak(u - w / 2 - 0.1, u + w / 2 + 0.1, h - 0.1, h, o, o + 0.16, '#d9d6cd'); if (!low) kotak(u - w / 2 - 0.12, u + w / 2 + 0.12, h + t, h + t + 0.09, o, o + 0.28, '#cfcbc1', 0, true); }, ac = (u, h) => { kotak(u - 0.4, u + 0.4, h, h + 0.52, 0.05, 0.36, '#dcdcd8'); muka(0, u - 0.27, u + 0.1, h + 0.08, h + 0.44, 0.365, '#6a6d70'); };
    // halaman: potongan mengikuti tanah; yang jatuh di jalan/bangunan lain dilewati
    const tanah = (i, u0, u1, o0, o1, k, naik = 0.06) => { const n = Math.max(1, Math.round((u1 - u0) / 3.4)), m = Math.max(1, Math.round((o1 - o0) / 3.4)), G = (u, o) => { const p = B.P(u, o); return [p[0], W.terrainH(p[0], p[1]) + naik, p[1]]; }; for (let x = 0; x < n; x++) for (let y = 0; y < m; y++) { const p0 = u0 + (u1 - u0) * x / n, p1 = u0 + (u1 - u0) * (x + 1) / n, q0 = o0 + (o1 - o0) * y / m, q1 = o0 + (o1 - o0) * (y + 1) / m, V = [G(p0, q0), G(p1, q0), G(p1, q1), G(p0, q1)]; if (V.some((t) => this.ruas(t[0], t[2], 0.02))) continue; X.q(V[0], V[1], V[2], V[3], 0, 1, 0, this.uv(i), C(k)); } };
    const dasar = B.dep > 0.6 ? B.dep : 0, pv = ['#ffffff', '#d8d2c6', '#c8c4bc'][Math.floor(R() * 3)];

    if (B.jenis === 'toko') {
      const n = Math.max(1, Math.round(B.w / (3.4 + R() * 1.4))), w = B.w / n, fl = Math.max(1, Math.round(H / 3.6)), HL = H / fl, bersama = n > 2 || R() < 0.4, h1 = Math.min(3.05, H - 0.75), sama = Math.floor(R() * 32);
      muka(0, -hw, hw, -1, H, 0.04, wd); if (dasar) tanah(S.beton, -hw, hw, 0, dasar + 0.1, pv);
      for (let i = 0; i < n; i++) {
        const u0 = -hw + w * i, u1 = u0 + w, nm = bersama && n < 4 ? sama : Math.floor(R() * 32), buka = R() < 0.62, k = this.NAMA[nm], lb = u1 - u0;
        muka(buka ? S.etalase : S.rolling, u0 + 0.2, u1 - 0.2, 0.04, h1 - 0.25, 0.07, buka ? null : ['#ffffff', '#9fc0cf', '#d8c9a8', '#b9c7b0'][Math.floor(R() * 4)]);
        if (R() < 0.6) kotak(u0 - 0.13, u0 + 0.13, -0.6, H - 0.05, 0.04, 0.24, ['#d6d2c8', '#8f8a80', wd][Math.floor(R() * 3)]);
        if (B.papan && (!bersama || n >= 4 || i === 0)) { const e0 = bersama && n < 4 ? -hw + 0.15 : u0 + 0.12, e1 = bersama && n < 4 ? hw - 0.15 : u1 - 0.12, t = Math.min(1.05, Math.max(0.62, (e1 - e0) / 6)), y0 = h1, y1 = Math.min(H - 0.08, h1 + t); kotak(e0, e1, y0, y1, 0.04, 0.3, k[1], 0, true); const lw = Math.min(e1 - e0 - 0.1, (y1 - y0) * 8), m = (e0 + e1) / 2; nama(nm, m - lw / 2, m + lw / 2, y0 + 0.05, y1 - 0.05, 0.315); }
        const at = R(), kc = ['#8f2a24', '#2a5a9a', '#2f7a4a', '#c98a2a', '#6a6f74', '#d9d4c6'][Math.floor(R() * 6)], pj = Math.min(2.3, Math.max(0, B.dep + (B.utama ? 0.8 : 0) - 0.3));
        if (at < 0.62 && pj > 0.8) { const y = Math.min(2.95, h1 - 0.02); datar(at < 0.2 ? S.genteng : 0, u0 + 0.05, u1 - 0.05, 0.05, pj, y, y - 0.42, at < 0.2 ? '#ffffff' : kc); muka(0, u0 + 0.05, u1 - 0.05, y - 0.62, y - 0.42, pj, kc); if (pj > 1.4) [u0 + 0.12, u1 - 0.12].forEach((u) => kotak(u - 0.035, u + 0.035, -0.5, y - 0.42, pj - 0.12, pj - 0.05, '#8f9396')); }
        for (let f = 1; f < fl; f++) { const y = Math.max(f * HL + 0.3, h1 + 0.75); if (y + 1.6 > H) continue; const g = (i + B.k) % 3; if (g === 0 && lb > 2.4) { jen(u0 + lb / 2, y + 0.55, lb * 0.62, Math.min(1.5, HL - 1.2)); } else { jen(u0 + lb * 0.28, y + 0.55, lb * 0.34, Math.min(1.4, HL - 1.2)); jen(u0 + lb * 0.72, y + 0.55, lb * 0.34, Math.min(1.4, HL - 1.2)); } if (R() < 0.35) ac(u1 - 0.6, y - 0.1); if (g === 1 && B.dep > 0.4) { kotak(u0 + 0.15, u1 - 0.15, y - 0.2, y - 0.02, 0.04, 1.05, wd, 0, true); muka(S.pagar, u0 + 0.15, u1 - 0.15, y - 0.02, y + 0.9, 1.02, '#3a3d42'); } }
      }
      for (let f = 1; f < fl; f++) kotak(-hw, hw, f * HL + 0.08, f * HL + 0.26, 0.04, 0.26, '#cbc7bd', 0, true);
      if (fl > 1 || B.tinggi >= 5) { kotak(-hw - 0.05, hw + 0.05, H - 0.12, H + 0.5, -0.15, 0.2, R() < 0.5 ? wd : '#c9c5ba'); if (R() < 0.35) { const u = (R() - 0.5) * (B.w - 2); kotak(u - 0.65, u + 0.65, H + 0.3, H + 1.9, -3.4, -2.1, R() < 0.6 ? '#d2702c' : '#3f6fa8'); } }
      if (B.papan && B.utama && H > 5.5 && R() < 0.5) { const nm = Math.floor(R() * 32), u = (R() < 0.5 ? -1 : 1) * (hw - 0.3), k = this.rgb(this.NAMA[nm][1]); kotak(u - 0.09, u + 0.09, 3.9, Math.min(H, 6.4), 0.3, 1.35, k, 0, true); }
      if (B.gerobak) this._gerobak(B, X, kotak, datar, v, R);
    } else if (B.jenis === 'rumah') {
      const fl = Math.max(1, Math.round(H / 3.5)), HL = H / fl, m = Math.max(2, Math.round(B.w / 3)), w = B.w / m, pin = Math.floor(R() * m), depan = B.po || dasar, kusam = R() < 0.3;
      muka(0, -hw, hw, -1, H, 0.04, wd);
      if (R() < 0.6) kotak(-hw, hw, -0.8, 0.55 + R() * 0.4, 0.04, 0.09, null, S.batu); else muka(0, -hw, hw, -0.8, 0.4, 0.05, ['#8a8478', '#6d5a4a', '#9a6a55', '#5f6a6f'][Math.floor(R() * 4)]);
      for (let f = 0; f < fl; f++) for (let i = 0; i < m; i++) { const u = -hw + w * (i + 0.5), y = f * HL; if (!f && i === pin) { muka(S.pintu, u - Math.min(0.85, w * 0.4), u + Math.min(0.85, w * 0.4), 0.05, 2.25, 0.09, kusam ? '#9aa7a0' : null); if (!low) jen(u, 2.35, Math.min(1.5, w * 0.7), 0.4); } else if (R() < 0.86) jen(u, y + 0.95, Math.min(1.7, w * 0.62), Math.min(1.35, HL - 1.5)); else if (f) muka(S.roster, u - 0.6, u + 0.6, y + 1.1, y + 2.1, 0.06, wd); if (f && R() < 0.22) ac(u + w * 0.3, y + 0.15); }
      if (fl > 1) { kotak(-hw, hw, HL - 0.12, HL + 0.08, 0.04, 0.3, '#d4d0c6', 0, true); if (depan > 1.6 && R() < 0.55) { const b0 = -hw + w * Math.floor(R() * Math.max(1, m - 1)), b1 = Math.min(hw, b0 + w * 1.6); kotak(b0, b1, HL - 0.1, HL + 0.08, 0.04, 1.3, wd, 0, true); if (R() < 0.5) { kotak(b0, b1, HL + 0.08, HL + 0.95, 1.18, 1.3, wd); } else muka(S.pagar, b0, b1, HL + 0.08, HL + 1, 1.26, '#e8e8e4'); } }
      // teras beratap genteng
      if (depan > 2.1 && H > 3) { const p = Math.min(2.6, depan - 0.9), t0 = Math.max(-hw, -hw + w * pin - w * 0.5), t1 = Math.min(hw, t0 + w * 2), y = Math.min(3, H - 0.25), k = ['#ffffff', '#e8c8b8', '#b8b4b0'][Math.floor(R() * 3)]; if (R() < 0.75) { datar(S.genteng, t0 - 0.15, t1 + 0.15, 0.05, p, y, y - 0.75, k); kotak(t0 - 0.15, t1 + 0.15, y - 0.87, y - 0.7, p - 0.06, p + 0.03, '#e4e0d6'); [t0 + 0.1, t1 - 0.1].forEach((u) => kotak(u - 0.12, u + 0.12, -0.5, y - 0.75, p - 0.35, p - 0.11, '#efece4')); } else { kotak(t0, t1, y - 0.3, y - 0.1, 0.04, p, '#dcd8ce', 0, true); [t0 + 0.12, t1 - 0.12].forEach((u) => kotak(u - 0.1, u + 0.1, -0.5, y - 0.3, p - 0.3, p - 0.1, '#e9e6de')); } kotak(t0, t1, -0.6, 0.14, 0.04, Math.min(p, 1.9), '#c2b5a4'); }
      // halaman: jalur mobil dari beton, sisanya rumput atau beton
      if (depan > 1) { const gr = R() < 0.6, g = B.gb; if (g && gr) { if (g[0] > -hw + 0.4) tanah(S.rumput, -hw, g[0], 0.05, depan); tanah(S.beton, g[0], g[1], 0.05, dasar, pv, 0.07); if (g[1] < hw - 0.4) tanah(S.rumput, g[1], hw, 0.05, depan); } else tanah(gr ? S.rumput : S.beton, -hw, hw, 0.05, depan, gr ? null : pv); }
      if (B.mobil && R() < 0.75) { const g = B.gb, y = Math.min(2.75, H - 0.3); datar(0, g[0] - 0.1, g[1] + 0.1, 0.05, 4.9, y, y - 0.3, ['#7d8a90', '#a8452f', '#4a6a55'][Math.floor(R() * 3)]); muka(0, g[0] - 0.1, g[1] + 0.1, y - 0.42, y - 0.3, 4.9, '#d9d9d5'); g.forEach((u) => kotak(u - 0.04, u + 0.04, -0.5, y - 0.3, 4.7, 4.78, '#c9cbcb')); }
    } else {
      const fl = Math.max(1, Math.round(H / 3.6)), HL = H / fl, m = Math.min(hw * 0.7, 6), nm = [12, 17, 23, 25, 30, 31][Math.floor(R() * 6)], kaca = R() < 0.55, c2 = ['#c9ccce', '#b8a48a', '#8fa3b0', '#d8d4ca', '#a85a45'][Math.floor(R() * 5)];
      for (let f = 1; f <= fl; f++) kotak(-hw - 0.1, hw + 0.1, f * HL - 0.22, f * HL + 0.12, -0.1, 0.42, c2, 0, true); const kl = Math.max(2, Math.round(B.w / 7)); for (let i = 0; i <= kl; i++) { const u = -hw + B.w * i / kl; kotak(u - 0.25, u + 0.25, -0.8, H + 0.4, -0.05, 0.5, i % 2 ? c2 : wd); }
      if (kaca) for (let f = 1; f < fl; f++) muka(S.kaca, -m, m, f * HL + 0.15, (f + 1) * HL - 0.25, 0.3);
      muka(S.etalase, -m, m, 0.05, Math.min(3, HL - 0.3), 0.32); if (B.dep > 1.5) { const p = Math.min(4, B.dep - 0.3), y = Math.min(3.3, H - 0.4); kotak(-m - 0.4, m + 0.4, y, y + 0.35, 0.05, p, c2, 0, true); [-m, m].forEach((u) => kotak(u - 0.17, u + 0.17, -0.5, y, p - 0.5, p - 0.15, '#dcdad4')); if (B.papan && H > 5) { const h = 1, w = Math.min(m * 2, 8); kotak(-w / 2 - 0.1, w / 2 + 0.1, y + 0.35, y + 1.55, p - 0.45, p - 0.3, this.NAMA[nm][1]); nama(nm, -w / 2, w / 2, y + 0.45, y + 0.45 + h, p - 0.285); } }
      if (dasar > 1) { if (B.gb && dasar > 7) { tanah(S.beton, -hw, hw, 0.05, dasar * 0.6, pv); tanah(S.rumput, -hw, hw, dasar * 0.6, B.po); } else tanah(S.beton, -hw, hw, 0.05, dasar, pv); }
    }
    // ---- tembok samping halaman
    if (B.sisi && B.sisi.length) { const n = Math.max(1, Math.round(B.po / 4)), t = 1.25 + (B.k % 5) * 0.12, yy = (u, o) => { const p = B.P(u, o); return W.terrainH(p[0], p[1]) - B.y; }; B.sisi.forEach((u) => { for (let i = 0; i < n; i++) { const o0 = B.po * i / n, o1 = B.po * (i + 1) / n, a0 = yy(u, o0), a1 = yy(u, o1), z = this.uv(0), T = C('#cfcabf'); for (const e of [-1, 1]) X.q(v(u + e * 0.08, a0 - 0.7, o0), v(u + e * 0.08, a1 - 0.7, o1), v(u + e * 0.08, a1 + t, o1), v(u + e * 0.08, a0 + t, o0), a[0] * e, 0, a[1] * e, z, wd); X.q(v(u - 0.1, a0 + t, o0), v(u + 0.1, a0 + t, o0), v(u + 0.1, a1 + t, o1), v(u - 0.1, a1 + t, o1), 0, 1, 0, z, T); } }); }
    // ---- pagar mengikuti tanah
    if (B.pagar.length) {
      const o = B.po, gaya = Math.floor(R() * 4), kp = R() < 0.6 ? wd : this.rgb(['#d9d4c8', '#8a8f94', '#b5654a'][Math.floor(R() * 3)]), besi = ['#24272b', '#f0f0ec', '#2f4a3a', '#5a2f28'][Math.floor(R() * 4)], y = (u) => { const p = B.P(u, o); return W.terrainH(p[0], p[1]) - B.y; };
      const mir = (i, u0, u1, h0, h1, q, k, bawah) => { const a0 = y(u0), a1 = y(u1); X.q(v(u0, bawah ? a0 - 0.7 : a0 + h0, q), v(u1, bawah ? a1 - 0.7 : a1 + h0, q), v(u1, a1 + h1, q), v(u0, a0 + h1, q), nx, 0, nz, this.uv(i), C(k)); }, puncak = (u0, u1, h, k) => { const a0 = y(u0) + h, a1 = y(u1) + h; X.q(v(u0, a0, o + 0.12), v(u1, a1, o + 0.12), v(u1, a1, o - 0.12), v(u0, a0, o - 0.12), 0, 1, 0, this.uv(0), C(k)); };
      const tg = 0.5 + R() * 0.35, tp = gaya === 3 ? 1.9 : 1.55 + R() * 0.35;
      B.pagar.forEach(([a0, a1, gt]) => {
        if (gt) { mir(gaya % 2 ? S.gerbang : S.pagar, a0 + 0.05, a1 - 0.05, 0.06, tp, o, gaya % 2 ? '#ffffff' : besi); return; }
        const t = gaya === 3 ? tp : tg; mir(gaya === 2 ? S.batu : 0, a0, a1, 0, t, o + 0.12, gaya === 2 ? null : kp, true); mir(0, a0, a1, 0, t, o - 0.12, kp, true); puncak(a0, a1, t, '#cfcabf'); if (gaya !== 3) mir(gaya === 1 ? S.roster : S.pagar, a0, a1, t, tp, o, gaya === 1 ? kp : besi);
      });
      const T = new Set(); B.pagar.forEach(([p, q]) => { T.add(p); T.add(q); }); T.forEach((u) => { const h = y(u); kotak(u - 0.15, u + 0.15, h - 0.7, h + tp + 0.12, o - 0.17, o + 0.17, kp); });
    }
  },
  // ---------------------------------------------------------------- atap limasan dengan nok (kotak satuan, nok sejajar x)
  atapGeo() {
    const f = 0.24, P = [], T = [], q = (L, u) => [0, 1, 2, 0, 2, 3].forEach((i) => { if (!L[i]) return; P.push(...L[i]); T.push(...u[i]); }), a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0.5, 0, -0.5], d = [-0.5, 0, -0.5], e = [-f, 1, 0], g = [f, 1, 0], s = 0.4;
    q([a, b, g, e], [[0, 0], [s, 0], [s * (0.5 + f), 1], [s * (0.5 - f), 1]]); q([c, d, e, g], [[0, 0], [s, 0], [s * (0.5 + f), 1], [s * (0.5 - f), 1]]);
    [[b, c, g], [d, a, e]].forEach((t) => { P.push(...t[0], ...t[1], ...t[2]); T.push(0, 0, 0.25, 0, 0.125, 1); });
    q([a, d, c, b], [[0, 0], [0, 0.02], [0.02, 0.02], [0.02, 0]]); // sisi bawah teritisan
    const h = 0.018, n = f + 0.012; q([[-n, 0.97, h], [n, 0.97, h], [n, 1.05, h * 0.5], [-n, 1.05, h * 0.5]], [[0, 0], [0.2, 0], [0.2, 0.05], [0, 0.05]]); q([[n, 0.97, -h], [-n, 0.97, -h], [-n, 1.05, -h * 0.5], [n, 1.05, -h * 0.5]], [[0, 0], [0.2, 0], [0.2, 0.05], [0, 0.05]]); q([[-n, 1.05, h * 0.5], [n, 1.05, h * 0.5], [n, 1.05, -h * 0.5], [-n, 1.05, -h * 0.5]], [[0, 0], [0.2, 0], [0.2, 0.05], [0, 0.05]]);
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.computeVertexNormals(); return G;
  },
  // ---------------------------------------------------------------- yang dimiliki semua bangunan: alas dinding, bibir atap datar, toren air
  _umum(k, B, X) {
    const W = this.W, F = W.bld, o = k * 9, x = F[o], z = F[o + 2], w = F[o + 3] / 2, d = F[o + 4] / 2, t = F[o + 5], c = Math.cos(F[o + 6]), s = Math.sin(F[o + 6]), y1 = F[o + 1] + t, R = U.rng(k * 53 + 11), gt = this.genteng(k), uv = this.uv(0), wd = this.warna(k), besar = F[o + 3] * F[o + 4] > 300, ck = this.rgb(['#8a8478', '#75695c', '#8f7364', '#687074'][Math.floor(R() * 4)]);
    const V = (a, b, h) => [x + a * c + b * s, h, z - a * s + b * c], T = (a, b) => W.terrainH(x + a * c + b * s, z - a * s + b * c), N = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([i, j]) => [i * c + j * s, -i * s + j * c]);
    const box = (a0, a1, b0, b1, h0, h1, q, tutup = true, i = 0) => { const L = [[a0, b1], [a1, b1], [a1, b0], [a0, b0]], e = this.uv(i); for (let n = 0; n < 4; n++) { const p = L[n], r = L[(n + 1) % 4]; X.q(V(p[0], p[1], h0), V(r[0], r[1], h0), V(r[0], r[1], h1), V(p[0], p[1], h1), N[n][0], 0, N[n][1], e, q); } if (tutup) X.q(V(a0, b1, h1), V(a1, b1, h1), V(a1, b0, h1), V(a0, b0, h1), 0, 1, 0, uv, q); };
    const M = B ? B.q : -1, L = [[-w, d], [w, d], [w, -d], [-w, -d]], sisi = [2, 0, 3, 1]; // nomor muka pada _hias
    for (let n = 0; n < 4; n++) { // alas dinding di tiga sisi lain, mengikuti tanah; menutup jendela yang terpotong tanah
      if (sisi[n] === M) continue; const p = L[n], r = L[(n + 1) % 4], e = 0.05, a = [p[0] * (1 + e / w), p[1] * (1 + e / d)], b = [r[0] * (1 + e / w), r[1] * (1 + e / d)], ha = Math.min(y1, T(a[0], a[1]) + (besar ? 0.95 : 0.6)), hb = Math.min(y1, T(b[0], b[1]) + (besar ? 0.95 : 0.6));
      X.q(V(a[0], a[1], ha - 2), V(b[0], b[1], hb - 2), V(b[0], b[1], hb), V(a[0], a[1], ha), N[n][0], 0, N[n][1], uv, ck);
      if (besar && !gt) { const hl = 3.6, fl = Math.max(1, Math.round(t / hl)), g = this.rgb('#d2cec4'), len = Math.hypot(r[0] - p[0], r[1] - p[1]), m = Math.max(1, Math.round(len / 7.2)); // pita lantai & tiang dinding
        for (let f = 1; f <= fl; f++) { const h = F[o + 1] + t * f / fl, i = 1 + 0.16 / w, j = 1 + 0.16 / d; X.q(V(p[0] * i, p[1] * j, h - 0.3), V(r[0] * i, r[1] * j, h - 0.3), V(r[0] * i, r[1] * j, h), V(p[0] * i, p[1] * j, h), N[n][0], 0, N[n][1], uv, g); X.q(V(p[0], p[1], h), V(r[0], r[1], h), V(r[0] * i, r[1] * j, h), V(p[0] * i, p[1] * j, h), 0, 1, 0, uv, g); }
        for (let i = 0; i <= m; i++) { const f = i / m, a = p[0] + (r[0] - p[0]) * f, b = p[1] + (r[1] - p[1]) * f, ex = n % 2 ? 0.2 : 0.22, ez = n % 2 ? 0.22 : 0.2; box(a - ex, a + ex, b - ez, b + ez, F[o + 1] - 1, y1 + 0.3, wd, false); } }
    }
    if (gt) { // rumah: sebagian punya menara toren air di pojok belakang
      if (R() < 0.2 && w > 2.4 && d > 2.4) { const q = B ? B.q : 2, a = q === 0 ? -w + 0.8 : q === 1 ? w - 0.8 : (R() < 0.5 ? -1 : 1) * (w - 0.8), b = q === 2 ? -d + 0.8 : q === 3 ? d - 0.8 : (R() < 0.5 ? -1 : 1) * (d - 0.8); box(a - 0.62, a + 0.62, b - 0.62, b + 0.62, y1 - 0.4, y1 + 1.5, wd); this._toren(X, V(a, b, y1 + 1.5), R); }
      return;
    }
    if (t < 2.4) return; // atap datar: bibir tembok, toren, rumah tangga, mesin AC
    const h = besar ? 0.7 : 0.45, tb = 0.16; [[-w, w, d - tb, d], [-w, w, -d, -d + tb], [-w, -w + tb, -d, d], [w - tb, w, -d, d]].forEach((q) => box(q[0], q[1], q[2], q[3], y1 - 0.05, y1 + h, wd));
    if (Math.min(w, d) < 2) return; const acak = (m) => [(R() - 0.5) * 2 * Math.max(0, w - m), (R() - 0.5) * 2 * Math.max(0, d - m)];
    if (R() < 0.6) { const [a, b] = acak(1.4); box(a - 0.6, a + 0.6, b - 0.6, b + 0.6, y1, y1 + 0.9, this.rgb('#8f9294')); this._toren(X, V(a, b, y1 + 0.9), R); }
    if (besar) { const [a, b] = acak(3.2); box(a - 2.1, a + 2.1, b - 1.6, b + 1.6, y1, y1 + 2.6, wd); box(a - 2.3, a + 2.3, b - 1.8, b + 1.8, y1 + 2.6, y1 + 2.8, this.rgb('#c9c5ba')); for (let i = 0; i < (this.low ? 2 : 5); i++) { const [e, f] = acak(1.6); box(e - 0.7, e + 0.7, f - 0.45, f + 0.45, y1, y1 + 1, this.rgb('#cfd2d2')); } }
  },
  _toren(X, p, R) { const k = this.rgb(['#d9692a', '#d9692a', '#2f6fb0', '#d5d8d8', '#e0a32c'][Math.floor(R() * 5)]), n = this.low ? 6 : 10, uv = this.uv(0), P = (i, r, h) => [p[0] + Math.cos(i / n * 6.2832) * r, p[1] + h, p[2] + Math.sin(i / n * 6.2832) * r]; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832, x = Math.cos(a), z = Math.sin(a); X.q(P(i, 0.5, 0), P(i + 1, 0.5, 0), P(i + 1, 0.5, 1.05), P(i, 0.5, 1.05), x, 0, z, uv, k); X.q(P(i, 0.5, 1.05), P(i + 1, 0.5, 1.05), P(i + 1, 0.16, 1.32), P(i, 0.16, 1.32), x * 0.5, 0.86, z * 0.5, uv, k); } },

  // ---------------------------------------------------------------- gedung berdenah tak beraturan (kampus, mal, sekolah)
  *petakDenah(L) {
    const W = this.W, X = this._tulis(), uv = this.uv(0), g = this.rgb('#d2cec4'), ck = this.rgb('#7d766b');
    for (const n of L) {
      const q = W.D.real.polys[n], P = [], y1 = q[0] + q[1], wd = this.warna(900000 + n); for (let i = 3; i < q.length; i += 2) P.push([q[i] / 10, q[i + 1] / 10]);
      let A = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }); const ar = A > 0 ? 1 : -1; let best = null;
      const fl = Math.max(1, Math.round(q[1] / 3.6));
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.6) continue; const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, nx = tz * ar, nz = -tx * ar, O = (p, o, h) => [p[0] + nx * o, h, p[1] + nz * o];
        const pita = (o, h0, h1, k, atas, dalam = 0) => { X.q(O(a, o, h0), O(b, o, h0), O(b, o, h1), O(a, o, h1), nx, 0, nz, uv, k); if (atas) X.q(O(a, dalam, h1), O(b, dalam, h1), O(b, o, h1), O(a, o, h1), 0, 1, 0, uv, k); };
        pita(0.1, y1 - 0.1, y1 + 0.7, wd, true, -0.15); X.q(O(a, -0.15, y1 - 0.1), O(b, -0.15, y1 - 0.1), O(b, -0.15, y1 + 0.7), O(a, -0.15, y1 + 0.7), -nx, 0, -nz, uv, wd); for (let f = 1; f < fl; f++) pita(0.16, q[0] + q[1] * f / fl - 0.28, q[0] + q[1] * f / fl, g, true);
        const ha = W.terrainH(a[0], a[1]) + 0.9, hb = W.terrainH(b[0], b[1]) + 0.9; X.q(O(a, 0.07, ha - 2), O(b, 0.07, hb - 2), O(b, 0.07, hb), O(a, 0.07, ha), nx, 0, nz, uv, ck);
        const m = Math.max(1, Math.round(l / 7.2)); if (l > 4) for (let e = 0; e < m; e++) { const u = l * (e + 0.5) / m + (m > 1 ? l / m / 2 : 0); if (u > l - 0.3) continue; const c = (s, o, h) => [a[0] + tx * (u + s * 0.24) + nx * o, h, a[1] + tz * (u + s * 0.24) + nz * o]; X.q(c(-1, 0.26, q[0] - 1), c(1, 0.26, q[0] - 1), c(1, 0.26, y1), c(-1, 0.26, y1), nx, 0, nz, uv, wd); for (const s of [-1, 1]) X.q(c(s, 0, q[0] - 1), c(s, 0.26, q[0] - 1), c(s, 0.26, y1), c(s, 0, y1), tx * s, 0, tz * s, uv, wd); }
        if (l > 8) { const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2; for (let t = 1; t < 45 && (!best || t < best.g); t += 1.5) { const r = this.ruas(cx + nx * t, cz + nz * t); if (r) { best = { g: t, a, b, l, tx, tz, nx, nz, cx, cz, r }; break; } if (t > 2 && this.gedung(cx + nx * t, cz + nz * t, 0)) break; } }
        if (i % 3 === 2) yield;
      }
      if (best && best.g > 1.5) { // pintu masuk berkanopi pada muka yang menghadap jalan
        const b = best, y = W.terrainH(b.cx, b.cz), w = Math.min(b.l * 0.3, 6), p = Math.min(3.6, b.g - 1), V = (u, o, h) => [b.cx + b.tx * u + b.nx * o, y + h, b.cz + b.tz * u + b.nz * o], top = Math.min(3.4, q[1] - 0.3), kt = (u0, u1, o0, o1, h0, h1, k) => { X.q(V(u0, o1, h0), V(u1, o1, h0), V(u1, o1, h1), V(u0, o1, h1), b.nx, 0, b.nz, uv, k); X.q(V(u0, o0, h0), V(u0, o1, h0), V(u0, o1, h1), V(u0, o0, h1), -b.tx, 0, -b.tz, uv, k); X.q(V(u1, o0, h0), V(u1, o1, h0), V(u1, o1, h1), V(u1, o0, h1), b.tx, 0, b.tz, uv, k); X.q(V(u0, o0, h1), V(u1, o0, h1), V(u1, o1, h1), V(u0, o1, h1), 0, 1, 0, uv, k); X.q(V(u0, o0, h0), V(u1, o0, h0), V(u1, o1, h0), V(u0, o1, h0), 0, -1, 0, uv, k); };
        X.q(V(-w, 0.3, 0), V(w, 0.3, 0), V(w, 0.3, top - 0.1), V(-w, 0.3, top - 0.1), b.nx, 0, b.nz, this.uv(this.SEL.etalase), this.rgb('#ffffff')); if (p > 1) { kt(-w - 0.4, w + 0.4, 0.1, p, top, top + 0.4, g); [-w, w].forEach((u) => kt(u - 0.18, u + 0.18, p - 0.5, p - 0.14, -0.6, top, g)); }
      }
      yield;
    }
    X.jadi({ cast: true });
  },

  // ---------------------------------------------------------------- lahan kosong: sawah, kebun, pohon
  // peta 8 m: 1 = jangan ditanami (kawasan rinci, sungai, bagian dalam gedung berdenah)
  *lahan() {
    const W = this.W, D = W.D, b = W.bounds, G = 8, nx = Math.ceil((b.x1 - b.x0) / G) + 1, nz = Math.ceil((b.z1 - b.z0) / G) + 1, M = new Uint8Array(nx * nz), P = D.pts, tanda = (x, z, r) => { const i0 = Math.max(0, Math.floor((x - r - b.x0) / G)), i1 = Math.min(nx - 1, Math.floor((x + r - b.x0) / G)), j0 = Math.max(0, Math.floor((z - r - b.z0) / G)), j1 = Math.min(nz - 1, Math.floor((z + r - b.z0) / G)); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) M[i * nz + j] = 1; };
    for (const r of D.roads) if (r.ijen || r.kawi || r.polos || r.bal || r.mrd || this._lewat.test(r.name || '')) for (let k = 0; k < r.chain.length; k++) tanda(P[r.chain[k]][0], P[r.chain[k]][2], 34); yield;
    (W.clears || []).forEach((c) => tanda(c.x, c.z, c.r + 8)); D.landmarks.forEach((l) => tanda(l.x, l.z, Math.max(l.w, l.d) / 2 + 14)); tanda(W.ALUN.x, W.ALUN.z, 110); D.trees.forEach((t) => { if (t.taman) tanda(t[0], t[2], 6); }); Nyata.Suhat.tandai(tanda); yield;
    for (const [w, a] of D.real.water) for (let i = 0; i + 3 < a.length; i += 2) { const l = Math.hypot(a[i + 2] - a[i], a[i + 3] - a[i + 1]), n = Math.max(1, Math.ceil(l / 6)); for (let e = 0; e <= n; e++) tanda(a[i] + (a[i + 2] - a[i]) * e / n, a[i + 1] + (a[i + 3] - a[i + 1]) * e / n, w / 2 + 3); } yield;
    let n = 0; const gd = new Map(); for (const q of D.real.polys) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 3; i < q.length; i += 2) { const x = q[i] / 10, z = q[i + 1] / 10; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } const kg = Math.floor((x0 + x1) / 2 / W.TILE) + ',' + Math.floor((z0 + z1) / 2 / W.TILE); gd.set(kg, (gd.get(kg) || 0) + 1); for (let x = x0; x <= x1 + G; x += G) for (let z = z0; z <= z1 + G; z += G) { let c = false; for (let i = 3, j = q.length - 2; i < q.length; j = i, i += 2) { const xi = q[i] / 10, zi = q[i + 1] / 10, xj = q[j] / 10, zj = q[j + 1] / 10; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } if (c) tanda(x, z, 1); } if (++n % 60 === 0) yield; }
    Object.assign(this, { _lM: M, _lG: G, _lx: nx, _lz: nz, _gd: gd });
    for (let i = Math.floor(b.x0 / W.TILE); i <= Math.floor(b.x1 / W.TILE); i++) { for (let j = Math.floor(b.z0 / W.TILE); j <= Math.floor(b.z1 / W.TILE); j++) W._petakDi(i + ',' + j).push(() => this._isiLahan(i, j)); yield; }
  },
  _riak(x, z, s) { const h = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }, i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; },
  *_isiLahan(kx, kz) {
    const W = this.W, S = W.TILE, G = this._lG, b = W.bounds, M = this._lM, nz = this._lz, R = U.rng(kx * 97 + kz * 1013 + 5), X = this._tulis(), Y = this._tulis(), n = S / G, B = new Uint8Array((n + 2) * (n + 2)), at = (i, j) => [kx * S + (i - 0.5) * G, kz * S + (j - 0.5) * G];
    for (let i = 0; i < n + 2; i++) { for (let j = 0; j < n + 2; j++) { const [x, z] = at(i, j), a = Math.floor((x - b.x0) / G), c = Math.floor((z - b.z0) / G); if (x < b.x0 + 8 || z < b.z0 + 8 || x > b.x1 - 8 || z > b.z1 - 8 || M[a * nz + c]) continue; B[i * (n + 2) + j] = this.bebas(x, z, 4.4) ? 2 : this.bebas(x, z, 1.4) ? 1 : 0; } if (i % 2) yield; }
    const isi = (i, j) => B[i * (n + 2) + j], pohon = [], semak = [], kota = this._gd.get(kx + ',' + kz) > 2; let sawah = 0, pisang = 0;
    const LADANG = ['#9cc455', '#aed062', '#8ab84e', '#c8c46a', '#d6c27a', '#a2c668'], TANAH = ['#6f8740', '#7d934a', '#647c3c', '#958a55', '#9c8858', '#768a4c'], cp = this.PADI;
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= n; j++) {
        const c = isi(i, j); if (!c) continue; const [x, z] = at(i, j); let luas = 0; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) if (isi(i + a, j + e) === 2) luas++;
        const r = this._riak(x / 110, z / 110, 1), t = this._riak(x / 60, z / 60, 7);
        if (c === 2 && luas >= 5 && !kota && r > 0.47 && sawah < 300) { // petak sawah / ladang: warna per bidang 24 m
          sawah++; const px = Math.floor(x / 24), pz = Math.floor(z / 24), hs = Math.abs(Math.sin(px * 12.9 + pz * 78.2) * 43758) % 1, k = this.rgb(LADANG[Math.floor(hs * 6)]), basah = hs * 7 % 1 < 0.18, g = G / 2, H = (u, v, h) => [x + u, W.terrainH(x + u, z + v) + h, z + v];
          X.q(H(-g, -g, 0.09), H(g, -g, 0.09), H(g, g, 0.09), H(-g, g, 0.09), 0, 1, 0, basah ? this.uv(0) : this.LADANG, basah ? this.rgb('#6f7462') : this.rgb(TANAH[Math.floor(hs * 6)]));
          if (((Math.floor(x / G) % 3) + 3) % 3 === 0) X.q(H(-g, -g, 0.12), H(-g + 0.7, -g, 0.2), H(-g + 0.7, g, 0.2), H(-g, g, 0.12), 0, 1, 0, this.uv(this.SEL.rumput), this.rgb('#8a7a55')); if (((Math.floor(z / G) % 3) + 3) % 3 === 0) X.q(H(-g, -g, 0.12), H(g, -g, 0.12), H(g, -g + 0.7, 0.2), H(-g, -g + 0.7, 0.2), 0, 1, 0, this.uv(this.SEL.rumput), this.rgb('#8a7a55'));
          const tg = basah ? 0.3 : 0.5 + hs * 0.35, m = this.low ? 5 : 7; for (let e = 0; e < m; e++) { const v = -g + 1.1 + (G - 1.4) * e / (m - 1), w = hs < 0.5; for (const [u0, u1] of [[-g + 0.7, 0.2], [0.2, g]]) { const p = w ? H(u0, v, 0.05) : H(v, u0, 0.05), q = w ? H(u1, v, 0.05) : H(v, u1, 0.05); Y.q(p, q, [q[0], q[1] + tg, q[2]], [p[0], p[1] + tg, p[2]], w ? 0 : 1, 0, w ? 1 : 0, cp, k); } }
          continue;
        }
        const dx = (R() - 0.5) * 5, dz = (R() - 0.5) * 5, q = R(), lebat = t > 0.55 ? 1.7 : t > 0.35 ? 1.05 : 0.6, X0 = x + dx, Z0 = z + dz;
        if (c === 2 && q < 0.2 * lebat && pohon.length < 60) pohon.push([X0, Z0, 0.55 + R() * 0.85]);
        else if (c === 2 && !kota && q < 0.3 * lebat && pisang < 16) { pisang++; this._pisang(X, X0, Z0, R); }
        else if (q < 0.55 * lebat && semak.length < 110) { const m = 1 + Math.floor(R() * 3), v = R() < 0.8 ? 3 : 0; for (let e = 0; e < m; e++) { const a = X0 + (R() - 0.5) * 2.4, e2 = Z0 + (R() - 0.5) * 2.4; if (this.bebas(a, e2, 0.6)) semak.push([a, e2, 0.45 + R() * 0.8, v]); } }
      }
      if (i % 2) yield;
    }
    X.jadi(); yield; Y.jadi({ max: this.low ? 70 : 120 }); yield;
    yield* this._tanam(pohon.filter((p) => !(W._bt.get(Math.floor(p[0] / 16) * 100003 + Math.floor(p[1] / 16)) || []).some((b) => Math.hypot(b.x - p[0], b.z - p[1]) < 2.2) && this.bebas(p[0], p[1], 1)), semak);
  },
  _pisang(X, x, z, R) { // rumpun pisang: 2–3 batang, daun panjang melengkung
    const uv = this.uv(0), bt = this.rgb('#7d8a4c'), D = ['#6fae3a', '#86bd45', '#5a9a34', '#a3b04a'].map((h) => this.rgb(h));
    for (let n = 2 + Math.floor(R() * 2); n--;) { const a = x + (R() - 0.5) * 2, b = z + (R() - 0.5) * 2, y = this.W.terrainH(a, b) - 0.1, h = 1.5 + R() * 1.3; [[0.13, 0], [0, 0.13]].forEach(([i, j]) => X.q([a - i, y, b - j], [a + i, y, b + j], [a + i * 0.7, y + h, b + j * 0.7], [a - i * 0.7, y + h, b - j * 0.7], j ? 1 : 0, 0.3, i ? 1 : 0, uv, bt));
      const m = this.low ? 5 : 7, t = R() * 6; for (let e = 0; e < m; e++) { const s = t + e / m * 6.28 + R() * 0.4, c = Math.cos(s), d = Math.sin(s), l = 0.9 + R() * 0.5, k = D[Math.floor(R() * 4)], P = (r, w, g) => [a + c * r - d * w, y + h + g, b + d * r + c * w]; X.q(P(0, -0.08, 0), P(0, 0.08, 0), P(l * 0.7, 0.3, 0.6), P(l * 0.7, -0.3, 0.6), -c * 0.3, 0.9, -d * 0.3, uv, k); X.q(P(l * 0.7, -0.3, 0.6), P(l * 0.7, 0.3, 0.6), P(l * 1.7, 0.1, 0.05), P(l * 1.7, -0.1, 0.05), c * 0.4, 0.88, d * 0.4, uv, k); } }
  },
  _gerobak(B, X, kotak, datar, v, R) {
    const [u, q] = B.gerobak, p = B.P(u, q), y = this.W.terrainH(p[0], p[1]) - B.y, k = ['#2f6da3', '#c2382c', '#3a8a55', '#d9a62e'], a = k[Math.floor(R() * 4)], b = k[Math.floor(R() * 4)];
    kotak(u - 1, u + 1, y + 0.4, y + 1.05, q - 0.42, q + 0.42, a); kotak(u - 0.9, u + 0.9, y + 1.05, y + 1.65, q - 0.36, q + 0.36, null, this.SEL.etalase); datar(0, u - 1.5, u + 1.5, q - 1.2, q + 1.1, y + 2.55, y + 2.1, b); [-1.4, 1.4].forEach((e) => [-1.1, 1].forEach((o) => kotak(u + e - 0.03, u + e + 0.03, y - 0.1, y + (o < 0 ? 2.5 : 2.12), q + o - 0.03, q + o + 0.03, '#c9cbcb'))); [-0.7, 0.7].forEach((e) => kotak(u + e - 0.05, u + e + 0.05, y, y + 0.5, q - 0.3, q + 0.3, '#1d1e20'));
  },

  // ---------------------------------------------------------------- jalan kampung: saluran air, tiang, kabel
  _tiang(i) {
    const T = this._tj || (this._tj = new Map()); let L = T.get(i); if (L) return L; L = []; T.set(i, L); const W = this.W, r = W.D.croads[i], p = r.p, n = p.length / 3; let tot = 0; for (let k = 0; k + 1 < n; k++) tot += Math.hypot(p[k * 3 + 3] - p[k * 3], p[k * 3 + 5] - p[k * 3 + 2]); if (tot < 34) return L;
    const sd = i % 2 ? 1 : -1; let acc = 26;
    for (let k = 0; k + 1 < n; k++) { const x = p[k * 3], z = p[k * 3 + 2], dx = p[k * 3 + 3] - x, dz = p[k * 3 + 5] - z, l = Math.hypot(dx, dz); if (l < 0.5) continue; let t = 0; while (acc + (l - t) >= 34) { t += 34 - acc; acc = 0; const tx = dx / l, tz = dz / l, o = r.w / 2 + 0.75, a = x + tx * t - tz * o * sd, b = z + tz * t + tx * o * sd; if (this.bebas(a, b, 0.2)) L.push({ x: a, z: b, y: p[k * 3 + 1] + (p[k * 3 + 4] - p[k * 3 + 1]) * t / l, h: Math.atan2(tx, tz) + Math.PI / 2, tx, tz }); else { L.push(null); acc = 22; } } acc += l - t; }
    return L;
  },
  *jalan(A, kx, kz) {
    const W = this.W, D = W.D, X = this._tulis(), S = W.TILE, di = (q) => Math.floor(q.x / S) === kx && Math.floor(q.z / S) === kz, k1 = this.rgb('#a8a49a'), k2 = this.rgb('#8d897f'), uv = this.uv(6, 0.25, 1), tiang = [], kabel = [], jl = new Set(), pohon = [], semak = [], R = U.rng(kx * 71 + kz * 13 + 9);
    for (let e = 0; e < A.length; e += 2) {
      const r = D.croads[A[e]], k = A[e + 1], p = r.p, x0 = p[k * 3], y0 = p[k * 3 + 1], z0 = p[k * 3 + 2], x1 = p[k * 3 + 3], y1 = p[k * 3 + 4], z1 = p[k * 3 + 5], l = Math.hypot(x1 - x0, z1 - z0); jl.add(A[e]); if (l < 0.6) continue;
      const nx = -(z1 - z0) / l, nz = (x1 - x0) / l, hw = r.w / 2, m = Math.max(1, Math.round(l / 6));
      for (const sd of [1, -1]) for (let i = 0; i < m; i++) { // bibir beton selokan; terputus di mulut jalan lain
        const a = i / m, b = (i + 1) / m, P = (t, o, h) => [x0 + (x1 - x0) * t + nx * sd * o, y0 + (y1 - y0) * t + h, z0 + (z1 - z0) * t + nz * sd * o], q0 = P(a, hw + 0.42, 0), q1 = P(b, hw + 0.42, 0), q2 = P((a + b) / 2, hw + 0.42, 0); if (this.ruas(q0[0], q0[2], 0) || this.ruas(q1[0], q1[2], 0) || this.ruas(q2[0], q2[2], 0) || Nyata.Tidar.dalam(q2[0], q2[2], 1)) continue;
        X.q(P(a, hw - 0.04, 0.035), P(b, hw - 0.04, 0.035), P(b, hw + 0.42, 0.05), P(a, hw + 0.42, 0.05), 0, 1, 0, uv, i % 2 ? k1 : k2); X.q(P(a, hw + 0.42, 0.05), P(b, hw + 0.42, 0.05), P(b, hw + 0.5, -0.5), P(a, hw + 0.5, -0.5), nx * sd, 0, nz * sd, uv, k2);
      }
      for (const sd of [1, -1]) if (R() < l / 11) { const t = R(), o = hw + 1.3 + R() * 2.6, x = x0 + (x1 - x0) * t + nx * sd * o, z = z0 + (z1 - z0) * t + nz * sd * o; if (this.bebas(x, z, 1.1)) { if (R() < 0.3) pohon.push([x, z, 0.45 + R() * 0.6]); else for (let i = 0; i < 2; i++) semak.push([x + (R() - 0.5) * 1.3, z + (R() - 0.5) * 1.3, 0.4 + R() * 0.6, R() < 0.75 ? 3 : Math.floor(R() * 3)]); } }
      if (e % 8 === 0) yield;
    }
    yield* this._tanam(pohon, semak);
    for (const i of jl) { const L = this._tiang(i); for (let k = 0; k < L.length; k++) { const a = L[k], b = L[k + 1]; if (!a || !di(a)) continue; tiang.push(a); W.batang(a.x, a.z, 0.13, 'tiang', 'listrik'); if (!b || Math.hypot(a.x - b.x, a.z - b.z) > 60) continue; for (const [h, o] of [[6.7, -0.45], [6.7, 0.45], [6, 0.05]]) { let pr = null; for (let j = 0; j <= 4; j++) { const t = j / 4, c = [a.x + (b.x - a.x) * t + a.tz * o, a.y + (b.y - a.y) * t + h - 2.2 * t * (1 - t), a.z + (b.z - a.z) * t - a.tx * o]; if (pr) kabel.push(...pr, ...c); pr = c; } } } yield; }
    X.jadi(); yield;
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    W._inst(this.gT, this.mT, tiang.map((_, i) => i), (k, m) => { const o = tiang[k]; q.setFromAxisAngle(Y, o.h); m.compose(v.set(o.x, o.y - 0.2, o.z), q, one); }, { cast: this.shadows, max: 200, roboh: 0.3 });
    if (kabel.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(kabel, 3)); W._addTile(new THREE.LineSegments(g, this.mK), { max: 130 }); }
  },

  // ---------------------------------------------------------------- pohon peneduh jalan besar di luar kawasan rinci
  _lewat: /Langsep|Dieng|Ijen|Kawi|Hakim|Merdeka|Basuki|Simpang Balapan/i,
  peneduh() {
    const W = this.W, D = W.D, P = D.pts, cells = new Map(), S = W.TILE;
    D.roads.forEach((r, n) => { if (r.hid || r.stub || r.rb || (r.bahu && !r.bahuZ) || r.ijen || r.kawi || r.polos || r.bal || r.mrd || r.w < 6 || this._lewat.test(r.name || '')) return; const ch = r.chain, R = U.rng(n * 17 + 3); if (r.jbt) return; [1, -1].forEach((sd) => { let acc = R() * 10; for (let k = 1; k + 1 < ch.length; k++) { const a = P[ch[k - 1]], p = P[ch[k]], b = P[ch[k + 1]]; acc += Math.hypot(p[0] - a[0], p[2] - a[2]); if (acc < 13 + R() * 6) continue; const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, o = r.w / 2 + W.SW + 0.55, x = p[0] - (b[2] - a[2]) / l * o * sd, z = p[2] + (b[0] - a[0]) / l * o * sd; acc = 0; if (Nyata.TokoIT.kena(r, z)) continue; const key = Math.floor(x / S) + ',' + Math.floor(z / S); let L = cells.get(key); if (!L) cells.set(key, (L = [])); L.push([x, z, 0.62 + R() * 0.72, -(b[2] - a[2]) / l * sd, (b[0] - a[0]) / l * sd, R()]); } }); });
    const self = this; cells.forEach((L, key) => W._petakDi(key).push(function* () { const T = [], B = []; for (const t of L) {
      // lahan kosong di belakang trotoar: baris kedua pohon + semak
      if ([3, 6, 9].every((o) => self.bebas(t[0] + t[3] * o, t[1] + t[4] * o, 0.6))) { const r = t[5], o = 3.2 + r * 5, e = (r * 7 % 1 - 0.5) * 6; if (r < 0.75) T.push([t[0] + t[3] * o - t[4] * e, t[1] + t[4] * o + t[3] * e, 0.8 + (r * 13 % 1) * 0.6]); for (let i = 0; i < 5; i++) { const u = (i - 2) * 1.25, q = 1.1 + (r * (i + 3) * 5 % 1) * 0.5, x = t[0] + t[3] * q - t[4] * u, z = t[1] + t[4] * q + t[3] * u; if (self.bebas(x, z, 0.5)) B.push([x, z, 0.55 + (r * (i + 2) * 11 % 1) * 0.45, r < 0.2 ? 1 : r < 0.4 ? 2 : 3]); } }
      if (self.bebas(t[0], t[1], 0.55) && !(W._bt.get(Math.floor(t[0] / 16) * 100003 + Math.floor(t[1] / 16)) || []).some((b) => Math.hypot(b.x - t[0], b.z - t[1]) < 1.6)) T.push(t); } yield; yield* self._tanam(T, B); }));
  },
};
