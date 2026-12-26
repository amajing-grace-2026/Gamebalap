/* ------------------------------------------------------------------
   JL. SOEKARNO-HATTA: jembatan kembar di atas Sungai Brantas (timur = rangka baja 1988, barat = beton)
   dan monumen pesawat MiG-17 Fresco di bundaran.
   Garis jalan & sungai dari OpenStreetMap; bentuk rangka, lembah, dan monumen adalah model sederhana
   dari pengamatan foto, ukurannya perkiraan.
   Kerangka jembatan: s = meter dari ujung selatan ke utara, a = meter ke samping (+ = timur).
   ------------------------------------------------------------------ */
Nyata.Suhat = {
  BAWAH: 41.3, // mobil di bawah tinggi ini sedang berada di lembah, bukan di atas jembatan
  *prep(W) {
    const D = W.D, P = D.pts, rs = D.roads, ok = (i, x, z) => rs[i] && /Soekarno/.test(rs[i].name || '') && rs[i].chain.some((k) => Math.hypot(P[k][0] - x, P[k][2] - z) < 4);
    if (!ok(31, 255, -367) || !ok(27, 176, -285) || !ok(108, 1386, -1699) || !D.real) return; // data peta berubah: pakai versi umum
    this.W = W; W.T = D.terrain; [27, 31, 108].forEach((i) => { rs[i].jbt = true; }); rs[27].polos = rs[31].polos = true;
    const rangka = (i, balik) => { // jembatan lurus: tinggi dek dibuat rata dari ujung ke ujung
      const c = rs[i].chain, A = P[c[balik ? c.length - 1 : 0]], B = P[c[balik ? 0 : c.length - 1]], L = Math.hypot(B[0] - A[0], B[2] - A[2]), dx = (B[0] - A[0]) / L, dz = (B[2] - A[2]) / L;
      const f = { L, dx, dz, x: A[0], z: A[2], y0: A[1], y1: B[1], Y: (s) => A[1] + (B[1] - A[1]) * U.clamp(s / L, 0, 1), sa: (x, z) => [(x - A[0]) * dx + (z - A[2]) * dz, -(x - A[0]) * dz + (z - A[2]) * dx], P: (s, a, y) => [A[0] + dx * s - dz * a, y, A[2] + dz * s + dx * a] };
      c.forEach((k) => { P[k][1] = f.Y(f.sa(P[k][0], P[k][2])[0]); }); return f;
    };
    const T0 = [rs[31].chain[0], rs[31].chain[22], rs[27].chain[0], rs[27].chain[22]].map((k) => P[k][1]);
    this.E = rangka(31, true); this.B = rangka(27, false); this.ujung = T0;
    // ---- garis sungai: dihaluskan, tiap 1,5 m, dengan tinggi muka air
    const air = D.real.water.find(([w, a]) => { for (let i = 0; i < a.length; i += 2) if (Math.hypot(a[i] - 190, a[i + 1] + 317) < 3) return true; return false; }); if (!air) return;
    const a = air[1], n = a.length / 2; let i0 = 0, i1 = n - 1; for (let i = 0; i < n; i++) { if (Math.hypot(a[i * 2] - 75, a[i * 2 + 1] + 559) < 3) i0 = i; if (Math.hypot(a[i * 2] - 517, a[i * 2 + 1] + 98) < 3) i1 = i; }
    this.air = air; this.potongan = [i0, i1];
    const at = (i) => { i = U.clamp(i, 0, n - 1); return [a[i * 2], a[i * 2 + 1]]; }, R = this.R = []; let jr = 0;
    for (let i = i0; i < i1; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(1, Math.round(l / 1.5)); for (let e = 0; e < m; e++) { const t = e / m, c = (q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t); const r = { x: c(0), z: c(1) }; if (R.length) { const o = R[R.length - 1]; jr += Math.hypot(r.x - o.x, r.z - o.z); } r.j = jr; R.push(r); } }
    const dekat = (x, z) => { let b = R[0], d = 1e9; for (const r of R) { const q = (r.x - x) ** 2 + (r.z - z) ** 2; if (q < d) { d = q; b = r; } } return b.j; }, awal = R[0], akhir = R[R.length - 1], K = [[0, W.terrainH(awal.x, awal.z) + 0.1], [dekat(130, -425), 37.4], [dekat(179, -395), 35.5], [dekat(205, -297), 34.6], [dekat(300, -236), 34.3], [dekat(406, -148), 33.9], [jr, W.terrainH(akhir.x, akhir.z) + 0.1]];
    R.forEach((r, i) => { let k = 0; while (k < K.length - 2 && r.j > K[k + 1][0]) k++; r.w = K[k][1] + (K[k + 1][1] - K[k][1]) * U.clamp((r.j - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1); r.h = 6.9 + 0.9 * Math.sin(r.j * 0.045) + 0.5 * Math.sin(r.j * 0.13 + 1); const p = R[Math.max(0, i - 1)], q = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(q.x - p.x, q.z - p.z) || 1; r.tx = (q.x - p.x) / l; r.tz = (q.z - p.z) / l; r.f = U.clamp(Math.min(r.j, jr - r.j) / 22, 0, 1); });
    yield;
    // ---- tanah halus 4 m menggantikan kotak 20 m di sepanjang sungai & lembah jembatan
    const T = W.T, F = this.F = { a: 122, b: 158, m: 27, step: 4, nx: 136, nz: 136 }; F.x0 = T.x0 + F.a * 20; F.z0 = T.z0 + F.b * 20; F.x1 = F.x0 + 540; F.z1 = F.z0 + 540; const N = F.nx * F.nz;
    F.h = new Float32Array(N); F.d = new Float32Array(N).fill(99); F.g = new Float32Array(N); F.w = new Float32Array(N); F.ada = new Uint8Array(F.m * F.m); F.r = new Uint16Array(N);
    for (let q = 0; q < R.length; q++) { const r = R[q], ci = Math.round((r.x - F.x0) / 4), cj = Math.round((r.z - F.z0) / 4); for (let j = Math.max(0, cj - 8); j <= Math.min(F.nz - 1, cj + 8); j++) for (let i = Math.max(0, ci - 8); i <= Math.min(F.nx - 1, ci + 8); i++) { const k = j * F.nx + i, d = Math.hypot(F.x0 + i * 4 - r.x, F.z0 + j * 4 - r.z); if (d < F.d[k]) { F.d[k] = d; F.r[k] = q; } } }
    yield;
    const lain = []; const kotak = (ax, az, bx, bz, hw) => { if (Math.max(ax, bx) > F.x0 - 20 && Math.min(ax, bx) < F.x1 + 20 && Math.max(az, bz) > F.z0 - 20 && Math.min(az, bz) < F.z1 + 20) lain.push([ax, az, bx - ax, bz - az, hw]); };
    rs.forEach((r) => { if (!r.jbt) for (let k = 0; k + 1 < r.chain.length; k++) { const p = P[r.chain[k]], q = P[r.chain[k + 1]]; kotak(p[0], p[2], q[0], q[2], r.w / 2); } }); D.croads.forEach((r) => { for (let k = 0; k + 5 < r.p.length; k += 3) kotak(r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5], r.w / 2); });
    this.jalanLain = (x, z) => { let m = 99; for (const [ax, az, dx, dz, hw] of lain) { const t = U.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z) - hw); } return m; };
    const hl = (t) => { t = U.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    for (let j = 0; j < F.nz; j++) {
      for (let i = 0; i < F.nx; i++) {
        const k = j * F.nx + i, x = F.x0 + i * 4, z = F.z0 + j * 4, asli = W.terrainH(x, z), [s, l] = this.B.sa(x, z); let t = asli; F.h[k] = asli;
        if (s > 3 && s < 108 && l > -50 && l < 65) { const lt = l < -16 ? 1 - hl((-16 - l) / 34) : l > 31 ? 1 - hl((l - 31) / 34) : 1, e = hl((s - 3) / 11) * (1 - hl((s - 94) / 13)) * lt, dasar = 36 + 2.7 * U.clamp((s - 38) / 56, 0, 1) + 0.35 * Math.sin(x * 0.31) * Math.cos(z * 0.27); t += (Math.min(asli, dasar) - asli) * e; }
        const d = F.d[k]; if (d < 34) { const r = R[F.r[k]], tepi = d - (r.h - 6.9), v = tepi < 5.2 ? r.w - 0.1 - 0.5 * r.f : tepi < 8 ? r.w - 0.1 - 0.5 * r.f + (tepi - 5.2) / 2.8 * (0.6 + 0.5 * r.f) : r.w + 0.5 + (tepi - 8) * 0.55; t = Math.min(t, v); F.w[k] = r.w; }
        const g = asli - t; if (g > 0.02 && i > 0 && j > 0 && i < F.nx - 1 && j < F.nz - 1) { const p = d < 9 ? 1 : hl((this.jalanLain(x, z) - 1.6) / 8), c = g * p; if (c > 0.02) { F.g[k] = c; F.h[k] = asli - c; } }
      }
      if (j % 12 === 11) yield;
    }
    for (let j = 0; j < F.m; j++) for (let i = 0; i < F.m; i++) { let y = 0; for (let v = 0; v <= 5 && !y; v++) for (let u = 0; u <= 5; u++) if (F.g[(j * 5 + v) * F.nx + i * 5 + u] > 0) { y = 1; break; } F.ada[j * F.m + i] = y; }
    this.on = true;
    // ---- pohon lama di lembah diganti tanaman tepi sungai
    const lama = W._treeY || 0; let geser = 0; D.trees = D.trees.filter((t, i) => { const h = this.gali(t[0], t[2]) > 0.25 || Math.hypot(t[0] - 1371.9, t[2] + 1695.2) < 31; if (h && i < lama) geser++; return !h; }); W._treeY = lama - geser;
    const Q = U.rng(77), pakai = [], jauh = (x, z, m) => pakai.every((p) => Math.hypot(p[0] - x, p[1] - z) > m); this.bambu = [];
    const boleh = (x, z, m) => { const [s, l] = this.B.sa(x, z); return !(s > -4 && s < 116 && l > -8.5 - m && l < 23.5 + m) && this.jalanLain(x, z) > 3 + m * 0.4 && jauh(x, z, 3.4 + m * 0.3); };
    for (let e = 0; e < 3200 && pakai.length < 190; e++) { const r = R[Math.floor(Q() * R.length)], o = (Q() < 0.5 ? -1 : 1) * (10.5 + Q() * Q() * 24), x = r.x - r.tz * o, z = r.z + r.tx * o; if (this.gali(x, z) < 0.3 || this.jarak(x, z) < 9.5) continue; const bb = Q() < 0.45, m = bb ? 2.2 : 3.2; if (!boleh(x, z, m)) continue; pakai.push([x, z]); const y = this.tanah(x, z); if (bb) this.bambu.push([x, y, z, 0.7 + Q() * 0.4, Q() * 6.28]); else { const t = [x, y - 0.1, z, Q() < 0.12 ? 1 : 0, 0.75 + Q() * 0.5]; t.taman = true; t.kokoh = true; D.trees.push(t); } }
    // semak: di lereng, tepi air, dan bawah jembatan
    this.semak = []; for (let e = 0; e < 5000 && this.semak.length < 520; e++) { const r = R[Math.floor(Q() * R.length)], o = (Q() < 0.5 ? -1 : 1) * (8.6 + Q() * 26), x = r.x - r.tz * o, z = r.z + r.tx * o; if (this.gali(x, z) < 0.25 || this.jarak(x, z) < 8.4 || this.jalanLain(x, z) < 2) continue; const y = this.tanah(x, z), [s, l] = this.B.sa(x, z); this.semak.push([x, y, z, (0.7 + Q() * 0.9) * (y > 41 && s > -3 && s < 115 && l > -7 && l < 22 ? 0.4 : 1), Q() * 6.28]); }
    for (let e = 0; e < 260; e++) { const s = 34 + Q() * 68, l = -16 + Q() * 46, p = this.B.P(s, l, 0), y = this.tanah(p[0], p[2]); if (y == null || y > 41.5 || this.jarak(p[0], p[2]) < 9) continue; this.semak.push([p[0], y, p[2], 0.6 + Q() * 0.8, Q() * 6.28]); }
    this.pes = { x: 1371.9, z: -1695.2, R: 11.1 };
    { const c = rs[108].chain.slice(0, -1).map((k) => P[k]), m = c.length; let y = 0, bx = 0, bz = 0, xx = 0, zz = 0; c.forEach((p) => { y += p[1] / m; }); c.forEach((p) => { const u = p[0] - this.pes.x, v = p[2] - this.pes.z; bx += u * (p[1] - y); bz += v * (p[1] - y); xx += u * u; zz += v * v; }); this.pes.H = (x, z) => y + bx / xx * (x - this.pes.x) + bz / zz * (z - this.pes.z); this.pes.y = y; }
    const e = this.E.P(55, 0, 45), p = this.pes;
    D.landmarks.push({ name: 'Monumen Pesawat MiG-17 Suhat', x: p.x, z: p.z, y: p.y, w: 20, d: 20, h: 12, rot: 0, kind: 'tugu', custom: 'pesawat', noBox: true }, { name: 'Jembatan Suhat', x: (e[0] + this.B.P(55, 0, 0)[0]) / 2, z: (e[2] + this.B.P(55, 0, 0)[2]) / 2, y: 45, w: 20, d: 20, h: 8, rot: 0, kind: 'jembatan', custom: 'jembatan', noBox: true });
  },
  // ---- tinggi tanah halus (segitiganya sama dengan yang digambar)
  tanah(x, z) {
    const F = this.F; if (x < F.x0 || z < F.z0 || x >= F.x1 || z >= F.z1) return null; const fi = (x - F.x0) / 4, fj = (z - F.z0) / 4, i = Math.floor(fi), j = Math.floor(fj); if (!F.ada[Math.floor(j / 5) * F.m + Math.floor(i / 5)]) return null;
    const u = fi - i, v = fj - j, k = j * F.nx + i, H = F.h, b = H[k + 1], c = H[k + F.nx]; if (u + v <= 1) { const a = H[k]; return a + (b - a) * u + (c - a) * v; } const d = H[k + F.nx + 1]; return d + (c - d) * (1 - u) + (b - d) * (1 - v);
  },
  _di(A, x, z, luar) { const F = this.F; if (x < F.x0 || z < F.z0 || x > F.x1 || z > F.z1) return luar; return A[Math.round((z - F.z0) / 4) * F.nx + Math.round((x - F.x0) / 4)]; },
  gali(x, z) { return this._di(this.F.g, x, z, 0); }, jarak(x, z) { return this._di(this.F.d, x, z, 99); },
  // bangunan & papan yang berdiri di lembah tidak dipakai
  buang(x, z, r) {
    if (!this.on) return false; if (Math.hypot(x - this.pes.x, z - this.pes.z) < 12 + r * 0.5) return true; const F = this.F; if (x < F.x0 || z < F.z0 || x > F.x1 || z > F.z1) return false;
    if (this.gali(x, z) > 0.8 || this.jarak(x, z) < 9 + r * 0.6) return true; const [s, l] = this.B.sa(x, z); return s > -2 && s < 114 && l > -8 - r * 0.5 && l < 23 + r * 0.5;
  },
  tandai(tanda) { const F = this.F; if (!this.on) return; for (let j = 0; j < F.nz; j += 2) for (let i = 0; i < F.nx; i += 2) if (F.g[j * F.nx + i] > 0.2) tanda(F.x0 + i * 4, F.z0 + j * 4, 5); for (let s = 0; s < 112; s += 8) for (const l of [0, 15]) { const p = this.B.P(s, l, 0); tanda(p[0], p[2], 12); } },
  lewat(i, j) { const F = Nyata.Suhat.F, a = i - F.a, b = j - F.b; return a >= 0 && b >= 0 && a < F.m && b < F.m && F.ada[b * F.m + a] === 1; }, // kotak 20 m yang sudah diganti tanah halus
  // pita sungai umum tanpa bagian yang digambar sendiri
  potong(L) { if (!this.on) return L; const [w, a] = this.air, [i0, i1] = this.potongan, O = L.filter((q) => q !== this.air); if (i0 > 0) O.push([w, a.slice(0, (i0 + 1) * 2)]); if (i1 < a.length / 2 - 1) O.push([w, a.slice(i1 * 2)]); return O; },
  // ---- penghalang: tk 1 = hanya di atas jembatan, tk 2 = hanya di lembah
  boxes() {
    if (!this.on) return []; const O = [], bx = (f, s0, s1, a0, a1, tk) => { const p = f.P((s0 + s1) / 2, (a0 + a1) / 2, 0); O.push({ x: p[0], z: p[2], hw: (s1 - s0) / 2, hd: (a1 - a0) / 2, c: f.dx, s: -f.dz, tk }); }, E = this.E, B = this.B;
    [-1, 1].forEach((k) => { bx(E, 0, E.L, k * 5.4 - 0.25, k * 5.4 + 0.25, 1); bx(B, 0, B.L, k * 5.05 - 0.2, k * 5.05 + 0.2, 1); });
    this.sayap().forEach(([f, s, a0, a1]) => bx(f, s - 0.2, s + 0.2, a0, a1));
    [-3.4, 3.4].forEach((a) => { O.push(this._bulat(E.P(45.75, a, 0), 1.1)); [48, 82].forEach((s) => O.push(this._bulat(B.P(s, a, 0), 1.0))); });
    const p = this.pes; O.push({ x: p.x, z: p.z, r: p.R - 0.1, hw: p.R, hd: p.R, c: 1, s: 0 });
    return O;
  },
  _bulat: (p, r) => ({ x: p[0], z: p[2], r, hw: r, hd: r, c: 1, s: 0, tk: 2 }),
  // tembok pendek penutup celah antara kedua jembatan & sisi luar: [rangka, s, a0, a1]
  sayap() { const g = this.B.sa(this.E.x, this.E.z)[1]; return [[this.B, 1.2, 5.2, g - 5.5], [this.B, this.B.L - 3.6, 5.2, g - 5.5], [this.E, 0.6, 5.6, 11.5], [this.E, this.E.L - 0.6, 5.6, 11.5], [this.B, 0.6, -11.5, -5.2], [this.B, this.B.L - 0.6, -11.5, -5.2]]; },

  // ================================================================ gambar bersama
  // atlas 2048 x 1024: badan pesawat (2 sisi), papan tulisan, batu, sarang lebah, putih polos
  UV: { kiri: [0, 0, 2048, 300], kanan: [0, 300, 2048, 600], batu: [0, 610, 400, 1010], segi: [410, 610, 666, 738], papan: [680, 610, 1704, 866], beton: [410, 750, 666, 1006], putih: [1720, 620, 1750, 650], tniau: [1760, 610, 2040, 710], bendera: [1760, 720, 1860, 780], segilima: [1880, 720, 2040, 880], rumput: [680, 876, 936, 1012] },
  uv(k) { const q = this.UV[k]; return [q[0] / 2048, 1 - q[3] / 1024, q[2] / 2048, 1 - q[1] / 1024]; },
  atlas() {
    if (this._at) return this._at; const c = Tex.canvas(2048, 1024), g = c.getContext('2d'), R = U.rng(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 2048, 1024);
    const sisi = (Y, kn) => { // badan 11 m x 1,6 m; X = meter dari hidung, V = meter dari sumbu
      const X = (t) => (kn ? 2048 - t / 11 * 2048 : t / 11 * 2048), V = (y) => Y + 150 - y / 1.6 * 300, k = 2048 / 11, L = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), V(p[1])) : g.moveTo(X(p[0]), V(p[1])))); g.closePath(); };
      g.save(); g.beginPath(); g.rect(0, Y, 2048, 300); g.clip();
      const gr = g.createLinearGradient(0, Y, 0, Y + 300); gr.addColorStop(0, '#c3c6c3'); gr.addColorStop(0.55, '#aeb2b0'); gr.addColorStop(1, '#878b8a'); g.fillStyle = gr; g.fillRect(0, Y, 2048, 300);
      for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.6 ? 'rgba(60,62,60,0.05)' : 'rgba(255,255,255,0.07)'; const w = 10 + R() * 80; g.fillRect(R() * 2048, Y + R() * 300, w, 2 + R() * 30); }
      for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(92,60,34,0.13)'; g.fillRect(R() * 2048, Y + 60 + R() * 150, 2 + R() * 3, 20 + R() * 80); }
      g.strokeStyle = 'rgba(40,44,46,0.55)'; g.lineWidth = 2; [1.1, 2.3, 3.4, 4.3, 5.2, 6.1, 7, 7.9, 8.8, 9.7, 10.5].forEach((t) => { g.beginPath(); g.moveTo(X(t), Y); g.lineTo(X(t), Y + 300); g.stroke(); }); [0.42, -0.3].forEach((y) => { g.beginPath(); g.moveTo(0, V(y)); g.lineTo(2048, V(y)); g.stroke(); });
      g.fillStyle = 'rgba(40,44,46,0.35)'; for (let t = 0.2; t < 11; t += 0.11) [1.1, 3.4, 5.2, 7, 8.8].forEach((m) => { g.fillRect(X(m) + (kn ? 4 : -6), Y + (t * 270) % 300, 2, 2); });
      // moncong: perut hitam, mulut merah bergigi, tepi kuning
      g.fillStyle = '#15171a'; L([[0, 0.5], [0.9, 0.52], [1.9, 0.62], [2.5, 0.5], [2.35, 0.1], [2.9, -0.35], [3.5, -0.8], [0, -0.8]]); g.fill();
      const atas = (t) => 0.2 + 0.18 * t - 0.03 * t * t, bwh = (t) => -0.58 + 0.12 * t + 0.13 * t * t, pt = []; for (let t = 0; t <= 2.05; t += 0.1) pt.push([t, atas(t)]); for (let t = 2.05; t >= 0; t -= 0.1) pt.push([t, bwh(t)]);
      g.lineWidth = 15; g.strokeStyle = '#cfa93c'; L(pt); g.stroke(); g.fillStyle = '#b5121f'; g.fill(); g.fillStyle = '#7a0a14'; L([[0, 0], [1.4, 0.16], [0, -0.3]]); g.fill();
      g.fillStyle = '#f4f2ea'; for (let t = 0; t < 1.9; t += 0.17) { const h = 0.21 - t * 0.055; L([[t, atas(t)], [t + 0.17, atas(t + 0.17)], [t + 0.085, atas(t) - h]]); g.fill(); L([[t, bwh(t)], [t + 0.17, bwh(t + 0.17)], [t + 0.085, bwh(t) + h * 0.85]]); g.fill(); }
      g.fillStyle = '#f4f2ea'; g.beginPath(); g.ellipse(X(1.55), V(0.6), 30, 17, 0, 0, 7); g.fill(); g.fillStyle = '#b5121f'; g.beginPath(); g.arc(X(1.5), V(0.6), 13, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(X(1.49), V(0.6), 6, 0, 7); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#20242a'; g.font = 'bold 62px Arial'; g.fillText('1181', X(2.95), V(0.27)); g.font = 'bold 34px Arial'; g.fillText('ANGKATAN UDARA', X(5.3), V(0.5)); // nomor & tulisan badan
      const sl = (x, y, r, w) => { g.beginPath(); for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * 1.2566; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } g.closePath(); g.fillStyle = '#f5f3ee'; g.fill(); g.lineWidth = w; g.strokeStyle = '#c0151f'; g.stroke(); }; sl(X(8.1), V(0.08), 62, 20);
      g.restore(); return sl;
    };
    sisi(0, false); const sl = sisi(300, true);
    { const [x0, y0] = this.UV.batu; g.fillStyle = '#4b4a44'; g.fillRect(x0, y0, 400, 400); for (let j = 0; j < 9; j++) for (let i = -1; i < 7; i++) { const w = 58, x = x0 + i * 62 + (j % 2) * 31, y = y0 + j * 45, v = 96 + R() * 60; g.save(); g.beginPath(); g.rect(x0, y0, 400, 400); g.clip(); g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.beginPath(); const q = [[0.1, 0.05], [0.85, 0], [1, 0.4], [0.92, 0.95], [0.2, 1], [0, 0.6]]; q.forEach((p, e) => g[e ? 'lineTo' : 'moveTo'](x + (p[0] + (R() - 0.5) * 0.12) * w, y + (p[1] + (R() - 0.5) * 0.12) * 41)); g.closePath(); g.fill(); g.fillStyle = 'rgba(52,72,34,0.25)'; if (R() < 0.35) g.fillRect(x + 4, y + 20, 40, 18); g.restore(); } }
    { const [x0, y0, x1, y1] = this.UV.segi; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = '#17181a'; g.fillRect(x0, y0, 256, 128); g.fillStyle = '#e9b91d'; for (let i = -1; i < 9; i++) for (let j = -1; j < 5; j++) { const cx = x0 + i * 36.6 + 18, cy = y0 + j * 42.6 + (i & 1 ? 21 : 0) + 10; g.beginPath(); for (let e = 0; e < 6; e++) g[e ? 'lineTo' : 'moveTo'](cx + Math.cos(e * 1.0472) * 20, cy + Math.sin(e * 1.0472) * 20); g.fill(); } g.restore(); }
    { const [x0, y0] = this.UV.papan, tl = !(window.GAME_CONFIG && GAME_CONFIG.REAL_SIGNS === false); g.fillStyle = '#1c1f24'; g.fillRect(x0, y0, 1024, 256); g.fillStyle = '#b5121f'; g.fillRect(x0, y0 + 226, 1024, 30); g.fillRect(x0, y0, 14, 256); g.fillStyle = '#f4f2ea'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = 'bold 118px Rajdhani, Arial'; g.fillText('MiG 17 FRESCO', x0 + 46, y0 + 78, 930); g.font = 'bold 66px Rajdhani, Arial'; g.fillStyle = '#e4c265'; g.fillText(tl ? 'TNI AU 1960 - 1969' : '1960 - 1969', x0 + 48, y0 + 172, 930); }
    { const [x0, y0] = this.UV.beton; g.fillStyle = '#e6e4de'; g.fillRect(x0, y0, 256, 256); for (let i = 0; i < 700; i++) { const v = 170 + R() * 80; g.fillStyle = `rgba(${v},${v},${v - 6},0.25)`; g.fillRect(x0 + R() * 246, y0 + R() * 246, 2 + R() * 8, 2 + R() * 8); } for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(70,68,58,0.16)'; g.fillRect(x0 + R() * 248, y0, 3 + R() * 6, 60 + R() * 190); } g.fillStyle = 'rgba(60,60,56,0.3)'; [0, 85, 170, 254].forEach((y) => g.fillRect(x0, y0 + y, 256, 2)); }
    { const [x0, y0] = this.UV.tniau; g.fillStyle = '#a9adab'; g.fillRect(x0, y0, 280, 100); g.fillStyle = '#20242a'; g.font = 'bold 84px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TNI AU', x0 + 140, y0 + 54, 264); }
    { const [x0, y0] = this.UV.bendera; g.fillStyle = '#c0151f'; g.fillRect(x0, y0, 100, 30); g.fillStyle = '#f5f3ee'; g.fillRect(x0, y0 + 30, 100, 30); }
    { const [x0, y0] = this.UV.segilima; g.fillStyle = '#b2b6b4'; g.fillRect(x0, y0, 160, 160); sl(x0 + 80, y0 + 84, 56, 18); }
    { const [x0, y0] = this.UV.rumput; g.fillStyle = '#7f8d5a'; g.fillRect(x0, y0, 256, 136); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsla(${72 + R() * 34},${24 + R() * 22}%,${28 + R() * 34}%,0.55)`; g.fillRect(x0 + R() * 252, y0 + R() * 130, 2, 3 + R() * 5); } }
    return (this._at = Tex.make(c, true));
  },
  // penulis bentuk: semua bagian digabung dalam satu gambar per petak
  tulis(dark) {
    const S = this, P = [], N = [], T = [], C = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nr = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, W0 = this.uv('putih'), pu = [(W0[0] + W0[2]) / 2, (W0[1] + W0[3]) / 2, (W0[0] + W0[2]) / 2, (W0[1] + W0[3]) / 2];
    const O = {
      P, N, T, C, sub, cr, nr, rgb: (h, k = 1) => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r * k * dark, c.g * k * dark, c.b * k * dark]; },
      v(p, n, t, c) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); T.push(t[0], t[1]); C.push(c[0], c[1], c[2]); },
      q(a, b, c, d, col, uv = pu, n) { n = n || nr(cr(sub(b, a), sub(d, a))); O.v(a, n, [uv[0], uv[1]], col); O.v(b, n, [uv[2], uv[1]], col); O.v(c, n, [uv[2], uv[3]], col); O.v(a, n, [uv[0], uv[1]], col); O.v(c, n, [uv[2], uv[3]], col); O.v(d, n, [uv[0], uv[3]], col); },
      // batang dari p ke q: lebar w (arah samping) x tinggi h (arah tegak lurus)
      b(p, q, w, h, col, atas = [0, 1, 0], uv, tutup) { const d = nr(sub(q, p)); let r = nr(cr(d, atas)); const u = cr(r, d), t = (o, i, j) => [o[0] + r[0] * w / 2 * i + u[0] * h / 2 * j, o[1] + r[1] * w / 2 * i + u[1] * h / 2 * j, o[2] + r[2] * w / 2 * i + u[2] * h / 2 * j], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let e = 0; e < 4; e++) { const [i, j] = K[e], [k, l] = K[(e + 1) % 4], g = e === 0 ? 0.62 : e === 2 ? 1.06 : 0.9, c2 = [col[0] * g, col[1] * g, col[2] * g]; O.q(t(p, k, l), t(p, i, j), t(q, i, j), t(q, k, l), c2, uv); } if (tutup) { O.q(t(p, -1, -1), t(p, 1, -1), t(p, 1, 1), t(p, -1, 1), col, uv); O.q(t(q, 1, -1), t(q, -1, -1), t(q, -1, 1), t(q, 1, 1), col, uv); } },
      // tabung bulat
      s(p, q, r0, r1, n, col, uv) { const d = nr(sub(q, p)), r = nr(cr(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), u = cr(r, d), f = (i) => { const a = i / n * 6.2832; return [0, 1, 2].map((k) => r[k] * Math.cos(a) + u[k] * Math.sin(a)); }; for (let i = 0; i < n; i++) { const a = f(i), b = f(i + 1), at = (o, m, R) => [o[0] + m[0] * R, o[1] + m[1] * R, o[2] + m[2] * R], w = uv || pu; O.v(at(p, a, r0), a, [w[0], w[1]], col); O.v(at(p, b, r0), b, [w[2], w[1]], col); O.v(at(q, b, r1), b, [w[2], w[3]], col); O.v(at(p, a, r0), a, [w[0], w[1]], col); O.v(at(q, b, r1), b, [w[2], w[3]], col); O.v(at(q, a, r1), a, [w[0], w[3]], col); } },
      geo() { const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['color', C, 3]].forEach(([k, A, n]) => g.setAttribute(k, new THREE.Float32BufferAttribute(A, n))); return g; },
      jadi(mat, o = {}) { if (!P.length) return; const m = new THREE.Mesh(O.geo(), mat); m.castShadow = !!o.cast; m.receiveShadow = o.terima !== false && S.W.shadows; S.W._addTile(m, o); return m; },
    };
    return O;
  },
};

Object.assign(Nyata.Suhat, {
  *build(W, scene, dark, shadows, night) {
    if (!this.on) return; this.atlas(); yield; // gambar disiapkan saat memuat, bukan saat menyetir
    this.dark = dark; this.night = night;
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, roughness: 0.85 }, o)), D2 = new THREE.Color(dark, dark, dark), T = (x, z, f) => W._petak(x, z).jobs.push(f);
    let M = null, K = null; const bahan = () => (M = M || std({ map: this.atlas(), vertexColors: true })), kawat = () => (K = K || std({ map: this.texKawat(), vertexColors: true, alphaTest: 0.35, roughness: 0.6 }));
    // tanah halus
    const F = this.F; F.warna = (i, j, k, h, cls, asal, c) => this._warna(i, j, k, h, cls, asal, c);
    for (let b = 0; b < F.m; b += 5) for (let a = 0; a < F.m; a += 5) { const a1 = Math.min(F.m, a + 5), b1 = Math.min(F.m, b + 5); let ada = false; for (let j = b; j < b1; j++) for (let i = a; i < a1; i++) if (F.ada[j * F.m + i]) ada = true; if (ada) T(F.x0 + (a + a1) * 10, F.z0 + (b + b1) * 10, () => W._tanahPetak(a * 5, a1 * 5, b * 5, b1 * 5, F, W.D.real.cls, (i, j) => !F.ada[Math.floor(j / 5) * F.m + Math.floor(i / 5)])); }
    // air: dua lapis (arus keruh + buih) yang bergerak dengan kecepatan berbeda
    const ta = this.texAir(), tb = this.texBuih(); this.arus = [ta, tb];
    const ma = new THREE.MeshStandardMaterial({ map: ta, color: D2.clone().multiplyScalar(0.62), roughness: 0.3, metalness: 0.1, envMap: World.envMap, envMapIntensity: 0.4, side: THREE.DoubleSide }), mb = std({ map: tb, vertexColors: true, alphaTest: 0.35, roughness: 0.7 });
    for (let q = 0; q < this.R.length - 1; q += 40) { const e = Math.min(this.R.length - 1, q + 40), r = this.R[Math.floor((q + e) / 2)]; T(r.x, r.z, () => this._sungai(q, e, ma, mb, bahan())); }
    // jembatan
    const te = this.E.P(this.E.L / 2, 0, 0), tw = this.B.P(this.B.L / 2, 0, 0);
    T(te[0], te[2], () => this._rangka(bahan(), shadows)); T(te[0], te[2], () => this._lantaiE(bahan(), kawat(), shadows)); T(tw[0], tw[2], () => this._beton(bahan(), shadows)); T(tw[0], tw[2], () => this._cahaya());
    if (night || World.T.beams) { W._titikLampu({ position: { x: (te[0] + tw[0]) / 2, y: 45, z: (te[2] + tw[2]) / 2 } }, 7, 0xffe2b0, 1.5, 60); W._titikLampu({ position: { x: this.pes.x, y: this.pes.y, z: this.pes.z + 8 } }, 3.5, 0xfff0d0, 1.6, 40); }
    // rumpun bambu
    const lm = Nyata.leafMat(dark), Y = new THREE.Vector3(0, 1, 0), qt = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), L = this.bambu;
    if (L.length) W._tiled(scene, this._geoBambu(World.quality === 'low'), lm, L.length, (k, m, c) => { const t = L[k]; qt.setFromAxisAngle(Y, t[4]); m.compose(ps.set(t[0], t[1] - 0.2, t[2]), qt, sc.set(t[3], t[3], t[3])); const h = (k * 37 % 11) / 11; c.setRGB(0.9 + h * 0.2, 0.92 + h * 0.12, 0.8 + h * 0.1); }, { color: true, cast: shadows, receive: false, depth: lm.userData.depth, at: (k) => [L[k][0], L[k][2]] });
    { const S = this.semak; W._tiled(scene, this._geoSemak(World.quality === 'low'), lm, S.length, (k, m, c) => { const t = S[k]; qt.setFromAxisAngle(Y, t[4]); m.compose(ps.set(t[0], t[1] - 0.15, t[2]), qt, sc.set(t[3], t[3] * (0.8 + (k % 7) * 0.08), t[3])); const h = (k * 29 % 13) / 13; c.setRGB(0.72 + h * 0.4, 0.8 + h * 0.3, 0.6 + (k % 5) * 0.07); }, { color: true, cast: false, receive: false, at: (k) => [S[k][0], S[k][2]] }); }
    // monumen & taman bundaran
    const p = this.pes; T(p.x, p.z, () => this._taman(bahan(), shadows)); T(p.x, p.z, () => this._pesawat(bahan(), shadows)); { let g = null; T(p.x, p.z, () => { g = this._geoBunga().translate(-p.x, -p.y, -p.z); }); T(p.x, p.z, () => W._inst(g, lm, [0], (k, m, c) => { m.makeTranslation(p.x, p.y, p.z); c.setRGB(1, 1, 1); }, { color: true, cast: false, receive: false })); } // instanced: memakai shader daun yang sudah ada
  },
  alir(dt) { if (this.arus) { const [a, b] = this.arus; a.offset.y = (a.offset.y - dt * 0.17) % 1; b.offset.y = (b.offset.y - dt * 0.26) % 1; } }, // sungai mengalir: hanya menggeser gambar
  _warna(i, j, k, h, cls, asal, c) {
    const F = this.F, T = this.W.T, a = F.a + i / 5, b = F.b + j / 5, i0 = Math.min(Math.floor(a), T.nx - 2), j0 = Math.min(Math.floor(b), T.nz - 2), u = a - i0, v = b - j0; let r = 0, g = 0, l = 0;
    [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]].forEach(([x, y, w]) => { if (w < 0.001) return; const q = (j0 + y) * T.nx + i0 + x; asal(i0 + x, j0 + y, q, T.h[q], cls); r += c.r * w; g += c.g * w; l += c.b * w; });
    const d = F.d[k], gl = Math.max(U.clamp(F.g[k] / 1.2, 0, 1), F.g[k] > 0 ? U.clamp((17 - d) / 6, 0, 1) : 0), n = Math.sin(i * 2.1 + j * 1.3) * Math.sin(i * 0.7 - j * 1.9) * 0.5 + 0.5, S = this._wt || (this._wt = [0x26351a, 0x424c24, 0x5c5038, 0x403a2a].map((q) => { const o = new THREE.Color(q).convertSRGBToLinear(); return [o.r * this.dark, o.g * this.dark, o.b * this.dark]; }));
    const lm = U.clamp((9.5 - d) / 2.5, 0, 1), P = [0, 1, 2].map((e) => (S[0][e] + (S[1][e] - S[0][e]) * n) * (1 - lm) + (S[2][e] + (S[3][e] - S[2][e]) * n) * lm);
    c.setRGB(r + (P[0] - r) * gl, g + (P[1] - g) * gl, l + (P[2] - l) * gl);
  },
  _ulang(c) { const t = Tex.make(c, true); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; },
  texAir() {
    const c = Tex.canvas(512, 512), g = c.getContext('2d'), R = U.rng(5); g.fillStyle = '#6d6a48'; g.fillRect(0, 0, 512, 512); g.lineCap = 'round';
    for (let i = 0; i < 900; i++) { const x = R() * 512, y = R() * 512, l = 20 + R() * 110, k = (R() - 0.5) * 26, t = R(); g.strokeStyle = t < 0.45 ? `rgba(58,60,38,${0.06 + R() * 0.12})` : t < 0.85 ? `rgba(142,136,98,${0.05 + R() * 0.1})` : `rgba(214,214,190,${0.1 + R() * 0.22})`; g.lineWidth = 0.8 + R() * (t < 0.85 ? 5 : 1.3); for (const o of [-512, 0, 512]) { g.beginPath(); g.moveTo(x, y + o); g.bezierCurveTo(x + k, y + o + l * 0.3, x - k, y + o + l * 0.7, x + k * 0.4, y + o + l); g.stroke(); } }
    return this._ulang(c);
  },
  texBuih() {
    const c = Tex.canvas(512, 512), g = c.getContext('2d'), R = U.rng(15); g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const x = R() * 512, y = R() * 512, l = 8 + R() * 34, k = (R() - 0.5) * 16; for (const o of [-512, 0, 512]) for (let e = 0; e < 3; e++) { g.strokeStyle = `rgba(236,236,222,${0.35 + R() * 0.5})`; g.lineWidth = 0.8 + R() * 1.8; g.beginPath(); g.moveTo(x + e * 7, y + o + e * 9); g.quadraticCurveTo(x + k, y + o + l * 0.5, x - k * 0.3 + e * 6, y + o + l); g.stroke(); } }
    return this._ulang(c);
  },
  texKawat() { const c = Tex.canvas(128, 128), g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 5, 128); g.fillRect(0, i * 32, 128, 5); } return this._ulang(c); },

  // ---------------------------------------------------------------- sungai: air, buih, batu, tanggul
  _sungai(q0, q1, ma, mb, M) {
    const R = this.R, up = [0, 1, 0], A = this.tulis(this.dark), B = this.tulis(this.dark), X = this.tulis(this.dark), pu = [1, 1, 1], put = [0.7 * this.dark, 0.7 * this.dark, 0.64 * this.dark], Q = U.rng(q0 + 3);
    const at = (r, o, y) => [r.x - r.tz * o, r.w + y, r.z + r.tx * o], kol = [-1, -0.45, 0.45, 1];
    for (let i = q0; i < q1; i += 2) { const a = R[i], b = R[Math.min(q1, i + 2)], la = a.h + 1.1, lb = b.h + 1.1; for (let e = 0; e < 3; e++) { const u = kol[e], v = kol[e + 1], g = (O, y, s) => { const p = [[a, u * la], [a, v * la], [b, v * lb], [a, u * la], [b, v * lb], [b, u * lb]]; p.forEach(([r, o]) => O.v(at(r, o, y), up, [o / 8 * s, r.j / 9 * s], O === A ? pu : put)); }; g(A, 0, 1); g(B, 0.035, 0.8); } }
    // batu kali
    const ic = this._ico || (this._ico = new THREE.IcosahedronGeometry(1, 1).toNonIndexed().attributes.position.array), WR = ['#6f6a5e', '#7d776a', '#5b584f', '#8a8272'];
    for (let i = q0; i < q1; i += World.quality === 'low' ? 5 : 3) { const r = R[i], tepi = Q() < 0.72, o = tepi ? (Q() < 0.5 ? -1 : 1) * (r.h - 1.6 + Q() * 3.4) : (Q() - 0.5) * r.h * 1.5, s = tepi ? 0.35 + Q() * 0.8 : 0.3 + Q() * 0.6, y = tepi ? -0.05 + Q() * 0.25 : -0.12, c = at(r, o, y), col = X.rgb(WR[Math.floor(Q() * 4)], 0.9), sx = s * (0.8 + Q() * 0.6), sy = s * (0.5 + Q() * 0.35), sz = s * (0.8 + Q() * 0.6), a = Q() * 6.28, ca = Math.cos(a), sa = Math.sin(a), sd = Q() * 9; if (this.jarak(c[0], c[2]) > 12) continue;
      for (let e = 0; e < ic.length; e += 3) { const j = 1 + 0.2 * Math.sin(ic[e] * 5 + sd) * Math.cos(ic[e + 2] * 4 + sd) + 0.1 * Math.sin(ic[e + 1] * 7 + sd), x = ic[e] * j * sx, yy = ic[e + 1] * j * sy, z = ic[e + 2] * j * sz, g = yy < 0.05 ? 0.55 : 1; X.v([c[0] + x * ca - z * sa, c[1] + yy, c[2] + x * sa + z * ca], X.nr([ic[e] * ca - ic[e + 2] * sa, ic[e + 1] * 1.4, ic[e] * sa + ic[e + 2] * ca]), [this._pu()[0], this._pu()[1]], [col[0] * g, col[1] * g, col[2] * g]); }
      if (!tepi) { const L = 1 + s * 2.2, w = s * 1.25, y2 = 0.05; [[-w, -s], [w, -s], [w * 0.7, L], [-w, -s], [w * 0.7, L], [-w * 0.7, L]].forEach(([p, t]) => B.v([c[0] - r.tz * p + r.tx * t, r.w + y2, c[2] + r.tx * p + r.tz * t], up, [p * 0.3 + sd, t * 0.2], put)); } }
    // tanggul batu di sekitar jembatan
    const uv = this.uv('batu'), kc = X.rgb('#cfcabc'), kt = X.rgb('#a9a494');
    for (let i = q0; i < q1; i += 3) { const a = R[i], b = R[Math.min(q1, i + 3)], [s, l] = this.B.sa(a.x, a.z); if (s < -12 || s > 78 || l < -30 || l > 50) continue; [-1, 1].forEach((k) => { const oa = k * (a.h + 0.9), ob = k * (b.h + 0.9), T = 1.55, g = k * 1.9, u = [uv[0], uv[1], uv[0] + (uv[2] - uv[0]) * 0.62, uv[1] + (uv[3] - uv[1]) * 0.36]; X.q(at(a, oa, -0.8), at(b, ob, -0.8), at(b, ob + k * 0.25, T), at(a, oa + k * 0.25, T), kc, u); X.q(at(a, oa + k * 0.25, T), at(b, ob + k * 0.25, T), at(b, ob + g, T + 0.05), at(a, oa + g, T + 0.05), kt, this.uv('beton')); }); }
    A.jadi(ma); B.jadi(mb, { terima: true }); X.jadi(M, {});
  },
  _pu() { const q = this.uv('putih'); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; },

  // ---------------------------------------------------------------- jembatan timur: rangka baja
  _bentang() { return [[5.5, 8], [46, 12]]; }, // [awal, jumlah panel 5 m]: 40 m + 60 m
  _rangka(M, cast) {
    const X = this.tulis(this.dark), f = this.E, bj = X.rgb('#8b98a5'), bj2 = X.rgb('#7f8c99'), pl = X.rgb('#6f7b87'), Y0 = 0.3, H = 6.0, A = 5.42, P = (s, a, h) => f.P(s, a, f.Y(s) + h);
    this._bentang().forEach(([s0, n]) => {
      const at = (k) => s0 + 5 * k, L = 5 * n;
      [-1, 1].forEach((k) => {
        const a = k * A; X.b(P(s0 - 0.2, a, Y0), P(s0 + L + 0.2, a, Y0), 0.38, 0.46, bj, undefined, undefined, true); X.b(P(at(0.5), a, H), P(at(n - 0.5), a, H), 0.4, 0.42, bj, undefined, undefined, true);
        for (let i = 0; i < n; i++) { const u = i === 0 || i === n - 1; X.b(P(at(i), a, Y0), P(at(i + 0.5), a, H), i === 0 ? 0.4 : 0.26, i === 0 ? 0.42 : 0.3, u ? bj : bj2, [f.dx, 0, f.dz]); X.b(P(at(i + 0.5), a, H), P(at(i + 1), a, Y0), i === n - 1 ? 0.4 : 0.26, i === n - 1 ? 0.42 : 0.3, u ? bj : bj2, [f.dx, 0, f.dz]);
          [-1, 1].forEach((e) => { const o = a + e * 0.215, pt = (s, h) => P(s, o, h); X.q(pt(at(i + 0.5) - 0.62, H - 0.62), pt(at(i + 0.5) + 0.62, H - 0.62), pt(at(i + 0.5) + 0.42, H + 0.22), pt(at(i + 0.5) - 0.42, H + 0.22), pl); if (i) X.q(pt(at(i) - 0.7, Y0 - 0.24), pt(at(i) + 0.7, Y0 - 0.24), pt(at(i) + 0.5, Y0 + 0.66), pt(at(i) - 0.5, Y0 + 0.66), pl); }); }
      });
      for (let i = 0; i < n; i++) { const s = at(i + 0.5); X.b(P(s, -A, H + 0.02), P(s, A, H + 0.02), 0.24, 0.3, bj); if (i + 1 < n) { X.b(P(s, -A, H + 0.05), P(s + 5, A, H + 0.05), 0.13, 0.13, bj2); X.b(P(s, A, H + 0.05), P(s + 5, -A, H + 0.05), 0.13, 0.13, bj2); } [-1, 1].forEach((k) => X.b(P(s, k * A, H - 1.15), P(s, k * (A - 1.35), H - 0.05), 0.13, 0.13, bj2, [f.dx, 0, f.dz])); }
      // gapura di kedua ujung: balok miring berisi rangka kecil dan piringan bulat di tengah
      [[at(0), at(0.5)], [at(n), at(n - 0.5)]].forEach(([b, t]) => { const g = (h) => b + (t - b) * (h - Y0) / (H - Y0), h1 = H - 0.12, h0 = H - 1.05; X.b(P(g(h0), -A, h0), P(g(h0), A, h0), 0.22, 0.26, bj); for (let i = 0; i < 10; i++) { const u = -A + i * A / 5, v = u + A / 5; X.b(P(g(i % 2 ? h1 : h0), u, i % 2 ? h1 : h0), P(g(i % 2 ? h0 : h1), v, i % 2 ? h0 : h1), 0.1, 0.1, bj2); }
        const m = (h0 + h1) / 2, ds = Math.sign(b - t) * 0.2, cw = X.rgb('#d9dde0'); for (let i = 0; i < 18; i++) { const p = i / 18 * 6.2832, q = (i + 1) / 18 * 6.2832, r = 0.62, c = P(g(m) + ds, 0, m), e = (w) => P(g(m + Math.sin(w) * r) + ds, Math.cos(w) * r, m + Math.sin(w) * r); const n2 = [f.dx * Math.sign(ds), 0, f.dz * Math.sign(ds)], u = this._pu(); [c, e(p), e(q)].forEach((o) => X.v(o, n2, u, cw)); } });
    });
    X.jadi(M, { cast });
  },
  _lantaiE(M, K, cast) {
    const X = this.tulis(this.dark), Z = this.tulis(this.dark), f = this.E, P = (s, a, h) => f.P(s, a, f.Y(s) + h), bt = X.rgb('#b9b6ac'), bt2 = X.rgb('#8e8b83'), bj = X.rgb('#74808c'), uv = this.uv('beton'), L = f.L;
    for (let s = 0; s < L; s += 5) { const e = Math.min(L, s + 5); X.b(P(s, 0, -0.16), P(e, 0, -0.16), 10.2, 0.36, bt2, undefined, uv); [-1, 1].forEach((k) => { X.b(P(s, k * 4.42, 0.1), P(e, k * 4.42, 0.1), 1.36, 0.24, bt, undefined, uv); }); }
    this._bentang().forEach(([s0, n]) => { for (let i = 0; i <= n; i++) X.b(P(s0 + i * 5, -5.4, -0.62), P(s0 + i * 5, 5.4, -0.62), 0.3, 0.66, bj, undefined, undefined, true); [-3.6, -1.8, 0, 1.8, 3.6].forEach((a) => X.b(P(s0, a, -0.52), P(s0 + n * 5, a, -0.52), 0.2, 0.42, bj)); });
    const hit = X.rgb('#1b1c1e'); [5.5, 45.75, 106].forEach((s) => X.q(P(s - 0.16, -3.7, 0.075), P(s + 0.16, -3.7, 0.075), P(s + 0.16, 3.7, 0.075), P(s - 0.16, 3.7, 0.075), hit));
    // pagar tiga pipa di dalam rangka + pagar kawat hampir 2 m di sisi luar (timur)
    const rl = X.rgb('#9aa3aa'), kw = Z.rgb('#d5d9da'); this._bentang().forEach(([s0, n]) => { const s1 = s0 + n * 5; [-1, 1].forEach((k) => { [0.5, 0.82, 1.14].forEach((h) => X.b(P(s0, k * 5.02, h), P(s1, k * 5.02, h), 0.07, 0.07, rl)); for (let s = s0; s <= s1; s += 2.5) X.b(P(s, k * 5.02, 0.2), P(s, k * 5.02, 1.16), 0.07, 0.07, rl, [f.dx, 0, f.dz]); });
      for (let s = s0; s < s1; s += 5) { const u = 5 / 0.5, v = 1.85 / 0.5; Z.q(P(s, 5.14, 0.22), P(s + 5, 5.14, 0.22), P(s + 5, 5.14, 2.07), P(s, 5.14, 2.07), kw, [0, 0, u, v]); } for (let s = s0; s <= s1; s += 2.5) X.b(P(s, 5.14, 0.2), P(s, 5.14, 2.1), 0.06, 0.06, kw, [f.dx, 0, f.dz]); X.b(P(s0, 5.14, 2.09), P(s1, 5.14, 2.09), 0.06, 0.06, kw); });
    this._kepala(X, f, 5.2, [[0, 5.3], [106.2, L]], [[45.75, [-3.4, 3.4], 0.95]]);
    X.jadi(M, { cast }); Z.jadi(K, {});
  },
  // kepala jembatan (tembok penahan tanah + tembok tepi bermotif sarang lebah), pilar, sayap
  _kepala(X, f, A, ujung, pilar) {
    const P = (s, a, h) => f.P(s, a, f.Y(s) + h), uv = this.uv('beton'), bt = X.rgb('#aaa79c'), sg = this.uv('segi'), pt = X.rgb('#ffffff'), kp = X.rgb('#d4d2ca');
    ujung.forEach(([s0, s1], e) => {
      const m = e ? s0 + 0.35 : s1 - 0.35, d = 12; for (let i = 0; i < 3; i++) { const a0 = -A - 0.3 + i * (2 * A + 0.6) / 3, a1 = a0 + (2 * A + 0.6) / 3; for (let h = 0; h < d; h += 4) X.q(P(m, a0, -0.3 - h - 4), P(m, a1, -0.3 - h - 4), P(m, a1, -0.3 - h), P(m, a0, -0.3 - h), bt, uv); }
      [-1, 1].forEach((k) => { const a = k * (A + 0.05); for (let h = 0; h < d; h += 4) X.q(P(s0, k * (A + 0.3), -4.3 - h), P(s1, k * (A + 0.3), -4.3 - h), P(s1, k * (A + 0.3), -0.3 - h), P(s0, k * (A + 0.3), -0.3 - h), bt, uv);
        const n = Math.max(1, Math.round((s1 - s0) / 2)); for (let i = 0; i < n; i++) { const p = s0 + (s1 - s0) * i / n, q = s0 + (s1 - s0) * (i + 1) / n; [-0.14, 0.14].forEach((o) => X.q(P(p, a + o, -0.35), P(q, a + o, -0.35), P(q, a + o, 1.0), P(p, a + o, 1.0), pt, sg)); } X.b(P(s0, a, 1.05), P(s1, a, 1.05), 0.42, 0.14, kp, undefined, undefined, true); });
    });
    pilar.forEach(([s, L, r]) => { L.forEach((a) => { const p = P(s, a, -1.9), y = this.W.terrainH(p[0], p[2]) - 1.2; X.s([p[0], y, p[2]], p, r, r, 14, bt, uv); X.s([p[0], y, p[2]], [p[0], y + 1.7, p[2]], r + 0.5, r + 0.42, 14, bt, uv); }); X.b(P(s, -A + 0.1, -1.55), P(s, A - 0.1, -1.55), 1.9, 1.15, bt, undefined, uv, true); });
    this.sayap().forEach(([g, s, a0, a1]) => { if (g !== f) return; const Y = g.Y(s), at = (a, h, o) => g.P(s + o, a, Y + h), n = Math.max(1, Math.round((a1 - a0) / 2)); for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; [-0.15, 0.15].forEach((o) => { X.q(at(p, -0.4, o), at(q, -0.4, o), at(q, 1, o), at(p, 1, o), pt, sg); X.q(at(p, -4, o), at(q, -4, o), at(q, -0.4, o), at(p, -0.4, o), bt, uv); }); } X.b(at(a0, 1.05, 0), at(a1, 1.05, 0), 0.44, 0.14, kp, undefined, undefined, true); });
  },
  // ---------------------------------------------------------------- jembatan barat: gelagar beton, tepi kuning-hitam
  _beton(M, cast) {
    const X = this.tulis(this.dark), f = this.B, L = f.L, P = (s, a, h) => f.P(s, a, f.Y(s) + h), uv = this.uv('beton'), bt = X.rgb('#c2bfb5'), bt2 = X.rgb('#98958b'), kn = X.rgb('#e7b71c'), ht = X.rgb('#1b1c1e'), rl = X.rgb('#e0b024'), ab = X.rgb('#8f979d');
    for (let s = 0; s < L; s += 5) { const e = Math.min(L, s + 5); X.b(P(s, 0, -0.2), P(e, 0, -0.2), 10.5, 0.42, bt, undefined, uv); if (s > 3 && e < L - 2) [-3.2, 0, 3.2].forEach((a) => X.b(P(s, a, -1.0), P(e, a, -1.0), 0.75, 1.3, bt2, undefined, uv)); [-1, 1].forEach((k) => X.b(P(s, k * 4.3, 0.1), P(e, k * 4.3, 0.1), 1.2, 0.24, bt, undefined, uv)); }
    for (let i = 0, n = Math.floor(L / 1.2); i < n; i++) { const s = i * L / n, e = (i + 1) * L / n; [-1, 1].forEach((k) => X.b(P(s, k * 5.05, 0.3), P(e, k * 5.05, 0.3), 0.36, 0.75, i % 2 ? kn : ht)); }
    [-1, 1].forEach((k) => { [0.88, 1.14].forEach((h) => X.b(P(0, k * 5.05, h), P(L, k * 5.05, h), 0.09, 0.09, rl)); for (let s = 0; s <= L; s += 2.4) X.b(P(s, k * 5.05, 0.6), P(s, k * 5.05, 1.18), 0.11, 0.11, rl, [f.dx, 0, f.dz]); });
    this.lampuB().forEach(([s, k]) => { X.s(P(s, k * 4.75, 0.2), P(s, k * 4.75, 8), 0.1, 0.06, 8, ab); X.b(P(s, k * 4.75, 7.9), P(s, k * 2.7, 8.35), 0.08, 0.08, ab); X.b(P(s, k * 3.1, 8.32), P(s, k * 2.2, 8.4), 0.3, 0.13, ab, undefined, undefined, true); });
    this._kepala(X, f, 5.05, [[0, 4.5], [L - 6, L]], [[48, [-3.4, 3.4], 0.85], [82, [-3.4, 3.4], 0.85]]);
    X.jadi(M, { cast });
  },
  lampuB() { const O = []; for (let i = 0; i < 5; i++) O.push([10 + i * 23, i % 2 ? 1 : -1]); return O; },
  // lampu: kepala lampu jalan jembatan barat + garis lampu hias di rangka baja
  _cahaya() {
    const nyala = !!World.T.beams, bs = (c, k) => { const m = new THREE.MeshBasicMaterial({}); m.color.set(c).convertSRGBToLinear().multiplyScalar(k); return m; }, f = this.B, E = this.E, a = this.tulis(1), L = [['#38c8ff', this.tulis(1)], ['#ff4fb0', this.tulis(1)], ['#ffd24a', this.tulis(1)]];
    this.lampuB().forEach(([s, k]) => a.b(f.P(s, k * 3.05, f.Y(s) + 8.24), f.P(s, k * 2.25, f.Y(s) + 8.31), 0.24, 0.04, [1, 1, 1], undefined, undefined, true)); a.jadi(bs(nyala ? '#ffe2b0' : '#d8d8d0', nyala ? 2.2 : 0.9), { terima: false });
    if (!nyala) return; let n = 0; this._bentang().forEach(([s0, p]) => { for (let i = 0; i < p - 1; i++, n++) [-1, 1].forEach((k) => L[n % 3][1].b(E.P(s0 + 2.8 + i * 5, k * 5.18, E.Y(s0) + 5.98), E.P(s0 + 7.2 + i * 5, k * 5.18, E.Y(s0) + 5.98), 0.05, 0.1, [1, 1, 1])); }); L.forEach(([c, X]) => X.jadi(bs(c, 1.9), { terima: false }));
  },

  // ---------------------------------------------------------------- tanaman
  _kartu(O, o, s, q, uv, col, n) { const X = new THREE.Vector3(s, 0, 0).applyQuaternion(q), Y = new THREE.Vector3(0, s, 0).applyQuaternion(q), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [o[0] + X.x * i + Y.x * j, o[1] + X.y * i + Y.y * j, o[2] + X.z * i + Y.z * j]); O.q(c[0], c[1], c[2], c[3], col, uv, n); },
  _geoBambu(low) { // batang ramping melengkung keluar, daun menggantung di paruh atas
    const O = this.tulis(1), R = U.rng(41), n = low ? 9 : 17, dn = [0.004, 0.01, 0.496, 0.99], ku = [0.6, 0.1, 0.72, 0.6];
    for (let i = 0; i < n; i++) { const a = R() * 6.28, r0 = R() * 0.9, H = 8 + R() * 5, L = 1.4 + R() * 3, p = [], ca = Math.cos(a), sa = Math.sin(a); for (let e = 0; e <= 5; e++) { const t = e / 5; p.push([ca * (r0 + L * t * t), H * t * (1 - 0.1 * t), sa * (r0 + L * t * t)]); } const v = 0.75 + R() * 0.4; for (let e = 0; e < 5; e++) O.s(p[e], p[e + 1], 0.075 - e * 0.011, 0.064 - e * 0.011, 4, [0.85 * v, 1.05 * v, 0.4 * v], ku);
      for (let e = 0; e < (low ? 4 : 7); e++) { const t = 0.4 + R() * 0.62, x = r0 + L * t * t, o = [ca * x + (R() - 0.5) * 1.3, H * t * (1 - 0.1 * t) + (R() - 0.5) * 0.6, sa * x + (R() - 0.5) * 1.3], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28)), k = 0.75 + t * 0.6; this._kartu(O, o, (0.75 + R() * 0.55) * (low ? 1.3 : 1), q, dn, [1.0 * k, 1.12 * k, 0.72 * k], O.nr([o[0], 2.5 + o[1] * 0.1, o[2]])); } }
    return O.geo();
  },
  _geoSemak(low) { const O = this.tulis(1), R = U.rng(19), n = low ? 6 : 12; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R(), r = 0.25 + R() * 0.65, o = [Math.cos(a) * r, 0.35 + R() * 0.75, Math.sin(a) * r], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28)), k = 0.55 + o[1] * 0.45; this._kartu(O, o, (0.6 + R() * 0.35) * (low ? 1.3 : 1), q, [0.004, 0.01, 0.496, 0.99], [k, k * 1.05, k * 0.8], O.nr([o[0], 0.9, o[2]])); } return O.geo(); },
  _geoBunga() { // petak bunga melingkar + semak di kaki tiang
    const O = this.tulis(1), R = U.rng(63), p = this.pes, dn = [0.004, 0.01, 0.496, 0.99], W3 = [[3.6, 0.5, 0.42], [3.8, 1.7, 0.3], [2.9, 0.9, 1.9], [1, 1.25, 0.7]], low = World.quality === 'low';
    const satu = (a, r, s, c) => { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = this.gunduk(x, z); for (let e = 0; e < 2; e++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - 0.5) * 1.1, R() * 6.28, (R() - 0.5) * 0.8)); this._kartu(O, [x, y + s * 0.6, z], s, q, dn, c.map((v) => v * (0.8 + R() * 0.35)), O.nr([Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4])); } };
    const ring = (r, n, s, f) => { for (let i = 0; i < n; i++) { const a = (i + R() * 0.5) / n * 6.2832; satu(a, r + (R() - 0.5) * 0.5, s * (0.85 + R() * 0.4), f(a)); } };
    ring(9.7, low ? 60 : 96, 0.42, () => W3[3]); ring(8.5, low ? 46 : 74, 0.4, (a) => W3[Math.floor(a / 6.2832 * 9) % 3]); ring(7.7, low ? 38 : 62, 0.4, (a) => W3[(Math.floor(a / 6.2832 * 9) + 1) % 3]); ring(5.2, low ? 20 : 34, 0.5, () => W3[3]); ring(4.5, low ? 14 : 24, 0.42, () => W3[0]);
    return O.geo();
  },
  gunduk(x, z) { const p = this.pes, r = Math.hypot(x - p.x, z - p.z) / p.R; return p.H(x, z) + 0.34 + 0.85 * U.clamp(1 - r * r, 0, 1); },

  // ---------------------------------------------------------------- pulau bundaran
  _taman(M, cast) {
    const X = this.tulis(this.dark), p = this.pes, uv = this.uv('rumput'), hj = X.rgb('#b9c98a'), at = (a, r, y) => { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; return [x, y == null ? this.gunduk(x, z) : p.H(x, z) + y, z]; }, n = 48, pt = X.rgb('#eef0ee'), br = X.rgb('#2f6fb5'), cor = [0, 2.8, 5.6, 8.4, p.R - 0.3];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, c = i % 2 ? pt : br, r = p.R; for (let e = 0; e < 4; e++) X.q(at(b, cor[e]), at(a, cor[e]), at(a, cor[e + 1]), at(b, cor[e + 1]), hj, uv, [0, 1, 0]); X.q(at(a, r, -0.4), at(b, r, -0.4), at(b, r, 0.42), at(a, r, 0.42), c); X.q(at(a, r, 0.42), at(b, r, 0.42), at(b, r - 0.32, 0.42), at(a, r - 0.32, 0.42), c, undefined, [0, 1, 0]); X.q(at(b, r - 0.32, 0.42), at(a, r - 0.32, 0.42), at(a, r - 0.32, 0.2), at(b, r - 0.32, 0.2), c); }
    // lampu sorot kecil
    const hs = X.rgb('#2b2f34'); [0.6, 2.2, 3.8, 5.4].forEach((a) => { const q = at(a, 6.6), d = [-Math.cos(a) * 0.3, 0.22, -Math.sin(a) * 0.3]; X.b([q[0], q[1] - 0.1, q[2]], [q[0], q[1] + 0.3, q[2]], 0.12, 0.12, hs, [1, 0, 0]); X.b([q[0], q[1] + 0.36, q[2]], [q[0] + d[0], q[1] + 0.36 + d[1], q[2] + d[2]], 0.42, 0.34, hs, undefined, undefined, true); });
    X.jadi(M, { cast });
  },

  // ---------------------------------------------------------------- MiG-17 Fresco "1181" di atas tiang lengkung
  // Rangka pesawat: t = meter dari hidung, x = kiri(+)/kanan(-), y = atas; titik nol t = 5
  _pesawat(M, cast) {
    const X = this.tulis(this.dark), p = this.pes, dasar = this.gunduk(p.x, p.z), arah = 0.08, tinggi = 7.6, pu = this._pu(), v0 = X.v;
    // ---- tiang lengkung, rusuk hijau, papan nama (kerangka: x kiri, z depan)
    const M1 = new THREE.Matrix4().makeRotationY(arah).setPosition(p.x, dasar, p.z), v = new THREE.Vector3(), pakai = (m) => { const nm = new THREE.Matrix3().getNormalMatrix(m); X.v = (a, n, t, c) => { v.set(a[0], a[1], a[2]).applyMatrix4(m); const q = [v.x, v.y, v.z]; v.set(n[0], n[1], n[2]).applyMatrix3(nm).normalize(); v0(q, [v.x, v.y, v.z], t, c); }; };
    pakai(M1); const ab = X.rgb('#59626a'), hj = X.rgb('#a9bfb2'), lk = (z0, z1, H, n, w0, w1, x, c, x1 = x) => { let q = null; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2, o = [x + (x1 - x) * i / n, H * Math.sin(a) - 0.4 * (1 - i / n), z0 + (z1 - z0) * (1 - Math.cos(a))]; if (q) { const w = w0 + (w1 - w0) * i / n; X.b(q, o, 0.5 * (0.6 + w * 0.4), w, c, [1, 0, 0]); } q = o; } };
    lk(-4.6, 0.5, tinggi - 0.85, 14, 1.25, 0.7, 0, ab); X.b([0, tinggi - 0.95, -0.9], [0, tinggi - 0.95, 1.5], 0.95, 0.4, ab, undefined, undefined, true); [-0.3, 0.3].forEach((x) => [-0.6, 0, 0.6, 1.2].forEach((z) => X.b([x, tinggi - 0.8, z], [x * 0.7, tinggi - 0.45, z], 0.08, 0.24, ab, [0, 0, 1])));
    [[-2.4, -4.4, 0.4, 3.5, -0.9], [2.4, -4.4, 0.4, 3.5, 0.9], [-3.6, -2.2, 2.6, 2.6, -1.9], [3.6, -2.2, 2.6, 2.6, 1.9]].forEach(([x, z0, z1, H, x1]) => lk(z0, z1, H, 10, 0.6, 0.34, x, hj, x1));
    const pn = this.uv('papan'), hi = X.rgb('#ffffff'), gl = X.rgb('#22262c'); [[1, 5.6, 0], [-1, -5.4, Math.PI]].forEach(([k, z]) => { const a = [-2.6 * k, 0.15, z], b = [2.6 * k, 0.15, z], t = 1.45, o = -0.35 * k; X.q(a, b, [b[0], t, z + o], [a[0], t, z + o], hi, pn); X.q([a[0], 0.1, z - 0.12 * k], [b[0], 0.1, z - 0.12 * k], [b[0], t, z + o - 0.12 * k], [a[0], t, z + o - 0.12 * k], gl); X.b([a[0], t, z + o - 0.05 * k], [b[0], t, z + o - 0.05 * k], 0.16, 0.07, X.rgb('#b5121f'), undefined, undefined, true); });
    X.b([0, -0.5, -4.75], [0, 0.5, -4.75], 2.2, 2.4, X.rgb('#8d8f8c'), [0, 0, 1], this.uv('beton'), true);
    // ---- pesawat: hidung mendongak
    pakai(M1.clone().multiply(new THREE.Matrix4().makeTranslation(0, tinggi + 0.28, 0.3)).multiply(new THREE.Matrix4().makeRotationX(-0.13)));
    const Z = (t) => 5 - t, BD = [[0, 0.44, 0.44, 0], [0.12, 0.5, 0.51, 0], [0.6, 0.57, 0.6, 0], [1.4, 0.63, 0.68, 0], [2.4, 0.68, 0.74, 0], [3.4, 0.71, 0.77, 0], [4.6, 0.73, 0.78, 0], [6, 0.72, 0.76, 0.01], [7.2, 0.67, 0.7, 0.03], [8.4, 0.58, 0.61, 0.06], [9.6, 0.48, 0.5, 0.09], [10.4, 0.41, 0.42, 0.1], [10.7, 0.37, 0.38, 0.1]], n = World.quality === 'low' ? 9 : 14, putih = [this.dark, this.dark, this.dark];
    [1, -1].forEach((sd) => { const Y0 = sd > 0 ? 150 : 450, uvb = (t, y) => [sd > 0 ? t / 11 : 1 - t / 11, 1 - (Y0 - U.clamp(y, -0.79, 0.79) / 1.6 * 300) / 1024]; for (let i = 0; i + 1 < BD.length; i++) for (let j = 0; j < n; j++) { const f = (b, k) => { const a = k / n * Math.PI; return [[sd * b[1] * Math.sin(a), b[3] + b[2] * Math.cos(a), Z(b[0])], [sd * Math.sin(a), Math.cos(a), 0]]; }, A = f(BD[i], j), B = f(BD[i], j + 1), C = f(BD[i + 1], j + 1), D = f(BD[i + 1], j); [[A, BD[i]], [B, BD[i]], [C, BD[i + 1]], [A, BD[i]], [C, BD[i + 1]], [D, BD[i + 1]]].forEach(([q, b]) => X.v(q[0], q[1], uvb(b[0], q[0][1]), putih)); } });
    // lubang masuk udara: bibir merah, lorong gelap, sekat tengah; corong buang di ekor
    const ln = (t0, r0, t1, r1, c, y0 = 0, y1 = 0) => { for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832, q = (w, r, t, y) => [Math.cos(w) * r, y + Math.sin(w) * r, Z(t)]; X.q(q(a, r0, t0, y0), q(b, r0, t0, y0), q(b, r1, t1, y1), q(a, r1, t1, y1), c); } }, gp = X.rgb('#060708'), mr = X.rgb('#b5121f');
    ln(0, 0.44, -0.04, 0.38, mr); ln(-0.04, 0.38, 0.9, 0.3, X.rgb('#2b2d30')); ln(0.9, 0.3, 0.9, 0, gp); X.b([0, -0.37, Z(0.12)], [0, 0.37, Z(0.12)], 0.05, 0.5, X.rgb('#a9adab'), [0, 0, 1]); X.s([0, 0.02, Z(0.6)], [0, 0.02, Z(0.02)], 0.14, 0.05, 10, mr); X.b([0, 0.5, Z(0.45)], [0, 0.55, Z(-0.12)], 0.2, 0.13, X.rgb('#9da19f'), undefined, undefined, true);
    ln(10.7, 0.37, 10.7, 0.31, X.rgb('#55585a'), 0.1, 0.1); ln(10.7, 0.31, 9.9, 0.27, X.rgb('#1d1e20'), 0.1, 0.1); ln(9.9, 0.27, 9.9, 0, gp, 0.1, 0.1);
    // kanopi kusam + bingkai
    const kc = X.rgb('#b9b18c'), kc2 = X.rgb('#7f8d90'), ka = 7, kb = 9, ek = (i, j) => { const u = i / kb, a = -Math.PI / 2 + j / ka * Math.PI, e = Math.sin(Math.PI * Math.pow(u, 0.72)), h = 0.5 * Math.pow(Math.max(0, e), 0.62), w = 0.4 * Math.pow(Math.max(0, e), 0.5); return [Math.sin(a) * w, 0.62 + Math.cos(a) * h, Z(1.95 + u * 2.7)]; };
    for (let i = 0; i < kb; i++) for (let j = 0; j < ka; j++) { const a = ek(i, j), b = ek(i, j + 1), c = ek(i + 1, j + 1), d = ek(i + 1, j), nn = (q) => X.nr([q[0] * 2, q[1] - 0.45, 0]), k = i < 3 ? kc2 : kc; [[a], [b], [c], [a], [c], [d]].forEach(([q]) => X.v(q, nn(q), pu, k)); }
    [3, 7].forEach((i) => { for (let j = 0; j < ka; j++) X.b(ek(i, j), ek(i, j + 1), 0.07, 0.05, X.rgb('#8f9391'), [0, 0, 1]); }); X.b([0, 0.7, Z(4.9)], [0, 1.5, Z(5.35)], 0.04, 0.12, X.rgb('#6d7174'), [0, 0, 1], undefined, true);
    // bidang sayap: potongan [pangkal → ujung], tiap potongan = tepi depan, tebal, tepi belakang
    const sy = X.rgb('#a4a8a6'), sb = X.rgb('#8b8f8e'), bidang = (S, c1, c2) => { for (let i = 0; i + 1 < S.length; i++) { const a = S[i], b = S[i + 1]; [[0, 1, c1], [1, 2, c1], [2, 3, c2], [3, 0, c2]].forEach(([u, w, c]) => X.q(a[u], b[u], b[w], a[w], c)); } const e = S[S.length - 1]; X.q(e[0], e[1], e[2], e[3], c1); };
    [1, -1].forEach((k) => {
      const po = (u, c, h) => { const x = 0.6 + u * 4.25, y = 0.02 - u * 0.2, le = 3.1 + u * 4.1 + (u > 0.45 ? (u - 0.45) * -0.25 : 0), te = 6.35 + u * 2.15 + (u < 0.25 ? (0.25 - u) * 1.1 : 0), tb = 0.3 - u * 0.2; return [k * x, y + h * tb * 0.5 * Math.min(1, Math.sin(Math.PI * Math.pow(c, 0.6)) + 0.04), Z(le + (te - le) * c)]; };
      const S = [0, 0.25, 0.5, 0.75, 1].map((u) => [po(u, 0, 0), po(u, 0.36, 1), po(u, 1, 0), po(u, 0.36, -1)]); bidang(S, sy, sb);
      [0.3, 0.52, 0.78].forEach((u) => { const a = po(u, 0.02, 1), b = po(u, 0.85, 1); X.b([a[0], a[1] + 0.09, a[2]], [b[0], b[1] + 0.09, b[2]], 0.03, 0.2, X.rgb('#8f9391'), undefined, undefined, true); }); // sirip pembatas aliran
      const pb = po(0.96, 0, 0); X.s(pb, [pb[0], pb[1], pb[2] + 1.5], 0.035, 0.02, 6, X.rgb('#6d7174'));
      const lap = (u0, u1, c0, c1, h, uv, blk) => { const o = h * 0.03, q = (u, c) => { const w = po(u, c, h); return [w[0], w[1] + o, w[2]]; }, A = blk ? [q(u1, c1), q(u0, c1), q(u0, c0), q(u1, c0)] : [q(u0, c1), q(u1, c1), q(u1, c0), q(u0, c0)]; X.q(A[0], A[1], A[2], A[3], putih, uv, [0, h, 0]); };
      lap(0.56, 0.74, 0.36, 0.8, 1, this.uv('segilima'), k > 0); lap(0.32, 0.72, 0.37, 0.62, -1, this.uv('tniau'), k < 0);
      // sayap ekor mendatar di sirip
      const eo = (u, c, h) => { const le = 9.75 + u * 1.15, te = 10.95 + u * 0.5; return [k * (0.05 + u * 1.55), 2.0 + h * 0.05 * (1 - u * 0.5) * (c > 0 && c < 1 ? 1 : 0), Z(le + (te - le) * c)]; }; bidang([0, 1].map((u) => [eo(u, 0, 0), eo(u, 0.4, 1), eo(u, 1, 0), eo(u, 0.4, -1)]), sy, sb);
    });
    const so = (u, c, h) => { const le = 7.5 + u * 2.7, te = 10.55 + u * 0.75; return [h * 0.08 * (1 - u * 0.6), 0.5 + u * 2.35, Z(le + (te - le) * c)]; }; bidang([0, 0.5, 1].map((u) => [so(u, 0, 0), so(u, 0.4, 1), so(u, 1, 0), so(u, 0.4, -1)]), sy, sy);
    { const bd = this.uv('bendera'), q = (u, c, h) => { const w = so(u, c, h); return [w[0] + h * 0.03, w[1], w[2]]; }; [1, -1].forEach((h) => X.q(q(0.3, h > 0 ? 0.35 : 0.85, h), q(0.3, h > 0 ? 0.85 : 0.35, h), q(0.52, h > 0 ? 0.85 : 0.35, h), q(0.52, h > 0 ? 0.35 : 0.85, h), putih, bd, [h, 0, 0])); X.q(so(0.97, 0, 0), so(0.97, 1, 0), so(1.02, 1, 0), so(1.02, 0, 0), mr); }
    X.b([0, -0.66, Z(8.6)], [0, -0.44, Z(9.9)], 0.06, 0.34, sb, undefined, undefined, true); // sirip bawah
    X.jadi(M, { cast });
  },
});
