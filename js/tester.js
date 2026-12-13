/* =========================================================================
   MODE TESTER — panel cheat untuk menguji game tanpa main penuh.
   Aktif hanya bila GAME_CONFIG.TESTER.ENABLED = true (js/config.js).
   MATIKAN (false) sebelum game dijual / dibagikan ke pemain!

   Buka panel:
     • Laptop : tekan F9  (atau ketik kode cheat di keyboard, default "nrtest")
     • HP     : ketuk angka uang ($) di pojok kiri atas 5x dengan cepat
     • Console: ketik  NR.help()  untuk daftar perintah
   ========================================================================= */
const Tester = {
  flags: { nos: false, boost: false, info: false },
  _buf: '',
  _taps: [],

  get on() { return !!(window.GAME_CONFIG && GAME_CONFIG.TESTER && GAME_CONFIG.TESTER.ENABLED); },
  get data() { return typeof DB !== 'undefined' && DB.data; },
  get p() { return typeof Game !== 'undefined' && Game.player; },
  _ok() {
    if (!this.data) { UI.toast('Masuk dulu (Tamu/akun) sebelum memakai cheat', 'warn'); return false; }
    return true;
  },
  _save(msg) { DB.save(true); if (msg) UI.toast('[Tester] ' + msg, 'good'); this.render(); },

  /* ---------------- 1) UANG & REP ---------------- */
  money(n) { if (!this._ok()) return; this.data.money += n; this._save('Uang +' + U.fmtMoney(n)); },
  rep(n) { if (!this._ok()) return; this.data.rep = Math.max(0, (this.data.rep || 0) + n); this._save('REP ' + (n >= 0 ? '+' : '') + n); },
  maxRep() { if (!this._ok()) return; this.data.rep = Math.max(this.data.rep, 5000); this._save('REP 5000 — semua kelas & event terbuka'); },

  /* ---------------- 2) MISI ---------------- */
  // menang instan di balapan yang sedang berjalan (sirkuit, sprint, drag, drift)
  win() {
    if (!this._ok()) return;
    const R = typeof Race !== 'undefined' ? Race : null;
    if (!R || !R.active || Game.state !== 'race') { UI.toast('Mulai balapan dulu, lalu tekan "Menang instan"', 'warn'); return; }
    if (R.results || R.state === 'finished') return;
    const p = this.p;
    if (R.state === 'countdown') { R.state = 'racing'; R.cars.forEach((v) => { v.frozen = false; }); }
    R.time = Math.max(R.time, 1);
    if (R.ev.type === 'drift') R.drift.score = Math.max(...R.ev.targets) + 1000;
    p.track.total = R.finishDist; p.track.finished = true; p.track.time = R.time;
    // rekor asli jangan tertimpa waktu/skor hasil cheat (dikembalikan di tick() setelah hasil keluar)
    this._fixBest = { id: R.ev.id, had: R.ev.id in this.data.best, prev: this.data.best[R.ev.id] };
    R.finishedOrder.push(p);
    R._playerFinished();
    this.close();
  },
  finishAll() {
    if (!this._ok()) return;
    DATA.EVENTS.forEach((ev) => { this.data.done[ev.id] = 1; });
    this.data.rep = Math.max(this.data.rep, 5000);
    this._save('Semua ' + DATA.EVENTS.length + ' event ditandai MENANG');
    if (Game.refreshMarkers) Game.refreshMarkers();
  },
  resetEvents() {
    if (!this._ok() || !confirm('Hapus status menang & rekor semua event?')) return;
    this.data.done = {}; this.data.best = {};
    this._save('Status event direset');
    if (Game.refreshMarkers) Game.refreshMarkers();
  },

  /* ---------------- 3) MOBIL ---------------- */
  allCars() {
    if (!this._ok()) return;
    let n = 0;
    DATA.CARS.filter((c) => !c.hidden).forEach((c) => {
      if (!this.data.cars.some((e) => e.model === c.id)) { this.data.cars.push(DATA.newCarEntry(c.id)); n++; }
    });
    this._save(n ? n + ' mobil ditambahkan ke garasi' : 'Semua mobil sudah dimiliki');
  },
  maxParts() {
    if (!this._ok()) return;
    const e = this.data.cars[this.data.current];
    Object.keys(e.up).forEach((k) => { e.up[k] = 3; });
    this._save('Semua part mobil ini level Ekstrem');
    this._rebuild();
  },
  _rebuild() { if (Game.state === 'roam' && Game.buildPlayer) { Game.buildPlayer(); Game.snapCamera(); } }, // buildPlayer menjaga posisi mobil
  toggle(k) {
    this.flags[k] = !this.flags[k];
    if (k === 'boost' && !this.flags.boost && this.p) this.p.powerMul = 1;
    this.render();
  },

  /* ---------------- 4) DUNIA ---------------- */
  teleport(val) {
    if (!this._ok() || !val) return;
    const p = this.p;
    if (!p || Game.state !== 'roam') { UI.toast('Teleport hanya saat jalan-jalan bebas (bukan balapan/garasi)', 'warn'); return; }
    let x, z, h = p.h;
    const [kind, id] = val.split(':');
    if (kind === 'ev') {
      const ev = DATA.EVENTS.find((e) => e.id === id);
      const pts = DATA.evPoints(ev);
      x = pts[0].x; z = pts[0].z; h = Math.atan2(pts[1].x - x, pts[1].z - z);
      x -= Math.sin(h) * 25; z -= Math.cos(h) * 25; // berhenti sedikit sebelum titik start
    } else if (kind === 'poi') {
      const po = Landmarks.pois.find((q) => q.id === id);
      x = po.x; z = po.z;
    } else if (kind === 'home') {
      const g = World.garage();
      p.place(g.sx, g.sz, g.sh); p.vx = p.vz = 0; p.speed = 0;
      Game.snapCamera(); UI.toast('Teleport ke garasi', 'good'); this.close();
      return;
    }
    const s = World.roadSnap ? World.roadSnap(x, z, h) : { x, z, h };
    p.place(s.x, s.z, s.h); p.vx = p.vz = 0; p.speed = 0;
    Game.snapCamera();
    UI.toast('Teleport', 'good');
    this.close();
  },
  setTime(t) {
    Game.settings.time = t; Game.saveSettings();
    UI.toast('Waktu: ' + t + ' — memuat ulang…', 'good');
    DB.save(true);
    setTimeout(() => location.reload(), 600);
  },
  traffic() { Game.settings.traffic = !Game.settings.traffic; Game.saveSettings(); if (Game.setTraffic) Game.setTraffic(Game.settings.traffic); this.render(); },
  fps() { Game.settings.fps = !Game.settings.fps; Game.applySettings(); this.render(); },

  /* ---------------- 5) DATA ---------------- */
  resetAll() {
    if (!this._ok() || !confirm('Kembalikan akun ini ke awal (uang, REP, mobil, event)? Tidak bisa dibatalkan.')) return;
    const fresh = DB.newData();
    Object.keys(this.data).forEach((k) => delete this.data[k]);
    Object.assign(this.data, fresh);
    DB.save(true);
    UI.toast('Akun direset — memuat ulang…', 'good');
    setTimeout(() => location.reload(), 600);
  },

  /* ---------------- PANEL ---------------- */
  // panel tidak menjeda game agar efek cheat langsung terlihat
  open() { if (!this.on) return; this.build(); this.el.classList.remove('hidden'); this.render(); },
  close() { if (this.el) this.el.classList.add('hidden'); },
  toggleOpen() { if (this.el && !this.el.classList.contains('hidden')) this.close(); else this.open(); },

  build() {
    if (this.el) return;
    const el = document.createElement('div');
    el.id = 'tester'; el.className = 'hidden';
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const [fn, arg] = b.dataset.t.split('|');
      AudioSys.click && AudioSys.click();
      if (fn === 'money' || fn === 'rep') this[fn](+arg);
      else if (fn === 'toggle' || fn === 'setTime') this[fn](arg);
      else this[fn]();
    });
    document.body.appendChild(el);
    this.el = el;
  },
  render() {
    if (!this.el || this.el.classList.contains('hidden')) return;
    const d = this.data, f = this.flags, S = Game.settings;
    const evs = DATA.EVENTS.map((e) => `<option value="ev:${e.id}">${(d && d.done[e.id] === 1) ? '✓ ' : ''}${e.name}</option>`).join('');
    const pois = (typeof Landmarks !== 'undefined' && Landmarks.pois || []).map((p) => `<option value="poi:${p.id}">${p.label || p.name || p.id}</option>`).join('');
    const on = (v) => (v ? ' on' : '');
    const racing = typeof Race !== 'undefined' && Race.active;
    this.el.innerHTML = `
      <div class="ts-head"><b>MODE TESTER</b><button data-t="close">✕</button></div>
      <div class="ts-stat">${d ? `${U.fmtMoney(d.money)} · ${d.rep} REP · ${d.cars.length} mobil · ${Object.values(d.done).filter((v) => v === 1).length}/${DATA.EVENTS.length} event menang` : 'Belum masuk'}</div>
      <h4>Uang & REP</h4>
      <div class="ts-row"><button data-t="money|10000">+$10rb</button><button data-t="money|100000">+$100rb</button><button data-t="money|1000000">+$1jt</button></div>
      <div class="ts-row"><button data-t="rep|500">+500 REP</button><button data-t="maxRep">REP 5000 (buka semua)</button></div>
      <h4>Misi</h4>
      <div class="ts-row"><button class="big${racing ? ' on' : ''}" data-t="win">🏁 Menang instan${racing ? '' : ' (saat balapan)'}</button></div>
      <div class="ts-row"><button data-t="finishAll">Tamatkan semua event</button><button data-t="resetEvents">Reset status event</button></div>
      <h4>Mobil</h4>
      <div class="ts-row"><button data-t="allCars">Dapat semua mobil</button><button data-t="maxParts">Upgrade penuh mobil ini</button></div>
      <div class="ts-row"><button class="${on(f.nos)}" data-t="toggle|nos">NOS tak terbatas</button><button class="${on(f.boost)}" data-t="toggle|boost">Tenaga x2</button></div>
      <h4>Dunia</h4>
      <div class="ts-row"><select id="ts-tp"><option value="">Teleport ke…</option><option value="home:x">Garasi (titik awal)</option><optgroup label="Event">${evs}</optgroup><optgroup label="Tempat">${pois}</optgroup></select></div>
      <div class="ts-row"><button class="${on(S.time === 'day')}" data-t="setTime|day">Siang</button><button class="${on(S.time === 'dusk')}" data-t="setTime|dusk">Senja</button><button class="${on(S.time === 'night')}" data-t="setTime|night">Malam</button></div>
      <div class="ts-row"><button class="${on(S.traffic)}" data-t="traffic">Lalu lintas</button><button class="${on(S.fps)}" data-t="fps">FPS</button><button class="${on(f.info)}" data-t="toggle|info">Koordinat</button></div>
      <div class="ts-info${f.info ? '' : ' hidden'}" id="ts-pos"></div>
      <h4>Data</h4>
      <div class="ts-row"><button class="danger" data-t="resetAll">Reset akun ke awal</button></div>
      <p class="ts-note">Laptop: F9 · HP: ketuk uang 5x · Console: NR.help()</p>`;
    const tp = this.el.querySelector('#ts-tp');
    tp.onchange = () => this.teleport(tp.value);
  },

  tick() {
    const fb = this._fixBest;
    if (fb && typeof Race !== 'undefined' && (Race.results || !Race.active)) {
      this._fixBest = null;
      if (fb.had) this.data.best[fb.id] = fb.prev; else delete this.data.best[fb.id];
      if (Race.results) Race.results.newBest = false;
      DB.save(true);
    }
    const p = this.p;
    if (!p || !p.stats) return;
    if (this.flags.nos) p.nitro = p.stats.nitroCap;
    if (this.flags.boost) p.powerMul = 2;
    if (this.flags.info && this.el && !this.el.classList.contains('hidden')) {
      const e = document.getElementById('ts-pos');
      if (e) e.textContent = `x ${p.x.toFixed(1)} · z ${p.z.toFixed(1)} · arah ${(p.h * 180 / Math.PI).toFixed(0)}° · ${Math.round(p.speed * 3.6)} km/j`;
    }
  },

  init() {
    if (!this.on) return;
    const code = String((GAME_CONFIG.TESTER && GAME_CONFIG.TESTER.CODE) || 'nrtest').toLowerCase();
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.code === 'F9') { e.preventDefault(); this.toggleOpen(); return; }
      if (e.key && e.key.length === 1) {
        this._buf = (this._buf + e.key.toLowerCase()).slice(-code.length);
        if (this._buf === code) { this._buf = ''; this.open(); }
      }
    });
    // HP: ketuk angka uang 5x dalam 2 detik
    const m = document.getElementById('hud-money');
    if (m) {
      m.style.pointerEvents = 'auto';
      m.addEventListener('pointerdown', () => {
        const t = performance.now();
        this._taps = this._taps.filter((x) => t - x < 2000).concat(t);
        if (this._taps.length >= 5) { this._taps = []; this.open(); }
      });
    }
    setInterval(() => this.tick(), 100);
    // perintah console
    window.NR = {
      help() {
        console.log([
          'NR.uang(100000)      tambah uang',
          'NR.rep(1000)         tambah REP',
          'NR.menang()          menang instan di balapan yang sedang jalan',
          'NR.tamat()           tandai semua event menang + REP 5000',
          'NR.semuaMobil()      semua mobil masuk garasi',
          'NR.upgrade()         semua part mobil aktif level maksimal',
          'NR.nos() / NR.turbo() nyala/mati NOS tak terbatas / tenaga x2',
          'NR.teleport(x, z)    pindah ke koordinat',
          'NR.panel()           buka panel tester',
        ].join('\n'));
        return 'Mode tester aktif';
      },
      uang: (n = 100000) => Tester.money(n),
      rep: (n = 1000) => Tester.rep(n),
      menang: () => Tester.win(),
      tamat: () => Tester.finishAll(),
      semuaMobil: () => Tester.allCars(),
      upgrade: () => Tester.maxParts(),
      nos: () => Tester.toggle('nos'),
      turbo: () => Tester.toggle('boost'),
      teleport: (x, z) => { const p = Tester.p; p.place(x, z, p.h); Game.snapCamera(); },
      panel: () => Tester.open(),
    };
    console.info('%cNeon Rush MODE TESTER aktif — ketik NR.help()', 'color:#7cff00');
  },
};

addEventListener('load', () => Tester.init());
