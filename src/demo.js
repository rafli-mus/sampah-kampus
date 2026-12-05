// Isi data contoh untuk MODE DEMO (tanpa Supabase) agar semua fitur bisa dicoba.
import { db } from './db';
import { ZONA, LOKASI, TEMPAT_SAMPAH, JADWAL_ANGKUT, PENGUMUMAN } from './dataContoh';

// Angka acak yang selalu sama setiap kali dibuat
function acak(benih) {
  let s = benih;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

const PETUGAS_DEMO = '00000000-0000-4000-8000-000000000002';

export async function isiDataDemo() {
  if (await db.lokasi.count() > 0) return;
  const r = acak(42);
  const sekarang = Date.now();
  const HARI_MS = 86400000;

  const inspeksi = [];
  for (const t of TEMPAT_SAMPAH) {
    for (let h = 42; h >= 0; h -= 3 + Math.floor(r() * 3)) {
      const x = r();
      inspeksi.push({
        id: crypto.randomUUID(), tempat_sampah_id: t.id, petugas_id: PETUGAS_DEMO,
        waktu: new Date(sekarang - h * HARI_MS - r() * 8 * 3600000).toISOString(),
        tingkat_isi_persen: Math.round(20 + r() * 80),
        kondisi: x < 0.75 ? 'baik' : x < 0.88 ? 'rusak' : x < 0.96 ? 'bocor' : 'hilang',
        salah_pilah: t.jenis === 'terpilah' && r() < 0.3, catatan: '', sinkron: 1
      });
    }
  }

  const BOBOT = { kantin: 1.8, asrama: 1.4, masjid: 0.7, gedung_kuliah: 1, perpustakaan: 0.5, kantor: 0.4, taman: 0.6 };
  const timbulan = [];
  for (const l of LOKASI) {
    for (let minggu = 6; minggu >= 0; minggu--) {
      const tanggal = new Date(sekarang - minggu * 7 * HARI_MS).toISOString().slice(0, 10);
      for (const [kategori, dasar] of [['organik', 12], ['anorganik', 6], ['kertas', 4], ['plastik', 5], ['residu', 3]]) {
        timbulan.push({
          id: crypto.randomUUID(), lokasi_id: l.id, petugas_id: PETUGAS_DEMO, tanggal, kategori,
          berat_kg: +(dasar * (BOBOT[l.jenis] || 1) * (0.7 + r() * 0.6) * (1 - minggu * 0.02)).toFixed(1),
          sinkron: 1
        });
      }
    }
  }

  const survei = LOKASI.map((l) => {
    const unit = TEMPAT_SAMPAH.filter((t) => t.lokasi_id === l.id);
    return {
      id: crypto.randomUUID(), lokasi_id: l.id, petugas_id: PETUGAS_DEMO,
      waktu: new Date(sekarang - 40 * HARI_MS).toISOString(),
      ada_tempat_sampah: unit.length > 0, jumlah_unit: unit.length,
      terpilah: unit.some((t) => t.jenis === 'terpilah'), berlabel: unit.some((t) => t.berlabel),
      catatan: '', sinkron: 1
    };
  });

  const masalah = ['penuh', 'berserakan', 'rusak', 'salah_pilah', 'penuh', 'penuh'];
  const laporan = Array.from({ length: 9 }, (_, i) => {
    const t = TEMPAT_SAMPAH[Math.floor(r() * TEMPAT_SAMPAH.length)];
    return {
      id: crypto.randomUUID(), tempat_sampah_id: t.id, lokasi_id: t.lokasi_id,
      pelapor_id: '00000000-0000-4000-8000-000000000003',
      waktu: new Date(sekarang - (20 - i * 2) * HARI_MS).toISOString(),
      jenis_masalah: masalah[i % masalah.length], catatan: 'Contoh laporan mahasiswa',
      status: i < 5 ? 'selesai' : i < 7 ? 'diproses' : 'baru',
      selesai_pada: i < 5 ? new Date(sekarang - (20 - i * 2) * HARI_MS + (4 + r() * 40) * 3600000).toISOString() : null,
      sinkron: 1
    };
  });

  await db.transaction('rw', db.tables, async () => {
    await db.zona.bulkPut(ZONA);
    await db.lokasi.bulkPut(LOKASI);
    await db.tempat_sampah.bulkPut(TEMPAT_SAMPAH);
    await db.jadwal_angkut.bulkPut(JADWAL_ANGKUT);
    await db.pengumuman.bulkPut(PENGUMUMAN);
    await db.inspeksi.bulkPut(inspeksi);
    await db.timbulan_sampah.bulkPut(timbulan);
    await db.survei_lokasi.bulkPut(survei);
    await db.laporan.bulkPut(laporan);
  });
}
