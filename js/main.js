/* =========================================================================
   NEON RUSH — loop utama, input, kamera, free roam
   ========================================================================= */
const Input = {
  keys: {},
  touch: {},
  steer: 0,
  pad: null,
  init(game) {
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      // pakai keyboard → sembunyikan tombol sentuh (laptop layar sentuh)
      if (UI.isTouch && game.settings.sentuh !== 'tombol') { UI.isTouch = false; document.getElementById('touch').classList.add('hidden'); SatuJari.tata(); }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      SatuJari.tutup();
      if (!this.keys[e.code]) game.onKey(e.code);
      this.keys[e.code] = true;
    });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.lepasSentuh(); });
    this._padPrev = {};
  },
  // semua tombol layar dianggap terangkat (tombol yang disembunyikan saat ditekan tidak pernah mengirim 'angkat')
  lepasSentuh() { this.touch = {}; document.querySelectorAll('#touch button.on').forEach((b) => b.classList.remove('on')); },
  pollPad(game) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let p = null;
    for (const g of pads) if (g && g.connected) { p = g; break; }
    this.pad = p;
    if (!p) return;
    if (typeof MenuNav !== 'undefined' && MenuNav.gamepad(p)) { [1, 4, 5, 12].forEach((i) => { this._padPrev[i] = true; }); const st = !!(p.buttons[9] && p.buttons[9].pressed); if (st && !this._padPrev[9]) game.onKey('Escape'); this._padPrev[9] = st; return; }
    // B=reset, Y=kamera, LB/RB=gigi (RB juga masuk event), Back=peta, Start=menu, D-pad atas=Enter
    const map = { 1: 'KeyR', 3: 'KeyC', 4: 'KeyQ', 5: 'KeyE', 8: 'KeyM', 9: 'Escape', 12: 'Enter' };
    Object.keys(map).forEach((i) => {
      const b = p.buttons[i];
      const on = !!(b && b.pressed);
      if (on && !this._padPrev[i]) game.onKey(map[i]);
      this._padPrev[i] = on;
    });
  },
  read(dt) {
    const k = this.keys, t = this.touch, p = this.pad, j = SatuJari;
    let thr = (k.KeyW || k.ArrowUp || t.gas) ? 1 : 0;
    let brk = (k.KeyS || k.ArrowDown || t.brake) ? 1 : 0;
    let target = ((k.KeyD || k.ArrowRight || t.right) ? 1 : 0) - ((k.KeyA || k.ArrowLeft || t.left) ? 1 : 0);
    let hb = (k.Space || t.hand) ? 1 : 0;
    let nos = !!(k.ShiftLeft || k.ShiftRight || k.KeyN || t.nitro);
    let analog = false;
    if (j.nos) nos = true;
    if (j.hb) hb = 1;
    const jari = j.id !== null && target === 0;
    if (j.id !== null) { thr = Math.max(thr, j.gas); brk = Math.max(brk, j.rem); if (jari) target = j.belok; }
    if (p) {
      const ax = p.axes[0] || 0;
      if (Math.abs(ax) > 0.12) { target = ax; analog = true; }
      const rt = p.buttons[7] ? p.buttons[7].value : 0, lt = p.buttons[6] ? p.buttons[6].value : 0;
      if (rt > 0.05) thr = Math.max(thr, rt);
      if (lt > 0.05) brk = Math.max(brk, lt);
      if (p.buttons[2] && p.buttons[2].pressed) hb = 1;
      if (p.buttons[0] && p.buttons[0].pressed) nos = true;
    }
    if (analog) this.steer = target;
    else {
      const rate = jari ? 9 : target === 0 ? 7 : (Math.sign(target) !== Math.sign(this.steer) ? 9 : 4.5);
      this.steer += U.clamp(target - this.steer, -rate * dt, rate * dt);
    }
    return { throttle: thr, brake: brk, steer: this.steer, handbrake: hb, nitro: nos };
  },
};

const Game = {
  state: 'boot',
  paused: false,
  settings: { music: 0.6, sfx: 0.8, quality: 'medium', trans: 'auto', cam: 0, traffic: true, fps: false, time: 'day', sentuh: 'satu' },
  markers: [],
  gps: null,
  fps: 60,

  init() {
    try { Object.assign(this.settings, JSON.parse(localStorage.getItem('nr_settings') || '{}')); } catch (e) { /* */ }
    if (!localStorage.getItem('nr_settings') && (innerWidth < 900 || navigator.maxTouchPoints > 0)) this.settings.quality = 'low';
    const q = this.settings.quality;
    const canvas = document.getElementById('game');
    let r;
    try {
      r = new THREE.WebGLRenderer({ canvas, antialias: q !== 'low', powerPreference: 'high-performance' });
    } catch (e) {
      document.getElementById('au-msg').textContent = 'Browser ini tidak mendukung WebGL. Coba Chrome/Edge/Firefox terbaru.';
      return;
    }
    this.renderer = r;
    r.debug.checkShaderErrors = false; // membaca status shader = menunggu shader itu selesai
    r.setPixelRatio(Math.min(devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1));
    r.setSize(innerWidth, innerHeight);
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    if (q !== 'low') { r.shadowMap.enabled = true; r.shadowMap.type = q === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; }
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, 6000);
    this.camState = { h: 0, pos: new THREE.Vector3() };
    addEventListener('resize', () => this.resize());

    // TAHAP 1: layar awal. Hanya panggung mobil; kota menyusul di belakang layar (siapkanKota)
    DB.init();
    World.timeKey = 'night'; World.envMap = World._envMap(r, TIMES.night); World.timeKey = null;
    Showroom.init(r);
    this.resize(); // PMREM mengubah viewport renderer → setel ulang
    Input.init(this);
    SatuJari.init();
    Layar.init();
    Showroom.setCar(DATA.defaultCarEntry());
    this.kota = { siap: false, p: 0 };
    this.state = 'auth';
    UI.init(this);
    UI.showAuth();
    UI.hudMode('none');
    this._hidupkan();
    this.siapkanKota().catch((e) => { console.error('Kota gagal disiapkan', e); this.kota.gagal = true; UI.kota(0, 'Kota gagal dimuat. Periksa internet lalu muat ulang.'); });
  },

  // Shader panggung mobil disusun dulu oleh kartu grafis di belakang gambar sampul; baru sesudah jadi mobil 3D ditampilkan.
  // Kalau langsung digambar, seluruh layar (termasuk tombol) ikut tertahan 1-2 detik di kunjungan pertama.
  async _hidupkan() {
    const r = this.renderer, gl = r.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile'), t0 = performance.now();
    r.compile(Showroom.scene, Showroom.camera);
    if (ext) while (performance.now() - t0 < 6000 && r.info.programs.some((p) => p.program && !gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR))) await this._jeda();
    performance.mark('mobil hidup');
    this.last = performance.now();
    requestAnimationFrame((t) => { this.loop(t); document.body.classList.add('hidup'); });
  },
  // jeda satu frame (tetap jalan walau tab sedang disembunyikan)
  _jeda() { return new Promise((ok) => { let s = false; const f = () => { if (!s) { s = true; ok(); } }; requestAnimationFrame(f); setTimeout(f, 60); }); },
  // jalankan pembuat bertahap: separuh waktu tiap frame (14-32 ms), jadi perangkat lambat tidak menunggu berlipat; lebih cepat bila pemain sudah menunggu
  async _cicilan(gen) {
    for (let lalu = performance.now() - 28;;) {
      const t0 = performance.now(), jatah = this.state === 'tunggu' ? 40 : U.clamp((t0 - lalu) / 2, 14, 32);
      lalu = t0;
      do { if (gen.next().done) return; } while (performance.now() - t0 < jatah);
      await this._jeda();
    }
  },
  // berkas dipasang setelah terunduh (dicoba ulang bila server menolak) dan setelah berkas sebelumnya, karena saling bergantung
  async _skrip(asal, sebelum) {
    const url = await (window.NR_ADA[asal] || (window.NR_ADA[asal] = window.NR_AMBIL(asal, 'script')));
    await sebelum;
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = url; s.async = false; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat ' + url)); document.head.appendChild(s); });
  },

  // TAHAP 2: kota disiapkan sambil pemain melihat layar awal
  async siapkanKota() {
    try { sessionStorage.removeItem('nr_ulang'); } catch (e) { /* */ }
    const q = this.settings.quality, r = this.renderer, K = this.kota;
    const maju = (p, t) => { K.p = p; performance.mark('kota ' + p.toFixed(2)); UI.kota(p, t); return this._jeda(); };
    await maju(0.02, 'Mengunduh peta Malang');
    const L = window.NR_KOTA; let n = 0;
    const awal = ['asphalt-awal', 'plaster', 'shutter', 'bark'].concat(this.settings.time === 'day' ? ['langit-siang'] : []).map((n) => { const im = new Image(); im.src = 'textures/' + n + '.webp'; return im; }); // diunduh bersamaan dengan skripnya
    let antre = null;
    await Promise.all(L.map((u) => (antre = this._skrip(u, antre)).then(() => { n++; maju(0.02 + 0.4 * n / L.length); })));
    const pokok = Nyata.muat(Nyata.penting(), true);
    maju(0.5, 'Membangun Kota Malang');
    await this._cicilan(MalangWorld.pasang()); // hitungan saja: jalan terus sambil gambar pokok masih diunduh
    await pokok; awal.length = 0;
    const sisa = Nyata.muat(Nyata.sisanya()); // menyusul sambil kota dibangun
    maju(0.6);
    await this._cicilan(MalangWorld.bangun(this.scene, r, q, this.settings.time));
    // Rendah: jarak pandang ±900 m (kabut, langit & pegunungan sudah disesuaikan World)
    this.camera.far = World.far || 6000;
    this.camera.updateProjectionMatrix();
    // Rendah: tanpa filter anisotropik (Tex.make memasang 4 secara bawaan)
    if (q === 'low') {
      this.scene.traverse((o) => {
        if (!o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => ['map', 'emissiveMap', 'alphaMap'].forEach((k) => {
          const t = m[k];
          if (t && t.anisotropy !== 1) { t.anisotropy = 1; if (t.image && t.image.width) t.needsUpdate = true; }
        }));
      });
    }
    await maju(0.75, 'Menata jalan & gedung');
    FX.init(this.scene); Rusak.init(this.scene); Roboh.init(this.scene); Parkir.init(this.scene);
    Post.init(r, this.scene, this.camera, q, World.T);
    this.resize();
    this.buildMarkers();
    this._lampuPemain();
    await this._jeda();
    const g = World.garage();
    await this._cicilan(MalangWorld.siapkan(g.sx, g.sz, g.sh));
    // mobil pemain & mobil lalu lintas ikut disusun shadernya
    const contoh = [CarFactory.build(DATA.defaultCarEntry(), {}), CarFactory.build(DATA.newCarEntry('rondo', '#9aa3ad'), { lite: true })];
    contoh.forEach((m) => { m.position.set(g.sx, World.heightAt(g.sx, g.sz), g.sz); this.scene.add(m); });
    maju(0.85, 'Menyalakan lampu kota');
    await MalangWorld.susunShader(() => this._jeda());
    contoh.forEach((m) => this.scene.remove(m)); this._contoh = contoh; // disimpan supaya shadernya tidak dibuang
    this.resize();
    performance.mark('kota siap'); K.siap = true; UI.kota(1, 'Kota Malang siap');
    if (K.lanjut) { const f = K.lanjut; K.lanjut = null; f(); }
    await sisa;
    await this._skrip(window.NR_JAUH); // bangunan di luar kawasan awal
    await this._cicilan(MalangWorld.tambahJauh());
    // sisa Kota Malang sampai batas administratif + toko komputer; gagal diunduh = peta awal tetap bisa dimainkan
    try { await this._skrip(window.NR_LUAR); await this._cicilan(Luar.pasang()); } catch (e) { console.warn('Kawasan luar belum tersambung', e); }
    if (Nyata.Kota.on) await this._cicilan(Nyata.Kota.lahan()); // sawah, kebun, & pohon: setelah semua bangunan diketahui
    await CarFactory.loadCustomModels(); // model .glb mobil (besar): paling akhir
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller; // simpan semua yang terpakai untuk kunjungan berikutnya
    if (sw) sw.postMessage({ simpan: performance.getEntriesByType('resource').map((e) => e.name.split('#')[0]).filter((u) => u.startsWith(location.origin)) });
  },

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    Showroom.resize(w, h);
    if (typeof Post !== 'undefined') Post.resize(w, h);
  },

  saveSettings() { try { localStorage.setItem('nr_settings', JSON.stringify(this.settings)); } catch (e) { /* */ } },
  applySettings() {
    this.saveSettings();
    AudioSys.setVolumes(this.settings.music, this.settings.sfx);
    if (this.player && !(this.state === 'race' && Race.ev && Race.ev.type === 'drag')) this.player.manual = this.settings.trans === 'manual';
  },

  // ------------------------------------------------------------ alur
  onLogin() {
    AudioSys.init();
    AudioSys.setVolumes(this.settings.music, this.settings.sfx);
    if (!AudioSys.playing) AudioSys.randomTrack();
    UI.hide('auth');
    if (Layar.perluPilih()) { Layar.pilih(() => this.mulaiMain()); return; }
    Layar.lanjut();
    this.mulaiMain();
  },
  mulaiMain() {
    if (DATA.wajibBeli(DB.data)) { this.enterGarage(); return; } // balapan pertama sudah lewat: langsung ke dealer
    const p = DATA.pinjaman(DB.data);
    UI.toast(p ? DATA.carById(p.model).name + ' ini dipinjamkan untuk 1 balapan. Ikuti panah GPS ke event pertamamu!' : 'Selamat datang, ' + DB.user + '!', 'good');
    this.masukKota();
  },
  // masuk ke jalan; bila kota belum selesai disiapkan, mobil tetap tampil sambil menunggu
  masukKota() {
    if (!this.kota.siap) {
      this.state = 'tunggu';
      Showroom.setShift(0);
      UI.kotaTunggu(true);
      this.kota.lanjut = () => this.masukKota();
      return;
    }
    UI.kotaTunggu(false);
    this.enterRoam(true);
    const pj = DATA.pinjaman(DB.data);
    if (pj && !this.gps) { const P = this.player, ev = DATA.EVENTS.filter((e) => !e.req && e.type !== 'drag').map((e) => { const q = DATA.evPoints(e)[0]; return [Math.hypot(q.x - P.x, q.z - P.z), e.id]; }).sort((a, b) => a[0] - b[0])[0]; if (ev) this.gps = ev[1]; } // pemain baru: GPS langsung ke event terdekat (drag dilewati: giginya manual)
    this.tahan = 1.6; // mobil & kota sudah terlihat, tapi mobil ditahan sebentar sebelum boleh jalan
    this.player.frozen = true;
    UI.countdown('SIAP');
    Layar.nanti(1500);
  },
  logout() {
    DB.save(true);
    this.leaveWorld();
    DB.logout();
    this.state = 'auth';
    UI.hudMode('none');
    UI.showAuth();
    UI.authMsg('Progres tersimpan. Sampai jumpa!', 'ok');
  },
  leaveWorld() {
    if (Race.active) Race.end();
    Traffic.clear(this.scene);
    if (this.player) { this.scene.remove(this.player.mesh); CarFactory.dispose(this.player.mesh); this.player = null; }
    this.markers.forEach((m) => { m.obj.visible = false; });
    FX.clear();
    AudioSys.silence();
  },

  buildPlayer() {
    const entry = DB.data.cars[DB.data.current];
    const old = this.player;
    const v = new Vehicle(entry, { player: true, name: DB.user });
    v.manual = this.settings.trans === 'manual';
    if (old) {
      v.place(old.x, old.z, old.h);
      this.scene.remove(old.mesh); CarFactory.dispose(old.mesh);
    }
    this.player = v;
    this.scene.add(v.mesh);
    // lampu sorot depan untuk pemain
    this._lampuPemain();
    this.headLight.intensity = World.T.beams ? 2.2 : 0;
    const g = entry.style.glow;
    this.glowLight.intensity = g ? (World.T.beams ? 2.2 : 0.8) : 0;
    if (g) this.glowLight.color.set(g);
  },

  // Jumlah lampu di scene harus tetap sejak layar muat: bila berubah, SEMUA shader disusun ulang (tersendat).
  // Lampu berintensitas 0 tetap dihitung di tiap piksel, jadi siang hari kedua lampu ini tidak dimasukkan.
  _lampuPemain() {
    if (this.headLight) return;
    this.headLight = new THREE.SpotLight(0xfff2dd, 0, 70, 0.5, 0.6, 1.2);
    this.glowLight = new THREE.PointLight(0xffffff, 0, 8, 2);
    if (World.T.beams) { this.scene.add(this.headLight); this.scene.add(this.headLight.target); if (World.quality !== 'low') this.scene.add(this.glowLight); }
  },

  enterRoam(spawnAtGarage) {
    this.state = 'roam';
    this.paused = false;
    Showroom.active = false;
    UI.closeGarage();
    this.buildPlayer();
    if (spawnAtGarage) {
      const g = World.garage();
      this.player.place(g.sx, g.sz, g.sh);
    }
    this.snapCamera();
    this.refreshMarkers();
    this.setTraffic();
    UI.hudMode('roam');
    this.garageCooldown = 2;
  },
  setTraffic() {
    Traffic.clear(this.scene);
    if (this.settings.traffic && this.state === 'roam' && this.player) Traffic.spawn(this.scene, this.settings.quality === 'low' ? 13 : 22, { x: this.player.x, z: this.player.z });
  },

  enterGarage() {
    if (this.state === 'race') return;
    this.state = 'garage';
    this.paused = false;
    Showroom.active = true;
    Showroom.setShift(0.06);
    UI.hudMode('none');
    AudioSys.silence();
    UI.openGarage();
  },
  leaveGarage() {
    if (DATA.wajibBeli(DB.data)) { UI.toast('Mobil pinjaman sudah dikembalikan. Pilih & beli mobil pertamamu dulu.', 'warn'); UI.bukaTab('dealer'); return; }
    if (!this.player) { UI.closeGarage(); this.masukKota(); return; } // baru masuk game dan belum pernah ke jalan
    const g = World.garage();
    this.state = 'roam';
    this.enterRoam(false);
    this.player.place(g.sx, g.sz, g.sh);
    this.snapCamera();
  },

  // ------------------------------------------------------------ penanda
  buildMarkers() {
    DATA.EVENTS.forEach((ev) => {
      const ti = DATA.TYPE_INFO[ev.type];
      const n = DATA.evPoints(ev)[0];
      const obj = World.makeMarker(ti.color, ti.icon + ' ' + ti.name.toUpperCase());
      obj.position.set(n.x, World.heightAt(n.x, n.z), n.z);
      this.scene.add(obj);
      this.markers.push({ ev, obj, x: n.x, z: n.z, color: ti.color, icon: ti.icon, locked: false });
    });
    const g = World.garage();
    const obj = World.makeMarker('#4dd9ff', 'GARASI');
    obj.position.set(g.x, World.heightAt(g.x, g.z), g.z);
    this.scene.add(obj);
    this.markers.push({ ev: null, obj, x: g.x, z: g.z, color: '#4dd9ff', icon: 'G', locked: false });
    this.markers.forEach((m) => { m.obj.visible = false; });
  },
  refreshMarkers() {
    const d = DB.data;
    this.markers.forEach((m) => {
      m.locked = m.ev ? d.rep < m.ev.req : false;
      m.obj.visible = this.state === 'roam';
      const op = m.locked ? 0.05 : 0.16;
      m.obj.userData.beam.material.opacity = op;
      m.obj.userData.ring.material.opacity = m.locked ? 0.25 : 0.85;
    });
  },
  gpsTarget() {
    if (this.state === 'race' && Race.active) {
      const p = this.player;
      const tp = Race.path.pointAt(p.track.s + 35);
      return { x: tp.x, z: tp.z, label: ' ' };
    }
    if (!this.gps) return null;
    if (this.gps.startsWith('poi:')) {
      const po = Landmarks.pois.find((q) => 'poi:' + q.id === this.gps);
      if (po && Math.hypot(po.x - this.player.x, po.z - this.player.z) < 18) { this.gps = null; UI.toast('Tiba di ' + po.label, 'good'); return null; }
      return po ? { x: po.x, z: po.z, name: po.label } : null;
    }
    const m =this.gps === 'garage' ? this.markers.find((k) => !k.ev) : this.markers.find((k) => k.ev && k.ev.id === this.gps);
    return m ? { x: m.x, z: m.z, name: m.ev ? m.ev.name : 'Garasi' } : null;
  },

  // ------------------------------------------------------------ balapan
  startRace(ev) {
    if (DB.data.rep < ev.req) { UI.toast('Event masih terkunci', 'warn'); return; }
    if (Race.active) Race.end();
    this.state = 'race';
    this.paused = false;
    this.gps = null;
    Traffic.clear(this.scene);
    this.markers.forEach((m) => { m.obj.visible = false; });
    FX.clear(); Roboh.bersih(); Parkir.bersih();
    Race.start(ev, this);
    this.snapCamera();
    UI.hudMode('race');
    UI.banner(ev.name, DATA.TYPE_INFO[ev.type].name + (ev.loop ? ' · ' + ev.laps + ' putaran' : ''), 2.6);
  },
  restartRace() {
    const ev = Race.ev;
    Race.end();
    if (DATA.wajibBeli(DB.data)) { this.endRace(); return; } // mobil pinjaman sudah habis masa pakainya
    this.startRace(ev);
  },
  endRace(quit) {
    const ev = Race.ev;
    Race.end();
    this.state = 'roam';
    const [n, n2] = DATA.evPoints(ev);
    const p = this.player;
    // muncul sedikit di depan penanda event
    const l = Math.hypot(n2.x - n.x, n2.z - n.z) || 1;
    const d = [(n2.x - n.x) / l, (n2.z - n.z) / l];
    p.place(n.x + d[0] * 20, n.z + d[1] * 20, Math.atan2(d[0], d[1]));
    this.snapCamera();
    this.refreshMarkers();
    this.setTraffic();
    UI.hudMode('roam');
    this.eventCooldown = 3;
    if (quit) UI.toast('Keluar dari balapan');
    if (DATA.wajibBeli(DB.data)) this.enterGarage();
  },

  togglePause() {
    if (this.state !== 'roam' && this.state !== 'race') return;
    if (UI.anyOverlay()) {
      if (UI.isOpen('results')) return;
      if (UI._keJeda) { ['settings', 'help', 'leader', 'kemudi'].forEach((o) => UI.isOpen(o) && UI.closeOverlay(o)); if (UI.isOpen('pause')) return; }
      OVERLAYS.forEach((o) => UI.hide(o));
      this.paused = false;
    } else UI.openPause();
  },

  onKey(code) {
    AudioSys.init();
    if (code === 'Escape' || code === 'KeyP') {
      if (this.state === 'garage') { if (Designer.isOpen && Designer.isOpen()) Designer.close(); else this.leaveGarage(); return; }
      this.togglePause();
      return;
    }
    if (this.state !== 'roam' && this.state !== 'race') return;
    if (code === 'KeyM') { if (UI.isOpen('map')) UI.closeOverlay('map'); else if (!this.paused && this.state === 'roam') UI.openMap(); return; }
    if (this.paused) return;
    const p = this.player;
    if (code === 'KeyT') AudioSys.nextTrack();
    else if (code === 'KeyC') { this.settings.cam = (this.settings.cam + 1) % 3; this.saveSettings(); }
    else if (code === 'KeyR') this.resetPlayer();
    else if (code === 'KeyE' || code === 'Enter' || code === 'Pad') {
      if (this.state === 'roam' && this.nearMarker) {
        const m = this.nearMarker;
        if (m.ev) UI.openEvent(m.ev); else this.enterGarage();
      } else if (p.manual && code === 'KeyE') {
        const perfect = p.shiftUp();
        if (perfect) { UI.popText('OPER SEMPURNA!', '#7cff00'); p.launch = 0.35; }
      }
    } else if (code === 'KeyQ' && p.manual) p.shiftDown();
  },

  resetPlayer() {
    const p = this.player;
    if (this.state === 'race' && Race.active) { Race.resetToTrack(p); Race.driftCrash(); } else {
      const s = World.roadSnap(p.x, p.z, p.h);
      p.place(s.x, s.z, s.h);
    }
    this.snapCamera();
  },

  // ------------------------------------------------------------ kamera
  snapCamera() {
    const p = this.player;
    if (!p) return;
    this.camState.h = p.h;
    const gy = p.gy || 0;
    this.camera.position.set(p.x - Math.sin(p.h) * 7, gy + 3, p.z - Math.cos(p.h) * 7);
    this.camera.lookAt(p.x, gy + 1, p.z);
  },
  // titik mata kamera depan: tepat di depan kaca, di atas kap. Tinggi kap diukur dari bodi yang sebenarnya, jadi tak pernah tertutup bodi
  _mata(p) {
    const u = p.mesh.userData; if (u.mata) return u.mata;
    const sh = p.model.shape, zf = sh.cabOff + sh.cabLen / 2; let y = 0;
    const z = Math.min(zf + 0.12, sh.len / 2 - 0.5), rc = new THREE.Raycaster(), k = new THREE.Vector3(0, -1, 0);
    p.mesh.updateMatrixWorld(true);
    k.transformDirection(u.body.matrixWorld);
    const isi = []; u.body.traverse((o) => { if (o.isMesh && o.visible && o.geometry && o.geometry.attributes.position) isi.push(o); });
    for (let i = 0; i <= 6; i++) { // titik tertinggi dari kaca depan sampai moncong
      rc.set(u.body.localToWorld(new THREE.Vector3(0, 4, z + (sh.len / 2 - 0.1 - z) * i / 6)), k);
      const h = rc.intersectObjects(isi, false)[0]; if (h) y = Math.max(y, u.body.worldToLocal(h.point.clone()).y);
    }
    return (u.mata = { y: (y || sh.clear + sh.hgt) + 0.3, z });
  },
  updateCamera(dt) {
    const p = this.player, cam = this.camera, cs = this.camState; World.asalY = p.gy == null ? 1e9 : p.gy;
    const mode = this.settings.cam;
    const sp = p.speed;
    // arah kamera mengikuti heading (sedikit tertinggal saat drift)
    let target = p.h;
    if (p.vF < -1 && p.inp.brake > 0) target = p.h; // mundur: tetap
    cs.h += U.angDiff(cs.h, target) * Math.min(1, dt * (mode === 2 ? 20 : 4.5));
    const fx = Math.sin(cs.h), fz = Math.cos(cs.h);
    const gy = p.gy || 0;
    if (mode === 2) {
      const m = this._mata(p), y = gy + m.y;
      const ahead = World.heightAt(p.x + Math.sin(p.h) * 30, p.z + Math.cos(p.h) * 30) - gy;
      cam.position.set(p.x + Math.sin(p.h) * m.z, y, p.z + Math.cos(p.h) * m.z);
      cam.lookAt(p.x + Math.sin(p.h) * 30, y - 0.6 + ahead, p.z + Math.cos(p.h) * 30);
    } else {
      const dist = (mode === 0 ? 6.4 : 9.5) + sp * 0.025;
      const h = mode === 0 ? 2.25 : 3.4;
      const tx = p.x - fx * dist, tz = p.z - fz * dist;
      const k = 1 - Math.exp(-dt * 12);
      cam.position.x += (tx - cam.position.x) * k;
      cam.position.z += (tz - cam.position.z) * k;
      let ty = gy + h;
      ty = Math.max(ty, World.heightAt(cam.position.x, cam.position.z) + 1.2);
      cam.position.y += (ty - cam.position.y) * k;
      // jangan menembus gedung
      const o = { x: cam.position.x, z: cam.position.z, vx: 0, vz: 0, radius: 0.6 };
      World.collide(o);
      cam.position.x = o.x; cam.position.z = o.z;
      cam.lookAt(p.x + fx * 3, gy + 1.0, p.z + fz * 3);
    }
    // FOV & guncangan saat cepat/nitro
    const fov = 60 + Math.min(22, sp * 0.28) + (p.nitroOn ? 8 : 0);
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 3);
    cam.updateProjectionMatrix();
    if (Rusak.guncang > 0.01) { // benturan keras
      const g = Rusak.guncang; Rusak.guncang *= Math.exp(-dt * 7);
      cam.position.x += U.rand(-g, g); cam.position.y += U.rand(-g, g) * 0.6; cam.position.z += U.rand(-g, g);
    }
    if (p.nitroOn || sp > 55) {
      const s = (p.nitroOn ? 0.05 : 0.02);
      cam.position.x += U.rand(-s, s); cam.position.y += U.rand(-s, s);
    }
    World.asalY = 1e9;
  },

  // ------------------------------------------------------------ simulasi
  step(dt) {
    const p = this.player;
    if (this.tahan > 0) {
      this.tahan -= dt;
      if (this.state === 'race') this.tahan = 0; else if (this.tahan <= 0) { p.frozen = false; UI.countdown('JALAN!'); } else p.frozen = true;
    }
    const racing = this.state === 'race' && Race.active;
    const cars = racing ? Race.cars : [p];
    // input pemain
    if (racing && (Race.state === 'finished' || p.track.finished)) {
      Object.assign(p.inp, { throttle: 0, brake: p.vF > 1 ? 0.5 : 0, steer: 0, handbrake: 0, nitro: false });
      // kemudi otomatis setelah finis
      const tp = Race.path.pointAt(p.track.s + 15);
      const diff = U.angDiff(p.h, Math.atan2(tp.x - p.x, tp.z - p.z));
      p.inp.steer = U.clamp(-diff * 2, -1, 1);
    } else {
      Object.assign(p.inp, Input.read(dt));
    }
    if (racing) Race.update(dt);
    const n = Math.max(1, Math.ceil(dt / 0.0125));
    const h = dt / n;
    let hitMax = 0, kontak = null;
    p.bentur = null;
    for (let k = 0; k < n; k++) {
      for (const v of cars) {
        v.update(h);
        const hit = v.collideWorld();
        if (v === p && hit > hitMax) hitMax = hit;
      }
      for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
          const hv = collideCars(cars[i], cars[j], cars[i] === p ? 0.25 : cars[j] === p ? 0.75 : 0.5); // pemain lebih kokoh
          if (hv > 2 && (cars[i] === p || cars[j] === p)) hitMax = Math.max(hitMax, hv);
        }
      }
      if (!racing) {
        for (const t of Traffic.cars) {
          // kendaraan lain yang kalah: terpental, mobil pemain hanya kehilangan sedikit laju
          const hv = collideCars(p, t, t.mentok > 0 ? 0.7 : t.ba);
          if (t.sentuh) { t.sentuh = false; Traffic.pentalkan(t, hv, p); }
          if (hv > 0.5) {
            if (hv > 3 && t.honk <= 0) { AudioSys.horn(); t.honk = 4; }
            if (hv > hitMax) { hitMax = hv; kontak = t.kontak; }
          }
        }
      }
    }
    if (!racing) Traffic.update(dt, [p]);
    cars.forEach((v) => v.sync(dt));
    // efek tabrakan
    this._rusakCd = (this._rusakCd || 0) - dt;
    if (p.bentur && this._rusakCd <= 0) { Rusak.bentur(p, p.bentur); this._rusakCd = 0.1; }
    if (hitMax > 3) {
      if (this._hitCd <= 0 || this._hitCd == null) {
        AudioSys.crash(hitMax);
        if (p.bentur) { /* percikannya dari Rusak.bentur */ } else if (kontak) FX.sparks(kontak.x, (p.gy || 0) + 0.6, kontak.z, Math.min(14, Math.round(hitMax)));
        else FX.sparks(p.x + Math.sin(p.h) * 2, (p.gy || 0) + 0.6, p.z + Math.cos(p.h) * 2, Math.min(14, Math.round(hitMax)));
        this._hitCd = 0.25;
        if (hitMax > 6) Race.driftCrash();
      }
    }
    this._hitCd = (this._hitCd || 0) - dt;
    // asap ban
    cars.forEach((v) => {
      const burnout = v.inp.throttle > 0 && v.speed < 7 && v.rpm > 0.7 && !v.frozen && v.gear === 1;
      if ((v.slip > 14 && v.speed > 7) || burnout || (v.inp.handbrake && v.speed > 8)) {
        if (Math.random() < (v === p ? 0.9 : 0.4)) {
          const back = -v.model.shape.len * 0.31;
          const rx = -Math.cos(v.h), rz = Math.sin(v.h);
          const bx = v.x + Math.sin(v.h) * back, bz = v.z + Math.cos(v.h) * back;
          const side = Math.random() < 0.5 ? -1 : 1;
          FX.smoke(bx + rx * side * 0.8, bz + rz * side * 0.8, Math.min(1.5, v.slip / 40));
        }
      }
    });
    // nitro isi ulang
    if (!racing) { if (!p.nitroOn) p.nitro = Math.min(p.stats.nitroCap, p.nitro + dt * 0.12); } else if (!p.nitroOn && Race.ev.type !== 'drag') p.nitro = Math.min(p.stats.nitroCap, p.nitro + dt * 0.03);
    World.asalY = p.gy == null ? 1e9 : p.gy; FX.update(dt); Rusak.update(dt, p); Roboh.update(dt, p); World.asalY = 1e9; Parkir.update(dt, p);
    // audio
    AudioSys.updateCar({ rpm: p.rpm, throttle: p.inp.throttle, on: true, skid: (p.slip > 12 && p.speed > 6) ? (p.slip - 12) / 40 : (p.inp.handbrake && p.speed > 5 ? 0.5 : 0), nitro: p.nitroOn, speed: p.speed });
    if (racing && Race.ai.length) {
      let near = null, nd = 1e9;
      Race.ai.forEach((a) => { const d = Math.hypot(a.v.x - p.x, a.v.z - p.z); if (d < nd) { nd = d; near = a.v; } });
      AudioSys.updateOpp(near.rpm, near.inp.throttle, nd);
    }
    // lampu pemain
    const hl = this.headLight;
    const py = p.gy || 0;
    hl.position.set(p.x + Math.sin(p.h) * 1.8, py + 1.0, p.z + Math.cos(p.h) * 1.8);
    hl.target.position.set(p.x + Math.sin(p.h) * 20, World.heightAt(p.x + Math.sin(p.h) * 20, p.z + Math.cos(p.h) * 20), p.z + Math.cos(p.h) * 20);
    this.glowLight.position.set(p.x, py + 0.4, p.z);
    World.followSun(p.x, p.z);
    // penanda event
    if (this.state === 'roam') this.checkMarkers(dt);
  },

  checkMarkers(dt) {
    const p = this.player;
    this.eventCooldown = (this.eventCooldown || 0) - dt;
    this.garageCooldown = (this.garageCooldown || 0) - dt;
    let near = null;
    this.markers.forEach((m) => {
      const d = Math.hypot(m.x - p.x, m.z - p.z);
      m.obj.userData.ring.rotation.z += dt * 0.8;
      if (d < 9) near = m;
    });
    this.nearMarker = near;
    if (near) {
      const kbd = UI.isTouch ? '<kbd>E</kbd>' : '<kbd>E</kbd> / <kbd>Enter</kbd>';
      if (near.ev) {
        const ti = DATA.TYPE_INFO[near.ev.type];
        const locked = DB.data.rep < near.ev.req;
        UI.prompt(`<b style="color:${ti.color}">${ti.icon} ${near.ev.name}</b>${locked ? '<span class="lock">🔒 Butuh ' + near.ev.req + ' REP</span>' : `Tekan ${kbd} untuk lihat event`}`);
      } else {
        UI.prompt(`<b style="color:#4dd9ff">GARASI MALANG</b>Tekan ${kbd} untuk masuk (tuning, dealer, cat)`);
      }
      if (this.gps && ((near.ev && near.ev.id === this.gps) || (!near.ev && this.gps === 'garage'))) this.gps = null;
    } else UI.prompt('');
  },

  // ------------------------------------------------------------ loop
  // keluar game sepenuhnya: simpan, matikan suara & render, matikan server lokal
  async quit() {
    if (this.stopped) return;
    this.stopped = true;
    UI.show('quit');
    UI.hudMode('none');
    try { if (DB.data) { DB.save(true); if (DB.mode === 'sheets' && !DB.isGuest) await new Promise((r) => setTimeout(r, 1500)); } } catch (e) { /* */ }
    AudioSys.shutdown();
    let serverStopped = false;
    if (location.protocol.startsWith('http') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      try { await fetch('/__shutdown', { cache: 'no-store' }); serverStopped = true; } catch (e) { serverStopped = true; }
    }
    UI.$('quit-msg').textContent = serverStopped
      ? 'Progres tersimpan, suara & server lokal sudah dimatikan. Tab ini boleh ditutup. Untuk main lagi, jalankan "jalankan-game.bat".'
      : 'Progres tersimpan dan semua suara sudah dimatikan. Tab ini boleh ditutup.';
    UI.$('quit-again').classList.toggle('hidden', serverStopped);
    try { window.close(); } catch (e) { /* browser biasanya menolak menutup tab yang tidak dibuka skrip */ }
  },

  // resolusi otomatis: perangkat yang berat turun bertahap (100% → 85% → 70%), naik lagi bila sudah longgar.
  // Bila menurunkan resolusi tidak menolong, dikembalikan seperti semula.
  _adaptRes(raw) {
    const A = this._ad || (this._ad = { lv: 0, t: 0, n: 0, skip: 3, before: 0, good: 0, up: true, lock: false }), LV = [1, 0.85, 0.7];
    if ((this.state !== 'roam' && this.state !== 'race') || this.paused || raw > 0.5) { A.t = A.n = 0; A.skip = Math.max(A.skip, 1); return; }
    A.t += raw; A.n++;
    if (A.t < 1.5) return;
    const fps = A.n / A.t; A.t = A.n = 0;
    if (A.skip > 0) { A.skip--; return; }
    const set = (lv) => {
      A.lv = lv; A.good = 0; A.skip = 1;
      if (!A.base) A.base = this.renderer.getPixelRatio();
      this.renderer.setPixelRatio(A.base * LV[lv]);
      if (Post.enabled) Post.comp.setPixelRatio(A.base * LV[lv]);
    };
    if (A.before) { // hasil penurunan terakhir
      const helped = fps > A.before * 1.06; A.before = 0;
      if (!helped) { A.lock = true; set(A.lv - 1); return; }
    }
    if (fps < 40 && A.lv < 2 && !A.lock) { A.before = fps; if (A.raised) A.up = false; set(A.lv + 1); } else if (fps > 56 && A.lv > 0 && A.up) { if (++A.good >= 6) { A.raised = true; set(A.lv - 1); } } else A.good = 0;
  },

  loop(t) {
    if (this.stopped) return;
    requestAnimationFrame((tt) => this.loop(tt));
    let dt = (t - this.last) / 1000;
    this.last = t;
    if (!(dt > 0)) dt = 0.016;
    const raw = dt;
    dt = Math.min(dt, 0.05);
    this._fpsAcc = (this._fpsAcc || 0) + dt; this._fpsN = (this._fpsN || 0) + 1;
    if (this._fpsAcc > 0.5) { this.fps = Math.round(this._fpsN / this._fpsAcc); this._fpsAcc = 0; this._fpsN = 0; }
    this.time = (this.time || 0) + dt;
    this._adaptRes(raw);
    Input.pollPad(this);

    if ((this.state === 'roam' || this.state === 'race') && this.player) {
      if (!this.paused) {
        this.step(dt);
        this.updateCamera(dt);
      } else {
        AudioSys.silence();
      }
      World.update(dt, this.time, this.camera);
      UI.updateHUD(dt);
      this.renderer.toneMappingExposure = World.T.exposure;
      Post.render(this.scene, this.camera, dt, this.paused ? 0 : this.player.speed, this.player.nitroOn && !this.paused);
    } else {
      Showroom.active = true;
      Showroom.update(dt);
      if (this.kota.siap) MalangWorld._tileTick(dt, this.camera); // selama di menu / garasi, sisa kota terus dicicil
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.render(Showroom.scene, Showroom.camera);
    }
  },
};

// Skrip ini dimuat paling akhir (defer): semua modul layar awal sudah ada. Gambar sampul & tombol ditampilkan dulu, baru 3D dinyalakan.
{ let sudah = false; const mulai = () => { if (!sudah) { sudah = true; Game.init(); } }; requestAnimationFrame(() => setTimeout(mulai, 0)); setTimeout(mulai, 120); }
window.addEventListener('beforeunload', () => { if (DB.data && !DB.isGuest) DB.save(true); });
// tab ditutup → hentikan semua suara; tab disembunyikan → jeda suara & permainan
window.addEventListener('pagehide', () => AudioSys.shutdown());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    AudioSys.suspend();
    if ((Game.state === 'roam' || Game.state === 'race') && !Game.paused && !Game.stopped) UI.openPause();
  } else AudioSys.resume();
});
