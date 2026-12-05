import { useEffect, useState } from 'react';
import { MapPin, History, CircleCheck, Save } from 'lucide-react';
import PilihLokasi from './PilihLokasi';
import { db } from '../db';
import { simpanLokal } from '../sinkron';
import { formatWaktu } from '../konstanta';
import JudulHalaman from '../components/JudulHalaman';

const KOSONG = { ada: true, jumlah: 1, terpilah: false, berlabel: false, catatan: '' };

function Sakelar({ cek, ubah, judul, ket }) {
  return (
    <label className="sakelar">
      <input type="checkbox" checked={cek} onChange={(e) => ubah(e.target.checked)} />
      <span>{judul}{ket && <small>{ket}</small>}</span>
      <i aria-hidden="true" />
    </label>
  );
}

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
    <div>
      <JudulHalaman Ikon={MapPin} judul="Survei lokasi" ket="Dilakukan di awal dan setiap semester untuk melihat perubahan" />
      <form className="kartu" onSubmit={simpan}>
        <PilihLokasi value={lokasiId} onChange={(v) => { setLokasiId(v); setPesan(''); }} />
        {sebelumnya && (
          <p className="info kecil">
            <History /><span>Survei sebelumnya ({formatWaktu(sebelumnya.waktu)}): {sebelumnya.ada_tempat_sampah ? `${sebelumnya.jumlah_unit} unit` : 'tidak ada tempat sampah'}
            {sebelumnya.terpilah ? ', terpilah' : ''}{sebelumnya.berlabel ? ', berlabel' : ''}</span>
          </p>
        )}
        <Sakelar cek={f.ada} ubah={(v) => setF({ ...f, ada: v })} judul="Ada tempat sampah" ket="Di lokasi ini tersedia tempat sampah" />
        {f.ada && (
          <>
            <label>Jumlah unit<input type="number" min="1" max="200" required inputMode="numeric" value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} /></label>
            <Sakelar cek={f.terpilah} ubah={(v) => setF({ ...f, terpilah: v })} judul="Sudah terpilah" ket="Organik, anorganik, dan lainnya dipisah" />
            <Sakelar cek={f.berlabel} ubah={(v) => setF({ ...f, berlabel: v })} judul="Ada label jenis sampah" ket="Tulisan atau warna penanda jenis" />
          </>
        )}
        <label>Catatan (opsional)<textarea value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} placeholder="Kondisi sekitar, saran penambahan unit, dll." /></label>
        <button className="tombol besar" disabled={!lokasiId}><Save /> Simpan survei</button>
        {pesan && <p className="info" role="status"><CircleCheck /><span>{pesan}</span></p>}
      </form>
    </div>
  );
}
