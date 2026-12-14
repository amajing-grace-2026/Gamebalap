/* =========================================================================
   GLB: pemuat model Blender (.glb) bersama untuk landmark Kota Malang & Neopolis.
   Muat sekali (cache), salin per pemakaian, warnai sesuai siang/malam.
   Bila model gagal dimuat, bagian buatan kode tetap dipakai (tidak ada yang hilang).
   ========================================================================= */
const GLB = {
  cache: {},
  load(url, cb) {
    if (!THREE.GLTFLoader) return;
    const C = (this.cache);
    if (C[url] === false) return;
    if (C[url] && C[url].scene) { cb(C[url].scene); return; }
    if (C[url]) { C[url].push(cb); return; }
    C[url] = [cb];
    new THREE.GLTFLoader().load(url, (g) => { const q = C[url]; C[url] = { scene: g.scene }; q.forEach((f) => f(g.scene)); },
      undefined, (e) => { C[url] = false; console.warn('Model gagal dimuat, pakai versi kode', url, e); });
  },
  // nama material Blender menentukan perlakuan: *Accent/*Awning = warna aksen, *Lamp = lampu menyala malam,
  // *ShopGlass = etalase berpendar, *Glass = kaca (pantulan + sedikit cahaya malam)
  prep(src, o) {
    const m = src.clone(true), mats = new Map();
    const acc = o.acc != null ? new THREE.Color(o.acc).convertSRGBToLinear() : null;
    m.traverse((n) => {
      if (!n.isMesh) return;
      n.castShadow = o.shadows; n.receiveShadow = o.shadows;
      const arr = (Array.isArray(n.material) ? n.material : [n.material]).map((mt) => {
        if (!mats.has(mt)) {
          const c = mt.clone();
          if (acc && /Accent|Awning/i.test(mt.name)) c.color.copy(acc);
          c.color.multiplyScalar(o.dark);
          if (/Lamp/i.test(mt.name)) { c.emissive = new THREE.Color(o.night ? 0xfff2d6 : 0); c.emissiveIntensity = o.night ? 1.4 : 0; }
          else if (/ShopGlass/i.test(mt.name)) { c.emissive = new THREE.Color(0xffe2a8); c.emissiveIntensity = o.night ? 0.7 : 0.1; }
          else if (/Glass/i.test(mt.name)) { c.emissive = new THREE.Color(0xffd89a); c.emissiveIntensity = o.night ? 0.18 : 0; c.envMap = World.envMap || null; }
          else c.emissive = new THREE.Color(0);
          mats.set(mt, c);
        }
        return mats.get(mt);
      });
      n.material = arr.length === 1 ? arr[0] : arr;
    });
    return m;
  },
  // ganti bagian kode (hide) dengan model; sx = -1 mencerminkan model bila bangunan menghadap sisi lain
  swap(url, grp, hide, o) {
    this.load(url, (src) => {
      const m = this.prep(src, o);
      if (o.sx < 0) m.scale.x = -1;
      grp.add(m);
      hide.forEach((h) => { if (h && h.parent) h.parent.remove(h); });
    });
  },
};
