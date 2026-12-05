import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Inbox, Trash2, Wrench, Sparkles, Recycle, Ellipsis, MapPin, Clock, CloudUpload, Play, Check } from 'lucide-react';
import { db } from '../db';
import { STAF, PENGELOLA, LABEL, formatWaktu } from '../konstanta';
import { ubahStatusLaporan } from '../data';
import JudulHalaman from '../components/JudulHalaman';
import Kosong from '../components/Kosong';

const IKON = { penuh: [Trash2, 'emas'], rusak: [Wrench, 'merah'], berserakan: [Sparkles, 'toska'], salah_pilah: [Recycle, 'biru'], lainnya: [Ellipsis, 'hijau'] };
const FILTER = [['aktif', 'Belum selesai'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai'], ['semua', 'Semua']];

export default function Laporan({ profil }) {
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const [filter, setFilter] = useState(staf ? 'aktif' : 'semua');

  const daftar = useLiveQuery(async () => {
    const [lap, tempat, lokasi] = await Promise.all([db.laporan.orderBy('waktu').reverse().toArray(), db.tempat_sampah.toArray(), db.lokasi.toArray()]);
    const nt = Object.fromEntries(tempat.map((t) => [t.id, t.kode_qr]));
    const nl = Object.fromEntries(lokasi.map((l) => [l.id, l.nama]));
    return lap
      .filter((l) => !l.deleted_at && (staf || l.pelapor_id === profil.id))
      .map((l) => ({ ...l, kode: nt[l.tempat_sampah_id], lokasi: nl[l.lokasi_id] }));
  }, [staf, profil.id]);

  const cocok = (l, f) => f === 'semua' || (f === 'aktif' ? l.status !== 'selesai' : l.status === f);
  const tampil = daftar?.filter((l) => cocok(l, filter));

  async function ubah(id, status) {
    try { await ubahStatusLaporan(id, status, profil.id); }
    catch (e) { alert('Gagal mengubah status: ' + e.message + (navigator.onLine ? '' : ' (butuh internet)')); }
  }

  return (
    <div>
      <JudulHalaman Ikon={Inbox} judul={staf ? 'Laporan masuk' : 'Laporan saya'}
        ket={staf ? 'Tindak lanjuti laporan dari warga kampus' : 'Pantau perkembangan laporan Anda'} />
      <div className="kartu">
        <div className="pilihan-cepat gulir-x" role="tablist">
          {FILTER.map(([k, v]) => (
            <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? 'aktif' : ''} onClick={() => setFilter(k)}>
              {v}<em>{daftar ? daftar.filter((l) => cocok(l, k)).length : '–'}</em>
            </button>
          ))}
        </div>
        {tampil?.length === 0 && <Kosong Ikon={Inbox} judul="Tidak ada laporan" ket={filter === 'aktif' ? 'Semua laporan sudah ditangani.' : 'Belum ada laporan pada kategori ini.'} />}
        <ul className="daftar-laporan">
          {tampil?.map((l) => {
            const [Ikon, warna] = IKON[l.jenis_masalah] || IKON.lainnya;
            return (
              <li key={l.id}>
                <span className={'ikon-bulat ' + warna}><Ikon /></span>
                <div className="isi">
                  <div className="baris-judul">
                    <b>{LABEL.masalah[l.jenis_masalah]}</b>
                    <span className={'status ' + l.status}>{LABEL.status[l.status]}</span>
                  </div>
                  <div className="lokasi"><MapPin /><span>{l.lokasi}</span>{l.kode && <code>{l.kode}</code>}</div>
                  {l.catatan && <p>{l.catatan}</p>}
                  <div className="meta">
                    <Clock />{formatWaktu(l.waktu)}
                    {l.sinkron === 0 && <span className="tunda" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 6 }}><CloudUpload />menunggu sinkron</span>}
                  </div>
                  {pengelola && l.status !== 'selesai' && l.sinkron !== 0 && (
                    <div className="baris-tombol">
                      {l.status === 'baru' && <button className="tombol garis kecil" onClick={() => ubah(l.id, 'diproses')}><Play /> Proses</button>}
                      <button className="tombol kecil" onClick={() => ubah(l.id, 'selesai')}><Check /> Selesai</button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
