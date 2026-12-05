import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { STAF, PENGELOLA, LABEL, formatWaktu } from '../konstanta';
import { ubahStatusLaporan } from '../data';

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

  const tampil = daftar?.filter((l) => filter === 'semua' || (filter === 'aktif' ? l.status !== 'selesai' : l.status === filter));

  async function ubah(id, status) {
    try { await ubahStatusLaporan(id, status, profil.id); }
    catch (e) { alert('Gagal mengubah status: ' + e.message + (navigator.onLine ? '' : ' (butuh internet)')); }
  }

  return (
    <div className="kartu">
      <h2>{staf ? 'Laporan masuk' : 'Laporan saya'}</h2>
      <div className="pilihan-cepat">
        {[['aktif', 'Belum selesai'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai'], ['semua', 'Semua']].map(([k, v]) => (
          <button key={k} className={filter === k ? 'aktif' : ''} onClick={() => setFilter(k)}>{v}</button>
        ))}
      </div>
      {tampil?.length === 0 && <p className="redup">Tidak ada laporan.</p>}
      <ul className="daftar-laporan">
        {tampil?.map((l) => (
          <li key={l.id}>
            <div className="baris-judul">
              <b>{LABEL.masalah[l.jenis_masalah]}</b>
              <span className={'status ' + l.status}>{LABEL.status[l.status]}</span>
            </div>
            <div>{l.lokasi} <span className="redup kecil">{l.kode}</span></div>
            {l.catatan && <p className="kecil">{l.catatan}</p>}
            <small className="redup">{formatWaktu(l.waktu)}{l.sinkron === 0 ? ' · menunggu sinkron' : ''}</small>
            {pengelola && l.status !== 'selesai' && l.sinkron !== 0 && (
              <div className="baris-tombol">
                {l.status === 'baru' && <button className="tombol sekunder kecil" onClick={() => ubah(l.id, 'diproses')}>Proses</button>}
                <button className="tombol kecil" onClick={() => ubah(l.id, 'selesai')}>Tandai selesai</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
