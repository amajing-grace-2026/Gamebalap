// =====================================================================================
// GPS — rute mengikuti jaringan jalan (bukan garis lurus menembus gedung)
// Graf jalan = ruas jalan OpenStreetMap Kota Malang.
// Hasil: polyline rute, instruksi belokan berikutnya, sisa jarak, dan pita panah di jalan.
// =====================================================================================
const GPS = {
  g: null,          // graf { nodes:[{x,z}], adj:[[{to,w}]], edges:[{a,b}], cells:Map }
  route: null,      // [{x,z}] dari posisi pemain → tujuan
  routeLen: 0,
  guide: null,      // { arrow:{x,z}, turn:'left'|'right'|'uturn'|'straight'|'arrive', dist, remain }
  _key: '',
  _t: 0,
  _ribbon: null,
  CELL: 60,

  // ------------------------------------------------------------ graf jalan
  _build() { const g = this._graf(); while (!g.next().done); },
  // dibuat ulang dicicil setelah kawasan luar kota tersambung
  *siapkan() { yield* this._graf(); this._t = 0; },
  *_graf() {
    const nodes = [], edges = [];
    const nodeOf = new Map();
    const node = (key, x, z) => {
      let i = nodeOf.get(key);
      if (i === undefined) { i = nodes.length; nodes.push({ x, z }); nodeOf.set(key, i); }
      return i;
    };
    // a→b; oneway: arah balik tetap boleh tapi jauh lebih "mahal" (tidak disarankan)
    const edge = (a, b, oneway) => { if (a !== b) edges.push({ a, b, oneway: !!oneway }); };
    {
      const D = MalangWorld.D, P = D.pts;
      // simpul digabung berdasarkan koordinat (0,5 m) agar jalan utama & jalan kecil yang berbagi titik tersambung
      const ck = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
      D.roads.forEach((r) => {
        for (let k = 0; k < r.chain.length - 1; k++) {
          const a = P[r.chain[k]], b = P[r.chain[k + 1]];
          edge(node(ck(a[0], a[2]), a[0], a[2]), node(ck(b[0], b[2]), b[0], b[2]), r.oneway);
        }
      });
      // jalan kecil / penghubung (mis. Jl. Merdeka di sekeliling alun-alun): sebagian besar jaringan kota
      let no = 0; for (const r of D.croads || []) {
        const p = r.p;
        for (let k = 0; k + 5 < p.length; k += 3) edge(node(ck(p[k], p[k + 2]), p[k], p[k + 2]), node(ck(p[k + 3], p[k + 5]), p[k + 3], p[k + 5]), r.searah);
        if (++no % 250 === 0) yield;
      }
    }
    edges.forEach((e) => { e.len = Math.hypot(nodes[e.b].x - nodes[e.a].x, nodes[e.b].z - nodes[e.a].z) || 0.01; });
    // indeks ruang untuk mencari ruas terdekat
    const cells = new Map(), C = this.CELL;
    yield; for (let k = 0; k < edges.length; k++) {
      const e = edges[k], A = nodes[e.a], B = nodes[e.b];
      const i0 = Math.floor(Math.min(A.x, B.x) / C), i1 = Math.floor(Math.max(A.x, B.x) / C);
      const j0 = Math.floor(Math.min(A.z, B.z) / C), j1 = Math.floor(Math.max(A.z, B.z) / C);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const key = i * 100003 + j;
        let L = cells.get(key);
        if (!L) { L = []; cells.set(key, L); }
        L.push(k);
      }
      if (k % 6000 === 5999) yield;
    }
    const G = { nodes, edges, cells };
    // ujung jalan yang "menggantung" (hanya 1 sambungan) sering berhenti di tengah ruas jalan lain:
    // sambungkan ke titik terdekat pada ruas itu (≤ 8 m) supaya rute bisa lewat
    const cnt = new Int32Array(nodes.length);
    edges.forEach((e) => { cnt[e.a]++; cnt[e.b]++; });
    const nEdges = edges.length;
    for (let i = 0, n0 = nodes.length; i < n0; i++) {
      if (i % 6000 === 5999) yield; if (cnt[i] !== 1) continue;
      const q = nodes[i];
      const hit = this._nearEdges(q.x, q.z, 6, G).find((h) => h.d < 8 && h.k < nEdges && edges[h.k].a !== i && edges[h.k].b !== i);
      if (!hit) continue;
      const e = edges[hit.k];
      const m = nodes.length; nodes.push({ x: hit.x, z: hit.z });
      [[i, m], [m, e.a], [m, e.b]].forEach(([a, b]) => edges.push({ a, b, oneway: false, len: Math.hypot(nodes[b].x - nodes[a].x, nodes[b].z - nodes[a].z) || 0.01 }));
    }
    yield; const adj = nodes.map(() => []); yield;
    for (let k = 0; k < edges.length; k++) {
      const e = edges[k]; adj[e.a].push({ to: e.b, w: e.len, e: k });
      adj[e.b].push({ to: e.a, w: e.oneway ? e.len * 4 : e.len, e: k });
      if (k % 15000 === 14999) yield;
    }
    // simpang sungguhan = simpul dengan ≥ 3 tetangga berbeda
    const deg = new Uint8Array(adj.length); for (let i = 0; i < adj.length; i++) { const L = adj[i]; let n = 0; for (let a = 0; a < L.length; a++) { let baru = true; for (let b = 0; b < a; b++) if (L[b].to === L[a].to) baru = false; if (baru) n++; } deg[i] = n; if (i % 15000 === 14999) yield; }
    this.g = Object.assign(G, { adj, deg });
  },

  // ruas-ruas terdekat ke (x,z), diurutkan dari yang paling dekat
  _nearEdges(x, z, max, G = this.g) {
    const C = this.CELL, seen = new Set(), out = [];
    for (let r = 1; r <= 12 && out.length < max; r += 2) {
      const ci = Math.floor(x / C), cj = Math.floor(z / C);
      for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
        (G.cells.get(i * 100003 + j) || []).forEach((k) => {
          if (seen.has(k)) return;
          seen.add(k);
          const e = G.edges[k], A = G.nodes[e.a], B = G.nodes[e.b];
          const dx = B.x - A.x, dz = B.z - A.z, L2 = dx * dx + dz * dz || 1;
          const t = U.clamp(((x - A.x) * dx + (z - A.z) * dz) / L2, 0, 1);
          const px = A.x + dx * t, pz = A.z + dz * t;
          out.push({ k, t, x: px, z: pz, d: Math.hypot(x - px, z - pz) });
        });
      }
      if (out.length) break;
    }
    return out.sort((p, q) => p.d - q.d).slice(0, max);
  },

  // Dijkstra dari proyeksi awal (dua ujung ruas) ke proyeksi tujuan
  _path(from, to, heading) {
    const G = this.g, n = G.nodes.length;
    const S = this._nearEdges(from.x, from.z, 3), T = this._nearEdges(to.x, to.z, 4);
    if (!S.length || !T.length) return null;
    const s = S[0];
    const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), selesai = new Uint8Array(n);
    const heap = [], N = G.nodes, sisa = (i) => Math.hypot(N[i].x - to.x, N[i].z - to.z); // A*: simpul yang mengarah ke tujuan didahulukan
    const push = (i, d) => { heap.push([d, i]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
    const e0 = G.edges[s.k];
    // arah hadap mobil: berbalik arah di ruas sendiri diberi biaya tambahan (putar balik)
    const A = G.nodes[e0.a], B = G.nodes[e0.b];
    const fwdB = heading === undefined ? 1 : Math.cos(Math.atan2(B.x - A.x, B.z - A.z) - heading);
    const uturn = 60;
    const da = e0.len * s.t + (fwdB > 0.3 ? uturn : 0), db = e0.len * (1 - s.t) + (fwdB < -0.3 ? uturn : 0);
    dist[e0.a] = da; push(e0.a, da + sisa(e0.a));
    if (db < dist[e0.b]) { dist[e0.b] = db; push(e0.b, db + sisa(e0.b)); }
    const goal = new Map(); // simpul → biaya sisa ke titik tujuan
    T.forEach((t) => {
      const e = G.edges[t.k];
      [[e.a, e.len * t.t], [e.b, e.len * (1 - t.t)]].forEach(([i, c]) => {
        const cost = c + t.d * 1.5;
        if (!goal.has(i) || goal.get(i).c > cost) goal.set(i, { c: cost, t });
      });
    });
    let best = Infinity, bestNode = -1;
    while (heap.length) {
      const [f, i] = pop(), d = dist[i];
      if (f >= best) break; if (selesai[i]) continue; selesai[i] = 1;
      const gl = goal.get(i);
      if (gl && d + gl.c < best) { best = d + gl.c; bestNode = i; }
      G.adj[i].forEach((o) => {
        const nd = d + o.w;
        if (nd < dist[o.to]) { dist[o.to] = nd; prev[o.to] = i; push(o.to, nd + sisa(o.to)); }
      });
    }
    if (bestNode < 0) return null;
    // titik tujuan berada di ruas yang sama dengan pemain → jalur langsung
    const tg = goal.get(bestNode).t;
    if (tg.k === s.k) {
      const direct = Math.abs(tg.t - s.t) * e0.len + tg.d * 1.5;
      if (direct <= best) return { pts: [{ x: from.x, z: from.z }, { x: s.x, z: s.z }, { x: tg.x, z: tg.z }, { x: to.x, z: to.z }], cost: direct };
    }
    const chain = [];
    for (let i = bestNode; i >= 0; i = prev[i]) chain.push(i);
    chain.reverse();
    const pts = [{ x: from.x, z: from.z }, { x: s.x, z: s.z }];
    chain.forEach((i) => pts.push({ x: G.nodes[i].x, z: G.nodes[i].z, node: i }));
    pts.push({ x: tg.x, z: tg.z }, { x: to.x, z: to.z });
    return { pts: this._clean(pts), cost: best };
  },

  // buang titik kembar & titik balik kecil di ujung (proyeksi yang mundur sebentar)
  _clean(pts) {
    const out = [];
    pts.forEach((p) => { const q = out[out.length - 1]; if (!q || Math.hypot(p.x - q.x, p.z - q.z) > 0.5) out.push(p); });
    return out;
  },

  // titik pada polyline sejauh s meter dari awal
  _at(pts, s) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], L = Math.hypot(b.x - a.x, b.z - a.z);
      if (s <= L) { const t = L ? s / L : 0; return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }; }
      s -= L;
    }
    return pts[pts.length - 1];
  },

  // ------------------------------------------------------------ dipanggil tiap frame dari UI
  update(dt, game, p, tgt) {
    if (!tgt) { this.clear(); return null; }
    if (!this.g) this._build();
    const key = game.gps + '|' + Math.round(tgt.x) + ',' + Math.round(tgt.z);
    this._t -= dt;
    // hitung ulang: tujuan berubah, tiap 1,5 dtk, atau pemain keluar jalur > 25 m
    let off = 0;
    if (this.route) off = this._distToRoute(p.x, p.z);
    if (key !== this._key || !this.route || (this._t <= 0 && off > 6) || off > 25) {
      const r = this._path({ x: p.x, z: p.z }, tgt, p.h);
      this.route = r ? r.pts : [{ x: p.x, z: p.z }, { x: tgt.x, z: tgt.z }];
      this._key = key;
      this._t = 1.5;
      this._ribbonDirty = true;
    } else {
      // potong bagian rute yang sudah dilewati agar instruksi selalu dari posisi sekarang
      this._advance(p.x, p.z);
    }
    this.guide = this._guide(p, tgt);
    // tempat (POI) tercapai → GPS selesai
    if (this.guide.turn === 'arrive' && game.gps && game.gps.startsWith('poi:')) {
      UI.toast('Tiba di ' + (tgt.name || 'tujuan'), 'good');
      game.gps = null;
    }
    this._ribbonT = (this._ribbonT || 0) - dt;
    if (this._ribbonDirty || this._ribbonT <= 0) { this._updateRibbon(game, p); this._ribbonT = 0.3; this._ribbonDirty = false; }
    if (this._ribbon) this._ribbon.material.map.offset.y -= dt * 1.2; // panah "mengalir" ke depan
    return this.guide;
  },

  _distToRoute(x, z) {
    const R = this.route;
    let best = Infinity;
    for (let k = 1; k < Math.min(R.length, 30); k++) {
      const a = R[k - 1], b = R[k], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
      const t = U.clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1);
      best = Math.min(best, Math.hypot(x - a.x - dx * t, z - a.z - dz * t));
    }
    return best;
  },

  _advance(x, z) {
    const R = this.route;
    // cari ruas terdekat di 30 ruas pertama, lalu jadikan posisi pemain titik awal rute
    let bestK = 1, bestD = Infinity, bestP = null;
    for (let k = 1; k < Math.min(R.length, 30); k++) {
      const a = R[k - 1], b = R[k], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
      const t = U.clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1);
      const px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < bestD) { bestD = d; bestK = k; bestP = { x: px, z: pz }; }
    }
    if (bestP) this.route = [{ x: bestP.x, z: bestP.z }].concat(R.slice(bestK));
  },

  _guide(p, tgt) {
    const R = this.route, G = this.g;
    let remain = 0;
    for (let k = 1; k < R.length; k++) remain += Math.hypot(R[k].x - R[k - 1].x, R[k].z - R[k - 1].z);
    this.routeLen = remain;
    const straight = Math.hypot(tgt.x - p.x, tgt.z - p.z);
    // tiba: dekat tujuan, atau sudah di titik jalan terdekat dari tujuan yang berada di luar jalan (mis. tengah alun-alun)
    const roadEnd = R.length >= 2 ? R[R.length - 2] : tgt;
    if (straight < 22 || Math.hypot(roadEnd.x - p.x, roadEnd.z - p.z) < 18) return { arrow: tgt, turn: 'arrive', dist: straight, remain: straight };
    // panah menunjuk titik di rute ±30 m ke depan (mengikuti jalan)
    const arrow = this._at(R, Math.min(30, remain));
    // arah awal rute berlawanan dengan arah mobil → putar balik
    const a0 = this._at(R, Math.min(12, remain));
    const startAng = Math.abs(U.angDiff(p.h, Math.atan2(a0.x - p.x, a0.z - p.z)));
    if (startAng > 2.1 && Math.hypot(a0.x - p.x, a0.z - p.z) > 4) return { arrow, turn: 'uturn', dist: 0, remain };
    // belokan berikutnya: hanya di simpang sungguhan (≥ 3 cabang), sudut > 30°
    let s = 0;
    for (let k = 1; k < R.length - 1; k++) {
      s += Math.hypot(R[k].x - R[k - 1].x, R[k].z - R[k - 1].z);
      const nd = R[k].node;
      if (nd === undefined || G.deg[nd] < 3 || s < 6) continue;
      const before = this._at(R, Math.max(0, s - 15)), after = this._at(R, s + 15);
      const h1 = Math.atan2(R[k].x - before.x, R[k].z - before.z), h2 = Math.atan2(after.x - R[k].x, after.z - R[k].z);
      const turn = U.angDiff(h1, h2);
      if (Math.abs(turn) < 0.52) continue; // < 30° = lurus melewati simpang
      // sudut positif = belok ke kiri pada sistem koordinat ini (sama dengan putaran panah HUD)
      const dir = Math.abs(turn) > 2.4 ? 'uturn' : (turn > 0 ? 'left' : 'right');
      return { arrow, turn: dir, dist: s, remain };
    }
    return { arrow, turn: 'straight', dist: remain, remain };
  },

  // ------------------------------------------------------------ pita panah di jalan (3D)
  _tex() {
    if (this._texC) return this._texC;
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 64, 128);
    x.fillStyle = 'rgba(255,176,0,0.28)'; x.fillRect(0, 0, 64, 128);
    x.fillStyle = '#ffd54a';
    // chevron menghadap +v (arah maju). Atas kanvas = v besar (gambar dibalik WebGL), jadi ujungnya di ATAS
    x.beginPath(); x.moveTo(8, 88); x.lineTo(32, 32); x.lineTo(56, 88); x.lineTo(44, 88); x.lineTo(32, 58); x.lineTo(20, 88); x.closePath(); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    this._texC = t;
    return t;
  },

  _updateRibbon(game, p) {
    const R = this.route;
    if (!R || R.length < 2) return;
    const W = 2.2, STEP = 3, MAXLEN = 320;
    const pos = [], uv = [], idx = [];
    // sampel rute tiap 3 m mulai sedikit di depan mobil
    const samples = [];
    for (let s = 4; s <= Math.min(MAXLEN, this.routeLen || MAXLEN); s += STEP) samples.push(this._at(R, s));
    if (samples.length < 2) { if (this._ribbon) this._ribbon.visible = false; return; }
    for (let k = 0; k < samples.length; k++) {
      const a = samples[Math.max(0, k - 1)], b = samples[Math.min(samples.length - 1, k + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      const nx = tz * W / 2, nz = -tx * W / 2, q = samples[k];
      const y1 = World.heightAt(q.x + nx, q.z + nz) + 0.3, y2 = World.heightAt(q.x - nx, q.z - nz) + 0.3;
      pos.push(q.x + nx, y1, q.z + nz, q.x - nx, y2, q.z - nz);
      const v = (k * STEP) / 4; // satu chevron tiap 4 m
      uv.push(0, v, 1, v);
      if (k) { const i = k * 2; idx.push(i - 2, i - 1, i, i - 1, i + 1, i); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    if (!this._ribbon) {
      const mat = new THREE.MeshBasicMaterial({ map: this._tex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, fog: true, toneMapped: false });
      this._ribbon = new THREE.Mesh(geo, mat);
      this._ribbon.renderOrder = 2;
      this._ribbon.frustumCulled = false;
      game.scene.add(this._ribbon);
    } else {
      this._ribbon.geometry.dispose();
      this._ribbon.geometry = geo;
      if (!this._ribbon.parent) game.scene.add(this._ribbon);
    }
    // jarak sisa pada pita: panah memudar di ujung (tujuan)
    this._ribbon.visible = !(game.settings && game.settings.gpsLine === false);
  },

  clear() {
    this.route = null; this.guide = null; this._key = '';
    if (this._ribbon) this._ribbon.visible = false;
  },

  // gambar rute di minimap / peta besar (koordinat dunia)
  draw(c, width) {
    const R = this.route;
    if (!R || R.length < 2) return;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(20,10,0,0.75)'; c.lineWidth = width * 1.7;
    c.beginPath(); R.forEach((q, i) => (i ? c.lineTo(q.x, q.z) : c.moveTo(q.x, q.z))); c.stroke();
    c.strokeStyle = '#ffb000'; c.lineWidth = width;
    c.beginPath(); R.forEach((q, i) => (i ? c.lineTo(q.x, q.z) : c.moveTo(q.x, q.z))); c.stroke();
    c.restore();
  },

  // teks instruksi untuk HUD
  text(gd) {
    const m = (d) => (d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(10, Math.round(d / 10) * 10) + ' m');
    switch (gd.turn) {
      case 'arrive': return { icon: '◎', main: 'TIBA DI TUJUAN', sub: '' };
      case 'uturn': return { icon: '↶', main: gd.dist ? 'PUTAR BALIK ' + m(gd.dist) : 'PUTAR BALIK', sub: m(gd.remain) + ' lagi' };
      case 'left': return { icon: '↰', main: 'BELOK KIRI ' + m(gd.dist), sub: m(gd.remain) + ' lagi' };
      case 'right': return { icon: '↱', main: 'BELOK KANAN ' + m(gd.dist), sub: m(gd.remain) + ' lagi' };
      default: return { icon: '↑', main: 'LURUS ' + m(gd.dist), sub: m(gd.remain) + ' lagi' };
    }
  },
};
