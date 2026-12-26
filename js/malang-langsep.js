/* ------------------------------------------------------------------
   KAWASAN JL. RAYA LANGSEP (z 2345–2665, selatan simpang Dieng)
   Garis jalan & letak bangunan dari OpenStreetMap; bentuk muka bangunan, pagar,
   tanaman, dan halaman adalah perkiraan dari pengamatan foto jalan.
   Nama toko di papan adalah karangan.
   Rangka kerja: tiap titik dinyatakan sebagai [u, o] terhadap satu jalur jalan —
   u = searah jalan (+ ke selatan), o = menjauh dari sumbu jalur (kanstin 3,7 m; tepi trotoar 6 m).
   ------------------------------------------------------------------ */
Nyata.Langsep = {
  Z0: 2412, Z1: 2650,
  // bangunan: sisi, z tengah, u0, u1, o0, o1, tinggi, jenis
  B: [
    { s: 1, z: 2391, u0: -12, u1: 12, o0: 17, o1: 32, h: 10.6, t: 'ruko', c: '#cfd8de', fl: 3, sg: [0, '#e8ecef'] },
    { s: 1, z: 2449, u0: -16.5, u1: 16.5, o0: 16, o1: 44, h: 8, t: 'super' },
    { s: 1, z: 2475.5, u0: -8.3, u1: 8, o0: 13.5, o1: 33, h: 4.6, t: 'bata', sg: [2] },
    { s: 1, z: 2541, u0: -19, u1: 20, o0: 20, o1: 32, h: 7, t: 'sekolah' },
    { s: 1, z: 2585.5, u0: -7.5, u1: 7, o0: 11, o1: 27, h: 4.9, t: 'gelap', sg: [3] },
    { s: 1, z: 2603, u0: -9, u1: 8.5, o0: 13, o1: 40, h: 7.6, t: 'ruko', c: '#d8d4c8', fl: 2, sg: [4, '#2b4a7a'] },
    { s: 1, z: 2621.5, u0: -9, u1: 8.6, o0: 20, o1: 44, h: 8.6, t: 'modern' },
    { s: 1, z: 2637, u0: -6, u1: 5.6, o0: 12, o1: 42, h: 10.8, t: 'ruko', c: '#d9c7a4', fl: 3, sg: [5, '#8d2a22'] },
    { s: -1, z: 2434.5, u0: -8.5, u1: 8.3, o0: 16, o1: 50, h: 7, t: 'villa', c: '#e9e8e4' },
    { s: -1, z: 2452, u0: -8.6, u1: 8.8, o0: 17, o1: 50, h: 11, t: 'ruko', c: '#aeb1b1', fl: 3, sg: [6, '#23262b'] },
    { s: -1, z: 2466, u0: -4.6, u1: 5, o0: 18, o1: 46, h: 4.4, t: 'rumah', c: '#dfd6c2', r: '#b06a48' },
    { s: -1, z: 2481, u0: -9.8, u1: 9.8, o0: 17, o1: 44, h: 7.4, t: 'kafe', sg: [7] },
    { s: -1, z: 2508, u0: -9, u1: 8.6, o0: 18, o1: 46, h: 7.4, t: 'ruko', c: '#cdbf9e', fl: 2, sg: [8, '#1f6b46'] },
    { s: -1, z: 2525, u0: -7.6, u1: 7, o0: 18, o1: 40, h: 4.2, t: 'rumah', c: '#c9cdbf', r: '#a9583a' },
    { s: -1, z: 2541.5, u0: -8.6, u1: 8.6, o0: 18, o1: 36, h: 4.4, t: 'rumah', c: '#8fb2cf', r: '#77797d' },
    { s: -1, z: 2577, u0: -8, u1: 11, o0: 27, o1: 46, h: 10.2, t: 'ruko', c: '#c7c9c8', fl: 3, sg: [9, '#4a4f55'] },
  ],
  // halaman berperkerasan: sisi, z0, z1, o1, warna
  H: [[1, 2352, 2409, 17, '#8f8c86'], [1, 2420, 2466, 16, 'asp'], [1, 2466, 2485, 13.5, '#8b8780'], [1, 2531, 2566, 8.6, '#8d8a83'], [1, 2577, 2593.5, 13, '#7d7a75'], [1, 2593.5, 2612, 13, '#87847d'], [1, 2612, 2631, 20, '#77756f'], [1, 2631, 2643, 12, '#8a867d'],
    [-1, 2425.5, 2460.8, 17, '#7f7c77'], [-1, 2460.8, 2492, 18, '#86827a'], [-1, 2492, 2517, 18, '#7b7873'], [-1, 2517, 2557, 9.5, '#7f7b74']],
  // mobil parkir: sisi, z, o, arah (0 = searah jalan, 1 = menyilang), jenis, warna
  CARS: [[1, 2425, 11.6, 1, 0, 8], [1, 2428, 11.7, 1, 1, 0], [1, 2434.4, 11.6, 1, 0, 1], [1, 2437.4, 11.8, 1, 1, 4], [1, 2446, 11.7, 1, 1, 2], [1, 2449, 11.6, 1, 0, 0], [1, 2454.8, 11.8, 1, 1, 3], [1, 2457.8, 11.7, 1, 0, 5], [1, 2362, 12, 1, 1, 1], [1, 2365.2, 12.2, 1, 0, 0], [1, 2371, 12, 1, 1, 6], [1, 2377, 12, 1, 0, 2],
    [1, 2470, 9.4, 1, 1, 7], [1, 2617, 13.6, 1, 1, 2], [1, 2626.5, 13.8, 1, 0, 0], [1, 2600, 9.6, 1, 0, 6], [-1, 2430, 8.2, 0, 1, 3], [-1, 2447, 8.3, 0, 0, 2], [-1, 2456, 8.4, 0, 1, 0], [-1, 2470, 8.2, 0, 1, 2], [-1, 2503.5, 11, 1, 1, 5], [-1, 2512, 11, 1, 0, 1], [-1, 2575, 21, 1, 1, 2], [-1, 2579, 21, 1, 0, 4], [-1, 2584, 21, 1, 1, 0]],
  // gerobak & lapak kaki lima: sisi, z, o, warna, payung
  GER: [[-1, 2477.5, 7.6, '#a8352a', '#3c4fa8'], [-1, 2482.6, 7.7, '#c9b27a', null], [-1, 2546, 7.4, '#79b6d8', null], [-1, 2551.4, 7.6, '#d9d6cc', '#c33a2c'], [1, 2499.5, 7.6, '#2f7d4f', '#d8b22e']],

  // titik & arah di sumbu jalur (s = 1 timur, -1 barat) pada z tertentu
  lane(s, z) { const L = s > 0 ? this.L5 : this.L6; let i = 0; while (i < L.length - 2 && L[i + 1][2] < z) i++; const a = L[i], b = L[i + 1], t = (z - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]; },
  fr(s, z) { const p = this.lane(s, z), a = this.lane(s, z - 8), b = this.lane(s, z + 8), l = Math.hypot(b[0] - a[0], b[2] - a[2]), tx = (b[0] - a[0]) / l, tz = (b[2] - a[2]) / l, nx = tz * s, nz = -tx * s; return { s, y: p[1] - 0.1, r: Math.atan2(-nz, nx), P: (u, o) => [p[0] + tx * u + nx * o, p[2] + tz * u + nz * o] }; },

  prep(W) {
    const D = W.D, P = D.pts, J = Nyata.Dieng.J; if (!Nyata.Dieng.on) return;
    const L = (r) => r.chain.map((i) => P[i]).slice().sort((a, b) => a[2] - b[2]); this.L5 = L(J.l5); this.L6 = L(J.l6); this.on = true;
    // ---- medan di kiri-kanan jalan mengikuti tinggi jalan (data medan memuat atap bangunan)
    const T = D.terrain, H0 = T.h.slice ? T.h.slice() : Array.from(T.h);
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) {
      const x = T.x0 + i * T.step, z = T.z0 + j * T.step, k = j * T.nx + i; if (z < 2350 || z > 2690) continue;
      const e = this.lane(1, z), w = this.lane(-1, z), dE = x - e[0], dW = w[0] - x; let d, y;
      if (dE > 0) { d = dE; y = e[1]; } else if (dW > 0) { d = dW; y = w[1]; } else { d = 0; y = Math.min(e[1], w[1]) - 0.35; }
      if (dW > 0 && z < 2418 || dE <= 0 && dW <= 0 && z < 2418) continue; // kaki mal diatur kawasan Cyber
      const f = U.clamp((d - 34) / 34, 0, 1), m = U.clamp((2690 - z) / 40, 0, 1), s = (1 - f * f * (3 - 2 * f)) * m; T.h[k] = H0[k] + (y - 0.14 - H0[k]) * s;
    }
    W.T = T;
    const band = (x, z, a) => z > 2350 && z < 2690 && x > this.lane(-1, z)[0] - a && x < this.lane(1, z)[0] + a;
    D.croads.forEach((c) => { const n = c.p.length / 3; for (let k = 0; k < n; k++) { const x = c.p[k * 3], z = c.p[k * 3 + 2]; if (!band(x, z, 68) || (x < -110 && z < 2425)) continue; const near = Math.min(Math.abs(x - this.lane(1, z)[0]), Math.abs(x - this.lane(-1, z)[0])); if (near < 1.5) c.p[k * 3 + 1] = (Math.abs(x - this.lane(1, z)[0]) < 1.5 ? this.lane(1, z) : this.lane(-1, z))[1]; else c.p[k * 3 + 1] = W.terrainH(x, z) + 0.12; } });
    // ---- bangunan asli diganti versi rinci
    const F = this.B.map((b) => { const f = this.fr(b.s, b.z); return { b, f }; }), inside = (x, z, m) => F.some(({ b, f }) => { const o = f.P(0, 0), n = f.P(0, 1), t = f.P(1, 0), dx = x - o[0], dz = z - o[1], u = dx * (t[0] - o[0]) + dz * (t[1] - o[1]), q = dx * (n[0] - o[0]) + dz * (n[1] - o[1]); return u > b.u0 - m && u < b.u1 + m && q > 5 && q < b.o1 + m; });
    D.buildings = D.buildings.filter((q) => !inside(q[0], q[2], 1.5) && !(q[0] > -92 && q[0] < -80 && q[2] > 2362 && q[2] < 2375)); D.buildings.forEach((q) => { if (band(q[0], q[2], 66) && !(q[0] < -110 && q[2] < 2425)) q[1] = W.terrainH(q[0], q[2]); });
    D.real = Object.assign({}, D.real, { polys: D.real.polys.filter((q) => { let x = 0, z = 0; const n = (q.length - 3) / 2; for (let i = 3; i < q.length; i += 2) { x += q[i] / 10 / n; z += q[i + 1] / 10 / n; } return !(x > -125 && x < -84 && z > 2495 && z < 2600); }), signs: D.real.signs.filter((q) => !(q[2] > 2352 && q[2] < 2645 && band(q[0], q[2], 24))) });
    // ---- pohon: dua baris rapat di median, pohon besar di bahu barat, palem di trotoar timur
    D.trees = D.trees.filter((t) => !(t[2] > 2412 && t[2] < 2655 && band(t[0], t[2], 13)) && !(t[2] > 2350 && t[2] <= 2412 && t[0] > this.lane(1, t[2])[0] && band(t[0], t[2], 16)));
    const R = U.rng(77), tr = (x, z, s, palm, y) => D.trees.push([x, (y == null ? W.terrainH(x, z) : y) - 0.05, z, palm ? 1 : 0, s]);
    for (let z = 2417, k = 0; z < 2648; z += 5.4 + R() * 1.8, k++) { const e = this.lane(1, z), w = this.lane(-1, z), g = e[0] - w[0]; if (g < 11 || (z > 2524 && z < 2538)) continue; const t = k % 2 ? 0.36 : 0.64, x = w[0] + g * t + (R() - 0.5) * 0.7; tr(x, z, k % 5 === 0 ? 1.25 : 0.72 + R() * 0.35, 0, w[1] + (e[1] - w[1]) * t + 0.2); }
    for (let z = 2424, k = 0; z < 2648; z += 10 + R() * 4, k++) { if ((z > 2556 && z < 2571) || this.CARS.concat(this.GER).some((q) => q[0] < 0 && q[2] < 9.5 && Math.abs(q[1] - z) < 3.2)) continue; const w = this.lane(-1, z); tr(w[0] - 7.4 - R(), z, 1.05 + R() * 0.45); }
    this.PALM = [2357, 2374, 2391, 2407, 2443.4, 2464, 2484, 2536.5, 2549, 2561, 2596, 2610]; this.PALM.forEach((z, k) => { const p = this.fr(1, z).P(0, 5.1); tr(p[0], p[1], 1, 1); });
    for (let z = 2502; z < 2530; z += 7) { const p = this.fr(1, z).P(0, 11 + R() * 3); tr(p[0], p[1], 1.2 + R() * 0.3); }
    [[1, 2553, 11.5, 0.9], [1, 2560, 15, 0.8], [1, 2487, 10, 0.8], [-1, 2438, 12, 0.8], [-1, 2536, 12.5, 0.75], [-1, 2529, 12, 0.7], [1, 2632.4, 9.5, 0.5]].forEach(([s, z, o, k]) => { const p = this.fr(s, z).P(0, o); tr(p[0], p[1], k); });
  },
  // tanah tidak boleh menyembul di atas aspal: turunkan sudut petak medan di titik yang terlalu tinggi
  _rata(W, lanes, [bx0, bx1, bz0, bz1]) {
    const D = W.D, T = W.T, P = D.pts, L = []; lanes.forEach((r) => L.push([r.chain.map((i) => P[i]), r.w / 2]));
    D.croads.forEach((r) => { const p = r.p, n = p.length; let k = 0; while (k < n && !(p[k] > bx0 && p[k] < bx1 && p[k + 2] > bz0 && p[k + 2] < bz1)) k += 3; if (k >= n) return; const q = []; for (k = 0; k < n; k += 3) q.push([p[k], p[k + 1], p[k + 2]]); L.push([q, r.w / 2]); });
    for (let it = 0; it < 3; it++) L.forEach(([q, hw]) => { for (let k = 0; k + 1 < q.length; k++) { const a = q[k], b = q[k + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l; for (let t = 0; t < 1; t += 1.5 / l) for (let o = -hw; o <= hw + 0.01; o += hw) {
      const x = a[0] + (b[0] - a[0]) * t + nx * o, z = a[2] + (b[2] - a[2]) * t + nz * o; if (x < bx0 || x > bx1 || z < bz0 || z > bz1) continue; const s = W.surface(x, z), e = W.terrainH(x, z) - s.y + 0.05; if (!s.seg || e <= 0) continue;
      const i = Math.floor((x - T.x0) / T.step), j = Math.floor((z - T.z0) / T.step); [0, 1].forEach((u) => [0, 1].forEach((v) => { T.h[(j + v) * T.nx + i + u] -= e; }));
    } } });
  },
  // penghalang mobil
  boxes() {
    if (!this.on) return [];
    this._rata(MalangWorld, [Nyata.Dieng.J.l5, Nyata.Dieng.J.l6], [-215, -40, 2418, 2660]);
    const O = [], add = (s, z, u0, u1, o0, o1) => { const f = this.fr(s, z), c = f.P((u0 + u1) / 2, (o0 + o1) / 2); O.push({ x: c[0], z: c[1], hw: (o1 - o0) / 2, hd: (u1 - u0) / 2, c: Math.cos(f.r), s: Math.sin(f.r) }); };
    this.B.forEach((b) => add(b.s, b.z, b.u0, b.u1, b.o0, b.o1));
    this.GER.forEach(([s, z, o]) => add(s, z, -0.9, 0.9, o - 0.5, o + 0.6));
    add(1, 2440, -0.9, 0.9, 6.9, 7.7); add(1, 2410.4, -0.4, 0.4, 5.2, 6); add(1, 2514.5, -14, 14.5, 8.3, 8.6); add(1, 2553.5, -11.5, 11, 8.7, 9); add(1, 2536, -1.6, 1.4, 8.2, 10.6); add(-1, 2434.5, -8, 3.4, 10, 10.3); add(-1, 2525, -7, 2.5, 10, 10.3); add(-1, 2541.5, -8, 3.6, 10, 10.3);
    return O;
  },

  // alat gambar bangunan, dipakai juga oleh kawasan lain (Nyata.Ijen)
  // job(x, z, fn, r): fn menggambar benda di sekitar (x, z); dijalankan saat potongan ±110 m itu didekati
  _kit(W, dark, shadows, night, tint, id) {
    const N = Nyata, low = World.quality === 'low', awal = { M: {}, r: U.rng(5) }, secs = new Set(), R = () => cur.r(), K = {}, col = (h) => K[h] || (K[h] = (() => { const c = new THREE.Color(h).convertSRGBToLinear().multiplyScalar(dark); return [c.r, c.g, c.b]; })());
    let cur = awal;
    // satu segi-empat: 4 titik × (posisi 3, arah 3, uv 2, warna 3)
    const Q = (m, a, b, c, d, uv, h = '#ffffff') => {
      let q = cur.M[m]; if (!q) q = cur.M[m] = { f: new Float32Array(44 * 128), n: 0 };
      if ((q.n + 1) * 44 > q.f.length) { const g = new Float32Array(q.f.length * 2); g.set(q.f); q.f = g; }
      const f = q.f, k = col(h), x1 = c[0] - a[0], y1 = c[1] - a[1], z1 = c[2] - a[2]; let o = q.n++ * 44, nx = 0, ny = 0, nz = 0;
      for (let e = 0; e < 2; e++) { const p = e ? d : b, x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], s = e ? -1 : 1, X = (y * z1 - z * y1) * s, Y = (z * x1 - x * z1) * s, Z = (x * y1 - y * x1) * s, l = Math.hypot(X, Y, Z); if (l > 1e-9) { nx += X / l; ny += Y / l; nz += Z / l; } }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      for (let e = 0; e < 4; e++) { const p = e === 0 ? a : e === 1 ? b : e === 2 ? c : d, t = uv[e]; f[o] = p[0]; f[o + 1] = p[1]; f[o + 2] = p[2]; f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = t[0]; f[o + 7] = t[1]; f[o + 8] = k[0]; f[o + 9] = k[1]; f[o + 10] = k[2]; o += 11; }
    };
    const job = (x, z, fn, r = 25) => {
      const S = 110, i = Math.floor(x / S), j = Math.floor(z / S), s = W._bagian(id + i + ',' + j, x - r, x + r, z - r, z + r); secs.add(s);
      s.x0 = Math.min(s.x0, x - r); s.x1 = Math.max(s.x1, x + r); s.z0 = Math.min(s.z0, z - r); s.z1 = Math.max(s.z1, z + r);
      s.jobs.push((sec) => { const D = sec.data, pakai = () => { if (!D.M) { D.M = {}; D.r = U.rng(5 + i * 7 + j * 13); } cur = D; }; pakai(); const it = fn(D); if (!it || !it.next) { cur = awal; return null; } return { next() { pakai(); const r2 = it.next(); cur = awal; return r2; } }; });
    };
    // alat gambar dalam rangka jalan
    const tools = (f) => {
      const v = (u, h, o) => { const p = f.P(u, o); return [p[0], f.y + h, p[1]]; };
      const t = {
        v,
        // bidang menghadap jalan; L = kiri dari sudut pembaca di jalan
        face(m, u0, u1, h0, h1, o, h, uv) { Q(m, v(u0, h0, o), v(u1, h0, o), v(u1, h1, o), v(u0, h1, o), uv || [[u0, h0], [u1, h0], [u1, h1], [u0, h1]], h); },
        side(m, u, o0, o1, h0, h1, h) { Q(m, v(u, h0, o0), v(u, h0, o1), v(u, h1, o1), v(u, h1, o0), [[o0, h0], [o1, h0], [o1, h1], [o0, h1]], h); },
        flat(m, u0, u1, o0, o1, y, h, y2 = y) { Q(m, v(u0, y, o0), v(u1, y, o0), v(u1, y2, o1), v(u0, y2, o1), [[u0, o0], [u1, o0], [u1, o1], [u0, o1]], h); },
        box(m, u0, u1, h0, h1, o0, o1, h) { t.face(m, u0, u1, h0, h1, o0, h); t.face(m, u0, u1, h0, h1, o1, h); t.side(m, u0, o0, o1, h0, h1, h); t.side(m, u1, o0, o1, h0, h1, h); t.flat(m, u0, u1, o0, o1, h1, h); t.flat(m, u0, u1, o0, o1, h0, h); },
        cyl(m, u, o, h0, h1, r0, r1, h, n = 8) { if (h0 < 0.6 && h1 - h0 > 2 && r0 >= 0.05) { const c = v(u, 0, o); W.batang(c[0], c[2], r0, n === 7 && h === '#5b4a3a' ? 'pohon' : 'tiang'); } for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, p = (q, r, y) => v(u + Math.cos(q) * r, y, o + Math.sin(q) * r); Q(m, p(a, r0, h0), p(b, r0, h0), p(b, r1, h1), p(a, r1, h1), [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]], h); } },
        sign(k, u0, u1, h0, h1, o) { const y1 = 1 - k * 0.0625, y0 = y1 - 0.0625, l = f.s > 0 ? 0 : 1; t.face('sg', u0, u1, h0, h1, o, '#ffffff', [[l, y0], [1 - l, y0], [1 - l, y1], [l, y1]]); },
        // jendela sungguhan: kusen menonjol, kaca di dalam, ambang & AC
        win(u, h, w, H, o, kus = '#e9e8e3', n = 2) { t.face(night && R() < 0.45 ? 'ke' : 'ka', u - w / 2, u + w / 2, h, h + H, o - 0.02, '#ffffff'); const b = 0.07; t.box('so', u - w / 2 - b, u + w / 2 + b, h + H, h + H + b, o - 0.09, o, kus); t.box('so', u - w / 2 - b - 0.05, u + w / 2 + b + 0.05, h - b, h, o - 0.16, o, kus); for (let i = 0; i <= n; i++) { const x = u - w / 2 + w * i / n; t.box('so', x - b / 2, x + b / 2, h, h + H, o - 0.08, o, kus); } },
        ac(u, h, o) { t.box('so', u - 0.4, u + 0.4, h, h + 0.55, o - 0.32, o, '#d9d9d4'); t.cyl('so', u, o - 0.33, h, h, 0, 0, '#333333', 3); t.face('so', u - 0.26, u + 0.12, h + 0.09, h + 0.47, o - 0.325, '#55575a'); },
        // atap limasan bergenteng dengan lisplang
        hip(u0, u1, o0, o1, h, rh, ov, c, lis = '#e4e1d8') {
          u0 -= ov; u1 += ov; o0 -= ov; o1 += ov; const w = u1 - u0, d = o1 - o0, long = w > d, i = Math.min(w, d) / 2, A = long ? [u0 + i, (o0 + o1) / 2] : [(u0 + u1) / 2, o0 + i], B = long ? [u1 - i, (o0 + o1) / 2] : [(u0 + u1) / 2, o1 - i], T = h + rh, sl = Math.hypot(i, rh), a = v(u0, h, o0), b = v(u1, h, o0), e = v(u1, h, o1), g = v(u0, h, o1), p = v(A[0], T, A[1]), q = v(B[0], T, B[1]);
          const tri = (x, y, z, l) => Q('ge', x, y, z, z, [[0, 0], [l, 0], [l / 2, sl], [l / 2, sl]], c), quad = (x, y, z, k, l) => Q('ge', x, y, z, k, [[0, 0], [l, 0], [l - i, sl], [i, sl]], c);
          if (long) { quad(a, b, q, p, w); quad(e, g, p, q, w); tri(g, a, p, d); tri(b, e, q, d); } else { quad(b, e, q, p, d); quad(g, a, p, q, d); tri(a, b, p, w); tri(e, g, q, w); }
          t.flat('so', u0, u1, o0, o1, h - 0.02, '#cfccc2'); t.box('so', u0, u1, h - 0.16, h + 0.04, o0 - 0.03, o0, lis); t.box('so', u0 - 0.03, u0, h - 0.16, h + 0.04, o0, o1, lis); t.box('so', u1, u1 + 0.03, h - 0.16, h + 0.04, o0, o1, lis);
          if (!low) { const rp = (x, y) => { for (let s = -1; s <= 1; s += 2) Q('ge', [x[0], x[1] + 0.1, x[2]], [y[0], y[1] + 0.1, y[2]], [y[0] + s * 0.12, y[1] - 0.02, y[2] + 0.12], [x[0] + s * 0.12, x[1] - 0.02, x[2] + 0.12], [[0, 0], [2, 0], [2, 0.2], [0, 0.2]], c); }; rp(p, q); rp(a, p); rp(b, long ? q : p); rp(e, q); rp(g, long ? p : q); }
        },
        walls(b, h, c, m = 'pl', h0 = -1.4) { t.face(m, b.u0, b.u1, h0, h, b.o0, c); t.face(m, b.u0, b.u1, h0, h, b.o1, c); t.side(m, b.u0, b.o0, b.o1, h0, h, c); t.side(m, b.u1, b.o0, b.o1, h0, h, c); },
        // dinding samping: jendela kecil
        sides(b, fl, H, kus) { [b.u0, b.u1].forEach((u, q) => { const s = q ? 1 : -1; for (let i = 0; i < fl; i++) for (let o = b.o0 + 2.6; o < Math.min(b.o1 - 2, b.o0 + 16); o += 3.6) { const h = i * H + 1.1; t.side(night && R() < 0.35 ? 'ke' : 'ka', u + s * 0.02, o - 0.55, o + 0.55, h, h + 1.25, '#ffffff'); t.box('so', Math.min(u, u + s * 0.1), Math.max(u, u + s * 0.1), h - 0.1, h, o - 0.68, o + 0.68, kus); t.box('so', Math.min(u, u + s * 0.1), Math.max(u, u + s * 0.1), h + 1.25, h + 1.33, o - 0.62, o + 0.62, kus); [-0.58, 0, 0.58].forEach((x) => t.box('so', Math.min(u, u + s * 0.07), Math.max(u, u + s * 0.07), h, h + 1.25, o + x - 0.03, o + x + 0.03, kus)); } }); },
        datar(b, h, c, p = 0.7) { t.flat('pl', b.u0, b.u1, b.o0, b.o1, h, '#8d8b86'); t.box('pl', b.u0, b.u1, h, h + p, b.o0, b.o0 + 0.18, c); t.box('pl', b.u0, b.u1, h, h + p, b.o1 - 0.18, b.o1, c); t.box('pl', b.u0, b.u0 + 0.18, h, h + p, b.o0, b.o1, c); t.box('pl', b.u1 - 0.18, b.u1, h, h + p, b.o0, b.o1, c); t.box('so', b.u0 - 0.06, b.u1 + 0.06, h + p, h + p + 0.08, b.o0 - 0.08, b.o0 + 0.26, '#b9b6ae'); },
      };
      return t;
    };

    // ===== bangunan menurut jenis
    const S = {
      ruko(t, b) { // toko bertingkat: rolling door/kaca di bawah, kanopi, jendela & balkon di atas
        const W1 = b.u1 - b.u0, H = b.h / b.fl, n = Math.max(2, Math.round(W1 / 4.6)), w = W1 / n; t.walls(b, b.h, b.c); t.datar(b, b.h, b.c); t.sides(b, b.fl, H, '#6d6a64');
        for (let i = 0; i < n; i++) { const u = b.u0 + w * (i + 0.5), k = (i * 7 + b.z | 0) % 3; if (k) { t.face('ro', u - w / 2 + 0.35, u + w / 2 - 0.35, 0.05, 2.75, b.o0 - 0.03, ['#ffffff', '#b8c4cc', '#d2cfc4'][k]); } else { t.face(night ? 'ke' : 'ka', u - w / 2 + 0.35, u + w / 2 - 0.35, 0.05, 2.75, b.o0 - 0.03, '#ffffff'); [-1, 0, 1].forEach((q) => t.box('so', u + q * (w / 2 - 0.4) - 0.04, u + q * (w / 2 - 0.4) + 0.04, 0.05, 2.75, b.o0 - 0.09, b.o0, '#c9cbcc')); }
          t.box('pl', b.u0 + w * i - 0.2, b.u0 + w * i + 0.2, -0.5, b.h, b.o0 - 0.22, b.o0, b.c);
          for (let f = 1; f < b.fl; f++) { t.win(u, f * H + 0.95, w * 0.52, 1.5, b.o0, '#e6e5e0', 3); if ((i + f) % 2) t.ac(u + w * 0.38, f * H + 0.2, b.o0); } }
        t.box('pl', b.u1 - 0.2, b.u1 + 0.2, -0.5, b.h, b.o0 - 0.22, b.o0, b.c); for (let f = 1; f <= b.fl; f++) t.box('pl', b.u0 - 0.1, b.u1 + 0.1, f * H - 0.3, f * H, b.o0 - 0.3, b.o0, '#c6c3ba');
        t.box('so', b.u0 + 0.2, b.u1 - 0.2, 2.95, 3.07, b.o0 - 1.7, b.o0, '#7c8288'); for (let u = b.u0 + 0.4; u < b.u1; u += (W1 - 0.8) / 4) t.box('so', u - 0.03, u + 0.03, 2.72, 2.95, b.o0 - 1.65, b.o0, '#4d5257');
        t.box('so', b.u0 + W1 * 0.18, b.u1 - W1 * 0.18, 3.12, 4.32, b.o0 - 0.34, b.o0 - 0.1, b.sg[1]); t.sign(b.sg[0], b.u0 + W1 * 0.2, b.u1 - W1 * 0.2, 3.17, 4.27, b.o0 - 0.355);
        t.box('so', b.u0 + 2, b.u0 + 3.6, b.h + 0.2, b.h + 2, b.o0 + 4, b.o0 + 5.6, '#c26a2e'); // tandon air
      },
      super(t, b) { // supermarket: panel logam abu-abu, gerbang merah, lantai dasar kaca gelap
        const g = '#a9adb1'; t.walls(b, b.h, '#b4b7ba', 'pl'); t.flat('so', b.u0, b.u1, b.o0, b.o1, b.h, '#8b8f93');
        t.face(night ? 'ke' : 'ka', b.u0 + 0.6, b.u1 - 0.6, 0.1, 3, b.o0 - 0.03, '#ffffff'); for (let u = b.u0 + 0.6; u <= b.u1 - 0.5; u += 2.29) t.box('so', u - 0.05, u + 0.05, 0.1, 3, b.o0 - 0.1, b.o0, '#33363a');
        t.box('so', b.u0, b.u1, 3.0, 3.75, b.o0 - 0.5, b.o0, '#3b3e42'); t.box('so', b.u0, b.u1, 4.1, b.h + 0.25, b.o0 - 0.28, b.o0, g); for (let h = 4.5; h < b.h; h += 0.42) t.box('so', b.u0 - 0.02, b.u1 + 0.02, h, h + 0.05, b.o0 - 0.31, b.o0 - 0.26, '#7d8286'); for (let u = b.u0; u <= b.u1; u += 5.5) t.box('so', u - 0.1, u + 0.1, 4.1, b.h + 0.4, b.o0 - 0.4, b.o0, '#686d72');
        t.box('so', -4.2, 4.2, 3.75, b.h + 1.5, b.o0 - 1.5, b.o0 + 1, '#4a4d51'); t.box('so', -4.7, 4.7, 3.6, 4.5, b.o0 - 2.1, b.o0, '#c0211d'); [-4.4, 4.4].forEach((u) => t.box('so', u - 0.2, u + 0.2, -0.4, 3.6, b.o0 - 2, b.o0 - 1.6, '#c0211d')); t.box('so', -1.9, 1.9, 4.9, b.h + 2.1, b.o0 - 1.75, b.o0 - 1.5, '#c0211d'); t.face('lg', -1.55, 1.55, 5.2, b.h + 1.8, b.o0 - 1.77, '#ffffff', b.s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[1, 0], [0, 0], [0, 1], [1, 1]]);
        t.sign(1, -14.6, -6, 3.02, 3.72, b.o0 - 0.52); t.sign(12, 6, 14.6, 3.02, 3.72, b.o0 - 0.52);
        // totem merah di tepi jalan
        t.box('so', -9.9, -8.1, -0.4, 5.8, 7, 7.55, '#c0211d'); t.box('so', -10.1, -7.9, -0.4, 0.35, 6.8, 7.75, '#8f8c86'); [[6.985], [7.565]].forEach(([o]) => t.face('lg', -9.75, -8.25, 3.9, 5.4, o, '#ffffff', [[0, 0], [1, 0], [1, 1], [0, 1]])); [-9.905, -8.095].forEach((u) => t.side('so', u, 7.05, 7.5, 4, 5.3, '#e8e8e6'));
        [b.u0, b.u1].forEach((u, i) => { const q = i ? 1 : -1, x = [u, u + q * 0.12], a = Math.min(...x), e = Math.max(...x); t.box("so", a, e, 4.1, b.h + 0.25, b.o0, b.o1, g); for (let h = 4.5; h < b.h; h += 0.42) t.side("so", u + q * 0.13, b.o0, b.o1, h, h + 0.05, "#7d8286"); for (let o = b.o0; o <= b.o1; o += 5.6) t.box("so", Math.min(u, u + q * 0.2), Math.max(u, u + q * 0.2), -0.6, b.h + 0.4, o - 0.12, o + 0.12, "#686d72"); });
        for (let u = -23; u < 15; u += 3) t.flat('so', u - 0.05, u + 0.05, 9.4, 14, 0.075, '#c9c7bf'); // garis parkir
      },
      bata(t, b) { t.walls(b, b.h, '#ffffff', 'br'); t.datar(b, b.h, '#4b2d22', 0.2); t.box('so', b.u0 - 0.4, b.u1 + 0.4, b.h - 1.3, b.h + 0.5, b.o0 - 0.9, b.o0 + 0.3, '#43261d'); t.sign(b.sg[0], b.u0 + 3, b.u1 - 3, b.h - 1.1, b.h + 0.3, b.o0 - 0.92);
        for (let i = 0; i < 4; i++) { const u = b.u0 + 2.3 + i * 3.9; t.win(u, 0.6, 2.5, 2.1, b.o0, '#d8a62a', 2); } t.sides(b, 1, 4, '#d8a62a'); t.box('st', b.u0, b.u1 - 4.5, -0.4, 0.75, b.o0 - 3, b.o0 - 2.7, '#ffffff'); },
      gelap(t, b) { t.walls(b, b.h, '#dcd9d1'); t.datar(b, b.h, '#2a2c2f', 0.3); t.box('so', b.u0 - 0.2, b.u1 + 0.2, 3.05, b.h + 0.4, b.o0 - 1.1, b.o0, '#24262a'); t.sign(b.sg[0], b.u0 + 2, b.u1 - 2, 3.4, 4.7, b.o0 - 1.12); t.face(night ? 'ke' : 'ka', b.u0 + 0.6, 2, 0.1, 2.9, b.o0 - 0.03, '#ffffff'); for (let u = b.u0 + 0.6; u <= 2.01; u += (2 - b.u0 - 0.6) / 4) t.box('so', u - 0.05, u + 0.05, 0.1, 2.9, b.o0 - 0.1, b.o0, '#1c1d20'); t.face('ro', 3, b.u1 - 0.5, 0.05, 2.8, b.o0 - 0.03, '#9aa7b0'); t.sides(b, 1, 4, '#4a4a48'); },
      modern(t, b) { // gedung putih: bingkai besar, kaca hijau lebar di lantai atas, serambi berkolom
        const c = '#eceae6'; t.walls(b, b.h, c); t.datar(b, b.h, c, 0.5); const o = b.o0, a = b.u0 + 2.6, e = b.u1 - 2.6; t.box('pl', a - 0.8, a, 0, b.h, o - 1.5, o, c); t.box('pl', e, e + 0.8, 0, b.h, o - 1.5, o, c); t.box('pl', a - 0.8, e + 0.8, b.h - 1.9, b.h + 0.6, o - 1.5, o, c); t.box('pl', a - 1.6, e + 1.6, 3.3, 3.75, o - 2.6, o, c);
        t.face('ka', a, e, 3.8, b.h - 1.9, o - 0.35, '#ffffff'); for (let i = 0; i <= 7; i++) { const u = a + (e - a) * i / 7; t.box('so', u - 0.03, u + 0.03, 3.8, b.h - 1.9, o - 0.42, o - 0.34, '#9fb0ae'); } t.box('so', a, e, 5.2, 5.26, o - 0.42, o - 0.34, '#9fb0ae');
        for (let i = 0; i < 6; i++) t.win(a + (e - a) * (i + 0.5) / 6, b.h - 1.35, 1.1, 0.9, o - 1.5, '#d8d6d1', 1); [a, (a + e) / 2 - 1.3, (a + e) / 2 + 1.3, e].forEach((u) => t.box('pl', u - 0.22, u + 0.22, -0.4, 3.3, o - 2.4, o - 1.96, c));
        t.face('sg', a + 0.4, -1.7, 0.3, 3, o - 0.04, '#ffffff', [[0, 0.125], [1, 0.125], [1, 0.1875], [0, 0.1875]]); t.win(0, 0.05, 2, 2.6, o, '#3a3d40', 2); t.win(3.6, 0.9, 3, 1.4, o, '#d8d6d1', 4); t.box('pl', b.u0, b.u1, -0.5, 0.02, o - 3, o, '#b5b2aa');
        [[b.u0 - 0.1, b.u0 + 1.6], [b.u1 - 1.7, b.u1]].forEach(([p, q]) => { t.box('so', p, q, -0.4, 2.1, 9, 9.2, '#25272b'); t.box('pl', q, q + 0.45, -0.4, 2.4, 8.8, 9.3, c); }); t.sides(b, 2, 4, '#c9c7c2'); },
      villa(t, b) { // rumah putih dua lantai berbalkon + pagar putih bermotif miring
        const c = b.c, W1 = b.u1 - b.u0, o = b.o0; t.walls(b, b.h, c); t.datar(b, b.h, c, 0.5); t.sides(b, 2, 3.5, '#77736b');
        t.box('pl', b.u0, b.u0 + W1 * 0.56, 3.25, 3.55, o - 2.4, o, c); t.box('pl', b.u0, b.u0 + W1 * 0.56, 3.55, 4.4, o - 2.4, o - 2.25, c); t.box('so', b.u0, b.u0 + W1 * 0.56, 4.5, 4.56, o - 2.36, o - 2.3, '#4a4d50'); t.box('pl', b.u0, b.u1, b.h - 0.25, b.h, o - 1.6, o, '#d5d2cb'); [b.u0 + 0.2, b.u0 + W1 * 0.54].forEach((u) => t.box('pl', u - 0.17, u + 0.17, -0.4, 3.3, o - 2.35, o - 2, c));
        [[-5.5, 0.9, 2.6], [-1.5, 0.9, 2], [5.2, 1, 2.6]].forEach(([u, h, w]) => t.win(u, h, w, 1.5, o, '#54483c', 3)); [[-5.5, 4], [-1.2, 4], [5.2, 4.4]].forEach(([u, h]) => t.win(u, h, 2.2, 1.7, o, '#54483c', 2)); t.ac(2.6, 4.4, o);
        for (let u = -8; u < 3.2; u += 3.8) { t.box('pl', u - 0.18, u + 0.18, -0.4, 2, 10, 10.35, c); t.box('pl', u, u + 3.8, -0.4, 0.55, 10.08, 10.26, c); t.box('pl', u, u + 3.8, 1.55, 1.75, 10.1, 10.24, c); for (let k = 0; k < 3; k++) { const a = u + 0.4 + k * 1.1; Q('pl', t.v(a, 0.55, 10.17), t.v(a + 0.35, 0.55, 10.17), t.v(a + 1.05, 1.55, 10.17), t.v(a + 0.7, 1.55, 10.17), [[0, 0], [0.4, 0], [0.4, 1], [0, 1]], c); } }
        t.box('so', 3.6, 8, -0.1, 2.1, 10.1, 10.2, '#1e2023'); [3.4, 8.1].forEach((u) => t.box('pl', u - 0.22, u + 0.22, -0.4, 2.4, 9.95, 10.4, c)); },
      rumah(t, b) { // rumah satu lantai beratap limasan, teras, pagar besi
        const c = b.c, o = b.o0, m = (b.u0 + b.u1) / 2; t.walls(b, b.h - 0.8, c); t.hip(b.u0, b.u1, b.o0, Math.min(b.o1, b.o0 + 17), b.h - 0.8, 2.9, 0.9, b.r); if (b.o1 > b.o0 + 17) t.hip(b.u0, b.u1, b.o0 + 17, b.o1, b.h - 0.8, 2.6, 0.5, b.r);
        t.hip(b.u0 + 0.6, m + 0.4, o - 2.6, o + 1, 2.85, 1.3, 0.4, b.r); [b.u0 + 0.9, m].forEach((u) => t.box('pl', u - 0.14, u + 0.14, -0.4, 2.8, o - 2.5, o - 2.2, '#f0eee8')); t.box('pv', b.u0 + 0.4, m + 0.4, -0.4, 0.12, o - 2.8, o, '#c9b8a0'); t.box('so', m - 1.7, m - 0.8, 0.12, 2.3, o - 0.06, o, '#5a3c26');
        t.win(b.u0 + 2.2, 0.9, 1.9, 1.35, o, '#f0eee8', 3); t.win((m + b.u1) / 2 + 0.3, 0.9, 2.2, 1.35, o, '#f0eee8', 3); t.sides(b, 1, 3.4, '#f0eee8'); t.box('pl', b.u0, b.u1, -0.5, 0.45, o - 0.06, o, '#8a8478');
        const g = b.u0 + (b.u1 - b.u0) * 0.65; if (b.o0 >= 18 && b.u1 - b.u0 > 12) { t.box('pl', b.u0 + 0.4, g, -0.5, 0.6, 10, 10.25, c); t.face('pg', b.u0 + 0.4, g, 0.6, 1.9, 10.12, '#30343a'); for (let u = b.u0 + 0.4; u <= g + 0.1; u += (g - b.u0 - 0.4) / 3) t.box('pl', u - 0.2, u + 0.2, -0.5, 2.1, 9.95, 10.3, '#efede7'); t.face('pg', g + 0.3, b.u1 - 0.3, 0, 2, 10.12, '#30343a'); t.box('pl', b.u1 - 0.3, b.u1 + 0.1, -0.5, 2.1, 9.95, 10.3, '#efede7'); t.flat('gr', b.u0 + 0.4, g, 10.3, o - 2.8, 0.03, '#ffffff'); t.flat('pv', g, b.u1, 9.5, o, 0.05, '#8d8980'); } },
      kafe(t, b) { // kafe: kanopi kain lebar, muka kayu-kuning, lantai dua putih
        const o = b.o0; t.walls(b, b.h, '#e3e0d8'); t.datar(b, b.h, '#e3e0d8', 0.6); t.sides(b, 2, 3.6, '#5b5750'); t.face('so', b.u0 + 0.3, b.u1 - 0.3, 0, 3, o - 0.03, '#a87a35'); for (let u = b.u0 + 0.3; u < b.u1 - 0.3; u += 0.4) t.face('so', u, u + 0.03, 0, 3, o - 0.036, '#7a5522');
        for (let i = 0; i < 4; i++) { const u = b.u0 + 2.9 + i * 4.6; t.win(u, 0.35, 3, 2.2, o - 0.04, '#e0a92c', 3); }
        const A = -6.6; for (let i = 0; i < 8; i++) { const u0 = b.u0 + (b.u1 - b.u0) * i / 8, u1 = b.u0 + (b.u1 - b.u0) * (i + 1) / 8, um = (u0 + u1) / 2, dr = (x) => 0.25 * Math.cos((x - um) / (u1 - u0) * Math.PI); [[u0, um], [um, u1]].forEach(([p, q]) => { Q('so', t.v(p, 3.1 + dr(p), o + A), t.v(q, 3.1 + dr(q), o + A), t.v(q, 4.3, o), t.v(p, 4.3, o), [[0, 0], [1, 0], [1, 1], [0, 1]], '#48545e'); t.face('so', p, q, 2.8, 3.1 + 0.1, o + A, '#3b464f'); }); } for (let u = b.u0 + 0.2; u <= b.u1; u += 4.85) t.cyl('so', u, o + A + 0.1, -0.4, 3.2, 0.05, 0.05, '#2d3034', 6);
        for (let i = 0; i < 5; i++) t.win(b.u0 + 2 + i * 3.9, 4.75, 1.9, 1.6, o, '#4a4037', 2); t.sign(b.sg[0], -4.2, 4.2, 6.45, 7.35, o - 0.06);
        if (!low) for (let i = 0; i < 5; i++) { const u = b.u0 + 2 + i * 3.8, y = o - 3.4; t.cyl('so', u, y, 0, 0.72, 0.04, 0.04, '#2b2b2b', 5); t.box('so', u - 0.42, u + 0.42, 0.72, 0.77, y - 0.42, y + 0.42, '#8a5f33'); [-0.8, 0.8].forEach((q) => { t.box('so', u + q - 0.2, u + q + 0.2, 0.05, 0.45, y - 0.2, y + 0.2, '#6b4727'); }); } },
      sekolah(t, b) { // gedung panjang putih dua lantai beratap genteng + pendapa depan + pagar tiang putih + gapura batu
        const c = '#ebe9e3', o = b.o0, W1 = b.u1 - b.u0; t.walls(b, b.h, c); t.hip(b.u0, b.u1, b.o0, b.o1, b.h, 3.4, 1.1, '#c0714d'); t.box('pl', b.u0, b.u1, 3.3, 3.5, o - 1.3, o, '#d4d1c8'); t.box('pl', b.u0, b.u1, -0.6, 0.35, o - 0.08, o, '#6e7b86');
        for (let i = 0; i < 9; i++) { const u = b.u0 + W1 * (i + 0.5) / 9; t.win(u, 4.3, 2.4, 1.5, o, '#3f5f86', 4); if (i !== 5) t.win(u, 1, 2.4, 1.5, o, '#3f5f86', 4); t.box('pl', b.u0 + W1 * i / 9 - 0.16, b.u0 + W1 * i / 9 + 0.16, -0.5, b.h, o - 0.2, o, c); }
        t.sides(b, 2, 3.4, '#3f5f86'); { const a = 2, e = 9.5; t.hip(a, e, o - 6.5, o - 0.2, 3.7, 2.6, 0.9, '#a9603f'); [a + 0.3, e - 0.3].forEach((u) => [o - 6.2, o - 3.2].forEach((q) => t.box('pl', u - 0.2, u + 0.2, -0.4, 3.7, q - 0.2, q + 0.2, c))); t.box('pv', a, e, -0.4, 0.2, o - 6.5, o, '#a8a29a'); }
        const y = 8.85; for (let u = 1; u <= 23.6; u += 4.5) { t.box('pl', u - 0.27, u + 0.27, -0.5, 2.0, y - 0.27, y + 0.27, '#efede8'); t.box('pl', u - 0.36, u + 0.36, 2.0, 2.12, y - 0.36, y + 0.36, '#d9d6cf'); t.cyl('pl', u, y, 2.12, 2.3, 0.2, 0.26, '#efede8'); t.cyl('pl', u, y, 2.3, 2.52, 0.26, 0.02, '#efede8'); if (u < 19) { t.face('pg', u + 0.27, u + 4.23, 0.3, 1.8, y, '#1d1f22'); t.box('pl', u + 0.27, u + 4.23, -0.5, 0.3, y - 0.12, y + 0.12, '#b8b5ad'); } }
        { let k = 1.55, h = -0.4; [[0.7, 1], [0.35, 1.12], [1.5, 0.86], [0.3, 1.1], [0.55, 0.85], [0.25, 0.98], [0.45, 0.7], [0.22, 0.82], [0.4, 0.52], [0.5, 0.3]].forEach(([d, s]) => { t.box('st', -5.1 - k * s, -5.1 + k * s, h, h + d, 9.4 - s * 1.15, 9.4 + s * 1.15, '#4d4d50'); h += d; }); } // gapura batu hitam
        t.flat('gr', 0, 21, 9, o - 7, 0.03, '#ffffff'); t.flat('pv', b.u0, 0, 9, o, 0.04, '#8b877f'); t.box("so", -11.9, -7, -0.4, 2.05, 8.6, 8.8, "#d9d6cf"); t.sign(10, -11.7, -7.2, 1.35, 1.8, 8.58); },
    };
    // ===== bahan
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, roughness: 0.88, vertexColors: true }, o)), nm = (n, m, k) => (low ? {} : { normalMap: N.rep(n + '_n', m), normalScale: new THREE.Vector2(k, k) }), d3 = new THREE.Color(1, 1, 1);
    const kaca = (e) => std({ color: new THREE.Color(0x2c3a45).convertSRGBToLinear(), roughness: 0.1, metalness: 0.45, envMap: World.envMap, envMapIntensity: 0.95, emissive: new THREE.Color(0xffd79a), emissiveIntensity: e });
    const cv = (w, h, f) => { const c = Tex.canvas(w, h); f(c.getContext('2d'), w, h); const t = Tex.make(c, true); t.anisotropy = low ? 1 : 4; return t; };
    const SG = [['KLINIK GIGI SEHAT', '#ffffff', '#1c5f8a'], ['BUAH & SAYUR SEGAR', '#1d3f8a', '#ffffff'], ['Rumah Makan Bata Merah', '#43261d', '#f2c45a'], ['STUDIO FOTO LANGSEP', '#24262a', '#f1f1ee'], ['TOKO LISTRIK TERANG', '#2b4a7a', '#ffffff'], ['OPTIK MALANG JAYA', '#8d2a22', '#ffffff'], ['GEDUNG LANGSEP 9', '#23262b', '#d8dade'], ['KOPI LANGSEP', '#e3e0d8', '#5a3a1c'], ['APOTEK SUMBER WARAS', '#1f6b46', '#ffffff'], ['BIMBEL CERDAS', '#4a4f55', '#ffd23f'], ['GEDUNG PENDIDIKAN MALANG', '#ebe9e3', '#25384f'], ['ATM CENTER', '#b32c37', '#ffffff'], ['ROTI  •  APOTEK  •  ATM', '#3b3e42', '#ffd98a'], ['PROMO AKHIR TAHUN', '#e9d7cf', '#7c2338'], ['PERPUSTAKAAN UMUM KOTA MALANG', '#efece4', '#7a2a1e'], ['MUSEUM BRAWIJAYA', '#e9e6dd', '#3c3a34']];
    const kt = Nyata._kt || (Nyata._kt = {}); // gambar dipakai bersama semua kawasan
    const sg = kt.sg || (kt.sg = cv(1024, 1024, (q) => { q.textAlign = 'center'; q.textBaseline = 'middle'; SG.forEach(([s, b, f], i) => { q.fillStyle = b; q.fillRect(0, i * 64, 1024, 64); q.fillStyle = f; q.font = (i === 2 || i === 7 ? 'italic bold 46px Georgia' : 'bold 46px Arial'); q.fillText(s, 512, i * 64 + 34, 980); }); }));
    const lg = kt.lg || (kt.lg = cv(256, 256, (q) => { q.fillStyle = '#c0211d'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#fff'; q.fillRect(20, 20, 216, 216); q.fillStyle = '#1a1a1c'; q.fillRect(34, 34, 188, 140); q.fillStyle = '#fff'; q.font = '900 96px Arial'; q.textAlign = 'center'; q.fillText('SM', 128, 138); q.fillStyle = '#c0211d'; q.font = '900 34px Arial'; q.fillText('SWALAYAN', 128, 216, 200); }));
    const ad = kt.ad || (kt.ad = cv(1024, 600, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#bfe0f2'); g.addColorStop(1, '#f4bcd4'); q.fillStyle = g; q.fillRect(0, 0, w, h); const r = U.rng(3); for (let i = 0; i < 26; i++) { const x = r() * w, y = h * 0.62 + r() * h * 0.4, s = 40 + r() * 50; for (let k = 0; k < 7; k++) { const a = k * 0.9; q.fillStyle = ['rgba(240,130,170,.7)', 'rgba(250,190,215,.8)', 'rgba(255,235,240,.8)'][(i + k) % 3]; q.beginPath(); q.ellipse(x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.4, s * 0.5, s * 0.32, a, 0, 7); q.fill(); } } q.textAlign = 'center'; q.fillStyle = '#23408e'; q.font = '900 120px "Arial Black", Arial'; q.fillText('WANGI TAHAN LAMA', w / 2, 190, 940); q.fillStyle = '#ffffff'; q.fillRect(172, 238, 680, 82); q.fillStyle = '#b02a63'; q.font = 'bold 54px Arial'; q.fillText('Parfum mewah kelas dunia', w / 2, 298, 640); }));
    const pg = kt.pg || (kt.pg = cv(128, 128, (q) => { q.clearRect(0, 0, 128, 128); q.fillStyle = '#fff'; for (let x = 4; x < 128; x += 16) { q.fillRect(x, 0, 4, 128); } q.fillRect(0, 8, 128, 7); q.fillRect(0, 108, 128, 7); q.lineWidth = 3; q.strokeStyle = '#fff'; for (let x = 14; x < 128; x += 32) { q.beginPath(); q.arc(x, 62, 9, 0, 7); q.stroke(); } })); pg.repeat.set(1 / 1.3, 1 / 1.5);
    const mats = {
      pl: std(Object.assign({ map: N.rep('plaster', 4), color: d3.clone().multiplyScalar(1.45) }, nm('plaster', 4, 0.5))), ge: std(Object.assign({ map: N.rep('genteng', 3.2), color: new THREE.Color(1.25, 1.5, 1.6) }, nm('genteng', 3.2, 1))), br: std(Object.assign({ map: N.rep('brick', 2) }, nm('brick', 2, 0.9))), st: std(Object.assign({ map: N.rep('stone', 1.4), color: d3.clone().multiplyScalar(1.6) }, nm('stone', 1.4, 0.9))),
      pv: std(Object.assign({ map: N.rep('paving', 2.4), color: d3.clone().multiplyScalar(2.3), polygonOffset: true, polygonOffsetFactor: -1 }, nm('paving', 2.4, 0.7))), gr: std({ map: N.rep('grass', 2.6), color: new THREE.Color(0x9cc878).convertSRGBToLinear().multiplyScalar(dark) }), so: std({ roughness: 0.62, metalness: 0.05 }), ro: std({ map: N.rep('shutter', 2.2), roughness: 0.6, color: d3.clone().multiplyScalar(1.3) }), as: N.asphalt(false, tint),
      ka: kaca(night ? 0.03 : 0), ke: kaca(0.5), sg: std({ map: sg, emissive: 0xffffff, emissiveMap: sg, emissiveIntensity: night ? 0.7 : 0, roughness: 0.6 }), lg: std({ map: lg, emissive: 0xffffff, emissiveMap: lg, emissiveIntensity: night ? 0.8 : 0 }), ad: std({ map: ad, emissive: 0xffffff, emissiveMap: ad, emissiveIntensity: night ? 0.7 : 0 }), pg: std({ map: pg, alphaTest: 0.35 }),
    };
    // ---- langkah terakhir tiap potongan: jadikan mesh. lain(D) = tambahan milik kawasan
    const flush = (more = {}, casts = ['pl', 'ge', 'so', 'br', 'st'], lain) => {
      Object.assign(mats, more);
      secs.forEach((sec) => sec.jobs.push(function* () {
        const D = sec.data; for (const k of Object.keys(D.M || {})) {
          const q = D.M[k], n = q.n * 4, f = q.f, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), T = new Float32Array(n * 2), C = new Float32Array(n * 3), I = n < 65536 ? new Uint16Array(q.n * 6) : new Uint32Array(q.n * 6);
          for (let i = 0; i < n; i++) { const o = i * 11, a = i * 3; P[a] = f[o]; P[a + 1] = f[o + 1]; P[a + 2] = f[o + 2]; Nn[a] = f[o + 3]; Nn[a + 1] = f[o + 4]; Nn[a + 2] = f[o + 5]; T[i * 2] = f[o + 6]; T[i * 2 + 1] = f[o + 7]; C[a] = f[o + 8]; C[a + 1] = f[o + 9]; C[a + 2] = f[o + 10]; }
          for (let i = 0; i < q.n; i++) { const a = i * 4, o = i * 6; I[o] = a; I[o + 1] = a + 1; I[o + 2] = a + 2; I[o + 3] = a; I[o + 4] = a + 2; I[o + 5] = a + 3; }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
          const cast = shadows && casts.includes(k), o = new THREE.Mesh(g, mats[k]); o.castShadow = cast; o.receiveShadow = shadows; W._addTile(o, { cast }); yield;
        }
        if (lain) yield* lain(D);
      }));
    };
    return { N, low, R, Q, job, tools, S, mats, std, cv, nm, flush };
  },
  build(W, scene, dark, shadows, night, tint) {
    if (!this.on) return;
    const { N, low, R, Q, job, tools, S, flush } = this._kit(W, dark, shadows, night, tint, 'langsep'), di = (s, z, fn, r, o = 8) => { const p = this.fr(s, z).P(0, o); job(p[0], p[1], fn, r); };
    this.B.forEach((b) => di(b.s, b.z, () => { S[b.t](tools(this.fr(b.s, b.z)), b); }, 32, (b.o0 + b.o1) / 2));

    // ===== halaman depan bangunan mengikuti tanah
    this.H.forEach(([s, z0, z1, o1, c]) => di(s, (z0 + z1) / 2, () => {
      const n = Math.ceil((z1 - z0) / 5), no = Math.max(1, Math.ceil((o1 - 6) / 4)), G = []; for (let i = 0; i <= n; i++) { const f = this.fr(s, z0 + (z1 - z0) * i / n), r = []; for (let j = 0; j <= no; j++) { const o = 5.95 + (o1 + 0.3 - 5.95) * j / no, p = f.P(0, o), g = W.terrainH(p[0], p[1]) + 0.06, wk = !j && ![0.5, W.SW / 2, W.SW].some((q) => { const w = f.P(0, 3.7 + q); return W._otherRoad(w[0], w[1], s > 0 ? Nyata.Dieng.J.l5 : Nyata.Dieng.J.l6); }); r.push([p[0], wk ? f.y + 0.24 : g, p[1]]); /* tanpa trotoar (mulut persimpangan): paving rata tanah */ if (!j) { const q = f.P(0, 6.25); r.push([q[0], W.terrainH(q[0], q[1]) + 0.06, q[1]]); } } G.push(r); }
      for (let i = 0; i < n; i++) { const a = G[i][0], b = G[i + 1][0], dn = (p) => [p[0], p[1] - 0.5, p[2]]; Q("pv", a, b, dn(b), dn(a), [[0, 0], [5, 0], [5, 0.5], [0, 0.5]], c === "asp" ? "#8b8780" : c); }
      for (let i = 0; i < n; i++) for (let j = 0; j + 1 < G[i].length; j++) { const V = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]; Q(c === 'asp' ? 'as' : 'pv', ...V, V.map((p) => [p[0], p[2]]), c === 'asp' ? '#ffffff' : c); }
    }, (z1 - z0) / 2 + 8));
    // ===== pagar tembok kebun, papan reklame, kios ATM, pot palem, gerobak
    di(1, 2514.5, () => { const f = this.fr(1, 2514.5), t = tools(f); t.box('pl', -14, 14.5, -0.6, 1.75, 8.35, 8.55, '#dedbd2'); t.box('so', -14.05, 14.55, 1.75, 1.85, 8.28, 8.62, '#9a4e33'); for (let u = -14; u < 15; u += 4.07) t.box('pl', u - 0.18, u + 0.18, -0.6, 2.05, 8.25, 8.65, '#e8e5dc'); });
    di(1, 2497, () => { const t = tools(this.fr(1, 2497)); t.box('so', -0.8, 0.8, -0.2, 3.3, 7, 8.6, '#e4e6e8'); t.box('so', -0.95, 0.95, 3.3, 4, 6.85, 8.75, '#b32c37'); t.sign(11, -0.9, 0.9, 3.4, 3.9, 6.83); t.face('ka', -0.6, 0.6, 0.15, 2.5, 6.98, '#ffffff'); });
    di(1, 2410.4, () => { const t = tools(this.fr(1, 2410.4)); t.cyl('so', 0, 5.6, -0.5, 8.4, 0.36, 0.34, '#1d2126', 12); t.box('so', -0.3, 0.3, 7.9, 13.4, 1.4, 10.4, '#2c2f33'); [[-0.33, 1], [0.33, 0]].forEach(([u, k]) => { Q('ad', t.v(u, 8.1, k ? 10.3 : 1.5), t.v(u, 8.1, k ? 1.5 : 10.3), t.v(u, 13.2, k ? 1.5 : 10.3), t.v(u, 13.2, k ? 10.3 : 1.5), [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff'); }); });
    this.PALM.forEach((z) => di(1, z, () => { const t = tools(this.fr(1, z)); t.cyl('so', 0, 5.1, 0.1, 0.62, 0.72, 0.68, z % 2 ? '#c9b43a' : '#8a877f', 10); t.cyl('so', 0, 5.1, 0.58, 0.58, 0.68, 0.02, '#4a3a28', 10); }, 4));
    this.GER.forEach(([s, z, o, c, pay]) => di(s, z, () => { const t = tools(this.fr(s, z)); t.box('so', -0.85, 0.85, 0.45, 1.05, o - 0.4, o + 0.4, c); t.box('ka', -0.8, 0.8, 1.05, 1.6, o - 0.34, o + 0.34, '#ffffff'); t.box('so', -1.05, 1.05, 2.0, 2.08, o - 0.65, o + 0.6, c); [-0.8, 0.8].forEach((u) => [-0.36, 0.36].forEach((q) => t.box('so', u - 0.025, u + 0.025, 0.1, 2.0, o + q - 0.025, o + q + 0.025, '#d8d5cc'))); [-0.45, 0.45].forEach((q) => { for (let i = 0; i < 10; i++) { const a = i * 0.62832, b = a + 0.62832, p = (g, r) => t.v(Math.cos(g) * r, 0.36 + Math.sin(g) * r, o + q); Q('so', p(a, 0.34), p(b, 0.34), p(b, 0.27), p(a, 0.27), [[0, 0], [1, 0], [1, 1], [0, 1]], '#1b1c1e'); } });
      if (pay) { t.cyl('so', 1.9, o, 0, 2.5, 0.025, 0.025, '#d0d0cc', 5); t.cyl('so', 1.9, o, 2.05, 2.6, 1.25, 0.03, pay, 8); t.box('so', 1.5, 2.3, 0.65, 0.7, o - 0.35, o + 0.35, '#2f6da3'); [1.2, 2.6].forEach((u) => t.box('so', u - 0.16, u + 0.16, 0, 0.42, o - 0.16, o + 0.16, '#b3372c')); } }, 5));

    flush();
    // ===== mobil & motor parkir, tanaman pagar
    const HEX = ['#101114', '#e9eaea', '#a4a8ad', '#c9cbcb', '#5c6066', '#7a1a1c', '#2b3a55', '#6b5d4c', '#dfe0e0'], q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    ['hatch', 'mpv'].forEach((ty, i) => {
      const L = this.CARS.filter((c) => c[4] === i), G = N.carGeo(ty), put = (k, m) => { const [s, z, o, x] = L[k], f = this.fr(s, z), p = f.P(0, o); q.setFromAxisAngle(Y, f.r + (x ? (k % 3 ? Math.PI / 2 : -Math.PI / 2) : s > 0 ? Math.PI : 0)); m.compose(v.set(p[0], W.terrainH(p[0], p[1]) + 0.07, p[1]), q, one); };
      W._tiled(scene, G[0], new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, roughness: 0.28, metalness: 0.2, envMapIntensity: 0.75 }), L.length, (k, m, c) => { put(k, m); c.set(HEX[L[k][5]]).convertSRGBToLinear(); }, { color: true, cast: shadows, max: 160, parkir: { jenis: 'mobil', len: N.CARS[ty].len, wid: N.CARS[ty].wid, n: 2 } });
      W._tiled(scene, G[1], new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, vertexColors: true, roughness: 0.22, metalness: 0.1, envMapIntensity: 0.7 }), L.length, put, { cast: false, max: 160, parkir: true });
    });
    const MT = []; [[1, 2383, 13.6, 9], [1, 2399, 13.4, 8], [1, 2459.5, 13.4, 6], [1, 2479, 9.6, 5], [-1, 2488.6, 8.2, 6], [-1, 2464, 9, 4], [1, 2586, 8.6, 5], [-1, 2510.6, 15, 5], [1, 2637, 9, 4]].forEach(([s, z, o, n]) => { for (let k = 0; k < n; k++) MT.push([s, z + k * 0.85, o]); });
    [0, 1, 2].forEach((g) => { const L = MT.filter((_, i) => i % 3 === g); W._tiled(scene, N.motor(g + 3, true), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }), L.length, (k, m) => { const [s, z, o] = L[k], f = this.fr(s, z), p = f.P(0, o); q.setFromAxisAngle(Y, f.r + Math.PI / 2 + 0.25); m.compose(v.set(p[0], W.terrainH(p[0], p[1]) + 0.07, p[1]), q, one); }, { cast: false, max: 110, parkir: { jenis: 'motor', len: 1.9, wid: 0.66, n: 1 } }); });
    const B = [], hedge = (s, z0, z1, o, h) => { for (let z = z0; z < z1; z += 0.7) { const p = this.fr(s, z).P(0, o + (R() - 0.5) * 0.3); B.push([p[0], W.terrainH(p[0], p[1]), p[1], h * (0.8 + R() * 0.4)]); } }; hedge(1, 2543, 2559, 9.7, 1.1); hedge(-1, 2534, 2545, 11, 1.3); hedge(-1, 2518, 2526, 11, 1.1); hedge(-1, 2427, 2436, 11.2, 1.2); hedge(1, 2411.5, 2412.8, 7.5, 1); hedge(1, 2501, 2528, 9.6, 1.5); hedge(1, 2630.6, 2632, 10, 1.4);
    const mt = N.leafMat(dark); W._tiled(scene, N.Cyber.bushGeo(low ? 7 : 12), mt, B.length, (k, m, c) => { const b = B[k], h = 0.85 + R() * 0.35; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, new THREE.Vector3(b[3], b[3], b[3])); c.setRGB(h * 0.95, h, h * 0.8); }, { color: true, cast: false, max: 150 });
  },
};
