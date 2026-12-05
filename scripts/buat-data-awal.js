// Menghasilkan supabase/data_awal.sql dari src/dataContoh.js
// Jalankan: node scripts/buat-data-awal.js
import fs from 'fs';
import { ZONA, LOKASI, TEMPAT_SAMPAH, JADWAL_ANGKUT, PENGUMUMAN } from '../src/dataContoh.js';

const nilai = (v) => v === null || v === undefined ? 'null'
  : typeof v === 'number' || typeof v === 'boolean' ? String(v)
  : "'" + String(v).replace(/'/g, "''") + "'";

function insert(tabel, baris, kolom) {
  const isi = baris.map((b) => '  (' + kolom.map((k) => nilai(b[k])).join(', ') + ')').join(',\n');
  return `insert into ${tabel} (${kolom.join(', ')}) values\n${isi}\non conflict (id) do nothing;\n`;
}

const sql = [
  '-- Data awal contoh (hasil scripts/buat-data-awal.js). Ganti dengan data UIMSYA yang sebenarnya.',
  '-- Jalankan SETELAH skema_database_kampus.sql dan keamanan_rls.sql.\n',
  insert('zona', ZONA.filter((z) => !z.induk_id), ['id', 'nama', 'tipe', 'induk_id']),
  insert('zona', ZONA.filter((z) => z.induk_id), ['id', 'nama', 'tipe', 'induk_id']),
  insert('lokasi', LOKASI, ['id', 'kode', 'nama', 'jenis', 'zona_id', 'latitude', 'longitude', 'jumlah_pengguna']),
  insert('tempat_sampah', TEMPAT_SAMPAH, ['id', 'kode_qr', 'lokasi_id', 'jenis', 'kategori', 'berlabel', 'kapasitas_liter']),
  insert('jadwal_angkut', JADWAL_ANGKUT, ['id', 'zona_id', 'lokasi_id', 'hari', 'jam', 'keterangan']),
  insert('pengumuman', PENGUMUMAN, ['id', 'judul', 'isi'])
].join('\n');

fs.writeFileSync(new URL('../supabase/data_awal.sql', import.meta.url), sql);
console.log('supabase/data_awal.sql dibuat');
