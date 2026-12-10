// Halaman QR tempat sampah: pilih QR per lokasi, lihat pratinjau, unduh, dan cetak 2 per A4.
// Data diambil dari salinan di perangkat, jadi tetap bisa dibuka tanpa internet.
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { QrCode, Printer, Download, CheckSquare, Square } from 'lucide-react';
import { db } from '../db';
import { gambarQR, unduhQR } from '../qr';
import { cetakStiker } from '../cetakQR';
import JudulHalaman from '../components/JudulHalaman';
import { AlatTabel } from '../components/Tabel';
import Kosong from '../components/Kosong';

export default function KodeQR() {
  const data = useLiveQuery(async () => {
    const [tempat, lokasi] = await Promise.all([db.tempat_sampah.orderBy('kode_qr').toArray(), db.lokasi.toArray()]);
    const nama = Object.fromEntries(lokasi.map((l) => [l.id, l.nama]));
    return {
      tempat: tempat.filter((t) => !t.deleted_at).map((t) => ({ ...t, lokasi: nama[t.lokasi_id] })),
      lokasi: lokasi.filter((l) => !l.deleted_at).sort((a, b) => a.nama.localeCompare(b.nama))
    };
  }, []);
  const [filterLokasi, setFilterLokasi] = useState('');
  const [cari, setCari] = useState('');
  const [pilih, setPilih] = useState(null); // Set id; null = belum diatur (semua terpilih)
  const [mencetak, setMencetak] = useState(false);

  const q = cari.trim().toLowerCase();
  const tampil = useMemo(() => (data?.tempat || []).filter((t) =>
    (!filterLokasi || t.lokasi_id === filterLokasi) &&
    (!q || [t.kode_qr, t.lokasi, t.posisi].some((x) => x?.toLowerCase().includes(q)))), [data, filterLokasi, q]);

  const terpilih = (t) => !pilih || pilih.has(t.id);
  const akanDicetak = tampil.filter(terpilih);
  const semuaTerpilih = tampil.length > 0 && akanDicetak.length === tampil.length;

  function ganti(t) {
    setPilih((p) => {
      const baru = new Set(p || (data?.tempat || []).map((x) => x.id));
      if (baru.has(t.id)) baru.delete(t.id); else baru.add(t.id);
      return baru;
    });
  }

  function pilihSemua(ya) {
    setPilih((p) => {
      const baru = new Set(p || (data?.tempat || []).map((x) => x.id));
      tampil.forEach((t) => (ya ? baru.add(t.id) : baru.delete(t.id)));
      return baru;
    });
  }

  async function cetak() {
    setMencetak(true);
    try { await cetakStiker(akanDicetak); }
    catch (e) { alert(e.message); }
    finally { setMencetak(false); }
  }

  return (
    <div>
      <JudulHalaman Ikon={QrCode} judul="QR tempat sampah" ket="Pilih QR lalu cetak: 2 QR besar per kertas A4, logo UIMSYA di tengah">
        <button className="tombol kecil" onClick={cetak} disabled={mencetak || !akanDicetak.length}>
          {mencetak ? <span className="putar" /> : <Printer />} Cetak {akanDicetak.length} QR
        </button>
      </JudulHalaman>

      <section className="kartu">
        <AlatTabel cari={cari} setCari={setCari} placeholder="Cari kode, lokasi, atau posisi">
          <select value={filterLokasi} onChange={(e) => setFilterLokasi(e.target.value)} aria-label="Saring lokasi">
            <option value="">Semua lokasi</option>
            {(data?.lokasi || []).map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}
          </select>
          <button className="tombol garis kecil" onClick={() => pilihSemua(!semuaTerpilih)} disabled={!tampil.length}>
            {semuaTerpilih ? <Square /> : <CheckSquare />} {semuaTerpilih ? 'Kosongkan pilihan' : 'Pilih semua'}
          </button>
        </AlatTabel>

        {!data ? <span className="skeleton" style={{ display: 'block', height: 240, borderRadius: 12 }} />
          : !tampil.length ? <Kosong Ikon={QrCode} judul="Tidak ada tempat sampah" ket={q || filterLokasi ? 'Coba saringan lain.' : 'Tambahkan tempat sampah di menu Data kampus.'} />
          : (
            <div className="grid-qr">
              {tampil.map((t) => <KartuQR key={t.id} t={t} aktif={terpilih(t)} onGanti={() => ganti(t)} />)}
            </div>
          )}
      </section>
    </div>
  );
}

function KartuQR({ t, aktif, onGanti }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let batal = false;
    gambarQR(t.kode_qr, 360).then((u) => { if (!batal) setSrc(u); }).catch(() => {});
    return () => { batal = true; };
  }, [t.kode_qr]);

  return (
    <div className={'kartu-qr' + (aktif ? ' aktif' : '')}>
      <label className="centang-qr">
        <input type="checkbox" checked={aktif} onChange={onGanti} aria-label={'Pilih ' + t.kode_qr} />
        {src ? <img src={src} alt={'QR ' + t.kode_qr} /> : <span className="skeleton" />}
      </label>
      <code>{t.kode_qr}</code>
      <span className="kecil teks-utama">{t.lokasi || '–'}</span>
      {t.posisi && <small className="redup">{t.posisi}</small>}
      <button type="button" className="tombol garis kecil" onClick={() => unduhQR(t.kode_qr).catch((e) => alert(e.message))}>
        <Download /> PNG
      </button>
    </div>
  );
}
