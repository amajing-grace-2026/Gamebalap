/* =========================================================================
   NEON RUSH — aksesori: pola strip di cat & model sayap tambahan
   Strip digambar langsung di shader cat (mengikuti semua lekuk bodi, tanpa
   mesh tambahan). Sayap 5–9 berlaku untuk semua mobil; di mobil model 3D
   (.glb) sayap 1–4 juga dibuat di sini dan menggantikan sayap bawaannya.
   ========================================================================= */
const Aksesori = {
  // ------------------------------------------------------------------ strip
  // paint = material cat bodi (posisi geometri = koordinat bodi, z ke depan)
  strip(paint, st, sh) {
    if (!st.strip) return;
    paint._strip = { uStrip: { value: st.strip }, uStripC: { value: new THREE.Color(st.stripColor || '#ffffff').convertSRGBToLinear() }, uStripL: { value: sh.len / 2 } };
    paint.onBeforeCompile = this._pola;
  },
  _pola(s) {
    Object.assign(s.uniforms, this._strip);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBodi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBodi = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBodi; uniform int uStrip; uniform vec3 uStripC; uniform float uStripL;
float nrT(float d, float s) { return smoothstep(s, -s, d); }
float nrP(float x, float a, float b, float s) { return nrT(a - x, s) * nrT(x - b, s); }
float nrPola(vec3 p, float s) {
  float ax = abs(p.x), sisi = smoothstep(.55, .68, ax);
  if (uStrip == 1) return nrP(ax, .07, .25, s);
  if (uStrip == 2) return nrT(ax - .24, s);
  if (uStrip == 3) return max(nrP(p.x, .26, .5, s), nrP(p.x, .55, .59, s));
  if (uStrip == 4) return max(nrT(ax - .2, s), max(nrP(ax, .25, .28, s), nrP(ax, .33, .345, s)));
  if (uStrip == 5) return max(nrP(p.y, .36, .5, s), nrP(p.y, .535, .555, s)) * sisi;
  if (uStrip == 6) { float t = mod(p.z + ax * .8, .36); return nrP(t, .06, .22, s) * nrT(.75 - p.z, s); }
  if (uStrip == 7) { float t = p.z + p.y * .75; return nrP(mod(t, .24), .05, .18, s) * nrP(t, -.24, .72, s) * sisi; }
  if (uStrip == 8) { vec2 q = p.xz / .15; float k = mod(floor(q.x) + floor(q.y), 2.); return k * nrT(ax - .45, s); }
  if (uStrip == 9) return nrT(p.y - .56 - .06 * p.z / uStripL, s);
  if (uStrip == 10) return smoothstep(.35, -.95, p.z / uStripL);
  if (uStrip == 11) { float t = sin(p.z * 13. + sin(p.y * 9. + ax * 5.) * 1.9 + sin(p.z * 3.1) * 1.3); return nrT(.42 - t, s * 9.) * smoothstep(.0, .35, max(ax - .12, 0.)); }
  return 0.;
}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uStripC, nrPola(vBodi, .0022 + .0008 * length(vViewPosition)));');
  },

  // ------------------------------------------------------------------ sayap
  cache: {},
  // titik nol = permukaan bagasi di tengah, ±20 cm dari ujung belakang
  geo(tipe, W) {
    const key = tipe + '|' + W.toFixed(2); if (this.cache[key]) return this.cache[key];
    const B = MobilNyata.mesh(), black = 'black', paint = 'paint';
    const bilah = (m, y, z, ch, w, mir = 0) => {
      const s = new THREE.Shape(); s.moveTo(ch / 2, 0); s.quadraticCurveTo(ch * 0.2, -0.05, -ch / 2, 0.03); s.lineTo(-ch / 2, 0.044); s.quadraticCurveTo(ch * 0.2, 0, ch / 2, 0.012); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2); if (mir) g.rotateX(mir); B.geo(m, g, 0, y, z);
    };
    // tiang mengikuti titik-titik [y, z]
    const tiang = (m, x, P, t = 0.02, l = 0.09) => { for (let i = 0; i + 1 < P.length; i++) { const [y0, z0] = P[i], [y1, z1] = P[i + 1], n = Math.hypot(y1 - y0, z1 - z0); B.box(m, x, (y0 + y1) / 2, (z0 + z1) / 2, t, n + 0.03, l, Math.atan2(z1 - z0, y1 - y0)); } };
    const dua = (f) => [-1, 1].forEach(f);
    if (tipe === 1) bilah(black, 0.02, -0.1, 0.2, W * 0.72, 0.12);
    else if (tipe === 2) { bilah(paint, 0.06, -0.08, 0.3, W * 0.84, 0.34); bilah(black, 0.0, -0.06, 0.26, W * 0.82, 0.1); }
    else if (tipe === 3 || tipe === 4) {
      const h = tipe === 3 ? 0.27 : 0.33; bilah(tipe === 4 ? black : paint, h, -0.08, 0.32, W * 0.94, 0.06); if (tipe === 4) bilah(paint, h + 0.12, -0.19, 0.2, W * 0.94, 0.16);
      dua((k) => { tiang(black, k * W * 0.27, [[-0.08, 0.04], [h, -0.06]], 0.022, 0.13); B.box(paint, k * W * 0.47, h + (tipe === 4 ? 0.05 : 0.01), -0.1, 0.016, tipe === 4 ? 0.26 : 0.15, 0.38); });
    } else if (tipe === 5) { // leher angsa: tiang menggantung dari atas
      bilah(black, 0.36, -0.14, 0.34, W * 0.98, 0.08);
      dua((k) => { tiang(paint, k * W * 0.24, [[-0.08, 0.22], [0.2, 0.17], [0.42, 0.05], [0.47, -0.06], [0.38, -0.14]], 0.02, 0.085); B.box(paint, k * W * 0.49, 0.34, -0.15, 0.014, 0.2, 0.42); B.box(black, k * W * 0.49, 0.45, -0.15, 0.018, 0.02, 0.42); });
    } else if (tipe === 6) { // reli: sayap curam, pelat samping sampai bodi, sirip tegak
      bilah(paint, 0.3, -0.1, 0.36, W * 0.84, 0.2); bilah(black, 0.42, -0.26, 0.14, W * 0.84, 0.42);
      dua((k) => { B.box(paint, k * W * 0.42, 0.17, -0.08, 0.03, 0.46, 0.4); B.box(black, k * W * 0.42, 0.41, -0.1, 0.034, 0.03, 0.44); });
      [-0.22, 0, 0.22].forEach((x) => B.box(black, x * W, 0.38, -0.12, 0.014, 0.15, 0.3, 0.2)); tiang(black, 0, [[-0.06, -0.02], [0.28, -0.06]], 0.03, 0.12);
    } else if (tipe === 7) { // time attack: dua bilah lebar, dengan pelat samping besar
      bilah(black, 0.4, -0.16, 0.4, W * 1.03, 0.08); bilah(paint, 0.52, -0.35, 0.18, W * 1.03, 0.42);
      dua((k) => { tiang(black, k * W * 0.3, [[-0.12, -0.1], [0.38, -0.15]], 0.026, 0.14); tiang(black, k * W * 0.3, [[-0.03, 0.14], [0.36, -0.1]], 0.016, 0.03); B.box(paint, k * W * 0.515, 0.41, -0.21, 0.016, 0.36, 0.56); B.box(black, k * W * 0.52, 0.235, -0.21, 0.02, 0.025, 0.56); });
    } else if (tipe === 8) { // sirip hiu + bibir
      const s = new THREE.Shape(); s.moveTo(0.42, -0.02); s.quadraticCurveTo(0.12, 0.05, -0.1, 0.3); s.lineTo(-0.2, 0.31); s.lineTo(-0.14, -0.04); s.closePath();
      B.geo(paint, new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -0.009).rotateY(-Math.PI / 2), 0, 0, 0); bilah(black, 0.012, -0.08, 0.2, W * 0.6, 0.16);
    } else if (tipe === 9) { bilah(paint, 0, 0, 0.36, W * 0.88); B.box(black, 0, 0.045, -0.175, W * 0.88, 0.02, 0.014); dua((k) => B.box(black, k * W * 0.44, 0.015, 0, 0.014, 0.07, 0.37)); }
    const out = {}; Object.keys(B.T).forEach((m) => { out[m] = MobilNyata.smooth(B.T[m]); });
    if (tipe === 9) { const T = MobilNyata.mesh(); [-1, 1].forEach((k) => T.box(black, k * W * 0.26, 0, 0, 0.03, 0.26, 0.1)); out.tiang = MobilNyata.smooth(T.T[black]); }
    return (this.cache[key] = out);
  },
  // pasang ke bodi; kembalikan objek yang bergerak (sayap aktif) atau null
  sayap(body, tipe, W, y, z, paint, lite, rendah = 1) {
    const G = this.geo(tipe, W), M = MobilNyata.mats(), g = new THREE.Group(), cat = paint._strip ? paint.clone() : paint; g.position.set(0, y, z); g.scale.y = rendah; body.add(g);
    const pasang = (geo, m, ke) => { const o = new THREE.Mesh(geo, m); o.castShadow = !lite; ke.add(o); return o; };
    if (tipe !== 9) { Object.keys(G).forEach((k) => pasang(G[k], k === 'paint' ? cat : lite ? M.litDark : M.black, g)); return null; }
    const naik = new THREE.Group(), bilah = new THREE.Group(); g.add(naik); naik.add(bilah); naik.position.set(0, 0.05, -0.06);
    pasang(G.paint, cat, bilah); pasang(G.black, lite ? M.litDark : M.black, bilah); pasang(G.tiang, lite ? M.litDark : M.black, naik).position.y = -0.13;
    return { naik, bilah };
  },
  // mobil .glb: sembunyikan sayap bawaan lalu cari tinggi bagasi dengan sinar ke bawah
  sayapGlb(body, model, tipe, sh, paint, id) {
    let kulit = null; model.traverse((o) => { if (/^(wing|lip_rear|sayap)/i.test(o.name)) o.visible = false; if (o.isMesh && /shell_paint/i.test(o.name)) kulit = o; });
    const z = -sh.len / 2 + 0.24; let y = this.cache['y' + id];
    if (y == null) {
      y = sh.clear + sh.hgt; if (kulit) { body.updateMatrixWorld(true); const o = body.localToWorld(new THREE.Vector3(0, 3, z)), rc = new THREE.Raycaster(o, new THREE.Vector3(0, -1, 0)), h = rc.intersectObject(kulit)[0]; if (h) y = body.worldToLocal(h.point.clone()).y; }
      this.cache['y' + id] = y;
    }
    return this.sayap(body, tipe, sh.wid * 0.96, y, z, paint, false);
  },
  // sayap aktif: naik saat ngebut, tegak saat mengerem
  gerak(a, v, dt) {
    const cepat = v.vF > 22, rem = v.inp.brake > 0 && v.vF > 8, k = Math.min(1, dt * 7);
    a.naik.position.y += ((cepat || rem ? 0.2 : 0.05) - a.naik.position.y) * k; a.bilah.rotation.x += ((rem ? 0.85 : cepat ? 0.1 : 0) - a.bilah.rotation.x) * k;
  },
};
