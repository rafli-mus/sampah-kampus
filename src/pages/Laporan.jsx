import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Inbox, Trash2, Wrench, Sparkles, Recycle, Ellipsis, MapPin, Clock, CloudUpload, Play, Check, Ban, Image, MessageSquareText, TriangleAlert } from 'lucide-react';
import { db } from '../db';
import { STAF, PENGELOLA, LABEL, STATUS_TUTUP, formatWaktu } from '../konstanta';
import { ubahStatusLaporan } from '../data';
import JudulHalaman from '../components/JudulHalaman';
import Kosong from '../components/Kosong';
import Tabel, { AlatTabel } from '../components/Tabel';
import Dialog from '../components/Dialog';
import { alamatFoto } from '../foto';

const IKON = { penuh: [Trash2, 'emas'], rusak: [Wrench, 'merah'], berserakan: [Sparkles, 'toska'], salah_pilah: [Recycle, 'biru'], lainnya: [Ellipsis, 'hijau'] };
const FILTER = [['aktif', 'Belum selesai'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai'], ['ditolak', 'Ditolak'], ['semua', 'Semua']];

export default function Laporan({ profil }) {
  const staf = STAF.includes(profil.peran);
  const pengelola = PENGELOLA.includes(profil.peran);
  const [filter, setFilter] = useState(staf ? 'aktif' : 'semua');
  const [cari, setCari] = useState('');
  const [lihatFoto, setLihatFoto] = useState(null); // baris laporan
  const [tindak, setTindak] = useState(null); // { laporan, status }

  const daftar = useLiveQuery(async () => {
    const [lap, tempat, lokasi] = await Promise.all([db.laporan.orderBy('waktu').reverse().toArray(), db.tempat_sampah.toArray(), db.lokasi.toArray()]);
    const nt = Object.fromEntries(tempat.map((t) => [t.id, t.kode_qr]));
    const nl = Object.fromEntries(lokasi.map((l) => [l.id, l.nama]));
    return lap
      .filter((l) => !l.deleted_at && (staf || l.pelapor_id === profil.id))
      .map((l) => ({ ...l, kode: nt[l.tempat_sampah_id], lokasi: nl[l.lokasi_id] }));
  }, [staf, profil.id]);

  const cocok = (l, f) => f === 'semua' || (f === 'aktif' ? !STATUS_TUTUP.includes(l.status) : l.status === f);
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
              return <span className="sel-ikon"><span className={'ikon-bulat kecil ' + warna}><Ikon /></span><span><b>{LABEL.masalah[l.jenis_masalah]}</b>{l.catatan && <small className="redup">{l.catatan}</small>}
                {l.foto_url && <button type="button" className="tautan-foto" onClick={() => setLihatFoto(l)}><Image size={13} /> Lihat foto</button>}
                {l.catatan_petugas && <small className="catatan-petugas"><MessageSquareText size={13} /> {l.catatan_petugas}</small>}</span></span>;
            } },
            { kunci: 'lokasi', label: 'Lokasi', render: (l) => <span className="sel-tumpuk"><span><MapPin size={14} className="redup" /> {l.lokasi || '–'}</span>{l.kode && <code>{l.kode}</code>}</span> },
            { kunci: 'waktu', label: 'Waktu', lebar: 170, render: (l) => (
              <span className="sel-tumpuk"><span><Clock size={14} className="redup" /> {formatWaktu(l.waktu)}</span>
                {l.sinkron === 0 && <small className="tunda"><CloudUpload size={13} /> menunggu sinkron</small>}</span>
            ) },
            { kunci: 'status', label: 'Status', lebar: 120, render: (l) => <span className={'status ' + l.status}>{LABEL.status[l.status]}</span> },
            ...(pengelola ? [{ kunci: 'aksi', label: 'Tindakan', lebar: 290, kelas: 'kanan', render: (l) => (
              !STATUS_TUTUP.includes(l.status) && l.sinkron !== 0 ? (
                <span className="aksi-baris">
                  {l.status === 'baru' && <button className="tombol garis kecil" onClick={() => ubah(l.id, 'diproses')}><Play /> Proses</button>}
                  <button className="tombol kecil" onClick={() => setTindak({ laporan: l, status: 'selesai' })}><Check /> Selesai</button>
                  <button className="tombol-ikon bahaya" onClick={() => setTindak({ laporan: l, status: 'ditolak' })} aria-label="Tolak laporan" title="Tolak laporan"><Ban /></button>
                </span>
              ) : <span className="redup kecil">–</span>
            ) }] : [])
          ]}
        />
      </div>
      <DialogFoto laporan={lihatFoto} onTutup={() => setLihatFoto(null)} />
      <DialogTindak tindak={tindak} penggunaId={profil.id} onTutup={() => setTindak(null)} />
    </div>
  );
}

function DialogFoto({ laporan, onTutup }) {
  const [hasil, setHasil] = useState(null); // { url, lokal } | { galat }
  useEffect(() => {
    if (!laporan) return;
    let batal = false, url = null;
    setHasil(null);
    alamatFoto(laporan.id, laporan.foto_url)
      .then((h) => { url = h.lokal ? h.url : null; if (!batal) setHasil(h); })
      .catch((e) => { if (!batal) setHasil({ galat: e.message }); });
    return () => { batal = true; if (url) URL.revokeObjectURL(url); };
  }, [laporan]);

  return (
    <Dialog buka={Boolean(laporan)} onTutup={onTutup} judul="Foto laporan"
      ket={laporan ? `${LABEL.masalah[laporan.jenis_masalah]} · ${laporan.lokasi || '–'}` : ''} lebar={720}>
      {!hasil && <span className="skeleton" style={{ display: 'block', height: 320, borderRadius: 12 }} />}
      {hasil?.galat && <p className="peringatan"><TriangleAlert /><span>{hasil.galat}</span></p>}
      {hasil?.url && <img className="foto-laporan" src={hasil.url} alt="Foto bukti laporan" />}
    </Dialog>
  );
}

function DialogTindak({ tindak, penggunaId, onTutup }) {
  const [catatan, setCatatan] = useState('');
  const [galat, setGalat] = useState('');
  const [proses, setProses] = useState(false);
  const tolak = tindak?.status === 'ditolak';
  useEffect(() => { setCatatan(tindak?.laporan.catatan_petugas || ''); setGalat(''); }, [tindak]);

  async function kirim(e) {
    e.preventDefault();
    setGalat(''); setProses(true);
    try { await ubahStatusLaporan(tindak.laporan.id, tindak.status, penggunaId, catatan); onTutup(); }
    catch (err) { setGalat(err.message + (navigator.onLine ? '' : ' (butuh internet)')); }
    finally { setProses(false); }
  }

  return (
    <Dialog buka={Boolean(tindak)} onTutup={onTutup} judul={tolak ? 'Tolak laporan' : 'Tandai selesai'}
      ket={tolak ? 'Pelapor akan melihat alasan ini di "Laporan saya".' : 'Catatan ini tampil untuk pelapor.'}>
      <form onSubmit={kirim}>
        <label>{tolak ? 'Alasan penolakan' : 'Catatan tindak lanjut (opsional)'}
          <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} required={tolak} rows={4}
            placeholder={tolak ? 'Contoh: laporan ganda, sudah dilaporkan sebelumnya' : 'Contoh: sudah diangkut dan tempat sampah diganti'} />
        </label>
        {galat && <p className="peringatan"><TriangleAlert /><span>{galat}</span></p>}
        <div className="baris-tombol">
          <button type="button" className="tombol garis" onClick={onTutup}>Batal</button>
          <button className={'tombol' + (tolak ? ' bahaya' : '')} disabled={proses}>{proses && <span className="putar" />}{tolak ? 'Tolak laporan' : 'Tandai selesai'}</button>
        </div>
      </form>
    </Dialog>
  );
}
