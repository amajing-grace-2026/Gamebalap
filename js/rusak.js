/* =========================================================================
   KERUSAKAN: bodi penyok, serpihan, asap kap, guncangan kamera
   Bentuk mobil dipakai bersama banyak mobil, jadi yang penyok adalah salinannya;
   CarFactory.dispose memanggil lepas() → keluar garasi = mobil mulus lagi.
   ========================================================================= */
const Rusak = {
  kepingan: [], next: 0, guncang: 0, _asap: 0,
  init(scene) {
    const g = new THREE.BoxGeometry(1, 1, 1), W = { cat: 0x8f949c, gelap: 0x15161a, kaca: 0xbfd4de, kulit: 0x4a3420, daun: 0x3c5c22, semen: 0x8b877e };
    this.mat = {};
    for (const k in W) this.mat[k] = new THREE.MeshStandardMaterial({ color: new THREE.Color(W[k]).convertSRGBToLinear(), roughness: 0.7 });
    for (let i = 0, n = World.quality === 'low' ? 12 : 28; i < n; i++) {
      const m = new THREE.Mesh(g, this.mat.gelap); m.visible = false; scene.add(m);
      this.kepingan.push({ m, t: 0, v: new THREE.Vector3(), r: new THREE.Vector3(), y: 0 });
    }
  },
  serpih(x, y, z, n, jenis, vx, vz) {
    for (let i = 0; i < n; i++) {
      const p = this.kepingan[this.next], j = U.pick(jenis), s = j === 'daun' ? 0.13 : U.rand(0.06, 0.2);
      this.next = (this.next + 1) % this.kepingan.length;
      p.m.material = this.mat[j]; p.m.scale.set(s, s * (j === 'daun' ? 0.1 : 0.3), s * U.rand(0.6, 1.6)); p.m.visible = true;
      p.m.position.set(x + U.rand(-0.4, 0.4), y + (j === 'daun' ? U.rand(1.5, 3.2) : U.rand(0, 0.6)), z + U.rand(-0.4, 0.4));
      p.v.set(vx * 0.35 + U.rand(-4, 4), j === 'daun' ? U.rand(-0.5, 1) : U.rand(2, 6), vz * 0.35 + U.rand(-4, 4)); p.r.set(U.rand(-9, 9), U.rand(-9, 9), U.rand(-9, 9));
      p.jatuh = j === 'daun' ? 3 : 16; p.t = U.rand(1.6, 3); p.y = World.heightAt(x, z) + 0.05;
    }
  },
  update(dt, p) {
    for (const k of this.kepingan) {
      if (k.t <= 0) continue;
      k.t -= dt; if (k.t <= 0) { k.m.visible = false; continue; }
      const q = k.m.position; if (q.y <= k.y && k.v.y <= 0) { k.v.y = Math.abs(k.v.y) > 2 ? -k.v.y * 0.35 : 0; k.v.x *= 0.6; k.v.z *= 0.6; k.r.multiplyScalar(0.5); q.y = k.y; } else k.v.y -= k.jatuh * dt;
      q.addScaledVector(k.v, dt); k.m.rotation.x += k.r.x * dt; k.m.rotation.y += k.r.y * dt; k.m.rotation.z += k.r.z * dt;
    }
    // kap berasap setelah benturan keras; makin rusak makin tebal & gelap
    if (p && p.rusak > 0.3) {
      this._asap -= dt;
      if (this._asap <= 0) {
        this._asap = 0.34 - 0.24 * p.rusak; const d = p.model.shape.len * 0.36;
        FX.smoke(p.x + Math.sin(p.h) * d, p.z + Math.cos(p.h) * d, 0.1 + p.rusak * 0.5, p.rusak > 0.7 ? 0x3a3a3e : 0xb9bcc2, 0.95);
      }
    }
  },
  // mobil pemain membentur benda diam. b = { hit, x, z, nx, nz, benda }
  bentur(p, b) {
    const y = (p.gy || 0) + 0.55, n = Math.min(12, 3 + Math.round(b.hit * 0.6)), sebelum = Math.min(b.hit, 30);
    this.penyok(p, b.x, b.z, b.nx, b.nz, U.clamp(0.05 + b.hit * 0.014, 0.06, 0.34));
    p.rusak = Math.min(1, (p.rusak || 0) + b.hit / 55);
    this.guncang = Math.max(this.guncang, Math.min(0.45, b.hit * 0.022));
    this.serpih(b.x, y, b.z, n, b.benda === 'pohon' ? ['kulit', 'daun', 'daun', 'cat', 'gelap'] : b.benda === 'tiang' ? ['semen', 'cat', 'gelap', 'kaca'] : ['cat', 'gelap', 'kaca'], b.nx * sebelum, b.nz * sebelum);
    if (b.benda !== 'pohon') FX.sparks(b.x, y, b.z, Math.min(14, Math.round(b.hit)));
    for (let i = 0; i < Math.min(5, b.hit / 3); i++) FX.smoke(b.x, b.z, 0.3, b.benda === 'pohon' ? 0x9a8a6a : 0xb5b0a6, 0.5);
  },
  // tekan bodi ke dalam di titik (x,z) searah (nx,nz). v = pemain atau mobil lalu lintas
  penyok(v, x, z, nx, nz, D) {
    const root = v.mesh, ud = root.userData, akar = ud.body || root, s = Math.sin(v.h), c = Math.cos(v.h), dx = x - v.x, dz = z - v.z;
    const lx = dx * c - dz * s, lz = dx * s + dz * c, ax = nx * c - nz * s, az = nx * s + nz * c;
    const lewati = new Set((ud.wheels || []).map((w) => w.pivot)), L = [];
    (function cari(o) { if (lewati.has(o)) return; if (o.isMesh && o.visible && o.geometry.attributes.normal && (o.material.isMeshStandardMaterial || o.material.isMeshPhongMaterial || Array.isArray(o.material))) L.push(o); o.children.forEach(cari); })(akar);
    root.updateMatrixWorld(true);
    const inv = akar.matrixWorld.clone().invert(), M = new THREE.Matrix4(), B = new THREE.Matrix4(), q = new THREE.Vector3(), a = new THREE.Vector3(), R = 0.62 + D, MAKS = 0.45, rec = ud.penyok || (ud.penyok = []);
    for (const o of L) {
      M.multiplyMatrices(inv, o.matrixWorld); B.copy(M).invert();
      let r = rec.find((e) => e.o === o), P = (r ? r.asli : o.geometry).attributes.position, G = null, N = null, Q = null;
      for (let i = 0, n = P.count; i < n; i++) {
        a.fromBufferAttribute(P, i).applyMatrix4(M);
        const ex = a.x - lx, ez = a.z - lz, m = ex * ax + ez * az, l = ex * az - ez * ax;
        if (l > R || l < -R || m > 1.3 || m < -0.7 || a.y > 1.7) continue;
        if (!G) {
          if (!r) { const g = o.geometry.clone(); g.userData = {}; r = { o, asli: o.geometry }; rec.push(r); o.geometry = g; }
          G = o.geometry; Q = G.attributes.position; N = G.attributes.normal;
        }
        const e = 1 - (l / R) * (l / R), f = e * e * U.clamp(1 - m / 1.3, 0, 1) * (a.y > 1.1 ? (1.7 - a.y) / 0.6 : 1);
        const kr = Math.sin(a.x * 17 + a.y * 23) * Math.cos(a.z * 19 + a.y * 11);
        q.fromBufferAttribute(Q, i).applyMatrix4(M); const t = D * f * (1 + 0.35 * kr);
        q.x += ax * t; q.z += az * t; q.y += kr * t * 0.25;
        const g = Math.hypot(q.x - a.x, q.y - a.y, q.z - a.z); if (g > MAKS) q.sub(a).multiplyScalar(MAKS / g).add(a);
        q.applyMatrix4(B); Q.setXYZ(i, q.x, q.y, q.z);
        q.fromBufferAttribute(N, i); const h = f * Math.min(0.9, D * 3.2);
        q.x += h * Math.sin(a.y * 21 + a.x * 13); q.y += h * Math.sin(a.x * 19 + a.z * 11); q.z += h * Math.sin(a.z * 23 + a.y * 9); q.normalize(); N.setXYZ(i, q.x, q.y, q.z);
      }
      if (G) { Q.needsUpdate = N.needsUpdate = true; if (Q.data) Q.data.needsUpdate = true; if (N.data) N.data.needsUpdate = true; }
    }
  },
  lepas(root) {
    const L = root.userData.penyok; if (!L) return;
    L.forEach((r) => { r.o.geometry.dispose(); r.o.geometry = r.asli; }); root.userData.penyok = null;
  },
};
