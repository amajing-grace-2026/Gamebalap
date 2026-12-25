/* =========================================================================
   LALU LINTAS KOTA (lajur kiri), PARTIKEL, dan TABRAKAN ANTAR-MOBIL
   ========================================================================= */
const Traffic = {
  cars: [], // perilakunya ada di MalangTraffic (world-malang.js)
  COLORS: ['#9aa3ad', '#f2f2f2', '#2b2f36', '#4a0d1a', '#0d3b2e', '#6b5a3e', '#1d2c4d', '#c9c2a8', '#d9b400', '#3c3c44'],
};

/* ---------------- tabrakan mobil vs mobil ---------------- */
function collideCars(a, b, bKinematic) {
  let maxV = 0;
  const afx = Math.sin(a.h), afz = Math.cos(a.h);
  const bfx = Math.sin(b.h), bfz = Math.cos(b.h);
  if (Math.abs(a.x - b.x) > 9 || Math.abs(a.z - b.z) > 9) return 0;
  for (const ka of a.circles) {
    for (const kb of b.circles) {
      const ax = a.x + afx * a.cOff * ka, az = a.z + afz * a.cOff * ka;
      const bx = b.x + bfx * b.cOff * kb, bz = b.z + bfz * b.cOff * kb;
      const dx = ax - bx, dz = az - bz;
      const d = Math.hypot(dx, dz);
      const minD = a.cRad + b.cRad;
      if (d < minD && d > 1e-4) {
        const nx = dx / d, nz = dz / d, pen = minD - d;
        if (bKinematic) { a.x += nx * pen; a.z += nz * pen; } else {
          a.x += nx * pen / 2; a.z += nz * pen / 2; b.x -= nx * pen / 2; b.z -= nz * pen / 2;
        }
        const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
        if (vn < 0) {
          const e = 0.35;
          if (bKinematic) {
            const j = -(1 + e) * vn;
            a.vx += j * nx; a.vz += j * nz;
          } else {
            const j = -(1 + e) * vn / 2;
            a.vx += j * nx; a.vz += j * nz; b.vx -= j * nx; b.vz -= j * nz;
            if (b.w !== undefined) b.w += (bfx * nz - bfz * nx) * kb * 0.08 * -vn;
          }
          if (a.w !== undefined) a.w += (afx * nz - afz * nx) * ka * 0.08 * -vn;
          maxV = Math.max(maxV, -vn);
        }
      }
    }
  }
  return maxV;
}

/* ---------------- partikel: asap ban & percikan ---------------- */
const FX = {
  pool: [],
  init(scene) {
    const smokeTex = Tex.radial('rgba(200,200,220,0.55)', 'rgba(200,200,220,0)', 64);
    const sparkTex = Tex.radial('rgba(255,220,120,1)', 'rgba(255,120,0,0)', 32);
    // kualitas Rendah: pool lebih kecil (60 = 45 asap + 15 percikan)
    const low = World.quality === 'low';
    this.nSmoke = low ? 45 : 150; this.nAll = low ? 60 : 180;
    for (let i = 0; i < this.nAll; i++) {
      const spark = i >= this.nSmoke;
      const m = new THREE.SpriteMaterial({ map: spark ? sparkTex : smokeTex, transparent: true, depthWrite: false, blending: spark ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: 0 });
      const s = new THREE.Sprite(m);
      s.visible = false;
      scene.add(s);
      this.pool.push({ s, m, life: 0, max: 1, vx: 0, vy: 0, vz: 0, spark, size: 1 });
    }
    this.next = 0; this.nextSpark = this.nSmoke;
  },
  smoke(x, z, amount, tint) {
    if (!this.pool.length) return;
    const p = this.pool[this.next];
    this.next = this.next + 1 >= this.nSmoke ? 0 : this.next + 1;
    p.s.position.set(x + U.rand(-0.3, 0.3), 0.4 + World.heightAt(x, z), z + U.rand(-0.3, 0.3));
    p.vx = U.rand(-0.8, 0.8); p.vy = U.rand(0.6, 1.4); p.vz = U.rand(-0.8, 0.8);
    p.life = p.max = 1.2 + amount;
    p.size = 1.2 + amount;
    p.m.color.set(tint || 0xffffff);
    p.s.visible = true;
  },
  sparks(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const p = this.pool[this.nextSpark];
      this.nextSpark = this.nextSpark + 1 >= this.nAll ? this.nSmoke : this.nextSpark + 1;
      p.s.position.set(x, y, z);
      p.vx = U.rand(-7, 7); p.vy = U.rand(1, 6); p.vz = U.rand(-7, 7);
      p.life = p.max = U.rand(0.25, 0.6);
      p.size = 0.35;
      p.s.visible = true;
    }
  },
  update(dt) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.s.visible = false; continue; }
      const k = p.life / p.max;
      p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
      if (p.spark) { p.vy -= 18 * dt; p.m.opacity = k; p.s.scale.setScalar(p.size); } else {
        p.m.opacity = k * 0.5;
        const sc = p.size * (1 + (1 - k) * 3);
        p.s.scale.set(sc, sc, 1);
      }
    }
  },
  clear() { this.pool.forEach((p) => { p.life = 0; p.s.visible = false; }); },
};
