/* ------------------------------------------------------------------
   JL. BESAR IJEN (bulevar, z 1806–2604): median taman, palem raja, lampu hias, trotoar di antara rumput,
   rumah-rumah berhalaman, Katedral Ijen, Perpustakaan Umum, Museum Brawijaya.
   Garis jalan & petak bangunan dari OpenStreetMap; bentuk muka rumah, taman, dan landmark adalah
   perkiraan dari pengamatan foto jalan.
   Rangka: s = jarak menyusuri jalur ke selatan, o = menjauh dari sumbu jalur ke arah luar (kanstin 3,7 m).
   ------------------------------------------------------------------ */
Nyata.Ijen = {
  OUT: 12.7, // letak pagar rumah

  // ---- jalur sebagai garis berjarak
  _line(P, roads, ids, rev) {
    let L = []; ids.forEach((i) => { const c = roads[i].chain.map((k) => P[k]); if (L.length) c.shift(); L.push(...c); }); if (rev) L.reverse();
    const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]));
    return { L, S, len: S[S.length - 1] };
  },
  pt(l, s) { const { L, S } = l; s = U.clamp(s, 0, l.len); let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const t = (s - S[a]) / ((S[b] - S[a]) || 1), p = L[a], q = L[b]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; },
  near(l, x, z) { // dipanggil ratusan ribu kali saat muat: tanpa membuat objek per ruas
    const { L, S } = l; let m = Infinity, K = 0, T = 0;
    for (let k = 0; k + 1 < L.length; k++) { const a = L[k], c = L[k + 1], dx = c[0] - a[0], dz = c[2] - a[2]; let t = ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = a[0] + dx * t - x, ez = a[2] + dz * t - z, d = ex * ex + ez * ez; if (d < m) { m = d; K = k; T = t; } }
    const a = L[K], c = L[K + 1]; return { d: Math.sqrt(m), x: a[0] + (c[0] - a[0]) * T, z: a[2] + (c[2] - a[2]) * T, y: a[1] + (c[1] - a[1]) * T, s: S[K] + (S[K + 1] - S[K]) * T };
  },
  fr(s, at) { const l = s > 0 ? this.E : this.Wl, p = this.pt(l, at), a = this.pt(l, at - 5), b = this.pt(l, at + 5), n = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / n, tz = (b[2] - a[2]) / n, nx = tz * s, nz = -tx * s; return { s, y: p[1] - 0.1, r: Math.atan2(-nz, nx), nx, nz, P: (u, o) => [p[0] + tx * u + nx * o, p[2] + tz * u + nz * o] }; },
  // rangka bebas (katedral): pusat muka, arah masuk ke dalam
  frame(x, z, nx, nz, y) { return { s: 1, y, r: Math.atan2(-nz, nx), nx, nz, P: (u, o) => [x - nz * u + nx * o, z + nx * u + nz * o] }; },
  // jalan selain dua jalur bulevar?
  other(x, z, m = 0.3) { const C = this.W._cell(x, z); if (!C) return false; return C.some((g) => { if (g.road && g.road.ijen) return false; const dx = g.bx - g.ax, dz = g.bz - g.az, t = U.clamp(((x - g.ax) * dx + (z - g.az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(g.ax + dx * t - x, g.az + dz * t - z) < g.hw + m; }); },

  prep(W) {
    const D = W.D, P = D.pts, rs = D.roads, ok = (i, x, z) => rs[i] && /Besar Ijen/.test(rs[i].name) && Math.hypot(P[rs[i].chain[0]][0] - x, P[rs[i].chain[0]][2] - z) < 2;
    if (!ok(38, 1071.4, 1828.3) || !ok(54, 731.9, 2596.3)) return; // data peta berubah: biarkan versi umum
    this.on = true; this.W = W; const e = [38, 40, 41, 42, 58], w = [54, 57, 43, 44, 39]; this.E = this._line(P, rs, e); this.Wl = this._line(P, rs, w, true); this.R = e.concat(w).map((i) => rs[i]); this.R.forEach((r) => { r.ijen = true; }); if (rs[137] && !rs[137].name) rs[137].polos = true; // penghubung pendek di depan katedral: bertepi rumput, tanpa trotoar
    // ---- medan rata di kiri-kanan jalan
    const T = D.terrain, H0 = Array.from(T.h), hit = (x, z) => { const a = this.near(this.E, x, z), b = this.near(this.Wl, x, z); return a.d < b.d ? a : b; }; T.h = T.h.slice();
    const box = (x, z, m = 70) => x > 730 - m && x < 1075 + m && z > 1806 - m && z < 2605 + m;
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step; if (!box(x, z)) continue; const q = hit(x, z); if (q.d > 66) continue; const f = U.clamp((q.d - 34) / 32, 0, 1), m = U.clamp((2612 - z) / 30, 0, 1) * U.clamp((z - 1788) / 22, 0, 1), k = j * T.nx + i; T.h[k] = H0[k] + (q.y - 0.14 - H0[k]) * (1 - f * f * (3 - 2 * f)) * m; }
    W.T = T;
    D.croads.forEach((c) => { for (let k = 0; k < c.p.length; k += 3) { const x = c.p[k], z = c.p[k + 2]; if (!box(x, z, 60) || z < 1826 || z > 2592) continue; const q = hit(x, z); if (q.d < 64) c.p[k + 1] = q.d < 4 ? q.y : W.terrainH(x, z) + 0.12; } });
    this.LM = { kat: { x: 1118.8, z: 1819.2 }, lib: this.near(this.E, 893, 2182).s, mus: this.near(this.Wl, 842, 2188).s };
    // ---- tanaman lama di koridor diganti susunan bulevar
    D.trees = D.trees.filter((t) => { if (!box(t[0], t[2], 20)) return true; const q = hit(t[0], t[2]); return q.d > 17 || t[2] < 1812 || t[2] > 2600; });
    this.hit = hit; this.box = box;
  },

  // dipanggil sesudah indeks jalan siap (perlu tahu letak jalan samping)
  boxes() {
    if (!this.on) return [];
    const W = this.W, D = W.D, R = U.rng(31), OUT = this.OUT;
    Nyata.Langsep._rata(W, this.R, [690, 1110, 1815, 2600]);
    // ---- petak rumah: mula-mula dari denah OSM, lalu sela kosong diisi
    const lots = []; this.lots = lots;
    const src = []; D.buildings.forEach((b) => { if (this.box(b[0], b[2], 40)) { const c = Math.cos(b[6]), s = Math.sin(b[6]); src.push({ h: b[5], V: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b[0] + i * b[3] / 2 * c + j * b[4] / 2 * s, b[2] - i * b[3] / 2 * s + j * b[4] / 2 * c]) }); } });
    D.real.polys.forEach((q) => { const V = []; for (let i = 3; i + 1 < q.length; i += 2) V.push([q[i] / 10, q[i + 1] / 10]); if (V.length && this.box(V[0][0], V[0][1], 40)) src.push({ h: q[1], V }); });
    const free = (sd, a, b) => { for (let s = a; s <= b; s += 2) { const f = this.fr(sd, s); if ([4.3, 9, 14, 20, 27, 33].some((o) => { const p = f.P(0, o); return this.other(p[0], p[1], 1.2); })) return false; } return true; };
    { let bs = 1e9; for (let s = 430; s < 540; s += 2) { const f = this.fr(-1, s); let ok = true; for (let u = -25; u <= 25 && ok; u += 5) for (let o = u > -20 && u < 20 ? 6 : 14; o <= 63 && ok; o += 4) { const p = f.P(u, o); if (this.other(p[0], p[1], 1)) ok = false; } if (ok && Math.abs(s - 480) < bs) { bs = Math.abs(s - 480); this.LM.mus = s; } } this.musOk = bs < 1e9; }
    const keep = (sd, a, b) => (sd > 0 ? Math.abs((a + b) / 2 - this.LM.lib) < 34 + (b - a) / 2 : Math.abs((a + b) / 2 - this.LM.mus) < 28 + (b - a) / 2);
    const add = (sd, a, b, o0, o1, h) => { if (a < 8 || b > (sd > 0 ? this.E : this.Wl).len - 10 || b - a < 9 || keep(sd, a, b) || lots.some((l) => l.sd === sd && a < l.b + 2.4 && b > l.a - 2.4) || !free(sd, a - 1, b + 1)) return; lots.push({ sd, a, b, o0, o1, h, k: lots.length }); };
    [1, -1].forEach((sd) => {
      const l = sd > 0 ? this.E : this.Wl, C = [];
      src.forEach((q) => { let a = 1e9, b = -1e9, o0 = 1e9, o1 = -1e9; const c = q.V.reduce((m, v) => [m[0] + v[0] / q.V.length, m[1] + v[1] / q.V.length], [0, 0]), n = this.near(l, c[0], c[1]), f = this.fr(sd, n.s), p = f.P(0, 0); if (n.d > 62 || (c[0] - p[0]) * f.nx + (c[1] - p[1]) * f.nz < 8) return; q.V.forEach((v) => { const dx = v[0] - p[0], dz = v[1] - p[1], o = dx * f.nx + dz * f.nz, u = dx * -f.nz * sd + dz * f.nx * sd; a = Math.min(a, u); b = Math.max(b, u); o0 = Math.min(o0, o); o1 = Math.max(o1, o); }); if (o0 < 36 && (b - a) * (o1 - o0) > 70) C.push({ a: n.s + a, b: n.s + b, o0, o1, h: q.h }); });
      C.sort((p, q) => p.o0 - q.o0).forEach((q) => { let { a, b } = q; if (b - a > 25) { const m = (a + b) / 2; a = m - 12.5; b = m + 12.5; } const o0 = U.clamp(q.o0, OUT + 5, 24), o1 = U.clamp(q.o1, o0 + 10, o0 + 19); add(sd, a, b, o0, o1, q.h); });
      for (let s = 12; s < l.len - 12; s += 3) { const w = 13 + R() * 6, o0 = OUT + 5.5 + R() * 5; add(sd, s, s + w, o0, o0 + 11 + R() * 6, R() < 0.55 ? 4.4 : 7.4); }
    });
    // ---- bangunan umum yang tertutup petak baru dihilangkan
    const inside = (x, z) => { if (!this.box(x, z, 40)) return false; const q = this.hit(x, z), sd = this.near(this.E, x, z).d < this.near(this.Wl, x, z).d ? 1 : -1; if (q.d < 16.5) return true; if (Math.hypot(x - 1138, z - 1825) < 26) return true; if (sd > 0 && Math.abs(q.s - this.LM.lib) < 34 && q.d < 62) return true; if (sd < 0 && Math.abs(q.s - this.LM.mus) < 28 && q.d < 66) return true; return lots.some((l) => l.sd === sd && q.s > l.a - 3 && q.s < l.b + 3 && q.d < l.o1 + 5); };
    D.buildings = D.buildings.filter((b) => !(this.box(b[0], b[2], 90) && (inside(b[0], b[2]) || Math.hypot(b[0] - 1140, b[2] - 1826) < 24)));
    D.real = Object.assign({}, D.real, { polys: D.real.polys.filter((q) => { let hit = 0, n = 0, cx = 0, cz = 0; for (let i = 3; i + 1 < q.length; i += 2) { n++; cx += q[i] / 10; cz += q[i + 1] / 10; if (inside(q[i] / 10, q[i + 1] / 10)) hit++; } return !(hit > n * 0.25 || inside(cx / n, cz / n)); }), signs: D.real.signs.filter((q) => !(this.box(q[0], q[2], 30) && q[2] > 1815 && q[2] < 2590 && this.hit(q[0], q[2]).d < 48)) });
    D.buildings.forEach((b) => { if (this.box(b[0], b[2], 60) && this.hit(b[0], b[2]).d < 66) b[1] = W.terrainH(b[0], b[2]); });

    // ---- bagian jalan yang boleh bertepi rumput (terputus di jalan samping)
    const runs = (len, test) => { const o = []; let a = null; for (let s = 0; s <= len; s += 1) { const g = test(s); if (g && a == null) a = s; if ((!g || s + 1 > len) && a != null) { if (s - a > 5) o.push([a, s - 1]); a = null; } } return o; };
    this.side = {}; [1, -1].forEach((sd) => { this.side[sd] = runs((sd > 0 ? this.E : this.Wl).len, (s) => { const f = this.fr(sd, s); return ![3.9, 6, 9, 12].some((o) => { const p = f.P(0, o); return this.other(p[0], p[1]); }); }); });
    this.md = (s) => { const p = this.pt(this.E, s), q = this.near(this.Wl, p[0], p[2]), d = q.d || 1; return { p, q, d, ux: (q.x - p[0]) / d, uz: (q.z - p[2]) / d }; };
    this.med = runs(this.E.len, (s) => { const m = this.md(s); return m.d > 12 && m.d < 34 && ![4, m.d * 0.3, m.d / 2, m.d * 0.7, m.d - 4].some((o) => this.other(m.p[0] + m.ux * o, m.p[2] + m.uz * o)); });

    // ---- palem raja & pohon
    const tr = (x, z, y, s, palm) => D.trees.push([x, y, z, palm ? 1 : 0, s]), clear = (sd, s) => !lots.some((l) => l.sd === sd && Math.abs(s - this.gate(l)) < 2.9); this.lamps = [];
    [1, -1].forEach((sd) => this.side[sd].forEach(([a, b]) => {
      for (let s = a + 3 + R() * 2, k = 0; s < b - 2; s += 7.6 + R() * 2.4, k++) { if (!clear(sd, s)) { s -= 5; continue; } const f = this.fr(sd, s), p = f.P(0, 6 + (R() - 0.5) * 0.8); tr(p[0], p[1], f.y + 0.1, 0.92 + R() * 0.3, 1); if (k % 2) { const q = f.P(3, 11.4); tr(q[0], q[1], f.y + 0.1, 0.72 + R() * 0.3, 1); } }
      for (let s = a + 8; s < b - 3; s += 27) { const f = this.fr(sd, s), p = f.P(0, 4.75); this.lamps.push([p[0], f.y + 0.15, p[1], f.r, 0]); }
    }));
    this.small = [];
    this.med.forEach(([a, b]) => { for (let s = a + 5, k = 0; s < b - 3; s += 6.7, k++) { const m = this.md(s), c = m.d / 2, at = (o) => [m.p[0] + m.ux * o, m.p[1] + (m.q.y - m.p[1]) * o / m.d + 0.08, m.p[2] + m.uz * o]; if (k % 4 === 0) { const q = at(c); this.lamps.push([q[0], q[1], q[2], Math.atan2(-m.uz, m.ux), 1]); } else if (k % 2) { const q = at(c + (k % 4 === 1 ? 1.7 : -1.7)); tr(q[0], q[2], q[1] - 0.05, 0.75 + R() * 0.35, 1); } else { const q = at(c); tr(q[0], q[2], q[1] - 0.05, 0.3, 1); } } });
    lots.forEach((l) => { const f = this.fr(l.sd, (l.a + l.b) / 2), w = (l.b - l.a) / 2; if (R() < 0.75) { const g = this.gate(l) > (l.a + l.b) / 2 ? -1 : 1, p = f.P(g * (w - 2.4), (this.OUT + l.o0) / 2 + 0.3); if (l.o0 > this.OUT + 4) tr(p[0], p[1], W.terrainH(p[0], p[1]), 0.5 + R() * 0.3, 0); } });

    // ---- pohon di sela rumah
    const busy = (sd, s, m) => lots.some((l) => l.sd === sd && s > l.a - m && s < l.b + m) || (sd > 0 ? Math.abs(s - this.LM.lib) < 25 : this.musOk && Math.abs(s - this.LM.mus) < 27);
    [1, -1].forEach((sd) => { const l = sd > 0 ? this.E : this.Wl; for (let s = 8; s < l.len - 8; s += 6.5) { if (busy(sd, s, 2.5)) continue; [16 + R() * 3, 25 + R() * 5, 35 + R() * 6].forEach((o, i) => { const p = this.fr(sd, s + (R() - 0.5) * 4).P(0, o); if ([10, o * 0.5, o * 0.75, o].some((h) => { const q = this.fr(sd, s).P(0, h); return this.other(q[0], q[1], 1); }) || this.other(p[0], p[1], 3) || (i && R() < 0.6)) return; tr(p[0], p[1], W.terrainH(p[0], p[1]), 0.65 + R() * 0.5, 0); }); } });
    { const f = this.fr(1, this.LM.lib); [-20, -11, 11, 19].forEach((u) => { const p = f.P(u, 17.5); tr(p[0], p[1], f.y, 0.75, 0); }); if (this.musOk) { const g = this.fr(-1, this.LM.mus); [[-21, 20], [21, 20], [-21, 37], [21, 37]].forEach(([u, o]) => { const p = g.P(u, o); tr(p[0], p[1], g.y, 0.8, 0); }); } const k = this.LM.kat; D.trees = D.trees.filter((t) => t[3] || Math.hypot(t[0] - (k.x - 22), t[2] - (k.z - 7)) > 17); }

    // ---- penghalang
    const O = [], bx = (f, u0, u1, o0, o1) => { const c = f.P((u0 + u1) / 2, (o0 + o1) / 2); O.push({ x: c[0], z: c[1], hw: (o1 - o0) / 2, hd: (u1 - u0) / 2, c: Math.cos(f.r), s: Math.sin(f.r) }); };
    lots.forEach((l) => { const m = (l.a + l.b) / 2, f = this.fr(l.sd, m), g = this.gate(l) - m; bx(f, l.a - m, l.b - m, l.o0, l.o1); if (g - 2.1 > l.a - m + 1) bx(f, l.a - m - 1, g - 2.1, OUT - 0.15, OUT + 0.15); if (g + 2.1 < l.b - m - 1) bx(f, g + 2.1, l.b - m + 1, OUT - 0.15, OUT + 0.15); });
    bx(this.fr(1, this.LM.lib), -23, 23, 24, 48); if (this.musOk) { bx(this.fr(-1, this.LM.mus), -24, 24, 44, 62); [-14, 14].forEach((u) => bx(this.fr(-1, this.LM.mus), u - 1.7, u + 1.7, 27, 33.4)); } bx(this.kf(), -10.4, 10.4, 0, 43);
    return O;
  },
  gate(l) { return l.k % 2 ? l.a + 2.6 : l.b - 2.6; },
  kf() { const k = this.LM.kat; return this.frame(k.x, k.z, 0.955, 0.295, this.W.terrainH(k.x + 14, k.z + 4)); },

  build(W, scene, dark, shadows, night, tint) {
    if (!this.on) return;
    const kit = Nyata.Langsep._kit(W, dark, shadows, night, tint, 'ijen'), { N, low, Q, R, job, tools, std, nm } = kit, OUT = this.OUT, lin = (h) => new THREE.Color(h).convertSRGBToLinear();
    const X = (f, dy = 0) => (o, h, u = 0) => { const p = f.P(u, o); return [p[0], f.y + 0.1 + h + dy, p[1]]; };
    const strip = (m, A, B, c, uv) => Q(m, A[0], B[0], B[1], A[1], uv, c); // A,B = [dalam, luar]
    const step = low ? 4 : 2, round = (e, r) => (e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) * (r - e))) : 0);

    // garis panjang dipotong per n titik supaya bisa dibuat sedikit demi sedikit. fn(titik, potongan pertama?, potongan terakhir?, data)
    const potong = (S, n, at, fn, r = 40) => { for (let i = 0; i < S.length - 1; i += n) { const G = S.slice(i, i + n + 1), p = at(G[G.length >> 1]); job(p[0], p[1], (D) => fn(G, i === 0, i + n >= S.length - 1, D), r); } }, tepi = (sd) => (s) => this.fr(sd, s).P(0, 8), deret = (a, b, d) => { const L = []; for (let s = a; s < b; s += d) L.push(s); L.push(L.length ? L[L.length - 1] + d : a); return L; };
    // ===== tepi luar: kanstin, rumput, trotoar, rumput
    [1, -1].forEach((sd) => this.side[sd].forEach(([a, b]) => {
      const S = [a, a + 0.4, a + 1, a + 2]; for (let s = a + 2 + step; s < b - 2; s += step) S.push(s); S.push(b - 2, b - 1, b - 0.4, b);
      potong(S, low ? 12 : 22, tepi(sd), (G, mula, usai) => { let pr = null; G.forEach((s) => {
        const f = this.fr(sd, s), x = X(f), e = Math.min(s - a, b - s), c = 3.72 + round(e, 3.4), T = (o) => [o, x(o, 0.13)], row = { s, c, k0: x(c, -0.1), k1: x(c, 0.16), k2: x(c + 0.2, 0.16), g: T(Math.max(c + 0.2, 7.9))[1], w: T(10.1)[1], w1: x(Math.max(c + 0.2, 7.9), 0.15), w2: x(10.1, 0.15), z: x(OUT + 0.4, 0.1) };
        if (pr) { const v0 = pr.s, v1 = s, uv = (o0, o1) => [[o0, v0], [o0, v1], [o1, v1], [o1, v0]]; strip('so', [pr.k0, pr.k1], [row.k0, row.k1], '#5f5d58', uv(0, 0.2)); strip('so', [pr.k1, pr.k2], [row.k1, row.k2], '#77746d', uv(0, 0.2)); strip('gr', [pr.k2, pr.g], [row.k2, row.g], '#ffffff', uv(3.9, 7.9)); strip('jw', [pr.w1, pr.w2], [row.w1, row.w2], '#ffffff', uv(7.9, 10.1)); strip('gr', [pr.w, pr.z], [row.w, row.z], '#e6eedc', uv(10.1, 13)); }
        else if (mula) { Q('so', row.k0, x(OUT + 0.4, -0.1), row.z, row.k1, [[0, 0], [1, 0], [1, 1], [0, 1]], '#77746d'); }
        pr = row;
      });
      if (usai) Q('so', pr.k0, X(this.fr(sd, b))(OUT + 0.4, -0.1), pr.z, pr.k1, [[0, 0], [1, 0], [1, 1], [0, 1]], '#77746d'); });
      // garis hijau lajur sepeda di sisi kiri jalan
      potong(deret(a, b - 3, 4), 11, tepi(sd), (G) => { for (const s of G.slice(0, -1)) { const p = X(this.fr(sd, s)), q = X(this.fr(sd, Math.min(b, s + 4))); strip('hj', [p(1.95, 0.095), p(2.09, 0.095)], [q(1.95, 0.095), q(2.09, 0.095)], '#58b59c', [[0, 0], [0, 1], [1, 1], [1, 0]]); } });
    }));

    // ===== median: rumput cembung + pita tanaman ungu, hijau muda, merah bata yang meliuk
    const jit = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    const RB = [[3.35, 0.95, 0.24, '#5d2547', 0], [2.3, 1.05, 0.26, '#8db33c', 0.7], [1.15, 1.15, 0.36, '#8a4236', 1.6]];
    this.med.forEach(([a, b]) => {
      const S = [a, a + 0.4, a + 1.2, a + 2.6]; for (let s = a + 2.6 + step; s < b - 2.6; s += step) S.push(s); S.push(b - 2.6, b - 1.2, b - 0.4, b);
      potong(S, low ? 8 : 12, (s) => { const m = this.md(s); return [m.p[0], m.p[2]]; }, (G, mula, usai, D) => { const TF = D.tf || (D.tf = []), kerb = D.kerb || (D.kerb = []); let pr = null; G.forEach((s) => {
        const m = this.md(s), e = Math.min(s - a, b - s), H = m.d / 2 - 3.72, c0 = 3.72 + round(e, Math.min(6, H)) * (H / 6 > 1 ? 1 : H / 6), wd = m.d / 2 - c0, at = (o, h) => [m.p[0] + m.ux * o, m.p[1] + (m.q.y - m.p[1]) * o / m.d + h, m.p[2] + m.uz * o], cs = [c0, c0 + 0.2, m.d / 2 - wd * 0.5, m.d / 2, m.d / 2 + wd * 0.5, m.d - c0 - 0.2, m.d - c0], hs = [0.17, 0.17, 0.24, 0.28, 0.24, 0.17, 0.17], row = { s, wd, m, at, v: cs.map((o, i) => at(o, hs[i])), lo: at(c0, -0.1), hi: at(m.d - c0, -0.1), o: cs };
        const rib = RB.map(([c, w, h, col, ph], i) => [1, -1].map((g) => { const on = e > 3.5 && Math.sin(s / 23 + ph * 2 + g) > -0.75 && wd > 4.6, cc = m.d / 2 + g * (c + 0.75 * Math.sin(s / 9 + ph * 0.3 + (g > 0 ? 0 : 1.3))) * Math.min(1.5, wd / 6.4), hh = h * (0.88 + 0.12 * Math.sin(s * 2.1 + i)); return on && [at(cc - w / 2, 0.15), at(cc - w * 0.36, hh * 0.86 + 0.2), at(cc, hh + 0.24), at(cc + w * 0.36, hh * 0.86 + 0.2), at(cc + w / 2, 0.15)]; }));
        if (pr) {
          for (let i = 1; i < 5; i++) Q('gr', pr.v[i], row.v[i], row.v[i + 1], pr.v[i + 1], [[pr.o[i], pr.s], [row.o[i], s], [row.o[i + 1], s], [pr.o[i + 1], pr.s]], '#f2ffe6');
          [[pr.lo, pr.v[0], row.lo, row.v[0], 0, 0.1], [pr.v[0], pr.v[1], row.v[0], row.v[1], 0.1, 0.14], [pr.v[6], pr.v[5], row.v[6], row.v[5], 0.1, 0.14], [pr.hi, pr.v[6], row.hi, row.v[6], 0, 0.1]].forEach(([p0, p1, q0, q1, u0, u1]) => kerb.push([p0, q0, q1, p1, u0, u1, pr.s, s]));
          RB.forEach((r, i) => [0, 1].forEach((g) => { const p = pr.rib[i][g], q = rib[i][g]; if (p && q) { for (let w = 0; w < (low ? 1 : 3); w++) { const t = (w + 0.25 + R() * 0.5) / 3, a = p[2], e = q[2], g2 = ((w % 3) - 1) * r[1] * 0.36 + (R() - 0.5) * 0.15; TF.push([a[0] + (e[0] - a[0]) * t + m.ux * g2, a[1] + (e[1] - a[1]) * t - 0.1 - Math.abs(g2) * 0.3, a[2] + (e[2] - a[2]) * t + m.uz * g2, 0.46 + r[2] * 0.4 + R() * 0.12, i]); } const nb = low ? 1 : s - pr.s > 1.5 ? 3 : 1, cs = (t) => { const z = pr.s + (s - pr.s) * t; return p.map((a, j) => { const h = low || j === 0 || j === 4 ? 0 : jit(Math.round(z * 10) + i * 977 + g * 331 + j * 53), e = q[j]; return [a[0] + (e[0] - a[0]) * t + m.ux * h * 0.05, a[1] + (e[1] - a[1]) * t + h * 0.05, a[2] + (e[2] - a[2]) * t + m.uz * h * 0.05]; }); }; let A = cs(0); for (let w = 1; w <= nb; w++) { const B = cs(w / nb), s0 = pr.s + (s - pr.s) * (w - 1) / nb, s1 = pr.s + (s - pr.s) * w / nb; for (let j = 0; j < 4; j++) Q('hj', A[j], B[j], B[j + 1], A[j + 1], [[j * 0.3, s0], [j * 0.3, s1], [j * 0.3 + 0.3, s1], [j * 0.3 + 0.3, s0]], '#' + lin(r[3]).multiplyScalar((j === 0 || j === 3 ? 0.34 : 0.45) * (1 + 0.2 * jit(Math.round(s0 * 7) + j * 91 + i * 17 + g * 5))).convertLinearToSRGB().getHexString()); A = B; } } else if ((p || q) && !low) { const z = p || q; for (let j = 1; j < 4; j++) Q('hj', z[0], z[j], z[j + 1], z[4], [[0, 0], [0.3, 0.3], [0.6, 0.3], [1, 0]], r[3]); } }));
        } else if (mula) { Q('so', row.lo, row.hi, row.v[6], row.v[0], [[0, 0], [1, 0], [1, 1], [0, 1]], '#8b8880'); }
        row.rib = rib; pr = row;
      });
      if (usai) Q('so', pr.lo, pr.hi, pr.v[6], pr.v[0], [[0, 0], [1, 0], [1, 1], [0, 1]], '#8b8880'); });
    });

    // ===== rumput di belakang pagar & di sela rumah (petak yang tidak kena jalan)
    [1, -1].forEach((sd) => { const l = sd > 0 ? this.E : this.Wl, OO = [12.7, 17, 22, 28, 36, 46]; potong(deret(4, l.len - 8, 5), 8, (s) => this.fr(sd, s).P(0, 25), (G) => { for (const s of G.slice(0, -1)) { const f = this.fr(sd, s), g = this.fr(sd, s + 5); for (let i = 0; i + 1 < OO.length; i++) { const c = [f.P(0, OO[i]), g.P(0, OO[i]), g.P(0, OO[i + 1]), f.P(0, OO[i + 1])]; if (c.some((p) => this.other(p[0], p[1], 0.6))) break; Q('gr', ...c.map((p) => [p[0], W.terrainH(p[0], p[1]) + 0.06, p[1]]), [[OO[i], s], [OO[i], s + 5], [OO[i + 1], s + 5], [OO[i + 1], s]], '#dfe3c4'); } } }); });

    // ===== pulau jalan di depan katedral & halamannya
    const semak = (D, L) => { D.B = (D.B || []).concat(L); };
    job(1125, 1830, function* (D) { const seg = (x, z) => { let b = [1e9, 0]; (W._cell(x, z) || []).forEach((g) => { const dx = g.bx - g.ax, dz = g.bz - g.az, t = U.clamp(((x - g.ax) * dx + (z - g.az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(g.ax + dx * t - x, g.az + dz * t - z) - g.hw; if (d < b[0]) b = [d, g.ay + (g.by - g.ay) * t]; }); return b; };
      const isl = []; [[1091, 1808], [1071.5, 1811]].forEach(([cx, cz], q) => { const ring = []; let ym = -1e9; if (seg(cx, cz)[0] < 1) return; for (let i = 0; i < 56; i++) { const a = i / 56 * 6.2832; let r = 0.5; while (r < 26 && seg(cx + Math.cos(a) * r, cz + Math.sin(a) * r)[0] > 0.32 && (!q || cz + Math.sin(a) * r < 1826)) r += 0.2; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = seg(x, z)[1] + 0.19; ym = Math.max(ym, y); ring.push([x, y, z]); }
        const mid = ring.map((p) => [cx + (p[0] - cx) * 0.8, Math.max(p[1] + 0.1, ym - 0.25), cz + (p[2] - cz) * 0.8]), c = [cx, ym + 0.15, cz], uv = (p) => [p[0], p[2]]; ring.forEach((p, i) => { const j = (i + 1) % 56; Q('gr', p, ring[j], mid[j], mid[i], [p, ring[j], mid[j], mid[i]].map(uv), '#f2ffe6'); Q('gr', mid[i], mid[j], c, c, [mid[i], mid[j], c, c].map(uv), '#f2ffe6'); }); isl.push(c); });
      isl.forEach((c, k) => { const B = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i) * (k ? 0.45 : 0.62); B.push([c[0] + Math.cos(a) * r, c[1] - 0.08, c[2] + Math.sin(a) * r, 0.6 + R() * 0.3, r < 1.7 ? 1 : r < 2.7 ? 2 : 0]); } semak(D, B); });
      for (let x = 1084; x < 1180; x += 2) { yield; for (let z = 1800; z < 1864; z += 2) { const cs = [[x, z], [x + 2, z], [x + 2, z + 2], [x, z + 2]]; if (!cs.some((p) => this.other(p[0], p[1], 0.7)) && this.near(this.E, x, z).d > 7.5) Q('gr', ...cs.map((p) => [p[0], W.terrainH(p[0], p[1]) + 0.05, p[1]]), cs, '#e6ecd0'); } } }.bind(this), 60);

    // ===== rumah
    const WALL = ['#eeece6', '#e9e2d0', '#f1efea', '#dfe3e0', '#e8dcc4', '#efe9dd'], ROOF = ['#a9715a', '#95604d', '#b57f68', '#80564a', '#a26a53'];
    const pagar = (t, u0, u1, g, c, k) => { // tembok rendah + tiang + jeruji, gerbang di g
      const seg = (a, b) => { if (b - a < 0.8) return; const n = Math.max(1, Math.round((b - a) / 3.3)); t.box('pl', a, b, -0.5, 0.62, OUT - 0.09, OUT + 0.09, c); t.box('st', a, b, -0.5, 0.2, OUT - 0.13, OUT + 0.13, '#8a857c'); if (k % 3 === 2) { t.box('pl', a, b, 0.62, 1.7, OUT - 0.08, OUT + 0.08, c); t.box('so', a, b, 1.7, 1.78, OUT - 0.14, OUT + 0.14, '#a55a40'); } else t.face('pg', a, b, 0.62, 1.75, OUT, k % 3 ? '#e6e5e0' : '#26292d'); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; t.box('pl', u - 0.2, u + 0.2, -0.5, 1.95, OUT - 0.2, OUT + 0.2, c); t.box('pl', u - 0.27, u + 0.27, 1.95, 2.07, OUT - 0.27, OUT + 0.27, '#cfcbc1'); } };
      seg(u0, g - 1.95); seg(g + 1.95, u1); t.face('pg', g - 1.75, g + 1.75, 0.08, 2.05, OUT + 0.02, k % 3 ? '#3a3d41' : '#1d1f22'); t.box('so', g - 1.75, g + 1.75, 0.08, 0.95, OUT + 0.01, OUT + 0.05, k % 3 ? '#3a3d41' : '#1d1f22');
    };
    const jendela = (t, u, h, w, H, o, kus) => { t.win(u, h, w, H, o, kus, Math.max(2, Math.round(w / 0.75))); if (!low) { t.box('so', u - w / 2, u + w / 2, h + H * 0.7, h + H * 0.7 + 0.06, o - 0.09, o, kus); t.box('so', u - w / 2 - 0.35, u + w / 2 + 0.35, h + H + 0.22, h + H + 0.3, o - 0.6, o, '#d9d5cb'); } };
    this.lots.forEach((l) => { const pj = this.fr(l.sd, (l.a + l.b) / 2).P(0, 20); job(pj[0], pj[1], () => {
      const m = (l.a + l.b) / 2, f = this.fr(l.sd, m), t = tools(f), k = l.k, c = WALL[(k * 5 + 1) % 6], r = ROOF[(k * 3) % 5], kus = ['#f3f1ec', '#5b4030', '#3f4b45'][k % 3], b = { u0: l.a - m, u1: l.b - m, o0: l.o0, o1: l.o1 }, g = this.gate(l) - m, w = b.u1 - b.u0, o = b.o0, gs = g > 0 ? 1 : -1;
      pagar(t, b.u0 - 1.2, b.u1 + 1.2, g, c, k); t.flat('gr', b.u0 - 1.2, b.u1 + 1.2, OUT, o + 0.2, 0.075, '#e9f3dd'); t.flat('pv', g - 1.7, g + 1.7, 3.95, o + 0.3, 0.275, '#a79f92', 0.09);
      // sisi masuk ke rumah: jalan setapak
      t.flat('pv', -gs * w * 0.12 - 0.8, -gs * w * 0.12 + 0.8, OUT, o, 0.1, '#b9b0a0');
      if (l.h > 10.5) { // kantor tiga lantai
        t.walls(b, 10.4, c); t.sides(b, 3, 3.4, '#6b675f'); const n = Math.max(3, Math.round(w / 3.4)); for (let i = 0; i < n; i++) { const u = b.u0 + w * (i + 0.5) / n; for (let q = 0; q < 3; q++) if (q || Math.abs(u) > 2) jendela(t, u, q * 3.4 + 0.95, w / n * 0.62, 1.6, o, kus); t.box('pl', b.u0 + w * i / n - 0.17, b.u0 + w * i / n + 0.17, 0, 10.4, o - 0.24, o, '#dedad0'); }
        t.box('pl', -3, 3, 3.1, 3.5, o - 3.2, o, '#dedad0'); [-2.7, 2.7].forEach((u) => t.box('pl', u - 0.2, u + 0.2, -0.4, 3.1, o - 3, o - 2.6, c)); t.face(night ? 'ke' : 'ka', -1.7, 1.7, 0.1, 2.8, o - 0.03, '#ffffff'); t.hip(b.u0, b.u1, b.o0, b.o1, 10.4, 3.4, 0.9, r); return;
      }
      if (l.h > 6) { // rumah dua lantai berbalkon
        const H = 6.7, pu0 = gs > 0 ? b.u0 + 0.6 : b.u0 + w * 0.42, pu1 = pu0 + w * 0.52; t.walls(b, H, c); t.sides(b, 2, 3.3, kus); t.hip(b.u0, b.u1, b.o0, b.o1, H, 3.7, 1.1, r); t.box('st', b.u0 - 0.04, b.u1 + 0.04, -0.5, 0.55, o - 0.07, o, '#8f897e');
        t.box('pl', pu0, pu1, 3.05, 3.35, o - 3, o, '#e2dfd6'); t.box('pv', pu0, pu1, -0.4, 0.2, o - 3, o, '#b5aa98'); [pu0 + 0.25, (pu0 + pu1) / 2, pu1 - 0.25].forEach((u) => { t.box('pl', u - 0.18, u + 0.18, 0, 3.05, o - 2.9, o - 2.54, c); t.box('so', u - 0.05, u + 0.05, 3.35, 4.3, o - 2.95, o - 2.85, '#3a3d40'); }); t.box('so', pu0, pu1, 4.25, 4.32, o - 2.94, o - 2.86, '#3a3d40'); for (let u = pu0 + 0.3; u < pu1; u += low ? 1 : 0.35) t.box('so', u - 0.015, u + 0.015, 3.35, 4.25, o - 2.92, o - 2.88, '#3a3d40');
        t.box('so', (pu0 + pu1) / 2 - 1.5, (pu0 + pu1) / 2 - 0.5, 0.2, 2.45, o - 0.07, o, '#5a3a24'); jendela(t, (pu0 + pu1) / 2 + 1.3, 0.9, 1.8, 1.5, o, kus); jendela(t, (pu0 + pu1) / 2, 3.6, 2.8, 2.1, o, kus);
        const q = gs > 0 ? (pu1 + b.u1) / 2 : (b.u0 + pu0) / 2; jendela(t, q, 4.3, 2.1, 1.5, o, kus); t.face('ro', q - 1.6, q + 1.6, 0, 2.6, o - 0.03, '#d8d2c4'); if (k % 2) t.ac(q + 1.7, 5, o); return;
      }
      { // rumah lama satu lantai: atap limasan tinggi, teras menjorok
        const H = 3.7, pu0 = gs > 0 ? b.u0 + 0.8 : b.u0 + w * 0.45, pu1 = pu0 + w * 0.46, pm = (pu0 + pu1) / 2; t.walls(b, H, c); t.sides(b, 1, 3.6, kus); t.hip(b.u0, b.u1, b.o0, b.o1, H, 5, 1.2, r); t.box('st', b.u0 - 0.05, b.u1 + 0.05, -0.5, 0.7, o - 0.08, o, '#7d786f');
        t.hip(pu0, pu1, o - 3, o + 2.4, 3.35, 2.6, 0.7, r); t.box('pv', pu0, pu1, -0.4, 0.25, o - 3, o, '#b5aa98'); [pu0 + 0.3, pu1 - 0.3].forEach((u) => { t.box('st', u - 0.3, u + 0.3, -0.4, 1, o - 2.95, o - 2.35, '#8f897e'); t.box('pl', u - 0.18, u + 0.18, 1, 3.35, o - 2.83, o - 2.47, c); }); t.box('pl', pu0 + 0.6, pu1 - 0.6, 0.25, 0.8, o - 2.8, o - 2.62, c);
        t.box('so', pm - 0.55, pm + 0.55, 0.25, 2.5, o - 0.08, o, '#5a3a24'); jendela(t, pm + (pu1 - pu0) * 0.33, 0.95, 1.1, 1.5, o, kus); jendela(t, pm - (pu1 - pu0) * 0.33, 0.95, 1.1, 1.5, o, kus); const q = gs > 0 ? (pu1 + b.u1) / 2 : (b.u0 + pu0) / 2; jendela(t, q, 0.95, Math.min(3, w * 0.24), 1.6, o, kus); t.box('pl', b.u0 + w * 0.3 - 0.4, b.u0 + w * 0.3 + 0.4, H, H + 5, o + 6, o + 6.8, c);
      }
    }, 32); });

    // ===== Perpustakaan Umum Kota Malang
    { const pj = this.fr(1, this.LM.lib).P(0, 30); job(pj[0], pj[1], () => { const t = tools(this.fr(1, this.LM.lib)), b = { u0: -23, u1: 23, o0: 24, o1: 48 }, c = '#efece4', o = 24; t.walls(b, 11, c); t.sides(b, 3, 3.6, '#5c6a74'); t.hip(b.u0, b.u1, b.o0, b.o1, 11, 5.2, 1.3, '#a0654f');
      [-1, 1].forEach((s) => { for (let q = 0; q < 3; q++) for (let i = 0; i < 4; i++) { const u = s * (9.2 + i * 3.6); t.win(u, q * 3.6 + 1, 2.7, 1.8, o, '#56646e', 3); } for (let i = 0; i <= 4; i++) t.box('pl', s * (7.4 + i * 3.6) - 0.22, s * (7.4 + i * 3.6) + 0.22, -0.4, 11, o - 0.32, o, '#dcd8cd'); }); [3.6, 7.2].forEach((h) => t.box('pl', -23.1, 23.1, h - 0.18, h + 0.12, o - 0.4, o, '#c9c4b8'));
      t.box('pl', -6.6, 6.6, 0, 11.6, o - 2.6, o, c); t.face(night ? 'ke' : 'ka', -5.4, 5.4, 4.2, 10, o - 2.63, '#ffffff'); for (let i = 0; i <= 6; i++) t.box('so', -5.4 + i * 1.8 - 0.05, -5.4 + i * 1.8 + 0.05, 4.2, 10, o - 2.72, o - 2.6, '#7d8a93'); [6.1, 8].forEach((h) => t.box('so', -5.4, 5.4, h - 0.04, h + 0.04, o - 2.7, o - 2.6, '#7d8a93'));
      const p = (u, h, q) => t.v(u, h, q); Q('ge', p(-8, 11.4, o - 3.6), p(-8, 11.4, o + 9), p(0, 17.4, o + 9), p(0, 17.4, o - 3.6), [[0, 0], [12, 0], [12, 10], [0, 10]], '#a0654f'); Q('ge', p(8, 11.4, o - 3.6), p(8, 11.4, o + 9), p(0, 17.4, o + 9), p(0, 17.4, o - 3.6), [[0, 0], [12, 0], [12, 10], [0, 10]], '#a0654f'); Q('pl', p(-7.4, 11.4, o - 2.62), p(7.4, 11.4, o - 2.62), p(0, 17, o - 2.62), p(0, 17, o - 2.62), [[0, 0], [14, 0], [7, 6], [7, 6]], c);
      t.box('pl', -6.8, 6.8, 3.3, 3.8, o - 6, o - 2.6, '#dcd8cd'); [-6.2, -2.4, 2.4, 6.2].forEach((u) => t.box('pl', u - 0.3, u + 0.3, -0.4, 3.3, o - 5.8, o - 5.2, c)); t.face(night ? 'ke' : 'ka', -5, 5, 0.3, 3, o - 2.64, '#ffffff'); [0.1, 0.25].forEach((h, i) => t.box('st', -7.4, 7.4, -0.4, h, o - 7.2 + i * 0.7, o, '#b9b2a6')); t.sign(14, -6.2, 6.2, 12, 13, o - 2.68);
      t.flat('pv', -24, 24, OUT, o, 0.06, '#9d968a'); for (let u = -24; u < 24; u += 4) { if (Math.abs(u + 2) < 5) continue; t.box('pl', u - 0.25, u + 0.25, -0.5, 2, OUT - 0.25, OUT + 0.25, '#d8cdb4'); t.box('pl', u, u + 4, -0.5, 0.6, OUT - 0.1, OUT + 0.1, '#d8cdb4'); t.face('pg', u + 0.2, u + 3.8, 0.6, 1.8, OUT, '#4a4238'); } t.flat('pv', -5.5, 5.5, 3.95, OUT, 0.275, '#a79f92', 0.09); }, 45); }

    // ===== Museum Brawijaya: gedung putih lebar, halaman luas, dua tank pajangan
    if (this.musOk) { const pj = this.fr(-1, this.LM.mus).P(0, 35); job(pj[0], pj[1], () => { const t = tools(this.fr(-1, this.LM.mus)), b = { u0: -24, u1: 24, o0: 44, o1: 62 }, c = '#eceae3', o = 44; t.walls(b, 7.6, c); t.sides(b, 2, 3.7, '#6b675f'); t.hip(b.u0, b.u1, b.o0, b.o1, 7.6, 4.6, 1.5, '#8a5a4a'); t.box('pl', -10, 10, 5.2, 6, o - 6, o, '#dcd9d0'); for (let i = 0; i < 6; i++) { const u = -9 + i * 3.6; t.box('pl', u - 0.32, u + 0.32, -0.3, 5.2, o - 5.8, o - 5.2, c); } t.face(night ? 'ke' : 'ka', -8, 8, 0.4, 4.4, o - 0.04, '#ffffff'); for (let i = 0; i <= 8; i++) t.box('so', -8 + i * 2 - 0.06, -8 + i * 2 + 0.06, 0.4, 4.4, o - 0.14, o, '#5a4632');
      [-1, 1].forEach((s) => { t.box('st', s > 0 ? 11.5 : -22.5, s > 0 ? 22.5 : -11.5, 0.8, 6.4, o - 0.35, o, '#9b948a'); for (let i = 0; i < 7; i++) { const u = s * (12.4 + i * 1.5); t.box('st', u - 0.45, u + 0.45, 1.4 + (i % 3) * 0.5, 4.6 + (i % 2) * 0.8, o - 0.6, o - 0.3, '#857e74'); } }); t.sign(15, -7, 7, 5.3, 5.95, o - 6.03); [0.12, 0.26, 0.4].forEach((h, i) => t.box('st', -11, 11, -0.4, h, o - 7.6 + i * 0.6, o, '#aaa498'));
      t.flat('pv', -5, 5, 3.95, o - 7, 0.26, '#a39c90', 0.1); t.flat('pv', -23, 23, o - 9, o - 6.5, 0.12, '#a39c90'); t.box('st', -24, -5.5, -0.5, 0.65, OUT - 0.15, OUT + 0.15, '#9b948a'); t.box('st', 5.5, 24, -0.5, 0.65, OUT - 0.15, OUT + 0.15, '#9b948a');
      [-14, 14].forEach((u0) => { const G = '#4c5338', D = '#363b28', B = (a, q, h0, h1, p0, p1, k) => t.box('so', u0 + a, u0 + q, h0, h1, p0, p1, k); t.box('st', u0 - 2.4, u0 + 2.4, -0.4, 0.35, 26.4, 34, '#a39c90'); [-1.55, 1.05].forEach((a) => { B(a, a + 0.5, 0.45, 1.25, 27.2, 33.2, D); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const y = 27.7 + i, a0 = j * 0.7854, a1 = a0 + 0.7854, p = (g, r) => t.v(u0 + (a < 0 ? a - 0.02 : a + 0.52), 0.78 + Math.sin(g) * r, y + Math.cos(g) * r); Q('so', p(a0, 0.4), p(a1, 0.4), p(a1, 0), p(a0, 0), [[0, 0], [1, 0], [1, 1], [0, 1]], '#23261b'); } }); B(-1.5, 1.5, 0.95, 1.7, 27, 33.3, G); B(-0.95, 0.95, 1.7, 2.45, 29.2, 32, G); B(-0.3, 0.3, 2.45, 2.65, 30.6, 31.3, D); for (let j = 0; j < 8; j++) { const a0 = j * 0.7854, a1 = a0 + 0.7854, p = (g, y, r) => t.v(u0 + Math.cos(g) * r, 2.1 + Math.sin(g) * r, y); Q('so', p(a0, 29.3, 0.11), p(a1, 29.3, 0.11), p(a1, 25.6, 0.08), p(a0, 25.6, 0.08), [[0, 0], [1, 0], [1, 1], [0, 1]], G); } });
      for (const u of [-7, 7]) t.cyl('so', u, 22, 0, 9, 0.07, 0.05, '#d8dadb', 7); Q('so', t.v(7, 8.9, 22), t.v(9.1, 8.7, 22.3), t.v(9.1, 8, 22.3), t.v(7, 8.2, 22), [[0, 0], [1, 0], [1, 1], [0, 1]], '#c4161c'); Q('so', t.v(7, 8.2, 22), t.v(9.1, 8, 22.3), t.v(9.1, 7.3, 22.3), t.v(7, 7.5, 22), [[0, 0], [1, 0], [1, 1], [0, 1]], '#f4f4f2'); }, 45); }

    // ===== Katedral Ijen: neo-gotik putih, dua menara kembar berpuncak runcing
    { const pj = this.kf().P(0, 15); job(pj[0], pj[1], () => { const t = tools(this.kf()), c = '#e9e8e4', g = '#c9c8c3', v = t.v, n = low ? 6 : 10;
      const arch = (m, u, w, h0, h1, o, col, side) => { const r = w / 2, ys = h1 - r, pt = (a, h) => (side == null ? v(u + a, h, o) : v(side, h, u + a)); Q(m, pt(-r, h0), pt(r, h0), pt(r, ys), pt(-r, ys), [[0, h0], [w, h0], [w, ys], [0, ys]], col); for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, lift = (x) => 1 + 0.5 * Math.sin(x) * Math.sin(x); Q(m, pt(0, ys), pt(Math.cos(a) * r, ys + Math.sin(a) * r * lift(a)), pt(Math.cos(b) * r, ys + Math.sin(b) * r * lift(b)), pt(0, ys), [[0, 0], [1, 0], [1, 1], [0, 0]], col); } };
      for (let u = -16; u < 16; u += 4) for (let o = -14; o < 0; o += 3.5) { const cs = [[u, o], [u + 4, o], [u + 4, o + 3.5], [u, o + 3.5]].map(([a, b]) => { const p = this.kf().P(a, b); return [p[0], W.terrainH(p[0], p[1]) + 0.1, p[1]]; }); if (!cs.some((p) => this.other(p[0], p[2], 0.8))) Q('pv', ...cs, [[u, o], [u + 4, o], [u + 4, o + 3.5], [u, o + 3.5]], '#aaa396'); }
      // badan & atap pelana
      t.side('pl', -9.6, 1, 43, -1, 9.5, c); t.side('pl', 9.6, 1, 43, -1, 9.5, c); t.face('pl', -9.6, 9.6, -1, 9.5, 43, c); [[1.02, 1], [43, 0]].forEach(([o]) => Q('pl', v(-9.6, 9.5, o), v(9.6, 9.5, o), v(0, 18.6, o), v(0, 18.6, o), [[0, 0], [19, 0], [9.5, 9], [9.5, 9]], c)); [-1, 1].forEach((s) => Q('ge', v(s * 10.4, 8.8, 0.8), v(s * 10.4, 8.8, 43.8), v(0, 18.9, 43.8), v(0, 18.9, 0.8), [[0, 0], [43, 0], [43, 14], [0, 14]], '#8a7466'));
      [-1, 1].forEach((s) => { for (let i = 0; i < 7; i++) { const o = 8 + i * 5.2; t.box('pl', s > 0 ? 9.6 : -10.7, s > 0 ? 10.7 : -9.6, -1, 7.6, o - 2.95, o - 2.35, g); arch(night ? 'ke' : 'ka', o, 1.9, 2, 7.4, 0, '#ffffff', s * 9.64); } });
      // muka: gable, jendela mawar, deret lengkung, tiga pintu
      t.face('pl', -6.2, 6.2, -1, 13, 0, c); Q('pl', v(-6.2, 13, 0), v(6.2, 13, 0), v(0, 20, 0), v(0, 20, 0), [[0, 0], [12, 0], [6, 7], [6, 7]], c); [-1, 1].forEach((s) => { for (let i = 0; i < 8; i++) { const a = i / 8, u = s * 6.4 * (1 - a), h = 13 + a * 7.3; t.box('pl', u - 0.32, u + 0.32, h - 0.1, h + 0.75, -0.3, 0.35, g); } });
      const disc = (r, o, m, col, h) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832; Q(m, v(0, h, o), v(Math.cos(a) * r, h + Math.sin(a) * r, o), v(Math.cos(b) * r, h + Math.sin(b) * r, o), v(0, h, o), [[0, 0], [1, 0], [1, 1], [0, 0]], col); } }; disc(2.25, -0.06, 'pl', g, 13.2); disc(1.9, -0.1, night ? 'ke' : 'ka', '#ffffff', 13.2); for (let i = 0; i < 8; i++) { const a = i * 0.3927, q = [Math.cos(a), Math.sin(a)]; Q('pl', v(-q[0] * 1.9 - q[1] * 0.07, 13.2 - q[1] * 1.9 + q[0] * 0.07, -0.14), v(q[0] * 1.9 - q[1] * 0.07, 13.2 + q[1] * 1.9 + q[0] * 0.07, -0.14), v(q[0] * 1.9 + q[1] * 0.07, 13.2 + q[1] * 1.9 - q[0] * 0.07, -0.14), v(-q[0] * 1.9 + q[1] * 0.07, 13.2 - q[1] * 1.9 - q[0] * 0.07, -0.14), [[0, 0], [1, 0], [1, 1], [0, 1]], g); }
      for (let i = 0; i < 5; i++) { const u = -4.4 + i * 2.2; arch('pl', u, 1.7, 6.2, 9.8, -0.05, g); arch(night ? 'ke' : 'ka', u, 1.2, 6.5, 9.4, -0.1, '#ffffff'); } t.box('pl', -6.3, 6.3, 5.4, 5.8, -0.4, 0, g); t.box('pl', -6.3, 6.3, 10.3, 10.6, -0.3, 0, g);
      [-3.9, 0, 3.9].forEach((u, i) => { const w = i === 1 ? 3 : 2.4, h = i === 1 ? 5 : 4.2; arch('pl', u, w + 0.7, -0.4, h + 0.45, -0.45, g); arch('so', u, w, 0, h, -0.5, '#4a2e1e'); t.box('so', u - 0.04, u + 0.04, 0, h - 0.4, -0.55, -0.5, '#2c1b11'); });
      // menara
      [-1, 1].forEach((s) => { const u = s * 8.3, r = 2.45, T = 20.5; t.box('pl', u - r, u + r, -1, T, -1.1, 3.8, c); [-1, 1].forEach((a) => [-1.1, 3.8].forEach((o) => t.box('pl', u + a * r - 0.35, u + a * r + 0.35, -1, T - 5, o - 0.35, o + 0.35, g))); [5.6, 10.4, 15.2, T - 0.2].forEach((h) => t.box('pl', u - r - 0.2, u + r + 0.2, h, h + 0.35, -1.3, 4, g)); [[1.6, 5], [6.6, 9.9], [11.4, 14.7]].forEach(([a, b]) => { arch(night ? 'ke' : 'ka', u, 1.1, a, b, -1.13, '#ffffff'); arch('ka', 1.35, 1.1, a, b, 0, '#ffffff', u + s * (r + 0.03)); }); [-0.8, 0.8].forEach((q) => { arch('so', u + q, 0.95, 16, 19.6, -1.14, '#3a3d42'); arch('so', 1.35 + q, 0.95, 16, 19.6, 0, '#3a3d42', u + s * (r + 0.04)); });
        const S = 8, tip = v(u, T + 10.5, 1.35); for (let i = 0; i < S; i++) { const a = (i + 0.5) / S * 6.2832, b = (i + 1.5) / S * 6.2832, q = (x) => v(u + Math.cos(x) * 2.5, T + 0.15, 1.35 + Math.sin(x) * 2.5); Q('ge', q(a), q(b), tip, tip, [[0, 0], [2, 0], [1, 10], [1, 10]], '#5f6266'); } [-1, 1].forEach((a) => [-1, 1].forEach((d) => { const x = u + a * (r - 0.1), o = 1.35 + d * 2.35; t.cyl('pl', x, o, T, T + 1.2, 0.35, 0.35, g, 6); t.cyl('ge', x, o, T + 1.2, T + 3.4, 0.42, 0.02, '#5f6266', 6); })); t.box('so', u - 0.05, u + 0.05, T + 10.3, T + 12, 1.3, 1.4, '#d8d8d4'); t.box('so', u - 0.45, u + 0.45, T + 11.2, T + 11.32, 1.3, 1.4, '#d8d8d4'); });
      t.box('so', -0.07, 0.07, 20, 22.4, -0.05, 0.1, '#d8d8d4'); t.box('so', -0.6, 0.6, 21.4, 21.55, -0.05, 0.1, '#d8d8d4'); [0.1, 0.25, 0.4].forEach((h, i) => t.box('st', -7 + i * 0.4, 7 - i * 0.4, -0.8, h - 0.4, -3.4 + i * 0.7, 0, '#b5b0a6')); }, 45); }

    // ===== bahan khusus + jadikan mesh per petak
    const lt = N.klon('grass', 'ijen', 1 / 1.1, 1 / 1.1);
    const jw = std(Object.assign({ map: N.rep('paving', 2.2), color: new THREE.Color(2.7, 2.45, 2.2).multiplyScalar(dark) }, nm('paving', 2.2, 0.6))), hj = std({ map: lt, color: new THREE.Color(4.2, 4.2, 4.2).multiplyScalar(1), roughness: 0.95 });
    [jw, hj].forEach((m) => { m.polygonOffset = true; m.polygonOffsetFactor = -1; });
    kit.mats.gr.color.multiply(new THREE.Color(0.72, 1.02, 0.8)); kit.mats.ge.color.setRGB(1.08, 1.5, 1.62);

    // ===== lampu hias hitam-emas
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    [0, 1].forEach((two) => {
      const P = [], Nn = [], C = [], GP = [], GN = [], M4 = new THREE.Matrix4(), w = new THREE.Vector3(), add = (g, hex, x, y, z, glass, rz = 0) => { const a = g.index ? g.toNonIndexed() : g, c = lin(hex); M4.makeRotationZ(rz).setPosition(x, y, z); for (let i = 0; i < a.attributes.position.count; i++) { w.fromBufferAttribute(a.attributes.position, i).applyMatrix4(M4); (glass ? GP : P).push(w.x, w.y, w.z); w.fromBufferAttribute(a.attributes.normal, i).transformDirection(M4); (glass ? GN : Nn).push(w.x, w.y, w.z); if (!glass) C.push(c.r, c.g, c.b); } };
      const cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), G = '#b9812f', K = '#1b1c1f', top = two ? 4.3 : 3.1; add(cy(0.24, 0.32, 0.25), K, 0, 0.12, 0); add(cy(0.13, 0.22, 0.35), G, 0, 0.42, 0); add(cy(0.12, 0.13, 0.75), G, 0, 0.95, 0); add(cy(0.17, 0.12, 0.12), G, 0, 1.36, 0); add(cy(0.055, 0.07, top - 1.3), K, 0, (top + 1.3) / 2 + 0.05, 0);
      const lamp = (x, y) => { add(cy(0.13, 0.06, 0.12), G, x, y, 0); add(cy(0.17, 0.11, 0.34, 6), '#fff', x, y + 0.23, 0, true); add(cy(0.05, 0.2, 0.16), G, x, y + 0.48, 0); add(new THREE.SphereGeometry(0.05, 6, 5), G, x, y + 0.6, 0); };
      const orn = (y) => { for (let i = 0; i < 6; i++) { const a = i * 1.0472; add(new THREE.TorusGeometry(0.13, 0.028, 4, 8), G, Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, 0); } add(new THREE.SphereGeometry(0.1, 8, 6), G, 0, y, 0); };
      if (two) { orn(3.2); orn(4.2); add(cy(0.03, 0.03, 1.9), K, 0, 3.65, 0, false, Math.PI / 2); [-0.95, 0.95].forEach((x) => lamp(x, 3.72)); add(new THREE.ConeGeometry(0.09, 0.4, 6), G, 0, 4.6, 0); } else { orn(2.55); lamp(0, top); }
      if (!two) this.lamps.forEach((l) => W.batang(l[0], l[2], 0.1, 'tiang', 'lampu'));
      const L = this.lamps.filter((l) => l[4] === two), geo = (p, n, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }, put = (k, m) => { const l = L[k]; q.setFromAxisAngle(Y, l[3] + (two ? 0 : Math.PI / 2)); m.compose(v.set(l[0], l[1], l[2]), q, one); };
      W._tiled(scene, geo(P, Nn, C), new THREE.MeshStandardMaterial({ vertexColors: true, color: new THREE.Color(dark, dark, dark), roughness: 0.4, metalness: 0.35, envMap: World.envMap, envMapIntensity: 0.6 }), L.length, put, { cast: shadows, max: 170, roboh: 0.3 });
      W._tiled(scene, geo(GP, GN), new THREE.MeshStandardMaterial({ color: 0xf4ead2, emissive: lin(0xffd890), emissiveIntensity: night ? 1.5 : 0.05, roughness: 0.3 }), L.length, put, { cast: false, max: 260, roboh: 0.3 });
    });
    // ===== semak di median & halaman, mobil di halaman
    const B = [], CL = [[0.75, 1, 0.55], [1.25, 1.2, 0.35], [1.35, 0.55, 0.45], [0.95, 1.05, 0.7]]; this.med.forEach(([a, b]) => { for (let s = a + 4; s < b - 4; s += 2.1) { const m = this.md(s), o = m.d / 2 + (R() - 0.5) * 1.6; B.push([m.p[0] + m.ux * o, m.p[1] + (m.q.y - m.p[1]) * o / m.d + 0.2, m.p[2] + m.uz * o, 0.75 + R() * 0.7, Math.floor(s / 13) % 4]); } });
    this.lots.forEach((l) => { const m = (l.a + l.b) / 2, f = this.fr(l.sd, m), g = this.gate(l) - m; for (let u = l.a - m; u < l.b - m; u += 1.1) if (Math.abs(u - g) > 2.6 && R() < 0.8) { const p = f.P(u, OUT + 0.9); B.push([p[0], f.y + 0.05, p[1], 0.8 + R() * 0.6, l.k % 3 ? 0 : 3]); } });
    const mt = N.leafMat(dark), TC = [[0.95, 0.13, 0.75], [1.15, 1.05, 0.35], [1.5, 0.36, 0.42]];
    // rumpun daun di atas pita tanaman median
    const g5 = N.Cyber.bushGeo(low ? 5 : 8), g6 = N.Cyber.bushGeo(low ? 6 : 10), s3 = new THREE.Vector3(), wk = N.walk(dark), no = (L) => L.map((_, i) => i);
    const isiB = (B) => (k, m, c) => { const b = B[k], h = 0.8 + R() * 0.35; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, s3.set(b[3], b[3], b[3])); c.setRGB(CL[b[4]][0] * h, CL[b[4]][1] * h, CL[b[4]][2] * h); }, oB = { color: true, cast: false, max: 140 };
    kit.flush({ jw, hj }, ['pl', 'ge', 'st'], function* (D) { // kusen & jeruji tidak perlu bayangan
      const { tf: TF, kerb, B: BB } = D;
      if (TF) { W._inst(g5, mt, no(TF), (k, m, c) => { const b = TF[k], h = 0.75 + R() * 0.5; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, s3.set(b[3] * 1.15, b[3], b[3] * 1.15)); c.setRGB(TC[b[4]][0] * h, TC[b[4]][1] * h, TC[b[4]][2] * h); }, { color: true, cast: false, max: low ? 50 : 80 }); yield; }
      if (BB) { W._inst(g6, mt, no(BB), isiB(BB), oB); yield; }
      if (kerb) { const p = [], u = []; kerb.forEach(([a, b, d, e, u0, u1, v0, v1]) => { p.push(...a, ...b, ...d, ...a, ...d, ...e); u.push(u0, v0, u0, v1, u1, v1, u0, v0, u1, v1, u1, v0); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); const o = new THREE.Mesh(g, wk); o.receiveShadow = shadows; W._addTile(o, {}); }
    });
    W._tiled(scene, g6, mt, B.length, isiB(B), Object.assign({ at: (k) => [B[k][0], B[k][2]] }, oB));
    const HEX = ['#101114', '#e9eaea', '#a4a8ad', '#c9cbcb', '#5c6066', '#7a1a1c', '#2b3a55'];
    ['hatch', 'mpv'].forEach((ty, i) => { const L = this.lots.filter((l) => l.k % 4 === i && l.o0 > OUT + 5.4), G = N.carGeo(ty), put = (k, m) => { const l = L[k], c = (l.a + l.b) / 2, f = this.fr(l.sd, c), p = f.P(this.gate(l) - c, l.o0 - 2.6); q.setFromAxisAngle(Y, f.r - Math.PI / 2); m.compose(v.set(p[0], f.y + 0.1, p[1]), q, one); };
      W._tiled(scene, G[0], new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, roughness: 0.28, metalness: 0.2, envMapIntensity: 0.75 }), L.length, (k, m, c) => { put(k, m); c.copy(lin(HEX[(L[k].k * 5) % 7])); }, { color: true, cast: shadows, max: 140, parkir: { jenis: 'mobil', len: N.CARS[ty].len, wid: N.CARS[ty].wid, n: 2 } }); W._tiled(scene, G[1], new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMap: World.envMap, vertexColors: true, roughness: 0.22, metalness: 0.1, envMapIntensity: 0.7 }), L.length, put, { cast: false, max: 140, parkir: true }); });
  },
};

// ------------------------------------------------------------------ palem raja: batang abu-abu menggembung, pelepah menyirip bertekstur
Nyata.palms = function (W, scene, palms, dark, shadows) {
  const low = World.quality === 'low', nF = low ? 10 : World.quality === 'high' ? 19 : 15, sg = low ? 4 : 6, TH = 12, P = [], Nn = [], T = [], C = [], I = [];
  for (let i = 0; i < nF; i++) {
    const lv = i % 3, up = [1.15, 0.6, 0.05][lv], A = i * 2.39996, ca = Math.cos(A), sa = Math.sin(A), L = 3.9 - lv * 0.15, b0 = P.length / 3;
    for (let k = 0; k <= sg; k++) {
      const s = k / sg, r = L * s * (1 - 0.16 * s), y = up * 2.5 * s - 2.9 * s * s, w = 0.74 * Math.pow(Math.sin(Math.PI * (0.12 + 0.8 * s)), 0.6), sh = 0.45 + 0.55 * s;
      [[-w, -0.42 * w, 0], [0, 0, 0.5], [w, -0.42 * w, 1]].forEach(([x, dy, u]) => { P.push(r * ca - x * sa, y + dy, r * sa + x * ca); const n = new THREE.Vector3(ca * 0.5 - x * sa * 0.5, 1, sa * 0.5 + x * ca * 0.5).normalize(); Nn.push(n.x, n.y, n.z); T.push(u, s); C.push(sh, sh, sh * 0.95); });
      if (k < sg) { const a = b0 + k * 3, b = a + 3; [0, 1].forEach((e) => I.push(a + e, b + e, a + e + 1, a + e + 1, b + e, b + e + 1)); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const cv = Tex.canvas(256, 512), c = cv.getContext('2d'), R = U.rng(4); c.clearRect(0, 0, 256, 512); c.lineCap = 'round';
  for (let i = 0; i < 104; i++) { const y = 506 - i * 4.75, sd = i % 2 ? 1 : -1, l = 118 * (0.78 + R() * 0.3), dy = 44 + R() * 18, gr = 66 + R() * 46; c.strokeStyle = `rgb(${gr * 0.6 | 0},${gr | 0},${gr * 0.34 | 0})`; c.lineWidth = 5.4; c.beginPath(); c.moveTo(128, y); c.quadraticCurveTo(128 + sd * l * 0.6, y - dy * 0.75, 128 + sd * l, y - dy * 0.55); c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(128 + sd * l, y - dy * 0.55); c.lineTo(128 + sd * (l + 8), y - dy * 0.4); c.stroke(); }
  c.strokeStyle = '#76833f'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 512); c.lineTo(128, 24); c.stroke();
  const map = Tex.make(cv, true); map.anisotropy = low ? 1 : 4;
  const mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.8, color: new THREE.Color(1.15 * dark, 1.15 * dark, 1.1 * dark) }), old = this.leafMat(dark); mat.onBeforeCompile = old.onBeforeCompile; mat.customProgramCacheKey = old.customProgramCacheKey;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.36, side: THREE.DoubleSide });
  // batang: pangkal lebar, menggembung di tengah, tajuk pelepah hijau licin di puncak
  const tt = Tex.canvas(64, 256), tc = tt.getContext('2d'); tc.fillStyle = '#d8d4cc'; tc.fillRect(0, 0, 64, 256); for (let i = 0; i < 900; i++) { const a = R(); tc.fillStyle = a < 0.5 ? 'rgba(80,72,60,0.13)' : 'rgba(255,255,250,0.15)'; tc.fillRect(R() * 64, R() * 256, 2 + R() * 7, 1 + R() * 10); } for (let y = 6; y < 256; y += 16 + R() * 14) { tc.fillStyle = 'rgba(70,62,52,0.2)'; tc.fillRect(0, y, 64, 1.6); } const tm = Tex.make(tt, true); tm.wrapS = tm.wrapT = THREE.RepeatWrapping; const uu = [];
  const tp = [[0, 0.36], [0.35, 0.27], [2.5, 0.235], [6, 0.265], [9, 0.215], [TH - 1.5, 0.185], [TH - 1.45, 0.2], [TH - 0.7, 0.17], [TH + 0.1, 0.07]], n = low ? 6 : 9, p = [], m1 = [], cc = [], ix = [], bark = new THREE.Color(0x9d978c).convertSRGBToLinear(), green = new THREE.Color(0x6f9a4a).convertSRGBToLinear();
  tp.forEach(([y, r], k) => { for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = k >= 6 ? green : bark, d = k < 6 ? 0.82 + 0.18 * Math.min(1, y / 3) : 1; p.push(Math.cos(a) * r, y, Math.sin(a) * r); uu.push(i / n * 2, y / 3); m1.push(Math.cos(a), 0, Math.sin(a)); cc.push(q.r * d, q.g * d, q.b * d); if (i < n && k + 1 < tp.length) { const u = k * (n + 1) + i, w = u + n + 1; ix.push(u, w, u + 1, u + 1, w, w + 1); } } });
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(m1, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2)); tg.setIndex(ix);
  const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s3 = new THREE.Vector3(), sc = (k) => (palms[k][4] && palms[k][4] < 0.5 ? palms[k][4] : (0.85 + ((k * 37) % 10) / 33) * (palms[k][4] || 1)), top = (k) => { const s = sc(k); return s < 0.5 ? s * 0.45 : s; };
  palms.forEach((t, k) => { if (sc(k) >= 0.5) W.batang(t[0], t[2], 0.27, 'pohon', 'besar'); });
  W._tiled(scene, tg, new THREE.MeshStandardMaterial({ map: tm, vertexColors: true, color: new THREE.Color(1.4 * dark, 1.4 * dark, 1.42 * dark), roughness: 0.9 }), palms.length, (k, m) => { const t = palms[k], s = sc(k), h = Math.min(1.12, 0.8 + s * 0.25); m.compose(v.set(t[0], t[1], t[2]), q.setFromAxisAngle(Y, k), s3.set(s < 0.5 ? 0.7 : h, top(k), s < 0.5 ? 0.7 : h)); }, { cast: shadows, at: (k) => [palms[k][0], palms[k][2]], roboh: 0.3 });
  W._tiled(scene, g, mat, palms.length, (k, m, c2) => { const t = palms[k], s = sc(k), z = s < 0.5 ? 0.62 : 0.8 + s * 0.28; m.compose(v.set(t[0], t[1] + TH * top(k), t[2]), q.setFromAxisAngle(Y, k * 1.7), s3.set(z, z, z)); const h = ((k * 53) % 17) / 17; c2.setRGB(0.88 + h * 0.24, 0.92 + h * 0.12, 0.85); }, { color: true, cast: shadows, depth, at: (k) => [palms[k][0], palms[k][2]], roboh: 0.3 });
};
