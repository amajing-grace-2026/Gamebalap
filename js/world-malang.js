/* =========================================================================
   PETA KOTA MALANG — dari data OpenStreetMap (© OpenStreetMap contributors, ODbL)
   + ketinggian SRTM (Mapzen/AWS Terrain Tiles). Data dibuat oleh preview/malang-tools
   (build_map.py) → js/malang-paket.js (window.MALANG, dikemas alat-malang/kemas.js).
   Sumbu: x = timur, z = selatan (utara = -z), y = meter di atas Jl. Langsep (447 m dpl).
   Mengisi fungsi World (tinggi tanah, tabrakan, garasi), Traffic, daftar tempat & event balap.
   ========================================================================= */
// tempat penting di peta & GPS (diisi MalangWorld.pasang)
const Landmarks = { pois: [] };

const MalangWorld = {
  active: false,
  CELL: 32,

  // Penyiapan data kota, dicicil: tiap `yield` = titik jeda, supaya layar awal tetap mulus (lihat Game.siapkanKota)
  *pasang() {
    const D = window.MALANG;
    if (!D) throw new Error('Data kota gagal dimuat');
    this.D = D;
    this.active = true;
    this._useReal(); yield;
    Nyata.Cyber.prep(this); // kawasan rinci depan Cyber Mall
    Nyata.Dieng.prep(this); yield; // Jl. Terusan Dieng, simpang, Jl. Raya Dieng
    Nyata.Langsep.prep(this); yield; // Jl. Raya Langsep
    Nyata.Ijen.prep(this); yield; // bulevar Jl. Besar Ijen
    Nyata.Balapan.prep(this); yield; // Simpang Balapan
    Nyata.Kawi.prep(this); yield; Nyata.KawiT.prep(this); yield; Nyata.Hakim.prep(this); yield; Nyata.Merdeka.prep(this); yield; Nyata.Kayutangan.prep(this); yield; yield* Nyata.Suhat.prep(this); yield; Nyata.Tidar.prep(this); yield; Nyata.TokoIT.prep(this); yield; // Jl. Kawi, Jl. Arif Rahman Hakim, Jl. Merdeka, Jl. Basuki Rahmat
    this._prepTerrain(); yield;
    this._prepRoads(); yield;
    this._customIjen(); yield;
    if (Nyata.Cyber.on) {
      this.clears = (this.clears || []).concat(Nyata.Cyber.clears);
      let B = this.extraBoxes || [];
      for (const k of ['Cyber', 'Dieng', 'Langsep', 'Ijen', 'Balapan', 'Kawi', 'KawiT', 'Hakim', 'Merdeka', 'Kayutangan', 'Suhat', 'Tidar', 'TokoIT']) { B = B.concat(Nyata[k].boxes()); yield; }
      this.extraBoxes = B;
    }
    this._prepAlun(); yield;
    this._prepColliders(); yield;
    this._prepGarage(); yield;
    const self = this;

    // ---- World
    const baseUpdate = World.update.bind(World);
    Object.assign(World, {
      W: 16,
      heightAt: (x, z) => self.surface(x, z).y,
      probe: (x, z, h, len, wid) => self.probe(x, z, h, len, wid),
      collide: (o) => self.collide(o),
      roadSnap: (x, z, h) => self.roadSnap(x, z, h),
      districtName: (x, z) => self.districtName(x, z),
      garage: () => self.garageSpot,
      followSun(x, z) {
        const s = this.sun, y = self.surface(x, z).y;
        s.position.set(x + this.sunDir.x * 250, y + this.sunDir.y * 250, z + this.sunDir.z * 250);
        s.target.position.set(x, y, z);
      },
      update(dt, t, cam) {
        baseUpdate(dt, t, cam); // pegunungan ikut kamera lewat World.mountFollow
        self._tileTick(dt, cam); Nyata.Suhat.alir(dt); Nyata.Tidar.tik(dt);
      },
    });

    Landmarks.pois = D.landmarks.map((l, i) => ({
      id: 'mlg' + i, x: l.x, z: l.z, label: l.name.replace(' (masuk gang)', ''),
      color: l.approx ? '#ffb35c' : '#4fcf92', icon: '★', above: i % 2 === 0,
    }));
    Landmarks.pois.push({ id: 'mlg-alun', x: this.ALUN.x, z: this.ALUN.z, label: 'Alun-Alun Merdeka', color: '#4fcf92', icon: '★', above: false });

    // ---- lalu lintas di sepanjang jalan
    Object.assign(Traffic, MalangTraffic);

    // ---- event balap dari rute usulan
    DATA.EVENTS = this._events();
  },

  _rumah(A, i) { return [A[i] / 10, A[i + 1] / 10, A[i + 2] / 10, A[i + 3] / 10, A[i + 4] / 10, A[i + 5] / 10, A[i + 6] / 100, (i / 8 * 7 + A[i + 3]) % 6, A[i + 7]]; },
  // Denah kota ASLI (js/malang-paket.js): menggantikan rumah & pohon acak bawaan
  _useReal() {
    const D = this.D, Q = window.MALANG_REAL;
    if (!Q || D.real) return;
    const A = Q.rects, B = [];
    for (let i = 0; i < A.length; i += 8) B.push(this._rumah(A, i));
    D.buildings = B;
    D.trees = Q.oldTrees.slice();
    D.real = Q;
    for (let i = 0; i < Q.trees.length; i += 2) { const x = Q.trees[i] / 10, z = Q.trees[i + 1] / 10; D.trees.push([x, 0, z, 0]); }
    this._treeY = Q.oldTrees.length; // tinggi tanah pohon baru diisi setelah medan siap
  },
  // ------------------------------------------------------------------ medan
  _prepTerrain() {
    const T = this.D.terrain;
    this.T = T;
    this.bounds = { x0: T.x0, z0: T.z0, x1: T.x0 + (T.nx - 1) * T.step, z1: T.z0 + (T.nz - 1) * T.step };
    if (this._treeY != null) for (let i = this._treeY; i < this.D.trees.length; i++) { const t = this.D.trees[i]; if (!t.taman) t[1] = this.terrainH(t[0], t[2]) - 0.1; }
  },
  // interpolasi sama persis dengan segitiga mesh medan (diagonal b–c)
  terrainH(x, z) {
    if (Nyata.Suhat.on) { const h = Nyata.Suhat.tanah(x, z); if (h != null) return h; } // lembah sungai di Jembatan Suhat
    let T = this.T; const luar = this.T2; if (luar && (x < T.x0 || z < T.z0 || x > T.x0 + (T.nx - 1) * T.step || z > T.z0 + (T.nz - 1) * T.step)) T = luar; // di luar peta awal (js/malang-luar.js)
    const H = T.h;
    const fi = (x - T.x0) / T.step, fj = (z - T.z0) / T.step;
    const i = Math.max(0, Math.min(T.nx - 2, Math.floor(fi))), j = Math.max(0, Math.min(T.nz - 2, Math.floor(fj)));
    const u = U.clamp(fi - i, 0, 1), v = U.clamp(fj - j, 0, 1);
    const a = H[j * T.nx + i], b = H[j * T.nx + i + 1], c = H[(j + 1) * T.nx + i], d = H[(j + 1) * T.nx + i + 1];
    if (u + v <= 1) return a + (b - a) * u + (c - a) * v;
    return d + (c - d) * (1 - u) + (b - d) * (1 - v);
  },

  // ------------------------------------------------------------------ jalan → indeks ruang
  _prepRoads() {
    const D = this.D, P = D.pts, C = this.CELL;
    this.grid = new Map();
    this.segs = [];
    const add = (ax, ay, az, bx, by, bz, hw, road, lift) => {
      const s = { ax, ay, az, bx, by, bz, hw, road, lift };
      this.segs.push(s);
      const r = hw < 0 ? 8 : hw + (road && road.bahu ? 6 : 3); // + trotoar (hw < 0 = taman median)
      const i0 = Math.floor((Math.min(ax, bx) - r) / C), i1 = Math.floor((Math.max(ax, bx) + r) / C);
      const j0 = Math.floor((Math.min(az, bz) - r) / C), j1 = Math.floor((Math.max(az, bz) + r) / C);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const k = i * 100003 + j;
        let L = this.grid.get(k);
        if (!L) { L = []; this.grid.set(k, L); }
        L.push(s);
      }
      return s;
    };
    D.roads.forEach((r) => {
      const lift = r.hw.startsWith('primary') ? 0.06 : 0.04;
      for (let k = 0; k < r.chain.length - 1; k++) {
        const a = P[r.chain[k]], b = P[r.chain[k + 1]];
        add(a[0], a[1], a[2], b[0], b[1], b[2], r.hid ? 0.4 : r.w / 2, r, 0.05); // tinggi seragam: tak ada loncatan antar-ruas
        if (this._hasWalk(r)) this.segs[this.segs.length - 1].walk = this.SW; else if (r.ijen) this.segs[this.segs.length - 1].walk = 8.8; else if (r.jbt) this.segs[this.segs.length - 1].walk = 1.9; // tepi rumput & median taman
      }
    });
    D.croads.forEach((r) => {
      const p = r.p;
      for (let k = 0; k + 5 < p.length; k += 3) add(p[k], p[k + 1], p[k + 2], p[k + 3], p[k + 4], p[k + 5], r.w / 2, null, 0.02);
    });
    Nyata.Dieng.segs(add);
  },
  SW: 2.3, // lebar trotoar
  _hasWalk(r) { return !r.ijen && !r.polos && !r.stub && !r.rb && r.w >= 6; },
  // titik (x,z) berada di atas jalan LAIN (bukan ruas r)?
  _otherRoad(x, z, r) {
    const L = this._cell(x, z);
    if (!L) return false;
    for (let i = 0; i < L.length; i++) {
      const s = L[i];
      if (s.road === r) continue;
      const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1;
      const t = U.clamp(((x - s.ax) * dx + (z - s.az) * dz) / l2, 0, 1);
      const px = s.ax + dx * t - x, pz = s.az + dz * t - z, lim = s.hw + 0.4;
      if (px * px + pz * pz < lim * lim) return true;
    }
    return false;
  },
  _cell(x, z) { const C = this.CELL; return this._ruasSel(Math.floor(x / C), Math.floor(z / C)); },
  _ruasSel(i, j) { if (Luar.on) Luar.bukaBlok(Math.floor(i / 8), Math.floor(j / 8)); return this.grid.get(i * 100003 + j); },

  // permukaan: { y, seg } — seg = ruas jalan di bawah titik (null = rumput/tanah)
  surface(x, z) {
    const mb = Nyata.Balapan.muka(x, z); if (mb) return mb; // pelataran Simpang Balapan
    const td = Nyata.Tidar.on ? Nyata.Tidar.muka(x, z) : null; if (td) return td; // perempatan Tidar
    const L = this._cell(x, z);
    // Ruas yang benar-benar dilewati titik ini didahulukan; ujung ruas tetangga (t terjepit) hanya dipakai di tikungan yang bolong,
    // supaya tinggi jalan landai mulus dan tidak berundak tiap sambungan ruas.
    let best = null, by = -1e9, walkY = -1e9, uj = null, uy = -1e9, wu = -1e9; const lembah = World.asalY < Nyata.Suhat.BAWAH;
    if (L) {
      for (let i = 0; i < L.length; i++) {
        const s = L[i]; if (lembah && s.road && s.road.jbt) continue; // mobil di bawah jembatan
        const dx = s.bx - s.ax, dz = s.bz - s.az;
        const l2 = dx * dx + dz * dz || 1;
        const t0 = ((x - s.ax) * dx + (z - s.az) * dz) / l2, t = U.clamp(t0, 0, 1), dl = t0 > -0.001 && t0 < 1.001;
        const px = s.ax + dx * t - x, pz = s.az + dz * t - z;
        const d2 = px * px + pz * pz, lim = s.hw + 0.4;
        if (d2 > lim * lim) {
          const wl = s.hw + (s.walk || 0);
          if (s.walk && d2 < wl * wl) { const wy = s.ay + (s.by - s.ay) * t + (s.bahu ? 0.05 : 0.21); if (dl) walkY = Math.max(walkY, wy); else wu = Math.max(wu, wy); }
          continue;
        }
        const y = s.ay + (s.by - s.ay) * t + s.lift;
        if (dl) { if (y > by) { by = y; best = s; } } else if (y > uy) { uy = y; uj = s; }
      }
    }
    if (!best && uj) { best = uj; by = uy; }
    if (walkY < -1e8) walkY = wu;
    if (best) return { y: by, seg: best };
    if (walkY > -1e8) return { y: walkY, seg: null };
    const tb = Nyata.Balapan.on ? Nyata.Balapan.tepiY(x, z) : null; if (tb != null) return { y: Math.max(tb, this.terrainH(x, z) + 0.02), seg: null };
    if (this.pads) for (const pd of this.pads) if (Math.abs(x - pd.x) < pd.r && Math.abs(z - pd.z) < pd.r && Math.hypot(x - pd.x, z - pd.z) < pd.r) return { y: Math.max(pd.y, this.terrainH(x, z) + 0.06), seg: pd.seg || (pd.seg = { road: { name: 'Bundaran Tugu Jl. Bandung' } }) };
    return { y: this.terrainH(x, z) + 0.02, seg: null };
  },
  // kemiringan bodi & tanjakan untuk mobil
  probe(x, z, h, len, wid) {
    const fx = Math.sin(h), fz = Math.cos(h);
    const lx = Math.cos(h), lz = -Math.sin(h); // kiri
    // jarak sampel panjang = rata-rata spasial (tanpa jeda waktu), jadi mobil tidak oleng di kecepatan tinggi
    const a = Math.max(2.8, len * 0.5), b = wid * 0.4;
    const lihat = (px, pz) => { const s = this.surface(px, pz), t = this._lantai(px, pz); return t != null && t > s.y && t - s.y < 2.5 ? { y: t, seg: s.seg } : s; }; // tidak pernah di bawah permukaan yang digambar
    const c = lihat(x, z);
    // titik sampel yang jatuh ke rumput/tepi saat mobil masih di aspal diabaikan (tidak menyentak)
    const at = (sx, sz) => { const s = lihat(sx, sz); return c.seg && !s.seg ? null : s.y; };
    let yf = at(x + fx * a, z + fz * a), yb = at(x - fx * a, z - fz * a);
    if (yf == null) yf = yb == null ? c.y : 2 * c.y - yb;
    if (yb == null) yb = 2 * c.y - yf;
    // roda samping: naik kanstin/trotoar ikut memiringkan bodi, selisih besar (tebing, parit) diabaikan
    const sisi = (k) => { const s = lihat(x + lx * b * k, z + lz * b * k).y; return Math.abs(s - c.y) < 0.4 ? s : c.y; }, yl = sisi(1), yr = sisi(-1), roll = U.clamp(Math.atan((yl - yr) / (2 * b)), -0.08, 0.08), rb = Math.tan(roll) * b;
    const grade = U.clamp((yf - yb) / (2 * a), -0.25, 0.25);
    let y = c.y * 0.5 + (yf + yb) * 0.25; const r = len * 0.31; // di puncak tanjakan rata-rata di atas lebih rendah dari jalan: angkat sampai roda tidak terbenam
    y = Math.max(y, c.y - 0.01); const y0 = c.y + 0.45;
    for (let k = 0; k < 4; k++) { const u = k < 2 ? r : -r, v = k & 1 ? b : -b, h = lihat(x + fx * u + lx * v, z + fz * u + lz * v).y; if (h < y0) y = Math.max(y, h - grade * u - (k & 1 ? rb : -rb) - 0.01); }
    return {
      y, grade, pitch: Math.atan(grade), roll,
      onRoad: !!c.seg, seg: c.seg,
    };
  },

  // ------------------------------------------------------------------ tabrakan gedung
  // Bangunan disimpan padat (Float32Array); daftar tembok per sel 32 m baru dibuat ketika sel itu didatangi.
  _prepColliders() {
    const D = this.D, C = this.CELL, B = D.buildings, n = this.nB = B.length;
    this._roundabouts();
    const nJ = D.real ? D.real.nJauh : 0, F = this.bld = new Float32Array((n + nJ + (D.real ? Luar.N : 0)) * 9), kel = [], ed = [], lain = [];
    B.forEach((b, i) => { for (let e = 0; e < 9; e++) F[i * 9 + e] = b[e] || 0; });
    this._keep = new Uint8Array(n + nJ + (D.real ? Luar.N : 0)); // 0 = belum diperiksa, 1 = dipakai, 2 = dibuang (menutupi jalan)
    D.buildings = null;
    if (D.real) D.real.polys.forEach((q, k) => { if (this._cleared(q[3] / 10, q[4] / 10, 8)) { q.skip = true; return; } for (let i = 3; i < q.length; i += 2) ed.push(k, i); });
    D.landmarks.forEach((l) => l.noBox || lain.push({ x: l.x, z: l.z, hw: l.w / 2, hd: l.d / 2, c: Math.cos(l.rot), s: Math.sin(l.rot) }));
    (this.extraBoxes || []).forEach((o) => lain.push(o));
    // pulau bundaran: lingkaran sebenarnya (dua kotak bersilang membentuk bintang yang ujungnya masuk ke aspal)
    [this.balapan, this.tugu].forEach((t) => { if (t) lain.push({ x: t.x, z: t.z, r: t.R - 0.15, hw: t.R, hd: t.R, c: 1, s: 0 }); });
    const nE = ed.length / 2, N = n + nE + lain.length, E = Int32Array.from(ed), PQ = D.real ? D.real.polys : [];
    // dinding ke-i dari denah tak beraturan = kotak tipis
    const sisi = (e) => { const q = PQ[E[e * 2]], i = E[e * 2 + 1], j = i + 2 < q.length ? i + 2 : 3, ax = q[i] / 10, az = q[i + 1] / 10, bx = q[j] / 10, bz = q[j + 1] / 10, a = Math.atan2(-(bz - az), bx - ax); return { x: (ax + bx) / 2, z: (az + bz) / 2, hw: Math.hypot(bx - ax, bz - az) / 2, hd: 0.3, c: Math.cos(a), s: Math.sin(a) }; };
    // indeks sel → nomor benda, dalam dua larik rapat
    const x0 = Math.floor(this.bounds.x0 / C) - 4, z0 = Math.floor(this.bounds.z0 / C) - 4, nx = Math.ceil((this.bounds.x1 - this.bounds.x0) / C) + 8, nz = Math.ceil((this.bounds.z1 - this.bounds.z0) / C) + 8, st = new Uint32Array(nx * nz + 1), cl = (v, m) => (v < 0 ? 0 : v >= m ? m - 1 : v);
    const tiap = (f) => { for (let i = 0; i < N; i++) {
      let x, z, r; if (i < n) { x = F[i * 9]; z = F[i * 9 + 2]; r = Math.hypot(F[i * 9 + 3], F[i * 9 + 4]) / 2 + 1; } else { const o = i < n + nE ? sisi(i - n) : lain[i - n - nE]; x = o.x; z = o.z; r = Math.hypot(o.hw, o.hd) + 1; }
      const a0 = cl(Math.floor((x - r) / C) - x0, nx), a1 = cl(Math.floor((x + r) / C) - x0, nx), b0 = cl(Math.floor((z - r) / C) - z0, nz), b1 = cl(Math.floor((z + r) / C) - z0, nz);
      for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) f(a * nz + b, i);
    } };
    tiap((k) => { st[k + 1]++; }); for (let k = 0; k < nx * nz; k++) st[k + 1] += st[k];
    const isi = new Uint32Array(st[nx * nz]), at = st.slice(); tiap((k, i) => { isi[at[k]++] = i; });
    const cache = new Map(), luar = new Map(), kosong = [];
    // bangunan yang dipakai di sel (i, j): nomornya saja
    this.idB = (i, j) => { const a = i - x0, b = j - z0, L = [], dl = a >= 0 && b >= 0 && a < nx && b < nz; if (!dl && !Luar.on) return kosong; if (dl) { const k = a * nz + b; for (let e = st[k]; e < st[k + 1]; e++) if (isi[e] < n && this.keepB(isi[e])) L.push(isi[e]); } if (Luar.on) for (const q of Luar.idSel(i, j)) L.push(q); const J = this._jauh && this._jauh.get(i * 100003 + j); if (J) for (const q of J) if (this.keepB(q)) L.push(q); return L; };
    // semua penghalang di sel = bangunan (selB) + pagar & gerobak dari js/malang-kota.js
    this.sel = (i, j) => { const k = i * 100003 + j; let L = luar.get(k); if (L) return L; if (luar.size > 500) luar.clear(); const b = this.selB(i, j); if (!b) return null; const p = Nyata.Kota.penghalang(i, j); L = p.length ? b.concat(p) : b; luar.set(k, L); return L; };
    this.selB = (i, j) => {
      const a = i - x0, b = j - z0, dl = a >= 0 && b >= 0 && a < nx && b < nz; if (!dl && !Luar.on) return null;
      const k = i * 100003 + j, k0 = a * nz + b; let L = cache.get(k); if (L) return L;
      if (cache.size > 900) cache.clear();
      L = []; if (dl) for (let e = st[k0]; e < st[k0 + 1]; e++) { const q = isi[e]; if (q < n) { if (this.keepB(q)) L.push(this._kotak(q)); } else L.push(q < n + nE ? sisi(q - n) : lain[q - n - nE]); }
      const J = this._jauh && this._jauh.get(i * 100003 + j); if (J) for (const q of J) if (this.keepB(q)) L.push(this._kotak(q)); // bangunan yang datang belakangan
      if (Luar.on) { for (const q of Luar.idSel(i, j)) L.push(this._kotak(q)); Luar.dinding(i, j, L); }
      cache.set(k, L); return L;
    };
    this._lupaSel = () => { cache.clear(); luar.clear(); };
    // bangunan per petak TILE m, dipakai pembuat bentuk 3D
    const S = this.TILE, P = this.bldTile = new Map(); for (let i = 0; i < n; i++) { const k = Math.floor(F[i * 9] / S) + ',' + Math.floor(F[i * 9 + 2] / S); let L = P.get(k); if (!L) P.set(k, (L = [])); L.push(i); }
    P.forEach((L, k) => P.set(k, Uint32Array.from(L)));
  },
  // Bangunan di luar kawasan awal (js/malang-jauh.js) diunduh setelah game bisa dimainkan, lalu ditambahkan bertahap
  *tambahJauh() {
    const Q = window.MALANG_REAL, A = Q.buka(Q.jauh), F = this.bld, n0 = this.nB, C = this.CELL, S = this.TILE, J = new Map(), P = new Map(), masuk = (M, k, i) => { let L = M.get(k); if (!L) M.set(k, (L = [])); L.push(i); };
    Q.jauh = null; yield;
    for (let i = 0; i < A.length; i += 8) {
      const k = n0 + i / 8, b = this._rumah(A, i); F.set(b, k * 9);
      const r = Math.hypot(b[3], b[4]) / 2 + 1, a1 = Math.floor((b[0] + r) / C), b1 = Math.floor((b[2] + r) / C);
      for (let a = Math.floor((b[0] - r) / C); a <= a1; a++) for (let c = Math.floor((b[2] - r) / C); c <= b1; c++) masuk(J, a * 100003 + c, k);
      masuk(P, Math.floor(b[0] / S) + ',' + Math.floor(b[2] / S), k);
      if (i % 4000 === 0) yield;
    }
    this._jauh = J; this._lupaSel();
    for (const [k, L] of P) { this._isiPetak.forEach((f) => f(L, k)); yield; }
  },
  _kotak(i) { const F = this.bld, o = i * 9; return { id: i, x: F[o], z: F[o + 2], hw: F[o + 3] / 2, hd: F[o + 4] / 2, c: Math.cos(F[o + 6]), s: Math.sin(F[o + 6]) }; },
  // bangunan yang menutupi jalan / area rinci tidak dipakai; diperiksa saat pertama kali dibutuhkan
  keepB(i) {
    const K = this._keep; if (K[i]) return K[i] === 1;
    const F = this.bld, o = i * 9;
    K[i] = this._cleared(F[o], F[o + 2], Math.max(F[o + 3], F[o + 4]) / 2) || (i >= this.nB && Nyata.TokoIT.on && Nyata.TokoIT._kena(F[o], F[o + 2], F[o + 3], F[o + 4], F[o + 6])) || this._boxOnRoad(this._kotak(i)) ? 2 : 1;
    return K[i] === 1;
  },
  // Ijen Computer di Jl. Ijen, di seberang taman Simpang Balapan; Indomaret di sebelah utaranya
  _customIjen() {
    const D = this.D, P = D.pts;
    const rb = D.roads.find((r) => r.rb && /Balapan/i.test(r.name));
    let cx = 1236, cz = 1476;
    if (rb) { cx = 0; cz = 0; rb.chain.forEach((i) => { cx += P[i][0]; cz += P[i][2]; }); cx /= rb.chain.length; cz /= rb.chain.length; }
    // titik Jl. Ijen terdekat dari pusat bundaran
    let best = null, bd = 1e9;
    D.roads.forEach((r) => {
      if (!/^Jl\. Ijen$/.test(r.name) || r.oneway) return;
      r.chain.forEach((i, k) => { const q = P[i], d = Math.hypot(q[0] - cx, q[2] - cz); if (d < bd && k > 0 && k < r.chain.length - 1) { bd = d; best = { r, k }; } });
    });
    if (!best) return;
    const ch = best.r.chain, p = P[ch[best.k]], a = P[ch[best.k - 1]], b = P[ch[best.k + 1]];
    let tx = b[0] - a[0], tz = b[2] - a[2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    if (tz > 0) { tx = -tx; tz = -tz; } // t menunjuk ke utara
    let nx = -tz, nz = tx; // normal
    if ((cx - p[0]) * nx + (cz - p[2]) * nz > 0) { nx = -nx; nz = -nz; } // n menjauhi bundaran (sisi toko)
    const hw = best.r.w / 2, setback = hw + this.SW + 7;
    const rot = Math.atan2(-nx, -nz); // tampak depan menghadap jalan
    const mk = (along, w, d) => ({ x: p[0] + tx * along + nx * (setback + d / 2), z: p[2] + tz * along + nz * (setback + d / 2) });
    const ic = mk(0, 17, 13), im = mk(23, 26, 14);
    const y = p[1];
    this.ijen = { ic, im, rot, y, tx, tz, nx, nz, road: p, hw };
    const l = D.landmarks.find((q) => /Ijen Computer/i.test(q.name));
    if (l) Object.assign(l, { x: ic.x, z: ic.z, y, rot, w: 17, d: 13, h: 7, approx: false, custom: 'ijen' });
    this.extraBoxes = [{ x: im.x, z: im.z, hw: 13, hd: 7, c: Math.cos(rot), s: Math.sin(rot) }];
    this.clears = [{ x: ic.x, z: ic.z, r: 16 }, { x: im.x, z: im.z, r: 19 }, { x: p[0] + nx * (hw + 4), z: p[2] + nz * (hw + 4), r: 14 }];
  },
  // area yang dikosongkan dari rumah/pohon acak (landmark detail & taman)
  _cleared(x, z, r) {
    if (Nyata.Suhat.buang(x, z, r)) return true;
    if ((this.clears || []).some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r * 0.5)) return true;
    // area persegi (kerangka lokal alun-alun)
    return (this.clearRects || []).some((q) => {
      const l = this._alunLocal(x, z);
      return Math.abs(l.x - q.x) < q.hw + r * 0.5 && Math.abs(l.z - q.z) < q.hd + r * 0.5;
    });
  },

  // ---------------- ALUN-ALUN MERDEKA (model dari Blender: models/alun-alun.glb)
  // Kerangka lokal model: x = sejajar Jl. Merdeka Utara (± timur), z = ke arah Jl. Merdeka Selatan.
  // Pusat, putaran & ukuran diukur dari garis jalan OSM Jl. Merdeka Utara/Selatan/Barat/Timur.
  // Masjid Agung Jami' & Gereja Immanuel di sisi barat (seberang Jl. Merdeka Barat).
  ALUN: { x: 1857.19, z: 3359.76, rot: -0.2965, hw: 64.5, hd: 75 },
  _alunWorld(lx, lz) { const A = this.ALUN, c = Math.cos(A.rot), s = Math.sin(A.rot); return { x: A.x + lx * c + lz * s, z: A.z - lx * s + lz * c }; },
  _alunLocal(x, z) { const A = this.ALUN, c = Math.cos(A.rot), s = Math.sin(A.rot), dx = x - A.x, dz = z - A.z; return { x: dx * c - dz * s, z: dx * s + dz * c }; },
  _prepAlun() {
    const A = this.ALUN, T = this.T;
    // 1) medan di dalam alun-alun diratakan: data SRTM membuat "bukit" palsu ±6 m di tengahnya.
    //    Bidang miring dicocokkan ke ketinggian tepi (jalan di sekeliling) supaya sambungannya tetap rapi.
    const S = [];
    for (let t = -1; t <= 1.0001; t += 0.05) {
      [[t * (A.hw + 6), -(A.hd + 6)], [t * (A.hw + 6), A.hd + 6], [-(A.hw + 6), t * (A.hd + 6)], [A.hw + 6, t * (A.hd + 6)]].forEach(([lx, lz]) => {
        const w = this._alunWorld(lx, lz); S.push([lx, lz, this.terrainH(w.x, w.z)]);
      });
    }
    // kuadrat terkecil h = a + b·lx + c·lz (sampel simetris → koefisien terpisah)
    let a = 0, sxx = 0, sxh = 0, szz = 0, szh = 0;
    S.forEach(([x, z, h]) => { a += h; sxx += x * x; sxh += x * h; szz += z * z; szh += z * h; });
    a /= S.length;
    const b = sxh / sxx, c = szh / szz;
    this.alunPlane = (lx, lz) => a + b * lx + c * lz;
    if (Nyata.Merdeka.on) this.alunPlane = (lx, lz) => { const w = this._alunWorld(lx, lz); return Nyata.Merdeka.bidang(w.x, w.z); }; // mengikuti tinggi jalan di sekelilingnya
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) {
      const l = this._alunLocal(T.x0 + i * T.step, T.z0 + j * T.step);
      if (!Nyata.Merdeka.on && Math.abs(l.x) <= A.hw + 4 && Math.abs(l.z) <= A.hd + 4) T.h[j * T.nx + i] = this.alunPlane(l.x, l.z);
    }
    // 2) rumah/pohon acak dari OSM dikosongkan di taman, masjid & gereja
    const G = this.GEREJA || [-99, -55]; // letak gereja (digeser ke tepi Jl. Arif Rahman Hakim bila kawasan itu aktif)
    this.clearRects = [
      { x: 0, z: 0, hw: A.hw + 2, hd: A.hd + 2 },
      { x: -102.5, z: 5, hw: 22, hd: 19 },   // Masjid Agung Jami'
      { x: G[0], z: G[1], hw: 19, hd: 10 },    // GPIB Immanuel
    ];
    // 3) tabrakan: masjid, gereja, kolam air mancur (oktagon dari dua kotak)
    const box = (lx, lz, hw, hd, extra = 0) => { const w = this._alunWorld(lx, lz), r = A.rot + extra; return { x: w.x, z: w.z, hw, hd, c: Math.cos(r), s: Math.sin(r) }; };
    this.extraBoxes = (this.extraBoxes || []).concat([
      ...(Nyata.Merdeka.on ? [] : [box(-102.5, 5, 20, 17)]), box(G[0] + 1.5, G[1], 17.2, 8),
      Object.assign(box(0, 0, 10.4, 10.4), { r: 10.4 }),
    ]);
  },
  // model dimuat sekali, lalu ditempel ke medan: lantai taman (Ground_*) per titik, benda lain per pusatnya
  _alunAlun(scene, dark, shadows, night) {
    if (!THREE.GLTFLoader) return;
    const A = this.ALUN;
    const place = (src) => {
      const g = src.clone(true);
      g.position.set(A.x, 0, A.z); g.rotation.y = A.rot; g.updateMatrixWorld(true);
      const gj = this.GEREJA && g.getObjectByName('Gereja_Immanuel'); if (gj) gj.position.set(this.GEREJA[0], gj.position.y, this.GEREJA[1]);
      if (Nyata.Merdeka.on) g.children.filter((n) => /^(Pohon_|Ground_Grass|Masjid_)/.test(n.name)).forEach((n) => g.remove(n)); // pohon, rumput & masjid dibuat oleh malang-merdeka.js
      const mats = new Map(), v = new THREE.Vector3(), inv = new THREE.Matrix4();
      const tint = (m) => {
        if (!mats.has(m)) {
          const n = m.clone();
          n.color.multiplyScalar(dark);
          if (/Lamp/i.test(m.name)) { n.emissive = new THREE.Color(night ? 0xffe2b0 : 0x000000); n.emissiveIntensity = night ? 1.3 : 0; }
          else n.emissive = new THREE.Color(0x000000);
          mats.set(m, n);
        }
        return mats.get(m);
      };
      g.children.slice().forEach((node) => {
        const ground = /^Ground_/.test(node.name);
        if (ground && node.isMesh) {
          node.geometry = node.geometry.clone();
          const pos = node.geometry.attributes.position;
          node.updateMatrixWorld(true); inv.copy(node.matrixWorld).invert();
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
            v.y += this.terrainH(v.x, v.z);
            v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z);
          }
          pos.needsUpdate = true; node.geometry.computeVertexNormals(); node.geometry.computeBoundingSphere();
        } else {
          node.getWorldPosition(v);
          node.position.y += this.terrainH(v.x, v.z);
        }
        node.traverse((o) => {
          if (!o.isMesh) return;
          o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material);
          o.castShadow = shadows && !ground; o.receiveShadow = shadows;
        });
      });
      g.updateMatrixWorld(true);
      this._titikLampu(g, 8 + this.alunPlane(0, 0), 0xffe2b0, 1.6, 60);
      scene.add(g); this._tandai(g);
    };
    if (this._alunSrc) { place(this._alunSrc); return; }
    new THREE.GLTFLoader().load('models/alun-alun.glb', (gltf) => { this._alunSrc = gltf.scene; place(gltf.scene); },
      undefined, (e) => console.warn('Alun-alun gagal dimuat', e));
  },
  _roundabouts() {
    const D = this.D, P = D.pts;
    this.clears = this.clears || [];
    // 1) Taman Simpang Balapan: pulau besar sampai tepi jalan lingkar
    const rb = D.roads.find((r) => r.rb && /Balapan/i.test(r.name));
    if (rb) {
      let cx = 0, cz = 0, cy = 0;
      rb.chain.forEach((i) => { cx += P[i][0]; cy += P[i][1]; cz += P[i][2]; });
      cx /= rb.chain.length; cy /= rb.chain.length; cz /= rb.chain.length;
      let rr = 0; rb.chain.forEach((i) => { rr += Math.hypot(P[i][0] - cx, P[i][2] - cz); });
      rr /= rb.chain.length;
      this.balapan = { x: cx, z: cz, y0: cy + 0.045, R: Nyata.Balapan.on ? Nyata.Balapan.RP + 0.15 : rr - rb.w / 2 - 0.35 };
      if (!Nyata.Balapan.on) this.clears.push({ x: cx, z: cz, r: this.balapan.R + 1 });
    }
    // 2) Tugu hijau di bundaran kecil persimpangan Jl. Bandung – Panjaitan – Ijen (busur OSM tanpa nama)
    const rb2 = D.roads.find((r) => r.rb && !r.name);
    if (rb2 && rb2.chain.length >= 3) {
      const a = P[rb2.chain[0]], b = P[rb2.chain[Math.floor(rb2.chain.length / 2)]], c = P[rb2.chain[rb2.chain.length - 1]];
      // pusat lingkaran lewat 3 titik
      const ax = a[0], az = a[2], bx = b[0], bz = b[2], cx = c[0], cz = c[2];
      const d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
      if (Math.abs(d) > 1e-6) {
        const ux = ((ax * ax + az * az) * (bz - cz) + (bx * bx + bz * bz) * (cz - az) + (cx * cx + cz * cz) * (az - bz)) / d;
        const uz = ((ax * ax + az * az) * (cx - bx) + (bx * bx + bz * bz) * (ax - cx) + (cx * cx + cz * cz) * (bx - ax)) / d;
        const rr = Math.hypot(ax - ux, az - uz);
        let R = Math.min(6.5, rr - rb2.w / 2 - 0.3);
        // jangan menutupi jalan lain
        const any = {};
        while (R > 3.5) {
          let hit = false;
          for (let k = 0; k < 16 && !hit; k++) { const t = (k / 16) * Math.PI * 2; hit = this._otherRoad(ux + Math.cos(t) * R, uz + Math.sin(t) * R, any); }
          if (!hit) break;
          R -= 0.5;
        }
        const y = rb2.chain.reduce((s2, i) => s2 + P[i][1], 0) / rb2.chain.length;
        this.tugu = { x: ux, z: uz, R: Math.max(3.5, R), y0: y + 0.045 };
        // pelataran aspal melingkar di sekeliling tugu (busur OSM-nya tidak lengkap)
        this.pads = (this.pads || []).concat([{ x: ux, z: uz, r: this.tugu.R + 8, y: y + 0.035 }]);
        this.clears.push({ x: ux, z: uz, r: this.tugu.R + 2 });
      }
    }
  },
  _boxOnRoad(o) {
    const C = this.CELL, r = Math.hypot(o.hw, o.hd) + 8;
    for (let i = Math.floor((o.x - r) / C); i <= Math.floor((o.x + r) / C); i++) {
      for (let j = Math.floor((o.z - r) / C); j <= Math.floor((o.z + r) / C); j++) {
        const L = this._ruasSel(i, j);
        if (!L) continue;
        for (const s of L) {
          // titik-titik di sepanjang ruas → koordinat lokal kotak
          const n = Math.max(1, Math.ceil(Math.hypot(s.bx - s.ax, s.bz - s.az) / 2));
          for (let k = 0; k <= n; k++) {
            const t = k / n;
            const dx = s.ax + (s.bx - s.ax) * t - o.x, dz = s.az + (s.bz - s.az) * t - o.z;
            const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
            const ex = Math.max(0, Math.abs(lx) - o.hw), ez = Math.max(0, Math.abs(lz) - o.hd);
            if (ex * ex + ez * ez < s.hw * s.hw * 0.7) return true;
          }
        }
      }
    }
    return false;
  },
  // batang pohon & tiang: lingkaran kecil per petak 16 m. Hanya untuk benda yang meminta (o.batang): mobil pemain & kendaraan
  // yang terpental, bukan kamera atau lawan balap. Yang ternyata berdiri di aspal diabaikan supaya tak jadi tembok gaib.
  // jenis (kecil/besar/lampu/listrik) = bisa roboh, lihat roboh.js; tanpa jenis = kokoh
  batang(x, z, r, benda, jenis) {
    const kunci = (Math.round(x * 4) + 40000) * 100000 + Math.round(z * 4) + 40000, S = this._btk || (this._btk = new Set()), M = this._bt || (this._bt = new Map());
    if (S.has(kunci)) return null; S.add(kunci);
    const b = { x, z, r, benda, jenis, ok: 0, patah: null, kabel: null, kolam: null, tg: null }, R = r + 1.6;
    for (let i = Math.floor((x - R) / 16); i <= Math.floor((x + R) / 16); i++) for (let j = Math.floor((z - R) / 16); j <= Math.floor((z + R) / 16); j++) { const k = i * 100003 + j, L = M.get(k); if (L) L.push(b); else M.set(k, [b]); }
    return b;
  },
  collide(o) {
    let hit = 0;
    const T = o.batang && this._bt && this._bt.get(Math.floor(o.x / 16) * 100003 + Math.floor(o.z / 16));
    if (T) for (let i = 0; i < T.length; i++) {
      const b = T[i], dx = o.x - b.x, dz = o.z - b.z, R = o.radius + b.r;
      if (b.ok < 0 || b.patah || dx * dx + dz * dz >= R * R) continue;
      if (!b.ok) { b.ok = this._otherRoad(b.x, b.z, null) ? -1 : 1; if (b.ok < 0) continue; }
      const d = Math.hypot(dx, dz) || 1e-6, h = (!o.ringan && Roboh.tabrak(b, o, dx / d, dz / d)) || World._resolve(o, dx / d, dz / d, R - d);
      if (h > hit) { hit = h; o.benda = b.benda; }
    }
    if (o.mobil) hit = Math.max(hit, Parkir.tabrak(o));
    const L = this.sel(Math.floor(o.x / this.CELL), Math.floor(o.z / this.CELL));
    if (L) {
      for (let i = 0; i < L.length; i++) {
        const b = L[i]; if (b.tk && (b.tk === 2) !== (World.asalY < Nyata.Suhat.BAWAH)) continue; // pagar jembatan / pilar di bawahnya
        const dx = o.x - b.x, dz = o.z - b.z;
        if (b.r) { // benda bulat
          const d = Math.hypot(dx, dz), p = o.radius + b.r - d;
          if (p > 0) hit = Math.max(hit, World._resolve(o, d > 1e-6 ? dx / d : 1, d > 1e-6 ? dz / d : 0, p));
          continue;
        }
        const rr = o.radius + b.hw + b.hd;
        if (dx * dx + dz * dz > rr * rr) continue;
        // ke koordinat lokal kotak, tabrak sebagai AABB, lalu kembali ke dunia
        const lo = {
          x: dx * b.c - dz * b.s, z: dx * b.s + dz * b.c,
          vx: o.vx * b.c - o.vz * b.s, vz: o.vx * b.s + o.vz * b.c, radius: o.radius,
        };
        const hv = World._circleAABB(lo, -b.hw, -b.hd, b.hw, b.hd);
        if (hv > 0 || lo.x !== dx * b.c - dz * b.s || lo.z !== dx * b.s + dz * b.c) {
          o.x = b.x + lo.x * b.c + lo.z * b.s; o.z = b.z - lo.x * b.s + lo.z * b.c;
          o.vx = lo.vx * b.c + lo.vz * b.s; o.vz = -lo.vx * b.s + lo.vz * b.c;
          if (lo.nx !== undefined) { o.nx = lo.nx * b.c + lo.nz * b.s; o.nz = -lo.nx * b.s + lo.nz * b.c; }
          hit = Math.max(hit, hv);
        }
      }
    }
    for (let i = 0; i < World.walls.length; i++) {
      const w = World.walls[i];
      hit = Math.max(hit, World._circleAABB(o, w.x0, w.z0, w.x1, w.z1));
    }
    return hit;
  },

  // ------------------------------------------------------------------ garasi (dekat Cyber Mall, Jl. Langsep)
  _prepGarage() {
    const D = this.D, P = D.pts;
    const lm = D.landmarks.find((l) => /Cyber/i.test(l.name)) || D.landmarks[0];
    let best = null, bd = 1e9;
    D.roads.forEach((r) => {
      if (r.rb || r.stub) return;
      r.chain.forEach((idx, k) => {
        const p = P[idx], d = Math.hypot(p[0] - lm.x, p[2] - lm.z);
        if (d < bd && k > 4 && k < r.chain.length - 6) { bd = d; best = { r, k }; }
      });
    });
    const ch = best.r.chain, p = P[ch[best.k]];
    let q = P[ch[best.k + 4]];
    let dir = [q[0] - p[0], q[2] - p[2]];
    if (dir[1] > 0) { q = P[ch[best.k - 4]]; dir = [q[0] - p[0], q[2] - p[2]]; } // menghadap utara (ke Galunggung)
    const l = Math.hypot(dir[0], dir[1]) || 1;
    dir = [dir[0] / l, dir[1] / l];
    this.garageSpot = { x: p[0], z: p[2], sx: p[0] + dir[0] * 18, sz: p[2] + dir[1] * 18, sh: Math.atan2(dir[0], dir[1]) };
  },

  roadSnap(x, z, heading) {
    let best = null, bd = 1e9;
    for (let rad = 1; rad <= 8 && !best; rad++) {
      const C = this.CELL, ci = Math.floor(x / C), cj = Math.floor(z / C);
      for (let i = ci - rad; i <= ci + rad; i++) for (let j = cj - rad; j <= cj + rad; j++) {
        const L = this._ruasSel(i, j);
        if (!L) continue;
        for (const s of L) {
          if (s.hw < 0) continue; // taman median
          const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz || 1;
          const t = U.clamp(((x - s.ax) * dx + (z - s.az) * dz) / l2, 0, 1);
          const px = s.ax + dx * t, pz = s.az + dz * t;
          const d = Math.hypot(px - x, pz - z) - (s.road ? 3 : 0);
          if (d < bd) { bd = d; best = { x: px, z: pz, dx, dz }; }
        }
      }
    }
    if (!best) { const g = this.garageSpot; return { x: g.sx, z: g.sz, h: g.sh }; }
    let h = Math.atan2(best.dx, best.dz);
    if (Math.cos(U.angDiff(heading, h)) < 0) h += Math.PI;
    return { x: best.x, z: best.z, h };
  },

  districtName(x, z) {
    for (const p of Landmarks.pois) if (Math.hypot(p.x - x, p.z - z) < 40) return p.label;
    const s = this.surface(x, z);
    const elev = Math.round(s.y + this.D.origin.base) + ' m dpl';
    let name = s.seg && s.seg.road && s.seg.road.name;
    if (!name) {
      let bd = 60;
      const L = this._cell(x, z) || [];
      L.forEach((g) => { if (g.road && g.road.name) { const d = Math.hypot((g.ax + g.bx) / 2 - x, (g.az + g.bz) / 2 - z); if (d < bd) { bd = d; name = g.road.name; } } });
    }
    return (name || 'Kota Malang') + ' · ' + elev;
  },

  // ------------------------------------------------------------------ event balap
  _events() {
    const R = this.D.routes;
    const find = (re) => R.find((r) => re.test(r.name));
    const pts = (r) => {
      let p = r.path.map((q) => [q[0], q[2]]);
      if (r.loop && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 3) p = p.slice(0, -1);
      // sirkuit yang titik awalnya di ujung jalan bolak-balik (Kampus: 370 m): buang bagian yang dilewati dua kali,
      // lalu geser garis start ke ruas lurus. Tanpa ini garis finis jatuh tepat di putar balik 180 derajat.
      if (r.loop) {
        const n = p.length;
        let k = 0;
        while (k + 1 < n / 2 - 2 && Math.hypot(p[k + 1][0] - p[n - k - 1][0], p[k + 1][1] - p[n - k - 1][1]) < 2) k++;
        if (k) { p = p.slice(k, n - k); p = p.slice(5).concat(p.slice(0, 5)); }
      }
      return p;
    };
    const mk = (id, type, re, tier, req, extra) => {
      const r = find(re);
      if (!r) return null;
      return Object.assign({ id, type, name: r.name, tier, req, opp: 3, loop: !!r.loop, path: pts(r), desc: r.desc, len: r.len, up: r.up, maxGrade: r.maxGrade }, extra || {});
    };
    // varian arah balik untuk rute A→B: titik start berbeda, jadi penanda event tidak menumpuk
    const rev = (re, extra) => {
      const r = find(re);
      return r && !r.loop ? Object.assign({ path: pts(r).slice().reverse() }, extra) : null;
    };
    // syarat REP Malang (240/900/1700) bisa dicapai dengan menang tiap event sekali, tanpa harus mengulang
    return [
      mk('mlg-s1', 'sprint', /Soekarno/, 1, 0),
      mk('mlg-g1', 'drag', /Drag/, 1, 0),
      rev(/Soekarno/) && mk('mlg-s1r', 'sprint', /Soekarno/, 1, 0, rev(/Soekarno/, { name: 'Sprint Soekarno-Hatta (Arah Balik)' })),
      mk('mlg-c1', 'circuit', /Kampus/, 2, 240, { laps: 1 }),
      mk('mlg-d1', 'drift', /Soekarno/, 2, 240, { id: 'mlg-d1', name: 'Drift Soekarno-Hatta', opp: 0, targets: [6000, 4000, 2500] }),
      rev(/Drag/) && mk('mlg-g2', 'drag', /Drag/, 2, 240, rev(/Drag/, { name: 'Drag Ijen (Arah Balik)' })),
      mk('mlg-c2', 'circuit', /Ijen/, 3, 900, { laps: 1 }),
      rev(/Tlogomas/) && mk('mlg-s3', 'sprint', /Tlogomas/, 3, 900, rev(/Tlogomas/, { name: 'Turunan Tlogomas', desc: 'Rute Tlogomas dari atas: turunan cepat, rem tepat waktu di tikungan.' })),
      mk('mlg-s2', 'sprint', /Tlogomas/, 4, 1700, { name: 'GRAND FINAL: Tanjakan Tlogomas' }),
    ].filter(Boolean);
  },

  // ------------------------------------------------------------------ bangun adegan
  *bangun(scene, renderer, quality, time) {
    const T = World._atmosphere(scene, renderer, quality, time);
    const D = this.D, P = D.pts;
    const night = World.timeKey === 'night', dusk = World.timeKey === 'dusk';
    const shadows = quality !== 'low';
    const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
    const dark = night ? 0.32 : dusk ? 0.78 : 1;
    this._mulaiMuat();
    this.shadows = shadows;

    yield;
    // ---- medan
    {
      const TT = this.T, S = this.TILE;
      const c1 = lin(0x3f6a2c), c2 = lin(0x5d7a36), c3 = lin(0x7d6d4c), c = new THREE.Color();
      // permukiman (tanah/semen), taman, sawah, hutan, air — dari tata guna lahan OSM
      const GROUND = [[0x8d8a72, 0x76785f], [0x5c6b42, 0x6a774c], [0x7f9446, 0x909c50], [0x3f5c30, 0x4a6634], [0x4a665c, 0x54706a]].map((q) => q.map(lin)), gm = Nyata.ground();
      const warna = (i, j, k, h, cls) => {
        const n = (Math.sin(i * 1.7 + j * 0.9) + Math.sin(i * 0.31 - j * 0.53) * 1.4) * 0.25 + 0.5;
        c.copy(c1).lerp(c2, n).lerp(c3, U.clamp((h - 70) / 60, 0, 1) * 0.5);
        if (D.real) { const g0 = GROUND[+cls[k]] || GROUND[0]; c.copy(g0[0]).lerp(g0[1], n); }
        c.multiplyScalar(dark);
      };
      const petak = this._tanahPetak = (i0, i1, j0, j1, TT = this.T, cls = D.real && D.real.cls, lewat = null) => { // kotak i0..i1-1 × j0..j1-1, + satu baris pinggir supaya arah cahayanya menyambung
        const a0 = Math.max(0, i0 - 1), a1 = Math.min(TT.nx - 1, i1 + 1), b0 = Math.max(0, j0 - 1), b1 = Math.min(TT.nz - 1, j1 + 1), w = a1 - a0 + 1, pos = new Float32Array(w * (b1 - b0 + 1) * 3), col = new Float32Array(pos.length), all = [], idx = [];
        for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
          const k = j * TT.nx + i, h = TT.h[k], o = ((j - b0) * w + i - a0) * 3; pos[o] = TT.x0 + i * TT.step; pos[o + 1] = h; pos[o + 2] = TT.z0 + j * TT.step;
          if (TT.warna) TT.warna(i, j, k, h, cls, warna, c); else warna(i, j, k, h, cls); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
          if (i < a1 && j < b1) { const a = o / 3, q = [a, a + w, a + 1, a + 1, a + w, a + w + 1]; all.push(...q); if (i >= i0 && i < i1 && j >= j0 && j < j1 && !(lewat && lewat(i, j))) idx.push(...q); }
        }
        if (!idx.length) return;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setIndex(all); g.computeVertexNormals(); g.setIndex(idx);
        const m = new THREE.Mesh(g, gm); m.receiveShadow = shadows; m.renderOrder = 1; // tanah digambar terakhir: yang tertutup gedung/aspal tak dihitung
        this._addTile(m, { ground: true });
      };
      const bagi = (n, o) => { const L = []; for (let i = 0; i < n; i++) { const k = Math.floor((o + i * TT.step) / S); if (!L.length || L[L.length - 1][0] !== k) L.push([k, i, i + 1]); else L[L.length - 1][2] = i + 1; } return L; };
      const I = bagi(TT.nx - 1, TT.x0), J = bagi(TT.nz - 1, TT.z0);
      I.forEach(([a, i0, i1]) => J.forEach(([b, j0, j1]) => this._petak(a * S + 1, b * S + 1).jobs.push(() => petak(i0, i1, j0, j1, this.T, D.real && D.real.cls, Nyata.Suhat.on ? Nyata.Suhat.lewat : null))));
    }

    yield;
    // ---- aspal (tekstur dengan marka tepi & tengah)
    const wet = (m) => { if (T.wet) { m.roughness = 0.55; m.metalness = 0.1; m.envMap = World.envMap; m.envMapIntensity = 0.55; } return m; };
    const tint = new THREE.Color(night ? 0x9a9aa6 : 0xffffff), asph = wet(Nyata.asphalt(true, tint)), asph0 = wet(Nyata.asphalt(false, tint));
    World.asphaltMat = asph;
    const rp = [], ru = [], ri = [], sp = [], si = [];
    D.roads.forEach((r) => {
      if (r.hid) return;
      const ch = r.chain, n = ch.length, hw = r.w / 2, lift = r.hw.startsWith('primary') ? 0.06 : 0.04;
      let v = 0; const base = rp.length / 3, sbase = sp.length / 3;
      for (let k = 0; k < n; k++) {
        const p = P[ch[k]], a = P[ch[Math.max(0, k - 1)]], b = P[ch[Math.min(n - 1, k + 1)]];
        let tx = b[0] - a[0], tz = b[2] - a[2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const nx = -tz, nz = tx;
        if (k > 0) v += Math.hypot(p[0] - P[ch[k - 1]][0], p[2] - P[ch[k - 1]][2]);
        const y = p[1] + lift;
        rp.push(p[0] + nx * hw, y, p[2] + nz * hw, p[0] - nx * hw, y, p[2] - nz * hw);
        ru.push(0, v / 9, 1, v / 9);
        sp.push(p[0] + nx * (hw + 0.4), y - 0.02, p[2] + nz * (hw + 0.4), p[0] + nx * (hw + 0.4), y - 1.2, p[2] + nz * (hw + 0.4),
          p[0] - nx * (hw + 0.4), y - 0.02, p[2] - nz * (hw + 0.4), p[0] - nx * (hw + 0.4), y - 1.2, p[2] - nz * (hw + 0.4));
        if (k < n - 1 && !Nyata.Dieng.onPlate((p[0] + P[ch[k + 1]][0]) / 2, (p[2] + P[ch[k + 1]][2]) / 2)) { // di simpang Dieng bidang aspalnya sendiri
          const a0 = base + k * 2; ri.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3);
          const s0 = sbase + k * 4; si.push(s0, s0 + 1, s0 + 4, s0 + 4, s0 + 1, s0 + 5, s0 + 2, s0 + 6, s0 + 3, s0 + 3, s0 + 6, s0 + 7);
        }
      }
    });
    const mesh = (pos, idx, mat, uv, opts = {}) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = shadows && !opts.noShadow;
      this._chunk(scene, m, 0);
    };
    mesh(rp, ri, asph, ru);
    mesh(sp, si, Nyata.asphalt(false, new THREE.Color(0.86 * dark, 0.82 * dark, 0.76 * dark)));
    yield;
    // ---- trotoar di kiri-kanan jalan utama (terputus di persimpangan)
    {
      const SW = this.SW, wp = [], wu = [], wi = [];
      D.roads.forEach((r) => {
        if (r.hid || !this._hasWalk(r)) return;
        const ch = r.chain, n = ch.length, hw = r.w / 2;
        const Dg = Nyata.Dieng;
        // titik ke-k + pecahan f (0..1) menuju titik berikutnya
        const nrm = (k) => { const a = P[ch[Math.max(0, k - 1)]], b = P[ch[Math.min(n - 1, k + 1)]], tx = b[0] - a[0], tz = b[2] - a[2], L = Math.hypot(tx, tz) || 1; return [-tz / L, tx / L]; };
        [1, -1].forEach((sd) => {
          const st = (k, f) => {
            const a = P[ch[k]], b = P[ch[Math.min(n - 1, k + 1)]], u = nrm(k), w = nrm(Math.min(n - 1, k + 1)); let nx = u[0] + (w[0] - u[0]) * f, nz = u[1] + (w[1] - u[1]) * f; const L = Math.hypot(nx, nz) || 1; nx *= sd / L; nz *= sd / L;
            const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], X = (o) => p[0] + nx * (hw + o), Z = (o) => p[2] + nz * (hw + o);
            const ok = !Nyata.TokoIT.kena(r, p[2]) && !this._otherRoad(X(0.5), Z(0.5), r) && !this._otherRoad(X(SW), Z(SW), r) && !this._otherRoad(X(SW / 2), Z(SW / 2), r) && !Dg.cut(X(0.5), Z(0.5)) && !(r.mrd && Nyata.Merdeka.cut(X(0.5), Z(0.5)));
            // jalur kembar: sela di antara dua arah = median tanah berpohon, bukan trotoar
            let gap = 0; if (ok) for (let g = SW + 0.4; g < 9 && !gap; g += 0.6) if (this._otherRoad(X(g), Z(g), r)) gap = g;
            // ujung median membulat: sisakan ruang untuk lengkungannya
            const e = gap ? Math.min(2.2, gap / 2) : 0, tx = nz * sd, tz = -nx * sd;
            if (gap && [e, -e].some((q) => this._otherRoad(X(gap / 2) + tx * q, Z(gap / 2) + tz * q, r))) return { p, nx, nz, ok: false, gap };
            return { p, nx, nz, ok, gap, e, tx, tz };
          };
          const put = (s, v) => {
            const { p, nx, nz, gap } = s, y = p[1] + 0.05, base = wp.length / 3;
            // kedua jalur bisa beda tinggi: tepi median bertemu di tengah
            const yo = gap ? this.surface(p[0] + nx * (hw + gap), p[2] + nz * (hw + gap)).y : 0, wd = gap ? Math.max(SW, gap / 2 + 0.35) : SW, ye = gap ? y + (yo - y) * wd / gap + 0.16 : y + 0.16; // garis lurus dari tepi ke tepi: dua belahan median sebidang
            const u0 = gap ? 10 : 0;
            wp.push(p[0] + nx * hw, y - 0.05, p[2] + nz * hw, p[0] + nx * hw, y + 0.16, p[2] + nz * hw,
              p[0] + nx * (hw + wd), ye, p[2] + nz * (hw + wd), p[0] + nx * (hw + wd), ye - 0.96, p[2] + nz * (hw + wd));
            wu.push(u0, v / 2, u0 + 0.1, v / 2, u0 + 1, v / 2, u0 + 1.1, v / 2);
            return base;
          };
          // tutup ujung: trotoar rata, median melengkung (dir = arah keluar, +1 searah data jalan)
          const cap = (b, s, dir) => {
            if (!s.gap) { wi.push(b, b + 1, b + 2, b, b + 2, b + 3); return; }
            const V = (o) => wp.slice((b + o) * 3, (b + o) * 3 + 3), t = V(1), m = V(2), v0 = wu[b * 2 + 1], c = wp.length / 3; wp.push(...m); wu.push(10.6, v0);
            for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2, q = 1 - Math.cos(a), h = Math.sin(a) * s.e * dir, x = t[0] + (m[0] - t[0]) * q + s.tx * h, z = t[2] + (m[2] - t[2]) * q + s.tz * h, y = t[1] + (m[1] - t[1]) * q; wp.push(x, y - 0.9, z, x, y, z); wu.push(10, v0 + i * 0.25, 10.1, v0 + i * 0.25); if (i) { const k = c + 1 + i * 2; wi.push(k - 2, k, k - 1, k - 1, k, k + 1, c, k - 1, k + 1); } }
          };
          // cari titik pergantian keadaan di antara k-1 dan k, supaya ujungnya pas di tepi jalan (bukan terpotong per 5 m)
          const bis = (k, same) => { let lo = 0, hi = 1; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (same(st(k, m))) lo = m; else hi = m; } return [lo, hi]; };
          let prev = null, v = 0, last = -1; // last = titik dasar penampang sebelumnya (-1 = sedang terputus)
          const link = (b) => { for (let f = 0; f < 3; f++) wi.push(last + f, b + f, last + f + 1, last + f + 1, b + f, b + f + 1); last = b; };
          for (let k = 0; k < n; k++) {
            const s = st(k, 0), d = k ? Math.hypot(s.p[0] - P[ch[k - 1]][0], s.p[2] - P[ch[k - 1]][2]) : 0;
            if (prev && prev.ok && !s.ok) { const [f] = bis(k - 1, (q) => q.ok), e = st(k - 1, f); if (e.ok && !!e.gap === !!prev.gap && f > 0.02) link(put(e, v + d * f)); cap(last, f > 0.02 && e.ok && !!e.gap === !!prev.gap ? e : prev, 1); last = -1; }
            else if (prev && !prev.ok && s.ok) { const [, f] = bis(k - 1, (q) => !q.ok), e = st(k - 1, f); if (e.ok && !!e.gap === !!s.gap && f < 0.98) { last = put(e, v + d * f); cap(last, e, -1); link(put(s, v + d)); } else { last = put(s, v + d); cap(last, s, -1); } }
            else if (s.ok && prev && !!s.gap !== !!prev.gap) { const [lo, hi] = bis(k - 1, (q) => q.ok && !!q.gap === !!prev.gap), a = st(k - 1, lo), b = st(k - 1, hi); const a1 = a.ok && !!a.gap === !!prev.gap, b1 = b.ok && !!b.gap === !!s.gap; if (a1) link(put(a, v + d * lo)); cap(last, a1 ? a : prev, 1); last = put(b1 ? b : s, v + d * hi); cap(last, b1 ? b : s, -1); link(put(s, v + d)); }
            else if (s.ok) { const b = put(s, v + d); if (last < 0) { last = b; cap(b, s, -1); } else link(b); }
            v += d; prev = s;
          }
          if (last >= 0) cap(last, prev, 1);
        });
      });
      mesh(wp, wi, Nyata.walk(dark), wu);
    }
    yield;
    // tambalan aspal di persimpangan
    {
      const cnt = new Map(), wOf = new Map();
      const mir = new Map(); // kemiringan jalan di simpul: [xx, xz, zz, xy, zy]
      D.roads.forEach((r) => r.chain.forEach((i, e) => { cnt.set(i, (cnt.get(i) || 0) + 1); wOf.set(i, Math.max(wOf.get(i) || 0, r.w)); let q = mir.get(i); if (!q) mir.set(i, (q = [0, 0, 0, 0, 0])); [e - 1, e + 1].forEach((k) => { if (k < 0 || k >= r.chain.length) return; const a = P[i], b = P[r.chain[k]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = (b[0] - a[0]) / l, z = (b[2] - a[2]) / l, y = (b[1] - a[1]) / l; q[0] += x * x; q[1] += x * z; q[2] += z * z; q[3] += x * y; q[4] += z * y; }); }));
      const jn = [...cnt.entries()].filter(([i, c]) => c >= 2 && !Nyata.Dieng.onPlate(P[i][0], P[i][2])).map(([i]) => i);
      this._tiled(scene, new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2),
        asph0, jn.length,
        (k, m) => { const p = P[jn[k]], r = wOf.get(jn[k]) / 2 + 0.6; const q = mir.get(jn[k]), a = q[0] + 0.02, b = q[1], c = q[2] + 0.02, d = a * c - b * b, gx = U.clamp((q[3] * c - q[4] * b) / d, -0.2, 0.2), gz = U.clamp((q[4] * a - q[3] * b) / d, -0.2, 0.2); m.set(r, 0, 0, p[0], gx * r, 1, gz * r, p[1] + 0.085, 0, 0, r, p[2], 0, 0, 0, 1); }, // tambalan ikut miring bersama jalan
        { receive: shadows, lantai: true });
    }
    yield;
    // jalan kampung / jalan lain
    {
      const km = Nyata.asphalt(false, tint.clone().multiplyScalar(1.12)), S = this.TILE, cells = new Map(); km.polygonOffset = true; km.polygonOffsetFactor = -1; // jalan kampung: tanpa marka
      const kb = Nyata.asphalt(true, tint.clone().multiplyScalar(1.04)); kb.polygonOffset = true; kb.polygonOffsetFactor = -2; // jalan besar: bermarka
      this._petakCroads = function* (dari) { cells.clear(); for (let i = dari; i < D.croads.length; i++) { const r = D.croads[i], p = r.p; for (let k = 0; k + 5 < p.length; k += 3) { const key = Math.floor(p[k] / S) * 100003 + Math.floor(p[k + 2] / S); let L = cells.get(key); if (!L) cells.set(key, (L = { x: p[k], z: p[k + 2], a: [] })); L.a.push(i, k / 3); } if (dari && i % 500 === 0) yield; }
        for (const L of cells.values()) { const A = Int32Array.from(L.a), s = this._petak(L.x, L.z), j = [Math.floor(L.x / S), Math.floor(L.z / S)]; s.jadi = false; s.jobs.push(() => { const a = [], b = []; for (let e = 0; e < A.length; e += 2) (D.croads[A[e]].w >= 7 ? b : a).push(A[e], A[e + 1]); if (a.length) buat(a, km); if (b.length) buat(b, kb); }); if (D.real) s.jobs.push(() => Nyata.Kota.jalan(A, j[0], j[1])); } };
      const buat = (A, bahan) => {
        const pos = [], uv = [], idx = []; let li = -1, lk = -2;
        const titik = (r, p, k, v) => { const n = p.length / 3, hw = r.w / 2, a = Math.max(0, k - 1) * 3, b = Math.min(n - 1, k + 1) * 3, c = k * 3; let tx = p[b] - p[a], tz = p[b + 2] - p[a + 2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; pos.push(p[c] - tz * hw, p[c + 1], p[c + 2] + tx * hw, p[c] + tz * hw, p[c + 1], p[c + 2] - tx * hw); uv.push(0, v / 9, 1, v / 9); };
        let v = 0;
        for (let e = 0; e < A.length; e += 2) {
          const r = D.croads[A[e]], k = A[e + 1], p = r.p, l = (q) => Math.hypot(p[q * 3 + 3] - p[q * 3], p[q * 3 + 5] - p[q * 3 + 2]);
          if (A[e] !== li || k !== lk + 1) { v = 0; for (let q = 0; q < k; q++) v += l(q); titik(r, p, k, v); }
          v += l(k); titik(r, p, k + 1, v); li = A[e]; lk = k;
          if (Nyata.Tidar.dalam((p[k * 3] + p[k * 3 + 3]) / 2, (p[k * 3 + 2] + p[k * 3 + 5]) / 2, 0)) continue; // aspalnya dibuat sendiri (js/malang-tidar.js)
          const q = pos.length / 3 - 4; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, bahan); m.receiveShadow = shadows; this._addTile(m, { ground: true });
      };
      yield* this._petakCroads(0);
    }

    yield;
    // ---- rumah & gedung (instanced, jendela menyala di malam/senja)
    {
      const F = this.bld;
      const win = (() => {
        const c = Tex.canvas(64, 64), e = Tex.canvas(64, 64), g = c.getContext('2d'), ge = e.getContext('2d');
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
        ge.fillStyle = '#000'; ge.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
          const x = 6 + i * 20, y = 8 + j * 30;
          g.fillStyle = '#5d6670'; g.fillRect(x, y, 12, 16);
          ge.fillStyle = Math.random() < 0.55 ? '#ffcf86' : '#1a1408'; ge.fillRect(x, y, 12, 16);
        }
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 60, 64, 4);
        return { map: Tex.make(c), emi: Tex.make(e) };
      })();
      const side = new THREE.MeshStandardMaterial({ map: win.map, emissiveMap: win.emi, emissive: 0xffffff, emissiveIntensity: night ? 0.6 : dusk ? 0.35 : 0, roughness: 0.85, color: new THREE.Color(dark, dark, dark) });
      const roof = new THREE.MeshStandardMaterial({ color: lin(D.real ? 0x8f8a80 : 0x9a5a3c).multiplyScalar(dark), roughness: 0.9 });
      if (D.real) { this._bays(side, 3.6, 3.4); const f = Nyata.facade(); [f.map, f.emi].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = quality === 'low' ? 1 : 8; }); side.map = f.map; side.emissiveMap = f.emi; }
      // kotak dengan 2 grup saja (dinding, atap datar) → 2 draw call per petak, bukan 6
      const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
      {
        const I = geo.index.array, walls = [], top = [];
        geo.groups.forEach((gr) => { for (let i = gr.start; i < gr.start + gr.count; i++) (gr.materialIndex === 2 ? top : walls).push(I[i]); });
        geo.setIndex(walls.concat(top)); geo.clearGroups();
        if (D.real) { // warna atap disimpan di titik → dinding + atap cukup 1 perintah gambar per petak
          const n = geo.attributes.position.count, vc = new Float32Array(n * 3).fill(1), rc = lin(0x8f8a80);
          top.forEach((i) => { vc[i * 3] = rc.r; vc[i * 3 + 1] = rc.g; vc[i * 3 + 2] = rc.b; });
          geo.setAttribute('color', new THREE.BufferAttribute(vc, 3)); side.vertexColors = true;
          geo.userData.walls = walls;
        } else { geo.addGroup(0, walls.length, 0); geo.addGroup(walls.length, top.length, 1); }
      }
      const HOUSE = [0xd9d3c4, 0xc4b594, 0xb4bcbd, 0xd6bfa6, 0xa9b09b, 0xc9bdb8].map(lin);
      const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      const sk = D.real ? 3 : 1; // pondasi masuk ke tanah miring
      const dinding = (k, m, c) => {
        const b = k * 9; q.setFromAxisAngle(Y, F[b + 6]); s.set(F[b + 3], F[b + 5] + sk, F[b + 4]); p.set(F[b], F[b + 1] - sk, F[b + 2]);
        m.compose(p, q, s); c.copy(Nyata.Kota.on ? Nyata.Kota.warna(k) : HOUSE[F[b + 7]] || HOUSE[0]);
      };
      // atap genteng limasan untuk rumah (≤ 10 m); gedung tinggi tetap beratap datar
      const rumah = (k) => { const b = k * 9, h = F[b + 5]; return D.real ? h <= 8 && F[b + 3] * F[b + 4] < 420 && (!F[b + 8] || h < 5) : h <= 10; };
      const rg = Nyata.Kota.atapGeo(); Nyata.Kota.genteng = rumah;
      const TILE = [0xffe4d4, 0xe0c0b0, 0xffd8c0, 0xb8a49a, 0xf0c8b4, 0x9c9ea2].map(lin), gt = Nyata.klon('genteng', 'atap', 20, 3);
      const rm = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9, flatShading: true, color: new THREE.Color(dark, dark, dark) });
      const atap = (k, m, c) => {
        const b = k * 9, w = F[b + 3], d = F[b + 4], rh = U.clamp(Math.min(w, d) * 0.32, 1.4, 3.6);
        const lp = d > w; q.setFromAxisAngle(Y, F[b + 6] + (lp ? Math.PI / 2 : 0)); s.set((lp ? d : w) * 1.12, rh, (lp ? w : d) * 1.12); p.set(F[b], F[b + 1] + F[b + 5], F[b + 2]); // nok sejajar sisi panjang
        m.compose(p, q, s); c.copy(TILE[(k * 7 + F[b + 7]) % TILE.length]);
      };
      // dipakai lagi oleh tambahJauh; petak yang sudah jadi dibuka kembali supaya pekerjaan barunya ikut dikerjakan
      const petakDi = (key) => { const [i, j] = key.split(',').map(Number), s = this._petak((i + 0.5) * this.TILE, (j + 0.5) * this.TILE); s.jadi = false; return s.jobs; };
      this._petakDi = petakDi;
      this._isiPetak = [(L, key) => { petakDi(key).push(
        (sec) => { let n = 0; for (let e = 0; e < L.length; e++) if (this.keepB(L[e])) n++; const K = (sec.data.K = new Uint32Array(n)); n = 0; for (let e = 0; e < L.length; e++) if (this._keep[L[e]] === 1) K[n++] = L[e]; },
        (sec) => this._inst(geo, D.real ? side : [side, roof], sec.data.K, dinding, { color: true, cast: shadows, receive: shadows }),
        (sec) => this._inst(rg, rm, sec.data.K.filter(rumah), atap, { color: true, cast: shadows })); }];
      World.buildingMats = [side];
      if (D.real) Nyata.Kota.mulai(this, scene, dark, shadows, night); // muka bangunan, pagar, halaman, tanaman
      if (D.real) this._realCity(scene, { F, geo, side, roof, dark, night, dusk, shadows, quality, lin, HOUSE });
      this.bldTile.forEach((L, key) => this._isiPetak.forEach((f) => f(L, key)));
    }

    yield;
    // ---- pohon
    {
      const Tr = D.trees.filter((t) => t.taman || (t[0] > this.bounds.x0 + 330 && !this._cleared(t[0], t[2], 0))), palms = Tr.filter((t) => t[3]), rest = Tr.filter((t) => !t[3]);
      Nyata.trees(this, scene, rest, dark, shadows);
      if (palms.length) Nyata.palms(this, scene, palms, dark, shadows);
    }

    yield;
    // ---- lampu jalan di jalan utama (+ genangan cahaya saat senja/malam)
    this._streetLights(scene, T, night, dusk);
    Nyata.wires(this, scene, dark, shadows); if (Nyata.Kota.on) Nyata.Kota.peneduh(); yield;
    Nyata.Cyber.build(this, scene, dark, shadows, night); yield;
    Nyata.Dieng.build(this, scene, dark, shadows, night, tint); yield;
    Nyata.Langsep.build(this, scene, dark, shadows, night, tint); yield;
    Nyata.Ijen.build(this, scene, dark, shadows, night, tint); yield; Nyata.Balapan.build(this, scene, dark, shadows, night, tint); yield; Nyata.Kawi.build(this, scene, dark, shadows, night, tint); yield; Nyata.KawiT.build(this, scene, dark, shadows, night, tint); yield; Nyata.Hakim.build(this, scene, dark, shadows, night, tint); yield; Nyata.Merdeka.build(this, scene, dark, shadows, night, tint); yield; Nyata.Kayutangan.build(this, scene, dark, shadows, night, tint); yield; Nyata.Tidar.build(this, scene, dark, shadows, night, tint); yield; Nyata.TokoIT.build(this, scene, dark, shadows, night, tint); yield; yield* Nyata.Suhat.build(this, scene, dark, shadows, night); yield;

    yield;
    // ---- landmark (sementara kotak + papan nama; detail menyusul dari foto)
    this._landmarks(scene, T, night, dark, shadows);

    yield;
    // ---- tugu hijau (bundaran Jl. Bandung) & taman Simpang Balapan & Ijen Computer (dari foto)
    if (this.tugu) this._dekat(this.tugu.x, this.tugu.z, 480, () => this._tuguBalapan(scene, dark, shadows, night));
    if (this.balapan && !Nyata.Balapan.on) this._dekat(this.balapan.x, this.balapan.z, 480, () => this._tamanBalapan(scene, dark, shadows, night));
    if (this.ijen) this._dekat(this.ijen.ic.x, this.ijen.ic.z, 480, () => this._ijenComputer(scene, dark, shadows, night));
    this._dekat(this.ALUN.x, this.ALUN.z, 560, () => this._alunAlun(scene, dark, shadows, night));

    yield;
    // ---- batas peta
    this._pagarBatas = () => { const Bn = this.bounds;
    World.addWall(Bn.x0 - 5, Bn.z0 - 5, Bn.x1 + 5, Bn.z0 + 40);
    World.addWall(Bn.x0 - 5, Bn.z1 - 40, Bn.x1 + 5, Bn.z1 + 5);
    World.addWall(Bn.x0 - 5, Bn.z0 - 5, Bn.x0 + 40, Bn.z1 + 5);
    World.addWall(Bn.x1 - 40, Bn.z0 - 5, Bn.x1 + 5, Bn.z1 + 5); this._batas = World.walls.slice(-4); }; this._pagarBatas();

    World.metalMat = new THREE.MeshStandardMaterial({ color: 0x3a3a44, roughness: 0.5, metalness: 0.7, envMap: World.envMap, envMapIntensity: 0.5 });
    World.natureMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    World.barrierGroup = new THREE.Group();
    scene.add(World.barrierGroup);
    // pegunungan di cakrawala (Arjuno, Kawi, Semeru…) ikut kamera
    this.mount = World._mountains(scene, T, 0, 0, 2500);
    World.mountFollow = this.mount;
    if (World.far < 2500) this.mount.scale.setScalar((World.far * 0.94) / 2500); // kualitas Rendah: masuk ke dalam camera.far
    scene.fog = new THREE.Fog(T.fog, 100, 300);
    if (World.T.beams && quality !== 'low') { this.lampuKota = new THREE.PointLight(0xffe2b0, 0, 60, 2); this._tl = null; scene.add(this.lampuKota); }
    yield;
    this._collectMarks(scene);
    this.setView(Game.settings.view);
    if (quality === 'low') this._cheapMats();
    yield;
    this._mapCanvas();
  },

  // jendela berukuran nyata: tekstur diulang tiap bw meter × bh meter sesuai ukuran tiap bangunan
  _bays(mat, bw, bh, win) {
    if (win) {
      [win.map, win.emi].forEach((t, k) => {
        const c = t.image, g = c.getContext('2d'); // 2×2 bukaan supaya nyala lampu tidak seragam
        g.fillStyle = k ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          const x = i * 32 + 8, y = j * 32 + 7, on = (i + j) % 2;
          if (!k) { g.fillStyle = '#d9d6cf'; g.fillRect(x - 2, y - 2, 20, 20); }
          g.fillStyle = k ? (on ? '#ffcf86' : '#120d05') : '#4d5862'; g.fillRect(x, y, 16, 16);
          if (!k) { g.fillStyle = '#c9c6bf'; g.fillRect(x + 7, y, 2, 16); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(i * 32, j * 32 + 30, 32, 2); }
        }
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
      });
    }
    const k = win || bw < 5 ? 0.5 : 1; // satu tekstur dinding memuat 2×2 bukaan
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_INSTANCING
        float bLen = abs(normal.x) > 0.5 ? length(instanceMatrix[2].xyz) : length(instanceMatrix[0].xyz);
        vUv = vec2(uv.x * max(1.0, floor(bLen / ${bw.toFixed(2)} + 0.5)), uv.y * max(1.0, floor(length(instanceMatrix[1].xyz) / ${bh.toFixed(2)} + 0.3))) * ${k.toFixed(2)};
        if (abs(normal.y) > 0.5) vUv = vec2(0.01, 0.97); // atap: bagian tekstur yang polos
      #endif`);
    };
    mat.customProgramCacheKey = () => 'bays' + bw + bh + k;
  },
  _realCity(scene, o) {
    const { F, geo, side, roof, dark, night, dusk, shadows, quality, lin, HOUSE } = o, Q = this.D.real;
    const pm = new THREE.MeshStandardMaterial({ map: side.map, emissiveMap: side.emissiveMap, emissive: 0xffffff, emissiveIntensity: side.emissiveIntensity, roughness: 0.85, color: side.color, vertexColors: true, side: THREE.DoubleSide });
    const rm = roof.clone(); rm.side = THREE.DoubleSide;
    // ---- bangunan berdenah tak beraturan (kampus, mal, masjid, sekolah): dinding mengikuti denah asli
    const put = (pos, mat, uv, col, cast) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      const im = new THREE.Mesh(g, mat); im.castShadow = !!cast; im.receiveShadow = shadows;
      this._addTile(im, { cast });
    };
    const denah = (C, n) => {
      const q = Q.polys[n], y0 = q[0] - 3, y1 = q[0] + q[1], pts = [], col = Nyata.Kota.on ? Nyata.Kota.warna(900000 + n) : HOUSE[n % 6];
      for (let i = 3; i < q.length; i += 2) pts.push(new THREE.Vector2(q[i] / 10, q[i + 1] / 10));
      const V = Math.max(1, Math.round((y1 - y0) / 3.4)) / 2;
      pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length], L = Math.max(1, Math.round(a.distanceTo(b) / 3.6)) / 2;
        C.p.push(a.x, y0, a.y, a.x, y1, a.y, b.x, y1, b.y, a.x, y0, a.y, b.x, y1, b.y, b.x, y0, b.y);
        C.u.push(0, 0, 0, V, L, V, 0, 0, L, V, L, 0);
        for (let k = 0; k < 6; k++) C.c.push(col.r, col.g, col.b);
      });
      THREE.ShapeUtils.triangulateShape(pts, []).forEach((f) => f.forEach((i) => C.rp.push(pts[i].x, y1, pts[i].y)));
    };
    { const cells = new Map(), S = this.TILE; Q.polys.forEach((q, n) => { if (q.skip) return; const x = q[3] / 10, z = q[4] / 10, key = Math.floor(x / S) + ',' + Math.floor(z / S); let L = cells.get(key); if (!L) cells.set(key, (L = { x, z, n: [] })); L.n.push(n); });
      this._denah = (L) => { const s = this._petak(L.x, L.z); s.jadi = false; s.jobs.push(() => { const C = { p: [], u: [], c: [], rp: [] }; L.n.forEach((n) => denah(C, n)); put(C.p, pm, C.u, C.c, shadows); put(C.rp, rm, null, null, false); }, () => Nyata.Kota.on && Nyata.Kota.petakDenah(L.n)); }; cells.forEach(this._denah); }
    // ---- sungai & rel kereta: pita mengikuti tanah (di bawah aspal saat menyeberang jalan)
    const ribbon = (list, mat, lift) => { const pos = []; list.forEach(([w, a]) => {
      const n = a.length / 2, at = (i) => {
        const x = a[i * 2], z = a[i * 2 + 1], i0 = Math.max(0, i - 1) * 2, i1 = Math.min(n - 1, i + 1) * 2;
        let tx = a[i1] - a[i0], tz = a[i1 + 1] - a[i0 + 1]; const L = Math.hypot(tx, tz) || 1; tx *= w / 2 / L; tz *= w / 2 / L;
        const e = (px, pz) => [px, this.terrainH(px, pz) + (this.surface(px, pz).seg ? -0.6 : lift), pz];
        return [e(x - tz, z + tx), e(x + tz, z - tx)];
      };
      for (let i = 0; i + 1 < n; i++) { const [p, q] = at(i), [r, s] = at(i + 1); pos.push(...p, ...r, ...q, ...q, ...r, ...s); }
    });
      if (!pos.length) return;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = shadows; this._chunk(scene, m, 0);
    };
    this._bahanAir = [];
    ribbon(Nyata.Suhat.potong(Q.water), this._bahanAir[0] = new THREE.MeshStandardMaterial({ color: lin(0x5c6a4c).multiplyScalar(dark), roughness: 0.15, metalness: 0.3, envMap: World.envMap, envMapIntensity: 0.6, side: THREE.DoubleSide }), 0.12);
    ribbon(Q.rail, this._bahanAir[1] = new THREE.MeshStandardMaterial({ color: lin(0x5a5048).multiplyScalar(dark), roughness: 1, side: THREE.DoubleSide }), 0.1);
    // ---- papan nama tempat asli (nama dari OpenStreetMap)
    if (window.GAME_CONFIG && GAME_CONFIG.REAL_SIGNS === false) return;
    const SG = Q.signs.filter((s) => !this._cleared(s[0], s[2], 0)).slice(0, quality === 'low' ? 320 : 640), COL = [['#b8232a', '#fff'], ['#1f4fa8', '#fff'], ['#f4f1e6', '#1d2a3a'], ['#17794a', '#fff'], ['#f2c12e', '#2a1a10'], ['#20242b', '#ffd98a']];
    // gambar tulisan dibuat per petak, hanya untuk papan di sekitar pemain
    const papan = (N) => {
      let H = 32; while (H < Math.ceil(N.length / 2) * 32) H *= 2;
      const c = Tex.canvas(1024, H), g = c.getContext('2d'), pos = [], uv = [];
      g.textAlign = 'center'; g.textBaseline = 'middle';
      N.forEach((n, i) => {
        const s = SG[n], x = (i % 2) * 512, y = Math.floor(i / 2) * 32, k = COL[(s[5].length * 7 + n) % 6];
        g.fillStyle = k[0]; g.fillRect(x, y, 512, 32); g.fillStyle = k[1]; g.font = 'bold 25px Arial'; g.fillText(s[5], x + 256, y + 17, 490);
        const w = Math.max(3, s[4]) / 2, h = w / 9 + 0.12, cx = Math.cos(s[3]) * w, cz = -Math.sin(s[3]) * w, ox = Math.sin(s[3]) * 0.12, oz = Math.cos(s[3]) * 0.12;
        const P = [[s[0] - cx + ox, s[1] - h, s[2] - cz + oz], [s[0] + cx + ox, s[1] - h, s[2] + cz + oz], [s[0] + cx + ox, s[1] + h, s[2] + cz + oz], [s[0] - cx + ox, s[1] + h, s[2] - cz + oz]];
        const u0 = x / 1024, u1 = (x + 512) / 1024, v1 = 1 - y / H, v0 = 1 - (y + 32) / H, T = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        [0, 1, 2, 0, 2, 3].forEach((j) => { pos.push(...P[j]); uv.push(...T[j]); });
      });
      const t = Tex.make(c); t.anisotropy = quality === 'low' ? 1 : 4; t.milik = true;
      const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: night ? 0.8 : dusk ? 0.35 : 0, color: new THREE.Color(dark, dark, dark), roughness: 0.6 }); m.milik = true;
      put(pos, m, uv, null, false);
    };
    { const cells = new Map(), S = this.TILE; SG.forEach((s, n) => { const key = Math.floor(s[0] / S) + ',' + Math.floor(s[2] / S); let L = cells.get(key); if (!L) cells.set(key, (L = { x: s[0], z: s[2], n: [] })); L.n.push(n); }); cells.forEach((L) => this._petak(L.x, L.z).jobs.push(() => papan(L.n))); }
  },

  // pembagian petak & pemuatan bertahap: js/malang-muat.js

  _streetLights(scene, T, night, dusk) {
    const D = this.D, P = D.pts, spots = [];
    D.roads.forEach((r) => {
      if (r.stub || r.hid || r.bal || r.jbt || r.w < 6) return;
      const ch = r.chain;
      let acc = 17, side = 1;
      for (let k = 1; k < ch.length - 1; k++) {
        const a = P[ch[k - 1]], p = P[ch[k]];
        acc += Math.hypot(p[0] - a[0], p[2] - a[2]);
        if (acc < 34) continue;
        acc = 0; side = -side;
        const b = P[ch[k + 1]];
        if (Nyata.Dieng.onPlate(p[0], p[2])) continue;
        let tx = b[0] - a[0], tz = b[2] - a[2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const ls = { k, ch, p, tx, tz, nx: -tz * side, nz: tx * side, hw: r.w / 2 };
        if (Nyata.Balapan.dalam(p[0] + ls.nx * (ls.hw + 0.9), p[2] + ls.nz * (ls.hw + 0.9), 1)) { ls.nx = -ls.nx; ls.nz = -ls.nz; if (Nyata.Balapan.dalam(p[0] + ls.nx * (ls.hw + 0.9), p[2] + ls.nz * (ls.hw + 0.9), 1)) continue; } // jangan berdiri di pelataran aspal
        const hal = (q) => this._otherRoad(p[0] + q.nx * (q.hw + 0.9), p[2] + q.nz * (q.hw + 0.9), r); if (hal(ls)) { ls.nx = -ls.nx; ls.nz = -ls.nz; if (hal(ls)) continue; } // jangan berdiri di jalan lain
        if (Nyata.TokoIT.depan(p[0] + ls.nx * (ls.hw + 0.9), p[2] + ls.nz * (ls.hw + 0.9))) { acc = 30; side = -side; continue; }
        if (r.mrd && Nyata.Merdeka.cut(p[0] + ls.nx * (ls.hw + 0.9), p[2] + ls.nz * (ls.hw + 0.9))) { ls.nx = -ls.nx; ls.nz = -ls.nz; } // lajur lambat Jl. Merdeka Utara
        spots.push(ls);
      }
    });
    const n = spots.length;
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    const base = (s) => [s.p[0] + s.nx * (s.hw + 0.9), s.p[1] - 0.3, s.p[2] + s.nz * (s.hw + 0.9)];
    this._tiled(scene, new THREE.CylinderGeometry(0.09, 0.13, 8, 6).translate(0, 4, 0), World.metalMat || new THREE.MeshStandardMaterial({ color: 0x55565c, roughness: 0.6, metalness: 0.5 }), n,
      (i, m) => { const [x, y, z] = base(spots[i]); m.makeTranslation(x, y, z); }, { cast: this.shadows, max: 450, roboh: 0.3 });
    spots.forEach((s) => { const b = base(s); s.b = this.batang(b[0], b[2], 0.13, 'tiang', 'lampu'); });
    this._tiled(scene, new THREE.BoxGeometry(0.35, 0.16, 1.6), new THREE.MeshBasicMaterial({ color: night || dusk ? 0xfff0c8 : 0xcfd3d8 }), n, (i, m) => {
      const s = spots[i], [x, y, z] = base(s);
      q.setFromAxisAngle(Y, Math.atan2(s.nx, s.nz));
      m.compose(v.set(x - s.nx * 0.8, y + 8, z - s.nz * 0.8), q, one);
    }, { roboh: 0.95 });
    const pools = [], pidx = [], puv = [];
    spots.forEach((s) => {
      // genangan cahaya: segi-empat tepat di atas pita jalan (ikut tanjakan)
      if (s.k >= 2 && s.k < s.ch.length - 2) {
        const a = P[s.ch[s.k - 2]], b = P[s.ch[s.k + 2]], cOff = s.hw * 0.35, w = s.hw * 0.6;
        const base = pools.length / 3;
        [[a, -1], [a, 1], [b, -1], [b, 1]].forEach(([pt, sd]) => {
          const off = cOff + sd * w;
          pools.push(pt[0] + s.nx * off, pt[1] + 0.12, pt[2] + s.nz * off);
        });
        puv.push(0, 0, 1, 0, 0, 1, 1, 1);
        if (s.b) { s.b.kolam = pidx.length; }
        pidx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    });
    if (T.pools > 0 && pools.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pools, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(puv, 2));
      g.setIndex(pidx);
      const mat = new THREE.MeshBasicMaterial({
        map: Tex.radial('rgba(255,210,150,0.6)', 'rgba(0,0,0,0)'), transparent: true, color: new THREE.Color(T.pools, T.pools, T.pools),
        blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
      });
      const pm = new THREE.Mesh(g, mat);
      pm.renderOrder = 1;
      scene.add(pm); this._kolam = g.index;
    }
  },
  // genangan cahaya lampu jalan b padam (false) / menyala lagi (true)
  kolam(b, nyala) {
    const I = this._kolam; if (!I) return; const A = I.array, k = b.kolam, a = A[k];
    if (nyala) [0, 2, 1, 1, 2, 3].forEach((e, i) => { A[k + i] = a + e; }); else A.fill(a, k, k + 6);
    I.needsUpdate = true;
  },

  _landmarks(scene, T, night, dark, shadows) {
    const D = this.D;
    const sign = (text, col) => {
      const c = Tex.canvas(512, 96), g = c.getContext('2d');
      g.fillStyle = '#111318'; g.fillRect(0, 0, 512, 96);
      g.fillStyle = col; g.fillRect(0, 0, 512, 8); g.fillRect(0, 88, 512, 8);
      g.fillStyle = '#ffffff'; g.font = 'bold 44px Rajdhani, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 256, 50, 490);
      return Tex.make(c);
    };
    const built = [];
    D.landmarks.forEach((l) => {
      if (l.custom) return; // landmark detail digambar terpisah
      const grp = new THREE.Group();
      const col = l.kind === 'mall' ? 0x8a5cc8 : 0x2f6fd0;
      const body = new THREE.Mesh(new THREE.BoxGeometry(l.w, l.h + 2, l.d).translate(0, (l.h + 2) / 2 - 2, 0),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(col).convertSRGBToLinear().multiplyScalar(dark), roughness: 0.6, metalness: 0.1, envMap: World.envMap, envMapIntensity: 0.3 }));
      body.castShadow = body.receiveShadow = shadows;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(l.w * 0.8, 3), new THREE.MeshStandardMaterial({ color: 0x223040, emissive: 0xffe2a8, emissiveIntensity: night ? 0.7 : 0.12, roughness: 0.15, metalness: 0.6, envMap: World.envMap }));
      glass.position.set(0, 1.7, l.d / 2 + 0.05);
      const tex = sign(l.name.replace(' (masuk gang)', ''), l.approx ? '#ffb35c' : '#4fcf92');
      const board = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(l.w * 0.95, 18), Math.min(l.w * 0.95, 18) * 96 / 512),
        new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(night ? 1.6 : 1, night ? 1.6 : 1, night ? 1.6 : 1) }));
      board.position.set(0, Math.min(l.h - 1.5, 6.5), l.d / 2 + 0.08);
      grp.add(body, glass, board);
      // tiang papan nama tinggi di tepi jalan (terlihat dari jauh)
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.5, 11, 0.5).translate(0, 5.5, 0), World.metalMat || new THREE.MeshStandardMaterial({ color: 0x444444 }));
      const tb = new THREE.Mesh(new THREE.PlaneGeometry(7, 7 * 96 / 512), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, color: new THREE.Color(night ? 1.6 : 1, night ? 1.6 : 1, night ? 1.6 : 1) }));
      tb.position.set(0, 10.4, 0);
      const pg = new THREE.Group(); pg.add(pole, tb);
      pg.position.set(l.w / 2 + 1.5, 0, l.d / 2 + 3);
      grp.add(pg);
      grp.position.set(l.x, l.y, l.z); grp.rotation.y = l.rot;
      scene.add(grp);
      built.push({ l, grp, body, glass, board });
    });
    this._landmarkModels(built, dark, shadows, night);
  },

  // Gedung toko & mall model Blender (models/ruko.glb, models/mall.glb) menggantikan kotak polos.
  // Papan nama tetap dari kode (nama toko asli). Bila model gagal dimuat, kotak polos tetap dipakai.
  LM_MODELS: {
    shop: { url: 'models/ruko.glb', W: 22, D: 14, H: 16, sign: (l, sy) => ({ y: 6.2 * sy, z: l.d / 2 + 0.2, w: Math.min(l.w * 0.8, 17) }) },
    mall: { url: 'models/mall.glb', W: 60, D: 40, H: 22, sign: (l, sy) => ({ y: 6.1 * sy, z: l.d / 2 + 7.15 * (l.d / 40), w: 18 }) },
  },
  _landmarkModels(built, dark, shadows, night) {
    if (!built.length) return;
    const ACC = [0x2f6fd0, 0xd8432f, 0x1f9a6a, 0xe0a020, 0x7a3fc8, 0x16a3c0, 0xc8306e, 0x3a4a5c];
    const place = (b, src, spec) => {
      const { l, grp } = b;
      const sx = l.w / spec.W, sz = l.d / spec.D, sy = l.h / spec.H;
      // warna aksen tiap toko berbeda (tetap sama tiap kali main: dari nama toko)
      let hsh = 0; for (const ch of l.name) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
      const m = GLB.prep(src, { dark, night, shadows, acc: l.kind === 'mall' ? 0x8a5cc8 : ACC[hsh % ACC.length] });
      m.scale.set(sx, sy, sz);
      grp.add(m);
      // kotak polos diganti: sisakan alas (menutup tanah miring) & pindahkan papan nama ke bidang papan di model
      const k = 2.2 / (l.h + 2); // alas setinggi 2,2 m: puncaknya 10 cm di atas tanah, sisanya terbenam
      b.body.scale.y = k; b.body.position.y = 0.1 - k * l.h;
      grp.remove(b.glass);
      const s = spec.sign(l, sy);
      b.board.position.set(0, s.y, s.z);
      b.board.scale.setScalar(s.w / b.board.geometry.parameters.width);
    };
    ['shop', 'mall'].forEach((kind) => {
      const list = built.filter((b) => (b.l.kind === 'mall' ? 'mall' : 'shop') === kind);
      list.forEach((b) => this._dekat(b.l.x, b.l.z, 450, () => GLB.load(this.LM_MODELS[kind].url, (src) => place(b, src, this.LM_MODELS[kind]))));
    });
  },

  // Tugu di tengah Bundaran Simpang Balapan: pulau bergaris hitam-putih, pilar kecil hijau-putih,
  // tangga piramida, tiang putih, kepala kubus hijau & ornamen berlian di puncak
  _tuguBalapan(scene, dark, shadows, night) {
    const { x, z, R } = this.tugu;
    // pulau di atas tanah tertinggi di bawahnya (tanah di pojok simpang ini sedikit lebih tinggi dari jalan)
    let top = this.tugu.y0;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; for (const rr of [0, R * 0.5, R]) top = Math.max(top, this.terrainH(x + Math.cos(a) * rr, z + Math.sin(a) * rr) + 0.06); }
    this.tugu.y0 = top;
    const y0 = this.tugu.y0; // tinggi jalan di sekitar pulau
    (this.pads || []).forEach((pd) => {
      const cg = new THREE.CircleGeometry(pd.r, 48, 0, Math.PI * 2).rotateX(-Math.PI / 2);
      // permukaan pelataran mengikuti tanah (selalu di atasnya), rata di dekat pulau
      const ps = cg.attributes.position;
      for (let k = 0; k < ps.count; k++) { const vx = pd.x + ps.getX(k), vz = pd.z + ps.getZ(k); ps.setY(k, Math.max(pd.y, this.terrainH(vx, vz) + 0.06) - pd.y); }
      cg.computeVertexNormals();
      const disc = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: new THREE.Color(0x3b3d42).convertSRGBToLinear().multiplyScalar(dark), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: 1 }));
      disc.position.set(pd.x, pd.y - 0.005, pd.z); disc.receiveShadow = shadows; scene.add(disc);
      // marka putih melingkar di tepi pulau
      const mk = new THREE.Mesh(new THREE.RingGeometry(R + 0.35, R + 0.5, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdedede }));
      mk.position.set(pd.x, pd.y + 0.01, pd.z); scene.add(mk);
    });
    const g = new THREE.Group();
    g.position.set(x, y0 - 0.05, z);
    const lin = (h) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(dark);
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85 }, o));
    const cv = (w, h, fn) => { const c = Tex.canvas(w, h); fn(c.getContext('2d'), w, h); return Tex.make(c, true); };
    const noise = (g2, w, h, col, n, a) => { for (let k = 0; k < n; k++) { g2.fillStyle = col.replace('A', (Math.random() * a).toFixed(2)); const r = 2 + Math.random() * 10; g2.beginPath(); g2.arc(Math.random() * w, Math.random() * h, r, 0, 7); g2.fill(); } };
    const add = (m, cast = true) => { m.castShadow = shadows && cast; m.receiveShadow = shadows; g.add(m); return m; };

    // pembatas pulau: belang hitam-putih + bibir paving
    const stripe = cv(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#26282b' : '#e6e6e0'; c.fillRect(i * 32, 0, 32, h); } noise(c, w, h, 'rgba(90,110,80,A)', 60, 0.25); });
    stripe.repeat.set(Math.round(R * 0.9), 1);
    const pave = cv(128, 128, (c, w, h) => { c.fillStyle = '#b9b6ad'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,60,60,0.35)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } noise(c, w, h, 'rgba(70,90,60,A)', 40, 0.3); });
    pave.repeat.set(R / 2, R / 2);
    add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.45, 64, 1, true).translate(0, 0.225, 0), std({ map: stripe, color: new THREE.Color(dark, dark, dark), side: THREE.DoubleSide })), false);
    const paveRing = add(new THREE.Mesh(new THREE.RingGeometry(R - 1.5, R, 64), std({ map: pave, color: new THREE.Color(dark, dark, dark) })), false);
    paveRing.rotation.x = -Math.PI / 2; paveRing.position.y = 0.45;
    // bibir hijau & rumput
    add(new THREE.Mesh(new THREE.CylinderGeometry(R - 1.5, R - 1.5, 0.62, 64, 1, true).translate(0, 0.31, 0), std({ color: lin(0x6f9a5a), side: THREE.DoubleSide })), false);
    const grass = add(new THREE.Mesh(new THREE.CircleGeometry(R - 1.5, 64), std({ color: lin(0x6f7d45) })), false);
    grass.rotation.x = -Math.PI / 2; grass.position.y = 0.58;

    // pilar kecil hijau-putih dengan emblem berlian
    const emb = cv(64, 64, (c, w, h) => { c.fillStyle = '#e9ebe4'; c.fillRect(0, 0, w, h); noise(c, w, h, 'rgba(90,150,70,A)', 30, 0.5);
      c.fillStyle = '#4d8a3c'; c.beginPath(); c.moveTo(32, 14); c.lineTo(50, 32); c.lineTo(32, 50); c.lineTo(14, 32); c.closePath(); c.fill();
      c.fillStyle = '#e9ebe4'; c.beginPath(); c.arc(32, 32, 7, 0, 7); c.fill(); });
    const pm = std({ map: emb, color: new THREE.Color(dark, dark, dark) }), cap = std({ color: lin(0x5f9a48) });
    const nP = 8;
    for (let i = 0; i < nP; i++) {
      const a = (i / nP) * Math.PI * 2 + 0.2, r = R - 1.1;
      const p = add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.62), pm));
      p.position.set(Math.cos(a) * r, 0.58 + 0.42, Math.sin(a) * r); p.rotation.y = -a + Math.PI / 2;
      const c = add(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.74), cap));
      c.position.set(p.position.x, 1.06, p.position.z); c.rotation.y = p.rotation.y;
    }

    // bingkai segi enam putih rendah di sekeliling tangga
    const white = std({ color: lin(0xdedbd2) });
    const hexR = Math.min(4.4, R - 2.2);
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      const ax = Math.cos(a0) * hexR, az = Math.sin(a0) * hexR, bx = Math.cos(a1) * hexR, bz = Math.sin(a1) * hexR;
      const L = Math.hypot(bx - ax, bz - az);
      const m = add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.45, 0.22), white), false);
      m.position.set((ax + bx) / 2, 0.8, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax);
    }

    // tangga piramida (6 anak tangga) dengan tulisan prasasti samar
    const conc = cv(128, 64, (c, w, h) => { c.fillStyle = '#cfcbc0'; c.fillRect(0, 0, w, h); noise(c, w, h, 'rgba(80,80,70,A)', 50, 0.18);
      c.fillStyle = 'rgba(60,60,60,0.35)'; for (let k = 0; k < 6; k++) c.fillRect(10 + k * 19, 26, 12, 4); });
    const stepM = std({ map: conc, color: new THREE.Color(dark, dark, dark) });
    const base0 = Math.min(5.2, (hexR - 0.6) * 1.35), top0 = 1.4, nS = 7, sh = 0.32;
    for (let k = 0; k < nS; k++) {
      const wdt = base0 - (base0 - top0) * (k / (nS - 1));
      add(new THREE.Mesh(new THREE.BoxGeometry(wdt, sh, wdt).translate(0, sh / 2, 0), stepM)).position.y = 0.58 + k * sh;
    }
    const topY = 0.58 + nS * sh;

    // tiang putih bertekstur sambungan ubin
    const colH = 8.2;
    const tile = cv(64, 256, (c, w, h) => { c.fillStyle = '#e4e1d8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,115,100,0.5)'; c.lineWidth = 2;
      for (let yy = 0; yy < h; yy += 32) { c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy); c.stroke(); } c.beginPath(); c.moveTo(32, 0); c.lineTo(32, h); c.stroke(); noise(c, w, h, 'rgba(110,100,80,A)', 30, 0.15); });
    add(new THREE.Mesh(new THREE.BoxGeometry(0.95, colH, 0.95).translate(0, colH / 2, 0), std({ map: tile, color: new THREE.Color(dark, dark, dark) }))).position.y = topY;

    // kepala kubus hijau (lapuk) dengan bagian bawah miring
    const moss = cv(128, 128, (c, w, h) => { c.fillStyle = '#5f9a45'; c.fillRect(0, 0, w, h); noise(c, w, h, 'rgba(225,230,215,A)', 70, 0.55); noise(c, w, h, 'rgba(40,80,30,A)', 40, 0.4); });
    const greenM = std({ map: moss, color: new THREE.Color(dark, dark, dark), roughness: 0.9 });
    const hy = topY + colH;
    const bevel = add(new THREE.Mesh(new THREE.CylinderGeometry(1.13, 0.68, 0.4, 4, 1).rotateY(Math.PI / 4), greenM));
    bevel.position.y = hy + 0.2;
    const head = add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.45, 1.6), greenM));
    head.position.y = hy + 0.4 + 0.72;
    const headTop = hy + 0.4 + 1.45;

    // penyangga kecil + ornamen berlian hijau di puncak
    const rod = std({ color: lin(0x3f6e35), metalness: 0.4, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const r = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 5), rod), false);
      r.position.set(Math.cos(a) * 0.22, headTop + 0.45, Math.sin(a) * 0.22); r.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    }
    const dia = std({ color: lin(0x4f8c42), roughness: 0.6, flatShading: true });
    const up = add(new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.95, 4), dia));
    up.position.y = headTop + 0.95 + 0.47; up.rotation.y = Math.PI / 4;
    const dn = add(new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.35, 4).rotateX(Math.PI), dia));
    dn.position.y = headTop + 0.95 - 0.17; dn.rotation.y = Math.PI / 4;

    // tanaman: yucca/palem kecil & semak puring
    const leafM = std({ color: lin(0x3f7a3a), flatShading: true }), trunkM = std({ color: lin(0x7a6a52) });
    const bushCols = [0x4d7f36, 0x8a5a2a, 0x6c8f3a, 0x9a3a2a].map(lin);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 10; i++) {
      const a = rnd() * Math.PI * 2, r = hexR + 0.6 + rnd() * Math.max(0.3, R - hexR - 2.6);
      const px = Math.cos(a) * r, pz = Math.sin(a) * r;
      if (i % 3 === 0) {
        const hh = 1.2 + rnd() * 1.6;
        add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, hh, 5).translate(0, hh / 2, 0), trunkM)).position.set(px, 0.58, pz);
        const crown = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0).scale(1, 0.6, 1), leafM));
        crown.position.set(px, 0.58 + hh + 0.2, pz);
      } else {
        const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + rnd() * 0.35, 0), std({ color: bushCols[i % 4], flatShading: true })));
        b.position.set(px, 0.75, pz);
      }
    }
    this._titikLampu(g, 2.5, 0xfff0d0, 1.2, 22);
    scene.add(g);
    // model Blender (models/tugu-balapan.glb) menggantikan tugu buatan kode begitu termuat;
    // bila gagal dimuat, tugu buatan kode di atas tetap dipakai
    if (!THREE.GLTFLoader || this._tuguSrc === false) return;
    const place = (src) => {
      const m = src.clone(true);
      m.position.copy(g.position); m.scale.setScalar(R / 6.5);
      const mats = new Map();
      const tint = (mt) => {
        if (!mats.has(mt)) {
          const n = mt.clone();
          n.color.multiplyScalar(dark);
          const lamp = /Lamp/i.test(mt.name);
          n.emissive = new THREE.Color(lamp && night ? 0xfff0d0 : 0x000000); n.emissiveIntensity = lamp && night ? 1.4 : 0;
          mats.set(mt, n);
        }
        return mats.get(mt);
      };
      m.traverse((o) => {
        if (!o.isMesh) return;
        o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material);
        const flat = /Rumput|Paving|Bibir|Curb/.test(o.name);
        o.castShadow = shadows && !flat; o.receiveShadow = shadows;
      });
      g.children.filter((o) => o.isLight).forEach((l) => m.add(l)); // pindahkan lampu malam ke model baru
      if (g.parent) g.parent.remove(g);
      scene.add(m);
    };
    if (this._tuguSrc) { place(this._tuguSrc); return; }
    new THREE.GLTFLoader().load('models/tugu-balapan.glb', (gltf) => { this._tuguSrc = gltf.scene; place(gltf.scene); },
      undefined, (e) => { this._tuguSrc = false; console.warn('Tugu gagal dimuat, pakai versi kode', e); });
  },

  // alat bantu kecil untuk landmark detail
  _kit(dark, shadows) {
    const lin = (h) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(dark);
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85 }, o));
    const cv = (w, h, fn, rep) => { const c = Tex.canvas(w, h); fn(c.getContext('2d'), w, h); return Tex.make(c, rep); };
    const grey = new THREE.Color(dark, dark, dark);
    const box = (grp, w, h, d, mat, x, y, z, cast = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = shadows && cast; m.receiveShadow = shadows; grp.add(m); return m;
    };
    const plane = (grp, w, h, mat, x, y, z, ry = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z); m.rotation.y = ry; grp.add(m); return m;
    };
    return { lin, std, cv, grey, box, plane };
  },

  // ---------------- IJEN COMPUTER + Indomaret di sebelahnya (dari foto)
  _ijenComputer(scene, dark, shadows, night) {
    const J = this.ijen;
    if (!J) return;
    const K = this._kit(dark, shadows), { lin, std, cv, grey, box, plane } = K;
    const glow = night ? 1.5 : 1;
    // sumbu lokal +x mengarah ke utara (arah Indomaret)?
    const sgn = Math.sign(Math.cos(J.rot) * J.tx - Math.sin(J.rot) * J.tz) || 1;
    const W = 17, D = 13;
    const g = new THREE.Group();
    g.position.set(J.ic.x, J.y - 0.02, J.ic.z); g.rotation.y = J.rot;
    // halaman paving di depan (sampai trotoar)
    const pav = cv(128, 128, (c, w, h) => { c.fillStyle = '#9d9a94'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,40,40,0.35)'; c.lineWidth = 2;
      for (let i = 0; i <= 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let j = 0; j <= 128; j += 32) { c.beginPath(); c.moveTo(0, j); c.lineTo(w, j); c.stroke(); } }, true);
    pav.repeat.set(10, 4);
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(W + 30, 8.5), std({ map: pav, color: grey }));
    apron.rotation.x = -Math.PI / 2; apron.position.set(sgn * 13, 0.2, D / 2 + 4.2); apron.receiveShadow = shadows; g.add(apron);
    // badan bangunan
    const wall = std({ color: lin(0xd6d6d2) });
    const hide = [box(g, W, 5, D, wall, 0, 2.5, 0)];
    // kanopi abu-abu dengan huruf emas "IJEN COMPUTER"
    const fasc = cv(1024, 160, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9eaeb'); gr.addColorStop(1, '#b9bcbf'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.font = 'bold 96px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 6; c.strokeStyle = '#6b4c12'; c.strokeText('IJEN COMPUTER', w / 2 - 40, h / 2 + 4);
      const g2 = c.createLinearGradient(0, 40, 0, 120); g2.addColorStop(0, '#ffe08a'); g2.addColorStop(1, '#c8901e'); c.fillStyle = g2; c.fillText('IJEN COMPUTER', w / 2 - 40, h / 2 + 4);
    });
    const canW = W - 2.4;
    hide.push(box(g, canW, 2.6, 1.6, std({ color: lin(0xcfd1d3) }), -sgn * 1.2, 5.6, D / 2 + 0.3));
    plane(g, canW, 2.6, new THREE.MeshStandardMaterial({ map: fasc, emissiveMap: fasc, emissive: 0xffffff, emissiveIntensity: night ? 0.55 : 0.05, color: grey, roughness: 0.6 }), -sgn * 1.2, 5.6, D / 2 + 1.12);
    // bukaan toko (gelap, rak & poster) + tiang samping
    const inside = cv(512, 192, (c, w, h) => { c.fillStyle = '#1c1f24'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#2f6fd0', '#e9eef5', '#0a3d7a', '#f2c230', '#3a3f48'][i % 5]; c.fillRect(20 + i * 54, 40 + (i % 3) * 8, 34, 90); }
      c.fillStyle = '#c9a86a'; c.fillRect(0, 150, w, 14); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, w, 24); });
    plane(g, canW - 1.2, 4.2, new THREE.MeshStandardMaterial({ map: inside, emissiveMap: inside, emissive: 0xffffff, emissiveIntensity: night ? 0.8 : 0.15, color: grey }), -sgn * 1.2, 2.25, D / 2 + 0.02);
    hide.push(box(g, 0.6, 4.4, 0.6, wall, -sgn * (W / 2 - 0.3), 2.2, D / 2 + 0.2));
    // pylon cokelat berusuk dengan papan merek
    const rib = cv(64, 256, (c, w, h) => { c.fillStyle = '#7d4f42'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x, 0, 3, h); } }, true);
    const brands = cv(256, 1024, (c, w, h) => {
      c.fillStyle = '#7d4f42'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x, 0, 5, h); }
      c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(w / 2, 150, 92, 0, 7); c.fill();
      c.fillStyle = '#b8232f'; c.font = 'italic bold 72px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('iC', w / 2, 150);
      const pan = (y, bg, txt, col, f) => { c.fillStyle = bg; c.fillRect(22, y, w - 44, 96); c.fillStyle = col; c.font = f; c.fillText(txt, w / 2, y + 50); };
      pan(300, '#1a64c8', 'ASUS', '#ffffff', 'bold 64px Arial');
      pan(410, '#d42e35', 'Lenovo', '#ffffff', 'bold 52px Arial');
      pan(520, '#4b2f9c', 'axioo', '#ffffff', 'bold 58px Arial');
      c.fillStyle = '#ffffff'; c.font = 'italic bold 70px Arial'; c.fillText('acer', w / 2, 720);
    });
    const pyl = new THREE.Group(); pyl.position.set(sgn * (W / 2 - 0.2), 0, D / 2 + 1.6); g.add(pyl);
    box(pyl, 2.2, 10, 1.3, std({ map: rib, color: grey }), 0, 5, 0);
    plane(pyl, 2.2, 8.6, new THREE.MeshStandardMaterial({ map: brands, emissiveMap: brands, emissive: 0xffffff, emissiveIntensity: night ? 0.6 : 0.04, color: grey, roughness: 0.7 }), 0, 5.4, 0.66);
    hide.push(box(pyl, 2.6, 0.5, 1.6, std({ color: lin(0x8c8a86) }), 0, 0.25, 0));
    // gapura abu-hijau di sisi kiri toko
    const gate = std({ color: lin(0x9fb3aa) });
    hide.push(box(g, 1.8, 6.5, 1.8, gate, -sgn * (W / 2 + 3.5), 3.25, D / 2 + 2.5));
    hide.push(box(g, 2.3, 0.6, 2.3, gate, -sgn * (W / 2 + 3.5), 6.8, D / 2 + 2.5));
    scene.add(g);
    // model Blender (badan, kanopi, kusen, gapura, rangka pylon); papan & huruf tetap dari kode di atas
    GLB.swap('models/ijen-computer.glb', g, hide, { sx: sgn, dark, night, shadows });

    // ---- Indomaret di sebelahnya (atap rendah, pita warna merah-kuning-biru)
    const m = new THREE.Group();
    m.position.set(J.im.x, J.y - 0.02, J.im.z); m.rotation.y = J.rot;
    const MW = 26, MD = 14;
    const hide2 = [box(m, MW, 4.6, MD, std({ color: lin(0xefeee9) }), 0, 2.3, 0),
      box(m, MW + 0.4, 0.35, MD + 2, std({ color: lin(0xdedcd5) }), 0, 4.75, 0.9)];
    const stripe = cv(512, 64, (c, w, h) => { c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h);
      [['#d6312d', 10], ['#f2c12e', 24], ['#2b4fa8', 38], ['#ef8a23', 50]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(0, y, w, 7); }); });
    plane(m, MW + 0.4, 1.6, new THREE.MeshBasicMaterial({ map: stripe, color: grey.clone().multiplyScalar(glow) }), 0, 4.0, MD / 2 + 1.92);
    const shop = cv(512, 128, (c, w, h) => { c.fillStyle = '#2a3a3a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) { c.fillStyle = ['#e6e6e6', '#45b649', '#f2c12e', '#2b4fa8'][i % 4]; c.fillRect(8 + i * 42, 30, 30, 70); }
      c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) c.fillRect(i * 86, 0, 6, h); });
    plane(m, MW - 2, 3, new THREE.MeshStandardMaterial({ map: shop, emissiveMap: shop, emissive: 0xffffff, emissiveIntensity: night ? 0.9 : 0.25, color: grey }), 0, 1.6, MD / 2 + 0.02);
    for (let i = -2; i <= 2; i++) hide2.push(box(m, 0.4, 3.5, 0.4, std({ color: lin(0xf3f1ea) }), i * (MW / 4.4), 1.75, MD / 2 + 1.7));
    // papan nama berdiri di tepi jalan
    const logo = cv(512, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      [['#d6312d', 0], ['#f2c12e', 22]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(0, y, w, 16); });
      c.fillStyle = '#2b4fa8'; c.fillRect(0, 196, w, 60);
      c.fillStyle = '#c8282b'; c.font = 'italic bold 92px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Indomaret', w / 2, 116);
      c.fillStyle = '#fff'; c.font = 'bold 34px Arial'; c.fillText('24 JAM', w / 2, 226); });
    const sg = new THREE.Group(); sg.position.set(-sgn * (MW / 2 - 1), 0, MD / 2 + 6.5); m.add(sg);
    hide2.push(box(sg, 0.25, 6.5, 0.25, World.metalMat, -1.9, 3.25, 0), box(sg, 0.25, 6.5, 0.25, World.metalMat, 1.9, 3.25, 0));
    const lb = new THREE.MeshBasicMaterial({ map: logo, side: THREE.DoubleSide, color: grey.clone().multiplyScalar(glow) });
    plane(sg, 4.4, 2.2, lb, 0, 5.5, 0.15);
    const apr2 = new THREE.Mesh(new THREE.PlaneGeometry(MW + 2, 9), std({ map: pav, color: grey }));
    apr2.rotation.x = -Math.PI / 2; apr2.position.set(0, 0.21, MD / 2 + 4.5); apr2.receiveShadow = shadows; m.add(apr2);
    scene.add(m);
    GLB.swap('models/indomaret.glb', m, hide2, { sx: sgn, dark, night, shadows });
  },

  // ---------------- TAMAN SIMPANG BALAPAN (dari foto): taman bundar berpagar tanaman, patung di tengah
  _tamanBalapan(scene, dark, shadows, night) {
    const T = this.balapan, R = T.R;
    const K = this._kit(dark, shadows), { lin, std, cv, grey } = K;
    const g = new THREE.Group();
    g.position.set(T.x, T.y0 - 0.05, T.z);
    const add = (m, cast = true) => { m.castShadow = shadows && cast; m.receiveShadow = shadows; g.add(m); return m; };
    const noise = (c, w, h, col, n, a) => { for (let k = 0; k < n; k++) { c.fillStyle = col.replace('A', (Math.random() * a).toFixed(2)); c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 0, 7); c.fill(); } };
    // arah ke Ijen Computer (untuk menghadapkan tulisan & patung)
    const J = this.ijen;
    const face = J ? Math.atan2(J.ic.x - T.x, J.ic.z - T.z) : 0;
    // bibir belang hitam-putih
    const stripe = cv(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#26282b' : '#ecece6'; c.fillRect(i * 32, 0, 32, h); } }, true);
    stripe.repeat.set(Math.round(R * 1.2), 1);
    add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.32, 96, 1, true).translate(0, 0.16, 0), std({ map: stripe, color: grey, side: THREE.DoubleSide })), false);
    // jalur paving melingkar
    const pave = cv(128, 128, (c, w, h) => { c.fillStyle = '#a9a69f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(50,50,50,0.3)'; c.lineWidth = 2;
      for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, true);
    pave.repeat.set(R, R);
    const walk = add(new THREE.Mesh(new THREE.RingGeometry(R - 2.4, R, 96), std({ map: pave, color: grey })), false);
    walk.rotation.x = -Math.PI / 2; walk.position.y = 0.32;
    // bibir dalam dicat biru muda
    add(new THREE.Mesh(new THREE.CylinderGeometry(R - 2.4, R - 2.4, 0.55, 96, 1, true).translate(0, 0.27, 0), std({ color: lin(0x9cc3d6), side: THREE.DoubleSide })), false);
    // rumput
    const lawn = add(new THREE.Mesh(new THREE.CircleGeometry(R - 2.4, 96), std({ color: lin(0x5f8a3a) })), false);
    lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.5;
    // pagar tanaman melingkar dengan 4 celah masuk
    const hedgeM = std({ color: lin(0x3f6e2c), roughness: 0.95 });
    const nH = Math.round((2 * Math.PI * (R - 3.1)) / 1.4);
    const gaps = [face, face + Math.PI / 2, face + Math.PI, face - Math.PI / 2];
    const hedge = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 1.0, 1.1), hedgeM, nH);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    let hn = 0;
    for (let i = 0; i < nH; i++) {
      const a = (i / nH) * Math.PI * 2;
      const ang = Math.atan2(Math.sin(a), Math.cos(a));
      if (gaps.some((gp) => Math.abs(U.angDiff(Math.atan2(Math.sin(a), Math.cos(a)), Math.atan2(Math.cos(gp), Math.sin(gp)))) < 0.075)) continue;
      q.setFromAxisAngle(Y, -a + Math.PI / 2);
      mm.compose(v.set(Math.cos(ang) * (R - 3.1), 1.0, Math.sin(ang) * (R - 3.1)), q, one); hedge.setMatrixAt(hn++, mm);
    }
    hedge.count = hn; hedge.castShadow = shadows; g.add(hedge);
    // bounding sphere seluas taman (bawaan r128 = kotak dasar di pusat → bisa hilang saat pusat taman di luar layar)
    const ring = (im, y) => { im.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, y, 0), R + 1); };
    ring(hedge, 1);
    // jalan setapak dari celah depan ke patung
    for (const gp of gaps) {
      const path = add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, R - 7), std({ map: pave, color: grey })), false);
      path.rotation.x = -Math.PI / 2; path.rotation.z = gp + Math.PI; path.position.set(Math.sin(gp) * (R + 4) / 2, 0.53, Math.cos(gp) * (R + 4) / 2);
    }
    // bedeng bunga (merah, kuning, ungu, jingga) & semak berbentuk kerucut
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bedCols = [0xb8322a, 0xd8b52a, 0x7a3a7a, 0xd8742a, 0x9a2a3a, 0x6f9a3a].map(lin);
    const beds = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.35, 14), std({ roughness: 1, color: new THREE.Color(1, 1, 1) }), 22);
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, r = 7.5 + rnd() * (R - 12);
      q.setFromAxisAngle(Y, rnd() * 3);
      mm.compose(v.set(Math.cos(a) * r, 0.62, Math.sin(a) * r), q, new THREE.Vector3(1.6 + rnd() * 2.2, 1, 0.8 + rnd() * 1.2)); beds.setMatrixAt(i, mm); beds.setColorAt(i, bedCols[i % bedCols.length]);
    }
    beds.receiveShadow = shadows; ring(beds, 0.6); g.add(beds);
    const topi = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 2.2, 8).translate(0, 1.1, 0), std({ flatShading: true, color: new THREE.Color(1, 1, 1) }), 30);
    const topiCols = [0x4f7f30, 0x8a4a2a, 0x5c8a34, 0x9c5a2a].map(lin);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + rnd() * 0.1, r = i % 2 ? R - 4.6 : 6 + rnd() * (R - 11);
      const sc = 0.7 + rnd() * 0.6;
      mm.compose(v.set(Math.cos(a) * r, 0.5, Math.sin(a) * r), q.identity(), new THREE.Vector3(sc, sc, sc)); topi.setMatrixAt(i, mm); topi.setColorAt(i, topiCols[i % 4]);
    }
    topi.castShadow = shadows; ring(topi, 1.5); g.add(topi);
    // palem kecil & cemara norfolk (tinggi meruncing)
    const trunkM = std({ color: lin(0x8d8577) }), palmM = std({ color: lin(0x4f8a3a), side: THREE.DoubleSide, flatShading: true });
    for (let i = 0; i < 8; i++) {
      const a = rnd() * Math.PI * 2, r = 6 + rnd() * (R - 10), h = 4 + rnd() * 2.5;
      const t = add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, h, 6).translate(0, h / 2, 0), trunkM)); t.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r);
      for (let k = 0; k < 7; k++) {
        const f = add(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.4).translate(0, 1.2, 0), palmM), false);
        f.position.set(t.position.x, 0.5 + h, t.position.z); f.rotation.set(1.0 + rnd() * 0.3, (k / 7) * Math.PI * 2, 0, 'YXZ');
      }
    }
    const pineM = std({ color: lin(0x2f5a2c), flatShading: true });
    for (let i = 0; i < 5; i++) {
      const a = face + Math.PI + (i - 2) * 0.45, r = R - 6;
      const px = Math.sin(a) * r, pz = Math.cos(a) * r, H = 13 + rnd() * 5;
      const t = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, H, 6).translate(0, H / 2, 0), trunkM)); t.position.set(px, 0.5, pz);
      for (let k = 0; k < 6; k++) {
        const c = add(new THREE.Mesh(new THREE.ConeGeometry(2.3 - k * 0.33, 2.6, 7), pineM));
        c.position.set(px, 0.5 + H * 0.3 + k * (H * 0.12), pz);
      }
    }
    // gundukan rumput, alas & patung (gaya sederhana, warna tembaga kemerahan)
    const mound = add(new THREE.Mesh(new THREE.SphereGeometry(6, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.22, 1), std({ color: lin(0x6c9a3e) })), false);
    mound.position.y = 0.45;
    const st = new THREE.Group(); st.position.set(0, 1.75, 0); st.rotation.y = face; g.add(st);
    const stone = std({ color: lin(0x8f8a80) });
    const ped = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 2).translate(0, 1.1, 0), stone); ped.castShadow = shadows; st.add(ped);
    const bronze = std({ color: lin(0xb4643e), metalness: 0.35, roughness: 0.55 });
    const part = (geo, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, bronze); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = shadows; st.add(m); return m; };
    const b0 = 2.2, S = 1.9; // figur ± 3,6 m di atas alas 2,2 m
    part(new THREE.CylinderGeometry(0.12 * S, 0.1 * S, 0.95 * S, 8).translate(0, -0.47 * S, 0), -0.14 * S, b0 + 0.95 * S, 0.02, 0, 0.04);
    part(new THREE.CylinderGeometry(0.12 * S, 0.1 * S, 0.95 * S, 8).translate(0, -0.47 * S, 0), 0.14 * S, b0 + 0.95 * S, -0.04, 0, -0.04);
    part(new THREE.CylinderGeometry(0.24 * S, 0.17 * S, 0.75 * S, 10), 0, b0 + 1.32 * S, 0);
    part(new THREE.SphereGeometry(0.13 * S, 12, 10), 0, b0 + 1.86 * S, 0.01);
    part(new THREE.CylinderGeometry(0.06 * S, 0.05 * S, 0.7 * S, 8).translate(0, -0.35 * S, 0), -0.3 * S, b0 + 1.62 * S, 0, 0, -0.15);
    part(new THREE.CylinderGeometry(0.06 * S, 0.05 * S, 0.7 * S, 8).translate(0, -0.35 * S, 0), 0.3 * S, b0 + 1.62 * S, 0, -0.35, 0.12);
    part(new THREE.CylinderGeometry(0.03, 0.03, 2.0 * S, 6), 0.42 * S, b0 + 0.75 * S, 0.22, 0.15, 0); // tongkat
    // tulisan merah "SIMPANG BALAPAN" di tepi depan (menghadap Jl. Ijen)
    const sign = cv(1024, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 100px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 8; c.strokeStyle = '#5a0f0f'; c.strokeText('SIMPANG BALAPAN', w / 2, h / 2 + 6, w - 30); c.fillStyle = '#c62a22'; c.fillText('SIMPANG BALAPAN', w / 2, h / 2 + 6, w - 30); });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.7), new THREE.MeshStandardMaterial({ map: sign, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: grey, emissive: 0x551010, emissiveIntensity: night ? 0.6 : 0 }));
    const sr = R - 1.85; sm.position.set(Math.sin(face + 0.3) * sr, 1.25, Math.cos(face + 0.3) * sr); sm.rotation.y = face + 0.3; g.add(sm);
    // lampu taman bola putih
    const lampM = new THREE.MeshBasicMaterial({ color: night ? 0xfff6dd : 0xe8e8e0 }), lamps = [];
    for (let i = 0; i < 6; i++) {
      const a = face + 0.6 + i * (Math.PI / 3), r = R - 5;
      const lp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6).translate(0, 1.3, 0), World.metalMat), false); lp.position.set(Math.sin(a) * r, 0.5, Math.cos(a) * r);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lampM); ball.position.set(lp.position.x, 3.2, lp.position.z); g.add(ball);
      lamps.push(lp, ball);
    }
    // model Blender: patung + alas berprasasti, dan tiang lampu taman klasik
    const mo = { dark, night, shadows };
    GLB.swap('models/taman-patung.glb', st, st.children.slice(), mo);
    GLB.load('models/lampu-taman.glb', (src) => {
      for (let i = 0; i < lamps.length; i += 2) { const m = GLB.prep(src, mo); m.position.copy(lamps[i].position); g.add(m); g.remove(lamps[i], lamps[i + 1]); }
    });
    this._titikLampu(g, 6, 0xffe2b0, 1.4, 30);
    scene.add(g);
  },

  // gambar peta (dipakai minimap & peta besar), 0,5 px per meter
  // Peta besar cukup kasar (±5 MB, bukan 36 MB); peta kecil memakai kanvas tajam 1,4 km di sekitar pemain
  _mapCanvas() {
    const B = this.bounds, res = 0.2, c = Tex.canvas(Math.ceil((B.x1 - B.x0) * res), Math.ceil((B.z1 - B.z0) * res));
    this._gambarPeta(c, B.x0, B.z0, res); this.map = c; this.mapB = { x0: B.x0, z0: B.z0, x1: B.x0 + c.width / res, z1: B.z0 + c.height / res };
    this._dk = null;
  },
  // peta seluruh kota setelah kawasan luar tersambung; digambar dicicil ke kanvas baru lalu ditukar
  *_petaBesar() {
    const B = this.bounds, res = 2000 / Math.max(B.x1 - B.x0, B.z1 - B.z0), c = Tex.canvas(Math.ceil((B.x1 - B.x0) * res), Math.ceil((B.z1 - B.z0) * res)), D = this.D, L = D.croads; yield;
    const semua = L; for (let i = 0; i < semua.length; i += 600) { this._gambarPeta(c, B.x0, B.z0, res, semua.slice(i, i + 600), !i, i + 600 >= semua.length); yield; }
    this.map = c; this.mapB = { x0: B.x0, z0: B.z0, x1: B.x0 + c.width / res, z1: B.z0 + c.height / res }; this._dk = null;
  },
  _gambarPeta(c, x0, z0, res, CR = this.D.croads, awal = true, akhir = true) {
    const D = this.D, P = D.pts, g = c.getContext('2d'), x1 = x0 + c.width / res, z1 = z0 + c.height / res, m = 12;
    if (awal) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0d1410'; g.fillRect(0, 0, c.width, c.height); }
    g.setTransform(res, 0, 0, res, -x0 * res, -z0 * res);
    g.lineCap = 'round'; g.lineJoin = 'round';
    CR.forEach((r) => {
      g.strokeStyle = r.w >= 7 ? '#8b82bd' : res < 0.18 ? '#454068' : '#2f2b45';
      const p = r.p, b = r.kotak || (r.kotak = (() => { let a = 1e9, e = -1e9, f = 1e9, h = -1e9; for (let k = 0; k < p.length; k += 3) { a = Math.min(a, p[k]); e = Math.max(e, p[k]); f = Math.min(f, p[k + 2]); h = Math.max(h, p[k + 2]); } return [a, e, f, h]; })());
      if (b[1] < x0 - m || b[0] > x1 + m || b[3] < z0 - m || b[2] > z1 + m) return;
      g.lineWidth = Math.max(r.w >= 7 ? 9 : 5, r.w * 1.4, (r.w >= 7 ? 1.9 : 0.9) / res);
      g.beginPath();
      for (let k = 0; k < p.length; k += 3) { if (k) g.lineTo(p[k], p[k + 2]); else g.moveTo(p[k], p[k + 2]); }
      g.stroke();
    });
    if (!akhir) return;
    // taman alun-alun
    {
      const A = this.ALUN;
      g.fillStyle = '#1f4a2a'; g.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz], k) => { const w = this._alunWorld(sx * A.hw, sz * A.hd); if (k) g.lineTo(w.x, w.z); else g.moveTo(w.x, w.z); });
      g.closePath(); g.fill();
    }
    g.strokeStyle = '#5d5683';
    D.roads.forEach((r) => {
      g.lineWidth = Math.max(10, r.w * 1.6);
      g.beginPath();
      r.chain.forEach((i, k) => { const p = P[i]; if (k) g.lineTo(p[0], p[2]); else g.moveTo(p[0], p[2]); });
      g.stroke();
    });
  },
  // kotak batas jalan utama (untuk peta besar)
  routeBounds(kota) {
    if (!this._rb) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      this.D.pts.forEach((p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); });
      this._rb = { x0: x0 - 150, x1: x1 + 150, z0: z0 - 150, z1: z1 + 150 };
    }
    const p = Luar.on && Game.player, r = this._rb, B = this.bounds; // sedang di luar kawasan awal → tampilkan seluruh kota
    if (kota != null) return kota && Luar.on ? B : r;
    return p && (p.x < r.x0 || p.x > r.x1 || p.z < r.z0 || p.z > r.z1) ? B : r;
  },
  // hanya potongan peta yang terlihat di kanvas tujuan yang digambar (minimap: ±500×500 px,
  // bukan seluruh peta ±2400×3750 px tiap frame); API tetap drawMap(ctx) dengan transform dunia
  drawMap(c) {
    let B = this.mapB, M = this.map, lihat = null;
    const inv = c.getTransform && c.canvas ? c.getTransform().invertSelf() : null;
    if (inv && isFinite(inv.a) && isFinite(inv.e)) {
      const W = c.canvas.width, H = c.canvas.height;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(([u, v]) => {
        const x = inv.a * u + inv.c * v + inv.e, z = inv.b * u + inv.d * v + inv.f;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      });
      lihat = [x0, x1, z0, z1];
      const L = 1400;
      if (Math.max(x1 - x0, z1 - z0) < L * 0.8) { // peta kecil
        let d = this._dk;
        if (!d || x0 < d.x0 || x1 > d.x1 || z0 < d.z0 || z1 > d.z1) {
          const res = 0.5; if (!d) d = this._dk = { c: Tex.canvas(L * res, L * res) };
          d.x0 = Math.round((x0 + x1) / 2 - L / 2); d.z0 = Math.round((z0 + z1) / 2 - L / 2); d.x1 = d.x0 + L; d.z1 = d.z0 + L;
          this._gambarPeta(d.c, d.x0, d.z0, res);
        }
        B = d; M = d.c;
      }
    }
    const kx = (B.x1 - B.x0) / M.width, kz = (B.z1 - B.z0) / M.height;
    let sx = 0, sy = 0, ex = M.width, ey = M.height;
    if (lihat) {
      const [x0, x1, z0, z1] = lihat;
      sx = U.clamp(Math.floor((x0 - B.x0) / kx) - 2, 0, M.width); ex = U.clamp(Math.ceil((x1 - B.x0) / kx) + 2, 0, M.width);
      sy = U.clamp(Math.floor((z0 - B.z0) / kz) - 2, 0, M.height); ey = U.clamp(Math.ceil((z1 - B.z0) / kz) + 2, 0, M.height);
      if (ex <= sx || ey <= sy) return;
    }
    c.drawImage(M, sx, sy, ex - sx, ey - sy, B.x0 + sx * kx, B.z0 + sy * kz, (ex - sx) * kx, (ey - sy) * kz);
  },
};

/* ------------------------------------------------------------------
   LALU LINTAS MALANG: mobil mengikuti ruas jalan utama (lajur kiri),
   berganti ruas di persimpangan secara acak; jalan satu arah dipatuhi.
   ------------------------------------------------------------------ */
const MalangTraffic = {
  cars: [],
  _prep() {
    if (this.lanes) return;
    const D = MalangWorld.D, P = D.pts;
    this.lanes = D.roads.filter((r) => r.chain.length > 3).map((r) => {
      const pts = r.chain.map((i) => P[i]), cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][2] - pts[k - 1][2]));
      return { r, pts, cum, len: cum[cum.length - 1], a: r.chain[0], b: r.chain[r.chain.length - 1], off: r.oneway ? r.w * 0.22 : Math.min(3.2, r.w * 0.27) };
    });
    this.adj = new Map();
    const put = (node, ln, dir) => { let L = this.adj.get(node); if (!L) { L = []; this.adj.set(node, L); } L.push({ ln, dir }); };
    this.lanes.forEach((ln) => {
      put(ln.a, ln, 1);
      if (!ln.r.oneway) put(ln.b, ln, -1);
    });
    this._put = put; if (this._susulan) { const L = this._susulan; this._susulan = null; this.tambah(L); }
  },
  // jalan besar yang datang belakangan (js/malang-luar.js); ujung jalan dikenali dari letaknya
  tambah(L) {
    if (!this.lanes) { this._susulan = L; return; }
    const kunci = (p) => Math.round(p[0]) + ',' + Math.round(p[2]), ujung = new Map(); this.lanes.forEach((ln) => { ujung.set(kunci(ln.pts[0]), ln.a); ujung.set(kunci(ln.pts[ln.pts.length - 1]), ln.b); });
    L.forEach((c) => {
      const pts = [], cum = [0], p = c.p; for (let k = 0; k < p.length; k += 3) pts.push([p[k], p[k + 1], p[k + 2]]); for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][2] - pts[k - 1][2]));
      if (cum[cum.length - 1] < 12) return; const nd = (q) => { const k = kunci(q); return ujung.has(k) ? ujung.get(k) : k; }, r = c.road || { w: c.w, oneway: false }, ln = { r, pts, cum, len: cum[cum.length - 1], a: nd(pts[0]), b: nd(pts[pts.length - 1]), off: r.oneway ? c.w * 0.22 : Math.min(3.2, c.w * 0.27) };
      this.lanes.push(ln); this._put(ln.a, ln, 1); if (!r.oneway) this._put(ln.b, ln, -1);
    });
  },
  _sekitar(p, R) { // jalur yang melintas dekat p
    return this.lanes.filter((ln) => { const b = ln.kotak || (ln.kotak = ln.pts.reduce((q, t) => [Math.min(q[0], t[0]), Math.max(q[1], t[0]), Math.min(q[2], t[2]), Math.max(q[3], t[2])], [1e9, -1e9, 1e9, -1e9])); return b[0] < p.x + R && b[1] > p.x - R && b[2] < p.z + R && b[3] > p.z - R; });
  },
  _pose(c) {
    const ln = c.ln, s = c.dir > 0 ? U.clamp(c.s, 0, ln.len) : U.clamp(ln.len - c.s, 0, ln.len);
    let lo = 0, hi = ln.cum.length - 2;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (ln.cum[mid] <= s) lo = mid; else hi = mid - 1; }
    const a = ln.pts[lo], b = ln.pts[lo + 1], l = ln.cum[lo + 1] - ln.cum[lo] || 1, t = (s - ln.cum[lo]) / l;
    let tx = (b[0] - a[0]) / l * c.dir, tz = (b[2] - a[2]) / l * c.dir;
    const x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t;
    // lajur kiri: kiri dari arah (tx,tz) = (tz, -tx)
    const off = Math.min(ln.off + (c.lat || 0), ln.r.w / 2 - 0.7); // motor menepi ke kiri
    return { x: x + tz * off, z: z - tx * off, tx, tz };
  },
  _next(c) {
    const ln = c.ln, end = c.dir > 0 ? ln.b : ln.a;
    let opts = (this.adj.get(end) || []).filter((o) => !(o.ln === ln));
    if (!opts.length) {
      if (!ln.r.oneway) { c.dir = -c.dir; c.s = 0; return; }
      this._place(c, 120, 300); return;
    }
    const o = U.pick(opts);
    c.ln = o.ln; c.dir = o.dir; c.s = 0;
  },
  _place(c, dmin, dmax, near) {
    const p = near || this._near || { x: 0, z: 0 };
    const dekat = this._sekitar(p, dmax); if (!dekat.length) return false;
    for (let k = 0; k < 40; k++) {
      const ln = U.pick(dekat);
      const pt = U.pick(ln.pts);
      const d = Math.hypot(pt[0] - p.x, pt[2] - p.z);
      if (d < dmin || d > dmax) continue;
      c.ln = ln;
      c.dir = ln.r.oneway ? 1 : (Math.random() < 0.5 ? 1 : -1);
      c.s = Math.random() * ln.len;
      c.speed = c.cruise * 0.6; c.stun = 0;
      c.lempar = c.rebah = c.lift = c.vyy = c.w = c.mentok = 0; c.pulih = c.jatuh = false; Rusak.lepas(c.mesh);
      const q = this._pose(c);
      c.x = q.x; c.z = q.z; c.h = Math.atan2(q.tx, q.tz);
      return true;
    }
    return false;
  },
  spawn(scene, count, avoid) {
    this.clear(scene);
    this._prep();
    this._near = avoid;
    const models = ['pixel', 'rondo', 'vespera', 'van', 'orion', 'rondo', 'bus', 'pixel', 'kitsune', 'rondo'];
    for (let n = 0; n < count; n++) {
      const model = U.pick(models);
      const color = U.pick(Traffic.COLORS);
      const entry = { model, up: {}, style: Object.assign(DATA.defaultStyle(color), { finish: 'gloss', rim: '#777777', tint: 2 }) };
      const nk = model === 'bus' ? null : Nyata.carMesh(); // mobil harian; bus tetap model game
      const mesh = nk ? nk.mesh : CarFactory.build(entry, { lite: true });
      mesh.rotation.order = 'YXZ';
      const sh = nk || DATA.carById(model).shape;
      const c = {
        mesh, ud: mesh.userData, x: 0, z: 0, h: 0, vx: 0, vz: 0, y: null,
        speed: 0, cruise: model === 'bus' ? 11 : U.rand(12, 17), stun: 0, honk: 0,
        circles: sh.len > 6 ? [-1, 0, 1] : [-1, 1], cOff: sh.len / 2 - sh.wid / 2, cRad: sh.wid / 2 + 0.1,
        wheelRot: 0, len: sh.len, wid: sh.wid, ba: sh.len > 6 ? 0.22 : 0.1,
      };
      if (!this._place(c, 60, 320)) { CarFactory.dispose(mesh); continue; }
      scene.add(mesh);
      this.cars.push(c);
    }
    // sepeda motor: kendaraan terbanyak di Malang, berjalan agak ke kiri lajur
    for (let n = 0, m = Math.round(count * (World.quality === 'low' ? 0.8 : 1.4)); n < m; n++) {
      const mesh = Nyata.motorMesh(); mesh.rotation.order = 'YXZ';
      const c = { mesh, ud: mesh.userData, x: 0, z: 0, h: 0, vx: 0, vz: 0, y: null, speed: 0, cruise: U.rand(9, 14), stun: 0, honk: 0, circles: [0], cOff: 0, cRad: 0.55, wheelRot: 0, len: 1.9, wid: 0.7, lat: U.rand(0.1, 1.5), motor: true, ba: 0.04 };
      if (!this._place(c, 25, 320)) continue;
      scene.add(mesh); this.cars.push(c);
    }
  },
  clear(scene) {
    this.cars.forEach((c) => { scene.remove(c.mesh); CarFactory.dispose(c.mesh); });
    this.cars = [];
  },
  // ditabrak pemain: lepas dari jalurnya, meluncur bebas; motor rebah
  pentalkan(c, hv, p) {
    if (!c.lempar) c.w = c.w || 0;
    c.lempar = Math.max(c.lempar, hv > 1.5 ? (c.motor ? 3.6 : 2.6) : 1); c.speed = 0;
    const v = Math.hypot(c.vx, c.vz); if (v > 30) { c.vx *= 30 / v; c.vz *= 30 / v; }
    if (hv < 1.5) return;
    if (c.motor && !c.jatuh) {
      const s = (c.x - p.x) * Math.cos(p.h) - (c.z - p.z) * Math.sin(p.h) < 0 ? -1 : 1, d = Math.min(6, 2 + hv * 0.25); // ke samping, tidak terseret di depan mobil
      c.vx += Math.cos(p.h) * s * d; c.vz -= Math.sin(p.h) * s * d; c.w = U.rand(-1, 1) * Math.min(6, hv * 0.4);
      c.jatuh = true; c.sisi = Math.random() < 0.5 ? -1 : 1;
    }
    if (hv > 4) c.vyy = Math.max(c.vyy, Math.min(4.2, hv * (c.motor ? 0.2 : 0.09)));
    if (hv > 4 && !(c.remuk > 0)) {
      c.remuk = 0.4; const k = c.kontak, y = (c.y || 0) + 0.6;
      Rusak.serpih(k.x, y, k.z, Math.min(9, 2 + Math.round(hv * 0.4)), ['cat', 'gelap', 'kaca'], c.vx, c.vz);
      if (!c.motor) Rusak.penyok(c, k.x, k.z, k.nx, k.nz, U.clamp(hv * 0.016, 0.08, 0.32));
    }
  },
  _terpental(c, dt) {
    c.lempar -= dt; if (c.mentok > 0) c.mentok -= dt; if (c.remuk > 0) c.remuk -= dt;
    const v = Math.hypot(c.vx, c.vz), f = (c.motor ? 9 : 8) * dt, k = v > f ? (v - f) / v : 0, n = Math.max(1, Math.ceil(v * dt / 0.5)), h = dt / n;
    c.vx *= k; c.vz *= k; c.w *= Math.exp(-dt * (v < 1 ? 7 : 2));
    for (let i = 0; i < n; i++) {
      c.x += c.vx * h; c.z += c.vz * h; c.h += c.w * h;
      const fx = Math.sin(c.h), fz = Math.cos(c.h);
      for (const q of c.circles) {
        const ox = c.x + fx * c.cOff * q, oz = c.z + fz * c.cOff * q, o = { x: ox, z: oz, vx: c.vx, vz: c.vz, radius: c.cRad, batang: true, mobil: true, ringan: c.motor };
        World.collide(o);
        if (o.x !== ox || o.z !== oz) { c.x += o.x - ox; c.z += o.z - oz; c.vx = o.vx; c.vz = o.vz; c.mentok = 0.12; }
      }
    }
    c.vyy -= 14 * dt; c.lift = Math.max(0, c.lift + c.vyy * dt); if (!c.lift && c.vyy < 0) c.vyy = 0;
    if (c.jatuh) c.rebah += U.clamp(c.sisi * 1.4 - c.rebah, -5 * dt, 5 * dt);
    if (c.lempar <= 0) {
      if (v > 0.4) c.lempar = 0.2; else { // berhenti: cari titik terdekat di jalurnya, lalu jalan lagi pelan-pelan
        const L = c.ln; let b = 1e9, s = 0;
        for (let i = 0; i + 1 < L.pts.length; i++) { const A = L.pts[i], B = L.pts[i + 1], dx = B[0] - A[0], dz = B[2] - A[2], t = U.clamp(((c.x - A[0]) * dx + (c.z - A[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(A[0] + dx * t - c.x, A[2] + dz * t - c.z); if (d < b) { b = d; s = L.cum[i] + (L.cum[i + 1] - L.cum[i]) * t; } }
        c.s = c.dir > 0 ? s : L.len - s; c.lempar = 0; c.speed = 0; c.jatuh = false; c.pulih = true; c.stun = c.motor ? 1.4 : 0.8;
      }
    }
    this._gambar(c, dt);
  },
  _gambar(c, dt) {
    const g = MalangWorld.probe(c.x, c.z, c.h, c.len, c.wid);
    c.y = c.y == null || Math.abs(g.y - c.y) > 3 ? g.y : c.y + (g.y - c.y) * Math.min(1, dt * 15);
    c.mesh.position.set(c.x, c.y + c.lift + Math.abs(Math.sin(c.rebah)) * 0.24, c.z);
    c.mesh.rotation.set(-g.pitch, c.h, g.roll + c.rebah);
  },
  update(dt, obstacles) {
    const cars = this.cars;
    if (obstacles[0]) this._near = obstacles[0];
    this._rt = (this._rt || 0) - dt;
    if (this._rt <= 0 && obstacles[0]) {
      this._rt = 0.5;
      const p = obstacles[0];
      const far = cars.find((c) => Math.hypot(c.x - p.x, c.z - p.z) > 380);
      if (far) { this._place(far, 140, 320); far.y = null; }
    }
    for (const c of cars) {
      if (c.honk > 0) c.honk -= dt;
      if (c.lempar > 0) { this._terpental(c, dt); continue; }
      if (c.rebah) { c.rebah *= Math.exp(-dt * 4); if (Math.abs(c.rebah) < 0.01) c.rebah = 0; } // motor berdiri lagi
      let target = c.cruise;
      if (c.stun > 0) { c.stun -= dt; target = 0; } else {
        const fx = Math.sin(c.h), fz = Math.cos(c.h);
        const check = (o) => {
          const rx = o.x - c.x, rz = o.z - c.z;
          const ahead = rx * fx + rz * fz;
          if (ahead <= 0 || ahead > 18) return;
          if (Math.abs(rx * fz - rz * fx) < 2.6) target = Math.min(target, Math.max(0, (ahead - 7) * 1.6));
        };
        obstacles.forEach(check);
        cars.forEach((o) => { if (o !== c) check(o); });
        if (Parkir.geser.length) target = Parkir.lalin(c, target);
        target = Nyata.Tidar.rem(c, target); // lampu merah
      }
      c.speed += U.clamp(target - c.speed, -14 * dt, 4 * dt);
      c.s += c.speed * dt;
      let guard = 0;
      while (c.s >= c.ln.len && guard++ < 4) { c.s -= c.ln.len; this._next(c); }
      const q = this._pose(c);
      // haluskan perpindahan lajur di simpang
      // sesudah terpental: kembali ke jalur sebanding lajunya, bukan bergeser menyamping di tempat
      const jarak = Math.hypot(q.x - c.x, q.z - c.z), k = Math.min(1, dt * (c.pulih ? Math.min(6, c.speed * 0.22) : 6));
      const jump = jarak > (c.pulih ? 60 : 25);
      c.x = jump ? q.x : c.x + (q.x - c.x) * k + q.tx * c.speed * dt * (1 - k);
      c.z = jump ? q.z : c.z + (q.z - c.z) * k + q.tz * c.speed * dt * (1 - k);
      const th = Math.atan2(q.tx, q.tz);
      c.h = jump ? th : c.h + U.angDiff(c.h, th) * Math.min(1, dt * (c.pulih ? Math.min(7, c.speed * 0.6) : 7));
      if (c.pulih && jarak < 0.6 && Math.abs(U.angDiff(c.h, th)) < 0.1) c.pulih = false;
      c.vx = Math.sin(c.h) * c.speed; c.vz = Math.cos(c.h) * c.speed;
      this._gambar(c, dt);
      c.wheelRot += (c.speed / c.ud.wr) * dt;
      c.ud.wheels.forEach((w) => { w.spin.rotation.x = c.wheelRot; });
      c.ud.tailMat.color.setHex(target < c.speed - 0.5 ? 0xff1030 : 0x8a0010);
    }
  },
};

