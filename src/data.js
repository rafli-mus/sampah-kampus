import { supabase } from './supabase';
import { db } from './db';

export async function cariTempatByKode(kode) {
  const k = kode.trim().toUpperCase();
  const tempat = await db.tempat_sampah.where('kode_qr').equals(k).first();
  if (!tempat) return null;
  const lokasi = await db.lokasi.get(tempat.lokasi_id);
  return { ...tempat, lokasi };
}

// Inspeksi terakhir: bandingkan data lokal (termasuk yang belum terkirim) dengan unduhan server.
export async function inspeksiTerakhir(tempatId) {
  const lokal = (await db.inspeksi.where('tempat_sampah_id').equals(tempatId).sortBy('waktu')).pop();
  const server = await db.inspeksi_terakhir.get(tempatId);
  if (!lokal) return server || null;
  if (!server) return lokal;
  return lokal.waktu > server.waktu ? lokal : server;
}

async function semua(tabel, kueri) {
  // Supabase membatasi 1000 baris per permintaan; ambil per halaman.
  const hasil = [];
  for (let dari = 0; ; dari += 1000) {
    const { data, error } = await kueri().range(dari, dari + 999);
    if (error) throw new Error(tabel + ': ' + error.message);
    hasil.push(...data);
    if (data.length < 1000) return hasil;
  }
}

// Data untuk dashboard pengelola.
export async function muatDashboard() {
  const lokasi = await db.lokasi.toArray();
  const tempat = await db.tempat_sampah.toArray();
  const namaLokasi = Object.fromEntries(lokasi.map((l) => [l.id, l]));
  const tempatById = Object.fromEntries(tempat.map((t) => [t.id, t]));


  const batas = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
  const [inspeksiTerbaru, surveiTerbaru, timbulan, laporan] = await Promise.all([
    semua('inspeksi_terbaru', () => supabase.from('inspeksi_terbaru').select('*').order('id')),
    semua('survei_lokasi_terbaru', () => supabase.from('survei_lokasi_terbaru').select('*').order('id')),
    semua('timbulan_sampah', () => supabase.from('timbulan_sampah').select('*').is('deleted_at', null).gte('tanggal', batas).order('id')),
    semua('laporan', () => supabase.from('laporan').select('*').is('deleted_at', null).order('id'))
  ]);
  return { lokasi, tempat, inspeksiTerbaru, surveiTerbaru, timbulan, laporan };
}

// Ubah status laporan (pengelola). Butuh internet.
// `catatan`: catatan tindak lanjut untuk pelapor (wajib bila ditolak).
export async function ubahStatusLaporan(id, status, penggunaId, catatan) {
  if (status === 'ditolak' && !catatan?.trim()) throw new Error('Tulis alasan penolakan.');
  const ubah = {
    status,
    ditangani_oleh: penggunaId,
    selesai_pada: status === 'selesai' || status === 'ditolak' ? new Date().toISOString() : null
  };
  if (catatan !== undefined) ubah.catatan_petugas = catatan.trim() || null;
  const { error } = await supabase.from('laporan').update(ubah).eq('id', id);
  if (error) throw error;
  await db.laporan.update(id, ubah);
}

export async function buatPengumuman(judul, isi) {
  const baris = { id: crypto.randomUUID(), judul, isi, created_at: new Date().toISOString() };
  const { error } = await supabase.from('pengumuman').insert({ id: baris.id, judul, isi });
  if (error) throw error;
  await db.pengumuman.put(baris);
}

export function unduhCSV(namaFile, baris) {
  if (!baris.length) return alert('Tidak ada data untuk diekspor.');
  const kolom = Object.keys(baris[0]).filter((k) => k !== 'sinkron');
  const sel = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const isi = [kolom.join(','), ...baris.map((b) => kolom.map((k) => sel(b[k])).join(','))].join('\n');
  // BOM agar Excel membaca huruf dengan benar
  const blob = new Blob(['﻿' + isi], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
