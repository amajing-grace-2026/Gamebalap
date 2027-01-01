/* =========================================================================
   NYATA: tampilan realistis Kota Malang.
   - tekstur foto (textures/*.webp, sumber: Poly Haven, lisensi CC0)
   - langit foto + pantulan, aspal/trotoar/tanah bertekstur, pohon berdaun
   - kawasan rinci tahap 1: depan Cyber Mall (Jl. Raya Langsep – Jl. Terusan Dieng)
   Bentuk mal: denah OpenStreetMap; warna & susunan lantai ditiru dari pengamatan foto jalan
   (ukuran tinggi = perkiraan). Tidak ada gambar Google yang dipakai di dalam game.
   ========================================================================= */
const Nyata = {
  img: {}, _t: {},
  COLOR: ['asphalt', 'brick', 'stone', 'paving', 'soil', 'bark', 'plaster', 'genteng', 'shutter', 'grass'],
  // Gambar yang wajib ada sebelum kota dibangun (aspal, langit, dan yang ikut dilukis ke kanvas lain).
  penting() { return ['asphalt', 'plaster', 'shutter', 'bark'].concat(Game.settings.time === 'day' ? ['langit-siang'] : []); },
  // Sisanya menyusul; sementara itu dipakai warna polos, lalu diganti lewat _telat
  sisanya() { const P = this.penting(); return ['asphalt'].concat(this.COLOR, Game.settings.quality === 'low' ? [] : ['asphalt_n', 'brick_n', 'stone_n', 'paving_n', 'soil_n', 'bark_n']).filter((n, i) => i === 0 || !P.includes(n)); },
  // awal = true: aspal memakai versi kecil (asphalt-awal), versi penuhnya menyusul
  muat(names, awal) {
    return Promise.all(names.map((n) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => { this.img[n] = im; this._telat(n); ok(); };
      const url = 'textures/' + n + (awal && n === 'asphalt' ? '-awal' : '') + '.webp'; let coba = 1;
      im.onerror = () => { if (coba++ < 4) setTimeout(() => { im.src = url + '?c=' + coba; }, 300 * coba); else { console.warn('Tekstur gagal dimuat', n); ok(); } };
      im.src = url;
    })));
  },
  // internet lambat: gambar yang selesai sesudah game mulai menggantikan warna abu-abu sementara
  _telat(n) {
    if (this.Kota && this.Kota.on) this.Kota.foto(n);
    const T = this._t, old = T[n]; if (!old) return;
    delete T[n]; const im = this.tex(n).image; T[n] = old;
    Object.keys(T).forEach((k) => { if (k === n || k.startsWith(n + "@")) { T[k].image = im; T[k].needsUpdate = true; } });
  },
  tex(n) {
    if (this._t[n]) return this._t[n];
    let im = this.img[n];
    if (!im) { im = Tex.canvas(4, 4); const g = im.getContext('2d'); g.fillStyle = /_n$/.test(n) ? '#8080ff' : '#9a958c'; g.fillRect(0, 0, 4, 4); }
    if (n === 'langit-siang' && im.width > 8) { // udara Malang siang hari: biru pucat berkabut, makin putih ke cakrawala
      const c = Tex.canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const gr = g.createLinearGradient(0, 0, 0, im.height); gr.addColorStop(0, 'rgba(196,212,228,0.30)'); gr.addColorStop(0.6, 'rgba(214,222,230,0.42)'); gr.addColorStop(0.93, 'rgba(216,222,226,0.85)'); gr.addColorStop(1, 'rgba(216,222,226,1)'); g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height); im = c;
    }
    const t = new THREE.Texture(im);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = World.quality === 'low' ? 1 : 8;
    if (!/_n$/.test(n)) t.encoding = THREE.sRGBEncoding;
    t.needsUpdate = true;
    return (this._t[n] = t);
  },
  // bahan & gambar yang hanya dipakai satu kawasan: ikut dibuang saat kawasan itu ditinggalkan
  milik(mats) { const T = new Set(Object.values(this._t)); Object.values(mats).forEach((m) => { m.milik = true; ['map', 'emissiveMap'].forEach((k) => { if (m[k] && !T.has(m[k])) m[k].milik = true; }); }); },
  klon(n, id, u, v) { const k = n + '@' + id; if (this._t[k]) return this._t[k]; const t = this.tex(n).clone(); t.repeat.set(u, v); t.needsUpdate = true; return (this._t[k] = t); },
  // tekstur yang sama dengan ukuran ubin berbeda (m)
  rep(n, m) { const k = n + '@' + m; if (this._t[k]) return this._t[k]; const t = this.tex(n).clone(); t.repeat.set(1 / m, 1 / m); t.needsUpdate = true; return (this._t[k] = t); },

  // ------------------------------------------------------------------ cahaya siang
  // permukaan kini berwarna gelap seperti aslinya, jadi cahaya malam & senja diterangkan
  mood(k, T) {
    if (k === 'day') return this.day(T);
    if (k === 'night') return Object.assign({}, T, { hemiSky: 0x8f9cd6, hemiGround: 0x4a3f3a, hemiI: 1.9, sunI: 0.9, ambI: 0.9, exposure: 1.45, bloom: 0.55 });
    return Object.assign({}, T, { hemiI: 1.15, sunI: 2.1, exposure: 1.12, grade: [1.0, 1.02] });
  },
  day(T) {
    return Object.assign({}, T, {
      fog: 0xc3cdd6, hemiSky: 0xcfdcec, hemiGround: 0x6f675a, hemiI: 0.62, sunCol: 0xfff1dc, sunI: 2.05, sunDir: [-0.42, 0.74, -0.36], ambI: 0.08,
      exposure: 0.86, bloom: 0.12, bloomTh: 3.5, mount: ['#73879b', '#8b9cad'], grade: [0.9, 1.0], photo: true,
    });
  },
  _sunU() { // posisi matahari di foto langit (0..1), dicari dari titik paling terang
    if (this._su != null) return this._su;
    const c = Tex.canvas(256, 68), g = c.getContext('2d'); g.drawImage(this.img['langit-siang'], 0, 0, 256, 68);
    const d = g.getImageData(0, 0, 256, 68).data, col = new Float32Array(256);
    for (let i = 0; i < d.length; i += 4) { const s = d[i] + d[i + 1] + d[i + 2]; if (s > 740) col[(i / 4) % 256] += 1; }
    let b = 0; col.forEach((v, i) => { if (v > col[b]) b = i; });
    return (this._su = (b + 0.5) / 256);
  },
  sky(T) {
    const im = this.img['langit-siang']; if (!im) return null;
    const t = this.tex('langit-siang'); t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    // foto = 53% bagian atas panorama 360° → bola langit dipotong di ketinggian yang sama
    const m = new THREE.Mesh(new THREE.SphereGeometry(2900, 48, 20, 0, Math.PI * 2, 0, Math.PI * 1088 / 2048), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, color: new THREE.Color(1.25, 1.25, 1.25) }));
    const u = this._sunU() * Math.PI * 2, A = Math.atan2(Math.sin(u), -Math.cos(u)), B = Math.atan2(T.sunDir[2], T.sunDir[0]);
    m.rotation.y = A - B; m.renderOrder = -10;
    const grp = new THREE.Group(); grp.add(m); return grp;
  },
  env(renderer, T) {
    const im = this.img['langit-siang']; if (!im) return null;
    const c = Tex.canvas(1024, 512), g = c.getContext('2d');
    g.fillStyle = '#6a665e'; g.fillRect(0, 0, 1024, 512);
    const ut = Math.atan2(T.sunDir[2], T.sunDir[0]) / (Math.PI * 2) + 0.5, off = ((ut - this._sunU()) * 1024 + 2048) % 1024;
    g.drawImage(im, off, 0, 1024, 272); g.drawImage(im, off - 1024, 0, 1024, 272);
    // garis pepohonan & atap di cakrawala supaya kaca memantulkan kota, bukan langit kosong
    for (let i = 0; i < 1024; i += 6) { const h = 8 + Math.random() * 16; g.fillStyle = ['#3f5230', '#4b5f38', '#8d877c', '#5a5a52'][(Math.random() * 4) | 0]; g.fillRect(i, 262 - h, 7, h + 14); }
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
    const pm = new THREE.PMREMGenerator(renderer), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e;
  },

  // ------------------------------------------------------------------ shader permukaan
  NOISE: `
    float nHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float nNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(nHash(i), nHash(i+vec2(1.,0.)), f.x), mix(nHash(i+vec2(0.,1.)), nHash(i+vec2(1.,1.)), f.x), f.y); }
    float nFbm(vec2 p){ return nNoise(p)*0.55 + nNoise(p*2.7)*0.3 + nNoise(p*7.1)*0.15; }
`,
  // uv = posisi dunia / m, sedangkan uv asli geometri dikirim sebagai vM
  _world(sh, m, frag, uvExpr) {
    sh.vertexShader = 'varying vec2 vM; varying vec2 vW;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vec4 nWp = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        nWp = instanceMatrix * nWp;
      #endif
      nWp = modelMatrix * nWp; vW = nWp.xz; vM = ${uvExpr ? 'uv' : 'vec2(0.0)'};
      vUv = ${uvExpr || `nWp.xz / ${m.toFixed(2)}`};`);
    sh.fragmentShader = 'varying vec2 vM; varying vec2 vW;\n' + (sh.uniforms.soilMap ? 'uniform sampler2D soilMap;\n' : '') + (World.quality === 'low' ? this.NOISE.replace(/return nNoise\(p\)\*0\.55.*?;/, 'return nNoise(p * 1.4);') : this.NOISE) + sh.fragmentShader.replace('#include <map_fragment>', frag);
  },
  // aspal: butiran foto + bekas roda + tambalan + marka yang aus
  asphalt(marks, tint, night) {
    const low = World.quality === 'low';
    const m = new THREE.MeshStandardMaterial({ map: this.tex('asphalt'), color: tint, roughness: 0.93, side: THREE.DoubleSide });
    if (!low) { m.normalMap = this.tex('asphalt_n'); m.normalScale = new THREE.Vector2(0.55, 0.55); }
    m.onBeforeCompile = (sh) => {
      this._world(sh, 3.2, `
        vec3 nA = mapTexelToLinear(texture2D(map, vUv)).rgb;
        float nBig = nFbm(vW / 9.0), nMid = nFbm(vW / 1.7 + 11.0);
        nA = nA * vec3(0.36, 0.355, 0.36) * (0.62 + 0.62 * nBig) * (0.88 + 0.24 * nMid);
        ${marks ? `
        float nX = vM.x, nV = vM.y * 9.0;
        // bekas roda: lebih gelap & halus di dua jalur
        float nTr = exp(-pow((abs(nX - 0.5) - 0.17) / 0.05, 2.0)) + exp(-pow((abs(nX - 0.5) - 0.33) / 0.05, 2.0));
        nA *= 1.0 - 0.16 * nTr * (0.5 + nBig);
        // tambalan aspal
        vec2 nC = vec2(floor(nX * 3.0), floor(nV / 7.0)); float nH = nHash(nC + 3.1);
        if (nH > 0.86) { vec2 q = vec2(fract(nX * 3.0), fract(nV / 7.0)); float e = step(0.08, q.x) * step(q.x, 0.9) * step(0.2, q.y) * step(q.y, 0.55 + 0.3 * nHash(nC)); nA *= mix(1.0, 0.72, e); }
        // debu & pasir di tepi
        float nEd = smoothstep(0.06, 0.0, min(nX, 1.0 - nX)); nA = mix(nA, vec3(0.13, 0.112, 0.09), nEd * (0.35 + 0.4 * nMid));
        float nAA = max(fwidth(nX), 0.0015), nW = 0.009;
        float nLn = 1.0 - smoothstep(nW, nW + nAA, abs(nX - 0.045)); nLn = max(nLn, 1.0 - smoothstep(nW, nW + nAA, abs(nX - 0.955)));
        nLn = max(nLn, (1.0 - smoothstep(nW, nW + nAA, abs(nX - 0.5))) * step(fract(nV / 8.0), 0.42));
        nA = mix(nA, vec3(0.42, 0.41, 0.38) * (0.75 + 0.35 * nMid), nLn * smoothstep(0.34, 0.62, nMid * 0.75 + nBig * 0.35) * 0.85);` : ''}
        diffuseColor.rgb *= nA;`);
      if (marks) sh.vertexShader = sh.vertexShader.replace('vM = vec2(0.0)', 'vM = uv');
    };
    m.customProgramCacheKey = () => 'nyAsp' + (marks ? 1 : 0);
    return m;
  },
  // trotoar: ubin beton; bibir kanstin belang hitam-putih yang pudar; u >= 10 = median tanah
  walk(dark) {
    const low = World.quality === 'low';
    const m = new THREE.MeshStandardMaterial({ map: this.tex('paving'), color: new THREE.Color(dark, dark, dark), roughness: 0.92, side: THREE.DoubleSide });
    if (!low) { m.normalMap = this.tex('paving_n'); m.normalScale = new THREE.Vector2(0.7, 0.7); }
    const soil = this.tex('soil');
    m.onBeforeCompile = (sh) => {
      sh.uniforms.soilMap = { value: soil };
      this._world(sh, 1, `
        float nB = nFbm(vW / 5.0), nM2 = nFbm(vW / 0.9);
        vec3 nA; float nMed = step(5.0, vM.x), nK = vM.x - nMed * 10.0;
        if (nMed > 0.5) nA = mapTexelToLinear(texture2D(soilMap, vW / 2.6)).rgb * vec3(0.42, 0.62, 0.42) * (0.7 + 0.45 * nB);
        else {
          nA = mapTexelToLinear(texture2D(map, vUv)).rgb * 0.8;
          // pola wajik abu-abu terang/gelap seperti trotoar di depan mal
          vec2 d = vec2(vM.x * 2.3, vM.y * 2.0) / 1.15; vec2 r = fract(vec2(d.x + d.y, d.x - d.y) * 0.5);
          nA *= mix(0.66, 1.08, step(0.5, abs(step(0.5, r.x) - step(0.5, r.y))));
          nA *= 0.72 + 0.5 * nB;
        }
        if (nK < 0.15) { // kanstin
          float s = step(0.5, fract(vM.y)); vec3 k = mix(vec3(0.035), vec3(0.38, 0.37, 0.34), s);
          nA = mix(k, vec3(0.15, 0.142, 0.13), smoothstep(0.42, 0.72, nM2)) * (0.7 + 0.4 * nB);
        }
        diffuseColor.rgb *= nA;`, 'vec2(uv.x * 2.3, uv.y * 2.0) / 2.2');
    };
    m.customProgramCacheKey = () => 'nyWalk';
    return m;
  },
  // tanah: warna tata guna lahan dikali butiran rumput / tanah
  ground() {
    const m = new THREE.MeshStandardMaterial({ map: this.tex('grass'), vertexColors: true, roughness: 1 }), soil = this.tex('soil');
    m.onBeforeCompile = (sh) => {
      sh.uniforms.soilMap = { value: soil };
      this._world(sh, 4.2, `
        float nB = nFbm(vW / 14.0), nM = nFbm(vW / 2.3);
        vec3 nG = mapTexelToLinear(texture2D(map, vUv)).rgb, nS = mapTexelToLinear(texture2D(soilMap, vUv * 1.3)).rgb;
        float nL = dot(nS, vec3(0.333)) / 0.17, nGl = dot(nG, vec3(0.333)) / 0.12;
        float nGr = smoothstep(1.02, 1.25, vColor.g / max(vColor.r, 0.001));
        float nT = clamp(mix(nL, nGl, nGr), 0.25, 1.9);
        // halaman & lahan kosong: rumput liar tumbuh berbercak
        vec3 nWild = nG * 1.25; float nP = (1.0 - nGr) * smoothstep(0.36, 0.56, nB * 0.7 + nM * 0.3);
        diffuseColor.rgb *= nT * (0.5 + 0.4 * nB);
        nY = nWild * 0.75 / max(vColor, vec3(0.02)); diffuseColor.rgb = mix(diffuseColor.rgb, nY * vec3(0.45, 0.6, 0.36), nP);`);
      sh.fragmentShader = sh.fragmentShader.replace('nY = nWild', 'vec3 nY = nWild');
    };
    m.customProgramCacheKey = () => 'nyGround';
    return m;
  },

  // ------------------------------------------------------------------ dinding rumah: 2×2 bukaan, plester bernoda
  facade() {
    const S = 512, c = Tex.canvas(S, S), e = Tex.canvas(S, S), g = c.getContext('2d'), ge = e.getContext('2d'), R = U.rng(77);
    g.fillStyle = '#e4e1da'; g.fillRect(0, 0, S, S); ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);
    if (this.img.plaster) { g.globalAlpha = 0.35; g.globalCompositeOperation = 'multiply'; g.drawImage(this.img.plaster, 0, 0, S, S); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    for (let k = 0; k < 260; k++) { const x = R() * S, y = R() * S, h = 20 + R() * 90, a = R() * 0.05; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(60,52,42,${a})`); gr.addColorStop(1, 'rgba(60,52,42,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + R() * 7, h); }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const X = i * 256, Y = j * 256, x = X + 62, y = Y + 66, w = 132, h = 118, on = (i + j) % 2;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 8, y - 14, w + 22, h + 20);                  // bayangan teritis
      g.fillStyle = '#cfcac0'; g.fillRect(x - 12, y - 20, w + 24, 10);                               // teritis beton
      g.fillStyle = ['#f2efe8', '#5b4634', '#e9e6df', '#3c4348'][i * 2 + j]; g.fillRect(x - 6, y - 6, w + 12, h + 12); // kusen
      for (let p = 0; p < 2; p++) {
        const px = x + p * (w / 2) + 3, pw = w / 2 - 6, gr = g.createLinearGradient(px, y, px + pw, y + h);
        gr.addColorStop(0, '#6f8698'); gr.addColorStop(0.45, '#2c3a45'); gr.addColorStop(0.5, '#4d6374'); gr.addColorStop(1, '#18222a');
        g.fillStyle = gr; g.fillRect(px, y, pw, h);
        if ((i * 2 + j + p) % 3 === 0) { g.fillStyle = 'rgba(214,202,180,0.55)'; g.fillRect(px, y, pw * 0.45, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let q = 0; q < 4; q++) g.fillRect(px + q * 7, y, 2, h); }
        ge.fillStyle = on ? '#ffcf86' : '#120d05'; ge.fillRect(px, y, pw, h);
      }
      g.fillStyle = '#b9b4a9'; g.fillRect(x - 12, y + h + 6, w + 24, 8);
      for (let q = 0; q < 6; q++) { const sx = x - 8 + R() * (w + 10), l = 14 + R() * 34, gr = g.createLinearGradient(0, y + h + 14, 0, y + h + 14 + l); gr.addColorStop(0, 'rgba(50,44,36,0.28)'); gr.addColorStop(1, 'rgba(50,44,36,0)'); g.fillStyle = gr; g.fillRect(sx, y + h + 14, 4, l); }
      if (i === 1 && j === 0) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(X + 208, Y + 128, 40, 30); g.fillStyle = '#dcdad4'; g.fillRect(X + 204, Y + 122, 40, 30); g.fillStyle = '#8e8f8c'; g.beginPath(); g.arc(X + 220, Y + 137, 11, 0, 7); g.fill(); } // AC luar
      g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(X, Y + 250, 256, 6);
    }
    g.fillStyle = '#d8d5cd'; g.fillRect(0, 0, 24, 40); // sudut polos untuk atap datar
    return { map: Tex.make(c), emi: Tex.make(e) };
  },
  // lantai dasar ruko: 4 petak (rolling door / etalase)
  shopfront() {
    const c = Tex.canvas(1024, 256), e = Tex.canvas(1024, 256), g = c.getContext('2d'), ge = e.getContext('2d'), R = U.rng(5);
    g.fillStyle = '#cbc6bb'; g.fillRect(0, 0, 1024, 256); ge.fillStyle = '#000'; ge.fillRect(0, 0, 1024, 256);
    const SG = ['#8f2a24', '#24508f', '#e8e4d8', '#2b6b4a'];
    for (let i = 0; i < 4; i++) {
      const x = i * 256 + 14, w = 228;
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, 66, w, 190);
      if (i % 2 === 0) {
        if (this.img.shutter) g.drawImage(this.img.shutter, 0, 0, 512, 512, x + 3, 70, w - 6, 186); else { g.fillStyle = '#8d979e'; g.fillRect(x + 3, 70, w - 6, 186); }
        g.fillStyle = ['rgba(190,186,175,0.35)', 0, 'rgba(60,110,130,0.45)'][i]; g.fillRect(x + 3, 70, w - 6, 186);
        const gr = g.createLinearGradient(0, 200, 0, 256); gr.addColorStop(0, 'rgba(70,55,40,0)'); gr.addColorStop(1, 'rgba(70,55,40,0.5)'); g.fillStyle = gr; g.fillRect(x + 3, 200, w - 6, 56);
      } else {
        const gr = g.createLinearGradient(x, 70, x + w, 256); gr.addColorStop(0, '#5f7686'); gr.addColorStop(0.35, '#1d2830'); gr.addColorStop(0.42, '#50636f'); gr.addColorStop(0.55, '#1a2229'); gr.addColorStop(1, '#2b3840');
        g.fillStyle = gr; g.fillRect(x + 3, 70, w - 6, 186);
        for (let q = 0; q < 14; q++) { g.fillStyle = `hsla(${R() * 360},35%,${30 + R() * 35}%,0.5)`; g.fillRect(x + 12 + R() * 190, 140 + R() * 80, 8 + R() * 20, 10 + R() * 26); }
        ge.fillStyle = '#ffe0a8'; ge.fillRect(x + 3, 70, w - 6, 180);
        g.fillStyle = '#c9ccca'; [0, 0.33, 0.66, 1].forEach((k) => g.fillRect(x + k * (w - 5), 68, 5, 188));
      }
      g.fillStyle = SG[i]; g.fillRect(x - 10, 14, w + 20, 44); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 10, 58, w + 20, 14);
      g.fillStyle = i === 2 ? '#3a3a3a' : 'rgba(255,255,255,0.8)'; for (let q = 0; q < 7; q++) g.fillRect(x + 30 + q * 25, 27, 10 + R() * 10, 18);
    }
    return { map: Tex.make(c, true), emi: Tex.make(e, true) };
  },

  // ------------------------------------------------------------------ pohon: batang bercabang + gugus daun
  _leafTex() {
    if (this._leaf) return this._leaf;
    const S = 512, c = Tex.canvas(S * 2, S), g = c.getContext('2d'), R = U.rng(31);
    // kiri: gugus daun; kanan: kulit batang (1 tekstur → 1 perintah gambar)
    const leaf = (x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.3, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.3, 0, 0); g.fill(); g.strokeStyle = 'rgba(190,205,120,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };
    g.fillStyle = 'rgba(52,72,30,0)'; g.fillRect(0, 0, S, S);
    for (let tw = 0; tw < 64; tw++) {
      const a = R() * 6.28, r = 40 + R() * 175, ex = 256 + Math.cos(a) * r, ey = 256 + Math.sin(a) * r;
      g.strokeStyle = '#4a3a26'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(256 + Math.cos(a) * r * 0.2, 256 + Math.sin(a) * r * 0.2); g.lineTo(ex, ey); g.stroke();
      for (let k = 0; k < 20; k++) { const t = 0.2 + R() * 0.85, L = 4 + R() * 14, li = 13 + R() * 17; leaf(256 + (ex - 256) * t + (R() - 0.5) * 30, 256 + (ey - 256) * t + (R() - 0.5) * 30, a + (R() - 0.5) * 2.4, L + 12, `hsl(${80 + R() * 28},${26 + R() * 18}%,${li}%)`); }
    }
    if (this.img.bark) { g.filter = 'grayscale(0.55)'; g.drawImage(this.img.bark, S, 0, S, S); g.filter = 'none'; } else { g.fillStyle = '#6b5a45'; g.fillRect(S, 0, S, S); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = World.quality === 'low' ? 1 : 4;
    return (this._leaf = t);
  },
  leafMat(dark) {
    if (this._lm) return this._lm;
    const m = new THREE.MeshStandardMaterial({ map: this._leafTex(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, color: new THREE.Color(dark, dark, dark) });
    // arah cahaya daun mengikuti bentuk tajuk (bukan bidang kartunya) → lembut, tidak seperti kertas
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);'); }; // tanpa kilap: daun tidak memutih saat melawan matahari
    m.customProgramCacheKey = () => 'nyLeaf';
    m.userData.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.42, side: THREE.DoubleSide });
    return (this._lm = m);
  },
  treeGeo(seed, cards) {
    const R = U.rng(seed), P = [], N = [], T = [], C = [];
    const tri = (a, b, c, na, nb, nc, ta, tb, tc, ca, cb, cc) => { P.push(...a, ...b, ...c); N.push(...na, ...nb, ...nc); T.push(...ta, ...tb, ...tc); C.push(ca, ca, ca, cb, cb, cb, cc, cc, cc); };
    const limb = (a, b, r0, r1, n) => {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
      const u = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u);
      const pt = (i, o, r) => { const q = (i / n) * 6.2832, nx = u.x * Math.cos(q) + v.x * Math.sin(q), ny = u.y * Math.cos(q) + v.y * Math.sin(q), nz = u.z * Math.cos(q) + v.z * Math.sin(q); return [[o[0] + nx * r, o[1] + ny * r, o[2] + nz * r], [nx, ny, nz]]; };
      for (let i = 0; i < n; i++) {
        const [a0, n0] = pt(i, a, r0), [a1, n1] = pt(i + 1, a, r0), [b0] = pt(i, b, r1), [b1] = pt(i + 1, b, r1);
        const u0 = 0.51 + 0.48 * (i / n), u1 = 0.51 + 0.48 * ((i + 1) / n), v1 = Math.min(1, L / 4);
        tri(a0, b0, a1, n0, n0, n1, [u0, 0], [u0, v1], [u1, 0], 0.42, 0.36, 0.42); tri(a1, b0, b1, n1, n0, n1, [u1, 0], [u0, v1], [u1, v1], 0.42, 0.36, 0.36);
      }
    };
    const top = [0.25, 3.1, 0.1]; limb([0, -0.4, 0], [0.08, 1.5, 0], 0.27, 0.2, 7); limb([0.08, 1.5, 0], top, 0.2, 0.16, 7);
    const blobs = [[0, 6.3, 0, 2.3]];
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + R() * 0.6, r = 1.5 + R() * 0.9, y = 4.5 + R() * 1.5; const e = [Math.cos(a) * r, y, Math.sin(a) * r]; limb(top, e, 0.12, 0.05, 5); blobs.push([e[0] * 1.25, y + 0.35, e[2] * 1.25, 1.45 + R() * 0.55]); }
    limb(top, [0, 6, 0], 0.13, 0.05, 5);
    for (let k = 0; k < cards; k++) {
      const b = blobs[k % blobs.length], a = R() * 6.28, cy = R() * 2 - 1, sr = Math.sqrt(1 - cy * cy), rr = b[3] * (0.55 + R() * 0.45);
      const o = [b[0] + Math.cos(a) * sr * rr, b[1] + cy * rr * 0.75, b[2] + Math.sin(a) * sr * rr], s = (1.05 + R() * 0.65) * (cards < 50 ? 1.2 : 1);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28)), X = new THREE.Vector3(s, 0, 0).applyQuaternion(q), Y = new THREE.Vector3(0, s, 0).applyQuaternion(q);
      const cn = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [o[0] + X.x * i + Y.x * j, o[1] + X.y * i + Y.y * j, o[2] + X.z * i + Y.z * j]);
      const nn = cn.map((p) => { const v = new THREE.Vector3(p[0], (p[1] - 4.7) * 1.3 + 0.8, p[2]).normalize(); return [v.x, v.y, v.z]; });
      const sh = cn.map((p) => U.clamp(0.55 + (p[1] - 3.4) * 0.12 + Math.hypot(p[0], p[2]) * 0.07, 0.45, 1.25));
      const uv = [[0.004, 0.01], [0.496, 0.01], [0.496, 0.99], [0.004, 0.99]];
      [[0, 1, 2], [0, 2, 3]].forEach(([i, j, l]) => tri(cn[i], cn[j], cn[l], nn[i], nn[j], nn[l], uv[i], uv[j], uv[l], sh[i], sh[j], sh[l]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  },
  trees(W, scene, list, dark, shadows) {
    list.forEach((t, i) => { const z = (t[4] || 0.85) * (0.85 + (((i >> 1) * 37) % 10) / 28); if (z > 0.35) W.batang(t[0], t[2], 0.25 * z, 'pohon', t.kokoh ? null : z < 0.82 ? 'kecil' : 'besar'); });
    const low = World.quality === 'low', mat = this.leafMat(dark), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    [11, 29].forEach((seed, v) => {
      const L = list.filter((t, i) => i % 2 === v);
      W._tiled(scene, this.treeGeo(seed, low ? 30 : 84), mat, L.length, (k, m, c) => {
        const t = L[k], z = Toko.halang(t[0], t[2]) ? 0.0001 : (t[4] || 0.85) * (0.85 + ((k * 37) % 10) / 28);
        q.setFromAxisAngle(Y, k * 2.4); m.compose(p.set(t[0], t[1], t[2]), q, s.set(z * (0.92 + (k % 5) * 0.04), z, z));
        const h = ((k * 53) % 17) / 17; c.setRGB(0.86 + h * 0.28, 0.9 + h * 0.14, 0.78 + ((k * 31) % 7) / 28);
      }, { color: true, cast: shadows, receive: false, depth: mat.userData.depth, at: (k) => [L[k][0], L[k][2]], roboh: 0.3 });
    });
  },

  // ------------------------------------------------------------------ sepeda motor + pengendara (1 mesh)
  motor(k, kosong) { // kosong = motor parkir tanpa pengendara
    const R = U.rng(k * 97 + 5), P = [], N = [], C = [], M = new THREE.Matrix4(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    const add = (g, hex, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const q = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex).convertSRGBToLinear(), A = q.attributes.position, B = q.attributes.normal;
      M.makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).scale(v.set(sx, sy, sz)).setPosition(x, y, z); nm.getNormalMatrix(M);
      for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(B, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
    };
    const S = new THREE.SphereGeometry(1, 10, 8), W = new THREE.TorusGeometry(0.235, 0.05, 6, 16).rotateY(Math.PI / 2), D = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 10).rotateZ(Math.PI / 2), L = new THREE.CylinderGeometry(1, 0.85, 1, 8), B = new THREE.BoxGeometry(1, 1, 1);
    const pick = (a) => a[Math.floor(R() * a.length)], body = pick(['#16181c', '#b01f1f', '#e8e8e6', '#1c3f7a', '#5b5f66', '#7a1f2c']), shirt = pick(['#2f7a3c', '#39414d', '#8a8f96', '#a83a2c', '#24406b', '#d0c9b8', '#1f2226']), pants = pick(['#23262e', '#33415a', '#4c4438']), helm = pick(['#1a1b1e', '#e6e6e4', '#2e8a4a', '#a32020', '#26619c']);
    [0.63, -0.6].forEach((z) => { add(W, '#141416', 0, 0.285, z); add(D, '#6d7074', 0, 0.285, z); });
    add(S, body, 0, 0.62, -0.5, 0.12, 0, 0.17, 0.17, 0.5);                 // buritan
    add(S, '#17181b', 0, 0.8, -0.3, 0.04, 0, 0.15, 0.07, 0.48);            // jok
    add(B, body, 0, 0.36, 0.08, 0, 0, 0.3, 0.12, 0.62);                    // dek
    add(S, body, 0, 0.68, 0.45, -0.35, 0, 0.21, 0.36, 0.13);               // tameng depan
    add(S, body, 0, 0.98, 0.42, 0.2, 0, 0.17, 0.12, 0.16); add(S, '#f4f2e6', 0, 0.97, 0.55, 0, 0, 0.09, 0.05, 0.05);
    add(S, body, 0, 0.5, 0.65, 0, 0, 0.075, 0.09, 0.26);                   // spatbor
    add(L, '#5a5d62', 0, 0.55, 0.57, -0.4, 0, 0.035, 0.6, 0.035); add(L, '#1c1d20', 0, 1.05, 0.36, 0, Math.PI / 2, 0.02, 0.66, 0.02);
    add(L, '#3a3c40', 0.14, 0.32, -0.45, Math.PI / 2, 0, 0.05, 0.5, 0.05); add(B, '#c01818', 0, 0.66, -0.96, 0, 0, 0.2, 0.07, 0.05); add(B, '#e8e8e8', 0, 0.48, -0.97, -0.2, 0, 0.24, 0.12, 0.01);
    [-0.33, 0.33].forEach((x) => { add(L, '#1c1d20', x * 0.8, 1.17, 0.36, 0, 0, 0.012, 0.22, 0.012); add(S, '#2a2c30', x * 0.85, 1.29, 0.34, 0, 0, 0.07, 0.045, 0.02); });
    const rider = (z, front) => {
      add(L, shirt, 0, 1.12, z, front ? 0.1 : 0.16, 0, 0.2, 0.56, 0.135); add(S, shirt, 0, 1.36, z + 0.02, 0, 0, 0.225, 0.1, 0.13); add(S, pants, 0, 0.87, z, 0, 0, 0.2, 0.12, 0.18);
      add(L, '#a9764f', 0, 1.47, z + 0.03, 0, 0, 0.055, 0.12, 0.055); add(S, helm, 0, 1.63, z + 0.03, 0, 0, 0.145, 0.155, 0.165); add(S, '#0d1014', 0, 1.62, z + 0.09, 0, 0, 0.125, 0.085, 0.125);
      [-1, 1].forEach((s) => {
        add(L, pants, s * 0.14, 0.82, z + 0.22, Math.PI / 2 - 0.12, 0, 0.085, 0.46, 0.085); add(L, pants, s * 0.15, 0.6, z + 0.42, -0.12, 0, 0.062, 0.44, 0.062); add(S, '#2a2320', s * 0.15, 0.39, z + 0.48, 0, 0, 0.05, 0.045, 0.13);
        add(L, shirt, s * 0.25, 1.22, z + 0.12, -0.75, s * 0.12, 0.052, 0.34, 0.052); add(L, front ? '#a9764f' : shirt, s * 0.29, 1.09, z + 0.34, -1.25, 0, 0.04, 0.32, 0.04);
      });
    };
    if (!kosong) { rider(-0.16, true); if (R() < 0.35) rider(-0.52, false); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.userData.shared = true; return g;
  },
  _mg: [],
  motorMesh() {
    const k = Math.floor(Math.random() * 10), g = this._mg[k] || (this._mg[k] = this.motor(k));
    if (!this._mm) { this._mm = World.quality === 'low' ? new THREE.MeshLambertMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }); this._mm.userData.shared = true; }
    const m = new THREE.Mesh(g, this._mm); m.castShadow = World.quality !== 'low';
    const o = new THREE.Group(); o.add(m); o.userData = { wr: 0.28, wheels: [], tailMat: { color: { setHex() {} } } }; return o;
  },

  // ------------------------------------------------------------------ mobil harian (hatchback, MPV, angkot): bodi mulus hasil "loft"
  CARS: {
    hatch: { len: 3.7, wid: 1.68, wb: [1.18, -1.2], wr: 0.29,
      body: [[1.85, 0.56, 0.34, 0.56], [1.8, 0.7, 0.25, 0.66], [1.66, 0.79, 0.21, 0.74], [1.3, 0.83, 0.19, 0.84], [0.85, 0.84, 0.18, 0.93], [0, 0.845, 0.18, 0.96], [-1.1, 0.845, 0.19, 0.99], [-1.6, 0.82, 0.23, 1.0], [-1.78, 0.77, 0.28, 0.94], [-1.85, 0.66, 0.36, 0.72]],
      cab: [[0.98, 0.7, 0.68, 0.94, 'g'], [0.62, 0.77, 0.66, 1.2, 'g'], [0.25, 0.79, 0.62, 1.42, 'p'], [0.17, 0.79, 0.62, 1.445, 'r'], [-0.4, 0.8, 0.62, 1.5, 'p'], [-0.48, 0.8, 0.62, 1.5, 'r'], [-1.12, 0.79, 0.61, 1.46, 'p'], [-1.4, 0.77, 0.58, 1.42, 'g'], [-1.74, 0.73, 0.68, 0.99, 'g']] },
    mpv: { len: 4.35, wid: 1.72, wb: [1.38, -1.4], wr: 0.31,
      body: [[2.17, 0.58, 0.36, 0.6], [2.12, 0.72, 0.27, 0.72], [1.95, 0.81, 0.22, 0.84], [1.5, 0.85, 0.2, 0.95], [1.05, 0.86, 0.19, 1.02], [0, 0.86, 0.19, 1.05], [-1.4, 0.86, 0.2, 1.07], [-1.95, 0.84, 0.24, 1.07], [-2.12, 0.79, 0.3, 1.0], [-2.17, 0.68, 0.38, 0.8]],
      cab: [[1.25, 0.72, 0.7, 1.02, 'g'], [0.85, 0.79, 0.68, 1.35, 'g'], [0.5, 0.8, 0.64, 1.58, 'p'], [0.42, 0.8, 0.64, 1.6, 'r'], [-0.25, 0.81, 0.64, 1.68, 'p'], [-0.33, 0.81, 0.64, 1.68, 'r'], [-1.15, 0.81, 0.64, 1.66, 'p'], [-1.24, 0.81, 0.64, 1.66, 'r'], [-1.8, 0.8, 0.62, 1.6, 'p'], [-1.92, 0.79, 0.61, 1.56, 'g'], [-2.1, 0.76, 0.7, 1.06, 'g']] },
    angkot: { len: 3.8, wid: 1.6, wb: [1.2, -1.1], wr: 0.28,
      body: [[1.9, 0.62, 0.36, 0.7], [1.86, 0.74, 0.28, 0.86], [1.7, 0.79, 0.22, 0.98], [1.3, 0.8, 0.2, 1.05], [0, 0.8, 0.2, 1.08], [-1.6, 0.8, 0.22, 1.08], [-1.84, 0.78, 0.27, 1.06], [-1.9, 0.7, 0.36, 0.9]],
      cab: [[1.72, 0.7, 0.68, 1.02, 'g'], [1.4, 0.75, 0.66, 1.4, 'g'], [1.12, 0.76, 0.64, 1.68, 'p'], [1.02, 0.76, 0.64, 1.71, 'r'], [0.45, 0.76, 0.64, 1.78, 'p'], [0.35, 0.76, 0.64, 1.78, 'r'], [-0.6, 0.76, 0.64, 1.78, 'p'], [-0.7, 0.76, 0.64, 1.78, 'r'], [-1.6, 0.76, 0.63, 1.74, 'p'], [-1.74, 0.75, 0.62, 1.7, 'g'], [-1.86, 0.73, 0.68, 1.08, 'g']] },
  },
  _cg: {}, _cm: {},
  carGeo(type) {
    if (this._cg[type]) return this._cg[type];
    const K = this.CARS[type], paint = { p: [], i: [] }, rest = { p: [], n: [], c: [] };
    // kulit dari potongan melintang; ruas dipilih oleh use(k, j)
    const skin = (rings, use, sink) => {
      const n = rings[0].length, g = new THREE.BufferGeometry(), P = [], I = [];
      rings.forEach((r) => r.forEach((v) => P.push(...v)));
      for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j + 1 < n; j++) if (use(k, j)) { const a = k * n + j, b = a + n; I.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); sink(g);
    };
    const pushP = (g) => { const q = g.toNonIndexed(); (paint.g = paint.g || []).push(q); };
    const M = new THREE.Matrix4(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    const add = (g, hex, m) => { const q = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex).convertSRGBToLinear(), A = q.attributes.position, B = q.attributes.normal; if (m) nm.getNormalMatrix(m); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); if (m) v.applyMatrix4(m); rest.p.push(v.x, v.y, v.z); v.fromBufferAttribute(B, i); if (m) v.applyMatrix3(nm).normalize(); rest.n.push(v.x, v.y, v.z); rest.c.push(c.r, c.g, c.b); } };
    const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => M.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)).clone();
    const ring = ([z, w, y0, y1]) => { const h = y1 - y0, H = [[0.84, 0], [0.96, 0.14], [1, 0.42], [0.985, 0.72], [0.93, 0.92], [0.8, 0.99], [0.4, 1.02], [0, 1.03]], R = H.map(([a, b]) => [a * w, y0 + b * h, z]); return R.concat(R.slice(0, -1).reverse().map((q) => [-q[0], q[1], q[2]])); };
    const B = K.body.map(ring); skin(B, () => true, pushP);
    [0, B.length - 1].forEach((k) => { const c = B[k], P = []; for (let j = 0; j + 1 < c.length; j++) P.push(...c[j], ...c[j + 1], 0, (c[0][1] + c[7][1]) / 2, c[0][2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); pushP(g); });
    const belt = (z) => { const L = K.body; for (let i = 0; i + 1 < L.length; i++) if (z <= L[i][0] && z >= L[i + 1][0]) { const t = (L[i][0] - z) / (L[i][0] - L[i + 1][0]); return L[i][3] + (L[i + 1][3] - L[i][3]) * t; } return L[0][3]; };
    const cab = K.cab.map(([z, wb, wt, y]) => { const b = belt(z) - 0.02, t = Math.max(y, b + 0.01), h = t - b, R = [[wb, b], [wb + (wt - wb) * 0.45, b + h * 0.5], [wt + 0.03, b + h * 0.88], [wt - 0.05, b + h * 0.975], [wt * 0.5, t], [0, t + 0.01]].map(([x, yy]) => [x, yy, z]); return R.concat(R.slice(0, -1).reverse().map((q) => [-q[0], q[1], q[2]])); });
    const kind = K.cab.map((q) => q[4]), side = (j) => j < 2 || j > 7;
    const glass = (k, j) => kind[k] === 'g' || (kind[k] === 'r' && side(j));
    skin(cab, (k, j) => !glass(k, j), pushP); skin(cab, glass, (g) => add(g, '#10161c'));
    // roda, spatbor, lampu, grill, plat, spion
    const W = K.wid / 2, cyl = new THREE.CylinderGeometry(1, 1, 1, 18).rotateZ(Math.PI / 2), box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 10, 8), F = K.len / 2, y0 = K.body[1][2], hy = K.body[2][3];
    K.wb.forEach((z) => [-1, 1].forEach((s) => {
      add(cyl, '#0b0c0e', at(s * (W - 0.12), K.wr + 0.03, z, 0, 0, 0, 0.27, K.wr + 0.06, K.wr + 0.06)); add(cyl, '#17181a', at(s * (W - 0.09), K.wr, z, 0, 0, 0, 0.22, K.wr, K.wr));
      add(cyl, '#a9adb2', at(s * (W - 0.085), K.wr, z, 0, 0, 0, 0.225, K.wr * 0.64, K.wr * 0.64)); for (let i = 0; i < 5; i++) { const a = i * 1.2566; add(box, '#2a2c30', at(s * (W + 0.026), K.wr + Math.cos(a) * K.wr * 0.36, z + Math.sin(a) * K.wr * 0.36, a, 0, 0, 0.01, K.wr * 0.3, K.wr * 0.16)); }
    }));
    [-1, 1].forEach((s) => {
      add(sph, '#e9eef2', at(s * W * 0.72, hy - 0.09, F - 0.13, 0, s * 0.5, 0, 0.21, 0.08, 0.12)); add(box, '#a81414', at(s * W * 0.83, K.body[K.body.length - 3][3] - 0.16, -F + 0.075, 0, s * -0.25, 0, 0.13, type === 'mpv' ? 0.34 : 0.22, 0.06));
      add(sph, '#15171a', at(s * (W + 0.07), belt(K.cab[1][0]) + 0.08, K.cab[1][0] - 0.05, 0, 0, 0, 0.1, 0.07, 0.05)); [0.45, -0.35].forEach((z) => add(box, '#1a1c1f', at(s * (W + 0.005), belt(0) - 0.12, z, 0, 0, 0, 0.012, 0.025, 0.15)));
      add(box, '#15171a', at(s * (W - 0.02), K.body[4][2] + 0.03, 0, 0, 0, 0, 0.05, 0.1, K.wb[0] - K.wb[1] - 0.75));
    });
    add(box, '#121417', at(0, (y0 + hy) / 2 - 0.06, F - 0.045, 0, 0, 0, W * 1.05, 0.13, 0.05)); add(box, '#121417', at(0, y0 + 0.09, F - 0.05, 0, 0, 0, W * 1.3, 0.09, 0.06)); add(box, '#c4c8cc', at(0, (y0 + hy) / 2 + 0.03, F - 0.02, 0, 0, 0, W * 0.95, 0.018, 0.03));
    [F + 0.005, -F - 0.005].forEach((z) => { add(box, '#e9e9e6', at(0, z > 0 ? y0 + 0.17 : y0 + 0.42, z, 0, 0, 0, 0.4, 0.13, 0.02)); add(box, '#26282b', at(0, z > 0 ? y0 + 0.18 : y0 + 0.43, z * 1.003, 0, 0, 0, 0.3, 0.05, 0.02)); });
    add(box, '#121417', at(0, y0 + 0.06, -F + 0.05, 0, 0, 0, W * 1.5, 0.12, 0.08));
    const pp = [], pn = []; paint.g.forEach((q) => { pp.push(...q.attributes.position.array); pn.push(...q.attributes.normal.array); });
    const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); a.setAttribute('normal', new THREE.Float32BufferAttribute(pn, 3));
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(rest.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(rest.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(rest.c, 3));
    a.userData.shared = b.userData.shared = true;
    return (this._cg[type] = [a, b]);
  },
  carMesh() {
    const r = Math.random(), type = r < 0.45 ? 'hatch' : r < 0.86 ? 'mpv' : 'angkot', K = this.CARS[type], G = this.carGeo(type);
    const hex = type === 'angkot' ? '#1d4f9e' : U.pick(['#101114', '#101114', '#e9eaea', '#e9eaea', '#a4a8ad', '#5c6066', '#7a1a1c', '#2b3a55', '#6b5d4c']);
    const mk = (k, o) => { if (!this._cm[k]) { this._cm[k] = World.quality === 'low' ? new THREE.MeshPhongMaterial({ side: THREE.DoubleSide, color: o.color || 0xffffff, vertexColors: !!o.vertexColors, specular: 0x555555, shininess: 60 }) : new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, envMap: World.envMap }, o)); this._cm[k].userData.shared = true; } return this._cm[k]; };
    const o = new THREE.Group(), sh = World.quality !== 'low';
    [new THREE.Mesh(G[0], mk(hex, { color: new THREE.Color(hex).convertSRGBToLinear(), roughness: 0.28, metalness: 0.2, envMapIntensity: 0.75 })), new THREE.Mesh(G[1], mk('rest', { vertexColors: true, roughness: 0.22, metalness: 0.1, envMapIntensity: 0.7 }))].forEach((m) => { m.castShadow = sh; o.add(m); });
    o.userData = { wr: K.wr, wheels: [], tailMat: { color: { setHex() {} } } };
    return { mesh: o, len: K.len, wid: K.wid };
  },

  // ------------------------------------------------------------------ tiang & kabel listrik di sepanjang jalan
  wires(W, scene, dark, shadows) {
    const P = W.D.pts, S = W.TILE, poles = [], cells = new Map();
    const ujung = []; // tiap titik kabel: tiang di kedua ujung & letaknya di antara keduanya (untuk roboh.js)
    const seg = (a, b, i, j, t0, t1) => { const k = Math.floor(a[0] / S) * 1000 + Math.floor(a[2] / S); let L = cells.get(k); if (!L) cells.set(k, (L = [])); L.push(...a, ...b); (L.i || (L.i = [])).push(i, j, i, j); (L.u || (L.u = [])).push(t0, t1); };
    W.D.roads.forEach((r) => {
      if (r.stub || r.rb || r.jbt || r.w < 6) return;
      for (const sd of r.bahu ? [1, -1] : [1]) { const ch = r.chain, run = []; let acc = 30; // jalan pertokoan: kabel di kedua sisi
      for (let k = 1; k < ch.length - 1; k++) {
        const a = P[ch[k - 1]], p = P[ch[k]], b = P[ch[k + 1]]; if (sd < 0 && !Nyata.TokoIT.kena(r, p[2])) { run.push(null); continue; } acc += Math.hypot(p[0] - a[0], p[2] - a[2]); if (acc < 36) continue;
        let tx = b[0] - a[0], tz = b[2] - a[2]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const o = sd * (r.w / 2 + (r.ijen ? 7.1 : 1.95) + (r.mrd ? Nyata.Merdeka.lebih(p[0], p[2]) : 0)), x = p[0] + tz * o, z = p[2] - tx * o; // sisi kiri arah data (= trotoar luar untuk jalan satu arah)
        if (Nyata.TokoIT.depan(x, z)) continue; // digeser: tidak menutupi muka toko
        if (Nyata.Dieng.cut(x, z) || W._otherRoad(x, z, r) || W._otherRoad(p[0] + tz * (o + 4 * sd), p[2] - tx * (o + 4 * sd), r)) { run.push(null); continue; }
        acc = 0; const q = { x, y: p[1], z, tx, tz, n: poles.length }; run.push(q); poles.push(q);
      }
      for (let i = 0; i + 1 < run.length; i++) {
        const a = run[i], b = run[i + 1]; if (!a || !b || Math.hypot(a.x - b.x, a.z - b.z) > 75) continue;
        [[8.7, -0.7, 0.5], [8.7, 0, 0.55], [8.7, 0.7, 0.5], [7.3, 0.1, 0.8], [7.0, 0.14, 1.0], [6.7, 0.1, 1.25], [6.45, 0.16, 0.95]].forEach(([h, off, sag]) => {
          let pr = null;
          for (let j = 0; j <= 6; j++) { const t = j / 6, c = [a.x + (b.x - a.x) * t + a.tz * off, a.y + (b.y - a.y) * t + h - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t - a.tx * off]; if (pr) seg(pr, c, a.n, b.n, (j - 1) / 6, t); pr = c; }
        });
      } }
    });
    poles.forEach((o) => { const b = W.batang(o.x, o.z, 0.17, 'tiang', 'listrik'); if (b) b.kabel = o.n; });
    W._kabel = { petak: [], f: new Float32Array(poles.length), y: poles.map((o) => o.y) };
    const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(0x15161a) });
    cells.forEach((L) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); W._kabel.petak.push({ g, ujung: Int32Array.from(L.i), u: Float32Array.from(L.u), y0: null }); W._addTile(new THREE.LineSegments(g, mat), { max: 260 }); });
    const pg = new THREE.CylinderGeometry(0.1, 0.17, 9.4, 8).translate(0, 4.3, 0), arm = new THREE.BoxGeometry(0.1, 0.12, 1.7).translate(0, 8.6, 0), box = new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8).rotateZ(Math.PI / 2).translate(0.25, 6.9, 0);
    const pos = [], nor = [], uv = [];
    [pg, arm, box].forEach((q) => { const n = q.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); uv.push(...n.attributes.uv.array); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    W._tiled(scene, g, new THREE.MeshStandardMaterial({ map: this.tex('plaster'), color: new THREE.Color(0x8b877e).convertSRGBToLinear().multiplyScalar(dark), roughness: 0.95 }), poles.length,
      (k, m) => { const o = poles[k]; q.setFromAxisAngle(Y, Math.atan2(o.tx, o.tz) + Math.PI / 2); m.compose(v.set(o.x, o.y, o.z), q, one); }, { cast: shadows, max: 300, roboh: 0.3 });
  },
};

/* ------------------------------------------------------------------
   KAWASAN CYBER MALL
   ------------------------------------------------------------------ */
Nyata.Cyber = {
  C: [-141.5, 2371], R: 21.2, F: 25.2, S: 23.0,
  // tepi mal sisi Jl. Langsep (bergelombang) lalu sisi selatan, barat, utara — titik dari OpenStreetMap
  EDGE: [[-123.8, 2383.9], [-126.6, 2386.4], [-125.6, 2390.6], [-128.2, 2393.6], [-128.6, 2397], [-129.6, 2400.6], [-130.6, 2404.6], [-131.1, 2410.2]],
  BACK: [[-181.8, 2399.2], [-178.9, 2380.4], [-174.5, 2373], [-173.8, 2361], [-169.6, 2346.3], [-149.4, 2348.1]],
  // dipanggil sebelum medan & tabrakan disiapkan
  prep(W) {
    const D = W.D, l = D.landmarks.find((q) => /Cyber/i.test(q.name)); if (!l) return;
    this.on = true; l.custom = 'cyber'; l.noBox = true;
    const T = D.terrain;
    for (let j = 0; j < T.nz; j++) for (let i = 0; i < T.nx; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step; if (x > -176 && x < -120 && z > 2338 && z < 2408) { const k = j * T.nx + i; T.h[k] = Math.min(T.h[k], z < 2350 ? 24.3 : x > -135 ? 23.6 : 24.6); } }
    // median Jl. Langsep: deretan pohon besar; tepi depan mal: pohon muda
    for (let z = 2340, k = 0; z < 2492; z += 7.5, k++) { const t = (z - 2330) / 160, x = -96.2 - t * 25.5; D.trees.push([x + Math.sin(k * 2.1) * 0.5, 22.35 - t * 2.4, z, 0, 1.0 + ((k * 7) % 5) * 0.13]); }
    for (let z = 2349, k = 0; z < 2379; z += 7, k++) D.trees.push([-113.4 - (z - 2349) * 0.15, 23.3, z, 0, 0.62 + (k % 3) * 0.09]);
  },
  clears: [{ x: -148, z: 2372, r: 33 }],
  // tepi trotoar barat Jl. Langsep pada z tertentu, digeser o meter ke arah mal
  line(o) { return [2344, 2351, 2358.5, 2366, 2373.5, 2379].map((z) => [-107.8 - (z - 2366) * 0.148 - 6.15 - o, z]); },
  arc(r, a0, a1, n) { const L = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; L.push([this.C[0] + Math.cos(a) * r, this.C[1] + Math.sin(a) * r]); } return L; },
  // dinding penghalang mobil
  boxes() {
    const B = [], add = (L, hd) => { for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); B.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hw: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, hd, c: Math.cos(t), s: Math.sin(t) }); } };
    add(this.arc(this.R, -112, 38, 14).concat(this.EDGE, this.BACK), 0.4); add(this.line(0.1), 0.25); add([[-117, 2341.5], [-146, 2341]], 0.25);
    return B;
  },
  // penampung segitiga per bahan; uv dalam meter
  G() {
    const M = {}, get = (m) => M[m] || (M[m] = { p: [], u: [] });
    const o = {
      M,
      quad(m, a, b, c, d, L, H, u0 = 0, v0 = 0) { const q = get(m); q.p.push(...a, ...b, ...c, ...a, ...c, ...d); q.u.push(u0, v0, u0 + L, v0, u0 + L, v0 + H, u0, v0, u0 + L, v0 + H, u0, v0 + H); },
      wall(m, L, y0, y1) { let u = 0; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]); o.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], w, y1 - y0, u, y0); u += w; } },
      // pita datar di antara dua garis (lantai balkon, tanah taman)
      strip(m, A, B, y, yb = y) { for (let i = 0; i + 1 < A.length; i++) { const q = get(m), a = [A[i][0], y, A[i][1]], b = [A[i + 1][0], y, A[i + 1][1]], c = [B[i + 1][0], yb, B[i + 1][1]], d = [B[i][0], yb, B[i][1]]; [a, b, c, a, c, d].forEach((v) => { q.p.push(...v); q.u.push(v[0], v[2]); }); } },
      cap(m, L, y) { const V = L.map((p) => new THREE.Vector2(p[0], p[1])), q = get(m); THREE.ShapeUtils.triangulateShape(V, []).forEach((f) => f.forEach((i) => { q.p.push(V[i].x, y, V[i].y); q.u.push(V[i].x, V[i].y); })); },
      box(m, x, y, z, w, h, d, r = 0) {
        const c = Math.cos(r), s = Math.sin(r), P = (i, j) => [x + i * w / 2 * c + j * d / 2 * s, z - i * w / 2 * s + j * d / 2 * c], L = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), P(-1, -1)];
        o.wall(m, L, y, y + h); o.strip(m, [L[0], L[1]], [L[3], L[2]], y + h); o.strip(m, [L[0], L[1]], [L[3], L[2]], y);
      },
      geo(m, g, x, y, z) { const n = g.index ? g.toNonIndexed() : g, q = get(m), A = n.attributes.position.array, T = n.attributes.uv.array; for (let i = 0; i < A.length; i += 3) q.p.push(A[i] + x, A[i + 1] + y, A[i + 2] + z); q.u.push(...T); },
    };
    return o;
  },
  // geser garis tegak lurus sebesar o (+ = ke luar mal untuk urutan searah EDGE)
  off(L, o) { return L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [p[0] + z / l * o, p[1] - x / l * o]; }); },
  smooth(L, n) { const c = new THREE.CatmullRomCurve3(L.map((p) => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); return c.getPoints(n).map((v) => [v.x, v.z]); },

  build(W, scene, dark, shadows, night) {
    if (this.on) W._kawasan('cyber', -190, -92, 2332, 2415, () => this._isi(W, scene, dark, shadows, night));
  },
  *_isi(W, scene, dark, shadows, night) {
    const N = Nyata, low = World.quality === 'low', lin = (h) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(dark), g = this.G(), F = this.F, S = this.S;
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, roughness: 0.85 }, o));
    const nm = (n, m, k) => (low ? {} : { normalMap: N.rep(n + '_n', m), normalScale: new THREE.Vector2(k, k) });
    const glassTex = (() => { // kaca jendela: kusen, tirai, bayangan ruangan
      const c = Tex.canvas(256, 256), q = c.getContext('2d'), R = U.rng(9); const gr = q.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8ea5b8'); gr.addColorStop(0.5, '#4f6b86'); gr.addColorStop(1, '#384f66'); q.fillStyle = gr; q.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) { q.fillStyle = `rgba(${R() < 0.5 ? '15,25,40' : '190,205,215'},${0.12 + R() * 0.2})`; q.fillRect(i * 64, 0, 64, 256); }
      q.fillStyle = '#c3ccd2'; for (let i = 0; i <= 4; i++) q.fillRect(i * 64 - 2, 0, 5, 256); q.fillRect(0, 0, 256, 4); q.fillRect(0, 168, 256, 4); return Tex.make(c, true);
    })(); glassTex.repeat.set(1 / 4.4, 1 / 2.6);
    const mats = {
      brick: std(Object.assign({ map: N.rep('brick', 1.7), color: lin(0xffd2c2) }, nm('brick', 1.7, 0.6))),
      white: std({ map: N.rep('plaster', 4), color: lin(0xf6f3ec).multiplyScalar(1.7) }), grey: std({ map: N.rep('plaster', 3), color: lin(0xa3a29d) }), blue: std({ map: N.rep('plaster', 3), color: lin(0xa3b0c0) }),
      dark: std({ color: lin(0x2a2c30) }), metal: std({ color: lin(0x70757a), roughness: 0.5 }),
      glass: std({ map: glassTex, color: lin(0xffffff), roughness: 0.12, metalness: 0.35, envMap: World.envMap, envMapIntensity: 1.0, emissive: new THREE.Color(0xffd89a), emissiveIntensity: night ? 0.22 : 0 }),
      stone: std(Object.assign({ map: N.rep('stone', 2.4), color: lin(0xe9e6df) }, nm('stone', 2.4, 1))),
      pave: std(Object.assign({ map: N.rep('paving', 2), color: lin(0xe8e2d8) }, nm('paving', 2, 0.6))), stair: std({ map: N.rep('brick', 1.4), color: lin(0xffc4b0) }),
      soil: std({ map: N.rep('soil', 2.6), color: lin(0xffffff), roughness: 1 }), roofg: std({ map: N.rep('asphalt', 3), color: lin(0xffffff) }),
      lamp: new THREE.MeshStandardMaterial({ color: lin(0xf8f8f4), roughness: 0.4, emissive: 0xfff2d6, emissiveIntensity: night ? 1.4 : 0.05 }),
    };
    yield;
    // ===== drum bundar (sudut simpang Dieng–Langsep), 4 lantai + mahkota bata bertulisan CYBER MALL
    const A0 = -112, A1 = 38, n = low ? 30 : 60, arc = (r) => this.arc(r, A0, A1, n), R = this.R;
    const lv = [[F + 0, 4.0], [F + 5.2, 3.0], [F + 9.4, 3.0]]; // [lantai, tinggi kaca]
    lv.forEach(([y, h], i) => {
      const r = R - 1.6; g.wall('glass', arc(r), y, y + h + 0.2);
      const o = R + 0.15 + (i === 0 ? 0.5 : 0); // pita: putih – bata – putih, dengan lantai balkon
      g.strip('grey', arc(r), arc(o), y + h); g.wall('white', arc(o), y + h, y + h + 0.42); g.wall('brick', arc(o + 0.05), y + h + 0.42, y + h + 1.0); g.wall('white', arc(o), y + h + 1.0, y + h + 1.2); g.strip('grey', arc(r), arc(o), y + h + 1.2);
      if (i) for (let y2 = 0.35; y2 < 1; y2 += 0.3) g.wall('metal', arc(o - 0.1), y + y2, y + y2 + 0.05); // pagar balkon
    });
    for (let a = A0 + 6; a < A1; a += 10.5) { const [x, z] = this.arc(R - 0.55, a, a, 1)[0], t = -a * Math.PI / 180; g.box(a % 21 < 10 ? 'blue' : 'white', x, F - 1.4, z, 0.75, 14.9, 0.75, t); }
    const top = F + 13.6; g.strip('dark', arc(R - 1.6), arc(R + 1.7), top); g.wall('dark', arc(R - 0.4), top - 0.5, top + 0.5); g.wall('white', arc(R + 1.7), top, top + 0.35); g.wall('brick', arc(R + 1.75), top + 0.35, top + 3.6); g.wall('white', arc(R + 1.8), top + 3.6, top + 3.85);
    g.strip('grey', arc(R + 1.8), arc(R + 1.4), top + 3.85); g.wall('grey', arc(R + 1.4), top + 3, top + 3.85);
    g.cap('roofg', arc(R + 1.4).concat([[-152, 2384]]), top + 3.0); g.wall('grey', this.arc(13, A0, A1, 24), top + 3, top + 4.3); g.cap('roofg', this.arc(13, A0, A1, 24), top + 4.3);
    g.cap('grey', arc(R + 0.1).concat([[-152, 2384]]), F + 0.03); g.wall('stone', arc(R + 0.1), F - 2.6, F + 0.03);
    yield;
    { // huruf
      const c = Tex.canvas(1024, 128), q = c.getContext('2d'); q.font = '900 112px "Arial Black", Arial'; q.textAlign = 'center'; q.textBaseline = 'middle';
      q.fillStyle = 'rgba(40,16,12,0.75)'; q.fillText('CYBER MALL', 517, 75, 1000); q.fillStyle = '#f4f3ee'; q.fillText('CYBER MALL', 512, 69, 1000);
      const t = Tex.make(c); t.anisotropy = 4; const L = this.arc(R + 1.9, -38 - 24, -38 + 24, 24), P = [], T = [];
      for (let i = 0; i < 24; i++) { const a = L[i], b = L[i + 1], u0 = i / 24, u1 = (i + 1) / 24, y0 = top + 0.75, y1 = top + 3.2; P.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y0, a[1], b[0], y1, b[1], a[0], y1, a[1]); T.push(1 - u0, 0, 1 - u1, 0, 1 - u1, 1, 1 - u0, 0, 1 - u1, 1, 1 - u0, 1); }
      mats.sign = std({ map: t, transparent: false, alphaTest: 0.4, color: lin(0xffffff), emissive: 0xffffff, emissiveMap: t, emissiveIntensity: night ? 1.1 : 0.05 }); g.M.sign = { p: P, u: T };
    }
    yield;
    // ===== sayap Jl. Langsep: dinding bergelombang, pita kaca biru, putih, cokelat bata
    const E = this.smooth(this.EDGE, low ? 40 : 80), seg = (a, b) => E.slice(Math.floor(a * (E.length - 1)), Math.floor(b * (E.length - 1)) + 1);
    const parts = [[0, 0.16, 'brick'], [0.16, 0.34, 'glassT'], [0.34, 0.52, 'white'], [0.52, 1, 'glass']];
    g.wall('glass', this.off(E, -0.5), S, S + 3.7); g.strip('grey', this.off(E, -0.6), this.off(E, 0.9), S + 3.6);
    for (let i = 0; i < 3; i++) {
      const y = S + 3.8 + i * 3.75;
      parts.forEach(([a, b, m]) => { const L = seg(a, b); if (m === 'white') { g.wall('white', L, y, y + 3.75); return; } if (m === 'glassT') { g.wall('glass', this.off(L, -0.25), y, y + 3.75); return; } if (m === 'brick') { g.wall('brick', L, y, y + 3.75); return; } g.wall('glass', this.off(L, -0.3), y + 1.0, y + 3.2); g.wall('white', L, y, y + 1.0); g.wall('white', L, y + 3.2, y + 3.75); g.strip('white', this.off(L, -0.3), L, y + 1.0); g.strip('dark', this.off(L, -0.3), L, y + 3.2); });
      [[0.34, 1]].forEach(([a, b]) => { const L = seg(a, b); g.wall('brick', this.off(L, 0.28), y - 0.25, y + 0.42); g.strip('white', L, this.off(L, 0.28), y + 0.42); g.strip('dark', L, this.off(L, 0.28), y - 0.25); });
    }
    const pt = S + 15.05; g.strip('dark', this.off(E, -0.5), this.off(E, 1.0), pt); g.wall('white', this.off(E, 1.0), pt, pt + 0.4); g.wall('brick', this.off(E, 1.05), pt + 0.4, pt + 3.0); g.wall('white', this.off(E, 1.08), pt + 3.0, pt + 3.2);
    // sisi selatan, barat, utara: plester putih dengan pita bata & jendela pita
    const bk = [this.EDGE[7]].concat(this.BACK); g.wall('white', bk, S - 1, pt + 3.0);
    for (let i = 0; i < 4; i++) { const y = S + 3.6 + i * 3.75; g.wall('brick', this.off(bk, 0.12), y, y + 0.6); if (i < 3) g.wall('glass', this.off(bk, 0.06), y + 1.5, y + 2.9); }
    g.cap('roofg', E.concat(this.BACK, [[-150, 2372]]), pt + 2.4);
    [[-160, 2360, 5, 2.2, 3], [-152, 2392, 7, 3.6, 5], [-166, 2385, 3, 1.6, 3], [-161, 2390, 3, 1.6, 3], [-140, 2399, 3, 1.5, 2]].forEach(([x, z, w, h, d]) => g.box('grey', x, pt + 2.4, z, w, h, d, 0.17));
    for (let k = 0; k < 3; k++) g.box('metal', -152 + k, pt + 5, 2392, 0.09, 9 - k * 2, 0.09); // antena
    // toko di lantai dasar sisi Langsep
    const shop = (a, b, bg, fg, txt) => { const L = this.off(seg(a, b), 0.95), c = Tex.canvas(512, 64), q = c.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, 512, 64); q.fillStyle = fg; q.font = 'bold 42px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 256, 34, 480); const t = Tex.make(c), key = 'sg' + a, P = [], T = []; let len = 0; const cu = [0]; for (let i = 1; i < L.length; i++) cu.push(len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); for (let i = 0; i + 1 < L.length; i++) { const p = L[i], r = L[i + 1], u0 = 1 - cu[i] / len, u1 = 1 - cu[i + 1] / len, y0 = S + 2.8, y1 = S + 3.75; P.push(p[0], y0, p[1], r[0], y0, r[1], r[0], y1, r[1], p[0], y0, p[1], r[0], y1, r[1], p[0], y1, p[1]); T.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1); } mats[key] = std({ map: t, color: lin(0xffffff), roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: night ? 0.7 : 0 }); g.M[key] = { p: P, u: T }; };
    shop(0.18, 0.54, '#1f63b5', '#ffffff', 'SERVIS LAPTOP & PC'); shop(0.56, 0.96, '#7bb93a', '#1c3a10', 'BAKSO & MIE AYAM');
    [0.02, 0.17, 0.35, 0.55, 0.75, 0.97].forEach((t) => { const p = this.off(E, -0.35)[Math.floor(t * (E.length - 1))]; g.box('white', p[0], S - 1, p[1], 0.5, 4.8, 0.5); });

    yield;
    // ===== teras batu bertingkat + tanaman pagar di sepanjang trotoar
    const L0 = this.line(0.1), L1 = this.line(1.7), L2 = this.line(3.3), gy = 23.1;
    g.wall('stone', L0, gy - 2, gy + 1.05); g.strip('grey', L0, this.line(0.4), gy + 1.05); g.strip('soil', this.line(0.4), L1, gy + 0.95); g.wall('stone', L1, gy + 0.8, F); g.strip('grey', L1, this.line(2.0), F); g.strip('soil', this.line(2.0), L2, F - 0.08);
    const nE = L2[0], sE = L2[L2.length - 1];
    g.cap('pave', L2.concat([[-121.5, 2385], [-150, 2385], [-172, 2345], [-146, 2341], nE]).filter((p, i, a) => !i || p !== a[0]), F - 0.05);
    g.wall('stone', [[-114.2, 2341.5], [-146, 2341]], 22, F); g.strip('soil', [[-114.2, 2341.5], [-146, 2341]], [[-114.8, 2343.4], [-146, 2343]], F + 0.02); g.wall('stone', [L0[0], [-114.2, 2341.5]], 22, F); g.strip('soil', [L0[0], [-114.2, 2341.5]], [nE, [-117, 2343.4]], F);
    g.wall('stone', [L0[5], sE], 22, F);
    // tangga bata merah dengan pipi putih
    yield;
    { const x0 = L0[5][0] + 0.1, z = 2382.2; for (let i = 0; i < 12; i++) g.box('stair', x0 - 0.2 - i * 0.42, gy - 0.6 + i * 0.175, z, 0.46, 0.75, 4.6); g.box('white', x0 - 2.6, gy - 0.5, 2379.7, 5.6, 2.2, 0.28); g.box('white', x0 - 2.6, gy - 0.5, 2384.7, 5.6, 2.2, 0.28); }
    // lampu taman bulat
    L2.concat([[-122, 2343.6], [-131, 2343.4], [-140, 2343.2]]).forEach(([x, z]) => { g.geo('dark', new THREE.CylinderGeometry(0.05, 0.07, 2.3, 6), x, F + 1.15, z); g.geo('lamp', new THREE.SphereGeometry(0.24, 10, 8), x, F + 2.45, z); });

    yield;
    // ===== taman sudut: papan reklame, tiang bergerombol dengan gulungan kabel, rambu, lampu lalu lintas
    const cx = -112.2, cz = 2338.6;
    [[0, 0, 10.5], [0.7, 0.5, 9.6], [1.3, -0.3, 10], [-0.6, 0.7, 9], [0.4, -0.8, 8.6]].forEach(([dx, dz, h], i) => { W.batang(cx + dx, cz + dz, 0.14, 'tiang'); g.geo(i % 2 ? 'grey' : 'dark', new THREE.CylinderGeometry(0.09, 0.14, h, 7), cx + dx, 22.6 + h / 2, cz + dz); });
    for (let i = 0; i < 6; i++) g.geo('dark', new THREE.TorusGeometry(0.42, 0.07, 5, 14).rotateY(0.6 + i * 0.7), cx + (i % 3) * 0.6, 28.2 + (i * 0.63) % 2.6, cz + (i % 2) * 0.5 - 0.2);
    yield;
    { const bx = -121, bz = 2337.4, c = Tex.canvas(1024, 512), q = c.getContext('2d'), gr = q.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, '#0e3f7e'); gr.addColorStop(1, '#2f86c9'); q.fillStyle = gr; q.fillRect(0, 0, 1024, 512); q.fillStyle = 'rgba(255,255,255,0.12)'; q.beginPath(); q.moveTo(0, 512); q.lineTo(420, 0); q.lineTo(620, 0); q.lineTo(200, 512); q.fill(); q.fillStyle = '#fff'; q.font = '900 120px "Arial Black", Arial'; q.textAlign = 'center'; q.fillText('NEON RUSH', 512, 230, 960); q.font = 'bold 60px Arial'; q.fillText('Balapan Kota Malang', 512, 330); q.fillStyle = '#ffd84a'; q.font = 'bold 44px Arial'; q.fillText('Amajing Labs', 512, 430);
      const t = Tex.make(c); t.anisotropy = 4; mats.ad = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, color: lin(0xe8e8e8), emissive: 0xffffff, emissiveMap: t, emissiveIntensity: night ? 0.8 : 0 });
      const b = new THREE.BoxGeometry(9.5, 4.75, 0.12).rotateY(0.72); g.geo('ad', b, bx, 33.4, bz); g.box('dark', bx - 0.15, 30.9, bz - 0.15, 9.8, 5.0, 0.2, 0.72); [-3, 3].forEach((d) => g.geo('metal', new THREE.CylinderGeometry(0.22, 0.25, 9, 8), bx + Math.cos(0.72) * d - 0.3, 26.4, bz - Math.sin(0.72) * d - 0.3)); }
    yield;
    { const x = -110.6, z = 2341.2; W.batang(x, z, 0.09, 'tiang'); g.geo('metal', new THREE.CylinderGeometry(0.07, 0.09, 4.6, 8), x, 25.2, z); g.box('dark', x + 0.05, 26.3, z, 0.34, 1.1, 0.3, 0.2); ['#e0261c', '#4a3a10', '#143a1c'].forEach((h, i) => { mats['tl' + i] = new THREE.MeshBasicMaterial({ color: new THREE.Color(h).convertSRGBToLinear() }); g.geo('tl' + i, new THREE.SphereGeometry(0.11, 8, 6), x + 0.02, 27.2 - i * 0.33, z + 0.17); }); mats.zebra = std({ color: lin(0x1c5fb8), roughness: 0.5 }); g.geo('zebra', new THREE.BoxGeometry(0.6, 0.6, 0.04), x - 1.1, 25, z + 0.1); g.box('metal', x - 1.1, 22.7, z, 0.06, 2.6, 0.06); }

    yield;
    // ---- jadikan mesh & daftarkan ke pemuat bertahap
    N.milik(mats);
    for (const k of Object.keys(g.M)) { yield;
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.M[k].p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(g.M[k].u, 2)); q.computeVertexNormals();
      const m = new THREE.Mesh(q, mats[k]); m.castShadow = shadows; m.receiveShadow = shadows; W._addTile(m, { cast: shadows });
    }
    yield;
    // ===== tanaman pagar & perdu: gugus daun yang sama dengan pohon
    const bush = [], R2 = U.rng(4), row = (L, y, h, step, w) => { for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < l; d += step) { const t = d / l; bush.push([a[0] + (b[0] - a[0]) * t + (R2() - 0.5) * w, y, a[1] + (b[1] - a[1]) * t + (R2() - 0.5) * w, h * (0.8 + R2() * 0.45)]); } } };
    row(this.line(1.05), gy + 0.9, 0.85, 0.75, 0.25); row(this.line(2.6), F - 0.1, 1.05, 0.85, 0.4); row([[-114.6, 2342.4], [-146, 2342]], F, 0.95, 0.85, 0.4);
    row([[-109.6, 2342.6], [-111.6, 2336.6], [-127, 2335]], 23.0, 0.8, 0.8, 0.5); row([[-114, 2338.6], [-126, 2337.8]], 23.4, 1.2, 1.0, 0.6);
    const bg = this.bushGeo(low ? 7 : 12), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), mt = N.leafMat(dark);
    W._tiled(scene, bg, mt, bush.length, (k, m, c) => { const b = bush[k]; q.setFromAxisAngle(Y, k * 1.9); m.compose(v.set(b[0], b[1], b[2]), q, s.set(b[3], b[3], b[3])); const h = R2(); c.setRGB(0.85 + h * 0.5, 0.95 + h * 0.35, 0.7 + h * 0.1); }, { color: true, cast: shadows, depth: mt.userData.depth, max: 220 });
  },
  bushGeo(n) {
    const R = U.rng(8), P = [], N = [], T = [], C = [], uv = [[0.004, 0.01], [0.496, 0.01], [0.496, 0.99], [0.004, 0.99]];
    for (let k = 0; k < n; k++) {
      const a = R() * 6.28, r = R() * 0.35, o = [Math.cos(a) * r, 0.3 + R() * 0.45, Math.sin(a) * r], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28)), X = new THREE.Vector3(0.55, 0, 0).applyQuaternion(q), Y = new THREE.Vector3(0, 0.55, 0).applyQuaternion(q);
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [o[0] + X.x * i + Y.x * j, Math.max(0, o[1] + X.y * i + Y.y * j), o[2] + X.z * i + Y.z * j]);
      [0, 1, 2, 0, 2, 3].forEach((i) => { const v = new THREE.Vector3(c[i][0], c[i][1] + 0.25, c[i][2]).normalize(), s = 0.5 + c[i][1] * 0.6; P.push(...c[i]); N.push(v.x, v.y, v.z); T.push(...uv[i]); C.push(s, s, s); });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
  },
};
