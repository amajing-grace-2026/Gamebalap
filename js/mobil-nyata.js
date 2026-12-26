/* =========================================================================
   MOBIL NYATA — bodi mobil yang dibangun dari panel melengkung (bukan kotak):
   rongga roda sungguhan, kaca + pilar + atap terpisah, interior, lampu, grill,
   celah pintu & kap, spion, velg palang lima. Bentuk memakai `shape` di data.js
   yang sama, jadi semua mobil, cat, velg, kit, spoiler, vinyl & livery tetap jalan.
   Dipasang di atas CarFactory (car.js). Van & bus (kelas T) tetap memakai bentuk lama.
   ========================================================================= */
const MobilNyata = {
  cache: {},
  // ciri khas tiap mobil. lampu/grill = segi empat [x (0 tengah..1 tepi), y (0 bawah..1 kap)] : dalam-bawah, luar-bawah, luar-atas, dalam-atas
  GAYA: {
    _: { lampu: [[0.52, 0.70], [0.95, 0.74], [0.95, 0.90], [0.50, 0.84]], drl: 'bawah', grill: [[0.42, 0.44], [0.50, 0.70]], buka: [[0.60, 0.08], [0.66, 0.30]], ekor: 'bar', pintu: 1, bow: 0.17 },
    semut: { lampu: [[0.58, 0.62], [0.95, 0.66], [0.95, 0.92], [0.64, 0.90]], drl: 'keliling', grill: [[0.44, 0.40], [0.48, 0.54]], buka: [[0.50, 0.10], [0.56, 0.30]], ekor: 'tegak', pintu: 2 },
    lawas: { lampu: [[0.56, 0.60], [0.94, 0.60], [0.94, 0.86], [0.56, 0.86]], drl: 'ganda', grill: [[0.54, 0.60], [0.54, 0.86]], buka: [[0.60, 0.10], [0.62, 0.26]], ekor: 'lebar', pintu: 2, krom: 1 },
    kubus: { lampu: [[0.60, 0.58], [0.94, 0.58], [0.94, 0.86], [0.60, 0.86]], drl: 'atas', grill: [[0.54, 0.64], [0.54, 0.80]], buka: [[0.60, 0.12], [0.62, 0.34]], ekor: 'tegak', pintu: 2 },
    griya: { lampu: [[0.52, 0.66], [0.95, 0.72], [0.95, 0.92], [0.50, 0.86]], drl: 'atas', grill: [[0.44, 0.46], [0.46, 0.84]], buka: [[0.60, 0.10], [0.66, 0.34]], ekor: 'tegak', pintu: 2, krom: 1 },
    rimba: { lampu: [[0.60, 0.60], [0.93, 0.60], [0.93, 0.88], [0.60, 0.88]], drl: 'ganda', grill: [[0.56, 0.56], [0.56, 0.88]], buka: [[0.64, 0.10], [0.70, 0.40]], ekor: 'tegak', pintu: 2 },
    klasik: { lampu: [[0.60, 0.62], [0.92, 0.62], [0.92, 0.88], [0.60, 0.88]], drl: 'ganda', grill: [[0.50, 0.50], [0.52, 0.72]], buka: [[0.56, 0.10], [0.60, 0.26]], ekor: 'bulat', pintu: 1, krom: 1 },
    pixel: { lampu: [[0.56, 0.66], [0.95, 0.70], [0.95, 0.92], [0.60, 0.90]], drl: 'keliling', grill: [[0.50, 0.60], [0.54, 0.72]], buka: [[0.55, 0.12], [0.62, 0.40]], ekor: 'tegak', pintu: 2 },
    vespera: { lampu: [[0.54, 0.72], [0.95, 0.78], [0.95, 0.90], [0.50, 0.82]], drl: 'bawah', grill: [[0.34, 0.40], [0.44, 0.66]], buka: [[0.62, 0.08], [0.68, 0.28]], ekor: 'bulat', pintu: 1 },
    rondo: { lampu: [[0.50, 0.68], [0.95, 0.72], [0.95, 0.90], [0.46, 0.86]], drl: 'atas', grill: [[0.36, 0.42], [0.42, 0.86]], buka: [[0.60, 0.08], [0.64, 0.28]], ekor: 'lebar', pintu: 2, krom: 1 },
    kitsune: { lampu: [[0.46, 0.74], [0.95, 0.80], [0.95, 0.90], [0.50, 0.86]], drl: 'bawah', grill: [[0.40, 0.14], [0.52, 0.58]], buka: null, ekor: 'bar', pintu: 1 },
    bravado: { lampu: [[0.58, 0.64], [0.93, 0.64], [0.93, 0.88], [0.58, 0.88]], drl: 'ganda', grill: [[0.56, 0.62], [0.56, 0.90]], buka: [[0.60, 0.10], [0.66, 0.36]], ekor: 'tiga', pintu: 1, scoop: 1 },
    hayate: { lampu: [[0.50, 0.72], [0.95, 0.80], [0.95, 0.92], [0.56, 0.88]], drl: 'bawah', grill: [[0.44, 0.10], [0.50, 0.46]], buka: null, ekor: 'bulat', pintu: 1 },
    orion: { lampu: [[0.50, 0.68], [0.95, 0.74], [0.95, 0.90], [0.48, 0.84]], drl: 'keliling', grill: [[0.44, 0.12], [0.48, 0.66]], buka: null, ekor: 'lebar', pintu: 2, scoop: 1 },
    spectre: { lampu: [[0.52, 0.66], [0.95, 0.80], [0.95, 0.94], [0.62, 0.84]], drl: 'bawah', grill: [[0.86, 0.10], [0.88, 0.36]], belah: 1, ekor: 'bar', pintu: 1, tengah: 1 },
    nebula: { lampu: [[0.50, 0.74], [0.95, 0.86], [0.95, 0.94], [0.56, 0.84]], drl: 'bawah', grill: [[0.88, 0.08], [0.80, 0.34]], belah: 1, ekor: 'garis', pintu: 1, tengah: 1 },
    jade: { lampu: [[0.56, 0.62], [0.94, 0.68], [0.94, 0.80], [0.62, 0.76]], drl: 'bawah', grill: [[0.92, 0.04], [0.92, 0.44]], belah: 2, ekor: 'garis', pintu: 1, tengah: 1, bow: 0.3 },
  },
  gaya(id) { return Object.assign({}, this.GAYA._, this.GAYA[id] || {}); },

  // ------------------------------------------------------------------ permukaan bodi
  // semua fungsi permukaan memakai "zz" = posisi memanjang sebelum ujung mobil dibulatkan
  dim(sh, kit) {
    const D = this._d || (this._d = {}), key = [sh.len, sh.wid, sh.hgt, sh.wr, sh.cabLen, sh.cabOff, sh.nose, kit === 2 ? 2 : 0].join();
    if (D[key]) return D[key];
    const L = sh.len, W = sh.wid * (kit === 2 ? 1.04 : 1), c = sh.clear, R = sh.wr, Ra = R * 1.11, nz = L / 2, tz = -L / 2, wb = L * 0.31, C = U.clamp;
    const belt = Math.max(c + sh.hgt + 0.05, R + Ra + 0.075), H = sh.cabH * 0.95;
    const zf = sh.cabOff + sh.cabLen / 2, zr = sh.cabOff - sh.cabLen / 2;
    const drop = 0.12 + 0.11 * C((sh.nose - 0.9) / 0.8, 0, 1), za = wb + Ra + 0.015, zb = -wb - Ra - 0.015, bf = 0.27, br = 0.17, flare = kit === 2 ? 0.055 : 0.022;
    const d = { L, W, c, R, Ra, nz, tz, wb, belt, H, zf, zr, za, zb, sh };
    d.deck = (z) => {
      let y = belt - 0.012 * z / nz;
      if (z > zf) y -= drop * Math.pow((z - zf) / (nz - zf), 2);
      if (z < zr) { const t = (zr - z) / (zr - tz); y += 0.022 * t * t - 0.03 * Math.pow(C((t - 0.9) / 0.1, 0, 1), 2); }
      [wb, -wb].forEach((w) => { y += 0.016 * Math.exp(-Math.pow((z - w) / 0.42, 2)); });
      return y;
    };
    d.half = (z) => { const t = Math.abs(z) / nz; return W / 2 * (z > 0 ? 1 - 0.1 * Math.pow(t, 3) : 1 - 0.065 * Math.pow(t, 3)); };
    d.x = (z, y) => { // sisi bodi
      const yb = d.deck(z), v = C((y - c) / (yb - c), 0, 1.02);
      const w = Math.min(...[wb, -wb].map((q) => Math.abs(z - q))) / (Ra * 1.25), near = Math.exp(-w * w * w * w);
      let f = 1;
      if (v < 0.3) f -= 0.055 * Math.pow((0.3 - v) / 0.3, 2);
      if (v > 0.6) f -= 0.07 * Math.pow((v - 0.6) / 0.4, 1.6);
      f -= 0.02 * Math.exp(-Math.pow((v - 0.4) / 0.14, 2)) * (1 - near) - 0.008 * Math.max(0, 1 - Math.abs(v - 0.63) / 0.05);
      const s = C((y - (yb - 0.055)) / 0.055, 0, 1);
      return d.half(z) * f - 0.045 * s * s - 0.012 + flare * near * (0.35 + 0.65 * Math.sin(Math.PI * C(v, 0, 1)));
    };
    d.xs = (z) => d.x(z, d.deck(z));
    d.fz = (y) => { const a = (y - c) / (d.deck(nz) - c); return nz - 0.11 * Math.pow(C((a - 0.5) / 0.5, 0, 1.3), 2) - 0.07 * Math.pow(C((0.28 - a) / 0.28, 0, 1), 1.5); };
    d.rz = (y) => { const a = (y - c) / (d.deck(tz) - c); return tz + 0.1 * Math.pow(C((0.62 - a) / 0.62, 0, 1), 1.6) + 0.02 * C((a - 0.7) / 0.3, 0, 1); };
    // zz → z sesungguhnya (ujung dibulatkan, fx = 0 tengah .. 1 tepi)
    d.map = (zz, y, fx) => {
      const p = Math.pow(Math.abs(fx), 2.5);
      if (zz > za) return za + (d.fz(y) - bf * p - za) * (zz - za) / (nz - za);
      if (zz < zb) return zb + (d.rz(y) + br * p - zb) * (zz - zb) / (tz - zb);
      return zz;
    };
    d.side = (z, y, off = 0) => [d.x(z, y) + off, y, d.map(z, y, 1)];
    d.crown = (z) => (z > zf ? 0.045 : 0.03);
    d.top = (fx, z, off = 0) => { const xs = d.xs(z), y0 = d.deck(z), y = y0 + d.crown(z) * (1 - fx * fx); return [fx * xs, y + off, d.map(z, y0, fx)]; };
    d.front = (fx, a, off = 0) => { const yt = d.deck(nz) + d.crown(nz) * (1 - fx * fx), y = c + (yt - c) * a; return [fx * d.x(nz, Math.min(y, d.deck(nz))), y, d.map(nz, y, fx) + off]; };
    d.rear = (fx, a, off = 0) => { const yt = d.deck(tz) + d.crown(tz) * (1 - fx * fx), y = c + (yt - c) * a; return [fx * d.x(tz, Math.min(y, d.deck(tz))), y, d.map(tz, y, fx) - off]; };
    return (D[key] = d);
  },
  low(d, z) { const q = Math.min(Math.abs(z - d.wb), Math.abs(z + d.wb)); return q < d.Ra ? Math.max(d.c, d.R + Math.sqrt(Math.max(0, d.Ra * d.Ra - q * q))) : d.c; },

  // ------------------------------------------------------------------ alat bantu mesh
  mesh() {
    const T = {}, put = (m, a, b, c, o) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nx * nx + ny * ny + nz * nz < 1e-14) return;
      const P = T[m] || (T[m] = []);
      if (nx * o[0] + ny * o[1] + nz * o[2] >= 0) P.push(...a, ...b, ...c); else P.push(...a, ...c, ...b);
    };
    const quad = (m, a, b, c, e, o) => { put(m, a, b, c, o); put(m, a, c, e, o); };
    // kisi titik g[i][j]; mat = nama bahan atau fungsi(i,j) (null = lubang); o = arah luar
    const grid = (mat, g, o) => { for (let i = 0; i + 1 < g.length; i++) for (let j = 0; j + 1 < g[i].length; j++) { const m = typeof mat === 'function' ? mat(i, j) : mat; if (m) quad(m, g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1], typeof o === 'function' ? o(g[i][j]) : o); } };
    // tempelan segi empat di permukaan fn(u,v)
    const patch = (mat, fn, q, nu, nv, o) => { const g = []; for (let i = 0; i <= nu; i++) { const r = []; for (let j = 0; j <= nv; j++) { const s = i / nu, t = j / nv, f = (k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t; r.push(fn(f(0), f(1))); } g.push(r); } grid(mat, g, o); };
    // garis tipis di permukaan fn(u,v) melalui titik-titik [u,v]; w = [lebar u, lebar v]
    const line = (mat, fn, P, w, o, n = 6) => { const Q = []; for (let i = 0; i + 1 < P.length; i++) for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; Q.push([P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]); } grid(mat, Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], du = (b[0] - a[0]) / w[0], dv = (b[1] - a[1]) / w[1], l = Math.hypot(du, dv) || 1; return [fn(p[0] - dv / l * w[0] / 2, p[1] + du / l * w[1] / 2), fn(p[0] + dv / l * w[0] / 2, p[1] - du / l * w[1] / 2)]; }), o); };
    // geometri three.js biasa
    const geo = (mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
      const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, v = new THREE.Vector3(), P = T[mat] || (T[mat] = []);
      const A = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); A.push(v.x, v.y, v.z); }
      if (sx * sy * sz < 0) for (let i = 0; i < A.length; i += 9) for (let k = 0; k < 3; k++) { const t = A[i + 3 + k]; A[i + 3 + k] = A[i + 6 + k]; A[i + 6 + k] = t; }
      A.forEach((q) => P.push(q));
    };
    const box = (mat, x, y, z, w, h, l, rx, ry, rz) => geo(mat, new THREE.BoxGeometry(w, h, l), x, y, z, rx, ry, rz);
    return { T, quad, grid, patch, line, geo, box };
  },
  // normal halus dengan lipatan tajam di atas ±40°
  smooth(P, cos = 0.76) {
    const n = P.length / 9, F = new Float32Array(n * 3), M = new Map(), N = new Float32Array(P.length), K = new Array(n * 3);
    for (let i = 0; i < n; i++) {
      const q = i * 9, ux = P[q + 3] - P[q], uy = P[q + 4] - P[q + 1], uz = P[q + 5] - P[q + 2], vx = P[q + 6] - P[q], vy = P[q + 7] - P[q + 1], vz = P[q + 8] - P[q + 2];
      F[i * 3] = uy * vz - uz * vy; F[i * 3 + 1] = uz * vx - ux * vz; F[i * 3 + 2] = ux * vy - uy * vx;
      for (let k = 0; k < 3; k++) { const s = Math.round(P[q + k * 3] * 4e3) + ',' + Math.round(P[q + k * 3 + 1] * 4e3) + ',' + Math.round(P[q + k * 3 + 2] * 4e3); K[i * 3 + k] = s; const a = M.get(s); if (a) a.push(i); else M.set(s, [i]); }
    }
    for (let i = 0; i < n; i++) {
      const fx = F[i * 3], fy = F[i * 3 + 1], fz = F[i * 3 + 2], fl = Math.hypot(fx, fy, fz) || 1;
      for (let k = 0; k < 3; k++) {
        let x = 0, y = 0, z = 0;
        M.get(K[i * 3 + k]).forEach((j) => { const a = F[j * 3], b = F[j * 3 + 1], c = F[j * 3 + 2], l = Math.hypot(a, b, c) || 1; if ((a * fx + b * fy + c * fz) / (l * fl) > cos) { x += a; y += b; z += c; } });
        const l = Math.hypot(x, y, z) || 1, o = i * 9 + k * 3; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.computeBoundingSphere(); g.userData.shared = true;
    return g;
  },

  // ------------------------------------------------------------------ geometri satu mobil (di-cache)
  bodyGeo(car, st, lite) {
    const key = [car.id, st.kit, st.spoiler, lite ? 1 : 0].join('|');
    if (this.cache[key]) return this.cache[key];
    const sh = car.shape, d = this.dim(sh, st.kit), S = this.gaya(car.id), jade = car.special === 'jade', B = this.mesh(), { c, R, Ra, nz, tz, wb, belt, H, zf } = d, C = U.clamp;
    const zr = jade ? tz + 0.36 : d.zr, ws = sh.ws, rs = jade ? 1.3 : Math.max(0.3, sh.rs);
    // ---- sisi
    const F = lite ? [0, 0.1, 0.35, 0.62, 0.86, 1] : [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.58, 0.63, 0.68, 0.78, 0.87, 0.93, 0.965, 1];
    const Z = [], n = lite ? 12 : 34, na = lite ? 6 : 16;
    for (let i = 0; i <= n; i++) { const z = tz + (nz - tz) * i / n; if (![wb, -wb].some((w) => Math.abs(z - w) < Ra + 0.02)) Z.push(z); }
    [wb, -wb].forEach((w) => { for (let i = 0; i <= na; i++) Z.push(w + Ra * 0.9999 * Math.cos(Math.PI * i / na)); Z.push(w - Ra * 1.0002, w + Ra * 1.0002); });
    Z.sort((a, b) => a - b);
    const edge = (z, f) => { const yb = d.deck(z), y = c + f * (yb - c); return Math.max(y, Math.min(this.low(d, z), yb - 0.012)); };
    [-1, 1].forEach((sd) => {
      const P = (z, y, o) => { const p = d.side(z, y, o); p[0] *= sd; return p; };
      B.grid((i, j) => (F[j + 1] <= 0.101 && Math.abs(Z[i]) < wb ? 'dark' : 'paint'), Z.map((z) => F.map((f) => P(z, edge(z, f)))), (p) => [sd, p[1] > d.deck(C(p[2], tz, nz)) - 0.12 ? 0.9 : 0, p[2] > d.za ? 0.7 : p[2] < d.zb ? -0.7 : 0]);
      // bibir lengkung roda + rongga roda
      [wb, -wb].forEach((w) => {
        const m = lite ? 8 : 22, r = [], g = [], k = []; for (let i = 0; i <= m; i++) { const a = Math.PI * (-0.08 + 1.16 * i / m), z = w + Ra * Math.cos(a), y = Math.max(c, R + Ra * Math.sin(a)), p = P(z, y); r.push([p, [p[0] - sd * 0.035, y, p[2]]]); g.push([[p[0] - sd * 0.035, y, p[2]], [sd * (d.W / 2 - 0.42), y, p[2]]]); k.push([[sd * (d.W / 2 - 0.42), y, p[2]], [sd * (d.W / 2 - 0.42), R, w]]); }
        const inw = (p) => [0, R - p[1], w - p[2]];
        B.grid('paint', r, inw); B.grid('dark', g, inw); B.grid('dark', k, [sd, 0, 0]);
      });
    });
    // ---- kap, bagasi, bahu bodi (lubang di bawah kabin supaya interior terlihat)
    const X = lite ? [-1, -0.93, -0.4, 0.4, 0.93, 1] : [-1, -0.93, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 0.93, 1];
    const Zt = Z.concat([zr + 0.04, zf - 0.04]).sort((a, b) => a - b);
    B.grid((i, j) => (Zt[i] >= zr + 0.03 && Zt[i + 1] <= zf - 0.03 && Math.abs(X[j] + X[j + 1]) < 1.8 ? null : 'paint'), Zt.map((z) => X.map((x) => d.top(x, z))), (p) => [p[0] * 1.1, 1, p[2] > d.za ? 0.6 : p[2] < d.zb ? -0.4 : 0]);
    // ---- wajah depan & belakang
    const low = jade ? 0.45 : 0;
    B.grid((i, j) => (F[j + 1] <= Math.max(0.101, low) ? 'dark' : 'paint'), X.map((x) => F.map((f) => d.front(x, f))), [0, 0, 1]);
    B.grid((i, j) => (F[j + 1] <= (jade ? 0.31 : 0.21) ? 'dark' : 'paint'), X.map((x) => F.map((f) => d.rear(x, f))), [0, 0, -1]);
    B.box('dark', 0, c + 0.05, 0, (d.W / 2 - 0.4) * 2, 0.06, d.L - 0.5);

    // ---- kabin: kurva atap dari kaca depan ke belakang [z, h 0..1, bagian]
    const bz = (a, b, e, f, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * f; };
    const K = [], nf = lite ? 4 : 9, zt = zf - ws, zu = Math.min(zt - 0.12, zr + rs);
    for (let i = 0; i <= nf; i++) { const t = i / nf; K.push([bz(zf, zf - ws * 0.35, zf - ws * 0.72, zt, t), bz(0, 0.5, 0.93, 1, t), 0]); }
    const zB = S.pintu === 2 ? (zt + zu) / 2 + 0.05 : zu + 0.1, add = [];
    for (let i = 1; i < (lite ? 2 : 6); i++) add.push(zt + (zu - zt) * i / (lite ? 2 : 6));
    if (!lite && zB < zt - 0.06 && zB > zu + 0.06) add.push(zB - 0.035, zB + 0.035);
    if (jade) add.push(-0.12, -0.42);
    add.filter((z) => z < zt - 0.01 && z > zu + 0.01).sort((a, b) => b - a).forEach((z) => K.push([z, 1 + 0.035 * Math.sin(Math.PI * (z - zt) / (zu - zt)), 1]));
    for (let i = 0; i <= nf; i++) { const t = i / nf; K.push([bz(zu, zu - (zu - zr) * 0.42, zu - (zu - zr) * 0.8, zr, t), bz(1, 0.94, 0.4, 0, t), 2]); }
    const bow = S.bow, xb = (z) => d.xs(z) * 0.935, tum = jade ? 0.3 : 0.25;
    const at = (k, y) => { const h = C(y / H, 0, 1.05); return [xb(k[0]) * (1 - tum * Math.pow(h, 1.35)), d.deck(k[0]) - 0.012 + y, k[0]]; };
    const rows = lite ? [0, 0.12, 0.85, 1] : [0, 0.03, 0.35, 0.65, 0.9, 0.965, 1];
    const rowY = (h, r) => { const b = Math.min(0.07, h * 0.4), l = Math.min(0.03, h * 0.2); if (lite) return r === 0 ? 0 : r === 1 ? h : r < 0.5 ? l : h - b; return r === 0 ? 0 : r === 0.03 ? l : r === 1 ? h : r === 0.965 ? h - b * 0.35 : r === 0.9 ? h - b : l + (h - b - l) * r; };
    const zC = zr + (zu - zr) * (/^(pixel|semut|kubus|griya|rimba)$/.test(car.id) ? 0.9 : 0.55);
    [-1, 1].forEach((sd) => {
      const g = K.map((k) => rows.map((r) => { const h = k[1] * H, p = at(k, rowY(h, r)); if (r === 1) p[0] -= Math.min(0.03, h * 0.2); p[0] *= sd; return p; }));
      B.grid((i, j) => {
        const z = (K[i][0] + K[i + 1][0]) / 2, gl = j >= 1 && j < rows.length - (lite ? 2 : 3);
        if (jade) return z > -0.42 ? (gl || z > -0.12 ? 'glass' : 'paint') : z > -0.75 ? 'paint' : 'black';
        if (z < zC) return S.tengah ? 'black' : 'paint';
        if (gl && Math.abs(z - zB) < 0.036) return 'black';
        return gl ? 'glass' : j === 0 ? 'black' : 'paint';
      }, g, [sd, 0.2, 0]);
    });
    const Xr = lite ? [-1, -0.9, 0, 0.9, 1] : [-1, -0.91, -0.6, -0.3, 0, 0.3, 0.6, 0.91, 1];
    const topG = K.map((k, i) => { const h = k[1] * H, e = at(k, h), w = e[0] - Math.min(0.03, h * 0.2), f = i / (K.length - 1); const s = k[2] === 0 ? 1 - 0.6 * Math.pow(k[1], 2) : k[2] === 2 ? -(1 - 0.6 * Math.pow(k[1], 2)) * 0.6 : U.lerp(0.4, -0.24, C((zt - k[0]) / (zt - zu || 1), 0, 1)); return Xr.map((x) => [x * w, e[1] + (0.012 + 0.03 * Math.min(1, k[1])) * (1 - x * x), k[0] + bow * s * (1 - x * x)]); });
    B.grid((i, j) => {
      const s = K[i][2] === K[i + 1][2] ? K[i][2] : 1, mid = Math.abs(Xr[j] + Xr[j + 1]) < 1.8, z = (K[i][0] + K[i + 1][0]) / 2;
      if (jade) return z > -0.12 ? 'glass' : 'black';
      if (s === 1) return car.id === 'kitsune' || car.id === 'nebula' ? 'black' : 'paint';
      if (S.tengah && s === 2) return mid ? (i % 2 ? 'black' : 'dark') : 'black';
      return mid ? 'glass' : 'paint';
    }, topG, [0, 1, 0]);
    // karet hitam di kaki kaca depan & belakang
    [[0, 1], [K.length - 1, -1]].forEach(([i, s]) => { if (jade && s < 0) return; B.grid('black', topG[i].slice(1, -1).map((p) => [[p[0], p[1] + 0.012, p[2] - s * 0.01], [p[0], d.deck(C(p[2], tz, nz)) + 0.02, p[2] + s * 0.05]]), [0, 1, s * 0.3]); });

    // ---- lampu depan
    const q = (s, sd) => s.map((p) => [p[0] * sd, p[1]]), ff = (o) => (x, a) => d.front(x, a, o), rf = (o) => (x, a) => d.rear(x, a, o), fo = [0, 0, 1], ro = [0, 0, -1];
    const inset = (Q, u0, u1, v0, v1) => { const f = (s, t) => [0, 1].map((k) => (Q[0][k] * (1 - s) + Q[1][k] * s) * (1 - t) + (Q[3][k] * (1 - s) + Q[2][k] * s) * t); return [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]; };
    const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    [-1, 1].forEach((sd) => {
      const Q = q(S.lampu, sd);
      B.patch('lens', ff(0.006), Q, lite ? 3 : 10, lite ? 1 : 3, fo);
      if (S.drl === 'ganda') [0.26, 0.74].forEach((u) => { const p = d.front(sd * (S.lampu[0][0] + (S.lampu[1][0] - S.lampu[0][0]) * u), (S.lampu[0][1] + S.lampu[2][1]) / 2, 0.012); B.geo('chrome', new THREE.TorusGeometry(0.062, 0.009, 6, lite ? 8 : 20), p[0], p[1], p[2], 0, sd * 0.35, 0); B.geo('head', new THREE.CircleGeometry(0.05, lite ? 8 : 20), p[0], p[1], p[2], 0, sd * 0.35, 0); });
      else {
        const v = S.drl === 'atas' ? [0.72, 0.92] : [0.1, 0.3];
        B.patch('head', ff(0.012), inset(Q, 0.05, 0.95, v[0], v[1]), lite ? 2 : 8, 1, fo);
        if (S.drl === 'keliling') B.patch('head', ff(0.012), inset(Q, 0.05, 0.13, 0.3, 0.9), 1, 3, fo);
        if (!lite) [0.3, 0.55, 0.78].forEach((u) => { const w = S.drl === 'atas' ? [0.2, 0.55] : [0.45, 0.82]; B.patch('chrome', ff(0.01), inset(Q, u - 0.075, u + 0.075, w[0], w[1]), 2, 1, fo); B.patch('head', ff(0.013), inset(Q, u - 0.045, u + 0.045, w[0] + 0.08, w[1] - 0.08), 1, 1, fo); });
      }
      // spion: tangkai + rumah + cermin
      if (!lite || !S.tengah) {
        const mz = zf - 0.3, mx = xb(mz), my = d.deck(mz);
        B.geo('black', new THREE.BoxGeometry(0.14, 0.025, 0.07), sd * (mx + 0.05), my + 0.055, mz, 0, 0, sd * 0.35);
        B.geo('paint', new THREE.SphereGeometry(1, lite ? 6 : 14, lite ? 4 : 10), sd * (mx + 0.17), my + 0.115, mz, 0, sd * -0.15, 0, 0.115, 0.066, 0.075);
        B.geo('chrome', new THREE.CircleGeometry(1, lite ? 6 : 14), sd * (mx + 0.17), my + 0.115, mz - 0.072, 0, Math.PI + sd * 0.1, 0, 0.09, 0.05, 1);
      }
    });
    // ---- grill & bukaan bawah
    const gr = S.grill, G4 = [[-gr[0][0], gr[0][1]], [gr[0][0], gr[0][1]], [gr[1][0], gr[1][1]], [-gr[1][0], gr[1][1]]];
    const sirip = (Q, m) => { B.patch('dark', ff(0.006), Q, lite ? 4 : 14, 2, fo); if (!lite) for (let i = 1; i < m; i++) { const t = i / m; B.patch('black', ff(0.014), inset(Q, 0.02, 0.98, t - 0.035, t + 0.035), 14, 1, fo); } };
    sirip(G4, S.belah ? 5 : 6);
    if (S.buka) { const b = S.buka; sirip([[-b[0][0], b[0][1]], [b[0][0], b[0][1]], [b[1][0], b[1][1]], [-b[1][0], b[1][1]]], 4); }
    if (S.belah) [-1, 1].forEach((sd) => B.patch(S.belah === 2 ? 'dark' : 'paint', ff(0.016), [[sd * 0.38, gr[0][1]], [sd * 0.46, gr[0][1]], [sd * 0.52, gr[1][1]], [sd * 0.44, gr[1][1]]], 2, 3, fo));
    if (S.krom && !lite) { [0.02, 0.96].forEach((v) => B.patch('chrome', ff(0.016), inset(G4, 0, 1, v, v + 0.035), 14, 1, fo)); }
    if (!lite) {
      const ly = (gr[1][1] + 1) / 2 > 0.93 ? 0.93 : (gr[1][1] + 0.95) / 2, e = d.front(0, S.tengah ? 0.72 : Math.max(0.74, ly), 0.012);
      B.geo('chrome', new THREE.TorusGeometry(0.032, 0.007, 6, 18), e[0], e[1], e[2], -0.25);
      B.geo('chrome', new THREE.BoxGeometry(0.05, 0.008, 0.006), e[0], e[1], e[2], -0.25);
    }
    const pl = d.front(0, jade ? 0.2 : S.buka ? 0.36 : 0.3, 0.02);
    const bibir = (y, maju, tebal, lebar) => { const g = []; for (let i = 0; i <= (lite ? 6 : 16); i++) { const x = (-1 + 2 * i / (lite ? 6 : 16)) * lebar, p = d.front(x, 0), z = p[2] + maju * (1 - 0.6 * Math.pow(Math.abs(x), 4)); g.push([[p[0], y + tebal, p[2] - 0.12], [p[0], y + tebal, z], [p[0], y, z], [p[0], y, p[2] - 0.12]]); } B.grid('dark', g, (p) => [0, p[1] > y + tebal / 2 ? 1 : -1, 0.3]); };
    bibir(c - 0.006, 0.025, 0.02, 0.97);

    // ---- lampu belakang
    const E = { bar: [[0.02, 0.95, 0.66, 0.80]], garis: [[0.03, 0.30, 0.70, 0.76], [0.36, 0.94, 0.70, 0.76]], lebar: [[0.42, 0.95, 0.62, 0.86]], tegak: [[0.66, 0.95, 0.52, 0.92]], tiga: [[0.36, 0.53, 0.58, 0.82], [0.56, 0.73, 0.58, 0.82], [0.76, 0.93, 0.58, 0.82]], bulat: [] }[S.ekor];
    [-1, 1].forEach((sd) => {
      E.forEach((r) => {
        const Q = q(rect(r[0], r[1], r[2], r[3]), sd);
        B.patch('merah', rf(0.006), Q, lite ? 3 : 8, lite ? 1 : 3, ro);
        const v = r[3] - r[2] > 0.1 ? [0.55, 0.85] : [0.1, 0.9];
        B.patch('tail', rf(0.012), inset(Q, 0.04, 0.96, v[0], v[1]), lite ? 3 : 8, 1, ro);
        if (r[3] - r[2] > 0.18) B.patch('tail', rf(0.012), inset(Q, 0.8, 0.94, 0.12, 0.55), 2, 2, ro);
      });
      if (S.ekor === 'bulat') [0.56, 0.81].forEach((x) => { const p = d.rear(sd * x, 0.71, 0.01); const ry = Math.PI - sd * 0.25; B.geo('black', new THREE.CircleGeometry(0.075, lite ? 8 : 22), p[0], p[1], p[2], 0, ry); B.geo('tail', new THREE.RingGeometry(0.03, 0.064, lite ? 8 : 22), p[0] - 0, p[1], p[2] - 0.006, 0, ry); });
      // pemantul & bukaan bumper
      B.patch('merah', rf(0.008), q(rect(0.72, 0.9, 0.27, 0.31), sd), 3, 1, ro);
    });
    // knalpot
    const ex = jade ? [-0.33, -0.24, 0.24, 0.33] : (car.cls === 'D' || car.cls === 'E') && !S.tengah ? [0.31] : car.cls === 'C' || car.cls === 'D' ? [-0.31, 0.31] : [-0.34, -0.26, 0.26, 0.34], er = jade ? 0.042 : 0.043, exP = [];
    ex.forEach((x) => { const y = c + 0.085, z = d.rz(y) + 0.075; exP.push([x * d.W, y, z - 0.07]); B.geo('chrome', new THREE.CylinderGeometry(er, er, 0.16, lite ? 8 : 18, 1, true).rotateX(Math.PI / 2), x * d.W, y, z); B.geo('dark', new THREE.CircleGeometry(er * 0.97, lite ? 8 : 18), x * d.W, y, z - 0.03, 0, Math.PI); if (!lite) B.geo('chrome', new THREE.TorusGeometry(er, 0.006, 6, 18), x * d.W, y, z - 0.08); });
    const plr = d.rear(0, S.ekor === 'bar' || S.ekor === 'garis' ? 0.46 : 0.6, 0.012);

    if (!lite) {
      // ---- celah panel: pintu, kap, bagasi, bumper
      const gap = [0.007, 0.007];
      [-1, 1].forEach((sd) => {
        const sf = (z, y) => { const p = d.side(z, y, 0.0025); p[0] *= sd; return p; }, so = [sd, 0, 0];
        const y0 = c + 0.1, dk = (z) => d.deck(z) - 0.004, zd = Math.min(zf - 0.12, wb - Ra - 0.05), ze = Math.max(-wb + Ra * 0.55, zr - 0.05), yA = (z) => Math.max(y0 + 0.02, Math.min(this.low(d, z) + 0.03, belt - 0.12));
        const door = (a, b) => { const P = [[a, dk(a)], [a + 0.015, belt - 0.2], [a - 0.02, y0], [b + 0.12, y0]]; if (b < -wb + Ra) { for (let k = 1; k <= 6; k++) { const z = -wb + Ra + (b + wb - Ra) * k / 6; P.push([z, yA(z)]); } } else P.push([b, y0 + 0.1]); P.push([b, dk(b)]); B.line('dark', sf, P, gap, so, 5); return a; };
        const handle = (z) => { const y = d.deck(z) - 0.13, p = sf(z, y); B.geo('black', new THREE.SphereGeometry(1, 10, 6), p[0] - sd * 0.004, p[1], p[2], 0, 0, 0, 0.006, 0.022, 0.085); B.geo('paint', new THREE.BoxGeometry(0.022, 0.02, 0.15), p[0] + sd * 0.012, p[1] + 0.004, p[2]); };
        if (S.pintu === 2) { door(zd, zB); door(zB - 0.012, ze); handle(zB + 0.16); handle(ze + 0.2); } else { const b = Math.max(-wb + Ra + 0.06, Math.min(zB - 0.05, zd - 0.95)); door(zd, b); handle(b + 0.18); }
        // bumper depan & belakang, tutup bensin
        const bz1 = d.za + 0.02; B.line('dark', sf, [[bz1 - 0.02, d.deck(bz1) - 0.02], [bz1 + 0.05, R + 0.12]], gap, so, 5);
        const bz2 = d.zb - 0.02; B.line('dark', sf, [[bz2 + 0.02, d.deck(bz2) - 0.05], [bz2 - 0.05, R + 0.12]], gap, so, 5);
        if (sd < 0 && !jade) { const P = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2; P.push([-wb + 0.02 + 0.07 * Math.cos(a), d.deck(-wb) - 0.1 + 0.055 * Math.sin(a)]); } if (d.deck(-wb) - 0.16 > R + Ra) B.line('dark', sf, P, gap, so, 1); }
        // sein samping
        const zs = wb - Ra - 0.09, ys = belt - 0.2; B.patch('amber', (z, y) => sf(z, y), [[zs, ys], [zs - 0.07, ys + 0.004], [zs - 0.07, ys + 0.022], [zs, ys + 0.02]], 1, 1, so);
        if (S.tengah) { const zi = -wb + Ra + 0.3; B.patch('dark', (z, y) => { const p = sf(z, y); p[0] += sd * 0.003; return p; }, [[zi - 0.22, belt - 0.33], [zi + 0.06, belt - 0.3], [zi, belt - 0.12], [zi - 0.24, belt - 0.1]], 4, 3, so); }
      });
      const tf = (x, z) => d.top(x, z, 0.0025), up = [0, 1, 0], gt = [0.009, 0.007];
      B.line('dark', tf, [[-0.86, zf + 0.02], [-0.84, wb], [-0.7, nz - 0.03], [0.7, nz - 0.03], [0.84, wb], [0.86, zf + 0.02]], gt, up, 10);
      if (!jade && !S.tengah && d.zr - tz > 0.35) B.line('dark', tf, [[-0.84, d.zr - 0.06], [-0.82, tz + 0.03], [0.82, tz + 0.03], [0.84, d.zr - 0.06]], gt, up, 10);
      // lekuk kap
      [-1, 1].forEach((sd) => B.patch('paint', (x, z) => { const t = (x * sd - 0.42) / 0.12; return d.top(x, z, 0.012 * Math.sin(Math.PI * C(t, 0, 1))); }, [[sd * 0.42, zf + 0.12], [sd * 0.54, zf + 0.12], [sd * 0.5, nz - 0.25], [sd * 0.44, nz - 0.25]], 6, 10, up));
      if (S.scoop) { const z = zf + 0.42, y = d.top(0, z)[1]; B.geo('paint', new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, y - 0.01, z, 0, 0, 0, 0.3, 0.06, 0.3); B.box('dark', 0, y + 0.02, z + 0.24, 0.36, 0.03, 0.06); }
      // wiper
      [-0.18, 0.32].forEach((x) => { const z = zf + bow * (1 - x * x) - 0.03; B.geo('black', new THREE.BoxGeometry(0.42, 0.012, 0.014), x, d.deck(zf) + 0.062, z - 0.02, 0.4, 0.12, 0.03); });
      // garis bumper belakang, tepi pintu bagasi, ceruk plat, lampu rem ketiga
      const by = jade ? 0.38 : 0.44, rl = rf(0.0025), gr2 = [0.008, 0.012];
      B.line('dark', rl, [[-1, by + 0.05], [-0.62, by], [0.62, by], [1, by + 0.05]], gr2, ro, 8);
      if (!jade && !S.tengah) [-1, 1].forEach((sd) => { const xg = { bulat: 0.42, tegak: 0.62, tiga: 0.33, lebar: 0.39 }[S.ekor]; if (xg) B.line('dark', rl, [[sd * 0.82, 0.985], [sd * (xg + 0.03), 0.985], [sd * xg, 0.95], [sd * xg, by + 0.07], [sd * (xg - 0.04), by]], gr2, ro, 6); }); // tutup bagasi turun di sisi dalam lampu, tidak memotong lampu
      if (!S.tengah) { const zt3 = d.zr + 0.05; B.box('merah', 0, d.deck(zt3) + 0.045, zt3 + 0.02, 0.3, 0.016, 0.02); }
      // plat nomor (rangka)
      B.box('black', 0, pl[1], pl[2], 0.46, 0.135, 0.02); B.box('black', 0, plr[1], plr[2] - 0.004, 0.46, 0.135, 0.02);
      // ---- interior (setir kanan)
      const yb = d.deck(0), iz = jade ? 0.05 : zt - 0.42, wx = d.W / 2 * 0.74;
      // Tinggi kulit mobil (kaca, atap, penutup mesin) di atas titik (x, z). Semua isi kabin diukur ke sini supaya tak ada yang menembus keluar.
      const kulit = {}, simpan = (t) => { for (let k = Math.floor(t[0] * 10); k <= Math.floor(t[1] * 10); k++) (kulit[k] || (kulit[k] = [])).push(t); }; ['glass', 'paint', 'black', 'dark'].forEach((m) => { const P = B.T[m] || []; for (let i = 0; i < P.length; i += 9) { const z0 = Math.min(P[i + 2], P[i + 5], P[i + 8]), z1 = Math.max(P[i + 2], P[i + 5], P[i + 8]); if (Math.max(P[i + 1], P[i + 4], P[i + 7]) > yb - 0.2 && z1 > zr - 0.3 && z0 < zf + 0.3) simpan([z0, z1, P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 4], P[i + 5], P[i + 6], P[i + 7], P[i + 8]]); } });
      const langit = (x, z) => { let y = -1; for (const t of kulit[Math.floor(z * 10)] || []) { if (z < t[0] || z > t[1]) continue; const e = (t[7] - t[10]) * (t[2] - t[8]) + (t[8] - t[5]) * (t[4] - t[10]); if (Math.abs(e) < 1e-10) continue; const u = ((t[7] - t[10]) * (x - t[8]) + (t[8] - t[5]) * (z - t[10])) / e, v = ((t[10] - t[4]) * (x - t[8]) + (t[2] - t[8]) * (z - t[10])) / e; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue; y = Math.max(y, u * t[3] + v * t[6] + (1 - u - v) * t[9]); } return y; };
      const ruang = (x, z, r, q) => Math.min(...[-1, 0, 1].map((i) => Math.min(langit(x + i * r, z - q), langit(x + i * r, z + q))));
      const isi = (m, y, z, w, h, l, rx = 0) => B.geo(m, new THREE.BoxGeometry(w, h, l, 10, 2, 4), 0, y, z, rx);
      const zd2 = Math.max(zr, tz + 0.36); // isi kabin berhenti sebelum bumper belakang
      isi('kabin', yb - 0.42, (zf + zd2) / 2, wx * 2, 0.04, zf - zd2); [-1, 1].forEach((sd) => B.box('kabin', sd * (wx + 0.03), yb - 0.22, (zf + zd2) / 2, 0.05, 0.42, zf - zd2 - 0.1));
      isi('kabin', yb - 0.02, zf - 0.22, wx * 2, 0.14, 0.42); isi('kabin', yb - 0.24, (zd2 + Math.max(zu, zd2 + 0.1)) / 2, wx * 2, 0.42, Math.max(0.1, zu - zd2));
      // jok depan: maju/turun secukupnya sampai sandaran kepala berjarak 4 cm dari kaca & atap
      const kep = 0.32 * Math.min(1, H / 0.5); let zj = iz, turun = 9, nilai = 9;
      for (let f = 0; f <= 0.36; f += 0.03) { const z = iz + f, k = Math.max(0, yb + kep + 0.125 - ruang(0.36, z - 0.25, 0.13, 0.07), yb + 0.36 - ruang(0.36, z - 0.19, 0.22, 0.06)), n = Math.max(0, k - 0.04) + f * 0.1; if (n < nilai) { nilai = n; zj = z; turun = k; } }
      const tj = Math.min(turun, 0.15), pk = Math.max(0.6, 1 - Math.max(0, turun - 0.15) / 0.5);
      const seat = (x, z) => { const y = yb - tj; B.geo('jok', new THREE.SphereGeometry(1, 12, 8), x, y - 0.27, z + 0.12, 0, 0, 0, 0.25, 0.1, 0.29); B.geo('jok', new THREE.SphereGeometry(1, 12, 10), x, y - 0.02 - 0.34 * (1 - pk), z - 0.17, -0.2, 0, 0, 0.24, 0.34 * pk, 0.09); B.geo('jok', new THREE.SphereGeometry(1, 10, 8), x, y + kep - 0.68 * (1 - pk), z - 0.25, -0.15, 0, 0, 0.12, 0.085, 0.05); };
      seat(-0.36, zj); seat(0.36, zj);
      if (S.pintu === 2) { // jok belakang: sejauh mungkin ke belakang selama masih di bawah atap
        let zb2 = zj - 0.72, tb = 9; for (let f = 0; f <= 0.27; f += 0.03) { const z = zj - 0.98 + f, k = Math.max(0, yb + 0.23 - ruang(0.45, z - 0.06, 0.1, 0.08)); if (k < tb - 0.01) { tb = k; zb2 = z; } }
        tb = Math.min(tb, 0.25); isi('jok', yb - 0.06 - tb, zb2, wx * 1.7, 0.5, 0.14, -0.2); isi('jok', yb - 0.3 - Math.min(tb, 0.05), zb2 + 0.25, wx * 1.7, 0.12, 0.42);
      }
      B.geo('kabin', new THREE.TorusGeometry(0.165, 0.016, 8, 22), -0.36, yb + 0.03, zf - 0.5, -0.45); B.box('kabin', -0.36, yb + 0.03, zf - 0.5, 0.3, 0.03, 0.02, -0.45);
      if (!jade) B.geo('kabin', new THREE.PlaneGeometry(1.0, Math.max(0.2, zt - zu), 8, 8), 0, yb + H * 0.95, (zt + zu) / 2, Math.PI / 2);
      // pengaman terakhir: titik yang masih menyentuh kulit ditarik ke dalam
      ['jok', 'kabin'].forEach((m) => { const P = B.T[m]; for (let i = 0; i < P.length; i += 3) { if (P[i + 1] < yb - 0.25) continue; for (let n = 0; n < 14; n++) { const y = langit(P[i], P[i + 2]); if (y > yb - 0.06) { P[i + 1] = Math.min(P[i + 1], y - 0.02); break; } if (y > P[i + 1] + 0.02) break; P[i] *= 0.96; P[i + 2] += (zj - 0.3 - P[i + 2]) * 0.04; } } });
      if (!jade) B.box('black', 0, yb + H * 0.83, zt + 0.1, 0.2, 0.05, 0.02);
    } else B.box('dark', 0, belt - 0.02, (zf + zr) / 2, d.W * 0.7, 0.05, zf - zr - 0.1);

    // ---- body kit & spoiler
    if (st.kit >= 1) {
      bibir(c - 0.03, 0.09, 0.022, 0.99);
      [-1, 1].forEach((sd) => { B.box('dark', sd * (d.x(0, c + 0.05) - 0.02), c + 0.005, 0, 0.12, 0.03, (wb - Ra) * 2 - 0.02); const p = d.front(sd * 0.86, 0.12); B.box('dark', p[0], c + 0.05, p[2] - 0.045, 0.016, 0.11, 0.15, 0, sd * 0.45); }); // sirip menempel di sudut bumper
      [-0.24, -0.12, 0, 0.12, 0.24].forEach((x) => B.box('dark', x * d.W, c + 0.035, d.rz(c) + 0.075, 0.015, 0.1, 0.26));
    }
    if (st.kit === 2) [-1, 1].forEach((sd) => [wb, -wb].forEach((w) => { const g = []; for (let i = 0; i <= (lite ? 8 : 20); i++) { const a = Math.PI * i / (lite ? 8 : 20), f = (r, o) => { const z = w + r * Math.cos(a), y = R + r * Math.sin(a), yy = Math.min(y, d.deck(z) - 0.012), p = d.side(z, yy, o); p[0] *= sd; return p; }; g.push([f(Ra * 0.999, 0), f(Ra * 1.0, 0.03), f(Ra * 1.1, 0.026), f(Ra * 1.16, 0)]); } B.grid('paint', g, [sd, 0.1, 0]); }));
    // hatchback & MPV: sayap duduk di ujung atap (di bagasi ia memotong kaca belakang)
    const atap = /^(pixel|semut|kubus|griya|rimba)$/.test(car.id), zs = atap ? zu + 0.14 : tz + 0.2, ys = atap ? d.deck(zs) + H - 0.015 : d.top(0, tz + 0.12)[1], Ws = atap ? d.W * 0.8 : d.W;
    if (st.spoiler === 1 || st.spoiler === 2) { const h = st.spoiler === 1 ? 0.035 : 0.085, w = 0.9; const g = []; for (let i = 0; i <= 12; i++) { const x = -w + 2 * w * i / 12, p = d.top(x, tz + 0.24), r = d.top(x, tz + 0.01), e = 1 - Math.pow(Math.abs(x) / w, 6) * 0.9; g.push([p, [r[0], r[1] + h * e, r[2] - 0.035], [r[0], r[1] + h * e - 0.02, r[2] - 0.035], [r[0], r[1] - 0.01, r[2]]]); } B.grid('paint', g, (p) => [0, 1, -0.3]); }
    if (st.spoiler === 3 || st.spoiler === 4) { // 5 ke atas: js/aksesori.js
      const h = (st.spoiler === 3 ? 0.27 : 0.33) * (atap ? 0.62 : 1), wing = (m, y, z, ch) => { const s = new THREE.Shape(); s.moveTo(ch / 2, 0); s.quadraticCurveTo(ch * 0.2, -0.045, -ch / 2, 0.03); s.lineTo(-ch / 2, 0.042); s.quadraticCurveTo(ch * 0.2, 0.0, ch / 2, 0.012); s.closePath(); const w = Ws * 0.94; B.geo(m, new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: lite ? 3 : 8 }).translate(0, 0, -w / 2), 0, y, z, 0, -Math.PI / 2, 0); };
      wing(st.spoiler === 4 ? 'black' : 'paint', ys + h, zs - 0.06, 0.32); if (st.spoiler === 4) wing('paint', ys + h + 0.11, zs - 0.16, 0.2);
      [-1, 1].forEach((sd) => { B.box('black', sd * Ws * 0.27, ys + h / 2 - 0.02, zs, 0.022, h + 0.04, 0.13, 0.12); B.box('paint', sd * Ws * 0.47, ys + h + (st.spoiler === 4 ? 0.05 : 0.01), zs - 0.08, 0.016, st.spoiler === 4 ? 0.24 : 0.15, 0.36); });
    }
    if (jade && !lite) { // rusuk kanopi & sirip penutup mesin
      const rib = (k) => { const g = []; const h = k[1] * H; for (let i = 0; i <= 20; i++) { const a = -1 + 2 * i / 20, y = h * (1 - Math.pow(Math.abs(a), 8)), e = at(k, Math.abs(a) > 0.86 ? h * (1 - (Math.abs(a) - 0.86) / 0.14) : h), x = Math.abs(a) > 0.86 ? Math.sign(a) * (e[0] + 0.004) : a / 0.86 * (at(k, h)[0] - 0.03), yy = Math.abs(a) > 0.86 ? e[1] : e[1] + 0.045 * (1 - Math.pow(a / 0.86, 2)) + 0.006, zz = k[0] + (Math.abs(a) > 0.86 ? 0 : bow * U.lerp(0.4, -0.24, C((zt - k[0]) / (zt - zu), 0, 1)) * (1 - Math.pow(a / 0.86, 2))); g.push([[x, yy, zz - 0.014], [x, yy, zz + 0.014]]); } B.grid('rusuk', g, (p) => [p[0], 0.6, 0]); };
      K.filter((k) => k[2] === 1 && Math.abs(k[0] + 0.12) < 0.01).forEach(rib);
      for (let i = 0; i < 5; i++) { const z = -0.72 - i * 0.17, mid = topG.map((r) => r[(r.length - 1) / 2]); let j = 0; while (j < mid.length - 2 && mid[j + 1][2] > z) j++; const a = mid[j], b = mid[j + 1], t = (a[2] - z) / (a[2] - b[2] || 1), y = a[1] + (b[1] - a[1]) * t, m = Math.atan2(a[1] - b[1], a[2] - b[2]); B.box('dark', 0, y + 0.004, z, 0.6, 0.03, 0.075, -m + 0.12); }
    }
    const out = { d, exP, pl, plr, sayap: [Ws, ys, zs], rendah: atap ? 0.68 : 1, geo: {} };
    Object.keys(B.T).forEach((m) => { out.geo[m] = this.smooth(B.T[m]); });
    return (this.cache[key] = out);
  },

  // ------------------------------------------------------------------ roda: ban berprofil, velg palang lima ganda, cakram, kaliper
  wheelGeo(R, lite) {
    const key = 'w' + R.toFixed(3) + (lite ? 'L' : ''); if (this.cache[key]) return this.cache[key];
    const w = 0.118, r = R * 0.71, lathe = (P, n) => new THREE.LatheGeometry(P.map((p) => new THREE.Vector2(p[0], p[1])), n).rotateZ(-Math.PI / 2), n = lite ? 12 : 40, B = this.mesh();
    B.geo('ban', lathe([[r * 0.96, -w * 0.82], [r * 1.03, -w * 0.97], [R * 0.9, -w], [R * 0.975, -w * 0.86], [R, -w * 0.6], [R, w * 0.6], [R * 0.975, w * 0.86], [R * 0.9, w], [r * 1.03, w * 0.97], [r * 0.96, w * 0.82]], n));
    if (!lite) [-0.35, 0, 0.35].forEach((k) => B.geo('alur', new THREE.CylinderGeometry(R + 0.0006, R + 0.0006, 0.009, 40, 1, true).rotateZ(Math.PI / 2), k * w));
    const rim = this.mesh();
    rim.geo('r', lathe([[r * 0.99, w * 0.8], [r * 1.0, w * 0.93], [r * 0.955, w * 0.93], [r * 0.93, w * 0.6], [r * 0.9, -w * 0.8]], n));
    const ns = 5;
    if (lite) rim.geo('r', new THREE.CylinderGeometry(r * 0.94, r * 0.94, 0.02, 10).rotateZ(Math.PI / 2), w * 0.62);
    else for (let k = 0; k < ns; k++) [-1, 1].forEach((s) => {
      const a0 = k / ns * Math.PI * 2, pt = (t, side, dep) => { const a = a0 + s * (0.12 + 0.17 * t) , rr = r * (0.17 + 0.78 * t), hw = r * (0.075 - 0.012 * t) * side, x = w * (0.42 + 0.34 * t * t) - dep; return [x, rr * Math.cos(a) - hw * Math.sin(a), rr * Math.sin(a) + hw * Math.cos(a)]; }, g = [];
      for (let i = 0; i <= 5; i++) { const t = i / 5; g.push([pt(t, -1, 0.034), pt(t, -1, 0.004), pt(t, -0.55, 0), pt(t, 0.55, 0), pt(t, 1, 0.004), pt(t, 1, 0.034)]); }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const m = [0, 1, 2].map((q) => (pt((i + 0.5) / 5, 0, 0.017)[q])); const c = [0, 1, 2].map((q) => (g[i][j][q] + g[i + 1][j + 1][q]) / 2 - m[q]); rim.quad('r', g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1], c); }
    });
    rim.geo('r', lathe([[0.001, w * 0.52], [r * 0.16, w * 0.5], [r * 0.24, w * 0.4], [r * 0.24, w * 0.05]], lite ? 8 : 24));
    if (!lite) for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * Math.PI * 2; B.geo('alur', new THREE.CylinderGeometry(0.009, 0.009, 0.012, 8).rotateZ(Math.PI / 2), w * 0.47, r * 0.19 * Math.cos(a), r * 0.19 * Math.sin(a)); }
    B.geo('alur', new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.01, lite ? 8 : 24).rotateZ(Math.PI / 2), -w * 0.5);
    const disc = this.mesh(); if (!lite) { disc.geo('d', new THREE.CylinderGeometry(r * 0.74, r * 0.74, 0.024, 32).rotateZ(Math.PI / 2), w * 0.08); }
    const cal = this.mesh(); if (!lite) { const g = [], a0 = 0.35; for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * 0.95, q = (rr, x) => [x, rr * Math.cos(a), rr * Math.sin(a)]; g.push([q(r * 0.5, -0.03), q(r * 0.5, 0.036), q(r * 0.8, 0.036), q(r * 0.8, -0.03)]); } cal.grid('c', g, (p) => [1, 0.3 * p[1], 0.3 * p[2]]); }
    const o = { ban: this.smooth(B.T.ban), alur: this.smooth(B.T.alur, 0.9), rim: this.smooth(rim.T.r, 0.7), disc: disc.T.d && this.smooth(disc.T.d), cal: cal.T.c && this.smooth(cal.T.c, 0.7) };
    return (this.cache[key] = o);
  },

  mats() {
    if (this._m) return this._m;
    const mk = (o, T) => { const m = new (T || THREE.MeshStandardMaterial)(o); m.userData.shared = true; return m; }, env = World.envMap;
    this._m = {
      dark: mk({ color: 0x0b0b0d, roughness: 0.85, metalness: 0.1, side: THREE.DoubleSide }),
      black: mk({ color: 0x08080a, roughness: 0.22, metalness: 0.3, envMap: env, envMapIntensity: 0.8 }),
      chrome: mk({ color: 0xd8dade, roughness: 0.14, metalness: 1, envMap: env, side: THREE.DoubleSide }),
      lens: mk({ color: 0x20242a, roughness: 0.06, metalness: 0.6, envMap: env, envMapIntensity: 0.7 }),
      merah: mk({ color: 0x4a0309, roughness: 0.1, metalness: 0.2, envMap: env, emissive: 0x1c0103 }),
      amber: mk({ color: 0xd87a10, roughness: 0.3 }),
      kabin: mk({ color: 0x17171a, roughness: 0.92, side: THREE.DoubleSide }), jok: mk({ color: 0x2b2a2c, roughness: 0.8 }),
      rusuk: mk({ color: 0x9fe6ee, roughness: 0.3, metalness: 0.4, envMap: env, side: THREE.DoubleSide }),
      ban: mk({ color: 0x141416, roughness: 0.93 }), alur: mk({ color: 0x050506, roughness: 0.9, side: THREE.DoubleSide }), disc: mk({ color: 0x8a8d92, roughness: 0.32, metalness: 0.9, envMap: env }),
      cal: mk({ color: 0xb8141c, roughness: 0.4, metalness: 0.2, side: THREE.DoubleSide }),
      litDark: mk({ color: 0x0d0d10, roughness: 0.8, metalness: 0.1, side: THREE.DoubleSide }),
    };
    this._env = env;
    return this._m;
  },
  plat() { // pelat nomor putih (gaya Indonesia), nomor karangan
    if (this._plat) return this._plat;
    const c = Tex.canvas(256, 72), g = c.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 72); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(4, 4, 248, 64);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = 'bold 40px Arial Narrow, Arial'; g.fillText('N 26 RUSH', 128, 44); g.font = 'bold 13px Arial'; g.fillText('12 · 29', 128, 62);
    const m = new THREE.MeshStandardMaterial({ map: Tex.make(c), roughness: 0.5 }); m.userData.shared = true; m.map._shared = true;
    const geo = new THREE.PlaneGeometry(0.43, 0.115); geo.userData.shared = true;
    return (this._plat = { m, geo });
  },

  build(entry, opts = {}) {
    const F = CarFactory, S = F.shared(), car = DATA.carById(entry.model), sh = car.shape, st = Object.assign({ kit: 0, spoiler: 0 }, entry.style || DATA.defaultStyle()), lite = !!opts.lite, jade = car.special === 'jade';
    const fin = DATA.STYLE.finishes.find((f) => f.id === st.finish) || DATA.STYLE.finishes[0], envM = opts.env || World.envMap, M = this.mats(), A = this.bodyGeo(car, st, lite), d = A.d;
    if (envM && M.black.envMap !== envM) ['black', 'chrome', 'lens', 'merah', 'rusuk', 'disc'].forEach((k) => { M[k].envMap = envM; M[k].needsUpdate = true; });
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const po = { color: new THREE.Color(st.paint).convertSRGBToLinear(), roughness: fin.rough, metalness: fin.metal, side: lite ? THREE.FrontSide : THREE.DoubleSide, shadowSide: THREE.DoubleSide, envMap: envM, envMapIntensity: fin.id === 'matte' ? 0.3 : 1.05 };
    const paint = fin.id === 'matte' || lite ? new THREE.MeshStandardMaterial(po) : new THREE.MeshPhysicalMaterial(Object.assign(po, { clearcoat: 1, clearcoatRoughness: fin.id === 'chrome' ? 0.02 : 0.05 }));
    if (fin.id === 'pearl') paint.emissive = new THREE.Color(st.paint).multiplyScalar(0.06);
    const tint = st.tint == null ? 1 : st.tint;
    const glass = new THREE.MeshStandardMaterial({ color: [0x2a343a, 0x141a1e, 0x0a0d10, 0x040405][tint], roughness: 0.04, metalness: 0.35, envMap: envM, envMapIntensity: 1.5, transparent: !lite, opacity: lite ? 1 : [0.42, 0.66, 0.86, 0.97][tint] });
    if (jade) { glass.color.set(0x0a78b4); glass.envMapIntensity = 0.7; if (!lite) glass.opacity = 0.5; }
    const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.02, 0.05) });
    const rimMat = new THREE.MeshStandardMaterial({ color: CarFactory.warnaVelg(st.rim), roughness: 0.24, metalness: 0.9, envMap: envM });
    const mat = (k) => (k === 'paint' ? paint : k === 'glass' ? glass : k === 'tail' ? tailMat : k === 'head' ? S.head : lite && (k === 'black' || k === 'lens') ? M.litDark : M[k]);
    Object.keys(A.geo).forEach((k) => { const m = new THREE.Mesh(A.geo[k], mat(k)); m.castShadow = k === 'paint' || k === 'dark' || (!lite && (k === 'glass' || k === 'black')); if (k === 'glass') m.renderOrder = 2; body.add(m); });
    if (!lite) { const P = this.plat(); [[A.pl, 0, 0.0115], [A.plr, Math.PI, -0.0155]].forEach(([p, ry, o]) => { const m = new THREE.Mesh(P.geo, P.m); m.position.set(0, p[1], p[2] + o); m.rotation.y = ry; body.add(m); }); }

    if (!lite) Aksesori.strip(paint, st, sh);
    const sayapAktif = st.spoiler > 4 ? Aksesori.sayap(body, st.spoiler, ...A.sayap, paint, lite, A.rendah) : null;
    // --- stiker samping & livery mengikuti lekuk bodi
    const decal = (g, m) => { const o = new THREE.Mesh(g, m); o.renderOrder = 1; body.add(o); };
    if (st.vinyl > 0 && !lite) { const tex = F.vinylTex(st.vinyl, st.vinylColor || '#ffffff', st.paint), vm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: fin.rough, metalness: fin.metal * 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, envMap: envM, envMapIntensity: 0.8 }); [-1, 1].forEach((sd) => decal(this.sideDecal(d, sd, -d.L * 0.42, d.L * 0.42, d.c + 0.06, d.belt - 0.05), vm)); }
    let liveryTexs = null; const src = opts.liveTex || (st.custom ? F.liveryTex(st.custom) : null);
    if (src && !lite) {
      const mask = F.liveryMask(entry.model), mirror = st.customMirror !== false; liveryTexs = [src];
      [-1, 1].forEach((sd) => { let tex = src; if (sd > 0 && mirror) { tex = src.clone(); tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1; tex.offset.x = 1; tex.needsUpdate = true; liveryTexs.push(tex); }
        decal(F.liveryGeo(sh, d.W, sd), new THREE.MeshStandardMaterial({ map: tex, alphaMap: mask, transparent: true, alphaTest: 0.04, depthWrite: false, roughness: fin.rough, metalness: fin.metal * 0.4, envMap: envM, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); });
    }
    if (jade && !lite) body.add(F.hoodDecal(sh, d.W, d.zf + 0.3, d.nz - 0.12, d.W * 0.6, F.jadeHoodTex()));

    // --- roda
    const wheels = [], W = this.wheelGeo(sh.wr, lite);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.position.set(sx * (d.x(sz * d.wb, d.R + d.Ra + 0.01) - 0.135), sh.wr, sz * d.wb);
      const put = (g, m, to) => { if (!g) return; const o = new THREE.Mesh(g, m); o.castShadow = m === M.ban; to.add(o); };
      const face = new THREE.Group(); if (sx < 0) face.rotation.y = Math.PI; // sisi velg selalu menghadap luar
      put(W.ban, M.ban, face); put(W.alur, M.alur, face); put(W.rim, rimMat, face); spin.add(face); pivot.add(spin);
      if (!lite) { const fix = new THREE.Group(); if (sx < 0) fix.rotation.y = Math.PI; put(W.disc, M.disc, fix); put(W.cal, M.cal, fix); pivot.add(fix); }
      root.add(pivot); wheels.push({ pivot, spin, front: sz > 0 });
    });
    if (lite) this.liteWheels(root, wheels, car.id + st.kit, M, rimMat);

    let glow = null;
    if (st.glow) {
      glow = new THREE.Mesh(new THREE.PlaneGeometry(d.W * 2.0, d.L * 1.35), new THREE.MeshBasicMaterial({ map: S.glowTex, color: new THREE.Color(st.glow), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      glow.rotation.x = -Math.PI / 2; glow.position.y = 0.05; root.add(glow);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(d.W * 0.78, 0.02, (d.wb - d.Ra) * 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(st.glow) })); strip.position.y = d.c - 0.005; body.add(strip);
    }
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(d.W * 1.5, d.L * 1.25), S.shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; root.add(shadow);
    let beam = null;
    if (!opts.noBeam && (!World.T || World.T.beams)) { beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 22), S.beamMat); beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.045, d.L / 2 + 11); root.add(beam); }
    const flames = lite ? [] : A.exP.map((p) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.9, 8).rotateX(-Math.PI / 2), S.flameMat); f.position.set(p[0], p[1], p[2] - 0.47); f.visible = false; body.add(f); return f; });
    root.userData = { sayapAktif, body, wheels, tailMat, flames, glow, beam, len: d.L, wid: d.W, wr: sh.wr, liveryTexs };
    return root;
  },
  // mobil lalu lintas: empat roda digabung jadi dua mesh
  liteWheels(root, wheels, key, M, rimMat) {
    root.updateMatrixWorld(true);
    const g = this.cache['lw' + key] || (this.cache['lw' + key] = (() => { const P = { d: [], r: [] }; wheels.forEach((w) => w.spin.traverse((o) => { if (o.isMesh) P[o.material === rimMat ? 'r' : 'd'].push(o); })); return { d: CarFactory._mergeParts(P.d), r: CarFactory._mergeParts(P.r) }; })());
    wheels.forEach((w) => { while (w.spin.children.length) w.spin.remove(w.spin.children[0]); });
    root.userData.body; root.add(new THREE.Mesh(g.d, M.litDark), new THREE.Mesh(g.r, rimMat));
  },
  sideDecal(d, sd, z0, z1, y0, y1, nx = 60, ny = 10) {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const z = z0 + (z1 - z0) * i / nx, y = Math.min(y0 + (y1 - y0) * j / ny, d.deck(z) - 0.004), p = d.side(z, y, 0.006); pos.push(p[0] * sd, p[1], p[2]); uv.push(i / nx, j / ny); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const zm = z0 + (z1 - z0) * (i + 0.5) / nx, ym = y0 + (y1 - y0) * (j + 0.5) / ny; if ([d.wb, -d.wb].some((w) => ym < d.R ? Math.abs(zm - w) < d.Ra : Math.hypot(zm - w, ym - d.R) < d.Ra + 0.02)) continue;
      const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; if (sd > 0) idx.push(a, e, b, b, e, f); else idx.push(a, b, e, b, f, e);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  },

  pasang() {
    const F = CarFactory, lama = F.build, profLama = F.bodyProfile;
    this.lama = lama; this.profLama = profLama;
    F.build = function (entry, opts) { const car = DATA.carById(entry.model); return this.customModels[entry.model] || car.cls === 'T' ? lama.call(this, entry, opts) : MobilNyata.build(entry, opts); };
    F.topY = (sh, z) => { const d = MobilNyata.dim(sh, 0); return d.top(0, z)[1] + 0.004; };
    F.hoodDecal = function (sh, Wd, z0, z1, w, tex) {
      const d = MobilNyata.dim(sh, Wd > sh.wid * 1.01 ? 2 : 0), n = 24, m = 8, pos = [], uv = [], idx = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const z = z0 + (z1 - z0) * j / n, x = (i / m - 0.5) * w, p = d.top(x / d.xs(z), z, 0.006); pos.push(...p); uv.push(i / m, j / n); }
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i; idx.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.2, roughness: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    };
    F.liveryArea = (sh) => { const d = MobilNyata.dim(sh, 0); return { y0: d.c + 0.05, y1: d.belt }; };
    F.liveryGeo = (sh, Wd, sd) => { const d = MobilNyata.dim(sh, Wd > sh.wid * 1.01 ? 2 : 0), a = F.liveryArea(sh); return MobilNyata.sideDecal(d, sd, -d.L / 2, d.L / 2, a.y0, a.y1, 72, 10); };
    // siluet samping untuk masker & panduan Studio Desain
    F.bodyProfile = (sh) => { if (DATA.CARS.some((c) => c.cls === 'T' && c.shape === sh)) return profLama.call(F, sh); const d = MobilNyata.dim(sh, 0), P = []; for (let i = 0; i <= 40; i++) P.push(new THREE.Vector2(d.tz + d.L * i / 40, d.c + 0.03)); for (let i = 40; i >= 0; i--) { const z = d.tz + d.L * i / 40; P.push(new THREE.Vector2(z, d.deck(z))); } return { getPoints: () => P }; };
  },
};
MobilNyata.pasang();
