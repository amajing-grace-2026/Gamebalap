/* =========================================================================
   PETA LANTAI: tinggi permukaan yang BENAR-BENAR digambar di sekitar pemain.
   Rumput, trotoar, median, halaman, dan tambalan aspal dibuat oleh banyak kawasan dengan rumus masing-masing,
   jadi mobil tidak menebak lagi: segitiga mendatar dari mesh kota dicatat per sel 8 m, lalu sel di dekat pemain
   diubah menjadi kisi tinggi 0,5 m. Semua dicicil (±1 ms per frame). Hanya dipakai oleh probe() mobil, tidak oleh
   surface(), supaya letak benda saat kota dibuat tidak bergantung pada urutan muat.
   ========================================================================= */
Object.assign(MalangWorld, {
  LS: 8, LN: 19, // sel 8 m, titik -1..17 @0,5 m (1 titik pinggir untuk penyaring)
  _lantaiMulai() { this._lt = { sel: new Map(), lm: [], sudah: new Set(), antre: [], it: null, t: 0, S: new Float32Array(361), T: new Float32Array(361) }; },
  _selKey(i, j) { return i * 100003 + j; },
  // tinggi gambar di (x, z); null bila sel belum siap
  _lantai(x, z) {
    const L = this._lt; if (!L) return null;
    const i = Math.floor(x / 8), j = Math.floor(z / 8), c = L.sel.get(i * 100003 + j); if (!c || !c.Y) return null;
    const u = (x - i * 8) * 2 + 1, v = (z - j * 8) * 2 + 1, a = Math.min(17, Math.floor(u)), b = Math.min(17, Math.floor(v)), fu = u - a, fv = v - b, Y = c.Y, k = b * 19 + a;
    return (Y[k] * (1 - fu) + Y[k + 1] * fu) * (1 - fv) + (Y[k + 19] * (1 - fu) + Y[k + 20] * fu) * fv;
  },
  // catat segitiga mendatar sebuah mesh ke sel-selnya
  *_catat(t) {
    const im = t.im, g = im.geometry, at = g.attributes.position; t.lt = []; if (!at) return;
    let P = at.array, I = g.index ? g.index.array : null, st = at.isInterleavedBufferAttribute ? at.data.stride : 3, n = I ? I.length : at.count;
    if (im.isInstancedMesh) { // tambalan bundar persimpangan: bentangkan dulu
      const m = im.instanceMatrix.array, E = new Float32Array(im.count * n * 3); let o = 0;
      for (let q = 0; q < im.count; q++) for (let k = 0; k < n; k++) { const a = (I ? I[k] : k) * st, x = P[a], y = P[a + 1], z = P[a + 2], e = q * 16; E[o++] = m[e] * x + m[e + 4] * y + m[e + 8] * z + m[e + 12]; E[o++] = m[e + 1] * x + m[e + 5] * y + m[e + 9] * z + m[e + 13]; E[o++] = m[e + 2] * x + m[e + 6] * y + m[e + 10] * z + m[e + 14]; }
      P = E; I = null; st = 3; n = E.length / 3;
    }
    if (t.mw) { const m = t.mw, E = new Float32Array(at.count * 3); for (let k = 0; k < at.count; k++) { if (k % 6000 === 5999) yield; const x = at.getX(k), y = at.getY(k), z = at.getZ(k); E[k * 3] = m[0] * x + m[4] * y + m[8] * z + m[12]; E[k * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; E[k * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } P = E; st = 3; if (!t.lt) return; } // landmark: letaknya di matriks
    t.ltP = P; t.ltI = I; t.ltS = st; const sel = this._lt.sel;
    for (let k = 0, h = 0; k + 2 < n; k += 3) {
      if (++h > 1500) { h = 0; yield; if (t.mati || !t.lt) return; }
      const a = (I ? I[k] : k) * st, b = (I ? I[k + 1] : k + 1) * st, c = (I ? I[k + 2] : k + 2) * st, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, wx = P[c] - ax, wy = P[c + 1] - ay, wz = P[c + 2] - az;
      const nY = uz * wx - ux * wz; if (nY > -0.02 && nY < 0.02) continue; const nX = uy * wz - uz * wy, nZ = ux * wy - uy * wx; if (nY * nY < 1.8 * (nX * nX + nZ * nZ)) continue; // terlalu curam / terlalu kecil
      const lx = Math.min(0, ux, wx) + ax, hx = Math.max(0, ux, wx) + ax, lz = Math.min(0, uz, wz) + az, hz = Math.max(0, uz, wz) + az;
      if (hx - lx < 12 && hz - lz < 12 && Math.min(0, uy, wy) + ay > this.terrainH((lx + hx) / 2, (lz + hz) / 2) + 2.5) continue; // atap, kanopi
      const i0 = Math.floor((lx - 0.5) / 8), i1 = Math.floor((hx + 0.5) / 8), j0 = Math.floor((lz - 0.5) / 8), j1 = Math.floor((hz + 0.5) / 8);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const K = i * 100003 + j; let s = sel.get(K); if (!s) sel.set(K, (s = { i, j, L: new Map(), Y: null, basi: true }));
        let q = s.L.get(t); if (!q) { s.L.set(t, (q = [])); t.lt.push(K); } q.push(a, b, c); s.basi = true;
      }
    }
  },
  _lupakan(t) { const sel = this._lt.sel; (t.lt || []).forEach((K) => { const s = sel.get(K); if (!s) return; s.L.delete(t); if (!s.L.size) sel.delete(K); }); t.lt = null; t.ltP = t.ltI = null; },
  // kisi tinggi satu sel: permukaan tertinggi yang masih wajar diinjak ban
  _kisi(s) {
    const L = this._lt, S = L.S, Y = L.T, x0 = s.i * 8 - 0.5, z0 = s.j * 8 - 0.5; s.basi = false;
    for (let j = 0, e = 0; j < 19; j++) for (let i = 0; i < 19; i++, e++) Y[e] = S[e] = this.surface(x0 + i * 0.5, z0 + j * 0.5).y;
    s.L.forEach((Q, t) => {
      const P = t.ltP; if (!P) return;
      for (let k = 0; k < Q.length; k += 3) {
        const a = Q[k], b = Q[k + 1], c = Q[k + 2], ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2], ay = P[a + 1], by = P[b + 1], cy = P[c + 1];
        const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) * 2)), i1 = Math.min(18, Math.floor((Math.max(ax, bx, cx) - x0) * 2)); if (i0 > i1) continue;
        const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) * 2)), j1 = Math.min(18, Math.floor((Math.max(az, bz, cz) - z0) * 2)); if (j0 > j1) continue;
        const D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), l1 = (bz - cz) / D, l2 = (cx - bx) / D, m1 = (cz - az) / D, m2 = (ax - cx) / D;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * 0.5 - cx, z = z0 + j * 0.5 - cz, l = l1 * x + l2 * z, m = m1 * x + m2 * z; if (l < -1e-3 || m < -1e-3 || l + m > 1.001) continue; const y = l * ay + m * by + (1 - l - m) * cy, e = j * 19 + i; if (y > Y[e] && y < S[e] + 0.95) Y[e] = y; }
      }
    });
    // benda tipis (bibir tembok, bangku) bukan lantai: puncak sempit diratakan
    const O = s.Y || new Float32Array(361); O.set(Y);
    for (let j = 1; j < 18; j++) for (let i = 1; i < 18; i++) { const e = j * 19 + i, h = Math.max(Y[e - 1], Y[e + 1]), v = Math.max(Y[e - 19], Y[e + 19]), q = Math.min(h, v); if (Y[e] > q + 0.2) O[e] = Math.max(q, S[e]); }
    s.Y = O;
  },
  // landmark (.glb & bangunan khusus) berada di luar daftar petak
  _landmarkLantai() {
    const L = this._lt;
    for (const m of this.marks) { if (L.sudah.has(m.g) || !m.g.visible) continue; L.sudah.add(m.g); m.g.updateMatrixWorld(true); m.g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); L.lm.push({ im: o, mw: o.matrixWorld.elements, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, hx: (b.max.x - b.min.x) / 2, hz: (b.max.z - b.min.z) / 2 }); }); break; }
  },
  _lantaiTick(dt) {
    const L = this._lt, p = Game.player; if (!L || !p || !this.tiled) return;
    L.t -= dt; const lompat = L.x == null || Math.hypot(p.x - L.x, p.z - L.z) > 40;
    if (L.t <= 0 || lompat) {
      L.t = 0.25; L.x = p.x; L.z = p.z; L.antre.length = 0;
      const vx = U.clamp(p.vx || 0, -45, 45), vz = U.clamp(p.vz || 0, -45, 45);
      this._landmarkLantai();
      for (const t of this.tiled.concat(L.lm)) {
        if (t.im.isInstancedMesh && !t.lantai) continue; const m = t.im.material; if ((m.transparent || m.depthWrite === false) && !t.lantai) continue;
        const d = Math.hypot(Math.max(0, Math.abs(t.cx - p.x) - t.hx), Math.max(0, Math.abs(t.cz - p.z) - t.hz));
        if (t.lt) { if (d > 170) this._lupakan(t); } else if (d < 60) { t.lp = Math.min(d, Math.hypot(Math.max(0, Math.abs(t.cx - p.x - vx) - t.hx), Math.max(0, Math.abs(t.cz - p.z - vz) - t.hz)) + 5); L.antre.push(t); }
      }
      L.antre.sort((a, b) => a.lp - b.lp);
    }
    const t0 = performance.now(), batas = lompat ? 25 : 1.2;
    while (performance.now() - t0 < batas) { if (!L.it) { const t = L.antre.shift(); if (!t) break; if (t.lt || t.mati) continue; L.it = this._catat(t); } if (L.it.next().done) L.it = null; }
    // sel di bawah & di depan mobil
    const v = Math.hypot(p.vx || 0, p.vz || 0), fx = v > 1 ? p.vx / v : 0, fz = v > 1 ? p.vz / v : 0; let n = lompat ? 9 : 2;
    for (let q = 0; q < 9 && n; q++) { const o = q < 5 ? q * 5 : 0, x = p.x + fx * o + (q > 4 ? (q & 1 ? 4 : -4) : 0), z = p.z + fz * o + (q > 4 ? (q & 2 ? 4 : -4) : 0), s = L.sel.get(Math.floor(x / 8) * 100003 + Math.floor(z / 8)); if (s && s.basi && (!s.Y || !L.it || q === 0)) { this._kisi(s); n--; } }
  },
});
