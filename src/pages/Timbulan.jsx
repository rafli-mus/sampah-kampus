import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import PilihLokasi from './PilihLokasi';
import { db } from '../db';
import { simpanLokal } from '../sinkron';
import { LABEL } from '../konstanta';

const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function Timbulan({ profil }) {
  const [lokasiId, setLokasiId] = useState('');
  const [tanggal, setTanggal] = useState(hariIni());
  const [berat, setBerat] = useState({});
  const [pesan, setPesan] = useState('');
  const riwayat = useLiveQuery(async () => {
    const [t, l] = await Promise.all([db.timbulan_sampah.orderBy('tanggal').reverse().limit(15).toArray(), db.lokasi.toArray()]);
    const nl = Object.fromEntries(l.map((x) => [x.id, x.nama]));
    return t.map((x) => ({ ...x, lokasi: nl[x.lokasi_id] }));
  }, []);

  async function simpan(e) {
    e.preventDefault();
    const isian = Object.entries(berat).filter(([, v]) => v !== '' && Number(v) > 0);
    if (!isian.length) return setPesan('Isi berat minimal satu kategori.');
    if (isian.some(([, v]) => Number(v) > 5000)) return setPesan('Berat tidak masuk akal (maks 5000 kg).');
    for (const [kategori, v] of isian) {
      await simpanLokal('timbulan_sampah', {
        lokasi_id: lokasiId, petugas_id: profil.id, tanggal, kategori, berat_kg: Number(v)
      });
    }
    setBerat({});
    setPesan(`Tersimpan: ${isian.length} kategori, total ${isian.reduce((a, [, v]) => a + Number(v), 0).toFixed(1)} kg.`);
  }

  return (
    <div>
      <form className="kartu" onSubmit={simpan}>
        <h2>Catat timbulan sampah</h2>
        <PilihLokasi value={lokasiId} onChange={setLokasiId} />
        <label>Tanggal<input type="date" required max={hariIni()} value={tanggal} onChange={(e) => setTanggal(e.target.value)} /></label>
        <fieldset>
          <legend>Berat per kategori (kg)</legend>
          <div className="grid-berat">
            {Object.entries(LABEL.kategori).map(([k, v]) => (
              <label key={k}>{v}
                <input type="number" inputMode="decimal" min="0" max="5000" step="0.1" placeholder="0"
                  value={berat[k] ?? ''} onChange={(e) => setBerat({ ...berat, [k]: e.target.value })} />
              </label>
            ))}
          </div>
        </fieldset>
        <button className="tombol besar">Simpan</button>
        {pesan && <p className="info">{pesan}</p>}
      </form>

      <section className="kartu">
        <h2>Catatan terbaru</h2>
        <ul className="daftar">
          {riwayat?.map((r) => (
            <li key={r.id}>
              <b>{r.berat_kg} kg</b> {LABEL.kategori[r.kategori]} · {r.lokasi}
              <span className="redup kecil"> · {r.tanggal}{r.sinkron === 0 ? ' · menunggu sinkron' : ''}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
