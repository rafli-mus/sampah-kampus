import { supabase, MODE_DEMO } from './supabase';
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

function terbaruPer(baris, kunci) {
  const peta = new Map();
  for (const b of baris) {
    if (b.deleted_at) continue;
    const lama = peta.get(b[kunci]);
    if (!lama || b.waktu > lama.waktu) peta.set(b[kunci], b);
  }
  return [...peta.values()];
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

  if (MODE_DEMO) {
    const inspeksiTerbaru = terbaruPer(await db.inspeksi.toArray(), 'tempat_sampah_id').map((i) => {
      const t = tempatById[i.tempat_sampah_id];
      const l = namaLokasi[t?.lokasi_id] || {};
      return { ...i, kode_qr: t?.kode_qr, lokasi_id: l.id, lokasi_nama: l.nama, latitude: l.latitude, longitude: l.longitude };
    });
    const surveiTerbaru = terbaruPer(await db.survei_lokasi.toArray(), 'lokasi_id')
      .map((s) => ({ ...s, lokasi_nama: namaLokasi[s.lokasi_id]?.nama, lokasi_jenis: namaLokasi[s.lokasi_id]?.jenis }));
    return {
      lokasi, tempat, inspeksiTerbaru, surveiTerbaru,
      timbulan: (await db.timbulan_sampah.toArray()).filter((x) => !x.deleted_at),
      laporan: (await db.laporan.toArray()).filter((x) => !x.deleted_at)
    };
  }

  const batas = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
  const [inspeksiTerbaru, surveiTerbaru, timbulan, laporan] = await Promise.all([
    semua('inspeksi_terbaru', () => supabase.from('inspeksi_terbaru').select('*').order('id')),
    semua('survei_lokasi_terbaru', () => supabase.from('survei_lokasi_terbaru').select('*').order('id')),
    semua('timbulan_sampah', () => supabase.from('timbulan_sampah').select('*').is('deleted_at', null).gte('tanggal', batas).order('id')),
    semua('laporan', () => supabase.from('laporan').select('*').is('deleted_at', null).order('id'))
  ]);
  return { lokasi, tempat, inspeksiTerbaru, surveiTerbaru, timbulan, laporan };
}

// Ubah status laporan (pengelola). Butuh internet kecuali mode demo.
export async function ubahStatusLaporan(id, status, penggunaId) {
  const ubah = {
    status,
    ditangani_oleh: penggunaId,
    selesai_pada: status === 'selesai' ? new Date().toISOString() : null
  };
  if (!MODE_DEMO) {
    const { error } = await supabase.from('laporan').update(ubah).eq('id', id);
    if (error) throw error;
  }
  await db.laporan.update(id, ubah);
}

export async function buatPengumuman(judul, isi) {
  const baris = { id: crypto.randomUUID(), judul, isi, created_at: new Date().toISOString() };
  if (!MODE_DEMO) {
    const { error } = await supabase.from('pengumuman').insert({ id: baris.id, judul, isi });
    if (error) throw error;
  }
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
