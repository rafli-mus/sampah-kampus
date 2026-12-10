import Dexie from 'dexie';
export const db = new Dexie('sampah_kampus');

// Kolom `sinkron`: 0 = belum terkirim, 1 = sudah (IndexedDB tidak bisa mengindeks boolean).
db.version(1).stores({
  zona: 'id',
  lokasi: 'id, kode, zona_id',
  tempat_sampah: 'id, &kode_qr, lokasi_id',
  jadwal_angkut: 'id, hari',
  pengumuman: 'id, created_at',
  inspeksi: 'id, tempat_sampah_id, waktu, sinkron',
  inspeksi_terakhir: 'tempat_sampah_id',
  laporan: 'id, pelapor_id, status, waktu, sinkron',
  survei_lokasi: 'id, lokasi_id, waktu, sinkron',
  timbulan_sampah: 'id, lokasi_id, tanggal, sinkron'
});

// v2: foto laporan yang menunggu diunggah (id = id laporan).
db.version(2).stores({ foto_antrean: 'id' });

export const TABEL_ANTREAN = ['inspeksi', 'laporan', 'survei_lokasi', 'timbulan_sampah'];
