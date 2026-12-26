/* =========================================================================
   PEMUAT BERTAHAP KOTA MALANG
   Kota dibagi menjadi "bagian" (petak 200 m, atau potongan ±120 m di kawasan rinci). Sebuah bagian
   hanya berisi daftar pekerjaan (cara membuat isinya). Bentuk 3D-nya baru dibuat ketika kamera
   mendekat, dicicil beberapa milidetik per frame supaya game tidak tersendat, lalu dibuang lagi
   dari RAM & GPU setelah tertinggal jauh.
     jarak muat V (bawaan 300 m)  : yang digambar
     V + SIAP                     : mulai disiapkan, jadi sudah jadi sebelum terlihat
     V + BUANG                    : dibuang
   ========================================================================= */
Object.assign(MalangWorld, {
  TILE: 200, SIAP: 60, BUANG: 130,

  _mulaiMuat() {
    this.tiled = []; this.secs = new Map(); this.dekat = []; this.marks = [];
    this._antre = []; this._nyala = []; this._panas = []; this._sink = null; this._last = null; this._cepat = 0;
    this.stat = { buat: 0, buang: 0, maks: 0 };
    this._lantaiMulai();
  },
  // ---- bagian & pekerjaannya
  _bagian(key, x0, x1, z0, z1) {
    let s = this.secs.get(key);
    if (!s) this.secs.set(key, (s = { key, x0, x1, z0, z1, jobs: [], i: 0, it: null, subs: null, data: {}, d: 0 }));
    return s;
  },
  _petak(x, z, S = this.TILE, id = '') {
    const i = Math.floor(x / S), j = Math.floor(z / S);
    return this._bagian(id + i + ',' + j, i * S - 12, (i + 1) * S + 12, j * S - 12, (j + 1) * S + 12);
  },
  // kawasan rinci: gen = fungsi pembuat isi (generator; tiap `yield` = titik jeda)
  _kawasan(key, x0, x1, z0, z1, gen) { this._bagian(key, x0, x1, z0, z1).jobs.push(gen); },
  // jalankan satu langkah kecil; true = bagian ini selesai
  _langkah(s) {
    if (!s.subs) { s.subs = []; s.i = 0; s.it = null; s.data = {}; }
    this._sink = s;
    try {
      if (s.it) { if (s.it.next().done) { s.it = null; s.i++; } } else if (s.i < s.jobs.length) { const r = s.jobs[s.i](s); if (r && r.next) s.it = r; else s.i++; }
    } catch (e) { console.error('Bagian gagal dibuat', s.key, e); s.it = null; s.i++; }
    this._sink = null;
    if (s.i >= s.jobs.length && !s.it) { s.jadi = true; s.data = {}; this.stat.buat++; return true; }
    return false;
  },
  _buang(s) {
    const mt = new Set();
    s.subs.forEach((t) => {
      if (t.on) World.scene.remove(t.im);
      t.mati = true; if (t.lt) this._lupakan(t); this._freeGpu(t);
      (Array.isArray(t.im.material) ? t.im.material : [t.im.material]).forEach((m) => { if (m.milik) mt.add(m); });
    });
    mt.forEach((m) => { ['map', 'emissiveMap'].forEach((k) => { if (m[k] && m[k].milik) m[k].dispose(); }); m.dispose(); });
    s.subs = null; s.jadi = false; s.it = null; s.data = {}; this.stat.buang++;
    this.tiled = this.tiled.filter((t) => !t.mati);
  },
  // fn dijalankan sekali ketika kamera pertama kali berada dalam r meter (model .glb & landmark)
  _dekat(x, z, r, fn) { this.dekat.push({ x, z, r, fn }); },

  // ---- pembuat mesh
  _shareGeo(geo) {
    const g = new THREE.BufferGeometry();
    g.setIndex(geo.index);
    Object.keys(geo.attributes).forEach((k) => g.setAttribute(k, geo.attributes[k]));
    geo.groups.forEach((gr) => g.addGroup(gr.start, gr.count, gr.materialIndex));
    return g;
  },
  // fill(k, m, c): isi matriks m (& warna c bila opts.color) untuk instance ke-k. opts.at(k) = [x, z] (opsional, mempercepat)
  _tiled(scene, geo, mat, n, fill, opts = {}) {
    if (!n) return;
    const S = this.TILE, m = new THREE.Matrix4(), c = new THREE.Color(), cells = new Map(), e = m.elements;
    for (let k = 0; k < n; k++) {
      let x, z;
      if (opts.at) { const p = opts.at(k); x = p[0]; z = p[1]; } else { fill(k, m, c); x = e[12]; z = e[14]; if (opts.parkir && opts.parkir.jenis) Parkir.daftar(e, opts.parkir); }
      const key = Math.floor(x / S) * 100003 + Math.floor(z / S);
      let L = cells.get(key);
      if (!L) cells.set(key, (L = { x, z, k: [] }));
      L.k.push(k);
    }
    cells.forEach((L) => { if (this._sink) this._inst(geo, mat, L.k, fill, opts); else this._petak(L.x, L.z).jobs.push(() => this._inst(geo, mat, L.k, fill, opts)); });
  },
  // satu InstancedMesh; bounding sphere dihitung dari isinya (r128 memakai geometri dasar untuk culling)
  _inst(geo, mat, L, fill, opts = {}) {
    const n = L.length;
    if (!n) return;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const gR = geo.boundingSphere.radius + geo.boundingSphere.center.length(), im = new THREE.InstancedMesh(this._shareGeo(geo), mat, n);
    const A = im.instanceMatrix.array, C = opts.color ? new Float32Array(n * 3) : null, m = new THREE.Matrix4(), c = new THREE.Color();
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, s2 = 0;
    for (let j = 0; j < n; j++) {
      const o = j * 16; fill(L[j], m, c); m.toArray(A, o);
      if (C) { C[j * 3] = c.r; C[j * 3 + 1] = c.g; C[j * 3 + 2] = c.b; }
      const x = A[o + 12], y = A[o + 13], z = A[o + 14];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      s2 = Math.max(s2, A[o] * A[o] + A[o + 1] * A[o + 1] + A[o + 2] * A[o + 2], A[o + 4] * A[o + 4] + A[o + 5] * A[o + 5] + A[o + 6] * A[o + 6], A[o + 8] * A[o + 8] + A[o + 9] * A[o + 9] + A[o + 10] * A[o + 10]);
    }
    if (C) im.instanceColor = new THREE.InstancedBufferAttribute(C, 3);
    im.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + gR * Math.sqrt(s2));
    im.receiveShadow = !!opts.receive; im.castShadow = !!opts.cast;
    if (opts.depth) im.customDepthMaterial = opts.depth;
    this._addTile(im, { lantai: opts.lantai, cast: opts.cast, max: opts.max, roboh: opts.roboh, parkir: !!opts.parkir, box: { min: { x: x0, z: z0 }, max: { x: x1, z: z1 } } });
  },
  // mesh sekota yang kecil datanya (jalan utama, trotoar, sungai) → dipotong per petak, tetap di RAM
  _chunk(scene, mesh, order) {
    const g = mesh.geometry, P = g.attributes.position.array, I = g.index ? g.index.array : null, n = I ? I.length : P.length / 3, S = this.TILE, cells = new Map();
    for (let i = 0; i < n; i += 3) {
      const a = I ? I[i] : i, key = (Math.floor(P[a * 3] / S) + 500) * 1000 + Math.floor(P[a * 3 + 2] / S) + 500;
      let L = cells.get(key);
      if (!L) cells.set(key, (L = []));
      L.push(a, I ? I[i + 1] : i + 1, I ? I[i + 2] : i + 2);
    }
    const map = new Int32Array(P.length / 3);
    cells.forEach((L) => {
      const q = new THREE.BufferGeometry(), old = [], ix = new Uint32Array(L.length);
      L.forEach((v, i) => { let w = map[v]; if (!w) { old.push(v); w = map[v] = old.length; } ix[i] = w - 1; });
      for (const k in g.attributes) {
        const src = g.attributes[k], z = src.itemSize, A = new Float32Array(old.length * z);
        old.forEach((v, i) => { for (let e = 0; e < z; e++) A[i * z + e] = src.array[v * z + e]; });
        q.setAttribute(k, new THREE.BufferAttribute(A, z));
      }
      old.forEach((v) => { map[v] = 0; });
      q.setIndex(new THREE.BufferAttribute(old.length < 65536 ? new Uint16Array(ix) : ix, 1));
      const m = new THREE.Mesh(q, mesh.material);
      m.receiveShadow = mesh.receiveShadow; m.renderOrder = order;
      this._addTile(m, { ground: true });
    });
  },
  // daftarkan mesh: belum masuk scene, _pindai yang menampilkan & melepasnya
  _addTile(im, o = {}) {
    const g = im.geometry;
    if (!o.box && !g.boundingBox) g.computeBoundingBox();
    if (!g.boundingSphere) g.computeBoundingSphere();
    const B = o.box || g.boundingBox;
    im.matrixAutoUpdate = false;
    if (this._murah) im.material = Array.isArray(im.material) ? im.material.map(this._murah) : this._murah(im.material);
    const t = { im, cx: (B.min.x + B.max.x) / 2, cz: (B.min.z + B.max.z) / 2, hx: (B.max.x - B.min.x) / 2, hz: (B.max.z - B.min.z) / 2, cast: !!o.cast, max: o.max, roboh: o.roboh, parkir: !!o.parkir, ground: !!o.ground, lantai: !!o.lantai, on: false, tunggu: false, d: 0 };
    if (this._sink) this._sink.subs.push(t);
    this.tiled.push(t);
  },
  _freeGpu(t) {
    const g = t.im.geometry;
    if (t.im.isInstancedMesh) { // bentuk dasarnya dipakai bersama petak lain → jangan ikut dibuang
      const a = g.attributes, i = g.index;
      g.attributes = {}; g.index = null; g.dispose(); g.attributes = a; g.index = i;
      t.im.dispose();
    } else g.dispose();
  },
  // kualitas Rendah: bahan tanpa pantulan lingkungan memakai pencahayaan Phong (lebih ringan, rupa nyaris sama)
  _cheapMats() {
    const done = new Map(), conv = this._murah = (m) => {
      if (!m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.envMap || m.metalness > 0.05 || m.normalMap || m.roughnessMap) return m;
      let p = done.get(m);
      if (p) return p;
      p = new THREE.MeshPhongMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, vertexColors: m.vertexColors, side: m.side, flatShading: m.flatShading, specular: 0x000000, shininess: 1, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
      if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { p.onBeforeCompile = m.onBeforeCompile; p.customProgramCacheKey = m.customProgramCacheKey; }
      if (m.milik) p.milik = true; else done.set(m, p);
      return p;
    };
    this.tiled.forEach((t) => { t.im.material = Array.isArray(t.im.material) ? t.im.material.map(conv) : conv(t.im.material); });
    if (World.buildingMats) World.buildingMats = World.buildingMats.map((m) => done.get(m) || m);
  },

  // ---- dipanggil tiap frame
  _tileTick(dt, cam) {
    if (!this.secs || !cam) return;
    const x = cam.position.x, z = cam.position.z, L = this._last || (this._last = { x: 1e9, z: 1e9, vx: 0, vz: 0 }), loncat = Math.hypot(x - L.x, z - L.z) > 60;
    if (!loncat && dt > 0) { const k = Math.min(1, dt * 4); L.vx += ((x - L.x) / dt - L.vx) * k; L.vz += ((z - L.z) / dt - L.vz) * k; } else if (loncat) L.vx = L.vz = 0;
    L.x = x; L.z = z; this._tt -= dt;
    if (this._panas.length) { this._panas.forEach((t) => { t.im.frustumCulled = true; }); this._panas.length = 0; }
    if (loncat || this._tt <= 0) { this._tt = 0.2; this._pindai(x, z); this._lampuKota(x, z); }
    if (loncat) { this._kebut(170); this._cepat = 2; } else { this._cepat -= dt; this._cicil(this._cepat > 0 ? 9 : 2.2); }
    this._lantaiTick(dt);
  },
  // satu lampu sorot kota dipakai bergantian oleh landmark terdekat (jumlah lampu tetap → shader tidak pernah disusun ulang)
  _titikLampu(g, y, warna, kuat, jauh) { (this._titik || (this._titik = [])).push({ x: g.position.x, y: g.position.y + y, z: g.position.z, warna, kuat, jauh }); },
  _lampuKota(x, z) {
    const L = this.lampuKota, T = this._titik; if (!L) return;
    let b = null, bd = 1e9; if (T) for (const t of T) { const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; b = t; } }
    if (!b) return; if (this._tl !== b) { this._tl = b; L.position.set(b.x, b.y, b.z); L.color.set(b.warna); L.distance = b.jauh; }
    L.intensity = b.kuat * U.clamp((260 - bd) / 60, 0, 1);
  },
  // tentukan apa yang harus dibuat, ditampilkan, dilepas, dan dibuang
  _pindai(x, z) {
    const V = this.viewDist, scene = World.scene, L = this._last, jauh = (a0, a1, b0, b1, px, pz) => Math.hypot(Math.max(0, a0 - px, px - a1), Math.max(0, b0 - pz, pz - b1));
    // titik di depan arah laju didahulukan
    const fx = x + U.clamp(L.vx * 2, -80, 80), fz = z + U.clamp(L.vz * 2, -80, 80);
    this._antre.length = 0;
    this.secs.forEach((s) => {
      s.d = jauh(s.x0, s.x1, s.z0, s.z1, x, z);
      if (s.d < V + this.SIAP) { if (!s.jadi) { s.p = Math.min(s.d, jauh(s.x0, s.x1, s.z0, s.z1, fx, fz)); this._antre.push(s); } } else if (s.subs && s.d > V + this.BUANG) this._buang(s);
    });
    this._antre.sort((a, b) => a.p - b.p);
    this._nyala.length = 0;
    for (let i = 0; i < this.tiled.length; i++) {
      const t = this.tiled[i], d = Math.hypot(Math.max(0, Math.abs(t.cx - x) - t.hx), Math.max(0, Math.abs(t.cz - z) - t.hz)), R = t.max ? Math.min(t.max, V) : V;
      t.d = d;
      if (t.on ? d > R + 40 : d > R + 15) {
        if (t.on) { scene.remove(t.im); t.on = false; this._freeGpu(t); }
        continue;
      }
      if (!t.on) this._nyala.push(t); else this._urut(t);
    }
    this._nyala.sort((a, b) => a.d - b.d);
    this.marks.forEach((m) => { m.g.visible = Math.hypot(Math.max(0, Math.abs(m.cx - x) - m.hx), Math.max(0, Math.abs(m.cz - z) - m.hz)) < V + 20; });
    for (let i = 0; i < this.dekat.length; i++) { const q = this.dekat[i]; if (Math.hypot(q.x - x, q.z - z) < q.r) { this.dekat.splice(i, 1); const n = scene.children.length; q.fn(); scene.children.slice(n).forEach((g) => { if (g.isGroup) this._tandai(g); }); break; } } // satu per giliran
  },
  // gedung dekat digambar lebih dulu supaya yang tertutup di belakangnya tak perlu diwarnai
  _urut(t) {
    if (!t.ground && !t.im.material.transparent) t.im.renderOrder = t.d < 60 ? -4 : t.d < 150 ? -3 : t.d < 300 ? -2 : -1;
    if (t.cast) t.im.castShadow = t.d < 100;
  },
  // tampilkan; frame pertama digambar walau di luar pandangan supaya datanya langsung terunggah ke GPU (tidak menumpuk saat kamera menoleh)
  _tampil(t) {
    if (t.mati || t.on) return;
    World.scene.add(t.im); t.im.updateMatrixWorld(true); t.on = true; this._urut(t);
    t.im.frustumCulled = false; this._panas.push(t);
  },
  // gambar tekstur yang belum ada di GPU diunggah satu per frame; true = masih ada yang diunggah
  _siapTex(t) {
    const r = Game.renderer, ms = Array.isArray(t.im.material) ? t.im.material : [t.im.material];
    for (const m of ms) for (const k of ['map', 'normalMap', 'emissiveMap']) { const x = m[k]; if (x && x.image && !(x.image.width === 0) && x.version > 0 && r.properties && !r.properties.get(x).__webglTexture) { r.initTexture(x); return true; } }
    return false;
  },
  // kerjakan antrean selama ms milidetik
  _cicil(ms) {
    const t0 = performance.now(), N = this._nyala, A = this._antre;
    if (!N.length && !A.length) return;
    if (ms < 5 && A.length && A[0].d < this.viewDist * 0.55) ms = 5; // tertinggal: percepat
    for (let n = 0; n < (ms > 5 ? 8 : 3) && N.length; n++) { const t = N[0]; if (t.mati || t.on) { N.shift(); continue; } if (this._siapTex(t)) break; N.shift(); this._tampil(t); }
    while (A.length && performance.now() - t0 < ms) if (this._langkah(A[0])) A.shift();
    const d = performance.now() - t0; if (d > this.stat.maks) this.stat.maks = d;
  },
  // pindah tempat mendadak (mulai balapan, bengkel): yang dekat langsung dibuat
  _kebut(r) {
    this._antre = this._antre.filter((s) => { if (s.d > r) return true; while (!this._langkah(s)); return false; });
    const L = this._last; this._pindai(L.x, L.z);
    this._nyala = this._nyala.filter((t) => { if (t.d > r) return true; this._tampil(t); return false; });
  },
  // Dijalankan bertahap di belakang layar awal: isi kota di DEPAN titik mulai dibuat lebih dulu. Yang di belakang
  // kamera tetap di antrean dan menyusul (selama menu terbuka / hitungan mulai).
  *siapkan(x, z, h) {
    const cam = Game.camera, y = this.surface(x, z).y, fx = Math.sin(h), fz = Math.cos(h);
    cam.position.set(x - fx * 7, y + 3, z - fz * 7); cam.lookAt(x, y + 1, z); cam.updateMatrixWorld();
    World.followSun(x, z);
    const cx = cam.position.x, cz = cam.position.z;
    this._last = { x: cx, z: cz, vx: 0, vz: 0 }; this._tt = 0.2; this._cepat = 0; this._pindai(cx, cz); this._lampuKota(cx, cz);
    const depan = (a, b, c, d) => [[a, c], [a, d], [b, c], [b, d]].some(([p, q]) => (p - cx) * fx + (q - cz) * fz > 0);
    for (const s of this._antre.filter((q) => q.d < this.viewDist && (q.d < 45 || depan(q.x0, q.x1, q.z0, q.z1)))) { while (!s.jadi) { this._langkah(s); yield; } }
    this._pindai(cx, cz);
    for (const t of this._nyala.filter((q) => q.d < 45 || depan(q.cx - q.hx, q.cx + q.hx, q.cz - q.hz, q.cz + q.hz))) { while (this._siapTex(t)) yield; this._tampil(t); }
    this._pindai(cx, cz);
    World.scene.add(this._pemanas(cam)); yield;
  },
  // Semua shader disusun BERSAMAAN oleh kartu grafis tanpa menahan game, baru kemudian kota digambar pertama kali.
  async susunShader(tunggu) {
    const r = Game.renderer, S = World.scene, cam = Game.camera, gl = r.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile');
    r.debug.checkShaderErrors = false; // membaca status shader = menunggu shader itu selesai
    const mulai = (scene, rt, tm) => { r.toneMapping = tm; r.setRenderTarget(rt); r.compile(scene, cam); r.setRenderTarget(null); };
    const beres = async () => { const t = performance.now(); if (ext) while (performance.now() - t < 12000 && r.info.programs.some((p) => p.program && !p._ok && !(p._ok = gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR)))) await tunggu(); };
    // per kelompok 40 shader
    const cicil = async (rt, tm) => {
      const O = []; S.traverse((o) => { if (o.material) O.push(o); });
      for (let i = 0; i < O.length;) {
        const n0 = r.info.programs.length, k = 40;
        mulai(Object.create(S, { traverse: { value: (f) => { while (i < O.length && r.info.programs.length - n0 < k) f(O[i++]); } }, traverseVisible: { value: (f) => S.traverseVisible(f) } }), rt, tm);
        if (r.info.programs.length > n0) { await beres(); await tunggu(); }
      }
    };
    if (Post.enabled) {
      await cicil(Post.comp.renderTarget1, THREE.NoToneMapping);
      const g = new THREE.PlaneGeometry(1, 1), q = new THREE.Scene(), B = Post.bloom, f = new THREE.Scene();
      [B.materialHighPassFilter, ...B.separableBlurMaterials, B.compositeMaterial, B.materialCopy].forEach((m) => q.add(new THREE.Mesh(g, m))); f.add(new THREE.Mesh(g, Post.final.material));
      mulai(q, Post.comp.renderTarget1, THREE.NoToneMapping); mulai(f, null, THREE.NoToneMapping);
    } else await cicil(null, THREE.ACESFilmicToneMapping);
    await beres();
    this._panas.forEach((t) => { t.im.frustumCulled = true; }); this._panas.length = 0;
    r.toneMappingExposure = World.T.exposure;
    Post.render(S, cam, 0.016, 0, false);
    S.remove(this._simpanan);
  },
  // segitiga mungil dengan tiap ragam bahan kawasan rinci: shadernya disusun di layar muat, bukan saat kawasan itu didatangi
  _pemanas(cam) {
    const grp = new THREE.Group(), g = new THREE.BufferGeometry(), S = (o) => new THREE.MeshStandardMaterial(o), t = Nyata.tex('plaster'), e = World.envMap, D = THREE.DoubleSide;
    ['position', 'normal', 'color'].forEach((k) => g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(9).fill(0.001), 3))); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2));
    const satu = [S({ envMap: e, vertexColors: true }), S({ envMap: e, side: D }), S({ envMap: e, vertexColors: true, side: D }), S({ map: t, vertexColors: true, side: D }), S({ map: t, side: D }), S({ map: t, emissiveMap: t }), S({ map: t, emissiveMap: t, side: D }), S({ map: t, emissiveMap: t, vertexColors: true, side: D }), S({ map: t, alphaTest: 0.35, vertexColors: true, side: D }), S({ map: t, emissiveMap: t, alphaTest: 0.4, side: D }), S({ map: t, emissiveMap: t, alphaTest: 0.35, vertexColors: true, side: D }), S({ vertexColors: true, side: D }), S({ side: D }), S({}), S({ flatShading: true }), S({ map: t, envMap: e, side: D }), new THREE.MeshBasicMaterial({ map: t }), new THREE.MeshBasicMaterial({ map: t, side: D }), new THREE.MeshBasicMaterial({})];
    if (World.quality !== 'low') { const n = Nyata.tex('stone_n'); satu.push(S({ map: t, normalMap: n, side: D }), S({ map: t, normalMap: n, vertexColors: true, side: D })); }
    const banyak = [[S({ envMap: e, side: D }), 1], [S({ envMap: e, vertexColors: true, side: D }), 0], [S({ vertexColors: true }), 0], [S({ envMap: e, vertexColors: true }), 0], [S({}), 0], [S({ flatShading: true }), 0], [S({ flatShading: true }), 1], [S({ map: t }), 0]];
    const pasang = (m) => { m.receiveShadow = this.shadows; m.castShadow = this.shadows; m.frustumCulled = false; grp.add(m); }, mr = (m) => (this._murah ? this._murah(m) : m);
    satu.forEach((m) => pasang(new THREE.Mesh(g, mr(m))));
    [S({}), S({ envMap: e }), S({ vertexColors: true }), S({ vertexColors: true, envMap: e }), S({ map: t, envMap: e })].forEach((m) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; grp.add(q); }); // bagian mobil yang tidak menerima bayangan
    banyak.forEach(([m, c]) => { const im = new THREE.InstancedMesh(g, mr(m), 1); im.setMatrixAt(0, new THREE.Matrix4()); if (c) im.setColorAt(0, new THREE.Color(1, 1, 1)); pasang(im); });
    grp.position.copy(cam.position); this._simpanan = grp; // disimpan: bahan yang masih dipegang membuat shadernya tidak dibuang
    return grp;
  },
  // jarak muat (m): kabut mulai di separuh jarak dan menutup penuh di batasnya, jadi tepi muatan tak terlihat
  setView(m) {
    const R = Math.min(+m || 300, (World.far || 6000) * 0.94);
    this.viewDist = R; this._tt = 0;
    World.scene.fog.near = R * 0.45; World.scene.fog.far = R;
  },
  // landmark (grup) ikut dilepas dari gambar bila di luar jarak muat
  _collectMarks(scene) { this.marks = []; scene.children.forEach((g) => { if (g.isGroup && g !== this.mount && g !== World.barrierGroup) this._tandai(g); }); },
  _tandai(g) {
    const B = new THREE.Box3(); g.updateMatrixWorld(true); B.setFromObject(g);
    if (B.isEmpty() || B.max.x - B.min.x > 500 || B.max.z - B.min.z > 500) return;
    this.marks.push({ g, cx: (B.min.x + B.max.x) / 2, cz: (B.min.z + B.max.z) / 2, hx: (B.max.x - B.min.x) / 2, hz: (B.max.z - B.min.z) / 2 });
  },
});
