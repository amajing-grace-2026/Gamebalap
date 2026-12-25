/* ------------------------------------------------------------------
   JL. KAWI TIMUR (dari ujung lajur kembar sampai simpang timur, ±396 m): apotek biru, halaman gereja berpagar,
   gedung bank kaca biru, kantor hijau, sekolah berpanel biru, dan deretan ruko dengan motor parkir.
   Garis jalan dari OpenStreetMap; bentuk bangunan perkiraan dari pengamatan foto jalan, nama toko karangan.
   Rangka sama dengan malang-kawi.js: s = jarak ke timur dari ujung lajur kembar, sisi 1 = utara, -1 = selatan.
   ------------------------------------------------------------------ */
Nyata.KawiT = Object.assign(Object.create(Nyata.Kawi), {
  on: false,
  B: [
    // ---- utara
    { s: 1, z: 13, u0: -11, u1: 11, o0: 15, o1: 31, h: 7.4, t: 'toko', c: '#e6e8ea', fl: 2, k: 0, a: '#24509a', at: 'win' },
    { s: 1, z: 44, u0: -16, u1: 16, o0: 22, o1: 40, h: 6.4, t: 'apotek', k: 1 },
    { s: 1, z: 111, u0: -25, u1: 25, o0: 25, o1: 43, h: 8.2, t: 'gereja', c: '#eceae3', r: '#b4593c' },
    { s: 1, z: 168, u0: -26, u1: 26, o0: 17, o1: 42, h: 14.5, t: 'kacabiru', k: 2 },
    { s: 1, z: 229, u0: -14, u1: 14, o0: 20, o1: 36, h: 6.2, t: 'plaza', k: 8 },
    { s: 1, z: 253, u0: -8, u1: 8, o0: 13, o1: 29, h: 7.8, t: 'toko', c: '#d9a23a', fl: 2, k: 6, a: '#c8501f', at: 'win' },
    { s: 1, z: 269.5, u0: -7.5, u1: 7.5, o0: 12, o1: 20, h: 8.6, t: 'toko', c: '#c99a35', fl: 2, k: 15, a: '#2b5f9c', at: 'balkon' },
    { s: 1, z: 285, u0: -7.4, u1: 7.4, o0: 13, o1: 20, h: 5.2, t: 'toko', c: '#e4e3de', fl: 1, k: 10, a: '#8a4a2a', at: 'win' },
    { s: 1, z: 299, u0: -5.6, u1: 5.6, o0: 12.5, o1: 27, h: 7, t: 'toko', c: '#cfc8b8', fl: 2, k: 14, a: '#b5331f', at: 'louver' },
    { s: 1, z: 319, u0: -13, u1: 13, o0: 12.5, o1: 30, h: 11.4, t: 'ruko3', c: '#e9eaea', k: [4, 13, 17] },
    { s: 1, z: 338.5, u0: -5.4, u1: 5.4, o0: 12.5, o1: 30, h: 11.8, t: 'toko', c: '#2f3236', fl: 3, k: 16, a: '#26282b', at: 'hitam' },
    { s: 1, z: 351, u0: -6, u1: 6, o0: 12, o1: 27, h: 7.4, t: 'toko', c: '#d8cdb4', fl: 2, k: 12, a: '#a83a2a', at: 'balkon' },
    { s: 1, z: 363, u0: -5, u1: 5, o0: 12.5, o1: 26, h: 5, t: 'toko', c: '#dcdfe0', fl: 1, k: 17, a: '#c4562c', at: 'win' },
    { s: 1, z: 376.5, u0: -7.5, u1: 7.5, o0: 13, o1: 28, h: 10.6, t: 'toko', c: '#c9583c', fl: 3, k: 7, a: '#f0f0ec', at: 'win' },
    // ---- selatan
    { s: -1, z: 32, u0: -27, u1: 27, o0: 19, o1: 33, h: 7.6, t: 'smp', c: '#ece6d2', r: '#54606c', k: 3 },
    { s: -1, z: 83, u0: -14, u1: 12, o0: 11, o1: 27, h: 8.2, t: 'birumuda', c: '#eef6fa' },
    { s: -1, z: 118, u0: -15, u1: 15, o0: 25, o1: 40, h: 7.2, t: 'panjang', c: '#dcdcd6', r: '#8b5a48' },
    { s: -1, z: 158, u0: -19, u1: 18, o0: 18, o1: 34, h: 6.6, t: 'hijau', c: '#bfd8bd', r: '#5f7f63', k: 18 },
    { s: -1, z: 188.5, u0: -9, u1: 8.5, o0: 18, o1: 33, h: 5, t: 'rumah', c: '#e6e0d2', r: '#a05c44' },
    { s: -1, z: 222, u0: -8, u1: 8, o0: 13, o1: 28, h: 7, t: 'sudut', k: 5 },
    { s: -1, z: 236, u0: -5.6, u1: 5.6, o0: 11, o1: 25, h: 5, t: 'toko', c: '#d2b27a', fl: 1, k: 14, a: '#2f73b5', at: 'win' },
    { s: -1, z: 250, u0: -7.6, u1: 7.6, o0: 12, o1: 28, h: 7.2, t: 'toko', c: '#dfdbd0', fl: 2, k: 17, a: '#7a3a6a', at: 'balkon' },
    { s: -1, z: 277, u0: -16, u1: 16, o0: 11, o1: 29, h: 10.2, t: 'panel', k: 9 },
    { s: -1, z: 302, u0: -7, u1: 7, o0: 13, o1: 28, h: 7.2, t: 'toko', c: '#e4e0d6', fl: 2, k: 13, a: '#1f7a45', at: 'win' },
    { s: -1, z: 317, u0: -7, u1: 7, o0: 14, o1: 30, h: 7.2, t: 'panjang', c: '#e6dccb', r: '#96523e' },
    { s: -1, z: 337, u0: -11, u1: 10.6, o0: 14, o1: 30, h: 8.4, t: 'kanopi', k: 11 },
    { s: -1, z: 354, u0: -6, u1: 6, o0: 13, o1: 28, h: 9, t: 'toko', c: '#e2b52e', fl: 2, k: 19, a: '#c4283a', at: 'louver' },
    { s: -1, z: 367, u0: -6.4, u1: 6.4, o0: 12, o1: 27, h: 6.8, t: 'toko', c: '#cfc6b4', fl: 2, k: 4, a: '#3f7d4a', at: 'balkon' },
    { s: -1, z: 380, u0: -6, u1: 6, o0: 12.5, o1: 26, h: 7.4, t: 'toko', c: '#b9c2c6', fl: 2, k: 15, a: '#31506e', at: 'win' },
  ],
  // motor parkir: sisi, s awal, o, jumlah
  MT: [[1, 24, 9.4, 6], [1, 57, 12, 5], [1, 246, 10.4, 7], [1, 263, 9.6, 6], [1, 292, 10, 7], [1, 308, 9.6, 14], [1, 322, 9.6, 9], [1, 334, 9.6, 8], [1, 346, 9.6, 9], [1, 372, 9.8, 9], [-1, 232, 8.8, 6], [-1, 245, 9.2, 6], [-1, 283, 9, 6], [-1, 298, 9.8, 7], [-1, 341, 10, 6], [-1, 362, 9.4, 8]],

  prep(W) {
    const D = W.D, P = D.pts, rs = D.roads, I = Nyata.Ijen, id = [119, 21, 22, 65, 45], a = rs[119] && P[rs[119].chain[rs[119].chain.length - 1]], b = rs[45] && P[rs[45].chain[rs[45].chain.length - 1]];
    if (!Nyata.Kawi.on || !a || !b || id.some((i) => rs[i].name !== 'Jl. Kawi') || Math.hypot(a[0] - 1182.8, a[2] - 2934.4) > 2 || Math.hypot(b[0] - 1505, b[2] - 3162) > 3) return; // data peta berubah: biarkan versi umum
    this.on = true; this.W = W; id.forEach((i) => { rs[i].kawi = true; });
    const L = []; id.forEach((i, n) => { const c = rs[i].chain.map((k) => P[k]); (n < 2 ? c.reverse() : c).forEach((p) => { const l = L[L.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[2] - p[2]) > 0.5) L.push(p.slice()); }); });
    const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]));
    this.C = { L, S, len: S[S.length - 1] }; this.END = this.C.len - 8;
    const T = D.terrain, H0 = T.h, bx = this.bx = [1120, 1570, 2870, 3240]; T.h = T.h.slice();
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step; if (x < bx[0] || x > bx[1] || z < bx[2] || z > bx[3]) continue; const q = this.at(x, z); if (q.d > 80 || q.s < 0.5 || q.s > this.C.len - 0.5) continue; const f = U.clamp((q.d - 40) / 36, 0, 1), m = U.clamp((this.C.len - q.s) / 30, 0, 1), k = j * T.nx + i; T.h[k] = H0[k] + (q.y - 0.14 - H0[k]) * (1 - f * f * (3 - 2 * f)) * m; }
    W.T = T;
    const di = (x, z) => x > bx[0] && x < bx[1] && z > bx[2] && z < bx[3];
    D.croads.forEach((c) => { for (let e = 0; e < c.p.length; e += 3) { const x = c.p[e], z = c.p[e + 2]; if (!di(x, z)) continue; const q = this.at(x, z); if (q.d < 70 && q.s > 2 && q.s < this.C.len - 3) c.p[e + 1] = q.d < 4.9 ? q.y : W.terrainH(x, z) + 0.12; } });
    D.trees = D.trees.filter((t) => { if (!di(t[0], t[2])) return true; const q = this.at(t[0], t[2]); return q.s < 1 || q.s > this.END || q.d > 26; });
  },
  E() { return 4.5; },

  boxes() {
    if (!this.on) return [];
    const W = this.W, D = W.D, bb = this.bx, di = (x, z) => x > bb[0] && x < bb[1] && z > bb[2] && z < bb[3];
    Nyata.Langsep._rata(W, [119, 21, 22, 65, 45].map((i) => D.roads[i]), [1175, 1520, 2925, 3175]);
    const bebas = (b) => { const f = this.fr(b.s, b.z); for (let u = b.u0; u <= b.u1 + 0.1; u += Math.max(1, (b.u1 - b.u0) / 6)) for (let o = Math.min(9, b.o0); o <= b.o1; o += 3) { const p = f.P(u, o); if (this.other(p[0], p[1], 0.8)) return false; } return true; };
    this.buang = this.B.filter((b) => !bebas(b)).map((b) => b.s + ':' + Math.round(b.z)); this.B = this.B.filter(bebas);
    const F = this.B.map((b) => ({ b, f: this.fr(b.s, b.z) })), dlm = (x, z, k = 0) => { if (!di(x, z)) return false; const q = this.at(x, z); if (q.s < 1 || q.s > this.END) return false; if (q.d < 17) return true; return F.some(({ b, f }) => { const o = f.P(0, 0), dx = x - o[0], dz = z - o[1], u = -dx * f.nz * f.s + dz * f.nx * f.s, v = dx * f.nx + dz * f.nz; return u > b.u0 - 2 + k && u < b.u1 + 2 - k && v > 3 && v < b.o1 + 4 - k; }); };
    const sudut = (b) => { const c = Math.cos(b[6]), n = Math.sin(b[6]); return [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b[0] + i * b[3] * 0.42 * c + j * b[4] * 0.42 * n, b[2] - i * b[3] * 0.42 * n + j * b[4] * 0.42 * c]); };
    D.buildings = D.buildings.filter((b) => !di(b[0], b[2]) || !sudut(b).some((p) => dlm(p[0], p[1])));
    D.buildings.forEach((b) => { if (di(b[0], b[2]) && this.at(b[0], b[2]).d < 90) b[1] = W.terrainH(b[0], b[2]); });
    D.real = Object.assign({}, D.real, { polys: D.real.polys.filter((q) => { let n = 0, m = 0, x = 0, z = 0; for (let i = 3; i + 1 < q.length; i += 2) { const j = i + 3 < q.length ? i + 2 : 3, ax = q[i] / 10, az = q[i + 1] / 10, bx = q[j] / 10, bz = q[j + 1] / 10, k = di(ax, az) ? Math.ceil(Math.hypot(bx - ax, bz - az) / 4) : 0; for (let e = 1; e < k; e++) if (dlm(ax + (bx - ax) * e / k, az + (bz - az) * e / k, 6)) return false; n++; x += q[i] / 10; z += q[i + 1] / 10; if (dlm(q[i] / 10, q[i + 1] / 10)) m++; } return !(m > n * 0.2 || dlm(x / n, z / n)); }), signs: D.real.signs.filter((q) => { if (!di(q[0], q[2])) return true; const n = this.at(q[0], q[2]); return !(n.s > 1 && n.s < this.END && n.d < 48); }) });
    // ---- tepi jalan yang tidak terpotong jalan samping
    this.side = {}; [1, -1].forEach((sd) => { const o = []; let st = null; for (let q = 1; q <= this.END; q++) { const g = ![4.2, 7, 10, 13].some((e) => { const p = this.fr(sd, q).P(0, e); return this.other(p[0], p[1], 0.6); }); if (g && st == null) st = q; if ((!g || q + 1 > this.END) && st != null) { if (q - st > 5) o.push([st, q - 1]); st = null; } } this.side[sd] = o; });
    this.muka = (sd, q) => { let o = null; this.B.forEach((b) => { if (b.s === sd && q > b.z + b.u0 - 0.6 && q < b.z + b.u1 + 0.6) o = Math.max(o || 0, b.o0); }); return o; };
    // ---- pohon peneduh besar; ruko di ujung timur utara hampir tanpa pohon
    this.petak = []; const R = U.rng(83), G = [[1, 34], [1, 54], [1, 88], [1, 146], [1, 190], [1, 222], [1, 238], [-1, 55], [-1, 78], [-1, 172], [-1, 194], [-1, 277], [-1, 290], [1, 290]], gerbang = (sd, q) => G.some(([a, b]) => a === sd && Math.abs(q - b) < 4.6);
    [1, -1].forEach((sd) => this.side[sd].forEach(([a, b]) => { for (let q = a + 4 + R() * 3; q < b - 4; q += (sd > 0 && q > 300 ? 27 : 11.5) + R() * 5) { if (gerbang(sd, q)) { q -= 7; continue; } const p = this.fr(sd, q).P(0, 7.35), kecil = sd > 0 && q > 140 && q < 198; this.petak.push([sd, q]); D.trees.push([p[0], this.fr(sd, q).y + 0.15, p[1], 0, kecil ? 0.55 + R() * 0.12 : 1.1 + R() * 0.65]); } }));
    const tr = (sd, q, o, k, palm) => { const f = this.fr(sd, q), p = f.P(0, o); if (!this.other(p[0], p[1], 1.5)) D.trees.push([p[0], W.terrainH(p[0], p[1]) - 0.05, p[1], palm ? 1 : 0, k]); };
    for (let q = 88; q < 137; q += 6.5) { tr(1, q, 12.6 + (q % 3), 0.7 + (q % 4) * 0.08); if (q % 13 < 7) tr(1, q + 3, 19, 0.85); }
    [[-1, 12, 13.5, 0.9], [-1, 26, 14.5, 0.8], [-1, 43, 13.8, 0.9], [-1, 106, 14, 1.2], [-1, 117, 17, 1], [-1, 129, 14, 1.3], [-1, 145, 13.8, 0.8], [-1, 157, 14, 0.7, 1], [-1, 168, 13.6, 0.8], [1, 64, 15, 0.8], [1, 212.5, 14, 0.8]].forEach((e) => tr(...e));

    // ---- penghalang
    const O = [], box = (sd, q, u0, u1, o0, o1) => { const f = this.fr(sd, q), c = f.P((u0 + u1) / 2, (o0 + o1) / 2); O.push({ x: c[0], z: c[1], hw: (o1 - o0) / 2, hd: (u1 - u0) / 2, c: Math.cos(f.r), s: Math.sin(f.r) }); };
    this.B.forEach((b) => { box(b.s, b.z, b.u0, b.u1, b.o0, b.o1); if (b.t === 'rumah') box(b.s, b.z, b.u0 + 0.4, b.u0 + (b.u1 - b.u0) * 0.65, 9.95, 10.3); });
    this.PAGAR = [[1, 84, 138, 'gereja'], [-1, 4, 50, 'smp'], [-1, 99, 137, 'mural'], [-1, 140, 167, 'hijau']].filter(([sd, a, b]) => this.side[sd].some(([p, q]) => a >= p - 1 && b <= q + 1));
    this.PAGAR.forEach(([sd, a, b]) => { for (let q = a; q < b - 0.1; q += 12) { const e = Math.min(b, q + 12); box(sd, (q + e) / 2, (q - e) / 2, (e - q) / 2, 9.9, 10.3); } });
    this.CARS = [[1, 34, 17, 1, 0], [1, 38, 16.6, 1, 1], [1, 47, 17, 1, 0], [1, 51, 16.8, 1, 1], [1, 158, 13.2, 1, 0], [1, 162, 13, 1, 1], [1, 175, 13.2, 1, 1], [1, 179, 13, 1, 0], [1, 222, 15.8, 1, 1], [1, 226, 15.6, 1, 0], [1, 235, 15.7, 1, 0], [1, 330, 8.1, 0, 1], [1, 357, 8.1, 0, 0], [-1, 300, 8.1, 0, 1], [-1, 330, 8.1, 0, 0], [-1, 350, 8.1, 0, 1], [-1, 374, 8.1, 0, 0], [-1, 334, 11.4, 1, 1]].map((c, i) => [...c, i * 5 % 9]);
    this.CARS = this.CARS.filter(([sd, q, o]) => { const p = this.fr(sd, q).P(0, o); return !this.other(p[0], p[1], 2.4) && !this.petak.some((k) => k[0] === sd && o < 10 && Math.abs(k[1] - q) < 3.6); }); this.CARS.forEach(([sd, q, o, x]) => (x ? box(sd, q, -0.85, 0.85, o - 2, o + 2) : box(sd, q, -2, 2, o - 0.85, o + 0.85)));
    return O;
  },
  halamanDalam() { return false; },
  beraspal(sd, s) { return sd > 0 ? !(s > 84 && s < 140) : s > 208 || (s > 60 && s < 98); },

  build(W, scene, dark, shadows, night, tint) {
    if (!this.on) return;
    const kit = Nyata.Langsep._kit(W, dark, shadows, night, tint, 'kawit'), { R, Q, job, tools, S, low } = kit, di = this._di(job), uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const NM = [['PUSAT BUAH KAWI', '#f2f2ee', '#1f7a45'], ['APOTEK SEHAT KAWI', '#24459a', '#ffffff'], ['BANK CIPTA ARTHA', '#e9ebee', '#1c4fa0'], ['SEKOLAH MENENGAH', '#1f56a8', '#ffffff'], ['KLINIK GIGI SENYUM', '#e8f2ee', '#1c7d78'], ['KOPI SUDUT KAWI', '#e7dcc0', '#4a2f20'], ['AYAM KEJU LUMER', '#c8501f', '#ffe9a8'], ['MINI MART 24', '#f0f0ec', '#c4283a'], ['KAWI PLAZA', '#e8ebec', '#2b4f8c'], ['SD KAWI CERIA', '#1746b8', '#ffd84a'], ['ROTI KAMPUNG', '#8a4a2a', '#fff0d0'], ['KARPET & GORDEN ABADI', '#e9e7e2', '#a8231f'], ['OLEH-OLEH MAS', '#a83a2a', '#ffe08a'], ['OPTIK TERANG', '#1f7a45', '#ffffff'], ['BAKMI JOGO', '#b5331f', '#ffffff'], ['STUDIO FOTO CERAH', '#2b5f9c', '#ffffff'], ['BURGER BARA', '#232427', '#f2972e'], ['SALON AYU', '#7a3a6a', '#ffffff'], ['KANTOR KEHUTANAN', '#2f5a3a', '#f0e6b8'], ['SOTO LOMBOK 88', '#c4283a', '#ffe9b0']];
    const A = this._alat(kit, W, night, NM), { papan, pagar, semak, baris, totem, kl } = A;
    Object.assign(S, {
      apotek(t, b, f, D) { // panel biru berlubang-lubang di atas etalase lebar, pelataran parkir
        const o = b.o0, B1 = '#24459a'; t.walls(b, b.h, '#e9ebec'); t.datar(b, b.h, '#e9ebec', 0.4); t.face(kl(), b.u0 + 0.6, b.u1 - 0.6, 0.05, 2.9, o - 0.03, '#ffffff'); for (let u = b.u0 + 0.6; u <= b.u1; u += 2.8) t.box('so', u - 0.06, u + 0.06, 0.05, 2.9, o - 0.12, o, '#e4e6e7');
        t.box('so', b.u0 - 0.4, b.u1 + 0.4, 3.1, b.h + 0.5, o - 1.6, o, B1); const w = low ? 1.4 : 0.8; for (let u = b.u0; u < b.u1 - w; u += w) for (let h = 3.4, i = 0; h < b.h; h += w * 0.8, i++) if (!(u > -8 && u < 7 && h > 3.8 && h < 5.6) && (Math.round(u / w) + i) % 2) t.face('so', u + w * 0.2, u + w * 0.75, h, h + w * 0.5, o - 1.62, '#4b74c8'); papan(t, f, b.k, -7.6, 7.6, 4.1, 5.6, o - 1.64);
        [b.u0, b.u1].forEach((u) => t.cyl('so', u, o - 1.4, -0.4, 3.1, 0.12, 0.12, '#dfe2e4', 8)); totem(t, f, -13, 8.9, b.k, B1, 7); for (let u = -14; u < 14; u += 2.9) t.box('so', u - 0.05, u + 0.05, 0.12, 0.135, 14, 19, '#dcdad2'); baris(D, f, 6, 14, 9.4, 0.8, 0); },
      gereja(t, b, f, D) { // gedung ibadah putih dua lantai beratap genteng, menara kecil, halaman rindang
        const o = b.o0; t.walls(b, b.h, b.c); t.hip(b.u0, b.u1, b.o0, b.o1, b.h, 4.6, 1.1, b.r); t.sides(b, 2, 3.8, '#8f8a80'); for (let i = 0; i < 9; i++) { const u = b.u0 + (b.u1 - b.u0) * (i + 0.5) / 9; if (Math.abs(u) < 3.4) continue; t.win(u, 0.9, 2.2, 1.9, o, '#7d776c', 3); t.win(u, 4.7, 2.2, 1.9, o, '#7d776c', 3); }
        t.box('pl', -4, 4, -0.5, 11.4, o - 2.4, o, '#f2f0ea'); t.hip(-4, 4, o - 2.4, o + 5.6, 11.4, 3.6, 0.6, b.r); t.face('so', -1.4, 1.4, 0, 3, o - 2.44, '#5b4232'); t.box('so', -0.16, 0.16, 6.2, 9.8, o - 2.52, o - 2.4, '#6b4a34'); t.box('so', -1.05, 1.05, 8.4, 8.72, o - 2.52, o - 2.4, '#6b4a34'); t.box('pl', b.u0, b.u1, 3.9, 4.15, o - 1.2, o, '#dcd8cc'); t.flat('gr', b.u0, -2.5, 10.4, o - 1.5, 0.13, '#f4ffe4'); t.flat('gr', 2.5, b.u1, 10.4, o - 1.5, 0.13, '#f4ffe4'); baris(D, f, b.u0 + 1, -3.4, 11.1, 0.9, (u) => (u * 5 % 7 < 2 ? 1 : 0)); baris(D, f, 3.4, b.u1 - 1, 11.1, 0.9, 0); },
      *kacabiru(t, b, f, D) { // gedung bank tiga lantai: dinding kelabu muda bernat, bidang kaca biru besar
        const o = b.o0, H = b.h, c = '#dfe2e3'; t.walls(b, H, c); t.datar(b, H, c, 0.8); t.sides(b, 3, 4.5, '#8f9aa5'); for (let h = 4.4; h < H; h += 1.6) t.box('so', b.u0, b.u1, h, h + 0.05, o - 0.04, o, '#b9bfc3'); yield;
        const kaca = (a, e, h0, h1, d) => { t.box('so', a, e, h0, h1, o - d, o + 0.5, '#2f66b8'); const n = Math.round((e - a) / 1.8), m = Math.round((h1 - h0) / 1.7); for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) t.face(night && R() < 0.4 ? 'ke' : 'so', a + (e - a) * i / n, a + (e - a) * (i + 1) / n, h0 + (h1 - h0) * k / m, h0 + (h1 - h0) * (k + 1) / m, o - d - 0.02, ['#2c62b4', '#3c78c8', '#5a93d8', '#79abe2'][Math.min(3, Math.floor(k / m * 3 + (i * 7 + k * 3) % 5 * 0.22))]); for (let u = a; u <= e + 0.01; u += (e - a) / Math.round((e - a) / 1.8)) t.box('so', u - 0.04, u + 0.04, h0, h1, o - d - 0.06, o - d, '#3f74bd'); for (let h = h0; h <= h1 + 0.01; h += (h1 - h0) / Math.round((h1 - h0) / 1.7)) t.box('so', a, e, h - 0.04, h + 0.04, o - d - 0.06, o - d, '#3f74bd'); };
        kaca(-22, -4, 5.4, 13, 0.5); kaca(-0.5, 2.8, 5, 13.4, 0.4); yield; kaca(6, 12, 0.3, H + 1.6, 1.4); kaca(14.5, 24.5, 6, 12.4, 0.5); yield;
        t.box('so', 5.6, 12.4, H + 1.6, H + 2, o - 1.6, o + 0.8, '#c3c8cb'); t.face('so', b.u0 + 1, 5.4, 0.05, 3.4, o - 0.03, '#4b4f54'); t.face(kl(), 13, 25, 0.05, 3.4, o - 0.04, '#ffffff'); for (let u = b.u0 + 1; u <= b.u1; u += 5) t.box('pl', u - 0.3, u + 0.3, -0.6, 3.8, o - 0.7, o, c); t.box('so', b.u0, b.u1, 3.6, 4.2, o - 1.8, o, '#c9ced1'); papan(t, f, b.k, 14.6, 24.4, 12.7, 14.2, o - 0.06); papan(t, f, b.k, -9, 3, 3.62, 4.18, o - 1.82);
        t.box('pl', -24.5, -20.5, -0.4, 2.9, 8.7, 11.4, '#e6e8e8'); t.face(kl(), -23.9, -21.1, 1, 2.3, 8.68, '#ffffff'); t.box('so', -24.9, -20.1, 2.9, 3.15, 8.3, 11.8, '#6c7379'); totem(t, f, 23.5, 8.8, b.k, '#1c4fa0', 6.6); baris(D, f, -17, 3, 9.3, 0.9, 0); baris(D, f, 13, 21, 9.3, 0.9, 0); },
      plaza(t, b, f, D) { // deretan gerai rendah dengan papan totem tinggi
        const o = b.o0; t.walls(b, b.h, '#b9bdc0'); t.datar(b, b.h, '#aeb3b6', 0.5); t.sides(b, 1, 4, '#7f868b'); [[-14, -5, '#d8dbdc', 6], [-5, 4, '#b8231f', 16], [4, 14, '#cfd3d4', 7]].forEach(([a, e, c, k], i) => { t.face(kl(), a + 0.4, e - 0.4, 0.05, 2.9, o - 0.03, '#ffffff'); for (let u = a + 0.4; u < e; u += 2.05) t.box('so', u - 0.05, u + 0.05, 0.05, 2.9, o - 0.1, o, '#33373b'); t.box('so', a, e, 3.1, b.h + (i === 1 ? 1.1 : 0.2), o - 0.8, o, c); papan(t, f, k, a + 0.9, e - 0.9, 3.8, 5, o - 0.82); });
        t.box('so', b.u0, b.u1, 2.9, 3.1, o - 3, o, '#54595e'); for (let u = b.u0 + 0.3; u <= b.u1; u += 6.8) t.cyl('so', u, o - 2.8, -0.4, 2.9, 0.08, 0.08, '#c9cdcf', 7);
        [-1.3, 1.3].forEach((q) => t.cyl('so', -11 + q, 8.8, -0.5, 11, 0.16, 0.16, '#a5abaf', 8)); t.box('so', -13, -9, 4.6, 11.2, 8.6, 9, '#dfe3e5'); [8.58, 9.02].forEach((q) => { [8, 6, 16, 7].forEach((k, i) => papan(t, f, k, -12.8, -9.2, 9.7 - i * 1.55, 10.9 - i * 1.55, q)); }); baris(D, f, -7, 6, 9.4, 0.8, 0); },
      ruko3(t, b, f) { // tiga ruko putih bertingkat tiga dengan papan nama lebar
        const o = b.o0, n = 3, w = (b.u1 - b.u0) / n; t.walls(b, b.h, b.c); t.datar(b, b.h, b.c, 0.6); t.sides(b, 3, 3.7, '#8c9195'); for (let i = 0; i < n; i++) { const a = b.u0 + w * i, e = a + w, k = b.k[i]; if (i === 1) t.face('ro', a + 0.4, e - 0.4, 0.05, 2.7, o - 0.03, '#cfd6da'); else { t.face(kl(), a + 0.4, e - 0.4, 0.05, 2.7, o - 0.03, '#ffffff'); [a + 0.4, (a + e) / 2, e - 0.4].forEach((u) => t.box('so', u - 0.05, u + 0.05, 0.05, 2.7, o - 0.1, o, '#d6d8d9')); } t.box('so', a + 0.1, e - 0.1, 2.9, 4.4, o - 0.6, o, ['#1c7d78', '#1f7a45', '#7a3a6a'][i]); papan(t, f, k, a + 0.3, e - 0.3, 3.05, 4.25, o - 0.62); t.box('so', a + 0.3, e - 0.3, 4.9, 7, o - 0.25, o, ['#e8f2ee', '#2f73b5', '#f0e4ec'][i]); papan(t, f, k, a + 0.6, e - 0.6, 5.3, 6.6, o - 0.27); t.face(kl(), a + 0.5, e - 0.5, 8, 10.2, o - 0.03, '#c8d4da'); for (let u = a + 0.5; u <= e; u += (w - 1) / 4) t.box('so', u - 0.04, u + 0.04, 8, 10.2, o - 0.1, o, '#5e666c'); t.box('pl', a - 0.15, a + 0.15, -0.5, b.h, o - 0.35, o, b.c); } t.box('so', b.u0, b.u1, 7.4, 7.6, o - 0.5, o, '#c5cacc'); t.box('so', b.u0, b.u1, 2.7, 2.86, o - 2.2, o, '#9aa1a5'); },
      smp(t, b, f, D) { // sekolah dua lantai krem berselasar, kolom biru
        const o = b.o0, c = b.c, j = '#2b67b8'; t.walls(b, b.h, c); t.hip(b.u0, b.u1, b.o0 - 2.4, b.o1, b.h, 3.2, 0.7, b.r); t.box('pl', b.u0, b.u1, 3.45, 3.75, o - 2.4, o, '#d8d2be'); t.box('pl', b.u0, b.u1, 3.75, 4.7, o - 2.4, o - 2.25, '#d9b98f'); t.box('pl', b.u0, b.u1, b.h - 0.5, b.h, o - 2.4, o - 2.2, j); for (let u = b.u0 + 0.2; u <= b.u1; u += 3.85) t.box('pl', u - 0.2, u + 0.2, -0.5, b.h - 0.4, o - 2.45, o - 2.1, j); for (let i = 0; i < 14; i++) { const u = b.u0 + 2.1 + i * 3.85; [0, 3.75].forEach((h) => { if (i % 4 === 3) t.face('so', u - 0.55, u + 0.55, h + 0.02, h + 2.3, o - 0.03, '#2f5f9f'); else t.win(u, h + 1, 2.5, 1.5, o, '#2f5f9f', 4); }); } t.box('pv', b.u0, b.u1, -0.5, 0.1, o - 2.7, o, '#a9a49a'); t.flat('pv', b.u0, b.u1, 10.4, o - 2.7, 0.1, '#a39d92'); },
      birumuda(t, b, f) { // gedung biru-putih dua lantai menempel trotoar, gerbang besi biru
        const o = b.o0, j = '#2c62c4'; t.walls(b, b.h, b.c); t.datar(b, b.h, b.c, 0.5); t.sides(b, 2, 3.8, j); t.box('so', b.u0, b.u1, 3.5, 4.1, o - 0.16, o, j); t.box('so', b.u0, b.u1, -0.4, 0.9, o - 0.06, o, j); t.box('so', b.u0, b.u1, b.h - 0.3, b.h + 0.55, o - 0.14, o, j); [-11, -6.4, 6, 9.6].forEach((u) => { t.win(u, 4.9, 1.9, 1.5, o, '#6b4634', 2); t.win(u, 1.3, 1.9, 1.5, o, '#6b4634', 2); }); t.win(0, 4.7, 4.6, 1.9, o, '#6b4634', 4); t.face('ro', -4.4, 3.6, 0, 3.2, o - 0.05, '#3d78e0'); t.hip(-5, 4.2, o - 1.5, o - 0.1, 3.3, 0.5, 0.1, '#5a79a8'); },
      hijau(t, b, f, D) { // kantor hijau muda dua lantai, tritisan hijau tua
        const o = b.o0; t.walls(b, b.h, b.c); t.hip(b.u0, b.u1, b.o0, b.o1, b.h, 2.8, 1.1, b.r); t.sides(b, 2, 3.2, '#3d6a48'); for (let i = 0; i < 9; i++) { const u = b.u0 + (b.u1 - b.u0) * (i + 0.5) / 9; t.win(u, 3.9, 2.3, 1.5, o, '#e8eee2', 3); if (i === 4) { t.face(kl(), u - 1.4, u + 1.4, 0, 2.5, o - 0.04, '#ffffff'); t.box('so', u - 2.4, u + 2.4, 2.7, 2.95, o - 3, o, '#2f5a3a'); [-2.2, 2.2].forEach((q) => t.box('pl', u + q - 0.16, u + q + 0.16, -0.4, 2.7, o - 2.9, o - 2.6, '#e8eee2')); } else t.win(u, 0.8, 2.3, 1.6, o, '#e8eee2', 3); } Q('so', t.v(b.u0, 2.9, o - 1.5), t.v(b.u1, 2.9, o - 1.5), t.v(b.u1, 3.4, o), t.v(b.u0, 3.4, o), uv, '#2f5a3a'); t.box('br', b.u0, b.u1, -0.5, 0.75, o - 0.1, o, '#d08a72'); papan(t, f, b.k, -16, -6, 1.1, 1.75, 9.86); t.flat('gr', b.u0, b.u1 - 9, 10.4, o - 3.2, 0.13, '#f4ffe4'); baris(D, f, -17, 7, 11.2, 0.85, (u) => (u * 3 % 5 < 1.5 ? 2 : 0)); },
      sudut(t, b, f, D) { // kedai sudut: bawah putih berkaca, atas selubung kaca gelap berkolom cokelat
        const o = b.o0; t.walls(b, b.h, '#dedbd3'); t.datar(b, b.h, '#4a4038', 0.3); t.face(kl(), b.u0 + 0.6, b.u1 - 0.6, 0.5, 2.8, o - 0.03, '#ffffff'); for (let u = b.u0 + 0.6; u <= b.u1; u += 2.97) t.box('so', u - 0.07, u + 0.07, 0.4, 2.9, o - 0.12, o, '#e9e6de'); t.box('ka', b.u0 - 0.7, b.u1 + 0.7, 3.7, 6.5, o - 1.8, o + 0.2, '#cfd6d4'); for (let u = b.u0 - 0.7; u <= b.u1 + 0.75; u += 2.04) t.box('so', u - 0.12, u + 0.12, 3.4, 6.8, o - 1.98, o - 1.8, '#5b4636'); t.box('so', b.u0 - 0.9, b.u1 + 0.9, 3.2, 3.7, o - 2, o, '#3d332b'); t.box('so', b.u0 - 0.9, b.u1 + 0.9, 6.5, 6.95, o - 2.1, o, '#3d332b'); papan(t, f, b.k, -4.6, 4.6, 2.3, 3.15, o - 1.3); t.box('so', -4.7, 4.7, 2.25, 3.2, o - 1.28, o - 1.2, '#4a2f20'); t.box('br', b.u0, b.u1, -0.4, 0.25, o - 2.6, o, '#c98a70'); baris(D, f, -8, 8, 10.4, 1, 0); },
      panel(t, b, f) { // sekolah berpanel biru: bingkai beton, bintang delapan kuning di atas gerbang
        const o = b.o0, H = b.h, j = '#1746b8', g = '#a3a7a9'; t.walls(b, H, '#c9cccd'); t.datar(b, H, g, 0.5); t.sides(b, 3, 3.3, '#5d6a86'); [[b.u0, -6.6], [-6, 5.4], [6, b.u1]].forEach(([a, e], q) => { t.box('so', a, e, 4.3, H, o - 0.55, o, j); for (let u = a; u <= e; u += 1.9) t.box('so', u - 0.025, u + 0.025, 4.3, H, o - 0.58, o - 0.55, '#0f3590'); [6.3, 8.2].forEach((h) => t.box('so', a, e, h, h + 0.05, o - 0.58, o - 0.55, '#0f3590')); if (q !== 1) { t.box('so', a, e, 0.05, 3.7, o - 0.4, o, j); for (let u = a + 1.9; u < e; u += 1.9) t.box('so', u - 0.025, u + 0.025, 0.05, 3.7, o - 0.43, o - 0.4, '#0f3590'); } });
        [b.u0, -6.3, 5.7, b.u1].forEach((u) => t.box('pl', u - 0.4, u + 0.4, -0.5, H + 0.5, o - 0.9, o, g)); t.box('pl', b.u0, b.u1, 3.7, 4.3, o - 1.4, o, g); t.face('so', -5.8, 5.2, 0, 3.6, o - 0.04, '#2a2d33'); t.face('pg', -5.8, 5.2, 0, 2.2, o - 0.6, '#b9bec2'); t.box('so', -5.8, 5.2, 0, 0.9, o - 0.62, o - 0.58, '#d5d9db'); t.win(11, 1.5, 3.4, 1.3, o - 0.42, '#1b2c5c', 3); [-11.5, 8.6].forEach((u) => t.win(u, 5.2, 1.6, 3, o - 0.6, '#c3c8cc', 2));
        const n = 16, p = (i, r) => { const a = i / n * 6.28319 + 0.3927, q = r * (i % 2 ? 0.8 : 1); return t.v(-0.4 + Math.cos(a) * q, 7.6 + Math.sin(a) * q, o - 0.66); }; for (let i = 0; i < n; i++) Q('so', p(i, 2), p(i + 1, 2), p(i + 1, 1.68), p(i, 1.68), uv, '#e8b92a'); for (let i = 0; i < n; i++) Q('so', p(i, 0.95), p(i + 1, 0.95), t.v(-0.4, 7.6, o - 0.66), t.v(-0.4, 7.6, o - 0.66), uv, '#f0f2f4'); [-2.1, 1.3].forEach((u) => t.box('so', u - 0.14, u + 0.14, 4.3, 6.4, o - 0.68, o - 0.55, '#e8b92a')); papan(t, f, b.k, -4.4, 3.6, 4.42, 5.15, o - 0.72); },
      kanopi(t, b, f) { // ruko kelabu: rangka miring besar, kanopi hitam, pilar merah
        const o = b.o0; t.walls(b, b.h, '#c7cbcd'); t.datar(b, b.h, '#b5babc', 0.4); t.sides(b, 2, 4, '#7d8488'); t.face(kl(), b.u0 + 0.5, b.u1 - 0.5, 4.3, 7.6, o - 0.03, '#d6e2e6'); for (let u = b.u0 + 0.5; u <= b.u1; u += 2.94) t.box('so', u - 0.06, u + 0.06, 4.3, 7.6, o - 0.14, o, '#e4e6e7'); Q('so', t.v(b.u0, 7.7, o - 1.9), t.v(b.u1, 9.7, o - 1.9), t.v(b.u1, 8.7, o - 1.9), t.v(b.u0, 6.8, o - 1.9), uv, '#6f767b'); Q('so', t.v(b.u0, 7.7, o - 1.9), t.v(b.u1, 9.7, o - 1.9), t.v(b.u1, 9.7, o), t.v(b.u0, 7.7, o), uv, '#858c90'); [b.u0 + 0.2, 0, b.u1 - 0.2].forEach((u) => t.box('so', u - 0.14, u + 0.14, -0.4, 8, o - 1.9, o - 1.6, '#767d82')); t.box('so', b.u0, 4, 2.8, 3.1, o - 3.4, o, '#25272a'); t.box('so', 4, b.u1, 3, 4, o - 1.7, o, '#e2e4e5'); t.face('so', b.u0 + 0.4, 3.8, 0.02, 2.75, o - 0.03, '#26282b'); for (let u = b.u0 + 1; u < 3.6; u += 3.6) t.face(kl(), u, u + 2.9, 0.1, 2.6, o - 0.06, '#ffffff'); t.box('so', 4.2, 5.4, -0.4, 3, o - 0.6, o, '#b8231f'); t.face('ro', 5.5, b.u1 - 0.3, 0.05, 2.9, o - 0.05, '#c62a24'); t.box('so', -5, 1.6, 3.15, 4.2, o - 2.1, o - 1.95, '#e9e7e2'); papan(t, f, b.k, -4.8, 1.4, 3.25, 4.1, o - 2.12); },
    });
    this._dasar(kit, A, W);

    // ===== pagar & tembok tepi jalan
    const tepi = (sd, a, b, st, fn) => { for (let q = a; q < b - 0.1; q += st) { const e = Math.min(b, q + st), m = (q + e) / 2; di(sd, m, (D) => { const f = this.fr(sd, m), t = tools(f); fn(t, (e - q) / 2, f, D, m); }, 9, 10); } };
    this.PAGAR.forEach(([sd, a, b, j]) => {
      if (j === 'gereja') tepi(sd, a, b, 6, (t, w, f, D) => { t.box('st', -w, w, -0.5, 0.5, 9.95, 10.25, '#7b7d76'); t.face('pg', -w, w, 0.5, 2, 10.1, '#3f6b45'); [-w, 0].forEach((u) => t.box('so', u - 0.07, u + 0.07, 0.4, 2.15, 10.02, 10.18, '#3f6b45')); baris(D, f, -w + 0.4, w - 0.3, 9.2, 0.75, 0); });
      else if (j === 'smp') tepi(sd, a, b, 6, (t, w, f, D, m) => { const c = '#9fc7dc', B1 = '#2b67b8'; t.box('st', -w, w, -0.5, 0.55, 9.95, 10.3, '#55534c'); t.box('pl', -w, w, 0.55, 0.85, 10, 10.24, c); t.box('pl', -w, w, 1.95, 2.2, 10, 10.24, c); for (let i = 0; i < 4; i++) { const u = -w + w * 2 * i / 4, e = w * 2 / 4; t.box('pl', u - 0.12, u + 0.12, 0.5, 2.25, 9.97, 10.27, i % 2 ? c : B1); if (i % 2) t.box('so', u + 0.3, u + e - 0.3, 0.9, 1.9, 10.05, 10.15, B1); else t.face('pg', u + 0.12, u + e - 0.12, 0.85, 1.95, 10.1, '#dbe7ee'); } baris(D, f, -w + 0.4, w - 0.4, 9.3, 0.7, (u) => (Math.round(u + m) % 4 ? 0 : 1)); });
      else if (j === 'mural') tepi(sd, a, b, 6, (t, w) => { t.box('pl', -w, w, -0.5, 2.3, 9.95, 10.2, '#6d8296'); t.box('pl', -w, w, 2.3, 2.42, 9.88, 10.27, '#a9b3ba'); for (let i = 0; i < (low ? 2 : 5); i++) { const u = -w + 0.8 + R() * (w * 2 - 1.6), h = 0.7 + R() * 1, r = 0.22 + R() * 0.34, c = ['#d9b23a', '#c8553d', '#e6e2d6', '#3f6f8f', '#4d8a63'][Math.floor(R() * 5)]; for (let k = 0; k < 6; k++) { const a1 = k * 1.0472, p = (g, q) => t.v(u + Math.cos(g) * q, h + Math.sin(g) * q, 9.93); Q('so', p(a1, r * 0.25), p(a1 + 0.35, r), p(a1 + 0.7, r), p(a1 + 1, r * 0.25), uv, c); } } Q('so', t.v(-w, 0.35, 9.935), t.v(w, 0.35 + R() * 0.3, 9.935), t.v(w, 0.6 + R() * 0.3, 9.935), t.v(-w, 0.55, 9.935), uv, '#9fc0d0'); });
      else tepi(sd, a, b, 6, (t, w) => { t.box('pl', -w, w, -0.5, 1.05, 9.95, 10.2, '#dfe0d4'); t.box('so', -w, w, 1.05, 1.15, 9.9, 10.25, '#8f9a86'); t.box('pl', -w - 0.18, -w + 0.18, -0.5, 1.4, 9.86, 10.28, '#dfe0d4'); });
    });
    // ===== trotoar belang di depan kantor hijau, tempat sampah hijau
    tepi(-1, 140, 176, 6, (t, w) => { for (let u = -w; u < w - 0.1; u += 1.5) t.flat('so', u, u + 0.75, 4.3, 4.95, 0.262, '#e2e2dc'); });
    di(-1, 138.5, () => { const t = tools(this.fr(-1, 138.5)); [-0.8, 0.5].forEach((u) => { t.box('so', u, u + 0.9, 0.15, 1.35, 8.9, 9.7, '#2f7a4a'); t.box('so', u - 0.04, u + 0.94, 1.35, 1.45, 8.85, 9.75, '#245f39'); }); }, 4);
    // ===== penyeberangan di depan sekolah
    { const s = 290, p = Nyata.Ijen.pt(this.C, s); job(p[0], p[2], () => { const f = this.fr(1, s), t = tools(f); for (let o = -4.3; o < 3.3; o += 0.95) t.flat('so', -2, 2, o, o + 0.5, 0.15, '#dcdcd6'); }, 9); }
    // ===== gerobak & tenda kaki lima
    [[1, 29, '#d9702a', '#f0e2c0'], [1, 32.5, '#c23a2c', '#e8c23a'], [-1, 229.5, '#2f6da3', '#e8e4d4'], [-1, 258.5, '#3a8a55', '#d9a62e'], [-1, 292.5, '#2f6da3', '#c2382c'], [1, 304.5, '#b5331f', '#e9e4d4']].forEach(([sd, s, pay, c]) => { if (this.petak.some((k) => k[0] === sd && Math.abs(k[1] - s) < 2.8)) return; di(sd, s, () => { const t = tools(this.fr(sd, s)), o = 9; t.box('so', -1.1, 1.1, 0.5, 1.15, o - 0.45, o + 0.45, c); t.box('ka', -1, 1, 1.15, 1.75, o - 0.38, o + 0.38, '#ffffff'); Q('so', t.v(-1.6, 2.15, o - 1.4), t.v(1.6, 2.15, o - 1.4), t.v(1.6, 2.7, o + 1.4), t.v(-1.6, 2.7, o + 1.4), uv, pay); [-1.45, 1.45].forEach((u) => [o - 1.3, o + 1.3].forEach((q) => t.cyl('so', u, q, 0, 2.3, 0.03, 0.03, '#c9cbcb', 5))); }, 5); });
    this._selesai(kit, A, W, dark, night); this._parkir(kit, W, scene, shadows);
  },
});
