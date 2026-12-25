/* ------------------------------------------------------------------
   KAWASAN JL. TERUSAN DIENG – SIMPANG LANGSEP – JL. RAYA DIENG
   Garis jalan & denah dari OpenStreetMap; tinggi, tanaman, dan detail
   bangunan adalah perkiraan dari pengamatan foto jalan.
   ------------------------------------------------------------------ */
Nyata.Dieng = {
  HW: 3.7, R: 5,
  prep(W) {
    const D = W.D, P = D.pts, C = D.croads, at = (c, x, z, k) => c && Math.hypot(c.p[k] - x, c.p[k + 2] - z) < 2;
    const cS = C.find((c) => at(c, -102.2, 2330, 0) && at(c, -310, 2312.4, c.p.length - 3)), cN = C.find((c) => at(c, -309, 2304.4, 0) && at(c, -99.1, 2310.2, c.p.length - 3));
    const rd = (x, z, last) => D.roads.find((r) => { const p = P[r.chain[last ? r.chain.length - 1 : 0]]; return /Dieng|Langsep|Galunggung/.test(r.name) && r.chain.length > 6 && Math.hypot(p[0] - x, p[2] - z) < 1.5; });
    const J = this.J = { e15: rd(-85.3, 2310.6), e50: rd(-89.1, 2330.7, true), g46: rd(-85.3, 2310.6, true), g7: rd(-99.1, 2310.2), l5: rd(-89.1, 2330.7), l6: rd(-102.2, 2330, true) };
    if (!cS || !cN || Object.keys(J).some((k) => !J[k])) return; // data berubah → kawasan tetap versi umum
    this.on = true;
    // ---- jalur kembar Terusan Dieng jadi jalan utama; tinggi dihaluskan (data medan memuat atap mal sebagai "bukit")
    const YS = [[-102.2, 22.0], [-135, 22.9], [-175, 23.0], [-215, 22.3], [-265, 21.2], [-310, 20.6]], YN = [[-99.1, 21.95], [-135, 22.5], [-175, 22.6], [-215, 22.0], [-265, 21.0], [-309, 20.5]];
    const pr = (T, x) => { if (x >= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x >= T[i][0]) { const t = (T[i - 1][0] - x) / (T[i - 1][0] - T[i][0]), s = t * t * (3 - 2 * t) * 0.5 + t * 0.5; return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * s; } return T[T.length - 1][1]; };
    this.yS = (x) => pr(YS, x); this.yN = (x) => pr(YN, x);
    const add = (x, y, z) => { P.push([x, y, z]); return P.length - 1; }, last = (r) => r.chain[r.chain.length - 1];
    const conv = (c, f) => { const a = []; for (let k = 0; k < c.p.length; k += 3) a.push([c.p[k], f(c.p[k]), c.p[k + 2]]); return a; };
    const s = conv(cS, this.yS), n = conv(cN, this.yN), iS = last(J.l6), iN = J.g7.chain[0], eS = last(J.e50), eN = J.e15.chain[0];
    // simpang dilandaikan: sisi barat di data 1,5 m lebih tinggi daripada sisi timur dalam jarak 13 m
    const low = (r, i0, d, y) => { const dy = P[r.chain[i0]][1] - y; for (let i = 0; i < 16; i++) { const k = r.chain[i0 + i * d]; if (k === undefined) break; const t = i / 16; P[k][1] -= dy * (1 - t * t * (3 - 2 * t)); } };
    low(J.l6, J.l6.chain.length - 1, -1, 22.0); low(J.g7, 0, 1, 21.95);
    D.roads.forEach((r) => { const a = r.chain[0], b = last(r); if (r.chain.length === 5 && ((a === iS && b === iN) || (a === eN && b === eS))) { r.hid = true; r.chain.forEach((k, i) => { P[k][1] = P[a][1] + (P[b][1] - P[a][1]) * i / 4; }); } }); // penghubung pendek: digambar oleh bidang simpang
    s[0][1] = P[iS][1]; n[n.length - 1][1] = P[iN][1];
    const mid = (a, b) => add((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2, (P[a][2] + P[b][2]) / 2);
    const chS = [eS, mid(eS, iS), iS].concat(s.slice(1).map((p) => add(...p))), chN = n.slice(0, -1).map((p) => add(...p)).concat([iN, mid(iN, eN), eN]);
    const base = { name: 'Jl. Terusan Dieng', osm: 0, w: 7.4, oneway: true, rb: false, stub: false, hw: 'secondary' };
    const RS = Object.assign({}, base, { chain: chS }), RN = Object.assign({}, base, { chain: chN });
    const a = P[last(RS)], b = P[RN.chain[0]], u = Object.assign({}, base, { stub: true, chain: [last(RS), add(a[0] - 3.4, a[1], a[2] - 1.6), add(a[0] - 4, a[1] - 0.05, (a[2] + b[2]) / 2), add(b[0] - 3.4, b[1], b[2] + 1.6), RN.chain[0]] }); // putar balik di ujung barat
    D.roads.push(RS, RN, u);
    D.croads = C.filter((c) => c !== cS && c !== cN && !(c.p.length === 6 && ((at(c, -89.1, 2330.7, 0) && at(c, -102.2, 2330, 3)) || (at(c, -99.1, 2310.2, 0) && at(c, -85.3, 2310.6, 3)) || (at(c, -310, 2312.4, 0) && at(c, -309, 2304.4, 3)))));
    // gang & penghubung yang menempel: samakan tinggi di titik temu, lalu berangsur kembali
    const all = s.concat(n);
    D.croads.forEach((c) => {
      const m = c.p.length / 3, fix = (k0, d) => { const q = all.find((p) => Math.hypot(p[0] - c.p[k0 * 3], p[2] - c.p[k0 * 3 + 2]) < 0.8); if (!q) return; const dy = q[1] - c.p[k0 * 3 + 1]; for (let i = 0; i < 8; i++) { const k = k0 + i * d; if (k < 0 || k >= m || (m === 2 && i)) break; c.p[k * 3 + 1] += dy * (1 - i / 8); } };
      fix(0, 1); if (m > 1) fix(m - 1, -1);
    });
    const line = (r) => r.chain.map((i) => P[i]);
    this.S = line(RS).slice(2); this.N = line(RN).slice(0, -2).reverse(); this.S2 = line(J.e50).slice().reverse(); this.N2 = line(J.e15);
    // ---- medan di bawah jalan, taman, dan City Point
    const T = D.terrain;
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) {
      const x = T.x0 + i * T.step, z = T.z0 + j * T.step, k = j * T.nx + i; if (x < -312 || x > -100) continue;
      if (z > 2295 && z < 2345) T.h[k] = (z < 2310 ? this.yN(x) : z > 2330 ? this.yS(x) : (this.yN(x) + this.yS(x)) / 2) - 0.2;
      else if (z >= 2345 && z < 2402 && x > -292 && x < -195) T.h[k] = this.yS(x) - 0.2;
    }
    // tanah di tepi Langsep & Galunggung ikut turun bersama jalannya; gang di samping mal tidak lagi berbukit
    [J.l6, J.g7, J.l5].forEach((r) => { const L = line(r), Q = r === J.l6 ? L.slice(-18) : L.slice(0, 18); for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step; if (x < -150 || x > -80 || z < 2200 || z > 2440) continue; let b = null, bd = r === J.l5 ? 15 : 22; Q.forEach((q) => { const d = Math.hypot(q[0] - x, q[2] - z); if (d < bd) { bd = d; b = q; } }); if (b) { const k = j * T.nx + i; T.h[k] = Math.min(T.h[k], b[1] - 0.3 - (bd < 14 ? 0.1 : 0)); } } });
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step, k = j * T.nx + i; if (x > -195 && x < -178 && z > 2345 && z < 2405) T.h[k] = Math.min(T.h[k], 22.7 + (z - 2340) / 60); }
    // gang di samping mal mengikuti tanah yang sudah diturunkan
    W.T = T; D.croads.forEach((c) => { for (let k = 0; k < c.p.length; k += 3) { const x = c.p[k], z = c.p[k + 2]; if (x > -300 && x < -176 && z > 2328 && z < 2425) c.p[k + 1] = W.terrainH(x, z) + 0.12; } });
    // ---- taman median: [timur, barat, jalur selatan, jalur utara, tinggi kanstin]
    this.meds = [{ x0: -105.6, x1: -204.6, S: this.S, N: this.N, h: 0.34 }, { x0: -213.8, x1: -261.2, S: this.S, N: this.N, h: 0.34 }, { x0: -270.2, x1: -304, S: this.S, N: this.N, h: 0.34 }, { x0: 94.6, x1: -82, S: this.S2, N: this.N2, h: 0.24 }, { x0: 169, x1: 105.6, S: this.S2, N: this.N2, h: 0.24 }];
    this._corners(P);
    // ---- kosongkan bangunan/pohon acak di area yang dibuat rinci
    const wipe = (x0, x1, z0, z1, only) => { const o = (x, z) => x > x0 && x < x1 && z > z0 && z < z1; if (only !== 'pohon') { D.buildings = D.buildings.filter((q) => !o(q[0], q[2])); D.real.signs = D.real.signs.filter((q) => !o(q[0], q[2])); } D.trees = D.trees.filter((t) => !o(t[0], t[2])); };
    D.real = Object.assign({}, D.real);
    // selokan di kawasan ini tertutup trotoar & gang
    { const Wt = []; D.real.water.forEach(([w, a]) => { let q = []; const end = () => { if (q.length > 2) Wt.push([w, q]); q = []; }; for (let i = 0; i < a.length; i += 2) { if (a[i] > -304 && a[i] < -104 && a[i + 1] > 2290 && a[i + 1] < 2425) end(); else q.push(a[i], a[i + 1]); } end(); }); D.real.water = Wt; }
    wipe(-304, -104, 2300, 2345); wipe(-291, -194, 2326, 2442); wipe(-104, -79, 2305, 2335, 'pohon'); wipe(-79, 176, 2302, 2347, 'pohon');
    this._plant(D);
  },
  // titik pada garis jalan di x tertentu: [z, y]
  on1(L, x) { for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) { const t = (x - a[0]) / (b[0] - a[0]); return [a[2] + (b[2] - a[2]) * t, a[1] + (b[1] - a[1]) * t]; } } const e = Math.abs(x - L[0][0]) < Math.abs(x - L[L.length - 1][0]) ? L[0] : L[L.length - 1]; return [e[2], e[1]]; },
  // empat sudut simpang: garis kanstin dua jalan → titik temu K, dibulatkan radius R
  _corners(P) {
    const J = this.J, R = this.R, p = (r, i) => P[r.chain[i < 0 ? r.chain.length + i : i]];
    const mk = (a0, a1, b0, b1, I) => {
      const ln = (q, w) => { let dx = w[0] - q[0], dz = w[2] - q[2]; const l = Math.hypot(dx, dz); dx /= l; dz /= l; let nx = -dz, nz = dx; if ((I[0] - q[0]) * nx + (I[1] - q[2]) * nz < 0) { nx = -nx; nz = -nz; } if ((I[0] - q[0]) * dx + (I[1] - q[2]) * dz < 0) { dx = -dx; dz = -dz; } return { x: q[0] + nx * this.HW, z: q[2] + nz * this.HW, dx, dz }; };
      const A = ln(a0, a1), B = ln(b0, b1), det = A.dx * -B.dz + B.dx * A.dz, t = ((B.x - A.x) * -B.dz + B.dx * (B.z - A.z)) / det, K = [A.x + A.dx * t, A.z + A.dz * t];
      return { K, a: [A.dx, A.dz], b: [B.dx, B.dz], C: [K[0] + (A.dx + B.dx) * R, K[1] + (A.dz + B.dz) * R] };
    };
    this.cor = [mk(p(J.e15, 1), p(J.e15, 3), p(J.g46, -2), p(J.g46, -4), [-70, 2296]), mk(p(J.l5, 1), p(J.l5, 3), p(J.e50, -2), p(J.e50, -4), [-74, 2346]), mk(this.S[1], this.S[3], p(J.l6, -2), p(J.l6, -4), [-120, 2346]), mk(p(J.g7, 1), p(J.g7, 3), this.N[1], this.N[3], [-114, 2296])];
    this.cor.forEach((c) => { c.arc = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2, s = 1 - Math.sin(t), q = 1 - Math.cos(t); c.arc.push([c.K[0] + (c.a[0] * s + c.b[0] * q) * R, c.K[1] + (c.a[1] * s + c.b[1] * q) * R]); } });
  },
  // tinggi bidang simpang: timur 21,4 m, barat 22 m; di mulut Langsep & Galunggung tiap jalur datar, bedanya diserap di median
  plateY(x, z) { const c = (a) => U.clamp(a, 0, 1), m = c(Math.max(z - 2330, 2310.5 - z) / 4), t = c((x + 87.2) / -13.4) * (1 - m) + (z > 2320 ? c((x + 93) / -5.6) : c((x + 88.3) / -6.3)) * m, v = c((z - 2310) / 20), w = x < -100.6 ? this.yN(x) + (this.yS(x) - this.yN(x)) * v : 21.95 + 0.05 * v; return 21.38 + (w - 21.38) * t; },
  onPlate(x, z) { return this.on && x > -106 && x < -80 && z > 2306 && z < 2336; },
  inMed(x, z) { return this.meds.some((m) => x < m.x0 + 4.5 && x > m.x1 - 4.5 && z > this.on1(m.N, x)[0] + this.HW - 0.3 && z < this.on1(m.S, x)[0] - this.HW + 0.3); },
  // trotoar umum tidak dibuat di sini (diganti taman median / sudut bulat)
  cut(x, z) { return this.on && x < 180 && x > -320 && z > 2290 && z < 2350 && (this.cor.some((c) => Math.hypot(c.K[0] - x, c.K[1] - z) < this.R) || this.inMed(x, z)); },
  // ruas semu: permukaan simpang (aspal) & taman median (setinggi trotoar)
  segs(add) {
    if (!this.on) return;
    for (let z = 2314; z <= 2328; z += 3.5) add(-86.5, this.plateY(-86.5, z), z, -101.5, this.plateY(-101.5, z), z, 2, null, 0.09);
    this.meds.forEach((m) => { for (let x = m.x0 - 4; x > m.x1 + 4; x -= 8) { const q = (e) => { const a = this.on1(m.N, e), b = this.on1(m.S, e); return [e, (a[1] + b[1]) / 2 + m.h - 0.17, (a[0] + b[0]) / 2, (b[0] - a[0]) / 2 - this.HW]; }, a = q(x), b = q(Math.max(m.x1 + 4, x - 8)), s = add(a[0], a[1], a[2], b[0], b[1], b[2], -0.4, null, 0); s.walk = a[3] + 0.3; } });
  },
  POOL: [-119.5, 5.6, 2.7], CANDI: [-137.2, 2318],
  boxes() {
    if (!this.on) return [];
    const r = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, c: 1, s: 0 }), pz = this.midZ(this.POOL[0]);
    return [r(-279, -212, 2343, 2398), r(-276, -202, 2396, 2413), r(-292, -275, 2388, 2436), r(-210, -195, 2341, 2380), r(-141.6, -132.8, 2315, 2321), r(this.POOL[0] - this.POOL[1], this.POOL[0] + this.POOL[1], pz - 2.2, pz + 2.2), r(-166, -117, 2300.2, 2300.8), r(-176, -128, 2337, 2338)];
  },
  midZ(x) { const E = x > -95; return (this.on1(E ? this.N2 : this.N, x)[0] + this.on1(E ? this.S2 : this.S, x)[0]) / 2; },
  yAt(x, z) { const E = x > -95, a = this.on1(E ? this.N2 : this.N, x), b = this.on1(E ? this.S2 : this.S, x), t = U.clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * t; },
  // pohon peneduh & palem raja
  _plant(D) {
    const R = U.rng(21), T = D.trees, t = (x, z, s, palm) => T.push([x, this.yAt(x, z) + (this.inMed(x, z) ? 0.3 : 0.05), z, palm ? 1 : 0, s]);
    for (let x = -152, k = 0; x > -302; x -= 8.5, k++) { if (x < -203 && x > -215 || x < -260 && x > -271) continue; t(x, this.midZ(x) + (k % 2 ? 2.4 : -2.4), 1.15 + R() * 0.4); }
    [[-129, -3.6], [-146, 3.4]].forEach(([x, d]) => t(x, this.midZ(x) + d, 1.1));
    for (let x = -122, k = 0; x > -300; x -= 11, k++) t(x, this.on1(this.N, x)[0] - 7.6 - R() * 1.5, 0.9 + R() * 0.45);            // sisi utara
    for (let x = -196, k = 0; x > -296; x -= 12, k++) t(x, this.on1(this.S, x)[0] + 7.6, 0.6 + R() * 0.25, k % 3 === 1);          // depan City Point
    [[-111.5, 2302.2], [-107.5, 2298.6], [-113, 2334.8]].forEach(([x, z]) => t(x, z, 1, true));
    for (let x = -72, k = 0; x < 170; x += 13, k++) { // Jl. Raya Dieng
      if (x > 92 && x < 108) continue;
      const m = this.midZ(x); if (k % 4 === 2) t(x, m, 1, true); else t(x, m + (k % 2 ? 1.8 : -1.8), 0.95 + R() * 0.4);
      const n = this.on1(this.N2, x + 4)[0] - 6.6, s = this.on1(this.S2, x + 4)[0] + 6.6; t(x + 4, n, 0.7 + R() * 0.2, k % 2 === 0); t(x + 4, s, 0.75 + R() * 0.2, k % 2 === 1);
    }
  },

  build(W, scene, dark, shadows, night, tint) {
    if (this.on) [['dieng-barat', -330, -92, 2285, 2440, 0], ['dieng-timur', -92, 180, 2290, 2350, 1]].forEach(([k, a, b, c, d, t]) => W._kawasan(k, a, b, c, d, () => this._isi(W, scene, dark, shadows, night, tint, t)));
  },
  // timur: 0 = simpang, Terusan Dieng & City Point; 1 = taman median Jl. Raya Dieng
  *_isi(W, scene, dark, shadows, night, tint, timur) {
    const N = Nyata, Cy = N.Cyber, low = World.quality === 'low', g = Cy.G(), lin = (h) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(dark), R = U.rng(31);
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, roughness: 0.88 }, o)), nm = (n, m, k) => (low ? {} : { normalMap: N.rep(n + '_n', m), normalScale: new THREE.Vector2(k, k) });
    const cv = (w, h, f) => { const c = Tex.canvas(w, h), q = c.getContext('2d'); f(q, w, h); const t = Tex.make(c, true); t.anisotropy = low ? 1 : 4; return t; };
    // jendela apartemen: 2 lantai × 2 unit, balkon & AC
    const win = (lit) => cv(256, 256, (q) => {
      q.fillStyle = lit ? '#000' : '#dcd9d2'; q.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const x = i * 128, y = j * 128; if (lit) { q.fillStyle = (i + j) % 2 ? '#ffcf86' : '#1a140a'; q.fillRect(x + 14, y + 26, 58, 62); continue; }
        q.fillStyle = 'rgba(0,0,0,0.16)'; q.fillRect(x, y + 118, 128, 10); q.fillStyle = '#b7b3aa'; q.fillRect(x + 92, y, 36, 118);
        const gr = q.createLinearGradient(x, y + 26, x + 58, y + 88); gr.addColorStop(0, '#8298a8'); gr.addColorStop(0.5, '#33424e'); gr.addColorStop(1, '#5a6f7e'); q.fillStyle = gr; q.fillRect(x + 14, y + 26, 58, 62);
        q.fillStyle = '#efece5'; q.fillRect(x + 41, y + 26, 4, 62); q.fillStyle = '#8f8b82'; q.fillRect(x + 8, y + 90, 70, 22); q.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 9; k++) q.fillRect(x + 11 + k * 7.5, y + 92, 2, 18);
        q.fillStyle = '#e9e7e2'; q.fillRect(x + 99, y + 62, 22, 16); q.fillStyle = '#77756f'; q.beginPath(); q.arc(x + 108, y + 70, 6, 0, 7); q.fill();
      }
    });
    const wt = win(false), we = win(true); [wt, we].forEach((t) => t.repeat.set(1 / 7.4, 1 / 6.4));
    const pix = cv(256, 128, (q) => { const c = ['#c8b8d8', '#8e62b0', '#d9a92f', '#c65a86', '#d8d5dc', '#7d9fc4', '#d07b3a', '#b9b3c6']; for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { q.fillStyle = c[Math.floor(R() * c.length)]; q.fillRect(i * 16, j * 16, 16, 16); q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(i * 16, j * 16 + 15, 16, 1); } }); pix.repeat.set(1 / 20, 1 / 10);
    const seng = cv(512, 128, (q) => {
      for (let x = 0; x < 512; x += 8) { const gr = q.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#7e8488'); gr.addColorStop(0.5, '#b4babd'); gr.addColorStop(1, '#6f7579'); q.fillStyle = gr; q.fillRect(x, 0, 8, 128); }
      for (let x = 0; x < 512; x += 64) { q.fillStyle = `rgba(${R() < 0.5 ? '90,60,40' : '40,50,60'},${0.06 + R() * 0.2})`; q.fillRect(x, 0, 64, 128); }
      for (let k = 0; k < 26; k++) { q.fillStyle = 'rgba(120,74,44,0.2)'; q.fillRect(R() * 512, 90 + R() * 30, 4 + R() * 16, 38); }
      ['#8d3f70', '#2e6d8d', '#c9b23c', '#2b2b30'].forEach((c, i) => { q.strokeStyle = c; q.globalAlpha = 0.55; q.lineWidth = 5; q.beginPath(); for (let k = 0; k < 9; k++) { const x = 40 + i * 118 + R() * 70, y = 34 + R() * 60; q.quadraticCurveTo(x + 14, y - 22, x, y); } q.stroke(); q.globalAlpha = 1; });
    }); seng.repeat.set(1 / 9.6, 1 / 2.4);
    const mats = {
      walk: N.walk(dark), asp: N.asphalt(false, tint), grass: std({ map: N.rep('grass', 2.6), color: lin(0x9cc878), roughness: 1 }), soil: std({ map: N.rep('soil', 2.6), color: lin(0xffffff), roughness: 1 }),
      pave: std(Object.assign({ map: N.rep('paving', 2), color: lin(0xc9c4bb) }, nm('paving', 2, 0.6))), stone: std(Object.assign({ map: N.rep('stone', 2.4), color: lin(0xe9e6df) }, nm('stone', 2.4, 1))),
      andesit: std(Object.assign({ map: N.rep('stone', 1.1), color: lin(0xc4c4ca), roughness: 1 }, nm('stone', 1.1, 0.8))), white: std({ map: N.rep('plaster', 4), color: lin(0xe6ebf1).multiplyScalar(1.7) }), grey: std({ map: N.rep('plaster', 3), color: lin(0xb0b0ae) }),
      dark: std({ color: lin(0x26282c), roughness: 0.6 }), metal: std({ color: lin(0x7c8186), roughness: 0.45, metalness: 0.4 }), ungu: std({ color: lin(0xa070aa), roughness: 0.6 }), atap: std({ color: lin(0x9aa1a8), roughness: 0.5, metalness: 0.25 }), hijau: std({ color: lin(0x6f9583), roughness: 0.6 }), kuning: std({ color: lin(0xe2b21c), roughness: 0.6 }),
      glass: std({ color: lin(0x3c5063), roughness: 0.12, metalness: 0.4, envMap: World.envMap, envMapIntensity: 0.9, emissive: new THREE.Color(0xffdda0), emissiveIntensity: night ? 0.25 : 0 }), water: std({ color: lin(0x3f5f5c), roughness: 0.06, metalness: 0.35, envMap: World.envMap, envMapIntensity: 0.9 }),
      apt: std({ map: wt, emissiveMap: we, emissive: 0xffffff, emissiveIntensity: night ? 0.7 : 0, color: lin(0xffffff) }), pix: std({ map: pix, color: lin(0xffffff) }), seng: std({ map: seng, color: lin(0xe4e4e4), roughness: 0.6 }),
      lamp: new THREE.MeshStandardMaterial({ color: lin(0xf8f8f4), roughness: 0.4, emissive: 0xfff2d6, emissiveIntensity: night ? 1.4 : 0.05 }), garis: std({ color: lin(0xb9b7ae), roughness: 0.9 }),
    };
    // segi-empat dengan uv bebas
    const q4 = (m, A, B, C, D, ua, ub, uc, ud) => { const q = g.M[m] || (g.M[m] = { p: [], u: [] }); q.p.push(...A, ...B, ...C, ...A, ...C, ...D); q.u.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); };
    const flat = (m, A, B, C, D) => q4(m, A, B, C, D, [A[0], A[2]], [B[0], B[2]], [C[0], C[2]], [D[0], D[2]]);
    // papan/tulisan: L & Rr = kiri & kanan dari sudut pembaca
    const sign = (key, w, h, draw, L, Rr, y0, y1, cut, glow) => { const c = Tex.canvas(w, h); draw(c.getContext('2d'), w, h); const t = Tex.make(c); t.anisotropy = 4; mats[key] = std({ map: t, alphaTest: cut ? 0.4 : 0, color: lin(0xf0f0f0), emissive: 0xffffff, emissiveMap: t, emissiveIntensity: night ? glow || 0.8 : 0, roughness: 0.6 }); q4(key, [L[0], y0, L[1]], [Rr[0], y0, Rr[1]], [Rr[0], y1, Rr[1]], [L[0], y1, L[1]], [0, 0], [1, 0], [1, 1], [0, 1]); };

    yield;
    // ===== bidang aspal simpang + sudut trotoar membulat
    if (!timur) {
      const O = []; this.cor.forEach((c, i) => O.push(...(i % 2 ? c.arc.slice().reverse() : c.arc)));
      const cx = O.reduce((s, p) => s + p[0], 0) / O.length, cz = O.reduce((s, p) => s + p[1], 0) / O.length; O.sort((a, b) => Math.atan2(a[1] - cz, a[0] - cx) - Math.atan2(b[1] - cz, b[0] - cx));
      const cutX = (x) => { let a = 1e9, b = -1e9; O.forEach((p, i) => { const q = O[(i + 1) % O.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) { const z = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); a = Math.min(a, z); b = Math.max(b, z); } }); return [a, b]; };
      const x0 = Math.min(...O.map((p) => p[0])) + 0.02, x1 = Math.max(...O.map((p) => p[0])) - 0.02, n = 40; let pv = null;
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, [a, b] = cutX(x), row = []; for (let k = 0; k <= 4; k++) { const z = a + (b - a) * k / 4; row.push([x, this.plateY(x, z) + 0.1, z]); } if (pv) for (let k = 0; k < 4; k++) flat('asp', pv[k], pv[k + 1], row[k + 1], row[k]); pv = row; }
      this.cor.forEach((c) => { let v = 0; const y = (p) => this.plateY(p[0], p[1]) + 0.05; for (let i = 0; i < 10; i++) { const a = c.arc[i], b = c.arc[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), Y = (p) => y(p) + 0.16, I = (p) => { const k = 2.3 / this.R; return [p[0] + (c.C[0] - p[0]) * k, p[1] + (c.C[1] - p[1]) * k]; }, ia = I(a), ib = I(b);
        q4('walk', [a[0], y(a) - 0.3, a[1]], [b[0], y(b) - 0.3, b[1]], [b[0], Y(b), b[1]], [a[0], Y(a), a[1]], [0, v], [0, v + l / 2], [0.1, v + l / 2], [0.1, v]);
        q4('walk', [a[0], Y(a), a[1]], [b[0], Y(b), b[1]], [ib[0], Y(b), ib[1]], [ia[0], Y(a), ia[1]], [0.1, v], [0.1, v + l / 2], [1, v + l / 2], [1, v]);
        q4('walk', [ia[0], Y(a), ia[1]], [ib[0], Y(b), ib[1]], [c.C[0], Y(a), c.C[1]], [c.C[0], Y(a), c.C[1]], [1, v], [1, v + l / 2], [2, v], [2, v]); v += l / 2; } });
      // garis henti
      [[-76.6, 2331.3, 6.6, 0], [-112.6, 2309.4, 6.6, 0]].forEach(([x, z, w]) => { for (let k = 0; k < 3; k++) { const a = z - w / 2 + k * 2.25, y = (p) => this.yAt(x, p) + 0.115; flat('garis', [x - 0.16, y(a), a], [x + 0.16, y(a), a], [x + 0.16, y(a + 2), a + 2], [x - 0.16, y(a + 2), a + 2]); } });
    }
    yield;
    // ===== taman median
    const bush = [], row = (F, l, st, h, wd, tp, y) => { for (let d = 0; d < l; d += st) { const p = F(d); if (p) bush.push([p[0] + (R() - 0.5) * wd, y != null ? y : p[1], p[2] + (R() - 0.5) * wd, h * (0.82 + R() * 0.4), tp]); } };
    for (let mi = 0; mi < this.meds.length; mi++) {
      const m = this.meds[mi]; if ((mi > 2) !== !!timur) continue; yield;
      const L = m.x0 - m.x1, E = mi > 2, rN = 6, xs = [0, 0.12, 0.4, 1, 2, 3.5, 5, rN]; for (let d = rN + 3; d < L - rN; d += 3) xs.push(d); [rN, 5, 3.5, 2, 1, 0.4, 0.12, 0].forEach((d) => xs.push(L - d));
      const st = xs.map((d) => { const x = m.x0 - d, a = this.on1(m.N, x), b = this.on1(m.S, x), e = Math.min(d, L - d), k = e >= rN ? 1 : Math.sqrt(1 - Math.pow((rN - e) / rN, 2)), z0 = a[0] + this.HW, z1 = b[0] - this.HW, c = (z0 + z1) / 2, w = (z1 - z0) / 2 * k; return { x, d, c, w, z0, z1, yn: a[1] + 0.03, ys: b[1] + 0.03 }; });
      let v = 0;
      for (let i = 0; i + 1 < st.length; i++) {
        if (i % 12 === 11) yield;
        const a = st[i], b = st[i + 1], l = Math.hypot(b.x - a.x, b.w - a.w) / 2, H = m.h, wi = (s) => Math.max(0, s.w - 0.28), yc = (s) => (s.yn + s.ys) / 2 + H + 0.1;
        [[-1, 'yn'], [1, 'ys']].forEach(([sd, yk]) => {
          const A = a.c + sd * a.w, B = b.c + sd * b.w, Ai = a.c + sd * wi(a), Bi = b.c + sd * wi(b), ya = a[yk], yb = b[yk];
          q4('walk', [a.x, ya - 0.2, A], [b.x, yb - 0.2, B], [b.x, yb + H, B], [a.x, ya + H, A], [0, v], [0, v + l], [0.1, v + l], [0.1, v]);
          q4('walk', [a.x, ya + H, A], [b.x, yb + H, B], [b.x, yb + H, Bi], [a.x, ya + H, Ai], [0.1, v], [0.1, v + l], [0.14, v + l], [0.14, v]);
          flat('grass', [a.x, ya + H - 0.03, Ai], [b.x, yb + H - 0.03, Bi], [b.x, yc(b), b.c], [a.x, yc(a), a.c]);
        });
        if (a.d < rN + 1 || L - b.d < rN + 1) flat('asp', [a.x, a.yn + 0.03, a.z0 - 0.3], [b.x, b.yn + 0.03, b.z0 - 0.3], [b.x, b.ys + 0.03, b.z1 + 0.3], [a.x, a.ys + 0.03, a.z1 + 0.3]);
        v += l;
      }
      const pos = (off) => (d) => { const x = m.x0 - rN - d, a = this.on1(m.N, x), b = this.on1(m.S, x), t = off; const z = t < 0 ? a[0] + this.HW - t : b[0] - this.HW - t; return [x, this.yAt(x, z) + m.h, z]; }, U0 = L - rN * 2;
      if (E) { // Jl. Raya Dieng: pagar tanaman kuning-hijau, jalan setapak, semak merah
        const gap = (f, n) => (d) => (d % n < n - 3 ? f(d) : null);
        row(gap(pos(-1.6), 22), U0, 0.9, 0.62, 0.15, 1); row(gap(pos(1.6), 22), U0, 0.9, 0.62, 0.15, 1);
        for (let d = 3; d < U0 - 6; d += 26) { const f = pos(-4.2); row((k) => { const a = k * 1.3, p = f(d + 3 + Math.cos(a) * 2); return [p[0], p[1], p[2] + Math.sin(a) * 1.3]; }, 5, 0.45, 0.8, 0.2, d % 52 < 26 ? 2 : 1); }
        let pp = null; for (let d = -2; d <= U0 + 2; d += 2.5) { const x = m.x0 - rN - d, z = this.midZ(x) + Math.sin(d / 14) * 1.7, y = this.yAt(x, z) + m.h + 0.13; if (pp) flat('pave', [pp[0], pp[1], pp[2] - 0.8], [x, y, z - 0.8], [x, y, z + 0.8], [pp[0], pp[1], pp[2] + 0.8]); pp = [x, y, z]; }
        for (let d = 10; d < U0 - 8; d += 34) { const x = m.x0 - rN - d, z = this.midZ(x) + 3.2, y = this.yAt(x, z) + m.h; [[-1.1, -0.9], [1.1, -0.9], [1.1, 0.9], [-1.1, 0.9]].forEach(([i, j]) => g.box('white', x + i, y, z + j, 0.09, 2.2, 0.09)); [-0.9, 0.9].forEach((j) => g.box('white', x, y + 2.15, z + j, 2.4, 0.09, 0.09)); g.box('grey', x, y, z, 1.8, 0.42, 0.5); } // gazebo pipa putih + bangku
      } else { row(pos(-1.3), U0, 1.5, 0.75, 0.6, mi ? 0 : 1); if (mi) row(pos(1.3), U0, 1.5, 0.75, 0.6, 0); for (let d = 4; d < U0; d += 9) row(pos(4.5), 0.1, 1, 1.3, 0.3, 2 * (d % 2)); }
    }
    // celah putar balik di antara taman
    [[-202, -216], [-259, -272.5], [107.5, 92.5]].filter(([a]) => a > -95 === !!timur).forEach(([a, b]) => { const E = a > -95; for (let x = a; x > b; x -= 2) { const f = (e, L, o) => { const q = this.on1(L, e); return [e, q[1] + 0.045, q[0] + o]; }, S = E ? this.S2 : this.S, M = E ? this.N2 : this.N, y = Math.max(b, x - 2); flat('asp', f(x, M, 3.3), f(y, M, 3.3), f(y, S, -3.3), f(x, S, -3.3)); } });
    if (!timur) {
    yield;
    { // kolam taman
      const [px, a, b] = this.POOL, pz = this.midZ(px), y = this.yAt(px, pz) + 0.42, el = (k) => { const L = []; for (let i = 0; i <= 32; i++) { const t = i / 32 * 6.28319, c = Math.cos(t), s = Math.sin(t); L.push([px + Math.sign(c) * Math.pow(Math.abs(c), 0.6) * (a - k), pz + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * (b - k)]); } return L; };
      g.wall('grey', el(0), y - 0.4, y + 0.38); g.strip('pave', el(0), el(0.32), y + 0.38); g.wall('grey', el(0.32), y - 0.1, y + 0.38); g.cap('water', el(0.32).slice(0, -1), y + 0.12);
      row((d) => { const t = d; return [px + Math.cos(t) * (a + 1), y, pz + Math.sin(t) * (b + 0.9)]; }, 6.28, 0.22, 0.6, 0.2, 1);
    }
    yield;
    { // candi kecil dari batu andesit di taman
      const [cx, cz] = this.CANDI, y = this.yAt(cx, cz) + 0.35, r = 0.05; g.box('pave', cx, y, cz, 8.8, 0.32, 6); g.box('pave', cx, y + 0.32, cz, 7, 0.3, 4.9); g.box('andesit', cx, y + 0.62, cz, 4, 0.5, 3.6, r); g.box('andesit', cx, y + 1.12, cz, 3.3, 0.35, 3, r); g.box('andesit', cx, y + 1.47, cz, 2.5, 2.3, 2.3, r);
      [[1.2, 0], [-1.2, 0]].forEach(([dx]) => g.box('andesit', cx + dx, y + 1.47, cz, 0.34, 2.3, 2.5, r)); g.box('dark', cx, y + 1.5, cz, 1.05, 1.75, 2.36, r); g.box('dark', cx, y + 1.5, cz, 2.56, 1.4, 0.8, r); g.box('andesit', cx, y + 3.25, cz, 1.5, 0.3, 2.6, r);
      g.box('andesit', cx, y + 3.77, cz, 3.0, 0.24, 2.8, r); g.box('andesit', cx, y + 4.01, cz, 3.4, 0.2, 3.2, r);
      let yy = y + 4.21, k = 3.0; for (let i = 0; i < 7; i++) { const h = 0.44 - i * 0.02; g.box('andesit', cx, yy, cz, k, h, k * 0.93, r); if (i < 5) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => g.box('andesit', cx + p * k * 0.47, yy + h, cz + q * k * 0.44, 0.2, 0.3, 0.2, r)); yy += h; k *= 0.79; } g.geo('andesit', new THREE.SphereGeometry(0.24, 8, 6), cx, yy + 0.12, cz);
      [[-5.4, -3.6], [5.4, -3.6], [-5.4, 3.6], [5.4, 3.6]].forEach(([p, q]) => { g.box('grey', cx + p, y - 0.1, cz + q, 0.36, 2.5, 0.36); g.box('andesit', cx + p, y + 2.4, cz + q, 0.56, 0.18, 0.56); g.box('andesit', cx + p, y + 2.58, cz + q, 0.42, 0.5, 0.42); });
    }
    yield;
    // ===== sisi utara: pagar seng, papan reklame sudut, tiang lampu lalu lintas
    yield;
    { const L = []; for (let x = -117; x >= -166; x -= 7) L.push([x, 2300.5 + (x % 2) * 0.05]); let u = 0; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], ya = this.yN(a[0]) - 0.3, yb = this.yN(b[0]) - 0.3; g.quad('seng', [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + 2.7, b[1]], [a[0], ya + 2.7, a[1]], 7, 2.7, u, 0); g.box('metal', a[0], ya, a[1] - 0.08, 0.07, 2.9, 0.07); u += 7; }
      for (let x = -170; x >= -298; x -= 8) { const y = this.yN(x), z = this.on1(this.N, x)[0] - 9.4; g.box('white', x - 4, y - 0.4, z, 8, 1.5, 0.18); g.box('grey', x - 4, y + 1.1, z, 8.1, 0.12, 0.3); g.box('white', x, y - 0.4, z, 0.4, 2.2, 0.4); } }
    yield;
    { const bx = -111, bz = 2294.6, y = this.yN(bx), c = Math.cos(0.75), s = Math.sin(0.75), w = 5.4, L = [bx - c * w, bz + s * w], Q = [bx + c * w, bz - s * w], o = 0.14, nx = s, nz = c; // menghadap simpang (tenggara)
      sign('ad2', 1024, 480, (q, W1, H1) => { const gr = q.createLinearGradient(0, 0, 0, H1); gr.addColorStop(0, '#f3e3bd'); gr.addColorStop(1, '#dcb568'); q.fillStyle = gr; q.fillRect(0, 0, W1, H1); q.fillStyle = '#3d6b3a'; q.beginPath(); q.moveTo(0, 480); q.lineTo(230, 250); q.lineTo(380, 370); q.lineTo(560, 210); q.lineTo(1024, 480); q.fill(); q.fillStyle = '#9c1f1a'; q.font = '900 118px "Arial Black", Arial'; q.textAlign = 'center'; q.fillText('KOTA MALANG', 512, 150, 940); q.fillStyle = '#3a2412'; q.font = 'bold 50px Arial'; q.fillText('Kota Bunga  •  Kota Pendidikan', 512, 222, 900); }, [L[0] + nx * o, L[1] + nz * o], [Q[0] + nx * o, Q[1] + nz * o], y + 7.2, y + 12.3);
      g.box('dark', bx, y + 7, bz, w * 2 + 0.3, 5.5, 0.2, 0.75); [-3, 3].forEach((d) => { W.batang(bx + c * d, bz - s * d, 0.28, 'tiang'); g.geo('dark', new THREE.CylinderGeometry(0.24, 0.28, 8, 8), bx + c * d, y + 3.6, bz - s * d); }); }
    [[this.cor[0], 0], [this.cor[1], 1], [this.cor[3], 2]].forEach(([c, i]) => { const x = c.K[0] + (c.C[0] - c.K[0]) * 0.52, z = c.K[1] + (c.C[1] - c.K[1]) * 0.52, y = this.plateY(x, z) + 0.2; W.batang(x, z, 0.15, 'tiang'); g.geo('kuning', new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8), x, y + 2.2, z); g.box('dark', x, y + 3.3, z, 0.36, 1.1, 0.36, i); g.box('kuning', x, y, z, 0.3, 0.6, 0.3); ['#e0261c', '#4a3a10', '#143a1c'].forEach((h, k) => { const key = 'tm' + k; mats[key] = mats[key] || new THREE.MeshBasicMaterial({ color: new THREE.Color(h).convertSRGBToLinear() }); g.geo(key, new THREE.SphereGeometry(0.2, 8, 6), x, y + 4.18 - k * 0.33, z); }); });

    yield;
    // ===== teras hijau di depan sayap Dieng Cyber Mall
    yield;
    { const a = -128, b = -176, F = Cy.F; let u = 0; for (let x = a; x > b; x -= 6) { const x2 = Math.max(b, x - 6), y = this.yS(x) - 0.4, y2 = this.yS(x2) - 0.4, z = 2337.5; g.quad('stone', [x, y, z], [x2, y2, z], [x2, 24.1, z], [x, 24.1, z], x - x2, 1.4, u, 0); flat('soil', [x, 24.05, z], [x2, 24.05, z], [x2, 24.2, 2341.3], [x, 24.2, 2341.3]); u += 6; } g.wall('stone', [[-146, 2341], [-172, 2343.6], [-176, 2352]], 22, F); g.wall('stone', [[a, 2337.5], [a, 2341.3]], 22.4, 24.1); g.wall('stone', [[b, 2337.5], [b, 2343.6]], 22.4, 24.1); g.cap('pave', [[-146, 2341], [-172, 2343.6], [-176, 2352], [-172, 2347], [-149, 2348.5]], F - 0.04);
      row((d) => [a - 1 - d, 24, 2339.3], 46, 0.85, 1.15, 0.5, 0); row((d) => [a - 1 - d, 24, 2338.1], 46, 0.8, 0.7, 0.2, 1); }

    yield;
    // ===== MALANG CITY POINT
    yield;
    {
      const y = 21.75, X0 = -212, X1 = -279, Z = 2343, zz = (x) => this.on1(this.S, x)[0];
      let p = null; for (let x = -194; x >= -300; x -= 6) { const yy = this.yS(x) + 0.02, z = zz(x) + 9.6; if (p) { flat('asp', [p[0], p[1], p[2]], [x, yy, z], [x, yy, Z + 1], [p[0], p[1], Z + 1]); g.quad('grey', [p[0], p[1] - 0.2, p[2]], [x, yy - 0.2, z], [x, yy + 0.16, z], [p[0], p[1] + 0.16, p[2]], 6, 0.4); } p = [x, yy, z]; }
      g.box('glass', -245.5, y - 1.2, 2371, 63, 6.2, 53); // lantai dasar menjorok ke dalam
      g.box('white', -245.5, y + 4.4, 2370.5, 67, 2.5, 55); g.box('ungu', -245.5, y + 6.9, 2370.5, 67.3, 0.8, 55.3); g.box('grey', -245.5, y + 7.7, 2371.5, 65, 4.2, 53); g.box('glass', -240, y + 8.2, 2344.8, 44, 2.7, 0.5); g.box('white', -245.5, y + 11.9, 2371.5, 66, 0.9, 54);
      for (let x = X0 - 1; x >= X1; x -= 7.2) g.box('white', x, y - 1.2, Z + 0.5, 0.7, 5.8, 0.7);
      [-221, -240, -259].forEach((x) => { const zb = Z - 6.4, zt = Z - 2.6, w = 0.6, a = y - 1, b = y + 10.3, q = (z, h, i, j) => [x + i * w, h, z + j * w]; [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([i, j, k, l]) => flat('ungu', q(zb, a, i, j), q(zb, a, k, l), q(zt, b, k, l), q(zt, b, i, j))); }); // kolom miring ungu
      for (let x = -214; x >= -266; x -= 4) g.box('metal', x, y + 7.6, Z - 3.6, 0.16, 0.3, 7.6); for (let k = 0; k < 4; k++) g.box('metal', -240, y + 7.85, Z - 7 + k * 2.2, 54, 0.14, 0.14); flat('glass', [-213, y + 8, Z - 7.4], [-267, y + 8, Z - 7.4], [-267, y + 8, Z], [-213, y + 8, Z]);
      // atap lengkung kelabu di muka
      { const n = 9; let q = null; for (let i = 0; i <= n; i++) { const t = i / n, z = Z - 4.2 + t * 15, h = y + 10.6 + Math.sin(t * 2.0) * 4.3; if (q) { q4('atap', [-213.5, q[1], q[0]], [-270, q[1], q[0]], [-270, h, z], [-213.5, h, z], [0, t], [1, t], [1, t], [0, t]); [-213.5, -270].forEach((x) => q4('grey', [x, q[1], q[0]], [x, h, z], [x, y + 10.4, z], [x, y + 10.4, q[0]], [0, 0], [1, 0], [1, 1], [0, 1])); } q = [z, h]; } g.box('grey', -241.7, y + 10.2, Z - 4.1, 56.6, 0.5, 0.4); }
      sign('mcp', 1024, 96, (q) => { q.font = '900 80px "Arial Black", Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#d2432f'; q.fillText('MALANG CITY POINT', 512, 52, 1000); }, [-222, Z - 1.6], [-262, Z - 1.6], y + 13.6, y + 17.2, true, 1.2); for (let x = -223; x >= -261; x -= 5) g.box('metal', x, y + 11.6, Z - 1.4, 0.1, 5, 0.1);
      g.box('pix', -274.6, y + 4.6, 2350, 9.6, 10.4, 15); g.box('pix', -279.3, y + 4.6, 2370, 0.5, 8, 50);
      [-270, -224].forEach((x) => { let q = null; for (let i = 0; i <= 6; i++) { const t = i / 6, xx = x - 8 + 16 * t, h = y + 12.7 + Math.sin(t * Math.PI) * 2.6; if (q) q4('hijau', [q[0], q[1], 2354], [xx, h, 2354], [xx, h, 2394], [q[0], q[1], 2394], [0, 0], [1, 0], [1, 1], [0, 1]); q = [xx, h]; } }); g.box('white', -247, y + 12.6, 2374, 26, 1.8, 38);
      // menara apartemen (bentuk L)
      const T = (x, z, w, d, n) => { const L = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2], [x - w / 2, z - d / 2]], h = n * 3.2; g.wall('apt', L, y - 1, y + h); g.cap('grey', L.slice(0, 4), y + h); g.wall('white', L, y + h, y + h + 1.1); for (let i = 0; i < 4; i++) g.box('grey', L[i][0], y - 1, L[i][1], 1.3, h + 2.6, 1.3); return y + h; };
      const t1 = T(-239, 2404.5, 74, 17, 18), t2 = T(-283.5, 2412, 17, 48, 18); g.box('grey', -262, t1, 2404.5, 9, 5, 9); g.box('grey', -222, t1, 2404.5, 7, 4, 8); g.box('grey', -283.5, t2, 2424, 8, 4.5, 9); for (let k = 0; k < 3; k++) g.box('metal', -262 + k, t1 + 5, 2404, 0.1, 8 - k * 2, 0.1);
      // rangka baja terbuka di antara dua mal
      for (let i = 0; i < 5; i++) { const h = y + 0.6 + i * 3.6; if (i) { g.box('dark', -202.5, h - 0.35, 2360.5, 15.6, 0.35, 39); for (let k = 0; k < 2; k++) g.box('metal', -202.5, h + 0.45 + k * 0.45, 2341.2, 15.4, 0.06, 0.06); } } for (let x = -209.6; x <= -195; x += 4.75) for (let z = 2341.6; z < 2381; z += 9.4) g.box('dark', x, y - 1, z, 0.34, 15.4, 0.34); g.box('grey', -202.5, y - 1, 2366, 13, 15, 26);
    }
    yield;
    // ===== kabel melintang di simpang
    yield;
    { const L = [], sp = (a, b, sag) => { let q = null; for (let i = 0; i <= 10; i++) { const t = i / 10, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (q) L.push(...q, ...c); q = c; } }; [[30.6, 1.2], [30.9, 1.0], [29.4, 1.6], [29.2, 1.9], [29.0, 1.4]].forEach(([h, s], i) => { sp([-112.4 + i * 0.12, h + 1.1, 2338.4], [-105.5 + i * 0.12, h + 0.6, 2299], s); sp([-105.5, h + 0.6, 2299 + i * 0.12], [-79, h - 0.2, 2304 + i * 0.12], s * 0.8); }); g.geo('grey', new THREE.CylinderGeometry(0.12, 0.18, 9.6, 8), -105.5, 27.2, 2299); g.geo('grey', new THREE.CylinderGeometry(0.12, 0.18, 9.6, 8), -79, 26, 2304);
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); W._addTile(new THREE.LineSegments(q, new THREE.LineBasicMaterial({ color: 0x15161a })), { max: 260 }); }

    }
    N.milik(mats); if (timur) Object.keys(g.M).forEach((k) => { if (!g.M[k].p.length) delete g.M[k]; });
    // ---- jadikan mesh per petak 200 m supaya ikut dimuat bertahap
    for (const k of Object.keys(g.M)) { yield;
      const M = g.M[k], n = M.p.length / 9, cells = new Map();
      for (let i = 0; i < n; i++) { const c = Math.floor((M.p[i * 9] + M.p[i * 9 + 3] + M.p[i * 9 + 6]) / 3 / W.TILE); let L = cells.get(c); if (!L) cells.set(c, (L = { p: [], u: [] })); for (let e = 0; e < 9; e++) L.p.push(M.p[i * 9 + e]); for (let e = 0; e < 6; e++) L.u.push(M.u[i * 6 + e]); }
      cells.forEach((L) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); q.computeVertexNormals(); const f = k === 'walk' || k === 'asp' || k === 'grass' || k === 'garis' || k === 'water', m = new THREE.Mesh(q, mats[k]); m.castShadow = shadows && !f; m.receiveShadow = shadows; W._addTile(m, { cast: shadows && !f }); });
    }
    const bg = Cy.bushGeo(low ? 7 : 12), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), mt = N.leafMat(dark), COL = [[0.9, 1.0, 0.75], [1.75, 1.6, 0.6], [1.9, 0.62, 0.6]];
    W._tiled(scene, bg, mt, bush.length, (k, m, c) => { const b = bush[k], h = 0.85 + R() * 0.35, t = COL[b[4] || 0]; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, s.set(b[3], b[3], b[3])); c.setRGB(t[0] * h, t[1] * h, t[2] * h); }, { color: true, cast: shadows, depth: mt.userData.depth, max: 220 });
  },
};
