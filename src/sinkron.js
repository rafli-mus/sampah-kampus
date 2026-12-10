import { supabase } from './supabase';
import { db, TABEL_ANTREAN } from './db';
import { STAF } from './konstanta';
import { profilLokal } from './auth';
import { unggahFotoAntrean } from './foto';

// ---------- Status sinkron yang bisa dipantau komponen ----------
let status = { online: navigator.onLine, tertunda: 0, berjalan: false, terakhir: null, galat: null };
const pendengar = new Set();

export function pantauStatus(fn) {
  pendengar.add(fn);
  fn(status);
  return () => pendengar.delete(fn);
}

function setStatus(ubah) {
  status = { ...status, ...ubah };
  pendengar.forEach((fn) => fn(status));
}

export async function hitungTertunda() {
  let n = 0;
  for (const t of TABEL_ANTREAN) n += await db[t].where('sinkron').equals(0).count();
  setStatus({ tertunda: n });
  return n;
}

// ---------- Tulis lokal dulu ----------
export async function simpanLokal(tabel, baris) {
  const data = { id: crypto.randomUUID(), ...baris, sinkron: 0 };
  await db[tabel].add(data);
  await hitungTertunda();
  sinkronkan(); // coba kirim langsung bila online
  return data;
}

// ---------- Kirim antrean ----------
async function kirimAntrean() {
  // Foto dulu: laporan baru dikirim setelah fotonya ada di server
  const { tertahan, galat } = await unggahFotoAntrean();
  for (const tabel of TABEL_ANTREAN) {
    const belum = (await db[tabel].where('sinkron').equals(0).toArray())
      .filter((b) => tabel !== 'laporan' || !tertahan.has(b.id));
    if (belum.length === 0) continue;
    // Buang kolom khusus lokal sebelum dikirim
    const kirim = belum.map(({ sinkron, ...baris }) => baris);
    // ignoreDuplicates = ON CONFLICT DO NOTHING: kirim ulang tidak menggandakan data
    // dan tidak butuh izin UPDATE (penting untuk laporan mahasiswa).
    const { error } = await supabase.from(tabel).upsert(kirim, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error('Gagal mengirim ' + tabel + ': ' + error.message);
    await db[tabel].where('id').anyOf(belum.map((b) => b.id)).modify({ sinkron: 1 });
  }
  if (galat) throw new Error(galat);
}

// ---------- Unduh data rujukan agar pindai QR jalan tanpa internet ----------
async function unduh(tabel, kueri) {
  const { data, error } = await kueri;
  if (error) throw new Error('Gagal mengunduh ' + tabel + ': ' + error.message);
  return data || [];
}

async function unduhRujukan() {
  const aktif = (t) => supabase.from(t).select('*').is('deleted_at', null);
  const [zona, lokasi, tempat, jadwal, pengumuman] = await Promise.all([
    unduh('zona', aktif('zona')),
    unduh('lokasi', aktif('lokasi')),
    unduh('tempat_sampah', aktif('tempat_sampah')),
    unduh('jadwal_angkut', aktif('jadwal_angkut')),
    unduh('pengumuman', aktif('pengumuman').order('created_at', { ascending: false }).limit(20))
  ]);
  await db.transaction('rw', db.zona, db.lokasi, db.tempat_sampah, db.jadwal_angkut, db.pengumuman, async () => {
    // Ganti seluruh isi agar data yang dihapus di server ikut hilang di perangkat
    await db.zona.clear(); await db.zona.bulkPut(zona);
    await db.lokasi.clear(); await db.lokasi.bulkPut(lokasi);
    await db.tempat_sampah.clear(); await db.tempat_sampah.bulkPut(tempat);
    await db.jadwal_angkut.clear(); await db.jadwal_angkut.bulkPut(jadwal);
    await db.pengumuman.clear(); await db.pengumuman.bulkPut(pengumuman);
  });

  // Laporan: RLS otomatis membatasi (mahasiswa hanya miliknya, staf semua)
  const laporan = await unduh('laporan', aktif('laporan').order('waktu', { ascending: false }).limit(200));
  await db.laporan.bulkPut(laporan.map((l) => ({ ...l, sinkron: 1 })));

  if (STAF.includes(profilLokal()?.peran)) {
    const terakhir = await unduh('inspeksi_terbaru', supabase.from('inspeksi_terbaru').select('*'));
    await db.inspeksi_terakhir.clear();
    await db.inspeksi_terakhir.bulkPut(terakhir);
  }
}

let sedangJalan = null;

export function sinkronkan() {
  if (!navigator.onLine) { hitungTertunda(); return Promise.resolve(); }
  if (sedangJalan) return sedangJalan;
  setStatus({ berjalan: true, galat: null });
  sedangJalan = (async () => {
    try {
      await kirimAntrean();
      await unduhRujukan();
      setStatus({ terakhir: new Date().toISOString() });
    } catch (e) {
      console.warn(e);
      setStatus({ galat: e.message });
    } finally {
      await hitungTertunda();
      setStatus({ berjalan: false });
      sedangJalan = null;
    }
  })();
  return sedangJalan;
}

let sudahAktif = false;

// Panggil sekali setelah pengguna masuk.
export async function aktifkanSinkronOtomatis() {
  if (sudahAktif) return sinkronkan();
  sudahAktif = true;
  window.addEventListener('online', () => { setStatus({ online: true }); sinkronkan(); });
  window.addEventListener('offline', () => setStatus({ online: false }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkronkan(); });
  setInterval(sinkronkan, 5 * 60 * 1000);
  return sinkronkan();
}
