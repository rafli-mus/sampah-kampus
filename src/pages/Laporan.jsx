import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Inbox, Trash2, Wrench, Sparkles, Recycle, Ellipsis, MapPin, Clock, CloudUpload, Play, Check } from 'lucide-react';
import { db } from '../db';
import { STAF, PENGELOLA, LABEL, formatWaktu } from '../konstanta';
import { ubahStatusLaporan } from '../data';
import JudulHalaman from '../components/JudulHalaman';
import Kosong from '../components/Kosong';
import Tabel, { AlatTabel } from '../components/Tabel';

const IKON = { penuh: [Trash2, 'emas'], rusak: [Wrench, 'merah'], berserakan: [Sparkles, 'toska'], salah_pilah: [Recycle, 'biru'], lainnya: [Ellipsis, 'hijau'] };
const FILTER = [['aktif', 'Belum selesai'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai'], ['semua', 'Semua']];

export default function Laporan({ profil }) {
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const [filter, setFilter] = useState(staf ? 'aktif' : 'semua');
  const [cari, setCari] = useState('');

  const daftar = useLiveQuery(async () => {
    const [lap, tempat, lokasi] = await Promise.all([db.laporan.orderBy('waktu').reverse().toArray(), db.tempat_sampah.toArray(), db.lokasi.toArray()]);
    const nt = Object.fromEntries(tempat.map((t) => [t.id, t.kode_qr]));
    const nl = Object.fromEntries(lokasi.map((l) => [l.id, l.nama]));
    return lap
      .filter((l) => !l.deleted_at && (staf || l.pelapor_id === profil.id))
      .map((l) => ({ ...l, kode: nt[l.tempat_sampah_id], lokasi: nl[l.lokasi_id] }));
  }, [staf, profil.id]);

  const cocok = (l, f) => f === 'semua' || (f === 'aktif' ? l.status !== 'selesai' : l.status === f);
  const q = cari.trim().toLowerCase();
  const tampil = daftar?.filter((l) => cocok(l, filter) && (!q || [l.lokasi, l.kode, l.catatan, LABEL.masalah[l.jenis_masalah]].some((x) => x?.toLowerCase().includes(q))));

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
        <AlatTabel cari={cari} setCari={setCari} placeholder="Cari lokasi, kode QR, atau catatan" />
        <Tabel
          baris={tampil}
          kosong={<Kosong Ikon={Inbox} judul="Tidak ada laporan" ket={q ? 'Tidak ada yang cocok dengan pencarian.' : filter === 'aktif' ? 'Semua laporan sudah ditangani.' : 'Belum ada laporan pada kategori ini.'} />}
          kolom={[
            { kunci: 'masalah', label: 'Masalah', render: (l) => {
              const [Ikon, warna] = IKON[l.jenis_masalah] || IKON.lainnya;
              return <span className="sel-ikon"><span className={'ikon-bulat kecil ' + warna}><Ikon /></span><span><b>{LABEL.masalah[l.jenis_masalah]}</b>{l.catatan && <small className="redup">{l.catatan}</small>}</span></span>;
            } },
            { kunci: 'lokasi', label: 'Lokasi', render: (l) => <span className="sel-tumpuk"><span><MapPin size={14} className="redup" /> {l.lokasi || '–'}</span>{l.kode && <code>{l.kode}</code>}</span> },
            { kunci: 'waktu', label: 'Waktu', lebar: 170, render: (l) => (
              <span className="sel-tumpuk"><span><Clock size={14} className="redup" /> {formatWaktu(l.waktu)}</span>
                {l.sinkron === 0 && <small className="tunda"><CloudUpload size={13} /> menunggu sinkron</small>}</span>
            ) },
            { kunci: 'status', label: 'Status', lebar: 120, render: (l) => <span className={'status ' + l.status}>{LABEL.status[l.status]}</span> },
            ...(pengelola ? [{ kunci: 'aksi', label: 'Tindakan', lebar: 210, kelas: 'kanan', render: (l) => (
              l.status !== 'selesai' && l.sinkron !== 0 ? (
                <span className="aksi-baris">
                  {l.status === 'baru' && <button className="tombol garis kecil" onClick={() => ubah(l.id, 'diproses')}><Play /> Proses</button>}
                  <button className="tombol kecil" onClick={() => ubah(l.id, 'selesai')}><Check /> Selesai</button>
                </span>
              ) : <span className="redup kecil">–</span>
            ) }] : [])
          ]}
        />
      </div>
    </div>
  );
}
