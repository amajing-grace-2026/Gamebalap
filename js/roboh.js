/* =========================================================================
   POHON & TIANG ROBOH: pohon kecil dan tiang patah, pohon besar tumbang
   Pohon digambar berkelompok (InstancedMesh). Yang ditabrak disembunyikan dari kelompoknya,
   lalu digambar sendiri dengan bentuk & bahan yang sama → tidak ada shader baru saat bermain.
   ========================================================================= */
const Roboh = {
  // min = laju benturan terkecil (m/dtk) supaya roboh, sisa = laju mobil yang tersisa, luka = bagian benturan yang merusak mobil
  JENIS: {
    kecil: { min: 3, sisa: 0.93, luka: 0.25, patah: 0.45, dorong: 2.4, jatuh: 7, sudut: 0.16, goyang: 0.12 },
    lampu: { min: 4, sisa: 0.88, luka: 0.35, patah: 0.35, dorong: 1.6, jatuh: 5, sudut: 0.04, goyang: 0.2 },
    listrik: { min: 5, sisa: 0.82, luka: 0.45, patah: 0.6, dorong: 1.1, jatuh: 4, sudut: 0.05, goyang: 0.28 },
    besar: { min: 6.5, sisa: 0.62, luka: 0.6, patah: 0, dorong: 0.55, jatuh: 2.6, sudut: 0.14, goyang: 0.4 },
  },
  LAMA: 14, aktif: [], patah: [], _t: 0,
  init(scene) {
    this.aktif = []; this.patah = []; this.scene = scene; this.MAKS = World.quality === 'low' ? 8 : 16;
    // tunggul & gundukan tanah: satu kelompok, dibuat sejak awal
    const g = new THREE.CylinderGeometry(0.92, 1.12, 1, 8, 1).translate(0, 0.5, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) if (P.getY(i) > 0.5) { const a = Math.atan2(P.getZ(i), P.getX(i)); P.setY(i, 0.86 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.cos(a * 5)); }
    g.computeVertexNormals();
    const n = 48, im = this.tunggul = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.95 }), n);
    im.instanceMatrix.array.fill(0); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); im.frustumCulled = false; im.receiveShadow = true;
    this._bebas = Array.from({ length: n }, (_, i) => i); scene.add(im);
    this._m = new THREE.Matrix4(); this._a = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._x = new THREE.Vector3();
    this.W = { kulit: new THREE.Color(0x4a3420).convertSRGBToLinear(), semen: new THREE.Color(0x8b877e).convertSRGBToLinear(), besi: new THREE.Color(0x3a3c42).convertSRGBToLinear(), tanah: new THREE.Color(0x4b3826).convertSRGBToLinear() };
  },
  // dipanggil MalangWorld.collide saat menyentuh batang b. (nx,nz) = arah dari batang ke mobil. 0 = tidak roboh (mobil tertahan seperti biasa)
  tabrak(b, o, nx, nz) {
    const J = this.JENIS[b.jenis]; if (!J || !this.scene) return 0;
    const vn = -(o.vx * nx + o.vz * nz), v = Math.hypot(o.vx, o.vz), kuat = Math.max(vn, v * 0.5);
    if (vn < 0.2 || kuat < J.min) return 0;
    if (!this._mulai(b, J, o.vx / v * 0.75 - nx * 0.25, o.vz / v * 0.75 - nz * 0.25, kuat, v)) return 0;
    o.vx *= J.sisa; o.vz *= J.sisa; o.nx = nx; o.nz = nz;
    return Math.max(0.1, kuat * J.luka);
  },
  _mulai(b, J, dx, dz, kuat, laju) {
    const W = MalangWorld, bagian = []; let by = 1e9, atas = 0;
    // batang lain yang menempel (mis. pohon di kaki tiang) ikut roboh, supaya tidak tertinggal sebagai tembok gaib
    const ikut = (W._bt.get(Math.floor(b.x / 16) * 100003 + Math.floor(b.z / 16)) || []).filter((q) => q !== b && q.jenis && !q.patah && Math.abs(q.x - b.x) < 0.45 && Math.abs(q.z - b.z) < 0.45), semua = [b, ...ikut], lampu = semua.some((q) => q.jenis === 'lampu');
    for (const t of W.tiled) {
      const R = t.roboh > 0.5 ? (lampu ? t.roboh : 0) : t.roboh && ikut.length ? 0.45 : t.roboh; if (!R || Math.abs(b.x - t.cx) > t.hx + R || Math.abs(b.z - t.cz) > t.hz + R) continue;
      const A = t.im.instanceMatrix.array, g = t.im.geometry; if (!g.boundingBox) g.computeBoundingBox();
      for (let i = 0; i < A.length; i += 16) {
        if (Math.abs(A[i + 12] - b.x) > R || Math.abs(A[i + 14] - b.z) > R || (!A[i + 5] && !A[i + 4] && !A[i + 6])) continue;
        const asli = A.slice(i, i + 16); bagian.push({ t, i, asli });
        if (R < 0.5) by = Math.min(by, asli[13] + g.boundingBox.min.y * asli[5]); atas = Math.max(atas, asli[13] + g.boundingBox.max.y * asli[5]);
      }
    }
    if (!bagian.length || by > 1e8) return false;
    by = World.heightAt(b.x, b.z);
    let l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const H = Math.max(2, atas - by), d = this._arah(b, dx, dz, H * 0.8), C = this.scene;
    const e = { b, J, bagian: [], H, dx: d[0], dz: d[1], th: 0, w: J.dorong + kuat * (J.patah ? 0.07 : 0.035), x: b.x, z: b.z, y: by + J.patah, vx: 0, vz: 0, vy: 0, by, bx: b.x, bz: b.z, usia: 0, rebah: -1, turun: 0, py: by + J.patah };
    if (J.patah) { const s = Math.min(5, laju * 0.22); e.vx = dx * s; e.vz = dz * s; e.vy = Math.min(2.2, laju * 0.08); }
    for (const q of bagian) {
      const im = q.t.im, a = im.instanceMatrix, c = im.instanceColor, k = q.i / 16;
      const f = new THREE.InstancedMesh(W._shareGeo(im.geometry), im.material, 1); a.array.fill(0, q.i, q.i + 16); a.needsUpdate = true;
      f.instanceMatrix.array.set(q.asli); if (c) f.instanceColor = new THREE.InstancedBufferAttribute(c.array.slice(k * 3, k * 3 + 3), 3);
      if (im.customDepthMaterial) f.customDepthMaterial = im.customDepthMaterial;
      f.castShadow = q.t.cast; f.receiveShadow = im.receiveShadow; f.frustumCulled = false; f.matrixAutoUpdate = false; C.add(f); e.bagian.push(f);
    }
    b.patah = bagian; this.patah.push(b); ikut.forEach((q) => { q.patah = []; });
    const kb = semua.find((q) => q.kabel != null); e.kb = kb ? kb.kabel : null; b.ikut = ikut; this.aktif.push(e);
    while (this.aktif.filter((q) => !q.turun).length > this.MAKS) this.aktif.find((q) => !q.turun).turun = 0.01;
    // tunggul (patah) atau gundukan tanah (tercabut)
    if (this._bebas.length) {
      const i = b.tg = this._bebas.pop(), r = b.jenis === 'listrik' ? 0.17 : b.jenis === 'lampu' ? 0.13 : Math.max(0.12, b.r), im = this.tunggul;
      this._m.compose(this._p.set(b.x, by - 0.12, b.z), this._q.setFromAxisAngle(this._x.set(0, 1, 0), b.x * 3), J.patah ? this._s.set(r, J.patah + 0.1, r) : this._s.set(r * 3.4, 0.34, r * 3.4)); this._s.set(1, 1, 1);
      this._m.toArray(im.instanceMatrix.array, i * 16); im.instanceMatrix.needsUpdate = true;
      im.instanceColor.setXYZ(i, ...(J.patah ? b.jenis === 'kecil' ? this.W.kulit : b.jenis === 'lampu' ? this.W.besi : this.W.semen : this.W.tanah).toArray()); im.instanceColor.needsUpdate = true;
    }
    semua.forEach((q) => { if (q.kolam != null) W.kolam(q, false); });
    this._gerak(e); AudioSys.patah(b.benda === 'pohon' ? (J.patah ? 0.6 : 1) : 0.8, b.benda === 'pohon');
    if (!J.patah) for (let i = 0; i < 4; i++) FX.smoke(b.x, b.z, 0.5, 0x7a6244, 0.4);
    return true;
  },
  // arah rebah mengikuti laju mobil; kalau ujungnya masuk gedung, dibelokkan sedikit
  _arah(b, dx, dz, L) {
    const W = MalangWorld;
    for (const a of [0, 0.45, -0.45, 0.9, -0.9]) {
      const c = Math.cos(a), s = Math.sin(a), x = dx * c - dz * s, z = dx * s + dz * c;
      if ([0.6, 1].every((k) => { const o = { x: b.x + x * L * k, z: b.z + z * L * k, vx: 0, vz: 0, radius: 0.3 }, x0 = o.x, z0 = o.z; W.collide(o); return o.x === x0 && o.z === z0; })) return [x, z];
    }
    return [dx, dz];
  },
  _gerak(e) {
    this._q.setFromAxisAngle(this._x.set(e.dz, 0, -e.dx), e.th);
    this._m.compose(this._p.set(e.x, e.y - e.turun, e.z), this._q, this._s).multiply(this._a.makeTranslation(-e.bx, -e.py, -e.bz));
    for (const f of e.bagian) { f.matrix.copy(this._m); f.matrixWorldNeedsUpdate = true; }
  },
  update(dt, p) {
    if (!this.scene || (!this.aktif.length && !this.patah.length)) return;
    for (let i = this.aktif.length - 1; i >= 0; i--) {
      const e = this.aktif[i], J = e.J; e.usia += dt;
      if (e.rebah < 0 || e.w || e.vx || e.vz || e.y > e.dasar + 0.01) {
        // pangkal terdorong lalu tergeletak, batang berputar makin cepat karena beratnya sendiri
        const r = Math.max(0.1, e.b.r * 0.8), gy = e.dasar = World.heightAt(e.x, e.z) + r;
        if (J.patah) {
          e.x += e.vx * dt; e.z += e.vz * dt; const k = Math.exp(-dt * (e.y > gy + 0.02 ? 0.6 : 5)); e.vx *= k; e.vz *= k; if (Math.hypot(e.vx, e.vz) < 0.08) e.vx = e.vz = 0;
          e.vy -= 9.8 * dt; e.y += e.vy * dt; if (e.y < gy) { e.y = gy; e.vy = 0; }
        } else e.y = e.by + r * Math.min(1, e.th / 1.2);
        const L = e.H * 0.8, lereng = Math.atan2(World.heightAt(e.x + e.dx * L, e.z + e.dz * L) + (J.patah ? 0 : 0.05) - e.y, L), ujung = Math.PI / 2 - lereng - J.sudut;
        e.w += J.jatuh * Math.sin(e.th + 0.04) * dt; e.th += e.w * dt;
        if (e.th >= ujung) {
          e.th = ujung;
          if (e.rebah < 0) { e.rebah = e.usia; this._jatuh(e, p); }
          e.w = e.w > 0.5 ? -e.w * 0.2 : 0;
        }
      }
      if (e.kb != null && !e.kabel) { const f = Math.min(1, e.th / 1.3); this._kabel(e.kb, f); if (f === 1) e.kabel = true; }
      if (e.usia > this.LAMA && !e.turun) e.turun = 0.01;
      if (e.turun) { e.turun += dt * 1.1; if (e.turun > (J.patah ? 1.2 : 2.6)) { this._buang(e); this.aktif.splice(i, 1); continue; } }
      if (!e.diam) { this._gerak(e); }
      e.diam = !e.turun && e.rebah >= 0 && !e.w && !e.vx && !e.vz && e.y <= e.dasar + 0.01;
    }
    // sudah jauh di belakang: berdiri lagi (tak terlihat pemain)
    this._t -= dt; if (this._t > 0 || !p) return; this._t = 0.5;
    const J = MalangWorld.viewDist + 25;
    for (let i = this.patah.length - 1; i >= 0; i--) { const b = this.patah[i]; if (Math.hypot(b.x - p.x, b.z - p.z) > J) { this._pulih(b); this.patah.splice(i, 1); } }
  },
  // batang menyentuh tanah
  _jatuh(e, p) {
    const pohon = e.b.benda === 'pohon', d = p ? Math.hypot(p.x - e.x, p.z - e.z) : 99, dekat = U.clamp(1 - d / 45, 0, 1), n = pohon ? (e.J.patah ? 5 : 9) : 4;
    for (let i = 0; i < n; i++) { const k = e.H * U.rand(0.3, 1); FX.smoke(e.x + e.dx * k + U.rand(-1, 1), e.z + e.dz * k + U.rand(-1, 1), 0.5, pohon ? 0x8a7a5c : 0xa8a49a, 0.4); }
    const x = e.x + e.dx * e.H * 0.75, z = e.z + e.dz * e.H * 0.75, y = World.heightAt(x, z);
    if (pohon) { Rusak.serpih(x, y, z, e.J.patah ? 5 : 9, ['daun', 'daun', 'kulit'], 0, 0); } else { Rusak.serpih(x, y + 0.2, z, 4, ['semen', 'gelap', 'kaca'], 0, 0); FX.sparks(x, y + 0.3, z, 8); }
    if (dekat > 0) { AudioSys.crash((e.J.patah ? 6 : 13) * dekat); Rusak.guncang = Math.max(Rusak.guncang, e.J.goyang * dekat); }
  },
  _buang(e) { for (const f of e.bagian) { this.scene.remove(f); MalangWorld._freeGpu({ im: f }); } e.bagian.length = 0; },
  _pulih(b) {
    for (const q of b.patah) { const a = q.t.im.instanceMatrix; a.array.set(q.asli, q.i); a.needsUpdate = true; }
    b.patah = null; const semua = [b, ...(b.ikut || [])]; b.ikut = null; semua.forEach((q) => { q.patah = null; });
    if (b.tg != null) { this.tunggul.instanceMatrix.array.fill(0, b.tg * 16, b.tg * 16 + 16); this.tunggul.instanceMatrix.needsUpdate = true; this._bebas.push(b.tg); b.tg = null; }
    semua.forEach((q) => { if (q.kabel != null) this._kabel(q.kabel, 0); if (q.kolam != null) MalangWorld.kolam(q, true); });
    for (let i = this.aktif.length - 1; i >= 0; i--) if (this.aktif[i].b === b) { this._buang(this.aktif[i]); this.aktif.splice(i, 1); }
  },
  // semua berdiri lagi (mulai balapan)
  bersih() { this.patah.forEach((b) => this._pulih(b)); this.patah.length = 0; },
  // kabel listrik ikut turun di sisi tiang yang patah. f = 0 (tegang) … 1 (menyentuh tanah)
  _kabel(k, f) {
    const K = MalangWorld._kabel; if (!K) return; K.f[k] = f;
    for (const c of K.petak) {
      let ada = false; const A = c.g.attributes.position.array, I = c.ujung;
      for (let i = 0, n = c.u.length; i < n; i++) {
        const a = I[i * 2], b = I[i * 2 + 1]; if (a !== k && b !== k) continue;
        if (!c.y0) c.y0 = Float32Array.from({ length: n }, (_, j) => A[j * 3 + 1]);
        ada = true; const u = c.u[i], t = Math.min(1, K.f[a] * (1 - u) + K.f[b] * u), y = K.y[a] + (K.y[b] - K.y[a]) * u + 0.12;
        A[i * 3 + 1] = c.y0[i] + (y - c.y0[i]) * t;
      }
      if (ada) c.g.attributes.position.needsUpdate = true;
    }
  },
};
