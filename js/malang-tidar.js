/* ------------------------------------------------------------------
   PEREMPATAN TIDAR (Jl. Galunggung × Jl. Raya Tidar × Jl. Bondowoso) dan CALOSA GAJAYANA.
   Garis jalan & denah bangunan dari OpenStreetMap; lebar aspal, lampu lalu lintas, dan muka bangunan
   adalah perkiraan dari pengamatan foto jalan.
   Lengan jalan: s = meter di sepanjang lengan, o = meter ke samping (positif = kanan arah s).
   ------------------------------------------------------------------ */
Nyata.Tidar = {
  on: false, calosa: null, t: 0, fase: -1,
  // denah: sudut pertama & kedua = muka utama (kiri → kanan dilihat dari jalan), lalu memutar
  GD: {
    wallace: { p: [[-54, 1657.5], [-52.9, 1649], [-55.6, 1645.9], [-68.7, 1644.6], [-70.1, 1655.9]], h: 11 },
    ruko: { p: [[-56.2, 1675.2], [-54, 1657.7], [-70.1, 1656.1], [-76.2, 1673.4]], h: 7.6 },
    bca: { p: [[-57.1, 1686.1], [-56.2, 1675.4], [-76.2, 1673.6], [-78.2, 1685.3]], h: 8 },
    gogo: { p: [[-53.5, 1698.9], [-53.2, 1686.9], [-70, 1686.4], [-70.5, 1698.3]], h: 4.2 },
    biru: { p: [[-51.6, 1628.4], [-50.4, 1613.7], [-65.3, 1612.6], [-74.7, 1626.2]], h: 7.2 },
    warna: { p: [[-93, 1623.9], [-81, 1627], [-79.2, 1620.2], [-91.2, 1617.1]], h: 6.8 },
    timur: { p: [[-24.3, 1627.6], [-24.8, 1640.7], [-8.7, 1641], [-8.2, 1628]], h: 7.4 },
    honda: { p: [[-24, 1616.2], [-24.2, 1627.4], [-5.8, 1627.6], [-5.5, 1616.4]], h: 4.6 },
    putih: { p: [[-21.6, 1661.7], [-22.7, 1674.7], [-0.5, 1677.2], [1.1, 1663.6]], h: 7.4 },
    hitam: { p: [[-22.9, 1676.2], [-24, 1688.3], [-3, 1690.5], [-1.9, 1678.6]], h: 8.4 },
  },

  prep(W) {
    this.W = W; this._calosa(W);
    const D = W.D, P = D.pts, g = D.roads[16], dk = (c, k, x, z) => Math.hypot(c.p[k] - x, c.p[k + 2] - z) < 1.5;
    const ct = D.croads.find((c) => dk(c, 0, -42.9, 1645.7) && dk(c, 3, -48.9, 1642.2)), cb = D.croads.find((c) => dk(c, 0, -42.9, 1645.7) && dk(c, 3, -36.7, 1649.6));
    const i0 = g && g.chain.findIndex((i) => Math.hypot(P[i][0] + 45.2, P[i][2] - 1698.5) < 1.5), i1 = g && g.chain.findIndex((i) => Math.hypot(P[i][0] + 41.6, P[i][2] - 1599) < 1.5);
    if (!ct || !cb || !(i0 >= 0 && i1 > i0 + 10)) return; // data peta berubah: pakai versi umum
    this.on = true; this.seg = { road: { name: 'Simpang Jl. Raya Tidar' } }; this.g = g; this.ruasG = new Set(g.chain.slice(i0, i1 + 1));
    const ln = (q) => { const L = { q, c: [0] }; for (let k = 1; k < q.length; k++) L.c.push(L.c[k - 1] + Math.hypot(q[k][0] - q[k - 1][0], q[k][2] - q[k - 1][2])); L.len = L.c[q.length - 1]; return L; }, cr = (c, n) => { const q = []; for (let k = 0; k < n * 3; k += 3) q.push([c.p[k], c.p[k + 1], c.p[k + 2]]); return q; };
    const sm = (t) => { t = U.clamp(t, 0, 1); return t * t * (3 - 2 * t); }, G = this.G = ln(g.chain.slice(i0, i1 + 1).map((i) => P[i])), T = this.B = ln(cr(ct, 6)), B = this.T = ln(cr(cb, 6)); this.A = [G, T, B];
    // ---- lebar aspal tiap 0,5 m, kiri & kanan, dengan sudut membulat di mulut lengan
    const isi = (L, fn) => { const n = Math.ceil(L.len * 2) + 1; L.w = [1, -1].map((sd) => { const a = new Float32Array(n + 1); for (let i = 0; i <= n; i++) a[i] = fn(Math.min(L.len, i / 2), sd); return a; }); };
    isi(G, (s, sd) => 4.5 + (sd > 0 ? 2.3 : 1.7) * Math.min(sm(s / 14), sm((G.len - s) / 14)));
    const lengan = (L, w, r, w0) => isi(L, (s, sd) => { const k = sd > 0 ? 0 : 1, h = w0 + (w[k] - w0) * sm((L.len - s) / 14), R = r[k]; let o = h; for (let i = 0; i < 14; i++) { const p = this.pt(L, s, o * sd), n = this.near(G, p[0], p[1]), q = U.clamp(Math.abs(n.o) - this.lebar(G, n.s, n.o), 0, R), f = R - Math.sqrt(Math.max(0, R * R - (R - q) * (R - q))); o = (o + h + f) / 2; } return o; });
    lengan(T, [5.8, 4.3], [6, 4], 4); lengan(B, [5.2, 5.6], [6, 7], 4);
    [ct, cb].forEach((c) => { for (let k = 0; k < 15; k += 3) c.p[k + 1] = this.H(c.p[k], c.p[k + 2]) + 0.04; }); // sama tinggi dengan aspal baru di ujung lengan
    this.PATOK = this.PATOK.map(([x, z]) => { const l = Math.hypot(x + 43, z - 1645); for (let i = 0; i < 20 && this.dalam(x, z, 0.55); i++) { x += (x + 43) / l * 0.2; z += (z - 1645) / l * 0.2; } return [x, z]; });
    // ---- medan: halaman toko setinggi jalan
    const M = D.terrain; M.h = M.h.slice(); for (let j = 0; j < M.nz; j++) for (let i = 0; i < M.nx; i++) { const x = M.x0 + i * M.step, z = M.z0 + j * M.step; if (x < -100 || x > 15 || z < 1590 || z > 1712) continue; const n = this.near(G, x, z), d = Math.abs(n.o), f = (1 - sm((d - 20) / 24)) * sm((z - 1590) / 16) * sm((1712 - z) / 14); if (f <= 0) continue; const k = j * M.nx + i; let y = n.y; [T, B].forEach((L) => { const q = this.near(L, x, z); if (q.s < L.len - 0.1) y += (this.H(x, z) - y) * (1 - sm((Math.abs(q.o) - 6) / 14)); }); M.h[k] += (y - 0.14 - M.h[k]) * f; }
    W.T = M;
    // ---- bangunan, papan nama & pohon yang dibuat ulang
    const di = (x, z) => Object.values(this.GD).some((b) => this._dalamPoli(b.p, x, z));
    D.buildings = D.buildings.filter((b) => !di(b[0], b[2])); D.buildings.forEach((b) => { if (b[0] > -100 && b[0] < 15 && b[2] > 1590 && b[2] < 1712) b[1] = W.terrainH(b[0], b[2]); });
    D.real = Object.assign({}, D.real, { signs: D.real.signs.filter((s) => !(s[0] > -95 && s[0] < 2 && s[2] > 1612 && s[2] < 1696)) });
    D.trees = D.trees.filter((t) => !(t[0] > -94 && t[0] < 2 && t[2] > 1600 && t[2] < 1700 && (this.dalam(t[0], t[2], 14) || di(t[0], t[2]))));
    [[-30.4, 1695.5, 1.35], [-28.6, 1606, 1.0], [-29.8, 1673.4, 0.7]].forEach(([x, z, s]) => D.trees.push([x, this.near(G, x, z).y, z, 0, s]));
    const Dg = Nyata.Dieng, op = Dg.onPlate, cu = Dg.cut; Dg.onPlate = (x, z) => op.call(Dg, x, z) || this.dalam(x, z, 0); Dg.cut = (x, z) => cu.call(Dg, x, z) || this.dalam(x, z, 3);
    // ---- garis henti: [titik, arah laju, kelompok lampu]
    const sG = (z) => this.near(G, -43, z).s, sL = (L, x) => this.near(L, x, L === T ? 1638.5 : 1653).s; this.S = { s: sG(1666), u: sG(1624.4), b: sL(T, -60.5), t: sL(B, -25.5) };
    const hn = (L, s, d, k) => { const p = this.pt(L, s, 0), q = this.pt(L, s + 0.5, 0), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { x: p[0], z: p[1], dx: (q[0] - p[0]) / l * d, dz: (q[1] - p[1]) / l * d, k }; };
    this.henti = [hn(G, this.S.s, 1, 0), hn(G, this.S.u, -1, 0), hn(T, this.S.b, -1, 1), hn(B, this.S.t, -1, 1)];
  },
  _dalamPoli(p, x, z) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; },
  near(L, x, z) {
    let b = null; const q = L.q; for (let k = 0; k + 1 < q.length; k++) { const a = q[k], e = q[k + 1], dx = e[0] - a[0], dz = e[2] - a[2], l2 = dx * dx + dz * dz, t = U.clamp(((x - a[0]) * dx + (z - a[2]) * dz) / l2, 0, 1), px = x - a[0] - dx * t, pz = z - a[2] - dz * t, d = px * px + pz * pz; if (!b || d < b.d) b = { d, k, t, sd: pz * dx - px * dz >= 0 ? 1 : -1 }; }
    const a = q[b.k], e = q[b.k + 1]; return { s: L.c[b.k] + (L.c[b.k + 1] - L.c[b.k]) * b.t, o: Math.sqrt(b.d) * b.sd, y: a[1] + (e[1] - a[1]) * b.t };
  },
  pt(L, s, o) { // titik di lengan; arah samping dihaluskan antar-ruas
    const q = L.q, n = q.length; let k = 0; while (k < n - 2 && L.c[k + 1] < s) k++; const a = q[k], e = q[k + 1], t = (s - L.c[k]) / (L.c[k + 1] - L.c[k]), ar = (i) => { const u = q[Math.max(0, i - 1)], v = q[Math.min(n - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[2] - u[2]); return [(v[0] - u[0]) / l, (v[2] - u[2]) / l]; }, A = ar(k), E = ar(k + 1), c = U.clamp(t, 0, 1);
    let tx = A[0] + (E[0] - A[0]) * c, tz = A[1] + (E[1] - A[1]) * c; const l = Math.hypot(tx, tz); tx /= l; tz /= l; return [a[0] + (e[0] - a[0]) * t - tz * o, a[2] + (e[2] - a[2]) * t + tx * o, tx, tz];
  },
  lebar(L, s, o) { const w = L.w[o >= 0 ? 0 : 1], f = U.clamp(s, 0, L.len) * 2, i = Math.floor(f); return w[i] + (w[Math.min(i + 1, w.length - 1)] - w[i]) * (f - i); },
  di(L, x, z, m) { const n = this.near(L, x, z); return n.s > 0.01 && n.s < L.len - 0.01 && Math.abs(n.o) < this.lebar(L, n.s, n.o) + m; },
  dalam(x, z, m) { return this.on && x > -88 - m && x < -2 + m && z > 1598 - m && z < 1699.5 + m && this.A.some((L) => this.di(L, x, z, m)); },
  // tinggi aspal: memanjang mengikuti Jl. Galunggung, lalu melandai ke lengan timur/barat
  H(x, z) { const n = this.near(this.G, x, z), d = Math.abs(n.o); if (d < 7) return n.y; const q = this.near(n.o < 0 ? this.B : this.T, x, z), t = Math.min(1, (d - 7) / 12); return n.y + (q.y - n.y) * t * t * (3 - 2 * t); },
  muka(x, z) { return this.dalam(x, z, 0) ? { y: this.H(x, z) + 0.06, seg: this.seg } : null; },

  // halaman buatan sendiri: tanpa semak & pohon acak
  petak(x, z) { if (this.on && x > -92 && x < 2 && z > 1599 && z < 1699) return Math.abs(this.near(this.G, x, z).o) < 26 || this.dalam(x, z, 4) || (this._gd || (this._gd = Object.values(this.GD))).some((b) => this._dalamPoli(b.p, x, z)); const C = this.calosa; if (!C || x < -492 || x > -440 || z < -812 || z > -755) return false; const dx = x + 478, dz = z + 787.4, u = -dx * C.f.nz + dz * C.f.nx, o = dx * C.f.nx + dz * C.f.nz; return (Math.abs(u) < 10.5 && o > 4 && o < 23) || (u > -14 && u < 27 && o > 2 && o < 12.5); }, // juga trotoar di depannya: gedung terlihat dari arah selatan

  // ---------------------------------------------------------------- Calosa Gajayana: sisi timur jalan = kanan bila menuju utara
  _calosa(W) {
    const D = W.D, l = D.landmarks.find((q) => /Calosa.*Gajayana/.test(q.name)), r = D.roads.find((q) => q.name === 'Jl. Gajayana' && q.chain.some((i) => Math.hypot(D.pts[i][0] + 478, D.pts[i][2] + 786) < 8)); if (!l || !r) return;
    const nx = 0.9823, nz = 0.1873, q = r.chain.map((i) => D.pts[i]).filter((p) => Math.hypot(p[0] + 478, p[2] + 786) < 45), f = Nyata.Ijen.frame(-478, -787.4, nx, nz, 61.8);
    this.calosa = { f, q, u: 8.8, o0: 12.4, o1: 21, h: 9.2 }; const p = f.P(0, 16.7);
    Object.assign(l, { x: p[0], z: p[1], y: 61.8, rot: Math.atan2(-nx, -nz), w: 17.6, d: 8.6, h: 11, approx: false, custom: 'calosa', noBox: true });
    const dk = (x, z, m) => { const dx = x + 478, dz = z + 787.4, o = dx * nx + dz * nz, u = -dx * nz + dz * nx; return Math.abs(u) < 9 + m && o > 4.5 && o < 30 + m; };
    D.buildings = D.buildings.filter((b) => !dk(b[0], b[2], 0)); D.trees = D.trees.filter((t) => !dk(t[0], t[2], 2) && !this.petak(t[0], t[2]));
    D.real = Object.assign({}, D.real, { polys: D.real.polys.filter((a) => { let x = 0, z = 0, m = 0; for (let i = 3; i + 1 < a.length; i += 2) { x += a[i] / 10; z += a[i + 1] / 10; m++; } return !dk(x / m, z / m, 0); }), signs: D.real.signs.filter((s) => !dk(s[0], s[2], 0)) });
  },
  // tepi dalam trotoar Jl. Gajayana di depan Calosa
  _tepiC(u) { const C = this.calosa; for (let o = 4; o < 12; o += 0.1) { const p = C.f.P(u, o); let d = 99; for (let k = 0; k + 1 < C.q.length; k++) { const a = C.q[k], b = C.q[k + 1], dx = b[0] - a[0], dz = b[2] - a[2], t = U.clamp(((p[0] - a[0]) * dx + (p[1] - a[2]) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, Math.hypot(a[0] + dx * t - p[0], a[2] + dz * t - p[1])); } if (d > 6.75) return o; } return 7; },

  boxes() {
    const O = [], W = this.W, T = W.T, turun = (x, z, y) => { const e = W.terrainH(x, z) - y; if (e <= 0) return; const i = Math.floor((x - T.x0) / T.step), j = Math.floor((z - T.z0) / T.step); [0, 1].forEach((u) => [0, 1].forEach((v) => { T.h[(j + v) * T.nx + i + u] -= e; })); };
    const kotak = (f, u0, u1, o0, o1) => { const c = f.P((u0 + u1) / 2, (o0 + o1) / 2); O.push({ x: c[0], z: c[1], hw: (o1 - o0) / 2, hd: (u1 - u0) / 2, c: Math.cos(f.r), s: Math.sin(f.r) }); };
    if (this.calosa) {
      const C = this.calosa, f = C.f; for (let it = 0; it < 3; it++) for (let u = -9; u <= 9; u += 3) for (let o = 7; o < 13; o += 2) { const p = f.P(u, o); turun(p[0], p[1], f.y - 0.06); }
      kotak(f, -C.u, C.u, C.o0, C.o1); kotak(f, -2.5, 2.5, C.o0 - 4.4, C.o0);
    }
    if (!this.on) return O;
    for (let it = 0; it < 3; it++) { this.A.forEach((L) => { for (let s = 0; s <= L.len; s += 2.5) for (const sd of [1, -1]) { const w = this.lebar(L, s, sd); for (let k = 0; k <= 4; k++) { const p = this.pt(L, s, sd * (w + 2) * k / 4); turun(p[0], p[1], this.H(p[0], p[1]) - 0.05); } } }); this._halaman().forEach((h) => h.forEach((q) => { for (let k = 0; k <= 4; k++) turun(q.a[0] + (q.e[0] - q.a[0]) * k / 4, q.a[1] + (q.e[1] - q.a[1]) * k / 4, q.y + 0.03); })); }
    // ruas lama ikut melebar (sedikit lebih sempit dari aspal baru, supaya tiang di trotoar tetap bisa ditabrak)
    const P = W.D.pts; W.segs.forEach((s) => { const x = (s.ax + s.bx) / 2, z = (s.az + s.bz) / 2; if (x < -88 || x > -2 || z < 1598 || z > 1700) return; const L = s.road === this.g ? this.G : s.road ? null : [this.B, this.T].find((q) => { const n = this.near(q, x, z); return Math.abs(n.o) < 0.5 && n.s < q.len - 0.5; }); if (!L) return; const n = this.near(L, x, z).s; s.hw = Math.max(s.hw, Math.min(this.lebar(L, n, 1), this.lebar(L, n, -1), 6.5) - 0.3); });
    Object.values(this.GD).forEach((b) => { const n = b.p.length; b.p.forEach((a, i) => { const e = b.p[(i + 1) % n], r = Math.atan2(-(e[1] - a[1]), e[0] - a[0]); O.push({ x: (a[0] + e[0]) / 2, z: (a[1] + e[1]) / 2, hw: Math.hypot(e[0] - a[0], e[1] - a[1]) / 2, hd: 0.25, c: Math.cos(r), s: Math.sin(r) }); }); });
    this.PATOK.forEach(([x, z]) => O.push({ x, z, hw: 0.12, hd: 0.12, c: 1, s: 0 }));
    return O;
  },
  PATOK: [[-50.6, 1645.6], [-50.2, 1647.4], [-50, 1649.4], [-50, 1651.4], [-50.6, 1631], [-50.4, 1629.2], [-34.9, 1639.4], [-34.6, 1637.4], [-34.5, 1635.4], [-34.6, 1660.4], [-34.8, 1662.4]],
  // halaman & trotoar: dari tepi aspal ke muka bangunan (atau 2,3 m), dipotong di mulut lengan lain
  _halaman() {
    if (this._hal) return this._hal; const R = [], GD = Object.values(this.GD);
    this.A.forEach((L, n) => [1, -1].forEach((sd) => { let run = null; const tutup = (s) => { const p = this.pt(L, s, sd * (this.lebar(L, s, sd) + 0.06)); return (n ? [this.G] : [this.B, this.T]).some((q) => this.di(q, p[0], p[1], 0.02)); }, SS = []; for (let s = 0; s < L.len + 0.01; s += 1) { if (s && tutup(s) !== tutup(s - 1)) { const buka = tutup(s - 1); let lo = s - 1, hi = s; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (tutup(m) === buka) lo = m; else hi = m; } SS.push(buka ? hi : lo); } SS.push(s); } // ujungnya tepat di mulut lengan
      for (const s of SS) { const w = this.lebar(L, s, sd), a = this.pt(L, s, sd * w); if (tutup(s)) { run = null; continue; }
      const dx = -a[3] * sd, dz = a[2] * sd; let m = 2.3; if (true) { let b = 99; GD.forEach((g) => g.p.forEach((p, i) => { const q = g.p[(i + 1) % g.p.length], ex = q[0] - p[0], ez = q[1] - p[1], det = dx * ez - dz * ex; if (Math.abs(det) < 1e-6) return; const ax = p[0] - a[0], az = p[1] - a[1], r = (ax * ez - az * ex) / det, t = (ax * dz - az * dx) / det; if (r > 0 && t >= 0 && t <= 1) b = Math.min(b, r); })); if (b < 15) m = b + 0.1; }
      if (!run) R.push((run = [])); run.push({ a: [a[0], a[1]], e: [a[0] + dx * m, a[1] + dz * m], dx, dz, m, y: this.H(a[0], a[1]), s, n, sd }); } })); return (this._hal = R.filter((r) => r.length > 1));
  },

  // ---------------------------------------------------------------- lampu lalu lintas: hijau bergantian, kendaraan kota ikut berhenti
  tik(dt) {
    if (!this.on || !this.lm) return; this.t = (this.t + dt) % 30; const t = this.t, a = t < 12 ? 2 : t < 14 ? 1 : 0, b = t >= 15 && t < 27 ? 2 : t >= 27 && t < 29 ? 1 : 0, k = a * 3 + b; if (k === this.fase) return; this.fase = k; this.st = [a, b];
    [a, b].forEach((v, g) => this.lm[g].forEach((m, i) => m.color.copy(i === v ? this.NYALA[i] : this.MATI[i])));
  },
  // laju kendaraan kota c di depan garis henti
  rem(c, target) {
    if (!this.on || !this.st || c.x < -90 || c.x > 10 || c.z < 1590 || c.z > 1705) return target;
    const fx = Math.sin(c.h), fz = Math.cos(c.h); for (const h of this.henti) { if (this.st[h.k] === 2 || fx * h.dx + fz * h.dz < 0.7) continue; const rx = h.x - c.x, rz = h.z - c.z, d = rx * h.dx + rz * h.dz - c.len / 2; if (Math.abs(rx * h.dz - rz * h.dx) > 7 || d < (this.st[h.k] ? 5 : -0.8) || d > 24) continue; target = Math.min(target, Math.max(0, (d - 0.7) * 1.5)); }
    return target;
  },

  build(W, scene, dark, shadows, night, tint) {
    if (!this.on && !this.calosa) return;
    const asli = !(window.GAME_CONFIG && GAME_CONFIG.REAL_SIGNS === false), nm = (a, b) => (asli ? a : b), kit = Nyata.Langsep._kit(W, dark, shadows, night, tint, 'tidar'), { N, low, Q, R, job, tools, std, cv, mats } = kit;
    const NM = [[nm('RANK SPORTS', 'TOKO OLAHRAGA'), '#131417', '#ffffff'], [nm('Coto Makassar Daeng Rudi', 'Coto Makassar'), '#1c6b3c', '#ffe14a'], [nm('HONDA  •  AHASS', 'BENGKEL MOTOR'), '#d31a22', '#ffffff'], [nm('RedDoorz', 'PENGINAPAN'), '#d6202c', '#ffffff'], ['BARBERSHOP', '#121214', '#f4f1e8'], [nm('GOGO FRIED CHICKEN', 'AYAM GORENG'), '#c9151b', '#ffe14a'], [nm('umemo', 'KAFE'), '#c3202b', '#ffffff'], [nm('KAYUNGYUN', 'KAFE PUTIH'), '#f3f1ec', '#2c2c2e'], ['SEWA GEDUNG INI', '#f4f2ec', '#c22a22'], ['SPACE IKLAN', '#e8482c', '#ffffff'], ['PAKAIAN PRIA & WANITA', '#26282c', '#e8c069'], ['TOKO KELONTONG', '#e9edf0', '#1f4f7a']];
    const A = Nyata.Kawi._alat(kit, W, night, NM), { papan, kl, semak } = A;
    // ===== lembar gambar papan nama
    const K = { wal: [0, 0, 640, 200], orn: [640, 0, 384, 200], h1: [0, 200, 160, 240], h2: [160, 200, 160, 240], bca: [320, 200, 480, 150], atm: [800, 200, 224, 150], pu: [320, 350, 352, 90], ps: [672, 350, 352, 90], cal: [0, 440, 640, 176], sc: [640, 440, 384, 64], mrk: [0, 616, 768, 192], b1: [768, 504, 84, 304], b2: [852, 504, 84, 304], b3: [936, 504, 88, 304], b4: [0, 808, 300, 216], b5: [300, 808, 300, 216], zig: [600, 808, 424, 216] };
    const gb = cv(1024, 1024, (g) => {
      const kt = (k, c) => { const q = K[k]; g.fillStyle = c; g.fillRect(...q); return q; }, tl = (s, x, y, f, c, w, al = 'center') => { g.textAlign = al; g.textBaseline = 'middle'; g.font = f; g.fillStyle = c; g.fillText(s, x, y, w); };
      kt('wal', '#e83c86'); if (asli) { tl('WALLACE', 320, 78, '900 118px "Arial Black", Arial', '#ffffff', 600); tl('Burger & Chicken', 320, 162, 'italic 900 48px Arial', '#ffe25a', 560); } else tl('BURGER & AYAM', 320, 100, '900 84px "Arial Black", Arial', '#ffffff', 600);
      kt('orn', '#f2762a'); tl('Burger', 832, 62, 'italic 900 78px Arial', '#ffffff', 350); tl('& Chicken', 832, 140, 'italic 900 66px Arial', '#fff0b0', 350);
      ['h1', 'h2'].forEach((k, i) => { const [x, y, w, h] = kt(k, i ? '#ffcf24' : '#d9202a'); tl('HARI', x + w / 2, y + 40, '900 44px "Arial Black", Arial', i ? '#c2181f' : '#ffe14a', 140); tl(nm('WALLACE', 'PROMO'), x + w / 2, y + 84, '900 34px "Arial Black", Arial', i ? '#c2181f' : '#ffffff', 146); g.fillStyle = '#c98335'; g.beginPath(); g.ellipse(x + 80, y + 150, 52, 30, 0, Math.PI, 0); g.fill(); g.fillStyle = '#4f8a33'; g.fillRect(x + 26, y + 152, 108, 9); g.fillStyle = '#5a2c16'; g.fillRect(x + 30, y + 161, 100, 15); g.fillStyle = '#c98335'; g.fillRect(x + 30, y + 176, 100, 16); tl('Rp10RB', x + w / 2, y + 216, '900 30px Arial', i ? '#1b1b1d' : '#ffffff', 140); });
      kt('bca', '#dfe2e4'); g.fillStyle = '#0b4ea2'; g.beginPath(); g.ellipse(398, 275, 62, 56, 0, 0, 7); g.fill(); g.strokeStyle = '#dfe2e4'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.beginPath(); g.arc(398 + Math.cos(a) * 25, 275 + Math.sin(a) * 23, 17, 0, 7); g.stroke(); } tl(nm('BCA', 'BANK'), 630, 280, 'italic 900 128px Arial', '#0b4ea2', 320);
      kt('atm', '#0b4ea2'); tl('ATM', 912, 250, '900 72px Arial', '#ffffff', 200); tl(nm('BCA', '24 JAM'), 912, 312, 'bold 40px Arial', '#bfe0ff', 200);
      [['pu', '← Jl. Raya Tidar', 'Jl. Bondowoso →'], ['ps', '← Jl. Bondowoso', 'Jl. Raya Tidar →']].forEach(([k, a, b]) => { const [x, y, w, h] = kt(k, '#0c6b3d'); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(x + 5, y + 5, w - 10, h - 10); tl(a, x + 16, y + 28, 'bold 30px Arial', '#ffffff', w - 30, 'left'); tl(b, x + w - 16, y + 63, 'bold 30px Arial', '#ffffff', w - 30, 'right'); });
      kt('cal', '#85898e'); if (asli) { tl('G', 78, 528, '900 150px "Arial Black", Arial', '#ffffff', 130); tl('calosa', 395, 508, '900 138px Arial', '#ffffff', 470); tl('Laptop & Gadget Store', 395, 588, 'bold 38px Arial', '#ffffff', 460); } else { tl('LAPTOP', 320, 510, '900 110px Arial', '#ffffff', 600); tl('& Gadget Store', 320, 586, 'bold 42px Arial', '#ffffff', 600); }
      kt('sc', '#45484d'); tl('SERVICE CENTER', 832, 474, '900 42px Arial', '#ffffff', 370);
      kt('mrk', '#85898e'); [['Lenovo', '#e1251b', '#ffffff'], ['hp', '#0096d6', '#ffffff'], ['msi', '#111114', '#ffffff'], ['AXIOO', '#ffffff', '#d21f2b'], ['logitech', '#ffffff', '#1b1b1d'], ['ROBOT', '#1d1d20', '#ffd023'], ['ASUS', '#ffffff', '#00539b'], ['acer', '#ffffff', '#6aa51e'], ['Apple', '#f2f2f3', '#55565a'], ['ADVAN', '#0c4da2', '#ffffff'], ['REXUS', '#16161a', '#ff5a26'], ['SONY', '#ffffff', '#111114']].forEach(([s, b, c], i) => { const x = (i % 6) * 128 + 6, y = 616 + Math.floor(i / 6) * 96 + 6; g.fillStyle = b; g.fillRect(x, y, 116, 84); tl(asli ? s : ['LAPTOP', 'PRINTER', 'GAMING', 'AUDIO', 'MOUSE', 'KABEL'][i % 6], x + 58, y + 44, '900 32px Arial', c, 104); });
      [['b1', '#cf1b26', '#ffffff', 'PROMO'], ['b2', '#f2f5fa', '#1560b8', 'CICILAN'], ['b3', '#ffce1f', '#1b1b1d', 'SERVIS']].forEach(([k, b, c, s]) => { const [x, y, w, h] = kt(k, b); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-Math.PI / 2); tl(s, 0, 0, '900 54px "Arial Black", Arial', c, h - 30); g.restore(); });
      [['b4', '#12305f', 'LAPTOP BARU', 'GARANSI RESMI'], ['b5', '#c41c26', 'PROMO', 'AKHIR TAHUN']].forEach(([k, b, s, t]) => { const [x, y, w] = kt(k, b); tl(s, x + w / 2, y + 70, '900 42px "Arial Black", Arial', '#ffffff', 280); tl(t, x + w / 2, y + 126, '900 34px Arial', '#ffd84a', 280); g.fillStyle = '#dfe6f0'; g.fillRect(x + 100, y + 156, 100, 40); });
      kt('zig', '#5d4334'); for (let r = 0; r < 6; r++) { g.beginPath(); for (let i = 0; i <= 16; i++) g[i ? 'lineTo' : 'moveTo'](600 + i * 26.5, 826 + r * 36 + (i % 2 ? 24 : 0)); g.lineWidth = 9; g.strokeStyle = r % 2 ? '#17130f' : '#c9688b'; g.stroke(); }
    });
    mats.td = std({ map: gb, emissive: 0xffffff, emissiveMap: gb, emissiveIntensity: night ? 0.75 : 0, roughness: 0.6 });
    const gbr = (t, k, u0, u1, h0, h1, o) => { const [x, y, w, h] = K[k]; t.face('td', u0, u1, h0, h1, o, '#ffffff', [[x / 1024, 1 - (y + h) / 1024], [(x + w) / 1024, 1 - (y + h) / 1024], [(x + w) / 1024, 1 - y / 1024], [x / 1024, 1 - y / 1024]]); };
    const uvW = (p) => [p[0], p[2]], PK = [], CARS = [], MT = [];
    const mobil = (x, z, nx, nz, y, tegak, ty, c) => { CARS.push([1, PK.length * 100, 0, tegak, ty, c]); PK.push([x, z, nx, nz, y]); }, motor = (x, z, nx, nz, y, n) => { MT.push([1, PK.length * 100 + 30, 0, n]); PK.push([x, z, nx, nz, y]); };
    if (this.calosa) this._bangunCalosa({ kit, A, gbr, K, mobil, motor, night });
    if (this.on) this._bangunSimpang({ kit, A, gbr, K, mobil, motor, night, asli, W });
    Nyata.Kawi._selesai(kit, A, W, dark, night);
    const ys = new Map(), fr = (_, s) => { const i = Math.floor(s / 100), q = PK[i], d = s - i * 100, u = d > 20 ? d - 30 : 0, f = Nyata.Ijen.frame(q[0], q[1], q[2], q[3], q[4]), p = f.P(u, 0); ys.set(p[0].toFixed(2) + ',' + p[1].toFixed(2), q[4]); return Nyata.Ijen.frame(p[0], p[1], q[2], q[3], q[4]); };
    Nyata.Kawi._parkir.call({ CARS, MT, petak: [], fr }, kit, { terrainH: (x, z) => { const y = ys.get(x.toFixed(2) + ',' + z.toFixed(2)); return (y == null ? W.terrainH(x, z) : y) - 0.07; }, _tiled: (...a) => W._tiled(...a) }, scene, shadows);
  },

  // ================================================================ gedung Calosa
  _bangunCalosa({ kit, A, gbr, mobil, motor, night }) {
    const { Q, job, tools, low } = kit, { kl, semak } = A, C = this.calosa, f = C.f, c0 = f.P(0, 14), V = C.u, O = C.o0;
    job(c0[0], c0[1], function* (D) {
      const t = tools(f), v = t.v, kotor = '#6d7075';
      // pelataran ubin gelap sampai tepi trotoar
      const n = 12; for (let i = 0; i < n; i++) { const a = -9.2 + 18.4 * i / n, b = -9.2 + 18.4 * (i + 1) / n, p = [v(a, 0, this._tepiC(a)), v(b, 0, this._tepiC(b)), v(b, 0, O + 0.2), v(a, 0, O + 0.2)]; Q('pv', p[0], p[1], p[2], p[3], p.map((q) => [q[0], q[2]]), '#6f7073'); } yield;
      // badan gedung
      t.side('pl', -V, O, C.o1, -1.4, C.h, '#b9bcbf'); t.side('pl', V, O, C.o1, -1.4, C.h, '#b9bcbf'); t.face('pl', -V, V, -1.4, C.h, C.o1, '#aeb1b4');
      // lantai bawah abu tua bergaris geometris
      t.face('pl', -V, V, -1, 3.5, O, '#45484d'); for (let i = 0; i < 9; i++) { const u = -8.5 + i * 0.72; [[u, 0.2, u + 1.1, 2.1], [u + 1.1, 0.2, u, 2.1]].forEach(([a, h0, b, h1], e) => { if ((i + e) % 2) Q('so', v(a, h0, O - 0.03), v(a + 0.07, h0, O - 0.03), v(b + 0.07, h1, O - 0.03), v(b, h1, O - 0.03), [[0, 0], [1, 0], [1, 1], [0, 1]], '#7b7f85'); }); }
      gbr(t, 'sc', -8.4, -3.2, 2.35, 3.2, O - 0.05); t.face(kl(), 3, 5.4, 0.05, 2.5, O - 0.03, '#ffffff'); t.box('so', 4.17, 4.23, 0.05, 2.5, O - 0.08, O, '#c9ccd0'); gbr(t, 'b4', 5.8, 8.5, 0.5, 2.9, O - 0.06); yield;
      // serambi atas: lantai putih, pagar putih, kaca penuh
      t.box('pl', -V - 0.1, V + 0.1, 3.5, 3.78, O - 0.5, O + 2, '#e9eaea'); t.face(night ? 'ke' : 'ka', -V, V, 3.78, 6.5, O + 1.7, '#ffffff'); for (let u = -V; u <= V + 0.01; u += V / 5) t.box('so', u - 0.05, u + 0.05, 3.78, 6.5, O + 1.6, O + 1.72, '#e6e7e8'); t.box('so', -V, V, 5.6, 5.68, O + 1.6, O + 1.72, '#e6e7e8');
      t.face('pg', -V, -2.2, 3.78, 4.8, O - 0.4, '#f4f4f2'); t.face('pg', 2.2, V, 3.78, 4.8, O - 0.4, '#f4f4f2'); [[-V, -2.2], [2.2, V]].forEach(([a, b]) => t.box('so', a, b, 4.78, 4.86, O - 0.45, O - 0.35, '#f4f4f2')); [-V + 0.15, -2.35, 2.35, V - 0.15].forEach((u) => t.box('pl', u - 0.15, u + 0.15, 3.78, 6.6, O - 0.45, O - 0.15, '#dcdedf')); yield;
      // dinding papan nama
      t.box('pl', -V - 0.1, V + 0.1, 6.5, C.h, O - 0.55, O + 2, '#85898e'); gbr(t, 'cal', -8.3, -0.5, 6.75, 8.9, O - 0.58); gbr(t, 'mrk', 0.5, 8.4, 6.85, 8.83, O - 0.58); yield;
      // atap pelana lebar: tepi putih, sisi bawah kayu cokelat kemerahan
      const e0 = O - 3, e1 = C.o1 + 0.8, hw = V + 1.5, h0 = C.h, h1 = C.h + 2.5; [-1, 1].forEach((s) => { Q('ge', v(s * hw, h0, e0), v(s * hw, h0, e1), v(0, h1, e1), v(0, h1, e0), [[e0, 0], [e1, 0], [e1, hw], [e0, hw]], '#6d6560'); Q('so', v(s * hw, h0 - 0.14, e0 + 0.05), v(s * hw, h0 - 0.14, e1), v(0, h1 - 0.14, e1), v(0, h1 - 0.14, e0 + 0.05), [[0, 0], [1, 0], [1, 1], [0, 1]], '#7d3f26'); Q('so', v(s * hw, h0 - 0.28, e0), v(0, h1 - 0.28, e0), v(0, h1 + 0.06, e0), v(s * hw, h0 + 0.06, e0), [[0, 0], [1, 0], [1, 1], [0, 1]], '#f4f3ef'); t.box('so', Math.min(s * hw, s * hw - s * 0.1), Math.max(s * hw, s * hw - s * 0.1), h0 - 0.28, h0 + 0.06, e0, e1, '#f4f3ef'); });
      [O - 0.55, C.o1].forEach((o) => Q('so', v(-hw, h0 - 0.2, o), v(hw, h0 - 0.2, o), v(0, h1 - 0.1, o), v(0, h1 - 0.1, o), [[0, 0], [1, 0], [0.5, 1], [0.5, 1]], '#8a4a2e')); if (!low) for (let i = 1; i < 8; i++) { const u = -hw + hw * 2 * i / 8; t.box('so', u - 0.05, u + 0.05, h0 - 0.1, h1 - Math.abs(u) / hw * 2.5 - 0.15, O - 0.62, O - 0.56, '#6a3520'); } yield;
      // tangga merah, anak tangga hitam
      const m = 13, a0 = O - 4.3; for (let i = 0; i < m; i++) { const o = a0 + (O - 0.5 - a0) * i / m, o2 = a0 + (O - 0.5 - a0) * (i + 1) / m, h = 3.72 * (i + 1) / m; t.face('so', -2, 2, h - 3.72 / m, h, o, '#b81e29'); t.flat('so', -2, 2, o, o2, h, '#1b1b1d'); } [[-2.25, -2], [2, 2.25]].forEach(([a, b]) => { [a, b].forEach((u) => Q('so', v(u, -0.3, a0 - 0.2), v(u, -0.3, O - 0.5), v(u, 3.9, O - 0.5), v(u, 0.45, a0 - 0.2), [[0, 0], [1, 0], [1, 1], [0, 1]], '#c4202b')); Q('so', v(a, 0.45, a0 - 0.2), v(b, 0.45, a0 - 0.2), v(b, 3.9, O - 0.5), v(a, 3.9, O - 0.5), [[0, 0], [1, 0], [1, 1], [0, 1]], '#d4313c'); t.face('so', a, b, -0.3, 0.45, a0 - 0.2, '#c4202b'); [0.2, 0.55, 0.95].forEach((q) => { const o = a0 + (O - 0.5 - a0) * q, h = 0.45 + 3.45 * q; t.box('so', (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, h, h + 0.95, o - 0.03, o + 0.03, '#efefed'); }); const u = (a + b) / 2; Q('so', v(u, 1.35, a0), v(u, 1.42, a0), v(u, 4.85, O - 0.5), v(u, 4.78, O - 0.5), [[0, 0], [1, 0], [1, 1], [0, 1]], '#efefed'); }); yield;
      // pot putih, umbul-umbul, tenda merah
      [[-3.2, 8.9], [3.2, 8.9], [-3.3, 10.9], [3.3, 10.9]].forEach(([u, o]) => { t.cyl('so', u, o, 0, 0.75, 0.34, 0.46, '#f2f1ed', 10); semak(D, f, u, o, 0.62, 0, 0.85, false); semak(D, f, u + 0.1, o, 0.4, 0, 1.35, false); });
      [['b1', -8.5], ['b2', -7.4], ['b3', -6.3]].forEach(([k, u]) => { t.cyl('so', u - 0.45, 8.3, 0, 4.6, 0.03, 0.03, '#d5d7d9', 5); gbr(t, k, u - 0.42, u + 0.42, 1.3, 4.5, 8.3); }); gbr(t, 'b5', -5.9, -3.2, 0.4, 2.1, O - 0.06);
      [[5.1, 8.4], [8.3, 8.4], [5.1, 11.2], [8.3, 11.2]].forEach(([u, o]) => t.cyl('so', u, o, 0, 2.3, 0.04, 0.04, '#c9cbce', 5)); t.hip(4.9, 8.5, 8.2, 11.4, 2.3, 1.1, 0.05, '#c81f29', '#c81f29'); t.box('so', 5.5, 7.9, 0, 0.9, 10.2, 10.8, '#f1f1ef');
    }.bind(this), 24);
    const Y = f.y + 0.02, pk = (u, o) => f.P(u, o); { const p = pk(-4.9, 10.1); mobil(p[0], p[1], f.nx, f.nz, Y, 1, 0, 1); motor(...pk(3.9, 7.9), f.nx, f.nz, Y, 2); motor(...pk(-3.9, 8), f.nx, f.nz, Y, 1); motor(...pk(6.2, 7.6), f.nx, f.nz, Y, 3); }
  },

  // ================================================================ perempatan
  _bangunSimpang({ kit, A, gbr, mobil, motor, night, W }) {
    const { Q, job, tools, low, R, mats } = kit, { papan, kl } = A, G = this.G, B = this.B, T = this.T, uvW = (p) => [p[0], p[2]], Y = 0.06, V = (L, s, o, h) => { const p = this.pt(L, s, o); return [p[0], this.H(p[0], p[1]) + h, p[1]]; }, E4 = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const bid = (m, p, c) => Q(m, p[0], p[1], p[2], p[3], p.map(uvW), c);
    // ---- aspal
    this.A.forEach((L, n) => { const ds = low ? 4 : 2, nm = low ? 3 : 4; for (let g = 0; g < L.len; g += 24) { const e = Math.min(L.len, g + 24), c = this.pt(L, (g + e) / 2, 0); job(c[0], c[1], () => { for (let s = g; s < e - 0.01; s += ds) { const b = Math.min(e, s + ds); for (const sd of [1, -1]) { const w0 = this.lebar(L, s, sd), w1 = this.lebar(L, b, sd); for (let k = 0; k < nm; k++) bid('as', [V(L, s, sd * w0 * k / nm, Y), V(L, b, sd * w1 * k / nm, Y), V(L, b, sd * w1 * (k + 1) / nm, Y), V(L, s, sd * w0 * (k + 1) / nm, Y)]); } } }, 18); } });
    // ---- marka: garis henti, zebra cross, garis tengah, garis tepi
    const garis = (L, s0, s1, o0, o1, c = '#dedfda', h = Y + 0.02) => { const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 3)); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n; bid('so', [V(L, a, o0, h), V(L, b, o0, h), V(L, b, o1, h), V(L, a, o1, h)], c); } };
    // [lengan, s garis henti, arah ke simpang (+1/-1 sepanjang s)]; kendaraan datang di sisi kiri arah lajunya
    [[G, this.S.s, 1], [G, this.S.u, -1], [B, this.S.b, -1], [T, this.S.t, -1]].forEach(([L, s, d]) => { const c = this.pt(L, s, 0); job(c[0], c[1], () => {
      const kiri = -d, w = this.lebar(L, s, kiri) - 0.35; garis(L, s, s - d * 0.45, 0, kiri * w, '#f1f1ec'); const a = s + d * 1.2, b = s + d * 4.2, wr = this.lebar(L, (a + b) / 2, 1) - 0.5, wl = this.lebar(L, (a + b) / 2, -1) - 0.5; for (let o = -wl; o < wr - 0.4; o += 0.95) garis(L, a, b, o, o + 0.5, '#f1f1ec');
      const z = d > 0 ? 0 : L.len; garis(L, s - d * 0.45, s - d * Math.min(Math.abs(s - z), 16), -0.07, 0.07, '#f1f1ec'); for (let q = 18; q < Math.abs(s - z) - 1; q += 5) garis(L, s - d * q, s - d * Math.min(Math.abs(s - z), q + 2.5), -0.07, 0.07);
      // panah lurus/belok di lajur
      const p = s - d * 7, o = kiri * w * 0.5; garis(L, p, p + d * 2.6, o - 0.09, o + 0.09, '#f1f1ec'); bid('so', [V(L, p + d * 2.6, o - 0.34, Y + 0.02), V(L, p + d * 2.6, o + 0.34, Y + 0.02), V(L, p + d * 3.9, o, Y + 0.02), V(L, p + d * 3.9, o, Y + 0.02)], '#f1f1ec');
    }, 16); });
    // ---- kanstin, trotoar & halaman depan toko
    this._halaman().forEach((r) => { for (let g = 0; g + 1 < r.length; g += 16) { const e = Math.min(r.length - 1, g + 16), c = r[(g + e) >> 1]; job(c.a[0] + c.dx * 3, c.a[1] + c.dz * 3, () => { for (let i = g; i < e; i++) { const p = r[i], q = r[i + 1], dy = p.n ? 0.012 : 0, v = (k, o, h) => [k.a[0] + k.dx * o, k.y + h, k.a[1] + k.dz * o], ps = (o0, o1, h0, h1, m, c2) => { const a = [v(p, Math.min(o0, p.m), h0), v(q, Math.min(o0, q.m), h0), v(q, Math.min(o1, q.m), h1), v(p, Math.min(o1, p.m), h1)]; Q(m, a[0], a[1], a[2], a[3], a.map(uvW), c2); };
      const warna = c.a[0] < -43 ? (c.a[1] > 1641 && c.a[1] < 1659 ? '#b8705c' : '#a9a7a1') : '#b3b0a8', sr = [[p.s, 0], [q.s, 0], [q.s, 0.2], [p.s, 0.2]];
      ps(-0.5, -0.36, Y + 0.02, Y + 0.02, 'so', '#c9cac4'); Q('so', v(p, 0, 0), v(q, 0, 0), v(q, 0.02, 0.17 + dy), v(p, 0.02, 0.17 + dy), sr, i % 2 ? '#8b8880' : '#a5a299'); ps(0.02, 0.2, 0.17 + dy, 0.17 + dy, 'so', '#a5a299'); ps(0.2, 2.2, 0.165 + dy, 0.165 + dy, 'pv', '#a5a39d'); if (Math.max(p.m, q.m) > 2.4) ps(2.2, 15, 0.165 + dy, 0.165 + dy, 'pv', warna); else Q('so', v(p, p.m, 0.165), v(q, q.m, 0.165), v(q, q.m + 0.02, -0.6), v(p, p.m + 0.02, -0.6), sr, '#8b8880'); }
      [[0, g === 0], [e, e === r.length - 1]].forEach(([i, ya]) => { if (!ya) return; const k = r[i]; Q('so', [k.a[0], k.y - 0.3, k.a[1]], [k.e[0], k.y - 0.3, k.e[1]], [k.e[0], k.y + 0.165, k.e[1]], [k.a[0], k.y + 0.165, k.a[1]], E4, '#8b8880'); });
    }, 22); } });

    // pojok-pojok halaman yang tidak terjangkau dari tepi jalan
    [[-36, -12, 1627, 1643], [-36, -14, 1654, 1681], [-56, -49, 1627, 1637], [-56, -49, 1644, 1652]].forEach(([x0, x1, z0, z1]) => job((x0 + x1) / 2, (z0 + z1) / 2, () => { const gd = Object.values(this.GD), d = 1; for (let x = x0; x < x1; x += d) for (let z = z0; z < z1; z += d) { const c = [[x, z], [x + d, z], [x + d, z + d], [x, z + d]]; if (c.some((p) => this.dalam(p[0], p[1], 0.15)) || gd.some((g) => c.every((p) => this._dalamPoli(g.p, p[0], p[1])))) continue; bid('pv', c.map((p) => [p[0], this.H(p[0], p[1]) + 0.15, p[1]]), x < -43 && z > 1641 ? '#b8705c' : '#b3b0a8'); } }, 18));

    // ================= bangunan
    const GD = this.GD, gedung = (k, fn, r = 20) => { const b = GD[k], p = b.p; let x = 0, z = 0; p.forEach((q) => { x += q[0] / p.length; z += q[1] / p.length; }); const m0 = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], y = this.near(G, m0[0], m0[1]).y + 0.16; b.y = k === 'warna' ? W.terrainH(m0[0], m0[1]) + 0.1 : y;
      const sisi = p.map((a, i) => { const e = p[(i + 1) % p.length], l = Math.hypot(e[0] - a[0], e[1] - a[1]), f = Nyata.Ijen.frame(a[0], a[1], (e[1] - a[1]) / l, -(e[0] - a[0]) / l, b.y), t = tools(f); t.f = f; t.l = l; return t; });
      job(x, z, () => { const it = fn(sisi, b); return it; }, r); return sisi; };
    const badan = (S, b, c, atap = true, h0 = -1.4) => { S.forEach((t) => { t.face('pl', 0, t.l, h0, b.h, 0, c); if (atap) t.box('pl', 0, t.l, b.h, b.h + 0.55, 0, 0.18, c); }); const P3 = b.p.map((q) => [q[0], b.y + b.h + 0.02, q[1]]); Q('pl', P3[0], P3[1], P3[2], P3[3], P3.slice(0, 4).map(uvW), '#8d8b86'); if (P3[4]) Q('pl', P3[0], P3[3], P3[4], P3[4], [P3[0], P3[3], P3[4], P3[4]].map(uvW), '#8d8b86'); };
    const rangka = (t, u0, u1, h0, h1, o, du, dh, c, w = 0.04) => { const n = Math.max(1, Math.round((u1 - u0) / du)), m = Math.max(1, Math.round((h1 - h0) / dh)); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; t.box('so', u - w, u + w, h0, h1, o - 0.07, o, c); } for (let i = 0; i <= m; i++) { const h = h0 + (h1 - h0) * i / m; t.box('so', u0, u1, h - w, h + w, o - 0.07, o, c); } };
    const rol = (t, u0, u1, h, c, o = -0.03) => t.face('ro', u0, u1, 0, h, o, c);

    gedung('wallace', function* (S, b) { // ayam & burger: kaca kehijauan di atas, papan merah muda, sudut terpotong
      badan(S, b, '#e9eae6'); yield; for (const i of [0, 1, 2]) { const t = S[i], l = t.l; t.face(kl(), 0.2, l - 0.2, 0.1, 3, -0.03, '#ffffff'); rangka(t, 0.2, l - 0.2, 0.1, 3, -0.03, 1.5, 3, '#eceeec', 0.05); t.box('so', 0, l, 3.1, 3.35, -1.3, 0, '#e83c86'); t.box('so', 0, l, 3.35, 5.45, -0.3, 0, i === 1 ? '#f2762a' : '#e83c86');
        t.face(night ? 'ke' : 'ka', 0.15, l - 0.15, 5.6, 10.7, -0.05, night ? '#cfeee0' : '#a9dcc8'); rangka(t, 0.15, l - 0.15, 5.6, 10.7, -0.05, 1.3, 1.28, '#7f9a90'); t.box('so', 0, l, 10.7, 11.5, -0.2, 0.1, '#dfe3e0'); yield; }
      gbr(S[0], 'wal', 0.8, 7.7, 3.45, 5.4, -0.32); gbr(S[2], 'wal', 1.2, 8.1, 3.45, 5.4, -0.32); gbr(S[1], 'orn', 0.25, S[1].l - 0.25, 3.45, 5.35, -0.32);
      gbr(S[0], 'h1', 0.5, 1.8, 0.7, 2.65, -0.12); gbr(S[0], 'h2', 6.6, 7.9, 0.7, 2.65, -0.12); gbr(S[2], 'h2', 3.3, 4.6, 0.7, 2.65, -0.12); gbr(S[2], 'h1', 8.4, 9.7, 0.7, 2.65, -0.12);
      const t = S[1], m = t.l / 2, hx = (r, i) => t.v(m + Math.cos(i * 1.0472) * r, 8.2 + Math.sin(i * 1.0472) * r, -0.18); for (let i = 0; i < 6; i++) Q('so', hx(1.15, i), hx(1.15, i + 1), hx(1.5, i + 1), hx(1.5, i), E4, '#f2762a'); gbr(t, 'orn', m - 0.95, m + 0.95, 7.75, 8.65, -0.17);
    });
    gedung('ruko', function* (S, b) { // tiga toko berjajar
      badan(S, b, '#e6e4de'); yield; const t = S[0], f = t.f, l = t.l, a = l / 3, c = l * 2 / 3;
      t.box('so', c, l, 3, b.h + 0.9, -0.35, 0, '#17181b'); papan(t, f, 0, c + 0.3, l - 0.3, 3.5, 4.6, -0.38); t.face(kl(), c + 0.3, l - 0.3, 0.05, 2.9, -0.03, '#ffffff'); rangka(t, c + 0.3, l - 0.3, 0.05, 2.9, -0.03, 1.7, 2.9, '#202124'); for (let u = c + 0.5; u < l - 0.4; u += 0.5) t.box('so', u, u + 0.08, 5, b.h + 0.5, -0.42, -0.35, '#3c3e43'); yield;
      const n = 10; for (let i = 0; i < n; i++) { const q = (e) => { const x = e / n * Math.PI; return [(a + c) / 2 - Math.cos(x) * (c - a) / 2, 5.2 + Math.sin(x) * 3.3]; }, [u0, h0] = q(i), [u1, h1] = q(i + 1); Q('so', t.v(u0, h0 - 0.5, -0.4), t.v(u1, h1 - 0.5, -0.4), t.v(u1, h1, -0.4), t.v(u0, h0, -0.4), E4, '#1f7a43'); Q('pl', t.v(u0, 4.6, -0.3), t.v(u1, 4.6, -0.3), t.v(u1, h1 - 0.3, -0.3), t.v(u0, h0 - 0.3, -0.3), E4, '#f4f2ea'); Q('so', t.v(u0, h0, -0.4), t.v(u1, h1, -0.4), t.v(u1, h1, 0.1), t.v(u0, h0, 0.1), E4, '#1f7a43'); } papan(t, f, 1, a + 0.3, c - 0.3, 3.5, 4.5, -0.34); t.box('so', a, c, 3.1, 3.3, -1.5, 0, '#1f7a43'); t.face('so', a + 0.3, c - 0.3, 0.05, 2.9, -0.02, '#4b4037'); [a + 0.3, (a + c) / 2, c - 0.3].forEach((u) => t.box('pl', u - 0.14, u + 0.14, 0, 3.1, -0.3, 0, '#f4f2ea')); yield;
      t.box('so', 0, a, 3, b.h + 0.6, -0.3, 0, '#9a9ea2'); rangka(t, 0.05, a - 0.05, 3, b.h + 0.6, -0.3, 1.1, 1.1, '#7d8186', 0.025); papan(t, f, 10, 0.3, a - 0.3, 3.3, 4.3, -0.4); rol(t, 0.3, a - 0.3, 2.9, '#c7cacc'); for (let i = 0; i < 3; i++) { const u = a * (i + 0.5) / 3; for (let k = 0; k < 8; k++) { const p = (e, r) => t.v(u + Math.cos(e * 0.7854) * r, 6.2 + Math.sin(e * 0.7854) * r, -0.4); Q('so', p(k, 0.45), p(k + 1, 0.45), p(k + 1, 0.62), p(k, 0.62), E4, '#e6e7e8'); } }
    });
    gedung('bca', function* (S, b) { // panel logam abu muda, jendela besar menjorok ke dalam, tiang biru
      badan(S, b, '#d5d8da'); yield; const t = S[0], l = t.l; t.box('so', 0, l, 3.4, b.h + 0.7, -0.5, 0, '#dfe2e4'); rangka(t, 0, l, 3.4, b.h + 0.7, -0.5, 1.35, 1.05, '#b4b9bd', 0.018); gbr(t, 'bca', 0.5, 5.5, 5.9, 7.5, -0.6); yield;
      t.face('so', 5.9, l - 0.5, 4.1, 7.5, -0.59, '#33414f'); t.face(kl(), 6.1, l - 0.7, 4.3, 7.3, -0.61, '#ffffff'); rangka(t, 5.9, l - 0.5, 4.1, 7.5, -0.6, 1.1, 1.7, '#f1f3f4', 0.05); t.box('so', 0, l, 3.1, 3.42, -1.5, 0, '#0b4ea2');
      t.face(kl(), 0.4, l - 0.4, 0.05, 3.1, -0.03, '#ffffff'); rangka(t, 0.4, l - 0.4, 0.05, 3.1, -0.03, 1.4, 3, '#e8eaeb'); [0.25, 3.6, 7, l - 0.25].forEach((u) => t.box('pl', u - 0.25, u + 0.25, -0.2, 3.1, -1.4, -0.9, '#12325f')); gbr(t, 'atm', 7.5, 9.9, 1.9, 2.9, -0.12); S[1].box('so', 0, 3, 3.4, b.h + 0.7, -0.02, 0, '#dfe2e4');
    });
    gedung('gogo', function* (S, b) { // rumah makan satu lantai beratap genteng rendah
      badan(S, b, '#efe6d2', false); yield; const t = S[0], l = t.l; t.hip(0, l, 0, 16.5, b.h, 2.9, 0.7, '#b9745a'); t.face('so', 0.5, l - 0.5, 0.05, 2.7, -0.02, '#4d3a30'); for (let u = 0.5; u < l; u += (l - 1) / 4) t.box('pl', u - 0.14, u + 0.14, 0, 2.9, -0.2, 0, '#c9151b'); Q('so', t.v(0, 2.5, -2), t.v(l, 2.5, -2), t.v(l, 3.2, 0), t.v(0, 3.2, 0), E4, '#c9151b'); t.face('so', 0, l, 2.2, 2.5, -2, '#a51016'); papan(t, t.f, 5, 2, l - 2, 3.2, 4.2, -0.5);
    });
    gedung('biru', function* (S, b) { // ruko tua biru di pojok barat laut, sebelah baratnya tukang cukur hitam
      badan(S, b, '#5b8fb8'); yield; const t = S[0], s = S[3]; [[t, 5], [s, 7]].forEach(([q, n], e) => { const a = e ? 7 : 0, w = (q.l - a) / n; for (let i = 0; i < n; i++) { const u = a + w * i; rol(q, u + 0.25, u + w - 0.25, 2.7, ['#8fa3b0', '#b7bcc0', '#6f8798'][(i + e) % 3]); q.win(u + w / 2, 4.5, w * 0.55, 1.5, 0, '#dfe8ee', 2); } q.box('so', a, q.l, 2.95, 3.1, -1.5, 0, '#7f8f99'); q.box('pl', a, q.l, 3.7, 3.85, -0.15, 0, '#dfe8ee'); q.box('pl', a, q.l, b.h + 0.5, b.h + 0.7, -0.15, 0.25, '#dfe8ee'); }); yield;
      papan(t, t.f, 11, 4.5, 10.5, 3.15, 3.7, -0.05); s.box('so', 0, 7, 0, 5, -0.35, 0, '#16171a'); papan(s, s.f, 4, 0.6, 6.4, 3.5, 4.4, -0.38); s.face(kl(), 0.6, 4.6, 0.1, 2.9, -0.37, '#ffffff'); s.face('so', 5, 6.3, 0.05, 2.5, -0.37, '#3a3029'); rangka(s, 0.6, 4.6, 0.1, 2.9, -0.37, 1.3, 2.8, '#2b2c30'); for (let i = 0; i < 6; i++) s.box('so', 6.55, 6.8, 1.2 + i * 0.22, 1.42 + i * 0.22, -0.62, -0.37, ['#d31a22', '#ffffff', '#1f4fa8'][i % 3]);
    }, 24);
    gedung('warna', function* (S, b) { // penginapan berblok jingga, ungu, hijau
      badan(S, b, '#efeeea'); yield; const t = S[0], l = t.l; ['#f08a24', '#6b3c98', '#f1efe9', '#79b642'].forEach((c, i) => { const u = l * i / 4; t.box('pl', u, u + l / 4, 2.9, b.h + (i % 2 ? 1.1 : 0.6), i % 2 ? -0.6 : -0.3, 0, c); t.win(u + l / 8, 4.2, 1.5, 1.5, i % 2 ? -0.6 : -0.3, '#f4f4f2', 2); rol(t, u + 0.2, u + l / 4 - 0.2, 2.7, '#b9bdc0'); }); papan(t, t.f, 3, 6.2, 8.9, 6.3, 7.2, -0.32);
    });
    gedung('timur', function* (S, b) { // ruko kosong: muka atas cokelat bermotif zigzag, atap piramida gelap
      badan(S, b, '#cfc6b8', false); yield; S[0].hip(0, 13.1, 0, 16.1, b.h, 3.6, 0.5, '#4a4644'); for (const i of [0, 1]) { const t = S[i], l = t.l, n = Math.round(l / 3.3); t.box('so', 0, l, 3.3, b.h, -0.45, 0, '#5d4334'); for (let u = 0; u < l - 0.5; u += l / 2) gbr(t, 'zig', u + 0.25, u + l / 2 - 0.25, 3.7, 7, -0.47); for (let q = 0; q < n; q++) rol(t, l * q / n + 0.2, l * (q + 1) / n - 0.2, 3, '#4c4e52'); for (let q = 0; q <= n; q++) t.box('pl', Math.max(0, l * q / n - 0.2), Math.min(l, l * q / n + 0.2), -0.3, 3.3, -0.2, 0, '#b6ac9c'); yield; } papan(S[0], S[0].f, 8, 3.5, 9.5, 2.35, 3.05, -0.3);
    });
    gedung('honda', function* (S, b) { badan(S, b, '#f1f1ef'); yield; const t = S[0], l = t.l; t.box('so', 0, l, 3, b.h + 0.7, -0.7, 0, '#d31a22'); t.box('so', 0, l, 2.8, 3, -0.75, 0, '#f4f4f2'); papan(t, t.f, 2, 1, l - 1, 3.4, 4.7, -0.72); t.face(kl(), 0.3, l * 0.6, 0.05, 2.8, -0.03, '#ffffff'); rangka(t, 0.3, l * 0.6, 0.05, 2.8, -0.03, 1.7, 2.8, '#d8dadb'); t.face('so', l * 0.62, l - 0.3, 0.05, 2.8, -0.02, '#3b3d41'); });
    gedung('putih', function* (S, b) { // gedung putih dua lantai bertiang
      badan(S, b, '#f1efea'); yield; for (const i of [0, 3]) { const t = S[i], l = t.l, n = Math.round(l / 3.6); t.box('pl', 0, l, 3.3, 3.8, -1.5, 0, '#e4e2db'); for (let q = 0; q <= n; q++) { const u = U.clamp(l * q / n, 0.2, l - 0.2); t.box('pl', u - 0.2, u + 0.2, -0.3, 7.4, -1.45, -1.05, '#f4f3ee'); } t.box('pl', -0.1, l + 0.1, 7.2, 8, -1.6, 0.2, '#f4f3ee'); for (let q = 0; q < n; q++) { const u = l * (q + 0.5) / n; t.face(kl(), u - 1.3, u + 1.3, 0.1, 2.9, -0.03, '#ffffff'); rangka(t, u - 1.3, u + 1.3, 0.1, 2.9, -0.03, 1.3, 2.8, '#3c3e42'); t.win(u, 4.6, 2, 1.7, 0, '#55585c', 2); } t.face('pg', 0, l, 3.8, 4.7, -1.4, '#2f3134'); yield; } papan(S[0], S[0].f, 7, 3.5, 9.5, 7.3, 7.95, -1.62); papan(S[3], S[3].f, 7, 13, 20, 7.3, 7.95, -1.62);
    });
    gedung('hitam', function* (S, b) { badan(S, b, '#26282c'); yield; const t = S[0], l = t.l; t.face(night ? 'ke' : 'ka', 0.3, l - 0.3, 0.1, b.h - 0.3, -0.04, night ? '#8a93a0' : '#6b7480'); rangka(t, 0.3, l - 0.3, 0.1, b.h - 0.3, -0.04, 1.5, 1.6, '#15161a', 0.05); t.box('so', 0, l * 0.5, 2.9, 4.4, -0.8, 0, '#c3202b'); papan(t, t.f, 6, 0.4, l * 0.5 - 0.4, 3.1, 4.2, -0.82); });

    // ================= lampu lalu lintas
    const C = (h) => new THREE.Color(h).convertSRGBToLinear(); this.NYALA = ['#ff2a1e', '#ffc021', '#22ff86'].map(C); this.MATI = ['#3a0d0b', '#3a2c0a', '#0b2f1c'].map(C); this.fase = -1;
    this.lm = [0, 1].map((g) => [0, 1, 2].map((i) => (mats['l' + g + i] = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }))));
    // kepala lampu menghadap pengemudi yang melaju searah (dx, dz); h = tinggi bawah
    const kepala = (x, z, y, dx, dz, g, h, k = 1) => { const t = tools(Nyata.Ijen.frame(x, z, dx, dz, y)), w = 0.27 * k, H = 1.5 * k; t.box('so', -w, w, h, h + H, -0.16, 0.14, '#121315'); t.box('so', -w - 0.1, w + 0.1, h - 0.1, h + H + 0.1, 0.14, 0.17, '#1c1d20'); for (let i = 0; i < 3; i++) { const c = h + H * (2.5 - i) / 3, r = 0.19 * k, p = (e, q = r, o = -0.175) => t.v(Math.cos(e * Math.PI / 6) * q, c + Math.sin(e * Math.PI / 6) * q, o); for (let e = 0; e < 12; e += 2) Q('l' + g + i, t.v(0, c, -0.175), p(e), p(e + 1), p(e + 2), E4); for (let e = 0; e < 6; e++) Q('so', p(e), p(e + 1), p(e + 1, r * 1.05, -0.42), p(e, r * 1.05, -0.42), E4, '#121315'); } };
    const KN = '#f0b41c', tiang = (L, s, o, daftar, lengkung) => { const w = this.lebar(L, s, o), p = this.pt(L, s, Math.sign(o) * (w + 0.7)), y = this.H(p[0], p[1]) + 0.1; job(p[0], p[1], () => { const [dx, dz, g] = daftar, t = tools(Nyata.Ijen.frame(p[0], p[1], dx, dz, y)); t.cyl('so', 0, 0, -0.5, lengkung ? 5.2 : 3.9, 0.09, 0.075, KN, 8); for (let i = 0; i < 4; i++) t.box('so', -0.1, 0.1, 0.2 + i * 0.5, 0.45 + i * 0.5, -0.1, 0.1, i % 2 ? '#17181a' : KN); kepala(p[0], p[1], y, dx, dz, g, 2.5);
      if (lengkung) { const q = (e) => { const a = e / 8 * Math.PI / 2; return [Math.sin(a) * 4.6, 5.2 + (1 - Math.cos(a)) * 0 + Math.sin(a) * 1.3 + 0.0]; }; let u0 = 0, h0 = 5.1; for (let e = 1; e <= 8; e++) { const a = e / 8, u1 = 4.8 * a, h1 = 5.1 + 1.5 * Math.sin(a * Math.PI / 2); [[-0.07, -0.07], [0.07, 0.07]].forEach(([o1, o2]) => Q('so', t.v(u0, h0 - 0.07, o1), t.v(u1, h1 - 0.07, o1), t.v(u1, h1 + 0.07, o2), t.v(u0, h0 + 0.07, o2), E4, KN)); [-0.07, 0.07].forEach((d) => Q('so', t.v(u0, h0 + d, -0.07), t.v(u1, h1 + d, -0.07), t.v(u1, h1 + d, 0.07), t.v(u0, h0 + d, 0.07), E4, KN)); u0 = u1; h0 = h1; } const c = t.v(4.6, 0, 0); kepala(c[0], c[2], y, dx, dz, g, 5, 1.1); }
    }, 8); };
    const arah = this.henti.map((h) => [h.dx, h.dz, h.k]), S = this.S; // selatan, utara, barat, timur
    tiang(G, S.s + 0.2, -1, arah[0], true); tiang(G, S.u - 1, -1, arah[0]); tiang(G, S.u - 0.2, 1, arah[1]); tiang(G, S.s + 1, 1, arah[1]); tiang(B, S.b - 0.2, 1, arah[2]); tiang(T, S.t - 1, -1, arah[2]); tiang(T, S.t - 0.2, 1, arah[3]); tiang(B, S.b - 1, -1, arah[3]);

    // ================= perabot jalan: tiang beton & kabel, lampu lengkung, papan hijau, patok, menara, papan iklan
    const tepiG = (z, sd, m) => { const s = this.near(G, -43, z).s, p = this.pt(G, s, sd * (this.lebar(G, s, sd) + m)); return [p[0], this.H(p[0], p[1]) + 0.1, p[1]]; }, TK = [tepiG(1610, -1, 1.5), tepiG(1634.6, -1, 2.6), tepiG(1656.5, -1, 1.7), tepiG(1690, -1, 1.5)], TT = [tepiG(1612, 1, 1.7), tepiG(1634, 1, 1.9), tepiG(1668.5, 1, 1.7), tepiG(1692, 1, 1.7)];
    TK[1] = [-52.6, this.near(G, -50, 1630).y + 0.1, 1630.4];
    const kabel = (a, b, n) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), px = -dz / l, pz = dx / l; for (let c = 0; c < n; c++) { const h = 8.7 - c * 0.28, e = (c % 3 - 1) * 0.35, sg = 0.5 + (c * 37 % 50) / 60, q = (t) => [a[0] + dx * t + px * e, a[1] + (b[1] - a[1]) * t + h - sg * 4 * t * (1 - t), a[2] + dz * t + pz * e], m = low ? 5 : 8; for (let i = 0; i < m; i++) { const u = q(i / m), v = q((i + 1) / m), w = c > 3 ? 0.03 : 0.016; Q('so', [u[0], u[1] - w, u[2]], [v[0], v[1] - w, v[2]], [v[0], v[1] + w, v[2]], [u[0], u[1] + w, u[2]], E4, '#17181a'); } } };
    [[TK, 9], [TT, 7]].forEach(([L, n]) => { L.forEach((p, i) => job(p[0], p[2], () => { const t = tools(Nyata.Ijen.frame(p[0], p[2], 1, 0, p[1])); t.cyl('pl', 0, 0, -0.5, 9.2, 0.17, 0.11, '#a7a39a', 8); t.box('so', -0.06, 0.06, 8.5, 8.62, -0.9, 0.9, '#7b7d80'); t.box('so', -0.25, 0.25, 6.2, 6.9, -0.3, -0.1, '#8d9094'); }, 6)); for (let i = 0; i + 1 < L.length; i++) job((L[i][0] + L[i + 1][0]) / 2, (L[i][2] + L[i + 1][2]) / 2, () => kabel(L[i], L[i + 1], n), 16); });
    job(-43, 1640, () => { kabel(TK[1], TT[1], 5); kabel(TK[2], TT[2], 4); }, 22);
    [[1604, -1], [1618.5, 1], [1672.5, -1], [1684, 1]].forEach(([z, sd]) => { const p = tepiG(z, sd, 0.8); job(p[0], p[2], () => { const t = tools(Nyata.Ijen.frame(p[0], p[2], sd, 0, p[1])); t.cyl('so', 0, 0, -0.5, 7, 0.1, 0.07, '#cfd2d4', 8); let o0 = 0, h0 = 6.9; for (let e = 1; e <= 6; e++) { const a = e / 6, o1 = -2.6 * a, h1 = 6.9 + 1.3 * Math.sin(a * 1.9); Q('so', t.v(-0.05, h0, o0), t.v(0.05, h0, o0), t.v(0.05, h1, o1), t.v(-0.05, h1, o1), E4, '#cfd2d4'); Q('so', t.v(0, h0 - 0.06, o0), t.v(0, h0 + 0.06, o0), t.v(0, h1 + 0.06, o1), t.v(0, h1 - 0.06, o1), E4, '#cfd2d4'); o0 = o1; h0 = h1; } t.box('so', -0.16, 0.16, h0 - 0.1, h0 + 0.06, o0 - 0.7, o0 + 0.1, '#dfe2e4'); t.flat(night ? 'ke' : 'so', -0.13, 0.13, o0 - 0.65, o0, h0 - 0.11, '#fff3cf'); }, 8); });
    [[1683, -1, 'pu', arah[0]], [1608.5, 1, 'ps', arah[1]]].forEach(([z, sd, k, a]) => { const p = tepiG(z, sd, 1.9); job(p[0], p[2], () => { const t = tools(Nyata.Ijen.frame(p[0], p[2], a[0], a[1], p[1])); [-1.3, 1.3].forEach((u) => t.cyl('so', u, 0.08, -0.4, 4.2, 0.05, 0.05, '#9ca0a4', 6)); t.box('so', -1.75, 1.75, 2.9, 3.85, -0.02, 0.03, '#6f7377'); gbr(t, k, -1.72, 1.72, 2.93, 3.82, -0.04); }, 8); });
    this.PATOK.forEach(([x, z]) => job(x, z, () => { const t = tools(Nyata.Ijen.frame(x, z, 1, 0, this.near(G, x, z).y + 0.16)); for (let i = 0; i < 4; i++) t.cyl('so', 0, 0, i * 0.22, i * 0.22 + 0.22, 0.07, 0.07, i % 2 ? '#17181a' : '#f0b41c', 6); }, 3));
    job(-28.2, 1645.6, () => { const x = -30.3, z = 1634, t = tools(Nyata.Ijen.frame(x, z, 1, 0, this.near(G, x, z).y + 0.1)); for (let i = 0; i < 8; i++) t.cyl('so', 0, 0, i ? i * 3.5 : -0.5, i * 3.5 + 3.5, 0.3 - i * 0.022, 0.278 - i * 0.022, i % 2 ? '#e9e9e6' : '#c8382c', 10); for (let i = 0; i < 3; i++) { const a = i * 2.09; t.box('so', Math.cos(a) * 0.7 - 0.13, Math.cos(a) * 0.7 + 0.13, 24, 26, Math.sin(a) * 0.7 - 0.1, Math.sin(a) * 0.7 + 0.1, '#eceeee'); } }, 10);
    job(-28, 1692, () => { const t = tools(Nyata.Ijen.frame(-29, 1687.5, 0.25, -0.968, this.near(G, -43, 1688).y + 0.1)); [-2.6, 2.6].forEach((u) => t.cyl('so', u, 0.3, -0.5, 7, 0.14, 0.14, '#3f7a52', 8)); t.box('so', -4.1, 4.1, 6.4, 10.4, 0, 0.25, '#3a3d41'); papan(t, t.f || Nyata.Ijen.frame(0, 0, 1, 0, 0), 9, -3.9, 3.9, 6.6, 10.2, -0.03); }, 10);

    // ---- kendaraan parkir di halaman toko
    const yG = (x, z) => this.near(G, x, z).y + 0.17; [[-28.2, 1665.6, 1, 0, 1, 1, 2], [-28.3, 1668.6, 1, 0, 1, 0, 1], [-28.6, 1681, 1, 0, 1, 1, 0], [-28.5, 1684, 1, 0, 1, 0, 5], [-28.6, 1620, 1, 0, 1, 1, 3], [-52.9, 1681.6, 0, 1, 1, 0, 6]].forEach(([x, z, nx, nz, x1, ty, c]) => mobil(x, z, nx, nz, yG(x, z), x1, ty, c));
    [[-51.6, 1652.2, -1, 0, 5], [-53, 1666.6, -1, 0, 4], [-53.6, 1674.4, -1, 0, 3], [-26.4, 1618, 1, 0, 5], [-51.7, 1693.8, -1, 0, 4]].forEach(([x, z, nx, nz, n]) => motor(x, z, nx, nz, yG(x, z), n));
  },
};
