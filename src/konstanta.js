export const STAF = ['petugas', 'pengelola', 'admin'];
export const PENGELOLA = ['pengelola', 'admin'];

export const LABEL = {
  peran: { mahasiswa: 'Mahasiswa', dosen: 'Dosen', staf: 'Staf', petugas: 'Petugas kebersihan', pengelola: 'Pengelola', admin: 'Admin' },
  kondisi: { baik: 'Baik', rusak: 'Rusak', bocor: 'Bocor', hilang: 'Hilang' },
  masalah: { penuh: 'Penuh', rusak: 'Rusak', berserakan: 'Sampah berserakan', salah_pilah: 'Salah pilah', lainnya: 'Lainnya' },
  status: { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' },
  kategori: { organik: 'Organik', anorganik: 'Anorganik', kertas: 'Kertas', plastik: 'Plastik', b3: 'B3', residu: 'Residu' },
  jenisTempat: { terbuka: 'Terbuka', tertutup: 'Tertutup', terpilah: 'Terpilah' },
  jenisLokasi: { gedung_kuliah: 'Gedung kuliah', kantor: 'Kantor', perpustakaan: 'Perpustakaan', kantin: 'Kantin', asrama: 'Asrama', masjid: 'Masjid', taman: 'Taman', lainnya: 'Lainnya' }
};

// Laporan yang sudah tidak perlu ditindaklanjuti
export const STATUS_TUTUP = ['selesai', 'ditolak'];

export const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export const formatWaktu = (iso) =>
  iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
