/* =========================================================================
   KENDARAAN PARKIR: motor terlempar & rebah, mobil bergeser, berputar & penyok saat ditabrak
   Digambar berkelompok (InstancedMesh). Yang tertabrak digerakkan lewat matriksnya sendiri; mobil yang
   penyok dilepas menjadi salinan dengan bentuk & bahan yang sama → tidak ada shader baru saat bermain.
   ========================================================================= */
const Parkir = {
  // rem = perlambatan gesek (m/dtk²), I = inersia putar, w = putaran terbesar, ba = bagian benturan yang ditanggung penabrak
  JENIS: {
    mobil: { rem: 9.5, I: 1.7, w: 4, ba: 0.28, hit: 0.4, lingkar: [-1, 0, 1] },
    motor: { rem: 6.5, I: 0.5, w: 8, ba: 0.03, hit: 0.1, lingkar: [-1, 1] },
  },
  semua: [], aktif: [], geser: [], _sel: new Map(), _ada: new Set(), _t: 0, _cd: 0,
  init(scene) { this.bersih(); this.scene = scene; this.MAKS = World.quality === 'low' ? 8 : 16; this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._m = new THREE.Matrix4(); },
  // dipanggil MalangWorld._tiled untuk tiap kendaraan. e = isi matriks, o = { jenis, len, wid, n: jumlah bagian gambar }
  daftar(e, o) {
    const x = e[12], z = e[14], k = Math.round(x * 20) + ',' + Math.round(z * 20); if (this._ada.has(k)) return; this._ada.add(k);
    const b = { jenis: o.jenis, J: this.JENIS[o.jenis], n: o.n, hl: o.len / 2, hw: o.wid / 2, x, z, y: e[13], h: Math.atan2(e[8], e[0]), vx: 0, vz: 0, w: 0, phi: 0, vphi: 0, sisi: 0, dongak: 0, miring: 0, lift: 0, vy: 0, mentok: 0, cd: 0, ref: null, grup: null, kunci: [], ix: x, iz: z };
    b.asal = [b.x, b.y, b.z, b.h]; this.semua.push(b); this._masuk(b);
  },
  _masuk(b) {
    b.kunci.forEach((k) => { const L = this._sel.get(k), i = L.indexOf(b); if (i >= 0) L.splice(i, 1); }); b.kunci.length = 0; b.ix = b.x; b.iz = b.z;
    const R = b.hl + 2.2; for (let i = Math.floor((b.x - R) / 16); i <= Math.floor((b.x + R) / 16); i++) for (let j = Math.floor((b.z - R) / 16); j <= Math.floor((b.z + R) / 16); j++) { const k = i * 100003 + j, L = this._sel.get(k); b.kunci.push(k); if (L) L.push(b); else this._sel.set(k, [b]); }
  },
  di(x, z) { return this._sel.get(Math.floor(x / 16) * 100003 + Math.floor(z / 16)); },
  // lingkaran o (bagian mobil) menyentuh kendaraan parkir → keduanya terdorong. Hasil = kekuatan benturan bagi penabrak
  tabrak(o) {
    const L = this.di(o.x, o.z); if (!L) return 0; let hit = 0;
    for (let i = 0; i < L.length; i++) {
      const b = L[i], R = o.radius + b.hl + b.hw; if (Math.abs(o.x - b.x) > R || Math.abs(o.z - b.z) > R) continue;
      const v = this._sentuh(o, b, b.mentok > 0 ? (b.jenis === 'motor' ? 0.3 : 0.8) : o.ringan ? 0.9 : b.J.ba); if (v < 0) continue;
      const h = Math.max(0.1, v * (b.mentok > 0 && b.jenis === 'mobil' ? 0.8 : b.J.hit)); if (h > hit) { hit = h; o.nx = this.nx; o.nz = this.nz; o.benda = 'kendaraan'; }
    }
    return hit;
  },
  // -1 = tidak bersentuhan, selain itu laju benturan (m/dtk)
  _sentuh(o, b, ba) {
    const s = Math.sin(b.h), c = Math.cos(b.h), dx = o.x - b.x, dz = o.z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c, px = U.clamp(lx, -b.hw, b.hw), pz = U.clamp(lz, -b.hl, b.hl);
    let ax = lx - px, az = lz - pz, d = Math.hypot(ax, az), pen; if (d >= o.radius) return -1;
    if (d > 1e-5) { ax /= d; az /= d; pen = o.radius - d; } else { const ex = b.hw - Math.abs(lx), ez = b.hl - Math.abs(lz); if (ex < ez) { ax = lx < 0 ? -1 : 1; az = 0; pen = ex + o.radius; } else { ax = 0; az = lz < 0 ? -1 : 1; pen = ez + o.radius; } }
    const nx = ax * c + az * s, nz = -ax * s + az * c, rx = px * c + pz * s, rz = -px * s + pz * c, bb = 1 - ba; this.nx = nx; this.nz = nz;
    if (!b.ref && !this._cari(b)) return Math.max(0, World._resolve(o, nx, nz, pen)); // gambarnya belum dimuat: jadi tembok biasa
    if (!b.jalan) { b.jalan = true; this.aktif.push(b); } if (!b.pindah) { b.pindah = true; this.geser.push(b); }
    o.x += nx * pen * ba; o.z += nz * pen * ba; b.x -= nx * pen * bb; b.z -= nz * pen * bb;
    const vn = (o.vx - b.vx - b.w * rz) * nx + (o.vz - b.vz + b.w * rx) * nz; if (vn >= 0) return 0;
    const j = -1.25 * vn; o.vx += j * ba * nx; o.vz += j * ba * nz; b.vx -= j * bb * nx; b.vz -= j * bb * nz;
    b.w = U.clamp(b.w + (nz * rx - nx * rz) * j * bb / (b.J.I * (b.jenis === 'mobil' ? 1.6 : 2)), -b.J.w, b.J.w);
    this._akibat(o, b, -vn, b.x + rx, b.z + rz); return -vn;
  },
  _akibat(o, b, hv, x, z) {
    if (b.jenis === 'motor' && hv > 1.2) {
      if (!b.sisi) { const l = -this.nx * Math.cos(b.h) + this.nz * Math.sin(b.h); b.sisi = l > 0 ? -1 : 1; b.vphi = b.sisi * Math.min(7, 1.5 + hv * 0.4); }
      if (o.mobil && hv > 3) { const l = Math.hypot(o.vx, o.vz) || 1, fx = o.vx / l, fz = o.vz / l, s = (b.x - o.x) * fz - (b.z - o.z) * fx < 0 ? -1 : 1, d = Math.min(4.5, 1 + hv * 0.2); b.vx += fz * s * d; b.vz -= fx * s * d; b.w += U.rand(-1, 1) * Math.min(6, hv * 0.4); } // ke samping, tidak terseret di depan mobil
    }
    if (hv > 4) b.vy = Math.max(b.vy, Math.min(4.6, hv * (b.jenis === 'motor' ? 0.2 : 0.06)));
    const v = Math.hypot(b.vx, b.vz); if (v > 26) { b.vx *= 26 / v; b.vz *= 26 / v; }
    if (hv < 2.5 || b.cd > 0) return; b.cd = 0.35;
    const y = b.y + 0.55; Rusak.serpih(x, y, z, Math.min(8, 2 + Math.round(hv * 0.35)), ['cat', 'gelap', 'kaca'], b.vx, b.vz);
    if (b.jenis === 'mobil') { this._lepas(b); if (b.grup) { this._taruh(b); Rusak.penyok({ mesh: b.grup, x: b.x, z: b.z, h: b.h }, x, z, -this.nx, -this.nz, U.clamp(hv * 0.018, 0.08, 0.34)); } }
    if (this._cd <= 0 && o.pemain) { this._cd = 0.2; AudioSys.crash(Math.min(14, hv * (b.jenis === 'motor' ? 0.55 : 0.8))); FX.sparks(x, y, z, Math.min(10, Math.round(hv))); if (b.jenis === 'mobil' && hv > 5) AudioSys.horn(); }
  },
  // cari gambarnya di petak yang sudah dimuat
  _cari(b) {
    const L = []; for (const t of MalangWorld.tiled) {
      if (!t.parkir || t.mati || Math.abs(b.x - t.cx) > t.hx + 0.1 || Math.abs(b.z - t.cz) > t.hz + 0.1) continue; const A = t.im.instanceMatrix.array;
      for (let i = 0; i < A.length; i += 16) if (Math.abs(A[i + 12] - b.x) < 0.03 && Math.abs(A[i + 14] - b.z) < 0.03 && A[i + 5]) { L.push({ t, i, asli: A.slice(i, i + 16) }); break; }
    }
    if (L.length < b.n) return false; b.ref = L; b.jari = L.map((q) => q.t.im.geometry.boundingSphere.radius); return true;
  },
  _lepas(b) {
    if (b.grup || this.geser.filter((q) => q.grup).length >= this.MAKS) return;
    const g = b.grup = new THREE.Group(); g.rotation.order = 'YXZ';
    for (const q of b.ref) {
      const im = q.t.im, f = new THREE.InstancedMesh(MalangWorld._shareGeo(im.geometry), im.material, 1), c = im.instanceColor, k = q.i / 16; f.setMatrixAt(0, this._m.identity());
      if (c) f.instanceColor = new THREE.InstancedBufferAttribute(c.array.slice(k * 3, k * 3 + 3), 3); f.castShadow = q.t.cast; f.receiveShadow = im.receiveShadow; g.add(f);
      im.instanceMatrix.array.fill(0, q.i, q.i + 16); im.instanceMatrix.needsUpdate = true;
    }
    this.scene.add(g);
  },
  _taruh(b) {
    const y = b.y + b.lift + Math.abs(Math.sin(b.phi)) * 0.2;
    if (b.grup) { b.grup.position.set(b.x, y, b.z); b.grup.rotation.set(-b.dongak, b.h, b.phi + b.miring); return; }
    this._m.compose(this._p.set(b.x, y, b.z), this._q.setFromEuler(this._e.set(-b.dongak, b.h, b.phi + b.miring)), this._s); const j = Math.hypot(b.x - b.asal[0], b.z - b.asal[2]) + 1;
    b.ref.forEach((q, i) => { const im = q.t.im; this._m.toArray(im.instanceMatrix.array, q.i); im.instanceMatrix.needsUpdate = true; im.geometry.boundingSphere.radius = Math.max(im.geometry.boundingSphere.radius, b.jari[i] + j); });
  },
  _alas(x, z) { const h = World.heightAt(x, z), l = MalangWorld._lantai(x, z); return l != null && l > h ? l : h; },
  update(dt, p) {
    if (this._cd > 0) this._cd -= dt;
    for (let i = this.aktif.length - 1; i >= 0; i--) {
      const b = this.aktif[i], J = b.J; if (b.cd > 0) b.cd -= dt; if (b.mentok > 0) b.mentok -= dt;
      const v0 = Math.hypot(b.vx, b.vz), n = Math.min(6, Math.max(1, Math.ceil(v0 * dt / 0.3))), h = dt / n;
      for (let k = 0; k < n; k++) {
        b.x += b.vx * h; b.z += b.vz * h; b.h += b.w * h; const fx = Math.sin(b.h), fz = Math.cos(b.h), R = b.hw + 0.05, D = b.hl - b.hw;
        for (const q of J.lingkar) {
          const ox = b.x + fx * D * q, oz = b.z + fz * D * q, o = { x: ox, z: oz, vx: b.vx, vz: b.vz, radius: R, batang: true, ringan: b.jenis === 'motor' };
          MalangWorld.collide(o); if (o.x !== ox || o.z !== oz) b.mentok = 0.15;
          const L = this.di(ox, oz); if (L) for (let e = 0; e < L.length; e++) { const c = L[e]; if (c === b || Math.abs(c.x - ox) > c.hl + 1.2 || Math.abs(c.z - oz) > c.hl + 1.2) continue; this._sentuh(o, c, b.jenis === c.jenis ? 0.5 : b.jenis === 'motor' ? 0.97 : 0.05); }
          if (o.x !== ox || o.z !== oz || o.vx !== b.vx || o.vz !== b.vz) { b.x += o.x - ox; b.z += o.z - oz; b.w = U.clamp(b.w + ((o.vx - b.vx) * fz - (o.vz - b.vz) * fx) * D * q * 0.25 / J.I, -J.w, J.w); b.vx = o.vx; b.vz = o.vz; }
        }
      }
      const v = Math.hypot(b.vx, b.vz), f = (b.lift > 0.02 ? 1 : J.rem) * dt, r = v > f ? (v - f) / v : 0; b.vx *= r; b.vz *= r; b.w *= Math.exp(-dt * (b.lift > 0.02 ? 0.4 : v < 1 ? 7 : 2.2));
      b.vy -= 14 * dt; b.lift += b.vy * dt; if (b.lift <= 0) { b.lift = 0; b.vy = b.vy < -2.5 ? -b.vy * 0.25 : 0; }
      if (b.sisi) { b.vphi += b.sisi * 9 * Math.max(0.15, Math.abs(Math.sin(b.phi))) * dt; b.phi += b.vphi * dt; if (b.phi * b.sisi >= 1.42) { b.phi = b.sisi * 1.42; b.vphi = Math.abs(b.vphi) > 1.5 ? -b.vphi * 0.22 : 0; } }
      let a; if (b.jenis === 'mobil') { const g = World.probe(b.x, b.z, b.h, b.hl * 2, b.hw * 2), k = Math.min(1, dt * 8); a = g.y + 0.02; b.dongak += (g.pitch - b.dongak) * k; b.miring += (g.roll - b.miring) * k; } else a = this._alas(b.x, b.z) + 0.02; b.y += U.clamp(a - b.y, -4 * dt, 9 * dt);
      if (Math.abs(b.x - b.ix) + Math.abs(b.z - b.iz) > 0.6) this._masuk(b);
      this._taruh(b);
      if (!b.vx && !b.vz && Math.abs(b.w) < 0.05 && !b.lift && b.vy <= 0 && (!b.sisi || (Math.abs(b.phi) > 1.41 && !b.vphi)) && Math.abs(a - b.y) < 0.01) { b.w = b.vy = 0; b.jalan = false; this._masuk(b); this.aktif.splice(i, 1); }
    }
    // pemain sudah jauh: kembali ke tempat semula (tak terlihat)
    this._t -= dt; if (this._t > 0 || !p) return; this._t = 0.5; const V = MalangWorld.viewDist + 25;
    for (let i = this.geser.length - 1; i >= 0; i--) { const b = this.geser[i]; if (Math.hypot(b.x - p.x, b.z - p.z) > V && Math.hypot(b.asal[0] - p.x, b.asal[2] - p.z) > V) { this._pulih(b); this.geser.splice(i, 1); } }
  },
  _pulih(b) {
    if (b.grup) { Rusak.lepas(b.grup); this.scene.remove(b.grup); b.grup.children.forEach((f) => MalangWorld._freeGpu({ im: f })); b.grup = null; }
    (b.ref || []).forEach((q) => { const a = q.t.im.instanceMatrix; a.array.set(q.asli, q.i); a.needsUpdate = true; });
    [b.x, b.y, b.z, b.h] = b.asal; b.ref = null; b.jalan = b.pindah = false; b.vx = b.vz = b.w = b.dongak = b.miring = b.phi = b.vphi = b.sisi = b.lift = b.vy = b.mentok = b.cd = 0; const i = this.aktif.indexOf(b); if (i >= 0) this.aktif.splice(i, 1); this._masuk(b);
  },
  bersih() { this.geser.forEach((b) => this._pulih(b)); this.geser.length = 0; },
  // lalu lintas: melambat di belakang kendaraan yang terdampar di jalurnya, lalu menggesernya pelan-pelan supaya tidak macet
  lalin(c, target) {
    const fx = Math.sin(c.h), fz = Math.cos(c.h);
    for (const b of this.geser) {
      const rx = b.x - c.x, rz = b.z - c.z, d = rx * fx + rz * fz; if (d < -4 || d > 18 || Math.abs(rx * fz - rz * fx) > 2.4) continue;
      if (d > 0) target = Math.min(target, Math.max(3.5, (d - 6) * 1.6)); if (d > c.len / 2 + 3.5) continue;
      for (const q of c.circles) this._sentuh({ x: c.x + fx * c.cOff * q, z: c.z + fz * c.cOff * q, vx: c.vx, vz: c.vz, radius: c.cRad }, b, 0);
    }
    return target;
  },
};
