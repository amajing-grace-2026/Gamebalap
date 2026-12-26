/* ------------------------------------------------------------------
   SIMPANG BALAPAN: pelataran aspal lebar di ujung utara Jl. Besar Ijen, taman bundar bertanaman hias
   dengan patung di tengah dan tulisan merah, gedung putih di utara, rumah-rumah berhalaman di timur & selatan.
   Garis jalan & petak bangunan dari OpenStreetMap; bentuk taman, muka gedung, dan tanaman adalah
   perkiraan dari pengamatan foto jalan.
   Arah: sudut a = derajat searah jarum jam dari utara, dihitung dari pusat taman.
   ------------------------------------------------------------------ */
Nyata.Balapan = {
  R: 21.8, // tepi kanstin taman
  RP: 18.5, // tepi luar pagar tanaman (di sini mobil tertahan)

  prep(W) {
    const D = W.D, P = D.pts, rs = D.roads, C = { x: 1236.44, z: 1475.92 }, I = Nyata.Ijen;
    if (!(rs[161] && rs[161].rb && /Balapan/.test(rs[161].name) && rs[159] && !rs[159].name && rs[160] && !rs[160].name && Math.hypot(P[rs[159].chain[0]][0] - 1188, P[rs[159].chain[0]][2] - 1506) < 3)) return; // data peta berubah: pakai versi umum
    this.on = true; this.W = W; this.C = C; this.seg = { road: { name: 'Jl. Simpang Balapan' } }; [159, 160, 161].forEach((i) => { rs[i].bal = true; });
    this.ij = I._line(P, rs, [35, 36, 47, 37]);
    // tepi luar pelataran: [x, z] berurutan searah jarum jam dari pojok barat laut
    const tepi = [[1213.6, 1427.5], [1219.5, 1435], [1227, 1440], [1236, 1441.6]]; for (let a = 10; a <= 176; a += 8) { const t = a * Math.PI / 180; tepi.push([C.x + Math.sin(t) * 33.8, C.z - Math.cos(t) * 33.8]); } tepi.push([1226, 1508.6], [1214, 1508.6], [1205, 1511], [1198, 1516], [1189.6, 1521.5]);
    const barat = []; for (let z = 1518; z > 1429; z -= 4) { const n = I.near(this.ij, 1205, z), q = I.pt(this.ij, n.s), a = I.pt(this.ij, n.s - 4), b = I.pt(this.ij, n.s + 4), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; let nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l; if (nx < 0) { nx = -nx; nz = -nz; } barat.push([q[0] + nx * 5, q[2] + nz * 5]); } barat.sort((p, q) => q[1] - p[1]);
    const L = tepi.concat(barat), n = 720, rr = this.rr = new Float32Array(n);
    for (let k = 0; k < n; k++) { const t = k / n * 2 * Math.PI, dx = Math.sin(t), dz = -Math.cos(t); let m = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], ax = p[0] - C.x, az = p[1] - C.z, ex = q[0] - p[0], ez = q[1] - p[1], det = dx * ez - dz * ex; if (Math.abs(det) < 1e-9) continue; const r = (ax * ez - az * ex) / det, s = (ax * dz - az * dx) / det; if (r > 0 && s >= -1e-6 && s <= 1 + 1e-6) m = Math.max(m, r); } rr[k] = m || 30; }
    this.a0 = this.sudut(tepi[0][0], tepi[0][1]) - 360; this.a1 = this.sudut(1189.6, 1521.5); // tepi luar: a0..a1 lewat utara-timur-selatan
    [159, 160, 161].forEach((i) => rs[i].chain.forEach((k) => { const p = P[k]; if (I.near(this.ij, p[0], p[2]).d > 7) p[1] = this.H(p[0], p[2]); }));
    // ---- medan
    const T = D.terrain, samping = [I._line(P, rs, [163]), I._line(P, rs, [164])]; T.h = T.h.slice(); for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step, d = Math.hypot(x - C.x, z - C.z); if (d > 92) continue; const q = I.near(this.ij, x, z); if (x < q.x && q.d > 4) continue; const f = U.clamp((d - 56) / 36, 0, 1), k = j * T.nx + i; let h = this.H(x, z); if (d > 34) samping.forEach((l) => { const p = I.near(l, x, z), t = U.clamp((p.d - 8) / 24, 0, 1); h += (p.y - h) * (1 - t * t * (3 - 2 * t)); }); T.h[k] += (h - 0.14 - T.h[k]) * (1 - f * f * (3 - 2 * f)); }
    W.T = T;
    // ---- bangunan yang dibuat ulang
    const out = (x, z) => (x > 1224 && x < 1254 && z > 1388 && z < 1418) || (x > 1218 && x < 1250 && z > 1532 && z < 1564) || (x > 1286 && x < 1314 && z > 1498 && z < 1525) || (x > 1252 && x < 1266 && z > 1425 && z < 1439);
    D.buildings = D.buildings.filter((b) => !out(b[0], b[2])); D.buildings.forEach((b) => { if (Math.hypot(b[0] - C.x, b[2] - C.z) < 92 && b[0] > 1212) b[1] = W.terrainH(b[0], b[2]); });
    D.real = Object.assign({}, D.real, { polys: D.real.polys.filter((q) => { let x = 0, z = 0, m = 0; for (let i = 3; i + 1 < q.length; i += 2) { x += q[i] / 10; z += q[i + 1] / 10; m++; } return !out(x / m, z / m); }), signs: D.real.signs.filter((s) => !out(s[0], s[2])) });
    // ---- pohon: [sudut, jarak dari tepi aspal, ukuran, palem?]
    D.trees = D.trees.filter((t) => { const d = Math.hypot(t[0] - C.x, t[2] - C.z); return d > 62 || t[0] < I.near(this.ij, t[0], t[2]).x || !(this.dalam(t[0], t[2], 16)); });
    [[-19, 5, 1.45], [-27, 11, 1.2], [-12, 12, 0.9], [57, 9, 1.0], [64, 15, 0.95], [97, 5, 1.15], [103, 13, 0.8], [126, 7, 0.95], [157, 5.5, 1.05], [165, 6.5, 0.85], [172, 9, 0.65], [195, 5, 1.6], [206, 9, 1.45], [214, 5, 1.1], [218, 14, 1.3]].forEach(([a, o, s, p]) => { const q = this.luar(a, o); D.trees.push([q[0], this.H(q[0], q[1]) - 0.05, q[1], p || 0, s]); });
    [[62, 12.5, 0.33], [150, 13, 0.36], [205, 12, 0.3], [300, 12.5, 0.34], [20, 8, 0.4], [245, 8.5, 0.38]].forEach(([a, r, s]) => { const q = this.pos(a, r); D.trees.push([q[0], this.pl(q[0], q[1]) + this.bukit(r), q[1], 1, s]); });
    [[100, 13, 0.42], [330, 11, 0.36], [185, 14, 0.4]].forEach(([a, r, s]) => { const q = this.pos(a, r); D.trees.push([q[0], this.pl(q[0], q[1]) + this.bukit(r), q[1], 0, s]); });
    this.CEMARA = [[24, 5, 15], [27, 7.5, 13], [36, 4.5, 14], [47, 5.5, 13], [54, 12, 11], [113, 6, 12.5], [119, 9, 11], [70 + 24, 17, 12], [131, 14, 10]];
    // pelataran menggantikan gambar jalan, trotoar, lampu, dan kabel di dalamnya
    const Dg = Nyata.Dieng, op = Dg.onPlate, ct = Dg.cut; Dg.onPlate = (x, z) => op.call(Dg, x, z) || this.dalam(x, z, 0); Dg.cut = (x, z) => ct.call(Dg, x, z) || this.dalam(x, z, 3);
  },
  // bidang miring yang mewakili tinggi pelataran; dekat Jl. Ijen mengikuti tinggi Jl. Ijen
  pl(x, z) { return 22.25 - 0.0103 * U.clamp(x - 1236, -60, 60) - 0.0093 * U.clamp(z - 1476, -60, 60); },
  H(x, z) { const q = Nyata.Ijen.near(this.ij, x, z), t = U.clamp((q.d - 6.9) / 12, 0, 1); return q.y + (this.pl(x, z) - q.y) * t * t * (3 - 2 * t); },
  sudut(x, z) { const a = Math.atan2(x - this.C.x, this.C.z - z) * 180 / Math.PI; return a < 0 ? a + 360 : a; },
  pos(a, r) { const t = a * Math.PI / 180; return [this.C.x + Math.sin(t) * r, this.C.z - Math.cos(t) * r]; },
  rt(a) { const f = (((a % 360) + 360) % 360) * 2, i = Math.floor(f) % 720; return this.rr[i] + (this.rr[(i + 1) % 720] - this.rr[i]) * (f - Math.floor(f)); },
  lebar(a) { a = ((a % 360) + 360) % 360; const n = (c, w) => U.clamp(1 - (Math.abs(a - c) - w) / 6, 0, 1); return 7.4 + 7 * n(40, 24) + 5 * n(112, 14); }, // tepi rumput melebar di depan halaman rumah
  luar(a, o) { return this.pos(a, this.rt(a) + o); },
  dalam(x, z, m) { if (!this.on || x < 1180 || x > 1300 || z < 1400 || z > 1545) return false; const r = Math.hypot(x - this.C.x, z - this.C.z); return r < this.rt(this.sudut(x, z)) + m; },
  bukit: (r) => 0.3 + 0.75 * U.clamp(1 - (r * r) / 300, 0, 1),
  // permukaan yang dilalui mobil: aspal pelataran, tepi taman, tepi rumput
  muka(x, z) {
    if (!this.on || x < 1180 || x > 1300 || z < 1400 || z > 1545) return null;
    const r = Math.hypot(x - this.C.x, z - this.C.z), a = this.sudut(x, z), R = this.rt(a);
    if (r < this.R) return { y: this.pl(x, z) + 0.28, seg: null };
    if (r < R) return { y: this.H(x, z) + 0.05, seg: this.seg };
    return null;
  },
  tepiY(x, z) { return this.dalam(x, z, 15) && this.dalam(x, z, this.lebar(this.sudut(x, z))) ? this.H(x, z) + 0.12 : null; }, // tepi rumput
  // jalan yang bukan bagian pelataran
  lain(x, z, m) { const L = this.W._cell(x, z); return !!L && L.some((g) => { if (!g.road || g.road.bal) return false; const dx = g.bx - g.ax, dz = g.bz - g.az, t = U.clamp(((x - g.ax) * dx + (z - g.az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(g.ax + dx * t - x, g.az + dz * t - z) < g.hw + m; }); },

  // letak bangunan: titik pangkal, arah masuk, kotak [u0, u1, o0, o1]
  RUMAH: {
    utara: { x: 1236.5, z: 1413.6, nx: 0.39, nz: -0.92, b: { u0: -12.5, u1: 12.5, o0: 0, o1: 21, h: 7.8 } },
    selatan: { x: 1242.7, z: 1520.3, nx: -0.37, nz: 0.93, b: { u0: -10.5, u1: 10.5, o0: 18, o1: 34, h: 4.8, s: 1, z: 1, c: '#f1ead9', r: '#dd9360' } },
    timur: { x: 1269.8, z: 1489.7, nx: 0.927, nz: 0.375, b: { u0: -7.5, u1: 8, o0: 18, o1: 32, h: 4.6, s: 1, z: 1, c: '#efe9da', r: '#b98a63' } },
  },
  fr(k) { const q = this.RUMAH[k], l = Math.hypot(q.nx, q.nz), o = q.b.o0; return Nyata.Ijen.frame(q.x, q.z, q.nx / l, q.nz / l, this.H(q.x + q.nx * o, q.z + q.nz * o) - 0.1); },
  boxes() {
    if (!this.on) return [];
    const W = this.W, T = W.T, D = W.D, O = [];
    Nyata.Langsep._rata(W, [163, 164, 36, 47, 37].map((i) => D.roads[i]), [1180, 1320, 1400, 1550]);
    for (let it = 0; it < 3; it++) for (let a = 0; a < 360; a += 3) for (let r = 0; r <= this.rt(a) + 5; r += 3) { const [x, z] = this.pos(a, r), e = W.terrainH(x, z) - this.H(x, z) + 0.04; if (e <= 0) continue; const i = Math.floor((x - T.x0) / T.step), j = Math.floor((z - T.z0) / T.step); [0, 1].forEach((u) => [0, 1].forEach((v) => { T.h[(j + v) * T.nx + i + u] -= e; })); }
    const bx = (f, u0, u1, o0, o1) => { const c = f.P((u0 + u1) / 2, (o0 + o1) / 2); O.push({ x: c[0], z: c[1], hw: (o1 - o0) / 2, hd: (u1 - u0) / 2, c: Math.cos(f.r), s: Math.sin(f.r) }); };
    Object.keys(this.RUMAH).forEach((k) => { const f = this.fr(k), b = this.RUMAH[k].b; bx(f, b.u0, b.u1, b.o0, b.o1); if (k !== 'utara') bx(f, b.u0 + 0.4, b.u1, 9.95, 10.3); });
    { const f = this.fr('utara'); bx(f, 9, 24, -9.6, -8.6); }
    return O;
  },

  build(W, scene, dark, shadows, night, tint) {
    if (!this.on) return;
    const kit = Nyata.Langsep._kit(W, dark, shadows, night, tint, 'balapan'), { N, low, Q, R, job, tools, S } = kit, C = this.C, lin = (h) => new THREE.Color(h).convertSRGBToLinear();
    const V = (a, r, h, isl) => { const p = this.pos(a, r); return [p[0], (isl ? this.pl(p[0], p[1]) : this.H(p[0], p[1])) + h, p[1]]; }, uvW = (p) => [p[0], p[2]];
    // sabuk melingkar taman dari (r0, h0) ke (r1, h1)
    const sabuk = (m, r0, h0, r1, h1, c, a0 = 0, a1 = 360, d = low ? 6 : 3) => { const n = Math.max(1, Math.round((a1 - a0) / d)); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, p = [V(a, r0, h0, 1), V(b, r0, h0, 1), V(b, r1, h1, 1), V(a, r1, h1, 1)], s = a * r0 / 57.3, t = b * r0 / 57.3; Q(m, p[0], p[1], p[2], p[3], h0 === h1 || m === 'gr' ? p.map(uvW) : [[s, h0], [t, h0], [t, h1], [s, h1]], typeof c === 'function' ? c(i) : c); } };

    // ===== aspal pelataran: kipas dari tepi taman ke tepi luar
    for (let g = 0; g < 8; g++) job(...this.pos(g * 45 + 22.5, 28), () => {
      const da = low ? 5 : 3, nr = low ? 4 : 7; for (let a = g * 45; a < g * 45 + 45; a += da) for (let k = 0; k < nr; k++) { const r = (b, i) => 21.4 + (this.rt(b) + 0.05 - 21.4) * i / nr, T = (b, i) => { const c = this.pos(b, r(b, i)); return V(b, r(b, i), Nyata.Ijen.near(this.ij, c[0], c[1]).d < 8 ? 0.085 : 0.05); }, p = [T(a, k), T(a + da, k), T(a + da, k + 1), T(a, k + 1)]; Q('as', p[0], p[1], p[2], p[3], p.map(uvW)); }
    }, 24);

    // ===== tepi luar: garis putih, kanstin, rumput
    const ruas = []; { let st = null; for (let a = this.a0 + 1; a <= this.a1 - 1; a += 0.5) { const ok = ![0.3, 2.5, 5, 7].some((o) => { const p = this.luar(a, o); return this.lain(p[0], p[1], 0.35); }); if (ok && st == null) st = a; if ((!ok || a + 0.5 > this.a1 - 1) && st != null) { if (a - st > 3) ruas.push([st, a - 0.5]); st = null; } } }
    ruas.forEach(([a0, a1]) => { const d = low ? 4 : 2; for (let g = a0; g < a1 - 0.01; g += d * 10) { const e = Math.min(a1, g + d * 10); job(...this.luar((g + e) / 2, 3), () => {
      for (let a = g; a < e - 0.01; a += d) { const b = Math.min(e, a + d), q = (x, o, h) => V(x, this.rt(x) + o, h), s = a * 0.6, t = b * 0.6, uv = [[s, 0], [t, 0], [t, 0.2], [s, 0.2]];
        Q('so', q(a, -0.62, 0.066), q(b, -0.62, 0.066), q(b, -0.48, 0.066), q(a, -0.48, 0.066), uv, '#a9a9a2');
        Q('so', q(a, 0, 0), q(b, 0, 0), q(b, 0.02, 0.17), q(a, 0.02, 0.17), uv, '#8b8880'); Q('so', q(a, 0.02, 0.17), q(b, 0.02, 0.17), q(b, 0.22, 0.17), q(a, 0.22, 0.17), uv, '#a5a299');
        const p = [q(a, 0.22, 0.16), q(b, 0.22, 0.16), q(b, this.lebar(b), 0.1), q(a, this.lebar(a), 0.1)]; Q('gr', p[0], p[1], p[2], p[3], p.map(uvW), '#eef2dc'); }
      [[a0, g === a0], [a1, e === a1]].forEach(([a, ya]) => { if (ya) { const q = (o, h) => V(a, this.rt(a) + o, h); Q('so', q(0, 0), q(7.4, -0.1), q(7.4, 0.1), q(0, 0.17), [[0, 0], [1, 0], [1, 1], [0, 1]], '#8b8880'); } });
    }, 20); } });

    // ===== taman
    const JALUR = [[27, 7], [111, 6], [207, 7]], celah = (a) => JALUR.some(([b, w]) => Math.abs(((a - b + 540) % 360) - 180) < w / 2 + 0.4);
    const sem = (D, a, r, h, s, sy, c) => { const p = V(a, r, h, 1); (D.B || (D.B = [])).push([p[0], p[1], p[2], s, sy, c]); };
    job(C.x + 4, C.z + 4, function* () { const R0 = this.R;
      sabuk('so', R0, -0.05, R0 - 0.06, 0.28, (i) => (i % 2 ? '#e8e8e4' : '#1c1c1e'), 0, 360, 3); sabuk('so', R0 - 0.06, 0.28, R0 - 0.28, 0.28, (i) => (i % 2 ? '#e8e8e4' : '#1c1c1e'), 0, 360, 3); yield;
      sabuk('pv', R0 - 0.28, 0.275, 19.5, 0.29, '#a3a19c'); sabuk('so', 19.5, 0.3, 18.8, 0.3, '#8fb6c6'); sabuk('pv', 18.8, 0.29, 17.2, 0.29, '#a3a19c'); yield;
      let r = 17.4; for (const r1 of [14, 10.5, 7, 4.6]) { sabuk('gr', r, this.bukit(r), r1, this.bukit(r1), '#ffffff', 0, 360, low ? 10 : 5); r = r1; yield; }
      sabuk('pv', 4.7, this.bukit(4.6) + 0.02, 0, this.bukit(4.6) + 0.02, '#aeaca6', 0, 360, 12); sabuk('so', 4.85, this.bukit(4.6) - 0.1, 4.7, this.bukit(4.6) + 0.1, '#d9d6cd', 0, 360, 9);
      JALUR.forEach(([a, w]) => { let q = 19; for (const q1 of [16, 13, 10, 7, 4.6]) { const e = (x) => 0.85 / x * 57.3, h = (x) => this.bukit(Math.min(x, 17.4)) + 0.03, p = [V(a - e(q), q, h(q), 1), V(a + e(q), q, h(q), 1), V(a + e(q1), q1, h(q1), 1), V(a - e(q1), q1, h(q1), 1)]; Q('pv', p[0], p[1], p[2], p[3], p.map(uvW), '#aeaca6'); q = q1; } });
    }.bind(this), 26);
    // pagar tanaman, hamparan bunga, topiari
    job(C.x + 4, C.z + 4, function* (D) {
      let a = 0; const d = low ? 6 : 3; for (; a < 360; a += d) if (!celah(a + d / 2)) { sabuk('so', this.RP, 0.2, this.RP - 0.05, 0.85, '#2c4217', a, a + d, d); sabuk('so', this.RP - 0.05, 0.85, this.RP - 0.85, 0.85, '#3a561e', a, a + d, d); sabuk('so', this.RP - 0.85, 0.85, this.RP - 0.9, 0.3, '#2c4217', a, a + d, d); } yield;
      for (let b = 0; b < 360; b += low ? 3.4 : 2.1) if (!celah(b)) { sem(D, b, this.RP - 0.15, 0.32, 0.62 + R() * 0.12, 0.62, 0); if (!low) sem(D, b + 1, this.RP - 0.7, 0.42, 0.6, 0.55, 0); } yield;
      // [sudut awal, akhir, jari-jari dalam, luar, warna]
      const HAMPAR = [[258, 300, 14.2, 16.6, 1], [304, 336, 14, 16.4, 2], [340, 380, 14.2, 16.4, 1], [35, 70, 14, 16.4, 3], [74, 103, 14.2, 16.6, 1], [120, 150, 14.2, 16.4, 2], [154, 198, 14, 16.5, 1], [216, 252, 14.2, 16.5, 4], [262, 292, 9.8, 11.6, 3], [310, 350, 9.4, 11.4, 1], [40, 66, 9.6, 11.4, 4], [125, 165, 9.6, 11.6, 1], [172, 200, 9.4, 11.2, 3], [222, 250, 9.4, 11.4, 2], [272, 330, 5.6, 6.8, 2], [130, 195, 5.6, 6.8, 3]];
      for (const [b0, b1, r0, r1, c] of HAMPAR) { const n = Math.round((b1 - b0) / 57.3 * (r0 + r1) / 2 * (r1 - r0) * (low ? 1.1 : 2.4)); for (let i = 0; i < n; i++) { const q = r0 + R() * (r1 - r0); sem(D, b0 + R() * (b1 - b0), q, this.bukit(q) - 0.12, 0.56 + R() * 0.22, 0.32 + R() * 0.14, R() < 0.2 ? 0 : c); } yield; }
      // topiari kerucut & bola
      const kerucut = (b, q, H, c) => { for (let i = 0; i < 4; i++) { const f = i / 4; sem(D, b + i * 0.4, q, this.bukit(q) - 0.15 + H * f, H * 0.42 * (1 - f * 0.72), H * 0.42, c); } };
      [[264, 13, 1.7, 0], [283, 12.8, 1.5, 0], [306, 12.6, 1.9, 0], [331, 12.7, 1.5, 5], [350, 12.6, 1.8, 0], [12, 12.4, 1.5, 0], [46, 12.8, 1.7, 5], [84, 12.6, 1.8, 0], [130, 12.8, 1.6, 0], [158, 12.6, 1.8, 5], [190, 12.7, 1.6, 0], [228, 12.6, 1.8, 0], [246, 12.8, 1.5, 5], [300, 7.8, 1.3, 0], [60, 7.8, 1.3, 0], [160, 7.8, 1.3, 0], [238, 7.6, 1.3, 0]].forEach(([b, q, h, c]) => kerucut(b, q, h, c));
      for (let b = 7; b < 360; b += 21) if (!celah(b)) sem(D, b, 13.4, this.bukit(13.4) - 0.1, 0.8, 0.85, b % 2 ? 3 : 5);
      // gapura tanaman di jalan setapak utara
      for (let i = 0; i <= 22; i++) { const e = i < 4 ? i : i > 18 ? 22 - i : 4, t = (i - 4) / 14 * Math.PI, u = i < 4 ? 1.45 : i > 18 ? -1.45 : Math.cos(t) * 1.45, h = e < 4 ? 0.2 + e * 0.38 : 1.65 + Math.sin(t) * 1.15; sem(D, JALUR[0][0] + u / 17 * 57.3, 17, h, 0.46, 0.55, 0); }
    }.bind(this), 24);

    // ===== gedung putih di utara: dua lantai, atap limasan lebar, kaca tinggi, halaman paving
    { const f = this.fr('utara'), p = f.P(0, 4); job(p[0], p[1], function* (D) { const t = tools(f), b = this.RUMAH.utara.b, c = '#ebe8de', k = '#3a3d40', y = 0.17;
      t.walls(b, b.h, c); t.hip(b.u0, b.u1, b.o0, b.o1, b.h, 4.2, 1.7, '#5d7480', '#efece4'); t.sides(b, 2, 3.7, '#54575a'); t.box('st', b.u0, b.u1, -0.5, 0.5, -0.06, 0, '#a8a196'); yield;
      t.face(night ? 'ke' : 'ka', 4.6, 9.4, 0.25, 7, -0.03, '#ffffff'); for (let i = 0; i <= 4; i++) t.box('so', 4.6 + i * 1.2 - 0.04, 4.6 + i * 1.2 + 0.04, 0.25, 7, -0.12, 0, k); [2.6, 3.7, 5.4].forEach((h) => t.box('so', 4.6, 9.4, h, h + 0.08, -0.12, 0, k)); [4.1, 9.4].forEach((u) => t.box('pl', u, u + 0.5, -0.4, 7.4, -0.5, 0, '#d8d3c6'));
      for (const u of [-10.4, -7, -3.6, -0.2]) t.win(u, 4.5, 2.7, 1.7, 0, k, 3); t.box('pl', b.u0, 4.1, 3.55, 3.85, -0.35, 0, '#d8d3c6'); t.win(11, 4.5, 1.6, 1.7, 0, k, 2); t.win(11, 0.9, 1.6, 1.6, 0, k, 2); yield;
      t.box('pl', -6.5, 3.6, 3.05, 3.6, -5, 0, '#d9c47a'); t.box('so', -6.6, 3.7, 3.6, 3.68, -5.1, 0, '#efece4'); [-6.1, -1.4, 3.2].forEach((u) => t.box('pl', u - 0.24, u + 0.24, -0.4, 3.05, -4.8, -4.32, c)); t.face('ka', -6, 3.2, 0.2, 2.9, -0.03, '#ffffff'); for (let u = -6; u <= 3.3; u += 1.53) t.box('so', u - 0.04, u + 0.04, 0.2, 2.9, -0.1, 0, k); t.win(-9.8, 0.9, 2.8, 1.7, 0, k, 3); t.box('pv', -7, 4, -0.4, 0.16, -5.2, 0, '#c9c5bb');
      t.flat('pv', -5, 7.4, -25.5, -5.2, y, '#999792'); t.flat('pv', 7.4, 12.5, -12, -0.5, y, '#999792'); t.flat('gr', -14, -5, -20, -1, y, '#e8f0d6'); [[-14, -5, -20.15, -20], [-5.15, -5, -20, -5]].forEach(([a, e, g, h]) => t.box('so', a, e, -0.1, 0.3, g, h, '#d9d6cd'));
      t.box('pl', 7.6, 8.1, -0.3, 0.55, -21, -9.5, '#efeee9'); t.box('pl', 7.4, 13, -0.3, 0.42, -13.4, -13, '#efeee9'); yield;
      // gerbang & pagar tanaman di timur gedung
      [8.6, 24.2].forEach((u) => t.box('pl', u - 0.3, u + 0.3, -0.4, 2, -9.4, -8.8, '#efeee9')); t.box('so', 9, 24, -0.2, 1.35, -9.5, -8.7, '#2f4619'); for (let u = 9.2; u < 24; u += low ? 1.3 : 0.8) { const q = f.P(u, -9.1); (D.B || (D.B = [])).push([q[0], f.y + 0.5, q[1], 0.85, 1.05, 0]); }
      t.flat('gr', 8.4, 25, -8.7, 6, 0.12, '#f0f4dd'); t.box('so', -13, -10.6, -0.2, 1.3, -18, -17.8, '#e9eef3'); t.face('ad', -12.9, -10.7, 0.15, 1.2, -18.03, '#ffffff', [[0, 0], [1, 0], [1, 1], [0, 1]]); // spanduk rendah
    }.bind(this), 32); }

    // ===== rumah selatan & timur
    ['selatan', 'timur'].forEach((k) => { const f = this.fr(k), b = this.RUMAH[k].b, p = f.P(0, 20); job(p[0], p[1], (D) => { const t = tools(f); S.rumah(t, b); t.flat('pv', b.u0 + (b.u1 - b.u0) * 0.65, b.u1, k === 'timur' ? -0.5 : -8, 9.5, 0.17, '#a8a296'); for (let u = b.u0 + 0.8; u < b.u0 + (b.u1 - b.u0) * 0.62; u += 1) { const q = f.P(u, 11.1); (D.B || (D.B = [])).push([q[0], f.y + 0.1, q[1], 0.9 + R() * 0.4, 1 + R() * 0.4, u % 3 < 1 ? 5 : 0]); } if (k === 'selatan') { t.hip(-3.5, 3.5, 17, 24, 5.6, 2.6, 0.7, b.r); t.box('pl', -3.2, 3.2, 3.6, 5.6, 17.3, 23.7, b.c); t.win(0, 4, 2.6, 1.2, 17.3, '#5a4a3a', 3); } }, 28); });

    // ===== pojok barat daya: halaman kerikil, pagar besi, spanduk
    job(...this.luar(203, 9), (D) => { const L = (a, o, h) => V(a, this.rt(a) + o, h); for (let a = 190; a < 217; a += 3) { const p = [L(a, 0.25, 0.185), L(a + 3, 0.25, 0.185), L(a + 3, 15, 0.12), L(a, 15, 0.12)]; Q('pv', p[0], p[1], p[2], p[3], p.map(uvW), '#b4b1a9'); const q = [L(a, 15.2, -0.2), L(a + 3, 15.2, -0.2), L(a + 3, 15.2, 0.35), L(a, 15.2, 0.35)]; Q('pl', q[0], q[1], q[2], q[3], [[0, 0], [2, 0], [2, 0.5], [0, 0.5]], '#8e8a80'); const g = [L(a, 15.2, 0.35), L(a + 3, 15.2, 0.35), L(a + 3, 15.2, 1.8), L(a, 15.2, 1.8)]; Q('pg', g[0], g[1], g[2], g[3], [[0, 0], [2.6, 0], [2.6, 1.5], [0, 1.5]], '#26282c'); }
      const s = [L(189.6, 0.3, 0.1), L(189.6, 13, 0.05), L(189.6, 13, 0.45), L(189.6, 0.3, 0.45)], s2 = s.map((_, i) => L(188.9, [0.3, 13, 13, 0.3][i], [0.1, 0.05, 0.45, 0.45][i])); Q('so', s[0], s[1], s[2], s[3], [[0, 0], [1, 0], [1, 1], [0, 1]], '#e9e8e3'); Q('so', s2[0], s2[1], s2[2], s2[3], [[0, 0], [1, 0], [1, 1], [0, 1]], '#e9e8e3'); Q('so', s[3], s[2], s2[2], s2[3], [[0, 0], [1, 0], [1, 1], [0, 1]], '#f2f1ec');
      [[197, 201.4], [206, 210]].forEach(([a, b]) => Q('ad', L(b, 15.05, 0.5), L(a, 15.05, 0.5), L(a, 15.05, 1.65), L(b, 15.05, 1.65), [[1, 0], [0, 0], [0, 1], [1, 1]], '#ffffff')); }, 26);
    // papan iklan di pojok timur
    { const a = 101, p = this.luar(a, 8), t0 = a * Math.PI / 180, f = Nyata.Ijen.frame(p[0], p[1], Math.sin(t0), -Math.cos(t0), this.H(p[0], p[1]) - 0.1); job(p[0], p[1], (D) => { const t = tools(f); t.box('so', -1.75, 1.75, 1.1, 5.1, 0, 0.25, '#3b3e44'); t.face('ad', -1.65, 1.65, 1.2, 5, -0.02, '#e9b8ff', [[0, 0], [1, 0], [1, 1], [0, 1]]); [-1.3, 1.3].forEach((u) => t.box('so', u - 0.08, u + 0.08, -0.4, 1.1, 0.05, 0.2, '#4a4d52')); t.box('so', -9, 9, -0.2, 0.75, 1.2, 1.9, '#2f4619'); for (let u = -9; u < 9; u += low ? 1.2 : 0.7) { const q = f.P(u, 1.55); (D.B || (D.B = [])).push([q[0], f.y + 0.25, q[1], 0.7, 0.75, 0]); } }, 14); }
    // pagar tanaman di timur laut
    for (let g = 22; g < 70; g += 12) { const p = this.luar(g + 6, 13); if (!this.lain(p[0], p[1], 3)) job(p[0], p[1], (D) => { const d = low ? 3 : 1.5, q = (a, o, h) => V(a, this.rt(a) + o, h); for (let a = g; a < g + 12; a += d) { [[13, 13, -0.2, 1.1], [13.8, 13.8, -0.2, 1.1], [13, 13.8, 1.1, 1.1]].forEach(([o0, o1, h0, h1]) => Q('so', q(a, o0, h0), q(a + d, o0, h0), q(a + d, o1, h1), q(a, o1, h1), [[0, 0], [1, 0], [1, 1], [0, 1]], '#2f4619')); const c = this.luar(a + d / 2, 13.4); (D.B || (D.B = [])).push([c[0], this.H(c[0], c[1]) + 0.55, c[1], 0.85, 0.85, 0]); } }, 12); }
    // batang cemara
    { const B = this.CEMARA.map(([a, o, h]) => { const p = this.luar(a, o); W.batang(p[0], p[1], 0.24, 'pohon', 'besar'); return [p[0], this.H(p[0], p[1]), p[1], h]; }), M = new THREE.Matrix4();
      W._tiled(scene, new THREE.CylinderGeometry(0.05, 0.24, 1, 7).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: N.tex('plaster'), color: new THREE.Color(0x5b4a3a).convertSRGBToLinear().multiplyScalar(dark), roughness: 0.95 }), B.length, (k, m) => { const b = B[k]; m.makeTranslation(b[0], b[1] - 0.4, b[2]).multiply(M.makeScale(1, b[3] * 0.97 + 0.4, 1)); }, { cast: shadows, roboh: 0.3 }); }

    // ===== daun: hijau, merah, kuning, ungu, jingga, pucuk merah
    const CL = [[0.72, 0.98, 0.5], [6.5, 0.55, 0.8], [6, 2.7, 0.5], [3.6, 0.75, 5.5], [7, 1.5, 0.5], [2.6, 0.75, 0.6]], mt = N.leafMat(dark), geo = N.Cyber.bushGeo(low ? 5 : 8), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
    kit.flush({}, ['pl', 'ge', 'st', 'so'], function* (D) { const B = D.B; if (!B) return; W._inst(geo, mt, B.map((_, i) => i), (k, m, c) => { const b = B[k], h = 0.82 + R() * 0.36, z = CL[b[5]]; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, s3.set(b[3], b[4], b[3])); c.setRGB(z[0] * h, z[1] * h, z[2] * h); }, { color: true, cast: false, max: low ? 90 : 170 }); });
    // cemara: tingkatan dahan mendatar yang makin pendek ke atas (tinggi satuan = 1)
    { const P = [], Nn = [], T = [], Cc = [], RR = U.rng(12), nt = low ? 12 : 21, nb = low ? 5 : 8; for (let i = 0; i < nt; i++) { const f = i / (nt - 1), h = 0.13 + 0.85 * f, l = 0.2 * Math.pow(1 - f, 0.8) + 0.022; for (let k = 0; k < nb; k++) { const a = k / nb * 6.283 + i * 0.7 + RR() * 0.3, ca = Math.cos(a), sa = Math.sin(a), w = l * 0.42, dy = -0.03 + 0.06 * f + RR() * 0.012, c = [[0, -w * 0.35, 0], [l, -w, dy], [l, w, dy], [0, w * 0.35, 0]].map(([r, t, y]) => [ca * r - sa * t, h + y + 0.03 * (r ? 1 : 0), sa * r + ca * t]), uv = [[0.004, 0.01], [0.496, 0.01], [0.496, 0.99], [0.004, 0.99]]; [0, 1, 2, 0, 2, 3].forEach((e) => { P.push(...c[e]); Nn.push(ca * 0.5, 0.8, sa * 0.5); T.push(...uv[e]); const sh = c[e][0] || c[e][2] ? 0.75 : 0.45; Cc.push(sh, sh, sh); }); const t2 = [[0, h - 0.02, 0], [ca * l, h - 0.02 + dy, sa * l], [ca * l * 0.95, h + 0.055 + dy, sa * l * 0.95], [0, h + 0.04, 0]]; [0, 1, 2, 0, 2, 3].forEach((e) => { P.push(...t2[e]); Nn.push(-sa * 0.4, 0.8, ca * 0.4); T.push(...uv[e]); Cc.push(0.6, 0.6, 0.6); }); } }
      const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', Nn, 3], ['uv', T, 2], ['color', Cc, 3]].forEach(([n, A, e]) => g.setAttribute(n, new THREE.Float32BufferAttribute(A, e))); const L = this.CEMARA.map(([a, o, h]) => { const p = this.luar(a, o); return [p[0], this.H(p[0], p[1]), p[1], h]; });
      W._tiled(scene, g, mt, L.length, (k, m, c) => { const b = L[k]; q.setFromAxisAngle(Y, k * 1.3); m.compose(v.set(b[0], b[1], b[2]), q, s3.set(b[3], b[3], b[3])); c.setRGB(0.42, 0.62, 0.42); }, { color: true, cast: shadows, depth: mt.userData.depth, at: (k) => [L[k][0], L[k][2]], roboh: 0.3 }); }

    // ===== patung, tulisan, lampu taman
    W._dekat(C.x, C.z, 420, () => {
      const g = new THREE.Group(), y0 = this.pl(C.x, C.z), mo = { dark, night, shadows }, st = new THREE.Group(); st.position.set(C.x, y0 + this.bukit(4.6), C.z); st.rotation.y = -Math.PI / 2 + 0.15; g.add(st);
      const batu = new THREE.MeshStandardMaterial({ color: lin(0x8f8a80).multiplyScalar(dark), roughness: 0.9 }), ped = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 2).translate(0, 1.1, 0), batu); st.add(ped);
      GLB.swap('models/taman-patung.glb', st, [ped], mo);
      // huruf berdiri bebas: enam lapis tipis supaya tampak tebal
      const s = 'SIMPANG BALAPAN', cv = Tex.canvas(1024, 128), c = cv.getContext('2d'); c.clearRect(0, 0, 1024, 128); c.fillStyle = '#fff'; c.font = '900 118px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...s].forEach((h, i) => c.fillText(h, i * 68 + 34, 68, 66));
      const map = Tex.make(cv, true), P = [], T = [], Cc = [], I = [], merah = lin(0xd2281f).multiplyScalar(dark), tua = lin(0x7d120e).multiplyScalar(dark), bw = 0.56, h0 = 0.98, h1 = 2.05;
      [...s].forEach((h, i) => { if (h === ' ') return; const phi = 0.30 + (7 - i) * 0.0345, rx = -Math.sin(phi), rz = Math.cos(phi); for (let k = 0; k < 6; k++) { const r = 17.05 + k * 0.035, x = C.x - Math.cos(phi) * r, z = C.z - Math.sin(phi) * r, y = this.pl(x, z), b = P.length / 3, w = k === 5 ? merah : tua; [[-1, h0], [1, h0], [1, h1], [-1, h1]].forEach(([e, t]) => { P.push(x + rx * e * bw / 2, y + t, z + rz * e * bw / 2); Cc.push(w.r, w.g, w.b); }); const a = i * 68 / 1024, d = (i * 68 + 68) / 1024; T.push(a, 0, d, 0, d, 1, a, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); ge.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); ge.setIndex(I); ge.computeVertexNormals();
      g.add(new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map, alphaTest: 0.35, vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, emissive: lin(0xd2281f), emissiveMap: map, emissiveIntensity: night ? 0.45 : 0.06 })));
      GLB.load('models/lampu-taman.glb', (src) => [16, 76, 140, 196, 252, 316].forEach((a) => { const m = GLB.prep(src, mo), p = this.pos(a, 13.2); m.position.set(p[0], this.pl(p[0], p[1]) + this.bukit(13.2) - 0.05, p[1]); g.add(m); }));
      scene.add(g); W._tandai(g); const l = { position: { x: C.x, y: y0, z: C.z } }; W._titikLampu(l, 6, 0xffe2b0, 1.4, 34);
    });
  },
};
