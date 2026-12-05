import { useState } from 'react';
import { Link } from 'react-router-dom';
import PilihTempat from '../components/PilihTempat';
import { InfoTempat } from './Inspeksi';
import { simpanLokal } from '../sinkron';
import { LABEL } from '../konstanta';
import { MODE_DEMO } from '../supabase';

export default function Lapor({ profil }) {
  const [tempat, setTempat] = useState(null);
  const [masalah, setMasalah] = useState('');
  const [catatan, setCatatan] = useState('');
  const [terkirim, setTerkirim] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    if (!masalah) return alert('Pilih jenis masalah.');
    await simpanLokal('laporan', {
      tempat_sampah_id: tempat.id,
      lokasi_id: tempat.lokasi_id,
      pelapor_id: profil.id,
      waktu: new Date().toISOString(),
      jenis_masalah: masalah,
      catatan: catatan.trim() || null,
      status: 'baru'
    });
    setTerkirim(true);
  }

  if (terkirim) return (
    <div className="kartu tengah">
      <div className="ikon-sukses">✓</div>
      <h2>Terima kasih!</h2>
      <p>Laporan Anda {MODE_DEMO ? 'tersimpan' : navigator.onLine ? 'terkirim' : 'tersimpan dan akan dikirim saat online'}.</p>
      <div className="baris-tombol">
        <Link to="/laporan" className="tombol sekunder">Lihat laporan</Link>
        <button className="tombol" onClick={() => { setTerkirim(false); setTempat(null); setMasalah(''); setCatatan(''); }}>Lapor lagi</button>
      </div>
    </div>
  );

  if (!tempat) return <PilihTempat judul="Pindai QR tempat sampah yang bermasalah" onPilih={setTempat} />;

  return (
    <form className="kartu" onSubmit={kirim}>
      <h2>Lapor masalah</h2>
      <InfoTempat tempat={tempat} />
      <fieldset>
        <legend>Apa masalahnya?</legend>
        <div className="pilihan-besar">
          {Object.entries(LABEL.masalah).map(([k, v]) => (
            <button type="button" key={k} className={masalah === k ? 'aktif' : ''} onClick={() => setMasalah(k)}>{v}</button>
          ))}
        </div>
      </fieldset>
      <label>Keterangan (opsional)
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: tutup patah, sampah meluber ke lantai" />
      </label>
      <div className="baris-tombol">
        <button type="button" className="tombol sekunder" onClick={() => setTempat(null)}>Batal</button>
        <button className="tombol besar">Kirim laporan</button>
      </div>
    </form>
  );
}
