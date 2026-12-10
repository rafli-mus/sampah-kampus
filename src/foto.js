// Foto laporan: dikecilkan di perangkat, disimpan offline, lalu diunggah saat sinkron.
import { supabase } from './supabase';
import { db } from './db';

export const BUCKET_FOTO = 'foto-laporan';
const SISI_MAKS = 1280;
const MUTU = 0.72;

// Jalur file di bucket. Folder pertama wajib id pelapor (dicek RLS storage).
export const jalurFoto = (pelaporId, laporanId) => `${pelaporId}/${laporanId}.jpg`;

// Ukuran baru agar sisi terpanjang tidak lebih dari `maks`, rasio tetap.
export function ukuranKecil(lebar, tinggi, maks = SISI_MAKS) {
  const skala = Math.min(1, maks / Math.max(lebar, tinggi));
  return { lebar: Math.round(lebar * skala), tinggi: Math.round(tinggi * skala) };
}

// Ubah file foto kamera (bisa 5-10 MB) menjadi JPEG ±200 KB.
export async function kecilkanFoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
  const gambar = await bukaGambar(file);
  const { lebar, tinggi } = ukuranKecil(gambar.width, gambar.height);
  const kanvas = document.createElement('canvas');
  kanvas.width = lebar;
  kanvas.height = tinggi;
  kanvas.getContext('2d').drawImage(gambar, 0, 0, lebar, tinggi);
  gambar.close?.();
  const blob = await new Promise((ok) => kanvas.toBlob(ok, 'image/jpeg', MUTU));
  if (!blob) throw new Error('Foto tidak dapat diproses.');
  return blob;
}

// createImageBitmap (cepat, mengikuti rotasi EXIF); cadangan <img> untuk browser lama.
async function bukaGambar(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } catch {
      throw new Error('Format foto tidak didukung. Gunakan JPG atau PNG.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export async function simpanFotoAntrean(laporanId, jalur, blob) {
  await db.foto_antrean.put({ id: laporanId, jalur, blob });
}

// Unggah semua foto yang menunggu. Dipanggil sebelum laporan dikirim.
// Mengembalikan id laporan yang fotonya belum terunggah: laporan itu ditahan dulu
// agar di server tidak ada laporan yang menunjuk foto yang belum ada.
export async function unggahFotoAntrean() {
  const tertahan = new Set();
  let galat = null;
  for (const f of await db.foto_antrean.toArray()) {
    const { error } = await supabase.storage.from(BUCKET_FOTO)
      .upload(f.jalur, f.blob, { contentType: 'image/jpeg', upsert: false });
    // "Sudah ada" = terunggah pada percobaan sebelumnya
    if (error && !/exists|duplicate/i.test(error.message)) {
      tertahan.add(f.id);
      galat = galat || 'Gagal mengunggah foto: ' + error.message;
      continue;
    }
    await db.foto_antrean.delete(f.id);
  }
  return { tertahan, galat };
}

// Alamat foto untuk ditampilkan: dari antrean lokal bila belum terunggah, atau tautan sementara dari server.
export async function alamatFoto(laporanId, jalur) {
  const lokal = await db.foto_antrean.get(laporanId);
  if (lokal) return { url: URL.createObjectURL(lokal.blob), lokal: true };
  if (!navigator.onLine) throw new Error('Butuh koneksi internet untuk melihat foto.');
  const { data, error } = await supabase.storage.from(BUCKET_FOTO).createSignedUrl(jalur, 3600);
  if (error) throw new Error('Foto tidak dapat dibuka: ' + error.message);
  return { url: data.signedUrl, lokal: false };
}
