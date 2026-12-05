// Data contoh untuk uji coba. Dipakai oleh mode demo dan oleh
// scripts/buat-data-awal.js untuk menghasilkan supabase/data_awal.sql.
// GANTI dengan data lokasi dan koordinat UIMSYA yang sebenarnya.

export const ZONA = [
  { id: '11111111-1111-4111-8111-111111111111', nama: 'Kampus UIMSYA', tipe: 'kampus', induk_id: null },
  { id: '11111111-1111-4111-8111-111111111112', nama: 'Area Akademik', tipe: 'area', induk_id: '11111111-1111-4111-8111-111111111111' },
  { id: '11111111-1111-4111-8111-111111111113', nama: 'Area Umum', tipe: 'area', induk_id: '11111111-1111-4111-8111-111111111111' }
];

// Koordinat pusat contoh; sesuaikan dengan lokasi kampus.
const LAT = -7.1700, LNG = 112.4000;

export const LOKASI = [
  ['22222222-2222-4222-8222-222222222201', 'KANTIN-01', 'Kantin Utama', 'kantin', 2, 150, 0.0004, 0.0006],
  ['22222222-2222-4222-8222-222222222202', 'GDG-A', 'Gedung Kuliah A', 'gedung_kuliah', 1, 300, 0.0010, -0.0004],
  ['22222222-2222-4222-8222-222222222203', 'GDG-B', 'Gedung Kuliah B', 'gedung_kuliah', 1, 250, 0.0014, 0.0002],
  ['22222222-2222-4222-8222-222222222204', 'PERPUS', 'Perpustakaan', 'perpustakaan', 1, 120, 0.0002, -0.0010],
  ['22222222-2222-4222-8222-222222222205', 'REKTORAT', 'Gedung Rektorat', 'kantor', 2, 60, -0.0006, 0.0000],
  ['22222222-2222-4222-8222-222222222206', 'MASJID', 'Masjid Kampus', 'masjid', 2, 200, -0.0010, 0.0010],
  ['22222222-2222-4222-8222-222222222207', 'ASRAMA-PA', 'Asrama Putra', 'asrama', 2, 180, -0.0016, -0.0008],
  ['22222222-2222-4222-8222-222222222208', 'TAMAN', 'Taman Tengah', 'taman', 2, 80, 0.0000, 0.0000]
].map(([id, kode, nama, jenis, z, jumlah, dLat, dLng]) => ({
  id, kode, nama, jenis,
  zona_id: ZONA[z].id,
  latitude: +(LAT + dLat).toFixed(6),
  longitude: +(LNG + dLng).toFixed(6),
  jumlah_pengguna: jumlah
}));

// Tempat sampah: [indeks lokasi, nomor, jenis, kategori, berlabel]
const DAFTAR_TEMPAT = [
  [0, 1, 'terpilah', 'organik', true], [0, 2, 'terpilah', 'anorganik', true], [0, 3, 'terpilah', 'residu', true],
  [1, 1, 'terbuka', null, false], [1, 2, 'terpilah', 'kertas', true],
  [2, 1, 'tertutup', null, false], [2, 2, 'terpilah', 'plastik', false],
  [3, 1, 'terpilah', 'kertas', true],
  [4, 1, 'tertutup', null, true],
  [5, 1, 'terbuka', null, false], [5, 2, 'terpilah', 'organik', true],
  [6, 1, 'terbuka', null, false], [6, 2, 'terbuka', null, false],
  [7, 1, 'terpilah', 'organik', true], [7, 2, 'terpilah', 'anorganik', true]
];

export const TEMPAT_SAMPAH = DAFTAR_TEMPAT.map(([li, no, jenis, kategori, berlabel], i) => ({
  id: '33333333-3333-4333-8333-' + String(i + 1).padStart(12, '0'),
  kode_qr: 'KAMPUS-' + LOKASI[li].kode + '-' + String(no).padStart(3, '0'),
  lokasi_id: LOKASI[li].id,
  jenis, kategori, berlabel,
  kapasitas_liter: jenis === 'terbuka' ? 60 : 120
}));

export const JADWAL_ANGKUT = [
  { id: '44444444-4444-4444-8444-000000000001', zona_id: ZONA[1].id, lokasi_id: null, hari: 1, jam: '07:00', keterangan: 'Pengangkutan area akademik' },
  { id: '44444444-4444-4444-8444-000000000002', zona_id: ZONA[1].id, lokasi_id: null, hari: 4, jam: '07:00', keterangan: 'Pengangkutan area akademik' },
  { id: '44444444-4444-4444-8444-000000000003', zona_id: ZONA[2].id, lokasi_id: null, hari: 2, jam: '06:30', keterangan: 'Pengangkutan kantin & asrama' },
  { id: '44444444-4444-4444-8444-000000000004', zona_id: ZONA[2].id, lokasi_id: null, hari: 5, jam: '06:30', keterangan: 'Pengangkutan kantin & asrama' }
];

export const PENGUMUMAN = [
  { id: '55555555-5555-4555-8555-000000000001', judul: 'Selamat datang!', isi: 'Pindai QR di tempat sampah untuk melapor bila penuh, rusak, atau sampah berserakan.', created_at: '2026-12-01T08:00:00Z' }
];
