/* =========================================================================
   ANTARMUKA: login, garasi, dealer, tuning, HUD, peta, hasil, menu
   ========================================================================= */
const CLASS_REP = { E: 0, D: 0, C: 300, B: 1000, A: 2000, S: 3500 };
const OVERLAYS = ['pause', 'eventinfo', 'map', 'results', 'leader', 'settings', 'help', 'kemudi', 'putar'];

const UI = {
  $(id) { return document.getElementById(id); },
  setText(el, s) { if (el._t !== s) { el.textContent = s; el._t = s; } },

  init(game) {
    this.g = game;
    this.el = {};
    ['hud', 'hud-money', 'hud-rep', 'hud-district', 'hud-roam', 'hud-race', 'hud-pos', 'hud-posof', 'hud-lap', 'hud-time', 'hud-best', 'hud-best-wrap',
      'hud-board', 'minimap', 'spd', 'gear', 'nos-bar', 'shiftlight', 'speedo-c', 'banner', 'banner-t', 'banner-s', 'countdown', 'pop',
      'wrongway', 'prompt', 'gps', 'gps-arrow', 'gps-dist', 'gps-turn', 'drift-box', 'drift-total', 'drift-chain', 'fps', 'hud-music', 'bigmap']
      .forEach((id) => { this.el[id] = this.$(id); });
    this.mm = this.el.minimap.getContext('2d');
    this.sp = this.el['speedo-c'].getContext('2d');
    this._boardT = 0; this._distT = 0;

    // ---- auth
    this.authTab = 'login';
    this.$('auth-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.authTab = b.dataset.tab;
      [...this.$('auth-tabs').children].forEach((c) => c.classList.toggle('active', c === b));
      this.$('au-pass2-wrap').classList.toggle('hidden', this.authTab !== 'register');
      this.$('au-go').textContent = this.authTab === 'register' ? 'DAFTAR & MAIN' : 'MASUK';
      this.authMsg('');
    });
    this.$('au-go').addEventListener('click', () => this.doAuth());
    ['au-user', 'au-pass', 'au-pass2'].forEach((id) => this.$(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') this.doAuth(); }));
    this.$('au-guest').addEventListener('click', () => { AudioSys.init(); DB.guest(); this.g.onLogin(); });
    this.$('au-quit').addEventListener('click', () => { if (confirm('Keluar dari game?')) this.g.quit(); });
    try { this.$('au-user').value = localStorage.getItem('nr_lastuser') || ''; } catch (e) { /* */ }

    const buka = (tab) => { this.$('auth-panel').classList.add('buka'); Showroom.setLayarAwal(true); this.$('auth-tabs').querySelector('[data-tab=' + tab + ']').click(); if (!this.isTouch) this.$('au-user').focus(); };
    this.$('au-masuk').addEventListener('click', () => buka('login'));
    this.$('au-daftar').addEventListener('click', () => buka('register'));
    this.$('au-kembali').addEventListener('click', () => { this.$('auth-panel').classList.remove('buka'); Showroom.setLayarAwal(); this.authMsg(''); });


    // ---- tombol tutup overlay
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.closeOverlay(b.dataset.close)));
    this.$('btn-menu').addEventListener('click', () => this.g.togglePause());

    // ---- garasi
    this.gTab = 'mine';
    this.$('g-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.gTab = b.dataset.tab;
      [...this.$('g-tabs').children].forEach((c) => c.classList.toggle('active', c === b));
      this.gSel = null; this.styleDraft = null;
      this.renderGarage();
      AudioSys.click();
    });
    this.$('g-back').addEventListener('click', () => { Layar.lanjut(); this.g.leaveGarage(); });

    // ---- peta
    this.el.bigmap.addEventListener('click', (e) => this.mapClick(e));

    // ---- pengaturan
    const S = this.g.settings;
    const sm = this.$('set-music'), sf = this.$('set-sfx'), sq = this.$('set-quality'), st = this.$('set-trans'), sc = this.$('set-cam'), stf = this.$('set-traffic'), sfps = this.$('set-fps');
    const stime = this.$('set-time');
    stime.value = S.time;
    stime.onchange = () => { S.time = stime.value; this.g.saveSettings(); if (confirm('Muat ulang sekarang agar suasana waktu berubah? (Progres sudah tersimpan)')) location.reload(); };
    sm.value = S.music; sf.value = S.sfx; sq.value = S.quality; st.value = S.trans; sc.value = S.cam; stf.checked = S.traffic; sfps.checked = S.fps;
    sm.oninput = () => { S.music = +sm.value; this.g.applySettings(); };
    sf.oninput = () => { S.sfx = +sf.value; this.g.applySettings(); };
    const sv = this.$('set-view');
    sv.value = String(S.view || 300);
    sv.onchange = () => { S.view = +sv.value; this.g.saveSettings(); if (MalangWorld.active && MalangWorld.tiled) MalangWorld.setView(S.view); };
    sq.onchange = () => { S.quality = sq.value; this.g.saveSettings(); if (confirm('Muat ulang sekarang agar kualitas grafis berubah? (Progres sudah tersimpan)')) location.reload(); };
    st.onchange = () => { S.trans = st.value; this.g.applySettings(); };
    const sj = this.$('set-sentuh');
    sj.value = S.sentuh; if (!sj.value) sj.value = S.sentuh = 'satu';
    sj.onchange = () => { S.sentuh = sj.value; this.g.saveSettings(); Input.lepasSentuh(); SatuJari.tata(); Layar.segar(); };
    sc.onchange = () => { S.cam = +sc.value; this.g.applySettings(); };
    stf.onchange = () => { S.traffic = stf.checked; this.g.applySettings(); this.g.setTraffic(); };
    sfps.onchange = () => { S.fps = sfps.checked; this.g.applySettings(); };

    // ---- sentuh
    this.isTouch = this.layarSentuh() || S.sentuh === 'tombol'; // tombol di layar juga bisa diklik mouse
    // tombol sekali-tekan = tombol keyboard yang sama (lewat Game.onKey, jadi aturan jeda/state ikut berlaku)
    const TAP_KEY = { act: 'KeyE', reset: 'KeyR', cam: 'KeyC' };
    document.querySelectorAll('#touch button').forEach((b) => {
      const k = b.dataset.k;
      if (k === 'left' || k === 'right') return; // setir ditangani di bawah (bisa digeser)
      const on = (e) => {
        e.preventDefault(); b.classList.add('on');
        if (TAP_KEY[k]) {
          this.g.onKey(TAP_KEY[k]);
          if (k === 'cam') this.$('set-cam').value = this.g.settings.cam;
        } else Input.touch[k] = true;
      };
      const off = (e) => { e.preventDefault(); b.classList.remove('on'); if (!TAP_KEY[k]) Input.touch[k] = false; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    });
    // setir ◀▶: jempol bisa digeser dari ◀ ke ▶ tanpa diangkat. Pointer capture implisit (sentuhan)
    // dilepas saat pointerdown, lalu tiap jari dilacak dan tombol di bawahnya dicari ulang.
    // Tiap pointer terpisah, jadi gas/rem di tangan kanan tetap jalan bersamaan (multi-touch).
    const steerBox = document.querySelector('#touch .t-left');
    const steerBtns = [...steerBox.querySelectorAll('button')];
    const steerPtr = new Map(); // pointerId → 'left' | 'right' | null
    const steerAt = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const hit = el && el.closest ? el.closest('.t-left button') : null;
      if (hit) return hit.dataset.k;
      // di celah antar tombol / sedikit meleset: tetap dihitung, pilih sisi terdekat
      const r = steerBox.getBoundingClientRect(), pad = 28;
      if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) return null;
      return x < r.left + r.width / 2 ? 'left' : 'right';
    };
    const steerSync = () => {
      let l = false, rt = false;
      steerPtr.forEach((k) => { if (k === 'left') l = true; else if (k === 'right') rt = true; });
      Input.touch.left = l; Input.touch.right = rt;
      steerBtns.forEach((b) => b.classList.toggle('on', b.dataset.k === 'left' ? l : rt));
    };
    steerBox.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      e.preventDefault();
      try { b.releasePointerCapture(e.pointerId); } catch (er) { /* tidak ada capture */ }
      steerPtr.set(e.pointerId, b.dataset.k);
      steerSync();
    });
    addEventListener('pointermove', (e) => {
      if (!steerPtr.has(e.pointerId)) return;
      const k = steerAt(e.clientX, e.clientY);
      if (k !== steerPtr.get(e.pointerId)) { steerPtr.set(e.pointerId, k); steerSync(); }
    }, { passive: true });
    const steerEnd = (e) => { if (steerPtr.delete(e.pointerId)) steerSync(); };
    addEventListener('pointerup', steerEnd);
    addEventListener('pointercancel', steerEnd);
    addEventListener('blur', () => { steerPtr.clear(); steerSync(); });
    // cegah menu tahan-lama / klik kanan di area main
    ['touch', 'hud', 'game'].forEach((id) => this.$(id).addEventListener('contextmenu', (e) => e.preventDefault()));
    // ukuran angka dial speedo mengikuti ukuran tampil kanvas (HP: 130 px)
    addEventListener('resize', () => { this._spFont = 0; });
    // tombol yang sempat ditekan sebelum skrip selesai dimuat (lihat index.html)
    window.NR_SIAP = true;
    if (window.NR_AWAL) { const b = this.$(window.NR_AWAL); if (b) b.click(); }
  },
  spFontPx() {
    if (!this._spFont) {
      const w = this.el['speedo-c'].clientWidth;
      if (!w) return 10;
      this._spFont = Math.min(20, Math.max(10, Math.round(2400 / w)));
    }
    return this._spFont;
  },

  // ------------------------------------------------------------ dasar
  show(id) { this.$(id).classList.add('show'); },
  hide(id) { this.$(id).classList.remove('show'); },
  isOpen(id) { return this.$(id).classList.contains('show'); },
  anyOverlay() { return OVERLAYS.some((o) => this.isOpen(o)); },
  openOverlay(id) {
    this._keJeda = /^(settings|help|leader|kemudi)$/.test(id) && (this.isOpen('pause') || (this._keJeda && this.isOpen(id))); // dibuka dari menu jeda → ditutup kembali ke menu jeda
    OVERLAYS.forEach((o) => { if (o !== id) this.hide(o); });
    this.show(id);
    this.g.paused = true;
    AudioSys.click();
  },
  closeOverlay(id) {
    this.hide(id);
    if (this._keJeda && !this.anyOverlay() && (this.g.state === 'roam' || this.g.state === 'race')) { this._keJeda = false; this.openPause(); return; }
    if (!this.anyOverlay()) this.g.paused = false;
    AudioSys.click();
  },
  toast(msg, type) {
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    this.$('toasts').appendChild(t);
    setTimeout(() => t.remove(), type === 'music' ? 3500 : 3000);
    if (type === 'music') this.setText(this.el['hud-music'], msg);
  },
  saveIndicator(on) { this.$('saving').classList.toggle('hidden', !on); },
  // kemajuan penyiapan kota: garis kecil di layar awal, atau lebih besar bila pemain sudah menunggu
  kota(p, txt) {
    const e = this.$('kota-muat');
    e.querySelector('i').style.width = Math.round(p * 100) + '%';
    if (txt) e.querySelector('span').textContent = txt;
    e.querySelector('b').textContent = p >= 1 ? '✓' : Math.round(p * 100) + '%';
    e.classList.toggle('siap', p >= 1);
  },
  kotaTunggu(on) { document.body.classList.toggle('menunggu', on); if (!on) this.$('kota-muat').classList.add('hidden'); },

  // ------------------------------------------------------------ auth
  authMsg(m, cls) { const e = this.$('au-msg'); e.textContent = m; e.className = 'msg ' + (cls || ''); },
  showAuth() {
    this.show('auth');
    Showroom.setLayarAwal();
    this.$('au-mode').innerHTML = DB.mode === 'sheets'
      ? 'Database: <b>Google Sheets (online)</b>'
      : 'Database: <b>Lokal (browser ini)</b> — isi <code>SHEETS_URL</code> di <code>js/config.js</code> untuk mode online.';
  },
  async doAuth() {
    AudioSys.init();
    const u = this.$('au-user').value.trim(), p = this.$('au-pass').value;
    if (this.authTab === 'register' && p !== this.$('au-pass2').value) { this.authMsg('Password tidak sama.', 'err'); return; }
    this.authMsg(DB.mode === 'sheets' ? 'Menghubungkan ke Google Sheets…' : 'Memproses…');
    this.$('au-go').disabled = true;
    try {
      if (this.authTab === 'register') await DB.register(u, p); else await DB.login(u, p);
      this.authMsg('Berhasil!', 'ok');
      this.$('au-pass').value = this.$('au-pass2').value = ''; // jangan tertinggal di layar untuk orang berikutnya
      this.g.onLogin();
    } catch (e) {
      this.authMsg(e.message || String(e), 'err');
    }
    this.$('au-go').disabled = false;
  },

  statBars(st, cmp) {
    const r = st.rating;
    return [['Akselerasi', 'accel'], ['Top Speed', 'top'], ['Handling', 'handling'], ['Daya Tekan', 'aero'], ['Nitro', 'nitro']].map(([n, k]) => {
      const up = cmp && cmp.rating[k] > r[k] + 0.01 ? `<u style="width:${cmp.rating[k] * 10}%"></u>` : '';
      const beda = cmp ? cmp.rating[k] - r[k] : 0;
      return `<div class="stat"><span>${n}</span><div class="bar">${up}<i style="width:${Math.min(r[k], cmp ? cmp.rating[k] : 10) * 10}%"></i></div><b class="${beda > 0.04 ? 'naik' : beda < -0.04 ? 'turun' : ''}">${(cmp ? cmp.rating[k] : r[k]).toFixed(1)}</b></div>`;
    }).join('');
  },

  // ------------------------------------------------------------ HUD
  layarSentuh() { return ('ontouchstart' in window) || navigator.maxTouchPoints > 0; },
  hudMode(mode) {
    this.$('hud').classList.toggle('hidden', mode === 'none');
    this.$('touch').classList.toggle('hidden', mode === 'none' || !this.isTouch);
    Input.lepasSentuh(); if (mode === 'none') SatuJari.reset(); else SatuJari.petunjuk();
    this._spFont = 0; // ukur ulang dial speedo setelah HUD tampil
    this.el['hud-roam'].classList.toggle('hidden', mode !== 'roam');
    this.el['hud-race'].classList.toggle('hidden', mode !== 'race');
    this.el['drift-box'].classList.add('hidden');
    this.el.wrongway.classList.add('hidden');
    this.el.prompt.classList.add('hidden');
    if (mode === 'race') {
      const ev = Race.ev;
      this.el['drift-box'].classList.toggle('hidden', ev.type !== 'drift');
      this.el['hud-best-wrap'].classList.toggle('hidden', !ev.loop);
      this.$('hud-board').classList.toggle('hidden', ev.type === 'drift');
      this.$('hud-pos').parentElement.classList.toggle('hidden', ev.type === 'drift');
    }
  },
  banner(t, s, dur) {
    const b = this.el.banner;
    this.setText(this.el['banner-t'], t);
    this.setText(this.el['banner-s'], s || '');
    b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(this._bt);
    this._bt = setTimeout(() => b.classList.add('hidden'), (dur || 2) * 1000);
  },
  countdown(v) {
    const c = this.el.countdown;
    c.textContent = v; c.classList.toggle('kata', String(v).length > 3);
    c.style.color = v === 'GO!' ? '#7cff00' : '#fff';
    c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
  },
  popText(t, color) {
    const p = this.el.pop;
    p.textContent = t;
    p.style.color = color || '#fff';
    p.style.textShadow = `0 0 16px ${color || '#fff'}`;
    p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
  },
  prompt(html) {
    const p = this.el.prompt;
    if (!html) { p.classList.add('hidden'); this._prompt = ''; return; }
    if (this._prompt !== html) { p.innerHTML = html; this._prompt = html; }
    p.classList.remove('hidden');
  },

  updateHUD(dt) {
    const g = this.g, p = g.player;
    if (!p) return;
    const E = this.el;
    this.setText(E.spd, String(Math.round(p.kmh)));
    const gear = p.gear === -1 ? 'R' : (p.speed < 0.5 && p.inp.throttle === 0 ? 'N' : String(p.gear));
    this.setText(E.gear, gear + (p.manual ? ' M' : ''));
    E['nos-bar'].style.width = (p.nitro / p.stats.nitroCap * 100).toFixed(1) + '%';
    const sl = E.shiftlight;
    const want = p.manual && p.gear > 0 ? (p.rpm > 0.97 ? 'red' : p.rpm > 0.86 ? 'on' : '') : '';
    if (sl._c !== want) { sl.className = want; sl._c = want; }
    this.drawSpeedo(p);

    if (g.state === 'roam') {
      this.setText(E['hud-money'], U.fmtMoney(DB.data.money));
      this.setText(E['hud-rep'], String(DB.data.rep));
      this._distT -= dt;
      if (this._distT <= 0) { this._distT = 0.5; this.setText(E['hud-district'], World.districtName(p.x, p.z)); }
    } else if (g.state === 'race' && Race.active) {
      const ev = Race.ev, t = p.track;
      this.setText(E['hud-time'], U.fmtTime(Race.time));
      if (ev.loop) {
        const lap = U.clamp(Math.floor((t.total - Race.startOffset) / Race.path.length) + 1, 1, Race.laps);
        this.setText(E['hud-lap'], lap + '/' + Race.laps);
        this.setText(E['hud-best'], isFinite(Race.bestLap) ? U.fmtTime(Race.bestLap) : '--');
      } else {
        const remain = Math.max(0, Race.finishDist - t.total);
        this.setText(E['hud-lap'], remain >= 1000 ? (remain / 1000).toFixed(2) + ' km' : Math.round(remain) + ' m');
      }
      this._boardT -= dt;
      if (this._boardT <= 0 && ev.type !== 'drift') {
        this._boardT = 0.25;
        const st = Race.standings();
        this.setText(E['hud-pos'], String(st.indexOf(p) + 1));
        this.setText(E['hud-posof'], '/' + st.length);
        E['hud-board'].innerHTML = st.map((v, i) => `<div class="${v === p ? 'me' : ''}"><i>${i + 1}</i>${U.escape(v === p ? (DB.user || 'Kamu') : v.name)}</div>`).join('');
      }
      if (ev.type === 'drift') {
        const D = Race.drift;
        this.setText(E['drift-total'], D.score.toLocaleString('id-ID'));
        this.setText(E['drift-chain'], D.chain > 0 ? '+' + Math.round(D.chain).toLocaleString('id-ID') + '  x' + D.mult : '');
        this.setText(E['hud-lap'], U.clamp(Math.floor((t.total - Race.startOffset) / Race.path.length) + 1, 1, Race.laps) + '/' + Race.laps);
      }
      E.wrongway.classList.toggle('hidden', Race.wrongWay < 1);
    }
    // GPS
    const tgt = g.gpsTarget();
    // saat jelajah: rute mengikuti jalan (GPS.update); saat balapan: titik lintasan di depan
    const gd = tgt && g.state === 'roam' && tgt.label !== ' ' ? GPS.update(dt, g, p, tgt) : (GPS.clear(), null);
    if (tgt) {
      E.gps.classList.remove('hidden');
      const aim = gd ? gd.arrow : tgt;
      const ang = U.angDiff(p.h, Math.atan2(aim.x - p.x, aim.z - p.z));
      E['gps-arrow'].style.transform = `rotate(${(-ang * 180 / Math.PI).toFixed(1)}deg)`;
      if (gd) {
        const t = GPS.text(gd);
        this.setText(E['gps-turn'], t.icon + '  ' + t.main);
        E['gps-turn'].className = 'gt-' + gd.turn;
        this.setText(E['gps-dist'], (tgt.name ? tgt.name + (t.sub ? ' · ' : '') : '') + t.sub);
      } else {
        this.setText(E['gps-turn'], '');
        this.setText(E['gps-dist'], tgt.label || (Math.round(Math.hypot(tgt.x - p.x, tgt.z - p.z)) + ' m'));
      }
    } else E.gps.classList.add('hidden');
    this.drawMinimap(p);
    if (g.settings.fps) { E.fps.classList.remove('hidden'); this.setText(E.fps, g.fps + ' FPS'); } else E.fps.classList.add('hidden');
  },

  drawSpeedo(p) {
    const c = this.sp, W = 240, cx = 120, cy = 120, R = 100;
    c.clearRect(0, 0, W, W);
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    c.lineCap = 'round';
    c.lineWidth = 12;
    c.strokeStyle = 'rgba(255,255,255,0.08)';
    c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
    c.strokeStyle = 'rgba(255,51,85,0.45)';
    c.beginPath(); c.arc(cx, cy, R, a0 + (a1 - a0) * 0.88, a1); c.stroke();
    const rpm = U.clamp(p.rpm, 0, 1);
    const gr = c.createLinearGradient(20, 0, 220, 0);
    gr.addColorStop(0, '#00e5ff'); gr.addColorStop(0.7, '#ff2bd6'); gr.addColorStop(1, '#ff3355');
    c.strokeStyle = gr;
    c.shadowColor = '#ff2bd6'; c.shadowBlur = 12;
    c.beginPath(); c.arc(cx, cy, R, a0, a0 + (a1 - a0) * rpm); c.stroke();
    c.shadowBlur = 0;
    // zona hijau start (saat hitung mundur)
    if (this.g.state === 'race' && Race.state === 'countdown') {
      c.strokeStyle = 'rgba(124,255,0,0.8)'; c.lineWidth = 4;
      c.beginPath(); c.arc(cx, cy, R - 14, a0 + (a1 - a0) * 0.55, a0 + (a1 - a0) * 0.8); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.font = this.spFontPx() + 'px Orbitron, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 9; i++) {
      const a = a0 + (a1 - a0) * (i / 9);
      c.fillText(String(i), cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22));
    }
  },

  drawMinimap(p) {
    const c = this.mm, S = 220, half = S / 2;
    const sc = 0.5;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, S, S);
    c.save();
    c.beginPath(); c.arc(half, half, half, 0, Math.PI * 2); c.clip();
    c.fillStyle = 'rgba(8,5,18,0.85)'; c.fillRect(0, 0, S, S);
    const ch = Math.cos(p.h), sh = Math.sin(p.h);
    const a = -ch * sc, b = -sh * sc, cc = sh * sc, d = -ch * sc;
    c.setTransform(a, b, cc, d, half - (a * p.x + cc * p.z), half - (b * p.x + d * p.z));
    this._drawRoads(c);
    this._drawOverlay(c, 9);
    c.restore();
    // pemain
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#fff'; c.shadowColor = '#00e5ff'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(half, half - 12); c.lineTo(half + 7, half + 9); c.lineTo(half, half + 4); c.lineTo(half - 7, half + 9); c.closePath(); c.fill();
    c.shadowBlur = 0;
  },
  _drawRoads(c) { MalangWorld.drawMap(c); },
  _drawOverlay(c, rad) {
    const g = this.g;
    if (g.state === 'race' && Race.active) {
      const pts = Race.path.pts;
      c.strokeStyle = DATA.TYPE_INFO[Race.ev.type].color;
      c.lineWidth = 7; c.lineJoin = 'round';
      c.beginPath();
      pts.forEach((pt, i) => (i ? c.lineTo(pt.x, pt.z) : c.moveTo(pt.x, pt.z)));
      if (Race.ev.loop) c.closePath();
      c.stroke();
      Race.cars.forEach((v) => {
        if (v === g.player) return;
        c.fillStyle = '#ff3355';
        c.beginPath(); c.arc(v.x, v.z, rad, 0, Math.PI * 2); c.fill();
      });
    } else {
      GPS.draw(c, rad * 0.9); // rute GPS mengikuti jalan
      g.markers.forEach((m) => {
        c.fillStyle = m.locked ? '#555' : m.color;
        c.beginPath(); c.arc(m.x, m.z, rad * 1.4, 0, Math.PI * 2); c.fill();
      });
      c.fillStyle = 'rgba(200,200,220,0.6)';
      Traffic.cars.forEach((t) => { c.fillRect(t.x - 3, t.z - 3, 6, 6); });
      Landmarks.pois.forEach((p) => { c.fillStyle = p.color; c.fillRect(p.x - rad, p.z - rad, rad * 2, rad * 2); });
    }
  },

  // ------------------------------------------------------------ peta besar
  openMap() {
    if (this.g.state === 'race') return;
    this.openOverlay('map');
    this.drawBigMap();
    const d = DB.data;
    this.$('event-list').innerHTML = DATA.EVENTS.map((ev) => {
      const ti = DATA.TYPE_INFO[ev.type];
      const locked = d.rep < ev.req;
      const won = d.done[ev.id] === 1;
      return `<div class="ev-item ${locked ? 'locked' : ''}" data-ev="${ev.id}">
        <div class="dot" style="background:${ti.color}">${ti.icon}</div>
        <div class="t"><b>${ev.name}</b><small>${ti.name} · Tier ${ev.tier}${locked ? ' · 🔒 ' + ev.req + ' REP' : ''}</small></div>
        ${won ? '<span class="won">🏆</span>' : ''}</div>`;
    }).join('') + Landmarks.pois.map((po) => `<div class="ev-item" data-poi="${po.id}">
        <div class="dot" style="background:${po.color}">${po.icon}</div>
        <div class="t"><b>${U.escape(po.label)}</b><small>Tempat · klik untuk GPS</small></div></div>`).join('');
    this.$('event-list').querySelectorAll('.ev-item[data-ev]').forEach((e) => e.addEventListener('click', () => this.openEvent(DATA.eventById(e.dataset.ev), true)));
    this.$('event-list').querySelectorAll('.ev-item[data-poi]').forEach((e) => e.addEventListener('click', () => this.gpsPoi(e.dataset.poi)));
  },
  drawBigMap() {
    const cv = this.el.bigmap, c = cv.getContext('2d');
    if (cv.width !== 620) { cv.width = 620; cv.height = 900; cv.style.width = 'auto'; cv.style.maxWidth = '100%'; cv.style.maxHeight = '74vh'; }
    const CW = cv.width, CH = cv.height;
    // Malang: utara di atas (x = timur, z = selatan); dipangkas ke area jalan utama
    const mb = MalangWorld.routeBounds(this._petaKota), luas = mb === MalangWorld.bounds;
    const minX = mb.x0, maxX = mb.x1, minZ = mb.z0, maxZ = mb.z1;
    const s = Math.min((CW - 30) / (maxX - minX), (CH - 30) / (maxZ - minZ));
    const ox = (CW - (maxX - minX) * s) / 2, oy = (CH - (maxZ - minZ) * s) / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#07050f'; c.fillRect(0, 0, CW, CH);
    const T = (x, z) => [ox + (x - minX) * s, oy + (z - minZ) * s];
    this._bmT = T;
    c.setTransform(s, 0, 0, s, ox - minX * s, oy - minZ * s);
    this._drawRoads(c);
    if (GPS.route) GPS.draw(c, 5 / s); // rute GPS aktif (mengikuti jalan)
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.font = 'bold 13px Rajdhani, Arial'; c.fillStyle = 'rgba(255,255,255,0.55)'; c.textAlign = 'center';
    c.textAlign = 'left'; c.fillText('KOTA MALANG  ·  U ↑', 14, 22);
    c.font = '11px Rajdhani, Arial'; c.fillStyle = 'rgba(255,255,255,0.4)';
    c.fillText('Peta © OpenStreetMap contributors', 14, CH - 12);
    if (Luar.on) { c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(CW - 142, 8, 132, 26); c.fillStyle = '#fff'; c.font = 'bold 14px Rajdhani, Arial'; c.textAlign = 'center'; c.fillText(luas ? 'Pusat kota' : 'Seluruh kota', CW - 76, 26); }
    // toko komputer: titik kuning kecil
    c.fillStyle = '#ffd84a'; Toko.isi.forEach((t) => { const q = T(t.x, t.z); if (q[0] > 4 && q[0] < CW - 4 && q[1] > 4 && q[1] < CH - 4) c.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3); });
    if (Toko.isi.length) { c.textAlign = 'right'; c.font = '11px Rajdhani, Arial'; c.fillText('■ toko komputer', CW - 14, CH - 12); }
    this._bmLuas = luas; c.textAlign = 'center';
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = this.g;
    // rute GPS
    if (g.gps) {
      const ev = DATA.eventById(g.gps);
      if (ev) {
        const built = buildRoute(ev);
        c.strokeStyle = DATA.TYPE_INFO[ev.type].color; c.lineWidth = 3; c.globalAlpha = 0.6;
        c.beginPath();
        built.path.pts.forEach((pt, i) => { const q = T(pt.x, pt.z); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
        if (ev.loop) c.closePath();
        c.stroke(); c.globalAlpha = 1;
      }
    }
    g.markers.forEach((m) => {
      const q = T(m.x, m.z);
      c.fillStyle = m.locked ? '#444' : m.color;
      c.shadowColor = m.color; c.shadowBlur = m.locked ? 0 : 12;
      c.beginPath(); c.arc(q[0], q[1], 11, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = '#111'; c.font = 'bold 13px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(m.icon, q[0], q[1] + 1);
    });
    // tempat penting (landmark)
    Landmarks.pois.forEach((po) => {
      const q = T(po.x, po.z); if (luas) { c.fillStyle = po.color; c.fillRect(q[0] - 4, q[1] - 4, 8, 8); return; }
      c.fillStyle = po.color; c.shadowColor = po.color; c.shadowBlur = 10;
      c.fillRect(q[0] - 9, q[1] - 9, 18, 18);
      c.shadowBlur = 0;
      c.fillStyle = '#111'; c.font = 'bold 12px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(po.icon, q[0], q[1] + 1);
      c.fillStyle = '#fff'; c.font = 'bold 11px Rajdhani, Arial'; c.textBaseline = po.above ? 'bottom' : 'top';
      c.fillText(po.label, q[0], po.above ? q[1] - 11 : q[1] + 11);
    });
    const p = g.player;
    if (p) {
      const q = T(p.x, p.z);
      c.save(); c.translate(q[0], q[1]); c.rotate(-p.h);
      c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(0, 13); c.lineTo(8, -9); c.lineTo(0, -4); c.lineTo(-8, -9); c.closePath(); c.fill();
      c.restore();
    }
  },
  mapClick(e) {
    const r = this.el.bigmap.getBoundingClientRect();
    const cv = this.el.bigmap;
    const x = (e.clientX - r.left) * (cv.width / r.width), y = (e.clientY - r.top) * (cv.height / r.height);
    if (Luar.on && x > cv.width - 146 && y < 38) { this._petaKota = !this._bmLuas; this.drawBigMap(); return; }
    let best = null, bd = 20;
    this.g.markers.forEach((m) => {
      const q = this._bmT(m.x, m.z);
      const d = Math.hypot(q[0] - x, q[1] - y);
      if (d < bd) { bd = d; best = m; }
    });
    let bestPoi = null;
    Landmarks.pois.forEach((po) => {
      const q = this._bmT(po.x, po.z);
      const d = Math.hypot(q[0] - x, q[1] - y);
      if (d < bd) { bd = d; bestPoi = po; best = null; }
    });
    if (bestPoi) { this.gpsPoi(bestPoi.id); return; }
    if (best) { if (best.ev) this.openEvent(best.ev, true); else { this.g.gps = 'garage'; this.toast('GPS diarahkan ke Garasi'); this.closeOverlay('map'); } }
  },
  gpsPoi(id) {
    const po = Landmarks.pois.find((q) => q.id === id);
    if (!po) return;
    this.g.gps = 'poi:' + id;
    this.toast('GPS diarahkan ke ' + po.label);
    this.closeOverlay('map');
  },

  // ------------------------------------------------------------ info event
  openEvent(ev, fromMap) {
    const d = DB.data, tier = DATA.TIER[ev.tier], ti = DATA.TYPE_INFO[ev.type];
    const locked = d.rep < ev.req;
    const best = d.best[ev.id];
    const route = buildRoute(ev);
    const lenKm = (route.path.length * (ev.loop ? ev.laps : 1) / 1000).toFixed(2);
    const p = this.$('event-panel');
    p.innerHTML = `
      <div class="ev-head"><div class="ev-icon" style="background:${ti.color}">${ti.icon}</div>
        <div><div class="ev-title">${ev.name}</div><div class="ev-type">${ti.name} · Tier ${ev.tier}${d.done[ev.id] === 1 ? ' · 🏆 Sudah dimenangkan' : ''}</div></div></div>
      <div class="kv"><span>Jarak total</span><b>${lenKm} km${ev.loop ? ' (' + ev.laps + ' putaran)' : ''}</b></div>
      <div class="kv"><span>Mobil disarankan</span><b>Kelas ${tier.kelas}</b></div>
      <div class="kv"><span>Lawan</span><b>${ev.type === 'drift' ? 'Skor target' : (ev.opp || 3) + ' pembalap'}</b></div>
      <div class="kv"><span>Hadiah juara 1/2/3</span><b>${tier.money.map(U.fmtMoney).join(' / ')}</b></div>
      <div class="kv"><span>Reputasi</span><b>+${tier.rep[0]} REP</b></div>
      ${ev.type === 'drift' ? `<div class="kv"><span>Target emas</span><b>${ev.targets[0].toLocaleString('id-ID')} poin</b></div>` : ''}
      <div class="kv"><span>Rekor kamu</span><b>${best ? (ev.type === 'drift' ? best.toLocaleString('id-ID') + ' poin' : U.fmtTime(best)) : '-'}</b></div>
      ${ev.type === 'drag' ? (this.isTouch
        ? '<p class="small muted">Drag memakai transmisi MANUAL: tekan tombol <kbd>E</kbd> di layar untuk naik gigi. Oper saat lampu hijau!</p>'
        : '<p class="small muted">Drag memakai transmisi MANUAL: <kbd>E</kbd> naik gigi, <kbd>Q</kbd> turun gigi. Oper saat lampu hijau!</p>') : ''}
      ${ev.type === 'drift' ? (this.isTouch
        ? '<p class="small muted">Tahan <kbd>REM TANGAN</kbd> sambil gas dan belok untuk drift. Drift panjang = pengali skor. Menabrak = skor rantai hangus.</p>'
        : '<p class="small muted">Gunakan rem tangan (<kbd>Spasi</kbd>) dan gas untuk drift. Drift panjang = pengali skor. Menabrak = skor rantai hangus.</p>') : ''}
      ${locked ? `<p class="lock">🔒 Butuh ${ev.req} REP (kamu: ${d.rep})</p>` : ''}
      <div class="ev-actions">
        <button class="btn primary" id="ev-start" ${locked ? 'disabled' : ''}>MULAI BALAPAN</button>
        ${fromMap ? '<button class="btn ghost" id="ev-gps">ATUR GPS</button>' : ''}
        <button class="btn ghost" id="ev-cancel">BATAL</button>
      </div>`;
    this.openOverlay('eventinfo');
    this.$('ev-start').onclick = () => { this.closeOverlay('eventinfo'); this.g.startRace(ev); };
    this.$('ev-cancel').onclick = () => this.closeOverlay('eventinfo');
    const gb = this.$('ev-gps');
    if (gb) gb.onclick = () => { this.g.gps = ev.id; this.toast('GPS diarahkan ke ' + ev.name); this.closeOverlay('eventinfo'); };
  },

  // ------------------------------------------------------------ hasil
  showResults(ev, r) {
    const p = this.$('results-panel');
    const isDrift = ev.type === 'drift', player = this.g.player.model;
    const title = r.place === 1 ? 'JUARA 1!' : 'POSISI ' + r.place;
    p.innerHTML = `
      <div class="res-place ${r.place === 1 ? 'win' : ''}">${title}</div>
      <p style="text-align:center;margin:4px 0 0" class="muted">${ev.name}${r.newBest ? ' · <b style="color:#7cff00">REKOR BARU!</b>' : ''}</p>
      <table class="res-table">${r.rows.map((row, i) => `<tr class="${row.isPlayer ? 'me' : ''}"><td>${i + 1}</td><td>${U.escape(row.name)}<br><small class="muted">${row.car}</small></td><td>${row.text}</td></tr>`).join('')}</table>
      ${!isDrift && isFinite(r.bestLap) ? `<div class="kv"><span>Putaran tercepat</span><b>${U.fmtTime(r.bestLap)}</b></div>` : ''}
      ${!isDrift ? '<p class="small muted">* = estimasi waktu (belum finis)</p>' : ''}
      <div class="reward"><span class="m">+${U.fmtMoney(r.money)}</span><span class="r">+${r.rep} REP</span></div>
      ${r.kontrak ? `<div class="kv"><span>Bonus kontrak pertama</span><b class="price">+${U.fmtMoney(r.kontrak)}</b></div><p class="small muted">${player.name} kembali ke showroom. Uangmu ${U.fmtMoney(DB.data.money)}, cukup untuk ${DATA.CARS.filter((c) => !c.hidden && c.price <= DB.data.money).length} pilihan mobil.</p>` : ''}
      <div class="ev-actions">${r.kontrak ? '' : '<button class="btn ghost" id="rs-retry">ULANGI</button>'}<button class="btn primary" id="rs-ok">${r.kontrak ? 'PILIH MOBIL PERTAMAMU' : 'LANJUT'}</button></div>`;
    this.openOverlay('results');
    this.$('rs-ok').onclick = () => { this.closeOverlay('results'); this.g.endRace(); };
    if (!r.kontrak) this.$('rs-retry').onclick = () => { this.closeOverlay('results'); this.g.restartRace(); };
    // cek event baru terbuka
    const newly = DATA.EVENTS.filter((e) => e.req > DB.data.rep - r.rep && e.req <= DB.data.rep);
    if (newly.length) setTimeout(() => this.toast('🔓 Event baru terbuka: ' + newly.map((e) => e.name).join(', '), 'good'), 600);
  },

  // ------------------------------------------------------------ menu jeda
  openPause() {
    const g = this.g;
    const inRace = g.state === 'race';
    this.$('pause-title').textContent = inRace ? 'BALAPAN DIJEDA' : 'MENU';
    const btns = inRace
      ? [['LANJUTKAN', 'resume', 'primary'], ['↺ KEMBALIKAN MOBIL KE JALAN', 'reset'], ['ULANGI BALAPAN', 'restart'], ['KELUAR BALAPAN', 'quit', 'danger'], ['LAGU BERIKUTNYA ♪', 'music'], ['PENGATURAN', 'settings'], ['KONTROL', 'help'], ['⏻ KELUAR GAME', 'exit', 'danger']]
      : [['LANJUTKAN', 'resume', 'primary'], ['↺ KEMBALIKAN MOBIL KE JALAN', 'reset'], ['PETA & EVENT', 'map'], ['KE GARASI', 'garage', 'cyan'], ['PAPAN PERINGKAT', 'leader'], ['LAGU BERIKUTNYA ♪', 'music'], ['PENGATURAN', 'settings'], ['KONTROL', 'help'], ['SIMPAN & KE MENU AWAL', 'logout'], ['⏻ KELUAR GAME', 'exit', 'danger']];
    // cara menyetir & layar penuh, tepat sebelum PENGATURAN
    const pn = (Layar.elemen() || Layar.terpasang()) && g.settings.penuh, tb = [['CARA MENYETIR', 'kemudi', 'cyan']];
    if (Layar.bisa() || Layar.hp()) tb.push([pn ? '⛶ KELUAR LAYAR PENUH' : '⛶ LAYAR PENUH', 'penuh', 'cyan']);
    btns.splice(btns.findIndex((b) => b[1] === 'settings'), 0, ...tb);
    const box = this.$('pause-btns');
    box.innerHTML = btns.map(([t, a, c]) => `<button class="btn ${c || ''}" data-a="${a}">${t}</button>`).join('');
    box.querySelectorAll('button').forEach((b) => b.onclick = () => this.pauseAction(b.dataset.a));
    this.$('pause-user').innerHTML = `Pemain: <b>${U.escape(DB.user || '-')}</b> · ${DB.isGuest ? 'Tamu (lokal)' : DB.mode === 'sheets' ? 'Google Sheets' : 'Lokal'}<br>♪ ${U.escape(AudioSys.currentTitle())}`;
    this.openOverlay('pause');
  },
  pauseAction(a) {
    const g = this.g;
    if (a === 'resume') { Layar.lanjut(); this.closeOverlay('pause'); }
    else if (a === 'kemudi') Layar.pilih();
    else if (a === 'penuh') { this.closeOverlay('pause'); Layar.tukar(); }
    else if (a === 'reset') { this.closeOverlay('pause'); g.resetPlayer(); }
    else if (a === 'restart') { this.closeOverlay('pause'); g.restartRace(); }
    else if (a === 'quit') { this.closeOverlay('pause'); g.endRace(true); }
    else if (a === 'map') this.openMap();
    else if (a === 'garage') { this.closeOverlay('pause'); g.enterGarage(); }
    else if (a === 'leader') this.openLeader();
    else if (a === 'music') { AudioSys.nextTrack(); this.openPause(); }
    else if (a === 'settings') this.openOverlay('settings');
    else if (a === 'help') this.openOverlay('help');
    else if (a === 'logout') { this.closeOverlay('pause'); g.logout(); }
    else if (a === 'exit') { if (confirm('Keluar dari game sepenuhnya? Progres akan disimpan.')) { this.hide('pause'); g.quit(); } }
  },

  async openLeader() {
    this.openOverlay('leader');
    const body = this.$('leader-body');
    body.innerHTML = '<p class="muted">Memuat…</p>';
    try {
      const rows = await DB.leaderboard();
      if (!rows.length) { body.innerHTML = '<p class="muted">Belum ada data.</p>'; return; }
      body.innerHTML = `<table><tr><th>#</th><th>PEMAIN</th><th>REP</th><th>MENANG</th><th>MOBIL</th></tr>${rows.map((r, i) => `<tr class="${String(r.username).toLowerCase() === String(DB.user).toLowerCase() ? 'me' : ''}"><td>${i + 1}</td><td>${U.escape(r.username)}</td><td>${r.rep}</td><td>${r.wins}</td><td>${U.escape(r.car || '-')}</td></tr>`).join('')}</table>
        ${DB.mode === 'local' ? '<p class="small muted">Mode lokal: hanya akun di browser ini. Hubungkan Google Sheets untuk peringkat online.</p>' : ''}`;
    } catch (e) {
      body.innerHTML = `<p class="lock">Gagal memuat: ${U.escape(e.message)}</p>`;
    }
  },

  // ------------------------------------------------------------ garasi
  openGarage() {
    this.show('garage');
    this.bukaTab(DATA.wajibBeli(DB.data) ? 'dealer' : 'mine');
  },
  bukaTab(tab) {
    this.gTab = tab;
    [...this.$('g-tabs').children].forEach((c) => c.classList.toggle('active', c.dataset.tab === tab));
    this.gSel = null; this.styleDraft = null;
    this.renderGarage();
  },
  closeGarage() { this.hide('garage'); },
  curEntry() { return DB.data.cars[DB.data.current]; },
  wallet() {
    this.$('g-money').textContent = U.fmtMoney(DB.data.money);
    this.$('g-rep').textContent = DB.data.rep;
  },
  renderGarage() {
    this.wallet();
    const box = this.$('g-content');
    const d = DB.data;
    const tab = this.gTab, pj = DATA.pinjaman(d);
    if (this.curEntry().pinjam && (tab === 'perf' || tab === 'style')) {
      box.innerHTML = '<div class="item"><div class="name">Mobil pinjaman</div><div class="sub">Mobil showroom ini tidak bisa diubah. Selesaikan balapan pertamamu, lalu beli mobil sendiri untuk di-upgrade dan dihias.</div></div>';
      this.previewEntry(this.curEntry());
    } else if (tab === 'mine') {
      if (this.gSel == null) this.gSel = d.current;
      box.innerHTML = d.cars.map((c, i) => {
        const car = DATA.carById(c.model), st = DATA.computeStats(c);
        return `<div class="item ${i === this.gSel ? 'sel' : ''}" data-i="${i}">
          <div class="row"><span class="name">${car.name}<span class="car-cls cls-${car.cls}">${car.cls}</span></span>${c.pinjam ? `<span class="sub">${c.habis ? 'SUDAH DIKEMBALIKAN' : 'PINJAMAN · 1 BALAPAN'}</span>` : i === d.current ? '<span class="sub">● DIPAKAI</span>' : ''}</div>
          <div class="sub">Rating ${st.overall.toFixed(1)} · ${Math.round(st.top * 3.6)} km/j</div>
          ${i === this.gSel ? `<div class="row" style="margin-top:8px">
            ${i !== d.current ? `<button class="btn sm primary" data-use="${i}">PAKAI</button>` : '<span></span>'}
            ${d.cars.length > 1 && !c.pinjam ? `<button class="btn sm danger" data-sell="${i}">JUAL ${U.fmtMoney(DATA.sellPrice(c))}</button>` : ''}</div>` : ''}
        </div>`;
      }).join('');
      box.querySelectorAll('.item').forEach((e) => e.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) return;
        this.gSel = +e.dataset.i; this.renderGarage();
      }));
      box.querySelectorAll('[data-use]').forEach((b) => b.onclick = () => { d.current = +b.dataset.use; DB.save(); AudioSys.click(); this.renderGarage(); });
      box.querySelectorAll('[data-sell]').forEach((b) => b.onclick = () => {
        const i = +b.dataset.sell, c = d.cars[i];
        const car = DATA.carById(c.model);
        if (!confirm(`Jual ${car.name} seharga ${U.fmtMoney(DATA.sellPrice(c))}?`)) return;
        d.money += DATA.sellPrice(c);
        d.cars.splice(i, 1);
        if (d.current >= i && d.current > 0) d.current--;
        this.gSel = d.current;
        DB.save(); AudioSys.cash(); this.renderGarage();
      });
      this.previewEntry(d.cars[this.gSel]);
    } else if (tab === 'dealer') {
      const cars = DATA.CARS.filter((c) => !c.hidden).sort((a, b) => a.price - b.price);
      if (this.gSel == null) this.gSel = cars[0].id;
      const kepala = pj ? `<div class="sec">${pj.habis ? 'Pilih mobil pertamamu' : 'Mobil pertama'} <small>${pj.habis ? cars.filter((c) => c.price <= d.money).length + ' terjangkau' : 'setelah 1 balapan'}</small></div>` : '';
      box.innerHTML = kepala + cars.map((car) => {
        const owned = d.cars.some((c) => c.model === car.id && !c.pinjam);
        const need = CLASS_REP[car.cls] || 0;
        const locked = d.rep < need;
        const sel = this.gSel === car.id;
        return `<div class="item ${sel ? 'sel' : ''}" data-id="${car.id}">
          <div class="row"><span class="name">${car.name}<span class="car-cls cls-${car.cls}">${car.cls}</span></span><span class="price">${U.fmtMoney(car.price)}</span></div>
          <div class="sub">${car.desc}${owned ? ' · <b>Sudah punya</b>' : ''}${locked ? ` · <span class="lock">🔒 ${need} REP</span>` : ''}</div>
          ${sel ? `<div class="row" style="margin-top:8px"><span></span><button class="btn sm primary" data-buy="${car.id}" ${locked || d.money < car.price ? 'disabled' : ''}>BELI</button></div>` : ''}
        </div>`;
      }).join('');
      box.querySelectorAll('.item').forEach((e) => e.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) return;
        this.gSel = e.dataset.id; this.renderGarage();
      }));
      box.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => {
        const car = DATA.carById(b.dataset.buy);
        if (d.money < car.price) { this.toast('Uang tidak cukup', 'warn'); return; }
        if (!confirm(`Beli ${car.name} seharga ${U.fmtMoney(car.price)}?`)) return;
        d.money -= car.price;
        d.cars = d.cars.filter((c) => !c.pinjam); // mobil pinjaman kembali ke showroom
        d.cars.push(this._dealerEntry || DATA.newCarEntry(car.id));
        d.current = d.cars.length - 1;
        DB.save(true); AudioSys.cash();
        this.toast(car.name + ' sekarang milikmu!', 'good');
        this.gTab = 'mine'; this.gSel = d.current;
        [...this.$('g-tabs').children].forEach((c) => c.classList.toggle('active', c.dataset.tab === 'mine'));
        this._dealerEntry = null;
        this.renderGarage();
      });
      if (!this._dealerEntry || this._dealerEntry.model !== this.gSel) this._dealerEntry = DATA.newCarEntry(this.gSel, U.pick(DATA.STYLE.paints.slice(0, 9)));
      this.previewEntry(this._dealerEntry);
    } else if (tab === 'perf') {
      const e = this.curEntry();
      const car = DATA.carById(e.model);
      box.innerHTML = `<div class="sec">${car.name} <small>Upgrade dipasang langsung</small></div>` + Object.keys(DATA.PARTS).map((k) => {
        const part = DATA.PARTS[k];
        const lv = e.up[k] || 0;
        const max = lv >= 3;
        const price = max ? 0 : DATA.partPrice(e, k, lv + 1);
        return `<div class="item" data-part="${k}">
          <div class="row"><span class="name">${part.name}</span><span class="sub">${DATA.PART_LEVELS[lv]}</span></div>
          <div class="sub">${part.desc}</div>
          <div class="lvl">${[1, 2, 3].map((l) => `<i class="${l <= lv ? 'on' : ''}"></i>`).join('')}</div>
          <div class="row" style="margin-top:8px"><span class="price">${max ? 'MAKSIMAL' : U.fmtMoney(price)}</span>
          ${max ? '' : `<button class="btn sm primary" data-up="${k}" ${d.money < price ? 'disabled' : ''}>PASANG ${DATA.PART_LEVELS[lv + 1].toUpperCase()}</button>`}</div>
        </div>`;
      }).join('');
      box.querySelectorAll('[data-up]').forEach((b) => {
        const k = b.dataset.up;
        b.onmouseenter = () => { const nx = JSON.parse(JSON.stringify(e)); nx.up[k]++; this.renderStats(e, DATA.computeStats(nx)); };
        b.onmouseleave = () => this.renderStats(e);
        b.onclick = () => {
          const lv = e.up[k] || 0;
          const price = DATA.partPrice(e, k, lv + 1);
          if (d.money < price) return;
          d.money -= price; e.up[k] = lv + 1;
          DB.save(); AudioSys.cash();
          this.toast(DATA.PARTS[k].name + ' → ' + DATA.PART_LEVELS[lv + 1], 'good');
          this.renderGarage();
        };
      });
      this.previewEntry(e);
    } else if (tab === 'style') {
      this.renderStyle();
    }
  },
  previewEntry(e) {
    if (!e) return;
    const key = JSON.stringify([e.uid, e.model, e.style]);
    if (this._prevKey !== key) { Showroom.setCar(e); this._prevKey = key; }
    this.renderStats(e);
  },
  renderStats(e, cmp) {
    const car = DATA.carById(e.model);
    let st = DATA.computeStats(e);
    // tab TAMPILAN: bandingkan rancangan dengan yang terpasang sekarang
    if (this.gTab === 'style' && !cmp && this.styleDraft && this.isOpen('garage')) { cmp = st; st = DATA.computeStats(this.curEntry()); }
    this.$('g-stats').innerHTML = `
      <div class="car-name">${car.name}<span class="car-cls cls-${car.cls}">${car.cls}</span></div>
      <div class="desc">${car.desc}</div>${this.statBars(st, cmp)}
      <div class="kv"><span>Top speed</span><b>${Math.round((cmp || st).top * 3.6)} km/j</b></div>
      <div class="kv"><span>Aerodinamika</span><b>${(cmp || st).df.toFixed(1)} tekan · ${(cmp || st).drag.toFixed(1)} hambat</b></div>
      <div class="kv"><span>Kapasitas NOS</span><b>${(cmp || st).nitroCap.toFixed(1)} dtk</b></div>
      <div class="kv"><span>Rating total</span><b>${(cmp || st).overall.toFixed(1)}</b></div>`;
  },

  renderStyle() {
    const e = this.curEntry();
    const S = DATA.STYLE, P = S.prices;
    e.style.strip = e.style.strip || 0; e.style.stripColor = e.style.stripColor || '#ffffff'; // simpanan lama belum punya strip
    if (!this.styleDraft) this.styleDraft = JSON.parse(JSON.stringify(e.style));
    const dr = this.styleDraft, cur = e.style;
    const cost = this.styleCost(cur, dr);
    const sw = (field, list, allowNone) => list.map((c) => c
      ? `<div class="sw ${dr[field] === c ? 'sel' : ''}" style="background:${c}" data-f="${field}" data-v="${c}"></div>`
      : `<div class="sw none ${!dr[field] ? 'sel' : ''}" data-f="${field}" data-v="" title="Tanpa"></div>`).join('');
    const chips = (field, list, pr) => list.map((n, i) => `<button class="chip ${dr[field] === i ? 'sel' : ''}" data-f="${field}" data-n="${i}">${n}${pr && pr[i] ? ' · $' + pr[i] : ''}</button>`).join('');
    const VC = ['#ffffff', '#111111', '#ff2bd6', '#00e5ff', '#ffd400', '#7cff00', '#e8173c', '#ff6a00', '#7a2cff'];
    const box = this.$('g-content');
    // mobil model 3D (.glb Blender): bentuk bodi, sayap & detail sudah bawaan desainnya →
    // livery, body kit & vinyl tidak bisa dipasang; cat, strip, sayap, finishing, velg, neon & kaca film tetap bisa
    const m3d = !!(window.GAME_CONFIG && GAME_CONFIG.CUSTOM_MODELS && GAME_CONFIG.CUSTOM_MODELS[e.model]);
    const keep = box.scrollTop; // dibaca sebelum isi diganti supaya daftar tidak meloncat ke atas
    box.innerHTML = `
      ${m3d ? `<div class="sub m3d-note">Mobil model 3D: bodi & livery bawaan desain. Yang bisa diubah: cat, strip, sayap, finishing, velg, neon bawah & kaca film.</div>` : `
      <div class="sec">DESAIN SENDIRI (LIVERY) <small>$${P.livery}</small></div>
      <div class="sub">${e.style.custom ? '✔ Mobil ini memakai desain buatanmu.' : 'Gambar livery sendiri atau impor gambar PNG/JPG.'}</div>
      <button class="btn sm cyan livery-btn" id="sty-design">🎨 BUKA STUDIO DESAIN</button>`}
      <div class="sec">WARNA CAT <small>$${P.paint}</small></div>
      <div class="swatches">${sw('paint', S.paints)}<input type="color" id="pc-custom" value="${dr.paint}" title="Warna bebas"></div>
      <div class="sec">FINISHING <small>$${P.finish}</small></div>
      <div class="chips">${S.finishes.map((f) => `<button class="chip ${dr.finish === f.id ? 'sel' : ''}" data-fin="${f.id}">${f.name}</button>`).join('')}</div>
      <div class="sec">STRIP BODI</div>
      <div class="chips">${chips('strip', S.strips, P.strip)}</div>
      ${dr.strip ? `<div class="sec">WARNA STRIP <small>$${P.stripColor}</small></div>
      <div class="swatches">${sw('stripColor', VC)}</div>` : ''}
      <div class="sec">SAYAP</div>
      <div class="chips">${chips('spoiler', m3d ? ['Bawaan', ...S.spoilers.slice(1)] : S.spoilers, P.spoiler)}</div>
      <div class="sub">${this.ketAero({ model: e.model, style: dr })}</div>
      <div class="sec">VELG <small>$${P.rim}</small></div>
      <div class="swatches">${sw('rim', S.rims)}</div>
      <div class="sec">NEON BAWAH <small>$${P.glow}</small></div>
      <div class="swatches">${sw('glow', S.glows)}</div>
      ${m3d ? '' : `
      <div class="sec">BODY KIT</div>
      <div class="chips">${chips('kit', S.kits, P.kit)}</div>
      <div class="sec">VINYL / STIKER <small>$${P.vinyl}</small></div>
      <div class="chips">${chips('vinyl', S.vinyls)}</div>
      <div class="sec">WARNA VINYL <small>$${P.vinylColor}</small></div>
      <div class="swatches">${sw('vinylColor', VC)}</div>`}
      <div class="sec">KACA FILM <small>$${P.tint}</small></div>
      <div class="chips">${chips('tint', S.tints)}</div>
      <div class="style-foot"><span class="cost">${cost ? 'Biaya: ' + U.fmtMoney(cost) : 'Tidak ada perubahan'}</span>
        <button class="btn sm ghost" id="sty-reset">RESET</button>
        <button class="btn sm primary" id="sty-buy" ${!cost || DB.data.money < cost ? 'disabled' : ''}>BELI & PASANG</button></div>`;
    box.querySelectorAll('.sw').forEach((s) => s.onclick = () => { dr[s.dataset.f] = s.dataset.v || null; this.renderStyle(); });
    box.querySelectorAll('[data-n]').forEach((c) => c.onclick = () => { dr[c.dataset.f] = +c.dataset.n; this.renderStyle(); });
    box.querySelectorAll('[data-fin]').forEach((c) => c.onclick = () => { dr.finish = c.dataset.fin; this.renderStyle(); });
    const pc = this.$('pc-custom');
    pc.onchange = () => { dr.paint = pc.value; this.renderStyle(); };
    this.$('sty-reset').onclick = () => { this.styleDraft = null; this.renderStyle(); };
    if (this.$('sty-design')) this.$('sty-design').onclick = () => {
      if (JSON.stringify(cur) !== JSON.stringify(dr) && !confirm('Perubahan tampilan yang belum dibeli akan dibatalkan. Lanjut ke Studio Desain?')) return;
      this.styleDraft = null;
      Designer.open(e);
    };
    this.$('sty-buy').onclick = () => {
      if (DB.data.money < cost) return;
      DB.data.money -= cost;
      e.style = JSON.parse(JSON.stringify(dr));
      DB.save(); AudioSys.cash();
      this.toast('Tampilan baru terpasang!', 'good');
      this.styleDraft = null;
      this.renderStyle(); this.wallet();
    };
    this.previewEntry({ uid: e.uid, model: e.model, up: e.up, style: dr });
    box.scrollTop = keep;
  },
  // penjelasan singkat efek sayap yang sedang dipilih
  ketAero(e) {
    const a = DATA.aero(e), K = ['Bagasi polos, paling ringan menembus angin.', 'Bibir tipis, sedikit lebih stabil.', 'Buntut terangkat, seimbang.', 'Sayap balap, menikung lebih lengket.', 'Dua bilah, lengket tetapi agak berat di lintasan lurus.', 'Tiang menggantung: daya tekan besar, hambatan kecil.', 'Sayap curam gaya reli, mantap di jalan sempit.', 'Paling lengket di tikungan, top speed paling berkurang.', 'Sirip penstabil, hampir tanpa hambatan.', 'Naik sendiri saat ngebut dan tegak jadi rem udara saat mengerem.'][e.style.spoiler || 0];
    return `${e.style.spoiler || !DATA.AERO.bawaan[e.model] ? K : 'Sayap bawaan desain mobil ini.'} Daya tekan ${a.df.toFixed(1)}: cengkeraman +${Math.round(a.df * 1.8)}% saat ngebut. Hambatan ${a.drag.toFixed(1)}: top speed −${(a.drag * 0.5).toFixed(1)}%.`;
  },
  styleCost(a, b) {
    const P = DATA.STYLE.prices;
    let c = 0;
    if (a.paint !== b.paint) c += P.paint;
    if (a.finish !== b.finish) c += P.finish;
    if (a.rim !== b.rim) c += P.rim;
    if ((a.glow || null) !== (b.glow || null) && b.glow) c += P.glow;
    if (a.spoiler !== b.spoiler) c += P.spoiler[b.spoiler];
    if ((a.strip || 0) !== (b.strip || 0)) c += P.strip[b.strip];
    if (a.stripColor !== b.stripColor && b.strip) c += P.stripColor;
    if (a.kit !== b.kit) c += P.kit[b.kit];
    if (a.vinyl !== b.vinyl && b.vinyl) c += P.vinyl;
    if (a.vinylColor !== b.vinylColor && b.vinyl) c += P.vinylColor;
    if (a.tint !== b.tint) c += P.tint;
    if ((a.glow || null) !== (b.glow || null) && !b.glow) c += 0;
    return c || (JSON.stringify(a) !== JSON.stringify(b) ? 50 : 0);
  },
};
