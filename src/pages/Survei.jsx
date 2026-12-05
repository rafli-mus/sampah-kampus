import { useEffect, useState } from 'react';
import PilihLokasi from './PilihLokasi';
import { db } from '../db';
import { simpanLokal } from '../sinkron';
import { formatWaktu } from '../konstanta';

const KOSONG = { ada: true, jumlah: 1, terpilah: false, berlabel: false, catatan: '' };

export default function Survei({ profil }) {
  const [lokasiId, setLokasiId] = useState('');
  const [f, setF] = useState(KOSONG);
  const [sebelumnya, setSebelumnya] = useState(null);
  const [pesan, setPesan] = useState('');

  useEffect(() => {
    if (!lokasiId) return setSebelumnya(null);
    db.survei_lokasi.where('lokasi_id').equals(lokasiId).sortBy('waktu').then((r) => setSebelumnya(r.pop() || null));
  }, [lokasiId]);

  async function simpan(e) {
    e.preventDefault();
    await simpanLokal('survei_lokasi', {
      lokasi_id: lokasiId, petugas_id: profil.id, waktu: new Date().toISOString(),
      ada_tempat_sampah: f.ada,
      jumlah_unit: f.ada ? Number(f.jumlah) : 0,
      terpilah: f.ada && f.terpilah,
      berlabel: f.ada && f.berlabel,
      catatan: f.catatan.trim() || null
    });
    setPesan('Survei tersimpan.');
    setF(KOSONG); setLokasiId('');
  }

  return (
    <form className="kartu" onSubmit={simpan}>
      <h2>Survei lokasi</h2>
      <p className="redup kecil">Dilakukan saat awal dan setiap semester untuk melihat perubahan.</p>
      <PilihLokasi value={lokasiId} onChange={(v) => { setLokasiId(v); setPesan(''); }} />
      {sebelumnya && (
        <p className="info kecil">
          Survei sebelumnya ({formatWaktu(sebelumnya.waktu)}): {sebelumnya.ada_tempat_sampah ? `${sebelumnya.jumlah_unit} unit` : 'tidak ada tempat sampah'}
          {sebelumnya.terpilah ? ', terpilah' : ''}{sebelumnya.berlabel ? ', berlabel' : ''}
        </p>
      )}
      <label className="centang"><input type="checkbox" checked={f.ada} onChange={(e) => setF({ ...f, ada: e.target.checked })} /> Ada tempat sampah</label>
      {f.ada && (
        <>
          <label>Jumlah unit<input type="number" min="1" max="200" required value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} /></label>
          <label className="centang"><input type="checkbox" checked={f.terpilah} onChange={(e) => setF({ ...f, terpilah: e.target.checked })} /> Sudah terpilah (organik/anorganik dll.)</label>
          <label className="centang"><input type="checkbox" checked={f.berlabel} onChange={(e) => setF({ ...f, berlabel: e.target.checked })} /> Ada label jenis sampah</label>
        </>
      )}
      <label>Catatan<textarea value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} /></label>
      <button className="tombol besar" disabled={!lokasiId}>Simpan survei</button>
      {pesan && <p className="info">{pesan}</p>}
    </form>
  );
}
