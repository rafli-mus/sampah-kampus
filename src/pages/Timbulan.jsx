import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Scale, Save, History, CircleCheck, TriangleAlert, CloudUpload } from 'lucide-react';
import PilihLokasi from './PilihLokasi';
import { db } from '../db';
import { simpanLokal } from '../sinkron';
import { LABEL } from '../konstanta';
import JudulHalaman from '../components/JudulHalaman';
import Kosong from '../components/Kosong';

const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
// Warna kategori sama dengan grafik di dashboard
export const WARNA_KATEGORI = {
  organik: '#008a17', anorganik: '#257de0', kertas: '#f2a600',
  plastik: '#f47230', b3: '#ec4647', residu: '#6a4ce2'
};
const fmtTgl = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Timbulan({ profil }) {
  const [lokasiId, setLokasiId] = useState('');
  const [tanggal, setTanggal] = useState(hariIni());
  const [berat, setBerat] = useState({});
  const [pesan, setPesan] = useState(null);
  const riwayat = useLiveQuery(async () => {
    const [t, l] = await Promise.all([db.timbulan_sampah.orderBy('tanggal').reverse().limit(15).toArray(), db.lokasi.toArray()]);
    const nl = Object.fromEntries(l.map((x) => [x.id, x.nama]));
    return t.map((x) => ({ ...x, lokasi: nl[x.lokasi_id] }));
  }, []);

  const total = Object.values(berat).reduce((a, v) => a + (Number(v) > 0 ? Number(v) : 0), 0);

  async function simpan(e) {
    e.preventDefault();
    const isian = Object.entries(berat).filter(([, v]) => v !== '' && Number(v) > 0);
    if (!isian.length) return setPesan({ galat: true, teks: 'Isi berat minimal satu kategori.' });
    if (isian.some(([, v]) => Number(v) > 5000)) return setPesan({ galat: true, teks: 'Berat tidak masuk akal (maks 5000 kg).' });
    for (const [kategori, v] of isian) {
      await simpanLokal('timbulan_sampah', {
        lokasi_id: lokasiId, petugas_id: profil.id, tanggal, kategori, berat_kg: Number(v)
      });
    }
    setBerat({});
    setPesan({ teks: `Tersimpan: ${isian.length} kategori, total ${isian.reduce((a, [, v]) => a + Number(v), 0).toFixed(1)} kg.` });
  }

  return (
    <div>
      <JudulHalaman Ikon={Scale} judul="Timbulan sampah" ket="Catat berat sampah per kategori setiap hari" />
      <form className="kartu" onSubmit={simpan}>
        <PilihLokasi value={lokasiId} onChange={setLokasiId} />
        <label>Tanggal<input type="date" required max={hariIni()} value={tanggal} onChange={(e) => setTanggal(e.target.value)} /></label>
        <fieldset>
          <legend>Berat per kategori</legend>
          <div className="grid-berat">
            {Object.entries(LABEL.kategori).map(([k, v]) => (
              <label key={k} className="isian-berat">
                <span><i style={{ background: WARNA_KATEGORI[k] }} />{v}</span>
                <div>
                  <input type="number" inputMode="decimal" min="0" max="5000" step="0.1" placeholder="0"
                    value={berat[k] ?? ''} onChange={(e) => setBerat({ ...berat, [k]: e.target.value })} />
                  <em>kg</em>
                </div>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="total-berat"><span>Total</span><b>{total.toFixed(1)} kg</b></div>
        <button className="tombol besar"><Save /> Simpan timbulan</button>
        {pesan && <p className={pesan.galat ? 'peringatan' : 'info'} role="status">{pesan.galat ? <TriangleAlert /> : <CircleCheck />}<span>{pesan.teks}</span></p>}
      </form>

      <section className="kartu">
        <div className="kepala-kartu"><History /><h2>Catatan terbaru</h2></div>
        {riwayat?.length ? (
          <ul className="daftar">
            {riwayat.map((r) => (
              <li key={r.id} className="baris-jadwal">
                <span className="jam" style={{ minWidth: 74, textAlign: 'center' }}>{r.berat_kg} kg</span>
                <span>
                  <b>{LABEL.kategori[r.kategori]} · {r.lokasi}</b>
                  <small className="redup">{fmtTgl(r.tanggal)}{r.sinkron === 0 ? <span className="meta tunda" style={{ display: 'inline-flex', margin: '0 0 0 6px' }}><CloudUpload size={13} /> menunggu sinkron</span> : null}</small>
                </span>
              </li>
            ))}
          </ul>
        ) : <Kosong Ikon={Scale} judul="Belum ada catatan" ket="Catatan timbulan yang disimpan akan tampil di sini." />}
      </section>
    </div>
  );
}
