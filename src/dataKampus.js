// Data rujukan kampus yang dikelola pengelola/admin: lokasi, tempat sampah, jadwal angkut, pengumuman.
// Semua perubahan langsung ke server (butuh internet), lalu data di perangkat disinkronkan ulang.
import { supabase } from './supabase';
import { sinkronkan } from './sinkron';

export const TABEL_KAMPUS = ['lokasi', 'tempat_sampah', 'jadwal_angkut', 'pengumuman'];

// Definisi isian formulir per tabel. tipe: teks | kode | angka | bulat | pilih | rujukan | hari | jam | ya_tidak | paragraf
export const ISIAN = {
  lokasi: [
    { kunci: 'kode', label: 'Kode lokasi', tipe: 'kode', wajib: true, contoh: 'KANTIN-01' },
    { kunci: 'nama', label: 'Nama lokasi', tipe: 'teks', wajib: true, contoh: 'Kantin utama' },
    { kunci: 'jenis', label: 'Jenis', tipe: 'pilih', pilihan: 'jenisLokasi', wajib: true },
    { kunci: 'zona_id', label: 'Zona', tipe: 'rujukan', tabel: 'zona' },
    { kunci: 'latitude', label: 'Latitude', tipe: 'angka', contoh: '-8.4321' },
    { kunci: 'longitude', label: 'Longitude', tipe: 'angka', contoh: '114.1234' },
    { kunci: 'jumlah_pengguna', label: 'Perkiraan pengguna per hari', tipe: 'bulat' }
  ],
  tempat_sampah: [
    { kunci: 'kode_qr', label: 'Kode QR', tipe: 'kode', wajib: true, contoh: 'KAMPUS-KANTIN-01-001' },
    { kunci: 'lokasi_id', label: 'Lokasi', tipe: 'rujukan', tabel: 'lokasi', wajib: true },
    { kunci: 'jenis', label: 'Jenis', tipe: 'pilih', pilihan: 'jenisTempat', wajib: true },
    { kunci: 'kategori', label: 'Kategori (bila terpilah)', tipe: 'pilih', pilihan: 'kategori' },
    { kunci: 'posisi', label: 'Posisi pemasangan / stiker', tipe: 'teks', contoh: 'Samping tangga lantai 2' },
    { kunci: 'kapasitas_liter', label: 'Kapasitas (liter)', tipe: 'bulat' },
    { kunci: 'berlabel', label: 'Sudah berlabel', tipe: 'ya_tidak' }
  ],
  jadwal_angkut: [
    { kunci: 'hari', label: 'Hari', tipe: 'hari', wajib: true },
    { kunci: 'jam', label: 'Jam', tipe: 'jam', wajib: true },
    { kunci: 'lokasi_id', label: 'Lokasi', tipe: 'rujukan', tabel: 'lokasi' },
    { kunci: 'zona_id', label: 'Zona', tipe: 'rujukan', tabel: 'zona' },
    { kunci: 'keterangan', label: 'Keterangan', tipe: 'teks', contoh: 'Pengangkutan area akademik' }
  ],
  pengumuman: [
    { kunci: 'judul', label: 'Judul', tipe: 'teks', wajib: true },
    { kunci: 'isi', label: 'Isi pengumuman', tipe: 'paragraf', wajib: true }
  ]
};

// Ubah nilai formulir (string) menjadi baris siap kirim.
export function siapkanBaris(tabel, nilai) {
  const baris = nilai.id ? { id: nilai.id } : {};
  for (const f of ISIAN[tabel]) {
    const v = nilai[f.kunci];
    const teks = typeof v === 'string' ? v.trim() : v;
    if (f.tipe === 'ya_tidak') baris[f.kunci] = Boolean(v);
    else if (teks === '' || teks === undefined || teks === null) baris[f.kunci] = null;
    else if (f.tipe === 'angka') baris[f.kunci] = Number(teks);
    else if (f.tipe === 'bulat' || f.tipe === 'hari') baris[f.kunci] = Math.round(Number(teks));
    else if (f.tipe === 'kode') baris[f.kunci] = teks.toUpperCase();
    else baris[f.kunci] = teks;
  }
  return baris;
}

// Kode QR berikutnya untuk lokasi: KAMPUS-<kode lokasi>-001, -002, ...
// `terpakai`: kode_qr yang sudah ada. Bila bentrok dengan baris terhapus, server menolak dan admin bisa mengganti kode.
export function kodeQRBerikutnya(kodeLokasi, terpakai) {
  const awalan = `KAMPUS-${String(kodeLokasi).trim().toUpperCase()}-`;
  const ada = new Set(terpakai.map((k) => String(k).toUpperCase()));
  let n = 1;
  for (const k of ada) {
    if (!k.startsWith(awalan)) continue;
    const angka = Number(k.slice(awalan.length));
    if (Number.isInteger(angka) && angka >= n) n = angka + 1;
  }
  return awalan + String(n).padStart(3, '0');
}

function periksaOnline() {
  if (!navigator.onLine) throw new Error('Butuh koneksi internet untuk mengubah data kampus.');
}

const terjemah = (e) => {
  if (/duplicate key/i.test(e.message)) return new Error('Kode sudah dipakai. Gunakan kode lain.');
  if (/row-level security|permission/i.test(e.message)) return new Error('Anda tidak punya izin mengubah data ini.');
  return new Error(e.message);
};

export async function muat(tabel) {
  const urut = tabel === 'pengumuman' ? ['created_at', false] : tabel === 'jadwal_angkut' ? ['hari', true] : [tabel === 'tempat_sampah' ? 'kode_qr' : 'nama', true];
  const { data, error } = await supabase.from(tabel).select('*').is('deleted_at', null).order(urut[0], { ascending: urut[1] });
  if (error) throw terjemah(error);
  return data;
}

export async function simpan(tabel, nilai) {
  periksaOnline();
  const baris = siapkanBaris(tabel, nilai);
  const { error } = baris.id
    ? await supabase.from(tabel).update(baris).eq('id', baris.id)
    : await supabase.from(tabel).insert(baris);
  if (error) throw terjemah(error);
  sinkronkan(); // perbarui salinan di perangkat (dipakai pindai QR offline)
}

// Hapus lunak: baris tetap ada untuk riwayat, hanya disembunyikan.
export async function hapus(tabel, id) {
  periksaOnline();
  const { error } = await supabase.from(tabel).update({ deleted_at: new Date().toISOString() }).eq('id', id);
  if (error) throw terjemah(error);
  sinkronkan();
}
