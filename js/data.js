/* =========================================================================
   DATA GAME — semua mobil, merek, nama, dan event adalah KARANGAN ORISINAL.
   ========================================================================= */
const DATA = {};

// shape: len=panjang, wid=lebar, hgt=tinggi bodi, clear=ground clearance, nose=kemiringan kap,
// tail=kemiringan buntut, cabLen/cabOff/cabH=kabin, ws/rs=kemiringan kaca depan/belakang, wr=radius roda
DATA.CARS = [
  // ---- kelas E: mobil rakyat, murah & biasa saja. Titik awal karier setelah mobil pinjaman dikembalikan
  { id: 'semut', name: 'Semut 800', maker: 'Semut', cls: 'E', price: 3000, desc: 'City car mungil paling murah. Pelan, tapi lincah di gang.',
    accel: 4.9, top: 138, grip: 0.92, handling: 1.1,
    shape: { len: 3.45, wid: 1.6, hgt: 0.6, clear: 0.18, nose: 0.75, tail: 0.15, cabLen: 2.3, cabOff: -0.27, cabH: 0.64, ws: 0.8, rs: 0.32, wr: 0.29 } },
  { id: 'lawas', name: 'Rondo Lawas', maker: 'Rondo', cls: 'E', price: 3800, desc: 'Sedan tua kotak warisan bapak. Jujur dan awet.',
    accel: 5.1, top: 148, grip: 0.9, handling: 0.96,
    shape: { len: 4.2, wid: 1.66, hgt: 0.58, clear: 0.2, nose: 0.7, tail: 0.2, cabLen: 2.2, cabOff: -0.22, cabH: 0.54, ws: 0.6, rs: 0.55, wr: 0.31 } },
  { id: 'kubus', name: 'Kogane Kubus', maker: 'Kogane', cls: 'E', price: 4500, desc: 'Mobil kotak kecil, kabin lega, parkir gampang.',
    accel: 5.0, top: 142, grip: 0.92, handling: 1.05,
    shape: { len: 3.5, wid: 1.6, hgt: 0.66, clear: 0.19, nose: 0.6, tail: 0.1, cabLen: 2.75, cabOff: -0.3, cabH: 0.82, ws: 0.5, rs: 0.3, wr: 0.29 } },
  { id: 'griya', name: 'Griya Tujuh', maker: 'Griya', cls: 'E', price: 5200, desc: 'MPV tujuh kursi sejuta umat. Berat, tapi stabil.',
    accel: 5.3, top: 155, grip: 0.94, handling: 0.94,
    shape: { len: 4.25, wid: 1.72, hgt: 0.62, clear: 0.22, nose: 0.8, tail: 0.15, cabLen: 3.0, cabOff: -0.42, cabH: 0.74, ws: 0.85, rs: 0.3, wr: 0.32 } },
  { id: 'rimba', name: 'Rimba Mini', maker: 'Rimba', cls: 'E', price: 5800, desc: 'SUV kecil tinggi, tenang di jalan berlubang.',
    accel: 5.4, top: 150, grip: 0.98, handling: 0.95,
    shape: { len: 3.95, wid: 1.76, hgt: 0.66, clear: 0.27, nose: 0.7, tail: 0.15, cabLen: 2.5, cabOff: -0.35, cabH: 0.66, ws: 0.65, rs: 0.32, wr: 0.36 } },
  { id: 'klasik', name: 'Vespera Klasik', maker: 'Vespera', cls: 'E', price: 6500, desc: 'Coupe tua ringan, paling kencang di kelasnya.',
    accel: 5.7, top: 163, grip: 0.94, handling: 1.04,
    shape: { len: 4.0, wid: 1.66, hgt: 0.52, clear: 0.18, nose: 0.9, tail: 0.3, cabLen: 1.9, cabOff: -0.35, cabH: 0.5, ws: 0.7, rs: 0.85, wr: 0.31 } },
  // ---- kelas D ke atas
  // Mobil dari foto mainan pemain: supercar mesin tengah hijau mint, kanopi kaca biru, atap belakang hitam
  { id: 'jade', name: 'Jade Blade RS', maker: 'Jade', cls: 'D', price: 18000, desc: 'Supercar mungil hijau mint, paling kencang di kelas D.',
    accel: 6.5, top: 192, grip: 1.0, handling: 1.08, special: 'jade',
    shape: { len: 4.45, wid: 1.92, hgt: 0.5, clear: 0.16, nose: 1.35, tail: 0.3, cabLen: 1.75, cabOff: 0.0, cabH: 0.5, ws: 1.0, rs: 0.05, wr: 0.36 } },
  { id: 'pixel', name: 'Kogane Pixel', maker: 'Kogane', cls: 'D', price: 9000, desc: 'Hatchback lincah, gampang dikendalikan.',
    accel: 6.2, top: 178, grip: 1.0, handling: 1.12,
    shape: { len: 4.1, wid: 1.8, hgt: 0.6, clear: 0.2, nose: 0.9, tail: 0.2, cabLen: 2.5, cabOff: -0.3, cabH: 0.58, ws: 1.0, rs: 0.35, wr: 0.34 } },
  { id: 'vespera', name: 'Vespera GT-1', maker: 'Vespera', cls: 'D', price: 11000, desc: 'Coupe ringan dengan keseimbangan baik.',
    accel: 6.5, top: 188, grip: 0.98, handling: 1.02,
    shape: { len: 4.4, wid: 1.85, hgt: 0.52, clear: 0.18, nose: 1.1, tail: 0.35, cabLen: 2.3, cabOff: -0.3, cabH: 0.5, ws: 1.0, rs: 1.0, wr: 0.35 } },
  { id: 'rondo', name: 'Rondo Sedan S', maker: 'Rondo', cls: 'D', price: 10000, desc: 'Sedan stabil, top speed lumayan.',
    accel: 6.0, top: 196, grip: 0.96, handling: 0.95,
    shape: { len: 4.75, wid: 1.86, hgt: 0.56, clear: 0.2, nose: 1.0, tail: 0.45, cabLen: 2.6, cabOff: -0.2, cabH: 0.54, ws: 1.0, rs: 0.8, wr: 0.35 } },
  { id: 'kitsune', name: 'Kitsune RS', maker: 'Kitsune', cls: 'C', price: 24000, desc: 'Coupe sport, cocok untuk drift.',
    accel: 7.4, top: 214, grip: 1.05, handling: 1.08,
    shape: { len: 4.45, wid: 1.86, hgt: 0.5, clear: 0.17, nose: 1.15, tail: 0.4, cabLen: 2.15, cabOff: -0.35, cabH: 0.47, ws: 1.0, rs: 1.05, wr: 0.36 } },
  { id: 'bravado', name: 'Bravado V8', maker: 'Bravado', cls: 'C', price: 28000, desc: 'Muscle car bertenaga besar, raja drag.',
    accel: 8.3, top: 228, grip: 0.92, handling: 0.9,
    shape: { len: 4.85, wid: 1.98, hgt: 0.6, clear: 0.2, nose: 0.9, tail: 0.3, cabLen: 2.0, cabOff: -0.5, cabH: 0.48, ws: 0.9, rs: 1.05, wr: 0.37 } },
  { id: 'hayate', name: 'Hayate Type-Z', maker: 'Hayate', cls: 'B', price: 48000, desc: 'Sport coupe presisi tinggi.',
    accel: 8.7, top: 242, grip: 1.1, handling: 1.1,
    shape: { len: 4.5, wid: 1.92, hgt: 0.47, clear: 0.15, nose: 1.3, tail: 0.4, cabLen: 2.0, cabOff: -0.35, cabH: 0.44, ws: 1.05, rs: 0.9, wr: 0.37 } },
  { id: 'orion', name: 'Orion Turbo 4', maker: 'Orion', cls: 'B', price: 52000, desc: 'Sedan turbo 4WD, akselerasi brutal.',
    accel: 9.0, top: 246, grip: 1.06, handling: 1.0,
    shape: { len: 4.65, wid: 1.9, hgt: 0.55, clear: 0.18, nose: 1.05, tail: 0.45, cabLen: 2.4, cabOff: -0.2, cabH: 0.5, ws: 1.0, rs: 0.9, wr: 0.37 } },
  // model 3D Blender: models/orion-ts26.glb (shape = cadangan bila model gagal dimuat)
  { id: 'orion26', name: 'Orion TS-26', maker: 'Orion', cls: 'B', price: 62000, desc: 'Sedan sport 4 knalpot, lampu neon magenta.',
    accel: 9.3, top: 252, grip: 1.08, handling: 1.03,
    shape: { len: 4.73, wid: 1.94, hgt: 0.58, clear: 0.17, nose: 1.0, tail: 0.45, cabLen: 2.5, cabOff: -0.15, cabH: 0.55, ws: 1.0, rs: 0.9, wr: 0.35 } },
  { id: 'spectre', name: 'Spectre ZR', maker: 'Spectre', cls: 'A', price: 95000, desc: 'Supercar mesin tengah.',
    accel: 10.2, top: 278, grip: 1.16, handling: 1.1,
    shape: { len: 4.55, wid: 2.0, hgt: 0.4, clear: 0.13, nose: 1.6, tail: 0.35, cabLen: 1.9, cabOff: -0.3, cabH: 0.42, ws: 0.95, rs: 0.85, wr: 0.38 } },
  // model 3D Blender: models/arus-gt26.glb (shape = cadangan bila model gagal dimuat)
  { id: 'arus', name: 'Arus GT-26', maker: 'Arus', cls: 'A', price: 120000, desc: 'Supercar bersayap, neon cyan di roda & sayap.',
    accel: 10.6, top: 288, grip: 1.18, handling: 1.12,
    shape: { len: 4.64, wid: 1.98, hgt: 0.42, clear: 0.13, nose: 1.55, tail: 0.35, cabLen: 1.9, cabOff: -0.2, cabH: 0.45, ws: 0.95, rs: 0.85, wr: 0.36 } },
  { id: 'nebula', name: 'Nebula X-9', maker: 'Nebula', cls: 'S', price: 160000, desc: 'Hypercar puncak. Hanya untuk legenda.',
    accel: 11.2, top: 305, grip: 1.2, handling: 1.12,
    shape: { len: 4.75, wid: 2.04, hgt: 0.36, clear: 0.12, nose: 1.75, tail: 0.3, cabLen: 1.75, cabOff: -0.28, cabH: 0.4, ws: 0.9, rs: 0.75, wr: 0.39 } },
  // kendaraan lalu lintas (tidak dijual)
  { id: 'van', name: 'Van Kota', cls: 'T', price: 0, hidden: true, accel: 4.5, top: 140, grip: 0.85, handling: 0.8,
    shape: { len: 4.9, wid: 1.95, hgt: 0.9, clear: 0.3, nose: 0.4, tail: 0.1, cabLen: 3.9, cabOff: -0.4, cabH: 0.95, ws: 0.9, rs: 0.1, wr: 0.34 } },
  { id: 'bus', name: 'Bus Malam', cls: 'T', price: 0, hidden: true, accel: 3, top: 110, grip: 0.8, handling: 0.7,
    shape: { len: 8, wid: 2.4, hgt: 1.1, clear: 0.4, nose: 0.2, tail: 0.05, cabLen: 7.4, cabOff: -0.2, cabH: 1.4, ws: 0.3, rs: 0.05, wr: 0.48 } },
];
DATA.carById = (id) => DATA.CARS.find((c) => c.id === id);
DATA.CLASS_FACTOR = { E: 1, D: 1.3, C: 1.3, B: 1.7, A: 2.2, S: 3, T: 1 };

DATA.PARTS = {
  engine:     { name: 'Mesin',            desc: 'Akselerasi & top speed naik',        prices: [1500, 4500, 11000] },
  turbo:      { name: 'Turbo',            desc: 'Dorongan tenaga di putaran tinggi',  prices: [2000, 5500, 13000] },
  nitro:      { name: 'Nitrous (NOS)',    desc: 'Kapasitas & daya dorong nitro',      prices: [1200, 3500, 8000] },
  tires:      { name: 'Ban',              desc: 'Cengkeraman di tikungan',            prices: [800, 2500, 6000] },
  suspension: { name: 'Suspensi',         desc: 'Respons setir lebih tajam',          prices: [1000, 3000, 7000] },
  weight:     { name: 'Pengurangan Bobot',desc: 'Akselerasi & kelincahan',            prices: [900, 2800, 6500] },
  gearbox:    { name: 'Transmisi',        desc: 'Perpindahan gigi lebih cepat',       prices: [1100, 3200, 7500] },
};
DATA.PART_LEVELS = ['Standar', 'Jalanan', 'Sport', 'Ekstrem'];

DATA.STYLE = {
  paints: ['#e8173c', '#ff6a00', '#ffd400', '#7cff00', '#00e5a0', '#00c8ff', '#2a5bff', '#7a2cff', '#ff2bd6',
    '#f2f2f2', '#9aa3ad', '#2b2f36', '#0c0c10', '#6b3a1e', '#0d3b2e', '#4a0d1a'],
  finishes: [
    { id: 'gloss', name: 'Glossy', rough: 0.22, metal: 0.25 },
    { id: 'metallic', name: 'Metalik', rough: 0.3, metal: 0.75 },
    { id: 'pearl', name: 'Mutiara', rough: 0.15, metal: 0.5 },
    { id: 'matte', name: 'Doff (Matte)', rough: 0.85, metal: 0.05 },
    { id: 'chrome', name: 'Krom', rough: 0.06, metal: 1.0 },
  ],
  rims: ['#c9ced6', '#1a1a1a', '#d4a017', '#ff2bd6', '#00e5ff', '#e8173c', '#7cff00', '#ffffff'],
  glows: [null, '#00e5ff', '#ff2bd6', '#7a2cff', '#7cff00', '#ff6a00', '#ffd400', '#e8173c', '#ffffff'],
  spoilers: ['Tanpa', 'Lip', 'Ducktail', 'GT Wing', 'Twin Deck', 'Leher Angsa', 'Sayap Reli', 'Time Attack', 'Sirip Hiu', 'Sayap Aktif'],
  kits: ['Standar', 'Street Kit', 'Wide Body'],
  vinyls: ['Tanpa', 'Garis Balap', 'Petir', 'Lidah Api', 'Pecahan Kaca', 'Nomor Balap', 'Gelombang'],
  strips: ['Tanpa', 'Garis Ganda', 'Garis Tunggal', 'Garis Samping Kiri', 'Garis Balap + Pin', 'Strip Pintu', 'Panah Kap', 'Sayatan Samping', 'Kotak Catur', 'Dua Warna', 'Gradasi Belakang', 'Loreng'],
  tints: ['Bening', 'Ringan', 'Gelap', 'Hitam Pekat'],
  prices: { paint: 400, finish: 600, rim: 500, glow: 1500, spoiler: [0, 700, 1100, 1900, 2400, 3800, 2900, 5200, 1500, 6500], strip: [0, 700, 700, 700, 900, 700, 900, 900, 1100, 1200, 1200, 1400], stripColor: 300, kit: [0, 2200, 4200], vinyl: 1000, vinylColor: 300, tint: 300, livery: 1500 },
};

DATA.defaultStyle = (paint) => ({
  paint: paint || '#e8173c', finish: 'gloss', rim: '#c9ced6', glow: null,
  spoiler: 0, kit: 0, vinyl: 0, vinylColor: '#ffffff', strip: 0, stripColor: '#ffffff', tint: 1,
});

DATA.newCarEntry = (model, paint) => ({
  uid: U.uid(), model,
  up: { engine: 0, turbo: 0, nitro: 0, tires: 0, suspension: 0, weight: 0, gearbox: 0 },
  style: DATA.defaultStyle(paint),
});

DATA.partPrice = (carEntry, part, level) => {
  const car = DATA.carById(carEntry.model);
  return Math.round(DATA.PARTS[part].prices[level - 1] * (DATA.CLASS_FACTOR[car.cls] || 1) / 50) * 50;
};

// Aerodinamika [daya tekan, hambatan udara]. Daya tekan menambah cengkeraman saat ngebut, hambatan mengurangi top speed.
DATA.AERO = {
  spoiler: [[0, 0], [1.5, 0.5], [2.5, 1], [5, 2.5], [6.5, 4], [6, 2.5], [5.5, 3.5], [10, 6], [2, 0.3], [5.5, 1.2]],
  kit: [[0, 0], [1, 0.2], [2, 0.9]],
  bawaan: { arus: [3.5, 1.5], orion26: [1.5, 0.5] }, // mobil yang sudah bersayap dari desainnya
};
DATA.aero = (entry) => {
  const s = entry.style || {}, k = DATA.AERO.kit[s.kit || 0] || [0, 0];
  const w = s.spoiler ? DATA.AERO.spoiler[s.spoiler] || [0, 0] : DATA.AERO.bawaan[entry.model] || [0, 0];
  return { df: w[0] + k[0], drag: w[1] + k[1], aktif: s.spoiler === 9 };
};

// Statistik akhir mobil setelah upgrade
DATA.computeStats = (entry) => {
  const c = DATA.carById(entry.model);
  const u = entry.up || {};
  const L = (k) => u[k] || 0;
  const st = {
    accel: c.accel * (1 + 0.12 * L('engine') + 0.08 * L('turbo') + 0.05 * L('weight')),
    top: (c.top / 3.6) * (1 + 0.04 * L('engine') + 0.03 * L('turbo') + 0.025 * L('gearbox')),
    grip: c.grip * (1 + 0.08 * L('tires') + 0.03 * L('suspension')),
    steer: c.handling * (1 + 0.07 * L('suspension') + 0.03 * L('weight')),
    nitroCap: 3.2 * (1 + 0.35 * L('nitro')),
    nitroPow: 5.5 * (1 + 0.12 * L('nitro')),
    shiftTime: 0.34 - 0.07 * L('gearbox'),
    gears: 6,
  };
  const ae = DATA.aero(entry);
  st.df = ae.df; st.drag = ae.drag; st.aeroAktif = ae.aktif;
  st.top *= 1 - st.drag * 0.005;
  st.rating = {
    accel: U.clamp(((st.accel - 4) / 10) * 10, 0.5, 10),
    top: U.clamp(((st.top * 3.6 - 120) / 220) * 10, 0.5, 10),
    handling: U.clamp(((st.grip * (1 + st.df * 0.006) * st.steer - 0.75) / 0.9) * 10, 0.5, 10),
    aero: U.clamp(st.df / 1.2, 0, 10),
    nitro: U.clamp((st.nitroCap * st.nitroPow) / 6, 0.5, 10),
  };
  st.overall = (st.rating.accel + st.rating.top + st.rating.handling + st.rating.nitro) / 4;
  return st;
};

DATA.sellPrice = (entry) => {
  const c = DATA.carById(entry.model);
  let v = c.price * 0.55;
  Object.keys(entry.up || {}).forEach((p) => {
    for (let l = 1; l <= entry.up[p]; l++) v += DATA.partPrice(entry, p, l) * 0.4;
  });
  return Math.round(v / 50) * 50;
};

/* ---------------- EVENT BALAP -----------------
   Diisi MalangWorld._events(): ev.path = titik rapat di sepanjang jalan asli */
DATA.EVENTS = [];
DATA.eventById = (id) => DATA.EVENTS.find((e) => e.id === id);
// titik awal & titik kedua event (koordinat dunia)
DATA.evPoints = (ev) => [ev.path[0], ev.path[3] || ev.path[1]].map((p) => ({ x: p[0], z: p[1] }));
DATA.TIER = {
  1: { money: [2500, 1200, 600], rep: [120, 60, 30], skill: 0.84, kelas: 'E - D', cars: ['pixel', 'vespera', 'rondo'], rakyat: ['semut', 'lawas', 'kubus', 'griya', 'rimba', 'klasik'], up: [0, 0] }, // rakyat = lawan bila pemain memakai kelas E
  2: { money: [5000, 2500, 1200], rep: [220, 110, 50], skill: 0.9, kelas: 'D - C', cars: ['kitsune', 'bravado', 'vespera', 'rondo'], up: [0, 1] },
  3: { money: [9000, 4500, 2200], rep: [360, 180, 80], skill: 0.96, kelas: 'B', cars: ['hayate', 'orion', 'orion26', 'bravado', 'kitsune'], up: [1, 2] },
  4: { money: [22000, 10000, 4500], rep: [900, 400, 200], skill: 0.97, kelas: 'A - S', cars: ['spectre', 'arus', 'orion26', 'hayate'], up: [1, 2] },
};
DATA.TYPE_INFO = {
  circuit: { name: 'Sirkuit', color: '#ffb000', icon: '⟳' },
  sprint: { name: 'Sprint', color: '#00e5ff', icon: '➜' },
  drift: { name: 'Drift', color: '#ff2bd6', icon: '∿' },
  drag: { name: 'Drag', color: '#7cff00', icon: '⇉' },
};
DATA.RIVALS = ['Raka "Kilat"', 'Sinta Neon', 'Bayu Turbo', 'Dewi Drift', 'Joko Nitro', 'Maya Vortex', 'Rio Blaze',
  'Nadia Ghost', 'Tono Malam', 'Laras Kobra', 'Dimas Shift', 'Kirana Voltase'];

// Mobil di layar awal = mobil pinjaman pemain baru: dipakai untuk 1 balapan, lalu kembali ke showroom.
// Hadiah balapan pertama ditambah bonus kontrak supaya di posisi berapa pun cukup untuk membeli mobil kelas E.
DATA.BONUS_KONTRAK = 6000;
DATA.defaultCarEntry = () => {
  const e = DATA.newCarEntry('hayate', '#ff2bd6');
  Object.assign(e.style, { glow: '#00e5ff', spoiler: 3, kit: 1, vinyl: 2, finish: 'pearl' });
  e.pinjam = true; // e.habis = true setelah balapan pertama selesai
  return e;
};
DATA.pinjaman = (d) => (d && d.cars.find((c) => c.pinjam)) || null;
DATA.wajibBeli = (d) => !!(DATA.pinjaman(d) || {}).habis;
