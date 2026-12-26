/* =========================================================================
   DUNIA: pengaturan waktu (Malam / Senja / Siang), langit, pegunungan, bayangan, penanda event.
   Isi kotanya (jalan, gedung, tabrakan) ada di world-malang.js & malang-*.js
   ========================================================================= */
const TIMES = {
  night: {
    name: 'Malam', sky: ['#020108', '#0b0620', '#2a0f3d', '#5a1650', '#1a0a26'], fog: 0x140b26, fogD: 0.0026,
    hemiSky: 0x7a6cff, hemiGround: 0x281428, hemiI: 0.55, sunCol: 0x9fb0ff, sunI: 0.45, sunDir: [-0.55, 0.75, -0.35], amb: 0x30244a, ambI: 0.35,
    exposure: 1.1, facade: 0.32, win: 1.0, pools: 1, marks: 0x5d5a6a, stars: true, moon: true, clouds: 0, bloom: 0.8, bloomTh: 1.0, wet: true,
    mount: ['#07050e', '#120c22'], beams: true, grass: '#0e1410',
  },
  dusk: {
    name: 'Senja', sky: ['#14224d', '#3b4a86', '#9a6f9c', '#ffa25e', '#4a3346'], fog: 0x7d6a86, fogD: 0.0017,
    hemiSky: 0xa9b8ff, hemiGround: 0x5a4636, hemiI: 0.95, sunCol: 0xffb36b, sunI: 1.9, sunDir: [-0.85, 0.28, -0.45], amb: 0x6a5060, ambI: 0.25,
    exposure: 1.0, facade: 0.85, win: 0.55, pools: 0.45, marks: 0x9a98a2, stars: false, sun: '#ffd28a', clouds: 0.5, bloom: 0.5, bloomTh: 2.2, wet: false,
    mount: ['#3c3150', '#8a6e8c'], beams: true, grass: '#3a4a2a',
  },
  day: {
    name: 'Siang', sky: ['#2c64c8', '#5d97e6', '#a9cdf2', '#e3eef8', '#c9d6df'], fog: 0xb6cbe0, fogD: 0.00105,
    hemiSky: 0xd7e7ff, hemiGround: 0x6d6852, hemiI: 0.95, sunCol: 0xfff3dc, sunI: 2.6, sunDir: [-0.45, 0.85, -0.3], amb: 0xffffff, ambI: 0.15,
    exposure: 0.95, facade: 1.0, win: 0.05, pools: 0, marks: 0xd6d6d6, stars: false, sun: '#fffbe8', clouds: 0.8, bloom: 0.3, bloomTh: 3.0, wet: false,
    mount: ['#7d8fa6', '#a8b9cc'], beams: false, grass: '#4f6b34',
  },
};

const World = {
  asalY: 1e9, // tinggi mobil yang sedang dihitung (membedakan di atas / di bawah jembatan)
  isMalang: true,
  barriers: [],
  barrierMeshes: [],
  blinkMats: [],
  walls: [],

  addWall(x0, z0, x1, z1) { this.walls.push({ x0, z0, x1, z1 }); },


  // langit, kabut, cahaya & env map (dipakai juga oleh peta Malang)
  _atmosphere(scene, renderer, quality, time) {
    this.scene = scene;
    this.quality = quality;
    this.timeKey = TIMES[time] ? time : 'dusk';
    const T = (this.T = Nyata.mood(this.timeKey, TIMES[this.timeKey]));
    this.walls = [];
    // Rendah: jarak pandang pendek (camera.far, diatur main.js) → kabut cukup tebal agar batasnya tak terlihat
    this.far = quality === 'low' ? 900 : 6000;
    this.mountFollow = null;

    // ------------ langit, kabut, cahaya
    this.fogColor = new THREE.Color(T.fog);
    scene.background = this.fogColor.clone();
    scene.fog = new THREE.FogExp2(T.fog, quality === 'low' ? Math.max(T.fogD * 1.3, 2 / (this.far * 0.94)) : T.fogD);
    this.sky = (T.photo && Nyata.sky(T)) || this._sky(T);
    if (this.far < 2900) this.sky.scale.setScalar((this.far * 0.94) / 2900); // kubah langit tetap di dalam camera.far
    scene.add(this.sky);
    this.hemi = new THREE.HemisphereLight(T.hemiSky, T.hemiGround, T.hemiI);
    scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(T.sunCol, T.sunI);
    this.sunDir = new THREE.Vector3().fromArray(T.sunDir).normalize();
    sun.position.copy(this.sunDir).multiplyScalar(300);
    if (quality !== 'low') {
      sun.castShadow = true;
      const hi = quality === 'high';
      sun.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
      const sc = sun.shadow.camera, ext = hi ? 70 : 50;
      sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 700;
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.03;
    }
    this.sun = this.moon = sun;
    scene.add(sun); scene.add(sun.target);
    this.amb = new THREE.AmbientLight(T.amb, T.ambI);
    scene.add(this.amb);

    // ------------ env map untuk pantulan cat mobil, kaca & jalan basah
    this.envMap = (T.photo && Nyata.env(renderer, T)) || this._envMap(renderer, T);
    return T;
  },



  // pegunungan jauh di cakrawala
  _mountains(scene, T, cx = 1000, cz = 400, R = 2700) {
    const pos = [], col = [];
    const n = 160;
    const c0 = new THREE.Color(T.mount[0]), c1 = new THREE.Color(T.mount[1]), cf = new THREE.Color(T.fog);
    const rnd = U.rng(77);
    const hs = [];
    for (let i = 0; i <= n; i++) hs.push(140 + Math.abs(Math.sin(i * 0.21) * 220 + Math.sin(i * 0.53 + 1) * 120) + rnd() * 60);
    hs[n] = hs[0];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const p = (a, h) => [cx + Math.cos(a) * R, h, cz + Math.sin(a) * R];
      const A = p(a0, -20), B = p(a1, -20), C = p(a1, hs[i + 1]), D = p(a0, hs[i]);
      [A, B, C, A, C, D].forEach((v) => {
        pos.push(v[0], v[1], v[2]);
        const k = U.clamp(v[1] / 400, 0, 1);
        const cc = cf.clone().lerp(c0, 0.85).lerp(c1, k * 0.6);
        col.push(cc.r, cc.g, cc.b);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
    m.renderOrder = -5;
    scene.add(m);
    return m;
  },


  update(dt, t, cam) {
    if (this.beaconMat) this.beaconMat.opacity = 0.35 + 0.65 * (Math.sin(t * 3) > 0 ? 1 : 0.2);
    const blink = Math.sin(t * 8) > 0;
    this.blinkMats.forEach((m, i) => { m.color.setHex((blink ? i % 2 === 0 : i % 2 === 1) ? 0xffaa00 : 0x221100); });
    if (cam) {
      this.sky.position.copy(cam.position);
      // pegunungan yang ikut kamera; bila diperkecil (kualitas Rendah) diskalakan terhadap titik kamera → sudut pandang sama
      const mf = this.mountFollow;
      if (mf) mf.position.set(cam.position.x, cam.position.y * (1 - mf.scale.x), cam.position.z);
    }
  },

  // posisi bayangan matahari mengikuti pemain
  followSun(x, z) {
    const s = this.sun;
    s.position.set(x + this.sunDir.x * 250, this.sunDir.y * 250, z + this.sunDir.z * 250);
    s.target.position.set(x, 0, z);
  },

  _circleAABB(o, x0, z0, x1, z1) {
    const r = o.radius;
    if (o.x < x0 - r || o.x > x1 + r || o.z < z0 - r || o.z > z1 + r) return 0;
    const px = U.clamp(o.x, x0, x1), pz = U.clamp(o.z, z0, z1);
    const dx = o.x - px, dz = o.z - pz;
    const d2 = dx * dx + dz * dz;
    let nx, nz, pen;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      if (d >= r) return 0;
      nx = dx / d; nz = dz / d; pen = r - d;
    } else {
      const l = o.x - x0, rr = x1 - o.x, t = o.z - z0, b = z1 - o.z;
      const m = Math.min(l, rr, t, b);
      if (m === l) { nx = -1; nz = 0; pen = l + r; } else if (m === rr) { nx = 1; nz = 0; pen = rr + r; } else if (m === t) { nx = 0; nz = -1; pen = t + r; } else { nx = 0; nz = 1; pen = b + r; }
    }
    return this._resolve(o, nx, nz, pen);
  },
  _resolve(o, nx, nz, pen) {
    o.x += nx * pen; o.z += nz * pen;
    const vn = o.vx * nx + o.vz * nz;
    if (vn < 0) {
      o.vx -= 1.3 * vn * nx; o.vz -= 1.3 * vn * nz;
      o.vx *= 0.97; o.vz *= 0.97;
      o.nx = nx; o.nz = nz;
      return -vn;
    }
    return 0;
  },



  // ------------ barikade balapan
  setBarriers(list) {
    this.clearBarriers();
    // material, tekstur (Tex.get) & geometri lampu dipakai ulang tiap balapan → tidak bocor
    const tex = this._chevronTex();
    const mat = this._barrierMat || (this._barrierMat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.6 }));
    if (!this._blinkPair) {
      this._blinkPair = [new THREE.MeshBasicMaterial({ color: 0xffaa00 }), new THREE.MeshBasicMaterial({ color: 0xffaa00 })];
      this._lampGeo = new THREE.BoxGeometry(0.35, 0.3, 0.35);
      this._lampGeo.userData.shared = true;
    }
    this.blinkMats = this._blinkPair;
    let li = 0;
    list.forEach((b) => {
      const w = b.x1 - b.x0, d = b.z1 - b.z0;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), mat);
      m.position.set((b.x0 + b.x1) / 2, 0.7, (b.z0 + b.z1) / 2);
      m.castShadow = true;
      const uv = m.geometry.attributes.uv;
      const long = Math.max(w, d);
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * long / 3);
      this.barrierGroup.add(m);
      this.barrierMeshes.push(m);
      const n = Math.max(2, Math.floor(long / 6));
      for (let k = 0; k < n; k++) {
        const l = new THREE.Mesh(this._lampGeo, this._blinkPair[li++ % 2]); // kedip selang-seling seperti sebelumnya
        const t = (k + 0.5) / n;
        l.position.set(w > d ? b.x0 + w * t : (b.x0 + b.x1) / 2, 1.55, w > d ? (b.z0 + b.z1) / 2 : b.z0 + d * t);
        this.barrierGroup.add(l);
        this.barrierMeshes.push(l);
      }
    });
    this.barriers = list;
  },
  clearBarriers() {
    this.barrierMeshes.forEach((m) => { this.barrierGroup.remove(m); if (!m.geometry.userData.shared) m.geometry.dispose(); });
    this.barrierMeshes = [];
    this.blinkMats = [];
    this.barriers = [];
  },

  // ------------ penanda event (pilar cahaya)
  makeMarker(color, label) {
    const g = new THREE.Group();
    const col = new THREE.Color(color);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(4, 4, 60, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    beam.position.y = 30;
    g.add(beam);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(5.2, 6.2, 40),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
    g.add(ring);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(5.2, 40),
      new THREE.MeshBasicMaterial({ map: Tex.radial('rgba(255,255,255,0.5)', 'rgba(255,255,255,0)'), color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05;
    g.add(disc);
    const c = Tex.canvas(512, 128);
    const x = c.getContext('2d');
    x.font = 'bold 54px Orbitron, Arial';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = color; x.shadowBlur = 18;
    x.fillStyle = '#fff';
    x.fillText(label, 256, 64);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: Tex.make(c), transparent: true, depthWrite: false, fog: false }));
    sp.scale.set(16, 4, 1);
    sp.position.y = 9;
    g.add(sp);
    g.userData = { ring, beam, sprite: sp };
    return g;
  },

  // ------------ langit
  _skyCanvas(T) {
    const c = Tex.canvas(1024, 512);
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, T.sky[0]);
    gr.addColorStop(0.3, T.sky[1]);
    gr.addColorStop(0.44, T.sky[2]);
    gr.addColorStop(0.5, T.sky[3]);
    gr.addColorStop(0.56, T.sky[4]);
    gr.addColorStop(1, T.sky[4]);
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    // posisi matahari pada kanvas (equirect)
    const sd = new THREE.Vector3().fromArray(T.sunDir).normalize();
    const u = U.mod(Math.atan2(sd.z, -sd.x), Math.PI * 2) / (Math.PI * 2); // sesuai UV SphereGeometry
    const v = 0.5 - Math.asin(sd.y) / Math.PI;
    if (T.sun) {
      const sx = u * 1024, sy = v * 512;
      [-1024, 0, 1024].forEach((o) => { // tepi kiri & kanan kanvas bertemu di langit → gambar ulang di seberangnya
      const halo = g.createRadialGradient(sx + o, sy, 0, sx + o, sy, 260);
      halo.addColorStop(0, 'rgba(255,230,180,0.85)');
      halo.addColorStop(0.15, 'rgba(255,200,140,0.35)');
      halo.addColorStop(1, 'rgba(255,180,120,0)');
      g.fillStyle = halo; g.fillRect(0, 0, 1024, 512);
      });
    }
    if (T.stars) {
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`;
        const s = Math.random() < 0.05 ? 2 : 1;
        g.fillRect(Math.random() * 1024, Math.random() * 220, s, s);
      }
    }
    if (T.clouds) {
      const r = U.rng(5);
      for (let i = 0; i < 70; i++) {
        const cx = r() * 1024, cy = 130 + r() * 110;
        const w = 60 + r() * 160, h = 6 + r() * 14;
        const cg = g.createRadialGradient(cx, cy, 0, cx, cy, w);
        const lit = this.timeKey === 'dusk' ? `rgba(255,${170 + r() * 50},${150 + r() * 40},${0.35 * T.clouds})` : `rgba(255,255,255,${0.5 * T.clouds})`;
        cg.addColorStop(0, lit); cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = cg;
        [-1024, 0, 1024].forEach((o) => { g.save(); g.translate(cx + o, cy); g.scale(1, h / w); g.translate(-cx, -cy); g.beginPath(); g.arc(cx, cy, w, 0, Math.PI * 2); g.fill(); g.restore(); });
      }
    }
    return c;
  },
  _sky(T) {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(2900, 32, 16), new THREE.MeshBasicMaterial({ map: Tex.make(this._skyCanvas(T)), side: THREE.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -10;
    grp.add(m);
    const sd = new THREE.Vector3().fromArray(T.sunDir).normalize();
    if (T.moon) {
      const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: Tex.radial('rgba(235,235,255,1)', 'rgba(150,140,255,0)', 128), fog: false, transparent: true, depthWrite: false }));
      moon.scale.set(260, 260, 1);
      moon.position.copy(sd).multiplyScalar(2600);
      grp.add(moon);
      const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: Tex.radial('rgba(255,255,255,1)', 'rgba(230,230,255,0.0)', 64), fog: false, transparent: true, depthWrite: false }));
      core.scale.set(80, 80, 1);
      core.position.copy(moon.position);
      grp.add(core);
    }
    if (T.sun) {
      const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: Tex.radial('rgba(255,255,245,1)', 'rgba(255,220,160,0)', 128), color: new THREE.Color(T.sun).multiplyScalar(3), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sun.scale.set(200, 200, 1);
      sun.position.copy(sd).multiplyScalar(2600);
      grp.add(sun);
    }
    grp.children.forEach((c) => { c.renderOrder = -10; });
    return grp;
  },
  _envMap(renderer, T) {
    const c = this._skyCanvas(T);
    const g = c.getContext('2d');
    // tambahkan pantulan "kota": blok terang di cakrawala
    const cols = this.timeKey === 'day' ? ['#ffffff', '#d0dcea', '#9fb3c8'] : ['#ff2bd6', '#00e5ff', '#ffb000', '#ffffff', '#7a2cff'];
    for (let i = 0; i < 60; i++) {
      g.fillStyle = cols[i % cols.length];
      g.globalAlpha = 0.25 + Math.random() * 0.5;
      g.fillRect(Math.random() * 1024, 240 + Math.random() * 30, 6 + Math.random() * 30, 3 + Math.random() * 14);
    }
    g.globalAlpha = 1;
    g.fillStyle = this.timeKey === 'day' ? '#55524c' : '#0c0a12';
    g.fillRect(0, 290, 1024, 222);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.encoding = THREE.sRGBEncoding;
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromEquirectangular(t).texture;
    pm.dispose();
    return env;
  },

  _chevronTex() {
    return Tex.get('chev', () => {
      const c = Tex.canvas(128, 64);
      const g = c.getContext('2d');
      g.fillStyle = '#111'; g.fillRect(0, 0, 128, 64);
      g.fillStyle = '#ff8a00';
      for (let i = -2; i < 6; i++) {
        g.beginPath();
        g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 48, 64); g.lineTo(i * 32 + 32, 64);
        g.closePath(); g.fill();
      }
      g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 5); g.fillRect(0, 59, 128, 5);
      return Tex.make(c, true);
    });
  },
};
