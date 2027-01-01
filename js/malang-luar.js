/* =========================================================================
   KOTA MALANG DI LUAR PETA AWAL
   Peta awal (4,8 × 7,5 km) selalu dimuat lebih dulu supaya game cepat bisa dimainkan. Sesudah itu
   berkas malang-luar-data.js diunduh dan sisa kota (±14 × 16 km, sampai batas administratif) disambungkan
   sedikit demi sedikit: medan, jalan, bangunan, sungai, rel, lalu lintas, GPS, dan peta. Datanya disimpan padat;
   isi tiap petak baru dibentuk ketika didatangi, sama seperti kota bagian dalam.
   Data dibuat oleh alat-malang/luas.js.
   ========================================================================= */
const Luar = {
  N: 67256, /*N*/ on: false,
  K: (() => { const K = new Int8Array(128); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, i) => { K[c.charCodeAt(0)] = i; }); return K; })(),
  // huruf → bilangan bulat (sel = bernilai selisih), dicicil
  *dec(s, sel) {
    const K = this.K; let n = 0; for (let i = 0; i < s.length; i++) if (K[s.charCodeAt(i)] < 32) n++; yield;
    const o = new Int32Array(n); let j = 0, v = 0, m = 1, p = 0;
    for (let i = 0; i < s.length; i++) { const d = K[s.charCodeAt(i)]; v += (d & 31) * m; if (d & 32) m *= 32; else { const x = v % 2 ? -(v + 1) / 2 : v / 2; p = sel ? p + x : x; o[j++] = p; v = 0; m = 1; } if (i % 50000 === 49999) yield; }
    return o;
  },
  *garis(G, ks) {
    const n = yield* this.dec(G[0]), C = [], aw = ks.map(() => 0), L = []; for (const s of G.slice(1)) C.push(yield* this.dec(s)); let i = 0;
    for (let a = 0; a < n.length; a++) { const p = new Array(n[a] * ks.length), pr = aw.slice(); for (let q = 0; q < n[a]; q++, i++) for (let e = 0; e < ks.length; e++) { pr[e] += C[e][i]; if (!q) aw[e] = pr[e]; p[q * ks.length + e] = pr[e] / ks[e]; } L.push(p); if (a % 700 === 699) yield; }
    return L;
  },
  key: (x, z, S) => Math.floor(x / S) * 100003 + Math.floor(z / S),

  *pasang() {
    const P = window.MALANG_LUAR, W = MalangWorld, D = W.D; if (!P || this.on || !D.real) return; window.MALANG_LUAR = null; this.W = W;
    // ---- medan: kisi besar yang memuat peta awal di tengahnya
    const [X0, Z0, ST, nx, nz, ai, aj] = P.T, T0 = W.T, hd = yield* this.dec(P.h), h = new Float32Array(nx * nz), H = new Int32Array(nx * nz);
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const k = j * nx + i, a = i ? H[k - 1] : j ? H[k - nx] : 0, b = i && j ? H[k - nx] - H[k - nx - 1] : 0; H[k] = hd[k] + a + b; h[k] = H[k] / 10; } if (j % 40 === 39) yield; }
    for (let j = 0; j < T0.nz; j++) for (let i = 0; i < T0.nx; i++) h[(j + aj) * nx + i + ai] = T0.h[j * T0.nx + i];
    const r = yield* this.dec(P.cls), cls = new Uint8Array(nx * nz); for (let i = 0, k = 0; i < r.length; i += 2) { cls.fill(r[i], k, k + r[i + 1]); k += r[i + 1]; } yield;
    const T2 = { x0: X0, z0: Z0, step: ST, nx, nz, h }, B0 = W.bounds;
    // ---- jalan
    const cp = yield* this.garis(P.c, [10, 100, 10]), cw = yield* this.dec(P.cw, 1), cn = yield* this.dec(P.cn), ck = yield* this.dec(P.ck), n0 = D.croads.length, blok = new Map(), tepi = new Set(), CR = [];
    for (let i = 0; i < cp.length; i++) {
      const p = cp[i], w = cw[i] / 10, k = ck[i] >> 1; CR.push({ w, p, kls: k, searah: ck[i] & 1, road: { name: P.nama[cn[i]] || '', w, hw: k > 3 ? 'primary' : k > 1 ? 'tertiary' : 'residential', luar: true, oneway: !!(ck[i] & 1) } });
      for (let e = 0; e + 5 < p.length; e += 3) { const m = w / 2 + 3, a0 = Math.floor((Math.min(p[e], p[e + 3]) - m) / 256), a1 = Math.floor((Math.max(p[e], p[e + 3]) + m) / 256), b0 = Math.floor((Math.min(p[e + 2], p[e + 5]) - m) / 256), b1 = Math.floor((Math.max(p[e + 2], p[e + 5]) + m) / 256); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const q = a * 100003 + b; let L = blok.get(q); if (!L) blok.set(q, (L = [])); L.push(i, e); } if (p[e] > B0.x0 && p[e] < B0.x1 && p[e + 2] > B0.z0 && p[e + 2] < B0.z1) tepi.add(this.key(p[e], p[e + 2], W.TILE)); }
      if (i % 300 === 299) yield;
    }
    this.CR = CR;
    // ruas baru yang masuk ke tepi peta awal: tanah di bawahnya diturunkan supaya tidak menutup aspal
    for (let u = 0; u < 2; u++) { for (const c of CR) { const p = c.p; for (let k = 0; k + 5 < p.length; k += 3) {
      if (!(p[k] > B0.x0 && p[k] < B0.x1 && p[k + 2] > B0.z0 && p[k + 2] < B0.z1)) continue; const dx = p[k + 3] - p[k], dz = p[k + 5] - p[k + 2], l = Math.hypot(dx, dz) || 1, m = Math.max(1, Math.round(l / 5));
      for (let e = 0; e <= m; e++) for (const s of [-1.05, -0.5, 0, 0.5, 1.05]) { const x = p[k] + dx * e / m - dz / l * c.w / 2 * s, z = p[k + 2] + dz * e / m + dx / l * c.w / 2 * s, d = W.terrainH(x, z) - (p[k + 1] + (p[k + 4] - p[k + 1]) * e / m) + 0.03; if (d <= 0) continue; const i = Math.floor((x - T0.x0) / ST), j = Math.floor((z - T0.z0) / ST); if (i < 0 || j < 0 || i > T0.nx - 2 || j > T0.nz - 2) continue; for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { T0.h[b * T0.nx + a] -= d; h[(b + aj) * nx + a + ai] -= d; for (const g of [-1, 1]) for (const f of [-1, 1]) tepi.add(this.key(T0.x0 + (a + g) * ST, T0.z0 + (b + f) * ST, W.TILE)); } }
    } } yield; }
    // ---- bangunan: urut per petak 200 m
    const R = []; for (let k = 0; k < 8; k++) R.push(yield* this.dec(P.rects[k], k === 0 || k === 2 || k === 6)); const n = R[0].length, S = W.TILE, F = W.bld, nb = W.nB + D.real.nJauh, TB = new Map(), besar = [];
    W.T2 = T2; // mulai di sini tinggi tanah di luar peta awal tersedia
    if (F.length < (nb + n) * 9) throw new Error('Tempat bangunan kurang: ' + n);
    for (let i = 0; i < n; i++) {
      const o = (nb + i) * 9, x = R[0][i] / 10, z = R[2][i] / 10; F[o] = x; F[o + 1] = (R[1][i] + Math.round(W.terrainH(x, z) * 10)) / 10; F[o + 2] = z; F[o + 3] = R[3][i] / 10; F[o + 4] = R[4][i] / 10; F[o + 5] = R[5][i] / 10; F[o + 6] = R[6][i] / 100; F[o + 7] = (i * 7 + R[3][i]) % 6; F[o + 8] = R[7][i];
      const k = this.key(x, z, S), t = TB.get(k); if (t) t[1] = nb + i + 1; else TB.set(k, [nb + i, nb + i + 1, Math.floor(x / S), Math.floor(z / S)]); if (Math.hypot(F[o + 3], F[o + 4]) > 110) besar.push(nb + i);
      if (i % 3000 === 2999) yield;
    }
    const pg = yield* this.garis(P.polys, [1, 1]), PQ = D.real.polys, np = PQ.length, TP = new Map(), BP = new Map(); pg.forEach((p, i) => { const q = [P.ph[0][i], P.ph[1][i], P.ph[2][i], ...p]; PQ.push(q); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let e = 0; e < p.length; e += 2) { a0 = Math.min(a0, p[e]); a1 = Math.max(a1, p[e]); b0 = Math.min(b0, p[e + 1]); b1 = Math.max(b1, p[e + 1]); } const k = this.key(p[0] / 10, p[1] / 10, S); let L = TP.get(k); if (!L) TP.set(k, (L = { x: p[0] / 10, z: p[1] / 10, n: [] })); L.n.push(np + i); for (let a = Math.floor(a0 / 2560 - 0.01); a <= Math.floor(a1 / 2560 + 0.01); a++) for (let b = Math.floor(b0 / 2560 - 0.01); b <= Math.floor(b1 / 2560 + 0.01); b++) { const q2 = a * 100003 + b; let M = BP.get(q2); if (!M) BP.set(q2, (M = [])); M.push(np + i); } }); yield;
    Object.assign(this, { TB, TP, BP, besar, _idc: new Map() });
    const air = yield* this.garis(P.air, [10, 10]), rel = yield* this.garis(P.rel, [10, 10]);

    // ---- semua angka siap: sambungkan ke kota sekaligus
    D.croads = D.croads.concat(CR); this.blok = blok; this.n0 = n0; this.on = true;
    air.forEach((a, i) => D.real.water.push([P.aw[i], a])); rel.forEach((a) => D.real.rail.push([1.6, a]));
    W.bounds = { x0: X0, z0: Z0, x1: X0 + (nx - 1) * ST, z1: Z0 + (nz - 1) * ST }; W._lupaSel();
    World.walls = World.walls.filter((w) => !W._batas.includes(w)); W._pagarBatas();
    // jalan baru di tepi barat peta awal: rumah di jalurnya disingkirkan, petaknya dibentuk ulang
    if (tepi.size) { const K = W._keep; for (let i = 0; i < nb; i++) if (F[i * 9] < B0.x0 + 420 || F[i * 9] > B0.x1 - 60 || F[i * 9 + 2] < B0.z0 + 60 || F[i * 9 + 2] > B0.z1 - 60) { K[i] = 0; Nyata.Kota.hsl.delete(i); } tepi.forEach((k) => { const i = Math.round(k / 100003), s = W.secs.get(i + ',' + (k - i * 100003)); if (s && s.subs) W._buang(s); }); } yield;
    // ---- pekerjaan per petak
    const lewat = (i, j) => i >= ai && i < ai + T0.nx - 1 && j >= aj && j < aj + T0.nz - 1, bagi = (m, o) => { const L = []; for (let i = 0; i < m; i++) { const k = Math.floor((o + i * ST) / S); if (!L.length || L[L.length - 1][0] !== k) L.push([k, i, i + 1]); else L[L.length - 1][2] = i + 1; } return L; }, I = bagi(nx - 1, X0), J = bagi(nz - 1, Z0);
    for (const [a, i0, i1] of I) { for (const [b, j0, j1] of J) if (!(lewat(i0, j0) && lewat(i1 - 1, j1 - 1))) W._petakDi(a + ',' + b).push(() => W._tanahPetak(i0, i1, j0, j1, T2, cls, lewat)); yield; }
    yield* W._petakCroads(n0);
    let e = 0; for (const [a, b, i, j] of TB.values()) { const L = new Uint32Array(b - a); for (let q = 0; q < L.length; q++) L[q] = a + q; W._isiPetak.forEach((f) => f(L, i + ',' + j)); if (++e % 60 === 0) yield; } yield;
    for (const L of TP.values()) { W._denah(L); if (++e % 60 === 0) yield; }
    const pita = (L, m, lift) => { const C = new Map(); for (const [w, a] of L) for (let i = 0; i + 3 < a.length; i += 2) { const k = this.key(a[i], a[i + 1], S); let q = C.get(k); if (!q) C.set(k, (q = { x: a[i], z: a[i + 1], L: [] })); q.L.push(w, a, i); } C.forEach((q) => W._petakDi(Math.floor(q.x / S) + ',' + Math.floor(q.z / S)).push(() => this._pita(q.L, m, lift))); };
    pita(D.real.water.slice(-air.length), W._bahanAir[0], 0.12); pita(D.real.rail.slice(-rel.length), W._bahanAir[1], 0.1); yield;
    // ---- lalu lintas, peta, GPS
    Traffic.tambah(D.croads.filter((c) => c.w >= 7)); yield; yield* W._petaBesar();
    this.toko = P.toko; yield* Toko.pasang(P.toko);
    yield* GPS.siapkan();
  },
  _pita(L, mat, lift) {
    const W = this.W, pos = [], at = (a, i, w) => { const n = a.length / 2, x = a[i * 2], z = a[i * 2 + 1], i0 = Math.max(0, i - 1) * 2, i1 = Math.min(n - 1, i + 1) * 2; let tx = a[i1] - a[i0], tz = a[i1 + 1] - a[i0 + 1]; const l = Math.hypot(tx, tz) || 1; tx *= w / 2 / l; tz *= w / 2 / l; const e = (px, pz) => [px, W.terrainH(px, pz) + (W.surface(px, pz).seg ? -0.6 : lift), pz]; return [e(x - tz, z + tx), e(x + tz, z - tx)]; };
    for (let i = 0; i < L.length; i += 3) { const [p, q] = at(L[i + 1], L[i + 2] / 2, L[i]), [r, s] = at(L[i + 1], L[i + 2] / 2 + 1, L[i]); pos.push(...p, ...r, ...q, ...q, ...r, ...s); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = W.shadows; W._addTile(m, { ground: true });
  },
  // ruas jalan di blok 256 m (8 × 8 sel) baru didaftarkan ketika blok itu pertama kali ditanya
  bukaBlok(bi, bj) {
    const k = bi * 100003 + bj, L = this.blok.get(k); if (!L) return; this.blok.delete(k); const W = this.W, C = W.CELL;
    for (let q = 0; q < L.length; q += 2) {
      const c = this.CR[L[q]], p = c.p, e = L[q + 1], s = { ax: p[e], ay: p[e + 1], az: p[e + 2], bx: p[e + 3], by: p[e + 4], bz: p[e + 5], hw: c.w / 2, road: c.road, lift: 0.02 }, r = s.hw + 3;
      const i0 = Math.max(bi * 8, Math.floor((Math.min(s.ax, s.bx) - r) / C)), i1 = Math.min(bi * 8 + 7, Math.floor((Math.max(s.ax, s.bx) + r) / C)), j0 = Math.max(bj * 8, Math.floor((Math.min(s.az, s.bz) - r) / C)), j1 = Math.min(bj * 8 + 7, Math.floor((Math.max(s.az, s.bz) + r) / C));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const g = i * 100003 + j; let M = W.grid.get(g); if (!M) W.grid.set(g, (M = [])); M.push(s); }
    }
  },
  // nomor bangunan yang menyentuh sel 32 m (i, j)
  idSel(i, j) {
    const k = i * 100003 + j; let L = this._idc.get(k); if (L) return L; if (this._idc.size > 2500) this._idc.clear(); L = [];
    const W = this.W, C = W.CELL, S = W.TILE, F = W.bld, x0 = i * C, z0 = j * C, uji = (q, m) => { const o = q * 9, r = Math.hypot(F[o + 3], F[o + 4]) / 2 + 1; if (F[o] + r > x0 && F[o] - r < x0 + C && F[o + 2] + r > z0 && F[o + 2] - r < z0 + C && (m || r <= 56) && W.keepB(q)) L.push(q); };
    for (let a = Math.floor((x0 - 56) / S); a <= Math.floor((x0 + C + 56) / S); a++) for (let b = Math.floor((z0 - 56) / S); b <= Math.floor((z0 + C + 56) / S); b++) { const t = this.TB.get(a * 100003 + b); if (t) for (let q = t[0]; q < t[1]; q++) uji(q, false); }
    for (const q of this.besar) uji(q, true); this._idc.set(k, L); return L;
  },
  // dinding gedung berdenah tak beraturan di sel (i, j) = kotak tipis
  dinding(i, j, L) {
    const W = this.W, C = W.CELL, M = this.BP.get(Math.floor(i / 8) * 100003 + Math.floor(j / 8)); if (!M) return; const x0 = i * C - 1, x1 = x0 + C + 2, z0 = j * C - 1, z1 = z0 + C + 2;
    for (const n of M) { const q = W.D.real.polys[n]; for (let e = 3; e < q.length; e += 2) { const f = e + 2 < q.length ? e + 2 : 3, ax = q[e] / 10, az = q[e + 1] / 10, bx = q[f] / 10, bz = q[f + 1] / 10; if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1) continue; const a = Math.atan2(-(bz - az), bx - ax); L.push({ x: (ax + bx) / 2, z: (az + bz) / 2, hw: Math.hypot(bx - ax, bz - az) / 2, hd: 0.3, c: Math.cos(a), s: Math.sin(a) }); } }
  },
};

/* =========================================================================
   TOKO KOMPUTER: nama & letak asli (Overture Maps, OpenStreetMap). Tiap toko mendapat papan nama di
   mukanya dan neonbox tegak lurus jalan (bentuk bendera) supaya namanya terbaca dari dalam mobil.
   ========================================================================= */
const Toko = {
  WARNA: [['#0b4fb3', '#ffffff', '#ffd84a'], ['#c5161d', '#ffffff', '#ffe25a'], ['#ffd21f', '#14161c', '#c5161d'], ['#101319', '#4fe0ff', '#ff4fa3'], ['#0c8a4a', '#ffffff', '#ffe25a'], ['#f26a12', '#ffffff', '#1b1d24'], ['#ffffff', '#0b4fb3', '#e01e26'], ['#5a1fa8', '#ffffff', '#5ff0c0']],
  isi: [], // { nama, x, z, tempat } untuk pemeriksaan
  _kata: (s) => (s.toLowerCase().match(/[a-z0-9]+/) || [''])[0],
  *pasang(L) {
    const W = MalangWorld, K = Nyata.Kota, S = W.TILE, F = W.bld, pakai = new Set(), petak = new Map(), taruh = (t) => { this.isi.push(t); const k = Math.floor(t.x / S) + ',' + Math.floor(t.z / S); let q = petak.get(k); if (!q) petak.set(k, (q = [])); q.push(t); };
    if (window.GAME_CONFIG && GAME_CONFIG.REAL_SIGNS === false) return;
    const LM = W.D.landmarks, mal = LM.find((l) => /Cyber/i.test(l.name)), diMal = [], B = W.bounds, jalanDekat = (x, z, R) => { let b = null; for (let i = Math.floor((x - R) / 32); i <= Math.floor((x + R) / 32); i++) for (let j = Math.floor((z - R) / 32); j <= Math.floor((z + R) / 32); j++) for (const s of W._ruasSel(i, j) || []) { if (s.hw < 0 || (s.road && s.road.hid)) continue; const dx = s.bx - s.ax, dz = s.bz - s.az, l = Math.hypot(dx, dz) || 1, t = U.clamp(((x - s.ax) * dx + (z - s.az) * dz) / (l * l), 0, 1), px = s.ax + dx * t, pz = s.az + dz * t, d = Math.hypot(px - x, pz - z) - s.hw; if (!b || d < b.d) b = { d, px, pz, tx: dx / l, tz: dz / l, s }; } return b; };
    // tiang neonbox di tepi jalan (kawasan yang bangunannya dibuat tangan)
    const tepi = (nama, x, z, R = 55) => {
      const b = jalanDekat(x, z, R); if (!b || b.d > R) return null; let nx = -b.tz, nz = b.tx; if ((x - b.px) * nx + (z - b.pz) * nz < 0) { nx = -nx; nz = -nz; }
      for (const o of [0.6, 1.2, 2, 3, 4.2, 5.6]) for (const g of [0, 3.5, -3.5, 7, -7, 10.5, -10.5, 14, -14, 18, -18, 22, -22, 27, -27]) { const m = b.s.hw + (b.s.walk ? Math.min(b.s.walk, 2.6) : 0) + o, px = b.px + nx * m + b.tx * g, pz = b.pz + nz * m + b.tz * g; if (K.ruas(px, pz, 0.35) || K.gedung(px, pz, 0.35) || this.isi.some((q) => q.f && Math.hypot(q.f.x - px, q.f.z - pz) < 3.2)) continue; return { nama, x: px, z: pz, tempat: 'tepi', f: { x: px, z: pz, y: W.surface(px, pz).y, nx, nz, tiang: true, arah: -1 } }; }
      return null;
    };
    for (const l of LM) { if (l === mal || /Meteor/i.test(l.name)) continue; const it = Object.values(Nyata.TokoIT.T).find((t) => t.nama === l.name), ps = it && it.f.P(it.nb == null ? it.b[1] - 0.4 : it.nb, it.b[2]), t = tepi(l.name.replace(/ \(.*| Malang$| (Sumbersari|Gajayana|Panjaitan|Pusat|Tlogomas)\b.*/g, ''), ps ? ps[0] : l.x + Math.sin(l.rot) * l.d / 2, ps ? ps[1] : l.z + Math.cos(l.rot) * l.d / 2, 60); if (t) { if (/Asus Service/i.test(l.name)) t.skala = 2.6; taruh(t); } } yield;
    for (const [x, z, nama] of L) {
      if (x < B.x0 + 60 || x > B.x1 - 60 || z < B.z0 + 60 || z > B.z1 - 60) continue;
      if (mal && Math.hypot(x - mal.x, z - mal.z) < 48) { diMal.push(nama); continue; }
      const w = this._kata(nama); if (Nyata.TokoIT.petak(x, z)) continue; if (LM.some((l) => l !== mal && this._kata(l.name.replace('Intel Store by ', '')) === w && Math.hypot(l.x - x, l.z - z) < 450)) continue;
      // bangunan terdekat yang menghadap jalan
      let b = null; const lihat = new Set(); for (let i = Math.floor((x - 34) / 32); i <= Math.floor((x + 34) / 32); i++) for (let j = Math.floor((z - 34) / 32); j <= Math.floor((z + 34) / 32); j++) for (const k of W.idB(i, j)) { if (lihat.has(k) || pakai.has(k)) continue; lihat.add(k); const o = k * 9, dx = x - F[o], dz = z - F[o + 2], c = Math.cos(F[o + 6]), s = Math.sin(F[o + 6]), d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - F[o + 3] / 2), Math.max(0, Math.abs(dx * s + dz * c) - F[o + 4] / 2)); if (d < 32) (b || (b = [])).push([d, k]); }
      let h = null; if (b) { b.sort((p, q) => p[0] - q[0]); for (const [d, k] of b.slice(0, 9)) { const q = K.hias(k); if (q && q.w > 3 && q.H > 2.6 && q.dep < 16) { h = q; break; } } } yield;
      if (h) {
        pakai.add(h.k); h.papan = false; const hw = h.w / 2; let u = 0, q = 0, tiang = false; // sisi muka yang bebas untuk neonbox
        if (h.dep > 2.5) { q = h.dep - (h.dep > 3.6 ? 1.1 : 0.4); tiang = true; } for (const c of [hw - 0.4, -hw + 0.4, hw + 0.5, -hw - 0.5, 0]) { u = c; const p = h.P(c, tiang ? q : 0.8); if (!K.ruas(p[0], p[1], tiang ? 0.2 : -0.6) && (!tiang || !K.gedung(p[0], p[1], 0.2, h.k))) break; }
        const p = h.P(u, tiang ? q : 0.12), y = tiang ? W.surface(p[0], p[1]).y : h.y;
        taruh({ nama, x: h.cx, z: h.cz, tempat: 'bangunan', b: h, f: { x: p[0], z: p[1], y, nx: h.nx, nz: h.nz, tiang, arah: 1, tinggi: !tiang && h.H < 4.4 ? h.H - 4.1 : 0 } });
      } else { const t = tepi(nama, x, z); if (t) taruh(t); }
    }
    this._tebang(); yield;
    // Cyber Mall: satu menara neonbox berisi nama semua toko di dalamnya
    if (mal && diMal.length) { const t = tepi('CYBER MALL', mal.x + Math.sin(mal.rot) * mal.d / 2, mal.z + Math.cos(mal.rot) * mal.d / 2, 90); if (t) { t.daftar = diMal; taruh(t); } }
    petak.forEach((T, k) => { const job = () => this.buat(T); W._petakDi(k).push(job); T.forEach((t) => { if (t.f.tiang) W.batang(t.f.x, t.f.z, 0.1 * (t.skala || 1), 'tiang', null); }); }); yield;
  },
  // pohon yang menutupi neonbox dari arah jalan ditiadakan
  _tebang() {
    const W = MalangWorld, C = this._dekat = new Map(); this.isi.forEach((t) => { const f = t.f, s = f.tiang && f.arah < 0 ? -1 : 1, p = [f.x + f.nx * 1.2 * s, f.z + f.nz * 1.2 * s, f.nz, -f.nx]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = (Math.floor(p[0] / 16) + i) * 100003 + Math.floor(p[1] / 16) + j; let L = C.get(k); if (!L) C.set(k, (L = [])); L.push(p); } });
    W._bt && W._bt.forEach((L, k) => { if (L.some((b) => b.benda === 'pohon' && this.halang(b.x, b.z))) W._bt.set(k, L.filter((b) => !(b.benda === 'pohon' && this.halang(b.x, b.z)))); });
  },
  halang(x, z) { const L = this._dekat && this._dekat.get(Math.floor(x / 16) * 100003 + Math.floor(z / 16)); return !!L && L.some((p) => { const dx = x - p[0], dz = z - p[1]; return Math.abs(dx * p[2] + dz * p[3]) < 11 && Math.abs(dx * p[3] - dz * p[2]) < 5; }); },
  _tulis(g, s, x, y, w, h, maks) { // tulisan dibagi 1–3 baris agar sebesar mungkin
    const K = s.toUpperCase().split(/\s+/); let best = null; for (let n = 1; n <= Math.min(maks, K.length); n++) { const L = []; let i = 0; for (let b = 0; b < n; b++) { const sisa = K.slice(i), tj = sisa.join(' ').length / (n - b); let t = sisa[0], m = 1; while (m < sisa.length - (n - b - 1) && (b === n - 1 || (t + ' ' + sisa[m]).length <= tj + 2)) t += ' ' + sisa[m++]; L.push(t); i += m; } g.font = '900 100px "Arial Black", Arial, sans-serif'; const lb = Math.max(...L.map((t) => g.measureText(t).width)), f = Math.min(w / lb * 100, h / n * 0.86); if (!best || f > best.f * 1.06) best = { f, L }; }
    g.font = `900 ${best.f}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const dy = Math.min(h / best.L.length, best.f * 1.12); best.L.forEach((t, i) => g.fillText(t, x + w / 2, y + h / 2 + (i - (best.L.length - 1) / 2) * dy + best.f * 0.04, w));
  },
  // satu gambar per petak: papan muka (512×96) + neonbox (320×224) tiap toko
  *buat(T) {
    const W = MalangWorld, night = World.timeKey === 'night', dusk = World.timeKey === 'dusk', S = []; T.forEach((t) => { S.push({ t, nama: t.nama }); if (t.daftar) for (let i = 0; i < t.daftar.length; i += 2) S.push({ t, dua: t.daftar.slice(i, i + 2) }); });
    const kol = S.length > 3 ? 2 : 1; let H = 256; while (H < Math.ceil(S.length / kol) * 320 + 32) H *= 2; const LW = kol * 512, c = Tex.canvas(LW, H), g = c.getContext('2d'), P = [], T2 = [], N = []; g.fillStyle = '#9a9ea3'; g.fillRect(0, 0, LW, 24); g.fillStyle = '#23262c'; g.fillRect(0, 0, 64, 24);
    const uv = (x, y, w, h) => [x / LW, 1 - (y + h) / H, (x + w) / LW, 1 - y / H], abu = uv(200, 6, 8, 8), gelap = uv(20, 6, 8, 8);
    const quad = (a, b, d, e, n, q) => { [[a, 0, 1], [b, 2, 1], [d, 2, 3], [a, 0, 1], [d, 2, 3], [e, 0, 3]].forEach(([p, i, j]) => { P.push(...p); N.push(...n); T2.push(q[i], q[j]); }); };
    yield; for (let i = 0; i < S.length; i++) {
      const s = S[i], X = (i % kol) * 512, Y = 32 + Math.floor(i / kol) * 320, t = s.t, k = this.WARNA[Math.abs(Math.round(t.x * 3 + t.z * 7 + i * 5)) % 8];
      if (s.dua) { const m = 224 / s.dua.length; s.dua.forEach((nm, e) => { const q = this.WARNA[(i * 2 + e) % 8]; g.fillStyle = q[0]; g.fillRect(X, Y + 96 + e * m, 320, m); g.fillStyle = q[1]; this._tulis(g, nm, X + 14, Y + 102 + e * m, 292, m - 12, 2); }); } else {
        g.fillStyle = k[0]; g.fillRect(X, Y, 512, 96); g.fillStyle = k[2]; g.fillRect(X, Y + 86, 512, 10); g.fillStyle = k[1]; this._tulis(g, s.nama, X + 12, Y + 4, 488, 80, 1);
        g.fillStyle = k[0]; g.fillRect(X, Y + 96, 320, 224); g.fillStyle = k[2]; g.fillRect(X, Y + 268, 320, 52); g.fillStyle = k[1]; this._tulis(g, s.nama, X + 16, Y + 106, 288, 156, 3); g.fillStyle = k[0]; g.font = '900 30px "Arial Black", Arial, sans-serif'; g.fillText('LAPTOP • KOMPUTER', X + 160, Y + 296, 296); g.strokeStyle = k[1]; g.lineWidth = 6; g.strokeRect(X + 5, Y + 101, 310, 214);
      }
      s.p = uv(X, Y, 512, 96); s.n = uv(X, Y + 96, 320, 224); yield;
    }
    const balok = (o, a, n, u0, u1, h0, h1, q0, q1, mu) => { // a = sejajar muka, n = arah keluar; mu = uv muka depan
      const v = (u, h, q) => [o[0] + a[0] * u + n[0] * q, o[1] + h, o[2] + a[1] * u + n[1] * q]; quad(v(u0, h0, q1), v(u1, h0, q1), v(u1, h1, q1), v(u0, h1, q1), [n[0], 0, n[1]], mu || abu); quad(v(u1, h0, q0), v(u0, h0, q0), v(u0, h1, q0), v(u1, h1, q0), [-n[0], 0, -n[1]], mu && mu.balik || abu);
      quad(v(u0, h0, q0), v(u0, h0, q1), v(u0, h1, q1), v(u0, h1, q0), [-a[0], 0, -a[1]], abu); quad(v(u1, h0, q1), v(u1, h0, q0), v(u1, h1, q0), v(u1, h1, q1), [a[0], 0, a[1]], abu); quad(v(u0, h1, q1), v(u1, h1, q1), v(u1, h1, q0), v(u0, h1, q0), [0, 1, 0], abu); quad(v(u0, h0, q0), v(u1, h0, q0), v(u1, h0, q1), v(u0, h0, q1), [0, -1, 0], gelap);
    };
    S.forEach((s) => {
      const t = s.t, f = t.f; if (s.dua) return; const n = [f.nx, f.nz], a = [f.nz, -f.nx];
      if (t.b) { const b = t.b, w = Math.min(b.w - 0.1, 9.5), h = Math.max(0.95, Math.min(1.7, w * 96 / 512)), y = Math.max(2, Math.min(3, b.H - h + 0.35)), lw = Math.min(w, h * 512 / 96); balok([b.cx, b.y, b.cz], a, n, -b.w / 2 + 0.05, b.w / 2 - 0.05, y - 0.03, y + h + 0.03, 0.02, 0.4); balok([b.cx, b.y, b.cz], a, n, -lw / 2, lw / 2, y, y + h, 0.38, 0.46, s.p); }
      // neonbox bendera: bidangnya tegak lurus jalan, terbaca dari dua arah
      const o = [f.x, f.y, f.z], R = S.filter((q) => q.t === t), k = t.skala || 1, L = 2.3 * k, h = 1.61 * k, tb = 0.07 * k, y0 = (f.tiang ? 3.5 : 3.35) + (f.tinggi || 0) + (k - 1), q0 = k > 1 ? -L / 2 : f.arah < 0 ? -L - 0.1 : 0.12, puncak = y0 + R.length * (h + 0.06);
      if (f.tiang) balok(o, a, n, -tb, tb, -0.6, puncak + 0.15, -tb, tb); else [y0 + 0.2, y0 + h - 0.2].forEach((y) => balok(o, a, n, -0.03, 0.03, y - 0.03, y + 0.03, 0, 0.2));
      R.forEach((q, i) => { const y = puncak - (i + 1) * (h + 0.06); balok(o, n, [-a[0], -a[1]], q0, q0 + L, y, y + h, -0.13 * k, 0.13 * k, Object.assign(q.n.slice(), { balik: q.n })); });
    });
    yield; const x = Tex.make(c); x.anisotropy = World.quality === 'low' ? 2 : 8; x.milik = true; const m = new THREE.MeshStandardMaterial({ map: x, emissiveMap: x, emissive: 0xffffff, emissiveIntensity: night ? 0.95 : dusk ? 0.6 : 0.22, color: new THREE.Color(1, 1, 1).multiplyScalar(night ? 0.32 : dusk ? 0.78 : 1), roughness: 0.6 }); m.milik = true;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T2, 2)); const im = new THREE.Mesh(G, m); im.receiveShadow = false; im.castShadow = W.shadows; W._addTile(im, { cast: W.shadows });
  },
};
